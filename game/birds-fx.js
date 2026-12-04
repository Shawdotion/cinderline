/* GENERATED from src/birds-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hunters 4.2 — the birds (birds.js), seen and heard.

   SEEN. Each bird is drawn where its flock is: in a row along the ridge of a roof or a wire, through the crown
   of a tree, scattered over the ground with their heads going down to feed; a bird sitting has its body and
   its head and its tail, and a bird flying has its wings, beating at its own rate — a pigeon's quick clatter,
   a crow's slow rowing, a gull's long glide between beats. A flock that goes up does not go up as one: the
   nearest bird first and the rest after it in a ragged half-second, and in the air it is a loose cloud, each
   bird wandering in it. Nothing is drawn of a flock that has gone.

   HEARD. Synthesised like every other sound here, each kind its own voice: the rook's "kaah", the carrion
   crow's three harsh caws, the raven's deep "kronk", the wood pigeon's five-note coo, the feral pigeon's
   burble, the starling's chatter of whistles and clicks, the sparrow's chirp, the finches' and tits' song,
   the skylark's endless warble high up, the lapwing's "pee-wit", the gull's "kyow". A flock that is
   disturbed scolds before it goes; the wings when it goes are a clatter in proportion to how many there
   are. By night the day birds are silent and an owl calls out of the trees; at first light they all sing;
   when the shooting starts there is nothing. Every call is placed where the bird is and goes through the
   same ears as the battle (soundscape.js). Presentation only. */
(function(){
'use strict';
if(typeof document==='undefined')return;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));

/* ---- seen ------------------------------------------------------------------------------------------------- */

function hash(a     ,b     ){let h=(Math.imul(a|0,2654435761)^Math.imul((b|0)+0x9e37,1597334677))>>>0;h^=h>>>15;h=Math.imul(h,2246822519)>>>0;h^=h>>>13;return(h>>>0)/4294967296;}
/* Wingbeats a second, and how much of the time a kind glides between beats. */
const FLAP     ={rook:[3.6,.25],crow:[3.8,.2],raven:[3.2,.35],woodpigeon:[6.5,.15],pigeon:[7,.1],rockdove:[7,.1],starling:[10,.2],
 sparrow:[13,.1],songbird:[14,.3],lark:[12,.2],lapwing:[4.5,.15],gull:[2.6,.55]};
const COLS     ={};
function colOf(A     ,k     ,K     ){return COLS[k]||(COLS[k]={body:A.col(K.col),dark:A.col(shade(K.col,.62)),bill:A.col(k==='gull'?'#d8b13a':k==='rook'?'#b9b3a6':'#2b2723')});}
function shade(hex     ,f     ){const n=parseInt(hex.slice(1),16),r=(n>>16)&255,g=(n>>8)&255,b=n&255;const c=(v     )=>Math.round(clamp(v*f,0,255)).toString(16).padStart(2,'0');return'#'+c(r)+c(g)+c(b);}

