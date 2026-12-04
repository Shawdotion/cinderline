/* GENERATED from src/campaign-retreat.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Campaign 2.4 — breaking off an operation that is going wrong.

   The only ways out of a campaign battle were to win it or to lose it. A company that had walked
   into more than it could take kept walking into it until the rules said it had broken, and by
   then it was half the company and nobody had carried anybody anywhere. A commander who can see
   it going wrong calls it off before that, and the thing he is buying with the ground he gives up
   is his wounded.

   WITHDRAWAL is that order. The company commander takes every section back to its own start line
   by fire teams, and the last thing that happens on the position is the one that matters: men go
   back for the wounded. Anybody lying within reach who has not already been picked up is fetched,
   stabilised and carried, and a man carrying a casualty goes to the start line and off the field
   with him rather than to an aid post that is about to be behind the enemy. The company is off the
   field when it reaches its own edge. Whoever is still lying out there when the withdrawal ends is
   left, and on ground the enemy holds that means taken.

   THEY NOTICE. Not at once, and not from the order: from what their men see — ours going back,
   and men carrying other men — accumulated until it is more than one man's impression, and then
   the time it takes to reach their commander over the net. Their commander then decides what it
   is worth to him, from HIS picture of us against what he has left standing. A commander who
   thinks he has the men to do it presses: he keeps a section on the objective and sends the rest
   after us, and they go for the stretcher parties, because a force that is carrying its wounded is
   slow, bunched and cannot fire back. A commander who does not think so lets us go.

   Nothing here decides a result early. While the company is withdrawing, the ordinary rules that
   end an operation — the objective held, a side broken, a force gone — are suspended for it: men
   walking off their own edge are not a destroyed attack. The withdrawal ends when everybody who
   is going to get off has got off, or when it has run long enough that whoever is still out there
   is not coming back, and the operation is recorded as given up, with the men it saved. */
