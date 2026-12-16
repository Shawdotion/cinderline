/* GENERATED from src/beliefs.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 1 (First Night), area C — lessons: knowledge that travels. ONE engine for everybody (LIVING-PLAN §2.3, §2.4;
   living-agents.md M13; precinct.md §2.8 as the police instance).

   A lesson is a proposition about the infected, held by each person as a Beta(a, b): how much he has seen that it is
   so (a) against what he believed before (b). Nothing is known until somebody had the evidence; it travels only by
   being told (the radio, a shout, a neighbour), and a told lesson is weaker than a seen one. Stage 1's four:

     head    only the head stops them          police Beta(1,4): officers expect people to stop when shot
     noise   noise brings them                 police Beta(1,4)
     bite    the bitten turn                   everybody Beta(1,6)
     rise    the dead get up                   everybody Beta(1,6)
   Soldiers sent into a town lost for a week start at Beta(9,1) on each (days into an outbreak everybody knows; a strong
   prior, so a soldier can still be surprised); civilians at Beta(1,6) on head (people are not shot as a rule).

   EVIDENCE (EST; base §2.8's table kept as the police instance, living-agents M13 for the rest):
     his own trunk hits on a figure that keeps on for 3 s       head +0.5 a hit
     trunk hits he watched on a figure that kept on            head +0.25 a hit
     a head hit he saw drop one                                head +0.5
     a TASERed one he saw get up                               head +0.5
     a person he knew was dead, getting up                     head +2, rise +3
     a bitten person he saw turn                               bite +3
     arrivals he saw come at a shot or a siren                 noise +0.25 each
   TELLING: a person whose belief is past 0.6 with at least two pieces of his own evidence says it, to whoever is with
   him and on the net if he has a set (police-know.js, dispatch.js). The hearer adds the teller's own evidence times
   his trust in the teller, at most 3 for one message (a pseudo-count). Trust by who is speaking: the dispatcher's
   rebroadcast 1.5, a sergeant 1.25, an officer or a soldier 1, a civilian 0.6, a stranger 0.4 (EST). The dispatcher
   rebroadcasts after two independent reports, as his own act (dispatch.js).

   WHO HOLDS IT: a man on the map who is a person of the town (P.personOf, the register's) keeps his lessons in the
   person's store (P.store, the side table, or the row's view), so they survive his demotion and are there at his next
   promotion; anybody else (an officer of a police unit off the map, a soldier) keeps them on himself (`.lessons`). The
   holder is whatever P.lesson is given: a unit, a person id, or any plain record with `.lessons`.

   Cost: two floats and a count a lesson a holder; events only. The switch is S.lessonsModel.on: off, P.evidence and
   P.tellLesson change nothing and P.lesson reads the prior. Nothing in 6.1 calls them. */
(function(){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype;

const LESSONS     ={
 on:true,
 names:['head','noise','bite','rise'],
 priors:{
  police:{head:[1,4],noise:[1,4],bite:[1,6],rise:[1,6]},
  soldier:{head:[9,1],noise:[9,1],bite:[9,1],rise:[9,1]},
  civilian:{head:[1,6],noise:[1,4],bite:[1,6],rise:[1,6]},
  dispatcher:{head:[1,4],noise:[1,4],bite:[1,6],rise:[1,6]}
 },
 evidence:{ownTrunk:.5,watchedTrunk:.25,headDrop:.5,taserRise:.5,deadRise:{head:2,rise:3},turn:{bite:3},noiseArrival:.25},
 tell:{at:.6,own:2,cap:3,again:.12,
  trust:{dispatcher:1.5,sergeant:1.25,officer:1,soldier:1,civilian:.6,stranger:.4}},
 /* What a person keeps of where each piece came from, for his card (the last few). */
 log:16,
 stats:{evidence:0,told:0,witnessed:0}
};
S.lessonsModel=LESSONS;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('lessonsModel'))L.push('lessonsModel');}

