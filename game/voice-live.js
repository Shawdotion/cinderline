/* GENERATED from src/voice-live.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Spoken 7.279 — the live voice in the page: whose voice it is (his, from his name and his body), how he says it (his
   moment, read off the battle as he speaks) and the worker that says it (voice-worker.js, the model voice-model.js).

   HIS VOICE   One man, one voice, wherever he is heard: shouting in the street (voices-out.js), on the net
               (comms-ui.js), in a cabin's headsets. Seeded by his name, as his talent, heart and body are (people.js;
               the heart's dice are dealt under it): two of the eight base voices blended for the sound of him, the
               better-made voices drawn more often (Kokoro's own grades of its voices: michael, fenrir and puck the
               best of the eight, adam the weakest), one or two for his timing and tune; his calm pitch from the spread
               of men's speaking voices (a median of 112 Hz and a spread of 2.2 semitones, EST after Titze 1994), a
               tall man's a little lower (half a semitone for 10 cm over 1.75 m, EST: stature and a man's pitch go
               together only weakly); his habitual pace, pauses and pitch movement each a few per cent his own.
   HIS MOMENT  Read off the battle when the line is asked for, a fraction of a second after he said it:
                 arousal A  his heart's rate less what work gives it (heart.js arousalBpm), from the "working" zone (90)
                            to "tunnel vision" (175); where the battle keeps no heart for him, his stress and the fire
                            he is under
                 breath D   what his body is doing (effort.js: metabolic watts M) from an easy walk's 350 W, none of his
                            breath to spare at 1.3 times the critical power he can keep up (CP, about 80 % of his best:
                            a man near CP talks in short phrases, the talk test's breaking point), or what he has spent
                            of his store over CP and not got back (W'), whichever is worse
                 composure C his nature's composure and his training, a little more of the first (people.js)
                 effort E   dB over a normal voice: the battle's level for a call in the world (voices-out.js, with its
                            Lombard rise); on the net, the Lombard rise of the noise at his ear (the street round him,
                            or the hold, cab or cockpit he sits in, under what he has over his ears), a little more
                            for a net (3 dB, EST: a man on a radio speaks up and clearly), and what arousal makes a man
                            do to a radio: shout into it (8 dB at full arousal with no composure, 2 with it; EST)
   HIS RADIO   What his line goes through to reach the headset (radio-chain.js): the set of the net it is on (an
               aviation net's AM set; a ground net's, in cipher as most armies' are; an aircraft's intercom), his mic
               (a boom on a headset or a helmet: aircrew, a vehicle's crew, a man with electronic ear defenders; a
               handset's for the rest), the noise round him at it (the hold, cab or rotor he is in, by the battle's own
               figures where it has them; the street's reports round him), and the link's quality from the net.
   The model turns these into his pitch, tune, pace, pauses, brightness, tremor and breathing (voice-model.js); nothing
   here writes to the battle.

   Loaded only when the page's sound is first switched on: about 120 MB of model and a quarter of a minute of the worker
   setting it up, after which every voice in the battle is this one; until then, and wherever the worker fails, the
   old voices speak as they did. CinderVoiceLive.on = false (or ?voice=old in the address) keeps the old ones. */
