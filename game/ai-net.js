/* GENERATED from src/ai-net.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Command 2.2 — the net: who commands whom, and how anything reaches anybody.

   This is the plumbing under the command model. It decides who holds each appointment — section
   leader, fire team leader, platoon commander, company commander — and it carries three kinds of
   traffic between them, each of which takes time and each of which can fail:

     REPORT   a man's own contact, up to his section leader
     SITREP   a section leader's picture and state, up to his platoon commander, and on up to
              the company commander
     ORDER    a task, down from the company commander to a section leader

   Nothing above the man who saw something knows it until a message carrying it has arrived.
   A section whose leader has no link keeps its last order and fights on its own initiative; a
   commander who is not receiving SITREPs plans on what he last heard, which may be wrong.

   The appointments are the ones the old tactical layer made (comms.js, the radio voices and the
   campaign's officers all read them), with one level added on top: the company commander, who is
   the man the whole side's plan comes from. It used to be two or three platoon commanders each
   choosing an objective for himself, which is how a company attacks three things at once. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const setup=P.setup,step=P.step;

const NET     ={
 voice:18,                 // metres within which men simply talk
 /* Section radios. The old figure was 85 m, which is a shout rather than a radio: a personal
    role radio is good for several hundred metres in close country and a section set for some
    kilometres. The map is a few hundred metres across; what should stop traffic is a dead
    leader, a flat battery or a man with no set, not the width of a street. */
 radio:600,
 weather:{STORM:.55,RAIN:.75,SNOWFALL:.85},
 reportEvery:2,            // seconds between one man's contact reports
 sitrepEvery:4,            // seconds between a section leader's SITREPs
 relayEvery:5,             // seconds between a platoon commander's reports to the company
 throughWall:.45,          // fraction of radio range left after each wall the signal passes through
 maxWalls:5,
 reportLife:40,            // seconds a report is kept at section level
 pictureLife:70            // ...and at company level
};
S.netModel=NET;

const alive=(u     )=>!!(u&&u.alive&&!u.zombie&&!u.editorRemoved&&!u.pw);
/* A man riding in a vehicle is still in command and still on the net. */
const present=(u     )=>alive(u)||!!(u&&u.mounted&&u.embarkedUnit&&!u.dead);
P.onNet=function(u     ){return present(u);};
/* Speed 7.3 (S.speedMinds; people.js says what it covers): the net used to read the whole field once for every section,
   twice in its once-a-second traffic. With the switch on the field is read once into sections, in the field's order, and
   each section's men are taken from that. Nothing done for one section changes who is in another or who is on the net
   (appointments, reports and messages only), so each section gets the same men in the same order. Keys that are not
   plain strings, which no field makes, are read the old way. */
const SM=S.speedMinds=S.speedMinds||{on:true};
function bySquad(units     ,keep     ){
 const m=new Map();
 for(const u of units){if(keep&&!keep(u))continue;const k=u.squad;let b=m.get(k);if(!b)m.set(k,b=[]);b.push(u);}
 return m;
}

P.setup=function(){
 setup.call(this);
 this.resetCommandNet();
};
/* The net is built for the men on the field. A mode that builds its own field after this file's
   setup has run — the house, the duel, the compact maps, a campaign fielding its roster — has to
   start it again on the men it kept: otherwise the ids in it point at other men, or at nobody,
   and the first refresh reads that as every commander having fallen at once. That was a
   ten-to-twenty-second "handover" before anybody gave an order, a section led by a man from
   another section, and a campaign's chosen section commander who never took his section. */
P.resetCommandNet=function(){
 this.commandNet={squads:{},platoons:[],company:{},messages:[],history:[],nextAt:0};
 this.refreshCommandStructure();
};

/* ---- appointments -------------------------------------------------------------------------- */

