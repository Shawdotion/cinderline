/* GENERATED from src/struggle-table.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 1 — the struggle table: shots off the map from the near tier's own arithmetic (LIVING-PLAN §5.2, R7). Owner: D.

   WHAT. A householder's or an officer's chance, per shot, of a head hit and of a trunk hit on one of the infected, by
   weapon, skill band, range band, light band and stress band, and how many trunk hits stop one. The far tier (town-
   contact.js) reads its outcomes from here; nothing off the map rolls a flat probability for a shot.

   WHERE THE NUMBERS COME FROM. harness/struggle-table.cjs runs the men's own spread chain offline, in a real battle:
   the hold a man lays on a target (fall-of-shot.js shotHold: his range error, his zero, the round that goes high when he
   is frightened), the spread his next round is drawn from (zombies.js expectedSpread, which is sim.js's `shoot` spread),
   the shotgun's pattern (arsenal.js), against the infected's parts as the bullets meet them (wounds.js bodyVolumes,
   standing), and the trunk hits to stop one from zombies.js's own damage (or zbody.js's, when it lands). It writes the
   block below with a hash of everything it read. test-living-1-town.cjs fails when the hash is stale (a near-tier
   constant or function changed and the table no longer says what the battle does): run the harness again, never edit
   the numbers. The light band is kept although 6.1's chain has no light term for a single shot (light changes what a
   man sees, not where his round goes once he has seen it): when one is added there, the hash changes and it lands here.

   S.struggleTable.on is the switch (in S.livingSwitches). Off, town-contact.js fires no shots off the map. */
(function(){
'use strict';
const {Simulation:S}=CinderSim;
const T     ={on:true};
S.struggleTable=T;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('struggleTable'))L.push('struggleTable');}

