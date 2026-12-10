/* GENERATED from src/dress-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Pristan 7.10 — dressing: the drawing-only things of a map's streets, walls and roofs, and the country beyond its
   edges, as two of the static world's layers (Headroom 7.9's CinderGL.statics: 'dress' and 'horizon').

   THE STREETS. A town is more than its walls: a street has kerbs and a gutter with gratings in it, manholes, a line
   down the middle where it is wide; a quay has its cranes' rails set in the stone and a wagon track on ballast; a wall
   has its street-name plate, a poster or two, a gas pipe painted yellow, an air conditioner on a bracket; a yard has
   washing on a line. None of it stops a man, a round or an eye, so none of it is the battle's: it is a list the map's
   builder pushes (sim.dressing: drawing only, never read by the battle, never sent to the sight workers), and the
   kerbs, gratings, manholes and lines are made here from the map's own roads (sim.roads, by the fields a road may
   carry for the drawing: surface, kerb, pave, marks; the battle reads none of them).

   Once a map (keyed on the battle and the lengths of its lists) the list and what the roads make are sorted into the
   static world's 64 m squares, a long run cut where it crosses from one square into the next (a thing given only by
   its points, a pipe's pts or a wire's or a stair's two ends, is cut so too, a piece to each square it crosses); when
   a square is built, only what was sorted into it is drawn (w.mine says it is the square's), so a square built again
   after a door is opened walks its own few things and never the whole list. A thing hung on a wall goes into the
   square of the wall piece it hangs on (found once, by where it is), so that when the piece is knocked down and its
   square built again, the poster goes with it instead of hanging in the air. A thing hung on a building and above the
   cut carries the lift's bits (DESIGN 3.3: TALL, ABOVE), so it goes with the roof when the building is lifted; a thing
   standing free never does, nor does cloth: its flags byte is its camouflage pattern's number (gl-core.js), and the
   lift passes cloth by. A change to the list after the map is built calls CinderGL.statics.touch over the thing's
   ground.

   WHAT IS DRAWN, AND WHAT IS NOT. Anything drawn below 2.4 m stands at most 0.15 m out of the ground or out of the
   wall it is on (DESIGN 3.5.3): a man walks where the battle lets him walk, and must not be seen to walk through what
   is drawn. Above 2.4 m anything may be drawn. A thing that is thin (a post, a wire, a rail, a stem: 25 cm or less
   across, drawn as a static segment) may stand anywhere; soft things a man pushes through in life (washing on a
   line, reeds, a flower bed) are drawn as they are. A bench, a bin, a bollard, a barrel, a crate stand at a man's
   height, solid: they are colliders (the look's shapes by o.fixture, box-geom.js), and a record of one of those kinds
   here is counted and left out. A kennel is drawn although it stands to a man's knee: a yard reads empty without its
   dog's house, and the kit sets it in a metre of the yard kept for it, four metres or so from the gate (build-kit.js
   K.yard); where Life has a dog chained at it, the dog's own drawing has the kennel (dogs-fx.js). Litter, leaves,
   puddles, cracks and stains are not geometry at all: the terrain's shader paints them by the ground's kind
   (ground-kind.js).

   THE HORIZON. A map ends, and from a man's eyes the world went on: past the island the Vir's main channel and its
   water meadows, willows along the far shore, a village and its church; the backwater bending away north and south;
   to the east the town going on, a works' chimneys, a water tower (DESIGN 3.10). Drawn only from a man's eyes (where
   the ground beyond the map is drawn: gl-world.js buildSkirt, at sim.groundBeyond's heights), low in detail, from a
   list the map may give (sim.horizon.items) or, on Pristan's ground (its battles, and a skirmish on its layout: the
   map's record, sim.pristanPlace, says where), the one made here. Each side of the map's
   country is drawn by one square on that edge (the edges hold what lies beyond them); when the eye's view and the
   map's change places, those few squares are built again (the trees' and the bushes' part of every square is built
   again then anyway: gl-world.js sqLook).

   Off (S.lookModel, or its `dress` or `horizon` false), nothing is drawn: the world as 7.9 drew it.
   Drawing only: nothing here is read by the battle, and nothing in the battle is written. */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderGL||!CinderGL.statics||!window.CinderSim)return;
const GL=CinderGL,S=CinderSim.Simulation;
/* The look's switch (DESIGN 1): made here if the look's own files have not made it, named once among the edition's, and
   read where it is needed (whoever makes it, it is the one on the Simulation then). */
if(!S.lookModel)S.lookModel={on:true};
{const L=S.pristanSwitches||(S.pristanSwitches=[]);if(!L.includes('lookModel'))L.push('lookModel');}
const LM=()=>S.lookModel||{};
const dressOn=()=>LM().on!==false&&LM().dress!==false,horizonOn=()=>LM().on!==false&&LM().horizon!==false;
/* the cut view's height (gl-world.js CUT_H), the overhead line and the protrusion budget (DESIGN 3.5.3), what is thin */
const CUT=1.2,OVER=2.4,PROUD=.15,THIN=.25;
const TALL=1,ABOVE=32,SEG_ROUND=1,SEG_SHADED=4,DISC_SHADED=4;
const TAU=Math.PI*2;
const live=()=>typeof sim!=='undefined'&&sim&&sim.map?sim:null;
const tileSize=()=>{const T=GL.worldTiles;return Math.max(16,(T&&T.size|0)||64);};

/* Variety by place, never by dice: the same thing at the same place is drawn the same on every build. */
function hash3(a     ,b     ,c     ){
 let h=(Math.imul(a|0,0x27d4eb2d)^Math.imul(b|0,0x165667b1)^Math.imul(c|0,0x1b873593))>>>0;
 h=Math.imul(h^(h>>>15),0x85ebca6b)>>>0;h=Math.imul(h^(h>>>13),0xc2b2ae35)>>>0;
 return((h^(h>>>16))>>>0)/4294967296;
}
const hx=(x     ,y     ,salt     )=>hash3(Math.round(x*8),Math.round(y*8),salt|0);
const lcg=(seed     )=>{let k=(seed>>>0)||1;return()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296;};};

/* ==== the pen: one thing's frame =====================================================================================
   u runs the way the thing faces (`a`, radians; 0 is east, a quarter turn is south, as the map's y runs), v a quarter
   turn on from it, h up from the thing's base (its ground plus its z). Everything goes out through the layer's writers. */
const PEN     ={w:null,x:0,y:0,g:0,base:0,fx:1,fy:0,sx:0,sy:1,att:false,drape:false};
/* `att`: hung on a building (the lift's bits); `drape`: each point on the ground under it, for a low thing lying on a
   slope, which must stay within its hand's span of the ground at every corner */
function pen(w     ,x     ,y     ,z     ,a     ,att      ,drape      ){
 PEN.w=w;PEN.x=x;PEN.y=y;PEN.base=z||0;PEN.g=w.hAt(x,y)+(z||0);
 PEN.fx=Math.cos(a||0);PEN.fy=Math.sin(a||0);PEN.sx=-PEN.fy;PEN.sy=PEN.fx;PEN.att=!!att;PEN.drape=!!drape;return PEN;
}
/* the same frame at a height of its own (the horizon's things stand on the country beyond the map, where the battle's
   ground is not the country's) */
function penAt(w     ,x     ,y     ,z     ,a     ){pen(w,x,y,0,a);PEN.g=z;return PEN;}
const LP     =(u     ,v     ,h     ,tu      ,tv      )=>{const X=PEN.x+PEN.fx*u+PEN.sx*v,Y=PEN.y+PEN.fy*u+PEN.sy*v;return[X,Y,(PEN.drape?PEN.w .hAt(X,Y)+PEN.base:PEN.g)+h,tu||0,tv||0];};
const LN     =(nu     ,nv     ,nh     )=>[PEN.fx*nu+PEN.sx*nv,PEN.fy*nu+PEN.sy*nv,nh];
/* The lift's bits for a part of a thing hung on a building, by its lowest and highest point over the ground: TALL when
   it reaches over the cut, ABOVE as well when all of it is over the cut (DESIGN 3.3-3.4). */
function liftBits(h0     ,h1     ){if(!PEN.att)return 0;const b=PEN.base;return(b+h1>CUT?TALL:0)|(b+h0>=CUT?TALL|ABOVE:0);}
/* material words (DESIGN 3.3): 0 plain, 4 timber, 5 painted steel, 8 cloth (both sides lit), 11 corrugated sheet, 12 glass.
   Cloth is never given the lift's bits: material 8 reads its flags byte as a camouflage pattern's number (a helmet's
   cover), so a net hung across the cut was printed in the first army's pattern, and the lift passes cloth by anyway. */
const MAT={plain:[0,0,0,0],timber:[4,3,0,0],steel:[5,0,0,0],cloth:[8,0,0,0],sheet:[11,12,0,0],glass:[12,0,0,0],panes:[12,0,0,2],lit:[14,0,0,0]};
/* (Town lights 7.332) whether a board's lamp is lit now: a shop's lit sign is its board (power.ts, brands.ts), and material
   14 is a face lit from within, which gives its own colours (gl-core.ts) */
const lampLit=(r     )=>{if(r.lamp==null)return false;const s=live(),L=s&&s.power&&s.power.lights?s.power.lights[r.lamp]:null;return!!(L&&L.id===r.lamp&&L.lit);};
const mw=(m     ,lo     ,hi     )=>PEN.w .mat(m[0],m[1],m[2],m[0]===8?m[3]:m[3]|liftBits(lo,hi));
function q4(a     ,b     ,c     ,d     ,n     ,col     ,m      ){const w     =PEN.w;w.quad(LP(...a),LP(...b),LP(...c),LP(...d),LN(...n),col,mw(m||MAT.plain,Math.min(a[2],b[2],c[2],d[2]),Math.max(a[2],b[2],c[2],d[2])));}
function t3(a     ,b     ,c     ,n     ,col     ,m      ){const w     =PEN.w;w.tri(LP(...a),LP(...b),LP(...c),LN(...n),col,mw(m||MAT.plain,Math.min(a[2],b[2],c[2]),Math.max(a[2],b[2],c[2])));}
/* a box in the frame, u0..u1 by v0..v1 by h0..h1: its top and four sides, and its underside when it is off the ground */
function box(u0     ,u1     ,v0     ,v1     ,h0     ,h1     ,top     ,side     ,m     ,o      ){
 const du=u1-u0,dv=v1-v0,dh=h1-h0;
 if(!(o&&o.noTop))q4([u0,v0,h1,0,0],[u1,v0,h1,du,0],[u1,v1,h1,du,dv],[u0,v1,h1,0,dv],[0,0,1],top,o&&o.mt||m);
 q4([u0,v0,h0,0,0],[u1,v0,h0,du,0],[u1,v0,h1,du,dh],[u0,v0,h1,0,dh],[0,-1,0],side,m);
 q4([u1,v1,h0,0,0],[u0,v1,h0,du,0],[u0,v1,h1,du,dh],[u1,v1,h1,0,dh],[0,1,0],side,m);
 q4([u1,v0,h0,0,0],[u1,v1,h0,dv,0],[u1,v1,h1,dv,dh],[u1,v0,h1,0,dh],[1,0,0],side,m);
 q4([u0,v1,h0,0,0],[u0,v0,h0,dv,0],[u0,v0,h1,dv,dh],[u0,v1,h1,0,dh],[-1,0,0],side,m);
 if(o&&o.bottom)q4([u0,v0,h0],[u0,v1,h0],[u1,v1,h0],[u1,v0,h0],[0,0,-1],PEN.w .shade(side,.7),m);
}
function seg(u0     ,v0     ,h0     ,u1     ,v1     ,h1     ,width     ,colour     ,flags      ,minPx      ){
 const a=LP(u0,v0,h0),b=LP(u1,v1,h1);PEN.w .seg(a[0],a[1],a[2],b[0],b[1],b[2],width,minPx==null?1:minPx,colour,flags==null?SEG_SHADED:flags);
}
function dsc(u     ,v     ,h     ,r     ,colour     ,squash     ,flags      ){const p=LP(u,v,h);PEN.w .disc(p[0],p[1],p[2],r,1,colour,squash==null?1:squash,flags==null?DISC_SHADED:flags);}

/* A straight run on the ground in pieces short enough to lie on it: halved while the ground between its ends is more
   than 3 cm off the straight line between them, down to 2 m; on flat ground one piece the run's length. */
function drapeRun(w     ,ax     ,ay     ,bx     ,by     ,fn     ){
 const go=(x0     ,y0     ,g0     ,x1     ,y1     ,g1     ,d     )=>{
  const L=Math.hypot(x1-x0,y1-y0);
  if(L>2&&d<7){
   const mx=(x0+x1)/2,my=(y0+y1)/2,gm=w.hAt(mx,my);
   const q1=w.hAt(x0+(x1-x0)*.25,y0+(y1-y0)*.25),q3=w.hAt(x0+(x1-x0)*.75,y0+(y1-y0)*.75);
   if(Math.abs(gm-(g0+g1)/2)>.03||Math.abs(q1-(.75*g0+.25*g1))>.03||Math.abs(q3-(.25*g0+.75*g1))>.03){go(x0,y0,g0,mx,my,gm,d+1);go(mx,my,gm,x1,y1,g1,d+1);return;}
  }
  fn(x0,y0,x1,y1,g0,g1);
 };
 go(ax,ay,w.hAt(ax,ay),bx,by,w.hAt(bx,by),0);
}
/* a strip on the ground along a run, `off0`..`off1` across it (to its left as v runs), `dz` over the ground */
function strip(w     ,ax     ,ay     ,bx     ,by     ,off0     ,off1     ,dz     ,col     ,m     ){
 const L=Math.hypot(bx-ax,by-ay);if(!(L>0))return;
 const nx=-(by-ay)/L,ny=(bx-ax)/L;
 drapeRun(w,ax,ay,bx,by,(x0     ,y0     ,x1     ,y1     )=>{
  const p=(x     ,y     ,o     )=>{const X=x+nx*o,Y=y+ny*o;return[X,Y,w.hAt(X,Y)+dz];};
  w.quad(p(x0,y0,off0),p(x1,y1,off0),p(x1,y1,off1),p(x0,y0,off1),[0,0,1],col,m);
 });
}

/* ==== the things ===================================================================================================== */

/* What each kind is, for the budget (DESIGN 3.5.3; the header): 'ground' within 0.15 m of the ground, 'wall' within 0.15
   m of the wall it hangs on below 2.4 m, 'thin' segments of 25 cm or less, 'over' all above 2.4 m but its thin supports,
   'soft' what a man pushes through, 'solid' a collider's work, left out here, 'low' the one solid thing drawn, a
   kennel to a man's knee in its own metre of a yard (the header). Most kinds are more than one of these: each part is
   held to the budget by where it is. */
const KINDS={kerb:'ground',drain:'ground',manhole:'ground',marks:'ground',zebra:'ground',marking:'ground',rail:'ground',
 pallet:'ground',tyres:'ground',rubble:'ground',rope:'ground',net:'ground',stumps:'ground',planter:'ground',hydrant:'ground',
 stair:'ground',
 sign:'wall',poster:'wall',graffiti:'wall',ac:'wall',dish:'wall',lifebuoy:'wall',
 lamp:'thin',pole:'thin',wire:'thin',pipe:'thin',cross:'thin',aerial:'thin',ladder:'thin',frame:'thin',
 billboard:'over',busstop:'over',crane:'over',conveyor:'over',searchlight:'over',canopy:'over',rotunda:'over',
 dock:'wall',drive:'ground',
 laundry:'soft',flowers:'soft',reeds:'soft',
 bench:'solid',bin:'solid',bollard:'solid',barrel:'solid',crate:'solid',
 kennel:'low'};
/* hung on a wall or a roof unless the record says it stands on a post (post) or on the ground */
const HUNG=new Set(['sign','poster','graffiti','ac','dish','lifebuoy','aerial','canopy','dock']);
const hungOn=(r     )=>HUNG.has(r.k)&&!r.post&&!r.free||r.k==='lamp'&&r.v===2||(r.k==='net'||r.k==='pipe')&&r.wall;

const D     ={};
const C=(w     ,s     )=>w.col(s);
/* season: what grows in the beds, and whether leaves are on */
const seasonOf=()=>{const s=live(),k=s&&s.biome&&s.biome.key||'winter';return k==='summer'||k==='woodland'||k==='tropical'?'summer':k==='thaw'?'thaw':'winter';};

