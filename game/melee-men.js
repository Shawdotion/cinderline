/* GENERATED from src/melee-men.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Men against men (melee M1b, "the read, the parry, the bind, footwork"; melee.md §4.5-§4.7, §4.9 between men). Owner:
   this file. Under S.meleeMenModel with S.meleeModel: off, every wrapper here hands straight to what it wraps, nothing is
   made, and two men in the contact engine fight as they did in 6.4.3, to the bit.

   Until now two men in the contact engine traded blows as two machines might: each timed his own blow and swung it, and
   nothing either did took any notice of the other's. Now each man watches the other, and everything he does about it is
   what he can see, what he can do in the time left, and what his body can bring to it. Nothing here rolls an outcome.

   THE READ. A blow can be read from the moment the man means it (body.js plan.cue: an untrained man's shoulders, breath
   and eyes give it away before his arms move; a trained man shows nothing until he moves) through its wind-up (the
   telegraph) to the strike. The other reads it at cue + telegraph x (1 - reading) + his reaction: 0.19 s that no training
   takes away (simple reaction, Lewinski's order), more for the choice he must make (Hick's share, which skill shortens:
   Mori 2002), for fear, and a little noise of his own. Reading is his skill at it times what his eyes give him (the light
   on the other man and where he is in his field of view: melee-contact.js mcSeeing). A blow he cannot see he does not
   read. A thrust from a trained man has almost no telegraph, so at arm's length it lands before anyone can answer it:
   action beats reaction, and nothing is written to make it so.

   THE ANSWER. At the read he takes whichever of the things he can do in the time he thinks is left costs him least by his
   own estimate (§4.6): nothing; meet it (a parry with what he holds, or his arm); step back out of its reach; step aside
   (a thrust, or a cut coming straight down; a flat swing still finds him); hit first (a stop-hit, if his blow would land
   well before; it often does not stop theirs, and both land: the double hit); or cover. What he believes is coming is
   what he answers: a short blade low in a hand, in poor light or the corner of his eye, is a fist to him until it cuts him,
   so he blocks it with his arm and is cut. His estimates carry an error his skill narrows. His own blow already in the air
   cannot be called back.

   THE PARRY IS TWO OBJECTS MEETING. He brings what he holds to where the blade will pass in front of him (body.js
   'parry'), held across the plane the blade sweeps (the normal of its blade and its motion: the right angle every school
   teaches), at the part of his own blade he means to meet it with (the trained man the strong part near the hilt). It is
   not a die and not a timer: at the blow's arrival both objects are followed through the last moments before it (body.js
   bodyPointAt, each man's own planned motion) and they meet only if they actually come within a blade's thickness of each
   other. If they meet, the question is whether he turns it: the blow's momentum at the point of contact (the effective mass
   there times its speed) must be turned through the angle that takes it off the part it was aimed at, and he turns it with
   the momentum his parry brings (his arms and his object, moving to meet it: a parry that meets the blow moving beats it,
   one that waits for it only blocks) and what his arms can push in the instant of contact, limited by his grip's leverage
   about his hands (strong near the hilt, weak at the point). Turned: nothing reaches him. Not turned: it beats the parry
   down and lands with what is left. If his arm met it instead (no object, or a parry in the wrong place), the blow lands
   on the forearm: the defence wound, from the geometry.

   THE BIND. Two blades that meet and stay together (turned, but not knocked away) are bound. Each man feels the bind (a
   touch reaction, faster than sight and working in the dark: 0.13 s and more for the untrained) and judges whether he is
   strong or weak in it: the force he can put on the other blade where they cross, his push or his grip's leverage about
   his hands, against the other's. A trained man who feels himself strong winds along the blade into a thrust or a cut the
   other, weak in the bind, struggles to turn; one who feels himself weak takes his blade off and round to the other side.
   The untrained push, or step out. Whoever feels it first acts first.

   FOOTWORK AND MEASURE. Between blows a trained man keeps his distance where it serves him: with the longer reach, at his
   own striking distance, letting the other come onto his point; outreached, just beyond the other's reach (as he judges it
   from the weapon he believes the other holds), waiting for him to commit, and in on his recovery the moment he misses or
   is turned aside; out again after his own blow. He circles toward open ground and away from walls; after waiting long
   enough he goes in himself. An answer that needs his feet (a step back or aside) is a step: a minimum-jerk move of his body
   over a step's time, each foot planted and lifted in turn (body.js poseInto), placed so that the blow meets his body
   where it is at that instant. The untrained walk straight in, as before.

   THE LINE. A trained man chooses where to cut against a man (melee-contact.js asks meleeLineFor): the side the other's
   guard leaves open, high or low by where his hands are, with room for the wind-up (the arc check), and not again the
   line just turned aside. An untrained man swings his habit, now and then an overhead chop.

   A BLOW STOPS WHERE IT LANDS. A blow that lands, or meets a parry, stops where it met (body.js bodyStop): the arms are
   held there a moment (a blunt blow briefly, an edge or a point a little longer, working against what it entered) and come
   back to guard from there. A blow that misses carries on through.

   THE CONTRACT
   S.meleeMenModel = {on, n (the numbers, EST unless cited), stats}
   P.mmComing(u, v, pair, plan, key, tech, part)  a blow planned by u at v: v's read is put on the heap (mcStrike, wrapped)
   P.mmAnswer(u, v, pair, plan, read, t)          v's answer at his read
   P.mmMeetParry(u, v, pair, plan, parry, t, B)   the two objects followed to the blow's arrival -> 'held'|'beaten'|'arm'|'miss'
   P.mmStep(u, dx, dy, T, why[, t0])              a step of footwork; P.mmStepPos(u, t) -> {x, y} | null where it has him
   P.mmFootwork(u, v) -> true                     his measure against the man in front of him (ai-soldier.js handToHand, wrapped)
   P.meleeLineFor(u, v, key, tech, line, arc, skill, at) -> {line, side, arc} | null
   pair.mmBind = {t0, a, d, rA, rD, done, by, act}  two blades bound; heap kinds 'mmRead', 'mmFeel', 'mmBindEnd', 'mmRecover'
   u._mmParry {against, n, plan, obj, rD}; u._mmStep {x0, y0, dx, dy, t0, T, why}; u._mmLast {line, side, out, t};
   u._mmKnows {[other id]: key}: the blade he now knows the other has. */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S}=root.CinderSim,P=S.prototype;
const DM=()=>root.CinderDMath;
const clamp=(x     ,a     ,b     )=>x<a?a:x>b?b:x;
const MM=S.meleeModel||(S.meleeModel={on:true});
const MEN=S.meleeMenModel||(S.meleeMenModel={on:true});
const on=()=>MM.on===true&&MEN.on===true;
const OBJ=S.meleeObjects||{};
const H=S.meleeEventKinds||(S.meleeEventKinds={});
const SALT=0x4d454e31;
const ent=(sim     ,id     )=>id==null?null:sim.entity?sim.entity(id):sim.units[id];
const alive=(u     )=>!!(u&&u.alive&&!u.dead&&!u.editorRemoved);
const up=(u     )=>alive(u)&&!u.incapacitated;
const mj=(x     )=>{x=clamp(x,0,1);return x*x*x*(10+x*(-15+6*x));};
const sub=(a     ,b     )=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a     ,b     )=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a     ,k     )=>[a[0]*k,a[1]*k,a[2]*k];
const dot=(a     ,b     )=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=(a     )=>Math.sqrt(dot(a,a)),unit=(a     )=>{const l=len(a);return l>1e-9?mul(a,1/l):[0,0,1];};
const cross=(a     ,b     )=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];

/* ---- the numbers (EST unless cited) -------------------------------------------------------------------------------- */
const N=MEN.n=Object.assign(MEN.n||{},{
 readBase:.15,             // of a man's blow a man who never fought reads (a lurching walker's reach, plain to see, is .35)
 /* anticipation: a trained man reads an attack from the body before the blade moves (Mori, Ohtani & Imanaka 2002:
    experts predicted attacks from video better than novices; their simple reaction was no faster): up to this many
    seconds before its cue, by his reading and what he sees, and a little more when the other comes in at a run (EST) */
 antic:.12,anticRun:.05,
 react:.19,choice:.07,fear:.04,sd:.03,     // s: simple reaction, Hick's share, fear, noise (as melee-contact.js's answer)
 tauErr:.06,               // s: sd of his estimate of when it lands, for a man who reads nothing (§4.5)
 seeKnife:.45,             // of a short blade he must see to know it for one
 est:{sd0:.25,sd1:.05},    // sd of his estimates (the untrained, the expert: §4.6)
 harm:{blade:1,chop:1.2,heavy:.8,club:.6,fist:.25},
 cost:{parryObj:.04,parryArm:.45,back:.08,aside:.06,counter:.1,cover:.05},
 parry:{
  minL:.25,                // m: shorter than this he meets it with his arm
  travel:.32,              // m his hands go from guard to the line (for his estimate)
  window:.12,dtS:.001,     // s before the blow's arrival the two are followed, and the step (a sword's tip moves 2 cm in it)
  cov:{obj:.05,arm:.07},   // m: within this they meet (a blade's thickness and a little; a forearm's)
  dt:.03,                  // s of the contact in which his arms push (his hands giving a few centimetres under it)
  defl:{head:.29,neck:.3,trunk:.42,limb:.25},   // rad the blow must be turned to miss what it was aimed at
  untrained:.5,            // a parry met square and late needs this much more: (1 + .5 (1 - skill))
  armK:.018,               // of his mass, the effective mass of one arm at the hand
  meet:[.65,.35],          // where on his own blade he means to meet it: hit x (.65 - .35 skill)
  lineErr:[.1,.02],        // m: sd of his reading of where it will pass (.1 (1 - reading) + .02)
  beat:1.6                 // turned with this much to spare, it is knocked away, not bound
 },
 step:{back:.45,aside:.38,Tback:[.36,.26],Taside:[.32,.24]},   // m; s for a man who never fought .. an expert
 bind:{minL:.35,feel:[.13,.12,.05],tauOne:25,tauTwo:55,sigma:[.5,.1],maxT:1.6,push:22},
 stop:{blunt:.06,cut:.1,stab:.12,parried:.05},
 measure:{trained:.3,margin:.3,outreach:.15,wait:[1.2,4.5],circle:.3,errR:.3,
  commit:1},                // s: (From life 7.336) once he goes in he keeps going in this long, or until his blow (EST: a
                            // second covers the metre from his waiting place at a run)
 line:{noise:.3,habitDown:.3},
 stats:{reads:0,unseen:0,late:0,committed:0,answers:{},parries:0,held:0,beaten:0,arm:0,missed:0,knocked:0,guardMet:0,guardPassed:0,binds:0,bindActs:{},steps:0,enter:0,stops:0,lines:{}}
});

