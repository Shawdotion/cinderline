/* GENERATED from src/town-word.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* town-word.js — Stage 2, K3 (STAGE2-PLAN.md §5.5; LIVING-PLAN §4.4, §4.5): the town's word. The regional newsroom and
   the county's emergency manager, the outdoor sirens, and the two things a person does with his phone besides calling:
   a text to his own, and a post to everybody he knows.

   THE NEWSROOM is a regional agent outside the town (a town of 8,000-60,000 rarely has its own station; local news
   comes from a regional market station that hears by scanner, stringers and social media; LIVING-PLAN §4.4). It keeps a
   store of items, each with a source and a weight: the scanner (the dispatcher sending units to an attended call, heard
   a minute or two after the call was answered; a request for mutual aid), the posts its social desk sees (all of them one source, the town talking, never enough without an item from somebody
   official), and, once it
   has two items, its call to the police for confirmation, answered ten to thirty minutes later and confirming only what
   the police have attended. Items from one place are one incident: independence is by place and by source. It breaks
   in when the number of independent confirmations meets its EDITOR'S STANDARD (a trait of the town's station, two to
   four: EST; the plan cites Wood et al. 2018 for counting confirmations) and its confidence, a noisy-OR of the items'
   weights, reaches what that editor asks (0.5 for the loosest, 0.7 for the strictest: EST). No "twenty minutes after enough calls". An official alert breaks it in at once. Then it
   updates every fifteen minutes (EST) while it has more. What it says is what it has: the place with most items, how
   many incidents, and the frame its sources used ("people attacking others", or "attacking and biting"). Who sees it:
   the awake indoors with a set on, by the hour's share of persons using television (EST, after Nielsen's prime-time
   figures, about four in ten at 21:00, few after midnight), more the more alarmed (they go looking for the news:
   milling); a bar's set is on for some.

   THE EMERGENCY MANAGER is one person of the register, the county's, on call at home. He is told by the police when
   they ask for mutual aid or have three attended calls, by the 911 centre when ten callers have been blocked or given
   up, or he sees the news; his phone wakes him nine times in ten (EST). He owns the alert and the sirens as ONE
   decision, valued by choose.js's valuation with his own traits and needs (S.townValue, S.townPick: his duty, his
   alarm, what he has been told, and his own noise lesson): wait for more, send a Wireless Emergency Alert to shelter in
   place, or send it and sound the outdoor sirens, which wake the town and draw the dead to the masts. The more he
   believes noise brings them, the less the sirens are worth to him; the less sure he is, the more a false alarm
   costs. Waiting, he reviews every five minutes and at each briefing.

   THE SIRENS stand at the fire stations and the police station (else the town's middle): an outdoor warning siren of
   160 dB at a metre (LIVING-PLAN Appendix A.2, infrastructure §13.2: 5.8 km at night), sounded for three minutes (EST;
   the usual alert cycle), a sounding every thirty seconds through the one level function, so the infected rows in reach
   wake and turn to it and the households hear it through their walls. Into the battle it is a sound at the mast's own
   place (P.soundEvent), on or off the map, so the infected on the map hear it as they hear a shot.

   TEXTS AND POSTS (phones.js carries them; S.phonesFullModel is their switch): TEXT_KIN is a text to the one of his own
   he worries about most, worth less than a call (no voice comes back) but not lessened by the calls that failed, since
   a text queues and gets through; the young text sooner (EST). POST is one message to everyone he knows in the town
   (his friends, his kin's and his neighbours' households), offered to those who use social media (Pew 2021 by age,
   as recalled: about 85 % under 30, 45 % over 65), read by those awake who look at their phones within the next
   quarter-hour or so (EST), each told it as he told it (talk.js's retelling).

   S.townWordModel.on is the switch of the newsroom, the manager and the sirens (S.living2Switches); S.phonesFullModel
   that of texts, posts and the cell broadcast. Off, nothing here runs and the town is the release's. */