/* ---- made from the roads ---- */
D.kerb=(r     ,w     )=>{
 /* a precast kerb (GOST 6665's BR 100.30.15: 1 m long, 30 cm deep, 15 cm thick, as recalled) set 13 cm above the road
    (EST: kept under the budget's 15), its face to the road, its top and back over the pavement's edge */
 const c=w.shade(C(w,r.white?'#d7d4ca':'#a29f97'),r.tone||1),m=w.mat(0),H=.13,T=.15,ox=r.nx*T,oy=r.ny*T;
 drapeRun(w,r.ax,r.ay,r.bx,r.by,(x0     ,y0     ,x1     ,y1     ,g0     ,g1     )=>{
  const b0=w.hAt(x0+ox,y0+oy),b1=w.hAt(x1+ox,y1+oy),L=Math.hypot(x1-x0,y1-y0);
  w.quad([x0,y0,g0+H],[x1,y1,g1+H],[x1+ox,y1+oy,b1+H],[x0+ox,y0+oy,b0+H],[0,0,1],c,m);
  w.quad([x0,y0,g0-.08,0,0],[x1,y1,g1-.08,L,0],[x1,y1,g1+H,L,H],[x0,y0,g0+H,0,H],[-r.nx,-r.ny,0],c,m);
  w.quad([x0+ox,y0+oy,b0-.08,0,0],[x1+ox,y1+oy,b1-.08,L,0],[x1+ox,y1+oy,b1+H,L,H],[x0+ox,y0+oy,b0+H,0,H],[r.nx,r.ny,0],c,m);
 });
};
D.drain=(r     ,w     )=>{
 /* a gully grating in the gutter beside the kerb, 80 x 40 cm (EST), its slots across the flow */
 pen(w,r.x,r.y,0,r.a,false,true);
 const frame=C(w,'#4b4a46'),slot=C(w,'#1f1e1c');
 q4([-.4,-.2,.012],[.4,-.2,.012],[.4,.2,.012],[-.4,.2,.012],[0,0,1],frame);
 for(let i=-2;i<=2;i++){const u=i*.14;q4([u-.035,-.15,.018],[u+.035,-.15,.018],[u+.035,.15,.018],[u-.035,.15,.018],[0,0,1],slot);}
};
D.manhole=(r     ,w     )=>{
 /* a cast-iron lid, 0.7 m across (EST), flush with the road, each corner on the ground under it */
 const R=r.r||.35,c=w.shade(C(w,'#3f3e3b'),.85+.3*hx(r.x,r.y,3)),m=w.mat(0),z=(x     ,y     )=>w.hAt(x,y)+.015,cz=z(r.x,r.y);
 for(let i=0;i<8;i++){const a0=i/8*TAU,a1=(i+1)/8*TAU,x0=r.x+Math.cos(a0)*R,y0=r.y+Math.sin(a0)*R,x1=r.x+Math.cos(a1)*R,y1=r.y+Math.sin(a1)*R;
  w.tri([r.x,r.y,cz],[x0,y0,z(x0,y0)],[x1,y1,z(x1,y1)],[0,0,1],c,m);}
};
D.marks=(r     ,w     )=>{
 /* the centre line's dashes, 3 m painted and 9 m clear (EST, as GOST R 51256's line 1.5 in towns), 10 cm wide, worn */
 const L=Math.hypot(r.bx-r.ax,r.by-r.ay);if(!(L>0))return;
 const ux=(r.bx-r.ax)/L,uy=(r.by-r.ay)/L,P=r.dash+r.gap,c=w.shade(C(w,'#d4d2c6'),.92+.1*hx(r.ax,r.ay,5)),m=w.mat(0);
 for(let k=Math.floor(r.s0/P);k*P<r.s0+L;k++){
  const a=Math.max(k*P,r.s0)-r.s0,b=Math.min(k*P+r.dash,r.s0+L)-r.s0;if(b-a<.05)continue;
  strip(w,r.ax+ux*a,r.ay+uy*a,r.ax+ux*b,r.ay+uy*b,-(r.wd||.1)/2,(r.wd||.1)/2,.02,c,m);
 }
};
D.zebra=(r     ,w     )=>{
 /* a pedestrian crossing: stripes 0.5 m wide and 0.5 m apart along the road, `d` long across it (EST) */
 const L=r.w||7,d=r.d||3,ux=Math.cos(r.a||0),uy=Math.sin(r.a||0),c=C(w,'#d9d7cc'),m=w.mat(0);
 for(let s=-L/2+.25;s+.5<=L/2+1e-6;s+=1){const x0=r.x+ux*s,y0=r.y+uy*s,x1=r.x+ux*(s+.5),y1=r.y+uy*(s+.5);strip(w,x0,y0,x1,y1,-d/2,d/2,.02,c,m);}
};
D.marking=(r     ,w     )=>{strip(w,r.x,r.y,r.x2,r.y2,-(r.wd||.1)/2,(r.wd||.1)/2,.02,C(w,r.c||'#d4d2c6'),w.mat(0));};
D.rail=(r     ,w     )=>{
 /* a track: two rails a Russian gauge apart (1,520 mm between the heads), the heads 75 mm wide, bright where wheels run;
    on ballast, timber sleepers 2.75 m long every 0.625 m (1,600 a kilometre, a siding's, EST) with the rails' tops 14 cm
    over the ballast (inside the budget's 15; the rail itself is 18 cm, its foot down among the stones); flush, as a
    crane's rails are let into a quay, only the heads */
 const L=Math.hypot(r.x2-r.x,r.y2-r.y);if(!(L>0))return;
 const ux=(r.x2-r.x)/L,uy=(r.y2-r.y)/L,nx=-uy,ny=ux,G=(r.gauge||1.52)/2+.0375,flush=!!r.flush,H=flush?.006:.14;
 const head=C(w,r.rusty?'#6b5444':'#a3a29c'),web=C(w,'#5a4638'),steel=w.mat(5),m0=w.mat(0);
 for(const s of [-1,1]){
  const o=G*s,ax=r.x+nx*o,ay=r.y+ny*o,bx=r.x2+nx*o,by=r.y2+ny*o;
  drapeRun(w,ax,ay,bx,by,(x0     ,y0     ,x1     ,y1     ,g0     ,g1     )=>{
   const e=.0375,ex=nx*e,ey=ny*e,l=Math.hypot(x1-x0,y1-y0);
   w.quad([x0-ex,y0-ey,g0+H],[x1-ex,y1-ey,g1+H],[x1+ex,y1+ey,g1+H],[x0+ex,y0+ey,g0+H],[0,0,1],head,steel);
   if(flush)return;
   w.quad([x0-ex,y0-ey,g0-.02,0,0],[x1-ex,y1-ey,g1-.02,l,0],[x1-ex,y1-ey,g1+H,l,H],[x0-ex,y0-ey,g0+H,0,H],[-nx,-ny,0],web,steel);
   w.quad([x0+ex,y0+ey,g0-.02,0,0],[x1+ex,y1+ey,g1-.02,l,0],[x1+ex,y1+ey,g1+H,l,H],[x0+ex,y0+ey,g0+H,0,H],[nx,ny,0],web,steel);
  });
 }
 if(flush)return;
 const sp=.625,c=C(w,r.sleepers==='concrete'?'#8f8c85':'#3d322a'),s0=r.s0||0;
 for(let k=Math.ceil(s0/sp);k*sp<s0+L;k++){
  const s=k*sp-s0,cx=r.x+ux*s,cy=r.y+uy*s,hu=.125,hv=1.375,t=c;
  const p=(du     ,dv     )=>{const X=cx+ux*du+nx*dv,Y=cy+uy*du+ny*dv;return[X,Y,w.hAt(X,Y)+.04];};
  w.quad(p(-hu,-hv),p(hu,-hv),p(hu,hv),p(-hu,hv),[0,0,1],t,m0);
 }
};

/* ---- on the ground ---- */
D.pallet=(r     ,w     )=>{
 /* a pallet lying (EN 13698-1's: 1,200 x 800 x 144 mm): five top boards over three runners on blocks */
 pen(w,r.x,r.y,0,r.a,false,true);
 const wood=w.shade(C(w,'#9c8a6c'),.8+.3*hx(r.x,r.y,7)),dark=w.shade(wood,.55);
 for(let i=0;i<5;i++){const v=-.4+.05+i*.175;q4([-.6,v-.05,.144],[.6,v-.05,.144],[.6,v+.05,.144],[-.6,v+.05,.144],[0,0,1],wood,MAT.timber);}
 for(const v of [-.4,.4]){q4([-.6,v,0],[.6,v,0],[.6,v,.144],[-.6,v,.144],[0,v<0?-1:1,0],dark,MAT.timber);}
 for(const u of [-.6,.6]){q4([u,-.4,0],[u,.4,0],[u,.4,.144],[u,-.4,.144],[u<0?-1:1,0,0],dark,MAT.timber);}
};
D.tyres=(r     ,w     )=>{
 /* a car's tyre lying flat, 60 cm across and 15 cm deep */
 pen(w,r.x,r.y,0,r.a,false,true);
 const R=r.r||.3,ri=R*.58,c=C(w,r.c||'#232322'),n=8;
 for(let i=0;i<n;i++){const a0=i/n*TAU,a1=(i+1)/n*TAU,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1);
  q4([c0*ri,s0*ri,.15],[c0*R,s0*R,.15],[c1*R,s1*R,.15],[c1*ri,s1*ri,.15],[0,0,1],c);
  q4([c0*R,s0*R,0],[c1*R,s1*R,0],[c1*R,s1*R,.15],[c0*R,s0*R,.15],[Math.cos((a0+a1)/2),Math.sin((a0+a1)/2),0],c);}
};
D.rubble=(r     ,w     )=>{
 /* broken brick and concrete in a low spread, none of it a hand's span high */
 const n=Math.min(24,r.n||6),R=r.r||1,base=C(w,r.c||'#8c7f73');
 for(let i=0;i<n;i++){
  const a=hx(r.x,r.y,11+i)*TAU,d=Math.sqrt(hx(r.x,r.y,31+i))*R,x=r.x+Math.cos(a)*d,y=r.y+Math.sin(a)*d;
  pen(w,x,y,0,hx(x,y,2)*TAU,false,true);
  const s=.12+.28*hx(x,y,3),h=.05+.1*hx(x,y,4);
  box(-s/2,s/2,-s*.35,s*.35,-.03,h,w.shade(base,1.05),w.shade(base,.8+.3*hx(x,y,5)),MAT.plain);
 }
};
D.rope=(r     ,w     )=>{
 if(r.x2!=null){pen(w,r.x,r.y,r.z||0,0);const g=w.hAt(r.x2,r.y2)+(r.z2||0);w.seg(r.x,r.y,PEN.g,r.x2,r.y2,g,.03,1,C(w,'#7b6a4c'),SEG_SHADED);return;}
 /* a coil of mooring rope on the quay, eight centimetres high */
 pen(w,r.x,r.y,0,r.a,false,true);const R=r.r||.35,ri=R*.35,c=C(w,'#8a7652'),n=8;
 for(let i=0;i<n;i++){const a0=i/n*TAU,a1=(i+1)/n*TAU;
  q4([Math.cos(a0)*ri,Math.sin(a0)*ri,.08],[Math.cos(a0)*R,Math.sin(a0)*R,.08],[Math.cos(a1)*R,Math.sin(a1)*R,.08],[Math.cos(a1)*ri,Math.sin(a1)*ri,.08],[0,0,1],c);
  q4([Math.cos(a0)*R,Math.sin(a0)*R,0],[Math.cos(a1)*R,Math.sin(a1)*R,0],[Math.cos(a1)*R,Math.sin(a1)*R,.08],[Math.cos(a0)*R,Math.sin(a0)*R,.08],[Math.cos((a0+a1)/2),Math.sin((a0+a1)/2),0],c);}
};
D.net=(r     ,w     )=>{
 const c=C(w,r.c||'#5d6a5e'),W=r.w||2,Dp=r.d||1.2;
 if(r.wall){pen(w,r.x,r.y,r.z==null?.4:r.z,r.a,true);q4([.02,-W/2,0],[.02,W/2,0],[.02,W/2,Dp],[.02,-W/2,Dp],[1,0,0],c,MAT.cloth);return;}
 /* a fishing net heaped on the ground, a low mound of mesh */
 pen(w,r.x,r.y,0,r.a,false,true);
 const top=[0,0,.12];
 for(const [a,b,n] of [[[-W/2,-Dp/2,0],[W/2,-Dp/2,0],[0,-1,.5]],[[W/2,-Dp/2,0],[W/2,Dp/2,0],[1,0,.5]],[[W/2,Dp/2,0],[-W/2,Dp/2,0],[0,1,.5]],[[-W/2,Dp/2,0],[-W/2,-Dp/2,0],[-1,0,.5]]])
  t3(a,b,top,n,w.shade(c,.85+.25*hx(r.x+a[0],r.y+a[1],9)),MAT.cloth);
};
D.stumps=(r     ,w     )=>{
 /* old stumps cut low, none over a hand's span */
 const n=Math.min(12,r.n||4),R=r.r||1.5,bark=C(w,'#4f4337'),cut=C(w,'#a48f6c');
 for(let i=0;i<n;i++){
  const a=hx(r.x,r.y,41+i)*TAU,d=Math.sqrt(hx(r.x,r.y,61+i))*R,x=r.x+Math.cos(a)*d,y=r.y+Math.sin(a)*d,rr=.12+.18*hx(x,y,6),h=.06+.09*hx(x,y,7);
  pen(w,x,y,0,0,false,true);
  for(let k=0;k<6;k++){const a0=k/6*TAU,a1=(k+1)/6*TAU;
   q4([Math.cos(a0)*rr,Math.sin(a0)*rr,-.04],[Math.cos(a1)*rr,Math.sin(a1)*rr,-.04],[Math.cos(a1)*rr,Math.sin(a1)*rr,h],[Math.cos(a0)*rr,Math.sin(a0)*rr,h],[Math.cos((a0+a1)/2),Math.sin((a0+a1)/2),0],bark);
   t3([0,0,h],[Math.cos(a0)*rr,Math.sin(a0)*rr,h],[Math.cos(a1)*rr,Math.sin(a1)*rr,h],[0,0,1],cut);}
 }
};
D.planter=(r     ,w     )=>{
 /* a bed edged with a low kerb; a raised planter is a collider (left out) */
 if((r.h||.12)>PROUD)return 'solid';
 pen(w,r.x,r.y,0,r.a,false,true);
 const W=(r.w||1.2)/2,Dp=(r.d||.6)/2,H=r.h||.12,edge=C(w,r.edge||'#a29f97'),soil=C(w,r.soil||'#4a3d30');
 q4([-W,-Dp,.03],[W,-Dp,.03],[W,Dp,.03],[-W,Dp,.03],[0,0,1],soil);
 for(const [a,b,c,d,n] of [[[-W,-Dp],[W,-Dp],[W,-Dp+.08],[-W,-Dp+.08],[0,-1]],[[-W,Dp-.08],[W,Dp-.08],[W,Dp],[-W,Dp],[0,1]],[[-W,-Dp],[-W+.08,-Dp],[-W+.08,Dp],[-W,Dp],[-1,0]],[[W-.08,-Dp],[W,-Dp],[W,Dp],[W-.08,Dp],[1,0]]]){
  q4([a[0],a[1],H],[b[0],b[1],H],[c[0],c[1],H],[d[0],d[1],H],[0,0,1],edge);
  q4([a[0],a[1],0],[b[0],b[1],0],[b[0],b[1],H],[a[0],a[1],H],[n[0],n[1],0],edge);
 }
};
D.flowers=(r     ,w     )=>{
 /* a bed of flowers in summer, of green shoots in the thaw, of bare earth in winter */
 pen(w,r.x,r.y,0,r.a,false,true);
 const W=(r.w||1.5)/2,Dp=(r.d||.8)/2,season=seasonOf();
 q4([-W,-Dp,.02],[W,-Dp,.02],[W,Dp,.02],[-W,Dp,.02],[0,0,1],C(w,'#4b3e31'));
 if(season==='winter')return;
 const n=Math.min(40,Math.round(W*Dp*4*6)),bloom=['#b8322c','#d9b22c','#e6e2d8','#7a4a8c','#d46a8a'];
 for(let i=0;i<n;i++){
  const u=(hx(r.x,r.y,71+i)*2-1)*W*.9,v=(hx(r.x,r.y,91+i)*2-1)*Dp*.9;
  if(season==='summer'){dsc(u,v,.25+.15*hx(u,v,3),.11,C(w,'#4c6b35'),1);dsc(u,v,.38+.12*hx(u,v,4),.07,C(w,bloom[(hx(u,v,5)*bloom.length)|0]),1);}
  else dsc(u,v,.06,.05,C(w,'#6f8a45'),1);
 }
};
D.hydrant=(r     ,w     )=>{
 /* a fire hydrant is under the street here, as in Russian towns: a cast-iron lid in the road or the pavement (the red
    plate on the nearest wall that says where it is, a 'sign' record of its own: about 30 x 20 cm, red with white) */
 const R=.3,c=C(w,'#5a3a2e'),m=w.mat(0),g=(x     ,y     )=>w.hAt(x,y)+.015;
 for(let i=0;i<8;i++){const a0=i/8*TAU,a1=(i+1)/8*TAU,x0=r.x+Math.cos(a0)*R,y0=r.y+Math.sin(a0)*R,x1=r.x+Math.cos(a1)*R,y1=r.y+Math.sin(a1)*R;
  w.tri([r.x,r.y,g(r.x,r.y)],[x0,y0,g(x0,y0)],[x1,y1,g(x1,y1)],[0,0,1],c,m);}
};

D.kennel=(r     ,w     )=>{
 /* a dog's kennel in a yard (about 0.9 by 0.7 m and 0.78 m to its ridge, EST): boards, a pitched lid of roofing felt,
    a dark door toward the gate (its `a`, build-kit.js K.yard). Where Life has a dog chained at it, the dog's own
    drawing has the kennel (dogs-fx.js, in a Pristan battle with Life), so it is not drawn twice. */
 const s=live();
 if(s&&s.scenario==='pristan'&&s.life&&Array.isArray(s.dogs)&&s.dogs.some((d     )=>d&&d.kennel&&Math.abs(d.kennel.x-r.x)<.05&&Math.abs(d.kennel.y-r.y)<.05))return;
 pen(w,r.x,r.y,0,r.a);
 const wood=w.shade(C(w,'#6b5a44'),.9+.2*hx(r.x,r.y,61)),felt=C(w,'#3b3835'),door=C(w,'#141210');
 const L=.45,B=.35,E=.55,R=.78,e=.06,dh=R-E+.03,nr=Math.hypot(B+e,dh);
 box(-L,L,-B,B,-.05,E,wood,wood,MAT.timber,{noTop:true});
 q4([-L-e,-B-e,E-.03],[L+e,-B-e,E-.03],[L+e,0,R],[-L-e,0,R],[0,-dh/nr,(B+e)/nr],felt);
 q4([L+e,B+e,E-.03],[-L-e,B+e,E-.03],[-L-e,0,R],[L+e,0,R],[0,dh/nr,(B+e)/nr],felt);
 for(const sg of [-1,1])t3([sg*L,-B,E],[sg*L,B,E],[sg*L,0,R],[sg,0,0],wood);
 q4([L+.005,-.15,.04],[L+.005,.15,.04],[L+.005,.15,.42],[L+.005,-.15,.42],[1,0,0],door);
};

