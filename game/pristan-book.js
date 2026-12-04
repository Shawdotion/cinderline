/* GENERATED from src/pristan-book.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Pristan 7.10 — THE BOOK: the battery commander taken alive with his book of the registered crossings (a mission
   registered with mode-pristan.js).

   THE JOB. Four howitzers on the bastion are laid on the ways to the water, and the battery fires a programme at dawn: the
   crossings it has registered, their data and their charges, are in its commander's book. Take him alive and the book with
   him before it is fired. He is a person of the place, not a figure put in it for us: Life made him, with his name and his
   household (life.js lifePeople, from the map's record of the officers who sleep in town), and he lives his night as his
   duties have it.

   HIS NIGHT. The programme has an hour (the mission's setting, EST 05:30), and the battery's standing order has its
   commander at his command post a set time before it (EST two and a half hours: the lay, the data, the ammunition, the
   crews). So he sets his clock: up some twenty-five minutes before he must leave, the book out of the safe in his study
   and into his map case, then the walk up to the bastion, which he reckons at twelve minutes. On a forewarned night the
   battalion rang him through the exchange when the warning came in the evening, and he went at once and has been at his
   guns since. On the alarm the duty officer has him rung or fetched (life.js), and he goes to his battery, the book with
   him. So at the mission's hour he is asleep at home, up and dressing with the book at hand, in the street on his way, or
   at the command post: by the clock and the calls, never a die.

   THE BOOK. Where it is follows him: in the safe in his study while he sleeps, in his map case from the moment he takes it
   out, on the command post's table once he is there. When he comes to believe that men have come for it (they are at his
   door, the loudspeaker says the house is surrounded, a helicopter hangs low over his street), he decides what to do with
   it as the post's officer in Over the river decides about his codes (mode-river.js riverOfficer: by how near they are, how
   many he believes them, whether he believes the back clear): HOLD it (nothing he can see is coming for it), BURN it (out
   of the safe and into the kitchen stove, where a bound book takes a minute or two to go to ash), or CARRY it out of the
   back and away to his battery. Caught in the street with it, he can only run on with it or be taken with it. What our
   men find is what is there: the book in the safe, which the breacher opens; on him when he is searched; in the stove, as
   much of it as has not burned; or nothing.

   THE FORCE, by trade. The assault (Delta: two teams of six with an interpreter, and a reconnaissance and sniper pair in an
   observation post on the house since dusk; SEALs: twelve with an interpreter; Rangers: a squad with the interpreter and a
   team; the line: a section with him and a team); a Ranger platoon's two blocks of nine with their two M240s and the 84 mm
   (the line's own for the line); two combat controllers, one with the assault and one with the first block; a medic (a
   pararescueman with the special operations trades; the trade's own medic with the others, in the support team); four
   MH-60s from beyond our edge (the planner puts the assault down by the house, on the ground where a rotor is clear and by
   the ropes where none is, and the blocks near their junctions); two armed MH-60s (DAPs) orbiting the house, weapons tight
   under the controllers; and an HH-60 on airborne alert beyond our edge that comes in only when an aircraft of ours goes
   down: to the crash, its two pararescuemen out to the crew, and the crew out in it.

   WHAT DECIDES IT is nobody's script: the plan the planner reads off the ground from what we believe (sof-plan.js); the
   hour against his night; four helicopters over a sleeping town and what the garrison makes of them (Life's air-raid alarm,
   then evidence of a landing); the household's answers to the call-out (choose.js); his nerve; the dog in his yard; who
   sees whom in the dark; and how quickly the garrison up the hill turns out and comes down the road.

   THE MEASURES: the man taken (alive, where, and whether we took the right man, as we believed it and as it was); the book
   (taken, burned, not found); the time on target; our killed and wounded; aircraft lost; townspeople harmed; theirs; when
   and why the garrison stood to; when its fire first fell and on what; when the battalion's reserve arrived and where; his
   night as it was. The battle ends when everyone of ours is out (or dead or taken), or at the operation's clock, or by
   first light (the aircraft are gone a quarter of an hour after civil twilight).

   Figures are EST unless a source is named. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim;
const PM=S.pristanMissions;if(!PM||!PM.register)return;
function hash(...a       ){let h=2166136261;for(const v of a){h^=(v|0)+0x9e3779b9;h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;}return(h>>>0)/4294967296;}
const band=(b     ,...a       )=>b[0]+hash(...a)*(b[1]-b[0]);
/* a time of night on a clock that starts at noon, so that 23:30 comes before 01:00 */
const night=(s     )=>((s-43200)%86400+86400)%86400;
const pad=(n     )=>String(n).padStart(2,'0');
const hhmm=(s     )=>{s=((Math.round(s)%86400)+86400)%86400;return pad(Math.floor(s/3600))+':'+pad(Math.floor(s/60)%60);};

const BK={
 /* the battery's programme at dawn (the mission's setting, st.programme, in hours), the standing order's time at the
    command post before it, his own reckoning of the walk up to it, and how long before he leaves he is up (s) */
 programme:5.5,before:2.5*3600,walk:12*60,rise:25*60,
 /* a forewarned night: the warning reaches the battalion in the evening, and its duty officer rings his battery commanders
    then (s after midnight); the exchange rings again a minute later if nobody answers (life.js lifePhone) */
 warned:23.5*3600,again:60,
 /* his pace in the street, for where he is at the mission's hour if it falls in his walk (m/s: a man walking briskly) */
 pace:1.3,
 /* the book in hand (s): his own safe opened in the dark; into the kitchen stove (its door, the book torn open and in); to
    ash (a bound book of a hundred pages on a banked fire chars, catches and is gone in a minute or two); our breacher on
    his safe (a bar on a domestic safe's door); one of ours taking it up where it lies */
 open:[10,20],set:[10,20],burn:[70,130],pry:[45,90],grab:4,
 /* what he believes, and what he does about it (mode-river.js riverOfficer's own figures): men this near are at his door;
    this far off, the back may be tried; carried out when he believes them more than this many times himself and the back
    clear, burned at this many; a helicopter's load as a soldier reckons it; one of ours hovering, on the ground or this
    low (m) within this of his house (m) has come here; the call-out's loudspeaker is at his door (m); he looks again this
    often (s), and takes a moment to take it in (s: the first, and as much again for a man with no composure at all;
    longer still in the first minutes after he woke, life.js's inertia) */
 near:26,far:45,carry:1.6,burnAt:2.2,load:12,over:160,low:45,door:10,look:2.5,takeIn:[1.5,6],
 /* the book found on a man as a cue to who he is (sof-plan.js identify's way: the odds by its likelihood: an officer's own
    firing book is on him and seldom on anybody else) */
 cue:{hit:.95,false:.05},
 /* the photograph our side has of him: a source's, a few years old (sof-plan.js ident reads its quality) */
 photo:.75,
 /* our aircraft: they start beyond our edge, this far west of it (m), the alert HH-60 further out; the 160th's pilots */
 out:1100,alertOut:1600,skill:.85,
 /* the DAPs' orbit over the house when the planner has not given one (m radius, m high) */
 orbit:{r:300,h:90},
 /* Delta's post when the planner reads none (opFor): the planner's own reach (m), rings and points this far apart (m),
    cover a tree this near or something solid this near (m), a man lying with his eyes this high (m), the planner's weight
    on the eyes and noses on it, and a man lying as the eyes reckon him */
 op:{reach:[120,420],ring:10,gap:6,tree:4,solid:2.5,eye:1.1,craft:.85,prone:{profile:.55,z:.4,leaf:true,grove:true,key:'prone'}},
 /* the rescue: how long the HH-60 waits at the crash for the crew before it goes with what it has (s); a man this near its
    door is helped in (m) */
 csarWait:900,csarReach:5.5,
 /* a raid is gone by this long after civil twilight (s): the aircraft do not fly into the day */
 dawn:900
};
PM.book=BK;

/* The force by trade: each element's roles as pristanMan takes them (mode-pristan.js), the medic's trade, and who holds the
   blocks. The assault: a team of six (its leader, the breacher, four, one of them the medic) and the interpreter; Rangers
   and the line a squad (its leader and two teams of four with their automatic rifles) and the interpreter, and a team of
   four with the medic. A block: a Ranger rifle squad with a platoon's two M240s and an 84 mm (DESIGN 8.1: 8-10 a block). */
