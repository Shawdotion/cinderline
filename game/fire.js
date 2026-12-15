/* GENERATED from src/fire.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Fire.

   A shell goes into a house and the house burns. Not every time — most high explosive landing
   on wet brick in February starts nothing at all, which is why ignition here is a low-probability
   roll and not a consequence. But once something IS alight it behaves like a fire rather than
   like a decal: it consumes fuel, it grows while the fuel lasts and dies when it is gone, it
   throws heat far enough to hurt anybody who stays beside it, it fills the street with smoke
   that nobody can see through, and it reaches across to whatever is next to it — much further
   downwind than across it.

   The model is four numbers per fire:

     fuel      what is left to burn, in seconds of full-intensity burning
     intensity how hard it is burning now, 0..1, which lags fuel because a fire takes a while
               to get going and a while to die
     r         the radius it occupies, which grows with intensity
     wet       how much the weather is working against it

   Everything else falls out of those. Spread is a per-second chance against neighbours, scaled
   by intensity, by how far away they are, by what they are made of, and by whether they are
   downwind. Heat is intensity over distance squared. Smoke is a cylinder of blocked sight the
   size of the fire, drifting downwind.

   The constants are published in `S.fireModel` and are tuning choices — burn rates that feel
   right at the scale of a twenty-minute engagement — not fire-engineering data. Nothing here
   claims to predict how a real building burns. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const baseSetup=P.setup,baseStep=P.step,baseBlast=P.blast,baseSight=P.sight;

/* What each material does when something tries to set it alight.

   `ignite` is the chance a strong ignition source starts a fire in it at all. `fuel` is how many
   seconds of full-intensity burning the thing contains. Concrete does not burn; what burns in a
   concrete building is the furniture, the joists and the roof, which is why it is not zero. */
/* These are low on purpose. A battery firing two hundred rounds into a district over twenty
   minutes will, at these rates, start a fire in about one operation in four — which is the
   intended shape: a fire is an event you remember, not weather. */
/* The figures are the materials' own (materials.js, `fire`; the reasons beside each row there): a wood-framed house
   a little under bare timber, brick over the same frame harder to catch from outside, brick and concrete their
   contents, joists and roof, sandbags the hessian, steel its paint and cabling. A living tree is not a timber
   building: green wood is slow to catch and slow to pass it on, and a stump or a fallen trunk not much quicker
   (trees.js; wood's `fireTimber`). A tent goes up in a moment (field-medicine.js). Snow and earth are the ground's,
   not an object's, and stay here until the ground's surfaces join the table. The keys keep their old order. */
const CM=CinderMaterials,MATERIAL     ={};
for(const name of ['wood','frame','veneer','brick','concrete','sand','steel'])MATERIAL[name]=CM.row(name).fire;
MATERIAL.snow={ignite:0,fuel:0,spread:0};
MATERIAL.earth={ignite:.008,fuel:20,spread:.2};
MATERIAL.default=CM.DEFAULT.fire;
MATERIAL.tree=CM.row('wood').fireTimber;
MATERIAL.canvas=CM.row('canvas').fire;
/* (What sets it off 7.318) A parked car is not a block of steel: petrol in a thin tank, its lines, tyres, trim and seats.
   A shell's burst on it lights it more readily than bare timber (EST .22: the tank or a line torn beside the flash); it
   burns some eight minutes at its height of the twenty or thirty a car fire lasts (EST 480 s; a car's peak of 4 to 8 MW
   is this model's intensity 1 and more); and it passes the fire to the car beside it, as car parks burn (EST 1.1).
   Burnt out, it has nothing left to burn. */
MATERIAL.car={ignite:.22,fuel:480,spread:1.1};
MATERIAL.burnt={ignite:0,fuel:0,spread:0};

