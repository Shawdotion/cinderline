/* GENERATED from src/weapons.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Explicit, auditable weapon presets. Ballistics and human timing remain approximations. */
(function(){const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;const setup=P.setup,spawn=P.newInfantry,shoot=P.shoot,think=P.thinkUnit,sound=P.sound;
const W     ={m4a1:{name:'M4A1 carbine',caliber:'5.56×45 mm',mass:.004,drag:.00135,speed:880,range:500,cyclic:825,magazine:30,reserve:180,reload:3,spread:1.1,aim:.65,burst:1,pause:.65,move:1,sound:'m4a1_556'},m249:{name:'M249 SAW',caliber:'5.56×45 mm',mass:.004,drag:.00135,speed:915,range:600,cyclic:750,magazine:200,reserve:600,reload:7,spread:1.4,aim:.9,burst:4,pause:3.5,move:.85,sound:'m249_556'},m240b:{name:'M240B machine gun',caliber:'7.62×51 mm',mass:.0095,drag:.00096,speed:840,range:800,cyclic:600,magazine:100,reserve:500,reload:8,spread:1.3,aim:1.1,burst:7,pause:4.5,move:.72,sound:'m240b_762'},m110:{name:'M110 SASS',caliber:'7.62×51 mm',mass:.0095,drag:.00096,speed:790,range:800,cyclic:null,magazine:20,reserve:100,reload:3.5,spread:.5,aim:1.4,burst:1,pause:2.5,move:.95,sound:'m110_762'},launcher:{name:'84 mm recoilless rifle',caliber:'84 mm HEAT (generic)',mass:1,drag:.0004,speed:110,range:300,cyclic:null,magazine:1,reserve:3,reload:7,spread:1,aim:1.8,burst:1,pause:5,move:.9,sound:'launcher_placeholder'}};
/* ---- vehicle armament ---------------------------------------------------------------------

   Two fictional guns, built to the proportions of real ones so the numbers behave. Both are
   NATURE-BASED: a gun of this size does not fire one thing. The crew call for a nature by what
   they are shooting at, and the two natures differ in mass, muzzle velocity, drag, what they
   do to armour and whether they burst at all.

   `penetration` is metres of RHA equivalent at the muzzle. Kinetic natures lose it with
   velocity down range; a shaped charge or a bursting shell does not, because its effect is
   chemical and forms at the target. These are scenario parameters sitting in a plausible
   published band, not penetration tables — see UPDATE-CANNON-12.md.

   The names are the game's convention: guns are named for the historical pieces they echo,
   and those were named for birds of prey. A falconet was a light gun; a culverin was a long
   heavy one. The carrier that carries the light gun is the Kestrel. */
/* ---- mounted machine guns -------------------------------------------------------------------

   Two more, for the ring mounts. Both are real-class weapons in the sense that their figures sit
   where those of a heavy machine gun and an automatic grenade launcher sit; neither is a model
   of a specific one.

   The .50 matters because it is the first thing in this game that a light vehicle's skin does
   not stop: 12.7 mm goes through the side of a utility vehicle and out the far side, which is
   what makes a gun truck versus a gun truck a short engagement. */
Object.assign(W,{
 m2hb:{name:'M2HB heavy machine gun',caliber:'12.7×99 mm',vehicle:true,
  mass:.042,drag:.00058,speed:890,range:1800,cyclic:520,magazine:100,reserve:600,reload:11,
  spread:1.15,aim:1.0,burst:6,pause:4.0,move:.7,sound:'m2hb_127',penetration:.022},
 mk19:{name:'Mk 19 grenade launcher',caliber:'40×53 mm',vehicle:true,
  /* A low-velocity spinning grenade: it arcs, it is slow, and every round bursts. Against men
     behind a wall it is the only thing on a light vehicle that reaches them. */
  mass:.24,drag:.0021,speed:241,range:1500,cyclic:350,magazine:48,reserve:192,reload:13,
  spread:2.4,aim:1.3,burst:4,pause:4.8,move:.6,sound:'mk19_40',
  explosive:true,blastScale:.34,penetration:.05},
 falconet30:{name:'Falconet 30 autocannon',caliber:'30×173 mm',vehicle:true,
  range:3000,cyclic:200,magazine:100,reserve:300,reload:14,spread:.55,aim:.9,burst:3,pause:2.2,move:.9,
  sound:'falconet_30',cannon:true,
  // Defaults describe the armour-piercing nature, which is what the descriptor panel reads.
  mass:.235,drag:.00016,speed:1385,penetration:.1,
  natures:{
   ap:{label:'APFSDS-T',round:'apfsds',mass:.235,speed:1385,drag:.00016,penetration:.1,rounds:120,
    note:'Discarding-sabot dart. Nothing to burst; everything is in the rod.'},
   he:{label:'HEI-T',round:'he',mass:.36,speed:1080,drag:.00038,penetration:.006,explosive:true,
    blastScale:.32,rounds:180,note:'Bursts on impact. Effective against troops, not armour.'}
  }},
 culverin120:{name:'Culverin 120 mm L/55',caliber:'120×570 mm smoothbore',vehicle:true,
  /* magazine 1 is the round in the breech; `reload` is the loading cycle, which is what sets
     the rate of fire. With a fit loader that is about nine rounds a minute. */
  range:4000,cyclic:null,magazine:1,reserve:42,reload:4.8,spread:.1,aim:1.8,burst:1,pause:.9,move:.95,
  sound:'culverin_120',cannon:true,
  mass:4.6,drag:.000045,speed:1750,penetration:.65,
  natures:{
   ap:{label:'APFSDS',round:'apfsds',mass:4.6,speed:1750,drag:.000045,penetration:.65,rounds:24,
    note:'Tungsten long rod at 1750 m/s. 7 MJ at the muzzle, about 570 mm of RHA at 2 km.'},
   he:{label:'HE-frag',round:'he',mass:15,speed:1100,drag:.00013,penetration:.055,explosive:true,
    blastScale:2.6,rounds:18,note:'Bursting shell. Wrecks light armour and everything standing near it.'}
  }}
});
/* (Their fire) each cartridge's propellant (kg) and whether the gun feeds from a belt, which throws a link with every
   case: what a gun's flash, its smoke and its empties are drawn from (EST, the loads these guns echo: M855 1.68 g and
   the carbine's 1.62, M80 2.95 g, the M110's M118LR 2.85 g, the .50's M33 15 g, a 40 x 53 mm grenade's 4.5 g). Nothing
   in a battle reads them. */
for(const [id,c,belt] of [['m4a1',.00162,0],['m249',.00168,1],['m240b',.00295,1],['m110',.00285,0],['m2hb',.015,1],['mk19',.0045,1]])
 if(W[id]){W[id].charge=c;if(belt)W[id].belt=true;}
S.weaponProfiles=W;
P.weaponOptions=function(u     ){
 if(u.vehicle)return S.vehicleClasses?.[u.vehicleClass]?.guns||['falconet30'];
 return u.weapon==='MG'?['m249','m240b']:u.weapon==='MARKSMAN'?['m110']:u.weapon==='AT'?['launcher']:['m4a1'];};
/* The nature a gun falls back to when nobody has called for one. */
P.defaultNature=function(w     ){return w.natures?(w.natures.he?'he':Object.keys(w.natures)[0]):null;};
P.equipWeapon=function(u     ,id     ){if(!W[id]||!this.weaponOptions(u).includes(id))return false;u.weaponId=id;const w=W[id];u.rounds=w.magazine;u.reserveRounds=w.reserve;u.burstRemaining=0;u.aimTarget=null;u.aimReady=0;u.reloadUntil=0;u.spotted={};
 if(w.natures){u.ammo={};for(const k in w.natures)u.ammo[k]=w.natures[k].rounds;u.nature=this.defaultNature(w);u.rounds=0;}
 return true;};
P.ensureWeapon=function(u     ){if(!u.weaponId||!this.weaponOptions(u).includes(u.weaponId))this.equipWeapon(u,this.weaponOptions(u)[0]);return W[u.weaponId];};
P.setup=function(){setup.call(this);for(const u of [...this.units,...this.vehicles])this.ensureWeapon(u);};
P.newInfantry=function(...args       ){const u=spawn.apply(this,args);this.ensureWeapon(u);return u;};
/* The nature currently up the spout is merged over the gun, so everything downstream — muzzle
   velocity, mass, drag, energy, penetration, whether the round bursts — comes from the round
   actually loaded rather than from the gun's nameplate. */
P.weaponSpec=function(u     ){const w=this.ensureWeapon(u);
 /* Nothing to describe. A vehicle with no main armament has no spec, and every caller that
    reads one is asking about a gun that is not there. */
 if(!w)return{name:'None',range:0,speed:0,mass:0,drag:0,magazine:0,reserve:0,reload:0,
  spread:0,aim:0,burst:0,pause:1,move:1,energy:0,interval:1,unarmed:true};
 const nature=w.natures&&w.natures[u.nature||this.defaultNature(w)];
 /* One copy, and it belongs to this call. The links above this one (people.js, experience.js,
    flares.js and the rest) write their change into it instead of spreading a copy each: a man's
    spec used to be copied three or four times a call, about fifty calls a step, mostly for a
    caller that reads one field (movementFactor reads .move). Every path here builds a new
    object, so nothing a caller kept from an earlier call is touched. Same fields, same order.
    A caller that reads one field only names it: `need` (movementFactor reads .move, once for every
    man walking every step, about 85% of the time spent in this chain at sk360; the fire decision and
    target choice read .range). A link that changes other fields (the dispersion, the cadence, the
    report) leaves its arithmetic undone for that caller, and still does anything else it did (the
    person made, the vehicle set up) in the same order. No link changes .move or .range. A link that
    does not know about `need` does all its work: the same field, slower. */
 const m=nature?{...w,...nature}:{...w};
 m.energy=.5*m.mass*m.speed*m.speed;m.interval=m.burst>1?60/m.cyclic:m.pause;
 return m;};
P.reloadWeapon=function(u     ){const w=this.ensureWeapon(u);
 /* A gun loaded a round at a time draws from the natures it is carrying, not from a pool. If
    the nature the gunner called for is gone the loader puts up whatever is left, which is how
    a tank ends a battle firing high explosive at armour. */
 if(w.natures){
  const wanted=u.nature||this.defaultNature(w);
  const key=(u.ammo?.[wanted]>0)?wanted:Object.keys(w.natures).find(k=>u.ammo?.[k]>0);
  if(!key){u.rounds=0;u.cooldown=2;u.intent='Ammunition expended';return;}
  const drawn=Math.min(w.magazine,u.ammo[key]);
  u.nature=key;u.ammo[key]-=drawn;u.rounds=drawn;
  u.reserveRounds=Object.values(u.ammo).reduce((s     ,n     )=>s+n,0);
  u.cooldown=w.reload*(this.loadFactor?.(u)||1);
  u.reloadUntil=this.time+u.cooldown;u.burstRemaining=0;u.aimTarget=null;
  u.intent='Loading '+w.natures[key].label;
  this.sound('reload',u);
  return;
 }
 const pooled=['economy','survival'].includes(this.mode);const available=pooled?this.modeState.ammo[u.team]:u.reserveRounds;if(available<=0){u.cooldown=1;u.intent='Out of ammunition';return;}const count=Math.min(w.magazine,available);u.rounds=count;if(!pooled)u.reserveRounds-=count;u.cooldown=w.reload*(this.handlingFactor?.(u)||1);u.reloadUntil=this.time+u.cooldown;u.burstRemaining=0;u.aimTarget=null;u.intent='Reloading '+w.name;this.sound('reload',u);};
/* Whether a man is standing in a grove: asked of every man by every man who looks at him, so kept on him until he
   moves or the ground changes, which gives the same answer (Theatre 5.0). */
P.groveAt=function(v     ){
 const Z=this.zones;let c=v._grove;
 if(c&&c.x===v.x&&c.y===v.y&&c.z===Z&&c.n===Z.length)return c.in;
 const inside=Z.some((z     )=>z.type==='grove'&&(S.inGrove?S.inGrove(z,v.x,v.y):dist(z,v)<z.r));
 if(!c)c=v._grove={x:0,y:0,z:null,n:0,in:false};
 c.x=v.x;c.y=v.y;c.z=Z;c.n=Z.length;c.in=inside;
 return inside;
};
/* Speed 7.3, perceive: S.speedPerceive.on is the switch (off: every look exactly as 7.2 made it; it can be thrown
   between any two steps, since nothing is kept from one look to the next).

   A man looking round asks, of every enemy, how far he can make him out (the grove, his posture, the light, where the
   eye is pointed) and only then whether there is a line to him at all. In a big battle there is none for ninety-eight
   pairs in a hundred, and the answer is already written down: the sight batch worked his lines out at the end of the
   last step (sight-lines.js), and `sight` reads that answer first and stops on it. For such a pair all of the asking
   ends in the same place: no line, so his certainty about that man falls by elapsed*0.8. So the batch's answer is read
   first (his row found once, as _sightPre finds it), and a pair it says has no line goes straight to that fall. A big
   woodland skirmish asked the eye about 1.5 million times in its first twelve seconds; now about forty thousand.

   Exact because nothing skipped changes anything else, or the pair is not skipped:
   - the grove, the posture, the dark rate, the light factor and the eye's arithmetic are worked out from what is there
     and kept nowhere; the grove is a memo of a fixed thing (zones are not changed in a battle), and the light grid
     fills its tiles in the same order whenever they are first read (power.js);
   - the light a man stands in is kept the first time anybody asks in a tick (senses.js levelAtCached), so whether he
     was looked at before or after he moved decides what everybody sees him by. A look that might ask it (at night with
     an eye not used to the dark, or by day where rooms have their own light), when nobody has yet this tick, asks it
     exactly when the eye would have (senses.js eyeAsksLight) and leaves the rest undone;
   - the room a man is in is kept for the tick as well (strongpoints.js roomAtCached), and the only room that can appear
     in a battle is the house's, read from its walls once (cqb-forces.js): until then in the house, nothing is skipped;
   - `sight` clears the leaning head it last saw (`_sightPart`, read by corners.js conspicuity): a pair is skipped only
     when there is none to clear;
   - no dice are thrown on the way; the batch's answer is the one `sight` would have read; and with the answers still
     out on other cores the look asks line by line, so the battle waits for them where it always did.
   Two smaller things with it, both plain reads and both exact: his own side is passed over on its first test, and how
   well he observes is asked once a look (below). */
const SP=S.speedPerceive=S.speedPerceive||{on:true};
/* Whether a room can still appear in this battle (the house's, read from its walls on the first clearing). */
const roomsFixed=(sim     )=>{if(sim.scenario!=='house')return true;const b=sim.buildings&&sim.buildings[0];if(!b||b.rooms)return true;const H=sim.cqbHouseRun;return !!(H&&(H.read||H.done));};
/* Room: the farthest a look of his can ask a line along. A look asks a line only to a man nearer than his range times
   his glass (`los` below), and by day every part of that range has a top: his weapon's sight (500 m, 600 for a scout,
   800 for a marksman without kit) times the day's visibility; a hull's profile, the biggest (1.5); no grove; the light
   at a man no more than the day's (lightFactor is 1 by day); no night sight (by day it does nothing); the eye's centre
   (senses.js: 1, its edges 0.6 and 0.35, and the dark only lowers it) or his trade optic; his glass at its strongest.
   The sight batch (sight-lines.js) leaves out the pairs further apart than this, so that a battle across kilometres
   does not work out lines no look will ask for; a line asked for anyway is worked out where it is asked, as a line the
   batch has no answer for always was, so no answer changes, only where the work is done. In the dark the light at a
   man has no top (a flare's over the dark's), and a hull's, a gunner's or a machine's eye is not this one: those
   leave nothing out. */
P.sightReach=function(u     ){
 if(!u||u.vehicle||u.mech||u.isRow||!this.units||this.units[u.id]!==u)return Infinity;
 const amb=this.ambientLight?this.ambientLight():1;
 if(!(amb>=.99))return Infinity;
 const AK=S.attachModel,G=AK&&AK.on&&this.glassOf?this.glassOf(u):null;
 const base=(u.weapon==='MARKSMAN'&&!(AK&&AK.on)?800:u.weapon==='SCOUT'?600:500)*this.visibility;
 /* (Through the glass 7.345) and his binoculars, whether or not they are up this look */
 const B=AK&&AK.on&&this.binosGlass?this.binosGlass(u):null;
 const glass=Math.max(1,G?Math.max(G.Mh||1,G.Ms||1):1,B?B.Ms:1),optic=u.tradeOptic>1?u.tradeOptic:1;
 return base*1.5*glass*optic;
};
P.perceive=function(u     ){const w=this.ensureWeapon(u),elapsed=clamp(this.time-(u.lastPerception??this.time-.4),0,1);u.lastPerception=this.time;u.spotted??={};u.seen=[];/* (On the rail 7.37.19) a marksman's 800 m stood for the telescope on his rifle: with the kit on, his glass is his reach (attach.ts glassOf) */const AK=S.attachModel,G=AK&&AK.on&&this.glassOf?this.glassOf(u):null;const sightRange=(u.weapon==='MARKSMAN'&&!(AK&&AK.on)?800:u.weapon==='SCOUT'?600:u.vehicle?600:500)*this.visibility;
 /* The batch's answer first (Speed 7.3, above), and whether this look might be the first to ask the light at a man. */
 const fast=SP.on===true&&!!this._sightPre&&roomsFixed(this);let askLight=true;
 if(fast){const night=this.isDark?this.isDark():false,IL=S.interiorLightModel;
  askLight=night?u._adapt!=null&&u._adapt<.995:!!(this.interiorLight&&IL&&IL.on===true&&IL.perception!==false);}
 /* (As dark as it is 7.421) By the law of sight every eye's reach in the dark is asked of the light on the man looked at, so it is
    asked once at the head of his turn, whichever way the look then goes, and kept for the tick (flares.ts luxOn). */
 const law=!!(S.nightLit&&S.nightLit()&&this.luxOn&&this.isDark&&this.isDark());
 /* Light is local at night (flares.js): the range at which a man can be seen is what the light AT HIM allows. */
 const lit=!!(this.lightFactor&&(this.hasLocalLight?this.hasLocalLight():this.flares&&this.flares.length));
 /* ...and in the dark a shape is made out more slowly as well as nearer: a man is sure of what he is looking at in daylight in a second, and by starlight in several. */
 const dark=!!(this.darkRate&&this.ambientLight&&this.ambientLight()<.9);
 /* A man with a night sight sees further in the dark and makes things out faster; it does nothing by day.
    Without one, a man low to the ground in the dark has no skyline behind him: crouching or lying down
    hides him far more than it does by day, and a flare over him gives him his outline back — and so
    does his own muzzle flash, which is a point of light nobody needs a skyline to see. */
 const nv=dark&&(this.gogglesOn?this.gogglesOn(u):u.nightSight);
 /* Where his head is pointed (senses.js): the centre of the eye, the periphery that catches only movement, and nothing behind. */
 const eyes=!!this.eyeWeight,asks=fast&&eyes?this.eyeAsksLight:undefined,rowOf=fast?this._sightRow:undefined,answerOf=S.sightRowAnswer;let rowL     =fast&&rowOf&&answerOf?undefined:null,rowAt=0;
 /* With the switch on: his own side is passed over on its first test (the same three plain reads, the cheapest
    first), and how well he observes is asked once, at the first man he has a clear line to, and kept for the look:
    nothing in a look changes it, and the asking keeps nothing but what its first call made (his person, his talent). */
 const myTeam=u.team;let obsF;
 /* (Wheels and tracks 7.344) A hull's glass is the glass of the point that sees each man (vision.ts pointGlass: its
    gunner's sight), chosen by the eye for him; read below as a man's own glass is. */
 const VG=u.vehicle?this.pointGlass:undefined;
 /* (Drift 7.40.3) A look whose certainties experience.js's scanning drift will weigh: every certainty written in it is
    written down first with what it was (as trucks.js's and z-percept.js's writes are), so the drift finds those that
    grew without copying every certainty the man holds and walking them all. */
 const GL=this._grewFor===u?this._grewLog:undefined;
 /* What has left the field is not there to be seen (Honours 2.8): a vehicle that drove off, a prisoner
    taken away, a man lifted out. A departed carrier stayed "alive" and in every sight picture, and a
    tank laid its main gun on it — off the map — while its coaxial gun waited for the turret. */
 for(const v of this.perceptionCandidates(u)){if(fast?v.team===myTeam||!v.alive||v.editorRemoved:!v.alive||v.editorRemoved||v.team===u.team)continue;
  if(law)this.luxOn(v);
  if(fast&&this._sightPart===null){
   /* His row of the batch, found the first time it is wanted, as _sightPre would have found it then. */
   if(rowL===undefined){rowL=rowOf.call(this,u);if(rowL)rowAt=rowL.lastRow*rowL.nT;}
   if(rowL&&answerOf(this,rowL,rowAt,v)===0){
    /* Nobody has asked the light at him this tick: it is asked here if the eye would have asked it (senses.js
       eyeAsksLight), and the rest of the look is left undone as before. */
    let quiet=!askLight||!eyes||v.vehicle||v._llT===this.tick;
    if(!quiet&&asks!==undefined){quiet=true;if(asks.call(this,u,v,dist(u,v)))this.levelAtCached(v);}
    if(quiet){if(GL!==undefined)GL.push(v.id,u.spotted[v.id]||0);u.spotted[v.id]=clamp((u.spotted[v.id]||0)+(-elapsed*.8),0,1);continue;}}}
  const distance=dist(u,v),concealed=this.groveAt(v),profile=v.vehicle?1.5:v.posture==='prone'?.55:v.posture==='crouch'?.8:1,low=dark&&!nv&&profile<1&&!(this.time-(v.shotAt??-99)<(S.conspicuityModel?.firingFor??3)&&!v.suppressor)?Math.pow(profile,2-this.darkRate(v)):profile,eye=eyes?this.eyeWeight(u,v,distance):null,eyeRate=eye?eye.rate:1,Gv=VG!==undefined&&eye?VG.call(this,u,v):G,/* (As dark as it is 7.421) what he looks with: his eye, his goggles, or the sight or the man at the point a hull sees from (vision.ts nightEye) */NE=law?(VG!==undefined&&eye&&this.nightEye?this.nightEye(u,v):nv?(u.mech?'heat':'tube'):null):null,range=sightRange*low*(concealed?.5:1)*(NE==='heat'?this.heatFactor(v):NE==='tube'?this.tubeFactor(v,u):lit||law?this.lightFactor(v):1)*(nv&&!law?2.2:1)*(eye?eye.range:1),/* (By their own light 7.422) his lamp, if it is lit and he can see it at all: a point of light, seen from much farther than the man (lamp-kit.ts) */LP=law&&eyeRate>0&&(v.torch||v.vehicle&&this._beamWho)&&this.lampSeen?this.lampSeen(u,v):0,gH=Gv&&eyeRate>0&&(u.aimTarget===v.id||(u.spotted[v.id]||0)>=Gv.held),gM=Gv&&eyeRate>0?(gH?Gv.Mh:Gv.Ms):1,gS=gM>1?(gH?1:Gv.search):0,los=eyeRate>0&&(distance<range*gM||distance<LP)&&this.sight(u,v),/* Leaves between them (trees.js): a crown or a bush in the line hides him — asked only of a man there is a line to. */leaf=los&&this.foliageSee?this.foliageSee(u,v):1,byLamp=los&&distance<LP*leaf,clear=los&&(byLamp||distance<range*gM*leaf);let certainty=u.spotted[v.id]||0;/* Smoke between them (smoke.ts smokeSee): through thin smoke a shape is made out more slowly; 1 in clear air and with the smoke field off. */
const smoky=clear&&this.smokeSee?this.smokeSee(u,v):1;
/* (By their own light 7.422) a lamp turned his way needs no making out: as quick, however far, as a man by day across a street */
certainty=clamp(certainty+(byLamp?leaf*eyeRate*elapsed*(this.observationFactor?.(u)||1)/(.45+Math.min(distance,60)/150)*smoky:clear?leaf*eyeRate*elapsed*(fast?(obsF!==undefined?obsF:(obsF=this.observationFactor?.(u)||1)):(this.observationFactor?.(u)||1))/(gS>0?1/Math.max(distance<range*leaf?1/(.45+distance/150):0,gS/(.45+distance/gM/150)):(.45+distance/150))*this.conspicuity(v)*(dark?(NE==='heat'?this.heatRate(v):NE==='tube'?this.tubeRate(v,u):nv?Math.max(.55,this.darkRate(v)):this.darkRate(v)):1)*smoky:-elapsed*.8),0,1);if(GL!==undefined)GL.push(v.id,u.spotted[v.id]||0);u.spotted[v.id]=certainty;if(clear&&certainty>=.9)u.seen.push(v.id);}
 if(u.seen.length){u.seen.sort((a     ,b     )=>{const x=this.entity(a),y=this.entity(b);return(dist(u,x)+(u.weapon==='AT'&&x.vehicle?-500:0))-(dist(u,y)+(u.weapon==='AT'&&y.vehicle?-500:0));});const t=this.entity(u.seen[0]);u.memory={x:t.x,y:t.y,time:this.time,id:t.id,vehicle:!!t.vehicle,source:'sight'};}else {/* A gun that is still tracking a known target does not lose its sight picture
   because the target ducked; only an actor with nothing to track starts again. */
  /* A gun still tracking a known target does not lose its sight picture because the target
     ducked, and neither does a man laying on a SECTOR: searching fire is aimed at ground, and
     ground cannot go out of sight. Without the second clause a rake cleared its own lay on
     every frame — which is every frame, because a man raking a frontage can see nobody by
     definition — and the sight picture restarted forever without a round ever leaving. */
  /* (Hot metal 7.37.8) nor a man swinging with a jet he has taken on (rotors.ts rotorShootAt): it is in no list of the men
     he sees, and clearing his lay whenever he saw no man restarted his sight picture three times a second */
  if(!(u.vehicle&&u.gunTarget!=null)&&!(u.rakeBurstUntil>this.time)&&!(u.jetUntil>this.time))u.aimTarget=null;
  if(u.memory&&this.time-u.memory.time>14)u.memory=null;}
};

/* The range a role wants to fight at, as a fraction of its weapon's effective range.
   A machine gunner sets up long and stays there; a carbine closes; a rocket team has to get
   close enough to hit. These fractions are scenario tuning, not doctrine citations, but the
   ORDERING between roles is the point: it is what makes one battle contain both a support
   element firing at several hundred metres and an assault element inside 50 m. */
P.engagementStandoff=function(u     ){
 const w=this.ensureWeapon(u),preference=
  u.weapon==='MARKSMAN'?.62:
  u.weapon==='MG'?.5:
  u.vehicle?.45:
  u.weapon==='SCOUT'?.35:
  u.weapon==='AT'?.3:.28;
 return clamp(w.range*preference,25,w.range*.9);
};
/* A squad reacts to contacts it could plausibly engage. The previous 48 m filter predated
   the move from a 30 m sight radius to 500-800 m weapon sights: once units began engaging at
   over 100 m they never again closed to 48 m, so no squad ever registered a contact and the
   entire plan layer collapsed to ADVANCE. */
P.squadContactHorizon=function(us     ){
 let r=0;for(const u of us){const w=this.ensureWeapon(u);if(w&&w.range>r)r=w.range;}
 return Math.max(120,r);
};
P.thinkUnit=function(u     ){think.call(this,u);
 /* Where a man stops to fire is his section drill's decision (ai-section.js), made with the rest of
    the section in view. This halt is kept only for the partial stacks that do not load it. */
 if(this.aiThink)return;
 if(!u.alive||u.zombie||u.buildSite||u.manual||!u.seen.length)return;
 // Elements that are withdrawing, flanking or assaulting are moving for a reason. They do
 // not stop to trade fire the moment something appears.
 if(u.plan==='WITHDRAW'||u.plan==='FLANK'||u.plan==='ASSAULT')return;
 const t=this.entity(u.seen[0]);if(!t)return;
 const d=dist(u,t),standoff=this.engagementStandoff(u);
 // Halt only once inside the band this role wants to fight at. Halting on ANY visible
 // contact meant every engagement froze wherever line of sight first opened, which pinned
 // every weapon to the same distance and stopped anyone from ever closing.
 if(d>25&&d<standoff*1.25&&this.sight(u,t)&&u.suppression<.6){u.path=[];u.intent='Establishing aimed fire on observed contact';u.commitUntil=this.time+2;}};
/* How far a held sight picture stretches, in radians: inside the first it is still on, past the second it
   starts again. */
const HELD={on:.03,off:.14};S.heldAimModel=HELD;
/* (The trial) u.longShot: told to fire at a mark at a known distance, he fires as far as that (sim.ts fireWhenReady) */
P.shoot=function(u     ,target     ){if(u.zombie)return shoot.call(this,u,target);const w=this.ensureWeapon(u);if(u.rounds<=0){this.reloadWeapon(u);return;}if(this.time<(u.reloadUntil||0))return;/* (Open sky 7.364) the range to him, up to him when he is in the air (operations.ts rangeTo) */const d=this.rangeTo?this.rangeTo(u,target):dist(u,target);if(d>Math.max(w.range,u.longShot||0))return;
 /* A soldier walking with a rifle does not shoot at something 200 m away; a gun on a mount
    does, which is most of what a mount is for. Applying the infantry rule to vehicles meant a
    carrier that was driving never fired at all — one of them went a whole battle without
    shooting, because its AI gives it a new route every seven seconds. */

 /* ...unless he is deliberately delivering unaimed fire, which is what a rake is. This rule
    exists to stop a walking man taking speculative aimed shots at two hundred metres; searching
    fire into a frontage is the one case where firing on the move is the entire intent, and
    without the exemption a rake laid out perfectly and never fired a round. */
 if(!u.vehicle&&u.path.length&&d>25&&!u.rakeFiring){u.aimTarget=null;u.intent='Moving: withholding unaimed fire';return;}const key=target.id??'area';
 /* A man whose target ducks and comes up again in the same place — or who switches from the man to
    fire onto the spot he just went down behind — still has his sights there: he does not start
    aiming again from nothing. Honours 2.8; before, every duck reset the aim, so a defender bobbing
    behind a parapet was never shot at by anybody watching him. */
 /* ...and the same man coming up again is held by how far the sights have to move, which is an angle, not
    metres (Combined Arms 3.0). A head coming up two metres along the parapet from where it went down is
    still in his sight picture at two hundred metres; at twenty it is a swing and a settle, part of an aim;
    much further and it is a new one. A man who knows his business comes up somewhere else (corners.js
    peekShift), and this is what it buys him. Going from one man to another stays as it was. */
 if(u.aimTarget!==key){const H=u.aimPoint&&this.time-u.aimPoint.t<4?u.aimPoint:null,off=H?Math.hypot(target.x-H.x,target.y-H.y):Infinity;
  const swing=off>=4?1:H.id===key?clamp((off/Math.max(5,d)-HELD.on)/(HELD.off-HELD.on),0,1):0;
  u.aimTarget=key;if(swing>0)u.aimReady=this.time+(this.aimSpan?this.aimSpan(u,target,w,d):w.aim)*(1+u.suppression)*(this.handlingFactor?.(u)||1)*swing;u.burstRemaining=0;}
 u.aimPoint={x:target.x,y:target.y,t:this.time,id:key};
 if(this.time<u.aimReady){u.intent='Acquiring sight picture';}
 /* (Raise 7.124) the weapon to the sights (raise.ts): its raise runs with the aim clock above, which has started by now,
    and the round waits for the later of them; a refusal asks for it up */
 if(this.raiseGate&&this.raiseGate(u)){if(this.time>=u.aimReady)u.intent='Bringing his weapon up';return;}
 if(this.time<u.aimReady)return;/* (Keyed 7.116) a fighting vehicle's round waits for its crew's fire command, said by hand (crew-intercom.ts): the lay above is the gunner's own and is not held */if(u.vehicle&&this.crewFireHold&&this.crewFireHold(u,target))return;/* (Frame of mind 7.313) the press: a moment's hold for a steadier picture, or a shot not yet worth giving himself away for (frame-of-mind.ts) */if(this.pressHold&&this.pressHold(u,target,w,d))return;const before=this.stats.shots;shoot.call(this,u,target);if(this.stats.shots>before){const person=this.ensurePerson?.(u)||u.person;if(person)person.roundsFired++;const nb=w.burst>1?w.burst:this.pacePull?this.pacePull(u,w):1;if(nb>1){u.burstRemaining=(u.burstRemaining||nb)-1;if(!u.burstRemaining){u.cooldown=(this.pacePause?this.pacePause(u,target,w,d,nb):w.pause)*(.85+this.random()*.3);u.intent='Burst complete: reassessing contact';}}else u.cooldown=(this.pacePause?this.pacePause(u,target,w,d,1):w.pause)*(.85+this.random()*.3);}};
/* Which gun it was is looked up, not ensured: ensureWeapon re-equips a man whose gun no longer matches his role, which
   resets his magazine and his aim, and done here it happened only when the page had sound on (Engine 6.0). The shot
   itself has always ensured his weapon first (shoot, above), so the sound is the same gun's. */
/* (Muffs 7.267) every report and blast reaches the ears round it first (ear-defence.ts P.earDose: the shift it leaves, a stun) */
/* (Cut off 7.347) a voice carries whose it is when its maker is given (by, his id), for the page to stop it when he can no
   longer make it (sound-tap.ts hushVoices); only a voice: a stroke's `by` is the y of the point it struck (stroke.ts) */
P.sound=function(type     ,p     ){if(this.earDose)this.earDose(type,p,p&&p.weapon&&p.weaponId&&W[p.weaponId]?W[p.weaponId].sound:null);if(this.onSound){const w=p.weapon&&p.weaponId?W[p.weaponId]||null:null;const o     ={x:p.x,y:p.y,indoor:this.indoors(p),weaponId:p.weaponId||null,soundKey:w?.sound||type,size:p.blastScale||1,speed:p.speed||null,volume:p.volume==null?null:p.volume,angle:p.vehicle?(p.turretAngle??p.angle??null):(p.angle??null),material:(p.weapon||p.vehicle)?null:(p.material||null),voice:p.voice||null,rate:p.rate||null,suppressed:!!p.suppressor};if(p.voice&&p.by!=null)o.by=p.by;this.onSound(type,o);}};
})();
/* How easy a man is to pick out, as a rate. Movement catches the eye; a muzzle flash and the
   report give a man away in a moment; a man lying still and not firing is found slowly, if at
   all, and a man kneeling still is somewhere between. Vehicles are big, loud and hot. This is
   the rate at which an observer's certainty builds — it does not decide whether the line of sight
   exists, which is geometry. Until 2.2 a man lying still in the grass was picked up at a hundred
   metres in about a second, exactly as fast as a man walking, so hiding was not a thing anybody
   could do. */
