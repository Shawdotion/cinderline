/* GENERATED from src/infected-mind.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 1 (B) — the infected's own minds on the map (LIVING-PLAN §3.2, §3.4; living-agents M6, M7).

   The outbreak's infected shared one memory. Whatever any of them found out — a man seen, a shot heard — went on a
   list, a field was built from it every second, and every one of them that was looking for anything walked down that
   field, wherever it was. A team seen by one in the north street was walked towards by one in the south street that
   had heard nothing. A hunter's groan woke each dormant one within eleven metres four times in ten, by rule.

   Here each has its own, and nothing else:
   - an EXCITATION E (0..1) and ONE TARGET: a place, when it was set, how strongly, and what set it. A sound raises E by
     how far it stood over the background and the margin (sound-level.js), and puts the target where it seemed to come
     from, with an error of a tenth of the range (precinct.md §2.4); a man seen sets E to 1 and the target where he is.
     E falls away so that fully roused it is dormant again in 45 to 90 seconds, each its own (FICTION, the outbreak's
     calm): a lull of a minute and a half stops the flow, and each one settles where it is, closer than it was.
   - Its MODE is read from those, not ordered: dormant (E under 0.05), drawn (a target, walking to it, or standing at it
     listening), hunting (a man in sight), following (below). A hunter that loses its man goes to where it last saw him,
     and stands there listening; nothing tells it where he went.
   - FOLLOWING (Ward, Sumpter, Couzin, Hart & Krause 2008; Couzin et al. 2002, 2005). One with nothing of its own to go
     to that sees n of the others moving the same way near it falls in with them with a chance of n^k / (n^k + Q^k) a
     second (Q 3, k 2.5, EST), n counted by how much they agree on the way (n times the length of their mean heading).
     It walks the way they walk; it does not know where they are going. It is roused as they are, a little less (0.9
     of their mean, at most 0.3), and following never renews it: a herd with no new noise runs down as its leaders do.
   - GROANS ARE SOUNDS: one that finds a man groans (75 dB at a metre, FICTION), and every second the moving ones in
     each 16 m square are a source of 75 + 10 log10 n through the same function. By day that wakes almost nothing
     beyond arm's reach; at night two hundred moving wake the dormant within fifty metres (LIVING-PLAN Appendix A.3).
     So by day hordes grow by sight and following, at night by sound as well.
   - SIGHT: one function for every infected, its type's distance times the light where the man is (senses.js
     levelAtCached; never brighter than day, never darker than the outbreak's night), times his posture and movement,
     looked for in the men index's squares near it instead of over every unit. The noticing (sure at once close in,
     seconds of staring at the edge) is the outbreak's, kept as it was.
   Every target's cause is counted (S.infectedMindModel.stats.causes): sound, sight, follow, nest, county. None is shared.

   Types from bodies (S.infectedTypeOf): where a town gives a person's body (town-register.js), what he turned into is
   read from it — runners from the young and fit, brutes from the big, crawlers from the broken, bloaters from the long
   dead, a screamer now and then (FICTION) — not drawn from a mix.

   Cost: a sense evaluation is the squares near it and a sight line for each man in reach; a sound is one level per
   infected in its reach. S.infectedMindModel.on is the switch (S.livingSwitches); it is not on without the county
   (horde-county.js) in any mode that has one: the shared field alone made the missions easier, and they were found
   too easy (LIVING-PLAN §3.2, R22). */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;

const MIND     ={
 on:true,
 /* How long a stirred one goes on: from fully roused to dormant in 45-90 s, each its own (FICTION: outbreak.js's
    calm, the time an alerted one went on looking). E falls by e in a third of that (ln 20 = 3.0). */
 calm:[45,90],
 dormant:.05,             // E under which it is dormant
 hear:{base:.3,per:25},   // E a sound gives: .3 and a further 1 for every 25 dB over the threshold, at most 1
 err:{share:.1,max:40},   // where a sound seemed to come from: a tenth of the range, at most this (m)
 reached:3,               // m: at its target, it stands and listens
 lost:8,                  // s: a hunter that has lost its man goes on to where it saw him for this long
 follow:{r:12,Q:3,k:2.5,speed:.4,E:.3,pass:.9,ahead:15,lose:5},
 groan:75,                // dB at a metre (FICTION; S.livingParams.groan)
 sightWorth:40,           // a man seen holds its target as a sound this many dB over would (then fades with E)
 crowdEvery:1,            // s between the moving ones' groans as sources
 stats:{causes:{},woke:{hearing:0,sight:0,follow:0},recruits:{hearing:0,sight:0},joins:0,hunts:0,groans:0,heard:0,senses:0}
};
S.infectedMindModel=MIND;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('infectedMindModel'))L.push('infectedMindModel');}
const OB=()=>S.outbreakModel;
const ZDUE=globalThis.CinderZSchema?globalThis.CinderZSchema.FLAG.DUE:128;   // a row thinking this step (z-schema.js)
const param=(n     ,d     )=>{try{return S.livingParam?S.livingParam(n):d;}catch(e){return d;}};