P.refreshCommandStructure=function(){
 const net=this.commandNet;if(!net)return;
 /* Who holds an appointment above his section as things stand. The labels used to be kept by
    anybody who had ever held one: a platoon commander whose platoon was regrouped, or the section
    leader first picked to command the company before the headquarters' own commander took it,
    was still an LT or a CPT on his card for the rest of the battle. */
 const officers=new Set();
 for(const p of net.platoons)if(p.leader!=null)officers.add(p.leader);
 for(const k in net.company){const co=net.company[k];if(co&&co.commander!=null)officers.add(co.commander);}
 const onNet=SM.on===true?bySquad(this.units,present):null;
 for(const squad of this.squads||[]){
  if(squad.destroyed)continue;
  const members=onNet&&typeof squad.key==='string'?(onNet.get(squad.key)||[]).slice():this.units.filter((u     )=>present(u)&&u.squad===squad.key);
  if(!members.length)continue;
  let node=net.squads[squad.key];
  if(!node)node=net.squads[squad.key]={key:squad.key,team:squad.team,leader:null,deputy:null,
   reports:[],order:null,phase:0,phaseAt:this.time,readiness:null};
  const old=node.leader;
  /* ...and he has to be one of them: a man posted to another section by a reorganisation does not
     take this one's orders with him. */
  if(!present(this.unitById(node.leader))||this.unitById(node.leader).squad!==squad.key){
   /* (Stage 2, group-mind.js) A squad of a kind with its own way of choosing asks it: police keep
      rank, a town group follows whom its people follow. Soldiers have no picker and come here. */
   const pick=S.groupMindModel&&S.groupMindModel.on&&S.leaderPicker&&S.squadKind?S.leaderPicker[S.squadKind(squad)]:null;
   const chosen=pick?pick.call(this,squad,members):null;
   if(chosen!=null&&members.some((u     )=>u.id===chosen))node.leader=chosen;
   else{
   /* The senior man takes it: training first, then time in. A campaign section commander is
      marked `isCommander` by campaign-battle.js and keeps the appointment. */
   const ranked=[...members].sort((a,b)=>(b.isCommander?1:0)-(a.isCommander?1:0)||
    (b.person?.training||0)-(a.person?.training||0)||(b.person?.serviceMonths||0)-(a.person?.serviceMonths||0)||a.id-b.id);
   node.leader=ranked[0].id;
   }
  }
  for(const u of members){
   if(!officers.has(u.id)){
    u.commandRole=u.id===node.leader?'Squad leader':'Rifleman';u.rank=u.id===node.leader?'SGT':'PVT';}
   /* A set stays with the man carrying it: a leader who hands over does not hand over his radio,
      and the man who takes the section picks up the one it had. */
   if(u.id===node.leader||u.weapon==='SCOUT')u.radio=true;
   u.radioBattery??=1;
  }
  /* The second fire team's leader. He carries a set as well, which is what lets a section split
     into two halves that can still talk to each other at a distance. */
  if(!present(this.unitById(node.deputy))||node.deputy===node.leader||this.unitById(node.deputy).squad!==squad.key){
   const deputy=members.filter((u     )=>u.id!==node.leader&&u.weapon!=='MEDIC')
    .sort((a     ,b     )=>(b.person?.training||0)-(a.person?.training||0)||a.id-b.id)[0];
   node.deputy=deputy?deputy.id:null;
  }
  const deputy=this.unitById(node.deputy);
  if(deputy&&present(deputy)){deputy.commandRole='Fireteam leader';deputy.rank='CPL';deputy.radio=true;}
  if(old!==null&&old!==node.leader){
   node.order=node.order?{...node.order,received:this.time}:null;
   /* The order survives, the tempo does not: the new man has to find out what it was. */
   node.successionUntil=this.time+4+this.random()*4;
   this.commandEvent(squad.team,'SUCCESSION',(this.unitById(node.leader).person?.name||'Somebody')+' takes command of '+squad.key);
  }
 }
 for(const team of [0,1]){
  const nodes       =Object.values(net.squads).filter((n     )=>n.team===team&&present(this.unitById(n.leader))&&
   !(this.squads.find((s     )=>s.key===n.key)||{}).destroyed);
  for(let i=0;i<nodes.length;i+=3){
   const keys=nodes.slice(i,i+3).map((n     )=>n.key),id=team+':'+Math.floor(i/3);
   let platoon=net.platoons.find((p     )=>p.id===id);
   if(!platoon){platoon={id,team,squads:keys,leader:nodes[i].leader,reports:[],readiness:{},nextOrder:0};net.platoons.push(platoon);}
   platoon.squads=keys;
   if(!present(this.unitById(platoon.leader))||!keys.some(k=>net.squads[k].leader===platoon.leader))
    platoon.leader=nodes[i].leader;
   const officer=this.unitById(platoon.leader);officer.commandRole='Platoon leader';officer.rank='LT';officer.radio=true;
   for(const key of keys)net.squads[key].platoon=id;
  }
  /* The company commander: the senior platoon commander still standing. */
  const platoons=net.platoons.filter((p     )=>p.team===team&&present(this.unitById(p.leader)));
  const co=net.company[team]||(net.company[team]={team,commander:null,reports:[],readiness:{},since:this.time});
  const was=co.commander;
  if(!present(this.unitById(co.commander))&&platoons.length){
   co.commander=platoons.map((p     )=>this.unitById(p.leader)).sort((a     ,b     )=>(b.person?.training||0)-(a.person?.training||0)||a.id-b.id)[0].id;
  }
  const cdr=this.unitById(co.commander);
  if(cdr&&present(cdr)){cdr.commandRole='Company commander';cdr.rank='CPT';cdr.radio=true;}
  if(was!=null&&was!==co.commander&&cdr){
   co.handoverUntil=this.time+10+this.random()*10;
   this.commandEvent(team,'SUCCESSION',(cdr.person?.name||'Somebody')+' has the company');
  }
 }
};
P.commandEvent=function(team     ,type     ,text     ){
 const h=this.commandNet.history;h.push({time:this.time,team,type,text});if(h.length>120)h.shift();
};
P.companyNode=function(team     ){return this.commandNet?.company?.[team]||null;};
P.companyCommander=function(team     ){const co=this.companyNode(team);const u=co&&this.unitById(co.commander);return present(u)?u:null;};
P.sectionLeader=function(key     ){const n=this.commandNet?.squads?.[key];const u=n&&this.unitById(n.leader);return present(u)?u:null;};