const TEAM=['RIFLE','BREACHER','RIFLE','RIFLE','MEDIC','RIFLE'];
const FORCE     ={
 delta:{assault:TEAM.concat('INTERP'),support:['RIFLE','BREACHER','RIFLE','MG','MEDIC','RIFLE'],recce:['SNIPER','MARKSMAN'],blocks:'ranger',medic:'pj'},
 seal:{assault:TEAM.concat('INTERP'),support:['RIFLE','BREACHER','RIFLE','MG','MEDIC','RIFLE'],blocks:'ranger',medic:'pj'},
 ranger:{assault:['RIFLE','BREACHER','RIFLE','MG','RIFLE','RIFLE','RIFLE','MG','RIFLE','INTERP'],support:['RIFLE','RIFLE','MG','RIFLE','MEDIC'],blocks:'ranger',medic:null},
 infantry:{assault:['RIFLE','BREACHER','RIFLE','MG','RIFLE','RIFLE','RIFLE','MG','RIFLE','INTERP'],support:['RIFLE','RIFLE','MG','RIFLE','MEDIC'],blocks:'infantry',medic:null}
};
const BLOCK=['RIFLE','GUN','RIFLE','AT','RIFLE','GUN','RIFLE','RIFLE','RIFLE'];
const SOFT=new Set(['delta','seal','pj','cct','swcc']);
const forceOf=(tr     )=>FORCE[tr]||(SOFT.has(tr)?FORCE.seal:{...FORCE.infantry,blocks:tr});

const flying=(h     )=>!!h&&h.state!=='DOWN'&&h.state!=='GONE'&&h.state!=='FALLING'&&h.state!=='WAITING';
const inB=(B     ,p     ,m     )=>!!B&&!!p&&Math.abs(p.x-B.x)<B.w/2+(m||0)&&Math.abs(p.y-B.y)<B.d/2+(m||0);
const roomOf=(b     ,use     )=>(b&&b.rooms||[]).find((r     )=>r.use===use)||null;
const unitOf=(sim     ,p     )=>p&&p.u!=null?sim.unitById(p.u):null;
const able=(u     )=>!!u&&u.alive&&!u.dead&&!u.incapacitated&&!u.pw&&!u.surrendered;
const nameOf=(sim     ,u     )=>{const p=u&&sim.ensurePerson?sim.ensurePerson(u):null;return p&&p.name?p.name:'a man';};
const elOf=(M     ,u     )=>{const P0=M.plan;return P0&&u?Object.values     (P0.el).find(E=>E.men.includes(u.id))||null:null;};
/* out of it: aboard one of ours that has left (or is leaving the map, or has lifted him to the hold beyond our edge, out of
   the fight, where it goes home from at the operation's end), or walked off it; not aboard one shot down since */
const away=(h     )=>!!h&&(h.state==='GONE'||flying(h)&&(h.sofAway!=null||h.then==='out'&&(h.state==='LIFTING'||h.state==='ENROUTE')));
const gotOut=(u     )=>!!u&&(!!u.extractedOff||!!u.aboardHost&&u.aboardHost.state==='GONE');
function say(sim     ,text     ,kind      ){sim.pristanEvent(kind||'book',text);}
function tell(sim     ,src     ,what     ,kind      ){if(sim.sofTell)sim.sofTell(src,what,0,kind||'book');}
/* life.js's sleep inertia: a man's deliberation in the minutes after he woke (r9 §6) */
function inertia(sim     ,u     ){
 const S0=u&&u.lifeState,I=S.lifeModel&&S.lifeModel.sleep&&S.lifeModel.sleep.inertia;if(!S0||S0.woke==null||!I)return 1;
 const t=sim.time-S0.woke;for(const [s,k] of I)if(t<s)return k;return 1;
}

/* ---- his night ------------------------------------------------------------------------------------------------------ */

/* Where his duties put him at the mission's hour (s after midnight), worked out from the programme and the calls: the
   state, and the battle times of what is still to come (his clock, his leaving, the battalion's call). */
function nightOf(st     ,start     ){
 const prog=(st.programme!=null?+st.programme:BK.programme)*3600;
 const due=prog-BK.before,leave=due-BK.walk,wake=leave-BK.rise;
 const at=night(start),fw=st.readiness==='forewarned';
 const T={programme:prog,due,leave,wake,warned:fw?BK.warned:null};
 const to=(s     )=>night(s)-at;            // the battle time of a time of night
 if(fw&&at>=night(BK.warned)+BK.walk*1.5)return{T,state:'CP',why:'the battalion rang him at '+hhmm(BK.warned)+': he has been at his guns since'};
 const callAt=fw&&at<night(BK.warned)?to(BK.warned):null;
 if(at<night(wake))return{T,state:'ASLEEP',wakeAt:to(wake),leaveAt:to(leave),callAt,why:'asleep at home, his clock set for '+hhmm(wake)};
 if(at<night(leave))return{T,state:'RISING',leaveAt:to(leave),callAt,why:'up for the programme, the book at hand; he leaves at '+hhmm(leave)};
 return{T,state:'WALKING',since:at-night(leave),callAt,why:'on his way up to the bastion since '+hhmm(leave)};
}
/* Up by his own clock: to his study, the safe opened and the book into his map case. */
function rise(sim     ,J     ,why     ){
 const C=J.cmd,p=C.p;
 const u=sim.lifeSend(p,J.safePt,why||'up for the programme',null);
 if(!u)return null;
 C.state='RISING';C.upAt=Math.round(sim.time);C.log.push({t:C.upAt,what:'up: '+(why||'his clock')});
 return u;
}
/* Where he makes for at the bastion: the command post's door from outside it, or, once it has been opened to him, the
   table inside. */
const cpGoal=(J     )=>J.cpIn?J.cpPt:J.cpDoor?J.cpDoor.out:J.cpPt;
/* Away to the bastion, the book in his map case. */
function leave(sim     ,J     ,why     ,pace     ){
 const C=J.cmd,p=C.p,B=J.book;
 const u=sim.lifeSend(p,cpGoal(J),why,pace||'walk');if(!u)return null;
 if(B.state==='SAFE'||B.state==='HELD'){B.state='HELD';B.holder=u.id;}
 C.state='WALKING';C.leftAt=Math.round(sim.time);p.b=-1;
 C.log.push({t:C.leftAt,what:'leaves for the bastion: '+why});
 say(sim,p.name+' leaves his house for the battery\'s command post'+(B.holder===u.id?', the book in his map case':'')+' ('+why+').');
 return u;
}
/* At his command post: his battery's man now (the duty crew's squad, so that on the alarm he holds the battery with it), and
   the book on the table. (p.b is where he is now: Life lights the building he is in, and the planner's call-out reads the
   people of the house, which he is no longer.) */
function atCp(sim     ,J     ,u     ){
 const C=J.cmd,p=C.p,B=J.book;
 C.state='CP';C.cpAt=Math.round(sim.time);p.b=J.cpB;
 if(u){u.path=[];u.goal=null;u.squad='BATTERY';p.squad='BATTERY';if(u.lifeState)u.lifeState.duty='battery';u.intent='The battery commander, at his command post';
  if(sim.refreshCommandStructure)sim.refreshCommandStructure();}
 if(B.state==='HELD'||B.state==='CARRIED'){B.state='CP';B.holder=null;B.x=J.cpPt.x;B.y=J.cpPt.y;}
 C.log.push({t:C.cpAt,what:'at the command post'});
 say(sim,p.name+' is at the battery\'s command post'+(B.state==='CP'?'; the book is on its table':'')+'.');
}
/* His night as his duties have it, each half second: his clock, the battalion's call, his walk; the duty officer's fetch on
   the alarm (life.js takes every officer it fetches to the headquarters; a battery commander goes to his guns, and he goes
   so, by his safe for the book). */
