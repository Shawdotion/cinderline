/* GENERATED from src/voices-out.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Out loud 7.0.15 — spoken words heard where they are said, shaped by the effort they are said with.

   Nine in ten of the "radio" lines a battle made were men talking face to face, a few metres apart, and every one was
   played dry in the player's ear as if over a handset; the calls that are pure sound (a stack's STACKED and GO, a man's
   CONTACT, TWO O'CLOCK to his section, a held man's HELP) were never heard at all; two men without radios shouting
   across a street were silent, because the net had no link for them; and half the soldiers spoke in a woman's voice.
   Now what a man says out loud is heard from where he is standing, at the level he says it at, through what is between
   him and the ear; and the headset keeps only the radio.

     WHAT IS SAID   Read as the battle says it (read-only wrappers, after it has said it): every call of the drill and
                    of a man's mates (P.cqbCall: its effort, its level, its air time, who registered it), every shout of
                    a section (P.shout: voiced whether or not the net carried it), a held man's call for help
                    (P.meleeShout), and what went over a face-to-face link (P.transmit with no radio in it): an order, a
                    casualty, a man taking command, and a contact report the first time a man reports that enemy.
                    His later reports of the same enemy (every 2-4 s while he sees it, ai-net.js), or of one he has just
                    shouted, his situation reports and his acknowledgements stay in the transcript: they were the command
                    model's messages, never speech. That is the one sound this edition takes away without giving it a
                    voice, and it is counted. One man says one thing at a time: his next line waits until he has done.
     THE HEADSET    refuses at the door (comms-ui.js asks takes(r) before it queues a line): a face-to-face line and a
                    shout are the world's; a drill call that also went on the net (ROOM CLEAR, BUILDING CLEAR, MAN DOWN)
                    is heard in the world when it is audible at the ear, never both; not audible, it is the headset's
                    only if its copy went by radio (one to the mate beside him went face to face: the transcript's).
     EFFORT         The battle's own (cqb-calls.js: shouted under fire or for a flash call, loud indoors or in the
                    drill, raised otherwise; 62, 68, 75, 82 dB at a metre), and the Lombard rise: half a decibel for
                    every decibel of the noise at the speaker over 50 dB (EST), the noise being the reports of the last
                    seconds near him, read from the tap (sound-tap.js onSound). The battle's own report list cannot
                    serve: it fills only while a call is waiting and only for the loudest (cqb-calls.js).
     WHERE          heard() with the voice's own air figure, from his mouth (0.87 of his stature standing, by his
                    posture, from his body when the battle has made it and the standard man's when not), at the time
                    he said it on the tap's clock. He faces somewhere: behind him the voice is 3 dB down and its top,
                    above 1.6 kHz, 12 dB down (EST, after Monson's measures of the singing and speaking voice).
     WALLS          A voice loses through a wall what the battle says a voice loses (sound-level.js: a doorway 6 dB, a
                    partition 33, brick 45, the way that loses least), not what a report's low end loses: the same
                    figure the battle uses to decide who registered it, so a word is never heard plainly and captioned
                    as lost. What comes through a wall is its low end (the mass law), so a stack behind a partition is
                    a murmur and clear in the doorway.
     THE WORDS      shown as they reach the ear (WORDS, beside RADIO): through a man's eyes only those his own ears
                    could make out (the drill's calls are pov-control.js's own caption of what the battle says he
                    registered); from above, the words the camera's ear could make out, and how many of his own (and of
                    the enemy) the battle says registered the call. A word is made out at an SNR that depends on how many
                    words it could have been: a drill word at −6 dB, a number at −3, any other at +2 (EST, after Miller,
                    Heise and Lichten 1951), and lost under a report as loud as it less 6 dB (the battle's own rule).
     THE VOICE      CinderVoicesOut.source: 'live' (the default since Spoken 7.283: each man's own voice made as he
                    speaks, voice-live.js; until it is up, and wherever it fails, the old one speaks), 'old' (the
                    default from 7.0.19: the radio voice as the headset speaks it, the phrase bank's recorded man where
                    it has the words, its formant voice where not, given a rate and a high shelf by effort) or 'lf' (voice-source.js: an LF glottal source shaped by effort, six
                    formants; the player found it sounded worse). Both rendered in the sound worker, the bank read
                    there from its atlases; 64 kept and 6 MB at most; only lines heard at all are rendered.

   Nothing here writes to the battle. Its wrappers hand back what the battle's own methods hand back, and read the man
   and the record they were given; what it asks the battle is where the ground is (heightAt). The rooms and walls are
   read from the plan the battle keeps, never made: a building the battle has not drawn up is one room. Headless none of
   it is loaded (it comes after portraits.js). */