/* ---- on walls ---- */
D.sign=(r     ,w     )=>{
 /* a street's name plate (about 80 x 30 cm, blue with white letters, EST) or a shop's board, 3 cm proud of its wall;
    on a post, its plate kept over 2.4 m */
 const W=(r.w||.8)/2,H=r.h||.3,bg=C(w,r.c||'#2d4f86'),fg=C(w,r.fg||'#e9e6dc');
 if(r.post){
  pen(w,r.x,r.y,0,r.a);const z=Math.max(OVER,r.z||2.4);
  seg(-.05,0,0,-.05,0,z+H,.06,C(w,'#6b6f72'));
  box(-.02,.02,-W,W,z,z+H,bg,bg,MAT.plain,{bottom:true});
  for(const s of [-1,1])q4([.021*s,-W*.75,z+H*.42],[.021*s,W*.75,z+H*.42],[.021*s,W*.75,z+H*.58],[.021*s,-W*.75,z+H*.58],[s,0,0],fg);
  return;
 }
 pen(w,r.x,r.y,r.z==null?2.6:r.z,r.a,true);
 /* a board over 2.4 m may stand out further (a lightbox, a shop's sign on its brackets) */
 const D0=r.z!=null&&r.z>=OVER?Math.min(.3,r.d||.03):.03;
 /* (the look's second pass) glazing hung over an entrance's head (r.glass): the panes in their mullions, in a dark frame;
    kept over 2.4 m, where it can never be taken for an opening the battle has */
 if(r.glass){if((r.z||0)<OVER)return;const fr=C(w,'#3a4044');box(0,D0,-W,W,0,H,fr,fr,MAT.plain,{noTop:true});
  q4([D0+.002,-W+.06,.06],[D0+.002,W-.06,.06],[D0+.002,W-.06,H-.06],[D0+.002,-W+.06,H-.06],[1,0,0],bg,MAT.panes);return;}
 box(0,D0,-W,W,0,H,bg,bg,MAT.plain,{bottom:true});
 /* (Town lights 7.332) lit from within: its face and its letters give their own colours */
 const lit=lampLit(r);
 if(lit)q4([D0+.004,-W+.02,.02],[D0+.004,W-.02,.02],[D0+.004,W-.02,H-.02],[D0+.004,-W+.02,H-.02],[1,0,0],bg,MAT.lit);
 /* (Pristan 7.10) its words where it has them, in box-geom.js's capitals; else the lettering as two worn bars: a name read
    from across a street is a shape, not letters */
 if(r.text&&letters(r.text,W,H,D0+.015,fg,lit?MAT.lit:null))return;
 q4([D0+.001,-W*.8,H*.55],[D0+.001,W*.8,H*.55],[D0+.001,W*.8,H*.72],[D0+.001,-W*.8,H*.72],[1,0,0],fg);
 q4([D0+.001,-W*.55,H*.25],[D0+.001,W*.55,H*.25],[D0+.001,W*.55,H*.4],[D0+.001,-W*.55,H*.4],[1,0,0],fg);
};
/* Block capitals from box-geom.js's 5 x 7 font on a board's face (u = du, the board W either side of v = 0 and H high),
   each run of a glyph's row one quad, read left to right by a man facing the board. False when the font is not here.
   The callers lay the letters a centimetre or more off the face: at two millimetres the depth buffer could not tell
   them from the board at forty metres, and the words broke up into bars. */
function letters(text     ,W     ,H     ,du     ,col     ,m      ){
 const F=window.CinderBoxGeom&&CinderBoxGeom.FONT;if(!F)return false;
 const gl=[...String(text).toUpperCase()].map(ch=>F[ch]||F[' ']),n=gl.length;if(!n)return true;
 const cell=Math.min(H*.76/7,2*W*.9/(n*6-1)),tw=(n*6-1)*cell,v0=tw/2,h0=(H-7*cell)/2;
 gl.forEach((g,i)=>{for(let r=0;r<7;r++){const row=g[r];let c=0;while(c<5){if(!(row>>(4-c)&1)){c++;continue;}let e=c;while(e<5&&row>>(4-e)&1)e++;
  const a=v0-(i*6+c)*cell,b=v0-(i*6+e)*cell,z0=h0+(6-r)*cell;
  q4([du,a,z0],[du,b,z0],[du,b,z0+cell],[du,a,z0+cell],[1,0,0],col,m||undefined);c=e;}}});
 return true;
}
D.billboard=(r     ,w     )=>{
 /* a roadside board on two posts, its board over 2.4 m (EST 6 x 3 m on 20 cm posts), the picture in faded blocks */
 pen(w,r.x,r.y,0,r.a);
 const W=(r.w||6)/2,H=r.h||3,z=Math.max(OVER,r.z||2.6),frame=C(w,r.c||'#585c5e'),post=C(w,'#4d5153');
 for(const v of [-W*.6,W*.6])seg(0,v,0,0,v,z+H*.8,.2,post);
 box(-.1,.1,-W,W,z,z+H,frame,frame,MAT.steel,{bottom:true});
 /* (the look's second pass) a pylon's panels, one over another, each [words, ground, letters, share of the height] */
 if(Array.isArray(r.rows)&&r.rows.length){
  const tot=r.rows.reduce((a     ,q     )=>a+(q[3]||1),0),gap=.08;let top=z+H-gap;
  for(const [text,bgc,fgc,sh] of r.rows){const hh=(H-gap*(r.rows.length+1))*(sh||1)/tot,b0=top-hh;
   /* its words on the face toward the road; the back in the panels' colours alone (the letters are the dear part) */
   for(const s of [1,-1]){pen(w,r.x,r.y,b0,r.a+(s<0?Math.PI:0));q4([.11,-W*.94,0],[.11,W*.94,0],[.11,W*.94,hh],[.11,-W*.94,hh],[1,0,0],C(w,bgc));if(s>0)letters(text,W*.9,hh,.125,C(w,fgc));}
   top=b0-gap;}
  return;
 }
 const pal=['#b04a35','#d9c79a','#3d6a8a','#e6e1d3','#6a8a4a','#c99a3a'],k=(hx(r.x,r.y,13)*pal.length)|0;
 q4([.101,-W*.92,z+H*.1],[.101,W*.92,z+H*.1],[.101,W*.92,z+H*.9],[.101,-W*.92,z+H*.9],[1,0,0],C(w,pal[k]));
 q4([.103,-W*.85,z+H*.55],[.103,-W*.1,z+H*.55],[.103,-W*.1,z+H*.85],[.103,-W*.85,z+H*.85],[1,0,0],C(w,pal[(k+2)%pal.length]));
 q4([.103,W*.05,z+H*.18],[.103,W*.85,z+H*.18],[.103,W*.85,z+H*.42],[.103,W*.05,z+H*.42],[1,0,0],C(w,pal[(k+3)%pal.length]));
};
D.poster=(r     ,w     )=>{
 /* paper on a wall, a centimetre proud: a band of print and a block of picture, faded by the weather */
 pen(w,r.x,r.y,r.z==null?1.2:r.z,r.a,true);
 const W=(r.w||.6)/2,H=r.h||.85,pal=['#d8cfb8','#c9b48a','#b9c4c8','#d6a99a'],paper=w.shade(C(w,r.c||pal[(hx(r.x,r.y,17)*pal.length)|0]),.95);
 q4([.01,-W,0],[.01,W,0],[.01,W,H],[.01,-W,H],[1,0,0],paper);
 q4([.012,-W*.85,H*.72],[.012,W*.85,H*.72],[.012,W*.85,H*.92],[.012,-W*.85,H*.92],[1,0,0],C(w,hx(r.x,r.y,19)<.5?'#9a2f28':'#2e3a4a'));
 q4([.012,-W*.8,H*.12],[.012,W*.8,H*.12],[.012,W*.8,H*.62],[.012,-W*.8,H*.62],[1,0,0],w.shade(paper,.7));
};
D.graffiti=(r     ,w     )=>{
 /* sprayed strokes on a wall, half a centimetre proud */
 pen(w,r.x,r.y,r.z==null?.6:r.z,r.a,true);
 const W=r.w||1.5,H=r.h||.8,c=C(w,r.c||['#1f1f1f','#a22a24','#2c4a8a','#e5e2d8'][(hx(r.x,r.y,23)*4)|0]),n=3+((hx(r.x,r.y,29)*3)|0);
 for(let i=0;i<n;i++){
  const u0=(hx(r.x,r.y,101+i)-.5)*W*.8,h0=hx(r.x,r.y,121+i)*H*.7,a=(hx(r.x,r.y,141+i)-.5)*2.2,L=.3+.6*hx(r.x,r.y,161+i);
  const u1=u0+Math.cos(a)*L,h1=Math.max(0,Math.min(H,h0+Math.sin(a)*L)),nu=-Math.sin(a)*.03,nh=Math.cos(a)*.03;
  q4([.005,u0-nu,h0-nh],[.005,u1-nu,h1-nh],[.005,u1+nu,h1+nh],[.005,u0+nu,h0+nh],[1,0,0],c);
 }
};
D.ac=(r     ,w     )=>{
 /* an air conditioner's outdoor unit (about 80 x 30 x 55 cm, EST) on two brackets; below 2.4 m it would stand 30 cm
    out of the wall, so it is put up at 2.4 m */
 const z=Math.max(OVER,r.z==null?2.6:r.z),W=(r.w||.8)/2,Dp=r.d||.3,H=r.h||.55;
 pen(w,r.x,r.y,z,r.a,true);
 const body=C(w,'#d6d7d2'),grille=C(w,'#3c3e3f');
 box(.02,Dp,-W,W,0,H,body,body,MAT.plain,{bottom:true});
 ngonV(Dp+.005,-W*.3,H*.5,H*.36,8,grille);
 for(const v of [-W*.7,W*.7])seg(0,v,-.02,Dp,v,-.02,.025,C(w,'#555'),SEG_SHADED);
};
/* a flat polygon in the plane facing u (a fan's grille on a unit's front, a dish) */
function ngonV(u     ,v     ,h     ,r     ,n     ,col     ,m      ){for(let i=0;i<n;i++){const a0=i/n*TAU,a1=(i+1)/n*TAU;t3([u,v,h],[u,v+Math.cos(a0)*r,h+Math.sin(a0)*r],[u,v+Math.cos(a1)*r,h+Math.sin(a1)*r],[1,0,0],col,m);}}
D.dish=(r     ,w     )=>{
 /* a satellite dish, 60 cm (EST), its face turned `a` and tilted up toward the sky; on a wall or a balcony rail it is
    kept over 2.4 m, on a roof it stands on a short mast */
 const roof=!!r.roof,z=roof?(r.z||0):Math.max(OVER,r.z==null?3:r.z),R=r.r||.3;
 pen(w,r.x,r.y,z,r.a,!r.free);
 const c=C(w,'#d9d9d4'),arm=C(w,'#5d5f60'),tilt=.45,ct=Math.cos(tilt),st=Math.sin(tilt),n=8;
 const out=roof?.1:R*st+.12,hc=roof?1.1:R*ct+.05;
 if(roof)seg(0,0,0,0,0,hc,.05,arm);
 /* the rim round the dish's middle in its own plane (across it, and up it tilted back), and its hollow a few
    centimetres behind */
 const rim=(t     )=>[out-R*Math.sin(t)*st,R*Math.cos(t),hc+R*Math.sin(t)*ct],hollow=[out-.06*ct,0,hc-.06*st];
 for(let i=0;i<n;i++){const a0=i/n*TAU,a1=(i+1)/n*TAU;t3(hollow,rim(a0),rim(a1),[ct,0,st],c);}
 seg(out,0,hc,out+.38*ct,0,hc+.38*st-.12,.02,arm);
 if(!roof)seg(0,0,hc-.2,hollow[0],0,hollow[2],.03,arm);
};
D.lifebuoy=(r     ,w     )=>{
 /* a lifebuoy (about 75 cm across, red and white in quarters) on the quay's wall or rail post, 12 cm proud */
 pen(w,r.x,r.y,r.z==null?1.2:r.z,r.a,true);
 const R=.37,ri=.22,n=12,red=C(w,'#b8302a'),white=C(w,'#e8e5dc');
 for(let i=0;i<n;i++){const a0=i/n*TAU,a1=(i+1)/n*TAU,c=((i/3)|0)%2?white:red;
  q4([.12,Math.cos(a0)*ri,R+Math.sin(a0)*ri],[.12,Math.cos(a0)*R,R+Math.sin(a0)*R],[.12,Math.cos(a1)*R,R+Math.sin(a1)*R],[.12,Math.cos(a1)*ri,R+Math.sin(a1)*ri],[1,0,0],c);
  q4([.02,Math.cos(a0)*R,R+Math.sin(a0)*R],[.02,Math.cos(a1)*R,R+Math.sin(a1)*R],[.12,Math.cos(a1)*R,R+Math.sin(a1)*R],[.12,Math.cos(a0)*R,R+Math.sin(a0)*R],[0,Math.cos((a0+a1)/2),Math.sin((a0+a1)/2)],c);}
};

D.stair=(r     ,w     )=>{
 /* a stair on a slope (build-kit.js K.stair: the bluff's long one, timber, with a handrail each side; K.quay's, stone,
    down the bank between its cheek walls to the water): level treads following the ground from end to end, each laid
    on the ground under its upper edge, so that its front stands over the ground below it by a step of no more than
    12 cm (the budget's 15 with the tread's own 3): short treads where the slope is steep, long boards where it is
    level, and none under the water at its foot. The slope under it is what the battle walks; the treads are what a man
    is seen to walk on. A tread is laid by the ground a hand inside its edges (a quay's stair has the quay's top beside
    it) and held to the step by the ground at its edges too, where a slope across the stair falls away. */
 const L=Math.hypot(r.bx-r.ax,r.by-r.ay);if(!(L>.1))return;
 const ux=(r.bx-r.ax)/L,uy=(r.by-r.ay)/L,nx=-uy,ny=ux,W=(r.w||2)/2,Wi=Math.max(.05,W-.1),stone=r.style==='stone',c=r.cut;
 const S0=c?c.t0*L:0,S1=c?c.t1*L:L,low=r.z0!=null&&r.z1!=null?Math.min(r.z0,r.z1)-.3:-Infinity;
 const X=(s     ,v     )=>r.ax+ux*s+nx*v,Y=(s     ,v     )=>r.ay+uy*s+ny*v,g=(s     ,v     )=>w.hAt(X(s,v),Y(s,v)),P=(s     ,v     ,z     )=>[X(s,v),Y(s,v),z];
 const RISE=.12,TH=.03,most=stone?.4:1.2;
 const top=w.shade(C(w,stone?'#a29e94':'#8b7a5e'),.92+.12*hx(r.ax,r.ay,51)),side=w.shade(top,stone?.8:.68);
 /* timber treads in boards across the stair (material 4's planks on a top run across x unless its flags' bit 1 says y) */
 const mTop=stone?w.mat(0):w.mat(4,3,0,Math.abs(ux)>=Math.abs(uy)?0:2),m0=w.mat(0);
 const lay=(s0     ,s1     ,d     )=>{
  const sm=(s0+s1)/2;let hL=-Infinity,lL=Infinity,hR=-Infinity,lR=Infinity;
  for(const s of [s0,sm,s1]){const a=g(s,-Wi),b=g(s,Wi);if(a>hL)hL=a;lL=Math.min(lL,a,g(s,-W));if(b>hR)hR=b;lR=Math.min(lR,b,g(s,W));}
  if(Math.max(hL-lL,hR-lR)>RISE&&s1-s0>.15&&d<8){lay(s0,sm,d+1);lay(sm,s1,d+1);return;}
  const zL=hL+TH,zR=hR+TH;if(Math.max(zL,zR)<low)return;
  const k=(zR-zL)/(2*W),nl=Math.hypot(k,1);
  w.quad(P(s0,-W,zL),P(s1,-W,zL),P(s1,W,zR),P(s0,W,zR),[-nx*k/nl,-ny*k/nl,1/nl],top,mTop);
  /* its front, over its lower end; its sides down into the ground (on the bluff, the stringers' faces) */
  const lo=g(s0,0)<=g(s1,0)?s0:s1,f=lo===s0?-1:1;
  w.quad(P(lo,W,g(lo,Wi)-.05),P(lo,-W,g(lo,-Wi)-.05),P(lo,-W,zL),P(lo,W,zR),[ux*f,uy*f,0],side,m0);
  w.quad(P(s0,-W,g(s0,-Wi)-.05),P(s1,-W,g(s1,-Wi)-.05),P(s1,-W,zL),P(s0,-W,zL),[-nx,-ny,0],side,m0);
  w.quad(P(s1,W,g(s1,Wi)-.05),P(s0,W,g(s0,Wi)-.05),P(s0,W,zR),P(s1,W,zR),[nx,ny,0],side,m0);
 };
 const n=Math.max(1,Math.ceil((S1-S0)/most-1e-9),Math.ceil(Math.abs(g(S1,0)-g(S0,0))/RISE-1e-9));
 for(let k=0;k<n;k++)lay(S0+(S1-S0)*k/n,S0+(S1-S0)*(k+1)/n,0);
 if(!r.rails||stone)return;
 /* a handrail each side a metre over the ground, on posts about 2 m apart from the stair's foot to its head (EST): thin,
    so they may stand where the battle has nothing */
 const rail=C(w,'#5b4a38'),m=Math.max(1,Math.round(L/2)),t0=c?c.t0:0,t1=c?c.t1:1;
 for(const v of [-Wi,Wi]){
  const at=(s     )=>P(s,v,g(s,v)+1);
  marks(m,t0,t1,(k     ,t     )=>{const s=t*L,z=g(s,v);w.seg(X(s,v),Y(s,v),z-.05,X(s,v),Y(s,v),z+1.05,.06,1,rail,SEG_SHADED);});
  const st=[S0];marks(m,t0,t1,(k     ,t     )=>{const s=t*L;if(s>S0&&s<S1)st.push(s);});st.push(S1);
  for(let i=0;i+1<st.length;i++){const p=at(st[i]),q=at(st[i+1]);w.seg(p[0],p[1],p[2],q[0],q[1],q[2],.05,1,rail,SEG_SHADED|SEG_ROUND);}
 }
};
D.ladder=(r     ,w     )=>{
 /* an iron ladder down a quay wall to the water (two rails 45 cm apart, a rung every 30 cm, EST), from its top at the
    quay's edge `h` metres down; it stands 15 cm out from the wall's face, and thin */
 pen(w,r.x,r.y,r.z||0,r.a);
 const H=r.h||4,W=(r.w||.45)/2,c=C(w,r.c||'#3b3a38');
 for(const v of [-W,W])seg(.12,v,.9,.12,v,-H,.05,c,SEG_SHADED);
 for(let h=-.15;h>-H;h-=.3)seg(.12,-W,h,.12,W,h,.03,c,0);
 for(const v of [-W,W])seg(0,v,.9,.12,v,.9,.04,c,0);
};

