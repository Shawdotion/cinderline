/* GENERATED from src/places.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Headquarters 4.9 — the places: the base, the depot and the Wing, as ground a man can walk and a lorry can be
   driven across.

   The rear of the campaign was three plans on panels — the compound (headquarters-ui.js), the depot's grounds
   (academy-ui.js), the Wing's (specops-ui.js) — with dots moving between rectangles. They were readouts, which
   was right, and they were flat, which was not: nothing in them could be looked at the way a fight is looked
   at, from the map or from a man's eyes, and nobody in them could be taken by the hand and walked anywhere.

   Now each is battle ground, built on the same simulation and drawn by the same renderer as a fight:

     GROUND     Buildings are plans, raised the way the districts raise theirs (district-gen.js raiseBuilding):
                rooms, a corridor, doors one cell wide on the metre grid, windows at real heights, walls that
                stop a round. Furniture is solid where it is solid — a desk, a bed, a rack, a hull on its
                blocks — and every piece that somebody works at is a STATION: a chair at a desk, a place at the
                map table, the side of a bed, a knee beside a hull. Roads are roads, and the vehicle park is
                hard standing with the company's lorries and vehicles on it, every one of which can be driven.
     PEOPLE     Who is there is the campaign's: the staff (staff.js) in their cells, the wounded in the beds,
                the fitters under the hulls the workshop is actually repairing, the drivers by the lorries the
                company actually owns, the replacements on the square; at the depot, the candidates at the
                week's period (academy.js); at the Wing, the men on the course (selection.js).
     THE DAY    Each of them lives a day by the place's clock: reveille, meals in the cookhouse, the working day
                — longer for a cell its chief is keeping on — errands between rooms, the evening off, lights
                out; a duty officer and a signaller awake all night, a sentry on the gate and another walking the
                wire. A man walks to his station by the route-finder, through the doors, and works there in the
                way the work is done: sat at a desk, stood at the map, kneeling at a hull, lying in a bed.
     LIGHT      The base runs on its own generator, through the same power model as a town (power.js): a room
                is lit when somebody is working in it after dark, the barrack rooms go dark at lights out, the
                vehicle park and the gate are floodlit, and the sky comes up and goes down with the clock.

   It is a look, not a fight. Nobody of the other side is there, nothing that happens there is written back,
   and the campaign stands still while you are in it — the week it shows is the week the staff model worked
   (staff.js), and the hours of it are the hours that week was worked. The cyber cell's room is built, wired and
   dark: nobody is posted to it.

   Deterministic: the ground and the people are drawn from the campaign seed and the week; the clock is the
   battle's. */