(function(root){
'use strict';
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
const F     ={
 normal:62,                                   // dB at a metre: a normal voice (S.cqbCallLevels)
 lombard:{from:50,per:.5,window:2.5,report:10},// dB: the rise starts over 50 dB at the speaker, half a dB a dB (EST); s
                                              // the noise is summed over; a report's energy, dB under its L1 (a tenth of a second)
 maxE:26,                                     // dB over normal: as loud as a man shouts (88 at a metre, EST)
 mouth:{stand:1.52,crouch:1,prone:.3,std:1.75},// m: his mouth by posture at the standard 1.75 m (0.87 of it standing, EST)
 dir:{broad:3,shelf:12,at:1600},              // dB behind him, all of it and above 1.6 kHz (EST, after Monson)
 air:.004,                                    // dB a metre: the soundscape's voice
 vol:{top:.45,per:.6},                        // the line's volume at 20 dB over normal, and its fall a dB under: a shout
                                              // sits under the reports it is shouted over (a scream plays at 1; EST)
 wall:{per:.5,lp:4000},                       // what a wall's loss is to the ear: half its dB; its low pass (mass law)
 caption:{drill:-6,number:-3,free:2},         // dB SNR a word needs (EST, after Miller, Heise and Lichten 1951)
 mask:{below:6},                              // a report masks a word as loud as it less 6 dB (cqb-calls.js)
 old:{st:.12,shelf:.4},                       // the old voice by effort: semitones and dB of top a dB (EST)
 same:{keep:30,near:15,shout:3},              // s and m: the same contact (mates-word.js keep and near); s: a report
                                              // that soon after his shout of it is the shout's
 talk:{pause:.25,wait:6},                     // s: one man's next line after his last, and the longest it waits for him
 storey:3,                                    // m over the ground: an ear lower is in whatever room it stands in
 keep:64,keepBytes:6e6,                       // lines kept and their bytes (Float32 at 24 kHz: about a minute of speech)
 stale:1.5,rows:4,linger:3,narrow:480,        // px: a caption band narrower shows two rows
 levels:{normal:62,raised:68,loud:75,shouted:82}
};
const VO     =root.CinderVoicesOut={source:'live',on:true,words:true,F,log:null,
 stats:{world:{},transcript:{},net:{},refused:0,decided:0,placed:0,heard:0,notHeard:0,rendered:0,renderMs:0,workerRenders:0,
  stale:0,played:0,byEffort:{},keptBytes:0}};
const warned=new Set();
function warn(what     ,e     ){if(warned.has(what))return;warned.add(what);if(typeof console!=='undefined')console.warn('Cinderline out loud: '+what,e||'');}
const count=(where     ,type     )=>{const o=VO.stats[where];o[type]=(o[type]||0)+1;};
const TAP=()=>root.CinderTap||null;

/* ---- what the battle says ------------------------------------------------------------------------------------------ */
const STATE=new WeakMap();
function stateOf(s     ){let st=STATE.get(s);if(!st)STATE.set(s,st={lines:[],decide:[],seen:new Set(),reports:[],talking:new Map()});return st;}
const VERDICT=new WeakMap();      // a record of the net: 'world', 'transcript', 'net', or 'pending' until its call is placed
const SHOUTING       =[];let CALLREC     =null,SERIAL=0,MELEE=0;
/* A line that could not be made leaves its record to the headset, as it was before this edition: never refused at the
   door and said nowhere. */
const toNet=(r     )=>{if(r&&(!VERDICT.has(r)||VERDICT.get(r)==='pending'))VERDICT.set(r,'net');};
const levels=()=>{const S=root.CinderSim&&CinderSim.Simulation;return S&&S.cqbCallLevels||F.levels;};
/* In a building, by the battle's own boxes (the tap's grid of them): for the effort rule only. */
function inside(s     ,x     ,y     ){
 const T=TAP(),B=T&&T.grid?T.grid.at(x,y,0,0,s):s&&s.buildings||[];
 for(let i=0;i<B.length;i++){const b=B[i];if(!b.ruined&&!b.roofless&&Math.abs(x-b.x)<b.w/2&&Math.abs(y-b.y)<b.d/2)return true;}
 return false;
}
/* The noise at the speaker: the reports of the last seconds near him (the tap's raw record), their energies summed
   over the window. The battle's L1 for a report is its level over a tenth of a second (sound-level.js shortReport), so
   its energy in a second is 10 dB under it; 6 dB a doubling and the air as the battle has them. */
function noiseAt(s     ,x     ,y     ){
 const R=stateOf(s).reports,now=s.time;let e=0;
 for(let i=R.length-1;i>=0;i--){const r=R[i];if(now-r.t>F.lombard.window)break;
  const d=Math.max(1,Math.hypot(r.x-x,r.y-y));e+=Math.pow(10,(r.L1-F.lombard.report-20*Math.log10(d)-.005*d)/10);}
 return e>0?10*Math.log10(e/F.lombard.window):0;
}
function lombard(s     ,x     ,y     ){return Math.max(0,noiseAt(s,x,y)-F.lombard.from)*F.lombard.per;}
VO.lombardAt=lombard;                         // (Spoken 7.279) a man's rise on the net, as here (voice-live.js)
VO.noiseAt=noiseAt;VO.F=F;                    // (Spoken 7.279) the street round him, heard by his mic (radio-chain.js)
/* cqb-calls.js's rule of effort, for a shout the core did not make: under fire, or a flash call, he shouts; indoors or in
   the drill, loud; otherwise raised. */
function effortName(s     ,u     ,priority     ,drill     ){
 const fire=(u.suppression||0)>.3||s.time-(u.nearMissAt??-99)<2;
 return fire||priority==='flash'?'shouted':drill==='CLEAR'||inside(s,u.x,u.y)?'loud':'raised';
}
const voiceOf=(u     )=>u&&u.person&&u.person.id!=null?String(u.person.id):String(u&&u.id);
function line(s     ,u     ,o     ){
 const L=levels(),e0=(o.L1!=null?o.L1:L[o.effort]??L.raised)-F.normal;
 const x=o.x??u.x,y=o.y??u.y,e=clamp(e0+lombard(s,x,y),-6,F.maxE);
 return{id:++SERIAL,sim:s,kind:o.kind,by:u.id,team:u.team,x,y,face:u.facing??u.angle??0,posture:u.posture||'stand',
  stature:u.physique&&u.physique.stature>0?u.physique.stature:F.mouth.std,voice:voiceOf(u),said:o.said,text:sayable(o.said,o.rec),
  effort:o.effort||null,e,lombard:e-e0,t0:o.t0??s.time,t1:o.t1??s.time+.5,call:o.call||null,rec:o.rec||null,drill:!!o.drill,
  flash:!!o.flash,possessed:!!u.possessed,waited:0,at:o.at||null};      // at: the record whose time he says it at, if it has one
}
/* The Foundry's frames (machines.js, 7.0.20) have no voice: what a frame knows goes to every frame over the datalink, and
   nothing in it says anything aloud, so no line of a frame's is spoken in the world or in the headset (counted). */
const frameOf=(s     ,id     )=>{const u=s&&id!=null&&s.unitById?s.unitById(id):null;return!!(u&&u.mech);};
function push(s     ,L     ){
 if(frameOf(s,L.by)){VO.stats.frames=(VO.stats.frames||0)+1;return;}
 const st=stateOf(s);st.lines.push(L);if(L.rec&&VERDICT.get(L.rec)==='pending')st.decide.push(L);
 const b     =VO.stats.byEffort,k=Math.round(L.e);b[k]=(b[k]||0)+1;
 if(st.lines.length>64)st.lines.shift();
}

/* Face to face the procedure goes: the callsigns, THIS IS, OVER and OUT, ALL STATIONS, ACKNOWLEDGE. The transcript keeps
   the battle's words; these are the ones a man says to a man beside him. And a range is said as a man says it: 150 is
   ONE FIFTY, not the net's ONE FIVE ZERO. */
function sayable(text     ,rec     ){
 let t=' '+String(text||'')+' ';
 if(rec){const calls=[rec.fromCall,rec.toCall].filter(Boolean).sort((a,b)=>b.length-a.length);for(const c of calls)t=t.split(c).join(' ');}
 t=t.replace(/\bALL STATIONS\b/g,' ').replace(/\bTHIS IS\b/g,' ').replace(/\b(OVER|OUT|ACKNOWLEDGE)\s*\./g,' ').replace(/\b(OVER|OUT)\s*$/g,' ');
 t=t.replace(/\b\d+\b/g,n=>spoken(+n));
 t=t.replace(/^[\s,.;]+/,'').replace(/(\s*,)+\s*(?=[.,!?]|$)/g,'').replace(/\s+/g,' ').replace(/\s+([,.!?])/g,'$1').trim();
 return t;
}
const ONES=['ZERO','ONE','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT','NINE','TEN','ELEVEN','TWELVE','THIRTEEN','FOURTEEN',
 'FIFTEEN','SIXTEEN','SEVENTEEN','EIGHTEEN','NINETEEN'],TENS=['','','TWENTY','THIRTY','FORTY','FIFTY','SIXTY','SEVENTY','EIGHTY','NINETY'];
function under100(n     ){return n<20?ONES[n]:TENS[Math.floor(n/10)]+(n%10?' '+ONES[n%10]:'');}
/* In hundreds and pairs, as a range is called: 105 ONE O FIVE, 1500 FIFTEEN HUNDRED, 1005 TEN O FIVE, 2000 TWO THOUSAND
   (a contact on the long maps is called at 1100 m and more, so every one of these is said). */
function spoken(n     ){
 if(!(n>=0&&n<10000))return String(n);
 if(n<100)return under100(n);
 const hi=Math.floor(n/100),lo=n%100,pair=lo<10?'O '+ONES[lo]:under100(lo);
 if(n<1000)return ONES[hi]+' '+(lo?pair:'HUNDRED');
 if(lo)return under100(hi)+' '+pair;
 return n%1000===0?under100(n/1000)+' THOUSAND':under100(hi)+' HUNDRED';
}

/* Watched at the battle's outlet (outlet.js; One way 7.247: these were wrappers). What each watcher did before the
   battle's call it does in before(), and what it did after, in after(); the stacks of calls and shouts under way are
   kept here as they were, so a transmission inside a call or a shout is still known for the call's or the shout's. */
const OUT=root.CinderSim&&CinderSim.Simulation.outlet,HAS=(k     )=>root.CinderSim&&typeof CinderSim.Simulation.prototype[k]==='function';
if(OUT){
 /* Put on the air: a drill call's copy waits for its call; a shout's for its shout; real radio is the headset's; a
    face-to-face line is the world's, or the transcript's. */
 if(HAS('transmit'))OUT.watch('transmit',{after(s     ,a     ,r     ,_     ,threw     ){
  if(threw)return;
  try{tookTransmit(s,a[0],r);}catch(e){if(!SHOUTING.length&&!(r&&r.type==='CALL'))toNet(r);warn('a transmission',e);}
 }});
 if(HAS('cqbCall'))OUT.watch('cqbCall',{
  before(){const was     =CALLREC;CALLREC=null;return {was};},
  after(s     ,a     ,c     ,k     ,threw     ){
   try{if(!threw){
    try{if(c)tookCall(s,a[0],c,a[2]||{});}catch(e){toNet(CALLREC);warn('a call',e);}
    if(!c)toNet(CALLREC);}}
   finally{CALLREC=k.was;}
  }});
 if(HAS('shout'))OUT.watch('shout',{
  before(){const me={tried:false,rec:null,call:null};SHOUTING.push(me);return me;},
  after(s     ,a     ,r     ,me     ,threw     ){
   SHOUTING.pop();
   if(threw)return;
   const sec=a[0],u=a[1],text=a[2],priority=a[3];
   try{if(me.tried&&!me.call&&u)tookShout(s,sec,u,text,priority,me.rec);}catch(e){toNet(me.rec);warn('a shout',e);}
  }});
 /* The call for help is said once, from the line made here; with the battle's levels off in an outbreak it also reaches
    the tap as a 'shout' (melee-sound.js), inside the battle's own method, and the claim below lets that one go. */
 /* The wheat 7.30.2 (cry.js): a wounded man's call for help, and a man's MAN DOWN, are said as the battle raised them. */
 if(HAS('cryCall'))OUT.watch('cryCall',{after(s     ,a     ,r     ,_     ,threw     ){
  const u=a[0];if(threw||!u)return;
  try{const L=line(s,u,{kind:'HELP',said:(u.id%3===0?'MEDIC!':u.id%3===1?'HELP ME!':'HIT! I AM HIT!'),effort:'shouted',flash:true});count('world','HELP');push(s,L);}catch(e){warn('a call for help',e);}
 }});
 if(HAS('cryTell'))OUT.watch('cryTell',{after(s     ,a     ,r     ,_     ,threw     ){
  const u=a[0];if(threw||!r||!u)return;
  try{const L     =line(s,u,{kind:'CASUALTY',said:'MAN DOWN!',effort:'shouted',flash:true});
   /* (7.316) off the book, the mate by name ("KOTEL'S HIT!"): his register (chatter.js), the man he saw go down */
   const v=a[1],p=v&&v.person,name=p&&(p.alias||String(p.name||'').trim().split(/\s+/).pop());
   if(name&&typeof s.netRegister==='function'){const reg=s.netRegister(u);
    if(reg.level!=='book')L.chatter={kind:'down',k:'down'+L.id,level:reg.level,name,mild:s.oathReserve?s.oathReserve(u)>.75:false};}
   count('world','CASUALTY');push(s,L);}catch(e){warn('a man down',e);}
 }});
 if(HAS('meleeShout'))OUT.watch('meleeShout',{
  before(){MELEE++;},
  after(s     ,a     ,r     ,_     ,threw     ){
   MELEE--;
   const u=a[0];if(threw||!r||!u)return;
   try{const L=line(s,u,{kind:'HELP',said:'HELP!',effort:'shouted',flash:true});count('world','HELP');push(s,L);}catch(e){warn('a call for help',e);}
  }});
}
function tookTransmit(s     ,spec     ,r     ){
 if(r&&r.type==='CALL'){CALLREC=r;VERDICT.set(r,'pending');return;}
 if(SHOUTING.length){const me     =SHOUTING[SHOUTING.length-1];me.tried=true;me.rec=r;return;}   // the shout's, once its line is made
 if(!r)return;
 if(r.quality!==null){VERDICT.set(r,'net');count('net',r.type);return;}
 const u=spec.from,type=r.type;
 if(type==='SITREP'||type==='ACK'){VERDICT.set(r,'transcript');count('transcript',type);return;}
 if(type==='CONTACT'){
  /* the same contact by the battle's own rule for a call (mates-word.js): the same enemy, or within 15 m of a place he
     reported in the last 30 s; most reports are of a place heard, not a man seen, and the place moves a little each time */
  const m=u.memory,seen=stateOf(s).seen,t=s.time;
  let again=false;
  for(const k of seen){if(k.by!==u.id||t-k.t>F.same.keep)continue;
   if(k.shout&&t-k.t<=F.same.shout||m&&(m.id!=null&&k.id===m.id||Math.hypot(k.x-m.x,k.y-m.y)<F.same.near)){again=true;break;}}
  for(const k of seen)if(t-k.t>F.same.keep)seen.delete(k);
  if(m)seen.add({by:u.id,t,x:m.x,y:m.y,id:m.id});
  if(again){VERDICT.set(r,'transcript');count('transcript','CONTACT again');return;}
 }
 const flash=r.priority==='flash';
 const L=line(s,u,{kind:type,said:r.text,rec:r,at:r,effort:flash?'shouted':type==='CONTACT'?'raised':effortName(s,u,r.priority,null),
  t0:r.time,t1:r.time+(r.seconds||1),flash:flash&&/MAN DOWN/.test(r.text)});
 VERDICT.set(r,'world');count('world',type);push(s,L);
}
function tookCall(s     ,u     ,c     ,opts     ){
 if(SHOUTING.length)SHOUTING[SHOUTING.length-1].call=c;
 const mates=String(c.word||'').startsWith('MATES:');
 const L     =line(s,u,{kind:mates?'MATES':'CALL',said:c.text,L1:c.L1,effort:c.effort,x:c.x,y:c.y,t0:c.t0,t1:c.t1,call:c,rec:CALLREC,
  drill:!!c.drill&&!mates,flash:c.word==='GRENADE'||c.word==='MAN DOWN'});
 /* (2 Dec) an outburst (oaths.js) is said in his own tongue; any other call to a mate not looking his way starts with
    the mate's name */
 L.oath=c.oath||null;
 /* (7.316) men's own talk (chatter.js), said in his tongue; only what he says to one man starts with that man's name */
 L.chatter=c.chatter||null;
 if(!L.oath&&!L.drill&&!L.flash&&(!L.chatter||TO_ONE.has(L.chatter.kind)))L.hey=heyOf(s,u,c.text);
 count('world',mates?'MATES':'CALL');
 push(s,L);
 CALLREC=null;
}
const TO_ONE=new Set(['gripe','gripeAnswer','closeAnswer','shush']);
/* (2 Dec) the mate he calls by name first (oaths.js heyFor: the nearest of his section's, not looking his way and
   not firing), and not the same mate again while he has his eye (20 s) */
const HEYS=new Map();
function heyOf(s     ,u     ,text     ){
 if(!s||typeof s.heyFor!=='function'||!u)return null;
 let h     =null;try{h=s.heyFor(u,text);}catch(e){return null;}
 if(!h)return null;
 const was=HEYS.get(u.id);if(was&&was.id===h.id&&s.time-was.t<20)return null;
 HEYS.set(u.id,{id:h.id,t:s.time});if(HEYS.size>256)HEYS.delete(HEYS.keys().next().value);
 return h;
}
function tookShout(s     ,sec     ,u     ,text     ,priority     ,rec     ){
 const L     =line(s,u,{kind:'SHOUT',said:text,at:rec,effort:effortName(s,u,priority,sec&&sec.drill),t0:rec?rec.time:s.time,
  t1:(rec?rec.time:s.time)+(rec&&rec.seconds||1),flash:/MAN DOWN|GRENADE/.test(text)});
 if(!(sec&&sec.drill)&&!L.flash)L.hey=heyOf(s,u,text);
 if(rec)VERDICT.set(rec,'world');
 count('world',rec?'SHOUT':'SHOUT, not carried');            // no link, or the net too busy: he shouted all the same
 /* a contact shouted (ai-section.js contactCall: which way, how far, what) is his report of it, to the mates who heard
    it: his face-to-face report of it a moment after is the transcript's, as a second report of the same enemy is (the
    review heard both from one man, 80 ms apart) */
 if(/^CONTACT\b/.test(String(text||''))){const m=u.memory;stateOf(s).seen.add({by:u.id,t:s.time,x:m?m.x:NaN,y:m?m.y:NaN,id:m?m.id:null,shout:true});}
 push(s,L);
}
/* Asked by the headset (comms-ui.js) before it queues a line: is it this edition's, to be heard in the world (or kept as
   transcript)? A face-to-face line always; a shout always; a drill call's copy when the call was audible here, or when
   the copy went face to face. */
VO.takes=function(r     ){
 if(!VO.on||!r)return false;
 /* a frame's traffic on the net is data on the datalink, not words: the headset has nothing to say for it. (7.316) The
    datalink's own record is the headset's, heard as the modem's burst it is (radio-voice.ts renderBurst). */
 if(!r.datalink&&frameOf(typeof sim!=='undefined'?sim:null,r.from)){VO.stats.frames=(VO.stats.frames||0)+1;return true;}
 const v=VERDICT.get(r);
 if(v==='world'||v==='transcript'||v==='pending'){VO.stats.refused++;return true;}
 if(v==='net')return false;
 if(r.quality===null||r.type==='SHOUT'){VO.stats.refused++;return true;}
 return false;
};
/* Where a record went, for the gallery and the tests: 'world', 'transcript', 'net', 'pending', or undefined. */
VO.verdict=(r     )=>r?VERDICT.get(r):undefined;

/* ---- the tap: the noise at the speaker, and each step's lines -------------------------------------------------------- */
const SHOTS     ={rifle:1,mg:1,cannon:1,rocket:1,blast:1};
function reportL1(type     ,p     ){
 const S=root.CinderSim&&CinderSim.Simulation,M=S&&S.soundLevelModel;if(!M)return 0;
 if(type==='rifle'||type==='mg'){const k=p&&p.soundKey,pk=k&&M.peaks[k]!=null?M.peaks[k]:M.peakByType[type]||157;return pk-M.shortReport-(p&&p.suppressed?M.suppressor:0);}
 if(type==='blast')return M.levels.blast+10*Math.log10(clamp(p&&p.size||1,.2,8));
 return M.levels[type]||0;
}
function attachTap(){
 const T=TAP();if(!T||T.__outloud)return;T.__outloud=true;
 T.onSound((type     ,p     ,raw     ,t     ,s     )=>{
  if(!SHOTS[type]||!s||!p)return;
  const R=stateOf(s).reports;R.push({t:s.time,x:p.x,y:p.y,L1:reportL1(type,p)});
  while(R.length&&s.time-R[0].t>F.lombard.window)R.shift();
 });
 T.afterStep((s     )=>{const st=STATE.get(s);if(!st||!st.lines.length&&!st.decide.length)return;stepLines(s,st);});
 T.onFrame(()=>{try{frameWords();}catch(e){warn('the words',e);}});
 /* Speech in the world is this edition's (the owner table of the sound plan): the tap's stand-in shout, a man calling
    for help when the battle's levels are off, is said by the man. */
 T.claim('shout','outloud',(type     ,p     ,raw     ,s     )=>{
  if(!s||!p||MELEE)return;                     // inside the battle's meleeShout: its wrapper says it, once
  if(raw&&raw.mech)return;                      // a frame held calls for nobody
  const u=raw&&raw.alive!==undefined?raw:{id:-1,x:p.x,y:p.y,team:-1};
  voice(line(s,u,{kind:'HELP',said:'HELP!',effort:'shouted',x:p.x,y:p.y,flash:true}),true);
 });
 /* A voice's loss through what is between: the battle's speech-band figures, chained in front of any other. */
 const prev=T.loss;
 T.loss=function(pl     ,cls     ,d     ){if(cls==='voice'&&CUR)return speechLoss(CUR,pl);return prev?prev.call(this,pl,cls,d):d;};
}
/* A record as the battle's log has it now. Of a battle fought on a thread of its own, what a call gave back came here as a copy
   (ghost-relay.ts), and only the log's own hears of a new time. */
function asLogged(s     ,r     ){const G=s.radioLog;if(G)for(let i=G.length-1;i>=0;i--)if(G[i]&&G[i].id===r.id)return G[i];return r;}
function stepLines(s     ,st     ){
 /* a drill call that also went on the net is decided at once, where the ear is now, so the headset's question has its
    answer before it is asked: heard here, the world's; not heard, the net's only if it went by radio. A copy that went
    face to face (the nearest mate, a voice link) was never radio, so it is the transcript's, and the WORDS row's. */
 while(st.decide.length){const L=st.decide.shift();if(VERDICT.get(L.rec)==='pending'){const pl=placeLine(L),v=pl?'world':L.rec.quality===null?'transcript':'net';
  VERDICT.set(L.rec,v);VO.stats.decided++;if(!pl&&L.kind==='CALL')count(v,'CALL, not heard here');}}
 /* a line is voiced in the step its time comes; one long past (said while the tap was off: the gallery microphone's
    silent prelude) is let go, not said all at once with the others */
 for(let i=0;i<st.lines.length;){
  const L=st.lines[i];
  /* (Press to talk 7.415) brought forward in the battle, his words on the set broken off (comms.ts voiceForward): said then */
  if(L.at&&L.t0>s.time){const at=asLogged(s,L.at).time;if(at<L.t0-L.waited-.02){const d=L.t0-L.waited-at;L.t0-=d;L.t1-=d;}}
  if(L.t0>s.time+.02){i++;continue;}
  /* one man says one thing at a time: a line from a man still saying his last waits until he has done (a flash word,
     GRENADE or MAN DOWN, does not wait), and one that would wait longer than F.talk.wait is the transcript's. The review
     heard one man's shouted contact and his grid read-out of it start 80 ms apart. */
  const busy=talking(s)?st.talking.get(L.by):null;
  if(busy&&busy.until>L.t0+.02&&!L.flash){
   const d=busy.until+F.talk.pause-L.t0;
   if(L.waited+d<=F.talk.wait){L.t0+=d;L.t1+=d;L.waited+=d;i++;continue;}
   st.lines.splice(i,1);count('transcript',L.kind+', he was still talking');continue;
  }
  st.lines.splice(i,1);
  if(s.time-L.t0>F.stale){VO.stats.stale++;continue;}
  if(talking(s))st.talking.set(L.by,{until:L.t0+lenOf(L)});
  voice(L,false);
 }
}
/* Whether this battle's lines are said where an ear can hear them (voice() below): only then is what a man is saying
   kept, so a battle nobody hears costs nothing. */
const talking=(s     )=>VO.on&&typeof sim!=='undefined'&&s===sim&&live();
/* How long a line takes him as it is heard, in the battle's time at the rate it is shown (at double speed his five seconds
   of words are ten of the battle's): the voice's own plan of it, kept for its words; else a letter's worth of time each. */
function lenOf(L     ){
 let sec=0;const VS=root.CinderVoiceSource;
 if(sourceNow()==='lf'&&VS){try{L.planned=VS.plan(L.text,{effort:L.e,id:L.voice});sec=L.planned.seconds;}catch(e){}}
 if(!(sec>0))sec=.07*String(L.text||'').length;
 const T=TAP(),O=T&&T.offline,K=T&&T.clock,r=O?O.speed:K&&K.ok&&K.r>0?K.r:1;
 return sec*r;
}

/* ---- where it is heard ---------------------------------------------------------------------------------------------- */
let CUR     =null;
const player=()=>typeof audio!=='undefined'&&audio&&audio.player?audio.player:null;
const live=()=>typeof audioOn!=='undefined'&&!!audioOn;
function mouthZ(L     ,s     ){
 const g=s&&s.heightAt?s.heightAt(L.x,L.y)||0:0,k=L.stature/F.mouth.std;
 return g+(F.mouth[L.posture]||F.mouth.stand)*k;
}
/* heard() with the line in hand, so the loss hook knows whose voice it is. Null when it is not heard at all. */
function placeLine(L     ){
 const s=L.sim,SS=root.CinderSoundscape;
 if(!SS||!SS.heard||!SS.listener||typeof sim==='undefined'||s!==sim)return null;
 const E=SS.listener(),z=mouthZ(L,s);
 const dx=E.x-L.x,dy=E.y-L.y,dz=E.z-z,d=Math.hypot(dx,dy,dz)||1;
 L.back=(1-(Math.cos(L.face)*dx+Math.sin(L.face)*dy)/d)/2;          // 0 he faces the ear, 1 his back is to it
 CUR=L;let pl=null;
 try{pl=SS.heard({x:L.x,y:L.y},F.normal+L.e-F.dir.broad*L.back,F.air,z,'voice');}finally{CUR=null;}
 return pl;
}
/* The battle's own figures for a voice between rooms (sound-level.js P.indoorLoss and its helpers), read and never made:
   the plan a building carries, or the one the battle has drawn up for it; a building with none is one room. From
   outside, a voice indoors comes out the way that loses least: its doors and windows, or the shell. */
function speechLoss(L     ,pl     ){
 const s=L.sim,E=pl.listener||{},a={x:L.x,y:L.y},A=placeOf(s,a);
 /* The ear is in a room when the camera's close view puts it there (inside), and wherever it stands when it is a man's
    own (through his eyes) or within a storey of the ground: then a mate beside him is heard in the room, not from the
    street. The high camera over a house hears it from outside (placeOf reads no height, so it is not asked). */
 const e={x:E.x,y:E.y},low=E.inside||root.CinderGL&&CinderGL.pov&&CinderGL.pov.on||E.ground!=null&&E.z-E.ground<F.storey;
 const B=low?placeOf(s,e):null;
 let wall=0;
 if(E.inside||B)wall=indoorLoss(s,A,B,a,e);
 else if(A)wall=Math.min(A.plan?openingLoss(A.plan,A.r?A.r.id:-1,-1):Infinity,wallsOf(s,A.b).ext);
 if(!Number.isFinite(wall))wall=0;
 pl.voiceWall=wall;
 return wall+(pl.occluded?14:0);
}
const IND=()=>{const S=root.CinderSim&&CinderSim.Simulation,M=S&&S.soundLevelModel;return M&&M.indoor||{doorway:6,window:10,tl:{},fallbackTL:40,sample:.25};};
function planOf(s     ,b     ){if(b.rooms&&b.doors)return b;const p=b._plan;return p&&p.v===s.gridVersion?p:null;}
function placeOf(s     ,p     ){
 const T=TAP(),B=T&&T.grid?T.grid.near(p.x,p.y,1,0,s):s.buildings||[];
 let b=null;for(let i=0;i<B.length;i++){const q=B[i];if(Math.abs(p.x-q.x)<q.w/2+.3&&Math.abs(p.y-q.y)<q.d/2+.3){b=q;break;}}
 if(!b)return null;
 const plan=planOf(s,b);if(!plan)return{b,plan:null,r:null};
 let r=null;
 for(const q of plan.rooms)if(p.x>q.x0-.3&&p.x<q.x1+.3&&p.y>q.y0-.3&&p.y<q.y1+.3){
  if(!r)r=q;else{const c=(z     )=>Math.min(p.x-z.x0,z.x1-p.x,p.y-z.y0,z.y1-p.y);if(c(q)>c(r))r=q;}
 }
 return{b,plan,r};
}
const WALLS=new WeakMap(),OPEN=new WeakMap();
function wallsOf(s     ,b     ){
 let W=WALLS.get(b);if(W&&W.v===s.gridVersion)return W;
 const I=IND(),n     ={int:{},ext:{}};
 for(const o of s.objects||[]){
  if(o.building!==b.id||o.furniture||!(o.hp>0)||!o.material)continue;
  const edge=Math.abs(Math.abs(o.x-b.x)-b.w/2)<.6||Math.abs(Math.abs(o.y-b.y)-b.d/2)<.6,k=edge?'ext':'int';
  n[k][o.material]=(n[k][o.material]||0)+Math.max(o.w,o.d);
 }
 const top=(c     )=>{let m=null,v=0;for(const k in c)if(c[k]>v){v=c[k];m=k;}return m;};
 const tl=(m     )=>m&&I.tl[m]!=null?I.tl[m]:I.fallbackTL;
 W={v:s.gridVersion,int:tl(top(n.int)||top(n.ext)),ext:tl(top(n.ext)||top(n.int))};
 WALLS.set(b,W);return W;
}
function openingLoss(plan     ,from     ,to     ){
 let M=OPEN.get(plan);if(!M)OPEN.set(plan,M=new Map());
 const key=from+'>'+to;if(M.has(key))return M.get(key);
 const I=IND(),best=new Map([[from,0]]),open=[[0,from]];
 while(open.length){
  let k=0;for(let i=1;i<open.length;i++)if(open[i][0]<open[k][0])k=i;
  const [Ls,r]=open.splice(k,1)[0];if(r===to)break;if(Ls>(best.get(r)??Infinity))continue;
  const step=(o     ,loss     )=>{const n=Ls+loss;if(n<(best.get(o)??Infinity)){best.set(o,n);open.push([n,o]);}};
  for(const d of plan.doors||[]){if(!d.rooms||!d.rooms.includes(r))continue;step(d.rooms[0]===r?d.rooms[1]:d.rooms[0],I.doorway);}
  if(r>=0){for(const w of plan.windows||[])if(w.room===r)step(-1,I.window);}else for(const w of plan.windows||[])step(w.room,I.window);
 }
 const out=best.get(to)??Infinity;M.set(key,out);return out;
}
function wallLoss(s     ,A     ,B     ,a     ,b     ){
 const I=IND(),n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/I.sample));
 let loss=0,cb=A?A.b:null,cr=A&&A.r?A.r.id:-1;const blds=[A&&A.b,B&&B.b];
 for(let k=1;k<=n;k++){
  const p={x:a.x+(b.x-a.x)*k/n,y:a.y+(b.y-a.y)*k/n};let here=-1,hb=null;
  for(const bb of blds){if(!bb||hb)continue;if(Math.abs(p.x-bb.x)<bb.w/2&&Math.abs(p.y-bb.y)<bb.d/2){hb=bb;const plan=planOf(s,bb);
   if(plan)for(const q of plan.rooms)if(p.x>q.x0&&p.x<q.x1&&p.y>q.y0&&p.y<q.y1){here=q.id;break;}}}
  if(hb===cb){if(!hb||here<0||here===cr)continue;if(cr>=0)loss+=wallsOf(s,hb).int;cr=here;continue;}
  if(cb)loss+=wallsOf(s,cb).ext;if(hb)loss+=wallsOf(s,hb).ext;cb=hb;cr=here;
 }
 return loss;
}
function indoorLoss(s     ,A     ,B     ,a     ,b     ){
 const S=root.CinderSim&&CinderSim.Simulation;if(!(S&&S.cqb2Part&&S.cqb2Part('cqbFlowModel','calls')))return 0;
 if(!A&&!B)return 0;
 if(A&&B&&A.b===B.b&&A.r&&B.r&&A.r===B.r)return 0;
 const ra=A&&A.r?A.r.id:-1,rb=B&&B.r?B.r.id:-1;let open;
 if(A&&B&&A.b===B.b)open=A.plan?openingLoss(A.plan,ra,rb):Infinity;
 else open=(A?A.plan?openingLoss(A.plan,ra,-1):Infinity:0)+(B?B.plan?openingLoss(B.plan,-1,rb):Infinity:0);
 return Math.min(open,wallLoss(s,A,B,a,b));
}
VO.speechLoss=speechLoss;VO.placeOf=placeOf;VO.sayable=sayable;VO.spoken=spoken;

