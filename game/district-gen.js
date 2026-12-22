/* GENERATED from src/district-gen.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* District 2.3 — ground worth fighting over: blocks, buildings with rooms, and cover that is
   cover.

   The district used to be a grid of roads with a dozen and a half walled boxes scattered on it —
   four walls, two doors, a window, perhaps a partition — and some sandbags and boulders. Every one
   of those boxes was the same fight. Nothing on the map had a second room, so nothing on it could
   be cleared, held room by room or lost a room at a time, and between the boxes the ground was
   open enough that two companies spent a battle shooting at each other across fifty metres of it.

   A district is now made the way a place is made. The roads cut it into blocks and each block is
   something: a factory with its hall and its office strip, a block of flats along a corridor, a
   school, a church, a walled compound round a courtyard, a street of houses with gardens and
   garden walls, a builder's yard full of containers, a ruin, an orchard behind a hedge. Which, and
   how many of each, is the map style. The objectives sit in plazas overlooked by buildings — or,
   sometimes, inside them.

   BUILDINGS ARE PLANS, NOT BOXES. A building is cut into rooms — by a corridor where a building
   has one, by recursive division where it does not — and every pair of rooms that share enough
   wall is a candidate for a door. A spanning tree of those doors makes every room reachable, and a
   share more make loops, so that a room can be entered two ways and a defender can be got round.
   Doors are one grid cell wide, on the metre grid the route-finder uses, so a door is exactly where
   a man can pass and nowhere else. Exterior walls have windows at real heights. Rooms have
   furniture, placed so it never closes a door. Every building records its plan — rooms, doors,
   windows, which rooms are corridors, which space is an open courtyard — and cqc.js reads it.

   COVER THAT IS COVER. Garden walls chest high with gates in them, hedges that hide a man and do
   not stop a round, containers and wrecked cars in the yards, rubble in the ruins, craters. What
   stops a round and what only hides a man are different things, and the map now has both.

   The generator draws on its own random stream, from the operation seed. The combat sequence
   already drawn by the older layers is left where it was.

   Runs for the district modes (skirmish, economy, survival, command post). The authored small
   maps, the trench, the fortress, the house and the duel build their own ground and are left
   alone. `S.settings.district='classic'` restores the old boxes. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const baseSetup=P.setup;

function stream(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}

const GEN     ={
 margin:1.5,               // metres of pavement between a road and what is built on its block
 edge:4,                   // metres kept clear inside the map edge
 baseClear:13,             // metres either side of a start line kept free of buildings
 plaza:8,                  // radius of open ground kept at an objective
 slope:1.3,                // metres of fall across a footprint above which nothing is built there
 door:1.2,wideDoor:3.2,    // door widths, metres
 window:1.3,               // window width
 sill:.95,head:2.05,       // window sill and head heights
 /* (Glass) a window's pane: 6 mm of float glass across the opening, sill to head (t m); hp what the battle's strikes take
    off it before it falls (ballistics.ts: a rifle round some 0.7 of it, a pistol round 0.2) */
 glass:{on:true,t:.006,hp:1.5},
 exteriorT:.5,interiorT:.3,
 wallH:[3,3.3],interiorH:2.9,
 loop:.35,                 // share of extra doors beyond the ones that make every room reachable
 styles:{
  'FACTORY BELT':    {factory:.3,warehouse:.18,office:.1,yard:.2,houses:.06,ruins:.08,park:.03,courtyard:.05},
  'SHATTERED VILLAGE':{houses:.34,ruins:.24,park:.16,church:.07,school:.06,open:.08,courtyard:.05},
  'RAIL QUARTER':    {yard:.2,warehouse:.14,station:.08,houses:.18,apartment:.14,ruins:.12,open:.08,office:.06},
  'WALLED DISTRICT': {courtyard:.28,apartment:.2,houses:.22,office:.08,ruins:.1,church:.05,park:.07},
  /* The campaign's own ground (campaign-scale.js names it from the sector). */
  'OPEN FIELDS':     {open:.42,park:.16,houses:.2,ruins:.08,yard:.08,church:.03,courtyard:.03},
  'WOODLAND':        {park:.44,open:.2,houses:.16,yard:.08,ruins:.08,church:.04},
  'BURNT TOWN':      {ruins:.52,houses:.14,courtyard:.08,park:.08,open:.08,office:.05,church:.05},
  /* Living 1: a small American town's streets at night (FIRST NIGHT's window, until Stage 2 grows the town): houses
     on their lots, a few flats and shops, a church, a school, yards and open lots; nothing ruined yet. */
  'TOWN':            {houses:.44,apartment:.12,office:.08,church:.04,school:.05,park:.08,yard:.07,open:.08,courtyard:.04}
 }
};
S.districtModel=GEN;
/* For the country's ground (country.js): its farmhouses, barns and compounds are planned the same way. */
S.districtPlanBuilding=(spec     )=>planBuilding(spec);

/* ---- building plans ------------------------------------------------------------------------ */

/* A room is four wall lines on the integer grid: its free floor is the cells strictly inside. */
function room(x0     ,y0     ,x1     ,y1     ,kind      ){return{x0,y0,x1,y1,kind:kind||'room',roof:true};}
const W=(r     )=>r.x1-r.x0,H=(r     )=>r.y1-r.y0;

/* Recursive division. Both halves at least three metres between wall lines — two free cells. */
function divide(r     ,rnd     ,max     ,out     ,axisOnly      ){
 const w=W(r),h=H(r);
 const canX=w>=6&&axisOnly!=='y',canY=h>=6&&axisOnly!=='x';
 if((w<=max&&h<=max)||(!canX&&!canY)){out.push(r);return;}
 // A room that is nearly small enough sometimes stays whole: not every room is the same size.
 if(w<=max*1.35&&h<=max*1.35&&rnd()<.35){out.push(r);return;}
 const alongX=canX&&(!canY||w>=h);
 const len=alongX?w:h,s=(alongX?r.x0:r.y0)+3+Math.floor(rnd()*(len-5));
 const a=alongX?room(r.x0,r.y0,s,r.y1,r.kind):room(r.x0,r.y0,r.x1,s,r.kind);
 const b=alongX?room(s,r.y0,r.x1,r.y1,r.kind):room(r.x0,s,r.x1,r.y1,r.kind);
 divide(a,rnd,max,out,axisOnly);divide(b,rnd,max,out,axisOnly);
}

/* Two rooms share a wall if they meet on a line over three metres or more. */
function shared(a     ,b     ){
 if(a.x1===b.x0||a.x0===b.x1){
  const x=a.x1===b.x0?a.x1:a.x0,lo=Math.max(a.y0,b.y0),hi=Math.min(a.y1,b.y1);
  if(hi-lo>=3)return{axis:'v',c:x,lo,hi};
 }
 if(a.y1===b.y0||a.y0===b.y1){
  const y=a.y1===b.y0?a.y1:a.y0,lo=Math.max(a.x0,b.x0),hi=Math.min(a.x1,b.x1);
  if(hi-lo>=3)return{axis:'h',c:y,lo,hi};
 }
 return null;
}

/* The plan of one building. `spec`: {x0,y0,x1,y1,kind,material,rnd}. Rooms first, then doors,
   then windows; nothing is built until the plan is complete. */
