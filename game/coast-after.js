/* GENERATED from src/coast-after.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The field after (The Parish 7.0, builder F; HOUSEHOLD-ROGUE.md §7.3, §7.4, §11.2). Under S.coastAfterModel (parts strip,
   carry, clock), in S.coastSwitches, and only in a coast fight (sim.coast, coast-fights.js). Off, a coast fight ends when its
   resolve finds a side gone, as the yard's fights end.

   A fight's end is not the end of the window. When one side has nobody up in it (down, dead, yielded or gone), the window steps
   on as the field after, the same headless as on the page: mode-duel.js's step stops at a result, so the mode holds its own
   result until the after is done. The victors act by their own minds and the standing orders, each order a weight in his own
   valuation, kept as far as his nerve lets him (a frightened novice will not kneel over a body with the hamlets coming):
   - THE YIELDED a man heard and nobody stopped for are taken: one walks to him and takes his faith.
   - THE DOWN AND ALIVE: each victor near one weighs him. His own he tends (THE DOWN: TEND OURS): medical.js's drag and carry,
     its destination the household's road out (P.dragDestination, wrapped). Theirs he takes when what he believes the man is
     worth is worth a guard (S.coastWorth against EST 10 l.t.) and the order says so (TAKE THEIRS WORTH TAKING); else he leaves
     him. Finishing a down man is not built (an open question, §19 Q1).
   - STRIPPING (STRIP WHAT WE CAN CARRY): arming.js's P.armingStrip on a body lying down, knelt at it, slower than arming, some
     pieces only once he is rolled; each piece goes to the ground and he takes it up into what he carries if he can bear it
     (EST 25 kg over his own harness and weapon), else it lies. His weapon and his purse go with it as PLUNDER allows (none; the
     custom: the dead's; everything: the taken's too). Each thing is an item with its provenance: whose, taken by whom, where,
     when, its mass and the measure it was made to.
   - WHAT HE CARRIES is u.carry in Remains' shape ({items [{id, kind, n, kg, L, site, state}], kg, L}), its mass into u.duelLoad,
     so his walk, his breath and his grip feel it; nothing says a laden man is slower.
   - THE CLOCK: the hue and cry walking in (coast-fights.js's arrivals) and the light. A man of theirs on his feet in the window
     again makes it a fight again: the acts stop, and the after starts again when that side is gone again. The household's best
     judge (hold.js's measure: training, discipline, composure) reckons when the hamlets come from the bell's minute (EST 2 min
     to rouse them and 300 m at a walk); below .45 of it he does not reckon and they stay until they come.
   - It ends when the victors are out by the road (ENOUGH: HOME, P.coastEnough; their own reckoning of the arrivals; the light),
     or nothing is left worth the time. Then the result is set.

   THE CONTRACT
   S.coastAfterModel {on, parts {strip, carry, clock}, n, stats}
   P.coastAfterBegin(win) -> bool (the after began)   P.coastAfterStep(o0, o1)   P.coastAct(u) -> bool   P.coastEnough()
   sim.coast.after = {at, win, team, home, again, reckon, until, taken [...], tended [...], leftDown [...], stripped, ended, why}
   u.coast.act = {kind ('faith'|'take'|'tend'|'strip'|'plunder'|'home'), of, t}; u.carry */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S,clamp}=root.CinderSim,P=S.prototype;