/* Where bird i of a flock sits, about its perch: along it, through a crown, or over the ground. */
function perchSpot(f     ,i     ,out     ){
 const p=f.perch||f.home,K=f.kind,n=f.n;
 const h1=hash(f.seed,i),h2=hash(f.seed,i+977),h3=hash(f.seed,i+1999);
 if(p.kind==='roof'||p.kind==='wire'){
  const along=(i/(Math.max(1,n-1))-.5)*Math.min(p.len||3,n*.32)+(h1-.5)*.12;
  out.x=p.x+Math.cos(p.ang||0)*along;out.y=p.y+Math.sin(p.ang||0)*along;out.z=p.z+(p.kind==='wire'?.03:.02);
  out.yaw=(p.ang||0)+Math.PI/2+(h2<.5?0:Math.PI)+(h3-.5)*.5;
 }else if(p.kind==='tree'){
  const a=h1*6.283,r=Math.sqrt(h2)*(p.len||2)*.55;
  out.x=p.x+Math.cos(a)*r;out.y=p.y+Math.sin(a)*r;out.z=p.z-(h3*1.6);out.yaw=h3*6.283;
 }else{
  const a=h1*6.283,r=Math.sqrt(h2)*(1.2+Math.sqrt(n)*.9);
  out.x=p.x+Math.cos(a)*r;out.y=p.y+Math.sin(a)*r;out.z=null;out.yaw=h3*6.283;
 }
 return out;
}
const SPOT={},FLY     ={};
function drawFlocks(){
 const A=window.CinderGL&&CinderGL.api;
 if(!A||!sim.birds||!sim.birds.length)return;
 const POV=CinderGL.pov,M=CinderSim.Simulation.birdModel,t=sim.time;
 for(const f of sim.birds){
  if(f.state==='AWAY')continue;
  if(POV&&POV.on){if(Math.hypot(f.at.x-POV.eye.x,f.at.y-POV.eye.y)>380)continue;}
  else if(A.inView&&!A.inView(f.at.x,f.at.y,30))continue;
  const K=M.kinds[f.kind],C=colOf(A,f.kind,K),L=K.size,sitting=f.state==='PERCHED'||f.state==='FEEDING';
  const flying=!sitting,cloud=1.5+Math.sqrt(f.n)*1.15;
  const [rate,glide]=FLAP[f.kind]||[6,.2];
  for(let i=0;i<f.n;i++){
   /* A flock goes up raggedly: each bird a moment after the last. */
   const lag=flying&&f.flushedAt!=null&&f.state!=='RETURNING'?hash(f.seed,i+31)*.55:0;
   const up=flying&&(f.state==='RETURNING'||t-(f.flushedAt??-99)>=lag);
   if(!up){
    const s=perchSpot(f,i,SPOT);
    const z=s.z==null?A.hAt(s.x,s.y):s.z;
    /* Feeding: the head goes down and comes up. Alarmed: heads up, still. */
    const peck=f.state==='FEEDING'&&!f.alarmAt?Math.max(0,Math.sin(t*(2.2+hash(f.seed,i+5)*1.5)+i))*.5:0;
    const fx=Math.cos(s.yaw),fy=Math.sin(s.yaw);
    const bz=z+L*.28;
    A.seg(s.x-fx*L*.45,s.y-fy*L*.45,bz+L*.05,s.x+fx*L*.25,s.y+fy*L*.25,bz,L*.36,1,C.body,A.SEG_ROUND|A.SEG_SHADED);
    const hx=s.x+fx*L*.38,hy=s.y+fy*L*.38,hz=bz+L*(.16-peck*.32);
    A.disc(hx,hy,hz,L*.15,1,C.body,1,A.DISC_SHADED);
    A.seg(hx,hy,hz,hx+fx*L*.14,hy+fy*L*.14,hz-L*.04*(1+peck),L*.05,1,C.bill,0);
    A.seg(s.x-fx*L*.45,s.y-fy*L*.45,bz+L*.05,s.x-fx*L*.8,s.y-fy*L*.8,bz+L*.1,L*.14,1,C.dark,0);
    continue;
   }
   /* In the air: a loose cloud round the flock, each bird wandering in it. */
   const h1=hash(f.seed,i+3),h2=hash(f.seed,i+7),h3=hash(f.seed,i+11);
   const w1=t*(.35+h1*.3)+h2*6.283,w2=t*(.31+h2*.27)+h3*6.283;
   const spread=f.state==='FLUSHED'&&t-(f.flushedAt??t)<1.2?.35+.55*(t-f.flushedAt):1;
   FLY.x=f.at.x+(Math.cos(w1)*.7+h1-.5)*cloud*spread;FLY.y=f.at.y+(Math.sin(w2)*.7+h2-.5)*cloud*spread;
   FLY.z=Math.max(A.hAt(FLY.x,FLY.y)+.4,f.at.z+(Math.sin(w1*1.3)*.5+h3-.5)*cloud*.5*spread);
   const yaw=(f.heading||0)+Math.sin(w2)*.25,fx=Math.cos(yaw),fy=Math.sin(yaw),rx=-fy,ry=fx;
   /* The wings: beating, and for some kinds gliding between beats. */
   const ph=t*rate*6.283+h3*6.283,cyc=(t*rate*.25+h1)%1;
   const beat=cyc<glide?.18:Math.sin(ph);
   const span=L*1.05,wz=beat*span*.55,wf=-Math.abs(beat)*L*.12;
   const x=FLY.x,y=FLY.y,z=FLY.z;
   A.seg(x-fx*L*.45,y-fy*L*.45,z,x+fx*L*.4,y+fy*L*.4,z,L*.3,1,C.body,A.SEG_ROUND|A.SEG_SHADED);
   for(const side of [-1,1])
    A.seg(x+fx*L*.05,y+fy*L*.05,z,x+rx*side*span+fx*wf,y+ry*side*span+fy*wf,z+wz,L*.16,1,C.dark,0);
  }
 }
}
function installFlocks(){
 if(typeof appendTacticalEntries!=='function'||appendTacticalEntries.birds)return;
 const previous=appendTacticalEntries;
 appendTacticalEntries=function(entries     ){
  previous(entries);
  if(!window.CinderGL||!CinderGL.active||!window.sim||!sim.birds||!sim.birds.length)return;
  entries.push({depth:-1e9+1,draw:drawFlocks});
 };
 appendTacticalEntries.birds=true;
}
addEventListener('DOMContentLoaded',installFlocks);
if(document.readyState!=='loading')setTimeout(installFlocks,0);

