/* GENERATED from src/group-plan.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* group-plan.js — Neighbourhood 6.3 (Stage 2), O2 and O3: methods and tasks; the townspeople's own guns; groups' fighting
   withdrawals (STAGE2-PLAN.md §5.6; living-organized.md M7, §5.2). Owner: O.

   METHODS BY KNOW-HOW (organized M7). A goal has methods, and which one a group uses is the planner's: the know-how of
   the member who leads in that domain (groups.js's domain leads). S.groupMethods.register(goal, method) (the plan's
   day-one contract) keeps them in the order they are tried; method {name, kind, needs(sim, planner) -> bool, ...}.
   S.groupMethodFor(goal, sim, planner) is the first whose needs he meets. Registered here: FORTIFY (doctrine for a
   soldier or an officer, trades for a builder, naive for anyone: holdout.js's priorities of work) and WITHDRAW (the
   fighting withdrawal of a group that is not a section: below); RESCUE is sortie.js's, and the police methods
   police-ai.js's (O3). Nothing caps a group: it uses what it knows.

   TASKS AND BIDS (organized M7). Open tasks are offered once a second; each free member bids
       bid = competence × 1 / (1 + travel / 30 s) × willingness × (1 − fatigue)
   with competence his group's credit of him in the task's domain (groups.js; carrying also by his strength, P.fit),
   travel his walk to it, willingness from his fear (a frightened man will not take the window nearest the trouble:
   1 − 0.8 × fear there, 1 − 0.2 × fear elsewhere, EST) and fatigue his breath. Children under twelve are offered nothing,
   under sixteen only the watch (a twelve-year-old at a window is a real watcher), the frail nothing heavy. The domain
   lead assigns the highest bid; the man complies by his trust in the lead and his discipline (an officer under his
   sergeant 0.95, family 0.9, others 0.6-0.9 by their tie; EST, organized M7), on a pure die of the man and the task.
   One who will not is passed over for the next. Ten or fewer greedy by bid; work parties of larger groups are Stage 3's.

   THE TOWNSPEOPLE'S OWN GUNS. A person of the register who owns a gun (P.gun: Pew 2023, 32 % of adults) has it at
   home, not in his hands: at a holdout in his own house he fetches it (a task, 20-60 s: the safe, the closet, the
   rounds kept apart, EST). By Pew 2017, of gun owners 72 % own a handgun, 62 % a rifle, 54 % a shotgun; his is drawn in
   those proportions on a pure die (the town's kit: the police faction's pistol, rifle and pump gun stand in for
   them), with one magazine and one spare, or a tube and a box of shells (EST). Armed, he is a civilian with a gun: he
   looks as a man with a gun looks (the men's perception) and fires as anybody fires (the men's stack: fire-modes.js's
   sum, marksmanship, the wounds), at what is on him or coming at his post, his file or his group; otherwise he holds
   his fire. How well he shoots is his: a shop worker is not a soldier (the men's own skill, unchanged).

   GROUPS' FIGHTING WITHDRAWALS (O3, S.groupWithdrawModel; D-S2-7). Living 1b-W gave sections and men the fighting
   withdrawal (withdraw.js). A group that is not a section (townspeople with guns, a mixed band) gets the same picture
   and the same call: its leader reads how many are coming against how many it is putting down (the last half minute,
   judged after ten seconds), its rounds against what a put-down has cost (three to start, EST: 1b-W's), and how many of
   its armed are out of time by their own sums (fire-modes.js), and when the fight cannot be held (more coming than
   going down and at least as many as it has guns; or not the rounds; or half its guns out of time), held for his
   deliberation (2-8 s by his nerve), he calls it. The point is a place the group knows to hold: a holdout one of them
   knows of (their own, or one within 120 m that a member can see or has kin in), else the nearest building away from
   them with the fewest doors (40-70 m off). The unarmed go first, at their own pace (a run with one of them within 12 m),
   and ahead of the guns. The armed peel back by pairs: the members are halved by their competence so each half has its
   share of it; one half covers while the other moves a leg (12 m, or 10 s), then they change. A man whose time is out
   (his sum 'desperate') with one on him shoots it where he stands. It ends inside the building, at its doorway, or with
   time in hand (nothing within 15 m for five seconds), never on a blocked cell (only standable points are chosen), and
   at a holdout they ask in at the door (holdout.js). The section drill (1b-W) and Stage 1's breaking contact are not
   touched: those are soldiers'.

   SWITCHES. S.groupPlanModel (methods, bids, the townspeople's guns), S.groupWithdrawModel (needs 1b-W's
   S.withdrawModel). Off, nothing here runs: no task is bid for, no gun is fetched, no die is drawn. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;

/* ---- the registry (the contract: S.groupMethods.register(goal, method)) ---- */
S.groupMethods=S.groupMethods||{list:{},register(goal     ,method     ){(this.list[goal]||(this.list[goal]=[])).push(method);}};
S.groupMethodFor=function(goal     ,sim     ,planner     ,kind     ){
 const L=S.groupMethods.list[goal]||[];
 for(const m of L){if(kind&&m.kind&&m.kind!==kind)continue;if(!m.needs||m.needs(sim,planner))return m;}
 return null;
};
const knows=(sim     ,u     ,name     )=>!!(u&&sim.town&&u.pid!=null&&S.townHasKnowhow&&S.townHasKnowhow(sim.town,u.pid,name));
S.groupMethods.register('FORTIFY',{name:'doctrine',kind:'town',needs:(sim     ,u     )=>!!u&&(!!u.police||!u.civilian||knows(sim,u,'soldier')||knows(sim,u,'police'))});
S.groupMethods.register('FORTIFY',{name:'trades',kind:'town',needs:(sim     ,u     )=>knows(sim,u,'building')});
S.groupMethods.register('FORTIFY',{name:'naive',kind:'town',needs:()=>true});
S.groupMethods.register('WITHDRAW',{name:'peel by pairs',kind:'town',needs:(sim     ,u     )=>!!u});

