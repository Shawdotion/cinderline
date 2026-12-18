/* GENERATED from src/ai-orders.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Command 2.2 — the player's orders, and who holds the reins.

   The player is the company commander of his own side. An order to a SECTION is a task, handed
   to that section's leader and carried out by the same drills the enemy's sections use: "move
   there" is a wedge on a covered route, or fire-team bounds if contact is likely; "attack that"
   is fire and movement onto it; "hold" is fighting positions with arcs. An order to a handful of
   men picked out of a section is still an order to those men alone, the way it always was.

   The reins decide who gives a section its tasks when the player is not. AUTO: the company
   commander does, and an order from the player is obeyed and then handed back after a while.
   MINE: nobody but the player, and a finished task leaves the section holding where it is. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const setup=P.setup,step=P.step,autoplay=P.setAutoplay;

const MOVE={
 samples:7,exposurePenalty:16,detourLimit:2.1,
 boundAt:26,boundSeconds:[4.5,7.5],keepShape:.75,minSpacing:2.4,maxSpread:22,
 sectionShare:.6            // this much of a section selected makes the order the section's
};
S.movementModel=MOVE;

const ORDERS     ={
 move:{key:'move',label:'Move',short:'MOVE',key_:'M',section:'MOVE',
  hint:'Go there. A section travels in a wedge on the least exposed route, and bounds by fire teams if contact is likely.',
  says:'Move there.'},
 rush:{key:'rush',label:'Rush',short:'RUSH',key_:'R',section:'MOVE',
  hint:'Sprint there. Fastest way across open ground, and nobody stops to fire.',
  says:'Get across that ground, fast, and do not stop to fire.'},
 assault:{key:'assault',label:'Assault',short:'ASLT',key_:'X',section:'ATTACK',
  hint:'Take that position. The section closes by bounds, one team firing while the other moves, then rushes it, grenades first, and consolidates on it.',
  says:'Take that position.'},
 flank:{key:'flank',label:'Flank',short:'FLANK',key_:'G',section:'ATTACK',
  hint:'Attack that point from the side: the section goes round by the less exposed flank, then assaults.',
  says:'Go the long way round and come at it from the side.'},
 suppress:{key:'suppress',label:'Suppress',short:'SUPP',key_:'F',section:'SUPPORT',
  hint:'Base of fire: get into positions where you are with a view of that point, and keep it down. Uses ammunition fast.',
  says:'Keep their heads down at that spot.'},
 cover:{key:'cover',label:'Take cover',short:'COVER',key_:'C',section:'DEFEND',
  hint:'Click TOWARD the threat. Everybody gets into cover near where they are, facing that way.',
  says:'Get behind something, facing that.'},
 hold:{key:'hold',label:'Hold',short:'HOLD',key_:'H',section:'DEFEND',
  hint:'Fighting positions where you are, each man with an arc, facing the enemy. Nobody moves.',
  says:'Stop. Stay there.',instant:true},
 withdraw:{key:'withdraw',label:'Break contact',short:'BREAK',key_:'B',section:'WITHDRAW',
  hint:'Break contact by fire teams — one covers while the other moves back — then walk back to the start line.',
  says:'Break contact. Back to the start line.',instant:true},
 escort:{key:'escort',label:'Escort',short:'ESC',key_:'T',
  hint:'Screen the nearest friendly vehicle, staying on the side away from the threat.',
  says:'Stay with the vehicle.',instant:true},
 mount:{key:'mount',label:'Mount up',short:'MOUNT',key_:'U',
  hint:'Click a friendly vehicle with seats. The vehicle comes to the men if it is far; they climb in and get out where you say.',
  says:'Get in.'},
 dismount:{key:'dismount',label:'Debus',short:'DEBUS',key_:'Y',
  hint:'Everybody out of the vehicle, either side, and into cover.',
  says:'Out, both sides.',instant:true}
};
S.orderCatalog=ORDERS;
P.orderHint=function(kind     ){return ORDERS[kind]?.hint||'';};

/* ---- routes ---------------------------------------------------------------------------------- */

