/* GENERATED from src/mates-fire.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Mates 6.9, part 1 — FIRE: two defects that kept a man's rifle quiet beside a mate in a fight (design: SQUAD.md §2.7 and
   §2.10; the causes are measured in DIAG-fire.md).

   THE CHECK-FIRE SHIFT (S.mateClearModel). A man with one of ours in front of his muzzle holds his fire, and after a second
   and a half of it he is given a pace or two to the side that opens the line (line-of-fire.js openLine). On his next think,
   a third of a second later, the section drill found him within reach of his slot and emptied his route (ai-soldier.js
   executeSlot: anywhere within reach of his slot is his slot), so the step was gone before he had taken it. On 6.7.5 two
   men of one section "shifted" four times in four seconds and moved ten centimetres between them (DIAG-fire moment 2), and
   check fire stood in front of a third of the men who could see a mate's enemy. Now the place he shifts to is his while he
   is fighting from it: u.firm, a place of his own that the arbiter keeps for him against the slot the drill rewrites every
   second. Whether he thinks to shift, and how soon, is what he was taught and has drilled of keeping his muzzle off a
   friend (CQB2's 'muzzle': unpractised, a second; drilled, a sixth of one), and the frightened recruit holds where he is.
   The spot is the nearest a pace or two either side from which nobody of ours is in the line and the line reaches what
   he is firing at. Nothing is drawn by chance.

   ON THE SAND (S.mateFireModel, part 'sand'). The beach's rush (landing.js) lays a man flat for the down half of every rush
   and answers for him the whole of that time, so neither his slot nor its fire plan ever runs, and a man lying there with
   nobody in sight had nothing to fire at (DIAG-fire moment 5: of the five men round a medic fighting a machine gun, two lay
   with nothing to do). Now, lying there, he chooses his fire as a man in a fire position does: where he saw the gun last,
   the place he was told of, the area his section's fire is laid on, or he keeps his head down. Which, is what he knows of
   firing into a place he cannot see (CQB2's 'byfire') as far as his fear leaves it to him.

   u.firm = {kind:'clear', x, y, t0, until, from:{x,y}, why, on} | null is the one honoured place; the rest of Mates (going
   firm, a line, the pair) writes other kinds into it and this arbiter keeps them all. With S.matesSwitches off every
   wrapper here hands straight to the code before and computes nothing: the battle is 6.7.6's to the bit. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;

const CLEAR     =S.mateClearModel={on:true,stats:{shift:0,blind:0,hold:0,wait:0,noSpot:0,honoured:0,ended:{}}};
/* sand: built, and off as shipped in 6.9: the down half chooses to fire, but from prone on an area point the aim chain
   rarely finishes (977 tries gave 4 rounds on landing seed 1) while the man lifts himself to try; it waits for part 2's aim */
const FIRE=S.mateFireModel={on:true,sand:false,stats:{sand:{}}};
{const L=S.matesSwitches||(S.matesSwitches=[]);for(const n of ['mateClearModel','mateFireModel'])if(!L.includes(n))L.push(n);}
if(S.soldierShape)S.soldierShape.fields.push('firm');

const MM=S.mateModel||(S.mateModel={});
const F=MM.fire=Object.assign(MM.fire||{},{
 clear:{
  after:.3,        // s masked before anything is asked: the sight of a friend in front of the muzzle registering (EST)
  by:[.7,1.2,1.8,2.5],   // m to the side he looks for an open line, the least that opens it first (a pace, a lying man's roll);
                         // inside the 2.6 m a bound counts as in (ai-section.js)
  for:6,           // s a clear line is his before his slot has him back...
  fought:3,        // s ...unless he has fired from it this recently,
  max:20,          // s ...up to this long altogether (SQUAD.md §2.7)
  slotMoved:3      // m his slot may move and the place still be his
 },
 /* s his own sight of the gun is a place worth rounds; m a report no wider than this is a position (SQUAD.md §2.6) */
 sand:{memory:10,told:15}
});
const inc=(o     ,k     )=>{o[k]=(o[k]||0)+1;};
/* One pattern for every choice (SQUAD.md §2.3): each option has a drilled and a naive worth, his A for the skill blends
   them, A·drilled + (1 − A)·naive, and the best is taken, ties by the order listed. Fear is inside A (CQB2: what he knows
   times how much of it is automatic, the rest lost to his stress) and in the naive worths. */