/* ---- the voice: rendered, kept, played ----------------------------------------------------------------------------- */
/* The lines rendered, the least lately said given up first: F.keep of them and F.keepBytes in all. By count alone, 63
   lines of a heavy fight (most a grid read-out of five seconds, hardly any said twice) held 25.7 MB, the most of any
   sound cache (7.0.18's integration review; the strikes keep 2.5 and 4.5 MB, the cracks 1.2). */
const KEPT=new Map(),WANT=new Map();let keptBytes=0;
const bytesOf=(v     )=>v&&v.data?v.data.byteLength||v.data.length*4||0:0;
function keep(key     ,v     ){
 const was=KEPT.get(key);if(was){KEPT.delete(key);keptBytes-=bytesOf(was);}
 KEPT.set(key,v);keptBytes+=bytesOf(v);
 while(KEPT.size>F.keep||KEPT.size>1&&keptBytes>F.keepBytes){const k=KEPT.keys().next().value;keptBytes-=bytesOf(KEPT.get(k));KEPT.delete(k);}
 VO.stats.keptBytes=keptBytes;
}
/* (Spoken 7.279) 'live', the default: the live voice (voice-live.js) once it is ready, the old one until then */
function sourceNow(){if(VO.source==='live'){const LV=root.CinderVoiceLive;return LV&&LV.ready?'live':'old';}return VO.source==='lf'?'lf':'old';}
const clock=()=>typeof performance!=='undefined'?performance.now():Date.now();
const OLD_SR=16000;                           // Hz: the old voice's, as the headset renders it (radio-voice.js)
/* Where the page's own copy of the bank is wanted (no worker, or the gallery's microphone in sync mode), it is loaded
   the first time, whether or not the radio is on: with the radio off it never was, and every word was the formant
   voice's. */