P.routeExposure=function(from     ,to     ,threat     ){
 if(!threat)return 0;
 let exposed=0;
 const hz=this.heightAt?(x     ,y     )=>this.heightAt(x,y):()=>0;
 for(let i=1;i<=MOVE.samples;i++){
  const t=i/(MOVE.samples+1);
  const p={x:from.x+(to.x-from.x)*t,y:from.y+(to.y-from.y)*t};
  if(!this.ray({x:threat.x,y:threat.y,z:hz(threat.x,threat.y)+1.5},{x:p.x,y:p.y,z:hz(p.x,p.y)+1.2}))exposed++;
 }
 return exposed/MOVE.samples;
};
P.coveredRoute=function(u     ,goal     ,threat     ){
 const direct=this.pathTo(u,goal);
 if(!threat)return direct;
 const directLength=direct.length||dist(u,goal);
 const best     ={route:direct,cost:directLength+this.routeExposure(u,goal,threat)*MOVE.exposurePenalty};
 const dx=goal.x-u.x,dy=goal.y-u.y,len=Math.hypot(dx,dy)||1,px=-dy/len,py=dx/len;
 for(const side of [-1,1])for(const swing of [7,14,22]){
  const mid={x:clamp(u.x+dx*.5+px*side*swing,2,this.map.w-2),y:clamp(u.y+dy*.5+py*side*swing,2,this.map.h-2)};
  if(this.blocked(mid.x,mid.y,.35))continue;
  const legA=this.pathTo(u,mid);if(!legA.length)continue;
  const from=legA.at(-1)||u;
  const legB=this.pathTo({...u,x:from.x,y:from.y},goal);if(!legB.length)continue;
  const length=legA.length+legB.length;
  if(length>directLength*MOVE.detourLimit)continue;
  const cost=length+(this.routeExposure(u,mid,threat)+this.routeExposure(mid,goal,threat))/2*MOVE.exposurePenalty;
  if(cost<best.cost){best.cost=cost;best.route=[...legA,...legB];best.via=mid;}
 }
 return best.route;
};
P.groupDestinations=function(men     ,at     ){
 if(men.length===1)return[{unit:men[0],x:at.x,y:at.y}];
 const centre={x:men.reduce((a     ,u     )=>a+u.x,0)/men.length,y:men.reduce((a     ,u     )=>a+u.y,0)/men.length};
 const spread=men.reduce((a     ,u     )=>Math.max(a,dist(u,centre)),0)||1;
 const want=clamp(Math.sqrt(men.length)*MOVE.minSpacing*1.5,MOVE.minSpacing*2,MOVE.maxSpread);
 const scale=clamp((want/spread)*MOVE.keepShape+(1-MOVE.keepShape),.25,2.2);
 const out       =[];
 for(const u of men){
  let x=at.x+(u.x-centre.x)*scale,y=at.y+(u.y-centre.y)*scale;
  for(let attempt=0;attempt<12;attempt++){
   if(!this.blocked(x,y,.32)&&!out.some(o=>Math.hypot(o.x-x,o.y-y)<MOVE.minSpacing))break;
   const a=attempt*1.13;
   x=at.x+(u.x-centre.x)*scale+CinderDMath.cos(a)*(1.4+attempt*.7);y=at.y+(u.y-centre.y)*scale+CinderDMath.sin(a)*(1.4+attempt*.7);
  }
  out.push({unit:u,x:clamp(x,2,this.map.w-2),y:clamp(y,2,this.map.h-2)});
 }
 return out;
};

/* ---- section tasks from the player ---------------------------------------------------------------- */

/* Which sections an order is really addressed to: any section most of whose men are selected. */
P.sectionsInSelection=function(men     ){
 const by     ={};
 for(const u of men)(by[u.squad]??=[]).push(u);
 const whole=[],partial=[];
 for(const key in by){
  const all=this.sectionMembers(key);
  if(all.length&&by[key].length>=Math.max(1,Math.ceil(all.length*MOVE.sectionShare)))whole.push(key);
  else partial.push(...by[key]);
 }
 return{whole,partial};
};
P.playerTask=function(key     ,kind     ,at     ,opts     ){
 opts=opts||{};
 const spec=ORDERS[kind];if(!spec||!spec.section)return null;
 const men=this.sectionMembers(key);if(!men.length)return null;
 const c={x:men.reduce((s     ,u     )=>s+u.x,0)/men.length,y:men.reduce((s     ,u     )=>s+u.y,0)/men.length};
 if(!at&&['MOVE','ATTACK','SUPPORT'].includes(spec.section))return null;
 const newTask=S._newTask;
 const team=men[0].team;
 const threat=this.primaryContact(this.sectionPicture(key),c);
 const forced=!!opts.force;
 /* A mode with ground of its own shape reads the order first: in a trench an assault is along the
    trench or over the top, and a hold is the fire step of the length the section is in. */
 const t=this.trenchTaskFor?.(key,kind,at,men,forced)||this.playerTaskFor(spec,kind,key,at,c,team,threat,forced);
 if(t&&forced){t.forced=true;t.reason=(t.reason||'')+' (forced)';}
 return t;
};
P.playerTaskFor=function(spec     ,kind     ,key     ,at     ,c     ,team     ,threat     ,forced     ){
 const newTask=S._newTask;
 switch(spec.section){
  case'MOVE':return newTask('MOVE',this.standable(at),{by:'player',bound:kind==='rush'?'never':'auto',pace:kind==='rush'?'sprint':forced?'run':'walk',label:'the ordered position',reason:'Ordered: '+spec.says});
  case'ATTACK':{
   let via=null;
   if(kind==='flank'){
    const dx=at.x-c.x,dy=at.y-c.y,l=Math.hypot(dx,dy)||1;
    const sides=[1,-1].map(s=>this.standable({x:at.x-dy/l*28*s-dx/l*18,y:at.y+dx/l*28*s-dy/l*18}));
    /* (Word of command 7.380) "left flanking", "right flanking": the side he named (+1 is the right of the way in) */
    const named=at.side==='right'?sides[0]:at.side==='left'?sides[1]:null;
    const look=threat||at;
    sides.sort((a,b)=>this.routeExposure(c,a,look)-this.routeExposure(c,b,look));
    via=named||sides[0];
   }
   return newTask('ATTACK',this.standable(at),{by:'player',via,label:'the ordered objective',reason:'Ordered: '+spec.says});
  }
  case'SUPPORT':return newTask('SUPPORT',this.standable(c),{by:'player',target:{x:at.x,y:at.y},reason:'Ordered: '+spec.says});
  case'DEFEND':{
   const face=kind==='cover'&&at?{x:at.x,y:at.y}:(threat?{x:threat.x,y:threat.y}:null);
   return newTask('DEFEND',this.standable(c),{by:'player',face,reason:'Ordered: '+spec.says});
  }
  case'WITHDRAW':return newTask('WITHDRAW',this.rallyPoint(team,c),{by:'player',reason:'Ordered: '+spec.says});
 }
 return null;
};
/* Hand a task to a section. A player's order goes out over the net like anybody else's, from
   his company commander if he still has one; if the net cannot carry it, he is told so. */
