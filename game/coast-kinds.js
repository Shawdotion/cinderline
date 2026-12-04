/* GENERATED from src/coast-kinds.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Old Coast 7.0 "The Parish" (K, the window): the buildings of a Bessin parish in the 1430s, as kinds
   (HOUSEHOLD-ROGUE.md §10.2 G, §10.3, §10.4, §10.5). Owner: K. Under S.coastRaiseModel (coast-raise.js).

   WHAT. Each kind is registered through town-kinds.js's S.registerBuildingKind (use, materials, its programme as labels,
   as the town's kinds are), and carries its plan: the rooms laid where use put them, not divided at random. A cour's house
   is its hall with the hearth and the chamber beyond it; a barn is one floor with its cart doors facing each other across
   it for the threshing draught; a church is a west tower with its stair, a nave, a narrower chancel through the arch and a
   south porch; the manor's hall house runs chamber, hall, the screens passage across its lower end with a door at each end,
   and from the passage three doorways: the buttery, the pantry and the way to the kitchen, which stands apart for fear of
   fire. The gatehouse has its passage through the middle and the porter's lodge beside it.

   S.coastPlanKind(kind, fp, front) gives the plan in district-gen.js's own shape ({rooms, solid, doors, windows,
   courtyard, outer}, wall lines on the metre grid), one per part (the church is four), so P.raiseBuilding puts it on the
   ground as it puts every building: the same walls, openings, lintels and thicknesses. A part's rooms are written along
   its long axis (u) and across it (v, the front at v = D) and turned to face the way the plan says.

   THE SCREENS PASSAGE is two metres between wall lines, about 1.7 m clear: no room to swing a long weapon (the arc check
   meets the walls), so the thrust, the dagger and grips are what work in it (§10.5).

   FABRIC BY STATUS AND AGE (§10.3; the shares wait on the citation pass): in the 1430s the church, the manor, its
   gatehouse and chapel are of Caen stone, and so is the house of a laboureur with means and an old enough house; most
   houses, barns and byres are timber with cob (torchis) under thatch; a bakehouse is stone for its oven. The battle reads
   stone as masonry ('brick') and timber and cob as a frame wall ('frame'); the drawing reads o.fabric. Roofs are not
   raised (no engine roofs over walls yet) and upper floors wait for the engine's (ROGUE.md §7.3): a chamber is a
   ground-floor parlour here, said so.

   Data only, worker-safe: no simulation, no DOM, no dice (a building's own stream is the raise's). Sizes EST, from the
   surviving plans of the period as recalled; the citation pass is to check them. */
