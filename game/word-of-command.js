/* GENERATED from src/word-of-command.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Word of command 7.380 — orders said aloud by the man in your hands, acted on by the men who heard them.

   The keys of a man in first person (pov-control.ts T Y U J K N) gave his section its orders by the command bar's own
   channel (possess.ts playerSectionOrder): every man of it had them at once, wherever he was, deaf or not, and "on me"
   was the page telling the section where he was every five seconds. An order is a thing a man says. Here it is said
   like every other word in the battle (cqb-calls.ts P.cqbCall): a sound at the level of his effort, for its air time,
   heard or lost by each listener within thirty metres against the din where that listener is, his ears, his arousal and
   the reports that cover the words; and it is acted on by the men of his section who registered it.

     WHAT HE SAYS   by the order, in the register he talks in now (chatter.ts netRegister: book, easy, pressed,
                    frantic), British and plain: "Right, over to that wall", "Spread out a bit, lads", "Stack on that
                    door", "Debus! Debus!". The page voices it in his own voice (voices-out.ts), as it voices every call.
     HOW LOUD       the least effort (normal 62, raised 68, loud 75, shouted 82 dB at a metre) that is over the din where
                    he stands, by the drill's margin, at the furthest man of his section within earshot: a section in
                    close order hears a raised voice; one spread wide is shouted at, and a shout is heard by the enemy
                    too. Under fire he shouts (the call's own rule).
     WHO ACTS       the men of his section whose ears registered it; they listen for him as a stack listens for its
                    drill (the drill's margin, 0 dB, not the 6 for any other voice). Three in five of the section, him
                    included, and it is the section's task, as the command bar's order is (ai-orders.ts
                    sectionsInSelection, its share): the rest follow their mates. Fewer, and those few act each alone.
     PASSED ON      the first man who heard it and knows to pass it on (mates-word.ts's rule for a contact: his
                    `indicate`, drilled 0.8 against naive 0.1) and has a mate of the section near him and far from the
                    speaker says it again, once an order, after his moment to say it (0.5 s drilled to 2 s naive).
                    The men who hear him act then, and the section takes the task when three in five know it.
     THE ORDERS     move, rush, assault, flank, suppress, take cover, hold and break contact are the command bar's own
                    (ai-orders.ts groupOrder). "On me" is a move to him, kept up as he goes. "Watch that" is a defence
                    where they are facing it, each man's arc narrowed onto it (senses.ts arcOf) but the last man's,
                    who keeps his sector of the all-round watch. "Get behind that" is a defence behind the thing he
                    points at. Spacing and shape (close, normal, open, wide; single file, staggered, arrowhead,
                    extended line) are the section's own, read by its travelling drill (ai-section.ts travelSlots),
                    until it is told otherwise. "Clear that house" is a clearing task (cqc.ts); "stack on that door"
                    the same with the door he named taken first (cqb-team.ts cqbNextDoor); "round the back and in" with
                    the door furthest from him. "Into that house and hold it" is a defence of the building (cqc.ts
                    buildingDefence); "watch that door" a defence off it, facing it. "Mount up" is the battle's own
                    embarking (embark.ts mountUp); "debus" its debussing, heard inside the wagon from beside it.
                    From a seat in a wagon the men in it and the driver hear him; nobody outside does.
     WHO MAY        a man of a side the player holds (ai-orders.ts playerHolds): watching, his words are nobody's orders.

   Switch: S.wordModel.on. Off, an order goes to every man of his section at once, as the command bar's does. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const DM=CinderDMath;

const W     =S.wordModel={on:true,
 /* times the drill's 4.5 m between men (ai-section.ts DRILL.spacing): close 2.5 m, normal 4.5, open 7.7, wide 10.8 */
 spread:{close:.55,normal:1,open:1.7,wide:2.4},
 shapes:['file','stagger','wedge','line'],
 follow:{every:2,moved:5,behind:4},   // s between his section's looks at him; m he must have gone; m behind him they form
 watch:{arc:.3,step:.14,wide:.45},     // rad: a watcher's arc either side, the step between men, the furthest set off it
 guardOff:8,                           // m out from a door the men watching it lie
 debusReach:8,                         // m: a man this close to a wagon is heard inside it
 keep:14,                              // s after it was said that an order still finds men who hear it passed on
 radio:true,                           // he keys his section's personal radio when one of his men is beyond his voice
 stats:{said:0,heard:0,acted:0,whole:0,alone:0,relays:0,unheard:0,door:0,follows:0,refused:0,aboard:0,keyed:0,byRadio:0}};
