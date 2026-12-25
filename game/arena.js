/* GENERATED from src/arena.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The arena (7.189): a training hall where the battle's own men are measured.

   Three floors, fifty, a hundred and two hundred and fifty metres square; on each a problem, from an empty floor to a
   village, every one built to ask something particular of a man (who sees first, angles, rooms, search, fire and
   movement); and any match on it, one against one to one against twenty, or a section against a section, each side
   at its own grade from a man who has never been trained to the best there is. A round is short, it is watched from
   above, and the next one starts on its own; the hall keeps the tally.

   ONE WORLD. Nothing here fights. The men are the battle's soldiers, made by the skirmish as every soldier is, with
   their eyes, their nerves, their weapons and their wounds; the walls are the battle's structures, which stop rounds,
   eyes and feet as any wall does; the orders are a company's, carried out by the section drills every battle uses.
   What the arena adds is the place (its floor, its walls, its look), who is put into it, at what grade, with what,
   and the record: what each man saw and when, what he fired and what he hit (arena.record, an engine system that only
   reads). The look is drawing only (gl-core.ts material 7, kinds 4 to 9; sim.scenery).

   THE CONTRACT
   S.arenaModel                 {on}: the switch
   S.arenaFloors                {key: {label, L, indoor, limit, ...}}: the three floors
   S.arenaProblems              {key: {label, asks, sizes, build(sim, A, api), ...}}: what is built on a floor
   S.settings.arena             {floor, problem, match 'a:b', tiers [a, b], arms, lights}: a round's set-up
   S.arenaLaunch(spec)          the settings a page launches the round with (launchOperation's overrides)
   sim.arena                    the round: its floor, problem, sides, zones and record
   sim.scenery                  the hall round the floor, drawing only (gl-world.ts buildScenery)

   Deterministic: a spec and a seed build the same hall, the same men and the same round. */
(function(root     ){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S,clamp}=root.CinderSim,P=S.prototype;
const AR=S.arenaModel||(S.arenaModel={on:true});

/* ---- the floors -------------------------------------------------------------------------------------------------- */
const FLOORS     =S.arenaFloors={
 cell:{key:'cell',label:'The cell',L:50,indoor:true,limit:150,apron:9,hallH:7,pitch:5,
  note:'Fifty metres square inside high walls. No shot longer than seventy metres, most under fifteen.'},
 hall:{key:'hall',label:'The hall',L:100,indoor:true,limit:240,apron:12,hallH:8,pitch:6.25,
  note:'A hundred metres square: room to work round a man, and to be worked round.'},
 yard:{key:'yard',label:'The yard',L:250,indoor:false,limit:420,apron:24,
  note:'Two hundred and fifty metres of open pad under floodlight masts: rifle distances, and nowhere to hide from them.'}
};

/* The hall's colours (EST: a modern training hall: a dark sealed floor, light composite walls, aluminium, white light) */
const PAL     ={steel:'#6b737a',floor:'#3b3f43',apron:'#52565a',wall:'#c3c7ca',bound:'#8d9398',barrier:'#8b9196',shell:'#2c3034',
 truss:'#24272a',lamp:'#f3f6ff',glass:'#1d2125',yardFloor:'#5b5f61',yardApron:'#6d6c66',yardWall:'#a7adb1',
 blue:'#3d7bd9',red:'#d9473d',amber:'#d8a634',white:'#e6e7e8',green:'#4fae6a'};
S.arenaPalette=PAL;
/* (Hall colours) WHAT THE HALL ISSUES EACH SIDE. Both sides are the exercise army in its own kit (the fair fight), so in a
   hall they wore the same grey-green and the East only a red band on each arm (colours.ts, the mirror's tape): a man
   could not be told from the other side's at twenty metres. The hall issues what force-on-force training issues: a
   training shirt in the side's colour over dark trousers, and the side's colour in bands round both arms, both thighs and
   the helmet, in the colours of the hall's own lit strips behind each start. The rest of his kit is his army's (plates,
   helmet, weapon), less his field pack: nobody fights a bout in a hall with his rucksack on (kit.ts S.packOf: his shape,
   his seat, his drawing; the battle's load is its table's by role, which does not count the pack apart, so his legs carry
   what they did). It is on the man in the battle (u.teamKit), and the drawing dresses him from it. */
const KIT     =S.arenaKit={on:true,sides:[
 {label:'Blue',shirt:'#34527e',trousers:'#33373c',band:PAL.blue,pack:false},
 {label:'Red',shirt:'#7e3a34',trousers:'#33373c',band:PAL.red,pack:false}]};
if(S.soldierShape)S.soldierShape.fields.push('teamKit');

/* ---- building on a floor ------------------------------------------------------------------------------------------
   A wall between two points at any angle, with gaps left for doors (a gap is a real absence of wall: a man walks and
   shoots through it); a window as a sill and a lintel with the opening between, so firing through it depends on how he
   stands; a block; a room's plan for the battle's room clearing (cqc.js). Every piece is a structure of the battle
   with its look on it: o.look the kind of surface, o.tint its colour, o.lookSeed its height in 5 cm (the shader runs
   the strip under its top). */
const lcg=(seed        )=>{let k=seed>>>0;return()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296;};};
function api(sim     ){
 const piece=(cx        ,cy        ,len        ,t        ,h        ,yaw        ,o     )=>{
  const ax=Math.abs(Math.sin(yaw))<1e-6,ay=Math.abs(Math.cos(yaw))<1e-6,z=o.z||0;
  const mat=o.material||'concrete';
  const ob=ax?sim.object(cx,cy,len,t,h,mat,o.hp||9000,z):ay?sim.object(cx,cy,t,len,h,mat,o.hp||9000,z):sim.object(cx,cy,len,t,h,mat,o.hp||9000,z);
  if(!ax&&!ay)ob.yaw=yaw;
  ob.look=o.look||'panel';ob.tint=o.tint||PAL.wall;ob.lookSeed=clamp(Math.round((z+h)*20),0,255);
  if(o.building!=null)ob.building=o.building;
  if(o.noCross)ob.noCross=true;
  return ob;
 };
 const A     ={
  wall(x0        ,y0        ,x1        ,y1        ,o      ){
   o=o||{};const h=o.h??2.6,t=o.t??.2,L=Math.hypot(x1-x0,y1-y0);
   if(L<.05)return[];
   const ux=(x1-x0)/L,uy=(y1-y0)/L,yaw=Math.atan2(uy,ux);
   /* gaps as [centre, width] in metres along the wall from its first end */
   const gaps=(o.gaps||[]).map((g     )=>[g[0]-g[1]/2,g[0]+g[1]/2]).sort((a     ,b     )=>a[0]-b[0]);
   let cur=0;const runs       =[],made       =[];
   for(const [a,b] of gaps){if(a>cur)runs.push([cur,a]);cur=Math.max(cur,b);}
   if(cur<L)runs.push([cur,L]);
   for(const [a,b] of runs){if(b-a<.12)continue;const m=(a+b)/2;made.push(piece(x0+ux*m,y0+uy*m,b-a,t,h,yaw,o));}
   return made;
  },
  /* a window: the wall below the sill and above the head, the opening between them (EST sill 0.95 m, head 2.05 m). A
     building's window goes into its plan as house-plan.ts lays one ({axis, x, y, w, sill, head}; its room is found once
     the plan's rooms are known, arenaBuild): without them the room-clearing defence (cqc.ts buildingDefence) posted
     nobody at all, at a window or at a door (the review) */
  window(x0        ,y0        ,x1        ,y1        ,o      ){
   o=o||{};const sill=o.sill??.95,head=o.head??2.05,h=o.h??2.6;
   const b=o.building!=null?sim.buildings[o.building]:null;
   if(b&&(x0===x1||y0===y1))(b._win||(b._win=[])).push(y0===y1?{axis:'h',x:(x0+x1)/2,y:y0,w:Math.abs(x1-x0),sill,head}:{axis:'v',x:x0,y:(y0+y1)/2,w:Math.abs(y1-y0),sill,head});
   return A.wall(x0,y0,x1,y1,{...o,h:sill,gaps:[]}).concat(A.wall(x0,y0,x1,y1,{...o,h:h-head,z:head,gaps:[]}));
  },
  block(x        ,y        ,w        ,d        ,h        ,o      ){
   o=o||{};const ob=piece(x,y,w,d,h,o.yaw||0,{look:'barrier',tint:PAL.barrier,...o});
   if(o.falls>0&&sim.coverFalls)sim.coverFalls([ob],null,o.falls);
   return ob;
  },
  /* (Quarters 7.424) sandbags in a run between two points at any angle: the field's own fixture (battlefield.ts), in
     lengths of three metres at most, end to end, as a drawn map lays them (map-build.ts) */
  bags(x0        ,y0        ,x1        ,y1        ,o      ){
   o=o||{};const D=(S.fixtures&&S.fixtures.sandbags)||{},L=Math.hypot(x1-x0,y1-y0),h=o.h??1,t=o.t??.7,made       =[];
   if(L<.12)return made;
   const ux=(x1-x0)/L,uy=(y1-y0)/L,yaw=CinderDMath.atan2(uy,ux),ax=Math.abs(CinderDMath.sin(yaw))<1e-6,ay=Math.abs(CinderDMath.cos(yaw))<1e-6,k=Math.max(1,Math.ceil(L/3-1e-9)),w=L/k;
   for(let j=0;j<k;j++){
    const s=j*w,f=k===1?L:s+w,m=(s+f)/2,x=x0+ux*m,y=y0+uy*m,ob=sim.object(x,y,ay?t:f-s,ay?f-s:t,h,'sand',D.hp||220,0);
    if(!ax&&!ay)ob.yaw=yaw;
    ob.fixture='sandbags';made.push(ob);
   }
   if(o.falls>0&&sim.coverFalls)sim.coverFalls(made,null,o.falls);
   return made;
  },
  /* (Quarters 7.424) a tree of the battle's (trees.ts), grown from a number of its own as one on a drawn map is */
  tree(x        ,y        ,kind        ,seed        ,o      ){
   const T=S.treeModel;if(!sim.makeTree||!T)return null;
   const t=sim.makeTree(x,y,kind,lcg(seed*2654435761>>>0^0x74726565),T.biomes[(sim.biome&&sim.biome.key)||'summer']||T.biomes.summer);
   if(o&&o.falls>0&&sim.coverFalls)sim.coverFalls([sim.objects[t.trunk]],t,o.falls);
   return t;
  },
  building(x        ,y        ,w        ,d        ,kind         ,roofed          ){
   /* open to the sky, as a training house is (and so lit by it, interior-light.ts, and perched on, birds.ts); a village's
      houses keep their roofs, and are as dark inside as a house is */
   const b     ={id:sim.buildings.length,x,y,w,d,arenaRoom:true,roofless:!roofed};if(kind)b.kind=kind;sim.buildings.push(b);return b;
  },
  /* a room in a building's plan, for the battle's room clearing (cqc.js reads b.rooms and b.doors) */
  room(id        ,x0        ,y0        ,x1        ,y1        ,kind         ){
   return{id,x0,y0,x1,y1,kind:kind||'room',roof:false,cx:(x0+x1)/2,cy:(y0+y1)/2,area:Math.max(1,(x1-x0-1)*(y1-y0-1))};
  },
  /* paint on the floor: a strip from a to b (dress-fx.ts 'marking', drawing only), on the ground, which is the floor */
  paint(x0        ,y0        ,x1        ,y1        ,wd        ,c        ){
   (sim.dressing||(sim.dressing=[])).push({k:'marking',x:+x0.toFixed(2),y:+y0.toFixed(2),x2:+x1.toFixed(2),y2:+y1.toFixed(2),wd,c,field:true});
  },
  box(x0        ,y0        ,x1        ,y1        ,wd        ,c        ){
   A.paint(x0,y0,x1,y0,wd,c);A.paint(x1,y0,x1,y1,wd,c);A.paint(x1,y1,x0,y1,wd,c);A.paint(x0,y1,x0,y0,wd,c);
  }
 };
 return A;
}
S.arenaApi=api;

/* (Quarters 7.424, decided 2026-12-22) THE FLOOR IN FOUR, as it was drawn: two quarters of covers set slantwise, corner to
   corner, with a side's start in each; and in the two between them spots on an even grid, every other row half a place
   along, each spot a tree or a lit column by the toss of a coin. The drawing is 98 wide and 64 deep, and everything is
   laid by its places in it, so the floor has its proportion (deep) and not the hall's square.
   SLANTS is the drawing's own twelve strokes, read off it: [x, y, degrees (down to the right), length]. Six to a corner,
   each six dealt two walls, two runs of sandbags and two that are a wall for half their length and sandbags for the rest:
   a place to stand behind, a place to kneel behind, and an end where a man can choose. The lower right's are a little
   longer than the upper left's, as drawn. */
const QUARTERS={w:98,d:64,rows:6,per:8,px:6.3,py:5,x0:51,y0:7.5,column:{cell:.9,hall:1.6}       ,tree:{cell:'arenatreeslim',hall:'arenatree'}       ,share:.5,drum:.3};
/* (decided 2026-12-22) The columns stand on lifts, so each stops at a height of its own: so many drums of 30 cm. Against a
   man's own heights (his eye lying .4 m, kneeling 1.1, standing 1.65; EST, operations.ts), 0.6 hides a man lying down; 0.9 a
   man kneeling, who shoots over it from his knee; 1.2 and 1.5 a man kneeling, who has to stand to shoot over them; and from
   1.8 up a man standing, who has to go round. No man is told which is which: he looks (ai-soldier.ts viewPosture). */