(function(root){
'use strict';
const SIM=root.CinderSim;
if(!SIM)return;
const {Simulation:S,dist,clamp}=SIM,P=S.prototype;
function hash(s     ){let n=2166136261;s=String(s);for(let i=0;i<s.length;i++){n^=s.charCodeAt(i);n=Math.imul(n,16777619);}return n>>>0;}
function rng(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
const wrapA=(a     )=>CinderDMath.atan2(CinderDMath.sin(a),CinderDMath.cos(a));
const N=-Math.PI/2,SO=Math.PI/2,E=0,W=Math.PI;   // facings: north (−y), south (+y), east (+x), west (−x)

const PLACE     ={
 /* The place's clock against the battle's: an hour of the base goes by in three minutes. */
 speed:20,speeds:[1,20,120],
 /* The day, in hours. */
 day:{reveille:6,breakfast:[6.5,7.25],morning:[7.5,12.5],lunch:[12.5,13.2],afternoon:[13.2,18.5],dinner:[18.5,19.2],
  lightsOut:22.5,conference:[7.5,7.8]},
 /* How often a man at work thinks of somewhere else he has to go, and how long he is there. */
 errand:{every:.45,chance:.32,stay:[.06,.16]},
 /* Seconds of battle time between a man's thoughts about where he should be. */
 think:1.2,
 /* A man who cannot find his way after this many tries is put where he was going: a route-finder that
    cannot see the way through a door is not a reason for a clerk to stand in the corridor all day. */
 lost:3,
 /* A walker held still on his way (under d metres in t seconds) with something solid across his next leg asks for his
    way again (placeFollow). Four seconds: longer than a man takes to step round another in a doorway. */
 held:{d:.3,t:4},
 /* (the airbase 7.23: the field's forty-eight are on the base's roll too) */
 maxPeople:190,
 /* Metres of height a second on a stair (EST: about two treads a second): the tower's cab is reached in the time its
    stair takes. */
 stair:.55,
 /* Work that moves. A man at work was put at one station for the hour and stayed there, so between the meals and
    the errands a base of forty-seven had three of them on their feet in a minute, and at the clock as the battle's
    one: the sentry. Work is not like that: a cook goes from range to range and to the table, a storeman along the
    racks, a fitter round the hull and back to the bench, the orderly from bed to bed of the men in them, a clerk to
    the cabinets and back to his desk, the watchkeeper from his desk to the map table to the board. How long he is
    at one piece of it before the next, in minutes of the place's clock, by the station; a station not listed is
    stayed at until the hour changes what he is doing. Never under `roundFloor` seconds of the battle's, so that at
    ×120 a man gets there and does something before he goes on. */
 round:{range:[2,5],table:[4,10],board:[3,6],cabinet:[2,5],desk:[20,45],console:[40,90],rack:[3,8],crate:[3,8],
  counter:[6,15],bedside:[4,10],bench:[6,14],hull:[5,12],yard:[4,10],work:[4,10],lorry:[12,25],fuel:[4,8]},
 roundFloor:12,
 /* Drill is marching: the squad goes up the square in its ranks, halts, about turns, comes back past where it
    started, halts, and comes back to it; dressed and stood still between. Seconds of the battle's clock (it is
    walked, so it goes at a man's pace whatever the place's clock is doing), and metres along the square:
    [from, to, offset at the start, offset at the end]. */
 drill:{cycle:96,legs:[[0,20,0,0],[20,27,0,8],[27,41,8,8],[41,55,8,-8],[55,69,-8,-8],[69,76,-8,0],[76,96,0,0]]},
 /* Walkers routed by the battle's own route-finder instead of the place's grid: for measuring, not for play. */
 battleRouter:false,
 /* (By the cleared way 7.350) The place's ways priced by the snow that lies on them (placePathIn), so its people keep
    to the roads and paths it clears. Off, a way is the shortest round what is solid, as it was. `slack`: a corner is
    cut only by a line that costs no more than the way round it, to this share and these metres. */
 snowWays:{on:true,slack:[1.02,.5]},
 /* The sky (lux) by the clock: night, the half hour each side of sunrise and sunset, day. */
 sky:{rise:6.2,set:19.4,twilight:.7,night:.05,day:2000},
 /* The base's generator: fuel in litres, and what it burns an hour. */
 genset:{fuel:4000}
};
S.placeModel=PLACE;

/* ---- the lorry ---------------------------------------------------------------------------------------------

   The campaign's transport (campaign-transport.js) is lorries, and the battle had none to put in a vehicle park:
   a 3-tonne lorry, unarmed, soft-skinned, a cab at the front and a canvas tilt over the bed. On a road, about as
   fast as a utility vehicle is on rough ground. */
if(S.vehicleClasses&&!S.vehicleClasses.lorry){
 S.vehicleClasses.lorry={
  key:'lorry',name:'3-tonner',role:'Load-carrying lorry',drive:1,   // (Real sides 7.239) a Bedford's or a MAN's of the British army, driven from the right
  w:7.2,d:2.45,h:2.9,mass:7,navRadius:1.5,speed:3.8,wheeled:true,offRoad:.5,
  guns:[],mounts:[],stations:['Driver','Commander'],seats:12,lorry:true,noTurret:true,
  armor:{front:.003,side:.002,rear:.002,top:.002,turret:.002,running:.002,exposed:.001},
  traverse:0,muzzleZ:2,turretZ:2.2,turretW:.1,turretD:.1,turretH:.1,barrel:0,barrelWidth:0,
  hullColor:'#6f7356',turretColor:'#6b6d57',trackColor:'#2f302b',label:'▭ LORRY'
 };
}

/* ---- authoring ------------------------------------------------------------------------------------------- */

/* The airbase 7.23: where a place stands on its map. The base was drawn from its map's own corner, which was right
   while the wall was the edge of the world; it is now a precinct that can stand anywhere on a map with its airfield on
   it (and, later, anywhere in the world). Every figure in a plan below is still written from the precinct's own corner,
   so the plan reads as it always did, and the kit puts it on the ground at the origin. Whole metres: doors are one
   cell wide on the metre grid. The depot and the Wing stand at their map's corner still. */
let OX=0,OY=0;
function originAt(x     ,y     ){OX=Math.round(x||0);OY=Math.round(y||0);}
/* A point of a plan, on the ground. */
const at=(x     ,y     ,extra      )=>({x:x+OX,y:y+OY,...(extra||{})});

/* A building from a plan written out by hand: rooms on the integer grid (they tile the outline), doors as
   [axis, line, along, width] ('h' a door in a wall running east-west at y = line; 'v' in one running north-south
   at x = line), windows put in along the outside every few metres away from the doors. Raised by the district
   generator's own code, so it is the same kind of building a fight is fought through. */
function raise(sim     ,PL     ,spec     ,rnd     ){
 const rooms=spec.rooms.map((r     ,i     )=>({id:i,key:r[0],label:r[1],x0:r[2]+OX,y0:r[3]+OY,x1:r[4]+OX,y1:r[5]+OY,kind:r[6]||'room',roof:true}));
 const outer={x0:spec.x0+OX,y0:spec.y0+OY,x1:spec.x1+OX,y1:spec.y1+OY};
 const roomAt=(x     ,y     )=>rooms.find((r     )=>x>r.x0&&x<r.x1&&y>r.y0&&y<r.y1)||null;
 const doors=(spec.doors||[]).map(([axis,c0,at0,w]     )=>{
  const c=c0+(axis==='h'?OY:OX),at=at0+(axis==='h'?OX:OY);
  const a=axis==='h'?roomAt(at,c-.5):roomAt(c-.5,at),b=axis==='h'?roomAt(at,c+.5):roomAt(c+.5,at);
  const inside=a||b,ext=!a||!b;
  return{axis,c,at,w:w||1.2,rooms:[inside?inside.id:-1,ext?-1:b.id],exterior:ext,side:axis==='h'?(a?'s':'n'):(a?'e':'w')};
 });
 const windows=[];
 if(spec.windows!==false){
  const faces=[];
  for(const r of rooms){
   if(r.kind==='corridor'&&spec.corridorWindows===false)continue;
   if(r.y0===outer.y0)faces.push({axis:'h',c:r.y0,lo:r.x0,hi:r.x1,r});
   if(r.y1===outer.y1)faces.push({axis:'h',c:r.y1,lo:r.x0,hi:r.x1,r});
   if(r.x0===outer.x0)faces.push({axis:'v',c:r.x0,lo:r.y0,hi:r.y1,r});
   if(r.x1===outer.x1)faces.push({axis:'v',c:r.x1,lo:r.y0,hi:r.y1,r});
  }
  const every=spec.windowEvery||3.5;
  for(const f of faces){
   if(spec.blind&&spec.blind.includes(f.r.key))continue;
   for(let at=f.lo+2;at<=f.hi-2;at+=every){
    const a=Math.round(at*2)/2;
    if(doors.some((d     )=>d.axis===f.axis&&d.c===f.c&&Math.abs(d.at-a)<d.w/2+1.2))continue;
    windows.push({axis:f.axis,c:f.c,at:a,w:1.3,room:f.r.id});
   }
  }
 }
 /* (The mayfly 7.348) a window the plan writes out itself: [axis, line, along, width, sill, head], in any wall of the
    plan, an inside wall's too (the laboratory's control room looks into its test bay through one). */
 for(const [axis,c0,at0,w,sill,head] of spec.glazing||[]){
  const c=c0+(axis==='h'?OY:OX),at=at0+(axis==='h'?OX:OY);
  const r=axis==='h'?(roomAt(at,c+.5)||roomAt(at,c-.5)):(roomAt(c+.5,at)||roomAt(c-.5,at));
  windows.push({axis,c,at,w:w||1.3,room:r?r.id:0,display:true,sill:sill??.95,head:head??2.05});
 }
 const plan={outer,rooms,solid:[],doors,windows,courtyard:null};
 const furnish=sim.furnish;sim.furnish=function(){};
 let b;
 try{b=sim.raiseBuilding({x0:outer.x0,y0:outer.y0,x1:outer.x1,y1:outer.y1,kind:spec.kind||'office',material:spec.material||'brick',rnd,ruin:false},plan);}
 finally{sim.furnish=furnish;}
 b.place=spec.key;b.label=spec.label;b.roofed=true;
 b.rooms.forEach((r     ,i     )=>{
  r.key=rooms[i].key;r.label=rooms[i].label;
  PL.rooms[r.key]={key:r.key,label:r.label,x0:r.x0,y0:r.y0,x1:r.x1,y1:r.y1,cx:r.cx,cy:r.cy,building:b.id,roomId:r.id,kind:r.kind,inside:true};
 });
 return b;
}
/* An open area with a name: the square, the park, the yard. */
function area(PL     ,key     ,label     ,x0     ,y0     ,x1     ,y1     ,kind     ){x0+=OX;x1+=OX;y0+=OY;y1+=OY;PL.rooms[key]={key,label,x0,y0,x1,y1,cx:(x0+x1)/2,cy:(y0+y1)/2,inside:false,kind:kind||'outside'};}
/* A piece of furniture: solid, drawn by places-fx.js as what it is (the 2D map draws its box). */
function prop(sim     ,PL     ,kind     ,x     ,y     ,w     ,d     ,h     ,opts     ){
 opts=opts||{};x+=OX;y+=OY;
 const material=opts.material||(['rack','hull','range','generator','tank','cabinet','bowser','coil','lathe','shaft','radar','aagun'].includes(kind)?'steel':['sandbags','hesco','bund'].includes(kind)?'sand':'wood');
 const o=sim.object(x,y,w,d,h,material,opts.hp||(({steel:260,sand:220}       )[material]||70),opts.z||0);
 o.fixture=kind;o.placeProp=kind;o.drawnBy='place';o.facing=opts.face??0;
 if(opts.room&&PL.rooms[opts.room]&&PL.rooms[opts.room].building!=null)o.building=PL.rooms[opts.room].building;
 if(opts.room)o.room=opts.room;
 if(opts.tag)o.tag=opts.tag;
 PL.props.push(o.id);
 return o;
}
/* Where somebody works: a point to stand, sit or lie at, which way he faces there, and how. */
function station(PL     ,room     ,kind     ,x     ,y     ,face     ,pose     ,extra      ){
 x+=OX;y+=OY;
 const s={id:PL.stations.length,room,kind,x,y,face,pose:pose||'stand',busy:null,...(extra||{})};
 if(s.at)s.at={...s.at,x:s.at.x+OX,y:s.at.y+OY};
 if(s.approach)s.approach={...s.approach,x:s.approach.x+OX,y:s.approach.y+OY};
 /* A bed or a cot is solid: a man walks to the side of it and lies down on it. */
 if(s.pose==='lie'&&!s.approach){
  const along=Math.abs(CinderDMath.sin(face))>.5;      // lying north-south: get on from the east or west side
  s.approach=along?{x:x+.85,y}:{x,y:y+.85};
 }
 PL.stations.push(s);
 return s;
}
/* Decoration only, drawn and not solid: a wall map, a sign, a flagpole, cable trays. */
function decor(PL     ,kind     ,x     ,y     ,extra     ){
 const d={kind,x:x+OX,y:y+OY,...(extra||{})};
 if(d.path)d.path=d.path.map((q     )=>[q[0]+OX,q[1]+OY,...q.slice(2)]);
 if(d.x1!=null)d.x1+=OX;if(d.y1!=null)d.y1+=OY;
 PL.decor.push(d);return d;
}
function road(sim     ,x0     ,y0     ,x1     ,y1     ,w     ,extra      ){const r={points:[[x0+OX,y0+OY],[x1+OX,y1+OY]],width:w||6,place:true,...(extra||{})};sim.roads.push(r);return r;}
/* A desk against a wall with its chair: the desk centred `back` from the wall line, the chair in front. */
function desk(sim     ,PL     ,room     ,x     ,y     ,face     ,opts      ){
 opts=opts||{};
 const along=Math.abs(CinderDMath.sin(face))>.5;          // facing north or south: the desk runs east-west
 const w=opts.w||1.4,d=opts.d||.7;
 prop(sim,PL,opts.kind||'desk',x,y,along?w:d,along?d:w,opts.h||.76,{room,face});
 const fx=CinderDMath.cos(face),fy=CinderDMath.sin(face);
 const sx=x-fx*(d/2+.48),sy=y-fy*(d/2+.48);
 decor(PL,'chair',sx,sy,{face});
 return station(PL,room,opts.station||'desk',sx,sy,face,opts.pose||'sit',{at:{x,y}});
}

/* ---- the base ----------------------------------------------------------------------------------------------

   An L of brick round a road: the headquarters block, the medical block and the quartermaster's store along the
   north; the barrack rooms, the cookhouse, the square and the generator across the middle; the workshop, the
   vehicle park and the construction yard to the south, and the gate. 160 by 120 metres inside a low wall with
   wire on it. A plan, not a generated map: a headquarters is a place you should learn the shape of. */
function buildBase(sim     ,a     ,spec     ){
 const PL=sim.place,rnd=rng(hash('base:'+(spec.seed||1)));
 const props=spec.props||{};
 /* The airbase 7.23: the compound stands at its origin on the airfield's map (LAYOUTS.base.origin), and a wall of its
    plan is put there as everything else is: its ends, and its gaps along it. */
 const O=LAYOUTS.base.origin||{x:0,y:0};
 originAt(O.x,O.y);PL.origin={x:OX,y:OY};PL.compound={x0:OX,y0:OY,x1:OX+160,y1:OY+120};
 const wall=(x1     ,y1     ,x2     ,y2     ,o     )=>{const hz=Math.abs(x2-x1)>=Math.abs(y2-y1);
  return a.wall(x1+OX,y1+OY,x2+OX,y2+OY,o&&o.gaps?{...o,gaps:o.gaps.map(([c,w]     )=>[c+(hz?OX:OY),w])}:o);};
 /* The wall and the gates: the main gate in the south wall, and (the airbase 7.23) a second in the east wall where the
    road across the top of the compound meets it, the way to the flight line and to the casualty pad. */
 const fence={material:'concrete',h:1.25,t:.3,hp:420};
 wall(2,2,158,2,fence);wall(2,2,2,118,fence);wall(158,2,158,118,{...fence,gaps:[[32,8]]});
 wall(2,118,158,118,{...fence,gaps:[[80,9]]});
 decor(PL,'wire',0,0,{path:[[2,2],[158,2],[158,28]]});decor(PL,'wire',0,0,{path:[[158,36],[158,118],[84.5,118]]});
 decor(PL,'wire',0,0,{path:[[75.5,118],[2,118],[2,2]]});
 decor(PL,'barrier',80,117.2,{w:8.4});decor(PL,'barrier',157.2,32,{w:7.4,turn:true});
 /* Roads and hard standing. */
 road(sim,80,120,80,31,7);road(sim,3,32,157,32,6);road(sim,3,60,157,60,6);
 road(sim,28,62,28,66,30);road(sim,83,84,88,84,12);road(sim,88,84,126,84,32);road(sim,88,47,126,47,18);
 road(sim,56,84,77,84,6);road(sim,64,86,64,104,6);road(sim,80,109,86,109,4);

 /* The headquarters block. */
 raise(sim,PL,{key:'hqblock',label:'Headquarters',x0:6,y0:4,x1:66,y1:28,kind:'office',material:'brick',
  rooms:[['ops','Operations room',6,4,26,15],['intel','Intelligence cell',26,4,38,15],['cyber','Cyber cell',38,4,50,15],
   ['oc','Company office',50,4,58,15],['duty','Duty officer',58,4,66,15],['corridor','Corridor',6,15,66,18,'corridor'],
   ['signals','Signals',6,18,22,28],['hall','Entrance hall',22,18,28,28],['briefing','Briefing room',28,18,40,28],
   ['orderly','Orderly room',40,18,56,28],['registry','Registry',56,18,66,28]],
  doors:[['v',6,16],['v',66,16],['h',15,16],['h',15,32],['h',15,44],['h',15,54],['h',15,62],
   ['h',18,14],['h',18,25],['h',18,34],['h',18,48],['h',18,61],['h',28,25,1.6]]},rnd);
 /* Operations: the map table, four desks along the north wall, the map board on the west wall. */
 prop(sim,PL,'maptable',16,10,4,2.4,.9,{room:'ops'});
 for(const [x,y,f] of [[16,8.2,SO],[16,11.8,N],[13.6,10,E],[18.4,10,W]])station(PL,'ops','table',x,y,f,'lean',{at:{x:16,y:10}});
 for(const x of [9,12,20,23])desk(sim,PL,'ops',x,5.15,N);
 decor(PL,'board',6.3,9.5,{face:E,w:4.5});station(PL,'ops','board',7.2,9.5,W,'stand');
 /* The keep 7.15: what the headquarters keeps on its walls and floors (places-fx.js draws the frames and sculptures,
    hall-art.ts the pictures). In the operations room the Vir drawn from the atlas, south of the table, and Watt's
    governor on a plinth in the corner. In the entrance hall the coal ship hung from the ceiling, the roll of honour and
    two pictures. Along the corridor a gallery between the doors. On the square the aviator. A wall's face is 0.17 m off
    its line (the walls are 0.3 thick). */
 decor(PL,'painting',10.6,14.83,{face:N,w:1.45,h:2.25,z:.5,art:'virmap',room:'ops'});
 prop(sim,PL,'plinth',24.7,14.1,.5,.5,1,{room:'ops',face:W});decor(PL,'governor',24.7,14.1,{z:1,face:W});
 decor(PL,'airship',25,23,{z:2.42,face:SO,L:2.6,ceil:2.88});
 decor(PL,'painting',22.17,21.2,{face:E,w:1.3,h:1.9,z:.6,art:'honour',room:'hall'});
 decor(PL,'painting',22.17,25.3,{face:E,w:1.5,h:1,z:1.1,art:'coalships',room:'hall'});
 decor(PL,'painting',27.83,23,{face:W,w:1,h:1.3,z:1,art:'founder',room:'hall'});
 for(const [x,art,w,h] of [[10.5,'vir',1.6,1],[24,'kite',1.6,1],[38,'governor',1.2,.9],[49,'winter',1.5,.95],[58,'engine',1.2,.9]])
  decor(PL,'painting',x,15.17,{face:SO,w,h,z:1.15,art,room:'corridor'});
 /* Intelligence: two desks, a table of reports, a board. */
 desk(sim,PL,'intel',29.5,5.15,N);desk(sim,PL,'intel',34.5,5.15,N);
 prop(sim,PL,'table',32,11,2.2,1.1,.76,{room:'intel'});
 station(PL,'intel','table',32,9.9,SO,'read',{at:{x:32,y:11}});station(PL,'intel','table',32,12.1,N,'read',{at:{x:32,y:11}});
 decor(PL,'board',37.7,9.5,{face:W,w:4});
 /* The cyber cell: built and wired, nobody posted to it. */
 decor(PL,'trunking',38,4,{x1:50,y1:15});decor(PL,'sign',44,15.25,{text:'CYBER CELL — NOT STOOD UP',face:SO});
 /* The company office, and the duty officer's, with his cot. */
 desk(sim,PL,'oc',54,6.2,SO,{w:1.6});
 desk(sim,PL,'duty',62,5.15,N);prop(sim,PL,'cot',64.6,10.5,.8,1.9,.45,{room:'duty',face:SO});
 station(PL,'duty','cot',64.6,10.5,N,'lie');
 /* Signals: three sets on the bench along the south wall, and a desk for the log. */
 for(const x of [9.5,13.5,17.5]){prop(sim,PL,'console',x,26.9,3,.7,.76,{room:'signals',face:SO});
  for(const dx of [-.7,.7]){decor(PL,'chair',x+dx,25.75,{face:SO});station(PL,'signals','console',x+dx,25.75,SO,'type',{at:{x:x+dx,y:26.9}});}}
 desk(sim,PL,'signals',19.5,18.85,N,{w:1.3});
 decor(PL,'antenna',14,4,{mast:false});
 /* The briefing room: chairs in rows and the board; the morning conference is held in it. */
 decor(PL,'board',34,18.3,{face:SO,w:4});prop(sim,PL,'lectern',34,19.7,.6,.5,1.15,{room:'briefing'});
 for(let r=0;r<3;r++)for(let k=0;k<6;k++){const x=30.6+k*1.3,y=22.2+r*1.5;decor(PL,'chair',x,y,{face:N});station(PL,'briefing','chair',x,y,N,'sit');}
 /* The orderly room: desks along the south wall and the cabinets. */
 for(const x of [43,47,51])desk(sim,PL,'orderly',x,26.85,SO);
 for(const y of [20,22,24])prop(sim,PL,'cabinet',55.3,y,.6,1,1.4,{room:'orderly'});
 for(const x of [58,60,62,64])prop(sim,PL,'cabinet',x,27.3,1,.6,1.5,{room:'registry'});
 station(PL,'registry','cabinet',60,26.2,SO,'stand');station(PL,'orderly','cabinet',54.4,22,E,'stand');

 /* The medical block: the ward, the treatment room, the store and the reception corridor. */
 raise(sim,PL,{key:'medblock',label:'Medical section',x0:72,y0:4,x1:104,y1:28,kind:'office',material:'brick',
  rooms:[['ward','Ward',72,4,94,22,'hall'],['treatment','Treatment room',94,4,104,14],['medstore','Medical store',94,14,104,22],
   ['reception','Reception',72,22,104,28,'corridor']],
  doors:[['h',22,83,1.6],['v',94,9],['h',22,99],['h',14,99],['h',28,80,1.8],['v',104,25]]},rnd);
 const beds     =[];
 for(const x of [74,76.2,78.4,80.6,82.8,85,87.2,89.4,91.6])beds.push([x,6,SO]);
 for(const x of [74,76.2,78.4,80.6,85,87.2,89.4,91.6])beds.push([x,20,N]);
 /* More wounded than beds: stretchers down the middle of the ward. */
 const want=Math.max(0,(props.patients||0)-beds.length);
 for(let i=0;i<Math.min(8,want);i++)beds.push([75+i*2.3,13,i%2?SO:N,true]);
 for(const [x,y,f,cot] of beds){
  prop(sim,PL,cot?'stretcher':'bed',x,y,.9,2,cot?.35:.55,{room:'ward',face:f});
  /* The patient lies with his head against the wall; the orderly stands at the side of the bed. */
  station(PL,'ward','bed',x,y,f===SO?N:SO,'lie',{at:{x,y},cot:!!cot});
  station(PL,'ward','bedside',x+.95,y+(f===SO?.3:-.3),W,'tend',{at:{x,y}});
 }
 prop(sim,PL,'bench',99,5.15,2.4,.7,.9,{room:'treatment'});station(PL,'treatment','bench',99,6.1,N,'work');
 prop(sim,PL,'couch',101.5,10.5,.8,2,.7,{room:'treatment'});station(PL,'treatment','bedside',100.4,10.5,E,'tend');
 desk(sim,PL,'medstore',97,15.15,N);for(const y of [16,18,20])prop(sim,PL,'cabinet',103.3,y,.6,1.2,1.6,{room:'medstore'});
 decor(PL,'redcross',88,28.3,{face:SO});

 /* The quartermaster's store: racks in the hall, the waiting loads in front of them, the counter, the office. */
 raise(sim,PL,{key:'qmblock',label:'Quartermaster',x0:110,y0:4,x1:154,y1:28,kind:'warehouse',material:'concrete',
  rooms:[['qmstore','Quartermaster\'s store',110,4,140,28,'hall'],['counter','Issue counter',140,4,154,16],['qmoffice','Quartermaster\'s office',140,16,154,28]],
  doors:[['h',28,125,3.2],['v',140,10],['h',16,147],['h',28,147,1.4],['v',154,10]]},rnd);
 for(const y of [8,12,16,20])for(const x of [118,132]){
  prop(sim,PL,'rack',x,y,10,.9,2.4,{room:'qmstore'});
  station(PL,'qmstore','rack',x-2,y+1.15,N,'work');station(PL,'qmstore','rack',x+2.5,y-1.15,SO,'work');
 }
 const crates=Math.min(16,props.crates||0);
 for(let i=0;i<crates;i++){const x=113+(i%8)*3.1,y=24.2+Math.floor(i/8)*2;prop(sim,PL,'crate',x,y,1.6,1.2,1.1,{room:'qmstore'});}
 if(crates)station(PL,'qmstore','crate',113+Math.min(7,crates-1)*3.1,26.3,N,'work');
 prop(sim,PL,'counter',147,8,8,.7,1.05,{room:'counter'});
 for(const x of [145,149])station(PL,'counter','counter',x,6.9,SO,'stand',{at:{x,y:8}});
 desk(sim,PL,'qmoffice',153.15,21,E);

 /* The barrack rooms: cots along both walls, a table between them. */
 raise(sim,PL,{key:'barracks',label:'Barrack rooms',x0:6,y0:38,x1:44,y1:56,kind:'apartment',material:'brick',
  rooms:[['dorm1','Barrack room one',6,38,25,56,'hall'],['dorm2','Barrack room two',25,38,44,56,'hall']],
  doors:[['h',38,15],['h',38,34],['v',25,47]]},rnd);
 for(const [room,x0,door] of [['dorm1',8,15],['dorm2',27,34]]       ){
  for(let k=0;k<8;k++){
   const x=x0+k*2.15;
   if(Math.abs(x-door)>1.4){prop(sim,PL,'cot',x,40.4,.8,1.9,.45,{room,face:SO});station(PL,room,'cot',x,40.4,N,'lie',{at:{x,y:40.4}});}
   prop(sim,PL,'cot',x,53.6,.8,1.9,.45,{room,face:N});station(PL,room,'cot',x,53.6,SO,'lie',{at:{x,y:53.6}});
  }
  const tx=x0+7.5;prop(sim,PL,'table',tx,47,3,1,.76,{room});
  for(const dx of [-1,0,1])for(const [dy,f] of [[-.95,SO],[.95,N]]){decor(PL,'stool',tx+dx,47+dy,{});station(PL,room,'mess',tx+dx,47+dy,f,'sit',{at:{x:tx+dx,y:47}});}
 }
 /* The cookhouse: the ranges in the kitchen, tables in the dining hall. */
 raise(sim,PL,{key:'cookhouse',label:'Cookhouse',x0:50,y0:38,x1:76,y1:56,kind:'office',material:'brick',
  rooms:[['kitchen','Kitchen',50,38,58,56],['dining','Dining hall',58,38,76,56,'hall']],
  doors:[['h',38,54],['h',38,67,1.6],['v',58,47]]},rnd);
 for(const y of [41,44,50,53]){prop(sim,PL,'range',51.2,y,.8,1.8,.92,{room:'kitchen',face:W});station(PL,'kitchen','range',52.25,y,W,'work');}
 prop(sim,PL,'table',55.6,49,1,2.4,.9,{room:'kitchen'});station(PL,'kitchen','range',54.5,49,E,'work');
 for(const x of [62,67,72])for(const y of [42.5,47,51.5]){
  prop(sim,PL,'table',x,y,2.4,.9,.75,{room:'dining'});
  for(const dx of [-.6,.6])for(const [dy,f] of [[-.85,SO],[.85,N]]){decor(PL,'stool',x+dx,y+dy,{});station(PL,'dining','dine',x+dx,y+dy,f,'eat',{at:{x:x+dx,y}});}
 }
 /* The square, the flag. */
 area(PL,'square','Parade square',88,38,126,56,'square');
 decor(PL,'flag',107,39.6,{h:9});
 prop(sim,PL,'plinth',92.5,41,1.3,1.3,1.6,{face:SO});decor(PL,'statue',92.5,41,{z:1.6,face:SO});
 for(let r=0;r<3;r++)for(let k=0;k<14;k++)station(PL,'square','rank',96.5+k*1.5,44+r*1.6,SO,'attention');
 station(PL,'square','instructor',107,50.5,N,'stand');
 /* The generator, which everything electric in the base runs on, and the mast. */
 raise(sim,PL,{key:'genshed',label:'Generator shed',x0:132,y0:38,x1:142,y1:46,kind:'house',material:'brick',
  rooms:[['genshed','Generator shed',132,38,142,46]],doors:[['h',38,137,1.6]]},rnd);
 const gen=prop(sim,PL,'generator',137,42.4,2.6,1.2,1.5,{room:'genshed'});
 station(PL,'genshed','generator',137,40.9,SO,'work');
 prop(sim,PL,'tank',146.5,42,1.6,3.6,1.7,{});
 decor(PL,'mast',151,44,{h:16});prop(sim,PL,'mastbase',151,44,.6,.6,.4,{});

 /* The workshop: three bays with wide doors, the benches, and on the blocks whatever the fitters have. */
 raise(sim,PL,{key:'workshop',label:'Workshop',x0:6,y0:66,x1:50,y1:96,kind:'warehouse',material:'concrete',
  rooms:[['workshop','Workshop',6,66,40,96,'hall'],['benchroom','Fitters\' benches',40,66,50,96]],
  doors:[['h',66,13,5],['h',66,23,5],['h',66,33,5],['v',40,81],['h',66,45,1.4]],windowEvery:5},rnd);
 const bays=[13,23,33],hulls=Math.min(3,props.hulls||0),broken=Math.min(3-hulls,props.broken||0);
 bays.forEach((x,i)=>{
  if(i<hulls){prop(sim,PL,'hull',x,80,3.2,6.4,1.9,{room:'workshop',z:.25,tag:'hull'});
   for(const [dx,f] of [[-2.3,E],[2.3,W]])station(PL,'workshop','hull',x+dx,78+(dx<0?0:3),f,'kneel',{at:{x,y:80}});}
  else if(i<hulls+broken){prop(sim,PL,'lorrybay',x,80,2.5,7.2,2.9,{room:'workshop',tag:'lorry'});
   station(PL,'workshop','hull',x,75.6,SO,'work',{at:{x,y:77}});station(PL,'workshop','hull',x+1.9,80,W,'kneel',{at:{x,y:80}});}
 });
 for(const y of [70,76,86,92]){prop(sim,PL,'bench',48.6,y,.8,3,.9,{room:'benchroom',face:E});station(PL,'benchroom','bench',47.6,y,E,'work',{at:{x:48.6,y}});}
 prop(sim,PL,'lathe',43,92,1.8,.8,1.3,{room:'benchroom'});station(PL,'benchroom','bench',43,93.1,N,'work');
 /* The transport office and the fuel point. */
 raise(sim,PL,{key:'mtoffice',label:'Transport office',x0:56,y0:68,x1:72,y1:76,kind:'office',material:'brick',
  rooms:[['mtoffice','Transport office',56,68,72,76]],doors:[['v',72,72]]},rnd);
 desk(sim,PL,'mtoffice',64,68.85,N);desk(sim,PL,'mtoffice',59,68.85,N);
 prop(sim,PL,'bowser',64,96,2.4,6,2.2,{tag:'fuel'});station(PL,'park','fuel',65.8,93.5,W,'work');
 /* The vehicle park. */
 area(PL,'park','Vehicle park',86,68,126,100,'park');
 PL.slots={lorry:[],vehicle:[]};
 for(let k=0;k<8;k++)PL.slots.lorry.push(at(92+k*4.2,73,{angle:SO}));
 for(let k=0;k<6;k++)PL.slots.vehicle.push(at(93+k*5.6,94,{angle:N}));
 /* The construction yard: timber, wire, sandbags. */
 area(PL,'yard','Construction yard',130,66,156,100,'yard');
 for(const x of [134,140,146])prop(sim,PL,'timber',x,71,4,1.4,1.2,{});
 for(const [x,y] of [[150,77],[152,77],[150,79.2],[152,79.2]])prop(sim,PL,'coil',x,y,1,1,.9,{});
 for(const [x,y] of [[135,85],[139,85],[143,85]])prop(sim,PL,'sandbags',x,y,2.2,1.4,.9,{});
 for(const [x,y,f] of [[134,73.4,N],[140,73.4,N],[146,73.4,N],[148.4,78,E],[135,86.9,N],[139,86.9,N],[143,83.1,SO]])station(PL,'yard','yard',x,y,f,'work');
 /* The gate. */
 raise(sim,PL,{key:'guardroom',label:'Guardroom',x0:86,y0:104,x1:96,y1:114,kind:'house',material:'brick',
  rooms:[['guardroom','Guardroom',86,104,96,114]],doors:[['v',86,109]]},rnd);
 desk(sim,PL,'guardroom',91,104.85,N);
 for(const x of [92.6,94.8])prop(sim,PL,'cot',x,111.5,.8,1.9,.45,{room:'guardroom',face:SO}),station(PL,'guardroom','cot',x,111.5,N,'lie',{approach:{x:x-.85,y:111.5}});
 area(PL,'gate','The gate',74,110,90,118,'gate');
 station(PL,'gate','post',85.4,116,SO,'sentry');
 PL.routes.perimeter=[{x:6,y:6},{x:154,y:6},{x:154,y:114},{x:96,y:116},{x:66,y:116},{x:6,y:114}].map(q=>at(q.x,q.y));
 /* The keep 7.15: the headquarters' own guard: a post outside its front door, another in the corridor beside the
    operations room's door, and the way round the block between its walls and the base's. */
 area(PL,'hqfront','Headquarters front',21,28,29,31,'outside');
 station(PL,'hqfront','hqpost',26.3,29.1,SO,'sentry');
 station(PL,'corridor','hqpost',17.3,15.65,SO,'sentry');
 PL.routes.hq=[{x:4.5,y:30.6},{x:67.6,y:30.6},{x:67.6,y:3},{x:4.5,y:3}].map(q=>at(q.x,q.y));
 PL.spots.gate=at(80,121,{face:SO});
 /* Trees in the corners. */
 sim.zones.push(at(150,111,{type:'grove',r:5.5}),at(9,109,{type:'grove',r:6}),at(150,58.5,{type:'grove',r:2.2}));
 PL.power={genset:at(137,42.4,{room:'genshed'}),floods:[at(107,66.8,{yaw:SO}),at(88,100,{yaw:-Math.PI/4}),at(80,113,{yaw:N}),at(107,57,{yaw:N}),at(150,32,{yaw:E})]};
 /* Which room each cell works in, and where its people eat and sleep. */
 PL.cells={ops:['ops','orderly','registry'],intel:['intel'],signals:['signals'],quarter:['qmstore','counter','qmoffice'],
  medical:['ward','treatment','medstore'],workshop:['workshop','benchroom','park'],cook:['kitchen'],sentry:['gate','guardroom']};
 PL.errands={ops:['signals','intel','orderly','oc','duty'],intel:['ops','signals'],signals:['ops','duty'],quarter:['park','workshop','qmoffice','counter'],
  medical:['medstore','orderly','qmstore'],workshop:['qmstore','park','mtoffice'],driver:['mtoffice','park','qmstore'],pioneer:['qmstore','workshop']};
 PL.sleep={staff:'dorm1',driver:'dorm2',pioneer:'dorm2',replacement:'dorm2',support:'dorm1',sentry:'guardroom',hqguard:'dorm2'};
 const out={sectors:[at(80,60,{name:'BASE'})],bases:[OX+80,OX+84]};
 /* The airbase 7.23: the airfield the compound stands beside, laid in the map's own figures (src/airbase.ts). */
 originAt(0,0);
 if(S.airbaseLay&&LAYOUTS.base.airfield!==false)S.airbaseLay(sim,PL,a,spec);
 /* The muster 7.25: the battalion's lines, the armoury, the range, the staging yard and the pickup zone
    (src/cantonment.ts), laid in the map's own figures after the field, whose rules they are sited by. */
 if(S.cantonmentLay&&LAYOUTS.base.cantonment!==false)S.cantonmentLay(sim,PL,a,spec);
 /* (The mayfly 7.348) whatever else has a plan to lay on the base (S.placeLays: the laboratory, src/laboratory.ts), after
    everything it must stand clear of. */
 if(S.placeLays)for(const f of S.placeLays)f(sim,PL,a,spec,'base');
 return out;
}

/* ---- the depot ---------------------------------------------------------------------------------------------

   The training establishment (academy.js): a square, the training wing with its classrooms, the course office,
   the range, the medical centre, the engineer park, the assault course, the lines and the cookhouse, inside a
   perimeter track that is the running route. 150 by 110 metres. */
function buildDepot(sim     ,a     ,spec     ){
 originAt(0,0);
 const PL=sim.place,rnd=rng(hash('depot:'+(spec.seed||1)));
 const fence={material:'concrete',h:1.25,t:.3,hp:420};
 a.wall(2,2,148,2,fence);a.wall(2,2,2,108,fence);a.wall(148,2,148,108,fence);a.wall(2,108,148,108,{...fence,gaps:[[110,9]]});
 decor(PL,'wire',0,0,{path:[[2,2],[148,2],[148,108],[114.5,108]]});decor(PL,'wire',0,0,{path:[[105.5,108],[2,108],[2,2]]});
 decor(PL,'barrier',110,107.2,{w:8.4});
 /* The perimeter track, which is a road; the roads in from the gate. */
 road(sim,7,7,143,7,4);road(sim,143,7,143,103,4);road(sim,143,103,7,103,4);road(sim,7,103,7,7,4);
 road(sim,110,110,110,66,6);road(sim,10,38,140,38,5);road(sim,10,66,140,66,5);
 road(sim,32,24,52,24,20);           // the square
 PL.routes.track=[{x:7,y:7},{x:143,y:7},{x:143,y:103},{x:7,y:103}];
 PL.routes.perimeter=PL.routes.track;
 area(PL,'square','Parade square',12,14,52,34,'square');
 for(let r=0;r<4;r++)for(let k=0;k<16;k++)station(PL,'square','rank',18+k*1.6,20+r*1.7,SO,'attention');
 station(PL,'square','instructor',30,29.5,N,'stand');station(PL,'square','instructor',22,29.5,N,'stand');
 decor(PL,'flag',32,15.5,{h:9});
 /* The training wing: three classrooms and the lecture room off a corridor. */
 raise(sim,PL,{key:'training',label:'Training wing',x0:56,y0:12,x1:96,y1:34,kind:'school',material:'brick',
  rooms:[['class1','Classroom one',56,12,69,22],['class2','Classroom two',69,12,82,22],['class3','Classroom three',82,12,96,22],
   ['twcorridor','Corridor',56,22,96,25,'corridor'],['lecture','Lecture room',56,25,80,34,'hall'],['trade','Trade room',80,25,96,34]],
  doors:[['v',56,23],['v',96,23],['h',22,62],['h',22,75],['h',22,89],['h',25,68,1.6],['h',25,88]]},rnd);
 for(const [room,x0] of [['class1',56],['class2',69],['class3',82]]       ){
  decor(PL,'board',x0+6.5,12.3,{face:SO,w:3.5});station(PL,room,'instructor',x0+6.5,13.8,SO,'stand');
  for(let r=0;r<3;r++)for(const dx of [2.6,5.2,7.8,10.4]){const x=x0+dx,y=15.8+r*1.9;
   prop(sim,PL,'desk',x,y,1,.55,.74,{room,face:N});decor(PL,'chair',x,y+.75,{face:N});station(PL,room,'class',x,y+.75,N,'sit',{at:{x,y}});}
 }
 decor(PL,'board',68,33.7,{face:N,w:4});station(PL,'lecture','instructor',68,32.2,N,'stand');
 for(let r=0;r<3;r++)for(let k=0;k<8;k++){const x=59.5+k*2.2,y=27.5+r*1.6;decor(PL,'chair',x,y,{face:SO});station(PL,'lecture','class',x,y,SO,'sit');}
 for(const [x,y] of [[84,28.5],[88,28.5],[92,28.5]]){prop(sim,PL,'bench',x,y,2.4,.8,.9,{room:'trade',face:SO});station(PL,'trade','class',x,y+1,N,'work',{at:{x,y}});station(PL,'trade','class',x,y-1,SO,'work',{at:{x,y}});}
 /* The course office and the staff room. */
 raise(sim,PL,{key:'courseoffice',label:'Course office',x0:102,y0:12,x1:124,y1:26,kind:'office',material:'brick',
  rooms:[['office','Course office',102,12,115,26],['staffroom','Staff room',115,12,124,26]],doors:[['h',26,108],['v',115,19],['h',26,120]]},rnd);
 for(const x of [105,109])desk(sim,PL,'office',x,12.85,N);desk(sim,PL,'office',113,19,E);
 for(const y of [14.5,17]){prop(sim,PL,'cot',122.6,y,1.9,.8,.45,{room:'staffroom',face:W});station(PL,'staffroom','cot',122.6,y,E,'lie',{approach:{x:122.6,y:y+.85}});}
 prop(sim,PL,'table',119,22,1.6,1,.76,{room:'staffroom'});station(PL,'staffroom','mess',119,23.1,N,'sit',{at:{x:119,y:22}});station(PL,'staffroom','mess',117.7,22,E,'sit',{at:{x:119,y:22}});
 /* The medical centre. */
 raise(sim,PL,{key:'depotmed',label:'Medical centre',x0:128,y0:12,x1:144,y1:26,kind:'office',material:'brick',
  rooms:[['medical','Medical centre',128,12,144,26]],doors:[['h',26,133]]},rnd);
 desk(sim,PL,'medical',140,12.85,N);prop(sim,PL,'couch',142.5,20,.8,2,.7,{room:'medical'});
 for(let k=0;k<5;k++){const x=130+k*1.5;decor(PL,'chair',x,24.6,{face:N});station(PL,'medical','wait',x,24.6,N,'sit');}
 decor(PL,'redcross',136,26.3,{face:SO});
 /* The range: firing points, the targets fifty metres off, the butts behind them. */
 area(PL,'range','The range',12,42,98,62,'range');
 for(let k=0;k<10;k++){const y=44+k*1.75;prop(sim,PL,'sandbags',15.4,y,.6,1.2,.35,{});station(PL,'range','firing',17.2,y,E,'prone',{armed:true});
  prop(sim,PL,'target',70,y,.1,.8,1.7,{});}
 prop(sim,PL,'butts',74,52,3,20,2.6,{material:'sand'});
 station(PL,'range','instructor',20,62.6,N,'stand');station(PL,'range','instructor',20,41.4,SO,'stand');
 /* The engineer park. */
 area(PL,'engineer','Engineer park',104,42,144,62,'yard');
 for(const [x,y] of [[108,46],[114,46],[120,46]])prop(sim,PL,'timber',x,y,4,1.4,1.2,{});
 prop(sim,PL,'bridge',128,54,10,3,1.1,{material:'steel'});
 for(const [x,y,f] of [[108,48,N],[114,48,N],[120,48,N],[124,52,E],[132,52,W],[128,51.4,SO],[128,56.6,N],[138,48,W]])station(PL,'engineer','work',x,y,f,'kneel');
 /* The assault course: a wall, a net, logs, a beam, low wire; once round. */
 area(PL,'assault','Assault course',12,70,98,86,'outside');
 const obs=[['wall6',24,77,.3,4,1.8],['net',36,77,.2,4,2.6],['logs',48,77,1.2,4,.7],['beam',60,77,4,.3,1.2],['wirecrawl',72,77,4,4,.45],['wall6',84,77,.3,4,1.4]];
 for(const [k,x,y,w,d,h] of obs){const o=prop(sim,PL,k,x,y,w,d,h,{material:k==='net'||k==='wirecrawl'?'steel':'wood'});o.course=true;}
 PL.routes.assault=[{x:14,y:74},{x:22,y:74},{x:26,y:74},{x:34,y:74},{x:38,y:74},{x:46,y:74},{x:50,y:74},{x:96,y:74},{x:96,y:83},{x:14,y:83}];
 for(let k=0;k<8;k++)station(PL,'assault','start',16+k*1.2,84.5,E,'stand');
 /* The lines and the cookhouse. */
 raise(sim,PL,{key:'lines',label:'The lines',x0:14,y0:88,x1:60,y1:104,kind:'apartment',material:'brick',
  rooms:[['lines1','Barrack room one',14,88,37,104,'hall'],['lines2','Barrack room two',37,88,60,104,'hall']],
  doors:[['h',88,25],['h',88,48],['v',37,96]]},rnd);
 for(const [room,x0,door] of [['lines1',16,25],['lines2',39,48]]       ){
  for(let k=0;k<10;k++){const x=x0+k*2.1;
   if(Math.abs(x-door)>1.4){prop(sim,PL,'cot',x,90.4,.8,1.9,.45,{room,face:SO});station(PL,room,'cot',x,90.4,N,'lie');}
   prop(sim,PL,'cot',x,101.6,.8,1.9,.45,{room,face:N});station(PL,room,'cot',x,101.6,SO,'lie');}
  const tx=x0+9.5;prop(sim,PL,'table',tx,96,4,1,.76,{room});
  for(const dx of [-1.4,0,1.4])for(const [dy,f] of [[-.95,SO],[.95,N]]){decor(PL,'stool',tx+dx,96+dy,{});station(PL,room,'mess',tx+dx,96+dy,f,'sit',{at:{x:tx+dx,y:96}});}
 }
 raise(sim,PL,{key:'depotcook',label:'Cookhouse',x0:66,y0:88,x1:92,y1:104,kind:'office',material:'brick',
  rooms:[['kitchen','Kitchen',66,88,73,104],['dining','Dining hall',73,88,92,104,'hall']],doors:[['h',88,70],['h',88,82,1.6],['v',73,96]]},rnd);
 for(const y of [91,94,100]){prop(sim,PL,'range',67.2,y,.8,1.8,.92,{room:'kitchen',face:W});station(PL,'kitchen','range',68.25,y,W,'work');}
 for(const x of [77,82,87])for(const y of [92,96.5,101]){
  prop(sim,PL,'table',x,y,2.4,.9,.75,{room:'dining'});
  for(const dx of [-.6,.6])for(const [dy,f] of [[-.85,SO],[.85,N]]){decor(PL,'stool',x+dx,y+dy,{});station(PL,'dining','dine',x+dx,y+dy,f,'eat',{at:{x:x+dx,y}});}
 }
 /* The gate. */
 raise(sim,PL,{key:'depotguard',label:'Guardroom',x0:118,y0:94,x1:128,y1:104,kind:'house',material:'brick',rooms:[['guardroom','Guardroom',118,94,128,104]],doors:[['v',118,99]]},rnd);
 desk(sim,PL,'guardroom',123,94.85,N);
 area(PL,'gate','Main gate',100,90,116,108,'gate');
 for(let k=0;k<6;k++)station(PL,'gate','muster',103+k*1.4,96,SO,'stand');
 station(PL,'gate','post',115.4,106,SO,'sentry');
 sim.zones.push({type:'grove',x:140,y:80,r:5},{type:'grove',x:8,y:60,r:3});
 PL.power={genset:{x:140,y:30},floods:[{x:52,y:42,yaw:E},{x:110,y:92,yaw:N}]};
 prop(sim,PL,'generator',140,30,2.6,1.2,1.5,{});
 PL.cells={};PL.errands={};
 PL.sleep={candidate:'lines1',instructor:'staffroom',staff:'staffroom'};
 return{sectors:[{name:'DEPOT',x:75,y:55}],bases:[75,78]};
}

/* ---- the Wing ------------------------------------------------------------------------------------------------

   The special forces' school (selection.js): the hills to the west, the woods to the north-east, and in the
   south-east the lines, the detachments' building, the staff's office, the killing house, the demolitions range,
   the shed and the gate. 180 by 140 metres, and most of it is the ground the course is walked over. */
function buildWing(sim     ,a     ,spec     ){
 originAt(0,0);
 const PL=sim.place,rnd=rng(hash('wing:'+(spec.seed||1)));
 /* The hills, and the way over them. */
 sim.relief.push({x:36,y:42,r:44,h:16},{x:62,y:30,r:30,h:10},{x:30,y:84,r:30,h:9});
 PL.routes.hills=[{x:12,y:118},{x:22,y:62},{x:36,y:42},{x:62,y:30},{x:84,y:46},{x:48,y:70},{x:30,y:84},{x:20,y:112}];
 area(PL,'hills','The hills',4,8,90,124,'hills');
 /* The woods, and a patrol route through them. */
 sim.zones.push({type:'grove',x:132,y:28,r:22},{type:'grove',x:160,y:44,r:14},{type:'grove',x:116,y:54,r:12});
 PL.routes.woods=[{x:110,y:12},{x:150,y:16},{x:168,y:40},{x:140,y:52},{x:116,y:46},{x:126,y:26}];
 area(PL,'woods','The woods',100,6,176,64,'woods');
 road(sim,96,138,96,74,5);road(sim,96,74,176,74,5);road(sim,8,128,96,128,4);
 /* The lines. */
 raise(sim,PL,{key:'winglines',label:'The lines',x0:104,y0:80,x1:132,y1:94,kind:'apartment',material:'brick',
  rooms:[['lines','The lines',104,80,132,94,'hall']],doors:[['h',80,118]]},rnd);
 for(let k=0;k<11;k++){const x=106+k*2.3;
  if(Math.abs(x-118)>1.4){prop(sim,PL,'cot',x,82.4,.8,1.9,.45,{room:'lines',face:SO});station(PL,'lines','cot',x,82.4,N,'lie');}
  prop(sim,PL,'cot',x,91.6,.8,1.9,.45,{room:'lines',face:N});station(PL,'lines','cot',x,91.6,SO,'lie');}
 prop(sim,PL,'table',118,87,4,1,.76,{room:'lines'});
 for(const dx of [-1.4,0,1.4])for(const [dy,f] of [[-.95,SO],[.95,N]]){decor(PL,'stool',118+dx,87+dy,{});station(PL,'lines','mess',118+dx,87+dy,f,'sit',{at:{x:118+dx,y:87}});}
 /* The detachments' building: the planning room and the kit store. */
 raise(sim,PL,{key:'detachments',label:'The detachments',x0:138,y0:80,x1:170,y1:96,kind:'office',material:'concrete',
  rooms:[['planning','Planning room',138,80,156,96],['kitstore','Kit store',156,80,170,96]],doors:[['h',80,147],['v',156,88],['h',80,163]]},rnd);
 prop(sim,PL,'maptable',147,88,4,2.4,.9,{room:'planning'});
 for(const [x,y,f] of [[147,86.2,SO],[147,89.8,N],[144.6,88,E],[149.4,88,W]])station(PL,'planning','table',x,y,f,'lean',{at:{x:147,y:88}});
 decor(PL,'board',138.3,88,{face:E,w:5});
 for(const y of [83,87,91]){prop(sim,PL,'rack',166,y,6,.9,2.2,{room:'kitstore'});station(PL,'kitstore','rack',163,y+1.2,N,'work');}
 /* The staff. */
 raise(sim,PL,{key:'wingoffice',label:'The staff',x0:104,y0:100,x1:122,y1:110,kind:'office',material:'brick',
  rooms:[['office','Directing staff',104,100,122,110]],doors:[['h',100,113]]},rnd);
 for(const x of [107,111])desk(sim,PL,'office',x,109.15,SO);
 for(const y of [103,106]){prop(sim,PL,'cot',120.6,y,1.9,.8,.45,{room:'office',face:W});station(PL,'office','cot',120.6,y,E,'lie',{approach:{x:120.6,y:y+.85}});}
 /* The killing house: five rooms, three ways in. */
 raise(sim,PL,{key:'house',label:'The killing house',x0:128,y0:102,x1:152,y1:120,kind:'house',material:'concrete',windowEvery:4.5,
  rooms:[['house1','Killing house: hall',128,102,138,111],['house2','Killing house: front room',138,102,152,111],['house3','Killing house: back room',128,111,136,120],
   ['house4','Killing house: kitchen',136,111,144,120],['house5','Killing house: stair',144,111,152,120]],
  doors:[['h',102,133],['v',152,106],['h',120,148],['v',138,106],['h',111,132],['h',111,140],['h',111,148],['v',136,116],['v',144,116]]},rnd);
 PL.routes.house=[{x:133,y:98},{x:133,y:106},{x:140,y:106},{x:148,y:106},{x:148,y:114},{x:140,y:116},{x:132,y:116},{x:132,y:107},{x:133,y:98}];
 for(const [x,y] of [[134,104.5],[147,108],[131,118],[141,113.5],[149,117]])prop(sim,PL,'target',x,y,.6,.1,1.7,{});
 /* The demolitions range. */
 area(PL,'demolitions','Demolitions range',58,100,94,124,'outside');
 prop(sim,PL,'sandbags',70,112,8,1.4,1.4,{});prop(sim,PL,'sandbags',66.6,108.7,1.4,5,1.4,{});prop(sim,PL,'post',86,106,.3,.3,1.8,{});
 for(const [x,y,f] of [[70,113.6,N],[72,113.6,N],[68,113.6,N],[86,107.3,N],[84.7,106,E]])station(PL,'demolitions','work',x,y,f,'kneel');
 /* The training area, and the stalk across it. */
 area(PL,'area','The training area',100,124,176,138,'outside');
 PL.routes.stalk=[{x:174,y:134},{x:150,y:131},{x:126,y:135},{x:104,y:131}];
 /* The shed. */
 raise(sim,PL,{key:'shed',label:'The shed',x0:156,y0:100,x1:166,y1:110,kind:'house',material:'wood',rooms:[['shed','The shed',156,100,166,110]],doors:[['h',100,161]],windows:false},rnd);
 for(let k=0;k<4;k++){const x=158+k*2;decor(PL,'chair',x,107,{face:N});station(PL,'shed','chair',x,107,N,'sit');}
 /* Waiting for a course, at the gate. */
 area(PL,'gate','Waiting for a course',86,128,106,138,'gate');
 for(let k=0;k<8;k++)station(PL,'gate','muster',89+k*1.6,131,N,'stand');
 /* The guard's: a post where the road comes in, and the way round the camp. */
 station(PL,'gate','post',98.6,134,SO,'sentry');
 PL.routes.perimeter=[{x:100,y:77},{x:174,y:77},{x:174,y:122},{x:100,y:122}];
 PL.power={genset:{x:136,y:76},floods:[{x:140,y:98,yaw:SO}]};
 prop(sim,PL,'generator',136,76.6,2.6,1.2,1.5,{});
 PL.cells={};PL.errands={};
 PL.sleep={operator:'lines',course:'lines',waiting:'lines',ds:'office',staff:'office'};
 return{sectors:[{name:'THE WING',x:120,y:90}],bases:[120,124]};
}

/* ---- the layouts, registered with the compact maps (compact-maps.js) ------------------------------------- */

/* The airbase 7.23: the base's map is the airfield's, 2.4 km by 1.3, with the compound (still 160 by 120 m inside its
   wall) standing at `origin` on it; `gen` is the size the generator is asked for before the plan replaces its map (it
   makes the men; a 2.4 km map made only to be thrown away would be a wait for nothing). */
const LAYOUTS     ={
 base:{key:'place-base',label:'The base',w:2400,h:1300,origin:{x:760,y:880},gen:160,build:buildBase,biome:null},
 depot:{key:'place-depot',label:'The depot',w:150,h:110,build:buildDepot,biome:null},
 wing:{key:'place-wing',label:'The Wing',w:180,h:140,build:buildWing,biome:null}
};
S.placeLayouts=LAYOUTS;
/* The airbase 7.23: the authoring kit, for a plan written in another file (src/airbase.ts lays the airfield with the
   same hands that laid the compound). */
S.placeKit={raise,area,prop,station,decor,road,desk,originAt,at,hash,rng,N,SO,E,W};
for(const L of Object.values     (LAYOUTS)){
 if(!S.compactLayouts)break;
 S.compactLayouts[L.key]={key:L.key,label:L.label,w:L.w,h:L.h,squads:14,men:8,vehicles:0,hidden:true,place:true,
  note:'A look, not a fight.',build(sim     ,a     ){const spec=(S.settings&&S.settings.place)||{};return L.build(sim,a,spec);}};
}

/* ---- the people of a place, from the campaign ----------------------------------------------------------------

   Pure: what the campaign says is there this week. The battle side (below) gives each of them a man. */
const C=root.CinderCampaign;
function basePeople(c     ){
 const out=[];
 const st=C.staffSync?C.staffSync(c):null;
 const W=C.staffWeek?C.staffWeek(c):null;
 if(st)for(const p of st.people){
  const kind=p.cell==='cook'?'cook':p.cell==='sentry'?'sentry':'staff';
  out.push({pid:'s:'+p.id,name:p.name,campaignId:p.campaignId,portraitKey:p.campaignId?null:'staff:'+p.id+':'+p.name,kind,cell:p.cell,
   trade:p.trade,task:p.task||'',hours:p.plannedHours||p.hours||63,fatigue:p.fatigue||0,source:p.source,
   aptitude:p.cell&&C.staffModel&&C.staffModel.cells[p.cell]?null:null});
 }
 /* The wounded, by name, in the ward. */
 for(const man of c.roster){
  if(man.state!=='WOUNDED')continue;
  out.push({pid:'w:'+man.id,name:man.name,campaignId:man.id,kind:'patient',
   task:man.invalided?'invalided: waiting to go home':'wounded: '+man.outFor+' week'+(man.outFor===1?'':'s')+' to go',severity:man.outFor});
 }
 /* The drivers: a man to each lorry the company runs. */
 const fleet=c.transport?Object.values     (c.transport.fleet).reduce((a,b)=>a+b,0):0;
 const r=rng(hash('drivers:'+c.seed));
 const N=root.CinderNames,taken=new Set(c.roster.map((m     )=>m.name));
 for(let i=0;i<Math.min(8,fleet       );i++){
  let name='Driver '+(i+1);
  try{name=N&&N.personFor&&N.cultureOf?N.personFor(N.cultureOf(c),r,taken).name:N&&N.fullName?N.fullName(r,taken):name;}catch(e){}
  taken.add(name);
  out.push({pid:'d:'+i,name,campaignId:null,portraitKey:'driver:'+c.seed+':'+i+':'+name,kind:'driver',task:'driving the forward run',index:i});
 }
 /* The keep 7.15: the headquarters' quarter guard, nine men in three reliefs of three (placeWant), named as the
    drivers are. */
 for(let i=0;i<9;i++){
  let name='Guard '+(i+1);
  try{name=N&&N.personFor&&N.cultureOf?N.personFor(N.cultureOf(c),r,taken).name:N&&N.fullName?N.fullName(r,taken):name;}catch(e){}
  taken.add(name);
  out.push({pid:'h:'+i,name,campaignId:null,portraitKey:'hqguard:'+c.seed+':'+i+':'+name,kind:'hqguard',task:'the headquarters guard',index:i});
 }
 /* Replacements on the square: the unposted. */
 const orbat=C.orbatOf?C.orbatOf(c):null;
 const depot=orbat?orbat.sections.find((s     )=>s.type==='depot'):null;
 for(const id of (depot?depot.members:[]).slice(0,24)){
  const man=c.roster.find((s     )=>s.id===id);if(!man||man.state!=='FIT'||man.hq)continue;
  out.push({pid:'r:'+man.id,name:man.name,campaignId:man.id,kind:'replacement',task:'waiting to be posted to a section'});
 }
 /* Pioneers back for the working party when something is being built. */
 if(c.works&&c.works.projects&&c.works.projects.length){
  const eng=c.roster.filter((s     )=>s.state==='FIT'&&s.role==='ENGINEER'&&!s.hq).slice(0,3);
  for(const man of eng)out.push({pid:'e:'+man.id,name:man.name,campaignId:man.id,kind:'pioneer',task:'working on '+c.works.projects[0].label.toLowerCase()});
 }
 /* The airbase 7.23: the field's own people (src/airbase.ts), named as the drivers and the guard are. */
 if(S.airbasePeople&&LAYOUTS.base.airfield!==false){
  const named=(fallback     )=>{let name=fallback;
   try{name=N&&N.personFor&&N.cultureOf?N.personFor(N.cultureOf(c),r,taken).name:N&&N.fullName?N.fullName(r,taken):name;}catch(e){}
   taken.add(name);return name;};
  for(const q of S.airbasePeople(c,named))out.push({campaignId:null,portraitKey:q.kind+':'+c.seed+':'+q.index+':'+q.name,...q});
 }
 /* (The mayfly 7.348) the people of whatever else stands on the base (S.placePeopleMore: the laboratory's), named as
    the drivers are. */
 if(S.placePeopleMore){
  const named=(fallback     )=>{let name=fallback;
   try{name=N&&N.personFor&&N.cultureOf?N.personFor(N.cultureOf(c),r,taken).name:N&&N.fullName?N.fullName(r,taken):name;}catch(e){}
   taken.add(name);return name;};
  for(const f of S.placePeopleMore)for(const q of f(c,named,'base'))out.push({campaignId:null,portraitKey:q.kind+':'+c.seed+':'+q.index+':'+q.name,...q});
 }
 return out.slice(0,PLACE.maxPeople);
}
/* The depot's people: the candidates at the week's period, where academy.js's own scene puts them, and the
   instructors with the course they are running. */
function depotPeople(c     ){
 const out       =[];
 const scene=C.academyScene?C.academyScene(c):null;
 if(!scene)return out;
 for(const p of scene.people){
  if(p.staff){out.push({pid:'i:'+p.id,name:p.name,campaignId:null,portraitKey:'depot:'+p.id+':'+p.name,kind:'instructor',area:p.where,task:p.doing,event:p.event});continue;}
  out.push({pid:'c:'+p.id,name:p.name,campaignId:null,portraitKey:'cand:'+p.id+':'+p.name,kind:'candidate',area:p.where,posture:p.posture,task:p.doing,
   course:p.courseName,week:p.week,event:p.event});
 }
 /* A guard on the gate and a cook in the kitchen: the depot has them, and the scene does not. */
 out.push({pid:'g:0',name:'The depot guard',campaignId:null,kind:'sentry',task:'on the gate',index:0});
 return out.slice(0,PLACE.maxPeople);
}
/* The Wing's people: the men on selection and continuation, the operators between tasks, the directing staff,
   the men waiting for a course (selection.js's scene). */
function wingPeople(c     ){
 const out       =[];
 const scene=C.wingScene?C.wingScene(c):null;
 if(!scene)return out;
 for(const p of scene.people){
  const kind=p.kind==='staff'?'ds':p.kind==='operator'?'operator':p.kind==='waiting'?'waiting':'course';
  out.push({pid:'w:'+p.id,name:p.name,campaignId:/^c\d+$/.test(String(p.id))?p.id:null,portraitKey:'wing:'+p.id+':'+p.name,kind,area:p.where,posture:p.posture,
   task:p.doing,course:p.course||null,week:p.week||null,detachment:p.detachment||null});
 }
 /* A guard on the gate: the Wing has one, as the depot has, and the scene does not. */
 out.push({pid:'g:0',name:'The Wing guard',campaignId:null,kind:'sentry',task:'on the gate',index:0});
 return out.slice(0,PLACE.maxPeople);
}

function baseProps(c     ){
 const fleet=c.transport?Object.values     (c.transport.fleet).reduce((a,b)=>a+b,0):0;
 const broken=c.transport?Object.values     (c.transport.broken).reduce((a,b)=>a+b,0):0;
 const st=C.staffOf?C.staffOf(c):null;
 return{patients:c.roster.filter((s     )=>s.state==='WOUNDED').length,
  hulls:Math.min(3,c.vehicleWrecks||0),broken:Math.min(3,broken       ),lorries:Math.min(8,fleet       ),vehicles:Math.min(6,c.vehicles||0),
  crates:Math.min(16,Math.round(C.tonnageOf&&c.transport?C.tonnageOf(c.transport.railhead):0)),
  repair:st&&st.repair?Math.round(st.repair.progress/((C.staffModel&&C.staffModel.workshop.vehicleRepair)||240)*100):null,
  /* The keep 7.15: the company's dead, for the roll of honour in the hall (hall-art.ts) */
  fallen:c.roster.filter((s     )=>s.state==='DEAD').slice(-60).map((s     )=>({name:s.name,rank:s.rank||''}))};
}
/* What the battle is handed for a look round the base, or the depot, or the Wing. */
function placeSettings(c     ,key     ,opts     ){
 opts=opts||{};
 key=LAYOUTS[key]?key:'base';
 const L=LAYOUTS[key];
 const season=C.theatreSeason?C.theatreSeason(c):null;
 const biome=season?(season.biome==='ashen'?'summer':season.biome):'woodland';
 const people=key==='base'?basePeople(c):key==='depot'?depotPeople(c):wingPeople(c);
 const props=key==='base'?baseProps(c):{};
 const hour=opts.hour??10;
 const own=(c.factions||['coalition'])[0];
 const W=C.staffWeek?C.staffWeek(c):null;
 return{mode:'skirmish',scenario:'none',compactLayout:L.key,squads:14,mapSize:L.gen||L.w,
  timeOfDay:hour>=6.2&&hour<19.4?'day':hour>=19.4&&hour<20.6||hour>=5.2&&hour<6.2?'dusk':'night',
  weather:'CLEAR',lighting:'natural',biome,environment:'barren',armour:'none',transport:'none',fireSupport:'none',obstacles:'none',
  fires:'off',trees:'seeded',power:0,grid:'intact',drones:0,factions:[own,own],aftermath:false,registeredFire:'off',
  /* (the muster 7.25: the battalion that garrisons the base is on its own roll, src/battalion.ts, made into its own
     sections by battalionSetup rather than poured into the last section the generator made) */
  place:{key,seed:(c.seed^(c.operation||0)*2654435761)>>>0,hour,people,props,week:c.operation||0,name:c.name||'',own,
   battalion:key==='base'&&S.battalionRoll&&L.cantonment!==false?S.battalionRoll(c):null,
   weekKind:W?W.kind:'hold',loads:W?Object.fromEntries(Object.entries     (W.cells).map(([k,v])=>[k,v.load])):{}}};
}
if(C){C.placeSettings=placeSettings;C.placePeople=(c     ,key     )=>key==='base'?basePeople(c):key==='depot'?depotPeople(c):key==='wing'?wingPeople(c):[];C.placeModel=PLACE;}
S.placeSettings=placeSettings;

/* ---- the battle side ---------------------------------------------------------------------------------- */

const baseSetup=P.setup,baseStep=P.step,baseThink=P.thinkUnit,basePace=P.choosePace,baseLux=P.ambientLux,
 baseResolve=P.resolveObjectives,baseBreak=P.checkBreakOff,baseCulm=P.checkCulmination,baseAfter=P.aftermathApplies,
 baseBuildPower=P.buildPower,baseRoomDiscipline=P.roomDiscipline,baseShootOut=P.shootOutLights,baseReorg=P.reorganiseForce,
 baseBodyWant=P.bodyWant;

/* The compact layout runs inside the base setup and needs somewhere to write: the place is made first. */
P.setup=function(){
 const spec=S.settings&&S.settings.place;
 if(spec&&LAYOUTS[spec.key])this.place={key:spec.key,spec,rooms:{},stations:[],props:[],decor:[],routes:{},spots:{},slots:null,cells:{},errands:{},sleep:{},people:[],
  clock:spec.hour??10,speed:PLACE.speed,minute:-1,day:0};
 const r=baseSetup.apply(this,arguments);
 if(this.place)this.placeSetup();
 return r;
};

P.placeSetup=function(){
 const PL=this.place,spec=PL.spec;
 this.operationLimit=1e9;
 for(const p of this.sectors||[])p.hidden=true;
 this.sectors=[];
 /* Nobody of the other side, and none of the generated vehicles: the company's own go on the park. */
 for(const u of this.units)if(u.team!==0){u.alive=false;u.dead=false;u.editorRemoved=true;u.unmanned=true;}
 this.vehicles=[];this.transports=[];this.tank=null;
 const mine=this.units.filter((u     )=>u.team===0&&!u.editorRemoved);
 /* More people than the generator made men: the rest are made, into the last section, at the gate. */
 const want=Math.min(PLACE.maxPeople,(spec.people||[]).length);
 if(want>mine.length&&this.newInfantry&&mine.length){
  const squad=mine[mine.length-1].squad,at=(this.place.spots.gate)||{x:this.map.w/2,y:this.map.h/2};
  for(let i=mine.length;i<want;i++){const u=this.newInfantry(0,'RIFLE',squad,{x:at.x,y:Math.min(this.map.h-4,at.y)});this.ensurePerson?.(u);mine.push(u);}
  const sq=this.squads.find((q     )=>q.key===squad);if(sq)sq.initial=this.units.filter((u     )=>u.squad===squad).length;
  if(this.refreshCommandStructure&&this.commandNet)this.refreshCommandStructure();else this.resetCommandNet?.();
 }
 const people=(spec.people||[]).slice(0,mine.length);
 for(let i=people.length;i<mine.length;i++){const u=mine[i];u.alive=false;u.dead=false;u.editorRemoved=true;u.unmanned=true;}
 /* The first man of each cell is its chief: he goes to the morning conference. */
 const chiefs=new Set(),count     ={};
 for(const p of people){
  if(p.kind==='staff'&&p.cell&&!chiefs.has(p.cell)){chiefs.add(p.cell);p.chief=true;}
  /* Each man's place among the men of his kind: the sentries' rota is by it. */
  if(p.index==null)p.index=count[p.kind]=(count[p.kind]??-1)+1;
 }
 PL.people=people.map((p     ,i     )=>{
  const u=mine[i];
  const per=this.ensurePerson?this.ensurePerson(u):null;
  /* (8 Dec 2026) He is the place's man, so his own dice (heart, voice and the rest, keyed by nameKey ?? name) go with the
     name the place knows him by, as his face and talent go with his portrait key. The name this battle's made-up man was
     dealt (factions.ts keeps it as nameKey while the roll of names is on) is not his: kept, it gave him that man's heart
     and voice, another in every battle, and with the roll off his own. */
  if(per){per.name=p.name;per.nameKey=undefined;if(p.portraitKey)per.portraitKey=p.portraitKey;else if(p.campaignId&&C&&C.portraitKey){const man=null;void man;}
   per.campaignId=p.campaignId||null;per.decision=p.task||'';per.state='Settled';}
  u.placePid=p.pid;u.campaignId=p.campaignId||undefined;
  u.manual=true;u.roe='hold';u.path=[];u.goal=null;u.posture='stand';u.stanceOrder='stand';u.pace='walk';
  /* Indoors, out of fighting order: no rifle, no helmet, no webbing — except the sentries. */
  const armed=p.kind==='sentry'||p.kind==='hqguard'||p.kind==='airguard';
  u.routine={pose:'walk',unarmed:!armed,dress:p.kind==='patient'?'ward':armed?null:S.airbaseDress&&S.airbaseDress[p.kind]||'barracks',face:0};
  u.fatigue=Math.min(.6,(p.fatigue||0)*.8);
  return{...p,unit:u.id,state:'new',station:null,goal:null,want:null,wantKey:'',nextThink:0,tries:0,held:null,reroutes:0,route:null,ri:0,pathRef:null,errand:null,
   seed:hash(p.pid+':'+(spec.seed||0)),nightDuty:false};
 });
 /* Who keeps the night watch, a different man each night. */
 this.placeRota();
 /* The company's lorries and vehicles on the park. */
 const P2=spec.props||{};
 if(PL.slots){
  const lorries=Math.min(PL.slots.lorry.length,P2.lorries||0);
  for(let i=0;i<lorries;i++){const s=PL.slots.lorry[i];const v=this.makeVehicle?this.makeVehicle(0,'lorry',{x:s.x,y:s.y,angle:s.angle},'lorry-'+i):null;if(v){v.placeHeld=true;v.placeSlot=s;}}
  const vehicles=Math.min(PL.slots.vehicle.length,P2.vehicles||0);
  for(let i=0;i<vehicles;i++){const s=PL.slots.vehicle[i];const cls=i%2?'utility':'carrier';
   const v=this.makeVehicle?this.makeVehicle(0,cls,{x:s.x,y:s.y,angle:s.angle},'vehicle-'+i):null;if(v){v.placeHeld=true;v.placeSlot=s;v.turretAngle=s.angle;}}
  /* The airbase 7.23: nobody is in a vehicle nobody got into. The battle gives every vehicle a crew and a seat full
     of passengers of its own making (armor.js, occupants.js), which is right for one that has just driven up and
     wrong for one stood on a park: the base's stand empty, and go nowhere until a man takes the wheel. */
  for(const v of this.vehicles)if(v.placeHeld)this.placeEmpty(v);
  /* Lorries at the park have a place beside the cab for their driver. */
  for(const v of this.vehicles)if(v.vehicleClass==='lorry'){const a=v.angle||0;
   station(PL,'park','lorry',v.x+CinderDMath.cos(a)*2.6-CinderDMath.sin(a)*1.75,v.y+CinderDMath.sin(a)*2.6+CinderDMath.cos(a)*1.75,a+Math.PI/2,'work',{vehicle:v.id});}
 }
 /* The muster 7.25: the battalion on the base's roll (src/battalion.ts), its men made in their own sections and added
    to the place's people, its transport stood empty on its own park. */
 if(this.battalionSetup&&PL.lines)this.battalionSetup();
 /* The airbase 7.23: the field's aircraft on their stands and pads, and the day's flying, before the men are placed
    (a pilot's first thought is of his aircraft). */
 if(this.airbaseSetup&&PL.field)this.airbaseSetup();
 /* Put each man somewhere sensible to start: where his first thought would send him, already there. */
 const hour=PL.clock;
 for(const p of PL.people){
  const u=this.unitById(p.unit);
  const want=this.placeWant(p,hour);
  const at=this.placeResolve(p,want);
  if(at){u.x=at.x;u.y=at.y;p.station=at.station||null;if(at.station)at.station.busy=p.pid;p.want=want;p.wantKey=want.key;
   if(at.station||!want.route)this.placeArrive(p,at,want);
   else{p.route=PL.routes[want.route]||null;p.state=p.route?'route':'there';u.intent=this.placeDoing(p,want);u.routine.unarmed=!want.armed;}}
 }
 /* Nobody has just sat down when you arrive: each has been at his piece of the work some part of his stay. */
 for(const p of PL.people)if(p.station&&p.state==='there'){const st=roundStay(p,p.station.kind,0);if(st)p.arrivedH=hour-st*((p.seed>>>11)%1000)/1000;}
 if(this.airbaseAfterSetup&&this.airbase)this.airbaseAfterSetup();
 /* (the battle's route-finder for vehicles gives up after 12,000 cells, a compound's worth: the base is bigger) */
 if(PL.field)this.pathBudget=Math.max(this.pathBudget||0,90000);
 this.placeLightRooms(true);
 this.rebuildSpatial?.();
 this.log&&this.log('HEADQUARTERS',(LAYOUTS[PL.key].label)+' at '+this.placeClockText()+'. '+PL.people.length+' people. A look, not a fight: nothing here is written back to the campaign.');
};

/* The night watch: one of the operations room and one signaller awake each night, the orderly with the ward. */
P.placeRota=function(){
 const PL=this.place;if(!PL)return;
 for(const p of PL.people)p.nightDuty=false;
 const day=PL.day||0;
 for(const cell of ['ops','signals','medical']){
  const men=PL.people.filter((p     )=>p.kind==='staff'&&p.cell===cell);
  if(men.length)men[(day+hash(cell))%men.length].nightDuty=true;
 }
};

/* ---- what a man wants to be doing at this hour -------------------------------------------------------- */

const D=PLACE.day;
const inSpan=(h     ,s     )=>h>=s[0]&&h<s[1];
P.placeWant=function(p     ,h     ){
 const PL=this.place;
 /* The airbase 7.23: a man of the field, or a man with a duty the field has given him (a ride to the pads, a load to
    the lorries), is asked there first. */
 if(this.airbaseWant){const w=this.airbaseWant(p,h);if(w)return w;}
 /* The muster 7.25: whoever else has a say in where a man should be (S.placeWants: an operation's table, the armoury's
    queue, the range, the battalion's day) is asked next, in the order they were hung; the first answer is his. */
 if(S.placeWants)for(const f of S.placeWants){const w=f.call(this,p,h);if(w)return w;}
 const sleepRoom=PL.sleep[p.kind]||PL.sleep.staff||'dorm1';
 const asleep={key:'sleep',room:sleepRoom,kind:'cot',pose:'lie',doing:'asleep'};
 const meal=(label     )=>({key:'meal:'+label,room:'dining',kind:'dine',pose:'eat',doing:'at '+label+' in the cookhouse'});
 const morningEnd=D.lightsOut;
 switch(p.kind){
  case'patient':return{key:'bed',room:'ward',kind:'bed',pose:'lie',doing:p.task,bed:true};
  case'cook':{
   if(h<5||h>=20.5)return asleep;
   return{key:'cooking',room:'kitchen',kind:'range',pose:'work',rounds:true,doing:inSpan(h,D.breakfast)||inSpan(h,D.lunch)||inSpan(h,D.dinner)?'serving':'cooking for the headquarters'};
  }
  case'sentry':{
   /* Three men, two hours on the barrier, two walking the wire, two off, round the clock. */
   const slot=(Math.floor(h/2)+(p.index??hash(p.pid)))%3;
   if(slot===0)return{key:'post',room:'gate',kind:'post',pose:'sentry',doing:'on the barrier',armed:true};
   if(slot===1)return{key:'patrol',route:'perimeter',pose:'walk',doing:'walking the wire',armed:true,loop:true};
   const off=PL.rooms.guardroom?'guardroom':sleepRoom;
   const inIt=off==='guardroom'?' in the guardroom':'';
   return h>=22||h<6?{key:'rest',room:off,kind:'cot',pose:'lie',doing:'off: asleep'+inIt}:{key:'rest',room:off,kind:'desk',pose:'sit',doing:'off'+(inIt?':'+inIt:' duty')};
  }
  case'hqguard':{
   /* The keep 7.15: the headquarters' quarter guard, three reliefs of three, two hours on and four off round the
      clock; each man has his post: the front door, the operations room's door, or round the block. Off, he eats with
      the rest and sleeps in his barrack room between turns. */
   const relief=p.index%3,post=Math.floor(p.index/3)%3,on=(Math.floor(h/2)+relief)%3===0;
   if(on){
    if(post===0)return{key:'hq:door',room:'hqfront',kind:'hqpost',pose:'sentry',doing:'on the headquarters\' front door',armed:true};
    if(post===1)return{key:'hq:ops',room:'corridor',kind:'hqpost',pose:'sentry',doing:'on the operations room\'s door',armed:true};
    return{key:'hq:round',route:'hq',pose:'walk',doing:'walking round the headquarters',armed:true,loop:true};
   }
   if(inSpan(h,D.breakfast))return meal('breakfast');if(inSpan(h,D.lunch))return meal('dinner');if(inSpan(h,D.dinner))return meal('tea');
   if(h<6||h>=D.lightsOut)return{...asleep,doing:'off: asleep between his turns on guard'};
   return{key:'off',room:sleepRoom,kind:'mess',pose:'sit',doing:'off: between his turns on guard'};
  }
  case'replacement':{
   if(h<D.reveille||h>=D.lightsOut)return asleep;
   if(inSpan(h,D.breakfast))return meal('breakfast');if(inSpan(h,D.lunch))return meal('dinner');if(inSpan(h,D.dinner))return meal('tea');
   if(h>=8&&h<12||h>=14&&h<17)return{key:'drill',room:'square',kind:'rank',pose:'attention',drill:true,doing:'on the square: drill, and being told what a section is'};
   return{key:'barracks',room:sleepRoom,kind:'mess',pose:'sit',doing:'in the barrack room, waiting to be posted'};
  }
  case'driver':{
   if(h<D.reveille||h>=D.lightsOut)return asleep;
   if(inSpan(h,D.breakfast))return meal('breakfast');if(inSpan(h,D.lunch))return meal('dinner');if(inSpan(h,D.dinner))return meal('tea');
   if(h>=7.5&&h<18.5){
    const e=this.placeErrand(p,h,'driver');if(e)return e;
    return{key:'park',room:'park',kind:'lorry',pose:'work',doing:'checking his lorry over before the run',vehicle:p.index};
   }
   return{key:'off',room:sleepRoom,kind:'mess',pose:'sit',doing:'off duty'};
  }
  case'pioneer':{
   if(h<D.reveille||h>=D.lightsOut)return asleep;
   if(inSpan(h,D.breakfast))return meal('breakfast');if(inSpan(h,D.lunch))return meal('dinner');if(inSpan(h,D.dinner))return meal('tea');
   if(h>=7.5&&h<18.5)return{key:'yard',room:'yard',kind:'yard',pose:'work',rounds:true,doing:p.task};
   return{key:'off',room:sleepRoom,kind:'mess',pose:'sit',doing:'off duty'};
  }
  /* ---- the depot ---- */
  case'candidate':{
   const sleep=p.index%2?'lines2':'lines1';
   if(h<D.reveille||h>=D.lightsOut)return{key:'sleep',room:sleep,kind:'cot',pose:'lie',doing:'asleep'};
   if(h<7)return{key:'pt',route:'track',pose:'walk',run:true,doing:'PT: round the perimeter track before breakfast'};
   if(h<7.75)return meal('breakfast');
   if(inSpan(h,[12.5,13.3]))return meal('dinner');
   if(inSpan(h,[17.5,18.25]))return meal('tea');
   if(h>=8&&h<12.5||h>=13.3&&h<17.5)return this.placeActivity(p,h);
   return{key:'lines',room:sleep,kind:'mess',pose:'sit',doing:'in the lines: '+['cleaning his kit','bulling his boots','writing home','going over his notes'][hash(p.pid+Math.floor(h))%4]};
  }
  case'instructor':{
   if(h<6.5||h>=21.5)return{key:'sleep',room:'staffroom',kind:'cot',pose:'lie',doing:'off duty'};
   if(inSpan(h,[12.5,13.3]))return meal('dinner');
   if(inSpan(h,[17.5,18.25]))return meal('tea');
   if(h>=8&&h<12.5||h>=13.3&&h<17.5){
    const a=this.placeActivity({...p,posture:'stand'},h);
    if(a.route)return{...a,key:'instr:'+a.route,armed:false,doing:p.task};
    return{key:'instr:'+a.room,room:a.room,kind:'instructor',pose:'stand',doing:p.task};
   }
   return{key:'office',room:'office',kind:'desk',pose:'sit',doing:'in the course office: '+(p.event||'the paperwork')};
  }
  /* ---- the Wing ---- */
  case'course':{
   if(h<5||h>=23)return{key:'sleep',room:'lines',kind:'cot',pose:'lie',doing:'asleep, for four hours'};
   return this.placeActivity(p,h);
  }
  case'operator':{
   if(h<6||h>=23)return{key:'sleep',room:'lines',kind:'cot',pose:'lie',doing:'asleep'};
   if(inSpan(h,[12.5,13.2])||inSpan(h,[18.5,19.2]))return{key:'meal',room:'lines',kind:'mess',pose:'eat',doing:'eating in the lines'};
   if(/mending/.test(p.task||''))return{key:'mend',room:'lines',kind:'mess',pose:'sit',doing:p.task};
   if(h>=8&&h<18)return this.placeActivity(p,h);
   return{key:'evening',room:'lines',kind:'mess',pose:'sit',doing:'in the lines'};
  }
  case'ds':{
   if(h<6||h>=22.5)return{key:'sleep',room:'office',kind:'cot',pose:'lie',doing:'asleep'};
   if(h>=7&&h<19&&p.area&&p.area!=='office'){
    const a=this.placeActivity({...p,posture:'stand'},h);
    if(a.route)return{key:'ds:'+a.route,room:PLACE_DS_SPOT[a.route]||'office',kind:null,pose:'stand',doing:'directing staff, out with the men on '+(this.place.rooms[PLACE_DS_SPOT[a.route]]||{label:'the course'}).label.toLowerCase()};
    return{...a,key:'ds:'+a.room,pose:'stand',doing:'directing staff, with the men'};
   }
   /* Between courses the staff get the next one ready: the hills route walked over, the kit in the store seen to. */
   if(p.area==='office'&&h>=8.5&&h<11.5&&this.place.routes.hills)return{key:'ds:recce',route:'hills',pose:'walk',doing:'directing staff: walking the hills route over for the next course'};
   if(p.area==='office'&&h>=14&&h<16&&this.place.rooms.kitstore)return{key:'ds:kit',room:'kitstore',kind:'rack',pose:'work',rounds:true,doing:'directing staff: the kit for the next course'};
   return{key:'office',room:'office',kind:'desk',pose:'sit',doing:'directing staff: the reports on the men'};
  }
  case'waiting':{
   if(h<6||h>=22.5)return{key:'sleep',room:'lines',kind:'cot',pose:'lie',doing:'asleep'};
   if(h>=8&&h<17)return{key:'gate',room:'gate',kind:'muster',pose:'stand',doing:p.task};
   return{key:'lines',room:'lines',kind:'mess',pose:'sit',doing:p.task};
  }
 }
 /* The staff. */
 const rooms=PL.cells[p.cell]||['ops'];
 const workEnd=D.afternoon[1]+Math.max(0,(p.hours||63)/7-9);
 if(p.nightDuty){
  /* On watch from the evening meal to breakfast; asleep in the afternoon. */
  if(h>=19.2||h<6.5)return{key:'watch',room:rooms[0],kind:this.placeWorkKind(p,rooms[0]),pose:'sit',doing:'on watch through the night',work:true};
  if(inSpan(h,D.breakfast))return meal('breakfast');
  if(h>=7.25&&h<13)return asleep;
  if(inSpan(h,D.dinner))return meal('tea');
 }
 if(h<D.reveille||h>=D.lightsOut)return asleep;
 if(inSpan(h,D.breakfast))return meal('breakfast');
 if(inSpan(h,D.lunch))return meal('dinner');
 if(inSpan(h,D.dinner))return meal('tea');
 /* Morning conference: the chiefs of the cells in the briefing room. */
 if(inSpan(h,D.conference)&&p.chief)return{key:'conference',room:'briefing',kind:'chair',pose:'sit',doing:'at the morning conference'};
 if(h>=D.morning[0]&&h<workEnd){
  const e=this.placeErrand(p,h,p.cell);if(e)return e;
  const room=this.placeWorkRoom(p,h,rooms);
  return{key:'work:'+room,room,kind:this.placeWorkKind(p,room),pose:null,doing:p.task||'at work',work:true};
 }
 return{key:'off',room:PL.sleep.staff||'dorm1',kind:'mess',pose:'sit',doing:'off duty: '+['writing a letter','cleaning his kit','reading','talking'][hash(p.pid+Math.floor(h))%4]};
};
/* What a man of the depot or the Wing is doing in a working hour: the area and posture his school's scene gives
   him (academy.js depotScene, selection.js wingScene), as ground and a pose. */
const PLACE_DS_SPOT     ={hills:'hills',woods:'woods',house:'office',stalk:'area'};
P.placeActivity=function(p     ,h     ){
 const PL=this.place,area=p.area||'lines',post=p.posture||'stand',doing=p.task||'';
 const pick=(list     )=>list[hash(p.course||p.pid)%list.length];
 switch(area){
  case'square':return{key:'square',room:'square',kind:'rank',pose:'attention',drill:true,doing};
  case'classroom':return post==='sit'?{key:'class',room:pick(['class1','class2','class3','lecture']),kind:'class',pose:'sit',doing}:
   {key:'trade',room:'trade',kind:'class',pose:'work',doing};
  case'office':return{key:'office',room:'office',kind:'desk',pose:'sit',doing};
  case'range':return{key:'range',room:'range',kind:'firing',pose:'prone',armed:true,doing};
  case'medical':return{key:'medical',room:'medical',kind:'wait',pose:'sit',doing};
  case'engineer':return{key:'engineer',room:'engineer',kind:'work',pose:'kneel',rounds:true,doing};
  case'assault':return{key:'assault',route:'assault',pose:'walk',run:true,doing};
  case'track':return{key:'track',route:'track',pose:'walk',run:true,doing};
  case'gate':return{key:'gate',room:'gate',kind:'muster',pose:'stand',armed:true,doing};
  case'lines':return{key:'lines',room:PL.rooms.lines?'lines':(p.index%2?'lines2':'lines1'),kind:'mess',pose:'sit',doing};
  /* The Wing's ground. */
  case'hills':return{key:'hills',route:'hills',pose:'walk',armed:true,doing:doing||'on the hills'};
  case'woods':return post==='run'?{key:'woods',route:'woods',pose:'walk',run:true,doing}:{key:'woods',route:'woods',pose:'walk',armed:true,doing};
  case'shed':return{key:'shed',room:'shed',kind:'chair',pose:'sit',doing};
  case'house':return{key:'house',route:'house',pose:'walk',armed:true,doing};
  case'demolitions':return{key:'demolitions',room:'demolitions',kind:'work',pose:'kneel',armed:true,rounds:true,doing};
  case'area':return post==='prone'?{key:'stalk',route:'stalk',pose:'walk',crawl:true,armed:true,doing}:{key:'area',room:'area',kind:null,pose:'stand',armed:true,doing};
  case'detachments':return hash(p.pid+Math.floor(h))%2?{key:'planning',room:'planning',kind:'table',pose:'lean',rounds:true,doing}:{key:'kit',room:'kitstore',kind:'rack',pose:'work',rounds:true,doing};
 }
 return{key:'lines',room:Object.keys(PL.rooms)[0],kind:null,pose:'stand',doing};
};

/* Which of a cell's rooms a man works in: his own, by his place in the cell. */
P.placeWorkRoom=function(p     ,h     ,rooms     ){
 const PL=this.place;
 if(p.cell==='medical'){const busy=PL.people.some((q     )=>q.kind==='patient');return busy&&hash(p.pid+Math.floor(h*2))%3?'ward':rooms[1+hash(p.pid)%2]||'ward';}
 if(p.cell==='workshop'){const hulls=PL.stations.some((s     )=>s.kind==='hull');const k=hash(p.pid+Math.floor(h))%4;return hulls&&k<2?'workshop':k===3?'park':'benchroom';}
 if(p.cell==='quarter'){const k=hash(p.pid)%rooms.length;return rooms[k];}
 if(p.cell==='ops'){const k=hash(p.pid)%3;return k===2?'orderly':'ops';}
 return rooms[0];
};
/* The work of a room: where a man posted to it works, the main station first (placeWorkKind), then the rest of the
   work there, which he goes round (placeRound). A room not named here is worked at whatever stations it has. */
const WORK     ={ops:['desk','table','board'],orderly:['desk','cabinet'],registry:['cabinet'],intel:['desk','table'],signals:['console','desk'],
 qmstore:['rack','crate'],counter:['counter'],qmoffice:['desk'],ward:['bedside'],treatment:['bench','bedside'],medstore:['desk'],
 workshop:['hull'],benchroom:['bench'],park:['lorry','fuel'],kitchen:['range'],duty:['desk'],guardroom:['desk'],mtoffice:['desk']};
P.placeWorkKinds=function(room     ){
 const kinds=[...new Set(this.place.stations.filter((s     )=>s.room===room).map((s     )=>s.kind))];
 return(WORK[room]||kinds).filter((k     )=>kinds.includes(k));
};
P.placeWorkKind=function(p     ,room     ){
 const PL=this.place;
 const kinds=[...new Set(PL.stations.filter((s     )=>s.room===room).map((s     )=>s.kind))];
 return(WORK[room]||kinds).find((k     )=>kinds.includes(k))||kinds[0]||null;
};
/* ---- work that moves (PLACE.round) ----

   When he has been at one piece of his work long enough, the next: from the main station of the room's work to one
   of the others and back — the desk to the cabinets, the map table, the board — or along the racks, the ranges, the
   yard, round the hull, from bed to bed of the men in them. A desk, a set or a lorry is a man's own: he goes back
   to his, not to whichever is free. Nowhere else free, or nothing else to his work: he stays, and is asked again
   after another stay. Null: he stays where he is. */
const OWN=new Set(['desk','console','lorry']);
function roundStay(p     ,kind     ,n     ){const R=PLACE.round[kind];if(!R)return null;const k=hash(p.pid+':round:'+n);return(R[0]+(R[1]-R[0])*((k%1000)/1000))/60;}
P.placeRound=function(p     ,h     ,want     ){
 const s=p.station;if(!s)return null;
 const stay=roundStay(p,s.kind,p.rounds|0);
 if(stay==null||this.time-(p.arrived||0)<PLACE.roundFloor||((h-(p.arrivedH??h))%24+24)%24<stay)return null;
 const PL=this.place,kinds=this.placeWorkKinds(want.room);
 const k=hash(p.pid+':next:'+(p.rounds|0));
 p.rounds=(p.rounds|0)+1;
 const again=()=>{p.arrived=this.time;p.arrivedH=h;return null;};
 if(!kinds.length)return again();
 const kind=s.kind!==kinds[0]?kinds[0]:kinds.length>1&&k%3?kinds[1+(k>>>4)%(kinds.length-1)]:kinds[0];
 if(OWN.has(kind)&&kind===s.kind)return again();
 if(OWN.has(kind)&&p.own&&p.own.room===want.room&&p.own.kind===kind&&(!p.own.busy||p.own.busy===p.pid))return{...want,kind,station:p.own,round:true};
 let pool=PL.stations.filter((q     )=>q.room===want.room&&q.kind===kind&&q!==s&&(!q.busy||q.busy===p.pid));
 if(kind==='bedside'){
  const lying=new Set();for(const q of PL.stations)if(q.kind==='bed'&&q.busy)lying.add(q.x+','+q.y);
  const by=pool.filter((q     )=>q.at&&lying.has(q.at.x+','+q.at.y));if(by.length)pool=by;
 }
 if(!pool.length)return again();
 return{...want,kind,station:pool[(k>>>12)%pool.length],round:true};
};
/* An errand: somewhere else a man in this cell has to go, now and then, and how long he is there. */
P.placeErrand=function(p     ,h     ,cell     ){
 const PL=this.place,E2=PLACE.errand;
 const list=PL.errands[cell];if(!list||!list.length)return null;
 const slot=Math.floor(h/E2.every),hh=hash(p.pid+':errand:'+slot);
 if((hh%1000)/1000>E2.chance)return null;
 const start=slot*E2.every+((hh>>>10)%1000)/1000*E2.every*.5,len=E2.stay[0]+((hh>>>20)%1000)/1000*(E2.stay[1]-E2.stay[0]);
 if(h<start||h>start+len+.08)return null;
 const room=list[(hh>>>4)%list.length];
 if(!PL.rooms[room])return null;
 return{key:'errand:'+room+':'+slot,room,kind:null,pose:'stand',doing:'across to the '+PL.rooms[room].label.toLowerCase()+' with something for them',errand:true};
};

/* Where that is on the ground: a free station of the kind wanted in the room, or somewhere free in the room. */
P.placeResolve=function(p     ,want     ){
 const PL=this.place;
 /* (the airbase 7.23) a point on the ground rather than a room: an aircraft's ladder, a lorry's tailboard */
 if(want.at)return{x:want.at.x,y:want.at.y};
 if(want.route){const r=PL.routes[want.route];if(!r||!r.length)return null;
  let best=0,bd=Infinity;const u=this.unitById(p.unit);r.forEach((q     ,i     )=>{const d=Math.hypot(q.x-u.x,q.y-u.y);if(d<bd){bd=d;best=i;}});p.ri=best;return{x:r[best].x,y:r[best].y,route:true};}
 const room=PL.rooms[want.room];
 if(!room)return null;
 /* The next piece of his work, chosen (placeRound). */
 if(want.station&&(!want.station.busy||want.station.busy===p.pid)){const go=want.station.approach||want.station;return{x:go.x,y:go.y,station:want.station};}
 if(want.kind){
  let pool=PL.stations.filter((s     )=>s.room===want.room&&s.kind===want.kind&&(!s.busy||s.busy===p.pid));
  if(want.vehicle!=null){const v=this.vehicles.find((v     )=>v.id==='lorry-'+want.vehicle);const own=v&&PL.stations.find((s     )=>s.vehicle===v.id&&(!s.busy||s.busy===p.pid));if(own)pool=[own];}
  if(pool.length){
   /* A squad falls in from the right of the front rank, so its ranks are whole; anywhere else, his own choice. */
   const pick=pool.find((s     )=>s.busy===p.pid)||(want.drill?pool[0]:pool[(p.seed>>>3)%pool.length]);
   const go=pick.approach||pick;
   return{x:go.x,y:go.y,station:pick};
  }
 }
 /* Anywhere free in it. */
 const r=rng(p.seed^hash(want.key));
 for(let k=0;k<40;k++){
  const x=room.x0+1+r()*(room.x1-room.x0-2),y=room.y0+1+r()*(room.y1-room.y0-2);
  if(!this.blocked(x,y,.35)&&!PL.people.some((q     )=>q!==p&&q.at&&Math.hypot(q.at.x-x,q.at.y-y)<.8))return{x,y};
 }
 return{x:room.cx,y:room.cy};
};

P.placeArrive=function(p     ,at     ,want     ){
 const u=this.unitById(p.unit);
 p.state='there';p.at={x:at.x,y:at.y};
 p.arrived=this.time;p.arrivedH=this.placeHour();
 if(at.station&&OWN.has(at.station.kind))p.own=at.station;
 u.path=[];p.pathRef=null;
 if(at.station){u.x=at.station.x;u.y=at.station.y;}
 const face=at.station?at.station.face:(want&&want.face!=null?want.face:u.angle||0);
 u.angle=u.facing=u.head=face;
 const pose=(want&&want.pose)||(at.station&&at.station.pose)||'stand';
 u.routine.pose=pose;u.routine.face=face;u.routine.station=at.station?at.station.kind:null;
 u.routine.at=at.station&&at.station.at?at.station.at:null;
 /* The height of what he lies on: a bed, a cot, a stretcher on the floor. */
 u.routine.top=at.station?(at.station.kind==='bed'?(at.station.cot?.35:.55):at.station.kind==='cot'?.45:.55):.55;
 u.routine.unarmed=!(want&&want.armed);
 /* (the airbase 7.23) the floor he stands on, when it is not the ground: the tower's cab */
 u.routine.z=at.station&&at.station.z||0;
 if(want&&want.carry!==undefined)u.routine.carry=want.carry||null;
 u.stanceOrder=pose==='kneel'?'crouch':pose==='prone'?'prone':'stand';u.posture=u.stanceOrder;
 u.intent=this.placeDoing(p,want);
 const per=this.ensurePerson?this.ensurePerson(u):null;if(per)per.decision=u.intent;
};
P.placeDoing=function(p     ,want     ){
 const d=(want&&want.doing)||p.task||'';
 return d.charAt(0).toUpperCase()+d.slice(1);
};

/* ---- the day, a second at a time ----------------------------------------------------------------------- */

P.placeHour=function(){return this.place?((this.place.clock%24)+24)%24:null;};
P.placeClockText=function(){const h=this.placeHour();if(h==null)return'';const m=Math.floor(h*60);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');};
P.placeSetSpeed=function(k     ){if(this.place)this.place.speed=k;};
P.placeSetHour=function(h     ){
 const PL=this.place;if(!PL)return;
 const day=Math.floor(PL.clock/24);
 PL.clock=day*24+((h%24)+24)%24;
 for(const p of PL.people){p.nextThink=0;}
 this.placeLightRooms(true);
};

P.placeStep=function(dt     ){
 const PL=this.place;
 const before=PL.clock;
 PL.clock+=dt*PL.speed/3600;
 const day=Math.floor(PL.clock/24);
 if(day!==PL.day){PL.day=day;this.placeRota();}
 const h=this.placeHour();
 /* The sky, by the clock. */
 const sky=h>=PLACE.sky.rise&&h<PLACE.sky.set?'day':(h>=PLACE.sky.set&&h<PLACE.sky.set+1.2)||(h>=PLACE.sky.rise-1&&h<PLACE.sky.rise)?'dusk':'night';
 if(sky!==this.timeOfDay){this.timeOfDay=sky;if(this.power)this.energise?.();}
 const minute=Math.floor(PL.clock*60);
 if(minute!==PL.minute){PL.minute=minute;if(minute%2===0||!PL.lit&&this.power){PL.lit=!!this.power;this.placeLightRooms(!PL.lit);}}
 for(const p of PL.people){
  const u=this.unitById(p.unit);
  if(!u||!u.alive||u.editorRemoved)continue;
  if(u.possessed){p.state='held';continue;}
  /* (the airbase 7.23) the second man of a two-man carry has hold of somebody's legs: his feet follow the man in front
     (medical.js), and he has no thought of his own until they set the casualty down */
  if(p.state==='carry'){u.manual=true;u.roe='hold';continue;}
  if(p.state==='held'){p.state='new';p.wantKey='';u.routine.pose='walk';u.routine.z=0;}
  u.manual=true;u.roe='hold';
  /* (the cable 7.24) A man of the place who goes over running (the battle's own tripping, malfunctions.js: twice as
     likely in the dark) has no battle order to get him up again: he is `manual`, and nothing thought for him. He lay
     prone for good and crawled the rest of his way: the night's firemen, called from 200 m off, took eleven minutes
     to reach their tender, and a man on the morning's run finished it on his belly. Down for as long as the fall
     takes, he gets up and goes on. */
  if(u.trippedUntil!=null){
   if(this.time<u.trippedUntil){u.path=[];u.posture='prone';continue;}
   u.trippedUntil=null;u.tripHeld=null;u.posture=u.stanceOrder||'stand';p.pathRef=null;
   if(p.want)u.intent=this.placeDoing(p,p.want);
  }
  if(this.time>=p.nextThink){p.nextThink=this.time+PLACE.think*(.8+((p.seed>>>5)%100)/250);this.placeThink(p,h);}
  this.placeFollow(p,dt);
 }
 void before;
};
/* Is he where he should be, and if not, where is he going. */
P.placeThink=function(p     ,h     ){
 const u=this.unitById(p.unit);
 let want=this.placeWant(p,h);
 if(want.key===p.wantKey&&p.state!=='new'){
  /* The same thing to be doing: at a piece of the work long enough, on to the next piece of it. */
  want=p.state==='there'&&(want.work||want.rounds)?this.placeRound(p,h,want):null;
  if(!want)return;
 }
 if(p.station&&p.station.busy===p.pid)p.station.busy=null;
 p.station=null;p.errand=!!want.errand;
 const at=this.placeResolve(p,want);
 p.want=want;p.wantKey=want.key;
 if(!at){p.state='there';return;}
 if(at.station)at.station.busy=p.pid;
 p.station=at.station||null;
 p.goal={x:at.x,y:at.y};p.tries=0;p.routeAt=0;
 if(at.route){p.route=PLACE_ROUTE(this,want.route);p.state='route';}
 else p.state='walk';
 u.routine.pose='walk';u.routine.station=null;u.routine.at=null;u.routine.unarmed=!want.armed;
 if(want.carry!==undefined)u.routine.carry=want.carry||null;
 u.stanceOrder=want.crawl?'prone':'stand';u.posture=u.stanceOrder;
 u.pace=want.run?'run':want.crawl?'slow':'walk';
 u.intent=want.errand||want.round||want.plain?this.placeDoing(p,want):'Going to the '+((this.place.rooms[want.room]||{}).label||'next place').toLowerCase()+(want.doing?': '+want.doing:'');
 const per=this.ensurePerson?this.ensurePerson(u):null;if(per)per.decision=u.intent;
 /* (the cab 7.25) ...unless where he is going is on the floor he is standing on: a relief in the tower's cab steps up
    to the position when the man before him has left it, and does not go down the stair and up again to do it */
 if(u.routine.z>0&&at.station&&at.station.z===u.routine.z){p.goal={x:at.station.x,y:at.station.y};u.path=[{x:p.goal.x,y:p.goal.y}];p.pathRef=u.path;p.state='walk';return;}
 /* (the airbase 7.23) from a floor that is not the ground he comes down its stair before he goes anywhere */
 if(u.routine.z>0){p.stairThen=p.state;p.state='stair';p.stairUp=false;p.stairUntil=this.time+u.routine.z/PLACE.stair;u.path=[];p.pathRef=null;return;}
 this.placeRoute(p);
};
function PLACE_ROUTE(sim     ,key     ){return sim.place.routes[key]||null;}
/* A route to his goal, kept so that nothing else in the battle replaces it. */
P.placeRoute=function(p     ){
 const u=this.unitById(p.unit);
 const goal=p.state==='route'&&p.route?p.route[p.ri%p.route.length]:p.goal;
 if(!goal)return;
 /* Not more than twice a second for one man: a route that cannot be found is not found faster by asking. */
 if(this.time<(p.routeAt||0))return;
 p.routeAt=this.time+.5;
 p.tries++;
 if(p.tries>PLACE.lost){u.x=goal.x;u.y=goal.y;u.path=[];p.pathRef=null;return;}
 /* The last few metres are walked straight, when nothing is in the way: the route-finder works on whole
    metres and a chair is not on one. */
 const d=Math.hypot(goal.x-u.x,goal.y-u.y);
 if(d<3.2&&this.placeClear(u,goal)){u.path=[{x:goal.x,y:goal.y}];p.pathRef=u.path;return;}
 /* The battle's route-finder, kept switchable so the two can be measured against each other (UPDATE-HEADQUARTERS-49.md). */
 let path;
 if(PLACE.battleRouter){this.routeCost=null;try{path=this.pathTo(u,goal);}finally{delete this.routeCost;}if(path.length)path.push({x:goal.x,y:goal.y});}
 else path=this.placePath(u,goal);
 if(path.length){p.pathRef=path;u.path=path;}
};

/* ---- the way round the base --------------------------------------------------------------------------

   The battle's route-finder asks every cell it opens whether it is blocked, through every layer that has an
   opinion — water, the beach, wire, mines, light, the trench — and a clerk going from his desk to the
   cookhouse paid for all of them: a route across the base was up to a third of a second, and forty people
   changing rooms at a meal was a stall. Nothing at the base moves but its vehicles, so its ground is drawn
   once onto a half-metre grid — every solid's footprint, widened by a man's clearance — and the walkers'
   routes are found on that, with the corners taken out of them. The answer is the same shape of answer: a
   route through the doors, round the furniture, never through a wall. */
const NAV={res:.5,clear:.3,coarse:8,parts:4,past:4};   // (7.350) coarse, parts, past: the look back from the far end where snow lies (navSnow)
/* The airbase 7.23: one grid for the whole map was right at 160 metres and is 200 MB at 2.4 kilometres, nearly all of
   it runway and grass nobody walks on. So the ground is drawn by PRECINCT: the rectangles a place's people walk about
   in (PL.precincts: the compound, the flight line), each with its own grid from its own corner. A place that names
   none is one precinct, its whole map, which is the depot and the Wing exactly as they were. Between two precincts a
   man follows the way that joins them (PL.links: the path beside the road), and the route-finder works at each end.
   What stands still (walls, furniture) is drawn once; what can move (vehicles, an aircraft on its stand) is laid over
   a copy of that whenever one of them inside the precinct has moved, so a bowser driving off costs a copy, not a
   survey of every object on the airfield. */
function precinctsOf(sim     ){
 const PL=sim.place;
 if(PL.precincts&&PL.precincts.length)return PL.precincts;
 return PL._whole??=[{key:'map',x0:0,y0:0,x1:sim.map.w,y1:sim.map.h,whole:true}];
}
function precinctAt(sim     ,q     ){
 for(const pr of precinctsOf(sim))if(q.x>=pr.x0&&q.x<=pr.x1&&q.y>=pr.y0&&q.y<=pr.y1)return pr;
 return null;
}
S.placePrecinctAt=precinctAt;
/* The hulls a walker goes round: the vehicles, and whatever else the place says is parked (P.placeHulls: an aircraft on
   its stand, src/airbase.ts). [x, y, half-extent east-west, half-extent north-south], and for a box that is turned
   (a helicopter's parts) what it belongs to, its heading and its own half-length and half-breadth after those. */
function hullsIn(sim     ,pr     ){
 const out       =[];
 const add=(x     ,y     ,ex     ,ey     ,turned      )=>{if(x+ex>pr.x0-1&&x-ex<pr.x1+1&&y+ey>pr.y0-1&&y-ey<pr.y1+1)out.push(turned?[x,y,ex,ey,...turned]:[x,y,ex,ey]);};
 /* A helicopter is the battle's own body (rotors.ts bodyOf: the parts its rounds strike that reach below a man's head,
    and its tail rotor's ground while it turns), each part a box turned with her heading, grown by the vehicles' third
    of a metre. A man's steps are stopped by exactly these parts; a box of the place's own, guessed from her length
    (7.23), left her stabilator out, and a crewman routed under her tail stood against it from the walk-out on. */
 const RB=S.rotorModel&&S.rotorModel.bodyBoxes;
 if(RB)for(const h of sim.rotors||[])for(const b of RB(sim,h)){
  const c=Math.abs(CinderDMath.cos(b[2])),sn=Math.abs(CinderDMath.sin(b[2])),hl=b[3]+.35,hw=b[4]+.35;
  add(b[0],b[1],c*hl+sn*hw,sn*hl+c*hw,[h,b[2],hl,hw]);
 }
 for(const v of sim.vehicles||[]){
  if(v.editorRemoved||v.departed)continue;
  const c=CinderDMath.cos(v.angle||0),sn=CinderDMath.sin(v.angle||0),hw=(v.w||4)/2,hd=(v.d||2)/2;
  /* (a third of a metre more than a wall is given: the battle keeps a walking man that much further off a hull than
     off a wall, and a way laid closer than that is a man leaning on a mudguard for the rest of the morning) */
  /* (and turned with it, as a helicopter's parts are: the square round a hull standing askew takes in its own doors.
     A crash tender left bogged at 54 degrees had its driver's door 1.6 m inside its square; the fireman sent to it from
     the far side was given the straight line through the hull, walked into its flank 3.8 m short of the door and stood
     there, and the second emergency of the day waited on him for good: cable 7.24's long check) */
  add(v.x,v.y,Math.abs(c)*hw+Math.abs(sn)*hd+.35,Math.abs(sn)*hw+Math.abs(c)*hd+.35,[v,v.angle||0,hw+.35,hd+.35]);
 }
 if(sim.placeHulls)for(const h of sim.placeHulls())add(h[0],h[1],h[2],h[3]);
 return out;
}
function hullKey(H     ){let k='';for(const h of H)k+=Math.round(h[0])+','+Math.round(h[1])+','+Math.round(h[2]*2)+','+Math.round(h[3]*2)+(h.length>4?','+Math.round(h[5]*20):'')+';';return k;}
/* (the cable 7.24) A walk on open ground: straight, and round the corners of any hull that lies across the line (a
   tender on the runway, the jet it has come to). A fireman whose cab door was on the far side of his own tender walked
   into its side and stood there. Each hull is its box, a little out from it; a line that crosses one is bent round the
   box by the shorter way, by one corner or by two, and the bent line is looked at again (a few times at most: there
   are never many things parked on open ground). */
function openPath(sim     ,u     ,goal     ){
 const near={x0:Math.min(u.x,goal.x)-30,y0:Math.min(u.y,goal.y)-30,x1:Math.max(u.x,goal.x)+30,y1:Math.max(u.y,goal.y)+30};
 /* two boxes a hull: the one a line must not cross (the hull and a hand's breadth), and the wider one whose corners
    he goes round by. A man hugging a hull's side is inside the wider one and must still be sent round the hull:
    judged by the wider box alone he was "inside it", was given the straight line, and stood against the side. */
 /* (a helicopter's parts are one box here, the square round them all: a line bent round her cabin onto the corner of her
    tail boom's box is no way round her) */
 /* (a vehicle, one box of its own, is gone round as it stands, turned: in its own frame, [x, y, its heading, half-length,
    half-breadth]; a square is a box with no turn) */
 const one=new Map         (),many=new Map            (),hulls       =[];
 for(const h of hullsIn(sim,near))if(h.length>4)many.set(h[4],(many.get(h[4])||0)+1);
 for(const h of hullsIn(sim,near)){
  if(h.length<=4){hulls.push([h[0],h[1],0,h[2],h[3]]);continue;}
  if(many.get(h[4])===1){hulls.push([h[0],h[1],h[5],h[6],h[7]]);continue;}
  const b=one.get(h[4]),x0=h[0]-h[2],y0=h[1]-h[3],x1=h[0]+h[2],y1=h[1]+h[3];
  if(!b)one.set(h[4],[x0,y0,x1,y1]);else{b[0]=Math.min(b[0],x0);b[1]=Math.min(b[1],y0);b[2]=Math.max(b[2],x1);b[3]=Math.max(b[3],y1);}
 }
 for(const b of one.values())hulls.push([(b[0]+b[2])/2,(b[1]+b[3])/2,0,(b[2]-b[0])/2,(b[3]-b[1])/2]);
 /* each box in its own frame: a point is taken into it (`to`) to be tested, and its corners brought back out (`out`) */
 const boxes=hulls.map(h=>{
  const c=CinderDMath.cos(h[2]),sn=CinderDMath.sin(h[2]),x=h[0],y=h[1];
  return{c:[-h[3]+.25,-h[4]+.25,h[3]-.25,h[4]-.25],o:[-h[3]-.5,-h[4]-.5,h[3]+.5,h[4]+.5],
   to:(p     )=>({x:(p.x-x)*c+(p.y-y)*sn,y:-(p.x-x)*sn+(p.y-y)*c}),out:(q     )=>({x:x+q.x*c-q.y*sn,y:y+q.x*sn+q.y*c})};
 });
 /* does the line from a to b pass through the box (its inside, not its edge)? (a and b in its frame) */
 const cuts=(a     ,b     ,B     )=>{
  let t0=0,t1=1;const dx=b.x-a.x,dy=b.y-a.y;
  for(const [p,d,lo,hi] of [[a.x,dx,B[0],B[2]],[a.y,dy,B[1],B[3]]]){
   if(Math.abs(d)<1e-9){if(p<=lo||p>=hi)return false;continue;}
   let ta=(lo-p)/d,tb=(hi-p)/d;if(ta>tb){const t=ta;ta=tb;tb=t;}
   t0=Math.max(t0,ta);t1=Math.min(t1,tb);if(t0>=t1-1e-9)return false;
  }
  return true;
 };
 const inside=(q     ,B     )=>q.x>B[0]&&q.x<B[2]&&q.y>B[1]&&q.y<B[3];
 const len=(pts     )=>{let s=0;for(let i=1;i<pts.length;i++)s+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);return s;};
 let path=[{x:u.x,y:u.y},{x:goal.x,y:goal.y}];
 for(let pass=0;pass<6;pass++){
  let bent=false;
  for(let i=0;i+1<path.length&&!bent;i++){
   for(const H of boxes){
    /* (in the box's own frame, where its sides are square to the axes; lengths are the same there) */
    const a=H.to(path[i]),b=H.to(path[i+1]);
    /* (a hull he is under, or going under, cannot be gone round: a man lifting a hook off a pendant is beneath her tail) */
    const B=H.c,O=H.o;
    if(inside(a,B)||inside(b,B)||!cuts(a,b,B))continue;
    const cs=[{x:O[0],y:O[1]},{x:O[2],y:O[1]},{x:O[2],y:O[3]},{x:O[0],y:O[3]}];
    let best=null,bl=Infinity;
    for(let k=0;k<4;k++){
     const one=[a,cs[k],b];
     if(!cuts(a,cs[k],B)&&!cuts(cs[k],b,B)&&len(one)<bl){bl=len(one);best=[cs[k]];}
     const n=cs[(k+1)%4],two=[a,cs[k],n,b];
     if(!cuts(a,cs[k],B)&&!cuts(n,b,B)&&len(two)<bl){bl=len(two);best=[cs[k],n];}
     const rev=[a,n,cs[k],b];
     if(!cuts(a,n,B)&&!cuts(cs[k],b,B)&&len(rev)<bl){bl=len(rev);best=[n,cs[k]];}
    }
    if(best){path.splice(i+1,0,...best.map(H.out));bent=true;break;}
   }
  }
  if(!bent)break;
 }
 return path.slice(1);
}
P.placeNav=function(pr     ){
 const PL=this.place;
 pr=pr||precinctsOf(this)[0];
 const navs=PL.navs??={};
 let N=navs[pr.key];
 const gv=this.gridVersion||0,res=NAV.res,r=NAV.clear;
 if(!N||N.gv!==gv){
  const W=Math.floor((pr.x1-pr.x0)/res)+1,H=Math.floor((pr.y1-pr.y0)/res)+1;
  const fixed=new Uint8Array(W*H).fill(1);
  const same=N&&N.W===W&&N.H===H;
  N=navs[pr.key]={key:null,gv,res,x0:pr.x0,y0:pr.y0,W,H,fixed,free:same?N.free:new Uint8Array(W*H),
   stamp:same?N.stamp:new Uint32Array(W*H),g:same?N.g:new Float32Array(W*H),parent:same?N.parent:new Int32Array(W*H),
   closed:same?N.closed:new Uint32Array(W*H),gen:same?N.gen:0,snowC:same?N.snowC:null,snowOf:same?N.snowOf:null,snow:null};
  const mark=navMark(N,fixed,r);
  /* the map's own edge, where the precinct reaches it */
  const m=2,w=this.map.w,h=this.map.h;
  mark(-9,-9,w+9,m-r-1e-3);mark(-9,h-m+r+1e-3,w+9,h+9);mark(-9,-9,m-r-1e-3,h+9);mark(w-m+r+1e-3,-9,w+9,h+9);
  for(const o of this.objects)if(o.hp>0&&(o.z||0)<1.8&&o.carries===undefined&&!o.editorRemoved)mark(o.x-o.w/2,o.y-o.d/2,o.x+o.w/2,o.y+o.d/2);
 }
 const hulls=hullsIn(this,pr),key=hullKey(hulls);
 if(N.key!==key){
  N.key=key;N.free.set(N.fixed);
  const mark=navMark(N,N.free,r);
  for(const h of hulls){
   if(h.length<=4){mark(h[0]-h[2],h[1]-h[3],h[0]+h[2],h[1]+h[3]);continue;}
   /* a turned box: the cells of its square whose middles lie within it and a man's clearance, in its own frame */
   const res=N.res,W=N.W,c=CinderDMath.cos(h[5]),sn=CinderDMath.sin(h[5]),hl=h[6]+r,hw=h[7]+r;
   const i0=Math.max(0,Math.ceil((h[0]-h[2]-r-N.x0)/res-1e-6)),i1=Math.min(W-1,Math.floor((h[0]+h[2]+r-N.x0)/res+1e-6));
   const j0=Math.max(0,Math.ceil((h[1]-h[3]-r-N.y0)/res-1e-6)),j1=Math.min(N.H-1,Math.floor((h[1]+h[3]+r-N.y0)/res+1e-6));
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
    const dx=N.x0+i*res-h[0],dy=N.y0+j*res-h[1];
    if(Math.abs(dx*c+dy*sn)<=hl+1e-6&&Math.abs(-dx*sn+dy*c)<=hw+1e-6)N.free[j*W+i]=0;
   }
  }
 }
 return N;
};
function navMark(N     ,cells     ,r     ){
 const res=N.res,W=N.W,H=N.H,x0=N.x0,y0=N.y0;
 return(ax0     ,ay0     ,ax1     ,ay1     )=>{
  const i0=Math.max(0,Math.ceil((ax0-r-x0)/res-1e-6)),i1=Math.min(W-1,Math.floor((ax1+r-x0)/res+1e-6));
  const j0=Math.max(0,Math.ceil((ay0-r-y0)/res-1e-6)),j1=Math.min(H-1,Math.floor((ay1+r-y0)/res+1e-6));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)cells[j*W+i]=0;
 };
}
function navFree(N     ,x     ,y     ){const i=Math.round((x-N.x0)/N.res),j=Math.round((y-N.y0)/N.res);return i>=0&&j>=0&&i<N.W&&j<N.H&&N.free[j*N.W+i]===1;}
function navNearest(N     ,x     ,y     ){
 const i0=clamp(Math.round((x-N.x0)/N.res),0,N.W-1),j0=clamp(Math.round((y-N.y0)/N.res),0,N.H-1);
 let best=-1,bd=Infinity;
 for(let rr=0;rr<=6&&best<0;rr++)for(let dj=-rr;dj<=rr;dj++)for(let di=-rr;di<=rr;di++){
  if(Math.max(Math.abs(di),Math.abs(dj))!==rr)continue;
  const i=i0+di,j=j0+dj;if(i<0||j<0||i>=N.W||j>=N.H||!N.free[j*N.W+i])continue;
  const d=(N.x0+i*N.res-x)**2+(N.y0+j*N.res-y)**2;if(d<bd){bd=d;best=j*N.W+i;}
 }
 return best;
}
/* Clear on the grid along a straight line: what the corners are cut against. */
function navLine(N     ,a     ,b     ){
 const d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.max(1,Math.ceil(d/(N.res*.5)));
 for(let k=1;k<n;k++){const t=k/n;if(!navFree(N,a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t))return false;}
 return true;
}
/* (By the cleared way 7.350) THE SNOW ON THE WAY. The grid knows what is solid and nothing of the ground, so a way across
   the base in winter was the shortest line round the walls: along a road's plough bank two metres from the road, and
   straight over 30 cm of snow beside the path the field keeps clear to its casualty pad. The men then did what the snow
   law says of such a way (oversnow.ts): stopped and put their skis on to cross a compound. So a cell has the snow's
   price as the battle's own route search has it (trail.ts TR.wayCost: the root of the terrain factor of the print a boot
   presses there, less one; a metre of 28 cm snow is walked in the time of 2.6 on a road, a metre of a drift or a
   plough's bank in the time of 3.9), for a man of the standard weight in his boots on the snow as it lies, kept by
   the cell (the field is laid once). A step into a cell costs its length by one and that. Nothing where no snow lies:
   the ways are then as they were, to the bit. What his own feet and the trodden snow make of it is his pace's
   business as he goes (trail.ts).

   WHAT IS LEFT TO GO. The search is drawn on by what is left to the far end (placePathIn). On bare ground that is the
   distance, and a search goes nearly straight. In snow the distance says a metre costs one when it costs 2.6, so the
   search believed every way round was worth a look: 360 000 cells opened for a 300 m walk, a third of a second, and
   past its limit on a longer one. So where snow lies the far end is first looked back from on a coarse grid. Its
   cells are NAV.coarse of the grid's (4 m), and each is in PARTS: the free cells of it that join one another inside it
   (a wall across a coarse cell makes two of it), each at the least price found in it. Two parts of neighbouring cells
   join where a free cell of one touches a free cell of the other across the edge between them, so the coarse grid has
   every wall and every door the fine one has (what is parked is left out: it may be gone tomorrow). From the far end's
   part, Dijkstra's search gives what is left to go from every part, by the snow and round the walls, out as far as
   the part the walker stands in and a little past; a part it did not settle is at least as far as the furthest it did.
   The fine search is drawn on by that, and by the plain distance where that is more, and opens little more than the
   cells along its way. (The look back is between the middles of 4 m cells, so it may be out by a cell's width, and
   the way found a little longer than the cheapest on the grid: as the weighted search already allowed.) Measured at
   the base, corner to corner of the cantonment (832 m): 276 000 cells opened by the distance alone, 25 000 by this. */
function navSnow(sim     ,N     ){
 const TR=S.trailModel,fn=PLACE.snowWays.on===true&&TR&&TR.wayCost?TR.wayCost(sim,null,true):null;
 if(!fn)return null;
 const W=N.W,H=N.H;
 /* the cells' prices are the snow's (kept while its field is the one laid); the parts are the grid's (made again with it) */
 if(!N.snowC||N.snowOf!==sim.snow||N.snowC.length!==W*H){N.snowC=new Float32Array(W*H).fill(-1);N.snowOf=sim.snow;N.snow=null;}
 let Q=N.snow;
 if(!Q){
  const CO=NAV.coarse,K=NAV.parts,CW=Math.ceil(W/CO),CH=Math.ceil(H/CO);
  Q=N.snow={CO,K,CW,CH,lab:new Uint8Array(W*H),done:new Uint8Array(CW*CH),cp:new Float32Array(CW*CH*K),cd:new Float32Array(CW*CH*K),
   cs:new Uint32Array(CW*CH*K),cz:new Uint32Array(CW*CH*K),stk:new Int32Array(CO*CO),gen:0,far:0,price:null};
 }
 const c=N.snowC,res=N.res,x0=N.x0,y0=N.y0;
 Q.price=(k        )=>{let v=c[k];if(v<0)v=c[k]=fn(x0+(k%W)*res,y0+((k/W)|0)*res);return v;};
 return Q;
}
/* A coarse cell's parts: its free cells (the grid as built, N.fixed) numbered from 1 by the part each is in (Q.lab), and
   each part's price, the least of its cells' looked at a metre apart (the snow's own field is 2 m). More parts than
   NAV.parts: the rest are one, which joins more than is joined and so under-reckons, never over. */
function coarseParts(N     ,Q     ,m        ){
 if(Q.done[m])return;Q.done[m]=1;
 const CO=Q.CO,K=Q.K,W=N.W,i0=(m%Q.CW)*CO,j0=((m/Q.CW)|0)*CO,i1=Math.min(W,i0+CO),j1=Math.min(N.H,j0+CO),fixed=N.fixed,lab=Q.lab,stk=Q.stk;
 let n=0;
 for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){
  const k=j*W+i;if(!fixed[k]||lab[k])continue;
  const fresh=n<K,L=fresh?++n:K,id=m*K+L-1;
  let top=0,least=Infinity;stk[top++]=k;lab[k]=L;
  while(top){
   const q=stk[--top],qi=q%W,qj=(q/W)|0;
   if((qi&1)&&(qj&1)){const p=Q.price(q);if(p<least)least=p;}
   if(qi>i0&&fixed[q-1]&&!lab[q-1]){lab[q-1]=L;stk[top++]=q-1;}
   if(qi+1<i1&&fixed[q+1]&&!lab[q+1]){lab[q+1]=L;stk[top++]=q+1;}
   if(qj>j0&&fixed[q-W]&&!lab[q-W]){lab[q-W]=L;stk[top++]=q-W;}
   if(qj+1<j1&&fixed[q+W]&&!lab[q+W]){lab[q+W]=L;stk[top++]=q+W;}
  }
  if(least===Infinity)least=Q.price(k);
  Q.cp[id]=fresh?least:Math.min(Q.cp[id],least);
 }
}
/* What is left to go to fine cell t from each part (Q.cd, metres of firm walking; Q.cs, Q.cz: reached, settled in this search), out to
   the part fine cell s is in and NAV.past coarse cells' worth beyond (Q.far: every part not settled is at least that
   far). A step from a part to its neighbour costs the distance between their cells' middles by one and the mean of
   their prices; aslant, by the corner the two cells share, where a man could step aslant (both cells beside it free). */