if(Array.isArray(S.battleShape))S.battleShape.push('_wordQ','_wordFollow','wordLast');
const REG=['book','easy','pressed','frantic'];
/* By register: book, easy, pressed, frantic. {th} is what he points at ("that wall", "the Mule"), {Th} the same capped. */
const BANK     ={
 follow:       ['On me. Keep it tight.','On me, lads.','On me! Move!','On me! Go! Go!'],
 hold:         ['Halt. Go firm here.','Hold it here, lads.','Hold here! Get down!','Stop! Get down!'],
 move:         ['Move to {th}.','Right, over to {th}.','Move! {Th}!','Go! {Th}! Go!'],
 rush:         ['Rush {th}. Don\'t stop.','Leg it over to {th}, don\'t stop!','Rush! {Th}! Go!','Run! {Th}! Now!'],
 assault:      ['Take {th}. Grenades first.','We\'re taking {th}, lads.','Assault! {Th}! Go!','Take it! Go! Go!'],
 flank:        ['Flanking. Round the side and take {th}.','Round the side, lads, and hit {th}.','Flanking! Round the side!','Round the side! Go!'],
 suppress:     ['Rapid fire, {th}.','Rounds down on {th}, lads.','Rapid fire! {Th}!','Fire! {Th}! Keep firing!'],
 cover:        ['Take cover. Watch {th}.','Get in cover, lads.','Take cover!','Cover! Get down!'],
 takecover:    ['Behind {th}, and watch your front.','Get behind {th}, lads.','Behind {th}! Move!','{Th}! Get behind it!'],
 watch:        ['Watch {th}. Eyes on it.','Eyes on {th}, lads.','Watch {th}!','{Th}! Watch it!'],
 withdraw:     ['Break contact. Back to the start line.','Pull back, lads. Steady.','Back! Pull back!','Get back! Back!'],
 spread_close: ['Close up. Two metres.','Close in a bit, lads.','Close up!','Close up! Tight!'],
 spread_normal:['Normal spacing. Five metres.','Five metres, lads.','Five metres!','Spread out!'],
 spread_open:  ['Spread out. Eight metres.','Spread out a bit, lads.','Spread out!','Spread out! Spread out!'],
 spread_wide:  ['Open right out. Ten metres and more.','Right out, lads, open order.','Open order! Right out!','Spread right out!'],
 shape_file:   ['Single file.','Single file, lads.','Single file!','File! One behind the other!'],
 shape_stagger:['Staggered file. Either side.','Stagger it, lads, either side.','Staggered file!','Either side! Stagger!'],
 shape_wedge:  ['Arrowhead.','Arrowhead, lads.','Arrowhead!','Arrowhead! Move!'],
 shape_line:   ['Extended line.','Get on line, lads.','Extended line!','On line! On line!'],
 clear:        ['Clear {th}. Room by room.','Right, we\'re clearing {th}.','Clear {th}! Go!','In! Clear it!'],
 stack:        ['Stack on that door. We go in there.','Stack up on that door, lads.','Stack on the door!','Door! Stack up!'],
 flankin:      ['Round the back. In by the back door.','Round the back and in, lads.','Round the back! In!','Back door! Go!'],
 defend:       ['Into {th}. We hold it.','Get in {th}, we\'re holding it.','Get in {th}! Hold it!','Inside! Hold it!'],
 guard:        ['Watch that door. Nobody in or out.','Eyes on that door, lads.','Watch the door!','Door! Watch it!'],
 mount:        ['Mount up. Into {th}.','In {th}, lads.','Mount up! Move!','In! Get in!'],
 dismount:     ['Debus. Out both sides.','Everybody out, lads.','Debus! Debus!','Out! Out! Out!']
};
const KINDS=new Set(['follow','hold','move','rush','assault','flank','suppress','cover','takecover','watch','withdraw','spread','shape',
 'clear','stack','flankin','defend','guard','mount','dismount']);
const BAR=new Set(['move','rush','assault','flank','suppress','cover','hold','withdraw']);   // the command bar's own orders
const bankKey=(o     )=>o.kind==='spread'?'spread_'+(o.spread||'normal'):o.kind==='shape'?'shape_'+(o.shape||'wedge'):o.kind;

/* The key his words go by while they are said: no drill of CQB2 is to answer "Clear that house" as a team's CLEAR, nor
   "Move! There!" as a stack's MOVE (mates-word.ts keeps its contacts out the same way). */
let SAYING     =null;
const baseKey=S.cqbCallKey;
if(baseKey)S.cqbCallKey=function(text     ){return SAYING||baseKey(text);};
function say(sim     ,u     ,text     ,kind     ,effort     ){
 SAYING='WORD:'+kind;let call=null;
 try{call=sim.cqbCall(u,text,{effort,priority:'priority'});}finally{SAYING=null;}
 return call;
}

