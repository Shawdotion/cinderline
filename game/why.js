/* GENERATED from src/why.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The why (On sight 7.395): what a man is doing and why, read as it happens.

   A man who can see an armed enemy is, at any step, either firing at him or not, and when he is not there is always
   one reason, which some file of the battle decided. This reads it, for any man, live:

   THE VERDICT  every step, the first gate of the shot's chain he did not pass, in the chain's own order: the round left
                (fire); knocked off his aim by a hit; his hands full (a dressing, a man he drags or carries, a throw);
                between rounds; reloading; told to hold his fire; too suppressed to; chose nobody to shoot at; out
                of his range; his weapon not on the man (and whether because he is on the move); not allowed to fire
                walking at that range; his weapon not up; his sight picture not made; holding the round back for a
                better moment; a mate in his line; stopped by some other rung of the ladder (named); or not trying to
                fire at all. Read from the frames why-layers.ts keeps of his calls, so a rung that returns without a
                word is still named by its file. Each verdict carries the words, the rung's file and line, the man he
                was dealing with and the range.
   THE STORY    for a man looked at closely (deep), every change to what he is doing, kept with the file and line of the
                code that made it: his job (intent), his route, his posture, his fire order, his place, his errand, what
                he fires on, his mark. A job that changes seven times in three seconds is a man being pulled about, and
                the story says by whom.
   THE STRIP    his verdict every tenth of a second over the last forty seconds, for the panel's timeline (why-ui.ts).
   THE TALLY    the battle's own: man-seconds that men who could see an armed enemy spent under each verdict, by side
                (the number a change to the AI moves; tools/ai/why.cjs prints it).

   ONE WORLD. Nothing here decides anything. It reads the battle's men, their calls and their writes; the man is the
   battle's man. Watching changes nothing (why-layers.ts): the same battle, to the bit, watched or not.

   THE CONTRACT
   S.whyModel                {on, keep, deepCap}: the switch, seconds of strip kept, story entries kept a man
   S.whyGates                [{code, words, colour}] in the chain's order, for the panel and the legend
   P.whyWatch(u, deep)       watch a man (deep: his story too); P.whyUnwatch(u); P.whyWatchAll(on)
   P.whyOf(u)                {code, words, detail, by, target, d, off, since, sees} now
   P.whyStory(u)             his story, oldest first; P.whyStrip(u) [t, code index] pairs
   sim.whyTally              {codes: {code: s}, side: [{code: s}, {code: s}], jobs: {code: {job: s}}, seconds}: a job
                             is his section's drill and his place's reason (or his errand), so a verdict is traced to
                             the drill that gave it
   CinderEngine 'why.read'   the end-of-step reader */
