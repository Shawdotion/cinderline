/* GENERATED from src/phones.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 1 (First Night), area C — telephones and 911, first slice (LIVING-PLAN §4.1-4.3, §8.3 C; living-infrastructure
   .md §6, as LIVING-PLAN cut it).

   CALLS COME ONLY FROM PEOPLE (R4). A call is attempted because a person decided to make it: the register's people at
   Tier 2 (choose.js's CALL), a person on the map (the same option at Tier 0), a holdout with a working channel. Nothing
   here has a rate of emergency calls. The one background stream, and the only rate, is the town's ordinary life:
   ordinary 911 traffic at 3.5 calls per 1,000 people a day (Houston, about 8,000 a day for 2.3 million) and ordinary
   voice at 25 mErl a subscriber in the busy hour times an hourly profile (EST), each call made by a person of the town
   (an id in the register), for an ordinary reason, occupying a channel for its length.

   THE NETWORK. Cell sites from the plan (three sectors each), or, until the town's plan has them, one site a square
   kilometre and a half over the town's area (EST one per 1-2 km²). A sector's voice capacity is VoLTE's: EST 200-300
   simultaneous calls per 10 MHz carrier, one or two carriers a site (a planning figure, not verified: LIVING-PLAN §4.3,
   R17), with a separate limit on call set-ups a second (EST 12), which a burst of attempts meets first. 911 has priority
   access to a sector's last channels (EST 3). Each call holds a channel for its length; a sector with none free, or
   with its set-ups for the second spent, blocks. Erlang's B is a test of this network, not a formula it computes.

   THE 911 CENTRE: its trunks (EST 10) and its call-takers on the night (two to four by the town; EST), first in first
   out; a call-taker hears the caller for the length of the call (EST 60-120 s) and hands what he heard to dispatch.
   Callers wait; how long, and what they do then (wait on, redial, text, drive there, ask a neighbour), is their own
   choice: choose.js's when it is loaded (S.phonesCaller), otherwise the stand-in below, which is the caller's alarm
   and his failures so far and nothing else. TEXTS queue and get through within minutes while the sector is up.

   REPORTED HONESTLY (R8): attempts and unique callers separately, both kept.

   THE TOWN'S, NOT THE BATTLE'S. All of this is town data (town.works.phones) stepped by the town's clock: a person on the
   map's call reaches it through the 1 Hz exchange (P.townInput), and what the call-takers answered reaches the battle
   at the next barrier (S.townApply 'dispatch': dispatch.js). Before a battle (the pre-roll) the town calls it directly
   (S.phonesPlace).

   Events: 'call:connected', 'call:blocked', 'call:answered', 'call:abandoned', 'text:delivered', each as {kind, ...} on
   the barrier's outputs.

   The switch is S.phonesModel.on: off, no call is placed and the network is not built. */
