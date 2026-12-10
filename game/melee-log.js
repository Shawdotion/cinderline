/* GENERATED from src/melee-log.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The log and the scenes (melee.md §4.18, §15.3 M2; D6: detailed, plain, without relish). Owner: M. Under S.meleeModel.

   Stage 2 left no this.meleeLog (the citation pass, cite-634.txt): this file makes it, lazily, on the first event, so a
   battle with no fight carries nothing new. Append-only events; scenes opened and closed; the narrator writes from the
   fields only (never stored text); the after-action's Scenes panel, the town log for townspeople, a card line through
   draw-layers.js. Bounded (200 scenes, EST).

   THE CONTRACT:
   ev = {t (sim time), kind ('engage'|'tech'|'contact'|'grip'|'release'|'balance'|'wound'|'bite'|'weapon'|'sound'|'rung'|
         'end'), a, b (entity ids; b null for a lone event), scene (id) | null,
         tech ('cut'|'thrust'|'swing'|'punch'|'butt'|'stamp'|'grab'|'frame'|'strip'|'shove'|'haul'|'bite'|'retain'|
         'snatch'|'fire'|'pickup'|'flee') | null, obj (S.meleeObjects key) | null, part, side ('L'|'R') | null,
         mech ('cut'|'stab'|'blunt'|'bite'|'grip'|'pull'|'fall') | null, E (J at the part), depth (m), F (N),
         J (N s, the push a landed blow gave him), z (m, how high it met him), cover (what lay over the part) | null
         (From life 7.336: a blow's sound is made from these, melee-audio.js),
         out ('miss'|'blocked'|'parried'|'glanced'|'landed'|'stuck'|'snapped'|'held'|'stripped'|'fell'|'bit'|'skin held'|
         'down'|'killed'|'dropped'|'freed'|'taken'|'turned') | null, x, y, why (the mind's reason, a short word) | null}
   this.meleeLog = {events: [ev], scenes: [{id, opened, closed, who: [ids], x, y, events: [indices]}], seq, base}
   P.meleeEvent(ev)                 the one writer; it also gives the event its sound (melee-sound.js), so the engine
                                    (melee-contact.js, grapple.js) writes an event and never calls the sound itself
   S.meleeNarrate(ev, sim) -> text  plain sentences from the fields
   S.meleeSceneLines(sim, scene) -> [text]   a scene read back, an attack and its result under 0.5 s made one sentence
   S.meleeLastLine(sim, id) -> text | null   a man's last event while it is fresh (the card's line, through the draw
                                    layer 'melee-log'; inspect.js and scenario-ui.js's HAND TO HAND read it once
                                    request i-m2 lands)
   P.meleeScenes() -> [scene]

   A SCENE opens when two figures first meet in an event with hostile intent; pairs that share a man join it (the later
   scene folds into the earlier). It closes when everybody in it has been more than 3 m from everybody else for 3 s, or
   is out. Events are kept by index; when the log passes its bound the oldest are let go and `base` counts them, so an
   index still names the same event (events[i - base]).

   THE NARRATOR invents nothing: each clause comes from a field, and a clause whose field is missing is dropped. House
   style: plain, British, centimetres, names from people.js (the infected by their kind). No adjectives of relish: what
   a watcher would see and what the blow did.

   THE OLD EXCHANGE (melee.js's 6.1 roll) writes here too while S.meleeModel is on, so the duel yard reads a fight back
   whichever engine fought it; melee-contact.js's own events replace it where its pairs run. */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S,clamp}=root.CinderSim,P=S.prototype;
const ML=S.meleeModel||(S.meleeModel={on:true});
const on=()=>ML.on===true;
ML.log=Object.assign(ML.log||{},{
 scenes:200,      // EST: scenes kept per battle
 events:6000,     // EST: events kept (the oldest let go past it)
 gap:3,           // m: apart from everybody else in the scene...
 quiet:3,         // s: ...for this long, and the scene closes
 merge:.5,        // s: an attack and its result within this are one sentence
 every:.5,        // s: how often the open scenes are looked at
 card:30,         // s: the card shows a man's last event for this long
 stats:{events:0,scenes:0,joined:0,closed:0,townLogged:0}
});

