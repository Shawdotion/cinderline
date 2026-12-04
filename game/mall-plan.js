/* GENERATED from src/mall-plan.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Over the river 7.4 — the mall: a shopping centre on the edge of a town, two hundred metres by a hundred and twenty.

   One trading floor, as a retail park's big box has (the galleries and the offices over them that a city-centre mall would
   have are not here: this game's men stand on the ground). What is here is what makes a mall a place to fight in rather
   than a big room:

     THE HYPERMARKET   the west end, 56 m by 96: gondolas of goods in runs two metres apart, a cross aisle, a line of
                       checkouts across its front, its mouth on the concourse sixteen metres wide, and a stockroom
                       behind it with the loading doors in its back wall. A gondola full of tins and packets stops the
                       eye and very little else.
     THE CONCOURSE     twenty metres wide, end to end, with pillars down both sides, planters and kiosks down the middle:
                       the long open lane every fight in a mall comes back to.
     THE ATRIUM        where the two passages from the north and south doors meet the concourse, under the glass roof:
                       the food court's counters and tables round a fountain in a concrete basin.
     TWELVE SHOPS      six a side, twelve metres wide, a sales floor behind a front that is a riser and an empty frame (the
                       glass went in the first week the airfield was shelled: seen through, shot through, climbed over)
                       with a four-metre doorway in it; some fronts have their steel shutters down. Behind each sales
                       floor its stockroom, and behind the stockrooms a service corridor along each outer wall: the back
                       of house, which joins everything and which shoppers never see.
     THE ANCHORS       an electronics store at the east end of the north side and a cinema of three screens at the east
                       end of the south side, each with its own doors out.
     THE SECURITY      the office off the north passage, with the camera room behind it: the centre's eyes, and, in this
     OFFICE            war, the place a post would put itself (mode-river.js).

   Walls: precast concrete outside, blockwork between the units (a fire wall stops a rifle round), stud and plasterboard
   between a shop and its stockroom (it does not). Doors are gaps in walls, on whole metres, so the route-finder's one-metre
   grid always has a row through them; which doors have leaves in them, and which are locked, is breach.js's.

   The record is the one cqc.js reads (house-plan.js's): rooms {id, x0, y0, x1, y1, kind, use, label, cx, cy, area, roof},
   doors {axis, x, y, w, rooms [a, b | -1], exterior, label}, windows {axis, x, y, w, room, sill, head}. Where two rooms are
   open to each other with no wall (the concourse and the atrium) the join is a door as wide as the opening.

   Deterministic: which shutters are down and what each shop sells come from the plan's own stream, seeded from the battle,
   so the same seed is the same mall. Nothing here runs unless a battle asks for a mall (P.buildMall). */
