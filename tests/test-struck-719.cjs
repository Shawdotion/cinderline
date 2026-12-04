/* Struck 7.0.19: shapes and directions. A round's strike is a strike, not an instrument: no take holds a pitch above a
   boom's or a ladder of sustained partials; each band of its ring dies as the thing does where it stands (built steel,
   bare sheet, a trimmed panel, a hull, a helmet on a head, a plank among its neighbours), and metal outlasts wood; the
   blow carries more of it than the ring does, and keeps it to the end (landing and the ear's overload take no more than
   3 dB off the blow over its ring); no take stands over a strike's ceiling; and a post, a hull, a sheet and a plank are
   further apart than two takes of one of them. The measures are the diagnosis's (instrument.cjs), condensed: pitch
   salience by autocorrelation 40-100 ms after the onset, sustained partials by tracked spectral peaks, T60 per octave by
   Schroeder's integral, the first 8 ms against the next 600; and the critics': the blow over the ring, and the distance
   between two takes in third-octaves every 10 ms over 400 ms. node tests/test-struck-719.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),path=require('node:path');
const G=require(path.join(GAME,'gunaudio.js')),IA=require(path.join(GAME,'impact-audio.js'));
const tests=[];const test=(n,f)=>tests.push([n,f]);
const TAU=Math.PI*2,db=v=>10*Math.log10(Math.max(v,1e-30));

/* ---- the measures, from the onset (the first sample at 2% of the peak) ---- */
function onset(x){let m=0;for(const v of x)m=Math.max(m,Math.abs(v));for(let i=0;i<x.length;i++)if(Math.abs(x[i])>=.02*m)return i;return 0;}
function salience(x,sr,on){
 const a=on+Math.round(.04*sr),N=Math.round(.06*sr),L1=Math.round(.015*sr),g=i=>i<x.length?x[i]:0;let e0=0;for(let n=0;n<N;n++)e0+=g(a+n)**2;
 const w5=Math.round(.005*sr);let b5=0;for(let s=on;s<on+Math.round(.02*sr);s+=w5>>2){let e=0;for(let i=0;i<w5;i++)e+=g(s+i)**2;b5=Math.max(b5,e/w5);}
 const tail=db(e0/N)-db(b5),r=new Float64Array(L1+2);let eL=e0;
 for(let L=1;L<=L1+1;L++){eL+=g(a+N-1+L)**2-g(a+L-1)**2;let s=0;for(let n=0;n<N;n++)s+=g(a+n)*g(a+n+L);r[L]=s/Math.sqrt(e0*Math.max(eL,1e-30));}
 let z=1;while(z<=L1&&r[z]>0)z++;const pk=[];for(let L=Math.max(Math.round(.0005*sr),z);L<=L1;L++)if(r[L]>=r[L-1]&&r[L]>=r[L+1])pk.push(L);
 let best=0;for(const L of pk)best=Math.max(best,r[L]);const bl=pk.find(L=>r[L]>=.9*best);return{sal:best,f0:bl?sr/bl:0,tail};
}
function bqc(f,Q,sr){const w=TAU*f/sr,al=Math.sin(w)/(2*Q),a0=1+al;return[al/a0,0,-al/a0,-2*Math.cos(w)/a0,(1-al)/a0];}
function filt(y,k){let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<y.length;i++){const v=y[i],o=k[0]*v+k[1]*x1+k[2]*x2-k[3]*y1-k[4]*y2;x2=x1;x1=v;y2=y1;y1=o;y[i]=o;}}
/* T60 in the octave round fc: zero-phase (two sections each way), Schroeder's integral, a line from -5 to -25 dB; with the
   band's level against the strongest band's */
function t60(x,sr,on,fc){
 const y=Float64Array.from(x),k=bqc(fc,Math.SQRT2,sr);filt(y,k);filt(y,k);y.reverse();filt(y,k);filt(y,k);y.reverse();
 const n=y.length,E=new Float64Array(n+1);for(let i=n-1;i>=on;i--)E[i]=E[i+1]+y[i]*y[i];const tot=E[on];if(!(tot>0))return{T:null,e:0};
 let ia=-1,ib=-1;for(let i=on;i<n;i++){const d=db(E[i]/tot);if(ia<0&&d<=-5)ia=i;if(d<=-25){ib=i;break;}}
 if(ia<0||ib<0||ib-ia<4||ib>n-Math.round(.006*sr))return{T:null,e:tot};
 let sx=0,sy=0,sxx=0,sxy=0,m=0;for(let i=ia;i<=ib;i+=Math.max(1,Math.round(sr/2000))){const t=(i-on)/sr,d=db(E[i]/tot);sx+=t;sy+=d;sxx+=t*t;sxy+=t*d;m++;}
 const sl=(m*sxy-sx*sy)/(m*sxx-sx*sx);return{T:sl<0?-60/sl:null,e:tot};
}
function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]];}}
 for(let len=2;len<=n;len<<=1){const a=-TAU/len,wr=Math.cos(a),wi=Math.sin(a);for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let j=0;j<len/2;j++){const p=i+j,q=p+len/2,vr=re[q]*cr-im[q]*ci,vi=re[q]*ci+im[q]*cr;re[q]=re[p]-vr;im[q]=im[p]-vi;re[p]+=vr;im[p]+=vi;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t;}}}}