function nightStep(sim     ,J     ){
 const C=J.cmd,p=C.p,now=sim.time;if(!p)return;
 const u=unitOf(sim,p);
 if(u&&(u.dead||u.pw||u.surrendered||u.incapacitated)){
  if(C.down==null){C.down=Math.round(now);C.state=u.dead?'DEAD':u.pw||u.surrendered?'TAKEN':'DOWN';C.log.push({t:C.down,what:C.state.toLowerCase()});}
  return;
 }
 if(C.act)return;
 /* the battalion's call on a forewarned night: the exchange rings his house until he answers */
 if(C.callAt!=null&&now>=C.callAt&&(C.state==='ASLEEP'||C.state==='UP')){
  if(sim.lifePhone(p,'the battalion: to your guns')){C.callAt=null;C.called=Math.round(now);C.state='CALLED';C.log.push({t:C.called,what:'the battalion rings: to his guns'});}
  else C.callAt=now+BK.again;
 }
 const awake=!!u&&u.alive&&!(u.lifeState&&(u.lifeState.sleep||u.lifeState.parked));
 /* a man fighting for his life is Life's (the section's drill): his duties wait */
 if(awake&&u.lifeState&&u.lifeState.duty==='fight')return;
 switch(C.state){
  case 'ASLEEP':
   if(awake){C.state='UP';C.log.push({t:Math.round(now),what:'woken: '+(p.why||'something')});}
   else if(C.wakeAt!=null&&now>=C.wakeAt)rise(sim,J,'up for the programme: his clock');
   break;
  case 'UP':case 'CALLED':{
   if(!awake||(u.lifeState||{}).duty==='dress')break;
   /* fetched on the alarm (life.js fetchOfficer walks him to the headquarters), or the battalion's call: to his battery */
   const hq=sim.life&&sim.life.hq&&sim.life.hq.at,S0=u.lifeState||{};
   const fetched=S0.duty==='sent'&&!!hq&&!!u.goal&&Math.hypot(u.goal.x-hq.x,u.goal.y-hq.y)<15;
   if(fetched||C.state==='CALLED'){
    if(!C.go)C.go={why:fetched?'the alarm: to his guns':'the battalion\'s call',pace:fetched?'run':'walk'};
    if(J.book.state==='SAFE'&&inB(J.houseB,u,.5)){
     if(!C.toSafe){C.toSafe=true;sim.lifeSend(p,J.safePt,'the book from the safe',C.go.pace);}
     else if(dist(u,J.safePt)<1.5){if(C.safeAt==null)C.safeAt=now;
      if(now-C.safeAt>=band(BK.open,J.seed,p.id,41)){J.book.state='HELD';J.book.holder=u.id;C.toSafe=false;leave(sim,J,C.go.why,C.go.pace);}}
    }else leave(sim,J,C.go.why,C.go.pace);
    break;
   }
   /* woken early by something nobody has told him of: his own routine when his hour comes */
   if(C.knew==null&&C.wakeAt!=null&&now>=C.wakeAt)rise(sim,J,'up for the programme');
   break;}
  case 'RISING':
   if(!awake)break;
   if(J.book.state==='SAFE'&&dist(u,J.safePt)<1.5){J.book.state='HELD';J.book.holder=u.id;C.log.push({t:Math.round(now),what:'the book out of the safe'});}
   if(C.leaveAt!=null&&now>=C.leaveAt&&C.knew==null)leave(sim,J,'the programme at '+hhmm(C.T.programme),'walk');
   break;
  case 'WALKING':case 'FLED':{
   if(!awake)break;
   if(inB(J.cpBld,u,-.3)||dist(u,J.cpPt)<3){atCp(sim,J,u);break;}
   const fled=C.state==='FLED',why=fled?'with the book to his battery':'on to the battery';
   /* at the command post's door, shut and locked at night: the duty officer inside opens it to him (the latch's sound) */
   if(!J.cpIn&&J.cpDoor&&dist(u,J.cpDoor.out)<2.5){
    const rec=sim.leafOn?sim.leafOn(J.cpDoor.d):null,L=sim.life,bo=L&&L.batteryOfficer&&L.batteryOfficer.u!=null?sim.unitById(L.batteryOfficer.u):null;
    if(rec&&sim.openLeaf){rec.locked=false;sim.openLeaf(rec,'open',bo?bo.id:null);if(sim.leafNoise)sim.leafNoise(rec,'open',bo||null);}
    J.cpIn=Math.round(now);C.log.push({t:J.cpIn,what:'let in at the command post\'s door'});
    sim.lifeSend(p,J.cpPt,why,fled?'run':'walk');C.routeAt=now;break;
   }
   /* stopped short with no way on: asked again now and then */
   if(!u.path.length&&now-(C.routeAt||0)>6){C.routeAt=now;sim.lifeSend(p,cpGoal(J),why,fled?'run':'walk');}
   break;}
 }
}

/* ---- the book: what he believes, and what he does with it ------------------------------------------------------------- */

/* What he knows of us now, from what has reached him: men of ours he sees or half sees; the loudspeaker at his door saying
   the house is surrounded; one of our helicopters hanging low over his street; a door broken in, shots or rounds close by
   (Life's own record of what last reached him). Returns {near, n, at, surrounded} or null. */
function threat(sim     ,M     ,J     ,u     ){
 const now=sim.time,b=J.houseB,inside=inB(b,u,.5);let near=Infinity,n=0,at=null,surrounded=false;
 const mark=(d     ,p     ,k     )=>{if(d<near){near=d;at={x:p.x,y:p.y};}n=Math.max(n,k);};
 let seen=0;
 for(const id of u.seen||[]){const v=sim.unitById(id);if(v&&v.team===0&&v.alive){seen++;mark(dist(u,v),v,0);}}
 if(seen)n=Math.max(n,seen);
 for(const k in u.spotted||{}){if(!(u.spotted[k]>=.3))continue;const v=sim.unitById(+k);if(v&&v.team===0&&v.alive)mark(dist(u,v),v,1);}
 const Rn=M.plan&&M.plan.run,K=Rn&&Rn.callout;
 if(inside&&K&&K.calls>0&&M.plan.objective.b===J.house){surrounded=true;mark(BK.door,M.plan.breach?M.plan.breach.door:b,BK.load);}
 for(const h of sim.rotors||[]){
  if(h.team!==0||!flying(h))continue;
  const d=Math.hypot(h.x-b.x,h.y-b.y);
  if(d<BK.over&&(h.state==='HOVER'||h.state==='LANDED'||h.state==='BOARDING'||h.state==='UNLOADING'||h.h<BK.low))mark(inside?d:dist(u,h),h,BK.load);
 }
 const last=u.lifeState&&u.lifeState.last;
 if(last&&now-last.t<30&&last.x!=null&&/^(breach|shots|fire|enemy|impact|down)$/.test(last.kind)){const d=Math.hypot(last.x-u.x,last.y-u.y);if(d<80)mark(d,last,2);}
 if(!at)return null;
 return{near,n,at,surrounded,inside};
}
/* HOLD, BURN or CARRY, as the post's officer chooses about his codes (mode-river.js riverOfficer): at his door, burned; more
   of them than he could hope to slip past, the back clear and them still off, carried out; too many to hold, burned;
   nothing coming for it, held; between, by the man (a disciplined officer burns a secret document rather than chance it).
   Out of his house there is no stove: he runs on with it to his battery, or, with them on him, he is caught with it. */
function choose(sim     ,J     ,u     ,T     ){
 const own=1,p=J.cmd.p,tr=(p.person&&p.person.traits)||{},H=J.houseB;
 if(!T.inside)return T.near<BK.near?{choice:'HOLD',why:'they are on him: no time to do anything with it'}:{choice:'CARRY',why:'away up to his battery with it, at a run'};
 const back=!T.surrounded&&!(u.seen||[]).some((id     )=>{const v=sim.unitById(id);return v&&v.team===0&&v.alive&&(v.x-H.x)*(T.at.x-H.x)+(v.y-H.y)*(T.at.y-H.y)<0;});
 if(T.near<BK.near)return{choice:'BURN',why:'they are at his door'};
 if(T.n>own*BK.carry&&back&&T.near>BK.far)return{choice:'CARRY',why:'more of them than he can hold off, the back still clear: the book goes out with him'};
 if(T.n>own*BK.burnAt)return{choice:'BURN',why:'too many of them to hold, and no way out with it'};
 if(own>=T.n)return{choice:'HOLD',why:'nothing he can see is coming for it'};
 return(tr.discipline??.5)>=.5?{choice:'BURN',why:'it could go either way, and a secret document is burned rather than chanced'}:{choice:'HOLD',why:'it could go either way, and he waits to see'};
}
/* Each half second: the book where it is; his choice while he is free, awake and has it within reach; what he set going. */
function bookStep(sim     ,M     ,J     ){
 const C=J.cmd,B=J.book,p=C.p,now=sim.time;
 if(B.state==='BURNING'&&now-B.burnAt>=B.burnFor){B.state='ASH';B.ashAt=Math.round(now);say(sim,'The book is ash in the stove.');}
 if(B.state==='HELD'||B.state==='CARRIED'){const h=sim.unitById(B.holder);if(h){B.x=h.x;B.y=h.y;}}
 if(B.state==='TAKEN')carried(sim,M,J);
 const u=unitOf(sim,p);
 if(!u||!able(u)||u.lifeState&&(u.lifeState.sleep||u.lifeState.parked))return;
 if(C.act){act(sim,J,u);return;}
 const has=(B.state==='HELD'||B.state==='CARRIED')&&B.holder===u.id,inSafe=B.state==='SAFE'&&inB(J.houseB,u,.5);
 if(!has&&!inSafe)return;
 if(now<(C.nextLook||0))return;C.nextLook=now+BK.look;
 const T=threat(sim,M,J,u);
 if(!T){if(C.knew!=null&&now-C.knew>120)C.knew=null;return;}
 if(C.knew==null){C.knew=now;C.log.push({t:Math.round(now),what:'he knows they are here ('+(T.surrounded?'the loudspeaker':Math.round(T.near)+' m')+')'});}
 const comp=(p.person&&p.person.traits&&p.person.traits.composure)??.5;
 if(now-C.knew<(BK.takeIn[0]+(1-comp)*BK.takeIn[1])*inertia(sim,u))return;
 /* (fighting for his life, he does nothing with it: Life's drill has him) */
 if(u.lifeState&&u.lifeState.duty==='fight')return;
 const c=choose(sim,J,u,T);
 if(c.choice===C.choice)return;
 C.choice=c.choice;C.choiceAt=Math.round(now);C.choiceWhy=c.why;
 C.log.push({t:C.choiceAt,what:c.choice+': '+c.why});
 say(sim,p.name+': '+c.choice+' the book: '+c.why+'.');
 if(c.choice==='HOLD')return;
 C.act={kind:c.choice,stage:B.state==='SAFE'?'safe':c.choice==='BURN'?'stove':'out',since:now,sentTo:null,reach:null,resume:null,routeAt:0};
 act(sim,J,u);
}
/* What he set going: to the safe, to the stove, out of the back. Whatever else he was told meanwhile (the call-out's
   "come out" answered, a run for it) he does once this is done. */