function planBuilding(spec     )     {
 const {x0,y0,x1,y1,rnd}=spec;
 const outer=room(x0,y0,x1,y1);
 /* A plan that does not fit its footprint is not attempted: a courtyard needs a yard, a corridor
    needs rooms either side of it, a hall needs to be a hall. A footprint too small for its kind is
    divided as a house instead — never squeezed into rooms a man cannot stand in. */
 let kind=spec.kind;
 const short=Math.min(W(outer),H(outer)),long0=Math.max(W(outer),H(outer));
 if(kind==='courtyard'&&short<15)kind='house';
 if((kind==='apartment'||kind==='office')&&short<8)kind='house';
 if(kind==='school'&&short<9)kind='house';
 if((kind==='factory'||kind==='warehouse'||kind==='station')&&short<10)kind='house';
 if(kind==='church'&&(long0<13||short<7))kind='house';
 spec.kind=kind;
 const rooms       =[];let courtyard     =null;
 const long=W(outer)>=H(outer);
 if(kind==='apartment'||kind==='office'||kind==='school'){
  /* A corridor down the long axis, rooms off both sides of it. */
  const cw=kind==='school'?3:2;
  if(long){
   const cy=y0+Math.floor((H(outer)-cw)/2);
   rooms.push(room(x0,cy,x1,cy+cw,'corridor'));
   divide(room(x0,y0,x1,cy),rnd,kind==='school'?7:5,rooms,'x');
   divide(room(x0,cy+cw,x1,y1),rnd,kind==='school'?7:5,rooms,'x');
  }else{
   const cx=x0+Math.floor((W(outer)-cw)/2);
   rooms.push(room(cx,y0,cx+cw,y1,'corridor'));
   divide(room(x0,y0,cx,y1),rnd,kind==='school'?7:5,rooms,'y');
   divide(room(cx+cw,y0,x1,y1),rnd,kind==='school'?7:5,rooms,'y');
  }
  // A stairwell: one room in the middle becomes solid.
  if(kind==='apartment'&&rooms.length>6){
   const mid=rooms.filter(r=>r.kind==='room').sort((a,b)=>Math.hypot((a.x0+a.x1)/2-(x0+x1)/2,(a.y0+a.y1)/2-(y0+y1)/2)-Math.hypot((b.x0+b.x1)/2-(x0+x1)/2,(b.y0+b.y1)/2-(y0+y1)/2))[0];
   if(mid&&W(mid)<=5&&H(mid)<=6)mid.kind='stairs';
  }
 }else if(kind==='factory'||kind==='warehouse'||kind==='station'){
  /* One hall, and a strip of offices along one side. */
  const depth=4+Math.floor(rnd()*2);
  if(long){
   const oy=rnd()<.5?y0+depth:y1-depth;
   const hall=oy===y0+depth?room(x0,oy,x1,y1,'hall'):room(x0,y0,x1,oy,'hall');
   rooms.push(hall);
   const strip=oy===y0+depth?room(x0,y0,x1,oy):room(x0,oy,x1,y1);
   const cut=kind==='warehouse'?Math.round(W(strip)*.4):W(strip);
   divide(strip.x0===x0&&cut<W(strip)?room(strip.x0,strip.y0,strip.x0+cut,strip.y1):strip,rnd,5,rooms,'x');
   if(cut<W(strip))hall.x1===x1&&(rooms.push(room(strip.x0+cut,strip.y0,strip.x1,strip.y1,'hall')));
  }else{
   const ox=rnd()<.5?x0+depth:x1-depth;
   rooms.push(ox===x0+depth?room(ox,y0,x1,y1,'hall'):room(x0,y0,ox,y1,'hall'));
   divide(ox===x0+depth?room(x0,y0,ox,y1):room(ox,y0,x1,y1),rnd,5,rooms,'y');
  }
 }else if(kind==='courtyard'){
  /* Rooms round three or four sides of an open yard. */
  const d=4+Math.floor(rnd()*2);
  const cx0=x0+d,cy0=y0+d,cx1=x1-d,cy1=y1-d;
  courtyard=room(cx0,cy0,cx1,cy1,'court');courtyard.roof=false;
  rooms.push(courtyard);
  divide(room(x0,y0,x1,cy0),rnd,5,rooms,'x');
  divide(room(x0,cy1,x1,y1),rnd,5,rooms,'x');
  divide(room(x0,cy0,cx0,cy1),rnd,5,rooms,'y');
  divide(room(cx1,cy0,x1,cy1),rnd,5,rooms,'y');
 }else if(kind==='church'){
  /* A nave with a porch at one end and a vestry and chapel off the other. */
  if(long){
   const p=x0+4,v=x1-4;
   rooms.push(room(x0,y0,p,y1,'room'),room(p,y0,v,y1,'hall'));
   const mid=y0+Math.floor(H(outer)/2);
   rooms.push(room(v,y0,x1,mid),room(v,mid,x1,y1));
  }else{
   const p=y0+4,v=y1-4;
   rooms.push(room(x0,y0,x1,p,'room'),room(x0,p,x1,v,'hall'));
   const mid=x0+Math.floor(W(outer)/2);
   rooms.push(room(x0,v,mid,y1),room(mid,v,x1,y1));
  }
 }else{
  // A house.
  divide(outer,rnd,5+Math.floor(rnd()*2),rooms);
 }
 if(rooms.some(r=>W(r)<3||H(r)<3)){
  /* Whatever the plan, nothing narrower than three metres between walls survives it. */
  const keep       =[];divide(outer,rnd,6,keep);rooms.length=0;rooms.push(...keep);courtyard=null;spec.kind=kind='house';
 }
 const live=rooms.filter(r=>r.kind!=='stairs');
 live.forEach((r,i)=>r.id=i);
 /* Doors between rooms: every corridor and hall to everything on it; otherwise a spanning tree
    over the rooms that share a wall, then some more so there is more than one way round. */
 const pairs=[];
 for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++){
  const s=shared(live[i],live[j]);if(s)pairs.push({a:live[i],b:live[j],s});
 }
 const doors=[];
 const parent=live.map((_,i)=>i),find=(i     )     =>parent[i]===i?i:(parent[i]=find(parent[i]));
 const open=(p     )=>p.a.kind==='corridor'||p.b.kind==='corridor'||p.a.kind==='court'||p.b.kind==='court';
 const order=pairs.map(p=>({p,k:open(p)?-1:rnd()})).sort((a,b)=>a.k-b.k).map(o=>o.p);
 for(const p of order){
  const ra=find(p.a.id),rb=find(p.b.id);
  const courtDoor=(p.a.kind==='court'||p.b.kind==='court')&&rnd()<.55;
  if(ra!==rb||courtDoor||(p.a.kind==='corridor'||p.b.kind==='corridor')&&(p.a.kind!=='hall'&&p.b.kind!=='hall')||rnd()<GEN.loop){
   parent[ra]=rb;
   const d=p.s.lo+1+Math.floor(rnd()*(p.s.hi-p.s.lo-1));
   const wide=(p.a.kind==='hall'&&p.b.kind==='hall')&&p.s.hi-p.s.lo>=6;
   doors.push({axis:p.s.axis,c:p.s.c,at:clamp(d,p.s.lo+(wide?2:1),p.s.hi-(wide?2:1)),w:wide?GEN.wideDoor:GEN.door,rooms:[p.a.id,p.b.id]});
  }
 }
 // A room that was left unreachable (it shares walls only in short runs) is joined anyway.
 for(const r of live){
  if(live.some(o=>o!==r&&find(o.id)===find(r.id)))continue;
  const p=pairs.find(q=>q.a===r||q.b===r);if(!p)continue;
  parent[find(p.a.id)]=find(p.b.id);
  doors.push({axis:p.s.axis,c:p.s.c,at:p.s.lo+1+Math.floor((p.s.hi-p.s.lo-2)/2),w:GEN.door,rooms:[p.a.id,p.b.id]});
 }
 /* Exterior walls: which rooms are on the outside, and on which side. */
 const faces       =[];
 for(const r of live){
  if(r.kind==='court')continue;
  if(r.y0===y0)faces.push({r,axis:'h',c:y0,lo:r.x0,hi:r.x1,side:'n'});
  if(r.y1===y1)faces.push({r,axis:'h',c:y1,lo:r.x0,hi:r.x1,side:'s'});
  if(r.x0===x0)faces.push({r,axis:'v',c:x0,lo:r.y0,hi:r.y1,side:'w'});
  if(r.x1===x1)faces.push({r,axis:'v',c:x1,lo:r.y0,hi:r.y1,side:'e'});
 }
 r_exterior:{
  const want=kind==='house'?2:kind==='church'?2:W(outer)*H(outer)>300?4:3;
  const preferred=spec.front||null;
  /* Corridor ends and halls first — that is where a building's doors are — then whatever faces
     the street. A courtyard building's gate goes through a room into the yard. */
  const cands=faces.filter(f=>f.hi-f.lo>=3).map(f=>({f,k:(f.r.kind==='corridor'?-2:f.r.kind==='hall'?-1:0)+(preferred&&f.side===preferred?-1.5:0)+rnd()}))
   .sort((a,b)=>a.k-b.k);
  const used=new Set();
  for(const {f} of cands){
   if(doors.filter(d=>d.exterior).length>=want)break;
   if(used.has(f.side+':'+f.r.id))continue;
   // Not two exterior doors on the same face of the same small building.
   if(kind==='house'&&doors.some(d=>d.exterior&&d.side===f.side))continue;
   used.add(f.side+':'+f.r.id);
   const wide=f.r.kind==='hall'&&(kind==='factory'||kind==='warehouse'||kind==='station')&&f.hi-f.lo>=7;
   const m=wide?2:1;
   doors.push({axis:f.axis,c:f.c,at:f.lo+m+Math.floor(rnd()*(f.hi-f.lo-2*m)),w:wide?GEN.wideDoor:GEN.door,rooms:[f.r.id,-1],exterior:true,side:f.side});
  }
  if(courtyard){
   // The gate: a passage room with a door on the street and a door into the yard.
   const gate     =CinderDSort.sort(live.filter(r=>r.kind==='room'&&shared(r,courtyard)&&faces.some(f=>f.r===r)),()=>rnd()-.5)[0];
   if(gate){
    const f=faces.find(q=>q.r===gate&&q.hi-q.lo>=3);
    if(f&&!doors.some(d=>d.exterior&&d.rooms[0]===gate.id))doors.push({axis:f.axis,c:f.c,at:f.lo+1+Math.floor((f.hi-f.lo-2)/2),w:GEN.door,rooms:[gate.id,-1],exterior:true,side:f.side});
    const s     =shared(gate,courtyard);
    if(!doors.some(d=>!d.exterior&&d.rooms.includes(gate.id)&&d.rooms.includes(courtyard.id)))
     doors.push({axis:s.axis,c:s.c,at:s.lo+1+Math.floor((s.hi-s.lo-2)/2),w:GEN.door,rooms:[gate.id,courtyard.id]});
   }
  }
 }
 /* Windows: every three metres or so along each exterior face, never in a door and never at a
    corner. A hall has high, long ones; a house has one or two per room. */
 const windows       =[];
 for(const f of faces){
  const span=f.hi-f.lo;if(span<3)continue;
  const every=f.r.kind==='hall'?4:f.r.kind==='corridor'?6:3+Math.floor(rnd()*2);
  for(let at=f.lo+2;at<=f.hi-2;at+=every){
   if(doors.some(d=>d.axis===f.axis&&d.c===f.c&&Math.abs(d.at-at)<(d.w/2+GEN.window/2+.4)))continue;
   if(windows.some(w=>w.axis===f.axis&&w.c===f.c&&Math.abs(w.at-at)<2))continue;
   if(f.r.kind!=='hall'&&rnd()<.2)continue;
   windows.push({axis:f.axis,c:f.c,at,w:GEN.window,room:f.r.id});
  }
 }
 return{rooms:live,solid:rooms.filter(r=>r.kind==='stairs'),doors,windows,courtyard,outer};
}

