/* GENERATED from src/ai-soldier.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Command 2.2 — the soldier: one arbiter, and hand grenades.

   Everything a man does in a half-second is decided here, in one place, in this order:

     1. Whatever he is physically unable to do is decided before he gets here — dead, hit,
        knocked flat, in the air, in a seat, carrying a casualty, building. Those layers still
        wrap this one and return before it runs.
     2. REFLEX. Pinned: flat, and if nothing is between him and the fire and there is cover a few
        metres away, he crawls to it. He stays down until the fire eases.
     3. ERRAND. Something his section knows he is doing — fetching ammunition, taking up a
        marksman's firing point. His route is his own until it is done.
     4. SLOT. The place, posture, pace, arc and fire order his section's drill gave him.
     5. GRENADE. An enemy he knows is there, inside throwing range, that he cannot shoot because
        something is in the way.

   Nothing after this rewrites his route. That was the old defect: five layers each running the
   one beneath and then changing what it had decided. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const setup=P.setup,step=P.step,spawn=P.newInfantry;
/* The posture he is going to (locomotion.js, Move 6.1): his wish while his body is on its way there, the posture he
   is in otherwise. A rule that asks "is he down?" in order to change it, or plans for the posture he is taking, reads
   this one: the class his body is passing through would stand a man back up off a drop he had begun, or leave him
   going down into what he was told to get up out of (audit-posture.cjs). What his body shows is `posture`. */
const going=(sim     ,u     )=>sim.postureWant?sim.postureWant(u):u.posture;
/* (Rush 7.132) his body on the ground: at a lying man's height (locomotion.js _ph), or with no body of his own, at once */
const downYet=(u     )=>{const L=S.locomotionModel;return !(L&&L.on&&u._ph!=null&&u._ph>L.post.h.prone+1e-6);};

const SOLDIER={
 pinned:.7,                // suppression at which a man is pinned
 unpinned:.45,             // ...and at which he gets up again
 crawlTo:6,                // metres he will crawl to cover while pinned
 crawlFar:16,              // ...and, exposed even lying flat, how far he will crawl to get out of it
 slotReach:1.1,            // metres from his slot at which he is in it
 repath:1.6,               // seconds before he re-routes to a slot that has not moved
 watchedWithin:320,        // a known enemy this close governs how he moves and where he puts his head
 rushUp:[3,4.5],           // seconds up and running in one rush
 rushDown:[1.5,3],         // seconds down between rushes, before the fire he is under
 peekUp:[2,3.2],           // seconds up to look and shoot from cover
 peekMax:6,                // ...extended while he is getting rounds off unanswered, to this
 /* Seconds down between looks, before the fire he is under. Stated as [1.5,2.5] until 2.5 while
    the code drew 1.5 + 2.5*random — so the band the fire model was tuned against is 1.5 to 4. */
 peekDown:[1.5,4],
 /* An enemy he can see closing on him this close stops him on his way to his position (below). */
 closeHalt:25,
 /* (7.310) In a rush, a bound or an assault, an armed enemy he can see this close stops him too (below) (EST). */
 closeRush:20,
 /* (7.310) An aim this near done is finished before he gets up and moves, in seconds (executeSlot) (EST). */
 finishAim:.4
};
S.soldierModel=SOLDIER;

/* Something closing on him, near, that he can see — while he walks to his position. A man walking to his
   fire position with the enemy twenty metres off his shoulder walked on: his weapon could not come round
   off his route (senses.js), so he did not fire, and he was taken from the side. He stops and deals with
   it, and goes on to his position when it is dealt with. Not in an assault or a bound (the rush is the
   fight) or a withdrawal (getting away is), and not under an order to hold his fire. */
const HALT_DRILLS=new Set(['DEFEND','HOLD','RESERVE','CONSOLIDATE','ASSEMBLE','TRAVEL']);
/* (7.310) ...and in a rush, a bound or an assault, not past a rifle. "The rush is the fight" held a man to his rush with
   an armed enemy in plain sight eleven metres ahead: a man up and sprinting does not fire (combat-options.js), so he ran
   at him, or past him, without a round for as long as his rush lasted. In those drills an armed man he can see within
   closeRush stops him, whichever way that man is going, and the rush goes on when he is dealt with. Not in a
   withdrawal (getting away is the fight), a room clearance (cqc.js has its own) or a push (forcedMan). */
const RUSH_DRILLS=new Set(['BOUND','HASTY','ASSAULT','SUPPORT']);
/* (On sight 7.395) ACTIONS ON CONTACT. An armed enemy a man can see, who can see him or is close, is dealt with before
   anything else: he stops and fights him. Until this edition a man on his way somewhere stopped only for an armed man
   within 25 m who was coming at him (20 m in a rush), and only in some drills; past 25 m a man with a route does not
   fire (weapons.js), and inside it his rifle stays along his route unless his trunk can carry it round (senses.js), so
   two men walking towards each other across the hall's yard watched each other from 59 m to 22 m, seven seconds,
   without a round (seed 56675947, the village: tools/ai/why.cjs). Every drill teaches the same first thing: return
   fire, get down, then think. Now, outside a rush, an armed man he can see within the distance he would choose to fight
   at (engagementStandoff: a rifleman 140 m) stops him, if the man is looking his way or has just fired or is coming at
   him, or is closer than `near` whatever he is doing; an armed man walking away from him at 80 m is his section's
   business (he reports, his section decides), not a reason to stand in the open. Not while he is getting away (a
   withdrawal), nor inside a building his team is clearing (cqc.js answers the man in the room, and the doorway is no
   place to stop); out of a rush, the rush's own rule below stands. On a knee inside `kneelWithin` in the open: on his
   belly he is slower down and slower round (a prone trunk turns at a fifth of a standing one), and at thirty metres the
   first round matters more than the smaller target. Mark 'onsight' (mind-marks.ts): a side on 7.393 or before stops as
   it did. */
const ONSIGHT     =S.onSightModel={on:true,
 near:35,          // m: an armed man this close is a threat whatever he is looking at
 aware:.9,         // rad: an armed man whose head is within this of him is looking his way (about 50 degrees)
 firedFor:4,       // s: ...or who fired this recently
 kneelWithin:30,   // m: inside this, with no cover, he fights on a knee rather than flat
 keep:8,           // s: the man he stopped for stays his fight, looking his way or not, while he can see him
 assaultFire:15};  // m: in a push, an armed man this close is fired on as he goes, or stopped for
if(S.mindMark)S.mindMark({key:'onsight',label:'Stops for contact',edition:'7.395',date:'2026-12-20',model:ONSIGHT,
 what:'An armed enemy he can see, aware of him or close, stops a man on the move and is fought, out to the range he would fight at; in a push, one inside 15 m is fired on as he goes; a man in his place with an enemy in view does not shuffle its last metre; a section that can see armed men is not walking onto an empty position.'});
const wrapA=(a        )=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
/* Is he looking this way, or firing? What a man can see of another: where his face is, and his muzzle flash. */
P.onSightAware=function(e     ,u     ){
 const look=e.head??e.facing??e.angle;
 if(look!=null&&Math.abs(wrapA(Math.atan2(u.y-e.y,u.x-e.x)-look))<ONSIGHT.aware)return true;
 if(this.time-(e.shotAt??-99)<ONSIGHT.firedFor)return true;
 const next=e.path&&e.path[0];return !!(next&&dist(next,u)<dist(e,u)-.1);
};
/* Getting away, or inside a building his team is clearing: the two moves a contact does not stop. */
P.onSightGoing=function(u     ,s     ){
 const sec=this.sectionAI?.[u.squad];
 if(u.plan==='WITHDRAW'||sec&&sec.status==='WITHDRAWING'||this.wdWalkingBack&&this.wdWalkingBack(u))return true;
 if(s&&s.cqb&&this.indoors&&this.indoors(u))return true;
 return false;
};
/* An armed enemy in his sight: for the arbiter's places and the fine last metre. */
P.armedInSight=function(u     ){
 for(const id of u.seen||[]){const e=this.entity(id);if(e&&e.team!==u.team&&!e.vehicle&&(this.threatens?this.threatens(e):e.alive)&&(e.zombie||!this.canShoot||this.canShoot(e)))return e;}
 return null;
};
/* The man he has to fight, if any (On sight 7.395): the nearest enemy he can see within `reach` (the range he would
   choose to fight at) who is armed and either looking his way, firing or coming at him, or closer than `near`, or the
   man he last stopped for, while he can still see him and for `keep` seconds after: a man who looks away for a moment
   is the same man. An unarmed one counts only inside 12 m, and the dead inside 25 m as they always did (the infected
   have their own fight: meleeThreat, ringSlots). One test for the arbiter's stop below and, armed men only (`armed`),
   for the errands that would take him out of a firefight (medical.js, injuries.js): care under fire is fire. */
