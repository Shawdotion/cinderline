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
/* (8 Dec 2026) by the name his dice were dealt under (6.3.3's nameKey, as his heart's rate, his body and his talent are), not
   the name he is called by: with the roll of names on (7.21) the two differ, and thresholds drawn on the called name gave
   the same man another heart under the roll (in roll-721's battle not one man of 54 kept his) */
function nameOf(sim     ,u     ){const p=sim.ensurePerson?sim.ensurePerson(u):null;return(p&&(p.nameKey??p.name))||String(u.id);}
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
/* The way a current takes through him from where it enters to where he touches the earth (ohm at high voltage for a man
   of 1.75 m and 80 kg, before his own body's scale), its heart-current factor and whether his heart is in it at all. One
   path for a stroke and for the mains (Live wires 7.305: taken out of strokeLoad, the same arithmetic). */
function bodyPath(c     ,reg        ){
 const G=CU.seg,legs=c.lying?G.leg*.5:c.feet===2?G.leg*.5:G.leg;
 const to=c.lying?(reg==='brain'?G.head+G.neck+G.trunk*.5:reg==='arms'?G.arm+G.trunk*.25:reg==='legs'?G.leg*.5:G.trunk*.25)
  :(reg==='brain'?G.head+G.neck+G.trunk+legs:reg==='chest'?G.trunk*.5+legs:reg==='abdomen'?G.trunk*.25+legs:reg==='arms'?G.arm+G.trunk+legs:G.leg+(c.feet===2?G.leg:0));
 const F=reg==='legs'&&c.feet===2&&!c.lying?CU.F.legs:reg==='legs'?.1:CU.F[reg]||1;
 return{to,F,heart:reg==='legs'&&c.feet<2&&!c.lying?0:1,path:reg+' to '+(c.lying?'the ground under him':c.knee?'a knee and a foot':c.feet===2?'both feet':'one foot')};
}
P.strokeLoad=function(u     ,hit     ,t        ){
 const k=this.currentThresholds(u),c=contacts(u),K=k.R,sw=clamp(u.sweat||0,0,1);
 if(u.hallKit&&u.hallKit.on)return harnessLoad(this,u,hit,c,k,sw);
 if(!c.feet&&!c.lying&&!c.knee)return{R:Infinity,head:0,heart:0,muscle:0,F:0,path:'off the ground',floating:true};
 const reg=hit.region||'chest',B=bodyPath(c,reg);
 /* (The hall floor) and the ground he stands on, to the stroke's return (stroke.ts earthAt: the Lab's grid, or soil) */
 const earth=(c.lying?CU.lying:CU.boot/Math.max(1,c.feet))+(this.earthAt?this.earthAt(u.x,u.y).R:0);
 const R=CU.root+B.to*K+earth;
 return{R,head:reg==='brain'?1:0,heart:B.heart,muscle:1,F:B.F,path:reg+' to '+(c.lying?'the ground under him':c.feet===2?'both feet':'one foot'),skin:true};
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

/* ---- the mains (The grid 7.303) ---------------------------------------------------------------------------------------
   A line on the ground (power-grid.ts) drives 50 Hz through a man for as long as he touches the ground across its field:
   not a pulse but a current that flows. What it does is the same man's (his thresholds above, by his name):
   - his legs: above the let-go current (IEC 60479-1 curve b, 10 mA, his own by the same spread) the long muscles of the
     path lock, and a man standing goes down. Lying, his chest is in the path that his feet were.
   - his heart: a current big enough holds it still (stunI, as a stroke's does); under that, it fibrillates when the
     current through it (the path's heart-current factor) passes his own threshold for the time it has flowed. That
     threshold is Dalziel's I = k / sqrt(t) (IEEE 80, t from 0.03 to 3 s, k 0.157 A s^0.5 at 70 kg and in proportion to
     his mass), with his median at twice that line as his pulses' is at twice c1. IEC 60479-1 puts the long-time line
     lower (about 40 mA from 3 s for hand to feet); the battle keeps the one law for both. A current longer than a
     heartbeat always spans his vulnerable period.
   - his skin: amperes through a contact burn it (fire.ts's burn). */
CU.mains={k:.157,kg:70,t:[.03,3],letGo:.01,burnA:1,gap:.5};
/* (Live wires 7.305) A man touching a live conductor: a wire hanging from its pole, the cut end of a bundle. The current
   runs from where he touches it through his body to where he touches the earth, and back to the source through the
   earth: I = V / (Zbody(V) + Rearth). Two things set it besides the voltage.
   - His body's impedance falls as the voltage across it rises: at a few tens of volts the skin carries most of it, and
     above about 700 V the skin has broken down and the body's inside is all that is left (IEC 60479-1 Table 1, hand to
     hand, dry, large contact, 50th percentile: 3,250 ohm at 25 V, 1,725 at 100, 1,225 at 225, 950 at 400, 775 from 700
     on). CU.seg is that inside, so a lower voltage multiplies it by z(V) = ZT(V) / 775, read between the table's rows
     on a log scale; at and over CU.touch.skin the root of an arc at his skin is in the path instead (CU.root).
   - His boots insulate until the voltage across them flashes over the welt, from the wet ground up its edge to the
     leather (EST: about 10 kV for a dry boot, 1 kV for a wet one, between them on a log scale by how wet; a boot rated
     for electrical hazards is tested to 18 kV, and an issue boot is not one). Under that a sole is its own resistance
     (CU.harness: 1 Mohm dry to 5 kohm soaked), over it the welt's arc (CU.boot). Under each boot, knee or body the
     earth itself, rho / 4b (IEEE 80).
   The rest is the same man's: his path's heart-current factor, his let-go current, his heart's line (mainsDose). */
CU.touch={hold:[1e4,1e3],skin:700,foot:.08,knee:.05,body:.15,
 z:[[25,4.19],[50,3.23],[75,2.58],[100,2.23],[150,1.81],[225,1.58],[400,1.23],[500,1.1],[700,1]]};
function bodyZ(V        ){
 const Z=CU.touch.z;if(V<=Z[0][0])return Z[0][1];if(V>=Z[Z.length-1][0])return 1;
 for(let i=1;i<Z.length;i++)if(V<=Z[i][0]){const a=Z[i-1],b=Z[i],f=Math.log(V/a[0])/Math.log(b[0]/a[0]);return a[1]*Math.pow(b[1]/a[1],f);}
 return 1;
}
/* What a man touching a conductor at V volts (to the remote earth) with his `reg` takes: the current, his path, whether
   his boots held. Off the ground he closes no circuit. A wire against several of his parts at once (a hanging one down
   his front) feeds them all: their paths are in parallel to his feet, 1/Zb = sum 1/Zb_i, each takes the current its
   conductance draws, and the heart's share is theirs summed, F = sum F_i/Zb_i / sum 1/Zb_i. */
P.mainsTouch=function(u     ,reg     ,V        ){
 const c=contacts(u),regs          =Array.isArray(reg)?reg:[reg];
 if(!c.feet&&!c.lying&&!c.knee)return{I:0,F:0,V,R:Infinity,path:'off the ground',legs:false,lying:false,region:regs[0]};
 const k=this.currentThresholds(u),T=CU.touch,H=CU.harness,Bs=regs.map(r=>bodyPath(c,r));
 const ear=this.earthAt?this.earthAt(u.x,u.y):null,rho=ear&&ear.rho||100;
 const fo=this.footingAt?this.footingAt(u.x,u.y):{wet:.3},wet=clamp(Math.max(fo.wet||0,u.sweat||0),0,1);
 const sole=H.soleDry*Math.pow(H.soleWet/H.soleDry,wet),hold=T.hold[0]*Math.pow(T.hold[1]/T.hold[0],wet);
 const boots=c.lying?0:c.knee?1:Math.max(1,c.feet);
 /* the parallel paths' conductance and heart share; the part that takes the most is where he is burnt */
 let G=0,GF=0,main=0;
 for(let i=0;i<Bs.length;i++){const g=1/(Bs[i].to*k.R);G+=g;GF+=g*(Bs[i].heart?Bs[i].F:0);if(Bs[i].to<Bs[main].to)main=i;}
 const inside=1/G,Fp=GF/G;
 let flashed=false,Zb=inside,Re=0,I=0,Vb=V;
 for(let it=0;it<12;it++){
  Zb=Vb>=T.skin?inside+CU.root:inside*bodyZ(Vb);
  /* his contacts with the earth, in parallel: a boot each, a knee, or his whole length lying */
  const boot=(flashed?CU.boot:sole)+rho/(4*T.foot);
  Re=c.lying?CU.lying+rho/(4*T.body):c.knee?1/(1/boot+1/(CU.lying+rho/(4*T.knee))):boot/boots;
  I=V/(Zb+Re);
  const vb=I*Zb;
  /* the boots: the voltage across his contacts with the earth, the share of it across a sole */
  if(!flashed&&boots&&I*Re/boot*sole>=hold){flashed=true;continue;}
  if(Math.abs(vb-Vb)<.5){Vb=vb;break;}
  Vb=vb;
 }
 return{I,F:Fp,V,Vb,R:Zb+Re,path:regs.length>1?regs.join(' and ')+' to '+Bs[0].path.split(' to ')[1]:Bs[0].path,legs:!c.lying,lying:!!c.lying,region:regs[main],regions:regs,flashed,on:true};
};
/* (Long way down 7.358) What a man across two conductors V volts apart takes (two phases of a line, a man in the air
   against both: nothing of him need touch the earth). The current goes in at one part and out at the other, through
   each part's own way to his middle (the segments of IEC 60479-1, as bodyPath's are to his feet), with a root at each
   contact once the voltage has broken his skin down. Its share through the heart is the larger of the two parts' own,
   a leg's only if both are legs. */
P.mainsAcross=function(u     ,regA        ,regB        ,V        ){
 const G=CU.seg,T=CU.touch,k=this.currentThresholds(u);
 const mid=(r        )=>r==='brain'?G.head+G.neck+G.trunk*.25:r==='arms'?G.arm+G.trunk*.25:r==='legs'?G.leg+G.trunk*.5:G.trunk*.25;
 const inside=(mid(regA)+mid(regB))*k.R;
 let Zb=inside,I=0,Vb=V;
 for(let it=0;it<12;it++){Zb=Vb>=T.skin?inside+2*CU.root:inside*bodyZ(Vb);I=V/Zb;if(Math.abs(I*Zb-Vb)<.5)break;Vb=I*Zb;}
 const F=regA==='legs'&&regB==='legs'?CU.F.legs:Math.max(regA==='legs'?.1:CU.F[regA]||1,regB==='legs'?.1:CU.F[regB]||1);
 return{I,F,V,Vb,R:Zb,path:regA+' to '+regB+', across two conductors',legs:false,lying:false,region:mid(regA)<mid(regB)?regA:regB,regions:[regA,regB],flashed:false,on:true};
};
P.mainsDose=function(u     ,L     ,dt        ){
 if(!u||u.dead||CU.on!==true)return;
 const t=this.time,M=CU.mains,I=L&&L.I||0;
 if(!(I>=1e-4)){if(u._mains)u._mains=null;return;}
 const k=this.currentThresholds(u),own=k.vf/(CU.vf.c1*CU.vf.median),Ih=I*(L.F||0);
 const was=u._mains,m=u._mains=was&&t-was.last<=M.gap?was:{since:t,last:t,peak:0,I:0,path:''};
 m.last=t;m.I=I;m.peak=Math.max(m.peak,I);m.path=L.path||'';
 const T=t-m.since+dt,b=this.bodyOf?this.bodyOf(u):null,kg=b&&b.mass||80;
 const Ivf=M.k*(kg/M.kg)/Math.sqrt(clamp(T,M.t[0],M.t[1]))*CU.vf.median*own;
 const D=this.power?(this.power.downStats||(this.power.downStats={shocked:0,locked:0,fibrillated:0,stilled:0,burnt:0})):{};
 if(!was)D.shocked++;
 if(L.legs&&I>=M.letGo*own&&!u.incapacitated){
  if(!(u._lockUntil>t))D.locked++;
  u._lockUntil=Math.max(u._lockUntil||0,t+.6);u.downUntil=Math.max(u.downUntil||0,t+.6);
  u.posture='prone';u.path=[];u.intent='Down: his legs locked by the current of a line on the ground';
 }
 if(k.stunI==null)k.stunI=CU.stun.I;
 if(!u.rhythm&&Ih>=k.stunI&&T>=CU.stun.min&&this.rhythmStun){this.rhythmStun(u,t,'the current of a line on the ground through his heart',T);D.stilled++;}
 else if(!u.rhythm&&Ih>=Ivf&&this.rhythmFibrillate&&(this.rhythmVulnerableDuring?this.rhythmVulnerableDuring(u,m.since,T):true)){
  this.rhythmFibrillate(u,t,'the current of a line on the ground through his heart');D.fibrillated++;
 }
 if(I>=M.burnA&&this.addBurn){const sev=Math.min(.5,I*I*dt*.02);if(sev>.002){this.addBurn(u,L.region||'legs',sev,null);D.burnt++;}}
 u.suppression=clamp((u.suppression||0)+Math.min(1,I*20)*dt,0,1);
};
if(S.soldierShape)S.soldierShape.fields.push('_mains');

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
