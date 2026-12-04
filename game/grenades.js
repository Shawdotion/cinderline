/* GENERATED from src/grenades.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hand grenades 2.3 — seven kinds, who carries which, and when a man uses one.

   2.2 gave the infantry one grenade: a fragmentation grenade, thrown at a man behind cover. A
   section in contact carries several things it throws by hand, and each exists because it does
   one job the others do badly:

     FRAG      fragmentation: 400 g, a four-to-five second fuse, a steel liner that becomes a few
               thousand fragments. Lethal a few metres out, dangerous to fifteen, and it goes
               straight through a timber partition — so it is for a man in cover in the open, or
               a room with masonry between it and us.
     HE        the offensive or blast grenade: a charge in a body that does not fragment. In the
               open it is a loud concussion and not much else; in a room the walls give the wave
               back and it is worse than the fragmentation grenade, and safer for the men on the
               other side of the wall. It is the room-clearing grenade.
     FLASH     the stun grenade: a second-and-a-half fuse, a flash that blinds for seconds and a
               report that deafens. It kills nobody. It buys the three seconds a team needs to be
               through a door and on its corners before anybody in the room can shoot straight.
     SMOKE     a canister that burns for a minute or more: a cloud nobody can see through,
               drifting with the wind. Thrown between a move and whoever can see it.
     MOLOTOV   a petrol bomb: a litre of fuel in a bottle, a rag, no fuse. It breaks where it
               lands — usually — and the ground there burns for half a minute. Improvised: the
               weapon of people who have nothing better, and a very good one against a crowd.
     THERMITE  the incendiary grenade: two seconds, then forty of burning at a temperature that
               goes through an engine block. For destroying equipment and setting fire to what
               it is put against. Engineers carry it.
     WP        white phosphorus: a burst of burning particles and a dense white cloud. Smoke
               that also burns anybody close to it, which is why it is used rarely and never
               near our own.

   Every kind goes through the physics that already exist: an arc, bounces off walls, the blast
   and fragment model for the explosive ones, the fire model for the incendiaries, the smoke that
   perception already cannot see through. What this file adds is the difference between them and
   the judgement of when to use which — whether the target is in a room or in the open, what is
   between our own men and the burst, whether the move needs screening — which is a decision
   about the ground, not a number on the grenade.

   Buildings have ceilings. The map is drawn without roofs so a player can see into them, but a
   grenade thrown in a room cannot be lobbed over the wall into the next one: it goes through the
   door. Outdoors a lob over cover is the point of the thing.

   Figures are plausible bands for these classes of munition, not specifications. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
/* Speed 7.3: the minds' switch (people.js says what it covers); here, the count of a group at the mark. */
const SM=S.speedMinds=S.speedMinds||{on:true};
const baseSetup=P.setup,baseStep=P.step,baseShoot=P.shoot,baseBegin=P.beginDrag,baseBound=P.boundSlots;

const KINDS     ={
 FRAG    :{label:'fragmentation grenade',call:'FRAG OUT!',mass:.4,range:30,fuse:[4,5],blast:.3,confined:.3,
           danger:15,shieldedDanger:3,lethal:true},
 HE      :{label:'blast grenade',call:'FRAG OUT!',mass:.44,range:30,fuse:[4,5],blast:.42,confined:1.2,fragments:3,
           danger:6,shieldedDanger:1.5,lethal:true},
 FLASH   :{label:'stun grenade',call:'BANG OUT!',mass:.24,range:25,fuse:[1.2,2.2],stun:9,danger:5,shieldedDanger:0},
 SMOKE   :{label:'smoke grenade',call:'SMOKE OUT!',mass:.54,range:30,fuse:[1.2,2],smoke:{r0:1.2,r1:6.5,grow:7,life:[55,85]}},
 MOLOTOV :{label:'petrol bomb',call:'FIRE!',mass:1,range:20,impact:true,breaks:{hard:.95,soft:.72},
           pool:{fuel:[20,34]},danger:5,shieldedDanger:1.5,lethal:true},
 THERMITE:{label:'incendiary grenade',call:'FIRE IN THE HOLE!',mass:.9,range:16,fuse:[2,2.3],burn:40,
           danger:2.5,shieldedDanger:1,lethal:true},
 WP      :{label:'white phosphorus grenade',call:'WILLIE PETE!',mass:.9,range:25,fuse:[4,5],
           smoke:{r0:3,r1:8,grow:3,life:[40,60]},burst:10,fires:5,danger:18,shieldedDanger:4,lethal:true}
};
const ORDER=['FRAG','HE','FLASH','SMOKE','MOLOTOV','THERMITE','WP'];
const LETHAL=['FRAG','HE'];
const HANDLING     ={
 throwTime:1.1,            // seconds up and exposed to throw
 cooldown:4,               // seconds between one man's throws
 claim:6,                  // seconds a target point is somebody's, so a section does not all throw at it
 /* Closest a man will throw with nothing between him and it. The petrol bomb's was 6 m, inside the 7.7 m its pool
    reaches as it burns (fire.js: heat range × intensity + the fire's radius): in the 24-man siege, 4-9 bottles a battle
    burst within 6 m of a man on his feet, and 15-20 of the 24 were burned (difficulty notes §7.2). Living 1
    (S.kitFixModel.bottle): no closer than the reach of the pool at its height, and two metres more. */
 minOpen:{FRAG:11,HE:6,get MOLOTOV(){return bottleMin();},THERMITE:4,WP:14},
 minShielded:3,            // ...and with a wall or a traverse between him and it
 ceiling:2.7,              // metres, a room
 hallCeiling:6,            // metres, a hall or a factory floor
 hallArea:350,             // square metres of floor above which a building is a hall
 screenEvery:45,           // seconds between one section's smoke screens
 restitution:.3,roll:.35
};
S.grenadeKinds=KINDS;S.grenadeHandling=HANDLING;
/* How far a burning pool reaches at full intensity (fire.js: FIRE.heatRange × 1, plus its radius .9 + 2.6 × 1), and
   two metres; 6 m with the switch off, as it was. */
function bottleMin(){
 const K=S.kitFixModel;
 if(!(K&&K.on&&K.bottle))return 6;
 const F=S.fireModel&&S.fireModel.fire;
 return F?F.heatRange+.9+2.6+2:12;
}

/* ---- who carries what ----------------------------------------------------------------------

   What a man steps off with is his role's issue, and then what the job is: a section that is
   going to clear buildings carries stun and blast grenades, a trench raid carries bombs by the
   bag, and survivors carry what they could make. The same for both sides — an enemy that has no
   smoke is an enemy that cannot do half of what we can. */