P.contactThreat=function(u     ,reach         ,armed          ){
 let best=null,bd=reach??this.engagementStandoff(u);
 for(const id of u.seen||[]){
  const e=this.entity(id);
  if(!e||e.vehicle||e.team===u.team||(this.threatens?!this.threatens(e):!e.alive))continue;
  /* a wounded man at his own wounds is covered, not fought (covered.ts) */
  if(this.holdsAt&&this.holdsAt(u,e))continue;
  const d=dist(u,e);
  if(d>=bd)continue;
  if(e.zombie){if(armed||d>=SOLDIER.closeHalt)continue;}
  else{
   if(this.canShoot&&!this.canShoot(e)&&(armed||d>=12))continue;
   if(!(d<ONSIGHT.near||u.contactWith===e.id&&this.time-(u.contactAt??-99)<ONSIGHT.keep||this.onSightAware(e,u)))continue;
  }
  best=e;bd=d;
 }
 return best;
};
/* ...and whether that test is his: the mark, and the switch. */
P.onSightHas=function(u     ){return ONSIGHT.on===true&&(!this.mindHas||this.mindHas(u,'onsight'));};  // (a battle loaded without mind-marks.js is the newest)
P.closeThreat=function(u     ,s     ){
 if(s&&s.fire&&s.fire.mode==='hold')return null;
 const drill=this.sectionAI?.[u.squad]?.drill,rush=!!drill&&RUSH_DRILLS.has(drill);
 /* In a rush, the men sent to a place to fire from (the team down and covering, ai-section.js boundSlots) are the rush's
    fire: one who can see an armed man on his way to that place fights him from where he is. A bound that ran out of time
    left its men walking on to the places it had meant to reach, the enemy in sight and no round fired past 25 m
    (seed 56675947: 46 man-seconds of "Assault: down and firing while the others rush", walking). The men rushing keep
    the rush's rule. */
 const sight=(!rush||!!s&&s.posture!=='move')&&this.onSightHas(u)&&!this.onSightGoing(u,s);
 if(sight)return this.contactThreat(u,Math.max(rush?SOLDIER.closeRush:SOLDIER.closeHalt,this.engagementStandoff(u)));
 if(drill&&!HALT_DRILLS.has(drill)&&!rush)return null;
 let best=null,bd=rush?SOLDIER.closeRush:SOLDIER.closeHalt;
 for(const id of u.seen||[]){
  const e=this.entity(id);
  if(!e||e.vehicle||(this.threatens?!this.threatens(e):!e.alive))continue;
  const d=dist(u,e);
  if(d>=bd)continue;
  /* Coming at him, or one of the dead (who only ever come at him), or simply very close; in a rush, any armed man. */
  const next=e.path&&e.path[0];
  if(!(rush||e.zombie||d<12||next&&dist(next,u)<d-.1))continue;
  best=e;bd=d;
 }
 return best;
};
/* (On sight 7.395) A PUSH (an assault an aggressive commander will not let go to ground, slot.forced) went past an
   armed man without a round: forced, the close stop above was skipped, and a man up and sprinting does not fire, so
   Hidde Tjepkema ran at Gion Ca'Torcla from 16 m to 12 m, his rifle along his rush (same seed). An assault's last
   metres are fire and movement in one man: inside `assaultFire` he goes at a walk with his weapon on the man and fires
   as he goes (inside 25 m a walking man may: weapons.js), and one his trunk cannot carry round from his way (senses.js
   reach) stops him on his feet, not on his face, until he is dealt with. */
P.assaultThreat=function(u     ,s     ){
 if(!this.onSightHas(u)||s&&s.fire&&s.fire.mode==='hold'||this.onSightGoing(u,s))return null;
 let best=null,bd=ONSIGHT.assaultFire;
 for(const id of u.seen||[]){
  const e=this.entity(id);
  if(!e||e.vehicle||e.zombie||(this.threatens?!this.threatens(e):!e.alive)||this.canShoot&&!this.canShoot(e))continue;
  if(this.holdsAt&&this.holdsAt(u,e))continue;   // a wounded man at his own wounds is covered, not pushed onto (covered.ts)
  const d=dist(u,e);if(d<bd){best=e;bd=d;}
 }
 return best;
};

/* ---- hand grenades ---------------------------------------------------------------------------

   A fragmentation grenade: about 400 g, a four-second fuse, thrown twenty to thirty metres by a
   man who has practised. It bursts through the same blast and fragment model everything else
   does — at a third of the scale of a 40 mm round's burst in radius, with a fragment count to
   match — so what it does to a man behind a wall, in a trench bay or round a corner comes out of
   the geometry. Figures are a plausible band for a modern fragmentation grenade, not a
   specification. */
const GRENADE     ={
 carried:{RIFLE:2,GRENADIER:2,ENGINEER:2,SCOUT:2,BREACHER:3,MEDIC:1,MG:1,AT:1,MARKSMAN:1,SNIPER:0,ANTIMAT:0,SUPPLY:2},
 range:[7,30],
 fuse:[3.5,4.5],
 blastScale:.3,
 cooldown:5,
 friendlyClear:8,          // nobody of ours this close to where it will land
 throwTime:1.1,            // seconds a thrower is up and exposed
 restitution:.3,
 roll:.35
};
S.grenadeModel=GRENADE;

P.initGrenades=function(u     ){
 if(!u||u.vehicle||u.zombie||u.grenades!==undefined)return;
 u.grenades=GRENADE.carried[u.weapon]??GRENADE.carried[u.role]??1;
};
P.newInfantry=function(...args       ){const u=spawn.apply(this,args);this.initGrenades(u);return u;};

