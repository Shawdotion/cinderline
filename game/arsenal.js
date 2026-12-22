/* GENERATED from src/arsenal.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* More weapons, the roles that carry them, and the rules that make each one fight differently.

   Adding a weapon is only interesting if the AI uses it differently. A shotgun that the
   planner treats as a rifle is a rifle with worse numbers. So every profile here comes with
   three things: the ballistics, the role that carries it, and a change to how that man
   behaves — the range he wants to fight at, the posture he prefers, whether he fires in
   bursts, and what he does when the enemy is closer than his weapon likes.

   Two mechanics are new because two of the weapons need them:

   - A shotgun fires a PATTERN. The projectile integrator handles one round per trigger pull,
     so a cartridge becomes nine pellets launched together with their own dispersion. Each
     pellet carries a ninth of the energy, which is why buckshot is devastating at fifteen
     metres and useless at eighty.
   - A grenade launcher fires a round that BURSTS, at a low velocity with a lot of drop. It
     reaches over cover, which is the only reason to carry one, and the AI uses it on targets
     it cannot shoot directly.

   Ballistic figures are in the published band for those cartridges. Everything about handling,
   dispersion and AI preference is a scenario parameter. */
(function(root){
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const W=S.weaponProfiles;
const options=P.weaponOptions,standoff=P.engagementStandoff,shoot=P.shoot,think=P.thinkUnit;

Object.assign(W,{
 /* --- rifles ------------------------------------------------------------------------- */
 ak74:{name:'AK-74M rifle',caliber:'5.45×39 mm',mass:.0034,drag:.0014,speed:900,range:500,
  cyclic:650,magazine:30,reserve:180,reload:3.2,spread:1.25,aim:.7,burst:1,pause:.7,move:1,
  sound:'m4a1_556'},
 ak103:{name:'AK-103 rifle',caliber:'7.62×39 mm',mass:.008,drag:.0019,speed:715,range:400,
  cyclic:600,magazine:30,reserve:180,reload:3.2,spread:1.45,aim:.72,burst:1,pause:.72,move:1,
  sound:'m240b_762'},
 /* --- close quarters ----------------------------------------------------------------- */
 mp5:{name:'MP5 submachine gun',caliber:'9×19 mm',mass:.008,drag:.0031,speed:400,range:120,
  cyclic:800,magazine:30,reserve:120,reload:2.6,spread:1.6,aim:.32,burst:3,pause:.9,move:1.08,
  sound:'m9_9mm'},
 shotgun:{name:'M1014 combat shotgun',caliber:'12 gauge buckshot',mass:.0035,drag:.0072,speed:400,
  range:70,cyclic:null,magazine:7,reserve:42,reload:4.4,spread:1,aim:.3,burst:1,pause:.75,move:1.02,
  sound:'m9_9mm',pellets:9,pattern:1.9,
  note:'Nine pellets per cartridge. The pattern opens fast and the energy is gone by 80 m.'},
 /* --- support ------------------------------------------------------------------------ */
 pkm:{name:'PKM machine gun',caliber:'7.62×54R',mass:.0097,drag:.00094,speed:825,range:800,
  cyclic:700,magazine:100,reserve:500,reload:8.5,spread:1.35,aim:1.1,burst:7,pause:4.2,move:.72,
  sound:'m240b_762'},
 /* --- precision ---------------------------------------------------------------------- */
 svd:{name:'SVD marksman rifle',caliber:'7.62×54R',mass:.0097,drag:.00094,speed:830,range:800,
  cyclic:null,magazine:10,reserve:80,reload:3.6,spread:.55,aim:1.35,burst:1,pause:2.4,move:.95,
  sound:'m110_762'},
 sniper338:{name:'.338 precision rifle',caliber:'8.6×70 mm',mass:.0162,drag:.00062,speed:915,
  range:1500,cyclic:null,magazine:5,reserve:40,reload:4.2,spread:.28,aim:2.3,burst:1,pause:3.6,
  move:.85,sound:'m110_762',
  note:'A bolt gun. One shot every three or four seconds, and it is worth waiting for.'},
 /* --- anti-armour and area ----------------------------------------------------------- */
 rpg7:{name:'RPG-7 launcher',caliber:'PG-7 HEAT (uncalibrated)',mass:2.6,drag:.00055,speed:115,
  range:330,cyclic:null,magazine:1,reserve:3,reload:8,spread:1.3,aim:1.9,burst:1,pause:5,move:.88,
  sound:'launcher_placeholder',penetration:.3},
 gl40:{name:'40 mm grenade launcher',caliber:'40×46 mm HE',mass:.23,drag:.0021,speed:76,range:350,
  cyclic:null,magazine:1,reserve:12,reload:4,spread:1.1,aim:1.1,burst:1,pause:3.4,move:.98,
  sound:'launcher_placeholder',explosive:true,blastScale:.45,round:'he',
  note:'Low, slow and it drops. It reaches behind cover, which nothing else here does.'}
});

/* Role definitions: what the role is for, what it may carry, how it prefers to fight. */
const ROLES     ={
 RIFLE    :{guns:['m4a1','ak74','ak103'],standoff:.28,posture:'crouch'},
 MG       :{guns:['m249','m240b','pkm'],standoff:.5,posture:'prone'},
 MARKSMAN :{guns:['m110','svd'],standoff:.62,posture:'prone'},
 SNIPER   :{guns:['sniper338','m110'],standoff:.8,posture:'prone',sight:1200},
 AT       :{guns:['launcher','rpg7'],standoff:.3,posture:'crouch'},
 SCOUT    :{guns:['m4a1','mp5','ak74'],standoff:.35,posture:'crouch',sight:600},
 MEDIC    :{guns:['m4a1','ak74'],standoff:.22,posture:'crouch'},
 ENGINEER :{guns:['m4a1','shotgun','ak103'],standoff:.24,posture:'crouch'},
 BREACHER :{guns:['shotgun','mp5'],standoff:.14,posture:'stand'},
 GRENADIER:{guns:['gl40','m4a1'],standoff:.42,posture:'crouch'},
 SUPPLY   :{guns:['m4a1','ak74'],standoff:.2,posture:'crouch'},
 PISTOL   :{guns:['m9'],standoff:.2,posture:'stand'}
};
S.roleArsenal=ROLES;

/* Named loadouts, for the sandbox and the modes. A loadout is a squad, not a man. */
S.loadouts={
 'rifle-section':{label:'Rifle section',roles:['RIFLE','RIFLE','RIFLE','GRENADIER','MG','MEDIC','SUPPLY']},
 'support-section':{label:'Support section',roles:['MG','MG','MARKSMAN','AT','SUPPLY','MEDIC']},
 'recce-patrol':{label:'Reconnaissance patrol',roles:['SCOUT','SCOUT','SNIPER','RIFLE','MEDIC']},
 'assault-team':{label:'Assault team',roles:['BREACHER','BREACHER','RIFLE','GRENADIER','MEDIC']},
 'pioneer-section':{label:'Pioneer section',roles:['ENGINEER','ENGINEER','RIFLE','MG','SUPPLY','MEDIC']},
 'anti-armour':{label:'Anti-armour team',roles:['AT','AT','RIFLE','MARKSMAN','SUPPLY']}
};

/* A side has a family of weapons. Which one a man of a given role picks depends on which side
   he is on, so the two forces do not sound or behave identically. */
const FAMILY     =[
 {RIFLE:'m4a1',MG:'m249',MARKSMAN:'m110',AT:'launcher',SCOUT:'m4a1',MEDIC:'m4a1',
  ENGINEER:'m4a1',BREACHER:'shotgun',GRENADIER:'gl40',SUPPLY:'m4a1',SNIPER:'sniper338'},
 {RIFLE:'ak74',MG:'pkm',MARKSMAN:'svd',AT:'rpg7',SCOUT:'ak74',MEDIC:'ak74',
  ENGINEER:'ak103',BREACHER:'shotgun',GRENADIER:'gl40',SUPPLY:'ak74',SNIPER:'sniper338'}
];

/* The list is the same for every man of a role on a side, and it was copied and reordered afresh on every call:
   ensureWeapon asks for it on every weaponSpec, every look round and every standoff, some 270 times a step at
   sk360. It is made once for each list of guns and preferred gun and handed out as it is (Engine 6.0). Nothing
   that asks for it changes it (weapons.js, factions.js and seaborne.js only read it, as do the sandbox and the
   lab), and a role's guns are replaced, never edited in place (marksmanship.js), so new guns are a new entry. */
const ORDERED=new WeakMap();
P.weaponOptions=function(u     ){
 /* A mount carries the gun its vehicle class bolted on, not the one its role would pick. This
    file is the last wrapper in the chain, so without the guard it re-chose by role and every
    coaxial gun and ring mount in the game came out as a squad automatic. */
 if(!u||u.vehicle||u.mountShooter)return options.call(this,u);
 const role=ROLES[u.weapon];
 if(!role)return options.call(this,u);
 // The side's own weapon first, then everything else the role can hold.
 const preferred=FAMILY[u.team?1:0][u.weapon],guns=role.guns;
 let made=ORDERED.get(guns);if(!made)ORDERED.set(guns,made=new Map());
 let list=made.get(preferred);
 if(!list){
  list=guns.slice();
  if(preferred&&list.includes(preferred))list.splice(list.indexOf(preferred),1),list.unshift(preferred);
  made.set(preferred,list);
 }
 return list;
};

/* Sight ranges and preferred fighting distance are role properties now, not a switch inside
   the perception function. */
P.engagementStandoff=function(u     ){
 const role=!u.vehicle&&ROLES[u.weapon];
 if(!role)return standoff.call(this,u);
 const w=this.ensureWeapon(u);
 return clamp(w.range*role.standoff,12,w.range*.9);
};
P.rolePosture=function(u     ){const role=ROLES[u.weapon];return role?role.posture:'crouch';};

/* A cartridge is not a bullet. Buckshot leaves as one trigger pull and arrives as a pattern,
   so the extra pellets are launched here alongside the one the core fired. */
P.shoot=function(u     ,target     ){
 const w=!u.vehicle&&this.ensureWeapon?this.ensureWeapon(u):null;
 const before=this.stats.shots;
 shoot.call(this,u,target);
 if(!w||!w.pellets||this.stats.shots===before)return;
 const shot=this.projectiles[this.projectiles.length-1];
 if(!shot)return;
 const speed=Math.hypot(shot.vx,shot.vy,shot.vz)||1;
 // The round the core fired becomes one pellet; the rest are launched around it.
 /* Living 1 (S.kitFixModel.pellets): the profile's mass is one pellet's (3.5 g, a 00 ball of 8.4 mm), so the core
    round already is a pellet, and dividing it by nine made each of the nine carry a ninth of one: 31 J and 0.39 g, a
    whole cartridge worth one real pellet (Federal 00 at 404 m/s: about 285 J a pellet, 2.56 kJ a cartridge). */
 const K=S.kitFixModel,share=K&&K.on&&K.pellets?1:1/w.pellets;
 shot.energy*=share;shot.mass*=share;
 /* A ball, which stays in the body far more than a pointed round does (zbody.js reads it for the push). */
 if(S.zbodyModel&&S.zbodyModel.on)shot.sphere=true;
 for(let i=1;i<w.pellets;i++){
  const spread=w.pattern*.017*(1+this.random());
  const a=CinderDMath.atan2(shot.vy,shot.vx)+(this.random()-.5)*spread*2;
  const up=(this.random()-.5)*spread*speed;
  this.projectiles.push({...shot,
   vx:CinderDMath.cos(a)*speed,vy:CinderDMath.sin(a)*speed,vz:shot.vz+up,
   ignored:new Set(),bodyIgnored:new Set(),bounces:0});
 }
};

/* Living 1 (S.kitFixModel.pool; modes.js): a magazine change moves rounds from a pouch to the gun, not out of the
   position's boxes. ammunition.js took the whole magazine from the siege's pool at every change, on top of a round a
   shot in modes.js; under the switch the pool is as it was before the change, and falls only at a resupply, by the
   rounds that leave it (ammunition.js resupplyAt). The siege's only: War Economy keeps its own pool (modes.js). */
const reloadBase=P.reloadWeapon;
if(reloadBase)P.reloadWeapon=function(u     ){
 const K=S.kitFixModel,M=this.modeState;
 if(!(K&&K.on&&K.pool)||!u||!M||!M.ammo||this.mode!=='survival')return reloadBase.call(this,u);
 const team=u.team,was=M.ammo[team];
 try{return reloadBase.call(this,u);}finally{if(was!==undefined)M.ammo[team]=was;}
};

/* Behaviour. Each of these is the thing that makes carrying the weapon different from
   carrying a rifle; without them the profiles above are just numbers. */
P.thinkUnit=function(u     ){
 think.call(this,u);
 if(!u||!u.alive||u.zombie||u.vehicle||u.manual)return;
 const role=ROLES[u.weapon];
 if(!role)return;
 const w=this.ensureWeapon(u);
 const target=(u.seen||[]).map((id     )=>this.entity(id)).find((v     )=>v&&v.alive);

 /* A sniper does not manoeuvre. He finds ground, goes down on it, and stays. */
 if(u.weapon==='SNIPER'&&u.stanceOrder==='auto'){
  if(!u.path.length)u.posture='prone';
  if(target&&dist(u,target)<80&&this.time>(u.displaceAt||0)&&!(this.placeGiven&&this.placeGiven(u))){   // (one told where to hold holds: marksmanship.ts)
   u.displaceAt=this.time+20;u.commitUntil=0;
   const away={x:clamp(u.x+(u.x-target.x)*.6,3,this.map.w-3),y:clamp(u.y+(u.y-target.y)*.6,3,this.map.h-3)};
   this.assignTactical(u,away,'Compromised: breaking to a new firing position');u.errand={until:this.time+15,at:away,why:'Sniper displacing'};
  }
 }
 /* A breacher with a shotgun has nothing at range. He closes, or he is useless. */
 if(u.weapon==='BREACHER'&&target&&!u.path.length&&dist(u,target)>w.range*.6&&u.suppression<.6&&
    this.time>(u.closeAt||0)){
  u.closeAt=this.time+6;u.commitUntil=0;
  this.assignTactical(u,{x:target.x,y:target.y},'Closing to shotgun range');u.errand={until:this.time+6,at:{x:target.x,y:target.y},why:'Breacher closing'};
 }
 /* A grenadier's whole value is reaching what nobody else can. He looks for a remembered
    position he does NOT have a line to, and drops rounds on it. */
 if(u.weapon==='GRENADIER'&&u.memory&&this.time-u.memory.time<10&&this.time>(u.lobAt||0)){
  const blind=!this.sight(u,u.memory),range=dist(u,u.memory);
  if(blind&&range<w.range&&range>30&&u.rounds>0){
   u.lobAt=this.time+w.pause;
   u.path=[];u.intent='Dropping a grenade onto a position he cannot see';
   this.shoot(u,{x:u.memory.x,y:u.memory.y,posture:'stand'});
  }
 }
 /* A machine gunner who is not in cover and not prone is wasting the weapon. */
 if(!this.aiThink&&u.weapon==='MG'&&!u.path.length&&u.stanceOrder==='auto'&&(u.seen||[]).length)u.posture='prone';
};

/* New roles are placeable in the sandbox and drawable in the portraits. */
S.sandboxKinds=[...new Set([...S.sandboxKinds,'SNIPER','BREACHER','GRENADIER','SUPPLY'])];
})(typeof globalThis!=='undefined'?globalThis:this);
