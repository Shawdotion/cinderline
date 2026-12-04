/* GENERATED from src/reckon.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Reckoning 6.7.2 — THE LEADER'S RECKONING (S.reckonModel, S.wayOutModel).

   Among the infected a leader ran his job on the order he was given and nothing else. A quiet team stayed quiet with
   two hundred of them hunting it, crept and halted and went to ground until the crew it had come for were bitten and
   turned; a platoon held the relay while the county walked in, and no mission could be given up before the clock.
   Measured on 6.7.1: the downed crew lost in six battles of six at the week-old stage, reached once, at 1,126 s; the
   relay overrun in four of four with no aircraft ever called; nobody brought home.

   What a leader believes now comes only from what reaches him, and settles and lags as beliefs do:
   - FOUND (sec.rk.comp): his men have seen them hunting or closing (H, distinct ones in the last minute), the section has
     fired (F), one of his men has been held or bitten (G). E = H + 2F + 3G against a threshold that is his temper, not
     dice: θ = 2(1 + (1 − q)(steady − fear)), so the trained reader reads it at 2 whatever he feels, a calm novice late
     (3.6), a frightened one at once (about 1). It clears only after no hunter has come for as long as they take to
     settle (30 + 37q s; the infected calm in 45-90), and once the section has moved 40 m off or lain up.
   - URGENT (lam): bites a second to the people the men came for, from what reaches him: the crew's survival radio
     (firing, held, bitten), their pistols heard, one of the people seen held. A novice half-hears it: lam (0.4 + 0.6q).
   q is the leader's training, discipline and composure (withdraw.js's measure, and the nerve), and every call he makes
   is practice (+0.02, to +0.1).

   What the beliefs drive: a section that believes itself found drops the quiet (its doubled weight on a shot, ROE hold,
   the creep, the halts) and walks with weapons free, and runs when the bites the people are taking outweigh what
   running costs; going quietly is charged the time it takes (melee-mind.js's sum: Htime), and a shot is not charged for
   what is already coming (awake). Each man covers the nearest one hunting or closing on him that his rifle can beat,
   as soon as his eyes acquire it (u.coverZ, 0.2-1.5 s after he first sees it), and a section that believes itself found
   carries its rifles up (u.rkUp); a man at the low ready pays the mount on his first shot. The crew hold their fire
   until one is on them, and say on the radio what is happening.

   THE RECKONING (S.wayOutModel). Every 4-8 s the man in charge (the company commander, the section leader, the man on
   his own) reckons whether the job can still be done: the route over the progress he has seen them make (a novice
   assumes a walk), the work left, the way back, against the clock, the time before what is coming outnumbers what his
   men can put down, and the rounds. R = need / the least of those; past 1.15 (the player's stance moves it: 1.5
   aggressive, 0.9 defensive) for long enough to trust it (10 + 50(1 − q) s) the job is unlikely. The novice sees only his
   own section's count, and calls it at the grab. Then: PULL BACK (80-150 m back toward our edge, lie up until they
   settle, and go again, when that still fits the clock: twice at most), or CALL IT OFF, by air if the aircraft has
   tries left and can be there before they could walk out (a leader who knows the rotor draws them picks open ground
   with fewer of them about), else on foot to our edge. Under the player's reins the leader says what he means to do and
   does it after a few seconds unless told PRESS ON; CALL IT OFF is the player's own, always.

   Figures are EST unless cited; nothing is calibrated to a result. Off (either switch .on false), nothing is read or
   written: every hook below asks first. */
(function(root){
'use strict';
const Sim=root.CinderSim;if(!Sim)return;
const {Simulation:S,dist,clamp}=Sim,P=S.prototype;

const RK=S.reckonModel||(S.reckonModel={on:true});
Object.assign(RK,{
 window:60,close:35,                 // s a sighting, a shot, a grab is remembered; m inside which a hunter counts
 theta:2,                            // E at which the trained leader believes his section found
 settle:[30,37],moved:40,            // s without a hunter (30 + 37q) and m moved off before he believes it lost them
 practice:{each:.02,most:.1},        // q a call adds, and the most practice adds
 urgent:{held:.05,firing:.01,keep:20,run:.25,clear:.5,fatigue:.6,walk:1.3,dash:3.5},  // bites/s; s a report holds; the run rule
 crew:{near:15,again:10},            // m inside which the crew fire; s before the same call is made again
 cover:{most:60,least:20,see:[.2,1.3]},  // m; s to acquire: 0.2 + 1.3 (1 - acquisition)
 stats:{found:0,cleared:0,ran:0,covered:0,calls:0,mounts:0}
});
const WO=S.wayOutModel||(S.wayOutModel={on:true});
Object.assign(WO,{
 every:[4,4],judge:10,hold:[10,50],  // s between reckonings (4 + 4(1 - q)); s of picture first; s held (10 + 50(1 - q))
 m:{balanced:1.15,aggressive:1.5,defensive:.9},grab:.6,again:1.25,tries:2,
 r:{nominal:1,least:.05,span:120},   // m/s a novice assumes; the least observed; s it is observed over
 rally:{dirs:12,cone:Math.PI/3,near:80,far:150,inside:8,arrive:8,most:150},
 edge:4,                             // m from our edge's line (the outbreak's exit) at which a man walking out is out
 ask:8,                              // s a leader under the player's reins waits for PRESS ON before he acts
 stats:{verdicts:0,asks:0,pulls:0,off:0,air:0,walk:0,pressOn:0}
});
for(const n of ['reckonModel','wayOutModel']){const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes(n))L.push(n);}
/* Outfix 6.7.6 — A RATE IS WHAT HAS BEEN SEEN (S.rateSeenModel). The reckoning's "coming against going down" is each
   section's own count over its last 30 s as a minute's worth (withdraw.js wdPic), and in a fight's first seconds that is
   the rush: the dormant crowd round the relay waking at once, all arriving and few down yet, read as 37-111 a minute
   against 7-60 (6.7.5, seeds 1-5). The reckoner took it as the flow for the rest of the job, made them overrun in 95-200 s
   against the six minutes the mast needs, and the platoon was called off at 70-180 s, 96-132 m short of the mast, on
   every seed (traced on seed 1 with the way out off: R 6.2 at first contact, 1.1 ten seconds on, under 0.8 from thirty
   seconds on until they were at the mast). The section itself does not trust a rate before it has watched it (withdraw.js
   `judged`); now the reckoner counts a section's rates once its fight has been seen for as long as his experience has
   him wait (q of the window: the whole of it for the best, a few seconds for a novice), and until then only those coming
   at it now. The novice still reckons on his own section as he sees it, and on all but the first seconds of the rush,
   which is how a novice calls it off at the first rush. */
const RS=S.rateSeenModel||(S.rateSeenModel={on:true,stats:{fresh:0,held:0}});
RS.window=()=>{const W=S.withdrawModel;return W&&W.picture&&W.picture.window||30;};
{const L=S.outFixSwitches||(S.outFixSwitches=[]);if(!L.includes('rateSeenModel'))L.push('rateSeenModel');}
/* Outfix 6.7.6 — AT THE WORK, NO WAY LEFT TO IT (S.atWorkModel). The time the job needs is the way to the work at the
   rate seen, the work, and the way back. Held, the platoon round the mast is at the work, but its centre is a few metres
   off the mast and its rate toward it is nothing (it is not going anywhere): 18 m at the least rate, 0.05 m/s, was six
   minutes added to the two the mast still needed (6.7.6 traced, relay seed 5: held 240 s, called off with "18 m in 10:26
   needed, 2:42 to do it in"). At the mast, the way to it is none. */
const AW=S.atWorkModel||(S.atWorkModel={on:true});
{const L=S.outFixSwitches||(S.outFixSwitches=[]);if(!L.includes('atWorkModel'))L.push('atWorkModel');}
/* The edition's five, so a proof can switch the whole of it off: SWITCHES_OFF=@reckon. */
S.reckonSwitches=['raiseReleaseModel','reckonModel','wayOutModel','operatorPushModel','holdWayOutModel'];

const on=()=>RK.on===true;
const D=()=>root.CinderDMath;
const army=(O     )=>!!O&&!O._fn&&O.side!=='police';
const standing=(u     )=>!!u&&u.alive&&!u.dead&&!u.incapacitated&&!u.editorRemoved&&!u.lifted&&!u.zombie;
/* The men who are going: not the crew a recovery has not reached yet (they stay at their wreck and walk nowhere), and
   not the people (rkPicture's own count). */
const going=(L     )=>L.filter((u     )=>!(u.crew&&!u.crewJoined)&&!u.civilian);
function closing(u     ,v     ,d     ){
 if(d<6)return true;
 const sp=v._speed||0;if(sp<.3)return false;
 const a=v._travel!=null?v._travel:v.angle||0,bx=u.x-v.x,by=u.y-v.y;
 return(D().cos(a)*bx+D().sin(a)*by)/(d||1)>.6;
}
/* The leader's quality: his training, discipline and composure, and the calls he has made. */
function qOf(sim     ,u     ){
 const p=sim.ensurePerson?sim.ensurePerson(u):null;if(!p)return .5;
 const sk=p.skills||{},tr=p.traits||{};
 const disc=sk.discipline??tr.discipline??.5,comp=sk.composure??tr.composure??.5;
 return clamp(((p.training??.5)+disc+comp)/3+Math.min(RK.practice.most,RK.practice.each*(p.reckonings||0)),0,1);
}
S.reckonQuality=qOf;
const nameOf=(sim     ,u     )=>{const p=sim.ensurePerson?sim.ensurePerson(u):null;return p&&p.name||'The leader';};
const centre=(men     )=>{let x=0,y=0;for(const u of men){x+=u.x;y+=u.y;}return{x:x/men.length,y:y/men.length};};
const clock=(s     )=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};