const GP=Object.assign(S.groupPlanModel||(S.groupPlanModel={on:true}),{
 travel:30,walk:1.3,
 fear:{near:.8,far:.2,within:12},
 age:{none:12,watchOnly:16},frail:.35,
 comply:{officer:.95,kin:.9,low:.6,high:.9},
 fetch:[20,60],alarm:.5,
 guns:{handgun:.72,rifle:.62,shotgun:.54},           // Pew 2017, of gun owners
 kit:{handgun:{w:'PISTOL',id:'glock17',mags:1},rifle:{w:'RIFLE',id:'ar15p',mags:1},shotgun:{w:'SHOTGUN',id:'r870',shells:20}},
 fight:{near:20,tasks:['post','watch','gate']},
 stats:{offered:0,bids:0,assigned:0,declined:0,fetched:0,armed:{handgun:0,rifle:0,shotgun:0},fired:0}
});
const GW=Object.assign(S.groupWithdrawModel||(S.groupWithdrawModel={on:true}),{
 picture:{close:35,engaged:20,window:30,judge:10,lag:[2,8],rpd:3},
 point:{known:120,see:60,tie:.3,near:40,far:70,dirs:12},
 leg:12,legTime:10,cover:{within:12},end:{quiet:15,still:5,arrive:6},most:180,
 stats:{called:0,legs:0,ended:{inside:0,gap:0,time:0,most:0},unarmedFirst:0,armedFirst:0,lost:0,came:0,toHoldout:0,toBuilding:0}
});
const wdOn=()=>GW.on===true&&GP.on===true&&S.withdrawModel&&S.withdrawModel.on===true;