function act(sim     ,J     ,u     ){
 const C=J.cmd,A=C.act,B=J.book,p=C.p,now=sim.time;
 if(u.lifeState&&u.lifeState.duty==='fight'){C.act=null;C.log.push({t:Math.round(now),what:'fighting: the book left as it is'});return;}
 const spot=A.stage==='safe'?J.safePt:A.stage==='stove'?J.stovePt:null;
 if(spot){
  /* somebody else sent him (the call-out answered): kept, for after */
  if(A.sentTo&&u.goal&&Math.hypot(u.goal.x-A.sentTo.x,u.goal.y-A.sentTo.y)>2&&u.lifeState&&u.lifeState.duty==='sent'){
   A.resume={to:{x:u.goal.x,y:u.goal.y},why:u.intent||'out',pace:u.paceOrder||'walk'};A.sentTo=null;}
  if(!A.sentTo){sim.lifeSend(p,spot,A.stage==='safe'?'to the safe for the book':'to the stove with the book','run');A.sentTo=sim.standable?sim.standable(spot):spot;A.reach=null;A.routeAt=now;}
  if(dist(u,spot)<1.4){
   u.path=[];if(A.reach==null)A.reach=now;
   const need=band(A.stage==='safe'?BK.open:BK.set,J.seed,p.id,A.stage==='safe'?43:47);
   u.intent=A.stage==='safe'?'Opening his safe':'Putting the book in the stove';
   if(now-A.reach<need)return;
   if(A.stage==='safe'){B.state='HELD';B.holder=u.id;C.log.push({t:Math.round(now),what:'the book out of the safe'});A.stage=A.kind==='BURN'?'stove':'out';A.sentTo=null;A.reach=null;return;}
   B.state='BURNING';B.burnAt=Math.round(now);B.burnFor=Math.round(band(BK.burn,J.seed,p.id,53));B.holder=null;B.x=J.stovePt.x;B.y=J.stovePt.y;
   C.log.push({t:B.burnAt,what:'the book in the stove, burning'});say(sim,p.name+' puts the book in the kitchen stove; it is burning.');
   C.act=null;
   if(A.resume)sim.lifeSend(p,A.resume.to,A.resume.why,A.resume.pace);
   return;
  }
  /* no way to it from where he is (a door between): asked again after a while */
  if(!u.path.length&&now-A.routeAt>4)A.sentTo=null;
  return;
 }
 /* out with it: where he was running, or up to his battery */
 B.state='CARRIED';B.holder=u.id;C.act=null;
 if(A.resume)sim.lifeSend(p,A.resume.to,A.resume.why,'run');else sim.lifeSend(p,cpGoal(J),'with the book to his battery','run');
 C.state='FLED';C.fledAt=Math.round(now);p.b=-1;
 C.log.push({t:C.fledAt,what:'away with the book'});say(sim,p.name+' runs for his battery with the book.');
}
/* In our hands: carried by the man who has it, handed to the nearest of his element if he falls, and out with him. */
function carried(sim     ,M     ,J     ){
 const B=J.book,h=sim.unitById(B.holder);
 if(h&&(gotOut(h)||h.aboardHost&&away(h.aboardHost))){B.state='OUT';B.outAt=Math.round(sim.time);say(sim,'The book is out with '+nameOf(sim,h)+'.');return;}
 if(h&&h.aboardHost){B.x=h.aboardHost.x;B.y=h.aboardHost.y;return;}
 if(h&&able(h)){B.x=h.x;B.y=h.y;return;}
 const E     =h?elOf(M,h):null,from=h||B;
 const v=sim.units.filter((w     )=>w.team===0&&able(w)&&!w.aboardHost&&(!E||E.men.includes(w.id))&&dist(w,from)<5).sort((a     ,c     )=>dist(a,from)-dist(c,from))[0];
 if(v){B.holder=v.id;B.x=v.x;B.y=v.y;return;}
 B.state='DROPPED';B.x=from.x;B.y=from.y;B.holder=null;B.droppedAt=Math.round(sim.time);
 say(sim,'The book is down where '+(h?nameOf(sim,h):'its carrier')+' fell.');
}
function take(sim     ,M     ,J     ,v     ,how     ){
 const B=J.book;if(!v)return;
 B.state='TAKEN';B.holder=v.id;B.takenAt=Math.round(sim.time);B.how=how;B.x=v.x;B.y=v.y;
 const E     =elOf(M,v);
 tell(sim,E?E.name:'the assault','the book: '+how);
 say(sim,'The book is ours: '+how+'.');
}
/* Our search: the book on him once he is searched in our hands, or dead and searched (sof-plan.js identify keeps who has
   been searched); in the stove while it burns, pulled out; the safe in his study opened by the breacher once the search
   reaches his room (sof-plan.js secure: halfway through it), the search held while he works; the book lying anywhere,
   taken by whoever of ours is on it with nobody of theirs on him (mode-river.js's case). */
function searchStep(sim     ,M     ,J     ){
 const B=J.book,plan=M.plan,Rn=plan&&plan.run,now=sim.time;if(!Rn)return;
 if(B.state==='HELD'||B.state==='CARRIED'){
  const h=sim.unitById(B.holder),Cc=h&&(h.sofCaptive||h.sofDead);
  if(Cc&&Cc.searched){
   const E=plan.el[Cc.el],men=E?E.men.map((id     )=>sim.unitById(id)).filter((w     )=>able(w)&&!w.aboardHost):[];
   const esc=Cc.lead!=null?sim.unitById(Cc.lead):null,v=able(esc)?esc:men.sort((a     ,c     )=>dist(a,h)-dist(c,h))[0]||null;
   if(v){take(sim,M,J,v,'on '+(h.dead?'his body':'him')+', in his map case');
    /* the book on a man is a cue to who he is, as his photograph and his papers are (sof-plan.js cue) */
    const K=BK.cue;Cc.odds*=K.hit/K.false;Cc.belief=Cc.odds/(1+Cc.odds);Cc.cues.push({kind:'the book on him',yes:true,after:Math.round(Cc.belief*100)/100});}
  }
 }
 if(B.state==='BURNING'){
  const v=sim.units.find((w     )=>w.team===0&&able(w)&&!w.aboardHost&&dist(w,J.stovePt)<1.8);
  if(v){const share=clamp((now-B.burnAt)/B.burnFor,0,1);B.burnt=Math.round(share*100)/100;take(sim,M,J,v,'pulled out of the kitchen stove, '+Math.round(share*100)+'% of it burned');}
 }
 if(B.state==='ASH'&&J.ashSeen==null){const v=sim.units.find((w     )=>w.team===0&&able(w)&&dist(w,J.stovePt)<2);
  if(v){J.ashSeen=Math.round(now);const E     =elOf(M,v);tell(sim,E?E.name:'the assault','the kitchen stove: the ash of a book, still warm');}}
 /* the safe: the assault searching his house, the search at his room */
 const E     =Object.values     (plan.el).find(x=>(x.role==='assault'||x.role==='support')&&x.phase==='SECURE'&&x.housed&&plan.objective.b===J.house);
 if(!J.safe&&E)J.safe={el:E.key,at:Math.round(now),by:null,need:Math.round(band(BK.pry,J.seed,59)),work:null,done:null};
 const F=J.safe;
 if(F&&F.done==null){
  const El=plan.el[F.el];
  if(El&&El.phase==='EXFIL'){F.done='left';const v0=F.by!=null?sim.unitById(F.by):null;if(v0)v0.manual=false;tell(sim,El.name,'out: the safe in his study left shut');}
  else if(El&&El.phase==='SECURE'){
   let v=F.by!=null?sim.unitById(F.by):null;
   if(!able(v)||v.aboardHost){const men=El.men.map((id     )=>sim.unitById(id)).filter((w     )=>able(w)&&!w.aboardHost&&w.treating==null&&w.dragging==null&&!w.sofCaptive);
    const near=(w     )=>dist(w,J.safePt);
    v=men.filter((w     )=>w.breach&&(w.breach.charge||w.breach.ram||w.breach.shotgun)).sort((a     ,c     )=>near(a)-near(c))[0]||men.sort((a     ,c     )=>near(a)-near(c))[0]||null;
    F.by=v?v.id:null;F.work=null;}
   if(v){
    /* (walked there by hand: his section's search would keep him at its slot) */
    if(dist(v,J.safePt)>1.4){if(now>=(J.sent[v.id]||0)){J.sent[v.id]=now+3;v.manual=true;v.goal={...J.safePt};v.path=sim.pathTo(v,J.safePt);v.intent='The safe in his study';}}
    else{v.path=[];v.manual=true;if(F.work==null)F.work=now;v.intent='Opening the safe in his study';}
    /* the search held while he works: the leader does not call it done with the safe still shut */
    const left=F.work==null?F.need+10:F.need-(now-F.work);
    El.searchFor=Math.max(El.searchFor||0,now-El.since+left+3);
    if(F.work!=null&&now-F.work>=F.need){
     F.done=Math.round(now);v.manual=false;
     if(B.state==='SAFE')take(sim,M,J,v,'from the safe in his study');
     else{F.empty=true;tell(sim,El.name,'the safe in his study: open, and empty');}
    }
   }
  }
 }
 if(B.state==='CP'||B.state==='DROPPED'){
  const at=B.state==='CP'?J.cpPt:B,v=sim.units.filter((w     )=>w.team===0&&able(w)&&!w.aboardHost&&dist(w,at)<1.8).sort((a     ,c     )=>dist(a,at)-dist(c,at))[0];
  if(v&&!(v.seen||[]).some((id     )=>{const e=sim.unitById(id);return e&&e.team===1&&e.alive&&!e.civilian&&dist(e,v)<10;})){
   if(B.grabBy!==v.id){B.grabBy=v.id;B.grabAt=now;}
   if(now-B.grabAt>=BK.grab)take(sim,M,J,v,B.state==='CP'?'off the command post\'s table':'where it fell');
  }else B.grabBy=null;
 }
}