S.arenaColumns={
 mixed:{label:'Every height',note:'Each column its own height, from 60 cm to 3 m: some to shoot over from the knee, some standing, and some only to go round.',drums:[2,10]},
 low:{label:'Low',note:'None over 1.5 m: a man can shoot over every one of them, and be shot over it.',drums:[2,5]},
 tall:{label:'All 3 m',note:'Every column 3 m high: round the side or not at all.',drums:[10,10]}
};
const SLANTS=[[11,8.5,-44,10.2],[40.1,11.1,55,9.5],[30.2,16.4,50,11.8],[18.3,20.1,49,10.1],[8.9,22.5,51,8.7],[40.7,24.2,-51,10.2],
 [57.9,41.6,-48,8.7],[87.6,42.8,26,12],[81.5,49.8,26,16.4],[72.3,53.8,33,15.7],[59.6,56.3,49,12.8],[92,58.8,-49,10.7]];

/* ---- the problems --------------------------------------------------------------------------------------------------
   Each builds on the floor (L metres square, the west side's start at x near 0, the east's at x near L) and says what it
   asks of the men, in one line. `sizes` are the floors it is laid on. `starts` (optional) gives each side its start box
   as [x0, y0, x1, y1]; without it each side starts against its own wall, in the middle third. `deep` (optional) is how
   deep its floor is, north to south, as a part of its width: 1 without it. */