/* ---- what he points at ---------------------------------------------------------------------------------------------- */
function houseWord(b     ){const k=String(b&&b.kind||'').toLowerCase();return/house|cottage|farm|villa|home|terrace|bungalow/.test(k)?'house':'building';}
function coverWord(o     ){
 const k=String(o&&(o.kind||o.type)||'').toLowerCase();
 const T       =[[/sandbag/,'those sandbags'],[/wall/,'that wall'],[/tree|trunk|log/,'that tree'],[/rock|boulder|stone/,'that rock'],
  [/car|truck|van|wreck|bus/,'that car'],[/crate|box/,'that crate'],[/hedge|bush/,'that hedge'],[/fence/,'that fence'],
  [/barrel|drum/,'those drums'],[/bank|berm|mound/,'that bank']];
 for(const [re,w] of T)if(re.test(k))return w;
 return'that cover';
}
const buildingById=(sim     ,id     )=>(sim.buildings||[]).find((b     )=>b&&b.id===id)||(sim.buildings||[])[id]||null;
function doorNear(sim     ,b     ,p     ){
 const plan=sim.planOf?sim.planOf(b):null;let best=null,bd=Infinity;
 for(const d of plan&&plan.doors||[])if(d.exterior){const k=Math.hypot(d.x-p.x,d.y-p.y);if(k<bd){bd=k;best=d;}}
 return best;
}
/* The door on the far side from him: the one whose way out of the middle of the building is most nearly his own way in. */
function doorBack(sim     ,b     ,u     ){
 const plan=sim.planOf?sim.planOf(b):null;let best=null,bs=-Infinity;
 const ax=b.x-u.x,ay=b.y-u.y,al=Math.hypot(ax,ay)||1;
 for(const d of plan&&plan.doors||[])if(d.exterior){const dx=d.x-b.x,dy=d.y-b.y,l=Math.hypot(dx,dy)||1,s=(dx*ax+dy*ay)/(l*al);if(s>bs){bs=s;best=d;}}
 return best;
}
/* A point a few metres out from a door, on the line from the middle of the building through it. */
function outside(sim     ,b     ,d     ,k     ){
 const dx=d.x-b.x,dy=d.y-b.y,l=Math.hypot(dx,dy)||1;
 return sim.standable?sim.standable({x:d.x+dx/l*k,y:d.y+dy/l*k}):{x:d.x+dx/l*k,y:d.y+dy/l*k};
}
/* The thing at the end of his look, as he would name it: a wagon, a house, a known enemy, a thing to get behind, or the
   ground. The same tests as the command bar's click (ai-orders.ts readClick): an enemy within reach of the point that
   his side has reported in the last 20 s, a solid under 1.8 m within 3.4 m of it. */
P.wordContext=function(u     ,at     ){
 const out     ={kind:'ground',thing:'there',at:at?{x:at.x,y:at.y}:null,d:at&&u?Math.hypot(at.x-u.x,at.y-u.y):0};
 if(!at||!u)return out;
 let bv     =null,bd=4;
 for(const v of this.vehicles||[]){if(!(v.hp>0)||v.editorRemoved||v.destroyed)continue;const d=Math.hypot(v.x-at.x,v.y-at.y);if(d<bd){bd=d;bv=v;}}
 if(bv){
  const cls=this.vehicleClass?this.vehicleClass(bv):{};
  out.kind='vehicle';out.vehicle=bv.id;out.own=bv.team===u.team;out.seats=(cls.seats||0)>0;out.at={x:bv.x,y:bv.y};
  out.thing='the '+(cls.name||'wagon');
  out.ours=this.units.some((m     )=>m.mounted===bv.id&&m.squad===u.squad);
  return out;
 }
 const b=this.buildingWith?this.buildingWith(at,.6):null;
 if(b&&!b.ruined){const plan=this.planOf?this.planOf(b):null;if(plan&&plan.rooms&&plan.rooms.length){
  out.kind='building';out.building=b.id;out.thing='that '+houseWord(b);
  const dn=doorNear(this,b,at);if(dn){out.door={x:dn.x,y:dn.y};out.doorD=Math.hypot(dn.x-at.x,dn.y-at.y);}
  return out;}}
 let kn     =null,kd=6;
 for(const r of (this.picture?this.picture(u.team):[])||[]){if(this.time-r.time>20)continue;const d=Math.hypot(r.x-at.x,r.y-at.y);if(d<kd){kd=d;kn=r;}}
 if(kn){out.kind='enemy';out.at={x:kn.x,y:kn.y};out.thing='that position';return out;}
 let so     =null,sd=3.4;
 for(const o of this.objects||[]){
  if(!(o.hp>0)||o.vehicle||(o.z||0)>=1.8||o.carries!==undefined||Math.abs(o.x-at.x)>sd||Math.abs(o.y-at.y)>sd)continue;
  const d=Math.hypot(o.x-at.x,o.y-at.y);if(d<sd){sd=d;so=o;}
 }
 if(so){out.kind='cover';out.at={x:so.x,y:so.y};out.thing=coverWord(so);return out;}
 return out;
};

/* ---- the words ------------------------------------------------------------------------------------------------------- */
P.wordText=function(u     ,o     ){
 const B=BANK[bankKey(o)];if(!B)return'';
 const reg=this.netRegister?this.netRegister(u).level:'easy';
 let line=B[Math.max(0,REG.indexOf(reg))],th=o.thing||'there';
 /* "Move to there" is nobody's English: on bare ground the word is "there", or "that ground" where a place is meant */
 if(th==='there'){line=line.replace(/ (to|on) \{th\}/,' {th}');if(!/^(move|rush|suppress|cover)$/.test(o.kind))th='that ground';}
 const Th=th.charAt(0).toUpperCase()+th.slice(1);
 return line.replace(/\{th\}/g,th).replace(/\{Th\}/g,Th);
};
/* The least effort over the din where he stands, by the drill's margin, at the furthest of them within earshot. */
function effortFor(sim     ,u     ,men     ){
 const C=S.cqbFlowParams&&S.cqbFlowParams.calls;if(!C)return undefined;
 if((u.suppression||0)>.3||sim.time-(u.nearMissAt??-99)<2)return'shouted';
 let far=0;for(const v of men){const d=Math.hypot(v.x-u.x,v.y-u.y);if(d<=C.range&&d>far)far=d;}
 if(!far)return'raised';
 const bg=sim.soundBackground?(C.byPlace?sim.soundBackground(u.x,u.y):sim.soundBackground()):55;
 const need=bg+C.margin.drill+20*DM.log10(Math.max(1,far));
 for(const e of ['normal','raised','loud'])if(S.cqbCallLevels[e]>=need)return e;
 return'shouted';
}

