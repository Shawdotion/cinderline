/* GENERATED from src/ai-vehicles.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Combined Arms 3.0 — vehicles fought as part of the company, by crews that fight them well.

   What it replaced (Command 2.2): every nine seconds a vehicle was sent to a point thirty-five metres
   behind the leading quarter of its infantry. The infantry never stop moving, so neither did the
   vehicles; at the start the point was behind the start line, so it was off the map and clamped to its
   edge; and six vehicles given points by the same rule met in the same corner and spent the battle
   going round each other. Over twelve armoured battles the tanks and gun trucks spent two-fifths of
   the time within ten metres of the map's edge, moved for a third of it, and nothing any vehicle saw
   reached the company, because vehicles were not on the net.

   Now a vehicle takes its job from the orders the company has actually issued — the same orders the
   sections get, heard on the same net — and from how the sections are getting on with them:

     OVERWATCH  a fire position with a view of what the company is attacking, near the base of fire and
                off the assault's line; in an advance to contact, bounding from one position to the next
                behind the lead section, one vehicle moving while the other watches.
     CLOSE      with the assault: once the assaulting section is going in and nobody has reported a
                launcher on the objective, a tank or carrier follows it in, behind its leading man, and
                shoots into the objective from close.
     BATTLE     in defence: a fire position behind the section it supports, hull-down where the ground
                gives one, and a hide behind that out of sight, where it waits until there is something
                in its arc to shoot.
     COVER      in a withdrawal: a position the infantry pull back through, held until they are past it.
     SCREEN     reconnaissance: a post out on a flank at long range, hull-down, reporting what it sees and
                holding its fire unless it has to defend itself or its own infantry.
     RESERVE    nothing for it to do: a hide out of sight near the rear of the company, and still.
     STANDBY    transport with nobody to carry: parked out of sight near the start line until a section
                wants a lift (embark.js).

   A position is chosen from the ground, not from a formula: of the places a hull can stand near where
   the job puts it — and behind every low wall, bank and hedge near there, which is where a crew looks
   first — the one from which the gun can see what it is there to cover, with the hull hidden and only
   the turret showing if the ground allows, at a range outside a launcher's reach if one has been
   reported, not in front of its own infantry in close country, not across their line of fire, not on
   the map's edge and not where another hull is. And once chosen it is KEPT. A crew moves when its job
   changes, when the place stops being good — a launcher reported covering it, nothing to be seen from
   it for a long time — when it has fired from one place long enough for the enemy to have marked it and
   something that can kill it is about, or, in an advance, when the lead has got too far ahead to cover.

   Underneath the job, the crew's own conduct: smoke and move when a rocket is in the air; out of the
   sight of a launcher that has the range, or of a gun it cannot beat; its front plate towards the enemy
   when it is standing; its turret over its arc and onto whatever the infantry report; and everything it
   sees said on the company net. None of it reads the enemy: a vehicle knows what its side has reported
   and what its own crew can see. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const orders=P.vehicleOrders,step=P.step,shoot=P.shoot;

const CONDUCT     ={
 atStandoff:105,atCheck:2.5,escortRange:30,aloneRisk:55,closeCountry:3,
 launchWatch:240,smokeEvery:22,smokeRadius:5.5,smokeLife:16,
 avoidFor:60,              // seconds a crew remembers a launcher it had to back away from
 debusAt:26,
 think:3,                  // seconds between a crew's looks at its job
 edge:10,                  // metres from the map's edge inside which it does not take up a position
 reportEvery:3,            // seconds between a crew's contact reports on the company net
 watchEvery:2,             // seconds between the commander's looks for where the turret should be
 keep:30,                  // seconds a chosen position is kept, short of danger or a new job
 blindFor:40,              // seconds in a fire position with nothing in sight before it looks for a better one
 scootAfter:30,            // seconds firing from one place, with something known that can kill it, before moving
 bound:55,                 // metres the lead may get past an overwatching vehicle before it bounds up
 closeRange:[35,95],       // metres from the objective a vehicle following an assault fires from
 /* Metres from what it is covering, at the nearest. (Wheels and tracks 7.344) The far limit was 330 m, which only kept it on
    a small field; it is now the crew's own reach (vehicleRanges, vehicleReach). */
 range:{tank:55,carrier:65,guntruck:110,recce:110,utility:110},
 /* Metres ahead of the leading fifth of its own infantry it may stand: a tank level with them in the open,
    everything thinner-skinned behind them. In close country everything is behind them. */
 front:{tank:8,carrier:-10,guntruck:-25,recce:-15,utility:-30},
 launcherRange:105,        // ...and no nearer than this to an objective a launcher has been reported on
 hide:[8,14],              // metres behind a fire position a hide is looked for: close enough to reverse into
 screenOff:.9,             // radians off the axis a reconnaissance vehicle's post is put
 coverFor:90,              // seconds a vehicle covering a withdrawal waits for the infantry to pass
 holdFireNear:120          // metres inside which a vehicle holding its fire will still fire on a launcher or a gun
};
S.aiConduct=CONDUCT;

const wrapA=(a     )=>CinderDMath.atan2(CinderDMath.sin(a),CinderDMath.cos(a));
/* How far what a vehicle is covering may move before it looks for a new position: the company turning its
   attack from an objective onto the enemy covering it is a new aim; the aim creeping as reports come in
   is the turret's business, not the tracks'. */
const AIM_MOVED=45;
const ground=(sim     )=>sim.heightAt?(x     ,y     )=>sim.heightAt(x,y):()=>0;
/* (The eye in a hull 7.347) Whether anything but v is in the way of the line from a to b: ray's answer, asked of losBlocked
   (operations.js S.losAskModel), which gives it without listing every structure along the line. */
const ASK=S.losAskModel||{on:false};
const inWay=(sim     ,a     ,b     ,v     )=>ASK.on===true?sim.losBlocked(a,b,v):!!sim.ray(a,b,v);

/* (the tracks 7.28) A crew's sense with its hull: the dodge below, and what the tracks file keeps of the rest. */
const SENSE=S.tankSenseModel={on:true,dodgeAhead:16,dodgeAstern:12,fan:.5};
/* (Nobody at the wheel 7.390) a vehicle that cannot move makes no plan with nobody able aboard, and searches no way
   home with a crew (planVehicle) */
const STILL=S.stillVehicleModel||(S.stillVehicleModel={on:true});
/* A rocket in the air: the hull is driven off the rocket's line along its own, ahead or reversing, a little to either
   side, whichever takes it furthest from the line the rocket is flying (and, with its front to the man who fired, back
   rather than on towards him: the front plate stays to him and the smoke goes up between). The choice is kept for that
   rocket. Before, a crew was sent sixteen metres off at forty degrees either side of straight away from the rocket,
   which was most often behind it: it braked, turned on the spot through some 140 degrees while the rocket flew, drew a
   new side every two seconds, and was sent back to its fire position four seconds later and turned back (sk360/2: a
   Kestrel turned to and fro 22 times in four minutes, twice in its first 45 s for one rocket each). A tracked hull that
   is moving and turning less than its driver's pivot (vehicle-drive.js DRIVE.pivot, 60 degrees) keeps moving. */
function dodgeAlong(sim     ,v     ,rocket     ){
 if(v._dodge&&v._dodge.r===rocket&&sim.time<v._dodge.until)return true;
 const hide=v.hideAt&&dist(v,v.hideAt)<18?v.hideAt:null;
 const sp=Math.hypot(rocket.vx||0,rocket.vy||0)||1,ux=(rocket.vx||0)/sp,uy=(rocket.vy||0)/sp;
 const off=(p     )=>Math.abs((p.x-rocket.x)*uy-(p.y-rocket.y)*ux);
 const a=v.angle||0,from=CinderDMath.atan2(rocket.y-v.y,rocket.x-v.x),facing=Math.abs(wrapA(from-a))<Math.PI/2;
 const r=v.navRadius||1.6,here=off(v);
 let best=null;
 if(hide)best={p:hide,k:-1,score:1e9};
 else for(const k of [1,-1])for(const turn of [0,SENSE.fan,-SENSE.fan]){
  const len=k>0?SENSE.dodgeAhead:SENSE.dodgeAstern,h=a+(k>0?0:Math.PI)+turn;
  const p={x:clamp(v.x+CinderDMath.cos(h)*len,6,sim.map.w-6),y:clamp(v.y+CinderDMath.sin(h)*len,6,sim.map.h-6)};
  if(sim.blocked(Math.round(p.x),Math.round(p.y),r,true)||(sim.hullAt&&sim.hullAt(v,p)))continue;
  const score=off(p)-here+(facing&&k<0?4:0)-(k>0&&facing?4:0)-Math.abs(turn)*2;
  if(!best||score>best.score)best={p,k,score};
 }
 if(!best)return false;
 const route=sim.pathTo(v,best.p,true);
 if(!route.length)return false;
 v.path=route;
 const spd=(sim.vehicleClass(v).speed||2)*.42;
 if(best.k<0)v.reverseUntil=sim.time+clamp(dist(v,best.p)/spd,2,20)+1;
 v._dodge={r:rocket,until:sim.time+8};
 v.dodgeAt=sim.time+2;v.nextPlan=sim.time+4;v.upUntil=0;
 v.intent=best.k<0?'Rocket in the air: smoke out, reversing off its line':'Rocket in the air: smoke out, driving off its line';
 return true;
}

/* ---- threats -------------------------------------------------------------------------------------- */