/* ---- heard -------------------------------------------------------------------------------------------------- */

const AM=window.CinderAmbience,SS=window.CinderSoundscape;
if(!AM||!SS)return;
const {rngOf,lp,hp,bp,norm,noise}=AM;
/* A voiced note: a fundamental gliding from f0 to f1 with harmonics weighted by `harm`, an envelope, and some
   breath. Added into `out` at sample `at`. */
function note(out     ,sr     ,at     ,dur     ,f0     ,f1     ,harm     ,breath     ,r     ,vib      ){
 const n=Math.round(dur*sr),N=Math.min(n,out.length-at);let ph=0;
 for(let i=0;i<N;i++){
  const u=i/n,env=Math.min(1,u/.06)*Math.pow(1-u,.6);
  const f=(f0+(f1-f0)*u)*(1+(vib?vib[0]*Math.sin(2*Math.PI*vib[1]*i/sr):0));
  ph+=2*Math.PI*f/sr;
  let v=0;for(let h=0;h<harm.length;h++)v+=Math.sin(ph*(h+1))*harm[h];
  out[at+i]+=v*env+(r()*2-1)*breath*env;
 }
}
/* The rasp in a corvid's call: the note through a nasal formant, with noise riding on it. */
function corvid(sr     ,seed     ,f0     ,len     ,count     ,gap     ,formant     ){
 const r=rngOf(seed),n=Math.round(sr*(count*(len+gap)+.1)),out=new Float32Array(n);
 for(let k=0;k<count;k++){
  const at=Math.round(sr*k*(len+gap)),d=len*(.85+r()*.3),g=f0*(.95+r()*.1);
  note(out,sr,at,d,g*1.05,g*.86,[.5,.8,1,.9,.7,.5,.35,.25],.35,r,[.03,28+r()*10]);
 }
 bp(out,formant,1.1,sr);
 return norm(out,.85);
}
function coo(sr     ,seed     ,notes     ){
 const r=rngOf(seed),total=notes.reduce((a     ,x     )=>a+x[0]+x[1],0)+.1,out=new Float32Array(Math.round(sr*total));
 let at=0;for(const [d,g,f] of notes){note(out,sr,Math.round(at*sr),d,f*1.02,f*.94,[1,.25,.08],.04,r,[.02,6]);at+=d+g;}
 return norm(lp(out,1400,sr),.8);
}
function chirps(sr     ,seed     ,count     ,f0     ,f1     ,dur     ,gap     ,rand     ){
 const r=rngOf(seed),out=new Float32Array(Math.round(sr*(count*(dur+gap)+.1)));
 for(let k=0;k<count;k++){const a=f0*(1+(r()-.5)*rand),b=f1*(1+(r()-.5)*rand);note(out,sr,Math.round(sr*k*(dur+gap)*(1+(r()-.5)*.3)),dur*(.8+r()*.4),a,b,[1,.15],.02,r);}
 return norm(hp(out,1200,sr),.75);
}
const MAKE     ={
 rook:(sr     ,s     )=>corvid(sr,s,560,.38,1+(s%2),.3,1250),
 crow:(sr     ,s     )=>corvid(sr,s,500,.3,3,.32,1150),
 raven:(sr     ,s     )=>corvid(sr,s,270,.26,1+(s%3?1:0),.4,820),
 woodpigeon:(sr     ,s     )=>coo(sr,s,[[.42,.05,360],[.55,.08,400],[.3,.06,360],[.3,.05,350],[.32,.4,340]]),
 pigeon:(sr     ,s     )=>coo(sr,s,[[.25,.02,300],[.42,.05,330],[.35,.3,290]]),
 starling:(sr     ,s     )=>{const r=rngOf(s),n=Math.round(sr*1.6),out=new Float32Array(n);
  for(let k=0;k<26;k++){const at=Math.floor(r()*(n-sr*.15));if(r()<.35){const c=Math.round(sr*.004);for(let i=0;i<c;i++)out[at+i]+=(r()*2-1)*.8;}else note(out,sr,at,.05+r()*.12,1800+r()*3000,1500+r()*3500,[1,.2],.05,r);}
  return norm(hp(out,900,sr),.7);},
 sparrow:(sr     ,s     )=>chirps(sr,s,3+(s%3),3600,2900,.08,.12,.15),
 song:(sr     ,s     )=>s%2?chirps(sr,s,6,5200,3600,.11,.06,.05):chirps(sr,s,9,4400,2600,.06,.03,.3),
 lark:(sr     ,s     )=>{const r=rngOf(s),n=Math.round(sr*3.2),out=new Float32Array(n);for(let k=0;k<70;k++)note(out,sr,Math.floor(r()*(n-sr*.08)),.03+r()*.05,2800+r()*3200,2600+r()*3600,[1,.1],.01,r);return norm(hp(out,2000,sr),.6);},
 lapwing:(sr     ,s     )=>{const r=rngOf(s),out=new Float32Array(Math.round(sr*.75));note(out,sr,0,.22,1500,2900,[1,.3,.1],.05,r);note(out,sr,Math.round(sr*.3),.35,2900,1700,[1,.3,.1],.05,r);return norm(out,.75);},
 gull:(sr     ,s     )=>{const r=rngOf(s),k=2+(s%3),out=new Float32Array(Math.round(sr*(k*.42+.2)));for(let i=0;i<k;i++)note(out,sr,Math.round(sr*i*.42),.36,1450,760,[1,.7,.5,.35,.2],.12,r,[.015,18]);return norm(bp(out,1500,.8,sr),.8);},
 owl:(sr     ,s     )=>{const r=rngOf(s),out=new Float32Array(Math.round(sr*3.4));note(out,sr,0,.75,430,410,[1,.12],.03,r,[.01,5]);
  for(let i=0;i<3;i++)note(out,sr,Math.round(sr*(1.9+i*.17)),.14,420,400,[1,.1],.03,r);note(out,sr,Math.round(sr*2.45),.85,420,380,[1,.12],.03,r,[.035,9]);return norm(lp(out,1200,sr),.7);},
 /* Scolding: a run of hard clicks — a blackbird's chink, a wren's rattle — or a corvid's caws, faster. */
 alarmSmall:(sr     ,s     )=>{const r=rngOf(s),out=new Float32Array(Math.round(sr*1.1));for(let k=0;k<9;k++){const at=Math.round(sr*k*.11),c=Math.round(sr*.012);for(let i=0;i<c;i++)out[at+i]+=Math.sin(i/sr*2*Math.PI*4200)*(1-i/c)+(r()*2-1)*.3*(1-i/c);}return norm(hp(out,2500,sr),.8);},
 alarmCorvid:(sr     ,s     )=>corvid(sr,s,600,.18,5,.08,1350),
 /* Wings: a clatter of wingbeats, each bird's at its own rate and starting a moment after the last. */
 wings:(sr     ,s     ,kind     ,count     )=>{const r=rngOf(s),n=Math.round(sr*2.2),out=new Float32Array(n);
  const [rate]=FLAP[kind]||[6];const clap=kind==='pigeon'||kind==='woodpigeon'||kind==='rockdove';
  for(let b=0;b<count;b++){const start=r()*.5,beats=Math.round(rate*(1.1+r()*.5));
   for(let k=0;k<beats;k++){const at=Math.round(sr*(start+k/rate*(.9+r()*.2)));const len=Math.round(sr*(clap?.025:.06));const amp=(1-k/beats)*(.6+r()*.4);
    for(let i=0;i<len&&at+i<n;i++){const u=i/len;out[at+i]+=(r()*2-1)*amp*Math.sin(Math.PI*u)*(clap&&k<3?1.6:1);}}}
  if(clap)hp(out,700,sr);else{lp(out,1800,sr);hp(out,180,sr);}
  return norm(out,.9);}
};
/* Each kind's voice, how loud at a metre (dB), and calls a minute while it sits undisturbed by day. */
const VOICE     ={rook:['rook',92,7],crow:['crow',94,3],raven:['raven',92,2],woodpigeon:['woodpigeon',76,2],pigeon:['pigeon',66,4],
 rockdove:['pigeon',66,3],starling:['starling',78,8],sparrow:['sparrow',80,10],songbird:['song',86,9],lark:['lark',84,6],lapwing:['lapwing',84,3],gull:['gull',96,6]};