/* ==== Stage 2, K1 (S.talkModel): ONE STORE, nine lessons, and evidence weighed by what the man saw ================
   ONE STORE. A person of the town keeps his lessons in his row (above). With the model on, so does an officer of the
   town's police units: an officer is a person (LIVING-PLAN §2.2). Each crew member of the shift (dispatch.js's rows) is
   bound, in the shift's own order, to a sworn officer of the register (on duty at the station first, then any sworn
   officer, by register id), and every holder that is him (the crew record in the car, his unit on the map, the record
   he goes back to) reads and writes that one row. What he learns on the map is what his row decides by. The county's
   deputies are not the town's people: they keep their lessons on themselves, as before. Off, nothing is bound.

   NINE LESSONS (agents M13), the further five with priors by kind (EST):
     people  they are still people, sick and not dead   civilian 4,1; police 2,1; soldier in a lost town 1,4; dispatcher 2,1
     slow    they cannot run                             2,1 for everybody (the films' dead walk)
     doors   they cannot open doors or climb             1,1
     still   keep still and they do not see you          1,1
     wind    they smell you; stay downwind               1,4, inert until Stage 5's scent
   S.lessonsModel.names stays the four the police net says (police-know.js loops over them with its own words); the
   further five are told by talk.js.

   EVIDENCE WEIGHED BY WHAT HE SAW. Stage 1 paid every body hit that did not stop one at a flat 0.5 (0.25 watched),
   whoever made it, at whatever range, in whatever light. Followed through a small FIRST NIGHT (design-work/stage2/k,
   lesson-trace.cjs): an officer held at arm's length put ten rounds into one's chest and two into its jaw, it kept on
   biting him, and he died believing 0.58 that only the head stops them: under the 0.6 at which a man says it, so the
   lesson died with him and the officers left alive believed what they came with. A man who has put four rounds into a
   chest at a metre and watched it keep coming does not hold the question open. The weight is now Bayes' rule against
   what a person would do: each round in the body that did not stop it multiplies his odds by L = 1 + c(1/q - 1), with q
   the share of people he expects to keep coming 3 s after one more body hit (EST 0.6, which is why the failure drill
   is doctrine) and c how plainly he saw it (1 at arm's length; falling with range, dark and watching rather than
   firing). In Beta counts that is a += a(L - 1), so the fourth round at a metre teaches more than the first, and a
   round fired at a shape forty metres off in the dark teaches little. The pieces are those police-know.js pays (it
   passes the figure as `from`); the head hit that drops one keeps its +0.5 (it shows the remedy; a person drops to it
   too, so it is the contrast that teaches). Rounds in the head that did not stop it (the jaw, the face, the neck)
   teach nothing about the head, and everything about `people`: no living man takes a round in the face and keeps
   biting. Every man of ours learns that from what he hits and watches (P.applyProjectileHit, below), and a person of
   the town on the map learns the head from his own body hits as an officer does. */
const talkOn=()=>!!(S.talkModel&&S.talkModel.on);
const L2     ={
 all:['head','noise','bite','rise','people','slow','doors','still','wind'],
 extra:['people','slow','doors','still','wind'],
 priors:{
  police:{people:[2,1],slow:[2,1],doors:[1,1],still:[1,1],wind:[1,4]},
  soldier:{people:[1,4],slow:[2,1],doors:[1,1],still:[1,1],wind:[1,4]},
  civilian:{people:[4,1],slow:[2,1],doors:[1,1],still:[1,1],wind:[1,4]},
  dispatcher:{people:[2,1],slow:[2,1],doors:[1,1],still:[1,1],wind:[1,4]}
 },
 /* What a person expects of a person (EST): the share still coming 3 s after one more round in the body. */
 q:.6,
 /* How plainly: c = 1 within arm's reach (3 m); beyond it (1 - (d - 3)/40) x (0.4 + 0.6 light); watching x 0.6. */
 reach:3,fade:40,watched:.6,pieceCap:4,
 /* The further evidence (EST, agents M13): people, from what he hit and watched not stop it; a rising; one he knew. */
 people:{faceHit:-1,bodyHit:-.5,rise:-2,knewOne:1,check:3},
 /* Body pieces police-know.js pays, by the words it pays them with (the contract between the two files). */
 body:{'his body hits did not stop it':'own','two to the body and it kept coming':'own','watched body hits not stop it':'watched'},
 /* What the further lessons are taught by (EST; agents M13), as witnessLesson's kinds (talk.js finds them on the map;
    town-contact.js off it): being outrun by one, -3 on slow; watching one walk at people, +0.25; one passing a man who
    kept still without coming at him, +0.5 on still; one coming at a still man, -1; a door broken in on him, -1.5 on
    doors; a barred door that held while they pressed it, +1. */
 witness:{outrun:{slow:-3},walked:{slow:.25},stillPassed:{still:.5},stillFound:{still:-1},breach:{doors:-1.5},doorHeld:{doors:1}},
 stats:{bayes:0,bound:0,peopleHits:0,civHead:0}
};
LESSONS.further=L2;
const priorOf=(kind     ,name     )=>(LESSONS.priors[kind]||LESSONS.priors.civilian)[name]||(L2.priors[kind]||L2.priors.civilian)[name]||[1,1];

