/* GENERATED from src/experience.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Experience, skill and the things training never removes.

   people.js gave every man a name, a service history and a stress response, and folded all of
   his ability into one `training` number. One number cannot express the soldier everybody who
   has served has met: the man who shoots beautifully on a range and is slow to see anything,
   the veteran whose first round always goes left, the recruit with genuinely steady hands.

   So ability is a vector of separate skills, each earned by doing that particular thing, and
   on top of it sits a small set of QUIRKS.

   A quirk is not a modifier with a nicer name. Three properties define it:

   - It is individual. Quirks are drawn from the person's own id, so the same man has the same
     ones in every replay of that operation, and no two men get the same combination.
   - It is subtle. Every effect here is small — a tenth of a second, a few per cent of
     dispersion, one degree of lead. None of them decides an engagement on its own; they show
     up as a tendency across a hundred rounds, which is exactly how they show up in people.
   - It survives training. Training mitigates most of them, and it never removes any of them.
     A `deep` quirk is not mitigated at all: you can train a man to compensate for a flinch,
     and under pressure, on the first round, cold, he will still flinch.

   None of this is a claim about real marksmanship, real learning rates, or real individual
   variation. It is a parameter set chosen so that individuals differ in ways that are visible
   in their behaviour rather than in a stat block, and so that two men with identical service
   records still do not fight the same way. */