/* ---- thin things ---- */
D.lamp=(r     ,w     )=>{
 /* v 0: a street lamp, the "cobra" head (RKU-01, as recalled) on a curved arm off a concrete post 9 m high (SV-95's
    9.5 m less what is buried, EST); v 1: a hooded work light on a 6 m pole (the quay's); v 2: a hooded lamp on a
    bracket off a wall, over 2.4 m. The light it gives is the battle's (power.js), not this. */
 const v=r.v|0;
 if(v===2){
  pen(w,r.x,r.y,Math.max(OVER+.1,r.z==null?3.2:r.z),r.a,true);const m=C(w,'#3e4244');
  seg(0,0,0,.6,0,.15,.04,m);box(.45,.75,-.13,.13,-.1,.15,m,m,MAT.steel,{bottom:true});return;
 }
 pen(w,r.x,r.y,0,r.a);
 const H=r.h||(v===1?6:9),post=C(w,v===1?'#4c4a45':'#9a978f'),head=C(w,'#3e4244');
 seg(0,0,0,0,0,H,v===1?.16:.2,post);
 if(v===1){seg(0,0,H-.2,.5,0,H-.05,.05,head);box(.35,.8,-.2,.2,H-.45,H-.1,head,head,MAT.steel,{bottom:true});return;}
 seg(0,0,H-.4,.6,0,H+.15,.07,post);seg(.6,0,H+.15,1.6,0,H,.06,post);
 box(1.5,2.1,-.14,.14,H-.2,H-.02,head,head,MAT.steel,{bottom:true});
};
D.pole=(r     ,w     )=>{
 /* v 0: a wooden pole bound to a concrete stub (the Soviet way of keeping a pole's foot out of the wet, as recalled),
    9 m (EST); v 1: a concrete pole; a crossarm and its insulators near the top */
 pen(w,r.x,r.y,0,r.a);
 const v=r.v|0,H=r.h||9;
 if(v===0){seg(0,-.14,-.2,0,-.14,2.2,.2,C(w,'#9c998f'));seg(0,.06,-.2,0,.06,H,.22,C(w,'#5d5143'));}
 else seg(0,0,-.2,0,0,H,.24,C(w,'#a19e95'));
 const arm=C(w,'#4a4036'),ins=C(w,'#c7d1cb');
 seg(0,-.8,H-.5,0,.8,H-.5,.08,arm);
 for(const v2 of [-.7,-.25,.25,.7])seg(0,v2,H-.46,0,v2,H-.32,.06,ins,SEG_SHADED|SEG_ROUND);
};
/* The legs of a run to draw, each as (a, b, t0, t1): all of them whole, or the one piece of one leg a square was given
   (prepare's r.cut: which leg, and from where to where along it), so that every square draws its own stretch of a run
   and the stretches meet where the squares do. */
function legs(r     ,pts     ,fn     ){
 const c=r.cut;
 for(let i=0;i+1<pts.length;i++){if(c&&c.i!==i)continue;fn(pts[i],pts[i+1],c?c.t0:0,c?c.t1:1);}
}
/* along a leg's [t0, t1): the k of n even marks that fall in it, the last (k = n) to the piece that ends the leg */
const marks=(n     ,t0     ,t1     ,fn     )=>{for(let k=Math.max(0,Math.ceil(t0*n-1e-9));k<=n;k++){const t=k/n;if(t>=t1&&!(k===n&&t1>=1))break;if(t>=t0)fn(k,t);}};
D.wire=(r     ,w     )=>{
 /* wires on poles, sagging (a parabola through the span's ends, 1.5% of the span unless told, EST), n of them `sp`
    apart across; or a barbed-wire concertina along the ground (style 'concertina': rings 90 cm across every 40 cm,
    with two straight wires along its top); or a chain-link fence (style 'chain'). K.wire (build-kit.js) gives a run on
    the ground by its two ends (ax, ay, bx, by), and lays the battle's wire under it as 'wire' zones, broken where its
    gates are: what is drawn of it is drawn only where a zone is, so a gate is drawn open. */
 const ground=r.ax!=null&&r.bx!=null;
 const pts=r.pts||(ground?[[r.ax,r.ay,0],[r.bx,r.by,0]]:[[r.x,r.y,r.z==null?8.5:r.z],[r.x2,r.y2,r.z2==null?(r.z==null?8.5:r.z):r.z2]]);
 const col=C(w,r.c||'#2c2c2a');
 /* whether the battle's wire lies at u along the leg the pen is on (K.wire's runs only) */
 const laid=ground?(u     )=>wiredAt(live(),PEN.x+PEN.fx*u,PEN.y+PEN.fy*u):()=>true;
 /* the leg's [t0, t1) cut at its marks (n of them), each stretch drawn where the wire is laid at its middle */
 const stretches=(n     ,L     ,t0     ,t1     ,fn     )=>{const st=[t0*L];marks(n,t0,t1,(k     ,t     )=>{const u=t*L;if(u>st[0]&&u<t1*L)st.push(u);});st.push(t1*L);
  for(let i=0;i+1<st.length;i++)if(laid((st[i]+st[i+1])/2))fn(st[i],st[i+1]);};
 if(r.style==='concertina'){
  legs(r,pts,(a     ,b     ,t0     ,t1     )=>{
   const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!(L>0))return;
   /* each ring on the ground under it */
   pen(w,a[0],a[1],0,Math.atan2(b[1]-a[1],b[0]-a[0]),false,true);
   const R=.45,n=Math.max(1,Math.round(L/.4)),top=(p     ,q     )=>{for(const v of [-.3,.3])seg(p,v,R*1.7,q,v,R*1.7,.01,col,0);};
   marks(n,t0,t1,(k     ,t     )=>{const u=t*L;if(!laid(u))return;
    for(let j=0;j<6;j++){const a0=j/6*TAU,a1=(j+1)/6*TAU;seg(u,Math.cos(a0)*R,R+Math.sin(a0)*R,u+.2,Math.cos(a1)*R,R+Math.sin(a1)*R,.012,col,0);}});
   if(ground)stretches(n,L,t0,t1,top);else top(t0*L,t1*L);
  });
  return;
 }
 if(r.style==='chain'){
  /* steel posts every 3 m (EST, a chain-link fence's line posts), a top rail, a tension wire along its foot and two
     strands across it where the mesh is tied: the mesh itself, diamonds of 5 cm wire, is finer than the pixels but at
     arm's length, and the battle lets eyes and rounds through it, so it is drawn open. All thin, in galvanised grey
     (as box-geom.js draws a fence of the battle's 'chain'), and lit as every static segment is. */
  const H=r.h||2,c=C(w,r.c||'#6d7579');
  legs(r,pts,(a     ,b     ,t0     ,t1     )=>{
   const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!(L>0))return;
   pen(w,a[0],a[1],0,Math.atan2(b[1]-a[1],b[0]-a[0]),false,true);
   const n=Math.max(1,Math.round(L/3));
   /* a post where the wire is laid on either side of it, so the posts of a gate stand and its gap is open */
   marks(n,t0,t1,(k     ,t     )=>{const u=t*L;if(k>0&&laid(u-L/n/2)||k<n&&laid(u+L/n/2))seg(u,0,-.1,u,0,H+.05,.06,c);});
   stretches(n,L,t0,t1,(p     ,q     )=>{seg(p,0,H,q,0,H,.04,c);for(const z of [.05,H*.36,H*.68])seg(p,0,z,q,0,z,.012,c,0);});
  });
  return;
 }
 const n=r.n||1,sp=r.sp||.5;
 legs(r,pts,(a     ,b     ,t0     ,t1     )=>{
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!(L>0))return;
  const nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L,sag=r.sag==null?L*.015:r.sag,ga=w.hAt(a[0],a[1])+a[2],gb=w.hAt(b[0],b[1])+b[2];
  for(let k=0;k<n;k++){
   /* the span's own curve, from t0 to t1: a piece of a span drawn by its square is the same curve as the whole */
   const o=(k-(n-1)/2)*sp,steps=Math.max(2,Math.min(8,Math.round(L/6)));
   const at=(t     )=>[a[0]+(b[0]-a[0])*t+nx*o,a[1]+(b[1]-a[1])*t+ny*o,ga+(gb-ga)*t-4*sag*t*(1-t)];
   let p=at(t0);
   for(let s=1;s<=steps;s++){const t=s/steps;if(t<=t0)continue;const q=at(Math.min(t,t1));w.seg(p[0],p[1],p[2],q[0],q[1],q[2],.012,1,col,0);p=q;if(t>=t1)break;}
  }
 });
};
D.pipe=(r     ,w     )=>{
 /* a pipe along a wall or on low supports: gas yellow, water and heat grey, drain pipes galvanised; thicker than 25 cm
    below 2.4 m it is a collider's work */
 const R=r.r||.05,pts=r.pts||[[r.x,r.y,r.z||0],[r.x2,r.y2,r.z2==null?(r.z||0):r.z2]];
 if(2*R>THIN&&pts.some((p     )=>p[2]<OVER))return 'solid';
 const c=C(w,r.c||'#c9a227');
 /* a leg is straight between its ends' heights, so a piece of it is the same line cut short */
 legs(r,pts,(a     ,b     ,t0     ,t1     )=>{
  const za=w.hAt(a[0],a[1])+a[2],zb=w.hAt(b[0],b[1])+b[2];
  const at=(t     )=>t<=0?[a[0],a[1],za]:t>=1?[b[0],b[1],zb]:[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,za+(zb-za)*t];
  const p=at(t0),q=at(t1);w.seg(p[0],p[1],p[2],q[0],q[1],q[2],2*R,1,c,SEG_SHADED|SEG_ROUND);
 });
};
D.cross=(r     ,w     )=>{
 /* a grave's cross, the Orthodox one: a short bar at the top, the arms, and a slanting footrest; v 1 adds the mound
    and the little iron fence round the grave (ogradka) Russian graveyards are full of */
 pen(w,r.x,r.y,0,r.a,false,true);
 const H=r.h||1.6,c=C(w,r.c||(hx(r.x,r.y,31)<.5?'#4a4038':'#2f3133'));
 seg(0,0,-.1,0,0,H,.07,c);seg(0,-.18,H-.18,0,.18,H-.18,.05,c);seg(0,-.38,H-.42,0,.38,H-.42,.06,c);seg(0,-.25,H*.3+.08,0,.25,H*.3-.08,.05,c);
 if(r.v===1){
  box(.15,2.15,-.45,.45,-.05,.12,C(w,'#5b4e3c'),C(w,'#4d4233'),MAT.plain);
  const f=C(w,'#2e3234');
  for(const [u0,v0,u1,v1] of [[-.1,-.8,2.4,-.8],[2.4,-.8,2.4,.8],[2.4,.8,-.1,.8],[-.1,.8,-.1,-.8]]){seg(u0,v0,.6,u1,v1,.6,.025,f,0);seg(u0,v0,.1,u1,v1,.1,.025,f,0);}
  for(const [u,v] of [[-.1,-.8],[2.4,-.8],[2.4,.8],[-.1,.8]])seg(u,v,0,u,v,.65,.04,f,0);
 }
};
D.aerial=(r     ,w     )=>{
 /* a television aerial on a roof (a mast with a boom of crossed elements toward the transmitter: Yagi, EST) */
 pen(w,r.x,r.y,r.z||0,r.a,true);
 const H=r.h||2.5,c=C(w,'#6c6e70');
 seg(0,0,0,0,0,H,.04,c);seg(-.6,0,H-.1,1.2,0,H-.1,.025,c,0);
 for(let i=0;i<6;i++){const u=-.5+i*.32,L=.75-i*.06;seg(u,-L,H-.1,u,L,H-.1,.012,c,0);}
};
D.reeds=(r     ,w     )=>{
 /* reeds in clumps of stems, each stem thin and its head a little darker; a patch `r` across */
 const R=r.r||2,n=Math.min(60,r.n||Math.round(R*R*2.5)),season=seasonOf();
 const stem=C(w,season==='summer'?'#6f7d3e':'#a49a72'),head=C(w,'#6b5a42');
 for(let i=0;i<n;i++){
  const a=hx(r.x,r.y,201+i)*TAU,d=Math.sqrt(hx(r.x,r.y,221+i))*R,x=r.x+Math.cos(a)*d,y=r.y+Math.sin(a)*d;
  pen(w,x,y,0,hx(x,y,1)*TAU);
  for(let k=0;k<5;k++){const lean=.08+.2*hx(x,y,10+k),dir=k/5*TAU+hx(x,y,20)*2,h=1.3+.9*hx(x,y,30+k);
   const ux=Math.cos(dir)*lean*h,vy=Math.sin(dir)*lean*h;
   seg(0,0,0,ux,vy,h,.012,stem,0);if(k<2)seg(ux*.97,vy*.97,h*.97,ux,vy,h+.18,.03,head,SEG_ROUND);}
 }
};
D.laundry=(r     ,w     )=>{
 /* washing on a line between two posts (or a balcony's rails), sagging; each piece pegged by its top edge and hanging */
 const z=r.z==null?1.9:r.z,ga=w.hAt(r.x,r.y)+z,gb=w.hAt(r.x2,r.y2)+(r.z2==null?z:r.z2),L=Math.hypot(r.x2-r.x,r.y2-r.y);if(!(L>0))return;
 const line=C(w,'#d6d2c4'),sag=L*.03,pal=['#ece9e1','#e2dccf','#b8c9d8','#d9b4ad','#c9c0a0','#9fa9b2','#e8e2c8'];
 if(r.posts){for(const [x,y] of [[r.x,r.y],[r.x2,r.y2]])w.seg(x,y,w.hAt(x,y)-.1,x,y,w.hAt(x,y)+z+.1,.07,1,C(w,'#6b5c4a'),SEG_SHADED);}
 const at=(t     )=>[r.x+(r.x2-r.x)*t,r.y+(r.y2-r.y)*t,ga+(gb-ga)*t-4*sag*t*(1-t)];
 for(let s=1;s<=4;s++){const a=at((s-1)/4),b=at(s/4);w.seg(a[0],a[1],a[2],b[0],b[1],b[2],.008,1,line,0);}
 const ux=(r.x2-r.x)/L,uy=(r.y2-r.y)/L,n=Math.min(r.n||Math.floor(L/.6),24);
 for(let i=0;i<n;i++){
  const t=(i+.5)/n,pw=.3+.35*hx(r.x,r.y,301+i),ph=.35+.5*hx(r.x,r.y,321+i),t0=Math.max(0,t-pw/2/L),t1=Math.min(1,t+pw/2/L);
  const A=at(t0),B=at(t1),c=C(w,pal[(hx(r.x,r.y,341+i)*pal.length)|0]),nrm=[-uy,ux,0],m=w.mat(8);
  w.quad([A[0],A[1],A[2]-ph],[B[0],B[1],B[2]-ph],[B[0],B[1],B[2]],[A[0],A[1],A[2]],nrm,c,m);
 }
};

