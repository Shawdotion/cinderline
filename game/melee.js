/* GENERATED from src/melee.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hand-to-hand.

   Close combat here is a contest, not a damage number. Two men at arm's length exchange
   attempts; each attempt is resolved against what the other man is doing, what he is holding,
   how tired he is and whether he is already on the ground. The exchange is fast — an attempt
   about every second — and it is decisive, because a knife into a neck is an arterial wound
   in a medical model that already knows what that means.

   What makes it brutal rather than abstract:

   - Reach decides who gets the first attempt. A rifle with a bayonet is a spear; a knife is
     not, and a man with a knife against a bayonet has to close through one free attack.
   - Stamina runs out in seconds, not minutes. Struggling is the most expensive thing a body
     can do, and the man who is still swinging after twenty seconds wins because the other one
     cannot lift his arms.
   - Being taken to the ground is usually the end. A man on his back with somebody on top of
     him can be held there, and a second attacker arriving while he is held is fatal.
   - Edged weapons cut vessels. Blunt ones break things and put people out without much blood.
     They are different kinds of dangerous, and the medical model tells them apart.

   Nothing here is a claim about real unarmed combat, real edged-weapon lethality or real
   fighting technique. The numbers are chosen so the outcomes are quick, ugly and decided by
   position, reach and exhaustion, which is the part that is true. */
