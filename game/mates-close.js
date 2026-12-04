/* GENERATED from src/mates-close.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Mates 6.9, part 1 — CLOSE: a mate down and a mate at grips (design: SQUAD.md §2.11 and §2.12; the causes are measured in
   DIAG-close.md).

   THE CASUALTY'S TWO GATES (S.mateCareModel, parts 'route' and 'errand'). "Nobody crosses open ground in view of an enemy
   for a man who is not bleeding out" is written twice: when a man sets off (medical.js findCasualty) and on every think of
   his way there (ai-soldier.js errand), and both read it as anybody at all in his sight, at any range, whatever lay between.
   In the trench a man 3.6 m along the fire step from a mate bleeding just under the bleed-out line did not go to him,
   because thirteen of the enemy were in view 116 m off across no man's land with the parapet between them and both men
   (DIAG-close moment 4); round bleeding men in gunfights the gate was 27% of their mates' idle time. Now both gates ask one
   belief, P.mateWayClear: is there anybody he sees who could hurt him on the way there, inside the reach he believes that
   man's weapon has, with a line onto the casualty where he lies (a lying man's height), or onto the middle of the way or
   the place he goes from (a crouching man's)? In the Hold, where the enemy has only his hands, one of them within a few metres of the casualty or of
   the way. The gate cut only where the man sets off would send him and turn him back on his next think.

   THE HOLD'S CARE (S.mateCareModel, part 'hold'). The Hold is built on the duel yard and inherits its forced ATTACK, and a man
   under a forced order skips casualty care (medical.js), so for 94-99% of his time a man of the band could not go to a mate
   down beside him: five stood 3-8 m from one bleeding at twice the bleed-out line for 48 s, until the band fell (moment 3).
   A band holds; it does not attack. For casualty care alone his order is not forced; nothing else he does reads a changed
   order (the reflex, the rushes, the peeks and the heart's freeze go on reading it as it is). And the Hold's station, which
   is asked before the errand in his think, took his way to the casualty off him between one care check and the next: a man
   of the band on his way to a mate down, with nothing at grips with him, is handed on to his errand. A man whose hands are
   on a mate lets go and fights when one of them comes into his reach or takes hold of him.

   THE STEP IN (S.mateGripsModel, part 'step'). A man of the band "fighting where he stands" stood with the nearest of them
   up to 0.6 m outside his own reach, and the contact engine strikes only inside it: in the churchyard two men stood 1.51 and
   1.66 m from the walker holding their mate, a bayonet and a machete, for sixteen seconds without a blow (moment 1). Now he
   closes the measure with a pace of melee-men.js's footwork, to most of his reach, when it is not already coming onto him;
   a frightened untrained man keeps his distance (his close-combat skill against his fear).

   THE QUIET KILL YIELDS (S.mateGripsModel, part 'quiet'). A man walking up quietly on one of the dead (melee-mind.js's quiet
   rung) stayed on it while another had his mate in its hands, and at the trigger the minds started a quiet attempt again
   every half second (moment 2: a section on one walker 30 m off on the word "knives", while another held their mate 5 m
   away). Now, with a mate within 18 m held by one of them, a quiet attempt on anything but the one holding him ends, in the
   think and at the trigger, and none starts while the mate is held: the help rung, next in order, has him, or his rifle.
   How soon he turns from his own after the grab is his close-combat skill.

   With S.matesSwitches off every wrapper and hook here answers as before and computes nothing. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const DM=CinderDMath;

const CARE=S.mateCareModel={on:true,route:true,errand:true,hold:true,
 stats:{route:0,routeOpen:0,errand:0,errandOpen:0,forcedLifted:0,handed:0,letGo:0}};
const GRIPS=S.mateGripsModel={on:true,step:true,quiet:true,help:true,stats:{step:0,wait:0,quiet:0,quietTrigger:0,go:0,station:0,flank:0,struck:0}};
{const L=S.matesSwitches||(S.matesSwitches=[]);for(const n of ['mateCareModel','mateGripsModel'])if(!L.includes(n))L.push(n);}
const part=(M     ,p     )=>M.on===true&&M[p]!==false;

const MM=S.mateModel||(S.mateModel={});
const N=MM.close=Object.assign(MM.close||{},{
 /* m an enemy's weapon is believed to reach (EST, after AI2 §6.1): what a soldier is taught to fear from each */
 reach:{MG:600,MARKSMAN:600,SNIPER:600,AT:200,PISTOL:50,vehicle:600,def:300},
 near:4,                     // m: one of them this near the casualty or the way is on it (the Hold, the infected)
 low:.35,mid:1.1,            // m above the ground: a lying man's body; a crouching man's head on the way
 eye:{prone:.4,crouch:1.1,stand:1.65},
 cache:.5,                   // s one belief of the way is kept for one casualty
 step:{margin:.6,at:.85,stride:.45,closing:.3},   // m outside his reach hold.js fights where he stands; of his reach he steps to; m a pace; m/s coming on
 quiet:{R:18,lat:[1.2,.3]},  // m: a held mate this near (melee-mind.js's own help radius); s from the grab until he turns, unpractised .. expert (EST)
 /* 7.0.11, a mate held in the Hold (SQUAD.md §2.11, D9): within R m; what each people teaches of coming to a mate at grips
    (the key `mate`: townsfolk as a townsman, militia .4, soldiers as modern infantry, men-at-arms .6, knights .75, from
    the tourney's melee and fighting in company); the band's tie as friends; s to go, unpractised .. expert, and a sight's
    quarter-second; the open side, degrees off the line from the holder to the held man (EST) */
 help:{R:6,k:{townsfolk:.05,militia:.4,soldiers:.65,menatarms:.6,knights:.75},tie:.6,lat:[1.2,.3],sight:.25,side:[100,130,70],at:.85}
});
const inc=(o     ,k     )=>{o[k]=(o[k]||0)+1;};
/* the one pattern for a choice (SQUAD.md §2.3): A·drilled + (1 − A)·naive, the best taken, ties by the order listed */
function pick(A     ,opts     ){let best=null,bv=-Infinity;for(const o of opts){const v=A*o.d+(1-A)*o.n;if(v>bv+1e-12){bv=v;best=o.id;}}return best;}
const ent=(sim     ,id     )=>id==null?null:sim.entity?sim.entity(id):sim.unitById(id);
const up=(v     )=>!!(v&&v.alive&&!v.dead&&!v.incapacitated&&!v.editorRemoved&&!v.lifted);
/* how far a point is from the way between two */
function offWay(p     ,a     ,b     ){const dx=b.x-a.x,dy=b.y-a.y,L2=dx*dx+dy*dy;if(L2<1e-9)return Math.hypot(p.x-a.x,p.y-a.y);
 const k=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/L2,0,1);return Math.hypot(p.x-a.x-dx*k,p.y-a.y-dy*k);}