/* ---- the air: the DAPs over the house, the rescue ----------------------------------------------------------------------- */

/* The armed aircraft go in with the lifts and orbit the house, weapons tight under the controllers (sof-plan.js startRun
   makes them tight and gives them their orbit; an aircraft still waiting beyond our edge it does not set flying). */
function daps(sim     ,M     ,J     ){
 if(J.dapsUp!=null)return;J.dapsUp=Math.round(sim.time);
 const at=M.plan.objective.at;
 for(const id of J.daps){const g=sim.rotorById(id);if(!g||g.state!=='WAITING')continue;
  const orbit=g.orbit||{x:at.x,y:at.y,r:BK.orbit.r,h:BK.orbit.h,dir:1,speed:38};
  sim.rotorFly(g,[{x:4,y:clamp(at.y+(g.y-J.y0),60,sim.map.h-60)}],'orbit',{orbit,task:'orbit'});}
}
/* The HH-60: launched by the planner when an aircraft of ours goes down (sof-plan.js aircraftDown), its two pararescuemen
   aboard as it goes; at the crash they go to the crew, the crew come to its door (the wounded dragged there: their aid post
   is its door, medical.js), and it lifts out with them, or with what it has after a quarter of an hour. Over the water it
   holds over the wreck and hoists them (rotors.ts rotorHoist). */
function rescue(sim     ,M     ,J     ){
 const h=sim.rotorById(J.csar);if(!h)return;
 const R=J.rescue,now=sim.time;
 if(R.state==='ALERT'){
  if(!h.csarFor)return;
  R.state='INBOUND';R.for=h.csarFor;R.at=Math.round(now);
  for(let i=0;i<2;i++){
   const u=sim.pristanMan('pj','MEDIC',h.callsign+' PJ',{x:6,y:6},700+i,{lead:i===0,name:h.callsign+'\'s pararescuemen'});
   if(sim.coldWater)sim.sofKit(u,{immersion:'drysuit',lpu:'vest'});
   sim.rotorBoard(h,u);R.pjs.push(u.id);J.extra.push(u.id);
  }
  if(sim.refreshCommandStructure)sim.refreshCommandStructure();
  say(sim,h.callsign+' launches for '+((sim.rotorById(R.for)||{}).callsign||'the crash')+' with its two pararescuemen.');
  return;
 }
 if(R.state==='DONE'||!flying(h))return;
 const crew=sim.units.filter((u     )=>u.team===0&&u.rotorCrewOf===R.for&&!u.dead&&!u.pw&&!u.extractedOff);
 const pjs=R.pjs.map((id     )=>sim.unitById(id)).filter((u     )=>u&&!u.dead&&!u.pw);
 if(R.state==='INBOUND'){
  if(h.state==='HOLDING'&&h.task==='csar'&&sim.rotorHoist){
   const wet=crew.filter((u     )=>u.swimmer&&!u.aboardHost&&dist(u,h)<80).map((u     )=>u.id);
   if(wet.length&&sim.rotorHoist(h,wet,{})){R.state='HOIST';R.workAt=Math.round(now);say(sim,h.callsign+' holds over the wreck and hoists the crew.');}
   else if(!wet.length&&now-R.at>120)R.state='LIFT';
   return;
  }
  if((h.state==='LANDED'||h.state==='BOARDING')&&!h.men.some((id     )=>R.pjs.includes(id))){R.state='WORK';R.workAt=Math.round(now);say(sim,h.callsign+' is down by the crash; its pararescuemen go out to the crew.');}
  return;
 }
 if(R.state==='HOIST'&&(!h.hoist||h.hoist.phase==='DONE'))R.state='LIFT';
 if(R.state==='WORK'){
  const door=sim.standable(sim.rotorDoorPoint?sim.rotorDoorPoint(h,[1,3.3,0]):sim.rotorToWorld?sim.rotorToWorld(h,[1,3.3,0]):{x:h.x,y:h.y});
  for(const u of crew.concat(pjs))if(!u.aboardHost)u.aidPostOverride={x:door.x,y:door.y};
  /* (each walked by hand, as Life walks its own: the crew's section would hold them at its slots, the company's task for a
     squad the plan does not know being to hold where it is, sof-plan.js) */
  const go=(u     ,to     ,why     )=>{if(now<(J.sent[u.id]||0))return;J.sent[u.id]=now+3;u.manual=true;u.goal={x:to.x,y:to.y};u.path=sim.pathTo(u,to);u.paceOrder='run';u.intent=why;};
  /* the crew on their feet to the door; the pararescuemen to the nearest of them who cannot walk, and back with him (their
     drag takes a man to his aid post, here the door: medical.js), treating what bleeds on the way (medical.js's care) */
  for(const u of crew)if(!u.aboardHost&&able(u)&&u.draggedBy==null&&dist(u,door)>BK.csarReach)go(u,door,'To '+h.callsign);
  for(const u of pjs){if(u.aboardHost||!able(u)||u.treating!=null||u.dragging!=null)continue;
   const c=crew.filter((v     )=>!v.aboardHost&&!able(v)&&!v.dead&&v.draggedBy==null&&dist(v,door)>BK.csarReach).sort((a     ,b     )=>dist(a,u)-dist(b,u))[0];
   if(!c){if(dist(u,door)>BK.csarReach)go(u,door,'Back to '+h.callsign);continue;}
   if(dist(u,c)<2&&sim.beginDrag)sim.beginDrag(u,c);else go(u,c,'To '+nameOf(sim,c)+' at the crash');}
  /* in at the door: on his feet, or brought to it with a man by him */
  for(const u of crew){if(u.aboardHost||dist(u,door)>BK.csarReach||!h.seats.some((s     )=>s==null))continue;
   if(able(u)||sim.units.some((m     )=>m.team===0&&able(m)&&dist(m,u)<2.5)){if(sim.rotorBoardAtDoor)sim.rotorBoardAtDoor(h,u,{go:false});else{if(u.draggedBy!=null){const d=sim.unitById(u.draggedBy);if(d)d.dragging=null;u.draggedBy=null;}sim.rotorBoard(h,u);}}}
  const left=crew.filter((u     )=>!u.aboardHost);
  if(!left.length||now-R.workAt>BK.csarWait){
   /* (Every man aboard: the pararescuemen in at the door before it goes, from where they are: those within 40 m) */
   let coming=0;
   for(const u of pjs)if(!u.aboardHost&&dist(u,h)<40){if(sim.rotorBoardAtDoor){const r=sim.rotorBoardAtDoor(h,u);if(r==='going'||r==='waiting'||r==='climbing')coming++;}else sim.rotorBoard(h,u);}
   if(coming&&now-R.workAt<=BK.csarWait+30)return;
   R.state='LIFT';R.left=left.length;
  }
 }
 if(R.state==='LIFT'){
  const e=M.plan.edge;
  sim.rotorLift(h,[{x:(h.x+e.x)/2,y:(h.y+e.y)/2},{x:e.x,y:e.y},{x:e.x-400,y:e.y}],'out',{task:'out'});
  R.state='DONE';R.out=Math.round(now);R.aboard=h.men.length;
  say(sim,h.callsign+' lifts out with '+h.men.length+' aboard'+(R.left?', '+R.left+' of the crew not brought in':'')+'.');
  tell(sim,h.callsign,'lifting with '+h.men.length+' aboard','air');
 }
}