/* ---- its own dice: the battle's seed, its id and its own count, so nothing it draws moves anybody else's ---------- */
P.mindDice=function(u     ){
 u._md=(u._md||0)+1;
 return S.livingDice?S.livingDice(this.diceSeed||0,(u.id|0)+0x51ed,u._md):((Math.imul((u.id|0)+1,2654435761)>>>0)^Math.imul(u._md,40503))%1e6/1e6;
};

/* ---- excitation -------------------------------------------------------------------------------------------------- */
function ensure(sim     ,u     ){
 const zs=u.zs||(u.zs={mode:'IDLE',home:{x:u.x,y:u.y},until:0,target:null,lastSeen:-99,idleAt:0});
 if(zs.tau==null)zs.tau=(MIND.calm[0]+sim.mindDice(u)*(MIND.calm[1]-MIND.calm[0]))/CinderDMath.ln(1/MIND.dormant);
 if(zs.E==null){
  /* One the old ways set going (a wave, a nest, the old hearing): as excited as it has calm left. */
  zs.E=zs.mode==='HUNT'?1:zs.mode==='ALERT'&&zs.until>sim.time?clamp(CinderDMath.exp((zs.until-sim.time)/zs.tau)*MIND.dormant,MIND.dormant,1):0;
  zs.Et=sim.time;
 }
 return zs;
}
const eNow=(zs     ,t     )=>zs.E>0?zs.E*CinderDMath.exp(-(t-(zs.Et??t))/(zs.tau||60)):0;
P.mindExcitation=function(u     ){const zs=u&&u.zs;return zs?eNow(zs,this.time):0;};
function excite(zs     ,t     ,e     ){const now=eNow(zs,t);zs.E=Math.max(now,Math.min(1,e));zs.Et=t;}
function setTarget(sim     ,zs     ,x     ,y     ,strength     ,cause     ){
 zs.target={x:clamp(x,2,sim.map.w-2),y:clamp(y,2,sim.map.h-2)};zs.tS=strength;zs.tT=sim.time;zs.cause=cause;zs.reachedAt=null;
 const C     =MIND.stats.causes;C[cause]=(C[cause]||0)+1;
}

/* ---- the living, the infected, near a place -----------------------------------------------------------------------
   P.infectedList and P.forInfectedNear moved to z-access.js at Stage 2's gate (STAGE2-PLAN §5.1 item 3), unchanged:
   with a store of the infected they answer for its rows too. */
/* Is it indoors (asked once a second, an infected's own). */
function inside(sim     ,u     ,zs     ){
 if(zs.inT==null||sim.time-zs.inT>1){zs.inT=sim.time;zs.inside=!!(sim.indoors&&sim.indoors(u));}
 return zs.inside;
}

/* ---- sight ------------------------------------------------------------------------------------------------------- */
/* The men's facts for the rows' minds (STAGE2-PLAN §4.5, HYBRID §10.1: two thirds of a think was its questions of the
   world, a fifth of them a man's light and whether he was indoors, asked again for every one of them that looked at
   him): by his place in the roll, filled as first asked and kept for the step. Both are functions of where he stands
   and the step's light, and the rows think at the step's start, before anybody walks (z-store.js); a man a blow knocks
   a step in that time keeps the light and the roof he stood under until the next step. The questions are asked in the
   order they were. */
function menFacts(sim     ){
 let F=sim._zFacts;
 if(!F||F.of!==sim.units){F=sim._zFacts={of:sim.units,tick:-1,n:0,light:new Float64Array(64),lt:new Int32Array(64),ins:new Int8Array(64),it:new Int32Array(64),lightOf,inOf};}
 const n=sim.units.length;
 if(n>F.light.length){const m=Math.max(n,F.light.length*2);
  const l=new Float64Array(m);l.set(F.light);F.light=l;const a=new Int32Array(m);a.set(F.lt);F.lt=a;
  const b=new Int8Array(m);b.set(F.ins);F.ins=b;const c=new Int32Array(m);c.set(F.it);F.it=c;}
 return F;
}
function lightOf(           sim     ,v     ,j     ){
 if(j<0||j>=this.light.length||sim.units[j]!==v)return sim.infectedLight(v);
 const t=sim.tick+1;if(this.lt[j]===t)return this.light[j];
 this.lt[j]=t;return this.light[j]=sim.infectedLight(v);
}
function inOf(           sim     ,v     ,j     ){
 if(j<0||j>=this.ins.length||sim.units[j]!==v)return sim.indoors(v);
 const t=sim.tick+1;if(this.it[j]===t)return this.ins[j]===1;
 this.it[j]=t;const r=!!sim.indoors(v);this.ins[j]=r?1:0;return r;
}
/* Who a dormant or searching one can see: its type's distance, the light where the man is, how he is (outbreak.js's
   rules, kept), from the men index's squares. The plainest to see as zs.q (how far into what it can see of him). */