/* ---- his own dice (never the battle's, never another file's stream) ------------------------------------------------ */
P.mmRand=function(u     ){u._mmN=(u._mmN|0)+1;return S.livingDice((this.diceSeed>>>0)^SALT,typeof u.id==='number'?u.id:0,u._mmN);};
P.mmGauss=function(u     ){const D=DM(),a=Math.max(1e-12,this.mmRand(u)),b=this.mmRand(u);return Math.sqrt(-2*D.ln(a))*D.cos(6.283185307179586*b);};
const readOf=(sim     ,u     )=>sim.meleeSkillOf?sim.meleeSkillOf(u,'reading'):sim.cqcSkillOf(u);
const bodyOf=(sim     ,u     )=>sim.bodyOf?sim.bodyOf(u):S.bodyOf(u);
P.mmEvent=function(ev     ){if(this.meleeEvent)this.meleeEvent(ev);};

/* What he believes is coming: a short blade he has not seen clearly is a fist to him until it has cut him (§4.5). */
function believed(v     ,u     ,key     ,see     ){
 if(key==null)return null;
 const o=OBJ[key];if(!o)return key;
 if(o.kind==='knife'&&see<N.seeKnife&&!(v._mmKnows&&v._mmKnows[u.id]===key))return null;
 return key;
}
const HEADS     ={brain:1,eye:1,face:1,jaw:1};
function harmOf(key     ,part     ){
 const head=HEADS[part]||part==='neck';
 let h=N.harm.fist;
 if(key!=null){
  const ph=OBJ[key]&&OBJ[key].phys||{},mech=S.meleeMechOf?S.meleeMechOf(key):ph.edge||ph.point?'cut':'blunt';
  h=mech==='stab'||mech==='cut'?N.harm.blade:mech==='chop'?N.harm.chop:(ph.m||0)>=1.2?N.harm.heavy:N.harm.club;
 }
 return h*(head?1.25:1);
}
const deflOf=(part     )=>HEADS[part]?N.parry.defl.head:part==='neck'?N.parry.defl.neck:part==='trunk'||part==='spine'||part==='pelvis'?N.parry.defl.trunk:N.parry.defl.limb;
const physOf=(key     )=>key&&OBJ[key]?OBJ[key].phys:null;
/* when his own planned blow starts its strike (the wind-up done): after it, it cannot be called back */
function strikeStart(v     ,plan     ){const bp=v._bp;if(bp&&bp.plan===plan&&bp.segs){const g=bp.segs.find((x     )=>x.ph==='strike');if(g)return g.t0;}return plan.t0!=null?plan.t0:plan.tContact;}

/* What his parry brings: the momentum of his arms and what he holds, moving to meet it, and what his arms push in the
   instant of contact (his push, or his grip's leverage about his hands where it meets: tau / r) */
function supply(sim     ,v     ,vo     ,obj     ,vPar     ,rD     ){
 const b=bodyOf(sim,v),str=b.strength&&b.strength.index||1,two=!!(obj&&vo&&vo.hands===2);
 const m=(obj&&vo?(vo.m||0):0)+N.parry.armK*b.mass*(two?1.6:1);
 const F=460*str*(two?1.7:1),tau=(two?N.bind.tauTwo:N.bind.tauOne)*(.8+.4*str);
 const Fres=obj?Math.min(F,tau/Math.max(.05,rD||.1)):F*.6;
 return m*vPar+Fres*N.parry.dt;
}
/* The force he can put on the other blade where they cross (the bind): his push, or his grip's leverage there */
function bindForce(sim     ,u     ,uo     ,r     ){
 const b=bodyOf(sim,u),str=b.strength&&b.strength.index||1,two=!!(uo&&uo.hands===2);
 return Math.min(460*str*(two?1.7:1),(two?N.bind.tauTwo:N.bind.tauOne)*(.8+.4*str)/Math.max(.05,r));
}
/* The body's premotor time (body.js's rule): at his read his reaction has already run, so his answer starts then, and the
   intent is asked as of that much before (the reaction is not counted twice) */
function premotor(v     ,skill     ,fear     ){const BM=S.bodyMotor||{rt:{base:.2,skill:.1,fear:.06}};return Math.max(0,BM.rt.base-BM.rt.skill*skill+BM.rt.fear*fear);}
/* His estimate of how long his hands take to the line (body.js's own limits for a 'parry', a heavy long thing slower) */
function parryTime(sim     ,v     ,vo     ,skill     ,fear     ){
 const BM=S.bodyMotor||{},PA=BM.parry||{vmax:6,amax:140,skill:[.7,1.2]},k=PA.skill[0]+(PA.skill[1]-PA.skill[0])*skill;
 const m=vo?(vo.m||0):0,hit=vo?(vo.hit||0):0,amax=PA.amax*k/(1+.8*m*Math.max(.3,hit)),D=N.parry.travel;
 return Math.max(1.875*D/(PA.vmax*k),Math.sqrt(5.774*D/amax));
}

/* ---- the read ------------------------------------------------------------------------------------------------------ */
const baseStrike=P.mcStrike;
/* (the blow's own contact event, as melee-contact.js pushes it: kept so that it can be met early, below) */
const basePush=P.mcPush;
P.mcPush=function(t     ,kind     ,pid     ,payload     ){if(kind==='contact'&&this._mmCap)this._mmCap.b=payload;return basePush.apply(this,arguments);};
P.mcStrike=function(u     ,v     ,p     ,key     ,tech     ,part     ,at     ){
 this._mmCap={b:null};
 let plan;try{plan=baseStrike.apply(this,arguments);}finally{var B=this._mmCap&&this._mmCap.b;this._mmCap=null;}
 if(plan&&on()&&u&&v&&!u.zombie&&!v.zombie&&up(v)){
  plan._mmTech=tech;plan._mmPart=part;plan._mmB=B;
  this.mmComing(u,v,p,plan,key,tech,part);
  if(B)this.mcPush(Math.max(this.mcTime(),plan.tContact-N.parry.window),'mmProbe',p.id,{B});
 }
 return plan;
};
P.mmComing=function(u     ,v     ,p     ,plan     ,key     ,tech     ,part     ){
 const f=this.meleeFight(u),n=f.n,t=this.mcTime();
 let tRead,reading=0,see=0;
 if(plan._mmBind){
  /* out of a bind he feels it through the blades, not sees it: the touch reaction, light or no light */
  const sk=this.cqcSkillOf(v),fear=this.meleeFear(v);
  tRead=t+N.bind.feel[0]+N.bind.feel[1]*(1-sk)+N.bind.feel[2]*fear;reading=.4+.5*sk;see=1;
 }else{
  see=this.mcSeeing(v,u);
  if(see<.05){N.stats.unseen++;return;}
  const rs=readOf(this,v),fear=this.meleeFear(v);
  reading=clamp(N.readBase+(1-N.readBase)*rs,0,1)*see;
  const cue=plan.cue!=null?plan.cue:plan.t0!=null?plan.t0:t,tele=plan.telegraph||0;
  const vin=p.vIn&&p.vIn[u.id]>1?1:0,antic=(N.antic+N.anticRun*vin)*rs*see;
  tRead=cue-antic+tele*(1-reading)+N.react+N.choice*(1-reading)+N.fear*fear+N.sd*Math.abs(this.mmGauss(v));
 }
 if(tRead>=plan.tContact-.03){N.stats.late++;return;}
 this.mcPush(Math.max(tRead,t),'mmRead',p.id,{by:u.id,on:v.id,n,part,tech,key,reading,see});
};
H.mmRead=function(e     ){
 const b=e.b,u=ent(this,b.by),v=ent(this,b.on);
 if(!on()||!up(u)||!up(v))return;
 const s=this._mc,p=s&&s.pairs.get(e.a);if(!p||p.closed!=null)return;
 const f=this.meleeFight(u),plan=p.plans[u.id];
 if(!plan||f.n!==b.n||!(plan.tContact>e.t))return;
 N.stats.reads++;
 this.mmAnswer(u,v,p,plan,b,e.t);
};