P.vehicleThreats=function(v     ){
 const out=[];
 const seen=new Set(v.seen||[]);
 const picture=this.picture?this.picture(v.team):[];
 for(const r of picture){
  if(this.time-r.time>25||r.id==null)continue;
  if(r.kind==='AT')out.push({kind:'at',u:r,d:dist(v,r),danger:1});
  else if(r.vehicle)out.push({kind:'vehicle',u:r,d:dist(v,r),danger:.8});
  else if(dist(v,r)<CONDUCT.aloneRisk)out.push({kind:'infantry',u:r,d:dist(v,r),danger:.25});
 }
 /* What the crew can see themselves, now. */
 for(const id of seen){
  const e=this.entity(id);if(!e||!e.alive)continue;
  if(out.some(t=>t.u.id===id))continue;
  const d=dist(v,e);
  if(e.vehicle)out.push({kind:'vehicle',u:e,d,danger:this.canDefeat?.(e,v)?1:.3});
  else if(e.weapon==='AT')out.push({kind:'at',u:e,d,danger:1});
  else if(d<CONDUCT.aloneRisk)out.push({kind:'infantry',u:e,d,danger:.25});
 }
 return out.sort((a,b)=>b.danger-a.danger||a.d-b.d);
};
/* A rocket from a launcher: slow enough to be seen leaving the tube and to do something about.
   Everything else that bursts is `kind:'rocket'` to the integrator too — a tank's HE shell, a
   40 mm grenade — and a crew reacting to those was reacting to a shell at 1,100 m/s: in the first
   campaign operation both sides' carriers spent minutes at a time reversing and smoking against
   the other side's main gun. */
P.launcherRound=function(p     ){
 if(p.kind!=='rocket')return false;
 const o=typeof p.owner==='number'?this.unitById(p.owner):null;
 return !!(o&&!o.vehicle&&o.weapon==='AT');
};
P.incomingRocket=function(v     ){
 for(const p of this.projectiles||[]){
  if(p.team===v.team||!this.launcherRound(p))continue;
  const d=dist(p,v);if(d>CONDUCT.launchWatch)continue;
  const speed=Math.hypot(p.vx,p.vy)||1;
  if(((v.x-p.x)*p.vx+(v.y-p.y)*p.vy)/(speed*(d||1))>.86)return p;
 }
 return null;
};
P.vehicleSmoke=function(v     ,toward     ){
 if(this.time<(v.smokeAt||0))return false;
 v.smokeAt=this.time+CONDUCT.smokeEvery;
 const a=CinderDMath.atan2(toward.y-v.y,toward.x-v.x);
 /* With the smoke field on (smoke.ts) a salvo of four grenades bursting across the bearing about 30 m out; off, the old cloud 7 m ahead. */
 const disc={x:clamp(v.x+CinderDMath.cos(a)*7,2,this.map.w-2),y:clamp(v.y+CinderDMath.sin(a)*7,2,this.map.h-2),r:CONDUCT.smokeRadius,life:CONDUCT.smokeLife};
 this.smokeAdd('discharger',disc.x,disc.y,{disc,team:v.team,salvo:{x:v.x,y:v.y,bearing:a}});
 if(this.metrics)this.metrics.smokes++;
 this.log('ARMOR / SMOKE',(this.vehicleClass(v).name||'A vehicle')+' fired smoke.');
 return true;
};
/* Where to go to get out of a launcher's reach: a fan of places, out of its reach or out of its
   sight — a wall between is as good as fifty metres — not on another hull, and reachable. The hide
   the crew already has, if it has one, is looked at first: it was chosen for being out of sight. */
P.standoffPoint=function(v     ,at     ){
 const g=ground(this);
 const masks=(p     )=>inWay(this,{x:at.x,y:at.y,z:g(at.x,at.y)+1.3},{x:p.x,y:p.y,z:g(p.x,p.y)+1.6},v);
 if(v.hideAt&&dist(v,v.hideAt)<25&&masks(v.hideAt)&&!this.hullAt?.(v,v.hideAt)){
  const route=this.pathTo(v,v.hideAt,true);
  if(route.length)return{p:v.hideAt,route,masked:true,range:dist(v.hideAt,at)};
 }
 const away=CinderDMath.atan2(v.y-at.y,v.x-at.x),dAt=dist(v,at);
 const need=clamp(CONDUCT.atStandoff-dAt+12,10,40);
 const r=v.navRadius||1.6;
 const cands=[];
 for(const off of [0,.45,-.45,.9,-.9,1.35,-1.35])for(const len of [need,need*.55]){
  const p={x:clamp(v.x+CinderDMath.cos(away+off)*len,6,this.map.w-6),y:clamp(v.y+CinderDMath.sin(away+off)*len,6,this.map.h-6)};
  if(this.blocked(Math.round(p.x),Math.round(p.y),r,true))continue;
  const range=dist(p,at);
  if(range<dAt+4)continue;                                   // clamped back towards him
  const masked=masks(p);
  /* Worth going to only if it answers the question: out of his sight, or out of his reach. A few
     metres further along the map's edge, still in the open, is not an answer. */
  if(!masked&&range<CONDUCT.atStandoff)continue;
  const crowd=this.hullAt?this.hullAt(v,p):null;
  cands.push({p,score:Math.min(range,CONDUCT.atStandoff+10)+(masked?55:0)-(crowd?80:0)-Math.abs(off)*9,masked,range});
 }
 cands.sort((a,b)=>b.score-a.score);
 for(const c of cands.slice(0,4)){
  const route=this.pathTo(v,c.p,true);
  if(route.length)return{...c,route};
 }
 return null;
};
P.vehicleStandoff=function(v     ,threats     ){
 const at=threats.find((t     )=>t.kind==='at'&&t.d<CONDUCT.atStandoff);
 if(at){
  /* Behind a wall from him and not close: nothing to open. */
  const g=ground(this);
  const masked=inWay(this,{x:at.u.x,y:at.u.y,z:g(at.u.x,at.u.y)+1.3},{x:v.x,y:v.y,z:g(v.x,v.y)+1.6},v);
  if(masked&&at.d>45)return null;
  const pick=this.standoffPoint(v,at.u);
  /* Nowhere that helps: fight him if he can be seen, and cover the ground between with smoke
     either way. */
  if(!pick){
   if(at.d<CONDUCT.atStandoff*.8)this.vehicleSmoke(v,at.u);
   this.rememberLauncher(v,at.u);
   return null;
  }
  /* Facing him, it backs away and keeps its front plate towards him; facing away, it drives. */
  const toward=CinderDMath.atan2(at.u.y-v.y,at.u.x-v.x);
  const facing=Math.abs(wrapA(toward-(v.angle||0)))<Math.PI/2;
  return{x:pick.p.x,y:pick.p.y,route:pick.route,reverse:facing,
   from:{x:at.u.x,y:at.u.y},
   why:'Anti-tank team reported at '+Math.round(at.d)+' m: '+(pick.masked?'getting a wall between us':'opening the range')};
 }
 const infantry=threats.find((t     )=>t.kind==='infantry');
 if(infantry){
  const own=this.units.filter((u     )=>u.alive&&u.team===v.team&&!u.zombie&&!u.vehicle);
  if(!own.some((u     )=>dist(u,v)<CONDUCT.escortRange)){
   const near=own.sort((a     ,b     )=>dist(a,v)-dist(b,v))[0];
   if(near&&this.closeCountryAt(v,25)>=CONDUCT.closeCountry)return{x:near.x,y:near.y,why:'Infantry close in and nobody of ours with it: falling back on the section'};
  }
 }
 return null;
};
P.rememberLauncher=function(v     ,at     ){
 v.avoid=(v.avoid||[]).filter((a     )=>a.until>this.time&&dist(a,at)>10);
 v.avoid.push({x:at.x,y:at.y,until:this.time+CONDUCT.avoidFor});
};
/* Launchers this crew has reason to keep out of the sight of: reported ones, and ones it has
   already had to back away from in the last minute. */
P.launchersKnown=function(v     ){
 const out=(v.vehicle?this.vehicleThreats(v):[]).filter((t     )=>t.kind==='at').map((t     )=>t.u);
 for(const a of v.avoid||[])if(a.until>this.time&&!out.some((o     )=>dist(o,a)<10))out.push(a);
 return out;
};
/* Whether a gun can get through the face a vehicle turns towards it. `canDefeat` asks about the side
   plate, which is the right question when choosing what to shoot at; whether to stay in a duel is a
   question about the plate actually facing you. A carrier that counted a tank's side armour sat facing
   its front for forty seconds, plinking, and was knocked out by the fourth round. */
P.canDefeatFrom=function(shooter     ,target     ,from     ){
 if(!target||!target.vehicle||!this.vehiclePerforationChance)return this.canDefeat?this.canDefeat(shooter,target):true;
 const armor=target.armor||this.vehicleClass(target).armor;
 const p=from||shooter;
 const off=Math.abs(wrapA(CinderDMath.atan2(p.y-target.y,p.x-target.x)-(target.angle||0)));
 const plate=off<Math.PI/4?armor.front:off>Math.PI*.75?armor.rear:armor.side;
 const w=this.ensureWeapon?.(shooter);
 if(shooter.vehicle&&!(this.vehicleClass(shooter).guns||[]).length)return false;
 const natures     =w&&w.natures?Object.values(w.natures):[{penetration:w?.penetration||0}];
 let best=0;
 for(const n of natures)best=Math.max(best,this.vehiclePerforationChance((n.penetration||0)/plate));
 if(shooter.weapon==='AT')best=Math.max(best,this.vehiclePerforationChance(.3/plate));
 return best>.05;
};
/* ---- what a crew can see and hit (Wheels and tracks 7.344) ----------------------------------------------------

   A crew picks its ground by how far it can see a man and hit him, and keeps out of the sight of a gun by how far that
   gun can see and hit it. Both are the battle's own numbers. The eye's reach is perceive's (weapons.js): 600 m for a
   hull's eye in clear air, times the target's size as the eye reads it (0.8 a man crouching, 1.5 a hull), times the
   glass of its best point (vision.js hullEyeReach: a gunner's sight 6.5). The gun's is its range (the weapon table).
       reach = min( range of its gun , 600 m x visibility x size x glass )
   The figures before were a small field's: a fire position no further than 330 m from what it covered, a gun that could
   kill it reaching 400 m, a reported contact worth turning to inside 260 m, one worth coming up out of the hide for
   inside 200 m. Once the hulls saw through their sights, a carrier whose crew reckoned a known tank out of reach at
   450 m was knocked out by it from 900 m (seed 23, 29 s). */
const SIZE={man:.8,hull:1.5};
/* The longest reach of the guns it can work: its main gun while it can lay it, and each mount's. (Through the glass
   7.345) A mount's no further than its gunner takes on a man (mounts.js maxRange, 1,100 m): a Mule planned by its .50's
   1,800 m and its gunner never fired past 1,100. */
