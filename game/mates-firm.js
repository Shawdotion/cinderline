/* GENERATED from src/mates-firm.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Mates 7.0.8, part 2 begun — GO FIRM (design: SQUAD.md §2.2 and §2.7; the cause measured in DIAG-fire.md).

   The largest cause of a man fighting alone with his mates round him: their fire stops whenever their feet move. In
   101,000 engaged man-seconds over 38 battles on 6.7.5, 49% of the time a man fought alone it was because the mates who
   could have helped were walking: reserves past the fight, men going to re-laid positions, the bound's movers. A soldier
   taught the drill for contact stops when a mate is in a fight he can see, gets down where he has a line, and fires:
   "return fire, take cover, locate". A recruit who never drilled it walks on, or, frightened, drops flat and does nothing.

   WHAT HE KNOWS OF THE FIGHT, never more than his own senses give him: the enemy in his own sight inside his weapon's
   reach; where he saw one go down in the last ten seconds; or a mate of his section firing within 60 m, seen (in front
   of him) or heard (within 25 m), which gives him the direction the mate fires in and nothing of the range. The fight
   is live while the mate fired or was fired on in the last four seconds.

   WHAT HE DOES, by what he was taught of the contact drill and how much of it is his under fear (one arithmetic with
   CQB2's, cqb-know.js: A = k·(a + (1 − a)·(1 − s)); k by his force (SQUAD.md §2.2: a townsman nothing, police .45,
   infantry of 1944 .55, modern infantry .75, SWAT .85, operators .95), grown from the depot's share to the unit's with
   his years, taken by his wits and his fieldcraft; a from repetitions by the power law; s his fear now):
     FIRM     drilled 1.0, naive 0.2 + 0.2·(1 − s): the best place within four metres with cover and a view of it, or where
              he is, in a fire position, firing on what he sees or where he saw it last;
     WALK ON  drilled 0.2, naive 0.7·(1 − s);
     FLAT     drilled 0.1, naive 0.9·s: down where he is, not firing.
   He takes the best of A·drilled + (1 − A)·naive; nothing is drawn. It takes him a moment: 0.6 s drilled to 3 s naive,
   longer the more afraid the undrilled part of him is. He stays firm while the fight is live, up to twenty seconds,
   then his slot has him again unless the fight goes on (mates-fire.js's arbiter keeps the place against the slot the
   section drill rewrites every second).

   NOT FOR a man in an assault, clearing a building, on an errand, carrying, treating, pinned, forced, played, or a mover
   in a bound (the bound is fire and movement working: the other team covers), unless he was fired on himself in the
   last two seconds.

   S.mateFirmModel.on is the switch; off, every wrapper hands straight to the code before and computes nothing. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype,DM=CinderDMath;
const FM=S.mateFirmModel={on:true,stats:{noticed:0,firm:0,walk:0,flat:0,ended:{}}};
{const L=S.matesSwitches||(S.matesSwitches=[]);if(!L.includes('mateFirmModel'))L.push('mateFirmModel');}
const MM=S.mateModel||(S.mateModel={});
const C=MM.firm=Object.assign(MM.firm||{},{
 /* what each force teaches of the contact drill after a year in a unit (SQUAD.md §2.2; EST, anchors there) */
 k:{civ:0,civGun:.1,police:.45,swat:.85,inf1944:.55,infCold:.6,infModern:.75,sof:.95,militia:.5},
 school:.8,tauYears:.5,           // the depot's share of it, and the years to the unit's
 /* repetitions: the depot, a year in service, a year of real fighting (at quality .7) */
 N:{civ:[0,0,0],civGun:[0,0,0],police:[20,10,0],swat:[200,300,0],inf1944:[40,30,150],infCold:[50,35,100],infModern:[60,40,100],sof:[2000,800,0],militia:[0,0,200]},
 hourReps:40,                     // an hour under fire, in repetitions of a man's drill
 near:60,heard:25,eye:1.05,       // m a mate's fire is noticed within; m it is heard from anywhere; rad of the near field
 live:4,mem:10,                   // s a fight stays live after the last round either way; s his own sight of one is a place
 tau:[3,.6],                      // s to act on it: naive, drilled
 cover:4,until:20,flat:[5,10],    // m he looks for a better place; s firm at most; s flat, steady to frightened
 wait:5                           // s before a man who walked on asks himself again
});
const on=()=>FM.on===true;
const inc=(o     ,k     )=>{o[k]=(o[k]||0)+1;};
function h01(...a       ){let h=2166136261;for(const v of a){h^=(v|0)+0x9e3779b9;h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;}return(h>>>0)/4294967296;}
function pick(A     ,opts     ){let best=null,bv=-Infinity;for(const o of opts){const v=A*o.d+(1-A)*o.n;if(v>bv+1e-12){bv=v;best=o.id;}}return best;}

