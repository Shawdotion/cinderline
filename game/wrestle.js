/* GENERATED from src/wrestle.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Wrestling in harness: closing to grips, the throw, and the dagger on the ground (Harness 6.8, part H2; HARNESS-68.md
   "Wrestling in harness"). Under S.wrestleModel (the group S.harnessBodySwitches) with S.meleeModel, the men's model
   (melee-men.js) and Steel (melee-steel.js), and only in the duel yard and what is built on it (the Hold, the
   Household's bouts and trials): in a battle nothing here is weighed in 6.8 (to be decided later). Off, every
   wrapper hands straight to what it wraps.

   CLOSING TO GRIPS is chosen, never written in: a man who knows wrestling (p.cqc.grappling; Fiore's abrazare, the German
   Ringen) weighs, as he weighs his ways of holding (melee-steel.js msImagine: the wound mechanism run on what he believes
   the other wears, no dice drawn), what his weapon does to the other against what having him on the ground would do,
   times his own estimate of throwing him, less what the other's weapon does to him while he closes. Against plate his
   cut does nothing and his thrust finds a gap now and then; on the ground a dagger is worked into one. So against a man
   in harness a man who can throw closes, and against a man in his shirt he keeps his sword. The untrained do not think
   of it. Jaquet et al. 2016 count close to half of the period's techniques, with spear, poleaxe, sword or dagger, as
   meant to put the other down.

   THE THROW is the bodies' (men-balance.js), never a roll. Having taken hold (grapple.js: a grip on his collar, both
   hands; a long weapon is let fall to free them), the thrower drives: a share of what his own feet hold (his mass, the
   harness's included, and his footing, EST), timed by his skill, over a quarter of a second, along the line the throw
   takes him, and puts something where the other must step to keep his feet: a leg behind his heel (the trip, over
   backward) or his hip under him (the hip throw, forward over it). men-balance.js decides: held while the push is less
   than the other's stance holds (a share of mu.M.g: square, fighting, braced), driven if he can step, down if he cannot
   (P.stepBodyBlocked is the trip). So the heavier man in harness is harder to throw, a man on wet ground easier, a man
   caught as he steps (his walking hold is a third of his braced one) easiest, and a man coming on is thrown forward by
   his own momentum. The trained thrower waits for that moment and takes the throw that goes with the way the other is
   moving; the defender feels it through the grip (the bind's touch reaction, melee-men.js) and, if he knows how, braces
   and lifts the trapped foot out of the trip in time. What a throw means is the bout's: in the lists with blunts (a
   plaisance) a throw ends it (Jaquet et al. 2016: such exchanges stopped once a man was thrown or disarmed); in a fight
   to the end (a outrance, the yard, the Hold against a band) the ground fight follows.

   ON THE GROUND the thrower comes down astride him, keeps a hand on him, draws his rondel (melee-steel.js's sidearm
   draw) and works the point at a gap he can find: the slit of the visor if the man lies on his back, the armpit, the
   groin. Laying the point is a reach to a tolerance (body.js's endpoint error, with corrections only if he can see it:
   through his own closed visor, looking straight down, he cannot, so he works by feel or lifts his visor:
   harness-body.js). The thrust is A PRESS, not a blow: his arms and a share of his weight on the pommel, against the
   other's hands on his wrist; its work is that force over the way the point goes (a stroke through mail and padding;
   on plate the steel gives a few millimetres and no more, so nothing goes through: EST), and that work is the wound
   mechanism's energy (melee-contact.js meleeWound), so it must beat the voider's mail and padding as a blow would.
   The man underneath seizes the hand with the dagger (a grip of his own), heaves with his hips to throw him off (an
   impulse on the man above, men-balance.js: it works when the man above leans in to press, not when he sits back), or
   draws his own dagger. He cannot get up while a man is on him. Fiore's and Talhoffer's armoured plays end so; here it
   comes out of the bodies or not at all.

   THE CONTRACT
   S.wrestleModel = {on, n, stats}
   P.wrWeigh(u, v, d) -> {close, est, mine, theirs, P, ground, Tg, To} | null   his reckoning of closing to grips (Tg the span
                                       it would take, To the part of it he is open)
   P.wrPress(u, v) -> the press's result {in, part, cover, E, res}      (one attempt, at its end)
   u._wr = {phase ('close'|'hold'|'throw'|'mount'|'top'|'under'), v (the other's id), ...}: his own
   meleeEvent kinds 'throw' {tech 'trip'|'hip', out 'thrown'|'held'|'countered'} and 'ground' {tech 'mount'|'buck', out};
   the press is a 'contact' event with why 'press' or 'press:<gap>' */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S}=root.CinderSim,P=S.prototype;
const DM=()=>root.CinderDMath;
const clamp=(x     ,a     ,b     )=>x<a?a:x>b?b:x;
const MM=S.meleeModel||(S.meleeModel={on:true}),WM=S.wrestleModel||(S.wrestleModel={on:true});
for(const L of [S.harnessBodySwitches||(S.harnessBodySwitches=[]),S.meleeSwitches||(S.meleeSwitches=[]),S.livingSwitches||(S.livingSwitches=[])])
 if(!L.includes('wrestleModel'))L.push('wrestleModel');
const on=()=>MM.on===true&&WM.on===true&&!!S.meleeMenModel&&S.meleeMenModel.on===true&&!!S.meleeSteelModel&&S.meleeSteelModel.on===true;
const OBJ=S.meleeObjects||{};
const SALT=0x57524c38,G=9.81;
const alive=(u     )=>!!(u&&u.alive&&!u.dead&&!u.editorRemoved);
const up=(u     )=>alive(u)&&!u.incapacitated;
const ent=(sim     ,id     )=>id==null?null:sim.entity?sim.entity(id):sim.units[id];
const downOf=(u     )=>!!(u&&(u.mbal&&(u.mbal.mode==='falling'||u.mbal.mode==='down')||u.posture==='prone'));

/* ---- the numbers (EST unless cited) --------------------------------------------------------------------------------- */
const W=WM.n=Object.assign(WM.n||{},{
 every:.5,know:.3,range:2.4,keep:.1,est:.3,  // s between weighings; grappling below which he does not think of it; m; the gain it must show; his estimate's sd (x 1 - skill)
 inside:.55,                // m between centres he takes hold at (body contact, grapple.js gap.min .42, and a hand)
 step:[.45,.3],take:[.3,.18],   // s for the step in and for his hands to close, never fought .. expert
 drive:{share:.7,T:.25,tele:{trip:.16,hip:.35},skill:[.75,.25],mom:.8,one:.6},   // his drive: this share of what his own feet hold, over T s, readable for tele s; x (.75 + .25 skill); the share of the other's momentum along it; one hand
 feel:[.13,.12,.05],        // s: the touch reaction in a hold (melee-men.js N.bind.feel): .13 + .12 (1 - skill), sd .05
 counter:.4,lift:.12,       // grappling from which a man knows to brace and lift his foot out of a trip; s that takes
 wait:2,moving:.09,again:.6,tries:3,// s a trained thrower waits for his moment; (m/s)^2 of the other's walk that is one; s before he tries again; throws before he lets go
 pin:{mount:.4,keep:.6,hold:.3},   // s to come down astride him; m he stays within; s each step a man on him keeps him down
 press:{each:280,lean:.35,stroke:.22,give:{helm:.004,harness:.004,coatofplates:.006},v:.6,mu:2,T:.35,cos:{gap:.95,plate:.7},tries:3},
     // N each arm drives the pommel down (by his strength); share of his weight he leans in; m of the stroke; m the steel gives under the point
     // (it does not part); m/s; kg (the hand and the dagger with the arm behind them); s of the drive; the angle on the gap and on the curved plate
 hold:{each:260,skill:.3,steel:.8},   // N each arm under him holds the dagger hand off with (by his strength and wrestling); a gauntlet's steel slips a little
 aim:{base:.01,feel:2,held:1.5,shake:.02,reach:.3,correct:.15,fumble:.2,lay:.35},   // m: the point on a struggling body; x by feel; x his wrist held; m he bucked under it; m his hands travel; s a correction by eye; s finding the edge by feel; s his reaction and reach to it, as he reckons a press beforehand
 buck:{F:1.2,T:.2,share:.3,cost:.04,every:.8},   // his hips' push over his weight, its time, its share along the ground, fatigue it costs, s between an untrained man's heaves
 /* where on a man lying on his back (up) or his face (down), in his frame (m: f along his body from the pelvis, s to his
    left, z up), each target lies, and the half-sizes of the openings (across, along): melee-steel.js's gap sizes, the
    slit a finger's breadth */
 lying:{up:{eye:[.66,0,.24],face:[.66,0,.24],neck:[.5,0,.2],trunk:[.4,.19,.25],femur:[-.36,0,.2],forearm:[.2,.25,.12]},
  down:{neck:[.5,0,.22],trunk:[.4,.19,.25],femur:[-.36,0,.2]}},
 half:{visor:[.008,.06],armpit:[.03,.04],groin:[.04,.04],elbow:[.03,.03],palm:[.03,.03],face:[.05,.06],part:[.06,.08]},
 stats:{weighed:0,closed:0,held:0,throws:{trip:0,hip:0},thrown:0,failed:0,countered:0,pulledDown:0,mounted:0,presses:0,through:{},steel:0,heldOff:0,
  gripped:0,byEye:0,byFeel:0,bucks:0,bucked:0,killed:0,ended:{},tiers:{}}
});

