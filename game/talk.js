/* GENERATED from src/talk.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Stage 2 (Neighbourhood), K1 — talk: how anything reaches anybody, and what it is when it gets there (STAGE2-PLAN.md
   §5.5 K1; living-agents.md M12-M13; living-population.md §5.2-5.3; LIVING-PLAN §4.5). Owner: K.

   A MESSAGE carries claims (a thing, a place, a count, a person, a lesson), each with the sender's confidence, the chain
   of mouths it came through, and when it was first seen. Nobody passes a claim on verbatim: a man says what HIS store
   holds, in the words he has.

   CHANNELS (S.talkModel.channels):
     voice   within 18 m (ai-net.js's voice), face to face, 2-6 s a claim (EST); one telling a speaker each 4 s.
     shout   by level, about 30 m (base §2.4's 4-42 m): a SOUND the infected hear (the level function, or the outbreak's
             noise where it is off). A frightened man shouts his warning; an officer shouts unless he believes noise
             brings them, and then he speaks within 9 m (police-know.js's own figures).
     radio   the police net (dispatch.js's policeRadio, comms.js's queue): an officer's further lessons, with procedure.
     phone   a kin call (choose.js) carries each side's store (know.js's claims).
     signal  in sight, trained men only, silent: what an officer tells another officer when he believes noise draws them.

   RETELLING (Allport & Postman 1947: levelling, sharpening, assimilation; about 70 % of detail gone in five or six
   retellings, in the laboratory; Caplow 1947: soldiers with reporting habits made rumours MORE accurate). So the loss is
   the teller's (EST): a frightened civilian loses 10 % + 15 % x his fear of a claim's detail a hop (25 % at his worst);
   a trained man telling another face to face 8 %, on the net by procedure 5 %. A lost detail is lost the way people lose
   it: a place put to what he can name (a landmark everybody knows, else the next street: population §5.3's drift), a
   count made vague, a kind bent toward what the listener already thinks or stepped up with the teller's alarm (a fight
   becomes a riot, a sickness the dead), who it was forgotten. Counts are sharpened by a civilian's fear every hop,
   n' = n e^(0.4 fear - 0.1) (agents M12), and rounded by a trained man's procedure ("a dozen", "twenty plus", "fifty
   plus"). Rumours are never invented: they are real observations that have travelled.

   TRUST (Hovland & Weiss 1951; Wood, Mileti et al. 2018). A claim moves a store by the hearer's trust in its source:
   his own eyes, his household and kin, authority (a uniform, the dispatcher), friends and neighbours, strangers last
   (know.js's table). Trust is also a RECORD: what he later sees for himself at the place a claim named confirms its
   source or refutes it (he went to look and found them, or found nothing), and the source's weight with him follows
   the record: (confirmed + 1)/(confirmed + refuted + 2), as a share of an even record, between 0.25 and 1.5.

   ON THE MAP (the lane 'talk', once a second for each man): a person of the town or an officer who has seen one of them
   tells those of the town within voice, or shouts it; what he says is his count (know.js S.countEstimate) and his
   reading (S.knowRead) of what he saw. His further lessons he says when they are worth saying, and an officer puts them
   on the net. While he watches, the further lessons find their evidence: one that closes on him faster than he can
   run outruns him (slow -3); one walking at people (+0.25); one passing a man who keeps still and not coming at him
   (still +0.5), or coming at him (still -1).

   S.talkModel.on is the switch (S.living2Switches). Off, know.js and beliefs.js are Stage 1's, and nothing here runs.
   Cost: events and a lane a second over the men of a live town window; EST 5-20 µs a telling (agents M12). */
(function(){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype;

const TALK=Object.assign(S.talkModel||(S.talkModel={on:true}),{
 channels:{voice:18,shout:30,spoken:9,signal:40},
 claimSeconds:[2,6],         // s a claim takes to say face to face (EST, agents M12)
 every:4,                    // s between one speaker's tellings on the map (EST)
 fresh:10,                   // s a sighting is news to tell
 heardFor:30,                // s a listener does not take the same story again from somebody else on the map
 loss:{calm:.10,fear:.15,trained:.08,procedure:.05},
 sharpen:{base:-.1,fear:.4},
 landmark:.5,                // a lost place goes to a landmark this often, else the next street (EST)
 confirm:{floor:.25,cap:1.5},
 lessonLine:.25,             // how far from where he started a lesson must be before he passes it on in passing (EST)
 lessonW:4,lessonCap:2,      // a lesson said in passing: (θ - 0.5) x 4, at most 2 either way (EST)
 stats:{retold:0,detailLost:0,tellings:0,shouts:0,radio:0,signals:0,confirmed:0,refuted:0,outrun:0,walked:0,stillPassed:0,stillFound:0,lessonsSaid:0,lessonsInPassing:0}
});
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('talkModel'))L.push('talkModel');}
const on=()=>!!TALK.on;
const FR=S.townFrameCode,ST=S.townStates,PK=S.townPlaceKinds,SK=S.townSkills;
const clamp01=(v     )=>v<0?0:v>1?1:v;