P.mindPrey=function(u     ,T     ,zs     ){
 const S_=OB().sight;MIND.stats.senses++;
 const alerted=zs.mode==='IDLE'?1:S_.alerted;
 const far=T.sense*alerted*1.4;
 let best=null,bq=1;
 const uIn=this.indoors?this.indoors(u):false;
 /* Stage 2, with the store: the men's facts once a step (menFacts below), read instead of asked for each pair. The same
    answers: a man's light and whether he is indoors are what they were at the step's start, and the minds of the rows
    run then, before anybody moves. */
 const F=this.Z&&this.Z.open&&this.menNear?menFacts(this):null;
 const stageOn=!!(S.zStageModel&&S.zStageModel.on===true&&S.infectedSight);
 let j=-1;
 const look=(v     )=>{
  if(!v||!v.alive||v.zombie||v.team!==0||v.editorRemoved||v.lifted)return;
  const dx=v.x-u.x,dy=v.y-u.y;if(Math.abs(dx)>far||Math.abs(dy)>far)return;
  const reach=T.sense*S.infectedEye(F?F.lightOf(this,v,j):this.infectedLight(v),T.sense)*alerted;
  const d=Math.hypot(dx,dy);
  const moving=(v._speed||0)>.3||!!(v.path&&v.path.length);
  const running=moving&&(v.pace==='run'||v.pace==='sprint');
  const k=(S_.posture[v.posture]||1)*(running?S_.moving:moving?1:S_.still)*(this.indoors&&(F?F.inOf(this,v,j):this.indoors(v))&&!uIn?S_.indoors:1)*
   /* Stage 2: its eyes by how long it has been dead (infected-stage.js; 1 with the switch off or nobody knowing) */
   (stageOn?S.infectedSight(u,!moving,this.time):1);
  const q=d/(reach*k);
  if(q>=bq)return;
  if(!this.sight(u,v))return;
  best=v;bq=q;
 };
 if(this.menNear){const idx=this.menNear(u.x,u.y,far,this._mindNear||(this._mindNear=[]));for(let i=0;i<idx.length;i++){j=idx[i];look(this.unitById(j));}}
 else for(const v of this.units)look(v);
 /* (By their own light 7.422) and a lit lamp, from further than any man is seen: a point of light in the dark draws an eye. It has seen a
    light and not yet a man, so the further off it is the longer it looks before it goes to it */
 if(S_.lamp>0&&this._beamWho&&this._beamWho.size&&this.lampSeen)for(const v of this._torches||[]){
  if(!v.alive||v.zombie||v.team!==0||v.editorRemoved||v.lifted)continue;
  const most=T.sense*alerted*S_.lamp,d=Math.hypot(v.x-u.x,v.y-u.y);if(d>=most*bq)continue;
  const L=Math.min(most,this.lampSeen(u,v)*(stageOn?S.infectedSight(u,false,this.time):1)*(this.qmField?this.qmField(u,v):1));if(!(d<L*bq)||!this.sight(u,v))continue;
  best=v;bq=d/L;
 }
 zs.q=bq;
 return best;
};