/* ---- the threshold, pure (for the test) --------------------------------------------------------------------------- */
S.reckonTheta=(q     ,fear     )=>clamp(RK.theta*(1+(1-q)*((1-fear)-fear)),1,4);

/* ---- beliefs, once a second ---------------------------------------------------------------------------------------- */
P.rkSectionMen=function(key     ){
 const list=this.sectionMembers?this.sectionMembers(key):this.units.filter((u     )=>u.squad===key);
 return list.filter((u     )=>standing(u)&&u.team===0&&!u.civilian&&!(u.crew&&!u.crewJoined));
};
P.rkBeliefs=function(){
 const O=this.outbreak,t=this.time,SA=this.sectionAI||{};
 const R=O.rk||(O.rk={pulls:0,ask:null,verdict:null,pull:null,next:0,since:null,bad:null,pressedR:null,track:[],hist:[],heard:{}});
 /* what reaches every leader: the crew's radio */
 const people=O.mission==='recover'?O.crew:O.mission==='rescue'?O.civilians:[];
 for(const c of O.crewCalls||[])if(t-c.t<RK.urgent.keep){const h=R.heard[c.id];if(!h||h.t<=c.t)R.heard[c.id]={t:c.t,what:c.what,radio:true};}
 /* the force's progress to the work, for the reckoning's rate */
 const team=(this.soldiersNow?this.soldiersNow():this.units.filter((u     )=>u.team===0&&standing(u)&&!u.civilian)).filter((u     )=>!(u.crew&&!u.crewJoined));
 const goal=this.outbreakGoal?this.outbreakGoal():null;
 if(team.length&&goal&&(!R.track.length||t-R.track[R.track.length-1].t>=10)){
  R.track.push({t,d:dist(centre(team),goal)});while(R.track.length&&t-R.track[0].t>WO.r.span+10)R.track.shift();
 }
 for(const q of this.squads||[]){
  if(q.team!==0)continue;
  const sec=SA[q.key];if(!sec)continue;
  const men=this.rkSectionMen(q.key);if(!men.length)continue;
  const lead=this.sectionLeader&&this.sectionLeader(q.key)||men[0];
  /* the quiet is counted from when he first reckons it: nothing came for the section before it was here to see */
  const rk=sec.rk||(sec.rk={comp:false,at:null,since:null,lastHunt:t,seen:new Map(),fired:-99,grabbed:-99,q:.5,fear:0,theta:2,E:0,H:0,lam:0,lamBel:0,r0:null,lain:false,track:[]});
  const c=centre(men);
  /* H: the distinct ones his men have seen hunting or closing on them within `close`, in the last minute */
  let fresh=false;
  for(const u of men){
   for(const L of [u.seen,u.sighted])if(L)for(const id of L){
    const z=this.entity(id);if(!z||!z.zombie||!z.alive||z.dead)continue;
    const d=dist(u,z);if(d>RK.close)continue;
    if(z.zs&&z.zs.mode==='HUNT'||closing(u,z,d)){rk.seen.set(id,t);fresh=true;}
   }
   /* a shot of this battle's: every man is made with shotAt -10 (sim.js), which read as a section that had just fired */
   if(u.shotAt>=0&&u.shotAt>rk.fired)rk.fired=u.shotAt;
   const held=this.gripsOn&&this.gripsOn(u).some((g     )=>g&&g.held===u.id);
   if(held||u.bittenAt!=null&&t-u.bittenAt<1.5)rk.grabbed=t;
  }
  for(const [id,at] of rk.seen)if(t-at>RK.window)rk.seen.delete(id);
  if(fresh)rk.lastHunt=t;
  const H=rk.seen.size,F=t-rk.fired<RK.window?1:0,G=t-rk.grabbed<RK.window?1:0;
  rk.q=qOf(this,lead);rk.fear=this.meleeFear?this.meleeFear(lead):0;
  rk.theta=S.reckonTheta(rk.q,rk.fear);rk.H=H;rk.E=H+2*F+3*G;
  /* his section's rate to the work, and the rate it had before it was found (r0) */
  if(goal&&(!rk.track.length||t-rk.track[rk.track.length-1].t>=10)){rk.track.push({t,d:dist(c,goal)});while(rk.track.length&&t-rk.track[0].t>WO.r.span+10)rk.track.shift();}
  if(!rk.comp&&rk.E>=rk.theta){
   rk.comp=true;rk.at=c;rk.since=t;rk.lain=false;RK.stats.found++;
   if(rk.r0==null)rk.r0=rateOf(rk.track,t);
   this.log?.(q.key+' / FOUND',nameOf(this,lead)+': they know we are here ('+H+' coming'+(F?', we have fired':'')+(G?', a man taken hold of':'')+'). Weapons free, moving.');
  }else if(rk.comp){
   if(sec.wdLie)rk.lain=true;
   const settle=RK.settle[0]+RK.settle[1]*rk.q;
   if(t-rk.lastHunt>=settle&&(dist(c,rk.at)>=RK.moved||rk.lain)){
    rk.comp=false;RK.stats.cleared++;
    this.log?.(q.key+' / QUIET',nameOf(this,lead)+': nothing has come for '+Math.round(t-rk.lastHunt)+' s. Quiet again.');
   }
  }
  /* URGENT: the people the men came for, from what reaches this leader */
  let lam=0;
  for(const id of people){
   const v=this.unitById(id);if(!v||v.dead||v.lifted||v.editorRemoved)continue;
   let h=R.heard[id];
   /* a pistol heard (within 120 m: a pistol's carry), or one of them seen in their hands */
   if(v.crew&&!v.crewJoined&&t-(v.shotAt??-99)<2&&dist(c,v)<120)h=R.heard[id]={t,what:h&&h.what==='held'&&t-h.t<5?'held':'firing'};
   if(this.gripsOn&&this.gripsOn(v).some((g     )=>g&&g.held===v.id)&&men.some((u     )=>dist(u,v)<30))h=R.heard[id]={t,what:'held'};
   if(h&&t-h.t<RK.urgent.keep)lam+=h.what==='held'||h.what==='bitten'?RK.urgent.held:RK.urgent.firing;
  }
  rk.lam=lam;rk.lamBel=lam*(.4+.6*rk.q);
 }
};
/* Progress toward the work, m/s, over what is kept of a track (null with under 30 s of it). */
function rateOf(track     ,t     ){
 if(track.length<2)return null;
 const a=track[0],b=track[track.length-1];
 if(b.t-a.t<30)return null;
 return(a.d-b.d)/(b.t-a.t);
}
P.rkComp=function(key     ){if(!on())return false;const s=this.sectionAI&&this.sectionAI[key];return!!(s&&s.rk&&s.rk.comp);};