(function(root){
'use strict';
const clamp=(v        ,a        ,b        )=>v<a?a:v>b?b:v;
const F     ={
 voice:{hz:112,sd:2.2,perM:5,stature:1.75,             // Hz, semitones, semitones a metre, m (EST, above)
  tractBody:.35,tractSd:.05,                           // his tract: a third of his height's share, 5 % his own (below)
  /* (No drawl 7.343, decided 2026-12-11) his habitual pace's least, .88 at the median pitch and .02 more for each
     semitone his calm pitch sits over it: a high voice drawled reads as sluggish, so the highest (155 Hz) is never
     slower than the average man (.99) */
  pace:{sd:.05,lo:.88,hi:1.12,per:.02}},
 bases:{am_michael:3,am_fenrir:3,am_puck:3,am_echo:2,am_eric:2,am_liam:2,am_onyx:2,am_adam:1},
 basesGB:{bm_george:3,bm_lewis:3,bm_daniel:2,bm_fable:2},   // (2 Dec) Kokoro's British men: the men taught British, or born to it
 throats:{ru:'ru',uk:'ru',de:'de'},                   // (2 Dec) a first tongue's model (voice-model.js models); the rest Kokoro's own
 throatBases:{ru:'dima',de:'thorsten'},               // the base voice each of those models knows (its one man)
 /* (7.322) Kokoro's Spanish, Italian and Portuguese men: the sound and tune of a Romance tongue, for the men of
    Haute-Grève and the valleys (no French man is in Kokoro); one of them with one of his English bases for his sound */
 basesRomance:{em_alex:1,im_nicola:1,pm_alex:1},
 romance:{fr:1,rm:1},
 heart:{from:90,to:175},                              // a minute: heart.js zones "working" and "tunnel vision"
 stress:{stress:.8,fire:.4},                          // where no heart: arousal from his stress and the fire on him
 breath:{from:350,top:1.3,spent:.7},                  // W metabolic: an easy walk's; the share of CP that leaves no breath; the store's share
 radio:{loose:18,held:3,flash:3,base:3,street:45},    // dB: into a radio at full arousal (the scream: 2 Dec, was 8); a flash call; on any net; the quiet street
 lombard:{from:50,per:.5},                            // dB(A) at his ear: as voices-out.js's rule (EST)
 nets:{ground:'secure',aviation:'aviation',intercom:'intercom'},  // radio-chain.js's set for each channel
 keep:96,keepBytes:16e6,stale:4                       // lines kept and their bytes; s: a line later than this is dropped
};
const VL     =root.CinderVoiceLive={state:'off',ready:false,on:true,error:null,F,log:null,
 stats:{asked:0,said:0,cached:0,failed:0,dropped:0,stale:0,ms:0,maxMs:0,load:null}};
try{if(typeof location!=='undefined'&&/[?&]voice=old\b/.test(location.search))VL.on=false;}catch(e){}

function hash(s        ){let n=2166136261;for(let i=0;i<s.length;i++){n^=s.charCodeAt(i);n=Math.imul(n,16777619);}return n>>>0;}
function rng(seed        ){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function normal(r            ){const u=Math.max(1e-9,r()),v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
function draw(r            ,not         ,bases      ){
 const list=Object.entries(bases||F.bases).filter(e=>e[0]!==not)                     ;
 let t=0;for(const e of list)t+=e[1];let x=r()*t;
 for(const e of list){x-=e[1];if(x<=0)return e[0];}
 return list[list.length-1][0];
}

/* ---- his voice -------------------------------------------------------------------------------------------------- */
/* name: what keys him (his name; an id where he has none); body: his physique, where the battle has made it. */
VL.voiceOf=function(name     ,body      ){
 const key=String(name),r=rng(hash(key+':voice'));
 const a=draw(r),b=draw(r,a),w=.3+.4*r();
 const c=draw(r);let prosody       =[[c,1]];
 if(r()<.4){const d=draw(r,c),v=.5+.3*r();prosody=[[c,v],[d,1-v]];}
 let st=F.voice.sd*normal(r);
 if(body&&body.stature>0)st-=F.voice.perM*(body.stature-F.voice.stature);
 const hz=clamp(F.voice.hz*Math.pow(2,st/12),85,155),P=F.voice.pace;
 /* (No drawl 7.343) the higher his voice, the higher his least pace (above) */
 const least=Math.max(P.lo,P.lo+P.per*12*Math.log2(hz/F.voice.hz));
 return{key,timbre:[[a,w],[b,1-w]],prosody,hz,
  pace:clamp(1+P.sd*normal(r),least,P.hi),pauses:clamp(.9+.12*normal(r),.65,1.15),range:clamp(1+.1*normal(r),.8,1.25),
  breathy:.25+.35*r(),click:.1+.35*r(),
  /* (2 Dec) his hoarseness (voice-model.js rasp): most men's voices clear, a few rough (a cube of the draw) */
  rasp:Math.pow(r(),3),
  /* (2 Dec) his vocal tract, as a share of the average man's (17 cm, EST after Stevens 1998), which sets his formants
     (voice-model.js HIS TRACT): a tall man's a little longer, but height says little of it among grown men (EST: about a
     third of the share, Pisanski et al. 2014 found formants and height only weakly linked), the rest his own (5 %) */
  tract:clamp((1+F.voice.tractBody*((body&&body.stature>0?body.stature:F.voice.stature)/F.voice.stature-1))*(1+F.voice.tractSd*normal(r)),.85,1.18)};
};
/* (2 Dec) HIS THROAT (voice-model.js models), from his tongue: a man whose first tongue is Russian or Ukrainian is said by
   kokoro-ru, its one man's sound and tune (his own pitch, pace, pauses, range and hoarseness still his); (7.322) a man
   whose first tongue is German by Thorsten-Voice/Kokoro, its one man's, the same way; a man taught his English British,
   or born to it, by Kokoro's British men, drawn as the American are (his own by his name); a man of Haute-Grève or the
   valleys by a Romance man of Kokoro's; everyone else as before. A man of another throat keeps his Kokoro blend for the
   lines said before it has loaded. */
VL.fit=function(v     ){
 const t=v&&v.tongue;if(!t)return v;
 if(t.base==='gb'||t.region==='sco'||t.region==='nbe'){
  const r=rng(hash(v.key+':gb')),a=draw(r,undefined,F.basesGB),b=draw(r,a,F.basesGB),w=.3+.4*r();
  v.timbre=[[a,w],[b,1-w]];v.prosody=[[draw(r,undefined,F.basesGB),1]];
 }
 /* (7.322) a man of Haute-Grève or the valleys: a Romance man's sound half or more of his (with one of the English
    bases he had), and a Romance man's tune */
 if(F.romance[t.l1]){
  const r=rng(hash(v.key+':romance')),a=draw(r,undefined,F.basesRomance),w=.5+.3*r();
  v.timbre=[[a,w],[v.timbre[0][0],1-w]];v.prosody=[[draw(r,undefined,F.basesRomance),1]];
 }
 const m=F.throats[t.l1],b=F.throatBases[m];
 if(m&&b){v.model=m;v.models={[m]:{timbre:[[b,1]],prosody:[[b,1]]}};}
 return v;
};
/* The man behind a unit, a person or a bare key: his voice, and his tongue. */
VL.who=function(s     ,u     ,fallback      ){
 const p=u&&(u.person||(s&&s.ensurePerson?s.ensurePerson(u):null));
 const key=p&&(p.nameKey??p.name)?p.nameKey??p.name:fallback!=null?fallback:u?u.id:'?',v=VL.voiceOf(key,u&&u.physique);
 v.tongue=VL.tongueOf(s,u,v.key);
 return VL.fit(v);
};
/* (7.316) A man the battle has as a person and a side but not as a unit on the field (aircrew.js, a battery's signaller
   off the map, comms.js speakerOf): his voice keyed by his name as any man's (nameKey: the name his dice were dealt
   under), his body from his person as aircrew's is drawn, his tongue from his people and his army's net. */
VL.ofPerson=function(s     ,p     ,team     ){
 const AC=(root       ).CinderAircrew,VT=root.CinderVoiceTongue;
 let body     =null,army     =null;
 try{body=AC&&AC.bodyOf&&s?AC.bodyOf(s,team,p):null;}catch(e){}
 try{army=s&&s.factionKey?s.factionKey(team):null;}catch(e){}
 const v=VL.voiceOf(p.nameKey??p.name??p.id,body);
 v.tongue=VT?VT.of(p,army,v.key):null;
 return VL.fit(v);
};
/* HIS TONGUE (voice-tongue.js): the language his army's net speaks and the English his people taught him. A station
   with no man behind it speaks as a western man (since 7.316 an aircraft's crew and a battery's man speak for theirs:
   VL.ofPerson). */
VL.tongueOf=function(s     ,u     ,key     ){
 const VT=root.CinderVoiceTongue;if(!VT)return null;
 const p=u&&(u.person||(s&&s.ensurePerson&&!u.vehicle?s.ensurePerson(u):null));
 let army     =null;
 try{if(u&&s){const F=s.kitFactionOf?s.kitFactionOf(u):null;army=F&&F.key||(s.factionKey?s.factionKey(u.team):null);}}catch(e){}
 return VT.of(p,army,key);
};
/* What he says in his tongue: the line in his net's language where it has one (the transcript stays English), and
   his pace, pauses and tune for the language he says it in. (7.322) aloud: said out loud, where a section with a
   language of its own hears its own (VT.say). */
VL.said=function(text        ,voice     ,loose         ,air          ,aloud          ){
 const VT=root.CinderVoiceTongue,t=voice&&voice.tongue;
 if(!VT||!t)return{text,voice,own:false};
 const said=VT.say(text,t,loose,air,aloud),k=VT.prosody(t,said.own);
 return{text:said.text,own:said.own,voice:{...voice,pace:(voice.pace||1)*k.pace,pauses:(voice.pauses||1)*k.pauses,range:(voice.range||1)*k.range}};
};

/* (2 Dec) An outburst (oaths.js) in his own tongue: what his first language swears with, whatever his net speaks. */
VL.oaths=function(oath     ,voice     ){
 const VT=root.CinderVoiceTongue,t=voice&&voice.tongue;
 return{text:VT&&VT.oaths?VT.oaths(t,oath,voice&&voice.key):'Shit!',own:true,voice};
};
/* (7.316) What he says to his mates (chatter.js), in his tongue: in his own first language to a mate who shares it (the
   mate's tongue found as his own is), else his net's. Null when the book has nothing for it. */
VL.chatter=function(c     ,voice     ,s      ){
 const VT=root.CinderVoiceTongue,t=voice&&voice.tongue;
 if(!VT||!VT.chatter||!c)return null;
 let to     =null;
 try{const v=c.to!=null&&s&&s.unitById?s.unitById(c.to):null;if(v&&v.person&&!v.vehicle)to=VL.tongueOf(s,v,v.person.nameKey??v.person.name);}catch(e){}
 const r=VT.chatter(t,c,voice&&voice.key,{to});
 if(!r)return null;
 const k=VT.prosody(t,r.own);
 return{text:r.text,own:r.own,voice:{...voice,pace:(voice.pace||1)*k.pace,pauses:(voice.pauses||1)*k.pauses,range:(voice.range||1)*k.range}};
};
/* (2 Dec) To get a mate's eye (oaths.js heyFor): his word for it and the mate's name, in the line's language. */
VL.hey=function(h     ,voice     ){
 const VT=root.CinderVoiceTongue,t=voice&&voice.tongue;
 return VT&&VT.hey?VT.hey(t,h&&h.name,voice&&voice.key):'Hey, '+(h&&h.name||'')+'!';
};

/* ---- his moment ------------------------------------------------------------------------------------------------- */
VL.momentOf=function(s     ,u     ,extra      ){
 extra=extra||{};
 const p=u&&(u.person||(s&&s.ensurePerson&&!u.vehicle?s.ensurePerson(u):null));
 let A     =null;
 if(u&&s&&s.arousalBpm&&u.bpm>0)A=clamp((s.arousalBpm(u)-F.heart.from)/(F.heart.to-F.heart.from),0,1);
 if(A==null)A=clamp(F.stress.stress*((p&&p.stress)||extra.stress||0)+F.stress.fire*((u&&u.suppression)||0),0,1);
 if(extra.arousal!=null)A=Math.max(A,clamp(extra.arousal,0,1));
 const S=root.CinderSim&&root.CinderSim.Simulation,cp=(S&&S.effortModel&&S.effortModel.cp)||1050;
 const M=u&&u._effortW>0?u._effortW:0;
 const D=clamp(Math.max((M-F.breath.from)/(F.breath.top*cp-F.breath.from),F.breath.spent*((u&&u.fatigue)||0)),0,1);
 const C=p&&p.traits?clamp(.55*(p.traits.composure??.5)+.45*(p.training??.5),0,1):extra.composure!=null?extra.composure:.5;
 return{effort:extra.effort||0,arousal:A,breath:D,composure:C};
};
/* On the net: the noise around him raises his voice (the Lombard rise, as voices-out.js reads it at his place), and
   arousal makes a man shout into a radio, much less a composed one. */
VL.radioEffort=function(s     ,u     ,m     ,priority      ,R      ){
 const VO=root.CinderVoicesOut,RC=root.CinderRadioChain;
 let lomb=0;
 if(R&&R.place&&R.place!=='open'&&RC)lomb=Math.max(0,RC.placeAtEar(R.place,R.il)-F.lombard.from)*F.lombard.per;
 else if(VO&&VO.lombardAt&&u&&s)lomb=VO.lombardAt(s,u.x,u.y);
 return F.radio.base+lomb+m.arousal*(F.radio.loose*(1-m.composure)+F.radio.held*m.composure)+(priority==='flash'?F.radio.flash:0);
};
/* HIS RADIO: the set, the mic, where he is and what is over his ears (above). from: the net's station id (an
   aircraft's is its id and ':air', comms.js). */
VL.radioOf=function(s     ,u     ,opt     ){
 const from=String(opt.from??''),ch=opt.channel||'ground',set=F.nets[ch]||F.nets.ground;
 const S=root.CinderSim&&root.CinderSim.Simulation,K=S&&S.earKinds;
 let place='open',mic='handset',il     =null,openDb     =null;
 if(/:air$/.test(from)){
  const id=from.replace(/:air$/,'');
  place=s&&(s.aew||[]).some((w     )=>w&&String(w.id)===id)?'hold':'rotor';mic='boom';il=K&&K.aircrew?K.aircrew.il:null;
 }else if(u){
  const ear=S&&S.earProtectorSpec?S.earProtectorSpec(u,s):null;il=ear?ear.il:null;
  if(u.aboardAew!=null){place='hold';mic='boom';}
  else if(u.crewOf!=null||u.mounted!=null){
   const id=u.crewOf??u.mounted;
   if(s&&s.rotorById&&s.rotorById(id)){place='rotor';mic='boom';}
   else{
    /* (In the hull 7.286) in the hull's own noise, from its engine and tracks as they are (vehicle-voice.js inside), and
       on his own microphone: the boom of a crewman's helmet, the throat microphone of every other crew head
       (crew-intercom.js CI.boom); a man riding in the back on his own set, as he would be outside */
    const v=s&&s.entity?s.entity(id):null,VV=root.CinderVehicleVoice,CI=S&&S.crewIntercomModel;
    place=(v&&v.vehicle&&VV&&VV.inside&&VV.inside(s,v))||'vehicle';
    mic=u.crewOf!=null?(CI&&CI.boom&&!CI.boom[u.headgear]?'throat':'boom'):ear&&/^(electronic|inear|crew|aircrew)$/.test(ear.kind)?'boom':'handset';
   }
  }
  else{
   /* (Press to talk 7.415) a man with a headset talks into its boom, whatever is in his ears */
   const TK=S&&S.talkKitOf?S.talkKitOf(u,s):null;
   if(TK&&TK.headset||ear&&/^(electronic|inear|crew|aircrew)$/.test(ear.kind))mic='boom';
   const VO=root.CinderVoicesOut;openDb=Math.max(F.radio.street,VO&&VO.noiseAt&&s?VO.noiseAt(s,u.x,u.y):0);
  }
 }
 return{set,mic,place,openDb,il};
};

/* ---- the worker ------------------------------------------------------------------------------------------------- */
let worker     =null,serial=0;
const waiting=new Map            (),PENDING=new Map            (),KEPT=new Map            ();let keptBytes=0;
const clock=()=>typeof performance!=='undefined'?performance.now():Date.now();
function keep(key        ,r     ){
 const was=KEPT.get(key);if(was){KEPT.delete(key);keptBytes-=was.data.byteLength;}
 KEPT.set(key,r);keptBytes+=r.data.byteLength;
 while(KEPT.size>F.keep||KEPT.size>1&&keptBytes>F.keepBytes){const k=KEPT.keys().next().value          ;keptBytes-=KEPT.get(k).data.byteLength;KEPT.delete(k);}
}
function fail(why        ){
 VL.state='failed';VL.ready=false;VL.error=why;
 for(const w of waiting.values())w.reject(new Error(why));waiting.clear();
 try{worker&&worker.terminate();}catch(e){}worker=null;
}
VL.start=function(){
 if(worker||!VL.on||VL.state==='failed')return worker;
 if(typeof Worker==='undefined'||typeof document==='undefined')return null;
 try{
  const tag     =[...document.querySelectorAll('script[src]')].find((t     )=>/(^|\/)voice-live\.js([?#]|$)/.test(t.src));
  const base=tag?tag.src.replace(/voice-live\.js.*$/,''):new URL('./',document.baseURI).href;
  worker=new Worker(base+'voice-worker.js');
  VL.state='loading';VL.t0=clock();
  worker.onmessage=(e     )=>{
   const d=e.data||{};
   if(d.type==='status'){
    VL.stats.load={...(d.stats&&d.stats.load||{}),page:clock()-VL.t0,ep:d.stats&&d.stats.ep,gpuError:d.stats&&d.stats.gpuError};
    if(d.state==='ready'){VL.state='ready';VL.ready=true;}else fail(d.error||'the voice worker failed');
    return;
   }
   const w=waiting.get(d.id);if(!w)return;waiting.delete(d.id);
   if(d.type==='done'&&w.chain){w.resolve({wet:d.wet,chain:d.chain});return;}
   if(d.type==='done'){
    const r     ={data:d.audio,sr:d.sr,words:d.words,info:d.info,ms:clock()-w.t0};
    VL.stats.said++;VL.stats.ms+=r.ms;VL.stats.maxMs=Math.max(VL.stats.maxMs,r.ms);keep(w.key,r);
    if(VL.log)VL.log.push({text:w.text,key:w.key,ms:Math.round(r.ms),seconds:+(r.data.length/r.sr).toFixed(2),knobs:d.info&&d.info.knobs,stages:d.info&&d.info.ms,man:w.note,chain:d.chain||null});
    w.resolve(d.wet?{...r,wet:d.wet,chain:d.chain}:r);
   }else if(d.type==='dropped'){VL.stats.dropped++;w.reject(new Error('dropped'));}
   else{VL.stats.failed++;VL.stats.lastError=String(d.error||'').slice(0,400)+' | '+String(w.text||'').slice(0,80);w.reject(new Error(d.error||'the line failed'));}
  };
  worker.onerror=(e     )=>fail('the voice worker failed: '+(e&&e.message||e));
  const n=typeof navigator!=='undefined'&&navigator.hardwareConcurrency||4;
  worker.postMessage({type:'load',base,threads:clamp(n>>1,1,4),gpu:VL.gpu!==false});
 }catch(e     ){fail(String(e&&e.message||e));}
 return worker;
};
/* Say this, in this voice, in this moment. opt: {seed (the take), breathe, lead, secs (how long the battle has the words
   take: voice-model.js K.fit), rank ('flash', 'shout', 'priority', 'routine'), radio (a radio-chain.js spec: the line as heard on the net comes back too, as wet)}. Resolves to {data
   (Float32Array), sr, words [{text, t0, t1}], info, ms, wet, chain}; the line as said is kept, so one said again in
   the same voice and nearly the same moment is not made again (only chained again, for the net). */
VL.render=function(text        ,voice     ,m     ,opt      ){
 opt=opt||{};
 const q=(x        ,k        )=>Math.round((x||0)*k);
 const key=[voice.key,q(m.effort,2),q(m.arousal,10),q(m.breath,10),q(m.composure,10),opt.seed|0,opt.breathe===false?0:1,opt.lead===false?0:1,q(opt.secs,20),text].join('|');
 const have=KEPT.get(key);
 if(have){keep(key,have);VL.stats.cached++;return opt.radio?VL.chain(have,opt.radio,opt.rank):Promise.resolve(have);}
 if(PENDING.has(key))return opt.radio?PENDING.get(key).then((r     )=>VL.chain(r,opt.radio,opt.rank)):PENDING.get(key);
 if(!VL.ready||!worker)return Promise.reject(new Error('the live voice is not ready'));
 const id=++serial;VL.stats.asked++;
 const mm={effort:m.effort||0,arousal:m.arousal||0,breath:m.breath||0,composure:m.composure==null?.5:m.composure};
 const pr     =new Promise((resolve,reject)=>{
  waiting.set(id,{resolve,reject,key,text,t0:clock(),note:opt.note});
  worker.postMessage({type:'say',id,text,voice,moment:mm,opt:{seed:opt.seed|0,breathe:opt.breathe,lead:opt.lead,secs:opt.secs||0},radio:opt.radio||null,rank:opt.rank||'routine',ear:!!opt.ear,by:opt.by||0});
 });
 pr.id=id;PENDING.set(key,pr);
 const off=()=>{PENDING.delete(key);};pr.then(off,off);
 return pr;
};
/* A kept line through the radio chain alone: resolves to the kept line with wet and chain beside it */
VL.chain=function(r     ,radio     ,rank         ){
 if(!VL.ready||!worker)return Promise.resolve(r);
 const id=++serial;
 return new Promise((resolve)=>{
  waiting.set(id,{resolve:(c     )=>resolve({...r,wet:c.wet,chain:c.chain}),reject:()=>resolve(r),chain:true,t0:clock()});
  worker.postMessage({type:'chain',id,audio:r.data.slice(),sr:r.sr,radio,rank:rank||'routine'});
 });
};
VL.drop=function(pr     ){if(pr&&pr.id&&worker&&waiting.has(pr.id))worker.postMessage({type:'drop',id:pr.id});};

/* ---- the headset: a Speaker's line (radio-voice.js) in the live voice ------------------------------------------- */
/* Called by Speaker.say when the live voice is ready. The line keeps its turn on the speaker (the speaker's queue is
   the net's: one transmission at a time) from the moment it is asked for, on the length the net gives it
   (comms.js: 0.38 s a word and 0.55 s), and is played when it has been said, after the one before it and not before
   its turn; one made so late that its turn is long gone is transcript, not traffic. */
/* (In the hold 7.285) What a line will be, apart from its playing, so a tool can make it as the headset would: the
   man behind it and his voice, his words in his tongue, his moment, his set, mic and place, his effort. opt as
   Speaker.say has it: from (his unit), name and id (for a station no man stands behind: an aircraft's, a battery's),
   stress, arousal, priority, channel, quality, relay, take, effort.
   A man is found by VL.who, as his voice in the world is (voices-out.js): by the name his dice were dealt under
   (p.nameKey, else p.name). Until this edition the net keyed him by the name on the record, so a man his army had
   renamed (a Federation soldier's Russian name over the list name he was dealt under) shouted in one voice and spoke
   on the radio in another. */
const PREV=new Map();
VL.lineOf=function(s     ,text        ,opt     ){
 const u=opt.from!=null&&s&&s.unitById?s.unitById(opt.from):null,man=u&&!u.vehicle?u:null;
 /* (7.316) a station's words in the voice of the man who spoke for it (comms.js speakerOf): a man of the field as any man
    is found, from his unit; aircrew, or a battery's signaller off the map, from his person and his side */
 const sp=!man&&s&&typeof s.speakerOf==='function'?s.speakerOf(opt.id):null;
 const spU=sp&&sp.unit!=null&&s.unitById?s.unitById(sp.unit):null;
 const voice0=man?VL.who(s,man,opt.name||opt.id||'default'):spU?VL.who(s,spU,opt.name||opt.id):sp?VL.ofPerson(s,sp.person,sp.team):
  VL.voiceOf(opt.name||(u&&u.person&&u.person.name)||opt.id||'default',u&&u.physique);
 if(!man&&!sp){voice0.tongue=VL.tongueOf(s,u,voice0.key);VL.fit(voice0);}
 const VT=root.CinderVoiceTongue;
 /* (7.316) said off the book as he is pressed (chatter.js netRegister, voice-tongue.js VT.loosen): his last contact's grid
    kept, so the same one again is STILL THERE */
 let text1=text,loose=0;
 if(man&&s&&typeof s.netRegister==='function'&&VT&&VT.loosen&&opt.channel!=='datalink'){
  try{
   const P0=PREV.get(man.id),lo=VT.loosen(text,voice0.tongue,s.netRegister(man),{key:voice0.key,take:opt.take,prev:P0,fire:(man.suppression||0)>.4,t:s.time});
   text1=lo.text;loose=lo.slang||0;
   const g=/\bCONTACT\b/.test(text)?(text.match(/\bGRID ([A-Z ]+?)[.,]/)||[])[1]||null:null;
   if(g&&(!P0||P0.t!==s.time)){PREV.set(man.id,{grid:g,t:s.time});if(PREV.size>512)PREV.delete(PREV.keys().next().value);}
  }catch(e){}
 }
 const said=VL.said(text1,voice0,loose,opt.channel==='aviation'),voice=said.voice;
 /* (2 Dec) a frightened man swears through it (oaths.js oathPast: his drive past his rung) */
 if(u&&s&&typeof s.oathPast==='function'&&VT&&VT.pepper){try{const o=s.oathPast(u,'net');if(o.x>=0)said.text=VT.pepper(voice0.tongue,said.text,o.x,voice0.key,opt.take,o.mild);}catch(e){}}
 const m=VL.momentOf(s,u,{stress:opt.stress,arousal:opt.arousal});
 const R=VL.radioOf(s,u,opt);
 m.effort=opt.effort!=null?opt.effort:VL.radioEffort(s,u,m,opt.priority,R);
 const radio=opt.quality===null||!root.CinderRadioChain?null:{set:R.set,mic:R.mic,place:R.place,openDb:R.openDb,effort:m.effort,
  quality:opt.quality??.8,relay:!!opt.relay,seed:(hash(text)^Math.imul((opt.take|0)+1,0x9e3779b1))>>>0,
  /* (His set 7.289) the carrier over the noise at the listener's own set, where the battle's radio model has it
     (radio-net.js radioNetHears): the chain's squelch, fades and clicks from it, not from a quality made from it */
  cn:Number.isFinite(opt.cn)?opt.cn:undefined};
 const rank=opt.priority==='flash'?'flash':opt.priority==='priority'?'priority':'routine';
 return{u,voice0,voice,text:said.text,m,R,radio,rank};
};
/* (In the hull 7.286) opt.line (what VL.lineOf made) and opt.job (its render, already asked for): a line made ahead,
   as soon as the battle knew it, before its words began (seat-intercom.js), is played as it was made. */
VL.speak=function(sp     ,text        ,opt     ){
 /* (In the hull 7.286) a crew's intercom is a party line (channel 'intercom'): every station's microphone is in every
    headset, and the battle has already put its men's calls one after another, each as its man's switch goes down. A
    call there is not held back behind the last one's estimated length, only behind that one's words as they came out
    (sp._liveEnd, below): what follows a man's last word (his switch let go) may lie under the next man's first. */
 const ctx=sp.ctx,now=ctx.currentTime,party=opt.channel==='intercom',at=party?now+.02:Math.max(now+.02,sp.playingUntil+.12);
 if(at-now>(opt.maxWait??12))return null;
 const words=String(text).trim().split(/\s+/).length,est=clamp(words*.38+.55,.8,9);
 sp.playingUntil=Math.max(sp.playingUntil,at+est);
 const s=typeof sim!=='undefined'?sim:null,L=opt.line||VL.lineOf(s,text,opt),u=L.u,m=L.m;
 const note=VL.log&&u?{bpm:Math.round(u.bpm||0),aBpm:s&&s.arousalBpm?Math.round(s.arousalBpm(u)):null,W:Math.round(u._effortW||0),fatigue:+(u.fatigue||0).toFixed(2),stress:+((u.person&&u.person.stress)||0).toFixed(2)}:null;
 /* (In the hull 7.286) a headset's line (sp.ear) is for the listener's own ears, made before the world's shouts; and no
    line is made once its turn is so long gone it would be dropped as it came back */
 const job=opt.job||VL.render(L.text,L.voice,m,{seed:opt.take|0,rank:L.rank,breathe:true,lead:opt.lead,secs:opt.secs,note,radio:L.radio,ear:!!sp.ear,by:Date.now()+1000*(at+est+F.stale-now)}),gen=sp._gen|0;
 /* (On air 7.296) what is handed back says when the line truly sounds once it does (pending until then), or that it was
    dropped: the strip names who is talking as he is heard (comms-ui.js saying) */
 const out     ={at,duration:est,live:true,pending:true};
 /* (Cut off 7.347) cut if its man goes down as he says it (comms-ui.ts): at once if it is playing, else as it starts */
 let P     =null;
 out.cut=(plan     )=>{if(!plan||out.cutPlan)return;out.cutPlan=plan;if(P)cutLive(ctx,sp,out,P,plan);};
 const chain=(sp._live||Promise.resolve()).then(()=>job).then((r     )=>{
  const t=ctx.currentTime;
  if((sp._gen|0)!==gen){out.dropped=true;return;}   // the speaker was stopped while he spoke
  if(t>at+est+F.stale){VL.stats.stale++;out.dropped=true;return;}
  const RV=root.CinderRadioVoice;
  const data=r.wet?r.wet:opt.quality===null||!RV?r.data.slice():RV.radioChannel(r.data.slice(),{sampleRate:r.sr,quality:opt.quality,relay:opt.relay,seed:hash(text),click:opt.click,channel:opt.channel});
  const b=ctx.createBuffer(1,data.length,r.sr);b.copyToChannel(data,0);
  const start=Math.max(at,t+.02,(sp._liveEnd||0)+.12);
  const src=ctx.createBufferSource();src.buffer=b;
  const g=ctx.createGain();g.gain.value=opt.gain===undefined?1:opt.gain;
  /* (Both ears 7.300) put in its place by the speaker's route, if it has one and the line a place (radio-ears.js) */
  const off=sp.route?sp.route(sp,g,opt):null;if(!off)g.connect(sp.gain);
  src.connect(g);sp.sources.add(src);
  src.onended=()=>{sp.sources.delete(src);src.disconnect();g.disconnect();if(off)off();};
  src.start(start);
  const W=r.words,said=party&&r.wet&&W&&W.length?((r.chain&&r.chain.lead)||0)+W[W.length-1].t1:b.duration;
  sp._liveEnd=start+said;sp.playingUntil=Math.max(sp.playingUntil,start+b.duration);
  out.at=start;out.duration=said;out.pending=false;
  /* (Keyed 7.327) and its level as it sounds (radio-voice.ts levelTrack): the Pulse's cap moves with his voice */
  if(RV&&RV.levelTrack)out.env=RV.levelTrack(data,r.sr);
  P={src,g,b,r,start,gain:g.gain.value,opt,radio:L.radio,said};
  if(out.cutPlan)cutLive(ctx,sp,out,P,out.cutPlan);
 },()=>{out.dropped=true;});
 sp._live=chain;
 return out;
};

/* ---- (Cut off 7.347) a line cut as its man goes down ------------------------------------------------------------------
   plan (comms-ui.ts, from the battle's record, comms.ts radioCutLine): frac, the share of his words said; lead, none said,
   the share of his switch's lead gone by; hold (s), his key down after; struck and breath, what reached his microphone
   then. His voice stops at its place, mid-word, in a hundredth of a second. What his set sent after is made as his words
   were (one world: his voice, his microphone, his set, the place round him): his dry voice up to the cut, stopped in 12 ms
   as a breath stops, then at his microphone what struck him and the breath it drove out (radio-voice.ts cutSounds), through
   his own set's chain at the line's own levels (radio-chain.ts sl, k2), his key down for the hold and then let go, so the
   receiver's own squelch tail ends it. Four tenths of a second of his words before the cut are made again with it, so
   the set's compressor is where it was (its release is 0.15 s), and the two meet at the cut under a 10 ms crossfade. Made on the page, not in the
   worker: it is a second of sound, a few milliseconds of work, and the worker may be busy with a whole line when it is
   wanted. Seen late (a battle fought in a worker), it cuts at once and the ending is played from that moment. */
VL.CUT={overlap:.4,fade:.01,stop:.012};
/* The ending's sound, apart from its playing (a test makes it as the page does). r: the line as the worker gave it (dry
   data, its words' times, wet and chain); radio: its set (VL.lineOf). -> td, where in his dry voice he stopped (s; under
   0, in the switch's lead before it); lead, the set's lead before his voice (s); wet, the ending as the earphone has it,
   or null with no set to make it (face to face: his voice just stops); from, how far into wet the cut falls (s). */
VL.cutEnding=function(r     ,radio     ,plan     ){
 const C=VL.CUT,sr=r.sr,W=r.words||[],RC=root.CinderRadioChain,RV=root.CinderRadioVoice;
 const lead=r.wet&&r.chain?(r.chain.lead||0):0,w0=W.length?W[0].t0:0,wEnd=W.length?W[W.length-1].t1:r.data.length/sr;
 /* where he stopped: the share of his words said, over each word and the gap after it (comms.ts airSaid's own measure),
    or the share of his switch's lead over the time before his first word */
 let td        ;
 if(plan.frac>0&&W.length){const p=Math.min(W.length,plan.frac*W.length),k=Math.min(W.length-1,Math.floor(p)),f=p-k,e=k+1<W.length?W[k+1].t0:W[k].t1;td=W[k].t0+f*(e-W[k].t0);}
 else if(plan.frac>0)td=w0+Math.min(1,plan.frac)*(wEnd-w0);
 else td=clamp(plan.lead??1,0,1)*(lead+w0)-lead;
 const res     ={td,lead,wet:null,from:0,info:null};
 if(r.wet&&radio&&RC&&RV&&r.chain&&r.chain.k2>0&&r.data){
  const cs=Math.max(0,Math.min(r.data.length,Math.round(td*sr))),ov=Math.min(cs,Math.round(C.overlap*sr));
  const after=RV.cutSounds(sr,plan,(plan.seed>>>0)^0x2545f491,undefined,r.chain.sl);
  const dry=new Float32Array(ov+after.length);dry.set(r.data.subarray(cs-ov,cs),0);
  const st=Math.min(ov,Math.round(C.stop*sr));for(let i=0;i<st;i++)dry[ov-st+i]*=1-(i+1)/st;
  for(let i=0;i<after.length;i++)dry[ov+i]+=after[i];
  const c=RC.render(dry,sr,{...radio,lead:0,after:0,sl:r.chain.sl,tx:r.chain.tx,k2:r.chain.k2});
  res.wet=c.audio;res.from=ov/sr+(c.info.lead||0);res.info=c.info;
 }
 return res;
};
function cutLive(ctx     ,sp     ,out     ,P     ,plan     ){
 if(out.cutDone)return;out.cutDone=true;
 const C=VL.CUT,r=P.r,sr=r.sr,RV=root.CinderRadioVoice,now=ctx.currentTime;
 const E=VL.cutEnding(r,P.radio,plan),tc=P.start+E.lead+E.td,T=Math.max(tc,now+.015);
 /* his voice stops */
 try{P.g.gain.cancelScheduledValues(0);P.g.gain.setValueAtTime(P.gain,Math.max(now,T-C.fade));P.g.gain.linearRampToValueAtTime(0,T);P.src.stop(T+.03);}catch(e){}
 let end=T;
 if(E.wet){
  const w=E.wet,t0=tc-E.from,at2=Math.max(t0,now+.01),off=at2-t0;
  const b2=ctx.createBuffer(1,w.length,sr);b2.copyToChannel(w,0);
  if(off<b2.duration-.005){
   const src=ctx.createBufferSource();src.buffer=b2;const g=ctx.createGain();
   g.gain.setValueAtTime(0,at2);g.gain.setValueAtTime(0,Math.max(at2,T-C.fade));g.gain.linearRampToValueAtTime(P.gain,Math.max(at2+.001,T));
   const offR=sp.route?sp.route(sp,g,P.opt):null;if(!offR)g.connect(sp.gain);
   src.connect(g);sp.sources.add(src);
   src.onended=()=>{sp.sources.delete(src);src.disconnect();g.disconnect();if(offR)offR();};
   src.start(at2,off);
   end=at2+b2.duration-off;
   if(out.env&&RV.levelTrack){const hz=RV.LEVEL.hz,k=Math.max(0,Math.floor((T-out.at)*hz)),e2=RV.levelTrack(w,sr),j=Math.max(0,Math.floor((T-t0)*hz)),m=new Float32Array(k+Math.max(0,e2.length-j));
    m.set(out.env.subarray(0,Math.min(k,out.env.length)));if(j<e2.length)m.set(e2.subarray(j),k);out.env=m;}
  }
 }else if(out.env){const k=Math.max(0,Math.floor((T-out.at)*(RV&&RV.LEVEL?RV.LEVEL.hz:50)));out.env=out.env.subarray(0,Math.min(k,out.env.length));}
 /* the lane is free when his set is quiet */
 if(sp.playingUntil<=P.start+P.b.duration+1e-6)sp.playingUntil=end;
 if(sp._liveEnd&&sp._liveEnd<=P.start+P.said+1e-6)sp._liveEnd=Math.min(sp._liveEnd,T);
 out.duration=Math.max(0,end-out.at);out.cutAt=T;
 VL.stats.cut=(VL.stats.cut||0)+1;
}

/* Started when the page's sound is first switched on, as the sound worker is. */
if(typeof setInterval!=='undefined'&&typeof document!=='undefined'){
 const t=setInterval(()=>{if(!VL.on||VL.state!=='off'){if(VL.state!=='off')clearInterval(t);return;}
  if(typeof audio!=='undefined'&&audio)VL.start();},1000);
}
if(typeof module!=='undefined'&&module.exports)module.exports=VL;
})(typeof globalThis!=='undefined'?globalThis:this);
