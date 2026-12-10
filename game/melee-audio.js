/* GENERATED from src/melee-audio.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* What a fight sounds like to the player (Motion 6.4.9). Browser only; it plays, and never writes the battle.

   melee-sound.js gives a fight its sound inside the battle: the level of each blow, fall and scream, so that the
   infected and W's sound field hear what is done. What reached the player's speakers of it was a flesh impact for the
   old exchange and nothing at all for men against men: two swordsmen crossed blades in silence. This voices, for the
   player only, what the men-against-men engine does, each from the event that caused it and at the moment it is drawn:

   - STEEL ON STEEL (melee-men.js's clashes, sim._mmClash: where, how fast, what each held): a struck blade rings. It is a
     bar held at one end and struck, so its partials are not harmonic (a free bar's modes stand at 1 : 2.76 : 5.40 :
     8.93 : 13.3 of the lowest) and they die quickly, the high ones first, because a hand round the hilt damps it. Its
     loudness goes with the speed of the blow. Wood on steel or on wood is a knock, not a ring.
   - THE BLADE THROUGH THE AIR (u.cqc.strike: the striking point's speed): the rush of air off an edge, a band of noise
     whose pitch rises with the speed (vortices shed at about 0.2 v / d: Strouhal) and whose loudness rises steeply
     with it (aeolian sound goes as the sixth power of the speed). Only a blow fast enough to be heard: a cut, not a
     guard being moved.
   - THE BLOW THAT LANDS (melee-log.js's events): a cut is the slice of cloth and the slap of the blade, a stab a short
     dull push, a blunt blow a thud and a crack.
   - BLADES BOUND: the grind of steel sliding on steel while they are pressed together.
   - A MAN GOING DOWN: a body on the ground, by what the ground is (snow, water, hard, earth).

   Every sound goes through the same ear as the rest of the battle (soundscape.js: the distance, the air, what is in
   the way, the noise floor). All synthesised here; nothing recorded. The levels (dB at a metre) are EST. No Math.random:
   the variant is a hash of the event, so a replay sounds the same. */