P.gunRange=function(v     ){
 let r=0;
 if((this.vehicleClass(v).guns||[]).length&&(!this.vehicleFirepower||this.vehicleFirepower(v)>0)){const w=this.ensureWeapon(v);r=Math.max(r,w&&w.range||0);}
 const cap=S.mountModel&&S.mountModel.maxRange||Infinity;
 for(const m of this.ensureMounts?this.ensureMounts(v):[]){const w=this.ensureWeapon(m);r=Math.max(r,Math.min(cap,w&&w.range||0));}
 return r;
};
P.eyeReach=function(v     ,size        ){
 /* (As dark as it is 7.421) by night a hull with a thermal sight reckons by it (vision.ts nightEye) */
 const EY=(globalThis       ).CinderEyesight;
 if(EY&&S.nightLit&&S.nightLit()&&this.isDark&&this.isDark()&&this.vehicleClass(v).night==='heat'&&(this.vehicleClass(v).guns||[]).length)
  return 600*this.weatherShare()*EY.heatShare()*size*(this.hullEyeReach?this.hullEyeReach(v):1);
 return 600*(this.visibility||1)*size*(this.hullEyeReach?this.hullEyeReach(v):1);
};
/* How far this crew can see a man crouching and hit him: what it plans its own positions by. Kept a second. */
const REACH=new WeakMap();
P.vehicleReach=function(v     ){
 const k=REACH.get(v);
 if(k&&k.t===this.time)return k.r;
 const g=this.gunRange(v),e=this.eyeReach(v,SIZE.man),r=g>0?Math.min(g,e):e;
 REACH.set(v,{t:this.time,r});
 return r;
};
/* How far a gun can see this target and hit it: what a crew keeps out of. */
P.gunReach=function(shooter     ,target     ){
 const g=this.gunRange(shooter),e=this.eyeReach(shooter,target&&target.vehicle?SIZE.hull:SIZE.man);
 return g>0?Math.min(g,e):e;
};
/* ...and everything it has reason to keep out of the sight of: those launchers, which reach a hundred
   metres, and any gun it has seen or had reported that can kill it and that it cannot kill back, which
   reaches as far as it can see. A carrier used to take a fire position in full view of a tank its
   thirty-millimetre could only scratch, and was knocked out from it at a hundred and fifty metres. */
P.killersKnown=function(v     ){
 const out=this.launchersKnown(v).map((a     )=>({x:a.x,y:a.y,reach:CONDUCT.atStandoff}));
 if(!this.canDefeat)return out;
 const ids=new Set();
 for(const r of this.picture?this.picture(v.team):[]){
  if(!r.vehicle||r.id==null||this.time-r.time>40||ids.has(r.id))continue;ids.add(r.id);
  const e=this.entity(r.id);if(!e||e.hp<=0)continue;
  /* A tank fights what it can beat. Anything thinner-skinned keeps out of the sight of any gun that can
     kill it, even one it could kill back: its job is the enemy's infantry, and in a duel between two
     carriers the one that fired first has won before the other has laid. */
  /* (Wheels and tracks 7.344) as far as that gun can see it and hit it, not 400 m */
  if(this.canDefeatFrom(e,v,r)&&(v.vehicleClass!=='tank'||!this.canDefeatFrom(v,e)))out.push({x:r.x,y:r.y,reach:this.gunReach(e,v),gun:true,z:2.2});
 }
 for(const k of v.killers||[])if(k.until>this.time&&!out.some((o     )=>o.gun&&dist(o,k)<10))out.push(k);
 return out;
};
/* A gun the crew has had to get out of the sight of, remembered for as long as it takes the side's picture
   to catch up with it. */
P.rememberKiller=function(v     ,e     ){
 v.killers=(v.killers||[]).filter((k     )=>k.until>this.time&&dist(k,e)>10);
 v.killers.push({x:e.x,y:e.y,reach:this.gunReach(e,v),gun:true,z:2.2,until:this.time+45});
};
P.exposedTo=function(v     ,q     ,launchers     ){
 const g=ground(this);
 return launchers.some((a     )=>dist(a,q)<(a.reach||CONDUCT.atStandoff)&&
  !inWay(this,{x:a.x,y:a.y,z:g(a.x,a.y)+(a.z||1.3)},{x:q.x,y:q.y,z:g(q.x,q.y)+1.6},v));
};
P.routeExposed=function(v     ,route     ,launchers     ){
 for(let i=4;i<route.length;i+=5)if(this.exposedTo(v,route[i],launchers))return true;
 return false;
};

/* ---- the ground, as a crew reads it ---------------------------------------------------------------- */

/* Buildings and woods near a place: close country, where a vehicle cannot see a man with a launcher
   until he fires, and where it goes only with infantry round it. */
P.closeCountryAt=function(p     ,r     ){
 r=r||16;let n=0;
 for(const b of this.buildings||[])if(Math.abs(b.x-p.x)<r+(b.w||8)/2&&Math.abs(b.y-p.y)<r+(b.d||8)/2)n++;
 for(const z of this.zones||[])if(z.type==='grove'&&(S.inGrove?S.inGrove(z,p.x,p.y,r):dist(z,p)<r+z.r))n++;
 return n;
};
/* Whether the gun at a place sees a point at a man's height: a line to it, and (Wheels and tracks 7.344) no further off
   than its crew can see a man there and hit him (vehicleReach). By the line alone a Mule's ring gunner, who makes out a
   crouching man at 480 m in clear air, was reckoned to cover ground a kilometre off as a tank's sight does. */
P.gunSees=function(v     ,q     ,m     ){
 if(dist(q,m)>this.vehicleReach(v))return false;
 const g=ground(this),z=v.muzzleZ||this.vehicleClass(v).muzzleZ||2.1;
 return !inWay(this,{x:q.x,y:q.y,z:g(q.x,q.y)+z},{x:m.x,y:m.y,z:g(m.x,m.y)+1},v);
};
/* Whether the hull at a place is hidden from an eye at a point, so that only the turret shows. */
P.hullHidden=function(v     ,q     ,m     ){
 const g=ground(this);
 return inWay(this,{x:m.x,y:m.y,z:g(m.x,m.y)+1.4},{x:q.x,y:q.y,z:g(q.x,q.y)+(v.h||2)*.45},v);
};
/* The leading edge of the side's infantry along an axis: the leading fifth of them, not the one
   man furthest forward. */
P.friendlyFront=function(team     ,ux     ,uy     ){
 const own=this.units.filter((u     )=>u.alive&&u.team===team&&!u.zombie&&!u.vehicle&&!u.editorRemoved&&!u.mounted&&!u.pw);
 if(!own.length)return null;
 const proj=own.map((u     )=>u.x*ux+u.y*uy).sort((a     ,b     )=>b-a);
 return proj[Math.min(proj.length-1,Math.floor(proj.length*.2))];
};
/* Ground a hull can stand on, facing where it will look (Lie of the land 7.61). A crew puts its vehicle where it sits
   square: over a road's ditch or a field drain it rocks, cannot lay its gun (a carrier rolled 23 degrees in the ditch
   beside a road could not get its gun down onto anything) and may not get out again. So the ground under its length and
   breadth (its corners, the middles of its ends and sides, its middle, five along and three across) lies within its
   belly's clearance of the plane its four corners make (no ditch or bank or hump under it), and that plane is tipped
   no more than `tilt` along it or across it (EST: past that a gun lays badly or not at all, and the hull is not square
   to its work). Before, a place was chosen by what it saw and what could see it: of 54 fire positions and hides chosen
   in six battles on the lie's ground, 20 had more than 0.3 m of ditch or bank under the hull or tipped it past 10
   degrees (11 of 53 on the ground before the lie). */
const STAND=S.vehicleStandModel={on:true,tilt:12*Math.PI/180,clear:.4};
function standsOn(sim     ,v     ,q     ,look     ){
 if(!STAND.on||!sim.heightAt)return true;
 const a=look?CinderDMath.atan2(look.y-q.y,look.x-q.x):(v.angle||0),c=CinderDMath.cos(a),s=CinderDMath.sin(a);
 const L=(v.w||4)/2,W=(v.d||2.5)/2,h=(f     ,r     )=>sim.heightAt(q.x+c*f-s*r,q.y+s*f+c*r);
 const fl=h(L,W),fr=h(L,-W),rl=h(-L,W),rr=h(-L,-W),t=Math.tan(STAND.tilt);
 if(Math.abs(fl+fr-rl-rr)/2>t*2*L||Math.abs(fl+rl-fr-rr)/2>t*2*W)return false;
 /* (the belly's clearance from the chassis's own build where the hull has a body; asked of the body it has, never one
    made for the asking, as when the battle is being made) */
 const b=v._ch||null,D=globalThis.CinderDriver,clear=b&&D&&D.carOf?D.carOf(b).clear||STAND.clear:STAND.clear;
 for(let i=0;i<5;i++)for(let j=0;j<3;j++){
  const u=i/4,w=j/2,p=(1-u)*((1-w)*rr+w*rl)+u*((1-w)*fr+w*fl);
  if(Math.abs(h(-L+2*L*u,-W+2*W*w)-p)>clear)return false;
 }
 return true;
}
/* (for where a vehicle starts: operations.js vehicleSlot, with its class's length, breadth and heading) */
P.hullStands=function(v     ,q     ,look     ){return standsOn(this,v,q,look);};
/* A place the crew could put the hull: clear for it, not another hull's, not on the map's edge, on ground it can stand
   on facing `look` (the way it will face there; else its own heading). */
