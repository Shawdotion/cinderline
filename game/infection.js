/* GENERATED from src/infection.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 1, area A — infection (LIVING-PLAN §8.3 A; precinct.md §2.3).

   A BITE IS TEETH AGAINST WHAT COVERS THE PART. A human incisal bite peaks at about 325-382 N (Waltimo & Könönen
   1995), a few joules of work over the tooth's travel; the stab standard tests at 24-43 J, and twenty aramid plies are
   far beyond a jaw. So soft armour stops teeth where it covers. But the vest covers the trunk, and of 892 human bites
   in New York in 1977, 61.2 % were to the upper limb, the hand most of all (Marr, Beck & Lugo 1979). The neck and the
   face are open. Clothing changes a bite (Peckmann & Kristiansen 2010). Where the attack lands is melee.js's (the
   exchange is kept until the grapple is physical, LIVING-PLAN §9.4); which part of that, and what covers it, is here:
   bare skin breaks nine times in ten, a shirt sleeve seven, a jacket between four and five, leather a quarter, an
   aramid sleeve almost never, a vest's panel and a plate never (EST, precinct.md §2.3). Skin that holds is a crush, and nothing more. A
   jaw that is broken (zbody.js) closes on nothing: it grabs, it cannot bite. Hands that cannot grip cannot hold.

   THE TURN (FICTION; S.livingParams.turnClock, the one invented number everything else turns on). A living person
   whose skin was broken is exposed. He turns after a log-normal clock, median 20 minutes, σ 0.8 (5-95 % between 5
   and 75 minutes), drawn once from his own dice; shortened by dose (another bite, a bite to the neck or the face) and
   by blood lost. Signs a medic can read show at 30 % of it. When it runs out he turns where he is: the man is gone and
   one of them stands there, a fast one if he was fit. A person who dies while exposed rises 35-110 s later. In every
   mode: the siege, the House, the town, fielded men (who are written back as dead, turned).

   BLOATERS BURST when they die, in every mode, where they fall (zombies.js did it in the siege only, at the
   director's next look). Stage 2 (Z3): as a rupture of a body at a few kPa, not as a grenade (P.zRupture below,
   S.bloaterBurstModel).

   Pure functions both tiers use (LIVING-PLAN §5.2): S.biteSkinOdds(part, cover), S.biteCover(kind, part, season),
   S.holdersPull(holders, victim). P.exposeBite(u, part, by) marks a person exposed from anywhere.

   S.infectionModel.on is the switch (S.livingSwitches). Off, nothing here touches a battle: outbreak.js's own rising
   (a man killed within 30 s of a wound from one of them) runs as it did. */
(function(){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype;

const IN     ={
 on:true,
 /* P(skin breaks) by what covers the part (EST, precinct.md §2.3). */
 skin:{bare:.9,sleeve:.7,jacket:.45,leather:.25,aramid:.02,panel:0,plate:0,
  /* Steel 6.6 (harness.js): a quilted jack of twenty-odd layers, riveted mail, mail over padding, plate (EST: teeth crush
     through mail but seldom part the skin under it, and nothing goes through plate) */
  gambeson:.15,mail:.04,mailgambeson:.01,coatofplates:0,harness:0,helm:0},   // aramid: a sleeve; panel: a vest's twenty plies and more
 /* Where on the upper limb (Marr 1979: the hand most of all; the split is EST). */
 arm:[['hand',.5],['forearm',.3],['upper',.2]],
 head:[['face',.5],['neck',.5]],
 crush:.06,                    // severity of a bite the cover held: a bruise through the cloth
 /* how much of that crush reaches him through what he wears (Steel 6.6, EST): padding spreads it, mail over padding more,
    plate takes the teeth on steel; cloth as before */
 crushBy:{gambeson:.5,mail:.7,mailgambeson:.3,coatofplates:.1,harness:0,helm:0},
 dose:{neck:.6,face:.6,again:.8},          // the clock times these (EST)
 rise:[35,110],                // seconds before a person who died exposed gets up (outbreak.js OB.rise)
 gloves:.7,                    // share of soldiers in gloves (Field Kit 3.1: "on most of ours", EST)
 runnerFit:.75,                // fitness at or above which a person turns into a fast one (EST)
 pull:{each:300,mu:.5},        // N a holder pulls (250-350, EST); feet friction μ (EST)
 stats:{bites:0,broke:0,held:0,noJaw:0,exposed:0,turned:0,rose:0,burst:0,signs:0,gripless:0}
};
S.infectionModel=IN;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('infectionModel'))L.push('infectionModel');}
const param=(k     ,d     )=>{try{return S.livingParam(k);}catch(e){return d;}};