/* ---- putting a plan on the ground ------------------------------------------------------------ */

/* Wall lines: every room edge, merged per line, with the openings cut out of them. */
function wallLines(plan     ){
 const lines=new Map();
 const add=(axis     ,c     ,lo     ,hi     ,ext     )=>{const k=axis+':'+c;let L=lines.get(k);if(!L)lines.set(k,L={axis,c,spans:[],ext:false});L.spans.push([lo,hi]);if(ext)L.ext=true;};
 const o=plan.outer;
 for(const r of plan.rooms.concat(plan.solid)){
  add('h',r.y0,r.x0,r.x1,r.y0===o.y0);add('h',r.y1,r.x0,r.x1,r.y1===o.y1);
  add('v',r.x0,r.y0,r.y1,r.x0===o.x0);add('v',r.x1,r.y0,r.y1,r.x1===o.x1);
 }
 for(const L of lines.values()){
  L.spans.sort((a     ,b     )=>a[0]-b[0]);
  const m=[];for(const s of L.spans){const l=m[m.length-1];if(l&&s[0]<=l[1])l[1]=Math.max(l[1],s[1]);else m.push([s[0],s[1]]);}
  L.spans=m;
 }
 return lines;
}
S.districtWallLines=wallLines;   // (The sand table 7.406) a planned house as its walls, to be changed one by one

P.raiseBuilding=function(spec     ,plan     ){
 const rnd=spec.rnd;
 const mat=spec.material||'brick';
 const b     ={id:this.buildings.length,x:(plan.outer.x0+plan.outer.x1)/2,y:(plan.outer.y0+plan.outer.y1)/2,
  w:W(plan.outer),d:H(plan.outer),material:mat,kind:spec.kind,complex:true,
  ceiling:spec.kind==='church'?8:(spec.kind==='factory'||spec.kind==='warehouse'||spec.kind==='station')?6:2.8,
  rooms:plan.rooms.map((r     )=>({id:r.id,x0:r.x0,y0:r.y0,x1:r.x1,y1:r.y1,kind:r.kind,roof:r.roof,
   cx:(r.x0+r.x1)/2,cy:(r.y0+r.y1)/2,area:(W(r)-1)*(H(r)-1)})),
  doors:plan.doors.map((d     )=>({axis:d.axis,x:d.axis==='v'?d.c:d.at,y:d.axis==='v'?d.at:d.c,w:d.w,rooms:d.rooms.slice(),exterior:!!d.exterior})),
  windows:plan.windows.map((w     )=>({axis:w.axis,x:w.axis==='v'?w.c:w.at,y:w.axis==='v'?w.at:w.c,room:w.room,glass:!!(GEN.glass&&GEN.glass.on),...(w.display?{w:w.w,sill:w.sill,head:w.head,display:true}:null)})),
  courtyards:plan.courtyard?[{x0:plan.courtyard.x0+.5,y0:plan.courtyard.y0+.5,x1:plan.courtyard.x1-.5,y1:plan.courtyard.y1-.5}]:null,
  roofless:!!spec.ruin,ruined:!!spec.ruin};
 /* (Glass and windows) the storeys over it, kept as the ground floor is: their rooms, doors and windows, so the light inside
    is worked out storey by storey (interior-light.ts). Only their rooms had been kept (town-raise.ts), and upstairs was
    lit as the open street. */
 if(spec.upper&&spec.upper.length)b.upper=spec.upper.map((fp     ,i     )=>({storey:i+1,
  rooms:fp.rooms.map((r     )=>({id:r.id,x0:r.x0,y0:r.y0,x1:r.x1,y1:r.y1,kind:r.kind,stair:!!r.stair,cx:(r.x0+r.x1)/2,cy:(r.y0+r.y1)/2})),
  doors:fp.doors.map((d     )=>({axis:d.axis,x:d.axis==='v'?d.c:d.at,y:d.axis==='v'?d.at:d.c,w:d.w,rooms:d.rooms.slice(),exterior:!!d.exterior})),
  windows:fp.windows.map((w     )=>({axis:w.axis,x:w.axis==='v'?w.c:w.at,y:w.axis==='v'?w.at:w.c,room:w.room,glass:!!(GEN.glass&&GEN.glass.on),...(w.display?{w:w.w,sill:w.sill,head:w.head,display:true}:null)}))}));
 /* A hall is a hall: a building that is mostly one room keeps the high ceiling; a house does not. */
 this.buildings.push(b);
 const H0=GEN.wallH[0]+rnd()*(GEN.wallH[1]-GEN.wallH[0]);
 const tall=b.ceiling>3?Math.min(b.ceiling+.4,7):H0;
 /* Stage 2 (town-raise.js): a building of more than one storey raises every one of them as a shell (generator §9.1):
    its walls, sills, lintels and windows at their real heights and a floor under each upper room, so that a two-storey
    house hides what is behind it and a round into an upper window goes into a room. Nobody stands up there until G3
    (`blocked` ignores solids whose base is 1.8 m or more). spec.upper is the upper floors' plans; without it a building
    is raised exactly as before. */
 const SH=spec.upper&&spec.upper.length?(spec.storeyH||3):0;
 b.top=(SH?SH*(spec.upper.length+1):tall)+.4;  // its roof, over the floor: what it hides from a camera in the air (drone-flight.js)
 const made       =[];
 const obj=(x     ,y     ,w     ,d     ,h     ,material     ,hp     ,z      )=>{const o=this.object(x,y,w,d,h,material,hp,z||0);o.building=b.id;made.push(o);return o;};
 /* spec.interior: what the partitions are (town-raise.js: drywall on studs, `frame`, in a house); absent, as before. */
 const floorWalls=(fp     ,z0     ,hExt     ,hInt     ,ground     )=>{
  for(const L of wallLines(fp).values()){
   const t=L.ext?GEN.exteriorT:GEN.interiorT;
   const h=L.ext?hExt:hInt;
   const material=L.ext?mat:ground?(spec.interior||(spec.kind==='house'&&rnd()<.3?'wood':mat==='concrete'?'concrete':'brick')):(spec.interior||(mat==='concrete'?'concrete':'brick'));
   const hp=material==='wood'?60:material==='frame'?(L.ext?90:50):material==='veneer'?220:material==='concrete'?(L.ext?420:260):(L.ext?300:170);
   const thin=!L.ext&&(material==='frame'||material==='veneer');
   /* (Clean edges) an outside wall knows its outside: away from the building, across its thickness (the outer rectangle's
      edge it stands on); what its faces are made of follows (strike-marks.ts faceMaterial: a stud wall's boards out and
      board in, a brick skin's brick out) */
   const out=L.ext?(L.axis==='h'?[0,L.c===fp.outer.y0?-1:1]:[L.c===fp.outer.x0?-1:1,0]):null;
   const openings=[];
   for(const d of fp.doors)if(d.axis===L.axis&&d.c===L.c)openings.push({lo:d.at-d.w/2,hi:d.at+d.w/2,door:d});
   for(const w of fp.windows)if(w.axis===L.axis&&w.c===L.c)openings.push({lo:w.at-w.w/2,hi:w.at+w.w/2,window:w});
   openings.sort((a,b)=>a.lo-b.lo);
   for(const [s0,s1] of L.spans){
    // Exterior runs are lengthened by half a thickness at each end so the corners close.
    let cur=s0-(L.ext?t/2:0);const end=s1+(L.ext?t/2:0);
    const piece=(a     ,za     ,zb     )=>{if(a[1]-a[0]<.12)return;const mid=(a[0]+a[1])/2,len=a[1]-a[0];
     const o=L.axis==='h'?obj(mid,L.c,len,t,zb-za,material,hp,z0+za):obj(L.c,mid,t,len,zb-za,material,hp,z0+za);if(thin)o.partition=true;else if(out)o.out=out;};
    /* (Glass) the window's pane: glass across the opening, sill to head, in the middle of the wall. Clear: a line of sight,
       the light and a man's belief of what stops a round go through it; a round meets it, and rounds, a burst's wave and a
       grenade thrown into it break it */
    const pane=(a     ,sl     ,hd     )=>{const G=GEN.glass;if(!G||!G.on||a[1]-a[0]<.12)return;const mid=(a[0]+a[1])/2,len=a[1]-a[0],ph=hd-sl;
     const o=L.axis==='h'?obj(mid,L.c,len,G.t,ph,'glass',G.hp,z0+sl):obj(L.c,mid,G.t,len,ph,'glass',G.hp,z0+sl);o.pane=true;o.clear=true;};
    for(const op of openings){
     if(op.hi<=s0||op.lo>=s1)continue;
     piece([cur,op.lo],0,h);
     /* (Town lights 7.332) a window that says its own sill and head has them (a shop's display window, town-kinds.ts) */
     if(op.window){const sl=op.window.sill!=null?op.window.sill:GEN.sill,hd=Math.min(h,op.window.head!=null?op.window.head:GEN.head);piece([op.lo,op.hi],0,sl);piece([op.lo,op.hi],hd,h);pane([op.lo,op.hi],sl,hd);}
     else piece([op.lo,op.hi],2.15,h);                 // the lintel over a door
     cur=op.hi;
    }
    piece([cur,end],0,h);
   }
  }
 };
 floorWalls(plan,0,SH||tall,Math.min(SH||tall,GEN.interiorH+(b.ceiling>3?.6:0)),true);
 if(SH){
  const slab=spec.interior==='frame'?'frame':'concrete';
  spec.upper.forEach((fp     ,i     )=>{
   const z0=SH*(i+1);
   floorWalls(fp,z0,SH,Math.min(SH,GEN.interiorH),false);
   /* The floor under each upper room (joists and boards in a frame house, a slab in the rest); the stair is the hole. */
   for(const r of fp.rooms){if(r.stair)continue;const o=obj((r.x0+r.x1)/2,(r.y0+r.y1)/2,W(r)-.1,H(r)-.1,.22,slab,slab==='frame'?70:400,z0-.22);o.slab=true;}
  });
 }
 /* Stairwells and lift cores: solid. */
 for(const r of plan.solid)obj((r.x0+r.x1)/2,(r.y0+r.y1)/2,W(r)-.3,H(r)-.3,SH?b.top-.4:tall,'concrete',500);
 if(spec.clad)for(const o of made)if(o.material==='steel'&&!o.furniture)o.clad=true;   // a metal-clad works: a sheet, not plate
 this.furnish(b,plan,rnd,obj);
 if(spec.ruin)this.ruinBuilding(b,made,rnd);
 b.objects=made.map(o=>o.id);
 return b;
};