P.giveSectionTask=function(key     ,t     ,said      ){
 const squad=(this.squads||[]).find((s     )=>s.key===key);if(!squad)return false;
 const team=squad.team;
 if(this.reinsOf(key,team)==='auto')t.holdUntil=this.time+REINS.sectionHold;
 t.issued=this.time;
 const node=this.commandNet?.squads?.[key];
 const co=this.companyNode?.(team);
 /* (Word of command 7.380) said aloud among them (word-of-command.ts): the men who heard it have it now, from his
    mouth, and it does not go round by the company commander's net */
 const sent=said?{link:'voice',at:this.time}:this.transmitOrder?this.transmitOrder(team,key,t):false;
 if((!sent||said)&&node){node.order={squad:key,intent:t.type,task:t,goal:t.at,issued:this.time,received:this.time};}
 /* How it went: over the radio, by voice, by runner (ai-net.js) — and when it will get there. (Not
    `via`, which on an attack task is the flanking point.) */
 t.sentBy=sent&&sent.link||'direct';t.arrivesAt=sent&&sent.at!=null?sent.at:this.time;
 if(co){(co.issued??={})[key]=t;}
 /* The men stop taking per-man orders: the section is working as a section again. (Word of command 7.380) Not the man
    in the player's hands: he is the player's, whoever tells the section what. */
 for(const u of this.units)if(u.squad===key&&u.team===team&&!u.possessed){u.manual=false;u.manualUntil=0;u.formation=null;u.rakeUntil=0;u.boundElement=null;}
 return true;
};

/* ---- the order ------------------------------------------------------------------------------------ */

P.groupOrder=function(ids     ,kind     ,at     ,opts     ){
 opts=opts||{};
 const spec=ORDERS[kind];
 if(!spec)return{error:'There is no such order.'};
 const men=ids.map((id     )=>this.entity(id)).filter((u     )=>u&&u.alive&&!u.vehicle&&!u.zombie);
 const vehicles=ids.map((id     )=>this.entity(id)).filter((v     )=>v&&v.vehicle&&v.hp>0);
 if(!men.length&&!vehicles.length)return{error:'Nobody selected.'};
 if(this.clearFormation&&!opts.keepFormation)this.clearFormation(men.map((u     )=>u.id));
 const memories=men.map((u     )=>u.memory).filter((m     )=>m&&this.time-m.time<20).sort((a     ,b     )=>b.time-a.time);
 const threat=opts.threat||memories[0]||null;

 /* Whole sections get a task; odd men get an order each. */
 const {whole,partial}=spec.section&&!opts.perMan?this.sectionsInSelection(men):{whole:[],partial:men};
 let sections=0;const runners=[];
 for(const key of whole){
  const t=this.playerTask(key,kind,at,{force:opts.force});
  if(t&&this.giveSectionTask(key,t,opts.said)){sections++;
   if(t.sentBy==='runner')runners.push(key+' (about '+Math.max(1,Math.round(t.arrivesAt-this.time))+' s)');}
 }
 const loose=partial;
 if(spec.instant||!at){
  for(const u of loose)this.singleOrder(u,kind,null,threat,{force:opts.force});
  for(const v of vehicles)if(kind==='hold')v.path=[];
 }else if(loose.length){
  const destinations=this.groupDestinations(loose,at);
  const bound=!!threat&&dist(at,threat)<MOVE.boundAt*2&&loose.length>2&&['move','flank'].includes(kind)&&!opts.noBound;
  destinations.forEach((d     ,i     )=>this.singleOrder(d.unit,kind,{x:d.x,y:d.y},threat,{element:bound&&!opts.force?i%2:0,bound:bound&&!opts.force,force:opts.force}));
  if(bound){
   this.boundGroups=(this.boundGroups||[]).filter((g     )=>g.team!==loose[0].team||!g.ids.some((id     )=>loose.some((u     )=>u.id===id)));
   this.boundGroups.push({team:loose[0].team,ids:loose.map((u     )=>u.id),at:{...at},element:0,until:this.time+MOVE.boundSeconds[0]});
  }
 }
 let stranded=0;
 for(const v of vehicles){
  if(!at)continue;
  v.path=this.routeNear?this.routeNear(v,at):this.pathTo(v,at,true);
  v.resumeTo=null;v.reverseUntil=0;
  v.playerOrderedUntil=this.time+45;
  if(!v.path.length&&dist(v,at)>3){stranded++;v.intent='No route to the ordered position';}
  else v.intent=kind==='rush'?'Moving fast to the ordered position':'Moving to the ordered position';
 }
 return{said:spec.says+(opts.force?' Now — whatever it costs.':''),forced:!!opts.force,men:men.length,sections:whole,vehicles:vehicles.length,
  note:stranded?stranded+(stranded>1?' vehicles have':' vehicle has')+' no route there.':
   whole.length?whole.join(', ')+(whole.length>1?' have':' has')+' the task'+(whole.length&&loose.length?'; '+loose.length+' others ordered individually':'')+'.'+
    (runners.length?' No radio link — by runner to '+runners.join(', ')+'.':''):null};
};