P.hullFits=function(v     ,q     ,margin     ,look     ){
 const r=v.navRadius||1.6,m=margin??CONDUCT.edge;
 if(q.x<m||q.y<m||q.x>this.map.w-m||q.y>this.map.h-m)return false;
 if(this.blocked(Math.round(q.x),Math.round(q.y),r,true))return false;
 if(!standsOn(this,v,q,look))return false;
 const room=Math.max(v.w||4,v.d||2)+4;
 for(const o of this.vehicles||[]){
  if(o===v||o.editorRemoved)continue;
  if(dist(o,q)<room)return false;
  if(o.team===v.team&&o.siteAt&&o.hp>0&&dist(o.siteAt,q)<room)return false;
  if(o.team===v.team&&o.hideAt&&o.hp>0&&dist(o.hideAt,q)<room*.8)return false;
 }
 for(const t of this.transports||[])if(!t.departed&&!t.air&&dist(t,q)<room)return false;
 return true;
};
/* Places behind low cover near a point — a wall, a bank of sandbags, a hedge — on the side away
   from the enemy, where a hull can stand with the cover between it and him. This is where a crew
   looks first for a fire position, because it is where the ground hides a hull. */
P.coverBacked=function(v     ,near     ,radius     ,look     ){
 const out=[];
 const back=(v.navRadius||1.6)+1.3;
 for(const o of this.objects||[]){
  if(o.hp<=0||o.editorRemoved||o.building!=null||o.vehicle)continue;
  const h=o.h||1;if(h<.6||h>2.3)continue;
  if(Math.abs(o.x-near.x)>radius||Math.abs(o.y-near.y)>radius)continue;
  const a=CinderDMath.atan2(look.y-o.y,look.x-o.x);
  const half=Math.abs(CinderDMath.cos(a))*(o.w||1)/2+Math.abs(CinderDMath.sin(a))*(o.d||1)/2;
  out.push({x:o.x-CinderDMath.cos(a)*(half+back),y:o.y-CinderDMath.sin(a)*(half+back),behind:o});
  if(out.length>=24)break;
 }
 return out;
};

/* ---- what the company wants ------------------------------------------------------------------------- */

/* The company's orders as they stand: what each section has been told, where it is, and how it is
   getting on. A vehicle commander on the company net hears every one of these. */
P.companyOrders=function(team     ){
 const co=this.companyNode?.(team);
 if(!co||!co.issued)return[];
 const out=[];
 for(const key in co.issued){
  const t=co.issued[key];if(!t||!t.at)continue;
  const men=this.sectionMembers?this.sectionMembers(key):this.units.filter((u     )=>u.alive&&u.squad===key);
  if(!men.length)continue;
  const at={x:men.reduce((s     ,u     )=>s+u.x,0)/men.length,y:men.reduce((s     ,u     )=>s+u.y,0)/men.length};
  out.push({key,t,sec:this.sectionAI?.[key]||null,men,at});
 }
 return out;
};
P.vehicleRole=function(v     ){
 const c=v.vehicleClass;
 if(c==='recce')return'SCREEN';
 if(c==='utility')return this.ringGunReady(v)?'OVERWATCH':'STANDBY';
 return'OVERWATCH';
};
/* (Wheels and tracks 7.344) A gun a Mule can fight with: one on its ring, rounds for it, and one of its crew able to work it
   (its gunner, or another who climbs up when he is down: mounts.js mountCrewed). */
P.ringGunReady=function(v     ){
 const ms=this.ensureMounts?this.ensureMounts(v):[];
 if(!ms||!ms.length)return false;
 if(!(v.crew||[]).some((c     )=>!c.passenger&&this.crewAble(c)))return false;
 return ms.some((m     )=>(m.rounds||0)+(m.reserveRounds||0)>0);
};
/* Where a vehicle with nothing to do waits: back from the company towards its rally point, off to one
   side of the others, and out of the way. */
P.rearAnchor=function(v     ){
 const team=v.team;
 const own=this.units.filter((u     )=>u.alive&&u.team===team&&!u.zombie&&!u.vehicle&&!u.mounted);
 const centre=own.length?{x:own.reduce((s     ,u     )=>s+u.x,0)/own.length,y:own.reduce((s     ,u     )=>s+u.y,0)/own.length}:(v.home||v);
 const r=this.rallyPoint?this.rallyPoint(team,centre):v.home||v;
 const pull=v.vehicleClass==='utility'?.2:.45;
 return{x:r.x+(centre.x-r.x)*pull,y:r.y+(centre.y-r.y)*pull};
};
/* The job, from the orders. Returns what the vehicle is to do, where to look, and a key that says
   whether it is the same job as before: a crew keeps its position while the key is unchanged. */
P.vehicleTask=function(v     ){
 const team=v.team,cls=v.vehicleClass||'carrier';
 v.home??={x:v.x,y:v.y};
 const toward=this.enemyBearing?this.enemyBearing(team,v):0;
 const ahead=(p     ,d     )=>({x:clamp(p.x+CinderDMath.cos(toward)*d,4,this.map.w-4),y:clamp(p.y+CinderDMath.sin(toward)*d,4,this.map.h-4)});
 const picture=this.picture?this.picture(team):[];
 const faceFrom=(p     )=>this.faceFor?this.faceFor(team,p,picture):ahead(p,80);
 /* (Wheels and tracks 7.344) A Mule is a section's lift first (embark.js liftFree lends it whenever a section asks), and
    between lifts it is a .50 on a ring: it takes the jobs a gun truck takes, from the same orders. It had stood by out of
    sight for the whole of every battle, waiting for a lift that never came, and its gun never fired. One with no gun it
    can work stands by, as all of them did. */
 if(cls==='utility'&&!this.ringGunReady(v)){
  const anchor=this.rearAnchor(v);
  return{type:'STANDBY',anchor,look:faceFrom(anchor),key:'standby'};
 }
 const said=this.companyOrders(team);
 const infantry=this.units.some((u     )=>u.alive&&u.team===team&&!u.vehicle&&!u.zombie);
 if(!said.length){
  /* Nobody to fight alongside, or nobody told anything yet. A vehicle on its own does what a crew on
     its own does: it covers the ground it was sent to hold, or watches what its side is to take
     from as far off as it can see it — it does not go looking. */
  const mission=this.missionFor?this.missionFor(team):null;
  const objs=(mission&&mission.objectives||[]).filter((o     )=>o.owner!==team);
  if(!infantry&&objs.length&&mission.type!=='DEFEND'){
   const o=objs.slice().sort((a     ,b     )=>dist(a,v.home)-dist(b,v.home))[0];
   return{type:'OVERWATCH',look:{x:o.x,y:o.y},marks:this.fireMarks?this.fireMarks(team,o,v.home):[o],anchor:v.home,key:'solo:'+(o.id??Math.round(o.x)+','+Math.round(o.y)),solo:true,name:o.name};
  }
  return{type:infantry?'RESERVE':'BATTLE',anchor:v.home,look:faceFrom(v.home),key:infantry?'waiting':'hold'};
 }
 const co=this.companyNode(team);
 const of=(type     )=>said.filter((x     )=>x.t.type===type);
 const attacks=of('ATTACK'),supports=of('SUPPORT'),moves=of('MOVE'),defends=of('DEFEND'),withdraws=of('WITHDRAW');
 const main=(list     )=>list.find((x     )=>x.t.objectiveId!=null&&x.t.objectiveId===co?.mainEffort)||list[0];
 const idOf=(t     )=>t.objectiveId??(Math.round(t.at.x/10)+':'+Math.round(t.at.y/10));
 /* The company is getting out: a position the infantry come back through. */
 if(withdraws.length&&withdraws.length*2>=said.length){
  const men=withdraws.flatMap((x     )=>x.men);
  const c={x:men.reduce((s     ,u     )=>s+u.x,0)/men.length,y:men.reduce((s     ,u     )=>s+u.y,0)/men.length};
  const to=withdraws[0].t.at;
  if(v.coverSince==null||v.coverSince<0)v.coverSince=this.time;
  const behind=this.time-v.coverSince>CONDUCT.coverFor||(v.siteAt&&dist(c,to)<dist(v.siteAt,to)-12);
  if(behind)return{type:'WITHDRAW',anchor:to,look:faceFrom(to),key:'out'};
  const anchor={x:c.x+(to.x-c.x)*.45,y:c.y+(to.y-c.y)*.45};
  return{type:'COVER',anchor,look:faceFrom(c),key:'cover'};
 }
 v.coverSince=-1;
 if(attacks.length||supports.length){
  const a=attacks.length?main(attacks):null,sbf=a?supports.find((x     )=>x.t.objectiveId!=null&&x.t.objectiveId===a.t.objectiveId)||supports[0]:main(supports);
  const aim=a?a.t.at:(sbf.t.target||sbf.t.at);
  const look={x:aim.x,y:aim.y},id=idOf(a?a.t:sbf.t);
  const from=sbf?sbf.t.at:a.at;
  const marks=this.fireMarks?this.fireMarks(team,look,from):[look];
  const name=(a&&a.t.label)||(sbf&&sbf.t.label)||'the objective';
  const launcher=picture.some((r     )=>r.kind==='AT'&&this.time-r.time<60&&dist(r,look)<70);
  if(cls==='recce')return{type:'SCREEN',look,marks,anchor:from,key:'screen:'+id,name,launcher};
  /* Following the assault in. Only a tank or a carrier, only once the assault is going in, and not
     onto an objective somebody has seen a launcher on. */
  const going=attacks.find((x     )=>x.sec&&x.sec.task&&x.sec.task.id===x.t.id&&(x.sec.phase==='assault'||x.sec.phase==='consolidate'));
  if(going&&!launcher&&(cls==='tank'||cls==='carrier')){
   const lead=going.men.slice().sort((p     ,q     )=>dist(p,look)-dist(q,look))[0];
   return{type:'CLOSE',look,marks,anchor:going.at,lead:{x:lead.x,y:lead.y},key:'close:'+id,name};
  }
  return{type:'OVERWATCH',look,marks,anchor:sbf?sbf.t.at:(a.t.assembleAt||a.t.via||a.at),axisFrom:a?(a.t.via||a.at):null,key:'sbf:'+id,name,launcher};
 }
 if(moves.length){
  const m=main(moves),look={x:m.t.at.x,y:m.t.at.y},id=idOf(m.t);
  const name=m.t.label||'the objective';
  const launcher=picture.some((r     )=>r.kind==='AT'&&this.time-r.time<60&&dist(r,look)<70);
  if(cls==='recce')return{type:'SCREEN',look,marks:[look],anchor:m.at,key:'screen:'+id,name,launcher};
  /* The ground in front of the lead section, not the objective: an advance to contact is covered by
     watching where the lead is walking into. */
  const L=dist(m.at,look)||1,k=Math.min(60,L);
  const front={x:m.at.x+(look.x-m.at.x)/L*k,y:m.at.y+(look.y-m.at.y)/L*k};
  return{type:'OVERWATCH',bounding:true,look:front,marks:[front,look],anchor:m.at,lead:m.at,objective:look,key:'advance:'+id,name,launcher};
 }
 if(defends.length){
  /* One vehicle to a position, the ones it already had first. */
  const mates=(this.vehicles||[]).filter((o     )=>o.team===team&&o!==v&&o.hp>0&&!o.editorRemoved&&o.task&&o.task.type==='BATTLE');
  const load=(x     )=>mates.filter((o     )=>o.task.ref===x.key).length;
  const kept=v.task&&v.task.type==='BATTLE'&&defends.find((x     )=>x.key===v.task.ref);
  const d=kept||defends.slice().sort((p     ,q     )=>load(p)-load(q)||dist(p.t.at,v)-dist(q.t.at,v))[0];
  const face=d.t.face||faceFrom(d.t.at);
  /* The key is the order, not the way it faces: the company turns a section to face a new report without
     moving it, and the vehicle turns with it without moving either. */
  return{type:'BATTLE',anchor:d.t.at,look:{x:face.x,y:face.y},ref:d.key,key:'battle:'+d.key+':'+d.t.id};
 }
 return{type:'RESERVE',anchor:this.rearAnchor(v),look:faceFrom(v),key:'reserve'};
};