(function(){
'use strict';
const {Simulation:S}=CinderSim,P_=S.prototype;
const PK=S.townPlaceKinds,ST=S.townStates,R=S.townRoles,FR=S.townFrameCode;

const WORD=Object.assign(S.townWordModel||(S.townWordModel={on:true}),{
 news:{standard:[2,4],conf:.6,scanDelay:[30,120],scan:.25,mutual:.5,post:.15,pio:.5,pioAfter:2,pioDelay:[600,1800],socialDesk:.08,update:900,
  /* persons using television by the hour, 00:00 to 23:00 (EST) */
  put:[.15,.08,.05,.04,.04,.05,.1,.15,.15,.15,.15,.15,.18,.18,.18,.2,.22,.25,.3,.35,.38,.4,.35,.25],bar:.5,alarm:.4},
 em:{onCall:.9,ring:180,review:300,notifyCalls:6,notify911:10,ageFrom:30,ageTo:64,issue:[600,1500],sound:[120,300],
  siren:{L1:160,cycle:180,every:30}},
 stats:{brokeIn:0,updates:0,tvReached:0,notified:0,decisions:0,waits:0,alerts:0,sirens:0,soundings:0,texts:0,posts:0,postReads:0}
});
const FULL=S.phonesFullModel||(S.phonesFullModel={on:true});
const on=()=>!!WORD.on;
const full=()=>!!(FULL.on&&S.phonesModel&&S.phonesModel.on);
const live=(town     )=>!!(town&&town.reg&&town.reg.persons&&!Array.isArray(town.reg.persons)&&town.reg.count>0&&town.plan&&town.plan.cells);
const between=(x     ,a     )=>a[0]+x*(a[1]-a[0]);
const hour=(t     )=>Math.floor(((t/3600)%24+24)%24);
const rk=(town     ,k     )=>S.townRandKey(town,'word:'+k);

function state(town     ){
 if(town.word)return town.word;
 return town.word={minute:false,
  news:{items:[],keys:{},conf:0,standard:0,brokeAt:null,lastUpdate:null,lastN:0,pio:false,ix:0,mutual:false,frames:[0,0,0,0,0],posts:0},
  em:{pid:-1,notifiedAt:null,due:null,alertAt:null,sirensAt:null,briefed:0,history:[]},
  unread:[],textedAt:{},postedAt:{},textN:{},postN:{},postStory:{}};
}
S.townWordState=state;

/* ---- the manager: a person of the register, the county's, chosen once a town ---- */
function emOf(town     ){
 const W=state(town);if(W.em.pid>=0)return W.em.pid;
 const P=town.reg.persons,n=town.reg.count,E=WORD.em;
 for(let k=0;k<4000&&W.em.pid<0;k++){
  const i=Math.floor(rk(town,'em')*n);
  if(P.state[i]===ST.well&&P.tier[i]===2&&P.age[i]>=E.ageFrom&&P.age[i]<=E.ageTo&&(P.role[i]===R.worker||P.role[i]===R.home)&&P.phone[i]&&P.home[i]>=0&&!(P.skills[i]&S.townSkills.police))W.em.pid=i;
 }
 return W.em.pid;
}
S.townWordManager=emOf;

/* ---- the newsroom's store ---- */
function newsItem(town     ,t     ,key     ,w     ,frame     ,cell     ,src     ){
 const N=state(town).news;
 if(N.keys[key])return false;
 N.keys[key]=1;N.items.push({key,t,w,frame,cell,src});
 if(frame>=0&&frame<5)N.frames[frame]++;
 N.conf=1-(1-N.conf)*(1-w);
 return true;
}
/* Confirmations: each place the scanner sent units to, the police's word, an official alert; the posts its desk saw count
   as one source between them (the town talking), however many, until somebody official has said something. */
const independent=(N     )=>{let n=0,posts=0;for(const it of N.items)if(it.src==='post')posts++;else n++;return n+(posts>=3?1:0);};
function newsFrame(N     ){let b=-1,bc=0;for(let k=0;k<5;k++)if(N.frames[k]>bc){bc=N.frames[k];b=k;}return b;}
function newsCell(N     ){const c     ={};let best=-1,bc=0;for(const it of N.items)if(it.cell>=0){c[it.cell]=(c[it.cell]||0)+1;if(c[it.cell]>bc){bc=c[it.cell];best=it.cell;}}return best;}
function newsWords(town     ,N     ,official     ){
 const f=newsFrame(N),cell=newsCell(N),where=cell>=0?S.townCellName(town.plan,cell):null,inc=N.items.filter((i     )=>i.src==='scan').length;
 const what=f===FR.dead||f===FR.sick?'people attacking and biting others':f===FR.riot?'a disturbance':'people attacking others';
 if(official)return'Breaking: an emergency alert for the town. Residents are told to stay indoors and lock their doors. Police are responding to '+what+(where?' near '+where:'')+'.';
 return'Breaking: police are responding to '+(inc>1?inc+' reports of ':'reports of ')+what+(where?' near '+where:'')+'. Stay away from the area.';
}
function broadcast(town     ,t     ,official     ){
 const W=state(town),N=W.news,P=town.reg.persons,Wn=WORD.news;
 const cell=newsCell(N),f=newsFrame(N),inc=Math.max(1,N.items.filter((i     )=>i.src==='scan').length),words=newsWords(town,N,official),story=S.townNewStory(town);
 const first=N.brokeAt==null;
 if(first){N.brokeAt=t;WORD.stats.brokeIn++;}else WORD.stats.updates++;
 N.lastUpdate=t;N.lastN=N.items.length;
 if(S.townLog)S.townLog(town,t,-1,'brokeIn',-1,cell>=0?S.townPlace(PK.cell,cell):-1,first?0:1,-1,words);
 const put=Wn.put[hour(t)];let n=0;
 for(let i=0;i<town.reg.count;i++){
  if(P.state[i]>ST.exposed||P.tier[i]!==2||P.asleep[i])continue;
  const k=P.placeK[i];if(k!==PK.dwelling&&k!==PK.site)continue;
  const p=Math.min(.95,put*(k===PK.dwelling?1:Wn.bar)+Wn.alarm*S.townAlarmNow(town,i,t));
  if(S.townRand(town,i)>=p)continue;
  S.townLearn(town,i,{story,kind:'tv',cell,n:inc,frame:f>=0?f:FR.crime,conf:.8,channel:'tv',from:-1,alarm:Math.min(.85,.4+.1*Math.min(3,inc)+(official?.2:0)),words},t);n++;
 }
 WORD.stats.tvReached+=n;
 return n;
}
function newsConsider(town     ,t     ){
 const W=state(town),N=W.news,Wn=WORD.news;
 if(!N.standard)N.standard=Wn.standard[0]+Math.floor(rk(town,'editor')*(Wn.standard[1]-Wn.standard[0]+1));
 if(N.brokeAt==null){
  if(independent(N)>=N.standard&&N.items.some((i     )=>i.src!=='post')&&N.conf>=Wn.conf+.1*(N.standard-3))broadcast(town,t,false);
  else if(!N.pio&&independent(N)>=Wn.pioAfter){N.pio=true;S.townAt(town,t+between(rk(town,'pio'),Wn.pioDelay),'word:pio',0,null);}
 }else if(t-N.lastUpdate>=Wn.update&&N.items.length>N.lastN)broadcast(town,t,false);
}
/* A post the social desk saw (phones.js calls this for each post). */
S.townWordPosted=function(town     ,t     ,pid     ,claim     ){
 if(!on()||!live(town))return;
 if(rk(town,'desk')>=WORD.news.socialDesk)return;
 const N=state(town).news;N.posts++;
 if(newsItem(town,t,'post:'+(town.reg.persons.hh[pid]>=0?town.reg.persons.hh[pid]:'p'+pid),WORD.news.post,claim.frame??-1,claim.cell??-1,'post'))newsConsider(town,t);
};

/* ---- the minute ---- */
if(S.townCompute)S.townCompute('word',function(town     ){
 if(!(on()||full())||!live(town))return;
 const W=state(town);if(W.minute)return;
 W.minute=true;S.townAt(town,Math.floor(town.clock.t/60)*60+60,'word:minute',0,null);
});
function attendedSoFar(town     ){const A=town.works&&town.works.answered;let n=0;if(A)for(const a of A)if(a.attend)n++;return n;}
if(S.townOn){
 S.townOn('word:minute',(town     ,ev     ,out     )=>{
  const W=state(town),t=ev.t;
  if(on()){
   const N=W.news,A=town.works&&town.works.answered||[],Wn=WORD.news;
   /* The scanner: units sent to each attended call. */
   for(;N.ix<A.length&&A[N.ix].t<=t-Wn.scanDelay[0];N.ix++){const a=A[N.ix];if(!a.attend)continue;
    const cell=a.cell!=null&&a.cell>=0?a.cell:S.townPlaceCell(town,a.place);
    newsItem(town,a.t+between(rk(town,'scan'),Wn.scanDelay),'scan:'+cell,Wn.scan,a.from>=0?S.townFrameOf(town,a.from):FR.crime,cell,'scan');}
   if(!N.mutual&&town.police&&town.police.mutual){N.mutual=true;newsItem(town,t,'scan:mutual',Wn.mutual,FR.crime,-1,'scan');}
   newsConsider(town,t);
   /* The manager: told by the police, by the 911 centre, or by the news. */
   const em=emOf(town),E=W.em,Pp=town.reg.persons;
   if(em>=0&&Pp.state[em]<=ST.exposed){
    const att=attendedSoFar(town),Ph=town.works&&town.works.phones,fails=Ph?Ph.centre.abandoned+Ph.stats.blocked911:0;
    if(E.notifiedAt==null){
     const why=town.police&&town.police.mutual?'mutual aid':att>=WORD.em.notifyCalls?att+' attended calls':fails>=WORD.em.notify911?fails+' callers not answered':N.brokeAt!=null&&!Pp.asleep[em]?'the news':null;
     if(why){E.notifiedAt=t;E.why=why;S.townAt(town,t,'word:notify',em,null);}
    }else if(!Pp.asleep[em]&&E.sirensAt==null&&att>E.briefed)S.townAt(town,t,'word:notify',em,null);
   }
  }
  /* Texts waiting for the asleep: read when they wake. */
  if(W.unread.length){const Pp=town.reg.persons,keep=[];
   for(const u of W.unread){if(Pp.state[u.to]>ST.exposed)continue;if(Pp.asleep[u.to]){keep.push(u);continue;}readText(town,u,t);}
   W.unread=keep;}
  S.townAt(town,t+60,'word:minute',0,null);
 });
 S.townOn('word:pio',(town     ,ev     )=>{
  if(!on())return;
  /* The police confirm what they have attended, and nothing else. */
  const att=attendedSoFar(town);
  if(att>0&&newsItem(town,ev.t,'pio',WORD.news.pio,FR.crime,newsCell(state(town).news),'pio'))newsConsider(town,ev.t);
  else state(town).news.pio=false;
 });
 /* The manager's phone rings: the police, the 911 centre's supervisor, or his own channel. */
 S.townOn('word:notify',(town     ,ev     )=>{
  if(!on())return;
  const em=ev.a,P=town.reg.persons,W=state(town),E=W.em,t=ev.t;if(P.state[em]>ST.exposed)return;
  if(P.asleep[em]){
   if(rk(town,'ring')<WORD.em.onCall){P.asleep[em]=0;if(S.townLog)S.townLog(town,t,em,'woke',-1,S.townPlaceOf(town,em),5,-1);S.townLightsAt(town,em);}
   else{S.townAt(town,t+WORD.em.ring,'word:notify',em,null);return;}
  }
  const att=attendedSoFar(town),N=W.news,cell=newsCell(N)>=0?newsCell(N):(town.firstAttended&&town.firstAttended.cell!=null?town.firstAttended.cell:-1);
  const f=Math.max(FR.crime,newsFrame(N));
  if(E.briefed===0){WORD.stats.notified++;if(S.townLog)S.townLog(town,t,em,'notified',-1,S.townPlaceOf(town,em),att,-1,E.why||null);}
  E.briefed=Math.max(E.briefed,att);
  S.townLearn(town,em,{kind:'report',cell,n:Math.max(1,att),frame:f,conf:.85,channel:'phone',uniform:true,from:-1,alarm:Math.min(.9,.45+.1*att),words:att+' calls the police have attended'},t);
  if(E.sirensAt!=null)return;
  const due=t+30+60*rk(town,'take')+S.townThinkingTime(town,em,3);
  if(E.due==null||E.due>due){E.due=due;S.townAt(town,due,'word:em',em,due);}
 });
 /* THE ONE DECISION: wait, alert, or alert and sound the sirens. */
 S.townOn('word:em',(town     ,ev     ,out     )=>{
  if(!on())return;
  const em=ev.a,P=town.reg.persons,W=state(town),E=W.em,t=ev.t;
  if(E.due!==ev.b)return;E.due=null;
  if(P.state[em]>ST.exposed||P.asleep[em]||E.sirensAt!=null)return;
  WORD.stats.decisions++;
  const ctx=S.townCtx(town,em,t),v=ctx.view;
  const att=Math.max(E.briefed,1),D=Math.min(2,S.townHazardAt(ctx,v.thrCell)*(1+.5*CinderDMath.ln(1+att)/Math.LN2));
  /* How sure he is: what the police have told him (an attended call a fifth, to three) and his other sources (a tenth
     each, to four); the news alone does not make him sure. */
  const sure=Math.min(1,.2*Math.min(E.briefed,3)+.1*Math.min(v.srcs,4)),nz=v.noise??.2;
  let asleep=0,n=0;for(let i=0;i<town.reg.count;i+=7){if(P.state[i]>ST.exposed)continue;n++;if(P.asleep[i])asleep++;}
  const a=n?asleep/n:0,draw=1.2*nz*Math.min(1,CinderDMath.log10(1+Math.max(1,v.thrN))/1.5);
  /* Who would be left unwarned (EST): with nothing, everybody; after the alert, those with no phone (a tenth) and the asleep
     it does not wake (three in ten); the sirens wake six in ten of those and reach everybody out of doors. A false alarm
     costs by how unsure he is, and his duty is answered by the share he warns; the sirens at night for what is not weather cost more (the panic, the calls: EST .25) and
     draw what hears them by his own noise lesson. */
  const u1=.1+.9*a*.3,uNow=E.alertAt==null?1:u1,uS=Math.min(uNow,u1)*.4,fa=.4*(1-sure);
  const opts=[{name:'EM_WAIT',terms:{riskGroup:.8*D*uNow,relief:.3*(1-sure)}}];
  if(E.alertAt==null)opts.push({name:'EM_ALERT',terms:{saved:D*(uNow-u1),riskGroup:.8*D*u1+fa,relief:.4*(uNow-u1),effort:.1}       });
  opts.push({name:'EM_SIRENS',terms:{saved:D*(uNow-uS),riskGroup:.8*D*uS+fa*1.5+.25+draw,relief:.45*(uNow-uS),effort:.15}       });
  const vals=opts.map((o,k)=>({name:o.name,code:9001+k,terms:o.terms,V:S.townValue(ctx,o.terms,o)+S.townTaste(town,em,9001+['EM_WAIT','EM_ALERT','EM_SIRENS'].indexOf(o.name))}));
  const pick=S.townPick(town,em,vals);
  E.history.push({t,pick:pick.name,D:+D.toFixed(3),sure:+sure.toFixed(2),noise:+nz.toFixed(2),asleep:+a.toFixed(2),V:vals.map(x=>[x.name,+x.V.toFixed(3)])});
  if(pick.name==='EM_WAIT'){WORD.stats.waits++;E.due=t+WORD.em.review;S.townAt(town,E.due,'word:em',em,E.due);return;}
  if(E.alertAt==null){
   E.alertAt=t;WORD.stats.alerts++;
   const f=Math.max(FR.crime,v.frame),where=v.thrCell>=0?S.townCellName(town.plan,v.thrCell):null;
   const words='Emergency Alert: violent attacks'+(f>=FR.sick?', people biting others,':'')+' reported'+(where?' near '+where:'')+'. Shelter in place: stay indoors, lock your doors, avoid the area.';
   if(S.townLog)S.townLog(town,t,em,'alert',-1,v.thrCell>=0?S.townPlace(PK.cell,v.thrCell):-1,pick.name==='EM_SIRENS'?1:0,-1,words);
   /* Decided is not sent: the message is drafted and authorised through the alerting system first (EST 10-25 min). */
   S.townAt(town,t+between(rk(town,'issue'),WORD.em.issue),'word:issue',em,{frame:f,words,cell:v.thrCell});
  }else if(S.townLog)S.townLog(town,t,em,'alert',-1,-1,2,-1,'the sirens');
  /* The sirens are a switch at the county's dispatch: minutes (EST 2-5). */
  if(pick.name==='EM_SIRENS'){E.sirensAt=t;WORD.stats.sirens++;soundSirens(town,t+between(rk(town,'sound'),WORD.em.sound));}
  else{E.due=t+WORD.em.review;S.townAt(town,E.due,'word:em',em,E.due);}
 });
 S.townOn('word:issue',(town     ,ev     )=>{
  const m=ev.b;state(town).em.issuedAt=ev.t;
  S.townOfficialMessage(town,ev.t,{frame:m.frame,order:'shelter',words:m.words,cell:m.cell});
  if(newsItem(town,ev.t,'official',1,m.frame,m.cell,'official'))broadcast(town,ev.t,true);
 });
 S.townOn('word:siren',(town     ,ev     ,out     )=>{
  const s=ev.b,L1=WORD.em.siren.L1;WORD.stats.soundings++;
  S.townSound(town,L1,s.cell,ev.t,{kind:'warningSiren'});
  if(out)out.push({kind:'word:siren',x:s.x,y:s.y,L1});
 });
}
/* The masts: the fire stations and the police station, else the town's middle. */
function sirenSites(town     ){
 const plan=town.plan,out=[];
 for(const s of plan.sites||[])if(s.kind==='fire'||s.kind==='police')out.push({cell:s.cell,x:s.x,y:s.y});
 if(!out.length){const c=Math.floor(plan.ch/2)*plan.cw+Math.floor(plan.cw/2),q=S.townCellXY(plan,c);out.push({cell:c,x:q.x,y:q.y});}
 return out;
}
function soundSirens(town     ,t     ){
 const Sg=WORD.em.siren;
 for(const s of sirenSites(town))for(let k=0;k*Sg.every<Sg.cycle;k++)S.townAt(town,t+k*Sg.every,'word:siren',0,{cell:s.cell,x:s.x,y:s.y});
}
S.townWordSirens=sirenSites;
/* The battle hears a siren where its mast stands, on the map or off it (the level function and every hearer). */
if(S.townApply)S.townApply('townWord',function(           outputs     ){
 if(!this.soundEvent||!this.town||!this.town.plan)return;
 for(const o of outputs){
  if(!o||o.kind!=='word:siren')continue;
  if(!this.town.plan.window||!S.townToBattle)continue;
  const b=S.townToBattle(this.town,o.x,o.y);
  this.soundEvent('warningSiren',b.x,b.y,{L1:o.L1});
 }
});

/* ---- texts and posts (S.phonesFullModel; phones.js carries them) ---- */
const kinRisk=(kin     )=>{let s=0;for(const k of kin)s+=k.tie*k.risk;return s;};
/* What he tells in a text or a post: what he believes, as a claim (the shape choose.js's kin call uses). */
function claimOf(town     ,x     ,t     ){
 const P=town.reg.persons;
 return{story:S.townStoryOf(town,x),kind:'phone',cell:P.thrCell[x],n:P.thrN[x],frame:S.townFrameOf(town,x),conf:.7,alarm:P.alarm[x]*.8,kin:x,
  kinState:P.state[x]===ST.exposed?3:0,lesson:S.townLesson(town,x,'bite')>.5?{name:'bite',w:1}:null};
}
/* A share who use social media, by age (Pew 2021, as recalled): a lasting trait of each person, no draw used up. */
const socialUser=(town     ,pid     )=>{const a=town.reg.persons.age[pid];const share=a<30?.85:a<50?.75:a<65?.65:.45;return S.livingDice(town.seed,0x30000000+pid,1)<share;};
function readText(town     ,u     ,t     ){
 const P=town.reg.persons;if(P.state[u.to]>ST.exposed)return;
 if(S.talkModel&&S.talkModel.on&&S.talk&&S.talk.send)S.talk.send(u.from,u.to,u.claims,'phone',{town,t});
 else for(const c of u.claims)S.townLearn(town,u.to,{...c,channel:'phone',from:u.from},t);
 if(!u.post)state(town).textN[u.to]=0;   // he has heard from one of his own: his next text is worth a reply again
 if(S.townLog)S.townLog(town,t,u.to,'read',u.from,S.townPlaceOf(town,u.to),u.post?1:0,-1);
}
/* A text delivered to his phone (phones.js): read now if he is awake, the tone wakes three in ten (EST), else at waking. */
S.townWordText=function(town     ,c     ,t     ){
 const P=town.reg.persons,to=c.to;if(typeof to!=='number'||P.state[to]>ST.exposed)return;
 const u={from:c.pid,to,claims:c.content.claims||[],post:false};
 if(P.asleep[to]){if(S.townRand(town,to)<.3){P.asleep[to]=0;S.townLightsAt(town,to);}else{state(town).unread.push(u);return;}}
 readText(town,u,t);
};
S.townWordPostRead=function(town     ,from     ,to     ,claims     ,t     ){
 const P=town.reg.persons;if(P.state[to]>ST.exposed||P.asleep[to])return;
 WORD.stats.postReads++;readText(town,{from,to,claims,post:true},t);
};
if(S.options&&S.needsModel){
 Object.assign(S.needsModel.serves||(S.needsModel.serves={}),{TEXT_KIN:'kin',POST:'know',EM_WAIT:'know',EM_ALERT:'duty',EM_SIRENS:'duty'});
 S.options.register('TEXT_KIN',{
  available:(ctx     )=>{const P=town0(ctx);const pid=ctx.pid;return full()&&P.phone[pid]&&P.age[pid]>=11&&!P.asleep[pid]&&ctx.view.alarm>.25&&
   (ctx.kin.some((k     )=>k.risk>.1)||ctx.view.kinHHWorry>=1&&ctx.hh&&ctx.hh.kin.length>0)&&!(ctx.t-(state(ctx.town).textedAt[pid]??-1e9)<300)&&ctx.t-ctx.view.kinOkAt>600;},
  forward:(ctx     )=>{const P=town0(ctx),a=P.age[ctx.pid],kr=kinRisk(ctx.kin),ageF=a<35?1.2:a<60?1:.7;
   const un=Math.pow(.6,state(ctx.town).textN[ctx.pid]|0);
   return{riskSelf:ctx.stay,riskKin:kr*.8,relief:(.15*ctx.know+.25*Math.min(1,kr))*ageF*un,hope:.12*un,effort:.06};},
  act:(ctx     )=>{const P=town0(ctx);
   let to=ctx.kin.filter((k     )=>P.phone[k.pid]).reduce((a     ,b     )=>!a||b.tie*b.risk>a.tie*a.risk?b:a,null);to=to?to.pid:-1;
   if(to<0&&ctx.hh&&ctx.hh.kin.length){const o=ctx.town.reg.households[ctx.hh.kin[0]];to=o.members.find((j     )=>P.phone[j])??-1;}
   if(to<0||!S.phonesText)return;
   const W=state(ctx.town);W.textedAt[ctx.pid]=ctx.t;W.textN[ctx.pid]=(W.textN[ctx.pid]|0)+1;WORD.stats.texts++;
   if(S.townLog)S.townLog(ctx.town,ctx.t,ctx.pid,'texted',to,ctx.here,0,ctx.logIndex);
   S.phonesText(ctx.town,ctx.t,ctx.pid,to,[claimOf(ctx.town,ctx.pid,ctx.t)]);}
 });
 S.options.register('POST',{
  available:(ctx     )=>{const P=town0(ctx),pid=ctx.pid;return full()&&P.phone[pid]&&P.age[pid]>=13&&!P.asleep[pid]&&ctx.view.alarm>=.3&&ctx.view.frame>=0&&ctx.view.thrCell>=0&&
   socialUser(ctx.town,pid)&&!(ctx.t-(state(ctx.town).postedAt[pid]??-1e9)<600)&&state(ctx.town).postStory[pid]!==ctx.view.thrCell*8+ctx.view.frame;},
  forward:(ctx     )=>{const P=town0(ctx),k=Math.pow(.4,state(ctx.town).postN[ctx.pid]|0);return{riskSelf:ctx.stay,relief:(.15+.5*P.social[ctx.pid])*(.2+.5*ctx.view.alarm)*k,saved:.1*ctx.view.alarm*k,effort:.05};},
  act:(ctx     )=>{if(!S.phonesPost)return;const W=state(ctx.town);W.postedAt[ctx.pid]=ctx.t;W.postN[ctx.pid]=(W.postN[ctx.pid]|0)+1;W.postStory[ctx.pid]=ctx.view.thrCell*8+ctx.view.frame;WORD.stats.posts++;
   const c=claimOf(ctx.town,ctx.pid,ctx.t);c.kin=-1;c.kinState=-1;
   if(S.townLog)S.townLog(ctx.town,ctx.t,ctx.pid,'posted',-1,ctx.here,0,ctx.logIndex);
   S.phonesPost(ctx.town,ctx.t,ctx.pid,c);}
 });
}
function town0(ctx     ){return ctx.town.reg.persons;}

/* ---- the contract ---- */
/* A person tells a place (a building) what he knows (Appendix A): his claim to everybody of the town in it, by voice. */
P_.tellPlace=function(pid     ,buildingId     ,what     ){
 const town=this.town;if(!on()||!town||!live(town)||!S.talk||!S.talk.send)return 0;
 const B=town.plan.buildings&&town.plan.buildings[buildingId];if(!B)return 0;
 let n=0;const t=town.clock.at0+this.time,claim=what||claimOf(town,pid,t);
 for(const d of B.dwellings||[])for(const j of S.townOcc(town,S.townPlace(PK.dwelling,d)))if(j!==pid&&town.reg.persons.tier[j]===2)n+=S.talk.send(pid,j,[claim],'voice',{town,t});
 return n;
};
/* For the tests and the report: the town's word as it stands. */
S.townWordReport=function(town     ){
 const W=town&&town.word;if(!W)return null;
 return{brokeAt:W.news.brokeAt,standard:W.news.standard,items:W.news.items.length,conf:+W.news.conf.toFixed(3),posts:W.news.posts,
  em:W.em.pid,notifiedAt:W.em.notifiedAt,why:W.em.why||null,alertAt:W.em.alertAt,issuedAt:W.em.issuedAt??null,sirensAt:W.em.sirensAt,decisions:W.em.history.length,unread:W.unread.length};
};
})();