/* ---- words ---------------------------------------------------------------------------------------------------------- */
/* A count as a civilian says it, and as a trained man reports it. */
function countWords(n     ,trained     ,fuzzy     ){
 if(!(n>0))return'some of them';
 if(trained)return n<=5?['','one','two','three','four','five'][n]:n<=14?'about a dozen':n<20?'fifteen plus':n<50?'twenty plus':n<100?'fifty plus':'a hundred plus';
 if(fuzzy)return n<10?'a few of them':n<50?'a lot of them':'a mob';
 return n===1?'one':n===2?'a couple':n<=4?'a few':n<10?'several':n<20?'a dozen or so':n<50?'dozens':n<200?'a mob':'hundreds';
}
/* "a couple of them", "a couple of people", "a few people", "dozens of people". */
const ofWord=(w     )=>/^(a couple|dozens|a mob|hundreds)$/.test(w)?w+' of':w;
/* What it is, by the frame he holds. */
function kindWords(frame     ,n     ,trained     ){
 const many=(n||1)>1;
 if(trained)return frame===FR.crime||frame===FR.riot?(many?'subjects fighting':'a subject fighting'):(many?'subjects':'one subject');
 return frame===FR.dead?(many?'of them':'one of them'):frame===FR.sick?(many?'sick people':'a sick man'):frame===FR.riot?'people rioting':frame===FR.crime?(many?'people fighting':'a man attacking people'):(many?'people':'somebody');
}
/* The claim in his words: the count, what it is, and where (a landmark's name when the place went to one). */
S.talkWords=function(town     ,claim     ,trained     ){
 const n=claim.n||1,f=claim.frame??-1;
 const where=claim.where||(claim.cell!=null&&claim.cell>=0&&town&&town.plan&&S.townCellName?(trained?'':'on ')+S.townCellName(town.plan,claim.cell):'');
 if(trained)return(n>1?countWords(n,true,claim.fuzzy)+' '+kindWords(f,n,true):kindWords(f,1,true))+(where?', '+where:'');
 const cw=countWords(n,false,claim.fuzzy);
 return(n>1?(f===FR.dead||claim.fuzzy?cw+(claim.fuzzy?'':' of them'):ofWord(cw)+' '+kindWords(f,n,false)):kindWords(f,1,false))+(where?' '+where:'');
};