/* Furniture: something to get behind in most rooms, and never in a doorway or the cell in front
   of one. Checked against the room's own floor so it cannot cut a room in two. */
const FURNITURE     ={
 house:[['table',1.6,.9,.78,'wood',60],['cabinet',1,.5,1.9,'wood',70],['bed',2,1,.5,'wood',50],['sofa',2,.9,.85,'wood',50],['stove',.8,.7,.9,'steel',160]],
 apartment:[['table',1.4,.8,.78,'wood',60],['cabinet',1,.5,1.9,'wood',70],['bed',2,1,.5,'wood',50],['sofa',2,.9,.85,'wood',50]],
 office:[['desk',1.6,.8,.76,'wood',60],['cabinet',1.2,.5,1.8,'steel',140],['desk',1.6,.8,.76,'wood',60],['counter',2.4,.7,1.05,'wood',80]],
 school:[['desk',1.2,.6,.76,'wood',50],['desk',1.2,.6,.76,'wood',50],['desk',1.2,.6,.76,'wood',50],['cabinet',1.2,.5,1.8,'wood',70]],
 hall:[['machine',2.2,1.4,1.6,'steel',320],['crates',1.4,1.4,1.3,'wood',90],['machine',1.6,1.2,2,'steel',320],['pallet',1.2,1.2,.9,'wood',60]],
 church:[['pew',3,.6,.9,'wood',60],['pew',3,.6,.9,'wood',60],['pew',3,.6,.9,'wood',60],['altar',2,1,1.1,'concrete',400]],
 court:[['cart',2,1.2,1.2,'wood',80],['well',1.6,1.6,.9,'concrete',400],['crates',1.4,1.4,1.3,'wood',90]]
};
P.furnish=function(b     ,plan     ,rnd     ,obj     ){
 const doorCells=[];
 for(const d of plan.doors){
  const x=d.axis==='v'?d.c:d.at,y=d.axis==='v'?d.at:d.c;
  for(let k=-2;k<=2;k++)doorCells.push(d.axis==='v'?{x:x+k,y}:{x,y:y+k});
  if(d.w>2)for(let k=-2;k<=2;k++)for(const q of [-1,1])doorCells.push(d.axis==='v'?{x:x+k,y:y+q}:{x:x+q,y:y+k});
 }
 for(const r of plan.rooms){
  if(r.kind==='corridor'||r.kind==='garage')continue;   // a garage (town-raise.js) holds the car, not a sofa
  const set=r.kind==='hall'?(b.kind==='church'?FURNITURE.church:FURNITURE.hall):r.kind==='court'?FURNITURE.court:FURNITURE[b.kind]||FURNITURE.house;
  const area=(W(r)-1)*(H(r)-1);
  const n=r.kind==='hall'?Math.round(area/22):r.kind==='court'?Math.round(area/40):area>=16?2:area>=6?1:0;
  // The room's floor, as a small grid of its own.
  const gx0=r.x0+1,gy0=r.y0+1,gw=W(r)-1,gh=H(r)-1;
  const taken=new Uint8Array(gw*gh);
  const cellOf=(x     ,y     )=>(x>=gx0&&y>=gy0&&x<gx0+gw&&y<gy0+gh)?(y-gy0)*gw+(x-gx0):-1;
  for(const c of doorCells){const i=cellOf(c.x,c.y);if(i>=0)taken[i]=2;}
  const connected=()=>{
   // Every free cell of the room reachable from every other.
   let start=-1,free=0;for(let i=0;i<taken.length;i++)if(taken[i]!==1){free++;if(start<0)start=i;}
   if(start<0)return false;
   const seen=new Uint8Array(taken.length),stack=[start];seen[start]=1;let got=1;
   while(stack.length){const i     =stack.pop(),x=i%gw,y=(i/gw)|0;
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=gw||ny>=gh)continue;const j=ny*gw+nx;if(seen[j]||taken[j]===1)continue;seen[j]=1;got++;stack.push(j);}}
   return got===free;
  };
  for(let k=0;k<n;k++){
   const [,fw,fd,fh,fm,fhp]=set[Math.floor(rnd()*set.length)];
   const rot=rnd()<.5;const w=rot?fd:fw,d=rot?fw:fd;
   // Against a wall more often than not, as furniture is.
   for(let tries=0;tries<8;tries++){
    let cx=gx0+(gw-1)*rnd(),cy=gy0+(gh-1)*rnd();
    if(r.kind!=='hall'&&r.kind!=='court'&&rnd()<.7){if(rnd()<.5)cx=rnd()<.5?r.x0+.2+w/2:r.x1-.2-w/2;else cy=rnd()<.5?r.y0+.2+d/2:r.y1-.2-d/2;}
    const bx0=cx-w/2,bx1=cx+w/2,by0=cy-d/2,by1=cy+d/2;
    if(bx0<r.x0+.2||bx1>r.x1-.2||by0<r.y0+.2||by1>r.y1-.2)continue;
    /* Not in front of any door, on either side of its wall: a cabinet against the wall beside a
       door blocks the door from the other room as surely as from this one. */
    if(plan.doors.some((dr     )=>{const px=dr.axis==='v'?dr.c:dr.at,py=dr.axis==='v'?dr.at:dr.c,along=dr.w/2+.45,across=1.4;
     const ax=dr.axis==='v'?across:along,ay=dr.axis==='v'?along:across;return bx1>px-ax&&bx0<px+ax&&by1>py-ay&&by0<py+ay;}))continue;
    // The grid cells it blocks for a man of .29 m radius.
    const cells=[];let bad=false;
    for(let y=Math.ceil(by0-.29);y<=Math.floor(by1+.29);y++)for(let x=Math.ceil(bx0-.29);x<=Math.floor(bx1+.29);x++){
     const i=cellOf(x,y);if(i<0)continue;if(taken[i]===2){bad=true;break;}cells.push(i);}
    if(bad)continue;
    const before=cells.map(i=>taken[i]);for(const i of cells)taken[i]=1;
    if(!connected()){cells.forEach((i,j)=>taken[i]=before[j]);continue;}
    const o=obj(cx,cy,w,d,fh,fm,fhp);o.furniture=true;
    break;
   }
  }
 }
};

