/* GENERATED from src/stealth.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Stealth 2.9 — a suppressor, and what it changes.

   A suppressor on a rifle does not make it silent. The report — the blast of gas leaving the muzzle, the
   thing that is heard a few hundred metres off and tells a man where the rifle is — comes down by
   twenty-odd decibels, which is most of the distance it carries; the flash that marks a firer at night
   goes; and the round itself, if it is still faster than sound, cracks past whoever it misses exactly as
   loudly as before, which tells him he is being shot at and roughly from where. So a suppressed rifle
   lets a small party at night shoot without the whole position hearing where from, and without a point of
   light on the hedge; it does not stop a sentry who has been missed from knowing about it.

   What it changes, and where:
     THE EAR       a suppressed shot seeds a sound contact at a third of the range (ai-picture.js
                   hearShot, through the weapon's `quiet`), and the player hears it that much quieter
                   (soundscape.js), with no slap and no ringing ears.
     THE EYE       no muzzle flash: a man firing suppressed at night is hardly more conspicuous than one
                   lying still (weapons.js conspicuity, senses.js), and by day less than one firing loud.
     THE HORDE     the dead come to gunfire (zombies.js); they come less far to a suppressed shot.
     THE ALARM     a sentry dropped by a suppressed round in the dark is found when somebody awake sees him
                   fall or finds him — not the moment he falls, as it was for any man hit (campaign-weeks.js).

   Fitted to rifles and carbines — the weapons that take one — and issued for the company's night work: the
   patrols and the raids (campaign-weeks.js). Figures are a plausible band for a modern rifle suppressor.

   PRISTAN 7.10 (S.sofTradesModel, the trades' changes). The special forces carry their carbines as they are carried:
   full-power 5.56 through a suppressor (marksmanship.js m4sd), with the man's suppressor fitted (trades.js), so the
   report and the flash go and the crack stays. Before, the trades' SEALs carried a carbine whose own entry made it
   quiet (`quiet` .35, as if subsonic) with no suppressor on the man, so they showed a flash at night and were loud to
   every ear but one; and fitting one to that carbine would have cut the report twice. In a trades or Pristan battle
   this link is now the one place that decides a suppressed shot's quiet: the suppressor's cut, once, whatever quiet
   the weapon's own entry carries, and a little more for a load that leaves the muzzle under the speed of sound (the
   .300 Blackout's subsonic round, marksmanship.js blk300: less gas behind it, about 9 dB under a supersonic load
   through the same can, EST from makers' published figures; 10^(-9/20) of the distance). The crack is not decided
   here: a round faster than sound cracks along its path whatever is on the muzzle (ballistics.js crackPass), and the
   man it passes knows he is being shot at, and roughly from where (ai-picture.js crackHeard). Everywhere else this
   file is as it was, to the bit. */
(function(){
'use strict';
const {Simulation:S,dist}=CinderSim,P=S.prototype;

const SUPP={
 report:.3,                // share of the distance a report carries
 flashDay:.35,flashNight:.1,// how conspicuous firing is, as a share of an unsuppressed rifle's flash and report
 fits:new Set(['RIFLE','SCOUT','MEDIC','ENGINEER','MARKSMAN','SUPPLY','SNIPER','BREACHER']),
 subsonic:.35,             // a subsonic load's report, as a share of a supersonic one's through the same can (EST)
 sound:340                 // m/s: the speed of sound in air at 15 °C; a load that leaves under it does not crack
};
S.suppressorModel=SUPP;
/* The trades' changes (Pristan 7.10, A8): read at run time, so the proof can turn them off after loading. */
const SOF=S.sofTradesModel||(S.sofTradesModel={on:true});
{const L=S.pristanSwitches||(S.pristanSwitches=[]);if(!L.includes('sofTradesModel'))L.push('sofTradesModel');}
const sofScope=(sim     )=>SOF.on===true&&!!sim&&(!!sim.trades||sim.scenario==='pristan');

P.canSuppress=function(u     ){return !!u&&!u.vehicle&&!u.zombie&&SUPP.fits.has(u.weapon);};
P.fitSuppressor=function(u     ,on=true){if(this.canSuppress(u))u.suppressor=!!on;else u.suppressor=false;};

/* The report: the weapon's own `quiet` is what hearing reads. */
const spec=P.weaponSpec;
P.weaponSpec=function(u     ,need     ){
 const w=spec.call(this,u,need);
 if(!S.specNeeds(need,'quiet','suppressed')||!w||!u||!u.suppressor||u.vehicle)return w;
 /* the trades and Pristan: the suppressor's cut, once, and the subsonic load's own (see above) */
 /* (whether the load cracks: under the speed of sound of the battle's own air at his muzzle, The air aloft 7.38, so a
    load that is subsonic on a warm day cracks on a cold one; SUPP.sound with S.oneAirModel off) */
 if(sofScope(this)){const A=typeof CinderAir!=='undefined'?CinderAir:null,c=A&&A.soundAt?A.soundAt(this,(this.heightAt?this.heightAt(u.x,u.y)||0:0)+1.5):null;
  w.quiet=SUPP.report*(w.speed>0&&w.speed<(c||SUPP.sound)?SUPP.subsonic:1);w.suppressed=true;return w;}
 w.quiet=(w.quiet||1)*SUPP.report;w.suppressed=true;// this call's own spec (weapons.js)
 return w;
};

/* The flash. */
const consp=P.conspicuity;
if(consp)P.conspicuity=function(v     ){
 const c=consp.call(this,v);
 const M=S.conspicuityModel;
 if(!v||!v.suppressor||!M||!(this.time-(v.shotAt??-99)<M.firingFor))return c;
 /* What he would be without the flash, and a little more: a rifle coming up, a man working it. */
 const was=v.shotAt;v.shotAt=-1e9;
 let quiet;try{quiet=consp.call(this,v);}finally{v.shotAt=was;}
 const dark=!!(this.isDark&&this.isDark());
 return Math.max(quiet,M.firing*(dark?SUPP.flashNight:SUPP.flashDay));
};

/* Which side has just fired something loud, for the alarm below. */
const sound=P.sound;
P.sound=function(type     ,p     ){
 if(p&&(type==='rifle'||type==='mg'||type==='cannon'||type==='rocket'||type==='blast')&&!(p.suppressor&&(type==='rifle'||type==='mg'))&&p.team!=null)
  (this.loudAt??={})[p.team]=this.time;
 return sound.call(this,type,p);
};

/* Whether a man who has gone down has been seen to: somebody on his side, awake, near enough and with a
   line of sight to him. */
P.fallSeen=function(u     ){
 for(const v of this.units){
  if(v===u||v.team!==u.team||!v.alive||v.resting||v.incapacitated||v.pw||v.editorRemoved)continue;
  if(this.time<(v.wakeAt||0))continue;
  if(Math.abs(v.x-u.x)>25||Math.abs(v.y-u.y)>25||dist(v,u)>25)continue;
  if(this.sight(v,u))return true;
 }
 return false;
};
})();