/* ---- retelling ------------------------------------------------------------------------------------------------------ */
const trainedOf=(town     ,pid     )=>!!(town.reg.persons.skills[pid]&(SK.police|SK.nurse|SK.exmil));
/* Rounded by procedure: what a trained man says when he gives a number. */
function procedureRound(n     ){return n<=5?n:n<=14?12:n<20?15:n<50?20*Math.round(n/20)||20:n<100?50:100*Math.round(n/100);}
/* A claim as the teller would put it to the listener, on a channel. A new object; the old is untouched. */
S.talkRetell=function(town     ,teller     ,claim     ,listener     ,channel     ){
 const P=town.reg.persons,c={...claim};
 TALK.stats.retold++;
 const r=()=>S.townRand(town,teller);
 const trained=trainedOf(town,teller);
 const fear=S.townAlarmNow?clamp01(S.townAlarmNow(town,teller,town.clock.t)):clamp01(P.alarm[teller]);
 const loss=trained?(channel==='radio'?TALK.loss.procedure:TALK.loss.trained):TALK.loss.calm+TALK.loss.fear*fear;
 let lost=0,details=0;
 /* The place. */
 if(c.cell!=null&&c.cell>=0){details++;
  if(r()<loss){lost++;
   const plan=town.plan;
   if(r()<TALK.landmark&&plan.landmarks&&plan.landmarks.length){const s=plan.sites[plan.landmarks[Math.floor(r()*plan.landmarks.length)]];c.cell=s.cell;const lb=s.label||s.kind;c.where='at '+(/^the /i.test(lb)?lb:'the '+lb);c.drifted=1;}
   else{const G=plan.cw,cx=Math.max(0,Math.min(G-1,c.cell%G+Math.round((r()-.5)*2.4))),cy=Math.max(0,Math.min(plan.ch-1,Math.floor(c.cell/G)+Math.round((r()-.5)*2.4)));c.cell=cy*G+cx;c.where=null;c.drifted=1;}
  }
 }
 /* The count: vague when lost; sharpened by a civilian's fear every hop, rounded by a trained man. */
 if(c.n){details++;
  if(r()<loss){lost++;c.fuzzy=1;}
  if(trained)c.n=procedureRound(Math.max(1,c.n));
  /* (rounded on his dice, so "one" becomes "a couple" as often as the factor says, not never) */
  else c.n=Math.max(1,Math.floor(c.n*CinderDMath.exp(TALK.sharpen.fear*fear+TALK.sharpen.base)+r()));
 }
 /* What it is: bent toward what the listener already thinks, or stepped up with the teller's alarm. */
 if(c.frame!=null&&c.frame>=0){details++;
  if(r()<loss){lost++;
   const mine=listener!=null&&listener>=0&&S.townFrameOf?S.townFrameOf(town,listener):-1;
   if(mine>c.frame)c.frame=mine;
   else if(c.frame<FR.dead&&r()<.3+.6*fear)c.frame=c.frame===FR.crime?FR.riot:c.frame===FR.riot?FR.sick:FR.dead;
  }
 }
 /* Who it was. */
 if(c.about!=null&&c.about>=0){details++;if(r()<loss){lost++;c.about=-1;}}
 if(details){c.detail=(c.detail??1)*(1-lost/details);TALK.stats.detailLost+=lost;}
 c.hops=(c.hops||0)+1;
 /* What a retelling did, by hop and by who told it (the measurements: UPDATE-LIVING-2-K.md). */
 {const H=TALK.stats.byHop||(TALK.stats.byHop={}),e=H[Math.min(8,c.hops)]||(H[Math.min(8,c.hops)]={k:0,detail:0,grow:0,trained:0});
  e.k++;e.detail+=c.detail??1;e.grow+=claim.n&&c.n?c.n/claim.n:1;if(trained)e.trained++;}
 c.conf=(c.conf??.7)*(1-.15*(trained?.25:1));
 c.chain=(c.chain||[]).concat([teller]).slice(-8);
 /* What he has learnt he says in passing (lessons travel, and some are wrong): the one he holds furthest from where he
    started, if it is past the line. */
 if(!c.lesson&&S.townLessonNames){
  let best=null,bd=TALK.lessonLine;
  for(const name of S.townLessonNames(town)){
   if(name==='wind')continue;
   const th=S.townLesson(town,teller,name),ab=S.townRegister&&S.townRegister.priors[name]||S.townRegister&&S.townRegister.priors2[name]||[1,1],p0=ab[0]/(ab[0]+ab[1]);
   if(Math.abs(th-p0)>bd&&(th>=.6||th<=.4)){bd=Math.abs(th-p0);best={name,w:Math.max(-TALK.lessonCap,Math.min(TALK.lessonCap,(th-.5)*TALK.lessonW))};}
  }
  if(best){c.lesson=best;TALK.stats.lessonsInPassing++;}
 }
 c.words=S.talkWords(town,c,trained);
 return c;
};

/* ---- trust as a record ------------------------------------------------------------------------------------------------ */
const TS=(town     )=>town.talk||(town.talk={rec:{},thr:{}});
const srcKey=(claim     )=>claim.from!=null&&claim.from>=0?claim.from:claim.channel==='official'?'official':claim.channel==='tv'?'tv':claim.uniform?'uniform':null;
S.talkTrustFactor=function(town     ,pid     ,claim     ){
 if(claim.channel==='eye'||claim.channel==='ear')return 1;
 const k=srcKey(claim);if(k==null)return 1;
 const R=TS(town).rec[pid],e=R&&R[k];if(!e)return 1;
 return Math.max(TALK.confirm.floor,Math.min(TALK.confirm.cap,(e[0]+1)/(e[0]+e[1]+2)/.5));
};
/* Where his believed threat came from (know.js asks when it changes it). */
S.talkNoteThreat=function(town     ,pid     ,claim     ){const k=srcKey(claim);const T=TS(town).thr;if(claim.channel==='eye'||claim.channel==='ear'||k==null)delete T[pid];else T[pid]={k,cell:claim.cell,t:town.clock.t};};
/* He sees a place for himself: what he was told of it is confirmed or refuted. A look that finds nothing where he was
   told they were refutes the teller; one that finds them confirms. */
S.talkCheck=function(town     ,pid     ,claim     ,t     ){
 const T=TS(town),th=T.thr[pid];
 if(!th||th.cell!==claim.cell)return;
 const found=(claim.n||0)>0||claim.kind!=='seen';
 const R=T.rec[pid]||(T.rec[pid]={}),e=R[th.k]||(R[th.k]=[0,0]);
 if(found){e[0]++;TALK.stats.confirmed++;}else{e[1]++;TALK.stats.refuted++;}
 delete T.thr[pid];
};
/* The further lessons from what a person off the map saw (know.js asks for every eye claim): one he knew, turned, is
   somebody he knew, sick; the dead getting up is no living person. */