/* ---- the contact drill in him: CQB2's arithmetic, the one key ------------------------------------------------------- */
/* One arithmetic for every key of the mates record (SQUAD.md §2.2): k by what his force teaches, grown from the depot's
   share to the unit's with his years and taken by his wits, drive and the skill nearest the key beyond what his months
   would give; a from repetitions by the power law. MM.keys[key] = {k, school (a number, or by force), tauYears, N, skill,
   salt}. Cached on the man, a key at a time. */
P.mateKeyRec=function(u     ,key     ){
 const cache=u._mkRec||(u._mkRec={});
 if(cache[key]!==undefined)return cache[key];
 const K=MM.keys&&MM.keys[key];if(!K)return cache[key]=null;
 const f=this.cqbForceOf?this.cqbForceOf(u):null;
 if(!f)return cache[key]=null;
 const rec=this.cqbOf?this.cqbOf(u):null;
 let force=f.base||f.force;
 if(rec&&rec.arch&&/sof|operator/i.test(rec.arch))force='sof';
 if(f.faction==='militia'&&force==='infModern')force='militia';
 const kUnit=K.k[force]??0,years=Math.max(0,f.years||0);
 const school=typeof K.school==='number'?K.school:(K.school[force]??K.school.def);
 let k0=kUnit*(school+(1-school)*(1-DM.exp(-years/K.tauYears)));
 const p=this.ensurePerson?this.ensurePerson(u):null;
 /* how it took with him: his wits and drive, and the skill nearest the key beyond what his months would give (the
    residual, so his service is not counted twice), on the log-odds */
 const t=this.talentOf?this.talentOf(u):null,absorb=t?clamp(1+.9*(t.attr.wits-.5)+.55*(t.attr.drive-.5),.55,1.3):1;
 const sk=p&&p.skills&&p.skills[K.skill]!=null?p.skills[K.skill]:null,months=p&&p.serviceMonths!=null?p.serviceMonths:12;
 const resid=sk!=null?sk-(.3+months/130):0;
 let k=0;
 if(k0>0){const kc=clamp(k0,.01,.995);k=clamp(1/(1+DM.exp(-(DM.ln(kc/(1-kc))+1.6*(absorb-1)+2*resid+(h01(u.id,K.salt,this.seed|0)-.5)*.6))),0,.99);}
 const n=K.N[force]||[0,0,0],real=(f.realYears||0)+(p&&p.combatSeconds?p.combatSeconds/3600*C.hourReps/Math.max(1,n[2]||100):0);
 const N=k>0?n[0]+years*n[1]+real*(n[2]||0)*.7:0;
 const KM=S.cqbKnowModel||{N0:50,alpha:.5};
 const a=1-Math.pow(1+N/(KM.N0||50),-(KM.alpha||.5));
 return cache[key]={force,k,a,N:Math.round(N)};
};
/* A key's A now, and its latency (SQUAD.md §2.2: fear takes the part he knows and has not drilled). */
P.mateKeyA=function(u     ,key     ){
 const r=this.mateKeyRec(u,key);if(!r)return 0;
 const s=this.cqbStress?this.cqbStress(u):clamp(u.suppression||0,0,1);
 return r.k*(r.a+(1-r.a)*(1-s));
};
P.mateKeyTau=function(u     ,key     ,tau     ){
 const r=this.mateKeyRec(u,key),a=r?r.a:0,s=this.cqbStress?this.cqbStress(u):0;
 return (tau[1]+(tau[0]-tau[1])*(1-a))*(1+1.5*s*(1-a));
};
MM.keys=MM.keys||{};
MM.keys.contact={k:C.k,school:C.school,tauYears:C.tauYears,N:C.N,skill:'fieldcraft',salt:0x7c1};
P.mateContactRec=function(u     ){return this.mateKeyRec(u,'contact');};
/* What of it he can use now (SQUAD.md §2.2): fear takes the part he knows and has not drilled. */
P.mateContactA=function(u     ){
 const r=this.mateContactRec(u);if(!r)return 0;
 const s=this.cqbStress?this.cqbStress(u):clamp(u.suppression||0,0,1);
 return r.k*(r.a+(1-r.a)*(1-s));
};
P.mateContactTau=function(u     ){
 const r=this.mateContactRec(u),a=r?r.a:0,s=this.cqbStress?this.cqbStress(u):0;
 return (C.tau[1]+(C.tau[0]-C.tau[1])*(1-a))*(1+1.5*s*(1-a));
};

