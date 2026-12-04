/* GENERATED from src/impact-audio.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Strike 7.0.14 — what a round sounds like where it lands: the physics of the strike and the takes made from it.

   A round that lands gives up its energy to what it lands in, and how it gives it up is the sound. Three things about
   the strike decide it, and the battle knows all three:

     THE ENERGY GIVEN UP  all of it if the round stopped; what the wall cost it if it went through; three-quarters of it
                          on a ricochet (ballistics.js keeps a quarter). The level at a metre rises ten decibels for every
                          ten times the energy, from the material's figure for a 5.56 at the muzzle (1.7 kJ): a constant
                          share of the energy radiated as sound, EST.
     HOW SQUARE IT CAME   c, the share of the round's speed along the face's normal. The thud of the blow goes with c; a
                          round that came in flat scrapes along the face instead, for as long as the face takes to stop
                          it sideways (v(1 - c)/k), and the scrape goes with 1 - c.
     HOW LONG IT TOOK     the contact. A round that goes into a thing (earth, brick, a plank, a man) takes the time it
                          spends going in: the depth over its mean speed, the depth the energy over what the material
                          costs a metre of path (wounds.js's own figures where it has them), a tenth of a millisecond
                          into concrete, most of one into earth. A round on steel, a plate or a helmet does not go in: it
                          is an elastic contact, ten microseconds for a 5.56, longer for a heavier and slower one (Hertz:
                          as m^0.4 v^-0.2). The pulse's length sets how high the blow reaches: a short one rings every
                          mode a thing has, a long one only the low ones. So a .50 is a lower, heavier blow than a 9 mm
                          on the same wall, and a tank's dart lower still.

   Then each kind of thing answers in its own way (the families below). The decay of each is its own damping, fixed: a
   louder ring is heard for longer only because it takes longer to fall under the noise of the place (impact-voice.js
   cuts it there), not because a bigger blow makes a wall ring longer.

   A take is one rendering of a strike's sound for a band of these (the material, the pulse's length, the energy, how
   square), at 24 kHz and under 150 ms, so a battle's strikes live in about 2 MB; struck metal rings for up to a second
   (7.0.19), so its commonest band is gunaudio.js's own takes (48 kHz) and the rest are made here at 24 kHz.
   Every take is made in the sound worker (sound-worker.js loads this file into it), not on the page's thread; only
   the gallery's microphone, or a page with no worker, makes them where they are wanted.
   Modelling choices for a game, as everything in gunaudio.js is: the shapes follow the physics named, the numbers are
   set to the sizes involved and marked EST where no published figure was found. Runs in the browser, in the worker
   and in Node. */