function logOf(sim     ){
 return sim.meleeLog||(sim.meleeLog={events:[],scenes:[],seq:0,base:0,open:[],of:{},checkAt:0});
}
function sceneById(L     ,id     ){
 for(let i=L.scenes.length-1;i>=0;i--)if(L.scenes[i].id===id)return L.scenes[i];
 return null;
}
const hostile=(ev     )=>ev.b!=null&&ev.a!==ev.b&&ev.kind!=='sound'&&!(ev.kind==='rung'&&ev.why!=='quiet'&&ev.why!=='engage');

P.meleeEvent=function(ev     ){
 if(!on()||!ev||!ev.kind)return null;
 const L=logOf(this),G=ML.log;
 /* (what happens inside one of melee.js's attempts, a scream, a man put out of it, is written after the blow: below) */
 if(this._mlPend){this._mlPend.push(ev);return null;}
 const e={t:ev.t??this.time,kind:ev.kind,a:ev.a??null,b:ev.b??null,scene:null,tech:ev.tech??null,obj:ev.obj??null,
  part:ev.part??null,side:ev.side??null,mech:ev.mech??null,E:ev.E??null,depth:ev.depth??null,F:ev.F??null,
  out:ev.out??null,x:ev.x??null,y:ev.y??null,why:ev.why??null,src:ev.src??null,J:ev.J??null,z:ev.z??null,cover:ev.cover??null};
 if(e.x==null){const u=this.entity?this.entity(e.b??e.a):null;if(u){e.x=u.x;e.y=u.y;}}
 const idx=L.base+L.events.length;
 L.events.push(e);G.stats.events++;
 /* the scene: the open one either man is in, or a new one; two open scenes that now share this event join */
 const sa=e.a!=null?L.of[e.a]:null,sb=e.b!=null?L.of[e.b]:null;
 let sc=sa!=null?sceneById(L,sa):sb!=null?sceneById(L,sb):null;
 if(sa!=null&&sb!=null&&sa!==sb){
  const A=sceneById(L,sa),B=sceneById(L,sb);
  if(A&&B){
   const keep=A.opened<=B.opened?A:B,drop=keep===A?B:A;
   for(const id of drop.who){if(!keep.who.includes(id))keep.who.push(id);L.of[id]=keep.id;}
   keep.events.push(...drop.events);keep.events.sort((p     ,q     )=>p-q);
   drop.closed=e.t;drop.joined=keep.id;L.open=L.open.filter((s     )=>s!==drop.id);G.stats.joined++;sc=keep;
  }
 }
 if(!sc&&hostile(e)){
  sc={id:++L.seq,opened:e.t,closed:null,who:[],x:e.x,y:e.y,events:[],quietSince:null};
  L.scenes.push(sc);L.open.push(sc.id);G.stats.scenes++;
  /* bounded: the oldest closed scenes go first */
  while(L.scenes.length>G.scenes){const k=L.scenes.findIndex((s     )=>s.closed!=null);if(k<0)break;L.scenes.splice(k,1);}
 }
 if(sc){
  for(const id of [e.a,e.b])if(id!=null&&!sc.who.includes(id)){sc.who.push(id);L.of[id]=sc.id;}
  sc.events.push(idx);e.scene=sc.id;sc.quietSince=null;
 }
 if(L.events.length>G.events){const n=L.events.length-Math.floor(G.events*.75);L.events.splice(0,n);L.base+=n;}
 /* its sound (melee-sound.js), and the town's own book for a person of the town */
 if(this.meleeSoundOf)this.meleeSoundOf(e);
 townLog(this,e);
 /* the duel yard narrates each exchange as it happens */
 if(this.duelYard&&this.log&&e.kind!=='balance'&&!stillHeld(L.heldShown||(L.heldShown=new Set()),e)){const s=S.meleeNarrate(e,this);if(s)this.log('CLOSE QUARTERS',s);}
 return e;
};
P.meleeScenes=function(){return this.meleeLog?this.meleeLog.scenes:[];};
P.meleeEventAt=function(i     ){const L=this.meleeLog;return L?L.events[i-L.base]||null:null;};

