/* GENERATED from src/hunters.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hunters 4.2 — taking a man alive.

   A man of theirs the company has seen can be asked for: HUNT, on his record or in the HUNTERS panel. A
   detachment — the same men who go in for our casualties (extraction.js) — takes the task, and the whole of
   it turns on not being seen:

     THE HIDE       They go in covert, the way they go for a casualty — moving for concealment, down while
                    anybody is looking at the ground, round anybody they see — to a hide forty to seventy
                    metres from him with a view of him, and lie there.
     THE MOMENT     And they wait for it, for as long as it takes and no longer than their nerve and the
                    battle allow: a man on his own, nobody else awake who can see the ground between them
                    and him, his back to them. Asleep in his hole, or lying wounded where his own have not
                    reached him, is the moment already. A man who never comes away from his section is
                    never taken, and after eight minutes of watching they say so and come back.
     THE SNATCH     Two of them go the last twenty-odd metres at a crawl, from behind him if they can, and
                    take him: a hand over his mouth, down, his weapon away, flex-cuffs, a gag and a hood. A
                    man taken from behind without warning goes quietly almost every time; a man who has half
                    seen them coming fights, and a fight is heard. A man who gets free and shouts is the end
                    of the quiet — and very likely of him.
     THE DART       Where they cannot get to him unseen but he is on his own, the third man can dart him from
                    cover at under thirty-odd metres. It is not what films make it: he feels it, and might
                    shout; it takes two to four minutes to put a man down, during which he is a man with a
                    sting in his back looking for who did it, slower and clumsier by the minute; and the dose
                    is a guess at his weight, so now and then it stops his breathing, more often if he is
                    bleeding already, less often with their medic's hands on him. They prefer the snatch.
     OUT            Bound and hooded he walks between two of them — or, darted, is carried — back the way they
                    came, at his pace, covert still. Off the field, he is ours: a prisoner, with a name, a
                    face and everything he can do, kept in the cage (captives.js) for whatever comes next.

   Stealth here is the extraction model's — the observer's certainty leaking away, never invisibility — and
   the moment the team fires it is an ordinary team in the open. Nothing here draws on the battle's random
   stream except through the ordinary perception and combat it already uses; the decisions are made from
   what the company knows, never from where the enemy really is (a hide is chosen against known positions).
   Figures are plausible values for a trained detachment and for intramuscular sedation, not measurements. */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S,dist,clamp}=root.CinderSim,P=S.prototype;
const baseSetup=P.setup,baseStep=P.step,baseThink=P.thinkUnit,baseMove=P.movementFactor,baseSpec=P.weaponSpec,
 baseObserve=P.observationFactor,baseShoot=P.shoot;

const HUNT={
 hide:[42,68],             // metres from him the hide is chosen by day...
 hideNight:[32,50],        // ...and by night: their goggles see further than his eyes do, but not as far as daylight
 relocations:6,            // times they will move to find him again before calling it off
 watchFor:480,             // seconds they will wait for the moment before calling it off
 closeFrom:24,             // the last stretch, crawled
 takeAt:1.6,               // within arm's reach
 takeSeconds:[3,5],        // over, down, his weapon away
 secureSeconds:7,          // cuffs, gag, hood
 alone:{others:18,seen:70},// nobody else within this; nobody else awake with a view of him within this
 snatch:{quiet:.9,asleep:.98,wounded:.98,alerted:.42},
 dart:{range:32,onset:[120,240],shout:.4,overdose:.035,overdoseBleeding:.12,monitored:.25,fatalAfter:[60,200],sleeps:[1500,2400]},
 hear:{shout:65,scuffle:16,scuffleAsleep:7,dart:10},
 giveUpAfter:1500,         // the whole task, seconds
 blown:{close:45,nearHim:70},// seen by a man this close to them, or this close to the one they came for, and it is over
 lead:1.15                 // metres he walks behind the man leading him
};
S.huntModel=HUNT;

P.setup=function(){
 baseSetup.call(this);
 this.hunt={tasks:[],serial:0,captured:[],history:[]};
};

/* ---- who can be hunted ------------------------------------------------------------------------------ */

/* The men of theirs the company has seen, with what about each would make him a good one to take. Read
   from what our men have seen, never from where theirs really are. */
P.huntCandidates=function(){
 const known=this.knownHostiles?this.knownHostiles(0):[];
 const out=[];
 for(const v of known){
  if(v.vehicle||v.zombie||v.pw||v.isOperator)continue;
  const others=known.filter((w     )=>w!==v&&!w.vehicle&&dist(w,v)<HUNT.alone.others).length;
  out.push({u:v,name:this.ensurePerson?.(v)?.name||'A soldier',alone:others===0,others,
   asleep:!!v.resting,wounded:!!(v.wounds&&v.wounds.length),moving:!!(v.path&&v.path.length),
   task:(this.hunt?.tasks||[]).find((t     )=>t.open&&t.targetId===v.id)||null});
 }
 out.sort((a     ,b     )=>(b.asleep+b.wounded+b.alone)-(a.asleep+a.wounded+a.alone)||a.others-b.others);
 return out;
};

/* A detachment is busy on anything it has open, of either kind. */
P.detachmentBusy=function(name     ){
 if(this.extraction&&this.extraction.tasks.some((t     )=>t.detachment===name&&(t.open||t.team.some((id     )=>{const u=this.entity(id);return u&&u.exfil&&u.alive;}))))return true;
 if(this.hunt&&this.hunt.tasks.some((t     )=>t.detachment===name&&(t.open||t.team.some((id     )=>{const u=this.entity(id);return u&&u.alive&&!u.extractedOff&&!u.editorRemoved;}))))return true;
 return false;
};

/* The one thing the player does: name the man. A sentence back, never a silent nothing. (It was `huntTarget`, which
   is also the command post's "where we believe theirs is" in mode-hq.js, loaded earlier: this one replaced that one and
   the Command Post mode lost its strike and its score. Renamed in Factions 4.3.) */