S.talkSawLessons=function(town     ,pid     ,claim     ,t     ){
 const E=S.lessonsModel&&S.lessonsModel.further;if(!E)return;
 if(claim.kind==='rise')S.townEvidence(town,pid,'people',E.people.rise);
 else if(claim.kind==='turn'&&claim.about>=0&&knew(town,pid,claim.about))S.townEvidence(town,pid,'people',E.people.knewOne);
};
function knew(town     ,a     ,b     ){
 const P=town.reg.persons;if(P.hh[a]>=0&&P.hh[a]===P.hh[b])return true;
 const hh=S.townHousehold(town,a);if(hh&&P.hh[b]>=0&&(hh.kin.includes(P.hh[b])||hh.nb.includes(P.hh[b])))return true;
 const fr=S.townFriends(town,a);for(let i=0;i<fr.length;i++)if(fr[i]===b)return true;
 return false;
}

/* ---- the contract: S.talk.send ------------------------------------------------------------------------------------- */
/* send(from, to, claims, channel, ctx): from and to are persons of the town (ids), ctx {town, t, sim}. Each claim is retold
   by the teller for the hearer and learnt by him (know.js S.townLearn), from his trust. A shout is also a sound where
   the teller is. Returns how many claims he took in as news (their salience above nothing). */
S.talk=S.talk||{};
S.talk.send=function(from     ,to     ,claims     ,channel     ,ctx     ){
 ctx=ctx||{};const town=ctx.town||(ctx.sim&&ctx.sim.town);if(!on()||!town||!town.reg||!town.reg.persons)return 0;
 const P=town.reg.persons,t=ctx.t??town.clock.t;
 if(!(to>=0&&to<town.reg.count)||P.state[to]>ST.exposed)return 0;
 let n=0;
 for(const c0 of [].concat(claims||[])         ){
  const c=from>=0?S.talkRetell(town,from,c0,to,channel):{...c0};
  c.channel=channel==='shout'?'voice':channel==='signal'?'voice':channel;c.from=from;
  if(channel==='shout')c.shouted=1;
  if(S.townLearn(town,to,c,t)>0)n++;
 }
 TALK.stats.tellings++;
 return n;
};

/* ---- on the map ----------------------------------------------------------------------------------------------------- */
const live=(u     )=>u&&u.alive&&!u.dead&&!u.editorRemoved&&!u.lifted&&!u.incapacitated;
const townLive=(sim     )=>{const T=sim.town;return!!(T&&T.windowLive&&T.reg&&T.reg.persons&&!Array.isArray(T.reg.persons));};
/* A shout: a sound the infected hear (sound-level.js's level function when on, the outbreak's noise where it is off). */
P.talkShout=function(u     ){
 TALK.stats.shouts++;u._kshoutAt=this.time;
 if(S.soundLevelModel&&S.soundLevelModel.on&&this.soundEvent&&this.soundSourceLevel){
  const s=this.soundSourceLevel('shout',{x:u.x,y:u.y,indoor:this.indoors?this.indoors(u):false});
  if(s){s.by=u.id;this.soundEvent(s.kind,u.x,u.y,s);return;}
 }
 if(this.outbreakNoise)this.outbreakNoise(u.x,u.y,22,'shout');
};
/* Whom a man on the map can tell: persons of the town on the map within reach, awake and alive. */
function listeners(sim     ,u     ,R     ){
 const out       =[],near=sim.menNear?sim.menNear(u.x,u.y,R):null,P=sim.town.reg.persons;
 const take=(v     )=>{if(v===u||!live(v)||v.zombie||v.pid==null||!v.townPerson||P.tier[v.pid]!==0||v.civ&&v.civ.asleep)return;
  const d=Math.hypot(v.x-u.x,v.y-u.y);if(d<=R)out.push([v,d]);};
 if(near)for(const i of near)take(sim.units[i]);else for(const v of sim.units)take(v);
 return out;
}
/* The ones he has in sight: a man's perception (u.seen); a person of the town's, the one People 5.5 has him watching
   (outbreak.js: civ.watch, its nearest he has a line to, looked at within the second and a half). */
function seenOf(sim     ,u     ){
 if(u.civ){const w=u.civ.watch;return w&&sim.time-w.t<1.5?[w.id]:[];}
 return u.seen||[];
}
/* What he has to say: the nearest of them he has in sight, and the group round it as his eye counts it (those within
   15 m of it and within his sight's reach of him). */