(function(){const {Simulation:S}=CinderSim,P=S.prototype;
const SEEN     ={moving:1.3,creep:.7,crawl:.45,firing:2.6,firingFor:3,still:{prone:.22,crouch:.5,stand:.9},
 /* (The ride 7.86) on a made road's surface nothing grows to break a still man's outline: lying there he is as plain as
    a man crouched still in the open, crouched there nearly as a man standing (EST). The figures above are a man in the
    grass, and read so on tarmac they had drivers make out a body lying in their lane 20 to 40 m off at 130 km/h, too
    late to stop or steer: 13 of 41 cars in two minutes drove over him by day. S.bareGroundModel.on false: as before. */
 bare:S.bareGroundModel||(S.bareGroundModel={on:true,prone:.5,crouch:.7})};
S.conspicuityModel=SEEN;
P.conspicuity=function(v     ){
 if(!v||v.vehicle)return 1;
 if(this.time-(v.shotAt??-99)<SEEN.firingFor)return SEEN.firing;
 /* Moving is what gives a man away, and moving carefully — at a creep, low — gives him away far
    less than walking upright does. */
 if(v.path&&v.path.length){
  const slow=v.pace==='slow'||v.slotPace==='slow';
  if(!slow&&v.posture!=='prone')return SEEN.moving;
  return v.posture==='prone'?SEEN.crawl:v.posture==='crouch'?(slow?SEEN.creep:SEEN.moving*.8):SEEN.moving*.85;
 }
 const B=SEEN.bare;
 if(B&&B.on&&B[v.posture]!=null&&this.onRoad){
  /* (asked once for each man where he is: every eye on him asks; kept for the place, so the answer is the place's and
     never which eye asked first) */
  const M=this._bare||(this._bare=new Map());
  let c=M.get(v.id);
  if(!c||c.x!==v.x||c.y!==v.y){if(!c){c={x:0,y:0,on:false};M.set(v.id,c);}c.x=v.x;c.y=v.y;c.on=!!this.onRoad(v.x,v.y);}
  if(c.on)return B[v.posture];
 }
 return SEEN.still[v.posture]??1;
};})();