D.frame=(r     ,w     )=>{
 /* (Pristan 7.10) a frame of thin members: a playground's swings, bars and climbing arch, a carpet frame, a goal, a
    gate of pipe, a greenhouse's hoops left bare for the winter. Each member is [u0, v0, h0, u1, v1, h1, width, colour,
    in the thing's own frame], iron or timber 25 cm or thinner (held to it here), so it may stand where the battle has
    nothing; over it a cone (a sandpit's mushroom of shade) and boards (a basketball's), both kept over 2.4 m */
 pen(w,r.x,r.y,r.z||0,r.a);
 const cols=[C(w,r.c||'#5d6366'),C(w,r.c2||r.c||'#5d6366')];
 for(const s of r.segs||[])seg(s[0],s[1],s[2],s[3],s[4],s[5],Math.min(THIN,s[6]||.05),cols[s[7]|0]||cols[0],SEG_SHADED|SEG_ROUND);
 const cn=r.cone;
 if(cn){
  const h0=Math.max(OVER,cn.h0||OVER),h1=Math.max(h0+.1,cn.h1||h0+.5),R=cn.r||1,n=10,ca=C(w,cn.c||'#b0452f'),cb=C(w,cn.c2||cn.c||'#e4e0d2'),sl=R/(h1-h0);
  for(let i=0;i<n;i++){const a0=i/n*TAU,a1=(i+1)/n*TAU,m=(a0+a1)/2,c=i%2?cb:ca;
   t3([Math.cos(a0)*R,Math.sin(a0)*R,h0],[Math.cos(a1)*R,Math.sin(a1)*R,h0],[0,0,h1],[Math.cos(m),Math.sin(m),sl],c);
   t3([Math.cos(a1)*R,Math.sin(a1)*R,h0],[Math.cos(a0)*R,Math.sin(a0)*R,h0],[0,0,h0+.12],[0,0,-1],w.shade(c,.62));}
 }
 for(const bd of r.boards||[]){
  const [u0,v0,h0,u1,v1,h1,c]=bd;if(Math.min(h0,h1)<OVER)continue;
  const col=C(w,c||'#e8e6de'),du=u1-u0,dv=v1-v0,L=Math.hypot(du,dv)||1,n=[dv/L,-du/L,0];
  q4([u0,v0,h0],[u1,v1,h0],[u1,v1,h1],[u0,v0,h1],n,col);q4([u1,v1,h0],[u0,v0,h0],[u0,v0,h1],[u1,v1,h1],[-n[0],-n[1],0],w.shade(col,.85));
 }
};

/* ---- overhead ---- */
D.canopy=(r     ,w     )=>{
 /* (Pristan 7.10) a canopy over an entrance or a loading door, hung on its wall: a slab `d` out from the wall and `w` along
    it, its fascia `f` deep along the front (where a name may go), held by two tie rods to the wall over it; all of it
    over 2.4 m, the fascia's foot too */
 const F=Math.max(.15,r.f||.3),z=Math.max(OVER+F-.12,r.z==null?3:r.z),W=(r.w||3)/2,Dp=r.d||1.5;
 pen(w,r.x,r.y,z,r.a,true);
 const c=C(w,r.c||'#d6d3ca'),fc=C(w,r.fc||r.c||'#c8c4b8');
 box(0,Dp,-W,W,0,.12,c,w.shade(c,.9),MAT.plain,{bottom:true});
 box(Dp-.06,Dp,-W,W,.12-F,.12,fc,fc,MAT.plain,{bottom:true});
 for(const v of [-W*.82,W*.82])seg(Dp*.9,v,.1,0,v,.1+Math.min(1.6,Dp*.8),.035,C(w,'#4a4e50'),SEG_SHADED);
 if(r.text){pen(w,r.x,r.y,z+.12-F,r.a,true);PEN.x+=PEN.fx*Dp;PEN.y+=PEN.fy*Dp;letters(r.text,W*.95,F,.012,C(w,r.tc||'#efece2'));}
};
D.dock=(r     ,w     )=>{
 /* (Pristan 7.10) a loading door's furniture on its wall (the door is the battle's opening, `w` wide and `h` to its
    head): yellow and black bands up both jambs, a rubber bumper each side at a lorry's bed (12 cm proud, inside the
    budget), the bay's number over the door, a hooded lamp over that */
 const W=(r.w||4)/2,H=r.h||3.6,y=C(w,'#d4ad2b'),k=C(w,'#26282a'),dark=C(w,'#1c1d1e');
 pen(w,r.x,r.y,0,r.a,true);
 for(const s of [-1,1]){
  const v0=s*W,v1=s*(W+.32);
  for(let i=0;i*.32<H;i++){const z0=i*.32,z1=Math.min(H,z0+.32);q4([.012,Math.min(v0,v1),z0],[.012,Math.max(v0,v1),z0],[.012,Math.max(v0,v1),z1],[.012,Math.min(v0,v1),z1],[1,0,0],i%2?k:y);}
  box(0,.12,s*(W+.42)-.14,s*(W+.42)+.14,.95,1.4,dark,dark,MAT.plain);
 }
 q4([.012,-W-.32,H],[.012,W+.32,H],[.012,W+.32,H+.12],[.012,-W-.32,H+.12],[1,0,0],y);
 if(r.text!=null){const z=Math.max(OVER,H+.25);pen(w,r.x,r.y,z,r.a,true);box(0,.03,-.45,.45,0,.6,C(w,'#e8e5dc'),C(w,'#e8e5dc'),MAT.plain,{bottom:true});letters(String(r.text),.42,.6,.045,C(w,'#26282a'));}
 pen(w,r.x,r.y,Math.max(OVER+.1,H+1),r.a,true);const m=C(w,'#3e4244');
 seg(0,0,0,.55,0,.15,.04,m);box(.4,.72,-.14,.14,-.1,.15,m,m,MAT.steel,{bottom:true});
};
D.rotunda=(r     ,w     )=>{
 /* (Pristan 7.10) a rotunda's entablature and dome over its ring of columns (the columns are the battle's, its floor the
    ground's): a ring beam on the capitals, a cornice, a low drum, a dome of sheet gone green, a lantern and its spire
    (the boulevard rotundas of the Line's river towns, EST). All of it over 2.4 m: a man walks under it as he did. */
 const R=r.r||4.2,z0=Math.max(OVER,r.z||4.2),n=16,x=r.x,y=r.y,g=w.hAt(x,y)+z0;
 const stone=C(w,r.c||'#e3ddcf'),trim=w.shade(stone,.9),dome=C(w,r.dome||'#5f8a72');
 const ring=(ri     ,ro     ,h0     ,h1     ,col     )=>{for(let k=0;k<n;k++){const a0=k/n*TAU,a1=(k+1)/n*TAU,m=(a0+a1)/2,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1);
  w.quad([x+c0*ro,y+s0*ro,g+h0],[x+c1*ro,y+s1*ro,g+h0],[x+c1*ro,y+s1*ro,g+h1],[x+c0*ro,y+s0*ro,g+h1],[Math.cos(m),Math.sin(m),0],col,w.mat(0));
  w.quad([x+c1*ri,y+s1*ri,g+h0],[x+c0*ri,y+s0*ri,g+h0],[x+c0*ri,y+s0*ri,g+h1],[x+c1*ri,y+s1*ri,g+h1],[-Math.cos(m),-Math.sin(m),0],w.shade(col,.8),w.mat(0));
  w.quad([x+c0*ri,y+s0*ri,g+h0],[x+c1*ri,y+s1*ri,g+h0],[x+c1*ro,y+s1*ro,g+h0],[x+c0*ro,y+s0*ro,g+h0],[0,0,-1],w.shade(col,.7),w.mat(0));}};
 ring(R-.42,R+.42,0,.5,stone);
 ring(R-.42,R+.62,.5,.68,trim);
 /* the ceiling inside the ring, seen from under it */
 for(let k=0;k<n;k++){const a0=k/n*TAU,a1=(k+1)/n*TAU,ri=R-.42;w.tri([x,y,g+.02],[x+Math.cos(a1)*ri,y+Math.sin(a1)*ri,g+.02],[x+Math.cos(a0)*ri,y+Math.sin(a0)*ri,g+.02],[0,0,-1],w.shade(stone,.86),w.mat(0));}
 lathe(w,x,y,g+.5,[[R+.4,.18],[R+.4,.5],[R,.5]],n,trim);
 lathe(w,x,y,g+1,[[R-.1,0],[R-.1,.35],[R*.92,.55],[R*.8,1.15],[R*.6,1.75],[R*.36,2.2],[.55,2.42]],n,dome);
 lathe(w,x,y,g+3.42,[[.45,0],[.45,.6],[.6,.62],[.35,.85],[.04,1.6],[0,1.62]],8,w.shade(dome,.92));
 w.seg(x,y,g+4.9,x,y,g+5.9,.05,1,C(w,'#c9a548'),SEG_SHADED);
};
D.drive=()=>{};   // a drive's kerbs and manholes are made with the roads' (fromRoads); the drive itself is the ground's paint
D.busstop=(r     ,w     )=>{
 /* a light shelter by the kerb: four posts and a roof at 2.45 m (EST), the stop's sign on its own post; its bench, if
    it has one, is a collider */
 pen(w,r.x,r.y,0,r.a);
 const W=(r.w||3)/2,Dp=r.d||1.4,H=Math.max(OVER+.05,r.h||2.45),post=C(w,'#4f5659'),roof=C(w,r.c||'#7c8a8e');
 for(const [u,v] of [[0,-W],[0,W],[-Dp,-W],[-Dp,W]])seg(u,v,0,u,v,H,.07,post);
 box(-Dp-.1,.15,-W-.1,W+.1,H,H+.08,roof,roof,MAT.sheet,{bottom:true});
 box(.13,.16,-W,W,H+.08,H+.32,C(w,'#e5e3da'),C(w,'#e5e3da'),MAT.plain);
 seg(.4,W+.6,0,.4,W+.6,H+.5,.05,post);
 box(.38,.42,W+.45,W+.75,H+.15,H+.5,C(w,'#e9e7de'),C(w,'#e9e7de'),MAT.plain,{bottom:true});
};
D.searchlight=(r     ,w     )=>{
 /* a searchlight's head (a drum 60 cm across, EST) on its yoke, over the post or tower it is set on (kept over 2.4 m);
    whether it burns, and where it looks when it does, is the battle's and the night's, not this drawing's */
 const z=Math.max(OVER,r.z==null?OVER:r.z),R=r.r||.3;
 pen(w,r.x,r.y,z,r.a);
 const drum=C(w,'#4a5054'),glass=C(w,'#9fb2b8'),n=8;
 seg(0,-R-.05,0,0,-R-.05,R,.04,drum);seg(0,R+.05,0,0,R+.05,R,.04,drum);seg(0,-R-.05,0,0,R+.05,0,.05,drum);
 for(let i=0;i<n;i++){const a0=i/n*TAU,a1=(i+1)/n*TAU,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1);
  q4([-.45,c0*R,R+s0*R],[.25,c0*R,R+s0*R],[.25,c1*R,R+s1*R],[-.45,c1*R,R+s1*R],[0,Math.cos((a0+a1)/2),Math.sin((a0+a1)/2)],drum,MAT.steel);
  t3([.25,0,R],[.25,c0*R,R+s0*R],[.25,c1*R,R+s1*R],[1,0,0],glass,MAT.glass);
  t3([-.45,0,R],[-.45,c1*R,R+s1*R],[-.45,c0*R,R+s0*R],[-1,0,0],drum,MAT.steel);}
};
D.crane=(r     ,w     )=>{
 /* a portal crane over its rails (the Soviet port's: a portal 10.5 m across the rails and 10.5 m high, a boom of 32 m
    luffed on a tower, EST from the KPP 16 type, as recalled). Its four legs are colliders (build-kit.js K.crane), to
    `legH`; what is over them is drawn: the portal's girders, the turning house with its cab and counterweight, the
    A-frame, the boom as a lattice, the rope and the hook. */
 pen(w,r.x,r.y,0,r.a);
 /* (legs drawn here start no lower than 2.4 m: below that a leg is the collider's to draw) */
 const G=(r.gauge||10.5)/2,Sp=(r.span||10.5)/2,H=r.h||10.5,legH=Math.min(H,Math.max(OVER,r.legH==null?H:r.legH));
 const paint=C(w,r.c||'#c98a2e'),dark=C(w,'#3b3f42'),cab=C(w,'#2f5a7a'),glass=C(w,'#8fa3aa'),st=MAT.steel;
 if(legH<H)for(const [u,v] of [[-Sp,-G],[Sp,-G],[-Sp,G],[Sp,G]])box(u-.35,u+.35,v-.35,v+.35,legH,H,paint,paint,st);
 box(-Sp-.4,Sp+.4,-G-.4,-G+.4,H,H+.9,paint,paint,st,{bottom:true});box(-Sp-.4,Sp+.4,G-.4,G+.4,H,H+.9,paint,paint,st,{bottom:true});
 box(-Sp-.4,-Sp+.4,-G+.4,G-.4,H,H+.9,paint,paint,st,{bottom:true});box(Sp-.4,Sp+.4,-G+.4,G-.4,H,H+.9,paint,paint,st,{bottom:true});
 /* the turning part, slewed to `slew` (radians, from the rails' way) */
 const sl=r.slew||0,cs=Math.cos(sl),sn=Math.sin(sl),R=(u     ,v     )=>[u*cs-v*sn,u*sn+v*cs];
 const top=H+.9,qb=(u0     ,u1     ,v0     ,v1     ,h0     ,h1     ,c     ,m     )=>slewBox([R(u0,v0),R(u1,v0),R(u1,v1),R(u0,v1)],h0,h1,c,m);
 qb(-3.5,2.5,-2.2,2.2,top,top+3.4,paint,st);
 qb(-5.5,-3.5,-1.8,1.8,top+.4,top+2.6,dark,st);
 qb(2.5,4.5,-2.2,-.4,top+.6,top+2.8,cab,st);
 const g0=R(4.51,-2.1),g1=R(4.51,-.5);
 PEN.w .quad(LP(g0[0],g0[1],top+1.5),LP(g1[0],g1[1],top+1.5),LP(g1[0],g1[1],top+2.6),LP(g0[0],g0[1],top+2.6),LN(cs,sn,0),glass,mw(MAT.glass,top+1.5,top+2.6));
 /* the A-frame and the boom: foot at the house's front, luffed `luff` up from the level */
 const a=R(-1,-1.6),b=R(-1,1.6),apex=R(0,0),AH=top+3.4+7;
 seg(a[0],a[1],top+3.4,apex[0],apex[1],AH,.35,paint);seg(b[0],b[1],top+3.4,apex[0],apex[1],AH,.35,paint);
 const Lb=r.boom||32,lf=r.luff==null?.9:r.luff,fu=2.5,fh=top+1.2,tu=fu+Math.cos(lf)*Lb,th=fh+Math.sin(lf)*Lb;
 const chord=(dv     ,dh     )=>{const p0=R(fu,dv),p1=R(tu,dv*.35);seg(p0[0],p0[1],fh+dh,p1[0],p1[1],th+dh*.4,.22,paint);};
 chord(-.8,0);chord(.8,0);chord(-.8,1.4);chord(.8,1.4);
 for(let i=0;i<14;i++){const t0=i/14,t1=(i+1)/14,u0=fu+(tu-fu)*t0,u1=fu+(tu-fu)*t1,h0=fh+(th-fh)*t0,h1=fh+(th-fh)*t1;
  for(const dv of [-.8,.8]){const p0=R(u0,dv*(1-.65*t0)),p1=R(u1,dv*(1-.65*t1));seg(p0[0],p0[1],h0+(i%2?1.4*(1-.6*t0):0),p1[0],p1[1],h1+(i%2?0:1.4*(1-.6*t1)),.08,paint,0);}}
 const ap=R(0,0),tp=R(tu,0);seg(ap[0],ap[1],AH,tp[0],tp[1],th+1,.06,dark,0);
 /* the hook block on its rope, hanging no lower than 2.9 m over the quay */
 const hk=Math.max(OVER+.5,H*.6);seg(tp[0],tp[1],th,tp[0],tp[1],hk+.6,.03,dark,0);
 seg(tp[0],tp[1],hk,tp[0],tp[1],hk+.6,.25,C(w,'#b8952e'));
};
/* a box whose four corners in the frame are given (the crane's turning house, slewed) */
function slewBox(p     ,h0     ,h1     ,c     ,m     ){
 const [a,b,cc,d]=p;
 q4([a[0],a[1],h1],[b[0],b[1],h1],[cc[0],cc[1],h1],[d[0],d[1],h1],[0,0,1],c,m);
 const sides=[[a,b],[b,cc],[cc,d],[d,a]];
 for(const [p0,p1] of sides){const ex=p1[0]-p0[0],ey=p1[1]-p0[1],l=Math.hypot(ex,ey)||1;q4([p0[0],p0[1],h0,0,0],[p1[0],p1[1],h0,l,0],[p1[0],p1[1],h1,l,h1-h0],[p0[0],p0[1],h1,0,h1-h0],[ey/l,-ex/l,0],c,m);}
 q4([a[0],a[1],h0],[d[0],d[1],h0],[cc[0],cc[1],h0],[b[0],b[1],h0],[0,0,-1],PEN.w .shade(c,.7),m);
}
D.conveyor=(r     ,w     )=>{
 /* a conveyor gallery from (x, y, z) to (x2, y2, z2) (the elevator's to the quay: 2.4 m wide and 2.6 m high, EST),
    clad in corrugated sheet with a row of small windows, on steel trestles every `sup` metres */
 const L=Math.hypot(r.x2-r.x,r.y2-r.y);if(!(L>0))return;
 const a=Math.atan2(r.y2-r.y,r.x2-r.x);
 pen(w,r.x,r.y,0,a);
 const g0=PEN.g,g1=w.hAt(r.x2,r.y2),z0=g0+(r.z||20),z1=g1+(r.z2==null?(r.z||20):r.z2),Wd=(r.w||2.4)/2,Hh=r.h||2.6;
 const clad=C(w,r.c||'#8f9692'),dark=C(w,'#2b3033'),stl=C(w,'#5d6366');
 const Pt=(u     ,v     ,dz     )=>{const t=u/L;return[PEN.x+PEN.fx*u+PEN.sx*v,PEN.y+PEN.fy*u+PEN.sy*v,z0+(z1-z0)*t+dz];};
 const sk=(z1-z0)/L,nl=Math.hypot(1,sk),m=PEN.w .mat(11,12,0,0),mg=PEN.w .mat(12,0,0,2),mp=PEN.w .mat(0);
 const Q=(a     ,b     ,c     ,d     ,n     ,col     ,mm     )=>PEN.w .quad(a,b,c,d,n,col,mm);
 const nU=[-PEN.fx*sk/nl,-PEN.fy*sk/nl,1/nl];
 Q(Pt(0,-Wd,Hh),Pt(L,-Wd,Hh),Pt(L,Wd,Hh),Pt(0,Wd,Hh),nU,clad,m);
 Q(Pt(0,-Wd,0),Pt(0,Wd,0),Pt(L,Wd,0),Pt(L,-Wd,0),[-nU[0],-nU[1],-nU[2]],w.shade(clad,.7),m);
 for(const s of [-1,1]){
  const v=s*Wd,n=[PEN.sx*s,PEN.sy*s,0],uv=(u     ,h     )=>{const p=Pt(u,v,h);p.push(u,h);return p;};
  Q(uv(0,0),uv(L,0),uv(L,Hh),uv(0,Hh),n,clad,m);
  for(let u=2;u+1.2<L;u+=3){const p=(uu     ,h     )=>Pt(uu,v+s*.01,h);Q(p(u,1.2),p(u+.9,1.2),p(u+.9,1.8),p(u,1.8),n,dark,mg);}
 }
 for(const u of [0,L]){const s=u?1:-1;Q(Pt(u,-Wd,0),Pt(u,Wd,0),Pt(u,Wd,Hh),Pt(u,-Wd,Hh),[PEN.fx*s,PEN.fy*s,0],clad,mp);}
 const sp=r.sup||24;
 for(let u=sp/2;u<L-2;u+=sp){
  for(const v of [-Wd*.8,Wd*.8]){const top=Pt(u,v,0),gx=top[0],gy=top[1],gz=w.hAt(gx,gy);w.seg(gx,gy,gz-.1,gx,gy,top[2],.25,1,stl,SEG_SHADED);}
  const a1=Pt(u,-Wd*.8,0),b1=Pt(u,Wd*.8,0);
  for(const f of [.3,.65]){const za=w.hAt(a1[0],a1[1])+(a1[2]-w.hAt(a1[0],a1[1]))*f,zb=w.hAt(b1[0],b1[1])+(b1[2]-w.hAt(b1[0],b1[1]))*(f+.25);w.seg(a1[0],a1[1],za,b1[0],b1[1],zb,.08,1,stl,0);}
 }
};

