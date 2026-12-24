/* Tap 7.0.13 (lane F2) — the sound worker: every take rendered off the page's own thread, and each battle's guns made
   ready when the battle is made.

   A take is rendered the first time it is wanted and kept. On the page's own thread that is a hitch: the first touch
   of the page rendered shot and reload takes for every gun in the catalogue, 34 of them, in about two-thirds of a
   second and 49 MB, though a battle fields five or six; the first grenade of a battle, the first round on a post, the
   first crack at a new distance each stopped the picture for 17 to 34 ms. And a battle made after the first one (the
   operations panel, autoplay's next round, the sandbox, the duel yard) was never made ready at all.

   So the takes are made in a worker, as gunaudio.js's weather beds already are (its bedWorker): a script that loads
   gunaudio.js and this file (and any other renderer registered, the radio voice for a shout), and renders what it is
   asked. A take not yet made is asked for, and while it is on its way the nearest one already made stands in (a crack
   from the next distance band, a burst of the next size, the carbine's report for a gun not yet heard); there is
   always one of those, the carbine's, rendered here at the first touch. Each battle, when it is made, has its own
   guns (its men's, its vehicles', its mounts') asked for at once. The offline microphone (the gallery's) puts the
   worker in sync mode: everything is rendered where it is wanted, as before, so a take repeats exactly.

   Each request carries what the worker cannot know: a gun's preset when the page made it (pistols.js's p_ handguns,
   and whatever later files register), so a worker that loaded only gunaudio.js renders the same take to the sample.
   The renders here are the Player's own (gunaudio.js buffers()), the same functions with the same seeds, and the
   stand-ins of the tap (sound-tap.js) for the battle's sounds that had none. The places a sound is put in are made
   here too: a room, a hall, a street or the open air took 5 to 23 ms on the page's thread the first time a sound was
   heard in one (a landing after a woodland fight: the wood 16, a room 5, the open 23), about half of it the impulse
   response's render and half the convolver's own setting up when it is handed the response. So every place is asked
   for at the first priming and its convolver built when its response has come, one to an idle moment of the page's
   thread (3 to 14 ms each; all ten at once were an 80 ms stall), not inside the first sound heard there; one not yet
   built has the player's own environment stand in. Nothing is made at load: the worker is made when the page's sound
   is first switched on. */
