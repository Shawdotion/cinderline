/* GENERATED from src/town-raise.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* town-raise.js — G's (STAGE2-PLAN.md §5.4, §8; living-generator.md §7.5, §9.1, §10.1, §12): the battle's window raised
   from a grown town's plan.

   A battle is a window on the plan (generator §12.1): a rectangle placed by the mission or the story (FIRST NIGHT's first
   attended call, an army mission's object) and everything inside it raised for every agent, nothing simplified for
   anybody. Outside it the town stays plan data.

   WHAT IS RAISED (the district style 'GROWN', or the setup's GROUND 'grown'):
   - THE GROUND: the plan's own rolling ground (its 16 m height grid) put into the window as relief, levelled on the
     window's mean; the river in its channel where it crosses (waters.js addRiver) with its bridges where the plan's
     through roads cross it; the railway's embankment, broken where a street crosses it at grade.
   - THE STREETS: every street of the plan in the window as a road with its class, pavement width and name, and a
     cul-de-sac's bulb; onRoad (drive.js) and treeRoom (trees.js) ask them through a segment index.
   - THE BUILDINGS: each building wholly inside the window through planBuilding/raiseBuilding (district-gen.js) with its
     own rooms (town-kinds.js S.townRooms: a foursquare is a hall with the stair, a parlour, a dining room and a kitchen,
     bedrooms above), its doors put on the metre grid the routes use, and EVERY STOREY as a shell (generator §9.1):
     walls, sills, lintels and windows at their real heights and a floor under each upper room, the stair the hole.
     Nobody stands upstairs until G3. Its walls are what the house is (generator §7.5): `frame` (siding, sheathing and
     drywall on studs) or `veneer` (one wythe of brick over the frame) for houses, brick for Main Street, block for the
     strip and schools, steel sheet for the works; the partitions of a house are drywall on studs.
   - THE CARS: every household's cars where they are at that hour (town-live.js S.townParkCars: the garage first, then
     the driveway, then the kerb; by day at work), each a body (two door skins and glass: concealment) and an engine
     block (cover), with its record {household, keys, fuel, alarm, locked}.
   The window's dwellings are then seated in their own buildings (town-plan.js S.townBindWindow: the binding goes).

   WALLS THAT ARE NOT COVER. A frame wall is priced by the round that meets it (materialResistance, wrapped here after
   wounds.js and trucks.js): its sheathing, and a stud one time in about ten (a 1.5 in stud at 16 in centres), the
   stud decided by a hash of the round and the wall so no stream is drawn and the order of rounds changes nothing. A
   pistol round goes through two or three partitions; brick veneer stops pistol rounds and some rifle rounds; the
   engine block stops everything (base §2.7). Figures EST below.

   THE WINDOW (P.townWindowFor, D-S2-11). FIRST NIGHT: its pre-roll's first attended call, at the middle of a 1 km
   window (D-S2-15; 480 m compact). The army missions: the window placed so the mission's object stands where the
   mission puts its work: the relay on a cell site, the nests at the hospital or the care home (where the dead
   gathered, until a pre-roll says where), the evacuation at the high school, the rescue at a house, the demolition at
   the works nearest the railway, the downed crew on open ground in a pocket, the last man out anywhere in the old grid.

   SWITCHES. S.townGrowModel (one of S.living2Switches): off, no town is grown and nothing here runs. S.townModel parts:
   frame (off: houses are brick, as today), storeys (off: ground floors only), cars, contents. */