/* ---- the crew (outbreak.js thinkCrew) ------------------------------------------------------------------------------ */
P.reckonCrew=function(u     ){
 if(!on())return;
 const O=this.outbreak;if(!army(O))return;
 const t=this.time;
 let close=false;
 const look=(z     )=>{if(close||!z.zombie||!z.alive||z.dead)return;const d=dist(u,z);if(d<=RK.crew.near&&closing(u,z,d))close=true;};
 if(this.forInfectedNear)this.forInfectedNear(u.x,u.y,RK.crew.near,look);else for(const z of this.units)look(z);
 const held=!!(this.gripsOn&&this.gripsOn(u).some((g     )=>g&&g.held===u.id));
 u.roe=close||held?'free':'hold';
 const what=held?'held':u.bittenAt!=null&&t-u.bittenAt<2?'bitten':t-(u.shotAt??-99)<2?'firing':null;
 if(!what)return;
 const last=(O.crewLast||(O.crewLast={}))[u.id];
 if(last&&last.what===what&&t-last.t<RK.crew.again)return;
 O.crewLast[u.id]={t,what};
 const calls=O.crewCalls||(O.crewCalls=[]);calls.push({t,what,id:u.id});if(calls.length>40)calls.shift();
 if(what!=='firing')this.log?.('CREW / RADIO',(this.ensurePerson?this.ensurePerson(u).name:'The crew')+': '+(what==='held'?'one of them has me!':'I\'m bitten.'));
};

/* ---- the men, twice a second: cover, carry, the orders a found section moves under ---------------------------------- */
P.rkMen=function(){
 const O=this.outbreak,t=this.time,SA=this.sectionAI||{};
 const list=this.units.filter((u     )=>u.team===0&&standing(u)&&!u.civilian&&!(u.crew&&!u.crewJoined));
 const goal=this.outbreakGoal?this.outbreakGoal():null;
 for(const u of list){
  const sec=SA[u.squad],rk=sec&&sec.rk;
  const comp=!!(rk&&rk.comp)||!!(u.isOperator&&this.rkTaskComp(u));
  u.rkUp=comp;
  /* cover: the nearest he has seen hunting or closing that his rifle beats, once his eyes have it */
  const pl=u._zfp&&t-u._zfp.t<2?u._zfp.plan:null,tau=pl&&pl.tau||.6,ph=pl&&pl.ph||.3;
  let best=null,bd=Infinity;
  for(const L of [u.seen,u.sighted])if(L)for(const id of L){
   const z=this.entity(id);if(!z||!z.zombie||!z.alive||z.dead)continue;
   const d=dist(u,z),vs=Math.max(1,z._speed||0),R=Math.min(RK.cover.most,Math.max(RK.cover.least,vs*tau/Math.max(.05,ph)*2));
   if(d>R||d>=bd)continue;
   if(!(z.zs&&z.zs.mode==='HUNT')&&!closing(u,z,d))continue;
   best=z;bd=d;
  }
  const own=!u.manual&&!u.possessed&&!u.isOperator;
  if(!best){u.coverZ=null;u._coverSeen=null;}
  else{
   const S0=u._coverSeen;
   if(!S0||S0.id!==best.id)u._coverSeen={id:best.id,t};
   const p=this.ensurePerson?this.ensurePerson(u):null,acq=p&&p.skills?clamp(p.skills.acquisition??.5,0,1):.5;
   if(t-u._coverSeen.t>=RK.cover.see[0]+RK.cover.see[1]*(1-acq)){
    if(u.coverZ!==best.id)RK.stats.covered++;
    u.coverZ=best.id;
    /* the bore on it: he faces it as he goes (locomotion.js's held face), unless he is shooting something else */
    if(own){u.holdFace=D().atan2(best.y-u.y,best.x-u.x);u._rkFace=u.holdFace;}
   }
  }
  /* the held face is the cover's: it goes with the cover, or when he is no longer his own man to hold it (the player's
     reins, possession, an operator's task), whichever comes first. Kept, he walked looking along a dead one's bearing.
     A face cqc.js has given him since is cqc's. */
  if(u._rkFace!=null&&(u.coverZ==null||!own)){if(u.holdFace===u._rkFace)u.holdFace=null;u._rkFace=null;}
  /* a quiet team found walks with its weapons free, and runs when the people it came for need it to */
  if(!O.stealth||u.manual||u.possessed||u.isOperator||u.dashing||u.errand&&u.errand.care!=null)continue;
  const lb=rk?rk.lamBel:0,Dg=goal?dist(u,goal):0,U=RK.urgent,fig=lb*Dg*(1/U.walk-1/U.dash);
  const run=fig>U.run&&(u.fatigue||0)<U.fatigue&&(comp||fig>U.clear);
  if(comp||run){
   u.roeOrder='free';u.stanceOrder='auto';u.quietAt=t+2;
   if(run){if(u.paceOrder!=='run')RK.stats.ran++;u.paceOrder='run';}else u.paceOrder='walk';
   if(u.errand&&(u.errand.why==='halt'||u.errand.why==='freeze'))u.errand=null;
  }
 }
};

/* ---- the quiet sum's two terms (melee-mind.js goQuiet) --------------------------------------------------------------- */
P.reckonQuietTerms=function(u     ,i     ){
 if(!on())return null;
 const O=this.outbreak;if(!army(O))return null;
 const sec=this.sectionAI&&this.sectionAI[u.squad],rk=sec&&sec.rk;if(!rk)return null;
 /* a shot adds only what is not already coming; going quietly costs the people what the seconds it takes cost them */
 let awake=Math.min(1,rk.H/Math.max(1,i.rho*Math.PI*i.rFire*i.rFire));
 if(AH.on===true){const h=this.rkHeardShare(u,i.rFire);AH.stats.weighed++;if(h>awake){awake=h;AH.stats.heard++;}}
 const dtQ=i.shotT!=null&&i.first?Math.max(0,i.first.t+i.killT-i.shotT):0;
 return{awake,Htime:dtQ*(rk.lamBel||0)};
};
/* Outfix 6.7.6 — WHAT HAS HEARD US ALREADY (S.alreadyHeardModel). The quiet sum's `awake` counted as already coming only
   the hunters his section had seen within 35 m in the last minute: five to fifteen, against the hundred and fifty he
   believes a rifle wakes (his belief of how many stand about, times a shot's carry). So a shot always cost a crowd, and
   at the relay, with the platoon firing round him, a man stood with his butt ready for a walker twenty metres off to
   arrive: 54 % of the men's time after the first minute went quiet (seed 2, 6.7.5), and the approach crawled at 0.2 m/s.
   In 91 % of those choices a mate within 60 m had fired in the last ten seconds. What heard that shot heard us: what his
   own shot would wake is only the part of its reach that no shot of ours has reached since they would have settled (as
   he believes it: his leader's settle, 30 + 37q s, by his own q). The share is the overlap of two discs, his shot's reach
   and the other's (by its level against his own: a pistol or a suppressor carries less), over his own; the largest such
   share of any shot of ours he has heard. A quiet team that has not fired keeps all of its quiet; once it has fired, the
   quiet is gone where the shot carried, which is what a found section already believes (reckon.js FOUND). */