/* ---- what he knows of a mate's fight (belief, never truth) ---------------------------------------------------------- */
/* the last round each man fired, and at where */
const baseShoot=P.shoot;
P.shoot=function(u     ,target     ){
 const before=this.stats&&this.stats.shots;
 const r=baseShoot.apply(this,arguments);
 if(on()&&u&&target&&this.stats&&this.stats.shots!==before)u._mfShot={t:this.time,x:target.x,y:target.y};
 return r;
};
const live=(sim     ,v     )=>v&&((v._mfShot&&sim.time-v._mfShot.t<C.live)||(v.shotAtAt!=null&&sim.time-v.shotAtAt<C.live));
P.mateFight=function(u     ){
 const reach=this.weaponSpec?this.weaponSpec(u,'range').range:200;
 /* his own eyes */
 for(const id of u.seen||[]){const e=this.entity?this.entity(id):null;
  if(e&&e.alive&&!e.incapacitated&&e.team!==u.team&&!e.zombie&&!e.civilian&&dist(u,e)<=reach)return{x:e.x,y:e.y,src:'seen',known:true};}
 /* where he saw one go down. Only one his eyes would have taken above: a memory is of whatever he saw last, and in an
    outbreak that is an infected. FIRST NIGHT's lone man (seed 1, early) remembered one 114 m off, refreshed as he saw
    it, and went firm on it for twenty seconds at a time from 200 s to 515 s, 18 m of his way in five minutes (decided
    2026-12-06; infected are the horde's to answer, horde.ts) */
 const m=u.memory,me=m&&m.id!=null&&this.entity?this.entity(m.id):null;
 if(m&&m.source==='sight'&&this.time-m.time<C.mem&&dist(u,m)<=reach&&!(me&&(me.zombie||me.civilian||me.team===u.team)))return{x:m.x,y:m.y,src:'memory',known:true};
 /* where a mate's call told him (mates-word.js): a position he can fire on if the words put it within fifteen metres */
 const tk=u.mk&&u.mk.told;
 if(tk&&!tk.there&&this.time-tk.t<10&&dist(u,tk)<=reach)return{x:tk.x,y:tk.y,src:'told',known:tk.err<=15,told:true};
 /* a mate of his section firing near him: seen in front of him, or heard close; the direction, not the range */
 const face=u.facing??u.angle??0;
 /* his own section only: a man knows his mates (and a scan of the whole battle for every walking man was most of a
    step in a battle of seven hundred) */
 const mates=this.sectionMembers?this.sectionMembers(u.squad):this.units;
 for(const v of mates){
  if(v===u||v.squad!==u.squad||!v.alive||v.incapacitated||!v._mfShot||this.time-v._mfShot.t>1.5)continue;
  const d=dist(u,v);if(d>C.near)continue;
  let off=DM.atan2(v.y-u.y,v.x-u.x)-face;off=DM.atan2(DM.sin(off),DM.cos(off));
  if(d>C.heard&&Math.abs(off)>C.eye)continue;
  const b=DM.atan2(v._mfShot.y-v.y,v._mfShot.x-v.x)+(h01(u.id,v.id,Math.floor(this.time))-.5)*2*(3+d/10)*Math.PI/180;
  const r=Math.min(reach,Math.max(60,dist(v,v._mfShot)));
  return{x:v.x+DM.cos(b)*r,y:v.y+DM.sin(b)*r,src:'mate',mate:v.id,known:false};
 }
 return null;
};