/* ---- scenes closing ---------------------------------------------------------------------------------------------- */
function out(u     ){return!u||!u.alive||u.dead||u.incapacitated||u.editorRemoved;}
P.meleeScenesTick=function(){
 const L=this.meleeLog;if(!L||!L.open.length||this.time<L.checkAt)return;
 const G=ML.log;L.checkAt=this.time+G.every;
 for(const id of L.open.slice()){
  const sc=sceneById(L,id);if(!sc){L.open=L.open.filter((s     )=>s!==id);continue;}
  const live=sc.who.map((i     )=>this.entity?this.entity(i):null).filter((u     )=>!out(u));
  let near=false;
  for(let i=0;i<live.length&&!near;i++)for(let j=i+1;j<live.length;j++){const dx=live[i].x-live[j].x,dy=live[i].y-live[j].y;if(dx*dx+dy*dy<=G.gap*G.gap){near=true;break;}}
  if(near){sc.quietSince=null;continue;}
  if(sc.quietSince==null)sc.quietSince=this.time;
  if(live.length<2||this.time-sc.quietSince>=G.quiet){
   sc.closed=this.time;L.open=L.open.filter((s     )=>s!==id);G.stats.closed++;
   for(const w of sc.who)if(L.of[w]===sc.id)delete L.of[w];
  }
 }
};
const baseStep=P.step;
P.step=function(dt     ){
 const r=baseStep.apply(this,arguments);
 if(on()&&this.meleeLog)this.meleeScenesTick();
 return r;
};
/* A man in a scene who is put out of it: the scene's last word on him. */
const baseIncap=P.incapacitate;
P.incapacitate=function(u     ,dead     ,reason     ){
 const was=u&&!u.incapacitated&&u.alive;
 const r=baseIncap.apply(this,arguments);
 const L=this.meleeLog;
 if(on()&&L&&was&&u&&L.of[u.id]!=null)this.meleeEvent({kind:'end',a:u.id,b:null,out:dead||!u.alive?'killed':'down',why:reason||null});
 return r;
};

/* ---- the town's book -------------------------------------------------------------------------------------------- */
function pidOf(sim     ,id     ){
 const u=sim.entity?sim.entity(id):null;if(!u||u.zombie||u.isRow)return null;
 if(u.pid!=null)return u.pid;
 return sim.personOf?sim.personOf(u):null;
}
function townLog(sim     ,e     ){
 if(!sim.town||!S.townLog||!S.townLogCode)return;
 const kind=e.kind==='engage'?'struggle':e.kind==='rung'&&e.why==='help'?'helped':e.tech==='flee'?'fled':null;
 if(!kind||S.townLogCode[kind]==null)return;
 const pid=pidOf(sim,e.a);if(pid==null)return;
 const other=e.b!=null?pidOf(sim,e.b):null;
 S.townLog(sim.town,sim.time,pid,kind,other??-1,-1,-1,-1);ML.log.stats.townLogged++;
}

/* ---- the narrator ----------------------------------------------------------------------------------------------- */
const KIND_NAME     ={walker:'the walker',runner:'the runner',brute:'the brute',crawler:'the crawler',screamer:'the screamer',bloater:'the bloater'};
/* A name read, never made: the narrator writes nothing into the battle (a person made early would take a name from the
   pool another man would have had). */
