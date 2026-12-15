/* GENERATED from src/explosions.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Shores 5.9 — what a burst does to the men round it, worked out rather than drawn as a circle.

   Measured first, because the landing's fire plan could not be made to behave without it. Six men in a ring at each of
   eleven distances round a single burst, standing in the open, lying in the open, and lying behind a sandbag, twenty-five
   bursts each:

     A shell of blastScale 1.8 (the destroyers', the bombardment's) put every man inside nine metres down — standing,
     lying flat, or lying behind sandbags, it made no difference — and almost nobody outside nine metres: one or two in a
     hundred. A tank's high explosive did the same out to thirteen metres, a bomb to seventeen.

   That is a disc, and a burst is not a disc. Two things were wrong with it:

     THE BLAST. Inside its radius every man took a flat injury that fell off in a straight line and grew in a straight line
     with the size of the shell, through anything lower than a metre — a sandbag, the lip of his hole — and whatever his
     posture. The wave that injures is the overpressure, and it falls off with the cube root of the charge, not the charge:
     a naval shell's is lethal to a man within a metre and a half or two, and bursts lungs to three or so — and a man
     standing takes it reflected off his body, nearly double what a man lying flat takes, while a man behind a wall or
     down in a hole takes a fraction of either. blast-throw.js already worked out that overpressure, for every man, from the
     open-field correlations; it is now what injures him.
     THE FRAGMENTS. A shell's casing goes out as a few thousand pieces; the battle threw thirty of them, each a real
     fragment, and said so (ballistics.js) — "sampling more would raise the hit rate without making any one fragment more
     truthful" — and relied on the disc for the rest. So a man standing in the open fifteen metres from a burst was almost
     never touched, when he is in the most dangerous place there is. Here the casing's fragments are counted, not
     sampled: from how many there are, how far he is, how much of him there is to hit from where the burst is (a man
     standing is three-quarters of a square metre of target; a man lying down, facing it, a sixth), whether anything is in
     the way, and how fast fragments lose the speed that makes them dangerous, the battle works out how many will hit him,
     draws that many, and puts each through his armour and into him as any round is (body-armour.js, wounds.js). The
     thirty sampled fragments still fly, strike walls and vehicles and make men duck; they no longer wound men, who are
     counted here instead.

   The result, measured the same way, is in the UPDATE: graded, as real bursts are — a man standing in the open is in danger
   tens of metres out; lying flat cuts that by most of it; in a hole, behind sandbags, he is safe from anything but a burst
   almost on top of him. Which is the whole reason soldiers dig, and lie down, and why a bombardment of a dug-in defence
   kills few of them and keeps all of them down (Omaha; Tarawa; every trench that ever held).

   Figures: the casing's fragment count from a burst's size (a mortar bomb about nine hundred, a field shell two to three
   thousand, a bomb six thousand and more), the share that goes into the ground, the exposed areas, and the energy below
   which a fragment does not wound (about eighty joules, the old incapacitation criterion). Plausible, published orders of
   magnitude, not a weapons-effects table. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const T=S.blastThrowModel;
if(!T||!P.blastEffectOn)return;

const EX     ={
 /* Fragments in a casing, from the battle's blastScale (or a munition's own sampled count × the sampling ratio). */
 fragments:(k     )=>900*Math.pow(Math.max(.15,k),1.6),sampled:42,
 /* The share of a ground burst's fragments that go anywhere a man is (the rest go into the ground or straight up),
    as a solid angle to spread them over. */
 omega:5.6,
 /* What there is of a man to hit, as three patches by posture — the lower body, the body, the head and shoulders — each at
    its own height above his feet with its own area (square metres, side-on), and the regions a fragment there lands in.
    From above, a man lying down is a bigger target. Each patch is shielded or not on its own: a man firing from a hole
    shows his head and shoulders and nothing else; lying in the bottom of it, nothing; standing behind a low wall, all
    of him above it. */
 patches:{
  stand:[{z:.5,a:.26,r:[['legs',.8],['abdomen',.2]]},{z:1.15,a:.34,r:[['chest',.45],['abdomen',.25],['arms',.3]]},{z:1.62,a:.12,r:[['brain',.6],['arms',.2],['chest',.2]]}],
  crouch:[{z:.35,a:.16,r:[['legs',.8],['abdomen',.2]]},{z:.85,a:.22,r:[['chest',.45],['abdomen',.2],['arms',.35]]},{z:1.2,a:.1,r:[['brain',.6],['arms',.25],['chest',.15]]}],
  prone:[{z:.15,a:.06,r:[['legs',.5],['abdomen',.5]]},{z:.25,a:.07,r:[['chest',.5],['arms',.5]]},{z:.35,a:.04,r:[['brain',.75],['arms',.25]]}]},
 above:{stand:.12,crouch:.3,prone:.55},
 /* Fragments slow: what fraction of those reaching a distance can still wound — falling off over a length that is longer
    for a bigger casing's heavier pieces. */
 reach:(k     )=>20+11*Math.sqrt(Math.max(.15,k)),
 /* The energy a fragment arrives with, for its wound: a few hundred joules to a few thousand near the burst, falling
    off with the distance. */
 energy:[600,3200],slow:.032,wounds:80,
 /* What gets past what is in the way: the earth of a hole or a fold in the ground stops all but what comes down from
    above; a wall or a sandbag stops most, and some comes over or through; the roof and walls of a bunker stop all of it
    but what finds the firing slit. */
 shielded:{ground:.006,object:.08,roof:.004},
 /* Where on him a fragment lands: standing, it is the legs and the body; lying, the head, shoulders and arms facing it. */
 regions:{stand:[['legs',.3],['abdomen',.18],['chest',.26],['arms',.17],['brain',.09]],
  crouch:[['legs',.22],['abdomen',.16],['chest',.28],['arms',.22],['brain',.12]],
  prone:[['brain',.26],['arms',.32],['chest',.22],['abdomen',.08],['legs',.12]]},
 /* No man takes more than this many from one burst: past it he is past counting. */
 most:6,
 /* How far a burst puts men on the ground: everybody who hears a shell burst this near gets down, and the next one finds
    him lower. The battle's own rule put only the men inside the old injury radius down (nine metres for a field shell),
    and a man in a hole twenty metres off stayed up at his parapet for the next one. */
 ducks:(k     )=>12+10*Math.max(.15,k),
 /* The blast wave on his lungs: reflected off a man standing, nearly doubled; a crouch, a third more. */
 reflect:{stand:1.75,crouch:1.3,prone:1},
 /* kPa: a man winded and shocked; lungs injured; lethal (blast-throw.js has the thresholds it uses for the rest). */
 primary:{shock:110}
};
S.explosionModel=EX;

