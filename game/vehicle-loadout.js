/* GENERATED from src/vehicle-loadout.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Vehicle loadouts 1.0 — what is actually in the racks this afternoon.

   Every Basilisk in every operation carried twenty-four sabot and eighteen high explosive.
   Every Mule carried a .50 on the ring. Those are the class's nominal figures and they were
   also, always, the figures, which makes the class table a specification rather than a vehicle:
   there is no such thing as the tank, there is only the tank that came back from the last
   operation with eleven rounds left and got what the dump had that morning.

   Two things vary here and both of them change how a vehicle has to be used:

     THE MIX      A tank with thirty sabot and four HE is an anti-armour vehicle that cannot
                  help the infantry. A tank with six sabot and twenty-eight HE is an assault gun
                  that will lose to anything with a turret. The gunner's nature selection already
                  reads the racks — `selectNature` asks for a dart against armour and a bursting
                  shell against everything else — so a mix that is short of one of them produces
                  a vehicle that fights differently rather than a vehicle that is worse.
     THE RING     A utility vehicle's ring mount is whatever was bolted to it. A .50 reaches out
                  to a kilometre and goes through a wall; a 7.62 is lighter and carries three
                  times the ammunition; a grenade launcher is the only thing on a light vehicle
                  that can reach a man lying behind a wall. Rolling that per vehicle means the
                  wheeled section you are given is a different problem each time.

   Stowage is conserved. A vehicle carries what the racks hold, so more of one nature is less of
   the other, and a vehicle that is short is short overall rather than short of one thing. That
   is the part that makes the draw a decision rather than a bonus.

   The draw is deterministic and on its own stream: two builds must agree about what seed 554
   put in the racks, and asking the question must not move the battle's own dice. */
(function(){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype;
const make=P.makeVehicle;

const LOADOUT     ={
 /* How far the mix may swing, as a fraction of the class's nominal number of each nature.
    A draw of 1 is the doctrinal load. */
 swing:[.45,1.5],
 /* Total stowage as a fraction of nominal. Most vehicles come out full; some come out of a
    dump that did not have everything. */
 fill:[[.62,.18],[.85,.34],[1,.48]],   // [fraction, weight] — most are full
 /* What can be on a ring mount, and how often. This is not a quality ladder: each of them is
    the right answer to a different afternoon. */
 rings:[
  {gun:'m2hb',weight:.45,note:'heavy machine gun: reach and penetration'},
  {gun:'m240b',weight:.35,note:'general purpose gun: three times the ammunition'},
  {gun:'mk19',weight:.2,note:'grenade launcher: reaches men behind walls'}
 ],
 /* Belt and box counts for the secondary armament, as a fraction of the weapon's nominal
    reserve. A coaxial gun is fed from inside the turret and is rarely short; a pintle gunner
    carries what he could lift up there. */
 mountFill:{coax:[.8,1.15],pintle:[.5,1.1]}
};
S.loadoutModel=LOADOUT;

/* The player's own table, when the setting is `custom`. Keyed by class, and every field is
   optional — what is not stated keeps the class's doctrinal value. */
S.vehicleLoadouts={};

P.loadoutRandom=function(key     ){
 this._loadSeed=this._loadSeed===undefined
  ? (Math.imul((this.operationSeed||this.seed||1)^0x6b43a9b5,2246822519)^
     [...String(key||'')].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619),2166136261))>>>0
  : (Math.imul(this._loadSeed,1664525)+1013904223)>>>0;
 return this._loadSeed/4294967296;
};

/* Which modes draw a varied load. The authored ones do not: a sandbox placement and a lab bench
   are experiments, and an experiment whose vehicle carries a different load every time it is run
   is not an experiment. A campaign battle does not either — its vehicles are loaded out of the
   company's own stores, which is a decision the player already made on the stores screen. */
const AUTHORED=new Set(['sandbox','lab','duel']);
P.loadoutMode=function(){
 const setting=S.settings?.vehicleLoadout;
 if(setting==='doctrine'||setting==='custom'||setting==='varied')return setting;
 if(AUTHORED.has(this.mode)||AUTHORED.has(S.settings?.mode))return 'doctrine';
 if(this.campaignBattle||S.settings?.campaign)return 'doctrine';
 return 'varied';
};

/* ---- applying one -------------------------------------------------------------------------- */