P.orderHunt=function(u     ){
 if(!u)return{ok:false,why:'Nobody selected.'};
 const H=this.hunt;if(!H)return{ok:false,why:'There is no battle.'};
 const open=H.tasks.find((t     )=>t.open&&t.targetId===u.id);
 if(open){this.closeHunt(open,'CANCELLED','The task was called off.');return{ok:true,cancelled:true,why:open.detachment+' has been called off and is coming back.'};}
 if(u.team===0)return{ok:false,why:'He is one of ours.'};
 if(u.zombie)return{ok:false,why:'There is nothing in one of the infected to take alive.'};
 if(u.vehicle)return{ok:false,why:'A vehicle is not taken by hand.'};
 if(u.dead)return{ok:false,why:'He is dead.'};
 if(u.pw)return{ok:false,why:'He is already a prisoner.'};
 if(!(this.knownHostiles?this.knownHostiles(0):[]).includes(u))return{ok:false,why:'Nobody of ours has eyes on him: a man is hunted from where he was last seen, and he has not been seen.'};
 const all=this.extractionDetachments?this.extractionDetachments():[];
 if(!all.length)return{ok:false,why:'The formation has no special forces detachment: nobody has come through selection at the depot yet.'};
 const ready=(op     )=>!(op.outFor>0)&&!op.gone;
 const free=all.filter((d     )=>!this.detachmentBusy(d.name)&&d.operators.filter(ready).length>=3);
 if(!free.length)return{ok:false,why:'No detachment is free: every one is already committed.'};
 /* Whoever has taken men before and been seen least doing it. */
 const score=(d     )=>(d.hunts?d.hunts.taken/Math.max(1,d.hunts.tried):.5)-(d.compromised||0)*.02;
 const det=free.sort((a     ,b     )=>score(b)-score(a))[0];
 const task=this.beginHunt(u,det);
 return{ok:true,task,why:det.name+' has him: going in '+(task.boat?'by boat from the sea':'on foot')+', to a hide to watch him and wait for the moment.'};
};

P.beginHunt=function(target     ,detachment     ){
 const H=this.hunt;
 const edge=this.extractionEdge();
 const person=this.ensurePerson?.(target);
 const task     ={id:'hunt'+(++H.serial),kind:'hunt',open:true,targetId:target.id,casualtyId:target.id,
  targetName:person?.name||'their man',detachment:detachment.name,raisedAt:this.time,state:'STALKING',
  team:[],entry:{...edge},hide:null,watchSince:null,method:null,compromised:false,narrative:[],result:null,
  lastSeen:{x:target.x,y:target.y,t:this.time},darted:false,taken:null,boatsLeft:null};
 /* Two to take him, one with the dart gun and his rifle, and the medic — for him as much as for them. */
 const roles=['SCOUT','RIFLE','MARKSMAN','MEDIC'],jobs=['snatch','snatch','dart','medic'];
 const seaward=this.extractionSeaward&&this.extractionSeaward();
 detachment.operators.filter((op     )=>!(op.outFor>0)&&!op.gone).slice(0,4).forEach((op     ,i     )=>{
  const at=this.clearSpotNear(edge,2.2*(i+1));
  const unit=this.newInfantry(0,roles[i],detachment.name,at);
  /* Night-vision goggles: a detachment works the dark, and the man it is watching does not have them. */
  Object.assign(unit,{covert:true,isOperator:true,manual:true,roe:'hold',posture:'crouch',rank:'OP',huntJob:jobs[i],nightSight:true});
  unit.operator={detachment:detachment.name,id:op.id,task:task.id,slot:i};
  this.fitSuppressor?.(unit,true);
  const p=this.ensurePerson(unit);
  if(p){p.name=op.name;p.skills={...op.skills};p.skillsAtStart={...op.skills};p.experience='Operator';p.detachment=detachment.name;
   const CC=globalThis.CinderCampaign;if(CC&&CC.portraitKey)p.portraitKey=CC.portraitKey(op);}
  if(seaward)this.putAboard(unit,null);
  task.team.push(unit.id);
  op.tasks=(op.tasks||0)+1;
 });
 if(seaward){task.state='INSERTING';task.boat=this.launchExtractionBoat(task,target);}
 (detachment.hunts??={tried:0,taken:0}).tried++;
 H.tasks.push(task);
 this.huntSay(task,detachment.name+' has the task: '+task.targetName+'. In '+(seaward?'by boat':'on foot')+' to a hide, to watch him.');
 this.commandEvent?.(0,'RECOVERY',detachment.name+', TASK ACCEPTED, SNATCH, OUT');
 return task;
};
P.huntSay=function(task     ,line     ){
 task.narrative.unshift({at:Math.round(this.time),line});
 if(task.narrative.length>16)task.narrative.pop();
 this.log?.('HUNTERS',line);
};
/* The extraction file narrates through `narrate`; a hunt's boat uses the same. */
const baseNarrate=P.narrate;
P.narrate=function(task     ,line     ){if(task&&task.kind==='hunt')return this.huntSay(task,line);return baseNarrate?baseNarrate.call(this,task,line):null;};

/* ---- the task, running -------------------------------------------------------------------------------- */