function coarseFrom(N     ,Q     ,t        ,s        ){
 const CO=Q.CO,K=Q.K,CW=Q.CW,CH=Q.CH,cd=Q.cd,cs=Q.cs,cz=Q.cz,cp=Q.cp,lab=Q.lab,fixed=N.fixed,W=N.W,H=N.H,step=CO*N.res,SQ=Math.SQRT2;
 if(++Q.gen>=0xfffffff0){Q.gen=1;cs.fill(0);cz.fill(0);}
 const gen=Q.gen;
 const cellOf=(k        )=>((((k/W)|0)/CO)|0)*CW+(((k%W)/CO)|0);
 const partOf=(k        )=>{const m=cellOf(k);coarseParts(N,Q,m);return lab[k]?m*K+lab[k]-1:-1;};
 const T=partOf(t),S0=partOf(s);
 Q.far=Infinity;HEAP.n=0;
 if(T<0||S0<0)return;
 cd[T]=0;cs[T]=gen;hpush(T,0);
 let stop=Infinity,d0=0,p0=0;
 /* into the part fine cell nk is in, len coarse steps from the part in hand */
 const into=(nk        ,len        )=>{
  /* (kept as 32-bit floats: the sum is rounded to one before it is compared, or a sum equal to what is kept reads as
     less than it and the part is put in again without end) */
  const id=cellOf(nk)*K+lab[nk]-1,nd=Math.fround(d0+len*step*(1+(p0+cp[id])/2));
  if(cz[id]===gen||cs[id]===gen&&nd>=cd[id])return;
  cs[id]=gen;cd[id]=nd;hpush(id,nd);
 };
 while(HEAP.n){
  const f=HEAP.f[0],id=hpop();
  if(cz[id]===gen)continue;
  if(f>stop){Q.far=f;break;}
  cz[id]=gen;
  if(id===S0&&stop===Infinity)stop=f+NAV.past*step;
  const m=(id/K)|0,L=id-m*K+1,I=m%CW,J=(m/CW)|0,i0=I*CO,j0=J*CO,i1=Math.min(W,i0+CO)-1,j1=Math.min(H,j0+CO)-1;
  d0=cd[id];p0=cp[id];
  const w=I>0,e=I+1<CW&&i1+1<W,n=J>0,so=J+1<CH&&j1+1<H;
  if(w)coarseParts(N,Q,m-1);if(e)coarseParts(N,Q,m+1);if(n)coarseParts(N,Q,m-CW);if(so)coarseParts(N,Q,m+CW);
  for(let j=j0;j<=j1;j++){
   if(w){const k=j*W+i0;if(lab[k]===L&&lab[k-1])into(k-1,1);}
   if(e){const k=j*W+i1;if(lab[k]===L&&lab[k+1])into(k+1,1);}
  }
  for(let i=i0;i<=i1;i++){
   if(n){const k=j0*W+i;if(lab[k]===L&&lab[k-W])into(k-W,1);}
   if(so){const k=j1*W+i;if(lab[k]===L&&lab[k+W])into(k+W,1);}
  }
  if(n&&w){const k=j0*W+i0;if(lab[k]===L&&fixed[k-1]&&fixed[k-W]&&fixed[k-W-1]){coarseParts(N,Q,m-CW-1);into(k-W-1,SQ);}}
  if(n&&e){const k=j0*W+i1;if(lab[k]===L&&fixed[k+1]&&fixed[k-W]&&fixed[k-W+1]){coarseParts(N,Q,m-CW+1);into(k-W+1,SQ);}}
  if(so&&w){const k=j1*W+i0;if(lab[k]===L&&fixed[k-1]&&fixed[k+W]&&fixed[k+W-1]){coarseParts(N,Q,m+CW-1);into(k+W-1,SQ);}}
  if(so&&e){const k=j1*W+i1;if(lab[k]===L&&fixed[k+1]&&fixed[k+W]&&fixed[k+W+1]){coarseParts(N,Q,m+CW+1);into(k+W+1,SQ);}}
 }
}
/* ...and from fine cell k, in cells of the grid: its part's (nought where the look back says nothing of it) */
function coarseLeft(N     ,Q     ,k        )        {
 const W=N.W,m=((((k/W)|0)/Q.CO)|0)*Q.CW+(((k%W)/Q.CO)|0);
 if(!Q.done[m])coarseParts(N,Q,m);
 const L=Q.lab[k];if(!L)return 0;
 const id=m*Q.K+L-1,v=Q.cz[id]===Q.gen?Q.cd[id]:Q.far;
 return v<Infinity?v/N.res:0;
}
/* ...and what a straight line costs by it, in metres of firm walking: Infinity once it is past `most`. */
function navLineCost(N     ,price                     ,a     ,b     ,most        ){
 const d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.max(1,Math.ceil(d/(N.res*.5))),ds=d/n,W=N.W,H=N.H;
 let s=0;
 for(let k=0;k<n;k++){
  const t=(k+.5)/n,i=Math.round((a.x+(b.x-a.x)*t-N.x0)/N.res),j=Math.round((a.y+(b.y-a.y)*t-N.y0)/N.res);
  s+=i>=0&&j>=0&&i<W&&j<H?ds*(1+price(j*W+i)):ds;
  if(s>most)return Infinity;
 }
 return s;
}
const HEAP={i:new Int32Array(1<<16),f:new Float32Array(1<<16),n:0};
function hpush(i     ,f     ){if(HEAP.n>=HEAP.i.length){const ni=new Int32Array(HEAP.i.length*2),nf=new Float32Array(HEAP.f.length*2);ni.set(HEAP.i);nf.set(HEAP.f);HEAP.i=ni;HEAP.f=nf;}
 let k=HEAP.n++;while(k>0){const p=(k-1)>>1;if(HEAP.f[p]<=f)break;HEAP.i[k]=HEAP.i[p];HEAP.f[k]=HEAP.f[p];k=p;}HEAP.i[k]=i;HEAP.f[k]=f;}