const AH=S.alreadyHeardModel||(S.alreadyHeardModel={on:true,stats:{weighed:0,heard:0}});
{const L=S.outFixSwitches||(S.outFixSwitches=[]);if(!L.includes('alreadyHeardModel'))L.push('alreadyHeardModel');}
/* the area two discs share (radii a and b, centres d apart) */
function lens(d     ,a     ,b     ){
 if(d>=a+b)return 0;
 if(d<=Math.abs(a-b)){const m=Math.min(a,b);return Math.PI*m*m;}
 const M=D(),ca=clamp((d*d+a*a-b*b)/(2*d*a),-1,1),cb=clamp((d*d+b*b-a*a)/(2*d*b),-1,1);
 return a*a*M.acos(ca)+b*b*M.acos(cb)-.5*Math.sqrt(Math.max(0,(-d+a+b)*(d+a-b)*(d-a+b)*(d+a+b)));
}
S.reckonLens=lens;
/* the shots of ours this step: where, when, and how far each carries against a rifle's (cached for the step) */
P.rkShotsHeard=function(){
 const t=this.time;if(this._ahT===t&&this._ah)return this._ah;
 const out=[],reach=(v     )=>{const L=this.soundSourceLevel?this.soundSourceLevel('rifle',v):null;return L&&this.soundReach?this.soundReach(L.L1-(L.indoor?10:0)):0;};
 for(const v of this.units){
  if(v.team!==0||v.zombie||v.civilian||v.editorRemoved||!(v.shotAt>=0)||t-v.shotAt>RK.settle[0]+RK.settle[1])continue;
  const p=v.lastShotPos&&v.lastShotAt===v.shotAt?v.lastShotPos:v;
  out.push({x:p.x,y:p.y,t:v.shotAt,r:reach(v)});
 }
 this._ahT=t;this._ah=out;return out;
};
P.rkHeardShare=function(u     ,rF     ){
 if(!(rF>0))return 0;
 const t=this.time,T=RK.settle[0]+RK.settle[1]*qOf(this,u),L=this.rkShotsHeard();if(!L.length)return 0;
 const L0=this.soundSourceLevel?this.soundSourceLevel('rifle',u):null,r0=L0&&this.soundReach?this.soundReach(L0.L1-(L0.indoor?10:0)):0;
 let best=0;
 for(const s of L){
  if(t-s.t>T)continue;
  const b=r0>0&&s.r>0?rF*s.r/r0:rF,sh=lens(dist(u,s),rF,b)/(Math.PI*rF*rF);
  if(sh>best){best=sh;if(best>=.999)break;}
 }
 return Math.min(1,best);
};

/* ---- the low ready costs the mount ---------------------------------------------------------------------------------- */
const baseShoot=P.shoot;
P.shoot=function(u     ,target     ){
 const O=this.outbreak;
 if(!on()||!u||u.zombie||!target||!target.zombie||!army(O)||u.hands||u._carryLow||u._carryUpAt>this.time)return baseShoot.apply(this,arguments);
 const t=this.time,MZ=S.cqbCarryModel||{mount:.2};
 /* a weapon he has just brought up in his hands (hands.js 'present') is mounted already: the mount is paid once */
 if(u.coverZ==null&&!u.rkUp&&!u.weaponUp&&t-(u.shotAt??-99)>1.4&&!(t-(u._handsAt??-99)<1.4)){
  /* at the low ready: the rifle comes up first, once (not again every time he looks) */
  if(u._rkMount==null||t>u._rkMount+.5){u._rkMount=t+MZ.mount;RK.stats.mounts++;}
  u.aimReady=Math.max(u.aimReady||0,u._rkMount);
 }
 return baseShoot.apply(this,arguments);
};

/* ---- the operators (extraction.js) ---------------------------------------------------------------------------------- */
/* The detachment's task among the infected: found once any is engaged or a man of it held or bitten. */
P.rkTaskOf=function(u     ){
 const X=this.extraction;if(!X)return null;
 for(const task of X.tasks)if(task.open&&task.team.includes(u.id))return task;
 return null;
};
P.rkTaskComp=function(u     ){if(!on())return false;const task=this.rkTaskOf(u);return!!(task&&task.rkComp);};
P.rkTaskSaw=function(task     ,u     ,z     ){
 if(!on())return;
 task.rkComp=true;
 const K=task.rk||(task.rk={first:new Map(),arr:[],downs:[],at:-99,bad:null,rate:[]});
 if(!K.first.has(z.id)){K.first.set(z.id,this.time);K.arr.push(this.time);}
};
/* Whether he walks on: the mates on their feet, not carrying, who can see it, have it down before it reaches him (their
   rounds at the chances they believe), as far as he trusts them. */
P.rkOperatorGo=function(task     ,u     ,z     ,up     ){
 const OP=S.operatorPushModel,d=dist(u,z);
 const a=z._travel!=null?z._travel:z.angle||0,bx=u.x-z.x,by=u.y-z.y;
 const vClose=Math.max(0,(z._speed||0)*(D().cos(a)*bx+D().sin(a)*by)/(d||1));
 const tc=(d-OP.reach)/Math.max(.3,vClose);
 let rate=0,who=null,wr=0;
 for(const m of up){
  if(m===u||!m.alive||m.mounted||m.dragging!=null||m.carryingFor!=null||m.incapacitated)continue;
  if(!(m.seen||[]).includes(z.id))continue;
  const pl=this.zFirePlan?this.zFirePlan(m,z):null;
  const r=pl?(pl.ph||.3)/Math.max(.1,pl.tau||.6):.5;
  rate+=r;if(r>wr){wr=r;who=m;}
 }
 const p=this.ensurePerson?this.ensurePerson(u):null,sk=p&&p.skills||{},tr=p&&p.traits||{};
 const trust=OP.trust[0]+OP.trust[1]*((sk.composure??tr.composure??.5)+(sk.discipline??tr.discipline??.5))/2;
 const tKill=rate>0?1/rate:Infinity;
 if(tKill<tc*trust){OP.stats.walked++;const n=who?nameOf(this,who).split(' ').pop():'cover';return{say:'Moving: '+n+' has it'};}
 OP.stats.stopped++;return null;
};
/* The senior man on his feet reckons, every 2 s, whether they can still have him out before he turns or they are
   overrun; the answer, held long enough, breaks the task off (extraction.js). */