/* ---- following ----------------------------------------------------------------------------------------------------- */
/* The others near it on the move, as it can see them: how many, and which way together (n weighted by agreement). */
P.mindMovers=function(u     ){
 /* Stage 2: a row thinking now had the others round it counted by the body core's movers phase (z-core.js zc_movers:
    the roused on the move within this radius, by the light where it is, and their headings and excitation summed). */
 if(u.isRow&&u.r>=0&&u.Z.open){const c=u.Z.c,i=u.r;if((c.flag[i]&ZDUE)!==0){
  const n=c.mn[i];if(!n)return null;const hx=c.mhx[i],hy=c.mhy[i],l=Math.hypot(hx,hy);
  return{n,agree:l/n,hx:l?hx/l:0,hy:l?hy/l:0,E:c.mE[i]};}}
 const F=MIND.follow,r=F.r*(this.infectedLight?this.infectedLight(u):1),r2=r*r;
 let n=0,hx=0,hy=0,e=0;const t=this.time;
 this.forInfectedNear(u.x,u.y,r,(v     )=>{
  if(v===u||!v.alive||!v.zs||v.zs.mode==='IDLE'||(v._speed||0)<F.speed)return;
  const dx=v.x-u.x,dy=v.y-u.y;if(dx*dx+dy*dy>r2)return;
  const a=v._travel!=null?v._travel:v.angle||0;hx+=CinderDMath.cos(a);hy+=CinderDMath.sin(a);n++;e+=eNow(v.zs,t);
 });
 if(!n)return null;
 const l=Math.hypot(hx,hy);
 return{n,agree:l/n,hx:l?hx/l:0,hy:l?hy/l:0,E:e/n};
};
/* The quorum: does it fall in this time (dt seconds since it last looked)? */
P.mindFollow=function(u     ,zs     ,dt     ,dormant     ){
 const F=MIND.follow,m=this.mindMovers(u);
 if(!m||m.agree<.2)return false;
 const ne=m.n*m.agree,p1=Math.pow(ne,F.k)/(Math.pow(ne,F.k)+Math.pow(F.Q,F.k));
 const p=1-Math.pow(1-p1,Math.max(0,dt));
 if(this.mindDice(u)>=p)return false;
 zs.follow={hx:m.hx,hy:m.hy,seen:this.time};
 /* Roused as the ones it follows are, a little less: a herd of followers runs down as its leaders do. */
 excite(zs,this.time,Math.min(F.E,F.pass*m.E));
 setTarget(this,zs,u.x+m.hx*F.ahead,u.y+m.hy*F.ahead,0,'follow');
 MIND.stats.joins++;if(dormant){MIND.stats.woke.follow++;MIND.stats.recruits.sight++;}
 return true;
};

/* ---- hearing ----------------------------------------------------------------------------------------------------- */
/* The key of a sound's field (sound-field.js), asked once a sound, when the field is on. */
function fieldKey(sim     ,ev     ){
 if(!(S.soundFieldModel&&S.soundFieldModel.on&&sim.soundFieldFor))return null;
 if(ev._zfk===undefined){const F=sim.soundFieldFor(ev);ev._zfk=F&&F.key!=null?F.key:null;}
 return ev._zfk;
}
if(S.soundHearers)S.soundHearers.add('infected',function(           ev     ){
 if(!MIND.on||!this.outbreak)return;
 const T=this.soundThreshold?this.soundThreshold():60;
 const reach=this.soundReach?this.soundReach(ev.L1,0,T):1e9;
 if(!(reach>0))return;
 const t=this.time,r2=reach*reach;
 this.forInfectedNear(ev.x,ev.y,reach,(z     )=>{
  if(!z.alive||!z.zs)return;
  const dx=z.x-ev.x,dy=z.y-ev.y,d2=dx*dx+dy*dy;if(d2>r2)return;
  const zs=ensure(this,z);
  const L=this.eventLevelAt(ev,z.x,z.y,inside(this,z,zs)),x=L-T;
  if(x<=0)return;
  MIND.stats.heard++;
  const dormant=eNow(zs,t)<MIND.dormant&&zs.mode!=='HUNT';
  excite(zs,t,MIND.hear.base+x/MIND.hear.per);
  /* Pursuing a man it can see, a noise elsewhere does not turn it. */
  if(zs.mode==='HUNT'&&t-zs.lastSeen<2)return;
  /* The groaning of its own kind stirs it; it does not turn one already going somewhere (its own way, or the herd's). */
  if(ev.kind==='groan'&&zs.target&&zs.reachedAt==null&&!dormant)return;
  const cur=zs.target?(zs.tS!=null?zs.tS:MIND.hear.per*eNow(zs,t))*CinderDMath.exp(-(t-(zs.tT??t))/(zs.tau||60)):-Infinity;
  if(!zs.target||zs.reachedAt!=null||x>=cur-3||zs.follow){
   const d=Math.sqrt(d2),err=Math.min(MIND.err.max,d*MIND.err.share);
   setTarget(this,zs,ev.x+(this.mindDice(z)-.5)*2*err,ev.y+(this.mindDice(z)-.5)*2*err,x,'sound:'+ev.kind);
   zs.follow=null;
   /* Stage 2: the sound field it came by, for the way back along it (zFieldStep), when W's field is on */
   if(this.Z&&this.Z.open)zs.tkey=fieldKey(this,ev);
  }
  if(zs.mode==='IDLE'){zs.mode='ALERT';if(this.outbreak)this.outbreak.woke++;}
  if(dormant){MIND.stats.woke.hearing++;if(ev.kind==='groan')MIND.stats.recruits.hearing++;}
 });
});