/* (Open sky 7.364) A man up on something or in the air is where he is (u.perchZ: his feet's height over the ground under
   him), for the cover between him and a burst and for the fragments that reach him. It was the ground under him: a man
   58 m up under a canopy took a fragment wound from a shell that burst on the ground beneath him. */
const perch=(u     )=>u&&u.perchZ>0?u.perchZ:0;
const torso=(u     )=>perch(u)+(u.posture==='prone'?.28:u.posture==='crouch'?.85:1.15);
/* What is between the burst and a point on him: 'ground' (the earth of his hole, a fold in it), 'object' (a wall, a
   sandbag, a hull), or nothing. */
P.burstCover=function(p     ,u     ,z     ){
 /* Under a roof, from anything outside it or on top of it: concrete or logs and earth all round him and over him (it was
    'object', a sandbag's share, and a rocket bursting on a pillbox's roof killed the two men inside it). */
 const over=perch(u)>0?null:this.roofOver(u.x,u.y);   // (a man in the air over a roof is not under it)
 if(over&&!(Math.abs(p.x-over.x)<over.w/2-.3&&Math.abs(p.y-over.y)<over.d/2-.3&&(p.z??0)<(this.heightAt?this.heightAt(p.x,p.y):0)+over.roof))return'roof';
 const gz=this.heightAt?this.heightAt(p.x,p.y):0,uz=(this.heightAt?this.heightAt(u.x,u.y):0)+(z!=null?perch(u)+z:torso(u));
 const a={x:p.x,y:p.y,z:Math.max(p.z??gz+.3,gz+.15)},b={x:u.x,y:u.y,z:uz};
 if(this.groundHit){const h=this.groundHit(a,b,.97);if(h)return'ground';}
 if(this.ray(a,b))return'object';
 return null;
};
/* Is there anything between the burst and the middle of him? */
P.burstShielded=function(p     ,u     ){return !!this.burstCover(p,u);};
/* The wave a man feels (blast-throw.js: his ears, being knocked over, knocked out) asks only whether a wall stands between
   him and the burst, at chest height. Under a bunker's roof the burst on top of it is above him, through a metre of
   concrete or logs and earth: he is shielded from it as from one outside the wall (the two men under a pillbox's roof
   were knocked out by a rocket on it as if they had been standing beside it in the open). */