/* Will a lob of this shape get there, or does it hit something on the way? */
P.throwArc=function(from     ,to     ,angle     ){
 const g=9.81,d=dist(from,to);if(d<1)return null;
 const h0=(this.heightAt?.(from.x,from.y)||0)+1.7,h1=(this.heightAt?.(to.x,to.y)||0)+.2;
 const c=CinderDMath.cos(angle),s=CinderDMath.sin(angle),dz=h1-h0;
 const denom=2*c*c*(d*CinderDMath.tan(angle)-dz);
 if(denom<=0)return null;
 const v=Math.sqrt(g*d*d/denom);
 if(!isFinite(v)||v>24)return null;
 const ux=(to.x-from.x)/d,uy=(to.y-from.y)/d;
 const vx=ux*v*c,vy=uy*v*c,vz=v*s,T=d/(v*c);
 let prev={x:from.x,y:from.y,z:h0};
 for(let i=1;i<=8;i++){
  const t=T*i/8;
  const p={x:from.x+vx*t,y:from.y+vy*t,z:h0+vz*t-.5*g*t*t};
  const hit=this.ray(prev,p);
  if(hit&&i<7)return null;
  prev=p;
 }
 return{vx,vy,vz,z:h0,flight:T};
};
P.throwGrenade=function(u     ,at     ){
 if(!(u.grenades>0))return false;
 const d=dist(u,at);
 const skill=this.skill?this.skill(u,'marksmanship')??.5:.5;
 const sigma=(.05*d+.4)*(1.25-skill*.5)*(1+u.suppression*.8);
 const gauss=()=>{let s=0;for(let i=0;i<3;i++)s+=this.random()-.5;return s*1.15;};
 const aim={x:clamp(at.x+gauss()*sigma,2,this.map.w-2),y:clamp(at.y+gauss()*sigma,2,this.map.h-2)};
 const arc=this.throwArc(u,aim,.72)||this.throwArc(u,aim,1.02);
 if(!arc)return false;
 u.grenades--;
 u.grenadeAt=this.time+GRENADE.cooldown;
 u.throwUntil=this.time+GRENADE.throwTime;
 u.angle=CinderDMath.atan2(aim.y-u.y,aim.x-u.x);
 u.intent='Grenade!';
 (this.grenades??=[]).push({x:u.x,y:u.y,z:arc.z,vx:arc.vx,vy:arc.vy,vz:arc.vz,
  fuseAt:this.time+GRENADE.fuse[0]+this.random()*(GRENADE.fuse[1]-GRENADE.fuse[0]),
  owner:u.id,team:u.team,bounces:0,rest:false,warned:false});
 this.stats.grenades=(this.stats.grenades||0)+1;
 if(this.shout&&this.sectionState)this.shout(this.sectionState(u.squad),u,'GRENADE!','flash');
 this.recordPersonal?.(u,'Threw a grenade');
 return true;
};
P.stepGrenades=function(dt     ){
 const list=this.grenades;if(!list||!list.length)return;
 const keep=[];
 for(const g of list){
  if(this.time>=g.fuseAt){
   const z=(this.heightAt?.(g.x,g.y)||0)+.12;
   this.blast({x:g.x,y:g.y,z,blastScale:GRENADE.blastScale,owner:g.owner,team:g.team,kind:'grenade',grenade:true});
   continue;
  }
  if(!g.rest){
   const a={x:g.x,y:g.y,z:g.z},b={x:g.x+g.vx*dt,y:g.y+g.vy*dt,z:g.z+g.vz*dt-4.905*dt*dt};
   g.vz-=9.81*dt;
   let hit=this.ray(a,b,null,true);
   /* (Glass) a grenade into a pane breaks it and goes on through it, slowed: a pane holds a few joules, a thrown grenade
      brings some forty */
   if(hit&&hit.o&&hit.o.pane){hit.o.hp=0;if(this.structureFell)this.structureFell(hit.o);g.vx*=.8;g.vy*=.8;g.vz*=.8;hit=null;}
   if(hit){
    const t=Math.max(0,hit.t-.02);
    g.x=a.x+(b.x-a.x)*t;g.y=a.y+(b.y-a.y)*t;g.z=a.z+(b.z-a.z)*t;
    if(hit.o&&hit.o.terrain||!hit.axis||hit.axis==='z'){
     g.vz=Math.abs(g.vz)*GRENADE.restitution*.5;g.vx*=GRENADE.roll;g.vy*=GRENADE.roll;
    }else{if(hit.nx!==undefined){const q=(1+GRENADE.restitution)*(g.vx*hit.nx+g.vy*hit.ny);g.vx-=q*hit.nx;g.vy-=q*hit.ny;}else g['v'+hit.axis]*=-GRENADE.restitution;g.vx*=.6;g.vy*=.6;}   // (Boxes that turn) off a turned face along its own normal
    g.bounces++;
    if(Math.hypot(g.vx,g.vy,g.vz)<.6||g.bounces>5){g.rest=true;g.z=(this.heightAt?.(g.x,g.y)||0)+.08;}
   }else{g.x=b.x;g.y=b.y;g.z=b.z;}
   g.x=clamp(g.x,1,this.map.w-1);g.y=clamp(g.y,1,this.map.h-1);
  }
  /* A grenade landing beside somebody who sees it: he shouts and goes flat, which is most of
     what saves anybody from one. */
  if(!g.warned&&(g.rest||g.z<(this.heightAt?.(g.x,g.y)||0)+.5)){
   g.warned=true;
   for(const u of this.units){
    if(!u.alive||u.zombie||dist(u,g)>6)continue;
    if(!this.sight(u,{x:g.x,y:g.y,posture:'prone',vehicle:false}))continue;
    if(!g.called&&this.shout&&this.sectionState){g.called=true;this.shout(this.sectionState(u.squad),u,'GRENADE! GET DOWN!','flash');}
    u.suppression=clamp(u.suppression+.5,0,1);u.posture='prone';u.path=[];u.intent='GRENADE! Down!';
    u.reactionUntil=Math.max(u.reactionUntil||0,this.time+.4);
   }
  }
  keep.push(g);
 }
 this.grenades=keep;
};

/* Is there somebody worth a grenade: known to be there, close, and not something a rifle can
   reach because something is in the way. */
P.considerGrenade=function(u     ){
 if(!(u.grenades>0)||this.time<(u.grenadeAt||0)||u.suppression>.8||u.path.length&&u.pace==='sprint')return false;
 /* Hold fire means hold fire: a grenade is fire. */
 if(u.roe==='hold'||u.slot&&u.slot.fire&&u.slot.fire.mode==='hold')return false;
 const cands=[];
 if(u.memory&&this.time-u.memory.time<8&&u.memory.source!=='sound')cands.push(u.memory);
 const plan=this.plans?.[u.squad];
 if(plan&&plan.contact&&this.time-plan.contact.time<8&&plan.contact.source==='sight')cands.push(plan.contact);
 let best=null,score=Infinity;
 for(const c of cands){
  const d=dist(u,c);
  if(d<GRENADE.range[0]||d>GRENADE.range[1])continue;
  const e=c.id!=null?this.entity(c.id):null;
  /* A man he saw within the last few seconds put his hands up, or go down, is not a target: the
     contact is at most eight seconds old, so he watched it happen. And a grenade is not an
     anti-armour weapon. */
  if(e&&(e.vehicle||e.pw||e.incapacitated||e.dead))continue;
  const visible=e&&(u.seen||[]).includes(e.id);
  /* A rifle is better at a man it can see in the open. The grenade is for the one it cannot. */
  const covered=!visible||this.protectedAt(c,u);
  if(!covered)continue;
  if(this.units.some((v     )=>v.alive&&v.team===u.team&&v!==u&&dist(v,c)<GRENADE.friendlyClear))continue;
  const s=d+(visible?0:4);
  if(s<score){score=s;best=c;}
 }
 if(!best)return false;
 return this.throwGrenade(u,best);
};

/* ---- posture -------------------------------------------------------------------------------------

   The lowest position from which he can see what he is meant to be watching. A man behind a
   chest-high wall kneels to fire over it; behind a low one he lies down; with nothing to fire
   at he keeps his head down. */
P.firingPosture=function(u     ,look     ){
 if(!look)return'crouch';
 /* (Quarters 7.424) ...and his gun with him, no higher than he must (come-up.ts) */
 const up=this.comeUp?this.comeUp(u,look):undefined;
 if(up){this.keepLow(u,up);return up.posture;}
 return(up===null?null:this.viewPosture(u,look))||'crouch';
};
/* ...and null when he cannot see it from where he is at any height: from there he has to lean out round
   something to see it (corners.js), or it cannot be seen. */
P.viewPosture=function(u     ,look     ){
 for(const posture of ['prone','crouch','stand']){
  if(this.viewFrom({x:u.x,y:u.y},look,posture))return posture;
 }
 return null;
};

/* The dead do not shoot back. Everything above about going to ground — rushes, keeping the head
   down, the lowest posture he can see from — is about living through rifle fire, and against
   something that only has its hands it is exactly wrong: a man lying down cannot back off, cannot
   see over the furniture and is grabbed where he lies. With the infected close, he stands. Read
   from what he has seen or remembers of them, never from where they actually are. */
P.meleeThreat=function(u     ){
 for(const id of u.seen||[]){const e=this.entity(id);if(e&&e.zombie){
  /* Once anybody has seen what they are fighting, the side knows (ai-section.js ringSlots). */
  (this.meleeFoe??={})[u.team]=true;
  if(dist(e,u)<22)return true;}
  /* ...and a man coming at him with a knife or his hands is the same problem, closer (Combined Arms 3.0). */
  else if(e&&e.alive&&!e.vehicle&&dist(e,u)<15&&!this.canShoot(e))return true;}
 const m=u.memory;
 if(m&&m.id!=null&&this.time-m.time<10&&dist(m,u)<22){const e=this.entity(m.id);if(e&&e.zombie)return true;}
 return false;
};

/* ---- hand to hand (Combined Arms 3.0) ------------------------------------------------------------------

   Two things every man does, wherever he is — in a battle, in a house, in the one-against-one yard — which
   used to be written only into the duel's own script. A man with nothing left to shoot with and an enemy
   close goes for him: standing off at ten metres with an empty rifle is waiting to be shot. And a man with
   a loaded weapon and somebody coming at him with a blade or his hands keeps the distance he needs to use
   it, until his back is against something. What he knows of the other man is what he has seen of him:
   whether a man is holding a gun is a thing you can see. */
