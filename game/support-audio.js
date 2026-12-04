/* GENERATED from src/support-audio.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The sound of supporting fire.

   Four things, and they are four different sounds for physical reasons rather than for
   variety:

   - The battery firing. It is several kilometres away, so everything above a few hundred hertz
     has been absorbed by the air before it reaches you. What arrives is a dull double thump
     with no crack in it at all, and it arrives about ten seconds before the shell does.
   - The shell arriving. A subsonic mortar bomb whistles; a gun shell is supersonic on the way
     down and arrives as a tearing rush that steepens into the burst. Either way the pitch
     rises as it closes, which is Doppler, and that rise is the only warning anybody gets.
   - The aircraft. Broadband roar with a compressor whine on top, pitch-shifted by the closing
     rate — high and thin on the way in, low and fat going away.
   - The gun run. A rotary cannon at three or four thousand rounds a minute does not sound like
     a machine gun; the individual reports fuse into a tone at the firing rate.

   Rendered from parameters, cached, and played through the weapon audio player's own master
   bus so it obeys the same volume control and limiter. As everywhere else in this project,
   the numbers are plausible modelling choices, not measured ordnance acoustics. */
(function(root){
'use strict';
const TAU=Math.PI*2,clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
const TYPES=['support-launch','support-incoming','support-aircraft','support-gunrun'];

function dsp(){return root.CinderGunAudio?root.CinderGunAudio.dsp:null;}

/* ---- rendering ------------------------------------------------------------------------- */

/* A battery firing, heard from kilometres away. No shock, no barrel modes: air absorption has
   already removed everything that made it sound like a gun rather than a door slamming. */
function renderLaunch(opt     ){
 opt=opt||{};
 const D=dsp(),sr=opt.sampleRate||24000,size=opt.size||1;
 const rnd=D.mulberry32(9001+(opt.variation||0)*7919);
 const n=Math.round(sr*(1.5+size*.5)),out=new Float32Array(n);
 const shots=size>1.6?4:3;                        // a battery is several tubes, not one
 for(let k=0;k<shots;k++){
  const at=Math.round((k*(.09+rnd()*.12))*sr);
  const len=Math.round(sr*.9);
  const thump=D.sweepTone(len,sr,58*size**-.3,26,.055,.26,Math.PI/2);
  const body=D.noise(len,rnd);
  D.filt(body,D.bq('lp',190/size,.8,sr),2);
  D.env(body,sr,.004,.12,1);
  for(let i=0;i<len;i++)thump[i]=thump[i]*.8+body[i]*.5;
  D.mix(out,thump,at,.9-k*.12);
 }
 D.filt(out,D.bq('hp',24,.7,sr),1);
 D.fade(out,sr,.25);
 return D.norm(out,.8);
}

/* The approach. Pitch rises with closing speed, amplitude rises with the inverse square of
   the range, and the last quarter second is the rush of the thing going past the sound it is
   making. A heavy shell is lower and rougher than a mortar bomb. */
function renderIncoming(opt     ){
 opt=opt||{};
 const D=dsp(),sr=opt.sampleRate||24000,size=opt.size||1;
 const rnd=D.mulberry32(4242+(opt.variation||0)*104729);
 const dur=2.4,n=Math.round(sr*dur),out=new Float32Array(n);
 // Tonal component: the bomb's own whistle, sweeping up as it closes.
 const f0=430/Math.sqrt(size),f1=980/Math.sqrt(size);
 let phase=0;
 for(let i=0;i<n;i++){
  const t=i/sr,u=t/dur;
  const f=f0+(f1-f0)*Math.pow(u,2.6);
  phase+=TAU*f/sr;
  const wobble=1+.05*Math.sin(TAU*5.5*t);
  out[i]=(Math.sin(phase)*.55+Math.sin(phase*2)*.18)*wobble*Math.pow(u,1.6);
 }
 // Airflow: broadband, and it is what makes a big shell frightening rather than comic.
 /* Airflow. A bigger body makes lower-frequency turbulence as well as a lower whistle; scaling
    this band UP with size made a 122 mm shell brighter than an 81 mm bomb, which is backwards. */
 const air=D.noise(n,rnd);
 D.filt(air,D.bq('bp',700/Math.pow(size,.45),.5,sr),1);
 for(let i=0;i<n;i++){const u=i/n;out[i]+=air[i]*Math.pow(u,2.2)*(.35+size*.28);}
 D.filt(out,D.bq('hp',110,.7,sr),1);
 D.fade(out,sr,.02);
 return D.norm(out,.85);
}

/* Engine: a turbofan rather than a piston. Broadband core noise, a compressor whine well above
   it, and a blade-passing tone. `rate` on playback carries the Doppler, so this renders at
   rest and the player shifts it. */
function renderAircraft(opt     ){
 opt=opt||{};
 const D=dsp(),sr=opt.sampleRate||24000;
 const rnd=D.mulberry32(777+(opt.variation||0)*31337);
 const dur=1.4,n=Math.round(sr*dur),out=new Float32Array(n);
 const core=D.noise(n,rnd);
 D.filt(core,D.bq('lp',900,.7,sr),2);
 D.filt(core,D.bq('hp',60,.7,sr),1);
 for(let i=0;i<n;i++)out[i]=core[i]*.8;
 // Compressor whine and its harmonic: the thin, hard part of a jet.
 for(const [f,g] of [[1850,.2],[3700,.09],[5550,.04]]){
  for(let i=0;i<n;i++)out[i]+=Math.sin(TAU*f*i/sr+rnd()*.002)*g;
 }
 // Blade passing, low and periodic.
 for(let i=0;i<n;i++)out[i]+=Math.sin(TAU*118*i/sr)*.12;
 // Loop seam: cross-fade the tail into the head so a sustained pass does not click.
 const overlap=Math.round(sr*.05);
 for(let i=0;i<overlap;i++){
  const w=i/overlap;
  out[i]=out[i]*w+out[n-overlap+i]*(1-w);
 }
 return D.norm(out.subarray(0,n-overlap).slice(),.7);
}

/* A rotary cannon. At 3 900 rounds a minute the reports arrive 15 ms apart and the ear fuses
   them into a 65 Hz tone with the individual blasts as its harmonics — which is why it sounds
   like tearing cloth and not like a machine gun. */
function renderGunRun(opt     ){
 opt=opt||{};
 const D=dsp(),sr=opt.sampleRate||24000;
 const rnd=D.mulberry32(5150+(opt.variation||0)*6151);
 const rpm=3900,period=60/rpm,burst=1.6;
 const n=Math.round(sr*(burst+.7)),out=new Float32Array(n);
 for(let t=0;t<burst;t+=period){
  const len=Math.round(sr*.02),shot=D.noise(len,rnd);
  D.filt(shot,D.bq('bp',1500+rnd()*500,.8,sr),1);
  D.env(shot,sr,.0004,.004,1);
  const low=D.modeTone(len,sr,150+rnd()*40,.006,0);
  for(let i=0;i<len;i++)shot[i]+=low[i]*.5;
  D.mix(out,shot,Math.round(t*sr),.85);
 }
 // The tail: the burst's own reverberation off the ground, which outlasts the burst.
 const tail=D.noise(Math.round(sr*.6),rnd);
 D.filt(tail,D.bq('lp',1100,.7,sr),1);
 D.env(tail,sr,.01,.16,1);
 D.mix(out,tail,Math.round(burst*sr),.4);
 D.filt(out,D.bq('hp',90,.7,sr),1);
 D.fade(out,sr,.06);
 return D.norm(out,.9);
}

const RENDER     ={
 'support-launch':renderLaunch,
 'support-incoming':renderIncoming,
 'support-aircraft':renderAircraft,
 'support-gunrun':renderGunRun
};

/* ---- playback -------------------------------------------------------------------------- */

const cache=new Map();
const engines=new Map();
let ctxRef     =null;
function stopEngines(){for(const e of engines.values()){try{e.src.stop();}catch(_){}e.gain.disconnect();}engines.clear();}
if(typeof document!=='undefined')setInterval(()=>{
 for(const [id,e] of engines)if(performance.now()-e.updated>1200||typeof audioOn!=='undefined'&&!audioOn||typeof paused!=='undefined'&&paused){
  e.gain.gain.setTargetAtTime(0,e.ctx.currentTime,.12);e.src.stop(e.ctx.currentTime+.5);engines.delete(id);
 }
},300);

function buffer(ctx     ,type     ,size     ){
 const key=type+':'+Math.round(size*10);
 let b=cache.get(key);
 if(!b||ctxRef!==ctx){
  if(ctxRef!==ctx){cache.clear();ctxRef=ctx;}
  const data=RENDER[type]({sampleRate:24000,size});
  b=ctx.createBuffer(1,data.length,24000);
  b.copyToChannel(data,0);
  cache.set(key,b);
 }
 return b;
}

function handles(type     ){return TYPES.includes(type);}

/* `place` is what the soundscape already computed: distance (in three dimensions, from the
   listener over the view), pan, occlusion, how much of it is heard at all (`audible`) and how far the
   field is lifted for a distant listener (`makeup`: this goes straight to the master rather than
   through the listener's bus, so it is applied here). The only thing added here is Doppler for the
   aircraft, from its own speed along its own bearing. */
function play(type     ,p     ,place     ,audio     ){
 if(!handles(type)||!audio||!root.CinderGunAudio)return false;
 const ctx=audio.ac,player=audio.player;
 const prop=root.CinderGunAudio.propagation(place.distance,{occluded:place.occluded,reference:type==='support-launch'?900:60});
 const b=buffer(ctx,type,p.size||1);
 let level=clamp(prop.gain*(p.volume??1)*(type==='support-launch'?2.2:1.1)*(place.audible??1)*(place.makeup||1),0,1.6);
 const closing=(p.speed||150)*Math.cos((p.angle||0)-Math.atan2(place.dy||0,place.dx||1))*Math.hypot(place.dx||0,place.dy||0)/Math.max(1,place.distance);
 /* (7.38: the speed of sound the battle's own air's at the sound's height, sound-air.ts cAir; 343 without it) */
 const SAc=root.CinderSoundAir,cA=SAc&&SAc.cAir&&SAc.SA.on!==false&&typeof sim!=='undefined'&&sim&&sim.map?SAc.cAir(sim,Number.isFinite(p.z)?p.z:120):343;
 const rate=clamp(cA/(cA-clamp(closing,-300,300)),.55,1.9);
 const id=p.id;
 /* (The air aloft 7.38) an aircraft's sound through its own path's air (sound-air.ts): the loss at 250 Hz as a gain, the
    low pass where the air has taken 3 dB more, not the distance's curve. (A jet the battle flies by its id is a voice of
    vehicle-voice.js's now, heard from where it was; what comes here is the one-shots with no id, from the soundscape's
    assumed 120 m up where the battle gave no height.) */
 const SAr=root.CinderSoundAir,S0=typeof sim!=='undefined'?sim:null,Lis=place.listener;
 if(type==='support-aircraft'&&SAr&&SAr.voice&&SAr.SA.on!==false&&S0&&Lis){
  const g=S0.heightAt?S0.heightAt(p.x,p.y)||0:0,v=SAr.voice(S0,p.x,p.y,Number.isFinite(p.z)?p.z:g+120,Lis.x,Lis.y,Lis.z);
  if(v){level=clamp(level*v.gain,0,1.6);prop.cutoff=Math.min(v.cutoff,place.occluded?prop.cutoff:20000);}
 }
 if(type==='support-aircraft'&&id&&engines.has(id)){
  const e=engines.get(id);e.updated=performance.now();e.gain.gain.setTargetAtTime(player&&player.rangedGain&&!player.cam?player.rangedGain(level,e.src.buffer,true):level,ctx.currentTime,.15);
  e.src.playbackRate.setTargetAtTime(rate,ctx.currentTime,.15);e.tone.frequency.setTargetAtTime(clamp(prop.cutoff,300,20000),ctx.currentTime,.15);
  if(e.pan.pan)e.pan.pan.setTargetAtTime(place.pan||0,ctx.currentTime,.15);return true;
 }
 const src=ctx.createBufferSource();
 src.buffer=b;
 if(type==='support-aircraft'){
  src.loop=!!id;
  /* Doppler. The listener's bearing from the aircraft against the aircraft's heading gives
     the closing rate; 165 m/s against 343 m/s of sound is a shift of about a third, which is
     the whole character of a fast pass. */
  src.playbackRate.value=rate;
 }
 /* (One ear) on the ear's range (gunaudio.js Player.rangedGain), by the buffer's loudest, or its running level for an
    aircraft's loop; the far listener's lift (place.makeup) is the range's now */
 if(player&&player.rangedGain&&!player.cam)level=player.rangedGain(level,b,type==='support-aircraft'&&!!id);
 const gain=ctx.createGain();
 gain.gain.value=level;
 const tone=ctx.createBiquadFilter();
 tone.type='lowpass';
 tone.frequency.value=clamp(prop.cutoff,300,20000);
 const pan=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();if(pan.pan)pan.pan.value=place.pan||0;
 src.connect(tone);tone.connect(gain);gain.connect(pan);
 pan.connect(player&&player.master?player.master:ctx.destination);
 src.onended=()=>{src.disconnect();tone.disconnect();gain.disconnect();pan.disconnect();};
 const when=ctx.currentTime+Math.min(prop.delay,6);
 try{src.start(when);}catch(e){return false;}
 if(type==='support-aircraft'&&id)engines.set(id,{src,gain,pan,tone,ctx,updated:performance.now()});
 return true;
}

const API={TYPES,handles,play,renderLaunch,renderIncoming,renderAircraft,renderGunRun,RENDER,cache,engines,stopEngines};
root.CinderSupportAudio=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof globalThis!=='undefined'?globalThis:this);