/* ==== the list, sorted into squares, once a map ===================================================================== */

const STATE     ={sim:null,key:'',T:64,nx:1,ny:1,cells:[],stats:null};
const stats=()=>STATE.stats||(STATE.stats={items:0,records:0,made:0,skipped:{},hung:0,kinds:{}});
const cellOf=(x     ,y     )=>{let i=Math.floor(x/STATE.T),j=Math.floor(y/STATE.T);if(!(i>=0))i=0;else if(i>=STATE.nx)i=STATE.nx-1;if(!(j>=0))j=0;else if(j>=STATE.ny)j=STATE.ny-1;return j*STATE.nx+i;};
function put(e     ){STATE.cells[cellOf(e.ax,e.ay)].push(e);const st     =stats();st.items++;st.kinds[e.r.k]=(st.kinds[e.r.k]||0)+1;}
/* A straight run cut where it crosses from one square into the next: each piece with its ends and how far along the
   whole run it starts (so dashes and sleepers keep their spacing across the cut), and the fractions of the run it
   runs between (one piece's end the next one's start, to the bit). */
function cutRun(ax     ,ay     ,bx     ,by     ,T     ,fn     ){
 const L=Math.hypot(bx-ax,by-ay);if(!(L>1e-6))return;
 const ts=[0,1];
 for(const [p0,p1] of [[ax,bx],[ay,by]]){if(p1===p0)continue;const lo=Math.min(p0,p1),hi=Math.max(p0,p1);for(let g=Math.ceil(lo/T)*T;g<hi;g+=T){const t=(g-p0)/(p1-p0);if(t>1e-9&&t<1-1e-9)ts.push(t);}}
 ts.sort((a,b)=>a-b);
 for(let k=0;k+1<ts.length;k++){const t0=ts[k],t1=ts[k+1];if(t1-t0<1e-9)continue;fn(ax+(bx-ax)*t0,ay+(by-ay)*t0,ax+(bx-ax)*t1,ay+(by-ay)*t1,t0*L,t0,t1);}
}
/* A record given only by its points, as a run: a pipe's or a wire's pts, or the two ends K.wire and K.stair give
   (ax, ay, bx, by); null for a thing that is somewhere (x, y). */
function runOf(r     ){
 if(Array.isArray(r.pts)&&r.pts.length>=2)return r.pts;
 if(r.ax!=null&&r.ay!=null&&r.bx!=null&&r.by!=null)return[[r.ax,r.ay,0],[r.bx,r.by,0]];
 return null;
}
/* Whether the battle's wire lies at (x, y): inside one of its 'wire' zones (K.wire lays a fence's or a belt's as a row of
   them, none across a gate). The zones are put in 4 m cells once a map. */
function wiredAt(s     ,x     ,y     ){
 if(!s)return true;
 let Z=STATE.wireOf===s?STATE.wire:null;
 if(!Z){
  Z=STATE.wire=new Map();STATE.wireOf=s;
  for(const z of s.zones||[]){if(!z||z.type!=='wire')continue;const r=z.r||1;
   for(let j=Math.floor((z.y-r)/4);j<=Math.floor((z.y+r)/4);j++)for(let i=Math.floor((z.x-r)/4);i<=Math.floor((z.x+r)/4);i++){const k=i*100003+j;let L=Z.get(k);if(!L)Z.set(k,L=[]);L.push(z);}}
 }
 const L=Z.get(Math.floor(x/4)*100003+Math.floor(y/4));if(!L)return false;
 for(const z of L)if(Math.hypot(z.x-x,z.y-y)<=(z.r||1))return true;
 return false;
}
/* the run inside the map, as a pair of t's (or null) */
function clipMap(ax     ,ay     ,bx     ,by     ,W     ,H     ){
 let t0=0,t1=1;const dx=bx-ax,dy=by-ay;
 for(const [p,q] of [[-dx,ax],[dx,W-ax],[-dy,ay],[dy,H-ay]]){if(p===0){if(q<0)return null;continue;}const t=q/p;if(p<0){if(t>t0)t0=t;}else if(t<t1)t1=t;}
 return t1>t0?[t0,t1]:null;
}

/* ---- what the roads make ----
   Road fields read here (drawing only; the battle reads none): surface ('asphalt' by default, a track's 'dirt'), kerb
   (true for a paved road in a dressed map unless false), pave (pavement each side, metres: painted as flags by
   ground-kind.js roads()), marks (a centre line: by default on asphalt 7 m wide and more), drains, manholes (false to
   leave out). A kerb stops where it meets another road's carriageway, so the town's corners meet square. */
const PAVED=new Set(['asphalt','concrete','slabs','setts','cobbles','flags','paving','airfield','quay']);
function legsOf(roads     ){
 const out=[];
 for(const rd of roads||[]){
  if(!rd||!rd.points||rd.points.length<2||rd.kind==='bulb')continue;
  const surface=rd.surface||(rd.track?'dirt':'asphalt'),paved=PAVED.has(surface);
  const kerb=rd.kerb!=null?!!rd.kerb:paved&&surface!=='airfield'&&surface!=='quay'&&!rd.track;
  const marks=rd.marks!=null?!!rd.marks:surface==='asphalt'&&rd.width>=7;
  for(let i=0;i+1<rd.points.length;i++){
   const a=rd.points[i],b=rd.points[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!(L>.5))continue;
   const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L;
   out.push({rd,i,ax:a[0],ay:a[1],bx:b[0],by:b[1],L,ux,uy,nx:-uy,ny:ux,hw:(rd.width||4)/2,kerb,marks,paved,
    drains:kerb&&rd.drains!==false,manholes:paved&&rd.manholes!==false,white:!!rd.kerbWhite});
  }
 }
 return out;
}
/* the stretch [t0, t1] of a run (P0 + t (P1 - P0)) that lies inside another leg's carriageway, or null */
function inside(px     ,py     ,qx     ,qy     ,g     ,e     ){
 let t0=0,t1=1;const dx=qx-px,dy=qy-py;
 const al0=(px-g.ax)*g.ux+(py-g.ay)*g.uy,ald=dx*g.ux+dy*g.uy,ac0=(px-g.ax)*g.nx+(py-g.ay)*g.ny,acd=dx*g.nx+dy*g.ny;
 for(const [v0,vd,lo,hi] of [[al0,ald,0,g.L],[ac0,acd,-g.hw+e,g.hw-e]]){
  if(Math.abs(vd)<1e-12){if(v0<=lo||v0>=hi)return null;continue;}
  let a=(lo-v0)/vd,b=(hi-v0)/vd;if(a>b){const t=a;a=b;b=t;}
  if(a>t0)t0=a;if(b<t1)t1=b;if(t1<=t0)return null;
 }
 return[t0,t1];
}
/* what is left of [0, 1] once the given stretches are taken out */
function rest(cuts     ){
 cuts.sort((a     ,b     )=>a[0]-b[0]);const out=[];let t=0;
 for(const [a,b] of cuts){if(a>t)out.push([t,a]);if(b>t)t=b;}
 if(t<1)out.push([t,1]);
 return out.filter(([a,b])=>b-a>1e-6);
}
/* (Pristan 7.10) `extra`: the drawing-only drives a map's dressing gives (records of kind 'drive', with a road's fields:
   points, width, surface, kerb, drains, manholes, marks), whose kerbs and manholes are made as a road's, each trimmed where
   it meets a road or another drive, and a road's kerb dropped across a drive's mouth: the battle never has them */
function fromRoads(s     ,extra     ){
 const legs=legsOf((s.roads||[]).concat(extra||[])),W=s.map.w,H=s.map.h,T=STATE.T,GK=window.CinderGroundKind;
 const snap=GK&&GK.active?{sx:GK.width/W,sy:GK.height/H}:null;
 let made=0;
 for(const g of legs){
  const tone=.92+.14*hash3(Math.round(g.ax),Math.round(g.ay),g.i+1);
  if(g.kerb)for(const side of [-1,1]){
   let off=g.hw*side;
   /* on a straight street along x or y, the kerb is set on the texel edge where the ground's kind changes (the road's
      own edge as ground-kind.js painted it), so the setts do not run under the kerb nor the flags out from it */
   if(snap&&Math.abs(g.ux)<1e-9){const x=g.ax+g.nx*off;off+=(Math.round(x*snap.sx)/snap.sx-x)*Math.sign(g.nx);}
   else if(snap&&Math.abs(g.uy)<1e-9){const y=g.ay+g.ny*off;off+=(Math.round(y*snap.sy)/snap.sy-y)*Math.sign(g.ny);}
   const px=g.ax+g.nx*off,py=g.ay+g.ny*off,qx=g.bx+g.nx*off,qy=g.by+g.ny*off,cuts=[];
   for(const o of legs){if(o===g)continue;const c=inside(px,py,qx,qy,o,.02);if(c)cuts.push(c);}
   const keep=clipMap(px,py,qx,qy,W,H);if(!keep)continue;
   cuts.push([0,keep[0]],[keep[1],1]);
   for(const [t0,t1] of rest(cuts)){
    const ax=px+(qx-px)*t0,ay=py+(qy-py)*t0,bx=px+(qx-px)*t1,by=py+(qy-py)*t1;
    cutRun(ax,ay,bx,by,T,(x0     ,y0     ,x1     ,y1     )=>{put({r:{k:'kerb',ax:x0,ay:y0,bx:x1,by:y1,nx:g.nx*side,ny:g.ny*side,tone,white:g.white},ax:(x0+x1)/2,ay:(y0+y1)/2});made++;});
    /* gratings in the gutter every 40-55 m (EST: drainage practice spaces gullies 30-80 m by the fall) */
    if(g.drains){const L=Math.hypot(bx-ax,by-ay),sp=40+15*hash3(Math.round(px),Math.round(py),7);
     for(let s0=sp*(.3+.4*hash3(Math.round(ax),Math.round(ay),9));s0<L-1;s0+=sp){
      const x=ax+(bx-ax)*s0/L-g.nx*side*.3,y=ay+(by-ay)*s0/L-g.ny*side*.3;
      put({r:{k:'drain',x,y,a:Math.atan2(g.uy,g.ux)},ax:x,ay:y});made++;}}
   }
  }
  if(g.marks){
   const cuts=[];for(const o of legs){if(o===g)continue;const c=inside(g.ax,g.ay,g.bx,g.by,o,0);if(c)cuts.push(c);}
   const keep=clipMap(g.ax,g.ay,g.bx,g.by,W,H);
   if(keep){cuts.push([0,keep[0]],[keep[1],1]);
    for(const [t0,t1] of rest(cuts)){
     const ax=g.ax+(g.bx-g.ax)*t0,ay=g.ay+(g.by-g.ay)*t0,bx=g.ax+(g.bx-g.ax)*t1,by=g.ay+(g.by-g.ay)*t1;
     cutRun(ax,ay,bx,by,T,(x0     ,y0     ,x1     ,y1     ,s     )=>{put({r:{k:'marks',ax:x0,ay:y0,bx:x1,by:y1,s0:t0*g.L+s,dash:3,gap:9,wd:.1},ax:(x0+x1)/2,ay:(y0+y1)/2});made++;});
    }}
  }
  /* manholes every 45-85 m (EST), off the middle of the road */
  if(g.manholes){const sp=45+40*hash3(Math.round(g.bx),Math.round(g.by),11);
   for(let s0=sp*hash3(Math.round(g.ax),Math.round(g.ay),13);s0<g.L;s0+=sp){
    const off=(hash3(Math.round(s0),g.i,17)-.5)*g.hw,x=g.ax+g.ux*s0+g.nx*off,y=g.ay+g.uy*s0+g.ny*off;
    if(x<0||y<0||x>W||y>H)continue;put({r:{k:'manhole',x,y},ax:x,ay:y});made++;}}
 }
 return made;
}

/* ---- the wall or roof a thing hangs on: found once, by a grid of the structures ---- */
function piecesGrid(s     ){
 const G=new Map(),cell=8;
 for(const o of s.objects){
  if(!o||o.editorRemoved||o.wreck||!(o.hp>0)||o.fixture==='tree'||o.fixture==='log'||o.fixture==='stump'||!(o.h>.3))continue;
  const x0=Math.floor((o.x-o.w/2)/cell),x1=Math.floor((o.x+o.w/2)/cell),y0=Math.floor((o.y-o.d/2)/cell),y1=Math.floor((o.y+o.d/2)/cell);
  if((x1-x0+1)*(y1-y0+1)>400)continue;
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const k=i*100003+j;let L=G.get(k);if(!L)G.set(k,L=[]);L.push(o);}
 }
 return{G,cell};
}
function pieceAt(s     ,PG     ,x     ,y     ,z     ){
 const L=PG.G.get(Math.floor(x/PG.cell)*100003+Math.floor(y/PG.cell));if(!L)return null;
 const g=s.heightAt?s.heightAt(x,y):0;
 for(const o of L){
  const b=s.seatBox?s.seatBox(o):{x:o.x,y:o.y,z:(o.z||0)+g,w:o.w,d:o.d,h:o.h};
  if(Math.abs(x-b.x)<=b.w/2+.02&&Math.abs(y-b.y)<=b.d/2+.02&&g+z>=b.z-.05&&g+z<=b.z+b.h+.05)return o;
 }
 return null;
}
const standing=(o     )=>!o||o.hp>0&&!o.editorRemoved&&!o.wreck;