P.canShoot=function(u     ){
 if(!u||u.zombie)return false;
 if((u.rounds||0)>0||(u.reserveRounds||0)>0||(u.magazines||[]).some((m     )=>m.rounds>0))return true;
 const other=u.activeSlot==='secondary'?u.primaryWeapon:u.sidearm;
 return !!(other&&((other.rounds||0)+(other.reserveRounds||0))>0);
};
P.meleeOnly=function(e     ){return !!e&&!e.vehicle&&(!!e.zombie||!this.canShoot(e));};
P.handToHand=function(u     ){
 if(u.mounted||u.dragging!=null||u.carried||u.treating!=null||u.buildSite)return false;
 let near=null,nd=Infinity;
 for(const id of u.seen||[]){
  /* (On sight 7.395) and not one at his own wounds he is holding at gunpoint (covered.ts): he is not gone for */
  const e=this.entity(id);if(!e||!e.alive||e.vehicle||e.editorRemoved||e.prisoner||this.holdsAt&&this.holdsAt(u,e))continue;
  const d=dist(u,e);if(d<nd){nd=d;near=e;}
 }
 /* Just out of sight round the pillar is not gone: the last place he was seen, a few seconds ago. */
 const m=u.memory;
 if(!near&&m&&m.id!=null&&m.source==='sight'&&this.time-m.time<5){
  const e=this.entity(m.id);if(e&&e.alive&&!e.vehicle){near={...e,x:m.x,y:m.y};nd=dist(u,m);}
 }
 if(!near)return false;
 const sec=this.sectionAI?.[u.squad];
 if(!this.canShoot(u)){
  if(sec&&sec.task&&sec.task.type==='WITHDRAW')return false;
  /* Close, or sent to take the ground he is on, or a fight in which nobody has anything to shoot. */
  const committed=sec&&sec.task&&sec.task.type==='ATTACK'&&(sec.phase==='assault'||sec.phase==='consolidate');
  const knives=this.meleeOnly(near);
  if(!(nd<10||(committed||knives)&&nd<45))return false;
  /* with the melee model on (melee-contact.js, 6.4.1) he stops where what he holds strikes, and walks the last of it */
  const so=this.meleeStandOff?this.meleeStandOff(u,near,nd):null;
  const reach=so?so.stop:(this.meleeWeapon?this.meleeWeapon(u).reach:.8)+.25;
  /* one lying he goes to where the part he strikes lies (melee-contact.ts: his head or his chest), not to his middle */
  const to=so&&so.at?so.at:near,td=so&&so.at?Math.hypot(to.x-u.x,to.y-u.y):nd;
  u.angle=CinderDMath.atan2(to.y-u.y,to.x-u.x);u.posture='stand';
  if(td<=reach){u.path=[];u.intent='Hand to hand';return true;}
  if(this.time>=(u.closeAt||0)||!u.path.length){
   u.closeAt=this.time+.5;
   u.path=this.pathTo(u,{x:to.x,y:to.y});u.goal={x:to.x,y:to.y};
  }
  u.slotPace=so&&so.pace?so.pace:nd<6?'sprint':'run';
  u.intent=knives?'Closing with him: hand to hand':'Out of rounds and he is close: going for him';
  return true;
 }
 if(near.zombie||!this.meleeOnly(near))return false;
 /* A man coming at him with a blade, in sight and not yet close: he does not run at him — a man at a
    sprint cannot shoot — he stands and shoots him. Charging the centre of the yard on the attack drill,
    a pistol man ran onto a knife in six seconds without firing a round. */
 if(nd>3.6){
  if(nd>25||!(u.seen||[]).includes(near.id))return false;
  u.path=[];u.posture='stand';u.slotPace='walk';
  u.angle=CinderDMath.atan2(near.y-u.y,near.x-u.x);
  u.intent='Standing his ground: he has only a blade';
  return true;
 }
 const away=CinderDMath.atan2(u.y-near.y,u.x-near.x);
 let to=null;
 for(const off of [0,.55,-.55,1.1,-1.1]){
  const p={x:u.x+CinderDMath.cos(away+off)*3.5,y:u.y+CinderDMath.sin(away+off)*3.5};
  if(p.x<1||p.y<1||p.x>this.map.w-1||p.y>this.map.h-1||this.blocked(Math.round(p.x),Math.round(p.y),.35))continue;
  to=p;break;
 }
 if(!to)return false;          // his back is against something: he fights where he stands
 u.path=this.pathTo(u,to);u.goal=to;u.posture='stand';u.slotPace='run';
 u.angle=CinderDMath.atan2(near.y-u.y,near.x-u.x);
 u.intent='Giving ground to use his weapon';
 return true;
};

/* ---- the arbiter ---------------------------------------------------------------------------------- */

P.aiThink=function(u     ){
 if(!u||!u.alive||u.zombie)return;
 this.initGrenades(u);
 /* Leaning out is something he decides afresh each time he thinks: whatever he does next keeps it only
    by asking for it again (peekPosture, executeSlot, playerSoldier). */
 if(u.leanTo)u.leanTo=0;
 const managed=this.aiControls(u);
 if(!managed)return this.playerSoldier(u);
 if(this.reflex(u))return;
 /* (Quarters 7.424) nothing to shoot with, or better lying near, on a floor where arms are scattered (seek-arms.ts): before he goes
    for anybody with his hands, since the first of two men with nothing to find something has won */
 if(this.scatter&&this.seekArms&&this.seekArms(u))return;
 if(this.handToHand(u))return;
 /* (Quarters 7.424) what he was behind has gone down through the floor (falling-covers.ts) */
 if(u.coverGone&&this.coverLost&&this.coverLost(u))return;
 if(this.errand(u))return;
 this.executeSlot(u);
 this.considerGrenade(u);
};

/* A man under the player's hand: he does what he was told, keeps his head down when he has to,
   and throws a grenade at somebody close he cannot shoot. */
P.forcedMan=function(u     ){return !!(u.slot&&u.slot.forced)||this.time<(u.forcedUntil||0);};
P.playerSoldier=function(u     ){
 if(this.escapingFire(u))return;
 /* The same safety as everybody else: pinned, he stops and goes flat, keeping the route he was
    given, and takes it up again when the fire eases — unless the order was forced. */
 const pinnedNow=u.pinned?u.suppression>SOLDIER.unpinned:u.suppression>SOLDIER.pinned;
 if(pinnedNow&&!this.forcedMan(u)){
  if(!u.pinned){u.pinned=true;u.heldPath=u.path;u.path=[];}
  if(u.stanceOrder==='auto')u.posture='prone';u.intent='Pinned: flat, will carry on when it eases';
  /* Fire blind, or not, is his own reflex, whoever is giving him his orders. */
  const threat=this.soldierThreat(u);
  if(threat&&u.stanceOrder==='auto'&&this.blindFire)this.blindFire(u,threat);
  return;
 }
 if(u.pinned){u.pinned=false;if(u.heldPath&&u.heldPath.length&&!u.path.length)u.path=u.heldPath;u.heldPath=null;}
 if(!u.path.length&&u.stanceOrder==='auto'){const look=(u.seen||[]).length?this.entity(u.seen[0]):u.memory;
  const melee=this.meleeThreat(u),sees=look&&!melee?this.viewPosture(u,look):null;
  /* "Down if he is down": the posture he is going to (locomotion.js postureWant), not the one his body is passing
     through on its way, which would stand a man back up off a drop he had begun (Move 6.1). */
  u.posture=melee?'stand':look?sees||'crouch':u.suppression>.3?'crouch':going(this,u)==='prone'?'prone':'crouch';
  /* Put where he cannot see what he is watching, he leans out round whatever is in the way. */
  if(look&&!melee&&!sees&&this.cornerPlan){this.setLean(u,this.cornerPlan(u,look,going(this,u)),look);
   if(u.leanTo&&!(u.seen||[]).length)u.intent='Watching round the edge of his cover';}}
 else if(u.stanceOrder&&u.stanceOrder!=='auto')u.posture=u.stanceOrder;
 if(u.order==='escort'){const v=(this.vehicles||[]).filter((v     )=>v.team===u.team&&v.hp>0).sort((a     ,b     )=>dist(a,u)-dist(b,u))[0];
  if(v&&this.time>(u.lastRouteAt||0)+3){const threat=this.soldierThreat(u),a=threat?CinderDMath.atan2(threat.y-v.y,threat.x-v.x):v.angle||0;
   const p=this.standable({x:v.x-CinderDMath.cos(a)*4+CinderDMath.sin(a)*(u.id%3-1),y:v.y-CinderDMath.sin(a)*4-CinderDMath.cos(a)*(u.id%3-1)});
   if(dist(u,p)>1.6){u.path=this.pathTo(u,p);u.goal=p;u.lastRouteAt=this.time;u.intent='Screening the vehicle';}}}
 if(u.formation)this.keepFormation?.(u);
 /* On his way to a casualty, the task his section was given does not walk him back off it. */
 if(u.errand&&u.errand.care!=null&&this.errand(u))return;
 if(!u.manual&&u.slot)return this.executeSlot(u);
 this.considerGrenade(u);
};