/* No new blow while his parry is up against one still coming, or his blade is bound: his arms are on it. */
const baseConsider=P.mcConsiderStrike;
P.mcConsiderStrike=function(u     ,v     ,p     ,d     ){
 if(on()&&u&&!u.zombie){
  const pa=u._mmParry;if(pa&&pa.plan&&u._bp&&u._bp.plan===pa.plan)return;
  if(p&&p.mmBind&&!p.mmBind.done)return;
 }
 return baseConsider.apply(this,arguments);
};

/* ---- the answer ---------------------------------------------------------------------------------------------------- */
P.mmAnswer=function(u     ,v     ,p     ,plan     ,b     ,t     ){
 const fv=this.meleeFight(v),skill=this.cqcSkillOf(v),fear=this.meleeFear(v),reading=b.reading;
 const tl=plan.tContact-t+N.tauErr*(1-reading)*this.mmGauss(v);
 const bk=believed(v,u,b.key,b.see),Hh=harmOf(bk,b.part);
 const sd=N.est.sd0-(N.est.sd0-N.est.sd1)*skill,est=(x     )=>clamp(x+sd*this.mmGauss(v),0,1);
 /* his own blow already on its way cannot be called back: both may land */
 const own=fv.plan;
 if(own&&own.kind==='strike'&&own.tContact>t&&t>=strikeStart(v,own)){
  N.stats.committed++;this.mmEvent({kind:'tech',t,a:v.id,b:u.id,tech:'committed',out:null,x:v.x,y:v.y});return;
 }
 if(fv.stuck)return;
 const held=!!(this.gripsOn&&this.gripsOn(v).some((g     )=>g&&g.held===v.id));
 const free=this.gripHandsFree?this.gripHandsFree(v):2;
 const vk=this.meleeObjOf(v),vo=physOf(vk),objParry=!!(vo&&(vo.L||0)>=N.parry.minL);
 const opts=[{kind:'none',H:Hh}];
 /* meet it */
 if(free>=1){
  const Tp=parryTime(this,v,vo,skill,fear),late=est(clamp(.5-(tl-Tp)/.12,0,1));
  const need=(plan.me||1)*(plan.v||5)*Math.sin(deflOf(b.part))*(1+N.parry.untrained*(1-skill));
  const beat=est(clamp((need/Math.max(.1,supply(this,v,vo,objParry,2.5,vo?(vo.hit||.3)*.5:.1))-.7)/.6,0,1));
  const armOnBlade=!objParry&&bk!=null&&harmOf(bk,'forearm')>=N.harm.blade*.9;
  const C=objParry?N.cost.parryObj:armOnBlade?N.cost.parryArm*(skill>=.4?.4:1):N.cost.parryObj*2;
  opts.push({kind:'parry',obj:objParry,H:(late+(1-late)*beat)*Hh+C}       );
 }
 /* step out of it: back past its reach, or aside off its line */
 const dx=v.x-u.x,dy=v.y-u.y,d=Math.hypot(dx,dy)||1e-6,ux=dx/d,uy=dy/d;
 const room=(x     ,y     )=>!(this.blocked&&this.blocked(x,y,.25));
 if(!held){
  const Tb=N.step.Tback[0]-(N.step.Tback[0]-N.step.Tback[1])*skill;
  const vin=p.vIn&&p.vIn[u.id]>0?p.vIn[u.id]:0,dC=d-vin*Math.max(0,tl);
  const need=(plan.reach||1.2)+(MM.contact.slack||.08)-dC+.05,got=N.step.back*mj(Math.max(0,tl)/Tb);
  if(room(v.x+ux*N.step.back,v.y+uy*N.step.back))opts.push({kind:'back',T:Tb,H:est(clamp(.5+(need-got)/.15,0,1))*Hh+N.cost.back}       );
  if(skill>=.25){
   const Ta=N.step.Taside[0]-(N.step.Taside[0]-N.step.Taside[1])*skill,got2=N.step.aside*mj(Math.max(0,tl)/Ta);
   /* (Right-handed) aside first to the striker's off-hand side, his left, (uy, -ux) in this world as he faces this man; else
      to his right. The +1 tried first had been (-uy, ux): the mirrored striker's off-hand side, a right-handed man's sword arm */
   const sx=-uy,sy=ux,side=room(v.x-sx*N.step.aside,v.y-sy*N.step.aside)?-1:room(v.x+sx*N.step.aside,v.y+sy*N.step.aside)?1:0;
   const swing=b.tech==='swing'||b.tech==='cut'||b.tech==='butt',ln=plan._mmLine||'diag';
   const finds=b.tech==='punch'?.3:!swing?0:ln==='flat'?1:ln==='down'?0:.6;   // a flat swing still finds him; a downward cut does not
   if(side)opts.push({kind:'aside',side,T:Ta,H:est(clamp(finds+(1-finds)*clamp(.5+(.32-got2)/.12,0,1),0,1))*Hh+N.cost.aside}       );
  }
 }
 /* hit first: his own blow landing well before theirs (the stop-hit); it does not always stop theirs */
 if(skill>=.3&&free>=1&&!(fv.plan&&fv.plan.tContact>t)){
  const tk=vk==null?'punch':vo&&vo.point&&!vo.edge?'thrust':'swing',der=this.meleeDerive(v,vk,tk);
  if(der){
   const BM=S.bodyMotor||{rt:{base:.2,skill:.1,fear:.06}},lat=Math.max(0,BM.rt.base-BM.rt.skill*skill+BM.rt.fear*fear);
   const bp=v._bp,ready=bp&&bp.plan&&bp.plan.kind==='ready'&&bp.objKey===vk;
   const wind=tk==='swing'&&!ready?der.T*(MM.contact.windK||1.2):0,Town=lat+wind+der.T;
   if(d<=(this.mcInReach?this.mcInReach(u,der):der.reach+(MM.contact.slack||.08))&&Town<tl-.05){   // (From life 7.336) to his front
    const disrupt=clamp((tl-Town)/.3,0,1)*(.4+.4*skill);
    opts.push({kind:'counter',tech:tk,H:(1-est(disrupt))*Hh-.35*harmOf(vk,'trunk')+N.cost.counter}       );
   }
  }
 }
 /* cover: the arms up against what he believes is a fist or a light club */
 if(free>=1&&tl>=.12&&(bk==null||harmOf(bk,'trunk')<=N.harm.club))opts.push({kind:'cover',H:Hh*.5+N.cost.cover});
 let best     =opts[0];for(const o of opts)if(o.H<best.H)best=o;
 const R=S.meleeRungs&&S.meleeRungs.get?S.meleeRungs.get('menAnswer'):null;
 if(R){const c=R.call(this,v,{other:u,tl,opts});if(c){const o=opts.find(x=>x.kind===c);if(o)best=o;}}
 N.stats.answers[best.kind]=(N.stats.answers[best.kind]||0)+1;
 if(best.kind==='none')return;
 const ev={kind:'tech',t,a:v.id,b:u.id,tech:best.kind,out:null,x:v.x,y:v.y,why:best.obj===false?'arm':null};
 if(best.kind==='parry'){
  const aim=parryAim(this,u,v,plan,vo,objParry,skill,reading);
  const pp=this.bodyIntent?this.bodyIntent(v,'parry',{obj:vk,target:aim.target,odir:aim.odir,at:t-premotor(v,skill,fear),skill}):null;
  if(!pp){N.stats.answers.parry--;return;}
  v._mmParry={against:u.id,n:b.n,plan:pp,obj:objParry,key:objParry?vk:null,rD:aim.rD,at:t};
  N.stats.parries++;
  /* raised inside the blow's last stretch: look for where they meet now (Motion 6.4.9) */
  if(plan._mmB&&plan.tContact-t<N.parry.window)this.mcPush(t,'mmProbe',p.id,{B:plan._mmB});
  /* a blow of his own still in its wind-up is given up for the parry: it no longer holds him, so he can answer from the
     parry the moment the other's blow has passed (the riposte); and the parry does not stay up once that moment is gone */
  if(fv.plan&&fv.plan.tContact>t)fv.busyUntil=Math.min(fv.busyUntil||0,plan.tContact+.05);
  this.mcPush(plan.tContact+.3,'mmRecover',p.id,{by:v.id,n:fv.n,key:vk,parry:pp});
 }else if(best.kind==='back'){
  this.mmStep(v,ux*N.step.back,uy*N.step.back,best.T,'back',t);
 }else if(best.kind==='aside'){
  this.mmStep(v,-uy*best.side*N.step.aside,ux*best.side*N.step.aside,best.T,'aside',t);
 }else if(best.kind==='counter'){
  const p2=this.meleeEngage(v,u,'engage');
  if(p2){p2.want[v.id]=true;this.mcStrike(v,u,p2,vk,best.tech,aimAt(this,v,vk,best.tech,skill),t-premotor(v,skill,fear));}
 }else if(best.kind==='cover'){
  if(this.bodyIntent){
   const D=DM(),b2=bodyOf(this,v),a=v.angle||0,fw=.22*(b2.seg.arm||.75);
   const pl=this.bodyIntent(v,'parry',{obj:vk,target:{x:v.x+fw*D.cos(a)-.09*D.sin(a),y:v.y+fw*D.sin(a)+.09*D.cos(a),z:(b2.stature||1.75)*.9},at:t-premotor(v,skill,fear)});
   if(pl)v._mmGuard={plan:pl,obj:false,key:vk,rD:0};
  }
 }
 this.mmEvent(ev);
};
/* where he aims a blow of his own (melee-contact.js's rule for a man: the mind's rung, else head for a skilled thrust) */
function aimAt(sim     ,u     ,key     ,tech     ,skill     ){
 const R=S.meleeRungs&&S.meleeRungs.get?S.meleeRungs.get('aim'):null;
 if(R){const a=R.call(sim,u,{target:null,key,tech});if(a)return a;}
 return tech==='thrust'?(skill>=.35?'eye':'face'):tech==='punch'?'jaw':'brain';
}
/* Where he brings his parry: where the blade will be a moment before it reaches him, read with an error that his reading
   shrinks; held across the plane it sweeps (the normal of its blade and its motion), met with the part of his own blade he
   means to meet it with. Within his reach. */