const PROBLEMS     =S.arenaProblems={
 open:{key:'open',label:'Open floor',grade:1,sizes:['cell','hall','yard'],
  asks:'Who sees first and shoots straight. Nothing to stand behind.',
  build(){}},
 pillars:{key:'pillars',label:'Pillars',grade:1,sizes:['cell','hall','yard'],
  asks:'Angles: a man who comes round a corner wide sees first; one who stands in the open is seen.',
  build(sim     ,A     ,F     ){
   /* square columns on a regular grid, every other row offset, kept off the start lines */
   /* each row centred, so the floor is its own mirror image and neither side starts nearer its first column */
   const L=F.L,g=L<=50?7:L<=100?10:18,w=L<=50?1.2:L<=100?1.6:2.4,m=Math.round(L/g)-2,c0=(L-m*g)/2;
   for(let j=0,y=g*.75;y<L-g*.5;j++,y+=g){const o=j%2?g/2:0;for(let x=c0+o;x<=L-c0-o+.01;x+=g)A.block(x,y,w,w,3,{look:'panel',tint:PAL.wall});}
  }},
 /* (The hall floor) steel among the panels: barriers of plate on a frame (EST 8 mm on 50 mm box section, 1.15 m high,
    2.2 m long), bonded to the floor's grid, in rows with the composite columns; mirrored, so each side has the same. A
    stroke laid within the striking distance of a barrier's edge goes into the steel (stroke.ts, the electrogeometric
    rule), so a man whose head is just over the top of one is safer from a stroke than his height says, and a man whose
    suit leans on one is earthed round his head (current.ts). Against rounds it is steel. */
 steel:{key:'steel',label:'Steel',grade:2,sizes:['cell','hall'],
  asks:'Which cover: steel barriers bonded to the floor take a stroke laid within twenty centimetres of them, and stop a round; the columns stop what meets them.',
  build(sim     ,A     ,F     ){
   const L=F.L,g=L<=50?8:11,m=Math.round(L/g)-2,c0=(L-m*g)/2;
   for(let j=0,y=g*.7;y<L-g*.5;j++,y+=g){const o=j%2?g/2:0;
    for(let x=c0+o;x<=L-c0-o+.01;x+=g){
     /* the kind by the distance from the nearer end wall, so the floor is its own mirror image */
     const k=(Math.round(Math.min(x,L-x)/g)+j)%2;
     if(k)A.block(x,y,.12,2.2,1.15,{material:'steel',look:'steel',tint:PAL.steel});
     else A.block(x,y,1.4,1.4,2.6,{look:'panel',tint:PAL.wall});
    }
   }
  }},
 quarters:{key:'quarters',label:'Quarters',grade:3,sizes:['cell','hall'],deep:.65,falls:true,columns:true,
  asks:'What a man does when his cover is taken away: slanted walls and sandbags in two corners, trees and lit columns of every height in the other two, and half of those go down through the floor.',
  build(sim     ,A     ,F     ,spec     ){
   const Q=QUARTERS,L=F.L,k=L/Q.w,H=Q.d*k,cm=(v        )=>Math.round(v*100)/100,r=lcg(Math.imul((sim.operationSeed>>>0)+29,1597334677)^0x71756172);
   const deal=(l       )=>{for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1)),t=l[i];l[i]=l[j];l[j]=t;}return l;};
   /* the slants, a hand of six kinds dealt to each corner */
   for(let q=0;q<2;q++)deal(['wall','wall','bags','bags','both','both']).forEach((kind        ,i        )=>{
    const [x,y,deg,len]=SLANTS[q*6+i],a=deg*Math.PI/180,c=CinderDMath.cos(a)*len*k/2,s=CinderDMath.sin(a)*len*k/2,X=x*k,Y=y*k,flip=r()<.5?-1:1;
    const p=[cm(X-c*flip),cm(Y-s*flip)],m=[cm(X),cm(Y)],e=[cm(X+c*flip),cm(Y+s*flip)],wall=(u          ,v          )=>A.wall(u[0],u[1],v[0],v[1],{h:2.6}),bags=(u          ,v          )=>A.bags(u[0],u[1],v[0],v[1]);
    if(kind==='wall')wall(p,e);else if(kind==='bags')bags(p,e);else{wall(p,m);bags(m,e);}
   });
   /* the grids: the upper right as laid, the lower left the same turned half way round, so neither side has the better of
      them; then a coin for what stands on each spot, and half of each grid drawn to go down (the odd one to either) */
   const grid       =[];
   for(let q=0;q<2;q++)for(let j=0;j<Q.rows;j++)for(let i=0;i<Q.per-j%2;i++){const x=Q.x0+(j%2)*Q.px/2+i*Q.px,y=Q.y0+j*Q.py;grid.push({q,x:cm((q?Q.w-x:x)*k),y:cm((q?Q.d-y:y)*k),tree:r()<.5,seed:1+Math.floor(r()*1e6),falls:0});}
   const go       =[],odd=r()<.5?0:1;
   for(let q=0;q<2;q++){const l=deal(grid.filter((g     )=>g.q===q));go.push(...l.slice(0,Math.floor((l.length+(q===odd?1:0))*Q.share)));}
   const at=S.fallTimes?S.fallTimes(spec&&spec.falls,go.length,F.limit,r):[];deal(go).forEach((g     ,i        )=>{g.falls=at[i]||0;});
   /* how high each stands, drawn after all the rest: the same seed has the same trees, slants and times at any setting */
   const [lo,hi]=(S.arenaColumns[spec&&spec.columns]||S.arenaColumns.mixed).drums;
   for(const g of grid)g.h=cm((lo+Math.floor(r()*(hi-lo+1)))*Q.drum);
   /* the columns and then the trees, the order a drawn map lays them in (map-build.ts), so that a copy of this floor on the
      sand table is the same floor */
   const w=Q.column[F.key]||1.6;
   for(const g of grid)if(!g.tree)A.block(g.x,g.y,w,w,g.h,{look:'panel',tint:PAL.wall,falls:g.falls});
   for(const g of grid)if(g.tree)A.tree(g.x,g.y,Q.tree[F.key]||Q.tree.hall,g.seed,{falls:g.falls});
   /* each side starts in the outer corner of its own grid, along the wall behind the last row: the drawing says nothing of
      where they start, and from the slants (tried first) both sides fought down the two slanted corners and in six rounds
      nobody was behind a thing that went down */
   const [nA,nB]=sim.arena.match,box=(n        )=>{const w=Math.min(44*k,3+n*1.2),d=Math.min(5.2*k,1.2+Math.ceil(n/6)*1.3);return[2*k,H-1-d,2*k+w,H-1];},b=box(nB);
   return{starts:[box(nA),[L-b[2],H-b[3],L-b[0],H-b[1]]]};
  }},
 lanes:{key:'lanes',label:'Lanes',grade:2,sizes:['cell','hall','yard'],
  asks:'Commitment: three lanes, a few ways between them, and whoever is in the next lane.',
  build(sim     ,A     ,F     ){
   /* two long walls east to west, open at both ends so a man chooses his lane from his start; a few gaps between lanes,
      none opposite another; barricades down each lane, staggered */
   const L=F.L,x0=L*.13,x1=L*.87,len=x1-x0,gw=L<=50?1.4:L<=100?1.8:2.6,h=L<=100?2.6:3;
   A.wall(x0,L/3,x1,L/3,{h,gaps:[[len*.28,gw],[len*.71,gw]]});
   A.wall(x0,2*L/3,x1,2*L/3,{h,gaps:[[len*.5,gw]]});
   const bw=L<=50?1.6:L<=100?2.2:3.2;
   for(const [yc,n] of [[L/6,3],[L/2,4],[5*L/6,3]]       )for(let i=0;i<n;i++)
    A.block(x0+len*(i+.5)/n,yc+(i%2?1:-1)*L*.045,bw,.55,1.1);
   /* a screen in front of each side's start, so a round begins with the men choosing a lane and not in each other's
      sights: without them the middle lane ran straight from one start to the other, and one man against twenty in the
      hall was over in four seconds, all twenty firing down it at 88 m before he had moved */
   const xs=Math.max(5,L*.07);
   for(const x of [xs,L-xs])A.wall(x,L*.36,x,L*.64,{h:2.4});
   /* each side starts behind its own screen and inside its span, however many it is: the floor's own start box grows with
      the side, and a big side's reached past the screen and set its men down in front of it, in the lane (the review) */
   return{starts:[[1.2,L*.37,xs-.8,L*.63],[L-xs+.8,L*.37,L-1.2,L*.63]]};
  }},
 bounds:{key:'bounds',label:'Bounds',grade:2,sizes:['cell','hall','yard'],
  asks:'Fire and movement: one man moves while another keeps their heads down. A man alone has nobody to do it for him.',
  build(sim     ,A     ,F     ){
   /* rows of waist-high walls across the floor, a run and a gap, each row's gaps opposite the last row's runs */
   const L=F.L,step=L<=50?8:L<=100?12:24,seg=L<=50?4:L<=100?5:8,gap=L<=50?3:L<=100?4.5:8;
   /* the rows centred on the floor and their stagger mirrored about the middle row, so each side meets the same ground:
      laid from 0.2 L in steps, the last row fell short of 0.8 L and one side started nearer its first wall */
   const n=Math.floor(L*.6/step+1e-6),bx0=(L-n*step)/2;
   for(let k=0;k<=n;k++){const x=bx0+k*step;
    for(let y=2.5+(Math.min(k,n-k)%2?(seg+gap)/2:0);y<L-2.5;y+=seg+gap){const y2=Math.min(y+seg,L-2.5);if(y2-y>1)A.wall(x,y,x,y2,{h:1.05,t:.35,look:'barrier',tint:PAL.barrier});}}
  }},
 ring:{key:'ring',label:'The ring',grade:3,sizes:['cell','hall'],cut:true,
  asks:'The centre: who takes it, who goes round it, and who watches its doors.',
  build(sim     ,A     ,F     ){
   /* a keep in the middle, a door in each face and a window each side of it; round it a ring of eight walls set at
      their angles, a way through only on the four slanted ones, so from a door a man looks at a wall */
   const L=F.L,c=L/2,k=L<=50?1:1.6,s=4.5*k,b=A.building(c,c,2*s,2*s,'keep');
   const face=(ax        ,ay        ,bx        ,by        )=>{
    const len=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/len,uy=(by-ay)/len,P=(t        )=>[ax+ux*t,ay+uy*t]       ;
    A.wall(...P(0),...P(s-2.3),{building:b.id});A.window(...P(s-2.3),...P(s-.6),{building:b.id});
    A.window(...P(s+.6),...P(s+2.3),{building:b.id});A.wall(...P(s+2.3),...P(len),{building:b.id});
   };
   face(c-s,c-s,c+s,c-s);face(c+s,c-s,c+s,c+s);face(c+s,c+s,c-s,c+s);face(c-s,c+s,c-s,c-s);
   b.rooms=[A.room(0,c-s,c-s,c+s,c+s)];
   b.doors=[{axis:'h',x:c,y:c-s,w:1.2,rooms:[0,-1],exterior:true},{axis:'h',x:c,y:c+s,w:1.2,rooms:[0,-1],exterior:true},
    {axis:'v',x:c-s,y:c,w:1.2,rooms:[0,-1],exterior:true},{axis:'v',x:c+s,y:c,w:1.2,rooms:[0,-1],exterior:true}];
   A.block(c-s*.45,c+s*.4,1.4,.7,1);A.block(c+s*.4,c-s*.45,.7,1.4,1);
   const R=13*k;
   for(let i=0;i<8;i++){
    const a0=(i-.5)/8*2*Math.PI,a1=(i+.5)/8*2*Math.PI,x0=c+R*Math.cos(a0),y0=c+R*Math.sin(a0),x1=c+R*Math.cos(a1),y1=c+R*Math.sin(a1);
    const len=Math.hypot(x1-x0,y1-y0);
    A.wall(x0,y0,x1,y1,{h:2.5,t:.3,gaps:i%2?[[len/2,2.2*k]]:[]});
   }
   for(const [dx,dy] of [[-1,-1],[1,-1],[1,1],[-1,1]])A.block(c+dx*R*1.35,c+dy*R*1.35,2.4*k,.7,1.1,{yaw:Math.PI/4*(dx*dy)});
  }},
 house:{key:'house',label:'The kill house',grade:3,sizes:['cell','hall'],cut:true,roles:['clear','hold'],time:1.8,
  asks:'Rooms: the door, the corners, and the man who has to go first. Blue clears; red is somewhere inside.',
  build(sim     ,A     ,F     ){
   /* a modern shoot house, 26 by 18 m: a corridor from the west door with two rooms either side, a hall across its east
      end with a screen inside its door and a back door; windows on its long faces. Its plan is registered, so it is
      cleared as it was built to be, room by room (cqc.js). */
   const L=F.L,ox=L/2-13,oy=L/2-9,X=(v        )=>ox+v,Y=(v        )=>oy+v;
   const b=A.building(X(13),Y(9),26,18,'kill house'),id=b.id,o={building:id,h:2.7};
   const shell={building:id,h:2.9,t:.3};
   /* the shell: the west door into the corridor, the back door in the hall's east face, windows on the long faces */
   A.wall(X(0),Y(0),X(2),Y(0),shell);A.window(X(2),Y(0),X(5),Y(0),shell);A.wall(X(5),Y(0),X(11),Y(0),shell);A.window(X(11),Y(0),X(15),Y(0),shell);A.wall(X(15),Y(0),X(26),Y(0),shell);
   A.wall(X(0),Y(18),X(3),Y(18),shell);A.window(X(3),Y(18),X(7),Y(18),shell);A.wall(X(7),Y(18),X(13),Y(18),shell);A.window(X(13),Y(18),X(16),Y(18),shell);A.wall(X(16),Y(18),X(26),Y(18),shell);
   A.wall(X(0),Y(0),X(0),Y(18),{...shell,gaps:[[9,1.2]]});
   /* the east face: the back door and a window, the window's 4 m left open in the wall for its sill and head (it was laid
      inside a solid wall: no opening at all) */
   A.wall(X(26),Y(0),X(26),Y(18),{...shell,gaps:[[4,1.2],[13,4]]});A.window(X(26),Y(11),X(26),Y(15),shell);
   /* the corridor's walls, a door into each room; the cross wall at the corridor's end with the door into the hall */
   A.wall(X(0),Y(7.25),X(18),Y(7.25),{...o,gaps:[[4,1.1],[14,1.1]]});
   A.wall(X(0),Y(10.75),X(18),Y(10.75),{...o,gaps:[[6,1.1],[13,1.1]]});
   /* the door between the two south rooms on the metre grid the route-finder walks (at 3.6 nobody could find it) */
   A.wall(X(8),Y(0),X(8),Y(7.25),{...o,gaps:[[4,1.0]]});A.wall(X(10),Y(10.75),X(10),Y(18),o);
   A.wall(X(18),Y(0),X(18),Y(18),{...o,gaps:[[9,1.2]]});
   /* the screen inside the hall's door: from the west door nobody sees down the corridor and out of the back */
   A.wall(X(20),Y(7.4),X(20),Y(10.6),o);
   /* a chicane in the corridor, a baffle from each side: the first round of this house (seed 11) showed why. Its two
      holders stood in the hall's doorway and looked straight down an 18 m corridor that every man clearing the house had
      to walk, and took them one at a time. With the baffles no line runs from the west door to the hall's: the corridor
      is cleared corner by corner, which is what the house is for. */
   /* the baffles overlap by half a metre: ending a tenth apart, they left an eye line between their ends; each leaves 1.4 m
      to pass */
   A.wall(X(9),Y(10.75),X(9),Y(8.75),{...o,t:.25});A.wall(X(10.5),Y(7.25),X(10.5),Y(9.25),{...o,t:.25});
   const R=(i        ,x0        ,y0        ,x1        ,y1        ,k         )=>A.room(i,X(x0),Y(y0),X(x1),Y(y1),k);
   b.rooms=[R(0,0,0,8,7.25),R(1,8,0,18,7.25),R(2,0,10.75,10,18),R(3,10,10.75,18,18),R(4,0,7.25,18,10.75,'corridor'),R(5,18,0,26,18,'hall')];
   b.doors=[{axis:'v',x:X(0),y:Y(9),w:1.2,rooms:[4,-1],exterior:true},{axis:'h',x:X(4),y:Y(7.25),w:1.1,rooms:[0,4]},{axis:'h',x:X(14),y:Y(7.25),w:1.1,rooms:[1,4]},
    {axis:'h',x:X(6),y:Y(10.75),w:1.1,rooms:[2,4]},{axis:'h',x:X(13),y:Y(10.75),w:1.1,rooms:[3,4]},{axis:'v',x:X(8),y:Y(4),w:1,rooms:[0,1]},
    {axis:'v',x:X(18),y:Y(9),w:1.2,rooms:[5,4]},{axis:'v',x:X(26),y:Y(4),w:1.2,rooms:[5,-1],exterior:true}];
   b.kind='kill house';
   /* furniture: something to be behind in every room, nothing in the corridor */
   for(const [x,y,w,d] of [[3,3,1.6,.8],[13,2.5,1.2,1.2],[5,15,1.8,.8],[15,14.5,.9,1.6],[23,4,2,.8],[23.5,14,1.2,1.2]]       )A.block(X(x),Y(y),w,d,1,{look:'barrier',tint:'#7d756a'});
   /* the approach: a few blocks between the west wall and the door; in the hall, sheds and low walls on the way in */
   for(const [x,y] of [[-6,4],[-5,14],[-3,12]]       )A.block(X(x),Y(y),1.8,.6,1.1);
   if(L>50)for(const [x,y,w,d] of [[-22,-14,6,5],[36,24,6,5]]       ){const s=A.building(X(x),Y(y),w,d,'shed');
    A.wall(X(x-w/2),Y(y-d/2),X(x+w/2),Y(y-d/2),{building:s.id,h:2.5,gaps:[[w/2,1.1]]});A.wall(X(x-w/2),Y(y+d/2),X(x+w/2),Y(y+d/2),{building:s.id,h:2.5});
    A.wall(X(x-w/2),Y(y-d/2),X(x-w/2),Y(y+d/2),{building:s.id,h:2.5});A.wall(X(x+w/2),Y(y-d/2),X(x+w/2),Y(y+d/2),{building:s.id,h:2.5});}
   const westDoor={x:X(0),y:Y(9)};
   return{starts:[[X(-12),Y(5),X(-4),Y(13)],[X(19),Y(1),X(25),Y(17)]],zones:[{x0:X(-.4),y0:Y(-.4),x1:X(26.4),y1:Y(18.4),paint:PAL.amber,house:id}],door:westDoor};
  },
  plan(sim     ,team        ,free       ,picture       ,tasks     ,why       ){
   const b=sim.buildings.find((x     )=>x.kind==='kill house');if(!b)return false;
   const T=S._newTask;
   if(team===1){
    /* the holders: each squad on a room, the hall first, facing the way in */
    const rooms=[5,1,3,0,2].map(i=>b.rooms[i]);
    free.forEach((q     ,k        )=>{const r=rooms[k%rooms.length];tasks[q.key]=T('DEFEND',{x:r.cx,y:r.cy},{face:{x:b.x-b.w/2,y:b.y},reason:'Holding the '+(r.kind==='hall'?'hall':'room')});});
    why.push('Holding the house');return true;
   }
   for(const q of free)tasks[q.key]=T('CLEAR',{x:b.x,y:b.y},{building:b.id,reason:'Clear the house'});
   why.push('Clearing the house');return true;
  },
  /* held only by men in it: a holder up somewhere outside the house does not hold it (the review) */
  timeUp(sim     ,a       ,b       ){const n=b.filter((u     )=>inZone(sim,'house',u)).length;
   return n?['DEFEAT','Time: the house is still held, '+n+' of '+sim.arena.match[1]+' inside it.']:null;}},
 maze:{key:'maze',label:'The maze',grade:4,sizes:['cell','hall'],cut:true,time:1.6,
  asks:'Search and memory: where he is, where he has been, and what was heard round the last corner.',
  build(sim     ,A     ,F     ){
   /* a maze grown from the seed: cells of 5 m (7.1 m in the hall), every cell reached from every other by a depth-first
      walk that knocks a wall down at each step into a cell it has not been to (a spanning tree: one way between any two
      cells), then one wall in nine of those left knocked down as well, so there are loops and more than one way round.
      Each side's corner is four cells opened into a room to start in. */
   const L=F.L,n=L<=50?10:14,cs=L/n,r=lcg(Math.imul((sim.operationSeed>>>0)+1,2654435761)^0x6d617a65);
   const E=new Uint8Array(n*n),S2=new Uint8Array(n*n),seen=new Uint8Array(n*n);   // the wall east of a cell, and south of it: 1 standing
   E.fill(1);S2.fill(1);
   const stack=[0];seen[0]=1;
   while(stack.length){
    const c=stack[stack.length-1],i=c%n,j=(c/n)|0,next          =[];
    if(i>0&&!seen[c-1])next.push(c-1);if(i<n-1&&!seen[c+1])next.push(c+1);
    if(j>0&&!seen[c-n])next.push(c-n);if(j<n-1&&!seen[c+n])next.push(c+n);
    if(!next.length){stack.pop();continue;}
    const d=next[Math.floor(r()*next.length)];
    if(d===c+1)E[c]=0;else if(d===c-1)E[d]=0;else if(d===c+n)S2[c]=0;else S2[d]=0;
    seen[d]=1;stack.push(d);
   }
   for(let c=0;c<n*n;c++){if(E[c]&&r()<1/9)E[c]=0;if(S2[c]&&r()<1/9)S2[c]=0;}
   for(const [i0,j0] of [[0,0],[n-2,n-2]]){E[j0*n+i0]=0;E[(j0+1)*n+i0]=0;S2[j0*n+i0]=0;S2[j0*n+i0+1]=0;}
   const h=L<=50?2.6:3,o={h,t:.25};
   /* the walls left standing, each run along a line laid as one wall */
   for(let i=0;i<n-1;i++){let a=-1;for(let j=0;j<=n;j++){const on=j<n&&E[j*n+i];if(on&&a<0)a=j;if(!on&&a>=0){A.wall((i+1)*cs,a*cs,(i+1)*cs,j*cs,o);a=-1;}}}
   for(let j=0;j<n-1;j++){let a=-1;for(let i=0;i<=n;i++){const on=i<n&&S2[j*n+i];if(on&&a<0)a=i;if(!on&&a>=0){A.wall(a*cs,(j+1)*cs,i*cs,(j+1)*cs,o);a=-1;}}}
   return{starts:[[.8,.8,2*cs-.8,2*cs-.8],[L-2*cs+.8,L-2*cs+.8,L-.8,L-.8]]};
  }},
 village:{key:'village',label:'The village',grade:4,sizes:['hall','yard'],cut:true,time:1.4,
  asks:'Streets and windows: open ground under windows, and which house he is in.',
  build(sim     ,A     ,F     ){
   /* houses of panels down both sides of a street and a cross street, a square where they meet; each house a door on its
      street and a window either side of it, a window at its back, a second room in one house of three. Its plan is the
      battle's, so a house is cleared room by room. */
   const L=F.L,k=L/100,r=lcg(Math.imul((sim.operationSeed>>>0)+7,2246822519)^0x76696c);
   const st=L<=100?9:14,cr=L<=100?8:12,hw=L<=100?8:10,hd=L<=100?7:8,c=L/2,x0=L*.16,x1=L*.84;
   const house=(cx        ,cy        ,door        )=>{
    /* door: 1 the house's street is to its north (+y), -1 to its south */
    const b=A.building(cx,cy,hw,hd,'house',true),id=b.id,o={building:id,h:2.8},xa=cx-hw/2,xb=cx+hw/2,ya=cy-hd/2,yb=cy+hd/2;
    /* the door on the metre grid the route-finder walks (the draws are the same as before, so the village is laid as it was) */
    const fy=door>0?yb:ya,by=door>0?ya:yb,dx=Math.round(cx+(r()-.5)*hw*.3)-xa;
    A.wall(xa,fy,xa+dx-2.2,fy,o);A.window(xa+dx-2.2,fy,xa+dx-.6,fy,o);A.window(xa+dx+.6,fy,xa+dx+2.2,fy,o);A.wall(xa+dx+2.2,fy,xb,fy,o);
    A.wall(xa,by,xa+hw*.3,by,o);A.window(xa+hw*.3,by,xa+hw*.6,by,o);A.wall(xa+hw*.6,by,xb,by,o);
    A.wall(xa,ya,xa,yb,o);A.wall(xb,ya,xb,yb,o);
    /* a partition a man's breadth and more from the front door: drawn on its own it could run through the doorway */
    const two=r()<1/3;let mid=xa+hw*(.45+r()*.1);
    if(two&&Math.abs(mid-(xa+dx))<1.1)mid=xa+dx+(mid<xa+dx?-1.1:1.1);
    if(two)A.wall(mid,ya,mid,yb,{building:id,h:2.7,t:.2,gaps:[[hd/2,1]]});
    b.rooms=two?[A.room(0,xa,ya,mid,yb),A.room(1,mid,ya,xb,yb)]:[A.room(0,xa,ya,xb,yb)];
    const dr=two&&xa+dx>mid?1:0;
    b.doors=([{axis:'h',x:xa+dx,y:fy,w:1.2,rooms:[dr,-1],exterior:true}]         ).concat(two?[{axis:'v',x:mid,y:cy,w:1,rooms:[0,1]}]:[]);
    /* a crate, unless it would stand in the front doorway or the partition's */
    if(r()<.6){const kx=cx+(r()-.5)*hw*.5,ky=cy+(r()-.5)*hd*.4;
     if(Math.hypot(kx-(xa+dx),ky-fy)>1.9&&!(two&&Math.abs(kx-mid)<1.3&&Math.abs(ky-cy)<1.4))A.block(kx,ky,1.4,.7,1,{look:'barrier',tint:'#7d756a'});}
   };
   /* both sides of the main street (along x, at y = c), skipping the cross street (along y, at x = c) */
   const rows=L<=100?[c+st/2+hd/2+1,c-st/2-hd/2-1]:[c+st/2+hd/2+1,c-st/2-hd/2-1,c+st/2+hd*1.5+7,c-st/2-hd*1.5-7];
   rows.forEach((y,ri)=>{
    const facing=y>c?-1:1,back=ri>=2;
    for(let x=x0+hw/2;x<=x1-hw/2;x+=hw+(back?6:3.5)+r()*3){
     if(Math.abs(x-c)<cr/2+hw/2+1)continue;
     house(x,y,back?-facing:facing);
    }
   });
   /* the square: a monument in its middle; carts and barricades in the streets */
   A.block(c,c,2.2,2.2,1.6,{look:'panel',tint:'#9a9488'});
   for(let i=0;i<(L<=100?4:9);i++){const x=x0+r()*(x1-x0),y=c+(r()-.5)*st*.6;if(Math.abs(x-c)>4)A.block(x,y,2.6,1.4,1.2);}
   /* each side starts outside the village, in opposite corners: from the ends of the main street the two sides saw each
      other down it at 229 m before anybody moved */
   const sw=L*.11;
   return{starts:[[1.5,1.5,1.5+sw,1.5+sw],[L-1.5-sw,L-1.5-sw,L-1.5,L-1.5]]};
  }},
 box:{key:'box',label:'Hold the box',grade:3,sizes:['cell','hall','yard'],cut:true,roles:['hold','take'],time:1.4,
  asks:'Defence: which door, which window, and when to move. Blue holds the box; time is on its side.',
  build(sim     ,A     ,F     ){
   /* a box in the middle with a door at each end and two firing ports along each side; cover out round it */
   const L=F.L,c=L/2,s=L<=50?5:6,b=A.building(c,c,2*s,2*s,'box'),id=b.id,o={building:id,h:2.6,t:.35};
   /* its doors on whole metres, the route-finder's grid (at 47.6 m in the hall nobody could find a way through) */
   const dw=Math.round(s*.6),de=Math.round(s*1.4);
   A.wall(c-s,c-s,c-s,c+s,{...o,gaps:[[dw,1.2]]});A.wall(c+s,c-s,c+s,c+s,{...o,gaps:[[de,1.2]]});
   for(const y of [c-s,c+s]){A.wall(c-s,y,c-s*.55,y,o);A.window(c-s*.55,y,c-s*.25,y,{...o,sill:1.1,head:1.5});A.wall(c-s*.25,y,c+s*.25,y,o);
    A.window(c+s*.25,y,c+s*.55,y,{...o,sill:1.1,head:1.5});A.wall(c+s*.55,y,c+s,y,o);}
   b.rooms=[A.room(0,c-s,c-s,c+s,c+s)];
   b.doors=[{axis:'v',x:c-s,y:c-s+dw,w:1.2,rooms:[0,-1],exterior:true},{axis:'v',x:c+s,y:c-s+de,w:1.2,rooms:[0,-1],exterior:true}];
   A.block(c-s*.3,c+s*.35,1.2,.7,1);A.block(c+s*.35,c-s*.3,.7,1.2,1);
   const R=L<=50?13:L<=100?22:45,n=L<=50?6:L<=100?9:14;
   for(let i=0;i<n;i++){const a=(i+.5)/n*2*Math.PI,rr=R*(.8+.4*((i*.618)%1));A.block(c+rr*Math.cos(a),c+rr*Math.sin(a),L<=50?1.8:2.6,.6,1.1,{yaw:a+Math.PI/2});}
   return{starts:[[c-s+.7,c-s+.7,c+s-.7,c+s-.7],null],zones:[{x0:c-s-.6,y0:c-s-.6,x1:c+s+.6,y1:c+s+.6,paint:PAL.amber,box:id}]};
  },
  plan(sim     ,team        ,free       ,picture       ,tasks     ,why       ){
   const b=sim.buildings.find((x     )=>x.kind==='box');if(!b)return false;
   const T=S._newTask;
   if(team===0){for(const q of free)tasks[q.key]=T('DEFEND',{x:b.x,y:b.y},{face:startOf(sim.arena,1),reason:'Holding the box'});why.push('Holding the box');return true;}
   for(const q of free)tasks[q.key]=T('CLEAR',{x:b.x,y:b.y},{building:b.id,reason:'Take the box'});
   why.push('Taking the box');return true;
  },
  timeUp(sim     ,a       ){const n=a.filter((u     )=>inZone(sim,'box',u)).length;
   return n?['VICTORY','Time: the box held, '+n+' of '+sim.arena.match[0]+' still in it.']:null;}},
 gauntlet:{key:'gauntlet',label:'The gauntlet',grade:4,sizes:['hall','yard'],roles:['run','guard'],
  asks:'Movement under fire: blue must get across to the green line, red holds the middle. Speed, cover, and when to stop and fight.',
  build(sim     ,A     ,F     ){
   /* cover through the middle three fifths, barricades and low walls laid from the seed; the guards start in the middle,
      the runners against the west wall; the green line is the east wall's strip of floor */
   const L=F.L,r=lcg(Math.imul((sim.operationSeed>>>0)+3,3266489917)^0x67756e);
   const n=L<=100?16:30;
   for(let i=0;i<n;i++){const x=L*(.2+.6*r()),y=L*(.06+.88*r());
    if(r()<.4)A.wall(x,y,x+(r()<.5?0:3.5),y+(r()<.5?3.5:0),{h:1.05,t:.35,look:'barrier',tint:PAL.barrier});else A.block(x,y,L<=100?2:2.8,.6,1.1,{yaw:r()*Math.PI});}
   /* (Bound 7.347) the start line: a low wall across the runners' front, 3.4 m out from their box and 3.5 m past it at each
      end, the field's barrier (1.05 m): cover to fight from, and a line to go over or round. On the open floor, 47 m from
      six rifles lying ready, the runners lost the first exchange before anyone could move (20 rounds: Blue fired 37
      rounds to Red's 225 and never got a man off the start line). Laid from the box, not the seed: each seed keeps its
      field. */
   const sb=startBox(L,0,sim.arena.match[0]);
   A.wall(sb[2]+3.4,sb[1]-3.5,sb[2]+3.4,sb[3]+3.5,{h:1.05,t:.35,look:'barrier',tint:PAL.barrier});
   /* the green line 10 m deep on both floors: at 6 m in the hall a man could stand on only 4 m of it beside the wall, and a
      section set out along it left men short of it */
   const ex=10;
   return{starts:[null,[L*.44,L*.3,L*.56,L*.7]],zones:[{x0:L-ex,y0:1,x1:L-1,y1:L-1,paint:PAL.green,exit:true}]};
  },
  plan(sim     ,team        ,free       ,picture       ,tasks     ,why       ){
   const A2=sim.arena,L=A2.L,z=A2.zones.find((q     )=>q.exit),T=S._newTask;
   if(team===0){
    /* (Bound 7.347) across by bounds, a fire team down and firing while the other rushes from cover to cover, in the
       short rushes of an assault's last forty metres (ai-section.ts moveDrill): the guards lie 47 m from the start line,
       and a man up and running under six rifles at that range is hit inside a second or two */
    const D=S.sectionDrill;
    free.forEach((q     )=>{tasks[q.key]=T('MOVE',{x:(z.x0+z.x1)/2,y:clamp(q.at.y,4,L-4)},{reason:'Across to the green line',label:'the line',pace:'sprint',arrive:2,pressOn:true,
     bound:'always',rushLeg:D.rushLeg,rushTime:D.rushTime});});
    why.push('Running the gauntlet');return true;
   }
   /* (Abreast 7.347) each section holds the line it was set out on across the middle (arenaSides), each man from his own
      place in it (ai-section.ts lineSlots' positions), kept from the first order of the round. Given only a point, the
      section's line closed on the middle of the hall: once contact was made its men walked up to 17 m along the open
      floor to their places in it, not firing ("Moving: withholding unaimed fire"), while the runners lay and shot. */
   const H=A2.held||(A2.held={});
   free.forEach((q     ,k        )=>{
    const pos=H[q.key]||(H[q.key]=sim.units.filter((u     )=>u.squad===q.key&&u.team===team&&u.alive).map((u     )=>({x:u.x,y:u.y})));
    tasks[q.key]=T('DEFEND',{x:L/2,y:L*(k+1)/(free.length+1)},{face:startOf(A2,0),positions:pos.length?pos:undefined,reason:'Holding the middle'});
   });
   why.push('Holding the middle');return true;
  },
  resolve(sim     ,a       ,b       ){
   const z=sim.arena.zones.find((q     )=>q.exit),inZ=(u     )=>u.x>=z.x0&&u.x<=z.x1&&u.y>=z.y0&&u.y<=z.y1;
   if(a.length&&a.every(inZ))return['VICTORY','Blue got across in '+Math.round(sim.time)+' s, '+a.length+' of '+sim.arena.match[0]+' over the line.'];
   return null;
  },
  timeUp(sim     ,a       ,b       ){const n=a.filter((u     )=>!inZone(sim,'exit',u)).length;
   return n?['DEFEAT','Time: the gauntlet held, '+n+' blue short of the line.']:null;}}
};
/* ---- the gallery ------------------------------------------------------------------------------------------------------
   (The hall floor) The cell and the hall have a gallery along the north side of the court, 4.5 m over the floor, where
   the staff watch (observatory.ts): a deck from end to end, the control booth at its middle and, when the round's arms
   ask for it to be staffed (a row of S.arenaArms with `gallery`: the Lab's rounds, run under its protocol), a steel stair
   from the deck down to the apron and a door in the arena's north wall beside its foot, by which the physician comes onto
   the floor. Where a man stands on it and how high is the battle's (observatory.ts perchAt); the shell draws it. */
