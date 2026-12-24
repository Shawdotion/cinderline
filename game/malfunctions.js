/* GENERATED from src/malfunctions.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Landfall 3.2 — things that go wrong that nobody meant.

   A fight is full of them, and they are not the enemy's doing. A rifle that has fired two hundred rounds
   in sand stops; a man whose heart is at a hundred and eighty drops the magazine he is trying to fit; a
   runner catches his boot on rubble in the dark and goes down; a grenade does not go off; a radio's
   battery goes flat at the worst moment; a lorry sinks to its axles in soft sand. Each of these is a rate,
   worked out from what is actually true — the weapon, how dirty it is, the ground, the weather, how the man
   is — and each is dealt with the way men deal with it.

   STOPPAGES. Every weapon has a rate of stoppages per round, the way they are measured on trials, and the
     field multiplies it: fouling from the rounds already fired, sand and grit (the beach, the dry country,
     lying in it), rain and mud, cold grease; a pistol limp-wristed or a pump short-stroked by a man whose
     hands are shaking. A rifle's stoppage is usually a failure to fire, a failure to feed or a case caught
     in the ejection port — tap, rack, back on — and sometimes a double feed, which means the magazine out,
     the working parts locked back, clearing it and starting again; now and then something breaks and the
     rifle is done. A machine gun's belt stops. A launcher misfires and has to be held on the target while
     it might still go before anybody touches it. How long any of it takes is his hands (handling, and his
     heart rate). While it lasts he cannot fire it: he calls "STOPPAGE!" so the others cover, and if the
     enemy is on top of him he goes to his pistol (combat-options.js does that for anything that has his
     rifle out of action), and to his pistol for good if the rifle is broken.
   A MACHINE GUN'S BARREL gets hot in long bursts; past a point it has to be changed, and it is.
   A MAGAZINE FUMBLED. A man changing magazines with his heart racing sometimes drops it — it is in the
     dirt, and he reaches for another.
   A MAN WHO TRIPS. Running or sprinting over rubble, soft sand, mud or wire, in the dark, tired, carrying a
     gun: now and then a man goes down, and gets up a moment later — and once in a while not quite right.
   A DUD. Now and then a grenade does not go off.
   A FLAT BATTERY. A section commander's radio sometimes dies and is off the net until he has changed it.
   BOGGED. A wheeled vehicle, and now and then a tracked one, sinks in soft sand or mud and has to rock
     itself out — or be towed (field-repair.js).

   The dice are the simulation's own, but drawn from a hash of the man, the moment and the kind of thing,
   not from the combat stream: asking whether something goes wrong never moves where the next round goes. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const baseShoot=P.shoot,baseReload=P.reloadWeapon,baseStep=P.step,baseThink=P.thinkUnit,baseChoose=P.chooseWeapon,
 baseDetonate=P.detonateGrenade,baseLink=P.radioLink,baseDrive=P.driveVehicle,baseMove=P.movementFactor;

const MISHAP     ={
 /* Mean rounds between stoppages, clean, by weapon. */
 mrbs:{m4a1:1800,ak74:4200,ak103:4000,mp5:2400,m9:1600,shotgun:900,m110:1500,svd:2600,sniper338:3200,
  m249:700,m240b:1900,pkm:2600,gl40:600,launcher:90,rpg7:70,
  /* Living 1, police-arms.js: the duty pistol, the patrol rifle, the pump gun, a townsman's deer rifle (EST). */
  glock17:5000,ar15p:1800,r870:2500,hunting308:3000},
 /* What the field does to it. */
 fouling:{perRound:1/550,sand:.012,weight:2.6},
 env:{sand:2.3,mud:1.4,rain:1.35,cold:1.25,prone:1.3},
 /* A pistol limp-wristed, a pump short-stroked: the man's hands, from about a hundred and fifty. */
 user:{from:150,per:50,weapons:['m9','shotgun','glock17','r870']},
 /* The kinds, by class: [name, share, seconds to clear (lo, hi), broken]. */
 kinds:{
  rifle:[['failure to fire',.36,1.8,3],['failure to feed',.26,2,3.2],['a case in the ejection port',.2,2.2,3.6],['a double feed',.15,6,11],['a broken extractor',.03,0,0,true]],
  pistol:[['failure to fire',.4,1.5,2.6],['a case in the slide',.35,1.8,3],['a double feed',.22,5,9],['a broken extractor',.03,0,0,true]],
  mg:[['the belt has stopped',.55,4,8],['failure to fire',.25,3,5],['a double feed',.17,7,12],['a broken part',.03,0,0,true]],
  shotgun:[['short-stroked',.6,1.4,2.4],['failure to fire',.35,1.6,2.8],['a broken part',.05,0,0,true]],
  tube:[['a misfire',1,12,18]],
  gl:[['failure to fire',1,2,3.5]]
 },
 /* The machine gun's barrel: when it has to come off, on barrelHeat's scale, and how long the change takes. (Gunsmoke
    7.405) Its heat is barrels.ts's, in degrees; perRound and cool are the old count, kept for S.barrelModel.on false. */
 barrel:{perRound:.0065,cool:.02,change:.92,seconds:[7,11]},
 /* A fumbled magazine: from this heart rate, this likely at most. */
 fumble:{from:150,per:260,max:.22,extra:1.6},
 /* Tripping: a chance per second of running, by what is under his feet, and what makes it likelier (The lines 7.26.1).
    The ground carries it: a made surface (a road, a track, a floor) has almost nothing to catch a foot; open country a
    tussock or a hole now and then; rubble, mud, wire and soft sand catch feet all the time. Before, every ground but
    those four tripped a man at the rubble rate's third (.0025 a second, one fall in about 7 minutes of running, so a
    section on a training run went down 135 times in half an hour). EST, the shape and not data: country about one
    fall in 60 km of running, a made surface one in 300 km; the four broken grounds as they were. A man with nothing in
    his hands (light) has his arms to catch himself with. */
 trip:{ground:{made:.000012,country:.00006,rubble:.0075,sand:.00425,mud:.005,wire:.0065},night:1.8,load:1.4,light:.5,tired:1,heart:1.5,down:[1.1,2.2],hurt:.04,broken:.1},
 dud:{FRAG:.02,HE:.02,SMOKE:.01,FLASH:.015,WP:.02},
 /* A flat battery: a chance per minute for a man carrying a radio, and how long he is off the net. */
 radio:{perMinute:.012,off:[45,120]},
 /* Bogging, a chance per second in soft ground: wheeled, tracked; how long rocking it out takes. A vehicle class can carry
    its own factor on it (`bog`): an amphibian is built to climb out of the surf onto soft sand (Shores 5.9). */
 bog:{wheeled:.012,tracked:.0025,turning:1.6,rock:[40,130]}
};
S.mishapModel=MISHAP;