/* What kind of person the holder is, for his priors. */
function kindOf(h     ){
 if(!h)return'civilian';
 if(h.lessonKind)return h.lessonKind;
 if(h.police||h.officer)return'police';
 if(h.station||h.dispatcher)return'dispatcher';
 if(h.civilian||h.kind==='person')return'civilian';
 if(h.team===0||h.team===1)return'soldier';
 return'civilian';
}
/* The record a holder's lessons live in: a person's store (or his row's view) when he is one of the town's, else
   the holder itself. */
/* A person of the town's register (area D): his lessons are the register's own Beta counts, read and written where the
   register keeps them now (know.js: the store while he is on the map, the row's columns otherwise, as S.townEvidence
   writes them), so what he learns on the map is what his row decides by after his demotion, and the other way round.
   The record is the engine's view of them; what the engine keeps beside a lesson (his own pieces, when he last said it)
   rides on the view, which the battle keeps (never the town: the town stays plain data). */
function townRecord(sim     ,pid     ){
 const T=sim.town,R=T&&T.reg,Pn=R&&R.persons;
 if(!Pn||!Pn.lesson||!S.townLessons||!(pid>=0&&pid<R.count))return null;
 const M=sim._lessonRecs&&sim._lessonRecs.town===T?sim._lessonRecs:(sim._lessonRecs={town:T,recs:new Map()});
 let rec=M.recs.get(pid);if(rec)return rec;
 const lessons     ={};
 /* The town's lessons (K1: nine when its register has room for them), each where the register keeps it. */
 for(const name of(S.townLessonNames?S.townLessonNames(T):S.townLessons)){
  const sl=S.townLessonSlot?S.townLessonSlot(T,pid,name):null;
  const col=sl?sl[0]:Pn.lesson,j=sl?sl[1]:(pid*S.townLessons.length+S.townLessonIndex(name))*2;
  const st=()=>{const s=T.stores[pid];return s&&Pn.tier[pid]===0&&s.lessons&&s.lessons[name]?s.lessons[name]:null;};
  const get=(i     )=>{const s=st();return s?s[i]:col[j+i];};
  const add=(i     ,d     )=>{col[j+i]+=d;const s=T.stores[pid];if(s&&s.lessons&&s.lessons[name])s.lessons[name][i]+=d;};
  lessons[name]={get a(){return get(0);},set a(v){add(0,v-get(0));},get b(){return get(1);},set b(v){add(1,v-get(1));},
   own:0,ownW:0,told:0,saidAt:null,saidAt0:null};
 }
 rec={id:pid,lessonKind:'civilian',lessons};
 M.recs.set(pid,rec);return rec;
}
/* K1: the shift's crew bound to the register's sworn officers, once a battle, in the shift's order; a row added later (the
   county's, or the town's again) is bound when it appears. A crew member keeps his row id as `lessonPid` (-1: nobody
   in the register to be him), and his record's lessons stand on the crew record too, so what reads them there
   (dispatch.js: a car whose crew believes noise brings them comes in dark) reads his row. */