/* ---- choosing a position ----------------------------------------------------------------------------- */

/* The range a class wants to shoot from, and never nearer than a launcher's reach to an objective one
   has been reported on. */
P.vehicleRanges=function(v     ,task     ){
 if(task.type==='CLOSE')return CONDUCT.closeRange;
 let lo=CONDUCT.range[v.vehicleClass]||CONDUCT.range.carrier;
 if(task.launcher)lo=Math.max(lo,v.vehicleClass==='tank'?CONDUCT.launcherRange*.85:CONDUCT.launcherRange);
 /* (Wheels and tracks 7.344) as far out as its crew can see a man and hit him */
 return[lo,Math.max(lo+40,this.vehicleReach(v))];
};
/* The places worth looking at for a job. */
P.vehicleCandidates=function(v     ,task     ){
 const out       =[],A=task.anchor,L=task.look;
 const add=(x     ,y     ,tag     )=>out.push({x:Math.round(x),y:Math.round(y),tag});
 const dA=dist(A,L)||1,ux=(L.x-A.x)/dA,uy=(L.y-A.y)/dA;
 if(task.type==='CLOSE'){
  const p=task.lead||A;
  for(const back of [14,22,32,45])for(const side of [0,9,-9,18,-18])add(p.x-ux*back-uy*side,p.y-uy*back+ux*side,'close');
 }else if(task.type==='OVERWATCH'||task.type==='SCREEN'){
  const [lo,hi]=this.vehicleRanges(v,task);
  const base=CinderDMath.atan2(A.y-L.y,A.x-L.x),ideal=clamp(dA,lo,hi);
  const offs=task.type==='SCREEN'?[CONDUCT.screenOff,-CONDUCT.screenOff,.6,-.6,1.2,-1.2]:[0,.3,-.3,.6,-.6,.95,-.95];
  for(const off of offs)for(const r of [ideal,ideal+25,ideal-25,ideal+50])if(r>=lo*.9&&r<=hi*1.1)
   add(L.x+CinderDMath.cos(base+off)*r,L.y+CinderDMath.sin(base+off)*r,'band');
  for(const r of [0,10,20])for(let i=0;i<(r?8:1);i++){const a=i*Math.PI/4;add(A.x+CinderDMath.cos(a)*r,A.y+CinderDMath.sin(a)*r,'anchor');}
  if(task.bounding&&task.lead)for(const back of [15,28])for(const side of [0,14,-14])add(task.lead.x-ux*back-uy*side,task.lead.y-uy*back+ux*side,'lead');
 }else{
  /* Behind the place it supports, or near the place it waits at. */
  const rings=task.type==='BATTLE'?[[12,-1],[22,-1],[34,-1],[8,0]]:[[0,0],[10,0],[18,0],[28,0]];
  for(const [r,pull] of rings){
   const n=r?8:1;
   for(let i=0;i<n;i++){const a=i*Math.PI*2/n;add(A.x+CinderDMath.cos(a)*r+ux*pull*r*.6,A.y+CinderDMath.sin(a)*r+uy*pull*r*.6,'ring');}
  }
 }
 /* ...and behind every piece of low cover near there. */
 if(task.type!=='RESERVE'&&task.type!=='STANDBY'&&task.type!=='WITHDRAW'){
  const near=task.type==='CLOSE'?(task.lead||A):task.type==='BATTLE'?A:{x:(A.x+L.x)/2,y:(A.y+L.y)/2};
  const radius=task.type==='CLOSE'?35:task.type==='BATTLE'?40:Math.max(40,dA*.6);
  for(const c of this.coverBacked(v,near,radius,L))add(c.x,c.y,'cover');
 }
 /* Where it already is is always a candidate: not moving is worth something. */
 add(v.x,v.y,'here');
 return out;
};
P.vehicleFirePosition=function(v     ,task     ,exclude     ){
 const L=task.look,A=task.anchor;
 const team=v.team;
 const marks=(task.marks&&task.marks.length?task.marks:[L]).slice(0,4);
 const fire=task.type!=='RESERVE'&&task.type!=='STANDBY'&&task.type!=='WITHDRAW';
 const [lo,hi]=fire?this.vehicleRanges(v,task):[0,1e9];
 const launchers=this.killersKnown(v);
 const toward=this.enemyBearing?this.enemyBearing(team,A):CinderDMath.atan2(L.y-A.y,L.x-A.x);
 const ax=CinderDMath.cos(toward),ay=CinderDMath.sin(toward);
 const front=this.friendlyFront(team,ax,ay);
 const own=this.units.filter((u     )=>u.alive&&u.team===team&&!u.vehicle&&!u.zombie&&!u.mounted);
 const eyes=(this.knownEyes?this.knownEyes(team):[]).slice(0,4);
 /* The enemy's depth: the ground beyond what it is covering, where his own guns overwatch from. A good
    fire position sees the objective and is hidden from there; for anything thin-skinned that is the
    difference between supporting the attack and being the first thing his tank finds. Across the open
    middle of the field the two start lines look straight at each other, and a carrier that stayed where
    it started because it could see the objective could also be seen by the tank two hundred metres
    behind it, and was knocked out in the first half-minute. */
 const depth       =[];
 {const from=fire?L:A,k0=fire?60:80;
  for(const k of [k0,k0*2])depth.push({x:clamp(from.x+ax*k,3,this.map.w-3),y:clamp(from.y+ay*k,3,this.map.h-3)});}
 const light=v.vehicleClass!=='tank';
 const watchers=eyes.length?eyes:fire?[L]:[...depth,L];
 const g=ground(this);
 const fromDepth     =(q     )=>{let n=0;for(const m of depth)if(!inWay(this,{x:m.x,y:m.y,z:g(m.x,m.y)+2.2},{x:q.x,y:q.y,z:g(q.x,q.y)+(v.h||2)*.6},v))n++;return n;};
 const seenFromEnemy=(q     )=>watchers.some((e     )=>!inWay(this,{x:e.x,y:e.y,z:g(e.x,e.y)+1.4},{x:q.x,y:q.y,z:g(q.x,q.y)+(v.h||2)*.8},v));
 const cands=this.vehicleCandidates(v,task);
 const tried       =[];
 const scored=[];
 for(const q of cands){
  if(tried.some(t=>Math.abs(t.x-q.x)<2&&Math.abs(t.y-q.y)<2))continue;tried.push(q);
  const here=q.tag==='here';
  if(exclude&&dist(q,exclude)<12)continue;
  /* Moving to another fire position is a short move sideways or back, not a bound towards the enemy. */
  if(exclude&&task.scoot&&(dist(q,exclude)>32||dist(q,L)<dist(exclude,L)-6))continue;
  if(!here&&!this.hullFits(v,q,undefined,L))continue;
  if(here&&(this.blocked(Math.round(q.x),Math.round(q.y),v.navRadius||1.6,true)))continue;
  /* (where it is, lying tipped past what it stands on square: no place to fight from, Lie of the land 7.61) */
  if(here&&STAND.on&&(Math.abs(v.pitch||0)>STAND.tilt||Math.abs(v.roll||0)>STAND.tilt))continue;
  let score=0;const note     ={};
  if(fire){
   let n=0;for(const m of marks)if(this.gunSees(v,q,m))n++;
   note.view=n;
   score+=n?22+18*n/marks.length:-60;
   if(n&&this.gunSees(v,q,marks[0])&&this.hullHidden(v,q,marks[0])){score+=v.vehicleClass==='guntruck'?24:16;note.hullDown=true;}
   const dn=fromDepth(q);note.depth=dn;
   score-=dn*(light?17:4);
   const r=dist(q,L);note.range=r;
   if(r<lo)score-=(lo-r)*1.3;else if(r>hi)score-=(r-hi)*.8;
   /* Not in front of its own infantry in close country; level with them at most in the open. */
   if(front!=null){
    const along=q.x*ax+q.y*ay,close=this.closeCountryAt(q,16);
    const own=CONDUCT.front[v.vehicleClass]??-10;
    const allow=task.type==='CLOSE'?-8:close>=2?Math.min(own,-15):task.bounding?Math.min(own,-10):own;
    if(along>front+allow)score-=(along-front-allow)*1.6;
    if(close>=2&&task.type!=='CLOSE')score-=10;
   }
   /* Not across the infantry's line of fire, nor firing over their heads onto the objective. */
   const dq=dist(q,L)||1;
   for(const u of own){
    const t=((u.x-q.x)*(L.x-q.x)+(u.y-q.y)*(L.y-q.y))/(dq*dq);
    if(t<=.08||t>=.92)continue;
    const off=Math.abs((u.x-q.x)*(L.y-q.y)-(u.y-q.y)*(L.x-q.x))/dq;
    if(off<4){score-=task.type==='CLOSE'?6:18;break;}
   }
  }else{
   /* A hide, a reserve, a park: out of the enemy's sight is the point of it. */
   if(seenFromEnemy(q)){score-=30;note.seen=true;}
   if(q.x<CONDUCT.edge||q.y<CONDUCT.edge||q.x>this.map.w-CONDUCT.edge||q.y>this.map.h-CONDUCT.edge)score-=here?4:20;
  }
  /* In the sight of a gun that can kill it is worse than any view is good: a gun truck that broke the line
     of sight to a carrier and was then sent back to the fire position the carrier could see went to and
     fro between the two all afternoon. */
  if(launchers.length&&this.exposedTo(v,q,launchers)){score-=launchers.some((k     )=>k.gun&&dist(k,q)<k.reach&&this.exposedTo(v,q,[k]))?160:90;note.exposed=true;}
  score-=dist(v,q)*.2+dist(q,A)*(fire?.08:.3);
  if(v.siteAt&&dist(q,v.siteAt)<3)score+=6;
  /* A crew does not move for a slightly better place when where it is will do — least of all when it can
     see the enemy from where it is. */
  if(here){
   score+=fire?(note.view?((v.seen||[]).length?28:22):2):10;
   if(fire&&(q.x<CONDUCT.edge||q.y<CONDUCT.edge||q.x>this.map.w-CONDUCT.edge||q.y>this.map.h-CONDUCT.edge))score-=6;
  }
  scored.push({q,score,note});
 }
 scored.sort((a,b)=>b.score-a.score);
 /* The drive there, for the best few: a long way across ground the enemy is looking at is a long time
    in his sights. */
 if(fire&&eyes.length){
  for(const c of scored.slice(0,6)){
   const d=dist(v,c.q);if(d<15)continue;
   let open=0;
   for(let k=1;k<=4;k++){const t=k/5,p={x:v.x+(c.q.x-v.x)*t,y:v.y+(c.q.y-v.y)*t};if(seenFromEnemy(p))open++;}
   c.score-=open*d*.04;
  }
  scored.sort((a,b)=>b.score-a.score);
 }
 for(const c of scored.slice(0,5)){
  if(dist(v,c.q)<3)return{...c.q,...c.note,score:c.score};
  const route=this.pathTo(v,c.q,true);
  if(route.length)return{...c.q,...c.note,score:c.score,route};
 }
 return null;
};
/* A hide: a few metres behind a fire position, where the whole vehicle is out of the sight of what the
   fire position looks at. Close enough to reverse into and to come forward from. */
