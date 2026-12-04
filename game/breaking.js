/* GENERATED from src/breaking.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Wing 4.8 — breaking, and bringing him in.

   people.js has always given every man a stress that climbs under fire and when he watches his friends go
   down, and that comes down again when it is quiet; past a point he is Overwhelmed, and he goes to ground.
   It never broke anybody. Men break. Not most, and not the ones you would always pick: a steady man who has
   seen his section cut down beside him in the third hour can go, and a jumpy one can hold all day. What it
   looks like is one of three things — he runs, he freezes, or he crawls into somewhere and will not come
   out — and in each he has stopped being a soldier for now: he does not fire, and he does not hear orders.

   BREAKING. While he is overwhelmed, pressure builds in him: faster the less nerve he has (talent.js), the
   more he has watched go down near him, the more he is hurt and the more tired he is; it drains when the
   fighting leaves him alone. When it is full he breaks, and how is the man: a man without much nerve and
   with fast legs runs, a cautious one hides, one with little drive left freezes where he is — drawn once from
   who he is, so the same man breaks the same way.

   BROKEN. He runs away from where the fire is coming from — away, not necessarily home — and lies up when he
   is clear of it; or he freezes where he is, in the open or not; or he goes into the nearest building or thick
   cover and stays. Left long enough with nothing happening near him he comes round, and is no use to anybody
   for the rest of the day.

   BRINGING HIM IN (Hunters 4.2, hunters.js). A man of ours can be asked for the way a man of theirs can: a
   detachment goes for him, and takes him off the field by force, because it is in his interest and he will
   not come. It is harder than taking one of theirs. He is somewhere nobody chose — the open, a ruin between
   the lines — and they cannot be seen taking him, by the enemy or by him: a broken man who sees men creeping
   up on him in the dark runs again, or curls up and screams, and a scream carries. So they come in covert,
   find him (he is where he was last seen, or near it), watch for the moment — no enemy near enough to see it,
   his back to them, or frozen — and take him: quietly, nine times in ten, from behind; less than half the
   time if he saw them coming, and then he may fight free and run. The dart works on him as on anybody. Out
   to our lines between two of them, or carried, and off the field to the aid post: a man treated near the
   front, the same day, comes back sooner than one left out there to come round on his own (PIES, the old
   rule for it — proximity, immediacy, expectancy, simplicity).

   The player's side only, for now: theirs already surrender when they have had enough (prisoners.js), and
   a broken enemy running about the field is a different change to every battle. Figures are plausible
   values, not measurements. */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S,dist,clamp}=root.CinderSim,P=S.prototype;