/* ---- the table (written by harness/struggle-table.cjs; do not edit by hand) ---- BEGIN */
T.data={"hash":"421309e0","built":"2026-10-27","shots":300,"bands":{"skill":[0.15,0.4,0.65,0.85],"range":[2,4,7,12,25],"light":[0,0.4,1],"stress":[0,0.4,0.8]},"weapons":{"handgun":{"gun":"m9","role":"PISTOL","name":"M9 service pistol","pellets":1,"energy":524,"pelletEnergy":524,"headStops":true,"stop":{"walker":8,"runner":5,"brute":23,"crawler":6,"screamer":7,"bloater":13},"head":[0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,0.9767,0,0.93,0,1,0,0.9667,0,0.95,0,1,0,0.98,0,0.9433,0,0.5933,0,0.4567,0,0.3867,0,0.5933,0,0.4067,0,0.45,0,0.56,0,0.47,0,0.3533,0.0467,0.2567,0.0833,0.1933,0.0833,0.1633,0.01,0.24,0.07,0.2167,0.0933,0.2,0.0267,0.2467,0.0467,0.1633,0.0633,0.1733,0.0533,0.05,0.0367,0.0333,0.03,0.0367,0.0433,0.04,0.0267,0.0467,0.0367,0.0233,0.0433,0.0333,0.0467,0.0333,0.03,0.03,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,0.7667,0,0.57,0,0.5067,0,0.7333,0,0.5733,0,0.5033,0,0.7133,0,0.5567,0,0.5533,0,0.28,0.0533,0.2167,0.0533,0.2167,0,0.3,0.06,0.2467,0.0667,0.2433,0,0.3133,0.0533,0.2467,0.0433,0.2267,0.0533,0.0533,0.06,0.0467,0.0433,0.0467,0.0433,0.04,0.0733,0.06,0.04,0.04,0.0267,0.06,0.0633,0.0567,0.0467,0.0467,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,0.9233,0,0.7367,0,0.6633,0,0.95,0,0.77,0,0.66,0,0.9567,0,0.75,0,0.7033,0,0.5033,0,0.3833,0.0067,0.27,0,0.43,0,0.3567,0.0133,0.27,0,0.4667,0,0.33,0.0133,0.2667,0.05,0.1333,0.0633,0.08,0.07,0.08,0.0633,0.1267,0.08,0.0933,0.08,0.09,0.0333,0.08,0.08,0.08,0.0767,0.0867,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,0.9267,0,0.8133,0,1,0,0.8833,0,0.8733,0,1,0,0.91,0,0.8533,0,0.5233,0,0.4067,0,0.4033,0,0.5433,0,0.4233,0,0.39,0,0.5067,0,0.4933,0,0.3667,0.0433,0.1433,0.0567,0.1133,0.0767,0.1233,0.0367,0.14,0.0933,0.1133,0.0767,0.0833,0.0467,0.1267,0.0667,0.11,0.0433,0.09],"trunk":[1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,0.92,0,0.8667,0,1,0,0.96,0,0.8833,0,1,0,0.94,0,0.8867,0,0.5167,0.07,0.45,0.0267,0.38,0.0533,0.5733,0.0733,0.4667,0.0233,0.3667,0.0233,0.5567,0.0733,0.4533,0.0433,0.3967,0.06,0.2133,0.08,0.16,0.03,0.15,0.06,0.2067,0.08,0.18,0.0733,0.1133,0.0667,0.15,0.0767,0.12,0.0633,0.1633,0.06,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,0.7333,0.0467,0.56,0.0067,0.5233,0.0333,0.67,0.0467,0.5133,0,0.4767,0.0367,0.7367,0.02,0.56,0.0033,0.5233,0.0133,0.24,0.04,0.1633,0.0533,0.1533,0.0633,0.26,0.0967,0.1767,0.07,0.1667,0.06,0.22,0.0933,0.1867,0.0867,0.12,0.0567,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,0.85,0,0.7733,0,0.76,0,0.85,0,0.7833,0,0.6833,0,0.84,0,0.7667,0,0.6867,0,0.2633,0.0867,0.2533,0.07,0.1867,0.0633,0.32,0.07,0.2333,0.0733,0.2033,0.0533,0.3433,0.1,0.2867,0.05,0.2333,0.0867,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,0.9833,0,0.8967,0,0.86,0,0.9833,0,0.8633,0,0.7667,0,0.9833,0,0.8667,0,0.8133,0,0.3667,0.1067,0.3367,0.05,0.33,0.0933,0.3867,0.09,0.3333,0.0867,0.33,0.1,0.38,0.0833,0.3133,0.0633,0.2433,0.05]},"shotgun":{"gun":"shotgun","role":"BREACHER","name":"M1014 combat shotgun","pellets":9,"energy":280,"pelletEnergy":31,"headStops":false,"stop":{"walker":15,"runner":10,"brute":42,"crawler":11,"screamer":12,"bloater":23},"head":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"trunk":[1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0.0567,1,0.02,1,0.02,1,0.06,1,0.0233,1,0.01,1,0.0533,1,0.0133,1,0.02,1,0.2733,1,0.1533,1,0.1567,1,0.2933,1,0.1767,1,0.17,1,0.2667,1,0.1633,1,0.1567,0.7967,0.2467,0.6667,0.18,0.5833,0.1967,0.8133,0.3367,0.69,0.23,0.6267,0.2067,0.8067,0.3533,0.6667,0.2,0.6233,0.21,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0.04,1,0.0167,1,0.0233,1,0.0433,1,0.0167,1,0.03,1,0.0267,1,0.0167,1,0.02,1,0.2533,1,0.17,1,0.1467,1,0.27,1,0.1867,1,0.2067,1,0.2867,1,0.1867,1,0.2033,0.8333,0.31,0.7133,0.25,0.71,0.2233,0.87,0.2367,0.6933,0.1933,0.72,0.2433,0.87,0.2667,0.7967,0.25,0.72,0.2367,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0.0467,1,0.0133,1,0.0333,1,0.0233,1,0.03,1,0.0167,1,0.04,1,0.0167,1,0.0267,1,0.2933,1,0.21,1,0.1733,1,0.27,1,0.22,1,0.1967,1,0.2767,1,0.1933,1,0.22,0.9233,0.2433,0.8633,0.2633,0.84,0.26,0.89,0.3433,0.8667,0.2333,0.8167,0.2367,0.9167,0.31,0.8633,0.2433,0.7933,0.2833,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0.0367,1,0.01,1,0.0167,1,0.0467,1,0.0167,1,0.01,1,0.0233,1,0.0333,1,0.0167,1,0.2867,1,0.2833,1,0.2167,1,0.2733,1,0.24,1,0.22,1,0.2767,1,0.1967,1,0.1867,0.9867,0.3133,0.9533,0.2133,0.9233,0.2733,0.9933,0.2867,0.9567,0.2667,0.9067,0.2367,0.99,0.3533,0.9467,0.2433,0.9067,0.3]},"rifle":{"gun":"m4a1","role":"RIFLE","name":"M4A1 carbine","pellets":1,"energy":1549,"pelletEnergy":1549,"headStops":true,"stop":{"walker":3,"runner":2,"brute":8,"crawler":2,"screamer":3,"bloater":5},"head":[0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,0.91,0,0.9,0,1,0,0.92,0,0.89,0,1,0,0.9033,0,0.9133,0,0.6233,0,0.4967,0,0.4133,0,0.6667,0,0.4033,0,0.4333,0,0.69,0,0.4567,0,0.4067,0.0333,0.1867,0.11,0.1367,0.1067,0.1567,0.0533,0.1833,0.1267,0.15,0.07,0.11,0.0433,0.1567,0.0967,0.1233,0.11,0.1267,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,0.9967,0,1,0,1,0,0.99,0,0.8467,0,0.5967,0,0.5333,0,0.84,0,0.6267,0,0.52,0,0.8567,0,0.6467,0,0.55,0.0133,0.2533,0.0767,0.16,0.1133,0.2133,0.0233,0.2267,0.14,0.21,0.0967,0.2033,0.0167,0.3033,0.0967,0.2133,0.1,0.1733,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,0.8033,0,0.79,0,1,0,0.7833,0,0.7433,0,0.9867,0,0.8567,0,0.74,0,0.3433,0.08,0.2733,0.0367,0.26,0,0.3733,0.05,0.2933,0.0533,0.2533,0,0.3833,0.03,0.2833,0.08,0.2533,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,0.9267,0,0.92,0,1,0,0.9233,0,0.9133,0,1,0,0.9033,0,0.8967,0,0.4533,0,0.3467,0.0233,0.3033,0,0.52,0,0.36,0.0167,0.2833,0,0.4933,0,0.35,0.01,0.29],"trunk":[1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,0.9733,0,1,0,1,0,0.9867,0,1,0,1,0,0.98,0,0.4833,0.06,0.3633,0,0.3033,0,0.4733,0.0733,0.3033,0,0.33,0.0267,0.5033,0.0633,0.2833,0,0.3233,0.01,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,0.5667,0.0533,0.43,0,0.4,0,0.5933,0.0467,0.4267,0,0.37,0,0.63,0.0433,0.4333,0,0.4333,0.0033,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,0.77,0.01,0.6433,0,0.5733,0,0.79,0.0067,0.5967,0,0.5067,0,0.7533,0.0033,0.6333,0,0.5433,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,0.9167,0,0.8067,0,0.7,0,0.9,0,0.8167,0,0.6533,0,0.9267,0,0.78,0,0.66,0]}}};
/* ---- END */