const base={wound:P.addWound,incap:P.incapacitate,melee:P.meleeAttack,blast:P.blast,director:P.survivalDirector};
/* outbreak.js asks whether the rising and the bursting are this file's: with the switch on they are, in every mode, so
   its 30-second rule and the siege's director's burst step aside (Living 1, the integration of areas A and B). */
const ownsBase=P.infectionOwns;
P.infectionOwns=function(what     ){
 if(IN.on&&(what==='rise'||what==='burst'))return true;
 return ownsBase?ownsBase.call(this,what):false;
};

/* ---- the pure functions -------------------------------------------------------------------------------------------- */
S.biteSkinOdds=function(part     ,cover     ){const p=IN.skin[cover];return p==null?IN.skin.bare:p;};
/* What a person of a kind wears over a part, by season (EST; a mode or a kit may say otherwise through u.cover). */
S.biteCover=function(kind     ,part     ,season     ){
 const winter=season==='winter';
 if(part==='face'||part==='neck')return'bare';
 if(part==='hand')return kind==='soldier'?'leather':'bare';
 if(part==='forearm')return winter?'jacket':kind==='civilian'?'bare':'sleeve';
 if(part==='upper')return winter?'jacket':'sleeve';
 return winter?'jacket':'sleeve';       // the trunk, under whatever armour there is
};
/* Seam 2 (melee.md §8): the parts a grapple may name for a bite (u.bitePart), each with the wound region it is drawn in. */
S.bitePartRegion={hand:'arms',forearm:'arms',upper:'arms',face:'brain',neck:'brain',trunk:'chest',leg:'legs'};
/* Holders' pull against what the feet hold: N net (positive, he is coming down). */
S.holdersPull=function(holders     ,victim     ){
 let pull=0;for(const h of holders||[])pull+=IN.pull.each*clamp(h&&h.grip!=null?h.grip:1,0,1);
 const m=(victim&&victim.mass)||80;
 return pull-IN.pull.mu*m*9.81;
};

/* ---- the person's own dice ------------------------------------------------------------------------------------------ */
P.inRand=function(u     ){
 u._inN=(u._inN|0)+1;
 return S.livingDice((this.diceSeed>>>0)^0x51ed27a3,typeof u.id==='number'?u.id:0,u._inN);
};
function normal(sim     ,u     ){const a=Math.max(1e-9,sim.inRand(u)),b=sim.inRand(u);return Math.sqrt(-2*CinderDMath.ln(a))*CinderDMath.cos(2*Math.PI*b);}

/* What covers that part of him now. */
P.coverAt=function(u     ,part     ){
 if(u.cover&&u.cover[part])return u.cover[part];
 const season=(S.settings&&(S.settings.environment==='winter'||S.settings.biome==='winter'))?'winter':'summer';
 const kind=u.civilian?'civilian':'soldier';
 if(part==='trunk'){
  const A=u.armour;
  if(A&&!(S.settings&&S.settings.bodyArmour==='off')){
   if(A.plate&&this.inRand(u)<(A.plate.front||0))return'plate';
   if(A.soft&&this.inRand(u)<(A.soft.cover||0))return'panel';
  }
 }
 if(part==='hand'&&kind==='soldier')return this.inRand(u)<IN.gloves?'leather':'bare';
 return S.biteCover(kind,part,season);
};