function hash(s     ){let n=2166136261;for(const ch of String(s)){n^=ch.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;}

const BREAK={
 /* Pressure per second while overwhelmed (stress over `from`, as a share of the way to 1), times his nerve
    factor (more with less nerve), what he has seen, his wounds and how tired he is; and what drains it when
    he is not overwhelmed. He breaks at 1. */
 from:.55,rate:.03,drain:.004,nerve:[1.7,-1.4],losses:.3,lossesMax:4,wounded:.6,tired:.5,
 /* How he breaks: each kind's weight from the kind of man he is. */
 kinds:{flee:{nerve:-1,speed:.6,base:.35},freeze:{drive:-1,base:.25},hide:{caution:1,base:.2}},
 /* Running: how far from what frightened him before he lies up, and how fast. */
 flee:{far:[35,80],pace:'sprint',spread:1.1},
 hide:{search:28},
 /* Coming round: seconds with nothing near him, and the chance each time it is asked. */
 recover:{quiet:150,every:20,chance:.25,threat:45},
 /* What he notices of men creeping up on him: how far, how often, how much more a man moving than one still,
    and how much less one lying down. */
 notice:{range:26,every:.6,rate:.5,still:.3,prone:.4,shout:.5},
 /* The snatch, on one of ours: how it goes, as hunters.js prices one of theirs. */
 take:{frozen:.98,quiet:.9,alerted:.42},
 /* Weeks out of the line: brought in and treated the same day, or left to come round on his own. */
 out:{brought:[1,2],left:[2,4]},
 /* STRAIN: what a man carries from one battle to the next. A battle's worth from how bad it got for him — the
    worst of his stress, seconds overwhelmed, friends seen to go down, a wound; what is left of the old after
    each operation he fights, and after each he sits out; and what it puts in him when he goes out again — a
    start on the pressure, past a point, and some of the stress. A man breaks in his ninth battle, not his
    first, and the one who has been in every one of them with his friends going down round him is the one. */
 strain:{peak:.18,over:.003,overMax:120,loss:.03,wounded:.08,keep:.85,rested:.7,max:1.5,from:.15,pressure:1.2,stress:.15},
 version:1
};
S.breakModel=BREAK;

const baseStep=P.step,baseThink=P.thinkUnit,baseShoot=P.shoot,baseOrderHunt=P.orderHunt,baseMoment=P.huntMoment,
 baseClose=P.huntClose,baseTake=P.huntTake,baseSecureStart=P.huntSecureStart,baseTaken=P.huntTaken,baseCloseHunt=P.closeHunt,
 baseStepHunt=P.stepHunt,baseOutcome=P.campaignOutcome,baseCandidates=P.huntCandidates;

/* ---- breaking ----------------------------------------------------------------------------------------------- */

function attrOf(sim     ,u     ){const t=sim.talentOf?sim.talentOf(u):null;return t&&t.attr||null;}
P.breakPressureRate=function(u     ,p     ){
 const a=attrOf(this,u),nerve=a?a.nerve:.5;
 const over=(p.stress-BREAK.from)/(1-BREAK.from);
 const seen=Math.min(BREAK.lossesMax,(p.observedLosses||[]).length);
 const hurt=(u.wounds||[]).length?1:0;
 return BREAK.rate*over*Math.max(.2,BREAK.nerve[0]+BREAK.nerve[1]*nerve)*(1+BREAK.losses*seen)*(1+BREAK.wounded*hurt)*(1+BREAK.tired*(u.fatigue||0));
};
P.breakKind=function(u     ){
 const a=attrOf(this,u)||{nerve:.5,speed:.5,drive:.5},p=this.ensurePerson(u),caution=p&&p.traits?p.traits.caution:.5;
 const K=BREAK.kinds;
 const w     ={flee:Math.max(.02,K.flee.base+K.flee.nerve*(a.nerve-.5)+K.flee.speed*(a.speed-.5)),
  freeze:Math.max(.02,K.freeze.base+K.freeze.drive*(a.drive-.5)),
  hide:Math.max(.02,K.hide.base+K.hide.caution*(caution-.5))};
 const total=w.flee+w.freeze+w.hide;
 let x=(hash((p&&p.id)||u.id)%10000)/10000*total;
 for(const k of['flee','freeze','hide']){if(x<w[k])return k;x-=w[k];}
 return'freeze';
};
/* Where he would run to: away from what he fears, a little to one side or the other, as far as his legs take
   him before he stops thinking about it. */
P.breakRefuge=function(u     ,from     ){
 const away=from?CinderDMath.atan2(u.y-from.y,u.x-from.x):CinderDMath.atan2(0,(this.homeEdge?this.homeEdge(u.team).at:0)-u.x);
 const r=BREAK.flee.far[0]+(hash(u.id+':far:'+Math.round(this.time))%1000)/1000*(BREAK.flee.far[1]-BREAK.flee.far[0]);
 for(let k=0;k<10;k++){
  const a=away+((hash(u.id+':a:'+k)%1000)/1000-.5)*BREAK.flee.spread*2;
  const p={x:clamp(u.x+CinderDMath.cos(a)*r,4,this.map.w-4),y:clamp(u.y+CinderDMath.sin(a)*r,4,this.map.h-4)};
  if(!this.blocked(p.x,p.y,.4))return p;
 }
 return{x:clamp(u.x+CinderDMath.cos(away)*r*.5,4,this.map.w-4),y:clamp(u.y+CinderDMath.sin(away)*r*.5,4,this.map.h-4)};
};
/* Somewhere to crawl into: a building he can get inside, or the thickest cover near him. */
P.breakHole=function(u     ){
 let best=null;
 for(const b of this.buildings||[]){const d=dist(u,b);if(d<BREAK.hide.search&&(!best||d<best.d))best={x:b.x,y:b.y,d};}
 if(best&&!this.blocked(best.x,best.y,.3))return best;
 const c=this.safeCover?this.safeCover(u,u.memory||null,u,true):null;
 return c?{x:c.x,y:c.y}:{x:u.x,y:u.y};
};
P.breakMan=function(u     ,why     ){
 const p=this.ensurePerson(u);
 const kind=this.breakKind(u);
 const fear=u.memory?{x:u.memory.x,y:u.memory.y}:null;
 u.broken={kind,at:this.time,why:why||'',quietSince:this.time,to:kind==='flee'?this.breakRefuge(u,fear):kind==='hide'?this.breakHole(u):null,noticed:0};
 u.roe='hold';u.manual=true;u.slot=null;u.tacticalGoal=null;u.formation=null;u.goal=null;u.path=[];u.aimTarget=null;
 u.intent=kind==='flee'?'Broken: running':kind==='hide'?'Broken: hiding':'Broken: frozen where he is';
 this.broken=(this.broken||[]);this.broken.push({id:u.id,name:p?p.name:'A soldier',kind,at:Math.round(this.time)});
 if(p&&this.recordPersonal)this.recordPersonal(u,kind==='flee'?'Broke under fire and ran.':kind==='hide'?'Broke under fire and crawled away to hide.':'Broke under fire: froze where he lay.');
 this.log?.('BROKEN',(p?p.name:'A soldier')+(kind==='flee'?' has broken and run.':kind==='hide'?' has broken: he has crawled off to hide and will not come out.':' has broken: he has frozen where he is and will not move.'));
};
P.stepBreaking=function(dt     ){
 for(const u of this.units){
  if(!u.alive||u.team!==0||u.zombie||u.vehicle||u.isOperator||u.pw||u.incapacitated||u.editorRemoved||u.snatched)continue;
  const p=this.ensurePerson(u);if(!p)continue;
  if(u.broken){this.stepBroken(u,dt);continue;}
  p.peakStress=Math.max(p.peakStress||0,p.stress||0);
  if(p.stress>BREAK.from){p.breakPressure=(p.breakPressure||0)+this.breakPressureRate(u,p)*dt;p.overSeconds=(p.overSeconds||0)+dt;}
  else p.breakPressure=Math.max(0,(p.breakPressure||0)-BREAK.drain*dt);
  if(p.breakPressure>=1&&!u.mounted&&!u.possessed)this.breakMan(u,p.observedLosses&&p.observedLosses.length?'after watching '+p.observedLosses.length+' of his own go down':'under fire');
 }
};
/* A broken man, one step. */
P.stepBroken=function(u     ,dt     ){
 const B=u.broken;
 u.roe='hold';u.aimTarget=null;
 const threat=(u.seen||[]).map((id     )=>this.entity(id)).find((v     )=>v&&v.alive&&dist(v,u)<BREAK.recover.threat)||null;
 if(threat||(u.suppression||0)>.25)B.quietSince=this.time;
 /* Coming round. */
 if(!B.came&&this.time-B.quietSince>BREAK.recover.quiet&&this.time>=(B.nextAsk||0)){
  B.nextAsk=this.time+BREAK.recover.every;
  if(this.random()<BREAK.recover.chance){B.came=this.time;u.intent='Come round: sitting where he is, no use to anybody today';this.log?.('BROKEN',(this.ensurePerson(u)?.name||'A soldier')+' has come round, and is sitting where he is.');}
 }
 if(B.came||B.kind==='freeze'){u.path=[];u.posture=B.kind==='freeze'&&!B.came?'prone':'crouch';return;}
 const to=B.to;
 if(to&&dist(u,to)>1.6){
  if(!u.path||!u.path.length||this.time>(B.routeAt||0)){B.routeAt=this.time+4;u.path=this.pathTo?this.pathTo(u,to):[{x:to.x,y:to.y}];if(!u.path.length)u.path=[{x:to.x,y:to.y}];}
  u.posture=B.kind==='flee'?'stand':'crouch';u.pace=B.kind==='flee'?'sprint':'walk';
  u.intent=B.kind==='flee'?'Broken: running':'Broken: crawling off to hide';
 }else{u.path=[];u.posture='prone';u.intent=B.kind==='flee'?'Broken: lying up where he stopped running':'Broken: hiding, and will not come out';}
};
/* What he notices of men creeping up on him, ours or theirs: a broken man is frightened of everybody. Seen,
   a running man runs again, a hiding one curls tighter, and either may cry out. */
P.brokenNotices=function(u     ,men     ){
 const B=u.broken;if(!B||B.kind==='freeze'||B.came)return null;
 if(this.time<(B.noticeAt||0))return null;
 B.noticeAt=this.time+BREAK.notice.every;
 const N=BREAK.notice;
 for(const m of men){
  const d=dist(m,u);if(d>N.range)continue;
  if(!this.sight(u,m))continue;
  const moving=m.path&&m.path.length;
  const p=N.rate*(1-d/N.range)*(moving?1:N.still)*(m.posture==='prone'?N.prone:1)*(this.timeOfDay==='night'?.6:1);
  if(this.random()<p*N.every)return m;
 }
 return null;
};

/* Going out with it: what he carries is a start on the pressure, past a point, and some of the stress. */
const baseFatigue=P.applyCampaignFatigue;
if(baseFatigue)P.applyCampaignFatigue=function(){
 baseFatigue.call(this);
 const roster=new Map((this.campaign&&this.campaign.state&&this.campaign.state.roster||[]).map((s     )=>[s.id,s]));
 const T=BREAK.strain;
 for(const u of this.units){
  if(u.team!==0||u.campaignId==null)continue;
  const s     =roster.get(u.campaignId);if(!s||!s.strain)continue;
  const p=this.ensurePerson?.(u);if(!p)continue;
  p.breakPressure=Math.max(p.breakPressure||0,Math.max(0,s.strain-T.from)*T.pressure);
  p.stress=clamp((p.stress||0)+s.strain*T.stress,0,1);
  p.strain=s.strain;
 }
};
P.step=function(dt     ){
 baseStep.call(this,dt);
 if(this.result)return;
 this.stepBreaking(dt);
};
/* A broken man thinks nothing the planner can use: he looks (perception, so he knows what frightens him),
   and that is all. */
P.thinkUnit=function(u     ){
 if(u&&u.broken&&u.alive&&!u.snatched){this.perceive?.(u);return;}
 return baseThink.call(this,u);
};
if(baseShoot)P.shoot=function(u     ,target     ,...rest       ){if(u&&(u.broken||u.snatched))return;return baseShoot.call(this,u,target,...rest);};

/* ---- bringing him in ------------------------------------------------------------------------------------------ */

const H=()=>S.huntModel||{};
/* One of ours: asked for by name, like one of theirs. Not one already off the field, not a man in a vehicle,
   not a casualty — the extraction file is for him. */
if(baseOrderHunt)P.orderHunt=function(u     ){
 if(!u||u.team!==0)return baseOrderHunt.call(this,u);
 const hunt=this.hunt;if(!hunt)return{ok:false,why:'There is no battle.'};
 const open=hunt.tasks.find((t     )=>t.open&&t.targetId===u.id);
 if(open){this.closeHunt(open,'CANCELLED','The task was called off.');return{ok:true,cancelled:true,why:open.detachment+' has been called off and is coming back.'};}
 if(u.isOperator)return{ok:false,why:'He is one of the detachment.'};
 if(u.dead)return{ok:false,why:'He is dead.'};
 if(u.incapacitated)return{ok:false,why:'He is down: that is a casualty, and the detachments go for those as an extraction.'};
 if(u.vehicle||u.mounted)return{ok:false,why:'He is in a vehicle.'};
 if(u.extractedOff||u.editorRemoved)return{ok:false,why:'He is already off the field.'};
 const all=this.extractionDetachments?this.extractionDetachments():[];
 if(!all.length)return{ok:false,why:'The formation has no special forces detachment: nobody has come through selection at the depot yet.'};
 const ready=(op     )=>!(op.outFor>0)&&!op.gone;
 const free=all.filter((d     )=>!this.detachmentBusy(d.name)&&d.operators.filter(ready).length>=3);
 if(!free.length)return{ok:false,why:'No detachment is free: every one is already committed.'};
 const det=free.sort((a     ,b     )=>((b.hunts?b.hunts.taken:0)-(a.hunts?a.hunts.taken:0)))[0];
 const task=this.beginHunt(u,det);
 task.friendly=true;
 task.lastSeen={x:u.x,y:u.y,t:this.time};
 /* Seen by theirs, a team going for one of ours is shot at, not finished: the quiet that matters is his and
    the ground round him, not their whole front. hunters.js ends a hunt for one of theirs the moment the team
    is seen close; this one goes on (stepHunt below). */
 task.compromised=true;task.seenBy=null;
 this.huntSay(task,det.name+' is going for '+task.targetName+(u.broken?', who has broken and '+(u.broken.kind==='flee'?'run':u.broken.kind==='hide'?'gone to ground':'frozen'):'')+': to bring him in, by force if it comes to it.');
 return{ok:true,task,why:det.name+' is going for him: covert, to watch for the moment and take him off the field — for his own good, and he will not come quietly.'};
};
/* Ours who could be brought in: the broken first. */
if(baseCandidates)P.huntCandidates=function(){
 const out=baseCandidates.call(this);
 for(const u of this.units){
  if(!u.alive||u.team!==0||!u.broken||u.snatched||u.isOperator)continue;
  out.unshift({u,name:this.ensurePerson?.(u)?.name||'A soldier',ours:true,broken:u.broken.kind,alone:true,others:0,asleep:false,
   wounded:!!(u.wounds&&u.wounds.length),moving:!!(u.path&&u.path.length),task:(this.hunt?.tasks||[]).find((t     )=>t.open&&t.targetId===u.id)||null});
 }
 return out;
};
/* Where he is: we know where our own men are while any of ours can see him, and where he was last seen when
   nobody can. */
P.ourEyesOn=function(target     ,up     ){
 const near=(up||[]).some((u     )=>dist(u,target)<70&&this.sight(u,target));
 if(near)return true;
 return this.units.some((v     )=>v.alive&&v.team===0&&v!==target&&!v.broken&&!v.isOperator&&dist(v,target)<55&&this.sight(v,target));
};
/* The moment, for one of ours: nobody of THEIRS near enough to see him taken, his back to them, or frozen. */
if(baseMoment)P.huntMoment=function(task     ,up     ,target     ){
 if(!task.friendly)return baseMoment.call(this,task,up,target);
 if(!target||!target.alive&&!target.incapacitated)return null;
 const eyes=up.some((u     )=>dist(u,target)<75&&this.sight(u,target));
 if(eyes)task.lastSeen={x:target.x,y:target.y,t:this.time};
 if(!eyes&&this.time-task.lastSeen.t>=4)return{visible:false};
 const theirs=this.units.filter((v     )=>v.alive&&v.team!==0&&!v.zombie&&!v.pw&&!v.vehicle);
 const near=theirs.filter((v     )=>dist(v,target)<(H().alone?H().alone.others:18));
 const watchers=theirs.filter((v     )=>!v.resting&&dist(v,target)<(H().alone?H().alone.seen:70)&&this.sight(v,target));
 const lead=up.find((u     )=>u.huntJob==='snatch')||up[0];
 const bearing=CinderDMath.atan2((lead?lead.y:task.hide.y)-target.y,(lead?lead.x:task.hide.x)-target.x);
 const facing=target.facing??target.angle??0;
 const off=Math.abs(CinderDMath.atan2(CinderDMath.sin(bearing-facing),CinderDMath.cos(bearing-facing)));
 const frozen=!!(target.broken&&(target.broken.kind==='freeze'||target.broken.came))||!!target.incapacitated;
 /* Hit, or darted and down: he cannot run and will not fight. A man of ours lying hurt is gone for even with
    some of theirs able to see the ground — not with them on top of him. */
 return{visible:true,alone:near.length===0,watchers:target.incapacitated&&!target.sedated?0:watchers.length,back:off>1.9,side:off>1.1,asleep:frozen,
  hurt:!!(target.wounds&&target.wounds.length&&target.hp<60),moving:!!(target.path&&target.path.length),firing:false,range:lead?dist(lead,target):99};
};
/* The last stretch onto one of ours: their men near him spoil it, ours do not; and what he notices is his
   own frightened look round, not the ordinary sight of an enemy. */
if(baseClose)P.huntClose=function(task     ,up     ,target     ,dt     ){
 if(!task.friendly)return baseClose.call(this,task,up,target,dt);
 if(!target||!target.alive&&!target.incapacitated)return;
 const K=H();
 const takers=up.filter((u     )=>u.huntJob==='snatch').slice(0,2);
 if(!takers.length)takers.push(up[0]);
 const theirs=this.units.some((v     )=>v.alive&&v.team!==0&&!v.zombie&&!v.pw&&!v.resting&&dist(v,target)<(K.alone?K.alone.others:18));
 if(theirs&&Math.min(...takers.map((u     )=>dist(u,target)))>3.5){task.state='WATCHING';task.watchSince=this.time-90;this.huntSay(task,'Some of theirs have come near him. Back to wait.');return;}
 for(const u of up)if(!takers.includes(u)){u.path=[];u.posture='prone';u.intent='Covering the snatch';}
 const facing=target.facing??target.angle??0;
 const behind={x:clamp(target.x-CinderDMath.cos(facing)*1.2,2,this.map.w-2),y:clamp(target.y-CinderDMath.sin(facing)*1.2,2,this.map.h-2)};
 let close=0;
 takers.forEach((u     ,i     )=>{
  const at=i?{x:behind.x-CinderDMath.sin(facing)*.9,y:behind.y+CinderDMath.cos(facing)*.9}:behind;
  const d=dist(u,target);
  if(d<=(K.takeAt||1.6))close++;
  if(d<(K.closeFrom||24)){
   const step=Math.min(d,(d<3?2.6:.55)*dt),a=CinderDMath.atan2(at.y-u.y,at.x-u.x);
   const nx=u.x+CinderDMath.cos(a)*step,ny=u.y+CinderDMath.sin(a)*step;
   if(!this.blocked(nx,ny,.3)){u.x=nx;u.y=ny;}else this.stepOperator(u,at,dt);
   u.angle=a;u.path=[];u.posture=d<3?'crouch':'prone';u.intent=d<3?'On him':'Crawling up on him';
  }else{this.stepOperator(u,at,dt);u.intent='Closing on him';}
 });
 const nearest=Math.min(...takers.map((u     )=>dist(u,target)));
 if(!task.alerted&&target.broken){
  const saw=this.brokenNotices(target,takers);
  if(saw){
   task.alerted=true;
   if(nearest>5){this.brokenFright(task,target,saw);return;}
   this.huntSay(task,'He has seen them, but they are on top of him: going for him anyway.');
  }
 }
 if(close>=1&&(close>=Math.min(2,takers.length)||nearest<1.1)){
  task.state='TAKING';task.takeUntil=this.time+(K.takeSeconds?K.takeSeconds[0]+this.random()*(K.takeSeconds[1]-K.takeSeconds[0]):4);
  const p=this.ensurePerson?.(target),a=attrOf(this,target)||{strength:.5,nerve:.5};
  const base=target.incapacitated||target.broken&&(target.broken.kind==='freeze'||target.broken.came)?BREAK.take.frozen:task.alerted?BREAK.take.alerted:BREAK.take.quiet;
  const skill=takers.reduce((s     ,u     )=>s+(this.ensurePerson?.(u)?.skills?.handling??.7),0)/takers.length;
  task.takeChance=clamp(base-(a.strength-.5)*.2-((p&&p.traits?p.traits.composure:.5)-.5)*.08+(skill-.7)*.2,.2,.99);
  task.takeRoll=this.random();
  this.huntSay(task,'On him.');
 }
};
/* He has seen them: a running man runs again, away from them; a hiding man curls up tighter and may cry out,
   and a cry carries to whoever is out there. The task goes on — they have to find him again. */
P.brokenFright=function(task     ,target     ,from     ){
 const B=target.broken;
 if(this.random()<BREAK.notice.shout*(1.3-((this.ensurePerson?.(target)?.traits?.composure)??.5)))this.brokenCry(target);
 if(B.kind==='flee'||B.kind==='hide'){B.kind='flee';B.to=this.breakRefuge(target,from);target.path=[];}
 task.state='STALKING';task.hide=null;task.alerted=false;task.relocated=(task.relocated||0)+1;
 this.huntSay(task,'He saw them coming and '+(B.kind==='flee'?'ran':'curled up')+(task.cried?', crying out':'')+'. After him again.');
};
/* A cry: theirs within earshot hear it, and know roughly where. */
P.brokenCry=function(target     ){
 const reach=((H().hear&&H().hear.shout)||65)*(this.soundCarry?this.soundCarry():1);
 for(const v of this.units){
  if(!v.alive||v.team===0||v.zombie||v.pw)continue;
  if(dist(v,target)>reach)continue;
  v.resting=false;
  if(this.startle)this.startle(v,target,'shout');
  if(!(v.memory&&v.memory.source==='sight'&&this.time-v.memory.time<4))v.memory={x:target.x,y:target.y,time:this.time,id:null,source:'sound',heard:'shout'};
 }
 this.log?.('HUNTERS','A cry from the man they are after: anybody of theirs near enough heard it.');
};
/* The struggle, on one of ours: if he fights free he runs, and they go after him again; they do not shoot
   him. */
if(baseTake)P.huntTake=function(task     ,up     ,target     ,dt     ){
 if(!task.friendly)return baseTake.call(this,task,up,target,dt);
 const takers=up.filter((u     )=>u.huntJob==='snatch'&&dist(u,target)<3);
 for(const u of takers){u.path=[];u.posture='crouch';u.intent='Taking him';}
 if(target.alive){target.path=[];target.intent='Struggling';}
 const quiet=task.takeRoll<task.takeChance;
 if(!quiet&&!task.heard){task.heard=true;this.brokenScuffle(target);}
 if(this.time<task.takeUntil)return;
 if(quiet||task.takeRoll<task.takeChance+.25){
  this.huntSay(task,quiet?(target.broken&&target.broken.kind==='freeze'?'Taken where he lay; he did not fight them.':'Taken quietly, from behind.'):'He fought, and it was heard — but they have him.');
  task.taken=quiet?'quietly':'after a struggle that was heard';
  this.huntSecureStart(task,target);
  return;
 }
 if(!target.broken)this.breakMan(target,'when they came for him');
 target.broken.kind='flee';target.broken.to=this.breakRefuge(target,takers[0]||null);
 this.brokenCry(target);task.cried=true;
 task.state='STALKING';task.hide=null;task.alerted=false;task.relocated=(task.relocated||0)+1;
 this.huntSay(task,'He fought free and ran, shouting. After him again.');
};
P.brokenScuffle=function(target     ){
 for(const v of this.units){
  if(!v.alive||v.team===0||v.zombie||v.pw)continue;
  if(dist(v,target)>((H().hear&&H().hear.scuffle)||16))continue;
  v.resting=false;if(this.startle)this.startle(v,target,'scuffle');
 }
};
/* Secured: not a prisoner — one of ours, held, calmed if he can be, and walked out between two of them. */
if(baseSecureStart)P.huntSecureStart=function(task     ,target     ){
 if(!task.friendly)return baseSecureStart.call(this,task,target);
 target.snatched=task.id;target.manual=true;target.roe='hold';target.path=[];target.goal=null;target.slot=null;
 /* Hurt, he is carried, as a darted man is. */
 if(target.incapacitated&&!target.sedated)target.sedated=this.time;
 target.intent=target.darted?'Unconscious: being carried in':target.incapacitated?'Hurt: being carried in':'Held, and being walked in';
 task.state='SECURING';task.secureUntil=this.time+(H().secureSeconds||7)*.6;
};
/* Off the field: to the aid post, not the cage. */
if(baseTaken)P.huntTaken=function(task     ,target     ){
 if(!task.friendly)return baseTaken.call(this,task,target);
 if(!task.open)return;
 target.snatchedOff=true;target.extractedOff=true;target.editorRemoved=true;target.alive=false;target.carriedBy=null;
 const det=this.extractionDetachments?this.extractionDetachments().find((d     )=>d.name===task.detachment):null;
 if(det&&det.hunts)det.hunts.taken++;
 this.closeHunt(task,'BROUGHT IN',task.targetName+' is off the field and on his way to the aid post: taken '+(task.taken||'in hand')+'.');
};
/* Called off with him in hand: let go where he is, still broken. */
if(baseCloseHunt)P.closeHunt=function(task     ,result     ,note     ){
 const was=task&&task.open;
 baseCloseHunt.call(this,task,result,note);
 if(!was||!task.friendly||result==='BROUGHT IN')return;
 const t=this.entity(task.targetId);
 if(t&&t.snatched===task.id&&!t.extractedOff){t.snatched=null;t.carriedBy=null;if(!t.broken)this.breakMan(t,'when they let him go');}
};
/* hunters.js says what it says of one of theirs; of one of ours some of it means something else. */
const baseSay=P.huntSay;
const OURS=[['He is asleep and nobody is near him. Going in.','He is still where he lies, and none of theirs are near him. Going in.'],
 ['He is lying hurt with nobody near him. Going in.','He is lying hurt, and none of theirs are near him. Going in.'],
 ['He is on his own with his back to us. Going in.','None of theirs near him, and his back to us. Going in.'],
 ['Walking him out between two of them.','Walking him in between two of them.']];
if(baseSay)P.huntSay=function(task     ,line     ){
 if(task&&task.friendly&&typeof line==='string')for(const [a,b] of OURS)if(line.includes(a))line=line.replace(a,b);
 return baseSay.call(this,task,line);
};
/* A friendly target is not a man of theirs: none of the ends hunters.js checks for one of theirs apply. */
if(baseStepHunt)P.stepHunt=function(task     ,dt     ){
 if(!task.friendly)return baseStepHunt.call(this,task,dt);
 const target=this.entity(task.targetId);
 if(!target||target.dead){if(task.state!=='EXFIL')return this.closeHunt(task,'DIED','He is dead. Coming back.');}
 else if(target.extractedOff&&!target.snatchedOff&&task.state!=='EXFIL')return this.closeHunt(task,'GONE','He is off the field already.');
 /* Seen by theirs close to: weapons free to defend themselves, and on. */
 if(!task.seenBy&&['STALKING','WATCHING','CLOSING'].includes(task.state)){
  const team=this.huntTeam(task).filter((u     )=>u.alive&&!u.mounted);
  for(const u of team){
   const by=this.units.find((v     )=>v.alive&&v.team!==0&&!v.zombie&&!v.pw&&(v.seen||[]).includes(u.id)&&dist(v,u)<((H().blown&&H().blown.close)||45));
   if(by){task.seenBy=by.id;for(const w of team)w.exposed=true;
    this.huntSay(task,'Seen by '+(this.ensurePerson?.(by)?.name||'one of theirs')+' at '+Math.round(dist(by,u))+' m: under fire, and going on.');break;}
  }
 }
 /* While he is free he can be seen from the hide; keep where he is. */
 if(target&&target.alive&&!target.snatched&&this.ourEyesOn(target,this.huntTeam(task)))task.lastSeen={x:target.x,y:target.y,t:this.time};
 return baseStepHunt.call(this,task,dt);
};

/* The battle over with one of ours in their hands: he comes in with them. */
const baseSettle=P.settleHunts;
if(baseSettle)P.settleHunts=function(){
 if(this.hunt&&!this._huntsSettled)for(const t of this.hunt.tasks){
  if(!t.open||!t.friendly)continue;
  const u=this.entity(t.targetId);
  if(u&&!u.dead&&u.snatched===t.id&&['SECURING','EXFIL'].includes(t.state)){if(!t.taken)t.taken='as the fighting ended';this.huntTaken(t,u);}
 }
 return baseSettle.call(this);
};

/* ---- what the campaign hears --------------------------------------------------------------------------------- */

if(baseOutcome)P.campaignOutcome=function(){
 const out=baseOutcome.call(this);
 if(!out||!this.campaign)return out;
 const won=out.result==='VICTORY';
 for(const entry of this.campaign.fielded){
  const u=this.unitById(entry.unit);if(!u)continue;
  const row=out.soldiers.find((s     )=>s.id===entry.id);if(!row)continue;
  const p=this.ensurePerson?.(u),T=BREAK.strain;
  if(p)row.strain=Math.round((T.peak*Math.pow(p.peakStress||0,2)+T.over*Math.min(T.overMax,p.overSeconds||0)+
   T.loss*Math.min(BREAK.lossesMax,(p.observedLosses||[]).length)+(u.wounds&&u.wounds.length?T.wounded:0))*1000)/1000;
  if(u.snatchedOff){
   row.state=row.severity?'WOUNDED':'FIT';
   row.broke={kind:u.broken?u.broken.kind:null,at:u.broken?Math.round(u.broken.at):null,brought:true,came:!!(u.broken&&u.broken.came)};
  }else if(u.broken&&u.alive){
   row.broke={kind:u.broken.kind,at:Math.round(u.broken.at),brought:false,came:!!u.broken.came,left:!won};
  }
 }
 out.broken=(this.broken||[]).length;
 return out;
};

/* The campaign side: a man who broke is out of the line for a while, sooner back if he was brought in. */
const C=root.CinderCampaign;
if(C&&C.extend){
 C.extend({onOutcome(c     ,outcome     ,report     ){
  if(!outcome||!outcome.soldiers||!report)return;
  /* Strain: the battle's on the men who fought it, and time off for the men who did not. */
  const T=BREAK.strain,fought=new Map(outcome.soldiers.map((r     )=>[r.id,r]));
  for(const s of c.roster||[]){
   if(s.state==='DEAD')continue;
   const r     =fought.get(s.id);
   s.strain=Math.round(clamp((s.strain||0)*(r?T.keep:T.rested)+(r&&r.strain||0),0,T.max)*1000)/1000;
  }
  for(const row of outcome.soldiers){
   if(!row.broke)continue;
   const s=(c.roster||[]).find((m     )=>m.id===row.id);if(!s||s.state==='DEAD'||s.state==='CAPTURED')continue;
   const r=(hash(s.id+':'+(c.operation||0))%1000)/1000;
   const span=row.broke.brought?BREAK.out.brought:BREAK.out.left;
   const weeks=Math.round(span[0]+r*(span[1]-span[0]));
   if(s.state==='FIT'){s.state='WOUNDED';s.outFor=Math.max(s.outFor||0,weeks);}
   else s.outFor=Math.max(s.outFor||0,weeks);
   s.stressCasualty={operation:c.operation||0,kind:row.broke.kind,brought:!!row.broke.brought,weeks};
   (report.broke??=[]).push({id:s.id,name:s.name,kind:row.broke.kind,brought:!!row.broke.brought,weeks,
    line:s.name+(row.broke.brought?' broke, and was brought in by the detachment: '+weeks+' week'+(weeks===1?'':'s')+' out of the line.':' broke, and came round on his own out there: '+weeks+' weeks out of the line.')});
  }
  if(report.broke&&report.broke.length)report.note=(report.note?report.note+' ':'')+(report.broke.length===1?report.broke[0].line:report.broke.length+' men broke under fire.');
 }});
}
C&&(C.breakModel=BREAK);
})(typeof globalThis!=='undefined'?globalThis:this);
