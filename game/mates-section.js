/* GENERATED from src/mates-section.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Mates 6.9, part 1 — SECTION: two drills that walked men past a fight or told the section they were pinned when nobody
   was shooting at them (design: SQUAD.md §2.10; the causes are measured in DIAG-fire.md).

   THE TRENCH'S FIRE STEPS (S.mateTrenchModel). At stand-to each man was given the nearest free step in man order
   (mode-trench.js defendDrill), the machine gunners first and then by number, so the later men were left the steps
   somebody earlier had passed over and walked along the trench to them, past their mates and past the enemy they could see:
   on the fire step, "engaging", was more than half of the trench's walking seconds while a mate fought (DIAG-fire moment 4:
   three men with the enemy in sight on routes of 16 to 40 points, withholding fire). Now a man already at a step with the
   enemy in his sight keeps it, and the rest are paired with the free steps in their order along the trench (it runs east
   and west): the pairing of least walking that keeps that order, his own step a little cheaper as the drill had it. Paired
   in order, no two men cross. More men than steps, and the drill gives them out as before.

   THE SAND RUSH (S.mateSandModel). The down half of every rush set u.pinned at any suppression (landing.js), so the
   section's pinned drill (ai-section.js coverPinned) laid its fire to cover men nobody was firing at, and passed over the men
   lying there when it looked for coverers (DIAG-fire moment 5: covering fire "keeping the gun off" a man at suppression
   0.00). With the model on the flag means what its other readers in the game mean by it: going down, pinned if the fire
   would pin him (the reflex's own reading, with its own hysteresis); lying there, the flag follows that reading.

   Both are hooks in their drills that answer as before when the model is off. */
(function(){
'use strict';
const {Simulation:S,dist}=CinderSim,P=S.prototype;

const TRENCH=S.mateTrenchModel={on:true,stats:{kept:0,paired:0,base:0}};
const SAND=S.mateSandModel={on:true,stats:{down:0,pinned:0}};
{const L=S.matesSwitches||(S.matesSwitches=[]);for(const n of ['mateTrenchModel','mateSandModel'])if(!L.includes(n))L.push(n);}

const MM=S.mateModel||(S.mateModel={});
const F=MM.section=Object.assign(MM.section||{},{
 trench:{at:1.5,own:6}    // m: standing this near a step he is at it; m his own step counts as nearer (mode-trench.js's own figure)
});
const hostileSeen=(sim     ,u     )=>(u.seen||[]).some((id     )=>{const e=sim.entity?sim.entity(id):null;return!!(e&&e.alive&&!e.incapacitated&&e.team!==u.team&&!e.civilian);});

/* ---- the trench's fire steps ------------------------------------------------------------------------------------------ */
/* men in the drill's order; positions the task's fire steps. A Map of man id to step, or null for the drill's own pass. */
P.mateTrenchSteps=function(sec     ,men     ,positions     ){
 if(TRENCH.on!==true||!positions||!positions.length||!men||!men.length)return null;
 const out=new Map(),free=positions.slice(),rest       =[];
 for(const u of men){
  let at=null,ad=F.trench.at;
  for(const p of free){const d=dist(u,p);if(d<ad){ad=d;at=p;}}
  if(at&&hostileSeen(this,u)){out.set(u.id,at);free.splice(free.indexOf(at),1);TRENCH.stats.kept++;}else rest.push(u);
 }
 if(rest.length>free.length){TRENCH.stats.base++;return null;}
 rest.sort((a,b)=>a.x-b.x||a.id-b.id);
 const st=free.sort((a     ,b     )=>a.x-b.x||a.y-b.y);
 const m=rest.length,n=st.length;
 const cost=(i     ,j     )=>{const u     =rest[i],p=st[j];return dist(u,p)-(u.slot&&u.slot.x===p.x&&u.slot.y===p.y?F.trench.own:0);};
 /* D[i][j]: the least walking that gives the first i men (west to east) steps among the first j, in order */
 const D=[];for(let i=0;i<=m;i++)D.push(new Float64Array(n+1).fill(i?Infinity:0));
 for(let i=1;i<=m;i++)for(let j=i;j<=n;j++)D[i][j]=Math.min(D[i][j-1],D[i-1][j-1]+cost(i-1,j-1));
 for(let i=m,j=n;i>0;){if(j>i&&D[i][j]===D[i][j-1]){j--;continue;}out.set(rest[i-1].id,st[j-1]);i--;j--;}
 TRENCH.stats.paired+=m;
 return out;
};

/* ---- the sand rush ---------------------------------------------------------------------------------------------------- */
/* Going down: the flag the down half sets (true when off, as before). `pinned` is the reflex's own reading of his fire. */
P.mateSandDown=function(u     ,pinned     ){
 if(SAND.on!==true)return true;
 SAND.stats.down++;if(pinned)SAND.stats.pinned++;
 return!!pinned;
};
/* Lying there: the flag follows the same reading (nothing when off). */
P.mateSandLie=function(u     ,pinned     ){if(SAND.on===true)u.pinned=!!pinned;};
})();