function hash(n     ){n=Math.imul(n^0x9e3779b9,2654435761)>>>0;n^=n>>>15;n=Math.imul(n,2246822519)>>>0;n^=n>>>13;return n>>>0;}
/* One draw for one man, one moment, one kind of thing — the combat stream is left alone. */
P.mishapDraw=function(u     ,salt     ,k     ){
 const id=u&&u.id!=null?(typeof u.id==='number'?u.id:hash(String(u.id).split('').reduce((a,c)=>a*31+c.charCodeAt(0)|0,7))):0;
 return hash((id*7919)^(Math.floor(this.time*30)*104729)^(salt*65537)^((k||0)*2246822519)^((this.operationSeed||1)*31))/4294967296;
};
const classOf=(sim     ,u     )=>{
 const g=globalThis.CinderRagdoll?globalThis.CinderRagdoll.gunOf(u.weapon,u.weaponId):null;
 const id=u.weaponId||'';
 if(id==='shotgun')return'shotgun';
 /* By the gun's report where it says (Living 1, police-arms.js). */
 if(S.policeModel&&S.policeModel.on&&S.weaponProfiles[id]&&S.weaponProfiles[id].report==='shotgun')return'shotgun';
 if(id==='gl40')return'gl';
 if(u.weapon==='AT'||id==='launcher'||id==='rpg7')return'tube';
 if(u.weapon==='MG'||g&&g.cls==='mg')return'mg';
 if(u.weapon==='PISTOL'||id==='m9')return S.weaponProfiles[id]&&S.weaponProfiles[id].revolver?'revolver':'pistol';   // pistols.js
 return'rifle';
};