const CORVID=new Set(['rook','crow','raven']);
const VARIANTS=4;
function buf(key     ,make     ){return AM.buffer(key,make);}
function play(key     ,make     ,at     ,dB     ,vol     ,z      ){
 const pl=SS.heard({x:at.x,y:at.y,z:z||at.z||0},dB,.006,z||at.z||1);
 if(!pl)return;
 audio.player.play(buf(key,make),Object.assign({},pl,{volume:clamp(vol*pl.audible,0,1),reference:20,env:'open',wet:.22}));
}
const heard=new WeakMap();
let owlNext=0,lastSim     =null;
function dayFactor(){
 const tod=sim.timeOfDay;
 return tod==='night'?0:tod==='dawn'?2.6:tod==='dusk'?1.2:1;
}
AM.add(function(L     ){
 if(!window.sim||!sim.birds)return;
 if(sim!==lastSim){lastSim=sim;owlNext=0;}
 const M=CinderSim.Simulation.birdModel,now=sim.time,day=dayFactor();
 const wet=sim.weather==='RAIN'||sim.weather==='STORM'?.35:sim.weather==='FOG'?.7:1;
 const din=sim.battleNoise?sim.battleNoise():0;
 for(const f of sim.birds){
  let h=heard.get(f);if(!h){h={flush:null,alarm:null,next:now+hash(f.seed,1)*8};heard.set(f,h);}
  const v=VOICE[f.kind]||VOICE.crow;
  /* Going: the wings, once. */
  if(f.flushedAt!=null&&h.flush!==f.flushedAt&&now-f.flushedAt<1.5){
   h.flush=f.flushedAt;
   const count=Math.min(14,f.n),key='wings-'+f.kind+'-'+Math.min(14,Math.max(2,Math.round(count/3)*3));
   play(key,(sr     )=>MAKE.wings(sr,f.seed%997,f.kind,Math.max(2,Math.round(count/3)*3)),f.at,70+10*Math.log10(1+count),.85,f.at.z);
   /* Corvids go up calling. */
   if(CORVID.has(f.kind))play('alarmCorvid-'+(f.seed%VARIANTS),(sr     )=>MAKE.alarmCorvid(sr,f.seed%VARIANTS+11),f.at,v[1],.8,f.at.z);
  }
  /* Scolding the man coming. */
  if(f.alarmAt&&h.alarm!==f.alarmAt.at){
   h.alarm=f.alarmAt.at;
   const kind=CORVID.has(f.kind)?'alarmCorvid':f.kind==='pigeon'||f.kind==='woodpigeon'||f.kind==='rockdove'?null:'alarmSmall';
   if(kind)play(kind+'-'+(f.seed%VARIANTS),(sr     )=>MAKE[kind](sr,f.seed%VARIANTS+3),f.at,v[1],.8,f.at.z);
  }
  /* Sitting undisturbed: their own calls, as often as that kind calls and the hour has them calling. */
  if((f.state==='PERCHED'||f.state==='FEEDING')&&!f.alarmAt&&now>=h.next){
   const per=v[2]*day*wet*(din>2?0:1);
   h.next=now+(per>0?60/per*(.4+hash(f.seed,Math.floor(now))*1.2):30);
   if(per>0){const k=f.seed%VARIANTS;play(v[0]+'-'+k,(sr     )=>MAKE[v[0]](sr,f.seed%997+k),f.at,v[1],.75,f.at.z);}
  }
 }
 /* By night, an owl in the trees: a tawny owl's hoot every half-minute or so, if it is quiet. */
 if(sim.timeOfDay==='night'&&din<1&&now>=owlNext&&(sim.trees||[]).length){
  owlNext=now+25+hash(Math.floor(now),7)*40;
  const trees=sim.trees.filter((t     )=>!t.felled&&t.h>7);
  if(trees.length&&now-(sim.birds.reduce((a     ,f     )=>Math.max(a,f.lastLoud),-1e9))>90){
   const t=trees[Math.floor(hash(Math.floor(now),3)*trees.length)];
   play('owl-'+(Math.floor(now)%2),(sr     )=>MAKE.owl(sr,41+Math.floor(now)%2),{x:t.x,y:t.y,z:(sim.heightAt?sim.heightAt(t.x,t.y):0)+t.h*.8},88,.7);
  }
 }
});
window.CinderBirdsFX={MAKE,VOICE,drawFlocks};
})();