/* A ruin: roof gone, whole lengths of wall down to rubble, others broken to chest height. */
P.ruinBuilding=function(b     ,made     ,rnd     ){
 for(const o of made){
  if(o.furniture||(o.z||0)>0)continue;
  const r=rnd();
  if(r<.28){o.hp=0;o.ruin=true;}
  else if(r<.55){o.h=.8+rnd()*1.2;o.ruin=true;}
 }
 // Lintels over openings whose walls have gone go with them.
 for(const o of made)if((o.z||0)>0&&rnd()<.6)o.hp=0;
};

/* ---- outside ------------------------------------------------------------------------------------ */

P.gardenWall=function(x0     ,y0     ,x1     ,y1     ,rnd     ,opts     ){
 opts=opts||{};
 const h=opts.h||1.1+rnd()*.25,mat=opts.material||'brick',t=opts.t||.35;
 const sides=[[x0,y0,x1,y0],[x0,y1,x1,y1],[x0,y0,x0,y1],[x1,y0,x1,y1]];
 for(const [ax,ay,bx,by] of sides){
  if(opts.skip&&opts.skip(ax,ay,bx,by))continue;
  const horiz=ay===by,len=horiz?bx-ax:by-ay;
  if(len<2)continue;
  // A gate or a gap in each run longer than a few metres.
  const gaps=[];
  if(len>5)gaps.push(horiz?ax+2+rnd()*(len-4):ay+2+rnd()*(len-4));
  if(len>14&&rnd()<.6)gaps.push(horiz?ax+2+rnd()*(len-4):ay+2+rnd()*(len-4));
  gaps.sort((a,b)=>a-b);
  let cur=horiz?ax:ay;const end=horiz?bx:by;
  const put=(a     ,b2     )=>{if(b2-a<.5)return;const m=(a+b2)/2;const o=horiz?this.object(m,ay,b2-a,t,h,mat,mat==='hedge'?45:180):this.object(ax,m,t,b2-a,h,mat,mat==='hedge'?45:180);o.fixture=mat==='hedge'?'hedge':'wall';};
  for(const g of gaps){put(cur,g-1.1);cur=g+1.1;}
  put(cur,end);
 }
};

/* ---- the district --------------------------------------------------------------------------------- */

P.districtWanted=function(){
 const set=S.settings||{};
 /* 'grown' in the setup's GROUND is no authored map: it is a grown town's window (town-raise.js, Stage 2). */
 if(set.district==='classic'||set.compactLayout&&set.compactLayout!=='grown')return false;
 if(['duel','house'].includes(set.scenario))return false;
 /* (The country at scale) nor a skirmish of a kilometre and more, which is laid as a window of a world instead
    (country-scale.ts): a district grown over it only to be cleared away cost seconds. */
 if(this.groundAtScale&&this.groundAtScale())return false;
 const mode=this.mode||set.mode||'skirmish';
 return['skirmish','economy','survival','hq'].includes(mode);
};

/* The blocks the roads leave. */
P.districtBlocks=function(){
 const vx=[],hy=[];
 for(const r of this.roads||[]){
  const [a,b]=[r.points[0],r.points[r.points.length-1]];
  if(Math.abs(a[0]-b[0])<.5)vx.push({c:a[0],w:r.width||4});
  else if(Math.abs(a[1]-b[1])<.5)hy.push({c:a[1],w:r.width||4.5});
 }
 vx.sort((a,b)=>a.c-b.c);hy.sort((a,b)=>a.c-b.c);
 const cuts=(list     ,size     )=>{const out=[];let lo=GEN.edge;for(const r of list){out.push([lo,r.c-r.w/2-GEN.margin]);lo=r.c+r.w/2+GEN.margin;}out.push([lo,size-GEN.edge]);return out.filter(([a,b])=>b-a>=8);};
 const xs=cuts(vx,this.map.w),ys=cuts(hy,this.map.h);
 const blocks=[];
 for(const [x0,x1] of xs)for(const [y0,y1] of ys)blocks.push({x0:Math.ceil(x0),y0:Math.ceil(y0),x1:Math.floor(x1),y1:Math.floor(y1)});
 return blocks;
};

/* More objectives for a bigger operation: a pair either side of the centre line, in the depth of
   the position, well clear of the start lines and of each other. */
P.addObjectives=function(n     ,rnd     ){
 const sectors=this.sectors||(this.sectors=[]);
 if(!(n>sectors.length))return;
 const names=['WEST','EAST','FAR WEST','FAR EAST'];
 const baseX=this.bases||[this.map.w*.1,this.map.w*.9];
 for(let k=0;sectors.length<n&&k<12;k++){
  const side=k%2?1:-1;
  const x=this.map.w/2+side*this.map.w*(.17+rnd()*.08);
  const y=this.map.h*(.3+rnd()*.4);
  if(baseX.some((b     )=>Math.abs(b-x)<GEN.baseClear+18))continue;
  if(sectors.some((p     )=>Math.hypot(p.x-x,p.y-y)<32))continue;
  const name=names[sectors.length-3]||('OBJECTIVE '+(sectors.length+1));
  sectors.push({name,x,y,id:sectors.length,control:0,owner:-1,weight:1});
 }
};

/* ---- the generator's questions, indexed (Engine 6.0) ------------------------------------------------------

   Every candidate building, car and crate asked every object on the map whether it was in the way, and every
   cleared patch and every footprint likewise; every door asked every object whether it stood in front of it. All of
   it quadratic in what had been built: setting up a skirmish took 0.2 s at 360 m and 26 s at 2 km (58,700 objects),
   most of it in those scans. The questions now go to an 8 m bucket index of each list. The index hands back what is
   in the buckets the question's box touches and the question's own test is put to each of those, so the answer, a
   yes or a no, is the one the scan of the whole list gave, and nothing draws on rnd() any differently.

   An index keeps level with a list that only grows: an entry is bucketed by its box the first time a question is
   asked after it was pushed, so nothing may move or resize an entry once it is in its list (nothing here does). A
   list that is replaced or cut short is indexed again from the start. An entry whose box is not a plain finite box,
   or spans more than 64 buckets (a start line's clear strip runs the height of the map), is put to every question;
   a question whose box is not a plain finite one, or spans more than 4096 buckets, is put to the whole list. The
   box a caller gives must hold every point its test can say yes to; each pads its own half a metre wider than its
   test does, which is far more than any rounding. INDEX.check (the tests) asks the whole list as well, every time,
   and stops on any difference. The country's ground asks its questions the same way (country.js). */
