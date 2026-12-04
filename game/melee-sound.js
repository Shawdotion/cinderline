/* GENERATED from src/melee-sound.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* What a fight sounds like, and who hears it (melee.md §4.21, §15.3 M1; S.meleeSoundModel, which stands alone and voices
   the old exchange too, D-M1-6). Owner: M.

   Each landed blow by mechanism and what it struck, each fall by surface, each second of a struggle, each shout and
   scream, as P.soundEvent (sound-level.js) — so the infected's hearers (infected-mind.js) and W's sound field read the
   same events; the player's ears through soundscape.js (wrapped). Who screams is by pain, fear and composure.

   THE CONTRACT:
   P.meleeSound(kind, x, y, opts)   kind 'blow'|'fall'|'struggle'|'shout'|'scream'|'weapon'; opts {L1 (dB at 1 m, cited or
                                    EST), indoor (bool), by (entity id), mech, struck, surface}; calls P.soundEvent.

   WHY. Before this a fight was silent inside the battle: the blows, the falls, the struggle and the screams of the bitten
   went to the player's speakers and nowhere else, so the infected could not hear them. Quiet killing is worth something
   only because it is quieter than a shot, so it must make the sound it makes. The levels are a second's average at a
   metre, the level function's convention (sound-level.js: a 0.1 s report counts its peak less 13 dB; a 5-10 ms impact
   its peak less about 20-23 dB on the same energy rule, EST). What they reach is that function's arithmetic and nothing
   here: at night a knife is heard by nothing, a club on a skull at about 7 m, a body on the pavement at 12, a shout at
   20, a scream down the street (90-120 m), a carbine across the town.

   WHO SCREAMS. Not a roll. A man bitten, stabbed, struck or held screams when his pain or his fear passes what his
   composure and training mask; only at the margin (the last 15 % below it) do his own dice decide (S.livingDice, his id
   and his own counter; never the battle's stream). A trained man often stifles it; a frightened townsman or a child
   seldom does. The infected do not scream when struck (FICTION: they feel nothing, zbody.js); their own scream, a
   screamer's, is theirs and unchanged.

   THE OLD EXCHANGE (melee.js, the 6.1 roll) is voiced too: a blow that lands, a man knocked down, a grapple's every
   attempt to break it. Its own this.sound('melee', ...) call stays the player's (sound-level.js gives 'melee' no level),
   so nothing is counted twice.

   OFF (S.meleeSoundModel.on false), nothing here runs: a fight is silent to the battle, as in 6.3.4, to the bit. With the
   level function off (S.soundLevelModel), only the shout and the scream go out, through the outbreak's radius table, as
   they always did. */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S,clamp}=root.CinderSim,P=S.prototype;