P.vehicleHide=function(v     ,site     ,task     ){
 const L=task.look,marks=(task.marks&&task.marks.length?task.marks:[L]).slice(0,3);
 const d=dist(site,L)||1,ux=(site.x-L.x)/d,uy=(site.y-L.y)/d;
 const g=ground(this);
 const hidden=(q     )=>marks.every((m     )=>inWay(this,{x:m.x,y:m.y,z:g(m.x,m.y)+1.4},{x:q.x,y:q.y,z:g(q.x,q.y)+(v.muzzleZ||2.1)},v));
 let best=null;
 for(const back of [CONDUCT.hide[0],(CONDUCT.hide[0]+CONDUCT.hide[1])/2,CONDUCT.hide[1],20])for(const side of [0,5,-5,10,-10]){
  const q={x:Math.round(site.x+ux*back-uy*side),y:Math.round(site.y+uy*back+ux*side)};
  if(!this.hullFits(v,q,8,L))continue;
  if(!hidden(q))continue;
  const s=back+Math.abs(side)*.8;
  if(!best||s<best.s)best={x:q.x,y:q.y,s};
 }
 return best?{x:best.x,y:best.y}:null;
};

/* ---- the crew on the net ------------------------------------------------------------------------------ */

/* Everything the crew can see, said on the company net — the commander, and the man in the hatch with
   his head out. A vehicle is the best-placed observer the company has and until now it told nobody. */
P.vehicleSpotReport=function(v     ){
 if(this.time<(v.reportAt||0))return;
 v.reportAt=this.time+CONDUCT.reportEvery;
 const co=this.companyNode?.(v.team);
 if(!co||!co.reports||!this.observationsOf||!this.mergeCommandReport)return;
 const cmd=this.stationCrew?this.stationCrew(v,'Commander'):null;
 if(this.stationCrew&&!this.crewAble(cmd)&&!(v.stations||[]).every((s     )=>s!=='Commander'))return;
 for(const r of this.observationsOf(v))this.mergeCommandReport(co.reports,{...r,by:v.id});
 for(const m of v.mounts||[])if(m.exposed&&(m.seen||[]).length)for(const r of this.observationsOf(m))this.mergeCommandReport(co.reports,{...r,by:v.id});
};
/* Where the turret goes when there is nothing to shoot (vehicles.js slews it): onto a contact the
   infantry have reported that the crew has not found yet — the commander hands it to the gunner, and
   the gunner's sight finds a man in it far sooner than a crew searching the whole field — or else back
   and forth over the arc the job gives it. */
P.vehicleWatch=function(v     ){
 if(this.time<(v.watchAt||0))return;
 v.watchAt=this.time+CONDUCT.watchEvery;
 if(!(this.vehicleClass(v).guns||[]).length){v.watch=null;return;}
 const seen=new Set(v.seen||[]);
 const arcFrom=v.task&&v.task.look?CinderDMath.atan2(v.task.look.y-v.y,v.task.look.x-v.x):this.enemyBearing?this.enemyBearing(v.team,v):v.angle||0;
 let best=null,score=Infinity;
 /* (Wheels and tracks 7.344) a report as far off as the crew can see and hit, not inside 260 m */
 const reach=this.vehicleReach(v);
 for(const r of this.picture?this.picture(v.team):[]){
  const age=this.time-r.time;if(age>20||r.id!=null&&seen.has(r.id))continue;
  const d=dist(v,r);if(d>reach||d<4)continue;
  const kind=r.vehicle?-60:r.kind==='AT'?-45:r.kind==='MG'?-25:0;
  const off=Math.abs(wrapA(CinderDMath.atan2(r.y-v.y,r.x-v.x)-arcFrom));
  const s=d*.5+age*4+kind+off*20;
  if(s<score){score=s;best=r;}
 }
 if(best)v.watch={a:CinderDMath.atan2(best.y-v.y,best.x-v.x),sweep:.08,cue:true,until:this.time+CONDUCT.watchEvery*2.5,why:best.kind||'contact'};
 else v.watch={a:arcFrom,sweep:v.task&&v.task.type==='SCREEN'?.55:.38,cue:false,until:this.time+CONDUCT.watchEvery*2.5};
};

/* ---- fire discipline ----------------------------------------------------------------------------------- */

/* A reconnaissance vehicle on its post, and a vehicle waiting in a battle position for the enemy to come
   into its arc, hold their fire: the first shot tells the enemy where they are. They fire anyway on a
   launcher or a gun near enough to matter, when they are being shot at, and for their own infantry. */
P.mayBreakHold=function(v     ,target     ){
 if(!target)return false;
 const d=dist(v,target);
 if(d<CONDUCT.holdFireNear&&(target.weapon==='AT'||target.vehicle&&(!this.canDefeat||this.canDefeat(v,target))))return true;
 if((v.lastHit&&this.time-v.lastHit.time<20)||(v.suppression||0)>.2)return true;
 if(this.units.some((u     )=>u.alive&&u.team===v.team&&!u.vehicle&&!u.zombie&&dist(u,target)<60))return true;
 return false;
};
/* Nobody of ours in the way of the round, or beside where it bursts. Nothing asked: a carrier firing
   thirty-millimetre high explosive at a man beside its own gun truck, or across it, knocked out its own
   side's vehicles about as often as the enemy did — five of the gun trucks lost over twenty-four
   battles were lost to their own carrier. A gunner checks his line and the ground round his target, and
   an own vehicle or own men there is a "check fire". */
P.fireClear=function(u     ,target     ,host     ){
 if(!target)return true;
 const w=this.ensureWeapon?this.ensureWeapon(u):null;
 const n=w&&w.natures&&u.nature?w.natures[u.nature]||w:w;
 const burst=n&&n.explosive?Math.max(6,5*(n.blastScale||1)*1.6):0;
 const d=dist(u,target)||1,ux=(target.x-u.x)/d,uy=(target.y-u.y)/d;
 const inWay=(o     ,pad     )=>{
  const along=(o.x-u.x)*ux+(o.y-u.y)*uy;
  if(burst&&Math.hypot(o.x-target.x,o.y-target.y)<burst+pad)return true;
  if(along<1.5||along>d-1)return false;
  return Math.abs(-(o.x-u.x)*uy+(o.y-u.y)*ux)<pad+.9;
 };
 for(const o of this.vehicles||[]){
  if(o===host||o.team!==u.team||o.hp<=0||o.editorRemoved||o.departed)continue;
  if(inWay(o,Math.max(o.w||4,o.d||2)/2))return false;
 }
 for(const o of this.units){
  if(!o.alive||o.team!==u.team||o.mounted||o.editorRemoved)continue;
  if(inWay(o,burst?.6:.35))return false;
 }
 return true;
};
P.shoot=function(u     ,target     ){
 /* A man who carries no gun does not try to fire one (and does not keep asking for ammunition). */
 if(u&&u.noFirearm)return;
 const v=u&&u.vehicle?u:u&&u.mountShooter?(this.vehicles||[]).find((x     )=>x.id===u.host):null;
 if(v&&v.fireHold&&this.time<v.fireHold&&!this.mayBreakHold(v,target)){
  if(u===v)v.intent=v.task&&v.task.type==='SCREEN'?'Observing: holding fire, reporting':'Waiting in the arc: holding fire';
  return;
 }
 if(v&&target&&!this.fireClear(u,target,v)){
  if(u===v)v.intent='Check fire: our own in the line';else u.intent=(u.label||'Gun')+': check fire, our own in the line';
  u.cooldown=Math.max(u.cooldown||0,.4);
  return;
 }
 /* ...and a man on foot does not fire through the side of his own vehicle: a machine gunner put a burst
    through his own reconnaissance vehicle fourteen metres in front of him, and a rocket fired from beside
    a gun truck went into the gun truck. */
 if(!v&&u&&target&&!u.zombie&&(this.vehicles||[]).length&&this.ownHullInLine(u,target)){
  u.intent='Check fire: our vehicle in the line';
  u.cooldown=Math.max(u.cooldown||0,.3);
  return;
 }
 return shoot.call(this,u,target);
};
P.ownHullInLine=function(u     ,target     ){
 const d=dist(u,target)||1,ux=(target.x-u.x)/d,uy=(target.y-u.y)/d;
 for(const o of this.vehicles){
  if(o.team!==u.team||o.hp<=0||o.editorRemoved||o.departed||o.id===u.mounted)continue;
  const along=(o.x-u.x)*ux+(o.y-u.y)*uy,pad=Math.max(o.w||4,o.d||2)/2;
  if(along<-pad||along>d)continue;
  if(Math.abs(-(o.x-u.x)*uy+(o.y-u.y)*ux)<pad+.4)return true;
 }
 return false;
};

