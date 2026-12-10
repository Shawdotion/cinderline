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
 const busy=this.netBusy[net];
 const words=spec.text.trim().split(/\s+/).length;
 const seconds=clamp(words*.38+.55,.8,9);
 let at=this.time;
 if(busy&&this.time<busy.until&&rank<=busy.rank){
  const wait=busy.until-this.time;
  if(wait>(priority==='routine'?4:9))return null;
  at=busy.until+.3;
 }
 this.netBusy[net]={until:at+seconds,rank};
 /* (7.316) A station's words are a man's where the battle has him at its set (spec.by, his person: an aircraft's pilot or
    commander, aircrew.js; a battery's man, fire-support.js), so the record carries his name and voice, and the page says
    them in his army's tongue (voice-live.js finds him by speakerOf). A station nobody speaks for is its callsign, as
    before: until now every one was, so a Zarechye pilot checked in in an American voice. */
 const byU=from.station&&spec.by&&this.unitById&&this.unitById(spec.by.id)===spec.by?spec.by:null;
 const by=byU?(byU.person||(this.ensurePerson?this.ensurePerson(byU):null)):from.station&&spec.by&&spec.by.id!=null?spec.by:null;
 if(by)noteSpeaker(this,by,from.team,byU?byU.id:null);
 const person=by||((!from.station&&this.ensurePerson)?this.ensurePerson(from):null);
 const record={
  id:this.radioSerial++,time:at,net,team:from.team,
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

P.sendCommandMessage=function(from     ,to     ,type     ,payload     ){
 const ok=send.call(this,from,to,type,payload);
 if(!ok)return ok;
 if(type==='REPORT'){
  const what=payload.vehicle?'ARMOUR':'INFANTRY';
  const range=Math.round(dist(from,payload));
  this.transmit({from,to,type:'CONTACT',priority:'priority',
   text:`${this.callsign(to)}, THIS IS ${this.callsign(from)}, CONTACT. ENEMY ${what}, GRID ${this.digits(this.gridOf(payload))}, RANGE ${this.digits(range)} METRES. OVER.`});
 }else if(type==='SITREP'){
  const r=payload.readiness||{};
  const ammo=r.ammo>.6?'GREEN':r.ammo>.25?'AMBER':'BLACK';
  const state=r.pressure>.6?'ENGAGED AND PINNED':r.pressure>.25?'ENGAGED':'NO CONTACT';
  this.transmit({from,to,type:'SITREP',priority:'routine',
   text:`${this.callsign(to)}, THIS IS ${this.callsign(from)}, SITREP. ${this.digits(r.men||0)} EFFECTIVE, AMMUNITION ${ammo}, ${state}. OVER.`});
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