function hpop(){const top=HEAP.i[0];const li=HEAP.i[--HEAP.n],lf=HEAP.f[HEAP.n];let k=0;
 for(;;){let c=2*k+1;if(c>=HEAP.n)break;if(c+1<HEAP.n&&HEAP.f[c+1]<HEAP.f[c])c++;if(HEAP.f[c]>=lf)break;HEAP.i[k]=HEAP.i[c];HEAP.f[k]=HEAP.f[c];k=c;}
 HEAP.i[k]=li;HEAP.f[k]=lf;return top;}
/* The way from a point to a point: inside one precinct, the route-finder; between two, out by the way that joins them
   and in at the other end; from open ground, onto that way where it is nearest. */
P.placePath=function(u     ,goal     ){
 const all=precinctsOf(this),A=precinctAt(this,u),B=precinctAt(this,goal);
 if(A&&A===B||all.length===1)return this.placePathIn(A||B||all[0],u,goal);
 /* (the cable 7.24) both ends on open ground, outside every precinct (a crash crew on the runway): nothing is built
    there, so he goes straight, round whatever is parked in his way. Without this he was sent to the nearest way
    between two precincts and along it. */
 if(!A&&!B)return openPath(this,u,goal);
 const PL=this.place,links=PL.links||[];
 /* ...and from a precinct to a point on open ground: through his precinct to the point of it nearest the goal, and
    straight from there. A way between two precincts is for him only when it ends nearer the goal than that point is.
    (Without this the guard for the flight line's gate, a post 8 m outside his precinct and 140 m from the guardroom,
    walked to the head of the compound's path, 228 m down it and back up: 590 m, every relief.) */
 let direct=Infinity;
 if(A&&!B){
  const edge={x:clamp(goal.x,A.x0+1,A.x1-1),y:clamp(goal.y,A.y0+1,A.y1-1)};direct=Math.hypot(goal.x-edge.x,goal.y-edge.y);
  const nearer=links.some((L     )=>(L.a===A.key&&Math.hypot(L.points[L.points.length-1].x-goal.x,L.points[L.points.length-1].y-goal.y)<direct)
   ||(L.b===A.key&&Math.hypot(L.points[0].x-goal.x,L.points[0].y-goal.y)<direct));
  if(!nearer){const leg=this.placePathIn(A,u,edge);if(leg.length){const on=openPath(this,leg[leg.length-1],goal);for(const q of on)leg.push(q);return leg;}}
 }
 /* the ways that end in B (with no precinct at the goal, any way), each walked toward B */
 let best=null;
 for(const L of links){
  for(const rev of [false,true]){
   const end=rev?L.a:L.b,start=rev?L.b:L.a;
   if(B&&end!==B.key)continue;
   if(A&&start!==A.key)continue;
   const pts=rev?L.points.slice().reverse():L.points;
   /* (from a precinct to open ground: only a way that ends nearer the goal than his own precinct's edge is. With
      "any way" a fireman called from the flight line to a tender at the east reels took the compound's path, the
      other way, for two minutes.) */
   if(A&&!B&&Math.hypot(pts[pts.length-1].x-goal.x,pts[pts.length-1].y-goal.y)>=direct)continue;
   /* from open ground he joins the way at its nearest point and goes on from there */
   let k0=0;
   if(!A){let bd=Infinity;pts.forEach((q     ,k     )=>{const d=Math.hypot(q.x-u.x,q.y-u.y);if(d<bd){bd=d;k0=k;}});}
   let len=Math.hypot(pts[k0].x-u.x,pts[k0].y-u.y);
   for(let k=k0+1;k<pts.length;k++)len+=Math.hypot(pts[k].x-pts[k-1].x,pts[k].y-pts[k-1].y);
   if(!best||len<best.len)best={pts:pts.slice(k0),len};
  }
 }
 if(!best){
  /* nothing joins them: as far as his own precinct's route-finder takes him toward it, then straight */
  const out=A?this.placePathIn(A,u,{x:clamp(goal.x,A.x0+1,A.x1-1),y:clamp(goal.y,A.y0+1,A.y1-1)}):[];
  out.push({x:goal.x,y:goal.y});return out;
 }
 const out=[];
 if(A){const leg=this.placePathIn(A,u,best.pts[0]);if(!leg.length)return[];out.push(...leg);}
 else out.push({x:best.pts[0].x,y:best.pts[0].y});
 for(const q of best.pts.slice(1))out.push({x:q.x,y:q.y});
 const from=best.pts[best.pts.length-1];
 if(B){const leg=this.placePathIn(B,from,goal);if(!leg.length)return[];out.push(...leg);}
 else out.push({x:goal.x,y:goal.y});
 return out;
};
P.placePathIn=function(pr     ,u     ,goal     ){
 const N=this.placeNav(pr);
 const s=navNearest(N,u.x,u.y),t=navNearest(N,goal.x,goal.y);
 if(s<0||t<0)return[];
 if(++N.gen>=0xfffffff0){N.gen=1;N.stamp.fill(0);N.closed.fill(0);}
 const gen=N.gen,W=N.W,H=N.H,free=N.free,stamp=N.stamp,g=N.g,parent=N.parent,closed=N.closed;
 const ti=t%W,tj=(t/W)|0,SQ=Math.SQRT2;
 const dist=(k     )=>{const dx=Math.abs(k%W-ti),dy=Math.abs(((k/W)|0)-tj);return(dx+dy+(SQ-2)*Math.min(dx,dy));};
 /* (By the cleared way 7.350) where snow lies: the snow's price of the cell stepped into, and what is left to go by the
    snow (navSnow: the far end looked back from on the coarse grid), where that is more than the distance */
 const Q=navSnow(this,N),price                            =Q?Q.price:null;
 if(Q)coarseFrom(N,Q,t,s);
 const hcost=Q?(k     )=>{const d=dist(k),c=coarseLeft(N,Q,k);return c>d?c:d;}:dist;
 /* (the airbase 7.23) Across a precinct a walk is hundreds of metres, and on open ground every cell of every equally
    short way is opened before the far end is reached: a quarter of a million cells for a walk to the pads. So in a
    precinct the far end pulls a fifth harder than the distance gone (the weighted search): the way found may be a
    little longer than the shortest on the grid, and its corners are cut off afterwards as before. The depot and the
    Wing, one grid each, are searched as they always were. */
 const pull=pr.whole?1:1.2;
 HEAP.n=0;stamp[s]=gen;g[s]=0;parent[s]=-1;hpush(s,hcost(s)*pull);
 let found=false,loops=0;const most=Math.max(120000,(W*H)>>1);
 while(HEAP.n&&loops++<most){
  const k=hpop();
  if(closed[k]===gen)continue;closed[k]=gen;
  if(k===t){found=true;break;}
  const i=k%W,j=(k/W)|0;
  for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){
   if(!di&&!dj)continue;
   const ni=i+di,nj=j+dj;if(ni<0||nj<0||ni>=W||nj>=H)continue;
   const nk=nj*W+ni;if(!free[nk]||closed[nk]===gen)continue;
   if(di&&dj&&(!free[j*W+ni]||!free[nj*W+i]))continue;
   const ng=g[k]+(price?(di&&dj?SQ:1)*(1+price(nk)):di&&dj?SQ:1);
   if(stamp[nk]===gen&&ng>=g[nk])continue;
   stamp[nk]=gen;g[nk]=ng;parent[nk]=k;hpush(nk,ng+hcost(nk)*pull);
  }
 }
 if(!found)return[];
 const cells       =[],gone          =[];for(let k=t;k>=0;k=parent[k]){cells.push({x:N.x0+(k%W)*N.res,y:N.y0+((k/W)|0)*N.res});if(price)gone.push(g[k]);if(k===s)break;}
 cells.reverse();gone.reverse();
 /* Corners only: from each point, on to the furthest one in a clear straight line. (By the cleared way 7.350) Where snow
    lies, a line that costs him no more than the way round it that the search found (gone: what each cell of it had cost
    to reach, in cells): a corner of the road is not cut across the snow the road goes round. */
 const out=[];let at={x:u.x,y:u.y},idx=0;const SL=PLACE.snowWays.slack;
 const fits=(k        )=>navLineCost(N,price       ,at,cells[k],(gone[k]-gone[idx])*N.res*SL[0]+SL[1])<Infinity;
 while(idx<cells.length-1){
  let far=idx+1;
  for(let k=cells.length-1;k>idx+1;k--){if(navLine(N,at,cells[k])){far=k;break;}}
  /* (7.350) the furthest clear line costs more than the way round: the furthest that does not is found by halving
     between (the next cell always fits; a line to a nearer point lies nearer the way found) */
  if(price&&far>idx+1&&!fits(far)){
   let lo=idx+1,hi=far;
   while(hi-lo>1){const mid=(lo+hi)>>1;if(navLine(N,at,cells[mid])&&fits(mid))lo=mid;else hi=mid;}
   far=lo;
  }
  out.push(cells[far]);at=cells[far];idx=far;
 }
 out.push({x:goal.x,y:goal.y});
 return out;
};
/* Nothing solid on the straight line from where he is to a point. */
P.placeClear=function(a     ,b     ){
 const d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.max(1,Math.ceil(d/.25));
 for(let i=1;i<=n;i++){const t=i/n;if(this.blocked(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,.2))return false;}
 return true;
};
/* Where the drill has the squad, along the square from its ranks (PLACE.drill). */
function drillOffset(t     ){const D2=PLACE.drill,c=((t%D2.cycle)+D2.cycle)%D2.cycle;for(const [a,b,x0,x1] of D2.legs)if(c<b)return x0+(x1-x0)*(c-a)/(b-a);return 0;}
P.placeFollow=function(p     ,dt     ){
 const u=this.unitById(p.unit);
 /* On the square: his place in the ranks moves with the squad, and he marches to keep it. */
 if(p.state==='there'&&p.station&&p.want&&p.want.drill){
  const tx=p.station.x+drillOffset(this.time),ty=p.station.y;
  if(Math.hypot(tx-u.x,ty-u.y)>.15){u.path=[{x:tx,y:ty}];p.pathRef=null;u.routine.pose='walk';return;}
  u.x=tx;u.y=ty;u.path=[];u.routine.pose='attention';u.angle=u.facing=u.head=u.routine.face;
  if(u.posture!==u.stanceOrder)u.posture=u.stanceOrder;
  return;
 }
 if(p.state==='there'){
  /* At his station: facing his work, still, in his pose. */
  if(p.station){u.x=p.station.x;u.y=p.station.y;}
  u.path=[];u.angle=u.facing=u.routine.face;
  /* The head is his own: it looks about a little, at his work mostly. */
  const t=this.time*.13+(p.seed%628)/100;
  u.head=u.routine.face+CinderDMath.sin(t)*.35*CinderDMath.sin(t*.37);
  /* (the airbase 7.23) ...and at what the field gives him to look at: a controller at the aircraft he is working, a man
     out of doors at the one making the noise (src/airbase.ts looksStep), as far round as a neck goes */
  if(p.look){const a=CinderDMath.atan2(p.look.y-u.y,p.look.x-u.x);u.head=u.routine.face+clamp(wrapA(a-u.routine.face),-1.35,1.35);}
  if(u.posture!==u.stanceOrder)u.posture=u.stanceOrder;
  return;
 }
 /* The airbase 7.23: on a stair. Up it, he is at his station when the climb's time is done; down it, he sets off. */
 if(p.state==='stair'){
  u.path=[];
  if(this.time<p.stairUntil)return;
  if(p.stairUp){p.stairUp=false;this.placeArrive(p,{x:p.goal.x,y:p.goal.y,station:p.station},p.want);return;}
  u.routine.z=0;p.state=p.stairThen||'walk';p.tries=0;p.routeAt=0;this.placeRoute(p);
  return;
 }
 const goal=p.state==='route'&&p.route?p.route[p.ri%p.route.length]:p.goal;
 if(!goal){p.state='there';return;}
 const gd=Math.hypot(goal.x-u.x,goal.y-u.y);
 if(gd<.45||gd<1.1&&(!u.path||!u.path.length)&&p.tries>=2){
  if(p.state==='route'){p.ri=(p.ri+1)%p.route.length;p.tries=0;p.routeAt=0;this.placeRoute(p);return;}
  /* (at the foot of the stair to a station that is up it: the climb) */
  if(p.station&&p.station.z>0&&!(u.routine.z>0)){
   p.state='stair';p.stairUp=true;p.stairUntil=this.time+p.station.z/PLACE.stair;u.path=[];p.pathRef=null;
   u.intent='On the stair';return;
  }
  this.placeArrive(p,{x:goal.x,y:goal.y,station:p.station},p.want);
  return;
 }
 /* Somebody else's idea of where he should go — a section closing up, a man sent for ammunition — is not his. */
 if(p.pathRef&&p.pathRef.length&&u.path!==p.pathRef)u.path=p.pathRef;
 /* A way is found on the ground as it was when he asked, and the ground changes: a bowser is driven up and stopped across
    it by the man who then gets down to walk it. A man held still on his way (PLACE.held: under d metres in t seconds)
    whose next leg something solid now stands across (placeClear, his own steps' test: walls, vehicles, an aircraft's
    body, never another man, so a man waiting behind others in a door is not moved by it) asks for his way again from
    where he stands. His tries start again, as the battalion's own held men's do (battalion.ts): a way that has changed
    is not a way he has failed to find, and is no reason to put him where he was going. (Until this only a man with no
    way left asked again: the refueller who drove HAWK 5-1's bowser to her stood against its tank all afternoon.) The
    battalion's men are its own business: it watches them by the same rule. */
 if(u.path&&u.path.length&&!p.bn){
  const H=PLACE.held,m=p.held;
  if(!m||this.time-m.seen>1||Math.hypot(u.x-m.x,u.y-m.y)>H.d)p.held={x:u.x,y:u.y,t:this.time,seen:this.time};
  else{
   m.seen=this.time;
   if(this.time-m.t>H.t){m.t=this.time;if(!this.placeClear(u,u.path[0])){u.path=[];p.pathRef=null;p.tries=0;p.routeAt=0;p.reroutes++;}}
  }
 }else p.held=null;
 if(!u.path||!u.path.length)this.placeRoute(p);
 if(u.path&&u.path.length){const q=u.path[0];u.head=CinderDMath.atan2(q.y-u.y,q.x-u.x);}
};

