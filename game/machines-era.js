/* GENERATED from src/machines-era.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Foundry 7.0.20 — the years of the war, and the size of each side.

   WHAT WAS MISSING. A battle against the Foundry was always the same battle: the works' series in fixed shares, its own
   guns on every frame, and men carrying what their army carries against anything. But the war against it was nine
   years long, and both sides of it changed. In the first year the treaty frames came over the water carrying the rifles
   they were built to use, and men met them with ball and found by luck that the head works. By the ninth the works had
   stopped building anything shaped like a man that it did not have to, and men carried armour-piercing rounds in every
   rifle, a 12.7 mm rifle in every section, and a drill for where to put them. A battle is now set in a year, and
   everything the year decides can also be set by hand.

   S.foundryEra(sim) is the one answer to "what does this battle look like", read by everybody who issues anything:
   machines.js (the series, the hounds, whose guns the frames carry) and machines-men.js (what the men carry against
   them). It returns, every field filled:

     year      'one' | 'four' | 'nine'
     mix       {3, 5, 7}: the share of the works' frames of each series (summing to 1)
     hounds    0..1: the share of the S7s built as hounds (only the S7s whose work a hull and a turret do: machines.js)
     ownGuns   0..1: the share of the frames carrying the works' own guns; the rest carry the other side's family's
     plasma    whether the works has fielded the Lance yet (not in year one: sheet 3, "no plasma yet")
     men       {0, 1}, each {ap:'none'|'support'|'all', amr:'none'|'platoon'|'section', taught:0..1, apHeavy:bool}:
               a side's answer to the frames. A side that is the Foundry, or is not fighting it, gets nothing from this
               (ap none, amr none, taught 0): a battle between men is the battle it always was.
     foundry   {0, 1}: which sides are the Foundry; `on` whether either is
     frames    the Foundry's count in frames if one was set (null: its sections' own)
     hand      the settings keys that were set by hand, for the record

   THE SETTINGS (all optional; anything set by hand overrides the year, and nothing else does):
     foundryYear     'one' | 'four' | 'nine' (or 1, 4, 9). Unset, unknown: year four, the war's middle years.
     foundryMix      {s3, s5, s7} in percent; taken as shares of their total (85/15/0 and 17/3/0 are the same mix).
     foundryHounds   percent of the S7s.
     foundryOwnGuns  percent of the frames.
     foundryFrames   how many frames the Foundry fields, 1 to 48 (below: the size of each side).
     menKit         {0:{ap, amr, taught, apHeavy}, 1:{...}} by side (an array of two does as well): `ap` and `amr` by
                     name as above, `taught` in percent, `apHeavy` true or false. Any of them may be left out.
   Percent everywhere a person types a number (the setup form's own), shares everywhere code reads one.

   THE YEARS (design sheet 3; every figure is the sheet's):
     ONE   the treaty frames come over the water. S3 85 %, S5 15 %, no hounds; most carry the men's rifles and guns they
           were built to use (own guns 15 %), and no Lance yet. The men have ball, a .338 or two and the rockets, and
           nobody has been told where to shoot one.
     FOUR  the works' own frames. S3 50, S5 45, S7 5; half the S7s hounds; own guns 70 %. The men: AP for the machine
           guns, marksmen and snipers, an M107 a platoon, "the knees and the eyes" drilled into half of them.
     NINE  the Hounds. S5 and S7 half and half, nine in ten of the S7s whose work a hull does built as hounds: a third of
           the works on four legs, as the sheet has it; own guns everywhere. The men: AP in every 7.62 and .338, an M107
           a section with API and SLAP, nine in ten taught. (The S7 share was 35 %, read off the sheet as if every S7
           could be a hound; but the S7s that carry a launcher, a grenade launcher or a long rifle stay on two legs, a
           quarter of a section's work, and 35 % gave 22 % hounds. Half the works S7 gives 34 %, measured over six
           seeds' worth of six sections: the sheet's third, and the year that is called the Hounds.)

   THE SIZE OF EACH SIDE. Not the Foundry's alone: the generator raised one number of sections for both sides, and a few
   frames against a company is the war's usual shape. `squadsBlue` and `squadsRed` (1 to 32 sections; unset, the force
   size) give each side its own. The generator raises the larger number for both, exactly as it would have for that
   force size, and the smaller side keeps that many of its sections spread across its front, the rest taken off the
   field before the first step the way a campaign fields a company short of men (campaign-battle.js): off the field,
   not dead, and not counted as lost when the battle asks how much of a side is gone. Only on a generated skirmish (no
   scenario, no authored map, no campaign): everything else sizes itself.

   THE FOUNDRY IN FRAMES. A section of frames is six to eight of them, and "a few frames against a company" is not a
   number of sections. `foundryFrames` (1 to 48) is the Foundry's count in frames. Its sections, unless they are set by
   hand, are the fewest that hold that many (a generated section is never under six); the frames over the count are
   then stood down the same way, spread evenly through the kept sections in their order along the line, so three
   sections asked for five frames keep two, two and one rather than one full cell and two empty ones. A section left
   with none is gone from the field; one left with some counts what it kept as its strength, or its first casualty
   would read as half the section lost and send it back to rally.

   Neither part draws from the battle's dice or anybody's: the year is a table, and the sections and frames kept are
   chosen by their places on the line. A battle that sets none of this is not touched by this file at all. */