(function(root){
'use strict';
const G=()=>root.CinderGunAudio||(typeof require==='function'?require('./gunaudio.js'):null);
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2;
const SR=24000,E_REF=1700;                    // the take's rate; the reference energy, a 5.56 at the muzzle (J)

/* What each thing is, struck. fam: the family that answers; L: dB at a metre for 1.7 kJ given up (the soundscape's own
   figure where it has one, read in the page; EST otherwise); R: J a metre of path the round's way through it (wounds.js
   where it has one: wood 5,000, brick 26,000, concrete 40,000, sand 30,000; the ground's are EST, a 5.56 going about a
   foot into earth and a yard into snow); hertz: an elastic contact, not a way in; k: m/s² the face takes a flat round's
   sideways speed off at (EST), so a scrape lasts v(1 - c)/k; thup: the crater's note at 1.7 kJ (Hz, EST). */
const MAT     ={
 concrete:{fam:'brittle',L:112,R:40000,k:30000,thup:190,bright:5200,grit:10,body:1650},
 brick:{fam:'brittle',L:110,R:26000,k:26000,thup:160,bright:4200,grit:22,body:1280},
 stone:{fam:'brittle',L:114,R:60000,k:34000,thup:210,bright:6000,grit:8,body:2100,ring:[1850,3120,4630]},
 veneer:{fam:'brittle',L:108,R:20000,k:24000,thup:150,bright:4000,grit:18,body:1150,cavity:290},
 glass:{fam:'brittle',L:106,hertz:true,k:40000,thup:300,bright:8000,grit:4,ring:[3400,5300,7600],shards:true},
 plank:{fam:'timber',L:102,R:5000,k:20000,h:.045,span:.7,w:.15},
 door:{fam:'timber',L:104,R:5000,k:20000,h:.04,span:.9,w:.9,panel:[92,158]},
 trunk:{fam:'timber',L:98,R:9000,k:16000,dead:true},
 board:{fam:'timber',L:96,R:3000,k:20000,h:.018,span:.5,w:.1},
 earth:{fam:'granular',L:92,R:6000,k:15000,thup:150,ejecta:1},
 sand:{fam:'granular',L:94,R:9000,k:18000,thup:170,ejecta:1.4},
 sandbag:{fam:'granular',L:96,R:30000,k:20000,thup:130,ejecta:.7,trickle:true},
 mud:{fam:'granular',L:86,R:2500,k:9000,thup:110,ejecta:.3,suck:true},
 snow:{fam:'granular',L:82,R:1200,k:6000,thup:90,ejecta:.2,soft:true},
 water:{fam:'liquid',L:96,R:1500,k:5000},
 canvas:{fam:'membrane',L:90,R:500,k:12000,drum:[96,150]},
 hedge:{fam:'membrane',L:88,R:260,k:8000,leaves:true},
 stud:{fam:'membrane',L:100,R:2000,k:15000,drum:[138,226],cavity:420},
 tyre:{fam:'membrane',L:90,R:20000,k:9000,drum:[68,112],dead:true},
 flesh:{fam:'flesh',L:88,R:3000,k:9000},
 paint:{fam:'flesh',L:78,R:3000,k:9000,paint:true},
 plate:{fam:'armour',L:104,hertz:true,k:30000},
 soft:{fam:'armour',L:92,R:30000,k:20000},
 helmet:{fam:'armour',L:112,hertz:true,k:30000,shell:[1050,1.52,2.13,2.78,3.4]},
 steel:{fam:'metal',L:120,hertz:true,k:40000},
 metal:{fam:'metal',L:116,hertz:true,k:40000},
 armor:{fam:'metal',L:126,hertz:true,k:45000},
 /* 7.0.19: a lorry's cab and a car's body, sheet with its trim on it (gunaudio.js METAL), at the sheet's level (EST) */
 cab:{fam:'metal',L:116,hertz:true,k:40000},
 car:{fam:'metal',L:116,hertz:true,k:40000}
};
/* The size of the strike matters to these (a crater's or a cavity's note, a bone's breaking); to the rest only its level
   and its pulse do, so their takes are not made again for every band of energy. */
const SIZED=new Set(['brittle','granular','liquid']);

/* ---- the strike's physics ------------------------------------------------------------------------------------------ */
/* A bullet's length from its mass (a 5.56's 23 mm at 4 g, as the cube root of the mass for the same shape): what is in
   the material while the round goes in, before its point has gone the depth. */
const lengthOf=(m     )=>.023*Math.cbrt(Math.max(1e-4,m)/.004);
/* The contact's length, s. In: the depth (energy over the cost a metre of path) and the bullet's length over the mean of
   the speeds going in and coming out (stopped: half the speed it came at). Elastic: Hertz, ten microseconds for a 5.56
   at 900 m/s on steel (EST anchor), as m^0.4 v^-0.2. */
function contact(M     ,o     ){
 const m=o.m||.004,v0=Math.max(1,o.v0||900);
 if(M.hertz||o.outcome==='bounce')return clamp(1e-5*Math.pow(m/.004,.4)*Math.pow(v0/900,-.2),5e-6,2e-3);
 const v1=o.outcome==='through'?Math.max(0,o.v1||0):0,depth=Math.max(0,o.Edep||0)/(M.R||5000)+lengthOf(m);
 return clamp(depth/Math.max(1,(v0+v1)/2),2e-5,3e-3);
}
/* How high a pulse of length tau reaches: about flat to 0.7/tau, then falling as a second-order roll-off (a half-sine
   pulse's spectrum without its nulls, which no real blow keeps). */
const reach=(f     ,tau     )=>1/Math.sqrt(1+Math.pow(f*tau/.7,4));
const tbOf=(tau     )=>clamp(Math.round(3*Math.log10(tau/1e-5)),0,15),tauOf=(tb     )=>1e-5*Math.pow(10,tb/3);
const ebOf=(E     )=>clamp(Math.round(2*Math.log10(Math.max(1,E)/E_REF)),-8,10),EOf=(eb     )=>E_REF*Math.pow(10,eb/2);
const cbOf=(c     )=>c>=.75?'s':c>=.35?'o':'g',cOf=(cb     )=>cb==='s'?.9:cb==='o'?.55:.15;
/* The speed it came at, in half-octave bands, for a round that did not come square: how long its scrape lasts. */
const vbOf=(v     ,cb     )=>cb==='s'?0:clamp(Math.round(2*Math.log2(Math.max(50,v)/900)),-8,4),vOf=(vb     )=>900*Math.pow(2,vb/2);
/* One strike: o = {mat, Edep (J given up), m (kg), v0, v1 (m/s in and out), c, outcome: 'stop' | 'through' | 'bounce',
   flags ('b' a bone broken, 't' a stud met)}. The take's key, the contact, the level at a metre, and the bands. */
function strike(o     ,levels     ){
 const mat=MAT[o.mat]?o.mat:'concrete',M=MAT[mat];
 const tau=contact(M,o),tb=tbOf(tau),eb=SIZED.has(M.fam)?ebOf(o.Edep):0,cb=cbOf(clamp(o.c==null?1:o.c,0,1)),vb=vbOf(o.v0||900,cb);
 const flags=(o.flags||'')+(M.fam==='timber'&&!M.dead&&o.outcome==='through'?'p':'');
 const L=levels&&Number.isFinite(levels[mat])?levels[mat]:M.L;
 const L1=L+10*Math.log10(Math.max(1,o.Edep||0)/E_REF);
 return{key:mat+'|'+tb+'|'+eb+'|'+cb+'|'+vb+(flags?'|'+flags:''),mat,fam:M.fam,tau,tb,eb,cb,vb,L,L1};
}
function parse(key     ){
 const p=key.split('|');
 if(p[0]==='whine')return{kind:'whine',f:1000*Math.pow(2,(+p[1])/6)};
 if(p[0]==='leaf')return{kind:'door',how:p[1]};
 if(p[0]==='vdoor')return{kind:'vdoor',how:p[1]};
 return{kind:'strike',mat:p[0],tb:+p[1],eb:+p[2],cb:p[3],vb:+p[4]||0,flags:p[5]||'',tau:tauOf(+p[1]),E:EOf(+p[2]),c:cOf(p[3]),v:vOf(+p[4]||0)};
}
/* The ricochet's whine, by the spin the round keeps: the rifling's spin (rounds.js: the muzzle speed over the twist), the
   strike taking some of it (EST: three-fifths kept), in sixth-of-an-octave bands. */
const WHINE={kept:.6};
const whineKey=(f     )=>'whine|'+clamp(Math.round(6*Math.log2(Math.max(200,f)/1000)),-12,24);
function takesOf(key     ){return key.startsWith('leaf|')||key.startsWith('vdoor|')?2:3;}

/* ---- the families ---------------------------------------------------------------------------------------------- */
/* Pieces each family is made of. All at the take's rate; amplitudes before the take's one scaling (below). */
function pieces(sr     ,rnd     ){
 const D=G().dsp;
 const P={
  /* a burst of noise as long as the blow and no brighter than its pulse reaches: the strike itself */
  click(out     ,tau     ,amp     ,at     ,band     ){
   const len=Math.max(8,Math.round((tau*2.5+.0006)*sr)),b=D.noise(len,rnd);
   D.env(b,sr,Math.min(tau,.0004),Math.max(.00015,tau*.8),1);
   const fc=clamp(.7/tau,300,sr*.45);D.filt(b,D.bq('lp',fc,.7,sr),2);
   if(band)D.filt(b,D.bq('hp',band,.7,sr));
   D.mix(out,D.norm(b),Math.round((at||0)*sr),amp);
  },
  /* a thing breaking: fibres or a laminate parting as the round goes in. Each break is far shorter than the round's way
     in, so the crack has everything in it however long the contact (EST: a few milliseconds of it, its top above lo; a
     laminate's at once, wood's fibres giving over a millisecond or two and duller, hi) */
  crack(out     ,len     ,amp     ,at     ,lo      ,hi      ,rise      ){const n=Math.round(len*sr),b=D.noise(n,rnd);D.env(b,sr,rise||.00005,len/2.5,1);D.filt(b,D.bq('hp',lo||500,.7,sr));
   if(hi)D.filt(b,D.bq('lp',hi,.7,sr));D.mix(out,D.norm(b),Math.round((at||0)*sr),amp);},
  /* the dense ring of a thing in place, its modes run together: gunaudio.js's bands (T60 2.2/(f·eta) in each), each at
     what it radiates (gunaudio.js radiation: from its edges under the critical frequency, ps the length of its edges
     over its area) as far as the blow's pulse reaches, and under f1, its span's lowest mode, falling 6 dB an octave (a
     floor's planks are not all one span: a hard floor there was a third of an octave of noise standing alone, a note).
     At `amp` of a crack's peak for a blow that reaches every band, less by the share of the bands' energy a longer blow
     does not reach: a slow, heavy blow knocks low, and it does not knock louder for being slow */
  field(out     ,lo     ,hi     ,eta     ,fc     ,ps     ,amp     ,tau     ,at     ,f1      ){if(f1)lo=Math.max(lo,f1/2);const n=Math.min(out.length,Math.round(Math.log(1e3)/(Math.PI*lo*eta)*sr)),b=new Float32Array(n);
   const rad=(f     )=>G().radiation(f,fc,ps)/(f1?Math.sqrt(1+f1*f1/(f*f)):1);let all=0,got=0;for(let f=lo;f<Math.min(hi,sr*.45);f*=1.2599){const a=rad(f);all+=a*a*f;got+=Math.pow(a*reach(f,tau),2)*f;}
   G().bandsInto(b,sr,rnd,lo,hi,()=>eta,(f     )=>rad(f)*reach(f,tau));D.mix(out,D.norm(b),Math.round((at||0)*sr),amp*Math.sqrt(got/(all||1)));},
  /* a decaying mode, rung by the blow as far as its pulse reaches */
  mode(out     ,f     ,tauR     ,amp     ,tau     ,at      ){if(f>sr*.45)return;const a=amp*reach(f,tau);if(a<1e-4)return;
   const off=Math.round((at||0)*sr);const n=Math.min(out.length-off,Math.round(Math.min(tauR*7,out.length/sr)*sr));
   if(n<2)return;const tmp=new Float32Array(n);G().ringInto(tmp,n,sr,f,tauR,rnd()*TAU,a);D.mix(out,tmp,off,1);},
  /* the low thud of the blow: a falling note */
  thud(out     ,f     ,tauA     ,amp     ,at      ){const n=Math.round(Math.min(.14,tauA*7+.01)*sr);D.mix(out,D.norm(D.sweepTone(n,sr,f*1.8,f,.006,tauA,Math.PI/2)),Math.round((at||0)*sr),amp);},
  /* the thump of a mass behind what was struck (a head in a helmet): low noise whose band falls from 1.8 f to f as the
     blow spreads (two state-variable low-passes, their corner moved each sample), with the energy a thud of the same
     decay has. A head thumps in a band; the falling sine above, alone under a short tok, is a synthesiser's kick drum */
  thump(out     ,f     ,tauA     ,amp     ,at     ){const n=Math.round(Math.min(.14,tauA*7+.01)*sr),b=D.noise(n,rnd),s=[0,0,0,0];let e=0;
   for(let i=0;i<n;i++){const g=2*Math.sin(Math.PI*Math.min(sr/7,f+.8*f*Math.exp(-i/sr/.006))/sr);let x=b[i];
    for(let k=0;k<4;k+=2){const hi=x-s[k]-1.1*s[k+1];s[k+1]+=g*hi;s[k]+=g*s[k+1];x=s[k];}b[i]=x;}
   D.env(b,sr,.001,tauA,1);for(let i=0;i<n;i++)e+=b[i]*b[i];
   D.mix(out,b,Math.round((at||0)*sr),amp*Math.sqrt(tauA*sr/4/(e||1)));},
  /* noise in a band with an attack and a decay */
  hiss(out     ,lo     ,hi     ,att     ,dec     ,amp     ,at     ,len     ){const n=Math.round((len||Math.min(.14,dec*6+att))*sr),b=D.noise(n,rnd);D.env(b,sr,att,dec,1);
   if(lo)D.filt(b,D.bq('hp',lo,.7,sr));if(hi)D.filt(b,D.bq('lp',hi,.7,sr));D.mix(out,D.norm(b),Math.round((at||0)*sr),amp);},
  /* the struck face's own short ring as it fractures: noise in a band round its frequency (the soundscape's old figures
     for concrete and brick, gunaudio.js MATERIALS), dying in a few milliseconds, rung as far as the pulse reaches */
  body(out     ,f     ,q     ,dec     ,amp     ,tau     ){const a=amp*reach(f,tau);if(a<1e-3)return;const n=Math.round(Math.min(.14,dec*7)*sr),b=D.noise(n,rnd);
   D.filt(b,D.bq('bp',f,q,sr),2);D.env(b,sr,.0002,dec,1);D.mix(out,D.norm(b),0,a);},
  /* many tiny ticks over a span: grains thrown up and falling, a wall crumbling, leaves */
  ticks(out     ,count     ,from     ,span     ,lo     ,hi     ,amp     ,dec     ){for(let k=0;k<count;k++){const at=from+Math.pow(rnd(),.8)*span,len=Math.round(.003*sr),q=D.noise(len,rnd);
   D.env(q,sr,.00004,dec||.0006,1);D.filt(q,D.bq('bp',lo+rnd()*(hi-lo),2,sr));D.mix(out,q,Math.round(at*sr),amp*(.35+.65*rnd())*(1-.5*(at-from)/Math.max(.001,span)));}},
  /* a flat round's scrape along the face: noise in the face's band for as long as the face takes to stop it sideways; at
     its height (amp 0.5) about as loud as the square blow's thud, so a round that came in flat is not lost, it scrapes */
  scrape(out     ,len     ,lo     ,hi     ,amp     ){if(amp<1e-3||len<.002)return;const n=Math.round(len*sr),b=D.noise(n,rnd);
   for(let i=0;i<n;i++){const x=i/n;b[i]*=Math.min(1,i/(.002*sr))*(1-x)*(1-x*.5);}
   D.filt(b,D.bq('hp',lo,.7,sr));D.filt(b,D.bq('lp',hi,.7,sr));D.mix(out,D.norm(b),Math.round(.0005*sr),amp*2);}
 };
 return P;
}
/* Each family renders into `out` the parts that go with c (the normal blow) and the parts that go with 1 - c (the
   scrape) apart, so the take is scaled by the square blow of its band and a flat round comes out quieter in its thud
   and longer in its scrape. B: the blow's parts at c = 1; S: the scrape. */
const FAM     ={
 /* Concrete cracks and grits; brick crumbles; stone rings harder: a sub-millisecond fracture click as bright as the
    pulse reaches, the crater's thud (lower for a bigger crater: its volume goes with the energy), the dust hissing out
    of it and grit coming down. A veneer has a hollow behind it; glass rings high and its shards fall. */
 brittle(B     ,S     ,P     ,M     ,k     ,sr     ,rnd     ){
  const size=Math.cbrt(k.E/E_REF);
  P.click(B,k.tau,1,0,600);
  if(M.body)P.body(B,M.body*(.93+rnd()*.14),2.4,.009,.8,k.tau);
  P.thud(B,clamp(M.thup/Math.sqrt(size),45,400),.012*Math.sqrt(size),.55,.0004);
  P.hiss(B,M.bright*.4,M.bright*1.4,.003,.03*Math.sqrt(size),.16,.004);
  P.ticks(B,Math.round(M.grit*Math.sqrt(size)),.008,.07*Math.sqrt(size),1500,6000,.09,.0006);
  if(M.ring)for(let i=0;i<M.ring.length;i++)P.mode(B,M.ring[i]*(.94+rnd()*.12),.014/(1+.4*i),.35/(1+i*.6),k.tau);
  if(M.cavity)P.mode(B,M.cavity*(.9+rnd()*.2),.025,.3,k.tau,.001);
  if(M.shards)P.ticks(B,18,.02,.5,3000,9000,.12,.004);
  P.scrape(S,clamp(k.v*(1-k.c)/M.k,.004,.12),900,M.bright*.8,.5);
 },
 /* A plank, a board or a door in place is not the free bar 7.0.14 rang at a beam's modes (1, 2.76, 5.40, 8.93 over the
    first: a marimba's or a xylophone's). Nailed to its joists among its neighbours, or hung in its frame, its modes run
    together with theirs (0.05-0.15 a hertz) and die at the nails' and the joints' loss as well as the wood's: η 0.03-0.06
    in place (0.04 here), 0.03-0.08 for a door's leaf. A round goes into it, so what is heard first is the fibres
    breaking, a crack of five milliseconds, rising over a millisecond or so as they give and centred low (1-4 kHz: wood
    breaks duller than a laminate or a stone), then the boards it shook knocking, as high as the blow (the time it takes
    going in) reaches, and falling away under its span's lowest mode between the joists (or a leaf's in its frame:
    (π/2)·(h/√12)·c/span², c 4,500 m/s along the grain: 190 Hz for a plank on 0.7 m, 100 Hz for a door). It radiates
    fully over its critical frequency (c0²/(1.8·h·c), c 2,550 m/s across and along the grain together: 570 Hz for a 45 mm
    plank, 1.4 kHz for an 18 mm board) and from its edges under it, a plank's edges long against its breadth. A round
    through splinters; a door's leaf booms under it at its two lowest modes (η 0.05), quietly, for a round is a small blow
    to a door; a trunk is dead mass, a short thock with no ring at all. */
 timber(B     ,S     ,P     ,M     ,k     ,sr     ,rnd     ){
  if(M.dead){
   P.click(B,k.tau,.6,0,300);
   P.mode(B,(340+rnd()*80),.008,.9,k.tau);P.mode(B,(690+rnd()*120),.005,.5,k.tau);P.thud(B,120,.014,.6);
   P.ticks(B,6,.002,.02,1200,4000,.12,.0005);
  }else{
   P.crack(B,.005,1,0,1000,4000,.0012);
   P.field(B,100,10000,M.panel?.05:.04,343*343/(1.8*M.h*2550),2/M.w+2/M.span,.4,k.tau,.0003,Math.PI/2*(M.h/Math.sqrt(12))*4500/(M.span*M.span));
   if(M.panel){P.mode(B,M.panel[0]*(.9+rnd()*.2),.07,.03,k.tau);P.mode(B,M.panel[1]*(.9+rnd()*.2),.04,.015,k.tau);}
   if(k.flags.includes('p'))P.ticks(B,5,.001,.025,1000,4500,.25,.0008);   // through: splinters
  }
  P.scrape(S,clamp(k.v*(1-k.c)/M.k,.004,.1),500,3000,.45);
 },
 /* Earth, sand, sandbags, mud, snow: the crater's thup (its note falling as the crater's volume grows with the energy,
    f ∝ E^-1/3), the ejecta hissing up and pattering down, mud's suction, snow swallowing nearly all of it in a soft fff,
    a holed sandbag's trickle. A flat round ploughs a furrow: the scrape, with grains in it. */
 granular(B     ,S     ,P     ,M     ,k     ,sr     ,rnd     ){
  /* the spray is thrown as fast as the round went in: its top reaches as far as the contact's pulse does (a heavier,
     slower round at the same energy throws a duller spray) */
  const size=Math.cbrt(k.E/E_REF),soft=M.soft?.3:1,spray=clamp(1.5/k.tau,1700,6000);
  P.click(B,k.tau,.35*soft,0,200);
  P.thud(B,clamp(M.thup/size,35,600),clamp(.014*size,.008,.06),.9*soft,.0005);
  P.hiss(B,M.soft?300:900,M.soft?1800:spray,.002,.025*Math.sqrt(size),.25*(M.soft?1.6:M.ejecta),.003);
  if(!M.soft)P.ticks(B,Math.round(14*M.ejecta*size),.01,.09*Math.sqrt(size),1200,spray,.12);
  if(M.suck){const D=G().dsp;D.mix(B,D.norm(D.sweepTone(Math.round(.12*sr),sr,420,140,.04,.04,0)),Math.round(.018*sr),.35);}
  if(M.trickle)P.ticks(B,22,.03,.11,2000,5000,.05,.0005);
  P.scrape(S,clamp(k.v*(1-k.c)/M.k,.004,.12),M.soft?250:600,M.soft?1600:3200,.5*soft);
  if(!M.soft)P.ticks(S,Math.round(10*(1-k.c)),.004,clamp(k.v*(1-k.c)/M.k,.004,.11),1500,5000,.1);
 },
 /* Water: the entry's plip as the cavity closes, the cavity ringing at its Minnaert frequency (f ≈ 3.26/R Hz for R in
    metres, the radius going as the cube root of the energy: 12 mm at 1.7 kJ, EST, so about 270 Hz), smaller bubbles
    after it higher, and the splash. A flat round skips: a long spray. */
 liquid(B     ,S     ,P     ,M     ,k     ,sr     ,rnd     ){
  const D=G().dsp,R=clamp(.012*Math.cbrt(k.E/E_REF),.002,.2),fM=3.26/R;
  const chirp=new Float32Array(Math.round(.012*sr));let ph=0;for(let i=0;i<chirp.length;i++){const t=i/sr;ph+=TAU*(1200+1800*Math.min(1,t/.006))/sr;chirp[i]=Math.sin(ph)*Math.exp(-t/.004);}
  D.mix(B,chirp,0,.45);
  const ring=new Float32Array(Math.round(.12*sr));ph=0;for(let i=0;i<ring.length;i++){const t=i/sr;ph+=TAU*fM*(1+.25*t/.12)/sr;ring[i]=Math.sin(ph)*Math.exp(-t/(12/(Math.PI*fM)))*Math.min(1,t/.002);}
  D.mix(B,ring,Math.round(.006*sr),.9);
  for(let b=0;b<3;b++){const r=R/(2+b+rnd()),f=3.26/r;P.mode(B,f,10/(Math.PI*f),.3/(1+b),1e-5,.012+rnd()*.05);}
  P.hiss(B,1400,5000,.002,.03,.35,.004);
  P.scrape(S,clamp(k.v*(1-k.c)/M.k,.01,.13),1200,6000,.45);
 },
 /* Canvas snaps and thups; a hedge bursts in a rustle of leaves and twigs; a stud wall's sheathing drums over the
    cavity behind it, and knocks if the round met a stud ('t'); a tyre is a dead drum. */
 membrane(B     ,S     ,P     ,M     ,k     ,sr     ,rnd     ){
  if(M.leaves){P.ticks(B,60,0,.09,2000,8000,.2,.0008);P.hiss(B,2500,9000,.003,.03,.3,.002);P.ticks(B,3,.004,.05,800,2500,.5,.002);P.thud(B,180,.006,.15);}
  else{
   P.click(B,Math.min(k.tau,.0004),M.dead?.4:.8,0,M.dead?150:900);
   P.mode(B,M.drum[0]*(.9+rnd()*.2),M.dead?.03:.035,1,k.tau);P.mode(B,M.drum[1]*(.9+rnd()*.2),.02,.5,k.tau);
   if(M.cavity)P.mode(B,M.cavity*(.9+rnd()*.2),.015,.35,k.tau,.001);
   if(k.flags.includes('t')){const f1=3.56*(.038/Math.sqrt(12))*4500/(.4*.4);for(const [r,a] of [[1,.7],[2.756,.5],[5.404,.3]])P.mode(B,f1*r,Math.min(.06,1/(Math.PI*.02*f1*r)),a,k.tau,.0005);}
  }
  P.scrape(S,clamp(k.v*(1-k.c)/M.k,.004,.08),700,4000,.35);
 },
 /* A round into a man: a damped, wet slap (a low thump and a short wet noise, the body's own damping), a bone's crack
    with it when the round broke one ('b'). A marking round splats. */
 flesh(B     ,S     ,P     ,M     ,k     ,sr     ,rnd     ){
  if(M.paint){P.hiss(B,600,2400,.001,.02,.8,0);P.thud(B,180,.008,.3);P.scrape(S,.02,800,3000,.3);return;}
  P.thud(B,130+rnd()*30,.016,1);
  P.hiss(B,450,1600,.0008,.011,.6,.0005);
  P.hiss(B,250,700,.003,.02,.25,.004);
  if(k.flags.includes('b')){P.click(B,6e-5,.7,.001,1500);P.mode(B,2300+rnd()*600,.003,.5,6e-5,.001);}
  P.scrape(S,.025,500,2000,.35);
 },
 /* What a man wears: a ceramic plate cracks and is driven into him (a short bright fracture over a dull thud); soft
    armour thumps; a helmet's shell is held by the head inside it: a tok, not a ping. */
 armour(B     ,S     ,P     ,M     ,k     ,sr     ,rnd     ){
  /* a helmet's shell has few modes (0.007 a hertz for an aramid one), so what keeps it from ringing is damping, not their
     number: on a head, the pads, the harness and the head inside give it a loss factor of 0.05-0.1 (0.07 here, EST; a
     steel one on a head 0.02-0.05), where 7.0.14 rang them at 0.007, a ping. A round on it is the laminate cracking, a
     short tok from the damped shell, and the head's thud. */
  if(M.shell){const f0=M.shell[0]*(.9+rnd()*.2),eta=.07;P.crack(B,.002,1,0);
   for(let i=0;i<M.shell.length;i++){const f=f0*(i?M.shell[i]*(.98+rnd()*.04):1);P.mode(B,f,1/(Math.PI*f*eta),.8/(1+i*.4),k.tau);}
   P.thump(B,140,.012,.25);}
  else if(M.hertz){P.click(B,k.tau,.9,0,1500);P.hiss(B,1500,9000,.0002,.006,.5,0);for(const f of [2200,3700,5100])P.mode(B,f*(.9+rnd()*.2),.004,.35,k.tau);P.thud(B,150,.022,.85,.0005);}
  else{P.thud(B,110,.02,1);P.hiss(B,80,600,.002,.014,.4,.001);}
  P.scrape(S,clamp(k.v*(1-k.c)/M.k,.004,.05),1500,6000,.3);
 },
 /* Struck metal as it is where it stands (gunaudio.js metalStrike, 7.0.19): the splash, the dense ring damped as the
    thing is in place and rung as high as this blow reaches, its few low modes, its fragments; a flat round shrieks along
    the face as well. 7.0.14 rang 7.0.12's few clean modes here, the same bell as the near band's. The strike goes in at
    the loudness 7.0.12's modes had here (its first tenth of a second's RMS 1), so a flat round's scrape stands to it as
    it did: by its peak, the splash's, the scrape would come out ten decibels over its blow. */
 metal(B     ,S     ,P     ,M     ,k     ,sr     ,rnd     ,mat     ){
  const D=G().dsp,x=G().metalStrike(mat,sr,rnd,k.tau),m=Math.min(x.length,Math.round(.1*sr));
  let s=0;for(let i=0;i<m;i++)s+=x[i]*x[i];D.mix(B,x,0,1/(Math.sqrt(s/m)||1));
  P.scrape(S,clamp(k.v*(1-k.c)/M.k,.004,.08),2500,9000,.4);
 }
};
/* How long each family's take runs, s: the strike's layers under 150 ms; a metal's as long as its ring takes to fall
   60 dB at the blow's reach (gunaudio.js metalLength: a post's a second, a sheet's a quarter, a hull's two-thirds). */
function lengthFor(M     ,mat     ,tau     ){
 if(M.fam==='metal')return G().metalLength(mat,tau);
 /* wood in place rings at 100 Hz for half a second (η 0.04): its take runs a third of one, so its knock is not cut off */
 if(M.fam==='timber'&&!M.dead)return .35;
 return M.fam==='brittle'&&MAT[mat].shards?.6:.15;
}
/* The take for a key, variation v. The parts that go with c and with 1 - c are made apart and summed by the band's c;
   the sum is scaled once, by what the square blow alone peaks at, so how square it came is kept in the take. */
function renderStrike(k     ,o     ){
 const A=G(),D=A.dsp,sr=o.sampleRate||SR,M=MAT[k.mat]||MAT.concrete;
 const rnd=D.mulberry32(((o.seed==null?5:o.seed)|0)+(o.variation||0)*7919+hashKey(k.key||k.mat)*31);
 const n=Math.round(lengthFor(M,k.mat,k.tau)*sr),B=new Float32Array(n),Sc=new Float32Array(n),P=pieces(sr,rnd);
 FAM[M.fam](B,Sc,P,M,k,sr,rnd,k.mat);
 /* scaled so the square blow's first tenth of a second is as loud as the old strike's take was (RMS -12 dB, the old
    takes -9 to -13): a wall that was heard before is heard at the level it was */
 let ms=0;const m10=Math.min(n,Math.round(.1*sr));for(let i=0;i<m10;i++)ms+=B[i]*B[i];
 const ref=Math.sqrt(ms/m10)/Math.pow(10,-12/20)||1,out=new Float32Array(n);
 for(let i=0;i<n;i++)out[i]=(B[i]*k.c+Sc[i]*(1-k.c))/ref;
 D.filt(out,D.bq('hp',35,.7,sr));
 /* the ear's overload takes the top off a take, as it always has; a 7.0.19 strike's (a plank's or a door's crack, a
    helmet's, struck metal's splash) at the take's own peak, for its blow stands far higher over its ring than a ring
    under a click did: its top shaped (gunaudio.js overload), not cut off flat, and no per-material lift to make up for it */
 if(M.fam==='metal'||M.fam==='timber'&&!M.dead||M.shell)A.overload(out);else D.saturate(out,1.2);
 D.fade(out,sr,M.fam==='metal'?.02:.008);
 D.gain(out,.8);
 /* and it stands no higher than any strike may (gunaudio.js landStrike): one whose blow would comes down whole */
 const top=D.peak(out),cap=A.STRUCK.ceil;if(top>cap)D.gain(out,cap/top);
 return out;
}
function hashKey(s     ){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0)%100003;}
/* A ricochet's whine: the deformed round spinning away, its note the spin it kept, wobbling at its tumble, falling a
   little as the spin dies, and fading as it goes. Doppler is not in it: the voice plays it at the rate the departure's
   line gives (CinderTap.doppler), so the same take serves every pass. */
function renderWhine(f     ,o     ){
 const D=G().dsp,sr=o.sampleRate||SR,rnd=D.mulberry32(((o.seed==null?11:o.seed)|0)+(o.variation||0)*104729+Math.round(f));
 const n=Math.round(.75*sr),out=new Float32Array(n),tumble=24+rnd()*20;let ph=0,ph2=rnd()*TAU;
 for(let i=0;i<n;i++){const t=i/sr,fi=f*(1-.12*t/.75);ph+=TAU*fi/sr;ph2+=TAU*tumble/sr;
  out[i]=(Math.sin(ph)+.25*Math.sin(2*ph+.7))*(1+.5*Math.sin(ph2))*Math.exp(-t/.24)*Math.min(1,t/.005);}
 const air=D.noise(n,rnd);D.filt(air,D.bq('bp',f,4,sr));D.env(air,sr,.005,.2,1);D.mix(out,D.norm(air),0,.15*D.peak(out));
 D.fade(out,sr,.04);
 return D.norm(out,.7);
}
/* A door opened by its handle: the latch drawn and let go (two small metal clicks) and the hinge creaking as it swings
   (stick and slip: a train of pulses quickening and slowing, each ringing the leaf's small modes). A door kicked: the
   boot's contact is milliseconds long, so the panel booms and the frame knocks low and nothing rings high but the lock's
   strike plate rattling in the frame. */
function renderDoor(how     ,o     ){
 const A=G(),D=A.dsp,sr=o.sampleRate||SR,rnd=D.mulberry32(((o.seed==null?17:o.seed)|0)+(o.variation||0)*6007+(how==='kick'?1:0));
 const P=pieces(sr,rnd);
 if(how==='open'){
  const out=new Float32Array(Math.round(.7*sr));
  for(const at of [0,.07+rnd()*.04]){P.mode(out,3000+rnd()*600,.003,.5,1e-5,at);P.click(out,2e-5,.4,at,2000);}
  let t=.16+rnd()*.05;const end=.62;
  while(t<end){const x=(t-.16)/(end-.16),rate=35+70*Math.sin(Math.PI*x);
   const a=.18*Math.sin(Math.PI*Math.min(1,x*1.2));P.mode(out,1050+rnd()*80,.006,a,1e-5,t);P.mode(out,2250+rnd()*120,.004,a*.5,1e-5,t);
   t+=1/rate*(.85+rnd()*.3);}
  D.filt(out,D.bq('hp',250,.7,sr));D.fade(out,sr,.02);return D.norm(out,.6);
 }
 const out=new Float32Array(Math.round(.4*sr)),tau=.006;
 P.mode(out,92*(.9+rnd()*.2),.07,1,tau);P.mode(out,158*(.9+rnd()*.2),.045,.5,tau);
 /* the leaf's own modes as a leaf in its frame has them, run together and damped (η 0.05), where 7.0.14 rang a free
    beam's ladder; the boot's long contact reaches little of them. The jamb splits at the strike plate as it gives. */
 P.field(out,100,8000,.05,640,3.2,.6,tau,.001);P.crack(out,.004,.6,.003);
 P.thud(out,75,.03,.8);
 P.ticks(out,5,.002,.05,2000,4500,.12,.002);
 D.filt(out,D.bq('hp',35,.7,sr));D.saturate(out,1.3);D.fade(out,sr,.02);return D.norm(out,.85);
}
/* (Mount up 7.150) A VEHICLE DOOR'S LATCH. Drawn ('draw'): the handle lifts the pawl off the latch's claw, a small
   steel click, and the lever's spring lets it back a few hundredths of a second later, a softer one. Caught ('catch'):
   the claw turns over the striker, a bright click, and the pawl drops into its notch behind it, a heavier clack, 15 to 25
   ms apart (EST: a car latch's two sounds). Each a few small modes of the latch's steel (3 to 5 kHz) struck by a pulse
   tens of microseconds long, over the leaf's own low thump where the door is shut against it (the strike, voiced apart
   at the energy it came with: impact-voice.ts). */
function renderVDoor(how     ,o     ){
 const A=G(),D=A.dsp,sr=o.sampleRate||SR,rnd=D.mulberry32(((o.seed==null?23:o.seed)|0)+(o.variation||0)*7019+(how==='catch'?3:0));
 const P=pieces(sr,rnd),out=new Float32Array(Math.round(.25*sr));
 if(how==='draw'){
  P.mode(out,3600+rnd()*500,.003,.45,1e-5,0);P.click(out,2e-5,.35,0,2400);
  const back=.045+rnd()*.03;P.mode(out,2900+rnd()*400,.004,.25,2e-5,back);P.click(out,3e-5,.2,back,1800);
 }else{
  P.mode(out,4200+rnd()*600,.0025,.6,1e-5,0);P.click(out,1.5e-5,.5,0,3000);
  const drop=.015+rnd()*.01;P.mode(out,2600+rnd()*300,.005,.8,3e-5,drop);P.mode(out,1300+rnd()*150,.008,.35,4e-5,drop);P.click(out,4e-5,.45,drop,1600);
 }
 D.filt(out,D.bq('hp',400,.7,sr));D.fade(out,sr,.01);return D.norm(out,.6);
}
/* A take by key and variation, at the take's rate unless asked another. */
function render(key     ,o     ){
 o=o||{};const k     =parse(key),sr=o.sampleRate||SR;
 if(k.kind==='whine')return renderWhine(k.f,Object.assign({},o,{sampleRate:sr}));
 if(k.kind==='door')return renderDoor(k.how,Object.assign({},o,{sampleRate:sr}));
 if(k.kind==='vdoor')return renderVDoor(k.how,Object.assign({},o,{sampleRate:sr}));
 k.key=key;
 return renderStrike(k,Object.assign({},o,{sampleRate:sr}));
}
/* The takes of a key, as the worker is asked for them: {key, sampleRate, seed} → n Float32Arrays. */
function renderJob(job     ){const n=takesOf(job.key),out=[];for(let v=0;v<n;v++)out.push(render(job.key,{sampleRate:job.sampleRate||SR,seed:(job.seed|0)+v*97,variation:v}));return out;}

const API={SR,E_REF,MAT,SIZED,WHINE,strike,contact,reach,parse,render,renderJob,takesOf,whineKey,tbOf,tauOf,ebOf,EOf,cbOf,cOf,vbOf,vOf,lengthOf};
root.CinderImpactAudio=API;

/* In the sound worker: the strikes' renders answered here, everything else passed to the worker's own answer. */
if(typeof importScripts==='function'&&typeof document==='undefined'&&typeof root.postMessage==='function'){
 const prev=root.onmessage;
 root.onmessage=function(e){
  const d=e.data;
  if(!d||!d.job||d.job.kind!=='strike'){if(prev)return prev.call(this,e);return;}
  const t0=Date.now();
  try{const out=renderJob(d.job);root.postMessage({id:d.id,out,ms:Date.now()-t0},out.map(a=>a.buffer)       );}
  catch(err){root.postMessage({id:d.id,error:String(err)});}
 };
}
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof self!=='undefined'&&typeof window==='undefined'?self:typeof window!=='undefined'?window:globalThis);