P.rkTaskReckon=function(task     ,up     ,casualty     ,carrying     ){
 const t=this.time,K=task.rk||(task.rk={first:new Map(),arr:[],downs:[],at:-99,bad:null,rate:[]});
 const onFoot=up.filter((u     )=>u.alive&&!u.mounted);
 if(onFoot.length<2&&!carrying&&task.state!=='INSERTING')return task.detachment+' is down to '+onFoot.length+' on his feet. Broken off.';
 if(t-K.at<2)return null;
 K.at=t;
 if(!onFoot.length||task.state==='INSERTING')return null;
 for(const [id] of K.first){const z=this.entity(id);if(!z||!z.alive||z.dead){K.first.delete(id);K.downs.push(t);}}
 while(K.arr.length&&t-K.arr[0]>60)K.arr.shift();
 while(K.downs.length&&t-K.downs[0]>60)K.downs.shift();
 for(const u of onFoot)if(this.gripsOn&&this.gripsOn(u).some((g     )=>g&&g.held===u.id)||u.bittenAt!=null&&t-u.bittenAt<2)task.rkComp=true;
 const lead=onFoot.slice().sort((a     ,b     )=>(this.ensurePerson?(this.ensurePerson(b).training||0)-(this.ensurePerson(a).training||0):0)||a.id-b.id)[0];
 const p=this.ensurePerson?this.ensurePerson(lead):null,sk=p&&p.skills||{},tr=p&&p.traits||{};
 const q=clamp(((sk.observation??.5)+(sk.discipline??tr.discipline??.5)+(sk.composure??tr.composure??.5))/3,0,1);
 /* his rate to the man, seen over a minute (a novice assumes the pace) */
 const c=centre(onFoot);
 K.rate.push({t,d:dist(c,casualty)});while(K.rate.length&&t-K.rate[0].t>60)K.rate.shift();
 const EX=S.extractionModel,obs=K.rate.length>1&&t-K.rate[0].t>=20?(K.rate[0].d-K.rate[K.rate.length-1].d)/(t-K.rate[0].t):null;
 const r=q>=.5&&obs!=null?Math.max(.05,obs):EX.pace||1.2;
 const to=this.extractionPoint?this.extractionPoint(task):null;
 const Treach=carrying?0:dist(c,casualty)/r;
 const Tout=to?dist(casualty,to)/Math.max(.15,task.carryPace?task.carryPace.v:.5):0;
 /* when he turns: what the medic can know. The signs show at 0.3 of the clock; a trained man reads the clock from them and
    knows a neck or face bite runs short; a novice has only the median. Before the signs, nothing to go on. */
 let Tturn=Infinity;const X=casualty.exposure;
 if(X&&t>=X.signsAt){
  const med=onFoot.find((u     )=>u.weapon==='MEDIC')||lead,mp=this.ensurePerson?this.ensurePerson(med):null,mq=mp?clamp(mp.training??.5,0,1):.5;
  const clockK=mq>=.5?(X.signsAt-X.at)/.3:1200*Math.pow(.8,(X.dose||1)-1);
  Tturn=clockK-(t-X.at);
 }
 const N=K.first.size,A=K.arr.length,Dn=K.downs.length;
 const tOver=A>Dn?(8*onFoot.length-N)/((A-Dn)/60):Infinity;
 let why=null;
 if(Treach+Tout>Tturn)why='He will have turned before we have him out';
 else if(Treach+Tout>1.15*tOver)why='More of them coming than we put down: we will be overrun before we have him out';
 if(!why){K.bad=null;return null;}
 if(K.bad==null){K.bad=t;return null;}
 if(t-K.bad<5+25*(1-q))return null;
 return why+'. '+nameOf(this,lead)+' breaks it off.';
};

/* ---- the reckoning, pure (for the test) ----------------------------------------------------------------------------- */
/* in: {Droute, r, W, Tback, Tclock, Ocap, N, A, D, trend, rounds, rpd}. out: {Tneed, tOver, Tammo, R}. */
S.reckonVerdict=function(i     ){
 const Tneed=i.Droute/Math.max(WO.r.least,i.r)+(i.W||0)+(i.Tback||0);
 const inflow=(i.A-i.D)/60+Math.max(0,i.trend||0)/120;
 const tOver=i.Ocap-i.N<=0?0:inflow>0?(i.Ocap-i.N)/inflow:Infinity;
 const Tammo=i.rounds*60/(Math.max(1,i.rpd||3)*Math.max(.1,i.D));
 const R=Tneed/Math.max(1,Math.min(i.Tclock,tOver,Tammo));
 return{Tneed,tOver,Tammo,R};
};

/* Who reckons: the company commander, else the first section's leader, else the man on his own. */
P.rkLeader=function(){
 const team=(this.soldiersNow?this.soldiersNow():[]).filter((u     )=>!(u.crew&&!u.crewJoined));
 const co=this.companyCommander?this.companyCommander(0):null;
 if(co&&standing(co)&&!co.civilian&&!(co.crew&&!co.crewJoined))return co;
 for(const q of this.squads||[]){if(q.team!==0)continue;const l=this.sectionLeader&&this.sectionLeader(q.key);if(l&&standing(l)&&!(l.crew&&!l.crewJoined))return l;}
 return team.find((u     )=>!u.crew)||null;
};
const AIR     ={demolish:1,rescue:1,recover:1,hold:1};
const PULL     ={demolish:(O     )=>O.plantedAt==null,rescue:(O     )=>!O.found,recover:(O     )=>!O.crewFound};
/* The work still to do: the job is being done and is not done yet. */
function working(O     ){return O.phase==='GO'&&!(O.mission==='recover'&&O.crewFound)&&!(O.mission==='rescue'&&O.gathered);}
P.rkWorkLeft=function(O     ){
 const M=O.M,k=O.mission;
 if(k==='demolish')return Math.max(0,M.plant-O.planted);
 if(k==='rescue')return S.outbreakModel.gather.secs;
 if(k==='hold')return Math.max(0,M.hold-O.held);
 if(k==='nest')return M.burn*O.nests.filter((n     )=>n.alive).length;
 return 0;
};
P.rkPicture=function(lead     ,q     ){
 const O=this.outbreak,t=this.time,R=O.rk,team=this.soldiersNow?this.soldiersNow():[];
 const fit=team.filter((u     )=>!(u.crew&&!u.crewJoined)&&!u.civilian);
 const goal=this.outbreakGoal()||O.lz,c=centre(fit.length?fit:[lead]);
 /* the rate he has seen is straight-line progress; the walk he assumes goes by the streets (PILOT.route, 1.3) */
 /* (S.atWorkModel: men at the mast are at the work; what is left is the hold and the way back, not a walk to it) */
 const at=AW.on===true&&O.mission==='hold'&&O.relay&&O.held>0&&fit.some((u     )=>dist(u,O.relay)<O.relay.r);
 const route=1.3,Droute=at?0:dist(c,goal);
 const obs=rateOf(R.track,t);
 const r=q>=.5&&obs!=null?Math.max(WO.r.least,obs):WO.r.nominal/route;
 /* (S.outByAirModel, Fixes 6.7.6 review) the pace he believes they make moving through this fight, for the way out: the
    rate seen while they were going to the work; at the work, where they have stopped on purpose and the rate is nothing,
    the last one seen on the way in */
 let rOut=r;
 if(OA.on===true){const atW=O.mission==='hold'&&O.relay&&O.held>0&&fit.some((u     )=>dist(u,O.relay)<O.relay.r);if(atW&&R.rWay!=null)rOut=R.rWay;else if(!atW)R.rWay=r;}
 const W=this.rkWorkLeft(O);
 const walkOut=dist(goal,O.exit)*route/1.3;
 const Tback=O.mission==='lone'?this.heliInbound(O.lz,8):AIR[O.mission]?Math.max(dist(goal,O.lz)*route/1.3,this.heliInbound?this.heliInbound(O.lz,60):60):walkOut;
 /* what is coming against what they put down: every section's report (the experienced), or his own (the novice) */
 let N=0,A=0,Dn=0,rpd=0,np=0;
 const SA=this.sectionAI||{},mine=SA[lead.squad];
 const co=this.companyNode?this.companyNode(0):null;
 /* (S.rateSeenModel: a man takes a section's rates once its fight has been seen for long enough to trust them; until
    then, only those coming at it now. How long is his experience: the whole window they are counted over for the best,
    q of it below (Fixes 6.7.6 review: it was the whole window from q 0.5 and none under; a novice still trusts the first
    seconds of a rush, and calls it off on them, which is how a novice calls it off at the first rush)) */
 const seen=RS.on===true,F=seen?R.fights||(R.fights={}):null,trust=RS.window()*clamp(q,0,1);
 const add=(p     ,key     )=>{if(!p)return;N+=p.N||0;
  if(seen){const busy=(p.N||0)>0||(p.A||0)>0||(p.D||0)>0;
   if(!busy){F[key]=null;return;}
   if(F[key]==null){F[key]=t;RS.stats.fresh++;}
   if(t-F[key]<trust){RS.stats.held++;return;}}
  A+=p.A||0;Dn+=p.D||0;if(p.rpd){rpd+=p.rpd;np++;}};
 if(q>=.5){
  for(const q2 of this.squads||[]){if(q2.team!==0)continue;
   if(q2.key===lead.squad){add(mine&&mine.wdPic,q2.key);continue;}
   const rep=co&&co.readiness&&co.readiness[q2.key];
   if(rep&&rep.wd&&t-rep.wd.t<=30)add(rep.wd,q2.key);}
 }else add(mine&&mine.wdPic,lead.squad);
 /* the trend: arrivals over put-downs now against half a minute ago */
 const net=A-Dn;let trend=0;
 if(q>=.5){
  if(!R.hist.length||t-R.hist[R.hist.length-1].t>=30){R.hist.push({t,net});if(R.hist.length>4)R.hist.shift();}
  if(R.hist.length>=2)trend=net-R.hist[R.hist.length-2].net;
 }
 const MIND=S.meleeModel&&S.meleeModel.mind||{overrun:8};
 const rounds=fit.reduce((s     ,u     )=>{const w=u.activeSlot==='secondary'&&u.primaryWeapon?u.primaryWeapon:u;return s+(w.rounds||0)+(w.reserveRounds||0);},0);
 return{Droute,r,rOut,W,Tback,Tclock:Math.max(1,(this.operationLimit||1800)-t),Ocap:(MIND.overrun||8)*fit.length,N,A,D:Dn,trend,rounds,rpd:np?rpd/np:3,
  fit:fit.length,c,goal,walkOut};
};
P.rkMargin=function(){
 if(this.autoplay)return WO.m.balanced;
 const st=this.stances&&this.stances[0];
 return WO.m[st]||WO.m.balanced;
};