/* sustained partials: peaks 15 dB over the local floor (the median over half an octave, 300 Hz either side at least),
   within 60 dB of the loudest, 200 Hz-10 kHz, that hold their frequency (1% or 2.5 bins) for 100 ms; 40 ms Blackman-Harris
   frames every 10 ms over the first 1.5 s; tracks within 2% count once */
function partials(x,sr,on){
 const win=Math.round(.04*sr),hop=Math.round(.01*sr),NF=sr>30000?8192:4096,bin=sr/NF,W=new Float64Array(win);
 for(let i=0;i<win;i++){const p=TAU*i/(win-1);W[i]=.35875-.48829*Math.cos(p)+.14128*Math.cos(2*p)-.01168*Math.cos(3*p);}
 const end=Math.min(x.length,on+Math.round(1.5*sr)),F=[];
 for(let s=on;s+win<=end;s+=hop){const re=new Float64Array(NF),im=new Float64Array(NF);for(let i=0;i<win;i++)re[i]=x[s+i]*W[i];fft(re,im);
  const d=new Float64Array(NF/2);for(let k=0;k<NF/2;k++)d[k]=db(re[k]*re[k]+im[k]*im[k]);F.push(d);}
 const kLo=Math.ceil(200/bin),kHi=Math.min(NF/2-3,Math.floor(Math.min(1e4,sr*.45)/bin));let top=-1e9;for(const d of F)for(let k=kLo;k<=kHi;k++)top=Math.max(top,d[k]);
 const live=[],done=[];
 F.forEach((d,fi)=>{const pk=[];
  for(let k=kLo;k<=kHi;k++){const v=d[k];if(v<top-60||!(v>=d[k-1]&&v>=d[k+1]&&v>=d[k-2]&&v>=d[k+2]))continue;const w=300/bin,a=Math.max(1,Math.floor(Math.min(k/1.19,k-w))),b=Math.min(d.length-1,Math.ceil(Math.max(k*1.19,k+w)));
   const fl=Array.from(d.subarray(a,b+1)).sort((p,q)=>p-q);if(v>=fl[fl.length>>1]+15)pk.push(k*bin);}
  const used=new Set();for(const t of live)if(fi-t.last<=2){let bi=-1,bd=1e9;pk.forEach((f,i)=>{const dd=Math.abs(f-t.f);if(!used.has(i)&&dd<=Math.max(2.5*bin,.01*t.f)&&dd<bd){bd=dd;bi=i;}});if(bi>=0){used.add(bi);t.f=.7*t.f+.3*pk[bi];t.last=fi;t.n++;}}
  pk.forEach((f,i)=>{if(!used.has(i))live.push({f,start:fi,last:fi,n:1});});
  for(let i=live.length-1;i>=0;i--)if(fi-live[i].last>2)done.push(...live.splice(i,1));});
 const cl=[];for(const t of done.concat(live).filter(t=>(t.last-t.start+1)*hop/sr>=.1&&t.n>=8).sort((a,b)=>a.f-b.f))if(!cl.some(c=>Math.abs(c-t.f)<=.02*c))cl.push(t.f);
 return cl.length;
}
function measure(x,sr){
 const on=onset(x),S=salience(x,sr,on),T={},E={};let emax=0;for(const f of [250,500,1000,2000,4000,8000]){const r=t60(x,sr,on,f);T[f]=r.T;E[f]=r.e;emax=Math.max(emax,r.e);}
 let e1=0,e2=0;for(let i=on;i<Math.min(x.length,on+Math.round(.6*sr));i++){if(i<on+Math.round(.008*sr))e1+=x[i]*x[i];else e2+=x[i]*x[i];}
 let s=0;const m=Math.min(x.length,Math.round(.1*sr));for(let i=0;i<m;i++)s+=x[i]*x[i];
 return{...S,T,band:f=>db(E[f])-db(emax),tt:db(e1)-db(e2),parts:partials(x,sr,on),land:10*Math.log10(s/m)};
}