/* The moving ones as a sound, once a second: n of them in a 16 m square groan at 75 + 10 log10 n dB. */
if(S.onStepEnd)S.onStepEnd('infectedGroans',function(         ){
 if(!MIND.on||!this.outbreak||!this.soundEvent||!(S.soundLevelModel&&S.soundLevelModel.on))return;
 /* Stage 2: the rows' groans are the store's (z-store.js, from zc_groans' squares, once a second). */
 if(this.Z&&this.Z.open&&S.zStoreModel&&S.zStoreModel.groanSounds)return;
 const sec=Math.floor(this.time/MIND.crowdEvery);if(this._groanSec===sec)return;this._groanSec=sec;
 const q=16,sq=new Map();
 for(const z of this.infectedList()){
  if(!z.zs||z.zs.mode==='IDLE'||(z._speed||0)<MIND.follow.speed)continue;
  const k=Math.floor(z.y/q)*100003+Math.floor(z.x/q);
  let s=sq.get(k);if(!s)sq.set(k,s={n:0,x:0,y:0});s.n++;s.x+=z.x;s.y+=z.y;
 }
 const G=param('groan',MIND.groan);
 for(const s of sq.values()){MIND.stats.groans++;this.soundEvent('groan',s.x/s.n,s.y/s.n,{L1:G+10*CinderDMath.log10(s.n),indoor:false});}
});

/* ---- the mind ---------------------------------------------------------------------------------------------------- */
P.mindThinkInfected=function(u     ){
 if(!u.alive)return;
 const T=this.zombieHealth?this.zombieHealth(u):S.zombieTypes.walker,zs=ensure(this,u),now=this.time;
 u.suppression=0;
 if(now<(u.staggerUntil||0)){u.path=[];return;}
 const O_=OB(),N=O_.notice,since=clamp(now-(zs.lookedAt??now),0,1.5);zs.lookedAt=now;
 const prey=this.mindPrey(u,T,zs);
 /* Not sure at once (outbreak.js's noticing, as it was). */
 if(prey&&zs.mode!=='HUNT'){
  const need=zs.q<N.sure?0:N.edge*(zs.q-N.sure)/(1-N.sure)*(zs.mode==='ALERT'?N.alerted:1);
  zs.aware=need<=0?1:Math.min(1,(zs.aware||0)+since/need);
  zs.suspect={x:prey.x,y:prey.y};zs.looking=prey.id;
  if(zs.aware<1){u.path=[];u.angle=CinderDMath.atan2(prey.y-u.y,prey.x-u.x);u.intent='Something there';return;}
 }else if(!prey&&zs.aware>0){
  zs.aware=Math.max(0,zs.aware-since*N.forget);zs.looking=null;
  if(zs.mode==='IDLE'&&zs.aware>N.look&&zs.suspect&&dist(u,zs.suspect)>2){
   if(!zs.target||zs.cause!=='half-seen')setTarget(this,zs,zs.suspect.x,zs.suspect.y,0,'half-seen');
   this.hordeSteer(u,zs.suspect.x,zs.suspect.y,.2);u.intent='Going to look';return;}
 }
 if(prey){
  if(zs.mode!=='HUNT'){
   zs.mode='HUNT';MIND.stats.hunts++;
   if(eNow(zs,now)<MIND.dormant)MIND.stats.woke.sight++;
   /* Its groan is a sound: what hears it, hears it. */
   if(this.soundEvent&&S.soundLevelModel&&S.soundLevelModel.on)this.soundEvent('groan',u.x,u.y,{L1:param('groan',MIND.groan),indoor:inside(this,u,zs)});
   if(T.scream&&now>(u.screamAt||0)){u.screamAt=now+O_.screamEvery;this.sound('scream',{x:u.x,y:u.y,indoor:this.indoors&&this.indoors(u),voice:'zombie'});}
  }
  excite(zs,now,1);zs.follow=null;
  zs.lastSeen=now;zs.seen={x:prey.x,y:prey.y};
  setTarget(this,zs,prey.x,prey.y,MIND.sightWorth,'sight');
  u.posture=T.prone||u.zcrawl?'prone':'stand';u.seen=[];
  const d=dist(u,prey);
  if(!this.hordeAct(u,T,prey,d)){u.intent='Hunting';this.hordeSteer(u,prey.x,prey.y,clamp((d-4)/12,0,1));}
  return;
 }
 if(zs.mode==='HUNT'){
  if(now-zs.lastSeen<MIND.lost&&zs.seen){
   /* Lost him a moment ago: to where it saw him, and there it stands and listens. */
   if(this.hordeTear&&this.hordeTear(u,T,zs.seen))return;
   if(dist(u,zs.seen)>2.5){this.hordeSteer(u,zs.seen.x,zs.seen.y,.4);u.intent='Hunting';}
   else{u.path=[];u.intent='Listening where it lost him';}
   return;
  }
  zs.mode='ALERT';
 }
 const E=eNow(zs,now);
 if(E<MIND.dormant){
  if(zs.mode!=='IDLE'){zs.mode='IDLE';zs.home={x:u.x,y:u.y};zs.follow=null;u.path=[];}
  /* Dormant: a step now and then — and the quorum, if others go by. */
  if(this.mindFollow(u,zs,since,true)){this.mindWalk(u,zs);return;}
  if(now>(zs.idleAt||0)){
   zs.idleAt=now+4+this.mindDice(u)*9;
   if(this.mindDice(u)<.4){const a=this.mindDice(u)*Math.PI*2,d=1+this.mindDice(u)*4;const p={x:clamp(zs.home.x+CinderDMath.cos(a)*d,2,this.map.w-2),y:clamp(zs.home.y+CinderDMath.sin(a)*d,2,this.map.h-2)};
    if(!this.blocked(p.x,p.y,.3))u.path=[p];}
   else u.path=[];
  }
  u.intent='Dormant';
  return;
 }
 zs.mode='ALERT';
 /* Following: the way the others near it are going, while it can see them; it does not know where that is. */
 if(zs.follow){
  const m=this.mindMovers(u);
  if(m&&m.agree>=.2){zs.follow.hx=m.hx;zs.follow.hy=m.hy;zs.follow.seen=now;setTarget(this,zs,u.x+m.hx*MIND.follow.ahead,u.y+m.hy*MIND.follow.ahead,0,'follow');}
  else if(now-zs.follow.seen>MIND.follow.lose)zs.follow=null;
 }else if(!zs.target||zs.reachedAt!=null&&now-zs.reachedAt>2)this.mindFollow(u,zs,since,false);
 this.mindWalk(u,zs);
};
/* The way to a place it heard something, by the open ground: a sound comes round a block along the shortest open way,
   so going back up it is going the way the sound came (Stage 2's sound field gives the arrival direction itself).
   One field of distances from each 32 m square somebody is making for, over the horde's 2 m passable cells, kept
   while the ground stands (the last 48 used), and walked downhill. Nothing in it but the ground and the place. */