/* ---- the observation post --------------------------------------------------------------------------------------------- */

/* Delta's post on the house when the planner reads none (sof-plan.js opRead looks for its doors from points 14 m apart on
   rings 30 m apart, with cover a tree within 4 m or something solid within 2 m: in the upper town its doors open into a
   yard behind a board fence, and the cover is fences and sheds a few metres off the points it tries; reported). Read the
   same way, by the planner's own tools, a little finer, and with the yard's gate as a way out of the house: a man leaving
   it goes through the gate. Its score is the planner's: what it sees, less the eyes and the noses on it. */
function opFor(sim     ,plan     ,b     ){
 const T=S.sofPlanTools,R=plan.R,F=BK.op,DM=CinderDMath;if(!T||!T.lineClear||!T.seenBy)return null;
 const tg=[];
 for(const d of b.doors||[])if(d.exterior)tg.push({x:d.x,y:d.y,w:1});
 for(const g of (b.yard&&b.yard.gates)||[])tg.push({x:g.x+(g.side==='s'?0:g.side==='n'?0:g.side==='e'?1:-1),y:g.y+(g.side==='s'?1:g.side==='n'?-1:0),w:1});
 if(plan.breach)tg.push({x:plan.breach.stage.x,y:plan.breach.stage.y,w:.5});
 const inAny=(p     )=>sim.buildings.some((B     )=>inB(B,p,1)),gz=(p     )=>sim.heightAt(p.x,p.y);
 let best=null;
 for(let r=F.reach[0];r<=F.reach[1];r+=F.ring){
  const n=Math.max(24,Math.round(r*2*Math.PI/F.gap));
  for(let k=0;k<n;k++){
   const a=k/n*2*Math.PI,p={x:b.x+DM.cos(a)*r,y:b.y+DM.sin(a)*r};
   if(p.x<8||p.y<8||p.x>sim.map.w-8||p.y>sim.map.h-8||inAny(p)||sim.waterDepth&&sim.waterDepth(p.x,p.y)>0||sim.blocked(p.x,p.y,.4))continue;
   let cover=false;
   for(const t of sim.trees||[])if(!t.felled&&Math.hypot(t.x-p.x,t.y-p.y)<F.tree){cover=true;break;}
   for(let j=0;j<8&&!cover;j++)if(sim.blocked(p.x+DM.cos(j*Math.PI/4)*F.solid,p.y+DM.sin(j*Math.PI/4)*F.solid,.3))cover=true;
   if(!cover)continue;
   const eye={x:p.x,y:p.y,z:gz(p)+F.eye};let view=0;
   for(const t of tg)if(T.lineClear(sim,eye,{x:t.x,y:t.y,z:gz(t)+1.4},null))view+=t.w*(1-Math.hypot(p.x-t.x,p.y-t.y)/(F.reach[1]*2));
   if(view<=0)continue;
   let seen=0;for(const e of T.seenBy(sim,R,p,F.prone))seen+=e.weight;
   const dog=T.nose?T.nose(sim,R.D,p):0,score=view*10-F.craft*(seen*25+dog*15);
   if(!best||score>best.score)best={x:Math.round(p.x),y:Math.round(p.y),score:Math.round(score*10)/10,view:Math.round(view*10)/10,seen:Math.round(seen*10)/10,dog,r:Math.round(r),mine:true};
  }
 }
 return best;
}
/* ---- the measures as they happen ------------------------------------------------------------------------------------- */

/* Time on target: from the first of the raid on the ground by the house to the last of it off the ground. */
function marks(sim     ,J     ){
 const now=sim.time;
 if(J.onGround==null){if(J.carried.some((id     )=>{const u=sim.unitById(id);return u&&!u.dead&&!u.aboardHost&&!u.onRope&&dist(u,J.houseB)<400;}))J.onGround=Math.round(now);}
 else if(J.offGround==null){if(!J.raid.some((id     )=>{const u=sim.unitById(id);return u&&!u.dead&&!u.pw&&(u.alive||u.incapacitated)&&!u.aboardHost&&!u.extractedOff;}))J.offGround=Math.round(now);}
 const L=sim.life;
 if(L&&L.alarm&&J.alarmAt==null){J.alarmAt=Math.round(L.alarm.t);J.cmd.atAlarm=J.cmd.state;}
}
/* our men's fates as the core reads them, and out once aboard an aircraft that has lifted them away, as the man and the book
   are (the core waits for the aircraft to leave the map: one at the hold, waiting for the last men on the ground, kept every
   man in it 'in', and at the operation's end the verdict counted them lost) */
const fates=(sim     ,ids     )=>{const f     ={in:0,out:0,dead:0,taken:0};for(const id of ids){const u=sim.unitById(id);if(!u)continue;const k=sim.pristanFate(u);f[k==='in'&&u.aboardHost&&away(u.aboardHost)?'out':k]++;}return f;};
/* ours: the raid, the rescue's men, and the crew of any aircraft of ours that has come down (rotors.ts makes them men) */
function teamOf(sim     ,J     ){
 const ids=J.raid.concat(J.extra),air=new Set(J.air);
 for(const u of sim.units)if(u.team===0&&u.rotorCrewOf!=null&&air.has(u.rotorCrewOf)&&!ids.includes(u.id))ids.push(u.id);
 return ids;
}
/* The man we came for, as it was: whether we have him, whether he is out; and the man we believe him to be. */
function manOf(sim     ,M     ,J     ){
 const u=unitOf(sim,J.cmd.p),plan=M.plan,Rn=plan&&plan.run||{};
 const ours=!!u&&!!u.sofCaptive,held=Rn.captive!=null?sim.unitById(Rn.captive):null;
 const isOut=(v     )=>!!v&&!v.dead&&(gotOut(v)||!!v.aboardHost&&away(v.aboardHost));
 return{u,ours,dead:!!u&&!!u.dead,out:ours&&isOut(u),held,heldRight:!!held&&held===u,heldOut:isOut(held),
  belief:held&&held.sofCaptive?Math.round(held.sofCaptive.belief*100)/100:null,killed:Rn.killed||null,captives:sim.sof?sim.sof.captives.length:0};
}

/* ---- the mission ---------------------------------------------------------------------------------------------------- */