const ISSUE     ={
 RIFLE:{FRAG:2},GRENADIER:{FRAG:2},SCOUT:{FRAG:1,SMOKE:1},MARKSMAN:{FRAG:1,SMOKE:1},SNIPER:{SMOKE:1},
 MG:{FRAG:1},AT:{FRAG:1},MEDIC:{SMOKE:2},ENGINEER:{FRAG:1,HE:1,THERMITE:2},SUPPLY:{FRAG:2,SMOKE:1},
 BREACHER:{FRAG:1,HE:2,FLASH:3},ANTIMAT:{SMOKE:1}
};
P.grenadeContext=function(){
 if(this._grenadeContext)return this._grenadeContext;
 const mode=this.mode||S.settings?.mode||'skirmish';
 const rooms=(this.buildings||[]).filter((b     )=>(b.rooms?b.rooms.length:1)>=3||b.complex).length;
 const cqc=mode==='house'||mode==='hq'||!!this.compactLayout||rooms>=2;
 return this._grenadeContext={mode,cqc,trench:mode==='trench',survival:mode==='survival'};
};
P.grenadeIssue=function(u     ){
 const ctx=this.grenadeContext();
 const role=u.weapon||u.role||'RIFLE';
 const load     ={};for(const k of ORDER)load[k]=0;
 Object.assign(load,ISSUE[role]||ISSUE[u.role]||{FRAG:1});
 if(ctx.survival&&u.team===0){
  /* What people who are left make and find: bottles and petrol, and whatever the last lot of
     soldiers left behind. */
  load.FRAG=Math.min(load.FRAG,1);load.HE=0;load.FLASH=0;load.SMOKE=Math.min(load.SMOKE,1);
  /* ...which does not run to an engineer's thermite or phosphorus: an ENGINEER survivor used to
     keep his two incendiary grenades and burn down the house he had to get through. */
  load.THERMITE=0;load.WP=0;
  load.MOLOTOV=role==='MEDIC'?1:2;
  return load;
 }
 if(ctx.trench){
  /* Bombers: a trench is taken a bay at a time with grenades, and the men who do it carry a bag. */
  if(role==='RIFLE'){load.FRAG=4;load.HE=1;}
  else load.FRAG=Math.max(load.FRAG,2);
  if(this.units.find((v     )=>v.squad===u.squad&&!v.vehicle)===u)load.SMOKE=Math.max(load.SMOKE,1);
  if(role==='ENGINEER')load.WP=1;
  return load;
 }
 if(ctx.cqc&&(role==='RIFLE'||role==='SCOUT')){
  /* A section that expects to fight through buildings: something for the room before the door. */
  load.FLASH+=1;load.HE+=1;
 }
 return load;
};
function recount(u     ){
 const L=u.grenadeLoad;if(!L)return;
 u.grenades=(L.FRAG||0)+(L.HE||0);
 u.smokeCharges=L.SMOKE||0;
}
P.initGrenades=function(u     ){
 if(!u||u.vehicle||u.zombie||u.grenadeLoad||u.squad==='HORDE')return;
 /* A man a scenario sends in without any (the duel): an empty pouch, issued as one. */
 if(u.noGrenades){u.grenadeLoad={};recount(u);return;}
 const load=this.grenadeIssue(u);
 /* A load a campaign issued short is short here: the quartermaster's fraction on each man. */
 const f=this.grenadeIssueFactor;
 if(f)for(const k of ORDER){
  const share=k==='SMOKE'||k==='WP'?f.smoke:f.hand;
  if(share!==undefined&&share<1&&load[k])load[k]=Math.floor(load[k]*share+((u.id*.618)%1));
 }
 u.grenadeLoad=load;
 recount(u);
};
/* The smoke a man had before 2.3 was a charge that appeared where he wanted it. It is a grenade
   now, and his count of them is his count of smoke grenades. */
P.grenadeCount=function(u     ,kind     ){return u.grenadeLoad?u.grenadeLoad[kind]||0:0;};

/* ---- ceilings -------------------------------------------------------------------------------- */

/* The building a point is inside, if any.
   Room: asked of a grid of 32 m squares laid over the buildings, not of every building on the map. Each square lists
   every building whose footprint reaches into it, in the list's own order, so the first of them that holds a point is
   the building the walk over the whole list found; what each one is (roofless, ruined, its courtyards) is read as it
   is asked. On a 2.6 km map with a town on it the walk went through 1,861 buildings for every question, and the drone
   crews choosing their sites ask 33,000 questions. The grid is laid again when the list is another list or another
   length (buildings do not move once raised). */
const BAT=S.buildingAtModel||(S.buildingAtModel={on:true,cell:32});
const footed=(b     )=>b.w>0&&b.d>0&&Number.isFinite(b.x)&&Number.isFinite(b.y);
function buildingGrid(sim     ,B     ){
 const G=sim._buildingGrid;
 if(G&&G.src===B&&G.n===B.length&&G.C===BAT.cell)return G;
 const C=BAT.cell;let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
 for(const b of B)if(footed(b)){x0=Math.min(x0,b.x-b.w/2);y0=Math.min(y0,b.y-b.d/2);x1=Math.max(x1,b.x+b.w/2);y1=Math.max(y1,b.y+b.d/2);}
 if(!(x1>=x0)){x0=y0=x1=y1=0;}
 const nx=Math.floor((x1-x0)/C)+1,ny=Math.floor((y1-y0)/C)+1,cells=new Array(nx*ny).fill(null);
 for(let n=0;n<B.length;n++){const b=B[n];if(!footed(b))continue;
  const i0=Math.floor((b.x-b.w/2-x0)/C),i1=Math.floor((b.x+b.w/2-x0)/C),j0=Math.floor((b.y-b.d/2-y0)/C),j1=Math.floor((b.y+b.d/2-y0)/C);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const c=j*nx+i;(cells[c]||(cells[c]=[])).push(n);}}
 return(sim._buildingGrid={src:B,n:B.length,C,x0,y0,nx,ny,cells});
}
P.buildingAt=function(x     ,y     ){
 const B=this.buildings;
 if(BAT.on===true&&B&&B.length){
  const G=buildingGrid(this,B),i=Math.floor((x-G.x0)/G.C),j=Math.floor((y-G.y0)/G.C);
  if(!(i>=0&&j>=0&&i<G.nx&&j<G.ny))return null;
  const L=G.cells[j*G.nx+i];if(L===null)return null;
  for(let k=0;k<L.length;k++){const b=B[L[k]];
   if(b.roofless||b.ruined)continue;
   if(Math.abs(x-b.x)<b.w/2-.2&&Math.abs(y-b.y)<b.d/2-.2){
    if(b.courtyards&&b.courtyards.some((c     )=>x>c.x0&&x<c.x1&&y>c.y0&&y<c.y1))return null;
    return b;
   }
  }
  return null;
 }
 for(const b of this.buildings||[]){
  if(b.roofless||b.ruined)continue;
  if(Math.abs(x-b.x)<b.w/2-.2&&Math.abs(y-b.y)<b.d/2-.2){
   if(b.courtyards&&b.courtyards.some((c     )=>x>c.x0&&x<c.x1&&y>c.y0&&y<c.y1))return null;
   return b;
  }
 }
 return null;
};
/* Height above the floor at which a thrown thing meets the ceiling here. Infinity outdoors. */
P.ceilingAt=function(x     ,y     ){
 const b=this.buildingAt(x,y);
 if(!b)return Infinity;
 return b.ceiling||(b.w*b.d>HANDLING.hallArea?HANDLING.hallCeiling:HANDLING.ceiling);
};
/* How enclosed a point is: the share of twelve horizontal lines from it that meet a wall within
   four and a half metres. A room is near 1, a street corner near .3, a field 0. */
P.confinement=function(x     ,y     ,z     ){
 const g=(this.heightAt?.(x,y)||0)+Math.max(.6,(z??0)-(this.heightAt?.(x,y)||0)+.6);
 let n=0;
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6;
  if(this.ray({x,y,z:g},{x:x+CinderDMath.cos(a)*4.5,y:y+CinderDMath.sin(a)*4.5,z:g}))n++;
 }
 return n/12;
};

/* ---- the throw -------------------------------------------------------------------------------- */

const ground=(sim     ,x     ,y     )=>sim.heightAt?.(x,y)||0;
/* An arc that gets there. Outdoors a lob first, because a lob drops behind cover; under a ceiling,
   the flattest throw that makes it, because nothing goes over the wall of a room. Every candidate
   is flown against the geometry before it is accepted. */