/* ---- saying it ------------------------------------------------------------------------------------------------------- */
/* What the order needs before it is worth saying. Returns the reason it is not, or null; fills in the door. */
function needs(sim     ,u     ,o     ){
 switch(o.kind){
  case'move':case'rush':case'assault':case'flank':case'suppress':case'watch':case'takecover':
   return o.at?null:'Look at where you mean first.';
  case'clear':case'stack':case'flankin':case'defend':case'guard':{
   const b=o.building!=null?buildingById(sim,o.building):null;
   if(!b)return'There is no building where you are looking.';
   if(o.kind==='flankin')o.door=doorBack(sim,b,u);
   else if(o.kind==='stack'||o.kind==='guard')o.door=o.door||doorNear(sim,b,o.at||u);
   if((o.kind==='stack'||o.kind==='flankin'||o.kind==='guard')&&!o.door)return'That building has no door to it.';
   if(o.door)o.door={x:o.door.x,y:o.door.y};
   return null;}
  case'mount':{
   const v=(sim.vehicles||[]).find((x     )=>x.id===o.vehicle);
   if(!v||!(v.hp>0)||v.team!==u.team)return'No wagon of ours there.';
   if(!((sim.vehicleClass(v).seats||0)>0))return'There are no seats in the '+(sim.vehicleClass(v).name||'wagon')+'.';
   return null;}
  case'dismount':{
   const v=wagonBeside(sim,u,o);
   if(!v)return'None of his men are in a wagon beside him.';
   o.vehicle=v.id;return null;}
 }
 return null;
}
/* The wagon his men are in, close enough beside him for them to hear him in it. */
function wagonBeside(sim     ,u     ,o     ){
 let best=null,bd=W.debusReach;
 for(const v of sim.vehicles||[]){
  if(!(v.hp>0)||v.team!==u.team)continue;
  const d=Math.hypot(v.x-u.x,v.y-u.y);if(d>bd)continue;
  if(v.id!==o.vehicle&&!sim.units.some((m     )=>m.mounted===v.id&&m.squad===u.squad))continue;
  bd=d;best=v;
 }
 return best;
}

P.sayOrder=function(u     ,o     ){
 o=o||{};
 if(!u||!u.possessed)return{error:'Only the man in your hands gives orders aloud.'};
 if(this.playerHolds&&!this.playerHolds(u.team)){W.stats.refused++;return{error:'Watching: his section fights under its own commander. Take a side (P) to give orders.'};}
 if(!KINDS.has(o.kind))return{error:'There is no such order.'};
 const key=u.squad;if(key==null)return{error:'He has no section to give orders to.'};
 const ctx=o.at?this.wordContext(u,o.at):{kind:'ground',thing:'there',at:null};
 /* at the thing he names: a reported enemy's place, the thing to get behind, the wagon; on a house or the ground, where he looks */
 const at=o.at?(ctx.at&&(ctx.kind==='enemy'||ctx.kind==='cover'||ctx.kind==='vehicle')?ctx.at:{x:o.at.x,y:o.at.y}):null;
 const ord     ={kind:o.kind,at,spread:o.spread||null,shape:o.shape||null,
  building:o.building??ctx.building??null,vehicle:o.vehicle??ctx.vehicle??null,door:o.door||ctx.door||null,
  thing:o.thing||ctx.thing,ctx:ctx.kind,by:u.id,team:u.team,sec:key,t:this.time,text:''};
 if(ord.kind==='mount'&&ord.vehicle==null&&o.at)ord.vehicle=ctx.vehicle;
 /* Seated in a wagon (embark.ts takeSeat: he is not on the ground): the men in it and its driver hear him. */
 const ride=u.mounted!=null?(this.vehicles||[]).find((v     )=>v.id===u.mounted):null;
 if(ride)return sayAboard(this,u,ord,ride);
 const need=needs(this,u,ord);if(need)return{error:need};
 ord.text=this.wordText(u,ord);
 const men=this.sectionMembers(key).filter((v     )=>v.id!==u.id&&!v.possessed);
 if(!W.on){W.stats.said++;doIt(this,ord,u,men,true);return{said:ord.text,heard:men.length,of:men.length,off:true};}
 const call=say(this,u,ord.text,ord.kind,effortFor(this,u,men));
 if(!call)return{error:'He cannot say it now.'};
 call.order=ord;
 const q     ={o:ord,root:call.id,calls:[call],heard:new Set(),acted:new Set(),whole:false,relays:[],until:call.t1+W.keep,of:men.length,last:null};
 (this._wordQ||(this._wordQ=[])).push(q);
 q.last=this.wordLast={t:this.time,by:u.id,sec:key,kind:ord.kind,text:ord.text,heard:0,of:men.length,passed:0,whole:false,ids:[],effort:call.effort,at:ord.at,done:false,radio:null};
 q.radio=keyed(this,u,ord,men,call);
 if(q.radio)q.last.radio={heard:0,done:false};
 W.stats.said++;
 return{said:ord.text,of:men.length,effort:call.effort,radio:!!q.radio};
};
/* Over the set. He keys his section's personal radio as well when one of his men is beyond his voice: further than a
   call carries (cqb-calls.ts range), or where the din needs more than his loudest voice short of a shout, or he is
   under fire and shouting. The words go on the air as the battle's other traffic does (comms.ts transmit: air time by
   the words, a busy net waited for or given up), and each man's own set hears them or not from where he stands
   (radio-net.ts radioManHears: the link, the jamming, the ground between). A man with no set has only the voice. */