/* ---- the reckoner, every step it is due ----------------------------------------------------------------------------- */
P.rkReckon=function(){
 const O=this.outbreak,R=O.rk,t=this.time;
 if(!R)return;
 if(O.abort){if(t-(O.abort.stepAt??-9)>=1){O.abort.stepAt=t;this.rkAbortStep();}return;}
 /* the player's own withdrawal stance is his call */
 if(!this.autoplay&&this.stances&&this.stances[0]==='withdraw'&&working(O)){this.rkAct({kind:'off'},'player');return;}
 if(R.pull){this.rkPullStep();return;}
 if(R.ask&&t>=R.ask.actAt){const a=R.ask;R.ask=null;this.rkAct(a,'leader');return;}
 if(t<R.next)return;
 const lead=this.rkLeader();if(!lead)return;
 const q=qOf(this,lead);
 R.next=t+WO.every[0]+WO.every[1]*(1-q);
 if(!working(O)){R.bad=null;return;}
 const pic=this.rkPicture(lead,q),v=S.reckonVerdict(pic),m=this.rkMargin();
 WO.stats.verdicts++;
 if(R.since==null)R.since=t;
 R.verdict={t,R:Math.round(v.R*100)/100,need:Math.round(v.Tneed),over:Number.isFinite(v.tOver)?Math.round(v.tOver):null,ammo:Number.isFinite(v.Tammo)?Math.round(v.Tammo):null,
  clock:Math.round(pic.Tclock),N:pic.N,A:Math.round(pic.A),D:Math.round(pic.D),m,q:Math.round(q*100)/100,by:lead.id};
 if(R.ask)return;
 /* unlikely: past his margin for long enough to trust it (the novice: at the grab, or past it with no settling) */
 const grab=q<.5&&pic.N>=WO.grab*pic.Ocap;
 const over=v.R>m&&(R.pressedR==null||v.R>WO.again*R.pressedR);
 if(!grab&&!over){R.bad=null;return;}
 if(!grab){
  if(q>=.5&&t-R.since<WO.judge)return;
  if(R.bad==null){R.bad=t;return;}
  if(t-R.bad<WO.hold[0]+WO.hold[1]*(1-q))return;
 }
 R.bad=null;
 const choice=this.rkChoose(O,pic,v,q,m,lead);
 const p=this.ensurePerson?this.ensurePerson(lead):null;if(p)p.reckonings=(p.reckonings||0)+1;
 RK.stats.calls++;
 choice.why=(grab?pic.N+' on us, more than we can hold':Math.round(pic.A)+' a minute coming, '+Math.round(pic.D)+' going down; '+Math.round(pic.Droute)+' m in '+clock(v.Tneed)+' needed, '+clock(Math.min(pic.Tclock,v.tOver,v.Tammo))+' to do it in');
 choice.by=lead.id;choice.R=v.R;
 /* under the player's reins he says so, and acts after a few seconds unless told to press on */
 if(!this.autoplay&&this.reinsOf&&this.reinsOf(lead.squad,0)==='player'){
  R.ask={...choice,at:t,actAt:t+WO.ask};WO.stats.asks++;
  this.log?.('OUTBREAK / '+nameOf(this,lead).toUpperCase(),nameOf(this,lead)+' wants '+(choice.kind==='pull'?'to pull back':'out')+': '+choice.why+'. ('+(choice.kind==='pull'?'PULL BACK':'CALL IT OFF')+' in '+WO.ask+' s unless PRESS ON.)');
  return;
 }
 this.rkAct(choice,'leader');
};
/* Pull back and try again, or call it off; by air or on foot; and where the aircraft comes. */
P.rkChoose=function(O     ,pic     ,v     ,q     ,m     ,lead     ){
 const R=O.rk,sec=this.sectionAI&&this.sectionAI[lead.squad],r0=sec&&sec.rk&&sec.rk.r0;
 if(PULL[O.mission]&&PULL[O.mission](O)&&R.pulls<WO.tries&&r0!=null&&r0>WO.r.least){
  const to=this.rkRally(pic.c);
  if(to){
   const settle=RK.settle[0]+RK.settle[1]*q,Drally=dist(pic.c,to)/1.3,again=dist(to,pic.goal)/r0+pic.W+pic.Tback;
   /* ...and only if they can get there and lie up before what is coming is more than they can hold */
   if(settle+Drally+again<pic.Tclock/m&&settle+Drally<v.tOver)return{kind:'pull',to};
  }
 }
 return this.rkHowOut(O,pic,q);
};
P.rkHowOut=function(O     ,pic     ,q     ){
 const H=S.outbreakModel.heli;
 if(AIR[O.mission]&&(O.heliTries||0)<H.tries&&!O.helicopters.some((h     )=>h.state!=='GONE')){
  let site=O.lz;
  /* the rotor draws them: a leader who knows it brings the aircraft to open ground with fewer of them about */
  if(q>=.5&&this.alternateLZ){
   let n=0;if(this.forInfectedNear)this.forInfectedNear(O.lz.x,O.lz.y,30,(z     )=>{if(z.zombie&&z.alive&&dist(z,O.lz)<30)n++;});
   if(n>=3){const p=this.alternateLZ(pic.c);if(p)site=p;}
  }
  /* by air when the slowest of them can be at the site, and the aircraft down, sooner than they could walk to our edge */
  if(OA.on===true){if(this.rkAirSooner(O,site,pic))return{kind:'off',how:'air',site};}
  else if((this.partyReach?this.partyReach(site):0)+60<Math.abs(pic.c.x-O.exit.x))return{kind:'off',how:'air',site};
 }
 return{kind:'off',how:'walk'};
};
/* Outfix 6.7.6 — OUT BY AIR, WEIGHED BY THE SAME MAN (S.outByAirModel). The choice set the slowest man's seconds to the
   landing site, plus a minute, against the centre's metres to our edge: one man dragging a casualty at 0.8 m/s made the
   aircraft "slower" than a walk he would have taken longer over still, and the platoon called off 35 m from the mast,
   with its landing site 40 m away, walked 130 m through the town coming in (6.7.5 traced, relay seed 1: 0 of 20 out).
   Now like with like: each man at the pace the leader has seen them make moving through this fight (a carrier at his
   share of it), the slowest of them to the site or the last lift down there (the aircraft's own time in, a lift a
   capacity), whichever is later, against the slowest of them to our edge. (Fixes 6.7.6 review: held at the mast the
   reckoning's rate is nothing, for they have stopped there on purpose, and it is no pace for a way out: there, the rate
   they made on the way in (rkPicture's rOut). On the way in, stalled in a crowd, the rate is what moving costs in it,
   and it stays: tried with the legs at a plain walk (1 m/s straight-line) instead, a platoon of 32 stalled 100-150 m
   from our edge walked out and was lost, 0-2 of 32 out on relay seeds 2, 3, 4 and 6, against 15-31 out by air.) */