/* One man, one order: for men picked out of a section. */
P.singleOrder=function(u     ,kind     ,at     ,threat     ,opts     ){
 opts=opts||{};
 u.manual=true;u.commitUntil=this.time+4;u.tacticalGoal=null;u.coverId=null;u.slot=null;u.errand=null;
 u.boundElement=opts.bound?opts.element:null;u.rakeUntil=0;u.fireAt=null;
 /* A forced order is carried out through fire that would otherwise put him down. */
 u.forcedUntil=opts.force?this.time+90:0;u.pinned=false;u.heldPath=null;
 switch(kind){
  case'hold':u.order='hold';u.path=[];u.goal=null;u.posture=u.suppression>.3?'prone':'crouch';u.intent='Holding position and watching';break;
  case'escort':u.order='escort';u.path=[];u.intent='Screening the vehicle';break;
  case'suppress':u.order='suppress';u.goal=at?{...at}:u.goal;u.path=[];u.intent='Suppressing the ordered point';break;
  case'cover':{u.order='hold';const facing=at||threat;const c=this.findCover(u,facing,u,{radius:12,fire:true});
   if(c){u.path=this.pathTo(u,c);u.goal={x:c.x,y:c.y};u.intent='Taking cover facing the threat';}
   else{u.path=[];u.posture='prone';u.intent='No cover within reach: going prone';}break;}
  case'withdraw':{u.order='move';const r=this.rallyPoint(u.team,u);u.path=this.pathTo(u,r);u.goal=r;u.pace='run';u.intent='Falling back';break;}
  case'rush':u.order='move';u.paceOrder='sprint';u.posture='stand';u.path=this.pathTo(u,at);u.goal={...at};u.intent='Rushing the ordered position';break;
  case'assault':case'flank':u.order='move';u.path=this.coveredRoute(u,at,threat);u.goal={...at};u.intent=kind==='flank'?'Flanking by the covered route':'Closing on the ordered position';break;
  default:u.order='move';if(u.paceOrder==='sprint')u.paceOrder='auto';
   u.path=threat?this.coveredRoute(u,at,threat):this.pathTo(u,at);u.goal={...at};
   u.intent=opts.bound?'Bounding forward':'Moving to the ordered position';
 }
 this.holdReins(u,kind,at);
};
P.stepBounds=function(){
 if(!this.boundGroups||!this.boundGroups.length)return;
 for(const g of this.boundGroups){
  if(this.time<g.until)continue;
  g.element=1-g.element;g.until=this.time+MOVE.boundSeconds[0]+this.random()*(MOVE.boundSeconds[1]-MOVE.boundSeconds[0]);
 }
 for(const g of this.boundGroups)for(const id of g.ids){
  const u=this.entity(id);if(!u||!u.alive||u.boundElement==null||u.treating!=null||u.dragging!=null)continue;
  if(u.boundElement===g.element){if(!u.path.length&&u.goal&&dist(u,u.goal)>1.6)u.path=this.pathTo(u,u.goal);
   u.posture=u.suppression>.5?'crouch':'stand';if(u.path.length)u.intent='Bounding forward';}
  else{u.path=[];u.posture=u.suppression>.3?'prone':'crouch';u.intent='Down and watching while the other half moves';}
 }
 this.boundGroups=this.boundGroups.filter((g     )=>{
  const men=g.ids.map((id     )=>this.entity(id)).filter((u     )=>u&&u.alive&&u.boundElement!=null);
  if(!men.length)return false;
  if(men.every((u     )=>!u.goal||dist(u,u.goal)<2.2)){for(const u of men){u.boundElement=null;u.intent='On the objective';}return false;}
  return true;
 });
};

/* What the player meant by clicking there. */
P.readClick=function(ids     ,at     ){
 const men=ids.map((id     )=>this.entity(id)).filter((u     )=>u&&u.alive);
 if(!men.length)return{kind:'move',why:'Nobody selected.'};
 const team=men[0].team;
 /* Something of theirs under the cursor that somebody here knows about: take it. An enemy
    nobody on this side has seen is not under the cursor as far as the men are concerned. */
 const picture=this.picture?this.picture(team):[];
 const known=picture.filter((r     )=>this.time-r.time<20&&dist(r,at)<5).sort((a     ,b     )=>dist(a,at)-dist(b,at))[0];
 const infantry=men.filter((u     )=>!u.vehicle);
 if(known&&infantry.length){
  const close=infantry.some((u     )=>dist(u,at)<90);
  return close?{kind:'assault',at:{x:known.x,y:known.y},why:'Reported enemy under the cursor: assaulting it.'}
   :{kind:'suppress',at:{x:known.x,y:known.y},why:'Reported enemy under the cursor, at range: putting fire on it.'};
 }
 const carrier=(this.vehicles||[]).find((v     )=>v.team===team&&v.hp>0&&!v.editorRemoved&&(this.vehicleClass(v).seats||0)>0&&dist(v,at)<3.5);
 if(carrier)return{kind:'mount',at:{x:carrier.x,y:carrier.y},vehicle:carrier.id,why:'Mounting the vehicle.'};
 const solid=this.solids().filter((o     )=>!o.vehicle&&(o.z||0)<1.8&&o.carries===undefined&&dist(o,at)<3.4).sort((a     ,b     )=>dist(a,at)-dist(b,at))[0];
 if(solid&&men.some((u     )=>u.memory&&this.time-u.memory.time<20))return{kind:'cover',at:{x:at.x,y:at.y},why:'Taking cover on that.'};
 const far=men.every((u     )=>dist(u,at)>28);
 const exposed=men[0].memory&&this.routeExposure(men[0],at,men[0].memory)>.6;
 if(far&&exposed)return{kind:'rush',at,why:'Long move across open ground: rushing it.'};
 return{kind:'move',at,why:'Moving there.'};
};

