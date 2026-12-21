/* GENERATED from src/injuries.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Injuries 5.0 — bones and joints, a head that has been hit, and a man who is down but not out.

   The wound model counted damage by region: so much in the legs, so much in the chest. It had no bones in
   it, so nothing could be broken; it had one test for being conscious (enough blood, not too much shock),
   so nobody was ever knocked out and came round; and a man was either fighting or a casualty lying where
   he fell until somebody carried him — a man with a broken leg who could still fire his rifle did not, and
   a conscious man with a hole in his arm lay in the open for the rest of the battle waiting for a hand
   that his own other hand could have given him. This file is the rest of the body.

   BONES. A wound has a place in the limb or the trunk (the thigh, the knee, the shin, the ankle; the upper
   arm, the elbow, the forearm, the wrist; the ribs, the pelvis, the spine; the skull), and the track either
   meets bone there or it does not — rarely in the thigh, where the femur is a small part of the cross
   section, usually at a joint, which is mostly bone. Whether a bone that is met breaks is the energy left
   in the tissue: a rifle round breaks any long bone it meets, a pistol round or a small fragment often
   does not, a joint breaks more easily than a shaft. Blunt injury — a man thrown into a wall or the ground
   by a burst, a fall, a blow — breaks bones too, by the speed of the impact. And what a break does is what
   the bone is for:

     A LEG       he cannot stand on it. He goes down, and he stays down: he fights from the ground if his
                 hands and his head will let him, and moves by crawling, the good leg and his elbows doing
                 the work. Both legs, or the pelvis, and he drags himself on his arms. A femur or a pelvis
                 bleeds inside — a litre and more into the thigh or the pelvis, that no tourniquet reaches —
                 until a splint or a binder holds the ends still.
     AN ARM      he cannot hold a rifle to fire it. One arm: the rifle badly, braced on the ground, or his
                 pistol in his good hand. Both, and he cannot fire at all, nor put a tourniquet on himself.
     THE RIBS    pain with every breath; three or more and the chest wall moves the wrong way.
     THE SPINE   below the break, nothing. He is not lifted onto a man's shoulders.
     THE SKULL   is the head injury below.

   THE HEAD, AND BEING OUT. A blow to the head — a round stopped by the helmet, a burst close enough that
   the wave goes through him, being put into the ground by it, a rifle butt, a fall — knocks a man out
   for seconds or minutes, by how hard it was; a wound into the head for much longer, or for good. He
   COMES ROUND on his own, and coming round is not being well: for a minute or more he is confused —
   he lies still, does not know where the shooting is, does not fire — and then he gets up, if his legs
   will have him, and goes back to his section; or crawls, or lies there and calls for somebody. Blood loss
   puts a man out too, and he comes round if the bleeding is stopped and enough of it is put back. A man
   who is out and on his back can choke on his own tongue, slowly: put on his side — the recovery position
   — he will not.

   THE CHEST. A round through the chest wall lets air into the chest: a sucking wound, which a chest seal
   closes. Sometimes the lung goes on leaking into a chest that cannot let it out, the pressure builds
   and pushes on the heart, and over some minutes it kills him — unless a medic puts a needle into it.

   CARE, IN ORDER. What a medic does first is what kills soonest, and it is a mnemonic for a reason:
   MASSIVE BLEEDING (the tourniquet, the packing: medical.js), AIRWAY (on his side, a tube in his nose),
   RESPIRATION (the chest seal, the needle), CIRCULATION (the splint and the binder that stop the bleeding
   inside, fluids at the aid post), and then the pain. A man treats himself if he can: a conscious casualty
   with a hand that works puts his own tourniquet on, wherever he is lying, and drags himself towards
   cover or back towards the collection point.

   What it carries into the campaign: a broken bone takes weeks to mend whatever else is wrong with him, a
   destroyed joint or a broken back can end a man's soldiering, and a head that was hit hard is not a
   head that is right next week.

   Everything here is a gameplay model of injury built to order things correctly against each other — which
   wounds break bones, how long men are out, what the care is for. The figures are plausible values, not
   clinical data, and nothing here predicts a real injury. */