P.stepHunts=function(dt     ){
 const H=this.hunt;if(!H||!H.tasks.length)return;
 for(const task of H.tasks){
  if(task.boat&&task.boat.state!=='GONE'&&task.boat.state!=='SUNK')this.stepExtractionBoat(task,dt);
  if(task.open)this.stepHunt(task,dt);
 }
 this.stepHuntExfil(dt);
 this.stepDarted(dt);
};
P.huntTeam=function(task     ){return task.team.map((id     )=>this.entity(id)).filter(Boolean);};
P.stepHunt=function(task     ,dt     ){
 const target=this.entity(task.targetId);
 const team=this.huntTeam(task);
 const up=team.filter((u     )=>!u.dead&&!u.incapacitated&&!u.extractedOff);
 const onFoot=up.filter((u     )=>u.alive&&!u.mounted);
 /* Ends that are not the task's doing. */
 if(!target||target.dead){if(task.state!=='EXFIL')return this.closeHunt(task,'TARGET KILLED',task.targetName+' is dead. Coming back.');}
 else if(target.pw&&target.custody!==0)return this.closeHunt(task,'GONE','He is in somebody else\'s hands.');
 else if(target.pw&&target.custody===0&&!task.taken)return this.closeHunt(task,'TAKEN BY OTHERS','He has been taken by our own men. Coming back.');
 if(up.length<2&&task.state!=='EXFIL')return this.closeHunt(task,'ABORTED','Too few of them left on their feet. Breaking off.');
 if(this.time-task.raisedAt>HUNT.giveUpAfter&&task.state!=='EXFIL')return this.closeHunt(task,'ABORTED','Out of time. Breaking off.');
 /* Seen. A figure picked out at a hundred and fifty metres in the middle of a fight is a figure: they go to
    ground (stepOperator does) and go on, and the concealment model loses him for them. What ends it is being
    seen close, or by the men round the one they have come for — they do not take a man out of a position
    that is looking at them. */
 if(['STALKING','WATCHING'].includes(task.state)&&!task.compromised){
  for(const u of onFoot){
   const by=this.units.find((v     )=>v.alive&&v.team!==0&&!v.zombie&&!v.pw&&(v.seen||[]).includes(u.id)&&
    (v===target||dist(v,u)<HUNT.blown.close||target&&dist(v,target)<HUNT.blown.nearHim));
   if(!by&&!task.seenFar&&this.units.some((v     )=>v.alive&&v.team!==0&&!v.zombie&&(v.seen||[]).includes(u.id))){task.seenFar=true;this.huntSay(task,'Picked out at long range. Down, and on.');}
   if(by){task.compromised=true;for(const w of onFoot)w.exposed=true;
    if(by===target)this.huntShout(target,'He has seen them in the hide');
    this.huntSay(task,'Seen by '+(this.ensurePerson?.(by)?.name||'one of theirs')+' at '+Math.round(dist(by,u))+' m. Breaking contact.');
    return this.closeHunt(task,'COMPROMISED','Compromised on the way in: they are coming back without him.');}
  }
 }
 if(target&&target.alive&&!target.pw){
  const watched=onFoot.some((u     )=>(u.seen||[]).includes(target.id));
  if(watched)task.lastSeen={x:target.x,y:target.y,t:this.time};
 }
 this.operatorContact?.(task,onFoot);
 switch(task.state){
  case 'INSERTING':return this.huntInsert(task,up);
  case 'STALKING':return this.huntStalk(task,onFoot,target,dt);
  case 'WATCHING':return this.huntWatch(task,onFoot,target,dt);
  case 'CLOSING':return this.huntClose(task,onFoot,target,dt);
  case 'DARTING':return this.huntDart(task,onFoot,target,dt);
  case 'DARTED':return this.huntWaitDart(task,onFoot,target,dt);
  case 'TAKING':return this.huntTake(task,onFoot,target,dt);
  case 'SECURING':return this.huntSecure(task,onFoot,target,dt);
  case 'EXFIL':return this.huntOut(task,onFoot,target,dt);
 }
};
/* From the sea: the boat's run in and over the side, as for a casualty. */
P.huntInsert=function(task     ,up     ){
 const b=task.boat,aboard=up.filter((u     )=>u.mounted);
 if(!b||b.state==='SUNK'||b.state==='GONE'){task.state='STALKING';return;}
 if(b.state!=='BEACHED'){for(const u of aboard){u.x=b.x;u.y=b.y;u.intent='Aboard, running in';}CinderSim.menMoved();return;}
 if(!task.dismounting){task.dismounting=true;this.queueEgress(b,aboard.map((u     )=>({unitId:u.id,intent:'Over the side',out:()=>this.letOff(u,b)})),{reason:'Over the side'});
  this.huntSay(task,'The boat is in the surf. Over the side, one at a time.');}
 if(!aboard.length||up.some((u     )=>u.alive&&!u.mounted))task.state='STALKING';
};
/* A hide: on the ground they know, near enough to see him and far enough not to be seen, chosen against the
   positions the company knows of. */
P.huntHide=function(task     ,from     ,around     ){
 const known=this.knownHostiles(0);
 let best=null;
 const dir=CinderDMath.atan2(from.y-around.y,from.x-around.x);
 /* Close enough to see him: nearer at night, and nearer each time they have lost him from the last one. */
 const band=this.timeOfDay==='night'?HUNT.hideNight:HUNT.hide,closer=Math.pow(.78,task.relocated||0);
 for(let k=0;k<14;k++){
  const r=Math.max(12,(band[0]+(k%3)*(band[1]-band[0])/2)*closer);
  const a=dir+(k-7)*.22;
  const p={x:clamp(around.x+CinderDMath.cos(a)*r,4,this.map.w-4),y:clamp(around.y+CinderDMath.sin(a)*r,4,this.map.h-4)};
  if(this.blocked(p.x,p.y,.5))continue;
  /* A view of him lying down is best; kneeling behind something will do; no view at all is no hide. */
  const tgt={x:around.x,y:around.y,posture:'crouch'};
  const view=this.sight({x:p.x,y:p.y,posture:'prone'},tgt)?0:this.sight({x:p.x,y:p.y,posture:'crouch'},tgt)?2.5:9;
  const s=this.exposureAt(p,known.filter((v     )=>dist(v,around)>3))+view+Math.abs(k-7)*.08;
  if(!best||s<best.s)best={x:p.x,y:p.y,s};
 }
 return best||{x:clamp((from.x+around.x)/2,4,this.map.w-4),y:clamp((from.y+around.y)/2,4,this.map.h-4)};
};
P.huntStalk=function(task     ,up     ,target     ,dt     ){
 const around=task.lastSeen;
 if(!task.hide||dist(task.hide.around||around,around)>22){task.hide=this.huntHide(task,up[0]||task.entry,around);task.hide.around={...around};}
 let there=0;
 up.forEach((u     ,i     )=>{
  const spot=this.spotBeside(task.hide,i*1.6,i?2.2:.6);
  if(dist(u,spot)<2.2){there++;u.path=[];u.posture='prone';u.intent='In the hide';}
  else{this.stepOperator(u,spot,dt);u.intent='Stalking to the hide';}
 });
 if(there>=Math.min(3,up.length)){task.state='WATCHING';task.watchSince=this.time;this.huntSay(task,'In the hide, '+Math.round(dist(task.hide,around))+' m from him. Watching.');}
};
/* What the moment looks like, from the hide: is he on his own, is anybody else watching the ground, is his
   back to us, is he asleep or lying hurt. From what our men can see: if they cannot see him, there is no
   moment. */
