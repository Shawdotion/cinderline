/* Living 1 — the struggle table, made from the near tier's own arithmetic (LIVING-PLAN §5.2, R7). Owner: D.

   node harness/struggle-table.cjs [shots=300]

   Loads the tree as the tests do and fires real rounds in a real battle: a man with a weapon of each class and one of
   the infected (a walker, standing, facing him, held where it is) on clear ground, for every skill band, range band,
   light band and stress band, a shot aimed at the head and one aimed at the trunk, `shots` rounds each, each laid by the
   battle's own chain (fall-of-shot.js CinderSim.fire: the hold, his zero, the round that goes high when he is
   frightened; sim.js laySolution: the spread, from experience.js's calm and the weapon's dispersion) and flown by the
   battle's own projectiles against the walker's parts (ballistics.js, wounds.js bodyVolumes). A shotgun's charge is
   opened into its pellets as arsenal.js does (each pellet the profile's own, S.kitFixModel.pellets; a ball, with
   zbody.js). What each round met is read where the battle reads it (zombies.js hitRegion), without letting it do its
   damage, so the walker stands for the next. A head hit stops it when the head says so: with the head as structures
   (zbody.ts S.skullModel, skull.ts), the round's own track through a sound head (zbody.ts zHeadRound, skull.ts take, the
   pellets of one charge in the same step adding up), ending it or cutting the cord; else when the round has the energy
   to go through bone (zombies.js HEAD.skull). A trunk hit is the chest or the abdomen. The trunk hits that stop each kind
   come from zombies.js's own damage per hit.

   Writes the block in src/struggle-table.ts and game/struggle-table.js alike (the built file is the source stripped:
   the block is a line of data in both) with the hash of everything the chain is made of
   (S.struggleTable.signature); test-living-1-town.cjs fails when that hash is stale, and checks a few cells against
   fresh rounds. Deterministic. With the head as structures in the battle there are two tables, the old rule's (T.data,
   the switch off) and the head's (T.skullData, on), and the far tier reads the one the battle has. TREE=<a game
   folder> reads another copy; the block is written beside it (its own struggle-table.js, and ../src/struggle-table.ts
   when there is one). */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const tree=process.env.TREE?path.resolve(process.env.TREE):path.join(__dirname,'..','game');
