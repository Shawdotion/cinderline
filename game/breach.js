/* GENERATED from src/breach.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Stronghold 7.0.3 — doors that are shut, and getting through them.

   Every door in the game was a gap. A stack stood beside a hole in the wall, threw something through it and went in, and
   the people inside heard nothing until the bang. A house people are holding is not like that. Its front door is shut
   and locked, its back door bolted, the door of the room they are keeping somebody in shut; and getting through a shut
   door is the loudest, slowest, most exposed few seconds of the whole thing, the moment the house knows. So a door here
   can have a LEAF: a slab of wood in the gap that stops a man, a look and the light, and that a round goes through
   (sim.js's structures; a hollow interior door stops nothing, a solid outer one most of a pistol's).

   GETTING THROUGH, by what the team has and what the door is (the breacher's choice, from his kit, never a die):
     OPEN      not locked: the handle, and it swings. Under a second, and quiet.
     KICK      a heel beside the lock. What it does is the man's mass and strength against the door's frame: a solid door
               with a deadbolt takes several, each a bang the house hears; a man kicking stands in front of it.
     RAM       a breaching ram: thirty-odd kilograms swung into the lock. One to three blows on a house door.
     SHOTGUN   breaching rounds into the lock and the hinges, then a kick: two seconds, very loud.
     CHARGE    a strip charge on the door: placed in a few seconds by a man who knows how, the team back along the wall,
               then it goes, and the door goes in with it; anybody just behind it is knocked down by the blast.
   A barricade (furniture against the inside of the door) adds to the frame what it adds.

   THE DRILL. cqc.js stacks the team on a door and, in PREPARE, puts something in and goes in on the bang. While the door
   is shut nothing goes in: the stack waits on the breacher (a placeholder for the thrown device holds the drill in
   PREPARE), and when the door gives the drill goes on as it always has, the stun grenade in through the hole it made. The
   breacher's own place is the door's, not the wall's: in front of it for a kick or a ram (in the doorway, which is why
   it is fast or it is fatal), at its side for a charge or a shotgun.

   Every blow is a sound on the battle's own spine (P.sound, for the page; P.strongholdNoise, for the people in the
   house: mode-stronghold.js). S.doorLeafModel.on is the switch; a battle with no leaves is not touched by any of it. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const LEAF=S.doorLeafModel||(S.doorLeafModel={on:true});
Object.assign(LEAF,{
 /* What a door takes to give, in the frame's units: a hollow interior door, a solid outer door on a latch, the same
    with a deadbolt; a barricade piece adds its own. EST, scaled so a drilled ram takes one to three blows. */
 frame:{hollow:22,solid:55,deadbolt:105,barricade:70},
 /* A blow, by method: what it does (units) at a standard man's strength, and the seconds between blows. */
 blow:{kick:[26,1.15],ram:[62,1.3],shotgun:[70,.55],open:[999,.7]},
 charge:{place:7.5,back:4,blast:.14,stunR:2.4,standoff:3},   // s to place; s at most to get back; blast; m stunned; m off the door along the wall
 /* How loud each is at a metre (dB), for the people inside: a kick or a ram on a door is a crash, a breaching round a
    shot, a charge a detonation (EST). */
 level:{open:62,kick:120,ram:126,shotgun:150,charge:168,give:118},
 stats:{leaves:0,opened:0,kicks:0,rams:0,shots:0,charges:0,breaches:0}
});
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('doorLeafModel'))L.push('doorLeafModel');}
const on=()=>LEAF.on===true;
const H=()=>S.cqcHelpers||{};

/* ---- leaves ------------------------------------------------------------------------------------------------------- */