const OA=S.outByAirModel||(S.outByAirModel={on:true,stats:{air:0,walk:0}});
{const L=S.outFixSwitches||(S.outFixSwitches=[]);if(!L.includes('outByAirModel'))L.push('outByAirModel');}
P.rkAirSooner=function(O     ,site     ,pic     ){
 const H=S.outbreakModel.heli,PL=S.pilotLiftModel||{walk:1.3,carry:.8};
 const men=going(this.soldiersNow?this.soldiersNow():[]);if(!men.length)return false;
 const lifts=O.mission==='hold'?Math.max(1,Math.ceil(men.length/H.capacity)):1;
 const r=Math.max(WO.r.least,pic&&(pic.rOut!=null?pic.rOut:pic.r)||WO.r.nominal),pace=(u     )=>r*(u.dragging!=null||u.carrying!=null?PL.carry/PL.walk:1);
 let Tsite=0,Tfoot=0;
 for(const u of men){const v=pace(u);Tsite=Math.max(Tsite,dist(u,site)/v);Tfoot=Math.max(Tfoot,Math.abs(u.x-O.exit.x)/v);}
 const Tair=Math.max(Tsite,this.heliInbound?this.heliInbound(site,(O.mission==='hold'?30:60)+(lifts-1)*75):60);
 const air=Tair<Tfoot;OA.stats[air?'air':'walk']++;
 return air;
};
/* The rally: 80-150 m back toward our edge (within 60° of it), away from what has been seen, a building better. */
P.rkRally=function(c     ){
 const O=this.outbreak,RL=WO.rally,home=Math.atan2(O.exit.y-c.y,O.exit.x-c.x),seen=[];
 if(O.sightings)for(const s of O.sightings.values())if(this.time-s.t<30&&Math.abs(s.x-c.x)<160&&Math.abs(s.y-c.y)<160)seen.push(s);
 let best=null,bs=-Infinity;
 for(let i=0;i<RL.dirs;i++){
  const a=home-RL.cone+2*RL.cone*i/(RL.dirs-1);
  for(const d of [RL.near,(RL.near+RL.far)/2,RL.far]){
   const q={x:clamp(c.x+D().cos(a)*d,4,this.map.w-4),y:clamp(c.y+D().sin(a)*d,4,this.map.h-4)};
   const p=this.standable?this.standable(q,.35):q;
   if(!p||this.blocked(p.x,p.y,.35))continue;
   let s=0;for(const z of seen)s-=60/(dist(p,z)+4);
   const inside=!!(this.indoors&&this.indoors(p));if(inside)s+=RL.inside;
   s-=Math.abs(dist(p,c)-RL.near)*.02;
   if(s>bs){bs=s;best={x:p.x,y:p.y,inside};}
  }
 }
 return best;
};
/* Doing it. */
P.rkAct=function(choice     ,by     ){
 const O=this.outbreak,R=O.rk,t=this.time;
 const lead=choice.by!=null?this.unitById(choice.by):this.rkLeader(),who=lead?nameOf(this,lead):'The leader';
 R.ask=null;
 /* the men under the player's reins go with it: the leader has decided */
 const keys=(this.squads||[]).filter((q     )=>q.team===0).map((q     )=>q.key);
 if(!this.autoplay&&this.setReins)this.setReins(keys,'auto');
 const co=this.companyNode?this.companyNode(0):null;if(co)co.nextAt=0;
 if(choice.kind==='pull'){
  R.pulls++;WO.stats.pulls++;
  R.pull={to:choice.to,at:t,try:R.pulls,lay:false};
  for(const k of keys){const s=this.sectionAI&&this.sectionAI[k];if(s){s.wdFall=null;s.wdLie=null;}}
  const fit=going(this.soldiersNow());
  this.log?.('OUTBREAK / PULLING BACK',who+': '+(choice.why||'not like this')+'. Back '+Math.round(dist(centre(fit.length?fit:this.soldiersNow()),choice.to))+' m'+(choice.to.inside?' into a building':'')+', lie up until they settle, then on again.');
  return;
 }
 /* his whole answer, the site with the way: an aircraft sent to the crowded landing site his own sum had moved it from
    is not the one he chose */
 const L=lead||this.rkLeader(),ho=choice.how?choice:L?this.rkHowOut(O,this.rkPicture(L,qOf(this,L)),qOf(this,L)):{how:'walk'};
 const how=ho.how,site=ho.site||O.lz,moved=how==='air'&&site!==O.lz;
 WO.stats.off++;WO.stats[how]++;
 R.pull=null;
 O.abort={at:t,by:by==='player'?'the player':who,why:choice.why||'called off',how,site:how==='air'?{x:site.x,y:site.y}:null,called:false};
 if(how==='air')O.lz=site;
 this.log?.('OUTBREAK / CALLED OFF',(by==='player'?'Called off':who+' calls it off')+(choice.why?': '+choice.why:'')+'. '+(how==='air'?'Out by air, from '+(moved?'open ground away from them':'the landing site')+'.':'Out on foot, back to our edge.'));
};
/* PULL BACK, PRESS ON, CALL IT OFF: the player's answers (outbreak-ui.js). */
P.rkAnswer=function(kind     ){
 const O=this.outbreak;if(!on()||WO.on!==true||!army(O)||!O.rk||O.abort||this.result)return false;
 const R=O.rk;
 if(kind==='press'){if(R.ask){R.pressedR=R.ask.R||R.verdict&&R.verdict.R||null;R.ask=null;WO.stats.pressOn++;this.log?.('OUTBREAK / PRESS ON','On, as ordered.');}return true;}
 if(kind==='go'&&R.ask){const a=R.ask;R.ask=null;this.rkAct(a,'leader');return true;}
 if(kind==='off'){this.rkAct({kind:'off',why:R.ask&&R.ask.why},'player');return true;}
 return false;
};
P.rkPullStep=function(){
 /* arrived by the men who are going, as rkRally chose the point from: the crew at the wreck held the centre 16 m off */
 const O=this.outbreak,R=O.rk,P0=R.pull,t=this.time,team=going(this.soldiersNow?this.soldiersNow():[]);
 if(!team.length)return;
 const keys=(this.squads||[]).filter((q     )=>q.team===0).map((q     )=>q.key),SA=this.sectionAI||{};
 if(!P0.lay){
  if(dist(centre(team),P0.to)<WO.rally.arrive||t-P0.at>WO.rally.most){
   P0.lay=true;P0.layAt=t;
   for(const k of keys){const s=SA[k];if(s&&!s.wdLie)s.wdLie={at:{x:P0.to.x,y:P0.to.y,inside:!!P0.to.inside},since:t,quietSince:t,spots:null};}
   this.log?.('OUTBREAK / LYING UP','At the rally point: lying up until they settle.');
  }
  return;
 }
 if(keys.some((k     )=>SA[k]&&SA[k].wdLie)&&t-P0.layAt<WO.rally.most*2)return;
 R.pull=null;R.since=null;R.hist=[];R.track=[];
 const co=this.companyNode?this.companyNode(0):null;if(co)co.nextAt=0;
 this.log?.('OUTBREAK / ON AGAIN','On again, quietly'+(P0.try>1?', a last time':'')+'.');
};
/* Called off: the aircraft when the party can be at the site, and on foot if it cannot come. */
P.rkAbortStep=function(){
 const O=this.outbreak,A=O.abort,H=S.outbreakModel.heli,t=this.time;
 /* on foot: a man at our edge is out, and whoever he is carrying, and the people and the crew with them (they stood at
    the edge being taken while the rest came in: traced, the relay's five) */
 if(A.how!=='air'){
  const R=O.rk;
  for(const u of this.units){
   if(u.team!==0||u.zombie||!standing(u)||Math.abs(u.x-O.exit.x)>WO.edge)continue;
   if(u.civilian&&!(u.civ&&u.civ.met)||u.crew&&!u.crewJoined)continue;
   if(u.dragging!=null){const c=this.unitById(u.dragging);if(c&&!c.lifted){c.lifted=true;c.editorRemoved=true;c.alive=false;c.draggedBy=null;R.carried=(R.carried||0)+1;}}
   u.lifted=true;u.editorRemoved=true;u.alive=false;u.path=[];u.dragging=null;
   if(u.civilian)O.lifted.civilians++;else if(u.crew)O.lifted.crew++;else R.walked=(R.walked||0)+1;
  }
  return;
 }
 const flying=O.helicopters.some((h     )=>h.state!=='GONE');
 if(!A.called){
  if(this.partyReach(O.lz)<=this.heliInbound(O.lz,60)+120){
   A.called=true;O.heliCalled=true;
   const team=this.soldiersNow(),people=O.civilians.map((id     )=>this.unitById(id)).filter((u     )=>u&&!u.dead&&!u.lifted&&u.civ&&u.civ.met).length;
   if(O.mission==='hold'){
    const lifts=Math.max(1,Math.ceil(team.length/H.capacity));
    for(let i=0;i<lifts;i++)this.callHelicopter(i?null:'The aircraft is called: '+lifts+' lift'+(lifts>1?'s':'')+', the first in about ninety seconds.',{delay:30+i*75,wait:70,retry:false});
   }else this.callHelicopter('The aircraft is called to get them out: about ninety seconds.',{delay:60,wait:120,civiliansFirst:O.mission==='rescue',capacity:Math.max(H.capacity,team.length+people)});
  }
  return;
 }
 /* nothing more coming for them and men still on the ground: they walk */
 if(!flying&&O.recallAt==null&&going(this.soldiersNow()).length){
  A.how='walk';A.walkAt=t;WO.stats.walk++;
  const co=this.companyNode?this.companyNode(0):null;if(co)co.nextAt=0;
  this.log?.('OUTBREAK / ON FOOT','No more aircraft for them: the rest walk out to our edge.');
 }
};
/* The ending of a mission called off (outbreak.js resolveObjectives). */
P.rkAbortEnd=function(O     ,team     ,flying     ){
 const A=O.abort,t=this.time,M=O.M,WK=S.walkOutModel||{edge:30,after:240,least:.5};
 /* out when the men who are going are: the crew left at the wreck walk nowhere (rkAbortStep), and waited for, the
    battle ran to its clock */
 const home=O.rk.walked||0,done=!going(team).length&&!flying;
 if(!done)return null;
 void WK;void t;
 const k=O.mission,civ=O.civilians.map((id     )=>this.unitById(id)).filter(Boolean);
 const part=k==='rescue'?O.lifted.civilians>0:k==='hold'?O.held>=M.hold/2:k==='nest'?O.nests.some((n     )=>!n.alive):
  k==='evacuate'?O.lifted.civilians>=Math.ceil(civ.length*M.need)/2:k==='lone'?O.lifted.soldiers+home>0:false;
 const air=O.lifted.soldiers,out=air+home;
 const left=k==='recover'?'the crew left at the wreck':k==='rescue'?O.lifted.civilians+' of '+civ.length+' people out':k==='hold'?'the relay '+(O.held>0?'held '+Math.round(O.held)+' s, ':'')+'unsent':
  k==='demolish'?'the charges not set':k==='nest'?O.nests.filter((n     )=>!n.alive).length+' of '+O.nests.length+' nests burnt':k==='evacuate'?O.lifted.civilians+' of the town lifted':'';
 const how=!out?' got out':home&&air?' out ('+air+' by air, '+home+' on foot)':home?' walked out':' out by air';
 const carried=O.rk.carried?', '+O.rk.carried+' carried':'';
 return{r:part?'DRAW':'DEFEAT',why:(k==='lone'?'Turned back':'Called off')+' at '+clock(A.at)+' by '+A.by+': '+out+' of '+O.men+how+carried+(left?'; '+left:'')};
};