/* ---- the ground under him ------------------------------------------------------------------------------- */

P.groundKind=function(x     ,y     ){
 if(this.shoreAt){const g=this.shoreAt(x,y);if(g)return g;}
 for(const z of this.zones||[]){
  if(Math.hypot(z.x-x,z.y-y)>=z.r)continue;
  if(z.type==='rubble'||z.type==='mud'||z.type==='wire'||z.type==='sand')return z.type;
 }
 const b=this.biome&&this.biome.key;
 return b==='arid'?'dust':null;
};

/* ---- stoppages -------------------------------------------------------------------------------------------- */

P.stoppageChance=function(u     ){
 const M     =MISHAP,id=u.weaponId||'m4a1';
 const mrbs=M.mrbs[id]||(u.weapon==='MG'?800:2000);
 const ground=this.groundKind(u.x,u.y);
 let f=1+(u.fouling||0)*M.fouling.weight;
 if(ground==='sand'||ground==='surf'||ground==='dust')f*=M.env.sand;
 else if(ground==='mud')f*=M.env.mud;
 if(this.weather==='RAIN'||this.weather==='STORM')f*=M.env.rain;
 if(this.biome&&this.biome.key==='winter')f*=M.env.cold;
 if(u.posture==='prone'&&(ground==='sand'||ground==='dust'||ground==='mud'))f*=M.env.prone;
 if(M.user.weapons.includes(id))f*=1+clamp(((u.bpm||0)-M.user.from)/M.user.per,0,1.5);
 if(u.weapon==='MG'&&(u.barrelHeat||0)>.7)f*=2;
 return f/mrbs;
};
P.startStoppage=function(u     ,kind     ,k     ){
 const [name,,lo,hi,broken]=kind;
 const why=broken?'the rifle is out of action: '+name:name;
 u.stoppage={name,broken:!!broken,since:this.time,slot:u.activeSlot||'primary',kind:k};
 this.stats.stoppages=(this.stats.stoppages||0)+1;
 const p=this.ensurePerson?this.ensurePerson(u):null;
 if(p){p.stoppages=(p.stoppages||0)+1;this.recordPersonal?.(u,'Stoppage: '+name+'.');}
 if(broken){
  u.reloadUntil=Infinity;u.primaryBroken=u.activeSlot!=='secondary';
  u.intent='Weapon out of action: '+name;
  /* To his pistol, if he has one, for the rest of it. */
  if(u.primaryBroken&&u.sidearm&&this.switchWeapon)this.switchWeapon(u,'secondary');
 }else{
  const t=(lo+this.mishapDraw(u,11,k)*(hi-lo))*(this.handlingFactor?this.handlingFactor(u):1);
  u.reloadUntil=Math.max(u.reloadUntil||0,this.time+t);
  u.stoppage.until=u.reloadUntil;
  u.burstRemaining=0;u.aimTarget=null;
  u.intent=(k==='tube'?'Misfire: holding it on the target':'Stoppage: clearing it')+' — '+name;
 }
 /* He says so, so the others keep firing while he is out of it. */
 const sec=this.sectionAI&&this.sectionAI[u.squad];
 if(sec&&this.shout)this.shout(sec,u,k==='tube'?'MISFIRE!':'STOPPAGE!','priority');
 this.sound?.('click',u);
};
P.shoot=function(u     ,target     ){
 if(!u||u.zombie||u.vehicle)return baseShoot.call(this,u,target);
 const before=this.stats.shots;
 baseShoot.call(this,u,target);
 if(this.stats.shots<=before||u.drillTarget)return;
 /* The round went. Fouling, heat, and whether the next one will. */
 u.fouling=clamp((u.fouling||0)+MISHAP.fouling.perRound,0,3);
 const BM=S.barrelModel;
 if(BM&&BM.on)this.barrelRound(u);
 else if(u.weapon==='MG')u.barrelHeat=clamp((u.barrelHeat||0)+MISHAP.barrel.perRound,0,1.2);
 if(u.weapon==='MG'&&u.barrelHeat>=MISHAP.barrel.change&&u.rounds>0){
  const B=MISHAP.barrel,t=(B.seconds[0]+this.mishapDraw(u,13,0)*(B.seconds[1]-B.seconds[0]))*(this.handlingFactor?this.handlingFactor(u):1);
  u.reloadUntil=Math.max(u.reloadUntil||0,this.time+t);u.burstRemaining=0;
  if(BM&&BM.on)this.barrelChange(u);else u.barrelHeat=.25;
  u.stoppage={name:'changing the barrel',broken:false,since:this.time,until:u.reloadUntil,kind:'barrel'};
  u.intent='Changing the barrel: it is too hot to go on';
  const sec=this.sectionAI&&this.sectionAI[u.squad];
  if(sec&&this.shout)this.shout(sec,u,'CHANGING BARREL!','priority');
  return;
 }
 if(this.mishapDraw(u,7,this.stats.shots)>=this.stoppageChance(u))return;
 const k=classOf(this,u),list=MISHAP.kinds[k]||MISHAP.kinds.rifle;
 let r=this.mishapDraw(u,9,this.stats.shots),pick=list[list.length-1];
 for(const kind of list){if(r<kind[1]){pick=kind;break;}r-=kind[1];}
 this.startStoppage(u,pick,k);
};
/* A broken rifle stays broken: he does not keep going back to it. */
if(baseChoose)P.chooseWeapon=function(u     ){
 if(u&&u.primaryBroken&&u.activeSlot==='secondary')return;
 return baseChoose.call(this,u);
};