const DM=()=>root.CinderDMath;
const AM=S.coastAfterModel||(S.coastAfterModel={on:true});
AM.parts=Object.assign({strip:true,carry:true,clock:true},AM.parts||{});
for(const L of [S.coastSwitches||(S.coastSwitches=[]),S.livingSwitches||(S.livingSwitches=[])])if(!L.includes('coastAfterModel'))L.push('coastAfterModel');
const aon=()=>AM.on===true&&S.coastFightModel&&S.coastFightModel.on===true;
const alive=(u     )=>!!(u&&u.alive&&!u.dead&&!u.editorRemoved);
const up=(u     )=>alive(u)&&!u.incapacitated;
const gone=(u     )=>!!(u&&u.coastLeave&&u.coastLeave.out!=null);
const r2=(x     )=>Math.round(x*100)/100;
const N=AM.n=Object.assign(AM.n||{},{
 every:.5,reach:40,at:1.3,kneel:1.5,worth:10,carry:25,fear:.6,green:.25,judge:.45,rouse:120,hamlet:300,pace:1.5,margin:20,give:30,
 light:3600,quiet:20,load:150,homeCap:600,standOff:120,   // s: the longest drag (EST: 70 m at a drag's half metre a second, and the lift)
 purse:{ecuyer:240,lord:240,squire:120,servant:12,laboureur:30,cottager:6},   // (7.0 integration: the run's statuses, lord and squire)     // s; m; l.t.; kg; ...; s; m; m/s; s; s; s; pence
 stats:{afters:0,again:0,taken:0,tended:0,left:0,strips:0,pieces:0,weapons:0,purses:0,home:0}
});
AM.stats=N.stats;

