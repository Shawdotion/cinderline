/* GENERATED from src/operations.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Operations 0.3: seeded districts, varied forces, symmetric utility planning. */
(function(root){'use strict';
const {Simulation:S,dist,clamp,segmentBox}=CinderSim,P=S.prototype;
const coreStep=P.step,coreShoot=P.shoot,coreCommand=P.command,coreBlast=P.blast;
P._integrate=CinderSim.integrate;
const ROLES     ={RIFLE:{range:34,speed:180,energy:65,interval:.75,spread:2,move:1},MG:{range:38,speed:180,energy:76,interval:.19,spread:2.3,move:.85},AT:{range:44,speed:34,energy:300,interval:8,spread:1.2,move:.9},MARKSMAN:{range:52,speed:240,energy:88,interval:2.1,spread:.6,move:.95},SCOUT:{range:36,speed:175,energy:53,interval:.7,spread:1.7,move:1.22},MEDIC:{range:28,speed:160,energy:48,interval:.85,spread:2.2,move:1.1},ENGINEER:{range:29,speed:170,energy:58,interval:.65,spread:2,move:1}};
const templates     ={ASSAULT:['RIFLE','RIFLE','MG','AT','MEDIC','RIFLE'],RECON:['SCOUT','SCOUT','MARKSMAN','RIFLE','MEDIC','AT'],SUPPORT:['MG','MG','RIFLE','MARKSMAN','MEDIC','AT'],PIONEER:['ENGINEER','ENGINEER','RIFLE','MG','MEDIC','AT']};
const names=['ALPHA','BRAVO','CHARLIE','DELTA','ECHO','FOXTROT'];
/* (In strength 7.94) The most sections the generator raises a side. It was 32, a battalion, since the field was a
   few hundred metres; a base of a hundred men against an invasion of four hundred is 14 sections against 60, and
   the ground of a kilometre and more holds them. machines-era.js reads the same number for the sides sized by hand. */
const FORCE=S.forceCeilingModel||(S.forceCeilingModel={most:64});
/* (Already fought 7.407) That is what a machine can hope to fight as fast as it happens. A battle fought beforehand has not to keep
   up with anything, and says in its settings how many it may have (most). */
const mostOf=()=>Math.max(FORCE.most,S.settings&&+S.settings.most||0);
class Heap{                constructor(){this.a=[];}push(v     ){let i=this.a.length;this.a.push(v);while(i){const p=(i-1)>>1;if(this.a[p].f<=v.f)break;this.a[i]=this.a[p];i=p;}this.a[i]=v;}pop(){const a=this.a,first=a[0],last=a.pop();if(a.length){let i=0;while(i*2+1<a.length){let j=i*2+1;if(j+1<a.length&&a[j+1].f<a[j].f)j++;if(a[j].f>=last.f)break;a[i]=a[j];i=j;}a[i]=last;}return first;}get length(){return this.a.length;}}
P.setup=function(){this.operationSeed=this.seed;this.map={w:120,h:88};this.gridVersion=0;this.buildings=[];this.zones=[];this.smokes=[];this.squads=[];this.vehicles=[];this.sectorScore=[0,0];this.metrics={healed:0,breaches:0,smokes:0,replans:0,planChanges:0};this.plans={};this.contacts=[[],[]];this.autoplay=false;this.mapStyle=['FACTORY BELT','SHATTERED VILLAGE','RAIL QUARTER','WALLED DISTRICT'][Math.floor(this.random()*4)];this.weather=this.random()<.35?'SNOWFALL':'CLEAR';this.visibility=this.weather==='SNOWFALL'? .83:1;this.flipped=this.random()<.5;this.bases=this.flipped?[111,8]:[8,111];
 this.doctrines=[['MANEUVER','AGGRESSIVE','METHODICAL'][Math.floor(this.random()*3)],['MANEUVER','AGGRESSIVE','METHODICAL'][Math.floor(this.random()*3)]];
 this.roads=[...Array.from({length:3},(_,i)=>({points:[[0,28+i*24],[120,28+i*24]],width:4.5})),...Array.from({length:5},(_,i)=>({points:[[15+i*24,0],[15+i*24,88]],width:4}))];
 this.sectors=[{name:'NORTH',x:58+this.random()*7,y:13+this.random()*5},{name:'CENTER',x:57+this.random()*8,y:41+this.random()*6},{name:'SOUTH',x:58+this.random()*7,y:69+this.random()*6}].map((p,i)=>({...p,id:i,control:0,owner:-1,weight:i===1?1.3:1}));
 for(let row=0;row<3;row++)for(let col=0;col<4;col++){if(this.random()<(this.mapStyle==='WALLED DISTRICT'?.04:this.mapStyle==='SHATTERED VILLAGE'?.18:.10))continue;const x=[27,51,77,100][col]+(this.random()-.5)*3,y=[14,40,65][row]+(this.random()-.5)*3,w=8+this.random()*4,d=8+this.random()*4;this.makeBuilding(x,y,w,d,this.random()<(this.mapStyle==='FACTORY BELT'?.75:.22)?'concrete':'brick');}
 for(let i=0;i<34;i++){const x=19+this.random()*85,y=5+this.random()*78;if(this.buildings.some((b     )=>Math.abs(x-b.x)<b.w/2+2&&Math.abs(y-b.y)<b.d/2+2)||this.sectors.some((p     )=>dist(p,{x,y})<5))continue;const mat=['sand','concrete','wood','steel'][Math.floor(this.random()*4)];this.object(x,y,2+this.random()*3,.7+this.random()*1.2,mat==='steel'?2:1.1+this.random()*.6,mat,mat==='wood'?65:180);}
 // Cover pieces may not seal an objective. Authored building openings remain physical gaps.
 this.objects=this.objects.filter((o     )=>!this.sectors.some((p     )=>Math.abs(o.x-p.x)<o.w/2+3&&Math.abs(o.y-p.y)<o.d/2+3));this.objects.forEach((o     ,i     )=>o.id=i);
 for(let i=0;i<9;i++)this.zones.push({id:i,x:17+this.random()*87,y:4+this.random()*80,r:3+this.random()*3,type:i%3===0?'grove':i%3===1?'rubble':'mud'});
 this.rebuildSpatial();
 const count=clamp(Math.max(S.settings?.squads||4,S.settings?.mode==='survival'?Math.ceil((S.settings.survivors||6)/6):0),3,mostOf());for(let team=0;team<2;team++)for(let i=0;i<count;i++){const type=Object.keys(templates)[Math.floor(this.random()*4)],roles=[...templates[type]];if(this.random()<.5)roles.push(this.random()<.5?'RIFLE':'SCOUT');if(this.random()<.25)roles.push('RIFLE');const y=10+i*(68/(count-1)),key=team?'RED '+(i+1):(names[i]||'GROUP '+(i+1)),squad={key,team,type,initial:roles.length,index:i,aggression:.7+this.random()*.6,flankSign:this.random()<.5?-1:1};this.squads.push(squad);roles.forEach((role,j)=>{const u=this.soldier(this.units.length,team,this.bases[team]+(j%3-1)*1.6,y+Math.floor(j/3)*1.6+(j%3===1?.8:0),role,key);u.role=role;u.squadType=type;u.cooldown=1+this.random()*2;u.think=this.random()*.6;u.medical=45;u.charges=2;u.smokeCharges=1;u.cooldownPlan=0;this.units.push(u);});}
 /* What armour is attached, if any.

    A main battle tank is not a standard attachment to a company action, and giving both sides
    one every single time made every engagement the same engagement: whoever got their tank
    into a firing position first won, and the infantry fight underneath it stopped mattering.
    Tanks are now the exception rather than the default.

    'auto' rolls it from the operation seed: most operations are infantry with their own
    carriers, a quarter have armour attached. When armour IS attached both sides get it, because
    an operation where one side has a tank and the other has nothing is not a battle, it is a
    demonstration, and it is most of where one-sided results were coming from. */
 const armourSetting=S.settings?.armour||'auto';
 /* Rolled on its own stream, derived from the operation seed. Taking a draw from the combat
    random here would shift every later draw in the operation, so two builds of the game would
    disagree about what seed 554 means. */
 const armourRoll=((Math.imul((this.operationSeed||1)^0x2545f491,2654435761)>>>0)%1000)/1000;
 const armour=armourSetting==='auto'?(armourRoll<.25?'full':'carriers'):armourSetting;
 this.armourLevel=armour;
 /* ...unless a side has its own (The draw 7.11: `settings.sides[team].armour`). The opening's draw does it on
    purpose: a tank on one side and none on the other is the demonstration this comment warns of, and the draw offers
    it as one, for the side without armour to fight with what it has. */
 const sidesSet=S.settings&&S.settings.sides;
 const armourOf=(team     )=>{const o=sidesSet&&sidesSet[team];return o&&o.armour!=null?o.armour:armour;};
 /* ...and a side can go without wheels (`transport: 'none'`): the draw sends the Foundry on foot, as every Foundry card on
    the Play screen does (play-hub.js BARE). */
 const wheelsOf=(team     )=>{const o=sidesSet&&sidesSet[team];return!(o&&o.transport==='none');};
 /* Which modes field the wheeled vehicles at all, and how often.

    Handing every operation a utility vehicle and a reconnaissance vehicle per side was an
    incidental consequence of adding the classes rather than a decision, and it measurably
    changed the battle: two more vehicle-sized objects a side alter the cover geometry enough to
    push the closest approach between the two forces from about thirty metres out to forty-six,
    even with the utility vehicle unarmed. Transport belongs in some operations and not others,
    so it is drawn per operation from its own hash of the seed — independent of the armour roll,
    and deterministic, because a random draw here would shift every later draw in the operation
    and two builds would disagree about what seed 554 means. */
 const mode=S.settings?.mode||this.mode||'skirmish';
 const wheeled=!['economy','survival','sandbox'].includes(mode);
 /* DISTRICT CONTROL is the tactical operation — the default one, the one the campaign fights,
    and the one every generated district is. A company holding or taking a district arrives in
    its own transport: the Mule is not a special event there, it is what the company owns. So
    in that mode the presence of a utility vehicle is not a coin flip at all. What the seed
    decides is how much MORE than one there is — a second Mule, the gun truck, the
    reconnaissance vehicle — which is the part that should vary, because that is the part that
    changes how the operation is fought rather than whether anybody can be driven anywhere.

    Everywhere else the old draw stands: the economy modes budget their own force, the siege
    modes are a position rather than a manoeuvre, and a seeded draw is right for them. */
 const district=wheeled&&mode==='skirmish';
 const transportRoll=((Math.imul((this.operationSeed||1)^0x9e3779b9,2246822519)>>>0)%1000)/1000;
 /* How much wheeled transport is on the field, which the player can now state rather than
    only receive. It used to be a seed draw alone, and it was gated behind the ARMOUR setting
    as well — so an operation with no tanks had no lorries either, which is backwards: a
    utility vehicle is not armour, it is the thing you use INSTEAD of armour. Turning armour
    off and expecting to be driven forward got you a walk. */
 const transportSetting=S.settings?.transport||'seeded';
 const allow=wheeled&&transportSetting!=='none';
 const seeded=transportSetting==='seeded';
 const hasTransport=allow&&(seeded?(district||transportRoll<.45):true);
 /* A second Mule is a whole section carried rather than half of one, so it is the difference
    between transport being a curiosity and transport being a plan. In a district it comes up
    about a third of the time; elsewhere it is still only on the full setting. */
 const secondMule=allow&&(transportSetting==='full'||(district&&seeded&&transportRoll<.34));
 const hasGunTruck=allow&&(seeded?transportRoll<(district?.28:.15):transportSetting==='full');
 const hasRecce=allow&&(transportSetting==='full'||
  (seeded&&(district?transportRoll>.8:armour==='full'&&transportRoll>.72)));
 /* Index what has been built before asking where a vehicle fits. `blocked` reads the spatial
    grid, the grid is only rebuilt at the end of setup, and until it is it still describes the
    empty map — so every clearance test during vehicle placement was answered against a field
    with no buildings on it, and said yes to points inside them. */
 this.rebuildSpatial();
 for(let team=0;team<2;team++){const x=this.bases[team]<60?11:109,angle=this.bases[team]>60?Math.PI:0;
  const y0=clamp(this.map.h*.58,10,this.map.h-10);
  const place=(key     ,at2     ,id     )=>this.makeVehicle(team,key,
   {...this.vehicleSlot(at2,S.vehicleClasses[key]?.navRadius||1.6,S.vehicleClasses[key]),angle:at2.angle??angle},id);
  if(armourOf(team)!=='none')place('carrier',{x,y:51,angle},team?'red-armor':'tank');
  if(armourOf(team)==='full')place('tank',{x:x+(angle?6:-6),y:59,angle},team?'red-basilisk':'blue-basilisk');
  /* Wheeled transport, which every operation has and none of them fielded. A utility vehicle
     carries four men and stops nothing, so it changes the shape of an advance completely: you
     can put a section two hundred metres forward in fifteen seconds and lose all four of them
     to one burst if you put it somewhere stupid. A reconnaissance vehicle comes with the full
     package because seeing further is the thing the rest of the force cannot do. */
  /* Not in the modes that budget their own force. Economy and survival start each side with a
     fixed establishment they then have to pay to grow, and handing them three free vehicles put
     them over their own population cap before the first purchase — which showed up as a
     production queue that refused everything with "build a depot for more capacity". */
  /* Inside the map, always. Offsetting from the baseline put a vehicle on x=0 and another on
     the far edge, and a vehicle spawned outside the playing area is not in the battle. */
  const at=(dx     ,dy     )=>({x:clamp(x+(angle?-dx:dx),6,this.map.w-6),
                      y:clamp(y0+dy,6,this.map.h-6),angle});
  if(hasTransport&&wheelsOf(team)){
   /* Empty. A vehicle at a start line is waiting to be loaded, and one that spawns full of
      four men nobody asked for is a vehicle the player can never use: `mountUp` answered
      "Mule is full" every single time it was tried. */
   /* `clearSeats` belongs to occupants.js, which several of the older test harnesses do not
      load — this file must not assume the whole stack is present. */
   const empty=(v     )=>{this.clearSeats?.(v);return v;};
   empty(place('utility',at(5,-8),team?'red-mule':'blue-mule'));
   /* Two of them is a whole section carried rather than half of one, which is the difference
      between transport being a curiosity and transport being a plan. */
   if(secondMule)empty(place('utility',at(2,-16),team?'red-mule-2':'blue-mule-2'));
   if(hasGunTruck)empty(place('guntruck',at(9,-14),team?'red-jackal':'blue-jackal'));
  }
  if(hasRecce&&wheelsOf(team))place('recce',at(-11,16),team?'red-merlin':'blue-merlin');}
 /* No aid post is built before the battle any more (Field Kit 3.1). A company does not find a brick
    first-aid building waiting for it on every piece of ground it fights over: its medics put one up —
    a tent, behind the line, out of sight — when there is time or when there are casualties, and until
    then the wounded are brought to a collection point (field-medicine.js). */
 this.rebuildSpatial();
 this.tank=this.vehicles[0]||null;this.building=this.buildings[0];this.operationLimit=360;this.log('NEW OPERATION',`${this.mapStyle} · Seed ${this.operationSeed} · ${this.units.length} infantry. Capture and hold sectors.`);
};
/* Somewhere a vehicle will actually fit, and can actually drive out of.

   Vehicle spawn points were arithmetic: a baseline, an offset, a clamp to the map. Nothing ever
   asked whether the point was inside a building, and about a third of every vehicle fielded —
   across every class — started either wedged in a wall or in a pocket with no route out of it.
   Since the ordered-movement integrator does not test for obstructions either, such a vehicle
   simply never went anywhere, which is what "the Mule cannot be used" actually was.

   Searched as a spiral outward from where the vehicle was wanted, so it still starts roughly
   where the operation intended. A candidate has to be clear for the hull AND have most of a
   ring around it clear, because a slot that is technically free inside a courtyard is a slot
   the vehicle spends the battle in. */
P.vehicleSlot=function(want     ,radius     ,size     ){
 const r=radius||1.6,w=this.map.w,h=this.map.h;
 /* (Lie of the land 7.61) and on ground it stands on square, facing the way it starts (ai-vehicles.js hullStands):
    the carriers' and tanks' starts lie at the road's edge, and once the road had its ditch a carrier began the battle
    with one track in it, rolled 5 to 10 degrees, and a Basilisk over a drain 1.5 m deep (six battles: 5 of 18 starts
    with a ditch or a bank under the hull, 3 of 18 on the ground before) */
 const hull=size&&this.hullStands?{w:size.w,d:size.d,angle:want.angle||0}:null;
 const fits=(x     ,y     )=>{
  if(x<r+2||y<r+2||x>w-r-2||y>h-r-2)return false;
  if(this.blocked(x,y,r,true))return false;
  if(hull&&!this.hullStands(hull,{x,y}))return false;
  let open=0;
  for(let a=0;a<8;a++){
   const t=a*Math.PI/4;
   if(!this.blocked(x+CinderDMath.cos(t)*r*2.2,y+CinderDMath.sin(t)*r*2.2,r,true))open++;
  }
  return open>=6;
 };
 /* And it has to be somewhere the vehicle can drive OUT of. Fitting is not enough: a courtyard
    with one gateway the hull does not fit through is a fitting slot and a useless one. Route
    checks are the expensive part, so only the candidates that already fit are tested and only
    the first few of those. */
 const centre={x:w/2,y:h/2};
 let budget=6,fallback     =null;
 const usable     =(x     ,y     )=>{
  if(!fits(x,y))return false;
  if(budget<=0)return true;
  budget--;
  const probe={x,y,navRadius:r};
  if(this.pathTo(probe,centre,true).length)return true;
  if(!fallback)fallback={x,y};
  return false;
 };
 if(usable(want.x,want.y))return{...want};
 for(let ring=1;ring<=16;ring++){
  const step=ring*2.4;
  for(let a=0;a<12;a++){
   const t=a*Math.PI/6+ring*.4;
   const p={x:want.x+CinderDMath.cos(t)*step,y:want.y+CinderDMath.sin(t)*step};
   if(usable(p.x,p.y))return{...want,x:p.x,y:p.y};
  }
 }
 /* Nothing with a proven route: take the best thing that at least fits. */
 return fallback?{...want,...fallback}:{...want};
};

P.makeBuilding=function(x     ,y     ,w     ,d     ,material     ){const b={id:this.buildings.length,x,y,w,d,material};this.buildings.push(b);const wall=(...args       )=>{const o=this.object(...args);o.building=b.id;return o;};
 // North/south doors; west door; east window. Heights agree with shooting geometry.
 for(const sign of [-1,1]){const length=(w-2.4)/2;for(const side of [-1,1])wall(x+side*(w/4+.6),y+sign*d/2,length,.55,2.6+this.random()*.7,material,180);}
 const length=(d-2.4)/2;for(const sign of [-1,1])wall(x-w/2,y+sign*(d/4+.6),.55,length,2.8,material,190);
 for(const sign of [-1,1])wall(x+w/2,y+sign*(d/4+.65),.55,(d-2.6)/2,3.1,material,190);
 wall(x+w/2,y,.55,2.6,.95,material,100);wall(x+w/2,y,.55,2.6,.9,material,100,2.2);
 // Some compounds have opposing firing windows and an interior partition with a doorway.
 if(this.random()<.5){wall(x-w/2,y,.55,2.4,.95,material,100);wall(x-w/2,y,.55,2.4,.8,material,100,2.2);}
 if(this.random()<.5){const segment=(d-2.8)/2;for(const sign of [-1,1])wall(x,y+sign*(d/4+.7),.45,segment,1.8+this.random()*.7,material,130);}
 if(this.random()<.55){wall(x-1,y+2,2,.7,1.1,'wood',55);wall(x+2,y-2,1.5,1,1.3,'wood',55);}
};
/* Uniform 6 m grid, stored as one flat array of buckets. The previous Map keyed by "x,y"
   strings cost a string build plus a hash on every cell probe, and line-of-sight probes the
   grid tens of thousands of times a second. Cell indices are deliberately NOT clamped: a
   probe that walks off the grid simply finds no bucket, which keeps ray traversal honest
   for projectiles that leave the map. */
P.GRID_CELL=6;P.GRID_PAD=2;
P.cellIndex=function(x     ,y     ){const gx=Math.floor(x/this.GRID_CELL)+this.GRID_PAD,gy=Math.floor(y/this.GRID_CELL)+this.GRID_PAD;return gx<0||gy<0||gx>=this.gridW||gy>=this.gridH?-1:gy*this.gridW+gx;};
/* ---- the grid brought up to date, not built again (Engine 6.0) ----------------------------------------------

   Every blast built the grid again from nothing (P.blast below), and so did the check every sixty steps (a second
   at sixty a second, two at thirty) for cover knocked down in between (P.step): at 2 km that is 58,700 objects put into 84,000 cells, about 45 ms, a hitch on
   every grenade and every shell. A blast changes a few dozen of them. The grid now keeps, for each object, whether
   it was put in and the box and cells it was put in for, and the next call looks only for what has changed since:
   an object that has died, or come back (trees.js stands a tree up again after a shell), one moved or cut to
   another size into other cells (a hedge a tank has driven through), one added. A cell that changes is copied
   before it is changed and the grid itself is a new array whenever a cell changes, so whoever holds the old one still
   holds the old one, as before ((Only what changed 7.346) where no cell changes, the grid is the one it was: a panel of
   fence a hull shoves a few centimetres along stays in its cells, and the array that holds them is the same array
   with the same lists); and every cell ends up holding exactly what a build from nothing gives it, in the same order,
   which is the order of this.objects. Whatever it cannot follow (a new list of objects, one taken out of the
   middle of the list, the same object in it twice, the map another size) and the grid is built from nothing, the
   way it always was. The version still goes up on every call, so what is worked out from the grid (routes, the
   ground a section knows, the light) is worked out again exactly when it was. SPATIAL.check (the tests) builds a
   grid from nothing as well after every call kept up to date, and stops on any difference. */
const SPATIAL={check:false,incremental:true,built:0,kept:0,checked:0};S.spatialModel=SPATIAL;
/* (Only what changed 7.346) how many versions' changes the grid keeps for the sight field (S.gridDelta, below) */
const DELTAS=16;
/* (Boxes that turn 7.65) A box's half-widths along world x and y: its own w/2 and d/2, or for a turned box those of the
   square round it (sim.js boxHalfX, boxHalfY); a recorded box's from its recorded w, d and yaw. */
const BHX=CinderSim.boxHalfX,BHY=CinderSim.boxHalfY,BNEAR=CinderSim.boxNear,HREC={w:0,d:0,yaw:0};
const recHX=(w     ,d     ,yaw     )=>{if(!yaw)return w/2;HREC.w=w;HREC.d=d;HREC.yaw=yaw;return BHX(HREC);},recHY=(w     ,d     ,yaw     )=>{if(!yaw)return d/2;HREC.w=w;HREC.d=d;HREC.yaw=yaw;return BHY(HREC);};
/* The cells an object goes in: x0,x1,y0,y1 into r at k, or 0,-1,0,-1 for none. Exactly the loop bounds below. */
const gridBox=(o     ,C     ,pad     ,GW     ,GH     ,r     ,k     )=>{const hx=BHX(o),hy=BHY(o),x0=Math.max(0,Math.floor((o.x-hx)/C)+pad),x1=Math.min(GW-1,Math.floor((o.x+hx)/C)+pad),
 y0=Math.max(0,Math.floor((o.y-hy)/C)+pad),y1=Math.min(GH-1,Math.floor((o.y+hy)/C)+pad);
 if(x0<=x1&&y0<=y1){r[k]=x0;r[k+1]=x1;r[k+2]=y0;r[k+3]=y1;}else{r[k]=0;r[k+1]=-1;r[k+2]=0;r[k+3]=-1;}};
const gridRoom=(G     ,n     )=>{if(n<=G.reg.length)return;const m=Math.max(n,G.reg.length*2);
 const reg=new Uint8Array(m),raw=new Float64Array(4*m),rect=new Int32Array(4*m),ry=new Float64Array(m),zh=new Float64Array(4*m);reg.set(G.reg);raw.set(G.raw);rect.set(G.rect);ry.set(G.ry);zh.set(G.zh);G.reg=reg;G.raw=raw;G.rect=rect;G.ry=ry;G.zh=zh;};
/* (Only what changed 7.346) What the sight field's kept boxes read of a structure besides the cells it is in (sim-fastpath.ts
   kept): its z and h, its yaw as it stands (none is not 0 to it) and a hull's angle (S.boxYaw); none and null each a
   number of its own, so that a change between them is seen. Four to a structure in G.zh, as it was put in. */
const ZH_NONE=-1.5e308,ZH_NULL=-1.4e308;
const zhKey=(v     )=>v===undefined?ZH_NONE:v===null?ZH_NULL:v;
function zhWrite(Z     ,k     ,o     ){Z[k]=zhKey(o.z);Z[k+1]=zhKey(o.h);Z[k+2]=zhKey(o.yaw);Z[k+3]=zhKey(o.angle);}
/* Bring G's grid up to date with the objects as they are now. False, having changed nothing, if it cannot. */
/* moved (Living 1: a list, or null): the box each changed structure was put in and the box it is put in now. */
/* (7.346) G.delta: where no cell changed, the structures whose box may have (those moved within their own cells, and
   those raised, lowered or turned in place: `shaped`, not otherwise a change to the grid); null where a cell changed. */
function gridUpdate(sim     ,G     ,moved     ){
 const objs=G.objs,n=G.n,N=objs.length,list=G.list,reg=G.reg,raw=G.raw,rect=G.rect,zh=G.zh,r=G.tmp,C=G.C,pad=G.pad,GW=G.GW,GH=G.GH;
 if(N<n)return false;
 const ch=[],shaped=[];let ordered=false;
 for(let i=0;i<n;i++){const o=objs[i];if(o!==list[i])return false;
  if(o.hp>0){
   if(reg[i]!==1){ch.push(i);ordered=true;continue;}
   const k=4*i,yaw=o.yaw;
   if(o.x===raw[k]&&o.y===raw[k+1]&&o.w===raw[k+2]&&o.d===raw[k+3]&&(yaw||0)===G.ry[i]){
    if(zh[k]!==zhKey(o.z)||zh[k+1]!==zhKey(o.h)||zh[k+2]!==zhKey(yaw)||zh[k+3]!==zhKey(o.angle))shaped.push(i);
    continue;}
   gridBox(o,C,pad,GW,GH,r,0);ch.push(i);
   if(r[0]!==rect[k]||r[1]!==rect[k+1]||r[2]!==rect[k+2]||r[3]!==rect[k+3])ordered=true;
  }else if(reg[i]===1)ch.push(i);
 }
 for(let i=n;i<N;i++){const o=objs[i];if(o==null)return false;if(o.hp>0)ch.push(i);}
 /* An object going into a cell among those already there goes in at its place in this.objects. */
 if(ordered){let pos=G.pos;if(!pos){pos=G.pos=new Map();G.posN=0;}
  for(let i=G.posN;i<N;i++){const o=objs[i];if(pos.has(o))return false;pos.set(o,i);}G.posN=N;}
 for(let i=n;i<N;i++)list.push(objs[i]);
 gridRoom(G,N);
 const R=G.reg,W=G.raw,B=G.rect,RY=G.ry,Z=G.zh,pos=G.pos,fresh     =new Set();
 for(let q=0;q<shaped.length;q++)zhWrite(Z,4*shaped[q],objs[shaped[q]]);
 /* (7.346) the grid copied when its first cell changes, not before */
 let cells     =null;
 const cell=(c     )=>{if(cells===null)cells=sim.cells.slice();if(!fresh.has(c)){fresh.add(c);const l=cells[c];cells[c]=l?l.slice():[];}return cells[c];};
 for(let q=0;q<ch.length;q++){const i=ch[q],o=objs[i],k=4*i,alive=o.hp>0,was=i<n&&R[i]===1;
  if(moved){if(was){const hx=recHX(W[k+2],W[k+3],RY[i]),hy=recHY(W[k+2],W[k+3],RY[i]);moved.push(W[k]-hx,W[k+1]-hy,W[k]+hx,W[k+1]+hy);}if(alive){const hx=BHX(o),hy=BHY(o);moved.push(o.x-hx,o.y-hy,o.x+hx,o.y+hy);}}
  if(alive)gridBox(o,C,pad,GW,GH,r,0);else{r[0]=0;r[1]=-1;r[2]=0;r[3]=-1;}
  const ox0=was?B[k]:0,ox1=was?B[k+1]:-1,oy0=was?B[k+2]:0,oy1=was?B[k+3]:-1;
  for(let gx=ox0;gx<=ox1;gx++)for(let gy=oy0;gy<=oy1;gy++){
   if(gx>=r[0]&&gx<=r[1]&&gy>=r[2]&&gy<=r[3])continue;
   const l=cell(gy*GW+gx),j=l.indexOf(o);if(j>=0)l.splice(j,1);}
  for(let gx=r[0];gx<=r[1];gx++)for(let gy=r[2];gy<=r[3];gy++){
   if(gx>=ox0&&gx<=ox1&&gy>=oy0&&gy<=oy1)continue;
   const l=cell(gy*GW+gx);
   if(i>=n)l.push(o);
   else{let lo=0,hi=l.length;while(lo<hi){const m=(lo+hi)>>1;if(pos.get(l[m])<i)lo=m+1;else hi=m;}l.splice(lo,0,o);}}
  R[i]=alive?1:0;
  if(alive){W[k]=o.x;W[k+1]=o.y;W[k+2]=o.w;W[k+3]=o.d;RY[i]=o.yaw||0;B[k]=r[0];B[k+1]=r[1];B[k+2]=r[2];B[k+3]=r[3];zhWrite(Z,k,o);}
 }
 /* A cell left with nothing in it has no list, as in a grid built from nothing. */
 if(cells!==null){for(const c of fresh)if(!cells[c].length)cells[c]=undefined;G.cells=sim.cells=cells;}
 G.n=N;G.delta=cells===null?(shaped.length?ch.concat(shaped):ch):null;
 return true;
}
/* The grid built from nothing, compared cell by cell with the one kept up to date. */
function gridCheck(sim     ){
 const C=sim.GRID_CELL,pad=sim.GRID_PAD,GW=sim.gridW,GH=sim.gridH,want=new Array(GW*GH),got=sim.cells;
 for(const o of sim.objects)if(o.hp>0){
  const hx=BHX(o),hy=BHY(o),x0=Math.floor((o.x-hx)/C)+pad,x1=Math.floor((o.x+hx)/C)+pad,y0=Math.floor((o.y-hy)/C)+pad,y1=Math.floor((o.y+hy)/C)+pad;
  for(let gx=Math.max(0,x0);gx<=Math.min(GW-1,x1);gx++)for(let gy=Math.max(0,y0);gy<=Math.min(GH-1,y1);gy++){
   const i=gy*GW+gx;(want[i]||(want[i]=[])).push(o);}}
 if(got.length!==want.length)throw new Error('spatial grid: '+got.length+' cells where a fresh build has '+want.length);
 for(let i=0;i<want.length;i++){const a=want[i],b=got[i];if(a===undefined&&b===undefined)continue;
  if(!a||!b||a.length!==b.length||a.some((o     ,j     )=>o!==b[j]))throw new Error('spatial grid: cell '+i+' differs from a fresh build');}
 const G=sim._grid,objs=sim.objects;if(G.n!==objs.length)throw new Error('spatial grid: a record of '+G.n+' objects for '+objs.length);
 for(let i=0;i<objs.length;i++)if(G.reg[i]!==(objs[i].hp>0?1:0))throw new Error('spatial grid: object '+i+' recorded as '+(G.reg[i]?'standing':'down'));
 SPATIAL.checked++;
}
/* Living 1 (the spine): the switches of the living stage are listed here, the first of its files to load, so that a file
   anywhere in index.html can add its own (living.js's contract: S.livingSwitches.push('name'), each S[name].on). */
S.livingSwitches=S.livingSwitches||[];
const livingSwitch=(n     )=>{if(!S.livingSwitches.includes(n))S.livingSwitches.push(n);};
/* ---- Living 1: edits to the world are regional (LIVING-PLAN §2.8) -------------------------------------------------

   Every grid edit was a whole-map event: the version went up, and whatever was keyed on it (the light raster and every
   lit light, power.js; the horde's walkable raster, zombies.js) was worked out again for the whole map. A sofa dragged
   across a doorway at night would have re-baked every light of the district: 0.25 s on a 360 m village, 3.5 s on a
   grown 1 km window (design-work/living/critic-feasibility/light-results.txt). Now the battle keeps a record of what
   changed, where, and a cache that knows what it reads can work out again only what lies in those boxes.

   THE RECORD. Once something asks for it (gridMark, below: a cache marking where it is up to), the battle records
   where things change, two ways:
   - each rebuildSpatial that keeps the grid up to date (gridUpdate) hands over what it moved: every structure that went
     down, came back, or moved or changed size, as the box it was put in and the box it is put in now. That costs
     nothing for the structures that did not change, which is nearly all of them (a blast changes a few dozen);
   - each mark compares every structure with a copy of what it was at the last mark (x, y, w, d, z, h, crush, and
     whether it stands, is a wreck, was taken out by the editor, can be climbed) and records the boxes of those that
     differ ('drift'): a structure lowered in place, or one that burnt down between the sixty-step checks before the
     grid caught up with it. Every change between two marks of a cache is caught by one or the other.
   The boxes go into a ring, this._edits.ring, as {seq, version, kind, x0, y0, x1, y1} in metres: the shape of 6.2's
   edit log (P.worldEdit, PLAN-62 §4.1), so E0 carries it. Anything the record cannot follow (a grid built from nothing:
   the list of structures made again or cut in the middle, the map another size; the version raised by somebody other
   than rebuildSpatial, as country.js and waters.js do) is a 'whole' entry, and every cache rebuilds whole, as before.

   THE RULE FOR A CACHE. Take a mark (P.gridMark) when you read the world, and keep it. Next time, ask
   P.gridEditsSince(mark): null means work it all out again; otherwise the boxes are everything that changed what a
   structure is since you read it, and anything outside them reads the same. Boxes are the structures' own: add the
   reach of whatever you compute (a man's clearance, a light's reach). Exact by construction: only what the boxes
   cannot have changed is kept, and the tests compare with a whole rebuild (S.gridRegions.check here, S.lightFastModel
   .check in power.js). Nothing the battle reads is changed by the record, so battles are 6.1's to the bit whether it
   runs or not (proofall.cjs with the switches on). S.gridRegions.on false: no record, no batching, every cache whole.
   Cost (UPDATE-LIVING-1.md): a mark is one pass over the structures; a rebuild only what it changed. */
const EDITS={on:true,check:false,ring:4096,merge:1,
 stats:{records:0,marks:0,boxes:0,whole:0,regional:0,full:0,cells:0}};
S.gridRegions=EDITS;livingSwitch('gridRegions');
/* The copy: eight numbers a structure (x, y, w, d, z, h, crush, yaw: z, crush and yaw as their readers take them,
   missing as 0) and its flags. (Boxes that turn 7.65: the yaw, and a turned box's square round it.) */
const ED_F=8;
const edFlags=(o     )=>(o.hp>0?1:0)|(o.wreck?2:0)|(o.editorRemoved?4:0)|(o.climb?8:0);
function edWrite(E     ,i     ,o     ){const k=ED_F*i,a=E.at;a[k]=o.x;a[k+1]=o.y;a[k+2]=o.w;a[k+3]=o.d;a[k+4]=o.z||0;a[k+5]=o.h;a[k+6]=o.crush||0;a[k+7]=o.yaw||0;E.fl[i]=edFlags(o);}
function edRoom(E     ,n     ){if(n<=E.cap)return;const m=Math.max(n,E.cap*2,64),at=new Float64Array(ED_F*m),fl=new Uint8Array(m);
 if(E.at){at.set(E.at);fl.set(E.fl);}E.at=at;E.fl=fl;E.cap=m;}
function edPush(sim     ,E     ,kind     ,x0     ,y0     ,x1     ,y1     )     {
 const e={seq:++E.seq,version:sim.gridVersion,kind,x0,y0,x1,y1};E.ring.push(e);EDITS.stats.boxes++;
 if(kind==='whole'){E.whole=e.seq;EDITS.stats.whole++;}
 if(E.ring.length>EDITS.ring){const cut=E.ring.length-(EDITS.ring>>1);E.ring.splice(0,cut);}
 E.first=E.ring.length?E.ring[0].seq:E.seq+1;
 return e;
}
/* Everything afresh: a copy of every structure, and a 'whole' entry. */
function edFresh(sim     ,E     ,why     ){
 const objs=sim.objects||[],N=objs.length;
 E.objs=objs;E.list=objs.slice();E.n=N;edRoom(E,N);
 for(let i=0;i<N;i++)edWrite(E,i,objs[i]);
 E.seen=sim.gridVersion;E.mw=sim.map?.w;E.mh=sim.map?.h;E.C=sim.GRID_CELL;
 edPush(sim,E,'whole',-Infinity,-Infinity,Infinity,Infinity).why=why;
}
/* The boxes of a call (x0, y0, x1, y1 in a flat list), joined where they touch (within EDITS.merge metres), then
   recorded. A box that is not a number and the call is recorded whole. */
function edRecord(sim     ,E     ,kind     ,b     ){
 let n=b.length>>2;if(!n)return;
 for(let i=0;i<b.length;i++)if(b[i]!==b[i]){edFresh(sim,E,'a box that is not a number');return;}
 if(n>256){let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(let i=0;i<b.length;i+=4){x0=Math.min(x0,b[i]);y0=Math.min(y0,b[i+1]);x1=Math.max(x1,b[i+2]);y1=Math.max(y1,b[i+3]);}
  b=[x0,y0,x1,y1];n=1;}
 const m=EDITS.merge,live=new Uint8Array(n).fill(1);
 for(let again=true;again;){again=false;
  for(let i=0;i<n;i++)if(live[i])for(let j=i+1;j<n;j++)if(live[j]){
   const p=4*i,q=4*j;
   if(b[p]>b[q+2]+m||b[q]>b[p+2]+m||b[p+1]>b[q+3]+m||b[q+1]>b[p+3]+m)continue;
   b[p]=Math.min(b[p],b[q]);b[p+1]=Math.min(b[p+1],b[q+1]);b[p+2]=Math.max(b[p+2],b[q+2]);b[p+3]=Math.max(b[p+3],b[q+3]);
   live[j]=0;again=true;}}
 for(let i=0;i<n;i++)if(live[i])edPush(sim,E,kind,b[4*i],b[4*i+1],b[4*i+2],b[4*i+3]);
}
/* A mark's half: every structure against its copy; the boxes of those that differ (where it was joined with where it
   is), the copy brought up to date; false if the list is not the list it was. */
function edDiff(sim     ,E     ){
 const objs=sim.objects||[],N=objs.length;
 if(E.objs!==objs||N<E.n||E.mw!==sim.map?.w||E.mh!==sim.map?.h||E.C!==sim.GRID_CELL)return false;
 const b=[],at=E.at,fl=E.fl,list=E.list;
 for(let i=0,k=0;i<E.n;i++,k+=ED_F){const o=objs[i];if(o!==list[i])return false;
  const x=o.x,y=o.y,w=o.w,d=o.d,f=(o.hp>0?1:0)|(o.wreck?2:0)|(o.editorRemoved?4:0)|(o.climb?8:0);
  if(at[k]===x&&at[k+1]===y&&at[k+2]===w&&at[k+3]===d&&at[k+5]===o.h&&at[k+4]===(o.z||0)&&at[k+6]===(o.crush||0)&&at[k+7]===(o.yaw||0)&&fl[i]===f)continue;
  const ohx=recHX(at[k+2],at[k+3],at[k+7]),ohy=recHY(at[k+2],at[k+3],at[k+7]),hx=BHX(o),hy=BHY(o);
  b.push(Math.min(at[k]-ohx,x-hx),Math.min(at[k+1]-ohy,y-hy),Math.max(at[k]+ohx,x+hx),Math.max(at[k+1]+ohy,y+hy));
  edWrite(E,i,o);
 }
 for(let i=E.n;i<N;i++){const o=objs[i];if(o==null)return false;list.push(o);edRoom(E,i+1);edWrite(E,i,o);const hx=BHX(o),hy=BHY(o);b.push(o.x-hx,o.y-hy,o.x+hx,o.y+hy);}
 E.n=N;
 return b;
}
/* rebuildSpatial's half, after the version is raised (so the boxes carry the new one): what gridUpdate moved, or a
   whole entry if the grid was built from nothing or the version was raised elsewhere since. */
function edAfterRebuild(sim     ,E     ,moved     ){
 if(!moved||sim.gridVersion!==E.seen+1){edFresh(sim,E,moved?'version raised elsewhere':'grid built from nothing');return;}
 E.seen=sim.gridVersion;edRecord(sim,E,'grid',moved);EDITS.stats.records++;
}
/* Where a cache is up to: everything that has changed since the last record is recorded now, and the number of the
   last entry is handed back. Null with the switch off. */
P.gridMark=function(){
 if(!EDITS.on)return null;
 let E=this._edits;
 if(!E){E=this._edits={objs:null,list:null,n:0,at:null,fl:null,cap:0,seen:0,mw:0,mh:0,C:0,seq:0,ring:[],whole:0,first:1};edFresh(this,E,'first mark');}
 else{const b=this.gridVersion===E.seen?edDiff(this,E):false;
  if(b)edRecord(this,E,'drift',b);else edFresh(this,E,this.gridVersion!==E.seen?'version raised elsewhere':'the list of structures changed');}
 EDITS.stats.marks++;
 return E.seq;
};
/* Every box recorded since the mark, oldest first; null if a cache must work everything out again (no mark, a whole
   entry since, or the ring has moved past it). */
P.gridEditsSince=function(mark     ){
 const E=this._edits;
 if(!EDITS.on||!E||mark==null||mark<E.whole||mark<E.first-1)return null;
 const r=E.ring;let i=r.length;while(i>0&&r[i-1].seq>mark)i--;
 return r.slice(i);
};
/* An edit made by the living code that is not a change to a structure (a door's state, a fire, a breach): recorded
   as a box, and the grid rebuilt with the step's other edits (living.js, requestGridRebuild). */
P.gridEdit=function(kind     ,x0     ,y0     ,x1     ,y1     ){
 const E=this._edits;
 if(EDITS.on&&E)edPush(this,E,String(kind||'edit'),Math.min(x0,x1),Math.min(y0,y1),Math.max(x0,x1),Math.max(y0,y1));
 if(this.requestGridRebuild)this.requestGridRebuild();else this.rebuildSpatial();
};
/* ---- The falls (Clear air 7.174): which structures stopped standing, kept once for the whole battle --------------

   Three readers each walked every structure to find the few that had come down: the gore layer every picture (the
   rubble of a wall that gives out, gore-fx.js), the trees every sixth step (a trunk out of strength falls, trees.js),
   and the step every sixtieth (the grid rebuilt when the count of the dead moved, below). On a village of a few
   thousand structures that was nothing. On the 172's field, four kilometres square with 373,172 structures (254,000
   of them tree trunks), the gore walk alone took 29 ms of every picture and held the game at 19 pictures a second,
   for a mission in which nothing is ever shot. A structure is scattered in memory, so a walk pays a cache miss for
   each one: 27 ns a plain read, 100 ns with the gore layer's Map, whatever the structure is doing.

   Now the battle keeps one record and the readers read it:
   - where a structure is struck down by something the battle models as a blow (a round, a blast, a fire, a hull or a
     falling tree crushing it, a charge), the code that struck it says so (structureFell), and it is in the ring at once;
   - anything else that lowers or restores one (a mission's script, a door, the sandbox) is found by the sweep: a
     sixtieth of the structures each step against a packed copy of whether each stood, so the whole map once in sixty
     steps, the sixty-step check's own reach. What it finds goes into the same ring.
   The ring is {seq, o}, as the record of edits is; a reader keeps the seq it has read to (fallsMark) and asks for what
   came after (fallsSince): null when the ring has moved past it or the list of structures was made again, and the
   reader then walks everything once, as it always did. `dead` is the count of those down as the record has seen them.
   Cost: a fall reported is a push; the sweep is N/60 plain reads a step (0.17 ms on the 172's field).
   S.fallsModel.on false: no record, every reader walks as before. */
const FALLS={on:true,every:60,ring:8192,stats:{reported:0,swept:0,rose:0,remade:0,dropped:0}};
S.fallsModel=FALLS;livingSwitch('fallsModel');
function fallsOf(sim     ){
 const objs=sim.objects||[];let F=sim._falls;
 if(!F||F.objs!==objs||objs.length<F.n){
  /* (a fresh record: whatever stood or lay before it is its start, and no mark taken before it is good for it) */
  const seq=F?F.seq+1:1;
  F=sim._falls={objs,list:[],stand:new Uint8Array(Math.max(64,objs.length)),n:0,cur:0,seq,whole:seq,first:seq+1,ring:[],dead:0,ver:seq};
  FALLS.stats.remade++;
 }
 if(objs.length>F.n)fallsGrow(F,objs);
 return F;
}
function fallsGrow(F     ,objs     ){
 const N=objs.length;
 if(N>F.stand.length){const s=new Uint8Array(Math.max(N,F.stand.length*2));s.set(F.stand.subarray(0,F.n));F.stand=s;}
 for(let i=F.n;i<N;i++){const o=objs[i],up=o!=null&&o.hp>0?1:0;F.list.push(o);F.stand[i]=up;if(!up)F.dead++;}
 F.n=N;
}
function fallsPush(F     ,o     ){
 F.seq++;F.ring.push({seq:F.seq,o});
 if(F.ring.length>FALLS.ring){const cut=F.ring.length-(FALLS.ring>>1);F.ring.splice(0,cut);FALLS.stats.dropped+=cut;}
 F.first=F.ring.length?F.ring[0].seq:F.seq+1;
}
/* Said by what struck it down, once its strength is gone. A structure not found at its own id (made some other way)
   is left to the sweep. */
P.structureFell=function(o     ){
 if(!FALLS.on||!o||!(o.hp<=0))return;
 const F=fallsOf(this),i=o.id;
 if(!(i>=0&&i<F.n&&F.list[i]===o)||!F.stand[i])return;
 F.stand[i]=0;F.dead++;F.ver++;FALLS.stats.reported++;fallsPush(F,o);
 /* (Glass) a pane that falls is heard falling (gunaudio.ts glass) */
 if(o.pane&&this.sound)this.sound('glass',{x:o.x,y:o.y,material:'glass',volume:.8});
};
/* A sixtieth of the structures against the copy; a slot whose structure was swapped for another is taken as it is. */
function fallsSweep(sim     ){
 const F=fallsOf(sim),objs=F.objs,N=F.n,st=F.stand,list=F.list;
 if(!N)return;
 const k=Math.ceil(N/FALLS.every);let i=F.cur;
 for(let j=0;j<k;j++,i++){
  if(i>=N)i=0;
  const o=objs[i],up=o!=null&&o.hp>0?1:0;
  if(o!==list[i]){list[i]=o;if(up!==st[i]){st[i]=up;F.dead+=up?-1:1;}F.ver++;continue;}
  if(up===st[i])continue;
  st[i]=up;F.ver++;
  if(up){F.dead--;FALLS.stats.rose++;}else{F.dead++;FALLS.stats.swept++;fallsPush(F,o);}
 }
 F.cur=i>=N?0:i;
}
P.fallsMark=function(){return FALLS.on?fallsOf(this).seq:null;};
P.fallsSince=function(mark     ){
 if(!FALLS.on||mark==null)return null;
 const F=fallsOf(this);
 if(mark<F.whole||mark<F.first-1)return null;
 const r=F.ring;let i=r.length;while(i>0&&r[i-1].seq>mark)i--;
 return r.slice(i);
};
/* How many structures are down, as the record has seen them; null with the record off. */
P.structuresDown=function(){return FALLS.on?fallsOf(this).dead:null;};
/* A number that moves whenever a structure is seen to fall or to stand again (a picture of what stands keys on it,
   district.js's minimap); null with the record off. */
P.standingVersion=function(){return FALLS.on?fallsOf(this).ver:null;};
if(root.CinderEngine)root.CinderEngine.system({
 name:'falls.sweep',reads:['objects'],writes:['falls'],phase:'end',
 when:(sim     )=>FALLS.on===true&&!!(sim.objects&&sim.objects.length),
 run(sim     ){fallsSweep(sim);},
});
/* THE RULE for anything that changes a structure's x, y, z, w, d or h (moves it, cuts it down, flattens it): call
   this before the next sight line is asked. The sight field (sim-fastpath.js) keeps each structure's box edges until
   the grid's version changes, and the sight workers are sent a structure's new shape only with a rebuilt grid
   (sight-workers.js). 5.9 boxed every structure as it was asked and followed such a change at once: with eight walls
   lowered in place and no rebuild, 165 of 2,436 lines in a 240 m battle were answered otherwise than 5.9 answered
   them. The places that reshape one today (trees.js crushUnder and breachStrip) keep the rule; S.losFastModel.check,
   on in the sight tests, stops on any kept box that worldBox would no longer hand back (UPDATE-ENGINE-60.md). */
P.rebuildSpatial=function(){const C=this.GRID_CELL,pad=this.GRID_PAD;
 /* Living 1: what this rebuild moves, recorded (above) once something keeps a mark. */
 const E=EDITS.on?this._edits:null;let moved=E?[]:null;
 const GW=Math.max(1,Math.ceil((this.map?.w||50)/C)+pad*2),GH=Math.max(1,Math.ceil((this.map?.h||40)/C)+pad*2),G=this._grid;
 let kept=false;
 if(SPATIAL.incremental&&G&&G.cells===this.cells&&G.objs===this.objects&&G.C===C&&G.pad===pad&&G.GW===GW&&G.GH===GH&&this.gridW===GW&&this.gridH===GH&&gridUpdate(this,G,moved)){
  SPATIAL.kept++;kept=true;if(SPATIAL.check)gridCheck(this);
 }else{
  this._grid=null;moved=null;
  this.gridW=GW;this.gridH=GH;
  const cells=this.cells=new Array(GW*GH);
  const objs=this.objects,N=objs.length,reg=new Uint8Array(N),raw=new Float64Array(4*N),rect=new Int32Array(4*N),ry=new Float64Array(N),zh=new Float64Array(4*N),list=objs.slice();
  for(let n=0;n<N;n++){const o=objs[n];if(o.hp>0){
   const hx=BHX(o),hy=BHY(o),x0=Math.max(0,Math.floor((o.x-hx)/C)+pad),x1=Math.min(GW-1,Math.floor((o.x+hx)/C)+pad),
         y0=Math.max(0,Math.floor((o.y-hy)/C)+pad),y1=Math.min(GH-1,Math.floor((o.y+hy)/C)+pad);
   for(let gx=x0;gx<=x1;gx++)for(let gy=y0;gy<=y1;gy++){const i=gy*GW+gx;(cells[i]||(cells[i]=[])).push(o);}
   const k=4*n;reg[n]=1;raw[k]=o.x;raw[k+1]=o.y;raw[k+2]=o.w;raw[k+3]=o.d;ry[n]=o.yaw||0;zhWrite(zh,k,o);
   if(x0<=x1&&y0<=y1){rect[k]=x0;rect[k+1]=x1;rect[k+2]=y0;rect[k+3]=y1;}else{rect[k+1]=-1;rect[k+3]=-1;}}}
  this._grid={objs,cells,C,pad,GW,GH,n:N,list,reg,raw,rect,ry,zh,delta:null,deltas:new Array(DELTAS),tmp:new Int32Array(4),pos:null,posN:0};SPATIAL.built++;
 }
 this.navCache=new Map();this.gridVersion++;
 /* (7.346) what this version changed, kept for the sight field to bring its boxes up to date by (gridDelta) */
 const g=this._grid;g.deltas[this.gridVersion&(DELTAS-1)]={v:this.gridVersion,objs:kept?g.delta:null};
 if(E)edAfterRebuild(this,E,moved);};
/* (Only what changed 7.346) The sight field (sim-fastpath.ts) kept every structure's box edges until the grid's version
   moved, and then packed every structure and every cell again: 21,000 structures and 29,000 cells, 9 ms, on every one
   of the thousand rebuilds of five minutes of armour in a field, nearly all of them a fence panel a hull had shoved a
   few centimetres within its own cells. The last DELTAS versions' changes are kept here: for version v, the structures
   whose box may have changed where no cell did (gridUpdate's G.delta), or null where a cell changed or the grid was
   built from nothing. gridDelta(sim, v) is that list, or null when the record cannot say (another version, or none:
   a version raised elsewhere). */
S.gridDelta=function(sim     ,v     ){const G=sim._grid,e=G&&G.deltas?G.deltas[v&(DELTAS-1)]:undefined;return e!==undefined&&e.v===v&&G.cells===sim.cells?e.objs:null;};
/* Which objects were standing (1) or not (0) when the grid was last built, a fresh copy, in the order of
   this.objects; null if the grid keeps no record that still fits the list. The sight workers build their own
   grid from the same (sight-workers.js), and asking 58,700 objects again was 6 ms a blast at 2 km. */
P.spatialBuiltWith=function(){const G=this._grid;
 return G&&G.objs===this.objects&&G.cells===this.cells&&G.n===this.objects.length?G.reg.slice(0,G.n):null;};
/* Amanatides-Woo grid traversal: visit only the cells the segment actually crosses.
   The previous version scanned the whole bounding box of cells between the endpoints, so a
   200 m diagonal probed ~1200 cells instead of the ~50 it passes through - which is why
   cost scaled with map area rather than with unit count. Any object whose box the segment
   intersects is registered in a cell the segment enters, so the candidate set is unchanged;
   only the ones that could never have hit are skipped. Dedup uses a per-call stamp rather
   than a Set, which allocated on every probe. */
P.collisionCandidates=function(a     ,b     ){
 const out=[],C=this.GRID_CELL,pad=this.GRID_PAD,GW=this.gridW,GH=this.gridH,cells=this.cells;
 const stamp=this._ccStamp=(this._ccStamp||0)+1;
 if(cells){
  const dx=b.x-a.x,dy=b.y-a.y;
  let gx=Math.floor(a.x/C)+pad,gy=Math.floor(a.y/C)+pad;
  const ex=Math.floor(b.x/C)+pad,ey=Math.floor(b.y/C)+pad;
  const stepX=dx>0?1:dx<0?-1:0,stepY=dy>0?1:dy<0?-1:0;
  const tDeltaX=dx!==0?Math.abs(C/dx):Infinity,tDeltaY=dy!==0?Math.abs(C/dy):Infinity;
  let tMaxX=dx!==0?(((gx-pad)+(stepX>0?1:0))*C-a.x)/dx:Infinity;
  let tMaxY=dy!==0?(((gy-pad)+(stepY>0?1:0))*C-a.y)/dy:Infinity;
  for(let guard=0;guard<4096;guard++){
   if(gx>=0&&gy>=0&&gx<GW&&gy<GH){const list=cells[gy*GW+gx];
    if(list)for(let i=0;i<list.length;i++){const o=list[i];if(o.hp>0&&o._cc!==stamp){o._cc=stamp;out.push(o);}}}
   if(gx===ex&&gy===ey)break;
   if(tMaxX<tMaxY){if(tMaxX>1)break;gx+=stepX;tMaxX+=tDeltaX;}
   else{if(tMaxY>1)break;gy+=stepY;tMaxY+=tDeltaY;}
  }
 }
 const vs=this.vehicles;
 if(vs)for(let i=0;i<vs.length;i++){const v=vs[i];if(v.hp>0&&v._cc!==stamp){v._cc=stamp;out.push(v);}}
 return out;};
P.solids=function(){return this.objects.filter((o     )=>o.hp>0).concat(this.vehicles?.filter((v     )=>v.hp>0)||[]);};
/* Passability cache as a flat Uint8Array per radius (0 unknown, 1 clear, 2 blocked) rather
   than a Map keyed by an "x,y,r" string. The string and its backing array were built on every
   call, before the cache was even consulted, and A* calls this three times per neighbour per
   expansion - it was 28% of the whole simulation. Caches are dropped whenever the object grid
   is rebuilt, so destroyed cover still invalidates navigation. */
P.navGrid=function(r     ,rad     ){
 if(this._navVersion!==this.gridVersion){this._navGrids=new Map();this._navVersion=this.gridVersion;keptSync(this);}
 let g=this._navGrids.get(r);
 if(!g){g=new Uint8Array((this.map.w+1)*(this.map.h+1));this._navGrids.set(r,g);g.kept=keptGrid(this,'nav',r,rad);}
 return g;};
/* The step grid of this version for key gk (clearance r), made as stepBlocked and the route search made it. */
function stepGrid(sim     ,gk     ,r     ,w     ,h     ){
 if(sim._stepVersion!==sim.gridVersion){sim._stepGrids=new Map();sim._stepVersion=sim.gridVersion;keptSync(sim);}
 let g=sim._stepGrids.get(gk);
 if(!g){g=new Uint8Array((w+1)*(h+1)*4);sim._stepGrids.set(gk,g);g.kept=keptGrid(sim,'step',gk,r);}
 return g;
}
/* Whether standing cover closes the point (x,y) to a body of clearance r: the fixed half of `blocked` and of
   `stepBlocked`, which the navigation grids remember, and which the route search asks directly of a cell or step its
   grids have not yet worked out (Engine 6.0). It reads the cover and changes nothing, so it stops at the first piece
   it meets. A man on foot crushes nothing (crush 0). */
/* (Heave) a loose thing lower than 0.35 m (a sandbag, a crate on its side, an ammunition box, a rifle) is stepped over:
   it is in nobody's way here; a taller one stands as a box (things.ts) */
function fixedAt(sim     ,x     ,y     ,r     ,crush     ,climb     ){
 const pad=sim.GRID_PAD,gw=sim.gridW,gh=sim.gridH,cells=sim.cells;
 for(let a=Math.floor((x-r)/6);a<=Math.floor((x+r)/6);a++)for(let b=Math.floor((y-r)/6);b<=Math.floor((y+r)/6);b++){
  const gx=a+pad,gy=b+pad,list=gx>=0&&gy>=0&&gx<gw&&gy<gh?cells[gy*gw+gx]:null;
  if(list)for(let i=0;i<list.length;i++){const o=list[i];if(o.hp>0&&(o.z||0)<1.8&&o.carries===undefined&&!(o.thing&&o.h<.35)&&!(crush&&o.crush&&o.crush<=crush)&&!(climb&&o.climb)&&(o.yaw?BNEAR(o,x,y,r):Math.abs(x-o.x)<o.w/2+r&&Math.abs(y-o.y)<o.d/2+r))return true;}
 }
 return false;
}
/* Traverse (traverse.js, S.traverseModel): the cover test for a man who can go over, through or under what is in his
   way. 2 closed by something he cannot cross; 3 open, but only over, through or under a structure the survey made a
   crossing (o.trav: a window's sill, a low wall, a fence, a car, a hedge, a gap); otherwise as fixedClass: 1 open with
   a structure overlapping the point that does not close it, 0 open with nothing overlapping it. Its own grids (keys
   below zero past the climbing ones), so nobody else's answers change; the infected's walk raster never asks it. */
function travClass(sim     ,x     ,y     ,r     ,climb     ){
 const pad=sim.GRID_PAD,gw=sim.gridW,gh=sim.gridH,cells=sim.cells;let near=0;
 for(let a=Math.floor((x-r)/6);a<=Math.floor((x+r)/6);a++)for(let b=Math.floor((y-r)/6);b<=Math.floor((y+r)/6);b++){
  const gx=a+pad,gy=b+pad,list=gx>=0&&gy>=0&&gx<gw&&gy<gh?cells[gy*gw+gx]:null;
  if(list)for(let i=0;i<list.length;i++){const o=list[i];
   if(o.yaw?!BNEAR(o,x,y,r):(Math.abs(x-o.x)>=o.w/2+r||Math.abs(y-o.y)>=o.d/2+r))continue;
   if(o.hp>0&&(o.z||0)<1.8&&o.carries===undefined&&!(o.thing&&o.h<.35)&&!(climb&&o.climb)){if(!o.trav)return 2;near=3;}
   else if(near===0)near=1;}
 }
 return near;
}
P.travCoverAt=function(x     ,y     ,r     ){return travClass(this,x,y,r,this.climbables>0);};
/* ---- Stage 2 (W1): what the grids found open, kept from one version to the next (STAGE2-PLAN §5.2) -----------------

   The navigation grids and the step grids above are made anew whenever the grid's version goes up, which is every
   rebuild: every burst, every barricade torn down, every door barred, and the sixty-step check whenever anything has
   died since the last. After one, every route search starts from nothing and asks the cover again for every cell it
   touches, on a 1 km window as on a 100 m one, though a barricade torn down in one street changes nothing three
   streets away.

   So beside each grid there is a second one, kept from version to version, of the cells the cover test found OPEN
   WITH NOTHING NEAR: no structure in the cells it looked at even overlaps the point at that clearance, standing or
   down, high or low, crushed or climbed (fixedClass). When a version's grid has not seen a cell yet, and the kept
   grid holds it, the answer is open without asking the cover; anything else is asked as before, and kept if it is
   open with nothing near. At each new version, every kept cell within a box the record of edits holds since the last
   version (gridMark, gridEditsSince), widened by the clearance and a cell, is forgotten.

   A version's own grids are made and read exactly as before, so a cell seen in a version keeps the answer it was
   first given in it, as it always did; the kept grid only answers a version's first question about a cell, and it
   answers what the cover test would answer at that moment, because:
   - a kept cell has nothing overlapping it, so nothing that does not move a structure can close it: a structure
     dying or coming back, being lowered or raised, crushed or made climbable changes nothing within its own box only;
   - a structure added, moved, grown or shrunk is in the record at the rebuild that follows (gridUpdate's boxes, and a
     mark's drift for what a rebuild cannot see), and every kept cell within its old box and its new is forgotten at
     the version after;
   - between such a change and that rebuild the structure is already where it is but the record has not seen it. The
     RULE above (rebuildSpatial) is that such a change is followed by a rebuild, and the living code that batches its
     rebuilds to the step's end asks for one first (living.js requestGridRebuild, this._gridDue): while one is asked
     for, the kept grids answer nothing, and every cell is asked of the cover as before;
   - a version raised elsewhere, a list of structures made again or cut, the map another size, the record switched off
     or the ring run past the mark, and every kept cell is forgotten.
   S.groundTilesModel.check (the tests) asks the cover as well whenever a kept grid answers, and stops on any
   difference. Off: nothing kept, the grids as before. */
const TILES=S.groundTilesModel||(S.groundTilesModel={on:true});
/* (Only what changed 7.346) light: the kept grids marked without the drift comparison where the record has the version
   (keptMark, below); off, the full mark at every version, as before, for the checks to set the two side by side */
Object.assign(TILES,{check:false,light:true,stats:{kept:0,asked:0,syncs:0,whole:0,boxes:0}});
/* The cover test's answer, and why: 2 closed (fixedAt's true); 1 open with a structure overlapping the point that does
   not close it (down, high, crushed, climbed, or a box that is not a number); 0 open with nothing overlapping it. */
function fixedClass(sim     ,x     ,y     ,r     ,crush     ,climb     ){
 const pad=sim.GRID_PAD,gw=sim.gridW,gh=sim.gridH,cells=sim.cells;let near=0;
 for(let a=Math.floor((x-r)/6);a<=Math.floor((x+r)/6);a++)for(let b=Math.floor((y-r)/6);b<=Math.floor((y+r)/6);b++){
  const gx=a+pad,gy=b+pad,list=gx>=0&&gy>=0&&gx<gw&&gy<gh?cells[gy*gw+gx]:null;
  if(list)for(let i=0;i<list.length;i++){const o=list[i];
   if(o.yaw?!BNEAR(o,x,y,r):(Math.abs(x-o.x)>=o.w/2+r||Math.abs(y-o.y)>=o.d/2+r))continue;
   if(o.hp>0&&(o.z||0)<1.8&&o.carries===undefined&&!(o.thing&&o.h<.35)&&!(crush&&o.crush&&o.crush<=crush)&&!(climb&&o.climb)&&(o.yaw?BNEAR(o,x,y,r):Math.abs(x-o.x)<o.w/2+r&&Math.abs(y-o.y)<o.d/2+r))return 2;
   near=1;}
 }
 return near;
}
/* The kept grid for a version's grid of this kind and key (null with the switch off): one byte a cell, 1 kept open. */
function keptGrid(sim     ,kind     ,key     ,r     ){
 const K=sim._kept;if(!TILES.on||!K)return null;
 const M=kind==='nav'?K.nav:K.step;let g=M.get(key);
 if(!g){g={r:+r||0,a:new Uint8Array((K.mw+1)*(K.mh+1)*(kind==='nav'?1:4))};M.set(key,g);}
 else if(r>g.r)g.r=+r;
 return g;
}
/* (Only what changed 7.346) The mark the kept grids take at a new version. A mark compares every structure with the record's
   copy for drift (edDiff): 21,000 structures, a millisecond and a half, at every one of the thousand versions of five
   minutes of armour in a field. But what drift alone finds (a structure lowered or raised, crushed, made climbable, gone
   down or stood up in its place) changes nothing outside its own box, and a kept cell has nothing overlapping it
   (above), so the kept grids have nothing to learn from it; what can close a kept cell (a structure added, moved, grown
   or shrunk) is in the boxes the rebuild itself recorded, or waits for a rebuild already asked for, while which the kept
   grids answer nothing. So where the record has this version's rebuild (E.seen), the mark is where the record stands,
   without the comparison; anything else, the full mark, as before. The drift is still found, by the next cache that
   marks for it (the light, the ground tiles, the ways), and the kept grids forget its boxes then. */
function keptMark(sim     ){const E=sim._edits;return TILES.light&&EDITS.on&&E&&E.seen===sim.gridVersion&&E.objs===sim.objects?E.seq:sim.gridMark();}
/* A new version: forget what the record says may have changed since the last. */
function keptSync(sim     ){
 if(!TILES.on){sim._kept=null;return;}
 const mw=sim.map.w,mh=sim.map.h;let K=sim._kept;
 if(!K||K.mw!==mw||K.mh!==mh){sim._kept={mw,mh,nav:new Map(),step:new Map(),mark:sim.gridMark(),seen:sim.gridVersion};TILES.stats.whole++;return;}
 if(K.seen===sim.gridVersion)return;
 const mark=keptMark(sim),edits=K.mark==null?null:sim.gridEditsSince(K.mark);
 K.mark=mark;K.seen=sim.gridVersion;TILES.stats.syncs++;
 let whole=!edits||mark==null;
 if(!whole)for(const e of edits)if(!(Math.abs(e.x0)<1e9&&Math.abs(e.y0)<1e9&&Math.abs(e.x1)<1e9&&Math.abs(e.y1)<1e9)){whole=true;break;}
 if(whole){for(const g of K.nav.values())g.a.fill(0);for(const g of K.step.values())g.a.fill(0);TILES.stats.whole++;return;}
 const W=mw+1;
 for(const e of edits){TILES.stats.boxes++;
  for(const g of K.nav.values()){const R=g.r+1;
   const x0=Math.max(0,Math.floor(e.x0-R)),x1=Math.min(mw,Math.ceil(e.x1+R)),y0=Math.max(0,Math.floor(e.y0-R)),y1=Math.min(mh,Math.ceil(e.y1+R));
   if(x0<=x1)for(let y=y0;y<=y1;y++)g.a.fill(0,y*W+x0,y*W+x1+1);}
  /* A step's place is its lower corner; its middle is up to a cell from it. */
  for(const g of K.step.values()){const R=g.r+2;
   const x0=Math.max(0,Math.floor(e.x0-R)),x1=Math.min(mw,Math.ceil(e.x1+R)),y0=Math.max(0,Math.floor(e.y0-R)),y1=Math.min(mh,Math.ceil(e.y1+R));
   if(x0<=x1)for(let y=y0;y<=y1;y++)g.a.fill(0,(y*W+x0)*4,(y*W+x1)*4+4);}
 }
}
/* The cover test for cell k of a version's grid that has not seen it: 2 closed, 1 open. From the kept grid kg when it
   holds the cell and no rebuild is waiting; otherwise asked, and kept if open with nothing near. */
function coverAsk(sim     ,kg     ,k     ,x     ,y     ,r     ,crush     ,climb     ,trav      ){
 if(trav){
  /* A crossing's grid (travClass): 3 is open over a crossing and never kept, so the route search sees it every version. */
  if(kg&&kg.a[k]===1&&sim._gridDue!==true){TILES.stats.kept++;return 1;}
  const c=travClass(sim,x,y,r,climb);
  if(kg){TILES.stats.asked++;kg.a[k]=c===0?1:0;}
  return c===0?1:c;
 }
 if(!kg)return fixedAt(sim,x,y,r,crush,climb)?2:1;
 const a=kg.a;
 if(a[k]===1&&sim._gridDue!==true){
  TILES.stats.kept++;
  if(TILES.check&&fixedAt(sim,x,y,r,crush,climb))throw new Error('ground tiles: a kept cell at ('+x+', '+y+'), clearance '+r+', is closed');
  return 1;
 }
 TILES.stats.asked++;
 const c=fixedClass(sim,x,y,r,crush,climb);
 a[k]=c===0?1:0;
 return c===2?2:1;
}
/* The cover test alone, for what lays its own raster of it and checks it (walk-raster.js). It reads; it remembers
   nothing. */
P.fixedCoverAt=function(x     ,y     ,r     ,crush     ,climb     ){return fixedAt(this,x,y,r,crush||0,!!climb);};
/* A wrapper of blocked declares `.layer` (pathTo below, THE CONTRACT; UPDATE-ENGINE-60.md) or the route search asks
   the whole chain for every new cell again, about 1.7 times slower; test-engine-60-routes.cjs names the file. */
P.blocked=function(x     ,y     ,r=.3,vehicle=false){if(x<2||y<2||x>this.map.w-2||y>this.map.h-2)return true;
 const ix=x|0,iy=y|0,cacheable=ix===x&&iy===y;
 /* What the vehicle asking can push through (trees.js): hedges, bushes and saplings for anything on
    tracks, young trees for a carrier, most trees, garden walls and cars for a tank. Its own grid, so
    the answers for a tank and for a man with the same clearance are not mixed up. */
 const crush=vehicle&&this._crushing||0;
 /* What a man on foot can climb (Shores 5.9): a wall marked so — a sea wall, a wall of logs, chest-high or a little more
    — is in his way only as long as it takes him to get over it (shores.js slows him on it); not a vehicle's. Its own
    grids, and only when there is any such wall, so that nothing else is touched. Rounds still meet it (rays). */
 const climb=!vehicle&&this.climbables>0;
 /* The classic route search asks with a man's crossings open (traverse.js; _travAsk only for its length). */
 const trav=!vehicle&&this._travAsk===true;
 let grid=null,gi=0;
 if(cacheable){grid=this.navGrid(crush?r+crush*1000:trav?(climb?-r-5:-r-3):climb?-r-1:r,r);gi=iy*(this.map.w+1)+ix;const c=grid[gi];if(c)return c===2?true:this.blockedByVehicle(x,y,r,vehicle);}
 if(trav){
  const c=cacheable?coverAsk(this,grid.kept||null,gi,x,y,r,crush,climb,true):travClass(this,x,y,r,climb);
  if(cacheable)grid[gi]=c===0?1:c;
  if(c===2)return true;
  return this.blockedByVehicle(x,y,r,vehicle);
 }
 const fixed=cacheable?coverAsk(this,grid.kept||null,gi,x,y,r,crush,climb)===2:fixedAt(this,x,y,r,crush,climb);
 if(cacheable)grid[gi]=fixed?2:1;
 if(fixed)return true;
 return this.blockedByVehicle(x,y,r,vehicle);};
/* Whether the middle of one grid step is blocked (Honours 2.8) — exactly `blocked` asked at that
   point, with the fixed part remembered per clearance until the geometry changes, as the navigation
   grid remembers whole cells. A wall a third of a metre thick standing half-way between two grid
   lines leaves the cells either side of it clear, and a route stepped straight through it: a man was
   sent through the partition of a shoot house, a house or a tenement and stood against it for the
   rest of the battle while the mover refused the step. Both route searches ask this of every step a
   man takes.
   Not to be wrapped: a man's route search (pathTo) reads this test's grids itself only while stepBlocked is this
   very function, and has no layers for it; wrapped, every step of every search goes back through the chain
   (UPDATE-ENGINE-60.md; test-engine-60-routes.cjs fails on it). Close ground through `blocked`'s layers instead. */
P.stepBlocked=function(ax     ,ay     ,bx     ,by     ,r     ,vehicle     ){
 const mx=(ax+bx)/2,my=(ay+by)/2,w=this.map.w,h=this.map.h;
 if(mx<2||my<2||mx>w-2||my>h-2)return true;
 const x=Math.min(ax,bx),y=Math.min(ay,by),slot=ay===by?0:ax===bx?1:(bx-ax)*(by-ay)>0?2:3;
 const climb=!vehicle&&this.climbables>0,trav=!vehicle&&this._travAsk===true,gk=trav?(climb?-r-5:-r-3):climb?-r-1:r;
 const g=stepGrid(this,gk,r,w,h);
 const k=(y*(w+1)+x)*4+slot,on=x>=0&&y>=0&&x<=w&&y<=h;
 let c=on?g[k]:0;
 if(!c){
  c=on?coverAsk(this,g.kept||null,k,mx,my,r,0,climb,trav):trav?travClass(this,mx,my,r,climb)||1:fixedAt(this,mx,my,r,0,climb)?2:1;
  if(on)g[k]=c;
 }
 if(c===2)return true;
 return this.blockedByVehicle(mx,my,r,vehicle);
};
/* Vehicles move, so they are never cached. Indexed loop rather than .some() with a closure. */
P.blockedByVehicle=function(x     ,y     ,r     ,vehicle     ){
 /* A vehicle's route ignores other vehicles — they move — except while vehicle-drive.js is
    planning a way round the hulls actually in its way (`_navAvoid`). */
 if(vehicle){
  const av=this._navAvoid;if(!av)return false;
  for(let i=0;i<av.length;i++){const o=av[i];if(Math.hypot(x-o.x,y-o.y)<Math.max(o.w||4,o.d||2)/2+r*.85)return true;}
  return false;
 }
 /* Not one that has left the field: a lorry that drove off its own edge in a withdrawal stayed where it crossed the
    line, invisible, and a man sent for a casualty lying under it was shouldered back every other frame for the rest
    of the battle. */
 /* In the hull's own frame (Headquarters 4.9): a hull turned across the map blocks the ground it is on, not the
    ground it would cover pointing east. A lorry parked north–south walled off the gap beside it from the men
    walking past it to their own lorries, and they stood against nothing until the battle replanned them. */
 const vs=this.vehicles;
 for(let i=0;i<vs.length;i++){const v=vs[i];
  if(!(v.hp>0)||v.editorRemoved||v.departed)continue;
  const R=v.w/2+v.d/2+r;if(Math.abs(x-v.x)>R||Math.abs(y-v.y)>R)continue;
  const a=v.angle||0,c=CinderDMath.cos(a),sn=CinderDMath.sin(a),dx=x-v.x,dy=y-v.y;
  if(Math.abs(dx*c+dy*sn)<v.w/2+r&&Math.abs(-dx*sn+dy*c)<v.d/2+r)return true;}
 return false;};
/* Where a hull could block at all (Engine 6.0): a box round each, outside which the test above is false. The route
   search asks the test only inside one. Every wrapper of blockedByVehicle must give its own boxes too (false: it
   cannot say), or the search asks it everywhere (UPDATE-ENGINE-60.md; test-engine-60-routes.cjs names the file). */
P.blockedByVehicle.boxes=function(r     ,vehicle     ,out     ){
 /* A vehicle's route meets only the hulls it is planning round (`_navAvoid`); none, and nothing blocks it. */
 if(vehicle){const av=this._navAvoid;if(av)for(let i=0;i<av.length;i++){const o=av[i],R=Math.max(o.w||4,o.d||2)/2+r*.85;out.push(o.x,o.y,R,R);}return true;}
 const vs=this.vehicles;
 for(let i=0;i<vs.length;i++){const v=vs[i];if(!(v.hp>0)||v.editorRemoved||v.departed)continue;const R=v.w/2+v.d/2+r;out.push(v.x,v.y,R,R);}
 return true;
};
P.ray=function(a     ,b     ,ignore=null){let nearest=null;for(const o of this.collisionCandidates(a,b)){if(o===ignore)continue;const hit=segmentBox(a,b,o);if(hit&&(!nearest||hit.t<nearest.t))nearest={...hit,o};}return nearest;};
/* Every id the battle hands about resolves here: a man's (his index in this.units), a vehicle's (a string), and from
   Stage 2 an infected row's handle (S.Z_BASE + its permanent row id, 2^24 and up, which no man or vehicle reaches:
   STAGE2-PLAN §4.1; P.zEntity is z-access.js's, undefined while there is no store of the infected). */
P.entity=function(id     ){return typeof id==='number'?(id>=16777216?this.zEntity(id):this.units[id]):this.vehicles.find((v     )=>v.id===id);};
/* Stage 2 (W1, S.indoorsIndexModel): whether a point is inside a building, asked of the buildings near it. It asked
   every building (581 on a grown 1 km window), for every infected weighing every man it might want and for every man
   the infected's light is worked out for (STAGE2-PLAN §1.2). Now the buildings are kept in 8 m squares over the
   ground they stand on, each in every square its box reaches and one more on each side (far more than any rounding of
   the test: a point the test says is inside lies in a square its building is in), and the question is put to the
   buildings of the point's square only, with the same test. A building whose box is not a plain finite one, or that
   spans more than 4,096 squares, is put to every question. The answer is the scan's: yes if any building's test says
   yes. The squares are made again when the list is another list, longer or shorter, has another first or last
   building, or at the first question of a step in which any building's box is not what it was when they were made
   (buildings do not move; this is the guard if one ever does). S.indoorsIndexModel.check (the tests) asks every
   building as well and stops on any difference. */
const INDOORS=S.indoorsIndexModel||(S.indoorsIndexModel={on:true});
Object.assign(INDOORS,{cell:8,check:false,stats:{built:0,asked:0}});
const insideOf=(b     ,x     ,y     )=>Math.abs(x-b.x)<b.w/2&&Math.abs(y-b.y)<b.d/2;
function indoorsIndex(sim     ){
 const B=sim.buildings,n=B.length;let I=sim._indoorsIx;
 if(I&&I.list===B&&I.n===n&&I.first===B[0]&&I.last===B[n-1]){
  if(I.tick===sim.tick)return I;
  let same=true;const bx=I.box;for(let i=0;i<n;i++){const b=B[i],k=4*i;if(b.x!==bx[k]||b.y!==bx[k+1]||b.w!==bx[k+2]||b.d!==bx[k+3]){same=false;break;}}
  if(same){I.tick=sim.tick;return I;}
 }
 const C=INDOORS.cell,box=new Float64Array(4*n),wide=[];
 let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
 for(let i=0;i<n;i++){const b=B[i],k=4*i;box[k]=b.x;box[k+1]=b.y;box[k+2]=b.w;box[k+3]=b.d;
  const ax=b.x-b.w/2,bx=b.x+b.w/2,ay=b.y-b.d/2,by=b.y+b.d/2;
  if(Math.abs(ax)<1e7&&Math.abs(bx)<1e7&&Math.abs(ay)<1e7&&Math.abs(by)<1e7&&ax<=bx&&ay<=by){x0=Math.min(x0,ax);y0=Math.min(y0,ay);x1=Math.max(x1,bx);y1=Math.max(y1,by);}}
 if(!(x0<=x1))x0=y0=x1=y1=0;
 x0-=2*C;y0-=2*C;
 const gw=Math.floor((x1+2*C-x0)/C)+1,gh=Math.floor((y1+2*C-y0)/C)+1,G=gw*gh,cnt=new Int32Array(G+1),span=new Int32Array(4*n);
 for(let i=0;i<n;i++){const b=B[i],k=4*i;
  const cx0=Math.floor((b.x-b.w/2-x0)/C)-1,cx1=Math.floor((b.x+b.w/2-x0)/C)+1,cy0=Math.floor((b.y-b.d/2-y0)/C)-1,cy1=Math.floor((b.y+b.d/2-y0)/C)+1;
  if(!(cx0>=0&&cy0>=0&&cx1<gw&&cy1<gh&&cx0<=cx1&&cy0<=cy1&&(cx1-cx0+1)*(cy1-cy0+1)<=4096)){wide.push(b);span[k]=0;span[k+1]=-1;continue;}
  span[k]=cx0;span[k+1]=cx1;span[k+2]=cy0;span[k+3]=cy1;
  for(let cy=cy0;cy<=cy1;cy++)for(let cx=cx0;cx<=cx1;cx++)cnt[cy*gw+cx+1]++;
 }
 for(let c=0;c<G;c++)cnt[c+1]+=cnt[c];
 const pos=cnt.slice(0,G),order=new Array(cnt[G]);
 for(let i=0;i<n;i++){const k=4*i;if(span[k+1]<span[k])continue;
  for(let cy=span[k+2];cy<=span[k+3];cy++)for(let cx=span[k];cx<=span[k+1];cx++)order[pos[cy*gw+cx]++]=B[i];}
 INDOORS.stats.built++;
 return sim._indoorsIx={list:B,n,first:B[0],last:B[n-1],box,tick:sim.tick,x0,y0,C,gw,gh,start:cnt,order,wide};
}
P.indoors=function(p     ){
 const B=this.buildings;
 if(!INDOORS.on)return B.some((b     )=>Math.abs(p.x-b.x)<b.w/2&&Math.abs(p.y-b.y)<b.d/2);
 const I=indoorsIndex(this),x=p.x,y=p.y;INDOORS.stats.asked++;
 let yes=false;
 for(let i=0;i<I.wide.length&&!yes;i++)yes=insideOf(I.wide[i],x,y);
 if(!yes){const cx=Math.floor((x-I.x0)/I.C),cy=Math.floor((y-I.y0)/I.C);
  if(cx>=0&&cy>=0&&cx<I.gw&&cy<I.gh){const c=cy*I.gw+cx,o=I.order;for(let k=I.start[c],e=I.start[c+1];k<e;k++)if(insideOf(o[k],x,y)){yes=true;break;}}}
 if(INDOORS.check&&yes!==B.some((b     )=>Math.abs(p.x-b.x)<b.w/2&&Math.abs(p.y-b.y)<b.d/2))throw new Error('indoors: the index says '+yes+' at ('+x+', '+y+') where every building says '+!yes);
 return yes;
};
/* A copy: the links of weaponSpec write into the spec they are handed (weapons.js), and this one must not be the table. */
P.weaponSpec=function(u     ){return{...(ROLES[u.weapon]||ROLES.RIFLE)};};
/* Whether a link of weaponSpec has its arithmetic to do for a caller that names the one field it reads (`need`,
   weapons.js): when nothing is named, or one of the fields the link changes is. Each link names every field it
   changes, here and nowhere else, so that all of them read the same way; test-engine-60-alloc.cjs asks every field
   of every man short and long and fails on a link that changes one it does not name (UPDATE-ENGINE-60.md). */
S.specNeeds=(need     ,a     ,b     ,c     )=>need===undefined||need===a||need===b||need===c;
/* A zone more than its radius away along either axis cannot be within its radius (Math.hypot is never less
   than the larger of its two legs), so the hypot is taken only for the few that might be: 27 zones at battle360,
   about fifty calls a step. The zones are still multiplied in in the order they are listed (Engine 6.0).
   Only the weapon's .move is read, and weaponSpec is told so: its links then skip the dispersion they
   would have worked out for nothing (weapons.js). */
P.movementFactor=function(u     ){let v=this.weaponSpec(u,'move').move;for(const z of this.zones){const r=z.r;if(Math.abs(u.x-z.x)<r&&Math.abs(u.y-z.y)<r&&dist(u,z)<r)v*=z.type==='rubble'?.66:z.type==='mud'?.78:.86;}return Math.max(.4,v);};
/* Neighbour offsets with their step costs, built once. The expansion loop previously
   allocated this nine-array structure on every node it opened. The costs are the same values
   Math.hypot produced for these offsets, so path selection is unchanged. */
const PATH_DIRS=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,Math.SQRT2],[-1,-1,Math.SQRT2],[1,-1,Math.SQRT2],[-1,1,Math.SQRT2]];
/* The router as it was written, kept as the reference the faster one below is checked against
   (test-render-physics.cjs) and as the fallback for a start off the edge of the cell grid. */