/* ---- a magazine fumbled --------------------------------------------------------------------------------- */

if(baseReload)P.reloadWeapon=function(u     ){
 const had=u.rounds,mags=u.magazines?u.magazines.length:null;
 baseReload.call(this,u);
 if(this._fumbling||u.vehicle||u.zombie||!(u.reloadUntil>this.time))return;
 /* Fixes 6.7.6 (S.fumbleModel, hands.js): a change the hands model times in phases already has its fumble, the reach
    at the well against the well's tolerance and the grip that fear loosens; the die is not rolled on top of it. A belt,
    a launcher or a revolver, which it does not phase, keep this die as their one fumble. */
 if(S.fumbleModel&&S.fumbleModel.on===true&&S.handsPhased&&S.handsPhased(this,u))return;
 const F=MISHAP.fumble,p=clamp(((u.bpm||0)-F.from)/F.per,0,F.max);
 if(!(p>0)||this.mishapDraw(u,17,Math.floor(this.time))>=p)return;
 /* In the dirt: that magazine is gone, and he reaches for another. */
 const lost=u.rounds;u.rounds=0;
 this._fumbling=true;
 try{baseReload.call(this,u);}finally{this._fumbling=false;}
 u.reloadUntil=(u.reloadUntil||this.time)+F.extra;u.cooldown=Math.max(u.cooldown||0,u.reloadUntil-this.time);
 u.intent='Fumbled the magazine: reaching for another';
 this.stats.fumbles=(this.stats.fumbles||0)+1;
 this.recordPersonal?.(u,'Dropped a magazine with '+lost+' rounds in it.');
 void had;void mags;
};

/* ---- grenades that do not go off, radios that die, vehicles that sink ------------------------------------- */