(function(){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype,MAT=CinderSim.MAT;
const RAISE     ={
 on:true,
 storeyH:3,                 // m floor to floor (8-9 ft ceilings and the joists, EST)
 edge:1,                    // m: a building is raised when its footprint is this far inside the window
 door:1.2,                  // m: a door on the route grid (district-gen.js GEN.door)
 /* What a round loses (J, the units of wounds.js materialResistance), EST: an exterior frame wall is siding, sheathing
    and drywall (about 160); a partition two sheets of drywall (90); a floor boards and a ceiling (160); a 2 x 4 stud
    across its 3.5 in at wood's 5,000 J a metre (445), met with p = 1.5 / 16. Brick veneer one wythe, 90 mm at brick's
    26,000 J a metre (2,340). A car's body two door skins, glass and trim (450); corrugated steel cladding 0.7 mm (350). */
 frame:{sheath:160,partition:90,stud:445,studP:1.5/16},
 veneer:2340,carBody:450,clad:350,
 ground:{lattice:32,r:56},  // the plan's ground as relief features on a 32 m lattice (m)
 /* An army mission's town has no register: its cars are drawn from the dwellings (EST 1.67 a household, NRC; about half
    still there a week in, a STARTING CONDITION). */
 plainCars:{per:[[0,.08],[1,.37],[2,.38],[3,.17]],left:.55},
 /* Where each army mission's object stands on its map (outbreak.js's own fractions, from the side it comes in). */
 obj:{hold:{find:'cellsite',fx:.56},nest:{find:'care',fx:.6},evacuate:{find:'highschool',fx:.48},rescue:{find:'dwelling',fx:.68},
  demolish:{find:'works',fx:.62},recover:{find:'open',fx:.74},lone:{find:'oldgrid',fx:.5},house:{find:'dwelling',fx:.5}},
 stats:{raised:0,last:null}
};
S.townRaiseModel=RAISE;
const TM=()=>S.townModel||{frame:true,storeys:true,cars:true,contents:true};
const grownOn=()=>RAISE.on&&S.townGrowModel&&S.townGrowModel.on;
/* Until sim.js carries them (request G->I 1): the two materials, new keys only. */
if(MAT&&!MAT.frame)MAT.frame={resist:8,color:'#b3a487'};
if(MAT&&!MAT.veneer)MAT.veneer={resist:35,color:'#9a6c58'};

function mix(a     ,b     ){let h=Math.imul((a|0)^0x9e3779b9,0x85ebca6b)^Math.imul((b|0)+0x165667b1,0xc2b2ae35);h=Math.imul(h^(h>>>15),0x2c1b3c6d);h=Math.imul(h^(h>>>12),0x297a2d39);return(h^(h>>>15))>>>0;}
function stream(seed     ){let s=(seed>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}

/* ---- walls that are what they are --------------------------------------------------------------------------------- */
const baseRes=P.materialResistance;
/* A round's own key: who fired it and its bearing at the first frame wall it meets (CinderDMath, so every engine agrees). */
function roundKey(p     ){
 if(p._rid!=null)return p._rid;
 if(p.vx==null||p.vy==null)return null;
 return p._rid=mix((p.owner|0)+7,Math.round(CinderDMath.atan2(p.vy,p.vx)*1e6));
}
/* Which walls are built this way is the material's (materials.js): a stud wall (frame), or a skin over one (veneer). */
P.materialResistance=function(o     ,p     ,hit     ){
 const m=CinderMaterials.of(o);
 if(m.build==='stud'||m.build==='skin'){
  const F=RAISE.frame,k=p?roundKey(p):null;
  let r=o.partition?F.partition:F.sheath;
  /* the stud: met or not by the round and the wall; a man asking "will it carry" (no round yet) reckons on the odds */
  r+=k==null?F.stud*F.studP:(mix(k,o.id|0)/4294967296<F.studP?F.stud:0);
  if(m.skin&&!o.partition)r+=RAISE.veneer;
  return r;
 }
 if(o.carBody)return RAISE.carBody;
 if(o.clad)return RAISE.clad;
 return baseRes.call(this,o,p,hit);
};

/* ---- the window --------------------------------------------------------------------------------------------------- */
const missionKey=()=>{const set=S.settings||{};return set.scenario==='outbreak'?(set.outbreak&&set.outbreak.mission)||'lone':set.scenario||'skirmish';};
S.townGrownWanted=function(set     ){
 set=set||S.settings||{};
 return!!(grownOn()&&(set.districtStyle==='GROWN'||set.compactLayout==='grown'));
};
/* The size of town an army mission or a skirmish is fought in: the settings' (town.size), else the standard town. */
const sizeOf=(set     )=>{const s=set&&set.town&&set.town.size;return s==='small'||s==='large'?s:'standard';};

/* Where the window goes (D-S2-11). Returns {x, y, w, h} in plan metres, and keeps {key, plan, rect, obj, town} on the
   battle (this._townWindow) for the raise, the mission and its objects. */
P.townWindowFor=function(key     ){
 if(!grownOn())return null;
 key=key||missionKey();
 if(this._townWindow&&this._townWindow.key===key)return this._townWindow.rect;
 const set=S.settings||{},W=this.map.w,H=this.map.h,seed=(this.operationSeed||this.seed||1)>>>0;
 let plan=null,town=null,obj=null;
 if(key==='firstnight'){
  /* The register's night: run from its first case to the first answered call the police attend, the window on it. */
  const FN=S.firstNightModel||{},size=sizeOf({town:{size:set.outbreak&&set.outbreak.town}});
  if(typeof S.firstNightPreroll!=='function')return null;
  town=S.firstNightPreroll({seed,size,start:FN.start,map:{w:W,h:H},seedOpts:{arrivals:true}});
  if(!town||!town.plan||!town.plan.grown)return null;
  plan=town.plan;
  const Wn=plan.window;obj={kind:'call',x:Wn.x+Wn.w/2,y:Wn.y+Wn.h/2,building:-1};
 }else{
  plan=S.growTown({seed,size:sizeOf(set)});
  if(!plan||!plan.grown)return null;
  const spec=RAISE.obj[key]||{find:'oldgrid',fx:.5};
  obj=findObject(plan,spec.find,seed)||{kind:'core',x:plan.core.x,y:plan.core.y,building:-1};
  const left=!this.bases||this.bases[0]<this.bases[1],fx=left?spec.fx:1-spec.fx;
  const PW=plan.cw*plan.cell,PH=plan.ch*plan.cell;
  plan.window={x:Math.round(clamp(obj.x-fx*W,0,Math.max(0,PW-W))),y:Math.round(clamp(obj.y-H/2,0,Math.max(0,PH-H))),w:W,h:H,bind:null};
 }
 const rect={x:plan.window.x,y:plan.window.y,w:plan.window.w,h:plan.window.h};
 this._townWindow={key,plan,town,rect,obj:{...obj,x:obj.x-rect.x,y:obj.y-rect.y}};
 return rect;
};
/* The mission's object in the plan (plan metres), by the table above; chosen among its kind by the battle's seed. */
function findObject(plan     ,find     ,seed     ){
 const r=stream(mix(seed,0x0b1ec7)),pick=(a     )=>a.length?a[Math.floor(r()*a.length)]:null,B=plan.buildings;
 const site=(types     )=>{const s=pick(plan.sites.filter((x     )=>types.includes(x.type||x.kind)));return s?{kind:s.type||s.kind,x:s.x,y:s.y,building:s.building}:null;};
 const bld=(b     )=>b?{kind:b.type,x:b.x,y:b.y,building:b.id}:null;
 switch(find){
  case'cellsite':return site(['cellsite']);
  case'care':return site(['hospital'])||site(['carehome']);
  case'highschool':return site(['highschool'])||site(['school']);
  case'dwelling':return bld(pick(B.filter((b     )=>b.use==='home'&&b.dwellings&&b.dwellings.length===1&&b.storeys<=2)));
  case'works':{
   const G=S.townGround(plan),works=B.filter((b     )=>b.type==='factory'||b.type==='warehouse'||b.type==='depot');
   if(!works.length)return null;
   let best=null,bd=Infinity;for(const b of works){const d=G?Math.abs(G.railSigned(b.x,b.y)):0;if(d<bd){bd=d;best=b;}}
   return bld(best);
  }
  case'open':{
   /* a park or an empty lot in a neighbourhood: open ground among the houses */
   const s=pick((plan.slots||[]).filter((x     )=>x.park));if(s)return{kind:'park',x:(s.x0+s.x1)/2,y:(s.y0+s.y1)/2,building:-1};
   const L=pick((plan.lots||[]).filter((x     )=>x.empty));return L?{kind:'lot',x:(L.x0+L.x1)/2,y:(L.y0+L.y1)/2,building:-1}:null;
  }
  case'oldgrid':return bld(pick(B.filter((b     )=>b.use==='home'&&b.era<1920)))||bld(pick(B.filter((b     )=>b.use==='home')));
 }
 return null;
}

/* ---- the district style 'GROWN' ----------------------------------------------------------------------------------- */
const baseGen=P.generateDistrict;
P.generateDistrict=function(){
 if(!S.townGrownWanted())return baseGen.call(this);
 const rect=this.townWindowFor(missionKey());
 if(!rect)return baseGen.call(this);
 this.mapStyle='GROWN';
 this.raiseTownWindow(this._townWindow.plan,rect);
};

/* Raise the window `rect` (plan metres; its w and h the battle's map) of a grown plan on this battle. */
P.raiseTownWindow=function(plan     ,rect     ){
 if(!plan||!rect)return null;
 const t0=now(),M=TM(),seed=(this.operationSeed||this.seed||1)>>>0;
 const rnd=stream(mix(seed,0x7a15e));
 if(this.addObjectives)this.addObjectives(S.settings&&S.settings.objectives,rnd);
 /* What stays: every fixture somebody placed on purpose, the vehicles, the men. */
 const keepFixture=(o     )=>o.fixture&&!['boulder','log','sandbags','hedgehog'].includes(o.fixture)||o.team!=null;
 this.objects=this.objects.filter(keepFixture);
 this.objects.forEach((o     ,i     )=>o.id=i);
 this.buildings=[];this.roads=[];
 this.rebuildSpatial();
 const T     ={};let tl=now();const lap=(k     )=>{const t=now();T[k]=+(t-tl).toFixed(1);tl=t;};
 raiseGround(this,plan,rect);lap('ground');
 raiseStreets(this,plan,rect);lap('streets');
 const made=raiseBuildings(this,plan,rect,M);lap('buildings');
 let cars=0;
 if(M.cars!==false){const W=this._townWindow,town=W&&W.town;cars=raiseCars(this,plan,rect,town,seed);}
 lap('cars');
 /* Every way into a building is a way in: nothing loose stands in the two metres in front of an outside door. */
 const I=S.boxIndex?S.boxIndex((o     ,e     )=>{e[0]=o.x-o.w/2;e[1]=o.y-o.d/2;e[2]=o.x+o.w/2;e[3]=o.y+o.d/2;}):null;
 for(const b of this.buildings)for(const d of b.doors||[]){
  if(!d.exterior)continue;
  const out=d.axis==='v'?{x:d.x<b.x?-1:1,y:0}:{x:0,y:d.y<b.y?-1:1};
  const z={x0:d.x+Math.min(0,out.x*2.6)-(d.axis==='h'?d.w/2+.4:.3),x1:d.x+Math.max(0,out.x*2.6)+(d.axis==='h'?d.w/2+.4:.3),
   y0:d.y+Math.min(0,out.y*2.6)-(d.axis==='v'?d.w/2+.4:.3),y1:d.y+Math.max(0,out.y*2.6)+(d.axis==='v'?d.w/2+.4:.3)};
  const hit=(o     )=>!(o.building!=null||o.hp<=0||o.team!=null)&&o.x+o.w/2>z.x0&&o.x-o.w/2<z.x1&&o.y+o.d/2>z.y0&&o.y-o.d/2<z.y1;
  if(I)I.each(this.objects,z.x0-.5,z.y0-.5,z.x1+.5,z.y1+.5,hit,(o     )=>{o.cleared=true;});else for(const o of this.objects)if(hit(o))o.cleared=true;
 }
 this.objects=this.objects.filter((o     )=>!o.cleared);
 this.objects.forEach((o     ,i     )=>o.id=i);
 /* as generateDistrict leaves them: a building's solids are found by o.building, not a list of ids */
 for(const b of this.buildings)b.objects=null;
 this.townCars=(this.townCars||[]).filter((c     )=>{c.objects=c.solids.filter((o     )=>!o.cleared).map((o     )=>o.id);delete c.solids;return c.objects.length>0;});
 /* The small ground under a floor is not there (as generateDistrict does). */
 const BI=S.boxIndex?S.boxIndex((b     ,e     )=>{e[0]=b.x-b.w/2;e[1]=b.y-b.d/2;e[2]=b.x+b.w/2;e[3]=b.y+b.d/2;}):null;
 const under=(r     )=>{const f=(b     )=>Math.abs(r.x-b.x)<b.w/2+r.r&&Math.abs(r.y-b.y)<b.d/2+r.r;return BI?BI.any(this.buildings,r.x-r.r-.5,r.y-r.r-.5,r.x+r.r+.5,r.y+r.r+.5,f):this.buildings.some(f);};
 this.relief=this.relief.filter((r     )=>!r.micro||!under(r));
 this._reliefIdx=null;
 this.rebuildSpatial();
 /* Anybody standing where something was built is moved off it. */
 for(const u of this.units){
  if(!this.blocked(Math.round(u.x),Math.round(u.y),.29))continue;
  const p=this.standable?this.standable(u):u;u.x=p.x;u.y=p.y;
 }
 this.building=this.buildings[0];
 this.districtGenerated=true;
 const W=this._townWindow;
 if(W&&W.obj&&W.obj.building>=0){const b=this.buildings.find((x     )=>x.planId===W.obj.building);if(b)W.obj.b=b.id;}
 lap('finish');
 this.districtSummary={buildings:this.buildings.length,rooms:this.buildings.reduce((s     ,b     )=>s+(b.rooms?b.rooms.length:0),0),
  kinds:this.buildings.reduce((m     ,b     )=>(m[b.kind]=(m[b.kind]||0)+1,m),{}),grown:true,
  plan:plan.grown?plan.grown.digest:null,window:{...rect},solids:this.objects.length,cars,storeys:made.storeys,roads:this.roads.length,ms:+(now()-t0).toFixed(1),stages:T};
 RAISE.stats.raised++;RAISE.stats.last=this.districtSummary;
 return this.districtSummary;
};
function now(){return typeof performance!=='undefined'&&performance.now?performance.now():Date.now();}

/* ---- the ground --------------------------------------------------------------------------------------------------- */
/* The lattice sum of the relief's kernel (1 - q)^2 at a point, averaged over a cell: a feature's height divided by it
   gives back the field it samples (to a few per cent between lattice points). */
let kernelNorm     =null;
function norm(L     ,R     ){
 if(kernelNorm&&kernelNorm.L===L&&kernelNorm.R===R)return kernelNorm.v;
 let s=0,c=0;const n=Math.ceil(R/L)+1;
 for(let v=0;v<L;v+=L/4)for(let u=0;u<L;u+=L/4){let t=0;for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const q=((u-i*L)**2+(v-j*L)**2)/(R*R);if(q<1)t+=(1-q)**2;}s+=t;c++;}
 kernelNorm={L,R,v:s/c};return s/c;
}
function raiseGround(sim     ,plan     ,rect     ){
 const G=S.townGround(plan);
 sim.relief=(sim.relief||[]).filter((r     )=>r.micro);
 if(G){
  const L=RAISE.ground.lattice,R=RAISE.ground.r,k=norm(L,R),pts=[];let sum=0;
  for(let y=-2*L;y<=rect.h+2*L;y+=L)for(let x=-2*L;x<=rect.w+2*L;x+=L){const z=G.zAt(rect.x+x,rect.y+y);pts.push(x,y,z);sum+=z;}
  const mean=sum/(pts.length/3);
  for(let i=0;i<pts.length;i+=3){const h=(pts[i+2]-mean)/k;if(Math.abs(h)>.005)sim.relief.push({x:pts[i],y:pts[i+1],r:R,h,town:1});}
 }
 sim._reliefIdx=null;
 /* The railway on its embankment, broken where a street crosses at grade (the plan's crossings). */
 const Rl=plan.rail;
 if(Rl){
  const sl=(Rl.b[1]-Rl.a[1])/(Rl.b[0]-Rl.a[0]),yAt=(x     )=>Rl.a[1]+sl*(rect.x+x-Rl.a[0])-rect.y;
  const xs=(plan.crossings||[]).filter((c     )=>c.kind==='crossing').map((c     )=>({x:c.x-rect.x,y:c.y-rect.y}));
  for(let x=0;x<=rect.w;x+=3){const y=yAt(x);if(y<2||y>rect.h-2)continue;if(xs.some((c     )=>Math.abs(c.x-x)<9&&Math.abs(c.y-y)<12))continue;
   sim.relief.push({x,y,r:4,h:.9,micro:'embankment'});}
  sim._reliefIdx=null;
 }
 /* The river in its channel where it crosses the window, with the bridges the plan's through roads carry over it. */
 const Rv=plan.river;
 if(Rv&&Rv.pts&&sim.addRiver){
  const pts=Rv.pts.map((p     )=>[p[0]-rect.x,p[1]-rect.y]).filter((p     )=>p[0]>=-80&&p[0]<=rect.w+80);
  if(pts.length>=2&&pts.some((p     )=>p[1]>-Rv.width&&p[1]<rect.h+Rv.width)){
   const yAt=(x     )=>{for(let i=0;i+1<pts.length;i++){const a=pts[i],b=pts[i+1];if(x>=a[0]&&x<=b[0])return a[1]+(b[1]-a[1])*(x-a[0])/((b[0]-a[0])||1);}return pts[pts.length-1][1];};
   const bridges=[];
   for(const s of plan.streets){if(!s.bridge||s.a[0]!==s.b[0])continue;const x=s.a[0]-rect.x;if(x<0||x>rect.w)continue;
    const y=yAt(x);if(y<Math.min(s.a[1],s.b[1])-rect.y-5||y>Math.max(s.a[1],s.b[1])-rect.y+5)continue;
    bridges.push({x,y,angle:Math.PI/2,width:s.width+2,length:Rv.width+12,up:true});}
   sim.addRiver({points:pts,width:Rv.width,name:'the river',bridges});
  }
 }
}

/* ---- the streets -------------------------------------------------------------------------------------------------- */
function clip(ax     ,ay     ,bx     ,by     ,x0     ,y0     ,x1     ,y1     ){
 let t0=0,t1=1;const dx=bx-ax,dy=by-ay;
 for(const [p,q] of [[-dx,ax-x0],[dx,x1-ax],[-dy,ay-y0],[dy,y1-ay]]){
  if(p===0){if(q<0)return null;continue;}
  const r=q/p;if(p<0){if(r>t1)return null;if(r>t0)t0=r;}else{if(r<t0)return null;if(r<t1)t1=r;}
 }
 return[ax+dx*t0,ay+dy*t0,ax+dx*t1,ay+dy*t1];
}
function raiseStreets(sim     ,plan     ,rect     ){
 const pad=4;
 for(const s of plan.streets){
  const c     =clip(s.a[0]-rect.x,s.a[1]-rect.y,s.b[0]-rect.x,s.b[1]-rect.y,-pad,-pad,rect.w+pad,rect.h+pad);
  const len=c?Math.hypot(c[2]-c[0],c[3]-c[1]):0;if(len<1)continue;
  /* points every 40 m or less along it (the same line: power.js and the edges read its ends), so its segments index */
  const n=Math.ceil(len/40),points=[];for(let i=0;i<=n;i++)points.push([+(c[0]+(c[2]-c[0])*i/n).toFixed(3),+(c[1]+(c[3]-c[1])*i/n).toFixed(3)]);
  sim.roads.push({points,width:s.width,cls:s.cls,name:s.name,kind:s.kind,street:s.id,alley:s.cls===4||undefined});
  if(s.bulb){const x=s.bulb.x-rect.x,y=s.bulb.y-rect.y;if(x>-s.bulb.r&&y>-s.bulb.r&&x<rect.w+s.bulb.r&&y<rect.h+s.bulb.r)
   sim.roads.push({points:[[x-.5,y],[x+.5,y]],width:2*s.bulb.r,cls:s.cls,name:s.name,kind:'bulb',street:s.id});}
 }
 sim._roadIx=null;
}

/* ---- the buildings ------------------------------------------------------------------------------------------------ */
const battleMaterial=(m     ,M     )=>m==='frame'?(M.frame?'frame':'brick'):m==='veneer'?(M.frame?'veneer':'brick'):m==='block'||m==='concrete'?'concrete':m==='metal'||m==='steel'?'steel':'brick';
/* One floor of S.townRooms's rooms as planBuilding's shape, on the window's metres: rooms numbered from 0 on each floor,
   doors on the metre grid (a door a metre and a fifth wide at a whole metre, as planBuilding makes them, so a man can
   pass it on the route grid), windows kept clear of the doors. shut(x, y) says a point outside a wall is inside another
   building: a party wall (Main Street's rows) has no door and no window, and a building whose way out was there gets one
   on the face away from its street (the alley) or another free face. */
function floorPlan(R     ,s     ,ox     ,oy     ,outer     ,shut     ){
 const rooms=[],idOf=new Map();
 for(const r of R.rooms){if(r.storey!==s)continue;idOf.set(r.id,rooms.length);
  rooms.push({id:rooms.length,x0:r.x0-ox,y0:r.y0-oy,x1:r.x1-ox,y1:r.y1-oy,kind:r.label==='garage'?'garage':r.kind==='stairs'?'room':r.kind||'room',roof:true,
   label:r.label,unit:r.unit,stair:!!r.stair,planRoom:r.id});}
 if(!rooms.length)return null;
 const doors       =[];
 for(const d of R.doors){
  if(d.storey!==s)continue;
  const a=idOf.get(d.rooms[0]),b=d.rooms[1]>=0?idOf.get(d.rooms[1]):-1;if(a==null||b==null)continue;
  const v=d.axis==='v',c=d.c-(v?ox:oy),A=rooms[a],B=b>=0?rooms[b]:null;
  const lo=v?Math.max(A.y0,B?B.y0:A.y0):Math.max(A.x0,B?B.x0:A.x0),hi=v?Math.min(A.y1,B?B.y1:A.y1):Math.min(A.x1,B?B.x1:A.x1);
  const wide=d.w>=2.2,w=wide?Math.min(d.w,hi-lo-1):RAISE.door;
  if(hi-lo<(wide?w+1:2))continue;
  const at=clamp(Math.round(d.at-(v?oy:ox)),lo+(wide?Math.ceil(w/2):1),hi-(wide?Math.ceil(w/2):1));
  if(doors.some(e=>e.axis===d.axis&&e.c===c&&Math.abs(e.at-at)<(e.w+w)/2+.4))continue;
  doors.push({axis:d.axis,c,at,w,rooms:[a,b],exterior:!!d.exterior,side:d.side||null,open:d.open||null});
 }
 const outside=(axis     ,c     ,at     ,k     )=>{const v=axis==='v',dir=v?(c===outer.x0?-1:1):(c===outer.y0?-1:1);return v?{x:c+dir*k,y:at}:{x:at,y:c+dir*k};};
 const closed=(axis     ,c     ,at     )=>{if(!shut)return false;const p=outside(axis,c,at,.9);return shut(p.x,p.y);};
 if(shut){
  const had=doors.some(d=>d.exterior);
  for(let i=doors.length-1;i>=0;i--)if(doors[i].exterior&&closed(doors[i].axis,doors[i].c,doors[i].at))doors.splice(i,1);
  if(had&&s===0&&doors.filter(d=>d.exterior&&d.w<2.2).length===0){
   /* a way out on a free face: the face away from the street first, then any; the longest stretch of one room */
   const front=R.front||null,away     ={n:'s',s:'n',e:'w',w:'e'};let best=null,bs=-1;
   for(const r of rooms){if(r.kind==='garage')continue;
    for(const [side,axis,c,lo,hi] of [['n','h',r.y0,r.x0,r.x1],['s','h',r.y1,r.x0,r.x1],['w','v',r.x0,r.y0,r.y1],['e','v',r.x1,r.y0,r.y1]]       ){
     const onOuter=side==='n'?c===outer.y0:side==='s'?c===outer.y1:side==='w'?c===outer.x0:c===outer.x1;
     if(!onOuter||hi-lo<2.5)continue;const at=Math.round((lo+hi)/2);if(closed(axis,c,at))continue;
     const score=(hi-lo)+(front&&side===away[front]?100:0);if(score>bs){bs=score;best={axis,c,at,w:RAISE.door,rooms:[r.id,-1],exterior:true,side,open:null};}}}
   if(best)doors.push(best);
  }
 }
 const windows=[];
 for(const w of R.windows){
  if(w.storey!==s)continue;const room=idOf.get(w.room);if(room==null)continue;
  const v=w.axis==='v',c=w.c-(v?ox:oy),at=w.at-(v?oy:ox);
  if(doors.some(d=>d.axis===w.axis&&d.c===c&&Math.abs(d.at-at)<d.w/2+w.w/2+.15))continue;
  if(closed(w.axis,c,at))continue;
  windows.push({axis:w.axis,c,at,w:w.w,room,open:w.open||null,...(w.display?{sill:w.sill,head:w.head,display:true}:null)});
 }
 return{rooms,solid:[],doors,windows,courtyard:null,outer};
}
function raiseBuildings(sim     ,plan     ,rect     ,M     ){
 const e=RAISE.edge,K=S.buildingKinds||{},ox=rect.x,oy=rect.y;
 let storeys=0;
 /* every footprint of the plan near the window, for the party walls (in the window's metres) */
 const feet       =[];for(const b of plan.buildings)if(b.x1>ox-20&&b.y1>oy-20&&b.x0<ox+rect.w+20&&b.y0<oy+rect.h+20)feet.push({x0:b.x0-ox,y0:b.y0-oy,x1:b.x1-ox,y1:b.y1-oy,id:b.id});
 const FI=S.boxIndex?S.boxIndex((r     ,q     )=>{q[0]=r.x0;q[1]=r.y0;q[2]=r.x1;q[3]=r.y1;}):null;
 for(const b of plan.buildings){
  if(b.x0<ox+e||b.y0<oy+e||b.x1>ox+rect.w-e||b.y1>oy+rect.h-e)continue;
  const shut     =(x     ,y     )=>{const t=(f     )=>f.id!==b.id&&x>f.x0-.2&&x<f.x1+.2&&y>f.y0-.2&&y<f.y1+.2;return FI?FI.any(feet,x-.5,y-.5,x+.5,y+.5,t):feet.some(t);};
  const k=K[b.type]||K[b.kind]||{},rnd=stream(mix(plan.seed|0,(b.id|0)+0x5a15e));
  const x0=Math.round(b.x0)-ox,y0=Math.round(b.y0)-oy,x1=Math.round(b.x1)-ox,y1=Math.round(b.y1)-oy;
  const outer={x0,y0,x1,y1,kind:'room',roof:true};
  const mat=battleMaterial(b.material,M);
  const R=S.townRooms?S.townRooms(plan,b.id):null;
  let ground=null,upper=[];
  if(R){
   R.front=b.front;
   ground=floorPlan(R,0,ox,oy,outer,shut);
   if(M.storeys!==false)for(let s=1;s<(R.floors||1);s++){const f=floorPlan(R,s,ox,oy,outer,shut);if(f)upper.push(f);}
  }else if(b.type==='garage'&&x1-x0>=4&&y1-y0>=4){
   /* A detached garage: one room and its overhead door to the alley or the drive. */
   const f=b.front||'s',ax=f==='n'||f==='s'?'h':'v',c=f==='n'?y0:f==='s'?y1:f==='w'?x0:x1,lo=ax==='h'?x0:y0,hi=ax==='h'?x1:y1;
   ground={rooms:[{id:0,x0,y0,x1,y1,kind:'garage',roof:true,label:'garage',unit:-1}],solid:[],
    doors:[{axis:ax,c,at:Math.round((lo+hi)/2),w:Math.min(2.6,hi-lo-1.2),rooms:[0,-1],exterior:true,side:f,open:S.townOpening?S.townOpening(b,'garage'):null}],windows:[],courtyard:null,outer};
  }
  if(!ground){raiseSolid(sim,b,{x0,y0,x1,y1},mat);continue;}
  const home=k.use==='home'||k.use==='mixed'||k.use==='out';
  const spec={x0,y0,x1,y1,kind:k.base||'house',rnd,material:mat,ruin:false,front:b.front,
   interior:M.frame&&(home||(k.base==='office'&&b.era>=1950))?'frame':undefined,
   upper:upper.length?upper:null,storeyH:RAISE.storeyH,clad:mat==='steel'};
  const B=sim.raiseBuilding(spec,ground);
  if(upper.length)storeys+=upper.length;
  B.planId=b.id;B.type=b.type;B.use=b.use;B.era=b.era;B.storeys=1+upper.length;B.front=b.front;
  B.workplace=b.workplace;B.site=b.site;B.dwellingIds=b.dwellings?b.dwellings.slice():[];
  B.address=S.townAddress?S.townAddress(plan,b.id):'';B.walls=b.material;B.floorForm=b.floor;
  ground.rooms.forEach((r     ,i)=>{const q=B.rooms[i];if(q){q.label=r.label;q.unit=r.unit;if(r.stair)q.stair=true;q.planRoom=r.planRoom;}});
  ground.doors.forEach((d,i)=>{const q=B.doors[i];if(q&&d.open)q.open=d.open;});
  if(upper.length)B.upper=upper.map((f,i)=>({storey:i+1,rooms:f.rooms.map(r=>({id:r.id,x0:r.x0,y0:r.y0,x1:r.x1,y1:r.y1,label:r.label,unit:r.unit,stair:r.stair,planRoom:r.planRoom})),
   /* (Glass and windows) and its doors and windows as raiseBuilding kept them (district-gen.ts), for the light inside */
   doors:B.upper&&B.upper[i]?B.upper[i].doors:[],windows:B.upper&&B.upper[i]?B.upper[i].windows:[]}));
  if(R&&R.basement)B.basement=R.rooms.filter((r     )=>r.storey<0).map((r     )=>({label:r.label,planRoom:r.id}));
 }
 return{storeys};
}
/* A structure without rooms: a cell mast (a steel lattice on its pad and the equipment cabinet), a water tower (its tank
   on four legs), a shed (a box nobody fights in), or the plain mass of anything else. */
function raiseSolid(sim     ,b     ,f     ,mat     ){
 const cx=(f.x0+f.x1)/2,cy=(f.y0+f.y1)/2,w=f.x1-f.x0,d=f.y1-f.y0;
 const put=(x     ,y     ,ww     ,dd     ,h     ,m     ,hp     ,z      ,fix      )=>{const o=sim.object(x,y,ww,dd,h,m,hp,z||0);o.fixture=fix||'structure';o.planId=b.id;return o;};
 if(b.type==='cellsite'){put(cx,cy,1.4,1.4,32,'steel',900,0,'mast');put(cx+2.6,cy,2.4,1.6,2.2,'steel',300,0,'cabinet');return;}
 if(b.type==='watertower'){for(const [sx,sy] of [[-1,-1],[1,-1],[-1,1],[1,1]])put(cx+sx*3,cy+sy*3,.6,.6,26,'steel',400,0,'leg');put(cx,cy,9,9,8,'steel',900,26,'tank');return;}
 if(w<1||d<1)return;
 put(cx,cy,w,d,b.type==='shed'?2.4:3*Math.max(1,b.storeys|0),b.type==='shed'?'wood':mat,b.type==='shed'?60:400);
}

/* ---- the cars ----------------------------------------------------------------------------------------------------- */
/* An army mission's town (no register): households for the window's dwellings drawn from the plan alone. */
function plainTown(plan     ,rect     ,seed     ){
 const C=RAISE.plainCars,households=[],pad=80;let n=0;
 for(const d of plan.dwellings){
  const x=d.entrance[0],y=d.entrance[1];if(x<rect.x-pad||y<rect.y-pad||x>rect.x+rect.w+pad||y>rect.y+rect.h+pad)continue;
  const r=stream(mix(seed^0x0ca25,d.id));let x0=r(),cars=0;for(const [v,p] of C.per){x0-=p;if(x0<=0){cars=v;break;}}
  let left=0;for(let i=0;i<cars;i++)if(r()<C.left)left++;
  if(!left)continue;
  households.push({id:households.length,dwelling:d.id,members:[n,n+1],cars:left});n+=2;
 }
 const age=new Uint8Array(n).fill(40),work=new Int32Array(n).fill(-1),shift=new Int8Array(n);
 return{plan,seed,reg:{households,persons:{age,work,shift},count:n}};
}
function raiseCars(sim     ,plan     ,rect     ,town     ,seed     ){
 if(!S.townParkCars)return 0;
 const t=town&&town.clock?town.clock.t:(S.settings&&S.settings.timeOfDay==='day'?13*3600:22*3600);
 const T=town&&town.reg&&town.reg.households?town:plainTown(plan,rect,seed);
 const keepCars=plan.cars;
 const list=S.townParkCars(T,t);
 if(T!==town)plan.cars=keepCars;
 /* one bucket index a list: the buildings' footprints, and the cars already parked */
 const ix=()=>S.boxIndex?S.boxIndex((r     ,e     )=>{e[0]=r.x0;e[1]=r.y0;e[2]=r.x1;e[3]=r.y1;}):null,Ifoot=ix(),Icar=ix();
 const foot=sim.buildings.map((b     )=>({x0:b.x-b.w/2,y0:b.y-b.d/2,x1:b.x+b.w/2,y1:b.y+b.d/2,b})),placed=[];
 const any=(L     ,x0     ,y0     ,x1     ,y1     ,f     )=>{const I=L===foot?Ifoot:Icar;return I?I.any(L,x0-.5,y0-.5,x1+.5,y1+.5,f):L.some(f);};
 const garages=new Set(sim.buildings.filter((b     )=>b.rooms&&b.rooms.some((r     )=>r.label==='garage')).map((b     )=>b.planId));
 sim.townCars=[];
 for(const c of list){
  const x=c.x-rect.x,y=c.y-rect.y,w=c.w,d=c.d;
  if(x-w/2<1||y-d/2<1||x+w/2>rect.w-1||y+d/2>rect.h-1)continue;
  const x0=x-w/2,y0=y-d/2,x1=x+w/2,y1=y+d/2;
  if(c.at==='garage'){if(!garages.has(c.building))continue;}
  else if(any(foot,x0,y0,x1,y1,(f     )=>x1>f.x0&&x0<f.x1&&y1>f.y0&&y0<f.y1))continue;
  if(any(placed,x0,y0,x1,y1,(f     )=>x1>f.x0-.3&&x0<f.x1+.3&&y1>f.y0-.3&&y0<f.y1+.3))continue;
  placed.push({x0,y0,x1,y1});
  /* The body (concealment) and the engine block at one end (cover). */
  const body=sim.object(x,y,w,d,1.45,'steel',260);body.fixture='car';body.carBody=true;
  const along=w>=d,front=mix(seed,c.id)&1?1:-1,L=Math.max(w,d),Wd=Math.min(w,d);
  /* (Over the top 7.393) its front is its engine's end, for the drawing and for where a man goes over it (car-shape.ts) */
  body.face=along?(front>0?'e':'w'):(front>0?'s':'n');
  const ex=along?x+front*(L/2-.6):x,ey=along?y:y+front*(L/2-.6);
  const eng=sim.object(ex,ey,along?1:Wd-.4,along?Wd-.4:1,.8,'steel',900,.25);eng.fixture='engine';eng.engine=true;
  const rec={id:sim.townCars.length,household:c.household,owner:c.owner,building:c.building,home:c.home,at:c.at,keys:c.keys,keysWith:c.keysWith,
   fuel:c.fuel,alarm:c.alarm,locked:c.locked,x,y,objects:null,solids:[body,eng]};
  body.car=rec.id;eng.car=rec.id;
  sim.townCars.push(rec);
 }
 return sim.townCars.length;
}

/* ---- a walk across the window by its streets (generator §12.3: the plan hands its street graph over) ------------------
   A man walking across a 1 km window does not search a million metre cells for his way: he goes by the streets. The
   town's own street graph (town-read.js S.townStreetGraph: every street cut where another meets it) in the window, A*
   from the junction nearest him to the one nearest his goal (each found along the street he is nearest), returned as
   points along the street centrelines two metres apart, from the street point nearest him to the one nearest the goal,
   so that the caller searches only the short legs from his door and to the goal's. Null off a grown window or when
   the two are on streets the window does not join. For K's planRoute (request k-g2). */
const SR={step:2,pad:3,stats:{asked:0,found:0}};
S.townStreetRouteModel=SR;
function windowGraph(sim     ){
 const W=sim._townWindow;if(!W||!W.plan||sim.mapStyle!=='GROWN')return null;
 if(W.sg)return W.sg;
 const G=S.townStreetGraph(W.plan),ox=W.rect.x,oy=W.rect.y,w=sim.map.w,h=sim.map.h,p=SR.pad;
 const inW=(i     )=>{const x=G.x[i]-ox,y=G.y[i]-oy;return x>=-p&&y>=-p&&x<=w+p&&y<=h+p;};
 const edges=G.edges.filter((e     )=>inW(e.a)||inW(e.b));
 const segs=edges.map((e     )=>({e,ax:G.x[e.a]-ox,ay:G.y[e.a]-oy,bx:G.x[e.b]-ox,by:G.y[e.b]-oy}));
 const I=S.boxIndex?S.boxIndex((s     ,q     )=>{q[0]=Math.min(s.ax,s.bx);q[1]=Math.min(s.ay,s.by);q[2]=Math.max(s.ax,s.bx);q[3]=Math.max(s.ay,s.by);}):null;
 const adj=new Map();for(const e of edges){if(!inW(e.a)||!inW(e.b))continue;for(const [a,b] of [[e.a,e.b],[e.b,e.a]]){let l=adj.get(a);if(!l)adj.set(a,l=[]);l.push({to:b,len:e.len});}}
 return W.sg={G,ox,oy,segs,I,adj,inW};
}
/* The street point nearest p: its segment, the point, and the segment's two ends. */
function nearestStreet(g     ,p     ){
 let best     =null,bd=Infinity;
 const test=(s     )=>{const dx=s.bx-s.ax,dy=s.by-s.ay,l2=dx*dx+dy*dy||1,t=clamp(((p.x-s.ax)*dx+(p.y-s.ay)*dy)/l2,0,1),x=s.ax+dx*t,y=s.ay+dy*t,d=Math.hypot(x-p.x,y-p.y);
  if(d<bd){bd=d;best={s,x,y,d};}return false;};
 for(const r of [40,120,400]){if(g.I)g.I.any(g.segs,p.x-r,p.y-r,p.x+r,p.y+r,test);else g.segs.forEach(test);if(best&&best.d<=r)break;}
 return best;
}
P.townStreetRoute=function(a     ,b     ){
 const g=windowGraph(this);if(!g)return null;
 SR.stats.asked++;
 const A     =nearestStreet(g,a),B     =nearestStreet(g,b);if(!A||!B)return null;
 const G=g.G,X=(i     )=>G.x[i]-g.ox,Y=(i     )=>G.y[i]-g.oy;
 const pts=[{x:A.x,y:A.y}];
 if(A.s!==B.s){
  /* A* over the junctions: from either end of his street to either end of the goal's */
  /* only junctions inside the window: a way out of it and back is no way a man can be seen to take */
  const goal=new Map();for(const i of [B.s.e.a,B.s.e.b])if(g.inW(i))goal.set(i,Math.hypot(X(i)-B.x,Y(i)-B.y));
  const gsc=new Map(),par=new Map(),open       =[];
  const hz=(i     )=>Math.hypot(X(i)-B.x,Y(i)-B.y);
  const push=(i     ,gv     ,from     )=>{if(gsc.has(i)&&gsc.get(i)<=gv)return;gsc.set(i,gv);par.set(i,from);open.push({i,f:gv+hz(i)});};
  for(const i of [A.s.e.a,A.s.e.b])if(g.inW(i))push(i,Math.hypot(X(i)-A.x,Y(i)-A.y),-1);
  let end=-1,endF=Infinity,n=0;
  while(open.length&&n<20000){
   let k=0;for(let j=1;j<open.length;j++)if(open[j].f<open[k].f||open[j].f===open[k].f&&open[j].i<open[k].i)k=j;
   const cur=open[k];open[k]=open[open.length-1];open.pop();n++;
   if(cur.f>=endF)break;
   const gv=gsc.get(cur.i);if(cur.f>gv+hz(cur.i)+1e-9)continue;
   if(goal.has(cur.i)){const f=gv+goal.get(cur.i);if(f<endF){endF=f;end=cur.i;}}
   for(const e of g.adj.get(cur.i)||[])push(e.to,gv+e.len,cur.i);
  }
  if(end<0)return null;
  const chain=[];for(let i=end;i>=0;i=par.get(i))chain.unshift(i);
  for(const i of chain)pts.push({x:X(i),y:Y(i)});
 }
 pts.push({x:B.x,y:B.y});
 /* along the streets every two metres, inside the map */
 const out=[],w=this.map.w,h=this.map.h;
 for(let k=0;k+1<pts.length;k++){const p=pts[k],q=pts[k+1],L=Math.hypot(q.x-p.x,q.y-p.y),m=Math.max(1,Math.ceil(L/SR.step));
  for(let j=k?1:0;j<=m;j++){const x=clamp(p.x+(q.x-p.x)*j/m,1,w-1),y=clamp(p.y+(q.y-p.y)*j/m,1,h-1);out.push({x,y});}}
 SR.stats.found++;
 return out;
};

/* ---- roads by segment (drive.js onRoad, trees.js treeRoom) ---------------------------------------------------------- */
/* A bucket index over the map's road segments, made when first asked and again when the roads change. */
P.roadSegmentIndex=function(){
 const R=this.roads||[],X=this._roadIx;
 if(X&&X.src===R&&X.n===R.length)return X;
 const segs=[];
 for(const r of R){const pts=r.points||[];for(let i=0;i+1<pts.length;i++)segs.push({ax:pts[i][0],ay:pts[i][1],bx:pts[i+1][0],by:pts[i+1][1],half:(r.width||6)/2,hw:(r.width||4)/2,road:r});}
 const I=S.boxIndex?S.boxIndex((s     ,e     )=>{e[0]=Math.min(s.ax,s.bx)-s.half;e[1]=Math.min(s.ay,s.by)-s.half;e[2]=Math.max(s.ax,s.bx)+s.half;e[3]=Math.max(s.ay,s.by)+s.half;}):null;
 return this._roadIx={src:R,n:R.length,segs,I};
};
})();