P.pathToReference=function(u     ,target     ,vehicle=false){const r=vehicle?(u.navRadius||1.6):.29,w=this.map.w,h=this.map.h,goal={x:clamp(Math.round(target.x),2,w-2),y:clamp(Math.round(target.y),2,h-2)},start={x:Math.round(u.x),y:Math.round(u.y)};/* A man standing a hand's breadth from a thin wall rounds onto the wall line itself. Searching from there let the first step go
    straight through the wall, which the mover then refuses, and he stood still for the rest of the battle. The search starts
    from the free cell nearest where he actually is — which is on his own side of the wall. */if(this.blocked(start.x,start.y,r,vehicle)){let pick=null,pd=Infinity;for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++){const x=start.x+dx,y=start.y+dy;if(this.blocked(x,y,r,vehicle))continue;const d=(x-u.x)*(x-u.x)+(y-u.y)*(y-u.y);if(d<pd){pd=d;pick={x,y};}}if(pick){start.x=pick.x;start.y=pick.y;}}if(this.blocked(goal.x,goal.y,r,vehicle)){const choices=[];for(let dx=-4;dx<=4;dx++)for(let dy=-4;dy<=4;dy++)if(!this.blocked(goal.x+dx,goal.y+dy,r,vehicle))choices.push({x:goal.x+dx,y:goal.y+dy});choices.sort((a,b)=>dist(a,target)-dist(b,target));if(!choices.length)return[];Object.assign(goal,choices[0]);}
 const key=(x     ,y     )=>y*(w+1)+x,open=new Heap(),best=new Map(),parents=new Map(),startKey=key(start.x,start.y);open.push({...start,g:0,f:0});best.set(startKey,0);let found=null,loops=0;
 const threats=u.memory&&this.time-u.memory.time<10?[u.memory]:[],risk=u.team!==undefined&&!vehicle? .12:0;
 /* A map whose ground is mostly trench needs a longer, greedier search to find a route along the
    zig-zag at all: modes may raise the budget and weight the heuristic. The defaults are unchanged. */
 const budget=this.pathBudget||12000,hw=routeWeight(this,start.x,start.y,goal.x,goal.y);
 while(open.length&&loops++<budget){const p=open.pop(),pk=key(p.x,p.y);if(p.g>(best.get(pk)??Infinity))continue;if(p.x===goal.x&&p.y===goal.y){found=p;break;}for(let di=0;di<8;di++){const dir=PATH_DIRS[di],dx=dir[0],dy=dir[1],x=p.x+dx,y=p.y+dy;if(this.blocked(x,y,r,vehicle)||dx&&dy&&(this.blocked(p.x+dx,p.y,r,vehicle)||this.blocked(p.x,p.y+dy,r,vehicle))||!vehicle&&this.stepBlocked(p.x,p.y,x,y,r,vehicle))continue;let penalty=0;for(const z of this.zones)if((x-z.x)**2+(y-z.y)**2<z.r*z.r)penalty+=z.type==='rubble'?.35:z.type==='mud'?.2:.1;for(const t of threats)if((x-t.x)**2+(y-t.y)**2<144)penalty+=risk;penalty+=this.routeCost?this.routeCost(u,p,{x,y},vehicle):0;const g=p.g+dir[2]+penalty,k=key(x,y);if(g>=(best.get(k)??Infinity))continue;best.set(k,g);parents.set(k,p);open.push({x,y,g,f:g+hw*Math.hypot(x-goal.x,y-goal.y)});}}
 if(!found)return[];const path=[];while(key(found.x,found.y)!==startKey){path.unshift({x:found.x,y:found.y});found=parents.get(key(found.x,found.y));if(!found)break;}return path;
};
/* The same search, asked more cheaply. A route across a 180 m district used to take up to a tenth of a
   second: every cell was asked whether it was blocked three or four times over (once as a neighbour of
   each of the cells around it, and again for every diagonal corner), the zone penalty was summed afresh
   for every edge into it, the route cost read the ground height of both ends of every edge, and the
   bookkeeping lived in Maps. A few sections replanning in the same half-second was a visible hitch.

   Nothing the search reads changes while it runs, so each of those is now asked once per cell per
   search and remembered for the rest of it, and the bookkeeping is typed arrays stamped with the search
   number. The expansion order, every cost and the heap are the old ones, so the answer is the same
   answer, route for route — which test-render-physics.cjs checks against the reference above. */