function sighting(sim     ,u     ){
 let best=null,bd=Infinity;
 for(const id of seenOf(sim,u)){const z=sim.entity?sim.entity(id):sim.unitById(id);if(!z||!z.zombie||!z.alive||z.dead)continue;const d=Math.hypot(z.x-u.x,z.y-u.y);if(d<bd){bd=d;best=z;}}
 if(!best)return null;
 let n=0;const reach=Math.max(bd+15,20);
 const count=(z     )=>{if(z&&z.zombie&&z.alive&&!z.dead&&Math.hypot(z.x-best.x,z.y-best.y)<15&&Math.hypot(z.x-u.x,z.y-u.y)<=reach)n++;};
 /* The infected near it, through the gate's accessor (a store's rows when Z's store is on). */
 if(sim.forInfectedNear)sim.forInfectedNear(best.x,best.y,15,count);else for(const z of sim.units)count(z);
 return{z:best,d:bd,n:Math.max(1,n)};
}
/* The speaker as the town knows him: a person (his row), an officer (his bound row, else a uniform with no row). */
function speakerPid(sim     ,u     ){
 if(u.pid!=null&&sim.personOf&&sim.personOf(u)!=null)return u.pid;
 if(u.police&&S.lessonOfficerRow)return S.lessonOfficerRow(sim,u);
 return null;
}
const LESSON_SAY     ={
 people:{lo:{shout:"They're not people any more!",radio:'Be advised, they are not people. They do not feel it.'},hi:{shout:"They're sick, they're still people!",radio:'Be advised, these are sick people.'}},
 slow:{lo:{shout:'They can run!',radio:'Be advised, some of them run.'},hi:{shout:"They're slow, walk away from them!",radio:'Be advised, they are slow. Walk, do not run.'}},
 doors:{lo:{shout:"Doors won't hold them!",radio:'Be advised, they are breaking doors in.'},hi:{shout:"Bar the door, they can't open it!",radio:'Be advised, a barred door holds them.'}},
 still:{lo:{shout:"Keeping still won't save you, move!",radio:'Be advised, keeping still does not hide you from them.'},hi:{shout:"Keep still, they don't see you!",radio:'Be advised, if you keep still they pass you.'}}
};
S.talkLessonWords=LESSON_SAY;