/* And the wind that throws him is the wind on him as he stood when it went off: a man the burst has just killed is lying
   down by the time blast-throw.js asks, and a man killed standing beside a heavy shell was not thrown at all. */
const baseEffect=P.blastEffectOn;
P.blastEffectOn=function(u     ,p     ,shielded     ){
 if(!shielded&&u&&p&&this.roofOver(u.x,u.y)&&this.burstCover(p,u)==='roof')shielded=true;
 const was=this._burstPostures&&u?this._burstPostures.get(u):undefined;
 if(was!==undefined&&was!==u.posture)return baseEffect.call(this,{x:u.x,y:u.y,z:u.z,posture:was},p,shielded);
 return baseEffect.call(this,u,p,shielded);
};
function poisson(r     ,lambda     ){
 if(lambda<=0)return 0;
 if(lambda>30)return Math.max(0,Math.round(lambda+Math.sqrt(lambda)*(r()+r()+r()-1.5)*2));
 const L=CinderDMath.exp(-lambda);let k=0,p=1;
 do{k++;p*=r();}while(p>L&&k<60);
 return k-1;
}
function pick(r     ,list     ){let x=r(),t=0;for(const [k,w] of list){t+=w;if(x<=t)return k;}return list[list.length-1][0];}

/* A bunker has a roof (the battle's buildings are drawn and shot through as walls; a concrete emplacement had a metre of
   concrete over it): a shell that comes down on one bursts on top of it, and the men inside are under that. */