/* ---- his own dice, and the man ---------------------------------------------------------------------------------- */
P.wrRand=function(u     ){u._wrN=(u._wrN|0)+1;return S.livingDice((this.diceSeed>>>0)^SALT,typeof u.id==='number'?u.id:0,u._wrN);};
P.wrGauss=function(u     ){const D=DM(),a=Math.max(1e-12,this.wrRand(u)),b=this.wrRand(u);return Math.sqrt(-2*D.ln(a))*D.cos(6.283185307179586*b);};
const grOf=(sim     ,u     )=>clamp(sim.meleeSkillOf?sim.meleeSkillOf(u,'grappling'):sim.cqcSkillOf(u),0,1);
const bodyOf=(sim     ,u     )=>sim.bodyOf?sim.bodyOf(u):S.bodyOf(u);
const massOf=(sim     ,u     )=>{const c=u._lcap;return c&&c.mass>0?c.mass:sim.locoMass?sim.locoMass(u):bodyOf(sim,u).mass;};
const muOf=(u     )=>u._lcap&&u._lcap.mu?u._lcap.mu:.8;
const fearOf=(sim     ,u     )=>sim.meleeFear?clamp(sim.meleeFear(u),0,1):0;
const tierOf=(g     )=>g<.3?'untrained':g<.5?'trained':g<.8?'skilled':'master';
const scene=(sim     )=>!!sim.duelYard;
/* a bout with blunts, where a man thrown has lost it (household.js's lists and gauntlet); the master's sparring, where the
   two part and set to again */
const plaisance=(sim     )=>{const H=sim.household;return!!H&&H.arms!=='sharps'&&(H.kind==='lists'||H.kind==='gauntlet');};
const spar=(sim     )=>{const H=sim.household;return!!H&&H.kind==='spar';};
function wr(u     ){return u._wr||(u._wr={phase:null,v:null,t0:0,next:0,weighAt:0});}
/* how he is actually moving (his displacement over the last step: a man pressed against another is not walking, whatever
   his legs want) */
function velOf(sim     ,w     ){const B=wr(w),t=sim.time;if(B.vt===t)return B.vel;
 const dt=B.pt!=null?t-B.pt:0,vel=dt>1e-6&&dt<.2?{x:(w.x-B.px)/dt,y:(w.y-B.py)/dt}:{x:0,y:0};
 B.px=w.x;B.py=w.y;B.pt=t;B.vt=t;B.vel=vel;return vel;}
function men(sim     ){return sim._wrMen||(sim._wrMen=new Set());}
/* what a stab does, as harm (melee-steel.js's harmOf for a man) */
function harmOf(res     ){
 if(!res||res.coverStopped)return res?.02:0;
 let s=res.depth<.005?.05:.1+clamp(res.depth,0,.03)*8;
 if(res.tendon)s+=.1;if(res.vessel==='venous')s+=.25;if(res.vessel==='arterial')s+=.7;
 if(res.organ)s+=res.organ==='heart'?1.2:res.organ==='great vessel'?1:.6;if(res.bone)s+=.3;if(res.brain)s+=1.5;
 return s;
}
/* the best his weapon does to the other, as he imagines it (melee-steel.js msImagine) */
function imagine(sim     ,u     ,v     ){
 if(!sim.msImagine)return 0;
 const key=sim.meleeObjOf?sim.meleeObjOf(u):null,o=key&&OBJ[key]?OBJ[key].phys:null;
 const techs=!o?['punch']:[...(o.point&&o.point.sharp>.2?['thrust']:[]),...(o.edge||o.blunt?['swing']:[])];
 let best=0;for(const tech of techs){const r=sim.msImagine(u,v,key,tech);if(r&&r.harm>best)best=r.harm;}
 return best;
}

/* ---- the press: what his arms and his weight put on the point, and what the hands under him hold off ---------------- */
/* (the review of 6.8) the arms on the pommel: one while his other hand keeps its hold on him (as he comes down on him he
   keeps it: mountStep), both if he has let go of him or lost it */
function pressF(sim     ,u     ,arms     ){
 const b=bodyOf(sim,u),si=Math.sqrt(clamp(b.strength&&b.strength.index||1,.5,1.5));
 return(arms||1)*W.press.each*si*(1-.3*clamp(u.fatigue||0,0,1))+W.press.lean*massOf(sim,u)*G;
}
const armsOn=(sim     ,u     ,v     )=>hasGrip(sim,u,v)?1:2;
/* his dagger's skill on the ground: his skill with the dagger in his hand (its kind's: a rondel is a blade), not the one he
   came into the fight with (the yard sets that once, from his first weapon) */
function knifeOf(sim     ,u     ){
 const k=u.meleeSidearm,e=k&&S.meleeObjEst?S.meleeObjEst(k):null;
 return clamp(e&&e.comp&&sim.meleeSkillOf&&u.person&&u.person.cqc&&u.person.cqc[e.comp]!=null?sim.meleeSkillOf(u,e.comp):sim.cqcSkillOf(u),0,1);
}
function holdOffF(sim     ,v     ,u     ){
 const g=sim.gripsOn?sim.gripsOn(v).find((x     )=>x.holder===v.id&&x.held===u.id&&(x.part==='rWr'||x.part==='lWr')):null;if(!g)return 0;
 const b=bodyOf(sim,v),si=Math.sqrt(clamp(b.strength&&b.strength.index||1,.5,1.5)),steel=S.harnessCoverOf&&S.harnessCoverOf(u,'hand',null)==='harness'?W.hold.steel:1;
 return 2*W.hold.each*si*(1-.35*clamp(v.fatigue||0,0,1))*(1+W.hold.skill*grOf(sim,v))*steel*Math.min(2,g.hands||1)/2;
}
/* (Harness 6.8, the integration) A man in harness.js's pieces lies as his body went down (S.harnessLieFace), and the places on
   him are harness.js's: its gaps' plan along him and its parts' places on his lying boxes (S.harnessLyingAt), so the point
   is laid where his steel and its openings are, and where it lands is read as any blow's meeting (P.coverAt: the pieces,
   their holes and broken rings, a strap's piece hanging). Without the pieces, the table above. */