/* ---- links ------------------------------------------------------------------------------------ */

P.radioLink=function(from     ,to     ){
 if(!present(from)||!present(to)||from.team!==to.team)return null;
 const d=dist(from,to);
 if(d<NET.voice)return{kind:'voice',delay:.35+d/25};
 if(!from.radio||!to.radio||(from.radioBattery??1)<.1||(to.radioBattery??1)<.1)return null;
 /* The sky wave 7.41 (radio-net.ts, S.radioLinkModel): with the model on, the link is CinderRadio's between the two men's
    sets over the battle's ground (walls and leaves by what they are, the ground by its profile), relays as links too; the
    range below, its weather factor and its share a wall are the rule only with it off. */
 if(this.radioNetOn&&this.radioNetOn())return this.radioNetLink(from,to);
 /* A set that is good for six hundred metres in the open is good for a street's worth through
    brick. Each wall the line passes through takes a share of the range, which is what makes a
    relay worth building in a town and pointless on a steppe. */
 const range=NET.radio*(NET.weather[this.weather]||1)*Math.pow(NET.throughWall,this.wallsBetween(from,to));
 if(d<range)return{kind:'radio',delay:1.1+d/400};
 /* Out of direct range: through a relay if there is one — a headquarters or a built radio. */
 const nodes=[from,to,...this.objects.filter((o     )=>o.team===from.team&&this.relayOnline(o))];
 const queue=[0],seen=new Set([0]);
 for(let n=0;n<queue.length;n++){const i=queue[n];
  for(let j=1;j<nodes.length;j++)if(!seen.has(j)&&dist(nodes[i],nodes[j])<range+(nodes[i].fixture==='radio'?200:0)){
   if(j===1)return{kind:'relay',delay:1.4+n*.3+d/400};seen.add(j);queue.push(j);}}
 return null;
};
/* Solid masonry and steel between two men, counted up to a ceiling. Terrain is not counted: the
   frequencies involved bend over a fold in the ground well enough at these distances. */
P.wallsBetween=function(a     ,b     ){
 if(!this.collisionCandidates)return 0;
 const p={x:a.x,y:a.y,z:1.5},q={x:b.x,y:b.y,z:1.5};
 let n=0;
 for(const o of this.collisionCandidates(p,q)){
  if(o.vehicle||o.fixture||o.material==='wood'||o.material==='sand')continue;
  /* A wall, not a post: something tall and long enough to be the side of a building. */
  if(o.h<2||Math.max(o.w,o.d)<1.5)continue;
  if(CinderSim.segmentBox(p,q,this.worldBox?this.worldBox(o):o)&&++n>=NET.maxWalls)break;
 }
 return n;
};
P.relayOnline=P.relayOnline||function(o     ){return o.hp>0&&(o.fixture==='hq'||o.fixture==='radio');};

/* An order that cannot go over the air goes by runner: a man with a message, at a run, which is
   what a company does when its radios cannot reach through the streets. It used to be dropped —
   and the player's own orders were delivered instantly instead, by nothing at all. Reports and
   SITREPs are not run: a section out of contact is out of contact. Returns the message sent. */
const RUNNER={base:8,speed:2.2};
S.runnerModel=RUNNER;
P.sendCommandMessage=function(from     ,to     ,type     ,payload     ){
 const queue=this.commandNet.messages;if(queue.length>=400)return false;
 const link=this.radioLink(from,to);
 if(!link){
  if(type!=='ORDER'||!present(from)||!present(to)||from.team!==to.team||from===to)return false;
  const m={from:from.id,to:to.id,type,payload,link:'runner',sent:this.time,at:this.time+RUNNER.base+dist(from,to)/RUNNER.speed};
  queue.push(m);return m;
 }
 const m={from:from.id,to:to.id,type,payload,link:link.kind,sent:this.time,at:this.time+link.delay};
 queue.push(m);return m;
};
const post=P.sendCommandMessage;      // (News 7.413) the message by itself, with no call made for it
P.mergeCommandReport=function(list     ,report     ){
 /* (News 7.413) one seen to be down comes off the list */
 if(report.gone){const i=list.findIndex((r     )=>r.id===report.id&&r.time<=report.time);if(i>=0)list.splice(i,1);return;}
 const old=list.findIndex((r     )=>r.id!=null?r.id===report.id:(r.source===report.source&&dist(r,report)<6));
 if(old>=0){if(list[old].time>report.time)return;list.splice(old,1);}
 list.push({...report});if(list.length>48)list.shift();
};

