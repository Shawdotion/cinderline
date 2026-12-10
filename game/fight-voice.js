/* GENERATED from src/fight-voice.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The fight's voice (From life 7.336) — what a landed blow sounds like, made from the blow's own numbers.

   A landed blow was one of four takes of a sine swept from 150 to 80 Hz with a click before it, at one loudness, whatever
   struck, whatever it met and however hard: a fist on a jaw, a rifle's butt on a helmet and a boot in a man's ribs were
   the same sound. Here the sound is made the way the thing makes it:

     THE PUSH      the force between the two as they meet, rising fast as the surfaces come together and falling as they
                   part: t/Tr · exp(1 − t/Tr), its whole length the contact time Tc the battle's own numbers give
                   (Tc = 2 J / F: the impulse over the peak force; 7 ms for a fist on a jaw, 20 to 40 into a belly), its
                   rise Tr about a fifth of that. Often a second, lesser meeting follows (the knuckles, then the rest of
                   the hand; a butt's toe, then its heel).
     WHAT RINGS    the part struck, and what struck it, each a few damped modes (Hz, Q, share) rung by how fast the push
                   changes, so a quick hard blow rings the high ones (a crack) and a slow one only the low (a thud),
                   without either being asked for. A chest is its wall on the air in the lungs (about 60 Hz: von Gierke
                   1971) and its ribs; a belly lower and deader; a head its flesh and, under it, the skull (its first
                   resonances near 1 kHz in the living head, well damped: Håkansson et al. 1994) and the teeth coming
                   together; a limb muscle on a long bone; a steel helmet on its liner a shell that rings and is damped
                   by the head in it (EST: gone in a tenth of a second). A fist adds nothing of its own; a butt or a
                   haft is a block of wood; a tool's steel rings; a boot is dull.
     THE SLAP      the surfaces themselves meeting: a burst of noise over the rise, bright for skin on skin, dull
                   through cloth, slight for steel on steel (which rings instead).
     NO TWO ALIKE  every mode's pitch, damping and share, the rise, the second meeting and the slap are drawn afresh
                   from the take's seed (pitch by 7 %, share by 3 dB), as no two blows meet in the same place the same way.

   And THE BREATH of the man struck in the body: the air a blow drives out of him, through his own throat (his pitch and
   the length of his tract, voice-live.ts's record of him): noise through an open mouth, and for a hard blow his voice
   in it for a tenth of a second, falling (a grunt), with the jitter of a voice not held.

   And THE FALL: a man going down is heard as his body is drawn meeting the ground, part by part (his knees, his hip, his
   shoulders, his head, an arm flung out: melee-figure.ts says which, how fast and how heavy). Each is this same voice
   with the ground as what struck: the part rings as it does under a blow, the two together for as long as the part
   and the ground give (a chest on a road 24 ms, a knee 10, anything in mud or snow 50 and more, which is why a fall
   in snow is a soft thump), and boards boom under him (the floor's bay). The ground's own answer beyond that (stones
   shifting, a splash) is not made here.

   A THRUST or A CUT that lands is the same again: the point or the edge rings nothing of its own, the push is long and
   soft (the blade going in or drawn across), and what is heard is the cloth and the flesh parting (the slap's band,
   high) over the body's dull answer.

   The numbers are reasoned or EST, not fitted to recordings.

   THE CONTRACT:
   CinderFightVoice.render({sampleRate, by:'fist'|'wood'|'steel'|'boot'|'point'|'edge'|'ground'|'boards',
                            on:'head'|'helmet'|'plate'|'chest'|'belly'|'limb', Tc (s),
                            cloth (0..1, optional), seed}) -> Float32Array, peak 0.9 (its level is the player's to set)
   CinderFightVoice.breath({sampleRate, J (N s), hz, tract, breathy, rasp, seed}) -> Float32Array, peak 0.8
   Pure: reads nothing, keeps nothing; the same spec gives the same samples. Played by melee-audio.ts. */
