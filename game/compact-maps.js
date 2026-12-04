/* GENERATED from src/compact-maps.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Small maps: one building, fought over properly.

   The generated districts are 180 to 640 metres across and every engagement in them happens at
   a hundred metres or more. That is one kind of battle. This is the other kind — forty metres
   of ground, a single structure, and a fight decided by who is standing in which room.

   Making a small map is not making a big map smaller. Three things have to change together or
   the result is a big map's fight in a small box:

   - INTERIOR GEOMETRY. On open ground at 40 m everybody can see everybody, so the map has to
     be made of rooms. Every layout here is authored wall by wall: partitions, doorways that
     are real gaps, windows at real heights, a corridor that breaks the line down the length of
     the building. What stops a bullet and what stops a sightline are the same walls the AI is
     already pathing around, so the existing cover, entrance and building-clearing behaviour
     works unchanged — it simply has far more to work with.
   - FORCE SIZE. Two sections a side, not four. Forty men in a farmhouse is not close combat,
     it is a queue.
   - OBJECTIVES INSIDE THE BUILDING. The sectors are placed in rooms, so holding one means
     standing in it and the fight goes where the building is, not around it.

   Everything else — perception, ballistics, wounds, ammunition, the command net — is untouched
   and behaves correctly at these distances because none of it was written in terms of map
   size. The engagement standoff clamps at 12 m, which is what puts a machine gunner in a
   doorway instead of 250 m away. */