const PATH     ={gen:0,n:0};
function pathScratch(n     ){
 if(PATH.n<n){PATH.n=n;PATH.stamp=new Uint32Array(n);PATH.best=new Float64Array(n);PATH.parent=new Int32Array(n);
  PATH.bstamp=new Uint32Array(n);PATH.blk=new Uint8Array(n);PATH.zstamp=new Uint32Array(n);PATH.zpen=new Float64Array(n);
  PATH.mstamp=[0,1,2,3].map(()=>new Uint32Array(n));PATH.mval=[0,1,2,3].map(()=>new Float64Array(n));
  PATH.gen=0;}
 if(++PATH.gen>=0xfffffff0){PATH.gen=1;PATH.stamp.fill(0);PATH.bstamp.fill(0);PATH.zstamp.fill(0);for(const m of PATH.mstamp)m.fill(0);}
 return PATH;
}
/* The search as it was before Engine 6.0, kept to prove the one below gives the same routes (test-engine-60-routes.cjs).
   It is an oracle for editions that must not change a route, nothing more. Both searches carry the same rules (where
   the start and the goal are moved to, what a step costs and in what order it is added): an intended change to how
   routes are chosen is made in both, or this and its test are retired together. Patching only one, or the test to
   suit, would leave the test proving nothing. */