/* ---- exposure and the clock ----------------------------------------------------------------------------------------- */
P.exposeBite=function(u     ,part     ,by     ){
 if(!u||u.zombie||u.dead)return null;
 const C=param('turnClock',{median:1200,sigma:.8}),signs=param('signsAt',.3);
 let X=u.exposure;
 const k=(part==='neck'||part==='face'?IN.dose[part]:1);
 if(!X){
  const clock=C.median*CinderDMath.exp(C.sigma*normal(this,u))*k;
  X=u.exposure={at:this.time,part,by:by!=null?by:null,dose:1,clock,turnAt:this.time+clock,signsAt:this.time+clock*signs,signs:false};
  IN.stats.exposed++;
  (this._exposed||(this._exposed=[])).push(u);
 }else{
  X.dose++;
  const left=Math.max(0,X.turnAt-this.time)*IN.dose.again*k;
  X.turnAt=this.time+left;X.signsAt=Math.min(X.signsAt,X.at+(X.turnAt-X.at)*signs);
 }
 return X;
};

/* He turns where he is. The man is gone (dead, "turned"); one of them stands where he stood. */
P.zTurn=function(u     ){
 if(!u||u.dead||u.zombie)return null;
 u.turned=true;
 const fit=u.civ?u.civ.fit:(u.fitness!=null?u.fitness:.8);
 const kind=fit>=IN.runnerFit?'runner':'walker';
 const where={x:u.x,y:u.y},angle=u.angle||0,name=this.ensurePerson?.(u)?.name||null;
 this.incapacitate(u,true,'turned');
 u.editorRemoved=true;u.risen=true;
 const z=this.zRaise(where,kind,'HUNT',u);
 z.angle=angle;
 /* Whoever saw him turn learns what a bite does (beliefs.js, area C's: bite +3 to each with a line to him). */
 if(this.witnessLesson)this.witnessLesson('turn',z);
 IN.stats.turned++;
 this.log?.('OUTBREAK',(name||'One of the bitten')+' has turned.');
 return z;
};
/* One of them, made where a person was. The town's maker when there is a town (outbreak.js spawnInfected, which
   horde-county.js extends); the siege's otherwise, as hordeDrain makes them. */
P.zRaise=function(p     ,kind     ,mode     ,from     ){
 let z;
 if(this.outbreak&&this.spawnInfected){
  /* The person's id goes in with it, so the county's row and the register know whose body it is (outbreak.js's state). */
  z=this.spawnInfected({x:p.x,y:p.y},kind,mode==='HUNT'?'ALERT':mode,from&&from.pid!=null?{pid:from.pid}:undefined);
  if(z.zs){z.zs.until=this.time+((S.outbreakModel&&S.outbreakModel.calm)?S.outbreakModel.calm[1]:90);}
  if(this.outbreak.rose!=null&&mode!=='HUNT')this.outbreak.rose++;
 }else{
  const T=S.zombieTypes[kind]||S.zombieTypes.walker;
  z=this.newInfantry(1,'RIFLE','HORDE',this.standable?this.standable(p,.3):p);
  z.zombie=kind;z.roe='hold';z.stanceOrder='stand';z.cooldown=0;
  z.zhp=T.hp;z.zhpMax=T.hp;z.hp=100;z.posture=T.prone?'prone':'stand';
 }
 if(from){z.turnedFrom=from.id;if(from.pid!=null)z.pid=from.pid;z.angle=from.angle||0;}
 /* Bodies (physique.js): a row of the store weighs what the man it was weighed. */
 if(this.bodyRowMass)this.bodyRowMass(z);
 return z;
};