function keyed(sim     ,u     ,o     ,men     ,call     ){
 if(!W.radio||o.kind==='dismount'||!sim.transmit||!sim.radioManHears||!sim.radioManSet||!sim.radioManSet(u,'prr'))return null;
 const C=S.cqbFlowParams&&S.cqbFlowParams.calls;if(!C)return null;
 if(call.effort!=='shouted'&&!men.some((v     )=>Math.hypot(v.x-u.x,v.y-u.y)>C.range))return null;
 const rec=sim.transmit({from:u,net:'SQUAD:'+u.squad,text:o.text,type:'ORDER',priority:'priority'});
 if(!rec)return null;
 W.stats.keyed++;
 return{rec,at:rec.time+rec.seconds,done:false,heard:0};
}
/* From a seat: the cabin is one room, so everybody in it hears him; the driver takes "move", "rush" and "hold" as his. */
function sayAboard(sim     ,u     ,o     ,v     ){
 const name=sim.vehicleClass?sim.vehicleClass(v).name||'wagon':'wagon';
 let r     =null;
 if(o.kind==='dismount'){o.text=sim.wordText(u,o);r=sim.debus(v.id,'Ordered out');}
 else if(o.kind==='move'||o.kind==='rush'){
  if(!o.at)return{error:'Look at where you mean first.'};
  o.text='Driver, '+(o.kind==='rush'?'foot down, ':'')+'take us to '+(o.thing==='there'?'there':o.thing)+'.';
  r=sim.groupOrder([v.id],o.kind,o.at,{});
 }
 else if(o.kind==='hold'){o.text='Driver, stop here.';v.path=[];r={said:o.text};}
 else return{error:'Nobody outside the '+name+' hears you in it.'};
 W.stats.said++;W.stats.aboard++;
 sim.wordLast={t:sim.time,by:u.id,sec:u.squad,kind:o.kind,text:o.text,heard:0,of:0,passed:0,whole:true,ids:[],aboard:v.id,at:o.at,done:true};
 if(r&&r.error)return{error:r.error};
 return{said:o.text,aboard:v.id};
}