const piecesOn=(v     )=>!!(v&&v.harness&&v.harness.pieces&&S.harnessLieFace&&S.harnessLyingAt&&S.harnessPiecesModel&&S.harnessPiecesModel.on===true);
const faceOf=(v     )=>piecesOn(v)?S.harnessLieFace(v):v._wr&&v._wr.face||'up';
function atOf(sim     ,v     ,name     ,part     ,L     ){
 const z=(L[part]||L.trunk||[0,0,.2])[2];
 if(piecesOn(v)){const P0=S.harnessLyingAt(sim,v,name)||S.harnessLyingAt(sim,v,part);return P0?[P0.f,P0.s,z]:null;}
 return L[part]||null;
}
/* the meeting where the point came down: on his lying boxes, at the target's place and his hand's error off it (along him and
   across), pressed straight down, its angle off square as the press has it in an opening */
function meetOf(sim     ,v     ,t_     ,off     ,key     ){
 const f=t_.at[0]+(off?off[0]:0),s=t_.at[1]+(off?off[1]:0),B=sim.mcBoxesOf(v,true);
 const R=({eye:'brain',face:'brain',brain:'brain',neck:'chest',trunk:'chest',femur:'abdomen',forearm:'arms',humerus:'arms'}       )[t_.part]||'chest';
 let b=B.find((x     )=>Math.abs(f-x.f)<=x.hf&&Math.abs(s-x.s)<=x.hs&&x.region===R)||B.find((x     )=>Math.abs(f-x.f)<=x.hf&&Math.abs(s-x.s)<=x.hs)||B.find((x     )=>x.region===R);
 return{box:b,down:true,f,lat:s,zr:b.z1,region:b.region,tech:'thrust',th:DM().acos(W.press.cos.gap),key,dir:[0,0,-1]};
}
/* the targets on a man lying, each with the opening's cover and the steel round it */
function targets(sim     ,v     ){
 const face=faceOf(v),L=W.lying[face]||W.lying.up,out=[];
 const cov=(part     ,gap     )=>S.harnessCoverOf?S.harnessCoverOf(v,part,gap):sim.coverAt?sim.coverAt(v,sim.meleeCoverPart?sim.meleeCoverPart(part):part,null,part):'sleeve';
 const gaps=v.harness&&S.harnessGapsOf?S.harnessGapsOf(v,sim):[];
 for(const g of gaps){const name=g.name==='armpit'?'armpit':g.name;
  const at=g.plan&&piecesOn(v)?[g.plan.f,g.plan.s,(L[g.part]||[0,0,.2])[2]]:atOf(sim,v,name,g.part,L);if(!at)continue;
  out.push({name,part:g.part,cover:g.cover,steel:cov(g.part,null),half:W.half[name]||W.half.part,at,gap:true});}
 /* the parts themselves: on a man in his shirt every part is soft; on one with his visor up, the face */
 for(const part of ['eye','neck','trunk']){const at=atOf(sim,v,part,part,L);if(!at)continue;const c=cov(part,null);
  if(c==='helm'||c==='harness'||c==='coatofplates')continue;
  out.push({name:part==='eye'&&v.harness?'face':part,part,cover:c,steel:c,half:part==='eye'&&v.harness?W.half.face:W.half.part,at});}
 return out;
}
/* his aim on the ground: the point on a struggling body, by eye or by feel */
function aimSd(sim     ,u     ,v     ,sees     ){
 const BM=S.bodyMotor,sk=knifeOf(sim,u),fear=fearOf(sim,u);
 const eb=BM?(BM.err.base-BM.err.skill*sk)*(1+BM.err.fear*fear):.012;
 const held=sim.gripsOn&&sim.gripsOn(u).some((g     )=>g.held===u.id&&(g.part==='rWr'||g.part==='lWr'));
 const B=v._wr;
 return(W.aim.base+eb*W.press.v)*(sees?1:W.aim.feel)*(held?W.aim.held:1)+(B&&B.buckAt!=null&&sim.time-B.buckAt<.5?W.aim.shake:0);
}
function erf(x     ){const D=DM(),s=x<0?-1:1,a=Math.abs(x),t=1/(1+.3275911*a);return s*(1-t*(.254829592+t*(-.284496736+t*(1.421413741+t*(-1.453152027+t*1.061405429))))*D.exp(-a*a));}
const pIn=(half     ,sd     )=>erf(half[0]/(sd*Math.SQRT2))*erf(half[1]/(sd*Math.SQRT2));
function seesDown(sim     ,u     ,v     ){return!(u.harness&&u.harness.visor&&!u.harness.visorUp)&&(sim.mcSeeing?sim.mcSeeing(u,v)>.2:true);}
/* one press imagined (nothing moved, no dice of the other's drawn: melee-steel.js's _msImag) */
function imagined(sim     ,u     ,v     ,key     ,t_     ,E     ,inGap     ){
 /* (6.8) and the layers he believes there, harness.js's (what is in the opening, or the steel round it) */
 const harn=piecesOn(v)&&S.harnessStackOf?S.harnessStackOf(v,t_.part,inGap&&t_.gap?t_.name:null):null;
 sim._msImag=true;
 try{return sim.meleeWound(key,'thrust',{E,v:W.press.v,mu:W.press.mu,cosT:inGap?W.press.cos.gap:W.press.cos.plate,edgeErr:0},t_.part,inGap?t_.cover:t_.steel,{region:t_.part==='trunk'?'chest':null,down:true,harn,stroke:inGap?W.press.stroke:null});}
 finally{sim._msImag=false;}
}
function chooseTarget(sim     ,u     ,v     ,key     ,sd     ,Fnet     ){
 let best=null;
 for(const t_ of targets(sim,v)){
  const p=pIn(t_.half,sd),Ein=Fnet*W.press.stroke,Eout=Fnet*(W.press.give[t_.steel]!=null?W.press.give[t_.steel]:W.press.stroke);
  const h=p*harmOf(imagined(sim,u,v,key,t_,Ein,true))+(1-p)*harmOf(imagined(sim,u,v,key,t_,Eout,false));
  if(!best||h>best.h)best={t:t_,h,p};
 }
 return best;
}