/* The register's columns, when the battle has a town of them (a stand-in's people have none). */
const regOf=(sim     )=>{const T=sim.town,PP=T&&T.reg&&T.reg.persons;return PP&&!Array.isArray(PP)&&PP.gun&&PP.age?PP:null;};
/* ---- bids ---- */
function competence(sim     ,H     ,u     ,kind     ){
 const T=sim.town,PP=T?T.reg.persons:null;
 if(!PP||u.pid==null)return u.police||!u.civilian?.8:.3;
 const G=S.townGroupOf(T,u.pid),c=G&&G.competence[u.pid]||{};
 if(kind==='carry')return(.3+(c.fortify||0))*clamp(PP.fit[u.pid],.2,1.2);
 if(kind==='gate')return .3+Math.max(c.people||0,c.medical||0);
 if(kind==='watch')return .4+.5*(c.fight||0)+.2*(c.people||0);
 return .3+(c.fight||0);
}
function eligible(sim     ,u     ,kind     ){
 const T=sim.town;if(!T||u.pid==null)return true;
 const PP=T.reg.persons,age=PP.age[u.pid];
 if(age<GP.age.none)return false;
 if(age<GP.age.watchOnly)return kind==='watch';
 if(kind==='carry'&&PP.fit[u.pid]<GP.frail)return false;
 return true;
}
function compliance(sim     ,lead     ,u     ){
 if(!lead||lead===u)return 1;
 if(u.police&&lead.police)return GP.comply.officer;
 const T=sim.town;if(!T||u.pid==null||lead.pid==null)return GP.comply.high;
 const tie=S.townTie?S.townTie(T,lead.pid,u.pid):0;
 if(tie>=.6)return GP.comply.kin;
 return GP.comply.low+(GP.comply.high-GP.comply.low)*Math.min(1,tie/.6);
}
/* The member who takes a task: the lead's pick of the bids, complied with or passed over. */
P.groupPick=function(H     ,cands     ,kind     ,at     ){
 if(GP.on!==true)return cands[0]||null;
 const thr=H.full&&H.full.alerted?H.full.alerted:H.threat;
 const near=!!(thr&&at&&Math.hypot(at.x-thr.x,at.y-thr.y)<GP.fear.within);
 const bids=[];
 for(const u of cands){
  if(!eligible(this,u,kind))continue;
  const travel=at?dist(u,at)/GP.walk:0,fear=u.civ?clamp(u.civ.fear||0,0,1):0;
  const will=1-(near?GP.fear.near:GP.fear.far)*fear,fat=u.civ?1-clamp(u.civ.wind??1,0,1):clamp(u.fatigue||0,0,1);
  bids.push({u,b:competence(this,H,u,kind)/(1+travel/GP.travel)*will*(1-fat)});GP.stats.bids++;
 }
 if(!bids.length)return null;
 GP.stats.offered++;
 bids.sort((a,c)=>c.b-a.b||a.u.id-c.u.id);
 const lead=H.full&&H.full.planner!=null?this.entity?.(H.full.planner):null;
 const serial=(H.full?H.full.asked=(H.full.asked||0)+1:0);
 const seed=this.town?this.town.seed:(this.operationSeed||this.seed||1);
 for(const x of bids){
  if(S.livingDice(seed,0x37000000+x.u.id,serial)<compliance(this,lead,x.u)){GP.stats.assigned++;return x.u;}
  GP.stats.declined++;
 }
 return null;
};