function bankOnPage(ctx     ){const B=root.CinderVoiceBank;if(B&&!B.ready&&!B.promise&&B.load&&ctx)B.load(ctx);}
/* The bank's atlases from the page's own address: the worker is made from a blob, which has none of its own. */
function bankBase(){try{return new URL('assets/radio/',document.baseURI).href;}catch(e){return null;}}
/* Rendered here only where there is no worker, or in the microphone's sync mode. A take is chosen by the line, three to
   a man's words (at an effort, for the new voice: the old one's effort is its rate and shelf, given as it plays). */
function renderNow(L     ,src     ,ctx     ){
 const t0=clock();let data,sr,times     =null;
 if(src==='old'){const V=root.CinderRadioVoice;if(!V)return null;bankOnPage(ctx);sr=OLD_SR;times=[];data=V.renderSpeech(L.text,{id:L.voice,sampleRate:sr,seed:L.take,times});}
 else{const VS=root.CinderVoiceSource;if(!VS)return null;sr=VS.SR;data=VS.render(L.text,{effort:L.e,id:L.voice,seed:L.take,sampleRate:sr});}
 const ms=clock()-t0;VO.stats.rendered++;VO.stats.renderMs+=ms;VO.stats.renderMax=Math.max(VO.stats.renderMax||0,ms);
 return{data,sr,ms,words:times&&times.length?wordsFrom(L,times):L.words};
}
/* The old voice's words from the times the bank gave its tokens (a word of the line is one or more of them: O'CLOCK
   is OCLOCK, ANTI-TANK two); null if they do not line up, and the letters' shares are used. */
