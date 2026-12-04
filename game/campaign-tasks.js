/* GENERATED from src/campaign-tasks.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Theatre 5.0 — the week's work, at the size it is.

   Every battle the campaign fought was the whole company against something about its own size. The week
   had more verbs than that — a patrol of four, a raid of two sections, a detachment's night task — but the
   battles were all one battle: everybody who was fit, against the garrison of the sector in front. A
   company is not used that way. Most of what it does in a week is done by a few of its sections while the
   rest hold the line, and once in a long while the whole battalion goes, or the whole of theirs comes.

   WHO GOES. Every operation that is a battle now has a task force: the sections sent. The staff propose it —
   the freshest assault sections for an outpost, a support and an assault section for an ambush, everybody
   for an attack — and the player can change it, within what the task needs. The estimate is made for the
   men going; the sections that stay hold the line and rest. A company attack can go in with two sections
   held back; an outpost is taken by three.

   NEW WORK, SMALL:
     TAKE THEIR OUTPOST   two to four sections, at first light, onto the post their position keeps forward
                          of itself: a section or two dug in with wire. Taken, their screen is gone — the
                          staff can see the main position for a while, its works are knocked about, and
                          their morale with them. A platoon's fight on two hundred and fifty metres.
     AMBUSH THEIR ROAD    two or three sections across the line by night, into cover beside the track their
                          resupply comes down, and wait. When the party is in the killing ground — or the
                          moment anybody is seen — everything opens at once; then out, before the reaction
                          force they will send arrives. A road ambushed is a road they do not use for a
                          while: their works on that sector stop, and their reinforcement slows.

   NEW WORK, LARGE. When the formation has grown big enough to be the battalion's main effort:
     THE BATTALION ATTACK on the objective, on ground half a kilometre deep: a forward line, a main position
                          behind it and something worth having behind that — the village, their guns —
                          held in depth by a garrison the enemy reinforces from either side, with a reserve
                          that counter-attacks. Taken, the sector is ours and the next is shaken.
     THEIR OFFENSIVE      They do not only defend. When they have the men — and the build-up says when — they
                          mass on one sector of ours, two and three to one, in two waves, and the staff can
                          see it forming for a week or two. Met with everything, it is the biggest fight of
                          the war; not met, it takes the sector and probably the one behind it.

   THE FORMATION GROWS. The company's establishment was raised a section at a time while the beachhead held,
   to half as much again. Hold it long enough, with enough of the front, and brigade attaches a second
   company: the establishment goes on growing — towards a hundred and sixty — and the depot has the men to
   train for it. A hundred and twenty in one battle is a thing that happens late in a war that is going well.

   Gameplay figures chosen to order these operations against each other — what each costs, what each buys —
   not claims about any real force. */
(function(root){
'use strict';
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));

const TASK     ={
 kinds:{
  attack:{sections:[2,32],pick:'all'},
  defend:{sections:[2,32],pick:'all'},
  outpost:{label:'Take their outpost',short:'OUTPOST',sections:[2,4],pick:3,when:'dusk',limit:960,map:[230,270]},
  ambush:{label:'Ambush their road',short:'AMBUSH',sections:[2,3],pick:2,when:'night',limit:900,map:[260,300]},
  push:{label:'The battalion attack',short:'PUSH',sections:[8,32],pick:'all',big:true,limit:2700,map:[540,640]},
  offensive:{label:'Meet their offensive',short:'OFFENSIVE',sections:[5,32],pick:'all',big:true,limit:2400,map:[500,600]}
 },
 /* Their outpost: men, how dug in it is of the sector's works, and what taking it does. */
 outpost:{men:[5,12],works:.6,known:3,fortCut:.1,morale:.02,every:2},
 /* The ambush: their party (sections), a lorry with it, the reaction force and when it comes, where the
    killing ground is along the track, how far off the track the party lies, when it pulls out, and what the
    road loses. */
 ambush:{party:[1,2],lorry:.65,qrf:2,qrfAfter:[110,180],killAt:.52,off:[20,30],withdrawAfter:140,broken:.55,
  cut:{road:.2,weeks:2},every:2},
 /* The battalion attack: their numbers to ours, how they are laid out in depth, where the lines are across
    the ground, and what taking it takes. */
 push:{ratio:[1.25,2],depth:{forward:.38,main:.37,reserve:.25},line:{forward:.52,main:.7,depth:.86},
  majority:.6,hold:75,attackBroken:.55,defenceBroken:.62,needSections:12,needGarrison:24,every:3,
  /* The staff put it on the week's cards when the formation is big enough (needSections) and their estimate of
     what the battalion would meet — the garrison, what comes from either side, the reserve — is no more than
     `offerAt` of ours; their reserve is not on the field at the start but comes up from the rear when it is
     sent for, `reserveAt` seconds in, to counter-attack. */
  offerAt:1.2,reserveAt:[240,420],
  /* The fire plan: a battalion's guns and mortars, twice a company's allocation of missions, laid on the forward
     line's objectives in turn as a battery is ready, and lifting to the next line when our own men are inside
     the danger area of what is falling (seconds between looks at it). */
  fire:{boost:2,every:3,clear:1.1}},
 /* Their offensive: when they have the men, how big, how long it forms, the waves, and when it breaks. */
 /* `free` is how many men they can mass, to ours, before they will; `from` the earliest week; `every` the
    weeks between. Never the railhead: losing it ends the campaign, and that is fought, not rolled. */
 offensive:{free:1.4,ratio:[1.8,2.9],form:[2,3],waves:[.6,.4],second:[320,520],broken:.5,lostAt:.66,every:8,from:10},
 /* The formation's growth, past the company's first raise. */
 growth:{cap:160,share:1.25,weeksAshore:10,sectors:5,draft:1.3}
};

/* ==== the campaign ================================================================================ */