/* ---- begin, step, end ------------------------------------------------------------------------------------------------ */
P.coastAfterBegin=function(win     ){
 const C=this.coast;if(!C||!aon())return false;
 const t=this.time,lead=this.coastJudge(win);
 const B=C.bell;let reckon=Infinity;
 /* (the hue and cry comes against the household: only its men have the hamlets to reckon with) */
 if(AM.parts.clock&&B&&lead&&lead.q>=N.judge&&C.arrivals.length&&win===C.team)reckon=B.at+N.rouse+N.hamlet/N.pace;
 C.after={at:r2(t),win,team:win,mine:win===C.team,home:false,homeAt:null,again:0,inFight:false,reckon,until:t+(C.lightLeft||N.light),
  taken:[],tended:[],leftDown:[],stripped:0,ended:null,why:null,claims:{},next:t,seen:new Set(),skip:new Set(),tries:{},idleSince:null};
 N.stats.afters++;
 /* a man of theirs already dragging one of his own somewhere (medical.js's cover, picked in the fight) sets him down and
    picks him up again for the road out (P.dragDestination, below): the cover was against men who have gone */
 for(const u of this.units)if(u.team===win&&u.dragging!=null&&this.dropCasualty)this.dropCasualty(u,'Set him down');
 if(this.log)this.log('THE FIELD AFTER',(win===C.team?'The household has the field':'The other side has the field')+(isFinite(reckon)?'. '+lead.name+' reckons the hamlets are here in about '+Math.max(0,Math.round((reckon-t)/60))+' min.':'.'));
 return true;
};
P.coastJudge=function(team     ){
 let best=null;for(const u of this.units){if(u.team!==team||!up(u)||gone(u))continue;const q=S.holdQuality?S.holdQuality(this,u):.3;if(!best||q>best.q+1e-9)best={u,q,name:this.ensurePerson?this.ensurePerson(u).name:'Their best man'};}
 return best;
};
P.coastAfterStep=function(o0     ,o1     ){
 const C=this.coast,A=C.after,t=this.time;
 const beaten=A.win===0?o1:o0,winners=A.win===0?o0:o1;
 /* (7.0.1) gone home by now: a victor who cannot find his way out of the window (a route about a corner it cannot round)
    held the field after open for ever, and the fight never ended (EST: twice the five minutes a 300 m window takes at a walk) */
 if(A.home&&A.homeAt!=null&&t-A.homeAt>=N.homeCap){this.coastAfterEnd(A.why||'Home.');return;}
 /* the victors gone from the window: home by the road (the after done), or down and gone in a fight again (lost) */
 if(winners){const home=this.units.some((u     )=>u.team===A.win&&gone(u)&&u.coastLeave.home);
  if(home)this.coastAfterEnd(A.why||'Home.');
  else this.coastAfterEnd(null,beaten?'DRAW':A.win===0?'DEFEAT':'VICTORY',!beaten);
  return;}
 /* (7.0.1) the light and the victors' own reckoning of the arrivals hold in a fight again too. They were read only when
    none of the beaten was on his feet, so one villager standing off out of sight of them kept the field after open for
    ever: world 1188's night raid stood 'in a fighting position, watching' from 29 s to the run's end at 6000 s */
 if(!A.home&&t>=A.until)this.coastEnough('the light');
 else if(!A.home&&t>=A.reckon-N.margin)this.coastEnough('their own reckoning: the hamlets will be here');
 /* the beaten side has a man on his feet in the window again (the hue and cry come in): a fight again */
 if(!beaten){if(!A.inFight){A.inFight=true;A.again++;N.stats.again++;A.closeAt=t;for(const u of this.units)if(u.coast&&u.coast.act)this.coastActStop(u);
   if(this.log)this.log('THE FIELD AFTER','More of them come in: it is a fight again.');}
  /* (7.0.1) a fight again that nobody closes (none of either side on his feet within 15 m of one of the other's for two
     minutes, as the fight's own stand-off reckons it, EST) is over: the victors have the field, and the beaten man off
     at the edge is let be */
  const tick=t>=A.next;if(tick)A.next=t+N.every;
  if(tick){let near=false;
   for(const u of this.units){if(u.team!==A.win||!up(u)||gone(u))continue;for(const v of this.units)if(v.team!==A.win&&up(v)&&!gone(v)&&Math.hypot(v.x-u.x,v.y-u.y)<15){near=true;break;}if(near)break;}
   if(near||A.closeAt==null)A.closeAt=t;
   else if(t-A.closeAt>=N.standOff){A.closeAt=t;if(A.mine){if(!A.home)this.coastEnough('nobody near enough to fight');}else{this.coastAfterEnd('they have their own to see to');return;}}}
  /* going home, they go on: a man with none of them on him keeps to the road (a fighting withdrawal, not a new fight) */
  if(A.home&&tick){const H=C.homes[A.win]||C.home;
   for(const u of this.units){if(u.team!==A.win||!up(u)||gone(u)||u.coastLeave||!u.coast)continue;
    let near=false;for(const v of this.units)if(v.team!==u.team&&up(v)&&Math.hypot(v.x-u.x,v.y-u.y)<6){near=true;break;}
    if(!near)u.coastLeave={exit:H.i!=null?H.i:0,since:r2(t),out:null,run:false,home:true};}}
  return;}
 if(A.inFight){A.inFight=false;if(this.log)this.log('THE FIELD AFTER','They are gone again.');}
 if(t<A.next)return;A.next=t+N.every;
 /* his own down being carried (by this file's act, or medical.js's own care) are tended */
 for(const u of this.units)if(u.team===A.win&&DOWN(u)&&u.draggedBy!=null&&u.coast&&!A.tended.includes(u.coast.pid)){A.tended.push(u.coast.pid);N.stats.tended++;}
 /* (the light, and the victors' own reckoning of the arrivals: above, in a fight again or not) */
 const vic=this.units.filter((u     )=>u.team===A.win&&up(u)&&!gone(u)&&u.coast&&!lame(u)&&!u.broken);
 let busy=0;
 for(const u of vic){
  /* a man who has not moved half a metre in ten seconds, and is not knelt to an act, is not busy whatever he holds (a carry
     medical.js cannot route, a body he cannot reach): he lets go of it */
  const P0=u.coast.prog;if(!P0||Math.hypot(u.x-P0.x,u.y-P0.y)>.5)u.coast.prog={x:u.x,y:u.y,t};
  const care=u.treating!=null;   // (medical.js's own care of a man: a dressing, a splint, knelt at him)
  const still=!!(P0&&t-P0.t>10&&!u.arming&&!care&&!(u.coast.act&&u.coast.act.phase!=='go'));
  if(still){u.coast.stuck=(u.coast.stuck|0)+1;
   if(u.dragging!=null){A.skip.add(u.dragging);if(this.dropCasualty)this.dropCasualty(u,'Set him down');}
   if(u.coast.act){A.skip.add(u.coast.act.of);this.coastActStop(u);}
   u.coast.prog={x:u.x,y:u.y,t};}
  /* (medical.js's own care picks a man up again when this lets go of him: a man twice stuck with a load is not busy with it,
     or a drag that cannot be routed keeps the field after open until dark: raid seed 2, two villagers, five minutes) */
  const load=u.dragging!=null||u.carryingFor!=null;if(!load)u.coast.loadAt=null;else if(u.coast.loadAt==null)u.coast.loadAt=t;
  /* (and a load carried longer than the longest carry across a window this size is not getting anywhere: it sways about a
     corner it cannot round) */
  const going=load&&(u.coast.stuck|0)<2&&t-u.coast.loadAt<N.load;
  /* (7.0 integration) when the other side has the field it is on its own ground: its care of its own goes on after the
     window closes (they are carried into the houses, not out by the road), so only what it does to the household's men
     holds the field after open. In the first raids on G's land the parish dragged its wounded about for half an hour. */
  if(!A.mine&&(care||load||u.coast.act&&u.coast.act.kind==='tend')&&!(u.coast.act&&u.coast.act.kind!=='tend'))continue;
  if(!still&&(care||u.coast.act||u.coastLeave||u.arming||going)){busy++;continue;}
  if(this.coastChoose(u))busy++;}
 /* nothing left worth the time: they go home on their own */
 if(!busy&&!A.home){if(A.idleSince==null)A.idleSince=t;else if(t-A.idleSince>=N.quiet){if(A.mine)this.coastEnough('nothing left worth the time');else this.coastAfterEnd('they have their own to see to');}}
 else A.idleSince=null;
};
P.coastAfterEnd=function(why     ,result     ,lost     ){
 const C=this.coast,A=C.after;if(!A||A.ended!=null)return;
 A.ended=r2(this.time);A.why=why||A.why;
 /* home by the road: the prisoners they hold go with them */
 if(why&&!lost)for(const u of this.units)if(u.pw&&u.custody===A.win&&!u.dead&&!u.editorRemoved&&u.coast&&!(u.coastLeave&&u.coastLeave.out!=null)){const H=C.homes[A.win]||C.home;
  u.coastLeave={exit:H.i!=null?H.i:0,since:r2(this.time),out:r2(this.time),home:true,led:true};u.lifted=true;u.editorRemoved=true;}
 for(const u of this.units)if(u.team===A.win&&u.coast&&u.coast.act)this.coastActStop(u);
 /* what is left on the field: their down nobody weighed, and his own nobody carried */
 for(const u of this.units){if(!DOWN(u)||!u.coast||A.tended.includes(u.coast.pid)||A.leftDown.some((x     )=>x.pid===u.coast.pid))continue;
  A.leftDown.push({pid:u.coast.pid,own:u.team===A.win,why:'nobody came to him'});N.stats.left++;}
 const res=result||(A.win===0?'VICTORY':'DEFEAT');
 this.coastEnd(res,(lost?'The field after is lost: ':'')+this.coastEndWords(lost?1-A.win:A.win)+' The field after: '+A.taken.length+' taken, '+A.tended.length+' carried, '+A.leftDown.length+' left, '+A.stripped+' pieces stripped'+(A.again?'; '+A.again+' time'+(A.again>1?'s':'')+' a fight again':'')+(A.why?' ('+A.why+')':'')+'.');
};
/* ENOUGH: HOME (the player's, or their own reckoning): every victor to the road out with what he has */
P.coastEnough=function(why     ){
 const C=this.coast,A=C&&C.after;if(!A||A.home||!aon())return false;
 A.home=true;A.homeAt=r2(this.time);A.why=why||'ENOUGH: HOME';N.stats.home++;
 /* the guards at the prisoners' place (prisoners.js) come off it: the prisoners go with them, led by the road */
 if(this.releaseGuards)this.releaseGuards(A.win);
 if(this.log)this.log('THE FIELD AFTER',(why?'Home: '+why:'ENOUGH: HOME')+'.');
 return true;
};