/* ---- light ---------------------------------------------------------------------------------------------

   The base's own network: the generator, a service to each building, a bulb in every room, floods over the
   park, the square and the gate. power.js does the rest — what is lit, how far it reaches, what the walls stop. */
P.buildPower=function(){
 if(!this.place)return baseBuildPower.apply(this,arguments);
 const PL=this.place,G=PL.power;
 const Pw=this.emptyPower?this.emptyPower(2,'intact'):null;
 if(!Pw||!G)return Pw;
 Pw.feedDead=true;
 const src=S.powerModel&&S.powerModel.source||{room:{I:150,z:2.6,cut:.4,colour:[1,.86,.62]},flood:{I:8000,z:5.5,cut:.45,half:.62,colour:[.93,.96,1]}};
 const node=(kind     ,x     ,y     ,z     ,up     ,extra     )=>{const n={id:Pw.nodes.length,kind,x,y,z,up,hp:100,dead:false,cut:false,live:false,fuse:false,...extra};Pw.nodes.push(n);return n;};
 const gen=node('genset',G.genset.x,G.genset.y,1,-1,{fuel:PLACE.genset.fuel,hp:120,place:true});
 const light=(kind     ,x     ,y     ,z     ,nodeId     ,extra     )=>{const s=src[kind]||src.room;const l={id:Pw.lights.length,kind,x,y,z,node:nodeId,I:s.I,colour:s.colour,cut:s.cut,on:false,broken:false,hp:40,lit:false,patch:null,flicker:0,team:null,...extra};Pw.lights.push(l);return l;};
 for(const b of this.buildings){
  if(!b.place)continue;
  const svc=node('service',b.x,b.y,3,gen.id,{building:b.id});
  for(const r of b.rooms){
   const n=Math.max(1,Math.round((r.x1-r.x0)*(r.y1-r.y0)/60));
   /* A big room has more than one bulb: one in each part of it. */
   const cols=Math.ceil(Math.sqrt(n*(r.x1-r.x0)/Math.max(1,r.y1-r.y0))),rows=Math.ceil(n/cols);
   for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const x=r.x0+(i+.5)*(r.x1-r.x0)/cols,y=r.y0+(j+.5)*(r.y1-r.y0)/rows;
    light('room',x,y,(this.heightAt?.(x,y)||0)+Math.min(2.6,(b.ceiling||2.8)-.2),svc.id,{building:b.id,room:r.id,roomKey:r.key,rx0:r.x0,ry0:r.y0,rx1:r.x1,ry1:r.y1});
   }
  }
 }
 for(const f of G.floods||[])light('flood',f.x,f.y,(this.heightAt?.(f.x,f.y)||0)+(f.field?13:5.5),gen.id,{yaw:f.yaw,half:.62,on:!f.field,place:true,field:!!f.field});
 Pw.poles=0;
 return Pw;
};
/* A room's lights are on when somebody is awake and working in it after dark, and the barrack rooms go dark at
   lights out. The cyber cell stays dark: nobody is in it. */