P.roofOver=function(x     ,y     ){
 for(const b of this.buildings||[])if(b.roof&&Math.abs(x-b.x)<b.w/2&&Math.abs(y-b.y)<b.d/2)return b;
 return null;
};
const baseBlast=P.blast;
P.blast=function(p     ){
 if(!p||p.cosmetic)return baseBlast.call(this,p);
 const k=clamp(p.blastScale||1,.15,6);
 const roof=p.mine?null:this.roofOver(p.x,p.y);
 if(roof&&(p.z==null||p.z<(this.heightAt?this.heightAt(p.x,p.y):0)+roof.roof))p.z=(this.heightAt?this.heightAt(p.x,p.y):0)+roof.roof+.2;
 const gz=this.heightAt?this.heightAt(p.x,p.y):0,bz=p.z??gz+.3;
 /* Who is near enough to be hurt, before the burst is resolved (a man killed by it has to have been standing in it). */
 const N=(p.fragments!=null?p.fragments*EX.sampled:EX.fragments(k)),L=EX.reach(k);
 const R=Math.max(6,L*2.6);
 const near=[],duck=EX.ducks(k);
 for(const u of this.units){
  if(!u.alive||u.editorRemoved||u.mounted||u.vehicle||u.pw)continue;
  const d=Math.hypot(u.x-p.x,u.y-p.y);
  if(d<R)near.push({u,d});
 }
 /* The rows of the infected (Stage 2's store, z-access.js), after the men: with no store there are none. */
 if(this.Z)this.infectedInBlast(p.x,p.y,R,(u     )=>{if(!u.alive||u.editorRemoved)return;const d=Math.hypot(u.x-p.x,u.y-p.y);if(d<R)near.push({u,d});});
 /* The flat injury the battle used to give everybody inside its radius is not given (sim.js); the rest of the burst is
    as it was — the wall it breaks, the men it puts down, the thirty fragments that strike walls and vehicles. What it
    does to each man is worked out against him as he was when it went off — standing or lying, behind something or not —
    before anything else of it is resolved: blast-throw.js puts everybody near a burst on the ground, and a man thrown
    flat by it was hit standing. */
 p.primaryDone=true;
 const postures=new Map(near.map(({u})=>[u,u.posture]));
 const r=()=>this.random();
 for(const {u,d} of near){
  if(u.dead)continue;
  const shield=this.burstShielded(p,u)||false;
  const post=u.posture==='prone'?'prone':u.posture==='crouch'?'crouch':'stand';
  /* The blast wave. The man on a mine has had his already, through the foot (mines.js). */
  if(!(p.mine&&d<1.2)){
   const e=this.blastEffectOn(u,p,shield);
   const Ps=e.overpressure*EX.reflect[post];
   let sev=0;
   if(Ps>=T.lethal)sev=1.5+Math.min(.8,(Ps-T.lethal)/T.lethal);
   else if(Ps>=T.lung)sev=.7+.75*(Ps-T.lung)/(T.lethal-T.lung);
   else if(Ps>=EX.primary.shock)sev=.12+.4*(Ps-EX.primary.shock)/(T.lung-EX.primary.shock);
   if(sev>0&&this.addWound)this.addWound(u,'chest',sev,'blast',0,p.owner);
   if(u.dead)continue;
  }
  /* The fragments: how many reach each patch of him that can still wound, from where the burst is, through whatever is
     in the way of that patch. */
  const ug=this.heightAt?this.heightAt(u.x,u.y):0,uz=ug+torso(u);
  const d3=Math.max(.6,Math.hypot(d,uz-bz));
  /* (a man in the air shows a burst under him his soles, as one over a man shows it his head and shoulders) */
  const up=clamp((perch(u)>0?Math.abs(bz-uz):bz-uz)/d3,0,1);
  const per=N/(EX.omega*d3*d3)*CinderDMath.exp(-d3/L);
  const exposure=[];let lam=0;
  /* Close Quarters 2 (devices.js, deviceModel.materials): a wall is what it is made of. A fragment with more energy
     than the wall's resistance goes through with what is left and the rest stop in it, so a frame partition passes
     most of them and brick stops them (FM 3-06.11's warning) — in place of the flat share of a sandbag's. */
  const M=this.fragmentsByMaterial&&this.fragmentsByMaterial(),resist     =M?[]:null;
  for(const q of EX.patches[post]){
   const c=shield===false&&q===EX.patches[post][1]?null:this.burstCover(p,u,q.z);
   let f=c==='ground'?EX.shielded.ground:c==='object'?EX.shielded.object:c==='roof'?EX.shielded.roof:1;
   if(M){let R=0;if(c==='object'){const w=this.burstPatchPass(p,u,q.z,k,d3);R=w.R;f=w.f;}resist.push(R);}
   const a=(q.a*(1-up)+EX.above[post]*up/3)*f;
   exposure.push(a);lam+=per*a;
  }
  const n=Math.min(EX.most,poisson(r,lam));
  for(let i=0;i<n&&!u.dead;i++){
   let E,j=0;
   if(M){
    /* The patch first, then the energy it arrives with: drawn from those that got through what was in its way,
       less what that took out of it. */
    let x=r()*exposure.reduce((s,a)=>s+a,0);
    while(j<exposure.length-1&&x>exposure[j]){x-=exposure[j];j++;}
    E=this.burstFragmentEnergy(r,k,d3,resist[j]);
    if(E<EX.wounds)continue;
   }else{
   E=(EX.energy[0]+r()*(EX.energy[1]-EX.energy[0]))*CinderDMath.cbrt(k)*CinderDMath.exp(-2*EX.slow*d3);
   if(E<EX.wounds)continue;
   /* Which patch it found, by how much of each was showing; then where on that patch. */
   let x=r()*exposure.reduce((s,a)=>s+a,0);
   while(j<exposure.length-1&&x>exposure[j]){x-=exposure[j];j++;}
   }
   const region=pick(r,EX.patches[post][j].r);
   const dx=u.x-p.x,dy=u.y-p.y,l=Math.hypot(dx,dy)||1,v=Math.sqrt(2*E/.004);
   /* (Carriers 7.179) along its line from the burst to him, down from a burst over him as across from one beside him (his
      armour meets it by the face of him it comes at, body-armour.ts), and the posture it found him in */
   const dz=uz-bz,l3=Math.hypot(l,dz)||1;
   const frag={x:u.x-dx/l*.3,y:u.y-dy/l*.3,z:uz,vx:dx/l3*v,vy:dy/l3*v,vz:dz/l3*v,energy:E,mass:.004,owner:p.owner,team:p.team,kind:'fragment',counted:true,hitRegion:region,penetration:0,post};
   this.applyProjectileHit?this.applyProjectileHit(u,frag):this.addWound?.(u,region,clamp(E*.5/900,0,2),'fragment',E,p.owner);
  }
 }
 const outer=this._burstPostures;this._burstPostures=postures;
 /* (Close Quarters 2, devices.js: what each man near it was before it, for the men who expected it; below.) */
 const was=this.burstExpectedOn&&this.burstExpectedOn()?new Map(near.map(({u})=>[u,{s:u.suppression,stun:u.stunUntil||0}])):null;
 try{baseBlast.call(this,p);}finally{this._burstPostures=outer;}
 for(const {u,d} of near)if(u.alive&&!u.machine&&d<duck){
  /* Close Quarters 2 (devices.js, deviceModel.expected): a burst he expected — our own, the call heard — is a jolt,
     not the fire that pins a man (sim.js's blast pins everybody within its radius, through walls); a man it concussed
     is concussed whatever he expected. */
  const k=this.burstExpectedMark?this.burstExpectedMark(u,p):null,w=k!=null&&k<1&&was?was.get(u):null;
  const before=w&&!((u.stunUntil||0)>w.stun)?w.s:u.suppression;
  u.suppression=Math.max(before,clamp(1.15-d/duck,0,1)*(k==null?1:k));u.lastBurstNear=this.time;}
};
/* Under shellfire, with nobody near enough to shoot at, a man stays down until it stops: in the bottom of his hole, behind
   his wall, flat. He comes up when the bursts stop coming near him — or when he sees men close enough to fight, or armour
   that has reached the beach, and then he has to, shells or not. Coming up between bursts to watch his arc, as a man under
   rifle fire peeks, was standing up into the next shell. And a man in a hole stays in it: whatever he was about to walk
   off and do — another position, a man down two holes along, a better view — waits for the fire to lift (it did not: a
   man with anywhere to go was let go, and the defence of a beach under its last minute of bombardment was found walking
   about in it). A man in the open still goes where he was going; a medic goes to the wounded. */