/* ---- the townspeople's own guns ---- */
function gunKind(seed     ,pid     ){
 const G=GP.guns,tot=G.handgun+G.rifle+G.shotgun,d=S.livingDice(seed,0x38000000+pid,1)*tot;
 return d<G.handgun?'handgun':d<G.handgun+G.rifle?'rifle':'shotgun';
}
/* How long his gun takes him: 20-60 s (EST), or, with civ-arms.js's S.civArmsModel on, how the house keeps it. */
function fetchUntil(sim     ,u     ,pid     ){
 if(S.civArmsModel&&S.civArmsModel.on===true&&sim.civArmsFetchTime){const t=sim.civArmsFetchTime(u);if(t!=null)return sim.time+t;}
 const g=GP.fetch;return sim.time+g[0]+(g[1]-g[0])*S.livingDice(sim.town.seed,0x38000000+pid,2);
}
P.groupArmUp=function(H     ,men     ){
 if(GP.on!==true||!regOf(this))return;
 const T=this.town,PP=T.reg.persons;
 /* His gun is at his home: a household holding its own house (holdout.js started it at their seat, not elsewhere). */
 const TG=H.full&&H.full.tg!=null?T.reg.groups[H.full.tg]:null;
 if(!TG||TG.kind!=='household'||H.full.from!=null)return;
 for(const u of men){
  if(u.townArmed||u.pid==null||!(PP.gun[u.pid]>0)||PP.age[u.pid]<18||!u.hold||u.hold.task||PP.hh[u.pid]!==TG.hh)continue;
  const until=fetchUntil(this,u,u.pid);
  u.hold.task={kind:'fetch',at:{x:u.x,y:u.y},until,phase:'fetch'};
 }
};
P.groupArm=function(u     ){
 const T=this.town;if(!T||u.pid==null)return false;
 const kind=gunKind(T.seed,u.pid),K=GP.kit[kind];
 /* A handgun is his own (pistols.js S.civHandgunOf: the town's mix, an officer's duty pistol); the Glock 17 with that
    switch off. */
 const PP=T.reg&&T.reg.persons,sworn=!!(PP&&PP.skills&&S.townSkills&&PP.skills[u.pid]&S.townSkills.police);
 const id=kind==='handgun'&&S.civHandgunOf?S.civHandgunOf(T,u.pid,sworn):K.id;
 const prev=u.weapon;u.weapon=K.w;
 if(id!==K.id)u.ownPistol=id;
 if(!this.equipWeapon||!this.equipWeapon(u,id)){u.weapon=prev;u.ownPistol=undefined;u.gpNoGun=true;return false;}
 const w=S.weaponProfiles[id];
 if(K.shells){u.rounds=w.magazine;u.magazines=[{rounds:5,size:5},{rounds:5,size:5},{rounds:5,size:5},{rounds:5,size:5}];}
 else if(w.revolver){u.rounds=w.magazine;u.magazines=[{rounds:w.magazine,size:w.magazine,loose:true}];}   // a cylinder's worth loose
 else{u.rounds=w.magazine;u.magazines=Array.from({length:K.mags},()=>({rounds:w.magazine,size:w.magazine}));}
 u.spareMagazines=[];this.syncReserve?.(u);
 u.noFirearm=false;u.meleeArm=K.w==='PISTOL'?'hands':'butt';
 if(u.routine)u.routine.unarmed=false;
 u.townArmed={kind,gun:id,at:this.time};
 u.roe='hold';u.roeOrder='hold';
 GP.stats.fetched++;GP.stats.armed[kind]++;
 this.log?.('TOWN',((this.ensurePerson?.(u)||{}).name||'A man')+' has his '+(kind==='handgun'?(w.pistol?w.name:'pistol'):kind)+' from the house.');
 return true;
};
/* Whether he should be looking and firing: at a post, a watch or the door; in a withdrawal; or one coming at him. */
function inFight(sim     ,u     ){
 if(u.hold&&u.hold.task&&GP.fight.tasks.includes(u.hold.task.kind))return true;
 if(u.gpWd)return true;
 let near=false;
 const look=(z     )=>{if(near||!z.alive||!z.zombie||z.dead)return;if(Math.abs(z.x-u.x)<GP.fight.near&&Math.abs(z.y-u.y)<GP.fight.near&&Math.hypot(z.x-u.x,z.y-u.y)<GP.fight.near)near=true;};
 if(sim.forInfectedNear)sim.forInfectedNear(u.x,u.y,GP.fight.near,look);else for(const z of sim.units)look(z);
 return near;
}