(function(root){
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const setup=P.setup,step=P.step,incap=P.incapacitate;
S.speedUpkeep=S.speedUpkeep||{on:true};

/* reach: metres. speed: attempts per second. force: how hard a landed blow is.
   edge: how much of the damage is cutting rather than crushing — it decides bleeding.
   stagger: how much a landed blow disrupts the other man's next attempt. */
const ARMS     ={
 bayonet :{label:'Bayonet',reach:1.55,speed:.75,force:1.25,edge:.85,stagger:.45,tire:.075,
  regions:{chest:.38,abdomen:.28,arms:.16,legs:.12,brain:.06}},
 butt    :{label:'Rifle butt',reach:1.1,speed:.85,force:1.1,edge:.05,stagger:.75,tire:.08,
  regions:{brain:.3,chest:.3,arms:.25,abdomen:.15}},
 knife   :{label:'Knife',reach:.75,speed:1.35,force:.8,edge:1,stagger:.25,tire:.055,
  regions:{chest:.3,abdomen:.26,arms:.24,brain:.2}},
 spade   :{label:'Entrenching tool',reach:.95,speed:.9,force:1.35,edge:.55,stagger:.6,tire:.09,
  regions:{brain:.34,arms:.26,chest:.24,abdomen:.16}},
 hands   :{label:'Bare hands',reach:.65,speed:1.5,force:.45,edge:0,stagger:.4,tire:.065,
  regions:{brain:.42,chest:.3,abdomen:.18,arms:.1}},
 pistolwhip:{label:'Pistol',reach:.7,speed:1.1,force:.6,edge:.05,stagger:.5,tire:.06,
  regions:{brain:.45,arms:.3,chest:.25}},
 /* The infected do not fight; they get hold of you and they bite. The grapple is the point. */
 bite    :{label:'Bite',reach:.7,speed:1.1,force:.7,edge:.9,stagger:.3,tire:.02,grapple:.45,
  regions:{arms:.4,chest:.24,brain:.18,abdomen:.18}},
 claw    :{label:'Hands and teeth',reach:.8,speed:1.25,force:.55,edge:.6,stagger:.35,tire:.02,grapple:.6,
  regions:{arms:.44,chest:.26,brain:.16,abdomen:.14}},
 maul    :{label:'Overwhelming weight',reach:.95,speed:.7,force:1.5,edge:.4,stagger:.9,tire:.03,grapple:.8,
  regions:{chest:.36,brain:.26,abdomen:.22,arms:.16}}
};
S.meleeArms=ARMS;

/* What a man has in his hands right now. A rifle is a bayonet if he is not out of the fight,
   a pistol is something to hit with, and an empty-handed man has his hands. */
P.meleeWeapon=function(u     ){
 if(!u)return ARMS.hands;
 if(u.zombie)return ARMS[u.zombie==='brute'?'maul':u.zombie==='runner'?'claw':'bite'];
 if(u.meleeArm&&ARMS[u.meleeArm])return ARMS[u.meleeArm];
 /* Kit 6.7.3 (kit.js): a knife or a spade is his once his hands have taken it out; an engineer's spade is on his pack
    until then. */
 const K=S.kitModel&&S.kitModel.on===true?u.kit:null;
 if(K&&K.hand&&ARMS[K.hand])return ARMS[K.hand];
 if(u.weapon==='ENGINEER'&&!K)return ARMS.spade;
 if(u.weapon==='PISTOL'||u.activeSlot==='secondary')return ARMS.pistolwhip;
 if(u.weapon==='AT'||u.weapon==='BREACHER')return ARMS.butt;
 /* (Fixes 6.7.6, kit.js S.bayonetModel: a bayonet he fixed because his rounds were nearly gone is what he fights with) */
 if(u.rounds<=0&&!(u.magazines||[]).some((m     )=>m.rounds>0))return u.bayonetFixed&&S.bayonetModel&&S.bayonetModel.on===true?ARMS.bayonet:ARMS.butt;
 return ARMS.bayonet;
};

P.initMelee=function(u     ){
 if(!u||u.melee)return;
 u.melee={with:null,nextAt:0,stamina:1,grappledBy:null,grappling:null,down:false,lastHit:0};
};

/* Technique: what the man brings to it beyond the weapon. Training and composure, less
   whatever his body has already lost. */
P.meleeSkill=function(u     ){
 if(u.zombie)return .35;
 const p=this.ensurePerson?this.ensurePerson(u):null;
 const skill=p&&p.skills?(p.skills.handling*.5+p.skills.composure*.3+p.skills.fieldcraft*.2):(p?p.training:.5);
 const hurt=u.vitals?clamp(1-(u.vitals.arms||0)*.5-(u.vitals.shock||0)*.4,.25,1):1;
 return clamp(skill*hurt,.1,.95);
};

/* One attempt. Returns what happened, which the callers log and the tests read. */
P.meleeAttack=function(attacker     ,defender     ){
 if(!attacker||!defender||!attacker.alive||defender.dead)return null;
 this.initMelee(attacker);this.initMelee(defender);
 const arm=this.meleeWeapon(attacker),guard=this.meleeWeapon(defender);
 const a=attacker.melee,d=defender.melee;

 // Exhaustion. This is the clock the whole fight runs on.
 a.stamina=clamp(a.stamina-arm.tire*(1+(attacker.fatigue||0)),0,1);
 attacker.fatigue=clamp((attacker.fatigue||0)+arm.tire*.7,0,1);

 const attack=this.meleeSkill(attacker)*(.45+a.stamina*.55)*(a.down?.45:1)*(1-(attacker.suppression||0)*.25);
 const defend=defender.alive&&!defender.incapacitated
  ?this.meleeSkill(defender)*(.45+d.stamina*.55)*(d.down?.4:1)*(d.grappledBy!=null?.5:1)
  :0;
 /* Reach only matters on the way in. A man with the longer weapon gets a free attempt as the
    other closes, and after that the advantage is much smaller. */
 const reach=clamp(.5+(arm.reach-guard.reach)*.35,.25,.85);
 /* Defence is weighted above attack: between two men who know what they are doing, most
    attempts come to nothing, and the fight is decided by who tires or slips first. */
 const roll=attack*reach+this.random()*.55-defend*.8;

 const result     ={attacker:attacker.id,defender:defender.id,arm:arm.label,outcome:'parried'};
 if(roll<=.12){
  result.outcome=defend>attack?'countered':'parried';
  if(result.outcome==='countered'&&defender.alive)d.nextAt=this.time-.01;   // he gets the next one
  return result;
 }
 // Landed. Where, and how hard.
 const regions     =Object.entries(arm.regions);
 let pick=this.random(),region=regions[0][0];
 for(const [name,weight] of regions){if(pick<weight){region=name;break;}pick-=weight;}
 /* How well it landed. A blow that barely got through is a gash, not a killing thrust; the
    margin over the parry threshold is what separates them. */
 const power=arm.force*(.55+a.stamina*.45)*clamp(.45+(roll-.12)*1.5,.3,1.6)*(d.down?1.35:1);
 /* Severity is on the same scale the projectile model uses, where about 1.0 is a serious
    wound and 2.0 is not survivable. A bayonet into a chest is in that band; a punch is not. */
 const severity=clamp(power*(.32+arm.edge*.5)*(region==='brain'?1.35:1),.05,1.9);
 this.addWound(defender,region,severity,arm.edge>.5?'blade':'blunt',0,attacker.id);
 defender.suppression=clamp((defender.suppression||0)+arm.stagger*.5,0,1);
 defender.reactionUntil=Math.max(defender.reactionUntil||0,this.time+.25+arm.stagger*.5);
 d.nextAt=Math.max(d.nextAt,this.time+arm.stagger*.9);
 d.stamina=clamp(d.stamina-arm.stagger*.12,0,1);
 result.outcome='hit';result.region=region;result.severity=severity;

 // A heavy blow puts a man down, and being down is most of the way to being finished.
 if(!d.down&&power*arm.stagger>.55&&this.random()<arm.stagger*.6){
  d.down=true;defender.posture='prone';result.outcome='knocked down';
 }
 // Some attackers hold on rather than let go, which is what makes a crowd lethal.
 if(arm.grapple&&d.grappledBy==null&&this.random()<arm.grapple){
  d.grappledBy=attacker.id;a.grappling=defender.id;
  result.outcome='grappled';
 }
 a.nextAt=this.time+1/arm.speed;
 a.with=defender.id;
 return result;
};

/* Breaking a grapple: strength against strength, and it costs both of them. A man held by two
   is not getting up. */
P.breakGrapple=function(u     ){
 this.initMelee(u);
 const holder=this.entity(u.melee.grappledBy);
 if(!holder||!holder.alive){u.melee.grappledBy=null;return true;}
 let holders=this.units.filter((v     )=>v.alive&&v.melee&&v.melee.grappling===u.id).length;
 /* Stage 2: the infected holding him are rows of the store (z-store.js), not units. */
 if(this.Z&&this.Z.open)this.forInfectedNear(u.x,u.y,2.5,(v     )=>{if(v.alive&&v.melee&&v.melee.grappling===u.id)holders++;});
 holders=holders||1;
 const mine=this.meleeSkill(u)*(.4+u.melee.stamina*.6);
 /* A second pair of hands is not twice the problem, it is several times it: the first one can
    be levered off, and the second one arrives while both of his arms are busy with the first.
    A linear count made being held by two men only slightly harder than being held by one,
    which is the opposite of what makes a crowd dangerous. */
 const theirs=this.meleeSkill(holder)*(.4+holder.melee.stamina*.6)*Math.pow(holders,1.8);
 u.melee.stamina=clamp(u.melee.stamina-.12,0,1);
 if(mine*(.55+this.random()*.9)<theirs)return false;
 u.melee.grappledBy=null;holder.melee.grappling=null;
 u.melee.nextAt=this.time+.4;
 return true;
};

/* Is this man in a hand-to-hand fight at all? Used by the modules and by the interface. */
P.inMelee=function(u     ){
 if(!u||!u.melee)return false;
 if(u.melee.grappledBy!=null)return true;
 /* (Speed 7.3, S.speedUpkeep: no blow in three seconds is "no" whoever he is with, so the lookup is not made. Asked
    of every man several times a step, and nearly every man's last blow was never.) */
 if(S.speedUpkeep.on&&!(this.time-(u.melee.lastHit||0)<3))return false;
 const other=this.entity(u.melee.with);
 return!!(other&&other.alive&&dist(u,other)<1.8&&this.time-(u.melee.lastHit||0)<3);
};

/* The exchange loop. Anybody within reach of an enemy, who is not currently able to shoot him
   usefully, fights him with what he is holding. */
/* Speed 7.3 (S.speedUpkeep): the window made more cheaply, the same window. (The other parts are in the loop below.)
   The men by x from where the last step left them. Sorting by x and then by place on the roll is a strict order
   when every x is a finite number, so there is only one right answer and any sort finds it: an insertion sort from
   last step's order (men move a few centimetres a step, so it has almost nothing to do) gives the very order the full
   sort gave, and the place on the roll is the index, without a Map. Kept per battle (a WeakMap on the battle), so two
   battles never share it. A NaN or infinite x or y anywhere and the step takes the old sort.
   And where each of them stood when the window was made (xs, ys). Until something in the loop can move a man (a
   blow, a grapple broken, a sound, a man engaged), every man still stands there, so the test on his x and y can be
   made on those numbers, which are the same numbers, before anything else about him is read: in a battalion's line
   most of the men in the window by x are along the line, not within reach. Once anything might have moved a man the
   rest of the step tests every man where he is, as before. */
const NEAR=new WeakMap(),OWN_WEAPON=P.meleeWeapon;
function nearByX(sim     ){
 const U=sim.units,n=U.length;
 let W=NEAR.get(sim);if(!W)NEAR.set(sim,W={ord:[],mark:new Uint8Array(0),x:new Float64Array(0),y:new Float64Array(0)});
 if(W.mark.length<n){W.mark=new Uint8Array(n*2);W.x=new Float64Array(n*2);W.y=new Float64Array(n*2);}
 const mark=W.mark,X=W.x,Y=W.y;
 for(let i=0;i<n;i++){const v=U[i];if(v.alive&&!v.editorRemoved){const x=v.x,y=v.y;if(!(x-x===0&&y-y===0)){W.ord=[];return null;}mark[i]=1;X[i]=x;Y[i]=y;}else mark[i]=0;}
 const last=W.ord,ord=[];
 for(let k=0;k<last.length;k++){const i=last[k];if(i<n&&mark[i]===1){mark[i]=2;ord.push(i);}}
 for(let i=0;i<n;i++)if(mark[i]===1)ord.push(i);
 for(let k=1;k<ord.length;k++){
  const i     =ord[k],xi=X[i];let j=k-1;
  while(j>=0){const o     =ord[j];if(((X[o]-xi)||(o-i))>0){ord[j+1]=o;j--;}else break;}
  ord[j+1]=i;
 }
 W.ord=ord;
 const near=new Array(ord.length),xs=new Float64Array(ord.length),ys=new Float64Array(ord.length);
 for(let k=0;k<ord.length;k++){const i=ord[k];near[k]=U[i];xs[k]=X[i];ys[k]=Y[i];}
 return{near,xs,ys,ord};
}
P.updateMelee=function(dt     ){
 /* Who is near whom, once a step: the men who can be reached, by x. Asking every man about every other
    man on every step was most of the cost of a battalion's fight, and nearly every answer was "nobody".
    The window holds exactly the men the full scan would have looked at (alive, on the field, x within
    reach), in the same order, so the man struck is the same man (Theatre 5.0). */
 const SU=S.speedUpkeep,fast=SU.on?nearByX(this):null;
 let near,rank     ,xs,ys     =null,still=!!fast;const ord=fast?fast.ord:null;
 if(fast){near=fast.near;xs=fast.xs;ys=fast.ys;}
 else{
 near=[];rank=new Map();
 for(let i=0;i<this.units.length;i++){const v=this.units[i];if(v.alive&&!v.editorRemoved){near.push(v);rank.set(v,i);}}
 near.sort((a,b)=>a.x-b.x||rank.get(a)-rank.get(b));
 xs=new Float64Array(near.length);for(let i=0;i<near.length;i++)xs[i]=near[i].x;
 }
 const firstAt=(x     )=>{let lo=0,hi=xs.length;while(lo<hi){const m=(lo+hi)>>1;if(xs[m]<x)lo=m+1;else hi=m;}return lo;};
 /* A blow can move the man it lands on a step (bodies.js flinch): the window is wider than reach by more than
    any step, and every man in it is judged where he is now. */
 const SLACK=2.5;
 /* (Speed 7.3) The longest reach there is, as the scan below adds to it: every arm meleeWeapon hands back is one of
    ARMS. NaN (no shortcut) if meleeWeapon is not this file's or any reach is not a number. */
 let farthest=NaN;
 if(fast&&this.meleeWeapon===OWN_WEAPON){
  farthest=-Infinity;
  for(const k in ARMS){const r=ARMS[k]&&ARMS[k].reach;if(!(typeof r==='number'&&r-r===0)){farthest=NaN;break;}if(r>farthest)farthest=r;}
  farthest+=.35;
 }
 for(const u of this.units){
  if(!u.alive||u.editorRemoved)continue;
  this.initMelee(u);
  const m=u.melee;
  // Recovery: stamina comes back, slowly, and only when nobody is on him.
  /* (Speed 7.3: a man at full stamina would be written back at 1 either way, and asking whether he is in a fight
     changes nothing, so it is not asked.) */
  if(m.grappledBy==null&&!(SU.on&&m.stamina===1)&&!this.inMelee(u))m.stamina=clamp(m.stamina+dt*.055,0,1);
  if(m.down&&this.time>(m.downUntil||0)&&m.grappledBy==null){
   m.downUntil=this.time+1.2;
   if(m.stamina>.25&&this.random()<.35){m.down=false;u.posture='crouch';}
  }
  if(m.grappledBy!=null){
   if(this.time>=m.nextAt){m.nextAt=this.time+.8;still=false;this.breakGrapple(u);}
   u.path=[];
   u.intent='Held: fighting to get free';
   continue;
  }
  /* The infected attack through their own think, which is where their reach, rate and
     targeting live; running them through this loop as well would attack twice a tick. */
  if(u.zombie)continue;
  if(this.time<m.nextAt)continue;
  /* (Speed 7.3) Nobody of the other side within the longest reach of anything a man can hold, by where they all
     stand: then nobody is within his, and what he holds is not asked (meleeWeapon only reads). The infected's store
     is asked by his own reach, so with it open he goes the whole way. */
  if(still&&farthest-farthest===0&&!(this.Z&&this.Z.open)){
   let any=false;
   for(let i=firstAt(u.x-farthest-SLACK);i<near.length&&xs[i]<=u.x+farthest+SLACK;i++){
    if(Math.abs(u.x-xs[i])>farthest+1e-9||Math.abs(u.y-ys[i])>farthest+1e-9)continue;
    const v=near[i];
    if(!v.alive||v.team===u.team||v.editorRemoved)continue;
    any=true;break;
   }
   if(!any){m.with=null;if(this.meleeReadyScan){if(this.duelYard||this.Z&&this.Z.open)still=false;this.meleeReadyScan(u);}continue;}
  }
  const arm=this.meleeWeapon(u);
  /* The nearest enemy within reach. A scan rather than filter-and-sort, which built and sorted
     an array for every man on every step; it keeps the first of any equal distances, as the
     stable sort did, and a coordinate already beyond reach cannot be within it. */
  const reach=arm.reach+.35;
  let enemy,best=Infinity,bestAt=Infinity;
  for(let i=firstAt(u.x-reach-SLACK);i<near.length&&xs[i]<=u.x+reach+SLACK;i++){
   /* (Speed 7.3: nobody has moved yet this step, so these are his x and y; the test below, on the same numbers) */
   if(still&&(Math.abs(u.x-xs[i])>reach+1e-9||Math.abs(u.y-ys[i])>reach+1e-9))continue;
   const v=near[i];
   if(!v.alive||v.team===u.team||v.editorRemoved)continue;
   if(Math.abs(u.x-v.x)>reach+1e-9||Math.abs(u.y-v.y)>reach+1e-9)continue;
   const d=dist(u,v);
   /* Equal distances go to the man earlier on the roll, as the scan in roll order gave them. */
   const at=ord?ord[i]:rank.get(v);
   if(d<reach&&(d<best||d===best&&at<bestAt)){best=d;enemy=v;bestAt=at;}
  }
  /* Stage 2: the infected within his reach are rows of the store, not in the window. The same test,
     after the men, so a tie is the man's. */
  if(this.Z&&this.Z.open)this.forInfectedNear(u.x,u.y,reach+SLACK,(v     )=>{
   if(!v.alive||v.team===u.team||v.editorRemoved)return;
   if(Math.abs(u.x-v.x)>reach+1e-9||Math.abs(u.y-v.y)>reach+1e-9)return;
   const d=dist(u,v);if(d<reach&&d<best){best=d;enemy=v;}
  });
  /* nobody in reach: a man with something heavy to swing watches what is coming (melee-contact.js, 6.4.1) */
  if(!enemy){m.with=null;if(this.meleeReadyScan){if(this.duelYard||this.Z&&this.Z.open)still=false;this.meleeReadyScan(u);}continue;}
  still=false;
  const result=this.meleeAttack(u,enemy);
  if(result){
   m.lastHit=this.time;
   enemy.melee.lastHit=this.time;
   /* (Quarters 7.424) by the name of what is in his hand: a hatchet was an entrenching tool here, whose way of fighting it has */
   const held=u.meleeObj&&S.meleeObjects?S.meleeObjects[u.meleeObj]:null;
   u.intent=(held?held.name.replace(/ *\(.*\)$/,''):arm.label)+': '+result.outcome;
   if(result.outcome==='hit'||result.outcome==='knocked down'||result.outcome==='grappled')
    this.sound('melee',{x:u.x,y:u.y,volume:.7,material:arm.edge>.5?'flesh':'blunt'});
  }
 }
};

P.setup=function(){setup.call(this);for(const u of this.units)this.initMelee(u);};
P.incapacitate=function(u     ,dead     ,reason     ){
 incap.call(this,u,dead,reason);
 // Whoever was holding him lets go of a man who has stopped struggling.
 if(u&&u.melee){
  const holder=this.entity(u.melee.grappling);
  if(holder&&holder.melee)holder.melee.grappledBy=null;
  u.melee.grappling=null;u.melee.grappledBy=null;
 }
};
P.step=function(dt     ){if(this.result)return;step.call(this,dt);this.updateMelee(dt);};
})(typeof globalThis!=='undefined'?globalThis:this);