P.pathToClassic=function(u     ,target     ,vehicle=false,opts     ){
 const w=this.map.w,h=this.map.h,sx=Math.round(u.x),sy=Math.round(u.y);
 if(sx<-2||sy<-2||sx>w+2||sy>h+2||this._pathCell)return this.pathToReference(u,target,vehicle);
 /* Traverse (traverse.js): the man's crossings open, and priced, as pathTo does (test-engine-60-routes.cjs holds the
    two to the same route). */
 const tv=!vehicle&&this.travSearch?this.travSearch(u):null,was=this._travAsk;
 this._travAsk=!!tv;
 try{return classicSearch.call(this,u,target,vehicle,tv,opts);}finally{this._travAsk=was;}
};
/* Ways 7.8: the oracle takes the two options the search below takes, `budget` and `box` (Move 6.1), by the same rules,
   so that a search asked with them (a leg of a long route) is held to the same answer. Without them, as it was. */
function classicSearch(           u     ,target     ,vehicle     ,tv     ,opts     ){
 const r=vehicle?(u.navRadius||1.6):.29,w=this.map.w,h=this.map.h,W=w+1;
 const start={x:Math.round(u.x),y:Math.round(u.y)};
 const sc     =pathScratch(W*(h+1)),gen=sc.gen,stamp=sc.stamp,best=sc.best,parent=sc.parent,bst=sc.bstamp,blk=sc.blk,zst=sc.zstamp,zpen=sc.zpen,ms=sc.mstamp,mv=sc.mval;
 const isBlocked0=(x     ,y     )=>{
  if(x<0||y<0||x>w||y>h)return this.blocked(x,y,r,vehicle);
  const k=y*W+x;if(bst[k]===gen)return blk[k]===1;
  const b=this.blocked(x,y,r,vehicle);bst[k]=gen;blk[k]=b?1:0;return b;
 };
 let boxed=false,bx0=0,by0=0,bx1=0,by1=0;
 if(opts&&opts.box!=null){boxed=true;const b=opts.box;
  if(typeof b==='number'){const s=b/2;bx0=start.x-s;bx1=start.x+s;by0=start.y-s;by1=start.y+s;}
  else{bx0=b.x0;by0=b.y0;bx1=b.x1;by1=b.y1;}}
 const isBlocked=boxed?(x     ,y     )=>x<bx0||x>bx1||y<by0||y>by1||isBlocked0(x,y):isBlocked0;
 const goal={x:clamp(Math.round(target.x),2,w-2),y:clamp(Math.round(target.y),2,h-2)};
 /* Where the search starts and ends, exactly as the reference moves them. */
 if(isBlocked(start.x,start.y)){let pick=null,pd=Infinity;for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++){const x=start.x+dx,y=start.y+dy;if(isBlocked(x,y))continue;const d=(x-u.x)*(x-u.x)+(y-u.y)*(y-u.y);if(d<pd){pd=d;pick={x,y};}}if(pick){start.x=pick.x;start.y=pick.y;}}
 if(isBlocked(goal.x,goal.y)){const choices=[];for(let dx=-4;dx<=4;dx++)for(let dy=-4;dy<=4;dy++)if(!isBlocked(goal.x+dx,goal.y+dy))choices.push({x:goal.x+dx,y:goal.y+dy});choices.sort((a,b)=>dist(a,target)-dist(b,target));if(!choices.length)return[];Object.assign(goal,choices[0]);}
 if(start.x<0||start.y<0||start.x>w||start.y>h){this._travAsk=false;return this.pathToReference(u,target,vehicle);}
 const zones=this.zones,nz=zones.length;
 const zonePenalty=(x     ,y     ,k     )=>{
  if(zst[k]===gen)return zpen[k];
  let p=0;for(let i=0;i<nz;i++){const z=zones[i];if((x-z.x)**2+(y-z.y)**2<z.r*z.r)p+=z.type==='rubble'?.35:z.type==='mud'?.2:.1;}
  zst[k]=gen;zpen[k]=p;return p;
 };
 /* A cell cache for the route-cost hooks, which read the same few things about a cell for every
    edge into or out of it: its height, the wire on it, whether it is dug (battlefield.js,
    mode-trench.js). Slot numbers are theirs; each is computed once per cell for this search. */
 this._pathCell=(slot     ,x     ,y     ,fn     )=>{
  if(x<0||y<0||x>w||y>h)return +fn.call(this,x,y);
  const k=y*W+x,st=ms[slot];if(st[k]===gen)return mv[slot][k];
  const v=+fn.call(this,x,y);st[k]=gen;mv[slot][k]=v;return v;
 };
 const startKey=start.y*W+start.x,open=new Heap(),tvSteps={},tvCells={};
 open.push({...start,g:0,f:0});stamp[startKey]=gen;best[startKey]=0;parent[startKey]=-1;
 let found=null,loops=0;
 const threats=u.memory&&this.time-u.memory.time<10?[u.memory]:[],risk=u.team!==undefined&&!vehicle? .12:0;
 const budget=opts&&opts.budget||this.pathBudget||12000,hw=routeWeight(this,start.x,start.y,goal.x,goal.y),cost=this.routeCost||null;
 try{
  while(open.length&&loops++<budget){
   const p=open.pop(),pk=p.y*W+p.x;
   if(p.g>(stamp[pk]===gen?best[pk]:Infinity))continue;
   if(p.x===goal.x&&p.y===goal.y){found=p;break;}
   for(let di=0;di<8;di++){
    const dir=PATH_DIRS[di],dx=dir[0],dy=dir[1],x=p.x+dx,y=p.y+dy;
    if(isBlocked(x,y)||dx&&dy&&(isBlocked(p.x+dx,p.y)||isBlocked(p.x,p.y+dy))||!vehicle&&this.stepBlocked(p.x,p.y,x,y,r,vehicle))continue;
    const k=y*W+x;
    let penalty=zonePenalty(x,y,k);
    for(const t of threats)if((x-t.x)**2+(y-t.y)**2<144)penalty+=risk;
    if(tv){
     const mx=(p.x+x)/2,my=(p.y+y)/2;
     if(travClass(this,mx,my,r,this.climbables>0)===3)penalty+=tv.step(this,tvSteps,(p.y*W+p.x)*8+di,mx,my,r);
     if(travClass(this,x,y,r,this.climbables>0)===3)penalty+=tv.step(this,tvCells,k,x,y,r);
    }
    penalty+=cost?cost.call(this,u,p,{x,y},vehicle):0;
    const g=p.g+dir[2]+penalty;
    if(g>=(stamp[k]===gen?best[k]:Infinity))continue;
    stamp[k]=gen;best[k]=g;parent[k]=pk;
    open.push({x,y,g,f:g+hw*Math.hypot(x-goal.x,y-goal.y)});
   }
  }
 }finally{this._pathCell=null;}
 if(!found)return[];
 const path=[];let k=found.y*W+found.x;
 while(k!==startKey){path.push({x:k%W,y:(k/W)|0});k=parent[k];if(k<0)break;}
 path.reverse();
 return path;
}
/* Engine 6.0: the same search again, with the per-edge and per-cell work turned into reads of numbers.

   Profiled in a 360 m battle, route searches were about a sixth of the step — some 1,700 a minute, nine in ten of
   them a man re-routing to his place in the section — and a search spent about a third of its time in its own loop
   (an object made for every node it queued and every edge it priced), a fifth asking `stepBlocked` of every step (a
   Map lookup and a loop over every vehicle for each of the eight steps out of every cell), a quarter in the chain
   of route-cost hooks (battlefield, light, trench, mines, outbreak: five calls and an object per edge, for numbers
   that depend only on the cell stepped into, plus the slope), and a tenth in the chain of `blocked` (river, sea,
   core, a Map lookup and every hull again, for every new cell).

   Here, for the length of one search:
   - the open list is a binary heap in typed arrays, with the old heap's exact comparisons, so it pops the same
     node in the same order, ties included;
   - each hook that only adds a number for the cell stepped into says so (`routeCost.layer`), and the base says it
     is slope-and-cell (`routeCost.base`); the search then works out each layer's number once per cell, at the
     first edge into it, and adds them in the order the chain added them, so every sum is the same sum, to the
     last bit. A hook that does not say so is called per edge as before;
   - each wrapper of `blocked` that only closes more ground says so (`blocked.layer`), and the core's navigation
     grid is read directly; the fixed halves of `blocked` and `stepBlocked` read their grids, and a cell or step
     the grids have not seen yet is worked out by the core's own test (fixedAt);
   - the vehicle halves are asked only where a hull is near enough to matter (`blockedByVehicle.boxes`, every
     layer of which must say where its hulls are, or it is asked everywhere as before), and an 8 m square no hull
     reaches is answered by one read;
   - a step into a cell already reached by a route no longer than this one plus the step is passed by without
     pricing it, while every penalty is known to be nought or more (it could not have been taken);
   - the distance to the goal is worked out once per cell.
   Nothing a search reads changes while it runs, so none of this changes an answer: on the same queries it gave the
   same routes as pathToClassic, waypoint for waypoint (36,611 searches in twenty battles, landings, outbreak missions
   and campaign operations while it was built, not one different; test-engine-60-routes.cjs compares every search of
   six of those battles, and the chains themselves, each time it runs), and timed side by side in one
   process it took about a quarter of the time in a 360 m battle and at night in town (3.6 times faster asked
   once, 4.4 and 4.8 asked three times over) and under half on a company landing, whose mines are most of a cell's
   price (2.2 to 2.6). */