function galleryOf(F     ,deep         ){
 if(!F||!F.indoor)return null;
 const L=F.L,M=F.apron,z=4.5,gd=Math.min(5,M-1.5),y1=(deep||L)+M,y0=y1-gd;
 /* the stair: 25 risers of 0.18 m on goings of 0.23 m (EST: a steel stair at 38 degrees, 1 m wide), against the deck's
    front and running down to the west from beside the booth */
 const run=5.8,top=L*.5-9;
 /* the door on a whole metre, the route-finder's grid (the box's doors, above) */
 return{z,x0:-M,x1:L+M,y0,y1,booth:{x0:L*.5-8,x1:L*.5+8,y0:y0+.4,y1},
  stair:{x0:top-run,x1:top,y0:y0-1.05,y1:y0-.05,top,foot:top-run,run},door:{x:Math.round(top-run-1.6),w:1.2}};
}
S.arenaGalleryOf=galleryOf;
/* whether a man stands in a problem's zone: the one carrying the key ('house', 'box', 'exit') */
function inZone(sim     ,key        ,u     ){const z=sim.arena.zones.find((q     )=>q[key]!=null&&q[key]!==false);return !!z&&u.x>=z.x0&&u.x<=z.x1&&u.y>=z.y0&&u.y<=z.y1;}

/* ---- the hall round the floor (drawing only) ----------------------------------------------------------------------
   The cell and the hall: walled courts open to the sky (the battle's own sun lights them, and a roof would hide the
   fight from above), the court's floor out past the arena's walls, its walls and doors, a lamp gantry on masts and a
   gallery along the north wall with its control room. Outside (the yard): the pad and its apron, a fence, four floodlight masts and the control
   tower. Boxes are {k:'b'} and plates {k:'q'} in gl-world.ts buildScenery, material 7 with the kind in v. */