/* ---- the danger on the way (one belief, both gates) -------------------------------------------------------------------- */
const WAY=new WeakMap();      // man -> {id, t, clear}: kept a moment, so a man on his way asks it twice a second, not every think
const bare=(e     )=>!!(e.noFirearm||e.routine&&e.routine.unarmed||!e.weapon||e.weapon==='NONE'||e.weapon==='UNARMED');
P.mateWayClear=function(u     ,v     ,gate     ){
 if(!u||!v||!part(CARE,gate))return false;
 const now=this.time,c=WAY.get(u);
 if(c&&c.id===v.id&&now-c.t<N.cache){inc(CARE.stats,gate);if(c.clear)inc(CARE.stats,gate+'Open');return c.clear;}
 const g=this.heightAt?(x     ,y     )=>this.heightAt(x,y)||0:()=>0,mid={x:(u.x+v.x)/2,y:(u.y+v.y)/2};
 let clear=true;
 for(const id of u.seen||[]){
  const e=ent(this,id);
  if(!up(e)||e.team===u.team||e.civilian||e.pw||e.surrendered||e.prisoner)continue;
  /* one who fights by hand reaches him only where he is: a few metres of the casualty or of the way. Whether a man has a
     gun is what he can see of him, the gun in his hands (the figure is drawn by the same marks, gl-world.js), not the
     rounds left in it (canShoot read the enemy's own pouches) */
  if(this.hold||e.zombie||!e.vehicle&&bare(e)){
   if(dist(e,v)<=N.near||offWay(e,u,v)<=N.near){clear=false;break;}
   continue;
  }
  const R=e.vehicle?N.reach.vehicle:N.reach[e.weapon]||N.reach.def;
  if(Math.min(dist(e,v),dist(e,mid))>R)continue;
  const src={x:e.x,y:e.y,z:g(e.x,e.y)+(e.vehicle?2:N.eye[e.posture]||1.65)},ig=e.vehicle?e:null;
  /* the way is the casualty where he lies, the middle of it, and the place he goes from, at a crouching man's height.
     Without the last the trench sent men along the fire step under the eyes of the rifles they could see: on the errands
     the belief let out they were hit nearly three times as often a minute as the men at their posts with an enemy in view, nine
     hits in twelve within 1.4 m of where they set off, by a man they had in sight (two seeds, 240 s). */
  if(!this.losBlocked(src,{x:v.x,y:v.y,z:g(v.x,v.y)+N.low},ig,null)||!this.losBlocked(src,{x:mid.x,y:mid.y,z:g(mid.x,mid.y)+N.mid},ig,null)||
   !this.losBlocked(src,{x:u.x,y:u.y,z:g(u.x,u.y)+N.mid},ig,null)){clear=false;break;}
 }
 WAY.set(u,{id:v.id,t:now,clear});
 inc(CARE.stats,gate);if(clear)inc(CARE.stats,gate+'Open');
 return clear;
};

