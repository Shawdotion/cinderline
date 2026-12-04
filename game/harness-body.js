/* GENERATED from src/harness-body.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The body in harness: the visor, the breath, the ears, and getting up (Harness 6.8, part H2; HARNESS-68.md "The visor,
   the breath, the ears" and "Down and up"). Under S.visorModel and S.harnessRiseModel (the group S.harnessBodySwitches,
   with wrestle.js's S.wrestleModel), each with S.meleeModel and S.harnessModel: off, every wrapper here hands straight to
   what it wraps and no field is written.

   THE VISOR is a choice that costs something either way. Down, his face (the gap that kills) is steel, and he sees what
   is in front of the slits, hears less under the helm and gets his breath back more slowly; up, he sees and breathes,
   and his face is open. Up or down is weighed as the other choices of a fight are (melee-steel.js's ways, grapple.js's
   held man): by the harm he expects. Against it up: each threat he can see, or saw a moment ago, the time it would take
   to reach him at the pace he allows it, against the time his hand takes to bring the visor down; against it down, what
   being blown costs him and what he cannot see. Nothing is rolled; his estimate has the spread his knowledge leaves it.
   What he knows of fighting in harness (p.cqc.harness) is what changes: a trained man allows a man or one of the dead
   the pace it could come at, values his face as the gap that kills and feels his breath going before he is spent; one
   never taught judges by what it is doing now, thinks of his breath only when he is gasping and does not rate his face.
   So the untrained leave it down and go blind and breathless, or lift it and leave it up too long. Many face wounds from
   missiles were taken when knights lifted their visors (Strickland & Hardy 2005, cited by Williams); the visor was lifted
   for air and to see (Musee de l'Armee, on the hounskull bascinet: qualitative only). No measured field of view through
   the slits, nor the visor's effect on breath or hearing, was found: EST.
   The act is his hand's (hands.js, wrapped from harness-acts.js): one hand off the weapon to the visor and up or down,
   half a second to a second by his practice at it; a helm a blow knocked round (u.harness.askew, harness.js's) is set
   right with both hands in a second or two. Without the hands model the same steps run as a plain timer.

   THE SLIT LOOKING DOWN. A slit is narrowest downward: through it a man at his feet, lying or stooping, is out of his
   sight unless he bows his head a long way (EST: all of it to 30 degrees below level, nothing past 55). The man on top
   of another on the ground works his dagger by feel unless he lifts his visor (wrestle.js).

   DOWN AND UP. A man knocked or thrown down gets up as a body does: men-balance.js has him down, then rising, and
   locomotion.js lifts him at the power of his legs against his mass with the harness on it (its weight is already in
   that mass). What is added here is the way he rises: one taught to rise in harness rolls to his hands and knees and
   comes up (Jaquet et al. 2016: in a fitted replica a man "easily" stood up from lying; no time was measured); one never
   taught tries to sit up under it, which costs him more as the harness is a larger share of his own body and fits him
   worse (EST). A man on top of him holds him down (wrestle.js).

   THE CONTRACT
   S.visorModel = {on, n, stats}; S.harnessRiseModel = {on, n}; S.harnessBodySwitches (this file's two and wrestle.js's)
   u.harness.visorUp (bool) and u.harness.askew (the time the helm was knocked round, or 0): harness.js's record, and
   harness.js honours both in its cover, its gaps and mcSeeing (S.harnessModel.visorUpOwn); this file changes them only
   through P.harnessVisor and P.harnessSetRight (harness.js's: its cover cache and the drawing's version move with them).
   P.visorWeigh(u) -> {open, closed}   the harm he expects with it up and with it down
   P.visorAct(u, up) -> s the act takes (0: he cannot now)      P.helmSetRight(u) -> s
   P.hbVisorSteps(u, 'visor'|'right') -> hands.js steps (harness-acts.js hands them to hands.js; the timer sums them)
   P.hbCommit(u, kind, arg)            the act's effect, at the end of its step
   P.bodyRecoverK(u) -> factor on his breath's return (heart.js reads it, as it reads bodyEffortK): the visor's only. The
                                       breastplate's restriction is counted once, in harness.js's cost of moving (Askew
                                       measured a cost, not a recovery), so u.harness.breath is not read here
   P.harnessRiseK(u) -> factor on his time to rise (locomotion.js stepPosture reads it for a man in harness)
   u._hb = {next, act, seen (Map id -> t)}: his own */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S}=root.CinderSim,P=S.prototype;