/* ---- News 7.413: what a man tells his leader, and when ---------------------------------------------------------------

   Every man with an enemy fresh in his mind reported him again every two to four seconds, whether anything had changed or
   not. Five men who saw one enemy each reported him, and all of them again when he had walked ten metres. In six battles
   of ninety seconds 7,380 contact reports were asked for and 6,630 refused, nearly all because the net was busy.

   Now he asks himself whether it is news to the man he reports to. He goes by what he knows: what he has told him, and what
   he has heard others tell him, beside him or on a net his own set takes in (toldOf). A call that was dropped, cut off or
   never made has told nobody. What he makes of it is the leader's own rule for two reports of one thing (ai-picture.ts
   pictureView, estimateNear), turned round: if the leader would take this for what he has already, it is not news.

       gate = max(near, spreads s) w + v min(age, growFor)       m

   s being how far off the place may be (the range by his eye, the direction by his ear), v min(age, growFor) how far the
   leader allows a man to have gone since, and w what this man makes of what has been said: all of it if he is well trained,
   and at worst a quarter. It is news when, inside the gate,

     NEW, MOVED   nobody has been reported (he has gone further than the leader would look for him)
     KIND         nobody of so dangerous a kind has: a machine gun where there were riflemen
     SEEN         he had only been heard
     MORE         there are twice as many, and two more at least
     NEARER       he is at half the distance from the leader he was
     STILL        the leader's list is about to lose him (NET.reportLife), and he is still there; or the man telling it no
                  longer trusts that he was heard, which comes w / (1 - w) of that life after he said it
     DOWN         a man reported is down, and he can see it

   A man beside his leader (NET.voice) is seen and heard by him all the time, and what he sees reaches the list as it did;
   only the call is for news, and what a mate has shouted to them both is none (mates-word.ts). Further off nothing reaches
   the leader but what is said, and when it has been said: a report the net would not take used to arrive all the same.
   Firing the leader hears as well as he does is no news from anybody: it is once, from a man it is much nearer to. A crack
   is no place at all (7.310).

   So training shows without a rule for it: a raw man takes a few metres for a new enemy, does not trust that he was heard,
   and says it all again. Mark 'news' (mind-marks.ts): a side without it reports by the clock, as before. */
const NEWS     =S.newsModel={on:true,
 near:8,spreads:3,           // m, and spreads of the place: as pictureView joins two reports
 raw:.25,                    // what the least trained man makes of what has been said (EST)
 more:2,nearer:.5,           // times as many; the share of the distance (EST)
 ears:2,                     // times as far from it as he is, a leader may not have heard it (EST)
 lead:10,                    // s a call on a set takes to be heard, from when he asks (measured 2026-12-22: 9.8 s)
 vehicle:6,                  // m/s a vehicle may have gone since (expectation.ts speed)
 stats:{looks:0,known:0,refused:0,said:{}}};
if(S.mindMark)S.mindMark({key:'news',label:'Reports what is news',edition:'7.413',date:'2026-12-23',model:NEWS,
 what:'A man reports a contact when it is news to the man he reports to, by what he has told him and heard others tell him: a new enemy, one that has moved a good way or come much nearer, a more dangerous kind, many more of them, one about to be forgotten, or one down. The less trained he is the more he repeats himself.'});
const judges=(sim     ,u     )=>NEWS.on===true&&(!sim.mindHas||sim.mindHas(u,'news'));
/* What has been told to each section's leader, by the call that told it. Kept beside the battle, not in it: the calls
   themselves are the record. */
const TOLD=new WeakMap         ();
function toldOf(sim     ,key     ){
 let T=TOLD.get(sim);if(!T)TOLD.set(sim,T={});
 const L=T[key]||(T[key]=[]),old=sim.time-2*NET.reportLife;let w=0;
 for(const e of L)if(e.t>old&&(!e.rec||!S.saidAt||S.saidAt(e.rec)!=null))L[w++]=e;
 L.length=w;return L;
}
/* Does he know it has been said? His own calls he does, those he has yet to make too; another man's from its first words,
   if he was beside him, or his set takes it in. */