/* ---- the mission (asked before the outbreak's own: later hooks are asked first) -------------------------------------- */
(S.missionHooks??=[]).push(function(           team     ){
 const O=this.outbreak;
 if(!O||this.result||team!==0||!army(O)||WO.on!==true||!on())return null;
 const move=(p     ,label     ,reason     )=>({type:'CUSTOM',plan(team     ,free     ,picture     ,tasks     ,why     ){
  for(const q of free)tasks[q.key]=S._newTask('MOVE',{x:p.x,y:p.y},{reason,label,pace:'walk',arrive:4,pressOn:true,bound:'never'});
  why.push(reason);
 }});
 if(O.abort)return O.abort.how==='air'?move(O.lz,'the landing site','Called off: out to the aircraft'):{type:'WITHDRAW',at:O.exit,reason:'Called off: back to our edge'};
 if(O.rk&&O.rk.pull)return move(O.rk.pull.to,'the rally point','Pulling back to lie up');
 return null;
});

/* ---- the step ------------------------------------------------------------------------------------------------------- */
const baseStep=P.step;
P.step=function(dt     ){
 const r=baseStep.apply(this,arguments);
 const O=this.outbreak;
 if(on()&&army(O)&&!this.result){
  const t=this.time;
  if(Math.floor(t)!==Math.floor(t-dt))this.rkBeliefs();
  if(Math.floor(t*2)!==Math.floor((t-dt)*2))this.rkMen();
  if(WO.on===true)this.rkReckon();
 }
 return r;
};
})(typeof globalThis!=='undefined'?globalThis:this);