const DM=()=>root.CinderDMath;
const clamp=(x     ,a     ,b     )=>x<a?a:x>b?b:x;
const MM=S.meleeModel||(S.meleeModel={on:true}),HM=S.harnessModel||(S.harnessModel={on:true});
const VM=S.visorModel||(S.visorModel={on:true}),RM=S.harnessRiseModel||(S.harnessRiseModel={on:true});
for(const L of [S.harnessBodySwitches||(S.harnessBodySwitches=[]),S.meleeSwitches||(S.meleeSwitches=[]),S.livingSwitches||(S.livingSwitches=[])])
 for(const n of ['visorModel','harnessRiseModel'])if(!L.includes(n))L.push(n);
const vOn=()=>MM.on===true&&HM.on===true&&VM.on===true;
const rOn=()=>MM.on===true&&HM.on===true&&RM.on===true;
const SALT=0x48423638;
const alive=(u     )=>!!(u&&u.alive&&!u.dead&&!u.editorRemoved);
const up=(u     )=>alive(u)&&!u.incapacitated;

/* ---- the numbers (EST unless cited) --------------------------------------------------------------------------------- */
const V=VM.n=Object.assign(VM.n||{},{
 every:.3,                 // s between his weighings of the visor
 R:12,                     // m: what is nearer than this he weighs
 reach:{man:1.6,dead:1.45},// m a man's weapon reaches with a step, and one of them's arms and lurch (grapple.js .95 + .5)
 walk:1.4,vmax:4.5,        // m/s: the walk the dead's speeds are relative to (zombies.js, hands.js); a man's best if his legs are not known
 judge:[.05,.45],          // sd of his estimate of a threat's time to reach him, as a share of it: expert .. never fought (melee-contact.js C.judge)
 face:[.4,1.2],            // the harm he believes an open face costs: .4 + 1.2 x what he knows of fighting in harness
 breath:{at:[.8,.45],w:.6},// fatigue from which he values his breath: .8 for a man never taught, .35 lower for one who is; its weight
 see:{w:.3,lost:4,gap:.5}, // the worth of seeing about him; s he remembers a threat he lost from his slits; seeing the gap he works at (wrestle.js)
 busy:.2,                  // a threat whose hands are both held counts for this much of one
 est:.3,                   // sd of his estimate, as a share, for a man never taught (times 1 - knowledge)
 keep:.08,                 // a change must gain this much: he does not fidget with it
 taught:30,                // s a bite in his face is fresh enough to have taught him
 below:[.52,.96],          // rad below level: all seen to the first through a closed visor, nothing past the second (EST: 30 and 55 degrees)
 eyeZ:{stand:1.62,crouch:.95,prone:.25},   // m: his eyes, standing, kneeling, lying (for a man of 1.8 m)
 act:{tol:.03,grasp:.15,correct:.15,lift:.12,shield:1.3,turn:[.5,.6],tuck:.3},  // m the visor's edge his fingers find; s to close on it; s a correction by feel; s to swing it; a shield on that arm; s to turn a knocked helm round (+ by misfit); s to get the weapon out of the way
 sites:{guard:[.31,-.09,1.24],visor:[.16,0,1.62],side:[.05,-.18,.96]},   // m on the standard man (hands.js's guard and side; the visor a hand before his eyes)
 recover:.75,              // his breath's return with the visor down (the visor's alone: the breastplate's restriction is in harness.js's cost of moving, Askew 2012, and not counted again here)
 hear:{down:.45,up:.75},   // how far he hears footsteps under a visored helm, down and up
 stats:{weighed:0,raised:0,lowered:0,setRight:0,acts:0,secsUp:0,timer:0}
});
const R=RM.n=Object.assign(RM.n||{},{
 sit:1.5,                  // one never taught, sitting up under it: his time to rise grows by this times the harness's share of his body
 misfit:1                  // ...and that again by how badly it fits him (u.harness.fit, 1 made to his measure: harness.js)
});