const FIRE={
 carsBurnt:0,                // (What sets it off 7.318) parked cars burnt out, counted
 /* Ignition. A burst has to be both big enough and lucky enough. These are deliberately low:
    a fire is meant to be a thing that happens occasionally and then dominates that part of the
    battlefield, not a thing that happens to every building that gets shelled. */
 blastStrength:.55,          // how good an ignition source a burst is, per unit of blast scale
 minBlast:.6,                // smaller than this starts nothing
 vehicleIgnition:.30,        // a burning vehicle beside a building is a serious ignition source
 growth:.16,                 // intensity gained per second while fuel remains
 decay:.13,                  // intensity lost per second once it is out of fuel
  spreadRate:.0085,            // per second, per neighbour, at full intensity and zero range
 spreadRange:9,              // metres: beyond this nothing catches from radiant heat alone
 windBias:3.4,               // how much more likely a downwind neighbour is than an upwind one
 burnRate:1,                 // fuel seconds consumed per second at full intensity
 structure:11,               // object hit points destroyed per second at full intensity
 heatRange:6.5,              // metres at which a fire can burn somebody
 heatDamage:.30,             // wound severity per second at the centre of a full-intensity fire
 smokeRatio:2.3,             // how much wider the smoke is than the flame
 rainDamp:.35,               // multiplier on ignition and spread in rain
 stormDamp:.22,              // and in a downpour, which is the wettest weather there is
 snowDamp:.55,
 fogDamp:.8,
 avoidRange:4.5,             // metres of fire a soldier will path around
 max:40                      // simultaneous fires, so a stonk cannot become a simulation of a forest
};
S.fireModel={material:MATERIAL,fire:FIRE};

/* Weather, and the player's own preference. `S.settings.fires` is 'normal' (default), 'rare'
   for a battlefield where a fire is a once-an-operation event, or 'off'. */
const SETTING     ={off:0,rare:.35,normal:1,frequent:2.2};
function damp(sim     ){
 const weather=sim.weather==='RAIN'?FIRE.rainDamp:sim.weather==='STORM'?FIRE.stormDamp:
               sim.weather==='SNOWFALL'?FIRE.snowDamp:sim.weather==='FOG'?FIRE.fogDamp:1;
 const choice=SETTING[S.settings?.fires]??SETTING.rare;
 return weather*choice;
}
function material(o     ){if(o&&o.carBody&&o.fixture==='car')return o.burnt&&!o.burning?MATERIAL.burnt:MATERIAL.car;if(o&&(o.fixture==='tree'||o.fixture==='log'||o.fixture==='stump'))return MATERIAL.tree;return MATERIAL[o&&o.material]||MATERIAL.default;}

/* ---- starting one -------------------------------------------------------------------------- */

P.setup=function(){
 baseSetup.call(this);
 this.fires=[];
 this.fireSerial=0;
};

/* `strength` is how good an ignition source this is, 1 being a direct hit by a substantial
   shell. Returns the fire, or null if nothing caught — which is the usual answer. */
/* (The mayfly 7.348) reach: how far from the point the heat reaches for something that burns (m). A shell's burst and a
   bottle of petrol reach the 3.2 m this has always looked; a rocket's flame on the ground reaches its own width, and
   looked for at 3.2 m it lit a cabinet indoors from outside, through a brick wall. */
P.ignite=function(x     ,y     ,strength     ,source     ,object     ,reach      ){
 if(!this.fires)this.fires=[];
 if(this.fires.length>=FIRE.max)return null;
 const target=object||this.fireFuelAt(x,y,reach);
 const m=material(target);
 if(!m.fuel)return null;
 const chance=clamp(m.ignite*strength*damp(this),0,.95);
 if(this.random()>=chance)return null;
 return this.startFire(target?target.x:x,target?target.y:y,target,source);
};
/* Unconditional: used by spread, by a burning vehicle, and by anything that has already decided
   the thing is alight. */
P.startFire=function(x     ,y     ,object     ,source     ){
 if(!this.fires)this.fires=[];
 if(this.fires.length>=FIRE.max)return null;
 if(object&&object.burning)return null;
 // Two fires in the same doorway are one fire.
 for(const f of this.fires)if(dist(f,{x,y})<2.2&&!object)return null;
 const m=material(object);
 const fire={
  id:'fire-'+(this.fireSerial=(this.fireSerial||0)+1),
  x,y,z:(this.heightAt?.(x,y)||0),
  object:object||null,
  fuel:m.fuel*(.7+this.random()*.6),
  intensity:.08,
  r:.9,
  born:this.time,
  source:source||'unknown'
 };
 if(object)object.burning=fire.id;
 this.fires.push(fire);
 this.log('FIRE',(object?(CM.of(object).burningNoun||'A structure'):'The ground')+
  ' is alight near grid '+(this.gridOf?this.gridOf(fire):Math.round(x)+','+Math.round(y))+
  ' — '+(source||'cause unknown')+'.');
 return fire;
};
/* What is standing here that could burn.

   Not simply the nearest thing. A timber shed and the brick wall it leans against are both at
   distance zero from a shell that lands between them, and picking whichever happened to be
   earlier in the array meant a 55%-flammable building usually lost the tie to a 14% one — so
   wood ignited no more readily than masonry, which is the opposite of the point. Ranked by how
   readily each would actually catch, with distance as the tie-breaker. */
