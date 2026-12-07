/* GENERATED from src/line-of-fire.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hunters 4.2 — a man does not fire through his own men.

   The vehicles have had it since the gun trucks were being knocked out by their own carriers (ai-vehicles.js
   fireClear): a gunner checks his line, and one of ours in it is a "check fire". The infantry never had it. A
   rifleman fired at whatever he was laying on whoever was standing between him and it, and in an ordinary
   skirmish about one round in a hundred and twenty left the muzzle to pass within a metre of one of his own
   men — most of them a machine gunner's burst — and now and then into him. With this, one in three
   thousand. Looked at through a man's eyes it is the first thing that is wrong: the machine gunner hosing a
   burst past the ear of the man ten metres in front of him.

   What a soldier does is what he is drilled to: he does not fire with one of his own in front of the muzzle,
   inside the spread of what he is firing. He holds, and if it goes on he shifts — a pace or two to the side
   that opens the line — and the man in front, more often than not, is moving and clears it himself. He fires
   over a man who is lying down well below the line (a section in a fire position behind a man crawling
   forward does), and he fires past one who is well out to the side.

     THE CONE    the line from his muzzle to where the round is going, and on either side of it a margin that
                 grows with distance by the weapon's spread — a rifle's group, a machine gun's burst, a
                 shotgun's pattern — with a body's width at the near end.
     OVER HIM    a man lying or kneeling under the line is clear if the line passes his head by this much.
     THE SHIFT   masked for more than a second and a half, not pinned, and not on a post he was put on:
                 a pace or two to the side, whichever way is open and further from the man in the way.

   The player's own man (possess.js) is not checked: what the player fires at is the player's affair. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const baseShoot=P.shoot;
if(!baseShoot)return;

const LOF     ={
 body:.55,                   // metres either side of the line at the muzzle: a man's half-width and a little
 spread:{rifle:.014,mg:.04,smg:.018,pistol:.02,shotgun:.05,tube:.008},   // radians of margin, by class: a machine gun's is a burst's
 over:.7,                    // metres the line must clear the top of a man under it
 top:{stand:1.8,crouch:1.25,prone:.45},
 muzzle:{stand:1.5,crouch:1.05,prone:.35},
 aim:{stand:1.25,crouch:.9,prone:.3},
 shiftAfter:1.5,             // seconds masked before he moves to open the line
 shiftBy:[1.4,2.4],          // metres
 recheck:.25                 // seconds before he asks again
};
S.lineOfFireModel=LOF;

/* Speed 7.3 (fire) — THE MEN NEAR THE LINE, NOT EVERY MAN ON THE ROLL. The three cones below (in front of the mark,
   down in front of it, beyond it) each asked every man in the battle whether he stood in them, and a man asks them each
   time he goes to fire, which is about every other step while he has a mark, held or not (fifty times a step with 330
   men, nearly all of them held before the round leaves). With the switch on, each cone asks the men index
   (men-index.js menInBand) for the men who could be within its widest reach of the stretch of line it covers, and puts
   each of them through the same test, word for word, in the order of the roll. That is exact: a man the cone takes is
   within that reach of that stretch (his distance along it is inside the stretch, so his distance from the line is his
   distance from the stretch), the index answers every such man and some more (it allows for the most a man moves
   between its squares being made and a question), and the others fail the test whoever asks them. In roll order the
   nearest along is the same man (on a tie the earlier on the roll, as before), and the ground (heightAt) is asked under
   the same men in the same order. S.speedFire.on false: every man, as before; `line` false turns this part alone off
   (the others: `modes`, fire-modes.js, the counts round the mark; `emplacements`, battlefield.js); `pad` is a little
   slack on the reach for the rounding of the sums. */
const SPD=S.speedFire=S.speedFire||{on:true};
if(SPD.line===undefined)SPD.line=true;
if(SPD.pad===undefined)SPD.pad=.05;
const CONE       =[];
/* The men who could be in a cone of half-width `body + along*k` along the stretch from `at`, `len` metres towards
   (ux,uy), as numbers in the roll in its order; null for every man (the switch off). */
function coneMen(sim     ,at     ,ux     ,uy     ,len     ,k     ){
 if(SPD.on!==true||SPD.line===false||!sim.menInBand)return null;
 return sim.menInBand(at.x,at.y,ux,uy,len,LOF.body+SPD.pad,k>0?k:0,CONE);
}