/* ---- his own dice, and the man ---------------------------------------------------------------------------------- */
P.hbRand=function(u     ){u._hbN=(u._hbN|0)+1;return S.livingDice((this.diceSeed>>>0)^SALT,typeof u.id==='number'?u.id:0,u._hbN);};
P.hbGauss=function(u     ){const D=DM(),a=Math.max(1e-12,this.hbRand(u)),b=this.hbRand(u);return Math.sqrt(-2*D.ln(a))*D.cos(6.283185307179586*b);};
const hb=(u     )=>u._hb||(u._hb={next:0,act:null,seen:null});
function knowOf(u     ){const c=u.person&&u.person.cqc;return c&&c.harness!=null?clamp(+c.harness,0,1):0;}
function readOf(sim     ,u     ){return sim.meleeSkillOf?clamp(sim.meleeSkillOf(u,'reading'),0,1):sim.cqcSkillOf?sim.cqcSkillOf(u):.3;}
/* the normal distribution's integral (Abramowitz & Stegun 7.1.26), for his estimate that a threat arrives first */
function phi(z     ){const D=DM(),x=Math.abs(z)/Math.SQRT2,t=1/(1+.3275911*x),e=1-t*(.254829592+t*(-.284496736+t*(1.421413741+t*(-1.453152027+t*1.061405429))))*D.exp(-x*x);return z>=0?.5*(1+e):.5*(1-e);}
S.hbPhi=phi;
const Tlim=(D     ,vmax     ,amax     )=>D<1e-9?0:Math.max(1.875*D/vmax,Math.sqrt(5.774*D/amax));
const dist3=(a     ,b     )=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);

/* ---- the record: whether it is up, and whether the helm sits true ------------------------------------------------- */
/* (harness.js keeps visorUp and askew on its record, and its cover, gaps and eyes honour them; this file only decides) */
/* (a visored helm comes onto a man by any of harness.js's three ways: his harness put on whole, a piece put on (arming.js
   arms him piece by piece, and strips him first), or his pieces re-derived; each puts him among the men weighed) */
const hbJoin=(sim     ,u     )=>{if(vOn()&&u&&u.harness&&u.harness.visor)(sim._hbMen||(sim._hbMen=new Set())).add(u);};
for(const k of ['harnessWear','harnessAdd','harnessRefresh']){const base=P[k];
 if(base)P[k]=function(u     ){const h=base.apply(this,arguments);hbJoin(this,u);return h;};}
/* what his eyes give him: through the slits (harness.js's 35 degrees), all of it with the visor up, next to nothing with
   the helm knocked round (harness.js's); and through a closed visor nothing far below level */
const baseSee=P.mcSeeing;
if(baseSee)P.mcSeeing=function(u     ,v     ){
 const H=u&&u.harness;
 if(!vOn()||!H||!H.visor||!v)return baseSee.apply(this,arguments);
 const s=baseSee.apply(this,arguments);
 if(H.visorUp||s<=0)return s;
 const k=this.bodyK?this.bodyK(u):1,ph=u._ph!=null?u._ph:u.posture==='prone'?.12:u.posture==='crouch'?.55:1;
 const ez=(ph<.34?V.eyeZ.prone:ph<.78?V.eyeZ.crouch:V.eyeZ.stand)*k;
 const vd=v.zombie?(v.bal&&(v.bal.mode==='down'||v.bal.mode==='crawl')||v.posture==='prone'):v.mbal&&(v.mbal.mode==='down'||v.mbal.mode==='falling')||v.posture==='prone';
 const vz=(vd?.2:v.posture==='crouch'?.8:1.25)*(this.bodyK?this.bodyK(v):1);
 const d=Math.max(.05,Math.hypot(v.x-u.x,v.y-u.y)),el=Math.atan2(ez-vz,d);
 return el<=V.below[0]?s:el>=V.below[1]?0:s*(V.below[1]-el)/(V.below[1]-V.below[0]);
};

/* ---- the weighing ---------------------------------------------------------------------------------------------------- */
function vBestOf(v     ){
 if(v.zombie){const T=S.zombieTypes&&S.zombieTypes[v.zombie];return(T&&T.speed||1)*V.walk;}
 const c=v._lcap;return c&&c.v0>0?c.v0:V.vmax;
}
/* the time his hand takes to bring it down from now, and his reaction to what he sees (melee-men.js's .19 s and Hick's share) */
function downT(sim     ,u     ){let T=0;for(const s of sim.hbVisorSteps(u,'visor'))if(T+=s.T,s.fx)break;return T+.19+.07*(1-readOf(sim,u));}
/* What raising it lays open to each kind of threat: to a man's point, the band of his eyes that the slit was (always); to
   one of the dead, what its teeth find at his face (a bite asks for the face, never the eye: infection.js), as the skin's
   odds through what covers it up against down. With a bevor at his chin the dead find steel either way, and his visor is
   nothing to them. */
