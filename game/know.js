/* GENERATED from src/know.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 1 — what a person knows: the one store (LIVING-PLAN §2.3; living-agents.md M11-M12; living-population.md §5).
   Owner: D (with the lessons' engine, beliefs.js, C's).

   ONE STORE, TWO VIEWS. Everybody, from a resident asleep across town to the man the player sees in a doorway, knows
   things the same way: by what he sees and hears, what he is told and by whom, what the phone and the authorities say.
   - Everybody ever promoted has a full store in town.stores[pid] (agents M11): things (kind, place, count and its spread,
     time, confidence, source and the chain before it), people (his family and those he is with: where, when, believed
     state), places (believed safe or not, and why), lessons (Beta counts) and trust per source. 1-3 KB.
   - Every row has the Tier 2 view (population §5.1's ledger, now a view, not a second store): his alarm; a small count
     over frames (crime, riot, sickness, chemical, the dead: what he thinks it is); how many independent sources he has;
     the threat he believes in, coarsened to a 100 m cell, with its time and count; his lessons' Beta counts; what he
     believes of his family (K: worry and its age); whether an official message reached him. About 60 bytes in the row's
     columns (town-register.js).
   The far tier reads the view; the near tier reads the store; on promotion the store is made from the view (nothing is
   invented), on demotion the view is computed from the store and the store is kept, aged and coarsened to cells, never
   dropped while it could still change a decision (confidence above 0.02, agents M11's floor; S.livingParams.storeFloor).

   TELLING (population §5.2-5.3; agents M12). Event-driven: a person whose picture gains something salient schedules
   tellings to whoever is with him and awake (his household within seconds; a bar or a waiting room in a minute or so;
   the street seldom), and wakes his household if he is frightened enough. A retold claim is what the teller's store
   holds, in his words: its place drifts a block, now and then onto a landmark everybody knows (levelling, population
   §5.3), its frame steps up with his alarm (sharpening), and it bends toward what the listener already thinks
   (assimilation): Allport & Postman 1947, and Caplow 1947's opposite for people with reporting habits (an officer's
   retelling loses little). Rumours are never invented: they are real observations that have travelled.

   TRUST AND CONFIRMATION (Hovland & Weiss 1951; Wood, Mileti et al. 2018): a claim moves him by his trust in its source
   (his own eyes; his household and kin; authority by his trust in it; strangers least). Independent sources are counted:
   before people act on a warning they look for a second (milling); one official, specific message counts as several.

   LESSONS are beliefs.js's (C): the engine, the evidence rules and telling with trust. At Tier 2 their counts live in the
   register's columns (S.townLessonAB); the near tier keeps them in the store. S.townEvidence below is the Tier 2 write
   until beliefs.js takes it over (it may replace S.townEvidence at load: it loads after this file).

   COST. Writes on events; EST 2-5 µs a promoted person a second for the store's upkeep (agents M11).

   S.knowModel.on is the switch (in S.livingSwitches). Off, nobody learns anything off the map (no tellings, no alarm). */
(function(){
'use strict';
const {Simulation:S}=CinderSim,P=S.prototype;

const KNOW     ={
 on:true,
 /* Telling: seconds until the next telling to one listener, by where they are (EST; population §5.2). The household at
    once; a bar, a waiting room, a workplace in a minute or so; the street seldom. */
 tellDelay:{dwelling:[3,15],site:[30,120],cell:[90,600]},
 tellAll:{dwelling:8,site:5,cell:2},          // how many he tells there, at most, each time he learns something
 wakeHousehold:.55,                            // alarm past which he wakes the household to tell them (EST)
 /* Retelling (population §5.3; agents M12): the place drifts a block in this share of tellings, onto a landmark in
    this share; the frame steps up with this chance plus the teller's alarm times `sharpen`; a listener already holding
    a frame bends the claim to it with this chance (assimilation). An officer's or a nurse's retelling loses little. */
 drift:.3,landmark:.04,sharpen:.2,sharpenBase:.06,assimilate:.3,trained:.25,
 /* Trust by source (EST): eye 1; household .9; kin .8; friend .6; neighbour .5; stranger .3; authority by the person's
    trust in it; TV .5 x that. */
 trust:{eye:1,household:.9,kin:.8,friend:.6,neighbour:.5,stranger:.3,official:1,tv:.5},
 /* How long a believed threat keeps its weight (the far tier's place belief; agents M11's sightings decay faster). */
 threatHalfLife:1200,
 alarmHalfLife:1800,           // s: fear subsides with nothing new to feed it (EST; People 5.5 lets it fall with time)
 thingHalfLife:{eye:60,ear:20,told:300},
 stats:{learned:0,tellings:0,retold:0,promotedStores:0,demotedStores:0}
};
S.knowModel=KNOW;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('knowModel'))L.push('knowModel');}
/* Stage 2, K1: S.talkModel (living.js makes the table; talk.js fills it) turns on the one store of lessons (nine of them),
   reading and counting, the store's merging gate, and messages with retelling and trust. Off, this file is Stage 1's. */
const talkOn=()=>!!(S.talkModel&&S.talkModel.on);

