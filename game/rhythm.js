/* GENERATED from src/rhythm.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The hall 7.192 — the rhythm: the heart's own beat as a phase, fibrillation, and the care that ends it (CPR and the
   defibrillator).

   THE BEAT. heart.ts had a man's rate (u.bpm) and no beat. It now carries the beat's phase (u._beat, 0 at the R wave,
   advancing at bpm/60 a second, its start seeded by his name), so the battle knows where in his own beat any moment
   falls. The vulnerable period, the stretch of the beat when a shock can start fibrillation, is the first part of the
   T wave, about a tenth of the cycle (IEC 60479-1). Where it falls moves with the rate: QT = 0.4 s x RR^(1/3)
   (Fridericia, RR in seconds), so at 60 a minute the window is some 280-380 ms after the R wave and at 150 a minute some
   250-290 ms. A single short pulse lands in it about one time in eight at any rate; a burst that lasts longer than the
   gap to the next window always meets one, and a fast heart (fear, work) brings the windows round sooner.

   FIBRILLATION (from current.ts, when a pulse in that window carries more charge through his heart than his heart
   takes): no pulse at once; unconscious after 13 +- 4 s (Kroll et al., Circulation 2014); with no circulation the brain
   and the heart spend themselves. The battle keeps that as one clock, the ischaemia (minutes without flow), which CPR
   slows to about a third (chest compressions give a quarter to a third of normal flow). He dies when it passes his own
   limit; a defibrillator's shock restores a beat while it is under his own shockable limit (the casinos' figures: 74%
   lived when the first shock came within 3 minutes, 49% when later; untreated, survival falls 5.5% a minute, Larsen
   1993). Both limits are his own, seeded by his name.

   (Lightning strikes) A HEART HELD STILL, AND BREATHING STOPPED: lightning's pattern. A current of several amperes through the heart
   for more than a few milliseconds does not set it fibrillating; it depolarises all of it at once and holds it still
   (asystole), as a defibrillator's shock does, and its own pacemakers start it again within seconds (his own: a median of
   8 s, EST). A big current through the head stops the breathing centre in the brainstem for minutes (his own: a median of
   four, EST): his heart beats, his chest does not move, and with no breath his blood runs out of oxygen until a beating
   heart fails for want of it (a median of five minutes, EST), and that arrest does not start again by itself. Rescue
   breaths (the CPR tier) keep his blood in oxygen until his breathing comes back: the man who looks dead lives if somebody
   breathes for him, which is why lightning's casualties are triaged the other way round. A defibrillator shocks only
   fibrillation; to a heart held still it says no shock.

   THE CARE. CPR is something anyone can give, in rounds of two minutes; the shock needs a defibrillator (u.aed), the
   pads, ten seconds of analysis and the charge. Both are tiers of the battle's own care (injuries.ts and medical.ts: the
   same search for a casualty, the same carer, the same seconds), put first when a man has no pulse. */