function parryAim(sim     ,u     ,v     ,plan     ,vo     ,obj     ,skill     ,reading     ){
 const D=DM(),va=v.angle||0,c=D.cos(va),s=D.sin(va);
 const b=bodyOf(sim,v),sh=b.seg.shoulderH||1.45,arm=b.seg.arm||.75;
 let P0=null,n     =null;
 if(sim.bodyPointAt&&u._bp&&u._bp.plan===plan){
  const tq=plan.tContact-.035,g=sim.bodyPointAt(u,tq,0),tp=sim.bodyPointAt(u,tq);
  if(g&&tp){
   const k=physOf(plan.obj)?.75:1;P0=add(g.p,mul(sub(tp.p,g.p),k));
   n=unit(cross(unit(sub(tp.p,g.p)),unit(tp.v)));if(len(cross(unit(sub(tp.p,g.p)),unit(tp.v)))<1e-4)n=[0,0,1];if(n[2]<0)n=mul(n,-1);
  }
 }
 if(!P0){P0=[v.x+c*.45,v.y+s*.45,sh*.95];n=[0,0,1];}
 const e=N.parry.lineErr[0]*(1-reading)+N.parry.lineErr[1];
 const P1=[P0[0]+e*sim.mmGauss(v),P0[1]+e*sim.mmGauss(v),P0[2]+e*.7*sim.mmGauss(v)];
 const rD=obj&&vo?(vo.hit||.5)*(N.parry.meet[0]-N.parry.meet[1]*skill):0;
 let E=obj?sub(P1,mul(n,rD)):P1;
 /* no further from his shoulder than his arm reaches */
 const S0=[v.x,v.y,sh],toE=sub(E,S0),dl=len(toE);
 if(dl>arm*.92)E=add(S0,mul(toE,arm*.92/dl));
 const odir=[n[0]*c+n[1]*s,n[0]*s-n[1]*c,n[2]];   // (Right-handed) into his frame (y to his left)
 return{target:{x:E[0],y:E[1],z:Math.max(.3,E[2])},odir,rD};
}

/* ---- the two objects meet (or do not) ------------------------------------------------------------------------------ */
function segSeg(p0     ,p1     ,q0     ,q1     ){
 const u=sub(p1,p0),v=sub(q1,q0),w=sub(p0,q0);
 const a=dot(u,u),b=dot(u,v),c=dot(v,v),d=dot(u,w),e=dot(v,w);
 if(a<1e-12&&c<1e-12)return{d:len(w),s:0,t:0,p:p0};
 if(a<1e-12){const t=clamp(e/c,0,1);return{d:len(sub(p0,add(q0,mul(v,t)))),s:0,t,p:p0};}
 if(c<1e-12){const s=clamp(-d/a,0,1);return{d:len(sub(add(p0,mul(u,s)),q0)),s,t:0,p:add(p0,mul(u,s))};}
 const D=a*c-b*b;let s=D>1e-12?clamp((b*e-c*d)/D,0,1):0;
 let t=(b*s+e)/c;
 if(t<0){t=0;s=clamp(-d/a,0,1);}else if(t>1){t=1;s=clamp((b-d)/a,0,1);}
 const pa=add(p0,mul(u,s)),pb=add(q0,mul(v,t));
 return{d:len(sub(pa,pb)),s,t,p:pa};
}
/* his forearm, from the wrist back toward the elbow (a forearm's length toward his shoulder on his side) */
function forearmOf(sim     ,v     ,wrist     ){
 const D=DM(),b=bodyOf(sim,v),a=v.angle||0,sw=(b.seg.shoulderW||.4)/2;
 const sh=[v.x-D.sin(a)*sw,v.y+D.cos(a)*sw,(b.seg.shoulderH||1.45)];   // (Right-handed) his right shoulder, (-sin, cos)
 return add(wrist,mul(unit(sub(sh,wrist)),b.seg.forearm||.27));
}
P.mmMeetParry=function(u     ,v     ,p     ,plan     ,pa     ,t     ,B     ){
 const pp=pa.plan;
 if(!pp||!v._bp||v._bp.plan!==pp||!(pp.t0<t)){if(!pa.guard)N.stats.missed++;return'miss';}
 const vo=physOf(pa.key),uo=physOf(B.key),skillD=this.cqcSkillOf(v);
 const hitA=uo?(uo.hit||.3):.05,hitD=pa.obj&&vo?(vo.hit||.5):0;
 /* follow both through the last moments before it arrives: the first instant they come within a blade's thickness */
 let met=null;
 const same=u._bp&&u._bp.plan===plan&&this.bodyPointAt;
 if(same){
  const cov=pa.obj?N.parry.cov.obj:N.parry.cov.arm;
  for(let tt=Math.max(pp.t0,t-N.parry.window);tt<=t+1e-9;tt+=N.parry.dtS){
   const ag=this.bodyPointAt(u,tt,0),at=this.bodyPointAt(u,tt),dg=this.bodyPointAt(v,tt,0),dt=this.bodyPointAt(v,tt);
   if(!ag||!at||!dg||!dt)continue;
   let c;
   if(pa.obj)c=segSeg(ag.p,at.p,dg.p,dt.p);
   else{const c1=segSeg(ag.p,at.p,dg.p,forearmOf(this,v,dg.p)),o=this.bodyOffHand?this.bodyOffHand(v):null,c2=o?segSeg(ag.p,at.p,o,forearmOf(this,v,o)):null;c=c2&&c2.d<c1.d?c2:c1;}
   if(c.d<cov){met={tm:tt,sA:c.s,sD:c.t,pt:c.p,vA:add(ag.v,mul(sub(at.v,ag.v),c.s)),vD:pa.obj?add(dg.v,mul(sub(dt.v,dg.v),c.t)):dg.v};break;}
  }
 }else if(pp.tContact<=t)met={tm:t,sA:.7,sD:.5,pt:[v.x,v.y,1.3],vA:[plan.v||5,0,0],vD:[0,0,0]};
 if(!met){if(pa.guard)N.stats.guardPassed++;else{N.stats.missed++;this.mmEvent({kind:'tech',t,a:v.id,b:u.id,tech:'parry',out:'missed',x:v.x,y:v.y});}return'miss';}
 if(pa.guard)N.stats.guardMet++;
 /* the blow's momentum where they met: a swing turns about his shoulders, so its effective mass at a point R from there goes
    as (R_hit / R)^2 and its speed as R: met near his hands it is harder to turn than met near its point (his strong and weak) */
 const rA=Math.max(.05,met.sA*hitA),rg=.45,me=(plan.me||1)*clamp(((rg+hitA)/(rg+rA))**2,.25,4);
 const need=me*len(met.vA)*Math.sin(deflOf(plan._mmPart||B.part))*(1+N.parry.untrained*(1-skillD));
 const rD=pa.obj?Math.max(.05,met.sD*hitD):0;
 let sup=supply(this,v,vo,pa.obj,len(met.vD),rD);
 const bd=plan._mmBind;if(bd&&bd.weak===v.id)sup*=bd.ratio;        // weak in the bind he was pressed out of
 const ratio=sup/Math.max(1e-6,need);
 const edged=!!(uo&&(uo.edge||uo.point));
 const ev     ={kind:'contact',t:met.tm,a:u.id,b:v.id,tech:B.tech,obj:B.key,part:null,side:null,mech:null,out:null,x:met.pt[0],y:met.pt[1],why:null,E:null,F:null,depth:null,
  z:met.pt[2],v:+len(met.vA).toFixed(2),objB:pa.key||null};
 /* the clash, for whatever draws it (duel-film.js's sparks): where, how fast, steel on what (the log keeps its own fields) */
 (this._mmClash||(this._mmClash=[])).push({t:met.tm,x:met.pt[0],y:met.pt[1],z:met.pt[2],v:+len(met.vA).toFixed(2),objA:B.key||null,objB:pa.key||null});
 if(this._mmClash.length>64)this._mmClash.shift();
 /* his bare arm met a blade (not the hand or wrist behind it, which a trained man can beat aside): it lands there */
 if(!pa.obj&&edged&&!(met.sA<.18&&skillD>=.4)){
  N.stats.arm++;plan._mmArm=met;plan._mmScale=clamp(1-.5*Math.min(1,ratio),.4,1);
  this.mmEvent({kind:'tech',t:met.tm,a:v.id,b:u.id,tech:'parry',out:'arm',x:v.x,y:v.y});
  return'arm';
 }
 if(ratio<1){
  N.stats.beaten++;plan._mmScale=clamp(1-.8*ratio,.25,1);
  this.mmEvent({kind:'tech',t:met.tm,a:v.id,b:u.id,tech:'parry',out:'beaten',x:v.x,y:v.y,obj:pa.key,why:pa.guard?'guard':null});
  return'beaten';
 }
 /* turned aside: nothing reaches him; the blow stops on his blade (or his arm), both men's arms jarred by it */
 N.stats.held++;MM.contact.stats.contacts++;
 const J=Math.min(need,sup)*.5,dir=unit(met.vA);
 if(this.bodyImpulse){this.bodyImpulse(u,'rWr',{x:-dir[0]*J,y:-dir[1]*J,z:-dir[2]*J},met.tm);this.bodyImpulse(v,'rWr',{x:dir[0]*J*.6,y:dir[1]*J*.6,z:dir[2]*J*.6},met.tm);}
 const longA=uo&&(uo.L||0)>=N.bind.minL,longD=pa.obj&&vo&&(vo.L||0)>=N.bind.minL;
 const fu=this.meleeFight(u);
 if(longA&&longD&&ratio<N.parry.beat&&B.tech!=='punch'){
  ev.out='parried';ev.why='bound';this.mmEvent(ev);
  this.mmBindOpen(u,v,p,met,rA,rD,uo,vo,B,plan);
 }else{
  ev.out='parried';ev.why=ratio>=N.parry.beat?'beat':pa.guard?'guard':null;this.mmEvent(ev);
  if(ratio>=N.parry.beat){N.stats.knocked++;u._mmBeaten=met.tm+.15;fu.busyUntil=Math.max(fu.busyUntil||0,met.tm+.15);}
  if(this.bodyStop)this.bodyStop(u,met.tm,met.tm+N.stop.parried+(ratio>=N.parry.beat?.15:0));
  this.mcPush(met.tm+N.stop.parried+(ratio>=N.parry.beat?.15:0),'mmRecover',p.id,{by:u.id,n:fu.n,key:B.key});
  const fv=this.meleeFight(v);this.mcPush(met.tm+.25,'mmRecover',p.id,{by:v.id,n:fv.n,key:pa.key,parry:pp});
 }
 u._mmLast={line:plan._mmLine||null,side:plan.side||'R',out:'parried',t:met.tm};
 return'held';
};