function cls(u     ){
 /* By the gun's report where it says (Living 1, police-arms.js: the duty pistol in the hand, the pump gun). */
 const rep=S.policeModel&&S.policeModel.on&&S.weaponProfiles[u.weaponId]?S.weaponProfiles[u.weaponId].report:null;
 if(rep==='shotgun')return'shotgun';
 if(rep==='pistol')return'pistol';
 if(u.weaponId==='shotgun')return'shotgun';
 if(u.weapon==='MG')return'mg';
 if(u.weapon==='AT')return'tube';
 if(u.weaponId==='mp5')return'smg';
 if(u.activeSlot==='secondary'||u.weaponId==='m9')return'pistol';
 return'rifle';
}

const DOWNIN     ={on:true,within:25,spread:true,beyond:true,depth:8,stats:{held:0}};
S.downInLineModel=DOWNIN;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('downInLineModel'))L.push('downInLineModel');}
/* The first man of ours in the line, or null. `from` is somewhere else he might fire from. */
P.ownInLine=function(u     ,target     ,from     ){
 if(!u||!target||u.vehicle||target.x==null)return null;
 const g=this.heightAt?(x     ,y     )=>this.heightAt(x,y):()=>0;
 const at=from||u;
 const d=dist(at,target);if(d<1.2)return null;
 const ux=(target.x-at.x)/d,uy=(target.y-at.y)/d;
 const z0=g(at.x,at.y)+(LOF.muzzle[u.posture]||1.5);
 const z1=target.aimZ!=null?target.aimZ:g(target.x,target.y)+(target.vehicle?1.4:LOF.aim[target.posture]||1.2);
 /* (S.downInLineModel.spread) the cone is as wide as his rounds will actually go, two sigma of his own spread now
    (fire-modes.js: a pair's second round climbs, a frightened man's group opens), when that is wider than the drill's
    margin: a man holding a cleared house put quick pairs past a mate eleven metres off, outside the 14 mrad cone and
    inside his group. */
 let k=LOF.spread[cls(u)]||LOF.spread.rifle;
 if(DOWNIN.on===true&&DOWNIN.spread!==false&&this.baseSpread&&!target.zombie){const sp=this.baseSpread(u,target,false);if(sp>0&&Number.isFinite(sp))k=Math.max(k,Math.min(.12,2*sp));}
 let worst=null,wd=Infinity;
 const us=this.units,near=coneMen(this,at,ux,uy,d,k);
 for(let q=0,n=near?near.length:us.length;q<n;q++){
  const o=us[near?near[q]:q];
  if(o===u||o.team!==u.team||!o.alive||o.mounted||o.editorRemoved||o.zombie||o.pw)continue;
  const along=(o.x-at.x)*ux+(o.y-at.y)*uy;
  if(along<.4||along>d-.8)continue;
  const off=Math.abs(-(o.x-at.x)*uy+(o.y-at.y)*ux);
  if(off>LOF.body+along*k)continue;
  /* Under the line by enough, he is clear. */
  const lineZ=z0+(z1-z0)*(along/d),top=g(o.x,o.y)+(LOF.top[o.posture]||1.8);
  if(lineZ>top+LOF.over)continue;
  if(along<wd){wd=along;worst=o;}
 }
 return worst;
};

/* Living 1b (integration) — WHAT IS BEYOND IT, AND WHO IS WALKING HURT IN FRONT OF IT. The cone above ends at the
   target, and it skips anybody not "alive", which is also everybody down: a man walking himself back wounded
   (injuries.js casualtyAgency: on his feet, incapacitated as the decisions read him) is not there for it. So the
   men fired at the infected with the people they had come for behind the mark or walking hurt across the line. In the
   evacuation (established, seed 2) 18 of the 19 rounds of ours that struck the people in its first 400 s were fired at
   one of them 22-56 m off and struck a person 4-63 m beyond it, 0.01-0.9 m off the line: the machine gunner's single
   rounds at 33-39 m into the people gathered 4-11 m behind his mark, six of them in one second. With the cone carried
   past the mark and the people standing as the cone does not see them, 38 rounds struck the people in the first 370 s
   of the same battle as it went, most of them walking wounded, at the height their bodies stand.
   A man is drilled to know what is beyond what he fires at (the fourth rule of the range; fire control in a town), and
   a man on his feet in front of the muzzle is in the way whatever is wrong with him. With one of ours, the people or
   his own men, inside the cone past the mark, or on his feet and hurt inside it before the mark, he holds and shifts
   as he does for one in front. Past the mark the cone goes on as it opens, for as far as he can judge who is behind it
   (depth, EST), and only where the line is still at a man's height (a round laid down into the ground has struck it
   first). Not inside arm's reach (near, EST): there he fires to live, and at a few metres he does not miss. Against
   the infected, where Stage 1 traced it; the same check against armed men changes every battle and is left for its own
   measurement. S.backstopModel.on is the switch (S.livingSwitches): off, as before. */