const PK=S.townPlaceKinds,ST=S.townStates;
const FR={none:-1,crime:0,riot:1,sick:2,chemical:3,dead:4};
S.townFrameCode=FR;
const NF=5;
/* What he thinks it is: the frame with the largest count (-1 none). */
S.townFrameOf=function(town     ,pid     ){const F=town.reg.persons.frame;let best=-1,bc=0;for(let k=0;k<NF;k++){const c=F[pid*NF+k];if(c>bc||c===bc&&c>0&&k>best){bc=c;best=k;}}return best;};
const frameWeight=(f     )=>f===FR.dead?1:f===FR.sick?.8:f===FR.riot||f===FR.chemical?.7:f===FR.crime?.55:0;
S.townFrameWeight=frameWeight;
/* θ of a lesson, wherever he is. */
S.townLesson=function(town     ,pid     ,name     ){
 const st=town.stores[pid],P=town.reg.persons;
 if(st&&P.tier[pid]===0&&st.lessons&&st.lessons[name]){const [a,b]=st.lessons[name];return a/(a+b);}
 const [a,b]=S.townLessonAB(town,pid,name);return a/(a+b);
};
/* Evidence for a lesson at Tier 2 (w > 0 for it, < 0 against), with the source capping what a telling can move. */
S.townEvidence=function(town     ,pid     ,name     ,w     ){
 const k=S.townLessonIndex(name);
 if(k<0){
  /* K1's further lessons, where the register has room for them. */
  const sl=w&&S.townLessonSlot?S.townLessonSlot(town,pid,name):null;if(!sl)return;
  if(w>0)sl[0][sl[1]]+=w;else sl[0][sl[1]+1]-=w;
  const st=town.stores[pid];if(st&&st.lessons&&st.lessons[name]){if(w>0)st.lessons[name][0]+=w;else st.lessons[name][1]-=w;}
  return;
 }
 if(!w)return;
 const P=town.reg.persons,L=P.lesson,j=(pid*S.townLessons.length+k)*2;
 if(w>0)L[j]+=w;else L[j+1]-=w;
 const st=town.stores[pid];if(st&&st.lessons&&st.lessons[name]){if(w>0)st.lessons[name][0]+=w;else st.lessons[name][1]-=w;}
};
/* Alarm now, from what it was when it was last fed. */
const decayed=(a     ,at     ,t     )=>t>at?a*Math.pow(.5,(t-at)/KNOW.alarmHalfLife):a;
S.townAlarmNow=(town     ,pid     ,t     )=>decayed(town.reg.persons.alarm[pid],town.reg.persons.alarmAt[pid],t);
/* Believed threat weight now, from the view: alarm × what it is × how fresh. */
S.townThreatAge=function(town     ,pid     ,t     ){const P=town.reg.persons;return t-P.thrAt[pid];};

/* ---- learning: the one door every channel comes in by ------------------------------------------------------------ */
/* claim: {kind, cell, n, frame (FR code or -1), conf (0-1), channel ('eye'|'ear'|'voice'|'phone'|'tv'|'official'), from
   (pid or -1), chain (pids), about (pid or -1), kin (pid whose state this is news of) and kinState (0 fine, 1 unknown,
   2 in danger, 3 hurt or bitten, 4 dead or turned), alarm (how frightening, 0-1), words}.
   Returns its salience (0 nothing new .. 1 everything changes); a salient claim schedules his decision (choose.js) and
   his tellings. */
/* Stories: every observation starts one (an id); a retelling carries its story's id. A person takes a story in once:
   hearing it again from somebody else is not news, and not an independent source (two people repeating one rumour are
   one source), which is also what stops a rumour (Daley & Kendall 1964: it spreads until it meets those who hold it). */