const ROUTE     ={square:32,keep:48,near:20,fields:0,
 /* (The road out 7.323) on a map too big for whole fields at 2 m: share, a whole field that would take more than one
    part in so many of the fields' budget is not asked for; fine, within so many metres of where it is going the way
    is read at 2 m, in a field that reaches that far and a square more; far, beyond that the way across is read at 8 m
    over the whole map, one field for every square of so many metres that somebody is making for */
 share:8,fine:128,far:128,stats:{fine:0,far:0,straight:0}};
MIND.route=ROUTE;
P.mindRoute=function(u     ,t     ){
 if(!this.hordePassability)return null;
 const H=this.hordePassability(),fw=H.fw,fh=H.fh,pass=H.pass,Q=ROUTE.square,CELL=2;
 const key=Math.floor(t.y/Q)*4099+Math.floor(t.x/Q);
 /* Stage 2, with the store: the same cache without the churn (routeTable below); the Map's otherwise. */
 const RT=this.Z&&this.Z.open?routeTable(this,Q):null,sq=RT?RT.square(t):-1;
 const cache=RT&&sq>=0?null:this._routes||(this._routes=new Map());
 let F=cache?cache.get(key):RT.get(sq,H.passVersion);
 if(cache&&F&&F.pv!==H.passVersion){cache.delete(key);F=null;}
 if(!F){
  /* The square's middle, or the nearest open cell to it. */
  const cx=Math.floor((Math.floor(t.x/Q)*Q+Q/2)/CELL),cy=Math.floor((Math.floor(t.y/Q)*Q+Q/2)/CELL);
  let seed=-1;
  for(let r=0;r<10&&seed<0;r++)for(let dy=-r;dy<=r&&seed<0;dy++)for(let dx=-r;dx<=r;dx++){
   if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;
   const x=cx+dx,y=cy+dy;if(x<0||y<0||x>=fw||y>=fh)continue;if(pass[y*fw+x]){seed=y*fw+x;break;}
  }
  const cost=new Int32Array(fw*fh).fill(0x7fffffff);
  if(seed>=0){
   const B=16,bk     =Array.from({length:B},()=>[]);cost[seed]=0;bk[0].push(seed);
   let cur=0,scanned=0;
   while(scanned<=B){
    const b=bk[cur];if(!b.length){cur=(cur+1)%B;scanned++;continue;}scanned=0;
    while(b.length){
     const i     =b.pop(),c=cost[i];if(c%B!==cur)continue;
     const gx=i%fw,gy=(i-gx)/fw;
     for(let d=0;d<8;d++){
      const dx=d===0?1:d===1?-1:d===2?0:d===3?0:d===4?1:d===5?1:d===6?-1:-1,dy=d===0?0:d===1?0:d===2?1:d===3?-1:d===4?1:d===5?-1:d===6?1:-1;
      const nx=gx+dx,ny=gy+dy;if(nx<0||ny<0||nx>=fw||ny>=fh)continue;
      const j=ny*fw+nx;if(!pass[j])continue;if(dx&&dy&&!pass[gy*fw+nx]&&!pass[ny*fw+gx])continue;
      const nc=c+(dx&&dy?14:10);if(nc<cost[j]){cost[j]=nc;bk[nc%B].push(j);}
     }
    }
    cur=(cur+1)%B;scanned++;
   }
  }
  F={cost,pv:H.passVersion};ROUTE.fields++;
  if(cache){if(cache.size>=ROUTE.keep)cache.delete(cache.keys().next().value);}
  else RT.put(sq,F);
 }else if(cache)cache.delete(key);
 if(cache)cache.set(key,F);
 const gx=Math.floor(u.x/CELL),gy=Math.floor(u.y/CELL);
 if(gx<0||gy<0||gx>=fw||gy>=fh)return null;
 const cost=F.cost;let best=-1,bc=cost[gy*fw+gx];
 for(let d=0;d<8;d++){
  const dx=d===0?1:d===1?-1:d===2?0:d===3?0:d===4?1:d===5?1:d===6?-1:-1,dy=d===0?0:d===1?0:d===2?1:d===3?-1:d===4?1:d===5?-1:d===6?1:-1;
  const nx=gx+dx,ny=gy+dy;if(nx<0||ny<0||nx>=fw||ny>=fh)continue;
  const j=ny*fw+nx;if(!pass[j])continue;if(cost[j]<bc){bc=cost[j];best=j;}
 }
 if(best<0)return null;
 const bx=best%fw,by=(best-bx)/fw;
 return{x:bx*CELL+1,y:by*CELL+1};
};
/* The route fields' cache without churn (STAGE2-PLAN §4.5): ROUTE.keep slots, the square of the map to its slot in an
   Int32Array, and a use stamp. The victim when it is full is the least lately used, which is the one the Map's order of
   insertion gave (every use took the key out and put it back at the end), and a field gone stale with the ground is
   built again in its own slot, as the Map built it again under its own key without evicting another; so the fields
   built, kept and answered are the same. */