const BACKSTOP={on:true,depth:100,near:5,stats:{held:0}};
S.backstopModel=BACKSTOP;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('backstopModel'))L.push('backstopModel');}
/* The first of ours that the cone above does not see: beyond the mark, or on his feet and down in front of it. */
P.ownBeyond=function(u     ,target     ,from     ){
 if(BACKSTOP.on!==true||!u||!target||!target.zombie||u.vehicle||target.x==null)return null;
 const g=this.heightAt?(x     ,y     )=>this.heightAt(x,y):()=>0;
 const at=from||u;
 const d=dist(at,target);if(d<BACKSTOP.near)return null;
 const ux=(target.x-at.x)/d,uy=(target.y-at.y)/d;
 const z0=g(at.x,at.y)+(LOF.muzzle[u.posture]||1.5);
 const z1=target.aimZ!=null?target.aimZ:g(target.x,target.y)+(LOF.aim[target.posture]||1.2);
 const k=LOF.spread[cls(u)]||LOF.spread.rifle;
 let worst=null,wd=Infinity;
 const us=this.units,near=coneMen(this,at,ux,uy,d+BACKSTOP.depth,k);
 for(let q=0,n=near?near.length:us.length;q<n;q++){
  const o=us[near?near[q]:q];
  /* Only the dead and those lifted out are past caring. */
  if(o===u||o.team!==u.team||o.dead||o.lifted||o.mounted||o.editorRemoved||o.zombie||o.pw)continue;
  const along=(o.x-at.x)*ux+(o.y-at.y)*uy;
  if(along<.4||along>d+BACKSTOP.depth)continue;
  /* In front of the mark the cone above has the living; here, those it skips. At the mark, his judgement. */
  if(along<=d+.8&&(o.alive||along>=d-.8))continue;
  const off=Math.abs(-(o.x-at.x)*uy+(o.y-at.y)*ux);
  if(off>LOF.body+along*k)continue;
  const gz=g(o.x,o.y),lineZ=z0+(z1-z0)*(along/d);
  if(lineZ>gz+(LOF.top[o.posture]||1.8)+LOF.over||lineZ<gz)continue;
  if(along<wd){wd=along;worst=o;}
 }
 return worst;
};

/* The Stronghold 7.0.3 — ONE OF OURS DOWN IN FRONT OF IT, AGAINST ANY TARGET (S.downInLineModel). The cone above skips
   everybody not "alive", and that is everybody down; the backstop (above) put them back only against the infected. So
   against armed men a man fired through his own wounded lying in front of his muzzle: in house assaults by an infantry
   section (the Stronghold's battery, five seeds) 42 of 79 rounds of ours that struck our own were fired by men holding
   the cleared house, at two or three metres, into a mate lying between them and what they fired at. A man does not fire
   through his own wounded at arm's length or ten metres; he knows where he is lying, because he saw him fall. The same
   cone, the same height test, for the men down in front of the mark; not beyond it (that is the backstop's, and against
   armed men left for its own measurement). Off, as before. */