const SM=S.meleeSoundModel||(S.meleeSoundModel={on:true});
const on=()=>SM.on===true;
Object.assign(SM,{
 /* L1, dB at a metre over a second (melee.md §4.21's table). */
 levels:{
  stab:52,       // a knife into a body: no impact to speak of; the breath and the clothing (EST 50-55)
  cut:60,        // a blade drawn through clothing and flesh: the slap of the flat and the cloth (EST, between a stab and a punch)
  bite:55,       // teeth into an arm or a shoulder: the struggle round it is the louder (EST)
  choke:48,      // EST, 50 or less
  strike:70,     // fist, knee or elbow on a body: peak 85-95 (EST 65-75)
  club:82,       // a club, bat, pipe or rifle butt on a head or a limb: a wooden or metal crack, peak 100-110 (EST 77-87)
  chop:80,       // an axe, a Halligan or a spade into a skull: peak 95-105 (EST 75-85)
  struggle:70,   // feet scuffing, grunts, hard breathing, things knocked over, each second (EST 65-75: Pearsons, Bennett &
                 // Fidell 1977, EPA-600/1-77-025, a raised voice about 65 and a loud one 76 dB(A) at 1 m, as recalled)
  fallHard:83,   // a body on a hard floor or pavement: peak 95-105 (EST 78-88)
  fallSoft:73,   // on grass or earth, about 10 dB less (EST)
  weapon:72,     // a rifle or a bar let fall on a hard floor: a short clatter (EST, the fall's impact on a smaller mass)
  shout:90,      // sound-level.js levels.shout (Pearsons et al.'s shouted voice, about 89 dB(A) at 1 m)
  scream:105     // sound-level.js levels.scream (EST there)
 },
 /* Who screams (EST): pain or fear past what he masks. The mask is pain .5 / fear .65 for an untrained man of middling
    composure, and rises with training (+.3) and composure (+.3); a child's (under 12) is a third lower. Below the mask
    by less than `margin` of it his own dice decide, in proportion; not again within `again` seconds (a breath). */
 scream:{pain:.5,fear:.65,train:.3,composure:.3,child:.33,margin:.15,again:3},
 /* A held man who does not scream calls for help when a friend is within a shout's carry (EST: 30 m, a street's width
    and more; the level function decides who else hears it), not again within `again` seconds. */
 shout:{friends:30,again:4},
 salt:0x5c4ea1,
 stats:{blow:0,fall:0,struggle:0,shout:0,scream:0,weapon:0,stifled:0,sent:0}
});

/* The level of one sound (dB at 1 m): a blow by its mechanism and what it struck, a fall by its surface. */
function levelOf(sim     ,kind     ,x     ,y     ,o     ){
 const L=SM.levels;
 if(o.L1>0)return o.L1;
 if(kind==='blow'){
  const m=o.mech;
  if(m==='stab')return L.stab;
  if(m==='cut')return L.cut;
  if(m==='bite'||m==='tear')return L.bite;
  if(m==='choke')return L.choke;
  if(m==='chop')return L.chop;
  /* blunt: a fist is a strike; anything held is a crack on the head or a limb, a thud on the trunk (EST: 6 dB less) */
  if(o.obj==='hands'||o.obj==='hand'||o.obj==='fist'||o.obj==='pistol')return L.strike;
  return o.struck==='chest'||o.struck==='abdomen'||o.struck==='trunk'?L.club-6:L.club;
 }
 if(kind==='fall'){
  const s=o.surface||(o.indoor||sim.town||sim.outbreak?'hard':'soft');
  return s==='soft'||s==='grass'||s==='earth'||s==='mud'?L.fallSoft:L.fallHard;
 }
 return L[kind]||0;
}
SM.levelOf=(sim     ,kind     ,o     )=>levelOf(sim,kind,0,0,o||{});

P.meleeSound=function(kind     ,x     ,y     ,opts     ){
 if(!on())return null;
 const o=opts||{};
 if(!(x>-1e9&&x<1e9&&y>-1e9&&y<1e9))return null;
 const indoor=o.indoor!=null?!!o.indoor:!!(this.indoors&&this.indoors({x,y}));
 const L1=levelOf(this,kind,x,y,{...o,indoor});
 if(!(L1>0))return null;
 SM.stats[kind]=(SM.stats[kind]||0)+1;
 if(S.soundLevelModel&&S.soundLevelModel.on&&this.soundEvent){SM.stats.sent++;return this.soundEvent(kind,x,y,{L1,indoor,by:o.by??null});}
 /* The level function off: the outbreak's radius table knows a shout and a scream, and nothing else of a fight. */
 if((kind==='scream'||kind==='shout')&&this.outbreak&&this.sound)this.sound(kind,{x,y,indoor});
 return null;
};