function bindShift(sim     ){
 const T=sim.town,TP=T&&T.police,R=T&&T.reg,Pn=R&&R.persons;
 if(!TP||!Pn||Array.isArray(Pn)||!Pn.lesson2)return;
 const B=sim._officerRows&&sim._officerRows.town===T?sim._officerRows:(sim._officerRows={town:T,rows:0,used:new Set(),pool:null});
 if(B.rows===TP.units.length)return;
 if(!B.pool){
  /* Who could be him: sworn officers of the register, alive and not on the map as one of the town's people; those at the
     station now first (the shift on duty), then the rest, each by register id. */
  const SK=S.townSkills,RO=S.townRoles,PK=S.townPlaceKinds,ST=S.townStates,station       =[],rest       =[];
  for(let i=0;i<R.count;i++){
   if(!(Pn.role[i]===RO.officer||(Pn.skills[i]&SK.police))||Pn.state[i]>ST.exposed||Pn.tier[i]!==2||Pn.age[i]<18)continue;
   const at=Pn.placeK[i]===PK.site&&T.plan.sites[Pn.placeId[i]]&&T.plan.sites[Pn.placeId[i]].kind==='police';
   (at?station:rest).push(i);
  }
  B.pool=station.concat(rest);
 }
 for(let r=B.rows;r<TP.units.length;r++){
  const row=TP.units[r];if(!row||row.agency!=='town')continue;
  for(const c of row.crew||[]){
   if(c.lessonPid!=null)continue;
   let pid=-1;while(B.pool.length){const p=B.pool.shift();if(!B.used.has(p)&&Pn.state[p]<=S.townStates.exposed&&Pn.tier[p]===2){pid=p;break;}}
   c.lessonPid=pid;
   if(pid>=0){B.used.add(pid);L2.stats.bound++;const rec=townRecord(sim,pid);if(rec){rec.lessonKind='police';c.lessons=rec.lessons;}}
  }
 }
 B.rows=TP.units.length;
}
/* The row an officer of a police unit is, or null: his crew record's (the one with his unit id, or, while his unit is
   being made, the first of his car's crew not yet anybody's). Cached on him. */
function officerPid(sim     ,h     ){
 if(h._lessonPid!==undefined)return h._lessonPid>=0?h._lessonPid:null;
 const T=sim.town,TP=T&&T.police;
 if(!TP||!h.police||h.police.unit==null)return null;
 bindShift(sim);
 const row=TP.units[h.police.unit];if(!row||!row.crew)return null;
 const c=row.crew.find((x     )=>x.uid===h.id)||row.crew.find((x     )=>x.uid==null&&!x._unitBound);
 if(!c)return null;
 c._unitBound=true;h._lessonPid=c.lessonPid!=null?c.lessonPid:-1;
 return h._lessonPid>=0?h._lessonPid:null;
}
S.lessonOfficerRow=function(sim     ,u     ){return talkOn()&&sim&&u?officerPid(sim,u):null;};
function recordOf(sim     ,h     )     {
 if(h==null)return null;
 /* K1: an officer of a town unit, or his crew record, is his row. */
 if(talkOn()&&sim&&typeof h==='object'&&sim.town){
  let pid=null;
  if(h.police&&h.alive!==undefined)pid=officerPid(sim,h);
  else if(h.alive===undefined&&h.lessonKind==='police'||h.lessonPid!=null){bindShift(sim);if(h.lessonPid>=0)pid=h.lessonPid;}
  if(pid!=null){const r=townRecord(sim,pid);if(r){r.lessonKind='police';return r;}}
 }
 if(typeof h==='number'||typeof h==='string'){
  const tr=sim&&typeof h==='number'?townRecord(sim,h):null;
  if(tr)return tr;
  /* A store of the engine's own shape (know.js's keeps [a, b] pairs and is reached through townRecord above). */
  const reg=sim&&sim.town&&sim.town.reg;
  const st=sim&&sim.store&&!(reg&&reg.persons&&!Array.isArray(reg.persons))?sim.store(h):null;
  if(st&&st.lessons&&!Array.isArray(Object.values(st.lessons)[0]))return st;
  const T=sim&&sim.town;if(!T)return null;
  const L=T.lessons||(T.lessons={});
  return L[h]||(L[h]={id:h,lessonKind:'civilian'});
 }
 if(typeof h==='object'&&h.alive!==undefined&&sim&&sim.personOf){
  const pid=sim.personOf(h);
  if(pid!=null){const r     =recordOf(sim,pid);if(r){if(!r.lessonKind)r.lessonKind=kindOf(h);return r;}}
 }
 return h;
}
function betaOf(rec     ,name     ,kind     ){
 const L=rec.lessons||(rec.lessons={});
 let b=L[name];
 if(!b){const p=priorOf(kind,name);b=L[name]={a:p[0],b:p[1],own:0,ownW:0,told:0,saidAt:null,saidAt0:null};}
 return b;
}
S.lessonBetaOf=function(rec     ,name     ){return betaOf(rec,name,kindOf(rec));};