(function(){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype;

const PHONES     ={
 on:true,
 site:{kmPerSite:1.5,sectors:3,carriers:[1,2]},
 perCarrier:250,setups:12,priority911:3,
 /* The ordinary evening: voice by the hour (EST; about 0.5 of the busy hour in the evening), held about two minutes. */
 voice:{erl:.025,hold:110,profile:[.2,.12,.08,.06,.06,.1,.25,.55,.8,.9,.95,1,1,.95,.9,.9,.95,1,.9,.8,.65,.5,.4,.3]},
 ordinary:{perDay:3.5/1000,
  kinds:[['a noise complaint',.18,3],['an alarm going off',.12,3],['a suspicious person',.14,2],['a crash on the road',.08,2],
   ['a medical call',.2,2],['a domestic disturbance',.1,1],['a theft',.08,3],['a welfare check',.1,3]]},
 centre:{trunks:10,takers:{small:2,standard:3,large:4},handle:[60,120],ring:[3,8]},
 kin:{hold:[45,180]},
 text:{delay:[20,240]},
 /* The stand-in caller (until choose.js): patience in the queue and the urge to try again, from his alarm. EST. */
 caller:{patience:[40,150],redial:[10,60],tries:6},
 stats:{}
};
S.phonesModel=PHONES;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('phonesModel'))L.push('phonesModel');}
/* Stage 2, K3 — PHONES COMPLETE (S.phonesFullModel, S.living2Switches; LIVING-PLAN §4.3, §4.5; STAGE2-PLAN §5.5):
   - SERVICE: a phone is served by the nearest live site within its reach (EST 2.5 km for a macro site in a small town);
     a dead site (S.phonesSiteDown: a mast without power or backhaul) serves nobody, and its people fall to the next
     site only if one is in reach.
   - TEXTS go over the signalling channels, not a voice channel: each sector passes EST 8 a second, first come first
     served, so a burst of texts queues for seconds where calls block outright, then crosses the network (EST 3-20 s).
     A phone with no service holds its text and tries again every five minutes (EST), for an hour; the network holds one
     for a phone it cannot reach the same way (store and forward). What the text says reaches the one it was sent to
     (town-word.js: read now if he is awake, at waking if not).
   - WIRELESS EMERGENCY ALERTS are cell broadcast: congestion does not stop them, but a dead site sends nothing
     (know.js's official message asks S.phonesServes for each person).
   - POSTS are data: one message to everybody the poster knows in the town, read by those awake who look at their phone
     in the next quarter-hour or so (EST: half of them, at a mean of fifteen minutes; US adults look at their phones
     some fifty times a waking day, Deloitte 2018, as recalled), if a live site serves them.
   Off, the network is Stage 1's to the bit. */
const FULL=Object.assign(S.phonesFullModel||(S.phonesFullModel={on:true}),{
 reach:2500,smsPerSec:8,smsTransit:[3,20],heldRetry:300,heldTries:12,post:{look:.5,mean:900,max:40}});
const fullOn=()=>!!(FULL.on&&PHONES.on);

/* The town's dice for the network: its own counter, so nothing of anybody else's draws hangs on it. */
function roll(N     ,town     ){N.dice=(N.dice||0)+1;return S.livingDice(town.seed^0x5a17,977,N.dice);}
function pickRange(r     ,lo     ,hi     ){return lo+(hi-lo)*r;}