P.ownDownInLine=function(u     ,target     ,from     ){
 if(DOWNIN.on!==true||!u||!target||u.vehicle||target.x==null)return null;
 const g=this.heightAt?(x     ,y     )=>this.heightAt(x,y):()=>0;
 const at=from||u;
 const d=dist(at,target);if(d<1.2||d>DOWNIN.within)return null;
 const ux=(target.x-at.x)/d,uy=(target.y-at.y)/d;
 const z0=g(at.x,at.y)+(LOF.muzzle[u.posture]||1.5);
 const z1=target.aimZ!=null?target.aimZ:g(target.x,target.y)+(target.vehicle?1.4:LOF.aim[target.posture]||1.2);
 const k=LOF.spread[cls(u)]||LOF.spread.rifle;
 let worst=null,wd=Infinity;
 const us=this.units,near=coneMen(this,at,ux,uy,d,k);
 for(let q=0,n=near?near.length:us.length;q<n;q++){
  const o=us[near?near[q]:q];
  if(o===u||o.team!==u.team||o.alive||o.dead||o.lifted||o.mounted||o.editorRemoved||o.zombie||o.pw)continue;
  const along=(o.x-at.x)*ux+(o.y-at.y)*uy;
  if(along<.4||along>d-.6)continue;
  const off=Math.abs(-(o.x-at.x)*uy+(o.y-at.y)*ux);
  if(off>LOF.body+along*k)continue;
  const lineZ=z0+(z1-z0)*(along/d),top=g(o.x,o.y)+(LOF.top[o.posture]||LOF.top.prone);
  if(lineZ>top+LOF.over)continue;
  if(along<wd){wd=along;worst=o;}
 }
 return worst;
};
P.shoot=function(u     ,target     ,...rest       ){
 if(!u||u.vehicle||u.possessed||u.mountShooter||!target||u.zombie)return baseShoot.call(this,u,target,...rest);
 let mate=this.ownInLine(u,target);
 if(!mate&&BACKSTOP.on===true&&target.zombie){mate=this.ownBeyond(u,target);if(mate)BACKSTOP.stats.held++;}
 if(!mate&&DOWNIN.on===true&&!target.zombie){mate=this.ownDownInLine(u,target);if(mate)DOWNIN.stats.held++;}
 /* (S.downInLineModel.beyond) ...and close behind what he fires at: a few metres past an armed man, where a round that
    misses him or goes through him (and through a partition) goes on into the mate he knows is there. The backstop's own
    depth is for the infected and the open field; this is the house's, a few metres (EST). */
 if(!mate&&DOWNIN.on===true&&DOWNIN.beyond!==false&&!target.zombie&&BACKSTOP.on===true){
  const keep=BACKSTOP.depth,near=BACKSTOP.near;BACKSTOP.depth=DOWNIN.depth;BACKSTOP.near=1.2;
  try{mate=this.ownBeyond(u,{x:target.x,y:target.y,zombie:true,posture:target.posture,aimZ:target.aimZ});}finally{BACKSTOP.depth=keep;BACKSTOP.near=near;}
  if(mate)DOWNIN.stats.beyond=(DOWNIN.stats.beyond||0)+1;
 }
 /* Clear by this, the measure with heights and his weapon's own spread: sim.ts's flat cone (friendlyInLine) is told so for
    this shot, and does not cancel it with its fixed 40 mrad field, which held shots past a mate a metre or two off a
    long line and over one lying under it. */
 if(!mate){u._maskedSince=null;u._lineClear=this.time;return baseShoot.call(this,u,target,...rest);}
 /* Check fire. */
 u._maskedSince??=this.time;
 u.cooldown=Math.max(u.cooldown||0,LOF.recheck);
 const name=this.ensurePerson?.(mate)?.name;
 u.intent='Check fire: '+(name||'one of ours')+' is in his line';
 (this.stats.checkFire=(this.stats.checkFire||0)+1);
 if(this.time-u._maskedSince>LOF.shiftAfter)this.openLine(u,target,mate);
};

/* A pace or two to the side that opens the line: away from the man in the way, onto ground that is open with the way to
   it open, and not if he is pinned, moving already, or on a post he was put on. The pace is walked in a straight line,
   and in a house the place two metres to the side is as often the next room, through the wall (2026-12-07). */
P.openLine=function(u     ,target     ,mate     ){
 if(u.manual||u.static||(u.suppression||0)>.7||u.path&&u.path.length||u.dragging!=null||u.treating!=null||u.buildSite)return;
 const d=dist(u,target)||1,ux=(target.x-u.x)/d,uy=(target.y-u.y)/d,px=-uy,py=ux;
 const side=((mate.x-u.x)*px+(mate.y-u.y)*py)>0?-1:1;
 const by=LOF.shiftBy[0]+(this.random?this.random():.5)*(LOF.shiftBy[1]-LOF.shiftBy[0]),g=this.heightAt?(x     ,y     )=>this.heightAt(x,y):()=>0;
 for(const s of [side,-side]){
  const p={x:clamp(u.x+px*s*by,2,this.map.w-2),y:clamp(u.y+py*s*by,2,this.map.h-2)};
  if(this.blocked&&this.blocked(p.x,p.y,.35))continue;
  if(this.ray&&this.ray({x:u.x,y:u.y,z:g(u.x,u.y)+.9},{x:p.x,y:p.y,z:g(p.x,p.y)+.9}))continue;   // heights are the world's, not the ground's
  if(this.ownInLine(u,target,p)||BACKSTOP.on===true&&target.zombie&&this.ownBeyond(u,target,p))continue;
  u.path=[p];u.commitUntil=this.time+1.6;u._maskedSince=this.time;
  u.intent='Shifting to open his line past '+(this.ensurePerson?.(mate)?.name||'one of ours');
  return;
 }
};
})();