const KS=(town     )=>town.knowState||(town.knowState={seq:0,heard:{},last:{}});
S.townStoryOf=function(town     ,pid     ){return KS(town).last[pid]??-1;};
S.townNewStory=function(town     ){return++KS(town).seq;};
S.townLearn=function(town     ,pid     ,claim     ,t     ,out     ){
 if(!KNOW.on)return 0;
 const P=town.reg.persons;if(P.state[pid]>ST.exposed)return 0;
 const ks=KS(town);if(claim.story==null||claim.story<0)claim.story=++ks.seq;
 const heard=ks.heard[pid]||(ks.heard[pid]=[]);
 const old=heard.includes(claim.story);
 if(old&&!(claim.kin>=0&&claim.channel!=='voice'))return 0;
 if(!old){heard.push(claim.story);if(heard.length>24)heard.shift();}
 ks.last[pid]=claim.story;
 if(P.tier[pid]===0&&town.stores[pid]){/* on the map: the store is his (the battle writes it, at the barrier) */
  const sal=storeLearn(town,pid,claim,t);
  if(sal>0&&S.townScheduleDecision)S.townScheduleDecision(town,pid,'learned',t,sal);
  return sal;
 }
 KNOW.stats.learned++;
 let sal=0;
 const tr=trustOf(town,pid,claim);
 /* K1: what he sees for himself checks what he was told about that place (talk.js keeps the record). */
 if(talkOn()&&S.talkCheck&&(claim.channel==='eye')&&claim.cell!=null&&claim.cell>=0)S.talkCheck(town,pid,claim,t);
 const conf=Math.max(0,Math.min(1,(claim.conf??.7)*tr));
 /* What he thinks it is: the frame counts, bent toward what he already thinks (assimilation, at receipt). */
 let f=claim.frame??-1;
 const mine=S.townFrameOf(town,pid);
 if(f>=0&&mine>f&&claim.channel!=='eye'&&S.townRand(town,pid)<KNOW.assimilate)f=mine;
 if(f>=0){const was=mine;P.frame[pid*NF+f]=Math.min(250,P.frame[pid*NF+f]+(claim.channel==='eye'?3:claim.channel==='official'?3:1));
  const now=S.townFrameOf(town,pid);if(now!==was)sal=Math.max(sal,was<0?.6:.4+.15*(now-was));}
 /* Where: the nearer to home of what he knew and what he hears (people attend to the threat near home), or the fresh
    one if the old has gone stale. */
 if(claim.cell!=null&&claim.cell>=0){
  const home=P.home[pid]>=0?S.townPlaceCell(town,S.townPlace(PK.dwelling,P.home[pid])):S.townPlaceCell(town,S.townPlaceOf(town,pid));
  const dNew=S.townCellDist(town.plan,home,claim.cell),dOld=P.thrCell[pid]>=0?S.townCellDist(town.plan,home,P.thrCell[pid]):1e9;
  const stale=t-P.thrAt[pid]>KNOW.threatHalfLife;
  if(dNew<dOld||stale||claim.channel==='eye'){
   if(dNew+1<dOld)sal=Math.max(sal,Math.min(1,.35+.6*CinderDMath.exp(-dNew/2)));
   P.thrCell[pid]=claim.cell;P.thrN[pid]=Math.max(1,Math.min(65000,claim.n||1));
   if(talkOn()&&S.talkNoteThreat)S.talkNoteThreat(town,pid,claim);
  }
  P.thrAt[pid]=t;
 }
 /* How frightened: a claim raises his alarm to its own weight, by his trust in it. */
 const al=Math.min(1,(claim.alarm??frameWeight(f))*(.4+.6*conf));
 P.alarm[pid]=decayed(P.alarm[pid],P.alarmAt[pid],t);P.alarmAt[pid]=t;
 if(al>P.alarm[pid]+.05){sal=Math.max(sal,Math.min(1,al-P.alarm[pid]+.2));P.alarm[pid]=al;}
 /* Independent sources (milling): his eyes count for two, an official message for three. */
 const from=claim.from??-1;
 if(claim.channel==='official'){if(!P.official[pid]){P.official[pid]=1;sal=Math.max(sal,.7);}P.srcs[pid]=Math.min(9,P.srcs[pid]+3);}
 else if(!old){const add=claim.channel==='eye'?2:1;if(P.srcs[pid]<2)sal=Math.max(sal,.3);P.srcs[pid]=Math.min(9,P.srcs[pid]+add);P.lastSrc[pid]=from;}
 P.srcAt[pid]=t;
 /* His family: news of one of them. */
 if(claim.kin!=null&&claim.kin>=0){
  const same=P.hh[claim.kin]===P.hh[pid];const st=claim.kinState??1;
  if(same){if(st>P.kinWorry[pid]||st===0){sal=Math.max(sal,st>=2?.8:.3);P.kinWorry[pid]=st;}if(st===0)P.kinOkAt[pid]=t;}
  else if(st>P.kinHHWorry[pid]){P.kinHHWorry[pid]=st;sal=Math.max(sal,st>=2?.5:.2);}
 }
 /* Lessons from what he saw (beliefs.js's evidence rules, civilians' instance: seeing a turn, bite +3; a rising, rise +3). */
 if(claim.kind==='turn'&&claim.channel==='eye')S.townEvidence(town,pid,'bite',claim.bitten?3:1);
 if(claim.kind==='rise'&&claim.channel==='eye')S.townEvidence(town,pid,'rise',3);
 if(claim.kind==='bodyshot'&&claim.channel==='eye')S.townEvidence(town,pid,'head',2);
 if(claim.lesson){const k=claim.lesson;S.townEvidence(town,pid,k.name,Math.min(3,k.w*tr));}
 /* K1: the further lessons from what he saw (agents M13): somebody he knew, turned, is somebody he knew, sick (people +);
    the dead getting up is no living person (people -). */
 if(talkOn()&&claim.channel==='eye'&&S.talkSawLessons)S.talkSawLessons(town,pid,claim,t);
 if(sal>0){
  const li=S.townLog?S.townLog(town,t,pid,'learned',from,S.townPlaceOf(town,pid),CH[claim.channel]??0,claim.cause??-1,claim.words||null):-1;
  if(li>=0)P.learnLog[pid]=li;
  if(S.townScheduleDecision)S.townScheduleDecision(town,pid,'learned',t,sal);
  if(sal>=.25&&!claim.noTell)scheduleTellings(town,pid,claim,t);
 }
 return sal;
};
const CH     ={eye:0,ear:1,voice:2,phone:3,tv:4,official:5,shout:6,radio:7,signal:8};
S.townChannels=CH;
function trustOf(town     ,pid     ,claim     ){
 const t0=trustBase(town,pid,claim);
 /* K1: the record he keeps of that source (confirmed against refuted, talk.js), and a uniform's word as authority. */
 return talkOn()&&S.talkTrustFactor?t0*S.talkTrustFactor(town,pid,claim):t0;
}
function trustBase(town     ,pid     ,claim     ){
 const P=town.reg.persons,T=KNOW.trust,from=claim.from??-1;
 if(claim.channel==='eye'||claim.channel==='ear')return T.eye;
 if(talkOn()&&claim.uniform&&from<0)return T.official*(.5+.5*P.trust[pid]);
 if(claim.channel==='official')return T.official*(.5+.5*P.trust[pid]);
 if(claim.channel==='tv')return T.tv*(.5+.5*P.trust[pid]);
 if(from<0)return T.stranger;
 if(P.hh[from]>=0&&P.hh[from]===P.hh[pid])return T.household;
 const hh=S.townHousehold(town,pid);
 if(hh&&P.hh[from]>=0&&hh.kin.includes(P.hh[from]))return T.kin;
 if(hh&&P.hh[from]>=0&&hh.nb.includes(P.hh[from]))return T.neighbour;
 const fr=S.townFriends(town,pid);for(let i=0;i<fr.length;i++)if(fr[i]===from)return T.friend;
 return P.skills[from]&S.townSkills.police?T.official*(.5+.5*P.trust[pid]):T.stranger;
}
S.townTrustOf=trustOf;

/* ---- telling ------------------------------------------------------------------------------------------------------ */
function scheduleTellings(town     ,pid     ,claim     ,t     ){
 const P=town.reg.persons;if(P.asleep[pid]||P.age[pid]<6)return;
 const here=S.townPlaceOf(town,pid),k=S.townPlaceKind(here);
 const kind=k===PK.dwelling?'dwelling':k===PK.site?'site':k===PK.cell?'cell':null;if(!kind)return;
 const occ=S.townOcc(town,here),D=KNOW.tellDelay[kind];
 let told=0;
 for(const j of occ){
  if(j===pid||P.state[j]>ST.exposed||P.tier[j]!==2)continue;
  if(told>=KNOW.tellAll[kind])break;
  /* The asleep are told only in his own household and only when he is frightened enough to wake them. */
  if(P.asleep[j]&&!(kind==='dwelling'&&P.hh[j]===P.hh[pid]&&P.alarm[pid]>=KNOW.wakeHousehold))continue;
  const d=D[0]+S.townRand(town,pid)*(D[1]-D[0]);
  if(kind==='cell'&&S.townRand(town,pid)>.25)continue;   // strangers in the street seldom stop to talk
  S.townAt(town,t+d,'know:tell',pid,{to:j,claim:retellable(claim,pid)});told++;
 }
}
/* What is kept of a claim for telling: plain data only (it travels in the heap). */
function retellable(c     ,teller     ){const r     ={story:c.story??-1,kind:c.kind,cell:c.cell,n:c.n||1,frame:c.frame??-1,conf:c.conf??.7,chain:(c.chain||[]).concat([teller]).slice(-6),
 about:c.about??-1,kin:-1,kinState:-1,alarm:c.alarm,lesson:c.lesson||null,words:c.words||null,bitten:!!c.bitten};
 /* K1: how much of the first telling's detail is left, and how many mouths it has been through (talk.js). */
 if(talkOn()){r.detail=c.detail??1;r.hops=c.hops||0;r.fuzzy=c.fuzzy||0;if(c.where)r.where=c.where;if(c.logIx!=null)r.logIx=c.logIx;}
 return r;}