/* ---- the network, built from the plan ----------------------------------------------------------------------------------- */
S.phonesBuild=function(town     ){
 if(!PHONES.on||!town)return null;
 const W=town.works||(town.works={});
 if(W.phones)return W.phones;
 const plan=town.plan,N     ={sectors:[],sites:[],centre:null,calls:{},queue:[],answered:[],seq:0,dice:0,
  stats:{attempts:0,callers:{},unique:0,blocked:0,blocked911:0,answered:0,abandoned:0,connected:0,texts:0,background:0,ordinary911:0}};
 W.phones=N;
 /* Sites: the plan's cell sites if it has them, otherwise a grid over the town's area. */
 const sites=plan&&plan.sites?plan.sites.filter((s     )=>s.kind==='cellsite'):[];
 const pop=town.population||25000;
 /* The town's extent: the plan's cells, or a disc of the area its people take at an EST 2,000 a km². */
 let cx=0,cy=0,R=Math.sqrt(pop/2000/Math.PI)*1000;
 if(plan&&plan.cw&&plan.ch){cx=plan.origin.x+plan.cw*plan.cell/2;cy=plan.origin.y+plan.ch*plan.cell/2;R=Math.max(plan.cw,plan.ch)*plan.cell/2;}
 else if(plan&&plan.window){cx=plan.window.x+plan.window.w/2;cy=plan.window.y+plan.window.h/2;}
 N.extent={x:cx,y:cy,r:R};
 if(sites.length){for(const s of sites)N.sites.push({id:N.sites.length,x:s.x,y:s.y,carriers:1+(roll(N,town)<.5?1:0),plan:s.id});}
 else{
  const step=Math.sqrt(PHONES.site.kmPerSite)*1000,n=Math.max(1,Math.ceil(2*R/step));
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   const x=cx-R+step*(i+.5),y=cy-R+step*(j+.5);
   if(Math.hypot(x-cx,y-cy)>R+step*.5)continue;
   N.sites.push({id:N.sites.length,x,y,carriers:1+(roll(N,town)<.5?1:0)});
  }
 }
 for(const s of N.sites)for(let k=0;k<PHONES.site.sectors;k++){
  const cap=PHONES.perCarrier*s.carriers;
  N.sectors.push({id:N.sectors.length,site:s.id,x:s.x,y:s.y,k,cap,busy:0,busy911:0,setupSec:-1,setups:0,
   offered:0,blocked:0,peak:0,subs:0,bgNext:null});
 }
 /* Subscribers per sector: the town's people shared by area (the plan's cells when they carry people). */
 const per=Math.max(1,Math.round(pop*.97/Math.max(1,N.sectors.length)));
 for(const s of N.sectors)s.subs=per;
 const size=town.spec&&town.spec.size||'standard';
 N.centre={trunks:PHONES.centre.trunks,busyTrunks:0,takers:PHONES.centre.takers[size]||3,busyTakers:0,offered:0,answered:0,abandoned:0,peakQueue:0};
 return N;
};
/* The sector a point is served by: the nearest site, and of its three the one facing the point. */
S.phonesSectorAt=function(N     ,x     ,y     ){
 let best=null,bd=Infinity;
 const full=fullOn();
 for(const s of N.sites){if(full&&s.dead)continue;const d=Math.hypot(s.x-x,s.y-y);if(d<bd){bd=d;best=s;}}
 if(!best||full&&bd>FULL.reach)return null;
 const a=(CinderDMath.atan2(y-best.y,x-best.x)+Math.PI*2)%(Math.PI*2),k=Math.floor(a/(Math.PI*2/PHONES.site.sectors))%PHONES.site.sectors;
 return N.sectors.find((q     )=>q.site===best.id&&q.k===k)||null;
};
/* Where a person is, in town metres: the call's own `from`, or the register's (P.townPersonAt, D), or the town's middle. */
function whereOf(town     ,call     ){
 if(call.from)return call.from;
 {const p=posOf(town,call.pid);if(p)return p;}
 const N=town.works.phones;return{x:N.extent.x,y:N.extent.y};
}

/* ---- a channel ---------------------------------------------------------------------------------------------------------- */
function seize(N     ,sec     ,t     ,emergency     ){
 const sec1=Math.floor(t);
 if(sec.setupSec!==sec1){sec.setupSec=sec1;sec.setups=0;}
 sec.offered++;
 if(sec.setups>=PHONES.setups){sec.blocked++;return false;}
 sec.setups++;
 const cap=sec.cap+(emergency?PHONES.priority911:0);
 if(sec.busy>=cap){sec.blocked++;return false;}
 sec.busy++;if(sec.busy>sec.peak)sec.peak=sec.busy;
 return true;
}
function release(sec     ){if(sec&&sec.busy>0)sec.busy--;}

/* ---- placing a call ------------------------------------------------------------------------------------------------------ */
/* A person's call: to '911', to another person's id (kin), or a text (content.text true). Returns the call's id. */
S.phonesPlace=function(town     ,t     ,pid     ,to     ,content     ,id     ){
 if(!PHONES.on||!town)return null;
 const N=S.phonesBuild(town);if(!N)return null;
 const cid=id||('c'+(++N.seq));
 const call={id:cid,pid,to,content:content||{},t,state:'new',tries:0,sector:null,answeredAt:null,queuedAt:null,from:content&&content.from||null};
 N.calls[cid]=call;
 S.townAt(town,t,'phone:attempt',cid,null);
 return cid;
};
/* A person on the map: through the 1 Hz exchange (the call reaches the town at the next barrier). */
P.placeCall=function(pid     ,to     ,content     ){
 if(!PHONES.on||!this.town||!this.townInput)return null;
 const id='b'+(this._callSerial=(this._callSerial||0)+1)+'-'+Math.round(this.time*10);
 this.townInput('call',{id,pid,to,content:content||{}});
 return id;
};
P.placeText=function(pid     ,to     ,content     ){return this.placeCall(pid,to,{...(content||{}),text:true});};