/* Fire is not fire from a rifle. The heat is added to a man's suppression (fire.js), and nobody
   lies down in a fire: going flat to it put a man on the ground at a crawl, a metre from the
   flames, until they reached him. A man the heat is reaching gets up and gets out, and only then
   does whatever else is going on get a say. */
P.escapingFire=function(u     ){
 if(!u.fireEscape||this.time-u.fireEscape.at>=4){u.escapeFrom=null;return false;}
 if(going(this,u)==='prone')u.posture='crouch';
 u.pinned=false;u.heldPath=null;u.rush=null;
 /* Out, not on: the route he had — to his slot, as often as not straight through the room that is
    burning — is replaced by the way out once, and the way out is looked for again when he has run
    out of it, not more than once a second. */
 if(!u.escapeFrom||!u.path.length&&this.time-u.escapeFrom.at>1){
  u.path=this.fireEscapeRoute?this.fireEscapeRoute(u):this.pathTo(u,u.fireEscape);
  u.escapeFrom={at:this.time};u.fireRouteAt=this.time+1;
 }
 u.intent='Getting clear of the fire';
 return true;
};
P.reflex=function(u     ){
 if(u.throwUntil&&this.time<u.throwUntil){const w=going(this,u);u.posture=w==='prone'?'crouch':w;u.path=[];return true;}
 if(this.escapingFire(u))return true;
 const pinned=u.pinned?u.suppression>SOLDIER.unpinned:u.suppression>SOLDIER.pinned;
 /* Safety first, by default: a man under fire that would pin him goes flat and into cover, and
    gets on with his order when it eases. A FORCED order is the exception — the commander has
    said this matters more than the men doing it — and he keeps going through anything short of
    being physically unable to. */
 const forced=this.forcedMan(u)&&u.suppression<.97;
 /* A run under smoke, once begun, is finished: he is going to the cover behind the cloud, and the fire
    easing as the smoke takes the gun's view of him is the smoke working, not a reason to stop half way
    and let his section's drill walk him back out towards the gun. */
 if(!pinned&&!forced&&u.smokeRun){
  if(this.time<u.smokeRun.until&&u.path.length){u.pinned=false;u.posture='crouch';u.intent='Using the smoke: getting out of the open';return true;}
  u.smokeRun=null;u.slotMoved=true;
 }
 if(!pinned||forced){if(u.pinned){u.pinned=false;u.slotMoved=true;}return false;}
 /* (Flesh and bone) Going flat is his answer to fire. A man in a hand-to-hand fight (a blow on its way, a grip on him or
    his on another: inMelee) cannot answer anything that way, and did: every wound, a bite too, adds 0.6 to his
    suppression, so a man held and bitten lay down at the feet of what was biting him by his own wish, in 20 of 24 staged
    fights with the infected, and that was most of the going prone seen in a fight. His fear in a fight is the fight's
    own (melee-arms.ts meleeFear: he breaks off or he freezes). Off with S.fleshModel.inFight = false. */
 const FB=S.fleshModel;
 if(FB&&FB.on&&FB.inFight!==false&&this.inMelee&&this.inMelee(u)){if(u.pinned){u.pinned=false;u.slotMoved=true;}return false;}
 if(!u.pinned){u.pinned=true;u.path=[];u.pinnedAt=this.time;}
 u.posture='prone';
 const threat=this.soldierThreat(u);
 /* Smoke between him and the gun — his own, or what his section put there for him (ai-section.js).
    That is what it is for: he gets up and goes, doubled over rather than crawling, back to cover or
    towards his section while it lasts. Lying still behind a cloud that thins in a minute is the
    same beaten zone a minute later. */
 const screen=threat&&!this.protectedAt(u,threat,'prone')?this.smokeScreen(u,threat):null;
 if(screen){
  /* Where he goes is the smoke's shadow: straight back behind the cloud as the gun sees it, so
     that the line from the gun to him stays in the smoke the whole way, and then the nearest
     cover there. Crawling off sideways for a fold took him out from behind it in two seconds. */
  if(!u.smokeRun||this.time>u.smokeRun.until||!u.path.length||u.smokeRun.cloud!==screen){
   /* Along the gun's line through the cloud and a dozen metres past him — a cloud thrown short lies
      well in front of him, and "behind the cloud" measured from the cloud was still in front of him. */
   const gx=screen.x-threat.x,gy=screen.y-threat.y,gl=Math.hypot(gx,gy)||1;
   const reach=dist(screen,u)+12;
   const shadow={x:screen.x+gx/gl*reach,y:screen.y+gy/gl*reach};
   /* Back, not forward: a protected spot the search likes better is no use if it is nearer the gun
      than he is now, because getting there takes him out of the shadow towards it. */
   let c=this.findCover(u,threat,shadow,{radius:10,posture:'crouch'});
   if(c&&dist(c,threat)<dist(u,threat)+3)c=null;
   c=c||(this.standable?this.standable(this.clampMap?this.clampMap(shadow):shadow):shadow);
   u.path=this.pathTo(u,c);u.goal=c;u.smokeRun={until:this.time+14,cloud:screen};
  }
  if(u.path.length){u.posture='crouch';u.intent='Using the smoke: getting out of the open';return true;}
 }
 if(u.smokeRun&&(!u.path.length||this.time>u.smokeRun.until))u.smokeRun=null;
 if(threat&&!u.path.length&&this.time>(u.crawlCheckAt||0)){
  u.crawlCheckAt=this.time+4;
  if(!this.protectedAt(u,threat)){
   let c=this.findCover(u,threat,u,{radius:SOLDIER.crawlTo});
   /* A beaten zone is somewhere to leave, not to lie in. Nothing within a few metres, and flat on
      the ground he is still in the gun's view: he looks further for any fold that covers a man lying
      down, and would rather it were behind him than in front. Lying still in the open until the fire
      eased was lying still until he was hit — a machine gun in a trench at a hundred metres killed ten
      men one after another that way in the first campaign attack of one seed. */
   if((!c||dist(c,u)<=.8)&&!this.protectedAt(u,threat,'prone')){
    const d=dist(u,threat)||1,back={x:u.x-(threat.x-u.x)/d*6,y:u.y-(threat.y-u.y)/d*6};
    c=this.findCover(u,threat,back,{radius:SOLDIER.crawlFar,posture:'prone'});
    if(c&&dist(c,u)>.8){u.path=this.pathTo(u,c);u.goal=c;u.intent='Pinned in the open: crawling out of the fire';return true;}
   }
   else if(c&&dist(c,u)>.8){u.path=this.pathTo(u,c);u.goal=c;u.intent='Pinned: crawling into cover';return true;}
  }
 }
 if(!u.path.length)u.intent='Pinned: flat and waiting for it to ease';
 if(threat)u.fireAt=null;
 /* Flat behind something and not getting up: the one thing he can still do is put his weapon over it and
    fire without looking — which a frightened man does a lot, and a trained one mostly when they are close. */
 if(threat&&!u.path.length&&this.blindFire)this.blindFire(u,threat);
 return true;
};

/* A cloud he can use: thrown smoke near him, on the gun's side of him, and close enough to the gun's
   line that a few steps put him behind it. Returns the cloud, or null. */
P.smokeScreen=function(u     ,threat     ){
 let best=null,score=Infinity;
 const dx=threat.x-u.x,dy=threat.y-u.y,l2=dx*dx+dy*dy||1,toGun=Math.sqrt(l2);
 for(const s of this.smokes||[]){
  if(!s.thrown||s.r<1.5)continue;
  const near=dist(s,u);
  if(near>18||dist(s,threat)>toGun+2)continue;
  const t=clamp(((s.x-u.x)*dx+(s.y-u.y)*dy)/l2,0,1);
  const off=Math.hypot(u.x+dx*t-s.x,u.y+dy*t-s.y);
  if(off>s.r*1.3+1.5)continue;
  const v=off/s.r+near*.02;
  if(v<score){score=v;best=s;}
 }
 return best;
};