/* ---- going firm ------------------------------------------------------------------------------------------------------ */
function eligible(sim     ,u     ){
 const s=u.slot;if(!s||!u.alive||u.incapacitated||u.firm||u.zombie||u.vehicle||u.civilian)return false;
 if(u.manual||u.possessed||u.pinned||u.errand||u.treating!=null||u.dragging!=null||u.buildSite||u.carrying)return false;
 if(sim.forcedMan&&sim.forcedMan(u))return false;
 if(typeof s.task==='string'&&/^cqc|^cqb/.test(s.task))return false;
 const sec=sim.sectionAI&&sim.sectionAI[u.squad];
 if(sec&&(sec.phase==='assault'||sec.cqc&&!sec.cqc.done||sec.drill==='WITHDRAW'||sec.drill==='ASSAULT'))return false;
 /* walking: going somewhere his slot is, not there */
 const walking=s.posture==='move'||dist(u,s)>1.1&&u.path&&u.path.length;
 if(!walking)return false;
 /* a mover in a bound keeps moving while the other team covers, unless he is fired on himself */
 /* (Bound 7.347) in a section's own bound as well as the player's: the section drill marks its movers' slots (ai-section.ts
    boundSlots). Only the player's (u.boundElement, ai-orders.ts) was read, so a section bounding under the enemy's eyes had
    its movers go firm at the first cover they passed: in the standard battle (seeds 1 to 4, 180 s) they were firm for 16 to
    24% of the seconds they were meant to be moving (now 0.6 to 4.6%), and in the gauntlet a runner sent to the next cover
    stopped behind the start wall and fought from it for the rest of the round while his bound waited on him. */
 if((u.boundElement!=null||s.bound)&&!(u.shotAtAt!=null&&sim.time-u.shotAtAt<2))return false;
 return true;
}
const baseExec=P.executeSlot;
P.executeSlot=function(u     ){
 if(!on()||!u||u.team==null)return baseExec.apply(this,arguments);
 if(!eligible(this,u)){u._mfAt=null;return baseExec.apply(this,arguments);}
 if(u._mfNo!=null&&this.time<u._mfNo)return baseExec.apply(this,arguments);
 const F=this.mateFight(u);
 if(!F||!(F.known||F.told||live(this,this.entity?this.entity(F.mate):null))){u._mfAt=null;return baseExec.apply(this,arguments);}
 /* it takes him a moment to take it in */
 if(u._mfAt==null){u._mfAt=this.time+this.mateContactTau(u);FM.stats.noticed++;return baseExec.apply(this,arguments);}
 if(this.time<u._mfAt)return baseExec.apply(this,arguments);
 u._mfAt=null;
 const A=this.mateContactA(u),s=this.cqbStress?this.cqbStress(u):clamp(u.suppression||0,0,1);
 const choice=pick(A,[{id:'firm',d:1,n:.2+.2*(1-s)},{id:'walk',d:.2,n:.7*(1-s)},{id:'flat',d:.1,n:.9*s}]);
 inc(FM.stats,choice);
 const from={x:u.slot.x,y:u.slot.y},at={x:F.x,y:F.y};
 if(choice==='walk'){u._mfNo=this.time+C.wait;return baseExec.apply(this,arguments);}
 if(choice==='flat'){
  const T=C.flat[0]+(C.flat[1]-C.flat[0])*s;
  u.firm={kind:'flat',x:u.x,y:u.y,t0:this.time,until:this.time+T,from,why:'Flat on the ground: they are firing',posture:'prone',fire:{mode:'hold'},face:at,on:null};
  u.slotMoved=true;return baseExec.apply(this,arguments);
 }
 /* firm: the best place near him with cover and a view of it, else where he is */
 let p=null;
 if(this.findCover){const c=this.findCover(u,at,u,{radius:C.cover,fire:true});if(c&&dist(c,u)<=C.cover+.5)p={x:c.x,y:c.y};}
 if(!p)p={x:u.x,y:u.y};
 const say=F.src==='mate'?'Going firm: '+((this.ensurePerson?.(this.entity(F.mate))?.name)||'a mate')+' is in a fight':'Going firm: contact';
 u.firm={kind:'firm',x:p.x,y:p.y,t0:this.time,until:this.time+C.until,from,why:say,posture:'fire',
  fire:F.known&&(F.src==='memory'||F.src==='told')?{mode:'area',at}:{mode:'free'},face:at,on:F.mate??null,fight:F};
 u.slotMoved=true;
 return baseExec.apply(this,arguments);
};
/* A firm he took for a fight that is over is over: nothing seen of it, nobody of his firing or fired on, for four
   seconds (mates-fire.js's arbiter ends it on its own clock otherwise). */
const baseThink=P.thinkUnit;
P.thinkUnit=function(u     ){
 const r=baseThink.apply(this,arguments);
 if(on()&&u&&u.firm&&(u.firm.kind==='firm'||u.firm.kind==='flat')&&this.time-u.firm.t0>2){
  const F=this.mateFight(u),mate=F&&F.mate!=null?this.entity?.(F.mate):null;
  const going=F&&(F.known||live(this,mate))||live(this,u);
  if(!going&&this.mateFirmEnd){inc(FM.stats.ended,'fight over');this.mateFirmEnd(u,'fight over');}
 }
 return r;
};
})();