if(baseDetonate)P.detonateGrenade=function(g     ){
 const p=MISHAP.dud[g.kind]||0;
 if(p&&!g.dudChecked){
  g.dudChecked=true;
  /* A grenade a man has picked up or kicked (devices.js) keeps the draw of where it first lay and whose it was: a dud is
     the fuze's, not whoever holds it. (A dud on seed 41, thrown back three times by three levels, became somebody else's
     grenade somewhere else, drew again and went off every time.) Nobody moves a grenade with Close Quarters off. */
  const K=g._dudKey,ow=K?K.owner:g.owner,owner=ow!=null?this.entity(ow):null;
  if(this.mishapDraw(owner||{id:0},19,K?K.k:Math.floor((g.x||0)*10+(g.y||0)*7))<p){
   g.dud=true;
   this.stats.duds=(this.stats.duds||0)+1;
   this.log('GRENADE','A grenade did not go off.');
   return;
  }
 }
 return baseDetonate.call(this,g);
};
if(baseLink)P.radioLink=function(from     ,to     ){
 const link=baseLink.call(this,from,to);
 if(!link||link.kind==='voice')return link;
 if(from&&this.time<(from.radioDeadUntil||0)||to&&this.time<(to.radioDeadUntil||0))return null;
 return link;
};
if(baseDrive)P.driveVehicle=function(v     ,dt     ){
 /* (the chassis 7.26) a vehicle on its wheels or tracks bogs by the ground under them (chassis-ground.ts: Bekker's soil;
    vehicle-drive.js rocks it out and then waits for a tow), never by this draw, which stands for that where nothing
    models it */
 if(v&&this.chassisBody&&this.chassisBody(v)){if(v.bogged)v.bogged=null;return baseDrive.call(this,v,dt);}
 if(v&&v.bogged){
  if(this.time<v.bogged.until){v.path=[];v.intent='Bogged: rocking it out';return;}
  v.bogged=null;this.log('VEHICLE',(this.vehicleClass?this.vehicleClass(v).name:'A vehicle')+' is out of the soft ground.');
 }
 const x=v.x,y=v.y,a=v.angle||0;
 baseDrive.call(this,v,dt);
 const moved=Math.hypot(v.x-x,v.y-y);
 if(!(moved>1e-3))return;
 const ground=this.groundKind(v.x,v.y);
 if(ground!=='sand'&&ground!=='mud'&&ground!=='surf')return;
 const cls=this.vehicleClass?this.vehicleClass(v):{};
 const B=MISHAP.bog,turn=Math.abs(CinderDMath.atan2(CinderDMath.sin((v.angle||0)-a),CinderDMath.cos((v.angle||0)-a)))/Math.max(1e-3,dt)>.25;
 const rate=(cls.wheeled?B.wheeled:B.tracked)*(turn?B.turning:1)*(ground==='surf'?1.5:1)*(cls.bog??1);
 if(this.mishapDraw(v,23,Math.floor(this.time))<rate*dt){
  v.bogged={until:this.time+B.rock[0]+this.mishapDraw(v,29,0)*(B.rock[1]-B.rock[0]),since:this.time,ground};
  v.path=[];
  this.log('VEHICLE',(cls.name||'A vehicle')+' has bogged in the '+(ground==='surf'?'surf':ground)+'.');
 }
};

/* ---- every step: the runners, the radios, the barrels --------------------------------------------------- */