/* Hang a leaf in plan door `d` of building `b`: {locked, solid, deadbolt, barricade}. */
P.hangLeaf=function(b     ,d     ,spec     ){
 if(!on()||!b||!d)return null;
 spec=spec||{};
 const solid=!!spec.solid,t=solid?.07:.05;
 const o=d.axis==='h'?this.object(d.x,d.y,d.w-.02,t+.04,2.04,'wood',solid?120:35):this.object(d.x,d.y,t+.04,d.w-.02,2.04,'wood',solid?120:35);
 o.building=b.id;o.leaf=true;
 const rec={id:(this.leaves||(this.leaves=[])).length,b:b.id,door:d,obj:o,state:'shut',locked:!!spec.locked,solid,deadbolt:!!spec.deadbolt,
  barricade:spec.barricade||0,strength:0,taken:0,log:[]};
 rec.strength=(solid?(spec.deadbolt?LEAF.frame.deadbolt:LEAF.frame.solid):LEAF.frame.hollow)+rec.barricade*LEAF.frame.barricade;
 o.leafId=rec.id;d.leaf=rec.id;
 this.leaves.push(rec);LEAF.stats.leaves++;
 return rec;
};
/* The shut leaf in door `d`, if it has one. */
P.leafOn=function(d     ){
 if(!on()||!d||d.leaf==null||!this.leaves)return null;
 const rec=this.leaves[d.leaf];
 if(!rec)return null;
 /* shot to pieces is open: a door holed until it is gone does not stop anybody */
 if(rec.state==='shut'&&rec.obj.hp<=0){rec.state='broken';rec.at=this.time;}
 return rec.state==='shut'?rec:null;
};
/* Open it (it swings, or it is broken in): out of the gap, the grid and the light told. */
P.openLeaf=function(rec     ,how     ,by     ){
 if(!rec||rec.state!=='shut')return false;
 rec.state=how==='open'?'open':'broken';rec.at=this.time;rec.how=how;rec.by=by!=null?by:null;
 rec.obj.hp=0;
 /* (By hand 7.37.9) opened, not broken: the drawing leaves no wreck in the gap (gl-world.js) */
 if(how==='open')rec.obj.leafOpen=true;
 this.structureFell?.(rec.obj);/* (Clear air 7.174) the record of falls, operations.js */
 const d=rec.door;
 if(this.gridEdit)this.gridEdit('door',d.x-1,d.y-1,d.x+1,d.y+1);else this.rebuildSpatial();
 if(this.relightRegion)try{this.relightRegion(d.x-1,d.y-1,d.x+1,d.y+1);}catch(e){}
 if(how==='open')LEAF.stats.opened++;else LEAF.stats.breaches++;
 this.cqbEmit?.('door:open',rec.id,{how,by:by!=null?by:null});
 return true;
};

/* A noise on a door: the page's sound, and the people in the house's ears (mode-stronghold.js listens). */
P.leafNoise=function(rec     ,kind     ,by     ){
 const d=rec.door,L=LEAF.level[kind]||110;
 if(kind==='shotgun')this.sound?.('rifle',{x:d.x,y:d.y,weaponId:'m870',angle:by?CinderDMath.atan2(d.y-by.y,d.x-by.x):0,team:by?by.team:0});
 else if(kind==='charge'){}
 else this.sound?.('impact',{x:d.x,y:d.y,material:'wood',volume:kind==='open'?.25:kind==='kick'?1.1:1.4});
 if(this.strongholdNoise)this.strongholdNoise({x:d.x,y:d.y,kind:kind==='open'?'door':'breach',L,by:by?by.id:null,leaf:rec.id});
 rec.log.push({t:Math.round(this.time*100)/100,kind});
};

/* ---- By hand 7.37.9: a door opened by hand -------------------------------------------------------------------------

   OPEN was a third of a second in front of the door and then no door: the leaf was gone from the gap at once. Now it is
   a hand and a body. His support hand goes off his gun to the handle (hands.js's act 'door': the handle is a small mark,
   and a frightened man hunts for it), turns it, and shoves; the leaf is a slab on hinges, its moment of inertia about
   them I = m·w²/3, set turning by the shove's impulse at the handle (ω0 = J·r/I) and slowed by the hinges' friction
   (α = τ/I), so its angle is θ = ω0·t − ½·α·t² until it stops, or against the wall. The team goes when it has swung far
   enough for a man's shoulders through what it leaves of the gap, w·(1 − cos θ) ≥ 0.5 m: half a second for a hollow
   interior door, nearer a second and a half for a solid outer one; a man too weak to swing it there with one shove walks
   it the rest of the way with his shoulder. The leaf leaves the gap when the latch gives (the grid, the light and the
   eye are told then, openLeaf) and the drawing swings it on its hinges from there (gl-world.js). */
const DOOR=S.doorSwingModel={on:true,
 kg:{hollow:12,solid:30},     // a hollow interior door, a solid outer one (EST: 10-15 and 25-40 kg as sold)
 push:{F:80,dt:.12},          // N and s: a brisk shove at the handle by the standard man (EST)
 friction:1.5,                // N·m at the hinges (EST)
 pass:.5,                     // m of opening a man's shoulders need (EST, a man turned a little)
 walk:.8,                     // m/s of the handle when he walks it open with his shoulder (EST)
 latch:.25,                   // s to turn the handle once his hand is on it (EST)
 rest:Math.PI*.55,            // rad: against the wall or a hinge stop (EST)
 stats:{opened:0,walked:0,passS:0}};
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('doorSwingModel'))L.push('doorSwingModel');}
/* The swing a shove gives this leaf: its hinge at the end of the gap away from the stack's side... the end of the gap
   along F's tangent, opening into the room (F's normal). */