P.grenadeArc=function(from     ,to     ,kind     ){
 const K=KINDS[kind]||KINDS.FRAG,g=9.81;
 const d=Math.hypot(to.x-from.x,to.y-from.y);if(d<.8)return null;
 const posture=from.posture||'stand';
 const h0=ground(this,from.x,from.y)+(posture==='prone'?.5:posture==='crouch'?1.25:1.75);
 const h1=ground(this,to.x,to.y)+.2;
 /* (Iron 7.72) the speed his own throw gives it (handle.ts S.throwSpeed: one law for every throw, whose standard man throws
    0.4 kg at the 20 m/s and 0.54 kg at the 18.5 this file always had for everybody); a point with no body, those figures */
 const own=S.throwSpeed&&from&&typeof from.id==='number'&&this.units[from.id]===from;
 const vmax=(own?S.throwSpeed(this,from,K.mass):(K.mass>.8?15:K.mass>.5?18.5:20))*(posture==='prone'?.62:posture==='crouch'?.88:1);
 const capFrom=this.ceilingAt(from.x,from.y),capTo=this.ceilingAt(to.x,to.y);
 const indoor=capFrom<Infinity||capTo<Infinity;
 const angles=indoor?[.18,.32,.5,.08,.7]:[.72,1.02,.5,.32,.2];
 const ux=(to.x-from.x)/d,uy=(to.y-from.y)/d,dz=h1-h0;
 for(const angle of angles){
  const c=CinderDMath.cos(angle),s=CinderDMath.sin(angle);
  const denom=2*c*c*(d*CinderDMath.tan(angle)-dz);
  if(denom<=0)continue;
  const v=Math.sqrt(g*d*d/denom);
  if(!isFinite(v)||v>vmax)continue;
  const vx=ux*v*c,vy=uy*v*c,vz=v*s,T=d/(v*c);
  // Under a ceiling the top of the arc has to fit.
  const apex=h0+(vz>0?vz*vz/(2*g):0);
  if(indoor&&apex>ground(this,from.x,from.y)+Math.min(capFrom,capTo)-.15)continue;
  let prev={x:from.x,y:from.y,z:h0},ok=true;
  const steps=Math.max(8,Math.ceil(d/2));
  for(let i=1;i<=steps;i++){
   const t=T*i/steps;
   const p={x:from.x+vx*t,y:from.y+vy*t,z:h0+vz*t-.5*g*t*t};
   const hit=this.ray(prev,p);
   if(hit&&i<steps-1){ok=false;break;}
   // Over a building on the way: its roof is there even though it is not drawn.
   const cap=this.ceilingAt(p.x,p.y);
   if(cap<Infinity&&p.z>ground(this,p.x,p.y)+cap){ok=false;break;}
   prev=p;
  }
  if(ok)return{vx,vy,vz,z:h0,flight:T,angle};
 }
 return null;
};

/* (Iron 7.72) How far HE throws one and still puts it where he means: the kind's range for the standard man, times the
   square of his own throw's speed over the standard man's (a throw's reach goes as v squared over g). A strong man reaches
   a little further than the range, a weak one a little short of it, and a frame of the Foundry as far as its arms send it. */
P.throwReach=function(u     ,kind     ){
 const K=KINDS[kind]||KINDS.FRAG;
 if(!S.throwSpeed||!u)return K.range;
 const v=S.throwSpeed(this,u,K.mass),v0=S.throwSpeed(null,null,K.mass);
 return K.range*v*v/(v0*v0);
};
/* How far a man's throw strays, the spread of where it lands (m): wider the further, the less skilled, the harder he is
   under fire and the heavier the thing. One rule for a grenade and for anything else he throws (Take hold 7.43.2: a crate
   or a sandbag thrown by the player's own hand, handle.ts). */
S.throwSigma=function(sim     ,u     ,d     ,kg     ){
 const skill=sim.skill?sim.skill(u,'marksmanship')??.5:.5;
 return(.05*d+.35)*(1.25-skill*.5)*(1+u.suppression*.8)*(kg>.8?1.25:1);
};
/* Throw one. `kind` defaults to the best lethal grenade he has for the place. */
P.throwGrenade=function(u     ,at     ,kind     ){
 if(!u||!u.alive)return false;
 this.initGrenades(u);
 kind=kind||this.bestLethal(u,at);
 if(!kind||!(this.grenadeCount(u,kind)>0))return false;
 const K=KINDS[kind];
 const d=dist(u,at);
 if(d>this.throwReach(u,kind)*1.05)return false;
 /* Kit 6.7.3 asks the chain's refusals before his hands start (kit.js throwGrenade): the throw itself is the act's end */
 if(this._kitAsk)return true;
 /* Close Quarters 2 (devices.js, deviceModel.technique and .issue): how he throws it — posted round the frame from
    beside the opening, bowled along the floor, or the lob below — and the fuze of the device he actually carries,
    cooked or not. Null: the lob, as before. */
 const T=this.throwTechnique?this.throwTechnique(u,at,kind):null;
 const sigma=S.throwSigma(this,u,d,K.mass);
 const gauss=()=>{let s=0;for(let i=0;i<3;i++)s+=this.random()-.5;return s*1.15;};
 const aim=T?T.aim(gauss,sigma):{x:clamp(at.x+gauss()*sigma,2,this.map.w-2),y:clamp(at.y+gauss()*sigma,2,this.map.h-2)};
 const arc=T?T.arc(aim):this.grenadeArc(u,aim,kind)||this.grenadeArc(u,at,kind);
 if(!arc)return false;
 u.grenadeLoad[kind]--;recount(u);
 u.grenadeAt=this.time+HANDLING.cooldown;
 u.throwUntil=this.time+(T?T.exposed:HANDLING.throwTime);
 u.angle=CinderDMath.atan2(aim.y-u.y,aim.x-u.x);
 u.intent=K.call.replace('!','')+': '+K.label;
 const fuse=K.impact?null:T?this.time+T.fuse(this.random()):this.time+K.fuse[0]+this.random()*(K.fuse[1]-K.fuse[0]);
 const from=T&&T.from?T.from:u;
 (this.grenades??=[]).push({kind,x:from.x,y:from.y,z:arc.z,vx:arc.vx,vy:arc.vy,vz:arc.vz,fuseAt:fuse,
  owner:u.id,team:u.team,bounces:0,rest:false,warned:false,born:this.time,spin:this.random()*6.28});
 this.stats.grenades=(this.stats.grenades||0)+1;
 (this.stats.grenadesByKind??={})[kind]=(this.stats.grenadesByKind[kind]||0)+1;
 if(this.campaign&&u.team===0&&this.campaign.expenditure){
  const store=kind==='SMOKE'||kind==='WP'?'handSmoke':'handFrag';
  this.campaign.expenditure[store]=(this.campaign.expenditure[store]||0)+1;
 }
 if(this.shout&&this.sectionState)this.shout(this.sectionState(u.squad),u,K.call,'flash');
 this.recordPersonal?.(u,'Threw a '+K.label);
 this.claimGrenadeTarget(at);
 return true;
};

/* The lethal grenade that suits the place: blast in a room or with our own men near the other
   side of a wall, fragmentation in the open. */
P.bestLethal=function(u     ,at     ){
 const has=(k     )=>this.grenadeCount(u,k)>0;
 if(!has('FRAG')&&!has('HE'))return has('MOLOTOV')?'MOLOTOV':null;
 if(!has('HE'))return'FRAG';
 if(!has('FRAG'))return'HE';
 const conf=this.confinement(at.x,at.y);
 const ownNear=this.units.some((v     )=>v.alive&&v.team===u.team&&v!==u&&!v.zombie&&dist(v,at)<KINDS.FRAG.danger&&dist(v,at)>2);
 return conf>.55||ownNear?'HE':'FRAG';
};

P.claimGrenadeTarget=function(at     ){
 const m=this.grenadeClaims??=new Map();
 m.set(Math.round(at.x/3)+':'+Math.round(at.y/3),this.time+HANDLING.claim);
};
P.grenadeTargetClaimed=function(at     ){
 const m=this.grenadeClaims;if(!m)return false;
 const t=m.get(Math.round(at.x/3)+':'+Math.round(at.y/3));
 return t!==undefined&&t>this.time;
};

/* ---- safety: would this hurt our own ----------------------------------------------------------

   Judged the way a man judges it: who of ours is within the danger area of this kind of grenade,
   and whether there is a wall between him and where it will burst. A wall of timber is not a wall
   to a fragmentation grenade. */