/* ---- the reckoning: closing to grips ------------------------------------------------------------------------------ */
P.wrWeigh=function(u     ,v     ,d     ){
 if(!on()||!u||!v||u.zombie||v.zombie)return null;
 const g=grOf(this,u);if(g<W.know)return null;
 W.stats.weighed++;
 const mine=imagine(this,u,v),theirs=imagine(this,v,u);
 /* what having him down is worth: the bout, or the dagger worked into a gap over a few tries */
 let ground=0;
 if(plaisance(this))ground=1;
 else if(u.meleeSidearm&&OBJ[u.meleeSidearm]){
  const F=pressF(this,u,1)*.7,sd=aimSd(this,u,v,false),was=v._wr?v._wr.face:undefined,B=wr(v);B.face=B.face||'up';
  const b=chooseTarget(this,u,v,u.meleeSidearm,sd,F);if(was===undefined)B.face=null;
  if(b){const q=Math.min(1,b.p),k=W.press.tries;ground=Math.min(1.5,b.h*(1-Math.pow(1-q,k))/Math.max(.05,q));}
 }
 if(!(ground>0))return{close:false,est:0,mine,theirs,P:0,ground};
 /* his estimate of throwing him: his drive against the hold the other will have while it lasts, as he reads the other's
    wrestling (his own spread) */
 const gv=clamp(grOf(this,v)+.25*(1-g)*this.wrGauss(u),0,1);
 const ko=u.meleeObj&&OBJ[u.meleeObj]?OBJ[u.meleeObj].phys:null,one=!!u.meleeShield||!!ko&&!(ko.hands===2||(ko.L||0)>.6);   // a short weapon or a shield kept: one hand
 const F=W.drive.share*muOf(u)*massOf(this,u)*G*(W.drive.skill[0]+W.drive.skill[1]*g)*(1-.3*clamp(u.fatigue||0,0,1))*(one?W.drive.one:1);
 const Pt=throwOdds(F,muOf(v)*massOf(this,v)*G,gv,g);
 /* (the review of 6.8) both sides of it over the same span: the time the closing, the throw and the ground fight would
    take (Tg), against his own blows over that span at his weapon's cadence. While he closes and holds (To) he lands
    nothing and the other's blows land on him; once he has him down the other's sword does nothing; if the throw does not
    come off he is back at swords' length for what is left of the span. So: Pt (ground - net (Tg - To)) - mine.ru To, with
    net the sword's exchange a second (his blows' harm less the other's) */
 const Tc=Math.max(0,d-W.inside)/1.5+W.take[0]-(W.take[0]-W.take[1])*g;
 const Tw=gv>=W.counter&&g>=.5?W.wait*(.5+.5*g):0;          // a man who knows does not walk in the hold: a trained thrower waits for a moment that does not come
 const To=Tc+Tw+W.drive.tele.trip+W.drive.T;
 const Tg=To+(plaisance(this)?0:W.pin.mount+W.press.tries*(W.aim.fumble+W.aim.lay+W.press.T));
 const B0=wr(u);if(B0.since==null)B0.since=this.time;
 const ru=rateOf(this,u,B0.since),rv=rateOf(this,v,B0.since),net=mine*ru-theirs*rv;
 const gain=Pt*(ground-net*(Tg-To))-mine*ru*To;
 const est=gain*Math.max(0,1+W.est*(1-g)*this.wrGauss(u));
 return{close:est>W.keep,est,mine,theirs,P:Pt,ground,Tg,To};
};
/* The odds he gives a throw: his drive (a half-sine over W.drive.T) against the hold the other has while it lasts, by
   men-balance.js's own shares of mu.M.g (the bodies' law, so the estimate and the throw are one), smoothed by what he
   cannot know of it (a twelfth of the hold). One who knows wrestling braces as soon as he feels the throw start (the bind's
   touch, W.feel) and, feeling it before the trip comes, lifts his foot out of it; feeling it late he stands square on one
   foot until he does, and the drive need only pass his square hold before then. One who never learnt stands square
   through it, or walks about in the hold (his walking hold), which a trained thrower waits for. */
function throwOdds(F     ,base     ,gv     ,g     ){
 const HB=S.menBalanceModel&&S.menBalanceModel.hold||{square:.35,braced:.7,walk:.3},sq=HB.square*base;
 const L=(h     )=>1/(1+DM().exp(-(F-h)/(.12*h))),Phi=(z     )=>.5*(1+erf(z/Math.SQRT2));
 if(gv<W.counter)return L((1-.5*g)*sq+.5*g*HB.walk*base);
 const tele=W.drive.tele.trip,mf=W.feel[0]+W.feel[1]*(1-gv),sf=W.feel[2];
 const ts=F>sq?W.drive.T/Math.PI*Math.asin(sq/F):Infinity;          // the drive passes his square hold this long after it starts
 const late=ts<Infinity?1-Phi((tele+ts-mf)/sf):0,early=Phi((tele-mf)/sf);
 return late*L(sq)+Math.max(0,1-late-early)*L(HB.braced*base);
}
/* How often a man's blows get home at swords' length, as the man weighing it has seen this fight go: the blows of his
   that have reached the other's body (landed, or turned by the steel: counted below) over the time since he first weighed
   closing, with one blow at his weapon's own cadence standing for what he expects before any has come. Two men in plate
   who circle and probe for half a minute have had few; the longer the swords get nowhere, the better the ground looks. */
function rateOf(sim     ,u     ,since     ){const B=u._wr,n=B?B.reached|0:0;return(n+1)/Math.max(.3,sim.time-since+1/cadenceOf(sim,u));}
const baseEv=P.meleeEvent;
if(baseEv)P.meleeEvent=function(ev     ){
 if(ev&&ev.kind==='contact'&&on()&&scene(this)&&(ev.out==='landed'||ev.out==='glanced'||ev.out==='stuck'||ev.out==='killed')&&!(typeof ev.why==='string'&&ev.why.startsWith('press'))){
  const a=ent(this,ev.a);if(a&&!a.zombie){const B=wr(a);B.reached=(B.reached|0)+1;}}
 return baseEv.apply(this,arguments);
};
/* his blows a second at swords' length, at most: each a stroke and the recovery from it (melee-arms.js's motor: the blow's
   own time, twice) and his reaction to the next opening (melee-men.js's .19 s, slower for a man who reads less) */
function cadenceOf(sim     ,u     ){
 const k=sim.meleeObjOf?sim.meleeObjOf(u):null,o=k&&OBJ[k]?OBJ[k].phys:null,tech=!o?'punch':o.point&&!o.edge?'thrust':'swing';
 const der=sim.meleeDerive?sim.meleeDerive(u,k,tech):null,rd=sim.meleeSkillOf?clamp(sim.meleeSkillOf(u,'reading'),0,1):.3;
 return 1/Math.max(.3,2*(der&&der.T>0?der.T:.3)+.19+.07*(1-rd));
}

/* ---- the wrappers: his blow, his feet ------------------------------------------------------------------------------- */
const ACTIVE     ={close:1,hold:1,throw:1,mount:1,top:1};
const baseConsider=P.mcConsiderStrike;
P.mcConsiderStrike=function(u     ,v     ,p     ,d     ){
 if(!on()||!u||u.zombie||!v||!scene(this))return baseConsider.apply(this,arguments);
 const B=u._wr;
 if(B&&ACTIVE[B.phase])return;                         // his hands are on the other, or on his way to it
 if(B&&B.phase==='under')return baseConsider.apply(this,arguments);
 const t=this.time;
 /* (not on a man already closing with him or holding him: grapple.js has the held man's answers to that) */
 const VB=v._wr,his=VB&&ACTIVE[VB.phase]&&VB.v===u.id;
 if(!his&&!v.zombie&&up(v)&&!downOf(u)&&!downOf(v)&&d<W.range&&!u.hands&&!(this.gripsOn&&this.gripsOn(u).length)&&t>=(B?B.weighAt:0)){
  const R=wr(u);R.weighAt=t+W.every;
  const w=this.wrWeigh(u,v,d);
  if(w&&w.close){this.wrClose(u,v,d);return;}
 }
 return baseConsider.apply(this,arguments);
};
const baseHands=P.handToHand;
P.handToHand=function(u     ){
 const B=u&&u._wr;
 if(on()&&B&&ACTIVE[B.phase]&&B.phase!=='close'){const v=ent(this,B.v);if(v){u.angle=DM().atan2(v.y-u.y,v.x-u.x);}u.path=[];u.goal=null;
  u.intent=B.phase==='hold'?'Has hold of him: feeling for the throw':B.phase==='throw'?'Throwing him':B.phase==='mount'?'Coming down on him':'On him, working his dagger at a gap';return true;}
 if(on()&&B&&B.phase==='close'){u.path=[];return true;}
 /* held by a man who means to throw him: one who knows wrestling stops where he is and sets his feet (a man walking or
    backing out of a hold stands on a fraction of his base: men-balance.js); one who does not goes on trying to get his
    measure, and pulls himself off his feet */
 if(on()&&u&&!u.zombie&&scene(this)&&grOf(this,u)>=W.counter&&this.gripsOn){const g=this.gripsOn(u).find((x     )=>x.held===u.id);const H=g&&ent(this,g.holder);
  if(H&&!H.zombie&&H._wr&&(H._wr.phase==='hold'||H._wr.phase==='throw')&&H._wr.v===u.id){u.path=[];u.goal=null;u.angle=DM().atan2(H.y-u.y,H.x-u.x);u.intent='Held: his feet set against the throw';return true;}}
 return baseHands.apply(this,arguments);
};
/* the trip: his step along the throw lands where the thrower's leg (or hip) is */
const baseBlocked=P.stepBodyBlocked;
P.stepBodyBlocked=function(u     ,x     ,y     ){
 const K=u&&u._wr&&u._wr.block;
 if(K&&on()&&this.time<=K.until&&!(this.time>=K.lift)){const dx=x-u.x,dy=y-u.y,l=Math.hypot(dx,dy)||1;if((dx*K.x+dy*K.y)/l>.5)return true;}
 return baseBlocked?baseBlocked.apply(this,arguments):false;
};