(function(root     ){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S,dist}=root.CinderSim,P=S.prototype;
const W=S.whyWatch;if(!W)return;
const WHY     =S.whyModel={on:true,keep:40,deepCap:400,every:.1};
const GATES       =S.whyGates=[
 {code:'fire',words:'Firing',colour:'#e8503a'},
 {code:'gap',words:'Between rounds',colour:'#c9573f'},
 {code:'reload',words:'Reloading',colour:'#9a6b4a'},
 {code:'hold',words:'Told to hold his fire',colour:'#6d7bd1'},
 {code:'pinned',words:'Too suppressed to fire',colour:'#8a5bb5'},
 {code:'choose',words:'Sees him, shoots at nobody',colour:'#4f9fb0'},
 {code:'range',words:'Out of his range',colour:'#6a8a96'},
 {code:'off',words:'Moving, his weapon off the man',colour:'#e0a028'},
 {code:'turn',words:'Turning onto the man',colour:'#d8c040'},
 {code:'walk',words:'Walking: no shots past 25 m',colour:'#f07b22'},
 {code:'raise',words:'Bringing his weapon up',colour:'#b7c95a'},
 {code:'aim',words:'Making his sight picture',colour:'#8cc46a'},
 {code:'press',words:'Holding the round for a better moment',colour:'#5fb38a'},
 {code:'mate',words:'A mate in his line',colour:'#3fa3d8'},
 {code:'hit',words:'Hit: knocked off his aim',colour:'#c23b6b'},
 {code:'hands',words:'His hands full (a wound, a man, a throw)',colour:'#a07ac8'},
 {code:'covered',words:'Covering a man at his own wounds',colour:'#7fb7c2'},
 {code:'rung',words:'Stopped by a layer',colour:'#b0b0b0'},
 {code:'busy',words:'Not trying to fire',colour:'#9b8f83'},
 {code:'area',words:'Firing on a place, nobody in sight',colour:'#7a4a3a'},
 {code:'clear',words:'No armed enemy in sight',colour:'#3a4146'},
 {code:'down',words:'Down',colour:'#222'}];
const GI     ={};GATES.forEach((g,i)=>GI[g.code]=i);
const FIELDS=['intent','path','posture','roe','slot','errand','fireAt','aimTarget'];
const recs=new Map();   // man -> his record
const deg=(a        )=>Math.round(Math.abs(a)*180/Math.PI);
const wrap=(a        )=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
const nameOf=(sim     ,v     )=>{if(!v)return '';if(v.id==null||typeof v.id!=='number')return v.vehicle?'a vehicle':'a place';
 const p=sim.ensurePerson?sim.ensurePerson(v):v.person;return p&&p.name?p.name:(v.vehicle?'vehicle ':'man ')+v.id;};
function recOf(sim     ,u     ){
 let r=recs.get(u);
 if(!r){r={u,sim,deep:false,calls:{},story:[],strip:[],stripAt:-1,now:null,since:0,store:null};recs.set(u,r);}
 r.sim=sim;return r;
}
/* ---- the frames: every call a watched man makes down the chain ---------------------------------------------- */
W.note=function(sim     ,fr     ){
 const r=recs.get(fr.u);if(!r)return;
 if(fr.name==='shoot')fr.intentAfter=fr.u.intent;
 (r.calls[fr.name]||(r.calls[fr.name]=[])).push(fr);
};
/* ---- the story: who wrote what, for a man watched deep ---------------------------------------------------------- */
function said(sim     ,F        ,o     ,n     ){
 switch(F){
  case 'intent':return n==null||n===''?null:String(n);
  case 'path':{
   const a=Array.isArray(o)&&o.length?o[o.length-1]:null,b=Array.isArray(n)&&n.length?n[n.length-1]:null;
   if(!a&&!b)return null;if(a&&b&&Math.hypot(a.x-b.x,a.y-b.y)<1)return null;
   return b?'route: '+n.length+' points, to '+Math.round(b.x)+','+Math.round(b.y):'route cleared: stands where he is';}
  case 'posture':return 'posture: '+n;
  case 'roe':return 'fire order: '+(n==='hold'?'hold fire':n||'free');
  case 'slot':{
   /* a place made afresh every think with the same reason, within a metre, is the same place (cqc.js re-sets its stack's) */
   const w=(x     )=>x?x.why||x.task||'a place':null;
   if(o&&n&&w(o)===w(n)&&Math.hypot((o.x||0)-(n.x||0),(o.y||0)-(n.y||0))<1)return null;
   return n?'his place: '+w(n):'no place of his own';}
  case 'errand':return n?'errand: '+(n.why||(n.care!=null?'to a casualty':n.kind||'an errand')):'errand over';
  case 'fireAt':return n?'fire on a place'+(n.id?' ('+String(n.id).split(':')[0]+')':''):(o?'no place to fire on':null);
  case 'aimTarget':return n==null?(o==null?null:'off his mark'):n==='area'?'his mark: a place':'his mark: '+nameOf(sim,sim.entity?sim.entity(n):null);
 }
 return null;
}
/* One write in a man's story. Who wrote it is read off the stack, but only when somebody asks (the panel, a verdict, a
   tool): the stack is caught as the write happens and turned into a file and line the first time `by` is read. Read at
   every write, it was most of what following a man cost (about a millisecond a step in the yard, 2026-12-20). */
function Wrote(          t        ,tick        ,F        ,text        ){this.t=t;this.tick=tick;this.F=F;this.text=text;this.err=new Error();this._by=undefined;}
Object.defineProperty(Wrote.prototype,'by',{get(){if(this._by===undefined){this._by=this.err?S.whyWriter(this.err.stack):null;this.err=null;}return this._by;}});
Wrote.prototype.toJSON=function(){return{t:this.t,tick:this.tick,F:this.F,text:this.text,by:this.by};};
function wrote(r     ,F        ,o     ,n     ){
 const sim=r.sim,text=said(sim,F,o,n);if(text==null)return;
 const e=new (Wrote       )(sim.time,sim.tick,F,text);
 r.story.push(e);if(r.story.length>WHY.deepCap)r.story.splice(0,r.story.length-WHY.deepCap);
 const fr=W.frame;if(fr&&fr.u===r.u)fr.writes.push(e);
}
function deepOn(r     ){
 if(r.store)return;r.store={};
 const u=r.u;
 for(const F of FIELDS){
  const d=Object.getOwnPropertyDescriptor(u,F);
  if(!d||!('value' in d)||!d.configurable)continue;
  let v=d.value;r.store[F]=d.enumerable;
  Object.defineProperty(u,F,{configurable:true,enumerable:d.enumerable,get(){return v;},set(n     ){const o=v;v=n;if(n!==o)wrote(r,F,o,n);}});
 }
}
function deepOff(r     ){
 if(!r.store)return;const u=r.u;
 for(const F of Object.keys(r.store)){const v=u[F];Object.defineProperty(u,F,{value:v,writable:true,configurable:true,enumerable:r.store[F]});}
 r.store=null;
}
/* ---- watching --------------------------------------------------------------------------------------------------- */
P.whyWatch=function(u     ,deep          ){
 if(!u||!WHY.on)return null;
 /* men of a battle that is over are let go: a new battle is watched afresh */
 for(const [m,o] of recs)if(o.sim!==this){deepOff(o);recs.delete(m);W.men.delete(m);}
 W.n=W.men.size;
 const r=recOf(this,u);
 if(!W.men.has(u)){W.men.add(u);W.n=W.men.size;}
 if(deep&&!r.deep){r.deep=true;deepOn(r);}else if(deep===false&&r.deep){r.deep=false;deepOff(r);}
 return r;
};
P.whyUnwatch=function(u     ){
 const r=recs.get(u);if(r){deepOff(r);recs.delete(u);}
 if(W.men.delete(u))W.n=W.men.size;
};
P.whyWatchAll=function(on         ){
 if(on){for(const u of this.units)if(!u.vehicle&&!u.zombie)this.whyWatch(u);}
 else for(const u of [...W.men])if(!recs.get(u)||!recs.get(u).deep)this.whyUnwatch(u);
};
P.whyOf=function(u     ){const r=recs.get(u);return r?r.now:null;};
P.whyStory=function(u     ){const r=recs.get(u);return r?r.story:[];};
P.whyStrip=function(u     ){const r=recs.get(u);return r?r.strip:[];};
P.whyRec=function(u     ){return recs.get(u)||null;};
/* ---- the verdict -------------------------------------------------------------------------------------------- */
const last=(a     )=>a&&a.length?a[a.length-1]:null;
/* The rung that turned an answer: read inner to outer, the first rung whose answer is not the one it was given. */
function turnedBy(fr     ){
 const ret=fr.ret;let prev     =undefined,by=null;
 for(let i=0;i<ret.length;i+=2){const v=ret[i+1],k=v&&typeof v==='object'?v.id??v:v;if(i>0&&k!==prev)by=ret[i];prev=k;}
 return by||ret[0]||null;
}
function armedFoes(sim     ,u     ){
 const out=[];
 for(const id of u.seen||[]){
  const e=sim.entity?sim.entity(id):null;
  if(!e||e.team===u.team||e.civilian)continue;
  if(sim.threatens?!sim.threatens(e):!e.alive)continue;
  if(!e.vehicle&&sim.canShoot&&!sim.canShoot(e))continue;
  out.push(e);
 }
 return out;
}
function verdict(sim     ,r     ){
 const u=r.u,c=r.calls,now=sim.time;
 const v     ={code:'clear',words:'',detail:'',by:null,target:null,d:null,off:null,sees:0};
 if(!u.alive||u.dead||u.incapacitated){v.code='down';return v;}
 /* (covered.ts) the men he holds at their own wounds are in his sight but not his to shoot: counted apart */
 const all=armedFoes(sim,u),foes=sim.holdsAt?all.filter((e     )=>!sim.holdsAt(u,e)):all;v.sees=all.length;
 const near=foes.reduce((b     ,e     )=>!b||dist(u,e)<dist(u,b)?e:b,null);
 const sh=last(c.shoot),sel=last(c.selectTarget),gate=last(c.shotGate),raise=last(c.raiseGate),press=last(c.pressHold);
 const fired=(c.shoot||[]).some((f     )=>f.fired);
 let target=fired?(c.shoot.find((f     )=>f.fired).arg):sh?sh.arg:sel&&sel.r?sel.r:near;
 if(target&&target.id!=null&&typeof target.id==='number'&&sim.entity)target=sim.entity(target.id)||target;
 v.target=target||null;
 if(target){v.d=dist(u,target);v.off=wrap(Math.atan2(target.y-u.y,target.x-u.x)-(u.facing??u.angle??0));}
 const moving=!!(u.path&&u.path.length);
 /* With no armed enemy in his sight he is not counted, whatever he is doing: rounds onto a place are not a man held */
 if(!all.length){v.code=fired||sh&&u.fireAt?'area':'clear';return v;}
 if(fired){v.code='fire';return v;}
 if(!foes.length){v.code='covered';const h=all.reduce((b     ,e     )=>!b||dist(u,e)<dist(u,b)?e:b,null);v.target=h;v.d=dist(u,h);v.detail=u.coverHold?'weapon '+(u.coverHold==='aim'?'on his sights':u.coverHold==='high'?'at the high ready':'at the low ready'):'';return v;}
 /* a round has just knocked him about (wounds.js reactionUntil), or his hands are on something else: a dressing, a man he
    drags or carries, a grenade (fall-of-shot.js, senses.js handsBusy) */
 if(now<(u.reactionUntil||0)){v.code='hit';return v;}
 if(u.treating!=null||u.dragging!=null||u.carryingFor!=null||(u.throwUntil||0)>now){v.code='hands';
  v.detail=u.treating!=null?(u.treating===u.id?'his own wound':'a wounded man'):u.dragging!=null?'dragging a man':u.carryingFor!=null?'carrying':'throwing';return v;}
 if(u.rounds<=0||now<(u.reloadUntil||0)){v.code='reload';return v;}
 if(u.cooldown>0&&now-(u.shotAt??-99)<1.5){v.code='gap';return v;}
 if(u.roe==='hold'){v.code='hold';v.by=lastWriter(r,'roe');return v;}
 if(u.suppression>=.9){v.code='pinned';return v;}
 if(sel&&sel.r==null&&!sh){v.code='choose';v.by=turnedBy(sel);return v;}
 if(sel&&!sh){v.code='range';return v;}
 if(sh){
  const said=String(sh.intentAfter||'');
  const w=sh.writes.find((e     )=>e.F==='intent');
  if(gate&&gate.r===false){v.code=moving?'off':'turn';v.by=w?w.by:(gate.path.length?last(gate.path):null);v.detail=said;return v;}
  if(/withholding unaimed/.test(said)){v.code='walk';v.by=w?w.by:{file:'weapons.ts',line:288};return v;}
  if(/Check fire|in his line|keeping the gun off/i.test(said)){v.code='mate';v.by=w?w.by:last(sh.path);v.detail=said;return v;}
  if(raise&&raise.r===true){v.code='raise';v.by=last(raise.path);return v;}
  if(now<(u.aimReady||0)){v.code='aim';v.detail=(u.aimReady-now).toFixed(1)+' s to go';return v;}
  if(press&&press.r===true){v.code='press';v.by=last(press.path);return v;}
  const deep=last(sh.path);v.code='rung';v.by=deep;v.detail=said;return v;
 }
 /* A rung that refuses a round often sets his cooldown before he may try again (a mate in his line, line-of-fire.js);
    until it runs out nothing calls the chain, and the reason he is not firing is still that rung's. */
 const was=r.now;
 if(u.cooldown>0&&was&&REFUSED.has(was.code)&&now-(was.at??-99)<1.5){Object.assign(v,{code:was.code,by:was.by,detail:was.detail,at:was.at});return v;}
 if(u.cooldown>0){v.code='busy';v.detail='weapon not ready';return v;}
 v.code='busy';v.detail=u.intent||'';return v;
}
const REFUSED=new Set(['off','turn','walk','raise','aim','press','mate','rung']);
function lastWriter(r     ,F        ){for(let i=r.story.length-1;i>=0;i--)if(r.story[i].F===F)return r.story[i].by;return null;}
function words(sim     ,v     ){
 const g=GATES[GI[v.code]],who=v.target?nameOf(sim,v.target):'',d=v.d!=null?Math.round(v.d)+' m':'';
 switch(v.code){
  case 'fire':return who?'Firing at '+who+', '+d:'Firing on a place';
  case 'gap':return 'Firing at '+who+', '+d+': between rounds';
  case 'off':return 'On the move, his weapon '+deg(v.off||0)+'° off '+who+', '+d;
  case 'turn':return 'Turning onto '+who+', '+deg(v.off||0)+'° off, '+d;
  case 'walk':return 'Walking: no shots past 25 m at '+who+', '+d;
  case 'aim':return 'Making his sight picture on '+who+', '+d+(v.detail?' ('+v.detail+')':'');
  case 'choose':return 'Sees '+v.sees+(v.sees===1?' armed enemy':' armed enemies')+', shoots at nobody';
  case 'busy':return 'Sees '+(who||'an armed enemy')+(d?', '+d:'')+', not trying to fire'+(v.detail?': '+v.detail:'');
  case 'hands':return 'His hands full ('+v.detail+'): '+who+', '+d;
  case 'clear':return 'No armed enemy in sight';
  case 'area':return 'Firing on a place, no armed enemy in sight';
  case 'down':return 'Down';
 }
 return g.words+(who?': '+who+(d?', '+d:''):'');
}
/* ---- the reader ------------------------------------------------------------------------------------------------ */
/* What the arbiter had him doing when the verdict was read: his section's drill and his place's reason, or his errand.
   The tally keeps the seconds of each verdict by job, so "walking, no shots" can be traced to the drill that walked him. */
function jobOf(sim     ,u     ){
 const drill=sim.sectionAI&&sim.sectionAI[u.squad]?sim.sectionAI[u.squad].drill||'':'';
 const e=u.errand,s=u.slot;
 const what=e?'errand: '+(e.why||(e.care!=null?'to a casualty':e.kind||'an errand')):s?(s.why||s.task||'a place'):'no place: '+(u.intent||'');
 return (drill?drill+' · ':'')+String(what).slice(0,64);
}
P.whyRead=function(dt        ){
 const T=this.whyTally||(this.whyTally={codes:{},side:[{},{}],jobs:{},seconds:0});
 for(const r of recs.values()){
  if(r.sim!==this)continue;
  const u=r.u,v=verdict(this,r);r.calls={};
  if(REFUSED.has(v.code)&&v.at==null)v.at=this.time;
  v.words=words(this,v);
  const was=r.now;
  if(!was||was.code!==v.code||(was.target&&v.target&&was.target!==v.target)){r.since=this.time;
   if(r.deep&&(!was||was.code!==v.code)){r.story.push({t:this.time,tick:this.tick,F:'why',text:v.words,by:v.by,code:v.code});if(r.story.length>WHY.deepCap)r.story.shift();}}
  v.since=r.since;r.now=v;
  if(v.code!=='clear'&&v.code!=='down'&&v.code!=='area'){T.codes[v.code]=(T.codes[v.code]||0)+dt;const s=T.side[u.team===1?1:0];s[v.code]=(s[v.code]||0)+dt;T.seconds+=dt;
   const J=T.jobs[v.code]||(T.jobs[v.code]={}),job=jobOf(this,u)+(v.code==='busy'&&v.detail?' — '+String(v.detail).slice(0,48):'');J[job]=(J[job]||0)+dt;}
  if(this.time-r.stripAt>=WHY.every-1e-9){r.stripAt=this.time;r.strip.push(this.time,GI[v.code]);
   const cut=r.strip.length-Math.round(WHY.keep/WHY.every)*2;if(cut>0)r.strip.splice(0,cut);}
 }
};
if(root.CinderEngine)root.CinderEngine.system({
 name:'why.read',reads:['men.seen','men.fire','men.intent'],writes:['why.record'],phase:'end',
 when:(sim     )=>WHY.on&&W.n>0,
 run(sim     ,dt        ){sim.whyRead(dt);}
});
/* The tally as lines, for the tools and the console: of the time men could see an armed enemy, the share under each
   verdict, both sides and each. */
P.whyLines=function(){
 const T=this.whyTally;if(!T||!T.seconds)return['nobody watched has seen an armed enemy'];
 const out=['man-seconds seeing an armed enemy: '+T.seconds.toFixed(1)];
 for(const g of GATES){const s=T.codes[g.code];if(!s)continue;
  out.push((g.words+' ').padEnd(40,'.')+' '+(100*s/T.seconds).toFixed(1).padStart(5)+'%  '+s.toFixed(1)+' s  (blue '+(T.side[0][g.code]||0).toFixed(1)+', red '+(T.side[1][g.code]||0).toFixed(1)+')');}
 return out;
};
})(typeof window!=='undefined'?window:globalThis);