P.placeLightRooms=function(force     ){
 const PL=this.place,Pw=this.power;if(!PL||!Pw||!Pw.lights)return;
 const h=this.placeHour();
 const occupied=new Map();
 for(const p of PL.people){
  const u=this.unitById(p.unit);if(!u||!u.alive)continue;
  const asleep=p.want&&p.want.pose==='lie'&&p.state==='there'&&p.kind!=='patient';
  for(const [key,r] of Object.entries     (PL.rooms)){
   if(!r.inside)continue;
   if(u.x>r.x0&&u.x<r.x1&&u.y>r.y0&&u.y<r.y1){if(!asleep)occupied.set(key,true);else if(!occupied.has(key))occupied.set(key,false);break;}
  }
 }
 let changed=false;
 for(const l of Pw.lights){
  if(l.kind!=='room'){
   /* (the airbase 7.23) the apron's floods are the tower's to switch: a field in reach of the guns shows no light it
      does not need (src/airbase.ts lightsStep) */
   const want=l.field?!!(this.airbase&&this.airbase.lit&&this.airbase.lit.apron):true;
   if(l.place&&l.on!==want){l.on=want;changed=true;}
   continue;
  }
  let on=!!occupied.get(l.roomKey);
  /* The ward keeps a light on all night for the orderly. */
  if(l.roomKey==='ward'&&PL.people.some((p     )=>p.kind==='patient'))on=on||h<6||h>=21;
  if(l.roomKey==='corridor'||l.roomKey==='reception')on=on||PL.people.some((p     )=>p.nightDuty);
  if(on!==l.on){l.on=on;changed=true;}
 }
 if(changed||force)this.energise?.();
};
/* The sky by the place's clock, continuous: the half hour of twilight each side of sunrise and sunset. */
P.ambientLux=function(){
 if(!this.place)return baseLux.call(this);
 const h=this.placeHour(),K=PLACE.sky;
 const up=Math.min(h-K.rise+K.twilight,K.set+K.twilight-h)/K.twilight;
 const t=clamp(up,0,1);
 return K.night*Math.pow(K.day/K.night,t*t*(3-2*t));
};
if(baseRoomDiscipline)P.roomDiscipline=function(){if(this.place)return;return baseRoomDiscipline.apply(this,arguments);};
if(baseShootOut)P.shootOutLights=function(){if(this.place)return;return baseShootOut.apply(this,arguments);};