PM.register('book',{
 title:'The book',kind:'Raid',weight:'heavy',trade:'delta',trades:['delta','seal','ranger','infantry'],hour:2+40/60,limit:2700,dawn:BK.dawn,
 line:'The battery on the bastion fires its programme at dawn. Take its commander alive from his house in the upper town, and his book of the registered crossings with him.',

 /* Our force by trade, the aircraft, and his night. Returns the mission's record (M.job). */
 setup(sim     ,M     ){
  const P0=sim.pristanPlace,B0=P0.buildings,tr=M.trade,F=forceOf(tr),st=M.st;
  const houseB=sim.buildings[B0.commanderHouse],cpBld=sim.buildings[B0.batteryPost];
  const study=roomOf(houseB,'study'),kitchen=roomOf(houseB,'kitchen'),cmdRoom=roomOf(cpBld,'command');
  const pt=(r     ,fx     ,fy     ,b     )=>r?{x:r.x0+(r.x1-r.x0)*fx,y:r.y0+(r.y1-r.y0)*fy}:{x:b.x,y:b.y};
  /* the command post's door to the outside, and a pace out from it */
  const cd=(cpBld.doors||[]).find((d     )=>d.exterior)||null,cl=cd?Math.hypot(cd.x-cpBld.x,cd.y-cpBld.y)||1:1;
  const J     ={house:houseB.id,houseB,cpB:cpBld.id,cpBld,y0:houseB.y,seed:M.seed,
   /* the safe against his study's outer wall; the stove in the kitchen's corner; the command post's table and its door */
   safePt:pt(study,.5,.82,houseB),stovePt:pt(kitchen,.2,.2,houseB),cpPt:pt(cmdRoom,.5,.5,cpBld),
   cpDoor:cd?{d:cd,x:cd.x,y:cd.y,out:sim.standable({x:cd.x+(cd.x-cpBld.x)/cl*1.4,y:cd.y+(cd.y-cpBld.y)/cl*1.4})}:null,cpIn:null,
   elements:[],raid:[],extra:[],carried:[],lifts:[],daps:[],csar:null,air:[],second:null,recce:null,sent:{},
   cmd:null,book:null,safe:null,ashSeen:null,rescue:{state:'ALERT',pjs:[]},onGround:null,offGround:null,alarmAt:null,outAt:null,dapsUp:null};
  /* the force: made where it does not matter (each is aboard its aircraft before the first step, sof-plan.js sofLoad), the
     reconnaissance pair put in its post once the plan has read where that is (loaded) */
  const at={x:6,y:6};let k=0;
  const el=(key     ,role     ,name     ,trade     ,roles     )=>{const men=roles.map((r     ,i     )=>sim.pristanMan(trade,r,key,at,100+(k++),{lead:i===0,name}));
   J.elements.push({key,role,name,men:men.map((u     )=>u.id)});J.raid.push(...men.map((u     )=>u.id));return men;};
  el('ASSAULT','assault','the assault',tr,F.assault);
  el('SUPPORT','support',SOFT.has(tr)?'the second team':'the support team',tr,F.support);
  if(F.recce)el('RECCE','recce','the reconnaissance pair',tr,F.recce);
  el('CONTROL','control','the controller','cct',['RIFLE']);
  if(F.medic)el('MEDIC','medic','the pararescueman',F.medic,['MEDIC']);
  el('BLOCK 1','block','the first block',F.blocks,BLOCK);el('BLOCK 2','block','the second block',F.blocks,BLOCK);
  /* the second controller goes with the first block */
  const c2=sim.pristanMan('cct','RIFLE','BLOCK 1',at,100+(k++),{name:'the first block'});
  J.elements.find((e     )=>e.key==='BLOCK 1') .men.push(c2.id);J.raid.push(c2.id);J.second=c2.id;
  /* the aircraft, waiting beyond our edge (west, the front's side of the river): four lifts, two DAPs, the alert HH-60 */
  const y0=houseB.y;
  for(let i=0;i<4;i++)J.lifts.push(sim.rotorMake('h60',0,{x:-BK.out-i*70,y:clamp(y0+(i-1.5)*90,40,sim.map.h-40),h:60,angle:0,speed:0,state:'WAITING',callsign:'SUPER 6'+(i+1),skill:BK.skill}).id);
  for(let i=0;i<2;i++)J.daps.push(sim.rotorMake('dap',0,{x:-BK.out-320,y:clamp(y0+(i?140:-140),40,sim.map.h-40),h:70,angle:0,speed:0,state:'WAITING',callsign:'BLACKJACK 2'+(i+1),skill:BK.skill}).id);
  J.csar=sim.rotorMake('h60',0,{x:-BK.alertOut,y:y0,h:80,angle:0,speed:0,state:'WAITING',callsign:'JOLLY 11',skill:BK.skill}).id;
  J.air=J.lifts.concat(J.daps,[J.csar       ]);
  /* the man: Life's own, with his night worked out from his duties */
  const p=sim.lifePerson?sim.lifePerson('batteryCommander'):null;
  const N=nightOf(st,M.start);
  J.cmd={p,T:N.T,state:p?N.state:'NONE',why:N.why,wakeAt:N.wakeAt??null,leaveAt:N.leaveAt??null,callAt:N.callAt??null,act:null,choice:null,knew:null,log:[],atStart:p?N.state:'NONE',name:p?p.name:null};
  J.book={state:'SAFE',x:J.safePt.x,y:J.safePt.y,holder:null};
  if(p){
   if(N.state==='RISING'){const u=rise(sim,J,'up for the programme');
    if(u){const s=sim.standable(J.safePt);u.x=s.x;u.y=s.y;u.path=[];J.book .state='HELD';J.book .holder=u.id;}}
   else if(N.state==='WALKING'||N.state==='CP'){
    const u=sim.lifeSend(p,cpGoal(J),N.state==='CP'?'at his guns':'to the battery for the programme','walk');
    if(u){J.book .state='HELD';J.book .holder=u.id;p.b=-1;J.cmd .leftAt=-Math.round(N.since||0);
     /* where his walk has got him by the hour, along his own way up; there already, inside (let in long since) */
     let go=N.state==='CP'?Infinity:(N.since||0)*BK.pace,x=u.x,y=u.y,way=0;
     while(u.path.length&&go>0){const q=u.path[0],d=Math.hypot(q.x-x,q.y-y);if(go<d){x+=(q.x-x)*go/d;y+=(q.y-y)*go/d;way+=go;go=0;break;}go-=d;way+=d;x=q.x;y=q.y;u.path.shift();}
     if(go>0){const s=sim.standable(J.cpPt);u.x=s.x;u.y=s.y;J.cpIn=0;atCp(sim,J,u);
      if(N.state!=='CP')J.cmd .why='at the command post since about '+hhmm(N.T.leave+way/BK.pace)+' (he left his house at '+hhmm(N.T.leave)+')';}
     else{const s=sim.standable({x,y});u.x=s.x;u.y=s.y;u.path=sim.pathTo(u,cpGoal(J));J.cmd .state='WALKING';}
     if(CinderSim.menMoved)CinderSim.menMoved();}
   }
  }
  return J;
 },

 /* What we believe of him and of the place, with its age: his house, and his habit of walking home from the battery at
    23:00 and sleeping there (a source's word, a few days old); the command post on the bastion, where the battery's duty
    crew keeps its watch (old knowledge, as the billets are): a garrison, not a second house. */
 believed(sim     ,M     ,B     ){
  const J=M.job,cp=J.cpBld;
  B.billets.push({b:J.cpB,label:'the battery\'s command post',age:Math.round(band(PM.belief.billetAge,M.seed,361))});
  B.target={key:'batteryCommander',name:J.cmd.name||'the battery commander',house:J.house,habit:'walks home from the battery at 23:00 and sleeps there',
   age:Math.round(band([2*86400,6*86400],M.seed,362)),at:{x:Math.round(J.houseB.x),y:Math.round(J.houseB.y)},cp:{x:Math.round(cp.x),y:Math.round(cp.y)}};
  return B;
 },

 /* The planner's spec: take him, by air, out from a zone; where else he may be is his battery. */
 plan(sim     ,M     ){
  const J=M.job,b=J.houseB;
  return{team:0,trade:M.trade,objective:{kind:'capture',b:J.house,at:{x:Math.round(b.x),y:Math.round(b.y)},label:'the battery commander\'s house',
    target:{key:'batteryCommander',name:J.cmd.name||'the battery commander',photo:BK.photo}},
   assets:{aircraft:J.lifts.concat(J.daps),craft:[],csar:[J.csar]},elements:J.elements,
   places:[{label:'the battery\'s command post',b:J.cpB,x:Math.round(J.cpBld.x),y:Math.round(J.cpBld.y)}],
   H:sim.time,edge:{x:0,y:Math.round(b.y)},insertion:'air'};
 },
 /* The reconnaissance pair has been in its post since dusk: put there, low, its way in long since walked. The second
    controller's set, and his fire on what comes at the blocks. */
 loaded(sim     ,M     ,plan     ){
  const J=M.job;
  for(const E of Object.values     (plan.el))if(E.carrier&&E.carrier.kind==='air')J.carried.push(...E.men);
  if(plan.el.RECCE&&!plan.op){plan.op=opFor(sim,plan,J.houseB);
   if(plan.op)plan.says.push({k:'act',text:'Delta\'s reconnaissance pair has been in an observation post '+plan.op.r+' m from the house since dusk, in cover, seeing its yard\'s gate and its doors'+
    (plan.op.seen>0?' (an eye on it: '+plan.op.seen+')':', in ground no believed eye looks onto')+'; what it sees reaches the plan with its age.'});}
  const R=plan.el.RECCE,O=plan.op;
  if(R&&O){
   const face=Math.atan2(J.houseB.y-O.y,J.houseB.x-O.x);
   R.men.forEach((id     ,i     )=>{const u=sim.unitById(id);if(!u)return;const s=sim.standable({x:O.x+(i?1.4:0)*Math.cos(face+Math.PI/2),y:O.y+(i?1.4:0)*Math.sin(face+Math.PI/2)});
    u.x=s.x;u.y=s.y;u.path=[];u.goal=null;u.angle=face;u.facing=face;u.posture='prone';u.stanceOrder='prone';});
   R.way=null;R.wayRead=null;J.recce={x:O.x,y:O.y,r:O.r,seen:O.seen};
   if(CinderSim.menMoved)CinderSim.menMoved();
  }
  const c2=sim.unitById(J.second);
  if(c2&&sim.jtacTake)sim.jtacTake(c2,plan.dap.length?{auto:{protect:plan.blocks.map((b     )=>({x:b.x,y:b.y})),reach:400,every:4}}:null);
 },

 step(sim     ,M     ){
  const J=M.job;if(!M.plan||!M.plan.run)return;
  daps(sim,M,J);
  nightStep(sim,J);
  bookStep(sim,M,J);
  searchStep(sim,M,J);
  rescue(sim,M,J);
  marks(sim,J);
 },

 end(sim     ,M     ,atLimit     ){
  const J=M.job,now=sim.time;
  const ids=teamOf(sim,J),f=fates(sim,ids),gone=f.in===0;
  if(gone&&J.outAt==null)J.outAt=Math.round(now);
  if(!gone&&!atLimit)return null;
  const m=manOf(sim,M,J),B=J.book,clock=(t     )=>sim.pristanClock(t);
  const bookOut=B.state==='OUT',lost=f.dead+f.taken+(atLimit?f.in:0),n=ids.length,name=J.cmd.name||'the battery commander';
  const down=J.air.map((id     )=>sim.rotorById(id)).filter((h     )=>h&&(h.state==='DOWN'||h.downAt!=null)).length;
  const man=m.out?name+' taken alive and out':m.heldOut?'the wrong man taken out (we believed him '+Math.round((m.belief||0)*100)+'% '+name+')':
   m.dead?name+' killed':m.ours?name+' in our hands but not out':name+' not taken'+(J.cmd.state==='CP'?': he was at his battery':J.cmd.state==='FLED'?': he got away':'');
  const book=bookOut?'the book with us'+(B.burnt?' ('+Math.round(B.burnt*100)+'% burned)':''):B.state==='ASH'||B.state==='BURNING'?'the book burned':B.state==='CP'?'the book at the battery':
   B.state==='CARRIED'?'the book carried off':B.state==='TAKEN'?'the book in our hands but not out':'the book not found';
  const res=m.out&&bookOut?'VICTORY':m.out||bookOut?'DRAW':'DEFEAT';
  let why=man+'; '+book+'; '+(n-lost)+' of '+n+' of ours out'+(lost?', '+lost+' lost':'')+(down?'; '+down+' aircraft down':'');
  if(atLimit&&!gone)why+='; the operation\'s clock ran out at '+clock(now);
  return{res,why};
 },

 tally(sim     ,M     ){
  const J=M.job,plan=M.plan,Rn=plan&&plan.run||{},clock=(t     )=>t==null||typeof t!=='number'?t??null:sim.pristanClock(t),L=sim.life;
  const lt=L&&sim.lifeTally?sim.lifeTally():null,m=manOf(sim,M,J),C=J.cmd,B=J.book;
  const ids=teamOf(sim,J),hurt=ids.filter((id     )=>{const u=sim.unitById(id);return u&&!u.dead&&(u.incapacitated||u.wounds&&u.wounds.length);}).length;
  const fires=lt?lt.fires.filter((f     )=>f.kind!=='illumination'):[],Rv=L&&L.battalion&&L.battalion.reserve;
  const air=J.air.map((id     )=>sim.rotorById(id)).filter(Boolean);
  return{
   man:{name:C.name||null,taken:m.ours,alive:!!m.u&&!m.dead,out:m.out,dead:m.dead,where:m.u&&m.u.sofCaptive?m.u.sofCaptive.how:null,
    held:m.held?{right:m.heldRight,belief:m.belief,cues:m.held.sofCaptive?m.held.sofCaptive.cues.map((c     )=>c.kind+(c.yes?' yes':' no')):null,out:m.heldOut}:null,
    killed:m.killed,captives:m.captives},
   book:{state:B.state,how:B.how||null,taken:clock(B.takenAt),burnt:B.burnt||null,burning:clock(B.burnAt),ash:clock(B.ashAt),out:clock(B.outAt),
    safe:J.safe?{opened:typeof J.safe.done==='number'?clock(J.safe.done):null,empty:!!J.safe.empty,left:J.safe.done==='left'}:null,ashSeen:clock(J.ashSeen)},
   night:{atStart:C.atStart,why:C.why,state:C.state,choice:C.choice,choiceWhy:C.choiceWhy||null,atAlarm:C.atAlarm||null,programme:C.T?hhmm(C.T.programme):null,due:C.T?hhmm(C.T.due):null,
    log:C.log.map((e     )=>({at:clock(e.t),what:e.what}))},
   onTarget:{down:clock(J.onGround),off:clock(J.offGround),secs:J.onGround!=null?Math.round((J.offGround??sim.time)-J.onGround):null},
   ours:{men:ids.length,...fates(sim,ids),hurt},
   aircraft:{lost:air.filter((h     )=>h.state==='DOWN'||h.downAt!=null).map((h     )=>h.callsign),csar:J.rescue.state!=='ALERT'?{launched:clock(J.rescue.at),out:clock(J.rescue.out),aboard:J.rescue.aboard||0}:null},
   civilians:lt?lt.harm.civilians:null,
   theirs:{dead:sim.units.filter((u     )=>u.team===1&&!u.civilian&&u.dead).length,taken:sim.units.filter((u     )=>u.team===1&&!u.civilian&&u.pw).length},
   garrison:lt&&lt.alarm.at!=null?{at:clock(lt.alarm.at),why:lt.alarm.why,company:lt.turnout.company}:null,
   fire:fires.length?{first:clock(fires[0].t),on:fires[0].name||fires[0].kind,called:fires.length}:null,
   reserve:lt&&lt.help.reserve?{asked:clock(lt.help.reserve.asked),arrived:clock(lt.help.reserve.arrived),where:Rv&&Rv.drop?{x:Math.round(Rv.drop.x),y:Math.round(Rv.drop.y)}:null}:null,
   op:Rn.opSaw?Rn.opSaw.slice(0,12):null,
   plan:plan?{insertion:plan.insertion,breach:plan.breach?plan.breach.door.label:null,lifts:plan.lifts.map((Lf     )=>Lf.callsign+' '+Lf.mode+' '+Lf.r+' m'),exfil:plan.exfil&&plan.exfil.key,phase:plan.phase,doneAt:clock(Rn.doneAt)}:null
  };
 },
 /* The measures in words, for the panel's debrief (pristan-ui.js reads def.panel). */
 panel(sim     ,M     ,Tl     ){
  const X=Tl.measures;if(!X)return null;
  const out=[],mn=X.man,B=X.book,N=X.night,O=X.ours;
  out.push(['The man',(mn.name||'the battery commander')+': '+(mn.out?'taken alive and out':mn.dead?'killed':mn.taken?'in our hands':'not taken')+(mn.where?' ('+mn.where+')':'')+
   (mn.held&&!mn.held.right?'; the man we took was not him (we believed him '+Math.round((mn.held.belief||0)*100)+'%)':mn.held?'; we believed him '+Math.round((mn.held.belief||0)*100)+'% ('+(mn.held.cues||[]).join(', ')+')':'')]);
  out.push(['The book',B.state==='OUT'?'out with us, '+(B.how||'taken')+(B.burnt?' ('+Math.round(B.burnt*100)+'% burned)':''):B.state==='ASH'||B.state==='BURNING'?'burned in his stove'+(B.burning?' at '+B.burning:''):
   B.state==='CP'?'on the command post\'s table':B.state==='CARRIED'?'carried off by him':B.state==='SAFE'?'still in his safe':B.state==='TAKEN'?'in our hands, not out':'not found']);
  out.push(['His night',(N.why||'')+(N.choice?'; '+N.choice.toLowerCase()+' the book ('+(N.choiceWhy||'')+')':'')]);
  if(X.onTarget&&X.onTarget.secs!=null)out.push(['On target',Math.round(X.onTarget.secs/60)+' min, '+X.onTarget.down+' to '+(X.onTarget.off||'—')]);
  out.push(['Our men',O.men+': '+O.out+' out, '+O.in+' still in it, '+O.dead+' dead'+(O.taken?', '+O.taken+' taken':'')+(O.hurt?', '+O.hurt+' hurt':'')]);
  if(X.aircraft.lost.length)out.push(['Aircraft lost',X.aircraft.lost.join(', ')+(X.aircraft.csar?'; JOLLY 11 launched at '+X.aircraft.csar.launched:'')]);
  if(X.garrison)out.push(['The garrison','stood to at '+X.garrison.at+': '+X.garrison.why]);
  if(X.fire)out.push(['Their fire','the first at '+X.fire.first+' on '+X.fire.on+' ('+X.fire.called+' called)']);
  if(X.reserve)out.push(['The battalion\'s reserve',X.reserve.arrived?'off its lorries at '+X.reserve.arrived:'asked for at '+X.reserve.asked+', not arrived']);
  if(X.civilians)out.push(['Townspeople',(X.civilians.killed||0)+' killed, '+(X.civilians.wounded||0)+' wounded']);
  return out;
 }
});
})();