/* ---- the job, done -------------------------------------------------------------------------------------- */

const WORDS     ={OVERWATCH:'Overwatch',CLOSE:'Close support',BATTLE:'Battle position',COVER:'Covering the withdrawal',SCREEN:'Screen',RESERVE:'Reserve',STANDBY:'Standing by',WITHDRAW:'Pulling back'};
P.vehicleIntent=function(v     ,task     ,site     ,state     ){
 const on=task.name?' on '+task.name:'';
 const range=site&&site.range?' at '+Math.round(site.range)+' m':'';
 const ground=site&&site.hullDown?', hull-down':'';
 switch(state){
  case'moving':return WORDS[task.type]+': moving to a '+(task.type==='BATTLE'||task.type==='RESERVE'||task.type==='STANDBY'?'position':'fire position')+(task.type==='CLOSE'?' behind the assault':'')+on;
  case'bound':return'Overwatch: bounding up behind the lead section'+on;
  case'waitBound':return'Overwatch: covering while the other vehicle bounds'+on;
  case'hide':return'Battle position: waiting in the hide for something in the arc';
  case'up':return'Battle position: up in the fire position'+ground;
  case'scoot':return'Moving to another fire position: fired from that one long enough';
  case'blind':return'Nothing in sight from here: looking for a better position'+on;
  case'screen':return'Screen: observing'+on+range+ground+', reporting';
  case'cover':return'Covering the withdrawal: waiting for the infantry to come through';
  default:
   if(task.type==='OVERWATCH')return'Overwatch'+on+range+ground;
   if(task.type==='CLOSE')return'Close support: firing into'+(task.name?' '+task.name:' the objective')+range;
   if(task.type==='RESERVE')return task.lieLow?'Enemy armour covers the ground: waiting in cover':'Reserve: in cover, ready';
   if(task.type==='STANDBY')return'Standing by out of sight for a lift';
   return WORDS[task.type]||'In position';
 }
};
/* Go to a place, keeping the route it is on if it is already going there. A route across a launcher's
   arc to get somewhere is not taken from a place out of it: it waits in cover for the infantry to deal
   with him, which is the doctrine. */
P.vehicleGo=function(v     ,p     ,route     ,look     ){
 if(dist(v,p)<2.5){v.path=[];return'here';}
 if(v.path&&v.path.length&&dist(v.path[v.path.length-1],p)<3)return'going';
 const r=route||this.pathTo(v,p,true);
 if(!r.length)return'noRoute';
 const launchers=this.killersKnown(v);
 if(launchers.length&&!this.exposedTo(v,v,launchers)&&this.routeExposed(v,r,launchers)){v.path=[];return'covered';}
 v.path=r;
 /* (a way to somewhere new: the reversing the last way was given is over. Before, a carrier sent back 8 m to a reserve
    position, reversing for 10 s, was given an overwatch position 39 m off three seconds later and went on backing along
    the new way, tail first over a road's side ditch, where it stuck: One day's battle scene on Lie of the land 7.61) */
 v.reverseUntil=0;
 /* Back from the enemy, a short way, with the front towards him: reversed, not turned round. A tank
    that turned to drive back to a position thirty metres behind it showed its side to everything it had
    been facing, and a thirty-millimetre found it. */
 if(look){
  const d=dist(v,p),away=dist(p,look)>dist(v,look)+3;
  const facing=Math.abs(wrapA(CinderDMath.atan2(look.y-v.y,look.x-v.x)-(v.angle||0)))<1.05;
  if(away&&facing&&d<35&&!this.vehicleClass(v).wheeled){
   const speed=(this.vehicleClass(v).speed||2)*.42;
   v.reverseUntil=this.time+clamp(d/speed,2,28)+1;
  }
 }
 return'going';
};
P.chooseVehicleSite=function(v     ,task     ,exclude     ){
 const site=this.vehicleFirePosition(v,task,exclude);
 /* Nowhere else to go to: where it is will have to do. */
 if(!site&&exclude&&v.siteAt&&v.siteKey===task.key){v.siteSince=this.time;v.upSince=this.time;return v.siteNote;}
 v.task=task;v.siteKey=task.key;v.siteSince=this.time;v.upSince=null;v.blindSince=null;v.siteLook={x:task.look.x,y:task.look.y};
 if(!site){v.siteAt=null;v.hideAt=null;return null;}
 v.siteAt={x:site.x,y:site.y};v.siteNote=site;
 v.hideAt=task.type==='BATTLE'?this.vehicleHide(v,site,task):null;
 v._siteRoute=site.route||null;
 if(v.team===0&&this.commandNet)this.commandEvent(v.team,'ARMOUR',(this.vehicleClass(v).name||'Vehicle')+': '+this.vehicleIntent(v,task,site,'moving').toLowerCase());
 return site;
};
P.planVehicle=function(v     ){
 if(v.hp<=0||v.editorRemoved)return;
 if(this.vehicleUnderAI?!this.vehicleUnderAI(v):!(v.team===1||this.autoplay))return;
 if(this.time<(v.playerOrderedUntil||0))return;
 if(v.lift||this.time<(v.nextPlan||0))return;
 v.nextPlan=this.time+CONDUCT.think;
 /* A vehicle that cannot move, with nobody able aboard (the base's parked vehicles, a hull its crew has left), has
    nothing to plan for: no ground it can reach, no eyes to point and no gun to hold. Asked all the same, the base's
    thirteen parked vehicles each searched 345 m back to the start line at every look, all thirteen in the one step:
    half a second of that step every three seconds (Nobody at the wheel 7.390). It looks again at its next look, and
    plans then if a crew is in it. One that cannot move with a crew aboard (a track off, its driver down) still plans:
    its task is where its crew watches and whether it holds its fire. S.stillVehicleModel.on = false plans as before. */
 const still=STILL.on===true&&!!this.vehicleMobility&&this.vehicleMobility(v)<=0;
 if(still&&!(v.crew||[]).some((c     )=>this.crewAble(c)))return;
 /* Men on their way to it to get in: it waits for them. A transport that went off to a better place to
    wait while two men were walking round it to its door left one of them standing in the field. */
 if(this.units.some((w     )=>w.alive&&w.mountTarget===v.id&&!w.mounted)){v.path=[];v.intent='Waiting for men to get in';return;}
 if(v.hp<180||v.vehicleClass!=='utility'&&this.vehicleFirepower&&this.vehicleFirepower(v)<=0){
  const home=this.rallyPoint(v.team,v);
  /* (7.390) one that cannot move is given no way home: the orders clear it in this same call */
  if(v.job!=='WITHDRAW'||!v.path||!v.path.length)v.path=still?[]:this.pathTo(v,home,true);
  v.job='WITHDRAW';v.task={type:'WITHDRAW',anchor:home,look:home,key:'damaged'};v.faceTo=null;v.fireHold=0;
  v.intent='Damaged: back to the start line';return;
 }
 let task=this.vehicleTask(v);
 /* Lying low: every fire position for the job is in the sight of a gun that can kill it. A carrier or a
    gun truck does not fight tanks; it waits in cover until the enemy's armour has been dealt with or has
    gone, and then comes back to the job. */
 if(this.time<(v.lieLowUntil||0)&&['OVERWATCH','SCREEN','CLOSE','BATTLE'].includes(task.type))
  task={type:'RESERVE',anchor:this.rearAnchor(v),look:task.look,key:'lielow',name:task.name,lieLow:true};
 v.job=task.type;
 if(task.type==='WITHDRAW'){
  v.task=task;v.faceTo=null;v.fireHold=0;
  const s=this.vehicleGo(v,task.anchor);
  v.intent=s==='here'?'Pulled back behind the infantry':'Pulling back behind the infantry';return;
 }
 let site=v.siteKey===task.key&&v.siteAt?v.siteNote:null;
 const at=v.siteAt,up=at&&dist(v,at)<4;
 /* Reasons to choose again, short of a new job. */
 let why=null,exclude=null;
 if(!site)why='new';
 else{
  const launchers=this.killersKnown(v);
  if(launchers.length&&this.exposedTo(v,at,launchers))why='exposed';
  else if(task.type==='CLOSE'&&task.lead&&v.task&&v.task.lead&&dist(task.lead,v.task.lead)>20&&this.time-v.siteSince>8)why='follow';
  else if(v.siteLook&&task.type!=='BATTLE'&&task.type!=='RESERVE'&&task.type!=='STANDBY'&&dist(task.look,v.siteLook)>AIM_MOVED&&this.time-v.siteSince>10)why='aim';
  else if(task.bounding&&task.lead){
   const L=dist(v.siteAt,task.objective||task.look)-dist(task.lead,task.objective||task.look);
   if(L>CONDUCT.bound&&this.time-v.siteSince>10){
    /* One bounds while the other watches. */
    const other=(this.vehicles||[]).some((o     )=>o!==v&&o.team===v.team&&o.hp>0&&!o.editorRemoved&&o.task&&o.task.bounding&&o.siteAt&&dist(o,o.siteAt)>5&&o.path&&o.path.length);
    if(other){v.intent=this.vehicleIntent(v,task,site,'waitBound');v.task=task;}
    else why='bound';
   }
  }
  if(!why&&up&&task.type!=='RESERVE'&&task.type!=='STANDBY'){
   /* Nothing in sight from here for a long time, while the side reports the enemy where it is looking. */
   if((v.seen||[]).length)v.blindSince=null;else v.blindSince??=this.time;
   if(this.time-(v.blindSince??this.time)>CONDUCT.blindFor&&this.time-v.siteSince>CONDUCT.keep){
    const pic=(this.picture?this.picture(v.team):[]).filter((r     )=>this.time-r.time<20&&dist(r,task.look)<70);
    if(pic.length&&!pic.some((r     )=>this.gunSees(v,v,r))){why='blind';task.marks=pic.slice(0,4).map((r     )=>({x:r.x,y:r.y}));exclude=at;}
   }
   /* Shoot and scoot: long enough in one place, firing, with something about that can kill it. */
   const firing=this.time-(v.shotAt??-99)<10||this.time-(v.mountFiredAt??-99)<10;
   const hunted=this.launchersKnown(v).length||(v.seen||[]).some((id     )=>{const e=this.entity(id);return e&&e.vehicle&&this.canDefeatFrom(e,v);})||v.lastHit&&this.time-v.lastHit.time<15;
   if(!why&&firing&&hunted&&v.upSince!=null&&this.time-v.upSince>CONDUCT.scootAfter){why='scoot';exclude=at;task.scoot=true;}
  }
 }
 /* (Wheels and tracks 7.344) a Mule on a gun job lies low from a gun that can kill it as the gun truck does */
 if(why&&v.vehicleClass!=='tank'&&task.type!=='RESERVE'&&task.type!=='STANDBY'&&task.type!=='WITHDRAW'&&task.type!=='COVER'){
  const guns=this.killersKnown(v).filter((k     )=>k.gun);
  if(guns.length){
   const probe=this.vehicleFirePosition(v,task,exclude);
   if(probe&&probe.exposed&&guns.some((k     )=>this.exposedTo(v,probe,[k]))){
    v.lieLowUntil=this.time+45;
    task={type:'RESERVE',anchor:this.rearAnchor(v),look:task.look,key:'lielow',name:task.name,lieLow:true};
    v.job=task.type;why='lie low';
   }
  }
 }
 if(why){
  /* Why it last moved, for the card and for anybody measuring. */
  v.siteWhy=why==='new'?(v.siteKey?'new job':'first job'):why;v.siteWhyAt=this.time;
  (v.siteLog??=[]).push({t:Math.round(this.time),why:v.siteWhy,key:task.key});if(v.siteLog.length>40)v.siteLog.shift();
  site=this.chooseVehicleSite(v,task,exclude);
  if(!site){v.path=[];v.intent=this.vehicleIntent(v,task,null,'default')+' (no ground for it: holding here)';v.faceTo=CinderDMath.atan2(task.look.y-v.y,task.look.x-v.x);return;}
 }else v.task=task;
 const look=task.look;
 /* The front plate to where the enemy is. */
 v.faceTo=CinderDMath.atan2(look.y-v.siteAt.y,look.x-v.siteAt.x);
 /* In a battle position: in the hide until there is something in the arc. */
 let want=v.siteAt,state=why==='bound'?'bound':why==='scoot'?'scoot':why==='blind'?'blind':null;
 v.fireHold=0;
 if(task.type==='BATTLE'&&v.hideAt){
  /* (Wheels and tracks 7.344) a contact in its arc as far off as it can see and hit (it was 200 m) brings it up */
  const range=this.vehicleReach(v);
  const contact=(this.picture?this.picture(v.team):[]).some((r     )=>this.time-r.time<25&&dist(r,v.siteAt)<range&&Math.abs(wrapA(CinderDMath.atan2(r.y-v.siteAt.y,r.x-v.siteAt.x)-v.faceTo))<1.2);
  const engaged=contact||(v.seen||[]).length||v.lastHit&&this.time-v.lastHit.time<20;
  if(engaged)v.upUntil=this.time+20;
  const goUp=this.time<(v.upUntil||0);
  if(!goUp){want=v.hideAt;state='hide';}
  else if(!state)state='up';
 }
 if(task.type==='SCREEN')v.fireHold=this.time+CONDUCT.think*2;
 if(task.type==='COVER'&&!state)state='cover';
 const s=this.vehicleGo(v,want,want===v.siteAt?v._siteRoute:null,look);
 v._siteRoute=null;
 if(want===v.siteAt&&s==='here'){v.upSince??=this.time;}
 else if(want!==v.siteAt)v.upSince=null;
 if(s==='covered'){v.intent='Holding in cover: an anti-tank team covers the way forward';return;}
 if(s==='noRoute'){v.intent=this.vehicleIntent(v,task,v.siteNote,'default')+' (no way through: holding)';return;}
 if(state==='hide')v.intent=this.vehicleIntent(v,task,v.siteNote,s==='here'?'hide':'moving');
 else if(s==='going')v.intent=this.vehicleIntent(v,task,v.siteNote,state||'moving');
 else v.intent=this.vehicleIntent(v,task,v.siteNote,task.type==='SCREEN'?'screen':state==='up'?'up':state==='cover'?'cover':'default');
};