P.grenadeSafe=function(u     ,at     ,kind     ){
 const K=KINDS[kind];
 if(!K||!K.danger)return true;
 const gz=ground(this,at.x,at.y)+.4;
 const self=[u];
 for(const v of this.units){
  if(!v.alive||v.team!==u.team||v.zombie||v.pw)continue;
  const d=dist(v,at);
  if(d>K.danger)continue;
  if(d<(K.shieldedDanger||0))return false;
  const hit=this.ray({x:at.x,y:at.y,z:gz},{x:v.x,y:v.y,z:ground(this,v.x,v.y)+(v.posture==='prone'?.3:.9)});
  const shield=hit&&hit.o&&!(kind==='FRAG'&&hit.o.material==='wood'&&d<8);
  if(shield)continue;
  if(self.includes(v)){
   /* The thrower himself. Unshielded, a grenade is only thrown far enough that he can get down
      before it goes. */
   if(d<(HANDLING.minOpen[kind]||4))return false;
   continue;
  }
  return false;
 }
 // A man we have taken prisoner is ours to protect.
 if(this.units.some((v     )=>v.pw&&v.custody===u.team&&dist(v,at)<(K.danger||5)*.6))return false;
 return true;
};

/* ---- in flight, and what each does when it goes -------------------------------------------- */

P.stepGrenades=function(dt     ){
 const list=this.grenades;if(!list||!list.length)return;
 const keep=[];
 for(const g of list){
  const K=KINDS[g.kind]||KINDS.FRAG;
  if(g.fuseAt!=null&&this.time>=g.fuseAt){this.detonateGrenade(g);continue;}
  if(!g.rest){
   const a={x:g.x,y:g.y,z:g.z},b={x:g.x+g.vx*dt,y:g.y+g.vy*dt,z:g.z+g.vz*dt-4.905*dt*dt};
   g.vz-=9.81*dt;
   let hit=this.ray(a,b,null,true);
   /* (Glass) a grenade into a pane breaks it and goes on through it, slowed: a pane holds a few joules, a thrown grenade
      brings some forty */
   if(hit&&hit.o&&hit.o.pane){hit.o.hp=0;if(this.structureFell)this.structureFell(hit.o);g.vx*=.8;g.vy*=.8;g.vz*=.8;hit=null;}
   /* The ceiling, which is not drawn and is there. */
   const cap=this.ceilingAt(b.x,b.y);
   if(!hit&&cap<Infinity&&b.z>ground(this,b.x,b.y)+cap){
    hit={t:1,axis:'z',ceiling:true};
   }
   const landing=!hit&&b.z<=ground(this,b.x,b.y)+.05;
   if(hit||landing){
    const t=hit?Math.max(0,hit.t-.02):1;
    g.x=a.x+(b.x-a.x)*t;g.y=a.y+(b.y-a.y)*t;g.z=Math.max(ground(this,g.x,g.y)+.05,a.z+(b.z-a.z)*t);
    /* A petrol bomb breaks where it first lands, most of the time. On a wall, a vehicle, a
       road or rubble it nearly always does; on soft ground, snow or mud it sometimes does not,
       and lies there. */
    if(K.impact&&!g.checked){
     g.checked=true;
     const hard=hit&&hit.o&&!hit.o.terrain||this.zones?.some((z     )=>z.type==='rubble'&&dist(z,g)<z.r)||
      (this.roads||[]).some((r     )=>r.points&&r.points.some(([x,y]     )=>Math.hypot(x-g.x,y-g.y)<(r.width||4)));
     if(this.random()<(hard?K.breaks.hard:K.breaks.soft)){this.detonateGrenade(g);continue;}
    }
    if(hit&&hit.ceiling){g.vz=-Math.abs(g.vz)*HANDLING.restitution;}
    else if(landing||hit.o&&hit.o.terrain||!hit.axis||hit.axis==='z'){
     g.vz=Math.abs(g.vz)*HANDLING.restitution*.5;g.vx*=HANDLING.roll;g.vy*=HANDLING.roll;
    }else{if(hit.nx!==undefined){const q=(1+HANDLING.restitution)*(g.vx*hit.nx+g.vy*hit.ny);g.vx-=q*hit.nx;g.vy-=q*hit.ny;}else g['v'+hit.axis]*=-HANDLING.restitution;g.vx*=.6;g.vy*=.6;}   // (Boxes that turn) off a turned face along its own normal
    g.bounces++;
    if(Math.hypot(g.vx,g.vy,g.vz)<.6||g.bounces>5){g.rest=true;g.z=ground(this,g.x,g.y)+.08;}
   }else{g.x=b.x;g.y=b.y;g.z=b.z;}
   g.x=clamp(g.x,1,this.map.w-1);g.y=clamp(g.y,1,this.map.h-1);
  }
  /* Close Quarters 2 (devices.js, deviceModel.landed): who sees it, hears it land or hears "GRENADE!", and what each
     does about it — a race between what he knows to do, for both sides. It answers true when it has dealt with this
     grenade, and the reflex below does not run. */
  if(this.landedGrenade&&this.landedGrenade(g,K,dt)){keep.push(g);continue;}
  /* Landing beside somebody who sees it. The call goes up, and whoever can gets away from it or
     gets flat — which is most of what saves anybody from one. A stun grenade is too quick for
     anybody to do anything about; that is the point of it. */
  if(!g.warned&&K.lethal&&!K.impact&&(g.rest||g.z<ground(this,g.x,g.y)+.5)){
   g.warned=true;
   const left=g.fuseAt-this.time;
   for(const u of this.units){
    if(!u.alive||u.zombie||dist(u,g)>7)continue;
    if(!this.sight(u,{x:g.x,y:g.y,posture:'prone',vehicle:false}))continue;
    if(!g.called&&this.shout&&this.sectionState){g.called=true;this.shout(this.sectionState(u.squad),u,'GRENADE! GET DOWN!','flash');}
    u.suppression=clamp(u.suppression+.5,0,1);u.path=[];
    u.reactionUntil=Math.max(u.reactionUntil||0,this.time+.4);
    /* Close, with time: out of the doorway or round the corner, if there is one in two strides. */
    const cover=left>1.6&&dist(u,g)<4?this.cornerFrom(u,g,3):null;
    if(cover){u.path=this.pathTo(u,cover);u.posture='crouch';u.intent='GRENADE! Out of the way';u.dodgeUntil=this.time+left;}
    else{u.posture='prone';u.intent='GRENADE! Down!';}
   }
  }
  keep.push(g);
 }
 this.grenades=keep;
};
/* The nearest spot within `reach` that has something solid between it and `from`. */
P.cornerFrom=function(u     ,from     ,reach     ){
 let best=null,bd=Infinity;
 for(let a=0;a<12;a++){
  const t=a*Math.PI/6;
  for(const r of [1.5,reach]){
   const p={x:Math.round(u.x+CinderDMath.cos(t)*r),y:Math.round(u.y+CinderDMath.sin(t)*r)};
   if(this.blocked(p.x,p.y,.3))continue;
   const hz=ground(this,p.x,p.y)+.6,fz=ground(this,from.x,from.y)+.3;
   if(!this.ray({x:from.x,y:from.y,z:fz},{x:p.x,y:p.y,z:hz}))continue;
   const d=dist(u,p);
   if(d<bd){bd=d;best=p;}
  }
 }
 return best;
};