(function(root){
'use strict';
const A=()=>root.CinderGunAudio;
const inWorker=typeof importScripts==='function'&&typeof document==='undefined';

/* ---- the stand-ins: the battle's sounds that fell through to a carbine's report ------------------------------------ */
function rnd(o: any,k: any){return A().dsp.mulberry32((o.seed|0)+(o.variation||0)*7907+k);}
/* The police siren until the car's own voice comes (Engines): a two-second wail, up from 650 Hz to 1500 and back (the
   band an electronic wail sweeps, EST), a horn driver's buzzy tone; it starts and ends on its low note, so one two
   seconds after the last joins it. */
function siren(o: any){
 const D=A().dsp,sr=o.sampleRate,r=rnd(o,1),n=Math.round(2*sr),out=new Float32Array(n),det=1+(r()-.5)*.02;
 let ph=0;
 for(let i=0;i<n;i++){const t=i/sr,f=(650+850*(.5-.5*Math.cos(Math.PI*t)))*det;ph+=2*Math.PI*f/sr;out[i]=Math.tanh(2.6*Math.sin(ph))+.18*Math.sin(3*ph+.4);}
 D.filt(out,D.bq('lp',4200,.7,sr));D.filt(out,D.bq('hp',300,.7,sr));
 const k=Math.round(.012*sr);for(let i=0;i<k;i++)out[i]*=i/k;D.fade(out,sr,.012);
 return D.norm(out,.7);
}
/* A stoppage: the hammer falling on a round that does not go. A dry tick of three milliseconds and the hammer's own
   small ring under it, nothing more. */
function click(o: any){
 const D=A().dsp,sr=o.sampleRate,r=rnd(o,2),out=new Float32Array(Math.round(.03*sr));
 const t=D.noise(Math.round(.003*sr),r);D.env(t,sr,.00003,.0006,1);D.filt(t,D.bq('bp',3200+r()*900,2,sr));
 D.mix(out,D.norm(t),0,1);D.mix(out,D.modeTone(Math.round(.02*sr),sr,1700+r()*400,.003,0),0,.25);
 D.filt(out,D.bq('hp',400,.7,sr));D.fade(out,sr,.004);
 return D.norm(out,.6);
}
/* A landing craft's ramp coming down: a steel sheet struck hard (struck metal as it is in place, 7.0.19, by a heavy slab's
   blow of two milliseconds on its stops: no splash and nothing thrown, so it clanks low and nothing rings high) and the
   surf it slams into, by the recipe of a boot's splash (gunaudio.js renderFootstep) made bigger: longer, lower, more of
   the drops. The clank goes in by its loudness, as loud in its first tenth of a second as 7.0.12's struck sheet was
   (gunaudio.js landStrike), so the surf stands to it as it did, and the take lands by its loudness too (its first tenth
   of a second's RMS as 7.0.18's ramp had it, -10 dB, its peak under a strike's ceiling): scaled to its peak, which is
   the clank's now, the whole of it, surf and all, came out 6 dB quieter. */
function ramp(o: any){
 const G=A(),D=G.dsp,sr=o.sampleRate,r=rnd(o,3);
 const m=G.renderMetal('metal',{sampleRate:sr,seed:o.seed,variation:o.variation,contact:.002});
 const out=new Float32Array(Math.max(m.length,Math.round(.6*sr)));D.mix(out,m,0,1);
 const s=D.noise(Math.round(.35*sr),r);D.env(s,sr,.004,.09,1);D.filt(s,D.bq('bp',1400,.6,sr));D.mix(out,D.norm(s),Math.round(.012*sr),.7);
 for(let k=0;k<7;k++){const f=500+r()*1400,len=Math.round(.03*sr),b=new Float32Array(len);let ph=0;
  for(let i=0;i<len;i++){const tt=i/sr;ph+=2*Math.PI*f*(1+tt*12)/sr;b[i]=Math.sin(ph)*Math.exp(-tt/.009);}D.mix(out,b,Math.round((.03+r()*.25)*sr),.2);}
 D.filt(out,D.bq('hp',45,.7,sr));D.fade(out,sr,.03);
 return G.landStrike(out,sr,-10,G.STRUCK.ceil);
}
/* A taser: the cartridge's pop and the crackle of the arc across the probes, four-tenths of a second of an electrical
   arc's render (gunaudio.js renderArc). */
function taser(o: any){
 const D=A().dsp,sr=o.sampleRate,a=A().renderArc(o),out=a.slice(0,Math.min(a.length,Math.round(.4*sr)));
 D.fade(out,sr,.04);return D.norm(out,.8);
}
/* A barricade torn at: a heavy blow on wood. */
function breach(o: any){return A().renderImpact('wood',Object.assign({},o,{energy:1.6}));}
/* A man shouting for help in an outbreak: the word, shouted, from the radio voice's own synthesiser with no radio. */
function shout(o: any){
 const V=root.CinderRadioVoice;if(!V||!V.renderSpeech)return new Float32Array(0);
 return A().dsp.norm(V.renderSpeech('HELP!',{sampleRate:o.sampleRate,id:'shout-'+o.variation,stress:1,formantOnly:true}),.8);
}
/* (Sparks) a plasma bolt's strike and the carbine blowing its heat out (gunaudio.js renderBoil, renderVent) */
const boil=(o: any)=>A().renderBoil(o),vent=(o: any)=>A().renderVent(o);
const STANDIN: any={boil:{takes:5,make:boil},vent:{takes:3,make:vent},siren:{takes:2,make:siren},click:{takes:3,make:click},ramp:{takes:2,make:ramp},taser:{takes:2,make:taser},
 breach:{takes:3,make:breach},shout:{takes:2,make:shout}};

/* ---- the renders: the Player's own, take for take ----------------------------------------------------------------- */
function count(kind: any,key: any,variations: any){
 if(STANDIN[kind])return STANDIN[kind].takes;
 if(kind==='ir')return 1;
 const M=A().METAL;
 return kind==='shot'?variations:kind==='blast'?(A().BLAST_TAKES||6):kind==='scream'?((A().VOICES[key]&&A().VOICES[key].takes)||4):kind==='step'?4:kind==='slap'?2:(kind==='impact'||kind==='ricochet')&&M[key]?5:3;
}
function one(kind: any,key: any,extra: any,o: any){
 const G=A();
 if(STANDIN[kind])return STANDIN[kind].make(o);
 if(kind==='ir')return G.renderIR(key,{sampleRate:o.sampleRate,seed:o.seed});
 if(kind==='shot')return G.renderShot(key,o);
 if(kind==='reload')return G.renderReload(key,o);
 if(kind==='impact')return G.renderImpact(key,o);
 if(kind==='ricochet')return G.renderRicochet(Object.assign({material:key},o));
 if(kind==='crack')return G.renderCrack(Object.assign({miss:extra?+extra:5},o));
 if(kind==='scream')return G.renderScream(key,o);
 if(kind==='slap')return G.renderSlap(o);
 if(kind==='step')return G.renderFootstep(key,o);
 if(kind==='glass')return G.renderGlass(o);
 if(kind==='arc')return G.renderArc(o);
 if(kind==='casing')return G.renderCasing(o);
 return G.renderExplosion(Object.assign({size:extra?+extra:1},o));
}
/* job: {kind, key, extra, sampleRate, seed, variations, preset}. The takes, as the Player would make them. (Underfoot 7.187)
   A footfall is one take made from its own step (job.spec: step-voice.js), never kept: no two are alike. */
function render(job: any){
 /* (The hall 7.192) a stroke's burst or its charger's whine: one take from its own numbers (stroke-voice.js) */
 if(job.kind==='stroke'){const V=(root as any).CinderStrokeVoice;return V?[V.render(Object.assign({},job.spec,{sampleRate:job.sampleRate}))]:[];}
 if(job.kind==='footfall'){const V=(root as any).CinderStepVoice;return V?[V.render(Object.assign({},job.spec,{sampleRate:job.sampleRate}))]:[];}
 const n=count(job.kind,job.key,job.variations||5),out=[];
 for(let v=0;v<n;v++)out.push(one(job.kind,job.key,job.extra||'',{sampleRate:job.sampleRate,seed:job.seed+v*97,variation:v}));
 return out;
}

/* ---- in the worker ------------------------------------------------------------------------------------------------ */
if(inWorker){
 root.onmessage=function(e){
  const d=e.data,t0=Date.now();
  try{
   const G=A();if(d.job.preset)G.PRESETS[d.job.key]=d.job.preset;
   const out=render(d.job);
   root.postMessage({id:d.id,out,ms:Date.now()-t0},out.map(a=>a.buffer) as any);
  }catch(err){root.postMessage({id:d.id,error:String(err)});}
 };
 return;
}

/* ---- in the page -------------------------------------------------------------------------------------------------- */
const STAND_KEY='m4a1_556';
const SW: any={sync:false,worker:null,failed:false,serial:0,waiting:new Map(),cores:['gunaudio.js','sound-worker.js'],STANDIN,render,count,
 stats:{mainMs:0,mainRenders:0,workerRenders:0,workerMs:0,standIns:0,silent:0,primeMs:0,primed:0,built:0,buildMs:0}};
const clock=()=>typeof performance!=='undefined'?performance.now():Date.now();
/* Another renderer the worker should load (a later edition's synthesis, the radio voice). Before the worker is made. */
SW.register=function(file: any){if(!SW.cores.includes(file))SW.cores.push(file);};
/* The worker, made the first time it is wanted; none where there are no workers or the scripts cannot be found. */
SW.start=function(){
 if(SW.worker||SW.failed)return SW.worker;
 try{
  if(typeof Worker==='undefined'||typeof document==='undefined'||typeof Blob==='undefined'||typeof URL==='undefined'){SW.failed=true;return null;}
  const tags=[...document.querySelectorAll('script[src]')];
  const urls=SW.cores.map((f: any)=>{const t: any=tags.find((s: any)=>s.src.split('?')[0].split('#')[0].endsWith('/'+f));return t?t.src:null;});
  if(urls.some((u: any)=>!u)){SW.failed=true;return null;}
  const w=new Worker(URL.createObjectURL(new Blob(['importScripts('+urls.map((u: any)=>JSON.stringify(u)).join(',')+');'],{type:'text/javascript'})));
  w.onmessage=e=>{const d=e.data,p=SW.waiting.get(d.id);if(!p)return;SW.waiting.delete(d.id);if(d.error)p.reject(new Error(d.error));else{SW.stats.workerMs+=d.ms||0;p.resolve(d.out);}};
  w.onerror=()=>{SW.failed=true;SW.worker=null;for(const p of SW.waiting.values())p.reject(new Error('the sound worker failed'));SW.waiting.clear();};
  SW.worker=w;
 }catch(e){SW.failed=true;SW.worker=null;}
 return SW.worker;
};
SW.request=function(job: any){
 const w=SW.start();if(!w)return Promise.reject(new Error('no sound worker'));
 const id=++SW.serial;
 return new Promise((resolve,reject)=>{SW.waiting.set(id,{resolve,reject});w.postMessage({id,job});});
};
function job(pl: any,key: any,kind: any,extra?: any){
 const G=A(),shot=kind==='shot'||kind==='reload';
 return{kind,key,extra:extra||'',sampleRate:pl.sr,seed:pl.seed,variations:pl.variations,preset:shot&&G.PRESETS[key]?G.PRESETS[key]:null};
}
function toBuffers(pl: any,datas: any){return datas.filter((d: any)=>d&&d.length).map((d: any)=>{const b=pl.ctx.createBuffer(1,d.length,pl.sr);b.copyToChannel(d,0);return b;});}
/* The nearest take already made: the same gun or material at the nearest band, else the same kind of sound, the
   carbine's report first for a gun. Nothing at all only before anything of the kind has been made. */
function near(pl: any,key: any,kind: any,extra: any){
 const pre=kind+':',ex=extra!==''&&extra!=null?+extra:NaN;let best=null,bd=Infinity;
 for(const [id,list] of pl.cache){
  if(!id.startsWith(pre)||!Array.isArray(list)||!list.length)continue;
  const parts=id.split(':');let d=parts[1]===key?0:1000;
  if(kind==='scream'&&d)continue;                                 // (7.404) no voice for another: a groan not made yet came out a scream
  if(!Number.isNaN(ex)&&parts[2]!=='')d+=Math.abs(+parts[2]-ex);
  if(kind==='shot'&&parts[1]===STAND_KEY)d-=.5;
  if(d<bd){bd=d;best=list;}
 }
 if(best)SW.stats.standIns++;else SW.stats.silent++;
 return best||[];
}
/* Ask for a take the player has not got; the answer is kept where the player keeps its own. */
function want(pl: any,key: any,kind: any,extra: any){
 const id=kind+':'+key+':'+(extra||''),P=pl.__swPending||(pl.__swPending=new Set());
 if(pl.cache.has(id)||P.has(id))return;
 P.add(id);
 SW.request(job(pl,key,kind,extra)).then((out: any)=>{P.delete(id);if(!pl.cache.has(id))pl.cache.set(id,toBuffers(pl,out));SW.stats.workerRenders++;},
  ()=>{P.delete(id);});
}
SW.want=want;
/* Ask for a place's impulse response; its convolver is built when it has come, one to an idle moment. A convolver
   whose input is silent costs the audio thread nothing once its tail has rung out, so the eleven standing ready are
   memory (about 2 MB of response), not work. */
const BUILDS: any[]=[];let building=false;
const idle=(f: any)=>typeof requestIdleCallback==='function'?requestIdleCallback(f,{timeout:250}):setTimeout(f,16);
function buildNext(){
 idle(()=>{
  const b: any[]=BUILDS.shift();
  if(b){const [pl,name,ir]=b;if(!pl.envs.has(name)){const t0=clock();try{pl.envFrom(name,ir);}catch(e){}SW.stats.buildMs+=clock()-t0;SW.stats.built++;}pl.__irPending.delete(name);}
  if(BUILDS.length)buildNext();else building=false;
 });
}
function wantIR(pl: any,name: any){
 const P=pl.__irPending||(pl.__irPending=new Set());
 if(pl.envs.has(name)||P.has(name))return false;
 P.add(name);
 SW.request(job(pl,name,'ir')).then((out: any)=>{SW.stats.workerRenders++;
   if(out[0]&&out[0].length){BUILDS.push([pl,name,out[0]]);if(!building){building=true;buildNext();}}else P.delete(name);},
  ()=>{P.delete(name);});
 return true;
}
SW.wantIR=wantIR;
/* What a battle fields: its men's guns and sidearms, its vehicles' guns and their mounts', the soundscape's own
   fall-backs for a kind of report (a machine gun's, a launcher's), and the sounds every battle has. */
SW.fielded=function(s: any){
 const S=root.CinderSim&&CinderSim.Simulation,W=S&&S.weaponProfiles||{},C=S&&S.vehicleClasses||{},keys=new Set([STAND_KEY,'m249_556','launcher_placeholder']);
 const add=(id: any)=>{const w=W[id];if(w&&w.sound)keys.add(w.sound);};
 for(const u of s&&s.units||[]){add(u.weaponId);if(u.sidearm&&u.sidearm.weaponId)add(u.sidearm.weaponId);}
 for(const v of s&&s.vehicles||[]){const c=C[v.vehicleClass];if(!c)continue;for(const g of c.guns||[])add(g);for(const m of c.mounts||[])add(m.gun);}
 return keys;
};
SW.primeBattle=function(pl: any,s: any){
 if(!pl||SW.sync||!SW.start())return 0;
 let n=0;const ask=(key: any,kind: any,extra?: any)=>{const id=kind+':'+key+':'+(extra||'');if(!pl.cache.has(id)){want(pl,key,kind,extra);n++;}};
 for(const k of SW.fielded(s)){ask(k,'shot');ask(k,'reload');}
 ask('concrete','impact');ask('explosion','blast','1');ask('near','slap');
 /* (7.404) men's voices: what a hurt man says he says at once, and a voice first asked for then is not there to say it
    (about half a second's work for the worker, once a page, and 12 MB kept). The horde's own when there is one. */
 for(const k in A().VOICES)if(k!=='zombie'||s&&s.outbreak)ask(k,'scream');
 for(const k in STANDIN)ask(k,k);
 for(const e in A().ENVIRONMENTS)if(wantIR(pl,e))n++;
 SW.stats.primed+=n;return n;
};
/* On the Player itself, so every one the page makes has it: a take not made is asked of the worker and a stand-in
   played meanwhile; the first touch's priming makes the one stand-in here and asks the worker for the battle's guns.
   In sync mode, or with no worker, everything is made where it is wanted, as it always was. */
const G=A();
if(G&&G.Player&&typeof document!=='undefined'){
 const PP=G.Player.prototype,baseBuffers=PP.buffers,basePrime=PP.prime,baseEnvBus=PP.envBus;
 PP.buffers=function(key: any,kind: any,extra: any){
  const id=kind+':'+key+':'+(extra||''),have=this.cache.get(id);if(have)return have;
  if(SW.sync||!SW.start()){
   const t0=clock();let list;
   if(STANDIN[kind]){list=toBuffers(this,render(job(this,key,kind,extra)));this.cache.set(id,list);}
   else list=baseBuffers.call(this,key,kind,extra);
   SW.stats.mainMs+=clock()-t0;SW.stats.mainRenders++;
   return list;
  }
  want(this,key,kind,extra);
  return near(this,key,kind,extra);
 };
 /* A place not yet built: asked of the worker, and the player's own environment's send given meanwhile. The player's
    first, made in its constructor, is rendered here: it is the stand-in. */
 PP.envBus=function(name: any){
  const n=G.ENVIRONMENTS[name]?name:(this.environment||'district'),have=this.envs.get(n);if(have)return have.send;
  const stand=this.envs.get(this.environment);
  if(SW.sync||!stand||!SW.start()){const t0=clock(),send=baseEnvBus.call(this,n);SW.stats.mainMs+=clock()-t0;SW.stats.mainRenders++;return send;}
  wantIR(this,n);SW.stats.standIns++;
  return stand.send;
 };
 PP.prime=function(keys: any){
  if(SW.sync||!SW.start())return basePrime.call(this,keys);
  const t0=clock();
  baseBuffers.call(this,STAND_KEY,'shot');
  SW.stats.primeMs+=clock()-t0;SW.stats.mainRenders++;
  SW.primeBattle(this,typeof sim!=='undefined'?sim:null);
 };
}
root.CinderSoundWorker=SW;
if(typeof module!=='undefined'&&module.exports)module.exports=SW;
})(typeof self!=='undefined'&&typeof window==='undefined'?self:typeof window!=='undefined'?window:globalThis);