/* the blow over the ring: the loudest 1 ms in the first 3 ms against the RMS of 5-30 ms after the onset, dB */
function blowOver(x,sr){const on=onset(x),w=Math.round(.001*sr);let best=0;for(let s=on;s<on+Math.round(.003*sr);s+=Math.max(1,w>>3)){let e=0;for(let i=0;i<w;i++)e+=(x[s+i]||0)**2;best=Math.max(best,e/w);}
 let e=0;const a=on+Math.round(.005*sr),b=on+Math.round(.03*sr);for(let i=a;i<b;i++)e+=x[i]*x[i];return db(best)-db(e/(b-a));}
/* two takes apart: third-octave bands 63 Hz-10 kHz every 10 ms from the onset over 400 ms, each normalised to its loudest
   cell and floored 60 dB under it, the mean of the |dB| between them where either is over the floor (the critics' own) */
function cells(x,sr){const on=onset(x),w=Math.round(.01*sr),M=[];
 for(let f=63;f<=10100;f*=Math.pow(2,1/3)){const row=[];if(f>sr*.45){for(let k=0;k<40;k++)row.push(-200);M.push(row);continue;}
  const y=Float64Array.from(x),k=bqc(f,4.32,sr);filt(y,k);y.reverse();filt(y,k);y.reverse();
  for(let k2=0;k2<40;k2++){let e=0;for(let i=on+k2*w;i<on+(k2+1)*w&&i<y.length;i++)e+=y[i]*y[i];row.push(db(e/w));}M.push(row);}
 const top=Math.max(...M.flat());return M.map(r=>r.map(v=>Math.max(-60,v-top)));}
function apart(A,B){let s=0,n=0;for(let i=0;i<A.length;i++)for(let k=0;k<A[i].length;k++)if(A[i][k]>-60||B[i][k]>-60){s+=Math.abs(A[i][k]-B[i][k]);n++;}return s/(n||1);}

/* ---- the takes: each family as the battle makes it, three of each ---- */
const strike=(mat,c,extra)=>IA.strike(Object.assign({mat,m:.004,v0:900,c,outcome:c<.35?'bounce':'stop',Edep:c<.35?1215:1620},extra||{})).key;
const near=m=>v=>[G.renderImpact(m,{sampleRate:48000,seed:1+v*97,variation:v}),48000];
/* eta: each thing's loss in place, the least and the most (the diagnosis's ranges); ttMin: the first 8 ms over the rest */
const FAMS=[
 {name:'steel (a post)',k:'steel',eta:[.005,.02],ttMin:-3,make:near('steel')},
 {name:'sheet (a container, a lorry\'s body)',k:'metal',eta:[.01,.05],ttMin:3,make:near('metal')},
 {name:'a lorry\'s cab',k:'cab',eta:[.02,.08],ttMin:3,make:near('cab')},
 {name:'a car\'s door',k:'car',eta:[.05,.2],ttMin:3,make:near('car')},
 {name:'armour (a hull)',k:'armor',eta:[.005,.02],ttMin:0,make:near('armor')},
 {name:'a round glancing off steel',k:'steel',ttMin:-3,make:v=>[IA.render(strike('steel',.15),{seed:1+v*97,variation:v}),IA.SR]},
 {name:'a helmet',k:'helmet',eta:[.03,1],ttMin:0,make:v=>[IA.render(strike('helmet',.9),{seed:1+v*97,variation:v}),IA.SR]},
 {name:'a plank',k:'plank',eta:[.03,.06],ttMin:0,make:v=>[IA.render(strike('plank',.9),{seed:1+v*97,variation:v}),IA.SR]},
 {name:'a round through a board',k:'board',eta:[.03,.06],ttMin:0,make:v=>[IA.render(strike('board',.9,{outcome:'through',v1:540,Edep:1040}),{seed:1+v*97,variation:v}),IA.SR]},
 {name:'a door',k:'door',eta:[.03,.08],ttMin:0,make:v=>[IA.render(strike('door',.9),{seed:1+v*97,variation:v}),IA.SR]},
 /* the soundscape's own take for wood (7.0.13's, until a strike's own is made): its note is what made it an instrument;
    its tail is the noise model's, as the earth's and the sand's are, and is not asked about here */
 {name:'wood, before its own take is made',k:'wood',make:near('wood')}
];
const R=FAMS.map(F=>({F,x:[0,1,2].map(v=>F.make(v))})).map(o=>Object.assign(o,{m:o.x.map(([x,sr])=>measure(x,sr))}));
const of=k=>R.find(r=>r.F.k===k&&!r.F.name.startsWith('a round'));

test('no strike holds a note above a boom\'s, or a ladder of partials',()=>{
 for(const {F,m} of R)for(const r of m){
  assert.ok(!(r.sal>=.45&&r.f0>=200&&r.tail>=-45),F.name+': a pitch of '+r.sal.toFixed(2)+' at '+Math.round(r.f0)+' Hz');
  assert.ok(r.parts<3,F.name+': '+r.parts+' sustained partials');
 }
});