(function(){
'use strict';
const {Simulation:S}=CinderSim,P=S.prototype;

function stream(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}

const MALL     ={
 W:200,D:120,
 /* What the walls are made of: thickness (m), height (m), and how much they take before they are holed (sim.js hp). The
    outer panels stand the full height of the box; inside, the walls go up to the suspended ceiling. */
 wall:{
  outer:{material:'concrete',t:.4,h:9,hp:900},
  block:{material:'brick',t:.22,h:4.5,hp:320},
  stud:{material:'wood',t:.12,h:4.5,hp:55},
  riser:{material:'brick',t:.22,h:.5,hp:160},
  fascia:{material:'wood',t:.12,h:1.3,hp:45},
  shutter:{material:'steel',t:.06,h:3.2,hp:140}
 },
 front:{sill:.5,head:3.2,door:4},
 /* The plan's lines (m from the north-west corner). */
 x:{hyper:56,units:[56,68,80,124,136,148],unitW:12,wc:[92,102],pass:[102,114],sec:[114,124],east:160},
 y:{corrN:4,stockN:16,frontN:50,frontS:70,stockS:104,corrS:116,atrium:[34,86],hyperStock:96,cinema:84},
 /* What a shop can be, and what stands in it: [name, w (along x), d (along y), h, material]. */
 shops:{
  clothes:{label:'clothes shop',kit:[['rail',5,1,1.45,'steel'],['rail',5,1,1.45,'steel'],['table',2,1.4,.8,'wood'],['counter',3,.8,1.05,'wood']]},
  shoes:{label:'shoe shop',kit:[['shelving',6,.6,2,'wood'],['bench',2.4,.6,.45,'wood'],['bench',2.4,.6,.45,'wood'],['counter',2.4,.8,1.05,'wood']]},
  phones:{label:'phone shop',kit:[['display',2,1,1,'wood'],['display',2,1,1,'wood'],['counter',4,.8,1.05,'wood']]},
  pharmacy:{label:'pharmacy',kit:[['shelving',6,.6,2,'wood'],['shelving',6,.6,2,'wood'],['counter',5,.8,1.05,'wood']]},
  cafe:{label:'cafe',kit:[['counter',5,1,1.1,'brick'],['table',1,1,.75,'wood'],['table',1,1,.75,'wood'],['table',1,1,.75,'wood']]},
  toys:{label:'toy shop',kit:[['shelving',5,.8,1.6,'wood'],['shelving',5,.8,1.6,'wood'],['bin',1.4,1.4,.9,'wood'],['counter',2.4,.8,1.05,'wood']]},
  books:{label:'bookshop',kit:[['bookcase',6,.5,2.1,'wood'],['bookcase',6,.5,2.1,'wood'],['table',2,1.2,.8,'wood'],['counter',2.4,.8,1.05,'wood']]}
 },
 shutDown:.3            // the share of shop fronts with their shutters down
};
S.mallModel=MALL;

/* ---- the plan, as numbers ------------------------------------------------------------------------------------------ */

S.mallPlan=function(seed     ){
 const r=stream((seed>>>0)^0x3a11f00d),kinds=Object.keys(MALL.shops);
 const units=[];
 for(const side of ['n','s'])for(let i=0;i<6;i++){
  const x0=MALL.x.units[i];
  units.push({side,i,x0,x1:x0+MALL.x.unitW,kind:kinds[Math.floor(r()*kinds.length)],shut:r()<MALL.shutDown});
 }
 /* Never every front of one side down: a side all shutters would be a wall, not shops. */
 for(const side of ['n','s']){const u=units.filter(q=>q.side===side);if(u.every(q=>q.shut))u[Math.floor(r()*6)].shut=false;}
 return{seed:seed>>>0,units,electronicsShut:r()<.2,draw:(r()*4294967296)>>>0};
};

/* ---- building it into a battle ------------------------------------------------------------------------------------- */

/* Build plan `pl` with the mall's north-west corner at (X, Y). Returns the building, with its plan. */
P.buildMall=function(pl     ,X     ,Y     ){
 const sim=this,r=stream(pl.draw),M=MALL,Wl=M.wall,W=M.W,D=M.D,xs=M.x,ys=M.y;
 const b     ={id:this.buildings.length,x:X+W/2,y:Y+D/2,w:W,d:D,kind:'mall',label:'the mall',ceiling:4.5,material:'concrete',mall:true};
 this.buildings.push(b);
 const made=[];
 /* A wall from (xa,ya) to (xb,yb), local metres, with gaps: [at, width, window {sill, head} | null, door?]. */
 const wall=(xa     ,ya     ,xb     ,yb     ,spec     ,gaps     )=>{
  const horizontal=Math.abs(xb-xa)>=Math.abs(yb-ya);
  const from=horizontal?Math.min(xa,xb):Math.min(ya,yb),to=horizontal?Math.max(xa,xb):Math.max(ya,yb);
  const gs=(gaps||[]).slice().sort((a     ,c     )=>a[0]-c[0]);let c=from;
  const piece=(a     ,e     ,z     ,h     ,sp      )=>{if(e-a<.1||h<=.02)return;sp=sp||spec;
   const o=horizontal?sim.object(X+(a+e)/2,Y+ya,e-a,sp.t,h,sp.material,sp.hp,z):sim.object(X+xa,Y+(a+e)/2,sp.t,e-a,h,sp.material,sp.hp,z);
   o.building=b.id;made.push(o);return o;};
  for(const g of gs){
   const a=g[0]-g[1]/2,e=g[0]+g[1]/2;
   piece(c,a,0,spec.h);
   if(g[2]){piece(a,e,0,g[2].sill,g[2].riser||spec);piece(a,e,g[2].head,spec.h-g[2].head,g[2].over||spec);}
   else if(g[3])piece(a,e,Math.min(spec.h,g[3]===true?2.1:g[3]),spec.h-(g[3]===true?2.1:g[3]));
   c=Math.max(c,e);
  }
  piece(c,to,0,spec.h);
 };
 /* Rooms and their joins. */
 const rooms       =[],doors       =[],windows=[];
 const room=(use     ,label     ,x0     ,y0     ,x1     ,y1     ,kind      )=>{const q={id:rooms.length,x0:X+x0,y0:Y+y0,x1:X+x1,y1:Y+y1,kind:kind||'room',use,label,roof:true,
  cx:X+(x0+x1)/2,cy:Y+(y0+y1)/2,area:Math.max(1,(x1-x0-1)*(y1-y0-1))};rooms.push(q);return q;};
 const door=(axis     ,x     ,y     ,w     ,a     ,c     ,exterior     ,label     )=>{const d={axis,x:X+x,y:Y+y,w,rooms:[a?a.id:-1,c?c.id:-1],exterior:!!exterior,label};doors.push(d);return d;};
 const pane=(axis     ,x     ,y     ,w     ,q     )=>{windows.push({axis,x:X+x,y:Y+y,w,room:q.id,sill:M.front.sill,head:M.front.head,c:axis==='h'?Y+y:X+x,at:axis==='h'?X+x:Y+y});};

 const hyper=room('hypermarket','the hypermarket',0,0,xs.hyper,ys.hyperStock);
 const hyperStock=room('stockroom','the hypermarket stockroom',0,ys.hyperStock,xs.hyper,D);
 const corrNW=room('service','the north service corridor',xs.hyper,0,xs.pass[0],ys.corrN,'corridor');
 const corrNE=room('service','the north service corridor',xs.pass[1],0,xs.east,ys.corrN,'corridor');
 const corrSW=room('service','the south service corridor',xs.hyper,ys.corrS,xs.pass[0],D,'corridor');
 const corrSE=room('service','the south service corridor',xs.pass[1],ys.corrS,xs.east,D,'corridor');
 const wc=room('toilets','the toilets',xs.wc[0],ys.corrN,xs.wc[1],ys.atrium[0]);
 const passN=room('entrance','the north passage',xs.pass[0],0,xs.pass[1],ys.atrium[0],'corridor');
 const cctv=room('cctv','the camera room',xs.sec[0],ys.corrN,xs.sec[1],ys.stockN);
 const office=room('security','the security office',xs.sec[0],ys.stockN,xs.sec[1],ys.atrium[0]);
 const atrium=room('atrium','the atrium',xs.wc[0],ys.atrium[0],xs.sec[1],ys.atrium[1]);
 const concW=room('concourse','the concourse',xs.hyper,ys.frontN,xs.wc[0],ys.frontS,'corridor');
 const concE=room('concourse','the concourse',xs.sec[1],ys.frontN,W,ys.frontS,'corridor');
 const offices=room('offices','the centre offices',xs.wc[0],ys.atrium[1],xs.wc[1],ys.corrS);
 const passS=room('entrance','the south passage',xs.pass[0],ys.atrium[1],xs.pass[1],D,'corridor');
 const plant=room('plant','the plant room',xs.sec[0],ys.atrium[1],xs.sec[1],ys.corrS);
 const elec=room('electronics','the electronics store',xs.east,0,W,ys.frontN);
 const lobby=room('cinema','the cinema lobby',xs.east,ys.frontS,W,ys.cinema);
 const screens=[[160,173],[173,187],[187,200]].map(([a,e],i)=>room('screen','screen '+(i+1),a,ys.cinema,e,D));
 /* The shops: sales floor and stockroom. */
 for(const u of pl.units){
  const K=MALL.shops[u.kind]||MALL.shops.clothes,north=u.side==='n';
  u.sales=north?room('shop',K.label,u.x0,ys.stockN,u.x1,ys.frontN):room('shop',K.label,u.x0,ys.frontS,u.x1,ys.stockS);
  u.stock=north?room('shopstock',K.label+' stockroom',u.x0,ys.corrN,u.x1,ys.stockN):room('shopstock',K.label+' stockroom',u.x0,ys.stockS,u.x1,ys.corrS);
 }
 const un=pl.units.filter((u     )=>u.side==='n'),us=pl.units.filter((u     )=>u.side==='s');

 /* ---- the outer walls ---- */
 const north=[],south=[],west=[],east=[];
 b.front=door('h',108,0,8,passN,null,true,'the north doors');north.push([108,8,null,true]);
 b.staffNW=door('h',62,0,1.5,corrNW,null,true,'a staff door');north.push([62,1.5,null,true]);
 b.staffNE=door('h',154,0,1.5,corrNE,null,true,'a staff door');north.push([154,1.5,null,true]);
 door('h',190,0,1.5,elec,null,true,'the electronics store\'s fire door');north.push([190,1.5,null,true]);
 b.back=door('h',108,D,8,passS,null,true,'the south doors');south.push([108,8,null,true]);
 b.dock=[door('h',10,D,4,hyperStock,null,true,'a loading door'),door('h',26,D,4,hyperStock,null,true,'a loading door')];south.push([10,4,null,3.6],[26,4,null,3.6]);
 b.staffSW=door('h',62,D,1.5,corrSW,null,true,'a staff door');south.push([62,1.5,null,true]);
 b.staffSE=door('h',154,D,1.5,corrSE,null,true,'a staff door');south.push([154,1.5,null,true]);
 for(const [i,x] of [166,180,193].entries()){door('h',x,D,1.5,screens[i],null,true,'a cinema fire exit');south.push([x,1.5,null,true]);}
 b.west=door('v',0,60,4,hyper,null,true,'the hypermarket doors');west.push([60,4,null,true]);
 b.east=door('v',W,60,6,concE,null,true,'the east doors');east.push([60,6,null,true]);
 wall(0,0,W,0,Wl.outer,north);wall(0,D,W,D,Wl.outer,south);wall(0,0,0,D,Wl.outer,west);wall(W,0,W,D,Wl.outer,east);

 /* ---- the hypermarket's walls ---- */
 door('v',xs.hyper,2,1.5,hyper,corrNW,false,'a staff door');
 door('v',xs.hyper,60,16,hyper,concW,false,'the hypermarket');
 door('v',xs.hyper,118,1.5,hyperStock,corrSW,false,'a staff door');
 wall(xs.hyper,0,xs.hyper,D,Wl.block,[[2,1.5,null,true],[60,16,null,4.2],[118,1.5,null,true]]);
 door('h',12,ys.hyperStock,3,hyper,hyperStock,false,'the stockroom');door('h',44,ys.hyperStock,3,hyper,hyperStock,false,'the stockroom');
 wall(0,ys.hyperStock,xs.hyper,ys.hyperStock,Wl.block,[[12,3,null,true],[44,3,null,true]]);

 /* ---- the service corridors' inner walls, with a door to each stockroom ---- */
 const corrDoors=(list     ,y     ,corr     )=>{const gaps=[];for(const u of list){const x=u.x0+2;door('h',x,y,1.2,u.stock,corr(u),false,'a stockroom door');gaps.push([x,1.2,null,true]);}return gaps;};
 const corrN=(u     )=>u.x0<xs.pass[0]?corrNW:corrNE,corrS=(u     )=>u.x0<xs.pass[0]?corrSW:corrSE;
 {const g=corrDoors(un.filter((u     )=>u.x0<xs.pass[0]),ys.corrN,corrN);door('h',97,ys.corrN,1.2,wc,corrNW,false,'the toilets');g.push([97,1.2,null,true]);
  wall(xs.hyper,ys.corrN,xs.wc[1],ys.corrN,Wl.block,g);}
 {const g=corrDoors(un.filter((u     )=>u.x0>xs.pass[1]),ys.corrN,corrN);door('h',119,ys.corrN,1,cctv,corrNE,false,'the camera room\'s back door');g.push([119,1,null,true]);
  wall(xs.sec[0],ys.corrN,xs.east,ys.corrN,Wl.block,g);}
 {const g=corrDoors(us.filter((u     )=>u.x0<xs.pass[0]),ys.corrS,corrS);door('h',97,ys.corrS,1.2,offices,corrSW,false,'the offices\' back door');g.push([97,1.2,null,true]);
  wall(xs.hyper,ys.corrS,xs.wc[1],ys.corrS,Wl.block,g);}
 {const g=corrDoors(us.filter((u     )=>u.x0>xs.pass[1]),ys.corrS,corrS);door('h',119,ys.corrS,1,plant,corrSE,false,'the plant room');g.push([119,1,null,true]);
  wall(xs.sec[0],ys.corrS,xs.east,ys.corrS,Wl.block,g);}

 /* ---- the passages ---- */
 door('v',xs.pass[0],2,1.5,corrNW,passN,false,'a staff door');door('v',xs.pass[0],20,1.2,wc,passN,false,'the toilets');
 wall(xs.pass[0],0,xs.pass[0],ys.atrium[0],Wl.block,[[2,1.5,null,true],[20,1.2,null,true]]);
 b.secDoor=door('v',xs.pass[1],28,1,office,passN,false,'the security office');door('v',xs.pass[1],2,1.5,passN,corrNE,false,'a staff door');
 wall(xs.pass[1],0,xs.pass[1],ys.atrium[0],Wl.block,[[2,1.5,null,true],[28,1,null,true]]);
 b.cctvDoor=door('h',119,ys.stockN,1,cctv,office,false,'the camera room');
 wall(xs.sec[0],ys.stockN,xs.sec[1],ys.stockN,Wl.block,[[119,1,null,true]]);
 /* The office looks out on the atrium through a window over its desk. */
 windows.push({axis:'h',x:X+119,y:Y+ys.atrium[0],w:2,room:office.id,sill:1,head:2.1,c:Y+ys.atrium[0],at:X+119});
 wall(xs.sec[0],ys.atrium[0],xs.sec[1],ys.atrium[0],Wl.block,[[119,2,{sill:1,head:2.1}]]);
 wall(xs.wc[0],ys.atrium[0],xs.wc[1],ys.atrium[0],Wl.block,[]);
 door('v',xs.pass[0],118,1.5,corrSW,passS,false,'a staff door');door('v',xs.pass[0],100,1.2,offices,passS,false,'the centre offices');
 wall(xs.pass[0],ys.atrium[1],xs.pass[0],D,Wl.block,[[100,1.2,null,true],[118,1.5,null,true]]);
 door('v',xs.pass[1],118,1.5,passS,corrSE,false,'a staff door');door('v',xs.pass[1],94,1,plant,passS,false,'the plant room');
 wall(xs.pass[1],ys.atrium[1],xs.pass[1],D,Wl.block,[[94,1,null,true],[118,1.5,null,true]]);
 wall(xs.wc[0],ys.atrium[1],xs.wc[1],ys.atrium[1],Wl.block,[]);wall(xs.sec[0],ys.atrium[1],xs.sec[1],ys.atrium[1],Wl.block,[]);
 /* the open joins of the atrium */
 door('h',108,ys.atrium[0],12,passN,atrium,false,'the north passage');
 door('h',108,ys.atrium[1],12,atrium,passS,false,'the south passage');
 door('v',xs.wc[0],60,20,concW,atrium,false,'the concourse');
 door('v',xs.sec[1],60,20,atrium,concE,false,'the concourse');

 /* ---- the partitions between units: blockwork from corridor to front ---- */
 for(const x of [68,80,136,148])wall(x,ys.corrN,x,ys.frontN,Wl.block,[]);
 for(const x of [68,80,136,148])wall(x,ys.frontS,x,ys.corrS,Wl.block,[]);
 wall(xs.wc[0],ys.corrN,xs.wc[0],ys.frontN,Wl.block,[]);wall(xs.sec[1],ys.corrN,xs.sec[1],ys.frontN,Wl.block,[]);
 wall(xs.wc[0],ys.frontS,xs.wc[0],ys.corrS,Wl.block,[]);wall(xs.sec[1],ys.frontS,xs.sec[1],ys.corrS,Wl.block,[]);
 door('v',xs.east,2,1.5,corrNE,elec,false,'the electronics store\'s back door');
 wall(xs.east,0,xs.east,ys.frontN,Wl.block,[[2,1.5,null,true]]);
 door('v',xs.east,118,1.5,corrSE,screens[0],false,'the cinema\'s back door');
 wall(xs.east,ys.frontS,xs.east,D,Wl.block,[[118,1.5,null,true]]);
 /* the stockroom walls, stud, with a door from the stockroom to the sales floor */
 for(const u of pl.units){
  const y=u.side==='n'?ys.stockN:ys.stockS,x=u.x0+9;
  door('h',x,y,1,u.sales,u.stock,false,'a stockroom door');wall(u.x0,y,u.x1,y,Wl.stud,[[x,1,null,true]]);
 }
 /* the fronts: a riser and an empty frame either side of the doorway, or the shutter down */
 const front={sill:M.front.sill,head:M.front.head,riser:Wl.riser,over:Wl.fascia};
 for(const u of pl.units){
  const y=u.side==='n'?ys.frontN:ys.frontS,mid=u.x0+6,dw=M.front.door;
  if(u.shut){
   /* a roller shutter the width of the front, and the fascia over it; no way in from the concourse */
   wall(u.x0,y,u.x1,y,{...Wl.shutter,h:M.front.head},[]);
   wall(u.x0,y,u.x1,y,{...Wl.fascia,h:Wl.block.h},[[ (u.x0+u.x1)/2,u.x1-u.x0,null,M.front.head]]);
   continue;
  }
  const l=(u.x0+.4+mid-dw/2)/2,lw=mid-dw/2-u.x0-.4,rx=(mid+dw/2+u.x1-.4)/2,rw=u.x1-.4-mid-dw/2;
  door('h',mid,y,dw,u.sales,u.x1<=xs.wc[0]?concW:concE,false,'a shop front');
  pane('h',l,y,lw,u.sales);pane('h',rx,y,rw,u.sales);
  wall(u.x0,y,u.x1,y,{...Wl.block,h:Wl.block.h},[[l,lw,front],[mid,dw,null,M.front.head],[rx,rw,front]]);
 }
 /* the electronics store's front, and the cinema's */
 if(pl.electronicsShut){wall(xs.east,ys.frontN,W,ys.frontN,{...Wl.shutter,h:M.front.head},[]);wall(xs.east,ys.frontN,W,ys.frontN,{...Wl.fascia,h:Wl.block.h},[[180,40,null,M.front.head]]);}
 else{door('h',180,ys.frontN,8,elec,concE,false,'the electronics store');pane('h',168,ys.frontN,15,elec);pane('h',192,ys.frontN,15,elec);
  wall(xs.east,ys.frontN,W,ys.frontN,Wl.block,[[168,15,front],[180,8,null,M.front.head],[192.2,15,front]]);}
 door('h',180,ys.frontS,6,lobby,concE,false,'the cinema');
 wall(xs.east,ys.frontS,W,ys.frontS,Wl.block,[[180,6,null,3]]);
 for(const [i,x] of [166,180,193].entries())door('h',x,ys.cinema,1.5,lobby,screens[i],false,'screen '+(i+1));
 wall(xs.east,ys.cinema,W,ys.cinema,Wl.block,[[166,1.5,null,true],[180,1.5,null,true],[193,1.5,null,true]]);
 wall(173,ys.cinema,173,D,Wl.block,[]);wall(187,ys.cinema,187,D,Wl.block,[]);

 b.rooms=rooms;b.doors=doors;b.windows=windows;b.plan=pl;
 b.roomOf={hyper,hyperStock,wc,passN,cctv,office,atrium,concW,concE,offices,passS,plant,elec,lobby,screens,corrNW,corrNE,corrSW,corrSE};
 b.look=mallLook(X,Y);
 this.furnishMall(b,r);
 return b;
};
/* (Pristan 7.10) What the mall looks like, for the drawing alone (b.look: box-geom.js BG.lookOf, BG.building; the battle
   never reads it). The box of a retail park: precast panels on a dark plinth, no windows to speak of, and round the top a
   fascia band in the anchors' colours with their names over their own ends (the food hall over the hypermarket and the
   goods over the electronics store on the car park's side, the cinema on the yard's), a flat gravel roof with a row of
   vents down it, and over the atrium the glass roof the plan has always said was there, as a lantern of glass on a low
   upstand. The names are what such shops are called, not anybody's brand; colours EST. The glass went in the first week.
   The letters are the dear part (a quad to each run of a glyph's row: the three names are 1,344 vertices), and a
   building's own parts are held to 3,000 (DESIGN 3.12; the frames of its fourteen outside doors take 1,092): an office
   roof's twenty-odd air handlers would not fit beside them, so the roof has a works' vents (its seed is one whose roof
   has six and no chimney). */
function mallLook(X     ,Y     ){
 /* (the look's second pass) the walls are sandwich panels three metres wide in a pale grey, a band of the centre's blue
    round all four sides at the top with a red line under it, and the roof a retail box's (box-geom.js 'retail': air
    handlers, strip rooflights, smoke vents); the names, the entrances, the docks are hung on the walls as dressing
    (S.mallDress), each on the wall piece it is fixed to, so it falls with that piece and is drawn by that piece's
    square rather than all of it by the corner's */
 const ys=MALL.y,xs=MALL.x;
 return{finish:'panel',colour:['#d2d0c8','#cecbc2','#d6d3ca'],bay:3,phase:0,windows:'none',storeys:1,storeyH:9,ground:'plinth',glass:'blown',wear:.35,lit:0,seed:15,
  accent:'#2d4f86',bands:[{z0:7.75,z1:8.8,c:'#2d4f86',d:.1},{z0:7.42,z1:7.58,c:'#b8372b',d:.06}],
  roof:{kind:'flat',material:'gravel',parapet:.8,clutter:'retail',
   skylights:[{x0:X+xs.wc[0]+2,y0:Y+ys.atrium[0]+2,x1:X+xs.sec[1]-2,y1:Y+ys.atrium[1]-2}]}};
}
/* (Pristan 7.10, the look's second pass) The mall's drawing-only dressing, for sim.dressing (dress-fx.js draws it; the
   battle never reads it). What a retail park's centre shows the road and its car park (EST): at each public door a
   portal, the glass over the door (above three metres, where the battle has the wall's head: painted glass never stands
   beside an opening a man could take for real), a canopy with ВХОД on it, the centre's name over the roof line; each
   tenant's lightbox over its own part of the wall, named by what the plan says it sells (so the signs change with the
   seed as the shops do); the cinema's posters; at the loading doors their bands, bumpers, numbers and a canopy, and the
   lines on the yard that bring a lorry back to them; in the car park a planted island down its middle with its lamps
   and two trolley shelters, and a pylon by the way in from the road with the anchors' names. Every board is the
   standard's: below 2.4 m a few centimetres proud, above it what a sign is. */
const NAME='ТЦ ВИР';
const SIGN     ={clothes:['ОДЕЖДА','#6a3f6e'],shoes:['ОБУВЬ','#8a5a2e'],phones:['СВЯЗЬ','#2f6a8a'],pharmacy:['АПТЕКА','#2f7a4a'],cafe:['КАФЕ','#9a4a2a'],
 toys:['ИГРУШКИ','#c08a2a'],books:['КНИГИ','#3a4a7a']};
S.mallDress=function(sim     ,b     ){
 const out=[],X=b.x-b.w/2,Y=b.y-b.d/2,W=b.w,D=b.d,pl=b.plan,TAU=Math.PI*2,Q=Math.PI/2;
 const outer=sim.objects.filter((o     )=>o.building===b.id&&!o.furniture&&o.h>.5&&(Math.abs(o.y-Y)<.3||Math.abs(o.y-(Y+D))<.3||Math.abs(o.x-X)<.3||Math.abs(o.x-(X+W))<.3));
 /* the wall piece at (x, y) on a face and height z: what the thing is fixed to */
 const piece=(x     ,y     ,z     )=>{const o=outer.find((o     )=>Math.abs(o.x-x)<=o.w/2+.3&&Math.abs(o.y-y)<=o.d/2+.3&&(o.z||0)<=z+.05&&(o.z||0)+o.h>=z-.05);return o?o.id:null;};
 const face     ={n:{a:-Q,at:(u     )=>[X+u,Y-.2],c:(u     )=>[X+u,Y]},s:{a:Q,at:(u     )=>[X+u,Y+D+.2],c:(u     )=>[X+u,Y+D]},w:{a:Math.PI,at:(v     )=>[X-.2,Y+v],c:(v     )=>[X,Y+v]},e:{a:0,at:(v     )=>[X+W+.2,Y+v],c:(v     )=>[X+W,Y+v]}};
 const hang=(side     ,u     ,z     ,rec     )=>{const F=face[side],[x,y]=F.at(u),[cx,cy]=F.c(u),o=piece(cx,cy,Math.min(8.9,rec.k==='dock'?(rec.h||3.6)+.5:z+.1));
  const r=Object.assign({x,y,z,a:F.a},rec);if(o!=null)r.o=o;out.push(r);return r;};
 /* the portals: north (the car park's), south (the town's), the hypermarket's west door, the east door */
 const portal=(side     ,u     ,dw     ,big     )=>{
  hang(side,u,3.4,{k:'sign',glass:true,w:dw+(big?12:6),h:big?3.9:2.6,d:.04,c:'#2b3439'});
  hang(side,u,3.05,{k:'canopy',w:dw+(big?7:4),d:big?3.2:2.4,f:.42,c:'#d5d2c9',fc:'#2d4f86',tc:'#f3f0e7',text:'ВХОД'});
  if(big)hang(side,u,9.1,{k:'sign',w:15,h:1.9,d:.35,c:'#2d4f86',fg:'#f4f1e8',text:NAME});
 };
 portal('n',108,8,true);portal('s',108,8,true);portal('e',60,6,false);portal('w',60,4,false);
 hang('w',60,6.15,{k:'sign',w:14,h:1.15,d:.25,c:'#b0342a',fg:'#f4f0e6',text:'ПРОДУКТЫ'});
 hang('e',60,6.15,{k:'sign',w:12,h:1.15,d:.25,c:'#2d4f86',fg:'#f4f1e8',text:NAME});
 /* the anchors' boxes on the car park's side, and the cinema's on the town's */
 hang('n',28,4.5,{k:'sign',w:30,h:2.4,d:.25,c:'#b0342a',fg:'#f4f0e6',text:'ПРОДУКТЫ'});
 hang('n',180,4.5,{k:'sign',w:24,h:2.2,d:.25,c:'#24324c',fg:'#f0cf4a',text:'ТЕХНИКА'});
 hang('s',182,4.5,{k:'sign',w:20,h:2.4,d:.25,c:'#2a2c30',fg:'#f2c94a',text:'КИНО'});
 for(const [i,u] of [168,174,190].entries())hang('s',u,1.15,{k:'poster',w:1.2,h:1.75,c:['#2a3a5a','#5a2a2a','#2a4a3a'][i]});
 /* each shop's lightbox over its own stretch of wall, on its own side */
 for(const u of pl.units){const K=SIGN[u.kind]||SIGN.clothes;hang(u.side,u.x0+6,5.4,{k:'sign',w:8.5,h:1.1,d:.2,c:K[1],fg:'#f3efe4',text:K[0]});}
 /* the loading doors: their furniture, a canopy over both, the yard's lines that bring a lorry back to each */
 for(const [i,u] of [10,26].entries()){hang('s',u,0,{k:'dock',w:4,h:3.6,text:String(i+1)});
  for(const dx of [-2.2,2.2])out.push({k:'marking',x:X+u+dx,y:Y+D+.6,x2:X+u+dx,y2:Y+D+15,wd:.15,c:'#cfa82e'});}
 hang('s',18,4.7,{k:'canopy',w:28,d:3.6,f:.3,c:'#9aa0a2',fc:'#8a9092'});
 /* the car park: the island between its middle rows, kerbed and grassed, its lamps, two trolley shelters */
 const C={x0:X,x1:X+W,y0:Y-68,y1:Y-8},iy=C.y0+30.5;
 for(const [x0,x1] of [[C.x0+6,C.x0+93],[C.x0+107,C.x1-6]])out.push({k:'planter',x:(x0+x1)/2,y:iy,a:0,w:x1-x0,d:3.6,h:.12,soil:'#6c6d4c',edge:'#a8a59c'});
 for(const [i,x] of [24,48,72,128,152,176].entries())out.push({k:'lamp',v:0,x:C.x0+x,y:iy,a:i%2?Q:-Q,h:10});
 for(const x of [36,164])out.push({k:'busstop',x:C.x0+x,y:iy+.7,a:Q,w:4.2,d:1.4,h:2.5,c:'#2f5a7a'});
 /* the pylon by the way in from the road: the centre's name, and its anchors' under it */
 out.push({k:'billboard',x:X+115,y:Y-74,a:-Q,w:3.4,h:7,z:2.6,c:'#3a3f44',rows:[[NAME,'#2d4f86','#f4f1e8',2],['ПРОДУКТЫ','#b0342a','#f4f0e6',1],['ТЕХНИКА','#24324c','#f0cf4a',1],['КИНО','#2a2c30','#f2c94a',1],['АПТЕКА','#2f7a4a','#f3efe4',1]]});
 return out;
};

/* ---- what stands in it ------------------------------------------------------------------------------------------------ */

P.furnishMall=function(b     ,r     ){
 const sim=this,X=b.x-b.w/2,Y=b.y-b.d/2,R=b.roomOf;
 const put=(x     ,y     ,w     ,d     ,h     ,material     ,hp     ,what     ,q      )=>{const o=sim.object(X+x,Y+y,w,d,h,material,hp);o.building=b.id;o.furniture=what;if(q)o.room=q.id;return o;};
 /* The hypermarket: gondolas in runs north to south, two blocks either side of the cross aisle, the checkouts across its
    front with a lane between each, and racking in the stockroom. */
 for(let k=0;k<11;k++){const x=6+k*3.5;put(x,26,1.3,36,2.1,'wood',140,'gondola',R.hyper);put(x,70,1.3,36,2.1,'wood',140,'gondola',R.hyper);}
 for(let y=10;y<=45;y+=5)put(48,y,2.2,.9,1,'wood',80,'checkout',R.hyper);
 for(let y=73;y<=90;y+=5)put(48,y,2.2,.9,1,'wood',80,'checkout',R.hyper);
 for(let k=0;k<4;k++)put(8+k*13,108,9,1.1,2.6,'steel',200,'racking',R.hyperStock);
 /* The concourse: pillars down both sides, planters and a kiosk or two down the middle. */
 for(const x of [68,80,136,148,172,186])for(const y of [51.4,68.6])put(x,y,.8,.8,6,'concrete',1200,'pillar');
 for(const x of [74,142,178])put(x,60,3,1.2,.7,'concrete',500,'planter');
 for(const x of [86,166])if(r()<.8)put(x,60,3,2,2.2,'wood',70,'kiosk');
 /* The atrium: the food court's four counters at its corners, tables round the fountain's basin. */
 for(const [x,y] of [[97,40],[119,40],[97,80],[119,80]])put(x,y,6,2,1.1,'brick',260,'food counter',R.atrium);
 put(108,60,7,7,.6,'concrete',900,'fountain',R.atrium);
 for(let x=97;x<=119;x+=5.5)for(let y=46;y<=74;y+=5){
  if(Math.abs(x-108)<6&&Math.abs(y-60)<6)continue;
  if(r()<.82)put(x+(r()-.5)*.6,y+(r()-.5)*.6,1,1,.75,'wood',30,'table',R.atrium);
 }
 /* The shops, each by what it sells: along its side walls and across its back, clear of the door. */
 for(const u of b.plan.units){
  const K=S.mallModel.shops[u.kind]||S.mallModel.shops.clothes,north=u.side==='n',q=u.sales;
  const y0=north?S.mallModel.y.stockN:S.mallModel.y.frontS,y1=north?S.mallModel.y.frontN:S.mallModel.y.stockS;
  const back=north?y0+1.4:y1-1.4,mid=(y0+y1)/2;
  /* the back spot keeps west of the stockroom door (at x0 + 9) */
  const spots=[[u.x0+1.4,mid,true],[u.x1-1.4,mid,true],[u.x0+4.2,back,false],[u.x0+6,mid+(north?-3:3),false]];
  K.kit.forEach(([name,w,d,h,mat]     ,i     )=>{const s=spots[i%spots.length],along=s[2],ww=s===spots[2]?Math.min(w,5):w;
   put(s[0],s[1],along?d:ww,along?ww:d,h,mat,name==='counter'?90:50,name,q);});
  /* stock on racking in the stockroom */
  put(u.x0+3,(u.stock.y0+u.stock.y1)/2-Y,1,8,2.4,'steel',150,'racking',u.stock);
 }
 /* The electronics store: shelving in runs east to west, the counter by the door. */
 for(const y of [12,20,28,36])put(181,y,28,.9,1.8,'wood',90,'shelving',R.elec);
 put(170,45,4,.8,1.05,'wood',90,'counter',R.elec);
 /* The cinema: the lobby's counter, rows of seats in each screen. */
 put(180,77,8,1,1.1,'wood',90,'counter',R.lobby);
 for(const s of R.screens)for(let y=90.4;y<=114;y+=3.2)put((s.x0+s.x1)/2-X,y,(s.x1-s.x0)-2.4,.7,.9,'wood',60,'seats',s);
 /* The security office: the camera wall in the back room, desks in the office. */
 put(114.6,10,.4,7,2.2,'steel',160,'camera wall',R.cctv);
 put(117,22,2,1,.76,'wood',60,'desk',R.office);put(121,30,2,1,.76,'wood',60,'desk',R.office);
 put(122.6,12,.6,3,1.9,'steel',260,'cabinet',R.cctv);
};
})();