function deadOpen(u     ){
 if(!S.harnessCoverAsIf)return 1;
 const odds=(c     )=>S.biteSkinOdds?S.biteSkinOdds('face',c):c==='bare'?.9:0;
 return clamp(odds(S.harnessCoverAsIf(u,'face',true))-odds(S.harnessCoverAsIf(u,'face',false)),0,1)/Math.max(.05,odds('bare'));
}
P.visorWeigh=function(u     ){
 const H=u.harness,t=this.time,B=hb(u),k=knowOf(u),rd=readOf(this,u),f=clamp(u.fatigue||0,0,1);
 V.stats.weighed++;
 const Td=downT(this,u),sdK=V.judge[0]+(V.judge[1]-V.judge[0])*(1-rd);
 let exDead=-1;
 let open=0,lost=0;
 const seen=B.seen||(B.seen=new Map());
 for(const v of this.units){
  if(v===u||!up(v)||v.team===u.team||v.vehicle||v.prisoner)continue;
  const dx=u.x-v.x,dy=u.y-v.y;if(Math.abs(dx)>V.R||Math.abs(dy)>V.R)continue;
  const d=Math.sqrt(dx*dx+dy*dy);if(d>V.R)continue;
  const see=d<1.2?1:this.mcSeeing(u,v);
  if(see<=.05){const s0=seen.get(v.id);if(s0!=null&&t-s0<V.see.lost){lost++;}else continue;}
  else seen.set(v.id,t);
  /* the pace he allows it: what it could do, as far as he knows to allow for it; what it is doing now, if he does not */
  const vB=vBestOf(v),vx=v._vx,vy=v._vy,vN=vx!=null?Math.max(0,(vx*dx+vy*dy)/Math.max(.05,d)):vB*.5;
  const vc=Math.max(.3,vN+(vB-vN)*k),reach=v.zombie?V.reach.dead:(v._mf&&v._mf.reach>0?v._mf.reach:V.reach.man);
  const tA=Math.max(0,d-reach)/vc,sd=Math.max(.05,sdK*tA);
  /* one whose hands are both held (a grip on his wrists, or his on a man) can hardly reach his face */
  const busy=!v.zombie&&this.gripHandsFree&&this.gripHandsFree(v)<1?V.busy:1;
  if(v.zombie&&exDead<0)exDead=deadOpen(u);
  open+=phi((Td-tA)/sd)*busy*(see<=.05?.5:1)*(v.zombie?exDead:1);
 }
 for(const [id,s0] of seen)if(t-s0>V.see.lost)seen.delete(id);
 /* teeth or a point in his face a moment ago teach him what it is worth, whatever he was taught */
 const hurt=!!(u.lastBite&&u.lastBite.part==='face'&&u.lastBite.broke&&t-u.lastBite.t<V.taught);
 open=Math.min(1,open)*(V.face[0]+V.face[1]*(hurt?1:k))*Math.max(0,1+V.est*(1-k)*this.hbGauss(u));
 const f0=V.breath.at[0]-(V.breath.at[0]-V.breath.at[1])*k;
 let closed=clamp((f-f0)/Math.max(.05,1-f0),0,1)*V.breath.w+(lost?V.see.w*Math.min(1,lost/2)*(.2+.8*k):0);
 if(u._wr&&u._wr.phase==='top')closed+=V.see.gap*(.2+.8*k);
 return{open,closed,lost};
};
/* His hand to the visor and back: a reach from his guard to it (body.js's minimum-jerk limits), his fingers finding its
   edge by feel (each correction halves the endpoint error: hands.js's rule) and swinging it, and back to his weapon. To
   set a knocked helm right, both hands to it and the helm turned back on his head (longer if it fits him badly), with his
   weapon tucked out of the way first. Skill is his practice in harness (p.cqc.harness), not the firearms' handling. */