function nameOf(sim     ,id     ){
 if(id==null)return null;
 const u=sim&&sim.entity?sim.entity(id):null;
 if(!u)return id>=(S.Z_BASE||1<<24)?'one of them':'somebody';
 if(u.zombie||u.isRow)return KIND_NAME[u.zombie]||'one of them';
 let n=u.person&&(u.person.short||u.person.surname||u.person.name);
 if(!n&&u.pid!=null&&sim.town&&sim.town.reg&&S.townName)n=S.townName(sim.town,u.pid);
 if(!n&&u.name)n=u.name;
 return n?String(n).split(' ').slice(-1)[0]:u.police?'the officer':u.civilian||u.civ?'the townsman':'the soldier';
}
const poss=(n     )=>n?n+(/s$/.test(n)?"'":"'s"):'his';
const cap=(s     )=>s?s[0].toUpperCase()+s.slice(1):s;
/* What a thing is called in a sentence: the minds' short name (melee-mind.js), else the table's without its brackets. */
function objName(k     ){
 if(!k)return null;
 const m=S.meleeModel&&S.meleeModel.mind&&S.meleeModel.mind.objs&&S.meleeModel.mind.objs[k];if(m&&m.name)return m.name;
 const o=S.meleeObjects&&S.meleeObjects[k];if(o&&o.name)return o.name.replace(/\s*\(.*$/,'').toLowerCase();
 const a=S.meleeArms&&S.meleeArms[k];if(a&&a.label)return a.label.toLowerCase();
 return String(k).replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase();
}
const an=(o     )=>(/^[aeiou]/.test(o)?'an ':'a ')+o;
const PART     ={brain:'head',head:'head',chest:'chest',abdomen:'belly',arms:'arm',legs:'leg',neck:'neck',face:'face',
 trunk:'body',forearm:'forearm',upperArm:'upper arm',upper:'upper arm',leg:'leg',humerus:'upper arm',hand:'hand',thigh:'thigh',femur:'thigh',knee:'knee',
 tibia:'shin',shin:'shin',orbit:'eye',eye:'eye',jaw:'jaw',throat:'throat',cspine:'back of the neck',spine:'back',pelvis:'hip',
 sleeve:'sleeve',collar:'collar',hair:'hair',weapon:'weapon',muzzle:'muzzle',handguard:'handguard',holster:'holster',
 'knife hand':'knife hand',
 /* grapple.js's grip joints (the integrator's join at 6.4: the narrator said 'the l el') */
 lEl:'left sleeve',rEl:'right sleeve',lWr:'left wrist',rWr:'right wrist',lAn:'left ankle',rAn:'right ankle',lKn:'left knee',rKn:'right knee'};
function partName(p     ,side      ){
 if(!p)return null;
 const n=PART[p]||String(p).replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase();
 if(/^(left|right) /.test(n))return n;
 return(side==='L'&&!/head|neck|body|back|eye|face|jaw|throat|chest|belly|weapon|muzzle|holster|collar|hair/.test(n)?'left ':
  side==='R'&&!/head|neck|body|back|eye|face|jaw|throat|chest|belly|weapon|muzzle|holster|collar|hair/.test(n)?'right ':'')+n;
}
const cm=(d     )=>d>0?Math.max(1,Math.round(d*100))+' cm':null;
const kN=(F     )=>F>=50?(F/1000).toFixed(1)+' kN':null;
const C_TOUCH=300;                 // N: under this a blow is a touch, not a blow that lands (EST)
const knifeLike=(o     )=>/knife|bayonet|dagger|blade/.test(o||'');
/* The attempt: who does what to whom, with what. */
function techClause(ev     ,A     ,B     ){
 const o=objName(ev.obj),b=B||'it';
 switch(ev.tech){
  case'thrust':return knifeLike(o)?A+' stabs at '+b+(o&&o!=='knife'?' with the '+o:''):A+' thrusts '+(o?'the '+o+' ':'')+'at '+b;
  case'cut':return A+' cuts at '+b+(o?' with the '+o:'');
  case'swing':return o?A+' swings the '+o+' at '+b:A+' swings at '+b;
  case'butt':return A+' drives the butt at '+b;
  case'punch':return A+' punches at '+b;
  case'stamp':return A+' stamps on '+b;
  case'grab':return A+' grabs at '+b;
  case'bite':return A+' bites at '+b;
  case'frame':return A+' gets a forearm across '+b;
  case'strip':return A+' strips '+poss(B)+' hand off';
  case'shove':return A+' shoves '+b+' off';
  case'haul':return A+' hauls at '+b;
  case'retain':return A+' clamps down on his '+(o||'weapon')+(B?' against '+B:'');
  case'snatch':{const p=ev.part&&ev.part!=='weapon'?partName(ev.part):null;return A+' snatches at '+poss(B)+' '+(o||'weapon')+(p&&p!==o?' by the '+p:'');}
  case'fire':return A+' fires'+(B?' at '+B:'');
  case'pickup':return A+' picks up '+(o?an(o):'something to fight with');
  case'flee':return A+' turns and runs from '+b;
 }
 return null;
}
/* What it did: the blow by its mechanism, then what became of the man or the thing. A clause whose field is missing is
   left out. */
function landClause(ev     ,A     ,B     ){
 const part=ev.why==='temple'?'side of the head':partName(ev.part,ev.side),o=objName(ev.obj),depth=cm(ev.depth);
 /* too close for its head or edge: the handle meets him (melee-contact.js mcMeet) */
 if(ev.why==='haft')return'too close: the handle lands'+(part?' on the '+part:'')+(kN(ev.F)?' ('+kN(ev.F)+')':'');
 switch(ev.mech){
  case'stab':return'the '+(knifeLike(o)?'blade':'point')+' goes in'+(part?' at the '+part:'')+(depth?', '+depth:'');
  case'cut':return'it cuts '+(part?'the '+part:'him')+(depth?', '+depth+' deep':'');
  case'bite':return'the teeth go into '+(part?'the '+part:'him');
  case'tear':return'it tears at '+(part?'the '+part:'him');
  case'chop':return'it chops into '+(part?'the '+part:'him');
 }
 /* a blow with almost nothing behind it (6.4.1: punches 'landed' at 0.0 kN) */
 if(ev.F!=null&&ev.F<C_TOUCH)return'it barely touches'+(part?' the '+part:'');
 return'it lands'+(part?' on the '+part:'')+(kN(ev.F)?' ('+kN(ev.F)+')':'');
}
function outClause(ev     ,A     ,B     ){
 const o=objName(ev.obj),part=partName(ev.part,ev.side);
 switch(ev.out){
  case'miss':return ev.why==='short'?'it falls short':ev.why==='the ground'?'it strikes the ground beside it':ev.why==='down already'?'it is down already':'it misses';
  case'blocked':return B?B+' blocks it':'it is blocked';
  case'parried':return ev.why==='countered'&&B?B+' turns it aside and comes back':B?B+' turns it aside':'it is turned aside';
  case'glanced':return'it glances off'+(part?' the '+part:'');
  case'landed':return landClause(ev,A,B);
  case'killed':return landClause(ev,A,B)+'; '+(B||'it')+' goes down and stays down';
  case'down':return landClause(ev,A,B)+'; '+(B||'he')+' goes down';
  case'stuck':return landClause(ev,A,B)+'; the '+(o||'blade')+' sticks';
  case'snapped':return(ev.kind==='weapon'?'':landClause(ev,A,B)+'; ')+'the '+(o||'blade')+' snaps';
  case'held':
   if(ev.tech==='haul')return'it keeps its hold';
   if(ev.part==='weapon'||ev.part==='muzzle'||ev.part==='handguard'||ev.part==='holster')return A+' has hold of '+poss(B)+' '+(o||'weapon');
   return ev.tech?'it gets a hold'+(part?' on the '+part:''):A+' has hold of '+(B||'him')+(part?' by the '+part:'');
  case'stripped':return'the grip comes off';
  case'fell':return(B||A)+' goes down';
  case'bit':return'the teeth go into '+(part?'the '+part:'him');
  case'skin held':return'the teeth do not get through'+(part?' at the '+part:'');
  case'dropped':return A+' drops the '+(ev.obj==='riflebutt'||ev.obj==='bayonet'?'rifle':o||'weapon')+(ev.why==='tendons'?': the cut hand will not hold it':ev.why==='stuck in it'?', stuck in '+(B||'it'):'');
  case'freed':return(B||A)+' is free';
  case'taken':return A+' has the '+(o||'weapon')+' now';
  case'turned':return'the muzzle is turned away';
 }
 return null;
}
const WHY     ={quiet:'going quiet',help:'to help',knives:'knives',pickup:'arming himself',flee:'getting away',engage:'closing'};
S.meleeNarrate=function(ev     ,sim     ){
 if(!ev)return'';
 const A=nameOf(sim,ev.a),B=nameOf(sim,ev.b);
 let s=null;
 switch(ev.kind){
  case'engage':s=A&&B?A+' and '+B+' close'+(ev.why&&WHY[ev.why]&&ev.why!=='engage'?' ('+WHY[ev.why]+')':''):null;break;
  case'rung':
   if(ev.why==='quiet')s=A+' holds his fire on '+(B||'it')+' and goes to take it '+(ev.obj?'with the '+objName(ev.obj):'by hand');
   else if(ev.why==='shoot')s=A+' decides to shoot after all';
   else if(ev.why==='help')s=A+' goes to '+(B||'a friend')+': one of them has hold of him';
   else if(ev.why==='knives')s=A+' passes the word: knives';
   else if(ev.why==='flee')s=A+' backs away from '+(B||'it');
   else if(ev.why==='cornered')s=A+' has nowhere to go and turns on '+(B||'it');
   else if(ev.why==='pickup')s=A+' goes for '+(ev.obj?'the '+objName(ev.obj):'something to fight with');
   else s=A+(ev.why?' ('+ev.why+')':'');
   break;
  case'sound':s=ev.why&&ev.why.startsWith('scream')?A+' screams':ev.why==='shout'?A+' shouts for help':null;break;
  case'end':s=ev.out==='killed'?A+' does not get up':ev.out==='down'?A+' is down':A+' is out of it';break;
  case'release':s=ev.tech==='haul'?A+' hauls '+(B||'it')+' off':ev.tech==='strip'?A+' breaks free'+(B?' of '+B:''):ev.tech==='shove'?A+' shoves '+(B||'it')+' off':A+' lets go'+(B?' of '+B:'');break;
  case'balance':s=ev.out==='fell'?A+' goes down':ev.out==='rose'?A+' gets up':A+' staggers';break;
  case'weapon':
   if(ev.tech==='pickup'||ev.out==='taken'&&!ev.b)s=A+' picks up '+(ev.obj?an(objName(ev.obj)):'something to fight with');
   else s=outClause(ev,A,B);
   break;
  default:{
   const t=ev.tech?techClause(ev,A,B):null,o=outClause(ev,A,B);
   /* a result with nobody named doing it (6.4.1: 'It lands on the body'): whose blow it was */
   s=t&&o?t+'; '+o:t||(o?(A&&/^it /.test(o)?poss(A)+' blow '+o.slice(3):cap(o)):null);
  }
 }
 return s?cap(s)+'.':'';
};
/* The last thing a man did or had done to him, in a sentence, while it is fresh: the inspect card's line and the HAND
   TO HAND line (requests i-m2: inspect.js and scenario-ui.js read it through the draw-layer card). */
S.meleeLastLine=function(sim     ,id     ){
 const L=sim&&sim.meleeLog;if(!L||id==null)return null;
 for(let i=L.events.length-1;i>=0;i--){
  const e=L.events[i];if(sim.time-e.t>ML.log.card)break;
  if(e.a===id||e.b===id){const s=S.meleeNarrate(e,sim);if(s)return s;}
 }
 return null;
};
/* A scene read back: an attack and its result under `merge` seconds apart made one sentence. */
/* A hold goes on until it is broken: "has hold of" once, not again each time he fails to break it. */
function stillHeld(heldSet     ,e     ){
 const k=e.a+'>'+e.b;
 if(e.kind==='grip'&&e.out==='held'&&e.tech!=='haul'){if(heldSet.has(k))return true;heldSet.add(k);return false;}
 if(e.kind==='release'||e.kind==='end')for(const x of [...heldSet]){const [h,w]=x.split('>');if(+h===e.a||+h===e.b||+w===e.a||+w===e.b)heldSet.delete(x);}
 return false;
}
S.meleeSceneLines=function(sim     ,sc     ){
 const L=sim&&sim.meleeLog;if(!L||!sc)return[];
 const evs=sc.events.map((i     )=>L.events[i-L.base]).filter(Boolean);
 const lines=[],heldSet=new Set();
 for(let i=0;i<evs.length;i++){
  let e=evs[i];
  if(stillHeld(heldSet,e))continue;
  let n=evs[i+1];
  /* the end of a man told after the blow that made it, though it was written first (6.4.1) */
  if(e.kind==='end'&&n&&n.t-e.t<1e-6&&n.b===e.a&&n.kind!=='end'){evs[i]=n;evs[i+1]=e;e=n;n=evs[i+1];}
  if(e.kind==='tech'&&!e.out&&n&&(n.kind==='contact'||n.kind==='wound'||n.kind==='bite')&&n.a===e.a&&n.b===e.b&&n.t-e.t<=ML.log.merge){
   e=Object.assign({},n,{kind:'tech',tech:e.tech,obj:e.obj||n.obj});i++;
  }
  const s=S.meleeNarrate(e,sim);
  if(s)lines.push('['+e.t.toFixed(2)+' s] '+s);
 }
 return lines;
};

/* ---- the old exchange (melee.js), written down ------------------------------------------------------------------ */
/* The infected's arms in the 6.1 roll: a bite, hands and teeth (it tears), and a brute's weight. */
const ZMECH     ={Bite:'bite','Hands and teeth':'tear','Overwhelming weight':'blunt'};
const ZTECH     ={Bite:'bite','Hands and teeth':'grab','Overwhelming weight':'shove'};
/* Its events carry src 'old': melee-sound.js voices the old exchange itself, so its log adds no second sound. A man
   or one of them put out of it by the blow is written after the blow. */
const baseAttack=P.meleeAttack;
if(baseAttack)P.meleeAttack=function(attacker     ,defender     ){
 if(!on()||!attacker||!defender)return baseAttack.apply(this,arguments);
 const fresh=!this.meleeLog||this.meleeLog.of[attacker.id]==null||this.meleeLog.of[attacker.id]!==this.meleeLog.of[defender.id];
 const up=defender.alive&&!defender.dead&&!defender.incapacitated,outer=this._mlPend;
 this._mlPend=[];
 let r,pend;
 try{r=baseAttack.apply(this,arguments);}
 finally{pend=this._mlPend;this._mlPend=outer||null;}
 if(!r){for(const e of pend)this.meleeEvent(e);return r;}
 const arm=this.meleeWeapon?this.meleeWeapon(attacker):null,label=arm&&arm.label;
 if(fresh)this.meleeEvent({kind:'engage',a:attacker.id,b:defender.id,why:attacker.zombie?null:attacker.meleeIntent&&attacker.meleeIntent.kind==='quiet'?'quiet':'engage',src:'old'});
 /* what he struck with: the object in his hands (melee-mind.js's reading of it) */
 let key=null,tech,mech;
 if(attacker.zombie){tech=ZTECH[label]||'grab';mech=ZMECH[label]||'tear';}
 else{
  key=this.meleeHeldKey?this.meleeHeldKey(attacker):attacker.meleeObj||null;
  mech=S.meleeMechOf?S.meleeMechOf(key):arm&&arm.edge>.5?'stab':'blunt';
  tech=key==='riflebutt'?'butt':key==='bayonet'||mech==='stab'?'thrust':key==='fist'||!key?'punch':'swing';
  if(key==='fist')key=null;
 }
 const o=r.outcome;
 const ev     ={kind:'contact',a:attacker.id,b:defender.id,tech,obj:key,part:r.region||null,mech:null,out:null,x:defender.x,y:defender.y,src:'old'};
 /* (the infected do not parry, FICTION: a blow of the old roll that came to nothing against one of them missed) */
 if(o==='parried')ev.out=defender.zombie?'miss':'parried';
 else if(o==='countered'){ev.out=defender.zombie?'miss':'parried';ev.why=defender.zombie?null:'countered';}
 else if(o==='hit'||o==='knocked down'||o==='grappled'){ev.out='landed';ev.mech=mech;}
 this.meleeEvent(ev);
 if(o==='knocked down')this.meleeEvent({kind:'balance',a:defender.id,b:null,out:'fell',x:defender.x,y:defender.y,src:'old'});
 if(o==='grappled')this.meleeEvent({kind:'grip',a:attacker.id,b:defender.id,tech:null,mech:'grip',out:'held',x:defender.x,y:defender.y,src:'old'});
 for(const e of pend)this.meleeEvent(e);
 /* One of them stopped by it (the infected are not put out through incapacitate). */
 if(up&&defender.zombie&&(!defender.alive||defender.dead)&&!pend.some((e     )=>e.a===defender.id))
  this.meleeEvent({kind:'end',a:defender.id,b:null,out:'killed',src:'old'});
 return r;
};
const baseBreak=P.breakGrapple;
if(baseBreak)P.breakGrapple=function(u     ){
 const holder=on()&&u&&u.melee&&u.melee.grappledBy!=null?u.melee.grappledBy:null;
 const r=baseBreak.apply(this,arguments);
 if(on()&&holder!=null){
  if(r)this.meleeEvent({kind:'release',a:u.id,b:holder,tech:'strip',out:'freed',src:'old'});
  else this.meleeEvent({kind:'grip',a:holder,b:u.id,tech:null,mech:'grip',out:'held',src:'old'});
 }
 return r;
};

/* ---- where it is read (browser only): the inspect card, and the Scenes panel on the result ----------------------- */
function escapeHtml(s     ){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]       );}
const shown=typeof WeakSet!=='undefined'?new WeakSet():null;
function scenesPanel(sim     ){
 if(!shown||shown.has(sim)||typeof document==='undefined')return;
 const box=document.querySelector('#result .brief');if(!box)return;
 shown.add(sim);
 /* the last battle's scenes go, whatever this one had */
 const old=box.querySelector('.melee-scenes');if(old)old.remove();
 const scs=sim.meleeScenes().filter((s     )=>s.joined==null).slice(-12);
 if(!scs.length)return;
 const d=document.createElement('details');d.className='melee-scenes';
 d.innerHTML='<summary>SCENES · '+scs.length+' close-quarters fight'+(scs.length===1?'':'s')+'</summary>'+
  scs.map((sc     )=>'<div style="margin:.4em 0;max-height:12em;overflow:auto;font-size:.85em"><b>Scene '+sc.id+' · '+Math.floor(sc.opened/60)+':'+
   String(Math.floor(sc.opened%60)).padStart(2,'0')+'</b><br>'+S.meleeSceneLines(sim,sc).map(escapeHtml).join('<br>')+'</div>').join('');
 const again=box.querySelector('#again');
 if(again)box.insertBefore(d,again);else box.appendChild(d);
}
function registerLayer(){
 if(!S.drawLayers||S.drawLayers.names().includes('melee-log'))return;
 S.drawLayers.register('melee-log',{order:50,
  card(sim     ,id     ){
   if(!on()||!sim||!sim.meleeLog)return[];
   const L=sim.meleeLog;
   const s=S.meleeLastLine(sim,id);
   return s?['Close quarters: '+s]:[];
  },
  map2d(ctx     ,sim     ){if(sim&&sim.result&&sim.meleeScenes)scenesPanel(sim);}
 });
}
registerLayer();
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('DOMContentLoaded',registerLayer);
})(typeof globalThis!=='undefined'?globalThis:this);