const INDEX={cell:8,check:false,checked:0};
S.districtIndexModel=INDEX;
S.boxIndex=(edges     )=>boxIndex(edges);
function boxIndex(edges     ){
 const C=INDEX.cell,cells=new Map(),wide       =[],e=[0,0,0,0];let src     =null,n=0;
 const key=(gx     ,gy     )=>gx*4194304+gy;
 const sync     =(list     )=>{
  if(list!==src||list.length<n){src=list;n=0;cells.clear();wide.length=0;}
  for(;n<list.length;n++){
   const it=list[n];edges(it,e);
   const x0=Math.floor(e[0]/C),y0=Math.floor(e[1]/C),x1=Math.floor(e[2]/C),y1=Math.floor(e[3]/C);
   if(!(x0<=x1&&y0<=y1&&(x1-x0+1)*(y1-y0+1)<=64&&x0>-1e6&&y0>-1e6&&x1<1e6&&y1<1e6)){wide.push(it);continue;}
   for(let gx=x0;gx<=x1;gx++)for(let gy=y0;gy<=y1;gy++){const k=key(gx,gy),l=cells.get(k);if(l)l.push(it);else cells.set(k,[it]);}
  }
 };
 const span=(qx0     ,qy0     ,qx1     ,qy1     )=>{const x0=Math.floor(qx0/C),y0=Math.floor(qy0/C),x1=Math.floor(qx1/C),y1=Math.floor(qy1/C);
  return x0<=x1&&y0<=y1&&(x1-x0+1)*(y1-y0+1)<=4096?[x0,y0,x1,y1]:null;};
 /* Does `test` say yes to anything in `list`? */
 const any     =(list     ,qx0     ,qy0     ,qx1     ,qy1     ,test     )=>{
  sync(list);
  const q=span(qx0,qy0,qx1,qy1);let yes=false;
  if(!q)yes=list.some(test);
  else{
   for(let i=0;i<wide.length&&!yes;i++)yes=!!test(wide[i]);
   for(let gx=q[0];gx<=q[2]&&!yes;gx++)for(let gy=q[1];gy<=q[3]&&!yes;gy++){const l=cells.get(key(gx,gy));if(l)for(let i=0;i<l.length&&!yes;i++)yes=!!test(l[i]);}
  }
  if(INDEX.check){INDEX.checked++;if(yes!==list.some(test))throw new Error('district index: '+yes+' where the scan says '+!yes);}
  return yes;
 };
 /* `act` on everything in `list` that `test` says yes to (on some of it more than once). */
 const each     =(list     ,qx0     ,qy0     ,qx1     ,qy1     ,test     ,act     )=>{
  sync(list);
  const q=span(qx0,qy0,qx1,qy1),got=INDEX.check?new Set():null;
  const take=(it     )=>{if(test(it)){act(it);if(got)got.add(it);}};
  if(!q)for(let i=0;i<list.length;i++)take(list[i]);
  else{
   for(let i=0;i<wide.length;i++)take(wide[i]);
   for(let gx=q[0];gx<=q[2];gx++)for(let gy=q[1];gy<=q[3];gy++){const l=cells.get(key(gx,gy));if(l)for(let i=0;i<l.length;i++)take(l[i]);}
  }
  if(got){INDEX.checked++;const want=new Set(list.filter(test));if(want.size!==got.size||[...want].some(it=>!got.has(it)))throw new Error('district index: '+got.size+' found where the scan finds '+want.size);}
 };
 return{any,each};
}
const objectBox=(o     ,e     )=>{e[0]=o.x-o.w/2;e[1]=o.y-o.d/2;e[2]=o.x+o.w/2;e[3]=o.y+o.d/2;};
const rectBox=(r     ,e     )=>{e[0]=r.x0;e[1]=r.y0;e[2]=r.x1;e[3]=r.y1;};