P.huntMoment=function(task     ,up     ,target     ){
 if(!target||!target.alive&&!target.incapacitated)return null;
 const eyes=up.some((u     )=>(u.seen||[]).includes(target.id))||this.time-task.lastSeen.t<4;
 if(!eyes)return{visible:false};
 const others=this.units.filter((v     )=>v!==target&&v.alive&&v.team===target.team&&!v.zombie&&!v.pw&&!v.vehicle);
 const near=others.filter((v     )=>dist(v,target)<HUNT.alone.others);
 /* Anybody else awake with a view of where he is: they would see him taken. */
 const watchers=others.filter((v     )=>!v.resting&&dist(v,target)<HUNT.alone.seen&&this.sight(v,target));
 const lead=up.find((u     )=>u.huntJob==='snatch')||up[0];
 const bearing=CinderDMath.atan2((lead?lead.y:task.hide.y)-target.y,(lead?lead.x:task.hide.x)-target.x);
 const facing=target.facing??target.angle??0;
 const off=Math.abs(CinderDMath.atan2(CinderDMath.sin(bearing-facing),CinderDMath.cos(bearing-facing)));
 return{visible:true,alone:near.length===0,watchers:watchers.length,back:off>1.9,side:off>1.1,asleep:!!target.resting,
  hurt:!!target.incapacitated||!!(target.wounds&&target.wounds.length&&target.hp<60),moving:!!(target.path&&target.path.length),
  firing:this.time-(target.shotAt??-99)<4,range:lead?dist(lead,target):99};
};
P.huntWatch=function(task     ,up     ,target     ,dt     ){
 /* Down, unless lying down they cannot see him: then up on a knee behind whatever is in front of them. */
 const tp=target?{x:target.x,y:target.y,posture:target.posture||'stand'}:null;
 for(const u of up){u.path=[];u.posture=tp&&!this.sight({x:u.x,y:u.y,posture:'prone'},tp)?'crouch':'prone';u.intent='In the hide, watching him';}
 const m=this.huntMoment(task,up,target);
 const waited=this.time-task.watchSince;
 /* He has moved off: follow him to a new hide. */
 const relocate=(why     )=>{
  task.relocated=(task.relocated||0)+1;
  if(task.relocated>HUNT.relocations){this.closeHunt(task,'NO CHANCE','They could not keep him in sight. Coming back without him.');return;}
  task.state='STALKING';task.hide=null;this.huntSay(task,why);
 };
 if(m&&!m.visible&&this.time-task.lastSeen.t>20&&this.time-task.watchSince>20)return relocate('Lost sight of him. Moving closer to find him again.');
 if(m&&m.visible&&dist(task.hide,task.lastSeen)>HUNT.hide[1]+15)return relocate('He has moved off. Following.');
 if(waited>HUNT.watchFor){this.closeHunt(task,'NO CHANCE','Eight minutes and he was never alone. Coming back without him.');return;}
 if(!m||!m.visible)return;
 /* The snatch: on his own, nobody else watching, and asleep, hurt, or his back to them. Waiting makes them
    less particular about which way he is facing, never about whether he is alone. */
 const patient=waited<150;
 if(m.alone&&m.watchers===0&&!m.firing&&(m.asleep||m.hurt||m.back||(!patient&&m.side&&!m.moving))){
  task.method='snatch';task.state='CLOSING';task.closeSince=this.time;
  this.huntSay(task,m.asleep?'He is asleep and nobody is near him. Going in.':m.hurt?'He is lying hurt with nobody near him. Going in.':'He is on his own with his back to us. Going in.');
  return;
 }
 /* The dart: on his own, but facing about him; a firing point within range in cover. After a minute and a
    half of waiting, or straight away if he is walking his post and never turns his back. */
 if(m.alone&&m.watchers===0&&!m.asleep&&!m.hurt&&waited>90&&!task.dartTried){
  const shooter=up.find((u     )=>u.huntJob==='dart');
  if(shooter){const fp=this.huntDartPoint(task,shooter,target);if(fp){task.method='dart';task.state='DARTING';task.dartPoint=fp;task.dartTried=true;
   this.huntSay(task,'He is alone but watchful. Moving up to dart him from '+Math.round(dist(fp,target))+' m.');return;}}
 }
};
/* A place to dart him from: in range, a clear line to him, and out of his face if possible. */
P.huntDartPoint=function(task     ,shooter     ,target     ){
 const known=this.knownHostiles(0).filter((v     )=>v!==target);
 let best=null;
 for(let k=0;k<16;k++){
  const a=k/16*Math.PI*2,r=HUNT.dart.range*(.6+(k%2)*.25);
  const p={x:clamp(target.x+CinderDMath.cos(a)*r,3,this.map.w-3),y:clamp(target.y+CinderDMath.sin(a)*r,3,this.map.h-3)};
  if(this.blocked(p.x,p.y,.5))continue;
  if(!this.sight({x:p.x,y:p.y,posture:'crouch'},{x:target.x,y:target.y,posture:target.posture||'stand'}))continue;
  const facing=target.facing??target.angle??0,off=Math.abs(CinderDMath.atan2(CinderDMath.sin(a-facing),CinderDMath.cos(a-facing)));
  const s=this.exposureAt(p,known)+(off<1?3:0)+dist(shooter,p)*.02;
  if(!best||s<best.s)best={x:p.x,y:p.y,s};
 }
 return best;
};
/* Two of them, the last stretch at a crawl, from behind him; the others cover from the hide. If he sees them
   coming the quiet is over — but inside a few metres they go for him anyway. */
