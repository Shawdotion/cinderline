/* GENERATED from src/comms.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The net: who says what to whom, and how well it arrives.

   tactical-ai.js already moves information around as structured messages — reports up, orders
   down, over links that can be voice, radio or relayed, and that can fail. What it did not do
   was say any of it out loud. This turns that traffic into speech.

   Three rules shape everything here.

   - Nothing is invented. Every transmission corresponds to a message the command model was
     already sending, or to an event a man on the ground actually witnessed. If a squad has no
     link to its platoon, the traffic does not happen; it does not happen more quietly.
   - A net is a queue, not a mixer. One station transmits at a time, traffic has precedence,
     and routine traffic is dropped rather than stacked when the net is busy. This is why real
     voice procedure exists, and simulating it is what makes a busy net sound busy.
   - How it arrives is part of the message. The link kind, the distance, the battery and the
     weather produce one quality number, and that number is what the synthesiser hears. A
     relayed contact report at 800 m through snow is meant to be hard to read.

   Enemy traffic is carried too, marked as intercepted, because listening to the other side is
   a thing you can do with a radio and the player is an observer of this battlefield. */
(function(root){
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const setup=P.setup,send=P.sendCommandMessage,event=P.commandEvent,incap=P.incapacitate,
      structure=P.refreshCommandStructure,step=P.step;

/* Callsigns. One family per side, a number per squad, and a suffix per man — so a listener
   can tell from the callsign alone who is speaking and which net he is on. */
const FAMILY=['HAWK','SHRIKE'];
const ORDINAL=['ONE','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT','NINE'];
const DIGIT=['ZERO','ONE','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT','NINER'];

S.commsPrecedence={routine:0,priority:1,flash:2};

P.setup=function(){
 setup.call(this);
 this.radioLog=[];this.radioSerial=0;this.netBusy={};this.commsAt=0;this.commsSeen={};
};

/* Numbers are read out digit by digit on a net, and a grid's leading zero is part of the
   grid: rounding "0604" through a Number would silently transmit a different place. */
P.digits=function(n     ){
 const text=typeof n==='string'?n:String(Math.max(0,Math.round(n)));
 return text.split('').filter(c=>/\d/.test(c)).map(d=>DIGIT[+d]).join(' ');
};
/* A grid from a map position: tens of metres east, then north, the resolution the reports are worth. Four figures on
   a map up to a kilometre across; (7.316) on a larger one as many as it needs, six to ten kilometres and eight beyond,
   where four stopped at 990 m and every place past it read as 99. */
P.gridOf=function(p     ){
 const W=this.map.w||0,H=this.map.h||0,big=Math.max(W,H);
 const n=big>1000?Math.max(3,String(Math.ceil(big/10)).length):2,top=Math.pow(10,n)-1;
 const e=clamp(Math.round(p.x/10),0,top),nth=clamp(Math.round((H-p.y)/10),0,top);
 return String(e).padStart(n,'0')+String(nth).padStart(n,'0');
};

/* Each army's own family on its net (Colours 4.4, colours.js), and HAWK and SHRIKE where there is none. */
P.callFamilyOf=function(team     ){return this.callFamily?this.callFamily(team):FAMILY[team?1:0];};
P.squadCallsign=function(key     ){
 const squad=this.squads.find((s     )=>s.key===key);
 if(!squad)return this.callFamilyOf(0)+' ZERO';
 return this.callFamilyOf(squad.team)+' '+(ORDINAL[squad.index]||'ZERO');
};
P.callsign=function(u     ){
 if(!u)return'UNKNOWN';
 if(u.station)return u.callsign;               // a battery or an aircraft, not a man on the map
 if(u.vehicle)return(u.vehicleClass==='tank'?'BASILISK ':'KESTREL ')+(ORDINAL[0]);
 const base=this.squadCallsign(u.squad);
 const node=this.commandNet&&this.commandNet.squads[u.squad];
 if(node&&node.leader===u.id)return base;
 const platoon=this.commandNet&&this.commandNet.platoons.find((p     )=>p.leader===u.id);
 if(platoon)return this.callFamilyOf(u.team)+' SUNRAY';
 const mates=this.units.filter((v     )=>v.squad===u.squad&&!v.editorRemoved).map((v     )=>v.id).sort((a     ,b     )=>a-b);
 return base+' '+(ORDINAL[Math.max(0,mates.indexOf(u.id))]||'NINER');
};

/* One number for "how well did that arrive". Link kind first, then everything that erodes it. */
P.linkQuality=function(from     ,to     ){
 const link=this.radioLink(from,to);
 if(!link)return null;
 if(link.kind==='voice')return{quality:null,relay:false,kind:'voice'};
 /* The sky wave 7.41 (radio-net.ts): a link from the radio model carries its own quality, from its SNR against what the
    traffic needs; the distance, battery and weather below are the rule only with the model off. */
 if(link.model)return{quality:clamp(link.quality,.12,1),relay:link.kind==='relay',kind:link.kind};
 const d=dist(from,to);
 const weather=this.weather==='RAIN'?.16:this.weather==='SNOWFALL'?.1:0;
 const battery=1-Math.min(from.radioBattery??1,to.radioBattery??1);
 let q=1-clamp(d/260,0,.55)-weather-battery*.45;
 if(link.kind==='relay')q*=.68;
 return{quality:clamp(q,.12,1),relay:link.kind==='relay',kind:link.kind};
};

/* The net a transmission belongs to. A squad net carries what a squad says to itself; the
   command net carries squad leaders talking to their platoon commander. */
P.netOf=function(from     ,to     ){
 if(!from)return'ADMIN';
 if(from.station)return'SUPPORT:'+from.team;
 const platoon=this.commandNet&&this.commandNet.platoons.find((p     )=>p.leader===from.id||p.leader===(to&&to.id));
 if(platoon&&to&&(platoon.leader===from.id||platoon.leader===to.id))return'COMMAND:'+platoon.id;
 return'SQUAD:'+from.squad;
};

/* ---- (News 7.413) SAID ALOUD, OR ON THE AIR -------------------------------------------------------------------------------
   What a man says to a mate beside him (a link by voice, 18 m), shouts to his section or calls in a building is his voice and
   not his set: the page plays it so (voices-out.ts), and his hands are left alone for it (hands.ts). It was given the net's
   time all the same, so a report made to the man at the next window kept a platoon's net busy for eight seconds, and most of
   the calls a busy net refused were refused for somebody's voice. A shout does not jam a set.
   So a net has two lines of talk, what is on the air and what is said aloud among its men, and neither waits for the other.
   What ties them is a man's mouth: he says one thing at a time, whichever it is; a flash, as ever, breaks in on anybody's
   words and on his own. It takes men who report only what is news (ai-net.ts): with those who report by the clock (a side
   without the mark) the shouting is all that keeps a net clear, and there a voice has the net's time as it had. */
S.airGap=.3;                  // s from one man's last word to the next man's first
S.saidAloud=function(r     ){return r.kind==='voice'||r.type==='SHOUT'||r.type==='CALL';};
const laneOf=(net     ,aside         )=>aside?net+' ALOUD':net;
const newsMinded=(sim     ,u     )=>!!S.newsModel&&S.newsModel.on===true&&(!sim.mindHas||sim.mindHas(u,'news'));
/* When a man can start `secs` of talk, at `at` or after: the first gap that takes it between his own lines not yet over. Two
   calls on his set wait for one another in his hands (hands.ts radioKeyFor); here it is his voice and the rest. */
P.mouthFree=function(id     ,at        ,secs        ,aside         ){
 const t=this.time;
 return gapFor(this.radioLog.filter((r     )=>r.from===id&&(aside||r.aside)&&overBy(r)>t),at,secs);
};
/* (Press to talk 7.415) When a line begins and ends, as things stand. A call of his that has a place in the net's line and is
   not begun (hands.ts) has that place in his mouth too: a shout asked for after it was put in front of it, and the call,
   which had been next, came nine seconds later or was dropped for being late. Infinity: it has no time yet, or never will. */
const beginsAt=(r     )=>r.cut?Infinity:isFinite(r.time)?r.time:S.talkKitModel&&S.talkKitModel.on===true&&r._place!=null&&!r.dropped&&!r.forgot?r._place:Infinity;
const overBy=(r     )=>{const b=beginsAt(r);return b===Infinity?-1:b===r.time?S.airEnd(r):b+(r.seconds||1);};
function gapFor(M       ,at        ,secs        ){
 for(const r of M.sort((a     ,b     )=>beginsAt(a)-beginsAt(b)))if(beginsAt(r)<at+secs+S.airGap&&overBy(r)+S.airGap>at)at=overBy(r)+S.airGap;
 return at;
}
/* (Press to talk 7.415) A call of his broken off, or out of the net's line, what he had put after it to say aloud comes
   forward: each line not begun, to the first gap that his own lines and the other voices on that net leave it. It kept the
   time it had been given, up to eight seconds on and with nothing before it any more; and since his next call waits for his
   own mouth, that waited too. (Who acts on a line asks for its time when he needs it: saidAt.) */
P.voiceForward=function(id     ){
 const t=this.time,L=this.radioLog.filter((r     )=>overBy(r)>t);
 for(const r of L.filter((r     )=>r.from===id&&r.aside&&r.time>t).sort((a     ,b     )=>a.time-b.time)){
  const at=gapFor(L.filter((o     )=>o!==r&&(o.from===id||o.aside&&o.net===r.net)),t,r.seconds);
  if(at>=r.time)continue;
  const B=this.netBusy[laneOf(r.net,true)],end=r.time+r.seconds;r.time=at;
  if(B&&Math.abs(B.until-end)<1e-6)B.until=Math.max(...L.filter((o     )=>o.aside&&o.net===r.net).map((o     )=>S.airEnd(o)));
 }
};

/* Put a transmission on the air. Returns the record, or null if the net was busy with
   something more important, which is a real outcome and not a failure. */
P.transmit=function(spec     ){
 const from=spec.from,to=spec.to||null;
 if(!from||!from.alive)return null;
 /* A station that is not on the battlefield — a gun position several kilometres back — has no
    line on the map to measure, so its link quality is given rather than derived. */
 const link=from.station?{quality:spec.quality===undefined?.62:spec.quality,relay:false,kind:'radio'}
  :to?this.linkQuality(from,to):{quality:.9,relay:false,kind:'radio'};
 if(!link)return null;
 const net=spec.net||this.netOf(from,to);
 const priority=spec.priority||'routine';
 const rank=S.commsPrecedence[priority];
 /* Precedence and air time. A station that finds the net busy waits for a gap; a flash
    message breaks in over whatever is on it. Traffic that would have to wait longer than it
    is worth is not sent at all, which is what actually happens to it — and it is why an
    acknowledgement does not arrive while the order is still being read out. */
 const minded=newsMinded(this,from),aside=minded&&S.saidAloud({kind:link.kind,type:spec.type}),lane=laneOf(net,aside),busy=this.netBusy[lane];
 const words=spec.text.trim().split(/\s+/).length;
 const seconds=clamp(words*.38+.55,.8,9);
 let at=this.time;
 if(busy&&this.time<busy.until&&rank<=busy.rank){
  const wait=busy.until-this.time;
  if(wait>(priority==='routine'?4:9))return null;
  at=busy.until+S.airGap;
 }
 /* (News 7.413) one mouth: he finishes what he is saying himself */
 if(minded&&!from.station&&priority!=='flash'){
  const free=this.mouthFree(from.id,at,seconds,aside);
  if(free>at&&free-S.airGap-this.time>(priority==='routine'?4:9))return null;
  at=free;
 }
 this.netBusy[lane]={until:at+seconds,rank};
 /* (7.316) A station's words are a man's where the battle has him at its set (spec.by, his person: an aircraft's pilot or
    commander, aircrew.js; a battery's man, fire-support.js), so the record carries his name and voice, and the page says
    them in his army's tongue (voice-live.js finds him by speakerOf). A station nobody speaks for is its callsign, as
    before: until now every one was, so a Zarechye pilot checked in in an American voice. */
 const byU=from.station&&spec.by&&this.unitById&&this.unitById(spec.by.id)===spec.by?spec.by:null;
 const by=byU?(byU.person||(this.ensurePerson?this.ensurePerson(byU):null)):from.station&&spec.by&&spec.by.id!=null?spec.by:null;
 if(by)noteSpeaker(this,by,from.team,byU?byU.id:null);
 const person=by||((!from.station&&this.ensurePerson)?this.ensurePerson(from):null);
 const record={
  id:this.radioSerial++,time:at,net,team:from.team,aside,
  /* (Cut off 7.347) a man of the field keys his own set, and his line lasts while he can (radioCutCheck) */
  man:!from.station&&!from.vehicle,
  from:from.id,fromName:person?person.name:String(from.id),fromCall:this.callsign(from),
  to:to?to.id:null,toCall:to?this.callsign(to):null,
  type:spec.type||'TRAFFIC',priority,text:spec.text,channel:spec.channel||(from.station&&String(from.id).endsWith(':air')?'aviation':'ground'),
  quality:link.quality,relay:!!link.relay,kind:link.kind,
  stress:by?(Number.isFinite(by.stress)?by.stress:0):person?person.stress:0,seconds,
  voiceId:person?person.id:String(from.id)
 };
 this.radioLog.push(record);
 if(this.radioLog.length>240)this.radioLog.shift();
 return record;
};

/* (Keyed 7.327) HOW LOUD A TRANSMISSION IS AT A MOMENT, 0 to 1: the net's own account of a man talking, for anything that
   shows or uses it (the Pulse's green caps, director.ts). The air time above is 0.38 s a word and 0.55 s more, which is
   his switch: down a little before he speaks (lead) and let go a little after (tail). Between them each word has the same
   share of the time. A word is its syllables (EST: its groups of vowels, a silent last e not counted, a figure one each),
   each a rise and fall of the voice; a short gap closes the word, a longer one a comma or a stop. How hard he speaks is
   his effort in dB over a quiet voice: handed in where the page knows it (voice-live.ts radioEffort: the noise round
   him, his arousal and composure), else from the record's own stress and precedence. A hard-pressed man is louder and
   less even: his syllables differ more one from the next. The same record at the same time gives the same level, on
   every machine: the unevenness is counted from the record's id, not drawn. */
S.airSpeech={lead:.3,tail:.25,gap:.2,stop:.5,        // s, s; the share of a word's time that is its gap, and after a comma or stop
 effort:{base:3,stress:15,flash:3,quiet:.5,per:.02},  // dB: on any net, at full stress, a flash; the level of a quiet voice, and a dB's rise
 uneven:{calm:.15,pressed:.45}};                      // how much a syllable's height differs from the next
const AIR_WORDS=new WeakMap         ();
function airWords(r     ){
 let W=AIR_WORDS.get(r);
 if(!W){
  const ws=String(r.text||'').trim().split(/\s+/);
  W=ws.map((w        )=>{const core=w.toLowerCase().replace(/[^a-z0-9]/g,''),dg=(core.match(/[0-9]/g)||[]).length;
   let n=(core.replace(/[0-9]/g,' ').replace(/e$/,'').match(/[aeiouy]+/g)||[]).length+dg;
   return{n:Math.max(1,n),stop:/[,.;:!?]$/.test(w)};});
  AIR_WORDS.set(r,W);
 }
 return W;
}
const airHash=(a        ,b        ,c        )=>{let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(c|0,2246822519);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;};
S.airEffort=function(r     ){const E=S.airSpeech.effort;return E.base+E.stress*clamp(r.stress||0,0,1)+(r.priority==='flash'?E.flash:0);};
S.airLevel=function(r     ,t        ,effort         ){
 const M=S.airSpeech,secs=r.seconds||1,tt=t-r.time;
 if(!(tt>=0&&tt<secs))return 0;
 if(r.stop&&tt>=r.stop.at)return 0;             // (Cut off 7.347) nothing said after his line stopped
 const talk=Math.max(.2,secs-M.lead-M.tail),x=(tt-M.lead)/talk;
 if(x<0||x>=1)return 0;
 const W=airWords(r),i=Math.min(W.length-1,Math.floor(x*W.length)),w=W[i],u=x*W.length-i;
 const said=1-(w.stop?M.stop:M.gap);
 if(u>=said)return 0;
 const v=u/said*w.n,k=Math.min(w.n-1,Math.floor(v)),hump=Math.sin(Math.PI*(v-k));
 const E=effort!=null?effort:S.airEffort(r),press=clamp(r.stress||0,0,1);
 const loud=clamp(M.effort.quiet+M.effort.per*E,0,1),un=M.uneven.calm+(M.uneven.pressed-M.uneven.calm)*press;
 return loud*(1-un*airHash(r.id,i,k))*Math.sqrt(hump);
};

/* ---- (Cut off 7.347) A TRANSMISSION LASTS WHILE ITS MAN CAN KEY IT ------------------------------------------------------
   A man's line was the net's from the moment it was asked for to its last word, whatever became of him: a line waiting for
   a gap went out after he was down, and one he was in the middle of ran to its end. In the gauntlet, 4.1 lines a round went
   out from men already down, 39 of Red's 56 seconds of air. Now, the instant he can no longer key his set (down, dead,
   out cold, taken: the battle's own `alive`, whatever made it false), a line still waiting is never said (the hands' own
   mark for it, hands.ts cutRec: `cut`, no time, what it carried withdrawn) and the one on the air stops where his words
   had got to (`stop`). His hand does not come off the switch at once:
     THE HOLD      a man hit has a startle's clench in his hands and then lets go as he goes down (the sympathetic grip
                   of a startled hand, Enoka 2003: a hand that is not working clenches with the one that is); killed
                   outright, his hands go slack as he drops. EST: 0.25 to 0.6 s hit, 0.12 to 0.3 s killed, 0.1 to 0.25 s
                   down with no new wound (he faints, he is taken), his own spread from his id and the line's, never dice;
                   never past the line's own end, so the line put after his on the net is not doubled over.
     WHAT IS ON IT for the hold: what struck him at the microphone, a round, a burst or a blow (his newest wound, under a
                   quarter of a second old), and the breath it drives out of him: a grunt if he is conscious and has the
                   breath, a gasp with his chest open, nothing killed or out cold (the cry's own rules, cry.ts).
   A line whose words were all said ends as it would. What a stopped line carried does not arrive: half a call is not a
   call, and there is nobody to say it again. The net is clear when his key is up. What he had said is in the transcript
   as far as he got (S.airSaid), and the page plays it so (comms-ui.ts): his voice stops mid-word, the hold, the key up,
   the receiver's squelch tail. S.radioCut.on is the switch. */
S.radioCut={on:true,hold:{hit:[.25,.6],killed:[.12,.3],down:[.1,.25]},fresh:.25};
/* What became of a man's line as he went down: how long his key stays down after (s), why, what struck him and what his
   breath does. One rule for the battle (radioCutCheck, and the hands when the handset falls with him, hands.ts) and for
   the page when it sees him down before his record says so (one played from a file has its log after its men). */
P.radioCutPlan=function(r     ,u     ){
 const C=S.radioCut,now=this.time,dead=!!(u&&u.dead);
 const w=u&&u.wounds&&u.wounds.length?u.wounds[u.wounds.length-1]:null,fresh=!!(w&&now-(w.time??-9)<=C.fresh);
 const why=!u?'gone':dead?'killed':fresh?'hit':'down';
 const H=(C.hold       )[why]||C.hold.down,k=airHash(r.id|0,u&&typeof u.id==='number'?u.id:0,7);
 const cause=fresh?String(w.cause||''):'';
 const struck=/gunshot|projectile|round|bullet/i.test(cause)?'round':/blast|fragment|shell|grenade/i.test(cause)?'blast':
  /blunt|melee|blade|struck|blow/i.test(cause)?'blow':null;
 const awake=!!u&&!dead&&(!this.conscious||this.conscious(u));
 const breath=!awake?null:this.cryBreathless&&this.cryBreathless(u)?'gasp':fresh?'grunt':null;
 return{hold:+(H[0]+(H[1]-H[0])*k).toFixed(3),why,struck,breath};
};
/* What a call carried, withdrawn: it never arrives (as hands.ts cutRec). */
function unsent(sim     ,r     ){
 const m=r._msg;if(!m)return;
 const q=sim.commandNet&&sim.commandNet.messages,i=q?q.indexOf(m):-1;if(i>=0)q.splice(i,1);
}
/* His line as he goes down: never said if it had not begun, stopped where his words had got to if it had, left to end as
   it would if they were all said. The net is clear when his key is up. Returns what became of it ('unsaid', 'stopped'),
   null if nothing did, 'off' with the switch off. */
P.radioCutLine=function(r     ,u     ){
 if(!r||r.cut||r.stop||!isFinite(r.time))return null;
 if(S.radioCut.on!==true)return'off';
 const now=this.time,into=now-r.time,end=r.time+r.seconds,B=this.netBusy&&this.netBusy[laneOf(r.net,!!r.aside)];
 if(into>=r.seconds-S.airSpeech.tail)return null;
 const st=S.radioCut.stats||(S.radioCut.stats={unsaid:0,stopped:0,airSaved:0});
 let clear;
 if(into<0){
  /* never on the air: it was put 0.3 s after the line before it, and from that line's end the net is free again */
  clear=Math.max(now,r.time-.3);r.time=Infinity;r.cut=true;st.unsaid++;st.airSaved+=r.seconds;
 }else{
  /* a shout is his voice, not his set: no key to hold, and the strike and what he does after are the world's to hear */
  const p=this.radioCutPlan(r,u),set=r.kind!=='voice',at=+into.toFixed(3),hold=set?+Math.min(p.hold,r.seconds-into).toFixed(3):0;
  r.stop={at,hold,why:p.why,struck:set?p.struck:null,breath:set?p.breath:null,when:now};
  clear=r.time+at+hold;st.stopped++;st.airSaved+=r.seconds-at-hold;
 }
 unsent(this,r);
 if(B&&Math.abs(B.until-end)<1e-6)B.until=clear;
 return r.cut?'unsaid':'stopped';
};
/* Every line on the air or waiting for it whose man can no longer key his set. The log is in the order lines were asked
   for, and none waits for the net longer than its patience (under 40 s, hands.ts): a line put a minute ago is over, and
   so is every one asked for before it. One that waits for his hands (no time yet) is the hands' (radioWaiting). */
P.radioCutCheck=function(){
 const log=this.radioLog;if(!log||!log.length)return;
 const now=this.time;
 for(let i=log.length-1;i>=0;i--){
  const r=log[i];
  if(r.time<now-60)break;
  if(!r.man||r.cut||r.stop||!isFinite(r.time)||r.time+r.seconds<=now)continue;
  const u=this.unitById?this.unitById(r.from):null;
  if(u&&u.alive)continue;
  this.radioCutLine(r,u);
 }
};
/* When a line leaves the air: its key up after its last word, or after the hold of a line stopped. */
S.airEnd=function(r     ){return r.time+(r.stop?Math.min(r.seconds||1,r.stop.at+r.stop.hold):(r.seconds||1));};
/* (Hands full 7.410) When a line will have been said, as things stand: the second its last word is out; Infinity while it
   waits for his hands or for his gap on the net (ask again: hands.ts gives it its time when he lifts the handset, and
   takes that back if he puts it down with the words unsaid); null if it never will be, because the net dropped it, he
   forgot it, or he went down with it. Whoever acts on words having been said keeps the record and asks this each time.
   Read once, as the call was made, the time could be Infinity, and what waited on it waited for ever. */
S.saidAt=function(r     ){return!r||r.dropped||r.cut||r.forgot||r.stop?null:r.time+r.seconds;};
/* What he had said: the words as far as he got, a word he was in the middle of as far as its share of its time, and a
   dash; nothing for a line never said; the line whole otherwise. The air time's own model (airLevel): the switch's lead,
   then each word an even share of the rest. */
S.airSaid=function(r     ){
 if(!r||r.cut)return'';
 if(!r.stop)return r.text;
 const M=S.airSpeech,secs=r.seconds||1,talk=Math.max(.2,secs-M.lead-M.tail),x=(r.stop.at-M.lead)/talk;
 const ws=String(r.text||'').trim().split(/\s+/);
 if(!(x>0))return'—';
 const n=x*ws.length,i=Math.floor(n);
 if(i>=ws.length)return r.text;
 const W=airWords(r),said=1-(W[i].stop?M.stop:M.gap),part=Math.min(1,(n-i)/said);
 const w=ws[i].replace(/[,.;:!?]+$/,''),k=Math.floor(w.length*part);
 return ws.slice(0,i).join(' ')+(k?(i?' ':'')+w.slice(0,k):'')+'—';
};
if(root.CinderEngine)root.CinderEngine.system({
 name:'comms.cut',reads:['units','radioLog'],writes:['radioLog','netBusy','commandNet'],phase:'end',
 when:()=>S.radioCut.on===true,
 run(sim     ){sim.radioCutCheck();}
});

/* (7.316) Who spoke for a station, kept by the voice his records name (voiceId), with his side and, for a man of the field,
   his unit: what the page needs to find his voice and tongue, as a man's are found from his unit. spec.by is a person or
   a unit. */
if(Array.isArray(S.battleShape))S.battleShape.push('_speakers');
function noteSpeaker(sim     ,p     ,team     ,unit     ){
 const M=sim._speakers||(sim._speakers=new Map());
 M.set(String(p.id),{person:p,team,unit});
 if(M.size>256)M.delete(M.keys().next().value);
}
P.speakerOf=function(id     ){const M=this._speakers;return M&&id!=null?M.get(String(id))||null:null;};

/* ---- where traffic comes from ----------------------------------------------------------

   Each of these hangs off an event the simulation was already producing. Nothing below
   invents a situation in order to have something to say about it. */

/* (News 7.413) The call a message was made with: null if the net would not take it, undefined if it has none. */
const LINES=new WeakMap         ();
S.lineOf=function(m     ){return m&&typeof m==='object'?LINES.get(m):undefined;};
/* What a contact report says he is, in the net's own words (side-picture.ts wordsOf, voice-tongue.ts). A report that is news
   says what makes it so: the kind, how many when he sees several, that he is still there, or down. The grid and the range
   say the rest. */
function contactWords(r     ,all          ){
 if(r.gone)return'TARGET DOWN';
 if(r.news==='still')return'CONTACT. ENEMY STILL THERE';
 const what=r.vehicle?'ENEMY ARMOUR':r.news&&r.kind==='MG'?'MACHINE GUN':r.news&&r.kind==='AT'?'ANTI-TANK':
  all&&r.kind==='marksman'?'SNIPER':'ENEMY INFANTRY';      // (At his elbow 7.418: he was news for it, and it went unsaid)
 return'CONTACT. '+what+(r.news&&!r.vehicle&&r.men>1&&r.men<=12?', '+MEN[r.men]+' MEN':'');
}
/* ---- (At his elbow 7.418) WHAT HE SAYS TO A LEADER WHO STANDS BESIDE HIM ---------------------------------------------------
   Every contact report was the radio's, whoever it was for: both call signs, the kind, a grid and a range figure by figure,
   OVER. That is what a man needs who can neither see the speaker nor look where he looks, and it takes eight seconds. Said to
   the man at his elbow it held up what was more pressing: in one section a machine gun was asked for at 9.3 s, and none was
   said until 48.

   A leader within a voice's reach (NET.voice, ai-net.ts) has most of it already:
     WHO IS TALKING   he hears him, and hears that he is spoken to: no call signs, no OVER
     THE PLACE        he can look: a direction by the clock, the range and what it is beside, in place of a grid he would have
                      to find on his map. It is the section's own way to show a target, by what the man was taught of it
                      (mates-word.ts mateWords, `indicate`): the clock, the range and a feature; the clock and the range; the
                      clock; a quarter; or THERE. It is given for the leader and not for the speaker. Twelve is the way their
                      section faces (ai-section.ts enemyBearing, as its shouted contacts have it), not the way his chest
                      points: he had turned more than 15 degrees within 3 s of half the calls, before the words were out.
                      The clock and the range are from where he stands: b metres apart, two men see an enemy at d metres up to
                      asin(b / d) apart, 3 degrees with 18 m between them at 350 m and 37 at 30 m. And a feature is named only
                      if he has it in sight himself
     WHAT HE KNOWS    where he has been told of the place, and what is new is the kind, how many, that they are still
                      there or that the man is down, the direction is enough to say which he means, and the rest is left out
   So what he says is the direction and what is new: "CONTACT, TWO O'CLOCK, 150, BY THE WALL, MACHINE GUN." To a leader further
   off, and on the radio, he gives the whole report as before. Mark 'elbow' (mind-marks.ts). */
const ELBOW     =S.elbowModel={on:true,
 feature:6,                   // m round a thing by which it is named (mates-word.ts mateFeature)
 stats:{short:0,whole:0,hidden:0}};
if(S.mindMark)S.mindMark({key:'elbow',label:'Short to a leader beside him',edition:'7.418',date:'2026-12-23',model:ELBOW,
 what:'A contact report to a leader within a voice\'s reach is said as men beside each other say it: the direction by the clock, from where the leader stands and with twelve the way their section faces, the range, a feature he can see, and what is there, by what the man was taught; and only the direction where the leader has the place already. Without it, both call signs, the grid and the range, as on the radio.'});
/* Has he the thing named in sight: a line from his eyes to its upper part, or to its middle, is clear or stops at it. */
function inSight(sim     ,v     ,f     ){
 const g=(x        ,y        )=>sim.heightAt?.(x,y)||0,E=S.eyeHeight,eye={x:v.x,y:v.y,z:g(v.x,v.y)+(E&&E[v.posture]||1.65)};
 const home=f.name==='THE BUILDING',own=home?sim.buildingWith(f,0):(sim.objects||[]).find((o     )=>o.x===f.x&&o.y===f.y);
 const tall=home?own&&own.top||3.6:own&&own.h||1;
 for(const part of [.9,.5]){
  const h=sim.ray(eye,{x:f.x,y:f.y,z:g(f.x,f.y)+tall*part});if(!h)return true;
  const at={x:eye.x+(f.x-eye.x)*h.t,y:eye.y+(f.y-eye.y)*h.t};if(dist(at,f)<ELBOW.feature)return true;
  if(home&&own&&sim.buildingWith(at,1)===own)return true;
 }
 return false;
}
function elbowWords(sim     ,from     ,to     ,r     ){
 const has=r.gone||r.news==='kind'||r.news==='more'||r.news==='still';let q=sim.mateKeyA(from,'indicate');
 if(has)q=Math.min(q,.59);
 else if(q>=.8){const f=sim.mateFeature(r);if(f&&!inSight(sim,to,f)){q=.79;ELBOW.stats.hidden++;}}
 const what=contactWords(r,true).replace(/^CONTACT\. /,'').replace(/^ENEMY /,''),face=sim.enemyBearing?sim.enemyBearing(to.team,to):to.facing??to.angle??0;
 const W=sim.mateWords({x:to.x,y:to.y,facing:face},r,null,q,false,what);
 const said=W.text.replace(/!$/,'')+(W.W.quad||W.W.there?', '+what:'');
 return(has?said.replace(/^CONTACT, /,''):said)+'.';
}
/* (News 7.413) A situation report is news when the state in it is not the one his commander has from him already: how many
   he has, his ammunition, whether he is engaged. Before he has said any, his commander has him as he set out: all well.
   One that was never said has told nobody. (Said by the clock, they filled the net as soon as it was not kept busy by
   men's voices: 114 in six battles where 22 had got through.) What the message carries goes up as it did. */
const STATES=new WeakMap         ();
function stateIsNews(sim     ,from     ,to     ,words        ,well         ){
 if(!newsMinded(sim,from))return true;
 let L=STATES.get(from);if(!L||L.sim!==sim||L.to!==to.id)STATES.set(from,L={sim,to:to.id,said:[]});
 while(L.said.length&&L.said[L.said.length-1].rec&&S.saidAt(L.said[L.said.length-1].rec)==null)L.said.pop();
 if(!L.said.length&&well)L.said.push({words,rec:null});
 return!L.said.length||L.said[L.said.length-1].words!==words;
}
const MEN=['','','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT','NINE','TEN','ELEVEN','TWELVE'];
P.sendCommandMessage=function(from     ,to     ,type     ,payload     ){
 const ok=send.call(this,from,to,type,payload);
 if(!ok)return ok;
 if(type==='REPORT'){
  const range=Math.round(dist(from,payload));
  /* (At his elbow 7.418) one who judges what is news, to a leader who hears him speak */
  const plain=ELBOW.on===true&&payload.news&&(!this.mindHas||this.mindHas(from,'elbow')),near=plain&&ok.link==='voice'&&!!this.mateWords&&!!this.mateKeyA;
  if(payload.news)ELBOW.stats[near?'short':'whole']++;
  const line=this.transmit({from,to,type:'CONTACT',priority:payload.gone||payload.news==='still'?'routine':'priority',news:payload.news,
   text:near?elbowWords(this,from,to,payload):
    `${this.callsign(to)}, THIS IS ${this.callsign(from)}, ${contactWords(payload,plain)}, GRID ${this.digits(this.gridOf(payload))}, RANGE ${this.digits(range)} METRES. OVER.`});
  if(typeof ok==='object')LINES.set(ok,line||null);
 }else if(type==='SITREP'){
  const r=payload.readiness||{};
  const ammo=r.ammo>.6?'GREEN':r.ammo>.25?'AMBER':'BLACK';
  const state=r.pressure>.6?'ENGAGED AND PINNED':r.pressure>.25?'ENGAGED':'NO CONTACT';
  const words=`${this.digits(r.men||0)} EFFECTIVE, AMMUNITION ${ammo}, ${state}`;
  if(stateIsNews(this,from,to,words,ammo==='GREEN'&&state==='NO CONTACT')){
   const line=this.transmit({from,to,type:'SITREP',priority:'routine',text:`${this.callsign(to)}, THIS IS ${this.callsign(from)}, SITREP. ${words}. OVER.`});
   const L=STATES.get(from);if(line&&L)L.said.push({words,rec:line});
  }
 }else if(type==='ORDER'){
  const sector=this.sectors[payload.objective];
  this.transmit({from,to,type:'ORDER',priority:'priority',
   text:`${this.callsign(to)}, THIS IS ${this.callsign(from)}, ${payload.intent} SECTOR ${sector?sector.name:'CENTRE'}, GRID ${this.digits(this.gridOf(payload.goal))}. ACKNOWLEDGE. OVER.`});
 }
 return ok;
};

/* An acknowledgement is its own transmission, back the other way, and it is short. */
P.commandEvent=function(team     ,type     ,text     ){
 event.call(this,team,type,text);
 if(type!=='ACK')return;
 const net=this.commandNet;
 for(const node of (Object.values(net.squads)       )){
  if(node.team!==team||!node.order||node.order.received!==this.time)continue;
  const leader=this.unitById(node.leader),officer=this.unitById(node.order.commander);
  if(!leader||!officer||leader===officer)continue;
  this.transmit({from:leader,to:officer,type:'ACK',priority:'priority',
   text:`${this.callsign(officer)}, THIS IS ${this.callsign(leader)}, ROGER, WILCO. OUT.`});
 }
};

/* A casualty is called in by whoever saw it, not by the man who is down. */
P.incapacitate=function(u     ,dead     ,reason     ){
 const before=u.alive;
 incap.call(this,u,dead,reason);
 if(!before||u.alive||!this.commandNet)return;
 const node=this.commandNet.squads[u.squad];
 if(!node)return;
 const leader=this.unitById(node.leader);
 const witness=this.units.filter((v     )=>v.alive&&v.team===u.team&&v!==u&&dist(v,u)<25&&this.sight(v,u))
  .sort((a     ,b     )=>dist(a,u)-dist(b,u))[0];
 if(!witness)return;
 const to=leader&&leader.alive&&leader!==witness?leader:
  this.units.find((v     )=>v.alive&&v.team===u.team&&v!==witness&&v.squad===u.squad);
 if(!to)return;
 this.transmit({from:witness,to,type:'CASUALTY',priority:'flash',
  text:dead
   ?`${this.callsign(to)}, THIS IS ${this.callsign(witness)}, MAN DOWN, GRID ${this.digits(this.gridOf(u))}. OVER.`
   :`${this.callsign(to)}, THIS IS ${this.callsign(witness)}, MAN DOWN, WOUNDED, NEED MEDIC, GRID ${this.digits(this.gridOf(u))}. OVER.`});
};

P.refreshCommandStructure=function(){
 const before=this.commandNet?Object.fromEntries(Object.entries(this.commandNet.squads).map(([k,n]     )=>[k,n.leader])):null;
 structure.call(this);
 if(!before||!this.radioLog)return;
 for(const key in this.commandNet.squads){
  const node=this.commandNet.squads[key];
  if(before[key]===undefined||before[key]===node.leader)continue;
  const leader=this.unitById(node.leader);
  const platoon=this.commandNet.platoons.find((p     )=>p.id===node.platoon);
  const officer=platoon&&this.unitById(platoon.leader);
  if(!leader||!officer||officer===leader)continue;
  this.transmit({from:leader,to:officer,type:'SUCCESSION',priority:'priority',
   text:`${this.callsign(officer)}, THIS IS ${this.callsign(leader)}, SUNRAY DOWN, I HAVE COMMAND. OVER.`});
 }
};

/* Periodic traffic that is nobody's structured message: a man reporting he is out, a squad
   reporting it is set, a leader calling a withdrawal. Rate-limited per speaker, because the
   point of a net is that people do not talk on it constantly. */
P.updateComms=function(){
 if(!this.commandNet)return;
 for(const node of (Object.values(this.commandNet.squads)       )){
  const leader=this.unitById(node.leader);
  if(!leader||!leader.alive)continue;
  const plan=this.plans[node.key];
  if(!plan)continue;
  const seen=this.commsSeen[node.key];
  if(seen===plan.state)continue;
  this.commsSeen[node.key]=plan.state;
  const members=this.units.filter((u     )=>u.alive&&u.squad===node.key);
  const to=members.find((u     )=>u!==leader);
  if(!to)continue;
  const line=({
   ADVANCE:'MOVING NOW, BOUND BY PAIRS.',
   DEFEND:'HOLD YOUR ARCS. NOBODY MOVES.',
   SUPPRESS:'RAPID FIRE ON THAT POSITION. KEEP THEIR HEADS DOWN.',
   FLANK:'BREAK RIGHT AND GO. WE HAVE YOU COVERED.',
   ASSAULT:'ASSAULT NOW. MOVE.',
   WITHDRAW:'BREAK CONTACT. FALL BACK ON ME.',
   'ANTI-ARMOR':'ARMOUR FRONT. GET THE LAUNCHER UP.',
   REACT:'CONTACT. TAKE COVER, RETURN FIRE.',
   SECURE:'ON THE OBJECTIVE. ALL ROUND DEFENCE.',
   RESERVE:'GO TO GROUND HERE. WAIT FOR THE WORD.'
  }       )[plan.state];
  if(!line)continue;
  // An order to his own section goes out on the section net, even when the man giving it
  // also happens to be the platoon commander.
  this.transmit({from:leader,to,net:'SQUAD:'+node.key,type:'ORDER',
   priority:plan.state==='WITHDRAW'?'flash':'routine',
   text:`ALL STATIONS ${this.callsign(leader)}, ${line} OUT.`});
 }
};

/* Everything a given listener would hear. `scope` is 'all', a team number, a squad key, or a
   unit id — which is exactly the choice the interface offers. */
P.radioTraffic=function(scope     ,since     ){
 const log=this.radioLog||[];
 const from=since===undefined?-Infinity:since;
 return log.filter((r     )=>{
  // A transmission waiting for a gap in the net has not been heard yet.
  if(r.time>this.time||r.time<=from)return false;
  if(scope===undefined||scope==='all')return true;
  if(typeof scope==='number')return r.team===scope;
  if(typeof scope==='string'&&scope.startsWith('squad:'))return r.net==='SQUAD:'+scope.slice(6)||
   (this.unitById(r.from)&&this.unitById(r.from).squad===scope.slice(6));
  if(typeof scope==='string'&&scope.startsWith('unit:')){const id=Number(scope.slice(5));return r.from===id||r.to===id;}
  return r.net===scope;
 });
};

P.step=function(dt     ){
 if(this.result)return;
 step.call(this,dt);
 if(this.time>=(this.commsAt||0)){this.commsAt=this.time+1.5;this.updateComms();}
};
})(typeof globalThis!=='undefined'?globalThis:this);