P.generateDistrict=function(){
 const rnd=stream(((this.operationSeed||this.seed||1)^0x2c1b3c6d)>>>0);
 /* A campaign names its ground; otherwise it is the operation's own map style. */
 const want=S.settings?.districtStyle;
 if(want&&GEN.styles[want])this.mapStyle=want;
 const style=GEN.styles[this.mapStyle]||GEN.styles['SHATTERED VILLAGE'];
 const burnt=this.mapStyle==='BURNT TOWN';
 const campaignOp=!!(S.settings?.campaign&&['attack','defend'].includes(S.settings.campaign.kind));
 this.addObjectives(S.settings?.objectives,rnd);
 /* What stays: every fixture somebody placed on purpose (aid posts, headquarters, depots), the
    vehicles, the men. What goes: the old boxes and the scattered cover. */
 const keepFixture=(o     )=>o.fixture&&!['boulder','log','sandbags','hedgehog'].includes(o.fixture)||o.team!=null;
 this.objects=this.objects.filter(keepFixture);
 this.objects.forEach((o     ,i     )=>o.id=i);
 this.buildings=[];
 this.rebuildSpatial();
 /* Ground that must stay clear: the start lines, the men and vehicles standing on them, the
    fixtures, and the objectives' plazas. */
 const clear       =[];
 for(const x of this.bases||[])clear.push({x0:x-GEN.baseClear,y0:-1e3,x1:x+GEN.baseClear,y1:1e3,base:true});
 for(const u of this.units)clear.push({x0:u.x-3,y0:u.y-3,x1:u.x+3,y1:u.y+3});
 for(const v of this.vehicles||[])clear.push({x0:v.x-(v.w||5)/2-3,y0:v.y-(v.d||3)/2-3,x1:v.x+(v.w||5)/2+3,y1:v.y+(v.d||3)/2+3});
 for(const o of this.objects)clear.push({x0:o.x-o.w/2-3,y0:o.y-o.d/2-3,x1:o.x+o.w/2+3,y1:o.y+o.d/2+3});
 /* In a campaign attack the objective is also where the defender's works go — trench across its
    front, a strongpoint — so the open ground round it is wider. */
 const plazas=(this.sectors||[]).map((s     )=>({x:s.x,y:s.y,r:campaignOp?GEN.plaza+6:GEN.plaza}));
 /* What is in the way is asked of bucket indexes of the objects, the cleared ground and the footprints (above). */
 const objIx     =boxIndex(objectBox),clearIx     =boxIndex(rectBox),footIx     =boxIndex(rectBox);
 const hits     =(x0     ,y0     ,x1     ,y1     ,pad=0,ignoreBase      )=>clearIx.any(clear,x0-pad-.5,y0-pad-.5,x1+pad+.5,y1+pad+.5,(c     )=>(!ignoreBase||!c.base)&&x1+pad>c.x0&&x0-pad<c.x1&&y1+pad>c.y0&&y0-pad<c.y1)||
  plazas.some((p     )=>Math.max(x0-p.x,0,p.x-x1)**2+Math.max(y0-p.y,0,p.y-y1)**2<(p.r+pad)**2);
 const flatEnough=(x0     ,y0     ,x1     ,y1     )=>{let lo=Infinity,hi=-Infinity;for(const [x,y] of [[x0,y0],[x1,y0],[x0,y1],[x1,y1],[(x0+x1)/2,(y0+y1)/2]]){const h=this.heightAt(x,y);lo=Math.min(lo,h);hi=Math.max(hi,h);}return hi-lo<GEN.slope;};
 const footprints       =[];
 const pick=(table     )=>{let t=0;for(const k in table)t+=table[k];let r=rnd()*t;for(const k in table){r-=table[k];if(r<=0)return k;}return Object.keys(table)[0];};
 const materialFor=(kind     )=>kind==='factory'||kind==='warehouse'?(rnd()<.7?'concrete':'brick'):kind==='office'||kind==='school'?(rnd()<.5?'concrete':'brick'):kind==='apartment'?(rnd()<.55?'concrete':'brick'):'brick';
 const sizes     ={apartment:[[18,26],[10,13]],office:[[16,24],[12,16]],school:[[20,28],[14,18]],factory:[[20,30],[14,22]],
  warehouse:[[18,26],[12,18]],station:[[22,30],[10,13]],courtyard:[[18,26],[18,24]],church:[[18,24],[10,13]],house:[[8,12],[7,10]]};
 /* One building of `kind` somewhere in this rectangle. Returns it, or null if it does not fit. */
 const place     =(x0     ,y0     ,x1     ,y1     ,kind     ,opts     ={})=>{
  const [[wl,wh],[dl,dh]]=sizes[kind]||sizes.house;
  for(let tries=0;tries<10;tries++){
   let w=Math.round(wl+rnd()*(wh-wl)),d=Math.round(dl+rnd()*(dh-dl));
   if(rnd()<.5&&kind!=='station'){const t=w;w=d;d=t;}
   w=Math.min(w,Math.floor(x1-x0-2));d=Math.min(d,Math.floor(y1-y0-2));
   if(w<(kind==='house'?7:12)||d<(kind==='house'?6:9))return null;
   const bx0=Math.round(x0+1+rnd()*Math.max(0,x1-x0-2-w)),by0=Math.round(y0+1+rnd()*Math.max(0,y1-y0-2-d));
   const bx1=bx0+w,by1=by0+d;
   if(hits(bx0,by0,bx1,by1,1.5))continue;
   if(footIx.any(footprints,bx0-2.5,by0-2.5,bx1+2.5,by1+2.5,(f     )=>bx1+2>f.x0&&bx0-2<f.x1&&by1+2>f.y0&&by0-2<f.y1))continue;
   if(objIx.any(this.objects,bx0-2.1,by0-2.1,bx1+2.1,by1+2.1,(o     )=>o.building==null&&bx1+1.6>o.x-o.w/2&&bx0-1.6<o.x+o.w/2&&by1+1.6>o.y-o.d/2&&by0-1.6<o.y+o.d/2))continue;
   if(!flatEnough(bx0,by0,bx1,by1))continue;
   const cx=this.map.w/2,cy=this.map.h/2;
   const front=Math.abs(cx-(bx0+bx1)/2)>Math.abs(cy-(by0+by1)/2)?((bx0+bx1)/2<cx?'e':'w'):((by0+by1)/2<cy?'s':'n');
   const spec={x0:bx0,y0:by0,x1:bx1,y1:by1,kind,rnd,material:opts.material||materialFor(kind),ruin:!!opts.ruin||burnt&&rnd()<.45,front};
   const plan=planBuilding(spec);
   const b=this.raiseBuilding(spec,plan);
   footprints.push({x0:bx0,y0:by0,x1:bx1,y1:by1,b});
   return b;
  }
  return null;
 };
 const scatter=(x0     ,y0     ,x1     ,y1     ,n     ,maker     )=>{for(let i=0;i<n;i++){const x=x0+rnd()*(x1-x0),y=y0+rnd()*(y1-y0);maker(x,y);}};
 const cover     =(x     ,y     ,kind     )=>{
  const specs     ={
   container:[6,2.4,2.6,'steel',600],car:[4.2,1.8,1.4,'steel',260],crates:[1.6,1.6,1.3,'wood',90],
   rubble:[2.4+rnd()*2,1.6+rnd()*1.5,.7+rnd()*.6,'concrete',400],sandbags:[3,.7,1,'sand',220],
   lowwall:[3+rnd()*3,.4,1.1,'brick',200],log:[4,.7,.55,'wood',120],boulder:[2,1.8,1.7,'concrete',500],
   hay:[2.2,1.6,1.5,'wood',40]
  };
  const s=specs[kind];if(!s)return;
  let [w,d,h,m,hp]=s;if(rnd()<.5){const t=w;w=d;d=t;}
  if(hits(x-w/2,y-d/2,x+w/2,y+d/2,.6,true))return;
  if(footIx.any(footprints,x-w/2-1.5,y-d/2-1.5,x+w/2+1.5,y+d/2+1.5,(f     )=>x+w/2+1>f.x0&&x-w/2-1<f.x1&&y+d/2+1>f.y0&&y-d/2-1<f.y1))return;
  if(objIx.any(this.objects,x-w/2-1.5,y-d/2-1.5,x+w/2+1.5,y+d/2+1.5,(o     )=>Math.abs(o.x-x)<(o.w+w)/2+.9&&Math.abs(o.y-y)<(o.d+d)/2+.9))return;
  const o=this.object(x,y,w,d,h,m,hp);o.fixture=kind==='boulder'?'boulder':kind;
 };
 const hedge=(x0     ,y0     ,x1     ,y1     )=>{const horiz=Math.abs(y1-y0)<.1,len=horiz?x1-x0:y1-y0;if(len<2)return;
  if(hits(Math.min(x0,x1)-.5,Math.min(y0,y1)-.5,Math.max(x0,x1)+.5,Math.max(y0,y1)+.5,.3,true))return;
  const gap=len>8?(horiz?x0:y0)+2+rnd()*(len-4):null;
  const put=(a     ,b2     )=>{if(b2-a<1)return;const m=(a+b2)/2;const o=horiz?this.object(m,y0,b2-a,.9,1.7,'hedge',45):this.object(x0,m,.9,b2-a,1.7,'hedge',45);o.fixture='hedge';};
  if(gap==null)put(horiz?x0:y0,horiz?x1:y1);else{put(horiz?x0:y0,gap-1.2);put(gap+1.2,horiz?x1:y1);}};
 const blocks=this.districtBlocks();
 const cx=this.map.w/2;
 for(const B of blocks){
  const bw=B.x1-B.x0,bh=B.y1-B.y0;
  const nearBase=(this.bases||[]).some((x     )=>B.x0<x+GEN.baseClear&&B.x1>x-GEN.baseClear);
  const sector=(this.sectors||[]).find((s     )=>s.x>B.x0-4&&s.x<B.x1+4&&s.y>B.y0-4&&s.y<B.y1+4);
  let kind=nearBase?'edge':pick(style);
  if(sector&&!nearBase){
   /* An objective: open ground at the point, with a building overlooking it — or, now and then
      outside a campaign attack, the objective IS the building, its yard or its hall. */
   if(!campaignOp&&rnd()<.4){
    const big=['courtyard','factory','school','church'][Math.floor(rnd()*4)];
    const w=Math.min(bw-2,Math.round((sizes[big][0][0]+sizes[big][0][1])/2)),d=Math.min(bh-2,Math.round((sizes[big][1][0]+sizes[big][1][1])/2));
    if(w>=14&&d>=12){
     const bx0=Math.round(clamp(sector.x-w/2,B.x0+1,B.x1-1-w)),by0=Math.round(clamp(sector.y-d/2,B.y0+1,B.y1-1-d));
     // The plaza gives way to the building it is in.
     const pz=plazas.find((p     )=>p.x===sector.x&&p.y===sector.y);const r0=pz.r;pz.r=0;
     if(!hits(bx0,by0,bx0+w,by0+d,1)&&flatEnough(bx0,by0,bx0+w,by0+d)){
      const spec={x0:bx0,y0:by0,x1:bx0+w,y1:by0+d,kind:big,rnd,material:materialFor(big)};
      const plan=planBuilding(spec);
      const b=this.raiseBuilding(spec,plan);
      footprints.push({x0:bx0,y0:by0,x1:bx0+w,y1:by0+d,b});
      b.objective=sector.name;
      // The objective point is moved onto the nearest floor of the building.
      const inside=b.rooms.filter((r     )=>r.kind==='court'||r.kind==='hall'||r.area>=12).sort((p     ,q     )=>Math.hypot(p.cx-sector.x,p.cy-sector.y)-Math.hypot(q.cx-sector.x,q.cy-sector.y))[0];
      if(inside){sector.x=Math.round(inside.cx);sector.y=Math.round(inside.cy);sector.inBuilding=b.id;}
      continue;
     }
     pz.r=r0;
    }
   }
   kind=['office','apartment','church','school','warehouse'][Math.floor(rnd()*5)];
  }
  switch(kind){
   case'edge':{
    // Start lines: low cover and a shed or two, nothing a section cannot walk out of.
    scatter(B.x0,B.y0,B.x1,B.y1,Math.round(bw*bh/120),(x     ,y     )=>cover(x,y,['sandbags','lowwall','log','crates','car','hay'][Math.floor(rnd()*6)]));
    if(rnd()<.6)place(B.x0,B.y0,B.x1,B.y1,'house');
    break;
   }
   case'houses':{
    /* Lots of about twelve metres, a house on each, garden walls or hedges round them. */
    const nx=Math.max(1,Math.floor(bw/13)),ny=Math.max(1,Math.floor(bh/13));
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
     const lx0=B.x0+i*bw/nx,lx1=B.x0+(i+1)*bw/nx,ly0=B.y0+j*bh/ny,ly1=B.y0+(j+1)*bh/ny;
     if(rnd()<.85)place(lx0+.5,ly0+.5,lx1-.5,ly1-.5,'house');
     if(!hits(lx0,ly0,lx1,ly1,0,false)){
      if(rnd()<.55)this.gardenWall(Math.round(lx0+.5),Math.round(ly0+.5),Math.round(lx1-.5),Math.round(ly1-.5),rnd,{material:rnd()<.5?'hedge':'brick',h:rnd()<.5?1.15:1.6,
       skip:(ax     ,ay     ,bx     ,by     )=>footIx.any(footprints,Math.min(ax,bx)-3.1,Math.min(ay,by)-3.1,Math.max(ax,bx)+3.1,Math.max(ay,by)+3.1,
        (f     )=>Math.max(ax,bx)>f.x0-2.6&&Math.min(ax,bx)<f.x1+2.6&&Math.max(ay,by)>f.y0-2.6&&Math.min(ay,by)<f.y1+2.6)});
     }
     scatter(lx0+1,ly0+1,lx1-1,ly1-1,1,(x     ,y     )=>cover(x,y,['car','crates','log'][Math.floor(rnd()*3)]));
    }
    break;
   }
   case'yard':{
    this.gardenWall(B.x0+1,B.y0+1,B.x1-1,B.y1-1,rnd,{material:rnd()<.5?'concrete':'brick',h:2.2,t:.3,
     skip:()=>rnd()<.25});
    if(rnd()<.8)place(B.x0+2,B.y0+2,B.x1-2,B.y1-2,rnd()<.5?'warehouse':'house');
    scatter(B.x0+3,B.y0+3,B.x1-3,B.y1-3,Math.round(bw*bh/70),(x     ,y     )=>cover(x,y,['container','container','crates','car','rubble'][Math.floor(rnd()*5)]));
    break;
   }
   case'ruins':{
    const n=bw*bh>600?2:1;
    for(let i=0;i<n;i++)place(B.x0,B.y0,B.x1,B.y1,rnd()<.6?'house':['apartment','office','church'][Math.floor(rnd()*3)],{ruin:true});
    scatter(B.x0+1,B.y0+1,B.x1-1,B.y1-1,Math.round(bw*bh/60),(x     ,y     )=>cover(x,y,rnd()<.7?'rubble':'car'));
    // Craters: holes in the ground a man can lie in.
    for(let i=0;i<Math.round(bw*bh/180);i++){const x=B.x0+rnd()*bw,y=B.y0+rnd()*bh;
     if(!footIx.any(footprints,x-2.5,y-2.5,x+2.5,y+2.5,(f     )=>x>f.x0-2&&x<f.x1+2&&y>f.y0-2&&y<f.y1+2))this.relief.push({x,y,r:1.8+rnd()*1.6,h:-(.6+rnd()*.6),micro:'crater'});}
    break;
   }
   case'park':case'open':{
    // Hedgerows round the edges with gaps; a grove; a shed.
    hedge(B.x0+1,B.y0+1,B.x1-1,B.y0+1);hedge(B.x0+1,B.y1-1,B.x1-1,B.y1-1);
    /* (each side's draw, then its hedge's own gate draw, in the order they always were) */
    const hw=rnd()<.6;if(hw)hedge(B.x0+1,B.y0+1,B.x0+1,B.y1-1);const he=rnd()<.6;if(he)hedge(B.x1-1,B.y0+1,B.x1-1,B.y1-1);
    /* Lie of the land: the field and its hedged sides, for lie.ts to lay its edges by the country (a ditch where the
       country is wet enough to want one, on the side the field's water runs to) */
    (this.fieldPlots??=[]).push({x0:B.x0,y0:B.y0,x1:B.x1,y1:B.y1,use:kind==='park'?'park':'meadow',hedged:{n:true,s:true,w:hw,e:he},inset:1});
    if(kind==='park'){this.zones.push({id:this.zones.length,x:(B.x0+B.x1)/2,y:(B.y0+B.y1)/2,r:Math.min(bw,bh)*.3,type:'grove'});
     // Close country: a wood is more than one clump.
     if(this.mapStyle==='WOODLAND')for(let i=0;i<3;i++)this.zones.push({id:this.zones.length,x:B.x0+rnd()*bw,y:B.y0+rnd()*bh,r:3+rnd()*5,type:'grove'});}
    /* (A ditch straight across the middle at a chance: lie.ts digs a field's ditches along its edges now, where its
       water goes, and lifts this one out then. It is laid while the town is made, so that the town is where it was.) */
    else if(rnd()<.6){const y=B.y0+bh*(.3+rnd()*.4);for(let x=B.x0+2;x<B.x1-2;x+=1.9)this.relief.push({x,y,r:1.9,h:-.75,micro:'chance'});}
    scatter(B.x0+2,B.y0+2,B.x1-2,B.y1-2,Math.round(bw*bh/200),(x     ,y     )=>cover(x,y,['hay','log','boulder','lowwall'][Math.floor(rnd()*4)]));
    if(rnd()<.4)place(B.x0,B.y0,B.x1,B.y1,'house');
    break;
   }
   default:{
    // A single big building on the block, and what goes round it.
    const b=place(B.x0,B.y0,B.x1,B.y1,kind);
    if(!b)place(B.x0,B.y0,B.x1,B.y1,'house');
    scatter(B.x0+1,B.y0+1,B.x1-1,B.y1-1,Math.round(bw*bh/150),(x     ,y     )=>cover(x,y,['car','crates','lowwall','rubble','container'][Math.floor(rnd()*5)]));
   }
  }
 }
 /* A railway, in the rail quarter: an embankment across the map with the rails on it, which is
    the one long piece of dead ground and high ground in the whole district. */
 if(this.mapStyle==='RAIL QUARTER'){
  const y=this.map.h*(.25+rnd()*.5);
  for(let x=GEN.edge;x<this.map.w-GEN.edge;x+=3){
   if(plazas.some((p     )=>Math.hypot(p.x-x,p.y-y)<p.r+3)||footIx.any(footprints,x-3.5,y-4.5,x+3.5,y+4.5,(f     )=>x>f.x0-3&&x<f.x1+3&&y>f.y0-4&&y<f.y1+4))continue;
   this.relief.push({x,y,r:4,h:.9,micro:'embankment'});
   if((x|0)%9===0&&rnd()<.5&&!hits(x-3,y-1.2,x+3,y+1.2,0,true)){const o=this.object(x,y,7,2.6,2.8,'steel',500);o.fixture='wagon';}
  }
  this._reliefIdx=null;
 }
 /* Every way into a building is a way in: whatever was put down outside a door — a car, a hedge,
    a garden wall — is taken away from the two metres in front of it. */
 for(const b of this.buildings){
  for(const d of b.doors||[]){
   if(!d.exterior)continue;
   const out=d.axis==='v'?{x:d.x<b.x?-1:1,y:0}:{x:0,y:d.y<b.y?-1:1};
   const zone={x0:d.x+Math.min(0,out.x*2.6)-(d.axis==='h'?d.w/2+.4:.3),x1:d.x+Math.max(0,out.x*2.6)+(d.axis==='h'?d.w/2+.4:.3),
    y0:d.y+Math.min(0,out.y*2.6)-(d.axis==='v'?d.w/2+.4:.3),y1:d.y+Math.max(0,out.y*2.6)+(d.axis==='v'?d.w/2+.4:.3)};
   objIx.each(this.objects,zone.x0-.5,zone.y0-.5,zone.x1+.5,zone.y1+.5,
    (o     )=>!(o.building!=null||o.hp<=0||o.team!=null)&&o.x+o.w/2>zone.x0&&o.x-o.w/2<zone.x1&&o.y+o.d/2>zone.y0&&o.y-o.d/2<zone.y1,(o     )=>{o.cleared=true;});
  }
 }
 this.objects=this.objects.filter((o     )=>!o.cleared);
 /* The small ground under a floor is not there: the micro-relief that falls inside a building is
    removed, so a room has a floor rather than a ditch in it. */
 this.relief=this.relief.filter((r     )=>!r.micro||!footIx.any(footprints,r.x-r.r-.5,r.y-r.r-.5,r.x+r.r+.5,r.y+r.r+.5,(f     )=>r.x+r.r>f.x0&&r.x-r.r<f.x1&&r.y+r.r>f.y0&&r.y-r.r<f.y1));
 this._reliefIdx=null;
 this.objects.forEach((o     ,i     )=>o.id=i);
 for(const b of this.buildings)b.objects=null;
 this.rebuildSpatial();
 /* Anybody standing where something was built is moved off it. */
 for(const u of this.units){
  if(!this.blocked(Math.round(u.x),Math.round(u.y),.29))continue;
  const p=this.standable?this.standable(u):u;
  u.x=p.x;u.y=p.y;
 }
 this.building=this.buildings[0];
 this.districtGenerated=true;
 this.districtSummary={buildings:this.buildings.length,rooms:this.buildings.reduce((s     ,b     )=>s+(b.rooms?b.rooms.length:0),0),
  kinds:this.buildings.reduce((m     ,b     )=>(m[b.kind]=(m[b.kind]||0)+1,m),{})};
};

P.setup=function(){
 baseSetup.call(this);
 if(this.districtWanted())this.generateDistrict();
};
})();