/* LIVING-PLAN Appendix B's names: a dead person got up now (the town's far tier hands one over), a bloater burst now. */
P.riseDead=function(u     ){
 if(!u||!u.dead||u.risen||u.zombie)return null;
 u.risen=true;u.editorRemoved=true;IN.stats.rose++;
 return this.zRaise({x:u.x,y:u.y},'walker','ALERT',u);
};
P.burstBloater=function(u     ){
 if(!u||!u.zombie||u._burstDone)return false;
 u._burst=true;u._burstDone=true;IN.stats.burst++;
 this.zBurst(u);
 return true;
};
/* ---- Stage 2 (Z3): the bloater's rupture, from its physics (S.bloaterBurstModel) --------------------------------------
   6.1 burst a bloater as a hand grenade: the same blast, and its casing's fragments (MEASURED at the First Night release:
   28 fragments at a median 1,071 J, hitting 11 of 60 men in an established relay). A body distended by its own gases
   holds a few kPa: what a ruptured abdomen can give is the gas's energy and the wall's, a few joules in all, and it can
   throw bone at nothing like a round's energy. So here the burst is a rupture:

   - THE PRESSURE. Each body's own, 2-8 kPa (EST: "a few kPa"; the gas of putrefaction in a bloated abdomen, against an
     abdominal wall that tears). The gas's work in venting: about dp^2 V / (2 gamma p0), with V the gas, 10-20 L (EST):
     under 10 J. That is the whole budget: nothing it throws wounds (fragments 0; each rupture's energy is logged).
   - THE SPLASH. The liquefied contents leave at the speed the pressure gives a liquid, v = sqrt(2 dp / rho) (Bernoulli;
     rho 1,000 kg/m^3): 2-4 m/s, from the belly's height (0.9 m standing, 0.25 m down), carried a quarter further as the
     gas's fine spray (EST). Its reach is the throw at 45 degrees to the ground: 1-2 m. A man within it is splashed with
     a chance (r0 / r)^2, r0 0.6 m (EST: the spray's share of the space round him; at arm's length, nearly always). His
     face is in it if he faces the burst and the spray rises to his face (its top is the belly's height and v^2 / 2g),
     or if he is at arm's length (leaning in, at it).
   - WHAT IT CARRIES (FICTION: the infection is in what fills them; the route is the infection model's, exposeBite's
     clock, a smaller dose turning slower). Into the eyes, unless his eyewear takes it (soldiers in ballistic glasses
     half the time, police a tenth, people in the town never: EST; glasses stop four splashes in five, EST); into the
     mouth when it is open (a quarter of the time, more as he labours: EST); into an open wound (one not dressed). Each
     route infects with its own chance (FICTION, in the band of a bloodborne infection's splash exposures, against the
     bite's near-certainty once the skin breaks: eyes 0.3, mouth 0.2, a wound 0.4).
   - THE STENCH. Hydrogen sulphide and the amines of putrefaction, all at once: within 5 m (EST) a man may gag (a chance
     falling with the distance, at most 0.7, EST) and cannot shoot while he does, 2-5 s (EST; the wound model's own
     reactionUntil).
   - AT MOST A STAGGER. A man at arm's length, hit by the collapsing body and the gas, is knocked off his stance (bodies.js
     flinch, a few centimetres), never off his feet.
   Off (the switch), the burst is 6.1's blast, as at the First Night release. */