/* ---- orders ---------------------------------------------------------------------------------------------- */

P.vehicleOrders=function(v     ){
 this.ensureVehicle(v);
 if(!v.knockedOut&&!v.destroyed&&v.hp>0){
  /* The crew's own work, whoever is commanding the vehicle: on the net, and the turret over its arc. */
  this.vehicleSpotReport(v);
  this.vehicleWatch(v);
 }
 const managed=this.vehicleUnderAI?this.vehicleUnderAI(v):(v.team===1||this.autoplay);
 /* A crew restarting a stalled engine is not driving anywhere, rocket or no rocket: the crew's own
    conduct (crew.js) holds it. */
 if(!managed||v.knockedOut||v.destroyed||v.derelict||v.restartUntil&&this.time<v.restartUntil){v.faceTo=managed?v.faceTo:null;return orders.call(this,v);}
 const rocket=this.incomingRocket(v);
 if(rocket){
  this.vehicleSmoke(v,rocket);
  if(this.vehicleMobility(v)>0&&SENSE.on&&dodgeAlong(this,v,rocket))return;
  if(this.vehicleMobility(v)>0&&this.time>=(v.dodgeAt||0)){
   v.dodgeAt=this.time+2;
   /* Into the hide if it has one close by; otherwise off the line the rocket is flying. */
   const hide=v.hideAt&&dist(v,v.hideAt)<18?v.hideAt:null;
   const a=CinderDMath.atan2(v.y-rocket.y,v.x-rocket.x)+(this.random()<.5?.7:-.7);
   const to=hide||{x:clamp(v.x+CinderDMath.cos(a)*16,6,this.map.w-6),y:clamp(v.y+CinderDMath.sin(a)*16,6,this.map.h-6)};
   v.path=this.pathTo(v,to,true);
   v.nextPlan=this.time+4;v.upUntil=0;v.intent='Rocket in the air: moving and putting smoke out';
  }
  return;
 }
 if(this.time>=(v.threatAt||0)){
  v.threatAt=this.time+CONDUCT.atCheck;
  const threats=this.vehicleThreats(v);
  const away=this.vehicleStandoff(v,threats);
  if(away&&this.vehicleMobility(v)>0){
   v.path=away.route||this.pathTo(v,away,true);
   if(v.path.length){
    v.nextPlan=this.time+8;v.intent=away.why;v.standingOff=this.time+8;
    if(away.reverse)v.reverseUntil=this.time+6;
    /* ...and remembered. The report ages out of the picture long before the man moves. */
    if(away.from)this.rememberLauncher(v,away.from);
    return;
   }
  }
  /* A gun it cannot beat, in sight, or anything dangerous and nothing to shoot back with: out of its
     sight. A gun truck's grenade launcher is something to shoot back with. */
  const armed=this.vehicleCanFire(v)||(v.mounts||[]).some((m     )=>this.mountCrewed?this.mountCrewed(v,m):true);
  const outgunned=threats.find((t     )=>(v.seen||[]).includes(t.u.id)&&(t.kind==='vehicle'&&this.canDefeatFrom(t.u,v)&&!this.canDefeatFrom(v,t.u)||t.danger>=1&&!armed));
  if(outgunned&&this.vehicleMobility(v)>0){
   /* Out of its sight to somewhere the job can still be done from, if there is one: into the hide, or a
      fire position the gun cannot see. Ducking behind the nearest wall and then driving back to the same
      place had a gun truck at it for half the battle. */
   if(outgunned.kind==='vehicle')this.rememberKiller(v,outgunned.u);
   const killers=this.killersKnown(v);
   let to=v.hideAt&&dist(v,v.hideAt)<25&&!this.exposedTo(v,v.hideAt,killers)?v.hideAt:null;
   if(!to&&CONDUCT.outgunnedSite!==false&&v.task&&v.task.look&&v.task.type!=='WITHDRAW'){
    const site=this.chooseVehicleSite(v,v.task,null);
    if(site&&!site.exposed)to=v.siteAt;
   }
   if(!to)to=this.findCover(v,outgunned.u,v,{radius:20});
   if(to){this.vehicleGo(v,to,null,outgunned.u);v.nextPlan=this.time+6;v.standingOff=this.time+6;v.upUntil=0;
    v.intent=armed?'Outgunned: breaking the line of sight':'Nothing to shoot with: breaking the line of sight';return;}
  }
 }
 if(v.standingOff&&this.time<v.standingOff)return;
 this.planVehicle(v);
 return orders.call(this,v);
};

P.step=function(dt     ){if(this.result)return;step.call(this,dt);};
})();