/* His belief in a lesson, 0..1: the mean of his Beta. */
P.lesson=function(h     ,name     ){
 const rec=recordOf(this,h);if(!rec)return 0;
 const b=betaOf(rec,name,kindOf(rec.lessonKind?rec:h));
 return b.a/(b.a+b.b);
};
/* The same, for a reader (the interface): makes nothing, changes nothing (LIVING-PLAN §2.7). */
P.lessonPeek=function(h     ,name     ){
 /* K1: a person of the town on the map, an officer bound to his row, or a crew record: his row (or his store while he is
    on the map), read and nothing made. (Stage 1 read a store's [a, b] pair as {a, b} here and answered NaN for a person
    of the town on the map; with the model on he answers his own belief.) */
 if(talkOn()&&h&&typeof h==='object'&&this.town&&this.town.reg&&this.town.reg.persons&&!Array.isArray(this.town.reg.persons)&&S.townLesson){
  let pid=null;
  if(h.alive!==undefined){if(h.police)pid=h._lessonPid>=0?h._lessonPid:null;else if(this.personOf)pid=this.personOf(h);}
  else if(h.lessonPid>=0)pid=h.lessonPid;
  if(pid!=null)return S.townLesson(this.town,pid,name);
 }
 let rec=h;
 if(typeof h==='object'&&h&&h.alive!==undefined&&this.personOf){const pid=this.personOf(h);if(pid!=null){const T=this.town;const r=this.store?this.store(pid):T&&T.lessons&&T.lessons[pid];if(r)rec=r;}}
 const b=rec&&rec.lessons&&rec.lessons[name];
 if(b)return b.a/(b.a+b.b);
 const p=priorOf(kindOf(rec&&rec.lessonKind?rec:h),name);
 return p[0]/(p[0]+p[1]);
};
P.lessonBeta=function(h     ,name     ){const rec=recordOf(this,h);return rec?betaOf(rec,name,kindOf(rec.lessonKind?rec:h)):null;};
/* Evidence he had himself (own, the default) or was given: w > 0 for, w < 0 against. Returns his belief after it. */
P.evidence=function(h     ,name     ,w     ,source     ){
 const rec=recordOf(this,h);if(!rec)return 0;
 const b=betaOf(rec,name,kindOf(rec.lessonKind?rec:h));
 if(!LESSONS.on||!(w)||!isFinite(w))return b.a/(b.a+b.b);
 /* K1: a body piece is weighed by Bayes' rule and by how plainly he saw it (above). */
 if(talkOn()&&name==='head'&&w>0&&source&&L2.body[source.why]&&h&&typeof h==='object'&&h.x!=null)w=bayesBody(this,h,b,w,source);
 if(w>0)b.a+=w;else b.b+=-w;
 const own=!source||source.own!==false;
 if(own){b.own++;b.ownW+=Math.abs(w);}
 const log=rec.lessonLog||(rec.lessonLog=[]);
 log.push({t:Math.round((this.time||0)*10)/10,name,w:Math.round(w*100)/100,why:source&&source.why||null,from:source&&source.from!=null?source.from:null});
 if(log.length>LESSONS.log)log.shift();
 LESSONS.stats.evidence++;
 return b.a/(b.a+b.b);
};
/* How plainly a man saw a round go into one of them and it keep coming: 1 within arm's reach; beyond, falling with the
   range and the dark; less again for watching another man's round than for firing his own (EST, above). */
function clarityOf(sim     ,h     ,fig     ,watched     ){
 const d=fig?Math.hypot(fig.x-h.x,fig.y-h.y):12;
 let c=1;
 if(d>L2.reach){const light=sim.knowLight?sim.knowLight(fig||h):1;c=Math.max(.05,1-Math.min(1,(d-L2.reach)/L2.fade))*(.4+.6*light);}
 return watched?c*L2.watched:c;
}
S.lessonClarity=clarityOf;
/* k body hits that did not stop it: each multiplies his odds by L = 1 + c(1/q - 1), as a += a(L - 1), a piece at most
   L2.pieceCap. Returns the pseudo-count to add. */