/* ---- what each victor does next ---------------------------------------------------------------------------------------- */
/* down and alive: wounds.js's incapacitated (alive false, dead not) */
/* down and alive: wounds.js's incapacitated (alive false, dead not), or on the ground and unable to walk (injuries.js) */
const lame=(u     )=>!!(u&&u.alive&&u.injury&&u.injury.mobility&&u.injury.mobility!=='walk');
const DOWN=(u     )=>!!(u&&(u.incapacitated||lame(u))&&!u.pw&&!u.dead&&!u.editorRemoved&&!(u.coastLeave&&u.coastLeave.out!=null));
P.coastChoose=function(u     ){
 const C=this.coast,A=C.after,t=this.time,o=u.coast.standing||{faith:true,down:'take',strip:true,plunder:'custom'};
 const fear=this.meleeFear?this.meleeFear(u):0,skill=this.cqcSkillOf(u),shaken=fear>N.fear&&skill<N.green;
 const near=(f     )=>{let b=null,bd=N.reach;for(const v of this.units){if(A.skip.has(v.id)||!f(v)||A.claims[v.id]!=null&&A.claims[v.id]!==u.id)continue;const d=Math.hypot(v.x-u.x,v.y-u.y);if(d<bd){bd=d;b=v;}}return b;};
 /* his own down: tended, carried to the road out (even going home: they do not leave their own) */
 const home=C.homes[u.team]||C.home,atHome=(x     )=>Math.hypot(x.x-home.x,x.y-home.y)<5;
 let v=o.down!=='leave'?near((x     )=>x.team===u.team&&DOWN(x)&&x.draggedBy==null&&!atHome(x)):null;
 if(v)return this.coastActStart(u,'tend',v);
 if(A.home){u.coastLeave={exit:home.i!=null?home.i:0,since:r2(t),out:null,run:false,home:true};return true;}
 /* the yielded nobody stopped for (heard, not taken) */
 v=near((x     )=>alive(x)&&x.team!==u.team&&!x.pw&&x.coast&&x.coast.yield&&x.coast.yield.heard);
 if(v)return this.coastActStart(u,'faith',v);
 /* theirs down: taken when worth a guard, else left (a shaken novice does neither) */
 if(o.down==='take'&&!shaken){v=near((x     )=>x.team!==u.team&&DOWN(x)&&!A.seen.has(x.id));
  if(v){const w=S.coastWorth(C.W,u,v);A.seen.add(v.id);
   if(w.believed>=N.worth)return this.coastActStart(u,'take',v,{worth:w});
   A.leftDown.push({pid:v.coast.pid,believed:w.believed,by:u.coast.pid});N.stats.left++;return true;}}
 /* strip what we can carry, and plunder by the custom */
 if(!shaken&&(o.strip||o.plunder!=='none')){
  /* the dead by the custom; the taken too only under EVERYTHING; never a down man left lying alive */
  v=near((x     )=>x.team!==u.team&&x.coast&&!x.lifted&&!x.coast.stripped&&(x.pw?o.plunder==='everything':!!x.dead)&&(x.harness&&x.harness.pieces&&x.harness.pieces.length&&o.strip&&AM.parts.strip||o.plunder!=='none'&&!x.coast.robbed));
  if(v)return this.coastActStart(u,v.harness&&v.harness.pieces&&v.harness.pieces.length&&o.strip&&AM.parts.strip?'strip':'plunder',v);
 }
 return false;
};
P.coastActStart=function(u     ,kind     ,v     ,extra     ){
 const A=this.coast.after;A.claims[v.id]=u.id;
 u.coast.act=Object.assign({kind,of:v.id,t:this.time,phase:'go'},extra||{});
 return true;
};
P.coastActStop=function(u     ){
 const a=u.coast.act;if(!a)return;
 const A=this.coast.after;if(A&&A.claims[a.of]===u.id)delete A.claims[a.of];
 if(u.dragging!=null&&this.dropCasualty)this.dropCasualty(u,null);
 u.coast.act=null;
};
/* one victor's act, at his own think (coast-fights.js's thinkUnit hands it here) */
P.coastAct=function(u     ){
 const C=this.coast,A=C.after,a=u.coast.act;if(!A||!a||A.inFight)return false;
 const v=this.entity?this.entity(a.of):null,t=this.time;
 if(!v||a.kind!=='tend'&&a.kind!=='faith'&&gone(v)){this.coastActStop(u);return false;}
 const d=Math.hypot(v.x-u.x,v.y-u.y);
 if(a.phase==='go'){
  if(a.kind==='tend'){u.coast.act=null;delete A.claims[a.of];
   /* twice tried and he is still not on the road out (medical.js could not route it, or set him down short): he is tended
      where he lies */
   A.tries[v.id]=(A.tries[v.id]|0)+1;if(A.tries[v.id]>=2)A.skip.add(v.id);
   if(this.beginDrag&&this.beginDrag(u,v)){if(!A.tended.includes(v.coast.pid)){A.tended.push(v.coast.pid);N.stats.tended++;}return true;}
   A.skip.add(v.id);return false;}
  /* one he cannot get to (a body against a wall, behind a fence) he gives up after a while (EST 30 s), and so does the rest */
  if(t-a.t>N.give){A.skip.add(v.id);this.coastActStop(u);return false;}
  if(d>N.at){if(!a.route||t-a.route>2||!u.path||!u.path.length){const R=this.pathTo?this.pathTo(u,{x:v.x,y:v.y}):null;u.path=R&&R.length?R:[{x:v.x,y:v.y}];a.route=t;}
   u.goal={x:v.x,y:v.y};u.slotPace='walk';u.posture='stand';
   u.intent=({faith:'To take his faith',take:'To take him',strip:'To strip him',plunder:'To see what he has'}       )[a.kind]||'To him';return true;}
  u.path=[];u.goal=null;u.angle=DM().atan2(v.y-u.y,v.x-u.x);
  if(a.kind==='faith'||a.kind==='take'){a.phase='kneel';a.until=t+N.kneel;u.posture=a.kind==='take'?'crouch':'stand';u.intent=a.kind==='take'?'Kneeling to him: he is ours':'Taking his faith';return true;}
  if(a.kind==='strip'){
   const t0=t,me=this,plan=this.armingStrip?this.armingStrip(u,v,null,{why:'stripping the dead',onEnd:(s     ,R     )=>me.coastStripped(u,v,t0,R)}):null;
   if(!plan){a.kind='plunder';return true;}
   a.phase='strip';u.intent='Stripping him: '+plan.pieces.length+' pieces';return true;}
  if(a.kind==='plunder'){a.phase='kneel';a.until=t+N.kneel;u.posture='crouch';u.intent='Going through his things';return true;}
 }
 if(a.phase==='kneel'){u.path=[];if(t<a.until)return true;
  if(a.kind==='faith'||a.kind==='take'){
   if(!v.pw){this.takePrisoner(v,u.team,a.kind==='faith'?'surrendered':'collected');v.coast.taken={by:u.coast.pid,t:r2(t),faith:a.kind==='faith',down:a.kind==='take'};
    if(a.kind==='take'){A.taken.push({pid:v.coast.pid,by:u.coast.pid,believed:a.worth?a.worth.believed:null,claimed:a.worth?a.worth.claimed:null,truth:a.worth?a.worth.truth:null,seen:a.worth?a.worth.seen:null});N.stats.taken++;}
    else this.coast.yields.push({pid:v.coast.pid,by:u.coast.pid,t:r2(t),faith:true,after:true});
    this.coastDeed(a.kind==='take'?'took':'faith',u,v);}
   this.coastActStop(u);return false;}
  if(a.kind==='plunder'){this.coastPlunder(u,v);this.coastActStop(u);return false;}
 }
 if(a.phase==='strip'){if(u.arming)return true;this.coastActStop(u);return false;}
 return true;
};
/* the pieces he took off, taken up as far as he can carry them; each an item with its provenance */
P.coastStripped=function(u     ,v     ,t0     ,R     ){
 const C=this.coast,A=C.after;if(!C||!A)return;
 v.coast.stripped=true;
 const G=S.harnessGroundOf?S.harnessGroundOf(this):[];
 for(const it of G.slice()){if(it.from!==v.id||it.taken||it.t<t0-1e-6)continue;
  const p=it.piece||{},kg=r2(p.kg||1);N.stats.pieces++;A.stripped++;
  const item={id:'c'+(C.items.length+1),kind:'harness',def:p.def||p.id,label:p.label||p.def,kg,measure:p.ms||null,q:p.q||1,from:v.coast.pid,by:u.coast.pid,t:r2(this.time),x:r2(it.x),y:r2(it.y),
   dents:(p.dents||[]).length,holes:(p.holes||[]).length,carried:false};
  if(AM.parts.carry&&carryKg(u)+kg<=N.carry&&this.harnessTakeUp&&this.harnessTakeUp(it)){carryAdd(u,{id:item.id,kind:'harness',n:1,kg,L:null,site:'back',state:'stripped'});item.carried=true;}
  C.items.push(item);
 }
 this.coastDeed('stripped',u,v);
 if(this.log)this.log('THE FIELD AFTER',(this.ensurePerson?this.ensurePerson(u).name:'A man')+' strips '+(this.ensurePerson?this.ensurePerson(v).name:'a man')+': '+R.queue.length+' pieces off him.');
 /* then his weapon and purse, by the custom */
 const o=u.coast.standing||{};if(o.plunder&&o.plunder!=='none')this.coastPlunder(u,v);
};
P.coastPlunder=function(u     ,v     ){
 const C=this.coast,A=C.after;if(v.coast.robbed)return;v.coast.robbed=true;
 const k=v.meleeObj,O=k&&S.meleeObjects&&S.meleeObjects[k];
 if(O){const kg=r2(O.phys&&O.phys.m||1),item={id:'c'+(C.items.length+1),kind:'weapon',def:k,kg,from:v.coast.pid,by:u.coast.pid,t:r2(this.time),x:r2(v.x),y:r2(v.y),carried:false};
  if(AM.parts.carry&&carryKg(u)+kg<=N.carry){carryAdd(u,{id:item.id,kind:'weapon',n:1,kg,L:O.phys&&O.phys.L||null,site:'hands',state:'taken'});item.carried=true;}
  v.meleeObj=null;C.items.push(item);N.stats.weapons++;}
 const R=C.rows[v.coast.pid],d=R?N.purse[R.status]||0:0;
 if(d>0){const item={id:'c'+(C.items.length+1),kind:'purse',d,kg:.1,from:v.coast.pid,by:u.coast.pid,t:r2(this.time),x:r2(v.x),y:r2(v.y),carried:true};
  if(AM.parts.carry)carryAdd(u,{id:item.id,kind:'purse',n:d,kg:.1,L:null,site:'belt',state:'taken'});C.items.push(item);N.stats.purses++;}
 void A;
};
const carryKg=(u     )=>u.carry&&u.carry.kg||0;
function carryAdd(u     ,it     ){
 const c=u.carry||(u.carry={items:[],kg:0,L:0});c.items.push(it);c.kg=r2(c.kg+(it.kg||0));
 if(u.duelLoad!=null)u.duelLoad=r2(u.duelLoad+(it.kg||0));
}

/* ---- going home, no new guard is put on the prisoners: they are led out with the rest ---------------------------------- */
const baseEscort=P.detailEscort;
if(baseEscort)P.detailEscort=function(team     ){
 const A=this.coast&&this.coast.after;
 if(A&&A.home&&team===A.win&&aon())return null;
 return baseEscort.apply(this,arguments);
};

/* ---- his own wounded go to the road out -------------------------------------------------------------------------------- */
const baseDest=P.dragDestination;
if(baseDest)P.dragDestination=function(u     ,patient     ){
 const C=this.coast;
 const H=C&&C.homes&&u&&C.homes[u.team];
 if(!C||!C.after||!aon()||!H)return baseDest.apply(this,arguments);
 return{x:H.x,y:H.y,post:false,rear:true,override:true};
};
})(typeof globalThis!=='undefined'?globalThis:this);