function swingOf(sim     ,rec     ,u     ,F     ){
 const d=rec.door,w=Math.max(.6,(d.w||.9)-.02),m=rec.solid?DOOR.kg.solid:DOOR.kg.hollow,I=m*w*w/3,r=.85*w;
 const b=sim.bodyOf?sim.bodyOf(u):null,str=b&&b.strength&&b.strength.index||1;
 const J=DOOR.push.F*str*DOOR.push.dt,w0=J*r/I,a=DOOR.friction/I;
 const thMax=Math.min(DOOR.rest,w0*w0/(2*a)),pass=Math.acos(clamp(1-DOOR.pass/w,-1,1));
 const walk=thMax<pass?DOOR.walk/r:0;
 /* when it is wide enough: the root of pass = w0 t - a t²/2, or his shoulder the rest of the way after it stops */
 const tPass=thMax>=pass?(w0-Math.sqrt(Math.max(0,w0*w0-2*a*pass)))/a:w0/a+(pass-thMax)/walk;
 return{t0:sim.time,w0,a,thMax,pass,walk,tPass,I,m,w,r,J,nx:F.nx,ny:F.ny,tx:F.tx,ty:F.ty};
}
/* The leaf's angle off shut at time t (rad): the shove's swing, and his shoulder after it if that did not do. */
P.leafAngle=function(rec     ,t     ){
 const W=rec&&rec.swing;if(!W)return rec&&rec.state!=='shut'?Math.PI/2:0;
 const dt=Math.max(0,t-W.t0),tStop=W.w0/W.a,tt=Math.min(dt,tStop);
 let th=Math.min(W.thMax,W.w0*tt-.5*W.a*tt*tt);
 if(W.walk>0&&dt>tStop)th=Math.min(DOOR.rest,th+W.walk*(dt-tStop));
 return th;
};
/* Where the leaf's handle is at time t, in the world (read only: the drawing puts a hand on it). */
P.leafHandle=function(id     ,t     ){
 const rec=this.leaves&&this.leaves[id];if(!rec)return null;
 const d=rec.door,W=rec.swing,w=W?W.w:Math.max(.6,(d.w||.9)-.02),r=.85*w,g=this.heightAt?this.heightAt(d.x,d.y):0;
 const tx=W?W.tx:(d.axis==='h'?1:0),ty=W?W.ty:(d.axis==='h'?0:1),nx=W?W.nx:-ty,ny=W?W.ny:tx;
 const hx=d.x+tx*w/2,hy=d.y+ty*w/2,th=this.leafAngle(rec,t);
 /* from the hinge back across the gap, turned into the room by th */
 const ux=-tx*Math.cos(th)+nx*Math.sin(th),uy=-ty*Math.cos(th)+ny*Math.sin(th);
 return{x:hx+ux*r,y:hy+uy*r,z:(g||0)+1.0,hx,hy,ux,uy,th,w};
};
/* His hand on the handle, the latch turned, the shove: true once the leaf has swung wide enough to go through. */
/* The leaf of door d still swinging for the team at it, short of a man's width through */
function swingingOn(sim     ,Q     ,d     ){
 const rec=d&&d.leaf!=null&&sim.leaves?sim.leaves[d.leaf]:null;
 if(!rec||!rec.swing||rec.state!=='open'||!Q.breach||Q.breach.leaf!==rec.id)return null;
 return sim.leafAngle(rec,sim.time)<rec.swing.pass?rec:null;
}
function openByHand(sim     ,sec     ,u     ,rec     ,B     ,F     ){
 if(B.phase!=='swing'){
  if(!B.act||u.hands!==B.act){
   if(B.turned)B.phase='swing';
   else{
    const T=sim.handsStart?sim.handsStart(u,'door',{leaf:rec.id}):0;
    if(!(T>0)||!u.hands||u.hands.act!=='door'){B.next=sim.time+.2;return false;}
    B.act=u.hands;
   }
  }
  if(B.phase!=='swing'){
   const turn=B.act.steps.find((s     )=>s.ph==='turn');
   if(!turn||sim.time<turn.t1)return false;
   B.turned=true;B.phase='swing';
   sim.leafNoise(rec,'open',u);sim.openLeaf(rec,'open',u.id);
   rec.swing=swingOf(sim,rec,u,F);DOOR.stats.opened++;if(rec.swing.walk>0)DOOR.stats.walked++;DOOR.stats.passS+=rec.swing.tPass;
  }
 }
 if(!rec.swing)return true;
 const ok=sim.leafAngle(rec,sim.time)>=rec.swing.pass;
  return ok;
}