S.townRetellable=retellable;
S.townOn('know:tell',(town     ,ev     )=>{
 const pid=ev.a,{to,claim}=ev.b,P=town.reg.persons;
 if(P.state[pid]>ST.exposed||P.state[to]>ST.exposed||P.tier[pid]!==2||P.tier[to]!==2)return;
 if(S.townPlaceOf(town,pid)!==S.townPlaceOf(town,to))return;
 if(P.asleep[to]){if(P.hh[to]===P.hh[pid]&&P.alarm[pid]>=KNOW.wakeHousehold){P.asleep[to]=0;if(S.townLog)S.townLog(town,ev.t,to,'woke',pid,S.townPlaceOf(town,to),0,-1);S.townLightsAt(town,to);}else return;}
 KNOW.stats.tellings++;
 const c=S.townRetell(town,pid,claim,to);
 c.channel='voice';c.from=pid;
 /* K1: the telling in the log with the words he used, caused by the telling he had it from: a claim's chain. */
 if(talkOn()){if(S.townLog){const li=S.townLog(town,ev.t,pid,'told',to,S.townPlaceOf(town,pid),CH.voice,claim.logIx??-1,c.words||null);c.logIx=li;}}
 else if(S.townLog)S.townLog(town,ev.t,pid,'told',to,S.townPlaceOf(town,pid),-1,-1);
 S.townLearn(town,to,c,ev.t);
});
/* A claim as the teller would put it to the listener (population §5.3; agents M12). */
S.townRetell=function(town     ,teller     ,claim     ,listener     ){
 /* K1: talk.js's retelling (detail lost a hop by the teller's procedure and fear, counts sharpened or rounded, places
    put to landmarks, the chain kept). */
 if(talkOn()&&S.talkRetell){KNOW.stats.retold++;return S.talkRetell(town,teller,claim,listener,'voice');}
 const P=town.reg.persons,c={...claim};KNOW.stats.retold++;
 const trained=(P.skills[teller]&(S.townSkills.police|S.townSkills.nurse|S.townSkills.exmil))?KNOW.trained:1;
 const r=()=>S.townRand(town,teller);
 if(c.cell!=null&&c.cell>=0){
  const x=r();
  if(x<KNOW.landmark*trained&&town.plan.landmarks&&town.plan.landmarks.length){c.cell=town.plan.sites[town.plan.landmarks[Math.floor(r()*town.plan.landmarks.length)]].cell;c.drifted=1;}
  else if(x<KNOW.drift*trained){const G=town.plan.cw,cx=Math.max(0,Math.min(G-1,c.cell%G+Math.round((r()-.5)*2.4))),cy=Math.max(0,Math.min(town.plan.ch-1,Math.floor(c.cell/G)+Math.round((r()-.5)*2.4)));c.cell=cy*G+cx;}
 }
 /* Sharpening: the frame steps up with his alarm; numbers grow with fear (agents M12: n' = n e^(0.4 fear - 0.1)). */
 if(c.frame>=0&&c.frame<FR.dead&&r()<(KNOW.sharpenBase+KNOW.sharpen*P.alarm[teller])*trained)c.frame=Math.min(FR.dead,c.frame===FR.crime?FR.riot:c.frame===FR.riot?FR.sick:FR.dead);
 if(c.n)c.n=Math.max(1,Math.round(c.n*CinderDMath.exp((.4*P.alarm[teller]-.1)*trained)));
 c.conf=(c.conf??.7)*(1-.15*trained);
 return c;
};