const RUP={
 on:true,
 dp:[2000,8000],          // Pa, EST ("a few kPa")
 gas:[.010,.020],         // m^3 of gas, EST
 rho:1000,g:9.81,p0:101325,gamma:1.3,
 belly:{stand:.9,down:.25},// m, EST
 spray:1.25,              // the gas's fine spray carries the reach this much further, EST
 r0:.6,                   // m: (r0/r)^2 the chance of being splashed, EST
 arm:.7,                  // m: at arm's length the face is in it, and he is staggered
 face:{stand:1.6,crouch:1.1,prone:.35},   // m, EST
 eyewear:{soldier:.5,police:.1,civilian:0,stops:.8},  // EST
 mouth:{open:.25,labour:.5},               // EST
 infect:{eyes:.3,mouth:.2,wound:.4},       // FICTION
 clock:1.5,               // a splash's smaller dose: the turn clock times this (FICTION)
 stench:{r:5,most:.7,secs:[2,5]},          // EST
 stats:{ruptures:0,splashed:0,faces:0,exposed:0,routes:{eyes:0,mouth:0,wound:0},gagged:0,staggered:0,fragments:0,energyJ:[]}
};
const BB=S.bloaterBurstModel||(S.bloaterBurstModel={on:true});
{const was=BB.on;Object.assign(BB,RUP);if(was===false)BB.on=false;}
for(const L of [S.livingSwitches||(S.livingSwitches=[]),S.living2Switches||(S.living2Switches=[])])if(!L.includes('bloaterBurstModel'))L.push('bloaterBurstModel');
/* The ballistic throw from height h at speed v, at 45 degrees, to the ground. */
function throwReach(v     ,h     ){const c=v*Math.SQRT1_2;return c*(c+Math.sqrt(c*c+2*BB.g*h))/BB.g;}
/* What the rupture of u does: a record {t, x, y, dp, v, reach, J, splashed, exposed, gagged, staggered}. */
P.zRupture=function(u     ){
 const t=this.time,x=u.x,y=u.y;
 const d=()=>this.inRand(u);
 const dp=BB.dp[0]+d()*(BB.dp[1]-BB.dp[0]),V=BB.gas[0]+d()*(BB.gas[1]-BB.gas[0]);
 const J=dp*dp*V/(2*BB.gamma*BB.p0);
 const v=Math.sqrt(2*dp/BB.rho);
 const down=u.posture==='prone'||!!u.zcrawl;
 const h0=down?BB.belly.down:BB.belly.stand,top=h0+v*v/(2*BB.g);
 const reach=throwReach(v,h0)*BB.spray;
 const rec={t,x,y,dp:Math.round(dp),v:+v.toFixed(2),reach:+reach.toFixed(2),J:+J.toFixed(2),splashed:0,exposed:0,gagged:0,staggered:0};
 BB.stats.ruptures++;if(BB.stats.energyJ.length<4096)BB.stats.energyJ.push(rec.J);
 const R=Math.max(reach,BB.stench.r);
 const idx=this.menNear?this.menNear(x,y,R,this._zRupNear||(this._zRupNear=[])):null;
 const n=idx?idx.length:this.units.length;
 for(let k=0;k<n;k++){
  const m=this.units[idx?idx[k]:k];
  if(!m||!m.alive||m.zombie||m.dead||m.editorRemoved||m.lifted)continue;
  const dx=m.x-x,dy=m.y-y,r=Math.max(.05,Math.hypot(dx,dy));if(r>R)continue;
  /* the stench */
  const pg=BB.stench.most*clamp(1-r/BB.stench.r,0,1);
  if(pg>0&&this.inRand(m)<pg){
   const s=BB.stench.secs[0]+this.inRand(m)*(BB.stench.secs[1]-BB.stench.secs[0]);
   m.reactionUntil=Math.max(m.reactionUntil||0,t+s);m.gagUntil=t+s;rec.gagged++;BB.stats.gagged++;
  }
  /* at most a stagger */
  if(r<=BB.arm&&this.flinch){
   m.lastImpulse={dv:.05,x:dx/r,y:dy/r};this.flinch(m,'chest',.08);rec.staggered++;BB.stats.staggered++;
  }
  /* the splash */
  if(r>reach)continue;
  if(this.inRand(m)>=Math.min(1,(BB.r0/r)*(BB.r0/r)))continue;
  rec.splashed++;BB.stats.splashed++;
  const routes=[];
  const fh=BB.face[m.posture]||BB.face.stand;
  const facing=CinderDMath.cos(m.angle||0)*(-dx/r)+CinderDMath.sin(m.angle||0)*(-dy/r)>.2;
  if(r<=BB.arm||facing&&top>=fh-.1){
   BB.stats.faces++;
   const kind=m.civilian?'civilian':m.police||m.squad==='POLICE'?'police':'soldier';
   const glasses=m.cover&&m.cover.eyes?m.cover.eyes!=='bare':this.inRand(m)<(BB.eyewear[kind]||0);
   if(!(glasses&&this.inRand(m)<BB.eyewear.stops))routes.push('eyes');
   if(this.inRand(m)<BB.mouth.open+BB.mouth.labour*clamp(m.fatigue||0,0,1))routes.push('mouth');
  }
  if(m.wounds&&m.wounds.some((w     )=>!w.treated))routes.push('wound');
  for(const q of routes){
   if(this.inRand(m)>=BB.infect[q])continue;
   BB.stats.routes[q]++;
   const had=!!m.exposure;
   this.exposeSplash(m,q,u.id);
   if(!had){rec.exposed++;BB.stats.exposed++;}
   break;
  }
 }
 (this._zRuptures||(this._zRuptures=[])).push(rec);if(this._zRuptures.length>512)this._zRuptures.shift();
 return rec;
};
/* Exposure by a splash (FICTION): the bite's clock, a smaller dose turning slower; a second dose shortens it as a
   second bite does. */