/* ---- the breacher ------------------------------------------------------------------------------------------------- */

/* What a man has to get through a locked door with, best first: his kit says (mode-stronghold.js gives breachers their
   tools as u.breach = {ram, shotgun, charge}); every man can kick. (A mate's hands 7.251) A charge breacher's charges are
   his charges, u.charges, where his outfit carries them (and one in his hand: mate-hands.ts), not a count of their own; one
   he could not get out at this door (Q.noCharge) is not his way through it. */
function methods(u     ,rec     ,sim      ,Q      ){
 if(!rec.locked&&!rec.barricade)return['open'];
 const k=u.breach||{},out=[];
 const nc=sim&&sim.chargeCount?sim.chargeCount(u):(u.charges|0);
 if(k.charge&&nc>0&&!(Q&&Q.noCharge&&Q.noCharge.has(u.id)))out.push('charge');
 if(k.ram)out.push('ram');
 if(k.shotgun)out.push('shotgun');
 out.push('kick');
 return out;
}
/* A blow's worth from this man: his strength and his mass against the standard man's, his know-how with the tool. */
function blowOf(sim     ,u     ,how     ){
 const base=(LEAF.blow[how]||LEAF.blow.kick)[0];
 const p=sim.ensurePerson?sim.ensurePerson(u):null,body=u.body||p&&p.body||null;
 const str=body&&body.strength!=null?body.strength:1,mass=body&&body.mass!=null?body.mass:80;
 const know=u.breach&&u.breach.skill!=null?u.breach.skill:(sim.skill?sim.skill(u,'handling'):.5);
 if(how==='shotgun')return base*(.75+.5*know);
 if(how==='ram')return base*(.65+.35*str)*(.8+.4*know);
 return base*(.55+.45*str)*(.7+.3*clamp(mass/80,.6,1.4))*(.85+.3*know);
}
/* Where the breacher stands: in front of the leaf for a kick or a ram, beside it (on the stack's side) for the rest. */
function standFor(d     ,F     ,how     ,stackP     ){
 if(how==='kick'||how==='ram'||how==='open')return{x:d.x-F.nx*.75,y:d.y-F.ny*.75};
 return stackP?{x:stackP.x,y:stackP.y}:{x:d.x-F.nx*.4+F.tx*.9,y:d.y-F.ny*.4+F.ty*.9};
}

/* While a charge is on the door the rest of the team is back along the wall, a stand-off from it and out of the doorway's
   line, each side's men keeping their spacing (the Way in 7.0.4). Stacked at the edge of the frame as for any door, the
   operators' No. 1 was killed by his own team's charge. */