/* ---- the store (the near tier's), and the view (the far tier's) -------------------------------------------------- */
function newStore(town     ,pid     ,t     ){
 const P=town.reg.persons,L     ={};
 for(const name of S.townLessonNames(town)){const [a,b]=S.townLessonAB(town,pid,name);L[name]=[a,b];}
 const st     ={pid,made:t,things:[],people:{},places:{},lessons:L,trust:{},alarm:P.alarm[pid],alarmAt:P.alarmAt[pid],frame:Array.from(P.frame.subarray(pid*NF,pid*NF+NF)),
  srcs:P.srcs[pid],lastSrc:P.lastSrc[pid],official:P.official[pid],kinWorry:P.kinWorry[pid],kinHHWorry:P.kinHHWorry[pid],kinOkAt:P.kinOkAt[pid]};
 /* What the row held of the threat becomes a place belief: nothing more is invented. */
 if(P.thrCell[pid]>=0)st.places['c'+P.thrCell[pid]]={cell:P.thrCell[pid],danger:1,n:P.thrN[pid],t:P.thrAt[pid],src:'view'};
 const hh=S.townHousehold(town,pid);
 if(hh)for(const m of hh.members)if(m!==pid)st.people[m]={place:S.townPlaceOf(town,m),t,state:P.kinWorry[pid]};
 return st;
}
function storeLearn(town     ,pid     ,claim     ,t     ){
 const st=town.stores[pid];KNOW.stats.learned++;
 if(talkOn()&&S.talkCheck&&claim.channel==='eye'&&claim.cell!=null&&claim.cell>=0)S.talkCheck(town,pid,claim,t);
 let sal=0;const tr=trustOf(town,pid,claim);
 /* Capped as the row's counts are (above): the row keeps them in bytes, and a count over 255 came back from demotion
    wrapped (270 'sick' as 14; the 6.2 review), so a man would return to his row believing something else. */
 if(claim.frame>=0){const was=argmax(st.frame);st.frame[claim.frame]=Math.min(250,st.frame[claim.frame]+(claim.channel==='eye'?3:1));if(argmax(st.frame)!==was)sal=.5;}
 if(claim.cell!=null&&claim.cell>=0){const k='c'+claim.cell,e=st.places[k];if(!e)sal=Math.max(sal,.35);st.places[k]={cell:claim.cell,danger:Math.max(e?e.danger:0,claim.conf??.7),n:claim.n||1,t,src:claim.channel};
  /* K4: who told him, and in what words, for the beliefs panel (talk.js S.talkBeliefLines). */
  if(talkOn()){st.places[k].from=claim.from??-1;if(claim.words)st.places[k].words=claim.words;if(claim.kind)st.places[k].kind=claim.kind;}
  if(talkOn()&&S.talkNoteThreat&&(!e||claim.channel!=='eye'))S.talkNoteThreat(town,pid,claim);}
 if(claim.x!=null){
  const th     ={kind:claim.kind,x:claim.x,y:claim.y,n:claim.n||1,spread:claim.spread||2,t,conf:(claim.conf??.7)*tr,src:claim.channel,chain:claim.chain||[]};
  if(talkOn())th.from=claim.from??-1;
  /* K1: one thing, if it falls inside the gate of a thing of its kind he holds (agents M11): the larger of 8 m and three
     times the position's spread. Two reports heard from far apart can fall outside each other's gate and stay two. */
  if(talkOn()){const m=S.knowMergeThing(st.things,th,t);if(m===th)sal=Math.max(sal,.3);}
  else st.things.push(th);
 }
 const al=Math.min(1,(claim.alarm??frameWeight(claim.frame??-1))*(.4+.6*tr));
 st.alarm=decayed(st.alarm,st.alarmAt??t,t);st.alarmAt=t;
 if(al>st.alarm+.05){sal=Math.max(sal,al-st.alarm+.2);st.alarm=al;}
 if(claim.channel==='official'){st.official=1;st.srcs=Math.min(9,st.srcs+3);}
 else if((claim.from??-1)<0||claim.from!==st.lastSrc){st.srcs=Math.min(9,st.srcs+(claim.channel==='eye'?2:1));st.lastSrc=claim.from??-1;}
 if(claim.kin!=null&&claim.kin>=0){const P=town.reg.persons;st.people[claim.kin]={place:-1,t,state:claim.kinState??1};
  if(P.hh[claim.kin]===P.hh[pid]){st.kinWorry=Math.max(st.kinWorry,claim.kinState??1);if(claim.kinState===0)st.kinOkAt=t;}}
 if(claim.lesson){const L=st.lessons[claim.lesson.name];if(L){if(claim.lesson.w>0)L[0]+=claim.lesson.w*tr;else L[1]-=claim.lesson.w*tr;}}
 return sal;
}
const argmax=(a     )=>{let b=-1,bc=0;for(let k=0;k<a.length;k++)if(a[k]>bc||a[k]===bc&&a[k]>0&&k>b){bc=a[k];b=k;}return b;};
/* On first promotion: a store from the view. Later promotions find it where demotion left it. */
S.knowPromote=function(town     ,pid     ,t     ){
 if(!town.stores[pid]){town.stores[pid]=newStore(town,pid,t);KNOW.stats.promotedStores++;}
 else{/* What reached him at Tier 2 while he was a row joins what he kept. */
  const st=town.stores[pid],P=town.reg.persons;
  st.alarm=Math.max(st.alarm,P.alarm[pid]);for(let k=0;k<NF;k++)st.frame[k]=Math.max(st.frame[k],P.frame[pid*NF+k]);
  st.srcs=Math.max(st.srcs,P.srcs[pid]);st.official=st.official||P.official[pid];st.kinWorry=P.kinWorry[pid];st.kinHHWorry=P.kinHHWorry[pid];st.kinOkAt=Math.max(st.kinOkAt,P.kinOkAt[pid]);
  for(const name of S.townLessonNames(town)){const [a,b]=S.townLessonAB(town,pid,name);const o=st.lessons[name]||[a,b];st.lessons[name]=[Math.max(a,o[0]),Math.max(b,o[1])];}
  if(P.thrCell[pid]>=0&&!st.places['c'+P.thrCell[pid]])st.places['c'+P.thrCell[pid]]={cell:P.thrCell[pid],danger:1,n:P.thrN[pid],t:P.thrAt[pid],src:'view'};
 }
 return town.stores[pid];
};
/* On demotion: the store aged and coarsened to cells, and the row's view computed from it (agents M11; R2, R29). */
S.knowDemote=function(town     ,pid     ,t     ){
 const st=town.stores[pid];if(!st)return;KNOW.stats.demotedStores++;
 const P=town.reg.persons,plan=town.plan,floor=S.livingParam('storeFloor');
 const W=plan.window||{x:0,y:0};
 const keep       =[];
 for(const th of st.things){
  const hl=KNOW.thingHalfLife[th.src==='eye'?'eye':th.src==='ear'?'ear':'told'];
  const c=th.conf*Math.pow(.5,(t-th.t)/hl);
  if(c<floor)continue;
  /* Things to their 100 m cell, counts kept with their spread. */
  const cell=th.cell??S.townCellAt(plan,W.x+th.x,W.y+th.y);
  const k='c'+cell,e=st.places[k];
  st.places[k]={cell,danger:Math.max(e?e.danger:0,c),n:Math.max(e?e.n:0,th.n),t:Math.max(e?e.t:0,th.t),src:th.src};
 }
 st.things=keep;
 for(const k in st.places){const e=st.places[k];const c=e.danger*Math.pow(.5,(t-e.t)/KNOW.threatHalfLife);if(c<floor)delete st.places[k];}
 /* The view from the store. */
 P.alarm[pid]=st.alarm;for(let k=0;k<NF;k++)P.frame[pid*NF+k]=Math.min(250,st.frame[k]);P.srcs[pid]=st.srcs;P.lastSrc[pid]=st.lastSrc;P.official[pid]=st.official;
 P.kinWorry[pid]=st.kinWorry;P.kinHHWorry[pid]=st.kinHHWorry;P.kinOkAt[pid]=st.kinOkAt;
 for(const name of S.townLessons){const k=S.townLessonIndex(name),j=(pid*S.townLessons.length+k)*2;P.lesson[j]=st.lessons[name][0];P.lesson[j+1]=st.lessons[name][1];}
 if(P.lesson2)for(const name of S.townLessons2){const sl=S.townLessonSlot(town,pid,name),L=st.lessons[name];if(sl&&L){sl[0][sl[1]]=L[0];sl[0][sl[1]+1]=L[1];}}
 let best=null,bs=0;const home=P.home[pid]>=0?S.townPlaceCell(town,S.townPlace(PK.dwelling,P.home[pid])):-1;
 for(const k in st.places){const e=st.places[k];const s=e.danger*Math.pow(.5,(t-e.t)/KNOW.threatHalfLife)*(home>=0?CinderDMath.exp(-S.townCellDist(plan,home,e.cell)/3):1);if(s>bs){bs=s;best=e;}}
 if(best){P.thrCell[pid]=best.cell;P.thrAt[pid]=best.t;P.thrN[pid]=Math.min(65000,best.n||1);}
};
/* The inputs a decision reads, from the view at Tier 2 or the store at Tier 0: the same fields either way, so the same
   arithmetic runs on both (choose.js). With no stimulus between promotion and demotion they are equal. */
