/* GENERATED from src/current.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The hall 7.192 — the current: what a stroke's pulse does to the man it strikes.

   THE PATH. A pulse enters where the stroke struck and leaves through whatever of him touches the earth: his boots (an
   issue boot's rubber flashes over along its welt at these voltages), a knee, the trunk of a man lying down. Inside him
   it crosses his parts in turn, each a resistance at high voltage (IEC 60479-1: hand to hand 575, 775 and 1,050 ohm at
   the 5th, 50th and 95th percentile above 1 kV), scaled by his own body (the battle's ANSUR man: a long thin part has
   more resistance than a short thick one, R as length squared over mass). A man in the flight of a running stride
   touches nothing: the pulse only charges him (his body's own capacitance, about 150 pF) and leaves him.

   THE HARNESS (the Lab's training armour, u.hallKit). The suit, the plates, the gloves and the helmet's steel-mesh face
   are one conducting skin, the collector, insulated from the earth at the boots. Its only way to earth is through his
   head: the collector feeds pads at his temples, the current crosses his head to a band at his neck (the collar), and a
   braided lead down his back takes it to plates in his heels. Head-only stunning, as the abattoir's regulations allow it
   (EU 1099/2009), turned on men: a stroke anywhere on the skin is a dose through his head, and his heart is not in the
   path. Unless it is: from his neck the current has two ways to earth, the collar and his body down to his feet through
   the soles' insulation, and it divides between them by their resistances. A collar that does not touch his neck flashes
   over only if the voltage across its gap breaks the air (3 MV/m); a sweat-soaked sole insulates a thousand times worse
   than a dry one. A collector touching earthed steel (a man leaning on bonded cover) sends the stroke round him.

   WHAT IT DOES (each from its own threshold, the man's own where people differ):
   - his head: a seizure when the charge through it, summed over a couple of seconds (ECT and stunning both use trains),
     passes his own seizure threshold (electroconvulsive therapy, bilateral, initial: 59 +- 49 mC; a median of 45 mC and
     a wide spread in the log, about forty-fold between people). Out for the seizure, then confused (injuries.ts). Under
     it: phosphenes (flashes in his eyes), a jolt, and he fights on.
   - his muscles: a pulse of more than about 20 uC along the long muscles locks them (a TASER 7 pulse is 63 uC between
     probes): he goes down and cannot act while the pulses come.
   - his heart: fibrillation, if a pulse reaches his heart during the vulnerable part of HIS OWN beat (rhythm.ts keeps the
     phase) with more charge than his heart takes. One pulse of 0.1 ms needs about 0.66 mC hand to feet (IEC TS 60479-2,
     c1); in a train it is about a tenth of that, 49 to 70 uC. A man's own threshold sits at twice c1 at the median, thin
     men lower (a thin chest puts more current through the heart), and the path's heart-current factor (IEC: chest to
     hand 1.3, hand to feet 1, foot to foot 0.04) multiplies the charge.
   - his skin: an arc's root on bare skin burns (fire.ts's burn).
   No outcome here is a die: the man's thresholds are his own (seeded by his name, as the battle seeds his talent and his
   heart: a real person's variation), and which pulse meets his vulnerable period is his heartbeat's phase against the
   pulse's time. */