P.detonateGrenade=function(g     ){
 const K=KINDS[g.kind]||KINDS.FRAG,z=ground(this,g.x,g.y)+.12;
 const p     ={x:g.x,y:g.y,z,owner:g.owner,team:g.team,grenade:true,grenadeKind:g.kind,kind:'grenade'};
 switch(g.kind){
  case'FRAG':case'HE':{
   /* The walls give a blast back. Enclosed, the same charge does a great deal more, and the
      blast grenade — no liner, all charge — most of all. */
   const conf=this.confinement(g.x,g.y,z);
   p.blastScale=K.blast*(1+K.confined*conf);
   /* The charge itself, for what its flash can light (fire.js, S.kitFixModel.charge): the walls give the blast back, not
      the heat. */
   p.charge=K.blast;
   if(K.fragments!=null)p.fragments=K.fragments;
   p.confined=conf;
   this.blast(p);
   break;
  }
  case'FLASH':this.stunGrenade(g);break;
  case'SMOKE':this.smokeGrenade(g,K.smoke);break;
  case'MOLOTOV':this.petrolBomb(g);break;
  case'THERMITE':this.thermiteGrenade(g);break;
  case'WP':this.phosphorus(g);break;
 }
};

/* A flash and a report. Nobody is hurt; everybody who could see it is blind for a few seconds,
   everybody near it is deaf, and in a room the effect is the room. */
const AV=S.stunAvertModel||(S.stunAvertModel={on:true,most:.88,stats:{averted:0}});
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('stunAvertModel'))L.push('stunAvertModel');}
P.stunGrenade=function(g     ){
 const R=KINDS.FLASH.stun,gz=ground(this,g.x,g.y)+.3;
 this.sound?.('blast',{x:g.x,y:g.y,blastScale:.22});
 this.stats.stuns=(this.stats.stuns||0)+1;
 const conf=this.confinement(g.x,g.y,gz);
 for(const u of this.units){
  if(!u.alive||u.pw)continue;
  const d=dist(u,g);if(d>R)continue;
  const seen=!this.ray({x:g.x,y:g.y,z:gz},this.eyeAt(u,{x:0,y:0,z:0}));   // to his eye (operations.js eyeAt)
  let sev=clamp(1-d/R,0,1)*(seen?1:.3)*(1+conf*.5);
  /* The Stronghold 7.0.3 (S.stunAvertModel): a man who knows it is coming — his own side's, called or seen thrown
     (devices.js deviceThrown) — turns his face from it and covers his ears, as drilled (the `bang` tenet, cqb-know.js):
     a team stacked on a wide opening into a corridor threw its stun grenade down the corridor and blinded itself three
     times running, and never went in. How well he does it is his practice of it; a novice who knows still half sees it. */
  if(AV.on===true&&g.team===u.team&&u._burstExpectedUntil>=this.time){
   const a=this.cqbAvail?clamp(this.cqbAvail(u,'bang'),0,1):.5;
   sev*=1-AV.most*a;AV.stats.averted++;
  }
  if(sev<.12){u.suppression=clamp(u.suppression+.2,0,1);continue;}
  u.deafUntil=Math.max(u.deafUntil||0,this.time+6+sev*20);
  u.suppression=clamp(Math.max(u.suppression,.35+sev*.6),0,1);
  if(seen&&sev>.25){
   u.stunUntil=Math.max(u.stunUntil||0,this.time+1.5+sev*4.5);
   u.dazzleUntil=Math.max(u.dazzleUntil||0,this.time+1.2+sev*4);
   u.seen=[];u.path=[];
   if(u.posture==='stand')u.posture='crouch';
   u.intent='Blinded by a stun grenade';
  }
 }
 (this.flashes??=[]).push({x:g.x,y:g.y,time:this.time});
 // It lights the room for an instant, like any burst.
 this.effects?.push({x:g.x,y:g.y,z:gz+.3,type:'blast',life:.12,max:.12,scale:.7,flash:true});
};

/* Smoke: a canister that starts small and fills out over several seconds, burns for a minute and
   more, and goes where the wind takes it. */
P.smokeGrenade=function(g     ,spec     ){
 /* One die for the burn, as always: the old cloud's life from it, and with the field on (smoke.ts) the canister's
    burn in its kind's range. */
 const draw=this.random(),life=spec.life[0]+draw*(spec.life[1]-spec.life[0]);
 const disc={x:g.x,y:g.y,cx:g.x,cy:g.y,r:spec.r0,r0:spec.r0,r1:spec.r1,grow:spec.grow,born:this.time,life,thrown:true,team:g.team};
 this.smokeAdd(g.kind==='WP'?'WP':'HC',g.x,g.y,{disc,draw,team:g.team});
 if(this.metrics)this.metrics.smokes=(this.metrics.smokes||0)+1;
};
P.growSmoke=function(dt     ){
 const wind=this.wind||{x:0,y:0,speed:0};
 for(const s of this.smokes||[]){
  if(!s.thrown)continue;
  const age=this.time-s.born;
  s.r=s.r0+(s.r1-s.r0)*clamp(age/s.grow,0,1)*(s.life<8?Math.max(.4,s.life/8):1);
  /* The canister lies where it landed and burns there; what the wind does is lay the cloud out
     downwind of it. The cloud used to be carried off bodily at a third of the wind's speed, so a
     screen thrown across a gun's line on a breezy day had crossed it and gone in two or three
     seconds — the canister was still burning, and the smoke was forty metres away. */
  if(s.cx!==undefined){
   const off=wind.speed>.05?Math.min(age*wind.speed*.35,s.r*.7):0;
   s.x=clamp(s.cx+(off?wind.x/wind.speed*off:0),2,this.map.w-2);
   s.y=clamp(s.cy+(off?wind.y/wind.speed*off:0),2,this.map.h-2);
  }else{
   s.x=clamp(s.x+wind.x*dt*.35,2,this.map.w-2);s.y=clamp(s.y+wind.y*dt*.35,2,this.map.h-2);
  }
 }
};

/* A litre of petrol on fire. */
P.petrolBomb=function(g     ){
 const K=KINDS.MOLOTOV;
 this.sound?.('blast',{x:g.x,y:g.y,blastScale:.12});
 this.stats.firebombs=(this.stats.firebombs||0)+1;
 const f=this.startFire?.(g.x,g.y,null,'a petrol bomb');
 if(f){f.pool=true;f.fuel=K.pool.fuel[0]+this.random()*(K.pool.fuel[1]-K.pool.fuel[0]);f.intensity=.75;}
 // Splashed.
 for(const u of this.units){
  if(!u.vitals||u.dead)continue;
  const d=dist(u,g);if(d>1.9)continue;
  this.addWound(u,d<.9?'chest':'legs',(1.9-d)*.18,'burns',0,g.owner);
  if(u.alive&&!u.incapacitated){const dx=u.x-g.x,dy=u.y-g.y,l=Math.hypot(dx,dy)||1;
   u.fireEscape={x:clamp(u.x+dx/l*7,2,this.map.w-2),y:clamp(u.y+dy/l*7,2,this.map.h-2),at:this.time,from:{x:g.x,y:g.y}};}
 }
 /* The rows of the infected beside the men (z-access.js), splashed as they were as units; the getting-out is a man's
    (fire.js), and a row goes where its own mind sends it. Gathered first: a burn can end a row. With no store, none. */
 if(this.Z){const hit       =[];this.forInfectedNear(g.x,g.y,1.9,(u     )=>{if(u.vitals&&!u.dead&&dist(u,g)<=1.9)hit.push(u);});
  for(const u of hit)if(!u.dead){const d=dist(u,g);this.addWound(u,d<.9?'chest':'legs',(1.9-d)*.18,'burns',0,g.owner);}}
 // What it broke against catches, if it will burn.
 const o=this.fireFuelAt?.(g.x,g.y);
 if(o&&dist(o,g)<2.4&&(o.material==='wood'||this.random()<.35))this.startFire?.(o.x,o.y,o,'a petrol bomb');
 for(const v of this.vehicles||[]){
  if(v.hp<=0||v.destroyed)continue;
  if(Math.abs(g.x-v.x)>(v.w||4)/2+1.2||Math.abs(g.y-v.y)>(v.d||2.4)/2+1.2)continue;
  const soft=v.wheeled||this.vehicleClass?.(v)?.wheeled;
  if(soft||this.random()<.3)this.startVehicleFire?.(v,'a petrol bomb on the engine deck');
 }
};

