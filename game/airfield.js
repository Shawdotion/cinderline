/* GENERATED from src/airfield.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Over the river 7.4 — the ground: an airfield on the west bank of the Vir, the mall across the road from it, the edge of
   the town and the barracks its quick reaction force turns out from. Two point two kilometres by one and a half: four and a
   half times the largest map the game had.

   From east to west, the way the helicopters come (mode-river.js):

     THE VIR          a hundred and twenty metres of water along the east edge, too deep to wade: the line the war is about.
     THE FIELDS       open ploughland and winter grass on the west bank, with belts and blocks of pine and birch: low ground
                      to fly over at the height of the trees.
     THE AIRFIELD     a runway of a kilometre and a half east to west, its taxiway, and the apron south of it with what is
                      parked there: twin-engined transports, an airliner, a four-engined freighter, a fuel bowser, stairs,
                      containers. Hangars at the west end, the control tower and the fuel farm at the east, the terminal on
                      the apron's south edge. It has been shelled for a week: craters, and at dawn two aircraft hit again
                      and burning (the battle opens with them alight).
     THE MALL         across the perimeter road from the terminal, with its car park in front facing the apron (mall-plan.js).
     THE TOWN EDGE    five-storey blocks of flats round their yards, houses, garages, and the barracks behind its wall at
                      the far south-west corner, with the road from it to the mall.

   Everything here is a thing in the battle, built from the same parts as every other map: walls and boxes that stop eyes,
   feet and rounds by what they are made of (an aircraft's fuselage is thin aluminium over a fuel-filled wing; a hangar is
   sheet steel; a tank in the fuel farm is a steel drum full of kerosene), roads, a river (waters.js), groves of trees
   (trees.js). Positions are fixed by the design (the sheet: showcase/designs/2026-10-29_river-sheet-1.svg); what is parked
   where, what is burning, the cars, which shutters are down in the mall and the houses' plans come from the battle's seed.

   Nothing here runs unless a battle asks for the layout 'river'. */