function standOff(d     ,F     ,pos     ,i     ){
 const p=pos[Math.min(i,pos.length-1)],a=(p.x-d.x)*F.tx+(p.y-d.y)*F.ty,s=Math.sign(a)||1;
 let near=Infinity;for(const q of pos){const b=(q.x-d.x)*F.tx+(q.y-d.y)*F.ty;if((Math.sign(b)||1)===s)near=Math.min(near,Math.abs(b));}
 const shift=Math.max(0,LEAF.charge.standoff-near);
 return{x:p.x+F.tx*s*shift,y:p.y+F.ty*s*shift};
}
/* One tick of a breach for a clearing team at a shut door. Returns true once it is through. */
P.breachStep=function(sec     ,men     ,Q     ,rec     ){
 const d=rec.door,b=this.buildings[rec.b];
 const entry=(Q.entry||[]).map((id     )=>men.find((u     )=>u.id===id)).filter((u     )=>u&&u.alive&&!u.incapacitated);
 if(!entry.length)return false;
 let B=Q.breach;
 if(!B||B.leaf!==rec.id){
  /* the man with the best way through, nearest the door; a charge only from a man who carries one */
  let best=null,bestRank=9;
  for(const u of entry){const m=methods(u,rec,this,Q),rank=['open','charge','ram','shotgun','kick'].indexOf(m[0]);
   if(rank<bestRank||rank===bestRank&&best&&dist(u,d)<dist(best,d)){best=u;bestRank=rank;}}
  const how=methods(best,rec,this,Q)[0];
  /* (A mate's hands 7.251) a charge comes out of where it rides on him before it is placed ('out') */
  B=Q.breach={leaf:rec.id,by:best.id,how,phase:how==='charge'?'out':'go',since:this.time,next:this.time+.35,blows:0};
  this.shout?.(sec,best,how==='open'?'DOOR!':how==='charge'?'CHARGE ON!':how==='shotgun'?'BREACHING!':'BREACHING!','routine');
 }
 const u=men.find((v     )=>v.id===B.by);
 /* the breacher down, gone, or taken off it (a casualty to see to, a man to drag, no longer of the entry): the next man
    takes it on */
 if(!u||!u.alive||u.incapacitated||u.treating!=null||u.dragging!=null||u.carryingFor!=null||!(Q.entry||[]).includes(u.id)){Q.breach=null;return false;}
 const stackP=Q.read&&Q.read.stack&&Q.read.stack.pos?Q.read.stack.pos[0]:null;
 /* the frame read from the room the team is going into: its normal points in, so the near side is behind it */
 const F=H().frame&&Q.target&&Q.target.into?H().frame(d,Q.target.into):{nx:0,ny:1,tx:1,ty:0};
 const spot=standFor(d,F,B.how,stackP);
 const set=H().setSlot||((m     ,s     )=>{m.slot=s;});
 const why=({open:'Opening the door',kick:'Kicking the door in',ram:'On the ram',shotgun:'Shooting the lock',charge:B.phase==='out'?'Getting the charge out':B.phase==='place'?'Placing the charge on the door':'Charge set: back along the wall'}       )[B.how];
 /* the charge set, the breacher's place is his stand-off, not the door (below): held to the door here each tick, he went
    back and forth beside it until the charge went with him there */
 const backing=B.how==='charge'&&B.phase==='back';
 if(!backing){
  set(u,{x:spot.x,y:spot.y,cqb:true,posture:'fire',cqcPosture:'stand',pace:'cqb',fire:{mode:'hold'},face:{x:d.x,y:d.y},ready:false,task:'cqc',why});
  u.intent=why;
  const there=dist(u,spot)<.7;
  if(!there){B.next=Math.max(B.next,this.time+.25);return false;}
 }
 if(this.time<B.next)return false;
 /* (By hand 7.37.9) by his hand, and the leaf swinging on its hinges */
 if(B.how==='open'){if(DOOR.on===true)return openByHand(this,sec,u,rec,B,F);this.leafNoise(rec,'open',u);this.openLeaf(rec,'open',u.id);return true;}
 if(B.how==='charge'){
  /* (A mate's hands 7.251) the charge out of where it rides on him first, his team still stacked behind him: in his hand
     already, or a mate's hands in the stack (his pack, his back panel), or his own with his pack off (mate-hands.ts). One he
     cannot get out is not his way through this door: the next man's, or the next way. */
  if(B.phase==='out'){
   const r=this.chargeOut?this.chargeOut(u,entry):'held';
   if(r!=='held'){if(r==='none'){(Q.noCharge||(Q.noCharge=new Set())).add(u.id);Q.breach=null;}return false;}
   B.phase='place';
  }
  const pos=Q.read&&Q.read.stack&&Q.read.stack.pos;
  if(pos)entry.forEach((v     ,i     )=>{if(v===u)return;const p=this.standable?this.standable(standOff(d,F,pos,i)):standOff(d,F,pos,i);
   set(v,{x:p.x,y:p.y,cqb:true,posture:'fire',cqcPosture:'crouch',pace:'cqb',fire:{mode:'hold'},face:{x:d.x,y:d.y},ready:false,task:'cqc',why:'Back from the charge on the door'});});
  if(B.phase==='place'){
   /* a man who knows the charge places it in seconds, quietly; the tape and the det cord are a small noise at the door */
   if(!B.placeAt){B.placeAt=this.time;this.strongholdNoise?.({x:d.x,y:d.y,kind:'door',L:52,by:u.id,leaf:rec.id});}
   if(this.time-B.placeAt>=LEAF.charge.place*(1.4-.6*((u.breach&&u.breach.skill)||.5))){B.phase='back';B.backAt=this.time;
    /* (A mate's hands 7.251) on the door: out of his hand (his count came down as it came out of his kit) */
    if(this.chargeUsed)this.chargeUsed(u);else if((u.charges|0)>0)u.charges--;
    this.shout?.(sec,u,'STAND BY!','routine');}
   return false;
  }
  if(B.phase==='back'){
   /* back to the stack's place along the wall, the team turned away from the door */
   const back=pos?(this.standable?this.standable(standOff(d,F,pos,0)):standOff(d,F,pos,0)):stackP||{x:d.x+2,y:d.y};
   set(u,{x:back.x,y:back.y,cqb:true,posture:'fire',cqcPosture:'crouch',pace:'cqb',fire:{mode:'hold'},face:{x:d.x,y:d.y},ready:false,task:'cqc',why:'Charge set: back along the wall'});
   if(this.time-B.backAt<LEAF.charge.back&&(dist(u,back)>.8||entry.some((v     )=>v!==u&&pos&&Math.abs((v.x-d.x)*F.tx+(v.y-d.y)*F.ty)<LEAF.charge.standoff-.5)))return false;
   this.shout?.(sec,u,'FIRE IN THE HOLE!','flash');
   /* the door goes in, and with it a blast just behind it: the men right behind the door are knocked down */
   const p={x:d.x+F.nx*.6,y:d.y+F.ny*.6,blastScale:LEAF.charge.blast,owner:u.id,team:u.team,breach:true};
   this.openLeaf(rec,'charge',u.id);LEAF.stats.charges++;
   this.leafNoise(rec,'charge',u);
   if(this.blast)this.blast(p);
   for(const v of this.units)if(v.alive&&!v.vehicle&&dist(v,p)<LEAF.charge.stunR&&v.team!==u.team){v.stunUntil=Math.max(v.stunUntil||0,this.time+2.5*(1-dist(v,p)/LEAF.charge.stunR)+.5);v.suppression=1;}
   return true;
  }
 }
 /* kick, ram, shotgun: blows until the frame gives */
 B.blows++;
 const blow=blowOf(this,u,B.how);
 rec.taken+=blow;
 if(B.how==='kick')LEAF.stats.kicks++;else if(B.how==='ram')LEAF.stats.rams++;else if(B.how==='shotgun')LEAF.stats.shots++;
 this.leafNoise(rec,B.how,u);
 /* a breaching round goes through the door: it is a round, and the lock is where it was aimed */
 if(B.how==='shotgun'&&u.rounds>0)u.rounds--;
 B.next=this.time+(LEAF.blow[B.how]||LEAF.blow.kick)[1]*(B.how==='kick'?(1.25-.25*((u.breach&&u.breach.skill)||.5)):1);
 /* a shotgun breach ends in a kick to push what is left open */
 if(rec.taken>=rec.strength){
  this.openLeaf(rec,B.how,u.id);
  this.strongholdNoise?.({x:d.x,y:d.y,kind:'breach',L:LEAF.level.give,by:u.id,leaf:rec.id});
  this.shout?.(sec,u,'DOOR\'S OPEN!','flash');
  return true;
 }
 return false;
};