/* ---- the register's people (area D's choose.js) call on this network ----------------------------------------------- */
/* choose.js's CALL options go through S.townCallLine, its stand-in line (every call connects, three call-takers); this
   network replaces it for a town with a register, and every outcome goes back to the caller through S.townCallResult,
   where his own next act is chosen (wait, redial, give up: choose.js), so the network never redials for him. What he
   says is his (know.js's words); the call-taker reads its priority from it. */
const lineStandIn=S.townCallLine;
const ATTEND=['household','breakin','attack','bar','shots'];
function dcallOf(town     ,c     ){const D=town&&town.works&&town.works.dcalls;return c&&c.content&&c.content.dcall!=null&&D?D[c.content.dcall]||null:null;}
S.townCallLine=function(town     ,call     ,t     ,out     ){
 const R=town&&town.reg;
 if(!PHONES.on||!R||!R.persons||Array.isArray(R.persons)||!S.townCallResult)return lineStandIn?lineStandIn(town,call,t,out):undefined;
 const N=S.phonesBuild(town);if(!N)return lineStandIn?lineStandIn(town,call,t,out):undefined;
 (town.works.dcalls||(town.works.dcalls={}))[call.id]=call;
 const kind=call.kind||'report';
 /* Where it is: his own place when what he reports is there (his house, the bar he is in), else the middle of the 100 m
    cell he believes it is in (what he can say of it: a street, a block). */
 const place=S.townCallPoint?S.townCallPoint(town,call):null;
 const from=posOf(town,call.from);
 S.phonesPlace(town,t,call.from,call.to,{words:call.words||null,kind,violent:ATTEND.includes(kind),medical:kind==='household',place,from,dcall:call.id},'d'+call.id);
};
/* The outcome to the register's caller ('blocked', 'abandoned', 'answered', 'connected', 'ended'); false for a call
   that is not one of theirs. */
function toCaller(town     ,c     ,result     ,t     ){
 const d=dcallOf(town,c);if(!d)return false;
 S.townCallResult(town,d,result,t,outOf(town)||[]);
 return true;
}
/* How long the register's caller waits in the queue: his own (choose.js's line figures, on his own dice). */
function callerPatience(town     ,c     ){
 const L=S.chooseModel&&S.chooseModel.line&&S.chooseModel.line.patience||PHONES.caller.patience;
 return L[0]+(S.townRand?S.townRand(town,c.pid):.5)*(L[1]-L[0]);
}

/* ---- the town's side: the exchange's inputs, and the network's events ----------------------------------------------- */
if(S.townCompute)S.townCompute('phones',function(town     ,tTown     ,inputs     ,out     ){
 if(!PHONES.on)return;
 const N=S.phonesBuild(town);if(!N)return;
 for(const e of inputs){
  if(e.kind!=='call'||!e.data)continue;
  const d=e.data,at=Math.max(town.clock.t,town.clock.at0+e.t);
  S.phonesPlace(town,at,d.pid,d.to,d.content,d.id);
 }
 /* The ordinary town: its background voice per sector and its ordinary 911 calls, as events of their own. */
 if(N.bgFrom==null){N.bgFrom=town.clock.t;scheduleBackground(town,N,town.clock.t);}
 N.out=out;
});
function hourOf(t     ){return Math.floor(((t/3600)%24+24)%24);}
function scheduleBackground(town     ,N     ,t     ){
 for(const s of N.sectors)nextVoice(town,N,s,t);
 nextOrdinary(town,N,t);
}
function nextVoice(town     ,N     ,s     ,t     ){
 const V=PHONES.voice,erl=s.subs*V.erl*V.profile[hourOf(t)];
 const rate=erl/V.hold;if(!(rate>0))return;
 const dt=-CinderDMath.ln(1-roll(N,town)*.999999)/rate;
 S.townAt(town,t+dt,'phone:bg',s.id,null);
}
function nextOrdinary(town     ,N     ,t     ){
 const rate=(town.population||25000)*PHONES.ordinary.perDay/86400;if(!(rate>0))return;
 const dt=-CinderDMath.ln(1-roll(N,town)*.999999)/rate;
 S.townAt(town,t+dt,'phone:ordinary',null,null);
}
const outOf=(town     )=>town.works&&town.works.phones&&town.works.phones.out||null;
function emit(town     ,ev     ){const o=outOf(town);if(o)o.push(ev);const L=town.phoneEvents||(town.phoneEvents=[]);L.push(ev);if(L.length>400)L.shift();}
const plainCall=(c     )=>({id:c.id,pid:c.pid,to:c.to,t:c.t,answeredAt:c.answeredAt,tries:c.tries,
 content:{words:c.content.words||null,kind:c.content.kind||null,priority:c.content.priority??null,place:c.content.place||null,
  violent:!!c.content.violent,medical:!!c.content.medical,ordinary:!!c.content.ordinary,unit:c.content.unit??null}});