function hasHeard(sim     ,u     ,e     ,men     ){
 if(e.by===u.id)return true;
 if(!e.head||e.rec&&!(e.rec.time<=sim.time))return false;      // (of a list he hears the first, and how many)
 if(!e.heard){
  const by=sim.unitById(e.by),aloud=!e.rec||e.rec.kind==='voice';e.heard=[];
  for(const v of men)if(by&&v!==by){
   const h=aloud?dist(v,by)<NET.voice:sim.radioManHears?(sim.radioManHears(e.rec,v)||{}).heard:v.radio===true;
   if(h)e.heard.push(v.id);}
 }
 return e.heard.includes(u.id);
}
const danger=(r     )=>r.vehicle?4:r.kind==='AT'?3:r.kind==='MG'?2:r.kind==='marksman'?1:0;      // (as side-picture.ts tells them apart)
const spreadFrom=(u     ,r     )=>{const d=dist(u,r),V=S.pictureViewModel&&S.pictureViewModel.view;
 return r.source==='sound'?(S.knowEarSpread?S.knowEarSpread(d):4+.13*d):Math.max(V?V.floor:.5,d*(V?V.day:.06));};
const trained=(sim     ,u     )=>NEWS.raw+(1-NEWS.raw)*(sim.skill?clamp((sim.skill(u,'discipline')+sim.skill(u,'composure'))/2,0,1):.5);
/* Told since to be down (a man who gets up again, and is reported, is told of afresh) */
const struck=(has     ,e     )=>has.some((q     )=>q.gone&&q.id===e.id&&q.t>=e.t);
/* Why one of the things he has to report is news to his leader, or null. */
function newsOf(sim     ,u     ,leader     ,r     ,all     ,has     ,w     ,beside     ){
 if(r.source==='sound'&&(beside||r.how==='crack'||dist(leader,r)<NEWS.ears*dist(u,r)))return null;
 const now=sim.time,PM=S.pictureModel,s=spreadFrom(u,r);let last     =null,kind=-1,seen=false,mine=0,theirs=0,own=false;
 for(const e of has){
  if(e.gone||struck(has,e))continue;
  const age=now-e.t,gate=Math.max(NEWS.near,NEWS.spreads*Math.max(s,e.spread))*w+
   (r.vehicle||e.vehicle?NEWS.vehicle:PM?PM.moveRate:.9)*Math.min(age,PM?PM.growFor:15);
  if(e.by===u.id&&e.id!=null&&e.id===r.id)own=true;
  if(dist(e,r)>gate)continue;
  if(!last||e.t>last.t)last=e;
  kind=Math.max(kind,danger(e));seen=seen||e.source!=='sound';
  if(e.by===u.id)mine+=e.n;else theirs=Math.max(theirs,e.n);
 }
 if(!last)return own?'moved':'new';
 if(danger(r)>kind)return'kind';
 if(r.source!=='sound'&&!seen)return'seen';
 if(r.source==='sound')return null;
 if(now-last.t>Math.min(beside?Infinity:NET.reportLife-NEWS.lead,NET.reportLife*w/Math.max(.01,1-w)))return'still';
 if(!r.vehicle){
  const n=all.reduce((k     ,q     )=>k+(q.source!=='sound'&&!q.vehicle&&dist(q,r)<NEWS.near?q.n||1:0),0),told=Math.max(mine,theirs);
  if(n>=NEWS.more*told&&n>=told+2)return'more';
 }
 return dist(leader,r)<NEWS.nearer*last.far?'nearer':null;
}
/* A man reported who is down where he can see him (as ai-picture.ts perceive has it). */
function downOf(sim     ,u     ,has     ){
 for(const e of has){
  if(e.id==null||e.vehicle||e.gone||struck(has,e))continue;
  const v=sim.entity(e.id);if(!v||v.vehicle||!(v.dead||v.incapacitated||v.pw||v.surrendered))continue;
  const g=sim.heightAt?.(u.x,u.y)||0,gv=sim.heightAt?.(v.x,v.y)||0;
  if(dist(u,v)<120&&!sim.ray({x:u.x,y:u.y,z:g+1.4},{x:v.x,y:v.y,z:gv+.35}))
   return{id:e.id,x:v.x,y:v.y,time:sim.time,source:'sight',confidence:.9,kind:e.kind,vehicle:false,by:u.id,team:u.team,gone:true};
 }
 return null;
}
/* One man's turn to report. Returns whether he had anything to say. */
function reportNews(sim     ,u     ,leader     ,key     ,men     ){
 const beside=dist(u,leader)<NET.voice;if(!beside&&!(u.radio&&leader.radio))return false;
 const has=toldOf(sim,key).filter((e     )=>(e.to===leader.id||e.heard&&e.heard.includes(leader.id))&&hasHeard(sim,u,e,men));
 /* what a mate has shouted, or he has himself, and the leader has heard with him */
 const C=beside&&sim.sectionAI&&sim.sectionAI[key]&&sim.sectionAI[key].called;
 if(C)for(const c of C)if((c.by===u.id||c.heard.includes(u.id))&&(c.by===leader.id||c.heard.includes(leader.id)))
  has.push({by:c.by,id:null,x:c.x,y:c.y,t:c.t,kind:'infantry',vehicle:false,source:'sight',n:1,spread:5,far:dist(leader,c)});
 const fresh=u.memory&&sim.time-u.memory.time<=12,down=downOf(sim,u,has);
 if(down){
  /* beside him there is no call to make: the leader sees it with him, and those who shout it shout it (voice-tongue.ts) */
  if(beside){post.call(sim,u,leader,'REPORT',down);toldOf(sim,key).push({...down,to:leader.id,t:sim.time,n:0,spread:1,far:0,rec:null,head:true,heard:null});}
  else if(tell(sim,u,leader,key,down,[down],'down'))return true;
 }
 if(!fresh)return false;
 const all=sim.observationsOf?sim.observationsOf(u):[];if(!all.length){const m=sim.reportFrom(u);if(m)all.push(m);}
 NEWS.stats.looks++;
 const w=trained(sim,u);let why     =null,first     =null;
 for(const r of all){const k=newsOf(sim,u,leader,r,all,has,w,beside);if(k&&(!why||danger(r)>danger(first))){why=k;first=r;}}
 if(first&&tell(sim,u,leader,key,first,all,why))return true;
 if(!first)NEWS.stats.known++;
 if(beside&&all.length){const d={...all[0]};if(all.length>1)d.more=all.slice(1);post.call(sim,u,leader,'REPORT',d);}
 return!!first;
}
/* He tells it: what is news first, with what else he sees. If the net would not have it nobody has been told, and he asks
   again. False if there is no way to him. */
