/* GENERATED from src/ambience.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hunters 4.2 — the sound of the place: the sea, the river, and the birds.

   soundscape.js decides what reaches the ear of everything the battle does. This is what the place does
   whether there is a battle or not, synthesised like every other sound in the program (nothing recorded):

     THE SURF     each wave heard breaking when it is seen breaking (water.js runs the swell on the same
                  clock): a curl and a crash, and the wash running up the sand and draining back; under it
                  the bed of the rest of the coast breaking, a long way off. Loud on the beach, a murmur
                  from up in the dunes, nothing from inland.
     THE RIVER    running water: a low rush and the small glugs and chatter of it over its bed, louder
                  at a ford, where it runs shallow over stones, than in the deep reach.
     THE BIRDS    what each flock is doing (birds.js): singing, calling, the alarm when something comes
                  too near, and the clatter of wings when they go.

   Every sound is placed where it is and goes through the same ear as everything else — the same falling
   off with distance, the same air, the same noise floor, the same deafness after a burst close by. */
(function(){
'use strict';
if(typeof document==='undefined'||typeof updateVehicleAudio!=='function'||!window.CinderSoundscape)return;
const SS=window.CinderSoundscape,clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));

/* ---- making the sounds -------------------------------------------------------------------------------- */

function rngOf(seed     ){let s=(seed>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
/* One-pole low-pass and high-pass, run in place over a buffer. */
function lp(x     ,f     ,sr     ){const a=1-Math.exp(-2*Math.PI*f/sr);let y=0;for(let i=0;i<x.length;i++){y+=a*(x[i]-y);x[i]=y;}return x;}
function hp(x     ,f     ,sr     ){const a=Math.exp(-2*Math.PI*f/sr);let y=0,p=0;for(let i=0;i<x.length;i++){const v=x[i];y=a*(y+v-p);p=v;x[i]=y;}return x;}
/* A two-pole band-pass (RBJ), in place. */
function bp(x     ,f     ,q     ,sr     ){const w=2*Math.PI*f/sr,al=Math.sin(w)/(2*q),c=Math.cos(w),b0=al,b2=-al,a0=1+al,a1=-2*c,a2=1-al;
 let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<x.length;i++){const v=x[i],y=(b0*v+b2*x2-a1*y1-a2*y2)/a0;x2=x1;x1=v;y2=y1;y1=y;x[i]=y;}return x;}
function norm(x     ,peak     ){let m=0;for(let i=0;i<x.length;i++)m=Math.max(m,Math.abs(x[i]));const k=m>0?(peak||.9)/m:1;for(let i=0;i<x.length;i++)x[i]*=k;return x;}
function noise(n     ,r     ){const x=new Float32Array(n);for(let i=0;i<n;i++)x[i]=r()*2-1;return x;}
/* A loop's seam: the tail cross-faded into the head. */
function seam(x     ,sr     ,sec     ){const n=Math.round(sr*(sec||.25)),out=x.subarray(0,x.length-n).slice();for(let i=0;i<n;i++){const w=i/n;out[i]=out[i]*w+x[x.length-n+i]*(1-w);}return out;}

/* A wave breaking: the curl, the crash, and the wash up the sand and back. */
function renderBreak(sr     ,seed     ){
 const r=rngOf(seed),n=Math.round(sr*6.2),out=new Float32Array(n);
 const crash=lp(noise(n,r),900,sr),crash2=lp(noise(n,r),260,sr);
 const hiss=hp(noise(n,r),2400,sr),fizz=hp(noise(n,r),5200,sr);
 const peak=.42+r()*.25;
 for(let i=0;i<n;i++){
  const t=i/sr;
  const curl=t<peak?Math.pow(t/peak,2.2):Math.exp(-(t-peak)*1.6);
  const body=t<peak?Math.pow(t/peak,1.4)*.5:Math.exp(-(t-peak)*.85);
  const run=t<.7?0:t<2.3?(t-.7)/1.6:Math.exp(-(t-2.3)*.9);
  const bubbles=.6+.4*Math.sin(t*37+r()*.2)*Math.sin(t*23);
  out[i]=crash[i]*curl*1.3+crash2[i]*body*1.8+hiss[i]*run*.55*bubbles+fizz[i]*run*.3;
 }
 /* In and out at the ends. */
 const f=Math.round(sr*.04);for(let i=0;i<f;i++){out[i]*=i/f;out[n-1-i]*=i/f;}
 return norm(out,.85);
}
/* The rest of the coast, breaking a long way off: a low roar that swells with the swell. */
function renderSurfBed(sr     ,seed     ,period     ){
 const r=rngOf(seed),sec=period*2,n=Math.round(sr*sec)+Math.round(sr*.3),out=lp(noise(n,r),330,sr),hi=lp(hp(noise(n,r),900,sr),2600,sr);
 for(let i=0;i<n;i++){const t=i/sr,s=.55+.45*Math.pow(Math.max(0,Math.sin(Math.PI*2*t/period+r()*.02)),2);out[i]=out[i]*s*1.4+hi[i]*s*.25;}
 return norm(seam(out,sr,.3),.7);
}
/* A river: the rush of it, and the glugs and chatter over its bed. `chatter` 0 a deep slow reach, 1 a ford. */
function renderRiver(sr     ,seed     ,chatter     ){
 const r=rngOf(seed),sec=7,n=Math.round(sr*sec)+Math.round(sr*.3);
 const out=lp(noise(n,r),420+chatter*500,sr);
 for(let i=0;i<n;i++)out[i]*=.5+.12*Math.sin(i/sr*1.3);
 const g=Math.round(30+chatter*110);
 for(let k=0;k<g;k++){
  const at=Math.floor(r()*(n-sr*.12)),len=Math.round(sr*(.025+r()*.06)),f0=260+r()*500+chatter*400,f1=f0*(1.4+r()*.9),amp=(.18+r()*.3)*(.5+chatter*.6);
  let ph=0;for(let i=0;i<len;i++){const t=i/len,f=f0+(f1-f0)*t;ph+=2*Math.PI*f/sr;out[at+i]+=Math.sin(ph)*amp*Math.sin(Math.PI*t)*Math.exp(-t*2);}
 }
 const fizz=hp(noise(n,r),3500,sr);for(let i=0;i<n;i++)out[i]+=fizz[i]*(.05+chatter*.08);
 return norm(seam(out,sr,.3),.7);
}

/* An outboard motor: the firing note and its harmonics, the prop wash under it, a little buzz off the cowl. */
function renderOutboard(sr     ,seed     ){
 const r=rngOf(seed),sec=3,n=Math.round(sr*sec)+Math.round(sr*.3),out=new Float32Array(n);
 const f0=96;let ph=0;
 for(let i=0;i<n;i++){const t=i/sr,f=f0*(1+.012*Math.sin(t*5.3));ph+=2*Math.PI*f/sr;
  out[i]=Math.sin(ph)*.5+Math.sin(ph*2)*.32+Math.sign(Math.sin(ph*3))*.12+Math.sin(ph*4.02)*.12;}
 const wash=lp(noise(n,r),700,sr),hiss=hp(noise(n,r),3000,sr);
 for(let i=0;i<n;i++)out[i]=out[i]*.7+wash[i]*.9+hiss[i]*.08;
 return norm(seam(out,sr,.3),.7);
}

/* ---- playing them ---------------------------------------------------------------------------------------- */

const BUF=new Map();
function buffer(key     ,make     ){
 let b=BUF.get(key);
 if(b)return b;
 const ac=audio.ac,data=make(ac.sampleRate);
 b=ac.createBuffer(1,data.length,ac.sampleRate);b.copyToChannel(data,0);
 BUF.set(key,b);return b;
}
/* A bed: a loop at a place, faded in and out as it comes into and goes out of hearing, panned and dulled with
   distance. Routed through the player's bus, so it goes through the same ears as the battle. */
const BEDS=new Map();
function bed(id     ,make     ,pl     ,volume     ,bufKey      ){
 const ac=audio.ac,player=audio.player;
 let v=BEDS.get(id);
 if(!v){
  const src=ac.createBufferSource();src.buffer=buffer(bufKey||id,make);src.loop=true;
  const filt=ac.createBiquadFilter();filt.type='lowpass';filt.frequency.value=8000;
  const g=ac.createGain();g.gain.value=0;
  const pan=ac.createStereoPanner?ac.createStereoPanner():ac.createGain();
  src.connect(filt);filt.connect(g);g.connect(pan);pan.connect(player.bus);
  src.start(ac.currentTime+.05,Math.random()*2);
  v={src,filt,g,pan};BEDS.set(id,v);
 }
 const t=ac.currentTime;
 v.g.gain.setTargetAtTime(volume,t,.35);
 if(v.pan.pan&&pl)v.pan.pan.setTargetAtTime(clamp(pl.pan,-1,1)*.8,t,.3);
 if(pl)v.filt.frequency.setTargetAtTime(clamp(16000/(1+pl.distance/60),900,16000),t,.3);
 v.seen=true;
}
function quiet(id     ){const v=BEDS.get(id);if(!v)return;v.g.gain.setTargetAtTime(0,audio.ac.currentTime,.4);}
function dropUnseen(){for(const [id,v] of BEDS){if(!v.seen){quiet(id);if(v.g.gain.value<.002){try{v.src.stop();v.src.disconnect();}catch(e){}BEDS.delete(id);}}v.seen=false;}}

/* ---- the sea ----------------------------------------------------------------------------------------------- */

let surfCycle=-1;
function sea(L     ){
 const sh=sim.shore,Wt=window.CinderWater;
 if(!sh||!Wt)return;
 const y=clamp(L.y,0,sim.map.h),p={x:sim.shoreLine(y),y};
 /* A breaking wave, at about a metre: some 98 dB; the air takes little of it. */
 const pl=SS.heard(p,98,.0025,.6);
 const period=Wt.surf.period;
 if(pl){
  bed('surf-bed',(sr     )=>renderSurfBed(sr,71,period),pl,clamp(.55*pl.audible,0,.6));
  const wait=Wt.nextBreak(),cycle=Math.floor((Wt.clock()+wait)/period);
  if(wait<.45&&cycle!==surfCycle){
   surfCycle=cycle;
   const k=cycle%3;
   audio.player.play(buffer('surf-break-'+k,(sr     )=>renderBreak(sr,900+k*37)),Object.assign({},pl,{when:audio.ac.currentTime+wait,skipDelay:false,volume:.9*pl.audible,reference:40,env:'open',wet:.25,priority:true}));
  }
 }
}

/* ---- rivers ------------------------------------------------------------------------------------------------ */

function rivers(L     ){
 for(const ch of sim.channels||[]){
  /* The nearest stretch of it, and how shallow it is there. */
  let best=null;
  for(const s of ch.segs){
   const dx=s.bx-s.ax,dy=s.by-s.ay,t=clamp(((L.x-s.ax)*dx+(L.y-s.ay)*dy)/(s.len*s.len),0,1);
   const x=s.ax+dx*t,y=s.ay+dy*t,d=Math.hypot(L.x-x,L.y-y);
   if(!best||d<best.d)best={x,y,d,along:s.along+t*s.len};
  }
  if(!best)continue;
  const ford=(ch.fords||[]).some((f     )=>Math.abs(f.along-best.along)<f.length*1.5);
  /* A slow reach is quiet — a few tens of decibels at the bank; water running shallow over stones is not. */
  const pl=SS.heard({x:best.x,y:best.y,z:ch.level},ford?82:70,.004,ch.level+.2);
  if(!pl)continue;
  bed('river-'+ch.id+(ford?'-ford':''),(sr     )=>renderRiver(sr,ford?17:5,ford?1:.25),pl,clamp((ford?.7:.5)*pl.audible,0,.7),ford?'river-ford':'river-reach');
 }
}

/* ---- boats ----------------------------------------------------------------------------------------------------- */

function boats(){
 for(const b of sim.boats||[]){
  if(b.state==='GONE'||b.state==='SUNK')continue;
  /* Two outboards at full chat: about 100 dB at a metre; idling in the surf, much less. */
  const load=clamp((b.speed||0)/10,.15,1);
  const pl=SS.heard({x:b.x,y:b.y},84+16*load,.003,.8);
  if(!pl){quiet('boat-'+b.id);continue;}
  bed('boat-'+b.id,(sr     )=>renderOutboard(sr,31),pl,clamp((.35+.5*load)*pl.audible,0,.85),'outboard');
  const v=BEDS.get('boat-'+b.id);if(v)v.src.playbackRate.setTargetAtTime(.75+load*.5,audio.ac.currentTime,.3);
 }
}

/* ---- every frame the soundscape is updated ----------------------------------------------------------------- */

const hooks       =[];
/* A loop's pitch, for things whose note is their speed: an outboard, a drone's rotors (Factions 4.3). */
function rate(id     ,v     ){const b=BEDS.get(id);if(b)b.src.playbackRate.setTargetAtTime(v,audio.ac.currentTime,.15);}
window.CinderAmbience={add(fn     ){hooks.push(fn);},buffer,bed,quiet,rate,rngOf,lp,hp,bp,norm,noise};
const base=updateVehicleAudio;
updateVehicleAudio=function(){
 base();
 try{
  if(!audio||!audio.player)return;
  if(!audioOn){for(const id of BEDS.keys())quiet(id);dropUnseen();return;}
  const L=SS.listener();
  sea(L);rivers(L);boats();
  for(const f of hooks)f(L);
  dropUnseen();
 }catch(e){if(!updateVehicleAudio.warned){updateVehicleAudio.warned=true;console.warn('Cinderline ambience:',e);}}
};
})();