if(S.townOn){
 S.townOn('phone:bg',function(town     ,ev     ){
  const N=town.works.phones;if(!N||!PHONES.on)return;const s=N.sectors[ev.a];if(!s)return;
  N.stats.background++;
  if(seize(N,s,ev.t,false))S.townAt(town,ev.t+PHONES.voice.hold*(.4+1.2*roll(N,town)),'phone:bgEnd',s.id,null);
  nextVoice(town,N,s,ev.t);
 });
 S.townOn('phone:bgEnd',function(town     ,ev     ){const N=town.works.phones;if(N)release(N.sectors[ev.a]);});
 /* An ordinary 911 call, from a person of the town, for an ordinary reason. */
 S.townOn('phone:ordinary',function(town     ,ev     ){
  const N=town.works.phones;if(!N||!PHONES.on)return;
  const pop=town.population||25000,pid=Math.floor(roll(N,town)*pop);
  let x=roll(N,town),kind=PHONES.ordinary.kinds[0];
  for(const k of PHONES.ordinary.kinds){x-=k[1];if(x<=0){kind=k;break;}}
  const R=N.extent.r*Math.sqrt(roll(N,town)),a=roll(N,town)*Math.PI*2;
  const place={x:N.extent.x+CinderDMath.cos(a)*R,y:N.extent.y+CinderDMath.sin(a)*R};
  N.stats.ordinary911++;
  S.phonesPlace(town,ev.t,pid,'911',{words:'I want to report '+kind[0]+'.',kind:kind[0],ordinary:true,priority:kind[2],place,from:place});
  nextOrdinary(town,N,ev.t);
 });
 /* An attempt: a channel in his sector; for 911 a trunk at the centre, then the queue for a call-taker. */
 S.townOn('phone:attempt',function(town     ,ev     ){
  const N=town.works.phones;if(!N||!PHONES.on)return;const c=N.calls[ev.a];if(!c)return;
  c.tries++;N.stats.attempts++;
  if(c.pid!=null&&!N.stats.callers[c.pid]){N.stats.callers[c.pid]=1;N.stats.unique++;}
  const p=whereOf(town,c),sec=S.phonesSectorAt(N,p.x,p.y);c.sector=sec?sec.id:null;
  if(c.content.text&&fullOn()){
   /* K3: no service, the phone holds it; else the sector's signalling queue, then the network. */
   if(!sec){c.state='held';if(c.tries<FULL.heldTries)S.townAt(town,ev.t+FULL.heldRetry,'phone:attempt',c.id,null);else c.state='failed';return;}
   c.state='sent';N.stats.texts++;
   const slot=Math.max(ev.t,sec.smsNext||0);sec.smsNext=slot+1/FULL.smsPerSec;
   c.held=0;S.townAt(town,slot+pickRange(roll(N,town),FULL.smsTransit[0],FULL.smsTransit[1]),'phone:textIn',c.id,null);return;
  }
  if(c.content.text){
   const T=PHONES.text;if(!sec){c.state='failed';return;}
   c.state='sent';N.stats.texts++;
   S.townAt(town,ev.t+pickRange(roll(N,town),T.delay[0],T.delay[1]),'phone:textIn',c.id,null);return;
  }
  const emergency=c.to==='911';
  if(!sec||!seize(N,sec,ev.t,emergency)){
   c.state='blocked';N.stats.blocked++;if(emergency)N.stats.blocked911++;
   emit(town,{kind:'call:blocked',call:plainCall(c)});
   choice(town,N,c,'blocked',ev.t);return;
  }
  if(!emergency){
   /* Kin: the other end's sector too. */
   const q=posOf(town,c.to),sec2=q?S.phonesSectorAt(N,q.x,q.y):sec;
   if(sec2&&sec2!==sec&&!seize(N,sec2,ev.t,false)){release(sec);c.state='blocked';N.stats.blocked++;emit(town,{kind:'call:blocked',call:plainCall(c)});choice(town,N,c,'blocked',ev.t);return;}
   c.state='talking';c.sector2=sec2?sec2.id:null;N.stats.connected++;
   emit(town,{kind:'call:connected',call:plainCall(c)});toCaller(town,c,'connected',ev.t);
   const K=PHONES.kin.hold;
   S.townAt(town,ev.t+pickRange(roll(N,town),K[0],K[1]),'phone:end',c.id,null);return;
  }
  const C=N.centre;C.offered++;
  if(C.busyTrunks>=C.trunks){release(sec);c.state='blocked';N.stats.blocked++;N.stats.blocked911++;emit(town,{kind:'call:blocked',call:plainCall(c),at:'centre'});choice(town,N,c,'blocked',ev.t);return;}
  C.busyTrunks++;c.trunk=true;c.state='queued';c.queuedAt=ev.t;
  N.queue.push(c.id);if(N.queue.length>C.peakQueue)C.peakQueue=N.queue.length;
  const patience=dcallOf(town,c)?callerPatience(town,c):S.phonesCaller&&S.phonesCaller.patience?S.phonesCaller.patience(town,c):standInPatience(town,N,c);
  S.townAt(town,ev.t+patience,'phone:abandon',c.id,null);
  serve(town,N,ev.t);
 });
 S.townOn('phone:answer',function(town     ,ev     ){
  const N=town.works.phones;if(!N)return;const c=N.calls[ev.a];if(!c||c.state!=='ringing')return;
  c.state='talking';c.answeredAt=ev.t;N.stats.answered++;N.centre.answered++;
  /* The call-taker's reading of what he hears: its priority (dispatch.js's board reads it). */
  if(c.content.priority==null)c.content.priority=S.phonesPriority(c.content);
  N.answered.push(c.id);
  emit(town,{kind:'call:answered',call:plainCall(c)});toCaller(town,c,'answered',ev.t);
  const H=PHONES.centre.handle;
  S.townAt(town,ev.t+pickRange(roll(N,town),H[0],H[1]),'phone:end',c.id,'taker');
 });
 S.townOn('phone:end',function(town     ,ev     ){
  const N=town.works.phones;if(!N)return;const c=N.calls[ev.a];if(!c||c.state==='done')return;
  c.state='done';release(N.sectors[c.sector]);if(c.sector2!=null&&c.sector2!==c.sector)release(N.sectors[c.sector2]);
  if(c.trunk){N.centre.busyTrunks=Math.max(0,N.centre.busyTrunks-1);c.trunk=false;}
  if(ev.b==='taker'){N.centre.busyTakers=Math.max(0,N.centre.busyTakers-1);serve(town,N,ev.t);}
  toCaller(town,c,'ended',ev.t);
 });
 S.townOn('phone:abandon',function(town     ,ev     ){
  const N=town.works.phones;if(!N)return;const c=N.calls[ev.a];if(!c||c.state!=='queued')return;
  const i=N.queue.indexOf(c.id);if(i>=0)N.queue.splice(i,1);
  c.state='abandoned';N.stats.abandoned++;N.centre.abandoned++;release(N.sectors[c.sector]);
  if(c.trunk){N.centre.busyTrunks=Math.max(0,N.centre.busyTrunks-1);c.trunk=false;}
  emit(town,{kind:'call:abandoned',call:plainCall(c)});
  choice(town,N,c,'abandoned',ev.t);
 });
 S.townOn('phone:textIn',function(town     ,ev     ){
  const N=town.works.phones;if(!N)return;const c=N.calls[ev.a];if(!c)return;
  if(fullOn()&&typeof c.to==='number'){
   /* K3: the network holds it for a phone no live site reaches, and tries again. */
   const q=posOf(town,c.to),sec=q?S.phonesSectorAt(N,q.x,q.y):null;
   if(!sec){c.state='held';c.held=(c.held|0)+1;N.stats.held=(N.stats.held|0)+1;if(c.held<FULL.heldTries)S.townAt(town,ev.t+FULL.heldRetry,'phone:textIn',c.id,null);return;}
  }
  c.state='delivered';emit(town,{kind:'text:delivered',call:plainCall(c)});
  if(fullOn()){N.stats.delivered=(N.stats.delivered|0)+1;if(c.content.claims&&S.townWordText)S.townWordText(town,c,ev.t);}
 });
 /* K3: a post read by one who knows the poster (town-word.js). */
 S.townOn('phone:postRead',function(town     ,ev     ){if(fullOn()&&S.townWordPostRead)S.townWordPostRead(town,ev.b.from,ev.a,ev.b.claims,ev.t);});
}
/* The next call-taker free takes the first in the queue (it rings a few seconds). */
function serve(town     ,N     ,t     ){
 const C=N.centre;
 while(C.busyTakers<C.takers&&N.queue.length){
  const c=N.calls[N.queue.shift()];if(!c||c.state!=='queued')continue;
  C.busyTakers++;c.state='ringing';
  const R=PHONES.centre.ring;
  S.townAt(town,t+pickRange(roll(N,town),R[0],R[1]),'phone:answer',c.id,null);
 }
}
/* The call-taker's reading: an attack in progress is priority 1, a medical call 2, the rest 3 (P0 is an officer's). */
S.phonesPriority=function(content     ){
 if(content.priority!=null)return content.priority;
 if(content.violent)return 1;
 if(content.medical)return 2;
 const w=String(content.words||'').toLowerCase();
 if(/attack|bit|bitten|biting|breaking in|kill|blood|screaming|gun|shoot/.test(w))return 1;
 if(/fit|seizure|hurt|ambulance|not breathing|sick/.test(w))return 2;
 return 3;
};
/* What the caller does after a failure: choose.js's (S.phonesCaller.after) or the stand-in: try again while his
   alarm outweighs his failures, a little later each time; after enough, a text. */