P.groupInDanger=function(u     ){
 let near=false;const look=(z     )=>{if(!near&&z.alive&&z.zombie&&!z.dead&&Math.abs(z.x-u.x)<4&&Math.abs(z.y-u.y)<4)near=true;};
 if(this.forInfectedNear)this.forInfectedNear(u.x,u.y,4,look);else for(const z of this.units)look(z);
 return near||!!(u.melee&&u.melee.grappledBy!=null);
};
/* ---- the work and the fight, before the person's own think ---- */
const inner=P.thinkUnit;
P.thinkUnit=function(u     ){
 if(GP.on===true&&u&&u.civilian&&u.alive&&!u.zombie&&!u.dead&&!u.incapacitated){
  const t=u.hold&&u.hold.task;
  if(t&&t.kind==='fetch'&&this.groupInDanger(u))u.hold.task=null;
  else if(t&&t.kind==='fetch'){
   u.path=[];u.intent='Getting his gun out of the house';
   if(this.time>=t.until){this.groupArm(u);u.hold.task=null;}
   return;
  }
  /* A gun owner at home who is frightened gets his gun before he does anything else (EST: alarm past 0.5). */
  if(!u.townArmed&&!u.gpNoGun&&!u.hold&&u.pid!=null&&regOf(this)&&u.pid<this.town.reg.count){
   if(u.gpFetch){
    if(this.groupInDanger(u))u.gpFetch=null;
    else{u.path=[];u.intent='Getting his gun out of the house';if(this.time>=u.gpFetch.until){this.groupArm(u);u.gpFetch=null;}return;}
   }else if(this.time>=(u.gpGunAt||0)){
    u.gpGunAt=this.time+5;
    const T=this.town,PP=T.reg.persons,pid=u.pid;
    if(PP.gun[pid]>0&&PP.age[pid]>=18&&PP.tier[pid]===0&&S.townPlaceOf(T,pid)===S.townHomeKey(T,pid)&&this.indoors&&this.indoors(u)&&S.townView(T,pid,T.clock.at0+this.time).alarm>GP.alarm&&!this.groupInDanger(u)){
     u.gpFetch={until:fetchUntil(this,u,pid)};return;
    }
   }
  }
  if(u.townArmed){
   const f=inFight(this,u);
   if(f&&this.perceive)this.perceive(u);else if(!f)u.seen=[];
   u.roe=f&&((u.rounds||0)+(u.reserveRounds||0))>0?'free':'hold';u.roeOrder=u.roe;
  }
  if(u.gpWd&&wdOn()&&this.groupWdMan(u))return;
 }
 return inner.call(this,u);
};