(function(){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype;

function stream(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}

/* The aircraft that can be parked: length and span (m), the fuselage's width, the wing's height over the ground (a high
   wing a man walks under, a low one he does not), the fin's height, and the fuel aboard (kg): what burns, and for how long.
   Figures are the types' published ones, rounded; the fuel is a part load (EST). */
const AIRCRAFT     ={
 an26:{label:'twin-engined transport',len:23.8,span:29.2,fw:2.9,wingZ:3.4,wingT:.5,wingD:3.4,fin:8.6,fuel:3500,engines:2},
 an12:{label:'four-engined freighter',len:33.1,span:38,fw:3.5,wingZ:4.1,wingT:.6,wingD:4.6,fin:10.5,fuel:12000,engines:4},
 tu134:{label:'airliner',len:37,span:29,fw:2.9,wingZ:1.3,wingT:.4,wingD:4.4,fin:9,fuel:9000,engines:2,low:true}
};
S.riverAircraftTypes=AIRCRAFT;

const PLACE={
 W:2200,H:1500,
 river:{points:[[2128,0],[2112,380],[2132,760],[2116,1140],[2126,1500]],width:120,depth:4.5,name:'the Vir'},
 runway:{x0:250,x1:1750,y:420,w:45},
 taxiway:{x0:300,x1:1700,y:490,w:23,links:[420,820,1180,1560]},
 apron:{x0:700,x1:1500,y0:501,y1:740},
 /* the parked aircraft, nose north, on the apron's north row; the stretch between them left open */
 parked:[[740,'an26'],[800,'an26'],[870,'an12'],[1320,'an12'],[1390,'an26'],[1455,'tu134']],
 parkedY:582,
 hangars:[[390,470],[490,570],[590,670]],hangarY:[545,615],
 tower:{x:1580,y:585,w:44,d:34,shaft:{x:1590,y:556,s:9,h:32}},
 terminal:{x0:1000,x1:1240,y0:746,y1:792},
 fuel:{x0:1615,x1:1715,y0:615,y1:715,tanks:[[1641,641],[1689,641],[1641,689],[1689,689]],r:9.5,h:13,gate:1665},
 mall:{x:900,y:900},
 carPark:{x0:900,x1:1100,y0:832,y1:892},
 roads:[
  {points:[[0,812],[2040,812]],width:9},            // the perimeter road
  {points:[[870,812],[870,1150]],width:8},          // past the mall's west side
  {points:[[160,1150],[870,1150]],width:9},         // to the town and the barracks
  {points:[[870,1045],[1135,1045]],width:7},        // the service road behind the mall
  {points:[[1135,812],[1135,1045]],width:7},        // and its way in from the east
  {points:[[250,1150],[250,1322]],width:7},         // the barracks' road
  {points:[[1000,812],[1000,832]],width:8}          // into the car park
 ],
 blocks:[[250,1000],[360,1000],[470,1000],[580,1000],[250,1062],[380,1062],[520,1062],[400,1228],[530,1228],[660,1228],[420,1290],[570,1290]],
 blockW:60,blockD:12,blockH:15,
 houses:[[700,1190],[735,1190],[770,1190],[805,1190],[700,1240],[740,1240],[790,1250],[720,1300],[770,1310]],
 barracks:{x0:120,x1:340,y0:1322,y1:1452,gate:250},
 /* where the guard has dug in: sandbag rings, each a post for a few men (mode-river.js mans them) */
 posts:[{x:1120,y:732,key:'terminal'},{x:1545,y:620,key:'tower'},{x:1665,y:728,key:'fuel'},{x:965,y:735,key:'apron west'}],
 poles:[[760,506],[1000,506],[1220,506],[1460,506],[760,736],[900,736],[1290,736],[1440,736]],
 groves:{r:24}
};
S.riverPlace=PLACE;

/* ---- the look (Pristan 7.10) -------------------------------------------------------------------------------------------
   What each building looks like, for the picture alone (b.look: box-geom.js BG.lookOf, BG.building, gl-world.js): the
   battle never reads a look, nor any field below that only the drawing reads (o.part, o.livery, o.tint, o.tint2, o.face,
   o.look, sim.dressing, a road's surface and kerb), and nothing here draws on the battle's own stream, so every battle on
   the field is fought as it was. What a builder leaves out its kind's defaults give (box-geom.js LOOK_DEFAULTS), and a
   list is chosen from by the building's seed. A week of shelling: the glass is out of every window (the frames keep a few
   shards), the walls weathered. Colours and proportions EST unless a source is named. */
const LOOK={
 /* The five-storey panel blocks of the sixties, the khrushchyovka (series 1-464 and its kin, as recalled: storeys of
    about 2.7-2.8 m, paired windows, balconies to the yard, an entrance to each stair). The ground floor is the battle's;
    the four over it are painted, on a bay of 3 m whose windows on the yard side fall over the battle's own slots below
    (10.5 m from the corner and every 15 m after; the street side's lie half a metre off theirs, as one rhythm cannot
    meet both). The metre over the top storey is the roof's parapet; a stair head stands over each entrance. */
 flats:()=>({finish:'panel',colour:['#ddd5c1','#cfcdc4','#d9cfb6','#c6c8c2','#d6d0c2'],storeys:5,storeyH:2.8,groundH:2.8,
  bay:3,phase:1.5,windows:'pair',win:{w:1.5,h:1.4,sill:.9},balconies:'cantilever',balconySide:'s',canopy:true,pipes:true,
  glass:'blown',wear:[.45,.55,.65],lit:.08,blinds:.35,roof:{kind:'flat',material:'membrane',parapet:1,clutter:'flats'}}),
 /* The terminal: precast below and a glass curtain wall over the ground storey's real windows (painted from 3 m), the
    roof flat with its air plant, and the name on a board along the roof's edge over the road, red letters on white. */
 terminal:()=>({finish:'precast',colour:['#c9c6bc','#c2c4bf'],windows:'curtain',storeys:3,storeyH:3,groundH:3,bay:6,phase:3,
  ground:'plinth',canopy:true,glass:'blown',wear:.45,lit:.02,
  signs:[{side:'s',at:120,z:7.3,w:12,h:1.6,text:'АЭРОПОРТ',colour:'#b8352a',bg:'#e9e6dc'}],
  roof:{kind:'flat',material:'membrane',parapet:.6,clutter:'office'}}),
 /* A hangar: corrugated sheet on its frame, a band of glazing under the eaves, a barrel roof of sheet left galvanised or
    painted green; its big door, open, is the leaves folded up into the head over the opening (drawn there, above the
    9 m the opening stands, where nothing of the battle is), and the hangar's number painted on them. */
 hangar:(k     ,w     ,open     )=>{const leaf=['#7a8582','#6f7a77','#768180'];
  return{finish:'sheet',colour:['#8d9396','#7f8a86','#8a8f88'],storeys:2,groundH:8,storeyH:4,windows:'ribbon',win:{w:1.2,h:1.1,sill:1.4},
   bay:4,phase:2,ground:'loading',glass:'blown',wear:.55,lit:0,
   signs:[0,1,2].map(i=>({side:'n',at:w/2,z:9.05+i*.95,w:open+.4,h:.9,bg:leaf[i],
    text:i===1?String(k+1):undefined,colour:'#e2e0d6'})),
   roof:{kind:'barrel',material:'sheet',colour:['#8a9094','#5f7d5c','#7d8582'][k%3],eaves:.2,parapet:0,clutter:'none'}};},
 /* The control tower's block: rendered, its offices' windows in ribbons; the shaft and the cab are fixtures (below). */
 tower:()=>({finish:'render',colour:['#ddd8ca','#d6d3c9'],storeys:2,storeyH:3.5,windows:'ribbon',bay:3,glass:'blown',wear:.4,lit:.12,
  roof:{kind:'flat',material:'membrane',parapet:.5,clutter:'office'}}),
 /* The barracks: two storeys of red brick, punched windows on a bay of 3.33 m (the battle's at 10, 30, 40 and 60 m from
    the corner fall on it), a hipped roof of sheet painted the army's green. */
 barracks:()=>({finish:'brick',colour:['#8e4b36','#97553e','#7f4532'],storeys:2,storeyH:3.5,windows:'punched',win:{w:1.4,h:1.2,sill:1},
  bay:10/3,phase:0,ground:'plinth',pipes:true,glass:'blown',wear:.35,lit:.3,
  roof:{kind:'hip',material:'sheet',colour:'#5f7d5c',pitch:22,eaves:.5,clutter:'house'}})
};
/* a repeatable number in [0, 1) from two integers, for what the drawing varies by place (box-geom.js's hash) */
function hash2(a     ,b     ){let h=Math.imul((a|0)^0x27d4eb2d,0x165667b1)^Math.imul((b|0)+0x3c6ef372,0x85ebca77);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;h=Math.imul(h,0x297a2d39);h^=h>>>15;return(h>>>0)/4294967296;}

/* ---- the town between its buildings (Pristan 7.10, drawing only) ---------------------------------------------------------
   What lies between the town's blocks and houses, as one plan that the ground's painter (river-fx.js: its colours and its
   kinds) and the dressing below (kerbs, posts, frames, lines) both read, so a playground's frame stands on the
   playground's sand and a kerb runs along the drive's edge. The plan is a microdistrict of the sixties as such towns
   were laid out (EST, from recollection of them): each block ringed by a concrete apron; on its entrance side a walk
   along the wall, a strip of front gardens the ground floor keeps, crossed by a path to each door, then the drive with a
   parking pocket off it; drives joined to the road by short links; between the rows the courts, grass worn to earth
   where it is walked, with a playground, a drying yard and a carpet frame; a football pitch of bare earth by the road; a
   bus stop; and paths trodden across the grass the way people really go (to the bus, the garages, the mall). The
   private houses each in a lot on a lane: a yard before the house, the vegetable plot behind it, a fence round it with a
   gate. The battle has never had a kerb, a path or a plot here, and men cross the ground as they always did: below 2.4 m
   everything is flat on the ground or thin (dress-fx.js holds it to that). A pure function of the field's plan: the
   same town every battle. Colours are for the thaw the airfield is fought in. */
const TOWN_BOX={x0:100,y0:980,x1:860,y1:1470};
const TC={lawn:'#74734f',earth:'#79715f',asphalt:'#5c5d59',walk:'#666762',apron:'#8d8d87',pad:'#908f89',garden:'#5e5141',
 sand:'#a99b78',pitch:'#7d7462',plot:'#55473a',yard:'#6f7050',gravel:'#857e70',lane:'#7c7465',snow:'#d4d6d1',slush:'#a9aba5'};
function townPlan(A     ){
 const BW=A.blockW,BD=A.blockD,P=[],drives=[],parking=[],play       =[],lamps=[],doors=[],kerbs=[];
 const R=(x0     ,y0     ,x1     ,y1     ,c     ,k     )=>P.push({t:'r',x0:Math.min(x0,x1),y0:Math.min(y0,y1),x1:Math.max(x0,x1),y1:Math.max(y0,y1),c,k});
 const L=(pts     ,w     ,c     ,k     ,soft      )=>P.push({t:'l',pts,w,c,k,soft:!!soft});
 /* the base: grass over the town, worn, patched and yellowed by the winter (painted with its blotches by river-fx.js) */
 P.push({t:'lawn',...TOWN_BOX});
 /* each row of blocks: the stretch its drive runs (the north group's two rows share links at both ends and in the
    middle; the south group's eastern block stops short of the house jammed against it) */
 const rows=[{y:1000,d0:232.5,d1:653.5},{y:1062,d0:232.5,d1:653.5},{y:1228,d0:253.5,d1:696},{y:1290,d0:412,d1:647.5}];
 /* the desire paths first, so that a walk or a drive is laid over the end of a path that meets it */
 const paths=[
  [[654,1022],[700,1012],[760,1001],[820,992],[866,986]],                 // from the north rows to the mall
  [[688,1107],[740,1093],[800,1076],[866,1059]],                          // from the lock-ups to the mall's road
  [[400,1226],[452,1201],[515,1176],[556,1158]],                          // the south rows to the bus stop
  [[592,1226],[581,1196],[567,1170],[563,1158]],
  [[445,1092],[439,1110],[447,1129],[457,1144]],                          // across the lawn to the road
  [[418,1306],[381,1300],[332,1297],[291,1310],[262,1320]],               // between the trees to the barracks' gate
  [[312,1031],[343,1046],[372,1060]],[[531,1031],[548,1046],[577,1061]],  // corner to corner across the north court
  [[461,1258],[478,1272],[490,1288]],[[592,1258],[610,1272],[629,1288]],  // and the south court
  [[160,1146],[200,1122],[231,1092]]                                      // from the far stop to the west link
 ];
 for(const pts of paths)L(pts,1.6,TC.earth,'earth',true);
 /* patches the painter scatters soft (colour only): the thaw's last snow lying grey in each block's shadow on its north
    side, and the mud worn into the grass along the drives where cars are left half on the verge */
 const patch=(x0     ,y0     ,x1     ,y1     ,c     ,n     ,r0     ,r1     )=>P.push({t:'patch',x0,y0,x1,y1,c,n,r0,r1});
 for(const [x,y] of A.blocks){patch(x-1,y-8.5,x+BW+1,y-2.6,TC.snow,46,.8,2.6);patch(x+2,y-6,x+BW-2,y-3.2,TC.slush,18,.6,1.6);}
 for(const [ri,rw] of rows.entries()){
  const xs=A.blocks.filter((b     )=>b[1]===rw.y).map((b     )=>b[0]),y0=rw.y,y1=rw.y+BD;
  patch(rw.d0,y1+12.6,rw.d1,y1+15,TC.earth,Math.round((rw.d1-rw.d0)/6),.8,2.2);
  /* the drive and its kerbs (dress-fx.js 'drive': drawing only, never a road of the battle's) */
  drives.push({pts:[[rw.d0,y1+9.75],[rw.d1,y1+9.75]],w:5.5});
  for(const x0 of xs){
   const x1=x0+BW,east=Math.min(x1+2,rw.d1-1);
   /* the back: an apron and a narrow walk along the wall; the front: the apron, the walk, the gardens, a path to each door */
   R(x0-2,y0-2.5,x1+2,y0-1,TC.walk,'asphalt');
   R(x0-2,y1+3,east,y1+7,TC.garden,'earth');
   R(x0-2,y1+1,east,y1+3,TC.walk,'asphalt');
   R(x0-1,y0-1,x1+1,y1+1,TC.apron,'slabs');
   for(const k of [1,2,3]){const xd=x0+k*15;if(xd>east-2)continue;R(xd-1.2,y1+3,xd+1.2,y1+7,TC.walk,'asphalt');R(xd-1.6,y1+.2,xd+1.6,y1+1.4,TC.pad,'flags');
    doors.push({x:xd,y:y1,row:ri});}
   /* the parking pocket off the drive, a car's length deep, bays 2.5 m (EST) */
   const p0=x0+6,p1=Math.min(x1-6,rw.d1-8);
   if(p1-p0>10){R(p0,y1+12.5,p1,y1+17.5,TC.asphalt,'asphalt');parking.push({x0:p0,x1:p1,y0:y1+12.5,y1:y1+17.5});}
   /* a courtyard lamp at each end of the block, on the court's side of the drive */
   for(const x of [x0+3,x1-3])if(x<rw.d1-2)lamps.push({x,y:y1+18.3,a:-Math.PI/2});
  }
  R(rw.d0,y1+7,rw.d1,y1+12.5,TC.asphalt,'asphalt');
  /* the snow the drive was cleared of, piled grey at its ends and thawing */
  for(const x of [rw.d0+1,rw.d1-1])patch(x-3,y1+12.7,x+3,y1+16,TC.slush,6,.7,1.5);
 }
 /* the links from the drives to the road (and the south rows' to the barracks' road) */
 const links=[[235,1019,1145.5],[335,1019,1145.5],[651,1019,1145.5],[495,1154.5,1314.5],[645,1154.5,1314.5]];
 for(const [x,a,b] of links){R(x-2.5,a,x+2.5,b,TC.asphalt,'asphalt');drives.push({pts:[[x,a],[x,b]],w:5});}
 /* the private houses' lanes: gravel with earth in the ruts, unkerbed */
 const lanes=[{pts:[[647.5,1220],[838,1220]],w:6},{pts:[[835,1154.5],[835,1345]],w:6},{pts:[[647.5,1282],[835,1282]],w:6}];
 for(const ln of lanes){L(ln.pts,ln.w,TC.lane,'gravel');L(ln.pts,ln.w*.42,TC.earth,'earth',true);}
 /* the courts' and the lawns' furniture, and the ground under it: a playground's sand inside its ring of worn earth, the
    pitch's bare earth, the drying yards' trodden patch */
 const place=(kind     ,x     ,y     ,w     ,d     ,extra      )=>{play.push(Object.assign({kind,x,y,w,d},extra||null));
  /* a playground: worn earth round its things, sand only under the swings and in the pit (the pit itself is a planter) */
  if(kind==='play'){R(x-w/2,y-d/2,x+w/2,y+d/2,TC.earth,'earth');R(x+w/4-2.6,y-d/4-1.8,x+w/4+2.6,y-d/4+1.8,TC.sand,'sand');}
  else if(kind==='pitch'){R(x-w/2-1,y-d/2-1,x+w/2+1,y+d/2+1,TC.pitch,'earth');}
  else if(kind==='drying'||kind==='bars')R(x-w/2,y-d/2,x+w/2,y+d/2,TC.earth,'earth');};
 place('play',280,1044.5,22,16);place('drying',395,1044.5,20,12);place('carpets',446,1044.5,4,2);place('play',555,1044.5,20,14);
 place('play',292,1117,20,14);place('pitch',470,1117,36,22);place('basket',414,1124,2,2);place('drying',600,1116,18,12);
 place('bars',430,1196,10,6);place('play',462,1272.5,20,14);place('drying',612,1272.5,18,12);place('carpets',560,1272.5,4,2);
 /* the bus stop on the road's pavement, either side */
 const stops=[{x:560,y:1142.6,a:Math.PI/2},{x:575,y:1157.4,a:-Math.PI/2}];
 return{paint:P,drives,parking,play,lamps,doors,lanes,stops,box:TOWN_BOX,colours:TC};
}
const TOWN=townPlan(PLACE);
S.riverTown=TOWN;
/* The private houses' lots, from the houses as they were built (their sizes follow the battle's seed): a yard before
   each house as far as its lane, the plot behind it, the fence round both with a gate before its door. A house jammed
   against another building has no lot. Pure: the same houses give the same lots. */
function townLots(sim     ){
 const hs=(sim.buildings||[]).filter((b     )=>b.kind==='house'&&b.x>TOWN_BOX.x0&&b.x<TOWN_BOX.x1&&b.y>TOWN_BOX.y0&&b.y<TOWN_BOX.y1)
  .map((b     )=>({b,x0:b.x-b.w/2,x1:b.x+b.w/2,y0:b.y-b.d/2,y1:b.y+b.d/2})).sort((p     ,q     )=>p.y0-q.y0||p.x0-q.x0);
 const others=(sim.buildings||[]).filter((b     )=>b.kind!=='house').map((b     )=>({x0:b.x-b.w/2,x1:b.x+b.w/2,y0:b.y-b.d/2,y1:b.y+b.d/2}));
 const hit=(r     ,list     )=>list.some((o     )=>r.x0<o.x1&&r.x1>o.x0&&r.y0<o.y1&&r.y1>o.y0);
 const out=[];
 for(const h of hs){
  /* which lane it is on: the first row's houses face south onto the lane at 1220 and keep their plots toward the road;
     the others face north onto theirs and keep their plots behind them to the south */
  const north=h.y0<1215,front=north?1216.5:h.y0<1275?1223.5:1285.5,back=north?1158:h.y0<1275?1278:1345;
  const same=hs.filter((q     )=>q!==h&&Math.abs(q.y0-h.y0)<12);
  let x0=h.x0-8,x1=Math.min(h.x1+8,831);
  for(const q of same){if(q.x1<=h.x0)x0=Math.max(x0,(q.x1+h.x0)/2);if(q.x0>=h.x1)x1=Math.min(x1,(h.x1+q.x0)/2);}
  const lot={x0,x1,y0:Math.min(front,back),y1:Math.max(front,back)};
  const yard=north?{x0,x1,y0:h.y1,y1:front}:{x0,x1,y0:front,y1:h.y0};
  if(hit(yard,others)||hit(lot,others))continue;
  const plot=north?{x0:x0+1.5,x1:x1-1.5,y0:back+1.5,y1:h.y0-4}:{x0:x0+1.5,x1:x1-1.5,y0:h.y1+4,y1:back-1.5};
  const door=(h.b.doors||[]).filter((d     )=>d.exterior&&d.axis==='h').sort((p     ,q     )=>Math.abs(p.y-front)-Math.abs(q.y-front))[0];
  const gx=door?Math.max(x0+2,Math.min(x1-2,door.x)):(h.x0+h.x1)/2;
  out.push({id:h.b.id,north,lot,yard,plot,gate:{x:gx,y:front,w:2.6},door:door?{x:door.x,y:door.y}:{x:gx,y:north?h.y1:h.y0},house:{x0:h.x0,x1:h.x1,y0:h.y0,y1:h.y1}});
 }
 return out;
}
S.riverTownLots=townLots;

/* ---- buildings: a shell with its doors and windows ---------------------------------------------------------------------- */

/* A one-room shell from (x0,y0) to (x1,y1): `spec` its walls, `doors` [{side:'n'|'s'|'w'|'e', at, w}] and `windows` the same
   with sill and head. Returns the building, recorded the way cqc.js reads one. (Pristan 7.10) `look`, when given, is what
   the building looks like (b.look: box-geom.js BG.lookOf), for the drawing alone. */
function shell(sim     ,x0     ,y0     ,x1     ,y1     ,spec     ,opts     ){
 opts=opts||{};
 const b     ={id:sim.buildings.length,x:(x0+x1)/2,y:(y0+y1)/2,w:x1-x0,d:y1-y0,kind:opts.kind||'building',label:opts.label||'a building',
  ceiling:Math.min(spec.h,opts.ceiling||3),material:spec.material==='concrete'?'concrete':'brick'};
 if(opts.look)b.look=opts.look;
 sim.buildings.push(b);
 const q={id:0,x0,y0,x1,y1,kind:'room',use:opts.use||opts.kind||'room',label:opts.label||'inside',roof:opts.roof!==false,cx:b.x,cy:b.y,area:Math.max(1,(x1-x0-1)*(y1-y0-1))};
 const doors=[],windows=[],gaps     ={n:[],s:[],w:[],e:[]};
 for(const d of opts.doors||[]){
  const axis=d.side==='n'||d.side==='s'?'h':'v',x=axis==='h'?d.at:d.side==='w'?x0:x1,y=axis==='v'?d.at:d.side==='n'?y0:y1;
  doors.push({axis,x,y,w:d.w,rooms:[0,-1],exterior:true,label:d.label||'a door'});gaps[d.side].push([d.at,d.w,null,d.head||true]);
 }
 for(const wdw of opts.windows||[]){
  const axis=wdw.side==='n'||wdw.side==='s'?'h':'v',x=axis==='h'?wdw.at:wdw.side==='w'?x0:x1,y=axis==='v'?wdw.at:wdw.side==='n'?y0:y1;
  windows.push({axis,x,y,w:wdw.w,room:0,sill:wdw.sill,head:wdw.head,c:axis==='h'?y:x,at:wdw.at});gaps[wdw.side].push([wdw.at,wdw.w,{sill:wdw.sill,head:wdw.head}]);
 }
 const run=(xa     ,ya     ,xb     ,yb     ,list     )=>{
  const horizontal=ya===yb,from=horizontal?Math.min(xa,xb):Math.min(ya,yb),to=horizontal?Math.max(xa,xb):Math.max(ya,yb);
  let c=from;
  const piece=(a     ,e     ,z     ,h     )=>{if(e-a<.1||h<=.02)return;const o=horizontal?sim.object((a+e)/2,ya,e-a,spec.t,h,spec.material,spec.hp,z):sim.object(xa,(a+e)/2,spec.t,e-a,h,spec.material,spec.hp,z);o.building=b.id;};
  for(const g of list.slice().sort((a     ,e     )=>a[0]-e[0])){const a=g[0]-g[1]/2,e=g[0]+g[1]/2;piece(c,a,0,spec.h);
   if(g[2]){piece(a,e,0,g[2].sill);piece(a,e,g[2].head,spec.h-g[2].head);}else{const top=g[3]===true?2.1:g[3];piece(a,e,top,spec.h-top);}c=Math.max(c,e);}
  piece(c,to,0,spec.h);
 };
 run(x0,y0,x1,y0,gaps.n);run(x0,y1,x1,y1,gaps.s);run(x0,y0,x0,y1,gaps.w);run(x1,y0,x1,y1,gaps.e);
 b.rooms=[q];b.doors=doors;b.windows=windows;
 return b;
}
S.riverShell=shell;

/* ---- the field's dressing (Pristan 7.10) --------------------------------------------------------------------------------
   The drawing-only things of the field, as records in sim.dressing for dress-fx.js to draw (the battle never reads the
   list, and it is never sent to the sight workers). Below 2.4 m everything is thin (a post, a strand, a stem) or lies on
   the ground: what would stand solid at a man's height would be a collider's, and the field keeps the colliders it was
   built with (so the kiosk the design asked for by the terminal is not here: it would be a new thing in the battle).
   Variety by a hash of the battle's seed and the place, never by the battle's stream. Figures EST unless sourced. */
const TAU=Math.PI*2,SQ=64;   // SQ: the static world's squares (gl-world.js S.worldTiles); a long run is cut at their edges
function dressField(sim     ,A     ,seed     ){
 const D=Array.isArray(sim.dressing)?sim.dressing:(sim.dressing=[]),add=(r     )=>{D.push(r);return r;},h=(i     ,j     )=>hash2((seed^0x6d72)+i*7919,j);
 /* a run along x or y from a to b, in the pieces it falls into between the squares' edges */
 const pieces=(a     ,b     )=>{const out=[];let c=a;while(c<b-1e-6){const e=Math.min(b,(Math.floor(c/SQ+1e-9)+1)*SQ);out.push([c,e]);c=e;}return out;};
 /* a painted line on the ground (dress-fx 'marking': a strip 2 cm over it), cut at the squares */
 const paint=(x0     ,y0     ,x1     ,y1     ,wd     ,c     )=>{if(y0===y1){for(const [a,b] of pieces(Math.min(x0,x1),Math.max(x0,x1)))add({k:'marking',x:a,y:y0,x2:b,y2:y0,wd,c});}
  else for(const [a,b] of pieces(Math.min(y0,y1),Math.max(y0,y1)))add({k:'marking',x:x0,y:a,x2:x0,y2:b,wd,c});};
 const post=(x     ,y     ,z0     ,z1     ,r     ,c     )=>add({k:'pipe',x,y,pts:[[x,y,z0],[x,y,z1]],r,c});

 /* THE PERIMETER FENCE. Concrete posts every 3 m standing 2.4 m, and four strands of barbed wire on them: the strand fence
    of a provincial airfield (EST). The battle has never had a fence here (river-fx.js painted its line on the ground,
    and men cross it where they will), so it is drawn as what lets them: wire a man gets through, broken where a week's
    bombs fell on it (a break every 300 m or so, 8 to 22 m wide), and open across the terminal's forecourt to the road. */
 {const X0=200,X1=1800,Y0=360,Y1=800,P=3,strands=[.45,1.05,1.65,2.25],pc='#a19e95',wc='#3c3a37';
  const sides=[['n',X0,X1,Y0],['s',X0,X1,Y1],['w',Y0,Y1,X0],['e',Y0,Y1,X1]];
  for(const [si,[side,a,b,c]] of (sides.entries()       )){
   const gaps=side==='s'?[[A.terminal.x0-15,A.terminal.x1+15]]:[],n=Math.max(1,Math.round((b-a)/300));
   for(let i=0;i<n;i++){const m=a+(b-a)*(i+.2+.6*h(si,i))/n,w=8+14*h(si,40+i);gaps.push([m-w/2,m+w/2]);}
   gaps.sort((p,q)=>p[0]-q[0]);
   const open=[];let t=a;for(const [g0,g1] of gaps){if(g0>t)open.push([t,g0]);t=Math.max(t       ,g1);}if(t<b)open.push([t,b]);
   const at=(u     )=>side==='n'||side==='s'?[u,c]:[c,u];
   for(const [o0,o1] of open){
    if(o1-o0<P)continue;
    const us=[];for(let u=o0;u<=o1+1e-6;u+=P)us.push(u);
    for(const u of us){const [x,y]=at(u);post(x,y,-.1,2.4,.065,pc);}
    /* the strands, post to post: the spans that start in one square are one record, drawn by that square */
    for(let i=0;i+1<us.length;){
     const sq=Math.floor(us[i]/SQ),pts=[us[i]];
     while(i+1<us.length&&Math.floor(us[i]/SQ)===sq){pts.push(us[i+1]);i++;}
     for(const z of strands)add({k:'pipe',x:at(pts[0])[0],y:at(pts[0])[1],pts:pts.map(u=>[...at(u),z]),r:.006,c:wc});
    }
   }
  }}

 /* THE RUNWAY. Edge lights every 60 m down both sides a metre and a half off the edge (60 m is the most ICAO allows, as
    recalled), each a lamp on a frangible stem a third of a metre high, white; at each end a row of green over the
    threshold. The markings river-fx.js paints into the ground's picture at a metre a texel are drawn again here as crisp
    lines, where they are: the centre line's dashes, the edge lines, the threshold bars, the taxiway's yellow line and
    the stands' lead-in lines. */
 {const Rw=A.runway,Tw=A.taxiway,Ap=A.apron,y0=Rw.y-Rw.w/2,y1=Rw.y+Rw.w/2,W='#e2e1d8',Y='#c9a83a';
  const lamp=(x     ,y     ,c     )=>{post(x,y,-.05,.28,.03,'#5d6366');post(x,y,.28,.38,.07,c);};
  for(let x=Rw.x0;x<=Rw.x1+1e-6;x+=60)for(const y of [y0-1.5,y1+1.5])lamp(x,y,'#e8e4c8');
  for(const x of [Rw.x0-3,Rw.x1+3])for(let k=0;k<8;k++)lamp(x,y0+3+k*(Rw.w-6)/7,'#7fbf8a');
  for(let x=Rw.x0+60;x<Rw.x1-60;x+=50)paint(x,Rw.y,x+30,Rw.y,1.2,W);
  paint(Rw.x0,y0+1.05,Rw.x1,y0+1.05,.9,W);paint(Rw.x0,y1-1.05,Rw.x1,y1-1.05,.9,W);
  for(const e of [Rw.x0+6,Rw.x1-36])for(let k=0;k<8;k++){const yy=y0+3+k*(Rw.w-6)/8+1.2;paint(e,yy,e+30,yy,2.4,W);}
  paint(Tw.x0,Tw.y,Tw.x1,Tw.y,.8,Y);for(const x of Tw.links)paint(x,y1,x,Tw.y,.8,Y);
  paint(Ap.x0,Ap.y0+46.4,Ap.x1,Ap.y0+46.4,.8,Y);for(const [x] of A.parked)paint(x,Ap.y0+46,x,A.parkedY+20,.8,Y);

  /* A windsock by each threshold on its mast (orange and white in bands, EST), streaming the way a hash of the field
     says: the drawing has no wind of its own to read. Its bands are flat cloth (dress-fx 'net', hung on nothing). */
  for(const [i,[x,y]] of [[Rw.x0+80,y1+20],[Rw.x1-80,y1+20]].entries()){
   post(x,y,-.1,6.4,.07,'#d9d6cc');
   const a=h(70,i)*TAU,ux=Math.cos(a),uy=Math.sin(a),zc=5.95;
   for(let k=0;k<3;k++){const d=.12+k*.82,hg=.86-k*.17;add({k:'net',wall:true,x:x+ux*(d+.41),y:y+uy*(d+.41),z:zc-hg/2,a:a+Math.PI/2,w:.82,d:hg,c:k%2?'#e9e6dc':'#d9622b'});}
  }}

 /* THE APRON'S LIGHTS: four floodlights on a bar at the head of each of its 18 m masts (the masts are the battle's: their
    heads were never drawn), turned to the apron. */
 for(const [x,y] of A.poles){const a=y<(A.apron.y0+A.apron.y1)/2?Math.PI/2:-Math.PI/2,s=Math.sin(a);
  add({k:'pipe',x,y,pts:[[x-1.45,y+s*.45,17.1],[x+1.45,y+s*.45,17.1]],r:.05,c:'#4f5658'});
  for(const dx of [-1.15,-.42,.42,1.15])add({k:'searchlight',x:x+dx,y:y+s*.6,z:16.86,a,r:.24});}

 /* THE TERMINAL'S FORECOURT: a bus stop at the kerb of the road out, a poster or two by the doors on the road's side. */
 {const T=A.terminal;
  add({k:'busstop',x:T.x0+108,y:T.y1+13.6,a:Math.PI/2,w:3.2,d:1.4,c:'#7c8a8e'});
  for(const u of [44,57,166])add({k:'poster',x:T.x0+u,y:T.y1+.15,z:1.25,a:Math.PI/2});}

 /* THE CAR PARK'S BAYS: white lines 12 cm wide (EST), the bays 2.47 m (three to the 7.4 m the cars were parked by, each
    car in the middle one), 5 m deep, the lane in from the road left clear. */
 {const C=A.carPark,bw=7.4/3,c='#d6d6cf';
  for(let row=0;row<4;row++){
   const yc=C.y0+8+row*15+(row%2?3:-3),ya=yc-2.5,yb=yc+2.5,back=row===0?ya:row===3?yb:row===1?yb:ya;
   for(let x=C.x0+6-bw/2-bw*2;x<=C.x1-.5;x+=bw){if(x<C.x0+.5||Math.abs(x-1000)<6)continue;add({k:'marking',x,y:ya,x2:x,y2:yb,wd:.12,c});}
   for(const [a,b] of [[C.x0+1,994],[1006,C.x1-1]])paint(a,back,b,back,.12,c);
  }
  add({k:'sign',post:true,x:1005.5,y:C.y0-2.5,a:-Math.PI/2,w:.6,h:.6,z:2.45,c:'#2d4f86'});}

 /* THE CONTROL TOWER: its aerials on the cab's roof (hung on the cab, so they go with it). */
 {const T=A.tower.shaft,top=T.h+4;
  for(const [dx,dy,hh,a] of [[-4.5,-4.5,3.2,.4],[4.6,-4.2,2.4,2.1],[-4.2,4.6,4.5,1.2]])add({k:'aerial',x:T.x+dx,y:T.y+dy,z:top,h:hh,a});}

 /* THE FUEL FARM: a red plate on a post at its gate (EST: no smoking, fire risk). */
 add({k:'sign',post:true,x:A.fuel.gate+9,y:A.fuel.y1+3,a:Math.PI/2,w:.9,h:.6,z:2.45,c:'#a33a2c'});

 /* THE ROAD: two hoardings on posts on the far side of the perimeter road, their boards over a man's head. */
 for(const x of [760,1190])add({k:'billboard',x,y:828.5,a:-Math.PI/2,w:6,h:3,z:2.6});

 /* THE TOWN EDGE: a street's name plate on the end of each block of flats, washing on lines in their yards, a dish and
    an air conditioner on a wall here and there (over 2.4 m), and on the lock-ups' backs the town's spray paint. */
 const clearOf=(x0     ,y0     ,x1     ,y1     )=>!sim.buildings.some((b     )=>Math.abs((x0+x1)/2-b.x)<(x1-x0)/2+b.w/2+1&&Math.abs((y0+y1)/2-b.y)<(y1-y0)/2+b.d/2+1);
 for(const [i,[x0,y0]] of A.blocks.entries()){
  const x1=x0+A.blockW,y1=y0+A.blockD;
  add({k:'sign',x:x1+.175,y:y0+2.2,z:2.6,a:0,w:.8,h:.3});
  if(h(100,i)<.55){const lx=x0+10+30*h(101,i);if(clearOf(lx,y1+9,lx+7,y1+9))add({k:'laundry',x:lx,y:y1+9,x2:lx+7,y2:y1+9,z:1.9,posts:true});}
  if(h(102,i)<.5)add({k:'dish',x:x0+6+48*h(103,i),y:y0-.175,z:5.3+2.8*Math.floor(3*h(104,i)),a:-Math.PI/2});
  if(h(105,i)<.4)add({k:'ac',x:x0+4+52*h(106,i),y:y0-.175,z:3.4+2.8*Math.floor(3*h(107,i)),a:-Math.PI/2});
 }
 for(let k=0;k<8;k++)if(h(110,k)<.45)add({k:'graffiti',x:660+k*3.4,y:1097,z:.5,a:-Math.PI/2,w:2.4,h:1.2});
 /* (the look's second pass) the mall's portals, names, docks and car park (mall-plan.js S.mallDress), and the town's */
 const mb=S.mallDress&&sim.buildings.find((b     )=>b.mall);if(mb)for(const r of S.mallDress(sim,mb))add(r);
 dressTown(sim,add,h);
}

/* The town's furniture on its plan (townPlan, townLots): flat on the ground or thin below 2.4 m, every piece of it. The
   colours are the faded enamels a playground's iron is painted in, and its rust (EST). */
const PLAY=['#b0452f','#c9a032','#3f6f9a','#4f7a45','#8a4a6a'];
function dressTown(sim     ,add     ,h     ){
 const T=TOWN,Q=Math.PI/2;
 /* the drives' kerbs and their manholes, made by dress-fx.js as a road's are; a link is run a metre and a half into the
    road it meets, so the road's kerb is dropped across its mouth */
 const onRoad=(y     )=>Math.abs(y-1145.5)<.01?1147:Math.abs(y-1154.5)<.01?1153:y;
 for(const d of T.drives){const a=[d.pts[0][0],onRoad(d.pts[0][1])],b=[d.pts[1][0],onRoad(d.pts[1][1])];
  add({k:'drive',x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,points:[a,b],width:d.w,surface:'asphalt',kerb:true,marks:false,drains:false,manholes:true});}
 /* the parking pockets: a short drive of their own laid over the big one's edge (so neither kerb runs across the
    pocket's mouth), and its bays' white lines */
 for(const [i,p] of T.parking.entries()){
  add({k:'drive',x:(p.x0+p.x1)/2,y:p.y0+2.35,points:[[p.x0,p.y0+2.35],[p.x1,p.y0+2.35]],width:5.3,surface:'asphalt',kerb:true,marks:false,drains:false,manholes:false});
  for(let x=p.x0+.6;x<=p.x1-.5;x+=2.5)add({k:'marking',x,y:p.y0+.5,x2:x,y2:p.y1-.25,wd:.1,c:h(200,i)<.5?'#cfcec6':'#bdbcb3'});
 }
 for(const l of T.lamps)add({k:'lamp',v:0,x:l.x,y:l.y,a:l.a,h:7.5});
 for(const s of T.stops)add({k:'busstop',x:s.x,y:s.y,a:s.a,w:3.2,d:1.4,c:'#6c7d84'});
 /* each entrance: the plate with its flats' numbers beside the door, the ground floor's beds either side of the path,
    and here and there a ring of old tyres painted white round a bed (a yard's way with its rubbish) */
 for(const [i,d] of T.doors.entries()){
  add({k:'sign',x:d.x+1.2,y:d.y+.175,z:2,a:Q,w:.42,h:.28,c:'#2d4f86'});
  for(const s of [-1,1])if(h(210,i*2+(s>0?1:0))<.75)add({k:'flowers',x:d.x+s*4.4,y:d.y+5,a:0,w:4.2+h(211,i)*1.2,d:2.2});
  if(h(212,i)<.35)add({k:'tyres',x:d.x+7.6,y:d.y+5,a:0,r:.32,c:'#d8d6cc'});
 }
 for(const [i,p] of T.play.entries()){
  const {x,y,w,d}=p;
  if(p.kind==='play'){
   /* a sandpit with its timber edge (a hand high), the mushroom of shade over it, swings, a climbing arch, a see-saw */
   const sx=x-w/2+3.4,sy=y-d/2+3.4;
   add({k:'planter',x:sx,y:sy,a:0,w:3.4,d:3.4,h:.12,soil:'#c3b089',edge:'#7d6243'});
   add({k:'frame',x:sx,y:sy,a:0,c:'#6e5a44',segs:[[0,0,-.1,0,0,2.5,.12]],cone:{h0:2.45,h1:3.05,r:1.35,c:PLAY[i%5],c2:'#e4e0d2'}});
   add({k:'frame',x:x+w/4,y:y-d/4,a:0,c:PLAY[(i+1)%5],c2:'#3b3a37',segs:swings()});
   add({k:'frame',x:x-w/4,y:y+d/4,a:0,c:PLAY[(i+2)%5],segs:arch()});
   add({k:'frame',x:x+w/4,y:y+d/4,a:h(220,i)*Math.PI,c:PLAY[(i+3)%5],c2:'#3b3a37',segs:seesaw()});
  }else if(p.kind==='drying'){
   /* a drying yard: T-posts in pairs, four lines across each pair, and somebody's washing on one */
   for(const dy of [-d/2+2,d/2-2]){
    const xa=x-w/2+1,xb=x+w/2-1,yy=y+dy;
    for(const xx of [xa,xb])add({k:'frame',x:xx,y:yy,a:0,c:'#5f6a63',segs:[[0,0,-.1,0,0,2.05,.08],[0,-.85,1.95,0,.85,1.95,.06]]});
    add({k:'wire',x:xa,y:yy,z:1.92,x2:xb,y2:yy,z2:1.92,n:4,sp:.5,sag:.18,c:'#cfcbbd'});
    if(h(230,i*2+(dy>0?1:0))<.6)add({k:'laundry',x:xa+.4,y:yy+(h(231,i)<.5?-.25:.25),x2:xb-.4,y2:yy+(h(231,i)<.5?-.25:.25),z:1.9,posts:false});
   }
  }else if(p.kind==='carpets'){
   /* the frame carpets are hung over to be beaten (every yard had one) */
   add({k:'frame',x,y,a:0,c:'#4d5e52',segs:[[0,-1.5,-.1,0,-1.5,2.15,.09],[0,1.5,-.1,0,1.5,2.15,.09],[0,-1.5,2.1,0,1.5,2.1,.07],[0,-1.5,1.45,0,1.5,1.45,.05]]});
  }else if(p.kind==='pitch'){
   /* five-a-side goals at both ends of the bare-earth pitch, three metres by two, with their back stays */
   for(const s of [-1,1])add({k:'frame',x:x+s*(w/2),y,a:s>0?0:Math.PI,c:'#d8d5cb',segs:[[0,-1.5,-.1,0,-1.5,2,.09],[0,1.5,-.1,0,1.5,2,.09],[0,-1.5,2,0,1.5,2,.09],
    [0,-1.5,2,.9,-1.5,0,.05],[0,1.5,2,.9,1.5,0,.05],[.9,-1.5,.02,.9,1.5,.02,.05]]});
  }else if(p.kind==='basket'){
   /* a basketball post: the pole, its arm, the board and the ring over 2.4 m (the board's foot at 2.9 m, the ring at
      3.05 m: the game's own figures) */
   const ring=[];for(let k=0;k<8;k++){const a0=k/8*TAU,a1=(k+1)/8*TAU;ring.push([1.45+Math.cos(a0)*.23,Math.sin(a0)*.23,3.05,1.45+Math.cos(a1)*.23,Math.sin(a1)*.23,3.05,.02,1]);}
   add({k:'frame',x,y,a:-Q,c:'#5d6b74',c2:'#b5462c',segs:[[0,0,-.1,0,0,3.35,.13],[0,0,3.25,1.12,0,3.3,.08],...ring],boards:[[1.12,-.9,2.9,1.12,.9,3.95,'#e8e6de']]});
  }else if(p.kind==='bars'){
   /* the bars men and boys pull themselves up on: three heights, and a pair of parallel bars */
   add({k:'frame',x,y,a:0,c:'#56636b',segs:[[-3,0,-.1,-3,0,2.4,.08],[-1.7,0,-.1,-1.7,0,2.4,.08],[-.4,0,-.1,-.4,0,2.4,.08],[.9,0,-.1,.9,0,2.4,.08],
    [-3,0,1.6,-1.7,0,1.6,.035],[-1.7,0,2,-.4,0,2,.035],[-.4,0,2.35,.9,0,2.35,.035],
    [2,-.3,-.1,2,-.3,1.45,.07],[3.6,-.3,-.1,3.6,-.3,1.45,.07],[2,.3,-.1,2,.3,1.45,.07],[3.6,.3,-.1,3.6,.3,1.45,.07],[2,-.3,1.45,3.6,-.3,1.45,.05],[2,.3,1.45,3.6,.3,1.45,.05]]});
  }
 }
 /* a few heating chambers' lids in the lawns, where the mains run between the blocks (EST) */
 for(const [x,y] of [[340,1032],[466,1032],[600,1088],[330,1095],[512,1226],[620,1226],[540,1318]])add({k:'manhole',x,y,r:.5});
 /* the private houses: each lot's fence of posts, a rail and strands (the mesh is under the pixels and the battle lets
    everything through it), the gate before the door, a greenhouse's hoops bare for the winter in some plots, the
    washing line, the television mast, the bed under the front windows; and the gas main along the lane on its posts,
    up and over each gate on a bend (as a village's gas comes, above ground) */
 const lots=townLots(sim);
 for(const [i,L] of lots.entries()){
  const {lot,gate,house,north}=L,fy=gate.y,g0=gate.x-gate.w/2,g1=gate.x+gate.w/2,back=north?lot.y0:lot.y1;
  /* the fence: a side the next lot shares is that lot's (one fence on a line, not two) */
  const shared=lots.some(q=>q!==L&&q.north===north&&Math.abs(q.lot.x0-lot.x1)<.01&&Math.abs(q.gate.y-fy)<.01);
  const runs=shared?[[[g1,fy],[lot.x1,fy]],[[lot.x1,back],[lot.x0,back],[lot.x0,fy],[g0,fy]]]:[[[g1,fy],[lot.x1,fy],[lot.x1,back],[lot.x0,back],[lot.x0,fy],[g0,fy]]];
  for(const run of runs)add({k:'wire',style:'chain',h:1.45,pts:run.map(p=>[p[0],p[1],0]),x:(run[0][0]+run[run.length-1][0])/2,y:(run[0][1]+run[run.length-1][1])/2,c:h(240,i)<.5?'#6d7579':'#5d6a5e'});
  /* the gate: its two posts, one leaf shut and the other left open into the yard */
  const open=(north?-1:1)*(.5+h(241,i)*.9);
  add({k:'frame',x:gate.x,y:fy,a:0,c:'#5b4a3a',segs:[[-gate.w/2,0,-.1,-gate.w/2,0,1.75,.1],[gate.w/2,0,-.1,gate.w/2,0,1.75,.1],...leaf(-gate.w/2+.05,-.03,open),...leaf(gate.w/2-.05,.03,0)]});
  const pl=L.plot;
  if(pl.x1-pl.x0>7&&pl.y1-pl.y0>8&&h(242,i)<.7)add({k:'frame',x:(pl.x0+pl.x1)/2,y:north?pl.y0+3:pl.y1-3,a:0,c:'#7a7f80',segs:hoops(5.5,3,2.05)});
  const lx=house.x1+2.2<lot.x1-1?house.x1+2.2:house.x0-2.2,ly0=north?house.y1+2:house.y0-2,ly1=north?fy-3:fy+3;
  if(Math.abs(ly1-ly0)>4)add({k:'laundry',x:lx,y:ly0,x2:lx,y2:ly1,z:1.85,posts:true,n:h(243,i)<.5?2:7});
  add({k:'aerial',post:true,x:house.x0+.6,y:north?house.y0-.6:house.y1+.6,z:0,h:7.5+h(244,i)*2,a:h(245,i)*TAU});
  add({k:'flowers',x:(house.x0+house.x1)/2+(gate.x<(house.x0+house.x1)/2?3:-3),y:north?house.y1+1.4:house.y0-1.4,a:0,w:4,d:1.4});
  /* the main runs along one side of each lane, the side the lots face it from the south (the first row's houses are fed
     across the lane) */
  if(!north){const py=fy-.7,P=[[lot.x0,py,2.2],[g0-1.2,py,2.2],[g0-1.2,py,3.7],[g1+1.2,py,3.7],[g1+1.2,py,2.2],[lot.x1,py,2.2]];
   add({k:'pipe',x:(lot.x0+lot.x1)/2,y:py,pts:P,r:.028,c:'#c9a23a'});
   for(let x=lot.x0+1;x<lot.x1;x+=6.5)if(x<g0-1.6||x>g1+1.6)add({k:'pipe',x,y:py,pts:[[x,py,-.1],[x,py,2.18]],r:.035,c:'#5f6460'});}
 }
 function leaf(a     ,b     ,swing     ){
  /* a gate's leaf of pipe, hinged at u = a and shut at u = b, swung `swing` radians toward +v (into the yard) */
  const L=b-a,c=Math.cos(swing),s=Math.sin(swing),P=(t     ,z     )=>[a+L*t*c,Math.abs(L)*t*s,z];
  const p0=P(0,.15),p1=P(1,.15),p2=P(1,1.55),p3=P(0,1.55);
  return[[...p0,...p1,.04],[...p1,...p2,.04],[...p2,...p3,.04],[...p3,...p0,.04],[...p0,...p2,.03]];
 }
}
/* the members of a playground's swings, a climbing arch, a see-saw and a greenhouse, in their own frame (u, v, h, u, v, h,
   width, colour 0 or 1): iron pipe, 25 cm and less */
function swings(){
 /* an A-frame at each end, the beam along u, two seats each on its pair of chains along the beam */
 const s=[];for(const u of [-1.7,1.7])for(const v of [-.95,.95])s.push([u,v,-.1,u,0,2.35,.08]);
 s.push([-1.75,0,2.33,1.75,0,2.33,.09]);
 for(const u of [-.8,.8]){for(const d of [-.22,.22])s.push([u+d,0,2.3,u+d,0,.48,.015,1]);s.push([u-.25,0,.46,u+.25,0,.46,.16,1]);}
 return s;
}
function arch(){
 const s=[];for(const u of [-1.6,1.6]){for(const v of [-.42,.42])s.push([u,v,-.1,u,v,2.15,.05]);for(let z=.3;z<2.1;z+=.35)s.push([u,-.42,z,u,.42,z,.03]);}
 for(const v of [-.42,.42])s.push([-1.6,v,2.15,1.6,v,2.15,.05]);for(let u=-1.2;u<=1.21;u+=.4)s.push([u,-.42,2.15,u,.42,2.15,.03]);
 return s;
}
function seesaw(){return[[0,-.18,-.1,0,-.18,.45,.08],[0,.18,-.1,0,.18,.45,.08],[-1.7,0,.18,1.7,0,.72,.17],[-1.45,0,.27,-1.45,0,.58,.03,1],[1.45,0,.68,1.45,0,.98,.03,1]];}
function hoops(len     ,wd     ,ht     ){
 const s=[],n=Math.round(len),arc=(u     )=>{const k=8;for(let j=0;j<k;j++){const a0=j/k*Math.PI,a1=(j+1)/k*Math.PI;s.push([u,-Math.cos(a0)*wd/2,Math.sin(a0)*ht,u,-Math.cos(a1)*wd/2,Math.sin(a1)*ht,.03]);}};
 for(let i=0;i<=n;i++)arc(-len/2+i*len/n);
 for(const v of [-wd/2,wd/2])s.push([-len/2,v,.03,len/2,v,.03,.05]);s.push([-len/2,0,ht,len/2,0,ht,.03]);
 return s;
}

/* ---- the layout --------------------------------------------------------------------------------------------------------- */

let mallKey='',mallNow     =null;
function mallPlanFor(seed     ){const k=String(seed);if(k!==mallKey){mallKey=k;mallNow=S.mallPlan(seed);}return mallNow;}
const seedOf=()=>{const st=S.settings&&(S.settings.river||S.settings.lift)||{};return(st.seed!=null?st.seed:S.settings&&S.settings.seed)||(S.settings&&S.settings.operationSeed)||7;};

if(S.compactLayouts)S.compactLayouts.river={key:'river',label:'Over the river',hidden:true,squads:2,men:8,vehicles:0,w:PLACE.W,h:PLACE.H,
 squadsFor:()=>1,
 note:'An airfield on the Vir, the mall across the road, the edge of the town.',
 build(sim     ){
  const seed=seedOf();
  const built=sim.buildRiverPlace(seed);
  return{sectors:[{name:'THE MALL',x:built.mall.x,y:built.mall.y},{name:'THE APRON',x:(PLACE.apron.x0+PLACE.apron.x1)/2,y:(PLACE.apron.y0+PLACE.apron.y1)/2}],
   bases:[PLACE.W-60,60]};
 }};

P.buildRiverPlace=function(seed     ){
 const sim=this,r=stream((seed>>>0)^0x1f1e7d),A     =PLACE;
 const out     ={aircraft:[],posts:[],poles:[],tanks:[]};
 this.roads=this.roads||[];this.zones=this.zones||[];
 /* The river. */
 if(this.addRiver)out.river=this.addRiver({points:A.river.points,width:A.river.width,depth:A.river.depth,name:A.river.name});
 /* Roads (each one straight run: the ground painter draws a road's first run). (Pristan 7.10, drawing only: the battle
    reads a road's points and width) asphalt all; the perimeter road a country road, with no kerb nor drains; the town's
    with kerbs, and pavements along the two the town walks by (dress-fx.js, ground-kind.js). */
 for(const [i,rd] of A.roads.entries())this.roads.push({points:rd.points.map((p     )=>[p[0],p[1]]),width:rd.width,river:true,surface:'asphalt',
  kerb:i>0,pave:i===1||i===2?2:0,manholes:i>0,marks:i===0||i===2});

 /* ---- the airfield ---- */
 /* The parked aircraft: a fuselage a man cannot walk through, a wing he walks under if it is high, a fin; each recorded
    with its fuel, which is what burns when one is hit by something that sets it alight (mode-river.js). */
 for(const [x,kind] of A.parked){
  const K=AIRCRAFT[kind],y=A.parkedY+(K.len-24)/2,ac     ={id:out.aircraft.length,kind,label:K.label,x,y,len:K.len,span:K.span,fuel:K.fuel,parts:[],burning:false};
  const fus=this.object(x,y,K.fw,K.len*.94,K.low?K.fw+1.1:K.fw+1.4,'steel',220,0);fus.fixture='aircraft';fus.aircraft=ac.id;ac.parts.push(fus.id);
  const wingY=y-K.len*.08,wing=this.object(x,wingY,K.span,K.wingD,K.wingT,'steel',260,K.wingZ);wing.fixture='aircraft';wing.aircraft=ac.id;wing.wing=true;ac.parts.push(wing.id);
  const tail=this.object(x,y+K.len*.4,.35,K.len*.14,K.fin-(K.low?1.2:2.2),'steel',120,K.low?1.2:2.2);tail.fixture='aircraft';tail.aircraft=ac.id;ac.parts.push(tail.id);
  const stab=this.object(x,y+K.len*.43,K.span*.36,1.6,.3,'steel',90,K.low?K.fin-.6:3.4);stab.fixture='aircraft';stab.aircraft=ac.id;ac.parts.push(stab.id);
  /* the engines under (or on) the wing */
  for(let e=0;e<K.engines;e++){const side=e%2?1:-1,k=K.engines>2?(e<2?.24:.42):.3,ex=x+side*K.span*k;
   const eng=this.object(ex,wingY-.6,1.5,4.2,1.6,'steel',150,Math.max(.4,K.wingZ-1.5));eng.fixture='aircraft';eng.aircraft=ac.id;ac.parts.push(eng.id);}
  ac.wingZ=K.wingZ;ac.fw=K.fw;
  /* (Pristan 7.10) what each part is drawn as (box-geom.js: a lofted fuselage, a tapered wing, the fin, the tailplane,
     a nacelle), and the paint: the airliner in a civil airline's white over grey with its cheat line, the transports in
     the air force's grey-green, the freighter in plain grey (EST). Drawing only; every one is parked nose north, as the
     drawing has it unless told otherwise. */
  const parts=['fuselage','wing','fin','stab'];
  for(const [i,id] of ac.parts.entries()){const o=this.objects[id];o.part=parts[i]||'engine';
   if(kind==='tu134')o.livery='civil';else if(kind==='an12')o.tint='#9a9f9b';}
  out.aircraft.push(ac);
 }
 /* Hangars: sheet steel on a steel frame, the doors open on the taxiway side. */
 for(const [hk,[x0,x1]] of A.hangars.entries()){
  const open=8+Math.round(r()*30);
  const b=shell(this,x0,A.hangarY[0],x1,A.hangarY[1],{material:'steel',t:.12,h:12,hp:160},{kind:'hangar',label:'a hangar',ceiling:10,
   doors:[{side:'n',at:(x0+x1)/2,w:open,head:9},{side:'s',at:x0+10,w:1.5}],look:LOOK.hangar(hk,x1-x0,open)});
  /* what is left in it: a tug, crates, a stand */
  this.object(x0+20,A.hangarY[0]+40,3,6,2,'steel',200).building=b.id;
  this.object(x1-18,A.hangarY[0]+52,2.4,2.4,1.6,'wood',60).building=b.id;
  this.object(x1-14,A.hangarY[0]+52,2.4,2.4,1.6,'wood',60).building=b.id;
 }
 /* The control tower: its block, and the shaft that carries the cab. */
 {const T=A.tower;
  shell(this,T.x-T.w/2,T.y-T.d/2,T.x+T.w/2,T.y+T.d/2,{material:'concrete',t:.3,h:7,hp:600},{kind:'tower',label:'the control tower',
   doors:[{side:'s',at:T.x-6,w:1.2},{side:'n',at:T.x+8,w:1.2}],
   windows:[{side:'n',at:T.x-12,w:2,sill:1,head:2.2},{side:'n',at:T.x,w:2,sill:1,head:2.2},{side:'e',at:T.y,w:2,sill:1,head:2.2},{side:'w',at:T.y,w:2,sill:1,head:2.2},{side:'s',at:T.x+10,w:2,sill:1,head:2.2}],
   look:LOOK.tower()});
  const sh=this.object(T.shaft.x,T.shaft.y,T.shaft.s,T.shaft.s,T.shaft.h,'concrete',1500);sh.fixture='tower';
  const cab=this.object(T.shaft.x,T.shaft.y,T.shaft.s+4,T.shaft.s+4,4,'steel',300,T.shaft.h);cab.fixture='tower';
  /* (Pristan 7.10, drawing only) the shaft is no building's wall, so it takes the film places' precast (gl-world.js
     material 7: o.look, o.tint, o.lookSeed) in the block's render, a window to each 3.2 m storey up the stair; the
     cab's frame is white over its glass (box-geom.js 'cab'). Which windows material 7 paints (punched, a ribbon or a
     loggia) its own hash of the seed decides. */
  sh.look='tower';sh.tint='#d8d3c5';sh.lookSeed=3;cab.tint='#e4e3dc';}
 /* The terminal: one long hall, offices at its east end, doors to the apron and to the road, windows down both sides. */
 {const T=A.terminal,mid=(T.x0+T.x1)/2;
  shell(this,T.x0,T.y0,T.x1,T.y1,{material:'concrete',t:.3,h:8,hp:600},{kind:'terminal',label:'the terminal',ceiling:4,
   doors:[{side:'n',at:T.x0+30,w:3},{side:'n',at:mid+20,w:3},{side:'s',at:T.x0+50,w:4},{side:'s',at:mid+40,w:3},{side:'e',at:(T.y0+T.y1)/2,w:1.5}],
   windows:[...[50,90,150,190,220].map(dx=>({side:'n',at:T.x0+dx,w:8,sill:.9,head:3})),...[20,90,150,200].map(dx=>({side:'s',at:T.x0+dx,w:8,sill:.9,head:3}))],
   look:LOOK.terminal()});
  /* the check-in desks and seats inside */
  for(let k=0;k<6;k++)this.object(T.x0+30+k*14,T.y0+30,6,1,1.1,'wood',80);
  for(let k=0;k<5;k++)this.object(T.x0+120+k*18,T.y0+14,8,.8,.8,'steel',60);}
 /* The fuel farm: four tanks of kerosene in an earth bund, the bowsers parked at its gate. */
 {const F=A.fuel;
  for(const [x,y] of F.tanks){const t=this.object(x,y,F.r*2,F.r*2,F.h,'steel',700);t.fixture='fuel tank';t.fuelKg=90000;out.tanks.push(t.id);}
  const bund={material:'earth',t:2.2,h:1.6,hp:2000};
  const berm=(x     ,y     ,w     ,d     )=>{const o=this.object(x,y,w,d,bund.h,'sand',bund.hp);o.fixture='bund';};
  berm((F.x0+F.x1)/2,F.y0,F.x1-F.x0,bund.t);berm(F.x0,(F.y0+F.y1)/2,bund.t,F.y1-F.y0);berm(F.x1,(F.y0+F.y1)/2,bund.t,F.y1-F.y0);
  berm((F.x0+F.gate-5)/2,F.y1,F.gate-5-F.x0,bund.t);berm((F.gate+5+F.x1)/2,F.y1,F.x1-F.gate-5,bund.t);
  for(let k=0;k<2;k++){const b=this.object(F.gate-14+k*28,F.y1+12,2.6,9,3.1,'steel',260);b.fixture='bowser';b.fuelKg=12000;}}
 /* Light poles round the apron: what a pilot has to keep his rotor clear of. */
 for(const [x,y] of A.poles){const o=this.object(x,y,.5,.5,18,'steel',300);o.fixture='pole';out.poles.push({x,y,h:18});}
 /* What stands about on an apron: stairs, containers, carts, a bowser by the transports. */
 {const Ap=A.apron;
  const clear=(x     ,y     )=>x>930&&x<1290&&y<700||out.aircraft.some((a     )=>Math.abs(x-a.x)<a.span/2+3&&Math.abs(y-a.y)<a.len/2+3);
  let n=0;
  for(let tries=0;tries<200&&n<26;tries++){
   const x=Ap.x0+20+r()*(Ap.x1-Ap.x0-40),y=Ap.y0+18+r()*(Ap.y1-Ap.y0-36);
   if(clear(x,y))continue;
   const k=r(),o=k<.35?this.object(x,y,1.6,3,1.65,'steel',140):k<.6?this.object(x,y,1.5,3.2,1.3,'steel',90):k<.8?this.object(x,y,1.8,4.5,2.9,'steel',160):this.object(x,y,2.5,8.5,3.1,'steel',260);
   o.fixture=k<.35?'container':k<.6?'cart':k<.8?'stairs':'bowser';if(o.fixture==='bowser')o.fuelKg=9000;n++;
  }}
 /* The guard's posts: a ring of sandbags, waist high to a man kneeling, open at the back. */
 for(const p of A.posts){
  const ring=[[0,-1.6,3.6,.7],[-1.6,0,.7,3.6],[1.6,0,.7,3.6]];
  if(p.key==='tower'||p.key==='fuel')ring[0][1]=1.6;           // these face south-east and east: the open side away from the field
  for(const [dx,dy,w,d] of ring){const o=this.object(p.x+dx,p.y+dy,w,d,1.1,'sand',600);o.fixture='sandbags';}
  out.posts.push({...p});
 }

 /* ---- the mall and its car park ---- */
 const pl=S.mallPlan(seed);
 const mall=this.buildMall(pl,A.mall.x,A.mall.y);
 out.mall=mall;
 {const C=A.carPark;
  for(let row=0;row<4;row++)for(let k=0;k<26;k++){
   if(r()>.34)continue;                                   // a car park in a town at war: most bays empty
   const x=C.x0+6+k*7.4,y=C.y0+8+row*15+(row%2?3:-3);
   if(Math.abs(x-1000)<8)continue;                        // the lane in from the road
   const o=this.object(x+(r()-.5)*.6,y,1.85,4.4,1.45,'steel',420);o.fixture='car';
  }}
 /* cars left on the roads and verges */
 for(let k=0;k<14;k++){const rd=A.roads[Math.floor(r()*3)],[a,c]=rd.points,t=.1+r()*.8,x=a[0]+(c[0]-a[0])*t,y=a[1]+(c[1]-a[1])*t;
  const along=Math.abs(c[0]-a[0])>Math.abs(c[1]-a[1]),off=(rd.width/2+1.4)*(r()<.5?-1:1);
  const o=along?this.object(x,y+off,4.4,1.85,1.45,'steel',420):this.object(x+off,y,1.85,4.4,1.45,'steel',420);o.fixture='car';}

 /* ---- the town edge ---- */
 /* Blocks of flats: a long shell, its entrances on the yard side, windows all along both sides. */
 for(const [x0,y0] of A.blocks){
  const x1=x0+A.blockW,y1=y0+A.blockD;
  shell(this,x0,y0,x1,y1,{material:'concrete',t:.35,h:A.blockH,hp:900},{kind:'flats',label:'a block of flats',ceiling:2.6,
   doors:[1,2,3].map(k=>({side:'s',at:x0+k*15,w:1.3})),
   windows:[...[7,22,37,52].map(dx=>({side:'n',at:x0+dx,w:1.6,sill:1,head:2.3})),...[7.5,22.5,37.5,52.5].map(dx=>({side:'s',at:x0+dx+3.5,w:1.5,sill:1,head:2.3}))],
   look:LOOK.flats()});
 }
 /* Houses, each drawn as the Stronghold draws one (house-plan.js), from this battle's seed. */
 if(S.strongholdPlan&&this.buildStrongholdHouse)for(const [i,[x,y]] of A.houses.entries()){
  const hp=S.strongholdPlan((seed+i*7919)>>>0,r()<.6?'cottage':'house');
  if(x+hp.W>A.mall.x-35&&y<A.mall.y+140)continue;
  const b=this.buildStrongholdHouse(hp,x,y);b.stronghold=false;b.label='a house';
  /* (Pristan 7.10, drawing only) house-plan.js gave it its look; on the field its glass went with the rest */
  if(b.look){b.look.glass='blown';b.look.wear=.5;b.look.lit=.08;}
 }
 /* Garages: a row of lock-ups. (Pristan 7.10, drawing only) their up-and-over doors to the south, onto the lane, each
    door painted by whoever has it (box-geom.js 'garage': o.face, o.tint2). */
 for(let k=0;k<8;k++){const o=this.object(660+k*3.4,1100,3.2,6,2.4,'brick',260);o.fixture='garage';
  o.face='s';o.tint2=['#6b7377','#4f6b55','#3d5a7a','#7a5a3a','#8a8f8a','#5c4a3f'][Math.floor(hash2(seed,1100+k)*6)];}
 /* The barracks: a wall round it, a gate, two blocks and the vehicle park. */
 {const B=A.barracks,wallSpec={material:'brick',t:.3,h:2.4,hp:400};
  const run=(xa     ,ya     ,xb     ,yb     ,gap      )=>{if(ya===yb){if(gap){this.object((xa+gap-4)/2,ya,gap-4-xa,wallSpec.t,wallSpec.h,wallSpec.material,wallSpec.hp);this.object((gap+4+xb)/2,ya,xb-gap-4,wallSpec.t,wallSpec.h,wallSpec.material,wallSpec.hp);}
   else this.object((xa+xb)/2,ya,xb-xa,wallSpec.t,wallSpec.h,wallSpec.material,wallSpec.hp);}else this.object(xa,(ya+yb)/2,wallSpec.t,yb-ya,wallSpec.h,wallSpec.material,wallSpec.hp);};
  run(B.x0,B.y0,B.x1,B.y0,B.gate);run(B.x0,B.y1,B.x1,B.y1);run(B.x0,B.y0,B.x0,B.y1);run(B.x1,B.y0,B.x1,B.y1);
  shell(this,B.x0+20,B.y0+30,B.x0+90,B.y0+44,{material:'brick',t:.3,h:7,hp:500},{kind:'barracks',label:'the barracks',doors:[{side:'s',at:B.x0+40,w:1.4},{side:'s',at:B.x0+70,w:1.4}],
   windows:[30,50,60,80].map(dx=>({side:'n',at:B.x0+dx,w:1.4,sill:1,head:2.2})),look:LOOK.barracks()});
  shell(this,B.x0+20,B.y0+70,B.x0+90,B.y0+84,{material:'brick',t:.3,h:7,hp:500},{kind:'barracks',label:'the barracks',doors:[{side:'n',at:B.x0+40,w:1.4},{side:'n',at:B.x0+70,w:1.4}],
   windows:[30,50,60,80].map(dx=>({side:'s',at:B.x0+dx,w:1.4,sill:1,head:2.2})),look:LOOK.barracks()});
  out.vehiclePark={x:B.x0+150,y:B.y0+40};}

 /* ---- woods: belts of pine to the north, blocks to the east and south-east, a strip on the west edge ---- */
 /* a grove keeps off the roads (a tree on the road stops the lorries), the airfield's pavements and the buildings */
 const segD=(x     ,y     ,[a,c]     )=>{const dx=c[0]-a[0],dy=c[1]-a[1],l=dx*dx+dy*dy||1,t=clamp(((x-a[0])*dx+(y-a[1])*dy)/l,0,1);return Math.hypot(a[0]+dx*t-x,a[1]+dy*t-y);};
 const grove=(x     ,y     )=>{
  const g={type:'grove',x:clamp(x+(r()-.5)*20,10,A.W-10),y:clamp(y+(r()-.5)*16,10,A.H-10),r:A.groves.r*(.8+r()*.45)};
  if(A.roads.some((rd     )=>segD(g.x,g.y,rd.points)<g.r+rd.width/2+4))return;
  if(g.x+g.r>A.runway.x0-30&&g.x-g.r<A.runway.x1+30&&g.y+g.r>A.runway.y-60&&g.y-g.r<A.apron.y1+20)return;
  if(this.buildings.some((b     )=>Math.abs(g.x-b.x)<b.w/2+g.r+6&&Math.abs(g.y-b.y)<b.d/2+g.r+6))return;
  this.zones.push(g);
 };
 for(let x=30;x<1990;x+=68){grove(x,60);grove(x+30,150);if(r()<.5)grove(x+15,240);}
 for(const x of [1830,1900,1965])for(let y=320;y<=640;y+=64)grove(x,y);
 for(const x of [1790,1860,1930,1990])for(let y=1020;y<=1420;y+=64)grove(x,y);
 for(let y=620;y<=1000;y+=60){grove(40,y);if(r()<.6)grove(100,y+30);}
 for(let k=0;k<10;k++)grove(200+r()*600,1180+r()*260);

 /* (Pristan 7.10) the field's drawing-only things, last, when everything they stand by is built */
 dressField(this,A,seed);
 this.riverPlace=out;
 return out;
};
})();