(function(root     ){
'use strict';
const TAU=6.283185307179586,TR0=.0015;
const clamp=(x     ,a     ,b     )=>x<a?a:x>b?b:x;
function rng(seed     ){let s=(seed>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
const gauss=(r     )=>(r()+r()+r()+r()-2)*1.732;          // about a unit normal (four draws)
function hash(s     ){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}

/* modes: [Hz, Q, share] (see the header for where each comes from) */
const STRUCK     ={
 head:[[190,1.6,1],[620,2.2,.55],[1500,3,.35],[2600,2.5,.18]],
 helmet:[[310,2,.5],[1150,28,.8],[1920,34,.6],[3150,30,.35]],
 plate:[[240,3,.7],[980,9,.5],[2300,11,.25]],            // a plate on its padding and the body under it (EST)
 chest:[[62,2.2,1],[140,1.8,.7],[380,1.4,.25]],
 belly:[[45,1.1,1],[105,1.2,.55],[260,1,.15]],
 limb:[[120,1.6,.9],[480,2.2,.5],[1100,2,.2]]
};
const STRIKER     ={
 fist:[],
 wood:[[540,9,.5],[1480,7,.35],[2900,5,.15]],
 steel:[[880,30,.4],[2350,36,.3],[4100,30,.15]],
 boot:[[150,1.5,.5],[700,1.5,.2]],
 point:[],edge:[],ground:[],
 boards:[[55,4,.8],[160,5,.4],[420,6,.2]]                 // a boarded floor's bay and its planks (EST)
};
/* the slap: its band (Hz, Hz) and share, by what struck */
const SLAP     ={fist:[1200,3500,1],wood:[700,2200,.6],steel:[1500,5000,.35],boot:[400,1500,.7],
 point:[1500,6000,.8],edge:[2000,7000,1.5],ground:[250,1500,.9],boards:[300,1800,.9]};
const FV     =root.CinderFightVoice={version:1,STRUCK,STRIKER,SLAP,stats:{blows:0,breaths:0}};

/* one damped mode rung by x, added to out with a share g (a two-pole resonator, its peak gain one) */
function ring(x     ,out     ,sr     ,f     ,Q     ,g     ){
 const th=TAU*Math.min(f,sr*.45)/sr,rr=Math.exp(-Math.PI*f/(Math.max(.5,Q)*sr)),a1=2*rr*Math.cos(th),a2=-rr*rr;
 const b0=(1-rr)*Math.sqrt(1-2*rr*Math.cos(2*th)+rr*rr);
 let y1=0,y2=0;
 for(let i=0;i<x.length;i++){const y=b0*x[i]+a1*y1+a2*y2;y2=y1;y1=y;out[i]+=g*y;}
}
function finish(out     ,sr     ,peak     ){
 /* nothing below hearing, and the last hundredth of a second eased to nothing */
 let lp=0,m=0;const k=1-Math.exp(-TAU*25/sr),n=out.length,tail=Math.min(n,Math.round(sr*.012));
 for(let i=0;i<n;i++){lp+=k*(out[i]-lp);out[i]-=lp;if(i>=n-tail)out[i]*=(n-1-i)/tail;const a=Math.abs(out[i]);if(a>m)m=a;}
 if(m>0){const s=peak/m;for(let i=0;i<n;i++)out[i]*=s;}
 return out;
}

FV.render=function(spec     ){
 const sr=spec.sampleRate||48000,by=STRIKER[spec.by]?spec.by:'fist',on=STRUCK[spec.on]?spec.on:'chest';
 const Tc=clamp(+spec.Tc||.008,.003,.06),r=rng(Math.imul((spec.seed|0)+1,2654435761)^hash(by+':'+on));
 const cloth=clamp(spec.cloth==null?(on==='head'||on==='helmet'?0:.7):+spec.cloth,0,1);
 const ringy=on==='helmet'||by==='steel',n=Math.round(sr*(ringy?.42:.28));
 const out=new Float32Array(n),e=new Float32Array(n),de=new Float32Array(n);
 /* the push, and (often) a second, lesser meeting */
 const Tr=Tc*(.16+.08*r());
 const push=(t0     ,g     )=>{for(let i=Math.max(0,Math.round(t0*sr));i<n;i++){const t=(i/sr-t0)/Tr;if(t>16)break;e[i]+=g*t*Math.exp(1-t);}};
 push(.004,1);
 if(r()<.55)push(.004+Tc*(.5+.8*r()),.2+.3*r());
 /* how fast it changes, as a share of a quick blow's (a rise of 1.5 ms): what rings the modes */
 for(let i=1;i<n;i++)de[i]=(e[i]-e[i-1])*sr*TR0;
 /* the push itself, through the flesh: the dull weight under everything */
 {const k=1-Math.exp(-TAU*clamp(.9/Tc,60,400)/sr);let lp=0;for(let i=0;i<n;i++){lp+=k*(e[i]-lp);out[i]+=.5*lp;}}
 for(const m of STRUCK[on].concat(STRIKER[by])){
  const f=m[0]*(1+.07*gauss(r)),Q=m[1]*clamp(1+.2*gauss(r),.5,1.6),g=m[2]*Math.pow(10,3*gauss(r)/20);
  ring(de,out,sr,f,Q,g);
 }
 /* the slap of the surfaces: noise over the rise, in its band, duller and less through cloth */
 {const sl=SLAP[by],x=new Float32Array(n),dur=Math.max(.004,Tc*1.2),g=sl[2]*(1-.6*cloth)*(on==='helmet'?.3:1)*Math.sqrt(TR0/Tr)*Math.pow(10,4*gauss(r)/20);
  const lo=sl[0]*(1-.5*cloth),hi=sl[1]*(1-.6*cloth),fc=Math.sqrt(lo*hi),Q=clamp(fc/(hi-lo),.4,3),t0=.004;
  for(let i=Math.round(t0*sr);i<n;i++){const t=i/sr-t0;if(t>dur*4)break;x[i]=(r()*2-1)*(t/Tr<1?t/Tr:1)*Math.exp(-t/(dur*.6));}
  ring(x,out,sr,fc,Q,g*1.6);
 }
 FV.stats.blows++;
 return finish(out,sr,.9);
};

/* The breath a blow to the body drives out of a man, through his own throat. hz: his pitch; tract: his tract as a share
   of the average man's (it scales his formants); breathy, rasp: his voice's own (voice-live.ts). */
FV.breath=function(spec     ){
 const sr=spec.sampleRate||48000,r=rng(Math.imul((spec.seed|0)+7,2246822519)),k=clamp((+spec.J||8)/20,0,1);
 const hz=clamp(+spec.hz||120,70,220),tract=clamp(+spec.tract||1,.8,1.25),rasp=clamp(+spec.rasp||0,0,1),br=clamp(spec.breathy==null?.4:+spec.breathy,0,1);
 /* it follows the blow by the time the push takes to reach his chest's air (EST 35 ms) */
 const o=Math.round(sr*.035),n=Math.round(sr*(.2+.22*k))+o,src=new Float32Array(n),out=new Float32Array(n);
 /* the air: turbulence at the throat and lips, let go at once and dying as his chest empties */
 const tau=.05+.09*k;
 for(let i=o;i<n;i++){const t=(i-o)/sr;src[i]=(r()*2-1)*(.35+.5*br)*Math.min(1,t/.012)*Math.exp(-t/tau);}
 /* his voice in it, for a blow hard enough to take it from him: pulses from his cords, falling in pitch as the push
    behind them goes, each period a little off the last (more for a rough voice) */
 if(k>.3){
  const len=.07+.1*k,f0=hz*(1.2+.25*k),f1=hz*.82;let ph=0,per=1,amp=1,lp1=0,lp2=0;
  for(let i=o;i<n;i++){
   const t=(i-o)/sr;if(t>len*2.2)break;
   const f=(f1+(f0-f1)*Math.exp(-t/(len*.6)))*per;ph+=f/sr;
   if(ph>=1){ph-=1;per=1+(.025+.07*rasp)*gauss(r);amp=clamp(1+.12*gauss(r),.6,1.4);}
   /* one pulse of the cords: opening slowly, shutting fast (a ramp to its end), smoothed twice for the tilt of a voice */
   const g=(ph<.6?ph/.6:0)*amp*Math.min(1,t/.008)*Math.exp(-t/len);
   lp1+=.35*(g-lp1);lp2+=.35*(lp1-lp2);src[i]+=(lp2-g*.15)*1.4*(k-.3)/.7;
  }
 }
 /* his tract, the mouth open on a middle vowel, or rounder (drawn): three formants at his own length */
 const round=r()<.4,F=round?[430,950,2400]:[560,1350,2500],B=[90,110,170],G=[1,.5,.22];
 for(let j=0;j<3;j++){const f=F[j]/tract*(1+.04*gauss(r));ring(src,out,sr,f,f/B[j],G[j]);}
 FV.stats.breaths++;
 return finish(out,sr,.8);
};
})(typeof self!=='undefined'&&typeof window==='undefined'?self:typeof window!=='undefined'?window:globalThis);