P.fireFuelAt=function(x     ,y     ,reach      ){
 const R=reach>0?reach:3.2;
 let best=null,bestScore=0;
 for(const o of this.solids?.()||this.objects||[]){
  /* More than 3.2 m off along either axis is more than 3.2 m off (Engine 6.0): asked first, it spares the rest of
     the questions, half of them about things an object mostly does not have, for all but the few things near the
     point, which at 2 km is 66,000 objects on every shell. Same answer: the distance below is at least either. */
  if(Math.abs(o.x-x)-o.w/2>R||Math.abs(o.y-y)-o.d/2>R)continue;
  if(o.hp<=0||o.wreck||o.vehicle||o.transport||o.burning)continue;
  const d=Math.hypot(Math.max(0,Math.abs(o.x-x)-o.w/2),Math.max(0,Math.abs(o.y-y)-o.d/2));
  if(d>R)continue;
  const m=material(o);
  if(!m.fuel)continue;
  const score=m.ignite/(1+d*.8);
  if(score>bestScore){bestScore=score;best=o;}
 }
 return best;
};

/* A burst. Most of them start nothing. */
P.blast=function(p     ){
 const k=p.blastScale||1;
 /* What was standing there is worked out BEFORE the burst, not after it. A 120 mm shell does
    five hundred points of damage at the point of impact, and a timber building does not have
    five hundred points: by the time the blast returned, the most flammable thing within three
    metres had already been demolished and was no longer a candidate, so wood ignited less
    readily than concrete. A shell that wrecks a timber building is exactly the shell most
    likely to leave it burning. */
 /* What can light a building is the charge's own flash and what its burst breaks (a stove, a fuel line): a shell's.
    A hand grenade's few hundred grammes flash for a millisecond or two at about 2,800 K (some 7 kJ a square metre at
    half a metre, EST: 3.5 MW/m2 for 2 ms), twenty to fifty times short of what lights even newspaper (3-5 cal/cm2,
    125-210 kJ/m2, from the thermal-pulse ignition tables; wood and upholstery need more), and its fragments are too
    small to keep alight anything but fuel vapour. A room gives a grenade's blast back as pressure (grenades.js
    confinement), not as heat. So with S.kitFixModel.charge the ignition is judged on the charge, and a grenade is
    under FIRE.minBlast however tight the room; shells keep their roll. */
 const KF=S.kitFixModel,kf=KF&&KF.on&&KF.charge&&p.charge!=null?p.charge:k;
 const fuel=kf>=FIRE.minBlast?this.fireFuelAt(p.x,p.y):null;
 baseBlast.call(this,p);
 if(!fuel)return;
 // One roll, not two: what decides it is what was hit.
 this.ignite(p.x,p.y,clamp(kf*FIRE.blastStrength,0,1.6),'a shell burst',fuel);
};

/* ---- burning ---------------------------------------------------------------------------------- */