function prepare(s     ){
 const T=tileSize(),GK=window.CinderGroundKind;
 const key=(s.dressing?s.dressing.length:-1)+':'+(s.roads?s.roads.length:0)+':'+s.map.w+'x'+s.map.h+':'+T+':'+(GK&&GK.active?1:0);
 if(STATE.sim===s&&STATE.key===key)return STATE;
 STATE.sim=s;STATE.key=key;STATE.T=T;STATE.nx=Math.max(1,Math.ceil(s.map.w/T));STATE.ny=Math.max(1,Math.ceil(s.map.h/T));
 STATE.cells=Array.from({length:STATE.nx*STATE.ny},()=>[]);STATE.stats=null;STATE.wire=null;STATE.wireOf=null;STATE.lit=[];
 const st     =stats();
 if(!Array.isArray(s.dressing))return STATE;
 let PG     =null;const drives=[];
 for(const r of s.dressing){
  if(!r||!r.k)continue;
  if(r.k==='drive'){if(Array.isArray(r.points)&&r.points.length>=2)drives.push(r);continue;}
  const run=r.x==null||r.y==null?runOf(r):null;
  if(!D[r.k]||solidHere(r)||(r.x==null||r.y==null)&&!run){st.skipped[r.k]=(st.skipped[r.k]||0)+1;continue;}
  st.records++;
  if(r.k==='rail'&&r.x2!=null){
   cutRun(r.x,r.y,r.x2,r.y2,T,(x0     ,y0     ,x1     ,y1     ,s0     )=>put({r:Object.assign({},r,{x:x0,y:y0,x2:x1,y2:y1,s0:(r.s0||0)+s0}),ax:(x0+x1)/2,ay:(y0+y1)/2}));
   continue;
  }
  /* a thing given only by its points (a pipe's pts; a wire's or a stair's two ends) went whole into the first square,
     however far across the town it ran: it is cut where it crosses from one square into the next, as the kerbs are,
     each piece drawn by the square it lies in (r.cut: which leg, and from where to where along it); a piece hung on a
     wall goes with the wall piece at its middle */
  if(run){
   for(let i=0;i+1<run.length;i++){
    const a=run[i],b=run[i+1];
    const piece     =(x0     ,y0     ,x1     ,y1     ,t0     ,t1     )=>{
     const rr=Object.assign({},r,{cut:{i,t0,t1}}),mx=(x0+x1)/2,my=(y0+y1)/2;let o=null;
     if(hungOn(r)){PG=PG||piecesGrid(s);const an=r.a,z=(a[2]||0)+((b[2]||0)-(a[2]||0))*(t0+t1)/2;
      o=pieceAt(s,PG,mx-(an!=null?Math.cos(an)*.1:0),my-(an!=null?Math.sin(an)*.1:0),z);if(o)st.hung++;}
     put(o?{r:rr,o,ax:o.x,ay:o.y}:{r:rr,ax:mx,ay:my});
    };
    if(Math.hypot(b[0]-a[0],b[1]-a[1])>1e-6)cutRun(a[0],a[1],b[0],b[1],T,(x0     ,y0     ,x1     ,y1     ,s0     ,t0     ,t1     )=>piece(x0,y0,x1,y1,t0,t1));
    else piece(a[0],a[1],b[0],b[1],0,1);
   }
   continue;
  }
  let o=null;
  if(hungOn(r)){
   if(r.o!=null&&s.objects[r.o])o=s.objects[r.o];
   else{PG=PG||piecesGrid(s);const a=r.a||0,z=r.k==='aerial'||r.roof?(r.z||0)-.1:(r.z==null?1.5:r.z)+.1;o=pieceAt(s,PG,r.x-Math.cos(a)*.1,r.y-Math.sin(a)*.1,z);}
   if(o)st.hung++;
  }
  put(o?{r,o,ax:o.x,ay:o.y}:{r,ax:r.x,ay:r.y});
  /* (Town lights 7.332) a board that may have a lamp: watched, to be drawn again when the lamp comes on or goes out */
  if(r.k==='sign'&&'lamp' in r)STATE.lit.push({r,ax:o?o.x:r.x,ay:o?o.y:r.y,was:false});
 }
 if(Object.keys(st.skipped).length&&STATE.saidFor!==s){STATE.saidFor=s;console.info('Cinderline dressing: left out (solid at a man\'s height, a collider\'s work; or a kind not drawn here): '+JSON.stringify(st.skipped));}
 st.made=fromRoads(s,drives);
 return STATE;
}
/* a record whose thing would stand solid at a man's height: a raised planter, a fat pipe low down */
function solidHere(r     ){
 if(r.k==='planter')return(r.h||.12)>PROUD;
 if(r.k==='pipe'){const pts=r.pts||[[r.x,r.y,r.z||0],[r.x2,r.y2,r.z2==null?(r.z||0):r.z2]];return 2*(r.r||.05)>THIN&&pts.some((p     )=>p[2]<OVER);}
 return false;
}

/* One thing, drawn, unless what it hangs on is down. */
function drawOne(e     ,w     ){
 if(e.o&&!standing(e.o))return;
 const f=D[e.r.k];if(f)f(e.r,w);
}
/* the cells a square's box reaches, as a range (the whole field at once when the squares are off) */
function cellRange(box     ){
 const T=STATE.T,i0=Math.max(0,Math.floor(box.x0/T)),j0=Math.max(0,Math.floor(box.y0/T));
 const i1=Math.min(STATE.nx-1,Math.ceil(box.x1/T)-1),j1=Math.min(STATE.ny-1,Math.ceil(box.y1/T)-1);
 return[Math.min(i0,STATE.nx-1),Math.max(i1,0),Math.min(j0,STATE.ny-1),Math.max(j1,0)];
}
function dressLayer(box     ,w     ){
 const s=live();if(!s||!dressOn()||!Array.isArray(s.dressing))return;
 prepare(s);
 const [i0,i1,j0,j1]=cellRange(box);
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)for(const e of STATE.cells[j*STATE.nx+i])if(w.mine(e.ax,e.ay))drawOne(e,w);
}

/* ==== the horizon ====================================================================================================

   Kinds of the horizon's list (sim.horizon.items; heights z over the datum, or the ground beyond the map where none is
   given): land {pts (a convex outline) | x0,y0,x1,y1, z, c, z1 (the height at x1 when it slopes along x)}, river {pts
   (its middle), width, z}, belt {pts, kind: willow|poplar|birch|pine|mixed, h:[low,high], gap} (trees along a line),
   grove {x, y, r, n, kind, h}, houses {x0,y0,x1,y1, n, along: 'x'|'y', z} (one-storey wooden houses in rows),
   blocks {x0,y0,x1,y1, n, storeys:[low,high], c} (panel blocks), church {x, y, z, h, c, dome}, chimney {x, y, z, h, r},
   watertower {x, y, z, h}, works {x0, y0, x1, y1, z} (sheds with saw-tooth roofs). */
const HZ     ={sim:null,key:'',sides:null,pov:{},count:null};
/* the ground beyond Pristan's edges, on the map's datum (DESIGN 7.1): the island's meadow, the lower town's terrace,
   the bluff, the upper town's plateau; under water the river's bed. B1's sim.groundBeyond should give the skirt these
   less three metres, so the country drawn here lies over it and never fights it for the same depth. */
function pristanGround(s     ,x     ,y     ){
 if(x<0)return -25.8;
 if(x<250)return -25.8;
 if(x<650)return -24+2*(x-250)/400;
 if(x<740)return -22+22*(x-650)/90;
 return 0;
}
function riverLevel(s     ){const c=s.channels&&s.channels[0];return c&&isFinite(c.level)?c.level:-27.5;}
function horizonOf(s     ){
 if(s.horizon===false)return null;
 if(s.horizon&&Array.isArray(s.horizon.items))return s.horizon;
 /* Pristan's country, wherever its map is laid: a skirmish on the layout has no scenario of its own */
 if(s.scenario==='pristan'||s.pristanPlace)return pristanHorizon(s);
 return null;
}
/* Pristan's country beyond the map (DESIGN 3.10), laid out once a battle from its seed; every figure EST. */
function pristanHorizon(s     ){
 const W=s.map.w,H=s.map.h,seed=(s.pristanPlace&&s.pristanPlace.seed)||(S.settings&&S.settings.pristan&&S.settings.pristan.seed)||s.operationSeed||1;
 const r=lcg(seed^0x4f2a91),lv=riverLevel(s),I=[];
 const zg=(x     ,y     )=>pristanGround(s,x,y);
 /* the west: the island going on past the edge, the main channel (490 m across, EST for a great river's main channel)
    and the far bank. The island's shore and the far bank's are the channel's own edges: seen from a kilometre and more
    through a near cut of 5 cm, depth is a metre or more coarse, and a bank laid over the water would flicker through it */
 const hw=245,ch=[[-1150,-2300],[-700,-1300],[-430,-500],[-430,-400],[-430,H+400],[-430,H+500],[-700,H+1300],[-1150,H+2300]];
 const shore=(sg     )=>ch.map((p,i)=>{const n=normAt(ch,i);return[p[0]+n[0]*hw*sg,p[1]+n[1]*hw*sg];});
 I.push({k:'river',pts:ch,width:2*hw,z:lv+.05});
 I.push({k:'land',pts:[[0,-200],[-60,-268],[-150,-232],[-430+hw,-150],[-430+hw,H+150],[-150,H+232],[-60,H+268],[0,H+215]],z:-25.8,c:'#68714e'});
 I.push({k:'land',pts:[[0,0],[0,-200],[40,-245],[100,-232],[116,-150],[118,0]],z:-25.8,c:'#68714e'});
 I.push({k:'land',pts:[[0,H],[118,H],[116,H+150],[100,H+232],[40,H+245],[0,H+215]],z:-25.8,c:'#68714e'});
 I.push({k:'river',pts:[[185,0],[182,-140],[130,-290],[0,-390],[-200,-440]],width:130,z:lv+.05});
 I.push({k:'river',pts:[[185,H],[182,H+140],[130,H+290],[0,H+390],[-200,H+440]],width:130,z:lv+.05});
 /* the far bank in bands of field and meadow (last year's stubble, plough, water meadow: EST), each band cut from one
    outline so that none lies over another */
 const far=shore(1).concat([[-2500,H+2200],[-2500,-2200]]),fieldC=['#6f7552','#7a7458','#6a5e49','#73704f','#68704d'];
 for(let y=-2200,k=0;y<H+2200;k++){const y1=Math.min(H+2200,y+380+r()*260);const P=clipY(far,y,y1);if(P.length>=3)I.push({k:'land',pts:P,z:-25.5,c:fieldC[k%fieldC.length]});y=y1;}
 /* willows along both shores of the main channel, along the island's west shore and on its tips; the old channels'
    belts on the far bank; a dark line of pine on the rise beyond (inside the eye's 2.6 km) */
 I.push({k:'belt',pts:[[-30,-240],[-150,-200],[-178,150],[-178,H-150],[-140,H+200],[-40,H+250]],kind:'willow',h:[8,14],gap:9});
 I.push({k:'belt',pts:shore(1).map(p=>[p[0]-14,p[1]]),kind:'willow',h:[9,15],gap:11});
 I.push({k:'belt',pts:[[-1500,-900],[-1250,-300],[-1180,250],[-1300,800],[-1600,1300]],kind:'willow',h:[8,13],gap:14});
 I.push({k:'belt',pts:[[-2100,-1700],[-1980,-400],[-1950,800],[-2050,2300]],kind:'pine',h:[16,24],gap:12});
 for(let k=0;k<6;k++)I.push({k:'grove',x:-900-r()*900,y:-600+r()*2300,r:30+r()*50,n:8+((r()*8)|0),kind:'willow',h:[8,13]});
 /* the village on the far bank, its church white with a green onion dome */
 I.push({k:'houses',x0:-1480,y0:280,x1:-1180,y1:600,n:34,along:'y',z:-25.5});
 I.push({k:'church',x:-1330,y:430,z:-25.5,h:26,c:'#e4e0d6',dome:'#4f7a58'});
 I.push({k:'grove',x:-1320,y:520,r:60,n:14,kind:'mixed',h:[7,11]});
 /* north and south: the lower town going on along the backwater, birches on the bluff, the upper town */
 for(const [sgn,y0] of [[-1,0],[1,H]]){
  const Y=(d     )=>y0+sgn*d,lo=(a     ,b     )=>[Math.min(a,b),Math.max(a,b)];
  I.push({k:'land',x0:250,y0:lo(Y(0),Y(700))[0],x1:650,y1:lo(Y(0),Y(700))[1],z:-24,z1:-22,c:'#6e6a5b'});
  I.push({k:'land',x0:650,y0:lo(Y(0),Y(700))[0],x1:740,y1:lo(Y(0),Y(700))[1],z:-22,z1:0,c:'#666d4c'});
  I.push({k:'land',x0:740,y0:lo(Y(0),Y(700))[0],x1:W,y1:lo(Y(0),Y(700))[1],z:0,c:'#6d6b5e'});
  const [ya,yb]=lo(Y(25),Y(380));
  I.push({k:'houses',x0:270,y0:ya,x1:630,y1:yb,n:70,along:'x'});
  I.push({k:'belt',pts:[[690,Y(10)],[700,Y(300)],[690,Y(650)]],kind:'birch',h:[10,16],gap:7});
  I.push({k:'grove',x:610,y:Y(200),r:45,n:10,kind:'willow',h:[8,12]});
  const [yc,yd]=lo(Y(30),Y(420));
  I.push({k:'houses',x0:770,y0:yc,x1:1180,y1:yd,n:46,along:'y'});
  if(sgn>0)I.push({k:'blocks',x0:1230,y0:yc,x1:1480,y1:yd,n:7,storeys:[5,9],c:'#cfc9b8'});
  else I.push({k:'houses',x0:1200,y0:yc,x1:1480,y1:yd,n:34,along:'y'});
  I.push({k:'belt',pts:[[800,Y(35)],[1460,Y(35)]],kind:'poplar',h:[18,24],gap:16});
 }
 /* the east: the plateau and the town going on; panel blocks, wooden streets, the works and its chimneys, a water tower,
    and far off the power station's chimney with its bands */
 I.push({k:'land',pts:[[W,-700],[W+1500,-700],[W+1500,H+700],[W,H+700]],z:0,c:'#6b6a5f'});
 I.push({k:'houses',x0:W+25,y0:20,x1:W+420,y1:470,n:60,along:'x'});
 I.push({k:'blocks',x0:W+40,y0:540,x1:W+430,y1:H-20,n:10,storeys:[5,9],c:'#d3cdbd'});
 I.push({k:'belt',pts:[[W+20,705],[W+900,705]],kind:'poplar',h:[18,24],gap:14});
 I.push({k:'belt',pts:[[W+20,735],[W+900,735]],kind:'poplar',h:[18,24],gap:14});
 I.push({k:'works',x0:W+600,y0:150,x1:W+1000,y1:460});
 I.push({k:'chimney',x:W+700,y:230,h:75,r:2.2});I.push({k:'chimney',x:W+860,y:250,h:60,r:1.8});
 I.push({k:'watertower',x:W+210,y:500,h:30});
 I.push({k:'chimney',x:W+1700,y:H+250,h:150,r:4,bands:true});
 I.push({k:'houses',x0:W+480,y0:520,x1:W+1100,y1:H+300,n:60,along:'y'});
 return{items:I,seed,own:true};
}
/* each item to the side of the map it lies beyond, by the point of it furthest out */
function sideOf(s     ,it     ){
 const W=s.map.w,H=s.map.h;
 const pts=it.pts?it.pts:it.x0!=null?[[it.x0,it.y0],[it.x1,it.y1],[it.x0,it.y1],[it.x1,it.y0]]:[[it.x,it.y]];
 let cx=0,cy=0;for(const p of pts){cx+=p[0];cy+=p[1];}cx/=pts.length;cy/=pts.length;
 const o     ={w:-cx,e:cx-W,n:-cy,s:cy-H};let best=null,bv=0;
 for(const k in o)if(o[k]>bv){bv=o[k];best=k;}
 return best;
}
function prepareHorizon(s     ){
 const T=tileSize(),key=s.map.w+'x'+s.map.h+':'+T+':'+(s.horizon?(s.horizon.items||[]).length:'p');
 if(HZ.sim===s&&HZ.key===key)return HZ;
 HZ.sim=s;HZ.key=key;HZ.pov={};HZ.sides=null;HZ.count=null;
 const spec=horizonOf(s);if(!spec)return HZ;
 const W=s.map.w,H=s.map.h,sides     ={w:{ax:-1,ay:H/2,items:[]},e:{ax:W+1,ay:H/2,items:[]},n:{ax:W/2,ay:-1,items:[]},s:{ax:W/2,ay:H+1,items:[]}};
 for(const it of spec.items){const k=sideOf(s,it);if(k)sides[k].items.push(it);}
 HZ.sides=sides;
 return HZ;
}
function horizonLayer(box     ,w     ){
 const s=live();if(!s||!horizonOn())return;
 const Z     =prepareHorizon(s);if(!Z.sides)return;
 const whole=box.s===null||box.s===undefined&&box.x0<=0&&box.y0<=0&&box.x1>=s.map.w&&box.y1>=s.map.h;
 for(const k in Z.sides){
  const side     =Z.sides[k];
  if(!side.items.length||!whole&&!w.mine(side.ax,side.ay))continue;
  /* this square holds the side's country: when the view it was last built for and this one differ (the eye's view and
     the map's changing places rebuild only the trees' part of a square), it is asked to be built again whole */
  let to=w;
  if(!whole){const was=Z.pov[k];Z.pov[k]=!!w.pov;
   /* (that call keeps only the trees' segments and discs: the mesh would be thrown away, and is drawn whole when the
      square is built again in a moment, so only the segments and discs are written now) */
   if(was!==undefined&&was!==!!w.pov){GL.statics.touch(side.ax,side.ay,side.ax,side.ay);to=Object.create(w);to.quad=to.tri=()=>{};}}
  if(!w.pov)continue;
  for(const it of side.items)drawHorizon(s,it,to);
 }
}

/* ---- the horizon's things: few vertices, read from far off ---- */
const TREE     ={willow:{trunk:'#5e584d',crown:['#7d8a6a','#6f7c5f','#86916f'],sq:.9,r:[3.5,5.5],ht:.35},
 poplar:{trunk:'#5a5348',crown:['#55663f','#5d6e45','#4e5f3a'],sq:3.2,r:[1.4,2],ht:.12},
 birch:{trunk:'#d6d2c6',crown:['#7a8a52','#6f7f4a','#8a9658'],sq:1.3,r:[2.2,3.2],ht:.4},
 pine:{trunk:'#5a4a3c',crown:['#3e5240','#36493a','#44583f'],sq:1.5,r:[2.5,3.5],ht:.45},
 mixed:{trunk:'#5a5045',crown:['#6a7a50','#5f6f48','#7a8358'],sq:1.05,r:[3,4.5],ht:.35}};