function wordsFrom(L     ,times     ){
 const B=root.CinderVoiceBank,T=Array.isArray(times)?times:[];
 if(!Array.isArray(times))for(let i=0;i+1<times.length;i+=2)T.push({t0:times[i],t1:times[i+1]});
 if(!B||!B.tokens||!T.length)return null;
 const W=L.text.split(/\s+/).filter(Boolean),out=[];let k=0;
 for(const w of W){const n=B.tokens(w).filter((t     )=>!/^[.,!?;:]$/.test(t)).length;if(!n)continue;
  if(k+n>T.length)return null;out.push({text:w,t0:T[k].t0,t1:T[k+n-1].t1});k+=n;}
 return k===T.length?out:null;
}
function wordsOf(L     ,src     ,len     ){
 const VS=root.CinderVoiceSource;
 if(src==='lf'&&VS){try{return(L.planned||VS.plan(L.text,{effort:L.e,id:L.voice})).words;}catch(e){}}
 /* the old voice's words, by their share of the letters */
 const W=L.text.split(/\s+/).filter(Boolean),n=W.reduce((a     ,w     )=>a+w.length+1,0)||1;let at=0;
 return W.map((w     )=>{const t0=at/n*len;at+=w.length+1;return{text:w,t0,t1:at/n*len};});
}
function voice(L     ,now0     ){
 const s=L.sim;
 if(!VO.on||typeof sim==='undefined'||s!==sim||!live())return;
 const pl0=player();if(!pl0)return;
 const pl=placeLine(L);VO.stats.placed++;
 if(!pl){VO.stats.notHeard++;caption(L,null,s);return;}
 VO.stats.heard++;
 let src=sourceNow();L.take=L.id%3;L.src=src;
 /* the old voice's samples do not depend on his effort (it is given as it plays), so one render serves them all */
 const key=src+'|'+L.voice+'|'+(src==='old'?'':Math.round(L.e))+'|'+L.take+'|'+L.text+(L.oath?'|oath '+L.oath.k:'')+(L.chatter?'|chat '+L.chatter.k:'')+(L.hey?'|hey '+L.hey.id:'');
 const go=(r     )=>{
  if(!r||!r.data||!r.data.length)return;
  /* a line the worker was slow with, by the battle's clock: one said a second and a half ago is not started now */
  if(L.sim.time-L.t0>F.stale){VO.stats.stale++;return;}
  const ctx=pl0.ctx,now=ctx.currentTime,want=whenOf(L.t0,now);
  if(!r.words)r.words=wordsOf(L,src,r.data.length/r.sr);
  play(L,pl,r,Math.max(want,now+.005),pl0,src);
 };
 const have=KEPT.get(key);
 if(have){keep(key,have);return go(have);}
 /* (Spoken 7.279) the live voice: his own, in his moment, said in its worker; the old voice if it cannot */
 if(src==='live'){
  const LV=root.CinderVoiceLive,u=s.unitById?s.unitById(L.by):null,who=LV.who(s,u,L.voice),m=LV.momentOf(s,u,{effort:L.e});
  const sd=L.oath&&LV.oaths?LV.oaths(L.oath,who):L.chatter&&LV.chatter&&LV.chatter(L.chatter,who,s)||(LV.said?LV.said(L.text,who,0,false,true):{text:L.text,voice:who});   // (7.322) out loud
  if(L.hey&&LV.hey&&src==='live')sd.text=LV.hey(L.hey,who)+' '+sd.text;
  /* (In the hull 7.286) made by when it is still wanted (go, below: F.stale of the battle's time after he said it), on
     the wall clock at the battle's pace, or dropped unmade */
  const T=TAP(),O=T&&T.offline,K=T&&T.clock,pace=O?O.speed:K&&K.ok?K.r:1,by=Date.now()+1000*Math.max(0,F.stale-(s.time-L.t0))/(pace>0?pace:1);
  LV.render(sd.text,sd.voice,m,{seed:L.take,rank:L.flash?'flash':'shout',by}).then((out     )=>{
   const r={data:out.data,sr:out.sr,words:out.words,ms:out.ms};keep(key,r);go(r);
  },()=>{const r=renderNow(L,'old',pl0.ctx);if(r){src=L.src='old';go(r);}});
  return;
 }
 const SW=root.CinderSoundWorker;
 if(!SW||SW.sync||SW.failed||!SW.start||!SW.start()){const r=renderNow(L,src,pl0.ctx);if(r){keep(key,r);go(r);}return;}
 let job=WANT.get(key);
 if(!job){
  const old=src==='old',sr=old?OLD_SR:root.CinderVoiceSource?CinderVoiceSource.SR:24000;
  job=SW.request({kind:'speech',source:src,text:L.text,bank:old?bankBase():undefined,opt:old?{id:L.voice,seed:L.take,sampleRate:sr}:{effort:L.e,id:L.voice,seed:L.take,sampleRate:sr}})
   .then((out     )=>{WANT.delete(key);VO.stats.workerRenders++;const r={data:out[0],sr,words:old?wordsFrom(L,out[1]||[]):undefined};keep(key,r);return r;},
    (e     )=>{WANT.delete(key);return renderNow(L,src,pl0.ctx);});WANT.set(key,job);}
 job.then(go,()=>{});
}
/* The tap's clock read without moving it: the battle time a line was said at, as audio time. */
function whenOf(t     ,now     ){
 const T=TAP();if(!T)return now;
 const O=T.offline;if(O)return Math.max(now,(t-O.t0)/O.speed+O.lead);
 const K=T.clock;if(!K||!K.ok)return now;
 return clamp(K.A+(t-K.T)/K.r,now,now+1);
}
VO.whenOf=whenOf;
const volOf=(e     )=>clamp(F.vol.top*Math.pow(10,-F.vol.per*(20-e)/20),.05,1.2);
function play(L     ,pl     ,r     ,at     ,pl0     ,src     ){
 const ctx=pl0.ctx,b=ctx.createBuffer(1,r.data.length,r.sr);b.copyToChannel(r.data,0);
 shapers(pl0);
 const wall=pl.voiceWall||0,old=src==='old';
 const opt={distance:pl.distance,pan:pl.pan,occluded:pl.occluded,muffled:false,indoor:pl.indoor,env:pl.env,env2:pl.env2,wet2:pl.wet2,night:pl.night,
  db:pl.db,dx:pl.dx,dy:pl.dy,listener:pl.listener,when:at,cat:'speech',sub:L.kind==='CONTACT'?'report':undefined,flash:L.flash,
  volume:volOf(L.e)*pl.audible*(wall>0?Math.pow(10,-F.wall.per*wall/20):1),
  rate:old?Math.pow(2,F.old.st*Math.max(0,L.e)/12):1,
  voiceShape:{shelf:-F.dir.shelf*(L.back||0)+(old?F.old.shelf*Math.max(0,L.e):0),lp:wall>0?clamp(F.wall.lp*Math.pow(10,-wall/40),250,20000):0}};
 /* (Cut off 7.347) he can no longer say it: hushed since he began (sound-tap.js hushOf). A line rendered late is not begun
    after that moment has reached the ear; one begun before stops there, now or when it comes (voiceOf: hushVoices). */
 const T=TAP(),h=T&&T.hushOf?T.hushOf(L.by,L.t0):null;
 if(h&&h.T+(pl.distance||0)/343<=at+.02){VO.stats.hushed=(VO.stats.hushed||0)+1;return;}
 const node=pl0.play(b,opt,'speech');
 if(!node)return;
 if(h&&typeof node.hush==='function')node.hush(h.T+(node.delay||0),h.f,h.sag);
 else if(T&&T.voiceOf)T.voiceOf(L.by,node,'line');
 VO.stats.played++;
 const dur=b.duration/(opt.rate||1);
 if(VO.log)VO.log.push({t0:L.t0,at,dur,by:L.by,text:L.text,said:L.said,kind:L.kind,src,e:+L.e.toFixed(1),db:+pl.db.toFixed(1),audible:+pl.audible.toFixed(3),wall,
  distance:+pl.distance.toFixed(1),back:+(L.back||0).toFixed(2),ms:r.ms!=null?+r.ms.toFixed(2):null});
 caption(L,pl,L.sim,atRate(r.words,opt.rate),(r.data.length/r.sr)/(opt.rate||1));
}
/* The old voice is played faster by his effort (a fifth faster at the top of a shout), so its words come sooner by as
   much: the caption's times are the render's over the rate, or every word of a shout is made out or lost late. */