/* The band a value falls in: the nearest of the band's centres. */
T.band=function(kind     ,v     ){
 const D=T.data;if(!D)return 0;const b=D.bands[kind];let best=0,bd=Infinity;
 for(let i=0;i<b.length;i++){const d=Math.abs(b[i]-v);if(d<bd){bd=d;best=i;}}
 return best;
};
/* One shot's chances: {head, trunk} for a weapon class ('handgun', 'shotgun', 'rifle'), the shooter's skill (0-1), the
   range (m), the light (0 dark .. 1 day), his stress (0-1), aimed at the head or the trunk. */
T.shot=function(weapon     ,skill     ,range     ,light     ,stress     ,aimHead     ){
 const D=T.data;if(!D)return{head:0,trunk:0};
 const W=D.weapons[weapon]||D.weapons.handgun;
 const i=(((T.band('skill',skill)*D.bands.range.length+T.band('range',range))*D.bands.light.length+T.band('light',light))*D.bands.stress.length+T.band('stress',stress))*2+(aimHead?1:0);
 return{head:W.head[i],trunk:W.trunk[i]};
};
/* Trunk hits that stop one of a kind ('walker', ...), for a weapon class. */
T.hitsToStop=function(weapon     ,kind     ){const D=T.data;if(!D)return 99;const W=D.weapons[weapon]||D.weapons.handgun;return(W.stop&&W.stop[kind])||W.stop.walker||99;};
/* Does a head hit stop one (the round reaches the brain through bone). */
T.headStops=function(weapon     ){const D=T.data;if(!D)return false;const W=D.weapons[weapon]||D.weapons.handgun;return!!W.headStops;};
/* The guns the table stands for (6.1's: C's police and townspeople's arms take their places when they land, and the
   harness is run again at the merge). */
T.guns={handgun:{role:'PISTOL',gun:'m9'},shotgun:{role:'BREACHER',gun:'shotgun'},rifle:{role:'RIFLE',gun:'m4a1'}};
/* What the table was made from: the near tier's constants and the functions of the chain, hashed. Stale when any of them
   changes. */
T.signature=function(){
 const P=S.prototype,parts=[];
 const pick=(o     ,keys     )=>o?keys.map((k     )=>JSON.stringify(o[k]??null)).join(','):'-';
 parts.push(JSON.stringify(S.headModel||null));
 parts.push(pick(S.fallOfShotModel,['off','base','high','composureHigh','range','lead','zero']));
 const W=S.weaponProfiles||{};
 for(const k of Object.keys(T.guns))parts.push(pick(W[T.guns[k].gun],['mass','speed','spread','pellets','pattern','pelletEnergy']));
 parts.push(pick(S.zombieTypes&&S.zombieTypes.walker,['hp']),pick(S.zombieTypes&&S.zombieTypes.runner,['hp']),pick(S.zombieTypes&&S.zombieTypes.brute,['hp']));
 for(const f of ['shotHold','expectedSpread','baseSpread','fearNow','fireCalm','weaponSpec','laySolution','bodyVolumes','updateProjectiles','applyProjectileHit','hitRegion'])parts.push(typeof P[f]==='function'?P[f].toString():'-');
 parts.push(typeof CinderSim.fire==='function'?CinderSim.fire.toString():'-');
 const s=parts.join('|');let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}
 return h.toString(16);
};
T.stale=function(){return!T.data||T.data.hash!==T.signature();};
})();