function routeTable(sim     ,Q     ){
 const gw=Math.ceil(sim.map.w/Q)+1,gh=Math.ceil(sim.map.h/Q)+1;
 let R=sim._routeT;
 if(!R||R.gw!==gw||R.gh!==gh){
  const K=ROUTE.keep;
  R=sim._routeT={gw,gh,Q,of:new Int32Array(gw*gh).fill(-1),sqOf:new Int32Array(K).fill(-1),F:new Array(K).fill(null),use:new Float64Array(K),clock:0,used:0,
   square(t     ){const x=Math.floor(t.x/this.Q),y=Math.floor(t.y/this.Q);return x>=0&&y>=0&&x<this.gw&&y<this.gh?y*this.gw+x:-1;},
   get(sq     ,pv     ){const k=this.of[sq];if(k<0)return null;const F=this.F[k];if(!F||F.pv!==pv)return null;this.use[k]=++this.clock;return F;},
   put(sq     ,F     ){
    let k=this.of[sq];
    if(k<0){
     if(this.used<this.F.length)k=this.used++;
     else{let b=0;for(let i=1;i<this.use.length;i++)if(this.use[i]<this.use[b])b=i;k=b;this.of[this.sqOf[k]]=-1;}
     this.of[sq]=k;this.sqOf[k]=sq;
    }
    this.F[k]=F;this.use[k]=++this.clock;
   }};
 }
 return R;
}
/* Stage 2: W's fields, when their switches are on (sound-field.js, distance-fields.js): the next step back along the way
   the sound came, for a target a sound set (its field's key on zs.tkey); else the shared distance field of the target's
   32 m square; else null, and the route field above. */