P.errand=function(u     ){
 /* Building a facility the company has paid for: his route is the construction site's business. */
 if(u.facilityWork&&!u.facilityWork.done){if(!u.path.length&&u.facilityWork.state!=='BUILDING')u.posture='crouch';return true;}
 const e=u.errand;
 if(!e)return false;
 /* Going to a casualty. Somebody else has him, or there is nothing left to go to: the errand is
    over. Beside him: he stops there, and the care is looked at on his next think rather than up to
    two seconds later, by which time his slot had walked him away again. */
 if(e.care!=null){
  const v=this.unitById(e.care);
  if(!v||v.dead||v.editorRemoved||v.draggedBy!=null){u.errand=null;u.slotMoved=true;return false;}
  /* Nobody crosses open ground in view of an enemy for a man who is not bleeding out — that is the
     rule for setting off (medical.js), and it holds for a man already on his way when one comes into
     view: his section's drill has him again, rushes and cover and all. A man sent back for the
     wounded in a withdrawal goes anyway. */
  /* (Mates 6.9, mates-close.js, mateCareModel 'errand': the same belief of the way as setting off; false when off.) */
  if((u.seen||[]).length&&!(v.vitals&&v.vitals.bleed>.0025)&&u.fetching!==e.care&&!this.mateWayClear?.(u,v,'errand')){u.errand=null;u.slotMoved=true;return false;}
  if(!u.path.length&&e.at&&dist(u,e.at)<1.5&&this.time<=e.until){u.errand=null;u.slotMoved=true;u.careAt=0;return true;}
 }
 if(this.time>e.until||!u.path.length&&e.at&&dist(u,e.at)<1.5&&!e.stay){u.errand=null;u.slotMoved=true;return false;}
 if(e.stay&&this.time<e.until){
  /* Pushed off the spot he was sent to — out of the way of a vehicle, round a man going past — he goes
     back to it (Field Kit 3.1). */
  if(e.at&&!u.path.length&&dist(u,e.at)>1.6&&this.time>=(u.errandRouteAt||0)){u.errandRouteAt=this.time+1.5;u.path=this.pathTo(u,e.at);}
  u.posture=e.posture||going(this,u);return true;
 }
 /* On his way: he does not crawl twelve metres to a man with nobody shooting at him because he happened
    to be lying down when he set off (Field Kit 3.1). Under fire he keeps low. */
 if(u.path.length&&going(this,u)==='prone'&&u.suppression<.3&&!u.pinned&&(!u.stanceOrder||u.stanceOrder==='auto'))u.posture='crouch';
 return true;
};