function choice(town     ,N     ,c     ,why     ,t     ){
 if(toCaller(town,c,why,t))return;
 if(S.phonesCaller&&S.phonesCaller.after){S.phonesCaller.after(town,c,why,t);return;}
 const C=PHONES.caller,alarm=c.content.ordinary?.2:c.content.violent?.95:.6;
 const r=roll(N,town);
 if(c.tries>=C.tries||r>alarm-.08*c.tries){
  if(!c.content.ordinary&&c.to==='911'&&!c.texted){c.texted=true;S.phonesPlace(town,t+5+20*roll(N,town),c.pid,'911',{...c.content,text:true});}
  return;
 }
 const R=C.redial;
 S.townAt(town,t+pickRange(roll(N,town),R[0],R[1])*(1+.3*c.tries),'phone:attempt',c.id,null);
}
function standInPatience(town     ,N     ,c     ){
 const C=PHONES.caller.patience,alarm=c.content.ordinary?.2:c.content.violent?.95:.6;
 return pickRange(roll(N,town),C[0],C[1])*(.6+.8*alarm);
}

/* ---- K3: texts, posts, service and dead sites (S.phonesFullModel) ---- */
/* Where a person is for the network: none when he is out of town (gone, or at work beyond it: a site the plan has not). */
function posOf(town     ,pid     ){const P=town.reg&&town.reg.persons;if(!P||Array.isArray(P)||!(pid>=0&&pid<town.reg.count))return null;const k=P.placeK[pid];if(k===5||k===2&&!town.plan.sites[P.placeId[pid]])return null;return S.townPersonAt?S.townPersonAt(town,pid):null;}
/* A text from a person to a person, carrying what he tells (claims, as town-word.js makes them). */
S.phonesText=function(town     ,t     ,pid     ,to     ,claims     ){if(!fullOn())return null;return S.phonesPlace(town,t,pid,to,{text:true,claims:claims||[]});};
/* Whether a live site serves a person where he is (a Wireless Emergency Alert reaches him). */
S.phonesServes=function(town     ,pid     ){
 if(!fullOn())return true;
 const N=town&&town.works&&town.works.phones;if(!N)return true;
 const q=posOf(town,pid);
 return!!(q&&S.phonesSectorAt(N,q.x,q.y));
};
/* A site going dead (a mast without power or backhaul), or coming back. */
S.phonesSiteDown=function(town     ,siteId     ,down     ){
 const N=S.phonesBuild(town);if(!N||!N.sites[siteId])return false;
 N.sites[siteId].dead=down!==false;return true;
};
/* Who a person's post reaches: his friends, his kin's households and his neighbours' households (adults with phones). */
function followersOf(town     ,pid     ){
 const P=town.reg.persons,H=town.reg.households,hh=P.hh[pid]>=0?H[P.hh[pid]]:null,seen=new Set([pid]),out       =[];
 const add=(j     )=>{if(out.length<FULL.post.max&&!seen.has(j)&&P.phone[j]&&P.age[j]>=13){seen.add(j);out.push(j);}};
 if(S.townFriends)for(const j of S.townFriends(town,pid))add(j);
 if(hh){for(const k of hh.kin)for(const j of H[k].members)add(j);for(const k of hh.nb)for(const j of H[k].members)add(j);}
 return out;
}
S.phonesFollowers=followersOf;
/* A post: data from the poster's sector, read by those awake who look (each on the network's dice). Returns how many
   will read it. */