function tell(sim     ,u     ,leader     ,key     ,first     ,all     ,why     ){
 const report={...first,news:why},more=all.filter((r     )=>r!==first);if(more.length)report.more=more;
 report.men=all.reduce((n     ,r     )=>n+(r.source!=='sound'&&!r.vehicle?r.n||1:0),0);
 const m=sim.sendCommandMessage(u,leader,'REPORT',report);if(!m)return false;
 const rec=S.lineOf?S.lineOf(m):undefined;
 if(rec===null){
  NEWS.stats.refused++;
  if(m.link!=='voice'){const q=sim.commandNet.messages,i=q.indexOf(m);if(i>=0)q.splice(i,1);}
  return true;
 }
 NEWS.stats.said[why]=(NEWS.stats.said[why]||0)+1;
 const L=toldOf(sim,key);
 for(const r of all)L.push({by:u.id,to:leader.id,id:r.id??null,x:r.x,y:r.y,t:r.time,kind:r.kind,vehicle:!!r.vehicle,source:r.source,
  n:r===first?Math.max(1,report.men):1,spread:spreadFrom(u,r),far:dist(leader,r),rec:rec||null,head:r===first,heard:null,gone:!!r.gone});
 return true;
}
/* What a man has been sent, taken into what he holds; who is down goes on up with his next message. */
function takeIn(sim     ,node     ,reports     ,life     ){
 for(const r of reports){sim.mergeCommandReport(node.reports,r);if(r.gone)(node.gone||(node.gone=[])).push(r);}
 if(node.gone)node.gone=node.gone.filter((r     ,i     ,a     )=>sim.time-r.time<life&&a.findIndex((q     )=>q.id===r.id)===i);
}
const upward=(node     ,most     )=>node.gone&&node.gone.length?node.reports.slice(-most).concat(node.gone):node.reports.slice(-most);

/* ---- the traffic -------------------------------------------------------------------------------- */