P.exposeSplash=function(u     ,route     ,by     ){
 if(!u||u.zombie||u.dead)return null;
 const had=u.exposure;
 const X=this.exposeBite(u,route==='eyes'||route==='mouth'?'face':'hand',by);
 if(X&&!had){
  /* the bite's clock drew the face's dose (0.6); a splash is the smaller dose */
  const k=BB.clock/IN.dose.face;
  X.clock*=k;X.turnAt=X.at+X.clock;X.signsAt=X.at+X.clock*param('signsAt',.3);X.part=route;X.splash=true;
 }
 return X;
};
/* The burst: the rupture with the switch on, else 6.1's blast. */
P.zBurst=function(u     ){
 if(BB.on===true)return this.zRupture(u);
 return this.blast({x:u.x,y:u.y,z:.4,owner:u.id,team:1});
};


/* ---- the bite, inside the exchange ---------------------------------------------------------------------------------- */
let biting     =null;
P.meleeAttack=function(a     ,d     ){
 if(!IN.on||!a||!d||!a.zombie||d.zombie||!a.alive||d.dead)return base.melee.call(this,a,d);
 const outer     =biting;
 biting={a,d,canBite:this.zCanBite?this.zCanBite(a):true,canGrip:this.zCanGrip?this.zCanGrip(a):true};
 let r;
 try{r=base.melee.call(this,a,d);}finally{biting=outer;}
 /* Hands that cannot close cannot hold. */
 if(r&&r.outcome==='grappled'&&this.zCanGrip&&!this.zCanGrip(a)){
  if(d.melee&&d.melee.grappledBy===a.id)d.melee.grappledBy=null;
  if(a.melee&&a.melee.grappling===d.id)a.melee.grappling=null;
  r.outcome='hit';IN.stats.gripless++;
 }
 return r;
};
const NOT_BITES=new Set(['blast','fragment','projectile','burns']);
/* The 6.2 review — A BITE TO THE FACE OR THE NECK IS NOT A BRAIN INJURY (S.biteWoundModel). melee.js's "brain" is the
   head as a place a blow lands; a bite there went to the wound model as region 'brain', with the exchange's x1.35 for a
   blow to the skull and the brain's own bleed, and it raised vitals.brain past 0.35 (out) or 0.85 (dead). Across about
   thirty battles with the living switches on, "head injury" was 78 of 110 men wounded (11 % with them off): the bite
   at the face and the neck had become the commonest way our men went down, as brain trauma. A neck bite is a wound of
   the vessels near the skin and of the airway; a face bite is pain and torn tissue. Now a bite by the teeth there that
   breaks the skin is a wound with no brain in it, at the bite's own severity (the skull's x1.35 taken off): its pain and
   shock as any wound's, and its bleeding by the vessel it opened, rolled for the part (the neck's jugulars lie under the
   skin, EST odds; the face's small vessels mostly ooze). One the skin held is a bruise there, with its pain and no
   bleeding. The wound record keeps region 'brain' (the head, where the exchange put it) with the part and the site on
   it. A brute's mauling (melee.js's blunt arm) is a blow to the head and stays one. Off: as before. */