/* ---- the reins ------------------------------------------------------------------------------------ */

const REINS={hold:26,perMetre:.9,maxHold:75,sticky:['hold','cover','escort','suppress'],sectionHold:90};
S.reinsModel=REINS;
/* ---- (Word of command 7.380) whose side the player holds ---------------------------------------------------------

   Which sides took the player's orders was never said anywhere. The battle had two states: AUTOPLAY, both companies
   under their own commanders, and command, in which blue was the player's and red was always the machine's (reinsOf
   answered 'auto' for team 1 whatever had been set, and every interface filter asked team===0). Now the player holds a
   side, both or neither, and the header says which:

     watch   neither: both companies fight under their own commanders (this.autoplay, as it always was). He may look
             through anyone's eyes and step into any man; that man's section takes his spoken word for a while and is
             then its company's again (REINS.sectionHold), as a section on AUTO reins does.
     blue    blue's sections take his orders, by their reins (his alone, MINE; or their company's whenever he gives
             none, AUTO); red is its own commanders'
     red     the same with the sides changed
     both    both sides his: a fight tried from either end, or two at one screen

   A side he does not hold answers to its own commanders whatever reins were set for its sections. `held` remembers the
   last sides held while he watches, so P goes back to them. */
const CONTROL     ={watch:null,blue:[true,false],red:[false,true],both:[true,true]};
S.controlModel={names:['watch','blue','red','both']};
if(Array.isArray(S.battleShape))S.battleShape.push('held');
P.playerHolds=function(team     ){
 if(this.autoplay||team==null)return false;
 const h=this.held;
 return h?!!h[team]:team===0;
};
P.controlName=function(){
 if(this.autoplay)return'watch';
 const a=this.playerHolds(0),b=this.playerHolds(1);
 return a&&b?'both':a?'blue':b?'red':'watch';
};
/* What changes for a side taken up or let go: its men drop the per-man orders of whoever had them; a side taken stops
   where it is and waits to be told, unless its reins are AUTO, as TAKE COMMAND always did for blue; a side let go goes
   back to its commanders, who think again at once. */