function pick(A     ,opts     ){let best=null,bv=-Infinity;for(const o of opts){const v=A*o.d+(1-A)*o.n;if(v>bv+1e-12){bv=v;best=o.id;}}return best;}
const availOf=(sim     ,u     ,tenet     )=>sim.cqbAvail?sim.cqbAvail(u,tenet):1;
const stressOf=(sim     ,u     )=>sim.cqbStress?sim.cqbStress(u):clamp(u.suppression||0,0,1);
const nameOf=(sim     ,v     )=>sim.ensurePerson?.(v)?.name||'one of ours';
const EYE     ={prone:.4,crouch:1.1,stand:1.65},AIM     ={prone:.35,crouch:.95,stand:1.4};

/* ---- the honoured place ----------------------------------------------------------------------------------------------- */
/* Why the place is no longer his, or null while it is. */
function lapse(sim     ,u     ,f     ){
 if(sim.time>=f.until)return'over';
 const s=u.slot;if(!s)return'no slot';
 if(f.from&&Math.hypot(s.x-f.from.x,s.y-f.from.y)>F.clear.slotMoved)return'slot moved';
 if(u.manual||u.possessed)return'player';
 if(sim.forcedMan&&sim.forcedMan(u))return'forced';
 if(u.pinned)return'pinned';
 if(u.errand||u.treating!=null||u.dragging!=null||u.buildSite)return'other work';
 return null;
}
P.mateFirmEnd=function(u     ,why     ){if(!u||!u.firm)return;inc(CLEAR.stats.ended,why||'ended');u.firm=null;u.slotMoved=true;};
/* The arbiter keeps it: the base is handed a copy of his slot at the place he is keeping, and his own slot is put back
   after (by identity: anything that gave him a new slot in between keeps that). Outermost of the executeSlot wrappers
   (cqc.js, withdraw.js, beachhead.js load before this file), so each of them sees the place he is keeping. */
const SOLDIER=S.soldierModel||{slotReach:1.1,pinned:.7};
const baseExec=P.executeSlot;
P.executeSlot=function(u     ){
 const f=u&&u.firm;
 if(!f||CLEAR.on!==true)return baseExec.apply(this,arguments);
 const why=lapse(this,u,f);
 if(why){this.mateFirmEnd(u,why);return baseExec.apply(this,arguments);}
 /* fighting from it, it stays his a little longer */
 if(this.time-(u.shotAt??-99)<F.clear.fought&&f.until-this.time<F.clear.fought)f.until=Math.min(f.t0+F.clear.max,this.time+F.clear.fought);
 const real=u.slot,copy=Object.assign({},real,{x:f.x,y:f.y,why:dist(u,f)>SOLDIER.slotReach?f.why:real.why});
 /* a place kept with its own posture, fire and facing (going firm, mates-firm.js); the check-fire shift keeps the slot's */
 if(f.posture)copy.posture=f.posture;if(f.fire)copy.fire=f.fire;if(f.face)copy.face=f.face;
 u.slot=copy;CLEAR.stats.honoured++;
 try{return baseExec.apply(this,arguments);}finally{if(u.slot===copy)u.slot=real;}
};

/* ---- the check-fire shift (D5) ---------------------------------------------------------------------------------------- */
/* line-of-fire.js reads S.lineOfFireModel.shiftAfter afresh for every man it holds. With this model on the figure reads as
   the moment anything is asked (F.clear.after) and each man's own wait is added below; with it off it reads as the 1.5 s it
   always was, and anything that sets the figure sets that. */