P.executeSlot=function(u     ){
 const s=u.slot;
 if(!s){this.considerGrenade(u);return;}
 const far=dist(u,s)>SOLDIER.slotReach;
 const threat=this.soldierThreat(u);
 const melee=this.meleeThreat(u);
 const live=threat&&!melee&&this.time-threat.time<20&&dist(u,threat)<SOLDIER.watchedWithin;
 const forced=this.forcedMan(u);
 /* (On sight 7.395) a push (forced) does not go to ground for fire it can push through, but its men sent to a place to
    fire from are its fire, and fight what they see on the way there like anybody's */
 const fireSlot=s.posture!=='move'&&this.onSightHas(u);
 const close=far&&(!forced||fireSlot)?this.closeThreat(u,s):null;
 if(close){
  u.path=[];u.rush=null;u.slotMoved=true;u.slotPace='walk';
  u.tacticalGoal={x:s.x,y:s.y};
  const sight=this.onSightHas(u),d=dist(u,close),own=!!u.stanceOrder&&u.stanceOrder!=='auto';
  /* Not flat on his belly for something that is walking up to take hold of him: on a knee to shoot, and up
     on his feet once it is close. */
  let posture=own?u.stanceOrder:melee?'stand':close.zombie?'crouch':this.firingPosture(u,close);
  /* (On sight 7.395) ...nor for a rifleman inside thirty metres with nothing to lie behind (ONSIGHT above): flat in
     the open he can see him from his belly, which is all the lowest-posture rule asks, and it is the wrong answer. */
  if(sight&&!own&&posture==='prone'&&d<ONSIGHT.kneelWithin&&!this.protectedAt(u,close,'prone')&&this.viewFrom({x:u.x,y:u.y},close,'crouch'))posture='crouch';
  u.posture=posture;
  u.angle=CinderDMath.atan2(close.y-u.y,close.x-u.x);
  this.firePlan(u,s,false);
  u.intent=sight?'Contact, '+Math.round(d)+' m: stopped to fight him':'Contact close: stopped to deal with it';
  if(sight){u.contactWith=close.id;u.contactAt=this.time;}
  return;
 }
 /* (On sight 7.395) A push with an armed man inside fifteen metres (assaultThreat): one his trunk can hold from his
    way he fires on as he goes, at a walk; one it cannot stops him on his feet, turned to him, until he is dealt with. */
 let pushOn=null;
 if(far&&forced){
  const e=this.assaultThreat(u,s);
  if(e){
   const p0=u.path.length?u.path[0]:s,at=CinderDMath.atan2(e.y-u.y,e.x-u.x);
   if(Math.abs(wrapA(at-CinderDMath.atan2(p0.y-u.y,p0.x-u.x)))<=this.trunkReach(u,'walk'))pushOn=e;
   else{
    u.path=[];u.rush=null;u.slotMoved=true;u.slotPace='walk';u.tacticalGoal={x:s.x,y:s.y};
    u.posture=u.stanceOrder&&u.stanceOrder!=='auto'?u.stanceOrder:'stand';
    u.angle=at;
    this.firePlan(u,s,false);
    u.intent='Pushing in: stopped on his feet for the man '+Math.round(dist(u,e))+' m off';
    return;
   }
  }
 }
 /* (7.310) A shot all but aimed is fired before he moves. A man down and covering whose team was called up went at once,
    his aim tenths of a second from done; moving, with his mark past 25 m, he does not fire (weapons.js), so the aim was
    thrown away and begun again from nothing at his next halt. Within finishAim of the round he stays for it. */
 if(far&&!forced&&!u.path.length&&typeof u.aimTarget==='number'&&this.time<(u.aimReady||0)&&u.aimReady-this.time<=SOLDIER.finishAim&&
  (u.seen||[]).includes(u.aimTarget)){u.intent='Finishing his shot before he moves';return this.firePlan(u,s,false);}
 if(far){
  /* Rushes. Across ground a known enemy can see, a man does not walk: he gets up, runs for
     three or four seconds — about as long as it takes somebody to see him and get a sight on him
     — and goes down again before they have. He comes up somewhere else. */
  /* ...but only across ground that would show him even crouching. Along a bank, a hedge or a wall
     that hides a man bent double he goes at a crouch instead, and does not get up to run (Honours
     2.8: he rushed upright along a sunken lane because it did not hide a man standing, and showed
     his head over it every three seconds). Asked on each think, not each step. */
  if(live&&!forced&&s.posture==='move'){
   if(this.time>=(u.coverCheckAt||0)){
    u.coverCheckAt=this.time+.45;
    const stand=this.protectedAt(u,threat,'stand');
    u.coverAt={stand,crouch:stand||this.protectedAt(u,threat,'crouch')};
   }
  }else u.coverAt=null;
  const cover=u.coverAt;
  /* A man moving so as not to be seen does not get up and sprint: rushes are for ground the enemy is
     already watching him cross. */
  const exposed=live&&s.posture==='move'&&dist(u,s)>5&&!(cover&&cover.crouch)&&!s.stealth;
  /* Ways 7.8 (ways.js): or where the fields say he is seen walking and not crouching (false with the model off). */
  u.crouchAlong=!!(cover&&cover.crouch&&!cover.stand)||!!(this.waysCrouchHere&&this.waysCrouchHere(u));
  if(exposed&&!forced&&u.stanceOrder==='auto'){
   const R=u.rush||(u.rush={up:true,until:this.time+SOLDIER.rushUp[0]+this.random()*(SOLDIER.rushUp[1]-SOLDIER.rushUp[0])});
   if(!R.up){
    /* (Rush 7.132) his seconds down count from when he is down: while his body is still on its way to the ground
       (locomotion.js, 0.96 s from standing) they have not begun, or a man down for a second and a half got up again
       half a second after his chest reached the ground, his weapon still coming to his shoulder (raise.ts). A man held
       off the ground (water to his chest, waters.js) wants another posture and counts at once; and none waits more
       than 2.5 s for it. */
    if(R.rest!=null&&!downYet(u)&&going(this,u)==='prone'&&this.time-R.at<2.5)R.until=this.time+R.rest;
    if(this.time<R.until){u.path=[];u.posture='prone';u.slotPace='walk';u.intent='Down between rushes';return this.firePlan(u,s,false);}
    R.up=true;R.until=this.time+SOLDIER.rushUp[0]+this.random()*(SOLDIER.rushUp[1]-SOLDIER.rushUp[0]);u.slotMoved=true;
   }else if(this.time>R.until){
    R.rest=SOLDIER.rushDown[0]+this.random()*(SOLDIER.rushDown[1]-SOLDIER.rushDown[0])+u.suppression*3;
    R.up=false;R.at=this.time;R.until=this.time+R.rest;
    u.path=[];u.posture='prone';u.intent='Down between rushes';return this.firePlan(u,s,false);
   }
  }else u.rush=null;
  if(u.slotMoved&&this.time>(u.noRouteUntil||0)||!u.path.length&&this.time>(u.slotPathAt||0)){
   u.slotMoved=false;u.slotPathAt=this.time+SOLDIER.repath;
   u.path=this.pathTo(u,s);u.goal={x:s.x,y:s.y};u.tacticalGoal={x:s.x,y:s.y};
   if(!u.path.length&&dist(u,s)<3)u.path=[{x:s.x,y:s.y}];
   /* No way there found: he does not stand re-asking every second and a half. He waits a few
      seconds, and says so. */
   if(!u.path.length&&dist(u,s)>=3){u.noRouteUntil=this.time+8;u.slotPathAt=this.time+8;u.intent='No way through to his position';}
  }
  u.slotPace=u.rush&&u.rush.up?'sprint':s.pace||'walk';
  if(pushOn)u.slotPace='walk';
  if(u.rush&&u.rush.up)u.crouchAlong=false;
  u.posture=u.stanceOrder&&u.stanceOrder!=='auto'?u.stanceOrder:
   s.pace==='slow'||u.crouchAlong||u.suppression>.5&&s.pace!=='sprint'&&!u.rush?'crouch':'stand';
 }else{
  /* A spot worked out to the hand's breadth — behind a tree trunk from the fire (trees.js) — is gone to
     exactly: the last metre off the grid, straight to it. Anywhere else within reach of his slot is his
     slot. */
  /* (On sight 7.395) ...but not with an armed enemy in his sight: that last metre made him a man on the move, who does
     not fire past 25 m (weapons.js) nor turn onto a man off his way (senses.js), and crawled on his belly it took three
     seconds (Hidde Tjepkema, seed 56675947 at 60 s). He fights from where he is and steps into it after. */
  const fine=(s.x%1||s.y%1)&&dist(u,s)>.2&&!this.blocked(s.x,s.y,.23)&&
   !(this.onSightHas(u)&&this.armedInSight(u));
  u.path=fine?[{x:s.x,y:s.y}]:[];u.slotMoved=false;u.slotPace='walk';u.rush=null;
  u.tacticalGoal={x:s.x,y:s.y};
  const seen=(u.seen||[]).length?this.entity(u.seen[0]):null;
  const look=seen||(s.fire&&s.fire.at)||s.face||null;
  let down=false;
  if(u.stanceOrder&&u.stanceOrder!=='auto')u.posture=u.stanceOrder;
  else if(melee)u.posture='stand';
  else if(live&&!forced){u.posture=this.peekPosture(u,threat,look,s);down=!!u.coverDown;}
  else if(s.posture==='low')u.posture=seen?this.firingPosture(u,seen):'prone';
  else{
   /* Nothing about that he knows of: he watches what he was put there to watch — round the corner, if
      that is the only way he can see it from here. */
   const up=look&&this.comeUp?this.comeUp(u,look):undefined;
   const sees=up?up.posture:look&&up===undefined?this.viewPosture(u,look):null;
   if(up)this.keepLow(u,up);   // (Quarters 7.424) no higher than he must
   u.posture=sees||'crouch';
   if(look&&!sees&&this.cornerPlan)this.setLean(u,this.cornerPlan(u,look,going(this,u)),look);
  }
  if(look&&!seen)u.angle=CinderDMath.atan2(look.y-u.y,look.x-u.x);
  this.firePlan(u,s,far);
  /* Down behind his cover with an enemy he knows is there: he may put his weapon up and fire without looking. */
  if(down&&this.blindFire)this.blindFire(u,threat);
  return;
 }
 this.firePlan(u,s,far);
 if(pushOn)u.intent='Pushing in, firing as he goes at the man '+Math.round(dist(u,pushOn))+' m off';
};
/* HEAD DOWN (7.409). A man who has found the height he can see from with his chest behind something is in good cover, and
   his head is over the edge of it: the line he looks along is the line he is looked back along. Until this edition that
   was the end of it. The sill hid his chest, so the battle called him covered; he could see, so he had no reason to move;
   and he knelt there with his face in the window however many rounds came through it. A marksman in a place he was given
   was worse off: his own drill (marksmanship.ts) put him back up when being pinned had put him flat.
   What shows of him decides it (ai-section.ts hiddenAt), not what he is behind. If something of him shows where he looks
   from, and nothing would show lower down:
     - while it is quiet he stays up. Only his head is out, he is there to look and to shoot, and nobody is shooting back.
     - when rounds are coming in (`under`, the suppression at which the rest of this file has him keep his head down) he
       goes down, as late as his training and his nerve make him: 0.25 + 2.5 (1 - k)^2 (1 + f) s, the same lateness with
       which he lets go of a handset (hands.ts slowToAct): a trained man at once, a raw one two seconds after he should.
     - down there he has the turns any man behind cover has (peekDown, and longer the heavier the fire), and comes up for a
       look and a shot (peekUp) unless he is pinned, or has a handset at his ear, and cannot shoot, with rounds still
       coming in.
   A man whom nothing lower would hide is where he was: he fights from there. Mark 'headdown'. */
const HEADDOWN     =S.headDownModel={on:true,
 under:.3,         // suppression from which rounds are coming in
 late:.6,          // s, for a battle without the hands (hands.ts slowToAct)
 stats:{downs:0,ups:0}};
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('headDownModel'))L.push('headDownModel');}
if(S.mindMark)S.mindMark({key:'headdown',label:'Keeps his head down',edition:'7.409',date:'2026-12-22',model:HEADDOWN,
 what:'A man whose head shows over what hides the rest of him, from the height he sees from, stays up while it is quiet and gets down behind it when rounds are coming in, sooner the better trained he is, and comes up again to look and shoot by turns; a marksman in a place he was given does the same, and stays flat while he is pinned.'});
P.headDownHas=function(u     ){return HEADDOWN.on===true&&(!this.mindHas||this.mindHas(u,'headdown'));};
/* The posture to be in now, for a man who sees `look` from the height `at`: `at`, or lower behind his cover. Null when
   getting lower would hide him no better, and the question is not his. */
P.headDown=function(u     ,look     ,at     ){
 if(!look||at==='prone'||!this.headDownHas(u))return null;
 const sup=u.suppression||0,hot=sup>HEADDOWN.under;
 let K=u.peek;
 /* (quiet: he is up, and there is nothing to ask the ground. Only rounds put a man down here: one who was biding his time
    behind other cover when he came to this place looks from it, and one whom rounds put down has his turn out first. His
    turns elsewhere are not touched: till rounds come in, he is the man he was) */
 if(!hot&&!(K&&!K.up&&K.byFire)){if(K)K.hotAt=null;return at;}
 if(this.hiddenAt(u,look,at))return null;
 const low=at==='stand'&&this.hiddenAt(u,look,'crouch')?'crouch':this.hiddenAt(u,look,'prone')?'prone':null;
 if(!low)return null;
 const now=this.time,h=u.hands,talking=!!h&&h.act==='radio'&&!h.yielded;
 /* (the first rounds, with him up and looking: his lateness runs from now) */
 if(!K)K=u.peek={up:false,since:now,until:now};
 if(hot&&K.hotAt==null){K.hotAt=now;if(K.up||!K.byFire){K.up=true;K.since=now;K.until=now+(this.slowToAct?this.slowToAct(u):HEADDOWN.late);}}
 if(K.up){
  if(now>K.until){
   K.up=false;K.byFire=true;K.until=now+SOLDIER.peekDown[0]+this.random()*(SOLDIER.peekDown[1]-SOLDIER.peekDown[0])+sup*6;HEADDOWN.stats.downs++;
  }
 }else if(talking&&hot)K.until=Math.max(K.until,now+1);
 else if(now>K.until&&sup<SOLDIER.pinned){
  K.up=true;K.byFire=false;K.since=now;K.until=now+SOLDIER.peekUp[0]+this.random()*(SOLDIER.peekUp[1]-SOLDIER.peekUp[0])*(u.weapon==='MG'?1.6:1);HEADDOWN.stats.ups++;
 }
 return K.up?at:low;
};
/* Up to look and shoot, down to live. In a position with cover, a man stays at the height that
   protects him and comes up to the height that lets him see for a few seconds at a time — longer
   if he is getting rounds off and nobody is getting them back at him, shorter the heavier the
   fire. With no cover at all he lies flat, which is the only protection there is. */