(function(){
const {Simulation:S,clamp}=CinderSim,P=S.prototype,DM=CinderDMath;
const RH     ={
 on:true,
 qt:{c:.4,exp:1/3},                 // Fridericia
 window:{from:.12,to:.02},          // the vulnerable period, as shares of the beat before the end of QT
 out:13,                            // s from fibrillation to unconscious
 cpr:.35,                           // the ischaemia's rate under CPR, a share of none
 death:{median:9,spread:.25},       // min of ischaemia his brain and heart take
 shock:{median:5,spread:.3},        // min of ischaemia under which a shock restores a beat
 recovery:{base:60,perMin:120},     // s out after a beat comes back, and more for each minute without flow
 again:110,                         // s between shocks (a round of CPR between analyses)
 restart:{median:8,spread:.5},      // s: a heart held still by a current starts again by itself (EST)
 apnoea:{median:240,spread:.6},     // s: the brainstem's breathing centre stunned (EST)
 hypoxia:{median:5,spread:.3},      // min without breath before a beating heart fails for want of oxygen (EST)
 breaths:.1                         // the hypoxia's rate under rescue breaths (the CPR tier), a share of none
};
S.rhythmModel=RH;
if(S.soldierShape)S.soldierShape.fields.push('_beat','_beatAt','rhythm','aed','apnoea');

const fnv=(s        )=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;};
const unit=(h        )=>((h>>>0)%1000003)/1000003;
const gauss=(h        )=>{const a=Math.max(1e-6,unit(h)),b=unit(Math.imul(h,2654435761)^0x9e3779b9);return Math.sqrt(-2*Math.log(a))*Math.cos(2*Math.PI*b);};
/* (8 Dec 2026) his name is the one his dice were dealt under (nameKey), as for his current thresholds (current.ts): the roll
   of names (7.21) changes what he is called, not where his beat starts or how long his heart and brain last without flow */
const nameOf=(sim     ,u     )=>{const p=sim.ensurePerson?sim.ensurePerson(u):null;return(p&&(p.nameKey??p.name))||String(u.id);};
P.beatSeed=function(u     ){return unit(fnv(nameOf(this,u)+'|beat'));};

/* The phase of his beat at time t, from the phase heart.ts left at _beatAt. */
P.beatPhase=function(u     ,t        ){
 const b=u._beat??this.beatSeed(u),at=u._beatAt??t,f=(u.bpm||0)/60;
 let p=(b+(t-at)*f)%1;if(p<0)p+=1;return p;
};
/* Whether t falls in his vulnerable period. */
P.rhythmVulnerable=function(u     ,t        ){
 if(!(u.bpm>0)||u.rhythm)return false;
 const RR=60/u.bpm,qt=RH.qt.c*Math.pow(RR,RH.qt.exp)/RR,ph=this.beatPhase(u,t);
 return ph>=qt-RH.window.from&&ph<=qt-RH.window.to;
};
P.rhythmLimits=function(u     ){
 const k=u._curK||(u._curK={});if(k.death&&k.hypoxia)return k;
 const h=fnv(nameOf(this,u)+'|arrest');
 k.death=RH.death.median*Math.exp(RH.death.spread*gauss(h));
 k.shock=Math.min(k.death*.9,RH.shock.median*Math.exp(RH.shock.spread*gauss(fnv(h+'shock'))));
 k.restart=RH.restart.median*Math.exp(RH.restart.spread*gauss(fnv(h+'restart')));
 k.apnoea=RH.apnoea.median*Math.exp(RH.apnoea.spread*gauss(fnv(h+'apnoea')));
 k.hypoxia=RH.hypoxia.median*Math.exp(RH.hypoxia.spread*gauss(fnv(h+'hypoxia')));
 return k;
};
/* (Lightning strikes) Whether a current lasting dur s from t spans his vulnerable period in any beat: a current longer than a beat
   always does. */
P.rhythmVulnerableDuring=function(u     ,t        ,dur        ){
 if(!(u.bpm>0)||u.rhythm)return false;
 const f=u.bpm/60,RR=60/u.bpm,qt=RH.qt.c*Math.pow(RR,RH.qt.exp)/RR,w0=qt-RH.window.from,w1=qt-RH.window.to;
 const p0=this.beatPhase(u,t),p1=p0+Math.max(0,dur)*f;
 if(p1-p0>=1)return true;
 for(let n=0;n<=Math.ceil(p1)+1;n++)if(n+w1>=p0&&n+w0<=p1)return true;
 return false;
};
P.rhythmStats=function(){return this._rhythmStats||(this._rhythmStats={fibrillated:0,shocks:0,restored:0,died:0,cprRounds:0,stilled:0,restarted:0,apnoea:0,breathed:0,hypoxic:0});};
if(Array.isArray(S.battleShape))S.battleShape.push('_rhythmStats');

P.rhythmFibrillate=function(u     ,t        ,why        ){
 if(!u||u.dead||u.rhythm)return;
 u.rhythm={kind:'vf',since:t,isch:0,why,shocks:0,lastShock:null,cpr:0};
 u.bpm=0;
 this.rhythmStats().fibrillated++;
 this.log?.('MEDICAL',(this.ensurePerson?.(u)?.name||u.squad)+' has no pulse: his heart fibrillating after '+why+'.');
};

/* (Lightning strikes) A heart held still by a current (asystole): it starts again by itself after his own seconds, from the end of
   the current. A big enough current through a fibrillating heart is a defibrillator's shock: it is held still too. */
P.rhythmStun=function(u     ,t        ,why        ,T         ){
 if(!u||u.dead)return;
 const k=this.rhythmLimits(u),was=u.rhythm;
 if(was&&was.kind==='asystole'&&was.restart===Infinity)return;
 u.rhythm={kind:'asystole',since:was?was.since:t,isch:was?was.isch:0,why,shocks:was?was.shocks:0,lastShock:was?was.lastShock:null,cpr:was?was.cpr:0,
  restart:t+(T||0)+k.restart};
 u.bpm=0;
 this.rhythmStats().stilled++;
 if(!was)this.log?.('MEDICAL',(this.ensurePerson?.(u)?.name||u.squad)+' has no pulse: his heart held still by '+why+'.');
};
/* (Lightning strikes) Breathing stopped at the brainstem: his own minutes, then it comes back by itself, if he is still alive. */
P.rhythmApnoea=function(u     ,t        ,why        ){
 if(!u||u.dead||u.apnoea)return;
 const k=this.rhythmLimits(u);
 u.apnoea={since:t,until:t+k.apnoea,hyp:0,why};
 this.rhythmStats().apnoea++;
 if(this.knockOut)this.knockOut(u,k.apnoea+60,'unconscious: not breathing (the brainstem stopped by '+why+')',1);
 this.log?.('MEDICAL',(this.ensurePerson?.(u)?.name||u.squad)+' has stopped breathing: '+why+'.');
};

/* ---- every step: the clock of a man with no pulse ------------------------------------------------------------------- */
function underCpr(sim     ,u     ){
 for(const c of sim.units)if(c.treating===u.id&&c.treatTier==='inj:cpr'&&c.alive&&!c.dead)return true;
 return false;
}
if(globalThis.CinderEngine)globalThis.CinderEngine.system({
 name:'body.rhythm',
 reads:['units.rhythm','units.treating'],writes:['units.rhythm','units.alive','units.injury'],
 phase:'end',
 when:(sim     )=>RH.on===true&&sim.units.some((u     )=>u.rhythm||u.apnoea),
 run(sim     ,dt     ){
  for(const u of sim.units){
   if(u.dead)continue;
   /* (Lightning strikes) no breath: his blood loses its oxygen, slowly under rescue breaths; his breathing comes back at its own time */
   const A=u.apnoea;
   if(A){
    const name=sim.ensurePerson?.(u)?.name||u.squad;
    if(sim.time>=A.until&&!u.rhythm){u.apnoea=null;sim.rhythmStats().breathed++;sim.log?.('MEDICAL',name+' is breathing again.');}
    else{
     A.hyp+=dt/60*(underCpr(sim,u)?RH.breaths:1);
     if(!u.rhythm&&A.hyp>=sim.rhythmLimits(u).hypoxia){
      u.rhythm={kind:'asystole',since:sim.time,isch:0,why:'no breath: his heart failed for want of oxygen',shocks:0,lastShock:null,cpr:0,restart:Infinity};
      u.bpm=0;sim.rhythmStats().hypoxic++;
      sim.log?.('MEDICAL',name+' has no pulse: his heart has failed, with no breath for '+A.hyp.toFixed(1)+' minutes.');
     }
    }
   }
   const R=u.rhythm;if(!R)continue;
   if(R.kind!=='vf'&&R.kind!=='asystole'){u.rhythm=null;continue;}
   const cpr=underCpr(sim,u);
   R.isch+=dt/60*(cpr?RH.cpr:1);if(cpr)R.cpr+=dt;
   u.bpm=0;
   /* a heart held still starts again by itself, if it has not gone too long without flow */
   if(R.kind==='asystole'&&sim.time>=R.restart&&R.isch<sim.rhythmLimits(u).shock){
    u.rhythm=null;const h=sim.heartOf?sim.heartOf(u):null;u.bpm=h?h.rest+30:100;
    sim.rhythmStats().restarted++;
    sim.log?.('MEDICAL',(sim.ensurePerson?.(u)?.name||u.squad)+'\'s heart has started again by itself after '+(sim.time-R.since).toFixed(0)+' s.');
    continue;
   }
   if(sim.time-R.since>=RH.out){
    const I=sim.injuryOf?sim.injuryOf(u):null;
    if(I&&!(I.out&&I.out.until>sim.time+60)&&sim.knockOut)sim.knockOut(u,3600,'unconscious: no pulse ('+(R.kind==='vf'?'ventricular fibrillation':'asystole')+')',1);
   }
   if(R.isch>=sim.rhythmLimits(u).death){
    sim.rhythmStats().died++;
    sim.incapacitate(u,true,'cardiac arrest: '+(R.kind==='vf'?'ventricular fibrillation':'asystole')+' after '+R.why);
   }
  }
 }
});

/* ---- not conscious with no pulse ------------------------------------------------------------------------------------ */
const baseWhy=P.unconsciousWhy;
P.unconsciousWhy=function(u     ){
 if(u&&u.rhythm&&this.time-u.rhythm.since>=RH.out)return'unconscious: no pulse ('+(u.rhythm.kind==='vf'?'ventricular fibrillation':'asystole')+')';
 if(u&&u.apnoea)return'unconscious: not breathing';
 return baseWhy.call(this,u);
};
const baseConscious=P.conscious;
P.conscious=function(u     ){
 if(u&&u.rhythm&&this.time-u.rhythm.since>=RH.out)return false;
 if(u&&u.apnoea)return false;
 return baseConscious.call(this,u);
};

/* ---- the care: CPR and the shock, tiers of the battle's own ---------------------------------------------------------- */
const INJ=S.injuryModel,MED=S.medicalModel;
if(INJ&&INJ.care){
 INJ.care.cpr={label:'CPR',seconds:120,anyone:true};
 INJ.care.shock={label:'defibrillator',seconds:40,anyone:true};
}
if(MED&&MED.care){
 MED.care['inj:cpr']={control:0,seconds:120,label:'CPR',special:'cpr'};
 MED.care['inj:shock']={control:0,seconds:40,label:'defibrillator',special:'shock'};
}
const baseNeed=P.careNeed;
P.careNeed=function(carer     ,patient     ){
 const R=patient&&patient.rhythm;
 if(R&&(R.kind==='vf'||R.kind==='asystole')&&!patient.dead){
  /* a defibrillator shocks fibrillation; to a heart held still it advises no shock */
  if(R.kind==='vf'&&(carer.aed||0)>0&&(R.lastShock==null||this.time-R.lastShock>=RH.again))return'shock';
  return'cpr';
 }
 /* (Lightning strikes) not breathing, his heart beating: rescue breaths */
 if(patient&&patient.apnoea&&!patient.dead)return'cpr';
 return baseNeed.call(this,carer,patient);
};
const baseNow=P.careNow;
P.careNow=function(need     ,carer     ){
 if(need==='cpr'||need==='shock')return true;
 return baseNow.call(this,need,carer);
};
const baseFinish=P.finishSpecialCare;
P.finishSpecialCare=function(u     ,patient     ,need     ){
 if(need!=='cpr'&&need!=='shock')return baseFinish.call(this,u,patient,need);
 const R=patient.rhythm,name=this.ensurePerson?.(patient)?.name||patient.squad,who=this.ensurePerson?.(u)?.name||u.squad;
 const St=this.rhythmStats();
 if(need==='cpr'&&!R&&patient.apnoea){St.cprRounds++;this.log?.('MEDICAL',who+' gave '+name+' two minutes of rescue breaths.');return;}
 if(!R)return;
 if(need==='cpr'){St.cprRounds++;this.log?.('MEDICAL',who+' gave a round of CPR to '+name+'.');return;}
 R.shocks++;R.lastShock=this.time;St.shocks++;
 if(R.isch<this.rhythmLimits(patient).shock){
  St.restored++;
  const out=RH.recovery.base+RH.recovery.perMin*R.isch;
  patient.rhythm=null;
  const h=this.heartOf?this.heartOf(patient):null;patient.bpm=h?h.rest+40:110;
  const I=this.injuryOf?this.injuryOf(patient):null;
  if(I)I.out={until:this.time+out,why:'unconscious: after his heart was restarted',hard:.8,from:this.time};
  this.log?.('MEDICAL',who+' shocked '+name+' and his heart came back after '+R.isch.toFixed(1)+' minutes without flow.');
 }else this.log?.('MEDICAL',who+' shocked '+name+': no rhythm came back.');
};
})();