/* ---- hearing it, and acting ------------------------------------------------------------------------------------------ */
/* The men of his section listen for him as a stack listens for its drill: the drill's margin, not any other voice's. */
const baseThr=P.cqbCallThreshold;
if(baseThr)P.cqbCallThreshold=function(v     ,call     ){
 const T=baseThr.apply(this,arguments       );
 const o=call&&call.order;
 if(!W.on||!o||v.team!==o.team||v.squad!==o.sec)return T;
 const M=S.cqbFlowParams&&S.cqbFlowParams.calls&&S.cqbFlowParams.calls.margin||{drill:0,other:6};
 return T-(M.other-M.drill);
};
const centroid=(men     )=>({x:men.reduce((s     ,u     )=>s+u.x,0)/men.length,y:men.reduce((s     ,u     )=>s+u.y,0)/men.length});
const ahead=(u     ,k     )=>({x:u.x+DM.cos(u.facing||0)*k,y:u.y+DM.sin(u.facing||0)*k});
function threatOf(sim     ,o     ,at     ){return sim.primaryContact&&sim.sectionPicture?sim.primaryContact(sim.sectionPicture(o.sec),at):null;}
/* The share of the section, him included, that knows it: three in five makes it the section's (ai-orders.ts). */
function share(){return S.movementModel&&S.movementModel.sectionShare||.6;}
function actOn(sim     ,q     ,fresh     ){
 if(q.whole)return;                       // the section has it already: whoever hears it now is in it
 const o=q.o,by=sim.entity(o.by);
 const all=sim.sectionMembers(o.sec).filter((v     )=>v.id!==o.by&&!v.possessed);
 const knows=all.filter((v     )=>q.heard.has(v.id)).length;
 if((knows+1)/(all.length+1)>=share()){
  q.whole=true;W.stats.whole++;
  for(const v of all)q.acted.add(v.id);
  doIt(sim,o,by,all,true);
  return;
 }
 const now=fresh.filter((v     )=>!q.acted.has(v.id));
 if(!now.length)return;
 for(const v of now)q.acted.add(v.id);
 W.stats.alone+=now.length;
 doIt(sim,o,by,now,false);
}
function doIt(sim     ,o     ,by     ,men     ,whole     ){
 if(!by)return;
 W.stats.acted+=men.length;
 const ids=men.map((v     )=>v.id);
 if(BAR.has(o.kind)){
  /* him too, so that the command bar's own share reads it as his section's */
  if(whole)ids.push(by.id);
  const at=o.at||(o.kind==='cover'?ahead(by,30):null);
  const r=sim.groupOrder(ids,o.kind,at,{perMan:!whole,said:true});
  if(at&&sim.orderMarks)sim.orderMarks.push({x:at.x,y:at.y,kind:o.kind,life:3});
  return r;
 }
 switch(o.kind){
  case'follow':return follow(sim,o,by,men,whole);
  case'watch':case'guard':case'takecover':case'defend':return defend(sim,o,by,men,whole);
  case'clear':case'stack':case'flankin':return clearIt(sim,o,by,men,whole);
  case'spread':case'shape':{
   /* a formation is the section's: it changes when most of them know */
   if(!whole)return;
   const sec=sim.sectionState(o.sec),w=sec.word||(sec.word={spread:1,shape:null,watch:null});
   if(o.kind==='spread')w.spread=W.spread[o.spread]||1;else w.shape=o.shape==='wedge'?null:o.shape;
   return;}
  case'dismount':return sim.debus(o.vehicle,'Ordered out');
  case'mount':{
   const r=sim.mountUp(whole?sim.sectionMembers(o.sec).filter((v     )=>v.id!==by.id&&!v.possessed).map((v     )=>v.id):ids,o.vehicle,{by:'player'});
   return r;}
 }
}
/* "On me": a move to a point a few metres behind him, facing the way he faces, kept up as he goes (stepWords). */
function behind(sim     ,u     ){const k=W.follow.behind;const p={x:u.x-DM.cos(u.facing||0)*k,y:u.y-DM.sin(u.facing||0)*k};return sim.standable?sim.standable(p):p;}
function follow(sim     ,o     ,by     ,men     ,whole     ){
 const p=behind(sim,by);
 if(!whole)return sim.groupOrder(men.map((v     )=>v.id),'move',p,{perMan:true,said:true});
 const t=S._newTask('MOVE',p,{by:'player',face:ahead(by,30),label:'their commander',reason:'Ordered: '+o.text});
 if(sim.giveSectionTask(o.sec,t,true))(sim._wordFollow||(sim._wordFollow={}))[o.sec]={by:by.id,task:t.id,at:{x:by.x,y:by.y},next:sim.time+W.follow.every};
}
function defend(sim     ,o     ,by     ,men     ,whole     ){
 let at     =null,face     =null,watch     =null;
 switch(o.kind){
  case'watch':at=sim.standable(centroid(men.concat([by])));face={x:o.at.x,y:o.at.y};watch=face;break;
  case'guard':{const D=o.door,dx=by.x-D.x,dy=by.y-D.y,l=Math.hypot(dx,dy)||1;
   at=sim.standable({x:D.x+dx/l*W.guardOff,y:D.y+dy/l*W.guardOff});face={x:D.x,y:D.y};watch=face;break;}
  case'takecover':{
   /* behind it from the enemy the section knows of, else from the way he is looking past it */
   const c=o.at,th=threatOf(sim,o,c);
   const ax=th?th.x-c.x:c.x-by.x,ay=th?th.y-c.y:c.y-by.y,l=Math.hypot(ax,ay)||1;
   at=sim.standable({x:c.x-ax/l*1.6,y:c.y-ay/l*1.6});face={x:c.x+ax/l*30,y:c.y+ay/l*30};break;}
  case'defend':{const b=buildingById(sim,o.building);if(!b)return;at={x:b.x,y:b.y};const th=threatOf(sim,o,at);face=th?{x:th.x,y:th.y}:ahead(by,40);break;}
 }
 if(!at)return;
 if(!whole){
  const ids=men.map((v     )=>v.id);
  return o.kind==='watch'||o.kind==='guard'?sim.groupOrder(ids,'cover',face,{perMan:true,said:true}):sim.groupOrder(ids,'move',at,{perMan:true,said:true});
 }
 const t=S._newTask('DEFEND',at,{by:'player',face,reason:'Ordered: '+o.text});
 if(sim.giveSectionTask(o.sec,t,true)){
  const sec=sim.sectionState(o.sec),w=sec.word||(sec.word={spread:1,shape:null,watch:null});
  w.watch=watch?{x:watch.x,y:watch.y,task:t.id}:null;
 }
}
function clearIt(sim     ,o     ,by     ,men     ,whole     ){
 const b=buildingById(sim,o.building);if(!b)return;
 const door=o.kind==='clear'?null:o.door;
 if(!whole){
  /* the few who heard go to the door (the one he named, or the nearest) and wait there for the rest */
  const d=door||doorNear(sim,b,centroid(men));
  return sim.groupOrder(men.map((v     )=>v.id),'move',d?outside(sim,b,d,3):{x:b.x,y:b.y},{perMan:true,said:true});
 }
 const t=S._newTask('CLEAR',{x:b.x,y:b.y},{building:b.id,by:'player',reason:'Ordered: '+o.text,wordDoor:door?{x:door.x,y:door.y}:null});
 sim.giveSectionTask(o.sec,t,true);
}

