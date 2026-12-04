/* Mic wind 7.250: the wind at a camera's microphone port. node tests/test-micwind-7250.cjs */
'use strict';
const G=require('../game/gunaudio.js');
let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
const sr=48000,dB=x=>10*Math.log10(x);
const gen=(g,fx,secs,seed)=>{const W=new G.WindPort(sr,seed||3),N=Math.round(sr*secs),L=new Float32Array(N),R=new Float32Array(N);
 for(let i=0;i<N;i+=128){const n=Math.min(128,N-i);W.run([L.subarray(i,i+n),R.subarray(i,i+n)],n,g,fx);}return[L,R];};
/* a density at f (per Hz) by Goertzel over one-second Hann windows, averaged */
function psd(x,f){const seg=sr,nS=Math.floor(x.length/seg);let acc=0;
 for(let s=0;s<nS;s++){const o=s*seg,w=2*Math.PI*f/sr,cw=2*Math.cos(w);let s1=0,s2=0;
  for(let i=0;i<seg;i++){const h=.5-.5*Math.cos(2*Math.PI*i/seg),v=x[o+i]*h+cw*s1-s2;s2=s1;s1=v;}
  acc+=(s1*s1+s2*s2-cw*s1*s2)*2/(sr*seg*.375);}
 return acc/nS;}

/* 1. the turbulence's -5/3 below the body's corner, steeper above it; the two ports' noises apart */
{const [L,R]=gen(1,3000,24),[L2]=gen(1,100,24,5);
 const lo=(dB(psd(L,300))-dB(psd(L,30))),hi=(dB(psd(L2,5000))-dB(psd(L2,1000)))/Math.log10(5);
 let a=0,b=0,c=0;for(let i=0;i<L.length;i++){a+=L[i]*R[i];b+=L[i]*L[i];c+=R[i]*R[i];}const r=a/Math.sqrt(b*c);
 ok(Math.abs(lo+16.7)<2.5&&hi<-22&&Math.abs(r)<.05,'the slope '+lo.toFixed(1)+' dB a decade under the corner (-16.7), '+hi.toFixed(1)+' over it (-26.7 and steeper); the ports apart, r '+r.toFixed(3));}

/* 2. louder by the square of the wind and the turbulence it carries: 14 dB or so for each doubling; rougher ground louder */
{const w5=G.portWind(5,2,.1),w10=G.portWind(10,2,.1),wu=G.portWind(5,2,.5);
 ok(Math.abs(w5.Lp-91)<3&&w10.Lp-w5.Lp>12&&w10.Lp-w5.Lp<17&&wu.Lp>w5.Lp+2,'a 5 m/s wind at the port '+w5.Lp.toFixed(1)+' dB, 10 m/s '+w10.Lp.toFixed(1)+', 5 m/s over a town '+wu.Lp.toFixed(1));}

/* 3. a gale overloads the capsule; a breeze does not (bus 1.0 is the capsule's overload point) */
{const over=U=>{const w=G.portWind(U,2,.1),[L]=gen(w.g,w.fx,4);let n=0;for(const v of L)if(Math.abs(v)>1)n++;return n/L.length;};
 const o5=over(5),o20=over(20);
 ok(o5===0&&o20>.01,'samples over the capsule\'s overload: a 5 m/s wind '+(100*o5).toFixed(2)+' %, a 20 m/s gale '+(100*o20).toFixed(1)+' %');}

/* 4. and the camera's own level turns everything down under it: a steady 1 kHz tone (80 dB at the port) through the capsule
   and the level, alone and in a 15 m/s wind */
{const CAM=G.CAM,cap=x=>x>=0?CAM.ceil*Math.tanh(x/CAM.ceil):CAM.ceil*CAM.neg*Math.tanh(x/(CAM.ceil*CAM.neg));
 const run=U=>{const secs=8,N=sr*secs,A=Math.pow(10,(80-CAM.aop)/20)*Math.SQRT2,w=G.portWind(U,2,.1),[L,R]=U>0?gen(w.g,w.fx,secs):[new Float32Array(N),new Float32Array(N)];
  const lv=new G.CameraLevel(CAM,sr),I=[new Float32Array(N),new Float32Array(N)],O=[new Float32Array(N),new Float32Array(N)];
  for(let i=0;i<N;i++){const t=A*Math.sin(2*Math.PI*1000*i/sr);I[0][i]=cap(t+L[i]);I[1][i]=cap(t+R[i]);}
  for(let i=0;i<N;i+=128)lv.run([I[0].subarray(i,i+128),I[1].subarray(i,i+128)],[O[0].subarray(i,i+128),O[1].subarray(i,i+128)],Math.min(128,N-i));
  return dB(psd(O[0].subarray(4*sr),1000));};
 const calm=run(0),windy=run(15);
 ok(calm-windy>6,'the tone through the camera in a calm and in a 15 m/s wind: '+(calm-windy).toFixed(1)+' dB down under the wind');}

console.log(fail?fail+' FAILED':'all passed');process.exit(fail?1:0);