(function(root){
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const setup=P.setup,spawn=P.newInfantry,person=P.makePerson,think=P.thinkUnit,step=P.step,
      spec=P.weaponSpec,handling=P.handlingFactor,observation=P.observationFactor,
      perceive=P.perceive,shoot=P.shoot,reload=P.reloadWeapon;

/* ---- skills ---------------------------------------------------------------------------- */

/* `rate` is how much one unit of relevant practice moves the skill; `ceiling` is how far
   practice alone can carry it. Nothing here reaches 1: the last of it is not trainable. */
const SKILLS     ={
 marksmanship:{label:'Marksmanship',rate:.00009,ceiling:.93,note:'Dispersion of aimed fire'},
 handling    :{label:'Weapon handling',rate:.00022,ceiling:.95,note:'Reloads, stoppages, transitions'},
 acquisition :{label:'Target acquisition',rate:.00027,ceiling:.94,note:'Time from seeing to a sight picture'},
 observation :{label:'Observation',rate:.0002,ceiling:.92,note:'Finding what is there to be found'},
 discipline  :{label:'Fire discipline',rate:.00015,ceiling:.96,note:'Burst length and when not to shoot'},
 fieldcraft  :{label:'Fieldcraft',rate:.00017,ceiling:.9,note:'Use of ground, cover and exposure'},
 composure   :{label:'Composure',rate:.0001,ceiling:.88,note:'Working while being shot at'},
 /* (Over the snow 7.281) A craft: what a man can do on skis (his glide, his climb on skins, his turns going down, how
    quickly his skis go on). It is not his soldiering: it is drawn by where he grew up and what his army teaches
    (oversnow.ts, when he is first asked), not round his training, and it is not in his training's headline figure. It
    grows by practice as every skill does: a few hundred metres on skis is one 'doing it once' (EST). */
 skiing      :{label:'Skiing',rate:.0003,ceiling:.95,note:'Glide, climbing on skins, control going down',craft:true},
 /* (Footing 7.282) A craft: how a man keeps his feet on steep snow, ice and rock (how well he reads the ground under his
    sole, places his feet and uses his hands, crampons and axe). Drawn by his army's mountain training and where he grew
    up (steep.ts), not round his soldiering. It grows by practice: an hour on steep ground is one 'doing it once' (EST). */
 mountaincraft:{label:'Mountain craft',rate:.0003,ceiling:.95,note:'Footing on steep ground, crampons, the axe, scrambling',craft:true},
 /* (Green light 7.354) A craft: what a man can do under a canopy (his landing fall, how he flies a wing, how quickly he is
    out of his harness). Given by a jump school when he is first put out of an aircraft (paratroopers.ts), not round his
    soldiering, and it is not in his training's headline figure. It grows by practice: a jump is one 'doing it once', and
    five of them make most of the difference they ever will (EST). */
 parachuting :{label:'Parachuting',rate:.06,ceiling:.95,note:'The landing fall, flying a canopy, out of the harness',craft:true}
};
S.skillCatalog=SKILLS;

/* ---- quirks ---------------------------------------------------------------------------- */

/* `mitigation` is the fraction of the effect that training can take off, at training 1.0.
   `deep` quirks ignore training entirely. `kind` is only for presentation: a strength is not
   mechanically different from a limitation, it just points the other way. */
const QUIRKS=[
 {id:'flinch',label:'Flinches on the first round',kind:'limitation',deep:true,mitigation:0,
  note:'The first shot after a pause goes wide. Every shot after it is his own.'},
 {id:'lead-bias',label:'Mis-leads moving targets',kind:'limitation',mitigation:.4,
  note:'Consistently ahead of or behind a crossing target, by the same amount every time.'},
 {id:'scan-drift',label:'Scans to one side',kind:'limitation',deep:true,mitigation:0,
  note:'Sweeps his arc unevenly. Contacts on his weak side take longer to register.'},
 {id:'fixation',label:'Holds a target too long',kind:'limitation',mitigation:.35,
  note:'Slow to leave the man he is engaging for the one who matters more.'},
 {id:'heavy-trigger',label:'Long bursts',kind:'limitation',mitigation:.5,
  note:'Fires past the point he was taught to stop. Costs ammunition, not accuracy.'},
 {id:'slow-mount',label:'Slow into position',kind:'limitation',mitigation:.45,
  note:'Takes longer to settle and shoot after moving.'},
 {id:'cover-shy',label:'Leaves cover early',kind:'limitation',mitigation:.3,
  note:'Impatient behind cover; moves before the covering fire is established.'},
 {id:'cover-bound',label:'Reluctant to leave cover',kind:'limitation',mitigation:.3,
  note:'Stays down after the reason to stay down has passed.'},
 {id:'first-contact',label:'Hesitates at first contact',kind:'limitation',deep:true,mitigation:0,
  note:'A beat of nothing the first time somebody shoots at him, every time.'},
 {id:'low-light',label:'Poor in bad light',kind:'limitation',mitigation:.25,
  note:'Loses more than most to darkness, snow and smoke.'},
 {id:'fumbles',label:'Fumbles under pressure',kind:'limitation',mitigation:.4,
  note:'Reloads that go wrong, and only ever when it matters.'},
 {id:'deaf-side',label:'Poor sound location',kind:'limitation',deep:true,mitigation:0,
  note:'Hears the shot and looks the wrong way.'},
 {id:'steady',label:'Unusually steady',kind:'strength',mitigation:0,
  note:'Holds a sight picture better than his training accounts for.'},
 {id:'quick-hands',label:'Fast hands',kind:'strength',mitigation:0,
  note:'Reloads and weapon changes come out quicker than they should.'},
 {id:'patient',label:'Patient in overwatch',kind:'strength',mitigation:0,
  note:'Will wait for the shot rather than take the one available.'},
 {id:'sharp-eyed',label:'Sees things first',kind:'strength',mitigation:0,
  note:'Picks movement out of ground other men are still staring at.'},
 {id:'cool',label:'Unbothered',kind:'strength',mitigation:0,
  note:'Suppression moves him less than it moves the man beside him.'}
];
S.quirkCatalog=QUIRKS;

function hash(s     ){let n=2166136261;for(const c of String(s)){n^=c.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;}
function rng(seed     ){let s=seed>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}

/* Two or three quirks per man, drawn without replacement, weighted so most people carry more
   limitations than strengths — which is what a population of ordinary soldiers looks like. */
P.makeQuirks=function(id     ){
 const r=rng(hash('quirk:'+id)),pool=QUIRKS.slice(),out=[];
 const count=r()<.18?1:r()<.78?2:3;
 for(let i=0;i<count&&pool.length;i++){
  // Strengths are drawn at about one in four.
  const wantStrength=r()<.26;
  const eligible=pool.filter(q=>(q.kind==='strength')===wantStrength);
  const from=eligible.length?eligible:pool;
  const pick=from[Math.floor(r()*from.length)];
  pool.splice(pool.indexOf(pick),1);
  out.push({id:pick.id,strength:.35+r()*.65,sign:r()<.5?-1:1});
 }
 return out;
};

P.quirkInfo=function(id     ){return QUIRKS.find(q=>q.id===id)||null;};
/* The size of a quirk's effect for this man, after whatever training can do about it. */
P.quirk=function(u     ,id     ){
 const p=this.ensurePerson(u);
 if(!p||!p.quirks)return 0;
 const held=p.quirks.find((q     )=>q.id===id);
 if(!held)return 0;
 const info=this.quirkInfo(id);
 const left=info.deep?1:1-info.mitigation*(p.training||0);
 return held.strength*left;
};
P.quirkSign=function(u     ,id     ){
 const p=this.ensurePerson(u);
 const held=p&&p.quirks&&p.quirks.find((q     )=>q.id===id);
 return held?held.sign:0;
};

/* ---- people gain both at creation --------------------------------------------------- */

P.makePerson=function(key     ){
 const p=person.call(this,key);
 const r=rng(hash('skill:'+p.id));
 /* Service history sets the centre of the distribution, and every skill is drawn around it
    independently: a man is not uniformly good. */
 const base=p.training;
 p.skills={};p.practice={};
 /* (Over the snow 7.281) a craft on a run of its own, so every skill above draws what it drew: a man of no army known has
    hardly done it (his army's upbringing and teaching are put on it when he is made one of its men: factions.ts) */
 const rc=rng(hash('craft:'+p.id));
 for(const name in SKILLS){
  if(SKILLS[name].craft){p.skills[name]=clamp(.15+(rc()-.5)*.2,.05,SKILLS[name].ceiling);p.practice[name]=0;continue;}
  const spread=(r()-.5)*.34;
  p.skills[name]=clamp(base+spread,.12,SKILLS[name].ceiling);
  p.practice[name]=0;
 }
 p.quirks=this.makeQuirks(p.id);
 p.growth={};                       // what this battle taught him, for the panel to show
 for(const name in SKILLS)p.growth[name]=0;
 p.training=this.skillAverage(p);
 return p;
};

/* `training` stays as the single headline figure other modules already read; it is now the
   average of the skills rather than an independent number. */
P.skillAverage=function(p     ){
 let sum=0,n=0;for(const k in p.skills){if(SKILLS[k]&&SKILLS[k].craft)continue;sum+=p.skills[k];n++;}
 return n?sum/n:(p.training||.5);
};
P.skill=function(u     ,name     ){
 const p=this.ensurePerson(u);
 return p&&p.skills?p.skills[name]??.5:.5;
};

/* Practice. `amount` is in arbitrary units of "doing the thing once"; the rate constants turn
   that into a skill change. Diminishing returns are in the (ceiling - skill) factor, so the
   last tenth of a skill effectively never arrives from combat alone. */
P.practise=function(u     ,name     ,amount     ){
 const p=this.ensurePerson(u);
 if(!p||!p.skills||!SKILLS[name]||!u.alive)return;
 const s=SKILLS[name],before=p.skills[name];
 p.practice[name]=(p.practice[name]||0)+amount;
 /* Stress is not a teacher. A man learns from work he is on top of; being overwhelmed
    produces habits, not skill, which is why the gain falls away as stress rises. */
 const attention=clamp(1.1-p.stress*.9,.15,1);
 p.skills[name]=clamp(before+amount*s.rate*(s.ceiling-before)*attention,0,s.ceiling);
 p.growth[name]=(p.growth[name]||0)+(p.skills[name]-before);
 p.training=this.skillAverage(p);
};

/* ---- how skills and quirks reach the simulation ------------------------------------- */

/* ---- deliberate fire (Boarding 2.9: the range's lesson, taught back to the battle) --------------

   A man's error in a fight is not his error. Most of it is the fight: the snap shot the instant his
   sights come onto somebody, the thump of his heart when rounds are going past, the target that will
   not keep still, the knee he is firing off. What is left when all of that is taken away — on a range,
   supported, unhurried, at a known distance, with nobody shooting at him — is his fundamentals: the
   trigger, the breath, the sight picture. That is where a good shot and a poor one differ most, and
   in the old model it moved his dispersion by barely a fifth either way, so a crack shot and a
   recruit fought the same fight.

   Every shot now has a calm, from nought (a hurried shot under fire, or on the move) to one (the range).
   Fear takes it — suppression, stress, a round that has just gone past him — and his composure holds
   some of that back, which is what composure is. Hurry takes a share: the first round the instant he
   is on is not the one he takes a second later. His own movement and the target's take most of it,
   and firing off his feet takes some. At a calm of one his dispersion is his fundamentals — the same
   figures the depot's range measures (drills.js: a very good shot groups 7–8 cm at a hundred metres,
   an average one 30–40, a poor one the better part of a metre); at nought it is the fight's, as it
   was. The blend is geometric, because dispersion is a ratio.

   What follows is not scripted. An undisturbed defender, lying still, laying on a man who has gone to
   ground in the open, shoots like he is on the range: so a man pinned in the open is in real trouble,
   and suppressing the defence — taking its calm away — is what lets an attack move. A man who is being
   shot at shoots like a man who is being shot at, however good he is on paper, unless he is the rare
   composed one. And a marksman in a quiet hide is the man everybody has been told about. */
const CALM     ={
 /* The fundamentals: his dispersion on a range, as a share of his dispersion in a fight. */
 floor:.05,skill:.6,power:1.6,hands:.08,
 settle:.9,              // s past his sight picture at which a shot is deliberate rather than snapped
 hurry:.3,               // share of calm a snap shot loses
 fear:1.3,               // how much fear takes (suppression, stress, a crack, the enemy himself)
 crack:.35,crackFor:4,   // a round past him, and for how long it counts
 contact:.45,            // an enemy in his sight who can hurt him: a two-way range, even a quiet one
 remembered:.2,rememberFor:10, // one he has just lost sight of or heard, and for how long he still feels him
 composure:.6,           // share of fear a fully composed man holds back
 own:.25,                // calm left to a man firing on the move
 target:{walk:.6,run:.4,sprint:.25,vehicle:.55},
 headOn:.25,             // share of a moving target's penalty left when it is coming straight at him
 support:{prone:1,braced:1,crouch:.85,stand:.65},
 /* The old figure was a fight's aimed shots averaged, the snatched ones with the careful: a shot with
    no calm in it at all is worse than that average, by this much. Fitted so that a battle still costs
    what Revamp 2.2 set it at — 30 to 40 rounds a casualty (24 battles: 32, against 37 with the model
    off) — while a composed good shot at a man in plain sight is what his range card says he is. */
 combat:2.7
};
S.fireCalmModel=CALM;
/* How far a man's fundamentals are from the fight's error: his range dispersion as a share of it. */
P.fundamentals=function(u     ){
 const p=this.ensurePerson(u);
 if(!p||!p.skills)return 1;
 const m=clamp(p.skills.marksmanship??.5,0,1),h=clamp(p.skills.handling??.5,0,1);
 return CALM.floor+CALM.skill*Math.pow(1-m,CALM.power)+CALM.hands*(1-h);
};
/* Someone who can hurt him: not a range figure, not a man with his hands up, not the dead or the gone. */
P.threatens=function(v     ){
 return !!v&&!!v.alive&&!v.drillTarget&&!v.pw&&!v.prisoner&&!v.surrendered&&!v.incapacitated&&!v.exOut&&!v.editorRemoved;
};
/* What the enemy's nearness does to him before a round has come his way: one in his sight, or one he
   saw or heard a moment ago and knows is still out there. */
P.threatFelt=function(u     ){
 for(const id of u.seen||[])if(this.threatens(this.entity(id)))return CALM.contact;
 const m=u.memory;
 if(m&&this.time-(m.time??-99)<CALM.rememberFor&&(m.id==null||this.threatens(this.entity(m.id))))return CALM.remembered;
 return 0;
};
/* This shot's calm, from nought to one; null for a shooter it does not apply to (a vehicle's gun, a
   mount, the dead that walk), whose dispersion stays the weapon's. */
P.fireCalm=function(u     ,target     ){
 if(CALM.off||!u||u.vehicle||u.zombie||u.mountShooter)return null;
 /* A deliberate shot needs something to be deliberate about: a man in his sights. Fire at a place —
    where somebody was a moment ago, a window, a hedge line, an area he has been told to keep down —
    has no sight picture on a man to be careful with, and goes where the fight sends it. Half of a
    battle's rounds are that kind, and made careful they were suppressive fire that sniped. */
 if(!target||target.id==null||!(u.seen||[]).includes(target.id))return null;
 const p=this.ensurePerson(u);
 if(!p||!p.skills)return null;
 let calm=1;
 const past=this.time-(u.aimReady??-99);
 calm*=1-CALM.hurry*(1-clamp(past/CALM.settle,0,1));
 const crack=this.time-(u.shotAtAt??-99)<CALM.crackFor?CALM.crack:0;
 const fear=clamp((u.suppression||0)*1.2+(p.stress||0)*.8+crack+this.threatFelt(u),0,1.4);
 calm*=clamp(1-fear*CALM.fear*(1-clamp(p.skills.composure??.5,0,1)*CALM.composure),0,1);
 if(u.path&&u.path.length)calm*=CALM.own;
 if(target&&target.path&&target.path.length){
  const pen=target.vehicle?CALM.target.vehicle:(CALM.target[target.pace]||CALM.target.walk);
  /* What makes a moving man hard to hit is the lead — how fast he crosses the sights. Coming straight at
     the firer, or going straight away, he hardly moves in them; across his front he is the full problem. */
  const cross=target._travel!=null?Math.abs(CinderDMath.sin(target._travel-CinderDMath.atan2(target.y-u.y,target.x-u.x))):1;
  calm*=1-(1-pen)*(CALM.headOn+(1-CALM.headOn)*cross);
 }
 calm*=u.braced?CALM.support.braced:(CALM.support[u.posture]||CALM.support.stand);
 return clamp(calm,0,1);
};

/* Dispersion: marksmanship, steadiness, the flinch on a cold first round — and how calm the shot is. */
P.weaponSpec=function(u     ,need     ){
 const w=spec.call(this,u,need);
 const p=u&&!u.vehicle&&!u.zombie?this.ensurePerson(u):null;
 // What follows only reads, and changes only the dispersion: a caller after another field is spared it (weapons.js).
 if(!p||!p.skills||!S.specNeeds(need,'spread'))return w;
 const aimSkill=p.skills.marksmanship;
 let spread=w.spread*(1.25-aimSkill*.45);
 spread*=1-this.quirk(u,'steady')*.16;
 // Cold-bore flinch: only the first round of an engagement, and never trained out.
 if(this.time-(u.shotAt??-99)>2.5)spread*=1+this.quirk(u,'flinch')*.55;
 /* Only for the shot being taken (the shoot path below says which): a readout of his weapon is the
    weapon's, not this afternoon's. */
 if(u._shotTarget!==undefined){
  const calm=this.fireCalm(u,u._shotTarget);
  if(calm!=null)spread*=Math.pow(CALM.combat,1-calm)*Math.pow(this.fundamentals(u),calm);
 }
 w.spread=spread;// this call's own spec (weapons.js): written in, not copied
 return w;
};

/* Everything done with the hands: reload cadence, transitions, settling after a move. */
P.handlingFactor=function(u     ){
 const base=handling.call(this,u);
 const p=this.ensurePerson(u);
 if(!p||!p.skills)return base;
 let f=base*(1.18-p.skills.handling*.34);
 f*=1-this.quirk(u,'quick-hands')*.14;
 f*=1+this.quirk(u,'fumbles')*.2*clamp(p.stress*1.4,0,1);
 if(u.path&&u.path.length)f*=1+this.quirk(u,'slow-mount')*.3;
 return clamp(f,.6,2.2);
};

P.observationFactor=function(u     ){
 const base=observation.call(this,u);
 const p=this.ensurePerson(u);
 if(!p||!p.skills)return base;
 let f=base*(.82+p.skills.observation*.42);
 f*=1+this.quirk(u,'sharp-eyed')*.18;
 if(this.visibility<.95)f*=1-this.quirk(u,'low-light')*.28*(1-this.visibility);
 return clamp(f,.4,1.7);
};

/* Scanning is not uniform. A man with a drift finds things on his strong side sooner, and the
   difference persists no matter how long he has served. */
P.perceive=function(u     ){
 const drift=u&&!u.vehicle?this.quirk(u,'scan-drift'):0;
 if(!drift)return perceive.call(this,u);
 /* (Drift 7.40.3) The same weighing without copying every certainty he holds to find the few that grew in this look:
    every certainty written in the look is written down first with what it was (weapons.js perceive, trucks.js,
    z-percept.js), and the first such note for each is what it was before the look. Late in an overrun town a man holds
    hundreds of certainties, nearly all of them old; the copy and the walk over all of them were a fortieth of the step.
    Each certainty is weighed alone, so the order they are met in does not matter. S.speedPerceive.drift false: the walk
    as it was. */
 const SPm=S.speedPerceive;
 if(SPm&&SPm.on===true&&SPm.drift!==false){
  const outer=this._grewLog,outerFor=this._grewFor,L       =[];
  this._grewLog=L;this._grewFor=u;
  try{perceive.call(this,u);}
  finally{this._grewLog=outer;this._grewFor=outerFor;
   /* a look of his inside another of his: what it wrote is the outer look's too */
   if(outer&&outerFor===u)for(let i=0;i<L.length;i++)outer.push(L[i]);}
  const sign=this.quirkSign(u,'scan-drift')||1,facing=u.head??u.angle??0;
  const first=new Map();
  for(let i=0;i<L.length;i+=2){const id       =L[i];if(!first.has(id))first.set(id,L[i+1]);}
  for(const [id,was] of first){
   const now=u.spotted[id];if(!(now>was))continue;
   const t=this.entity(id);if(!t)continue;
   const bearing=CinderDMath.atan2(t.y-u.y,t.x-u.x)-facing;
   const side=CinderDMath.sin(CinderDMath.atan2(CinderDMath.sin(bearing),CinderDMath.cos(bearing)));
   if(side*sign<0)u.spotted[id]=was+(now-was)*(1-drift*.45);
  }
  u.seen=(u.seen||[]).filter((id     )=>!(id in u.spotted)||u.spotted[id]>=.9);
  return;
 }
 const before=u.spotted?{...u.spotted}:{};
 perceive.call(this,u);
 /* Sides are his eyes' sides: where his head is pointed (senses.js), not where his trunk is. */
 const sign=this.quirkSign(u,'scan-drift')||1,facing=u.head??u.angle??0;
 /* Speed 7.3 (S.speedPerceive, weapons.js): only a certainty that grew in this look is ever taken down, so the side is
    worked out only for those; every other one is left as it was, as before, without the arithmetic. Without a store
    of the infected, finding whom a key names keeps nothing either, so it is not asked for those; with one, a row's
    handle is made the first time it is asked for, so it is asked as before. */
 const grewOnly=!!(S.speedPerceive&&S.speedPerceive.on===true),pureLook=grewOnly&&!this.Z;
 for(const id in u.spotted||{}){
  if(pureLook&&!(u.spotted[id]>(before[id]||0)))continue;
  // Object keys are strings; entity() resolves infantry by numeric index, so restore the type.
  const t=this.entity(/^-?\d+$/.test(id)?Number(id):id);
  if(!t)continue;
  if(grewOnly&&!(u.spotted[id]>(before[id]||0)))continue;
  const bearing=CinderDMath.atan2(t.y-u.y,t.x-u.x)-facing;
  const side=CinderDMath.sin(CinderDMath.atan2(CinderDMath.sin(bearing),CinderDMath.cos(bearing)));
  // Weak side: the growth this tick is reduced, so it takes longer to reach certainty.
  if(side*sign<0){
   const was=before[id]||0,now=u.spotted[id];
   if(now>was)u.spotted[id]=was+(now-was)*(1-drift*.45);
  }
 }
 u.seen=(u.seen||[]).filter((id     )=>!(id in u.spotted)||u.spotted[id]>=.9);
};

/* Acquisition and fire discipline. The aim clock is the acquisition skill; burst length and
   the decision to hold at excessive range are discipline; the reluctance to change target is
   the fixation quirk. */
P.shoot=function(u     ,target     ){
 const p=u&&!u.vehicle&&!u.zombie?this.ensurePerson(u):null;
 if(!p||!p.skills)return shoot.call(this,u,target);
 const w=this.ensureWeapon?this.ensureWeapon(u):null;

 if(target&&target.id!==undefined&&u.aimTarget!=null&&u.aimTarget!==(target.id??'area')){
  // A man fixated on his current target is slow to accept a new one.
  const hold=this.quirk(u,'fixation');
  if(hold&&this.time<(u.fixationUntil||0))return;
  if(hold)u.fixationUntil=this.time+hold*1.1;
 }
 /* A disciplined man does not spray at a target beyond what he can actually hit, and a
    patient one waits for a better presentation rather than taking a marginal shot. */
 if(w&&target){
  const d=this.rangeTo?this.rangeTo(u,target):dist(u,target);   // (Open sky 7.364) up to a man in the air, not over the ground under him
  const reach=this.engagementStandoff?this.engagementStandoff(u):w.range*.4;
  /* ...unless he has been told to engage it. An order to fire (a range practice's "at your target, go
     on", drills.js), to suppress, or to lay fire on a position — the base of fire's area, which is the
     section commander's decision about range and not his (ai-soldier.js firePlan) — is not his to
     second-guess. A disciplined man in a base of fire used to hold his fire on the very position he
     had been put there to keep down. */
  const ordered=u.fireOrder||u.order==='suppress'||(u.fireAt&&typeof u.fireAt.id==='string'&&u.fireAt.id.startsWith('area:')&&dist(target,u.fireAt)<14);
  if(d>reach*1.55&&p.skills.discipline>.55&&!ordered){
   u.intent='Holding fire: beyond the range he trusts';
   return;
  }
  /* (Frame of mind 7.313) with the frame of mind on, the patient kind wants a better shot before he gives his place away
     (frame-of-mind.ts pressPlan): the die thrown here is not thrown */
  const patience=this.quirk(u,'patient'),MIND=S.mindModel;
  if(!(MIND&&MIND.on===true)&&patience>.5&&target.posture==='prone'&&d>reach&&this.random()<patience*.25){
   u.intent='Waiting for a better presentation';
   return;
  }
 }
 // Acquisition changes how long the aim clock runs. weapons.js sets aimReady on target change.
 const hadTarget=u.aimTarget;
 const before=this.stats.shots;
 /* The shot's calm reads its target (weaponSpec, above). */
 u._shotTarget=target||null;
 try{shoot.call(this,u,target);}finally{u._shotTarget=undefined;}
 if(u.aimTarget!==hadTarget&&u.aimReady>this.time){
  const skill=p.skills.acquisition;
  const factor=(1.3-skill*.5)*(1+this.quirk(u,'slow-mount')*.25*(u.path&&u.path.length?1:0));
  u.aimReady=this.time+(u.aimReady-this.time)*factor;
 }
 if(this.stats.shots>before){
  /* Practice is recorded for what he actually did. Rounds fired teach very little; rounds
     fired at something he could see teach more, and hitting it teaches most. */
  this.practise(u,'marksmanship',u.seen&&u.seen.length?1.6:.35);
  this.practise(u,'handling',.5);
  if(u.seen&&u.seen.length)this.practise(u,'discipline',.9);
  // A heavy trigger finger keeps the burst going past where it was supposed to end.
  const extra=this.quirk(u,'heavy-trigger');
  if(extra>.4&&w&&w.burst>1&&u.burstRemaining===0&&this.random()<extra*.5){
   u.burstRemaining=1+Math.floor(extra*3);
   u.cooldown=0;
   u.intent='Burst running long';
  }
 }
};

P.reloadWeapon=function(u     ){
 const before=u.rounds;
 reload.call(this,u);
 if(u.rounds>before)this.practise(u,'handling',2.2);
};

/* Hesitation at first contact, and the two cover temperaments. These sit on top of whatever
   the tactical planner decided, so they bend behaviour rather than replacing it. */
P.thinkUnit=function(u     ){
 think.call(this,u);
 const p=u&&u.alive&&!u.zombie&&!u.vehicle?this.ensurePerson(u):null;
 if(!p||!p.skills||u.manual)return;

 if(u.seen&&u.seen.length&&!u.everInContact){
  u.everInContact=true;
  const freeze=this.quirk(u,'first-contact');
  if(freeze>.25){
   u.reactionUntil=Math.max(u.reactionUntil||0,this.time+.35+freeze*.9);
   u.intent='First contact: a beat before he reacts';
  }
 }
 if(u.seen&&u.seen.length)this.practise(u,'observation',.4);

 /* (The 6.2 review, S.infectedDrillsModel in ai-section.js: an officer's job, or a man's errand against the infected, is
    his own; there is no covering fire to move before, and his line is his job's.) */
 const own=!!(S.infectedDrillsModel&&S.infectedDrillsModel.on&&(u.police||u.errand&&this.infectedDrillsAside&&this.infectedDrillsAside()));
 if((u.coverId!=null||u.tacticalRole==='COVER')&&!own){
  const shy=this.quirk(u,'cover-shy'),bound=this.quirk(u,'cover-bound');
  if(shy>.45&&u.suppression<.3&&u.path.length===0&&this.time>(u.shyAt||0)){
   u.shyAt=this.time+9;u.commitUntil=0;
   u.intent='Moving before the covering fire is set';
  }else if(bound>.45&&u.path.length&&u.suppression>.15&&!(u.fireEscape&&this.time-u.fireEscape.at<4)){
   /* ...but not out of a fire: the heat is not fire he can wait out lying down (Field Kit 3.1). */
   u.path=[];u.commitUntil=this.time+1.6;
   u.intent='Staying down longer than he needs to';
  }
 }
};

/* Time under fire teaches composure and nothing else; it is the only skill that is trained by
   simply being there. Stress recovery then keys off composure rather than raw training, so
   the veteran who has been shelled before settles quicker. */
P.step=function(dt     ){
 if(this.result)return;
 for(const u of this.units){
  if(!u.alive||u.zombie)continue;
  const p=this.ensurePerson(u);
  if(!p||!p.skills)continue;
  if(u.suppression>.12||(u.seen&&u.seen.length)){
   this.practise(u,'composure',dt*3);
   if(u.path&&u.path.length)this.practise(u,'fieldcraft',dt*4);
  }
  // Composure is what actually resists suppression, once a man has it.
  if(u.suppression>0){
   const cool=this.quirk(u,'cool');
   u.suppression=clamp(u.suppression-dt*(p.skills.composure*.06+cool*.05),0,1);
  }
 }
 step.call(this,dt);
};

/* A readable summary for the interface and the tests. */
P.personProfile=function(u     ){
 const p=this.ensurePerson(u);
 if(!p||!p.skills)return null;
 return{
  name:p.name,experience:p.experience,training:p.training,
  skills:Object.keys(SKILLS).map(k=>({key:k,label:SKILLS[k].label,note:SKILLS[k].note,
   value:p.skills[k],learned:p.growth[k]||0})),
  quirks:p.quirks.map((q     )=>{
   const info=this.quirkInfo(q.id);
   return{id:q.id,label:info.label,note:info.note,kind:info.kind,deep:!!info.deep,
    strength:q.strength,effective:this.quirk(u,q.id),
    trainable:info.deep?'Not trainable':Math.round(info.mitigation*100)+'% trainable'};
  })
 };
};

if(typeof module!=='undefined'&&module.exports)module.exports={SKILLS,QUIRKS};
})(typeof globalThis!=='undefined'?globalThis:this);