function shell(sim     ,F     ,D        ){
 const SC       =sim.scenery=[],L=F.L,B=(x0        ,y0        ,z0        ,x1        ,y1        ,z1        ,c        ,v        ,s         )=>SC.push({k:'b',x0,y0,z0,x1,y1,z1,c,m:7,v,s:(s||0)&255});
 const Q=(x0        ,y0        ,x1        ,y1        ,z        ,c        ,v        )=>SC.push({k:'q',x0,y0,x1,y1,z,c,m:7,v,s:0});
 /* The floor inside the arena's walls is the battle's own ground, painted as the hall's floor (arena-ui.ts: a ground
    kind, drawn by the terrain's shader), so blood, scorch, the men's shadows and their boots lie on it as on any ground:
    a plate laid over the ground hid all of them, and a prone man was half under the yard's (the review). Outside the
    walls, where nobody goes, the apron and the lot are plates: frames round the floor so that no plate lies over another,
    clear of the ground by enough that a depth buffer tells them apart a hundred metres off (laid 4 mm apart, the yard's
    floor streaked with the ground through it seen from 120 m). */
 const Z=F.indoor?.06:.12,frame=(i          ,o          ,c        ,v        )=>{Q(o[0],o[1],o[2],i[1],Z,c,v);Q(o[0],i[3],o[2],o[3],Z,c,v);Q(o[0],i[1],i[0],i[3],Z,c,v);Q(i[2],i[1],o[2],i[3],Z,c,v);};
 /* the lamps are lit unless the lights are off */
 const lit=!(sim.arena&&sim.arena.lights==='off');
 const lampBox=(x        ,y        ,z        ,w        ,d        )=>B(x-w/2,y-d/2,z-.12,x+w/2,y+d/2,z,lit?PAL.lamp:'#2b2f33',lit?9:1);
 if(F.indoor){
  /* a walled court: the floor inside its own high walls, the lot round it, a lamp gantry on masts over the apron, the
     gallery and its control room along the north wall (open to the sky, so the battle's own sun lights it) */
  const M=F.apron,H=F.hallH,x0=-M,y0=-M,x1=L+M,y1=D+M;
  frame([x0,y0,x1,y1],[x0-60,y0-60,x1+60,y1+60],'#3e4144',1);
  frame([0,0,L,D],[x0,y0,x1,y1],PAL.apron,5);
  B(x0-.6,y0-.6,0,x1+.6,y0,H,PAL.shell,4,Math.min(255,H*20));B(x0-.6,y1,0,x1+.6,y1+.6,H,PAL.shell,4,Math.min(255,H*20));
  B(x0-.6,y0,0,x0,y1,H,PAL.shell,4,Math.min(255,H*20));B(x1,y0,0,x1+.6,y1,H,PAL.shell,4,Math.min(255,H*20));
  B(L*.3-3.5,y0+.001,0,L*.3+3.5,y0+.06,5.5,'#4b5056',1,7);B(x0+.001,D*.62-3.5,0,x0+.06,D*.62+3.5,5.5,'#4b5056',1,8);
  /* the gallery (galleryOf, the same plan the staff stand on): a deck along the north wall 4.5 m up on its columns, its
     rail, and at its middle the booth, open over a sill so the floor can be watched: the desk with the measurers' screens
     and the safety officer's ECG monitors, the Lab's coffee machine on its counter at the west end, the intern's G90 at his
     place and his loop on the sill; the steel stair down to the apron (its 25 treads, its stringer and rail) and, when the
     gallery is staffed, the door in the arena's wall beside its foot (the gap is the battle's; its frame and leaf drawn) */
  const G     =galleryOf(F,D),gz=G.z,gy=G.y0,bk=G.booth,st=G.stair;
  B(x0,gy,gz-.3,x1,y1,gz,'#3a3e42',1,9);
  B(x0,gy-.05,gz,st.top-.25,gy,gz+1.1,PAL.glass,1,10);B(st.top+1.05,gy-.05,gz,x1,gy,gz+1.1,PAL.glass,1,10);
  for(let x=x0+3;x<x1;x+=6)if(x<st.x0-.4||x>st.x1+.4)B(x-.15,gy-.1,0,x+.15,gy+.2,gz-.3,'#33373b',1,11);
  /* the booth: its back and ends, its roof, the sill along its front with a mullion every two metres */
  B(bk.x0,y1-.2,gz,bk.x1,y1,gz+3.2,'#4a5056',1,12);B(bk.x0,bk.y0,gz,bk.x0+.2,y1,gz+3.2,'#4a5056',1,12);B(bk.x1-.2,bk.y0,gz,bk.x1,y1,gz+3.2,'#4a5056',1,12);
  B(bk.x0,bk.y0,gz+3,bk.x1,y1,gz+3.2,'#3a3e42',1,12);
  B(bk.x0,bk.y0,gz,bk.x1,bk.y0+.1,gz+1,'#4a5056',1,12);
  for(let x=bk.x0+2;x<bk.x1-1;x+=2)B(x-.04,bk.y0,gz+1,x+.04,bk.y0+.08,gz+3,'#2a2e32',1,12);
  /* the desk behind the sill, the staff's places along it (observatory.ts sets them 1.1 m apart either side of the middle) */
  const cx=(bk.x0+bk.x1)/2,place=(i        )=>cx+(i-2.5)*1.1;
  B(cx-3.6,gy+.5,gz,cx+3.6,gy+.95,gz+.76,'#565b61',1,13);
  /* the screens: each measurer two, the safety officer's ECG monitors a bank of four (a lit screen is a lamp: its own light) */
  const scr=(x        ,w        ,z0        ,h        ,c        ,k        )=>B(x-w/2,gy+.58,gz+.76+z0,x+w/2,gy+.63,gz+.76+z0+h,lit?c:'#1b1e21',lit?9:1,40+k);
  for(const i of [1,2]){scr(place(i)-.27,.5,.05,.32,'#1f3a5c',i*2);scr(place(i)+.27,.5,.05,.32,'#1f3a5c',i*2+1);}
  for(let k=0;k<4;k++)scr(place(3)-.45+(k%2)*.9,.42,.05+Math.floor(k/2)*.34,.3,'#12392c',10+k);
  /* the coffee machine on its counter at the booth's west end (zero-cross switched, on a filtered lead: observatory.ts) */
  B(bk.x0+.3,gy+.5,gz,bk.x0+1.9,gy+.95,gz+.9,'#6a6f75',1,20);B(bk.x0+.85,gy+.55,gz+.9,bk.x0+1.25,gy+.9,gz+1.36,'#202327',1,21);
  B(bk.x0+1.17,gy+.54,gz+1.24,bk.x0+1.2,gy+.56,gz+1.27,lit?'#7cf08a':'#1b1e21',lit?9:1,22);
  /* the intern's G90 (a small grey box with its lit display) and his loop on the sill, a metre across, turned to the floor */
  const xi=place(5);B(xi-.11,gy+.62,gz+.76,xi+.11,gy+.76,gz+.83,'#3b3f44',1,23);B(xi-.06,gy+.615,gz+.785,xi+.02,gy+.62,gz+.815,lit?'#ffb347':'#1b1e21',lit?9:1,24);
  const xl=xi+.9,ly=bk.y0+.04;B(xl-.47,ly-.02,gz+1,xl-.44,ly+.02,gz+1.95,'#8b9096',1,25);B(xl+.44,ly-.02,gz+1,xl+.47,ly+.02,gz+1.95,'#8b9096',1,25);
  B(xl-.47,ly-.02,gz+1.92,xl+.47,ly+.02,gz+1.95,'#8b9096',1,25);B(xl-.47,ly-.02,gz+1,xl+.47,ly+.02,gz+1.03,'#8b9096',1,25);
  /* the stair: 25 treads of chequer plate, a stepped stringer under each side, the rail on the open side */
  const nT=25,go=st.run/nT,rise=gz/nT;
  for(let i=0;i<nT;i++){const xa=st.foot+i*go,z=(i+1)*rise;
   B(xa,st.y0,z-.035,xa+go+.02,st.y1,z,'#5d6267',1,30);
   B(xa,st.y0,Math.max(0,z-.32),xa+go,st.y0+.03,z-.03,'#44494e',1,31);B(xa,st.y1-.03,Math.max(0,z-.32),xa+go,st.y1,z-.03,'#44494e',1,31);
   B(xa,st.y0-.03,z+.86,xa+go,st.y0+.01,z+.9,'#8b9096',1,32);
   if(i%4===0)B(xa+go*.5-.02,st.y0-.03,z,xa+go*.5+.02,st.y0+.01,z+.88,'#8b9096',1,32);}
  if(G.staffed){
   /* the door: its frame in the arena's wall, the lintel over it, its leaf open against the wall outside */
   const dx=G.door.x,dw=G.door.w/2,wy=D,wh=3;
   B(dx-dw-.06,wy-.02,0,dx-dw,wy+.32,2.15,'#2c3034',1,33);B(dx+dw,wy-.02,0,dx+dw+.06,wy+.32,2.15,'#2c3034',1,33);
   B(dx-dw,wy,2.1,dx+dw,wy+.3,wh,PAL.bound,1,34);B(dx-dw-.06,wy-.02,2.1,dx+dw+.06,wy+.32,2.16,'#2c3034',1,33);
   B(dx+dw+.06,wy+.32,0,dx+dw+.1,wy+.32+G.door.w,2.06,'#4b5056',1,35);
  }
  /* the lamp gantry: a square of steel 2.5 m out from the arena's walls, on masts, its lamps in a row along it; nothing
     crosses over the floor itself, so the fight is seen whole from above */
  const g=2.5,gh=H+1.5;
  for(const [ax,ay,bx,by] of [[-g,-g,L+g,-g],[L+g,-g,L+g,D+g],[L+g,D+g,-g,D+g],[-g,D+g,-g,-g]]){
   B(Math.min(ax,bx)-.2,Math.min(ay,by)-.2,gh,Math.max(ax,bx)+.2,Math.max(ay,by)+.2,gh+.45,PAL.truss,1,13);
   const len=Math.hypot(bx-ax,by-ay),n=Math.max(2,Math.round(len/F.pitch));
   for(let i=0;i<=n;i++){const x=ax+(bx-ax)*i/n,y=ay+(by-ay)*i/n;lampBox(x,y,gh-.05,.9,.9);
    if(i%3===0)B(x-.14,y-.14,0,x+.14,y+.14,gh,PAL.truss,1,14);}
  }
 }else{
  const M=F.apron;
  frame([0,0,L,D],[-M,-M,L+M,D+M],PAL.yardApron,5);
  /* the fence round the apron: posts and a mesh drawn as a dark screen */
  for(const [ax,ay,bx,by] of [[-M,-M,L+M,-M],[L+M,-M,L+M,D+M],[L+M,D+M,-M,D+M],[-M,D+M,-M,-M]]){
   const len=Math.hypot(bx-ax,by-ay),n=Math.ceil(len/3);
   for(let i=0;i<=n;i++){const x=ax+(bx-ax)*i/n,y=ay+(by-ay)*i/n;B(x-.04,y-.04,0,x+.04,y+.04,2.6,'#5b5f63',1,15);}
   B(Math.min(ax,bx)-.01,Math.min(ay,by)-.01,.05,Math.max(ax,bx)+.01,Math.max(ay,by)+.01,2.5,'#3c4044',3,16);
  }
  /* four floodlight masts at the corners, their heads turned in */
  for(const [x,y] of [[-M*.6,-M*.6],[L+M*.6,-M*.6],[L+M*.6,D+M*.6],[-M*.6,D+M*.6]]){
   B(x-.35,y-.35,0,x+.35,y+.35,26,'#7b8085',1,17);
   B(x-2,y-2,26,x+2,y+2,26.4,'#5d6166',1,18);
   for(let k=-1;k<=1;k++)lampBox(x+k*1.2,y,27.6,.9,.9);
  }
  /* the control tower on the north side, its cab glazed */
  const tx=L*.5,ty=D+M*.55;
  B(tx-2.5,ty-2.5,0,tx+2.5,ty+2.5,12,'#6f757a',1,19);
  B(tx-3.4,ty-3.4,12,tx+3.4,ty+3.4,15.2,'#545a60',0,20);
  B(tx-3.8,ty-3.8,15.2,tx+3.8,ty+3.8,15.6,'#3e4246',1,21);
  /* huts along the south apron */
  for(let k=0;k<4;k++)B(L*.15+k*16,-M*.75,0,L*.15+k*16+10,-M*.75+3,2.8,k%2?'#7d8388':'#6d7378',1,22+k);
 }
}

/* ---- the round ------------------------------------------------------------------------------------------------------ */
const matchOf=(m     )=>{const k=String(m||'1:1').split(/[:v]/).map(Number);return[clamp(k[0]|0||1,1,40),clamp(k[1]|0||1,1,40)];};
S.arenaMatch=matchOf;
/* (The sand table 7.406) the floor a round is on: one of the three, or the record a drawn map carries of its own ground
   (map-doc.ts: any size, any shape), which the board and the review read as they read the others. */
S.arenaFloorOf=(A     )=>A&&A.floorRec||FLOORS[A&&A.floor]||FLOORS.cell;
/* Each side's start where its problem gives none: a box against its own wall in the middle of it, deep enough for its men.
   (Bound 7.347) One rule for the round and for a problem that lays something by it (the gauntlet's start line). */
const startBox=(L        ,team        ,n        ,D=L)=>{const d=Math.min(L*.18,2+Math.ceil(n/4)*1.4),h=Math.min(D*.6,4+n*1.1),y0=D/2-h/2;
 return team?[L-1.2-d,y0,L-1.2,y0+h]:[1.2,y0,1.2+d,y0+h];};

/* What a page launches a round with: the skirmish made small and bare (no district to generate, no vehicles, no guns
   off the map), both sides the exercise army (the same kit, no doctrine: the fair fight), enough men made for the
   bigger side, and the hall's spec. The loop repeats it (operation-controls.ts loopSame). */