(function(root){
'use strict';
const Sim=root.CinderSim;if(!Sim)return;
const {Simulation:S,clamp}=Sim,P=S.prototype;

const NONE=Object.freeze({ap:'none',amr:'none',taught:0,apHeavy:false});
const ERA     ={
 order:['one','four','nine'],
 standard:'four',               // the year a battle is set in when nothing says
 years:{
  one:{label:'Year one',line:'the treaty frames come over the water',
   mix:{3:.85,5:.15,7:0},hounds:0,ownGuns:.15,plasma:false,
   men:{ap:'none',amr:'none',taught:0,apHeavy:false}},
  four:{label:'Year four',line:'the works\' own frames',
   mix:{3:.5,5:.45,7:.05},hounds:.5,ownGuns:.7,plasma:true,
   men:{ap:'support',amr:'platoon',taught:.5,apHeavy:false}},
  nine:{label:'Year nine',line:'the Hounds',
   mix:{3:0,5:.5,7:.5},hounds:.9,ownGuns:1,plasma:true,
   men:{ap:'all',amr:'section',taught:.9,apHeavy:true}}
 },
 ap:['none','support','all'],   // nobody's; the machine guns, marksmen and snipers; every 7.62 and .338 as well
 amr:['none','platoon','section'],
 none:NONE,
 /* sections a side can be given by hand: the generator's own ceiling, read from it (operations.js forceCeilingModel,
    In strength 7.94: 32 before) */
 sides:{min:1,get max(){return S.forceCeilingModel?S.forceCeilingModel.most:32;}},
 /* The Foundry's count in frames; `section` the fewest a generated section has (operations.js: a template of six
    roles, and up to two more), so that many sections always hold the count. */
 frames:{min:1,max:48,section:6}
};
S.foundryEraModel=ERA;

/* ---- the year, and what was set by hand ------------------------------------------------------------------------ */
const NUMBERED     ={'1':'one','4':'four','9':'nine'};
const own=(o     ,k     )=>Object.prototype.hasOwnProperty.call(o,k);
function yearKey(v     ){
 const k=String(v==null?'':v).trim().toLowerCase();
 return own(ERA.years,k)?k:own(NUMBERED,k)?NUMBERED[k]:null;
}
/* A percentage typed by somebody, as a share; anything that is not a number is not an answer. */
function share(v     ){
 if(v===''||v==null||typeof v==='boolean')return null;
 const n=Number(v);
 return Number.isFinite(n)?clamp(n,0,100)/100:null;
}
/* A count of frames typed by somebody; nothing, or under one, is not an answer. */
function frameCount(v     ){
 if(v===''||v==null||typeof v==='boolean')return null;
 const n=Math.round(Number(v));
 return Number.isFinite(n)&&n>=ERA.frames.min?Math.min(ERA.frames.max,n):null;
}
/* The series mix, as shares of what was typed: three numbers that need not add to a hundred, since nobody should have
   to do that sum to say "mostly fives". Nothing, or nothing above zero, is not an answer. */
function mixOf(m     ){
 if(!m||typeof m!=='object')return null;
 const a=[3,5,7].map(k=>{const n=Number(m['s'+k]!=null?m['s'+k]:m[k]);return Number.isFinite(n)?Math.max(0,n):0;});
 const t=a[0]+a[1]+a[2];
 return t>0?{3:a[0]/t,5:a[1]/t,7:a[2]/t}:null;
}
function menOf(h     ,def     ,hand     ,team     ){
 const o=h&&typeof h==='object'?h:{},out={...def};
 if(ERA.ap.includes(o.ap)){out.ap=o.ap;hand.push('menKit.'+team+'.ap');}
 if(ERA.amr.includes(o.amr)){out.amr=o.amr;hand.push('menKit.'+team+'.amr');}
 const t=share(o.taught);if(t!=null){out.taught=t;hand.push('menKit.'+team+'.taught');}
 if(typeof o.apHeavy==='boolean'){out.apHeavy=o.apHeavy;hand.push('menKit.'+team+'.apHeavy');}
 return Object.freeze(out);
}

/* The battle's spec from a battle's settings and its two armies. Every field filled; frozen, since one answer is shared
   by everybody who asks. */
function resolve(st     ,keys     ){
 st=st||{};
 const hand=[];
 const yk=yearKey(st.foundryYear);
 if(yk)hand.push('foundryYear');
 const year=yk||ERA.standard,Y=ERA.years[year];
 const mix=mixOf(st.foundryMix);if(mix)hand.push('foundryMix');
 const hounds=share(st.foundryHounds);if(hounds!=null)hand.push('foundryHounds');
 const guns=share(st.foundryOwnGuns);if(guns!=null)hand.push('foundryOwnGuns');
 const isF=[keys[0]==='machines',keys[1]==='machines'];
 const frames=isF[0]||isF[1]?frameCount(st.foundryFrames):null;if(frames!=null)hand.push('foundryFrames');
 const kit=st.menKit&&typeof st.menKit==='object'?st.menKit:{};
 /* A side's answer to the frames is only a side's that is fighting them. */
 const men     ={};
 for(const t of [0,1])men[t]=!isF[t]&&isF[1-t]?menOf(kit[t],Y.men,hand,t):NONE;
 return Object.freeze({year,label:Y.label,line:Y.line,
  mix:Object.freeze(mix||{...Y.mix}),
  hounds:hounds!=null?hounds:Y.hounds,
  ownGuns:guns!=null?guns:Y.ownGuns,
  plasma:Y.plasma,
  men:Object.freeze(men),
  foundry:Object.freeze({0:isF[0],1:isF[1]}),on:isF[0]||isF[1],frames,
  hand:Object.freeze(hand)});
}
const keysOf=(st     )=>S.factionKeysFrom?S.factionKeysFrom(st||{}):['coalition','federation'];

/* What a set of settings would make (the setup form reads it to say what the year means before the battle exists). */
S.foundryEraFrom=function(settings     ){return resolve(settings,keysOf(settings));};
/* This battle's, worked out once and kept with it: the settings are the battle's from its first step, and the
   frames and the men ask on every issue and every shot. Kept beside the battle, not on it, so that nothing that
   reads or copies a battle finds anything new on it. */
const KEPT=new WeakMap();
S.foundryEra=function(sim     ){
 if(!sim||typeof sim!=='object')return resolve(S.settings,keysOf(S.settings));
 let e=KEPT.get(sim);
 if(!e){
  const keys=typeof sim.factionKey==='function'?[sim.factionKey(0),sim.factionKey(1)]:keysOf(S.settings);
  e=resolve(S.settings,keys);KEPT.set(sim,e);
 }
 return e;
};
P.foundryEra=function(){return S.foundryEra(this);};

/* ---- the size of each side ------------------------------------------------------------------------------------- */
/* Sections asked for a side, or null for "the force size". */
function sections(v     ){
 if(v===''||v==null)return null;
 const n=Math.round(Number(v));
 return Number.isFinite(n)&&n>=ERA.sides.min?Math.min(ERA.sides.max,n):null;
}
/* A battle the generator sizes: a skirmish with no scenario, no authored map and no campaign behind it. */
function generated(st     ){
 return(st.mode||'skirmish')==='skirmish'&&!(st.scenario&&st.scenario!=='none')&&!st.compactLayout&&
  !st.campaign&&!st.campaignState&&!st.fielded&&!st.outbreak;
}
/* The battle's sizing, if any of it is set and this is a battle the generator sizes; otherwise null and the battle is
   untouched. `want` the sections each side keeps; `frames` a Foundry side's count in frames (null: all its sections
   hold). A side counted in frames and not in sections is the fewest sections that hold them. */
function sizing(st     ){
 if(!st)return null;
 const sec=[sections(st.squadsBlue),sections(st.squadsRed)];
 const fc=frameCount(st.foundryFrames),keys=fc!=null?keysOf(st):null;
 const frames=[0,1].map(t=>fc!=null&&keys[t]==='machines'?fc:null);
 if(sec[0]==null&&sec[1]==null&&frames[0]==null&&frames[1]==null)return null;
 if(!generated(st))return null;
 const base=clamp(st.squads||4,3,ERA.sides.max);
 const want=[0,1].map(t=>sec[t]!=null?sec[t]:
  frames[t]!=null?clamp(Math.ceil(frames[t]/ERA.frames.section),ERA.sides.min,ERA.sides.max):base);
 if(want[0]===base&&want[1]===base&&frames[0]==null&&frames[1]==null)return null;
 return{want,frames};
}
S.foundrySizingOf=sizing;
S.sideSizesOf=(st     )=>{const z=sizing(st);return z?z.want:null;};
/* The generator's own names for its sections (operations.js): ALPHA to FOXTROT, then GROUP n, and RED n. Only these
   are the force: vehicle crews, drone crews and the rest raised beside them are not counted or touched (and the works
   raises no drone crews: below). */
const NAMES=['ALPHA','BRAVO','CHARLIE','DELTA','ECHO','FOXTROT'];
const keyOf=(team     ,i     )=>team?'RED '+(i+1):(NAMES[i]||'GROUP '+(i+1));

/* Its setup runs inside the seal (machines-setup.js): a layer over the setup, not a wrapper after it. */
S.machineSetupLayer((baseSetup     )=>function(         ){
 const st=S.settings,z=sizing(st);
 if(!z)return baseSetup.apply(this,arguments);
 const want=z.want;
 /* The generator raises the larger side's number for both; the smaller side then stands down the rest. */
 const had=Object.prototype.hasOwnProperty.call(st,'squads'),was=st.squads;
 st.squads=Math.max(want[0],want[1]);
 let out;
 try{out=baseSetup.apply(this,arguments);}
 finally{if(had)st.squads=was;else delete st.squads;}
 const count=clamp(Math.max(want[0],want[1]),3,ERA.sides.max),drop=new Set();
 for(const team of [0,1]){
  const n=want[team];if(n>=count)continue;
  /* Which to keep: the sections at even places along the front, centred, so a side of two holds the line at its
     quarters rather than bunched at one end of it. */
  const keep=new Set();
  for(let j=0;j<n;j++)keep.add(Math.min(count-1,Math.floor((j+.5)*count/n)));
  for(let i=0;i<count;i++)if(!keep.has(i))drop.add(keyOf(team,i));
 }
 /* Then a side counted in frames: its kept sections' frames in a line, section by section along the front and each
    section in its own order, and the count kept at even places along that line, so every section gives up its share
    and no section's guns all go together. */
 const down=new Set(),touched=new Set(),framesDown=[0,0];
 for(const team of [0,1]){
  const cap=z.frames[team];if(cap==null)continue;
  const line=[];
  for(let i=0;i<count;i++){
   const k=keyOf(team,i);if(drop.has(k))continue;
   for(const u of this.units)if((u.team?1:0)===team&&u.squad===k&&!u.vehicle)line.push(u);
  }
  if(cap>=line.length)continue;
  const keep=new Set();
  for(let j=0;j<cap;j++)keep.add(line[Math.min(line.length-1,Math.floor((j+.5)*line.length/cap))]);
  for(const u of line)if(!keep.has(u)){down.add(u);touched.add(u.squad);framesDown[team]++;}
 }
 if(drop.size||down.size){
  const off=[0,0];
  for(const u of this.units)
   if((drop.has(u.squad)||down.has(u))&&!u.vehicle){u.alive=false;u.dead=false;u.editorRemoved=true;u.unmanned=true;if(!u.zombie&&!u.droneCrew)off[u.team?1:0]++;}
  /* A section thinned to nothing is gone; one thinned to a few is that few, as far as its own losses go. */
  for(const k of touched){
   const left=this.units.filter((u     )=>u.squad===k&&!u.vehicle&&!u.editorRemoved).length;
   if(!left)drop.add(k);else{const q=this.squads.find((s     )=>s.key===k);if(q)q.initial=left;}
  }
  this.squads=this.squads.filter((q     )=>!drop.has(q.key));
  this.sidesSized={want:want.slice(),frames:z.frames.slice(),stoodDown:[...drop],framesDown,off,counted:false};
  /* Onto the net as it now stands (as drone-crews.js joins it), and the step the battle runs at chosen again from
     the men actually on the field (battle-scale.js chose it from all of them). */
  if(this.refreshCommandStructure&&this.commandNet)this.refreshCommandStructure();else if(this.resetCommandNet)this.resetCommandNet();
  const SC=S.battleScale;
  if(SC&&this.bodiesOnField&&!this.bigBattle)this.stepSeconds=this.bodiesOnField()>SC.big?SC.bigStep:SC.step;
 }
 return out;
});
/* The works flies its own drones. A drone crew (drone-crews.js) is men at the back of the field with an antenna, a
   laptop and a box of batteries, because a man has to sit somewhere to fly one; the works flies them from the works
   over the same net its frames share, and a frame squatting at the back with a mast up is a man's arrangement it
   never needed. Raised for the Foundry, a crew was two to twelve more frames on the field than the battle's count of
   them said (the Choir card: six frames, and eight fought), one of them killing men from its site, and the last
   fighting frame down did not end the fight while they stood. So a Foundry side raises none: drone-crews.js then
   flies its drones as it does for any side without a crew (drones.js's own tasking, from off the field), and every
   frame on the field is one the battle counted. A side of men raises its crews as before. */
const baseRaise=P.raiseCrew;
if(baseRaise)P.raiseCrew=function(team     ){
 const K=this.factionKeys;
 if(K&&K[team]==='machines')return null;
 return baseRaise.apply(this,arguments);
};
/* Breaking off (reorganisation.js) measures a side's losses against every man it ever had, counted the first time it
   is asked, and the sections and frames stood down here were never on the field: counted in, a side of two sections out of nine
   read as three quarters lost before a shot, and the Foundry "broke off" at a hundred seconds having lost nothing.
   They come off that count once, in a battle sized here and nowhere else. */
const baseBreak=P.checkBreakOff;
if(baseBreak)P.checkBreakOff=function(){
 const z=this.sidesSized;
 if(!z||z.counted)return baseBreak.apply(this,arguments);
 const had=!!this.startingStrength;
 const out=baseBreak.apply(this,arguments);
 if(!had&&this.startingStrength){z.counted=true;this.startingStrength=this.startingStrength.map((n     ,t     )=>Math.max(1,n-z.off[t]));}
 return out;
};
})(typeof globalThis!=='undefined'?globalThis:this);