/* ---- closing, taking hold ------------------------------------------------------------------------------------------- */
P.wrClose=function(u     ,v     ,d     ){
 const t=this.time,g=grOf(this,u),B=wr(u),D=DM();
 const T=W.step[0]-(W.step[0]-W.step[1])*g,dx=v.x-u.x,dy=v.y-u.y,dl=Math.hypot(dx,dy)||1,go=Math.max(0,dl-W.inside);
 if(go>.02&&this.mmStep&&!(this.blocked&&this.blocked(u.x+dx/dl*go,u.y+dy/dl*go,.2)))this.mmStep(u,dx/dl*go,dy/dl*go,T,'in');
 Object.assign(B,{phase:'close',v:v.id,t0:t,until:t+T+W.take[0]-(W.take[0]-W.take[1])*g,tries:0,waitFrom:null,grip:null,block:null});
 u.angle=D.atan2(dy,dx);u.intent='Closing to grips';
 const f=this.meleeFight?this.meleeFight(u):null;if(f)f.busyUntil=Math.max(f.busyUntil||0,B.until);
 men(this).add(u);W.stats.closed++;
 if(this.meleeEvent)this.meleeEvent({kind:'ground',t,a:u.id,b:v.id,tech:'close',out:null,x:u.x,y:u.y});
};
function takeHold(sim     ,u     ,v     ){
 const t=sim.time,B=wr(u);
 const key=u.meleeObj,o=key&&OBJ[key]?OBJ[key].phys:null;
 /* both hands to him: a long weapon is let fall (a short one, or a shield on his arm, leaves him one hand) */
 let hands=u.meleeShield?1:2;
 if(o&&hands===2&&(o.hands===2||(o.L||0)>.6)){
  u.meleeObj=null;u._msWay=null;if(u._bp&&u._bp.objKey===key){u._bp.objKey=null;u._bp.objIn=null;}u._mfDrop={key,at:t};
  if(sim.meleeDrop)sim.meleeDrop({key:S.meleeBaseKey?S.meleeBaseKey(key):key,x:u.x,y:u.y,owner:u.id,t,why:'grips'});
 }else if(o)hands=1;
 const g=sim.grip?sim.grip(u,v,'chest',hands,'collar'):null;
 if(!g){B.phase=null;return false;}
 B.grip=g.id;B.hands=hands;B.phase='hold';B.t0=t;B.next=t+.15;W.stats.held++;
 /* he feels the hands close on him: one who knows wrestling sinks his weight into a fighting stance (an untrained man is
    pulled about as he stands) */
 if(grOf(sim,v)>=W.counter&&sim.manStance)sim.manStance(v,'fighting');
 return true;
}
function hasGrip(sim     ,u     ,v     ){return!!(sim.gripsOn&&sim.gripsOn(u).some((g     )=>g.holder===u.id&&g.held===v.id));}
function gripOf(sim     ,u     ,v     ){return sim.gripsOn?sim.gripsOn(u).find((g     )=>g.holder===u.id&&g.held===v.id)||null:null;}
function end(sim     ,u     ,why     ){
 const B=u._wr;if(!B)return;
 const v=ent(sim,B.v);
 if(B.phase==='top'||B.phase==='mount'){if(sim.wantPosture)sim.wantPosture(u,'stand');else u.posture='stand';if(sim.manStance)sim.manStance(u,'square');}
 if(v&&v._wr&&v._wr.phase==='under'&&v._wr.v===u.id){v._wr.phase=null;v._wr.v=null;}
 B.phase=null;B.block=null;B.lay=null;B.pressing=false;
 W.stats.ended[why]=(W.stats.ended[why]||0)+1;
}