S.arenaLaunch=function(spec     ){
 const F=FLOORS[spec&&spec.floor]||FLOORS.cell,[a,b]=matchOf(spec&&spec.match);
 const tod=spec&&spec.lights==='off'?'night':spec&&spec.lights==='dim'?'dusk':'day';
 return{mode:'skirmish',scenario:'arena',arena:{...spec,floor:F.key},compactLayout:'',country:'off',mapSize:120,
  squads:clamp(Math.ceil(Math.max(a,b)/7)+1,2,8),factionBlue:'baseline',factionRed:'baseline',timeOfDay:tod,weather:'CLEAR',
  armour:'none',transport:'none',fireSupport:'none',drones:0,aew:'none',traffic:'none',evacuation:false,obstacles:'none',loopSame:true,
  /* a training hall is its own place: not shaped by the atlas (its season, its light, its weather: atlas-place.ts), which
     put a round with the lights off in December woods with snow on the floor; it is placed for the ledger only. Summer
     ground round the hall. */
  atlas:null,biome:'summer'};
};

P.arenaBuild=function(spec     ){
 const F=FLOORS[spec.floor]||FLOORS.cell,Pb=PROBLEMS[spec.problem]&&PROBLEMS[spec.problem].sizes.includes(F.key)?PROBLEMS[spec.problem]:PROBLEMS.open;
 const L=F.L;
 /* (Quarters 7.424) how deep the floor is: its problem's proportion, or the drawn map's laid on it (map-build.ts) */
 const D=Math.round(L*clamp(spec.deep||Pb.deep||1,.3,1));
 /* a staffed gallery (the round's arms ask for it) is in the battle: the map runs north past the floor to the gallery's
    wall, so its men, its stair and the apron they cross to the door are places of the battle */
 const G     =galleryOf(F,D),staffed=!!(G&&ARMS[spec.arms]&&ARMS[spec.arms].gallery);
 this.scenario='arena';
 this.map={w:L,h:staffed?Math.ceil(G.y1+1):D};
 if(this.fallingCovers)this.fallingCovers=null;
 this.objects=[];this.buildings=[];this.zones=[];this.relief=[];this.roads=[];this.dressing=[];
 /* the district the skirmish grew is not wanted in a hall: its trees and their undergrowth go with its buildings */
 this.trees=[];this.foliage=[];this.standDiscs=[];
 this.vehicles=[];this.transports=[];this.sites=[];this.facilityProjects=[];this.ammoCaches=[];this.smokes=[];
 if(this.smokeField)this.smokeField=null;
 this.tank=null;
 const A=api(this);
 /* the arena's own walls: panels as high as a man cannot climb, never crossed, their strips lit in each side's colour
    behind its start and white elsewhere */
 const wh=F.indoor?3:3.6,t=.3,o=(look        )=>({h:wh,t,look,tint:PAL.bound,noCross:true});
 A.wall(-t/2,-t/2,L+t/2,-t/2,o('panel'));A.wall(-t/2,D+t/2,L+t/2,D+t/2,{...o('panel'),gaps:staffed?[[G.door.x+t/2,G.door.w]]:[]});
 A.wall(-t/2,-t/2,-t/2,D+t/2,o('panelBlue'));A.wall(L+t/2,-t/2,L+t/2,D+t/2,o('panelRed'));
 const [nA,nB]=spec.men||matchOf(spec.match);   // (The sand table) a drawn map gives its numbers outright: a side of placed groups only has none here
 this.arena={floor:F.key,problem:Pb.key,L,match:[nA,nB],tiers:(spec.tiers||['regular','regular']).slice(0,2),
  arms:spec.arms||'rifles',lights:spec.lights||'on',falls:Pb.falls?spec.falls||'waves':null,columns:Pb.columns?spec.columns||'mixed':null,cut:!!Pb.cut,starts:null,zones:[],asks:Pb.asks,label:Pb.label,rec:null,
  /* what the floor is drawn as (ground-kind.ts: 18 the courts' sealed floor, 19 the yard's concrete pad) */
  floorKind:F.indoor?'sealed':'pad',
  /* the gallery over the north side (galleryOf), and whether it is staffed this round */
  gallery:G?{...G,staffed}:null};
 if(D!==L){this.arena.w=L;this.arena.h=D;}   // (a floor that is not square says so: the review, the seeking and the free places read it)
 /* the floor in the battle: laid hard ground over the whole arena, a road's to a boot (chassis-ground.ts sim.floors), so a
    footfall on it is heard as one on concrete (footing.ts) and nothing sinks into it */
 /* (The hall floor) the courts' floor is laid over the Lab's bonded copper grid, a substation's earth mat under a
    conductive floor: 0.5 ohm to the stroke's return from anywhere on it, and one potential from end to end (stroke.ts
    earthAt); the yard's pad is concrete on the soil */
 this.floors=[{x0:0,y0:0,x1:L,y1:D,kind:'road',label:F.indoor?'sealed floor':'concrete pad',
  earth:F.indoor?{R:.5,rho:0,grid:true,label:'the earthed grid'}:undefined}];
 const made=Pb.build(this,A,F,spec)||{};
 /* each building's windows into its plan: the room on whichever side of the window lies a room */
 for(const b of this.buildings){
  if(!b._win)continue;
  const win       =[];
  for(const w of b._win)for(const sd of [-.3,.3]){
   const px=w.axis==='v'?w.x+sd:w.x,py=w.axis==='h'?w.y+sd:w.y,r=(b.rooms||[]).find((q     )=>px>q.x0&&px<q.x1&&py>q.y0&&py<q.y1);
   if(r){win.push({axis:w.axis,x:w.x,y:w.y,w:w.w,room:r.id,sill:w.sill,head:w.head,c:w.axis==='h'?w.y:w.x,at:w.axis==='h'?w.x:w.y});break;}
  }
  b.windows=win;b._win=undefined;
 }
 /* each side's start: the problem's, or a box against its own wall in the middle of it, deep enough for its men */
 const box=(team        ,n        )=>startBox(L,team,n,D);
 /* a problem may give one side its start and leave the other its wall; every box kept clear of the arena's walls */
 const inner=(b     )=>[clamp(b[0],1.2,L-1.2),clamp(b[1],1.2,D-1.2),clamp(b[2],1.2,L-1.2),clamp(b[3],1.2,D-1.2)];
 this.arena.starts=[inner(made.starts&&made.starts[0]||box(0,nA)),inner(made.starts&&made.starts[1]||box(1,nB))];
 this.arena.zones=made.zones||[];
 /* the floor's paint: each side's start box in its colour, the centre's cross */
 const [sa,sb]=this.arena.starts;
 A.box(sa[0],sa[1],sa[2],sa[3],.1,PAL.blue);A.box(sb[0],sb[1],sb[2],sb[3],.1,PAL.red);
 A.paint(L/2-1.5,D/2,L/2+1.5,D/2,.08,PAL.white);A.paint(L/2,D/2-1.5,L/2,D/2+1.5,.08,PAL.white);
 for(const z of this.arena.zones)if(z.paint)A.box(z.x0,z.y0,z.x1,z.y1,.12,z.paint);
 shell(this,F,D);
 this.objects.forEach((ob     ,i        )=>ob.id=i);
 this._indoorsIx=null;
 this.sectors=(made.sectors||[{name:'FLOOR',x:L/2,y:D/2}]).map((p     ,i        )=>({...p,id:i,control:0,owner:-1,weight:1,contested:false}));
 this.bases=[(sa[0]+sa[2])/2,(sb[0]+sb[2])/2];
 /* the walls into the battle's index before the men are set down among them (blocked reads it) */
 this.rebuildSpatial();
 this.arenaSides(nA,nB);
 this.rebuildSpatial();
 /* (Quarters 7.424) the leaf of the trees laid on it hides whoever is in it or behind it: this is the ground they belong to (trees.ts) */
 if(this.trees.length){this._treeWorld=this.objects;this.rebuildFoliage();}
 this.arenaScatter(spec.scatter,nA+nB);
 this.operationLimit=Math.round(F.limit*(Pb.time||1));
 this.log('THE ARENA',F.label+' · '+L+' × '+D+' m · '+Pb.label+'. '+Pb.asks);
};

/* (Quarters 7.424) What lies on the floor for them to find (floor-arms.ts), once the covers and the men are where they are. In a
   round whose magazines lie apart no gun has one in it, the ones the men came in with included. */
P.arenaScatter=function(spec     ,men        ){
 const FA=S.floorArmsModel;if(!FA||!FA.on||!this.scatterArms)return;
 const T=FA.spec(spec);if(!T)return;
 if(T.mags!=='in')for(const u of this.units)this.armsEmpty(u);
 this.scatterArms(spec,men,(this.operationSeed||this.seed||1)>>>0);
};

/* The two sides: the men the skirmish made, as many as the match asks, each side split into squads of up to eight so a
   company's orders can spread them; set out in their start boxes facing in. (Their grade, arms and orders: arenaArm,
   arenaGrade and the company's mission below.) */
P.arenaSides=function(nA        ,nB        ){
 const take=(team        ,n        )=>{
  const all=this.units.filter((u     )=>u.team===team&&!u.zombie&&!u.editorRemoved);
  const rifle=all.filter((u     )=>u.weapon==='RIFLE'),rest=all.filter((u     )=>u.weapon!=='RIFLE');
  return rifle.concat(rest).slice(0,n);
 };
 const sides=[take(0,nA),take(1,nB)];
 /* which side's men come first in the battle's list, by the round's own seed. The battle steps its men in list order, and
    whoever is first wins a close exchange: in mirror duels (the same grade both sides, the open cell) the side listed
    first won 168 of 300. Decided by the seed, the edge falls to either side, so a series is fair. (The battle's own fix,
    an order fair within every step, is its own work.) */
 const westFirst=(((this.operationSeed>>>0)*2654435761)>>>16&1)===0;
 this.units=westFirst?sides[0].concat(sides[1]):sides[1].concat(sides[0]);
 this.units.forEach((u     ,i        )=>{u.id=i;});
 this.squads=[];
 sides.forEach((list       ,t        )=>{
  const per=list.length<=8?list.length:Math.ceil(list.length/Math.ceil(list.length/8)),name=t?'RED':'BLUE';
  for(let k=0,i=0;i<list.length;k++,i+=per){
   const key=list.length<=8?name+' SIDE':name+' '+(k+1);
   const men=list.slice(i,i+per);
   /* standing to begin with, and his posture then his own (stanceOrder 'auto', the battle's default): an order of
      'stand' pinned every man upright for the round, so nobody knelt behind a low wall, went flat or crouched in a
      stack (the review: unhurt men stood in 97 % of the bounds' samples, 16 % with 'auto') */
   for(const u of men){u.squad=key;u.path=[];u.goal=null;u.roe='free';u.manual=false;u.stanceOrder='auto';u.posture='stand';}
   this.squads.push({key,team:t,type:'ASSAULT',initial:men.length,index:k,aggression:1,flankSign:t?1:-1});
  }
 });
 this.resetCommandNet?.();
 /* (Abreast 7.347) Each side set out in a line across the way it faces (towards the other side's start), 1.3 m a man at
    the least, in ranks behind the first only where its box is too narrow for them all abreast, each rear rank half a
    place along so its men look between the men in front. Until now the men went into columns along x whichever way the
    side faced: against an east or west wall that is a file pointing at the enemy. The gauntlet's six guards stood in one
    file 1.3 m apart with the runners at the end of it, every man but the front one held his fire with a mate in his line
    ("Check fire"), and in 20 rounds Red fired in 4 and Blue lost nobody. */
 const [sa,sb]=this.arena.starts;
 for(const [t,b] of [[0,sa],[1,sb]]       ){
  const men=sides[t],o=t?sa:sb,fx=(o[0]+o[2]-b[0]-b[2])/2,fy=(o[1]+o[3]-b[1]-b[3])/2;
  /* across: the box's side more nearly square to the facing; depth: the other, its front the edge nearer the enemy */
  const acrossY=Math.abs(fx)>=Math.abs(fy),a0=acrossY?b[1]:b[0],a1=acrossY?b[3]:b[2],d0=acrossY?b[0]:b[1],d1=acrossY?b[2]:b[3];
  const front=(acrossY?fx:fy)>=0?d1:d0,back=front===d1?-1:1;
  const per=Math.max(1,Math.floor((a1-a0)/1.3)),ranks=Math.ceil(men.length/per),taken       =[];
  men.forEach((u     ,k        )=>{
   const r=Math.floor(k/per),n=Math.min(per,men.length-r*per),c=k-r*per,slot=(a1-a0)/n;
   const a=clamp(a0+(c+.5+(r%2?.5:0))*slot,a0+.4,a1-.4),d=front+back*(r+.5)*(d1-d0)/ranks;
   const at=this.arenaFreeSpot(b,acrossY?d:a,acrossY?a:d,taken);
   taken.push(at);u.x=at.x;u.y=at.y;u.angle=Math.atan2(fy,fx);
   if(this.menMoved)this.menMoved(u);
  });
 }
 /* their grade and what they carry, and the hall's colours for their side */
 for(const u of this.units){this.arenaGrade(u,this.arena.tiers[u.team]);this.arenaArm(u,this.arena.arms);if(KIT.on===true)u.teamKit=KIT.sides[u.team]||null;}
};

/* The nearest free ground to a place in a start box: clear of every structure by a man's breadth, a pace from every man
   already set down, and in the box if the box has room (the floor anywhere near it if not), looked for in rings out
   from the place. */