/* The lane: once a second for each man. */
function talkSecond(           u     ){
 if(!on()||!townLive(this)||!live(u)||u.zombie||u.team!==0||u.vehicle)return;
 const town=this.town,now=this.time;
 const person=u.townPerson&&u.pid!=null&&town.reg.persons.tier[u.pid]===0;
 if(!person&&!u.police)return;
 if(u.civ&&u.civ.asleep)return;
 watchMotion(this,u,now);
 /* An officer going somewhere with purpose is somebody who looks as if he knows (needs.js FOLLOW_LEAD): where he went
    from, and where his way ends, every 10 s while he walks it (agents §5.1: unled people clump behind an officer). */
 if(u.police&&S.needsModel&&S.needsModel.on&&S.needsLeft&&S.townPlaceOnMap&&u.path&&u.path.length&&now>=(u._kleftAt||0)){
  const g=u.path[u.path.length-1];
  if(g&&Math.hypot(g.x-u.x,g.y-u.y)>25){const pid=speakerPid(this,u);
   if(pid!=null){const q=S.townToTown(town,g.x,g.y);S.needsLeft(town,[pid],S.townPlaceOnMap(this,town,u),S.townPlace(S.townPlaceKinds.cell,S.townCellAt(town.plan,q.x,q.y)),-1,town.clock.at0+now);u._kleftAt=now+10;}}
 }
 if(now<(u._ktellAt||0))return;
 /* A man held by one of them is fighting for his life, not telling anybody anything. */
 if(u.melee&&u.melee.grappledBy!=null)return;
 /* What he can say: a fresh sighting, and a further lesson worth saying. */
 const sg=sighting(this,u);
 const fear=u.civ?clamp01(u.civ.fear||0):0,panic=u.civ&&now<(u.civ.panicUntil||0);
 const quietCop=u.police&&this.lessonPeek&&this.lessonPeek(u,'noise')>=.6;
 /* The din: shots or a siren within 60 m in the last 3 s drown a voice, and a man who must be heard shouts. */
 const O=this.outbreak,din=!!(O&&O.noise&&O.noise.some((e     )=>now-e.at<3&&(e.kind==='rifle'||e.kind==='mg'||e.kind==='blast'||e.kind==='siren')&&Math.abs(e.x-u.x)<60&&Math.abs(e.y-u.y)<60));
 const loud=!quietCop&&(u.police||fear>=.5||panic||din);
 const R=loud?TALK.channels.shout:quietCop?TALK.channels.spoken:TALK.channels.voice;
 let said=false;
 if(sg){
  const L=listeners(this,u,R);
  if(L.length){
   const pid=speakerPid(this,u);
   const obs=this.knowObserver?this.knowObserver(u,sg.z):{};
   const n=S.countEstimate(sg.n,obs);
   const lit=this.knowLight?this.knowLight(sg.z):1;
   const sp=pid!=null?S.townView(town,pid,town.clock.at0+now):null;
   const cl=u._kclose&&u._kclose[sg.z.id],coming=!!(cl&&now-cl.t<2&&cl.closing>.7)||sg.d<2;
   const rd=S.knowRead({d:sg.d,light:lit,attacking:coming,groan:sg.d<12,frame:sp?sp.frame:u.police?FR.sick:-1,bite:sp?sp.bite:0,rise:sp?sp.rise:0,observation:u.police?.6:.45});
   /* He says it once he has made it out: his reading takes its time (know.js), from when he first had it in sight. */
   const first=u._kfirst||(u._kfirst={});if(first[sg.z.id]==null)first[sg.z.id]=now;
   if(now-first[sg.z.id]+1e-9<rd.time){L.length=0;}
   const memo=u._kstory||(u._kstory={});
   const story=memo[sg.z.id]||(memo[sg.z.id]=S.townNewStory(town));
   const q=S.townToTown(town,sg.z.x,sg.z.y),cell=S.townCellAt(town.plan,q.x,q.y);
   const trained=!!u.police||(pid!=null&&trainedOf(town,pid));
   const claim     ={story,kind:'infected',x:sg.z.x,y:sg.z.y,spread:2+.05*sg.d,cell,n,frame:rd.frame>=0?rd.frame:FR.sick,conf:rd.conf,chain:pid!=null?[pid]:[],
    from:pid!=null?pid:-1,uniform:!!u.police,alarm:u.police?.8:Math.max(.6,fear),detail:1,hops:1};
   claim.words=S.talkWords(town,claim,trained);
   const heard=(t0     )=>t0!=null&&now-t0<TALK.heardFor;
   let told=0;
   for(const [v] of L){
    const hm=v._kheard||(v._kheard={});if(heard(hm[story]))continue;hm[story]=now;
    const c     ={...claim,channel:'voice',x:claim.x,y:claim.y};
    if(loud)c.shouted=1;
    if(S.townLearn(town,v.pid,c,town.clock.at0+now)>0)told++;
   }
   if(told||L.length){said=true;TALK.stats.tellings++;
    if(loud)this.talkShout(u);
    if(S.townLog&&pid!=null)S.townLog(town,town.clock.at0+now,pid,'told',L[0][0].pid,S.townPlaceOf(town,pid),loud?S.townChannels.shout:S.townChannels.voice,-1,claim.words);
    if(u.police&&loud)this.policeLog?.('WARN',u,'"'+(n>1?'There are '+claim.words.replace(/^about /,'')+'!':'There\'s one of them!')+' Get inside!"',8);
   }
  }
 }
 /* His further lessons: said to whoever is near, and on the net if he has a set. */
 for(const name of ['people','slow','doors','still']){
  if(!this.lessonWorthTelling||!this.lessonWorthTelling(u,name))continue;
  this.lessonSaid(u,name);TALK.stats.lessonsSaid++;
  const th=this.lessonPeek(u,name),w=LESSON_SAY[name][th<.5?'lo':'hi'];
  const L=listeners(this,u,loud?TALK.channels.shout:TALK.channels.voice);
  for(const [v] of L)this.tellLesson(u,v,name,u.police?'officer':'civilian');
  for(const v of this.units){if(v===u||!v.police||!live(v)||Math.hypot(v.x-u.x,v.y-u.y)>(loud?TALK.channels.shout:TALK.channels.voice))continue;this.tellLesson(u,v,name,u.police?'officer':'civilian');}
  if(loud)this.talkShout(u);
  if(u.police){
   this.policeLog?.('LESSON',u,'"'+w.shout+'"',10);
   if(u.radio&&this.policeRadio){const rec=this.policeRadio(u,{type:'LESSON',priority:'priority',text:w.radio});if(rec){TALK.stats.radio++;this.livingAt(rec.time+rec.seconds,'talkRadio',u.id,{name,th});}}
  }
  said=true;
 }
 if(said)u._ktellAt=now+TALK.every;
}
/* The net hears an officer's further lesson when he has said it. */
if(S.livingOn)S.livingOn('talkRadio',function(           ev     ){
 if(!on())return;
 const from=this.unitById?this.unitById(ev.a):this.units[ev.a];const b=ev.b||{};
 if(!from||!b.name||!this.policeNet)return;
 for(const h of this.policeNet()){if(h===from)continue;this.tellLesson(from,h,b.name,'officer');}
});

/* What he sees them do (agents M10: reading motion, not minds). Each man keeps where each one he watches was a second ago,
   and reads from that its speed and how fast it closes on him: coming at him is closing faster than a stroll (0.7 m/s,
   EST) from within 25 m. What it teaches him, once a figure and kind: one coming at him faster than he can run outran him
   (slow -3); one walking at him (+0.25); one that came within 8 m while he kept still and went on by without coming at
   him (still +0.5), or came at him (still -1). */