P.controlChanged=function(before     ){
 for(const t of [0,1]){
  const now=this.playerHolds(t);if(now===!!before[t])continue;
  for(const u of this.units){
   if(u.team!==t||u.possessed)continue;
   u.manual=false;u.manualUntil=0;u.commitUntil=0;
   if(now&&this.reinsOf(u.squad,t)!=='auto'){u.path=[];u.slot=null;}
  }
  if(now)for(const key in this.commandNet?.squads||{}){const n=this.commandNet.squads[key];if(n.team===t&&n.order&&n.order.task&&n.order.task.by!=='player'&&this.reinsOf(key,t)!=='auto')n.order=null;}
  const co=this.companyNode?.(t);if(co)co.nextAt=0;
 }
 this.armorManual=false;
};
P.setControl=function(name     ){
 const want=CONTROL[name];
 if(want===undefined)return this.controlName();
 const before=[this.playerHolds(0),this.playerHolds(1)];
 if(want===null)this.autoplay=true;
 else{this.autoplay=false;this.held=[want[0],want[1]];}
 this.planAt=0;
 this.controlChanged(before);
 const side=(t     )=>t?'red':'blue';
 this.log('CONTROL / '+this.controlName().toUpperCase(),want===null?'Both companies are fighting under their own commanders.':
  'Yours: '+[0,1].filter(t=>this.playerHolds(t)).map(side).join(' and ')+'.'+(want[0]&&want[1]?'':' The '+side(want[0]?1:0)+' company fights under its own commanders.'));
 return this.controlName();
};
P.reinsOf=function(key     ,team     ){
 if(!this.playerHolds(team))return'auto';
 return(this.reins&&this.reins[key])||this.reinsDefault||'player';
};
P.sectionReins=function(u     ){return u?this.reinsOf(u.squad,u.team):'player';};
P.setReins=function(keys     ,value     ){
 this.reins??={};
 const list=Array.isArray(keys)?keys:[keys],changed=[];
 for(const key of list){
  if(!key)continue;
  /* (7.380) the section's own side, which may be red's now */
  const team=((this.squads||[]).find((s     )=>s.key===key)||{team:0}).team;
  if(this.reins[key]===value&&this.reinsOf(key,team)===value)continue;
  this.reins[key]=value;changed.push(key);
  const node=this.commandNet?.squads?.[key];
  if(value==='auto'){
   for(const u of this.units)if(u.squad===key&&u.team===team&&!u.possessed){u.manual=false;u.manualUntil=0;u.commitUntil=0;}
   const co=this.companyNode?.(team);if(co)co.nextAt=0;
  }
  if(value==='player'){
   /* Taken: it stops where it is and waits to be told. A task the company gave it is withdrawn;
      a task the player gave it stands. */
   if(node&&node.order&&node.order.task&&node.order.task.by!=='player')node.order=null;
   const sec=this.sectionAI?.[key];if(sec&&!(node&&node.order)){sec.task=null;}
   for(const u of this.units)if(u.squad===key&&u.team===team&&u.alive&&!u.possessed&&!(node&&node.order)){u.path=[];u.slot=null;u.commitUntil=0;u.intent='Awaiting orders';}
  }
 }
 if(changed.length)this.log(value==='auto'?'REINS / RELEASED':'REINS / TAKEN',changed.join(', ')+(value==='auto'?' fighting under the company commander.':' under your direct command.'));
 return changed;
};
/* (7.380) team: a side, or 'held' for every side the player holds */
P.setAllReins=function(value     ,team     =0){
 const teams=team==='held'?[0,1].filter(t=>this.playerHolds(t)):[team];
 this.reinsDefault=value;this.reins={};
 this.setReins(this.squads.filter((s     )=>teams.includes(s.team)).map((s     )=>s.key),value);
 this.log(value==='auto'?'REINS / RELEASED':'REINS / TAKEN',value==='auto'?'The whole company is fighting under its own commanders.':'The whole company is under your direct command.');
 return value;
};
/* (7.380) team: a side, or 'held' for every side the player holds */
P.reinsReport=function(team     =0){
 const teams=team==='held'?[0,1].filter(t=>this.playerHolds(t)):[team];
 return this.squads.filter((s     )=>teams.includes(s.team)&&!s.destroyed).map((s     )=>{
  const men=this.units.filter((u     )=>u.alive&&u.squad===s.key);
  const held=men.filter((u     )=>this.time<(u.manualUntil||0)).length;
  const sec=this.sectionAI?.[s.key];
  const t=sec?.task;
  return{key:s.key,team:s.team,reins:this.reinsOf(s.key,s.team),men:men.length,
   obeying:held>0?Math.ceil(Math.max(...men.map((u     )=>u.manualUntil||0))-this.time):
    t&&t.by==='player'&&t.holdUntil?Math.max(0,Math.ceil(t.holdUntil-this.time)):0,
   plan:this.plans?.[s.key]?.state||null,task:t?t.type:null,taskBy:t?t.by:null,status:sec?.status||null,drill:sec?.drill||null};
 });
};
/* Who the AI is allowed to move. A man with a per-man order from the player is the player's; a
   man in a section with a task — whoever gave it — is his section's; otherwise it depends on the
   reins. */
P.aiControls=function(u     ){
 if(!u||!u.alive||u.editorRemoved)return false;
 if(u.zombie)return true;
 if(this.time<(u.manualUntil||0))return false;
 if(u.manual)return false;
 if(!this.playerHolds(u.team))return true;
 if(this.sectionReins(u)==='auto')return true;
 return !!this.sectionHasTask?.(u.squad);
};
P.holdReins=function(u     ,kind     ,at     ){
 if(!u)return;
 if(this.sectionReins(u)==='player'){u.manual=true;u.manualUntil=0;return;}
 u.manual=false;
 if(REINS.sticky.includes(kind)){u.manualUntil=this.time+REINS.maxHold;return;}
 const travel=at?Math.hypot(at.x-u.x,at.y-u.y):0;
 u.manualUntil=this.time+clamp(REINS.hold+travel*REINS.perMetre,REINS.hold,REINS.maxHold);
};
P.stepReins=function(){
 for(const u of this.units){
  /* (7.380) any side's: a man of a side watched or held, given a while under orders from the man the player has, comes
     back under his section when it runs out */
  if(!u.alive||!u.manualUntil||this.time<u.manualUntil)continue;
  u.manualUntil=0;
  if(this.sectionReins(u)==='auto'){u.commitUntil=0;u.slotMoved=true;u.intent='Back under section command';}
 }
};
/* On: watching (control 'watch'). Off: the sides he held last, blue if none (7.380: setControl says which). */
P.setAutoplay=function(on     ){
 const before=[this.playerHolds(0),this.playerHolds(1)];
 this.autoplay=!!on;this.planAt=0;
 if(!on&&!(this.held&&(this.held[0]||this.held[1])))this.held=[true,false];
 /* (as before 7.380, blue's men lose any per-man order whichever way it goes) */
 for(const u of this.units)if(!u.team&&!u.possessed){u.manual=false;u.manualUntil=0;u.commitUntil=0;}
 this.controlChanged(before);
 this.armorManual=false;
 const co=this.companyNode?.(0);if(co)co.nextAt=0;
 this.log(on?'OBSERVER MODE':'PLAYER COMMAND',on?'Both companies are fighting under their own commanders.':'Your sections await orders.');
};
/* Legacy entry point: the original six-button order. */
P.command=function(ids     ,kind     ,p     ){
 const known=ORDERS[kind]?kind:kind==='escort'?'escort':'move';
 const r=this.groupOrder(ids,known,p,{perMan:ids.length<3});
 if(ids.includes('tank')&&p&&this.tank&&this.tank.hp>0){this.tank.path=this.pathTo(this.tank,p,true);this.armorManual=true;}
 if(p)this.orderMarks.push({...p,kind,life:3});
 return r;
};