P.huntClose=function(task     ,up     ,target     ,dt     ){
 if(!target||!target.alive&&!target.incapacitated)return;
 const takers=up.filter((u     )=>u.huntJob==='snatch').slice(0,2);
 if(!takers.length)takers.push(up[0]);
 /* Somebody has come to him while they were crawling up: the moment has gone. Back to the hide, unless they
    are already on him. */
 const company=this.units.some((v     )=>v!==target&&v.alive&&v.team===target.team&&!v.zombie&&!v.pw&&!v.resting&&dist(v,target)<HUNT.alone.others);
 if(company&&Math.min(...takers.map((u     )=>dist(u,target)))>3.5&&!target.sedated){
  task.state='WATCHING';task.watchSince=this.time-90;
  this.huntSay(task,'Somebody has come to him. Back to the hide to wait again.');return;
 }
 for(const u of up)if(!takers.includes(u)){u.path=[];u.posture='prone';u.intent='Covering the snatch';}
 const facing=target.facing??target.angle??0;
 const behind={x:clamp(target.x-CinderDMath.cos(facing)*1.2,2,this.map.w-2),y:clamp(target.y-CinderDMath.sin(facing)*1.2,2,this.map.h-2)};
 let close=0;
 takers.forEach((u     ,i     )=>{
  const at=i?{x:behind.x-CinderDMath.sin(facing)*.9,y:behind.y+CinderDMath.cos(facing)*.9}:behind;
  const d=dist(u,target);
  if(d<=HUNT.takeAt)close++;
  if(d<HUNT.closeFrom){
   /* Crawling, then up and on him for the last two metres. */
   const step=Math.min(d,(d<3?2.6:.55)*dt),a=CinderDMath.atan2(at.y-u.y,at.x-u.x);
   const nx=u.x+CinderDMath.cos(a)*step,ny=u.y+CinderDMath.sin(a)*step;
   if(!this.blocked(nx,ny,.3)){u.x=nx;u.y=ny;}else this.stepOperator(u,at,dt);
   u.angle=a;u.path=[];u.posture=d<3?'crouch':'prone';u.intent=d<3?'On him':'Crawling up on him';
  }else{this.stepOperator(u,at,dt);u.intent='Closing on him';}
 });
 /* Has he seen them? */
 const seen=takers.some((u     )=>(target.seen||[]).includes(u.id));
 const nearest=Math.min(...takers.map((u     )=>dist(u,target)));
 if(seen&&!task.alerted&&target.alive){
  task.alerted=true;
  if(nearest>6){this.huntShout(target,'He has seen them coming');return this.closeHunt(task,'COMPROMISED','He saw them coming and shouted. Breaking off.');}
  this.huntSay(task,'He has seen them, but they are on top of him: going for him anyway.');
 }
 if(close>=1&&(close>=Math.min(2,takers.length)||nearest<1.1)){
  task.state='TAKING';task.takeUntil=this.time+HUNT.takeSeconds[0]+this.random()*(HUNT.takeSeconds[1]-HUNT.takeSeconds[0]);
  /* How it goes is decided as they reach him: asleep or hurt, almost always quietly; taken from behind
     without warning, nine times in ten; a man who half saw it coming, less than half. His own nerve and
     strength against two men's hands. */
  const p=this.ensurePerson?.(target),tr=p&&p.traits||{composure:.5};
  const talent=p&&p.talent&&p.talent.attributes||null;
  const strong=talent?((talent.strength??50)-50)/250:0;
  const base=target.incapacitated?HUNT.snatch.wounded:target.resting?HUNT.snatch.asleep:task.alerted?HUNT.snatch.alerted:HUNT.snatch.quiet;
  const skill=takers.reduce((s     ,u     )=>s+(this.ensurePerson?.(u)?.skills?.handling??.7),0)/takers.length;
  task.takeChance=clamp(base-(tr.composure-.5)*.12-strong+(skill-.7)*.2,.2,.99);
  task.takeRoll=this.random();
  this.huntSay(task,'On him.');
 }
};
/* The struggle, and how it ends. */
P.huntTake=function(task     ,up     ,target     ,dt     ){
 const takers=up.filter((u     )=>u.huntJob==='snatch'&&dist(u,target)<3);
 for(const u of takers){u.path=[];u.posture='crouch';u.intent='Taking him';}
 if(target.alive){target.path=[];target.goal=null;target.intent='Struggling';target.holdFire=true;target.cooldown=Math.max(target.cooldown||0,1);}
 const quiet=task.takeRoll<task.takeChance;
 /* A fight is heard. */
 if(!quiet&&!task.heard){task.heard=true;this.huntScuffle(target,HUNT.hear.scuffle);}
 if(this.time<task.takeUntil)return;
 if(quiet||task.takeRoll<task.takeChance+.25){
  if(!quiet)this.huntSay(task,'He fought, and it was heard — but they have him.');
  else this.huntSay(task,target.resting?'Taken in his sleep, without a sound.':target.incapacitated?'Taken where he lay.':'Taken quietly.');
  task.taken=quiet?(target.resting?'in his sleep':target.incapacitated?'where he lay wounded':'quietly, from behind'):'after a struggle that was heard';
  this.huntSecureStart(task,target);
  return;
 }
 /* He got free and shouted, and the quiet is gone: they kill him and go. */
 this.huntShout(target,'He broke free and shouted');
 for(const u of takers){u.roe='free';u.exposed=true;u.aimTarget=target.id;if(!u.seen.includes(target.id))u.seen.push(target.id);}
 task.compromised=true;
 this.closeHunt(task,'FAILED','He broke free and shouted. They had to kill him, and they are getting out.');
};
P.huntSecureStart=function(task     ,target     ){
 if(!target.pw){
  this.takePrisoner(target,0,'snatched');
  target.pw.state='HUNTED';
 }
 target.hunted=task.id;target.hooded=true;target.bound=true;target.resting=false;
 target.intent=target.sedated?'Unconscious, bound and hooded':'Bound, gagged and hooded';
 task.state='SECURING';task.secureUntil=this.time+HUNT.secureSeconds;
};
P.huntSecure=function(task     ,up     ,target     ,dt     ){
 for(const u of up)if(dist(u,target)<4){u.path=[];u.posture='crouch';u.intent=u.huntJob==='medic'&&target.sedated?'Watching his breathing':'Securing him';}
 if(this.time<task.secureUntil)return;
 task.state='EXFIL';task.exit=this.extractionExit({entry:task.entry},target);
 this.huntSay(task,'Secured. '+(target.sedated?'Carrying him out.':'Walking him out between two of them.'));
};
/* Out: to our own edge, or the water's edge and the boat, covert, at his pace. */
P.huntOut=function(task     ,up     ,target     ,dt     ){
 if(!target||target.dead){this.closeHunt(task,'DIED IN OUR HANDS',task.targetName+' died on the way out.');return;}
 const seaward=this.extractionSeaward&&this.extractionSeaward();
 const lead=up.find((u     )=>u.huntJob==='snatch')||up[0];
 if(!lead){return;}
 const exit=task.exit||this.extractionExit({entry:task.entry},target);
 /* The man leading him, the others round them. */
 const atExit=dist(lead,exit)<3;
 if(!atExit){this.stepOperator(lead,exit,dt,{hurry:task.compromised});lead.intent=target.sedated?'Carrying him out':'Leading him out';}
 const a=lead.angle||0;
 target.x=lead.x-CinderDMath.cos(a)*(target.sedated?.3:HUNT.lead);target.y=lead.y-CinderDMath.sin(a)*(target.sedated?.3:HUNT.lead);
 target.posture=target.sedated?'prone':'stand';target.carriedBy=target.sedated?lead.id:null;
 up.filter((u     )=>u!==lead).forEach((u     ,i     )=>{const at=this.spotBeside(lead,(i+1)*2.1+Math.PI,4.5);this.stepOperator(u,at,dt,{hurry:task.compromised});u.intent='Covering the way out';});
 if(!atExit)return;
 if(seaward){
  /* The boat, called in to where they are. */
  if(!task.boat||['SUNK','GONE'].includes(task.boat.state)){
   if((task.boatsLeft??0)>0)task.boat=this.launchExtractionBoat(task,lead,'pickup');
   else{
    /* No boat: swim him out, if he can be swum — a hooded man with his hands bound can be towed. */
    if(this.stepSwimmer(lead,{x:-6,y:lead.y},dt,true)){this.huntTaken(task,target);lead.editorRemoved=true;lead.alive=false;lead.extractedOff=true;}
    target.x=lead.x-CinderDMath.cos(lead.angle||0)*.9;target.y=lead.y-CinderDMath.sin(lead.angle||0)*.9;
    for(const u of up)if(u!==lead&&this.stepSwimmer(u,{x:-6,y:u.y},dt)){u.editorRemoved=true;u.alive=false;u.extractedOff=true;}
    return;
   }
  }
  const b=task.boat;
  if(!b.pickup){b.pickup={x:exit.x,y:exit.y};}
  b.returning=true;b.done=true;b.awaitUntil=this.time+180;
  if(b.state!=='BEACHED'||b.phase!=='pickup'){for(const u of up){u.path=[];u.posture='prone';u.intent='Waiting at the water\'s edge for the boat';}return;}
  /* He goes in first, over the bow, then them. */
  if(target.aboardHost!==b){if(dist(target,b)<6){target.aboardHost=b;target.editorRemoved=true;this.huntSay(task,'He is in the boat.');}else{this.stepOperator(lead,{x:b.x+4,y:b.y},dt,{hurry:true});}return;}
  for(const u of up)this.boardTeamMan(b,u,dt,true);
  if(up.every((u     )=>u.mounted)||this.time>(b.awaitUntil||0)){b.state='DEPARTING';this.huntSay(task,'Everybody in. Out to sea with him.');}
  return;
 }
 this.huntTaken(task,target);
 for(const u of up){u.exfil={host:null,edge:this.extractionExit({entry:task.entry},u),since:this.time};}
};
/* The boat has left the field with him in it. */
const baseHostLeft=P.hostLeft;
P.hostLeft=function(task     ,host     ){
 if(task&&task.kind==='hunt'){
  for(const u of this.units){if(u.aboardHost!==host)continue;u.extractedOff=true;u.exfil=null;}
  const t=this.entity(task.targetId);
  if(task.open&&t&&t.aboardHost===host&&!t.dead)this.huntTaken(task,t);
  return;
 }
 return baseHostLeft.call(this,task,host);
};