/* A man who heard it and knows to pass it on says it again: mates-word.ts's choice (by his `indicate`, relay scored
   0.8 drilled and 0.1 naive against not 0.2 and 0.4), its distances and its moment to say it. */
function relayFrom(sim     ,q     ,c     ,fresh     ){
 const MW=S.mateModel&&S.mateModel.word;
 if(!MW||!sim.mateKeyA||!fresh.length||q.relays.length)return;
 const by=sim.entity(c.by);if(!by)return;
 const all=sim.sectionMembers(q.o.sec);
 for(const v of fresh){
  const A=sim.mateKeyA(v,'indicate');
  if(A*.8+(1-A)*.1<=A*.2+(1-A)*.4)continue;
  if(!all.some((w     )=>w!==v&&w.id!==q.o.by&&!w.possessed&&dist(w,by)>MW.relayFar&&dist(w,v)<MW.relayNear))continue;
  q.relays.push({by:v.id,at:sim.time+sim.mateKeyTau(v,'indicate',MW.relayTau),done:false});
  return;
 }
}

/* ---- the step -------------------------------------------------------------------------------------------------------- */
P.stepWords=function(){
 const Q=this._wordQ;
 if(Q&&Q.length){
  for(const q of Q){
   for(const c of q.calls){
    if(!c.done||c._wordSeen)continue;
    c._wordSeen=true;
    const fresh       =[];
    for(const id of c.heard){
     const v=this.entity(id);
     if(!v||v.team!==q.o.team||v.squad!==q.o.sec||v.possessed||v.id===q.o.by||q.heard.has(id))continue;
     q.heard.add(id);fresh.push(v);
    }
    W.stats.heard+=fresh.length;
    /* why the rest did not, for his screen: too far, under the din where they are (and their own arousal), or the
       words covered by firing (the call's own tests, by elimination: over the threshold and still not heard) */
    if(q.last&&!c.relay){
     const C=S.cqbFlowParams&&S.cqbFlowParams.calls;q.why=new Map();
     for(const v of this.sectionMembers(q.o.sec)){
      if(v.id===q.o.by||v.possessed||q.heard.has(v.id))continue;
      q.why.set(v.id,!C||Math.hypot(v.x-c.x,v.y-c.y)>C.range?'far':this.cqbCallLevelAt(c,v)<this.cqbCallThreshold(v,c)?'din':'fire');
     }
    }
    if(q.o.kind==='dismount'){if(!q.debussed){q.debussed=true;const by=this.entity(q.o.by),v=(this.vehicles||[]).find((x     )=>x.id===q.o.vehicle);
     if(by&&v&&Math.hypot(v.x-by.x,v.y-by.y)<=W.debusReach)this.debus(v.id,'Ordered out');}}
    else if(fresh.length)actOn(this,q,fresh);
    relayFrom(this,q,c,fresh);
   }
   for(const R of q.relays){
    if(R.done||this.time<R.at)continue;
    R.done=true;
    const v=this.entity(R.by);
    if(!v||!v.alive||v.incapacitated)continue;
    /* he heard it go out on his own set as well: the net has it, and there is nothing to pass on */
    const onAir=q.radio&&q.radio.done?this.radioManHears(q.radio.rec,v):null;
    if(onAir&&onAir.heard)continue;
    const deaf=this.sectionMembers(q.o.sec).filter((w     )=>!q.heard.has(w.id)&&w.id!==q.o.by);
    const text=this.wordText(v,q.o).replace(/[.!]+$/,'')+', pass it on!';
    const call=say(this,v,text,q.o.kind,effortFor(this,v,deaf));
    if(call){call.order=q.o;call.relay=1;q.calls.push(call);W.stats.relays++;R.said=true;}
   }
   /* the words on the air, said out: whoever's own set heard them has the order as if he had heard the voice */
   const RQ=q.radio;
   if(RQ&&!RQ.done&&this.time>=RQ.at){
    RQ.done=true;
    const fresh       =[];
    for(const v of this.sectionMembers(q.o.sec)){
     if(v.id===q.o.by||v.possessed||!v.alive||q.heard.has(v.id))continue;
     const h=this.radioManHears(RQ.rec,v);
     if(h&&h.heard){q.heard.add(v.id);fresh.push(v);}
    }
    RQ.heard=fresh.length;W.stats.heard+=fresh.length;W.stats.byRadio+=fresh.length;
    if(fresh.length)actOn(this,q,fresh);
   }
   const L=q.last;
   /* passed on: the relays a man said, not those he let go because his own set had already given it to the net (his
      screen said "passed on" for a word nobody passed on) */
   if(L){L.heard=q.heard.size;L.ids=[...q.heard];L.passed=q.relays.filter((R     )=>R.said).length;L.whole=q.whole;
    /* why the rest have not: the voice's reason for each, while he has not heard it by any way since */
    if(q.why){const lost     ={far:0,din:0,fire:0};for(const [id,w] of q.why)if(!q.heard.has(id))lost[w]++;L.lost=lost;}
    if(RQ)L.radio={heard:RQ.heard,done:RQ.done};}
  }
  const keep=[];
  for(const q of Q){
   if(this.time<q.until||q.calls.some((c     )=>!c.done)||q.relays.some((R     )=>!R.done)||q.radio&&!q.radio.done){keep.push(q);continue;}
   W.stats.unheard+=Math.max(0,q.of-q.heard.size);
   if(q.last)q.last.done=true;
  }
  this._wordQ=keep;
 }
 /* "On me", kept up: the section looks to him every two seconds, and if he has gone on it goes on after him. */
 const F=this._wordFollow;
 if(F)for(const key in F){
  const f=F[key],sec=this.sectionAI&&this.sectionAI[key],t=sec&&sec.task,u=this.entity(f.by);
  if(!t||t.id!==f.task||!u||!u.alive||!u.possessed||u.squad!==key){delete F[key];continue;}
  if(this.time<f.next)continue;
  f.next=this.time+W.follow.every;
  if(Math.hypot(u.x-f.at.x,u.y-f.at.y)<W.follow.moved)continue;
  f.at={x:u.x,y:u.y};
  const p=behind(this,u);
  t.at={x:p.x,y:p.y};t.face=ahead(u,30);
  sec.done=false;sec.route=null;
  W.stats.follows++;
 }
};