/* ---- the battle's own machinery, stood down -------------------------------------------------------------- */

P.thinkUnit=function(u     ){
 if(this.place&&u&&u.placePid&&u.alive&&!u.possessed)return;
 return baseThink.call(this,u);
};
if(basePace)P.choosePace=function(u     ){
 if(this.place&&u&&u.placePid&&!u.possessed){u.pace=u.pace==='run'?'run':u.pace==='slow'?'slow':'walk';return;}
 return basePace.apply(this,arguments);
};
if(baseBodyWant)P.bodyWant=function(u     ,moving     ,travel     ){
 if(this.place&&u&&u.placePid&&!u.possessed&&!moving&&u.routine)return u.routine.face;
 return baseBodyWant.apply(this,arguments);
};
if(baseReorg)P.reorganiseForce=function(){if(this.place)return;return baseReorg.apply(this,arguments);};
(S.missionHooks??=[]).unshift(function(         ){
 if(!this.place)return null;
 return{type:'CUSTOM',plan:function(t     ,free     ,picture     ,tasks     ,why     ){why.push('The base: nobody here is being sent anywhere by the battle');},reason:'A look round the base'};
});
P.resolveObjectives=function(dt     ){if(this.place)return;return baseResolve.apply(this,arguments);};
if(baseBreak)P.checkBreakOff=function(){if(this.place)return;return baseBreak.apply(this,arguments);};
if(baseCulm)P.checkCulmination=function(){if(this.place)return;return baseCulm.apply(this,arguments);};
if(baseAfter)P.aftermathApplies=function(){return this.place?false:baseAfter.call(this);};
const baseUnderAI=P.vehicleUnderAI;
P.vehicleUnderAI=function(v     ){
 if(v&&(v.placeHeld||v.handDriven))return false;
 return baseUnderAI?baseUnderAI.call(this,v):(v.team===1||this.autoplay);
};