/* ---- groups' fighting withdrawals (O3) ---- */
const able=(u     )=>u&&u.alive&&!u.zombie&&!u.dead&&!u.incapacitated&&!u.lifted&&!u.editorRemoved;
function walking(u     ,run     ){if(u.civ){u.civ.speed=Math.max(u.civ.speed||0,(run?2.4:1.3)*(u.civ.fit||.8));u.civ.pace=run?'run':'walk';u.pace=u.civ.pace;}}
/* The picture its leader reads: on the group's members on the map, once a second. */
P.groupWdPicture=function(G     ,men     ,armed     ){
 const W=G.gpWd||(G.gpWd={seen:new Map(),since:this.time,callAt:null,firedAt:null});
 const Pc=GW.picture;let coming=0;const now=new Set();
 for(const u of men){
  const R=this.wdRead?this.wdRead(u):null;if(!R)continue;
  for(const th of R.list){if(!th.v||th.v.id==null||th.v.id>=4294967296)continue;now.add(th.v.id);if(th.d<Pc.engaged&&!W.seen.has(th.v.id))W.seen.set(th.v.id,{t:this.time,z:th.v});}
  coming=Math.max(coming,R.n);
 }
 let arrivals=0,downs=0;
 for(const [id,s] of W.seen){if(this.time-s.t>Pc.window){W.seen.delete(id);continue;}arrivals++;if(!s.z.alive||s.z.dead||s.z.incapacitated)downs++;}
 let out=0,rounds=0;
 for(const u of armed){
  rounds+=(u.rounds||0)+(u.reserveRounds||0);
  const R=this.wdRead?this.wdRead(u):null;
  if(R&&R.near&&R.near.v&&R.near.v.zombie&&this.zFirePlan){const pl=this.zFirePlan(u,R.near.v);if(pl.why==='desperate'||pl.why==='running')out++;}
 }
 return{coming:Math.max(coming,now.size),arrivals,downs,out,rounds};
};
/* Where to: a holdout one of them knows, else a building away from them with few doors. */
P.groupWdPoint=function(G     ,men     ,c     ,away     ){
 const T=this.town,Pt=GW.point;
 let best=null,bs=-Infinity;
 for(const H of this.holdouts||[]){
  if(H.ended)continue;const b=this.buildings.find((x     )=>x.id===H.b);if(!b)continue;
  const d=Math.hypot(b.x-c.x,b.y-c.y);if(d>Pt.known)continue;
  const own=H.full&&H.full.tg===G.id;
  const known=own||men.some((u     )=>Math.hypot(u.x-b.x,u.y-b.y)<Pt.see)||T&&H.members.some((id     )=>{const v=this.entity?.(id);return v&&v.pid!=null&&G.members.some((m     )=>S.townTie&&S.townTie(T,m,v.pid)>=Pt.tie);});
  if(!known)continue;
  if(away&&((b.x-c.x)*(away.x-c.x)+(b.y-c.y)*(away.y-c.y))/(d*Math.hypot(away.x-c.x,away.y-c.y)||1)>.7&&d>10)continue;
  const s=(own?2:1)-d/Pt.known;if(s>bs){bs=s;best={b,H};}
 }
 if(!best){
  for(const b of this.buildings){
   const ext=(b.doors||[]).filter((x     )=>x.exterior);if(!ext.length||!b.rooms||!b.rooms.length||b.ruined)continue;
   const d=Math.hypot(b.x-c.x,b.y-c.y);if(d<Pt.near*.5||d>Pt.far)continue;
   const ad=away?((b.x-c.x)*(c.x-away.x)+(b.y-c.y)*(c.y-away.y))/(d*Math.hypot(c.x-away.x,c.y-away.y)||1):0;
   if(ad<0)continue;
   const s=ad-.3*ext.length-d/Pt.far;if(s>bs){bs=s;best={b,H:null};}
  }
 }
 if(!best)return null;
 const b=best.b,ext=(b.doors||[]).filter((x     )=>x.exterior).sort((a     ,o     )=>Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(o.x-c.x,o.y-c.y))[0];
 const out=this.standable?this.standable({x:ext.x+(ext.x-b.x>0?1:-1)*(ext.axis==='v'?1.2:0),y:ext.y+(ext.y-b.y>0?1:-1)*(ext.axis==='h'?1.2:0)},.35):{x:ext.x,y:ext.y};
 const inside=this.standable?this.standable({x:b.x,y:b.y},.35):{x:b.x,y:b.y};
 return{b:b.id,hid:best.H?best.H.id:null,door:{x:ext.x,y:ext.y},at:out||{x:ext.x,y:ext.y},in:inside};
};
/* The leader's call, once a second. */
P.groupWdStep=function(){
 const T=this.town;if(!T||!wdOn()||!this.outbreak)return;
 const PP=T.reg.persons,seen=new Set();
 for(const id of this.outbreak.civilians){
  const u=this.unitById(id);if(!able(u)||!u.townArmed||u.pid==null||u.hold)continue;
  const G=S.townGroupOf(T,u.pid);if(!G||seen.has(G.id))continue;seen.add(G.id);
  const men=G.members.map((m     )=>PP.tier[m]===0?this.unitOf(m):null).filter((v     )=>able(v)&&!v.hold&&Math.hypot(v.x-u.x,v.y-u.y)<GW.picture.close);
  const armed=men.filter((v     )=>v.townArmed);
  const W=G.gpWd||(G.gpWd={seen:new Map(),since:this.time,callAt:null,firedAt:null});
  if(W.on){this.groupWdRun(G,W,men,armed);continue;}
  const pic=this.groupWdPicture(G,men,armed);
  if(!pic.coming){W.callAt=null;W.since=this.time;continue;}
  const judged=this.time-W.since>=GW.picture.judge;
  const rpd=pic.downs?Math.max(1,(W.fired||0)/pic.downs):GW.picture.rpd;
  const cannot=judged&&(pic.arrivals>pic.downs&&pic.coming>=armed.length)||pic.rounds<rpd*pic.coming||armed.length&&pic.out*2>=armed.length;
  if(!cannot){W.callAt=null;continue;}
  const lead=G.leader>=0?this.unitOf(G.leader):null,nerve=lead&&lead.civ?lead.civ.nerve:.5;
  const lag=GW.picture.lag[0]+(GW.picture.lag[1]-GW.picture.lag[0])*(1-clamp(nerve,0,1));
  if(W.callAt==null){W.callAt=this.time+lag;continue;}
  if(this.time<W.callAt)continue;
  /* Called. */
  let cx=0,cy=0;for(const v of men){cx+=v.x;cy+=v.y;}const c={x:cx/men.length,y:cy/men.length};
  let tx=0,ty=0,n=0;for(const v of armed){const R=this.wdRead(v);if(R&&R.n){tx+=R.cx;ty+=R.cy;n++;}}
  const away=n?{x:tx/n,y:ty/n}:null;
  const pt=this.groupWdPoint(G,men,c,away);if(!pt){W.callAt=null;continue;}
  W.on=true;W.at=this.time;W.pt=pt;W.half=0;W.legAt=this.time;W.away=away;W.quietAt=null;W.lost0=G.members.filter((m     )=>PP.state[m]>S.townStates.well).length;W.came0=W.seen.size;
  const sorted=armed.slice().sort((a     ,b     )=>competence(this,null,b,'post')-competence(this,null,a,'post')||a.id-b.id);
  sorted.forEach((v     ,i     )=>{v.gpWd={g:G.id,half:i%2===0?(Math.floor(i/2)%2):(1-Math.floor(i/2)%2),armed:true};});
  for(const v of men)if(!v.townArmed)v.gpWd={g:G.id,half:-1,armed:false};
  GW.stats.called++;pt.hid!=null?GW.stats.toHoldout++:GW.stats.toBuilding++;
  this.log?.('TOWN','"Back to the '+((this.buildings.find((x     )=>x.id===pt.b)||{}).kind||'building')+', the kids first! We cover you!"');
 }
};
P.groupWdRun=function(G     ,W     ,men     ,armed     ){
 const b=this.buildings.find((x     )=>x.id===W.pt.b);
 /* Every man of it there, or nothing coming for a while: it is over. */
 let near=Infinity;for(const v of men){const R=this.wdRead(v);if(R&&R.near)near=Math.min(near,R.near.d);}
 if(near>GW.end.quiet){if(W.quietAt==null)W.quietAt=this.time;}else W.quietAt=null;
 const there=(v     )=>b&&Math.abs(v.x-b.x)<b.w/2+GW.end.arrive&&Math.abs(v.y-b.y)<b.d/2+GW.end.arrive;
 const done=men.every(there)?'inside':W.quietAt!=null&&this.time-W.quietAt>=GW.end.still?'time':this.time-W.at>GW.most?'most':null;
 if(done||!men.length){
  GW.stats.ended[done==='inside'&&men.some((v     )=>!(this.indoors&&this.indoors(v)))?'gap':done||'most']++;
  const PP=this.town.reg.persons;
  GW.stats.lost+=Math.max(0,G.members.filter((m     )=>PP.state[m]>S.townStates.well).length-W.lost0);GW.stats.came+=Math.max(0,W.seen.size);
  for(const v of men){v.gpWd=null;if(W.pt.hid!=null)v.o2to=W.pt.hid;}
  W.on=false;W.since=this.time;W.callAt=null;return;
 }
 /* Who reached it first (the unarmed, if the drill works). */
 if(!W.first){const f=men.find((v     )=>there(v));if(f){W.first=f.townArmed?'armed':'unarmed';GW.stats[f.townArmed?'armedFirst':'unarmedFirst']++;}}
 /* The legs: the moving half goes a leg; then the other. */
 const movers=armed.filter((v     )=>v.gpWd&&v.gpWd.half===W.half&&!there(v));
 const legDone=this.time-W.legAt>GW.legTime||movers.every((v     )=>!v.gpWd.legTo||dist(v,v.gpWd.legTo)<1.5);
 if(legDone){
  W.half=1-W.half;W.legAt=this.time;GW.stats.legs++;
  for(const v of armed){if(!v.gpWd)continue;v.gpWd.legTo=null;}
  for(const v of armed){if(!v.gpWd||v.gpWd.half!==W.half)continue;
   const to=W.pt.at,d=dist(v,to),k=Math.min(1,GW.leg/(d||1));
   const q={x:v.x+(to.x-v.x)*k,y:v.y+(to.y-v.y)*k},p=this.standable?this.standable(q,.35):q;
   v.gpWd.legTo=p&&!this.blocked(p.x,p.y,.3)?{x:p.x,y:p.y}:{x:to.x,y:to.y};}
 }
};
/* Each man of it, on his own think. */
P.groupWdMan=function(u     ){
 const T=this.town,G=T&&u.pid!=null?S.townGroupOf(T,u.pid):null,W=G&&G.gpWd;
 if(!W||!W.on||!W.pt){u.gpWd=null;return false;}
 const R=this.wdRead?this.wdRead(u):null,nearD=R&&R.near?R.near.d:Infinity;
 const b=this.buildings.find((x     )=>x.id===W.pt.b);
 const goal=b&&dist(u,W.pt.at)<2.5?W.pt.in:W.pt.at;
 if(!u.gpWd.armed){
  /* The unarmed go ahead, under the guns, at their own pace; running with one close. */
  walking(u,nearD<GW.cover.within);
  if(!u.path||!u.path.length||this.time>(u.gpWd.pathAt||0)){u.gpWd.pathAt=this.time+2;u.path=this.pathTo(u,goal);}
  u.intent='Going ahead to the '+((b||{}).kind||'building')+': the guns cover us';
  return true;
 }
 /* Armed: one with it on him he shoots where he stands. */
 if(nearD<2.6){u.path=[];u.intent='Falling back: one is on him';return true;}
 if(u.gpWd.half===W.half&&u.gpWd.legTo){
  walking(u,nearD<GW.cover.within);
  const to=b&&dist(u,W.pt.at)<4?W.pt.in:u.gpWd.legTo;
  if(dist(u,to)>1.2){if(!u.path||!u.path.length||this.time>(u.gpWd.pathAt||0)){u.gpWd.pathAt=this.time+2;u.path=this.pathTo(u,to);}}else u.path=[];
  u.intent='Falling back a leg: the others cover';
  return true;
 }
 u.path=[];u.posture='stand';
 if(R&&R.near)u.angle=CinderDMath.atan2(R.near.v.y-u.y,R.near.v.x-u.x);
 u.intent='Covering the others back';
 return true;
};
if(S.onStepEnd)S.onStepEnd('groupPlan',function(         ){
 if(!wdOn()||!this.town)return;
 if(Math.floor(this.time)===this._gpSec)return;this._gpSec=Math.floor(this.time);
 this.groupWdStep();
});
/* The rounds a group fires, for what a put-down costs it. */
const shoot0=P.shoot;
P.shoot=function(u     ,target     ){
 const n0=this.stats.shots;const r=shoot0.call(this,u,target);
 if(GP.on===true&&u&&u.townArmed&&this.stats.shots>n0){GP.stats.fired++;const T=this.town;const G=T&&u.pid!=null?S.townGroupOf(T,u.pid):null;if(G&&G.gpWd)G.gpWd.fired=(G.gpWd.fired||0)+(this.stats.shots-n0);}
 return r;
};
/* The method holdout.js takes is the planner's, from the registry. */
const methodBase=P.holdoutMethodOf;
if(methodBase)P.holdoutMethodOf=function(planner     ){
 if(GP.on!==true)return methodBase.call(this,planner);
 const m=S.groupMethodFor('FORTIFY',this,planner,'town');return m?m.name:'naive';
};
})();