/* Each fire's reach, kept beside the fire rather than on it (a fire is a plain record the snapshot copies). */
const NEAR=new WeakMap();
P.updateFires=function(dt     ){
 if(!this.fires||!this.fires.length)return;
 const wind=this.wind||{x:0,y:0,speed:0};
 const GM=CinderSim.Simulation.gustModel,gustOn=!!(GM&&GM.on===true&&CinderSim.Simulation.gustTurn&&(wind.gust||1)>1);
 const gustRun=gustOn?CinderSim.Simulation.gustRun(this,this.time):null,gustSalts=gustOn?CinderSim.Simulation.gustSalts(this):null;
 const wetness=damp(this);
 const out=[];
 /* What is standing is the map's own things still up (solids() less the vehicles and the lorries, which the rule below
    has always left out): read from each fire's own list of what is within its reach (below), not built afresh from the
    whole map every step, which on the 2.2 km map was nineteen thousand things thirty times a second (Over the river 7.4).
    The same things, in the same order. */
 const up=(o     )=>o.hp>0&&!o.wreck&&!o.vehicle&&!o.transport;
 for(const f of this.fires){
  /* Intensity lags fuel in both directions. A fire takes a minute to take hold and a minute to
     die back once there is nothing left, and that lag is most of what makes it read as a fire
     rather than as a timer. */
  if(f.fuel>0){
   f.intensity=clamp(f.intensity+dt*FIRE.growth/wetness,0,1);
   f.fuel-=dt*FIRE.burnRate*f.intensity;
  }else{
   f.intensity=clamp(f.intensity-dt*FIRE.decay*(2-wetness),0,1);
  }
  f.r=.9+f.intensity*2.6+(f.object?Math.min(3.4,Math.max(f.object.w,f.object.d)*.28):0);
  if(f.intensity<=.005&&f.fuel<=0){
   if(f.object)f.object.burning=null;
   this.log('FIRE OUT','The fire near grid '+(this.gridOf?this.gridOf(f):Math.round(f.x)+','+Math.round(f.y))+' has burnt itself out.');
   continue;
  }
  out.push(f);

  // What it is standing in comes down.
  /* (What sets it off 7.318) a car does not burn down to rubble: its shell stands, burnt out (drawn so, gl-world.ts),
     and is the cover it was */
  if(f.object&&f.object.carBody&&f.object.fixture==='car'){if(f.intensity>.5&&!f.object.burnt){f.object.burnt=true;FIRE.carsBurnt=(FIRE.carsBurnt||0)+1;}}
  else if(f.object&&f.object.hp>0){
   f.object.hp-=dt*FIRE.structure*f.intensity;
   if(f.object.hp<=0){
    f.object.hp=0;
    this.structureFell?.(f.object);/* (Clear air 7.174) the record of falls, operations.js */
    this.rebuildSpatial?.();
    this.log('FIRE / COLLAPSE','A burning structure has come down.');
   }
  }

  // Heat. Close enough for long enough and a man is burned.
  if(f.intensity>.2)for(const u of this.units){
   if(!u.vitals||u.dead)continue;
   const d=dist(u,f);
   if(d>FIRE.heatRange*f.intensity+f.r)continue;
   const exposure=clamp(1-d/(FIRE.heatRange*f.intensity+f.r),0,1);
   /* A man on his feet walks out of it; a casualty on the ground cannot, which is the real
      horror of a fire in a position full of wounded and the reason it gets its own log line. */
   const trapped=u.incapacitated||!u.alive;
   const rate=FIRE.heatDamage*f.intensity*exposure*exposure*(trapped?1:.35);
   if(rate>.004)this.addBurn(u,exposure>.7?'chest':'arms',rate*dt,null);
   if(u.alive&&!u.incapacitated){
    /* Only where the heat is driving him out. At the fringe it used to add enough to pin a man,
       and not enough to burn him or to send him away — so he lay flat beside the fire, pinned, for
       as long as it burned. */
    if(exposure>.35)u.suppression=Math.min(1,u.suppression+dt*1.4*exposure);
    if(exposure>.35&&u.dragging==null){
     // Get away from it. Anything is better than standing in a fire.
     const dx=u.x-f.x,dy=u.y-f.y,l=Math.hypot(dx,dy)||1;
     u.fireEscape={x:clamp(u.x+dx/l*9,2,this.map.w-2),y:clamp(u.y+dy/l*9,2,this.map.h-2),at:this.time,from:{x:f.x,y:f.y}};
    }
   }
  }
  /* The rows of the infected (Stage 2's store, z-access.js) stand in the same heat and burn (zbody.js addBurn), as they
     did while they were units; the loop above holds none of them. Only the burn: the getting-out is read by the men's
     minds alone (ai-soldier.js, heart.js, people.js) and the stepper below walks the men, so on a row it would be a note
     nobody reads. One off its feet cannot crawl out of it any more than a casualty can. Gathered first, then burned,
     since a burn can end a row. With no store, nothing. */
  if(f.intensity>.2&&this.Z){
   const R=FIRE.heatRange*f.intensity+f.r,hot       =[];
   this.forInfectedNear(f.x,f.y,R,(u     )=>{if(u.vitals&&!u.dead&&dist(u,f)<=R)hot.push(u);});
   for(const u of hot){
    if(u.dead)continue;
    const exposure=clamp(1-dist(u,f)/R,0,1),trapped=!u.alive||!!(u.bal&&u.bal.mode!=='up');
    const rate=FIRE.heatDamage*f.intensity*exposure*exposure*(trapped?1:.35);
    if(rate>.004)this.addBurn(u,exposure>.7?'chest':'arms',rate*dt,null);
   }
  }

  // Spread. Downwind, and only while it is burning hard enough to throw heat that far.
  if(f.intensity>.35&&this.fires.length<FIRE.max){
   /* Over the river 7.4: what is within reach of each fire, kept with the fire while the things on the ground are the
      same (a fallen wall or a new object remakes it): each fire walked every standing thing on the map every step, which
      on the 2.2 km map, nineteen thousand things with its trees, was half of the battle. The same things in the same
      order, so the same dice. */
   const key=(this.gridVersion||0)+':'+this.objects.length;
   let near=NEAR.get(f);
   if(!near||near.key!==key||near.objects!==this.objects){near={key,objects:this.objects,list:this.objects.filter((o     )=>dist(o,f)<=FIRE.spreadRange)};NEAR.set(f,near);}
   for(const o of near.list){
    if(!up(o)||o.burning)continue;
    const d=dist(o,f);
    if(d>FIRE.spreadRange)continue;
    const m=material(o);
    if(!m.fuel)continue;
    /* Downwind is the whole story. A fire crosses a street with the wind behind it and will
       sit against the same gap for twenty minutes without it. */
    let bias=1;
    if(wind.speed>.3){
     const dx=(o.x-f.x)/(d||1),dy=(o.y-f.y)/(d||1);
     const along=(dx*wind.x+dy*wind.y)/wind.speed;
     /* (Living ground) in gusts the wind at the fire, not the battle's mean: a gust passing drives it on, turned a little
        from the mean as it comes (sward.js, one wind field, the gustModel switch); without, as before */
     if(gustOn){const G=CinderSim.Simulation.gustTurn(this,f.x,f.y,this.time,gustRun,gustSalts),gx=wind.x*G[0]-wind.y*G[1],gy=wind.x*G[1]+wind.y*G[0],gs=Math.hypot(gx,gy)||1;
      bias=Math.pow(FIRE.windBias,(dx*gx+dy*gy)/gs)*(1+gs*.06);}
     else bias=Math.pow(FIRE.windBias,along)*(1+wind.speed*.06);
    }
    const chance=FIRE.spreadRate*f.intensity*m.spread*bias*damp(this)*
     Math.max(0,1-d/FIRE.spreadRange)*dt;
    if(this.random()<chance)this.startFire(o.x,o.y,o,'spread from an adjacent fire');
   }
  }
 }
 this.fires=out;
};