/* Thermite: two seconds, then forty of burning that goes through what it is against. */
P.thermiteGrenade=function(g     ){
 const K=KINDS.THERMITE;
 this.stats.thermite=(this.stats.thermite||0)+1;
 let vehicle=null,object=null,fitting=null;
 for(const v of this.vehicles||[]){
  if(v.hp<=0&&v.destroyed)continue;
  if(Math.abs(g.x-v.x)<(v.w||4)/2+1&&Math.abs(g.y-v.y)<(v.d||2.4)/2+1){vehicle=v;break;}
 }
 if(!vehicle){
  for(const o of this.objects){if(o.hp<=0)continue;
   if(Math.abs(g.x-o.x)<o.w/2+.8&&Math.abs(g.y-o.y)<o.d/2+.8){object=o;break;}}
  if(this.hq)for(const team of [0,1]){const cp=this.hq.cp?.[team];if(!cp||!this.fittingAt)continue;
   for(const k in cp.fittings||{}){const f=cp.fittings[k];if(f.destroyed||!f.built)continue;
    if(dist(this.fittingAt(cp,k),g)<1.6){fitting={cp,k,f,team};break;}}}
 }
 (this.thermites??=[]).push({x:g.x,y:g.y,until:this.time+K.burn,vehicle,object,fitting,owner:g.owner});
 if(vehicle)this.startVehicleFire?.(vehicle,'an incendiary grenade on the engine deck');
 if(object&&this.startFire)this.startFire(object.x,object.y,object,'an incendiary grenade');
 else if(!vehicle&&this.startFire){const f=this.startFire(g.x,g.y,null,'an incendiary grenade');if(f){f.pool=true;f.fuel=K.burn*.7;f.intensity=.9;}}
};
P.stepThermite=function(dt     ){
 const list=this.thermites;if(!list||!list.length)return;
 this.thermites=list.filter((t     )=>{
  if(this.time>t.until)return false;
  if(t.vehicle&&!t.vehicle.destroyed){
   t.vehicle.structure=clamp((t.vehicle.structure??1)-dt*.022,0,1);
   t.vehicle.fire=Math.max(t.vehicle.fire||0,.55);
   if(t.vehicle.structure<=.05&&this.destroyVehicle)this.destroyVehicle(t.vehicle,'burnt out by an incendiary grenade',t.owner);
  }
  if(t.object&&t.object.hp>0){t.object.hp-=dt*22;if(t.object.hp<=0){t.object.hp=0;this.structureFell?.(t.object);this.rebuildSpatial?.();}}
  if(t.fitting&&!t.fitting.f.destroyed){
   t.fitting.f.hp-=dt*9;
   if(t.fitting.f.hp<=0){t.fitting.f.hp=0;t.fitting.f.destroyed=true;t.fitting.f.built=false;
    this.log?.('COMMAND POST / BURNT',(t.fitting.team===0?'Our ':'Their ')+'command post equipment has been burnt out with thermite.');}
  }
  for(const u of this.units){
   if(!u.vitals||u.dead)continue;
   const d=dist(u,t);if(d>1.1)continue;
   /* Exposure, like a fire's heat: one burn that deepens (fire.js), not a new wound every frame. */
   if(this.addBurn)this.addBurn(u,'legs',dt*.5*(1.1-d),t.owner);
   else this.addWound(u,'legs',dt*.5*(1.1-d),'burns',0,t.owner);
  }
  /* The rows of the infected standing on it (z-access.js), burned the same way. With no store, none. */
  if(this.Z){const hit       =[];this.forInfectedNear(t.x,t.y,1.1,(u     )=>{if(u.vitals&&!u.dead&&dist(u,t)<=1.1)hit.push(u);});
   for(const u of hit){if(u.dead)continue;const d=dist(u,t);
    if(this.addBurn)this.addBurn(u,'legs',dt*.5*(1.1-d),t.owner);else this.addWound(u,'legs',dt*.5*(1.1-d),'burns',0,t.owner);}}
  return true;
 });
};

/* White phosphorus: a cloud, and burning particles over ten metres. */
P.phosphorus=function(g     ){
 const K=KINDS.WP,gz=ground(this,g.x,g.y)+.3;
 this.sound?.('blast',{x:g.x,y:g.y,blastScale:.2});
 this.smokeGrenade(g,K.smoke);
 for(const u of this.units){
  if(!u.vitals||u.dead||u.pw)continue;
  const d=dist(u,g);if(d>K.burst)continue;
  const open=!this.ray({x:g.x,y:g.y,z:gz},{x:u.x,y:u.y,z:ground(this,u.x,u.y)+.8});
  if(!open)continue;
  const sev=Math.pow(1-d/K.burst,2)*.6;
  if(sev>.03)this.addWound(u,this.random()<.5?'arms':'chest',sev,'burns',0,g.owner);
  if(u.alive)u.suppression=clamp(u.suppression+.4+sev,0,1);
 }
 /* The rows of the infected in the open of it (z-access.js), burned as they were as units; nothing of theirs reads
    suppression, so it is not given. Gathered first: a burn can end a row. With no store, none. */
 if(this.Z){const hit       =[];this.forInfectedNear(g.x,g.y,K.burst,(u     )=>{if(u.vitals&&!u.dead&&dist(u,g)<=K.burst)hit.push(u);});
  for(const u of hit){if(u.dead)continue;const d=dist(u,g);
   if(this.ray({x:g.x,y:g.y,z:gz},{x:u.x,y:u.y,z:ground(this,u.x,u.y)+.8}))continue;
   const sev=Math.pow(1-d/K.burst,2)*.6;
   if(sev>.03)this.addWound(u,this.random()<.5?'arms':'chest',sev,'burns',0,g.owner);}}
 if(this.startFire)for(let i=0;i<K.fires;i++){
  const a=this.random()*Math.PI*2,r=2+this.random()*7;
  const f=this.startFire(clamp(g.x+CinderDMath.cos(a)*r,2,this.map.w-2),clamp(g.y+CinderDMath.sin(a)*r,2,this.map.h-2),null,'white phosphorus');
  if(f){f.fuel=10+this.random()*10;f.pool=true;}
 }
};

/* Blinded men do not shoot straight; they do not shoot at all. */
P.shoot=function(u     ,target     ){
 if(u&&u.dazzleUntil&&this.time<u.dazzleUntil)return;
 return baseShoot.call(this,u,target);
};

/* ---- judgement: when, and which ----------------------------------------------------------------

   One question asked by the soldier arbiter every time it runs: is there anything worth
   throwing at, from here, now, that I can throw without hurting our own? The candidates are the
   things he or his section knows about, not the things that are there. */