/* ---- the throw ------------------------------------------------------------------------------------------------------ */
function startThrow(sim     ,u     ,v     ){
 const t=sim.time,B=wr(u),g=grOf(sim,u),D=DM();
 const ex=v.x-u.x,ey=v.y-u.y,el=Math.hypot(ex,ey)||1,nx=ex/el,ny=ey/el;
 /* the throw that goes with him: coming on, forward over the hip; else backward over his heel (what a man learns first) */
 const vv=velOf(sim,v),vr=vv.x*nx+vv.y*ny,kind=g>=.5&&vr<-.25?'hip':'trip';
 /* (round the way his weight already goes across the line between them, so his own step carries him over; coming
    straight on, round over the thrower's right hip, the side a right-handed man turns in on: EST) */
 const lat=-vv.x*ny+vv.y*nx,side=lat>0?-1:1,a=.5*side;
 let dir;
/* the trip drives him back over his heel; the hip throw draws him forward and round over the thrower's hip */
 if(kind==='trip')dir={x:nx,y:ny};else{const c=D.cos(a),s=D.sin(a);dir={x:-nx*c+ny*s,y:-nx*s-ny*c};}
 const tele=W.drive.tele[kind],t1=t+tele;
 /* his drive: what his own feet hold, timed by his skill, his breath; the hands that pulled now push (the grip's own pull
    on him is put back) */
 const gp=gripOf(sim,u,v);
 const Fm=W.drive.share*muOf(u)*massOf(sim,u)*G*(W.drive.skill[0]+W.drive.skill[1]*g)*(1-.3*clamp(u.fatigue||0,0,1))*(B.hands===1?W.drive.one:1);
 Object.assign(B,{phase:'throw',kind,dir,t1,t2:t1+W.drive.T,Fm,pull:kind==='trip'&&gp?gp.F||0:0,tries:(B.tries||0)+1});
 W.stats.throws[kind]++;
 const ti=W.stats.tiers[tierOf(g)]||(W.stats.tiers[tierOf(g)]={tried:0,thrown:0});ti.tried++;
 /* The trip takes a foot from under him and the hip throw loads him onto the thrower's hip: either way he stands on one
    foot, and holds what a square stance holds (men-balance.js), until he has set his feet again. He feels it start through
    the grip (the bind's touch reaction): one who knows wrestling and feels it before it comes keeps his foot out of it and
    stays braced; one who feels it after it comes sets his feet again as soon as he can; one who never learnt does neither. */
 const gv=grOf(sim,v),fe=W.feel[0]+W.feel[1]*(1-gv)+W.feel[2]*sim.wrGauss(v),tf=t+Math.max(.05,fe),knows=gv>=W.counter,early=knows&&tf<=t1;
 const VB=wr(v);VB.block={x:dir.x,y:dir.y,until:B.t2,lift:early&&kind==='trip'?tf+W.lift:Infinity,by:u.id};
 VB.was=v.mbal&&v.mbal.stance||'square';VB.reapAt=early?null:t1;VB.braceAt=knows?Math.max(tf,t1):null;VB.early=early;
 if(sim.bodyIntent)sim.bodyIntent(u,'shove',{other:v.id,target:{x:v.x,y:v.y,z:1.2},skill:g});
 u.intent=kind==='hip'?'Turning in for the hip throw':'Hooking his leg for the trip';
}
function driveStep(sim     ,u     ,v     ,dt     ){
 const t=sim.time,B=u._wr,VB=wr(v);
 if(VB.reapAt!=null&&t>=VB.reapAt&&sim.manStance){sim.manStance(v,'square');VB.reapAt=null;}
 if(VB.braceAt!=null&&VB.reapAt==null&&t>=VB.braceAt&&sim.manStance){sim.manStance(v,'braced');VB.braceAt=null;}
 if(t<B.t1)return;
 if(downOf(v)){
  W.stats.thrown++;const ti=W.stats.tiers[tierOf(grOf(sim,u))];if(ti)ti.thrown++;
  VB.face=(B.dir.x*Math.cos(v.angle||0)+B.dir.y*Math.sin(v.angle||0))<0?'up':'down';VB.block=null;
  if(sim.meleeEvent)sim.meleeEvent({kind:'throw',t,a:u.id,b:v.id,tech:B.kind,out:'thrown',x:v.x,y:v.y});
  thrown(sim,u,v);return;
 }
 if(t>B.t2){
  const lifted=!!VB.early;VB.block=null;VB.reapAt=null;VB.braceAt=null;
  if(sim.manStance&&v.mbal&&v.mbal.stance==='square'&&VB.was)sim.manStance(v,VB.was);
  if(lifted)W.stats.countered++;else W.stats.failed++;
  if(sim.meleeEvent)sim.meleeEvent({kind:'throw',t,a:u.id,b:v.id,tech:B.kind,out:lifted?'countered':'held',x:v.x,y:v.y});
  /* after a few that did not come off he lets go (and his dagger is drawn as a man too close for his weapon draws it) */
  if((B.tries||0)>=W.tries||!hasGrip(sim,u,v)){if(sim.releaseGrips&&hasGrip(sim,u,v))sim.releaseGrips(u,'let go');end(sim,u,'let go');return;}
  B.phase='hold';B.next=t+W.again;return;
 }
 /* the drive, a half-sine over its time, and the other's own momentum along it spent over the same */
 const s=Math.sin(Math.PI*clamp((t-B.t1)/W.drive.T,0,1));
 const vv=velOf(sim,v),mom=W.drive.mom*massOf(sim,v)*Math.max(0,vv.x*B.dir.x+vv.y*B.dir.y)/W.drive.T;
 const F=B.Fm*s+mom+B.pull;
 if(sim.manForce)sim.manForce(v,{x:B.dir.x*F,y:B.dir.y*F},'throw');
}
function thrown(sim     ,u     ,v     ){
 const t=sim.time,B=u._wr;
 if(plaisance(sim)){
  /* the lists with blunts: a man thrown has lost the bout */
  if(!sim.result){const nm=(x     )=>x&&x.person&&x.person.name?x.person.name:'a man';sim.result=u.team===0?'VICTORY':'DEFEAT';
   sim.endReason=nm(u)+' throws '+nm(v)+': the judges give him the bout.';if(sim.log)sim.log('THE LISTS',sim.endReason);}
  end(sim,u,'bout');return;
 }
 if(spar(sim)){if(sim.releaseGrips)sim.releaseGrips(u,'thrown');end(sim,u,'spar');return;}
 if(!u.meleeSidearm||!OBJ[u.meleeSidearm]){if(sim.releaseGrips)sim.releaseGrips(u,'thrown');end(sim,u,'no dagger');return;}
 B.phase='mount';B.until=t+W.pin.mount;
}