/* ---- met where they meet (Motion 6.4.9) -----------------------------------------------------------------------------
   The two objects were followed back from the blow's arrival (above), so where they had met up to 0.12 s before it, the
   blow was stopped there after the fact: for those moments the drawn blade went on through the other one, and then was
   put back where they had met. Now, as the blow comes into that last stretch (and again when a parry is raised inside
   it), the same two plans are followed forward; if the blow would be turned where they meet, its contact is moved to that
   instant, and it is stopped as it happens. Nothing else changes: the same plans, the same physics, the same answer; a
   blow that would beat the parry or meet the arm keeps its own time. */
function parryOf(v     ,u     ,B     ){
 const pa=v._mmParry;
 if(pa&&pa.against===u.id&&pa.n===B.n)return pa;
 const bp=v._bp;
 if(bp&&bp.plan&&bp.geo&&bp.segs&&!(pa&&pa.plan===bp.plan)){
  const k=bp.objKey,o=physOf(k),obj=!!(o&&(o.L||0)>=N.parry.minL);
  return{against:u.id,n:B.n,plan:bp.plan,obj,key:k,rD:obj?(o.hit||.5)*.45:0,guard:true};
 }
 return null;
}
/* the first instant in [t0, t1] they meet, if the blow would be turned there; null otherwise. Writes nothing. */
P.mmMeetDry=function(u     ,v     ,plan     ,pa     ,t0     ,t1     ,B     ){
 const pp=pa.plan;
 if(!pp||!v._bp||v._bp.plan!==pp||!(u._bp&&u._bp.plan===plan)||!this.bodyPointAt)return null;
 const vo=physOf(pa.key),uo=physOf(B.key),skillD=this.cqcSkillOf(v);
 const hitA=uo?(uo.hit||.3):.05,hitD=pa.obj&&vo?(vo.hit||.5):0,cov=pa.obj?N.parry.cov.obj:N.parry.cov.arm;
 let met=null;
 for(let tt=Math.max(pp.t0,t0);tt<=t1+1e-9;tt+=N.parry.dtS){
  const ag=this.bodyPointAt(u,tt,0),at=this.bodyPointAt(u,tt),dg=this.bodyPointAt(v,tt,0),dt=this.bodyPointAt(v,tt);
  if(!ag||!at||!dg||!dt)continue;
  let c;
  if(pa.obj)c=segSeg(ag.p,at.p,dg.p,dt.p);
  else{const c1=segSeg(ag.p,at.p,dg.p,forearmOf(this,v,dg.p)),o=this.bodyOffHand?this.bodyOffHand(v):null,c2=o?segSeg(ag.p,at.p,o,forearmOf(this,v,o)):null;c=c2&&c2.d<c1.d?c2:c1;}
  if(c.d<cov){met={tm:tt,sA:c.s,sD:c.t,vA:add(ag.v,mul(sub(at.v,ag.v),c.s)),vD:pa.obj?add(dg.v,mul(sub(dt.v,dg.v),c.t)):dg.v};break;}
 }
 if(!met)return null;
 const edged=!!(uo&&(uo.edge||uo.point));
 if(!pa.obj&&edged&&!(met.sA<.18&&skillD>=.4))return null;
 const rA=Math.max(.05,met.sA*hitA),rg=.45,me=(plan.me||1)*clamp(((rg+hitA)/(rg+rA))**2,.25,4);
 const need=me*len(met.vA)*Math.sin(deflOf(plan._mmPart||B.part))*(1+N.parry.untrained*(1-skillD));
 let sup=supply(this,v,vo,pa.obj,len(met.vD),pa.obj?Math.max(.05,met.sD*hitD):0);
 const bd=plan._mmBind;if(bd&&bd.weak===v.id)sup*=bd.ratio;
 return sup/Math.max(1e-6,need)>=1?met.tm:null;
};
H.mmProbe=function(e     ){
 if(!on())return;
 const B=e.b.B,u=ent(this,B.by),v=ent(this,B.on);
 if(!up(u)||!alive(v)||u.zombie||v.zombie)return;
 const s=this._mc,p=s&&s.pairs.get(e.a),plan=p?p.plans[u.id]:null,f=this.meleeFight(u);
 if(!plan||f.n!==B.n||plan._mmEarly!=null||!(plan.tContact>e.t))return;
 const pa=parryOf(v,u,B);if(!pa)return;
 const tm=this.mmMeetDry(u,v,plan,pa,e.t,plan.tContact,B);
 if(tm!=null&&tm<plan.tContact-1e-4){plan._mmEarly=tm;N.stats.early=(N.stats.early||0)+1;this.mcPush(tm,'contact',e.a,B);}
};

/* ---- contact: the parry first, then the blow as it lands, then it stops where it landed ---------------------------- */
const baseContact=H.contact;
H.contact=function(e     ){
 if(!on()||!baseContact)return baseContact&&baseContact.call(this,e);
 const B=e.b,u=ent(this,B.by),v=ent(this,B.on),t=e.t;
 const s=this._mc,p=s&&s.pairs.get(e.a),plan=p&&u?p.plans[u.id]:null,f=u?this.meleeFight(u):null;
 if(!u||!v||u.zombie||v.zombie||!plan||!f||f.n!==B.n||!alive(v))return baseContact.call(this,e);
 /* (Cold steel 7.392) it met him early (melee-contact.ts HANDLERS.early) and was dealt with then: the planned contact, and an
    early meeting with his guard found after it, come to nothing */
 if(plan._mcAt!=null&&!B.early)return;
 /* his arms on another intent since, and already moving to it: the blow was given up before it arrived (melee-contact.js
    mcMeet calls it checked), and there is nothing for a parry to meet */
 const sup=u._bp&&u._bp.plan;
 if(sup&&sup!==plan&&sup.t0!=null&&sup.t0<=t-1e-9){if(v._mmParry&&v._mmParry.against===u.id)v._mmParry=null;return baseContact.call(this,e);}
 /* met early (above): turned where they met, or left to its own time */
 if(plan._mmEarly!=null){
  /* the body's own early meeting (B.early) is not this one: its guard is met where it stands then, below */
  if(!B.early&&!plan._mmEarlyDone&&t<=plan._mmEarly+1e-9){
   plan._mmEarlyDone=true;
   const pe=parryOf(v,u,B);
   if(pe&&this.mmMeetDry(u,v,plan,pe,Math.max(0,t-N.parry.window),t,B)!=null){
    if(v._mmParry===pe)v._mmParry=null;
    if(this.mmMeetParry(u,v,p,plan,pe,t,B)==='held')plan._mmHeld=true;
   }
   return;
  }
  if(plan._mmHeld)return;
 }
 const pa=v._mmParry;
 if(pa&&pa.against===u.id&&pa.n===B.n){
  v._mmParry=null;
  if(this.mmMeetParry(u,v,p,plan,pa,t,B)==='held')return;
 }else{
  /* no answer to this one (not read, or read too late): whatever his arms and what he holds are doing (a guard, the way
     back from his own blow, his own blow coming in) they are things in its way, where they are at that instant */
  const bp=v._bp;
  if(bp&&bp.plan&&bp.geo&&bp.segs&&!(v._mmParry&&v._mmParry.plan===bp.plan)){
   const k=bp.objKey,o=physOf(k),obj=!!(o&&(o.L||0)>=N.parry.minL);
   if(this.mmMeetParry(u,v,p,plan,{against:u.id,n:B.n,plan:bp.plan,obj,key:k,rD:obj?(o.hit||.5)*.45:0,guard:true},t,B)==='held')return;
  }
 }
 const st=MM.contact.stats,L0=st.landed+st.killed;
 try{baseContact.call(this,e);}finally{delete plan._mmScale;delete plan._mmArm;}
 const landed=st.landed+st.killed>L0;
 u._mmLast={line:plan._mmLine||null,side:plan.side||'R',out:landed?'landed':'miss',t};
 if(!landed)return;
 /* a blade that cut him is a blade to him now */
 if(B.key&&OBJ[B.key]&&OBJ[B.key].kind==='knife')(v._mmKnows||(v._mmKnows={}))[u.id]=B.key;
 /* it stops where it met him: briefly for a blow, longer for an edge or a point working against what it entered.
    (Cold steel 7.392) From where it met him, as far into him as it went (the plain contact's plan._in), and held its time
    once it is at rest there: it was stopped where the plan had its contact, by then most of the way through him. A limb
    taken off lets it go on through, and his own plan brings it back. */
 const IN=plan._in;
 if(!f.stuck&&this.bodyStop&&u._bp&&u._bp.plan===plan&&!(IN&&IN.through)){
  const mech=S.meleeMechOf&&B.key?S.meleeMechOf(B.key):'blunt',k=mech==='stab'?N.stop.stab:mech==='cut'||mech==='chop'?N.stop.cut:N.stop.blunt;
  const held=IN&&this.bodyInto?this.bodyInto(u,IN.t,IN.s,0,false,IN.along,k):null;
  if(!held)this.bodyStop(u,t,t+k);
  N.stats.stops++;
  this.mcPush(held&&held.until!=null?Math.max(t,held.until):t+k,'mmRecover',p.id,{by:u.id,n:f.n,key:B.key});
 }
};
/* back to guard from wherever his arms are, unless he has done something else since */
H.mmRecover=function(e     ){
 const b=e.b,u=ent(this,b.by);if(!on()||!up(u)||!this.bodyIntent)return;
 const f=this.meleeFight(u);if(f.n!==b.n||f.stuck)return;
 const bp=u._bp;if(!bp||!bp.plan)return;
 if(b.parry&&bp.plan!==b.parry)return;
 if(!b.parry&&bp.plan.kind!=='strike')return;
 const s_=this._mc,pr=s_&&s_.pairs.get(e.a),oth=pr?ent(this,pr.a===u.id?pr.b:pr.a):null;
 const ms=.5*this.cqcSkillOf(u)+.5*readOf(this,u),G=ms>=N.measure.trained&&oth&&!oth.zombie?guardSpot(this,u,oth):null;
 const r=this.bodyIntent(u,'recover',{obj:b.key!==undefined?b.key:bp.objKey,at:e.t,target:G?G.target:undefined,odir:G?G.odir:undefined});
 if(r&&!b.parry)f.busyUntil=Math.min(f.busyUntil||r.tEnd,r.tEnd);
};