P.hbVisorSteps=function(u     ,kind     ){
 const BM=S.bodyMotor,SITE=S.handsSites&&S.handsSites.visor?S.handsSites:V.sites;
 const sk=knowOf(u),fear=this.meleeFear?clamp(this.meleeFear(u),0,1):0,b=this.bodyOf?this.bodyOf(u):null;
 const k=b&&b.seg&&b.seg.arm&&BM&&BM.std&&BM.std.arm?b.seg.arm/BM.std.arm:1;
 const vmax=BM?BM.reach.vmax:4.5,amax=BM?BM.reach.amax:45,eb=BM?BM.err.base-BM.err.skill*sk:.012-.008*sk,ef=BM?1+BM.err.fear*fear:1+.8*fear;
 const rt=BM?BM.rt.base-BM.rt.skill*sk+BM.rt.fear*fear:.2-.1*sk+.06*fear;
 const D=dist3(SITE.guard,SITE.visor)*k,T=Tlim(D,vmax,amax);let n=0,e=eb*ef*(T>0?D/T:0);while(e>V.act.tol/2&&n<8){e/=2;n++;}
 const sh=u.meleeShield?V.act.shield:1,A=V.act;
 const st=(ph     ,T_     ,R_     ,L_     ,fx      )=>({ph,T:T_,R:R_,L:L_,gun:null,look:false,n:0,held:null,commit:false,item:null,stoop:0,stoop0:0,fx:fx||null});
 if(kind==='right'){
  const fit=u.harness&&u.harness.fit!=null?clamp(u.harness.fit,0,1):1,o=this.meleeObjOf?this.meleeObjOf(u):null,ph=o&&S.meleeObjects&&S.meleeObjects[o]?S.meleeObjects[o].phys:null;
  const tuck=ph&&(ph.L||0)>.5?A.tuck:0;
  return[st('reach',rt+tuck+T*sh,['guard','visor'],['guard','visor']),
   st('turn',A.grasp+n*A.correct+A.turn[0]+A.turn[1]*(1-fit)+A.turn[1]*.5*(1-sk),['visor','visor'],['visor','visor'],'hbRight'),
   st('back',T+tuck,['visor','guard'],['visor','guard'])];
 }
 return[st('reach',rt+T*sh,null,['guard','visor']),st('lift',A.grasp+n*A.correct+A.lift,null,['visor','visor'],'hbVisor'),st('back',T*sh,null,['visor','guard'])];
};
const handsActs=()=>!!(S.harnessActs&&S.handlingModel&&S.handlingModel.on===true);
/* whether his hand is free for it now: not with a blow in the air (bringing it down he will do as soon as his blow has
   landed, before he starts another: it is the urgent one), not held, not falling */