/* He is off the field, and ours. Everything about him goes on the record that leaves with him. */
P.huntTaken=function(task     ,target     ){
 if(!task.open)return;
 target.pw.state='AWAY';target.pw.awayAt=this.time;target.editorRemoved=true;target.alive=false;target.carriedBy=null;
 const p=this.ensurePerson?.(target)||{};
 const war=this.warLink?this.warLink.find((l     )=>l.unit===target.id):null;
 const rec={
  id:'cap:'+(this.operationSeed||0)+':'+target.id+':'+Math.round(this.time),
  name:p.name||task.targetName,side:target.team===1?'their side':'the other side',
  role:target.weapon||target.role||'RIFLE',weaponId:target.weaponId||null,
  serviceMonths:p.serviceMonths||0,experience:p.experience||null,training:p.training??null,
  skills:p.skills?{...p.skills}:null,traits:p.traits?{...p.traits}:null,quirks:p.quirks?p.quirks.map((q     )=>({...q})):null,
  talentKey:p.talent&&p.talent.key||null,portraitKey:p.portraitKey||('captive:'+(this.operationSeed||0)+':'+target.id+':'+(p.name||'')),
  wounds:(target.wounds||[]).map((w     )=>({region:w.region,severity:Math.round((w.severity||0)*100)/100,cause:w.cause})),
  sedated:!!target.sedated,how:task.taken||(target.sedated?'darted, and carried out':'taken'),by:task.detachment,
  battle:{seed:this.operationSeed||null,place:this.warLocale?this.warLocale.place:this.mapStyle||this.compactLayout||null,war:war?{pid:war.pid,wid:war.wid}:null,
   time:Math.round(this.time),night:this.timeOfDay==='night'},
  kills:target.kills||0
 };
 this.hunt.captured.push(rec);
 task.captive=rec;
 const det=this.extractionDetachments().find((d     )=>d.name===task.detachment);
 if(det&&det.hunts)det.hunts.taken++;
 this.closeHunt(task,'TAKEN',task.targetName+' is off the field, a prisoner: '+rec.how+'.');
};

P.closeHunt=function(task     ,result     ,note     ){
 if(!task.open)return;
 task.open=false;task.result=result;task.closedAt=this.time;
 this.huntSay(task,note);
 this.commandEvent?.(0,'RECOVERY',task.detachment+', '+result+', OUT');
 const target=this.entity(task.targetId);
 /* A man they had hold of and could not bring is let go, or left. */
 if(target&&target.pw&&target.pw.state==='HUNTED'&&result!=='TAKEN'){target.pw.state='SURRENDERING';target.carriedBy=null;}
 for(const id of task.team){
  const u=this.entity(id);if(!u||!u.alive||u.mounted||u.extractedOff)continue;
  u.exfil=u.exfil||{host:task.boat&&!['SUNK','GONE','DEPARTING'].includes(task.boat.state)?task.boat:null,edge:this.extractionExit({entry:task.entry},u),since:this.time};
  u.intent='Withdrawing to our lines';
 }
 if(task.boat&&task.boat.state!=='GONE'&&task.boat.state!=='SUNK'){task.boat.returning=true;task.boat.done=true;task.boat.awaitUntil=this.time+240;
  if(!task.boat.pickup)task.boat.pickup=this.boatPickup(task,this.huntTeam(task).find((u     )=>u.alive)||null);}
 this.hunt.history.unshift({id:task.id,target:task.targetName,detachment:task.detachment,method:task.method,result,how:task.taken,
  seconds:Math.round(this.time-task.raisedAt),compromised:task.compromised,narrative:task.narrative.slice(0,6)});
 this.hunt.history=this.hunt.history.slice(0,12);
};
/* The way home for a team whose task is over, hunts included: extraction.js steps every man with `exfil`. */
P.stepHuntExfil=function(dt     ){};