(function(root){
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const setup=P.setup;

const LAYOUTS     ={};
S.compactLayouts=LAYOUTS;

/* ---- authoring helpers -------------------------------------------------------------------

   `wall` runs a wall between two points with optional gaps for doors, so a doorway is an
   actual absence of geometry rather than a flag. Everything is in metres. */
function author(sim     ){
 const api={
  wall(x1     ,y1     ,x2     ,y2     ,opt     ){
   opt=opt||{};
   const material=opt.material||'brick',h=opt.h===undefined?2.8:opt.h,
         t=opt.t===undefined?.45:opt.t,hp=opt.hp===undefined?260:opt.hp,z=opt.z||0;
   const horizontal=Math.abs(x2-x1)>=Math.abs(y2-y1);
   const from=horizontal?Math.min(x1,x2):Math.min(y1,y2),to=horizontal?Math.max(x1,x2):Math.max(y1,y2);
   /* Gaps are given as [centre, width] along the wall. A segment is emitted for each run
      between them, so a door is a hole a man can walk and shoot through. */
   const gaps=(opt.gaps||[]).slice().sort((a     ,b     )=>a[0]-b[0]);
   let cursor=from;
   const pieces=[];
   for(const [centre,width] of gaps){
    const start=centre-width/2,end=centre+width/2;
    if(start>cursor)pieces.push([cursor,start]);
    cursor=Math.max(cursor,end);
   }
   if(cursor<to)pieces.push([cursor,to]);
   const made=[];
   for(const [a,b] of pieces){
    if(b-a<.15)continue;
    const mid=(a+b)/2,length=b-a;
    const o=horizontal
     ?sim.object(mid,y1,length,t,h,material,hp,z)
     :sim.object(x1,mid,t,length,h,material,hp,z);
    if(opt.building!==undefined)o.building=opt.building;
    made.push(o);
   }
   return made;
  },
  /* A window is a wall with a low sill and a lintel above it: two stacked pieces with a real
     gap between them, which is what makes firing through it posture-dependent. */
  window(x1     ,y1     ,x2     ,y2     ,opt     ){
   opt=opt||{};
   const sill=opt.sill===undefined?.95:opt.sill,head=opt.head===undefined?2.05:opt.head;
   const low=api.wall(x1,y1,x2,y2,{...opt,h:sill,gaps:[]});
   const high=api.wall(x1,y1,x2,y2,{...opt,h:2.8-head,z:head,gaps:[]});
   return low.concat(high);
  },
  prop(x     ,y     ,w     ,d     ,h     ,material     ,hp     ){const o=sim.object(x,y,w,d,h,material||'wood',hp||70);return o;},
  building(x     ,y     ,w     ,d     ){const b={id:sim.buildings.length,x,y,w,d};sim.buildings.push(b);return b;}
 };
 return api;
}

/* ---- the layouts ------------------------------------------------------------------------- */

/* One farmhouse, an outbuilding, a yard wall. The house has four rooms, a hallway that runs
   through it, windows on every face and two doors — which means it can be entered from two
   sides and cleared room by room, and the man holding the back bedroom cannot see the front
   door. */
LAYOUTS.farmhouse={
 key:'farmhouse',label:'Farmhouse',w:52,h:38,squads:2,men:6,vehicles:0,
 note:'One house, four rooms, two doors. Cleared room by room or not at all.',
 build(sim     ,a     ){
  const b=a.building(26,19,16,12),x=26,y=19,w=16,d=12;
  const id=b.id,wall=(x1     ,y1     ,x2     ,y2     ,o     )=>a.wall(x1,y1,x2,y2,{building:id,...o});
  // Outer shell: doors north and south, windows east and west.
  wall(x-w/2,y-d/2,x+w/2,y-d/2,{gaps:[[x-3,1.2]]});
  wall(x-w/2,y+d/2,x+w/2,y+d/2,{gaps:[[x+4,1.2]]});
  a.window(x-w/2,y-d/2,x-w/2,y+d/2,{building:id});
  a.window(x+w/2,y-d/2,x+w/2,y+d/2,{building:id});
  // Hallway down the middle, rooms off it.
  wall(x-2,y-d/2,x-2,y+d/2,{gaps:[[y-3,1.1],[y+3,1.1]],material:'wood',h:2.6,hp:70});
  wall(x+3,y-d/2,x+3,y+d/2,{gaps:[[y+1,1.1]],material:'wood',h:2.6,hp:70});
  wall(x-w/2,y,x-2,y,{gaps:[[x-6,1.1]],material:'wood',h:2.6,hp:70});
  wall(x+3,y-1,x+w/2,y-1,{gaps:[[x+6,1.1]],material:'wood',h:2.6,hp:70});
  // Furniture: something to get behind inside each room.
  a.prop(x-5,y-4,1.8,.9,1.1);a.prop(x-5,y+4,1.6,1.6,.9);
  a.prop(x+6,y+3,2,.8,1.05);a.prop(x+.5,y+4.5,.9,.9,1.2);
  // Outbuilding and yard wall: cover for the approach, and a second thing to fight over.
  const shed=a.building(12,28,7,6);
  a.wall(9,25,16,25,{building:shed.id,material:'wood',h:2.3,hp:90,gaps:[[13,1.3]]});
  a.wall(9,31,16,31,{building:shed.id,material:'wood',h:2.3,hp:90});
  a.wall(9,25,9,31,{building:shed.id,material:'wood',h:2.3,hp:90});
  a.wall(16,25,16,31,{building:shed.id,material:'wood',h:2.3,hp:90,gaps:[[28,1.2]]});
  a.wall(6,8,30,8,{material:'brick',h:1.15,hp:200,gaps:[[18,2]]});
  a.wall(36,10,36,30,{material:'brick',h:1.15,hp:200,gaps:[[20,2.2]]});
  for(const [px,py] of [[42,14],[44,26],[8,18],[20,33]])a.prop(px,py,2.2,1.6,1.1,'sand',220);
  return{
   sectors:[{name:'HOUSE',x:26,y:19},{name:'YARD',x:20,y:28},{name:'TRACK',x:41,y:20}],
   bases:[5,47]
  };
 }
};

/* One industrial hall, and nothing else worth standing behind. Internally it is bays: a row
   of machine plinths, a raised office at one end, and racking that breaks every long line.
   It is the map where a shotgun is the right weapon. */
LAYOUTS.warehouse={
 key:'warehouse',label:'Machine hall',w:46,h:34,squads:2,men:6,vehicles:0,
 note:'One roofless hall. Bays, racking and a raised office; nothing is more than 30 m away.',
 build(sim     ,a     ){
  const b=a.building(23,17,30,20),x=23,y=17,w=30,d=20,id=b.id;
  const wall=(x1     ,y1     ,x2     ,y2     ,o     )=>a.wall(x1,y1,x2,y2,{building:id,material:'concrete',hp:420,...o});
  wall(x-w/2,y-d/2,x+w/2,y-d/2,{gaps:[[x-9,3.2],[x+8,3.2]]});          // two loading doors
  wall(x-w/2,y+d/2,x+w/2,y+d/2,{gaps:[[x+2,3.2]]});
  wall(x-w/2,y-d/2,x-w/2,y+d/2,{gaps:[[y+5,1.4]]});
  a.window(x+w/2,y-d/2,x+w/2,y+d/2,{building:id,material:'concrete',hp:420});
  // Racking: parallel runs with staggered gaps, so no line crosses the hall unbroken.
  for(let i=0;i<4;i++){
   const rx=x-10+i*7;
   a.wall(rx,y-d/2+2,rx,y+d/2-2,{material:'steel',h:2.2,hp:320,t:.6,
    gaps:[[y+(i%2?-3:3),2.4]]});
  }
  // The office: a raised box in the corner with one door and a window over the floor.
  a.wall(x+4,y-d/2+1,x+w/2-1,y-d/2+1,{material:'brick',h:2.6,hp:240,gaps:[[x+9,1.2]]});
  a.wall(x+4,y-d/2+1,x+4,y-d/2+6,{material:'brick',h:2.6,hp:240});
  a.wall(x+4,y-d/2+6,x+w/2-1,y-d/2+6,{material:'brick',h:2.6,hp:240,gaps:[[x+12,1.2]]});
  for(const [px,py] of [[x-13,y-6],[x-13,y+6],[x+12,y+7],[x+1,y-7]])a.prop(px,py,2.4,1.8,1.2,'steel',300);
  for(const [px,py] of [[6,6],[40,29],[6,29]])a.prop(px,py,2.6,1.8,1.15,'concrete',300);
  return{
   sectors:[{name:'FLOOR',x:23,y:17},{name:'OFFICE',x:32,y:9},{name:'DOCK',x:14,y:7}],
   bases:[4,42]
  };
 }
};

/* Four small houses round a junction. The buildings are tiny — two rooms each — but there are
   four of them and the open ground between them is swept from every window. */
LAYOUTS.crossroads={
 key:'crossroads',label:'Crossroads',w:56,h:42,squads:2,men:7,vehicles:1,
 note:'Four small houses around a junction, and thirty metres of open street between them.',
 build(sim     ,a     ){
  const place=(cx     ,cy     ,door     )=>{
   const b=a.building(cx,cy,10,8),id=b.id;
   const wall=(x1     ,y1     ,x2     ,y2     ,o     )=>a.wall(x1,y1,x2,y2,{building:id,...o});
   wall(cx-5,cy-4,cx+5,cy-4,{gaps:door==='n'?[[cx,1.2]]:[]});
   wall(cx-5,cy+4,cx+5,cy+4,{gaps:door==='s'?[[cx,1.2]]:[]});
   wall(cx-5,cy-4,cx-5,cy+4,{gaps:door==='w'?[[cy,1.2]]:[]});
   wall(cx+5,cy-4,cx+5,cy+4,{gaps:door==='e'?[[cy,1.2]]:[]});
   a.window(cx-5,cy-4,cx-5,cy+4,{building:id});
   a.window(cx+5,cy-4,cx+5,cy+4,{building:id});
   wall(cx,cy-4,cx,cy+4,{material:'wood',h:2.5,hp:70,gaps:[[cy+2,1.1]]});
   a.prop(cx-3,cy+2,1.6,.9,1.1);
  };
  place(14,12,'s');place(42,12,'s');place(14,30,'n');place(42,30,'n');
  for(const [px,py] of [[28,8],[28,34],[22,21],[34,21],[7,21],[49,21]])a.prop(px,py,2.4,1.4,1.1,'sand',220);
  a.wall(24,17,32,17,{material:'concrete',h:1.2,hp:320});
  a.wall(24,25,32,25,{material:'concrete',h:1.2,hp:320});
  return{
   sectors:[{name:'JUNCTION',x:28,y:21},{name:'NORTH ROW',x:28,y:12},{name:'SOUTH ROW',x:28,y:30}],
   bases:[5,51]
  };
 }
};

/* One block of flats. A stairwell core, a corridor, six rooms off it, and balconies on the
   long face. The most intricate of the four and the most unpleasant to clear. */
LAYOUTS.tenement={
 key:'tenement',label:'Tenement block',w:44,h:32,squads:2,men:6,vehicles:0,
 note:'A single block: corridor, stairwell core and six rooms. Clearing it takes a plan.',
 build(sim     ,a     ){
  const b=a.building(22,16,26,16),x=22,y=16,w=26,d=16,id=b.id;
  const wall=(x1     ,y1     ,x2     ,y2     ,o     )=>a.wall(x1,y1,x2,y2,{building:id,material:'concrete',hp:400,...o});
  wall(x-w/2,y-d/2,x+w/2,y-d/2,{gaps:[[x-8,1.3],[x+7,1.3]]});
  wall(x-w/2,y+d/2,x+w/2,y+d/2,{gaps:[[x,1.4]]});
  wall(x-w/2,y-d/2,x-w/2,y+d/2,{gaps:[[y,1.3]]});
  wall(x+w/2,y-d/2,x+w/2,y+d/2,{gaps:[[y,1.3]]});
  // The corridor: two long walls with doors, running the length of the block.
  wall(x-w/2+1,y-2.5,x+w/2-1,y-2.5,{material:'brick',hp:240,
   gaps:[[x-9,1.1],[x-3,1.1],[x+4,1.1],[x+9,1.1]]});
  wall(x-w/2+1,y+2.5,x+w/2-1,y+2.5,{material:'brick',hp:240,
   gaps:[[x-7,1.1],[x+1,1.1],[x+8,1.1]]});
  // Cross-walls between rooms.
  for(const rx of [x-6,x,x+6]){
   a.wall(rx,y-d/2+1,rx,y-2.5,{building:id,material:'brick',hp:240});
   a.wall(rx+2,y+2.5,rx+2,y+d/2-1,{building:id,material:'brick',hp:240});
  }
  // Stairwell core: solid, and it blocks the corridor's line down the middle.
  a.wall(x-1.6,y-2.5,x-1.6,y+2.5,{building:id,material:'concrete',hp:500});
  a.wall(x+1.6,y-2.5,x+1.6,y+2.5,{building:id,material:'concrete',hp:500});
  for(const [px,py] of [[x-10,y-6],[x+9,y-6],[x-9,y+6],[x+10,y+6]])a.prop(px,py,1.6,.9,1.1);
  // Outside: a low wall and a couple of skips, so the approach is not bare.
  a.wall(6,6,38,6,{material:'brick',h:1.15,hp:200,gaps:[[16,2],[30,2]]});
  a.wall(6,26,38,26,{material:'brick',h:1.15,hp:200,gaps:[[22,2.4]]});
  for(const [px,py] of [[9,16],[36,16],[22,3],[22,29]])a.prop(px,py,2.6,1.7,1.4,'steel',280);
  return{
   sectors:[{name:'CORRIDOR',x:22,y:16},{name:'WEST END',x:12,y:16},{name:'EAST END',x:32,y:16}],
   bases:[4,40]
  };
 }
};

/* A walled compound: rooms around three sides of a courtyard, one gate, one breach in the
   back wall. Attacking it is the problem; the courtyard is a killing area. */
LAYOUTS.compound={
 key:'compound',label:'Walled compound',w:50,h:40,squads:2,men:7,vehicles:1,
 note:'Rooms on three sides of a courtyard, one gate, one breach. The yard is swept.',
 build(sim     ,a     ){
  const x=25,y=20;
  // Perimeter: one gate south, one breach in the north wall.
  a.wall(8,6,42,6,{material:'brick',h:3.2,hp:420,gaps:[[31,2.2]]});
  a.wall(8,34,42,34,{material:'brick',h:3.2,hp:420,gaps:[[24,2.6]]});
  a.wall(8,6,8,34,{material:'brick',h:3.2,hp:420});
  a.wall(42,6,42,34,{material:'brick',h:3.2,hp:420});
  // Three ranges of rooms inside the wall.
  const range=(cx     ,cy     ,w     ,d     ,doors     )=>{
   const b=a.building(cx,cy,w,d),id=b.id;
   a.wall(cx-w/2,cy-d/2,cx+w/2,cy-d/2,{building:id,gaps:doors.n||[]});
   a.wall(cx-w/2,cy+d/2,cx+w/2,cy+d/2,{building:id,gaps:doors.s||[]});
   a.wall(cx-w/2,cy-d/2,cx-w/2,cy+d/2,{building:id,gaps:doors.w||[]});
   a.wall(cx+w/2,cy-d/2,cx+w/2,cy+d/2,{building:id,gaps:doors.e||[]});
   return id;
  };
  const west=range(13,20,8,18,{e:[[16,1.2],[24,1.2]]});
  a.wall(13,20,17,20,{building:west,material:'wood',h:2.5,hp:70});
  const north=range(27,11,20,8,{s:[[22,1.2],[32,1.2]]});
  a.wall(27,7,27,15,{building:north,material:'wood',h:2.5,hp:70,gaps:[[13,1.1]]});
  const east=range(37,24,8,14,{w:[[20,1.2],[28,1.2]]});
  a.wall(33,24,41,24,{building:east,material:'wood',h:2.5,hp:70,gaps:[[37,1.1]]});
  for(const [px,py] of [[24,24],[30,27],[19,29],[34,31]])a.prop(px,py,2.2,1.5,1.1,'sand',220);
  for(const [px,py] of [[46,14],[4,26],[24,37]])a.prop(px,py,2.4,1.8,1.2,'concrete',320);
  return{
   sectors:[{name:'COURTYARD',x:25,y:24},{name:'NORTH RANGE',x:27,y:11},{name:'GATE',x:31,y:8}],
   bases:[4,46]
  };
 }
};

/* ---- installation ------------------------------------------------------------------------- */

P.setup=function(){
 setup.call(this);
 /* (The country at scale) a skirmish of a kilometre and more is laid as a window of a world (country-scale.ts) */
 const layout=LAYOUTS[S.settings&&S.settings.compactLayout]||(this.groundAtScale&&this.groundAtScale()?LAYOUTS.country:null);
 // Economy/survival own headquarters and logistics positioned on the generated map.
 // Replacing that map left those facilities outside the playable area.
 if(!layout||this.mode!=='skirmish')return;
 this.applyCompactLayout(layout);
};

P.applyCompactLayout=function(layout     ){
 this.compactLayout=layout.key;
 this.map={w:layout.w,h:layout.h};
 /* Everything the generators made is discarded: this is an authored map, and a leftover
    140-metre hill or a randomly placed compound would sit on top of the geometry below. */
 this.objects=[];this.buildings=[];this.zones=[];this.relief=[];this.roads=[];
 this.sites=[];this.smokes=[];if(this.smokeField)this.smokeField=null;this.ammoCaches=[];
 const result=layout.build(this,author(this))||{};
 this.objects.forEach((o     ,i     )=>o.id=i);
 this.bases=result.bases||[4,layout.w-4];
 this.sectors=(result.sectors||[{name:'CENTRE',x:layout.w/2,y:layout.h/2}])
  .map((p     ,i     )=>({...p,id:i,control:0,owner:-1,weight:i===0?1.3:1,contested:false}));

 /* Force size. Two sections a side and no more than the layout says, because the layout was
    designed around that number; the rest are removed before they are ever drawn. */
 const keep=new Set();
 for(const team of [0,1]){
  /* A layout can size the two sides differently (a defended beach is held by fewer than attack it). */
  const squads=this.squads.filter((s     )=>s.team===team).slice(0,layout.squadsFor?layout.squadsFor(team,this):layout.squads);
  for(const squad of squads){
   const members=this.units.filter((u     )=>u.squad===squad.key).slice(0,layout.men);
   for(const u of members)keep.add(u);
  }
 }
 this.units=this.units.filter((u     )=>keep.has(u));
 const alive=new Set(this.units.map((u     )=>u.squad));
 this.squads=this.squads.filter((s     )=>alive.has(s.key));
 this.squads.forEach((s     )=>{s.initial=this.units.filter((u     )=>u.squad===s.key).length;});
 this.units.forEach((u     ,i     )=>u.id=i);
 this.resetCommandNet?.();
 this.vehicles=this.vehicles.slice(0,layout.vehicles*2);
 this.tank=this.vehicles[0]||this.tank;

 /* No aid post a side any more (Field Kit 3.1): the wounded go to a collection point, and an aid tent
    is put up in the battle by whoever can be spared (field-medicine.js). */
 this.objects.forEach((o     ,i     )=>o.id=i);
 this.rebuildSpatial();

 /* (The country at scale) a layout may deploy its forces itself: the skirmish laid at scale spreads its squads along
    start lines kilometres long (country-scale.ts). */
 if(layout.deploy)layout.deploy(this);
 else{
 /* Vehicles first: `blocked` counts them, so men deployed before the armour is parked can end
    up standing inside it. */
 for(const [i,v] of this.vehicles.entries()){
  v.x=clamp(this.bases[i%2]+(i%2?-2:2),3,layout.w-3);
  v.y=clamp(layout.h*.5+(i>1?7:-7),4,layout.h-4);
  v.path=[];v.angle=i%2?Math.PI:0;
 }
 // Deploy: each side along its own edge, spread across the depth of the map, clear of walls.
 for(const squad of this.squads){
  const members=this.units.filter((u     )=>u.squad===squad.key);
  const lane=layout.h*(.25+(squad.index%3)*.25);
  members.forEach((u     ,i     )=>{
   let p={x:this.bases[squad.team]+(i%2)*1.2,y:clamp(lane+Math.floor(i/2)*1.4-2,3,layout.h-3)};
   /* Widen the search as it fails: a couple of metres around the start line first, then that
      side's whole third of the map. A man left standing in a wall is a man who cannot move. */
   for(let tries=0;this.blocked(p.x,p.y,.35)&&tries<120;tries++){
    const spread=tries<40?4:tries<80?10:layout.w/3;
    p={x:clamp(this.bases[squad.team]+(this.random()-.5)*spread,3,layout.w-3),
       y:clamp(3+this.random()*(layout.h-6),3,layout.h-3)};
   }
   u.x=p.x;u.y=p.y;u.path=[];u.goal=null;u.angle=squad.team?Math.PI:0;
  });
 }
 }
 this.rebuildSpatial();
 this.operationLimit=layout.limit?layout.limit(this):420;
 this.log('COMPACT OPERATION',layout.label+' · '+layout.w+' × '+layout.h+' m · '+
  this.units.length+' infantry. '+layout.note);
};
})(typeof globalThis!=='undefined'?globalThis:this);