/* ---- who screams ------------------------------------------------------------------------------------------------- */
function dice(sim     ,u     ){
 const n=u._msDice=(u._msDice|0)+1;
 return S.livingDice((sim.diceSeed|0)^SM.salt,typeof u.id==='number'?u.id:0,n);
}
/* The pain and fear he feels now, 0..1, and what he masks (his training, composure and age). */
P.meleeScreamDrive=function(u     ,hurt     ){
 const p=u.person;
 const comp=clamp(p&&p.traits&&p.traits.composure!=null?p.traits.composure:p&&p.skills&&p.skills.composure!=null?p.skills.composure:.5,0,1);
 const train=clamp(u.police?.6:u.civilian||u.townPerson?.05:p&&p.training!=null?p.training:.5,0,1);
 const v=u.vitals||{};
 const pain=clamp(Math.max(hurt||0,u.pain||0,v.pain||0,(v.shock||0)*.8),0,1.5);
 const fear=clamp(this.fearNow?this.fearNow(u):u.suppression||0,0,1);
 let age=null;try{age=S.bodyOf?S.bodyOf(u,this).age:null;}catch(e){age=null;}
 const C=SM.scream,kid=age!=null&&age<12?1-C.child:1;
 const maskPain=(C.pain+C.train*train+C.composure*(comp-.5))*kid,maskFear=(C.fear+C.train*train+C.composure*(comp-.5))*kid;
 return Math.max(pain/Math.max(.05,maskPain),fear/Math.max(.05,maskFear));
};
/* He screams, or he does not; returns true if he did. `hurt` is the blow's or the bite's own pain, 0..1. */
P.meleeScream=function(u     ,hurt     ,why     ){
 /* (Blows 7.80) a frame has no pain and no voice (machines.js; cry.ts cryVoice) */
 if(!on()||!u||u.zombie||u.isRow||u.mech||!u.alive||u.dead)return false;
 if(this.time-(u._scrAt??-99)<SM.scream.again)return false;
 const drive=this.meleeScreamDrive(u,hurt),m=SM.scream.margin;
 let yes=drive>=1;
 if(!yes&&drive>1-m)yes=dice(this,u)<(drive-(1-m))/m;
 if(!yes){if(drive>1-m)SM.stats.stifled++;return false;}
 u._scrAt=this.time;
 this.meleeSound('scream',u.x,u.y,{by:u.id});
 if(this.meleeEvent)this.meleeEvent({kind:'sound',a:u.id,b:null,tech:null,out:null,x:u.x,y:u.y,why:'scream'+(why?' '+why:'')});
 return true;
};