const LOF=S.lineOfFireModel;
let shiftBase=LOF?LOF.shiftAfter:1.5;
if(LOF&&!(Object.getOwnPropertyDescriptor(LOF,'shiftAfter')||{}).get){
 Object.defineProperty(LOF,'shiftAfter',{enumerable:true,configurable:true,get(){return CLEAR.on===true?F.clear.after:shiftBase;},set(v){shiftBase=v;}});
}
/* A line from a spot at his height to what he is firing at. */
function lineFrom(sim     ,u     ,p     ,target     ){
 const g=sim.heightAt?(x     ,y     )=>sim.heightAt(x,y)||0:()=>0;
 const unit=typeof target.id==='number'?target:null;
 const z1=target.aimZ!=null?target.aimZ:g(target.x,target.y)+(target.vehicle?1.4:AIM[target.posture]||1.2);
 return!sim.losBlocked({x:p.x,y:p.y,z:g(p.x,p.y)+(EYE[u.posture]||1.65)},{x:target.x,y:target.y,z:z1},null,unit);
}
const baseOpen=P.openLine;
P.openLine=function(u     ,target     ,mate     ){
 if(CLEAR.on!==true||!u||!target||!mate||target.x==null||u.vehicle||this.forcedMan&&this.forcedMan(u)){
  /* A man left to the old shift (the forced man on an assault, the Hold's and the yard's) waits its own second and a half:
     the figure reads 0.3 s for the men weighed below, and it reached the forced as well, who took the old step five times
     sooner (the trench, one seed: 31 such steps in 240 s). */
  if(CLEAR.on===true&&u&&!(this.time-(u._maskedSince??this.time)>shiftBase))return;
  return baseOpen.apply(this,arguments);
 }
 /* the base's own refusals, but for the route: a man standing in his place whose route is only the last step onto it
    (executeSlot's hand's breadth) is not going anywhere; a man on his way somewhere is */
 if(u.manual||u.static||u.possessed||(u.suppression||0)>.7||u.dragging!=null||u.treating!=null||u.buildSite||u.errand)return;
 const place=u.firm||u.slot;
 if(u.path&&u.path.length&&!(place&&dist(u,place)<=SOLDIER.slotReach))return;
 /* on his way to the spot he chose, he gets there before he chooses again: two men in file, each shifting off the other,
    otherwise danced from side to side and never fired */
 if(u.firm&&u.firm.kind==='clear'&&dist(u,u.firm)>.3){CLEAR.stats.going=(CLEAR.stats.going||0)+1;return;}
 /* how soon: his drill of the muzzle off a friend */
 const now=this.time,tau=this.cqbTau?this.cqbTau(u,'muzzle'):.15;
 if(now-(u._maskedSince??now)<F.clear.after+tau){CLEAR.stats.wait++;return;}
 /* whether: the drilled man moves for a line; the unpractised and the frightened hold where they are and wait for the man
    in front to clear it */
 const A=availOf(this,u,'muzzle');
 if(pick(A,[{id:'clear',d:1,n:.2},{id:'hold',d:.2,n:.6}])==='hold'){CLEAR.stats.hold++;return;}
 const d=dist(u,target)||1,ux=(target.x-u.x)/d,uy=(target.y-u.y)/d,px=-uy,py=ux;
 const side=((mate.x-u.x)*px+(mate.y-u.y)*py)>0?-1:1,BS=S.backstopModel,g=this.heightAt?(x     ,y     )=>this.heightAt(x,y):()=>0;
 /* what the spot keeps of the cover he has here, against what he is firing at: hidden crouching, hidden lying, or none */
 const cover=(p     )=>!this.protectedAt?0:this.protectedAt(p,target,'crouch')?2:this.protectedAt(p,target,'prone')?1:0;
 const here=cover(u);
 let spot=null,blind=null,open=null;
 for(const by of F.clear.by){
  for(const sg of [side,-side]){
   const p={x:clamp(u.x+px*sg*by,2,this.map.w-2),y:clamp(u.y+py*sg*by,2,this.map.h-2)};
   if(this.blocked&&this.blocked(p.x,p.y,.35))continue;
   /* the way to it open as well (line-of-fire.ts): a pace through a wall is the next room, not a pace (2026-12-07) */
   if(this.ray&&this.ray({x:u.x,y:u.y,z:g(u.x,u.y)+.9},{x:p.x,y:p.y,z:g(p.x,p.y)+.9}))continue;
   if(this.ownInLine(u,target,p)||BS&&BS.on===true&&target.zombie&&this.ownBeyond&&this.ownBeyond(u,target,p))continue;
   const kept=cover(p)>=here,line=lineFrom(this,u,p,target);
   if(kept&&line){spot=p;break;}
   if(kept&&!blind)blind=p;
   if(!kept&&line&&!open)open=p;
  }
  if(spot)break;
 }
 /* None that sees him from the same cover: one that at least opens the line from it, as before. Failing that, a line only
    out of his cover: the drilled man stays in it and waits for the man in front to clear, the recruit steps out into the
    open for it. None at all, he holds. */
 if(!spot&&blind){spot=blind;CLEAR.stats.blind++;}
 if(!spot&&open&&pick(A,[{id:'out',d:.2,n:.6},{id:'stay',d:.8,n:.4}])==='out'){spot=open;CLEAR.stats.out=(CLEAR.stats.out||0)+1;}
 /* nowhere to go: he looks again after his own wait, not at every recheck of the line */
 if(!spot){CLEAR.stats.noSpot++;u._maskedSince=now;return;}
 const s=u.slot,why='Shifting to open his line past '+nameOf(this,mate);
 u.firm={kind:'clear',x:spot.x,y:spot.y,t0:now,until:now+F.clear.for,from:s?{x:s.x,y:s.y}:{x:u.x,y:u.y},why,on:typeof target.id==='number'?target.id:null};
 u.path=[{x:spot.x,y:spot.y}];u.commitUntil=now+1.6;u._maskedSince=now;u.intent=why;
 CLEAR.stats.shift++;
};