P.arenaFreeSpot=function(b     ,x        ,y        ,taken       ){
 const L=this.arena.L,W=this.arena.w||L,H=this.arena.h||L,ok=(px        ,py        ,inBox         )=>px>.8&&py>.8&&px<W-.8&&py<H-.8&&(!inBox||px>=b[0]&&px<=b[2]&&py>=b[1]&&py<=b[3])&&
  !(this.blocked&&this.blocked(px,py,.4))&&taken.every((p     )=>Math.hypot(p.x-px,p.y-py)>.75);
 /* the box first, searched at 15 cm (a big side spilled past a lanes screen when the box was searched at 30 cm), then the
    floor at large */
 for(const inBox of [true,false])for(let rr=0;rr<(inBox?Math.max(b[2]-b[0],b[3]-b[1]):L);rr+=inBox?.15:.3)
  for(let k=0,n=Math.max(1,Math.round(rr*(inBox?24:12)));k<n;k++){const a=k/n*6.283185307179586,px=x+rr*Math.cos(a),py=y+rr*Math.sin(a);if(ok(px,py,inBox))return{x:px,y:py};}
 return{x,y};
};

/* ---- grades: untrained to elite --------------------------------------------------------------------------------------
   A man's ability is his skills (experience.ts: marksmanship, handling, acquisition, observation, fire discipline,
   fieldcraft, composure), each drawn round his service, so that no man is uniformly good. A grade moves the middle of
   them; each man keeps his own spread about it, his quirks, his nerve and his body, so two elites still differ and an
   untrained man may still have steady hands. The months and the label follow. All EST. */
const GRADES     =S.arenaGrades={
 untrained:{key:'untrained',label:'Untrained',centre:.12,months:0,note:'Has fired a rifle on a range, once.'},
 recruit:{key:'recruit',label:'Recruit',centre:.32,months:4,note:'Out of basic training.'},
 regular:{key:'regular',label:'Regular',centre:.55,months:24,note:'Two years in a rifle section.'},
 veteran:{key:'veteran',label:'Veteran',centre:.74,months:60,note:'Five years, and has been shot at.'},
 elite:{key:'elite',label:'Elite',centre:.9,months:96,note:'Selected, and trained every week since.'}
};
P.arenaGrade=function(u     ,key        ){
 const G=GRADES[key]||GRADES.regular,p=this.ensurePerson?this.ensurePerson(u):null;
 if(!p||!p.skills)return;
 const C=S.skillCatalog||{},mid=p.training;
 for(const k in p.skills)p.skills[k]=clamp(G.centre+(p.skills[k]-mid),.04,C[k]?C[k].ceiling:.93);
 p.training=this.skillAverage?this.skillAverage(p):G.centre;
 p.serviceMonths=G.months;p.experience=G.label;p.stress=0;
};

/* ---- arms -------------------------------------------------------------------------------------------------------------
   Rifles or pistols: each man his own army's (both sides are the exercise army, so the same gun) with its magazines and
   no grenades, so the round is about the men and not the issue. As issued: what his section gave him, all of it. */
const ARMS     =S.arenaArms={
 rifles:{key:'rifles',label:'Service rifles',note:'His army\'s rifle and its magazines. No grenades.'},
 pistols:{key:'pistols',label:'Pistols',note:'His army\'s pistol and its magazines. No grenades.'},
 kit:{key:'kit',label:'As issued',note:'What his section gave him: machine guns, marksmen\'s rifles, grenades.'}
};
P.arenaArm=function(u     ,arms        ){
 if(arms==='none'&&this.armsNone)return this.armsNone(u);   // (Quarters 7.424) empty hands (floor-arms.ts)
 if(arms==='kit')return;
 u.weapon=arms==='pistols'?'PISTOL':'RIFLE';
 const gun=arms==='pistols'?(this.pistolIssue&&S.pistolsModel&&S.pistolsModel.on?this.pistolIssue(u):'m9'):(this.weaponOptions(u)||[])[0];
 if(gun&&this.equipWeapon)this.equipWeapon(u,gun);
 if(this.initAmmunition){u.magazines=null;this.initAmmunition(u);if(this.syncReserve)this.syncReserve(u);}
 u.noGrenades=true;u.grenadeLoad={};u.grenades=0;u.smokeCharges=0;
};

/* ---- orders -------------------------------------------------------------------------------------------------------------
   Each side is a company of a squad or a few, and its commander is told what a training officer tells a side in a hall:
   they are in there; find them and put them down. Each man carries it out as the battle's soldier does, with the
   section's drills, his eyes and his nerve. What the commander knows is his side's own picture (where they were last
   seen or heard) and the brief (how many they are, where they start: it is painted on the floor). A side a third the
   size of the other or less does not go looking for them: it takes ground that sees the way they must come and lets
   them come, and goes for them once it has found them. A problem may give its own orders (the box held, the gauntlet
   run, the house cleared). */
(S.missionHooks??=[]).push(function(          team        ){
 if(!roundOf(this))return null;
 return{type:'CUSTOM',press:{ordered:true},reason:'The arena',
  plan(          tm        ,free       ,picture       ,tasks     ,why       ){
   /* a section broken by its losses has nowhere to reorganise in the hall (a side is one squad or a few, and no break-off):
      it stays in the round, unless it is out of rounds. The company had already sent it back to its own wall (ai-company.ts
      'Broken: back to reorganise'), where the last men of both sides sat until time ran out (the review). */
   const have=new Set(free.map((q     )=>q.key)),kept=(this.companySections(tm)||[]).filter((q     )=>!have.has(q.key)&&(!(q.ammo<.08)||this.scatter)&&q.men>0);
   planArena(this,tm,free.concat(kept),picture,tasks,why);
   /* the company keeps an order the same as the last one (ai-company.ts issueTasks), and in the hall the order does not
      change: a section whose task had failed (its assault gone to ground, its clearing given up) held in cover for the rest
      of the round. It is given the order again, as a new one. */
   const co=this.companyNode(tm);
   if(co&&co.issued)for(const k in tasks){const sec=this.sectionAI&&this.sectionAI[k],t=sec&&sec.task;
    if(t&&tasks[k].type!=='WITHDRAW'&&co.issued[k]&&co.issued[k].id===t.id&&(sec.phase==='failed'||sec.cqc&&sec.cqc.task===t.id&&sec.cqc.done&&sec.cqc.failed))delete co.issued[k];}
  }};
});
/* (The sand table 7.406) A round is the arena's, or a drawn map's fought as a battle is ('drawn': its medics, its
   reorganising and its minute after, which the hall leaves out): the same orders and the same end. */
function roundOf(sim     ){return !!sim.arena&&(sim.scenario==='arena'||sim.scenario==='drawn');}
function startOf(A     ,team        ){const b=A.starts[team];return{x:(b[0]+b[2])/2,y:(b[1]+b[3])/2};}
S.arenaStartOf=startOf;
function planArena(sim     ,team        ,free       ,picture       ,tasks     ,why       ){
 const A=sim.arena,Pb=PROBLEMS[A.problem];
 if(!free.length)return;
 if(Pb&&Pb.plan&&Pb.plan(sim,team,free,picture,tasks,why))return;
 seek(sim,team,free,picture,tasks,why);
}
/* The general order: find them and put them down. (The sand table 7.406) On its own, so a drawn map can give it to a side
   whose placed groups have orders of their own (map-doc.ts); its bounds the floor's own, square or not. */
S.arenaSeek=seek;
function seek(sim     ,team        ,free       ,picture       ,tasks     ,why       ){
 const A=sim.arena,L=A.L,W=A.w||L,H=A.h||L,T=S._newTask;
 if(!free.length)return;
 const co=sim.companyNode(team);
 const seen=picture.filter((r     )=>r.id!=null&&sim.time-r.time<20).sort((a     ,b     )=>b.time-a.time);
 const heard=picture.slice().sort((a     ,b     )=>b.time-a.time)[0];
 const inside=(p     )=>({x:clamp(p.x,2,W-2),y:clamp(p.y,2,H-2)});
 const small=A.match[1-team]>=3*A.match[team];
 /* found: every squad goes for them, the first straight at the nearest, the others round its flanks */
 if(seen.length){
  free.forEach((q     ,k        )=>{
   const c=seen.slice().sort((a     ,b     )=>Math.hypot(a.x-q.at.x,a.y-q.at.y)-Math.hypot(b.x-q.at.x,b.y-q.at.y))[0];
   let at={x:c.x,y:c.y};
   if(k>0){const dx=c.x-q.at.x,dy=c.y-q.at.y,d=Math.hypot(dx,dy)||1,s=(k%2?1:-1)*Math.min(15,d*.5);at=inside({x:c.x-dy/d*s,y:c.y+dx/d*s});}
   tasks[q.key]=T('ATTACK',at,{goNow:true,forced:true,label:'them',reason:k?'Round their flank: seen '+Math.round(sim.time-c.time)+' s ago':'Going for them: seen '+Math.round(sim.time-c.time)+' s ago'});
  });
  co.search=null;why.push('Going for them');return;
 }
 /* outnumbered three to one or worse, and not found: hold ground that sees the way they come */
 if(small){
  const face=startOf(A,1-team),own=startOf(A,team);
  for(const q of free){
   const near={x:own.x+(face.x-own.x)*.22,y:own.y+(face.y-own.y)*.22};
   const hold=sim.positionNear?sim.positionNear(team,near,face,{radius:Math.min(14,L*.2)}):near;
   tasks[q.key]=T('DEFEND',inside(hold||near),{face,reason:'Outnumbered: holding where I can see them come'});
  }
  why.push('Letting them come');return;
 }
 /* not found: first where they start, then where they were last heard, then round the cover where they could be */
 const lead=free[0],me=sim.units.find((u     )=>u.squad===lead.key&&u.alive)||lead.at;
 let at=heard?{x:heard.x,y:heard.y}:startOf(A,1-team),searching=false;
 /* a point is done with once he is at it or can see it, or once the lead section's assault on it has failed or come to rest
    near it (within issueTasks' own 14 m): a section whose assault on a search point failed lay in cover short of it until
    the clock, deaf to where they were heard since */
 const ls=sim.sectionAI&&sim.sectionAI[lead.key],lt=ls&&(ls.phase==='failed'||ls.phase==='consolidate')&&ls.task&&ls.task.type==='ATTACK'?ls.task:null;
 const reached=(p     )=>Math.hypot(me.x-p.x,me.y-p.y)<6||!!(sim.viewFrom&&sim.viewFrom(me,p,'stand'))||!!lt&&Math.hypot(lt.at.x-p.x,lt.at.y-p.y)<14;
 co.looked=(co.looked||[]).filter((l     )=>sim.time-l.t<45);
 if(co.search&&reached(co.search)){co.looked.push({x:co.search.x,y:co.search.y,t:sim.time});co.search=null;}
 if(!co.search&&reached(at)){co.looked.push({x:at.x,y:at.y,t:sim.time});if(sim.searchPoint)co.search=sim.searchPoint(team,me,at,co.looked);}
 if(co.search){at=co.search;searching=true;}
 free.forEach((q     ,k        )=>{
  let p=at;
  if(k>0){const dx=at.x-q.at.x,dy=at.y-q.at.y,d=Math.hypot(dx,dy)||1,s=(k%2?1:-1)*Math.min(12,L*.12);p=inside({x:at.x-dy/d*s,y:at.y+dx/d*s});}
  tasks[q.key]=T('ATTACK',inside(p),{goNow:true,forced:true,label:'the floor',
   objectiveId:searching?'search:'+Math.round(p.x)+','+Math.round(p.y):null,
   reason:searching?'Not where they were: searching round the cover':heard?'Toward where they were heard':'Toward where they start'});
 });
 why.push(searching?'Searching':'Looking for them');
}

/* ---- the end of a round ------------------------------------------------------------------------------------------------
   A side is beaten when none of its men can fight: dead, unconscious, too hurt to, given up (prisoners.js), or broken
   (breaking.ts: run, hidden or frozen, he fires at nobody and hears no orders for the rest of the day; coast-fights.ts
   counts him out the same way). Time up is a draw, unless the problem says who time favours (the box's holders, the
   gauntlet's guards). The round's men are its soldiers: a civilian in the hall (the Lab's staff on the gallery,
   observatory.ts) is never one of a side's standing men, nor on its record. */
const up=(u     )=>u.alive&&!u.civilian&&!u.incapacitated&&!u.prisoner&&!u.broken;
S.arenaUp=up;
const resolve=P.resolveObjectives;
P.resolveObjectives=function(dt     ){
 if(!roundOf(this))return resolve.call(this,dt);
 /* decided once: in the page the field runs on after a result (run-on.ts), and the round's end must not be decided again */
 if(this.result||this.arena.endedAt!=null)return;
 const A=this.arena,Pb=PROBLEMS[A.problem];
 const a=this.units.filter((u     )=>u.team===0&&up(u)),b=this.units.filter((u     )=>u.team===1&&up(u));
 const end=(res        ,why        )=>{this.result=res;A.endedAt=this.time;A.winner=res==='VICTORY'?0:res==='DEFEAT'?1:-1;this.endReason=this.arenaSummary?this.arenaSummary(why):why;};
 const r=Pb&&Pb.resolve?Pb.resolve(this,a,b):null;
 if(r){end(r[0],r[1]);return;}
 /* (The sand table 7.406) a side with men still to come is not beaten (map-build.ts: a group that arrives later) */
 const due=Pb&&Pb.due?Pb.due(this):null,al=a.length||due&&due[0],bl=b.length||due&&due[1];
 if(!al&&!bl)end('DRAW','Both sides are down.');
 else if(!bl)end('VICTORY','Blue wins in '+Math.round(this.time)+' s, '+a.length+' of '+A.match[0]+' standing.');
 else if(!al)end('DEFEAT','Red wins in '+Math.round(this.time)+' s, '+b.length+' of '+A.match[1]+' standing.');
 else if(this.time>=this.operationLimit){const t=Pb&&Pb.timeUp?Pb.timeUp(this,a,b):null;end(t?t[0]:'DRAW',t?t[1]:'Time: '+a.length+' blue and '+b.length+' red still standing.');}
};