EX.stayDown={after:9,enemy:140,vehicle:100};
/* In a hole (towards the bottom of it, not on its lip) or inside a bunker or a house. */
P.dugIn=function(u     ){
 for(const f of this.relief||[])if(f.micro==='pit'&&f.h<0&&Math.hypot(f.x-u.x,f.y-u.y)<f.r*.75)return true;
 for(const b of this.buildings||[])if(Math.abs(u.x-b.x)<b.w/2&&Math.abs(u.y-b.y)<b.d/2)return true;
 return false;
};
/* ...and the man down in the next hole waits for it too, unless it is his trade to go: a medic goes. */
const baseFind=P.findCasualty;
if(baseFind)P.findCasualty=function(u     ){
 if(u&&u.lastBurstNear!=null&&this.time-u.lastBurstNear<6&&u.weapon!=='MEDIC')return null;
 return baseFind.call(this,u);
};
const baseThink=P.thinkUnit;
P.thinkUnit=function(u     ){
 const r=baseThink.call(this,u);
 if(!u||!u.alive||u.machine||u.vehicle||u.lastBurstNear==null||this.time-u.lastBurstNear>EX.stayDown.after)return r;
 if(u.dragging!=null||u.carryingFor!=null)return r;
 /* (The 6.2 review, S.infectedDrillsModel in ai-section.js: against the infected a burst near him is a grenade of ours or
    a bloater, not a barrage to wait out lying down.) */
 if(this.infectedDrillsAside&&this.infectedDrillsAside()){S.infectedDrillsModel.stats.stayDown++;return r;}
 /* (Close Quarters 2, devices.js, deviceModel.expected: our own grenade, the call heard or the throw seen. He knew it
    was coming and when; it is not a barrage to wait out lying down, and the stack is through on the bang.) */
 if(this.expectedBurstAside&&this.expectedBurstAside(u))return r;
 /* Men, close: not a steel boat out on the water with its ramp still up. Armour, once it is on the bottom. */
 const close=(u.seen||[]).some((id     )=>{const e=this.entity(id);if(!e||e.alive===false)return false;
  return e.vehicle?!e.swim&&e.hp>0&&dist(e,u)<EX.stayDown.vehicle:!(e.transport&&!e.ramp)&&dist(e,u)<EX.stayDown.enemy;});
 if(close)return r;
 if(u.weapon==='MEDIC'&&(u.path&&u.path.length||u.treating!=null))return r;
 if(u.path&&u.path.length){
  if(!this.dugIn(u))return r;
  u.path=[];u.goal=null;
 }
 u.posture='prone';u.roe='hold';
 u.intent=u.treating!=null?'Treating a man, flat under the shellfire':'Down under the shellfire, waiting for it to lift';
 return r;
};
/* The thirty sampled fragments in the air (ballistics.js) still fly and strike, and a man they pass ducks; a man they hit
   has been counted above, and is not hit twice. */
const baseHit=P.applyProjectileHit;
P.applyProjectileHit=function(u     ,p     ){
 if(p&&p.kind==='fragment'&&!p.counted&&u&&!u.vehicle)return;
 return baseHit.call(this,u,p);
};
})();