/* ---- noise ------------------------------------------------------------------------------------------- */

/* A shout: everybody of his within earshot looks, and knows roughly where. */
P.huntShout=function(target     ,why     ){
 const reach=HUNT.hear.shout*(this.soundCarry?this.soundCarry():1);
 for(const v of this.units){
  if(!v.alive||v.team!==target.team||v===target||v.zombie||v.pw)continue;
  const d=dist(v,target);if(d>reach)continue;
  v.resting=false;
  if(this.startle)this.startle(v,target,'shout');
  if(!(v.memory&&v.memory.source==='sight'&&this.time-v.memory.time<4))v.memory={x:target.x,y:target.y,time:this.time,id:null,source:'sound',heard:'shout'};
 }
 this.log?.('HUNTERS',why+'.');
};
P.huntScuffle=function(target     ,reach     ){
 for(const v of this.units){
  if(!v.alive||v.team!==target.team||v===target||v.zombie||v.pw)continue;
  const d=dist(v,target);if(d>(v.resting?HUNT.hear.scuffleAsleep:reach))continue;
  v.resting=false;if(this.startle)this.startle(v,target,'scuffle');
  if(!(v.memory&&v.memory.source==='sight'&&this.time-v.memory.time<4))v.memory={x:target.x,y:target.y,time:this.time,id:null,source:'sound',heard:'scuffle'};
 }
};

/* ---- the dart ------------------------------------------------------------------------------------------- */

P.huntDart=function(task     ,up     ,target     ,dt     ){
 const shooter=up.find((u     )=>u.huntJob==='dart');
 if(!shooter||!target.alive){task.state='WATCHING';return;}
 for(const u of up)if(u!==shooter){u.path=[];u.posture='prone';u.intent='Covering the dart';}
 const fp=task.dartPoint;
 if(dist(shooter,fp)>1.5){this.stepOperator(shooter,fp,dt);shooter.intent='Moving up to dart him';
  if((target.seen||[]).includes(shooter.id)){this.huntShout(target,'He has seen the man with the dart gun');return this.closeHunt(task,'COMPROMISED','He saw the man with the dart gun. Breaking off.');}
  return;}
 shooter.path=[];shooter.posture='crouch';shooter.intent='Darting him';
 if(task.dartAt==null){task.dartAt=this.time+1.5;return;}
 if(this.time<task.dartAt)return;
 /* The shot: a low, slow dart, a pop heard at a few metres. */
 const d=dist(shooter,target),skill=this.ensurePerson?.(shooter)?.skills?.marksmanship??.7;
 const moving=target.path&&target.path.length?.55:1,night=this.timeOfDay==='night'?.8:1;
 const hit=this.random()<clamp((1.02-d/42)*moving*night*(.6+skill*.55),.12,.95);
 this.huntScuffle(target,HUNT.hear.dart);
 if(!hit){
  task.state='WATCHING';task.watchSince=this.time-60;task.dartAt=null;
  this.huntSay(task,'The dart missed. He '+((target.memory&&target.memory.heard==='scuffle')?'heard something and is looking round':'did not notice')+'.');
  return;
 }
 /* He feels it. */
 const dose=.8+this.random()*.45,onset=(HUNT.dart.onset[0]+this.random()*(HUNT.dart.onset[1]-HUNT.dart.onset[0]))/dose;
 target.darted={at:this.time,onset,dose};
 task.darted=true;task.state='DARTED';task.dartedAt=this.time;
 const p=this.ensurePerson?.(target),comp=p&&p.traits?p.traits.composure:.5;
 if(this.random()<HUNT.dart.shout*(1.3-comp)){this.huntShout(target,'Darted, he shouted');task.shouted=true;}
 else if(this.startle)this.startle(target,shooter,'sting');
 this.huntSay(task,'A hit. '+(task.shouted?'He shouted. ':'')+'Now the wait: two to four minutes before he goes down.');
};
P.huntWaitDart=function(task     ,up     ,target     ,dt     ){
 for(const u of up){u.path=[];u.posture='prone';u.intent='Waiting for the dart to work';}
 if(target.sedated){
  /* Down. If he is alone, go and get him; if his own are round him, wait. */
  const m=this.huntMoment(task,up,target);
  const others=this.units.filter((v     )=>v!==target&&v.alive&&v.team===target.team&&!v.zombie&&dist(v,target)<HUNT.alone.others).length;
  if(!others||this.time-target.sedated>240){task.state='CLOSING';task.method='dart';this.huntSay(task,'He is down. Going to get him.');}
  return;
 }
 if(this.time-task.dartedAt>HUNT.dart.onset[1]*1.6+60)this.closeHunt(task,'FAILED','The dart never took. Breaking off.');
};
/* What the sedative does to him, minute by minute, and what can go wrong. */
P.stepDarted=function(dt     ){
 for(const u of this.units){
  const D=u.darted;if(!D||u.dead)continue;
  const k=clamp((this.time-D.at)/D.onset,0,1.2);
  D.level=k;
  if(k>=1&&!u.sedated){
   u.sedated=this.time;u.alive=false;u.incapacitated=true;u.posture='prone';u.path=[];u.goal=null;u.holdFire=true;u.resting=false;
   u.intent='Unconscious: a sedative dart';u.sleepUntil=this.time+HUNT.dart.sleeps[0]+this.random()*(HUNT.dart.sleeps[1]-HUNT.dart.sleeps[0]);
   const bleeding=!!(u.vitals&&u.vitals.blood<.85);
   D.risk=(HUNT.dart.overdose+(bleeding?HUNT.dart.overdoseBleeding:0)+(D.dose>1.15?.04:0));
   D.fatal=this.random()<D.risk;D.fatalAt=this.time+HUNT.dart.fatalAfter[0]+this.random()*(HUNT.dart.fatalAfter[1]-HUNT.dart.fatalAfter[0]);
  }
  /* Breathing stopped: unless their medic is with him and keeping his airway, he dies. */
  if(u.sedated&&D.fatal&&!D.resolved&&this.time>=D.fatalAt){
   D.resolved=true;
   const medic=this.units.find((v     )=>v.alive&&v.team===0&&v.huntJob==='medic'&&dist(v,u)<3);
   if(!medic||this.random()>HUNT.dart.monitored){u.dead=true;u.alive=false;u.intent='Died: the sedative stopped his breathing';this.log?.('HUNTERS',(this.ensurePerson?.(u)?.name||'The man')+' has died of the sedative.');}
   else this.log?.('HUNTERS','His breathing stopped under the sedative; the medic kept him alive.');
  }
  /* Waking, a long time later. */
  if(u.sedated&&!u.dead&&!u.pw&&u.sleepUntil&&this.time>u.sleepUntil){u.sedated=false;u.incapacitated=false;u.alive=true;u.darted=null;u.intent='Coming round';}
 }
};
/* Going under: slower, clumsier, and his eyes going. */
if(baseMove)P.movementFactor=function(u     ){const f=baseMove.call(this,u);return u&&u.darted&&!u.sedated?f*(1-.75*clamp(u.darted.level||0,0,1)):f;};
if(baseSpec)P.weaponSpec=function(u     ,need     ){const w=baseSpec.call(this,u,need);if(!S.specNeeds(need,'spread')||!u||!u.darted||u.sedated||!w)return w;const k=clamp(u.darted.level||0,0,1);w.spread=(w.spread||.01)*(1+3*k);return w;};
if(baseObserve)P.observationFactor=function(u     ){const f=baseObserve.call(this,u);return u&&u.darted&&!u.sedated?f*(1-.7*clamp(u.darted.level||0,0,1)):f;};
/* A man being taken does not fight on; a man asleep under the dart does nothing at all. */
P.thinkUnit=function(u     ){
 if(u&&(u.sedated||u.pw&&u.pw.state==='HUNTED'))return;
 return baseThink.call(this,u);
};
if(baseShoot)P.shoot=function(u     ,target     ,...rest       ){if(u&&(u.sedated||u.bound))return;return baseShoot.call(this,u,target,...rest);};
/* No grenade from a man on a snatch while it is quiet, and never one near the man they came to take. */
const baseThrow=P.throwGrenade;
if(baseThrow)P.throwGrenade=function(u     ,at     ,...rest       ){
 if(u&&u.huntJob&&this.hunt){
  const t=this.hunt.tasks.find((x     )=>x.open&&x.team.includes(u.id));
  if(t){const tg=this.entity(t.targetId);if(!t.compromised||tg&&at&&dist(tg,at)<15)return false;}
 }
 return baseThrow.call(this,u,at,...rest);
};