function watchMotion(sim     ,u     ,now     ){
 const seen=seenOf(sim,u);
 const K=u._kzpos||(u._kzpos=new Map()),C=u._kclose||(u._kclose={});
 /* Keeping still is keeping still and quiet: not a man who fired, shouted or gave commands in the last 5 s (EST), whom
    they have heard whatever he does with his feet. */
 const noisy=(u.lastShotAt!=null&&now-u.lastShotAt<5)||(u._kshoutAt!=null&&now-u._kshoutAt<5)||(u.police&&u.police.cmdNext!=null&&now<u.police.cmdNext+2);
 const me=u._kme,still=!noisy&&me&&now-me.t<1.6&&Math.hypot(u.x-me.x,u.y-me.y)<.3&&!(u.path&&u.path.length);
 u._kme={x:u.x,y:u.y,t:now};
 if(!seen.length)return;
 if(K.size>64)for(const [id,e] of K)if(now-e.t>10){K.delete(id);delete C[id];}
 const run=S.peopleSpeed&&u.civ?S.peopleSpeed({fit:u.civ.fit??.7,wind:1},'run'):2.5;
 const done=u._kmot||(u._kmot={});
 for(const id of seen){
  const z=sim.entity?sim.entity(id):sim.unitById(id);if(!z||!z.zombie||!z.alive||z.dead)continue;
  const d=Math.hypot(z.x-u.x,z.y-u.y);
  const was=K.get(z.id);K.set(z.id,{x:z.x,y:z.y,t:now,d});
  if(!was||now-was.t>1.6||now-was.t<.5)continue;
  const dt=now-was.t,v=Math.hypot(z.x-was.x,z.y-was.y)/dt,closing=(was.d-d)/dt;
  C[z.id]={v,closing,t:now};
  const atMe=closing>.7&&d<25;
  const k=done[z.id]||(done[z.id]=0);
  if(atMe&&closing>run&&!(k&1)){done[z.id]|=1;TALK.stats.outrun++;sim.witnessLesson('outrun',z,{only:[u.id],by:u.id});}
  else if(atMe&&v>.3&&v<1.6&&!(k&3)){done[z.id]|=2;TALK.stats.walked++;sim.witnessLesson('walked',z,{only:[u.id],by:u.id});}
  if(still&&d<8){
   if(atMe&&!(k&4)){done[z.id]|=4;TALK.stats.stillFound++;sim.witnessLesson('stillFound',z,{only:[u.id],by:u.id});}
   else if(!atMe&&!(k&8)){done[z.id]|=8;(u._kpass||(u._kpass={}))[z.id]=now;}
  }else if(u._kpass&&u._kpass[z.id]!=null&&d>=8&&closing<0&&!(k&4)&&!(k&16)){done[z.id]|=16;TALK.stats.stillPassed++;sim.witnessLesson('stillPassed',z,{only:[u.id],by:u.id});}
 }
}
/* Registered when the first window opens with the model on (town-lod.js), so a battle without a town has no work of this
   file on its lanes (police-know.js's rule; test-living-contract.cjs holds every file to it). */
S.talkLaneOn=function(){if(TALK.laned||!S.bodyLane)return;TALK.laned=true;S.bodyLane('slow','talk',talkSecond);};

/* ---- the *head* overlay and the lessons' card lines (inspect.js registers this through draw-layers.js) -------------- */
/* On the 2D map of a battle with a town: a ring under each officer and each person of the town on the map, from grey at
   what he came with to bright amber when he is sure only the head stops them; the first to learn it is bright, his
   partner follows, the net carries it out (agents M13's "Seen"). The card: each lesson he holds away from where he
   started, with how much of it is his own and where the last pieces came from. Reads only. */
const NAMES     ={head:'only the head stops them',noise:'noise brings them',bite:'the bitten turn',rise:'the dead get up',people:'they are still people',
 slow:'they cannot run',doors:'they cannot open doors',still:'keeping still hides you',wind:'they smell you'};
TALK.overlay=true;
S.talkHeadLayer={order:20,
 map2d(ctx     ,sim     ,view     ){
  if(!on()||!TALK.overlay||!sim||!sim.town||!sim.lessonPeek)return;
  for(const u of sim.units){
   if(!u.alive||u.zombie||u.editorRemoved||u.lifted||!(u.police||u.townPerson))continue;
   const th=sim.lessonPeek(u,'head');if(!u.police&&th<.3)continue;
   const p=view.project(u.x,u.y,0),k=Math.max(0,Math.min(1,(th-.15)/.75));
   ctx.strokeStyle='rgba('+Math.round(150+105*k)+','+Math.round(150+40*k)+','+Math.round(150-130*k)+','+(.45+.5*k).toFixed(2)+')';
   ctx.lineWidth=1.5+2*k;ctx.beginPath();ctx.arc(p.x,p.y,6+3*k,0,Math.PI*2);ctx.stroke();
  }
 },
 card(sim     ,id     ){
  if(!on()||!sim||!sim.lessonPeek)return[];
  const u=sim.unitById?sim.unitById(id):sim.units[id];if(!u||u.zombie||u.vehicle)return[];
  const out=[];
  for(const name in NAMES){
   const th=sim.lessonPeek(u,name);
   if(name!=='head'&&Math.abs(th-.5)<.15)continue;
   out.push('Believes '+NAMES[name]+': '+Math.round(th*100)+' %');
  }
  const pid=sim.personOf?sim.personOf(u):null,rec=u.police&&u._lessonPid>=0?(sim._lessonRecs&&sim._lessonRecs.recs.get(u._lessonPid)):pid!=null?(sim._lessonRecs&&sim._lessonRecs.recs.get(pid)):u;
  const log=rec&&rec.lessonLog||[];
  for(const e of log.slice(-3).reverse())out.push('  '+(e.w>0?'+':'')+e.w+' '+e.name+', '+(e.why||'')+(e.from!=null?' (#'+e.from+')':'')+', '+Math.max(0,Math.round((sim.time-e.t)/60))+' min ago');
  return out;
 }
};