P.applyVehicleLoadout=function(v     ){
 const mode=this.loadoutMode();
 const cls=this.vehicleClass(v);
 const custom=mode==='custom'?(S.vehicleLoadouts[cls.key]||null):null;

 /* The ring gun, before the mounts are built, so the mount is created carrying it. */
 if(cls.mounts&&cls.mounts.some((m     )=>m.kind==='pintle')){
  let gun=null;
  if(custom&&custom.ring)gun=custom.ring;
  else if(mode==='varied'&&!cls.guns.length){
   /* Only where the ring IS the armament. A tank's cupola gun is a tank's cupola gun. */
   const total=LOADOUT.rings.reduce((s     ,r     )=>s+r.weight,0);
   let roll=this.loadoutRandom(v.id)*total;
   for(const r of LOADOUT.rings){roll-=r.weight;if(roll<=0){gun=r.gun;break;}}
  }
  if(gun&&S.weaponProfiles[gun]){
   v.ringGun=gun;
   /* `mounts` on the vehicle is built from the class, so the override is recorded on the
      vehicle and read back by ensureMounts through `vehicleMountSpec`. */
   v.mountOverride=gun;
   v.mounts=null;
   this.ensureMounts?.(v);
  }
 }

 /* The main armament's racks. */
 const w=this.ensureWeapon?.(v);
 if(w&&w.natures){
  const keys=Object.keys(w.natures);
  const nominal     ={};
  let nominalTotal=0;
  for(const k of keys){nominal[k]=w.natures[k].rounds;nominalTotal+=nominal[k];}
  let wanted     ={};
  if(custom&&custom.natures){
   for(const k of keys)wanted[k]=Math.max(0,Math.round(custom.natures[k]??nominal[k]));
  }else if(mode==='varied'){
   for(const k of keys)
    wanted[k]=Math.max(0,Math.round(nominal[k]*
     (LOADOUT.swing[0]+this.loadoutRandom(v.id+k)*(LOADOUT.swing[1]-LOADOUT.swing[0]))));
   /* How full the racks are at all. */
   let roll=this.loadoutRandom(v.id+'fill'),fill=1;
   for(const [fraction,weight] of LOADOUT.fill){roll-=weight;if(roll<=0){fill=fraction;break;}}
   const capacity=Math.round(nominalTotal*fill);
   const drawn=keys.reduce((s,k)=>s+wanted[k],0)||1;
   /* Stowage is conserved: the racks hold what they hold, so the swing decides the RATIO and
      the fill decides the total. Without this the varied load was simply a bigger load about
      half the time, which is not a decision, it is a bonus. */
   for(const k of keys)wanted[k]=Math.max(0,Math.round(wanted[k]/drawn*capacity));
  }else{
   for(const k of keys)wanted[k]=nominal[k];
  }
  v.ammo={...wanted};
  v.nature=this.defaultNature(w);
  v.rounds=0;
  v.reserveRounds=Object.values(v.ammo).reduce((s     ,n     )=>s+n,0);
  v.loadout={mode,nominal,carried:{...v.ammo}};
 }

 /* The secondary armament's belts. */
 for(const mount of v.mounts||[]){
  const spec=S.weaponProfiles[mount.mountGun];
  if(!spec)continue;
  if(custom&&custom.mountRounds!=null){mount.reserveRounds=Math.max(0,Math.round(custom.mountRounds));continue;}
  if(mode!=='varied')continue;
  const band=LOADOUT.mountFill[mount.kind]||LOADOUT.mountFill.pintle;
  const f=band[0]+this.loadoutRandom(v.id+mount.id)*(band[1]-band[0]);
  mount.reserveRounds=Math.max(spec.magazine,Math.round((spec.reserve||spec.magazine*4)*f));
 }
 return v.loadout||null;
};

/* The class's mount specification, with the vehicle's own ring gun substituted where it has
   one. mounts.js reads the class directly, so this is the hook that lets a single vehicle
   differ from its class without the class table being mutated — which it must never be, because
   it is shared by every vehicle in the game and by the next operation. */
const mountSpec=P.vehicleMountSpec;
P.vehicleMountSpec=function(v     ){
 const base=mountSpec?mountSpec.call(this,v):this.vehicleClass(v).mounts;
 if(!v||!v.mountOverride||!base)return base;
 return base.map((m     )=>m.kind==='pintle'?{...m,gun:v.mountOverride,
  label:(S.weaponProfiles[v.mountOverride]?.name||m.label)}:m);
};

/* ---- readout --------------------------------------------------------------------------------- */

/* One line saying what this vehicle is carrying and what that means for how it should be used.
   The interface reads this rather than the raw numbers, because "14 AP / 28 HE" is data and
   "short of armour-piercing: it cannot fight a tank" is information. */
P.loadoutNote=function(v     ){
 this.ensureVehicle?.(v);
 const w=this.ensureWeapon?.(v);
 const parts=[];
 if(w&&w.natures&&v.ammo){
  const ap=Object.entries(w.natures).filter(([,n]     )=>n.round==='apfsds'||n.round==='ap');
  const he=Object.entries(w.natures).filter(([,n]     )=>n.explosive);
  const apRounds=ap.reduce((s,[k])=>s+(v.ammo[k]||0),0);
  const heRounds=he.reduce((s,[k])=>s+(v.ammo[k]||0),0);
  parts.push(Object.entries(v.ammo).map(([k,n])=>n+' '+(w.natures[k].label||k)).join(', '));
  const total=apRounds+heRounds;
  if(total>0&&apRounds/total<.25)parts.push('short of armour-piercing: it cannot fight armour for long');
  else if(total>0&&heRounds/total<.25)parts.push('short of high explosive: it has little to give the infantry');
 }
 const ring=(v.mounts||[]).find((m     )=>m.kind==='pintle');
 if(ring)parts.push((S.weaponProfiles[ring.mountGun]?.name||'ring mount')+
  ', '+(ring.reserveRounds||0)+' rounds');
 return parts.length?parts.join(' · '):null;
};

P.makeVehicle=function(team     ,classKey     ,p     ,id     ){
 const v=make.call(this,team,classKey,p,id);
 this.applyVehicleLoadout(v);
 return v;
};
})();