(function(){
'use strict';
const {Simulation:S}=CinderSim;
const reg=S.registerBuildingKind||((n     ,d     )=>((S.buildingKinds||(S.buildingKinds={}))[n]=Object.assign({},d,{name:n})));
const STONE=[['stone',1]],COB=[['cob',.7],['timber',.3]];
/* a part: its frame [L, D], rooms [name, u0, v0, u1, v1], doors [a, b|side, axis 'u'|'v', c, at, w?] (axis 'u': the wall
   at u = c, the door at v = at; 'v': the wall at v = c, the door at u = at; b a side for a door to the outside: 'front'
   v = D, 'back' v = 0, 'upper' u = 0, 'lower' u = L), windows [room, side, n], solids [u0, v0, u1, v1], and where the
   part sits in the kind's frame (at [u, v]). Integers throughout: wall lines are on the metre grid. */
const KINDS     =S.coastKinds={
 'cour-house':{use:'home',size:[11,6],fabric:'means',roof:'thatch',programme:['hall>','chamber'],parts:[{L:11,D:6,
  rooms:[['hall',0,0,7,6],['chamber',7,0,11,6]],doors:[['hall','front','v',6,3],['hall','back','v',0,4],['hall','chamber','u',7,3]],
  windows:[['hall','front',1],['chamber','front',1],['chamber','lower',1]]}]},
 cottage:{use:'home',size:[6,5],fabric:'cob',roof:'thatch',programme:['hall>'],parts:[{L:6,D:5,rooms:[['hall',0,0,6,5]],
  doors:[['hall','front','v',5,2]],windows:[['hall','front',1]]}]},
 presbytery:{use:'home',size:[10,6],fabric:'stone',roof:'slate',programme:['hall>','chamber'],parts:[{L:10,D:6,
  rooms:[['hall',0,0,6,6],['chamber',6,0,10,6]],doors:[['hall','front','v',6,3],['hall','chamber','u',6,3]],windows:[['hall','front',1],['chamber','front',1]]}]},
 barn:{use:'work',size:[14,8],fabric:'cob',roof:'thatch',programme:['threshing floor>'],tall:true,parts:[{L:14,D:8,kind:'warehouse',
  rooms:[['threshing floor',0,0,14,8]],doors:[['threshing floor','front','v',8,7,3.2],['threshing floor','back','v',0,7,3.2]],windows:[]}]},
 byre:{use:'work',size:[9,5],fabric:'cob',roof:'thatch',programme:['byre>'],parts:[{L:9,D:5,rooms:[['byre',0,0,9,5]],
  doors:[['byre','front','v',5,4,1.6]],windows:[['byre','back',1]]}]},
 bakehouse:{use:'work',size:[5,4],fabric:'stone',roof:'thatch',programme:['bakehouse>'],parts:[{L:5,D:4,rooms:[['bakehouse',0,0,5,4]],
  doors:[['bakehouse','front','v',4,2]],windows:[],solids:[[3,0,5,2]]}]},     // the oven, in a corner
 smithy:{use:'work',size:[7,5],fabric:'stone',roof:'slate',programme:['forge>'],parts:[{L:7,D:5,rooms:[['forge',0,0,7,5]],
  doors:[['forge','front','v',5,3,3.2]],windows:[['forge','back',1]]}]},
 kitchen:{use:'work',size:[6,6],fabric:'stone',roof:'slate',programme:['kitchen>'],parts:[{L:6,D:6,rooms:[['kitchen',0,0,6,6]],
  doors:[['kitchen','upper','u',0,3]],windows:[['kitchen','front',1]],solids:[[4,0,6,2]]}]},   // the hearth's chimney stack
 chapel:{use:'civic',size:[7,5],fabric:'stone',roof:'slate',programme:['chapel>'],parts:[{L:7,D:5,rooms:[['chapel',0,0,7,5]],
  doors:[['chapel','upper','u',0,2]],windows:[['chapel','lower',1],['chapel','front',1]]}]},
 /* the manor's hall house: chamber | hall | screens (2) | buttery, the way to the kitchen, the pantry */
 hallhouse:{use:'home',size:[22,8],fabric:'stone',roof:'slate',tall:true,programme:['chamber','hall','screens passage>!','buttery','pantry','kitchen passage<'],
  parts:[{L:22,D:8,kind:'warehouse',
  rooms:[['chamber',0,0,5,8],['hall',5,0,16,8],['screens passage',16,0,18,8],['buttery',18,0,22,3],['kitchen passage',18,3,22,5],['pantry',18,5,22,8]],
  doors:[['chamber','hall','u',5,6],['hall','screens passage','u',16,2],['hall','screens passage','u',16,6],
   ['screens passage','buttery','u',18,1],['screens passage','kitchen passage','u',18,4],['screens passage','pantry','u',18,6],
   ['screens passage','front','v',8,17],['screens passage','back','v',0,17],['kitchen passage','lower','u',22,4]],
  windows:[['hall','front',2],['hall','back',2],['chamber','front',1],['chamber','upper',1]]}]},
 /* the gatehouse over the causeway: the lodge either side of the gate passage (3 m between wall lines) */
 gatehouse:{use:'civic',size:[8,6],fabric:'stone',roof:'slate',programme:['lodge','gate passage>','lodge'],tall:true,parts:[{L:8,D:6,
  rooms:[['lodge',0,0,3,6],['gate passage',3,0,6,6],['lodge',6,0,8,6]],
  doors:[['gate passage','front','v',6,4,3],['gate passage','back','v',0,4,3],['lodge','gate passage','u',3,2],['lodge','gate passage','u',6,4]],
  windows:[['lodge','front',1]]}]},
 /* the church, east to the lower end (u): the west tower (a stair in its corner), the nave, the chancel through its arch
    (narrower), the porch on the south (front) side of the nave */
 church:{use:'civic',size:[33,11],fabric:'stone',roof:'slate',tall:true,programme:['tower!','nave','chancel','porch>'],parts:[
  {name:'tower',at:[0,1],L:6,D:6,kind:'house',tower:true,rooms:[['tower',0,0,6,6]],doors:[['tower','lower','u',6,3]],windows:[],solids:[[0,0,2,2]]},
  {name:'nave',at:[6,0],L:18,D:8,kind:'church',rooms:[['nave',0,0,18,8]],doors:[['nave','upper','u',0,4],['nave','lower','u',18,4,3.2],['nave','front','v',8,4]],
   windows:[['nave','front',2],['nave','back',3]]},
  {name:'chancel',at:[24,1],L:9,D:6,kind:'church',rooms:[['chancel',0,0,9,6]],doors:[['chancel','upper','u',0,3,3.2],['chancel','front','v',6,5]],
   windows:[['chancel','lower',1],['chancel','back',1]]},
  {name:'porch',at:[8,8],L:4,D:3,kind:'house',rooms:[['porch',0,0,4,3]],doors:[['porch','back','v',0,2],['porch','front','v',3,2]],windows:[]}]}
};
for(const k in KINDS){const K=KINDS[k];reg('coast-'+k,{use:K.use,base:null,storeys:1,fp:K.size,materials:K.fabric==='stone'?STONE:COB,roof:K.roof,
 programme:{ground:K.programme},period:'1430s',coast:true});}

/* Fabric: the plan's own word if it gives one; otherwise by status, means and age (EST: a laboureur's house of stone
   when his means are in the upper third and the house is more than a generation old). */
S.coastFabricOf=function(kind     ,b     ){
 if(b&&b.fabric)return b.fabric;
 const K=KINDS[kind];if(!K)return'cob';
 if(K.fabric!=='means')return K.fabric==='stone'?'stone':'cob';
 const means=b&&b.means!=null?b.means:.4,age=b&&b.age!=null?b.age:40;
 return means>=.66&&age>=30?'stone':'cob';
};
/* the battle's material for a fabric, and what its walls stand (district-gen.js prices the material) */
S.coastMaterialOf=(f     )=>f==='stone'?'brick':'frame';

/* ---- turning a part to face its front ------------------------------------------------------------------------------- */
/* local (u along, v across, v = D the front) to the window, for a footprint whose corner is (x0, y0) and whose front
   faces 's' (+y), 'n', 'e' (+x) or 'w'; L and D the frame's size */
function turn(front     ,x0     ,y0     ,L     ,D     ){
 switch(front){
  case'n':return(u     ,v     )=>[x0+L-u,y0+D-v];
  case'e':return(u     ,v     )=>[x0+v,y0+L-u];
  case'w':return(u     ,v     )=>[x0+D-v,y0+u];
  default:return(u     ,v     )=>[x0+u,y0+v];
 }
}
const across=(f     )=>f==='e'||f==='w';
/* a local side to a window side */
function sideOf(front     ,s     ){
 const ring=['s','e','n','w'],k=ring.indexOf(front||'s');
 /* in the 's' frame: front 's', back 'n', upper (u = 0) 'w', lower (u = L) 'e'; turning the frame turns them alike */
 const base=({front:0,lower:1,back:2,upper:3}       )[s];
 return ring[(base+k)%4];
}
/* S.coastPlanKind(kind, fp, front) -> [{name, plan, tall, tower, kind}] with fp {x0, y0} the corner of the kind's frame
   in the window (whole metres) */
S.coastPlanKind=function(kind     ,fp     ,front     ){
 const K=KINDS[kind];if(!K)return[];
 const [L0,D0]=K.size,T=turn(front,fp.x0,fp.y0,L0,D0),out=[];
 for(const p of K.parts){
  const [au,av]=p.at||[0,0],tp=(u     ,v     )=>T(au+u,av+v);
  const box=(u0     ,v0     ,u1     ,v1     )=>{const a=tp(u0,v0),b=tp(u1,v1);return{x0:Math.min(a[0],b[0]),y0:Math.min(a[1],b[1]),x1:Math.max(a[0],b[0]),y1:Math.max(a[1],b[1])};};
  const outer     =box(0,0,p.L,p.D);outer.kind='room';outer.roof=true;
  const rooms=p.rooms.map(([name,u0,v0,u1,v1]     ,i     )=>Object.assign(box(u0,v0,u1,v1),{kind:name,roof:true,id:i,name}));
  const ix=(n     )=>rooms.findIndex((r     )=>r.name===n);
  const doors=[];
  for(const [a,b,ax,c,at,w] of p.doors){
   /* the door's point on its wall in the window, and which way that wall runs there */
   const pt=ax==='u'?tp(c,at):tp(at,c),constU=ax==='u';
   const wallAlongX=across(front)?constU:!constU;          // a wall at constant v runs along u: along x unless turned
   const axis=wallAlongX?'h':'v';
   const ext=b==='front'||b==='back'||b==='upper'||b==='lower';
   doors.push({axis,c:axis==='h'?pt[1]:pt[0],at:axis==='h'?pt[0]:pt[1],w:w||1.2,rooms:[ix(a),ext?-1:ix(b)],exterior:ext,...(ext?{side:sideOf(front,b)}:{})});
  }
  const windows=[];
  for(const [rn,side,n] of p.windows||[]){
   const r=p.rooms.find((q     )=>q[0]===rn);if(!r)continue;const [,u0,v0,u1,v1]=r;
   for(let k=1;k<=n;k++){
    const along=side==='front'||side==='back',lo=along?u0:v0,hi=along?u1:v1,at=lo+Math.round((hi-lo)*k/(n+1));
    const c=side==='front'?v1:side==='back'?v0:side==='upper'?u0:u1;
    if(along&&(c!==0&&c!==p.D)||!along&&(c!==0&&c!==p.L))continue;    // only an outside wall has a window
    const pt=along?tp(at,c):tp(c,at),wallAlongX=across(front)?!along:along,axis=wallAlongX?'h':'v';
    if(doors.some(d=>d.axis===axis&&d.c===(axis==='h'?pt[1]:pt[0])&&Math.abs(d.at-(axis==='h'?pt[0]:pt[1]))<1.6))continue;
    windows.push({axis,c:axis==='h'?pt[1]:pt[0],at:axis==='h'?pt[0]:pt[1],w:.7,room:ix(rn)});
   }
  }
  const solid=(p.solids||[]).map(([u0,v0,u1,v1]     )=>Object.assign(box(u0,v0,u1,v1),{kind:'stairs',roof:true}));
  out.push({name:p.name||kind,kind:p.kind||'house',tall:!!(K.tall||p.tower),tower:!!p.tower,plan:{rooms,solid,doors,windows,courtyard:null,outer}});
 }
 return out;
};

/* ---- what is in the rooms (medieval, EST): [w, d, h, material, hp, container] --------------------------------------- */
S.coastFurniture={
 hall:[['trestle',2.4,.8,.75,'wood',50],['bench',2.4,.4,.45,'wood',40],['chest',1.2,.6,.7,'wood',70,'chest'],['hearth',1.2,1.2,.25,'brick',600]],
 chamber:[['bed',2,1.4,.6,'wood',50],['chest',1.2,.6,.7,'wood',70,'chest']],
 'threshing floor':[['sheaves',3,2,2,'wood',40,'grain'],['cart',3,1.4,1.2,'wood',80]],
 byre:[['stall',2.4,.3,1.2,'wood',40],['manger',2,.5,.7,'wood',40]],
 bakehouse:[['trough',1.6,.6,.8,'wood',50,'bin']],
 forge:[['anvil',.6,.4,.8,'steel',400],['bench',1.8,.6,.85,'wood',60,'chest']],
 kitchen:[['table',2,.8,.8,'wood',50],['tub',1,1,.7,'wood',40]],
 nave:[['font',1,1,1,'brick',500]],
 chancel:[['altar',2,1,1.05,'brick',600],['coffer',1.2,.6,.8,'wood',90,'coffer']],
 chapel:[['altar',1.6,.8,1.05,'brick',500],['coffer',1,.6,.8,'wood',90,'coffer']],
 buttery:[['casks',1.6,1,1.1,'wood',60,'casks']],
 pantry:[['bin',1.2,.8,.9,'wood',50,'bin'],['shelf',1.8,.4,1.6,'wood',40]],
 lodge:[['bench',1.6,.4,.45,'wood',40]],
 tower:[]
};
})();