S.phonesPost=function(town     ,t     ,pid     ,claim     ){
 if(!fullOn())return 0;
 const N=S.phonesBuild(town);if(!N)return 0;
 const P=town.reg.persons,q=posOf(town,pid);
 if(!q||!S.phonesSectorAt(N,q.x,q.y))return 0;
 N.stats.posts=(N.stats.posts|0)+1;
 let n=0;
 for(const f of followersOf(town,pid)){
  if(P.state[f]>1||P.asleep[f])continue;
  const r=posOf(town,f);if(!r||!S.phonesSectorAt(N,r.x,r.y))continue;
  if(roll(N,town)>=FULL.post.look)continue;
  const dt=-CinderDMath.ln(1-roll(N,town)*.999999)*FULL.post.mean;
  S.townAt(town,t+dt,'phone:postRead',f,{from:pid,claims:[claim]});n++;
 }
 if(S.townWordPosted)S.townWordPosted(town,t,pid,claim);
 return n;
};

/* For the board and the tests: the network as it stands. */
S.phonesReport=function(town     ){
 const N=town&&town.works&&town.works.phones;if(!N)return null;
 const sec=N.sectors;
 return{sectors:sec.length,sites:N.sites.length,attempts:N.stats.attempts,unique:N.stats.unique,blocked:N.stats.blocked,blocked911:N.stats.blocked911,
  answered:N.stats.answered,abandoned:N.stats.abandoned,connected:N.stats.connected,texts:N.stats.texts,queue:N.queue.length,
  peakQueue:N.centre.peakQueue,takers:N.centre.takers,busyTakers:N.centre.busyTakers,ordinary911:N.stats.ordinary911,background:N.stats.background,
  busiest:sec.reduce((m     ,s     )=>Math.max(m,s.peak),0),blockedShare:sec.reduce((n     ,s     )=>n+s.blocked,0)/Math.max(1,sec.reduce((n     ,s     )=>n+s.offered,0))};
};
})();
