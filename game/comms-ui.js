/* GENERATED from src/comms-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Listening to the net.

   Pick a scope — every net on the battlefield, one side, one section, or one man — and read
   the traffic. Turn LISTEN on and you hear it: synthesised voice through the link it actually
   came over, so a section commander eight metres away is a shout and the same man relaying
   through a damaged mast at 300 m is barely readable.

   Two deliberate limits. Only one transmission of a side is audible at a time, because a net that
   mixes two stations is a net nobody can read — this is why voice procedure exists. And traffic
   older than a few seconds is never spoken: by the time it would be heard it has been
   overtaken, so it stays in the transcript and off the speaker.
   (Both ears 7.300) Both sides are heard, each in its own half of the head, blue's at the left and
   red's at the right, and the two at once: two nets in two ears are two voices in two places, and
   both can be followed, as a signaller on two nets wears them. Within its half each station is
   where it stands (radio-ears.js). Honest (the director's switch) keeps to our own net. The SOUND panel sets the halves
   (on or off, whose is the left, how a station is placed in its half, how much distance counts) and the radio's level;
   with the halves off the radio is our own net, one line at a time, in both ears alike, as before. */
(function(){
'use strict';

const button=document.createElement('button');
button.id='commsButton';button.textContent='COMMS';
button.title='Listen to and read radio traffic (K)';
document.querySelector('.top-right') .append(button);

const panel=document.createElement('aside');
panel.id='commsPanel';panel.className='hidden tactical-panel';
panel.innerHTML=`<b>NET / RADIO TRAFFIC</b>
<label>Listen to<select id="commsScope"></select></label>
<div class="comms-bar">
 <button id="commsListen" type="button">LISTEN OFF</button>
 <span id="commsSignal">—</span>
</div>
<label>Radio level <input id="radioLevel" type="range" min="0" max="100" value="85"></label>
<button id="radioCheck" type="button">RADIO CHECK · GROUND / AIR</button>
<div id="commsFeed"></div>
<small>Ground FM and aircraft AM have distinct voice, hiss and squelch. Weak links lose syllables.
Only transmitted reports are heard. Offline voices load once; the transcript remains available.
Radio check is a receiver test, separate from battle traffic.</small>`;
document.body.append(panel);

const css=document.createElement('style');
css.textContent=`
#radioButton.on{background:#c3ddc8;border-color:#7ea287;color:#26402f}
#commsPanel{right:14px;top:150px;width:330px}
#commsPanel .comms-bar{display:flex;align-items:center;gap:8px;margin:2px 0 8px}
#commsPanel #commsListen{flex:0 0 auto}
#commsPanel #commsListen.on{background:#c3ddc8;border-color:#7ea287;color:#26402f}
#commsPanel #commsSignal{font:9px/1.4 monospace;color:#5f7c86;letter-spacing:.06em}
#commsFeed{max-height:320px;overflow:auto;border-top:1px solid #c2d2ce;margin-top:4px}
.comms-row{border-bottom:1px solid #d5e0dc;padding:5px 2px;display:grid;
 grid-template-columns:38px 1fr;gap:6px;align-items:baseline}
.comms-row time{font:9px monospace;color:#7b9299}
.comms-row .call{font-weight:bold;letter-spacing:.05em;font-size:10px}
.comms-row .text{display:block;color:#3a5259;line-height:1.45}
.comms-row .meta{font:9px monospace;color:#80969c;letter-spacing:.05em}
.comms-row.flash .call{color:#a8503f}
.comms-row.priority .call{color:#8a6a33}
.comms-row.red{background:#f6efe9}
.comms-row.red .call{color:#9a5c44}
.comms-row.speaking{background:#e2eee4}
.comms-quality{display:inline-block;width:26px;height:4px;background:#cdd8d5;
 vertical-align:middle;margin-left:4px;border-radius:2px;overflow:hidden}
.comms-quality i{display:block;height:100%;background:#6f9a7e}
.comms-quality i.weak{background:#b08a4a}
.comms-quality i.bad{background:#a8584a}
`;
document.head.append(css);

const scopeSelect     =panel.querySelector('#commsScope');
const listenButton     =panel.querySelector('#commsListen');
const feed     =panel.querySelector('#commsFeed');
const signal     =panel.querySelector('#commsSignal');

let listening=false,lastSeen=-Infinity,speaker     =null,rosterKey='',shown=[];
/* (Both ears 7.300) a speaker a side, blue's then red's: speakers[0] is the old speaker */
let speakers       =[];
const stopAll=()=>{for(const sp of speakers)sp.stop();};
/* the two halves as set (the SOUND panel, radio-ears.js prefs): on, each side's net is its own speaker in its own half;
   off, every line is the one speaker's, in both ears alike */
const ears=()=>(window       ).CinderRadioEars||null;
const splitOn=()=>{const RE=ears();return !!RE&&RE.prefs().split;};
const laneOf=(team     )=>splitOn()&&team===1?1:0;
/* the radio's level kept with the sound's settings: the slider starts where it was left */
const SSp=(window       ).CinderSoundscape;
if(SSp&&SSp.prefs&&Number.isFinite(SSp.prefs.radioLevel))(panel.querySelector('#radioLevel')       ).value=String(Math.round(SSp.prefs.radioLevel*100));

function scopeValue(){return scopeSelect.value||'all';}
function scopeArgument(){
 const v=scopeValue();
 if(v==='team:0')return 0;
 if(v==='team:1')return 1;
 return v;
}

function rebuildScopes(){
 const key=sim.operationSeed+':'+sim.squads.map((s     )=>s.key).join(',')+':'+sim.units.length;
 if(key===rosterKey)return;
 rosterKey=key;
 const previous=scopeSelect.value||'team:0';
 scopeSelect.replaceChildren();
 const add=(value     ,label     ,group      )=>{
  const o=document.createElement('option');o.value=value;o.textContent=label;
  (group||scopeSelect).append(o);
 };
 add('all','Everything on the air');
 add('team:0','Blue — all nets');
 add('team:1','Red — intercepted');
 const squads=document.createElement('optgroup');squads.label='Section nets';
 for(const s of sim.squads)add('squad:'+s.key,((window.sideLabel?sideLabel(s.team):(s.team?'RED':'BLUE'))+' ')+s.key+' · '+sim.squadCallsign(s.key),squads);
 scopeSelect.append(squads);
 const people=document.createElement('optgroup');people.label='Individual stations';
 for(const u of sim.units){
  if(u.editorRemoved||!u.alive)continue;
  const person=sim.ensurePerson(u);
  add('unit:'+u.id,sim.callsign(u)+' · '+(person?person.name:u.id),people);
 }
 scopeSelect.append(people);
 if([...scopeSelect.options].some(o=>o.value===previous))scopeSelect.value=previous;
}

function qualityBar(r     ){
 const q=r.quality===null?1:r.quality;
 const cls=r.quality===null?'':q<.35?'bad':q<.6?'weak':'';
 return'<span class="comms-quality"><i class="'+cls+'" style="width:'+Math.round(q*100)+'%"></i></span>';
}

function rowHTML(r     ){
 const t=Math.floor(r.time);
 const link=r.datalink?'DATA':r.quality===null?'VOICE':r.relay?'RELAY':'RADIO';
 /* (Cut off 7.347) a line cut as its man went down: what he got out (comms.ts airSaid) */
 const SC=(window       ).CinderSim&&(window       ).CinderSim.Simulation,cut=!r.datalink&&!!r.stop&&!!SC&&!!SC.airSaid;
 return'<div class="comms-row '+r.priority+(r.team?' red':'')+(r.datalink?' dl':'')+(cut?' cut':'')+'" data-id="'+r.id+'">'+
  '<time>'+String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')+'</time>'+
  '<div><span class="call">'+r.fromCall+'</span> '+
  '<span class="meta">'+r.type+' · '+link+qualityBar(r)+(cut?' · CUT OFF':'')+'</span>'+
  '<span class="text">'+(cut?SC.airSaid(r):r.datalink&&r.data||r.text)+'</span></div></div>';
}

/* The net has its own audio chain, and does not pass through the weapon player's master bus.

   It used to. That bus carries a limiter set for overlapping automatic fire, so every burst
   ducked the voice under it, and the one moment you most need to hear a contact report is the
   moment there is most firing. A radio is in your ear, not in the street: it gets its own gain,
   its own gentle limiter, and goes straight to the output. */
let voiceBus=null;
function ensureSpeaker(){
 if(speaker)return speaker;
 if(typeof enableAudio!=='function')return null;
 enableAudio();
 if(!audio)return null;
 const ac=audio.ac;
 voiceBus=ac.createGain();
 voiceBus.gain.value=1;
 const limiter=ac.createDynamicsCompressor();
 limiter.threshold.value=-4;limiter.knee.value=4;limiter.ratio.value=8;
 limiter.attack.value=.004;limiter.release.value=.2;
 /* (Off his ears 7.291) into his helmet's earphones: in a vehicle's seat with his helmet off, heard from his lap
    (seat-intercom.ts SI.earIn); anywhere else straight on, as before */
 const SIx=(window       ).CinderSeatIntercom;
 voiceBus.connect(limiter);limiter.connect(SIx&&SIx.earIn?SIx.earIn(ac):ac.destination);
 speaker=new CinderRadioVoice.Speaker(ac,voiceBus,{volume:voiceLevel()});
 speakers=[speaker,new CinderRadioVoice.Speaker(ac,voiceBus,{volume:voiceLevel()})];
 const RE=(window       ).CinderRadioEars;if(RE)for(const sp of speakers)sp.route=RE.route;
 return speaker;
}
/* Voice tracks the master slider but sits above it: procedure you cannot read is procedure that
   did not happen, and the slider is usually somewhere near the middle. */
function voiceLevel(){
 const v=Number((document.querySelector('#volume')       ) .value)/100;
 return v*(Number((panel.querySelector('#radioLevel')       ) .value)/100)*1.5;
}

/* ---- the radio is on whether or not the transcript is open --------------------------------

   Listening used to be a control inside a panel, and off by default, so most players never
   heard the net at all — which is a strange way to ship a command model whose whole point is
   that orders are spoken. The toggle now lives in the header beside AUDIO, is remembered, and
   the panel's LISTEN button is a second face of the same switch. */
const radioButton=document.createElement('button');
radioButton.id='radioButton';
radioButton.title='Hear the command net (radio voice)';
document.querySelector('.top-right') .insertBefore(radioButton,button);

function syncRadioButtons(){
 radioButton.textContent=listening?'▮ RADIO ON':'▮ RADIO OFF';
 radioButton.classList.toggle('on',listening);
 listenButton.classList.toggle('on',listening);
 listenButton.textContent=listening?'LISTEN ON':'LISTEN OFF';
}
function setListening(on     ){
 listening=!!on;
 if(listening&&!ensureSpeaker())listening=false;
 if(!listening){stopAll();pending.length=0;SAID.length=0;}
 try{localStorage.setItem('cinderline.radio',listening?'1':'0');}catch(e){}
 syncRadioButtons();
}
radioButton.onclick=()=>setListening(!listening);
listenButton.onclick=()=>setListening(!listening);
/* Remembered between sessions, but never switched on before the player has allowed audio:
   a browser will not start an audio context without a gesture, so the first gesture applies it. */
let wanted=true;
try{wanted=localStorage.getItem('cinderline.radio')!=='0';}catch(e){}
function arm(){
 if(wanted&&!listening&&typeof audioOn!=='undefined'&&audioOn)setListening(true);
 removeEventListener('pointerdown',arm);removeEventListener('keydown',arm);
}
addEventListener('pointerdown',arm);addEventListener('keydown',arm);
syncRadioButtons();

document.querySelector('#volume') .addEventListener('input',()=>{
 for(const sp of speakers)sp.setVolume(voiceLevel());
});
scopeSelect.onchange=()=>{lastSeen=sim.time-4;heardUpTo=sim.time;pending.length=0;stopAll();SAID.length=0;shown=[];feed.replaceChildren();};
(panel.querySelector('#radioLevel')       ) .oninput=(e     )=>{for(const sp of speakers)sp.setVolume(voiceLevel());
 if(SSp&&SSp.setPrefs)SSp.setPrefs({radioLevel:Number(e.target.value)/100});
 const SP=(window       ).CinderSoundPanel;if(SP&&SP.show&&SP.isOpen&&SP.isOpen())SP.show();};
(panel.querySelector('#radioCheck')       ) .onclick=async()=>{
 if(!audioOn)(document.querySelector('#audio')       ) .click();
 setListening(true);await CinderVoiceBank.load(audio.ac);stopAll();
 /* (Both ears 7.300) the ground check in the left ear's half, then the air's in the right's: a receiver test of both
    (with the halves off, both in both ears) */
 const two=splitOn();
 speaker.say('Hawk one, radio check. Loud and clear. Over.',{id:'check-ground',quality:.82,channel:'ground',place:two?{ear:-1,fixed:true}:undefined});
 speaker.say('Talon one, checking in. On station. Over.',{id:'check-air',quality:.72,channel:'aviation',maxWait:20,place:two?{ear:1,fixed:true}:undefined});
 signal.textContent='RECEIVER TEST · '+CinderVoiceBank.status;
};

button.onclick=()=>{
 panel.classList.toggle('hidden');
 panel.classList.remove('ui-dismissed');
 if(!panel.classList.contains('hidden')){rebuildScopes();lastSeen=Math.max(-1,sim.time-25);}
};
addEventListener('keydown',(e     )=>{
 if(e.target&&e.target.matches&&e.target.matches('input,select,textarea'))return;
 if(e.code==='KeyK'&&!e.repeat){e.preventDefault();button.click();}
});

/* Two cursors, because the transcript and the speaker are no longer the same thing. The
   transcript only advances while somebody is reading it; the speaker always advances, so that
   closing the panel does not silence the net. */
let heardUpTo=-Infinity;
let heardSim     =null,pending       =[],wasRunning=false;
/* Out loud 7.0.15 (voices-out.js): what was said face to face or shouted is heard where it was said, not here. */
const enqueue     =(r     )=>{if(!listening||!audioOn)return;if(window.CinderVoicesOut&&CinderVoicesOut.takes(r))return;pending.push({...r,received:performance.now()});if(pending.length>24)pending.shift();};
/* (On air 7.296) What the speakers are saying now, for the Pulse (director.js): each line played, the transmission it
   says, and when it sounds on the audio clock (a live line's own start and length once its voice has made it,
   voice-live.js; until then it is not yet heard). (Both ears 7.300) A list: a line a side at most. */
const SAID       =[];
function saying(){
 if(!speaker||!listening||!audioOn||!SAID.length)return[];
 const t=speaker.ctx.currentTime,out       =[];
 for(let i=SAID.length-1;i>=0;i--){const o=SAID[i].out;if(!o.dropped&&!o.pending&&o.at<=t&&t<o.at+o.duration&&!out.includes(SAID[i].rec))out.push(SAID[i].rec);}
 return out;
}
/* (Keyed 7.327) How loud the line of transmission id is in the player's ears now, 0 to 1 (radio-voice.ts levelTrack: the
   sound itself, by the audio clock), or null when it is not being played. */
function level(id     ){
 if(!speaker||!listening||!audioOn)return null;
 const t=speaker.ctx.currentTime,RV=(window       ).CinderRadioVoice,hz=RV&&RV.LEVEL?RV.LEVEL.hz:50;
 for(let i=SAID.length-1;i>=0;i--){const o=SAID[i].out;if(SAID[i].rec.id!==id||o.dropped||o.pending||!o.env)continue;
  if(t<o.at||t>=o.at+o.duration)return null;
  const k=Math.floor((t-o.at)*hz);return k<o.env.length?o.env[k]:0;}
 return null;
}
window.CinderRadio={enqueue,get listening(){return listening&&audioOn;},stop(){stopAll();pending.length=0;SAID.length=0;},setListening,saying,level};

/* (7.316) The net's traffic and, where a side fields frames, its datalink's (machines-mind.ts datalinkTraffic): shown
   decoded in the transcript, heard as the modem bursts they are (radio-voice.ts renderBurst). */
function traffic(scope     ,since     ){
 const a=sim.radioTraffic(scope,since),d=sim.datalinkTraffic?sim.datalinkTraffic(scope,since):[];
 return d.length?a.concat(d).sort((x     ,y     )=>x.time-y.time):a;
}
function pollTranscript(){
 if(panel.classList.contains('hidden')||panel.classList.contains('ui-dismissed'))return;
 if(!sim.radioTraffic)return;
 rebuildScopes();
 const fresh=traffic(scopeArgument(),lastSeen);
 if(fresh.length){
  lastSeen=Math.max(lastSeen,...fresh.map((r     )=>r.time));
  for(const r of fresh){
   feed.insertAdjacentHTML('afterbegin',rowHTML(r));
   shown.push(r.id);
  }
  while(feed.children.length>60)feed.lastElementChild .remove();
 }
 /* (Cut off 7.347) a line shown before its man went down: what he got out */
 if(feed.children.length&&sim.radioLog){
  const by=new Map();for(const r of sim.radioLog)if(r&&r.stop)by.set(r.id,r);
  if(by.size)for(const el of Array.from(feed.children)         ){
   if(el.classList.contains('cut')||el.classList.contains('dl'))continue;
   const r=by.get(Number(el.dataset.id));if(r)el.outerHTML=rowHTML(r);
  }
 }
 if(!listening)signal.textContent=sim.radioLog?sim.radioLog.length+' TRANSMISSIONS LOGGED':'—';
}

/* What the player hears. Scoped to his own side unless the transcript is open on something
   else: intercepting the enemy's net by default would be omniscience with extra steps.
   (Both ears 7.300) Both sides unless Honest is on (director.js) or the halves are off (the SOUND
   panel): watching both sides fight, the player hears both talk, and the ear says whose net it is.
   (Word of command 7.380) In a man's body, through his eyes or in the player's hands, the ears are his: what his own sets
   receive of his side's net (Simulation.radioManHears: his personal radio and his VHF manpack, worked from where he
   stands), in both ears as an earpiece and a headset are, and nothing of the other side's; a man with no set hears no net
   at all. What is said round him is heard where it is said (voices-out.js), as it always was. The halves, the scope and
   Honest are for the ear above the battle. */
function pollVoice(){
 const warActive=!!window.CinderWarUI?.isOpen?.();
 const running=audioOn&&listening&&(warActive?!CinderWarUI.api.paused:!paused);
 if(!running){if(wasRunning){stopAll();pending.length=0;SAID.length=0;}wasRunning=false;return;}
 wasRunning=true;
 if(!speaker||!sim.radioTraffic)return;
 if(heardSim!==sim){heardSim=sim;heardUpTo=sim.time-1;pending.length=0;stopAll();SAID.length=0;lastSeen=-Infinity;feed.replaceChildren();}
 const DUI=(window       ).CinderDirectorUI,honest=!!(DUI&&DUI.UI&&DUI.UI.honest);
 const SIx=(window       ).CinderSeatIntercom,seat=SIx&&SIx.seat?SIx.seat(sim):null;
 const body=seat?null:bodyNow();
 const two=splitOn()&&!body,scope=body?body.team:panel.classList.contains('hidden')||panel.classList.contains('ui-dismissed')?(honest||!two?0:'all'):scopeArgument();
 if(body!==lastBody){lastBody=body;if(body){pending=pending.filter(p=>p.team===body.team);}}
 if(heardUpTo===-Infinity)heardUpTo=sim.time-1;
 const fresh=warActive?[]:traffic(scope,heardUpTo);
 if(fresh.length)heardUpTo=Math.max(heardUpTo,...fresh.map((r     )=>r.time));
 for(const r of fresh)if(sim.time-r.time<8)enqueue(r);
 /* At most one transmission is synthesised per poll. Rendering is 40-60 ms of main thread
    each, and a busy net delivering four at once would be a quarter of a second of stall for
    traffic that is going to queue behind itself anyway. Priority decides which one, so a
    contact report is not dropped in favour of an acknowledgement that arrived with it.
    (Both ears 7.300) Each side's net waits only for its own ear: a line of a side whose speaker
    is still saying the last waits its turn, and the other side's goes ahead of it. */
 const rank     ={flash:0,priority:1,routine:2};
 pending=pending.filter(r=>performance.now()-r.received<(r.priority==='routine'?6000:16000));
 const now=speaker.ctx.currentTime,free=[0,1].map(i=>!!speakers[i]&&speakers[i].playingUntil<=now+.2);
 if(!pending.length||!free[0]&&!free[1])return;
 pending.sort((a,b)=>(rank[a.priority]??2)-(rank[b.priority]??2)||a.received-b.received);
 /* (His set 7.289) Looking from a vehicle's seat (seat-intercom.js) the earphones are a crewman's, and his helmet is wired
    to his crew's intercom and to his vehicle's own set, the Harrier in its hull (and in his ear his own personal radio, if
    the battle gives him one): what he hears of the net is what those sets receive (Simulation.radioNetHears, radio-net.js), each transmission as it reaches the set over the battle's
    ground from where it was sent, its carrier over the noise there for the radio chain (a weak link's squelch, fades and
    clicks are the chain's), and nothing of a net they are not on (a section's personal radios when he has none, a battery's
    or an aircraft's net, the other side's) or of a link too weak to open its squelch. The lines are for his own ears (made
    before the world's shouts, voice-worker.js), and lie under his crew's calls as they come, as both do in a crewman's
    helmet. Out of a seat, the side's net as before. */
 /* (the man in the seat, for the personal radio the battle gives him, if it does: it rides in the vehicle with him) */
 const c=seat&&sim.stationCrew?sim.stationCrew(seat.v,seat.station):null,his=seat?{v:seat.v,u:c&&c.unitId!=null?sim.unitById(c.unitId):null}:null;
 for(const sp of speakers)sp.ear=!!seat||!!body;
 let pick     =null,h     =null;
 for(let i=0;i<pending.length;){
  const p=pending[i];
  if(!free[laneOf(p.team)]){i++;continue;}
  pending.splice(i,1);
  h=his&&sim.radioNetHears?sim.radioNetHears(p,his):body&&sim.radioManHears?sim.radioManHears(p,body):null;
  if(h&&!h.heard){HIS.not[h.why]=(HIS.not[h.why]||0)+1;hisLog({id:p.id,t:sim.time,said:p.time,from:p.from,net:p.net,set:h.net,why:h.why,snr:h.snr});continue;}
  pick=p;break;
 }
 if(!pick)return;
 const q=h?h.quality:pick.quality,relay=h?h.relay:pick.relay;
 // Speak it only while it is still current. A transmission that has been overtaken is
 // transcript, not traffic.
 const side=laneOf(pick.team);
 const played=speakers[side].say(pick.datalink&&pick.data||pick.text,{
  id:pick.voiceId,name:pick.fromName,from:pick.from,priority:pick.priority,take:pick.id%3,
  quality:q,relay,cn:h&&h.why!=='self'?h.snr:undefined,stress:pick.stress,maxWait:1,channel:pick.channel,
  gain:pick.datalink?.6:pick.priority==='flash'?1:pick.priority==='priority'?.95:.88,
  /* (Both ears 7.300) his side's half, where he stands (radio-ears.js; a seat's helmet keeps it in both ears) */
  place:two?{team:pick.team,from:pick.from}:undefined,rec:pick
 });
 if(h)hisLog({id:pick.id,t:sim.time,said:pick.time,from:pick.from,net:pick.net,set:h.net,why:h.why||'heard',snr:h.snr,readable:h.readable,relay,played:!!played,text:pick.text});
 if(played){signal.textContent=(pick.datalink?'DATA':q===null?'VOICE':relay?'RELAY '+Math.round(q*100)+'%':'RADIO '+Math.round(q*100)+'%')+' · '+pick.fromCall+(seat||!two?'':ears().sideOf(pick.team)<0?' · LEFT':' · RIGHT');
  SAID.push({rec:pick,out:played});if(SAID.length>6)SAID.shift();cutOne(SAID[SAID.length-1]);}
}
/* ---- (Cut off 7.347) A LINE CUT AS ITS MAN GOES DOWN -------------------------------------------------------------------
   A line the speakers say is a copy of the battle's record, made as it was heard; the battle's own record of it (found by
   its id) says if its man went down saying it (comms.ts radioCutLine: stop). Each line playing is looked at twenty times a
   second, and one whose man is down is cut where the battle cut it, by the share of its words said (its voice, its key's
   hold and its set's squelch after: voice-live.ts cutLive, radio-voice.ts cutOld). A battle fought in a worker sends its
   log after its men, so a man of the field seen down before his record says so is cut by the battle's own rule for it
   (radioCutPlan, as far as the page's battle has it), at the share his words had reached when he was seen. A line the
   hands put down for something more pressing (hands.ts radioYield: its time gone, to be said again) is cut where it was,
   his key let go at once. A line still waiting to be played whose words were never said is not played. */
const CUT={n:0,seen:0,rule:{hold:.2,putDown:.08}};
function liveOf(id     ){const L=sim&&sim.radioLog;if(!L)return null;for(let i=L.length-1;i>=0;i--)if(L[i]&&L[i].id===id)return L[i];return null;}
function cutPlanOf(rec     ,live     ){
 const SC=(window       ).CinderSim&&(window       ).CinderSim.Simulation,M=SC&&SC.airSpeech||{lead:.3,tail:.25};
 if(rec.datalink||!Number.isFinite(rec.time)||SC&&SC.radioCut&&SC.radioCut.on!==true)return null;
 const into=sim.time-rec.time,secs=rec.seconds||1,voice=rec.kind==='voice'||rec.quality===null;
 let st=live&&live.stop;
 if(!st&&live&&!Number.isFinite(live.time)&&!live.cut&&into>=0&&into<secs-M.tail)st={at:into,hold:voice?0:CUT.rule.putDown,why:'put down',struck:null,breath:null};
 if(!st){
  const u=rec.man&&sim.unitById?sim.unitById(rec.from):null;
  if(!rec.man||u&&u.alive||!(into>=0&&into<secs-M.tail))return null;
  const p=typeof sim.radioCutPlan==='function'?sim.radioCutPlan(rec,u):{hold:CUT.rule.hold,why:u?'down':'gone',struck:null,breath:null};
  st={at:into,hold:voice?0:p.hold,why:p.why,struck:voice?null:p.struck,breath:voice?null:p.breath};CUT.seen++;
 }
 const talk=Math.max(.2,secs-M.lead-M.tail),x=(st.at-M.lead)/talk;
 return{frac:Math.max(0,x),lead:x>0?1:Math.min(1,Math.max(0,st.at)/M.lead),hold:st.hold||0,struck:st.struck,breath:st.breath,why:st.why,
  seed:(Math.imul((rec.id|0)+1,2654435761)^Math.imul((rec.from|0)+7,40503))>>>0};
}
function cutOne(e     ){
 const o=e.out;if(!o||o.dropped||o.cutPlan||o.cutDone||typeof o.cut!=='function')return;
 const plan=cutPlanOf(e.rec,liveOf(e.rec.id));
 if(plan){o.cut(plan);CUT.n++;}
}
function cutCheck(){
 if(!sim||!sim.radioLog)return;
 for(const e of SAID)cutOne(e);
 if(pending.length)pending=pending.filter(p=>{const L=liveOf(p.id);return!(L&&(L.cut||L.dropped||!Number.isFinite(L.time)));});
}
setInterval(cutCheck,50);
(window       ).CinderRadio.cutOff=CUT;
/* (His set 7.289) what the seat's set made of the net: the lines not heard, by why, and each line it took (for the measures) */
const HIS     ={not:{},log:[]};
/* (Word of command 7.380) the man whose ears the player has: looked through (pov.js) or taken (pov-control.js), on foot or
   sat in a cabin; null above the battle and in a vehicle's seat (the seat's set, above) */
let lastBody     =null;
function bodyNow(){
 const GLp=(window       ).CinderGL&&(window       ).CinderGL.pov,PV=(window       ).CinderPOV;
 const t=GLp&&PV&&PV.active&&PV.active()?GLp.target:null;
 return t&&!t.vehicle&&!t.zombie&&t.team!=null?t:null;
}
const hisLog=(x     )=>{HIS.log.push(x);if(HIS.log.length>400)HIS.log.splice(0,HIS.log.length-400);};
(window       ).CinderRadio.hisSet=HIS;
setInterval(pollTranscript,320);
setInterval(pollVoice,260);

if(window.CinderPanels)window.CinderPanels.register({id:'comms',el:panel,label:'Radio traffic'});
})();