/* `mine` (Speed 7.3, from the net's own pass): every man of the section, on the net or not, in the field's order. */
const woundedOf=(mine     )=>{let n=0;for(const v of mine)if(!v.dead&&v.incapacitated)n++;return n;};
P.readinessOf=function(members     ,key     ,mine     ){
 const n=members.length||1;
 /* Where the section is: where the men who can move are, not its casualties lying where they were hit (a section whose
    two men with broken legs were on the sand was reported on the sand with the rest of it at the wall). */
 const mob=members.filter((u     )=>!u.injury||u.injury.mobility==='walk'),at=mob.length?mob:members,an=at.length||1;
 return{time:this.time,men:members.length,
  pressure:members.reduce((s     ,u     )=>s+(u.suppression||0),0)/n,
  /* Of the men who carry a gun: a man armed with a knife is not short of ammunition (Combined Arms 3.0). */
  ammo:(g=>g.length?g.reduce((s     ,u     )=>s+clamp((u.rounds+(u.reserveRounds||0))/Math.max(1,(this.ensureWeapon(u).magazine||30)*4),0,1),0)/g.length:1)(members.filter((u     )=>!u.noFirearm)),
  fatigue:members.reduce((s     ,u     )=>s+(u.fatigue||0),0)/n,
  wounded:mine&&SM.on===true?woundedOf(mine):this.units.filter((v     )=>v.squad===key&&!v.dead&&v.incapacitated).length,
  x:at.reduce((s     ,u     )=>s+u.x,0)/an,y:at.reduce((s     ,u     )=>s+u.y,0)/an,
  status:this.sectionAI?.[key]?.status||null,
  task:this.sectionAI?.[key]?.task?.id||null,
  /* Reckoning 6.7.2: among the infected, what is coming at the section and what it puts down (withdraw.js's picture), for
     whoever reckons the job (reckon.js). Only with that model on. */
  ...(S.reckonModel&&S.reckonModel.on===true&&this.outbreak&&this.sectionAI?.[key]?.wdPic?{wd:(p=>({N:p.N,A:p.A,D:p.D,rounds:p.rounds,rpd:p.rpd,t:this.time}))(this.sectionAI[key].wdPic)}:{})};
};
P.updateCommandNetwork=function(){
 const net=this.commandNet;this.refreshCommandStructure();
 const ready=net.messages.filter((m     )=>m.at<=this.time);net.messages=net.messages.filter((m     )=>m.at>this.time);
 for(const m of ready){const receiver=this.unitById(m.to),sender=this.unitById(m.from);
  /* A transmission that was going out when the sender was hit still arrives; one whose
     receiver is gone does not. */
  if(!present(receiver))continue;
  if(m.type==='REPORT'){const node=net.squads[receiver.squad],rec=m.payload.news&&S.lineOf?S.lineOf(m):null;
   /* (News 7.413) a call dropped or cut off has told him nothing */
   if(node&&!(rec&&m.link!=='voice'&&S.saidAt&&S.saidAt(rec)==null))takeIn(this,node,[m.payload],NET.reportLife);}
  else if(m.type==='SITREP'){
   const platoon=net.platoons.find((p     )=>p.leader===m.to);
   if(platoon){takeIn(this,platoon,m.payload.reports,NET.reportLife);(platoon.readiness??={})[m.payload.squad]=m.payload.readiness;}
   const co=net.company[receiver.team];
   if(co&&co.commander===m.to){for(const r of m.payload.reports)this.mergeCommandReport(co.reports,r);co.readiness[m.payload.squad]=m.payload.readiness;}
  }
  else if(m.type==='PLTREP'){
   const co=net.company[receiver.team];
   if(co&&co.commander===m.to){for(const r of m.payload.reports)this.mergeCommandReport(co.reports,r);Object.assign(co.readiness,m.payload.readiness);}
  }
  else if(m.type==='ORDER'){const node=net.squads[m.payload.squad||receiver.squad];
   /* A runner overtaken by the radio: an order that arrives after a newer one is out of date. */
   if(node&&node.order&&(node.order.issued??-1)>(m.payload.issued??-1))continue;
   if(node&&node.leader===m.to){node.order={...m.payload,received:this.time};
    this.commandEvent(receiver.team,'ACK',node.key+' acknowledges '+m.payload.intent);}}
 }
 const all=SM.on===true?bySquad(this.units,null):null;
 for(const node of (Object.values(net.squads)       )){
  const leader=this.unitById(node.leader);if(!present(leader))continue;
  const mine=all&&typeof node.key==='string'?all.get(node.key)||[]:null;
  const members=mine?mine.filter(present):this.units.filter((u     )=>present(u)&&u.squad===node.key);
  for(const u of members){
   if(u!==leader&&judges(this,u)){
    /* (News 7.413) he looks whether he has news each second, and gives the net a moment after he has asked for it */
    if(this.time<(u.reportAt||0)||!u.memory&&!toldOf(this,node.key).length)continue;
    if(reportNews(this,u,leader,node.key,members)||dist(u,leader)<NET.voice)u.reportAt=this.time+NET.reportEvery+u.id%3;
    continue;
   }
   if(!u.memory||this.time-u.memory.time>12||this.time<(u.reportAt||0))continue;
   u.reportAt=this.time+NET.reportEvery+u.id%3;
   const report=this.reportFrom(u);
   if(u===leader)this.mergeCommandReport(node.reports,report);else this.sendCommandMessage(u,leader,'REPORT',report);
  }
  node.reports=node.reports.filter((r     )=>this.time-r.time<NET.reportLife);
  /* (Wheels and tracks 7.344) every man the section has, a man riding in a seat with the rest (present, not alive): a
     section carried forward in two Mules reported none, and a contract company read its seven men as losses, 33 % of 21
     past the 28 % of its preservation clause, and broke contact in the minute it got its section moving (seed 23) */
  node.readiness=this.readinessOf(members,node.key,mine);
  const platoon=net.platoons.find((p     )=>p.id===node.platoon),officer=this.unitById(platoon?.leader);
  const co=net.company[node.team],cdr=this.unitById(co?.commander);
  node.link=this.radioLink(leader,cdr||officer)?.kind||(leader===cdr||leader===officer?'self':'lost');
  if(this.time>=(node.sitrepAt||0)){
   node.sitrepAt=this.time+NET.sitrepEvery;
   const payload={squad:node.key,reports:upward(node,16),readiness:node.readiness};
   /* To the platoon commander if there is one and it is not himself; he passes it on. A section
      leader who IS his platoon commander goes straight to the company. */
   if(officer&&officer!==leader&&present(officer))this.sendCommandMessage(leader,officer,'SITREP',payload);
   else if(cdr&&cdr!==leader)this.sendCommandMessage(leader,cdr,'SITREP',payload);
   else if(cdr===leader&&co){for(const r of node.reports)this.mergeCommandReport(co.reports,r);co.readiness[node.key]=node.readiness;}
   if(officer===leader&&platoon){for(const r of node.reports)this.mergeCommandReport(platoon.reports,r);platoon.readiness[node.key]=node.readiness;}
  }
 }
 for(const platoon of net.platoons){
  const officer=this.unitById(platoon.leader);if(!present(officer))continue;
  platoon.reports=platoon.reports.filter((r     )=>this.time-r.time<NET.pictureLife);
  const co=net.company[platoon.team],cdr=this.unitById(co?.commander);
  if(!co||!cdr)continue;
  if(cdr===officer){for(const r of platoon.reports)this.mergeCommandReport(co.reports,r);Object.assign(co.readiness,platoon.readiness);continue;}
  if(this.time<(platoon.relayAt||0))continue;
  platoon.relayAt=this.time+NET.relayEvery;
  this.sendCommandMessage(officer,cdr,'PLTREP',{reports:upward(platoon,24),readiness:{...platoon.readiness}});
 }
 for(const co of (Object.values(net.company)       )){
  const cdr=this.unitById(co.commander);
  if(cdr&&cdr.memory&&this.time-cdr.memory.time<12)this.mergeCommandReport(co.reports,this.reportFrom(cdr));
  co.reports=co.reports.filter((r     )=>this.time-r.time<NET.pictureLife);
 }
};