/* ---- into the drill ----------------------------------------------------------------------------------------------- */

const base=P.clearBuildingDrill;
if(base)P.clearBuildingDrill=function(sec     ,men     ,teams     ,contact     ,t     ){
 const Q=sec.cqc;
 /* (By hand 7.37.9) a leaf swinging open and not yet wide enough to go through holds the drill as a shut one does */
 const rec=on()&&Q&&Q.target&&Q.target.door?this.leafOn(Q.target.door)||swingingOn(this,Q,Q.target.door):null;
 if(!rec){
  /* through it, or it was never shut: let go of the placeholder the first time the door is seen open */
  if(Q&&Q.thrown&&Q.thrown.leaf){Q.thrown=null;Q.breach=null;}
  return base.call(this,sec,men,teams,contact,t);
 }
 /* Nothing goes into a room through a shut door, and the drill is held in PREPARE until the door gives. */
 if(Q.phase==='stack'||Q.phase==='prep'){if(!Q.thrown||!Q.thrown.leaf)Q.thrown={kind:null,at:this.time+1e6,leaf:true};}
 const res=base.call(this,sec,men,teams,contact,t);
 if(sec.cqc===Q&&Q.phase==='prep'&&Q.thrown&&Q.thrown.leaf){
  sec.status='CLEARING: BREACHING THE DOOR';
  if(this.breachStep(sec,men,Q,rec)){Q.thrown=null;Q.breach=null;}
 }
 return res;
};
/* A team going through a building does not count a shut door it has not opened as a way into the room beyond it for a
   man walking there: the route-finder already stops at the leaf, so nothing else is needed for the walk. */
})();