/* ---- formations ------------------------------------------------------------------------------------

   A shape for a handful of men the player is driving himself: each gets his own place and keeps
   it while the shape moves. Rake is searching fire: walk on line putting bursts into the ground
   ahead, stopping the instant anybody sees something real. */
const FORMATIONS     ={
 line:{key:'line',label:'Line abreast',short:'LINE',note:'Everybody on line, all weapons forward. Maximum fire across the frontage.',spacing:4.2},
 rake:{key:'rake',label:'Rake the frontage',short:'RAKE',note:'Walk forward on line, firing into the ground ahead whether or not anything is visible.',spacing:4.6,rake:true,pace:'walk'},
 wedge:{key:'wedge',label:'Wedge',short:'WEDGE',note:'Point forward, flanks refused. Contact can come from anywhere ahead.',spacing:4.0,depth:.75},
 column:{key:'column',label:'Column',short:'COL',note:'Single file. Fast along a road and fatal across one.',spacing:3.4,file:true},
 echelon:{key:'echelon',label:'Echelon',short:'ECH',note:'Diagonal. Covers the open flank while the group advances.',spacing:4.0,slant:.8},
 stagger:{key:'stagger',label:'Staggered file',short:'STAG',note:'Two irregular files either side of the axis. What a section does up a street.',spacing:3.6,stagger:true}
};
S.formations=FORMATIONS;
const RAKE={burstEvery:[2.2,4.6],depth:[14,34],wander:7,roundsPerBurst:[3,6],burstFor:3.2};
S.rakeModel=RAKE;
P.formationSlots=function(ids     ,kind     ,at     ,axis     ){
 const spec=FORMATIONS[kind]||FORMATIONS.line;
 const men=ids.map((id     )=>this.entity(id)).filter((u     )=>u&&u.alive&&!u.vehicle).sort((a     ,b     )=>a.id-b.id);
 if(!men.length)return[];
 const n=men.length,cos=CinderDMath.cos(axis),sin=CinderDMath.sin(axis),rx=-sin,ry=cos;
 const spacing=spec.spacing*(this.stanceOf?this.stanceOf(men[0].team).spacing:1);
 return men.map((u     ,i     )=>{
  let across=0,along=0;
  if(spec.file)along=-i*spacing;
  else if(spec.stagger){across=(i%2?1:-1)*spacing*.55;along=-Math.floor(i/2)*spacing*.9;}
  else{across=(i-(n-1)/2)*spacing;if(spec.depth)along=-Math.abs(i-(n-1)/2)*spacing*spec.depth;if(spec.slant)along=-i*spacing*spec.slant;}
  return{unit:u,x:clamp(at.x+rx*across+cos*along,2,this.map.w-2),y:clamp(at.y+ry*across+sin*along,2,this.map.h-2),slot:i,across,along};
 });
};
P.formationOrder=function(ids     ,kind     ,at     ){
 const spec=FORMATIONS[kind];if(!spec)return'There is no such formation.';
 const men=ids.map((id     )=>this.entity(id)).filter((u     )=>u&&u.alive&&!u.vehicle);
 if(!men.length)return'Nobody selected who can take that order.';
 const centre={x:men.reduce((a     ,u     )=>a+u.x,0)/men.length,y:men.reduce((a     ,u     )=>a+u.y,0)/men.length};
 const axis=CinderDMath.atan2(at.y-centre.y,at.x-centre.x);
 const slots=this.formationSlots(ids,kind,at,axis);
 const group={id:'fm'+(this.formationCount=(this.formationCount||0)+1),kind,team:men[0].team,at:{...at},axis,ids:slots.map((s     )=>s.unit.id),since:this.time};
 (this.formationGroups??=[]).push(group);
 this.formationGroups=this.formationGroups.filter((g     )=>g===group||(g.ids=g.ids.filter((id     )=>!group.ids.includes(id))).length);
 for(const s of slots){
  const u=s.unit;
  u.manual=true;u.slot=null;u.formation=group.id;u.formationKind=kind;u.formationSlot={x:s.x,y:s.y,slot:s.slot,across:s.across,along:s.along};
  u.formationAxis=axis;u.commitUntil=0;u.tacticalGoal=null;u.path=this.pathTo(u,{x:s.x,y:s.y});u.goal={x:s.x,y:s.y};
  u.order=spec.rake?'rake':'move';u.intent=spec.label+(spec.rake?': walking and searching the frontage':': moving to position');
  if(spec.pace)u.paceOrder=spec.pace;
  if(spec.rake){u.rakeUntil=this.time+180;u.rakeNext=this.time+this.random()*RAKE.burstEvery[1];u.rakeAxis=axis;}else u.rakeUntil=0;
  this.holdReins(u,'hold',null);
 }
 this.log('FORMATION / '+spec.short,spec.note+' '+slots.length+' men.');
 return null;
};
P.clearFormation=function(ids     ){
 for(const id of ids||[]){const u=this.entity(id);if(!u)continue;u.formation=null;u.formationSlot=null;u.rakeUntil=0;if(u.order==='rake')u.order='move';}
 if(this.formationGroups)this.formationGroups=this.formationGroups.filter((g     )=>(g.ids=g.ids.filter((id     )=>!(ids||[]).includes(id))).length);
};
P.keepFormation=function(u     ){
 const group=(this.formationGroups||[]).find((g     )=>g.id===u.formation);
 if(!group){u.formation=null;return;}
 if(u.treating!=null||u.dragging!=null)return;
 const slot=u.formationSlot;if(!slot)return;
 const off=dist(u,slot);
 if(off>2.4&&!u.path.length&&this.time>(u.formationFixAt||0)){u.formationFixAt=this.time+2;u.path=this.pathTo(u,{x:slot.x,y:slot.y});u.goal={x:slot.x,y:slot.y};
  u.intent=(FORMATIONS[u.formationKind]?.label||'Formation')+': closing back onto position';}
 else if(off<=2.4&&!u.path.length)u.intent=(FORMATIONS[u.formationKind]?.label||'Formation')+(u.order==='rake'?': searching his sector':': on position, watching his arc');
};
/* Searching fire is a rifle's or a machine gun's job. A launcher's one round, a grenade launcher's
   burst and a marksman's ten-round magazine are not spent into the ground on the chance that
   somebody is lying in it. */
