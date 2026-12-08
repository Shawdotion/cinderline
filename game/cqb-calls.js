/* GENERATED from src/cqb-calls.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Close Quarters 2 — calls are sound, and everyone hears them (FLOW, Stage 1; design/CQB2.md §5.10).

   A section's shouts went out on its net as traffic: the nearest mate "heard" each one, the enemy heard none, and a
   2.2 s cooldown between them swallowed every "BUILDING CLEAR!" (0 heard of 28, study item 9). Here a call is a sound:
   P.cqbCall(u, word, opts) says it at a level by vocal effort (normal 62 dB at a metre, raised 68, loud 75, shouted 82:
   ANSI S3.5-1997 [verify]), it takes its air time (0.3 s a word and 0.2 s [E]; one call at a time, his own voice), and
   when it has been said it reaches every listener of every side within 30 m:
   - in the same room, the direct sound and the room's reverberation (sound-level.js P.roomLevel);
   - between rooms and through the shell, less what the way between takes off (sound-level.js P.indoorLoss: 6 dB through
     an open doorway, 33 through a partition, 45 through brick);
   and whether he registers it is his own affair: the background (55 dB by day, 40 at night), a report that overlaps the
   words (gunfire is impulses, not a floor: a word is lost only under a report as loud as it, EST 0.15 s a report), his
   ears' threshold shift (u.ear, KIT's from Stage 2), auditory exclusion from his arousal (nothing below 145 bpm, up to
   +20 dB at 175 [E, after Artwohl and Christensen's 84%]), and a margin of 0 dB for the drill's own words to a man listening
   for them and 6 dB for anything else.
   So a team member hears "SHORT ROOM!" or misses it under a burst; a defender behind a partition hears "STACKED!" and
   knows where the stack is (Stage 1: it goes into his memory as a voice heard, as footsteps do in senses.js, and the AI
   turns to it; Stage 2's occupant reads it as alertness); and the infected and the town hear it as the living spine's
   'shout'. The radio log gets only ROOM CLEAR, BUILDING CLEAR and MAN DOWN (as type CALL), so a fight inside does not
   flood its 240 places. The player's man hears what his ears register, no more (sim.cqbHeardByPlayer, for the page).

   Switches: S.cqbFlowModel (cqb-contract.js), its part `calls`. Off: P.cqbCall answers null, the contract's off answer,
   and ai-section.js's shout is 6.3.4's. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
/* FLOW's figures (S.cqbFlowParams), kept apart from the switch table, whose fields are the parts. */
const FP=S.cqbFlowParams||(S.cqbFlowParams={});
const part=(p     )=>S.cqb2Part('cqbFlowModel',p);
Object.assign(FP,{calls:{range:30,perWord:.3,pause:.2,exclusion:{from:145,to:175,dB:20},margin:{drill:0,other:6},
 impulse:.15,maskShare:.5,maskBelow:6,reportsKeep:2.5,ring:8,radio:['ROOM CLEAR','BUILDING CLEAR','MAN DOWN'],
 err:{base:1.5,per:.15},playerRing:12,
 /* (7.316) heard against the background where the listener stands (sound-level.js: the town's 55 dB by day, the
    country's 40, 30 at night); it was the town's everywhere, so a word in a field carried as if in a street */
 byPlace:true}});
if(S.soldierShape)S.soldierShape.fields.push('cqbt','_vCap','_aimAskAt','_layFrom');