function bayesBody(sim     ,h     ,b     ,w     ,src     ){
 const kind=L2.body[src.why],E=LESSONS.evidence,per=kind==='own'?E.ownTrunk:E.watchedTrunk;
 const k=Math.max(1,Math.round(w/per));
 const fig=src.from!=null?(sim.unitById?sim.unitById(src.from):sim.units[src.from]):null;
 const c=clarityOf(sim,h,fig,kind==='watched'),L=1+c*(1/L2.q-1);
 let a=b.a,add=0;
 for(let i=0;i<k;i++){const d=Math.min(L2.pieceCap,a*(L-1));a+=d;add+=d;}
 L2.stats.bayes++;
 return add;
}
S.lessonBayesBody=bayesBody;
/* Worth saying: past the line, with enough of his own behind it, and further on than when he last said it. */
P.lessonWorthTelling=function(h     ,name     ){
 if(!LESSONS.on)return false;
 const rec=recordOf(this,h);if(!rec)return false;
 const b=betaOf(rec,name,kindOf(rec.lessonKind?rec:h)),T=LESSONS.tell,th=b.a/(b.a+b.b);
 /* K1: the further five are worth saying either way ("they can run" as much as "they're slow"): past the line on
    either side, a quarter or more from where he started, on two pieces of his own. */
 if(talkOn()&&L2.extra.includes(name)){
  if(b.own<T.own||!(th>=T.at||th<=1-T.at))return false;
  const p=priorOf(kindOf(rec.lessonKind?rec:h),name);if(Math.abs(th-p[0]/(p[0]+p[1]))<.25)return false;
  return b.saidAt==null||Math.abs(th-b.saidAt)>=T.again;
 }
 if(th<T.at||b.own<T.own)return false;
 return b.saidAt==null||th>=b.saidAt+T.again;
};
P.lessonSaid=function(h     ,name     ){const rec=recordOf(this,h);if(!rec)return;const b=betaOf(rec,name,kindOf(rec.lessonKind?rec:h));b.saidAt=b.a/(b.a+b.b);b.saidAt0=this.time;};
/* Being told: the teller's own evidence times the hearer's trust in him, at most `cap` for one message. `trust` is a
   key of LESSONS.tell.trust or a number. Returns what was added. */
P.tellLesson=function(from     ,to     ,name     ,trust     ){
 if(!LESSONS.on)return 0;
 const fr=recordOf(this,from),tr=recordOf(this,to);if(!fr||!tr||fr===tr)return 0;
 const fb=betaOf(fr,name,kindOf(fr.lessonKind?fr:from));
 const w=typeof trust==='number'?trust:(LESSONS.tell.trust[trust]??LESSONS.tell.trust.stranger);
 /* K1: the further five carry the teller's way of it (a told "they can run" moves the hearer toward running). */
 if(talkOn()&&L2.extra.includes(name)){
  const th=fb.a/(fb.a+fb.b),s=Math.min(LESSONS.tell.cap,w*Math.max(fb.ownW,fb.told*.5,1));
  if(!(s>0))return 0;
  const tb=betaOf(tr,name,kindOf(tr.lessonKind?tr:to));
  tb.a+=s*th;tb.b+=s*(1-th);tb.told++;
  const log=tr.lessonLog||(tr.lessonLog=[]);
  log.push({t:Math.round((this.time||0)*10)/10,name,w:Math.round(s*(2*th-1)*100)/100,why:'told',from:from&&from.id!=null?from.id:null});
  if(log.length>LESSONS.log)log.shift();
  LESSONS.stats.told++;
  return s;
 }
 const add=Math.min(LESSONS.tell.cap,w*Math.max(fb.ownW,fb.told*.5,1)*(fb.a/(fb.a+fb.b)));
 if(!(add>0))return 0;
 const tb=betaOf(tr,name,kindOf(tr.lessonKind?tr:to));
 tb.a+=add;tb.told++;
 const log=tr.lessonLog||(tr.lessonLog=[]);
 log.push({t:Math.round((this.time||0)*10)/10,name,w:Math.round(add*100)/100,why:'told',from:from&&from.id!=null?from.id:null});
 if(log.length>LESSONS.log)log.shift();
 LESSONS.stats.told++;
 return add;
};
/* A plain amount, from somebody whose evidence is not a person's (the dispatcher's broadcast: a += 1). */
P.lessonHeard=function(to     ,name     ,add     ,why     ,theta     ){
 if(!LESSONS.on||!(add>0))return 0;
 const tr=recordOf(this,to);if(!tr)return 0;
 const tb=betaOf(tr,name,kindOf(tr.lessonKind?tr:to));
 /* K1: a plain amount said the speaker's way (theta: how far he holds it), for the further five. */
 if(talkOn()&&theta!=null&&L2.extra.includes(name)){tb.a+=add*theta;tb.b+=add*(1-theta);}
 else tb.a+=add;
 tb.told++;
 const log=tr.lessonLog||(tr.lessonLog=[]);
 log.push({t:Math.round((this.time||0)*10)/10,name,w:add,why:why||'heard'});if(log.length>LESSONS.log)log.shift();
 return add;
};