/* ---- on the sand ------------------------------------------------------------------------------------------------------ */
const SAND=S.sandModel||{down:[2,5],heavy:4};
const sandFire=(a     )=>!!(a&&typeof a.id==='string'&&a.id.startsWith('area:sand:'));
const baseReflex=P.reflex;
P.reflex=function(u     ){
 const r=baseReflex.apply(this,arguments);
 if(FIRE.on!==true||FIRE.sand===false||!u||!u.sand)return r;
 const R=u.sand,now=this.time,mine=sandFire(u.fireAt);
 /* the down half of a rush, not the freeze landing.js lets a man with no leader near him fall into, and not pinned */
 const down=r===true&&!R.up&&now<R.until&&R.until-now<=SAND.down[1]+SAND.heavy;
 if(!down||u.suppression>=SOLDIER.pinned||u.roe==='hold'||u.conserving||u.weapon==='PISTOL'||u.weapon==='AT'||
  u.activeSlot==='secondary'||u.manual||u.possessed||u.dragging!=null||u.treating!=null){if(mine)u.fireAt=null;return r;}
 /* a man he can see is the sim's to fire at (sim.js: the seen first, the area point only when there is nobody) */
 if(u.seen&&u.seen.length)return r;
 const m=u.memory,reach=this.weaponSpec?this.weaponSpec(u,'range').range:300;
 const known=m&&m.x!=null&&now-m.time<F.sand.memory&&(m.source==='sight'||m.source==='report'&&(m.spread||0)<=F.sand.told)&&dist(u,m)<=reach?m:null;
 const s=u.slot,area=s&&s.fire&&s.fire.mode==='area'&&s.fire.at&&!s.fire.lifted&&dist(u,s.fire.at)<=reach&&
  !(this.firmFire&&!this.firmFire(u,s.fire.at))?s.fire.at:null;   // (Heard twice 7.325) not on one man's hearing
 if(!known&&!area){if(mine)u.fireAt=null;return r;}
 const low=u.ammoState==='RED'||u.ammoState==='BLACK'?1:u.ammoState==='AMBER'?.5:0,st=stressOf(this,u);
 const opts=[];
 if(known)opts.push({id:known.source==='sight'?'known':'told',d:.8,n:.3});
 /* the drilled man fires on the enemy he knows of before the area he was given; the recruit where he was told (SQUAD.md §2.6) */
 if(area)opts.push({id:'slot',d:.6,n:.7});
 opts.push({id:'hold',d:.2+.4*low,n:.2+.8*st});
 const id=pick(availOf(this,u,'byfire'),opts);
 inc(FIRE.stats.sand,id);
 if(id==='hold'){if(mine)u.fireAt=null;return r;}
 const at=id==='slot'?area:known;
 /* a point he is laying on keeps his aim on it until it has really moved (ai-soldier.js firePlan's own rule) */
 if(!mine||Math.hypot(u.fireAt.x-at.x,u.fireAt.y-at.y)>9)u.fireAt={x:at.x,y:at.y,id:'area:sand:'+Math.round(at.x)+':'+Math.round(at.y)};
 u.intent=id==='known'?'Down on the sand, firing where he saw the gun':id==='told'?'Down on the sand, firing on the gun he was told of':
  'Down on the sand, firing where his section\'s fire is laid';
 return r;
};
})();