/* ---- a blow that meets his arm: it lands on the forearm ------------------------------------------------------------- */
const baseMeet=P.mcMeet;
P.mcMeet=function(u     ,v     ,plan     ){
 if(!on()||!u||!v||u.zombie||v.zombie)return baseMeet.apply(this,arguments);
 /* footwork: each man where his step has him at this instant, not where the step's end left him */
 const t=this.mcTime(),back=[];
 for(const w of [u,v]){const q=this.mmStepPos(w,t);if(q){back.push([w,w.x,w.y]);w.x=q.x;w.y=q.y;}}
 try{
  let m=baseMeet.call(this,u,v,plan);
  if(plan._mmArm){
   const A=plan._mmArm,D=DM(),a=v.angle||0,dx=A.pt[0]-v.x,dy=A.pt[1]-v.y,lat=dx*D.sin(a)-dy*D.cos(a);
   const sp=len(A.vA)||plan.v||5,dir=unit(A.vA);
   m={down:false,x:A.pt[0],y:A.pt[1],z:A.pt[2],zr:1.15,f:.25,lat:lat>=0?.25:-.25,region:'arms',box:{region:'arms',z0:.85,z1:1.43},
    speed:sp,cos:.85,dir,t:A.tm,along:0,me:plan.me,haft:false};
  }
  if(plan._mmScale&&m&&!m.miss)m=Object.assign({},m,{speed:m.speed*plan._mmScale});
  return m;
 }finally{for(const [w,x,y] of back){w.x=x;w.y=y;}}
};

/* ---- the bind ------------------------------------------------------------------------------------------------------- */
P.mmBindOpen=function(u     ,v     ,p     ,met     ,rA     ,rD     ,uo     ,vo     ,B     ,plan     ){
 const t=met.tm,until=t+N.bind.maxT;
 p.mmBind={t0:t,a:u.id,d:v.id,rA,rD,keyA:B.key,keyD:v._bp&&v._bp.objKey,done:false,by:null,act:null,pt:met.pt};
 N.stats.binds++;
 const fu=this.meleeFight(u),fv=this.meleeFight(v);
 fu.busyUntil=Math.max(fu.busyUntil||0,until);fv.busyUntil=Math.max(fv.busyUntil||0,until);
 if(this.bodyStop)this.bodyStop(u,t,until);
 for(const w of [u,v]){
  const sk=this.cqcSkillOf(w),fear=this.meleeFear(w);
  this.mcPush(t+N.bind.feel[0]+N.bind.feel[1]*(1-sk)+N.bind.feel[2]*fear+.01*Math.abs(this.mmGauss(w)),'mmFeel',p.id,{by:w.id});
 }
 this.mcPush(until,'mmBindEnd',p.id,{t0:t});
 this.mmEvent({kind:'bind',t,a:u.id,b:v.id,tech:null,out:'bound',x:met.pt[0],y:met.pt[1]});
};
H.mmFeel=function(e     ){
 const s=this._mc,p=s&&s.pairs.get(e.a),B=p&&p.mmBind;if(!on()||!B||B.done)return;
 const u=ent(this,e.b.by),o=ent(this,u&&u.id===B.a?B.d:B.a);
 if(!up(u)||!up(o)){this.mmBindClose(p,e.t,null,'down');return;}
 const t=e.t,mine=u.id===B.a,key=mine?B.keyA:B.keyD,okey=mine?B.keyD:B.keyA,uo=physOf(key),oo=physOf(okey);
 const Fu=bindForce(this,u,uo,mine?B.rA:B.rD),Fo=bindForce(this,o,oo,mine?B.rD:B.rA),ratio=Fu/Math.max(1e-6,Fo);
 const sk=this.cqcSkillOf(u),fear=this.meleeFear(u),sig=N.bind.sigma[0]-(N.bind.sigma[0]-N.bind.sigma[1])*sk;
 const felt=ratio*Math.exp(sig*this.mmGauss(u));
 let act;
 if(sk<.25)act=felt>=1?'push':'out';
 else if(felt>=1.1)act='press';
 else if(felt<=.9)act='disengage';
 else act=fear>.5?'out':'press';
 N.stats.bindActs[act]=(N.stats.bindActs[act]||0)+1;
 B.done=true;B.by=u.id;B.act=act;
 this.mmEvent({kind:'bind',t,a:u.id,b:o.id,tech:act,out:null,x:u.x,y:u.y,why:felt>=1?'strong':'weak'});
 const fu=this.meleeFight(u),fo=this.meleeFight(o);
 fu.busyUntil=t;fo.busyUntil=Math.min(fo.busyUntil,t+.05);
 const vk=this.meleeObjOf(u),vo=physOf(vk);
 if(act==='press'||act==='disengage'){
  const tech=vk==null?'punch':vo&&vo.point&&(act==='press'||!vo.edge)?'thrust':'cut';
  if(act==='disengage')u._mmLast={line:'diag',side:(u._mmLast&&u._mmLast.side)||'R',out:'parried',t};   // the other side next
  const pl=this.mcStrike(u,o,p,vk,tech,aimAt(this,u,vk,tech,sk),t+(act==='disengage'?.08:0));
  if(pl&&act==='press'){pl._mmBind={strong:u.id,weak:o.id,ratio:Math.min(1,1/Math.max(1e-6,ratio))};}
  this.mcPush(t+.05,'mmRecover',p.id,{by:o.id,n:fo.n,key:okey,parry:o._bp&&o._bp.plan});
 }else if(act==='out'){
  const dx=u.x-o.x,dy=u.y-o.y,d=Math.hypot(dx,dy)||1e-6,T=N.step.Tback[0]-(N.step.Tback[0]-N.step.Tback[1])*sk;
  this.mmStep(u,dx/d*N.step.back,dy/d*N.step.back,T,'out of the bind',t);
  if(this.bodyIntent)this.bodyIntent(u,'recover',{obj:vk,at:t});
  this.mcPush(t+.05,'mmRecover',p.id,{by:o.id,n:fo.n,key:okey,parry:o._bp&&o._bp.plan});
 }else{
  /* the untrained crash through: whoever really is stronger there drives the other's blade back and him off his feet */
  const win=ratio>=1?u:o,lose=win===u?o:u,dx=lose.x-win.x,dy=lose.y-win.y,d=Math.hypot(dx,dy)||1e-6;
  const J=N.bind.push*clamp(Math.abs(Math.log(Math.max(1e-6,ratio))),.25,1);
  if(this.bodyImpulse)this.bodyImpulse(lose,'com',{x:dx/d*J,y:dy/d*J,why:'shove'},t);
  const fl=this.meleeFight(lose);fl.busyUntil=Math.max(fl.busyUntil||0,t+.35);lose._mmBeaten=t+.35;
  for(const w of [u,o])if(this.bodyIntent)this.bodyIntent(w,'recover',{obj:this.meleeObjOf(w),at:t+.02});
 }
};
P.mmBindClose=function(p     ,t     ,by     ,act     ){const B=p.mmBind;if(!B||B.done)return;B.done=true;B.by=by;B.act=act;};
H.mmBindEnd=function(e     ){
 const s=this._mc,p=s&&s.pairs.get(e.a),B=p&&p.mmBind;if(!B||B.done||B.t0!==e.b.t0)return;
 /* neither acted in time: they spring apart */
 B.done=true;B.act='apart';
 for(const id of [B.a,B.d]){const w=ent(this,id);if(!up(w))continue;const f=this.meleeFight(w);f.busyUntil=e.t;if(this.bodyIntent)this.bodyIntent(w,'recover',{obj:this.meleeObjOf(w),at:e.t});}
};