/* ---- the Hold ---------------------------------------------------------------------------------------------------------- */
const holdOn=(sim     )=>!!(sim.hold&&S.holdModel&&S.holdModel.on===true&&S.meleeModel&&S.meleeModel.on===true);
const breaking=(sim     )=>!!(sim.hold&&sim.hold.away&&!sim.hold.away.keep);
const band=(sim     ,u     )=>!!(u&&!u.zombie&&u.team===0&&up(u)&&holdOn(sim));
function reachOf(sim     ,u     ){const k=sim.meleeObjOf?sim.meleeObjOf(u):null,o=k&&S.meleeObjects&&S.meleeObjects[k];
 const tech=!o?'punch':o.phys.point&&(!o.phys.edge||o.kind==='polearm'||o.kind==='knife')?'thrust':'swing',d=sim.meleeDerive?sim.meleeDerive(u,k,tech):null;return d?d.reach:.8;}
/* the nearest of them on the field, as hold.js reads it */
function nearestFoe(sim     ,u     ){let nf=null,nd=Infinity;for(const v of sim.units){if(v.team===u.team||!up(v))continue;const d=Math.hypot(v.x-u.x,v.y-u.y);if(d<nd){nd=d;nf=v;}}return{nf,nd};}
/* coming on at him: moving at a walk or more, and towards him */
function closing(v     ,u     ){const sp=v._speed||0;if(sp<N.step.closing)return false;const a=v._travel!=null?v._travel:v.angle||0,d=dist(u,v)||1;
 return(DM.cos(a)*(u.x-v.x)+DM.sin(a)*(u.y-v.y))/d>.6;}
const heldBy=(sim     ,w     )=>{if(w.melee&&w.melee.grappledBy!=null)return true;if(sim.gripsOn)for(const g of sim.gripsOn(w))if(g.held===w.id&&g.what!=='haul'){const h=ent(sim,g.holder);if(h&&h.team!==w.team)return true;}return false;};

/* 7.0.11: who has hold of a mate (a grip of grapple.js's, or the old exchange's), if one of them does */
function holderOf(sim     ,w     ){
 if(w.melee&&w.melee.grappledBy!=null){const h=ent(sim,w.melee.grappledBy);if(h&&up(h)&&h.team!==w.team)return h;}
 if(sim.gripsOn)for(const g of sim.gripsOn(w))if(g.held===w.id&&g.what!=='haul'){const h=ent(sim,g.holder);if(h&&up(h)&&h.team!==w.team)return h;}
 return null;
}
/* A mate held within six metres (D9): GO to him (drilled, if he is one of the two nearest free men; naive, the band's tie
   by nearness, less his fear) or keep his STATION (drilled, more so when two are already going; naive, as afraid). Going,
   the drilled man takes the holder's open side, so his blow is not across his mate; the naive one comes straight in. At
   the holder he strikes him (the contact engine, melee-contact.js). What he knows of it: his people's `mate` times what
   of his close-combat skill is his under fear. True when this think was his going there. */