/* Round the side, rather than over the top, when he can: behind a corner, a door frame or the end of a wall
   he leans out past the edge to look (corners.js), which shows a head and a shoulder where coming up over
   the top shows a man from the chest up. Same rhythm either way: out to look and shoot, back in to live.
   `u.coverDown` says he is down behind it this think, which is when he might fire blind over it. */
const ORDER     ={prone:0,crouch:1,stand:2};
const BIPOD=new Set(['MG','MARKSMAN','SNIPER','ANTIMAT']);
P.peekPosture=function(u     ,threat     ,look     ,s     ){
 u.coverDown=false;
 /* (Kick and port 7.125) when this was last decided: nothing in a step reads it; the drawing's port carry (hands.js
    carryOf) believes coverDown only while it is fresh, since nothing clears it when he leaves his place */
 u.coverDownAt=this.time;
 const cover=this.protectedAt(u,threat,'crouch')?'crouch':this.protectedAt(u,threat,'prone')?'prone':null;
 /* (Quarters 7.424) the lowest he can see AND shoot from, by his own height (come-up.ts); where he can only see from there,
    the end of it is asked about first (plan, below) */
 const up=look&&this.comeUp?this.comeUp(u,look):undefined;
 const sees=up?up.posture:look&&up===undefined?this.viewPosture(u,look):null;
 const view=look?sees||'crouch':'crouch';
 if(!cover)return u.suppression>.15||s.posture==='low'?'prone':view==='stand'?'crouch':view;
 const plan=look&&!(sees&&ORDER[sees]<=ORDER[cover])&&this.cornerPlan&&!(cover==='prone'&&(this.hasBipod&&this.hasBipod(u)!=null?this.hasBipod(u):BIPOD.has(u.weapon)))?
  this.cornerPlan(u,look,cover):null;
 if(!plan&&ORDER[view]<=ORDER[cover]){
  /* (Head down 7.409) his chest is hidden where he sees from; his head may not be */
  const at=sees?this.headDown(u,look,view):null;
  if(at&&at!==view){u.coverDown=true;u.intent='In cover: keeping his head down';return at;}
  u.coverDown=!sees;return view;
 }
 const P_=u.peek||(u.peek={up:false,until:this.time+this.random()*2});
 const firing=this.time-(u.shotAt??-99)<1.2;
 if(P_.up){
  if(this.time>P_.until&&!(firing&&u.suppression<.3&&this.time-P_.since<SOLDIER.peekMax)){
   P_.up=false;P_.until=this.time+SOLDIER.peekDown[0]+this.random()*(SOLDIER.peekDown[1]-SOLDIER.peekDown[0])+u.suppression*6;
   /* Down again: next time, somewhere else, if he knows to (corners.js). */
   if(this.peekShift)this.peekShift(u,threat,look,s,cover);
  }
 }else if(this.time>P_.until&&u.suppression<SOLDIER.pinned){
  /* (Quarters 7.424) where his gun would not clear it from his full height he goes to an end of it first, and leans */
  const round=!!(up&&!up.gun&&!plan&&this.peekShift);
  if(round&&!u.peekSpot)this.peekShift(u,threat,look,s,cover);
  if(!(round&&u.peekSpot&&this.toPeekSpot(u,s))){
   P_.up=true;P_.since=this.time;P_.until=this.time+SOLDIER.peekUp[0]+this.random()*(SOLDIER.peekUp[1]-SOLDIER.peekUp[0])*(u.weapon==='MG'?1.6:1);
  }
 }
 if(!P_.up){
  u.intent=u.suppression>.3?'In cover: keeping his head down':'In cover, watching for the next chance';
  u.coverDown=!(this.toPeekSpot&&this.toPeekSpot(u,s));
  /* (Head down 7.409) ...and all of it: kneeling behind something that hides his chest and half his face, with rounds
     coming in, he lies down behind it if that hides the rest */
  if(cover==='crouch'&&u.coverDown&&u.suppression>HEADDOWN.under&&this.headDownHas(u)&&this.headShows(u,look||threat,'crouch')&&this.hiddenAt(u,look||threat,'prone'))return'prone';
  return cover;
 }
 if(plan){this.setLean(u,plan,look);u.intent='Leaning out round the edge of his cover';return cover;}
 if(up)this.keepLow(u,up);
 return view;
};
P.firePlan=function(u     ,s     ,far     ){
 /* Fire. Area fire is only ever what he does when he cannot see anybody, and never while he is
    walking: a moving man withholds unaimed fire at range, which the weapon layer already knows. */
 /* ...and never with a pistol: fifteen rounds is not a weight of fire, and a duellist who laid his on the
    crate the other man had gone behind was out of ammunition when he came round it (Combined Arms 3.0). */
 /* (Heard twice 7.325) ...and never on a place only one of his section's men heard, or a crack's guess: he watches it. */
 const guess=!!(s.fire&&s.fire.mode==='area'&&s.fire.at&&this.firmFire&&!this.firmFire(u,s.fire.at));
 /* (On sight 7.395) ...and never on the place where a man of theirs lies at his own wounds, held at gunpoint
    (covered.ts): rounds laid there are rounds into him */
 const held=!!(s.fire&&s.fire.mode==='area'&&s.fire.at&&this.heldNear&&this.heldNear(u,s.fire.at));
 if(s.fire&&s.fire.mode==='area'&&s.fire.at&&!guess&&!held&&!u.conserving&&!far&&u.weapon!=='PISTOL'&&u.activeSlot!=='secondary'){
  /* A man laying fire on a position keeps his point of aim on it: the report it came from moves by
     metres every time somebody says it again, and every move was a new target — so he began aiming
     again from nothing, and never fired (Honours 2.8). He re-lays when it has really moved. */
  const at=s.fire.at;
  if(!u.fireAt||typeof u.fireAt.id!=='string'||!u.fireAt.id.startsWith('area:')||dist(u.fireAt,at)>9)
   u.fireAt={x:at.x,y:at.y,id:'area:'+u.squad+':'+Math.round(at.x)+':'+Math.round(at.y)};
 }else u.fireAt=null;
 u.roe=s.fire&&s.fire.mode==='hold'?'hold':(u.roeOrder||'free');
 const down=u.rush&&!u.rush.up||u.peek&&!u.peek.up&&!far;
 if(!down){
  if(guess&&!u.seen.length&&!far)u.intent='Watching where it was heard, not firing on a guess';
  else if(s.why&&(!u.seen.length||far))u.intent=far&&u.crouchAlong?'Keeping low along the cover: '+s.why.charAt(0).toLowerCase()+s.why.slice(1):s.why;
  else if(u.seen.length&&!far&&this.holdsAt&&u.seen.every((id     )=>{const e=this.entity(id);return !e||e.team===u.team||this.holdsAt(u,e);}))u.intent='Holding his fire: the man he sees has his hands on his own wounds';
  else if(u.seen.length&&!far)u.intent=s.fire&&s.fire.lifted?'Fire lifted: aimed shots only, clear of our assault':u.leanTo?'Engaging round the edge of his cover':'Engaging from his position';
 }
 if(s.grenade||!far)this.considerGrenade(u);
};

P.setup=function(){setup.call(this);this.grenades=[];for(const u of this.units)this.initGrenades(u);};
P.step=function(dt     ){
 if(this.result)return;
 step.call(this,dt);
 this.stepGrenades(dt);
};
})();