const ROUTE     ={cap:0},HULL     ={n:0,s:null,gen:0},HULL_SQ=8;
function heapCap(n     ){
 if(ROUTE.cap>=n)return;
 let c=Math.max(4096,ROUTE.cap*2);while(c<n)c*=2;
 const k=new Int32Array(c),g=new Float64Array(c),f=new Float64Array(c);
 if(ROUTE.cap){k.set(ROUTE.hk);g.set(ROUTE.hg);f.set(ROUTE.hf);}
 ROUTE.hk=k;ROUTE.hg=g;ROUTE.hf=f;ROUTE.cap=c;
}
/* ---- the search's scratch, in pages (Weight 6.1, frame) ----------------------------------------------------------
   What a search remembers of each cell — reached, by what route and at what cost, blocked, its zone penalty, its
   height and baked costs, its distance to the goal — was kept in arrays the size of the whole map: about 125 bytes
   a square metre, 16 MB on a 360 m field and half a gigabyte at 2 km, for searches that touch a few tens of
   thousands of cells. Now a search takes pages of 64 x 64 cells from a pool as it reaches them, and a cell's place
   is its page's place in the pool plus where it lies in the page. Every number is stored and read as before, only
   somewhere else: the expansion order, every cost and the heap are the ones they were, route for route
   (test-frame-61.cjs answers every search of a battle both ways). Every page is stamped with the search, so nothing
   is cleared between searches; the pool grows if a search needs more pages than it has (a mode that raises the
   budget), and never gives a page away during a search.

   A field no bigger than the pool (wholeUpTo: 32 pages, 131,072 cells, a field up to about 360 m square) keeps one
   array the size of the field, as before: it holds no more than the pool would, and a search through it is a little
   quicker than through pages (1 to 6 per cent on the company landing, battle360, night240, sk360 and big480, the same
   searches both ways). So does a field whose width is not a whole number of metres. SCRATCH.mode is 'auto'; the
   A/B test sets 'whole' and 'paged'.

   Options a caller may give pathTo(u,target,vehicle,opts) (Move 6.1):
   - budget: the most cells to open, in place of this.pathBudget || 12000;
   - box: a number (the side of a square centred on the start, in metres) or {x0,y0,x1,y1}: cells outside it are
     not entered, as if blocked (they are not remembered as blocked);
   - keep: the search's cells stay readable through lastSearchCell(x,y,true) until the next search made with keep
     (without it, lastSearchCell(x,y) reads the last search of any kind, until the next one). A kept search takes
     pages whatever the size of the field, and the searches after it take pages above its own.
   The fallback for a start off the edge of the grid (pathToReference) takes no options. */
const SCRATCH     ={mode:'auto',wholeUpTo:1<<17,pageBits:6,startPages:32,searches:0,pagedSearches:0,peakPages:0,poolPages:0,grown:0,keptPages:0};
S.routeScratchModel=SCRATCH;
/* The per-cell arrays. `ms`/`mv` are the route-cost hooks' own four slots (_pathCell) and `T` the baked cost
   layers, made only when a search first uses one. */
const CELL_ARRAYS     =[['stamp',Uint32Array],['best',Float64Array],['parent',Int32Array],['bst',Uint32Array],['blk',Uint8Array],
 ['zst',Uint32Array],['zpen',Float64Array],['hst',Uint32Array],['hv',Float64Array],['cst',Uint32Array],['cpen',Float64Array],
 ['tst',Uint32Array],['HH',Float64Array],['C0',Float64Array]];
function scratchSize(q     ,cells     ,copy     ){
 for(const [name,C] of CELL_ARRAYS){const a=new C(cells);if(copy&&q[name])a.set(q[name]);q[name]=a;}
 for(let i=0;i<4;i++){if(q.ms[i]){const a=new Uint32Array(cells),b=new Float64Array(cells);if(copy){a.set(q.ms[i]);b.set(q.mv[i]);}q.ms[i]=a;q.mv[i]=b;}}
 for(let i=0;i<q.T.length;i++){const a=new Float64Array(cells);if(copy)a.set(q.T[i]);q.T[i]=a;}
 q.cells=cells;
}
function scratchNew(){return{cells:0,gen:0,ms:[null,null,null,null],mv:[null,null,null,null],T:[]};}
const WHOLE=scratchNew(),POOL     =scratchNew();
/* Bytes held by the pool and by the whole-map arrays (the ledger). */
SCRATCH.bytes=function(){const of=(q     )=>{let b=0;for(const [name] of CELL_ARRAYS)if(q[name])b+=q[name].byteLength;for(const a of q.ms)if(a)b+=a.byteLength;for(const a of q.mv)if(a)b+=a.byteLength;for(const a of q.T)b+=a.byteLength;return b;};
 return{pool:of(POOL),whole:of(WHOLE)};};
POOL.slots=0;POOL.used=0;POOL.base=0;POOL.pw=0;POOL.ph=0;POOL.ptab=null;POOL.pgen=null;
/* A new search's number, and the stamps cleared if the numbers have run out. */
function nextGen(q     ){
 if(++q.gen>=0xfffffff0){q.gen=1;for(const [name,C] of CELL_ARRAYS)if(C===Uint32Array)q[name].fill(0);for(const a of q.ms)if(a)a.fill(0);if(q.pgen)q.pgen.fill(0);}
 return q.gen;
}
function poolGrow(n     ){
 const slots=Math.max(n,POOL.slots*2,SCRATCH.startPages);
 scratchSize(POOL,slots<<(2*SCRATCH.pageBits),true);
 if(POOL.slots)SCRATCH.grown++;
 POOL.slots=slots;SCRATCH.poolPages=slots;
}
/* The holder for this search, its number, and `at(x,y)`, a cell's place in it (-1 off the field). */
function scratchFor(sim     ,w     ,h     ,W     ,keep     ){
 SCRATCH.searches++;
 const cells=W*(h+1);
 /* A search made with keep always takes pages, so that it can hold them. */
 if((W|0)!==W||(h|0)!==h||!keep&&(SCRATCH.mode==='whole'||SCRATCH.mode!=='paged'&&cells<=SCRATCH.wholeUpTo)){
  const n=cells;if(WHOLE.cells<n){WHOLE.gen=0;scratchSize(WHOLE,n,false);}
  const gen=nextGen(WHOLE);
  return{Q:WHOLE,gen,at:(x     ,y     )=>y*W+x,refresh:null};
 }
 SCRATCH.pagedSearches++;
 const B=SCRATCH.pageBits,M=(1<<B)-1,pw=(w>>B)+1,ph=(h>>B)+1;
 if(POOL.pw!==pw||POOL.ph!==ph||!POOL.ptab){POOL.pw=pw;POOL.ph=ph;POOL.ptab=new Int32Array(pw*ph);POOL.pgen=new Uint32Array(pw*ph);POOL.base=0;}
 if(!POOL.slots)poolGrow(SCRATCH.startPages);
 /* A search made with keep holds its pages from the next searches until another search is made with keep. */
 if(keep)POOL.base=0;
 POOL.used=POOL.base;
 const gen=nextGen(POOL),ptab=POOL.ptab,pgen=POOL.pgen;
 /* The page last looked up is remembered: most cells asked about are next to the one before. If the pool grows,
    the search reads its arrays afresh (refresh). */
 const sc     ={Q:POOL,gen,at:null,refresh:null};
 let lpi=-1,lbase=0;
 sc.at=(x     ,y     )=>{
  if((x>>>0)>w||(y>>>0)>h)return -1;
  const pi=(y>>B)*pw+(x>>B);
  if(pi!==lpi){
   let s;
   if(pgen[pi]===gen)s=ptab[pi];
   else{if(POOL.used>=POOL.slots){poolGrow(POOL.used+1);if(sc.refresh)sc.refresh();}s=POOL.used++;ptab[pi]=s;pgen[pi]=gen;
    if(POOL.used>SCRATCH.peakPages)SCRATCH.peakPages=POOL.used;}
   lpi=pi;lbase=s<<(2*B);
  }
  return lbase|((y&M)<<B)|(x&M);
 };
 return sc;
}
/* What the last search (or the last made with keep, if asked) knew of the cell (x,y): undefined if it did not reach
   it, otherwise {reached, g, blocked, zone, penalty, height, base, layers}, each undefined where it was not worked
   out. For pulling a route straight (Move 6.1) without asking the chain again. It reads; it never takes a page. */
let LAST     =null,KEPT     =null;
function searchRecord(Q     ,gen     ,w     ,h     ,W     ,keep     ){
 const rec={Q,gen,w,h,W,nl:0,pw:0,ptab:null,pgen:null};
 if(Q===POOL){rec.pw=POOL.pw;rec.ptab=POOL.ptab;rec.pgen=POOL.pgen;}
 LAST=rec;if(keep)KEPT=Q===POOL?rec:null;
 return rec;
}
/* At the end of a search made with keep, its page table is copied: later searches write their own. */
function keepRecord(rec     ){if(rec.Q===POOL){rec.ptab=rec.ptab.slice();rec.pgen=rec.pgen.slice();}}
function recordOffset(L     ,x     ,y     ){
 if(!(x>=0&&y>=0&&x<=L.w&&y<=L.h)||(x|0)!==x||(y|0)!==y)return -1;
 if(L.Q!==POOL)return L.Q.gen===L.gen?y*L.W+x:-1;
 const B=SCRATCH.pageBits,M=(1<<B)-1,pi=(y>>B)*L.pw+(x>>B);
 if(L.pgen[pi]!==L.gen)return -1;
 return (L.ptab[pi]<<(2*B))|((y&M)<<B)|(x&M);
}
P.lastSearchCell=function(x     ,y     ,kept     ){
 const L     =kept?KEPT:LAST;if(!L)return undefined;
 const o=recordOffset(L,x,y);if(o<0)return undefined;
 const Q=L.Q,g=L.gen;
 const has=(a     )=>!!a&&a[o]===g;
 if(!has(Q.stamp)&&!has(Q.bst)&&!has(Q.cst)&&!has(Q.tst))return undefined;
 let layers;if(has(Q.tst)){layers=0;for(let i=0;i<L.nl;i++)layers+=Q.T[i][o];}
 return{reached:has(Q.stamp),g:has(Q.stamp)?Q.best[o]:undefined,blocked:has(Q.bst)?Q.blk[o]===1:undefined,
  zone:has(Q.zst)?Q.zpen[o]:undefined,penalty:has(Q.cst)?Q.cpen[o]:undefined,
  height:has(Q.tst)?Q.HH[o]:undefined,base:has(Q.tst)?Q.C0[o]:undefined,layers};
};
const coreStepBlocked=P.stepBlocked,coreBlocked=P.blocked;
/* Living 1 (§2.8): a raster whose every cell is a function of `blocked` at clearance r — the horde's walkable cells
   (zombies.js hordePassability) — worked out again only where something changed since it was last read. H is the
   raster's own state (it keeps its mark there), cell its size in metres, fn(gx,gy) works one cell out, values (if
   given) is what fn writes, for the check. True: done, only the cells that could differ were asked again. False: the
   caller works out the lot (and the mark is already taken for next time).
   What a cell reads, and how each is followed: the structures (their boxes since the mark, widened by r); the hulls
   (blockedByVehicle.boxes, the route search's own contract: outside its boxes the test is false, so the boxes then
   and now are asked again); the edge of the map (fixed); whether anything here can be climbed (the grid of answers a
   man on foot is given depends on it: changed, the lot). A layer of `blocked` that closes ground on this map (the sea
   with its tide, a river) and the lot is worked out every time, as before; so is a chain that does not end in the
   core (THE CONTRACT below). S.gridRegions.check works the lot out as well and stops on any cell that differs. */
P.regionalCells=function(H     ,cell     ,r     ,fn     ,values     ){
 if(!EDITS.on){H._region=null;return false;}
 const mark=this.gridMark();
 let f=this.blocked,still=true;
 while(f&&f.layer){if(f.layer.prepare.call(this,r,false)){still=false;break;}f=f.layer.inner;}
 if(f!==coreBlocked)still=false;
 const hulls       =[],bv=this.blockedByVehicle;
 if(!(bv&&bv.boxes&&bv.boxes.call(this,r,false,hulls)))still=false;
 const fw=H.fw,fh=H.fh,climb=this.climbables>0,was=H._region,mw=this.map.w,mh=this.map.h;
 H._region=still?{mark,hulls,climb,fw,fh,mw,mh}:null;
 const edits=still&&was&&was.climb===climb&&was.fw===fw&&was.fh===fh&&was.mw===mw&&was.mh===mh?this.gridEditsSince(was.mark):null;
 if(!edits){EDITS.stats.full++;return false;}
 const n=fw*fh;let st=H._regionStamp;if(!st||st.length!==n){st=H._regionStamp=new Uint32Array(n);H._regionGen=0;}
 const gen=H._regionGen=(H._regionGen+1)>>>0||1;if(gen===1)st.fill(0);
 const todo       =[];
 const add=(x0     ,y0     ,x1     ,y1     )=>{
  const gx0=Math.max(0,Math.floor((x0-r)/cell)-1),gx1=Math.min(fw-1,Math.floor((x1+r)/cell)+1),
        gy0=Math.max(0,Math.floor((y0-r)/cell)-1),gy1=Math.min(fh-1,Math.floor((y1+r)/cell)+1);
  for(let gy=gy0;gy<=gy1;gy++)for(let gx=gx0;gx<=gx1;gx++){const i=gy*fw+gx;if(st[i]!==gen){st[i]=gen;todo.push(i);}}
 };
 for(const e of edits)add(e.x0,e.y0,e.x1,e.y1);
 for(const hs of [was.hulls,hulls])for(let i=0;i<hs.length;i+=4)add(hs[i]-hs[i+2],hs[i+1]-hs[i+3],hs[i]+hs[i+2],hs[i+1]+hs[i+3]);
 for(let q=0;q<todo.length;q++){const i     =todo[q];fn(i%fw,(i/fw)|0);}
 EDITS.stats.regional++;EDITS.stats.cells+=todo.length;
 if(EDITS.check&&values){
  const got=values.slice();
  for(let gy=0;gy<fh;gy++)for(let gx=0;gx<fw;gx++)fn(gx,gy);
  for(let i=0;i<n;i++)if(got[i]!==values[i])
   throw new Error('regional cells: cell '+(i%fw)+','+((i/fw)|0)+' is '+got[i]+' where a whole rebuild gives '+values[i]+' ('+todo.length+' of '+n+' asked again)');
 }
 return true;
};
P.pathTo=function(u     ,target     ,vehicle=false,opts     ){
 const w=this.map.w,h=this.map.h,sx=Math.round(u.x),sy=Math.round(u.y);
 if(sx<-2||sy<-2||sx>w+2||sy>h+2||this._pathCell)return this.pathToReference(u,target,vehicle);
 /* Traverse (traverse.js): a man who can go over, through or under what is in his way searches grids of his own, on
    which what he could cross is open (travClass), and pays for each cell and step over it what crossing it costs him
    in time (tv.step); the chain of `blocked` is asked with his crossings open (_travAsk) for the length of the search.
    Null for a vehicle, one of the infected, or anybody when the model is off: the search below as before. */
 const tv=!vehicle&&this.travSearch?this.travSearch(u):null;
 if(!tv)return fastSearch.call(this,u,target,vehicle,opts,null);
 const was=this._travAsk;this._travAsk=true;
 try{return fastSearch.call(this,u,target,vehicle,opts,tv);}finally{this._travAsk=was;}
};
/* Three trades 7.6 (performance), OFF: a long route searched with its heuristic weighted (weighted A*: the distance still
   to go counted 1.3 times over 60 m; short routes exact). Measured (UPDATE-TRADES-76.md): 10% off a seizure's step, 8%
   on Lift after lift's, nothing on a skirmish's, and it moved outcomes (the routes cut more open ground). Kept as a
   switch for a later look: S.routeWeightModel.on = true. A battle that sets its own weight (the trenches) keeps it. */
const LONG_ROUTE=S.routeWeightModel||(S.routeWeightModel={on:false,from:60,weight:1.3});
/* (Wheels and tracks 7.344) A HULL'S SEARCH IS SIZED BY ITS ROUTE. The cells a search opens before it finds the way grow
   with the square of the way's length (the ground round the line it may have to go round: measured on three kilometre
   fields, 0.5 to 1.3 times L squared for routes of 110 to 480 m), and 12,000 cells is a route of about 110 m. Past that a
   vehicle's search gave up on ground it could drive: a Mule 60 m from a section found no way to a drop 155 m off that the
   other Mule beside it found, and carriers and gun trucks stood "holding here" for want of a route to a fire position.
   A man's long way is a plan and its legs (ways.js), each leg a short search; a vehicle's is one search, so it is given
   L squared, up to 60,000 (a route of about 250 m; a search that finds nothing at 60,000 has cost some 50 ms). */
const VEHICLE_SEARCH=S.vehicleSearchModel||(S.vehicleSearchModel={on:true,perArea:1,cap:60000});
function searchBudget(sim     ,vehicle     ,start     ,gx        ,gy        ){
 const base=sim.pathBudget||12000;
 if(!vehicle||VEHICLE_SEARCH.on!==true)return base;
 const L2=(gx-start.x)*(gx-start.x)+(gy-start.y)*(gy-start.y);
 return Math.max(base,Math.min(VEHICLE_SEARCH.cap,Math.round(VEHICLE_SEARCH.perArea*L2)));
}
function routeWeight(sim     ,sx     ,sy     ,gx     ,gy     ){
 if(sim.pathWeight)return sim.pathWeight;
 return LONG_ROUTE.on===true&&Math.hypot(gx-sx,gy-sy)>LONG_ROUTE.from?LONG_ROUTE.weight:1;
}
/* The zones by strip of the field (7.6): every new cell a search opened walked every zone on the map for the few it is
   in (a river battle's woods are a hundred and fifty groves). Each zone is listed in the 16 m strips its reach covers,
   in the zones' own order, so a cell asks only its strip's and sums the same zones in the same order. Made again when
   the zones change (their list, its length, or where one is). */