/* T60 in the octave round 1 kHz as the thing in place has it: 2.2 / (f·η) over its range of η, from the octave's top edge
   at its most to its bottom edge at its least (an octave's decay is its slower half's); and nowhere from 1 to 4 kHz a
   decay the thing could not have. Metal outlasts wood: a sheet's top octaves ring on after a plank's have died. */
test('each band dies as the thing does where it stands; a post outlasts a sheet, and a sheet a plank',()=>{
 for(const {F,m} of R){if(!F.eta||F.name.startsWith('a round'))continue;const lo=2.2/(1414*F.eta[1]),hi=2.2/(707*F.eta[0]);
  for(const r of m){const T=r.T[1000];assert.ok(T>=lo*.9&&T<=hi*1.1,F.name+': T60 at 1 kHz '+(T&&T.toFixed(3))+' s, not '+lo.toFixed(3)+'-'+hi.toFixed(3));
   for(const f of [1000,2000,4000])if(r.T[f]&&r.band(f)>=-30&&r.T[f]>.15)assert.ok(2.2/(f*r.T[f])>=F.eta[0],F.name+': η '+(2.2/(f*r.T[f])).toExponential(1)+' at '+f+' Hz');}}
 const mean=(k,fs)=>of(k).m.reduce((a,r)=>a+fs.reduce((b,f)=>b+r.T[f],0)/fs.length,0)/3;
 assert.ok(mean('steel',[1000])>2*mean('metal',[1000]),'a post no longer than a sheet');
 assert.ok(mean('metal',[2000,4000])>1.5*mean('plank',[2000,4000]),'a sheet\'s top no longer than a plank\'s: '+mean('metal',[2000,4000]).toFixed(3)+' s against '+mean('plank',[2000,4000]).toFixed(3));
 assert.ok(mean('car',[1000])<mean('cab',[1000])&&mean('cab',[1000])<mean('metal',[1000]),'a trimmed car door not soonest over, a bare sheet not last');
});

test('the blow carries more of it than the ring, and keeps it: no more than 3 dB taken off it',()=>{
 for(const {F,m} of R)if(F.ttMin!=null)for(const r of m)assert.ok(r.tt>=F.ttMin,F.name+': the first 8 ms '+r.tt.toFixed(1)+' dB over the rest (at least '+F.ttMin+')');
 /* the near band's takes against the model's own strike, the same draws (renderMetal's seed) */
 for(const k of ['steel','metal','armor','cab','car'])for(let v=0;v<3;v++){const seed=1+v*97,raw=G.metalStrike(k,48000,G.dsp.mulberry32(seed+v*7919+101),2.5e-5),[x]=near(k)(v);
  const d=blowOver(x,48000)-blowOver(raw,48000);assert.ok(Math.abs(d)<=3,k+' '+v+': the blow over the ring moved '+d.toFixed(1)+' dB from the model\'s');}
});

test('no strike stands over a strike\'s ceiling, and one under it lands as loud as metal did',()=>{
 for(const {F,x} of R){if(F.k==='wood')continue;for(const [y,sr] of x){let p=0,s=0;const n=Math.round(.1*sr);for(const q of y)p=Math.max(p,Math.abs(q));for(let i=0;i<n;i++)s+=y[i]*y[i];
  assert.ok(p<=G.STRUCK.ceil*1.001,F.name+': stands at '+p.toFixed(2)+' over the ceiling '+G.STRUCK.ceil);
  if(sr===48000&&p<G.STRUCK.ceil*.99)assert.ok(Math.abs(10*Math.log10(s/n)-G.STRUCK.land)<.2,F.name+': under the ceiling but not landed at '+G.STRUCK.land+' dB');}}
});

/* a post, a hull, a sheet and a plank are further apart than two takes of any one of them: the attack and the ring
   that say what a thing is, not only how long a low rumble lasts */
test('a post, a hull, a sheet and a plank are twice as far apart as two takes of one',()=>{
 const C={};for(const k of ['steel','armor','metal','plank'])C[k]=of(k).x.slice(0,2).map(([x,sr])=>cells(x,sr));
 const within=k=>apart(C[k][0],C[k][1]);
 for(const [a,b] of [['steel','armor'],['steel','metal'],['steel','plank'],['armor','plank'],['metal','plank'],['armor','metal']]){
  const d=apart(C[a][0],C[b][1]),w=Math.max(within(a),within(b));assert.ok(d>=2*w,a+'/'+b+' '+d.toFixed(1)+' dB apart, within '+w.toFixed(1));}
});

let fail=0;for(const [n,f] of tests){try{f();console.log('ok -',n);}catch(e){fail++;console.log('FAIL -',n,'\n ',e.message);}}
console.log(fail?fail+' failed':'all '+tests.length+' pass');process.exitCode=fail?1:0;