P.considerGrenade=function(u     ){
 if(!u||!u.alive||u.zombie||u.vehicle||u.mounted)return false;
 this.initGrenades(u);
 if(!u.grenadeLoad||this.time<(u.grenadeAt||0))return false;
 if(u.suppression>.8||u.path.length&&u.pace==='sprint')return false;
 if(u.dazzleUntil&&this.time<u.dazzleUntil)return false;
 /* Hold fire means hold fire: a grenade is fire. */
 if(u.roe==='hold'||u.slot&&u.slot.fire&&u.slot.fire.mode==='hold')return false;
 const load=u.grenadeLoad;
 const lethal=(load.FRAG||0)+(load.HE||0)+(load.MOLOTOV||0)+(load.WP||0)+(load.THERMITE||0);
 if(lethal<=0)return false;
 const plan=this.planGrenade(u);
 if(!plan)return false;
 const ok=this.throwGrenade(u,plan.at,plan.kind);
 if(ok&&plan.why)u.intent=plan.why;
 /* Thrown from the open at a man close enough to hurt him too: get down until it has gone. */
 if(ok&&KINDS[plan.kind].lethal&&dist(u,plan.at)<16&&!this.ray({x:plan.at.x,y:plan.at.y,z:ground(this,plan.at.x,plan.at.y)+.4},{x:u.x,y:u.y,z:ground(this,u.x,u.y)+.9}))
  u.proneAfterThrow=this.time+HANDLING.throwTime+(u.hands&&u.hands.act==='grenade'?u.hands.T1-this.time:0);
 return ok;
};
P.planGrenade=function(u     ){
 const cands=[];
 const fresh=(r     ,age     )=>r&&this.time-r.time<age;
 if(fresh(u.memory,8))cands.push(u.memory);
 const plan=this.plans?.[u.squad];
 if(plan&&fresh(plan.contact,8))cands.push(plan.contact);
 /* Close in, the section's picture: a man heard in the next room is a target for a grenade
    even though nobody can see him, because at that range a grenade does not need to be aimed at
    a man, only at a room. */
 if(this.sectionPicture&&u.squad){
  for(const r of this.sectionPicture(u.squad))if(this.time-r.time<12&&dist(u,r)<18)cands.push(r);
 }
 const zombieHorde=(this.mode==='survival');
 let best=null,score=-Infinity;
 const seenIds=new Set(u.seen||[]);
 for(const c of cands){
  const d=dist(u,c);
  if(d<HANDLING.minShielded||d>32)continue;
  const e=c.id!=null?this.entity(c.id):null;
  /* A man he watched put his hands up, or go down, is not a target; a vehicle is not a grenade
     target except for a petrol bomb or thermite. */
  if(e&&(e.pw||e.incapacitated||e.dead||!e.alive&&!e.vehicle))continue;
  if(e&&e.vehicle&&!(this.grenadeCount(u,'MOLOTOV')>0||this.grenadeCount(u,'THERMITE')>0))continue;
  if(this.grenadeTargetClaimed(c))continue;
  const visible=e&&seenIds.has(e.id);
  const covered=!visible||this.protectedAt?.(c,u);
  const inside=!!this.buildingAt(c.x,c.y);
  const conf=inside?this.confinement(c.x,c.y):0;
  // How many of them are there, together.
  let group=0;
  /* Speed 7.3 (S.speedMinds): a man more than 3.5 m off the mark along either axis is not within 3.5 m of it, so he is
     passed over first; the same men are counted. */
  if(SM.on===true){const cx=c.x,cy=c.y;for(const v of this.units){const dx=v.x-cx;if(dx>=3.5||dx<=-3.5)continue;const dy=v.y-cy;if(dy>=3.5||dy<=-3.5)continue;if(v.alive&&v.team!==u.team&&!v.pw&&dist(v,c)<3.5&&(seenIds.has(v.id)||v===e))group++;}}
  else for(const v of this.units)if(v.alive&&v.team!==u.team&&!v.pw&&dist(v,c)<3.5&&(seenIds.has(v.id)||v===e))group++;
  /* Stage 2: the infected are rows of the store, not units; a crowd of them at the mark is counted as the units were. */
  if(this.Z)this.forInfectedNear(c.x,c.y,3.5,(v     )=>{if(v.alive&&v.team!==u.team&&dist(v,c)<3.5&&(seenIds.has(v.id)||e&&v.id===e.id))group++;});
  if(zombieHorde&&u.team===0){group=0;if(this.Z)this.forInfectedNear(c.x,c.y,4,(v     )=>{if(v.alive&&v.zombie&&dist(v,c)<4)group++;});else for(const v of this.infectedAll())if(v.alive&&v.zombie&&dist(v,c)<4)group++;}
  /* Living 1 (S.zFireModel): against the infected a grenade is worth its noise only into a crowd, and only with time
     running out (fire-modes.js zFirePlan): one of them round a corner or in a room is not a man in cover, and does not
     shoot back; the rifle, waited for, is quieter and enough. */
  if(e&&e.zombie&&S.zFireModel&&S.zFireModel.on&&this.zFirePlan){if(group<3)continue;if(this.zFirePlan(u,e).why==='inHand'){S.zFireModel.stats.grenadesHeld++;continue;}}
  /* The rifle is better at a man it can see in the open. The grenade is for the man it cannot,
     for a room, and for a crowd. */
  if(!covered&&!inside&&group<3)continue;
  for(const kind of this.grenadeOptions(u,c,{inside,conf,group,vehicle:e&&e.vehicle?e:null})){
   const K=KINDS[kind];
   if(d>this.throwReach(u,kind))continue;
   const shield=!!this.ray({x:c.x,y:c.y,z:ground(this,c.x,c.y)+.4},{x:u.x,y:u.y,z:ground(this,u.x,u.y)+.9});
   if(!shield&&d<(HANDLING.minOpen[kind]||4))continue;
   if(!this.grenadeSafe(u,c,kind))continue;
   const s=(covered?4:0)+(inside?3+conf*3:0)+group*2.5-d*.12-(c.source==='sound'?2:0)+(this.kindPreference(kind,{inside,conf,group,zombieHorde,vehicle:e&&e.vehicle}));
   if(s>score){score=s;best={kind,at:{x:c.x,y:c.y},why:K.call.replace('!','')+(inside?': into the room':covered?': at a man in cover':': into the group')};}
   break;
  }
 }
 return best;
};
/* Which of what he carries suits the target, best first. */
P.grenadeOptions=function(u     ,c     ,t     ){
 const has=(k     )=>this.grenadeCount(u,k)>0;
 const out=[];
 if(t.vehicle){if(has('THERMITE')&&dist(u,c)<10)out.push('THERMITE');if(has('MOLOTOV'))out.push('MOLOTOV');return out;}
 if(t.inside&&t.conf>.5){if(has('HE'))out.push('HE');if(has('FRAG'))out.push('FRAG');if(has('MOLOTOV'))out.push('MOLOTOV');}
 else if(t.group>=3){if(has('MOLOTOV'))out.push('MOLOTOV');if(has('FRAG'))out.push('FRAG');if(has('HE'))out.push('HE');if(has('WP'))out.push('WP');}
 else{if(has('FRAG'))out.push('FRAG');if(has('HE'))out.push('HE');if(has('MOLOTOV'))out.push('MOLOTOV');}
 /* Thermite is for equipment: an engine deck, a gun, a radio. It used to be the first choice
    against men in any room with timber in it, which is not what anybody carries it for — and a
    section that burns the building in front of it has put a fire across its own way forward. */
 return out.filter(k=>!this.incendiary(k)||!this.fireOnOwnWay(u,c));
};
/* The kinds that leave a fire behind them. */
P.incendiary=function(kind     ){return kind==='MOLOTOV'||kind==='THERMITE'||kind==='WP';};
/* Would a fire here be across our own way? Where this man is going, the line to it, and where his
   section's task is taking it. A fire lasts longer than the fight it was thrown in. */
P.fireOnOwnWay=function(u     ,at     ){
 const near=(p     ,r     )=>p&&dist(p,at)<r;
 const seg=(a     ,b     ,r     )=>{if(!a||!b)return false;const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy||1,
  t=clamp(((at.x-a.x)*dx+(at.y-a.y)*dy)/l,0,1);return Math.hypot(a.x+dx*t-at.x,a.y+dy*t-at.y)<r;};
 const goal=u.slot||u.goal||null;
 if(near(goal,10)||seg(u,goal,7))return true;
 const t=this.sectionAI?.[u.squad]?.task;
 const onTask=t&&t.at&&['MOVE','ATTACK','CLEAR'].includes(t.type);
 if(onTask&&(near(t.at,14)||seg(u,t.at,7)))return true;
 /* ...and not the building he is in, or one his way runs through: partitions and furniture carry a
    fire from room to room faster than a man gets through them. A survivor crossing the house put
    petrol bombs into its side rooms and had the whole of it alight round him inside a minute. */
 /* A fire against the outside of a wall is in the building a minute later: the margin is the
    reach of its spread, not the thickness of the wall. */
 const pad=5;
 for(const b of this.buildings||[]){
  if(b.roofless||b.ruined)continue;
  if(Math.abs(at.x-b.x)>b.w/2+pad||Math.abs(at.y-b.y)>b.d/2+pad)continue;
  const inB=(p     )=>p&&Math.abs(p.x-b.x)<b.w/2&&Math.abs(p.y-b.y)<b.d/2;
  const through=(a     ,c     )=>{if(!a||!c)return false;for(let i=0;i<=12;i++){const k=i/12;if(inB({x:a.x+(c.x-a.x)*k,y:a.y+(c.y-a.y)*k}))return true;}return false;};
  /* Standing in it counts, with or without somewhere to go: a man holding a room with no orders to
     move had the room next door open to him. */
  if(inB(u)||through(u,goal)||onTask&&through(u,t.at))return true;
 }
 return false;
};
P.kindPreference=function(kind     ,t     ){
 if(kind==='HE')return t.inside?2:-1;
 if(kind==='MOLOTOV')return t.zombieHorde?3:t.inside?1:0;
 if(kind==='WP')return -2;
 if(kind==='THERMITE')return t.vehicle?2:-.5;
 return 0;
};