/* A burning vehicle is an ignition source for whatever it is parked against. */
P.vehicleFireSpread=function(dt     ){
 if(!this.fires)this.fires=[];
 const burning=[...(this.vehicles||[]),...(this.transports||[])].filter(v=>v&&v.fire>.3);
 for(const v of burning){
  if(this.random()>=FIRE.vehicleIgnition*dt*.12*damp(this))continue;
  const o=this.fireFuelAt(v.x,v.y);
  if(o&&!o.burning&&dist(o,v)<5)this.startFire(o.x,o.y,o,'a burning vehicle beside it');
 }
};

/* ---- what it does to everybody else ------------------------------------------------------------ */

/* Smoke. A fire fills a column with something nobody can see through, and the column drifts.
   Line of sight through it is blocked in the same way the smoke grenades already are. */
/* Heat is an exposure, not a hit.

   `addWound` is the path for a round, a fragment or a blow: every call is a new wound with its own
   vessel rolled, a hit reaction that stops the man for half a second, his route dropped and a jolt
   of suppression. The fire and the thermite called it every frame a man stood in the heat — thirty
   new wounds a second, each one rolled for an artery and bleeding at a real wound's rate — so
   anybody who came within a fire's reach was held where he stood by his own hit reactions and bled
   to death in seconds, with hundreds of wounds on his record. That is not what the model above
   says ("a man on his feet walks out of it").

   A burn is one wound per region that deepens for as long as he stays in the heat. It hurts, which
   is shock; deep enough, it puts him down by the same thresholds as any other injury; it weeps
   fluid slowly rather than bleeding. It does not stop him walking out of it. */
/* The way out of the heat: straight away from it if there is a route there, otherwise the nearest
   reachable ground further from it — a doorway, back the way he came. The straight line out of a
   burning room usually runs into its far wall, and a man who could not route there stood in the
   heat for as long as the fire lasted. */