S.townView=function(town     ,pid     ,t     ){
 if(t==null)t=town.clock.t;
 const P=town.reg.persons,st=P.tier[pid]===0?town.stores[pid]:null;
 if(!st){const v     ={alarm:decayed(P.alarm[pid],P.alarmAt[pid],t),frame:S.townFrameOf(town,pid),srcs:P.srcs[pid],official:P.official[pid],thrCell:P.thrCell[pid],thrAt:P.thrAt[pid],thrN:P.thrN[pid],
  kinWorry:P.kinWorry[pid],kinHHWorry:P.kinHHWorry[pid],kinOkAt:P.kinOkAt[pid],bite:S.townLesson(town,pid,'bite'),head:S.townLesson(town,pid,'head'),noise:S.townLesson(town,pid,'noise'),rise:S.townLesson(town,pid,'rise')};
  if(P.lesson2)for(const n of S.townLessons2)v[n]=S.townLesson(town,pid,n);
  return v;}
 let best=null,bs=0;const plan=town.plan,home=P.home[pid]>=0?S.townPlaceCell(town,S.townPlace(PK.dwelling,P.home[pid])):-1;
 for(const k in st.places){const e=st.places[k];const s=e.danger*(home>=0?CinderDMath.exp(-S.townCellDist(plan,home,e.cell)/3):1);if(s>bs||s===bs&&best&&e.t>best.t){bs=s;best=e;}}
 const L=(n     )=>st.lessons[n][0]/(st.lessons[n][0]+st.lessons[n][1]);
 const v     ={alarm:decayed(st.alarm,st.alarmAt??t,t),frame:argmax(st.frame),srcs:st.srcs,official:st.official,thrCell:best?best.cell:-1,thrAt:best?best.t:-1e9,thrN:best?best.n:0,
  kinWorry:st.kinWorry,kinHHWorry:st.kinHHWorry,kinOkAt:st.kinOkAt,bite:L('bite'),head:L('head'),noise:L('noise'),rise:L('rise')};
 if(P.lesson2)for(const n of S.townLessons2)if(st.lessons[n])v[n]=L(n);
 return v;
};

/* ---- an official message (Stage 1: an input of a mode or a test; the emergency manager who decides it is Stage 2,
   LIVING-PLAN §4.4) ---------------------------------------------------------------------------------------------
   msg: {frame, words, order ('shelter' | 'evacuate'), cell}. It reaches whoever is awake with a phone (a Wireless
   Emergency Alert is cell broadcast, which congestion does not stop) and wakes most of the asleep with one; each takes
   it in and decides after his own latency (R26). One official, specific message counts as several sources (milling). */
S.townOfficialMessage=function(town     ,t     ,msg     ){S.townAt(town,t,'know:official',0,msg||{});};
S.townOn('know:official',(town     ,ev     )=>{
 const P=town.reg.persons,m=ev.b||{},story=S.townNewStory(town);
 town.official={t:ev.t,order:m.order||'shelter',words:m.words||''};
 if(S.townLog)S.townLog(town,ev.t,-1,'order',-1,-1,m.order==='evacuate'?1:0,-1,m.words||null);
 /* K3 (S.phonesFullModel): it is cell broadcast, so it reaches only those a live site serves (phones.js). */
 const wea=!!(S.phonesFullModel&&S.phonesFullModel.on&&S.phonesServes&&town.works&&town.works.phones);
 for(let i=0;i<town.reg.count;i++){
  if(P.state[i]>ST.exposed||P.tier[i]!==2||!P.phone[i])continue;
  if(wea&&!S.phonesServes(town,i))continue;
  if(P.asleep[i]){if(S.townRand(town,i)<.7){P.asleep[i]=0;S.townLightsAt(town,i);}else continue;}
  S.townLearn(town,i,{story,kind:'official',cell:m.cell??-1,n:1,frame:m.frame??FR.dead,conf:1,channel:'official',from:-1,alarm:.8,words:m.words||null},ev.t);
 }
});

/* ---- the contract's names (LIVING-PLAN Appendix B), for the battle -------------------------------------------- */
P.store=function(pid     ){const town=this.town;if(!town)return null;return town.stores[pid]||S.townView(town,pid);};
P.tellClaim=function(pid     ,claim     ){const town=this.town;if(!town)return 0;return S.townLearn(town,pid,claim,town.clock.at0+this.time);};
/* Things he believes near a battle point (x, y in battle metres), of a kind. */
P.knowsOf=function(pid     ,kind     ,x     ,y     ,r     ){
 const town=this.town;if(!town)return[];const st=town.stores[pid];if(!st)return[];
 r=r||30;return st.things.filter((th     )=>(!kind||th.kind===kind)&&Math.hypot(th.x-x,th.y-y)<=r+(th.spread||0));
};