P.zFieldStep=function(u     ,zs     ,t     ){
 if(zs.tkey!=null&&S.soundFieldModel&&S.soundFieldModel.on&&this.fieldArrival){const a=this.fieldArrival(zs.tkey,u.x,u.y);if(a)return a;}
 if(S.distanceFieldModel&&S.distanceFieldModel.on&&this.distanceField){
  const Q=ROUTE.square,qx=Math.floor(t.x/Q),qy=Math.floor(t.y/Q);
  /* (The road out 7.323) A field at 2 m over the whole map is 14 bytes a cell: 0.7 MB on a town of 520 m, 14 MB on two
     kilometres square, where the 32 MB the fields are kept in holds two, and a herd making for forty squares had one
     made again at every think (three quarters of a step, 265 ms with a thousand of them in the streets). On such a
     map a row reads its way in two scales, as a man crossing a town does: far from where it is going, the way across
     at 8 m (the same joins and the same flood, a sixteenth of the cells, one field for each 128 m square made for);
     within ROUTE.fine of it, the streets at 2 m, in a field that reaches only that far. A row neither field reaches
     (walled in, or the far square's middle closed) walks straight at the place, as one near it always has. */
  const M=this.map,whole=Math.ceil(M.w/2)*Math.ceil(M.h/2)*14;
  if(whole*ROUTE.share<=S.distanceFieldModel.budget){
   const D=this.distanceField('zsq:'+qx+','+qy,[{x:qx*Q+Q/2,y:qy*Q+Q/2}],{cell:2});
   const s=D&&D.step?D.step(u.x,u.y):null;if(s)return s;
  }else{
   let D;
   if(dist(u,t)>ROUTE.fine){const C=ROUTE.far,cx=Math.floor(t.x/C),cy=Math.floor(t.y/C);ROUTE.stats.far++;
    D=this.distanceField('zfar:'+cx+','+cy,[{x:Math.min(cx*C+C/2,M.w-4),y:Math.min(cy*C+C/2,M.h-4)}],{cell:8});}
   else{ROUTE.stats.fine++;D=this.distanceField('zsq:'+qx+','+qy,[{x:qx*Q+Q/2,y:qy*Q+Q/2}],{cell:2,r:ROUTE.fine+Q});}
   const s=D&&D.step?D.step(u.x,u.y):null;if(s)return s;
   ROUTE.stats.straight++;return{x:t.x,y:t.y};
  }
 }
 return null;
};
/* Drawn: to its target, by the open way while it is far, straight at the last; at it, still, listening. */
P.mindWalk=function(u     ,zs     ){
 const t=zs.target;
 /* Stopped short of where it is going by a door, a barricade or a piece of furniture (on the way, or between it and
    the place when it is all but there): it tears at it. */
 const d=t?dist(u,t):Infinity,shut=d<=MIND.reached&&this.ray&&!!this.ray({x:u.x,y:u.y,z:.7},{x:t.x,y:t.y,z:.7});
 if(t&&!zs.follow&&this.hordeTear&&(d>MIND.reached||shut)&&d<40&&this.hordeTear(u,this.zombieHealth?this.zombieHealth(u):S.zombieTypes.walker,t))return;
 if(t&&dist(u,t)>MIND.reached){
  const step=dist(u,t)>ROUTE.near?(this.Z&&this.Z.open&&this.zFieldStep(u,zs,t))||this.mindRoute(u,t):null;
  /* A row walks to the point it is given and eases off to stand at it (z-core.js); a step of the route is not a place to
     stand but the way on, so it is given as far along that way as the row goes before it next thinks (its top speed for
     0.6 s, the slowest of its timer and more): it keeps walking, and the next think turns it with the route. */
  if(step&&u.isRow&&u.r>=0){const dx=step.x-u.x,dy=step.y-u.y,l=Math.hypot(dx,dy);
   if(l>1e-6){const L=Math.max(l,u.Z.c.vmax[u.r]*.6);step.x=u.x+dx/l*L;step.y=u.y+dy/l*L;}}
  if(step)this.hordeSteer(u,step.x,step.y,zs.follow?.5:.7);else this.hordeSteer(u,t.x,t.y,zs.follow?.5:.7);
  u.intent=zs.follow?'Following the others':'Drawn by a noise';return;}
 if(t&&zs.reachedAt==null)zs.reachedAt=this.time;
 u.path=[];u.intent='Listening';
};

/* ---- what it turned into, from who it was (the town) ------------------------------------------------------------- */
/* body {age, fit (0..1), mass (kg), injured ('legs' | 'arms' | ...), days (since turning), trait (0..1, his own die)}:
   the type. FICTION in its thresholds; the shape is LIVING-PLAN §3.4 (agents M5). */
S.infectedTypeOf=function(b     ){
 b=b||{};
 if(b.injured==='legs')return'crawler';
 if((b.days||0)>=3&&(b.mass||75)>=85)return'bloater';
 if((b.trait??1)<.03)return'screamer';
 if((b.mass||75)>=105)return'brute';
 if((b.age??40)<35&&(b.fit??.5)>=.7&&!(b.days>1))return'runner';
 return'walker';
};
})();