/* Something happened that teaches whoever saw it: kind 'rise' (a dead person got up), 'turn' (a bitten person turned),
   'headDrop' (a head hit dropped one), 'taserRise' (a TASERed one got up), 'noiseArrival' (they came at the noise).
   `fig` is the figure it happened to (for the line of sight); opts.by the one who did it (his own evidence, more);
   opts.range how far a man can make it out (the light). Everybody of ours with a line to it within that range learns. */
P.witnessLesson=function(kind     ,fig     ,opts     ){
 if(!LESSONS.on||!fig)return 0;
 opts=opts||{};
 const E=LESSONS.evidence;let teach     =kind==='rise'?E.deadRise:kind==='turn'?E.turn:kind==='headDrop'?{head:E.headDrop}:
  kind==='taserRise'?{head:E.taserRise}:kind==='noiseArrival'?{noise:E.noiseArrival}:null;
 /* K1: the dead getting up is no living person; and the further lessons' own sights (talk.js finds them). */
 if(talkOn()){if(kind==='rise')teach={...teach,people:L2.people.rise}       ;else if(!teach&&L2.witness[kind])teach=L2.witness[kind];}
 if(!teach)return 0;
 const dark=this.ambientLight?this.ambientLight()<.35:(S.settings&&S.settings.timeOfDay)==='night';
 const R=opts.range||(dark?45:120);
 let n=0;
 for(const u of this.units){
  if(!u.alive||u.zombie||u.editorRemoved||u.lifted||u.team!==0||u===fig)continue;
  if(!(u.police||u.civilian||this.outbreak||this.mode==='survival'))continue;
  const dx=u.x-fig.x,dy=u.y-fig.y;if(Math.abs(dx)>R||Math.abs(dy)>R||dx*dx+dy*dy>R*R)continue;
  if(u.id!==opts.by&&this.sight&&!this.sight(u,fig))continue;
  if(opts.only&&!opts.only.includes(u.id))continue;
  for(const name in teach)this.evidence(u,name,teach[name],{why:kind,from:fig.id});
  /* K1: one he knew, turned: somebody he knew, sick (people +). */
  if(talkOn()&&kind==='turn'&&knewHim(this,u,fig))this.evidence(u,'people',L2.people.knewOne,{why:'he knew him',from:fig.id});
  n++;
 }
 LESSONS.stats.witnessed+=n;
 return n;
};

/* K1: did he know the one who turned (both of the town: one household, kin, neighbours or friends). */
function knewHim(sim     ,u     ,fig     ){
 const T=sim.town,R=T&&T.reg;if(!R||!R.persons||Array.isArray(R.persons)||!sim.personOf)return false;
 const a=sim.personOf(u),b=fig.pid!=null&&fig.pid>=0&&fig.pid<R.count?fig.pid:null;if(a==null||b==null)return false;
 const Pn=R.persons;if(Pn.hh[a]>=0&&Pn.hh[a]===Pn.hh[b])return true;
 const hh=S.townHousehold(T,a);if(hh&&Pn.hh[b]>=0&&(hh.kin.includes(Pn.hh[b])||hh.nb.includes(Pn.hh[b])))return true;
 const fr=S.townFriends(T,a);for(let i=0;i<fr.length;i++)if(fr[i]===b)return true;
 return false;
}