P.step=function(dt     ){
 baseStep.call(this,dt);
 if(this.place)this.placeStep(dt);
};

/* ---- into a vehicle and out of it (the airbase 7.23) ---------------------------------------------------------

   A vehicle of the base moves when a man of the base is at its wheel, and carries who climbed into it. The seats are
   the battle's (embark.js takeSeat, the same record a section's lift fills); the driver's is the vehicle's own Driver
   station (armor.js: a vehicle with nobody able in it has no mobility), which was manned by nobody the battle knew
   and is now manned by the man who got in. */
P.placeEmpty=function(v     ){
 if(!v||!v.vehicle)return;
 this.ensureVehicle(v);this.clearSeats?.(v);
 for(const c of v.crew||[])if(!c.passenger){c.dismounted=true;c.unitId=null;}
 v.placeEmpty=true;v.parked=true;v.wheel=null;
};
/* Where a man stands to get in: the driver's door, or the tailboard. The door is on the driver's side of the cab (a
   3-tonner is driven from the right, and the place its driver works at beside it, above, has always been on that side:
   on the other he would be shouldering the next lorry's driver out of the gap between them). (Real sides 7.239) on its
   class's side (boarding.js driveSide): the right for the 3-tonner, as it was. */
P.placeDoor=function(v     ,which     ){
 const a=v.angle||0,f={x:CinderDMath.cos(a),y:CinderDMath.sin(a)},r={x:-f.y,y:f.x},hw=(v.w||6)/2,hd=(v.d||2.4)/2;
 const BD=S.boardingModel,D=BD&&BD.driveSide&&this.vehicleClass?BD.driveSide(this.vehicleClass(v)):1;
 if(which==='tail')return{x:v.x-f.x*(hw+1.1),y:v.y-f.y*(hw+1.1),face:a};
 return{x:v.x+f.x*(hw-1.3)+D*r.x*(hd+.75),y:v.y+f.y*(hw-1.3)+D*r.y*(hd+.75),face:a-D*Math.PI/2};
};
P.placeMount=function(u     ,v     ,asDriver     ){
 if(!u||!v||u.mounted||!u.alive)return false;
 if(!asDriver)return !!this.takeSeat&&this.takeSeat(v,u);
 this.ensureVehicle(v);
 const d=(v.crew||[]).find((c     )=>c.station==='Driver'&&!c.passenger);
 if(!d||d.unitId!=null&&d.unitId!==u.id)return false;
 const per=u.person||{};
 d.name=per.name||d.name;d.unitId=u.id;d.personRef=per;d.dismounted=false;d.condition='Able';
 /* (The evacuation 7.87) and he drives with his own hands: his training, not the skill of the crewman the vehicle was made
    with (crew.js), which the seat had kept (driver.ts driverOf reads a driving figure first, then training) */
 if(per.training!=null){d.training=per.training;d.driving=undefined;}
 u.alive=false;u.editorRemoved=true;u.mounted=v.id;u.embarkedUnit=true;u.seat=null;u.path=[];u.goal=null;
 u.intent='At the wheel of the '+this.vehicleClass(v).name;
 u.x=v.x;u.y=v.y;CinderSim.menMoved();
 v.wheel=u.id;
 return true;
};
P.placeDismount=function(u     ,v     ,at     ){
 if(!u||!v||u.mounted!==v.id)return false;
 const d=(v.crew||[]).find((c     )=>c.unitId===u.id&&!c.passenger);
 if(d){d.dismounted=true;d.unitId=null;if(v.wheel===u.id){v.wheel=null;v.path=[];}}
 else{const o=(v.occupants||[]).find((o     )=>o.unitId===u.id&&!o.dismounted);if(o)o.dismounted=true;}
 const p=at||this.placeDoor(v,d?'driver':'tail');
 u.x=p.x;u.y=p.y;u.alive=true;u.editorRemoved=false;u.mounted=null;u.embarkedUnit=false;u.seat=null;u.path=[];u.goal=null;
 if(this.markPlaced)this.markPlaced(u);u._vx=0;u._vy=0;u._lx=u.x;u._ly=u.y;
 CinderSim.menMoved();
 return true;
};
/* The player's own hands on a wheel (drive.js takeWheel) are a driver too, for as long as they are on it. */
{const take=P.takeWheel,leave=P.leaveWheel;
 if(take)P.takeWheel=function(v     ){
  const ok=take.apply(this,arguments);
  if(ok&&v&&v.placeEmpty&&v.wheel==null){const d=(v.crew||[]).find((c     )=>c.station==='Driver'&&!c.passenger);if(d){d.dismounted=false;v.handAtWheel=true;}}
  return ok;
 };
 if(leave)P.leaveWheel=function(v     ){
  const r=leave.apply(this,arguments);
  if(v&&v.handAtWheel){const d=(v.crew||[]).find((c     )=>c.station==='Driver'&&!c.passenger);if(d&&d.unitId==null)d.dismounted=true;v.handAtWheel=false;}
  return r;
 };
}

/* ---- you (the command room 7.9.6) ---------------------------------------------------------------------------

   The player's own man: one more of the company's at the place, made when the player asks to walk it as himself
   (you.js), out of fighting order as the staff are (no rifle, no webbing, a cap), with his own name and the body that name
   has in every battle (physique.js keys a body by the person's portrait key, so his height and his reach are his own
   every time he comes). Nobody's routine drives him: PL.people does not list him, and the place's wrappers above treat a
   man with a placePid who is not held as one who stands where he was left. One of him at a time. */
P.placeYou=function(rec     ,at     ,face     ){
 const PL=this.place;if(!PL||!this.newInfantry)return null;
 const had=PL.you!=null?this.unitById(PL.you):null;
 if(had&&had.alive&&!had.editorRemoved)return had;
 const mine=this.units.filter((v     )=>v.team===0&&!v.editorRemoved);
 const squad=mine.length?mine[mine.length-1].squad:null;
 const p=at&&Number.isFinite(at.x)&&Number.isFinite(at.y)?at:(PL.spots.gate||{x:this.map.w/2,y:this.map.h/2});
 const u=this.newInfantry(0,'RIFLE',squad,{x:clamp(p.x,1,this.map.w-1),y:clamp(p.y,1,this.map.h-1)});
 if(!u)return null;
 const r=rec||{};
 const per=this.ensurePerson?this.ensurePerson(u):null;
 if(per){
  /* (his own dice with his own name, not the made-up man's he was made as: see the place's people above) */
  if(r.name){per.name=r.name;per.nameKey=undefined;}
  per.portraitKey='you:'+(r.seed>>>0);per.rank=r.rank||per.rank;per.decision='';per.state='Settled';
  if(u.physique!==undefined)u.physique=undefined;   // a body drawn before his name was his would not be his
 }
 const f=Number.isFinite(face)?face:0;
 u.placePid='you';u.you=true;
 u.manual=true;u.roe='hold';u.path=[];u.goal=null;u.posture='stand';u.stanceOrder='stand';u.pace='walk';
 u.angle=u.facing=u.head=f;u.intent='You';
 u.routine={pose:'walk',unarmed:true,dress:'barracks',face:f};
 PL.you=u.id;
 this.rebuildSpatial?.();
 return u;
};

/* What the screens read. */
P.placeReport=function(){
 const PL=this.place;if(!PL)return null;
 const rooms     ={};
 for(const p of PL.people){const u=this.unitById(p.unit);if(!u)continue;
  for(const [k,r] of Object.entries     (PL.rooms))if(u.x>r.x0&&u.x<r.x1&&u.y>r.y0&&u.y<r.y1){(rooms[k]??=[]).push(p.pid);break;}}
 return{key:PL.key,label:LAYOUTS[PL.key].label,hour:this.placeHour(),clock:this.placeClockText(),speed:PL.speed,
  people:PL.people.map((p     )=>{const u=this.unitById(p.unit);return{pid:p.pid,name:p.name,kind:p.kind,cell:p.cell||null,campaignId:p.campaignId||null,
   unit:p.unit,doing:u?u.intent:'',state:p.state,room:p.want&&p.want.room||null,fatigue:p.fatigue||0,hours:p.hours||null,trade:p.trade||null,nightDuty:!!p.nightDuty};}),
  rooms,lights:this.power?this.power.lights.filter((l     )=>l.kind==='room'&&l.lit).length:0};
};

if(typeof module!=='undefined'&&module.exports)module.exports=PLACE;
})(typeof globalThis!=='undefined'?globalThis:this);