/* ---- footwork ------------------------------------------------------------------------------------------------------- */
P.mmStep=function(u     ,dx     ,dy     ,T     ,why     ,t0     ){
 t0=t0!=null?t0:this.mcTime();
 u._mmStep={x0:u.x,y0:u.y,dx,dy,t0,T:Math.max(.05,T),why};
 u.path=[];u.goal=null;
 (this._mmMoving||(this._mmMoving=new Set())).add(u);
 N.stats.steps++;
};
P.mmStepPos=function(u     ,t     ){
 const s=u&&u._mmStep;if(!s||t<s.t0)return null;
 const f=mj((t-s.t0)/s.T);return{x:s.x0+s.dx*f,y:s.y0+s.dy*f};
};
const baseStep=P.step;
P.step=function(dt     ){
 const r=baseStep.apply(this,arguments);
 if(this._mmMoving&&this._mmMoving.size&&on())this.mmFeet();
 return r;
};
P.mmFeet=function(){
 for(const u of [...this._mmMoving]){
  const s=u._mmStep;
  if(!s||!alive(u)||u.incapacitated){this._mmMoving.delete(u);if(u)u._mmStep=null;continue;}
  const q=this.mmStepPos(u,this.time);if(!q)continue;
  if(this.blocked&&this.blocked(q.x,q.y,.23)){u._mmStep=null;this._mmMoving.delete(u);continue;}
  u.x=q.x;u.y=q.y;u.path=[];if(this.menMoved)this.menMoved(u);
  if(this.time>=s.t0+s.T){u._mmStep=null;this._mmMoving.delete(u);}
 }
};
/* the man in front of him: the nearest enemy he can see, if it is a man and not one of the infected */
function facing(sim     ,u     ){
 let best=null,bd=9;
 for(const id of u.seen||[]){const e=ent(sim,id);if(!e||!up(e)||e.team===u.team||e.vehicle||e.prisoner)continue;const d=Math.hypot(e.x-u.x,e.y-u.y);if(d<bd){bd=d;best=e;}}
 return best&&!best.zombie?best:null;
}
function reachOf(sim     ,u     ,key     ){
 const o=physOf(key),tech=key==null?'punch':o&&o.point&&!o.edge?'thrust':'swing',der=sim.meleeDerive(u,key,tech);
 return der?der.reach:.8;
}
const baseHands=P.handToHand;
P.handToHand=function(u     ){
 if(!on()||!this.duelYard||!u||u.zombie||this.canShoot(u))return baseHands.apply(this,arguments);
 const v=facing(this,u);
 if(!v)return baseHands.apply(this,arguments);
 return this.mmFootwork(u,v)||baseHands.apply(this,arguments);
};
P.mmFootwork=function(u     ,v     ){
 const D=DM(),t=this.time,d=Math.hypot(v.x-u.x,v.y-u.y);
 const sk=this.cqcSkillOf(u),ms=.5*sk+.5*readOf(this,u);
 const f=this.meleeFight(u),fv=this.meleeFight(v),p=this.mcPairOf(u.id,v.id);
 const face=()=>{u.angle=D.atan2(v.y-u.y,v.x-u.x);u.posture='stand';};
 if(u._mmStep){face();u.path=[];u.intent=u._mmStep.why==='back'?'Stepping back out of his reach':u._mmStep.why==='aside'?'Slipping aside':'Stepping out';return true;}
 if(p&&p.mmBind&&!p.mmBind.done){face();u.path=[];u.intent='Blades bound: feeling for the pressure';return true;}
 if(ms<N.measure.trained||d>8)return false;              // the untrained walk straight in (the old way)
 this.mmGuard(u,v,d);
 face();
 if(f.plan&&t<f.plan.tContact){u.path=[];u.intent='Hand to hand';return true;}   // he does not walk with his blow in the air
 const key=this.meleeObjOf(u),ok=this.meleeObjOf(v);
 const M=u._mm||(u._mm={side:this.mmRand(u)<.5?1:-1,flipAt:t+3+3*this.mmRand(u),waitFrom:null,waitFor:0,errR:0,at:-9,v:null,inAt:null});
 M.at=t;M.v=v.id;   // (From life 7.336) his feet are this measure's, and his front is the other man's (senses.ts bodyWant)
 if(!M.errSet){M.errR=N.measure.errR*(1-readOf(this,u))*this.mmGauss(u);M.errSet=true;}
 const Ro=reachOf(this,u,key),bk=believed(u,v,ok,this.mcSeeing(u,v)),Rx=Math.max(.6,reachOf(this,v,bk)+M.errR);
 /* (From life 7.336) his own reach is measured to the other's front, not his middle (melee-contact.ts's depth): they stood so
    close that a fist met a chest a hand's length into its run, 0.67 m apart in the middle, legs through legs */
 const dep=this.mcFront?this.mcFront(v):(MM.contact.depth||0),depU=this.mcFront?this.mcFront(u):(MM.contact.depth||0);
 const standIn=(MM.contact.standIn||.1)-dep;
 const vul=fv.plan&&fv.plan.kind==='strike'&&t>fv.plan.tContact&&t<fv.plan.tEnd||v.mbal&&(v.mbal.mode==='stagger'||v.mbal.mode==='falling'||v.mbal.mode==='down')||v._mmBeaten>t;
 const last=u._mmLast;
 let want,pace,why;
 if(vul){want=Math.max(.5,Ro-standIn);pace='run';why='In on his recovery';M.waitFrom=null;}
 else if(last&&t-last.t<.7&&last.out!=='landed'&&ms>=.35){want=Rx+depU+N.measure.margin;pace='run';why='Out again after the blow';}
 else if(Ro>=Rx+N.measure.outreach){want=Math.max(.5,Ro-.05+dep);pace='walk';why='Holding him at his own reach: he must come onto it';}
 else if(M.inAt!=null&&t-M.inAt<N.measure.commit&&!(last&&last.t>=M.inAt)){
  /* (From life 7.336) going in is a commitment, held until his blow: looked at again a quarter of a second later, he was
     waiting once more, and walked back out to his waiting place before he was in reach (with his stop now measured to
     the other's front, the run in is longer than one look); two trained men went in and back out for a minute */
  want=Math.max(.5,Ro-standIn);pace='run';why='Going in';
 }
 else{
  M.inAt=null;
  want=Rx+depU+N.measure.margin;pace='walk';why='Just out of his reach, waiting for him to commit';
  if(M.waitFrom==null){const nerve=u.person&&u.person.traits&&u.person.traits.composure!=null?u.person.traits.composure:.5;
   M.waitFrom=t;M.waitFor=(N.measure.wait[0]+(N.measure.wait[1]-N.measure.wait[0])*this.mmRand(u))*(1.2-.6*nerve);}
  if(t-M.waitFrom>M.waitFor){
   /* (From life 7.336) one already coming on at him he lets come, onto his own blow, as the contact model's man does
      (meleeStandOff, melee-contact.ts): two who went in a moment apart, each to a stop measured from where the other
      had been, ran on to 0.69 m, their front legs through each other, and stood there under each other's blows */
   const ux=(v.x-u.x)/Math.max(1e-6,d),uy=(v.y-u.y)/Math.max(1e-6,d),comes=-((v._vx||0)*ux+(v._vy||0)*uy);
   if(comes>(MM.contact.comingOn||.3)){want=d;why='Letting him come onto it';}
   else{want=Math.max(.5,Ro-standIn);pace='run';why='Going in';M.waitFrom=null;M.inAt=t;N.stats.enter++;}
  }
 }
 /* (From life 7.336) He walks in to where he will have stopped, not to where he is when he begins to stop: his own way to a
    halt at the speed he has (v²/2a: an unhurried walker eases off at locomotion.ts's easy.brake, a man going in at a
    run stops harder, melee-contact.ts's brake), and what the other comes on in the time that takes (vin·v/a). Two
    trained men walked in at 1.6 and 1.3 m/s, began their blows 0.88 m apart, and their legs carried them on to 0.70 m,
    belly to belly, before the first blow landed; there they stayed, every forearm in the other's chest. */
 if(d>want){
  const LM=S.locomotionModel,aS=pace==='run'?(MM.contact.brake||4):LM&&LM.easy?LM.easy.brake:2.4;
  const ex=(v.x-u.x)/Math.max(1e-6,d),ey=(v.y-u.y)/Math.max(1e-6,d);                  // each man's own speed along the line between them
  const vown=Math.max(0,(u._vx||0)*ex+(u._vy||0)*ey),vin=Math.max(0,-((v._vx||0)*ex+(v._vy||0)*ey));
  want=Math.min(d,want+vown*vown/(2*aS)+vin*vown/aS);
 }
 /* round him toward open ground, a little each think; a wall behind and he goes round, not back into it */
 if(t>M.flipAt){M.side=-M.side;M.flipAt=t+3+3*this.mmRand(u);}
 const free=(x     ,y     )=>!(this.blocked&&this.blocked(x,y,.3));
 const a0=D.atan2(u.y-v.y,u.x-v.x);
 const cands=pace==='walk'?[a0+N.measure.circle*M.side,a0,a0-N.measure.circle*M.side,a0+2*N.measure.circle*M.side]:[a0,a0+.3*M.side,a0-.3*M.side];
 /* (From life 7.336) the point is set past where he means to stand by as much as the mover counts as at it (locomotion.ts
    LOCO.arrive, 0.18 m), so that is where he stops, not that much short: a route was given only when he was 12 cm or
    more off, and taken as done within 18, so two swordsmen going in stood 1.57 m apart with 1.44 to reach, and stayed */
 const LA=(S.locomotionModel&&S.locomotionModel.arrive)||.18,gap=d-want,aimR=Math.abs(gap)>.02?Math.max(.3,want-Math.sign(gap)*LA):want;
 let to=null;
 for(const a of cands){const x=v.x+D.cos(a)*aimR,y=v.y+D.sin(a)*aimR;if(free(x,y)){to={x,y};if(a!==cands[0]&&pace==='walk')M.side=-M.side;break;}}
 if(!to){u.path=[];u.intent='His back to the wall: he fights where he stands';return true;}
 if(Math.hypot(to.x-u.x,to.y-u.y)>.12){u.path=[to];u.goal=to;}else u.path=[];
 u.slotPace=pace;u.intent=why;
 return true;
};