/* ---- smoke, as a decision ------------------------------------------------------------------------

   Smoke is thrown for a move: between the men who are about to cross open ground and whoever can
   see that ground, upwind of the line so the cloud drifts across it. A section that is bounding
   under the eyes of a known enemy, a man about to drag a casualty out of the open, a section
   breaking contact. */
P.screenPoint=function(from     ,threat     ,to     ){
 const mx=(from.x+(to||from).x)/2,my=(from.y+(to||from).y)/2;
 const dx=threat.x-mx,dy=threat.y-my,l=Math.hypot(dx,dy)||1;
 const along=Math.min(l*.4,18);
 const wind=this.wind||{x:0,y:0,speed:0};
 // Put it upwind of the line of sight so the wind carries it across.
 const w=wind.speed>.5?{x:-wind.x/wind.speed*2.5,y:-wind.y/wind.speed*2.5}:{x:0,y:0};
 return this.clampMap?this.clampMap({x:mx+dx/l*along+w.x,y:my+dy/l*along+w.y},3):{x:mx+dx/l*along,y:my+dy/l*along};
};
P.smokeAlready=function(a     ,b     ){
 for(const s of this.smokes||[]){
  const dx=b.x-a.x,dy=b.y-a.y,t=clamp(((s.x-a.x)*dx+(s.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);
  if(Math.hypot(a.x+dx*t-s.x,a.y+dy*t-s.y)<s.r*.9)return true;
 }
 return false;
};
/* One of the section throws smoke to screen a move. Returns true if he did. */
P.sectionSmoke=function(key     ,men     ,from     ,threat     ,to     ,why     ){
 const sec=this.sectionState?.(key);
 if(!sec||this.time<(sec.smokeAt||0)||!threat)return false;
 /* The section's key (and its men) go with both questions: with the smoke field on (smoke.ts) its leader's knowledge decides them. */
 if(this.smokeAlready(from,threat,key))return false;
 const at=this.screenPoint(from,threat,to,key,men);
 const node=this.commandNet?.squads?.[key];
 const order=[...men].sort((a,b)=>(a.id===node?.leader?-1:0)-(b.id===node?.leader?-1:0));
 for(const u of order){
  this.initGrenades(u);
  if(!(this.grenadeCount(u,'SMOKE')>0)||u.suppression>.85||dist(u,at)>KINDS.SMOKE.range)continue;
  if(this.throwGrenade(u,at,'SMOKE')){
   sec.smokeAt=this.time+HANDLING.screenEvery;
   u.intent='Smoke: '+(why||'screening the move');
   this.log?.(key+' / SMOKE',(this.squadCallsign?this.squadCallsign(key):key)+' is putting smoke down: '+(why||'screening the move')+'.');
   return true;
  }
 }
 return false;
};
/* The old instant smoke of a section breaking contact goes through the grenade now. */
P.popSmoke=function(u     ,at     ){this.initGrenades(u);return this.grenadeCount(u,'SMOKE')>0&&this.throwGrenade(u,at,'SMOKE');};

/* Bounding in the open under the eyes of a known enemy: the covering team screens the move. */
if(baseBound)P.boundSlots=function(sec     ,teams     ,to     ,threat     ,opts     ){
 const before=sec.bound&&sec.bound.since;
 const r=baseBound.call(this,sec,teams,to,threat,opts);
 const b=sec.bound;
 if(b&&b.since!==before&&threat&&this.time-(threat.time??this.time)<20&&sec.key&&b.legs>0){
  const mover=b.moving==='A'?teams.A:teams.B,watch=b.moving==='A'?teams.B:teams.A;
  /* What needs screening is the crossing, not where it ends: a bound to good cover across forty
     metres of open ground is forty metres in the open. */
  if(mover.length&&dist(b.dest,threat)<260){
   const from={x:mover.reduce((s     ,u     )=>s+u.x,0)/mover.length,y:mover.reduce((s     ,u     )=>s+u.y,0)/mover.length};
   const open=this.routeExposure?this.routeExposure(from,b.dest,threat):mover.filter((u     )=>u.boundTo&&!u.boundTo.covered).length/mover.length;
   if(open>.5&&dist(from,b.dest)>10)
    this.sectionSmoke(sec.key,watch.length?watch:mover,{x:(from.x+b.dest.x)/2,y:(from.y+b.dest.y)/2},threat,b.dest,'screening the bound');
  }
 }
 return r;
};
/* A man about to drag a casualty out of the open screens it first, if he has smoke. */
if(baseBegin)P.beginDrag=function(u     ,patient     ){
 const threat=u.memory||patient.memory;
 if(threat&&this.time-threat.time<10&&this.underObservation?.(u,patient)&&this.grenadeCount(u,'SMOKE')>0&&!this.smokeAlready(patient,threat)){
  this.throwGrenade(u,this.screenPoint(patient,threat,patient),'SMOKE');
  /* Kit 6.7.3: the smoke still in his hands (kit.js) is thrown before he takes hold, and the carry is decided again as
     it leaves his hand. Taking hold at once, the pair's sling cut the act short, and a dragger faced his route (as a
     man with his hands full does) so the throw at its end found him facing away. */
  if(this.grenadeInHand&&this.grenadeInHand(u)){u.path=[];u.careAt=Math.min(u.careAt||0,u.hands.T1);return false;}
 }
 return baseBegin.call(this,u,patient);
};

/* ---- setup and the clock ------------------------------------------------------------------------ */

P.setup=function(){
 baseSetup.call(this);
 this._grenadeContext=null;
 this.grenades=[];this.thermites=[];this.flashes=[];this.grenadeClaims=new Map();
 const loads=S.settings?.loads;
 this.grenadeIssueFactor=this.campaign&&loads?{hand:loads.handGrenade,smoke:loads.smoke}:null;
 for(const u of this.units){u.grenadeLoad=null;u.grenades=undefined;}
 this._issued=false;
};
/* Issued when the battle starts rather than during setup: the modes that load after this file
   build their ground after it has run, and what a section carries depends on the ground. */
P.issueGrenades=function(){
 this._issued=true;this._grenadeContext=null;
 for(const u of this.units){if(u.vehicle||u.zombie)continue;u.grenadeLoad=null;u.grenades=undefined;this.initGrenades(u);}
};
P.step=function(dt     ){
 if(this.result)return;
 if(!this._issued)this.issueGrenades();
 baseStep.call(this,dt);
 this.stepThermite(dt);
 this.growSmoke(dt);
 for(const u of this.units)if(u.proneAfterThrow&&this.time>u.proneAfterThrow){u.proneAfterThrow=0;if(u.alive&&!u.path.length)u.posture='prone';}
 if(this.flashes&&this.flashes.length)this.flashes=this.flashes.filter((f     )=>this.time-f.time<1);
};
})();