const BW     ={on:true,neck:{arterial:.15,venous:.55},face:{arterial:.05,venous:.3},skull:1.35,stats:{neck:0,face:0,held:0}};
S.biteWoundModel=BW;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('biteWoundModel'))L.push('biteWoundModel');}
function softBite(sim     ,u     ,part     ,s     ,broke     ,cause     ,energy     ,owner     ){
 const n0=u.wounds?u.wounds.length:0;
 /* Through the wound chain for everything a wound is (the record, whose, the reaction), with nothing for the brain. */
 const r=base.wound.call(sim,u,'brain',0,broke?cause:'bite',energy,owner);
 if(!u.wounds||u.wounds.length<=n0||!u.vitals||u.dead)return r;
 const w=u.wounds[n0],v=u.vitals;
 w.severity=s;w.part=part;w.site=part;w.bite=true;
 if(u.lastHit&&u.lastHit.time===sim.time)u.lastHit.severity=s;
 v.shock=clamp(v.shock+s*.55,0,1.5);
 const M=S.medicalModel&&S.medicalModel.bleed;
 if(!broke){w.bleed=0;w.vessel=w.vessel?'capillary':w.vessel;BW.stats.held++;}
 else if(M&&M.rate&&w.vessel!==undefined){
  const odds=BW[part],k=clamp(s*1.5,.15,2.2);
  w.vessel=sim.inRand(u)<odds.arterial*k?'arterial':sim.inRand(u)<odds.venous*k?'venous':'capillary';
  w.bleed=M.rate[w.vessel]*Math.max(.15,s);
  BW.stats[part]++;
 }else{w.bleed=s*(part==='neck'?.008:.002);BW.stats[part]++;}
 if(sim.refreshBleeding)sim.refreshBleeding(u);else v.bleed+=w.bleed;
 sim.evaluateVitals(u);
 return r;
}
P.addWound=function(u     ,region     ,severity     ,cause     ,energy     ,owner     ){
 if(!IN.on||!u||u.zombie||u.dead||owner==null||NOT_BITES.has(cause))return base.wound.call(this,u,region,severity,cause,energy,owner);
 const o     =biting&&biting.d===u&&biting.a.id===owner?biting.a:this.entity?.(owner);
 if(!o||!o.zombie)return base.wound.call(this,u,region,severity,cause,energy,owner);
 IN.stats.bites++;
 const ctx     =biting&&biting.a===o?biting:{canBite:this.zCanBite?this.zCanBite(o):true};
 if(!ctx.canBite){IN.stats.noJaw++;u.lastBite={t:this.time,part:null,cover:null,broke:false,jaw:false,by:o.id};return;}
 /* Which part of that region, and what is over it.
    Seam 2 (melee.md §8, §4.11): when the grapple has put the mouth on a part (u.bitePart, set by grapple.js just before
    this wound, with the matching region, S.bitePartRegion), the part is that one, read once and cleared; otherwise it is
    drawn from Marr's table as before. */
 const hint=u.bitePart;
 let part     ='trunk';
 if(hint){u.bitePart=null;}
 if(hint&&S.bitePartRegion[hint]){part=hint;}
 else if(region==='arms'){let r=this.inRand(u);part='upper';for(const [k,w] of IN.arm){if(r<w){part=k;break;}r-=w;}}
 else if(region==='brain'){part=this.inRand(u)<IN.head[0][1]?'face':'neck';}
 else if(region==='legs'){part='leg';}
 const cover=part==='leg'&&!u.harness?(S.settings&&S.settings.environment==='winter'?'jacket':'sleeve'):this.coverAt(u,part);
 const broke=this.inRand(u)<S.biteSkinOdds(part,cover);
 u.lastBite={t:this.time,part,cover,broke,by:o.id};
 /* The teeth at the face or the neck (S.biteWoundModel, above). */
 const soft=BW.on&&region==='brain'&&(part==='face'||part==='neck')&&cause!=='blunt';
 if(!broke){
  IN.stats.held++;
  const ck=IN.crushBy&&IN.crushBy[cover]!=null?IN.crushBy[cover]:1;
  if(ck===0)return null;
  const crush=IN.crush*ck;                    // the cap scaled by what he wears (1 for cloth: as before)
  if(soft)return softBite(this,u,part,Math.min((severity||0)/BW.skull,crush),false,cause,energy,owner);
  return base.wound.call(this,u,region,Math.min(severity||0,crush),'blunt',energy,owner);
 }
 IN.stats.broke++;
 /* Exposed at the bite, before the wound it made is judged: a bite that kills leaves a body that will get up. */
 this.exposeBite(u,part,o.id);
 if(soft)return softBite(this,u,part,(severity||0)/BW.skull,true,cause,energy,owner);
 return base.wound.call(this,u,region,severity,cause,energy,owner);
};