P.canRake=function(u     ){
 const w=this.ensureWeapon?this.ensureWeapon(u):null;
 if(!w)return u.weapon!=='AT';
 return !w.explosive&&(w.magazine||0)>=20&&w.cyclic!=null;
};
P.stepRake=function(){
 for(const u of this.units){
  if(!u.alive||u.zombie||!(u.rakeUntil>this.time)||u.treating!=null||u.dragging!=null)continue;
  if(u.seen&&u.seen.length){u.intent='Contact: aimed fire instead of searching';continue;}
  if(u.suppression>.55){u.intent='Pinned: searching fire suspended';continue;}
  if(!this.canRake(u)){u.intent='Walking the frontage: his weapon is not for searching fire';continue;}
  if((u.rounds||0)<=0)continue;
  if(this.time>=(u.rakeBurstUntil||0)||!(u.rakeLeft>0)){
   if(this.time<(u.rakeNext||0))continue;
   u.rakeNext=this.time+RAKE.burstEvery[0]+this.random()*(RAKE.burstEvery[1]-RAKE.burstEvery[0]);
   u.rakeBurstUntil=this.time+RAKE.burstFor;
   /* A burst is a handful of rounds, not a magazine: it used to be one round every frame for as
      long as the burst lasted, which emptied a rifle in a second and a belt in seven. */
   u.rakeLeft=RAKE.roundsPerBurst[0]+Math.floor(this.random()*(RAKE.roundsPerBurst[1]-RAKE.roundsPerBurst[0]+1));
   const axis=u.rakeAxis??u.formationAxis??0,depth=RAKE.depth[0]+this.random()*(RAKE.depth[1]-RAKE.depth[0]),wander=(this.random()-.5)*RAKE.wander;
   u.rakeAim={x:clamp(u.x+CinderDMath.cos(axis)*depth-CinderDMath.sin(axis)*wander,1,this.map.w-1),y:clamp(u.y+CinderDMath.sin(axis)*depth+CinderDMath.cos(axis)*wander,1,this.map.h-1),id:'rake:'+u.id};
  }
  if(!u.rakeAim)continue;
  /* At the weapon's own cadence: the same cooldown every other round he fires waits on. */
  if(u.cooldown>0)continue;
  const before=this.stats.shots;
  u.rakeFiring=true;try{this.shoot(u,u.rakeAim);}finally{u.rakeFiring=false;}
  if(this.stats.shots>before){u.rakeShots=(u.rakeShots||0)+(this.stats.shots-before);u.rakeLeft-=this.stats.shots-before;u.intent='Searching fire into his sector';this.stats.rakeRounds=(this.stats.rakeRounds||0)+(this.stats.shots-before);}
  else u.intent='Searching fire: laying on his sector';
 }
};
P.formationStatus=function(team     ){
 return (this.formationGroups||[]).filter((g     )=>g.team===team).map((g     )=>{
  const men=g.ids.map((id     )=>this.entity(id)).filter((u     )=>u&&u.alive);
  const off=men.map((u     )=>u.formationSlot?dist(u,u.formationSlot):0);
  const arrived=men.filter((u     ,i     )=>off[i]<=3);
  const formed=arrived.length>=Math.ceil(men.length*.6);
  const spread=arrived.length?arrived.reduce((a     ,u     )=>a+dist(u,u.formationSlot),0)/arrived.length:0;
  return{id:g.id,kind:g.kind,label:FORMATIONS[g.kind]?.label||g.kind,men:men.length,formed,onPosition:arrived.length,
   travelling:men.length-arrived.length,ragged:formed?Math.round(spread*10)/10:null,
   raking:men.filter((u     )=>u.rakeUntil>this.time).length,rounds:men.reduce((a     ,u     )=>a+(u.rakeShots||0),0)};
 });
};

P.setup=function(){
 setup.call(this);
 this.reins={};this.reinsDefault=S.settings?.reins==='auto'?'auto':'player';
 this.held=[true,false];
 this.boundGroups=[];this.formationGroups=[];this.formationCount=0;
};
P.step=function(dt     ){
 if(this.result)return;
 this.stepReins();
 step.call(this,dt);
 this.stepBounds();
 this.stepRake();
 this.stepMounting?.();
 if(this.formationGroups&&this.formationGroups.length)
  this.formationGroups=this.formationGroups.filter((g     )=>(g.ids=g.ids.filter((id     )=>{const u=this.entity(id);return u&&u.alive;})).length);
};
})();