P.mateHelpGo=function(u     ,reach     ){
 const H=N.help,now=this.time,people=this.hold&&this.hold.spec&&this.hold.spec.band&&this.hold.spec.band.people||'townsfolk';
 let best=null;
 for(const w of this.units){if(w===u||w.team!==u.team||!up(w))continue;const d=Math.hypot(w.x-u.x,w.y-u.y);if(d>H.R||best&&d>=best.d)continue;
  const h=holderOf(this,w);if(h)best={w,h,d};}
 if(!best){if(u._mcHelp){const G=this._mcGo&&this._mcGo.get(u._mcHelp.w);if(G)G.delete(u.id);}u._mcHelp=null;return false;}
 const {w,h,d}=best;
 const goers=(this._mcGo||(this._mcGo=new Map())).get(w.id)||new Set();this._mcGo.set(w.id,goers);
 let st=u._mcHelp;
 if(!st||st.w!==w.id||st.h!==h.id){
  const a=this.cqcSkillOf?clamp(this.cqcSkillOf(u),0,1):.3,fear=this.meleeFear?clamp(this.meleeFear(u),0,1):0;
  st=u._mcHelp={w:w.id,h:h.id,at:now+H.sight+(H.lat[1]+(H.lat[0]-H.lat[1])*(1-a))*(1+1.5*fear*(1-a)),choice:null,a,fear};
 }
 if(now<st.at)return false;
 if(st.choice==null){
  const A=(H.k[people]??.05)*(st.a+(1-st.a)*(1-st.fear));
  /* the two nearest free men of the band to the held man */
  const free=this.units.filter((v     )=>v!==w&&v.team===u.team&&up(v)&&!holderOf(this,v)).map((v     )=>({v,d:Math.hypot(v.x-w.x,v.y-w.y)})).sort((p     ,q     )=>p.d-q.d).slice(0,2).map((o     )=>o.v);
  const going=[...goers].filter(id=>id!==u.id).length;
  /* the untrained man's way of coming to a mate is the station's own: hold.js closes the band up on the fight (and townsfolk
     sent out of it on their own went past the dead into grips of their own: held and alone three times as long, six seeds).
     What the drill adds is two men sent at once, to the holder's open side. */
  st.choice=pick(A,[{id:'go',d:free.includes(u)?1:.2,n:0},{id:'station',d:going>=2?.9:.5,n:.3+.4*st.fear}]);
  st.flank=true;
  inc(GRIPS.stats,st.choice);if(st.choice==='go'&&st.flank)GRIPS.stats.flank++;
 }
 if(st.choice!=='go'){goers.delete(u.id);return false;}
 goers.add(u.id);
 /* where he goes: the holder's open side at his own reach, or straight at him */
 const want=H.at*reach,th=Math.atan2(w.y-h.y,w.x-h.x);
 let spot=null;
 if(st.flank){
  for(const deg of H.side)for(const sg of [1,-1]){const a=th+sg*deg*Math.PI/180,p={x:h.x+Math.cos(a)*want,y:h.y+Math.sin(a)*want};
   if(this.blocked&&this.blocked(p.x,p.y,.3))continue;if(!spot||Math.hypot(p.x-u.x,p.y-u.y)<Math.hypot(spot.x-u.x,spot.y-u.y))spot=p;}
 }
 /* the naive man's nearest way at him: round the holder from his own side, but never through his mate (straight along his
    own line he came up behind the man held and stood pressed against his back: townsfolk were left alone three times as
    long as before) */
 if(!spot){const ph=Math.atan2(u.y-h.y,u.x-h.x);
  for(const deg of [0,30,-30,60,-60,90,-90,120,-120]){const a=ph+deg*Math.PI/180,p={x:h.x+Math.cos(a)*want,y:h.y+Math.sin(a)*want};
   if(Math.hypot(p.x-w.x,p.y-w.y)<.7||this.blocked&&this.blocked(p.x,p.y,.3))continue;spot=p;break;}}
 if(!spot){const dd=Math.hypot(u.x-h.x,u.y-h.y)||1;spot={x:h.x+(u.x-h.x)/dd*want,y:h.y+(u.y-h.y)/dd*want};}
 u.angle=Math.atan2(h.y-u.y,h.x-u.x);u.posture='stand';
 if(Math.hypot(h.x-u.x,h.y-u.y)<=reach+.2){if(this.meleeEngage){this.meleeEngage(u,h,'help');GRIPS.stats.struck++;}return false;}
 u.path=[{x:spot.x,y:spot.y}];u.goal={x:spot.x,y:spot.y};u.slotPace='run';
 u.intent=(st.flank?'To his mate\'s side: ':'To his mate: ')+(this.ensurePerson?.(w)?.name||'a mate')+' is held';
 return true;
};