function atRate(W     ,rate     ){return!W||!(rate>0)||rate===1?W:W.map((w     )=>({text:w.text,t0:w.t0/rate,t1:w.t1/rate}));}
VO.atRate=atRate;VO.wordsFrom=wordsFrom;
/* Two shapers on each player (gunaudio.js play: each takes the chain and hands back its last node): the voice's top, by
   where he faces and, for the old voice, by his effort; and what a wall lets through. Nothing for any other sound. */
function shapers(pl0     ){
 if(pl0.__outloud)return;pl0.__outloud=true;
 if(!pl0.shapers)pl0.shapers=[];
 pl0.shapers.push((ctx     ,opt     ,prop     ,tail     )=>{const v=opt.voiceShape;if(!v||!v.shelf)return null;
  const f=ctx.createBiquadFilter();f.type='highshelf';f.frequency.value=F.dir.at;f.gain.value=v.shelf;tail.connect(f);return f;});
 pl0.shapers.push((ctx     ,opt     ,prop     ,tail     )=>{const v=opt.voiceShape;if(!v||!v.lp)return null;
  const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=v.lp;f.Q.value=.6;tail.connect(f);return f;});
}

/* ---- the words, as the ear made them out ------------------------------------------------------------------------------ */
const DRILL=()=>{const S=root.CinderSim&&CinderSim.Simulation;return new Set((S&&S.cqbCallWords||[]).join(' ').split(/\s+/));};
const NUMBER=/^(ZERO|ONE|TWO|THREE|FOUR|FIVE|SIX|SEVEN|EIGHT|NINE|NINER|TEN|ELEVEN|TWELVE|[A-Z]+TEEN|TWENTY|THIRTY|FORTY|FIFTY|SIXTY|SEVENTY|EIGHTY|NINETY|HUNDRED|THOUSAND|O|\d+)$/;
/* What kind of word it is, for how much of it the ear needs: the drill's own words, a number, or any word at all. */
VO.kindOf=function(word     ,L     ){
 const w=String(word).toUpperCase().replace(/[^A-Z0-9']/g,'');
 if(NUMBER.test(w))return'number';
 if(L&&L.drill)return'drill';
 return DRILL().has(w)?'drill':'free';
};
/* Made out, at this SNR (dB), for a word of this kind. */
VO.madeOut=(snr     ,kind     )=>snr>=(F.caption[kind]!=null?F.caption[kind]:F.caption.free);
const ROWS       =[];let panel     =null,wordsButton     =null,drawn='';
function caption(L     ,pl     ,s     ,words      ,len      ){
 if(!VO.words||typeof document==='undefined'||!document.body||typeof document.createElement!=='function')return;
 const pov=!!(root.CinderGL&&CinderGL.pov&&CinderGL.pov.on);
 /* through his eyes, a drill call is pov-control.js's to caption: what the battle says his ears registered */
 if(pov&&(L.kind==='CALL'||L.kind==='MATES'))return;
 const call=L.call;
 /* a call the camera did not hear is shown only from above, and only once the battle says somebody registered it */
 if(!pl&&(pov||!call))return;
 const W=(words&&words.length?words:wordsOf(L,'old',len||1)).map((w     )=>({text:w.text,t0:L.t0+w.t0,t1:L.t0+w.t1,kind:VO.kindOf(w.text,L),state:0}));
 ROWS.push({L,pl,W,pov,call,until:L.t0+(len||1)+F.linger,dist:pl?pl.distance:null});
 while(ROWS.length>F.rows)ROWS.shift();
}
/* Each frame: a word is made out or lost once its time has passed, against the floor at the ear and the reports that
   reached the ear while it was said. */
function frameWords(){
 if(!ROWS.length&&!panel)return;
 const s=typeof sim!=='undefined'?sim:null;if(!s)return;
 const TW=root.CinderTween,t=TW&&TW.valid?TW.time:s.time;
 /* (Cut off 7.347) what he did not get to say is not shown: the words after he was hushed go (sound-tap.js hushOf), and
    the one he was in the middle of ends where he stopped */
 const T=TAP();
 if(T&&T.hushOf)for(const R of ROWS)if(R.cut==null){const h=T.hushOf(R.L.by,R.L.t0);if(!h)continue;R.cut=h.t;
  R.W=R.W.filter((w     )=>w.t0<h.t);const w=R.W[R.W.length-1];if(w&&w.t1>h.t){w.t1=h.t;w.text=w.text.replace(/[.,!?]+$/,'')+'—';}}
 for(let i=ROWS.length-1;i>=0;i--){const R     =ROWS[i];if(R.L.sim!==s||t>R.until||R.cut!=null&&!R.W.length)ROWS.splice(i,1);}
 for(const R of ROWS)for(const w of R.W){
  if(w.state||t<w.t1)continue;
  if(!R.pl){w.state=-1;continue;}
  const snr=R.pl.db-R.pl.floor,masked=maskedAt(s,R.pl,w);
  w.state=!masked&&VO.madeOut(snr,w.kind)?1:-1;
 }
 draw(t);
}
function maskedAt(s     ,pl     ,w     ){
 const R=stateOf(s).reports,E=pl.listener;if(!E)return false;
 for(let i=R.length-1;i>=0;i--){const r=R[i];if(r.t<w.t0-.05)break;if(r.t>w.t1)continue;
  const d=Math.max(1,Math.hypot(r.x-E.x,r.y-E.y,(E.z||0)-1.4));if(r.L1-20*Math.log10(d)-.004*d>=pl.db-F.mask.below)return true;}
 return false;
}
let styled=false;
function style(){
 if(styled)return;styled=true;
 const css=document.createElement('style');
 /* top and centre, under the bar: the bottom of the screen is the orders' panel (place() moves it clear of the shell) */
 css.textContent='#outloudWords{position:fixed;left:50%;top:62px;transform:translateX(-50%);max-width:46vw;pointer-events:none;z-index:305;'+
  'font:600 13px/1.5 system-ui,sans-serif;text-align:center;color:#f2efe6;text-shadow:0 1px 2px #000,0 0 6px #000}'+
  '#outloudWords .row{margin:1px 0}#outloudWords .lost{color:#8f8a80}#outloudWords .yet{opacity:.25}'+
  '#outloudWords .meta{font:500 11px/1.4 system-ui,sans-serif;color:#c9c2ae;margin-left:6px;white-space:nowrap}#outloudWords .theirs{color:#9ec3ff}'+
  /* its own width, not what is left right of its left edge (a fixed box shrinks to that, and it is centred on it) */
  '#outloudWords{width:max-content}@media(max-width:600px){#outloudWords{font-size:11px}#outloudWords .meta{font-size:10px}}'+
  '#outloudButton.on{background:#c3ddc8;border-color:#7ea287;color:#26402f}';
 document.head.appendChild(css);
}
function ensurePanel(){
 if(panel)return panel;
 style();panel=document.createElement('div');panel.id='outloudWords';document.body.appendChild(panel);
 return panel;
}
/* Clear of the shell (ui-shell.js): under the status rail (OPERATION · PHASE · FIELD), between the dock and the map, and
   centred in what is left. Measured each time the rows are drawn, since the rail grows with the battle and the dock
   folds; with none of them there it stays where the style puts it. */
function place(box     ){
 if(typeof innerWidth!=='number')return;
 const rect=(q     )=>{const el=document.querySelector(q);if(!el||!el.getBoundingClientRect)return null;const b=el.getBoundingClientRect();return b.width>0&&b.height>0?b:null;};
 const W=innerWidth,rail=rect('#uiStatus'),dock=rect('#uiDock'),stack=rect('.right-stack');
 let top=62,L=8,R=W-8;
 if(rail&&rail.top<W/2)top=Math.max(top,rail.bottom+8);
 if(dock&&dock.right<W/2)L=Math.max(L,dock.right+10);
 if(stack&&stack.left>W/2)R=Math.min(R,stack.left-10);
 if(R-L<240){L=8;R=W-8;}
 box.style.top=Math.round(top)+'px';box.style.left=Math.round((L+R)/2)+'px';box.style.maxWidth=Math.round(R-L)+'px';
 return R-L;
}
function draw(t     ){
 if(!ROWS.length){if(panel&&drawn){panel.textContent='';drawn='';}return;}
 const s=typeof sim!=='undefined'?sim:null;
 /* built again only when a word is made out or lost, a row comes or goes, or somebody registers a call */
 let sig='';for(const R of ROWS){sig+=R.L.id+':'+(R.call?R.call.heard.length:'')+':';for(const w of R.W)sig+=w.state+1;}
 if(sig===drawn)return;drawn=sig;
 const box=ensurePanel();box.textContent='';
 /* on a phone the band is a third of the screen wide: the newest two rows, not four lines wrapped down its middle */
 const band=place(box),shown       =band!=null&&band<F.narrow?ROWS.slice(-2):ROWS;
 for(const R of shown){
  /* who registered it: the battle delivers a call when its air time is over (cqb-calls.js), so it is read as it is drawn */
  const H=R.call?R.call.heard:null,own=H?H.filter((id     )=>{const v=s&&s.units[id];return v&&v.team===R.L.team;}).length:0,other=H?H.length-own:0;
  if(!R.pl&&!(H&&H.length))continue;
  const row=document.createElement('div');row.className='row';
  const q=document.createElement('span');q.textContent=R.pl?'“':'';row.appendChild(q);
  if(R.pl)for(const w of R.W){const sp=document.createElement('span');sp.className=w.state>0?'':w.state<0?'lost':'yet';
   sp.textContent=(w.state<0?'…':w.text)+' ';row.appendChild(sp);}
  if(R.pl)row.appendChild(document.createTextNode('”'));
  const m=document.createElement('span');m.className='meta';
  const where=R.dist!=null?Math.round(R.dist)+' m':'';
  if(!R.pov&&R.call){
   const t2=document.createElement('span');t2.className='theirs';
   t2.textContent=(R.pl?'':'his own heard: “'+R.L.said+'” ')+'· '+(own?own+' of his own':'none of his own')+(other?', '+other+' of theirs':'')+' heard it';
   m.textContent=where+' ';m.appendChild(t2);
  }else m.textContent=where;
  row.appendChild(m);box.appendChild(row);
 }
}
/* WORDS, beside RADIO wherever the page's shell has put it (ui-shell.js gathers it into the top bar): the captions on or
   off, remembered. */
function wordsControl(){
 if(wordsButton||typeof document==='undefined'||!document.querySelector)return;
 const radio=document.querySelector('#radioButton'),bar=radio&&radio.parentElement||document.querySelector('.ui-globals')||document.querySelector('.top-right');
 if(!bar||!bar.insertBefore)return;
 style();
 try{const v=localStorage.getItem('cinderline.words');if(v!=null)VO.words=v!=='0';}catch(e){}
 wordsButton=document.createElement('button');wordsButton.id='outloudButton';wordsButton.type='button';
 wordsButton.title='Show the words spoken in the world as your ear makes them out';
 const sync     =()=>{wordsButton.textContent=VO.words?'WORDS ON':'WORDS OFF';wordsButton.classList.toggle('on',VO.words);};
 wordsButton.onclick=()=>{VO.words=!VO.words;try{localStorage.setItem('cinderline.words',VO.words?'1':'0');}catch(e){}if(!VO.words){ROWS.length=0;if(panel)panel.textContent='';drawn='';}sync();};
 sync();
 bar.insertBefore(wordsButton,radio&&radio.parentElement===bar?radio.nextSibling:null);
}

/* ---- in the page ------------------------------------------------------------------------------------------------------ */
attachTap();
/* the phrase bank before the voice that handles a speech job in the worker (the old voice renders there with it) */
if(root.CinderSoundWorker&&CinderSoundWorker.register){CinderSoundWorker.register('voice-bank.js');CinderSoundWorker.register('voice-source.js');}
if(typeof document!=='undefined'&&typeof document.addEventListener==='function'&&typeof window!=='undefined'&&window.CinderGunAudio){
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wordsControl);else setTimeout(wordsControl,0);
}
if(typeof module!=='undefined'&&module.exports)module.exports=VO;
})(typeof window!=='undefined'?window:globalThis);