function treeH(s     ,w     ,x     ,y     ,z     ,kind     ,h     ){
 const t=TREE[kind]||TREE.mixed,season=seasonOf(),bare=season!=='summer'&&kind!=='pine';
 const hh=h[0]+(h[1]-h[0])*hx(x,y,401),cr=t.r[0]+(t.r[1]-t.r[0])*hx(x,y,403),g=z;
 w.seg(x,y,g-.3,x,y,g+hh*(1-t.ht*.5),Math.max(.25,hh*.025),1,w.col(t.trunk),SEG_SHADED);
 const c=w.col(bare?(kind==='willow'?'#8c8a6c':'#7a7462'):t.crown[(hx(x,y,405)*3)|0]),cz=g+hh-cr*t.sq*(bare?1.1:1);
 w.disc(x,y,cz,cr*(bare?.85:1),1,bare?w.shade(c,1):c,t.sq,DISC_SHADED);
 if(kind!=='poplar'&&kind!=='pine'&&hx(x,y,407)<.6)w.disc(x+(hx(x,y,409)-.5)*cr,y+(hx(x,y,411)-.5)*cr,cz-cr*.5,cr*.7,1,w.shade(c,.9),t.sq,DISC_SHADED);
}
const zAt=(s     ,it     ,x     ,y     )=>it.z!=null?it.z:pristanGround(s,x,y);
function drawHorizon(s     ,it     ,w     ){
 const M0=w.mat(0);
 switch(it.k){
  case 'land':{
   /* a point on the map's own edge takes the map's ground there, so the country joins the map without a step */
   const c=w.col(it.c||'#6b6a5f'),W=s.map.w,H=s.map.h,e=1e-6;
   const zv=(x     ,y     ,z     )=>Math.abs(x)<e||Math.abs(y)<e||Math.abs(x-W)<e||Math.abs(y-H)<e?w.hAt(Math.min(W-.01,Math.max(.01,x)),Math.min(H-.01,Math.max(.01,y)))+.05:z;
   if(it.pts){const P=it.pts,n=P.length;let cx=0,cy=0;for(const p of P){cx+=p[0];cy+=p[1];}cx/=n;cy/=n;const z=it.z+.1;
    for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];w.tri([cx,cy,z],[a[0],a[1],zv(a[0],a[1],z)],[b[0],b[1],zv(b[0],b[1],z)],[0,0,1],c,M0);}}
   else{const za=it.z+.1,zb=(it.z1!=null?it.z1:it.z)+.1,dz=zb-za,dx=it.x1-it.x0,l=Math.hypot(dx,dz);
    w.quad([it.x0,it.y0,zv(it.x0,it.y0,za)],[it.x1,it.y0,zv(it.x1,it.y0,zb)],[it.x1,it.y1,zv(it.x1,it.y1,zb)],[it.x0,it.y1,zv(it.x0,it.y1,za)],[-dz/l,0,dx/l],c,M0);}
   break;}
  case 'river':{
   /* the water: dark, a little of the sky in it; the water's own shader is the map's rivers' (water.js), not this */
   const P=it.pts,hw=(it.width||100)/2,c=w.col('#56656a');
   for(let i=0;i+1<P.length;i++){
    const a=P[i],b=P[i+1],na=normAt(P,i),nb=normAt(P,i+1);
    w.quad([a[0]+na[0]*hw,a[1]+na[1]*hw,it.z],[b[0]+nb[0]*hw,b[1]+nb[1]*hw,it.z],[b[0]-nb[0]*hw,b[1]-nb[1]*hw,it.z],[a[0]-na[0]*hw,a[1]-na[1]*hw,it.z],[0,0,1],c,M0);
   }
   break;}
  case 'belt':{
   const P=it.pts,gap=it.gap||10,h=it.h||[8,14];
   for(let i=0;i+1<P.length;i++){
    const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.floor(L/gap)),nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L;
    for(let k=0;k<n;k++){const t=(k+hx(a[0]+k,a[1],421))/n,j=(hx(a[0],a[1]+k,423)-.5)*gap*1.4,x=a[0]+(b[0]-a[0])*t+nx*j,y=a[1]+(b[1]-a[1])*t+ny*j;
     if(hx(x,y,425)<.12)continue;treeH(s,w,x,y,zAt(s,it,x,y),it.kind,h);}
   }
   break;}
  case 'grove':{
   for(let k=0;k<(it.n||10);k++){const a=hx(it.x,it.y,431+k)*TAU,d=Math.sqrt(hx(it.x,it.y,451+k))*(it.r||40),x=it.x+Math.cos(a)*d,y=it.y+Math.sin(a)*d;treeH(s,w,x,y,zAt(s,it,x,y),it.kind,it.h||[8,13]);}
   break;}
  case 'houses':{
   /* one-storey log houses with gable roofs, in rows along streets, each in its plot; a few gardens' trees */
   const along=it.along==='y',L0=along?it.y0:it.x0,L1=along?it.y1:it.x1,C0=along?it.x0:it.y0,C1=along?it.x1:it.y1;
   const rows=Math.max(1,Math.floor((C1-C0)/38)),per=Math.max(1,Math.ceil((it.n||20)/rows));
   const walls=['#6e5a45','#7d6a52','#5f6a5c','#6c7a86','#8a7a52','#5c5048'],roofs=['#6f7472','#7a5e4a','#55625a','#8a8c88'];
   for(let i=0;i<rows;i++)for(let k=0;k<per;k++){
    const u=L0+(k+.5)*(L1-L0)/per,cv=C0+(i+.5)*(C1-C0)/rows+(hx(u,i,461)-.5)*6;
    const x=along?cv:u,y=along?u:cv;if(hx(x,y,463)<.15)continue;
    const z=zAt(s,it,x,y),a=along?Math.PI/2:0,wd=7+3*hx(x,y,465),dp=5.5+2*hx(x,y,467);
    house(w,x,y,z,a+(hx(x,y,469)<.5?0:Math.PI/2),wd,dp,2.8,2.6+1.2*hx(x,y,471),w.col(walls[(hx(x,y,473)*walls.length)|0]),w.col(roofs[(hx(x,y,475)*roofs.length)|0]));
    if(hx(x,y,477)<.45){const tx=x+(along?9:0)+(hx(x,y,479)-.5)*4,ty=y+(along?0:9)+(hx(x,y,481)-.5)*4;treeH(s,w,tx,ty,zAt(s,it,tx,ty),'mixed',[5,8]);}
   }
   break;}
  case 'blocks':{
   /* five- and nine-storey panel blocks, 2.8 m a storey, in a yard's rows; flat roofs with their stair heads */
   const n=it.n||6,cols=Math.max(1,Math.round(Math.sqrt(n*(it.x1-it.x0)/(it.y1-it.y0)))),rows=Math.ceil(n/cols);
   for(let k=0;k<n;k++){
    const i=k%cols,j=(k/cols)|0,x=it.x0+(i+.5)*(it.x1-it.x0)/cols,y=it.y0+(j+.5)*(it.y1-it.y0)/rows,z=zAt(s,it,x,y);
    const st=it.storeys||[5,9],nS=hx(x,y,491)<.6?st[0]:st[1],h=nS*2.8,L=60+30*hx(x,y,493),d=12,a=hx(x,y,495)<.5?0:Math.PI/2;
    const c=w.shade(w.col(it.c||'#cfc9b8'),.88+.16*hx(x,y,497)),panels=[7,(hx(x,y,499)*255)|0,1,0];
    penAt(w,x,y,z-.3,a);
    box(-L/2,L/2,-d/2,d/2,0,h+.3,w.shade(c,.8),c,panels);
    for(let e=0;e<Math.round(L/24);e++){const u=-L/2+12+e*24;box(u-2,u+2,-2,2,h+.3,h+3,c,c,MAT.plain);}
   }
   break;}
  case 'church':{
   const z=zAt(s,it,it.x,it.y),c=w.col(it.c||'#e4e0d6'),roof=w.col(it.dome||'#4f7a58');
   house(w,it.x,it.y,z,0,22,12,9,4,c,roof);
   penAt(w,it.x-15,it.y,z,0);
   box(-3.5,3.5,-3.5,3.5,0,it.h||24,c,c,MAT.plain);
   lathe(w,it.x-15,it.y,z+(it.h||24),[[2.6,0],[2.6,3],[2.9,3.6],[3.4,5],[2.6,6.6],[1.2,7.6],[0,8.4]],8,roof);
   w.seg(it.x-15,it.y,z+(it.h||24)+8.2,it.x-15,it.y,z+(it.h||24)+10.6,.18,1,w.col('#c9a74a'),SEG_SHADED);
   w.seg(it.x-15,it.y-.8,z+(it.h||24)+9.8,it.x-15,it.y+.8,z+(it.h||24)+9.8,.15,1,w.col('#c9a74a'),SEG_SHADED);
   lathe(w,it.x+6,it.y,z+13,[[2.4,0],[2.4,2.5],[2.8,3.2],[3.2,4.4],[2.4,5.8],[1.1,6.7],[0,7.4]],8,roof);
   break;}
  case 'chimney':{
   /* a works' chimney, tapering; a power station's in red and white bands (the marking a tall stack carries) */
   const z=zAt(s,it,it.x,it.y),h=it.h||60,r=it.r||2,n=it.bands?7:3;
   for(let k=0;k<n;k++){const z0=z+h*k/n,z1=z+h*(k+1)/n,wd=2*r*(1.35-.5*(k+.5)/n),c=it.bands?(k%2?'#e2ddd2':'#a8402f'):k===n-1?'#4a4642':'#8a7a6a';
    w.seg(it.x,it.y,z0,it.x,it.y,z1,wd,1,w.col(c),SEG_SHADED);}
   break;}
  case 'watertower':{
   /* a water tower: a brick shaft and a steel tank with its cone (EST) */
   const z=zAt(s,it,it.x,it.y),h=it.h||30;
   lathe(w,it.x,it.y,z,[[3,0],[2.6,h-6]],8,w.col('#8f5a44'));
   lathe(w,it.x,it.y,z+h-6,[[2.6,0],[4.6,.6],[4.6,5],[1,7],[0,7.4]],8,w.col('#7c8580'));
   break;}
  case 'works':{
   /* sheds in a row with saw-tooth roofs of corrugated sheet facing north, as works roofs were built for their light */
   const n=3;
   for(let k=0;k<n;k++){
    const x0=it.x0+(it.x1-it.x0)*k/n+8,x1=it.x0+(it.x1-it.x0)*(k+1)/n-8,y0=it.y0+20,y1=it.y1-20,z=zAt(s,it,(x0+x1)/2,(y0+y1)/2),H=9;
    const wall=w.col('#8a6a55'),sheet=w.col('#7f8682');
    penAt(w,(x0+x1)/2,(y0+y1)/2,z,0);
    const hx0=(x1-x0)/2,hy0=(y1-y0)/2;
    box(-hx0,hx0,-hy0,hy0,0,H,wall,wall,MAT.plain,{noTop:true});
    const teeth=Math.max(2,Math.round((y1-y0)/14)),tw=(y1-y0)/teeth,nl=Math.hypot(4,tw);
    /* each tooth's sheet rises toward the north, where its glazing stands upright facing the north's even light */
    for(let t=0;t<teeth;t++){const v0=-hy0+t*tw,v1=v0+tw;
     q4([-hx0,v1,H],[hx0,v1,H],[hx0,v0,H+4],[-hx0,v0,H+4],[0,4/nl,tw/nl],sheet,MAT.sheet);
     q4([-hx0,v0,H],[hx0,v0,H],[hx0,v0,H+4],[-hx0,v0,H+4],[0,-1,0],w.col('#3d4547'),MAT.panes);}
   }
   break;}
 }
}
/* the part of an outline between two lines of y (Sutherland and Hodgman's clip, once against each line) */
function clipY(poly     ,ya     ,yb     ){
 const cut=(P     ,keep     ,y     )=>{const out=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],ia=keep(a[1]),ib=keep(b[1]);
  if(ia)out.push(a);if(ia!==ib){const t=(y-a[1])/(b[1]-a[1]);out.push([a[0]+(b[0]-a[0])*t,y]);}}return out;};
 return cut(cut(poly,(v     )=>v>=ya,ya),(v     )=>v<=yb,yb);
}
/* the unit normal across a polyline at its i-th point (the mean of the legs' normals there) */
function normAt(P     ,i     ){
 const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;
 return[-dy/L,dx/L];
}
/* a house: four walls and a gable roof whose ridge runs along `a`, its eaves 40 cm over the walls */
function house(w     ,x     ,y     ,z     ,a     ,wd     ,dp     ,wallH     ,roofH     ,wall     ,roof     ){
 penAt(w,x,y,z-.2,a);
 const L=wd/2,B=dp/2,e=.4,top=wallH+.2;
 box(-L,L,-B,B,0,top,wall,wall,MAT.plain,{noTop:true});
 const nr=Math.hypot(B+e,roofH);
 q4([-L-e,-B-e,top-.3],[L+e,-B-e,top-.3],[L+e,0,top+roofH],[-L-e,0,top+roofH],[0,-roofH/nr,(B+e)/nr],roof);
 q4([L+e,B+e,top-.3],[-L-e,B+e,top-.3],[-L-e,0,top+roofH],[L+e,0,top+roofH],[0,roofH/nr,(B+e)/nr],roof);
 for(const s of [-1,1])t3([s*L,-B,top],[s*L,B,top],[s*L,0,top+roofH],[s,0,0],wall);
}
/* a round thing turned on a lathe: rings of [radius, height] round (x, y) from z, n sides */
function lathe(w     ,x     ,y     ,z     ,prof     ,n     ,col     ){
 const M0=w.mat(0);
 for(let i=0;i+1<prof.length;i++){
  const [r0,h0]=prof[i],[r1,h1]=prof[i+1],dr=r1-r0,dh=h1-h0,l=Math.hypot(dr,dh)||1;
  for(let k=0;k<n;k++){
   const a0=k/n*TAU,a1=(k+1)/n*TAU,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1),cm=Math.cos((a0+a1)/2),sm=Math.sin((a0+a1)/2);
   const nrm=[cm*dh/l,sm*dh/l,-dr/l];
   if(r1<1e-6)w.tri([x+c0*r0,y+s0*r0,z+h0],[x+c1*r0,y+s1*r0,z+h0],[x,y,z+h1],nrm,col,M0);
   else if(r0<1e-6)w.tri([x,y,z+h0],[x+c1*r1,y+s1*r1,z+h1],[x+c0*r1,y+s0*r1,z+h1],nrm,col,M0);
   else w.quad([x+c0*r0,y+s0*r0,z+h0],[x+c1*r0,y+s1*r0,z+h0],[x+c1*r1,y+s1*r1,z+h1],[x+c0*r1,y+s0*r1,z+h1],nrm,col,M0);
  }
 }
}

GL.statics.add('dress',dressLayer);
GL.statics.add('horizon',horizonLayer);
/* A layer is asked only when its square is built, so a switch turned (the gallery's before and after, a player's
   choice) would show only where something else was built again: once a frame the switches are read, and when one has
   turned, every square is asked again. */
let turned     =null;
if(GL.scene)GL.scene.add('opaque',()=>{
 const M=LM(),k=(M.on!==false)+':'+(M.dress!==false)+':'+(M.horizon!==false)+':'+(M.ground!==false),s=live();
 if(turned!==null&&turned!==k&&s)GL.statics.touch(-1e5,-1e5,s.map.w+1e5,s.map.h+1e5);
 turned=k;
 /* (Town lights 7.332) a board whose lamp has come on or gone out is drawn again, lit or not */
 if(s&&STATE.sim===s&&STATE.lit)for(const e of STATE.lit){const on=lampLit(e.r);if(on!==e.was){e.was=on;GL.statics.touch(e.ax-.5,e.ay-.5,e.ax+.5,e.ay+.5);}}
},'dress switches');

/* What other files and the tests read: the kinds and what each is held to, the state of the sorting (for counts), one
   thing drawn through any writers (the tests' counting `w`), the horizon's list, the country's heights. A file that
   changes the list after the map is built asks for its squares again with touch(record). */
window.CinderDress={KINDS,draw:(r     ,w     )=>{const f=D[r.k];return f?f(r,w):'unknown';},drawHorizon:(it     ,w     )=>drawHorizon(live(),it,w),
 prepare:(s     )=>prepare(s||live()),get state(){return STATE;},get stats(){return stats();},
 horizon:(s     )=>{const h=horizonOf(s||live());return h?h.items:[];},horizonSides:(s     )=>prepareHorizon(s||live()).sides,
 ground:(x     ,y     ,s     )=>pristanGround(s||live(),x,y),
 touch(r     ){
  /* the ground the thing covers: a run's every point (a pipe's pts, a stair's or a wire's ends), else (x, y) to (x2, y2) */
  const P=r.x==null||r.y==null?runOf(r):null;if((r.x==null||r.y==null)&&!P)return;
  const pts=P||[[r.x,r.y],[r.x2!=null?r.x2:r.x,r.y2!=null?r.y2:r.y]];let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(const p of pts){if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1];}
  GL.statics.touch(x0-1,y0-1,x1+1,y1+1);},
 BUDGET:{proud:PROUD,over:OVER,thin:THIN,cut:CUT}};
})();