/* The drill's words, longest first, so "ROOM CLEAR" is not read as "CLEAR". */
const WORDS=(S.cqbCallWords||[]).slice().sort((a     ,b     )=>b.length-a.length);
S.cqbCallKey=function(text     ){
 const t=String(text||'').toUpperCase().replace(/[^A-Z' ]+/g,' ').replace(/\s+/g,' ').trim();
 for(const w of WORDS)if(t===w||t.startsWith(w+' '))return w;
 if(t.startsWith('BACK')||t.startsWith('GET BACK'))return'BACK';
 return t;
};
const DRILL=new Set(S.cqbCallWords||[]);

/* Seeded variation without a die (§10.2): a hash of the man, the call and the moment. */
function hash(a     ,b     ,c     ){let h=(a|0)*374761393+(b|0)*668265263+(c|0)*2147483647;h=(h^(h>>>13))*1274126177;h^=h>>>16;return(h>>>0)/4294967296;}
const idNum=(v     )=>typeof v==='number'?v:String(v).split('').reduce((h,c)=>(h*31+c.charCodeAt(0))|0,7);

/* ---- saying it -------------------------------------------------------------------------------------------------- */
P.cqbCall=function(u     ,word     ,opts     ){
 if(!part('calls')||!u||!u.alive||u.incapacitated)return null;
 opts=opts||{};
 const C=FP.calls,now=this.time,text=String(word||'').trim();if(!text)return null;
 const key=S.cqbCallKey(text);
 /* The drill's words are for his mates: with nobody of his own within earshot a man alone says nothing (the team of one
    calls no "ROOM CLEAR!" to an empty house; the room would hear it, nobody else). Commands and warnings go regardless. */
 const drill=DRILL.has(key)&&key!=='GRENADE'&&key!=='POLICE'&&key!=='SHOW ME YOUR HANDS'&&key!=='WHO\'S THERE'&&!key.startsWith('I\'M ARMED');
 if(drill){let any=false;for(const v of this.units)if(v!==u&&v.alive&&!v.incapacitated&&v.team===u.team&&!v.civilian&&Math.abs(v.x-u.x)<C.range&&Math.abs(v.y-u.y)<C.range&&Math.hypot(v.x-u.x,v.y-u.y)<C.range){any=true;break;}
  if(!any)return null;}
 /* Effort: under fire he shouts; in the drill, loud; a flash call is shouted; otherwise raised. */
 const fire=(u.suppression||0)>.3||now-(u.nearMissAt??-99)<2;
 const effort=opts.effort||(fire||opts.priority==='flash'?'shouted':opts.sec&&opts.sec.drill==='CLEAR'||this.indoors?.(u)?'loud':'raised');
 const L1=S.cqbCallLevels[effort]??S.cqbCallLevels.loud;
 const words=Math.max(1,text.split(/[\s!,.?]+/).filter(Boolean).length);
 const air=C.perWord*words+C.pause;
 const T=u.cqbt||(u.cqbt=S.cqbtMake());
 const t0=Math.max(now,T.voiceUntil||0);
 T.voiceUntil=t0+air;
 const call={id:(this._cqbCallN=(this._cqbCallN||0)+1),by:u.id,team:u.team,text,word:key,drill:DRILL.has(key),effort,L1,
  x:u.x,y:u.y,indoor:!!this.indoors?.(u),t0,t1:t0+air,sec:opts.sec?opts.sec.key:u.squad,heard:[],level:L1,at:t0+air,
  oath:opts.oath||null,    // (2 Dec) an outburst (oaths.js): why, how many, which
  chatter:opts.chatter||null};   // (7.316) men's own talk (chatter.js): what kind, in what register, to whom
 (this._cqbQ||(this._cqbQ=[])).push(call);
 this.cqbEmit?.('cqb:call',u.id,{w:key,effort,t:Math.round(t0*10)/10});
 /* The living spine hears it as a voice (the infected, the town's households), as it hears a shout. */
 if(this.soundEvent&&S.soundLevelModel&&S.soundLevelModel.on)this.soundEvent('shout',u.x,u.y,{L1,indoor:call.indoor,by:u.id});
 /* The radio log: only the three that matter to the company, as CALL, on the section's net. */
 if(C.radio.includes(key)&&this.transmit){
  const mates=(this.sectionMembers?this.sectionMembers(call.sec):[]).filter((v     )=>v!==u);
  const to=mates.length?mates.reduce((a     ,v     )=>dist(v,u)<dist(a,u)?v:a,mates[0]):null;
  this.transmit({from:u,to,net:'SQUAD:'+call.sec,type:'CALL',priority:opts.priority||'priority',text});
 }
 return call;
};

/* ---- hearing it ------------------------------------------------------------------------------------------------- */
/* Loud reports of the last seconds (shots and bursts), for masking: wrapped round the battle's one sound hook. */
const baseSound=P.sound;
P.sound=function(type     ,p     ){
 const r=baseSound?baseSound.call(this,type,p):undefined;
 if(p&&this._cqbQ&&this._cqbQ.length&&part('calls')&&this.soundSourceLevel){
  const s=this.soundSourceLevel(type,p);
  if(s&&s.L1>100){const R=this._cqbReports||(this._cqbReports=[]);R.push({t:this.time,x:p.x,y:p.y,L1:s.L1});
   while(R.length&&this.time-R[0].t>FP.calls.reportsKeep)R.shift();}
 }
 return r;
};
/* The level of a call at a listener: the room's own field if they share a room, else the free field less the way. */
P.cqbCallLevelAt=function(call     ,v     ){
 const r=Math.max(.5,Math.hypot(v.x-call.x,v.y-call.y));
 const A=this.placeOfSound?this.placeOfSound(call):null,B=this.placeOfSound?this.placeOfSound(v):null;
 if(A&&B&&A.b===B.b&&A.r&&A.r===B.r)return this.roomLevel(call.L1,r,A.r);
 return(this.roomLevel?this.roomLevel(call.L1,r,null):call.L1-20*CinderDMath.log10(r))-this.indoorLoss(call,v);
};
/* What he needs to register it, dB: background, his ears, his arousal, and the margin. */
P.cqbCallThreshold=function(v     ,call     ){
 const C=FP.calls;
 let T=this.soundBackground?(C.byPlace?this.soundBackground(v.x,v.y):this.soundBackground()):55;
 T+=(v.ear&&+v.ear.shift)||0;
 const bpm=this.arousalBpm?this.arousalBpm(v):(v.bpm||0),X=C.exclusion;
 T+=clamp((bpm-X.from)/(X.to-X.from),0,1)*X.dB;
 const listening=call.drill&&v.team===call.team&&v.cqbt&&v.cqbt.team!=null;
 T+=listening?C.margin.drill:C.margin.other;
 return T;
};
/* The share of the words lost under reports at least as loud as the call at his ears, overlapping its air time. */
function maskedShare(sim     ,call     ,v     ,L     ){
 const C=FP.calls,R=sim._cqbReports;if(!R||!R.length)return 0;
 let n=0;
 for(const rep of R){
  if(rep.t<call.t0-.05||rep.t>call.t1)continue;
  const r=Math.max(1,Math.hypot(v.x-rep.x,v.y-rep.y));
  const Lr=rep.L1-20*CinderDMath.log10(r)-sim.indoorLoss(rep,v);
  if(Lr>=L-C.maskBelow)n++;
 }
 return clamp(n*C.impulse/Math.max(.2,call.t1-call.t0),0,1);
}
/* Deliver the calls whose air time has ended: every listener within range, of every side. */
function deliver(sim     ){
 const Q=sim._cqbQ;if(!Q||!Q.length)return;
 const now=sim.time,C=FP.calls;
 let k=0;
 for(;k<Q.length;k++){
  const call=Q[k];if(call.t1>now){continue;}
  call.done=true;
  for(const v of sim.units){
   if(v.id===call.by||!v.alive||v.incapacitated||v.vehicle||v.zombie||v.editorRemoved)continue;
   if(Math.abs(v.x-call.x)>C.range||Math.abs(v.y-call.y)>C.range)continue;
   if(Math.hypot(v.x-call.x,v.y-call.y)>C.range)continue;
   const L=sim.cqbCallLevelAt(call,v);
   if(L<sim.cqbCallThreshold(v,call))continue;
   if(maskedShare(sim,call,v,L)>=C.maskShare)continue;
   call.heard.push(v.id);
   sim.cqbHearCall(v,call,L);
  }
 }
 sim._cqbQ=Q.filter((c     )=>!c.done);
}
/* What hearing it does. A man of the caller's side keeps it (his team's logic reads it: SHORT ROOM, MOVE, GO, the
   handshakes). A man of another side has heard a voice there: it goes into his memory as footsteps do, so he turns
   to it (Stage 2's occupant takes his alertness from it). The player's man hears it on his screen. */
P.cqbHearCall=function(v     ,call     ,L     ){
 const now=this.time,C=FP.calls;
 const T=v.cqbt||(v.cqbt=S.cqbtMake());
 const H=T.heard||(T.heard=[]);
 H.push({w:call.word,text:call.text,by:call.by,team:call.team,t:now,L:Math.round(L)});
 if(H.length>C.ring)H.shift();
 if(v.possessed){const R=this.cqbHeardByPlayer||(this.cqbHeardByPlayer=[]);R.push({t:now,text:call.text,by:call.by});if(R.length>C.playerRing)R.shift();}
 /* A "CLEAR" heard merges the speaker's picture of the room into the hearer's (SEE's coverage.js, §4.4). */
 if(v.team===call.team&&(call.word==='CLEAR'||call.word==='ROOM CLEAR')&&this.coverHeard&&!this.coverHeard.cqbStub){
  const by=this.unitById?this.unitById(call.by):this.units[call.by];if(by)this.coverHeard(v,by,call.word);
 }
 if(v.team!==call.team&&!v.civilian){
  if(v.memory&&v.memory.source==='sight'&&now-v.memory.time<4)return;
  const r=Math.hypot(v.x-call.x,v.y-call.y),err=C.err.base+r*C.err.per,n=idNum(v.id),s=Math.floor(now*2);
  const a=hash(n,call.id,s)*Math.PI*2,e=hash(n,call.id,s+1)*err;
  const W=this.map?this.map.w:1e9,Hh=this.map?this.map.h:1e9;
  v.memory={x:clamp(call.x+CinderDMath.cos(a)*e,1,W-1),y:clamp(call.y+CinderDMath.sin(a)*e,1,Hh-1),time:now,id:null,source:'sound',heard:'voice'};
  v._stim={x:v.memory.x,y:v.memory.y,t:now,kind:'voice'};
 }
};
/* Did he hear this word (or any of these) since `since`? The team's logic asks this; nothing else is shared. */
P.cqbHeard=function(v     ,words     ,since     ){
 const H=v&&v.cqbt&&v.cqbt.heard;if(!H)return null;
 const want=Array.isArray(words)?words:[words];
 for(let i=H.length-1;i>=0;i--){const h=H[i];if(h.t<(since??-Infinity))break;if(want.includes(h.w))return h;}
 return null;
};
/* ---- the player's V (pov-control.js; §5.4, CC23) ----------------------------------------------------------------
   The call the moment needs, said by his man like any other: at the door "GO!" if he is No. 1 and "UP!" if not; in the
   doorway "MOVE!" at a man stopped in front of him; in the room "CLEAR!"; a friend down beside him, "MAN DOWN!". His mates
   answer it if they hear it; so may whoever is in the room. Returns the word said, or null. */
P.cqbPlayerCall=function(u     ){
 if(!part('calls')||!u||!u.cqbt||u.cqbt.team==null)return null;
 const T=this.cqbTeamById?this.cqbTeamById(u.cqbt.team):null;
 const sec=T&&T.sec!=null&&this.sectionAI?this.sectionAI[T.sec]:null,Q=sec&&sec.cqc;
 let w='UP!';
 if(Q&&!Q.done){
  const entry=Q.entry||[],k=entry.indexOf(u.id),C=Q.chain;
  const ahead=k>0?(this.unitById?this.unitById(entry[k-1]):this.units[entry[k-1]]):null;
  if(Q.phase==='stack'||Q.phase==='prep')w=k===0?'GO!':'UP!';
  else if(Q.phase==='entry')w=ahead&&C&&C.stopUntil&&C.stopUntil[ahead.id]>this.time?'MOVE!':k<=0?'GO!':'MOVE!';
  else if(Q.phase==='clear')w='CLEAR!';
 }
 for(const v of this.units)if(v!==u&&v.team===u.team&&v.alive&&v.incapacitated&&Math.abs(v.x-u.x)<6&&Math.abs(v.y-u.y)<6){w='MAN DOWN!';break;}
 return this.cqbCall(u,w,{priority:'flash',player:true})?w:null;
};
if(S.onStepStart)S.onStepStart('cqbCalls',function(         ){if(this._cqbQ&&this._cqbQ.length)deliver(this);});
})();