P.fireEscapeRoute=function(u     ){
 const e=u.fireEscape;if(!e)return[];
 const from=e.from||{x:2*u.x-e.x,y:2*u.y-e.y};
 const d0=dist(u,from),away=CinderDMath.atan2(u.y-from.y,u.x-from.x);
 let route=this.pathTo(u,e);
 if(route.length)return route;
 let tries=0;
 for(const off of [.6,-.6,1.2,-1.2,1.9,-1.9,Math.PI])for(const r of [8,5]){
  const p={x:clamp(u.x+CinderDMath.cos(away+off)*r,2,this.map.w-2),y:clamp(u.y+CinderDMath.sin(away+off)*r,2,this.map.h-2)};
  if(dist(p,from)<d0+2||this.blocked(Math.round(p.x),Math.round(p.y),.3))continue;
  if(++tries>6)return[];
  route=this.pathTo(u,p);
  if(route.length){u.fireEscape={...e,x:p.x,y:p.y};return route;}
 }
 return[];
};
const BURN={weep:.0012,shock:.7,merge:8};
S.burnModel=BURN;
P.addBurn=function(u     ,region     ,severity     ,owner     ){
 if(!u||!u.vitals||u.dead||!(severity>0))return;
 const v=u.vitals;
 let w=(u.wounds||[]).find((x     )=>x.burn&&x.region===region&&!x.treated&&this.time-x.time<BURN.merge);
 if(!w){
  w={region,severity:0,bleed:0,treated:false,cause:'burns',energy:0,time:this.time,burn:true,
   vessel:'capillary',control:0,openedAt:this.time};
  if(this.casualtyStats){
   if(!u.wounds.length)this.casualtyStats.wounded++;
   this.casualtyStats.hitZones[region]=(this.casualtyStats.hitZones[region]||0)+1;
  }
  u.wounds.push(w);
  u.lastHit={region,energy:0,severity,time:this.time};
  /* (One way 7.247) no call to the page's cry here any more: the burn is pain the battle's cry hears (cry.js) */
 }
 const owned=owner!=null?this.entity?.(owner):null;
 u.lastDamageSource={owner,team:owned?owned.team:undefined,kind:'burns'};
 w.severity+=severity;w.time=this.time;
 v[region]+=severity;
 v.shock=clamp(v.shock+severity*BURN.shock,0,1.5);
 w.bleed=BURN.weep*Math.min(w.severity,1.5);
 if(this.refreshBleeding)this.refreshBleeding(u);
 else v.bleed=(u.wounds||[]).reduce((s     ,x     )=>s+(x.treated?0:x.bleed||0),0);
 this.evaluateVitals(u);
};

P.fireBlocksSight=function(a     ,b     ){
 if(!this.fires||!this.fires.length)return false;
 for(const f of this.fires){
  if(f.intensity<.25)continue;
  const r=f.r*FIRE.smokeRatio*f.intensity;
  // Distance from the fire to the segment ab.
  const dx=b.x-a.x,dy=b.y-a.y,l2=dx*dx+dy*dy;
  const t=l2?clamp(((f.x-a.x)*dx+(f.y-a.y)*dy)/l2,0,1):0;
  const px=a.x+dx*t-f.x,py=a.y+dy*t-f.y;
  if(px*px+py*py<r*r)return true;
 }
 return false;
};
P.sight=function(a     ,b     ){
 if(!baseSight.call(this,a,b))return false;
 return !this.fireBlocksSight(a,b);
};

P.step=function(dt     ){
 baseStep.call(this,dt);
 if(this.result)return;
 this.updateFires(dt);
 this.vehicleFireSpread(dt);
 /* Anybody who was told to get out of a fire goes, and it overrides whatever he was doing:
    there is no tactical consideration that outranks being on fire. */
 for(const u of this.units){
  if(!u.fireEscape)continue;
  if(this.time-u.fireEscape.at>4||!u.alive||u.incapacitated){u.fireEscape=null;continue;}
  /* A route that cannot be found is not looked for again every frame. */
  if(!u.path.length&&this.time>=(u.fireRouteAt||0)){
   u.fireRouteAt=this.time+1;
   u.path=this.fireEscapeRoute(u);
   u.intent='Getting clear of the fire';
   u.commitUntil=0;
  }
 }
};

/* A convenience for the interface and for the modes: how much of the field is alight. */
P.fireSummary=function(){
 const fires=this.fires||[];
 let heat=0;for(const f of fires)heat+=f.intensity;
 return{count:fires.length,heat,worst:fires.reduce((a     ,f     )=>f.intensity>(a?.intensity||0)?f:a,null)};
};
})();