/* ---- K4: THE BELIEFS PANEL's lines (inspect.js shows them; LIVING-PLAN §2.10) --------------------------------------
   What a man believes, each line with where it came from and how old it is: "a group of about 20, Main Street, told by
   his sister, 3 min ago". A person of the town reads his store (on the map) or his row's view; an officer of a town unit
   his row's; a soldier his own counted crowds (P.knowCrowd) and what he last saw or heard. Reads only. */
const COUNTW=(n     )=>!(n>1)?'one of them':n<4?n+' of them':'a group of about '+Math.round(n);
function sourceWords(town     ,pid     ,src     ,from     ){
 if(src==='eye')return'seen himself';
 if(src==='ear')return'heard';
 if(src==='tv')return'on the television';
 if(src==='official')return'an official alert';
 if(src==='radio')return'on the police radio';
 if(src==='view')return'what he held before';
 if(!(from>=0)||!town)return src==='phone'?'on the phone':'told';
 const P=town.reg.persons,how=src==='phone'?'by phone, ':'';
 if(P.hh[from]>=0&&P.hh[from]===P.hh[pid])return'told '+how+'by '+(S.townName?S.townName(town,from):'his household')+' of his household';
 const hh=S.townHousehold(town,pid);
 const rel=hh&&P.hh[from]>=0&&hh.kin.includes(P.hh[from])?'kin':hh&&P.hh[from]>=0&&hh.nb.includes(P.hh[from])?'a neighbour':'';
 return'told '+how+'by '+(S.townName?S.townName(town,from):'somebody')+(rel?' ('+rel+')':'');
}
const ago=(now     ,t     )=>{const m=Math.max(0,Math.round((now-t)/60));return m<1?'just now':m+' min ago';};
S.talkBeliefLines=function(sim     ,u     ){
 if(!sim||!u)return[];
 const town=sim.town,out=[],pid=sim.personOf?sim.personOf(u):u.police&&u._lessonPid>=0?u._lessonPid:null;
 const now=town?town.clock.at0+sim.time:sim.time;
 if(town&&town.reg&&town.reg.persons&&!Array.isArray(town.reg.persons)&&pid!=null&&pid>=0){
  const st=town.stores&&town.stores[pid];
  if(st){
   const places     =Object.values     (st.places||{}).sort((a,b)=>b.t-a.t).slice(0,6);
   for(const e of places)out.push(COUNTW(e.n)+(e.kind&&e.kind!=='seen'&&e.kind!=='infected'?' ('+e.kind+')':'')+', '+S.townCellName(town.plan,e.cell)+', '+sourceWords(town,pid,e.src,e.from)+', '+ago(now,e.t)+(e.words?': "'+e.words+'"':''));
   for(const th of (st.things||[]).slice().sort((a     ,b     )=>b.t-a.t).slice(0,4))out.push(COUNTW(th.n)+' about here, '+sourceWords(town,pid,th.src,th.from)+', '+ago(now,th.t)+(th.merged?' (told '+(th.merged+1)+' times)':''));
  }else{
   const v=S.townView(town,pid,now);
   if(v.thrCell>=0)out.push(COUNTW(v.thrN)+', '+S.townCellName(town.plan,v.thrCell)+', from '+v.srcs+' source'+(v.srcs===1?'':'s')+', '+ago(now,v.thrAt));
  }
  return out;
 }
 for(const th of (u.know&&u.know.things||[]).slice().sort((a     ,b     )=>b.t-a.t).slice(0,4))out.push(COUNTW(th.n)+', counted himself, '+ago(sim.time,th.t));
 const m=u.memory;if(m)out.push((m.source==='sight'?'saw':m.source==='sound'?'heard':'was told of')+' one '+Math.round(Math.hypot(m.x-u.x,m.y-u.y))+' m off, '+ago(sim.time,m.time));
 return out;
};
})();