P.step=function(dt     ){
 baseStep.call(this,dt);
 if(!(dt>0)||this.result)return;
 const T=MISHAP.trip,night=this.timeOfDay==='night';
 const minute=Math.floor(this.time/60),newMinute=minute!==this._mishapMinute;this._mishapMinute=minute;
 for(const u of this.units){
  if(!u.alive||u.zombie||u.vehicle||u.editorRemoved||u.drillTarget)continue;
  /* Barrels cool; a cleared stoppage is cleared. */
  if(u.barrelHeat)this.barrelCools?this.barrelCools(u,dt):u.barrelHeat=Math.max(0,u.barrelHeat-MISHAP.barrel.cool*dt);
  if(u.stoppage&&!u.stoppage.broken&&this.time>=(u.stoppage.until||0))u.stoppage=null;
  /* Lying in sand works grit into everything. */
  if(u.posture==='prone'&&(u.x<0||this.groundKind(u.x,u.y)==='sand'))u.fouling=clamp((u.fouling||0)+MISHAP.fouling.sand*dt,0,3);
  /* A radio's battery. */
  if(newMinute&&this.commandNet&&(this.commandNet.squads?.[u.squad]?.leader===u.id)&&!(this.time<(u.radioDeadUntil||0))&&
   this.mishapDraw(u,31,minute)<MISHAP.radio.perMinute){
   u.radioDeadUntil=this.time+MISHAP.radio.off[0]+this.mishapDraw(u,37,minute)*(MISHAP.radio.off[1]-MISHAP.radio.off[0]);
   this.log('COMMS',(this.callsign?this.callsign(u):'A section commander')+' is off the net: a flat battery.');
  }
  /* Tripping. */
  if(this.time<(u.trippedUntil||0))continue;
  const pace=u.slotPace||u.pace;
  if(!(u.path&&u.path.length)||u.posture==='prone'||(pace!=='run'&&pace!=='sprint'))continue;
  const g=this.groundKind(u.x,u.y);
  const G=T.ground,under=g==='rubble'?G.rubble:g==='sand'||g==='surf'?G.sand:g==='mud'?G.mud:g==='wire'?G.wire:
   this.onRoad&&this.onRoad(u.x,u.y)?G.made:G.country;
  let rate=under*(pace==='sprint'?1.6:1)*
   (night&&!u.nightSight?T.night:1)*(u.noFirearm?T.light:(u.weapon==='MG'||u.weapon==='AT')?T.load:1)*(1+(u.fatigue||0)*T.tired)*((u.bpm||0)>175?T.heart:1);
  const p=this.ensurePerson?this.ensurePerson(u):null;
  if(p&&p.skills&&p.skills.fieldcraft!=null)rate*=1.3-p.skills.fieldcraft*.6;
  if(this.mishapDraw(u,41,0)<rate*dt){
   u.trippedUntil=this.time+T.down[0]+this.mishapDraw(u,43,0)*(T.down[1]-T.down[0]);
   u.tripHeld=u.path.slice();u.path=[];u.posture='prone';
   u.intent='Tripped and went down';
   this.stats.trips=(this.stats.trips||0)+1;
   /* When it hurts, it is the ankle going over: a closed injury, through the seam the contact model uses to name a
      blow's site (injuries.js, medical.js: this._woundCtx). It cuts no vessel (a graze at most) and breaks the ankle
      only now and then; most are sprains. Before, it was rolled as an open wound to the leg: the injury model read
      162 J into it and broke a thigh or shin about one time in three (which bleeds inside), and the bleeding model
      opened an artery about one time in thirty, and men bled to death from a trip (7.26.1). */
   if(this.mishapDraw(u,47,0)<T.hurt&&this.addWound){
    const outer=this._woundCtx,broke=this.mishapDraw(u,53,0)<T.broken;
    this._woundCtx={site:'ankle',side:this.mishapDraw(u,59,0)<.5?'L':'R',bone:broke,vessel:'capillary'};
    try{this.addWound(u,'legs',.18,'fall',0,null);}finally{this._woundCtx=outer||null;}
    this.recordPersonal?.(u,broke?'Broke an ankle going over at a run.':'Went over on an ankle running.');
   }
  }
 }
};
/* While he is down from a trip he is getting up, and nothing else; then back on the way he was going. */
P.thinkUnit=function(u     ){
 if(u&&u.trippedUntil!=null){
  if(this.time<u.trippedUntil&&u.alive){u.path=[];u.posture='prone';u.intent='Tripped: getting up';return;}
  if(u.tripHeld){if(!u.path.length)u.path=u.tripHeld;u.tripHeld=null;}
  u.trippedUntil=null;
 }
 return baseThink.call(this,u);
};
/* Wading and soft sand are slow going (the beach, landing.js, says where they are). */
if(baseMove)P.movementFactor=function(u     ){
 const f=baseMove.call(this,u);
 if(!u||u.vehicle)return f;
 const g=this.shoreAt?this.shoreAt(u.x,u.y):null;
 return g==='surf'?f*.45:g==='sand'?f*.82:f;
};

/* For the interface. */
P.mishapReport=function(u     ){
 if(!u)return null;
 const s=u.stoppage;
 return{stoppage:s?{name:s.name,broken:!!s.broken,left:s.broken?null:Math.max(0,Math.round(((s.until||this.time)-this.time)*10)/10),kind:s.kind}:null,
  fouling:Math.round((u.fouling||0)*100)/100,barrel:u.weapon==='MG'?Math.round((u.barrelHeat||0)*100):null,
  radio:this.time<(u.radioDeadUntil||0)?Math.round(u.radioDeadUntil-this.time):null,
  tripped:this.time<(u.trippedUntil||0)};
};
})();