(function(){
const {Simulation:S,clamp}=CinderSim,P=S.prototype,DM=CinderDMath;
const CU     ={
 on:true,
 seg:{arm:300,trunk:60,leg:300,neck:40,head:150},        // ohm, a man of 1.75 m and 80 kg (EST from IEC 60479-1's partial
                                                          // impedances: hand to feet about 650 ohm at high voltage)
 root:40,                                                 // ohm at an arc's root on skin, broken down (EST)
 boot:150,                                                // ohm, an issue boot's welt flashed over (EST)
 lying:100,                                               // ohm, a man lying on the earth through his clothes (EST)
 F:{brain:1,chest:1.3,abdomen:.7,arms:.9,legs:.04},       // heart-current factor by entry, to the earth (IEC 60479-1)
 vf:{c1:66e-6,median:2,spread:.4},                        // C a pulse; his own threshold = c1 x median x e^(spread z)
 seize:{median:45e-3,spread:.7,act:.15,window:2},         // C; A a pulse must carry to count; s the head's sum is kept
 nmi:20e-6,                                               // C a pulse through the long muscles that locks them
 /* (Lightning strikes) a current big enough and long enough through the heart does not set it fibrillating: it depolarises all of it
    at once and holds it still (asystole), as a defibrillator's shock does; it starts again by itself, mostly (rhythm.ts).
    Several amperes on the path, for longer than a few milliseconds (IEC 60479-1's high-current regime; EST median 4 A). */
 stun:{I:4,spread:.4,min:.005},
 /* (Lightning strikes) and through the head, enough charge stops the breathing centre in the brainstem: lightning's respiratory
    arrest, his heart beating and his chest still (EST: some ten times a seizure's charge, median 0.3 C) */
 breath:{median:.3,spread:.6},
 body:150e-12,                                            // F, a man's own capacitance to the earth (EST 100-200 pF)
 harness:{lie:60,pads:40,collar:30,lead:.5,heel:2,soleDry:1e6,soleWet:5e3,bd:3e6,shellGap:.008,collars:[.36,.39,.42],touch:.03,
  floor:{hall:.5,soil:40}},
 sweat:{rise:1/240,fall:1/900,work:18}                    // a share an s while his heart's work beats pass `work`; dries
};
S.currentModel=CU;
if(S.soldierShape)S.soldierShape.fields.push('hallKit','sweat','_seizeQ','_seizeAt','strokeBy','strokeHits','_lockUntil','_armLockUntil');

/* His own numbers, seeded by his name: a real person's variation, not the battle's dice. */
const fnv=(s        )=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;};
const unit=(h        )=>((h>>>0)%1000003)/1000003;
/* a standard normal from two hashed uniforms (Box-Muller), so a threshold has the log-normal spread the data show */
const gauss=(h        )=>{const a=Math.max(1e-6,unit(h)),b=unit(Math.imul(h,2654435761)^0x9e3779b9);return Math.sqrt(-2*Math.log(a))*Math.cos(2*Math.PI*b);};
function nameOf(sim     ,u     ){const p=sim.ensurePerson?sim.ensurePerson(u):null;return(p&&p.name)||String(u.id);}
function bodyK(sim     ,u     ){
 const b=sim.bodyOf?sim.bodyOf(u):null,L=b&&b.stature||1.75,m=b&&b.mass||80;
 return{R:(L/1.75)*(L/1.75)/(m/80),chest:clamp((m/80)/(L/1.75),.6,1.5),neck:.38*Math.sqrt(clamp((m/(L*L))/24,.6,1.8))};
}
P.currentThresholds=function(u     ){
 const k=u._curK||(u._curK={});if(k.vf)return k;
 const h=fnv(nameOf(this,u)+'|current'),b=bodyK(this,u);
 k.vf=CU.vf.c1*CU.vf.median*Math.exp(CU.vf.spread*gauss(h))*b.chest;
 k.seize=CU.seize.median*Math.exp(CU.seize.spread*gauss(fnv(h+'seize')));
 k.neck=b.neck;k.R=b.R;
 k.stunI=CU.stun.I*Math.exp(CU.stun.spread*gauss(fnv(h+'stun')));
 k.breath=CU.breath.median*Math.exp(CU.breath.spread*gauss(fnv(h+'breath')));
 return k;
};
if(S.soldierShape)S.soldierShape.fields.push('_curK');

/* ---- where he touches the earth ------------------------------------------------------------------------------------ */
/* His feet from his own stride (locomotion.ts u._stride, the share of this step; step-voice.ts's duty factors: a foot is
   down .62 of a walking stride and .38 of a running one): two feet when he stands, two in a walk's double support, one
   in the rest of a walk and in a run's stance, none in a run's flight. */
function contacts(u     ){
 if(u.mounted||u.inAir||u.thrown||u.carriedBy!=null||u.lifted)return{feet:0,lying:false,knee:false};
 if(u.posture==='prone'||u.dead||u.incapacitated)return{feet:0,lying:true,knee:false};
 const moving=u.path&&u.path.length>0,ph=u._stride||0,run=(u._strideHz||0)>2.6;
 let feet=2;
 if(moving){const D=run?.38:.62;if(run)feet=ph<2*D?1:0;else feet=ph<2*D-1?2:1;}
 return{feet,lying:false,knee:u.posture==='crouch'};
}
P.groundContacts=function(u     ){return contacts(u);};

/* ---- the load a man puts in the circuit ----------------------------------------------------------------------------- */
/* What the pulse meets in him: R (his whole path to earth, for the stroke's current), and the shares of that current
   through his head, his heart (with the path's heart-current factor) and his long muscles. */
P.strokeLoad=function(u     ,hit     ,t        ){
 const k=this.currentThresholds(u),c=contacts(u),G=CU.seg,K=k.R,sw=clamp(u.sweat||0,0,1);
 if(u.hallKit&&u.hallKit.on)return harnessLoad(this,u,hit,c,k,sw);
 if(!c.feet&&!c.lying&&!c.knee)return{R:Infinity,head:0,heart:0,muscle:0,F:0,path:'off the ground',floating:true};
 const reg=hit.region||'chest';
 const legs=c.lying?G.leg*.5:c.feet===2?G.leg*.5:G.leg;
 const to=c.lying?(reg==='brain'?G.head+G.neck+G.trunk*.5:reg==='arms'?G.arm+G.trunk*.25:reg==='legs'?G.leg*.5:G.trunk*.25)
  :(reg==='brain'?G.head+G.neck+G.trunk+legs:reg==='chest'?G.trunk*.5+legs:reg==='abdomen'?G.trunk*.25+legs:reg==='arms'?G.arm+G.trunk+legs:G.leg+(c.feet===2?G.leg:0));
 /* (The hall floor) and the ground he stands on, to the stroke's return (stroke.ts earthAt: the Lab's grid, or soil) */
 const earth=(c.lying?CU.lying:CU.boot/Math.max(1,c.feet))+(this.earthAt?this.earthAt(u.x,u.y).R:0);
 const R=CU.root+to*K+earth;
 const F=reg==='legs'&&c.feet===2&&!c.lying?CU.F.legs:reg==='legs'?.1:CU.F[reg]||1;
 return{R,head:reg==='brain'?1:0,heart:reg==='legs'&&c.feet<2&&!c.lying?0:1,muscle:1,F,path:reg+' to '+(c.lying?'the ground under him':c.feet===2?'both feet':'one foot'),skin:true};
};
/* (The hall floor) whether his suit is against steel: any conducting thing within CU.harness.touch of one of his body's
   boxes (the suit is the collector all over, so touching anywhere is the collector touching). Was a flag nothing set. */
function touchingMetal(sim     ,u     ){
 if(!sim.collisionCandidates||!sim.bodyVolumes)return null;
 const M     =(globalThis       ).CinderMaterials,list=sim.collisionCandidates({x:u.x-.9,y:u.y-.9},{x:u.x+.9,y:u.y+.9});
 let boxes     =null;
 for(const o of list){
  const r=M&&M.of?M.of(o):null;if(!(r&&r.elec&&r.elec[2]>=1e6)||o.vehicle)continue;
  const bx=sim.worldBox?sim.worldBox(o):o;
  boxes=boxes||sim.bodyVolumes(u);
  for(const b of boxes)if(boxGap(b,bx)<=CU.harness.touch)return o;
 }
 return null;
}
/* the gap between two of the battle's boxes (centre x,y, bottom z, turned by yaw), by the corners of the first against the
   second: near enough for a few centimetres */
function boxGap(a     ,b     ){
 const c=b.yc==null?1:b.yc,s=b.ys||0,ac=a.yc==null?1:a.yc,as=a.ys||0;let best=Infinity;
 for(const i of [-1,0,1])for(const j of [-1,0,1])for(const kz of [0,.5,1]){
  const px=a.x+ac*i*a.w/2-as*j*a.d/2,py=a.y+as*i*a.w/2+ac*j*a.d/2,pz=a.z+kz*a.h;
  const dx=px-b.x,dy=py-b.y,lx=dx*c+dy*s,ly=-dx*s+dy*c,lz=pz-(b.z+b.h/2);
  const ex=Math.max(0,Math.abs(lx)-b.w/2),ey=Math.max(0,Math.abs(ly)-b.d/2),ez=Math.max(0,Math.abs(lz)-b.h/2);
  const g=Math.sqrt(ex*ex+ey*ey+ez*ez);if(g<best)best=g;
 }
 return best;
}
function harnessLoad(sim     ,u     ,hit     ,c     ,k     ,sw        ){
 const H=CU.harness,G=CU.seg,K=k.R,kit=u.hallKit;
 /* (The hall floor) his heel plates on the floor he stands on: the Lab's grid, or soil (stroke.ts earthAt); a test bed's
    kit may still name its floor */
 const floor=sim.earthAt&&kit.floor==null?sim.earthAt(u.x,u.y).R:kit.floor==='hall'?H.floor.hall:H.floor.soil;
 /* Leaning on steel: the collector goes to earth through it, round him (the steel's bond and the floor under it). */
 const st=touchingMetal(sim,u);
 if(st)return{R:H.heel+(S.strokeModel?S.strokeModel.earth.metal:2)+(sim.earthAt?sim.earthAt(st.x,st.y).R:floor),head:0,heart:0,muscle:0,F:0,path:'round him into the steel he leant on',shunt:true};
 const Rhead=H.pads+G.head*K;
 const legs=c.feet===2?G.leg*.5:G.leg;
 const sole=H.soleDry*Math.pow(H.soleWet/H.soleDry,sw);            // sweat in his socks: 1 Mohm dry to 5 kohm soaked
 const Rbody=(G.neck+G.trunk+legs)*K+sole/Math.max(1,c.feet||1)+floor;
 /* The collar: on his neck, or a gap the voltage across it has to break. */
 const neck=k.neck,size=H.collars.find((s        )=>s>=neck)||H.collars[H.collars.length-1],gap=Math.max(0,(size-neck)/(2*Math.PI));
 const Rcol=H.collar+H.lead+H.heel+floor;
 const Vavail=hit.V||30e3,Rch=hit.Rch||1e3;
 let collar=gap<.0005;
 if(!collar){const Iopen=Vavail/(Rch+Rhead+Rbody),Vneck=Iopen*Rbody;collar=Vneck>=gap*H.bd;}
 const Rdown=collar?1/(1/Rcol+1/Rbody):Rbody;
 /* The skin itself flashes over to the floor at the boots when the voltage on it is more than the gap breaks. */
 const Icoll=Vavail/(Rch+Rhead+Rdown),Vcoll=Icoll*(Rhead+Rdown);
 if(Vcoll>=H.shellGap*H.bd&&Rdown>2*Rhead)return{R:20+floor,head:0,heart:0,muscle:0,F:0,path:'over his suit to the floor at his boots',shunt:true,collar,gap};
 const heart=collar?Rcol/(Rcol+Rbody):1;
 /* Lying down, the suit itself lies on the earth: the collector has a way to earth that is not his head, and the
    stroke divides between the two by their resistances. */
 if(c.lying){
  const Rh=Rhead+Rdown,Rl=H.lie+floor,share=Rl/(Rl+Rh);
  return{R:1/(1/Rl+1/Rh),head:share,heart:heart*share,muscle:heart*share,F:1,path:'his head, and over his suit into the floor he lies on',harness:true,collar,gap};
 }
 return{R:Rhead+Rdown,head:1,heart,muscle:heart,F:1,path:collar?'his head to the collar':'his head and down his body to his feet',harness:true,collar,gap};
}

/* ---- what the pulse does ------------------------------------------------------------------------------------------- */
P.strokeDose=function(u     ,L     ,rec     ){
 if(!u||u.dead||CU.on!==true)return;
 const t=rec.t,k=this.currentThresholds(u);
 u.strokeBy=rec.owner;u.strokeHits=(u.strokeHits||0)+1;
 if(L.floating){rec.q=Math.min(rec.q,CU.body*rec.V);rec.what='charged him only: off the ground';return;}
 const qh=rec.q*L.head,qm=rec.q*L.muscle,qc=rec.q*L.heart*L.F;
 rec.qHead=qh;rec.qHeart=qc;rec.path=L.path;
 const notes          =[];
 /* his head: a train's charge summed over the window, counted only from pulses that carry enough current */
 if(qh>0){
  const ih=rec.I*L.head;
  const was=u._seizeQ||0,dt=Math.max(0,t-(u._seizeAt??t));
  u._seizeQ=was*DM.exp(-dt/CU.seize.window)+(ih>=CU.seize.act?qh:0);u._seizeAt=t;
  u.dazzleUntil=Math.max(u.dazzleUntil||0,t+1.2);                   // phosphenes: the current through his eyes and cortex
  const I=u.injury;
  if(u._seizeQ>=k.seize&&!(I&&I.out&&I.out.until>t)){
   const over=u._seizeQ/k.seize;
   const secs=clamp(32*(1+.5*Math.log(over)),20,95);                 // tonic 10-20 s and clonic 15-45 s (EFSA, pigs)
   if(this.knockOut)this.knockOut(u,secs,'unconscious: a seizure (the stroke through his head)',.55);
   notes.push('seizure');this.strokeStats().seized=(this.strokeStats().seized||0)+1;
  }else notes.push('jolt');
 }
 /* his muscles; (Probes) a path in one arm locks that arm only: his hands cannot hold a weapon, and he stands */
 if(qm>=CU.nmi&&!u.dead&&L.lock==='arm'){
  u._armLockUntil=Math.max(u._armLockUntil||0,t+1.4);u.cooldown=Math.max(u.cooldown||0,1.4);u.aimReady=0;
  if(!u.incapacitated)u.intent='His arm locked by the current';
  notes.push('arm locked');
 }else if(qm>=CU.nmi&&!u.dead){
  u._lockUntil=Math.max(u._lockUntil||0,t+1.4);u.downUntil=Math.max(u.downUntil||0,t+1.4);
  if(!u.incapacitated){u.posture='prone';u.path=[];u.intent='Down: his muscles locked by the '+(rec.kind==='taser'?'TASER':'stroke');}
  notes.push('locked');
 }
 /* his heart: (Lightning strikes) held still by a current big and long enough (asystole); else set fibrillating by a pulse in his own
    window, or by a long current that spans one (rec.dur: its whole length, rhythm.ts rhythmVulnerableDuring) */
 const T=rec.dur>0?rec.dur:(rec.tau||0),Ih=(rec.I||0)*L.heart*L.F;
 if(k.stunI==null)k.stunI=CU.stun.I;
 if(qc>0&&Ih>=k.stunI&&T>=CU.stun.min&&this.rhythmStun){
  this.rhythmStun(u,t,rec.lightning?'lightning\'s current through his heart':'a current through his heart',T);
  notes.push('heart held still');
 }else if(qc>0&&qc>=k.vf&&(rec.dur>0&&this.rhythmVulnerableDuring?this.rhythmVulnerableDuring(u,t,rec.dur):this.rhythmVulnerable&&this.rhythmVulnerable(u,t))){
  if(this.rhythmFibrillate)this.rhythmFibrillate(u,t,rec.lightning?'lightning\'s current through his heart':'a stroke through his heart');
  notes.push('fibrillation');
 }
 /* his breathing: the brainstem */
 if(qh>0&&k.breath!=null&&qh>=k.breath&&this.rhythmApnoea){this.rhythmApnoea(u,t,rec.lightning?'lightning\'s current through his head':'the current through his head');notes.push('breathing stopped');}
 /* his skin: an arc's root on bare skin */
 if(L.skin&&rec.Eload>0&&this.addBurn){const sev=Math.min(.6,rec.Eload*.3/900);if(sev>.002)this.addBurn(u,rec.region||'chest',sev,rec.owner);}
 u.suppression=clamp((u.suppression||0)+.35,0,1);
 rec.what=notes.join(', ');
};

/* ---- sweat ------------------------------------------------------------------------------------------------------------ */
/* The battle had no sweat. Wet skin and socks are what a current cares about, so a man's sweat rises while his heart
   beats for work (heart.ts bpmWork, the share of his pulse the effort is driving) and dries slowly. */
if(globalThis.CinderEngine)globalThis.CinderEngine.system({
 name:'body.sweat',
 reads:['units.bpmWork'],writes:['units.sweat'],
 phase:'end',every:1,
 when:(sim     )=>CU.on===true&&!!sim.units.some((u     )=>u.hallKit||u.strokeBank!=null),
 run(sim     ,dt     ){
  const W0=CU.sweat;
  for(const u of sim.units){
   if(u.dead||u.vehicle||u.civilian&&!u.hallKit)continue;
   const w=Math.max(0,(u.bpmWork||0)-W0.work)/40;
   u.sweat=clamp((u.sweat||0)+(w*W0.rise-(w>0?0:W0.fall))*dt,0,1);
  }
 }
});
})();