(function(root){
'use strict';
if(typeof document==='undefined')return;
const L=root.CinderDrawLayers,SIM=root.CinderSim&&root.CinderSim.Simulation;
if(!L||!SIM)return;
const clamp=(v     ,a     ,b     )=>v<a?a:v>b?b:v,TAU=Math.PI*2;
const A=SIM.meleeAudioModel=Object.assign(SIM.meleeAudioModel||{},{
 on:true,
 level:{clang:96,knock:84,swish:72,cut:76,stab:70,blunt:82,scrape:80,fall:80},   // dB at a metre (EST)
 modes:[1,2.756,5.404,8.933,13.34],      // a free bar's partials over its lowest
 f1:[540,760],                           // Hz, the lowest ringing mode of a struck blade (EST: a sword's ring sits 0.5-6 kHz)
 swish:{vMin:9,vRe:4,st:.2,d:.008},      // m/s heard from, m/s to re-arm; Strouhal number; m, the blade's thickness
 variants:4,
 /* (From life 7.336) a blunt blow by fight-voice.ts, from the blow's own numbers. F0: the force the blunt level above stands
    for (N: a trained man's fist, 2 kN, as the battle's own blows run); a blow's level goes with its force from there.
    breathJ: the push to a man's body that drives the air out of him aloud (N s; EST), hardJ the one that takes his
    voice with it; breath: that sound's level at a metre (dB; EST: a grunt, under speech); fallJ: the push the trunk of a
    man put out on his feet meets the ground with (N s; the drawn fall's own: his pelvis, 23 kg at 1.8 m/s), which is heard
    at the battle's level for a body going down; vol: the player's volume for a blow of F0 or a trunk on hard ground, the
    rest louder or quieter as their force or their push is (a sound's pressure goes as the force that made it) */
 fight:{on:true,F0:2000,breathJ:5,hardJ:11,breath:64,fallJ:40,vol:.7}
});
const STEEL=/knife|blade|axe|katana|machete|sword|bayonet|hatchet|halligan|crowbar|sledge|hammer|etool|spade/;
const isSteel=(k     )=>{if(!k)return false;const o=SIM.meleeObjects&&SIM.meleeObjects[k],kind=o&&o.kind||'';return STEEL.test(String(k))||/blade|knife|axe|pry|hammer/.test(kind);};
/* a hash of an event: the same variant every time the moment is played */
function hv(a     ,b     ){let x=Math.imul((a*1e4)|0,2654435761)^Math.imul((b|0)+1,1597334677);x^=x>>>15;x=Math.imul(x,2246822519);x^=x>>>13;return((x>>>0)%100000)/100000;}
function rng(seed     ){let s=(seed>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}

/* ---- the sounds ---------------------------------------------------------------------------------------------------- */
function norm(x     ,p     ){let m=0;for(let i=0;i<x.length;i++)m=Math.max(m,Math.abs(x[i]));const k=m>0?(p||.9)/m:1;for(let i=0;i<x.length;i++)x[i]*=k;return x;}
/* a band-pass over noise, its centre and width changing with time (a state-variable filter, run sample by sample) */
function svf(x     ,sr     ,fc     ,q     ){let lo=0,bd=0;for(let i=0;i<x.length;i++){const f=2*Math.sin(Math.PI*clamp(fc(i/sr),20,sr*.22)/sr);const hi=x[i]-lo-bd/q;bd+=f*hi;lo+=f*bd;x[i]=bd;}return x;}
const MAKE     ={
 /* a struck blade: the bar's modes, damped by the hand on the hilt, and the click of the edges meeting */
 clang(sr     ,v     ){const r=rng(9101+v*77),n=Math.round(sr*.9),out=new Float32Array(n);
  const f1=A.f1[0]+(A.f1[1]-A.f1[0])*r(),amp=[1,.8,.6,.38,.22],tau=[.42,.3,.2,.13,.08];
  A.modes.forEach((k     ,j     )=>{const f=f1*k*(1+(r()-.5)*.02),f2=f*(1.0025+r()*.002),ph=r()*TAU;
   for(let i=0;i<n;i++){const t=i/sr,e=Math.exp(-t/tau[j]);out[i]+=amp[j]*e*(Math.sin(TAU*f*t+ph)+.5*Math.sin(TAU*f2*t))/1.5;}});
  const c=Math.round(sr*.006);for(let i=0;i<c;i++)out[i]+=(r()*2-1)*1.4*(1-i/c);
  return norm(out,.9);},
 /* wood on steel or wood: a dull knock */
 knock(sr     ,v     ){const r=rng(3301+v*31),n=Math.round(sr*.16),out=new Float32Array(n),f=320+r()*160;
  for(let i=0;i<n;i++){const t=i/sr;out[i]=Math.sin(TAU*f*t)*Math.exp(-t/.035)+(i<sr*.004?(r()*2-1)*.8:0);}return norm(out,.85);},
 /* the rush of an edge through the air: rising and falling with the blow, pitch with the speed */
 swish(sr     ,v     ,b     ){const r=rng(5501+v*13+b*101),T=.34,n=Math.round(sr*T),x=new Float32Array(n);for(let i=0;i<n;i++)x[i]=r()*2-1;
  const vb=10+b*4,fc0=clamp(A.swish.st*vb/A.swish.d,300,1800),bell=(t     )=>{const q=(t/T-.55)/.2;return Math.exp(-q*q);};
  svf(x,sr,(t     )=>fc0*(.55+.7*bell(t)),1.4);
  for(let i=0;i<n;i++){const t=i/sr;x[i]*=bell(t)**1.6;}
  return norm(x,.8);},
 /* a cut: the slap of the blade and the slice of cloth; a stab, shorter and duller; blunt, a thud and a crack */
 cut(sr     ,v     ){const r=rng(7701+v*17),n=Math.round(sr*.22),out=new Float32Array(n);
  for(let i=0;i<n;i++){const t=i/sr;out[i]=.6*Math.sin(TAU*(105+60*Math.exp(-t/.02))*t)*Math.exp(-t/.05)+(r()*2-1)*Math.exp(-t/.022)*.9;}
  svf(out,sr,(t     )=>2200-1400*Math.min(1,t/.08),.7);return norm(out,.85);},
 stab(sr     ,v     ){const r=rng(7801+v*19),n=Math.round(sr*.18),out=new Float32Array(n);
  for(let i=0;i<n;i++){const t=i/sr;out[i]=Math.sin(TAU*95*t)*Math.exp(-t/.06)+(r()*2-1)*Math.exp(-t/.012)*.5;}return norm(out,.8);},
 blunt(sr     ,v     ){const r=rng(7901+v*23),n=Math.round(sr*.25),out=new Float32Array(n);
  for(let i=0;i<n;i++){const t=i/sr;out[i]=Math.sin(TAU*(80+70*Math.exp(-t/.015))*t)*Math.exp(-t/.07)+(i<sr*.01?(r()*2-1)*Math.exp(-t/.003):0);}return norm(out,.9);},
 /* steel sliding on steel: a grinding band, in grains, with a little of the blade's ring under it */
 scrape(sr     ,v     ){const r=rng(8801+v*29),n=Math.round(sr*.42),x=new Float32Array(n);
  let g=0;for(let i=0;i<n;i++){if(r()<.004)g=.4+r()*.6;g*=.9995;x[i]=(r()*2-1)*(.35+g);}
  svf(x,sr,(t     )=>3000+900*Math.sin(TAU*7*t),3);
  const f=A.f1[0]*2.756;for(let i=0;i<n;i++){const t=i/sr;x[i]=x[i]*Math.sin(Math.PI*Math.min(1,t/.42))+.12*Math.sin(TAU*f*t)*Math.exp(-t/.2);}
  return norm(x,.7);},
 /* a body going down: a heavy thud, and what the ground does (snow gives, water splashes) */
 fall(sr     ,v     ,s     ){const r=rng(9901+v*37),n=Math.round(sr*.6),out=new Float32Array(n);
  for(let i=0;i<n;i++){const t=i/sr;out[i]=Math.sin(TAU*(62+40*Math.exp(-t/.03))*t)*Math.exp(-t/(s==='snow'?.06:.1))*(s==='snow'?.7:1);}
  if(s==='water'){const w=new Float32Array(n);for(let i=0;i<n;i++){const t=i/sr;w[i]=(r()*2-1)*Math.exp(-t/.16);}svf(w,sr,(t     )=>1800-900*Math.min(1,t/.3),.8);for(let i=0;i<n;i++)out[i]+=w[i]*1.2;}
  else{const w=new Float32Array(n);for(let i=0;i<n;i++){const t=i/sr;w[i]=(r()*2-1)*Math.exp(-t/.05);}svf(w,sr,()=>s==='snow'?2400:700,.7);for(let i=0;i<n;i++)out[i]+=w[i]*.5;}
  return norm(out,.9);}
};

/* ---- placing and playing ------------------------------------------------------------------------------------------- */
function player(){try{return typeof audio!=='undefined'&&audio&&audio.player&&(typeof audioOn==='undefined'||audioOn)?audio:null;}catch(e){return null;}}
function play(kind     ,variant     ,extra     ,at     ,dB     ,vol     ){
 const au=player(),SS=root.CinderSoundscape,AM=root.CinderAmbience;
 if(!au||!SS||!SS.heard||!AM||!AM.buffer)return false;
 const pl=SS.heard({x:at.x,y:at.y,z:at.z},dB,.005,at.z);
 if(!pl)return false;
 const key='melee-'+kind+'-'+variant+(extra!=null?'-'+extra:'');
 const buf=AM.buffer(key,(sr     )=>MAKE[kind](sr,variant,extra));
 au.player.play(buf,Object.assign({},pl,{volume:clamp(vol*pl.audible,0,1),reference:12,wet:.3,rate:1,skipDelay:false}));
 return true;
}

/* a sound made for the moment, placed and played as the takes above. Each is made once, for its own event, and not kept:
   no two blows are the same take */
function playMade(make     ,at     ,dB     ,vol     ){
 const au=player(),SS=root.CinderSoundscape;
 if(!au||!au.ac||!SS||!SS.heard)return false;
 const pl=SS.heard({x:at.x,y:at.y,z:at.z},dB,.005,at.z);
 if(!pl)return false;
 const data=make(au.ac.sampleRate),buf=au.ac.createBuffer(1,data.length,au.ac.sampleRate);buf.copyToChannel(data,0);
 au.player.play(buf,Object.assign({},pl,{volume:clamp(vol*pl.audible,0,1),reference:12,wet:.3,rate:1,skipDelay:false}));
 ST.stats.made=(ST.stats.made||0)+1;
 return true;
}
/* (From life 7.336) A blow that lands, as it is: what struck (a fist, a boot, wood, steel, a point, an edge), what it met (his
   head, a helm on it, a plate, his chest, his belly, a limb; cloth over it or none), how long the two were together and,
   for a blunt blow, how hard (its level, from its force). The battle's contact is a spring's half turn, so its push is
   J = (2/pi) F Tc and Tc = (pi/2) J / F, from the battle's own two numbers. A blow to the body hard enough drives the air
   out of him, in his own voice (voice-live.ts's record of him). */
function blow(sim     ,e     ,at     ,i     ,k     ){
 const FV=(root       ).CinderFightVoice,b=sim.unitById?sim.unitById(e.b):null;
 const by=k==='stab'?'point':k==='cut'?'edge':e.obj==null?(e.tech==='stamp'||e.tech==='kick'?'boot':'fist'):isSteel(e.obj)?'steel':'wood';
 const p=e.part,cov=e.cover,head=p==='brain'||p==='eye'||p==='face'||p==='jaw'||p==='neck';
 const on=head?(cov==='helm'||cov==='helmet'?'helmet':'head'):cov==='plate'||cov==='harness'||cov==='coatofplates'?'plate':
  p==='trunk'||p==='spine'||p==='pelvis'?(e.region==='abdomen'?'belly':'chest'):'limb';
 const F=e.F>0?e.F:A.fight.F0,J=e.J>0?e.J:8,Tc=clamp(1.571*J/F,.003,.06),seed=(Math.round(e.t*1000)*7+i)|0;
 if(e.z!=null)at.z=e.z;
 const ok=playMade((sr     )=>FV.render({sampleRate:sr,by,on,Tc,cloth:cov==='bare'?0:cov==null?null:cov==='jacket'?.85:.7,seed}),at,
  A.level[k]+(k==='blunt'?20*Math.log10(clamp(F/A.fight.F0,.25,4)):0),k==='blunt'?clamp(A.fight.vol*F/A.fight.F0,.15,1):.9);
 if(b&&k==='blunt'&&(on==='chest'||on==='belly')&&J>=A.fight.breathJ){
  const VL=(root       ).CinderVoiceLive,vc=VL&&VL.who?VL.who(sim,b):null;
  if(playMade((sr     )=>FV.breath({sampleRate:sr,J,hz:vc?vc.hz:120,tract:vc?vc.tract:1,breathy:vc?vc.breathy:.4,rasp:vc?vc.rasp:0,seed:seed+3}),
   {x:at.x,y:at.y,z:(e.z!=null?e.z:1.2)+.25},A.fight.breath+(J>=A.fight.hardJ?6:0),.9))ST.stats.breath=(ST.stats.breath||0)+1;
 }
 return ok;
}
/* (From life 7.336) A limp man's part meeting the ground (melee-figure.ts's landings, as he is drawn): the part's own sound with
   the ground as what struck it. They are together for the part's give and then the ground's (s, EST); how loud is the
   battle's level for a body going down on that ground (melee-sound.ts), shared among his parts by the momentum each
   lands with (A.fight.fallJ: the trunk's own). */
const GIVE     ={hard:.004,setts:.004,ice:.004,boards:.008,gravel:.012,ballast:.012,pebbles:.012,rubble:.012,soil:.018,grass:.02,meadow:.022,
 forest:.025,sand:.03,reeds:.03,plough:.035,mud:.045,marsh:.05};
const FLESH     ={head:.006,chest:.02,belly:.024,limb:.006};
const LANDON=['belly','chest','chest','head','chest','limb','limb','chest','limb','limb','belly','limb','limb','belly','limb','limb'];   // by joint, in body.ts's order
function landing(sim     ,L     ){
 const FV=(root       ).CinderFightVoice,f=sim.footingAt?sim.footingAt(L.x,L.y,L.m*9.81/1000):null,g=f&&f.ground||'soil';
 const snow=!!(f&&f.snow>.02),wet=!!(f&&f.water>=.01),rigid=!snow&&!wet&&(g==='hard'||g==='setts'||g==='ice'||g==='boards'||!!(f&&f.frozen));
 const on=LANDON[L.j]||'limb',Tc=FLESH[on]+(wet?.06:snow?.05:GIVE[g]!=null?GIVE[g]:.018);
 const LV=SIM.meleeSoundModel&&SIM.meleeSoundModel.levels,hard=LV&&LV.fallHard?LV.fallHard:A.level.fall;
 const L1=(LV&&LV.fallHard?(rigid?LV.fallHard:LV.fallSoft):A.level.fall)+20*Math.log10(clamp(L.m*L.v/A.fight.fallJ,.03,1.6));
 return playMade((sr     )=>FV.render({sampleRate:sr,by:g==='boards'&&!snow&&!wet?'boards':'ground',on,Tc,seed:(L.n*13+L.j)|0}),{x:L.x,y:L.y,z:L.z},L1,
  clamp(A.fight.vol*Math.pow(10,(L1-hard)/20),0,1));
}

/* ---- what to play, as it is drawn -------------------------------------------------------------------------------------- */
const ST     ={sim:null,clashT:-1,logN:0,swish:new WeakMap(),stats:{clang:0,knock:0,swish:0,blow:0,scrape:0,fall:0}};
const LAND     ={landed:1,killed:1,stuck:1,down:1};
function frame(sim     ){
 if(!A.on||!sim||!sim.units)return;
 if(ST.sim!==sim){ST.sim=sim;ST.clashT=-1;ST.logN=sim.meleeLog?sim.meleeLog.base+sim.meleeLog.events.length:0;ST.swish=new WeakMap();
  {const M0=(root       ).CinderMeleeFigure,l0=M0&&M0.lands;ST.landN=l0&&l0.length?l0[l0.length-1].n:0;}
  for(const c of sim._mmClash||[])ST.clashT=Math.max(ST.clashT,c.t);}
 const TW=root.CinderTween,now=TW&&TW.valid?TW.time:sim.time;
 /* the clashes, at the moment drawn */
 for(const c of sim._mmClash||[]){
  if(!(c.t>ST.clashT)||c.t>now)continue;ST.clashT=c.t;
  if(now-c.t>.3)continue;
  const v=hv(c.t,1)*A.variants|0,both=isSteel(c.objA)&&isSteel(c.objB),k=clamp((c.v||5)/18,.15,1.3);
  /* (From life 7.336) an arm in the way of a fist, a butt or a blade is flesh struck, not wood on wood: the fight's voice */
  const FVc=(root       ).CinderFightVoice;
  if((c.objA==null||c.objB==null)&&A.fight.on&&FVc){
   const o=c.objA!=null?c.objA:c.objB,by=o==null?'fist':isSteel(o)?'steel':'wood';
   if(playMade((sr     )=>FVc.render({sampleRate:sr,by,on:'limb',Tc:.006,seed:(Math.round(c.t*1000)*5+1)|0}),{x:c.x,y:c.y,z:c.z},A.level.knock-(o==null?10:0),
    Math.min(1,.25+.5*k)))ST.stats.knock++;
   continue;
  }
  if(play(both?'clang':'knock',v,null,{x:c.x,y:c.y,z:c.z},both?A.level.clang:A.level.knock,Math.min(1,.35+.55*k)))ST.stats[both?'clang':'knock']++;
 }
 /* (From life 7.336) men going down, as they are drawn: each part as it meets the ground */
 const MFG=(root       ).CinderMeleeFigure;
 if(MFG&&MFG.lands&&A.fight.on&&(root       ).CinderFightVoice)for(const L of MFG.lands){
  if(L.n<=ST.landN)continue;ST.landN=L.n;
  if(landing(sim,L))ST.stats.fall++;
 }
 /* the log: blows that land, binds, men going down */
 const Lg=sim.meleeLog;
 if(Lg){
  const end=Lg.base+Lg.events.length;
  for(let i=Math.max(ST.logN,Lg.base);i<end;i++){
   const e=Lg.events[i-Lg.base];if(!e)continue;
   if(e.t>now)break;
   ST.logN=i+1;
   if(now-e.t>.3)continue;
   const at={x:e.x!=null?e.x:0,y:e.y!=null?e.y:0,z:1.2},v=hv(e.t,i)*A.variants|0;
   if(e.kind==='contact'&&LAND[e.out]&&e.src!=='old'){
    const mech=SIM.meleeMechOf&&e.obj?SIM.meleeMechOf(e.obj):e.mech||'blunt',k=mech==='cut'||mech==='chop'?'cut':mech==='stab'?'stab':'blunt';
    if(A.fight.on&&(root       ).CinderFightVoice?blow(sim,e,at,i,k):play(k,v,null,at,A.level[k],.9))ST.stats.blow++;
   }
   if(e.kind==='bind'&&(e.out==='bound'||e.tech==='press'||e.tech==='push')){if(play('scrape',v,null,at,A.level.scrape,.8))ST.stats.scrape++;}
   if((e.out==='fell'||e.out==='down')&&e.b!=null&&!(A.fight.on&&MFG&&MFG.lands)){
    const s=root.CinderSoundscape&&root.CinderSoundscape.surfaceAt?root.CinderSoundscape.surfaceAt(at.x,at.y):'hard';
    const surf=s==='snow'?'snow':s==='water'?'water':'hard';
    if(play('fall',v,surf,{x:at.x,y:at.y,z:.3},A.level.fall,.9))ST.stats.fall++;
   }
  }
 }
 /* the blades through the air: once a blow, when its striking point is moving fast enough to be heard */
 for(const u of sim.units){
  const c=u&&u.cqc,s=c&&c.strike;if(!s||!s.v||!c.obj)continue;
  const sp=Math.hypot(s.v[0],s.v[1],s.v[2]),m=ST.swish.get(u)||{armed:true};
  if(m.armed&&sp>=A.swish.vMin&&isSteel(c.obj.key)){
   m.armed=false;const b=clamp(Math.round((sp-10)/4),0,3);
   if(play('swish',hv(c.t,u.id|0)*A.variants|0,b,{x:s.p[0],y:s.p[1],z:s.p[2]},A.level.swish+10*Math.log10(Math.pow(sp/15,6)),.8))ST.stats.swish++;
  }else if(sp<A.swish.vRe)m.armed=true;
  ST.swish.set(u,m);
 }
}
/* every frame, whichever renderer is drawing (the 2D map's layer pass runs each frame; nothing is drawn) */
L.register('melee-audio',{order:90,map2d(ctx     ,sim     ){try{frame(sim);}catch(e){if(!ST.warned){ST.warned=true;console.warn('melee-audio:',e);}}}});
root.CinderMeleeAudio={A,MAKE,ST,frame};
})(typeof globalThis!=='undefined'?globalThis:this);