/* ---- where the section's eyes go, and the door it goes in by ---------------------------------------------------------- */
/* "Watch that": the arc of each man of a section on its defence is laid onto the point, a little apart man from man;
   the last man of four or more keeps his own sector of the all-round watch. An enemy seen since takes the eyes, as ever. */
const baseArc=P.arcOf;
if(baseArc)P.arcOf=function(u     ,threat     ){
 const a=baseArc.call(this,u,threat);
 if(!a||!W.on)return a;
 const sec=this.sectionAI&&this.sectionAI[u.squad],w=sec&&sec.word&&sec.word.watch;
 if(!w||!sec.task||sec.task.id!==w.task||threat&&this.time-threat.time<30)return a;
 const n=this.arcRank?this.arcRank(u):0,R=this._arcRanks&&this._arcRanks[u.squad],N=R?R.n:0;
 if(N>=4&&n===N-1)return a;
 const off=n===0?0:(n%2?1:-1)*Math.ceil(n/2)*W.watch.step;
 return{centre:DM.atan2(w.y-u.y,w.x-u.x)+clamp(off,-W.watch.wide,W.watch.wide),width:W.watch.arc};
};
/* "Stack on that door", "round the back and in": the first way in is the door he named, until its room is cleared or
   the team has found no way to it; then the drill's own choice (cqb-team.ts cqbNextDoor, cqc.ts nextEntry). */
function told(sim     ,sec     ,men     ,b     ){
 const t=sec.task,D=t&&t.wordDoor,Q=sec.cqc;
 if(!W.on||!D||t.building!==b.id)return null;
 const plan=sim.planOf(b);
 const d=(plan.doors||[]).find((e     )=>e.exterior&&Math.abs(e.x-D.x)<.6&&Math.abs(e.y-D.y)<.6);
 if(!d)return null;
 const id=d.rooms[0]>=0?d.rooms[0]:d.rooms[1];
 const into=plan.rooms.find((r     )=>r.id===id);
 if(!into||sim.roomCleared(sec.team,b,into))return null;
 const key=d.x+':'+d.y+':'+into.id;
 if(Q&&(Q.fails||[]).some((f     )=>f.key===key||f.why==='room'&&f.room===into.id))return null;
 if(Q&&Q.bad&&Q.bad.has(key))return null;
 if(Q)Q.commit={key,at:sim.time};
 W.stats.door++;
 const lead=men[0]||b;
 return{door:d,into,from:null,score:0,route:Math.hypot(d.x-lead.x,d.y-lead.y),why:'the door he was told'};
}
const baseNext=P.cqbNextDoor;
if(baseNext)P.cqbNextDoor=function(sec     ,men     ,b     ){return told(this,sec,men,b)||baseNext.call(this,sec,men,b);};
const baseEntry=P.nextEntry;
if(baseEntry)P.nextEntry=function(sec     ,men     ,b     ){return told(this,sec,men,b)||baseEntry.call(this,sec,men,b);};

const E=typeof CinderEngine!=='undefined'?CinderEngine:null;
if(E)E.system({name:'word.orders',reads:['calls.heard','sections','units.pose'],writes:['sections.task','sections.word','units.orders'],
 phase:'end',when:(sim     )=>!!(sim._wordQ&&sim._wordQ.length||sim._wordFollow&&Object.keys(sim._wordFollow).length),
 run(sim     ){sim.stepWords();}});
})();