/* His think, outermost over hold.js's (which never hands a man of the band on): the hand-off to his care errand, and the step
   in. Every other man, and a band man neither applies to, is the base's as before. */
const baseHands=P.handToHand;
P.handToHand=function(u     ){
 if(!this.hold||!(part(GRIPS,'step')||part(CARE,'hold')||part(GRIPS,'help'))||!band(this,u)||breaking(this))return baseHands.apply(this,arguments);
 const {nf,nd}=nearestFoe(this,u),reach=reachOf(this,u),atGrips=!!nf&&nd<=reach+N.step.margin;
 /* on his way to a mate down, and nothing at grips with him: the errand walks him there. Asked here, not left to aiThink:
    an errand that ended on this think (the way shut, the man taken by another) handed him on to the yard's slot, the
    forced assault the Hold is built on, and he was given a route of 2 to 12 m at them (8 times in 8 battles); his
    station has him instead. */
 if(part(CARE,'hold')&&u.errand&&u.errand.care!=null&&!atGrips){CARE.stats.handed++;if(this.errand(u))return true;return baseHands.apply(this,arguments);}
 /* 7.0.11: a mate held near him, nobody at grips with him */
 if(part(GRIPS,'help')&&!atGrips&&!u.manual&&!u.possessed&&!u._mmStep&&this.mateHelpGo(u,reach))return true;
 if(part(GRIPS,'step')&&atGrips&&nd>reach&&!u._mmStep&&!closing(nf,u)&&!u.manual&&!u.possessed&&this.mmStep&&S.meleeMenModel&&S.meleeMenModel.on===true){
  const A=this.cqcSkillOf?this.cqcSkillOf(u):.3,fear=this.meleeFear?clamp(this.meleeFear(u),0,1):0;
  if(pick(A,[{id:'step',d:1,n:1-fear},{id:'wait',d:0,n:fear}])==='step'){
   const want=N.step.at*reach,k=(nd-want)/(nd||1),dx=(nf.x-u.x)*k,dy=(nf.y-u.y)*k,len=Math.hypot(dx,dy);
   /* a pace timed as melee-men.js times its own: the man who never fought slower than the expert */
   const Tq=S.meleeMenModel.n&&S.meleeMenModel.n.step&&S.meleeMenModel.n.step.Tback||[.36,.26];
   const T=(Tq[0]+(Tq[1]-Tq[0])*A)*Math.max(.6,len/N.step.stride);
   this.mmStep(u,dx,dy,T,'step in');
   u.angle=DM.atan2(nf.y-u.y,nf.x-u.x);GRIPS.stats.step++;
   baseHands.apply(this,arguments);
   u.intent='Stepping in to strike';
   /* The step is his think. hold.js hands a man in a step on to the contact engine, which may answer nothing, and that
      false left him to the yard's forced assault slot as well (once in eight battles). */
   return true;
  }
  GRIPS.stats.wait++;
 }
 return baseHands.apply(this,arguments);
};

/* Casualty care in the Hold: not forced, for this call alone; and a man with his hands on a mate lets go to fight. */
let careFor     =null;
const baseForced=P.forcedMan;
P.forcedMan=function(u     ){if(careFor!==null&&u===careFor)return false;return baseForced.apply(this,arguments);};
const baseCare=P.casualtyCare;
P.casualtyCare=function(u     ){
 if(!part(CARE,'hold')||!this.hold||!band(this,u)||breaking(this))return baseCare.apply(this,arguments);
 if(u.dragging!=null||u.treating!=null&&u.treating!==u.id){
  const {nf,nd}=nearestFoe(this,u);
  if(heldBy(this,u)||nf&&nd<=reachOf(this,u)){
   if(u.dragging!=null&&this.dropCasualty)this.dropCasualty(u,'One of them on him: he lets go to fight');
   else{u.treating=null;u.treatWound=null;}
   CARE.stats.letGo++;
   return false;
  }
 }
 if(baseForced.call(this,u))CARE.stats.forcedLifted++;
 careFor=u;
 try{return baseCare.apply(this,arguments);}finally{careFor=null;}
};