/* ---- K1: what every man of ours learns from what he hits and watches -------------------------------------------------
   A round that went into one of them (the region where it struck, as the hit recorded it) is a piece of evidence once
   it is plain it did not stop it: three seconds on and it is still going (police-know.js's check, for everybody). The
   shooter and every man of ours with it in sight at the time hold the piece, each by how plainly he saw it. A round in
   the body: people -0.5 (no living man takes that and keeps on), and, for a person of the town on the map, the head as
   an officer learns it (an officer's body pieces are police-know.js's). A round in the head that did not stop it (the
   jaw, the face, the neck): people -1, and nothing on the head. Arms and legs teach nothing: people keep going with
   those. The battle's dice are never drawn. Off, the hit is the hit. */
const baseHitK=P.applyProjectileHit;
P.applyProjectileHit=function(u     ,p     ){
 if(!talkOn()||!LESSONS.on||!u||!u.zombie||!u.alive||u.dead||!p||p.owner==null)return baseHitK.call(this,u,p);
 const r=baseHitK.call(this,u,p);
 const last=u.impactHistory&&u.impactHistory[u.impactHistory.length-1];
 const region=last&&last.time===this.time?last.region:null;
 const kind=region==='chest'||region==='abdomen'?'body':region==='brain'?'face':null;
 if(!kind)return r;
 const by=this.unitById?this.unitById(p.owner):this.units[p.owner];
 if(!by||by.zombie||by.team!==0)return r;
 /* Who saw it go in: men of ours within 45 m with it in their sight. */
 const watchers       =[];
 const near=this.menNear?this.menNear(u.x,u.y,45):null;
 const consider=(v     )=>{if(v&&v!==by&&v.alive&&!v.zombie&&v.team===0&&!v.editorRemoved&&!v.lifted&&v.seen&&v.seen.includes(u.id))watchers.push(v.id);};
 if(near)for(const i of near)consider(this.units[i]);else for(const v of this.units)consider(v);
 const H=u._khit||(u._khit=[]);
 if(!H.length)this.livingAt(this.time+L2.people.check,'talkHit',u.id,null);
 H.push({t:this.time,kind,by:by.id,watchers});
 L2.stats.peopleHits++;
 return r;
};
if(S.livingOn)S.livingOn('talkHit',function(           ev     ){
 const f=this.unitById?this.unitById(ev.a):this.units[ev.a];
 if(!f||!f._khit||!f._khit.length)return;
 const going=f.alive&&!f.dead&&!f.incapacitated;
 const now=this.time,due       =[],keep       =[];
 for(const h of f._khit)(now-h.t>=L2.people.check-1e-9?due:keep).push(h);
 f._khit=keep;
 if(keep.length)this.livingAt(keep[0].t+L2.people.check,'talkHit',f.id,null);
 if(!going||!talkOn())return;
 const E=LESSONS.evidence,police=!!this._policeBattle&&S.policeKnowModel&&S.policeKnowModel.on;
 for(const h of due){
  const pw=h.kind==='face'?L2.people.faceHit:L2.people.bodyHit;
  const teach=(id     ,watched     )=>{
   const m=this.unitById?this.unitById(id):this.units[id];if(!m||!m.alive||m.zombie)return;
   const c=clarityOf(this,m,f,watched);
   /* (zbody.ts S.skullModel) a round can go through the head, not only the face, and leave one of them coming on */
   const inHead=h.kind==='face'&&this.zSkullOn&&this.zSkullOn()?'it took a round in the head and came on':null;
   this.evidence(m,'people',pw*c,{why:inHead||(h.kind==='face'?'it took a round in the face and came on':'it took a round in the body and came on'),from:f.id});
   /* The head, for a person of the town (an officer's body pieces are police-know.js's in a police battle). */
   if(h.kind==='body'&&!(m.police&&police)&&this.personOf&&this.personOf(m)!=null){
    L2.stats.civHead++;
    this.evidence(m,'head',watched?E.watchedTrunk:E.ownTrunk,{why:watched?'watched body hits not stop it':'his body hits did not stop it',from:f.id});
   }
  };
  teach(h.by,false);
  for(const id of h.watchers)teach(id,true);
 }
});
})();