P.step=function(dt     ){
 baseStep.call(this,dt);
 if(this.result){this.settleHunts();return;}
 this.stepHunts(dt);
};
/* The battle is over with a hunt still out. A man they already have bound and hooded comes back with them —
   whoever holds the field, a team with a prisoner in hand at the end of a fight gets him away in the quiet
   after it; anything short of that is called off. */
P.settleHunts=function(){
 if(!this.hunt||this._huntsSettled)return;
 this._huntsSettled=true;
 for(const t of this.hunt.tasks){
  if(!t.open)continue;
  const u=this.entity(t.targetId);
  if(u&&!u.dead&&u.pw&&u.pw.state==='HUNTED'&&['SECURING','EXFIL'].includes(t.state)){if(!t.taken)t.taken='as the fighting ended';this.huntTaken(t,u);}
  else this.closeHunt(t,'BATTLE OVER','The battle ended before they had him.');
 }
};
/* Hand to hand (melee.js) fights anybody within reach of an enemy. A man being crawled up on and taken is
   not that fight: the taking is this file's, and how it goes is decided here. While a snatch is on him and
   the quiet holds, he and they are out of the exchange loop. */
const baseMelee=P.updateMelee;
if(baseMelee)P.updateMelee=function(dt     ){
 const hidden=[];
 for(const t of this.hunt?this.hunt.tasks:[]){
  if(!t.open||t.compromised&&t.state!=='TAKING'||!['CLOSING','TAKING','SECURING','EXFIL'].includes(t.state))continue;
  const u=this.entity(t.targetId);
  if(u&&u.alive){u.alive=false;hidden.push(u);}
 }
 try{return baseMelee.call(this,dt);}finally{for(const u of hidden)u.alive=true;}
};

/* What the interface reads. */
P.huntReport=function(){
 const H=this.hunt;if(!H)return null;
 return{
  open:H.tasks.filter((t     )=>t.open).map((t     )=>({id:t.id,target:t.targetName,targetId:t.targetId,detachment:t.detachment,state:t.state,method:t.method,
   seconds:Math.round(this.time-t.raisedAt),compromised:t.compromised,
   team:this.huntTeam(t).filter((u     )=>u.alive&&!u.incapacitated).length,of:t.team.length,
   waited:t.watchSince!=null&&t.state==='WATCHING'?Math.round(this.time-t.watchSince):null,
   narrative:t.narrative.slice(0,5)})),
  history:H.history,captured:H.captured.slice()
 };
};

/* The detachments' busy check, for the extraction file too: a team out on a snatch is not free for a
   casualty. */
const baseRaise=P.raiseExtraction;
if(baseRaise)P.raiseExtraction=function(u     ){
 const all=this.extractionDetachments();
 const hidden=all.filter((d     )=>this.hunt&&this.hunt.tasks.some((t     )=>t.detachment===d.name&&t.open));
 if(!hidden.length)return baseRaise.call(this,u);
 /* Hide them for the length of the call. */
 const x=this.extraction,saved=x.detachments;
 x.detachments=all.filter((d     )=>!hidden.includes(d));
 try{return baseRaise.call(this,u);}finally{x.detachments=saved;}
};

if(typeof module!=='undefined'&&module.exports)module.exports={HUNT};
})(typeof globalThis!=='undefined'?globalThis:this);