/* ---- the quiet kill yields ------------------------------------------------------------------------------------------- */
/* Who of ours is held by one of the dead, once a moment: [{w, hs (those holding him), t0 (the grab)}]. Read here, not from
   the minds' own list, so that nothing in this file fills their cache before they ask it. */
const HELD=new WeakMap();
function heldNow(sim     ){
 const c=HELD.get(sim);if(c&&c.t===sim.time)return c.list;
 const list=[];
 for(const w of sim.units){
  if(!up(w)||w.zombie)continue;
  let hs     =null,t0=Infinity;
  if(sim.gripsOn)for(const g of sim.gripsOn(w)){if(g.held!==w.id||g.what==='haul')continue;const h=ent(sim,g.holder);
   if(!h||!h.zombie||!up(h))continue;(hs||(hs=[])).push(h);if(g.since<t0)t0=g.since;}
  /* the old exchange's hold keeps no time: as long held as can be */
  if(w.melee&&w.melee.grappledBy!=null){const h=ent(sim,w.melee.grappledBy);if(h&&h.zombie&&up(h)){(hs||(hs=[])).push(h);t0=-Infinity;}}
  if(hs)list.push({w,hs,t0});
 }
 HELD.set(sim,{t:sim.time,list});
 return list;
}
/* The nearest mate held within 18 m of him (by the holder, as the help rung looks), once he has had time to take it in. */
function heldMate(sim     ,u     ){
 const L=heldNow(sim);if(!L.length)return null;
 let best=null,bd=N.quiet.R;
 for(const r of L){if(r.w===u||r.w.team!==u.team)continue;for(const h of r.hs){const d=dist(u,h);if(d<bd){bd=d;best=r;}}}
 if(!best)return null;
 const A=sim.cqcSkillOf?sim.cqcSkillOf(u):.3,lat=N.quiet.lat[0]+(N.quiet.lat[1]-N.quiet.lat[0])*A;
 return sim.time-best.t0>=lat?best:null;
}
/* In the think: the quiet rung re-registered in its place (the registry replaces in place, so the order of the rungs stands). */
const quiet0=S.meleeRungs&&S.meleeRungs.get?S.meleeRungs.get('quiet'):null;
if(quiet0){
 const quietYields=function(u     ,ctx     ){
  const I=u&&u.meleeIntent;
  if(I&&I.kind==='quiet'&&part(GRIPS,'quiet')&&ctx&&ctx.sim){
   const m=heldMate(ctx.sim,u);
   if(m&&!m.hs.some((h     )=>h.id===I.on)){u.meleeIntent=null;GRIPS.stats.quiet++;return false;}
  }
  return quiet0(u,ctx);
 };
 quietYields.think=quiet0.think;
 S.meleeRungs.register('quiet',quietYields);
}
/* At the trigger, outermost of the shoot wrappers: melee-mind.js's own asks its quiet rung directly and starts a new attempt
   every half second, so the guard is here too. At the one holding his mate the minds' own answer stands. */
const baseShoot=P.shoot;
P.shoot=function(u     ,target     ){
 if(!part(GRIPS,'quiet')||!u||!target||!target.zombie||u.zombie||u.vehicle||u.mountShooter||u.burstRemaining>0)return baseShoot.apply(this,arguments);
 const m=heldMate(this,u);
 if(m&&!m.hs.includes(target)){
  const I=u.meleeIntent;
  if(I&&I.kind==='quiet'&&!m.hs.some((h     )=>h.id===I.on)){u.meleeIntent=null;GRIPS.stats.quietTrigger++;}
  if(!(u._mqAt>this.time+.5))u._mqAt=this.time+.5;
 }
 return baseShoot.apply(this,arguments);
};
})();