(function(root){
'use strict';
const Sim=root.CinderSim;
if(!Sim)return;
const {Simulation:S,dist,clamp}=Sim,P=S.prototype;
const baseStep=P.step,baseResolve=P.resolveObjectives,baseCulminate=P.checkCulmination,baseBreakOff=P.checkBreakOff,
 baseDest=P.dragDestination,baseFind=P.findCasualty,baseSelect=P.selectTarget,baseRally=P.rallyFor;

const RETREAT={
 offEdge:9,                 // metres from his own edge at which a man is off the field
 maxSeconds:420,            // after this, whoever is still out there is left there
 settle:20,                 // seconds with nobody left to leave before it is over
 fetchRange:70,             // how far back a man will go for a casualty while the company withdraws
 fetchEvery:2,
 evidence:4,                // sightings of our men going back before one of theirs is sure of it
 netDelay:[6,18],           // seconds for it to reach their commander
 pursueOdds:.7,             // their standing men against their estimate of ours
 pursueMin:5,               // fewer than this and they are not chasing anybody
 carrierValue:22            // what a man with a casualty on him is worth as a target in a pursuit
};
S.retreatModel=RETREAT;

/* ---- the order ------------------------------------------------------------------------------------ */

/* Which way is off the field for a side: its own edge, along the axis the battle is fought on. */
P.homeEdge=function(team     ){
 const base=this.bases&&this.bases[team]!=null?this.bases[team]:(team?this.map.w-8:8);
 return base<this.map.w/2?{axis:'x',at:2}:{axis:'x',at:this.map.w-2};
};
P.offTheField=function(u     ,team     ){
 const e=this.homeEdge(team);
 return Math.abs(u.x-e.at)<RETREAT.offEdge;
};
P.exitPointFor=function(u     ,team     ){
 const e=this.homeEdge(team);
 return{x:clamp(e.at+(e.at<this.map.w/2?4:-4),3,this.map.w-3),y:clamp(u.y,4,this.map.h-4)};
};

P.canWithdraw=function(team=0){
 if(this.result||this.decided||this.aftermath)return'The operation is already decided.';
 if(this.retreat)return'The company is already withdrawing.';
 if(!this.units.some((u     )=>u.team===team&&u.alive&&!u.zombie&&!u.editorRemoved))return'There is nobody left to withdraw.';
 return null;
};
P.orderWithdrawal=function(team=0){
 const no=this.canWithdraw(team);
 if(no)return{error:no};
 const wounded=this.units.filter((u     )=>u.team===team&&u.incapacitated&&!u.dead&&!u.editorRemoved).length;
 this.retreat={team,since:this.time,phase:'WITHDRAWING',
  evidence:0,noticedAt:null,decidedAt:null,pursuing:null,why:null,
  off:0,carriedOff:0,left:0,lastLeftAt:this.time,woundedAtStart:wounded};
 /* The company commander runs it. A section still under the player's hand would stand where it is
    and wait to be told, and a withdrawal that half the company does not take part in is not one. */
 if(team===0&&this.setAllReins)this.setAllReins('auto',0);
 for(const u of this.units)if(u.team===team&&u.alive&&!u.zombie){u.retreating=true;u.commitUntil=0;}
 const co=this.companyNode?.(team);if(co)co.nextAt=0;
 this.planAt=0;
 /* Every vehicle that can move goes back too. It carries nobody — getting a wounded man into the
    back of a carrier under fire is a job for the evacuation chain, not the driver — but it is not
    left on the position for the enemy to take. */
 for(const v of this.vehicles||[]){
  /* (The evacuation 7.87: not a civilian's car on the road) */
  if(v.team!==team||v.civilian||v.hp<=0||v.knockedOut||v.destroyed)continue;
  const to=this.exitPointFor(v,team);
  v.path=this.routeNear?this.routeNear(v,to):this.pathTo(v,to,true);
  v.playerOrderedUntil=this.time+1e6;v.intent='Withdrawing with the company';
 }
 this.log('WITHDRAWAL ORDERED',wounded?'The company is breaking off and getting its '+wounded+
  ' wounded out. Every section back to the start line.':'The company is breaking off. Every section back to the start line.');
 this.commandEvent?.(team,'ORDER','ALL CALLSIGNS, WITHDRAW NOW. BRING THE WOUNDED. RV THE START LINE, OUT');
 return{said:'Withdrawing. Bring the wounded.',wounded};
};

/* ---- the company, going back ------------------------------------------------------------------------ */

/* Checked before the operation's own mission, and quiet once the operation is decided. */
(S.missionHooks??=[]).push(function(           team     ){
 const r=this.retreat;
 if(!r||this.aftermath||this.decided)return null;
 if(team===r.team)return{type:'WITHDRAW',reason:'Withdrawal: getting the wounded out and getting clear'};
 if(r.pursuing)return{type:'CUSTOM',plan:pursuitPlan,press:{attackRatio:.35}};
 return null;
});
/* Back to the start line means off the field: the rally point for a withdrawing side is its own
   edge, level with where each section is, not the base line a few metres in from it where a
   section would stop and wait for the enemy to catch it up. */
P.rallyFor=function(team     ,from     ){
 const r=this.retreat;
 if(r&&!r.done&&team===r.team)return this.exitPointFor(from||{x:0,y:this.map.h/2},team);
 return baseRally?baseRally.call(this,team,from):null;
};

/* A wounded man goes out with the company, not to an aid post the company is leaving behind. */
P.dragDestination=function(u     ,patient     ){
 const r=this.retreat;
 if(r&&!r.done&&u.team===r.team){
  const to=this.exitPointFor(u,r.team);
  return{x:to.x,y:to.y,rear:true,override:true,exit:true};
 }
 return baseDest.call(this,u,patient);
};
/* The last thing done on a position is going back for the wounded. A man who would not cross open
   ground for a casualty who was not bleeding badly does now — nobody is coming back for him later —
   and he goes further for him. */
P.findCasualty=function(u     ){
 const r=this.retreat;
 /* The man he was sent back for, while there is still somebody there to fetch — not whoever
    scores best from wherever he happens to be standing on the way. */
 if(r&&!r.done&&u.team===r.team&&u.fetching!=null){
  const v=this.unitById(u.fetching);
  if(v&&!v.dead&&!v.editorRemoved&&v.incapacitated&&v.draggedBy==null&&
   !this.units.some((w     )=>w!==u&&w.alive&&w.treating===v.id))return v;
 }
 const found=baseFind.call(this,u);
 if(found||!r||r.done||u.team!==r.team)return found;
 let best=null,score=-Infinity;
 for(const v of this.units){
  if(v===u||v.team!==u.team||v.dead||v.zombie||!v.vitals||v.editorRemoved)continue;
  if(!v.incapacitated)continue;
  if(v.draggedBy!=null)continue;
  if(this.units.some((w     )=>w!==u&&w.alive&&(w.treating===v.id||w.fetching===v.id)))continue;
  const d=dist(u,v);
  if(d>RETREAT.fetchRange)continue;
  const s=v.vitals.bleed*4000+8-d*.3+(u.weapon==='MEDIC'?10:0);
  if(s>score){score=s;best=v;}
 }
 return best;
};

/* Who goes back for whom: the nearest man who is free and not pinned, to each casualty nobody has
   yet. Asked every couple of seconds; the medical chain does the treating and the carrying. */
P.retreatFetch=function(){
 const r=this.retreat;
 if(this.time<(r.fetchAt||0))return;
 r.fetchAt=this.time+RETREAT.fetchEvery;
 const team=r.team;
 /* A man who cannot walk (injuries.js: a broken leg, both legs, the pelvis) fights from the ground where he lies —
    but a withdrawal is going, and he is not going with it on his own: he is a man to be carried out, and while
    he is dragged he does not fight. */
 for(const v of this.units){
  if(v.team!==team||!v.alive||v.incapacitated||v.dead||v.editorRemoved||v.zombie||v.vehicle)continue;
  if(v.injury&&v.injury.mobility&&v.injury.mobility!=='walk')this.incapacitate(v,false,'cannot walk: to be carried out');
 }
 const lying=this.units.filter((v     )=>v.team===team&&v.incapacitated&&!v.dead&&!v.editorRemoved&&v.draggedBy==null&&v.vitals);
 for(const v of lying){
  if(this.units.some((w     )=>w.alive&&w.team===team&&(w.fetching===v.id||w.treating===v.id)))continue;
  let best=null,bd=RETREAT.fetchRange;
  for(const u of this.units){
   if(!u.alive||u.team!==team||u.zombie||u.incapacitated||u.editorRemoved||u.vehicle)continue;
   if(u.dragging!=null||u.carryingFor!=null||u.treating!=null||u.fetching!=null)continue;
   if(u.suppression>.72)continue;
   const d=dist(u,v);if(d<bd){bd=d;best=u;}
  }
  if(!best)continue;
  best.fetching=v.id;best.careAt=0;best.commitUntil=0;
  this.assignTactical?.(best,v,'Going back for '+(this.ensurePerson?.(v)?.name||'a casualty'));
 }
 // A fetch is over when he has him, or somebody else has, or there is nothing to fetch.
 for(const u of this.units){
  if(u.fetching==null)continue;
  const v=this.unitById(u.fetching);
  if(!u.alive||u.dragging!=null||!v||v.dead||v.editorRemoved||v.draggedBy!=null)u.fetching=null;
 }
};

/* Off the field: at his own edge, and anybody he is carrying goes with him. */
P.retreatLeave=function(){
 const r=this.retreat,team=r.team;
 for(const u of this.units){
  if(u.team!==team||!u.alive||u.zombie||u.editorRemoved||u.incapacitated)continue;
  if(!this.offTheField(u,team))continue;
  if(u.carryingFor!=null&&this.unitById(u.carryingFor)?.dragging!=null)continue;   // stays with the front man
  const patient=u.dragging!=null?this.unitById(u.dragging):null;
  const partner=u.carryPartner!=null?this.unitById(u.carryPartner):null;
  if(patient){
   this.dropCasualty?.(u,null);
   patient.draggedBy=null;patient.carried=null;
   /* Off the field with him. A walking wounded man on somebody's arm is as off it as a man on a
      stretcher; neither is a combatant on this field any more. */
   patient.alive=false;patient.editorRemoved=true;patient.withdrawnOff=true;patient.carriedOff=true;patient.path=[];
   r.carriedOff++;
   this.log('WITHDRAWAL',(this.ensurePerson?.(u)?.name||u.squad)+' has got '+(this.ensurePerson?.(patient)?.name||'a casualty')+' off the field.');
  }
  for(const m of [u,partner]){
   if(!m||!m.alive||m.editorRemoved)continue;
   m.alive=false;m.withdrawnOff=true;m.editorRemoved=true;m.path=[];m.fetching=null;m.carryingFor=null;
   this.withdrawn[team]=(this.withdrawn[team]||0)+1;
   r.off++;r.lastLeftAt=this.time;
  }
 }
 for(const v of this.vehicles||[]){
  if(v.team!==team||v.hp<=0||v.editorRemoved||v.departed)continue;
  if(this.offTheField(v,team)){v.departed=true;v.editorRemoved=true;v.withdrawnOff=true;}
 }
};

/* ---- them: noticing, and deciding ---------------------------------------------------------------------- */

P.retreatNotice=function(dt     ){
 const r=this.retreat,them=1-r.team;
 if(r.noticedAt!=null)return;
 /* What their men can see of it: ours going the wrong way, and men carrying men. */
 let seen=0;
 for(const u of this.units){
  if(!u.alive||u.team!==them||u.zombie||!u.seen||!u.seen.length)continue;
  for(const id of u.seen){
   const v=this.unitById(id);
   if(!v||v.team!==r.team)continue;
   if(v.dragging!=null||v.carryingFor!=null)seen+=1;
   else if(v.retreating&&v.path&&v.path.length)seen+=.5;
  }
 }
 r.evidence+=Math.min(3,seen)*dt;
 if(r.evidence<RETREAT.evidence)return;
 const k=((Math.imul((this.operationSeed||this.seed||1)^0x4e7a,2654435761)>>>0)%1000)/1000;
 r.noticedAt=this.time+RETREAT.netDelay[0]+k*(RETREAT.netDelay[1]-RETREAT.netDelay[0]);
};
P.retreatDecide=function(){
 const r=this.retreat,them=1-r.team;
 if(r.noticedAt==null||r.pursuing!=null||this.time<r.noticedAt)return;
 const standing=this.units.filter((u     )=>u.alive&&u.team===them&&!u.zombie&&!u.incapacitated&&!u.editorRemoved&&!u.prisoner).length;
 /* His estimate of us is his picture of us: what his side has seen recently, not what is there. */
 const picture=this.picture?this.picture(them):[];
 const known=new Set(picture.filter((p     )=>this.time-p.time<60&&p.id!=null&&!this.unitById(p.id)?.vehicle).map((p     )=>p.id)).size;
 const estimate=Math.max(known,1);
 const cdr=this.companyCommander?this.companyCommander(them):true;
 r.decidedAt=this.time;
 if(cdr&&standing>=RETREAT.pursueMin&&standing>=estimate*RETREAT.pursueOdds){
  r.pursuing=true;
  r.why='They have seen us going back, and with '+standing+' of theirs against about '+estimate+' of ours they are coming after us';
  const co=this.companyNode?.(them);if(co)co.nextAt=0;
  this.commandEvent?.(them,'ORDER','THEY ARE PULLING BACK. AFTER THEM. GO FOR THE STRETCHERS, OUT');
  this.log('THEY ARE PURSUING',r.why+'. Anybody carrying a casualty is in the open and slow.');
 }else{
  r.pursuing=false;
  r.why=standing<RETREAT.pursueMin||!cdr?'They have seen us going back and have not got the men to follow':
   'They have seen us going back and are letting us go: about '+estimate+' of ours against '+standing+' of theirs';
  this.log('THEY ARE HOLDING',r.why+'.');
 }
};
/* The pursuit: one section keeps what they hold, and the rest go after the withdrawal where they
   last saw it, the stretcher parties first. */
function pursuitPlan(           team     ,free     ,picture     ,tasks     ,why     ){
 const r=this.retreat;
 const sectors=(this.sectors||[]).filter((p     )=>p.owner===team);
 let pool=free.slice();
 if(sectors.length&&pool.length>1){
  const p=sectors[0];
  pool.sort((a     ,b     )=>dist(a.at,p)-dist(b.at,p));
  const keep=pool.shift();
  tasks[keep.key]=S._newTask('DEFEND',p,{objectiveId:p.id,reason:'Holding what was taken while the rest pursue'});
 }
 /* Where they were seen, and whether they were seen carrying somebody — from the reports, not from
    the men: this used to read whether each of ours was carrying a casualty now, and whether he had
    already walked off the field, neither of which anybody on their side could know. */
 const marks=picture.filter((m     )=>this.time-m.time<30&&m.id!=null&&!m.vehicle)
  .map((m     )=>({x:m.x,y:m.y,carrying:!!m.carrying}))
  .sort((a     ,b     )=>(b.carrying?1:0)-(a.carrying?1:0));
 const edge=this.homeEdge(r.team);
 for(const q of pool){
  const mark=marks.length?marks.slice().sort((a     ,b     )=>(b.carrying?30:0)-(a.carrying?30:0)+dist(a,q.at)-dist(b,q.at))[0]:null;
  const at=mark?{x:mark.x,y:mark.y}:{x:clamp(edge.at+(edge.at<this.map.w/2?20:-20),4,this.map.w-4),y:q.at.y};
  tasks[q.key]=S._newTask('ATTACK',this.standable?this.standable(at):at,{reason:mark&&mark.carrying?'Pursuit: after the men carrying their wounded':'Pursuit: pressing the withdrawal',press:true});
 }
 why.push('Pursuing the withdrawal');
}
/* A pursuer shoots at what is getting away with something. */
P.selectTarget=function(u     ,candidates     ){
 const r=this.retreat;
 if(!r||!r.pursuing||r.done||!u||u.team===r.team||!candidates||candidates.length<2)return baseSelect.call(this,u,candidates);
 const carrying=candidates.filter((v     )=>v.dragging!=null||v.carryingFor!=null);
 if(!carrying.length)return baseSelect.call(this,u,candidates);
 const pick=baseSelect.call(this,u,candidates);
 if(pick&&(pick.dragging!=null||pick.carryingFor!=null))return pick;
 /* A carrier within the gun's easy reach is worth more than whatever else the man was going to
    shoot, unless that is somebody shooting back at him from close. */
 const spec=this.weaponSpec?this.weaponSpec(u):null,reach=(spec?.range||400)*.6;
 const near=carrying.filter((v     )=>dist(u,v)<reach).sort((a     ,b     )=>dist(u,a)-dist(u,b))[0];
 if(!near)return pick;
 if(pick&&this.isEngaging&&this.isEngaging(pick,u,this.time)>=1&&dist(u,pick)<dist(u,near)-10)return pick;
 return near;
};

/* ---- the rules that end an operation wait for it ---------------------------------------------------------- */

P.resolveObjectives=function(dt     ){
 baseResolve.call(this,dt);
 const r=this.retreat;
 if(!r||r.done)return;
 // Men walking off their own edge are not an attack destroyed and not a position abandoned.
 this.result=null;this.endReason=null;
};
P.checkCulmination=function(){
 if(this.retreat&&!this.retreat.done)return;
 return baseCulminate?baseCulminate.call(this):undefined;
};
/* Nor is a company that is already breaking off broken again by the men it has got away: every man who walks off
   his own edge counted against its strength, and a withdrawal still bringing in its last casualty was ended as
   "lost seventy per cent of its strength and breaking off", with the men it had saved counted as the cost. */
P.checkBreakOff=function(){
 if(this.retreat&&!this.retreat.done)return;
 return baseBreakOff?baseBreakOff.apply(this,arguments):undefined;
};

P.retreatEnd=function(){
 const r=this.retreat,team=r.team;
 const still=this.units.filter((u     )=>u.team===team&&u.alive&&!u.zombie&&!u.editorRemoved&&!u.incapacitated).length;
 const over=this.time-r.since>RETREAT.maxSeconds;
 const clear=!still&&this.time-r.lastLeftAt>RETREAT.settle*.25;
 if(!over&&!clear)return false;
 r.done=true;r.phase='COMPLETE';
 /* Left behind. On ground the enemy holds, a wounded man who is not carried off is taken; a man
    still on his feet out there when it ends is cut off, and most of those are taken too. */
 const them=1-team,theirs=this.units.some((u     )=>u.alive&&u.team===them&&!u.zombie);
 for(const u of this.units){
  if(u.team!==team||u.zombie||u.editorRemoved||u.dead)continue;
  if(!(u.incapacitated||u.alive))continue;
  if(theirs&&this.takePrisoner){this.takePrisoner(u,them,'collected');r.left++;}
  else if(u.alive){u.alive=false;u.withdrawnOff=true;u.editorRemoved=true;r.off++;}
  else r.left++;
 }
 const winner=1-team;
 const reason=(team===0?'We':'They')+' withdrew'+
  (r.carriedOff?', carrying '+r.carriedOff+' wounded off the field':'')+
  (r.left?'; '+r.left+' left behind':'')+
  (r.pursuing?'. They came after us':r.pursuing===false?'. They let us go':'');
 this.decided={result:winner===0?'VICTORY':'DEFEAT',reason,winner,at:this.time,withdrawal:true};
 this.aftermath={phase:'COMPLETE',winner,loser:team,since:this.time,done:true,transports:[],lifted:0};
 this.result=this.decided.result;
 this.endReason=reason;
 this.log('WITHDRAWAL COMPLETE',reason+'.');
 return true;
};

P.retreatStatus=function(){
 const r=this.retreat;if(!r)return null;
 const team=r.team;
 return{phase:r.done?'WITHDRAWN':'WITHDRAWING',since:Math.round(this.time-r.since),
  off:r.off,carriedOff:r.carriedOff,left:r.left,
  lying:this.units.filter((u     )=>u.team===team&&u.incapacitated&&!u.dead&&!u.editorRemoved&&u.draggedBy==null).length,
  carrying:this.units.filter((u     )=>u.team===team&&u.alive&&u.dragging!=null).length,
  still:this.units.filter((u     )=>u.team===team&&u.alive&&!u.zombie&&!u.editorRemoved&&!u.incapacitated).length,
  noticed:r.noticedAt!=null&&this.time>=r.noticedAt,pursuing:r.pursuing,why:r.why};
};

P.step=function(dt     ){
 const r=this.retreat;
 if(r&&!r.done&&!this.result){
  this.retreatFetch();
  this.retreatNotice(dt);
  this.retreatDecide();
 }
 baseStep.call(this,dt);
 if(r&&!r.done&&!this.result){
  this.retreatLeave();
  this.retreatEnd();
 }
};
})(typeof globalThis!=='undefined'?globalThis:this);