const ZONE_STRIP=16;
function zoneStrips(sim     ){
 const Z=sim.zones,n=Z.length;let sig=n;
 for(let i=0;i<n;i++){const z=Z[i];sig=(sig*31+((z.x*8)|0)+((z.y*8)|0)*7+((z.r*8)|0)*13)|0;}
 const c=sim._zoneStrips;
 if(c&&c.list===Z&&c.n===n&&c.sig===sig)return c;
 const strips=new Map();
 for(let i=0;i<n;i++){const z=Z[i],ar=Math.abs(z.r);if(!(ar>0)||!(Math.abs(z.x)<1e9))continue;
  const a=Math.floor((z.x-ar)/ZONE_STRIP),b=Math.floor((z.x+ar)/ZONE_STRIP);
  for(let s=a;s<=b;s++){let L=strips.get(s);if(!L)strips.set(s,L=[]);L.push(z);}}
 return sim._zoneStrips={list:Z,n,sig,strips,none:[]};
}
function fastSearch(           u     ,target     ,vehicle     ,opts     ,tv     ){
 const r=vehicle?(u.navRadius||1.6):.29,w=this.map.w,h=this.map.h,W=w+1;
 const start={x:Math.round(u.x),y:Math.round(u.y)},tvOn=!!tv,tvAlt     =tvOn?{steps:{},cells:{}}:null;
 const keep=!!(opts&&opts.keep);
 const sc     =scratchFor(this,w,h,W,keep),Q     =sc.Q,gen=sc.gen,at     =sc.at;
 /* The arrays as locals, as before; read again if the pool grows during the search. */
 let stamp=Q.stamp,best=Q.best,parent=Q.parent,bst=Q.bst,blk=Q.blk,zst=Q.zst,zpen=Q.zpen,hst=Q.hst,hv=Q.hv,cst=Q.cst,cpen=Q.cpen,tst=Q.tst,HH=Q.HH,C0=Q.C0;
 const TV     =Q.T;
 sc.refresh=()=>{stamp=Q.stamp;best=Q.best;parent=Q.parent;bst=Q.bst;blk=Q.blk;zst=Q.zst;zpen=Q.zpen;hst=Q.hst;hv=Q.hv;cst=Q.cst;cpen=Q.cpen;tst=Q.tst;HH=Q.HH;C0=Q.C0;};
 const rec=searchRecord(Q,gen,w,h,W,keep);
 /* The box the search keeps to, if asked. */
 let boxed=false,bx0=0,by0=0,bx1=0,by1=0;
 if(opts&&opts.box!=null){boxed=true;const b=opts.box;
  if(typeof b==='number'){const s=b/2;bx0=start.x-s;bx1=start.x+s;by0=start.y-s;by1=start.y+s;}
  else{bx0=b.x0;by0=b.y0;bx1=b.x1;by1=b.y1;}}
 /* The hulls a man (or, for a vehicle, the hulls it is planning round) could be stopped by, as boxes; null, and
    blockedByVehicle is asked everywhere. Read once, at the first cell or step that needs them. */
 let boxes     =null,nb=-1,hbw=0,hbh=0,hbs     =null,hbg=0;
 /* And which 8 m squares of the field any box reaches into, so that a cell or step far from every hull is answered
    by one read rather than a walk over all of them: with a company's lorries and carriers on the field, and every
    hull within 90 m for a vehicle's own route, that walk was made for every step of every search. A box is marked a
    centimetre wider than it is, far more than the rounding of the test below, so no square a box reaches is missed;
    a box whose numbers are not numbers marks nothing and sends every question to the walk, as before. */
 const prepBoxes     =()=>{
  const bb=this.blockedByVehicle,out       =[];boxes=bb&&bb.boxes&&bb.boxes.call(this,r,vehicle,out)?out:null;nb=boxes?boxes.length:0;
  if(!nb)return;
  hbw=((w/HULL_SQ)|0)+1;hbh=((h/HULL_SQ)|0)+1;
  if(HULL.n<hbw*hbh){HULL.n=hbw*hbh;HULL.s=new Uint32Array(HULL.n);HULL.gen=0;}
  if(++HULL.gen>=0xfffffff0){HULL.gen=1;HULL.s .fill(0);}
  hbs=HULL.s;hbg=HULL.gen;
  for(let i=0;i<nb;i+=4){
   const bx=boxes[i],by=boxes[i+1],rx=boxes[i+2]+.01,ry=boxes[i+3]+.01;
   if(!(Math.abs(bx)<1e9&&Math.abs(by)<1e9&&rx>=0&&rx<1e9&&ry>=0&&ry<1e9)){hbs=null;return;}
   const x0=Math.max(0,Math.floor((bx-rx)/HULL_SQ)),x1=Math.min(hbw-1,Math.floor((bx+rx)/HULL_SQ));
   const y0=Math.max(0,Math.floor((by-ry)/HULL_SQ)),y1=Math.min(hbh-1,Math.floor((by+ry)/HULL_SQ));
   for(let b=y0;b<=y1;b++)for(let a=x0;a<=x1;a++)hbs[b*hbw+a]=hbg;
  }
 };
 const hullAt     =(x     ,y     )=>{
  if(nb<0)prepBoxes();
  if(boxes){
   if(hbs){const a=(x/HULL_SQ)|0,b=(y/HULL_SQ)|0;if(x>=0&&y>=0&&a<hbw&&b<hbh&&hbs[b*hbw+a]!==hbg)return false;}
   let near=false;
   for(let i=0;i<nb;i+=4)if(!(Math.abs(x-boxes[i])>boxes[i+2]+1e-6)&&!(Math.abs(y-boxes[i+1])>boxes[i+3]+1e-6)){near=true;break;}
   if(!near)return false;
  }
  return this.blockedByVehicle(x,y,r,vehicle);
 };
 /* The `blocked` chain, read as arrays. With the cost chain baked, about a third of what was left of a search was
    this chain, asked once for every new cell: the river's wrapper (waters.js), the sea's (landing.js), then the
    core, which looked its navigation grid up in a Map, then blockedByVehicle, which walked every hull and every
    landing craft through a closure — on a field with no river, no sea and no vehicle near.
    THE CONTRACT for anything that wraps `blocked`: if it only closes more ground (true where it says so, otherwise
    whatever the wrapped test says), declare `.layer={inner,prepare(r,vehicle)}`, where `inner` is the `blocked` it
    wraps and `prepare` gives, for this clearance and this search, null (it closes nothing) or a pure test of a cell
    (x,y). Anything else — a wrapper that does not declare one, or a chain that does not end in the core below —
    and the chain is asked per cell as it always was. */
 let bmode=0,ng     =null,nk     =null,nbl=0,crush=0,climb=false;const bl       =[];
 const prepBlocked=()=>{
  const layers=[];let f=this.blocked;
  while(f&&f.layer){layers.push(f.layer);f=f.layer.inner;}
  if(f!==coreBlocked){bmode=2;return;}
  for(let i=0;i<layers.length;i++){const t=layers[i].prepare.call(this,r,vehicle);if(t)bl.push(t);}
  nbl=bl.length;
  crush=vehicle&&this._crushing||0;climb=!vehicle&&this.climbables>0;
  ng=this.navGrid(crush?r+crush*1000:tvOn?(climb?-r-5:-r-3):climb?-r-1:r,r);nk=ng.kept||null;
  bmode=1;
 };
 const cellBlocked     =(x     ,y     ,k     )=>{
  if(bmode===0)prepBlocked();
  if(bmode===2)return this.blocked(x,y,r,vehicle);
  for(let i=0;i<nbl;i++)if(bl[i].call(this,x,y))return true;
  if(x<2||y<2||x>w-2||y>h-2)return true;
  let c     =ng[k];
  if(!c){c=coverAsk(this,nk,k,x,y,r,crush,climb,tvOn);ng[k]=c;}
  return c===2||hullAt(x,y);
 };
 const isBlocked0=(x     ,y     )=>{
  if(x<0||y<0||x>w||y>h)return this.blocked(x,y,r,vehicle);
  const k=y*W+x,o=at(x,y);if(bst[o]===gen)return blk[o]===1;
  const b=cellBlocked(x,y,k);bst[o]=gen;blk[o]=b?1:0;return b;
 };
 const isBlocked=boxed?(x     ,y     )=>x<bx0||x>bx1||y<by0||y>by1||isBlocked0(x,y):isBlocked0;
 const goal={x:clamp(Math.round(target.x),2,w-2),y:clamp(Math.round(target.y),2,h-2)};
 if(isBlocked(start.x,start.y)){let pick=null,pd=Infinity;for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++){const x=start.x+dx,y=start.y+dy;if(isBlocked(x,y))continue;const d=(x-u.x)*(x-u.x)+(y-u.y)*(y-u.y);if(d<pd){pd=d;pick={x,y};}}if(pick){start.x=pick.x;start.y=pick.y;}}
 if(isBlocked(goal.x,goal.y)){const choices=[];for(let dx=-4;dx<=4;dx++)for(let dy=-4;dy<=4;dy++)if(!isBlocked(goal.x+dx,goal.y+dy))choices.push({x:goal.x+dx,y:goal.y+dy});choices.sort((a,b)=>dist(a,target)-dist(b,target));if(!choices.length)return[];Object.assign(goal,choices[0]);}
 if(start.x<0||start.y<0||start.x>w||start.y>h){if(tvOn)this._travAsk=false;return this.pathToReference(u,target,vehicle);}
 const zones=this.zones,gx=goal.x,gy=goal.y,ZS=zoneStrips(this);
 const threat=u.memory&&this.time-u.memory.time<10?u.memory:null,risk=u.team!==undefined&&!vehicle? .12:0;
 /* The zone penalty and the threat ring of a cell, summed as the edge loop summed them. A zone the cell is not even
    level with (as far off east or west as its radius, or more) is passed by unmeasured: its square of the distance
    could not be less than the square of the radius (a square is that number times itself, and rounds no lower than
    the radius times itself), so it adds nothing. Most of a village's two dozen zones are that far from most cells. */
 const cellPenalty=(x     ,y     ,o     )=>{
  if(cst[o]===gen)return cpen[o];
  let p;
  if(zst[o]===gen)p=zpen[o];
  else{p=0;const L=ZS.strips.get(Math.floor(x/ZONE_STRIP))||ZS.none;for(let i=0;i<L.length;i++){const z=L[i],ax=x-z.x;if(!(Math.abs(ax)>=Math.abs(z.r))&&ax**2+(y-z.y)**2<z.r*z.r)p+=z.type==='rubble'?.35:z.type==='mud'?.2:.1;}zst[o]=gen;zpen[o]=p;}
  if(threat&&(x-threat.x)**2+(y-threat.y)**2<144)p+=risk;
  cst[o]=gen;cpen[o]=p;return p;
 };
 this._pathCell=(slot     ,x     ,y     ,fn     )=>{
  if(x<0||y<0||x>w||y>h)return +fn.call(this,x,y);
  const o=at(x,y);
  if(!Q.ms[slot]){Q.ms[slot]=new Uint32Array(Q.cells);Q.mv[slot]=new Float64Array(Q.cells);}
  if(Q.ms[slot] [o]===gen)return Q.mv[slot] [o];
  const v=+fn.call(this,x,y);Q.ms[slot] [o]=gen;Q.mv[slot] [o]=v;return v;
 };
 const cost=this.routeCost||null;
 /* The cost chain, read lazily at the first edge priced — when the chain itself would first have been called.
    THE CONTRACT for anything that wraps routeCost: declare `.layer={inner,prepare(u,vehicle)}`, where `inner` is the
    routeCost it wraps and `prepare` gives, for this man and this search, null (it adds nothing) or a function of a
    cell (x,y) — the number the wrapper adds for the cell stepped into, the same for every edge into it, depending
    only on the cell, his side and his cost profile, with no side effects. A wrapper that does not declare one (or
    a chain that does not end in battlefield.js's `.base`, whose prepare gives the slope's factor k, the height of a
    cell, and the number for a cell or null) is called per edge as it always was: right, but slower. A number below
    nought is allowed: the search sees it when it bakes the cell and from then on prices every step (`sure`).
    One that declares a layer whose number depends on the cell stepped FROM, or that changes anything, gives wrong
    routes without a sound — which test-engine-60-routes.cjs is there to catch.
    (The way 7.287) A layer whose price depends on the way a step goes into the cell (steep ground: up a crag is not across
    it) gives its function an `.edge(x, y, dx, dy)`: what a step into (x, y) going (dx, dy) adds, nought or more. Its
    cell's own number is then the most any step into the cell adds, and the search asks `.edge` for every step into a
    cell whose number is above nought (nought: no step into it adds anything). The wrapper it declares the layer for adds
    the same, per edge, so the classic search gives the same routes. */
 let costMode=cost?0:-1,baseK=0,baseH     =null,baseC     =null,baseS=null,nl=0;const lay       =[],edg       =[];
 /* Whether every step's penalty is known to be a number no less than nought: the zone, the threat ring, the slope,
    and every number baked so far. While it is, a step into a cell already reached by a route no longer than this
    one plus the step cannot do better — adding a penalty of nought or more to a sum never makes it smaller, in
    floating point as on paper — and the search passes it by without pricing it, as the edge loop would have after
    pricing it. Most steps out of a cell lead back into cells already reached. A chain priced per edge
    (costMode 2) is never passed by: it is called exactly as often as it was. */
 let sure=costMode<0;
 const prepCost=()=>{
  const layers=[];let f=cost;
  while(f&&f.layer){layers.push(f.layer);f=f.layer.inner;}
  if(!(f&&f.base)){costMode=2;return;}
  const b=f.base.prepare.call(this,u,vehicle);baseK=b.k;baseH=b.height;baseC=b.cell;baseS=b.slope||null;
  for(let i=layers.length-1;i>=0;i--){const t=layers[i].prepare.call(this,u,vehicle);if(t){lay.push(t);edg.push(typeof t.edge==='function'?t.edge:null);}}
  nl=lay.length;while(Q.T.length<nl)Q.T.push(new Float64Array(Q.cells));rec.nl=nl;
  costMode=1;sure=baseK>=0&&baseK<Infinity;
 };
 const heightOf=(x     ,y     ,o     )=>{
  if(tst[o]!==gen)bakeCell(x,y,o);
  return HH[o];
 };
 const bakeCell=(x     ,y     ,o     )=>{
  const hh     =+baseH.call(this,x,y),c0     =baseC?+baseC.call(this,x,y):0;HH[o]=hh;C0[o]=c0;
  if(!(hh-hh===0&&c0>=0))sure=false;
  for(let i=0;i<nl;i++){const v       =lay[i].call(this,x,y);TV[i][o]=v;if(!(TV[i][o]>=0))sure=false;}
  tst[o]=gen;
 };
 /* stepBlocked for a man on foot, read from its own grid: the fixed half from the grid (worked out by the core's own
    test where the grid has not seen the step yet), the vehicle half asked only inside a box round a hull. A step's
    place in the grid is the cell it leaves times four plus a number for its direction (soff), the same place
    stepBlocked works out from the step's lower corner and its slot. Once the middle of the step is on the field the
    lower corner always is. */
 const foot=!vehicle&&this.stepBlocked===coreStepBlocked&&(W|0)===W&&(h|0)===h;
 const soff       =[];for(let di=0;di<8;di++){const dx=PATH_DIRS[di][0],dy=PATH_DIRS[di][1];soff.push(((dy<0?-W:0)+(dx<0?-1:0))*4+(dy===0?0:dx===0?1:dx*dy>0?2:3));}
 let sg     =null,sk     =null;
 const prepStep=()=>{
  const climb=this.climbables>0,gk=tvOn?(climb?-r-5:-r-3):climb?-r-1:r;
  sg=stepGrid(this,gk,r,w,h);sk=sg.kept||null;
 };
 let linkK     =-1;
 const stepHit     =(pk     ,di     ,mx     ,my     )=>{
  if(mx<2||my<2||mx>w-2||my>h-2)return true;
  if(!sg)prepStep();
  const k     =pk*4+soff[di];
  let c     =sg[k];
  if(!c){c=coverAsk(this,sk,k,mx,my,r,0,this.climbables>0,tvOn);sg[k]=c;}
  if(c===3)linkK=k;
  return c===2||hullAt(mx,my);
 };
 /* Whether each straight neighbour of the cell being opened is blocked, as asked of it: the corners a diagonal step
    cuts are two of them, asked a moment before (directions 0-3 come first), so they are read back, not asked again. */
 const ob=new Uint8Array(4);
 heapCap(64);
 let hk=ROUTE.hk,hg=ROUTE.hg,hf=ROUTE.hf,hn=0;
 const startKey=start.y*W+start.x,so=at(start.x,start.y);
 hk[0]=startKey;hg[0]=0;hf[0]=0;hn=1;
 stamp[so]=gen;best[so]=0;parent[so]=-1;
 let found=-1,loops=0,ha=0,haAt=-1;
 const budget=opts&&opts.budget||searchBudget(this,vehicle,start,gx,gy),hw=routeWeight(this,start.x,start.y,gx,gy);
 try{
  while(hn&&loops++<budget){
   /* pop, exactly as Heap.pop */
   const pk=hk[0],pg=hg[0],pf=hf[0];
   hn--;
   if(hn){const lk=hk[hn],lg=hg[hn],lf=hf[hn];let i=0;
    while(i*2+1<hn){let j=i*2+1;if(j+1<hn&&hf[j+1]<hf[j])j++;if(hf[j]>=lf)break;hk[i]=hk[j];hg[i]=hg[j];hf[i]=hf[j];i=j;}
    hk[i]=lk;hg[i]=lg;hf[i]=lf;}
   const px=pk%W,py=(pk-px)/W,po=at(px,py);
   if(pg>(stamp[po]===gen?best[po]:Infinity))continue;
   if(px===gx&&py===gy){found=pk;break;}
   for(let di=0;di<8;di++){
    const dir=PATH_DIRS[di],dx=dir[0],dy=dir[1],x=px+dx,y=py+dy;
    const bt=isBlocked(x,y);
    if(di<4)ob[di]=bt?1:0;
    if(bt||dx&&dy&&(ob[dx>0?0:1]||ob[dy>0?2:3]))continue;
    if(tvOn)linkK=-1;
    if(!vehicle&&(foot?stepHit(pk,di,(px+x)/2,(py+y)/2):this.stepBlocked(px,py,x,y,r,vehicle)))continue;
    const k=y*W+x,o=at(x,y),bk=stamp[o]===gen?best[o]:Infinity,gs=pg+dir[2];
    if(sure&&gs>=bk)continue;
    let penalty=cellPenalty(x,y,o);
    if(tvOn){
     /* Over a crossing: the step's middle, then the cell (the classic search adds them in the same order). */
     if(!foot&&travClass(this,(px+x)/2,(py+y)/2,r,this.climbables>0)===3)linkK=pk*8+di;
     if(linkK>=0){const lc=tv.step(this,foot?sg:tvAlt.steps,linkK,(px+x)/2,(py+y)/2,r);if(!(lc<Infinity))continue;penalty+=lc;}
     if(bmode===1?ng[k]===3:travClass(this,x,y,r,this.climbables>0)===3){const lc=tv.step(this,bmode===1?ng:tvAlt.cells,k,x,y,r);if(!(lc<Infinity))continue;penalty+=lc;}
    }
    if(costMode===0)prepCost();
    if(costMode===1){
     const hb=heightOf(x,y,o);if(haAt!==pk){ha=heightOf(px,py,po);haAt=pk;}
     /* (High ground) a man's step priced by the time its slope costs him (battlefield.js S.slopeTime), else k |dh| */
     let c=(baseS!==null?baseS(hb-ha,dir[2]):Math.abs(hb-ha)*baseK)+C0[o];
     /* (The way 7.287) a layer that prices a step by its way in (`.edge`) is asked for the step where its cell's own number
        is above nought; nought, and no way into the cell costs anything */
     for(let i=0;i<nl;i++){const v=TV[i][o];c+=v>0&&edg[i]!==null?edg[i].call(this,x,y,dx,dy):v;}
     penalty+=c;
    }else penalty+=costMode===2?cost.call(this,u,{x:px,y:py,g:pg,f:pf},{x,y},vehicle):0;
    const g=gs+penalty;
    if(g>=bk)continue;
    stamp[o]=gen;best[o]=g;parent[o]=pk;
    let hd;if(hst[o]===gen)hd=hv[o];else{hd=Math.hypot(x-gx,y-gy);hst[o]=gen;hv[o]=hd;}
    const f=g+hw*hd;
    /* push, exactly as Heap.push */
    if(hn>=ROUTE.cap){heapCap(hn+1);hk=ROUTE.hk;hg=ROUTE.hg;hf=ROUTE.hf;}
    let i=hn++;
    while(i){const q=(i-1)>>1;if(hf[q]<=f)break;hk[i]=hk[q];hg[i]=hg[q];hf[i]=hf[q];i=q;}
    hk[i]=k;hg[i]=g;hf[i]=f;
   }
  }
 }finally{this._pathCell=null;if(keep&&Q===POOL){POOL.base=POOL.used;SCRATCH.keptPages=POOL.base;keepRecord(rec);}}
 if(found<0)return[];
 const path=[];let k=found;
 while(k!==startKey){const x=k%W,y=(k/W)|0;path.push({x,y});k=parent[at(x,y)];if(k<0)break;}
 path.reverse();
 return path;
}
/* Whether the line from `source` to `target` is obstructed by anything other than `b` itself.
   sim-fastpath.js replaces this with an early-exit version that returns the same answer, and answers in place of
   this one without calling it: so it does so only while what it wraps is this very function (`.core`). A wrapper
   of losBlocked made before sim-fastpath.js loads turns the fast answers off altogether; one made after it is
   called as any wrapper is. Wrap it after sim-fastpath.js, or not at all (UPDATE-ENGINE-60.md). */
P.losBlocked=function(source     ,target     ,ignore     ,b     ){const r=this.ray(source,target,ignore);return !!(r&&r.o!==b);};
P.losBlocked.core=true;
/* (The eye in a hull 7.347) A question that wants only to know whether anything is in the way, or anything but the thing
   looked at, asks losBlocked: by the line above that is ray's answer, and sim-fastpath.js gives it without a list of
   every structure along the line. A crew reading the ground for a fire position (ai-vehicles.js) and a gunner looking
   for a crewman out of his armour (hatch-shot.js) had asked ray for the nearest thing struck, of two to three hundred
   structures a line, to learn only that: about 2% of a skirmish with armour. Off: they ask ray, as before. */
S.losAskModel={on:true};
/* A man leaning round a corner looks from where his head is, and is seen by what shows of him: his body
   if anything of it is in view, or else his head and shoulder out past the edge — which is seen, but is
   harder to pick out (corners.js reads `_sightPart`). Nobody leaning, and this is the test it always was. */
/* Where a man looks from (One world, 2026-11-17): his eye by posture and build, leaning if he leans. Standing or
   kneeling his head is over his feet; lying down it is not: he lies along his facing, on his elbows behind the weapon,
   his head 0.58 m ahead of the place he is at (ragdoll.js reads the same number for the head it draws), and it is the
   ground there that his eye is 0.4 m over, not the ground under his middle. Up a bank that is the difference between
   looking over the crest and looking into it. sight-lines.js and smoke.ts ask this, so every line agrees.
   (One eye 7.47.1: and so does every other place a man looks from: a thing he might see, a mast on the skyline, an
   aircraft, a lamp to shoot out, a device's flash, the camera through his eyes. A spot a man might take is asked the
   same way, eyeAtSpot, lying there facing what he would watch.) */
S.proneHead={ahead:.58};
S.eyeHeight={prone:.4,crouch:1.1,stand:1.65,vehicle:2};
function eyeAtXY(sim     ,x     ,y     ,posture     ,ang     ,k     ,o     ){
 const E=S.eyeHeight;
 if(posture==='prone'){
  const r=S.proneHead.ahead*k,hx=x+Math.cos(ang||0)*r,hy=y+Math.sin(ang||0)*r;
  o.x+=hx-x;o.y+=hy-y;o.z=(sim.heightAt?.(hx,hy)||0)+E.prone*k;return o;
 }
 o.z=(sim.heightAt?.(x,y)||0)+(posture==='crouch'?E.crouch:E.stand)*k;return o;
}
P.eyeAt=function(a     ,o     ){
 o=o||{x:0,y:0,z:0};
 o.x=a.lean?a.x+a.leanX:a.x;o.y=a.lean?a.y+a.leanY:a.y;
 /* (Vision points 7.99) a vehicle's eye is the place its seeing is done: the one it is looking out of, or its first
    (vision.ts); 2 m over the ground under it where it has none */
 if(a.vehicle){if(this.visionEyeAt&&this.visionEyeAt(a,o))return o;o.z=(this.heightAt?.(a.x,a.y)||0)+S.eyeHeight.vehicle;return o;}
 /* his build only if he is a man of the battle: a place or a hide asked as if a man stood there is of standard build,
    and is never given a body record of its own (physique.js bodyOf makes one for whatever it is handed) */
 return eyeAtXY(this,a.x,a.y,a.posture,a.angle,a.id!=null&&this.bodyK?this.bodyK(a):1,o);
};
/* where a man would look from at spot p in a posture, facing toward a point (a man of standard build; no one is there) */
P.eyeAtSpot=function(p     ,posture     ,toward     ,o     ){
 o=o||{x:0,y:0,z:0};o.x=p.x;o.y=p.y;
 const ang=toward?Math.atan2(toward.y-p.y,toward.x-p.x):0;
 return eyeAtXY(this,p.x,p.y,posture,ang,1,o);
};
/* (In strength 7.94) Where an eye looks at a vehicle: 1.7 m over the ground under it, or, on a vehicle lower than that
   would allow, at the share of its height a man's chest is of his (1.4 m of 1.8). A man is looked at on his body; a
   vehicle was looked at 1.7 m up whatever its size, and a saloon is 1.45 m, a motorbike 1.15 to 1.25: the point was in
   the air over the roof and the seat, seen over a wall that hides the car (a tier of HESCO is 1.37 m), and the line
   never met the car's own box. A vehicle 2.18 m tall or more (a lorry, a van, an armoured hull) is looked at where it
   was. sight-lines.js asks the same, so the batch and a line worked out on the spot agree. Switched off, 1.7 m for
   every vehicle, as before. */
const HULL_LOOK={on:true,part:1.4/1.8};
S.hullLookModel=HULL_LOOK;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('hullLookModel'))L.push('hullLookModel');}
S.hullLook=function(b     ){if(HULL_LOOK.on!==true)return 1.7;const z=b.h>0?b.h*HULL_LOOK.part:Infinity;return z<1.7?z:1.7;};
/* (Vision points 7.99) Where an eye looks at b, and at b's head leaning round a corner: the two points `sight` looks at,
   written once (sight-lines.js and vision.ts ask them too). */
P.lookPoint=function(b     ,o     ){o.x=b.x;o.y=b.y;o.z=(this.heightAt?.(b.x,b.y)||0)+(b.vehicle?S.hullLook(b):(b.posture==='prone'?.4:b.posture==='crouch'?.95:1.4)*(this.bodyK?this.bodyK(b):1));return o;};
P.leanPoint=function(b     ,o     ){o.x=b.x+b.leanX;o.y=b.y+b.leanY;o.z=(this.heightAt?.(b.x,b.y)||0)+(b.posture==='prone'?.35:b.posture==='crouch'?1.15:1.55)*(this.bodyK?this.bodyK(b):1);return o;};
P.sight=function(a     ,b     ){this._sightPart=null;
 /* (Vision points 7.99) A vehicle sees b if a place its seeing is done from, manned by a man able to and looking his way,
    has a line to him (vision.ts: 1 seen, 2 seen by his leaning head, 0 not); the smoke then looked through from it. */
 if(a.vehicle&&this.visionSight){const k=this.visionSight(a,b);if(k!==undefined){if(k===2)this._sightPart=b;const clear=k!==0&&this.smokeClear(a,b);this.visionLeave(a);return clear;}}
 /* A line worked out before it was asked for (sight-lines.js: at the end of the last step, for the men who were
    going to look round in this one) is that line; smoke is still looked through as it is now, below. */
 const pre=this._sightPre?this._sightPre(a,b):undefined;
 if(pre!==undefined){if(!pre.visible)return false;this._sightPart=pre.part;}
 else{
 const source=this._sightFrom||(this._sightFrom={x:0,y:0,z:0}),target=this._sightTo||(this._sightTo={x:0,y:0,z:0});this.eyeAt(a,source);this.lookPoint(b,target);/* Striking the thing you are looking at is not an obstruction. The old form ignored one
    vehicle — the observer if it was one, otherwise the target — so when BOTH ends were
    vehicles the ray terminated on the target's own hull and reported the line blocked.
    Two vehicles could therefore never see each other, and no armour ever engaged armour. */
 if(this.losBlocked(source,target,a.vehicle?a:null,b)){
  /* (Quarters 7.424) his head out past the end of what hides his chest, or over the top of it (come-up.ts headOver) */
  if(b.vehicle||!b.lean&&!(this.headOver&&this.headOver(b)))return false;
  if(b.lean)this.leanPoint(b,target);else this.eyeAt(b,target);
  if(this.losBlocked(source,target,a.vehicle?a:null,b))return false;
  this._sightPart=b;
 }
 }
 /* Smoke on the line (smokeClear below; smoke.ts adds the field's optical depth with S.smokeFieldModel on). */
 return this.smokeClear(a,b);};