/* ---- the record --------------------------------------------------------------------------------------------------------
   What each man did, read from the battle as it goes and never written back: an engine system that only reads, so a round
   is fought exactly as it would be unwatched. For each man: when he first had one of them in his eyes, who, and how far
   off; when they first had him; his first round, and so his reaction (first round less first sight); his rounds and his
   hits (a wound remembers its round's owner, wounds.ts); a hit on his own side; when he went down, and whose round put
   him there. For the round: its first sight, first round and first hit. */
/* What made a wound, kept beside it (read-only to the battle): a round's, a fragment's. A rifle's round and a grenade's
   fragments both leave a 'projectile' wound with their owner's id; they are told apart here, where the round is known. */
const SHOT=new WeakMap();
const hitWith=P.applyProjectileHit;
P.applyProjectileHit=function(u     ,p     ){
 if(!this.arena||!u||!u.wounds)return hitWith.apply(this,arguments       );
 const n=u.wounds.length,r=hitWith.apply(this,arguments       );
 /* a round is one hit however many wounds it leaves (a helmet struck and the man behind it): the first is its hit, the rest
    go with it */
 for(let i=n;i<u.wounds.length;i++)SHOT.set(u.wounds[i],p&&p.kind==='fragment'?'fragment':i===n?'round':'round on');
 return r;
};
S.arenaWoundKind=(w     )=>SHOT.get(w)||null;
/* (The review) WHAT THE AFTER-ACTION REVIEW DRAWS (arena-ui.ts), kept by the record as the round goes and, like all of it,
   only read from the battle: every half second each man's place, facing, posture and state, and the enemy in his eyes
   then (u.seen); each time he fires, where from and at whom (the battle's own call, shoot); each hit, from where to where;
   each down with its place and the battle's own words for it (the reason the battle gave as it put him down, else why he is
   out); and each burst of the discharge arms, copied from the battle's own record as it comes (sim.strokes keeps a stroke
   four seconds, for the light and the ears): its first pulse's channel, and every pulse that reached a man. Half a second
   is a pace and a half at a run, and eight men for five minutes are 4,800 samples. */
const REV={on:true,dt:.5};
S.arenaReviewModel=REV;
const REASON=new WeakMap();
const incapWith=P.incapacitate;
if(incapWith)P.incapacitate=function(u     ,dead     ,reason     ){
 if(this.arena&&u&&reason)REASON.set(u,{t:this.time,why:String(reason)});
 return incapWith.apply(this,arguments       );
};
const shootWith=P.shoot;
if(shootWith)P.shoot=function(u     ,target     ){
 const V=this.arena&&this.arena.rec&&this.arena.rec.review,s=this.stats;
 if(!V||!REV.on||!u||!s)return shootWith.apply(this,arguments       );
 const n0=s.shots,r=shootWith.apply(this,arguments       );
 if(s.shots>n0)V.fire.push([+this.time.toFixed(2),u.id,target&&typeof target.id==='number'?target.id:-1,+u.x.toFixed(2),+u.y.toFixed(2),
  target&&target.x!=null?+target.x.toFixed(2):null,target&&target.y!=null?+target.y.toFixed(2):null,s.shots-n0]);
 return r;
};
/* the battle's words for his down: what it said as it put him down (within the second), else why he is out of it */
function downWhy(sim     ,u     ){
 const r=REASON.get(u),said=r&&sim.time-r.t<1?r.why.replace(/^(Killed|Incapacitated): /,''):null;
 if(said)return said;
 if(u.prisoner)return'gave himself up';
 if(u.broken)return'broken: he will not fight on';
 if(!u.dead&&sim.conscious&&!sim.conscious(u)){const w=sim.unconsciousWhy?sim.unconsciousWhy(u):null;if(w)return w;}
 return u.dead?'killed':'out of the fight';
}
function recOf(sim     ){
 const A=sim.arena;
 if(!A.rec){
  A.rec={men:{},first:{sight:null,shot:null,hit:null},log:[],review:REV.on?{dt:REV.dt,next:0,tracks:{},sight:[],fire:[],hits:[],strokes:[],sk:new WeakSet()}:null};
  for(const u of sim.units)manRec(sim,u);
 }
 return A.rec;
}
/* one man's row in it. (The sand table 7.406) On its own, for a man who comes on after the round has begun. */
S.arenaRecordMan=(sim     ,u     )=>{if(sim.arena&&sim.arena.rec&&!sim.arena.rec.men[u.id])manRec(sim,u);};
function manRec(sim     ,u     ){
 const A=sim.arena;if(u.civilian)return;const p=sim.ensurePerson?sim.ensurePerson(u):null;
   A.rec.men[u.id]={id:u.id,team:u.team,name:p?p.name:'#'+u.id,grade:A.tiers[u.team]||'regular',sightAt:null,sightOf:null,sightRange:null,
    seenAt:null,shotAt:null,reactAt:null,shots:0,hits:0,blows:0,bursts:0,ff:0,taken:0,downAt:null,downBy:null,downs:0,fired0:p?p.roundsFired||0:0,w:0};
}
P.arenaRecord=function(){
 if(!this.arena)return null;
 const R=recOf(this),t=this.time,byId=(id     )=>this.unitById?this.unitById(id):this.units.find((v     )=>v.id===id);
 /* (The review) a sample of every man each half second */
 const V=REV.on?R.review:null,sample=!!V&&t>=V.next-1e-6;if(sample)V.next=t+V.dt;
 /* the bursts, as they come: [t, man, kind, the man it reached or -1, from x, y, to x, y] */
 if(V&&this.strokes)for(const r of this.strokes){if(V.sk.has(r))continue;V.sk.add(r);
  if(r.owner==null||!R.men[r.owner]||r.ax==null||r.bx==null||!(r.kind==='man'||!r.k))continue;
  V.strokes.push([+r.t.toFixed(3),r.owner,r.kind,r.kind==='man'&&r.u!=null?r.u:-1,+r.ax.toFixed(2),+r.ay.toFixed(2),+r.bx.toFixed(2),+r.by.toFixed(2)]);}
 for(const u of this.units){
  const m=R.men[u.id];if(!m)continue;
  if(sample){
   const Tk=V.tracks[u.id]||(V.tracks[u.id]=[]);
   Tk.push(+t.toFixed(2),+u.x.toFixed(2),+u.y.toFixed(2),+(u.angle||0).toFixed(2),u.dead?3:!up(u)?2:m.taken>0?1:0,u.posture==='prone'?2:u.posture==='crouch'?1:0);
   if(u.alive&&u.seen&&u.seen.length){const ids          =[];for(const id of u.seen){if(typeof id!=='number'||!R.men[id])continue;const e=byId(id);if(e&&e.team!==u.team)ids.push(id);}
    if(ids.length)V.sight.push([+t.toFixed(2),u.id,ids]);}
  }
  /* sight: the ids in his eyes this step (u.seen); the first of them is the first he saw */
  if(u.alive&&u.seen&&u.seen.length)for(const id of u.seen){
   if(typeof id!=='number')continue;
   const e=byId(id),em=R.men[id];if(!e||e.team===u.team||!em)continue;
   if(em.seenAt==null)em.seenAt=t;
   if(m.sightAt==null){m.sightAt=t;m.sightOf=id;m.sightRange=Math.round(Math.hypot(e.x-u.x,e.y-u.y)*10)/10;
    if(!R.first.sight)R.first.sight={by:u.id,of:id,t,range:m.sightRange};}
  }
  /* rounds: the man's own count (weapons.ts counts every round that goes) */
  const p=this.ensurePerson?this.ensurePerson(u):null,fired=p?(p.roundsFired||0)-m.fired0:0;
  /* his first round at or after his first sight is his reaction (a man fires before an enemy is certain enough to be in his
     eyes, u.seen, as he fires at a movement or a muzzle) */
  if(fired>m.shots){if(m.shotAt==null){m.shotAt=t;if(!R.first.shot)R.first.shot={by:u.id,t};}if(m.reactAt==null&&m.sightAt!=null)m.reactAt=t;m.shots=fired;}
  /* wounds since the last look, credited to their owner: a round's wound is a hit; anything else he made is a blow (a
     butt, a bayonet, a fist: melee-contact.ts). The maze's first rounds were decided round a corner at three metres,
     with no round fired at all. */
  const W=u.wounds||[];
  for(;m.w<W.length;m.w++){const w=W[m.w];if(w.internal||w.old)continue;m.taken++;
   const by=w.by!=null?R.men[w.by]:null;if(!by)continue;
   /* a round's wound a hit, a blow's a blow, a grenade's fragments, blast and fire a burst */
   const k=SHOT.get(w);
   /* (The review) the hit, from where its man stood to where he struck */
   if(V&&k!=='round on'){const sh=byId(w.by);V.hits.push([+t.toFixed(2),w.by,u.id,k==='round'?'round':k==='fragment'?'burst':(w.mech||w.cause==='blade'||w.cause==='blunt'||w.cause==='bite')?'blow':'burst',
    sh?+sh.x.toFixed(2):null,sh?+sh.y.toFixed(2):null,+u.x.toFixed(2),+u.y.toFixed(2),by.team===u.team?1:0]);}
   if(by.team===u.team)by.ff++;
   else if(k==='round'){by.hits++;if(!R.first.hit)R.first.hit={by:by.id,on:u.id,t};}
   else if(k==='round on'){}
   else if(k!=='fragment'&&(w.mech||w.cause==='blade'||w.cause==='blunt'||w.cause==='bite'))by.blows++;
   else by.bursts++;}
  /* up again (injuries.ts: he comes round): his down is taken back from whoever had it, so a second fall is a down of its
     own, credited to the round that is the last on him then */
  if(m.downAt!=null&&up(u)){const k=m.downBy!=null?R.men[m.downBy]:null;if(k&&k.team!==u.team)k.downs--;m.downAt=null;m.downBy=null;R.log.push({t,k:'up',id:u.id,x:+u.x.toFixed(2),y:+u.y.toFixed(2)});}
  /* down: whose round was the last on him */
  if(m.downAt==null&&!up(u)){
   m.downAt=t;
   for(let i=W.length-1;i>=0;i--){const w=W[i];if(w.by!=null&&R.men[w.by]){m.downBy=w.by;const k=R.men[w.by];if(k.team!==u.team)k.downs++;break;}}
   /* (The review) a man a discharge put down (a seizure, a lock, a stopped heart) leaves no wound to read: he was put down by
      the man whose stroke was the last into him, in the five seconds before */
   if(m.downBy==null&&this.strokes)for(let i=this.strokes.length-1;i>=0;i--){const r=this.strokes[i];if(r.t<t-5)break;
    if(r.kind==='man'&&r.u===u.id&&r.owner!=null&&R.men[r.owner]){m.downBy=r.owner;const k=R.men[r.owner];if(k.team!==u.team)k.downs++;break;}}
   R.log.push({t,k:'down',id:u.id,by:m.downBy,x:+u.x.toFixed(2),y:+u.y.toFixed(2),why:downWhy(this,u),dead:!!u.dead});
  }
 }
 return R;
};
if(root.CinderEngine)root.CinderEngine.system({
 name:'arena.record',reads:['men.seen','men.fire','men.wounds'],writes:['arena.record'],phase:'end',
 when:(sim     )=>AR.on&&!!sim.arena,
 run(sim     ){sim.arenaRecord();}
});
/* The round in a line or two, after who won: the first sight and that man's reaction, then each side's rounds and hits. */
P.arenaSummary=function(why        ){
 const R=this.arenaRecord?this.arenaRecord():null;if(!R)return why;
 const name=(id     )=>R.men[id]?R.men[id].name:'?',side=(id     )=>R.men[id]&&R.men[id].team?'red':'blue';
 const f=R.first.sight,parts=[why];
 if(f){const m=R.men[f.by],re=m.reactAt!=null?' and fired '+(m.reactAt-m.sightAt).toFixed(1)+' s later':m.shotAt!=null?', having fired '+(m.sightAt-m.shotAt).toFixed(1)+' s before':', and held his fire';
  parts.push(name(f.by)+' ('+side(f.by)+') saw first, '+f.range+' m off at '+f.t.toFixed(1)+' s'+re+'.');}
 const tally=(t        )=>{let s=0,h=0,b=0,g=0;for(const k in R.men){const m=R.men[k];if(m.team===t){s+=m.shots;h+=m.hits;b+=m.blows;g+=m.bursts;}}return h+' hits from '+s+' rounds'+(b?', '+b+' blows':'')+(g?', '+g+' from grenades':'');};
 parts.push('Blue '+tally(0)+', red '+tally(1)+'.');
 return parts.join(' ');
};

const setup=P.setup;
P.setup=function(){
 setup.call(this);
 const st=S.settings||{};
 if(st.scenario!=='arena'||this.mode!=='skirmish'||!AR.on)return;
 this.arenaBuild(st.arena||{});
};
})(typeof globalThis!=='undefined'?globalThis:this);