/* ---- the guard ----------------------------------------------------------------------------------------------------- *
   A trained man within a few metres of the man he faces, his arms free, holds a guard: what he holds in front of him at
   his waist and chest with its point toward the other's face (a middle guard), or with empty hands his fists up at his
   chin and his elbows in. It is a place his object and his forearms are, nothing more: every blow is followed against it
   (the contact above), and one whose path runs through it meets it, read or not. */
function guardSpot(sim     ,u     ,v     ,d      ){
 const D=DM(),key=sim.meleeObjOf(u),o=physOf(key),obj=!!(o&&(o.L||0)>=N.parry.minL);
 const b=bodyOf(sim,u),sh=b.seg.shoulderH||1.45,arm=b.seg.arm||.75,a=u.angle||0,c=D.cos(a),s=D.sin(a);
 const H2=v?bodyOf(sim,v).stature||1.75:1.75;d=d!=null?d:v?Math.hypot(v.x-u.x,v.y-u.y):1.5;
 let fwd,lat,z,odir;
 if(obj){fwd=.38*arm;lat=-.04;z=sh-.38;const dz=H2*.93-z,dd=Math.max(.6,d-fwd);odir=unit([dd,0,dz]);}
 else{fwd=.3*arm;lat=-.09;z=(b.stature||1.75)*.84;odir=null;}
 return{key,obj,o,target:{x:u.x+fwd*c+lat*s,y:u.y+fwd*s-lat*c,z},odir};   // (Right-handed) lat to his left
}
P.mmGuard=function(u     ,v     ,d     ){
 if(this.meleeObjOf(u)==null&&!u._mmHigh)u._mmHigh=true;     // a trained man with empty hands keeps them up at his chin
 if(!this.bodyIntent||u._mmStep||u._mmParry)return;
 const t=this.time,bp=u._bp,f=this.meleeFight(u);
 if(f.stuck||f.plan&&t<(f.plan.tEnd||0))return;
 if(bp&&bp.plan&&t<bp.until&&!(bp.plan.kind==='recover'&&t>=bp.plan.tEnd))return;   // his arms are on something
 if(u._mmGuard&&bp&&bp.plan===u._mmGuard.plan)return;
 const G=guardSpot(this,u,v,d);
 const pl=this.bodyIntent(u,'parry',{obj:G.key,target:G.target,odir:G.odir,at:t});
 if(pl)u._mmGuard={plan:pl,obj:G.obj,key:G.key,rD:G.obj?(G.o.hit||.5)*.45:0};
};

/* ---- the line ------------------------------------------------------------------------------------------------------ */
P.meleeLineFor=function(u     ,v     ,key     ,tech     ,line     ,arc     ,skill     ,at     ){
 if(!on()||!u||!v||u.zombie||v.zombie)return null;
 const o=physOf(key),two=!!(o&&o.hands===2);
 /* the untrained swing their habit, and now and then an overhead chop */
 if(skill<N.measure.trained){
  if(this.mmRand(u)<N.line.habitDown){const aW=this.meleeArc(u,key,tech,'down',at,v.id);if(aW==null||aW>=1.2){N.stats.lines.down=(N.stats.lines.down||0)+1;return{line:'down',side:'R',arc:aW};}}
  return null;
 }
 /* the trained: the side his guard leaves open, high or low by where his hands are, room for the wind-up, not the
    line just turned aside (his own reading, with an error) */
 const D=DM(),a=u.angle||0;
 let gl=0,gz=1.2;
 const g=v._bp&&v._bp.plan&&this.bodyPointAt?this.bodyPointAt(v,this.mcTime(),0):null;
 if(g){gl=(g.p[0]-u.x)*D.sin(a)-(g.p[1]-u.y)*D.cos(a);gz=g.p[2];}
 const H=bodyOf(this,v).stature||1.75,last=u._mmLast,recent=last&&this.mcTime()-last.t<3&&last.out==='parried';
 const C=[['diag','R'],['flat','R'],['down','R'],['up','R']];
 if(two)C.push(['diag','L'],['flat','L']);
 const room     ={};
 /* the lines his teachers favoured (household.js: a school's habits, passed on in drill); nothing for a man without */
 const HL=u.person&&u.person.habits&&u.person.habits.lines||null;
 let best=null,bs=-1e9;
 for(const [ln,sd] of C){
  const base=ln==='up'?'flat':ln;
  if(!(base in room))room[base]=this.meleeArc(u,key,tech,base,at,v.id);
  const ar=room[base];if(ar!=null&&ar<1.1)continue;
  /* a line from his right comes onto the other man's left: open where the other's hands are not */
  const open=(sd==='R'?1:-1)*clamp(gl/.25,-1,1);
  const high=ln==='down'||ln==='diag',hh=clamp((gz-.62*H)/(.3*H),-1,1),hgt=high?-hh:hh;
  const nov=recent&&last.line===ln&&last.side===sd?-1:recent&&last.side!==sd?.4:0;
  const sc=open*1+hgt*.5+nov*.6+(ln==='down'?-.15:0)+(HL?HL[ln]||0:0)+N.line.noise*(1-skill)*this.mmGauss(u);
  if(sc>bs){bs=sc;best={line:ln,side:sd,arc:ar};}
 }
 if(!best)return null;
 N.stats.lines[best.line+best.side]=(N.stats.lines[best.line+best.side]||0)+1;
 return best;
};
/* the line goes on the plan, for the answer (a flat swing still finds a man who steps aside) and the next choice */
const baseIntent=P.bodyIntent;
if(baseIntent)P.bodyIntent=function(u     ,kind     ,args     ){
 const r=baseIntent.apply(this,arguments);
 if(r&&kind==='strike'&&args&&on())r._mmLine=args.line||'diag';
 return r;
};

/* ---- the narrator ------------------------------------------------------------------------------------------------- */
const baseNarrate=S.meleeNarrate;
if(baseNarrate)S.meleeNarrate=function(ev     ,sim     ){
 if(!ev||!on())return baseNarrate.apply(this,arguments);
 const nm=(id     )=>{const u=id!=null&&sim?ent(sim,id):null,p=u&&(sim.ensurePerson?sim.ensurePerson(u):u.person);return p&&p.name?p.name.split(' ').slice(-1)[0]:u?'he':null;};
 const A=nm(ev.a),B=nm(ev.b),cap=(s     )=>s?s[0].toUpperCase()+s.slice(1)+'.':'';
 const on_=(o     )=>o?physOf(o)&&OBJ[o].name?OBJ[o].name.split(/[ (,]/)[0].toLowerCase():o:null;
 if(ev.kind==='tech'){
  switch(ev.tech){
   case'parry':return ev.out==='beaten'?cap(poss(B)+' blow beats '+poss(A)+' guard down'):ev.out==='missed'?cap(A+' parries where it is not'):ev.out==='arm'?cap(A+' throws up an arm'):cap(A+' brings his guard across');
   case'back':return cap(A+' steps back out of '+poss(B)+' reach');
   case'aside':return cap(A+' slips aside');
   case'counter':return cap(A+' hits first, into the blow');
   case'cover':return cap(A+' covers up');
   case'committed':return'';
  }
 }
 if(ev.kind==='contact'&&ev.out==='parried'){const o=on_(ev.obj);return cap(A+(o?' '+(ev.tech==='thrust'?'thrusts':'cuts')+' with the '+o:' strikes')+'; '+B+(ev.why==='bound'?' meets it and the blades bind':ev.why==='beat'?' beats it away':' turns it aside'));}
 if(ev.kind==='bind'){
  if(ev.out==='bound')return'';
  switch(ev.tech){
   case'press':return cap(A+' feels himself strong in the bind and winds in along the blade');
   case'disengage':return cap(A+' feels himself weak in the bind and takes his blade round');
   case'out':return cap(A+' steps out of the bind');
   case'push':return cap(A+' shoves through the bind');
  }
 }
 return baseNarrate.apply(this,arguments);
};
function poss(n     ){return n?(n==='he'?'his':n+"'s"):'his';}
})(typeof globalThis!=='undefined'?globalThis:this);