const C=root.CinderCampaign;
if(C){
 C.tasksModel=TASK;
 /* A battalion's worth: the cap the formation can hold, and how many sections a battle can field. */
 C.RULES.manpowerCap=Math.max(C.RULES.manpowerCap,TASK.growth.cap);

 const nameOf=(key     )=>(C.SECTORS.find((s     )=>s.key===key)||{}).name||key;
 const rngFor=(c     ,salt     )=>C.makeRng(((c.seed||1)^salt^Math.imul((c.operation||0)+1,0x9e3779b1))>>>0);

 /* ---- who can go -------------------------------------------------------------------------------- */

 /* Every section that can put a fire team on the ground, with its fit men. */
 C.taskSections=function(c     ){
  if(!C.orbatOf)return[];
  const fit=new Set(C.available(c).map((s     )=>s.id));
  return C.orbatOf(c).sections.filter((s     )=>s.type!=='depot').map((s     )=>({key:s.key,name:s.name,type:s.type,
   men:s.members.filter((id     )=>fit.has(id)).length,cohesion:s.cohesion||0,
   fatigue:(()=>{const m=s.members.map((id     )=>c.roster.find((x     )=>x.id===id)).filter((x     )=>x&&fit.has(x.id));return m.length?m.reduce((a     ,x     )=>a+(x.fatigue||0),0)/m.length:0;})()}))
   .filter((s     )=>s.men>=3);
 };
 /* The staff's choice for a kind of work: who suits it, freshest first. */
 function proposal(kind     ,all     ){
  const K=TASK.kinds[kind]||TASK.kinds.attack;
  if(K.pick==='all')return all.slice();
  const want=({outpost:{assault:3,recce:2,pioneer:1,support:1,antiarmour:0,airborne:2},ambush:{support:3,assault:2,recce:1,pioneer:0,antiarmour:1,airborne:1}}       )[kind]||{};
  const score=(s     )=>(want[s.type]||.5)*2+s.men*.25+s.cohesion-s.fatigue*2;
  const list=all.slice().sort((a     ,b     )=>score(b)-score(a));
  return list.slice(0,Math.min(K.pick,list.length));
 }
 C.taskForce=function(c     ,kind     ){
  const K=TASK.kinds[kind]||TASK.kinds.attack;
  const all=C.taskSections(c);
  const picks=c.taskPicks&&c.taskPicks[kind];
  let chosen=picks?all.filter((s     )=>picks.includes(s.key)):proposal(kind,all);
  if(chosen.length<K.sections[0])chosen=proposal(kind,all).slice(0,Math.max(K.sections[0],chosen.length));
  chosen=chosen.slice(0,K.sections[1]);
  return{kind,sections:chosen,keys:chosen.map((s     )=>s.key),men:chosen.reduce((n     ,s     )=>n+s.men,0),all,
   min:K.sections[0],max:K.sections[1],proposed:!picks,
   rest:all.filter((s     )=>!chosen.includes(s)).reduce((n     ,s     )=>n+s.men,0)};
 };
 /* The player's choice. Null goes back to the staff's. */
 C.setTaskForce=function(c     ,kind     ,keys     ){
  const K=TASK.kinds[kind];if(!K)return'There is no such task.';
  c.taskPicks??={};
  if(keys==null){delete c.taskPicks[kind];return null;}
  const all=new Set(C.taskSections(c).map((s     )=>s.key));
  const ok=keys.filter((k     )=>all.has(k));
  if(ok.length<K.sections[0])return'It needs at least '+K.sections[0]+' sections.';
  if(ok.length>K.sections[1])return'No more than '+K.sections[1]+' sections go on it.';
  c.taskPicks[kind]=ok;
  return null;
 };

 /* ---- the estimate, for the men going ------------------------------------------------------------- */

 const baseEstimate=C.operationEstimate;
 C.operationEstimate=function(c     ,kind     ){
  const e=baseEstimate?baseEstimate.call(this,c,kind):null;
  if(!e||!e.losses||!TASK.kinds[kind])return e;
  const OPS=C.opsModel;if(!OPS)return e;
  const force=C.taskForce(c,kind);
  /* Everybody going is what the battle fields — whole sections, as the base estimate counts them; a few
     sections going is the men in them, which is what the battle is handed for them (onSettings below). */
  const everybody=force.sections.length>=force.all.length;
  const men=everybody?e.ours:(force.men||e.ours);
  const K=OPS.cost[kind==='defend'?'defend':'attack'];
  const share=clamp(K.base+K.prepared*(e.prepared||0)+K.odds*e.theirs/Math.max(1,men),.02,.6);
  const f=(e.bias||1)*(1+(e.tired||0)*.35);
  e.losses=[Math.max(0,Math.round(men*share*OPS.cost.spread[0]*f)),Math.max(1,Math.round(men*share*OPS.cost.spread[1]*f))];
  e.ours=men;e.ratio=men/Math.max(1,e.theirs);e.force=force;
  return e;
 };

 /* ---- their outpost, their road ------------------------------------------------------------------- */

 /* What the staff think is out in front of the objective: a post of so many men, unless it was taken lately. */
 C.outpostOf=function(c     ,key     ){
  const t=c.theatre;if(!t)return null;
  const node=t.nodes[key];if(!node||node.held!==1)return null;
  if(node.outpostTaken!=null&&c.operation-node.outpostTaken<TASK.outpost.every)return null;
  const r=C.makeRng(((c.seed||1)^0x0b05^Math.imul(INDEX(key)+1,7919)^(node.outpostTaken||0))>>>0);
  const men=clamp(Math.round(TASK.outpost.men[0]+r()*(TASK.outpost.men[1]-TASK.outpost.men[0])*(.6+node.garrison/80)),TASK.outpost.men[0],TASK.outpost.men[1]);
  return{key,men,sections:men>8?2:1,works:clamp(node.fortification*TASK.outpost.works,0,.8)};
 };
 const INDEX=(key     )=>Math.max(0,C.SECTORS.findIndex((s     )=>s.key===key));

 /* Their road behind the objective: what comes down it, on the staff's guess. */
 C.ambushOf=function(c     ,key     ){
  const t=c.theatre;if(!t)return null;
  const node=t.nodes[key];if(!node||node.held!==1||node.garrison<10)return null;
  if(node.ambushed!=null&&c.operation-node.ambushed<TASK.ambush.every)return null;
  const r=C.makeRng(((c.seed||1)^0xa3b1^Math.imul((c.operation||0)+3,2654435761))>>>0);
  const sections=r()<.45?2:1;
  return{key,sections,lorry:r()<TASK.ambush.lorry,men:sections*6+(r()<.5?1:0)};
 };

 /* ---- their offensive: formed between weeks, met or not ------------------------------------------- */

 C.offensiveOf=function(c     ){const o=c.offensive;return o&&o.state!=='OVER'?o:null;};
 /* Whether their staff can mass for one: they have the men, they have had a quiet while, and there is a
    sector of ours worth taking that they can reach. */
 function maybeOffensive(c     ,report     ,rng     ){
  const o=c.opfor,t=c.theatre;
  if(!o||!t||c.over||C.offensiveOf(c))return;
  if((c.operation||0)<TASK.offensive.from)return;
  if(c.lastOffensive!=null&&c.operation-c.lastOffensive<TASK.offensive.every)return;
  const ours=C.available(c).length;
  if(ours<24)return;
  /* What they can mass: the reserve, and what their quiet sectors can spare above what each must keep. */
  const keep=(n     )=>C.redSectorKeep?C.redSectorKeep(n):16+3*(n.depth||0);
  const free=Math.round((o.reserve||0)+Object.values(t.nodes).filter((n     )=>n.held===1).reduce((a     ,n     )=>a+Math.max(0,n.garrison-keep(n)),0));
  if(free<ours*TASK.offensive.free)return;
  const exposed=(C.theatreExposed?C.theatreExposed(c):[]).filter((x     )=>x.key!=='railhead');
  if(!exposed.length)return;
  /* Where: what is worth most to them — what cuts us off, what is deepest — that they can reach. */
  const target=exposed.slice().sort((a     ,b     )=>(b.cuts*3+b.value+b.depth*.5)-(a.cuts*3+a.value+a.depth*.5))[0];
  const chance=clamp(.15+(free/Math.max(1,ours)-TASK.offensive.free)*.2,0,.5);
  if(rng()>chance)return;
  const R=TASK.offensive.ratio;
  const men=Math.round(clamp(ours*(R[0]+rng()*(R[1]-R[0])),40,Math.max(40,free)));
  const weeks=TASK.offensive.form[0]+Math.floor(rng()*(TASK.offensive.form[1]-TASK.offensive.form[0]+1));
  c.offensive={state:'FORMING',sector:target.key,men,formedAt:c.operation,readyAt:c.operation+weeks,seenAt:null};
  report.offensiveForming=nameOf(target.key);
 }
 /* What the staff can see of it: that something is coming is plain — men and guns moving up for weeks — and
    the size is our estimate of it. */
 C.offensiveSeen=function(c     ){
  const off=C.offensiveOf(c);if(!off)return null;
  const acc=C.ourIntelligence?C.ourIntelligence(c):.4;
  const r=C.makeRng(((c.seed||1)^0x0ff3^Math.imul((c.operation||0)+5,104729))>>>0);
  const guess=Math.max(20,Math.round(off.men*(1+(r()-.5)*2*(1-acc)*.5)));
  return{sector:off.sector,name:nameOf(off.sector),men:guess,ready:off.readyAt<=c.operation,weeks:Math.max(0,off.readyAt-c.operation)};
 };
 /* Not met: on paper, against whatever is on the sector. They take it, and usually the next. */
 function offensiveUnmet(c     ,report     ,rng     ){
  /* Unmet in the week it was ready: the outcome of that week is the next operation's number. */
 const off=C.offensiveOf(c);if(!off||off.readyAt>=c.operation)return;
  const t=c.theatre,node=t.nodes[off.sector];
  off.state='OVER';c.lastOffensive=c.operation;
  if(!node||node.held!==0||off.sector==='railhead'){c.offensive=null;return;}
  /* The men on it: whoever was left on the line. */
  const line=c.roster.filter((s     )=>s.state==='FIT'&&!s.hq);
  const onIt=line.filter(()=>rng()<.12);
  const lost=[];
  for(const s of onIt){const r=rng();if(r<.28){s.state='DEAD';lost.push(s.name+' (killed)');}else if(r<.62){s.state='WOUNDED';s.outFor=C.RULES.recovery.serious;lost.push(s.name+' (wounded)');}else if(r<.72){s.state='CAPTURED';lost.push(s.name+' (taken)');}}
  node.held=1;node.garrison=Math.round(off.men*.55);node.fortification=Math.max(.05,node.fortification*.5);node.pressure=0;
  report.lostGround=off.sector;
  (report.lostBetween??=[]).push(...lost);
  t.events.unshift({operation:c.operation,text:'Their offensive took '+nameOf(off.sector)+'.'});
  /* And on into the next, if there is one of ours behind it they can reach. */
  /* Never the railhead (above): the company always gets to fight for that. */
  const next=(C.sectorNeighbours(off.sector)||[]).filter((k     )=>t.nodes[k]&&t.nodes[k].held===0&&k!=='railhead')
   .sort((a     ,b     )=>t.nodes[a].fortification-t.nodes[b].fortification)[0];
  if(next&&rng()<.55){t.nodes[next].held=1;t.nodes[next].garrison=Math.round(off.men*.3);
   t.events.unshift({operation:c.operation,text:'…and pushed on into '+nameOf(next)+'.'});report.lostGround2=next;}
  if(C.theatreRecompute)C.theatreRecompute(c);
  if(C.theatreJudge)C.theatreJudge(c,report);
  report.note=(report.note?report.note+' ':'')+'Their offensive came in on '+nameOf(off.sector)+' with nobody there to meet it.';
  c.offensive=null;
 }

 /* ---- the week's choices --------------------------------------------------------------------------- */

 const baseChoices=C.weekChoices;
 C.weekChoices=function(c     ){
  const out=baseChoices?baseChoices.call(this,c):[];
  if(c.over||!c.theatre)return out;
  if(C.foundingPending&&C.foundingPending(c))return out;
  const foot=C.footholdOf?C.footholdOf(c):null;
  if(foot&&foot.state==='PENDING')return out;
  /* The task force on the cards that already exist. */
  for(const ch of out)if(ch.kind==='attack'||ch.kind==='defend')ch.force=C.taskForce(c,ch.kind);
  const key=c.theatre.objective,name=nameOf(key);
  const extra=[],urgent=[];
  /* Their offensive, when it is formed: the one card that comes first. */
  const seen=C.offensiveSeen(c);
  if(seen&&seen.ready){
   const force=C.taskForce(c,'offensive');
   const node=c.theatre.nodes[seen.sector]||{};
   urgent.push({kind:'offensive',sector:seen.sector,title:'Meet their offensive on '+seen.name,force,big:true,
    ours:force.men,theirs:seen.men,known:false,prepared:node.fortification||0,worksKnown:true,
    losses:estimateBig(c,'offensive',force.men,seen.men,node.fortification||0),
    why:'About '+seen.men+' of them, in two waves, on '+seen.name+'. Met with everything, it is the biggest fight of the war: hold the ground until their attack breaks. Not met, it takes the sector — and probably the one behind it.'});
  }
  /* The battalion attack, once the formation is big enough to be the main effort. */
  const allSections=C.taskSections(c);
  const node=c.theatre.nodes[key];
  if(node&&allSections.length>=TASK.push.needSections&&(c.lastPush==null||c.operation-c.lastPush>=TASK.push.every)){
   const est=C.sectorEstimate?C.sectorEstimate(c,key):null;
   const garrison=est?est.garrison:node.garrison;
   if(garrison>=TASK.push.needGarrison){
    const force=C.taskForce(c,'push');
    const theirs=pushStrength(c,key,force.men,true);
    if(theirs<=force.men*TASK.push.offerAt)extra.push({kind:'push',sector:key,title:'The battalion attack on '+name,force,big:true,
     ours:force.men,theirs,known:false,prepared:est&&est.fortification!=null?est.fortification:node.fortification,worksKnown:!!(est&&est.fortification!=null),
     losses:estimateBig(c,'push',force.men,theirs,node.fortification),
     why:'Everything the formation has, on half a kilometre of their ground: a forward line, the main position behind it, and '+(theirs>force.men?'more of them than of us':'their reserve')+' — about '+theirs+' as the staff reckon it, with what they will bring in from either side. Taken, '+name+' is ours and the ground behind it is shaken.'});
   }
  }
  /* Their outpost. */
  const post=C.outpostOf(c,key);
  if(post){
   const force=C.taskForce(c,'outpost');
   if(force.sections.length>=TASK.kinds.outpost.sections[0])
    extra.push({kind:'outpost',sector:key,title:'Take their outpost in front of '+name,force,
     ours:force.men,theirs:post.men,known:false,prepared:post.works,worksKnown:false,
     losses:[Math.round(force.men*.04),Math.max(1,Math.round(force.men*(.12+post.works*.25)))],
     why:force.sections.map((s     )=>s.name).join(', ')+' at first light, onto the post they keep forward of the position: about '+post.men+' men dug in with wire. Taken, their screen is gone — we see the main position for a while, its works are knocked about, and their nerve with them.'});
  }
  /* Their road. */
  const road=C.ambushOf(c,key);
  if(road){
   const force=C.taskForce(c,'ambush');
   if(force.sections.length>=TASK.kinds.ambush.sections[0])
    extra.push({kind:'ambush',sector:key,title:'Ambush the road behind '+name,force,
     ours:force.men,theirs:road.men,known:false,prepared:0,worksKnown:true,
     losses:[0,Math.max(1,Math.round(force.men*.3))],
     why:force.sections.map((s     )=>s.name).join(' and ')+' across the line by night, into cover by the track their resupply uses, and wait for it: everything opens at once on the party in the killing ground — '+(road.lorry?'a lorry and ':'')+'about '+road.men+' men — and then out, before the reaction force arrives. A road ambushed is a road they stop using for a while.'});
  }
  if(!extra.length&&!urgent.length)return out;
  /* Their offensive first; the big attack beside the attack; the small work after the attack. */
  const at=out.findIndex((x     )=>x.kind==='attack');
  const res=urgent.concat(out.slice(0,at<0?0:at+1));
  const push=extra.filter(x=>x.kind==='push'),small=extra.filter(x=>x.kind!=='push');
  return res.concat(push       ,small       ,out.slice(at<0?0:at+1));
 };
 /* The staff's guess at what a battalion fight costs: the same reading of the odds and the ground, a
    bigger share for a longer fight. */
 function estimateBig(c     ,kind     ,ours     ,theirs     ,prepared     ){
  const OPS=C.opsModel;if(!OPS)return[0,1];
  const K=OPS.cost[kind==='offensive'?'defend':'attack'];
  const share=clamp((K.base+K.prepared*(prepared||0)+K.odds*theirs/Math.max(1,ours))*1.25,.04,.65);
  const b=C.estimateBias?C.estimateBias(c,kind==='offensive'?'defend':'attack').factor:1;
  return[Math.round(ours*share*OPS.cost.spread[0]*b),Math.max(1,Math.round(ours*share*OPS.cost.spread[1]*b))];
 }
 /* Who they put in front of a battalion attack: the garrison, what they move in from either side, and the
    reserve — as many as they can, up to two of theirs to one of ours. `seen` is the staff's estimate. */
 function pushStrength(c     ,key     ,ours     ,seen     ){
  const t=c.theatre,node=t.nodes[key],o=c.opfor||{};
  const est=seen&&C.sectorEstimate?C.sectorEstimate(c,key):null;
  const g=est?est.garrison:node.garrison;
  const near=(C.sectorNeighbours(key)||[]).map((k     )=>t.nodes[k]).filter((n     )=>n&&n.held===1).reduce((s     ,n     )=>s+n.garrison*.4,0);
  const reserve=(o.reserve||0)*.6;
  return Math.round(clamp(g+near+reserve,g,Math.max(g,ours*TASK.push.ratio[1])));
 }
 C.pushStrength=(c     ,key     ,ours     )=>pushStrength(c,key,ours,false);

 const baseKind=C.setOperationKind;
 C.setOperationKind=function(c     ,kind     ){
  if(kind==='outpost'){if(!C.outpostOf(c,c.theatre.objective))return'There is no outpost in front of it now.';c.nextKind=kind;return null;}
  if(kind==='ambush'){if(!C.ambushOf(c,c.theatre.objective))return'Nothing is coming down that road this week.';c.nextKind=kind;return null;}
  if(kind==='push'){if(C.taskSections(c).length<TASK.push.needSections)return'The formation is not big enough to be the main effort.';c.nextKind=kind;return null;}
  if(kind==='offensive'){const s=C.offensiveSeen(c);if(!s||!s.ready)return'There is no offensive to meet.';c.nextKind=kind;return null;}
  return baseKind?baseKind.call(this,c,kind):null;
 };

 /* ---- what the battle is handed -------------------------------------------------------------------- */

 function sectorGround(key     ){return(C.sectorGround&&C.sectorGround[key])||null;}
 C.extend({
  onSettings(c     ,settings     ){
   const kind=c.nextKind||'attack';
   const K=TASK.kinds[kind];
   if(!K||kind==='recon'||kind==='raid')return null;
   const force=C.taskForce(c,kind);
   const keys=new Set(force.keys);
   const orbat=(settings.campaign&&settings.campaign.orbat||[]).filter((s     )=>keys.has(s.key));
   const fielded=force.men;
   const subset=orbat.length<(settings.campaign&&settings.campaign.orbat||[]).length;
   const t=c.theatre,season=C.theatreSeason?C.theatreSeason(c):{biome:'summer'};
   if(kind==='attack'||kind==='defend'){
    if(!subset)return{campaign:{...settings.campaign,force:force.keys}};
    return{squads:Math.max(orbat.length,settings.campaign&&settings.campaign.opposing||2),
     odds:settings.odds?{...settings.odds,ours:fielded,ratio:fielded/Math.max(1,settings.odds.theirs||1)}:settings.odds,
     campaign:{...settings.campaign,orbat,onlyOrbat:true,fielded,force:force.keys}};
   }
   const key=kind==='offensive'?(C.offensiveOf(c)||{}).sector||t.objective:t.objective;
   const node=t.nodes[key]||{};
   const sector=C.SECTORS.find((s     )=>s.key===key)||{size:200,biome:'summer',name:key};
   const r=rngFor(c,0x7a5c);
   const span=K.map,size=Math.round((span[0]+r()*(span[1]-span[0]))/10)*10;
   const biome=season.biome==='ashen'&&sector.biome!=='woodland'?sector.biome:season.biome;
   const base={...settings.campaign,kind,sector:key,sectorName:sector.name,orbat,onlyOrbat:true,fielded,force:force.keys,
    fatigue:C.companyFatigue?C.companyFatigue(c):0};
   if(kind==='outpost'){
    const post=C.outpostOf(c,key)||{men:6,sections:1,works:.2};
    return{mapSize:size,timeOfDay:K.when,biome,season:season.key,squads:Math.max(orbat.length,post.sections),
     armour:'none',transport:'none',fireSupport:c.supply>=90?'mortars':'none',objectives:1,
     odds:{ours:fielded,theirs:post.men,ratio:fielded/Math.max(1,post.men)},
     campaign:{...base,opposing:post.sections,outpostMen:post.men,fortification:post.works,defenceLevel:post.works,expected:false,
      note:'First light: take their outpost and hold it.'}};
   }
   if(kind==='ambush'){
    const road=C.ambushOf(c,key)||{sections:1,lorry:false,men:6};
    const ground=({woodland:'FOREST',thaw:'HEDGEROWS',winter:'FOREST',summer:'TREE BELTS',arid:'TREE BELTS',ashen:'TREE BELTS'}       )[biome]||'TREE BELTS';
    return{mapSize:size,timeOfDay:K.when,biome,season:season.key,country:ground,districtStyle:null,squads:Math.max(orbat.length,road.sections),
     armour:'none',transport:road.lorry?'seeded':'none',fireSupport:'none',objectives:1,
     odds:{ours:fielded,theirs:road.men,ratio:fielded/Math.max(1,road.men)},
     campaign:{...base,opposing:road.sections,party:road,fortification:0,expected:false,
      note:'By night: lie up by their road, spring it on the party, and get out before their reaction force arrives.'}};
   }
   /* The big ones. */
   const theirs=kind==='push'?pushStrength(c,key,fielded,false):(C.offensiveOf(c)||{men:fielded*2}).men;
   const opposing=Math.max(2,Math.round(theirs/6.5));
   /* A battalion attack has the battalion's mortars as well as the guns (TASK.push.fire). */
   const fireSupport=kind==='push'?(c.supply>=150?'combined':c.supply>=70?'mortars':'none'):c.supply>=150?'guns':c.supply>=70?'mortars':'none';
   return{mapSize:size,biome,season:season.key,timeOfDay:'day',squads:Math.max(2,orbat.length),
    fireSupport,objectives:kind==='push'?7:6,districtStyle:sectorGround(key),
    odds:{ours:fielded,theirs,ratio:fielded/Math.max(1,theirs)},
    campaign:{...base,opposing,theirs,big:true,fortification:node.fortification||0,
     defenceLevel:kind==='offensive'?Math.max(node.fortification||0,Object.values     (node.defences||{}).reduce((a     ,b     )=>a+b,0)*.12):node.fortification||0,
     defences:kind==='offensive'?{...(node.defences||{})}:undefined,expected:kind==='push'?(c.opfor&&c.opfor.expects===key):false,
     timeScale:1,
     note:kind==='push'?'The battalion attack: the forward line, the main position, and what is behind it.':'Their offensive: hold until it breaks.'}};
  },
  onOutcome(c     ,outcome     ,report     ,rng     ){
   const kind=outcome.task||outcome.kind;
   const t=c.theatre;
   const won=outcome.success!=null?!!outcome.success:outcome.result==='VICTORY';
   if(t&&kind&&TASK.kinds[kind]&&kind!=='attack'&&kind!=='defend'){
    const key=outcome.sector||t.objective,node=t.nodes[key],o=c.opfor;
    const killed=(outcome.enemyKilled||0)+(outcome.enemyCaptured||0);
    if(kind==='outpost'&&node){
     node.outpostTaken=c.operation;
     node.garrison=Math.max(4,node.garrison-killed);
     if(won){
      node.fortification=clamp(node.fortification-TASK.outpost.fortCut,0,1);
      if(o){o.morale=clamp((o.morale??.7)-TASK.outpost.morale,.2,1);(o.known??={})[key]={op:report.operation,garrison:node.garrison,fortification:node.fortification,mines:true,seen:node.garrison,by:'outpost'};}
      report.outpost={taken:true,sector:key,killed};
      t.events.unshift({operation:c.operation,text:'Took their outpost in front of '+nameOf(key)+'.'});
     }else{
      node.fortification=clamp(node.fortification+.03,0,1);
      report.outpost={taken:false,sector:key,killed};
     }
    }
    if(kind==='ambush'&&node){
     node.ambushed=c.operation;
     node.garrison=Math.max(4,node.garrison-killed);
     const amb=outcome.ambush||{};
     if(won||amb.broken){
      if(C.roadCut)C.roadCut(c,{kind:'ambush',label:'Their supply party ambushed',sector:key,road:TASK.ambush.cut.road,works:true,weeks:TASK.ambush.cut.weeks,by:'ambush'});
      if(o)o.morale=clamp((o.morale??.7)-.02,.2,1);
      t.events.unshift({operation:c.operation,text:'Ambushed their road behind '+nameOf(key)+'.'});
     }
     report.ambush={...amb,sector:key,killed};
    }
    if((kind==='push'||kind==='offensive')&&o){
     /* Their losses come off their strength as they were counted, not as a share. */
     o.strength=Math.max(0,(o.strength||0)-killed);
     o.losses=(o.losses||0)+killed;
     if(kind==='push'){
      c.lastPush=c.operation;
      if(outcome.result==='VICTORY'){
       /* The ground behind is shaken: what was in the next sectors had come forward and been beaten. */
       for(const k of C.sectorNeighbours(key)||[]){const n=t.nodes[k];if(n&&n.held===1){n.garrison=Math.max(4,Math.round(n.garrison*.8));n.fortification=clamp(n.fortification-.08,0,1);}}
       o.morale=clamp((o.morale??.7)-.08,.2,1);
      }
      report.push={result:outcome.result,sector:key,killed};
     }else{
      c.lastOffensive=c.operation;
      const held=outcome.result==='VICTORY'||outcome.result==='DRAW';
      if(held){o.morale=clamp((o.morale??.7)-.15,.2,1);o.passiveWeeks=0;}
      c.offensive=null;
      report.offensive={held,sector:key,killed};
      t.events.unshift({operation:c.operation,text:held?'Their offensive on '+nameOf(key)+' was broken.':'Their offensive took '+nameOf(key)+'.'});
     }
    }
   }
   /* Between weeks: their offensive forms, and one that is ready and was not met comes in anyway. */
   if(t&&!c.over){
    if(kind!=='offensive')offensiveUnmet(c,report,rng);
    maybeOffensive(c,report,rng);
   }
   /* The formation grows past the company's first raise. */
   grow(c,report);
  }
 });

 /* ---- the second raise --------------------------------------------------------------------------------- */

 function grow(c     ,report     ){
  const b=C.buildupOf?C.buildupOf(c):null;
  if(!b||!C.ashore||!C.ashore(c)||c.over)return;
  if(b.secondRaise)return;
  if(c.establishment<b.cap)return;
  if((b.weeksAshore||0)<TASK.growth.weeksAshore)return;
  const held=c.theatre?Object.values(c.theatre.nodes).filter((n     )=>n.held===0).length:0;
  if(held<TASK.growth.sectors)return;
  const from=b.cap;
  const cap=Math.min(TASK.growth.cap,Math.round((b.base||c.establishment)*(1.5+TASK.growth.share)));
  if(cap<=from)return;
  b.cap=cap;b.secondRaise=c.operation;
  /* The men for it come forward behind it, to be trained like any others. */
  b.total=(b.total||0)+Math.round((cap-from)*TASK.growth.draft);
  report.secondRaise={from,to:cap};
  report.note=(report.note?report.note+' ':'')+'Brigade has attached a second company to the formation: its establishment will go on growing, to '+cap+' men, as the depot can train them.';
 }
 C.secondRaise=function(c     ){const b=C.buildupOf?C.buildupOf(c):null;return b&&b.secondRaise!=null?{at:b.secondRaise,cap:b.cap}:null;};
}