/* An order from the company commander to a section leader, over the net. Returns whether it went.
   When the commander IS that section's leader it is simply decided. */
P.transmitOrder=function(team     ,key     ,task     ){
 const node=this.commandNet?.squads?.[key];if(!node)return false;
 const leader=this.unitById(node.leader);if(!present(leader))return false;
 const cdr=this.companyCommander(team);
 const payload={squad:key,intent:task.type,task,objective:task.objectiveId??null,
  goal:{x:task.at.x,y:task.at.y},issued:this.time,commander:cdr?cdr.id:null};
 if(!cdr||cdr===leader||task.by==='player'&&!cdr){node.order={...payload,received:this.time};return true;}
 return this.sendCommandMessage(cdr,leader,'ORDER',payload);
};

P.step=function(dt     ){
 if(this.result)return;
 if(this.commandNet&&this.mode!=='sandbox'){
  this.chargeRadios(dt);
  if(this.time>=(this.commandNet.nextAt||0)){this.commandNet.nextAt=this.time+1;this.updateCommandNetwork();}
 }
 step.call(this,dt);
};
/* Every set on a man drains, and charges within 12 m of a working relay of his side (a seam, 6.1 frame). */
P.chargeRadios=function(dt     ){
  /* The places a set can be charged, found once a step: this used to walk every object on the map
     for every man carrying a radio, every step — about a twentieth of the whole simulation's time,
     for a battery that changes by a hair a second. Same test, same answer. Since 6.1 they are read
     from the fixtures registry (fixtures.js): the objects that could be relays at all, in the order
     they were made, each asked the same question. */
  const relays=[];for(const o of (this.fixtureList?this.fixtureList(S.fixtureModel.relayKinds):this.objects))if(this.relayOnline(o))relays.push(o);
  for(const u of this.units)if(alive(u)&&u.radio){
   let supplied=false;
   for(let i=0;i<relays.length;i++){const o=relays[i];if(o.team===u.team&&dist(o,u)<12){supplied=true;break;}}
   u.radioBattery=clamp((u.radioBattery??1)+(supplied?dt/90:-dt/2400),0,1);}
};
})();