/* Smoke on a line of sight: a cloud is a disc, and a line passing within its radius of its middle is no line. */
P.smokeClear=function(a     ,b     ){
 for(const smoke of this.smokes){const dx=b.x-a.x,dy=b.y-a.y,t=clamp(((smoke.x-a.x)*dx+(smoke.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);if(Math.hypot(a.x+dx*t-smoke.x,a.y+dy*t-smoke.y)<smoke.r)return false;}
 return true;};
/* Every file that makes smoke makes it through here (Seed 7.1): the cloud the creator built goes onto the battle's
   list. smoke.ts wraps it, and with its field on turns each kind into a source burning into the field. */
P.smokeAdd=function(kind     ,x     ,y     ,opts     ){if(opts&&opts.disc&&this.smokes)this.smokes.push(opts.disc);return opts&&opts.disc||null;};
P.perceive=function(u     ){const sightRange=(u.role==='SCOUT'?46:u.role==='MARKSMAN'?50:36)*this.visibility;u.seen=[];for(const v of this.perceptionCandidates(u)){if(!v.alive||v.team===u.team)continue;const conceal=this.zones.some((z     )=>z.type==='grove'&&dist(v,z)<z.r)?.6:1,range=sightRange*conceal;if(dist(u,v)<range&&this.sight(u,v))u.seen.push(v.id);}if(u.seen.length){const ts=u.seen.map((id     )=>this.entity(id));ts.sort((a     ,b     )=>(u.weapon==='AT'&&a.vehicle?-100:dist(u,a))-(u.weapon==='AT'&&b.vehicle?-100:dist(u,b)));const t=ts[0];u.memory={x:t.x,y:t.y,time:this.time,id:t.id,vehicle:!!t.vehicle,source:'sight'};}if(u.memory&&this.time-u.memory.time>14)u.memory=null;};
P.groupKey=function(u     ){return u.squad;};
/* Who the planner is allowed to move. Written out by hand as `u.team===1||this.autoplay&&
   !u.manual` in five different files, which had already drifted apart in two of them; one
   method, overridden by reins.js when per-section control is loaded. */
P.aiControls=function(u     ){return !!u&&u.alive&&(u.team===1||(this.autoplay&&!u.manual));};
P.setAutoplay=function(on     ){this.autoplay=on;this.planAt=0;for(const u of this.units)if(!u.team){u.manual=false;u.commitUntil=0;u.path=[];u.order='hold';}this.armorManual=false;this.log(on?'OBSERVER MODE':'PLAYER COMMAND',on?'Dynamic commanders enabled for both forces.':'Friendly squads await orders.');};
P.planSquads=function(forced     ){if(this.stepCompany)return this.stepCompany(forced);const assigned=[new Map(),new Map()];for(let team=0;team<2;team++){const reports=this.units.filter((u     )=>u.alive&&u.team===team&&u.memory&&this.time-u.memory.time<12).map((u     )=>({...u.memory}));this.contacts[team]=reports;const groups=this.squads.filter((s     )=>s.team===team);for(const squad of groups){const us=this.units.filter((u     )=>u.alive&&u.squad===squad.key);if(!us.length){delete this.plans[squad.key];continue;}const center={x:us.reduce((a     ,u     )=>a+u.x,0)/us.length,y:us.reduce((a     ,u     )=>a+u.y,0)/us.length},pressure=us.reduce((a     ,u     )=>a+u.suppression,0)/us.length,morale=us.reduce((a     ,u     )=>a+u.morale,0)/us.length;
 const horizon=this.squadContactHorizon?this.squadContactHorizon(us):48;const local=reports.filter((p     )=>dist(center,p)<horizon).sort((a     ,b     )=>dist(center,a)-dist(center,b)),contact=local[0]||null,knownCount=new Set(local.filter((p     )=>p.source!=='sound').map((p     )=>p.id)).size;
 if(contact)for(const u of us)if(!u.memory||u.memory.time<contact.time-1)u.memory={...contact,source:'report'};
 const objectives=this.sectors.map((p     )=>{const assignedN=assigned[team].get(p.id)||0,enemy=p.owner!==team;return{p,score:dist(center,p)*.38+assignedN*18-(enemy?14:0)-(p.owner===1-team?8:0)-p.weight*3+squad.index*.15*(p.id-1)};}).sort((a     ,b     )=>a.score-b.score);let objective=objectives[0].p;const old=this.plans[squad.key];if(old&&this.time-old.since<9&&old.objective!==undefined)objective=this.sectors[old.objective];assigned[team].set(objective.id,(assigned[team].get(objective.id)||0)+1);
 /* Seizing ground the team does not hold is the mission, so ADVANCE outbids the reactive
   options while an objective is still in enemy or neutral hands. Before contacts were
   ever registered this did not matter - ADVANCE was the only choice on the board. */
 let choices=[{state:'ADVANCE',score:objective.owner===team?10:22,reason:'Maneuver toward an uncovered sector'}];if(objective.owner===team)choices.push({state:'DEFEND',score:contact?25:13,reason:'Protect a held sector from reported approaches'});
 if(contact){choices.push({state:'SUPPRESS',score:squad.type==='SUPPORT'?32:us.some((u     )=>u.weapon==='MG')?20:8,reason:'Use automatic weapons to pin reported threats'});/* Flanking is a manoeuvre, not a posture: its appeal decays the longer a squad has been
   doing it, so a repositioning eventually gives way to fighting or taking ground. */
  choices.push({state:'FLANK',score:(squad.type==='RECON'?28:20)+squad.aggression*4-pressure*15-(old?.state==='FLANK'?Math.min(20,(this.time-old.since)*1.6):0),reason:'Change the firing angle around observed resistance'});choices.push({state:'ASSAULT',score:us.length>knownCount?18+squad.aggression*8:5,reason:'Local strength favors a short covered assault'});if(contact.vehicle&&us.some((u     )=>u.weapon==='AT'))choices.push({state:'ANTI-ARMOR',score:40,reason:'Rocket team seeks a clear shot at reported armor'});}
 if(pressure>.48||morale<.38||us.length<=squad.initial*.35)choices.push({state:'WITHDRAW',score:55,reason:'Casualties or suppression require rally and recovery'});
 if(old?.state==='WITHDRAW'&&this.time-old.since<12)choices.push({state:'WITHDRAW',score:60,reason:'Hold rally interval before re-engagement'});
 if(this.doctrines[team]==='METHODICAL')choices.forEach(c=>{if(['SUPPRESS','DEFEND'].includes(c.state))c.score+=6;});if(this.doctrines[team]==='AGGRESSIVE')choices.forEach(c=>{if(c.state==='ASSAULT')c.score+=8;});
 // Persistent per-squad preference breaks symmetry without rerolling every tick.
 choices.forEach(c=>{if(c.state==='FLANK')c.score+=squad.flankSign*2;if(old?.state===c.state)c.score+=5;});choices.sort((a,b)=>b.score-a.score);let choice     =choices[0];if(old&&this.time-old.since<8&&choice.state!=='WITHDRAW')choice={state:old.state,reason:old.reason};
 const goal=choice.state==='WITHDRAW'?{x:this.bases[team],y:clamp(center.y,8,this.map.h-8)}:{x:objective.x,y:objective.y};this.plans[squad.key]={...choice,center,pressure,morale,contact,goal,objective:objective.id,since:old?.state===choice.state&&old.objective===objective.id?old.since:this.time,options:choices.map(c=>({state:c.state,score:Math.round(c.score)})),type:squad.type,team};if(old?.state!==choice.state){this.metrics.planChanges++;if(!team||this.autoplay)this.log(squad.key+' / '+choice.state,choice.reason);}
 }}
};
P.assignTactical=function(u     ,p     ,intent     ,c     =null){if(this.time<(u.commitUntil||0)&&u.path.length)return;const route=c?.route||this.pathTo(u,p);u.path=route;u.order='hold';u.goal={...p};u.tacticalGoal={...p};u.coverId=c?.id??null;u.commitUntil=this.time+4+(u.id%3);u.intent=intent;u.lastRouteAt=this.time;};
P.thinkUnit=function(u     ){this.perceive(u);if(this.aiThink)return this.aiThink(u);const managed=this.aiControls(u),plan=this.plans[u.squad],threat=u.memory||plan?.contact;u.reason=plan?.reason||'Player orders';u.plan=plan?.state||'MANUAL';u.posture=u.suppression>.65?'prone':u.suppression>.3&&!u.path.length?'crouch':'stand';
 if(!managed){if(u.order==='escort'){const v=this.vehicles.find((v     )=>v.team===u.team),a=threat?CinderDMath.atan2(threat.y-v.y,threat.x-v.x):v.angle,p={x:v.x-CinderDMath.cos(a)*4+CinderDMath.sin(a)*(u.id%3-1),y:v.y-CinderDMath.sin(a)*4-CinderDMath.cos(a)*(u.id%3-1)};if(this.time>(u.lastRouteAt||0)+3){u.commitUntil=0;this.assignTactical(u,p,'Following moving armor');u.order='escort';}}return;}
 if(!plan)return;const squad=this.squads.find((s     )=>s.key===u.squad),us=this.units.filter((v     )=>v.alive&&v.squad===u.squad);
 if(u.weapon==='MEDIC'&&u.medical>0&&u.suppression<.45){const patient=this.units.filter((v     )=>v.alive&&v.team===u.team&&v.hp<65&&dist(v,u)<12).sort((a     ,b     )=>a.hp-b.hp)[0];if(patient){if(dist(u,patient)<1.8&&!u.seen.length){u.path=[];const amount=Math.min(2,u.medical,75-patient.hp);patient.hp+=amount;u.medical-=amount;this.metrics.healed+=amount;u.intent='Treating wounded '+patient.squad;u.commitUntil=this.time+1;return;}if(!u.path.length||this.time>u.commitUntil){this.assignTactical(u,patient,'Reaching a wounded teammate');return;}}}
 if(u.suppression>.64){u.intent='Pinned: protect and recover';if(!u.team)this.objectives.pinned=true;if(u.smokeCharges>0&&threat&&this.time>(u.smokeAt||0)){
  /* His smoke (smoke.ts smokeAdd): with the field off the old 4 m cloud at the midpoint; on, a canister where he knows to put it. */
  this.smokeAdd('HC',(u.x+threat.x)*.5,(u.y+threat.y)*.5,{disc:{x:(u.x+threat.x)*.5,y:(u.y+threat.y)*.5,r:4,life:18},team:u.team,thrower:u,threat});
  u.smokeCharges--;this.metrics.smokes++;}if(this.time>(u.coverCheckAt||0)){u.coverCheckAt=this.time+6;const c=threat?this.safeCover(u,threat,u,true):null;if(c){u.commitUntil=0;this.assignTactical(u,c,'Crawling to protected position',c);}}return;}
 if(this.time<(u.commitUntil||0))return;
 if(u.weapon==='ENGINEER'&&(this.chargeCount?this.chargeCount(u):u.charges)>0&&threat){const obstruction=this.ray({...u,z:(this.heightAt?.(u.x,u.y)||0)+1.3},{...threat,z:(this.heightAt?.(threat.x,threat.y)||0)+1.3});/* Never demolish an objective. Breaching charges are for walls; without this guard an
   engineer standing at the headquarters would level it the moment a hostile appeared on
   the far side of it, which in survival mode is an instant loss by friendly demolition. */
if(obstruction&&!obstruction.o.vehicle&&!obstruction.o.fixture&&dist(u,obstruction.o)<3.5&&obstruction.o.material!=='steel'){
 /* (A mate's hands 7.251) the charge out of where it rides on him before it goes on the wall (mate-hands.ts: a mate's hands,
    or his own with his pack off); none to be had, no breach */
 const got=this.chargeOut?this.chargeOut(u,null):'held';
 if(got==='busy'){u.intent='Getting a charge out for a blocked firing lane';u.commitUntil=this.time+1;return;}
 if(got==='held'){obstruction.o.hp=0;if(this.chargeUsed)this.chargeUsed(u);else u.charges--;this.metrics.breaches++;this.rebuildSpatial();this.effects.push({x:obstruction.o.x,y:obstruction.o.y,z:.5,type:'blast',life:.7,max:.7});u.intent='Breaching a blocked firing lane';u.commitUntil=this.time+6;return;}}}
 if(u.path.length&&u.tacticalGoal&&dist(u,u.tacticalGoal)>1.2&&u.planAtAssignment===plan.state){u.intent=plan.state.toLowerCase()+': following committed route';return;}
 let desired={...plan.goal},intent=plan.reason;const dir=this.bases[u.team]>this.map.w/2?-1:1,offset=(u.id%3-1)*1.3;
 if(plan.state==='WITHDRAW'||u.hp<24){desired={x:this.bases[u.team],y:clamp(u.y+offset,5,this.map.h-5)};intent='Withdrawing toward rally and medical support';}
 else if(threat&&plan.state==='FLANK'){const dx=threat.x-plan.center.x,dy=threat.y-plan.center.y,len=Math.hypot(dx,dy)||1,side=squad.flankSign;desired={x:clamp(threat.x-dy/len*12*side-dx/len*4,4,this.map.w-4),y:clamp(threat.y+dx/len*12*side-dy/len*4+offset,4,this.map.h-4)};if(dist(u,desired)<4){desired={...plan.goal};intent='Flank established: exploit sector approach';this.objectives.flank=true;}}
 else if(threat&&['SUPPRESS','ANTI-ARMOR','DEFEND'].includes(plan.state)){const dx=u.x-threat.x,dy=u.y-threat.y,len=Math.hypot(dx,dy)||1,range=this.engagementStandoff?this.engagementStandoff(u):17;/* Close to within the weapon's working envelope, back off only when uncomfortably close, and otherwise hold the position already held. Driving support weapons out to their theoretical maximum range walks them off the objectives they are supposed to be covering. */const want=clamp(len,Math.min(range,40),range);desired={x:clamp(threat.x+dx/len*want,4,this.map.w-4),y:clamp(threat.y+dy/len*want+offset,4,this.map.h-4)};}
 else if(threat&&plan.state==='ASSAULT'){desired={x:threat.x-dir*5,y:clamp(threat.y+offset,4,this.map.h-4)};}
 else{const d=dist(u,desired),step=Math.min(11,d);desired={x:u.x+(desired.x-u.x)/(d||1)*step,y:u.y+(desired.y-u.y)/(d||1)*step+offset*.3};if(threat&&u.id%2!==Math.floor(this.time/7)%2&&dist(u,plan.center)<9){u.intent='Bounding overwatch: partner element moving';u.commitUntil=this.time+2;return;}}
 if(threat&&u.seen.length&&['SUPPRESS','DEFEND','ANTI-ARMOR'].includes(plan.state)){const protectedLow=this.ray({...threat,z:(this.heightAt?.(threat.x,threat.y)||0)+1.5},{...u,z:(this.heightAt?.(u.x,u.y)||0)+.7});if(protectedLow&&this.sight(u,threat)){u.path=[];u.intent='Holding protected firing lane';u.commitUntil=this.time+4;return;}}
 let c=this.safeCover(u,threat,desired,plan.state==='WITHDRAW');if(c&&dist(u,desired)>5&&dist(c,desired)>dist(u,desired)-2&&['ADVANCE','WITHDRAW','ASSAULT'].includes(plan.state))c=null;this.assignTactical(u,c||desired,intent,c);u.planAtAssignment=plan.state;
 if(threat&&u.weapon==='MG'&&!u.seen.length&&this.time-threat.time<5&&this.sight(u,threat)){u.order='suppress';u.goal={x:threat.x,y:threat.y};u.path=[];u.intent='Area fire on recent contact report';}
};
/* Where the round is put (Honours 2.8).

   A man was aimed at in one place only — the middle of his body for the posture he was in — and if
   anything was in the way of that point the shot was not fired at all, silently. A man firing over a
   parapet shows his head and shoulders and nothing else, so he could not be shot at by anybody in
   front of him while he shot at them: a dug-in section was immune to rifle fire, and the attacker
   just stood there "acquiring a sight picture" for the rest of the exercise. What a rifleman does is
   aim at what he can see of the man: the chest if it shows, the head and shoulders if that is all
   there is — a small target, which the spread already makes hard to hit, and rounds into the top of
   the parapet that keep the man behind it down.

   Fire onto a POSITION (an area target — a contact report, a window a man was seen in) may strike
   the cover at that end: rounds into the sandbags a man is behind are what suppressive fire is. What
   is still refused is a round into a wall at the firer's own end — a man behind a wall he cannot fire
   over does not empty his magazine into it. Either refusal now says why, instead of leaving whatever
   the man was last doing on his record. */
const AIM     ={chest:{prone:.4,crouch:.9,stand:1.2},head:{prone:.5,crouch:1.18,stand:1.62},coverReach:3.5,muzzleClear:1.4,
 /* The wheat 7.30.2: a shooter told to wound (aimFor 'low') lays on the hips, the pelvis in the abdomen's box (wounds.js:
    0.64-0.96 m standing), or on the lowest of him that shows over the crop; and nothing under the ears of the corn at
    the man is seen to be laid on (`crop`: the stems stop no round, but nobody aims at what he cannot see), unless the
    shooter is in the corn within `cropNear` of him. */
 low:{crouch:.5,stand:.8},lowTop:{crouch:1,stand:1.45},crop:.05,cropOver:.1,cropNear:3,   // lowTop: the shoulders, never the head
 /* Suppressive fire over the top of cover: heights above the ground at the position tried in turn,
    for cover this far in front of it. */
 over:[1.6,2,2.5],overReach:14};
/* Living 1b (F): where the round starts on the line it was laid along (P.shoot, below); `out` is sim.js's 0.45 m. */
const MUZ={on:true,out:.45};
S.muzzleLineModel=MUZ;livingSwitch('muzzleLineModel');
/* Living 1b (F), the climb is laid along the line to the mark (S.climbLineModel; the code is sim.js laySolution's, the
   seam's own file, as the 6.1 frame has it). sim.js gave the round the vertical speed that covers the climb (or the
   fall) to the mark in the flight time: the climb over the time of flight under drag. But drag slows the vertical
   speed in the same proportion as the horizontal (ballistics.js), so without gravity a round flies the straight line it
   leaves on, and that line climbs by the climb times the horizontal speed's share of the time: the range over the
   speed, not the flight time. The rest of the climb was lost. With every draw at its middle (scratchpad
   fwork/climb.cjs, the M4): a man lying, at the head of one standing 60 / 100 / 150 m off, laid 5 / 8 / 12 cm low,
   which put rounds he was sure of into the face (in a siege of twelve, the four such rounds that failed beyond 55 m
   were all fired lying, at 90-110 m, and crossed 4-6 cm under where their draw put them; scratchpad fwork/low2.cjs);
   firing down from 15 m up, 1.0 m high at 100 m and 1.9 m at 200 m, over everything. The climb is now laid along the
   line, so the round goes where it was laid: within a millimetre to 150 m, and 4 mm and 36 mm low at 200 and 300 m
   from 15 m up (the drop, left as sim.js lays it, is slowed by the drag too). Off, as sim.js laid it. */
livingSwitch('climbLineModel');
S.aimModel=AIM;
/* The muzzle is where the weapon is: out past the corner with a man leaning round it, or up over the wall
   with one firing blind over it (corners.js). */
/* His eye, his muzzle and where he is aimed at stand as high as he does (physique.js, P.bodyK: 1 for the standard man). */
P.muzzleAt=function(u     ){const gp=this.gunPoint?this.gunPoint(u):null;if(gp)return{x:gp.x,y:gp.y,z:gp.z};return{x:u.x,y:u.y,z:(this.heightAt?.(u.x,u.y)||0)+(u.vehicle?(u.muzzleZ||2.2):(u.posture==='prone'?.5:u.posture==='crouch'?1.1:1.6)*(this.bodyK?this.bodyK(u):1))};};
/* (Open sky 7.364) How far it is from a man to what he fires at. Over the ground, as it always was, while both stand on
   it; with either of them up on something or in the air (u.perchZ), the straight line between them. A weapon's reach, the
   range a man trusts and how he fires were all asked over the ground: a man 300 m overhead under a canopy was a man at
   arm's length, to be fired at with a pair at a time. */
P.rangeTo=function(u     ,target     ){
 const d=dist(u,target),a=u&&u.perchZ>0?u.perchZ:0,b=target&&target.perchZ>0?target.perchZ:0;
 if(!a&&!b)return d;
 return Math.hypot(d,(this.heightAt?.(target.x,target.y)||0)+b-(this.heightAt?.(u.x,u.y)||0)-a);
};
/* Whether a round fired along a line gets to the end of it with enough left to matter: what the ballistics
   (ballistics.js, wounds.js materialResistance) will do to it, asked before the trigger rather than after
   (The Wing 4.8). It used to be enough that the first thing in the way was wood, on the reasoning that wood
   is planks and planks are nothing to a rifle round — and a tree trunk is wood. In woodland one round in
   eleven was fired straight into a trunk, a third of a metre of timber or more, often the one the man was
   standing behind: men emptying magazines into the tree in front of them. Now the line is walked through
   everything in it — planks, a hedge, a sapling, a trunk, a wall — and priced as the round will be. */
const SHOT={carry:.35};
S.shotModel=SHOT;
P.shotCarries=function(a     ,b     ,ignore     ,target     ,energy     ){
 if(!this.materialResistance)return null;
 const hits     =[];
 for(const o of this.collisionCandidates(a,b)){
  if(o===ignore||o===target||o.editorRemoved)continue;
  const hit=segmentBox(a,b,this.worldBox?this.worldBox(o):o);
  if(hit)hits.push({t:hit.t,axis:hit.axis,o});
 }
 hits.sort((x     ,y     )=>x.t-y.t);
 const ground=this.groundHit?this.groundHit(a,b):null;
 const len=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)||1,dir     ={x:(b.x-a.x)/len,y:(b.y-a.y)/len,z:(b.z-a.z)/len};
 let left=energy;
 for(const h of hits){
  if(ground&&ground.t<h.t)return{ok:false,t:ground.t};
  if(h.o.vehicle)return{ok:false,t:h.t,o:h.o};
  left-=this.materialResistance(h.o,{energy:left},h)/Math.max(.15,Math.abs(h.nx!==undefined?dir.x*h.nx+dir.y*h.ny:(dir[h.axis]??1)));   // (Boxes that turn) a turned face's own normal
  if(left<energy*SHOT.carry)return{ok:false,t:h.t,o:h.o};
 }
 if(ground)return{ok:false,t:ground.t};
 return{ok:true,left};
};
P.aimPointFor=function(u     ,target     ){
 /* (Open sky 7.364) a man up on something (a gallery, a tree that kept his canopy, the air under it: u.perchZ) is laid on
    up there, where his eye and his body's boxes already are (observatory.ts). The point had been his chest's height over
    the ground under him whatever he stood on or hung from: of 175 rounds fired at men under canopies 60 to 100 m up, not
    one left its muzzle rising. */
 const muzzle=this.muzzleAt(u),g=(this.heightAt?.(target.x,target.y)||0)+(target.perchZ>0?target.perchZ:0),self=u.vehicle?u:null,kT=(this.bodyK?this.bodyK(target):1);
 /* A man leaning round a corner is aimed at where his chest and head are, which is out past the edge. */
 const leaning=!!(target.lean&&!target.vehicle&&this.leanPart);
 const partAt=(part     )=>leaning?this.leanPart(target,part):target;
 const spec=this.weaponSpec?this.weaponSpec(u):null,energy=spec&&spec.energy||0;
 /* Clear, or only things in the way that the round goes through with most of itself left. */
 const through=(hit     ,to     )=>{
  if(hit.o.terrain)return false;
  /* (the tracks 7.28) a bursting round does not go through anything: its fuze sets it off on the first thing it strikes
     (a brick wall, a window's frame, a tree), where a solid round would have gone on. Priced as a solid round, a
     Kestrel's 30 mm high explosive was "through" a wall nine metres in front of it and burst on it. */
  if(spec&&spec.explosive&&S.fuzeModel&&S.fuzeModel.on)return false;
  const r=energy?this.shotCarries(muzzle,to,self,target,energy):null;
  return r?r.ok:hit.o.material==='wood';
 };
 const crop=!target.vehicle&&this.standAt?this.standAt(target.x,target.y):null;
 const cropTop=crop&&Math.hypot(target.x-muzzle.x,target.y-muzzle.y)>AIM.cropNear?g+crop.height:-Infinity;
 const tryAt=(z     ,p=target)=>{if(z<cropTop+AIM.crop)return{hit:null,ok:false,z,crop:true};const to={x:p.x,y:p.y,z},hit=this.ray(muzzle,to,self);return{hit,ok:!hit||hit.o===target||through(hit,to),z};};
 if(leaning&&!(target.id==null||typeof target.id==='string')){
  const posture=target.posture==='prone'?'prone':target.posture==='crouch'?'crouch':'stand';
  for(const part of ['chest','head']){
   /* Lying, the head out past the edge is its box where it lies (S.lyingBodyModel, below; corners.js slides it out). */
   const lh=part==='head'&&posture==='prone'&&S.lyingBodyModel&&S.lyingBodyModel.on?this.bodyVolumes(target).find((b     )=>b.region==='brain'):null;
   const p=lh?{x:lh.x,y:lh.y}:partAt(part),r=tryAt(lh?lh.z+lh.h/2:g+AIM[part][posture]*kT,p);
   if(r.ok)return{z:r.z,part,x:p.x,y:p.y};
  }
 }
 const struck=(r     )=>{const t=r.hit?r.hit.t:1;return{x:muzzle.x+(target.x-muzzle.x)*t,y:muzzle.y+(target.y-muzzle.y)*t};};
 if(target.aimZ!=null||target.vehicle||target===this.tank){
  const r=tryAt(target.aimZ!=null?target.aimZ:g+1.4);
  if(r.ok)return{z:r.z,part:'mass'};
  const at=struck(r);
  return{z:null,why:Math.hypot(at.x-muzzle.x,at.y-muzzle.y)<AIM.muzzleClear?'muzzle':'covered'};
 }
 const area=target.id==null||typeof target.id==='string';
 const posture=target.posture==='prone'?'prone':target.posture==='crouch'?'crouch':'stand';
 /* Living 1b (F): the head of a man lying down is where it lies, along him from his middle (wounds.js: 0.62 m, its box
    0.18-0.45 m over the ground under it, battlefield.js S.lyingBodyModel), and that is where a round for it is laid.
    It was laid over his middle, half a metre up, which is over his back and over everything lying there: at a walker
    lying 5-10 m off, not one of 480 such rounds struck anything (scratchpad fwork/range.cjs), and in five battles one of
    181 struck the head of the one it was fired at. Switched off, over his middle as before. */
 const lying=!area&&posture==='prone'&&S.lyingBodyModel&&S.lyingBodyModel.on&&!target.vehicle;
 const headAt=()=>{
  const lh=lying?this.bodyVolumes(target).find((b     )=>b.region==='brain'):null;
  if(lh){const p={x:lh.x,y:lh.y},r=tryAt(lh.z+lh.h/2,p);return r.ok?{z:r.z,part:'head',x:p.x,y:p.y}:null;}
  const head=tryAt(g+AIM.head[posture]*kT);return head.ok?{z:head.z,part:'head'}:null;
 };
 /* A man with a reason to want the head first — a sniper taking a sentry in body armour, who has one round
    before the man shouts (The Wing 4.8, deep-tasks.js) — tries it before the chest. */
 if(!area&&u.aimFor==='head'){const head=headAt();if(head)return head;}
 /* ...and a man told to wound tries his hips, or the lowest of him over the corn, before his chest. */
 if(!area&&u.aimFor==='low'&&AIM.low[posture]!=null){
  const want=g+AIM.low[posture]*kT,top=g+AIM.lowTop[posture]*kT;
  /* the hips; or the lowest of him over the ears, a hand's breadth up where there is room below his shoulders */
  for(const z of [want,Math.min(cropTop+AIM.cropOver,top)]){if(!(z<=top))continue;const r=tryAt(Math.max(z,want));if(r.ok)return{z:r.z,part:'low'};}
 }
 const first=tryAt(g+(area?1.2:AIM.chest[posture]*kT));
 if(first.ok)return{z:first.z,part:area?'area':'chest'};
 if(!area){const head=headAt();if(head)return head;}
 const at=struck(first);
 /* Fire onto a position behind cover is laid just over the top of it: the rounds that clear the
    parapet crack over the heads of the men behind it, which is what keeps them down, and the rest
    strike the top of it. Aimed at the middle of the position it hit the parapet seven metres short
    and was never fired at all (Honours 2.8). */
 if(area&&Math.hypot(at.x-target.x,at.y-target.y)<AIM.overReach){
  for(const up of AIM.over){const r=tryAt(g+up);if(r.ok)return{z:r.z,part:'over'};}
 }
 /* (Quarters) ...and never into what he is behind himself: a man hard against a column, with somebody thought to be on the
    far side of it, took it for theirs and put pair after pair into it from a hand's breadth. */
 if(area&&Math.hypot(at.x-target.x,at.y-target.y)<AIM.coverReach&&Math.hypot(at.x-muzzle.x,at.y-muzzle.y)>=AIM.muzzleClear)return{z:first.z,part:'cover'};
 return{z:null,why:Math.hypot(at.x-muzzle.x,at.y-muzzle.y)<AIM.muzzleClear?'muzzle':'covered'};
};
/* (7.310) A rifle that cannot hurt a vehicle is not fired at it, unless one of its crew is out of its armour where he can
   be shot (hatch-shot.js crewTarget): then the round is for him. */
P.shoot=function(u     ,target     ){if(target.vehicle&&u.weapon!=='AT'&&!(this.canDefeat&&this.canDefeat(u,target))&&!(this.crewTarget&&this.crewTarget(u,target)))return;
 /* A man firing blind is not asking whether he has a shot: he cannot see (corners.js). */
 const aim=(this.blindAim&&this.blindAim(u,target))||this.aimPointFor(u,target);
 if(aim.z==null&&(aim.why==='edge'||aim.why==='end')){u.cooldown=.08;u.intent=aim.why==='end'?'Easing out past the end of it':'Coming up over the edge of it';return;}   // (Quarters) he has a line once he is a hand's breadth higher, or further out (come-up.ts)
 if(aim.z==null){u.cooldown=.3;if(!u.vehicle)u.intent=aim.why==='muzzle'?'No line of fire from where he is':'No clear shot: nothing of him showing';
  /* (Raise 7.124) how long he has had this man in his eye and no line for a round to him (cqc.js cqbContact reads it) */
  const ns=u.noShot;if(ns&&ns.id===target.id&&this.time-ns.last<.5)ns.last=this.time;else u.noShot={id:target.id,t:this.time,last:this.time};
  return;}
 if(u.noShot)u.noShot=null;
 const before=this.projectiles.length;u._aimZ=aim.z;if(aim.x!=null){u._aimX=aim.x;u._aimY=aim.y;}
 try{CinderSim.fire.call(this,u,target);}finally{u._aimZ=null;u._aimX=null;u._aimY=null;}
 if(this.projectiles.length>before){const p=this.projectiles.at(-1);if(u.vehicle){p.ignored.add(u.id);p.z=(this.heightAt?.(u.x,u.y)||0)+(u.muzzleZ||2.2);p.pz=p.z;}
  /* Living 1b (F), the round leaves the muzzle on the line it is laid along (S.muzzleLineModel). sim.js lays it from
     the man (its climb and its flight time over the whole distance) and starts it 0.45 m out along the ground at the
     height of his shoulder, as if the rifle were always level. Level, that is nothing; laid steeply it is the whole
     shot, low by the climb times 0.45 over the range. At the range (a good shot, settled; scratchpad fwork/close.cjs)
     a man standing over one lying 1.2 m off, its head toward him, put all 60 rounds for its head into its chest, and a
     man lying put all 60 for the head of one standing 3 m off into its chest; on the line, all 120 met the head. The
     start is put on the path he laid, where it is 0.45 m out, so the round goes where it was laid. Off, as before. */
  else if(MUZ.on){const vh=Math.hypot(p.vx,p.vy);if(vh>1){const t=MUZ.out/vh;p.z+=p.vz*t-4.905*t*t;p.pz=p.z;}}
  if(u.weapon==='AT')u.intent='Rocket launched: relocating after shot';}};
P.blast=function(p     ){coreBlast.call(this,p);this.rebuildSpatial();};
P.command=function(ids     ,kind     ,p     ){coreCommand.call(this,ids,kind,p);};
/* (Held ground 7.312) GROUND SCORES ONLY WHILE THE OTHER SIDE CANNOT FIGHT FOR IT, AND A SKIRMISH HAS NO CLOCK WIN
   (decided 2026-12-07). The count gave a point a second to the side that owned a sector with nobody of the other side on
   it, and ended the battle at 360. On the 1 km skirmishes that ended seeds 5, 8 and 3 at 634, 668 and 682 s, before
   either side had made an assault, on ground the other side could see and shoot across: owning ground is not holding it.
   Now a held sector scores only while no able man and no crewed gun of the other side has it within his weapon's reach
   with a clear line to it (the battle's own ray, from his eye to a man's height over its middle; a pane does not stop
   fire, so the ray is the line of sight's). In a skirmish the total ends nothing: a force gone, a force broken (the
   reorganisation's break-off), or the time limit, where the points decide. Other modes keep their counts as they were.
   Each sector is asked again every second, staggered, the nearest of them first; the first clear line ends the asking. */
S.sectorHoldModel=S.sectorHoldModel||{on:true,modes:['skirmish'],every:1,at:1,stats:{asks:0,rays:0,reached:0}};
P.sectorHoldApplies=function(){const H=S.sectorHoldModel;return!!(H&&H.on===true&&H.modes.includes(this.mode));};
/* Who of side `foe` can fight for sector p: the nearest able man or crewed gun with p in his weapon's reach and a clear
   line to it, as {id, vehicle, x, y, d}, or null. A man is able on his feet with a firearm (not down, taken, given up or
   aboard); a vehicle while it stands, by its gun's reach, with one of its crew at his post. */
P.sectorReach=function(p     ,foe        ){
 const H=S.sectorHoldModel,c       =[];
 for(const u of this.units){
  if(u.team!==foe||!u.alive||u.incapacitated||u.editorRemoved||u.vehicle||u.zombie||u.civilian||u.surrendered||u.pw||u.noFirearm||!u.weapon||u.weapon==='UNARMED')continue;
  const d=dist(u,p);if(d>3000)continue;
  const w=this.weaponSpec(u,'range');if(w&&d<=w.range)c.push({u,d,veh:false});
 }
 for(const v of this.vehicles||[]){
  if(v.team!==foe||v.editorRemoved||v.departed||v.destroyed||v.knockedOut||v.sunk||v.alive===false||!(v.hp>0)||!v.weaponId)continue;
  if(Array.isArray(v.crew)&&v.crew.length&&!v.crew.some((m     )=>this.crewAble?this.crewAble(m):!!m))continue;
  const d=dist(v,p),w=this.weaponSpec(v,'range');if(w&&d<=w.range)c.push({u:v,d,veh:true});
 }
 if(!c.length)return null;
 c.sort((a,b)=>a.d-b.d);
 const to={x:p.x,y:p.y,z:(this.heightAt?this.heightAt(p.x,p.y):0)+H.at},eye={x:0,y:0,z:0};
 for(const k of c){
  H.stats.rays++;this.eyeAt(k.u,eye);
  if(!this.ray||!this.ray(eye,to))return{id:k.u.id,vehicle:k.veh,x:k.u.x,y:k.u.y,d:Math.round(k.d)};
 }
 return null;
};
/* The answer for sector p, kept a second (`every`): a new owner is asked at once; the first asks are staggered across
   the sectors so that they do not all fall in one step. */
P.sectorReachedBy=function(p     ,i        ,n        ){
 const H=S.sectorHoldModel,now=this.time;
 if(p.reachOwner===p.owner&&p.reachNext!=null&&now<p.reachNext)return p.reached;
 const first=p.reachNext==null;
 p.reachOwner=p.owner;p.reachNext=now+H.every*(first?(i+1)/Math.max(1,n):1);H.stats.asks++;
 p.reached=this.sectorReach(p,1-p.owner);if(p.reached)H.stats.reached++;
 return p.reached;
};
/* (Held ground 7.312) p.scored says whether the count scored the sector this step, for a clock laid over it to read
   (machines-mind.ts). */
P.resolveObjectives=function(dt     ){const hold=this.sectorHoldApplies(),n=this.sectors.length;let i=0;for(const p of this.sectors){const counts=[0,0];for(const u of this.units)if(u.alive&&dist(u,p)<S.sectorRadius)counts[u.team]++;if(counts[0]&&!counts[1])p.control=clamp(p.control+dt/12,-1,1);else if(counts[1]&&!counts[0])p.control=clamp(p.control-dt/12,-1,1);p.contested=counts[0]>0&&counts[1]>0;if(p.control>=1)p.owner=0;if(p.control<=-1)p.owner=1;p.scored=false;if(p.owner>=0&&!p.contested&&!(hold&&this.sectorReachedBy(p,i,n))){this.sectorScore[p.owner]+=dt*p.weight;p.scored=true;}if(!(p.owner>=0)||p.contested||!hold){p.reached=null;p.reachOwner=null;}i++;}
 this.capture=this.sectorScore[0]/360;const counts=[this.units.filter((u     )=>u.alive&&!u.team).length,this.units.filter((u     )=>u.alive&&u.team).length];if(!counts[0])this.result='DEFEAT';else if(!counts[1])this.result='VICTORY';else if(!hold&&Math.max(...this.sectorScore)>=360||this.time>=this.operationLimit){this.result=this.sectorScore[0]>this.sectorScore[1]?'VICTORY':this.sectorScore[0]<this.sectorScore[1]?'DEFEAT':'DRAW';}if(this.result)this.endReason=!Math.min(...counts)?'Force eliminated':this.time>=this.operationLimit?'Operation time limit':'Sector control victory';
};
// Retain the core integrator but replace the former fixed-map commander wrapper.
P.step=function(dt     ){if(this.result)return;this.planAt??=0;if(this.time>=this.planAt){const forced=this.planAt===0;this.planAt=this.time+3;this.planSquads(forced);}
 for(const v of this.vehicles){if(v.hp<=0||v.editorRemoved)continue;this._dice=this.diceOf(v);/* Where a vehicle goes is the company's decision now (ai-vehicles.js); this is the old lane plan, kept for the partial stacks the older tests load. */if(!this.planVehicle&&(v.team||this.autoplay&&!this.armorManual)&&this.time>(v.nextPlan||0)){v.nextPlan=this.time+7;const friendly=this.units.filter((u     )=>u.alive&&u.team===v.team);const center=friendly.length?{x:friendly.reduce((s     ,u     )=>s+u.x,0)/friendly.length,y:friendly.reduce((s     ,u     )=>s+u.y,0)/friendly.length}:{x:v.x,y:v.y};const lane=this.map.h*(.42+(this.vehicles.indexOf(v)%2)*.3);const goal=v.hp<180?{x:this.bases[v.team],y:lane}:{x:clamp(center.x+(this.bases[v.team]>this.map.w/2?-3:3),6,this.map.w-6),y:lane};v.path=this.pathTo(v,goal,true);}
 /* vehicle-drive.js drives it when it is loaded: heading, speed and other hulls. */
 if(v!==this.tank&&this.driveVehicle)this.driveVehicle(v,dt);
 else if(v!==this.tank&&v.path.length){const p=v.path[0],d=dist(v,p);if(d<.2)v.path.shift();else{
  v.angle=CinderDMath.atan2(p.y-v.y,p.x-v.x);
  const nx=v.x+(p.x-v.x)/(d||1)*dt*2,ny=v.y+(p.y-v.y)/(d||1)*dt*2,r=v.navRadius||1.6;
  /* Do not drive into a building. The route avoids them, but a route is a list of whole-metre
     waypoints and a vehicle is four metres long, so the corners get clipped — and once a hull
     is inside a wall, A* cannot find a way out of it and the vehicle is finished for the
     afternoon. A vehicle that is ALREADY inside something is allowed to keep moving, because
     that is how it gets out again. */
  if(!this.blocked(nx,ny,r,true)||this.blocked(v.x,v.y,r,true)){v.x=nx;v.y=ny;}
  else{v.path=[];v.intent='Blocked: nothing through that way';}
 }}
 if(this.tick%30===0)this.perceive(v);v.cooldown-=dt;const target=this.vehicleTarget?this.vehicleTarget(v):v.seen.map((id     )=>this.entity(id)).find((t     )=>t&&!t.vehicle);if(target&&v.cooldown<=0)this.shoot(v,target);
 }
 this._dice=null;
 // Suppress the older tactics wrapper's fixed-map plans and five-minute result logic.
 /* (Clear air 7.174) the count of the structures down is the record of falls' (above), not a walk of every one */
 this._integrate(dt);if(this.tick%60===0){const down=this.structuresDown(),dead=down!=null?down:this.objects.filter((o     )=>o.hp<=0).length;if(dead!==(this.deadCoverCount||0)){this.deadCoverCount=dead;this.rebuildSpatial();}}
 this.smokes=this.smokes.filter((s     )=>(s.life-=dt)>0);
 /* In the hull's own frame (Headquarters 4.9): the box a man is pushed out of is the box the hull is in. It was
    the box the hull would be in pointing east, so a vehicle turned across the map pushed men away from the
    side of it out to the length of it — a driver standing at the cab of a lorry parked north–south was pushed
    sideways every step, and the man fought his way back, for as long as the lorry stood there. */
 const hullFrame=(u     ,v     )=>{const a=v.angle||0,c=CinderDMath.cos(a),s=CinderDMath.sin(a),dx=u.x-v.x,dy=u.y-v.y;return{lx:dx*c+dy*s,ly:-dx*s+dy*c,c,s};};
 for(const u of this.units)if(u.alive&&!u.board){const vehicle=this.vehicles.find((v     )=>{if(!(v.hp>0)||v.editorRemoved||v.departed)return false;if(Math.abs(u.x-v.x)>v.w/2+v.d/2+.5||Math.abs(u.y-v.y)>v.w/2+v.d/2+.5)return false;const f=hullFrame(u,v);return Math.abs(f.lx)<v.w/2+.45&&Math.abs(f.ly)<v.d/2+.45;});if(vehicle){/* He steps out of its way at a man's pace. This used to move him the whole width of the hull in one frame, every frame a hull touched anybody: a teleport. */const f=hullFrame(u,vehicle);const ex=Math.abs(f.lx)-(vehicle.w/2+.45),ey=Math.abs(f.ly)-(vehicle.d/2+.45);const stepAside=1.8*dt;let lx=0,ly=0;if(ex>ey)lx=Math.sign(f.lx||1)*Math.min(stepAside,-ex+.02);else ly=Math.sign(f.ly||1)*Math.min(stepAside,-ey+.02);const nx=u.x+lx*f.c-ly*f.s,ny=u.y+lx*f.s+ly*f.c;if(!this.blocked(nx,ny,.23,true)){u.x=nx;u.y=ny;if(!u.path.length)u.intent='Stepping out of the way of the vehicle';}}
 this.noProgressCheck(u);}
 /* Stage 2: with the store open the infected are its rows, not units (z-store.js), and the rows' walk raster holds only
    structures, so a hull stood in a crowd of them: each is put out of its way as a man is just above (P.hullRows). With
    no store they are units, and the loop above has moved them. */
 if(this.Z&&this.forInfectedNear)this.hullRows(dt,hullFrame);
 this.crowdPass();
};
/* The rows of the store out of a hull's way, by the men's own rule above: the first hull in the vehicles' order whose box
   (with its 0.45 m) a row stands in moves it out across the nearer side, at a man's pace (1.8 m/s), through blocked. A
   moving hull meets them as it meets a man. The store's squares are made again after (Z.indexStale). */
P.hullRows=function(dt     ,hullFrame     ){
 const vs=this.vehicles.filter((v     )=>v.hp>0&&!v.editorRemoved&&!v.departed);if(!vs.length)return;
 const done=new Set(),Z=this.Z;let moved=false;
 for(const v of vs){
  const R=v.w/2+v.d/2+.5;
  this.forInfectedNear(v.x,v.y,R*1.42,(u     )=>{
   if(!u.alive||done.has(u.id)||Math.abs(u.x-v.x)>R||Math.abs(u.y-v.y)>R)return;
   const f=hullFrame(u,v);if(!(Math.abs(f.lx)<v.w/2+.45&&Math.abs(f.ly)<v.d/2+.45))return;
   done.add(u.id);
   const ex=Math.abs(f.lx)-(v.w/2+.45),ey=Math.abs(f.ly)-(v.d/2+.45),stepAside=1.8*dt;let lx=0,ly=0;
   if(ex>ey)lx=Math.sign(f.lx||1)*Math.min(stepAside,-ex+.02);else ly=Math.sign(f.ly||1)*Math.min(stepAside,-ey+.02);
   const nx=u.x+lx*f.c-ly*f.s,ny=u.y+lx*f.s+ly*f.c;
   if(!this.blocked(nx,ny,.23,true)){u.x=nx;u.y=ny;moved=true;}
  });
 }
 if(moved&&Z.indexStale)Z.indexStale();
};
/* ---- seams (Weight 6.1, frame): cut from the step above word for word and called where they ran. ---------- */
/* A man who has made no progress along his route in three seconds is given a new one. */
P.noProgressCheck=function(u     ){
 if(this.time>(u.progressAt||0)+3){if(u.path.length&&u.lastPosition&&dist(u,u.lastPosition)<.25){u.commitUntil=0;u.path=this.pathTo(u,u.goal||u.path.at(-1));this.metrics.replans++;}u.lastPosition={x:u.x,y:u.y};u.progressAt=this.time;}
};
/* Men standing in one another are eased apart, every sixth step, pair by pair in the order of the roll: the first
   of each pair in order, then the second, both as they stand at that moment (a push moves them for the pairs
   after). men-index.js asks only the pairs near enough to touch. */
/* (Flesh and bone) Who this pass leaves alone. Two bodies joined by a grip are not a crowd: how far apart they are is the
   hold's (grapple.ts), and they were shoved apart here every sixth step for the hold to put them back. Nor is a man off
   his feet a standing disc of 0.7 m: his place is his body's (flesh-men.ts), and the men who walk go round him as he
   lies (men-balance.ts groundBody). */
P.crowdLeaves=function(a     ,b     ){
 const F=S.fleshModel;if(!F||!F.on)return false;
 if(a._solid===2||b._solid===2)return true;
 const g=this._gr;
 return !!(g&&g.grips&&g.grips.size&&this.gripsBetween&&this.gripsBetween(a.id,b.id));
};
P.crowdPass=function(){
 if(this.tick%6===0){const us=this.units.filter((u     )=>u.alive);for(let i=0;i<us.length;i++)for(let j=i+1;j<us.length;j++){const a=us[i],b=us[j],d=dist(a,b);if(d>.7||d===0)continue;if(this.crowdLeaves(a,b))continue;const k=(.7-d)*.4,dx=(a.x-b.x)/d*k,dy=(a.y-b.y)/d*k;if(!this.blocked(a.x+dx,a.y+dy,.23)){a.x+=dx;a.y+=dy;}if(!this.blocked(b.x-dx,b.y-dy,.23)){b.x-=dx;b.y-=dy;}}}
};
/* A sector is an area, not a spot: it is held by being in and around it — within a stone's throw of
   the relay, the crossroads or the yard — not by standing on its centre in the open. */
S.sectorRadius=12;
S.settings={squads:4};root.OperationRoles=ROLES;
})(typeof globalThis!=='undefined'?globalThis:this);