/* ==== the battle ================================================================================== */

const Sim=root.CinderSim;
if(Sim){
 const {Simulation:S,dist}=Sim,P=S.prototype;
 const opOf=P.campaignOpOf,setup=P.setup,resolve=P.resolveObjectives,readBack=P.campaignOutcome,addObjectives=P.addObjectives;
 const kindOf=()=>S.settings&&S.settings.campaign&&S.settings.campaign.kind;

 /* An outpost is an attack on a small position; the battalion attack is an attack in depth; their offensive
    is a defence against it. The ambush is none of those and sets itself up. */
 if(opOf)P.campaignOpOf=function(){
  const k=kindOf();
  if(k==='outpost'||k==='push'||k==='offensive'){
   if(!this.campaign||!this.sectors||!this.sectors.length||!this.bases)return null;
   if(this.mode&&this.mode!=='skirmish')return null;
   return k==='offensive'?{kind:k,defender:0,attacker:1,big:true}:{kind:k,defender:1,attacker:0,big:k==='push',small:k==='outpost'};
  }
  return opOf.call(this);
 };

 /* Where the objectives are: one post for an outpost; three lines in depth for a battalion's fight. Laid
    before the ground is built, so the ground leaves room round them. */
 if(addObjectives)P.addObjectives=function(n     ,rnd     ){
  const k=kindOf();
  if(!this.campaign&&!(S.settings&&S.settings.campaignState))return addObjectives.call(this,n,rnd);
  const W=this.map.w,H=this.map.h,left=this.bases&&this.bases[0]<this.bases[1];
  const X=(f     )=>left?W*f:W*(1-f);
  const mk=(name     ,f     ,yf     ,weight     )=>({name,x:X(f),y:H*yf,id:0,control:0,owner:-1,weight,contested:false});
  if(k==='outpost'){
   this.sectors=[mk('THE OUTPOST',.64,.42+rnd()*.16,1)];
   this.sectors.forEach((s     ,i     )=>s.id=i);return;
  }
  if(k==='push'||k==='offensive'){
   const L=TASK.push.line;
   /* Their offensive comes the other way: our lines are on our side of the ground. */
   const f=k==='push'?((x     )=>x):((x     )=>1-x);
   const j=()=>(rnd()-.5)*.06;
   this.sectors=k==='push'?[
    mk('FORWARD NORTH',f(L.forward)+j(),.22+j(),1),mk('FORWARD CENTRE',f(L.forward)+j(),.5+j(),1),mk('FORWARD SOUTH',f(L.forward)+j(),.78+j(),1),
    mk('MAIN NORTH',f(L.main)+j(),.34+j(),1.5),mk('MAIN SOUTH',f(L.main)+j(),.66+j(),1.5),
    mk('THE VILLAGE',f(L.depth)+j(),.4+j(),2),mk('THE GUNS',f(L.depth)+j(),.72+j(),1.5)
   ]:[
    mk('OUTPOST LINE NORTH',f(L.forward)+j(),.28+j(),.8),mk('OUTPOST LINE SOUTH',f(L.forward)+j(),.72+j(),.8),
    mk('MAIN NORTH',f(L.main)+j(),.24+j(),1.5),mk('MAIN CENTRE',f(L.main)+j(),.5+j(),1.5),mk('MAIN SOUTH',f(L.main)+j(),.76+j(),1.5),
    mk('THE KEEP',f(L.depth)+j(),.5+j(),2.2)
   ];
   this.sectors.forEach((s     ,i     )=>s.id=i);return;
  }
  return addObjectives.call(this,n,rnd);
 };

 /* ---- the big battles: laid out in depth -------------------------------------------------------------- */

 P.setup=function(){
  setup.call(this);
  const op=this.campaignOp;
  const k=kindOf();
  if(k==='ambush'&&this.campaign){this.setupAmbush();return;}
  if(!op||!(op.big||op.small))return;
  if(op.small){
   this.operationLimit=TASK.kinds.outpost.limit;
   /* An outpost is a post: its men lie in their holes facing us, not out on a company's frontage. */
   this.log('OUTPOST','Their outpost is held by '+this.units.filter((u     )=>u.team===1&&!u.editorRemoved&&!u.zombie).length+' men. Take it and hold it.');
   return;
  }
  this.operationLimit=TASK.kinds[op.kind].limit;
  this.bigBattle={kind:op.kind,phase:0,waves:[],reserve:null,start:null};
  if(op.kind==='push')this.layoutPush(op);else this.layoutOffensive(op);
  this.rebuildSpatial?.();
  this.resetCommandNet?.();
  const men=(team     )=>this.units.filter((u     )=>u.team===team&&!u.editorRemoved&&!u.zombie).length;
  op.start=[men(0),men(1)];
  this.stepSeconds=1/30;
  this.log(op.kind==='push'?'BATTALION ATTACK':'THEIR OFFENSIVE',op.kind==='push'
   ?op.start[0]+' of ours against about '+op.start[1]+' of theirs, in depth'+(this.bigBattle.reserveWave?', and their reserve of about '+this.bigBattle.reserveWave.men+' behind them':'')+'. The forward line first, then the main position: most of it, held for over a minute.'
   :'About '+(this.bigBattle.planned||op.start[1])+' of them are coming, in two waves, at '+op.start[0]+' of ours. Hold the main position until their attack breaks.');
 };
 /* Their men, spread over the depth of the position: the forward line, the main line, and a reserve that
    waits behind it to counter-attack. The generator built sections a side; theirs are re-laid here, and
    more raised if the position wants more than the generator gave. */
 P.layoutPush=function(op     ){
  const T=TASK.push,cs=S.settings.campaign||{};
  const want=Math.max(2,cs.opposing||2);
  const sp=this.support&&this.support[op.attacker];
  if(sp)for(const k in sp.available)sp.available[k]=Math.round(sp.available[k]*T.fire.boost);
  let theirs=this.sectionsOf(1);
  if(theirs.length<want){
   const rear={x:this.bases[1],y:this.map.h/2};
   this.addSections(1,want-theirs.length,rear,{spread:this.map.h*.35});
   theirs=this.sectionsOf(1);
  }
  const fwd=this.sectors.filter((s     )=>/^FORWARD/.test(s.name)),main=this.sectors.filter((s     )=>/^MAIN/.test(s.name)),deep=this.sectors.filter((s     )=>!/^FORWARD|^MAIN/.test(s.name));
  const n=theirs.length,nF=Math.max(fwd.length,Math.round(n*T.depth.forward)),nM=Math.max(main.length,Math.round(n*T.depth.main));
  const tw=Math.sign(this.bases[0]-this.bases[1])||-1;
  const place=(sec     ,at     ,i     ,posture     )=>{
   sec.squad.post={x:Math.max(4,Math.min(this.map.w-4,at.x+tw*4)),y:Math.max(4,Math.min(this.map.h-4,at.y+((i%3)-1)*9))};
   sec.men.forEach((u     ,j     )=>{
    let p={x:at.x+tw*(3+(j%2)*2.5)+(this.random()-.5)*2,y:at.y+(j-(sec.men.length-1)/2)*2.6+((i%3)-1)*9};
    p.x=Math.max(4,Math.min(this.map.w-4,p.x));p.y=Math.max(4,Math.min(this.map.h-4,p.y));
    if(this.standable)p=this.standable(p,.32);
    u.x=p.x;u.y=p.y;u.path=[];u.goal=null;u.posture=posture;u.angle=tw>0?0:Math.PI;
   });
  };
  /* The forward line and the main position are on the ground from the start; the reserve is behind, off the
     field, and comes up when it is sent for (step, below). */
  const held       =[];
  theirs.forEach((sec     ,i     )=>{
   if(i<nF){const at=fwd[i%fwd.length];place(sec,at,Math.floor(i/fwd.length),'crouch');sec.squad.bigRole='forward';sec.squad.holds=at.id;}
   else if(i<nF+nM){const at=main[(i-nF)%main.length];place(sec,at,Math.floor((i-nF)/main.length),'crouch');sec.squad.bigRole='main';sec.squad.holds=at.id;}
   else held.push(sec);
  });
  for(const sec of held)for(const u of sec.men){u.alive=false;u.dead=false;u.editorRemoved=true;u.unmanned=true;}
  this.squads=this.squads.filter((q     )=>q.team!==1||!held.some(s=>s.squad===q));
  this.bigBattle.reserve=[];
  this.bigBattle.reserveWave=held.length?{at:T.reserveAt[0]+this.random()*(T.reserveAt[1]-T.reserveAt[0]),sections:held.length,in:false,men:held.reduce((n,s)=>n+s.men.length,0)}:null;
 };
 /* Theirs come at ours: the first wave from their edge now, the second later, and ours laid out in depth on
    our own works. */
 P.layoutOffensive=function(op     ){
  const T=TASK.offensive,cs=S.settings.campaign||{};
  const want=Math.max(2,cs.opposing||2);
  const first=Math.max(1,Math.round(want*T.waves[0])),second=Math.max(1,want-first);
  const tw=Math.sign(this.bases[0]-this.bases[1])||1;
  let theirs=this.sectionsOf(1);
  /* The first wave is what the generator gave, made up or trimmed to it; the second is raised when it comes. */
  if(theirs.length>first){
   for(const sec of theirs.slice(first)){for(const u of sec.men){u.alive=false;u.dead=false;u.editorRemoved=true;u.unmanned=true;}}
   this.squads=this.squads.filter((q     )=>q.team!==1||theirs.slice(0,first).some((s     )=>s.squad===q));
  }else if(theirs.length<first)this.addSections(1,first-theirs.length,{x:this.bases[1],y:this.map.h/2},{spread:this.map.h*.38});
  this.bigBattle.planned=Math.round(want*6.5);
  this.bigBattle.waves=[{at:0,sections:first,in:true},{at:T.second[0]+this.random()*(T.second[1]-T.second[0]),sections:second,in:false}];
  /* Ours: the outpost line, the main position, the keep — a share of the sections to each, nearest first. */
  const ours=this.sectionsOf(0).filter((s     )=>s.men.some((u     )=>u.alive&&!u.airborneReserve));
  const lines=[this.sectors.filter((s     )=>/^OUTPOST/.test(s.name)),this.sectors.filter((s     )=>/^MAIN/.test(s.name)),this.sectors.filter((s     )=>/KEEP/.test(s.name))];
  const share=[.22,.58,.2];
  let i=0;
  lines.forEach((objs,li)=>{
   const n=li===2?ours.length-i:Math.max(objs.length,Math.round(ours.length*share[li]));
   for(let k=0;k<n&&i<ours.length;k++,i++){
    const at=objs[k%objs.length];if(!at)continue;
    ours[i].squad.bigRole=['outpost','main','keep'][li];ours[i].squad.holds=at.id;
    ours[i].squad.post={x:Math.max(4,Math.min(this.map.w-4,at.x-tw*3)),y:Math.max(4,Math.min(this.map.h-4,at.y+((k%3)-1)*10))};
    ours[i].men.forEach((u     ,j     )=>{
     let p={x:at.x-tw*(2+(j%2)*2.5)+(this.random()-.5)*2,y:at.y+(j-(ours[i].men.length-1)/2)*2.8+((k%3)-1)*10};
     p.x=Math.max(4,Math.min(this.map.w-4,p.x));p.y=Math.max(4,Math.min(this.map.h-4,p.y));
     if(this.standable)p=this.standable(p,.32);
     u.x=p.x;u.y=p.y;u.path=[];u.goal=null;u.posture='crouch';u.angle=tw>0?Math.PI:0;
    });
   }
  });
  for(const p of this.sectors){p.owner=0;p.control=1;}
 };

 /* The second wave of their offensive, when its time comes; their reserve's counter-attack, when the forward
    line has gone. */
 const step=P.step;
 P.step=function(dt     ){
  step.call(this,dt);
  const B=this.bigBattle;
  if(!B||this.result)return;
  /* Ours in the battalion attack: the fire plan. Each battery that is ready fires on the objective of the nearest
     line still theirs that is clear of our men, the least-shot of them first — the forward line while the
     companies cross to it, lifting to the main line, and then the depth, as they close. */
  if(B.kind==='push'&&this.callForFire&&this.time>12&&this.time>=(B.fireAt||0)){
   const F=TASK.push.fire,op=this.campaignOp,team=op.attacker;
   B.fireAt=this.time+F.every;
   const lines=[this.sectors.filter((p     )=>/^FORWARD/.test(p.name)),this.sectors.filter((p     )=>/^MAIN/.test(p.name)),this.sectors.filter((p     )=>!/^FORWARD|^MAIN/.test(p.name))];
   const ours=this.units.filter((u     )=>u.alive&&u.team===team&&!u.zombie&&!u.editorRemoved);
   for(const kind of ['gun','mortar']){
    if(!this.supportAvailable||!this.supportAvailable(team,kind))continue;
    const A=S.supportAssets&&S.supportAssets[kind];if(!A)continue;
    let target=null;
    for(const line of lines){
     const open=line.filter((p     )=>p.owner!==team);if(!open.length)continue;
     const clear=open.filter((p     )=>!ours.some((u     )=>Math.abs(u.x-p.x)<A.danger*F.clear&&Math.abs(u.y-p.y)<A.danger*F.clear&&dist(u,p)<A.danger*F.clear));
     if(clear.length){target=clear.sort((a     ,b     )=>((B.shot&&B.shot[a.id])||0)-((B.shot&&B.shot[b.id])||0))[0];break;}
    }
    if(target&&this.callForFire(team,kind,{x:target.x,y:target.y},null,{})===null){
     (B.shot??={})[target.id]=((B.shot[target.id])||0)+1;B.missions=(B.missions||0)+1;
     this.log('FIRE PLAN',(A.label||kind)+' on '+target.name.toLowerCase()+'.');
    }
   }
  }
  /* The preparation: the attacker's guns and mortars on the forward line, once, as the attack forms up — theirs, in
     their offensive (ours has the fire plan above). */
  if(B.kind!=='push'&&!B.prepared&&this.time>14&&this.callForFire){
   B.prepared=true;
   const op=this.campaignOp,team=op.attacker;
   const first=this.sectors.filter((p     )=>/^FORWARD|^OUTPOST/.test(p.name));
   let fired=0;
   for(const p of first)for(const kind of ['gun','mortar']){
    if(!this.supportAvailable||!this.supportAvailable(team,kind))continue;
    if(this.callForFire(team,kind,{x:p.x,y:p.y},null,{})===null){fired++;break;}
   }
   if(fired)this.log(team===0?'PREPARATION':'THEIR PREPARATION',(team===0?'Our':'Their')+' guns and mortars are on the forward line: '+fired+' fire mission'+(fired>1?'s':'')+'.');
  }
  /* Their reserve in the battalion attack, coming up from the rear to counter-attack what has been lost. */
  if(B.kind==='push'&&B.reserveWave&&!B.reserveWave.in&&this.time>=B.reserveWave.at){
   const w=B.reserveWave;w.in=true;
   const made=this.addSections(1,w.sections,{x:this.bases[1],y:this.map.h/2},{spread:this.map.h*.35,intent:'Their reserve: coming up'});
   for(const s of made){s.squad.bigRole='reserve';s.squad.holds=null;B.reserve.push(s.squad.key);}
   const men=made.reduce((n     ,s     )=>n+s.men.length,0);
   this.campaignOp.start[1]+=men;
   this.resetCommandNet?.();
   this.log('THEIR RESERVE','Their reserve is coming up from the rear: '+men+' men.');
  }
  if(B.kind==='offensive'){
   for(const w of B.waves){
    if(w.in||this.time<w.at)continue;
    w.in=true;
    const made=this.addSections(1,w.sections,{x:this.bases[1],y:this.map.h/2},{spread:this.map.h*.4,intent:'Second wave: going in'});
    this.campaignOp.start[1]+=made.reduce((n     ,s     )=>n+s.men.length,0);
    this.resetCommandNet?.();
    this.log('THEIR OFFENSIVE','Their second wave is coming in: '+made.reduce((n     ,s     )=>n+s.men.length,0)+' more men.');
   }
  }
 };

 /* What each side is told to do. Ours in a battalion attack: seize the lines with three or four efforts, not
    two. Theirs: hold, and a reserve that counter-attacks what is lost. In their offensive, the reverse. */
 (S.missionHooks??=[]).push(function(           team     ){
  const op=this.campaignOp,B=this.bigBattle;
  if(!op||!B||this.aftermath||this.decided||this.result)return null;
  const objectives=this.sectors.map((s     )=>({id:s.id,x:s.x,y:s.y,r:S.sectorRadius||12,weight:s.weight||1,owner:s.owner,name:s.name,prepared:S.settings.campaign.fortification||0}));
  const sections=this.squads.filter((q     )=>q.team===team&&this.units.some((u     )=>u.squad===q.key&&u.alive)).length;
  if(team===op.attacker){
   /* An ordered attack, briefed and prepared: a main effort and a second, not the whole battalion spread
      over every objective at once — and made as a deliberate attack from the start. */
   return{type:'SEIZE',objectives,efforts:Math.max(2,Math.min(3,Math.floor(sections/7))),
    press:op.attacker===1?{attackRatio:.7,ordered:true}:{ordered:true}};
  }
  return{type:'CUSTOM',plan:depthPlan};
 });
 /* A battalion's fight does not stop at a company's quarter: it has its own breaking point (below). */
 const culminate=P.checkCulmination;
 if(culminate)P.checkCulmination=function(){
  if(this.bigBattle&&!this.aftermath){
   const op=this.campaignOp;
   if(!op||op.defender===0)return;
   const lost=this.campaignLosses?this.campaignLosses():0;
   if(lost<TASK.push.attackBroken)return;
  }
  return culminate.call(this);
 };
 /* A defence in depth, section by section: each holds the post it was given on its line for as long as its
    objective is ours; a line that has gone falls back onto the next; the reserve counter-attacks the most
    important ground that has been lost, once, and otherwise waits. */
 function depthPlan(           team     ,free     ,picture     ,tasks     ,why     ){
  const op=this.campaignOp,B=this.bigBattle,task=S._newTask;
  const tw=team===1?(Math.sign(this.bases[0]-this.bases[1])||-1):(Math.sign(this.bases[1]-this.bases[0])||1);
  const ours=(p     )=>p.owner===team||p.owner===-1&&!p.contested;
  const byId=new Map(this.sectors.map((p     )=>[p.id,p]));
  const lost=this.sectors.filter((p     )=>p.owner!==team&&p.owner!==-1).sort((a     ,b     )=>(b.weight||1)-(a.weight||1));
  const fallback=(from     )=>{
   /* The nearest of ours further back than this one. */
   const back=this.sectors.filter((p     )=>ours(p)&&(p.x-from.x)*-tw>-4).sort((a     ,b     )=>dist(a,from)-dist(b,from));
   return back[0]||null;
  };
  B.counter??={};
  let counters=0;
  for(const q of free){
   const sq=this.squads.find((s     )=>s.key===q.key);if(!sq)continue;
   const held     =sq.holds!=null?byId.get(sq.holds):null;
   if(sq.bigRole==='reserve'||sq.bigRole==='keep'&&!held){
    const target=lost.find((p     )=>!B.counter[p.id]||B.counter[p.id]===q.key);
    if(target&&counters<2&&this.time>60){B.counter[target.id]=q.key;counters++;
     tasks[q.key]=task('ATTACK',target,{objectiveId:target.id,reason:'Counter-attack: retaking the '+target.name.toLowerCase()});continue;}
    const at=sq.post||q.at;tasks[q.key]=task('RESERVE',at,{reason:'Battalion reserve'});continue;
   }
   if(held&&ours(held)){
    const at=sq.post||held;
    tasks[q.key]=task('DEFEND',at,{face:{x:at.x+tw*60,y:at.y},objectiveId:held.id,reason:'Holding the '+held.name.toLowerCase()});continue;
   }
   const fb=held?fallback(held):fallback(q.at);
   if(fb){sq.holds=fb.id;sq.post={x:fb.x+tw*3,y:fb.y+(this.random()-.5)*14};
    tasks[q.key]=task('DEFEND',sq.post,{face:{x:fb.x+tw*60,y:fb.y},objectiveId:fb.id,reason:'Falling back onto the '+fb.name.toLowerCase()});}
   else tasks[q.key]=task('DEFEND',q.at,{reason:'Holding where they are'});
  }
  why.push('Defence in depth: '+this.sectors.filter(ours).length+' of '+this.sectors.length+' positions held'+(lost.length?', '+lost.length+' lost':''));
 }

 /* How a battalion's fight is decided: most of the objectives' weight, held; the attack broken; the
    defence gone; or the light. */
 P.resolveObjectives=function(dt     ){
  const op=this.campaignOp,B=this.bigBattle;
  if(!op||!B||this.aftermath)return resolve.call(this,dt);
  const T=op.kind==='push'?TASK.push:{majority:.62,hold:90,attackBroken:TASK.offensive.broken,defenceBroken:TASK.offensive.lostAt};
  for(const p of this.sectors){
   const counts=[0,0];
   for(const u of this.units)if(u.alive&&!u.zombie&&Math.abs(u.x-p.x)<S.sectorRadius&&dist(u,p)<S.sectorRadius)counts[u.team]++;
   if(counts[0]&&!counts[1])p.control=Math.min(1,p.control+dt/12);
   else if(counts[1]&&!counts[0])p.control=Math.max(-1,p.control-dt/12);
   p.contested=counts[0]>0&&counts[1]>0;
   if(p.control>=1)p.owner=0;if(p.control<=-1)p.owner=1;
  }
  const total=this.sectors.reduce((s     ,p     )=>s+(p.weight||1),0)||1;
  const taken=this.sectors.filter((p     )=>p.owner===op.attacker&&!p.contested).reduce((s     ,p     )=>s+(p.weight||1),0)/total;
  op.taken=taken;
  this.capture=op.attacker===0?taken:1-taken;
  if(taken>=T.majority)op.holdingSince??=this.time;else op.holdingSince=null;
  if(this.result||this.decided)return;
  const standing=(team     )=>this.units.filter((u     )=>u.alive&&u.team===team&&!u.zombie&&!u.pw&&!u.editorRemoved&&!u.incapacitated).length;
  const lost=(team     )=>1-standing(team)/Math.max(1,op.start[team]);
  /* Their offensive is not broken while its second wave has still to come. */
  const waiting=B.kind==='offensive'&&B.waves.some((w     )=>!w.in);
  let winner=null,reason=null;
  if(op.holdingSince!=null&&this.time-op.holdingSince>=T.hold){winner=op.attacker;reason=op.kind==='push'?'The position is taken and held':'They have taken the position and hold it';}
  else if(!standing(op.defender)){winner=op.attacker;reason='Nobody is left holding the position';}
  else if(!standing(op.attacker)&&!waiting){winner=op.defender;reason='The attack has been destroyed';}
  else if(!waiting&&lost(op.attacker)>=T.attackBroken){winner=op.defender;reason=op.kind==='push'?'Our attack has broken':'Their offensive has broken';}
  else if(lost(op.defender)>=T.defenceBroken){winner=op.attacker;reason=op.kind==='push'?'Too few of them are left to hold it':'Too few of us are left to hold it';}
  else if(this.time>=this.operationLimit){
   winner=taken>=T.majority?op.attacker:taken>.3?-1:op.defender;
   reason='Out of daylight'+(winner===op.defender?': the position is still held':winner===-1?' with the ground divided':'');
  }
  if(winner===null)return;
  this.result=winner===-1?'DRAW':winner===0?'VICTORY':'DEFEAT';
  this.endReason=reason;
 };

 /* ---- the ambush --------------------------------------------------------------------------------------

    Their road runs across our front, behind their line; the party lies up in cover a few tens of metres
    short of it, facing it, nobody firing. Their resupply comes down the road — a section or two on foot,
    a lorry with them if they have one — and when the leading men are in the killing ground, or the moment
    anybody on either side sees anybody, everything opens at once. Then out, back the way they came, before
    the reaction force their position sends arrives. */
 P.setupAmbush=function(){
  const A=TASK.ambush,cs=S.settings.campaign||{},party=cs.party||{sections:1,lorry:false};
  const W=this.map.w,H=this.map.h,left=this.bases[0]<this.bases[1];
  const tw=left?1:-1;
  /* The road: across the ground behind their line, from one edge to the other. */
  const rx=left?W*.68:W*.32;
  const road=[];for(let y=-4;y<=H+4;y+=6)road.push({x:rx+CinderDMath.sin(y/37)*6,y:Math.max(2,Math.min(H-2,y))});
  const kill={x:rx,y:H*A.killAt};
  this.ambush={road,kill,state:'WAITING',sprungAt:null,why:null,qrfAt:null,qrfIn:false,withdrawAt:null,start:[0,0],lorry:null,partyKeys:[],ourKeys:[]};
  /* Ours, into cover short of the road opposite the killing ground, a section's frontage apart. */
  const ours=this.sectionsOf(0).filter((s     )=>s.men.some((u     )=>u.alive));
  ours.forEach((sec     ,i     )=>{
   const along=(i-(ours.length-1)/2)*16;
   const at={x:rx-tw*(A.off[0]+this.random()*(A.off[1]-A.off[0])),y:kill.y+along};
   sec.men.forEach((u     ,j     )=>{
    let p={x:at.x+(this.random()-.5)*3,y:at.y+(j-(sec.men.length-1)/2)*2.4};
    if(this.findCover){const cv=this.findCover(u,{x:rx,y:p.y},p,{radius:8,posture:'prone'});if(cv)p={x:cv.x,y:cv.y};}
    if(this.standable)p=this.standable(p,.32);
    u.x=p.x;u.y=p.y;u.path=[];u.goal=null;u.posture='prone';u.angle=tw>0?0:Math.PI;
    u.roeOrder='hold';u.roe='hold';u.intent='Lying up by the road: nobody fires until it is sprung';
    this.fitSuppressor?.(u,true);
   });
   this.ambush.ourKeys.push(sec.squad.key);
  });
  /* Theirs: the party at the top of the road, in file; the rest of the generator's sections off the field
     until the reaction force is sent. */
  let theirs=this.sectionsOf(1);
  const keep=Math.max(1,party.sections||1);
  for(const sec of theirs.slice(keep))for(const u of sec.men){u.alive=false;u.dead=false;u.editorRemoved=true;u.unmanned=true;}
  this.squads=this.squads.filter((q     )=>q.team!==1||theirs.slice(0,keep).some((s     )=>s.squad===q));
  theirs=theirs.slice(0,keep);
  const top=road[0];
  let k=0;
  for(const sec of theirs){
   for(const u of sec.men){
    let p={x:rx+(k%2?1.2:-1.2),y:Math.max(3,top.y+4+k*3.2)};
    if(this.standable)p=this.standable(p,.32);
    u.x=p.x;u.y=p.y;u.path=[];u.goal=null;u.posture='stand';u.angle=Math.PI/2;u.intent='On the road with the resupply';
    k++;
   }
   this.ambush.partyKeys.push(sec.squad.key);
  }
  /* The lorry, behind the leading men, if the column has one: theirs, in their paint, carrying stores. */
  const lorry=(this.vehicles||[]).find((v     )=>v.team===1&&!v.editorRemoved&&(this.vehicleClass?(this.vehicleClass(v).seats>0&&!this.vehicleClass(v).guns?.length):true));
  for(const v of this.vehicles||[]){
   if(v.team===0){v.editorRemoved=true;v.hp=0;v.alive=false;continue;}
   if(v!==lorry||!party.lorry){v.editorRemoved=true;v.alive=false;}
  }
  if(lorry&&party.lorry){lorry.x=rx;lorry.y=Math.max(6,top.y+4+k*3.2+6);lorry.angle=Math.PI/2;lorry.path=[];this.ambush.lorry=lorry.id;}
  this.vehicles=(this.vehicles||[]).filter((v     )=>!v.editorRemoved);
  this.tank=null;
  this.sectors=[{name:'THE KILLING GROUND',x:kill.x,y:kill.y,id:0,control:0,owner:-1,weight:1,contested:false}];
  this.operationLimit=TASK.kinds.ambush.limit;
  this.rebuildSpatial?.();
  this.resetCommandNet?.();
  const men=(team     )=>this.units.filter((u     )=>u.team===team&&!u.editorRemoved&&!u.zombie).length;
  this.ambush.start=[men(0),men(1)];
  this.campaignOp=null;
  this.log('AMBUSH','Lying up by their road. '+this.ambush.start[1]+' of theirs are coming down it'+(this.ambush.lorry!=null?' with a lorry':'')+'. Nobody fires until it is sprung.');
 };
 /* Sprung: by the leading man reaching the killing ground, by their seeing anybody, or by anybody firing. */
 P.springAmbush=function(why     ){
  const A=this.ambush;if(!A||A.state!=='WAITING')return;
  A.state='SPRUNG';A.sprungAt=this.time;A.why=why;
  A.qrfAt=this.time+TASK.ambush.qrfAfter[0]+this.random()*(TASK.ambush.qrfAfter[1]-TASK.ambush.qrfAfter[0]);
  for(const u of this.units)if(u.team===0&&!u.editorRemoved){u.roeOrder='free';u.roe='free';}
  this.log('AMBUSH','Sprung: '+why+'. Everything opens on the road.');
 };
 const ambushStep=P.step;
 P.step=function(dt     ){
  ambushStep.call(this,dt);
  const A=this.ambush;
  if(!A||this.result)return;
  const party=this.units.filter((u     )=>u.team===1&&A.partyKeys.includes(u.squad)&&!u.editorRemoved);
  const ours=this.units.filter((u     )=>u.team===0&&!u.editorRemoved&&!u.zombie);
  if(A.state==='WAITING'){
   const lead=party.filter((u     )=>u.alive).sort((a     ,b     )=>b.y-a.y)[0];
   if(lead&&Math.abs(lead.y-A.kill.y)<10)this.springAmbush('the leading men are in the killing ground');
   else if(party.some((u     )=>u.alive&&(u.seen||[]).some((id     )=>{const e=this.entity(id);return e&&e.team===0;})))this.springAmbush('they have seen somebody');
   else if(ours.some((u     )=>(u.shotAt??-99)>this.time-1))this.springAmbush('somebody fired');
   else if(party.some((u     )=>u.alive&&(u.suppression||0)>.3))this.springAmbush('they are under fire');
  }
  if(A.state==='SPRUNG'&&!A.qrfIn&&this.time>=A.qrfAt){
   A.qrfIn=true;
   const made=this.addSections(1,TASK.ambush.qrf,{x:A.road[0].x,y:6},{spread:12,intent:'Reaction force: going for the ambush'});
   this.ambush.start[1]+=made.reduce((n     ,s     )=>n+s.men.length,0);
   this.resetCommandNet?.();
   this.log('AMBUSH','Their reaction force is coming down the road: '+made.reduce((n     ,s     )=>n+s.men.length,0)+' men.');
  }
  /* Out: when the party is broken, or the reaction force is close, or it has gone on long enough. */
  if(A.state==='SPRUNG'){
   const down=party.filter((u     )=>!u.alive||u.pw).length/Math.max(1,party.length);
   const qrfClose=A.qrfIn&&this.units.some((u     )=>u.team===1&&u.alive&&!A.partyKeys.includes(u.squad)&&ours.some((o     )=>o.alive&&dist(o,u)<70));
   if(down>=TASK.ambush.broken||qrfClose||this.time-A.sprungAt>TASK.ambush.withdrawAfter){
    A.state='WITHDRAW';A.withdrawAt=this.time;A.broken=down>=TASK.ambush.broken;
    this.log('AMBUSH',(A.broken?'The party is broken.':qrfClose?'Their reaction force is on us.':'Long enough.')+' Out, the way we came.');
   }
  }
 };
 (S.missionHooks??=[]).push(function(           team     ){
  const A=this.ambush;
  if(!A||this.aftermath||this.decided||this.result)return null;
  const tw=this.bases[0]<this.bases[1]?1:-1;
  if(team===0){
   if(A.state==='WITHDRAW')return{type:'WITHDRAW',at:{x:this.bases[0],y:A.kill.y},reason:'Out of the ambush, the way we came'};
   const positions=A.ourKeys.map((k     ,i     )=>{const men=this.units.filter((u     )=>u.squad===k&&u.alive);if(!men.length)return null;
    const c={x:men.reduce((s     ,u     )=>s+u.x,0)/men.length,y:men.reduce((s     ,u     )=>s+u.y,0)/men.length};
    return{id:null,x:c.x,y:c.y,weight:1,name:'the ambush position',face:{x:c.x+tw*60,y:c.y},radius:6};}).filter(Boolean);
   return{type:'DEFEND',reserve:false,positions};
  }
  /* Theirs: down the road until it is sprung; then go to ground and fight it; the reaction force comes on. */
  if(A.state==='WAITING'){
   const end=A.road[A.road.length-1];
   return{type:'CUSTOM',plan(team2     ,free     ,picture     ,tasks     ,why     ){
    for(const q of free)tasks[q.key]=S._newTask?S._newTask('MOVE',{x:end.x,y:end.y},{reason:'Down the road with the resupply'}):{type:'MOVE',at:end};
    why.push('Resupply party moving down the road');
   }};
  }
  return{type:'SEIZE',objectives:[{id:0,x:A.kill.x-tw*24,y:A.kill.y,r:30,weight:1,owner:0,name:'the ambush'}],press:{attackRatio:.6}};
 });
 /* Won if the party was broken and ours got out; lost if ours were cut up or the party went through. */
 const ambushResolve=P.resolveObjectives;
 P.resolveObjectives=function(dt     ){
  const A=this.ambush;
  if(!A||this.aftermath)return ambushResolve.call(this,dt);
  if(this.result||this.decided)return;
  const party=this.units.filter((u     )=>u.team===1&&A.partyKeys.includes(u.squad)&&!u.editorRemoved);
  const ours=this.units.filter((u     )=>u.team===0&&!u.editorRemoved&&!u.zombie);
  const down=party.filter((u     )=>!u.alive||u.pw).length/Math.max(1,party.length);
  const ourDown=ours.filter((u     )=>!u.alive).length/Math.max(1,ours.length);
  const tw=this.bases[0]<this.bases[1]?1:-1;
  const out=ours.filter((u     )=>u.alive&&(tw>0?u.x<this.bases[0]+12:u.x>this.bases[0]-12)).length/Math.max(1,ours.filter((u     )=>u.alive).length);
  const through=party.filter((u     )=>u.alive&&u.y>this.map.h-8).length/Math.max(1,party.length);
  this.capture=down;
  let r=null,why=null;
  if(ourDown>=.6){r='DEFEAT';why='The ambush party has been cut up';}
  else if(A.state==='WAITING'&&through>=.5){r='DEFEAT';why='The party went through: the ambush was never sprung';}
  else if(A.state==='WITHDRAW'&&out>=.75){r=A.broken?'VICTORY':'DRAW';why=A.broken?'The party is broken and we are out':'Out, with the party not broken';}
  else if(this.time>=this.operationLimit){r=A.broken?'DRAW':'DEFEAT';why='Out of darkness'+(A.broken?', the party broken':'');}
  if(!r)return;
  this.result=r;this.endReason=why;
 };
 /* What the campaign is told: the ambush's own figures, and the operation's kind. */
 P.campaignOutcome=function(){
  const out=readBack.call(this);
  if(!out)return out;
  const k=kindOf();
  /* An outpost or an ambush takes no ground: the front holds, with what was done carried on the outcome (as a
     patrol's and a raid's are). Their offensive is a defence of ours, as far as the front is concerned. */
  if(k==='outpost'||k==='ambush'){out.kind=k;out.success=this.result==='VICTORY';out.result='HOLD';out.sector=S.settings.campaign.sector||null;out.duration=this.time;}
  else if(k==='push'){out.kind='push';out.sector=S.settings.campaign.sector||null;out.duration=this.time;}
  else if(k==='offensive'){out.kind='defend';out.task='offensive';out.sector=S.settings.campaign.sector||null;out.duration=this.time;}
  if(this.ambush){
   const party=this.units.filter((u     )=>u.team===1&&this.ambush.partyKeys.includes(u.squad)&&!u.editorRemoved);
   out.ambush={sprung:this.ambush.state!=='WAITING',why:this.ambush.why,broken:!!this.ambush.broken,
    party:party.length,partyDown:party.filter((u     )=>!u.alive||u.pw).length,qrf:this.ambush.qrfIn,
    lorry:this.ambush.lorry!=null?!!(this.vehicles||[]).find((v     )=>v.id===this.ambush.lorry&&(v.hp<=0||v.knockedOut)):null};
  }
  if(this.bigBattle)out.big={kind:this.bigBattle.kind,taken:this.campaignOp?Math.round((this.campaignOp.taken||0)*100)/100:null,
   ours:this.campaignOp?this.campaignOp.start[0]:null,theirs:this.campaignOp?this.campaignOp.start[1]:null};
  return out;
 };
 P.taskStatus=function(){
  if(this.ambush)return{kind:'ambush',state:this.ambush.state,why:this.ambush.why,qrf:this.ambush.qrfIn,qrfIn:this.ambush.qrfAt?Math.max(0,Math.ceil(this.ambush.qrfAt-this.time)):null};
  if(this.bigBattle)return{kind:this.bigBattle.kind,taken:this.campaignOp?this.campaignOp.taken:0,waves:this.bigBattle.waves.map((w     )=>({in:w.in,at:Math.round(w.at)}))};
  return null;
 };
}
})(typeof globalThis!=='undefined'?globalThis:this);