function canAct(sim     ,u     ,urgent     ){
 const t=sim.time,f=sim.meleeFight?sim.meleeFight(u):null,B=hb(u);
 if(B.act||u.hands||!up(u)||u.melee&&u.melee.grappledBy!=null)return false;   // (a man on him: hands.js stops every act but the dagger's)
 if(f&&(f.plan&&t<(urgent?f.plan.tContact||0:f.plan.tEnd||0)||!urgent&&t<(f.busyUntil||0)||f.stuck))return false;
 if(sim.gripHandsFree&&sim.gripHandsFree(u)<1||u._wr&&u._wr.lay)return false;   // (laying a dagger's point on the ground: wrestle.js)
 const mb=u.mbal;if(mb&&(mb.mode==='falling'||mb.mode==='down'||mb.mode==='stagger'&&!mb.driven))return false;
 return!(u.downUntil>t);
}
function start(sim     ,u     ,kind     ,arg     ,intent     ){
 const t=sim.time,f=sim.meleeFight?sim.meleeFight(u):null,B=hb(u);
 let T=0;
 if(handsActs()&&sim.handsStart){T=sim.handsStart(u,kind==='visor'?'hbVisor':'hbRight',arg);if(T>0&&u.hands)u.hands.arg=arg;}
 if(!(T>0)){
  /* no hands model: the same steps, as a timer */
  const st=sim.hbVisorSteps(u,kind);let c=t,at=null;for(const s of st){c+=s.T;if(s.fx&&at==null)at=c;}
  T=c-t;B.act={kind,arg,at:at!=null?at:c,end:c,done:false};V.stats.timer++;
 }
 if(f)f.busyUntil=Math.max(f.busyUntil||0,t+T);
 u.intent=intent;V.stats.acts++;
 return T;
}
P.visorAct=function(u     ,upW     ){
 if(!vOn()||!u||!u.harness||!u.harness.visor||!!u.harness.visorUp===!!upW||!canAct(this,u,!upW))return 0;
 return start(this,u,'visor',{up:!!upW},upW?'Lifting his visor to breathe and look about':'Bringing his visor down');
};
P.helmSetRight=function(u     ){
 if(!vOn()||!u||!u.harness||!u.harness.askew||!canAct(this,u,true))return 0;
 return start(this,u,'right',null,'Setting his helm right: he can see nothing');
};
P.hbCommit=function(u     ,kind     ,arg     ){
 if(!vOn()||!u||!u.harness||!alive(u))return;
 const t=this.time;
 if(kind==='visor'){const w=!!(arg&&arg.up);this.harnessVisor(u,w);if(w)V.stats.raised++;else V.stats.lowered++;}
 else if(kind==='right'){this.harnessSetRight(u);V.stats.setRight++;}
 if(this.meleeEvent)this.meleeEvent({kind:'tech',t,a:u.id,b:null,tech:kind==='right'?'helm':'visor',how:kind==='right'?'right':arg&&arg.up?'up':'down',out:null,x:u.x,y:u.y});
};
P.visorThink=function(u     ){
 const H=u.harness;
 if(H.askew){this.helmSetRight(u);return;}
 if(!canAct(this,u,!!H.visorUp))return;
 const w=this.visorWeigh(u);
 if(!H.visorUp&&w.closed>w.open+V.keep)this.visorAct(u,true);
 else if(H.visorUp&&w.open>w.closed+V.keep)this.visorAct(u,false);
};
/* each step: the timer's acts, and his weighing on his own cadence (the men with a visor only: nothing in a battle) */
const baseStep=P.step;
P.step=function(dt     ){
 const r=baseStep.apply(this,arguments);
 const M=this._hbMen;
 if(M&&M.size&&vOn()&&dt>0){
  const t=this.time;
  for(const u of M){
   if(!alive(u)){M.delete(u);continue;}
   /* (a man with no visored helm on him now stays among them: stripped to be armed, his helm goes on again) */
   if(!u.harness||!u.harness.visor){if(u._hb&&u._hb.act)u._hb.act=null;continue;}
   const B=hb(u);
   if(u.harness.visorUp)V.stats.secsUp+=dt;
   if(B.act){
    if(!up(u)||u.downUntil>t||u.mbal&&(u.mbal.mode==='falling'||u.mbal.mode==='down')||this.gripsOn&&this.gripsOn(u).some((g     )=>g.held===u.id)){B.act=null;}
    else{if(!B.act.done&&t>=B.act.at){B.act.done=true;this.hbCommit(u,B.act.kind,B.act.arg);}if(t>=B.act.end)B.act=null;}
   }
   if(u.incapacitated||t<B.next)continue;
   B.next=t+V.every;
   this.visorThink(u);
  }
 }
 return r;
};
const baseNarr=S.meleeNarrate;
if(baseNarr)S.meleeNarrate=function(ev     ,sim     ){
 if(ev&&ev.kind==='tech'&&(ev.tech==='visor'||ev.tech==='helm')){
  const u=sim&&(sim.entity?sim.entity(ev.a):sim.units[ev.a]),p=u&&(sim.ensurePerson?sim.ensurePerson(u):u.person),nm=p&&p.name?p.name.split(' ').slice(-1)[0]:'He';
  return nm+(ev.how==='right'?' sets his helm right.':ev.how==='up'?' lifts his visor.':' brings his visor down.');
 }
 return baseNarr.apply(this,arguments);
};

/* ---- the breath and the ears -------------------------------------------------------------------------------------- */
const baseRecover=P.bodyRecoverK;
P.bodyRecoverK=function(u     ){
 const k=baseRecover?baseRecover.apply(this,arguments):1;
 return vOn()&&u&&u.harness&&u.harness.visor&&!u.harness.visorUp?k*V.recover:k;
};
/* the helm over his ears: footsteps carry less far to him, more with the visor down (senses.js reads the carry once a hearing) */
const baseHear=P.hearMovement,baseCarry=P.soundCarry;
if(baseHear&&baseCarry){
 P.hearMovement=function(u     ){
  if(!vOn()||!u||!u.harness||!u.harness.visor)return baseHear.apply(this,arguments);
  this._hbEar=u.harness.visorUp?V.hear.up:V.hear.down;
  try{return baseHear.apply(this,arguments);}finally{this._hbEar=null;}
 };
 P.soundCarry=function(){const k=baseCarry.apply(this,arguments);return this._hbEar?k*this._hbEar:k;};
}

/* ---- getting up in harness ---------------------------------------------------------------------------------------- */
P.harnessRiseK=function(u     ){
 if(!rOn()||!u||!u.harness)return 1;
 const b=this.bodyOf?this.bodyOf(u):S.bodyOf(u),hk=clamp((u.harnessKg||0)/Math.max(30,b.mass||75),0,1);
 const fit=u.harness.fit!=null?clamp(u.harness.fit,0,1):1;
 return 1+R.sit*(1-knowOf(u))*hk*(1+R.misfit*(1-fit));
};
Object.assign(VM,{owner:'Harness 6.8 (H2)'});
})(typeof globalThis!=='undefined'?globalThis:this);