/* ---- on the ground ---------------------------------------------------------------------------------------------- */
function chestOf(v     ){const a=v.angle||0;return{x:v.x+Math.cos(a)*.23,y:v.y+Math.sin(a)*.23};}
function placeOn(sim     ,u     ,v     ){const c=chestOf(v);if(!(sim.blocked&&sim.blocked(c.x,c.y,.2))){u.x=c.x;u.y=c.y;if(sim.menMoved)sim.menMoved(u);}u.angle=v.angle||0;}   // astride his chest, facing his head
function mountStep(sim     ,u     ,v     ){
 const t=sim.time,B=u._wr;
 if(t<B.until)return;
 placeOn(sim,u,v);
 if(sim.wantPosture)sim.wantPosture(u,'crouch');else u.posture='crouch';
 /* one hand stays on him (his collar, or the edge of his helm), the other for the dagger */
 const g=gripOf(sim,u,v);if(g&&g.hands>1)g.hands=1;
 B.phase='top';B.next=t;B.lay=null;W.stats.mounted++;
 /* one who knows sets his knees wide astride him (a braced base); one who does not kneels on him as he lands */
 if(sim.manStance)sim.manStance(u,grOf(sim,u)>=W.counter?'braced':'square');
 const VB=wr(v);VB.phase='under';VB.v=u.id;VB.next=t+.15;if(!VB.face)VB.face='up';men(sim).add(v);
 if(sim.msDagger)sim.msDagger(u,v);
 if(sim.meleeEvent)sim.meleeEvent({kind:'ground',t,a:u.id,b:v.id,tech:'mount',out:null,x:v.x,y:v.y});
}
function topStep(sim     ,u     ,v     ,dt     ){
 const t=sim.time,B=u._wr;
 /* pinned: he cannot get up while a man is on him (men-balance.js waits on downUntil) */
 v.downUntil=Math.max(v.downUntil||0,t+W.pin.hold);
 if(u.mbal&&(u.mbal.mode==='stagger'||u.mbal.mode==='falling'||u.mbal.mode==='down')){end(sim,u,'thrown off');W.stats.bucked++;return;}
 if(Math.hypot(u.x-chestOf(v).x,u.y-chestOf(v).y)>W.pin.keep){end(sim,u,'off him');return;}
 const key=u.meleeSidearm;
 if(u.meleeObj!==key){if(!u.hands&&sim.msDagger)sim.msDagger(u,v);return;}     // still drawing it
 placeOn(sim,u,v);
 /* between presses a man who knows sits back on a wide base (his knees braced); leaning in he is committed */
 if(t>=B.next&&B.pressing){B.pressing=false;if(manStanceOk(sim))sim.manStance(u,grOf(sim,u)>=W.counter?'braced':'square');}
 if(!B.lay){
  if(t<B.next||u.hands||u._hb&&u._hb.act)return;            // (his hand at his visor: harness-body.js)
  /* he lays the point: his hands from where they are to the opening he chooses, by eye (corrections) or by feel */
  const sees=seesDown(sim,u,v),sd=aimSd(sim,u,v,sees),ar=armsOn(sim,u,v),Fn=Math.max(0,pressF(sim,u,ar)-holdOffF(sim,v,u));
  const b=chooseTarget(sim,u,v,key,sd,Math.max(Fn,pressF(sim,u,ar)*.4));if(!b){end(sim,u,'no opening');return;}
  const BM=S.bodyMotor,sk=knifeOf(sim,u),fear=fearOf(sim,u),rt=BM?BM.rt.base-BM.rt.skill*sk+BM.rt.fear*fear:.2;
  const Tr=BM?Math.max(1.875*W.aim.reach/BM.reach.vmax,Math.sqrt(5.774*W.aim.reach/BM.reach.amax)):.2;
  let n=0;if(sees){let e=sd;while(e>b.t.half[0]&&n<6){e/=2;n++;}}
  const Tl=rt+Tr+(sees?n*W.aim.correct:W.aim.fumble);
  /* where the point lands, off his aim by his own error (corrections halve it), on what lies there */
  const e0=sd/Math.pow(2,n),ea=e0*sim.wrGauss(u),eb=e0*sim.wrGauss(u);
  B.lay={t:b.t,at:t+Tl,in:Math.abs(ea)<b.t.half[0]&&Math.abs(eb)<b.t.half[1],off:[ea,eb],sees};if(sees)W.stats.byEye++;else W.stats.byFeel++;
  if(manStanceOk(sim))sim.manStance(u,grOf(sim,u)>=W.counter?'braced':'square');
  const at=b.t.at,a=v.angle||0,c=Math.cos(a),s=Math.sin(a);
  if(sim.bodyIntent)sim.bodyIntent(u,'strike',{obj:key,tech:'thrust',target:{x:v.x+at[0]*c+at[1]*s,y:v.y+at[0]*s-at[1]*c,z:at[2]},part:b.t.part,skill:sk,other:v.id,at:t});
  return;
 }
 /* leaning in to press: his weight comes forward (the moment the man under him heaves) */
 if(t>=B.lay.at-.1&&!B.pressing){B.pressing=true;B.pressAt=t;if(manStanceOk(sim))sim.manStance(u,'square');}
 if(t<B.lay.at)return;
 sim.wrPress(u,v);
 B.lay=null;B.next=t+W.press.T;      // (leaning in until the drive is spent)
}
const manStanceOk=(sim     )=>!!sim.manStance;
P.wrPress=function(u     ,v     ){
 const t=this.time,B=u._wr,L=B&&B.lay;if(!L)return null;
 const key=u.meleeSidearm,t_=L.t;
 let inG=L.in,name=t_.name,part=t_.part,cover=inG?t_.cover:t_.steel,steel=t_.steel,m     =null,piece=null;
 /* (6.8) with harness.js's pieces the point comes down where his aim put it, and what is there is harness.js's: the opening
    or the steel round it (a hole or a broken ring in it, a piece hanging), the part it is in, the piece; without them his
    aim's draw against the opening, and the cover keys */
 if(piecesOn(v)&&this.mcBoxesOf&&this.coverAt){
  m=meetOf(this,v,t_,L.off,key);
  if(S.harnessLyingPart)part=S.harnessLyingPart(this,v,m,part);
  cover=this.coverAt(v,part,m,part);if(m.harnPart)part=m.harnPart;
  const h=m.harn;inG=!(h&&h.plate);steel=h&&h.plate?h.key:cover;name=h&&(h.gap||h.slid)||(inG?t_.name:null);
  piece=this.harnessPieceAt?this.harnessPieceAt(v,part,m):null;
 }
 const Ft=pressF(this,u,armsOn(this,u,v)),Fh=holdOffF(this,v,u),Fn=Ft-Fh;
 W.stats.presses++;
 /* the work: the net force over the way the point goes (the stroke through mail and padding; on steel, what it gives) */
 const d=inG?W.press.stroke:(W.press.give[steel]!=null?W.press.give[steel]:W.press.stroke),E=Math.max(0,Fn)*d;
 const ev={kind:'contact',t,a:u.id,b:v.id,tech:'thrust',obj:key,part,side:null,mech:'stab',E:Math.round(E),depth:0,F:Math.round(Fn),out:'glanced',x:v.x,y:v.y,why:inG&&name?'press:'+name:'press'};
 let res=null;
 if(!(Fn>0)){W.stats.heldOff++;ev.out='parried';ev.why='press: held off';u.fatigue=Math.min(1,(u.fatigue||0)+.01);v.fatigue=Math.min(1,(v.fatigue||0)+.015);}
 else{
  res=this.meleeWound(key,'thrust',{E,v:W.press.v,mu:W.press.mu,cosT:inG?W.press.cos.gap:W.press.cos.plate,edgeErr:0,along:0},part,cover,
   {target:v,down:true,region:part==='trunk'?'chest':null,side:t_.at[1]>=0?'l':'r',by:u,press:true,piece,harn:m?m.harn||null:null,stroke:inG?W.press.stroke:null});
  res.press=true;
  const was=alive(v)&&!v.incapacitated;
  /* (what the point did to what he wears: a ring broken in the voider stays broken) */
  if(m&&m.harn&&this.harnessStruck)this.harnessStruck(v,m,res,key,u);
  this.meleeWoundMan(v,res,u.id,key);
  ev.depth=+(res.depth||0).toFixed(3);ev.mech=res.mech;
  if(res.coverStopped){W.stats.steel++;ev.out='glanced';}
  else{{const g=name||part;W.stats.through[g]=(W.stats.through[g]||0)+1;}ev.out=was&&!(alive(v)&&!v.incapacitated)?'killed':'landed';if(ev.out==='killed')W.stats.killed++;}
 }
 if(this.meleeEvent)this.meleeEvent(ev);
 return{in:inG,part,cover,E,res,piece};
};
/* the man underneath: the hand with the dagger in it is what kills him, so anyone seizes it once it is out; one who knows
   wrestling heaves when the man above leans in to press (he feels the weight come forward), one who does not heaves only
   once he has felt it, late by his feel time (the bind's touch, W.feel), and often after the point has gone in; either way
   the heave goes along the man above's lean, over his knees (where his base is narrowest: men-balance.js); a man with a
   dagger of his own and his hands free draws it */
function underStep(sim     ,v     ,u     ){
 const t=sim.time,B=v._wr,UB=u._wr;
 if(!UB||UB.phase!=='top'&&UB.phase!=='mount'||UB.v!==v.id){B.phase=null;B.v=null;return;}
 if(t<B.next)return;
 B.next=t+.25;
 const gv=grOf(sim,v),dag=u.meleeObj&&u.meleeObj===u.meleeSidearm;
 const holding=sim.gripsOn&&sim.gripsOn(v).some((g     )=>g.holder===v.id&&g.held===u.id);
 if(dag&&!holding&&t>=(B.gripAt||0)){
  /* his hands to the dagger hand: what he holds he lets go of */
  if(v.meleeObj&&v.meleeObj!==v.meleeSidearm){const k=v.meleeObj;v.meleeObj=null;v._msWay=null;if(sim.meleeDrop)sim.meleeDrop({key:S.meleeBaseKey?S.meleeBaseKey(k):k,x:v.x,y:v.y,owner:v.id,t,why:'grips'});}
  if(!(v.meleeObj&&v.meleeObj===v.meleeSidearm&&gv>=.5)){
   const g=sim.grip?sim.grip(v,u,'rWr',2,'wrist'):null;if(g){W.stats.gripped++;B.gripAt=t+.6;}
   return;
  }
 }
 const pressing=!!UB.pressing,cadence=t>=(B.buckAt!=null?B.buckAt+W.buck.every:0);
 const felt=pressing&&UB.pressAt!=null&&t-UB.pressAt>=W.feel[0]+W.feel[1]*(1-gv);
 if(cadence&&(gv>=W.counter?pressing:felt)){
  const b=bodyOf(sim,v),si=clamp(b.strength&&b.strength.index||1,.5,1.5);
  const J=W.buck.F*b.mass*G*W.buck.T*W.buck.share*si*(1-.35*clamp(v.fatigue||0,0,1));
  const a=u.angle!=null?u.angle:v.angle||0;
  if(sim.manImpulse)sim.manImpulse(u,{x:Math.cos(a)*J,y:Math.sin(a)*J},t,'buck');
  v.fatigue=Math.min(1,(v.fatigue||0)+W.buck.cost);B.buckAt=t;W.stats.bucks++;
  if(sim.meleeEvent)sim.meleeEvent({kind:'ground',t,a:v.id,b:u.id,tech:'buck',out:null,x:v.x,y:v.y});
  return;
 }
 /* his own dagger: drawn lying on it (slower: hands.js's prone share), while his hands are not on the other's */
 if(!holding&&v.meleeSidearm&&OBJ[v.meleeSidearm]&&v.meleeObj!==v.meleeSidearm&&gv>=.2&&sim.msDaggerCommit){
  const DG=S.meleeSteelModel&&S.meleeSteelModel.dagger;sim.msDaggerCommit(v,u,t+(DG?DG.draw:.6)*1.5);
 }
}