/* ---- the sound of one event (melee-log.js calls this for every event the engine writes) ------------------------- */
P.meleeSoundOf=function(ev     ){
 /* The old exchange's events are voiced where they happen (below), not again from its log. */
 if(!on()||!ev||ev.src==='old'||ev.kind==='end'||ev.kind==='rung'||ev.kind==='sound')return;
 const v=this.entity?this.entity(ev.b):null,a=this.entity?this.entity(ev.a):null;
 const at=v||a;const x=ev.x??(at&&at.x),y=ev.y??(at&&at.y);if(x==null)return;
 const landed=ev.out==='landed'||ev.out==='stuck'||ev.out==='killed'||ev.out==='down'||ev.out==='bit'||ev.out==='fell';
 if((ev.kind==='contact'||ev.kind==='wound')&&landed&&ev.mech&&ev.mech!=='grip'&&ev.mech!=='pull'&&ev.mech!=='fall')
  this.meleeSound('blow',x,y,{mech:(ev.mech==='blunt'||ev.mech==='cut')&&S.meleeMechOf&&S.meleeMechOf(ev.obj)==='chop'?'chop':ev.mech,struck:ev.part,obj:ev.obj||(a&&!a.zombie?'fist':null),by:ev.a});
 if((ev.kind==='balance'||ev.kind==='contact'||ev.kind==='wound')&&(ev.out==='fell'||ev.out==='down'))this.meleeSound('fall',x,y,{by:ev.b??ev.a});
 if(ev.out==='dropped')this.meleeSound('weapon',x,y,{by:ev.b??ev.a});
 /* A held man struggles: each second of a grip with both moving (the engine writes one 'grip' event a second). */
 if(ev.kind==='grip'&&ev.out==='held')this.meleeSound('struggle',x,y,{by:ev.b});
 /* The man the blow or the teeth went into, or the man held, may scream. */
 if(v&&!v.zombie&&!v.isRow&&(ev.kind==='wound'||ev.kind==='bite'||ev.kind==='contact'&&landed||ev.kind==='grip'&&ev.out==='held'))
  if(!this.meleeScream(v,clamp((ev.E||0)/150,0,1)+(ev.kind==='bite'||ev.mech==='bite'?.6:ev.mech==='tear'?.4:0)+(ev.depth>.04?.3:0),ev.kind)&&ev.kind==='grip')this.meleeShout(v);
};
/* A held man who did not scream calls for help, if there is a friend near enough to come. */
P.meleeShout=function(u     ){
 if(!on()||!u||u.zombie||u.mech||!u.alive||u.dead)return false;   // (Blows 7.80) a frame calls no one (machines-mind.js)
 const C=SM.shout;if(this.time-(u._shoutAt??-99)<C.again||this.time-(u._scrAt??-99)<SM.scream.again)return false;
 let friend=false;
 for(const v of this.units){
  if(v===u||!v.alive||v.zombie||v.team!==u.team||v.incapacitated)continue;
  const dx=v.x-u.x,dy=v.y-u.y;if(dx*dx+dy*dy<=C.friends*C.friends){friend=true;break;}
 }
 if(!friend)return false;
 u._shoutAt=this.time;
 this.meleeSound('shout',u.x,u.y,{by:u.id});
 if(this.meleeEvent)this.meleeEvent({kind:'sound',a:u.id,b:null,tech:null,out:null,x:u.x,y:u.y,why:'shout'});
 return true;
};

/* ---- the old exchange, voiced (melee.js) ------------------------------------------------------------------------ */
const baseAttack=P.meleeAttack,baseBreak=P.breakGrapple;
if(baseAttack)P.meleeAttack=function(attacker     ,defender     ){
 const r=baseAttack.apply(this,arguments);
 if(!on()||!r||!defender)return r;
 const o=r.outcome;
 if(o==='hit'||o==='knocked down'||o==='grappled'){
  /* what struck: one of them by its arm (a bite, hands and teeth, a brute's weight); a man by the object in his hands
     (melee-mind.js's reading of it): a knife stabs, a hatchet chops, a bat or a butt cracks, a fist thumps */
  const arm=this.meleeWeapon?this.meleeWeapon(attacker):null,label=arm&&arm.label;
  let mech,key=null;
  if(attacker.zombie)mech=label==='Bite'?'bite':label==='Hands and teeth'?'tear':'blunt';
  else{key=this.meleeHeldKey?this.meleeHeldKey(attacker):null;mech=S.meleeMechOf?S.meleeMechOf(key):arm&&arm.edge>.5?'stab':'blunt';}
  this.meleeSound('blow',defender.x,defender.y,{mech,struck:r.region,obj:attacker.zombie?null:key||'fist',by:attacker.id});
  if(o==='knocked down')this.meleeSound('fall',defender.x,defender.y,{by:defender.id});
  if(!defender.zombie&&!this.meleeScream(defender,clamp((r.severity||0)/1.2,0,1)+(mech==='bite'?.6:mech==='tear'?.4:0)+(o==='grappled'?.25:0),'struck')&&o==='grappled')this.meleeShout(defender);
 }
 return r;
};
if(baseBreak)P.breakGrapple=function(u     ){
 const held=u&&u.melee&&u.melee.grappledBy!=null;
 const r=baseBreak.apply(this,arguments);
 if(on()&&held&&u.alive){
  this.meleeSound('struggle',u.x,u.y,{by:u.id});
  if(!u.zombie&&!this.meleeScream(u,0,'held')&&!r)this.meleeShout(u);
 }
 return r;
};
})(typeof globalThis!=='undefined'?globalThis:this);