(function(root){
'use strict';
const Sim=root.CinderSim;if(!Sim)return;
const {Simulation:S,dist,clamp}=Sim,P=S.prototype;
const base={addWound:P.addWound,evaluate:P.evaluateVitals,conscious:P.conscious,move:P.movementFactor,
 think:P.thinkUnit,step:P.step,setup:P.setup,careTier:P.careTier,applyCare:P.applyCare,findCasualty:P.findCasualty,
 care:P.casualtyCare,cont:P.continueTreatment,carry:P.carryMethod,beginDrag:P.beginDrag,shoot:P.shoot,spec:P.weaponSpec,
 blastBody:P.applyBlastBody,heart:P.heartTarget,severity:P.campaignSeverity,outcome:P.campaignOutcome,
 triage:P.triageOf,returnToDuty:P.returnToDuty,incap:P.incapacitate,worst:P.worstWound};
const MED=S.medicalModel||{care:{},evac:{},bleed:{}};
/* Speed 7.3: the minds' switch (people.js says what it covers). */
const SM=S.speedMinds=S.speedMinds||{on:true};

const INJ     ={
 /* Where in a region a wound is (by the share of its surface), what bone is there, and the chance a track
    through that part meets it. Joints are mostly bone; a thigh mostly is not. */
 sites:{
  legs:[{site:'thigh',share:.42,bone:'femur',meet:.3},{site:'knee',share:.1,bone:'knee',meet:.8,joint:true},
   {site:'shin',share:.36,bone:'tibia',meet:.45},{site:'ankle',share:.12,bone:'ankle',meet:.75,joint:true}],
  arms:[{site:'upper arm',share:.4,bone:'humerus',meet:.3},{site:'elbow',share:.1,bone:'elbow',meet:.7,joint:true},
   {site:'forearm',share:.35,bone:'forearm',meet:.36},{site:'wrist',share:.15,bone:'wrist',meet:.5,joint:true}],
  chest:[{site:'chest wall',share:.92,bone:'ribs',meet:.42},{site:'back',share:.08,bone:'spine',meet:.85,spine:'thoracic'}],
  abdomen:[{site:'belly',share:.7,bone:null,meet:0},{site:'hip',share:.24,bone:'pelvis',meet:.6},{site:'back',share:.06,bone:'spine',meet:.85,spine:'lumbar'}],
  brain:[{site:'head',share:1,bone:'skull',meet:.85}]
 },
 /* Energy deposited (J) at which a bone that is met starts to break, and by which it always does. */
 breakJ:{shaft:[60,330],joint:[35,200],ribs:[25,160],pelvis:[90,450],skull:[60,300],spine:[70,320]},
 shattered:480,              // above this a long bone is in pieces, not two
 /* Blunt: the energy of the impact, and how it divides among what it lands on. */
 blunt:{limb:.55,ribs:.3,pelvis:.12,spine:.04},
 /* A mine or a burst at the feet takes the foot or the leg below the knee off. */
 amputation:{legs:1.05,arms:1.35},
 /* What each break costs a man: the pain of it, and the bleeding inside it (blood volume a second) that a
    splint or a binder roughly halves. */
 pain:{femur:.5,tibia:.38,knee:.45,ankle:.32,humerus:.36,elbow:.4,forearm:.26,wrist:.24,ribs:.12,pelvis:.7,spine:.55,skull:.3,amputation:.55},
 /* (7.9.2) The bleeding inside never ran before 7.9.2 (its clot time was not where the clotting looks), and as first
    set a closed femur alone put a man out in seven and a half minutes. Set now by what a closed fracture loses in the
    first hours, with the clot time below and the falling pressure: a femur about a quarter of the blood (1-1.5 litres),
    a shin about a sixth (half a litre to a litre), a pelvis about half (1.5-3 litres and more); shattered, two-fifths
    more. */
 internal:{femur:.0007,pelvis:.0015,tibia:.0004},
 internalClot:420,           // seconds for the bleeding inside to fall to 1/e as it tamponades
 /* Being out. Medians and spreads (a log-normal) of how long, in seconds, by what did it. */
 out:{
  helmet:{p:[.12,.55],median:16,spread:.9},
  blast:{p:[0,.75],median:28,spread:.85,from:110,to:420},     // kPa of overpressure
  blunt:{p:[.2,.85],median:55,spread:1},
  /* A wound to the head, by how much of it there was (the wound model's head figure): a graze or the face
     mostly does not put a man out, a broken skull does for a minute or three, into the brain for longer than
     the battle. */
  wound:[{to:.15,p:[0,.35],median:30,spread:.8},{to:.35,p:[.55,.85],median:100,spread:.9},{to:9,p:[1,1],median:1100,spread:.8}],
  faint:{p:.07,median:14,spread:.6}                            // the pain of a big break, on the instant
 },
 confusion:[25,140],         // seconds of confusion after coming round, scaled by how hard it was
 groggy:.35,                 // what is left after the confusion, for the rest of the battle
 /* Blood: out below this, and coming round above this once the bleeding is stopped. */
 bloodOut:(MED.bleed&&MED.bleed.unconscious)||.62,bloodWake:.68,
 /* The airway: a man who is out, on his back, unattended, for longer than this, has this chance a minute
    of choking. On his side he does not. */
 airway:{after:150,perMinute:.035,face:.25,side:.04},
 /* The chest: a sucking wound from a penetrating hit, and the chance it becomes tension; the minutes
    tension takes to kill an untreated man. */
 chest:{open:.6,tension:.24,minimumSeverity:.15,breathShock:.0035,tensionShock:.012,tensionKills:[240,540]},
 /* What a man needs to fight: a hand on the weapon, his wits, and enough blood and breath. */
 /* The thresholds the wound model always had for blood, shock, the chest and the head; the legs are no longer
    among them — a man who cannot stand is down, not out — and pain past bearing is. */
 fight:{blood:.64,shock:.92,chest:.7,brain:.35,pain:.95},
 /* Movement, as a share of an ordinary man lying down and crawling. */
 crawl:{oneLeg:.6,twoLegs:.36,armsOnly:.24,oneArm:.7,noArms:.45},
 walkWounded:.7,             // a casualty who can walk, walking himself back
 /* How far a wounded man fighting from the ground will go on his belly to stay with an order; beyond it he
    stays where he is and somebody comes back for him. */
 crawlOrder:14,coverSearch:9,
 /* The care, beyond the bleeding. Seconds; whether a man who is not a medic can do it; supplies. */
 care:{
  recovery:{label:'recovery position',seconds:7,anyone:true},
  npa:{label:'nasopharyngeal airway',seconds:9,medic:true},
  seal:{label:'chest seal',seconds:14,anyone:true,medicSeconds:9},
  needle:{label:'needle decompression',seconds:12,medic:true},
  splint:{label:'splint',seconds:65,anyone:true,medicSeconds:40,store:'splint'},
  traction:{label:'traction splint',seconds:55,medic:true,store:'splint'},
  binder:{label:'pelvic binder',seconds:35,medic:true},
  morphine:{label:'morphine',seconds:8,medic:true},
  selfSplint:{label:'splint, on himself',seconds:150,self:true,store:'splint'}
 },
 morphine:{relief:.6,lasts:1500,sleepy:.08},
 /* Weeks a break takes to mend (operations), and the chance it ends his soldiering. */
 mend:{femur:[12,16],tibia:[8,12],knee:[10,18],ankle:[7,12],humerus:[8,11],elbow:[9,16],forearm:[6,9],wrist:[6,10],
  ribs:[3,6],pelvis:[12,20],spine:[16,30],skull:[4,10],amputation:[20,30]},
 invalid:{knee:.22,elbow:.18,ankle:.1,pelvis:.25,spine:.6,amputation:.85,skull:.15,femurShattered:.12},
 tbiWeeks:[[.15,1],[.35,3],[.6,6],[1,10]]
};
S.injuryModel=INJ;
/* The clotting reads a wound's time by its vessel (medical.js clotWounds); the bleeding inside a break is a vessel of
   this file's, so its time is put where the clotting looks (7.9.2). */
if(MED.bleed&&MED.bleed.clot)MED.bleed.clot.internal=INJ.internalClot;

/* A stream of its own, from the operation: whether a bone broke must not move where the next round goes. */
P.injuryRandom=function(){
 this._injurySeed??=((this.operationSeed||this.seed||1)^0x6d2b79f5)>>>0;
 this._injurySeed=(Math.imul(this._injurySeed,1664525)+1013904223)>>>0;
 return this._injurySeed/4294967296;
};
/* A log-normal draw: most knock-outs are short, a few are long. */
P.injuryLog=function(median     ,spread     ){
 const a=Math.max(1e-9,this.injuryRandom()),b=this.injuryRandom();
 const z=Math.sqrt(-2*CinderDMath.ln(a))*CinderDMath.cos(2*Math.PI*b);
 return median*CinderDMath.exp(z*spread);
};

/* ---- the record ------------------------------------------------------------------------------------------ */

function blank(){
 return{limbs:{lLeg:0,rLeg:0,lArm:0,rArm:0},bones:[],pelvis:false,spine:null,ribs:0,amputation:null,
  pain:0,painRelief:0,reliefUntil:0,tbi:0,out:null,confusedUntil:0,groggy:0,knockouts:0,
  chest:null,airway:null,unattendedSince:null,mobility:'walk',canFight:true,since:0};
}
P.injuryOf=function(u     ){
 if(!u||u.zombie||u.vehicle||!u.vitals)return null;
 return u.injury||(u.injury=blank());
};
const sideKey=(region     ,side     )=>(side==='L'?'l':'r')+(region==='legs'?'Leg':'Arm');

/* ---- a wound, read for what it did to the bones, the chest and the head --------------------------------- */

P.addWound=function(u     ,region     ,severity     ,cause     ,energy     ,owner     ){
 const before=u&&u.wounds?u.wounds.length:0;
 const wasAlive=!!(u&&u.alive),wasOut=!!(u&&u.injury&&u.injury.out);
 base.addWound.call(this,u,region,severity,cause,energy,owner);
 if(!u||u.zombie||!u.vitals||u.dead||!u.wounds||u.wounds.length===before)return;
 const w=u.wounds[u.wounds.length-1];
 const I=this.injuryOf(u);
 this.readWound(u,I,w,region,severity,cause,energy);
 /* What the wound did to him is decided now, with the breaks and the blow to the head in it. */
 this.evaluateVitals(u);
 if(wasAlive&&!u.alive&&!u.dead&&!wasOut)I.since=this.time;
};
P.readWound=function(u     ,I     ,w     ,region     ,severity     ,cause     ,energy     ){
 const r=()=>this.injuryRandom();
 cause=String(cause||'');
 if(/burn/.test(cause))return;
 const blunt=/blunt|fall|landing|struck|vehicle|tree|aircraft|helmet|behind armour/.test(cause)||cause==='melee';
 const blade=cause==='blade';
 /* The energy that went into him: the round's share for a round, the impact's for a blow. */
 const J=blunt&&energy>0&&!/helmet|behind armour/.test(cause)?energy:severity*900;
 const sites=INJ.sites[region];
 if(!sites)return;
 /* Which part of the region. A blow to the trunk lands on the ribs; to a limb anywhere along it.
    Seam 1 (melee.md §8, §4.8): a blow the contact model placed (this._woundCtx, set for one addWound by P.woundWith)
    names its site, its side and whether it broke the bone there; what it leaves unnamed is drawn as before. (Which side
    7.238) A round names the side of him it met (wounds.ts applyProjectileHit): the coin below is for what has no point. */
 const X=this._woundCtx,named=X&&X.site?sites.find((s     )=>s.site===X.site):null;
 let pick=sites[0],acc=0;
 if(named)pick=named;
 else{const roll=r()*sites.reduce((s     ,x     )=>s+x.share,0);
  for(const s of sites){acc+=s.share;if(roll<=acc){pick=s;break;}}}
 w.site=pick.site;
 if(region==='legs'||region==='arms')w.side=X&&(X.side==='L'||X.side==='R')?X.side:r()<.5?'L':'R';
 /* A mine at his feet, or a burst against a limb, takes it. */
 if(/blast/.test(cause)&&(region==='legs'||region==='arms')&&severity>=INJ.amputation[region]&&!I.amputation&&!blade){
  I.amputation={region,side:w.side,site:region==='legs'?'below the knee':'below the elbow',at:this.time};
  I.limbs[sideKey(region,w.side)]=1;
  w.amputation=true;
  /* The torn vessels are arterial whatever the roll said: the reason a tourniquet is carried on the
     outside of the kit. */
  if(w.vessel!=='arterial'&&MED.bleed&&MED.bleed.rate){w.vessel='arterial';w.bleed=MED.bleed.rate.arterial*Math.max(.6,severity);this.refreshBleeding?.(u);}
  this.injuryPain(u);
  this.log?.('MEDICAL',(this.ensurePerson?.(u)?.name||'A soldier')+': traumatic amputation, '+(region==='legs'?'leg':'arm')+' '+I.amputation.site+'.');
  return;
 }
 if(blade){this.chestFrom(u,I,w,region,severity,cause);return;}
 /* Bone. A blow is spread over what it lands on; a round goes where it goes. */
 let bone=pick.bone;
 if(bone&&X&&typeof X.bone==='boolean'){if(X.bone)this.breakBone(u,I,w,region,pick,J,blunt);}
 else if(bone){
  const meet=blunt?(region==='brain'?.9:region==='chest'?.7:region==='legs'||region==='arms'?.6:.5):pick.meet;
  if(r()<meet){
   const kind=pick.joint?'joint':bone==='ribs'?'ribs':bone==='pelvis'?'pelvis':bone==='skull'?'skull':bone==='spine'?'spine':'shaft';
   const [lo,hi]=INJ.breakJ[kind];
   const pBreak=clamp((J-lo)/(hi-lo),0,1);
   if(r()<pBreak)this.breakBone(u,I,w,region,pick,J,blunt);
  }
 }
 this.chestFrom(u,I,w,region,severity,cause);
 /* The head. */
 if(region==='brain')this.headStruck(u,I,w,severity,cause,J,blunt);
};
P.breakBone=function(u     ,I     ,w     ,region     ,pick     ,J     ,blunt     ){
 const bone=pick.bone;
 if(bone==='skull'){I.tbi=Math.max(I.tbi,.25);w.fracture='skull';return;}
 const rec     ={bone,site:pick.site,side:w.side||null,joint:!!pick.joint,open:!blunt,shattered:J>INJ.shattered&&!pick.joint,
  splinted:false,at:this.time,cause:blunt?'blunt':'wound'};
 if(bone==='ribs'){
  /* a blow the contact model placed says how many ribs lay under it and broke (melee-contact.js, 6.4.1) */
  const X=this._woundCtx,n=X&&X.ribs>0?X.ribs:1+Math.floor(this.injuryRandom()*(blunt?3.2:2));
  I.ribs+=n;rec.count=n;
 }else if(bone==='pelvis')I.pelvis=true;
 else if(bone==='spine'){
  I.spine=pick.spine;
  /* The cord goes with the column in a minority of breaks; when it does, nothing below it works. */
  rec.cord=this.injuryRandom()<.45;
  if(rec.cord){I.limbs.lLeg=1;I.limbs.rLeg=1;}
 }else if(region==='legs'||region==='arms')I.limbs[sideKey(region,w.side)]=Math.max(I.limbs[sideKey(region,w.side)],pick.joint?.95:1);
 I.bones.push(rec);
 if(this.injuryStats)this.injuryStats.fractures++;
 w.fracture=bone;w.joint=!!pick.joint;w.shattered=rec.shattered;
 /* The bleeding inside a broken femur, pelvis or shin: a wound of its own, that no tourniquet reaches. */
 const rate=INJ.internal[bone];
 if(rate&&u.wounds){
  const inner={region:region==='abdomen'?'abdomen':'legs',severity:0,bleed:rate*(rec.shattered?1.4:1),treated:false,cause:'fracture',
   energy:0,time:this.time,vessel:'internal',control:0,internal:true,bone,openedAt:this.time};
  u.wounds.push(inner);rec.inner=true;
  this.refreshBleeding?.(u);
 }
 /* The pain of it, at once — enough, sometimes, to put him out for a few seconds. */
 const before=I.pain;
 this.injuryPain(u);
 if(I.pain-before>.3&&!I.out&&this.injuryRandom()<INJ.out.faint.p)this.knockOut(u,this.injuryLog(INJ.out.faint.median,INJ.out.faint.spread),'fainted with the pain',.05);
 const name=this.ensurePerson?.(u)?.name||'A soldier';
 if(this.injuryLogWanted?.(u))this.log?.('MEDICAL',name+': '+this.boneWords(rec)+'.');
};
P.injuryLogWanted=function(u     ){return!!u;};
P.boneWords=function(b     ){
 const side=b.side==='L'?'left ':b.side==='R'?'right ':'';
 const names     ={femur:'femur',tibia:'shin',knee:'knee',ankle:'ankle',humerus:'upper arm',elbow:'elbow',forearm:'forearm',wrist:'wrist',
  ribs:(b.count||1)+' rib'+((b.count||1)>1?'s':''),pelvis:'pelvis',spine:(b.site==='back'?'back':'spine')+(b.cord?' — the cord with it':'')};
 return(b.joint?'joint destroyed: ':b.shattered?'shattered ':'broken ')+side+(names[b.bone]||b.bone);
};
/* The chest wall breached: air in, and sometimes air that cannot get out. */
P.chestFrom=function(u     ,I     ,w     ,region     ,severity     ,cause     ){
 if(region!=='chest'||severity<INJ.chest.minimumSeverity)return;
 if(/blunt|fall|landing|helmet|behind armour|vehicle/.test(cause))return;
 if(this.injuryRandom()>=INJ.chest.open)return;
 const c=I.chest||(I.chest={open:true,sealed:false,tension:false,decompressed:false,since:this.time,tensionAt:null,killsAt:null});
 c.open=true;c.sealed=false;
 if(!c.tension&&this.injuryRandom()<INJ.chest.tension){
  c.tension=true;c.tensionAt=this.time+60+this.injuryRandom()*180;
  c.killsAt=c.tensionAt+INJ.chest.tensionKills[0]+this.injuryRandom()*(INJ.chest.tensionKills[1]-INJ.chest.tensionKills[0]);
 }
 w.chest=c.tension?'tension':'open';
};
/* A blow or a wound to the head: out, and for how long. */
P.headStruck=function(u     ,I     ,w     ,severity     ,cause     ,J     ,blunt     ){
 const O=INJ.out;
 if(/helmet/.test(cause)){
  /* A round stopped by the helmet: the harder it was, the likelier he is out, and for longer. */
  const k=clamp(severity/.1,0,1);
  if(this.injuryRandom()<O.helmet.p[0]+(O.helmet.p[1]-O.helmet.p[0])*k)this.knockOut(u,this.injuryLog(O.helmet.median,O.helmet.spread),'knocked out: a round on the helmet',.08+.1*k);
  I.tbi=Math.max(I.tbi,.04+.06*k);
  return;
 }
 if(blunt){
  /* a blow the contact model placed (seam 1) says whether it knocked him out: the head's rotational acceleration, the neck
     braced or not (melee.md §4.8; request I-c1, landed at 6.4); otherwise the chance from the energy, as before */
  const k=clamp((J-80)/700,0,1),X=this._woundCtx;
  const ko=X&&typeof X.ko==='boolean'?X.ko:this.injuryRandom()<O.blunt.p[0]+(O.blunt.p[1]-O.blunt.p[0])*k;
  if(ko)this.knockOut(u,this.injuryLog(O.blunt.median*(1+k*2),O.blunt.spread),'knocked out: a blow to the head',.1+.25*k);
  I.tbi=Math.max(I.tbi,.08+.3*k);
  return;
 }
 /* Into the head, by how much. */
 const v=u.vitals.brain||0;
 I.tbi=Math.max(I.tbi,clamp(v*1.2,.05,1));
 let lo=0;
 for(const band of O.wound){
  if(v<=band.to){
   const k=clamp((v-lo)/Math.max(.01,band.to-lo),0,1);
   if(this.injuryRandom()<band.p[0]+(band.p[1]-band.p[0])*k)
    this.knockOut(u,this.injuryLog(band.median*(1+k),band.spread),'unconscious: head wound',clamp(v*1.4,.05,1));
   break;
  }
  lo=band.to;
 }
};
/* Out. Until `until`; how hard decides how long the confusion is after. */
P.knockOut=function(u     ,seconds     ,why     ,hard     ){
 const I=this.injuryOf(u);if(!I||u.dead)return;
 const until=this.time+Math.max(2,seconds);
 if(I.out&&I.out.until>=until)return;
 I.out={until,why,hard:clamp(hard||.1,0,1),from:this.time};
 I.knockouts++;
 if(this.injuryStats)this.injuryStats.knockouts++;
 if(!u.incapacitated&&!u.dead)this.incapacitate(u,false,why);
 u.stunUntil=Math.max(u.stunUntil||0,until);
};

/* ---- what is wrong with him, every step -------------------------------------------------------------------- */

P.injuryPain=function(u     ){
 const I=u.injury;if(!I)return 0;
 let p=0;
 for(const b of I.bones)p+=(INJ.pain[b.bone]||.3)*(b.bone==='ribs'?Math.min(3,b.count||1):1)*(b.splinted?.55:1);
 if(I.amputation)p+=INJ.pain.amputation;
 for(const w of u.wounds||[])if(!w.internal)p+=Math.min(.45,(w.severity||0)*.55)*(w.treated?.6:1);
 if(this.time<I.reliefUntil)p*=1-I.painRelief;
 I.pain=clamp(p,0,1.5);
 return I.pain;
};
/* Out, and why: knocked out, or the blood or the shock. */
P.unconsciousWhy=function(u     ){
 const I=u.injury,v=u.vitals;
 if(I&&I.out&&this.time<I.out.until)return I.out.why;
 if(v.blood<=INJ.bloodOut)return'unconscious: blood loss';
 if(v.shock>.95)return'unconscious: shock';
 return null;
};
P.conscious=function(u     ){
 if(!u||u.dead||!u.vitals)return false;
 const I=u.injury;
 if(I&&I.out&&this.time<I.out.until)return false;
 return base.conscious?base.conscious.call(this,u):u.vitals.blood>.62&&u.vitals.shock<.95;
};
P.confused=function(u     ){const I=u.injury;return!!(I&&this.time<I.confusedUntil);};
/* How he can move. */
P.injuryMobility=function(u     ){
 const I=u.injury;if(!I)return'walk';
 const L=I.limbs,legs=(L.lLeg>=.9?1:0)+(L.rLeg>=.9?1:0),arms=(L.lArm>=.9?1:0)+(L.rArm>=.9?1:0);
 if(I.spine&&I.bones.some((b     )=>b.bone==='spine'&&b.cord))return arms>=2?'none':'arms';
 if(I.pelvis)return arms>=2?'none':'arms';
 if(legs>=2)return arms>=2?'none':'arms';
 if(legs===1)return arms>=2?'arms':'crawl';
 return'walk';
};
/* Whether he can fight: a hand on the weapon, his wits, and enough blood and breath. */
P.injuryCanFight=function(u     ){
 const I=u.injury,v=u.vitals,F=INJ.fight;
 if(!I)return true;
 if((I.limbs.lArm>=.9&&I.limbs.rArm>=.9))return false;
 if(v.blood<F.blood||v.shock>F.shock||v.chest>F.chest||v.brain>F.brain)return false;
 if(I.pain>F.pain)return false;
 if(I.chest&&I.chest.tension&&!I.chest.decompressed&&this.time>I.chest.tensionAt)return false;
 return true;
};

/* The vitals, judged with all of it: who is dead, who is out, who is down but fighting, who is up. The
   old rule put a man with a leg he could not stand on among the casualties; he is down, and fighting if
   he can, and only his wits, his hands, his blood and his breath decide that. */
P.evaluateVitals=function(u     ){
 if(!u||u.dead||!u.vitals)return;
 if(u.zombie||!u.injury){if(base.evaluate)base.evaluate.call(this,u);return;}
 const v=u.vitals,I=u.injury;
 if(v.brain>=.85||v.chest>=1.45||v.blood<=.38){this.incapacitate(u,true,v.blood<=.38?'critical blood loss':'catastrophic vital injury');return;}
 if(I.chest&&I.chest.tension&&!I.chest.decompressed&&I.chest.killsAt!=null&&this.time>=I.chest.killsAt){
  this.incapacitate(u,true,'tension pneumothorax');return;}
 const out=this.unconsciousWhy(u);
 I.mobility=this.injuryMobility(u);
 I.canFight=!out&&this.injuryCanFight(u);
 if(out){if(!u.incapacitated)this.incapacitate(u,false,out);}
 else if(!I.canFight){if(!u.incapacitated)this.incapacitate(u,false,this.unfitWhy(u));}
 u.hp=Math.round(100*clamp(Math.min(v.blood,1-v.shock*.55,1-v.chest*.65),0,1));
};
/* Nothing wrong with him, his injury record too (Weight 6.1, Physio P0; wounds.js judges the vitals): not out, no
   chest wound, no broken bone, no amputation, no limb broken, not in pain enough to stop him, and judged last time
   able to walk and to fight and not out from blood. For him evaluateVitals and the step below would only write back
   what is already there, so both pass him over. A zombie's vitals are judged by wounds.js alone. */
const baseCalm=P.bodyCalm;
if(baseCalm)P.bodyCalm=function(u     ){
 if(!baseCalm.call(this,u))return false;
 const I=u.injury;
 if(!I||u.zombie)return true;
 const L=I.limbs;
 return !I.out&&!I.chest&&!I.pelvis&&!I.spine&&!I.amputation&&!I.bones.length&&L.lLeg<.9&&L.rLeg<.9&&L.lArm<.9&&L.rArm<.9
  &&!(I.pain>INJ.fight.pain)&&I.mobility==='walk'&&I.canFight===true&&I.wasBloodOut===false;
};
P.unfitWhy=function(u     ){
 const I=u.injury,v=u.vitals,F=INJ.fight;
 if(I.limbs.lArm>=.9&&I.limbs.rArm>=.9)return'both arms broken';
 if(v.blood<F.blood)return'blood loss';
 if(v.chest>F.chest||I.chest&&I.chest.tension)return'cannot breathe';
 if(v.brain>F.brain)return'head injury';
 if(I.pain>F.pain)return'pain';
 return'severe trauma';
};

/* ---- coming round ------------------------------------------------------------------------------------------ */

/* Out is over. After a blow, the blow has worn off: he comes round confused — and gets up, if everything
   else about him lets him. After blood loss, enough of it is back: he is awake, and still a casualty. */
P.comeRound=function(u     ,fromBlood     ){
 const I=u.injury;
 const hard=I.out?I.out.hard:.2;
 const why=I.out?I.out.why:'';
 I.out=null;
 I.confusedUntil=this.time+(INJ.confusion[0]+(INJ.confusion[1]-INJ.confusion[0])*clamp(hard,0,1))*(.7+this.injuryRandom()*.6)*(fromBlood?.5:1);
 I.groggy=Math.max(I.groggy,INJ.groggy*clamp(hard*2,.3,1));
 I.airway=null;I.unattendedSince=null;
 this.injuryStats.cameRound++;
 const name=this.ensurePerson?.(u)?.name||'A soldier';
 if(!fromBlood&&this.injuryCanFight(u)&&u.incapacitated&&u.draggedBy==null&&u.carriedBy==null&&!u.lifted&&!u.editorRemoved&&!u.pw&&!u.surrendered){
  this.standUp(u,'Coming round: dazed');
  this.log?.('MEDICAL',name+' has come round'+(why?' ('+why.replace(/^.*?: /,'').replace(/^knocked out by /,'')+')':'')+' and is trying to get his bearings.');
 }else{
  if(u.incapacitated)u.intent='Conscious: '+this.unfitWhy(u);
  this.log?.('MEDICAL',name+' has come round, and is not fit to fight.');
 }
};
/* Back in the fight from where he lies, without having been to the aid post: lying where he fell until he
   knows where he is. */
P.standUp=function(u     ,intent     ){
 u.incapacitated=false;u.alive=true;u.posture='prone';u.path=[];u.goal=null;u.commitUntil=0;
 u.intent=intent||'Back in the fight';
 u.suppression=clamp(Math.max(u.suppression||0,.45),0,.85);
 u.casualtyMove=null;u.atCcp=false;
 const svc=this.medical&&this.medical.teams&&this.medical.teams[u.team];
 if(svc&&this.freeSlot)this.freeSlot(svc,u);
 if(u.injury)u.injury.since=this.time;
};
/* The aid post sends men back to the line who can walk to it. A man who has to be carried stays to be
   carried further. */
P.returnToDuty=function(u     ){
 if(u&&u.injury&&(this.injuryMobility(u)!=='walk'||!this.injuryCanFight(u)||!this.conscious(u)))return false;
 return base.returnToDuty?base.returnToDuty.call(this,u):false;
};

/* ---- the step ------------------------------------------------------------------------------------------------- */

/* Men raised during a battle — reinforcements, a reserve, a wave — have bodies too. */
const baseSpawn=P.newInfantry;
if(baseSpawn)P.newInfantry=function(...args       ){
 const u=baseSpawn.apply(this,args);
 if(u&&u.vitals&&!u.zombie&&!u.injury)u.injury=blank();
 return u;
};
P.setup=function(){
 base.setup.call(this);
 for(const u of this.units)if(u.vitals&&!u.zombie)u.injury=blank();
 this.injuryStats={fractures:0,knockouts:0,cameRound:0,splinted:0,sealed:0,needled:0,airways:0,crawled:0,selfAid:0,choked:0,tension:0};
};
P.step=function(dt     ){
 base.step.call(this,dt);
 if(!(dt>0))return;
 const t=this.time;
 for(const u of this.units){
  const I=u.injury;
  if(!I||u.dead||u.zombie||!u.vitals)continue;
  if(u.editorRemoved&&(u.withdrawnOff||u.extracted||u.lifted))continue;
  /* Nothing wrong with him: all below would write back what is there (bodyCalm). */
  if(this.bodyCalm(u))continue;
  /* Pain, every second or so; it moves slowly. */
  if(I.bones.length||I.amputation||u.wounds&&u.wounds.length){if(!(I.painAt>t)){I.painAt=t+1;this.injuryPain(u);}}
  /* The breath. */
  const c=I.chest;
  if(c){
   if(c.open&&!c.sealed)u.vitals.shock=clamp(u.vitals.shock+INJ.chest.breathShock*dt,0,1.5);
   if(c.tension&&!c.decompressed&&t>c.tensionAt){u.vitals.shock=clamp(u.vitals.shock+INJ.chest.tensionShock*dt,0,1.5);if(!c.counted){c.counted=true;this.injuryStats.tension++;}}
  }
  /* Out: coming round when the blow wears off, if the blood allows. */
  if(I.out&&t>=I.out.until&&u.vitals.blood>=INJ.bloodWake&&u.vitals.shock<.9)this.comeRound(u,false);
  /* Blood loss: out until enough is back. A man whose bleeding has been stopped and who has had fluids
     at the aid post comes round as the volume returns (medical.js aidPostCare). */
  else if(!I.out&&u.incapacitated&&!u.alive&&I.wasBloodOut&&u.vitals.blood>=INJ.bloodWake&&u.vitals.shock<.85&&this.conscious(u))this.comeRound(u,true);
  I.wasBloodOut=!this.conscious(u)&&!I.out;
  /* The airway of a man who is out. */
  if(u.incapacitated&&!this.conscious(u)){
   if(u.draggedBy!=null||u.carriedBy!=null||this.atAidPost?.(u))I.unattendedSince=null;
   else{
    I.unattendedSince??=t;
    const pos=I.airway==='recovery'||I.airway==='npa'?'side':u.body&&u.body.settle==='face'?'face':u.body&&u.body.settle==='side'?'side':'back';
    if(I.airway!=='recovery'&&I.airway!=='npa'&&t-I.unattendedSince>INJ.airway.after&&!(I.out&&I.out.until-t<30)){
     const k=pos==='back'?1:pos==='face'?INJ.airway.face:INJ.airway.side;
     if(this.injuryRandom()<INJ.airway.perMinute*k*dt/60){this.injuryStats.choked++;this.incapacitate(u,true,'airway obstructed while unconscious');continue;}
    }
   }
  }
  /* Mobility, and what he does about it. */
  I.mobility=this.injuryMobility(u);
  if(u.alive&&!u.incapacitated){
   if(I.mobility!=='walk'&&!u.mounted&&!u.inAir&&!u.thrown){u.posture='prone';u.stanceOrder&&(u.stanceOrder='prone');}
  }else if(u.incapacitated&&!u.dead)this.casualtyAgency(u,dt);
 }
};

/* ---- the wounded man's own war --------------------------------------------------------------------------------

   A man who is down but conscious does what he can for himself: a tourniquet with a hand that works, a
   dressing, and then off the ground he was hit on — into cover if he can see the fire, back towards the
   collection point if he cannot — walking if his legs have him, crawling or dragging himself if not. */
P.casualtyAgency=function(u     ,dt     ){
 const I=u.injury;
 if(u.draggedBy!=null||u.carried||u.carriedBy!=null||u.lifted||u.editorRemoved||u.pw||u.surrendered||u.loadingInto)return;
 /* Brought in already: where he is, is where he should be. */
 if(u.atCcp||this.inRows&&this.inRows(u)||this.atAidPost&&this.atAidPost(u)){u.casualtyMove=null;return;}
 /* Not until he has finished going down. */
 if(u.body&&this.time-(u.body.born||0)<(u.body.duration||1)+1)return;
 if(!this.conscious(u)||this.confused(u)){u.casualtyMove=null;return;}
 const t=this.time;
 /* Treating himself: one hand is enough for a dressing; a tourniquet needs the other arm to be the one
    that is hurt, or a leg. */
 if(u.selfCare){
  if(t>=u.selfCare.until){const w=u.selfCare.wound;if(w&&u.wounds.includes(w))this.applyCare(u,u.selfCare.tier,w);
   if(u.selfCare.splint){const b=u.selfCare.splint;b.splinted=true;this.injuryStats.splinted++;this.useStore?.(u,'splint');}
   u.selfCare=null;this.injuryStats.selfAid++;}
  return;
 }
 const hands=(I.limbs.lArm<.9?1:0)+(I.limbs.rArm<.9?1:0);
 if(t>=(u.selfCareAt||0)){
  u.selfCareAt=t+3;
  const w=this.worstWound(u);
  if(w&&hands>0&&u.vitals.bleed>.0005&&!w.internal){
   const limb=w.region==='arms'||w.region==='legs';
   /* A tourniquet on an arm needs the other hand; on a leg, either. */
   const canTQ=limb&&(w.region==='legs'||hands===2||I.limbs[sideKey('arms',w.side==='L'?'R':'L')]<.9&&w.side&&I.limbs[sideKey('arms',w.side)]>=.9);
   const tier=limb&&!w.burn&&canTQ?'selfTourniquet':'self';
   const C=MED.care[tier];
   if(C&&C.control>(w.control||0)+.04){
    u.selfCare={tier,wound:w,until:t+C.seconds*(hands<2?1.6:1)*(this.handlingFactor?.(u)||1)};
    u.casualtyMove=null;
    u.intent=tier==='selfTourniquet'?'Down: putting a tourniquet on himself':'Down: pressing a dressing on his own wound';
    return;
   }
  }
  /* His own leg, splinted with what he has, when nobody is coming and nothing is shooting. */
  const leg=I.bones.find((b     )=>!b.splinted&&(b.bone==='tibia'||b.bone==='ankle'||b.bone==='forearm'||b.bone==='wrist'));
  if(leg&&hands===2&&!this.underFireNear(u)&&!this.helperComing(u)&&this.injuryRandom()<.25){
   u.selfCare={tier:'self',wound:null,splint:leg,until:t+INJ.care.selfSplint.seconds*(this.handlingFactor?.(u)||1)};
   u.intent='Down: splinting his own '+(leg.bone==='tibia'?'leg':leg.bone);
   return;
  }
 }
 /* Moving himself. */
 if(I.mobility==='none'||hands===0&&I.mobility!=='walk'){u.casualtyMove=null;return;}
 if(!u.casualtyMove||t>=u.casualtyMove.replan){
  const dest=this.casualtyDestination(u);
  u.casualtyMove=dest?{to:dest.at,why:dest.why,path:this.pathTo(u,dest.at),replan:t+(dest.cover?6:12)}:{to:null,path:[],replan:t+5};
  if(dest&&u.casualtyMove.path.length&&!I.selfMoved){
   I.selfMoved=true;this.injuryStats.crawled++;
   /* From here he is a man moving, not a body that fell: the record of the fall is the renderer's, and
      it has finished with it. */
   u.body=null;
  }
 }
 const mv=u.casualtyMove;
 if(!mv||!mv.path||!mv.path.length){if(mv&&mv.why&&!mv.path.length)u.casualtyMove={...mv,why:null};return;}
 const p=mv.path[0],d=dist(u,p);
 if(d<.2){mv.path.shift();return;}
 const walk=I.mobility==='walk';
 const k=walk?INJ.walkWounded:I.mobility==='crawl'?INJ.crawl.oneLeg:INJ.crawl.armsOnly;
 const armK=hands===2?1:INJ.crawl.oneArm;
 const speed=(walk?1.7:.45)*k*(walk?1:armK)*clamp(u.vitals.blood,.4,1)*(1-clamp(I.pain-.4,0,.6)*.5);
 const nx=u.x+(p.x-u.x)/d*dt*speed,ny=u.y+(p.y-u.y)/d*dt*speed;
 if(!this.blocked(nx,ny,.23)){u.x=nx;u.y=ny;u.angle=CinderDMath.atan2(p.y-u.y,p.x-u.x);}
 else{mv.path=[];mv.replan=t+2;return;}
 u.posture=walk?'stand':'prone';
 u.intent=(walk?'Walking himself':I.mobility==='crawl'?'Crawling':'Dragging himself on his arms')+(mv.why?' '+mv.why:'');
};
/* Where a casualty takes himself. */
P.casualtyDestination=function(u     ){
 const threat=u.memory&&this.time-u.memory.time<25?u.memory:null;
 if(threat&&dist(u,threat)<70){
  if(this.findCover){
   const c=this.findCover(u,threat,u,{radius:INJ.coverSearch,posture:'prone'});
   if(c&&dist(c,u)>.8)return{at:{x:c.x,y:c.y},why:'into cover',cover:true};
  }
  return null;
 }
 const svc=this.medical&&this.medical.teams&&this.medical.teams[u.custody!=null?u.custody:u.team];
 const at=svc&&svc.site?svc.site:this.collectionPoint?this.collectionPoint(u.team,u):null;
 if(at&&dist(u,at)>6&&dist(u,at)<140)return{at:{x:at.x,y:at.y},why:'back towards the aid post'};
 return null;
};
P.underFireNear=function(u     ){return(u.memory&&this.time-u.memory.time<12)||(u.suppression||0)>.3;};
P.helperComing=function(u     ){
 for(const v of this.units)if(v.alive&&v.team===u.team&&(v.treating===u.id||v.errand&&v.errand.care===u.id||v.dragging===u.id))return true;
 return false;
};
P.useStore=function(u     ,key     ){
 (this.injuryUse??={});this.injuryUse[key]=(this.injuryUse[key]||0)+1;
};

/* ---- moving, firing, deciding --------------------------------------------------------------------------------- */

/* On the ground, on his belly, with what his legs and arms leave him: the wound model's slowing for the
   legs is taken back out (a broken leg does not limp, it does not work), and his own crawl put in. */
P.movementFactor=function(u     ){
 const b=base.move?base.move.call(this,u):1;
 const I=u&&u.injury;
 if(!I||u.dead||u.vehicle||u.zombie)return b;
 if(this.confused(u))return b*.35;
 if(I.mobility==='walk')return I.groggy?b*(1-I.groggy*.3):b;
 if(b<=0)return 0;
 const legsF=clamp(1-(u.vitals.legs||0)*.65,.08,1);
 const L=I.limbs,hands=(L.lArm<.9?1:0)+(L.rArm<.9?1:0);
 const k=(I.mobility==='crawl'?INJ.crawl.oneLeg:INJ.crawl.armsOnly)*(hands===2?1:hands===1?INJ.crawl.oneArm:INJ.crawl.noArms);
 return b/legsF*k;
};
/* A rifle needs two hands. With one, it is fired braced on the ground and badly; his pistol is better. */
P.weaponSpec=function(u     ,need     ){
 const w=base.spec.call(this,u,need);
 const I=u&&u.injury;
 if(!S.specNeeds(need,'spread')||!I||u.vehicle)return w;
 const L=I.limbs,bad=(L.lArm>=.9?1:0)+(L.rArm>=.9?1:0);
 let k=1;
 if(bad===1)k*=u.weapon==='PISTOL'||u.activeSlot==='secondary'?1.5:2.6;
 if(this.confused(u))k*=2.2;else if(I.groggy)k*=1+I.groggy*.6;
 if(I.pain>.45)k*=1+(I.pain-.45)*.6;
 if(k!==1)w.spread=(w.spread||1)*k;// this call's own spec (weapons.js)
 return w;
};
P.shoot=function(u     ,target     ){
 const I=u&&u.injury;
 /* Being carried, a man does not fire over his bearer's shoulder. */
 if(u&&u.draggedBy!=null)return;
 if(I&&!u.vehicle){
  if(this.confused(u))return;
  const L=I.limbs;
  if(L.lArm>=.9&&L.rArm>=.9)return;
  /* One arm: the pistol if he has one with rounds in it. */
  if((L.lArm>=.9||L.rArm>=.9)&&u.activeSlot!=='secondary'&&u.sidearm&&u.sidearm.rounds>0&&this.switchWeapon&&this.time>(u.switchUntil||0)){
   this.switchWeapon(u,'secondary');u.weaponOverrideUntil=this.time+600;u.intent='One arm: drawing his pistol';return;}
 }
 return base.shoot.call(this,u,target);
};
/* What he decides, with what he has. */
P.thinkUnit=function(u     ){
 const I=u&&u.injury;
 if(I&&u.alive&&!u.incapacitated&&!u.zombie&&this.confused(u)){
  /* Just come round: he does not know yet where he is or where the shooting is. He lies still, or
     crawls into the nearest cover if the fire is on him. */
  u.path=u.path&&u.path.length&&u.goal&&dist(u,u.goal)<4?u.path:[];
  u.posture='prone';u.roe='hold';
  if(u.memory&&this.time-u.memory.time<8&&!u.path.length&&this.findCover&&this.time>(u.dazedCoverAt||0)){
   u.dazedCoverAt=this.time+5;
   const c=this.findCover(u,u.memory,u,{radius:5,posture:'prone'});
   if(c&&dist(c,u)>.8){u.path=this.pathTo(u,c);u.goal={x:c.x,y:c.y};}
  }
  u.intent='Coming round: dazed';
  return;
 }
 base.think.call(this,u);
 if(!I||!u.alive||u.incapacitated||u.zombie||u.vehicle)return;
 if(I.mobility!=='walk'){
  u.posture='prone';
  /* An order to go further than a man on his belly can, is an order he cannot carry out: he stays where
     he is, in cover if there is any near, and fights from there. The player's own orders still move him. */
  const end=u.path&&u.path.length?u.path[u.path.length-1]:null;
  if(end&&!u.manual&&dist(u,end)>INJ.crawlOrder){u.path=[];u.goal=null;}
  if((!u.path||!u.path.length)&&u.memory&&this.time-u.memory.time<15&&this.findCover&&this.time>(u.woundCoverAt||0)){
   u.woundCoverAt=this.time+6;
   const here=this.protectedAt?this.protectedAt(u,u.memory,'prone'):false;
   if(!here){const c=this.findCover(u,u.memory,u,{radius:INJ.coverSearch,posture:'prone'});if(c&&dist(c,u)>.8){u.path=this.pathTo(u,c);u.goal={x:c.x,y:c.y};}}
  }
  if(!/^(Crawling|Down|One arm)/.test(u.intent||''))u.intent=(I.mobility==='crawl'?'Down with a broken leg, fighting from the ground':'Down, cannot use his legs: fighting from where he lies');
 }
};

/* ---- care: airway, breathing, the splint and the binder, the pain -------------------------------------------- */

/* The care tiers medical.js does not have, in the same table so the same machinery runs them. */
for(const [k,c] of Object.entries     (INJ.care))MED.care['inj:'+k]={control:0,seconds:c.seconds,label:c.label,special:k};

/* Pristan 7.10 (A8): two more tiers, and the airway a broken face closes. trades.js and cold.js choose them and say
   who may give them (S.sofTradesModel, S.coldModel); nothing here runs unless one of them asks.

   THE SURGICAL AIRWAY (pararescue and special operations medics): through the cricothyroid membrane, when the face or
   the jaw is too broken for anything through the nose or the mouth. Army medics on cadavers took a median 34 s with a
   device and 65 s open, Navy special operations medics 56 s, and a mixed group with pararescuemen got it in first time
   94 times in 100 (r9 2.5). The seconds by level are trades.js's.
   THE HYPOTHERMIA KIT (cold.js): wet clothing cut away, a chemical heat blanket on the trunk over a layer (never on bare
   skin), and a heat-reflective shell round him: TCCC's hypothermia prevention and management kit, which is not itself
   insulated, so an insulated wrap or litter goes round it as soon as there is one (the TCCC hypothermia guideline). */
Object.assign(INJ.care,{
 cric:{label:'surgical airway',seconds:50,medic:true},
 hpmk:{label:'hypothermia kit',seconds:90,medic:false}
});
for(const k of ['cric','hpmk'])MED.care['inj:'+k]={control:0,seconds:INJ.care[k].seconds,label:INJ.care[k].label,special:k};
/* A broken face. Of the head wounds a man lives through the first minutes of, the share that breaks the face or the jaw
   badly enough to fill the airway with blood and loose tissue (EST: an obstructed airway is about one potentially
   survivable death in twelve, Eastridge 2012, nearly all of it from wounds to the face); and the chance each minute that
   it closes on him: unconscious on his back; on his side or with a tube in his nose, which drains it a little and goes
   through a broken face badly; and awake, sitting up and leaning forward to let it run, as TCCC lets a conscious man
   with a broken face choose his own position (EST). Only a surgical airway ends it. */
INJ.facial={share:.25,minSeverity:.06,perMinute:{back:.45,side:.2,awake:.015}};
/* The needle by a man of a trade. It lets the chest down at the fifth space on the anterior axillary line about seven
   times in eight (a systematic review: 13% failed there, 38% at the second space on the midclavicular line); a man of
   tactical combat casualty care, who has done it on a mannequin a few times, a little less often (EST). In and left in
   within about ten seconds (the TCCC card). */
INJ.needleBy={seconds:10,ok:{pj:.87,socm:.87,medic:.87,tccc:.8}};

/* Dice of their own for these, from the man and the moment, so that they never move a draw of the injury stream. */
function faceDice(sim     ,...a       ){let h=((sim.operationSeed||sim.seed||1)^0x5bd1e995)>>>0;for(const v of a){h^=(v|0)+0x9e3779b9;h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;}return(h>>>0)/4294967296;}
/* Whether this wound broke his face: decided once, as it is made (the caller decides whether the battle asks). */
P.facialAirway=function(u     ,w     ){
 const I=this.injuryOf(u);if(!I||!w||w.region!=='brain'||I.facial||u.dead)return false;
 if(!((w.severity||0)>=INJ.facial.minSeverity)||/burn|helmet|behind armour/.test(String(w.cause||'')))return false;
 if(faceDice(this,u.id,u.wounds?u.wounds.length:0,Math.round((w.time??this.time)*30),71)>=INJ.facial.share)return false;
 I.facial={since:this.time,cric:false,tries:0};
 if(this.injuryLogWanted?.(u))this.log?.('MEDICAL',(this.ensurePerson?.(u)?.name||'A soldier')+': the face broken, and blood in the airway.');
 return true;
};
/* A second of it: the chance it closes, by how he lies. True when it has killed him. */
P.facialAirwayStep=function(u     ,dt     ){
 const I=u.injury,F=I&&I.facial;if(!F||F.cric||u.dead)return false;
 const out=!this.conscious(u),side=I.airway==='recovery'||I.airway==='npa'||u.draggedBy!=null;
 const k=out?(side?INJ.facial.perMinute.side:INJ.facial.perMinute.back):INJ.facial.perMinute.awake;
 if(faceDice(this,u.id,Math.floor(this.time*4),73)<k*dt/60){
  if(this.injuryStats)this.injuryStats.choked++;
  this.incapacitate(u,true,'airway obstructed: a broken face');return true;}
 return false;
};
/* Whether the needle let the chest down: by who put it in, and the dice of that try. */
P.needleWorks=function(u     ,patient     ,tries     ){
 return faceDice(this,patient.id,tries|0,Math.round(this.time*30),79)<(INJ.needleBy.ok[u.tradeMed]??.8);
};
/* Whether a surgical airway went in right (94 times in 100 the first time); a miss is made again. */
P.cricWorks=function(u     ,patient     ,tries     ){
 return faceDice(this,patient.id,tries|0,Math.round(this.time*30),83)<.94;
};

/* What this patient needs from this carer next, after the bleeding, in the order that keeps him alive. */
P.careNeed=function(carer     ,patient     ){
 const I=patient.injury;if(!I||patient.dead)return null;
 const medic=carer.weapon==='MEDIC'&&(carer.medical||0)>0;
 const c=I.chest;
 const out=!this.conscious(patient);
 if(out&&I.airway!=='recovery'&&I.airway!=='npa'&&patient.draggedBy==null)return medic?'npa':'recovery';
 if(c&&c.open&&!c.sealed)return'seal';
 if(c&&c.tension&&!c.decompressed&&this.time>c.tensionAt-30&&medic)return'needle';
 if(I.pelvis&&!I.bones.some((b     )=>b.bone==='pelvis'&&b.splinted)&&medic)return'binder';
 const femur=I.bones.find((b     )=>b.bone==='femur'&&!b.splinted);
 if(femur)return medic?'traction':'splint';
 if(I.bones.some((b     )=>!b.splinted&&b.bone!=='ribs'&&b.bone!=='spine'&&b.bone!=='pelvis'))return'splint';
 if(medic&&!out&&I.pain>.55&&this.time>=I.reliefUntil)return'morphine';
 /* And then back: a man who cannot walk is carried to the collection point in a lull, whether or not he is
    still firing from where he lies. */
 if(I.mobility!=='walk'&&!patient.lifted&&!(this.atAidPost&&this.atAidPost(patient))&&!(this.inRows&&this.inRows(patient)))return'carry';
 return null;
};
/* Whether it is worth stopping for here: the airway and the breath always, the rest only out of the fire. */
P.careNow=function(need     ,carer     ){
 if(need==='recovery'||need==='npa'||need==='seal'||need==='needle')return true;
 if(need==='carry')return(carer.suppression||0)<.15&&!(carer.seen&&carer.seen.length)&&!(carer.memory&&this.time-carer.memory.time<20);
 return(carer.suppression||0)<.3&&!(carer.seen&&carer.seen.length);
};
P.startSpecialCare=function(u     ,patient     ,need     ){
 const c=INJ.care[need];if(!c)return false;
 const medic=u.weapon==='MEDIC';
 const secs=(medic&&c.medicSeconds?c.medicSeconds:c.seconds)*(this.handlingFactor?.(u)||1);
 u.treating=patient.id;u.treatTier='inj:'+need;u.treatWound=null;u.treatUntil=this.time+secs;
 u.path=[];
 u.intent=(need==='morphine'?'Giving morphine to ':'Applying a '+c.label+': ')+(this.ensurePerson?.(patient)?.name||patient.squad);
 return true;
};
P.finishSpecialCare=function(u     ,patient     ,need     ){
 const I=patient.injury,name=this.ensurePerson?.(patient)?.name||patient.squad,who=this.ensurePerson?.(u)?.name||u.squad;
 if(!I)return;
 const say=(t     )=>this.log?.('MEDICAL',who+' '+t+' '+name+'.');
 switch(need){
  case'recovery':I.airway='recovery';this.injuryStats.airways++;say('put on his side');break;
  case'npa':I.airway='npa';this.injuryStats.airways++;say('put an airway into');break;
  case'seal':if(I.chest){I.chest.sealed=true;this.injuryStats.sealed++;}this.useStore(u,'dressing');say('sealed the chest wound of');break;
  case'needle':if(I.chest){I.chest.decompressed=true;this.injuryStats.needled++;patient.vitals.shock=Math.max(0,patient.vitals.shock-.25);}say('decompressed the chest of');break;
  case'binder':{const b=I.bones.find((x     )=>x.bone==='pelvis');if(b)b.splinted=true;for(const w of patient.wounds)if(w.internal&&w.bone==='pelvis')w.control=Math.max(w.control||0,.6);this.refreshBleeding?.(patient);say('bound the pelvis of');break;}
  case'traction':case'splint':{
   const pick=need==='traction'?I.bones.find((b     )=>b.bone==='femur'&&!b.splinted):I.bones.find((b     )=>!b.splinted&&b.bone!=='ribs'&&b.bone!=='spine'&&b.bone!=='pelvis');
   if(pick){pick.splinted=true;this.injuryStats.splinted++;this.useStore(u,'splint');
    for(const w of patient.wounds)if(w.internal&&w.bone===pick.bone)w.control=Math.max(w.control||0,need==='traction'?.6:.45);
    this.refreshBleeding?.(patient);
    say('splinted the '+(pick.side==='L'?'left ':pick.side==='R'?'right ':'')+(({femur:'thigh',tibia:'leg',humerus:'arm',forearm:'forearm',knee:'knee',ankle:'ankle',elbow:'elbow',wrist:'wrist'}       )[pick.bone]||pick.bone)+' of');}
   break;}
  case'morphine':I.painRelief=INJ.morphine.relief;I.reliefUntil=this.time+INJ.morphine.lasts;this.useStore(u,'morphine');say('gave morphine to');break;
 }
 if(need!=='recovery'&&u.weapon==='MEDIC')u.medical=Math.max(0,(u.medical||0)-(need==='morphine'?.5:1));
 this.injuryPain(patient);
};
P.continueTreatment=function(u     ){
 const tier=u.treatTier;
 if(!tier||String(tier).slice(0,4)!=='inj:')return base.cont.call(this,u);
 const patient=this.unitById(u.treating);
 if(!patient||patient.dead||!u.alive||u.suppression>(MED.evac.abandonSuppression||.86)||dist(u,patient)>(MED.evac.reach||1.6)+.6){
  u.treating=null;u.treatTier=null;return false;}
 u.path=[];
 if(this.time<u.treatUntil)return true;
 this.finishSpecialCare(u,patient,tier.slice(4));
 u.treating=null;u.treatTier=null;u.treatWound=null;
 return true;
};
/* The bleeding inside a broken bone is not a tourniquet's: the splint holds the ends and the bleeding with
   them, and medical.js is told so. */
P.careTier=function(carer     ,patient     ,wound     ){
 if(wound&&wound.internal)return null;
 return base.careTier.call(this,carer,patient,wound);
};
P.worstWound=function(u     ){
 let worst=null;
 for(const w of u.wounds||[])if(!w.internal&&w.bleed>0&&w.control<1&&(!worst||w.bleed*(1-w.control)>worst.bleed*(1-worst.control)))worst=w;
 return worst;
};
/* A man worth going to: the bleeding (medical.js), and also a man out on his back, a chest open to the air,
   a break nobody has splinted — once it is quiet enough to be seen to. */
P.findCasualty=function(u     ){
 const v=base.findCasualty.call(this,u);
 if(v)return v;
 /* ...nor by the man making a lane, whose section is lying short of it waiting on him (mines.js). */
 if(u.vip||(u.suppression||0)>.3||u.seen&&u.seen.length||this.makingLane?.(u))return null;
 let best=null,score=-Infinity;
 /* A man he has found there is no way to is left for somebody else, for this care as for the rest (medical.js). */
 const skip=u.careSkip;
 /* Speed 7.3 (S.speedMinds): how far he is asked first, the test that turns most men away, then which side he is on; the
    rest after. All of them are plain readings with no effect, so the men who reach careNeed are the same men, in the
    same order, and the distance is the same distance. A man more than the search's reach away along either axis is
    further than that in a straight line (the hypotenuse is never shorter than a side), so he is turned away before the
    distance is worked out. */
 if(SM.on===true){
  /* (7.33: the reach is from where he believes the man lies, cry.js casualtyPlace; the box is half as wide again so a
     man he believes nearer than he is is still asked) */
  const R=MED.evac.search||26,R1=R*1.5,team=u.team,ux=u.x,uy=u.y;
  for(const w of this.units){
   const dx=w.x-ux;if(dx>R1||dx<-R1)continue;
   const dy=w.y-uy;if(dy>R1||dy<-R1)continue;
   if(w.team!==team&&w.custody!==team)continue;
   const d0=dist(u,w);if(d0>R1)continue;
   if(w===u||w.dead||w.zombie||!w.injury||w.editorRemoved)continue;
   if(skip&&skip[w.id]>this.time)continue;
   if(w.draggedBy!=null||w.lifted)continue;
   const need=this.careNeed(u,w);if(!need)continue;
   /* The wheat 7.30.2 (cry.js): a mate he knows is down, seen, heard or told of. */
   if(this.knowsCasualty&&!this.knowsCasualty(u,w))continue;
   if(this.helperComing(w))continue;
   if(!this.careNow(need,u))continue;
   const at=this.casualtyPlace?this.casualtyPlace(u,w):w;if(!at)continue;
   const d=at===w?d0:dist(u,at);if(d>R)continue;
   const s=(need==='cpr'||need==='shock'?34:need==='recovery'||need==='npa'?30:need==='seal'||need==='needle'?26:need==='traction'||need==='binder'?12:need==='carry'?2:6)-d*.4+(u.weapon==='MEDIC'?6:0);
   if(s>score){score=s;best=w;}
  }
  return best;
 }
 for(const w of this.units){
  if(w===u||w.dead||w.zombie||!w.injury||w.editorRemoved||w.team!==u.team&&w.custody!==u.team)continue;
  if(skip&&skip[w.id]>this.time)continue;
  if(w.draggedBy!=null||w.lifted)continue;
  const d0=dist(u,w);if(d0>(MED.evac.search||26)*1.5)continue;
  const need=this.careNeed(u,w);if(!need)continue;
  if(this.knowsCasualty&&!this.knowsCasualty(u,w))continue;
  if(this.helperComing(w))continue;
  if(!this.careNow(need,u))continue;
  const at=this.casualtyPlace?this.casualtyPlace(u,w):w;if(!at)continue;
  const d=at===w?d0:dist(u,at);if(d>(MED.evac.search||26))continue;
  const s=(need==='cpr'||need==='shock'?34:need==='recovery'||need==='npa'?30:need==='seal'||need==='needle'?26:need==='traction'||need==='binder'?12:need==='carry'?2:6)-d*.4+(u.weapon==='MEDIC'?6:0);
  if(s>score){score=s;best=w;}
 }
 return best;
};
P.casualtyCare=function(u     ){
 const busy=base.care.call(this,u);
 if(busy)return true;
 if(!u||!u.alive||u.zombie||!u.vitals||u.incapacitated||u.dragging!=null||u.treating!=null)return false;
 /* In reach of somebody who needs more than a dressing: give it. */
 if(this.time<(u.injuryCareAt||0))return false;
 u.injuryCareAt=this.time+1.5;
 const patient=this.findCasualty(u);
 if(!patient||patient===u)return false;
 const need=this.careNeed(u,patient);
 if(!need||!this.careNow(need,u))return false;
 if(dist(u,patient)>(MED.evac.reach||1.6)){
  /* (On sight 7.395) not out of a fight, nor out of a push: the same two rules medical.js keeps for going to a casualty,
     or this layer sent him and that one called him back, every second or two */
  if(this.onSightHas?.(u)&&(this.forcedMan?.(u)||this.contactThreat(u,undefined,true)))return false;
  if(!u.manual)u.commitUntil=0;
  /* 7.33 (cry.js casualtyPlace): to where he believes the man is, and searching there */
  const at=this.casualtyPlace?this.casualtyPlace(u,patient):patient;
  if(!at)return false;
  this.assignTactical?.(u,{x:at.x,y:at.y},(at.searching?'Searching for ':u.weapon==='MEDIC'?'Medic moving to ':'Moving to ')+(this.ensurePerson?.(patient)?.name||patient.squad));
  if(u.path&&u.path.length)u.errand={until:this.time+4,at:{x:at.x,y:at.y},why:u.intent,care:patient.id};
  else if(at!==patient&&this.casualtySeekSkip){this.casualtySeekSkip(u,patient);return false;}
  return true;
 }
 if(need==='carry'){
  /* The carry is medical.js's: which way, by whom, to where. */
  if(base.beginDrag.call(this,u,patient)){if(patient.alive){patient.path=[];patient.intent='Being carried back';}return true;}
  return false;
 }
 return this.startSpecialCare(u,patient,need);
};
/* Before he is moved, what will kill him on the way is seen to: the airway, the breath, the splint. */
P.beginDrag=function(u     ,patient     ){
 const need=patient&&patient.injury?this.careNeed(u,patient):null;
 if(need&&need!=='carry'&&need!=='morphine'&&this.careNow(need,u)&&dist(u,patient)<=(MED.evac.reach||1.6)+.4)return this.startSpecialCare(u,patient,need);
 return base.beginDrag.call(this,u,patient);
};
/* Nobody walks on a broken leg with an arm over a shoulder, or goes over a man's shoulders with a broken
   back or pelvis. */
P.carryMethod=function(u     ,patient     ,to     ){
 let m=base.carry.call(this,u,patient,to);
 const I=patient&&patient.injury;
 if(!I)return m;
 const legs=(I.limbs.lLeg>=.9?1:0)+(I.limbs.rLeg>=.9?1:0);
 const femur=I.bones.some((b     )=>b.bone==='femur'&&!b.splinted);
 const fragile=I.pelvis||I.spine||femur;
 if(m==='support'&&(legs>=1&&!(legs===1&&I.bones.every((b     )=>b.splinted||b.bone!=='femur'&&b.bone!=='knee'))||I.pelvis||I.spine))
  m=this.findCarryPartner&&this.findCarryPartner(u,patient)?'pair':fragile?'drag':'fireman';
 if(m==='fireman'&&fragile)m='drag';
 return m;
};
/* Who goes to the rows first. */
P.triageOf=function(u     ){
 const t=base.triage?base.triage.call(this,u):'delayed';
 const I=u.injury;
 if(!I||u.dead)return t;
 if(I.chest&&(I.chest.tension||I.chest.open&&!I.chest.sealed))return'urgent';
 if(!this.conscious(u)&&I.tbi>.3)return'urgent';
 if(I.pelvis||I.bones.some((b     )=>b.bone==='femur'))return t==='minor'?'delayed':t;
 return t;
};

/* ---- the heart, and the blast ---------------------------------------------------------------------------------- */

if(base.heart)P.heartTarget=function(u     ,h     ){
 const r=base.heart.call(this,u,h);
 const I=u.injury;
 if(I&&I.bones.length&&r&&!u.incapacitated){
  const H=S.heartModel,extra=Math.min(H?H.stress.painCap*.6:20,I.pain*(H?H.stress.pain:22)*.6);
  r.value=clamp(r.value+extra,26,h.max);r.fear+=extra;
  if(extra>10&&r.why==='resting')r.why='in pain';
 }
 return r;
};
/* The wave through his head: out, by how hard it was, as well as stunned. */
if(base.blastBody)P.applyBlastBody=function(u     ,p     ,e     ,wasDead     ){
 const r=base.blastBody.call(this,u,p,e,wasDead);
 if(!wasDead&&!u.dead&&u.injury&&e&&e.overpressure){
  const O=INJ.out.blast,k=clamp((e.overpressure-O.from)/(O.to-O.from),0,1);
  if(k>0&&this.injuryRandom()<O.p[0]+(O.p[1]-O.p[0])*k){
   this.knockOut(u,this.injuryLog(O.median*(1+k*2.5),O.spread),'knocked out by the blast',.12+.4*k);
   u.injury.tbi=Math.max(u.injury.tbi,.06+.3*k);
  }
 }
 return r;
};

/* ---- what the campaign is told -------------------------------------------------------------------------------- */

P.injurySummary=function(u     ){
 const I=u.injury;if(!I)return null;
 const any=I.bones.length||I.amputation||I.tbi>.05||I.chest||I.knockouts;
 if(!any)return null;
 return{bones:I.bones.map((b     )=>({bone:b.bone,side:b.side,joint:b.joint,shattered:b.shattered,cord:!!b.cord,splinted:b.splinted,count:b.count||null})),
  amputation:I.amputation?{region:I.amputation.region,side:I.amputation.side}:null,
  tbi:Math.round(I.tbi*100)/100,knockouts:I.knockouts,chest:I.chest?(I.chest.tension?'tension':'open'):null};
};
if(base.severity)P.campaignSeverity=function(u     ){
 let s=base.severity.call(this,u);
 const I=u.injury;if(!I)return s;
 const rank     ={light:1,serious:2,critical:3};
 const up=(x     )=>{if(!s||rank[x]>rank[s])s=x;};
 if(I.amputation||I.spine&&I.bones.some((b     )=>b.cord))up('critical');
 if(I.pelvis||I.bones.some((b     )=>b.bone==='femur'||b.joint||b.shattered)||I.tbi>.35)up('serious');
 else if(I.bones.length||I.tbi>.12)up('light');
 if(I.chest&&I.chest.tension&&!I.chest.decompressed)up('critical');
 return s;
};
if(base.outcome)P.campaignOutcome=function(){
 const out=base.outcome.call(this);
 if(!out||!out.soldiers)return out;
 for(const rec of out.soldiers){
  const e=this.campaign&&this.campaign.fielded.find((f     )=>f.id===rec.id);
  const u=e?this.unitById(e.unit):null;
  if(!u)continue;
  const s=this.injurySummary(u);
  if(s)rec.injuries=s;
 }
 if(this.injuryUse)out.injuryUse={...this.injuryUse};
 if(this.injuryUse&&out.expenditure)for(const [k,n] of Object.entries(this.injuryUse))if(k==='splint')out.expenditure.splint=Math.max(out.expenditure.splint||0,Math.round(n       ));
 return out;
};

/* ---- words, for the interface ------------------------------------------------------------------------------------ */

P.injuryWords=function(u     ){
 const I=u&&u.injury;if(!I)return[];
 const out=[];
 if(!u.dead){
  const why=this.unconsciousWhy(u);
  if(why)out.push(why.replace(/^unconscious: /,'UNCONSCIOUS — ')+(I.out?' ('+Math.max(0,Math.round(I.out.until-this.time))+' s)':''));
  else if(this.confused(u))out.push('Dazed: just come round');
 }
 if(I.amputation)out.push('Traumatic amputation, '+(I.amputation.side==='L'?'left ':'right ')+(I.amputation.region==='legs'?'leg ':'arm ')+I.amputation.site);
 for(const b of I.bones)out.push(this.boneWords(b).replace(/^./,(c     )=>c.toUpperCase())+(b.splinted?' (splinted)':''));
 if(I.chest)out.push(I.chest.tension&&!I.chest.decompressed?'Tension pneumothorax'+(this.time<I.chest.tensionAt?' developing':''):I.chest.open&&!I.chest.sealed?'Sucking chest wound':'Chest wound, sealed'+(I.chest.decompressed?', decompressed':''));
 if(I.tbi>.12&&!u.dead)out.push('Head injury');
 if(I.airway==='recovery'||I.airway==='npa')out.push(I.airway==='npa'?'Airway in':'In the recovery position');
 if(!u.dead&&I.mobility!=='walk')out.push(I.mobility==='crawl'?'Can only crawl':I.mobility==='arms'?'Can only drag himself':'Cannot move himself');
 if(!u.dead&&I.pain>.5)out.push(this.time<I.reliefUntil?'In pain (morphine)':'In severe pain');
 return out;
};

/* ---- the campaign: weeks to mend, and men it finishes ------------------------------------------------------------- */

const C=root.CinderCampaign;
if(C){
 C.injuryModel=INJ;
 /* Weeks out for what was broken or hit, and the chance it ends his soldiering. */
 C.injuryRecovery=function(inj     ,rng     ){
  if(!inj)return{weeks:0,invalid:false,words:[]};
  const r=rng||Math.random;
  let weeks=0,inval=0;const words=[];
  for(const b of inj.bones||[]){
   const m=INJ.mend[b.bone]||[4,8];
   weeks=Math.max(weeks,Math.round(m[0]+r()*(m[1]-m[0])+(b.shattered?3:0)));
   const p=b.joint?(INJ.invalid[b.bone]||.12):b.bone==='femur'&&b.shattered?INJ.invalid.femurShattered:b.bone==='spine'?(b.cord?INJ.invalid.spine:.15):INJ.invalid[b.bone]||0;
   inval=1-(1-inval)*(1-p);
   words.push(b.joint?b.bone+' joint':b.bone);
  }
  if(inj.amputation){const m=INJ.mend.amputation;weeks=Math.max(weeks,Math.round(m[0]+r()*(m[1]-m[0])));inval=1-(1-inval)*(1-INJ.invalid.amputation);words.push('amputation');}
  if(inj.tbi>.05){
   const row=INJ.tbiWeeks.find(([t]     )=>inj.tbi<=t)||INJ.tbiWeeks[INJ.tbiWeeks.length-1];
   weeks=Math.max(weeks,row[1]);
   if(inj.tbi>.6)inval=1-(1-inval)*(1-INJ.invalid.skull);
   words.push('head injury');
  }
  return{weeks,invalid:r()<inval,words};
 };
 C.extend({
  onOutcome(c     ,outcome     ,report     ,rng     ){
   const by=new Map(c.roster.map((s     )=>[s.id,s]));
   for(const rec of outcome.soldiers||[]){
    if(!rec.injuries)continue;
    const s     =by.get(rec.id);if(!s)continue;
    (s.injuries??=[]).push({operation:report.operation,...rec.injuries});
    if(s.state!=='WOUNDED'&&s.state!=='FIT')continue;
    const r=C.injuryRecovery(rec.injuries,rng);
    if(!r.weeks)continue;
    /* A man who walked off the field with a broken wrist is still out for six weeks. */
    if(s.state==='FIT'){s.state='WOUNDED';s.outFor=0;(report.wounded??=[]).push(s.name+' (injured)');}
    if(!s.invalided){
     s.outFor=Math.max(s.outFor||0,r.weeks);
     if(r.invalid){s.invalided=true;s.outFor=999;(report.invalided??=[]).push(s.name);}
    }
    (report.injuries??=[]).push({name:s.name,id:s.id,weeks:s.invalided?null:s.outFor,what:r.words.join(', ')});
   }
  }
 });
}
})(typeof globalThis!=='undefined'?globalThis:this);