/* ---- each step ---------------------------------------------------------------------------------------------------- */
const baseStep=P.step;
P.step=function(dt     ){
 const r=baseStep.apply(this,arguments);
 const M=this._wrMen;
 if(M&&M.size&&on()&&dt>0)for(const u of [...M]){
  const B=u._wr;
  if(!B||!B.phase){M.delete(u);continue;}
  const v=ent(this,B.v);
  if(!up(u)||!v||!alive(v)||v.incapacitated){if(B.phase==='under'){B.phase=null;}else end(this,u,!v||!alive(v)||v.incapacitated?'other down':'down');M.delete(u);continue;}
  const t=this.time;
  switch(B.phase){
   case'close':
    velOf(this,v);
    if(t<B.until)break;
    if(Math.hypot(v.x-u.x,v.y-u.y)<=.8&&!downOf(u)&&!downOf(v))takeHold(this,u,v);else end(this,u,'out of reach');
    break;
   case'hold':{
    if(!hasGrip(this,u,v)){end(this,u,'broke free');break;}
    if(downOf(v)){W.stats.pulledDown++;wr(v).face=wr(v).face||'down';thrown(this,u,v);break;}
    if(downOf(u)){end(this,u,'down');break;}
    if(t<B.next)break;
    B.next=t+.1;
    const g=grOf(this,u);
    /* his moment: the other moving (his walking hold is a fraction of his standing one), or off balance; a trained man
       waits for it, an untrained one throws at once */
    const vv=velOf(this,v),moving=vv.x*vv.x+vv.y*vv.y>W.moving||!!(v.mbal&&(v.mbal.mode==='sway'||v.mbal.mode==='stagger'));
    if(B.waitFrom==null)B.waitFrom=t;
    if(g<.5||moving||t-B.waitFrom>W.wait*(.5+.5*g))startThrow(this,u,v);
    break;}
   case'throw':
    if(!hasGrip(this,u,v)&&!downOf(v)){const VB=wr(v);VB.block=null;end(this,u,'broke free');break;}
    driveStep(this,u,v,dt);break;
   case'mount':
    if(!downOf(v)){end(this,u,'got up');break;}
    mountStep(this,u,v);break;
   case'top':
    if(!downOf(v)&&!(v.mbal&&v.mbal.mode==='rising')){end(this,u,'got up');break;}
    topStep(this,u,v,dt);break;
   case'under':underStep(this,u,v);break;
  }
 }
 return r;
};

/* ---- the narrator ------------------------------------------------------------------------------------------------- */
const baseNarr=S.meleeNarrate;
if(baseNarr)S.meleeNarrate=function(ev     ,sim     ){
 if(!ev)return baseNarr.apply(this,arguments);
 const nm=(id     )=>{const u=id!=null&&sim?ent(sim,id):null,p=u&&(sim.ensurePerson?sim.ensurePerson(u):u.person);return p&&p.name?p.name.split(' ').slice(-1)[0]:'he';};
 const cap=(s     )=>s[0].toUpperCase()+s.slice(1)+'.';
 if(ev.kind==='throw'){const A=nm(ev.a),B=nm(ev.b);
  return ev.out==='thrown'?cap(A+(ev.tech==='hip'?' turns in and throws '+B+' over his hip':' hooks '+B+"'s leg and throws him down"))
   :ev.out==='countered'?cap(B+' lifts his foot out of the trip and stays on his feet'):cap(A+' tries to throw '+B+'; he holds his feet');}
 if(ev.kind==='ground'){const A=nm(ev.a),B=nm(ev.b);
  return ev.tech==='close'?cap(A+' closes with '+B+' to take hold of him'):ev.tech==='mount'?cap(A+' comes down on '+B+' and kneels on him'):ev.tech==='buck'?cap(A+' heaves under '+B):'';}
 if(ev.kind==='contact'&&typeof ev.why==='string'&&ev.why.startsWith('press')){const A=nm(ev.a),B=nm(ev.b),g=ev.why.slice(6);
  const where=({visor:'the slit of his visor',armpit:'his armpit',groin:'his groin',elbow:'the inside of his elbow',face:'his open face',eye:'his eye',neck:'his neck',trunk:'his chest'}       )[g]||'him';
  if(ev.out==='parried')return cap(B+' holds the dagger off');
  if(ev.out==='glanced')return cap(A+' drives his dagger down, and the point slides on steel');
  return cap(A+' drives his dagger into '+where+(ev.out==='killed'?', and '+B+' is still':''));}
 return baseNarr.apply(this,arguments);
};
/* ---- a touch on steel (S.plateTouchModel) ----------------------------------------------------------------------------
   A point or an edge that steel stopped leaves a bruise under it (melee-contact.js meleeWoundMan: .02 on the wound model's
   scale), whatever it brought. In a clinch a held man's dagger, worked at the plate from a hand's breadth away, arrives
   with nothing behind it (body.js plans no speed over no distance), and a score of those killed a knight in harness by
   bruises. One that brought less than a bruise through the padding takes (EST 10 J; household.js counts 12 J at the head as
   a touch) is a touch, and leaves nothing. */
/* (the review of 6.8) And at his head a point or an edge the helm stopped, whatever it brought, is not a wound in his head:
   6.7.5 put each one's bruise into the head's tally (wounds.js vitals.brain, down at .35), so eighteen thrusts at a visor
   felled a knight with nothing through the steel. What it does to him is what a blow on the helm does: its push through
   the steel and the lining turns his head (melee-contact.js meleeKnockout, its momentum square to the helm, the lining's
   time to draw it out), and that may put him out (injuries.js headStruck, as for a blunt blow, by what the lining let
   through: harness.js's helm absorbs .7 of it). A touch that turns nothing is nothing. */
const TM=S.plateTouchModel||(S.plateTouchModel={on:true,J:10,stats:{touches:0,helm:0,out:0}});
for(const L of [S.harnessBodySwitches,S.meleeSwitches,S.livingSwitches])if(L&&!L.includes('plateTouchModel'))L.push('plateTouchModel');
const HEADP     ={brain:1,eye:1,face:1,jaw:1};
const baseWoundMan=P.meleeWoundMan;
P.meleeWoundMan=function(u     ,res     ,by     ,key     ){
 if(MM.on===true&&TM.on===true&&res&&res.coverStopped&&res.mech!=='blunt'&&u&&!u.zombie&&u.harness){
  if((res.E||0)<TM.J){TM.stats.touches++;return;}
  if(HEADP[res.part]&&this.meleeKnockout&&this.headStruck&&this.injuryOf){
   TM.stats.helm=(TM.stats.helm||0)+1;
   const CB=MM.contact&&MM.contact.coverBlunt&&MM.contact.coverBlunt.helm||{},k=this.meleeKnockout(u,Object.assign({},res,{tau:res.tau||CB.tau}),res.braced);
   const I=this.injuryOf(u),J=(res.E||0)*(1-(CB.absorb||0)),outer=this._woundCtx;
   if(k.ko)TM.stats.out=(TM.stats.out||0)+1;
   this._woundCtx={ko:k.ko,mech:'blunt'};try{if(I)this.headStruck(u,I,null,0,'blunt',J,true);}finally{this._woundCtx=outer||null;}
   return;
  }
 }
 return baseWoundMan.apply(this,arguments);
};
Object.assign(WM,{owner:'Harness 6.8 (H2)'});
})(typeof globalThis!=='undefined'?globalThis:this);