/* The words of a call, from what he believes (population §5.2: the board reads in the town's own words). */
S.townCallWords=function(town     ,pid     ,ctx     ){
 const P=town.reg.persons,f=S.townFrameOf(town,pid),about=ctx&&ctx.about;
 const rel=about!=null&&about>=0&&P.hh[about]===P.hh[pid]?(P.age[about]<18?(P.sex[about]?'my son':'my daughter'):P.sex[about]?(P.age[pid]<30&&P.age[about]>P.age[pid]+15?'my father':'my husband'):(P.age[pid]<30&&P.age[about]>P.age[pid]+15?'my mother':'my wife')):null;
 const where=ctx&&ctx.cell!=null&&ctx.cell>=0?S.townCellName(town.plan,ctx.cell):null;
 switch(ctx&&ctx.kind){
  case'household':return rel?rel+' is having some kind of fit, '+(P.sex[about]?'he':'she')+' bit me':'someone in my house attacked us';
  case'breakin':return"someone's breaking into my house";
  case'attack':return f===FR.dead?'a man is eating a woman'+(where?' on '+where:''):'someone is attacking people'+(where?' on '+where:'');
  case'bar':return'people fighting outside the bar'+(where?' on '+where:'');
  case'shots':return'shots fired'+(where?' near '+where:'');
  case'kin':return'I can\'t reach my family';
  default:return f===FR.dead?'the dead are walking, they are biting people':f===FR.sick?'people are sick and attacking people':'there is a disturbance'+(where?' on '+where:'');
 }
};

/* ==== Stage 2, K1: reading and counting (agents M10), and the store's gate (M11). S.talkModel. ===================== */
/* COUNTING. A glance at a group gives n̂ = m·exp(σε) from the observer's own dice:
   - below five he does not count, he sees (subitizing: Kaufman, Lord, Reese & Volkmann 1949, as recalled): exact;
   - above twenty an untrained eye compresses, m = 20·(n/20)^0.9 (Izard & Dehaene 2008); a trained one, counting in fives
     and tens (soldiers, officers), has half the bias, exponent 0.95 (EST);
   - σ is the adult Weber fraction for numerosity, 0.11 (Halberda & Feigenson 2008), up to 0.25 under stress and in poor
     light (EST: +0.07 for each at its worst).
   So the error grows with the number (scalar variability): two of them are two, thirty-four are "about twenty-five"
   or "about forty", three hundred are "a couple of hundred". */
const COUNT={subitize:4,weber:.11,stress:.07,dark:.07,max:.25,above:20,exponent:.9,trainedBias:.5};
KNOW.count=COUNT;
const clamp01=(v     )=>v<0?0:v>1?1:v;
function gaussOf(o     ){
 const r=typeof o.rand==='function'?o.rand:()=>S.livingDice(o.seed|0,o.id|0,(o.k=(o.k|0)+1));
 const a=Math.max(1e-9,r()),b=r();return Math.sqrt(-2*CinderDMath.ln(a))*CinderDMath.cos(2*Math.PI*b);
}
S.countEstimate=function(n     ,observer     ){
 if(!(n>0))return 0;
 if(!talkOn())return n;
 const o=observer||{},C=COUNT;
 if(n<=C.subitize)return n;
 const m=n>C.above?C.above*Math.pow(n/C.above,1-(1-C.exponent)*(o.trained?C.trainedBias:1)):n;
 const sigma=Math.min(C.max,C.weber+C.stress*clamp01(o.stress||0)+C.dark*clamp01(o.dark||0));
 return Math.max(1,Math.round(m*CinderDMath.exp(sigma*gaussOf(o))));
};
/* The observer, for a person of the register (his own dice) and for a man on the map (his own: the battle's stream is
   never drawn from). Trained: an officer, a veteran, a soldier. Stress: his fear. Dark: the light where he looks. */
S.knowObserver=function(town     ,pid     ,dark     ){
 const P=town.reg.persons;
 return{trained:!!(P.skills[pid]&(S.townSkills.police|S.townSkills.exmil)),stress:clamp01(P.alarm[pid]*(1.1-P.nerve[pid])),dark:clamp01(dark||0),rand:()=>S.townRand(town,pid)};
};
P.knowDice=function(u     ){return S.livingDice(this.diceSeed|0,typeof u.id==='number'?u.id:0x51ed27,(u._kd=(u._kd|0)+1));};
P.knowLight=function(p     ){
 if(this.levelAtCached)try{const v=this.levelAtCached(p);if(v>=0)return clamp01(v);}catch(e){}
 return this.ambientLight?clamp01(this.ambientLight()):1;
};
P.knowObserver=function(u     ,at     ){
 const pid=this.personOf?this.personOf(u):null,town=this.town;
 const light=this.knowLight(at||u);
 if(pid!=null&&town&&town.reg&&town.reg.persons&&!Array.isArray(town.reg.persons)){
  const o=S.knowObserver(town,pid,1-light);if(u.civ)o.stress=Math.max(o.stress,clamp01(u.civ.fear||0));return o;
 }
 const trained=!!(u.police||(u.team===0&&!u.civilian&&!u.townPerson));
 const stress=clamp01(u.civ?u.civ.fear||0:(u.suppression||0)*.8);
 return{trained,stress,dark:1-light,rand:()=>this.knowDice(u)};
};

/* READING A FIGURE (agents M10; base §2.8's drill reading, generalised). What he makes of one of them he sees, from
   where he is: PERSON, INFECTED, HURT, BITTEN or UNKNOWN, with a confidence. The cues are the drill's (attacking
   somebody, no answer, a groan close by, wounds by the light); what he reads them AS is his own: until he believes in
   them (his frame is sickness or the dead, or he holds that the bitten turn or the dead get up) a man biting a woman is
   a man attacking people, drunk or high (normalcy: Miami 2012, base police notes). The time it takes grows with
   distance and dark (drills.js's figures: 0.3 s + 0.55 s for a poor eye, +0.035 s a metre to 30 m, ×1.6 in the dark),
   which on the map is the delay before the claim exists. A misreading is a belief and a claim, never a fact.
   facts: {d, light, attacking, groan, wounds, staggering, kinOf (he knew him), frame, bite, rise, observation}. */