/* ---- deaths: the exposed rise; bloaters burst ------------------------------------------------------------------------ */
P.incapacitate=function(u     ,dead     ,reason     ){
 const was=!!(u&&u.dead);
 const r=base.incap.call(this,u,dead,reason);
 if(!IN.on||!u||was||!u.dead)return r;
 if(u.zombie){
  const t=S.zombieTypes&&S.zombieTypes[u.zombie];
  if(t&&t.burst&&!u._burst){u._burst=true;(this._zBursts||(this._zBursts=[])).push(u);}
  return r;
 }
 /* outbreak.js's rule (a man dead within 30 s of any wound from one of them) gives way to the exposure. */
 if(u.riseAt!=null&&!u.risen)u.riseAt=null;
 if(u.exposure&&!u.turned&&!u.risen){
  u.zRiseAt=this.time+IN.rise[0]+this.inRand(u)*(IN.rise[1]-IN.rise[0]);
  (this._rising||(this._rising=[])).push(u);
 }
 return r;
};
/* The siege's director burst a bloater at its next look; under this switch it has burst already. */
let directing=false;
if(base.director)P.survivalDirector=function(m     ){
 if(!IN.on)return base.director.call(this,m);
 directing=true;
 try{return base.director.call(this,m);}finally{directing=false;}
};
P.blast=function(p     ){
 if(directing&&IN.on&&p&&p.owner!=null){const z=this.entity?.(p.owner);if(z&&z.zombie&&z._burst)return;}
 return base.blast.call(this,p);
};

/* ---- the clock, once a step ----------------------------------------------------------------------------------------- */
P.stepInfection=function(){
 const X=this._exposed;
 if(X&&X.length){
  let w=0;
  for(let i=0;i<X.length;i++){
   const u=X[i],e=u.exposure;
   if(!e||u.dead||u.turned||u.editorRemoved&&!u.alive)continue;
   if(!e.signs&&this.time>=e.signsAt){e.signs=true;IN.stats.signs++;}
   if(this.time>=e.turnAt){
    if(u.lifted||u.extracted||u.withdrawnOff){X[w++]=u;continue;}   // off the field: it happens somewhere else
    this.zTurn(u);continue;
   }
   X[w++]=u;
  }
  X.length=w;
 }
 const R=this._rising;
 if(R&&R.length){
  let w=0;
  for(let i=0;i<R.length;i++){
   const u=R[i];
   if(u.risen||u.laidOut||u.lifted||!u.dead)continue;
   if(u.carriedBy!=null||u.draggedBy!=null){R[w++]=u;continue;}
   if(this.time<u.zRiseAt){R[w++]=u;continue;}
   u.risen=true;u.editorRemoved=true;
   const z=this.zRaise({x:u.x,y:u.y},'walker','ALERT',u);
   IN.stats.rose++;
   this.log?.('OUTBREAK',(this.ensurePerson?.(u)?.name||'One of the dead')+' has got up again.');
   void z;
  }
  R.length=w;
 }
 const B=this._zBursts;
 if(B&&B.length){
  this._zBursts=[];
  for(const u of B)if(!u._burstDone){u._burstDone=true;IN.stats.burst++;this.zBurst(u);}
 }
};
if(S.onStepEnd)S.onStepEnd('infection',function(         ){if(IN.on)this.stepInfection();});
})();