for(const [,f] of fs.readFileSync(path.join(tree,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(path.join(tree,f));
}
const S=CinderSim.Simulation,T=S.struggleTable;
const N=+(process.argv[2]||300);
const t0=Date.now();
const bands={skill:[.15,.4,.65,.85],range:[2,4,7,12,25],light:[0,.4,1],stress:[0,.4,.8]};
const range=S.struggleRange=function(){
 S.settings={mode:'survival',mapSize:180,environment:'winter'};
 const sim=new S(1);sim.setAutoplay(true);
 for(const u of sim.units){u.alive=false;u.editorRemoved=true;}
 /* Clear, level ground thirty metres long, nothing in the line. */
 let X=null,Y=null;
 for(let y=12;y<sim.map.h-12&&X==null;y+=3)for(let x=12;x<sim.map.w-40&&X==null;x+=3){
  let ok=true;for(let k=-2;k<=30&&ok;k++)if(sim.blocked(x+k,y,.8)||k>0&&sim.ray({x,y,z:1.6},{x:x+k+.1,y,z:1}))ok=false;
  if(ok){X=x;Y=y;}
 }
 const target=sim.newInfantry(1,'RIFLE','STRUGGLE',{x:X+4,y:Y});
 target.zombie='walker';target.zhp=S.zombieTypes.walker.hp;target.zhpMax=target.zhp;
 const hits=[];
 /* What each round met, read where the battle reads it (the round as it met it: its point and line, for the head's
    track); no damage done (the walker stands for the next). */
 sim.applyProjectileHit=function(u,p){if(u===target){hits.push({region:this.hitRegion?this.hitRegion(u,p):'chest',energy:Math.max(0,p.energy),
  p:{x:p.x,y:p.y,z:p.z,vx:p.vx,vy:p.vy,vz:p.vz,mass:p.mass,kind:p.kind,sphere:p.sphere,owner:p.owner,counted:p.counted,energy:p.energy}});return;}};
 return{sim,X,Y,target,hits};
};
S.struggleFire=function(R,u,p,W,sk,d,st,aimHead,k){
 const {sim,X,Y,target,hits}=R;
 hits.length=0;
 target.alive=true;target.dead=false;target.incapacitated=false;target.x=X+d;target.y=Y;target.angle=Math.PI;target.posture='stand';target.path=[];
 u.x=X;u.y=Y;u.alive=true;u.angle=0;u.path=[];u.posture='stand';u.braced=false;u.fatigue=0;u.hp=100;u.cooldown=0;u.rounds=99;u.seen=[target.id];
 /* His skill is his training and his marksmanship; his stress is his fear and his heart (people.js: training and stress
    widen the spread; heart.js: the pulse does, by Siddle's bands): EST 70 a minute calm, 110 frightened, 150 terrified. */
 p.skills.marksmanship=sk;p.skills.observation=sk;p.skills.composure=sk;p.training=sk;p.stress=st;u.suppression=st;u.bpm=70+100*st;u.bpmWork=0;
 delete u._hold;p.zero=null;p.id=20000+k;
 sim.time=1+k*.07;sim.projectiles.length=0;
 const g=sim.heightAt?sim.heightAt(target.x,target.y)||0:0;
 u._aimZ=aimHead?g+1.655:null;
 try{CinderSim.fire.call(sim,u,target);}finally{u._aimZ=null;}
 const shot=sim.projectiles[sim.projectiles.length-1];
 if(shot&&W.pellets>1){
  /* arsenal.js: the charge leaves as one trigger pull and arrives as a pattern (each pellet the profile's own with
     S.kitFixModel.pellets; a ball, which zbody.js reads). */
  const D=CinderDMath,speed=Math.hypot(shot.vx,shot.vy,shot.vz)||1,K=S.kitFixModel,share=K&&K.on&&K.pellets?1:1/W.pellets;
  shot.energy*=share;shot.mass*=share;
  if(S.zbodyModel&&S.zbodyModel.on)shot.sphere=true;
  for(let i=1;i<W.pellets;i++){
   const spread=W.pattern*.017*(1+sim.random());
   const a=D.atan2(shot.vy,shot.vx)+(sim.random()-.5)*spread*2,up=(sim.random()-.5)*spread*speed;
   sim.projectiles.push({...shot,vx:D.cos(a)*speed,vy:D.sin(a)*speed,vz:shot.vz+up,ignored:new Set(),bodyIgnored:new Set(),bounces:0});
  }
 }
 for(let i=0;i<4&&sim.projectiles.length;i++)sim.updateProjectiles(1/30);
 let head=false,trunk=false;
 const structures=skullOn(sim);
 if(structures&&target.zb)target.zb.skull=null;   // a sound head for every shot
 for(const h of hits){
  if(h.region==='brain'){
   if(!structures){if(h.energy>=S.headModel.skull)head=true;continue;}
   /* the battle's own track through the head (zbody.ts zHeadRound), written into it as the battle writes it */
   const HT=sim.zHeadRound(target,h.p,h.energy);
   if(HT){const H=sim.zHead(target);CinderSkull.take(H,HT.res,sim.time);if(H.end||H.cord<=CinderSkull.K.cordCut)head=true;}
  }else if(h.region==='chest'||h.region==='abdomen')trunk=true;
 }
 return head?'head':trunk?'trunk':'other';
};
/* the head as structures, as the battle has it now (zbody.ts S.skullModel, with skull.js loaded) */
function skullOn(sim){return!!(sim.zSkullOn&&sim.zSkullOn()&&sim.zHeadRound&&globalThis.CinderSkull);}
if(require.main===module){
 /* With the head as structures in the battle (zbody.ts S.skullModel, skull.js loaded), a table for each head, each from a
    range of its own: the old rule's with the switch off (T.data) and the head's with it on (T.skullData). The far tier
    reads the one for the head the battle has (struggle-table.ts), so the switch puts it back as it was. */
 const SK=S.skullModel,both=!!(SK&&globalThis.CinderSkull),was=SK?SK.on:undefined;
 if(both)SK.on=false;
 const out=make();
 let headOut=null;
 if(both){SK.on=true;headOut=make();SK.on=was;}
 const block='T.data='+JSON.stringify(out)+';\n'+(headOut?'T.skullData='+JSON.stringify(headOut)+';\n':'');
 /* the same lines in the source and in the built file, so the two stay in step (tests/test-ts-stale.cjs) */
 const ts=path.join(tree,'..','src','struggle-table.ts');
 for(const file of [path.join(tree,'struggle-table.js'),...(fs.existsSync(ts)?[ts]:[])]){
  let src=fs.readFileSync(file,'utf8');
  const a=src.indexOf('---- BEGIN */\n'),b=src.indexOf('/* ---- END */');
  if(a<0||b<0)throw new Error(path.basename(file)+': no BEGIN/END block');
  src=src.slice(0,a+'---- BEGIN */\n'.length)+block+src.slice(b);
  fs.writeFileSync(file,src);
 }
 const ix=(s,r,l,st,h)=>(((s*5+r)*3+l)*3+st)*2+h;
 for(const o of [out,headOut])if(o)console.log(JSON.stringify({skull:o.skull,hash:o.hash,shots:N,ms:Date.now()-t0,
  handgun12mTrunkCalm:o.weapons.handgun.trunk[ix(1,3,2,0,0)],handgun4mHeadCalm:o.weapons.handgun.head[ix(1,1,2,0,1)],handgun7mHeadTerrified:o.weapons.handgun.head[ix(1,2,2,2,1)],
  stop:Object.fromEntries(Object.entries(o.weapons).map(([k,w])=>[k,w.stop.walker])),headStops:Object.fromEntries(Object.entries(o.weapons).map(([k,w])=>[k,w.headStops]))}));
}
/* One table: every cell from a fresh range, under the head the battle has now. */
function make(){
 const R=range();
 const out={hash:T.signature(),built:new Date().toISOString().slice(0,10),shots:N,bands,weapons:{}};
 for(const [cls,g] of Object.entries(T.guns)){
  const u=R.sim.newInfantry(0,g.role,'STRUGGLE',{x:R.X,y:R.Y});
  const p=R.sim.ensurePerson(u);R.sim.ensureWeapon?.(u);
  const W=S.weaponProfiles[g.gun];
  const spec=R.sim.weaponSpec(u);
  const pellets=W.pellets||1,energy=W.pelletEnergy!=null?W.pelletEnergy*pellets:(spec.energy||.5*W.mass*W.speed*W.speed);
  const head=[],trunk=[];
  let k=0;
  for(let si=0;si<bands.skill.length;si++)for(let ri=0;ri<bands.range.length;ri++)for(let li=0;li<bands.light.length;li++)for(let ti=0;ti<bands.stress.length;ti++)for(const aimHead of [0,1]){
   let nh=0,nt=0;
   for(let j=0;j<N;j++){const r=S.struggleFire(R,u,p,W,bands.skill[si],bands.range[ri],bands.stress[ti],aimHead,k++);if(r==='head')nh++;else if(r==='trunk')nt++;}
   head.push(+(nh/N).toFixed(4));trunk.push(+(nt/N).toFixed(4));
  }
  /* Trunk hits to stop each kind: zombies.js's damage for a hit (chest 1, abdomen .75; two in three on the chest). */
  const stop={};
  for(const [kind,Z] of Object.entries(S.zombieTypes))stop[kind]=Math.max(1,Math.ceil(Z.hp/Math.max(1e-6,energy/1000*26*(2/3+1/3*.75))));
  /* a head hit stops one: with the head as structures, when any of these rounds did; else by the energy of the round as
     it flies (a pellet the profile's own with S.kitFixModel.pellets, as struggleFire and arsenal.ts open the charge: the
     same energy the head cells were counted with) */
  const KF=S.kitFixModel,flies=pellets>1&&W.pelletEnergy==null&&KF&&KF.on&&KF.pellets?energy:energy/pellets;
  const headStops=skullOn(R.sim)?head.some(x=>x>0):flies>=S.headModel.skull;
  out.weapons[cls]={gun:g.gun,role:g.role,name:W.name,pellets,energy:Math.round(energy),pelletEnergy:Math.round(flies),headStops,stop,head,trunk};
  u.alive=false;u.editorRemoved=true;
 }
 out.skull=skullOn(R.sim);
 return out;
}