S.knowRead=function(f     ){
 const d=Math.max(0,f.d||0),light=clamp01(f.light??1),obs=clamp01(f.observation??.45);
 const dark=light<.35;
 const time=(.3+.55*(1-obs)+.035*Math.min(d,30)+.008*Math.max(0,d-30))*(dark?1.6:1);
 const believes=(f.frame??-1)>=FR.sick||(f.bite||0)>.5||(f.rise||0)>.5;
 /* How plainly he sees it: near and lit, plain; far in the dark, a shape. */
 const plain=clamp01((1-Math.min(1,d/40))*(.35+.65*light)+(d<4?.3:0));
 let as='UNKNOWN',conf=.3*plain;
 if(f.attacking||f.groan&&d<12){as=believes?'INFECTED':'PERSON';conf=.5+.5*plain;}
 else if(f.wounds&&light>.3&&d<20){as=believes?'INFECTED':'HURT';conf=.4+.4*plain;}
 else if(f.staggering){as=believes&&plain>.4?'INFECTED':'HURT';conf=.3+.4*plain;}
 const frame=as==='INFECTED'?((f.rise||0)>.5||(f.frame??-1)===FR.dead?FR.dead:FR.sick):as==='PERSON'?FR.crime:as==='HURT'?FR.sick:-1;
 return{as,conf,time,frame,plain};
};

/* THE GATE (agents M11). A new observation joins the thing of its kind it falls within the gate of: the larger of 8 m and
   three times the larger position spread (firing from one place stays one place: ai-picture.js's 14 m is inside it).
   Joined, the place is the confidence-weighted mean, the count the larger (the same group seen twice is not two
   groups), the spread the smaller, the time the later. A sound-only report from far off has a wide spread (the Ears'
   4 m + 13 % of the range, ai-picture.js), so two of them from far apart may each fall outside the other's gate and
   stay two: that is how a frightened street comes to believe in three hordes. Nothing is dropped to save time. */
const SAME_KIND=(k     )=>k==='infected'||k==='group'||k==='horde'||k==='attack'||k==='seen'?'infected':k;
S.knowMergeThing=function(things     ,th     ,t     ){
 const k=SAME_KIND(th.kind);
 let best=null,bd=Infinity;
 for(const e of things){
  if(SAME_KIND(e.kind)!==k)continue;
  const gate=Math.max(8,3*Math.max(e.spread||2,th.spread||2)),d=Math.hypot(e.x-th.x,e.y-th.y);
  if(d<=gate&&d<bd){bd=d;best=e;}
 }
 if(!best){things.push(th);return th;}
 const wa=Math.max(.01,best.conf||.5),wb=Math.max(.01,th.conf||.5);
 best.x=(best.x*wa+th.x*wb)/(wa+wb);best.y=(best.y*wa+th.y*wb)/(wa+wb);
 best.n=Math.max(best.n||1,th.n||1);best.spread=Math.min(best.spread||2,th.spread||2);
 best.t=Math.max(best.t||0,t);best.conf=Math.max(wa,wb);if(th.chain&&th.chain.length)best.chain=th.chain;
 best.merged=(best.merged|0)+1;
 return best;
};
/* The spread of a heard position: the Ears' error (ai-picture.js HEARING.error, 4 m + 13 % of the range). */
S.knowEarSpread=function(range     ){const E=S.hearingModel&&S.hearingModel.error||[4,.13];return E[0]+E[1]*Math.max(0,range||0);};
/* Where a man puts what he heard: the true place off by a normal error of that spread in each direction (larger among
   buildings, where echoes come off the walls: ai-picture.js's 1.6), and the spread he believes it has, which is the
   open-field figure: a man in a street does not know the echo misled him. opts {built, rand}. */
S.knowEarReport=function(src     ,at     ,opts     ){
 opts=opts||{};const r=typeof opts.rand==='function'?opts.rand:()=>.5;
 const range=Math.hypot(src.x-at.x,src.y-at.y),spread=S.knowEarSpread(range);
 const echo=opts.built?(S.hearingModel&&S.hearingModel.indoors||1.6):1;
 const g=()=>{const a=Math.max(1e-9,r()),b=r();return Math.sqrt(-2*CinderDMath.ln(a))*CinderDMath.cos(2*Math.PI*b);};
 return{x:src.x+g()*spread*echo,y:src.y+g()*spread*echo,spread,range};
};

/* A crowd counted (V's crowd percepts, D-S2-6): percept {n, x, y, spread, id, kind}. What the observer counts (his error,
   above) goes into his store as one thing, and he answers with it. The same cluster is not counted afresh at every
   think: the estimate is kept while the cluster's size is within a tenth of what he counted and for 3 s (EST). */
P.knowCrowd=function(u     ,percept     ){
 if(!u||!percept||!(percept.n>0))return null;
 if(!talkOn())return{n:percept.n};
 const memo=u._kcrowd||(u._kcrowd={}),key=percept.id??(Math.round(percept.x/16)+':'+Math.round(percept.y/16));
 const m=memo[key];
 let nh;
 if(m&&this.time-m.t<3&&Math.abs(m.n-percept.n)<=.1*m.n)nh=m.nh;
 else{nh=S.countEstimate(percept.n,this.knowObserver(u,percept));memo[key]={n:percept.n,nh,t:this.time};}
 const town=this.town,pid=this.personOf?this.personOf(u):null;
 const th={kind:percept.kind||'group',x:percept.x,y:percept.y,n:nh,spread:percept.spread||2,conf:.9,src:'eye',chain:[]};
 if(pid!=null&&town&&town.stores&&town.stores[pid]&&town.reg.persons.tier[pid]===0){
  const q=S.townToTown?S.townToTown(town,percept.x,percept.y):{x:percept.x,y:percept.y};
  S.townLearn(town,pid,{kind:th.kind,x:th.x,y:th.y,n:nh,spread:th.spread,cell:S.townCellAt(town.plan,q.x,q.y),frame:S.townFrameCode.sick,conf:.9,channel:'eye',from:-1,alarm:.85},town.clock.at0+this.time);
 }else{
  const K=u.know||(u.know={things:[]});S.knowMergeThing(K.things,{...th,t:this.time},this.time);
 }
 return{n:nh};
};
})();
