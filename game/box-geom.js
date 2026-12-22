/* GENERATED from src/box-geom.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Footing 6.0.1 — a structure as it is drawn, worked out from the box the battle has for it.

   The drawing used to work out its own heights: each corner of a wall on the ground under that corner, a cap 4.5 cm
   outside the wall and 13 cm above it, hedge lumps 6 cm wider than the hedge and up to 15% short of it, a boulder and a
   hedgehog at the ground under their centres whatever the box said. On a slope none of it was what stopped rounds.

   Here every structure is drawn from one thing: its box as the battle has it (seat.js; sim.seatBox, which asks
   nothing of the battle that would change it). Whatever is drawn is the box, or lies inside it:

   masonry   the box, its courses level, and the top 13 cm of it a coping of another colour
   hedge     the box exactly; the lumps along it are shades, not shapes
   timber    the box, planked; the pale roof boards set into its top face, level
   steel     the box
   boulder   the box with its top edges chamfered by 5 cm
   hedgehog  three steel bars inside its box (the battle keeps the solid box)
   tent      a ridge tent inside its box: the walls footed to the box's base, the ridge at its top; the air above the
             eaves either side of the ridge is the one part of a box the drawing leaves empty
   emplacement the box, with its gun rail inside it under the top

   It is plain arithmetic with no drawing in it, so the tests load it headless and hold what is drawn to the battle's
   boxes (test-footing-601.cjs), and gl-world.js draws exactly the parts it is given.

   Pristan 7.10, the look (gl-world.js S.lookModel; off, every part is 7.9's). Still plain arithmetic, still inside what
   it says:
   - shapes: a fixture or a piece of furniture drawn as what it is (a car, a fuel tank, an aircraft's parts, a gondola of
     goods, a bunk) inside its box, through BG.parts(o, b, cutH, {look:true}); the cut-down variant stays the box, cut;
   - soffits: the underside of a raised piece (a lintel, a wing) is drawn, where it showed the backs of its sides;
   - a building's look (b.look, or LOOK_DEFAULTS by its kind) resolved by BG.lookOf; BG.building draws what a building
     has besides its walls (its roof and roof plant, balconies, canopies, cornices, drainpipes, signs) once, from its
     anchor; BG.dress what a wall piece has round its opening (frames, a sill's lip, a shop's fascia, blown glass). Those
     two draw only, and are held to a budget: nothing more than 0.15 m proud of the walls below 2.4 m over the ground,
     where a man would brush against what the battle does not have; above that, anything. */
(function(root){
'use strict';
const BG     ={};
/* The five faces of a level box that can be seen (not its bottom), each four corners [x, y, z, u, v] counter-clockwise
   seen from outside, and its normal: the order gl-world.js has always drawn a box in. u runs along the face from
   (u0x, u0y); v up from zBase, so courses are level wherever the box stands. `bottom` adds the underside last (Pristan
   7.10: a raised piece's soffit), its v the box's foot so that every face's v is still its height. */
BG.faces=function(x0     ,y0     ,z0     ,x1     ,y1     ,z1     ,u0x     ,u0y     ,zBase     ,noTop     ,bottom     ){
 const v0=z0-zBase,v1=z1-zBase,out=[];
 if(!noTop)out.push({n:[0,0,1],p:[[x0,y0,z1,0,0],[x1,y0,z1,0,0],[x1,y1,z1,0,0],[x0,y1,z1,0,0]],top:true});
 out.push({n:[0,-1,0],p:[[x0,y0,z0,x0-u0x,v0],[x1,y0,z0,x1-u0x,v0],[x1,y0,z1,x1-u0x,v1],[x0,y0,z1,x0-u0x,v1]]});
 out.push({n:[0,1,0],p:[[x1,y1,z0,x1-u0x,v0],[x0,y1,z0,x0-u0x,v0],[x0,y1,z1,x0-u0x,v1],[x1,y1,z1,x1-u0x,v1]]});
 out.push({n:[1,0,0],p:[[x1,y0,z0,y0-u0y,v0],[x1,y1,z0,y1-u0y,v0],[x1,y1,z1,y1-u0y,v1],[x1,y0,z1,y0-u0y,v1]]});
 out.push({n:[-1,0,0],p:[[x0,y1,z0,y1-u0y,v0],[x0,y0,z0,y0-u0y,v0],[x0,y0,z1,y0-u0y,v1],[x0,y1,z1,y1-u0y,v1]]});
 if(bottom)out.push({n:[0,0,-1],p:[[x0,y1,z0,0,v0],[x1,y1,z0,0,v0],[x1,y0,z0,0,v0],[x0,y0,z0,0,v0]],bottom:true});
 return out;
};
/* Drawn as something other than a box by another pass: trees and what they leave (gl-world.js glTrees), and furniture
   places-fx.js draws as what it is. */
/* (The sand table 7.406) a log that never was a tree here (a park's, district-gen.ts `cover`) is no tree's to draw: it was
   drawn by nobody, and stopped men and rounds unseen. It is a shape of its own (SHAPES.log). */
BG.notBox=(o     )=>o.fixture==='tree'||o.fixture==='stump'||o.fixture==='log'&&o.treeId!=null;
/* Logs, heaps of rubble and sandbags in full are some 190 faces each, and two kilometres of country has thousands: set, they
   are made plain, of the same size, slope and colours, for a square too small on the screen to show more (gl-world.ts). */
BG.plain=false;
const MASONRY     ={brick:1,concrete:2,sand:3};
/* (Pristan 7.10) the tint stone's courses take over the masonry palette (white is the palette as it is): a grey-ochre,
   as weathered limestone and sandstone are (EST) */
const STONE='#e4d9bf';
/* The parts of standing structure o drawn from its box b. cutH, when given, is the height above its ground the
   structure is cut down to on the map while men inside are being watched (gl-world.js CUT_H): only what is drawn.
   Returns {kind, top, parts}: kind 'box' when the body parts together are the box, 'shape' when the drawing is a shape
   inside it; top is the drawn top (the box's, or the cut). Each part is one of
     {t:'box', x0,y0,z0,x1,y1,z1, paint, top, shade, course, plank, u0x,u0y,zBase, noTop, body}
     {t:'quad', p:[4 points], n, paint}   {t:'tri', p:[3 points], n, paint}
     {t:'seg', a, b, r, minPx, paint, round}
   with paint a name gl-world.js turns into a colour. With opts.look (Pristan 7.10) a part may also carry `c` (its own
   colour, '#rrggbb', over the paint's), `mat` ({id, role, u, v, f}: the material it is drawn in, gl-world.js's words),
   `bottom` (its underside drawn), and a quad's or tri's corners their own [x, y, z, u, v]; and a fixture or a piece of
   furniture with a shape is drawn as it (kind 'shape'). */
BG.parts=function(o     ,b     ,cutH     ,opts     ){
 const x0=b.x-b.w/2,x1=b.x+b.w/2,y0=b.y-b.d/2,y1=b.y+b.d/2,z0=b.z,zTop=b.z+b.h;
 /* The ground the structure's own height is measured from: its top less its height (and less its height above the
    ground, for a raised piece). For a footed box that is the ground at its centre. */
 const zg=zTop-o.h-(o.z||0);
 const z1=cutH>0?Math.min(zTop,zg+cutH):zTop;
 const parts       =[],add=(p     )=>{parts.push(p);return p;};
 if(!(z1>z0))return {kind:'box',top:z1,parts};
 const look=!!(opts&&opts.look),soffit=look&&(o.z||0)>0;
 const box=(ax0     ,ay0     ,az0     ,ax1     ,ay1     ,az1     ,paint     ,extra     )=>add(Object.assign({t:'box',x0:ax0,y0:ay0,z0:az0,x1:ax1,y1:ay1,z1:az1,paint,
  u0x:x0,u0y:y0,zBase:z0,body:true},extra||null));
 let kind='box';
 /* (Pristan 7.10) what it is, drawn as that inside its box; cut down for the watched, it is the box cut, as before */
 if(look&&!(cutH>0)){const sh=BG.shapeOf(o);if(sh&&SHAPES[sh]&&drawShape(sh,o,b,zg,x0,y0,z0,x1,y1,z1,add))return {kind:'shape',top:z1,parts};parts.length=0;}
 if(o.fixture==='hedgehog'){
  /* Three bars, inside the box with their thickness: two crossed diagonals and one across them. */
  kind='shape';const r=.1,lo=zg+.1,hi=Math.min(z1-r,zg+1.6),hx=Math.min(.8,b.w/2-r),hy=Math.min(.6,b.d/2-r),hy2=Math.min(.9,b.d/2-r);
  for(const s of [-1,1])add({t:'seg',a:[b.x-hx,b.y-hy*s,Math.max(z0+r,lo)],b:[b.x+hx,b.y+hy*s,hi],r,minPx:2,paint:'bar',round:true});
  add({t:'seg',a:[b.x,b.y-hy2,Math.max(z0+r,Math.min(hi,zg+.8))],b:[b.x,b.y+hy2,Math.max(z0+r,Math.min(hi,zg+.8))],r,minPx:2,paint:'bar2',round:true});
 }else if(o.fixture==='boulder'){
  /* A block of rock: four sides of different shades, the top pale, its top edges taken off by 5 cm. */
  const c=Math.max(0,Math.min(.05,b.w/4,b.d/4,(z1-z0)/4)),zc=z1-c;
  for(const f of BG.faces(x0,y0,z0,x1,y1,zc,x0,y0,z0,true))add({t:'quad',p:f.p.map((q     )=>[q[0],q[1],q[2]]),n:f.n,paint:'rock'+(parts.length%4),body:true});
  const ix0=x0+c,ix1=x1-c,iy0=y0+c,iy1=y1-c;
  add({t:'quad',p:[[x0,y0,zc],[x1,y0,zc],[ix1,iy0,z1],[ix0,iy0,z1]],n:[0,-.7,.7],paint:'rock0'});
  add({t:'quad',p:[[x1,y1,zc],[x0,y1,zc],[ix0,iy1,z1],[ix1,iy1,z1]],n:[0,.7,.7],paint:'rock1'});
  add({t:'quad',p:[[x1,y0,zc],[x1,y1,zc],[ix1,iy1,z1],[ix1,iy0,z1]],n:[.7,0,.7],paint:'rock2'});
  add({t:'quad',p:[[x0,y1,zc],[x0,y0,zc],[ix0,iy0,z1],[ix0,iy1,z1]],n:[-.7,0,.7],paint:'rock3'});
  add({t:'quad',p:[[ix0,iy0,z1],[ix1,iy0,z1],[ix1,iy1,z1],[ix0,iy1,z1]],n:[0,0,1],paint:'rockTop',body:true});
 }else if(o.material==='canvas'){
  kind='shape';tent(o,b,zg,z0,z1,add);
 }else if(MASONRY[o.material]||look&&o.material==='stone'){
  /* Courses as they were drawn on flat ground: rows about 42 cm, blocks about 80 cm, from the structure's own size.
     (Pristan 7.10, the look) Stone was drawn as timber, with nothing to say what it was: it is masonry in ashlar,
     blocks about 60 by 30 cm (EST), the courses' palette tinted grey-ochre by the part's own colour (c). Without the
     look, stone is still 7.9's timber. */
  const stone=o.material==='stone',long=Math.max(o.w,o.d),rows=Math.ceil(o.h/(stone?.3:.42)),cols=Math.ceil(long/(stone?.6:.8));
  const capH=Math.max(0,Math.min(.13,(z1-z0)/3));
  const course     ={id:stone?2:MASONRY[o.material],bw:long/cols,bh:o.h/rows};
  if(stone)course.ashlar=true;
  /* (The sand table 7.406) a wall that says what it is laid in: its own brick, not the district's blocks */
  if(o.bond){course.bw=o.bond[0];course.bh=o.bond[1];}
  /* (The sand table 7.406) sandbags are laid as bags are: courses a filled bag thick, each bag over the joint of two below
     (the shader's part, gl-core.ts material 3), and along the top a course laid across the wall, every bag its own shape, so
     that the edge men look and shoot over is the bags'. They were a building's blocks under a plank. */
  const sand=o.material==='sand',wide=Math.min(b.w,b.d);let topH=0;
  if(sand){course.bw=long/Math.max(1,Math.round(long/.48));course.bh=o.h/Math.max(1,Math.round(o.h/.155));if(look&&!(cutH>0)&&wide<=1.6&&z1-z0>course.bh*1.6)topH=course.bh;}
  const body=box(x0,y0,z0,x1,y1,z1-(sand&&!(cutH>0)?topH:capH),'masonry',soffit?{course,bottom:true}:{course});
  /* (Lived in) a wall of its own colour (a garden's brick or render: war-battle.js dressTowns) tints its courses */
  if(stone)body.c=STONE;else if(o.tint)body.c=o.tint;
  if(!sand||cutH>0)box(x0,y0,z1-capH,x1,y1,z1,cutH>0?'capCut':'cap',{shadeSide:.92});
  else if(topH){
   kind='shape';const K=Kit(add,o,b,zg,x0,y0,z0,x1,y1,z1),L=K.L,W=K.W,rows=W>.9?2:1,n=Math.max(1,Math.round(L/.3)),zb=K.Z1-topH;
   if(BG.plain){const e=W/2,q=[[-e,zb],[-e*.62,zb+topH*.8],[e*.62,zb+topH*.8],[e,zb]],c=tone('#ffffff',.93);
    for(let k=0;k<3;k++){const a=q[k],d=q[k+1];K.quad([-L/2,a[0],a[1]],[L/2,a[0],a[1]],[L/2,d[0],d[1]],[-L/2,d[0],d[1]],[0,a[1]-d[1],d[0]-a[0]],c,BAG);}
    for(const s of [-1,1])K.quad([s*L/2,q[0][0],q[0][1]],[s*L/2,q[1][0],q[1][1]],[s*L/2,q[2][0],q[2][1]],[s*L/2,q[3][0],q[3][1]],[s,0,0],tone(c,.95),BAG);}
   else for(let r=0;r<rows;r++)for(let i=0;i<n;i++){
    const h=(k        )=>hash2(o.id*17+r*911+i,k),sc=-L/2+(i+.5)*L/n,hs=L/n/2,ta=-W/2+W*r/rows,tb=ta+W/rows,tc=(ta+tb)/2,ht=(tb-ta)/2,top=topH*(1-.13*h(1)),tint=tone('#ffffff',.86+.14*h(2)),lean=(h(3)-.5)*.05;
    /* across the wall: drawn in at its two ends, full in its middle; round over its top */
    const at=(k        ,m        )=>{const e=k===0||k===3?.62:1,a=m/4*Math.PI,c=Math.cos(a),s=Math.sin(a);return [Math.max(-L/2,Math.min(L/2,sc+lean*(k-1.5)+Math.sign(c)*Math.pow(Math.abs(c),.7)*hs*(e<1?.8:1))),tc+[-1,-.62,.62,1][k]*ht,zb+Math.pow(s,.75)*top*e];};
    for(let k=0;k<3;k++)for(let m=0;m<4;m++){const a=(m+.5)/4*Math.PI;K.quad(at(k,m),at(k+1,m),at(k+1,m+1),at(k,m+1),[Math.cos(a)*top,(k-1)*.45*top,Math.sin(a)*hs],tint,BAG);}
    for(const k of [0,3]){const d=k?1:-1;K.quad(at(k,0),at(k,1),at(k,2),at(k,3),[0,d,.25],tone(tint,.9),BAG);K.tri(at(k,0),at(k,3),at(k,4),[0,d,.25],tone(tint,.9),BAG);}
   }
  }
 }else if(o.material==='hedge'){
  /* A hedge: the box, in lumps of shade along it, the top lighter. */
  const n=Math.max(1,Math.round(Math.max(o.w,o.d)/1.2)),along=o.w>=o.d;
  for(let i=0;i<n;i++){
   const a=i/n,e=(i+1)/n;
   box(along?x0+b.w*a:x0,along?y0:y0+b.d*a,z0,along?x0+b.w*e:x1,along?y1:y0+b.d*e,z1,'hedge',{top:'hedgeTop',shade:.85+((i*37)%7)/40});
  }
 }else if(o.material==='steel'){
  box(x0,y0,z0,x1,y1,z1,'steel',soffit?{shadeTop:1.12,bottom:true}:{shadeTop:1.12});
 }else{
  /* Timber (and whatever else): planks along it, and the pale roof boards inset in its top. */
  const long=o.w>=o.d?o.w:o.d,rw=b.w*.45,rd=b.d*.4;
  box(x0,y0,z0,x1,y1,z1,'timber',soffit?{plank:long/3*10,noTop:true,bottom:true}:{plank:long/3*10,noTop:true});
  const ix0=b.x-rw,ix1=b.x+rw,iy0=b.y-rd,iy1=b.y+rd,up=[0,0,1],q=(ax     ,ay     ,bx     ,by     ,paint     ,body     )=>add({t:'quad',p:[[ax,ay,z1],[bx,ay,z1],[bx,by,z1],[ax,by,z1]],n:up,paint,body});
  q(ix0,iy0,ix1,iy1,'roof',true);
  q(x0,y0,x1,iy0,'timber',true);q(x0,iy1,x1,y1,'timber',true);q(x0,iy0,ix0,iy1,'timber',true);q(ix1,iy0,x1,iy1,'timber',true);
 }
 if(o.fixture==='emplacement'&&cutH===undefined)add({t:'seg',a:[b.x-Math.min(1,b.w/2-.04),b.y,z1-.05],b:[b.x+Math.min(1,b.w/2-.04),b.y,z1-.05],r:.04,minPx:3,paint:'rail'});
 return {kind,top:z1,parts};
};
/* A ridge tent (field-medicine.js) inside its box: canvas over a ridge along its long side, the ends closed, the walls
   down to the box's base, and a red cross on each face of the roof. */
function tent(o     ,b     ,zg     ,z0     ,z1     ,add     ){
 const along=b.w>=b.d,L=along?b.w:b.d,Wd=along?b.d:b.w,h=z1-zg;
 const P3=(u     ,v     ,z     )=>along?[b.x+u,b.y+v,z]:[b.x+v,b.y+u,z];
 const eave=Math.min(.55,h*.5),hl=L/2,hw=Wd/2,ze=zg+eave;
 const n1=along?[0,-.7,.7]:[-.7,0,.7],n2=along?[0,.7,.7]:[.7,0,.7];
 add({t:'quad',p:[P3(-hl,-hw,ze),P3(hl,-hw,ze),P3(hl,0,z1),P3(-hl,0,z1)],n:n1,paint:'canvas'});
 add({t:'quad',p:[P3(hl,hw,ze),P3(-hl,hw,ze),P3(-hl,0,z1),P3(hl,0,z1)],n:n2,paint:'canvasShade'});
 add({t:'quad',p:[P3(-hl,-hw,z0),P3(hl,-hw,z0),P3(hl,-hw,ze),P3(-hl,-hw,ze)],n:along?[0,-1,0]:[-1,0,0],paint:'canvas'});
 add({t:'quad',p:[P3(hl,hw,z0),P3(-hl,hw,z0),P3(-hl,hw,ze),P3(hl,hw,ze)],n:along?[0,1,0]:[1,0,0],paint:'canvasShade'});
 for(const s of [-1,1]){
  const n=along?[s,0,0]:[0,s,0];
  add({t:'quad',p:[P3(s*hl,-hw,z0),P3(s*hl,hw,z0),P3(s*hl,hw,ze),P3(s*hl,-hw,ze)],n,paint:'canvasEnd'});
  add({t:'tri',p:[P3(s*hl,-hw,ze),P3(s*hl,hw,ze),P3(s*hl,0,z1)],n,paint:'canvasEnd'});
 }
 /* The cross: a white square and the red bars on it, lifted off the canvas a little, never above the ridge. */
 for(const s of [-1,1]){
  const vz=(v     )=>ze+(z1-ze)*(1-Math.min(1,Math.abs(v)/hw));
  const q=(u0     ,u1     ,v0     ,v1     ,paint     ,lift     )=>{const za=Math.min(z1,vz(v0)+lift),zb=Math.min(z1,vz(v1)+lift);
   add({t:'quad',p:[P3(u0,s*v0,za),P3(u1,s*v0,za),P3(u1,s*v1,zb),P3(u0,s*v1,zb)],n:s<0?n1:n2,paint});};
  const mid=hw*.5,cu=Math.min(.7,hl),cv=Math.min(.7,hw*.5);
  q(-cu,cu,mid-cv,mid+cv,'crossWhite',.02);
  q(-cu*.7,cu*.7,mid-cv*.2,mid+cv*.2,'crossRed',.04);q(-cu*.2,cu*.2,mid-cv*.7,mid+cv*.7,'crossRed',.04);
 }
}
/* Every point a part reaches (a bar with its thickness), for the tests. */
BG.extent=function(p     ){
 if(p.t==='box')return[[p.x0,p.y0,p.z0],[p.x1,p.y1,p.z1]];
 if(p.t==='seg'){const r=p.r;return[[Math.min(p.a[0],p.b[0])-r,Math.min(p.a[1],p.b[1])-r,Math.min(p.a[2],p.b[2])-r],[Math.max(p.a[0],p.b[0])+r,Math.max(p.a[1],p.b[1])+r,Math.max(p.a[2],p.b[2])+r]];}
 let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(const q of p.p)for(let k=0;k<3;k++){if(q[k]<lo[k])lo[k]=q[k];if(q[k]>hi[k])hi[k]=q[k];}
 return[lo,hi];
};

/* ==================================================================================================================
   Pristan 7.10 — SHAPES: a fixture or a piece of furniture drawn as what it is, inside the box the battle has for it.

   The battle keeps one box for a car, a tank of kerosene or a gondola of tins, and that box is what stops a round and an
   eye; so whatever a shape draws lies inside it (the writer below holds every corner in, whatever its arithmetic says),
   and where the shape is smaller than its box the box's own air is the one thing the picture leaves out, as a tent's
   is. Budgets (performance critic, 3.12): a car about 300 vertices, a fence no more than 60 a 2.5 m panel; nothing is a
   box a picket. Colours are EST: what such things are painted in a Line town.
   ================================================================================================================== */
const TAU=Math.PI*2,EPS=1e-6;
/* (Over the top 7.393) a parked car's shape, shared with the battle (car-shape.ts) */
const CAR     =(root       ).CinderCarShape||(typeof require==='function'?require('./car-shape.js'):null);
/* a repeatable number in [0, 1) from two integers: a building's palette, a car's paint, a gondola's goods */
function hash2(a     ,b     ){let h=Math.imul((a|0)^0x27d4eb2d,0x165667b1)^Math.imul((b|0)+0x3c6ef372,0x85ebca77);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;h=Math.imul(h,0x297a2d39);h^=h>>>15;return(h>>>0)/4294967296;}
BG.hash=hash2;
const pick=(v     ,h     )=>Array.isArray(v)?v[Math.min(v.length-1,Math.floor(h*v.length))]:v;
/* a colour lighter or darker by k (1 is itself) */
function tone(c     ,k     ){const n=parseInt(c.slice(1,7),16),f=(v     )=>Math.max(0,Math.min(255,Math.round(v*k))).toString(16).padStart(2,'0');return '#'+f(n>>16)+f((n>>8)&255)+f(n&255);}
BG.tone=tone;
/* The writer of shapes: the box's own frame (s along its longer side, t across, z up from the ground under it), and
   boxes, quads, prisms, tubes and lofts in it. */
function Kit(add     ,o     ,b     ,zg     ,x0     ,y0     ,z0     ,x1     ,y1     ,z1     ){
 const along=b.w>=b.d,cx=b.x,cy=b.y,L=along?b.w:b.d,W=along?b.d:b.w;
 const kx=(v     )=>v<x0?x0:v>x1?x1:v,ky=(v     )=>v<y0?y0:v>y1?y1:v,kz=(v     )=>v<z0?z0:v>z1?z1:v;
 const P     =(s     ,t     ,z     ,u     ,v     )=>{const q=[kx(along?cx+s:cx+t),ky(along?cy+t:cy+s),kz(zg+z)];if(u!==undefined)q.push(u,v);return q;};
 const N     =(ns     ,nt     ,nz     )=>{const l=Math.hypot(ns,nt,nz)||1;return along?[ns/l,nt/l,nz/l]:[nt/l,ns/l,nz/l];};
 const K={along,L,W,H:z1-zg,Z0:z0-zg,Z1:z1-zg,P,N,
  box(s0     ,t0     ,za     ,s1     ,t1     ,zb     ,c     ,mat     ,extra     ){
   const X0=along?cx+s0:cx+t0,X1=along?cx+s1:cx+t1,Y0=along?cy+t0:cy+s0,Y1=along?cy+t1:cy+s1;
   const ax0=kx(Math.min(X0,X1)),ax1=kx(Math.max(X0,X1)),ay0=ky(Math.min(Y0,Y1)),ay1=ky(Math.max(Y0,Y1)),az0=kz(zg+Math.min(za,zb)),az1=kz(zg+Math.max(za,zb));
   if(!(ax1-ax0>EPS&&ay1-ay0>EPS&&az1-az0>EPS))return null;
   return add(Object.assign({t:'box',x0:ax0,y0:ay0,z0:az0,x1:ax1,y1:ay1,z1:az1,paint:'shape',c,mat,u0x:ax0,u0y:ay0,zBase:az0},extra||null));
  },
  quad(a     ,q     ,c     ,d     ,n     ,col     ,mat     ){return add({t:'quad',p:[P(...a),P(...q),P(...c),P(...d)],n:N(...n),paint:'shape',c:col,mat});},
  tri(a     ,q     ,c     ,n     ,col     ,mat     ){return add({t:'tri',p:[P(...a),P(...q),P(...c)],n:N(...n),paint:'shape',c:col,mat});},
  /* a prism standing up, n sides of radius r round (s, t) from za to zb (r2 at its top); its top closed when cap */
  cyl(s     ,t     ,za     ,zb     ,r     ,n     ,col     ,mat     ,cap     ,r2     ,capCol     ){
   const rt=r2==null?r:r2,sl=(r-rt)/Math.max(EPS,zb-za);
   for(let i=0;i<n;i++){const a=i/n*TAU,e=(i+1)/n*TAU,m=(a+e)/2;
    K.quad([s+Math.cos(a)*r,t+Math.sin(a)*r,za],[s+Math.cos(e)*r,t+Math.sin(e)*r,za],[s+Math.cos(e)*rt,t+Math.sin(e)*rt,zb],[s+Math.cos(a)*rt,t+Math.sin(a)*rt,zb],[Math.cos(m),Math.sin(m),sl],col,mat);}
   if(cap&&rt>EPS)for(let i=1;i<n-1;i++)K.tri([s+rt,t,zb],[s+Math.cos(i/n*TAU)*rt,t+Math.sin(i/n*TAU)*rt,zb],[s+Math.cos((i+1)/n*TAU)*rt,t+Math.sin((i+1)/n*TAU)*rt,zb],[0,0,1],capCol||col,mat);
  },
  /* a tube lying along s ('s') or across it ('t') from a0 to a1, its axis at p (the other ground coordinate) and zc,
     r wide and rz high, n sides; its ends closed when caps */
  tube(axis     ,a0     ,a1     ,p     ,zc     ,r     ,n     ,col     ,mat     ,caps     ,rz     ,capCol     ){
   const ry=rz==null?r:rz;
   const at=(a     ,g     )=>{const q=p+Math.cos(g)*r,z=zc+Math.sin(g)*ry;return axis==='s'?[a,q,z]:[q,a,z];};
   const nn=(g     )=>axis==='s'?[0,Math.cos(g)*ry,Math.sin(g)*r]:[Math.cos(g)*ry,0,Math.sin(g)*r];
   for(let i=0;i<n;i++){const a=i/n*TAU,e=(i+1)/n*TAU;K.quad(at(a0,a),at(a1,a),at(a1,e),at(a0,e),nn((a+e)/2),col,mat);}
   if(caps)for(const [a,sg] of caps===1?[[a1,1]]:[[a0,-1],[a1,1]])for(let i=1;i<n-1;i++)K.tri(at(a,0),at(a,i/n*TAU),at(a,(i+1)/n*TAU),axis==='s'?[sg,0,0]:[0,sg,0],capCol||col,mat);
  },
  /* sections along s, [s, zc, half-width, half-height] each, joined by n-sided ellipses; col(g) the colour round it. A
     section may have a fifth number, how far its middle lies to one side; and bump(k, i), how rough it is there */
  loft(sec     ,n     ,col     ,mat      ,bump      ){
   for(let k=0;k+1<sec.length;k++){const A=sec[k],Q=sec[k+1];
    for(let i=0;i<n;i++){const a=i/n*TAU,e=(i+1)/n*TAU,m=(a+e)/2,pa=(S     ,g     )=>{const r=bump?bump(S===A?k:k+1,g===a?i:(i+1)%n):1;return[S[0],(S[4]||0)+Math.cos(g)*S[2]*r,S[1]+Math.sin(g)*S[3]*r];};
     const hw=Math.max(A[2],Q[2],EPS),hh=Math.max(A[3],Q[3],EPS);
     const cc=typeof col==='function'?col(m,k,i):col;if(cc!=null)K.quad(pa(A,a),pa(Q,a),pa(Q,e),pa(A,e),[0,Math.cos(m)*hh,Math.sin(m)*hw],cc,mat);}   // (no colour: a face nobody can see)
   }
  }
 };
 return K;
}
/* materials a shape asks for (gl-world.js turns them into words): painted steel with glints, corrugated sheet (its rib
   pitch in cm, the ribs across when f has bit 1), glass (its seed, lit share), planks (their spacing in decimetres) */
const STEEL={id:5},GLASS={id:12,u:3,v:0,f:2},GLASS0={id:12,u:7,v:0,f:0},SHEETV={id:11,u:7.6},SHEETH={id:11,u:7.6,f:2};
const PLANK=(d     )=>({id:4,u:d*10});
/* a sandbag drawn as itself: the palette's cloth with no courses on it */
const BAG={id:3};
const DARK='#26292b',TYRE='#1c1e1f',HUB='#5d6164',RAIL='#4d5559',STEELC='#7b8388';
/* a block's balcony fronts (EST): sheet and panel in the pale greys, a faded green or blue, a rust-brown, the odd white */
const BALCONY=['#c9c4b6','#b3b7ae','#a9b1a8','#8e9aa3','#9a8c74','#d8d6cf','#7f8d84'];
/* The cars of a Line town (EST): the greys, a faded navy, a maroon, a white, a bottle green, a beige, a gunmetal. */
const CAR_COLOURS=['#6d7378','#8a8f93','#394658','#5b2e2a','#d9d8d2','#2f3d33','#8c7b5a','#4a4f57'];
const CONTAINER_COLOURS=['#6c7a78','#7b6f5f','#5f6e7e','#8b3e2f','#3f5a4a','#9a7b3c'];
/* which way it faces along its long side: o.face ('n','s','e','w'), or its id */
function faceSign(o     ,along     ,k     ){
 const f=o.face;if(f)return along?(f==='e'?1:f==='w'?-1:k):(f==='s'?1:f==='n'?-1:k);
 if(typeof o.facing==='number'){const c=Math.cos(o.facing),s=Math.sin(o.facing);return along?(c>=0?1:-1):(s>=0?1:-1);}
 return k;
}
/* an aircraft's part, by o.part (airfield.js), or by its box where that is not set */
function acPart(o     ){
 if(o.part)return o.part;
 if(o.wing)return 'wing';
 if(o.w<.6&&o.d>1.5)return 'fin';
 if(o.h<=.45)return 'stab';
 if(o.w<2.2&&o.d<6)return 'engine';
 return 'fuselage';
}
/* a livery (EST): the Line's air force grey-green with a pale belly, or a civil white over grey with a blue cheat line */
function livery(o     ){
 const civil=o.livery==='civil',base=o.tint||(civil?'#e6e6e1':'#7b8276');
 return (g     )=>{const s=Math.sin(g);return s>.55?base:s>-.25?(civil&&Math.abs(s)<.25?'#3c5f8c':tone(base,.94)):(civil?'#a7abae':tone(base,1.18));};
}
const FURN     ={table:'table','low table':'table',desk:'desk',counter:'counter',checkout:'checkout',sideboard:'counter',cabinet:'cabinet',
 chest:'counter',washer:'counter','food counter':'counter','camera wall':'cabinet',display:'display',shelving:'shelves',shelves:'shelves',
 bookcase:'shelves',racking:'shelves',gondola:'shelves',bed:'bed',bunk:'bunk',sofa:'sofa',armchair:'sofa',seats:'seats',bench:'bench',
 pew:'seats',wardrobe:'cabinet',rail:'rail',kiosk:'kiosk',pillar:'pillar',planter:'planter',fountain:'fountain',bath:'bath',
 'coat stand':'pole',bin:'counter',bins:'bins',car:'car',shed:'shed',stove:'stove',locker:'cabinet',rack:'rack',
 /* build-kit.js's own */
 barrel:'barrel',crates:'crates',machine:'machine',pallet:'pallet',radio:'machine',safe:'safe',stand:'stand',stall:'counter'};
BG.FURN=FURN;
const SHAPES     ={
 /* (Bare slopes 7.301) a block of rock as it lies, where a boulder was a box with its top edges taken off: rings of a
    squarish round (its joints' faces, worn at the edges), widest a little below its middle, its foot down to the box's
    base (the lowest ground under it) and its top a crown a little off its middle. In the crags' own grey (gl-core.ts
    ground kind 20: (.46, .45, .42), stains, lichen), each face a shade of its own, the faces turned up paler and those
    turned down darker; lichen on the tops of some. Inside its box, which is the battle's. Off with the mountain's
    stones (S.mountainStonesModel.on false): the box, as before. */
 boulder(K     ,o     ){
  const SIMC=(root       ).CinderSim,MS=SIMC&&SIMC.Simulation&&SIMC.Simulation.mountainStonesModel;
  if(!MS||!MS.on)return false;
  const id=o.id|0,L=K.L/2,W=K.W/2,H=K.H,Z0=K.Z0,n=8,rot=hash2(id,977)*TAU/n;
  if(!(H>.05))return false;
  /* the rings, foot to top: [height over the ground at its middle, how far out] */
  const rings=[[Z0,.84],[H*.2,.97],[H*.55,1],[H*.84,.8]];
  const base=['#77756d','#6c6a63','#817f77','#73716a'][Math.floor(hash2(id,5)*4)];
  const pt=(r        ,i        )=>{
   const t=rot+i/n*TAU,c=Math.cos(t),s=Math.sin(t),e=.55;   // |cos|^e: a round with square shoulders, as a jointed block
   const k=rings[r][1]*(.82+.18*hash2(id*7+r,i)),zj=r===3?(hash2(id*13,i)-.5)*H*.12:0;
   return [Math.sign(c)*Math.pow(Math.abs(c),e)*L*k,Math.sign(s)*Math.pow(Math.abs(s),e)*W*k,rings[r][0]+zj];
  };
  const P=rings.map((_     ,r        )=>{const a=[];for(let i=0;i<n;i++)a.push(pt(r,i));return a;});
  const cross=(a     ,b     ,c     )=>{const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];return [uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx];};
  const shade=(nz        ,j        )=>tone(base,(.86+.12*hash2(id+j,31))*(nz>.6?1.12:nz<-.1?.8:1));
  for(let r=0;r<3;r++)for(let i=0;i<n;i++){
   const a=P[r][i],b=P[r][(i+1)%n],c=P[r+1][(i+1)%n],d=P[r+1][i],nn=cross(a,b,d),l=Math.hypot(nn[0],nn[1],nn[2])||1;
   K.quad(a,b,c,d,nn,shade(nn[2]/l,r*n+i));
  }
  const crown=[(hash2(id,41)-.5)*L*.3,(hash2(id,43)-.5)*W*.3,H],lichen=hash2(id,47)<.4;
  for(let i=0;i<n;i++){const a=P[3][i],b=P[3][(i+1)%n];K.tri(a,b,crown,cross(a,b,crown),lichen&&hash2(id,i+60)<.35?'#85875c':shade(1,40+i));}
 },
 /* (Bare slopes 7.301) a stretch of dry-stone wall (the old sangars' walls, mountain-stones.ts): courses of the hill's
    own stone about a hand and a half high, each stone its own shade and a little proud of or back from its neighbours,
    each course's joints over the middle of the stones below it, the courses stepping in as they rise (a dry wall is
    built battered, wider at its foot, to stand without mortar), the top course broken where stones have come off it
    and lichen on some of those left. Stone only: anything else with the fixture is drawn as before. */
 drystone(K     ,o     ){
  if(o.material!=='stone')return false;
  const id=o.id|0,L=K.L,W=K.W,H=K.H,Z0=K.Z0;
  if(!(H>.1&&L>.3))return false;
  const nc=Math.max(2,Math.round((H-Z0)/.24)),base=['#7a786f','#6e6c64','#84827a','#75736b'];
  /* a stone: its top and its four sides (its foot sits on the stone below), each face lit its own way, as the blocks'
     faces are (a box part's top drew near black on the open hill) */
  const stone=(s0        ,t0        ,z0        ,s1        ,t1        ,z1        ,c        ,topC        )=>{
   K.quad([s0,t0,z1],[s1,t0,z1],[s1,t1,z1],[s0,t1,z1],[0,0,1],topC);
   K.quad([s0,t0,z0],[s1,t0,z0],[s1,t0,z1],[s0,t0,z1],[0,-1,0],c);
   K.quad([s1,t1,z0],[s0,t1,z0],[s0,t1,z1],[s1,t1,z1],[0,1,0],c);
   K.quad([s0,t1,z0],[s0,t0,z0],[s0,t0,z1],[s0,t1,z1],[-1,0,0],tone(c,.92));
   K.quad([s1,t0,z0],[s1,t1,z0],[s1,t1,z1],[s1,t0,z1],[1,0,0],tone(c,.92));
  };
  for(let k=0;k<nc;k++){
   const za=Z0+(H-Z0)*k/nc,zb=Z0+(H-Z0)*(k+1)/nc,w=W*(1-.24*k/Math.max(1,nc-1))/2,top=k===nc-1;
   for(let j=0,s0=-L/2;s0<L/2-.02;j++){
    /* a course's first stone short every other course, so its joints fall over the stones below */
    const len=(k&1)&&j===0?.14+hash2(id,k*31)*.18:.3+hash2(id*3+k,j)*.3,s1=Math.min(L/2,s0+len);
    if(!(top&&hash2(id*5+k,j)<.28)){   // else a stone come off the top
     const p=(hash2(id*7+k,j)-.5)*.05,c=tone(base[Math.floor(hash2(id+k,j*3)*4)],.88+.18*hash2(id*11+k,j));
     stone(s0,-w-p,za,s1,w+p,top?zb-hash2(id*13+k,j)*.07:zb,c,top&&hash2(id*17+k,j)<.3?'#878a62':tone(c,1.1));
    }
    s0=s1;
   }
  }
 },
 /* (The sand table 7.406) a trunk lying along its box: round, swelling at its butt to where the roots were, thinner at its
    top end and not quite straight; its bark in long furrows, mossed here and there where it lies uppermost; its ends sawn,
    pale inside the bark; and the stubs of two boughs, which reach the sides of the box it stops a round with */
 log(K     ,o     ){
  const id=o.id|0,L=K.L,rw=K.W/2,rh=K.H/2,f=hash2(id,3)<.5?1:-1,n=BG.plain?7:14,m=BG.plain?1:Math.max(3,Math.min(8,Math.round(L/.9))),bark=o.tint||['#6b5b49','#74654f','#625444'][Math.floor(hash2(id,5)*3)],end='#c3a577';
  if(!(L>.4&&rw>.04&&rh>.04))return false;
  const r0=Math.min(rw,rh*1.14),lie=(rw-r0*.86)*(hash2(id,7)<.5?1:-1),sec       =[];
  for(let k=0;k<=m;k++){const u=k/m,q=.93-.15*u+.07*Math.max(0,1-u*4.5);sec.push([f*(u-.5)*L,rh*q,r0*q,rh*q,k&&k<m?lie*Math.sin(u*Math.PI)*.8:0]);}
  const bump=(k        ,i        )=>k===0||k===m?1:.95+.05*hash2(id*3+k,i)+(i&1?0:-.022);
  K.loft(sec,n,(g        ,k        ,i        )=>{const s=Math.sin(g),moss=s>.35&&hash2(id*5+k,i)<.3;if(s<-.72)return null;return tone(moss?'#6a6c45':bark,(.8+.36*hash2(id,i*13+5))*(.94+.12*hash2(id+k,i))*(s<-.45?.74:1));},null,bump);
  for(const S of [sec[0],sec[m]]){const d=Math.sign(S[0])||1,at=(g        ,k        )=>[S[0],Math.cos(g)*S[2]*k,S[1]+Math.sin(g)*S[3]*k];
   const r=BG.plain?1:.88;for(let i=0;i<n;i++){const a=i/n*TAU,e=(i+1)/n*TAU;if(r<1)K.quad(at(a,1),at(e,1),at(e,r),at(a,r),[d,0,0],tone(bark,.8));K.tri([S[0],0,S[1]],at(a,r),at(e,r),[d,0,0],tone(end,i%5===2?.8:.95+.1*hash2(id+i,9)));}}
  if(!BG.plain)for(let j=0;j<2;j++){const s=(hash2(id,31+j)-.5)*L*.7,r=Math.max(.035,r0*(.17+.12*hash2(id,41+j))),sg=j?1:-1,z=rh*(1.05+.4*hash2(id,51+j));K.tube('t',sg*r0*.5,sg*rw,s,z,r,8,tone(bark,.92),null,1,null,end);}
 },
 /* (The sand table 7.406) a heap of a building come down, where it was drawn as one tidy block of new masonry: a mound of the
    fine stuff, and on it, from its foot to its crown, lumps of wall and floor lying as they fell, loose bricks, and out of concrete the
    bars that were in it; its height over its middle.
    Every corner is kept inside its box, which is the battle's: what stops a round is what is seen to. */
 rubble(K     ,o     ){
  const id=o.id|0,L=K.L/2,W=K.W/2,H=K.H,Z0=K.Z0,n=BG.plain?8:12,brick=o.material==='brick';
  if(!(H>.2&&L>.3&&W>.2))return false;
  const cols=o.tint?[o.tint]:brick?['#8c5f50','#7f5548','#966b5c','#8a857b']:['#98938a','#878279','#a29d92','#86665a'],fine=o.tint||(brick?'#85695c':'#8b857a');
  const within=(p          )=>[Math.max(-L,Math.min(L,p[0])),Math.max(-W,Math.min(W,p[1])),Math.max(Z0,Math.min(H,p[2]))];
  const ring=(r        ,k        ,z        )=>{const l=[];for(let i=0;i<n;i++){const t=i/n*TAU,c=Math.cos(t),s=Math.sin(t),q=k*(.86+.14*hash2(id*7+r,i));l.push(within([Math.sign(c)*Math.pow(Math.abs(c),.6)*L*q,Math.sign(s)*Math.pow(Math.abs(s),.6)*W*q,z+(r?(hash2(id*5+r,i)-.5)*H*.14:0)]));}return l;};
  /* the fine stuff's own slope: how high it stands so far out from the middle (1 at its foot), and its rings laid by it */
  const SL=BG.plain?[[1,0],[.86,.27],[.5,.61],[0,.88]]:[[1,0],[.84,.2],[.5,.5],[0,.66]],up=(q        )=>{for(let k=1;k<SL.length;k++)if(q>=SL[k][0]){const a=SL[k-1],b=SL[k];return H*(b[1]+(a[1]-b[1])*(q-b[0])/(a[0]-b[0]));}return H*.66;};
  const R=[ring(0,1,Z0),ring(1,SL[1][0],H*SL[1][1]),ring(2,SL[2][0],H*SL[2][1])],top=[0,0,H*SL[3][1]];
  const face=(a          ,b          ,c          )=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],m=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];return m[2]<0?[-m[0],-m[1],-m[2]]:m;};
  for(let r=0;r<2;r++)for(let i=0;i<n;i++){const j=(i+1)%n;K.quad(R[r][i],R[r][j],R[r+1][j],R[r+1][i],face(R[r][i],R[r][j],R[r+1][i]),tone(BG.plain&&(i+r)%3?cols[(i*5+r+id)%cols.length]:fine,.84+.2*hash2(id+r,i+9)));}
  for(let i=0;i<n;i++)K.tri(R[2][i],R[2][(i+1)%n],top,face(R[2][i],R[2][(i+1)%n],top),tone(BG.plain&&i%3?cols[(i*3+id)%cols.length]:fine,.98+.14*hash2(id,i+70)));
  if(BG.plain)return;
  /* lumps, one to each turn of a sunflower's seeds so that they lie all over it: each on the slope where it lies, leaning as
     the slope does and as it fell; every third is a brick or a half of one. The first is a slab leaning up out of the crown, and says how high */
  const m=Math.max(12,Math.min(38,Math.round(12+L*W*13)));
  for(let j=0;j<m;j++){
   const h=(k        )=>hash2(id*31+j,k),r=j?Math.sqrt((j+.4)/m):0,t=j*2.39996+h(1)*.7,bit=j%3===2,big=1-.4*r*h(2),a=!j?(H*.23-.05)/Math.sin(.62+.5*h(7)):bit?.1+.03*h(3):Math.min(L*.6,(.17+.25*h(3))*big),b=bit?.05+.02*h(4):Math.min(W*.7,a*(.5+.45*h(4))),c=bit?.035:.05+.09*h(5)*big;
   const q=.95*r,x=Math.cos(t)*L*q,y=Math.sin(t)*W*q,yaw=h(6)*TAU,down=Math.cos(yaw-Math.atan2(y,x)),slope=j?Math.atan2(up(Math.max(0,q-.12))-up(Math.min(1,q+.12)),.24*Math.hypot(Math.cos(t)*L,Math.sin(t)*W)):0;
   const tilt=j?-down*slope*.8+(h(7)-.5)*.75:.62+.5*h(7),z=j?up(q)+c*(.3+.5*h(9)):H*.77;
   const cy=Math.cos(yaw),sy=Math.sin(yaw),ct=Math.cos(tilt),st=Math.sin(tilt),X=[cy*ct,sy*ct,st],Y=[-sy,cy,0],Z=[-cy*st,-sy*st,ct],col=cols[Math.floor(h(8)*cols.length)];
   const P=(i        ,k        ,q        )=>within([x+X[0]*a*i+Y[0]*b*k+Z[0]*c*q,y+X[1]*a*i+Y[1]*b*k+Z[1]*c*q,z+X[2]*a*i+Z[2]*c*q]);
   K.quad(P(-1,-1,1),P(1,-1,1),P(1,1,1),P(-1,1,1),Z,tone(col,1.1));
   K.quad(P(-1,-1,-1),P(1,-1,-1),P(1,-1,1),P(-1,-1,1),[-Y[0],-Y[1],0],tone(col,.9));K.quad(P(-1,1,-1),P(1,1,-1),P(1,1,1),P(-1,1,1),Y,tone(col,.94));
   K.quad(P(1,-1,-1),P(1,1,-1),P(1,1,1),P(1,-1,1),X,tone(col,.86));K.quad(P(-1,-1,-1),P(-1,1,-1),P(-1,1,1),P(-1,-1,1),[-X[0],-X[1],-X[2]],tone(col,.82));
  }
  /* what was in the wall: bars bent out of concrete, or a joist's end out of brick */
  for(let j=0;j<(brick?1:3);j++){const h=(k        )=>hash2(id*17+j,k+90),t=h(1)*TAU,q=.25+.5*h(2),x=Math.cos(t)*L*q,y=Math.sin(t)*W*q,z=up(q),l=(brick?.7:.35)+.45*h(3),w=brick?.05:.011,e=[x+Math.cos(t+h(4)-.5)*l*.8,y+Math.sin(t+h(4)-.5)*l*.8,z+l*(brick?.12:.5+.3*h(5))],c=brick?'#6f5b45':'#6d4a38';
   const dx=e[0]-x,dy=e[1]-y,d=Math.hypot(dx,dy)||1,px=-dy/d*w,py=dx/d*w,A=(p          ,i        ,k        )=>within([p[0]+px*i,p[1]+py*i,p[2]+w*k]),s=[x,y,z];
   K.quad(A(s,-1,1),A(e,-1,1),A(e,1,1),A(s,1,1),[0,0,1],tone(c,1.1));K.quad(A(s,-1,-1),A(e,-1,-1),A(e,-1,1),A(s,-1,1),[-px,-py,0],c);K.quad(A(s,1,-1),A(e,1,-1),A(e,1,1),A(s,1,1),[px,py,0],tone(c,.9));K.quad(A(e,-1,-1),A(e,1,-1),A(e,1,1),A(e,-1,1),[dx,dy,.3*d],tone(c,.8));}
 },
 car(K     ,o     ){
  /* (Over the top 7.393) its shape is car-shape.ts's, which the battle reads for where a man goes over it: the waist, the
     screens and the roof are where his hands and feet go; its front is its own (the battle's engine end) */
  const L=K.L,W=K.W,H=K.H,f=CAR.faceSign(o,K.along,CAR.hash2(o.id,7)<.5?1:-1),col=o.tint||CAR_COLOURS[Math.floor(hash2(o.id,3)*CAR_COLOURS.length)];
  const C=CAR.dims(L,W,H,f),r=Math.min(.33,H*.23),tw=Math.min(.22,W*.13),ws=L*.32,zs=r*.6,zw=C.zw;
  K.box(-L/2+.04,-W/2+.03,zs,L/2-.04,W/2-.03,zw,col);
  /* the glasshouse: the roof set back, the screens sloping to it (local s mirrored by f, so its front is +f) */
  const sF=C.sF,sT=C.sT,sR=C.sR,sB=C.sB,wb=C.wb,wt=C.wt,nz1=Math.abs(sF-sT),nz2=Math.abs(sB-sR);
  K.quad([sF,-wb,zw],[sF,wb,zw],[sT,wt,H],[sT,-wt,H],[f*(H-zw),0,nz1],DARK,GLASS0);
  K.quad([sT,-wt,H],[sT,wt,H],[sR,wt,H],[sR,-wt,H],[0,0,1],col);
  K.quad([sR,-wt,H],[sR,wt,H],[sB,wb,zw],[sB,-wb,zw],[-f*(H-zw),0,nz2],DARK,GLASS0);
  for(const sg of [-1,1])K.quad([sF,sg*wb,zw],[sB,sg*wb,zw],[sR,sg*wt,H],[sT,sg*wt,H],[0,sg*(H-zw),.13],DARK,GLASS0);
  /* the lamps: pale at the front, red at the back */
  for(const sg of [-1,1]){K.quad([f*(L/2-.035),sg*(W/2-.35),zw-.18],[f*(L/2-.035),sg*(W/2-.12),zw-.18],[f*(L/2-.035),sg*(W/2-.12),zw-.06],[f*(L/2-.035),sg*(W/2-.35),zw-.06],[f,0,0],'#e9e4c8');
   K.quad([-f*(L/2-.035),sg*(W/2-.35),zw-.16],[-f*(L/2-.035),sg*(W/2-.12),zw-.16],[-f*(L/2-.035),sg*(W/2-.12),zw-.06],[-f*(L/2-.035),sg*(W/2-.35),zw-.06],[-f,0,0],'#8e2a22');}
  for(const s of [-ws,ws])for(const sg of [-1,1])K.tube('t',sg*(W/2-tw),sg*W/2,s,r,r,6,TYRE,null,1,null,HUB);
 },
 'fuel tank'(K     ,o     ){
  const R=Math.min(K.L,K.W)/2,r=R-.75,H=K.H,rise=r*.09,col=o.tint||'#c8cac4';
  K.cyl(0,0,0,H-rise,r,24,col,STEEL);
  K.cyl(0,0,H-rise,H,r,24,tone(col,.94),STEEL,true,r*.07);
  K.cyl(0,0,H-rise,H-rise+.12,r+.15,24,RAIL,null);
  /* the stair round it: treads on a helix a third of the way round, a rail beside them */
  const n=Math.max(8,Math.round((H-rise)/.45)),rs=r+.38;
  for(let i=0;i<n;i++){const a0=-.9+i/n*2.2,a1=a0+2.2/n,z=(i+1)/n*(H-rise-.1);
   K.quad([Math.cos(a0)*(r+.05),Math.sin(a0)*(r+.05),z],[Math.cos(a1)*(r+.05),Math.sin(a1)*(r+.05),z],[Math.cos(a1)*(rs+.3),Math.sin(a1)*(rs+.3),z],[Math.cos(a0)*(rs+.3),Math.sin(a0)*(rs+.3),z],[0,0,1],RAIL);
   K.quad([Math.cos(a0)*(rs+.3),Math.sin(a0)*(rs+.3),z],[Math.cos(a1)*(rs+.3),Math.sin(a1)*(rs+.3),z+(H-rise)/n],[Math.cos(a1)*(rs+.3),Math.sin(a1)*(rs+.3),z+(H-rise)/n+.9],[Math.cos(a0)*(rs+.3),Math.sin(a0)*(rs+.3),z+.9],[Math.cos(a0),Math.sin(a0),0],RAIL);}
 },
 silo(K     ,o     ){
  const r=Math.min(K.L,K.W)/2-.08,H=K.H,cone=Math.min(r*.6,H*.12),col=o.tint||'#cbc6b9',n=Math.max(2,Math.round((H-cone)/4));
  for(let i=0;i<n;i++)K.cyl(0,0,i*(H-cone)/n,(i+1)*(H-cone)/n,r,14,i%2?tone(col,.95):col);
  K.cyl(0,0,H-cone,H,r,14,tone(col,.9),null,true,.25);
 },
 bowser(K     ,o     ){
  const L=K.L,W=K.W,H=K.H,f=faceSign(o,K.along,-1),col=o.tint||'#5d6a50',tank=o.tint2||'#a8aca6',r=Math.min(.5,H*.16),cab=Math.min(2.1,L*.24);
  K.box(-L/2+.1,-W/2+.15,r*.9,L/2-.1,W/2-.15,r*.9+.35,DARK);
  const c0=f>0?L/2-cab:-L/2,c1=f>0?L/2:-L/2+cab;
  K.box(c0,-W/2+.05,r*.9+.3,c1,W/2-.05,H*.82,col);
  K.box(f>0?c1-.6:c0,-W/2+.15,H*.55,f>0?c1-.05:c0+.6,W/2-.15,H*.78,DARK,GLASS0);
  const t0=f>0?-L/2+.2:-L/2+cab+.15,t1=f>0?L/2-cab-.15:L/2-.2,tr=Math.min(W/2-.1,(H-r*.9-.4)/2);
  K.tube('s',t0,t1,0,r*.9+.35+tr,tr,10,tank,STEEL,2);
  for(const s of [c0+(c1-c0)/2,t0+.9,t0+2.2])for(const sg of [-1,1])K.tube('t',sg*(W/2-.3),sg*W/2,s,r,r,6,TYRE,null,1,null,HUB);
 },
 cart(K     ,o     ){
  const L=K.L,W=K.W,H=K.H,col=o.tint||'#6f7e88',r=Math.min(.2,H*.15);
  K.box(-L/2+.15,-W/2,r*1.6,L/2-.15,W/2,r*1.6+.12,col);
  for(const sg of [-1,1])K.box(-L/2+.15,sg*W/2-(sg>0?.06:0),r*1.6+.12,L/2-.15,sg*W/2+(sg<0?.06:0),Math.min(H,r*1.6+.75),tone(col,.85));
  K.box(-L/2,-.05,r*1.6,-L/2+.18,.05,r*1.6+.08,RAIL);
  for(const s of [-L/2+.45,L/2-.45])for(const sg of [-1,1])K.tube('t',sg*(W/2-.12),sg*W/2,s,r,r,6,TYRE);
 },
 stairs(K     ,o     ){
  /* a set of aircraft stairs: a flight up to a platform at the top, rails, wheels */
  const L=K.L,W=K.W,H=K.H,f=faceSign(o,K.along,1),col=o.tint||'#9aa1a3',top=H-1,n=Math.max(6,Math.round(top/.22)),pl=1.1;
  const S=(s     )=>f*s;
  for(let i=0;i<n;i++){const s0=-L/2+.3+i*(L-pl-.4)/n,z=(i+1)/n*top;K.box(S(s0),-W/2+.15,z-.05,S(s0+(L-pl-.4)/n),W/2-.15,z,col);}
  K.box(S(L/2-pl),-W/2+.1,top-.15,S(L/2),W/2-.1,top,col);
  for(const sg of [-1,1]){
   K.quad([S(-L/2+.3),sg*(W/2-.1),0],[S(L/2-pl),sg*(W/2-.1),top-.15],[S(L/2-pl),sg*(W/2-.1),H],[S(-L/2+.3),sg*(W/2-.1),1],[0,sg,0],tone(col,.8));
   K.box(S(L/2-pl),sg*(W/2-.1)-.03,top,S(L/2),sg*(W/2-.1)+.03,H,RAIL);}
  for(const s of [-L/2+.5,L/2-.5])for(const sg of [-1,1])K.tube('t',sg*(W/2-.1),sg*W/2,s,.18,.18,6,TYRE);
 },
 lorry(K     ,o     ){
  /* (the look's second pass) an army lorry with a box body: a kung on a three-axle chassis (the Line's KamAZ and ZIL
     types, EST): the cab and its bonnet at the front (o.face), the body over the frame behind it, six wheels; inside
     its box, as every shape is */
  const L=K.L,W=K.W,H=K.H,f=faceSign(o,K.along,1),col=o.tint||'#4f5a45',r=Math.min(.55,H*.19),cab=Math.min(2.4,L*.32),S=(s     )=>f*s;
  const zf=r*.85,zc=r*1.9+.32,zt=Math.min(H,H*.82);
  K.box(S(-L/2+.25),-W/2+.4,zf,S(L/2-.35),W/2-.4,zf+.3,DARK);
  K.box(S(L/2-cab),-W/2+.06,zf+.25,S(L/2-.62),W/2-.06,zt,col);
  K.box(S(L/2-.62),-W/2+.12,zf+.25,S(L/2-.02),W/2-.12,zc,tone(col,.9));
  K.box(S(L/2-.02),-W/2+.25,zf+.35,S(L/2),W/2-.25,zc-.2,'#2a2d2b');
  K.quad([S(L/2-.6),-W/2+.2,zc+.08],[S(L/2-.6),W/2-.2,zc+.08],[S(L/2-.7),W/2-.22,zt-.12],[S(L/2-.7),-W/2+.22,zt-.12],[f,0,.08],DARK,GLASS0);
  for(const sg of [-1,1])K.quad([S(L/2-cab+.25),sg*(W/2-.05),zc],[S(L/2-.75),sg*(W/2-.05),zc],[S(L/2-.75),sg*(W/2-.05),zt-.15],[S(L/2-cab+.25),sg*(W/2-.05),zt-.15],[0,sg,0],DARK,GLASS0);
  K.box(S(-L/2+.04),-W/2,zf+.3,S(L/2-cab-.12),W/2,H,tone(col,1.06),null,{body:true});
  K.box(S(-L/2),-W/2+.4,zf+.3,S(-L/2+.04),W/2-.4,H-.25,tone(col,.85));
  for(const s of [L/2-cab*.62,-L/2+1.05,-L/2+2.35])for(const sg of [-1,1])K.tube('t',sg*(W/2-.32),sg*W/2,S(s),r,r,8,TYRE,null,1,null,HUB);
 },
 container(K     ,o     ){
  const L=K.L,W=K.W,H=K.H,f=faceSign(o,K.along,1),col=o.tint||CONTAINER_COLOURS[Math.floor(hash2(o.id,11)*CONTAINER_COLOURS.length)];
  K.box(-L/2+.04,-W/2,0,L/2-.04,W/2,H,col,{id:11,u:Math.min(28,L*9)},{body:true});
  /* the doors at one end: two leaves, their locking bars, a little proud of the ribs */
  for(const sg of [-1,1])K.quad([f*(L/2-.035),sg*.02,.06],[f*(L/2-.035),sg*(W/2-.06),.06],[f*(L/2-.035),sg*(W/2-.06),H-.08],[f*(L/2-.035),sg*.02,H-.08],[f,0,0],tone(col,.92));
  for(const t of [-W*.32,-W*.14,W*.14,W*.32])K.box(f*(L/2-.035),t-.02,.08,f*(L/2),t+.02,H-.1,tone(col,.6));
 },
 aircraft(K     ,o     ){
  const part=acPart(o),L=K.L,W=K.W,H=K.H,Z0=K.Z0,c=livery(o),nose=o.nose===1?1:-1;
  if(part==='fuselage'){
   /* a lofted tube on its gear: the nose rounded, the tail cone rising (airfield.js parks every one nose north) */
   const rf=Math.min(W/2-.02,(H-Z0)*.47),zc=H-rf-.03,S=(s     )=>nose<0?s:-s;
   K.loft([[S(-L/2),zc-rf*.25,.12,.12],[S(-L/2+rf*.8),zc-rf*.08,rf*.72,rf*.7],[S(-L/2+rf*2.2),zc,rf,rf],[S(L/2-rf*3.4),zc,rf,rf],[S(L/2-.05),zc+rf*.55,rf*.22,rf*.3]].sort((a,b)=>a[0]-b[0]),10,c);
   /* the flight deck's windows, and the gear under the belly */
   K.quad([S(-L/2+rf*.95),-rf*.55,zc+rf*.45],[S(-L/2+rf*.95),rf*.55,zc+rf*.45],[S(-L/2+rf*1.6),rf*.6,zc+rf*.7],[S(-L/2+rf*1.6),-rf*.6,zc+rf*.7],[nose,0,.8],DARK,GLASS0);
   for(const [s,t] of [[-L/2+rf*2.6,0],[0,-rf*.7],[0,rf*.7]])K.box(S(s)-.12,t-.1,Z0,S(s)+.12,t+.1,zc-rf*.8,'#3a3e40');
  }else if(part==='wing'||part==='stab'){
   /* tapered in plan, the leading edge swept, thin */
   const top=H,bot=Math.max(Z0,H-Math.min(.45,H-Z0)),tip=part==='wing'?.42:.55,le=nose,col=c(1.4);
   for(const sg of [-1,1]){
    const s1=sg*L/2,rootA=le*W/2,rootB=-le*W/2,tipA=le*(W/2-W*(1-tip)),tipB=-le*W/2*.95;
    K.quad([0,rootA,top],[s1,tipA,top-.02],[s1,tipB,top-.02],[0,rootB,top],[0,0,1],col);
    K.quad([0,rootA,bot],[s1,tipA,bot+.02],[s1,tipB,bot+.02],[0,rootB,bot],[0,0,-1],c(-1.4));
    K.quad([0,rootA,bot],[s1,tipA,bot+.02],[s1,tipA,top-.02],[0,rootA,top],[0,le,0],tone(col,.9));
    K.quad([s1,tipA,bot+.02],[s1,tipB,bot+.02],[s1,tipB,top-.02],[s1,tipA,top-.02],[sg,0,0],tone(col,.9));
   }
  }else if(part==='fin'){
   const S=(s     )=>-nose*s,col=c(1.4);
   for(const sg of [-1,1])K.quad([S(-L/2),sg*W*.3,Z0],[S(L/2),sg*W*.3,Z0],[S(L/2),sg*W*.12,H],[S(L/2-L*.42),sg*W*.12,H],[0,sg,0],col);
   K.quad([S(-L/2),-W*.3,Z0],[S(-L/2),W*.3,Z0],[S(L/2-L*.42),W*.12,H],[S(L/2-L*.42),-W*.12,H],[nose,0,.5],tone(col,.92));
  }else{
   /* an engine's nacelle: the intake dark, the body, the jet pipe */
   const r=Math.min(W/2,(H-Z0)/2)-.02,zc=Z0+r+.01,S=(s     )=>nose<0?s:-s;
   K.loft([[S(-L/2),zc,r*.9,r*.9],[S(-L/2+.25),zc,r,r],[S(L/2-.6),zc,r*.9,r*.9],[S(L/2),zc,r*.55,r*.55]].sort((a,b)=>a[0]-b[0]),8,c);
   const si=S(-L/2+.04);K.quad([si,-r*.7,zc-r*.7],[si,r*.7,zc-r*.7],[si,r*.7,zc+r*.7],[si,-r*.7,zc+r*.7],[nose,0,0],DARK);
  }
 },
 cab(K     ,o     ){
  /* a tower's glazed cab: the floor, glass leaning out to the roof's edge, the roof */
  const L=K.L,W=K.W,Z0=K.Z0,H=K.H,i=.6,g0=Z0+.55,g1=H-.45,col=o.tint||'#cfd2cf';
  K.box(-L/2+i,-W/2+i,Z0,L/2-i,W/2-i,g0,col);
  const a=[[-L/2+i,-W/2+i],[L/2-i,-W/2+i],[L/2-i,W/2-i],[-L/2+i,W/2-i]],b=[[-L/2+.12,-W/2+.12],[L/2-.12,-W/2+.12],[L/2-.12,W/2-.12],[-L/2+.12,W/2-.12]];
  for(let k=0;k<4;k++){const m=(k+1)%4,n=[[0,-1],[1,0],[0,1],[-1,0]][k];K.quad([a[k][0],a[k][1],g0],[a[m][0],a[m][1],g0],[b[m][0],b[m][1],g1],[b[k][0],b[k][1],g1],[n[0],n[1],-.3],'#2c3438',GLASS);}
  K.box(-L/2,-W/2,g1,L/2,W/2,H,col,null,{bottom:true});
 },
 pole(K     ,o     ){
  const r=Math.min(K.L,K.W)/2,H=K.H,col=o.tint||'#80868a';
  if(o.shape==='column'){
   /* (the look's second pass) a column of a rotunda or a portico: its square plinth, the shaft tapering a little, a
      necking and the abacus, whitewashed over the stucco (EST) */
   const c=o.tint||'#e6e1d4';
   K.box(-r,-r,0,r,r,.3,tone(c,.9));K.cyl(0,0,.3,H-.42,r*.8,10,c,null,false,r*.68);
   K.cyl(0,0,H-.42,H-.28,r*.72,10,tone(c,.94),null,false,r*.95);K.box(-r,-r,H-.28,r,r,H,tone(c,.97),null,{bottom:true});return;
  }
  K.cyl(0,0,0,H-.55,r*.62,6,col,STEEL,false,r*.38);
  K.box(-r,-r,H-.55,r,r,H,'#5d6366',STEEL,{bottom:true});
 },
 garage(K     ,o     ){
  /* a lock-up: brick, the up-and-over door in its end between two piers, a flat roof of sheet */
  const L=K.L,W=K.W,H=K.H,f=faceSign(o,K.along,1),d=Math.min(2.1,H-.35),p=Math.min(.35,W*.15),col=o.tint||'#8e5640';
  K.box(-f*L/2,-W/2,0,f*(L/2-.14),W/2,H-.12,col,null,{course:{id:1,bw:.8,bh:.42},masonry:true});
  for(const sg of [-1,1])K.box(f*(L/2-.14),sg*(W/2-p),0,f*L/2,sg*W/2,H-.12,col,null,{course:{id:1,bw:.8,bh:.42},masonry:true});
  K.box(f*(L/2-.14),-W/2+p,d,f*L/2,W/2-p,H-.12,col,null,{course:{id:1,bw:.8,bh:.42},masonry:true});
  K.quad([f*(L/2-.1),-W/2+p,0],[f*(L/2-.1),W/2-p,0],[f*(L/2-.1),W/2-p,d],[f*(L/2-.1),-W/2+p,d],[f,0,0],o.tint2||'#6b7377',SHEETH);
  K.box(-L/2,-W/2,H-.12,L/2,W/2,H,'#4e5254');
 },
 gun(K     ,o     ){
  /* a towed howitzer (the battery's 122 mm, EST): the trail on the ground behind, the wheels, the shield, the barrel
     raised a little toward its front */
  const L=K.L,W=K.W,H=K.H,f=faceSign(o,K.along,1),col=o.tint||'#55603f',zc=Math.min(1.2,H*.75),rw=Math.min(.55,H*.35);
  K.loft([[f*-L*.08,zc,.2,.2],[f*L*.46,zc+L*.04,.1,.1]].sort((a,b)=>a[0]-b[0]),6,col);
  K.box(f*-L*.12,-W*.18,zc-.35,f*L*.06,W*.18,zc+.3,tone(col,.9));
  K.quad([f*L*.02,-W*.42,rw*.6],[f*L*.02,W*.42,rw*.6],[f*L*.03,W*.36,zc+.55],[f*L*.03,-W*.36,zc+.55],[f,0,.1],tone(col,1.06));
  for(const sg of [-1,1]){K.tube('t',sg*W*.36,sg*(W*.36+.25),0,rw,rw,8,TYRE,null,1,null,HUB);
   K.quad([f*-L*.05,sg*W*.12,rw],[f*-L*.48,sg*W*.34,.05],[f*-L*.48,sg*W*.34,.25],[f*-L*.05,sg*W*.12,rw+.2],[0,sg,0],col);}
 },
 rack(K     ,o     ){
  /* an arms rack: two ends and a rail, the rifles standing in it */
  const L=K.L,W=K.W,H=K.H,col=o.tint||'#5e5141';
  for(const sg of [-1,1])K.box(sg*L/2-(sg>0?.05:0),-W/2,0,sg*L/2+(sg<0?.05:0),W/2,H,col);
  K.box(-L/2,-W/2,0,L/2,W/2,.08,col);K.box(-L/2,-.03,H-.08,L/2,.03,H,col);
  const n=Math.max(2,Math.floor((L-.2)/.16));
  for(let i=0;i<n;i++){const s=-L/2+.13+i*(L-.26)/(n-1||1);K.box(s-.025,-.035,.08,s+.025,.035,H-.12,i%3?'#2b2a27':'#3a3328');}
 },
 crate(K     ,o     ){
  const L=K.L,W=K.W,H=K.H,col=o.tint||(o.ammoKg?'#4f5b3a':'#8d7552');
  K.box(-L/2+.03,-W/2+.03,0,L/2-.03,W/2-.03,H-.02,col,PLANK(Math.min(1.5,H/3)),{body:true});
  for(const s of [-L/2,L/2-.06])K.box(s,-W/2,0,s+.06,W/2,H,tone(col,.82));
 },
 hull(K     ,o     ){
  /* a hull's side and its bulwark: a thin piece is the bulwark; a deep one the hull, tapered at its ends */
  const L=K.L,W=K.W,H=K.H,col=o.tint||'#3f474c';
  /* build-kit.js's hull: the bulwarks and coamings are its thin pieces, the wheelhouse a cabin on the deck */
  if(o.shape==='wheelhouse'){K.box(-L/2,-W/2,K.Z0,L/2,W/2,H-.18,'#d6d4cc',STEEL);
   for(const sg of [-1,1])K.quad([-L/2+.2,sg*W/2,H-1.2],[L/2-.2,sg*W/2,H-1.2],[L/2-.2,sg*W/2,H-.45],[-L/2+.2,sg*W/2,H-.45],[0,sg,0],'#2c3438',GLASS);
   K.box(-L/2,-W/2,H-.18,L/2,W/2,H,'#5a6064',STEEL,{bottom:true});return;}
  if(W<=.65){K.box(-L/2,-W/2,K.Z0,L/2,W/2,H-.06,col,STEEL);K.box(-L/2,-W/2,H-.06,L/2,W/2,H,'#2c3236');return;}
  const tp=Math.min(L*.25,W*.7),s0=-L/2+tp,s1=L/2-tp,q=[[-L/2,-W*.08],[s0,-W/2],[s1,-W/2],[L/2,-W*.12],[L/2,W*.12],[s1,W/2],[s0,W/2],[-L/2,W*.08]];
  for(let k=0;k<q.length;k++){const a=q[k],e=q[(k+1)%q.length],n=[e[1]-a[1],-(e[0]-a[0]),0];
   K.quad([a[0],a[1],0],[e[0],e[1],0],[e[0],e[1],H],[a[0],a[1],H],[n[0],n[1],0],k%4===1||k%4===2?col:tone(col,.9),STEEL);}
  K.quad([s0,-W/2,H-.03],[s1,-W/2,H-.03],[s1,W/2,H-.03],[s0,W/2,H-.03],[0,0,1],tone(col,1.2));
 },
 wagon(K     ,o     ){
  /* a goods wagon: a box van (ribbed sheet, a curved roof) or a tank wagon, on two bogies */
  const L=K.L,W=K.W,H=K.H,col=o.tint||(o.shape==='tank'?'#2f3133':'#7a4c36'),r=.42,deck=1.15;
  K.box(-L/2+.3,-W/2+.25,.85,L/2-.3,W/2-.25,deck,DARK);
  if(o.shape==='tank'){const tr=Math.min(W/2-.05,(H-deck-.1)/2);K.tube('s',-L/2+.5,L/2-.5,0,deck+tr,tr,12,col,STEEL,2);K.cyl(0,0,deck+tr*1.8,Math.min(H,deck+tr*2+.4),.45,8,col,STEEL,true);}
  else{K.box(-L/2+.1,-W/2,deck,L/2-.1,W/2,H-.28,col,SHEETV,{body:true});
   for(const sg of [-1,1])K.quad([-L/2+.1,sg*W/2,H-.28],[L/2-.1,sg*W/2,H-.28],[L/2-.1,0,H],[-L/2+.1,0,H],[0,sg*.28,W/2],tone(col,.92));
   for(const sg of [-1,1])K.quad([-L*.12,sg*(W/2+.005),deck+.1],[L*.12,sg*(W/2+.005),deck+.1],[L*.12,sg*(W/2+.005),H-.4],[-L*.12,sg*(W/2+.005),H-.4],[0,sg,0],tone(col,.85));}
  for(const s of [-L/2+1.3,-L/2+3.1,L/2-3.1,L/2-1.3])for(const sg of [-1,1])K.tube('t',sg*(W/2-.45),sg*(W/2-.3),s,r,r,8,TYRE,null,1,null,HUB);
 },
 crane(K     ,o     ){
  /* a portal crane's leg, tapering to its head, on its bogie */
  const L=K.L,W=K.W,H=K.H,col=o.tint||'#c58a32';
  const a=[[-L/2+.15,-W/2+.15],[L/2-.15,-W/2+.15],[L/2-.15,W/2-.15],[-L/2+.15,W/2-.15]],k=.65;
  for(let i=0;i<4;i++){const m=(i+1)%4,n=[[0,-1],[1,0],[0,1],[-1,0]][i];K.quad([a[i][0],a[i][1],.9],[a[m][0],a[m][1],.9],[a[m][0]*k,a[m][1]*k,H],[a[i][0]*k,a[i][1]*k,H],[n[0],n[1],.06],i%2?col:tone(col,.9),STEEL);}
  K.box(-L/2,-W/2,0,L/2,W/2,.9,'#3b3f41');
 },
 kiosk(K     ,o     ){
  const L=K.L,W=K.W,H=K.H,f=faceSign(o,K.along,1),col=o.tint||'#6f8f8a';
  K.box(-L/2+.05,-W/2+.05,0,L/2-.05,W/2-.05,H-.3,col,K.H>2.2?SHEETV:null);
  K.quad([-L/2+.25,f*(W/2-.04),1],[L/2-.25,f*(W/2-.04),1],[L/2-.25,f*(W/2-.04),Math.min(2.05,H-.45)],[-L/2+.25,f*(W/2-.04),Math.min(2.05,H-.45)],[0,f,0],DARK,GLASS);
  K.box(-L/2,-W/2,H-.3,L/2,W/2,H,o.tint2||'#c9b45a',null,{bottom:true});
 },
 stall(K     ,o     ){
  const L=K.L,W=K.W,H=K.H,col=o.tint||['#9a3b33','#3d6b4f','#3b5a86','#b48a35'][Math.floor(hash2(o.id,5)*4)];
  /* build-kit.js raises a stall as its counter and its awning, each its own box */
  if(o.shape==='counter'){K.box(-L/2,-W/2,0,L/2,W/2,H,'#7d6648',PLANK(.15));return;}
  if(o.shape==='awning'){K.quad([-L/2,-W/2,K.Z0],[L/2,-W/2,K.Z0],[L/2,W/2,H],[-L/2,W/2,H],[0,-.1,1],col);
   K.quad([-L/2,-W/2,K.Z0],[L/2,-W/2,K.Z0],[L/2,-W/2,H],[-L/2,-W/2,H],[0,-1,0],tone(col,1.12));return;}
  K.box(-L/2+.1,-W/2+.1,0,L/2-.1,W/2-.1,Math.min(.9,H*.4),'#7d6648',PLANK(.15));
  for(const s of [-L/2+.12,L/2-.16])for(const t of [-W/2+.12,W/2-.16])K.box(s,t,0,s+.04,t+.04,H-.35,'#5b4b38');
  K.quad([-L/2,-W/2,H-.45],[L/2,-W/2,H-.45],[L/2,0,H],[-L/2,0,H],[0,-.45,W/2],col);
  K.quad([-L/2,W/2,H-.45],[L/2,W/2,H-.45],[L/2,0,H],[-L/2,0,H],[0,.45,W/2],tone(col,1.15));
 },
 bench(K     ,o     ){
  /* its back on the side away from where it faces (o.face: the seat towards 'n', 's', 'e' or 'w'; with none, as before,
     its back to +y or +x) */
  const L=K.L,W=K.W,H=K.H,col=o.tint||'#7a5f40',z=Math.min(.46,H*.55),f=o.face;
  const g=(K.along?f==='s':f==='e')?-1:1,bx=(t0     ,t1     ,z0     ,z1     ,c     ,p      )=>K.box(-L/2,g>0?t0:-t1,z0,L/2,g>0?t1:-t0,z1,c,p);
  bx(-W/2,W/2*.4,z-.05,z,col,PLANK(.12));
  if(H>z+.2)bx(W/2*.55,W/2,z+.05,H,col);
  for(const s of [-L/2+.15,L/2-.2])K.box(s,-W/2+.05,0,s+.05,W/2-.05,z-.05,'#3b3d3e');
 },
 bin(K     ,o     ){const r=Math.min(K.L,K.W)/2,H=K.H,col=o.tint||'#55624f';K.cyl(0,0,0,H-.06,r*.92,8,col,null,true,r*.95,DARK);K.cyl(0,0,H-.06,H,r,8,tone(col,.7));},
 bollard(K     ,o     ){const r=Math.min(K.L,K.W)/2,H=K.H,col=o.tint||'#2f3436';K.cyl(0,0,0,H*.78,r*.72,8,col,STEEL);K.cyl(0,0,H*.78,H,r,8,col,STEEL,true);},
 lamp(K     ,o     ){const r=Math.min(K.L,K.W)/2,H=K.H,col=o.tint||'#4f5658';
  /* (The motorway) a twin-arm column in the central reserve: a tapered steel pole, an arm out over each carriageway and
     its lantern (EST: 12 m columns, 2.5 m arms) */
  if(o.column==='twin'){const a=2.5;K.cyl(0,0,0,H-.2,.11,8,'#8d9396',STEEL,false,.075);
   for(const s of [-1,1]){K.box(-.04,s>0?0:-a,H-.32,.04,s>0?a:0,H-.24,'#8d9396',STEEL);K.box(-.22,s*a-.45,H-.42,.22,s*a+.45,H-.26,'#2e3336',STEEL,{bottom:true});}
   return;}
  K.cyl(0,0,0,H-.35,Math.min(.08,r*.5),6,col,STEEL);K.box(-r,-r,H-.35,r,r,H,'#3f4547',STEEL,{bottom:true});},
 /* (The motorway) a bridge's deck, its slab in pieces along it: concrete, the carriageway's surfacing on it between raised
    footways at its edges, its centre line broken 3 m in 12 (EST) */
 deck(K     ,o     ){const L=K.L,W=K.W,H=K.H,col=o.tint||'#a19e95',rw=o.roadW>0?Math.min(W/2-.35,o.roadW/2):W/2-1.2;
  K.box(-L/2,-W/2,0,L/2,W/2,H-.06,col);
  K.box(-L/2,-rw,H-.06,L/2,rw,H,'#404244');
  for(const s of [-1,1])K.box(-L/2,s>0?rw:-W/2,H-.06,L/2,s>0?W/2:-rw,H+.12,tone(col,1.1));
  for(let s=-L/2+1;s<L/2-1;s+=12)K.box(s,-.06,H,Math.min(L/2-.2,s+3),.06,H+.006,'#dcdcd4');},
 /* (The motorway) the central reserve's concrete step barrier: a step at its foot, a steep lower face and a near-upright
    upper one (the shape lifts a car's wheel and turns it back), in pieces laid end to end along the line (EST: 0.9 m
    high, 0.6 m at the foot, 0.17 m at the top) */
 barrier(K     ,o     ){const L=K.L,W=K.W,H=K.H,col=o.tint||'#b8b5ac',w0=W/2,w1=W/2*.66,w2=W/2*.28,z1=Math.min(.33,H*.37);
  for(const s of [-1,1]){
   K.quad([-L/2,s*w0,0],[L/2,s*w0,0],[L/2,s*w1,z1],[-L/2,s*w1,z1],[0,s*.75,.66],tone(col,.96));
   K.quad([-L/2,s*w1,z1],[L/2,s*w1,z1],[L/2,s*w2,H],[-L/2,s*w2,H],[0,s*.97,.24],col);}
  K.box(-L/2,-w2,H-.03,L/2,w2,H,tone(col,1.06));},
 sign(K     ,o     ){const L=K.L,W=K.W,H=K.H,col=o.tint||'#e4e0d2';K.box(-.04,-.04,0,.04,.04,H*.6,'#555b5e');K.box(-L/2,-W/2,H*.6,L/2,W/2,H,col);},
 fence(K     ,o     ){
  /* posts every 2.5 m, a top rail, and the infill as one panel whose pattern is the pickets, boards or ribs */
  const L=K.L,W=K.W,H=K.H,st=o.shape||'boards',col=o.tint||(st==='corrugated'?'#7c8487':st==='chain'?'#6d7579':'#8a7656'),n=Math.max(1,Math.round(L/2.5));
  if(st==='brick')return false;
  for(let i=0;i<=n;i++){const s=-L/2+i*L/n;K.box(Math.max(-L/2,s-.05),-W/2,0,Math.min(L/2,s+.05),W/2,H,tone(col,.8),null,{noTop:false});}
  if(st==='chain'){for(const z of [H*.33,H*.66])K.box(-L/2,-.01,z-.01,L/2,.01,z+.01,col);K.box(-L/2,-.025,H-.05,L/2,.025,H,col);return true;}
  K.box(-L/2,-W/4,st==='picket'?.08:.05,L/2,W/4,H-(st==='picket'?.1:.05),col,st==='corrugated'?SHEETV:PLANK(st==='picket'?1.1:1.6),{body:true});
  K.box(-L/2,-W/2,H-.12,L/2,W/2,H-.04,tone(col,.85));
 },
 gate(K     ,o     ){
  const L=K.L,W=K.W,H=K.H,col=o.tint||'#6e5b42';
  for(const sg of [-1,1])K.box(sg*L/2-(sg>0?.1:0),-W/2,0,sg*L/2+(sg<0?.1:0),W/2,H,tone(col,.8));
  K.box(-L/2+.1,-W/4,.1,L/2-.1,W/4,H-.15,col,PLANK(1.4),{body:true});
 },
 well(K     ,o     ){
  const r=Math.min(K.L,K.W)/2,H=K.H,col='#6f5a42';
  K.cyl(0,0,0,Math.min(.8,H*.4),r*.75,8,col,PLANK(.25),true,null,'#1d1b18');
  if(H>1.6){for(const sg of [-1,1])K.box(sg*r*.7-.05,-.05,0,sg*r*.7+.05,.05,H*.8,col);
   K.tube('s',-r*.7,r*.7,0,H*.55,.08,.08,6,'#5a4836');
   for(const sg of [-1,1])K.quad([-r,sg*r*.75,H*.75],[r,sg*r*.75,H*.75],[r,0,H],[-r,0,H],[0,sg*.25,r*.75],'#5d4b37');}
 },
 woodpile(K     ,o     ){const L=K.L,W=K.W,H=K.H;K.box(-L/2,-W/2,0,L/2,W/2,H*.92,'#8a6a49',PLANK(.18),{body:true});K.quad([-L/2,-W/2,H*.92],[L/2,-W/2,H*.92],[L/2,W/2,H*.92],[-L/2,W/2,H*.92],[0,0,1],'#6c553c');},
 /* (Lived in) a garden shed: boarded walls to the eaves, an apex roof of felt along its length a little over the walls,
    the door and a small window in the long side that faces the house (o.face), its boards painted or creosoted (o.tint) */
 shed(K     ,o     ){
  const L=K.L,W=K.W,H=K.H,rise=Math.min(.55,H*.22),He=H-rise,ov=.1,col=o.tint||'#6b5a46',felt='#35383a';
  const f=o.face,tS=K.along?(f==='n'?-1:f==='s'?1:1):(f==='w'?-1:f==='e'?1:1);
  K.box(-L/2,-W/2,0,L/2,W/2,He,col,PLANK(1.2),{body:true});
  for(const sg of [-1,1]){
   K.tri([sg*L/2,-W/2,He],[sg*L/2,W/2,He],[sg*L/2,0,H-.04],[sg,0,0],col,PLANK(1.2));
   K.quad([-L/2-ov,sg*(W/2+ov),He-.04],[L/2+ov,sg*(W/2+ov),He-.04],[L/2+ov,0,H],[-L/2-ov,0,H],[0,sg*rise,W/2],felt);
  }
  const ds=Math.min(L/2-.5,.35),dw=Math.min(.8,L*.3),dh=Math.min(1.85,He-.08),tf=tS*(W/2+.015);
  K.box(ds-dw/2,tf-tS*.03,.02,ds+dw/2,tf,dh,tone(col,.72),PLANK(.9));
  if(L>=2)K.box(-L/2+.3,tf-tS*.03,Math.min(1,He-.7),-L/2+.85,tf,Math.min(1.5,He-.2),'#30393d',GLASS0);
 },
 haystack(K     ,o     ){const r=Math.min(K.L,K.W)/2,H=K.H;K.cyl(0,0,0,H*.62,r,8,'#b39f62',null,false,r*.9);K.cyl(0,0,H*.62,H,r*.9,8,'#a8945a',null,true,.08);},
 monument(K     ,o     ){
  const L=K.L,W=K.W,H=K.H,col=o.tint||'#8e9293';
  K.box(-L/2,-W/2,0,L/2,W/2,H*.18,tone(col,.9));K.box(-L*.3,-W*.3,H*.18,L*.3,W*.3,H*.32,col);
  K.cyl(0,0,H*.32,H*.92,Math.min(L,W)*.18,4,tone(col,1.05),null,false,Math.min(L,W)*.11);K.cyl(0,0,H*.92,H,Math.min(L,W)*.11,4,tone(col,1.1),null,true,.01);
 },
 /* (The statues 7.90, statues.ts) a part of a statue, drawn inside its own box: the stepped base and the plinth of stone;
    the figure of bronze, greened where the rain sits (a face turned up within about 55 degrees), in the figure's own
    frame: f forward (the way it faces), r to its right, z up from the plinth's top, in fractions of its height H to the
    top of its head, as statues.ts lays its boxes (the poses, CinderWar.statueModel.pose: what each subject holds). The
    body to the shoulders, legs and boots, the long coat, the chest; the head and its hat; and what it holds: the
    Founder's arm raised to point the way, the aviator's propeller blade stood on its root, the airshipman's glass at
    his eye, the engine-wright's hammer on his shoulder and the governor at his feet, the sentry's rifle grounded. */
 statue(K     ,o     ){
  const ST='#9b978b',ST2='#85827a',B='#55472f',V='#4f7f6b',u=o.H||26,z0=K.Z0,zt=K.Z1;
  if(o.part==='base'){K.box(-K.L/2,-K.W/2,z0,K.L/2,K.W/2,zt,ST2);return;}
  if(o.part==='plinth'){K.box(-K.L/2,-K.W/2,z0,K.L/2,K.W/2,z0+.6,ST2);K.box(-K.L/2+.35,-K.W/2+.35,z0+.6,K.L/2-.35,K.W/2-.35,zt-.7,ST);K.box(-K.L/2,-K.W/2,zt-.7,K.L/2,K.W/2,zt,ST2);return;}
  const PO=(root.CinderWar&&root.CinderWar.statueModel&&root.CinderWar.statueModel.pose)||{};
  let fc=0,rc=0,zb=0;
  if(o.part==='head'){fc=.01*u;zb=.82*u;}
  else if(o.part==='holds'){const b=(PO[o.subject]||[])[o.hold||0];if(!b)return false;fc=(b[0]+b[1])/2*u;rc=(b[2]+b[3])/2*u;zb=b[4]*u;}
  /* the figure's frame in the box's: s runs along the box's longer side (its w when along, its d else) */
  const S=(f     ,r     )=>K.along?f-fc:r-rc,T=(f     ,r     )=>K.along?r-rc:f-fc,Z=(z     )=>z0+z-zb;
  const cyl=(f     ,r     ,za     ,zz     ,r0     ,r1     ,cap     )=>K.cyl(S(f,r),T(f,r),Z(za),Z(zz),r0,10,B,null,cap,r1,V);
  const box=(f0     ,r0     ,za     ,f1     ,r1     ,zz     ,c      )=>K.box(S(f0,r0),T(f0,r0),Z(za),S(f1,r1),T(f1,r1),Z(zz),c||B);
  /* a rod between two points of the figure, six sides round its axis, each facing out */
  const rod=(a     ,b     ,rr     )=>{
   const A=[S(a[0],a[1]),T(a[0],a[1]),Z(a[2])],E=[S(b[0],b[1]),T(b[0],b[1]),Z(b[2])],ax=[E[0]-A[0],E[1]-A[1],E[2]-A[2]],l=Math.hypot(ax[0],ax[1],ax[2])||1;
   for(let k=0;k<3;k++)ax[k]/=l;
   const ref=Math.abs(ax[2])<.9?[0,0,1]:[1,0,0];
   let e1=[ref[1]*ax[2]-ref[2]*ax[1],ref[2]*ax[0]-ref[0]*ax[2],ref[0]*ax[1]-ref[1]*ax[0]];const l1=Math.hypot(e1[0],e1[1],e1[2])||1;e1=e1.map(v=>v/l1);
   const e2=[ax[1]*e1[2]-ax[2]*e1[1],ax[2]*e1[0]-ax[0]*e1[2],ax[0]*e1[1]-ax[1]*e1[0]];
   const dir=(g     )=>[e1[0]*Math.cos(g)+e2[0]*Math.sin(g),e1[1]*Math.cos(g)+e2[1]*Math.sin(g),e1[2]*Math.cos(g)+e2[2]*Math.sin(g)];
   const P=(c     ,g     )=>{const d=dir(g);return [c[0]+d[0]*rr,c[1]+d[1]*rr,c[2]+d[2]*rr];};
   for(let i=0;i<6;i++){const g0=i/6*TAU,g1=(i+1)/6*TAU,n=dir((g0+g1)/2);K.quad(P(A,g0),P(A,g1),P(E,g1),P(E,g0),n,n[2]>.55?V:B);}
  };
  if(o.part==='body'){
   for(const sd of [-1,1]){cyl(.012*u,sd*.055*u,0,.05*u,.05*u,.046*u,true);cyl(0,sd*.055*u,.05*u,.44*u,.042*u,.036*u,false);}
   cyl(0,0,.2*u,.5*u,.096*u,.086*u,false);
   cyl(0,0,.5*u,.72*u,.086*u,.094*u,false);
   box(-.07*u,-.14*u,.71*u,.07*u,.14*u,.79*u);
   cyl(0,0,.76*u,.82*u,.032*u,.03*u,true);
   rod([0,-.115*u,.77*u],[.012*u,-.12*u,.48*u],.028*u);
   if(o.subject==='aviator'||o.subject==='sentry')rod([0,.115*u,.77*u],[.02*u,.12*u,.48*u],.028*u);
   return;
  }
  if(o.part==='head'){
   const z=.82*u,hat=({founder:[.064,.02,.05],airshipman:[.066,.012,.05],'engine-wright':[.06,.012,.035],sentry:[.068,.02,.04],aviator:[.058,.02,.04]}       )[o.subject]||[.055,.01,.02];
   cyl(.01*u,0,z,z+.02*u,.035*u,.05*u,false);
   cyl(.01*u,0,z+.02*u,z+.11*u,.05*u,.054*u,false);
   cyl(.01*u,0,z+.11*u,z+(.11+hat[1])*u,hat[0]*u,hat[0]*u,true);
   cyl(.01*u,0,z+(.11+hat[1])*u,z+(.11+hat[1]+hat[2])*u,.05*u,.046*u,true);
   return;
  }
  const s=o.subject,k=o.hold||0;
  if(s==='founder'||s==='airshipman'){
   const hand=s==='founder'?[.3*u,.15*u,.97*u]:[.17*u,.1*u,.84*u];
   rod([.03*u,.12*u,.76*u],hand,.03*u);
   if(s==='airshipman')rod([.17*u,.09*u,.85*u],[.23*u,.08*u,.865*u],.018*u);
   return;
  }
  if(s==='aviator'){
   const N=12,Sx=[];for(let i=0;i<=N;i++){const t=i/N,w=.034*u*(1-.5*Math.abs(t-.35)),tw=.5-.4*t;Sx.push({f:.015*u,r:.23*u,z:t*.9*u,w,c:Math.cos(tw),n:Math.sin(tw)});}
   const pt=(q     ,a     ,th     )=>[S(q.f+q.c*a-q.n*th,q.r+q.n*a+q.c*th),T(q.f+q.c*a-q.n*th,q.r+q.n*a+q.c*th),Z(q.z)];
   for(let i=0;i<N;i++){const a=Sx[i],b=Sx[i+1],th=.006*u;
    for(const sg of [-1,1]){const nf=-a.n*sg,nr=a.c*sg;K.quad(pt(a,-a.w,sg*th),pt(a,a.w,sg*th),pt(b,b.w,sg*th),pt(b,-b.w,sg*th),[S(nf,nr)-S(0,0),T(nf,nr)-T(0,0),0],B);}}
   return;
  }
  if(s==='engine-wright'&&k===0){
   rod([.02*u,.12*u,.75*u],[0,.15*u,.8*u],.028*u);
   rod([.01*u,.15*u,.78*u],[-.07*u,.17*u,1.0*u],.011*u);
   box(-.095*u,.13*u,.97*u,-.035*u,.21*u,1.05*u);
   return;
  }
  if(s==='engine-wright'&&k===1){
   box(.1*u,-.18*u,0,.2*u,-.06*u,.012*u);
   cyl(.15*u,-.12*u,.012*u,.15*u,.008*u,.006*u,true);
   for(const sd of [-1,1]){rod([.15*u,-.12*u,.14*u],[.15*u,-.12*u+sd*.045*u,.085*u],.004*u);cyl(.15*u,-.12*u+sd*.05*u,.065*u,.1*u,.018*u,.018*u,true);}
   return;
  }
  if(s==='sentry'){rod([.04*u,.175*u,.01*u],[.04*u,.175*u,.55*u],.007*u);box(.02*u,.165*u,0,.06*u,.185*u,.12*u);return;}
  return false;
 },
 bund(K     ,o     ){
  /* an earth bank: its sides battered, its crest flat (airfield.js drew it as sandbag courses) */
  const L=K.L,W=K.W,H=K.H,col=o.tint||'#6b6a4c',c=Math.max(.2,W*.22);
  for(const sg of [-1,1])K.quad([-L/2,sg*W/2,0],[L/2,sg*W/2,0],[L/2,sg*c,H],[-L/2,sg*c,H],[0,sg*H,W/2-c],tone(col,sg>0?.92:1.04));
  K.quad([-L/2,-c,H],[L/2,-c,H],[L/2,c,H],[-L/2,c,H],[0,0,1],tone(col,1.1));
  for(const sg of [-1,1])K.quad([sg*L/2,-W/2,0],[sg*L/2,W/2,0],[sg*L/2,c,H],[sg*L/2,-c,H],[sg,0,0],tone(col,.85));
 },
 furniture(K     ,o     ){
  const kind=FURN[o.furniture],L=K.L,W=K.W,H=K.H,wood=o.tint||(o.material==='steel'?'#6c7377':o.material==='brick'?'#8e7d6a':o.material==='concrete'?'#a3a49e':'#8a6d4d');
  const legs=(z     ,c      )=>{for(const s of [-L/2+.03,L/2-.08])for(const t of [-W/2+.03,W/2-.08])K.box(s,t,0,s+.05,t+.05,z,c||tone(wood,.8));};
  switch(kind){
   case 'table':K.box(-L/2,-W/2,H-.05,L/2,W/2,H,wood);legs(H-.05);break;
   case 'desk':K.box(-L/2,-W/2,H-.05,L/2,W/2,H,wood);K.box(-L/2+.02,-W/2+.04,0,-L/2+.45,W/2-.02,H-.05,tone(wood,.9));K.box(L/2-.06,-W/2+.04,0,L/2-.02,W/2-.02,H-.05,tone(wood,.9));break;
   case 'counter':K.box(-L/2+.03,-W/2+.06,.08,L/2-.03,W/2-.03,H-.04,wood);K.box(-L/2+.08,-W/2+.1,0,L/2-.08,W/2-.08,.08,DARK);K.box(-L/2,-W/2,H-.04,L/2,W/2,H,tone(wood,1.15));break;
   case 'checkout':K.box(-L/2+.03,-W/2+.05,0,L/2-.03,W/2-.05,H-.12,'#7e8486');K.box(-L/2,-W/2,H-.12,L/2,W/2*.3,H-.08,'#2b2e30');K.box(L/2-.5,W/2*.35,H-.12,L/2-.1,W/2,H,'#4d5356');break;
   case 'cabinet':K.box(-L/2,-W/2+.012,0,L/2,W/2-.012,H,wood);
    for(const sg of [-1,1])K.quad([-.012,sg*W/2,.08],[.012,sg*W/2,.08],[.012,sg*W/2,H-.06],[-.012,sg*W/2,H-.06],[0,sg,0],DARK);break;
   case 'display':K.box(-L/2+.03,-W/2+.03,0,L/2-.03,W/2-.03,H*.62,wood);K.box(-L/2,-W/2,H*.62,L/2,W/2,H,'#2e3a40',GLASS0);break;
   case 'shelves':{
    /* a frame of shelves with goods on them, the goods' faces in a pattern (gondolas run 36 m: never a box a tin) */
    const n=Math.max(2,Math.min(5,Math.round(H/.45))),two=W>1;
    for(const sg of [-1,1])K.box(sg*L/2-(sg>0?.04:0),-W/2,0,sg*L/2+(sg<0?.04:0),W/2,H,tone(wood,.85));
    if(two)K.box(-L/2,-.03,0,L/2,.03,H,tone(wood,.8));else K.box(-L/2,W/2-.04,0,L/2,W/2,H,tone(wood,.8));
    for(let i=0;i<n;i++){const z=.12+i*(H-.2)/n,goods=['#a63c30','#d0b04a','#3d6aa8','#4f8a4a','#c9c4b8','#8a5a9a'][Math.floor(hash2(o.id,i)*6)];
     K.box(-L/2+.04,-W/2+.02,z-.03,L/2-.04,W/2-.02,z,'#9a9a94');
     if(two)for(const sg of [-1,1])K.box(-L/2+.05,sg>0?.04:-W/2+.04,z,L/2-.05,sg>0?W/2-.04:-.04,z+Math.min(.34,(H-.2)/n-.06),goods,PLANK(.25));
     else K.box(-L/2+.05,-W/2+.04,z,L/2-.05,W/2-.06,z+Math.min(.34,(H-.2)/n-.06),goods,PLANK(.25));}
    break;}
   case 'bed':K.box(-L/2,-W/2,0,L/2,W/2,H*.55,tone(wood,.9));K.box(-L/2+.03,-W/2+.03,H*.55,L/2-.03,W/2-.03,H*.86,'#c8c7bc');
    K.box(L/2-.5,-W/2+.1,H*.86,L/2-.08,W/2-.1,H,'#e4e2d8');break;
   case 'bunk':{for(const s of [-L/2,L/2-.05])for(const t of [-W/2,W/2-.05])K.box(s,t,0,s+.05,t+.05,H,'#5b6064');
    for(const z of [.35,Math.min(H-.15,1.35)]){K.box(-L/2,-W/2,z-.05,L/2,W/2,z,'#5b6064');K.box(-L/2+.05,-W/2+.05,z,L/2-.05,W/2-.05,z+.12,'#6f7259');}break;}
   case 'sofa':K.box(-L/2,-W/2,0,L/2,W/2,H*.5,wood);K.box(-L/2,W/2-Math.min(.22,W*.3),H*.5,L/2,W/2,H,tone(wood,.88));
    for(const sg of [-1,1])K.box(sg*L/2-(sg>0?.14:0),-W/2,H*.5,sg*L/2+(sg<0?.14:0),W/2,H*.75,tone(wood,.92));break;
   case 'seats':K.box(-L/2,-W/2,.38,L/2,W/2*.3,.46,wood);K.box(-L/2,W/2*.4,.2,L/2,W/2,H,tone(wood,.85));K.box(-L/2,-W/2+.1,0,L/2,-W/2+.14,.38,DARK);break;
   case 'bench':K.box(-L/2,-W/2,H-.06,L/2,W/2,H,wood,PLANK(.12));legs(H-.06);break;
   case 'rail':for(const sg of [-1,1])K.box(sg*L/2-(sg>0?.04:0),-.02,0,sg*L/2+(sg<0?.04:0),.02,H,'#7a7f82');
    K.box(-L/2,-.02,H-.05,L/2,.02,H,'#7a7f82');K.box(-L/2+.08,-W/2+.05,H*.35,L/2-.08,W/2-.05,H-.08,['#5a6f8a','#8a4a4a','#4a4a4a','#b0a68a'][Math.floor(hash2(o.id,9)*4)],PLANK(.15));break;
   case 'kiosk':K.box(-L/2,-W/2,0,L/2,W/2,H*.5,wood);K.box(-L/2+.05,-W/2+.05,H*.5,L/2-.05,W/2-.05,H*.85,'#30393d',GLASS0);K.box(-L/2,-W/2,H*.85,L/2,W/2,H,'#c7b15a');break;
   case 'pillar':K.cyl(0,0,0,H,Math.min(L,W)/2,10,wood);break;
   case 'planter':K.box(-L/2,-W/2,0,L/2,W/2,H*.85,wood);K.quad([-L/2+.08,-W/2+.08,H*.82],[L/2-.08,-W/2+.08,H*.82],[L/2-.08,W/2-.08,H*.82],[-L/2+.08,W/2-.08,H*.82],[0,0,1],'#4a3c2c');
    K.cyl(0,0,H*.82,H,Math.min(L,W)*.32,6,'#56703f',null,true,Math.min(L,W)*.2);break;
   case 'fountain':{const r=Math.min(L,W)/2;K.cyl(0,0,0,H,r,12,wood,null,false);K.cyl(0,0,H*.4,H*.4+.01,r-.15,12,'#4d6a78',null,true,r-.15);K.cyl(0,0,0,H,r*.12,6,tone(wood,.9));break;}
   case 'bath':K.box(-L/2,-W/2,0,L/2,W/2,H,'#e8e8e2');K.quad([-L/2+.08,-W/2+.08,H-.004],[L/2-.08,-W/2+.08,H-.004],[L/2-.08,W/2-.08,H-.004],[-L/2+.08,W/2-.08,H-.004],[0,0,1],'#b9bdbb');break;
   case 'pole':K.cyl(0,0,0,H,Math.min(.05,Math.min(L,W)/2),6,wood);break;
   case 'bins':{const r=Math.min(W/2,L/4);for(const sg of [-1,1])K.cyl(sg*L/4,0,0,H,r*.9,8,'#4a5a48',null,true,r,DARK);break;}
   case 'car':return SHAPES.car(K,o);
   case 'shed':K.box(-L/2,-W/2,0,L/2,W/2,H*.8,wood,PLANK(.15),{body:true});
    K.quad([-L/2,-W/2,H*.8],[L/2,-W/2,H*.8],[L/2,W/2,H],[-L/2,W/2,H],[0,-.2,1],'#5c6062',SHEETV);break;
   case 'rack':return SHAPES.rack(K,o);
   case 'stove':{
    /* a Russian stove whitewashed (or a kitchen's iron one): its mouth dark on one face */
    const brick=o.material==='brick',c=brick?'#e6e0d2':'#3f4446';
    K.box(-L/2,-W/2+.01,0,L/2,W/2,H,c,brick?null:{id:5});
    K.quad([-L*.2,-W/2,H*(brick?.45:.3)],[L*.2,-W/2,H*(brick?.45:.3)],[L*.2,-W/2,H*(brick?.7:.6)],[-L*.2,-W/2,H*(brick?.7:.6)],[0,-1,0],'#1f1d1b');
    break;}
   case 'barrel':{const r=Math.min(L,W)/2;K.cyl(0,0,0,H,r*.92,10,wood,PLANK(.12),true,null,tone(wood,.8));for(const z of [H*.18,H*.82])K.cyl(0,0,z-.03,z+.03,r,10,'#3b3d3e');break;}
   case 'crates':K.box(-L/2,-W/2,0,L/2,W/2,H*.55,wood,PLANK(.2));K.box(-L/2+.08,-W/2+.08,H*.55,L/2*.6,W/2*.7,H,tone(wood,.92),PLANK(.2));break;
   case 'machine':K.box(-L/2+.05,-W/2+.05,0,L/2-.05,W/2-.05,H*.85,wood,{id:5});K.box(-L/2,-W/2,H*.85,L/2,W/2,H,tone(wood,.8),{id:5});
    K.quad([-L*.3,-W/2+.04,H*.45],[L*.1,-W/2+.04,H*.45],[L*.1,-W/2+.04,H*.75],[-L*.3,-W/2+.04,H*.75],[0,-1,0],'#9aa39b');break;
   case 'pallet':K.box(-L/2,-W/2,0,L/2,W/2,.14,'#9b8461',PLANK(.15));if(H>.3)K.box(-L/2+.05,-W/2+.05,.14,L/2-.05,W/2-.05,H,'#b9ad92',PLANK(.4));break;
   case 'safe':K.box(-L/2,-W/2+.01,0,L/2,W/2,H,'#4c5455',{id:5});K.quad([-L/2+.06,-W/2,.08],[L/2-.06,-W/2,.08],[L/2-.06,-W/2,H-.08],[-L/2+.06,-W/2,H-.08],[0,-1,0],'#5b6466');break;
   case 'stand':K.cyl(0,0,0,H-.05,Math.min(.04,Math.min(L,W)/4),6,'#6e6a5c');K.cyl(0,0,H-.05,H,Math.min(L,W)/2,8,'#a08a4a',null,true);break;
   default:return false;
  }
 }
};
/* the shapes by name (a fixture, a piece of furniture, or a drawing-only o.shape on a structure that has neither) */
const FIX_SHAPES=new Set(['car','fuel tank','silo','bowser','cart','stairs','container','wagon','crane','hull','kiosk','stall','bench','bin',
 'bollard','lamp','sign','fence','gate','well','woodpile','haystack','monument','garage','shed','gun','rack','crate','pole','bund','barrier','deck',
 'boulder','drystone','log','rubble']);
BG.shapeOf=function(o     ){
 const f=o.fixture;
 if(f==='aircraft')return 'aircraft';
 if(f==='tower')return (o.z||0)>0?'cab':null;
 if(f==='berm')return 'bund';   // build-kit.js's gun pit: an earth bank
 if(f&&FIX_SHAPES.has(f))return f;
 if(f)return null;
 if(typeof o.furniture==='string'&&FURN[o.furniture])return 'furniture';
 if(typeof o.shape==='string'&&SHAPES[o.shape]&&o.shape!=='furniture')return o.shape;
 return null;
};
BG.SHAPES=SHAPES;
function drawShape(name     ,o     ,b     ,zg     ,x0     ,y0     ,z0     ,x1     ,y1     ,z1     ,add     ){
 if(!(b.w>.05&&b.d>.05&&z1-z0>.02))return false;
 const K=Kit(add,o,b,zg,x0,y0,z0,x1,y1,z1);
 let ok;try{ok=SHAPES[name](K,o);}catch(e){return false;}
 return ok!==false;
}

/* ==================================================================================================================
   Pristan 7.10 — THE LOOK OF A BUILDING (b.look; drawing only, the battle never reads it).

   A building with a kind gets the look of its kind (LOOK_DEFAULTS), its palette chosen by its seed (look.seed, else its
   id with the battle's): so a generated district, a grown town and the airfield get facades and roofs without anybody
   writing a look for them, and a builder gives only what differs. The colours and proportions are EST, from the
   provincial towns of the Line's model (render in ochre, cream, mint or pink with white trim; red-brown and silicate
   brick; cream panel blocks; faded boarding; galvanised, green or red sheet roofs).
   ================================================================================================================== */
const CODES     ={
 finish:{masonry:0,render:1,panel:2,brick:3,sheet:4,boards:5,log:6,stone:7,precast:8,glass:9},
 windows:{none:0,punched:1,pair:2,ribbon:3,arched:4,slit:5,curtain:6},
 ground:{plain:0,plinth:1,shops:2,loading:3,rustic:4},
 balconies:{none:0,cantilever:1,loggia:2,french:3},
 roof:{none:0,flat:1,gable:2,hip:3,shed:4,barrel:5,dome:6,onion:7},
 roofMaterial:{membrane:0,gravel:1,tile:2,sheet:3,slate:4,shingle:5,copper:6,glass:7}
};
BG.CODES=CODES;
const PAL     ={
 render:['#d6b46a','#e2d29a','#a9c6ad','#d8aa9f','#e8e3d6','#e5d9be','#c9b48c','#a8b9c9'],
 brick:['#8e4b36','#97553e','#7f4532','#a46448','#cbc7bb'],
 panel:['#ddd5c1','#cfcdc4','#d9cfb6','#c6c8c2'],
 boards:['#6f8a6a','#6b84a0','#b79a5a','#8a8378','#7f6f5d','#9a7a52'],
 log:['#6e5a45','#5f4e3d','#7b6650'],
 stone:['#b9b2a1','#a7a291','#c6bea9'],
 precast:['#bcbcb4','#c8c2b2','#aeb2b0'],
 sheet:['#8d9396','#7f8a86','#93918a','#6e7c74'],
 masonry:['#ffffff'],
 glass:['#5d6a72'],
 trim:{render:['#f1ede4','#e9e4d8','#f4f1ea'],brick:['#e6e1d5','#d8d2c4'],boards:['#f1eee6','#e8e3d6','#c9d7d2'],log:['#e9e5da','#d7b77a'],
  _:['#e2ded4','#cfcac0']},
 accent:['#3f6e5a','#7a3a30','#3b5a86','#8a6a2e','#5a4a3a'],
 roof:{membrane:['#5b5e60','#66676a','#525659'],gravel:['#8a8780','#7d7b75'],tile:['#9b4a32','#8a4330','#a45a3e'],sheet:['#8d9396','#5f7d5c','#8a3f33','#6b7f8f','#7a7c74'],
  slate:['#5c6670','#4f5862'],shingle:['#6f6253','#7d6d5a'],copper:['#6f9d8a','#7aa592'],glass:['#3a4a52']}
};
BG.PALETTES=PAL;
const R0={kind:'flat',material:'membrane',parapet:.6,eaves:.3,pitch:30,clutter:'none'};
const LOOK_DEFAULTS     ={
 /* houses and cottages (house-plan.js, district-gen.js, the kit's 'house'), by what their walls are of */
 house:{finish:{brick:['brick','render'],wood:'boards',frame:'boards',veneer:'render',concrete:'render',_:['render','render','brick','boards']},
  storeyH:2.9,windows:'punched',bay:3.2,shutters:[0,0,.5],blinds:.3,ground:'plinth',lit:.2,wear:[.2,.5],pipes:true,
  roof:{kind:['gable','gable','hip'],material:['tile','sheet','sheet','slate','shingle'],pitch:[30,42],eaves:.45,parapet:0,clutter:'house'}},
 apartment:{finish:['panel','brick','render'],storeyH:2.8,windows:'pair',bay:3.2,balconies:'cantilever',lit:.25,wear:[.3,.6],canopy:true,pipes:true,
  roof:{kind:'flat',material:'membrane',parapet:.6,clutter:'flats'}},
 office:{finish:['render','precast','brick'],storeyH:3.3,windows:'ribbon',bay:3.6,lit:.12,canopy:true,roof:{kind:'flat',material:'gravel',parapet:.5,clutter:'office'}},
 school:{finish:['brick','render'],storeyH:3.4,windows:'punched',win:{w:2.2,h:1.7,sill:.9},bay:3.6,lit:.06,roof:{kind:'flat',material:'membrane',parapet:.5,clutter:'office'}},
 church:{finish:'render',colour:['#ece9e1','#efe6d2'],trim:['#d9cfae'],windows:'arched',storeyH:4,bay:4,win:{w:1.2,h:2.6,sill:1.6},lit:.03,cornice:true,
  roof:{kind:'gable',material:['sheet','tile'],colour:{sheet:['#4f6b4f','#5f7a62']},pitch:40,eaves:.4,parapet:0,clutter:'church'}},
 warehouse:{finish:{steel:'sheet',_:['brick','brick','sheet']},storeyH:4.5,windows:'slit',bay:4.5,ground:'loading',lit:.02,
  roof:{kind:['gable','flat'],material:'sheet',pitch:12,eaves:.35,parapet:.4,clutter:'industrial'}},
 factory:{finish:{steel:'sheet',_:['brick','sheet','precast']},storeyH:5,windows:'ribbon',bay:6,ground:'loading',lit:.04,
  roof:{kind:['gable','shed','flat'],material:'sheet',pitch:15,eaves:.3,parapet:.4,clutter:'industrial'}},
 station:{finish:['brick','render'],storeyH:4,windows:'arched',bay:4,cornice:true,roof:{kind:'hip',material:'sheet',pitch:25,eaves:.6,parapet:0,clutter:'house'}},
 courtyard:{finish:['render','brick'],storeyH:3,windows:'punched',bay:3.2,roof:{kind:'flat',material:'membrane',parapet:.6,clutter:'flats'}},
 /* the airfield's (airfield.js shell kinds) */
 flats:{finish:'panel',storeyH:2.8,windows:'pair',bay:3.2,balconies:'cantilever',lit:.25,wear:[.3,.6],canopy:true,pipes:true,
  roof:{kind:'flat',material:'membrane',parapet:.6,clutter:'flats'}},
 hangar:{finish:'sheet',colour:['#8d9396','#7f8a86'],windows:'none',ground:'loading',lit:0,storeyH:12,roof:{kind:'barrel',material:'sheet',parapet:0,eaves:.2,clutter:'none'}},
 terminal:{finish:'precast',windows:'ribbon',storeyH:4,bay:6,ground:'shops',canopy:true,roof:{kind:'flat',material:'membrane',parapet:.6,clutter:'office'}},
 tower:{finish:'render',windows:'ribbon',storeyH:3.5,roof:{kind:'flat',material:'membrane',parapet:.5,clutter:'office'}},
 mall:{finish:'precast',windows:'none',ground:'shops',lit:0,roof:{kind:'flat',material:'gravel',parapet:.8,clutter:'office'}},
 barracks:{finish:'brick',windows:'punched',storeyH:3.5,lit:.1,pipes:true,roof:{kind:'hip',material:'sheet',pitch:22,eaves:.5,parapet:0,clutter:'house'}},
 garage:{finish:'brick',windows:'none',roof:{kind:'shed',material:'sheet',pitch:6,eaves:.2,parapet:0,clutter:'none'}},
 /* the kit's kinds (build-kit.js writes its own; this is what such a building has without one) */
 merchant:{finish:['brick','render','render'],storeyH:3.4,windows:'punched',bay:3.2,ground:'plinth',cornice:true,pipes:true,
  roof:{kind:'hip',material:'sheet',pitch:25,eaves:.5,parapet:0,clutter:'house'}},
 izba:{finish:['boards','log'],storeyH:2.8,windows:'punched',win:{w:1,h:1.2,sill:1},bay:2.6,shutters:.8,lit:.2,
  roof:{kind:'gable',material:['sheet','shingle'],pitch:38,eaves:.5,parapet:0,clutter:'house'}},
 market:{finish:'render',storeyH:5,windows:'arched',roof:{kind:'gable',material:'sheet',pitch:20,eaves:.4,parapet:0,clutter:'market'}},
 shed:{finish:['boards','sheet'],windows:'none',lit:0,roof:{kind:'shed',material:'sheet',pitch:10,eaves:.25,parapet:0,clutter:'none'}},
 bath:{finish:'log',windows:'slit',roof:{kind:'gable',material:'sheet',pitch:30,eaves:.4,parapet:0,clutter:'house'}},
 canteen:{finish:'render',windows:'punched',bay:3.6,roof:{kind:'flat',material:'membrane',parapet:.4,clutter:'office'}},
 elevator:{finish:'render',colour:['#d8d2c4'],windows:'slit',storeyH:4,lit:.02,roof:{kind:'flat',material:'membrane',parapet:.5,clutter:'industrial'}},
 fort:{finish:'brick',windows:'slit',lit:.05,roof:{kind:'flat',material:'gravel',parapet:.8,clutter:'none'}},
 kiosk:{finish:'sheet',windows:'ribbon',lit:.1,roof:{kind:'flat',material:'sheet',parapet:0,eaves:.3,clutter:'none'}},
 guardhouse:{finish:'brick',windows:'punched',lit:.3,roof:{kind:'hip',material:'sheet',pitch:20,eaves:.4,parapet:0,clutter:'house'}},
 /* anything else with a kind: rendered, punched windows, a flat roof */
 _:{finish:{brick:['brick','render'],wood:'boards',frame:'boards',concrete:['render','precast'],steel:'sheet',_:'render'},windows:'punched',
  roof:{kind:'flat',material:'membrane',parapet:.5,clutter:'none'}}
};
LOOK_DEFAULTS.cottage=LOOK_DEFAULTS.house;LOOK_DEFAULTS.flat=LOOK_DEFAULTS.apartment;
BG.LOOK_DEFAULTS=LOOK_DEFAULTS;
/* What the pieces of a building say of it: the foot of its walls (the lowest seated base of a wall piece standing on the
   ground), how tall they stand, its anchor (the lowest-id piece taller than 2 m: a full-height pier, never a sill), the
   walls' thickness, and whether a builder gave it a real roof slab. `pieces` are the objects with o.building === b.id,
   `boxOf` the battle's box of each (seat.js). */
BG.buildingInfo=function(b     ,pieces     ,boxOf     ){
 let zBase=Infinity,zLow=Infinity,zTop=-Infinity,anchor=-1,roofSlab=false,t=0,tn=0;
 for(const o of pieces){
  if(!o||!(o.h>0))continue;
  if(o.roofSlab)roofSlab=true;
  if(o.furniture||o.leaf||o.slab||o.roofSlab||o.fixture)continue;
  const q=boxOf(o);
  if(q.z<zLow)zLow=q.z;
  if(!((o.z||0)>0)&&q.z<zBase)zBase=q.z;
  if(q.z+q.h>zTop)zTop=q.z+q.h;
  if(o.h>2&&(anchor<0||o.id<anchor))anchor=o.id;
  if(o.h>2&&tn<12){t+=Math.min(o.w,o.d);tn++;}
 }
 if(!(zBase<Infinity))zBase=zLow<Infinity?zLow:0;
 return{zBase,top:zTop>-Infinity?Math.max(.5,zTop-zBase):3,anchor,roofSlab,t:tn?t/tn:.3};
};
/* the field `k` of the look: the builder's, else the kind's (a list chosen by the hash), else the fallback */
function lk(look     ,def     ,k     ,h     ,fb     ){const v=look&&look[k]!=null?look[k]:def&&def[k]!=null?def[k]:fb;return Array.isArray(v)?pick(v,h):v;}
/* The look of building b resolved, every field given: its own b.look over its kind's defaults. info is
   BG.buildingInfo's; seed the battle's. Null when it has neither a look nor a kind. */
BG.lookOf=function(b     ,info     ,seed     ,extra     ){
 const own=b&&b.look;if(!b||!own&&!b.kind)return null;
 const I=info||{zBase:0,top:3,anchor:-1,roofSlab:false,t:.3};
 const def=LOOK_DEFAULTS[b.kind]||LOOK_DEFAULTS._;
 const sd=own&&own.seed!=null?own.seed|0:Math.floor(hash2(b.id|0,(seed|0)^0x5eed)*2147483647);
 const H=(k     )=>hash2(sd,k);
 let fin=own&&own.finish;
 if(!fin){const f=def.finish;fin=f&&typeof f==='object'&&!Array.isArray(f)?pick(f[b.material]!=null?f[b.material]:f._,H(1)):pick(f,H(1));}
 if(CODES.finish[fin]==null)fin='render';
 const pal=PAL[fin]||PAL.render;
 const colour=lk(own,def,'colour',H(2),pick(pal,H(2)));
 const trimPal=PAL.trim[fin]||PAL.trim._;
 const L     ={b:b.id,kind:b.kind||'',finish:fin,colour,trim:lk(own,def,'trim',H(3),pick(trimPal,H(3))),accent:lk(own,def,'accent',H(4),pick(PAL.accent,H(4))),
  x0:own&&own.x0!=null?own.x0:b.x-b.w/2,y0:own&&own.y0!=null?own.y0:b.y-b.d/2,w:own&&own.w!=null?own.w:b.w,d:own&&own.d!=null?own.d:b.d,
  zBase:own&&own.zBase!=null?own.zBase:I.zBase,t:own&&own.t!=null?own.t:I.t};
 L.top=own&&own.top!=null?own.top:I.top;
 L.storeyH=lk(own,def,'storeyH',H(5),3);
 L.storeys=Math.max(1,Math.min(100,own&&own.storeys!=null?own.storeys|0:Math.max(1,Math.round(L.top/L.storeyH-.15))));
 L.groundH=own&&own.groundH!=null?own.groundH:L.storeys>1?Math.max(2.4,L.top-(L.storeys-1)*L.storeyH):L.top;
 /* a building whose upper storeys the battle raised for real (town-raise.js: b.upper) has nothing painted over them */
 const raised=b.upper&&b.upper.length;
 L.paintFrom=own&&own.paintFrom!=null?own.paintFrom|0:raised?L.storeys:1;
 L.bay=lk(own,def,'bay',H(6),3);L.phase=own&&own.phase!=null?own.phase:L.bay/2;
 const wd=Object.assign({w:1.4,h:1.1,sill:.95},def.win||null,own&&own.win||null);L.win=wd;
 L.windows=lk(own,def,'windows',H(7),'punched');
 L.shutters=lk(own,def,'shutters',H(8),0);L.blinds=lk(own,def,'blinds',H(9),.25);
 L.balconies=lk(own,def,'balconies',H(10),'none');L.ground=lk(own,def,'ground',H(11),'plain');
 L.glass=lk(own,def,'glass',H(12),'whole');L.wear=lk(own,def,'wear',H(13),.3);L.lit=lk(own,def,'lit',H(14),.15);
 L.canopy=!!lk(own,def,'canopy',H(15),false);L.cornice=!!lk(own,def,'cornice',H(16),false);L.pipes=!!lk(own,def,'pipes',H(17),false);
 L.signs=own&&own.signs||null;L.seed=sd;
 /* (the look's second pass) bands of colour round the walls' top, as a retail box wears its owner's colours */
 L.bands=own&&Array.isArray(own.bands)?own.bands:null;
 const rd=Object.assign({},R0,def.roof||null),ro=own&&own.roof||{};
 let rk=ro.kind!=null?ro.kind:extra&&extra.roofForm&&!(own&&own.roof)?extra.roofForm:pick(rd.kind,H(20));
 if(b.ruined||b.roofless)rk='none';
 if(b.courtyards&&b.courtyards.length&&rk!=='none'&&rk!=='flat')rk='flat';
 if(CODES.roof[rk]==null)rk='flat';
 let rm=ro.material!=null?ro.material:pick(rd.material,H(21));if(CODES.roofMaterial[rm]==null)rm='sheet';
 const rcol=ro.colour!=null?ro.colour:pick(rd.colour&&rd.colour[rm]||PAL.roof[rm]||PAL.roof.sheet,H(22));
 const pitched=rk==='gable'||rk==='hip'||rk==='shed';
 L.roof={kind:rk,material:rm,colour:rcol,pitch:ro.pitch!=null?ro.pitch:pick(rd.pitch,H(23)),parapet:ro.parapet!=null?ro.parapet:pitched?0:rd.parapet,
  eaves:ro.eaves!=null?ro.eaves:rd.eaves,ridge:ro.ridge||(L.w>=L.d?'x':'y'),clutter:ro.clutter!=null?ro.clutter:rd.clutter,slab:!!(ro.slab||I.roofSlab),
  skylights:Array.isArray(ro.skylights)?ro.skylights:null};
 if(typeof L.roof.pitch!=='number')L.roof.pitch=30;
 L.roofSlab=L.roof.slab;
 L.anchor=own&&own.anchor!=null?own.anchor:I.anchor;
 L.balconySide=own&&own.balconySide||frontOf(b,L);
 /* how far anything of it stands out past the walls: the lift's footprint is widened by it */
 L.reach=Math.max(.3,L.roof.eaves||0,L.balconies==='cantilever'?1.25:0,L.canopy?1.05:0,L.cornice?.3:0)+.1;
 L.F=CODES.finish[fin];L.W=CODES.windows[L.windows]||0;L.G=CODES.ground[L.ground]||0;L.B=CODES.balconies[L.balconies]||0;
 L.RK=CODES.roof[rk];L.RM=CODES.roofMaterial[rm];
 return L;
};
/* the side most of its outside doors are in (a block of flats' yard side), else its south */
function frontOf(b     ,L     ){
 const n     ={n:0,s:0,e:0,w:0};
 for(const d of b.doors||[]){if(!d.exterior)continue;
  if(d.axis==='h')n[Math.abs(d.y-L.y0)<Math.abs(d.y-(L.y0+L.d))?'n':'s']++;else n[Math.abs(d.x-L.x0)<Math.abs(d.x-(L.x0+L.w))?'w':'e']++;}
 let best='s',k=0;for(const s of ['s','n','e','w'])if(n[s]>k){k=n[s];best=s;}
 return best;
}
/* Which side of its building a wall piece stands in (its outer face that way), or null for a piece inside it. */
BG.sideOf=function(o     ,L     ){
 const tol=Math.max(.3,Math.min(o.w,o.d)*.8),xa=L.x0,xb=L.x0+L.w,ya=L.y0,yb=L.y0+L.d;
 const alongX=o.w>o.d+1e-6,alongY=o.d>o.w+1e-6;
 if(!alongY){if(Math.abs(o.y-ya)<tol&&o.x>xa-tol&&o.x<xb+tol)return 'n';if(Math.abs(o.y-yb)<tol&&o.x>xa-tol&&o.x<xb+tol)return 's';}
 if(!alongX){if(Math.abs(o.x-xa)<tol&&o.y>ya-tol&&o.y<yb+tol)return 'w';if(Math.abs(o.x-xb)<tol&&o.y>ya-tol&&o.y<yb+tol)return 'e';}
 return null;
};
/* Whether a slab is raised (an upper floor, a roof): kept out of the light's occluder heights (gl-world.js) so that a
   flash or a fire still lights the room under it (r2 §3.2), and out of the boxes near a body. */
BG.raisedSlab=(o     )=>!!(o&&(o.roofSlab||o.slab&&(o.z||0)>=1.8));

/* ---- BG.building: what a building has besides its walls ---------------------------------------------------------
   Its roof, roof plant, balconies, canopies, cornice, drainpipes and signs, as parts (as BG.parts gives them), each
   with its material ({id: 9 facade, 10 roof}, a role) or its own colour; `roof` marks what belongs to the roof (drawn
   only while roofs are), `above` what is wholly above the cut. Pure: the same building gives the same parts wherever
   and whenever it is asked, so 7.9's squares hold what the whole build held. */
const ROLE={wall:0,top:1,parapet:2,trim:3,accent:4,gable:5,surface:0,eave:1,plant:2,glassRoof:3};
BG.ROLE=ROLE;
BG.building=function(b     ,anchorBox     ,L     ){
 if(!L)L=BG.lookOf(b,anchorBox?{zBase:anchorBox.z,top:anchorBox.h,anchor:-1,roofSlab:false,t:.3}:null,0);
 const parts       =[];if(!L)return{parts,reach:0};
 const add=(p     )=>{parts.push(p);return p;};
 const t=L.t,X0=L.x0-t/2,Y0=L.y0-t/2,X1=L.x0+L.w+t/2,Y1=L.y0+L.d+t/2,zb=L.zBase,zt=zb+L.top,R=L.roof,h=(k     )=>hash2(L.seed,k);
 const M9=(role     )=>({id:9,role}),M10=(role     )=>({id:10,role});
 const box=(x0     ,y0     ,z0     ,x1     ,y1     ,z1     ,mat     ,c     ,extra     )=>{if(!(x1-x0>EPS&&y1-y0>EPS&&z1-z0>EPS))return null;
  return add(Object.assign({t:'box',x0,y0,z0,x1,y1,z1,paint:'look',mat,c,u0x:L.x0,u0y:L.y0,zBase:zb},extra||null));};
 const quad     =(a     ,q     ,c     ,d     ,n     ,mat     ,col     ,extra      )=>add(Object.assign({t:'quad',p:[a,q,c,d],n:nrm(n),paint:'look',mat,c:col},extra||null));
 const tri=(a     ,q     ,c     ,n     ,mat     ,col     ,extra     )=>add(Object.assign({t:'tri',p:[a,q,c],n:nrm(n),paint:'look',mat,c:col},extra||null));
 const RF={roof:true};
 /* ---- the roof ---- */
 let roofZ     =()=>zt;   // the roof's height over a point, for what stands on it
 const along=R.ridge!=='y',Ls=along?X1-X0:Y1-Y0,Hq=along?(Y1-Y0)/2:(X1-X0)/2,sc=along?(X0+X1)/2:(Y0+Y1)/2,qc=along?(Y0+Y1)/2:(X0+X1)/2;
 /* local (s along the ridge from the middle, q across it, z) to world, and a normal likewise */
 const W3=(s     ,q     ,z     ,u      ,v      )=>{const p=along?[sc+s,qc+q,z]:[qc+q,sc+s,z];if(u!==undefined)p.push(u,v);return p;};
 const WN=(ns     ,nq     ,nz     )=>along?[ns,nq,nz]:[nq,ns,nz];
 /* the facade's own u (metres from the building's corner along the face) and v (up from its foot) at a world point */
 const fuv=(p     ,ax     )=>[ax==='x'?p[0]-L.x0:p[1]-L.y0,p[2]-zb];
 const gable=(pts     ,n     ,ax     )=>tri(pts[0].concat(fuv(pts[0],ax)),pts[1].concat(fuv(pts[1],ax)),pts[2].concat(fuv(pts[2],ax)),n,M9(ROLE.gable),undefined,RF);
 const tn=Math.tan(Math.max(2,Math.min(65,R.pitch))*Math.PI/180),slopeLen=(x     )=>x*Math.sqrt(1+tn*tn);
 /* the eaves, and the fascia board under them (10 cm), kept above 2.4 m over the ground where they stand out more than
    the 15 cm a man may brush past: a low house gets a shorter overhang, a shed none to speak of */
 const pitchedRoof=R.kind==='gable'||R.kind==='hip'||R.kind==='shed',eMax=pitchedRoof?(L.top-2.42-.1)/tn:L.top-2.42;
 const e=Math.max(0,Math.min(R.eaves||0,Math.max(.14,eMax)));
 if(R.kind==='flat'){
  const p=Math.max(0,R.parapet||0);
  if(p>=.05){
   const zr=zt-p;roofZ=()=>zr;
   if(!L.roofSlab){
    /* the surface inside the parapet, the open courts left out */
    let rects=[[L.x0+t/2,L.y0+t/2,L.x0+L.w-t/2,L.y0+L.d-t/2]];
    for(const c of b.courtyards||[])rects=cut(rects,[c.x0-t/2,c.y0-t/2,c.x1+t/2,c.y1+t/2]);
    for(const r of b.rooms||[])if(r.roof===false)rects=cut(rects,[r.x0-t/2,r.y0-t/2,r.x1+t/2,r.y1+t/2]);
    for(const s of R.skylights||[])rects=cut(rects,[s.x0,s.y0,s.x1,s.y1]);
    for(const [a0,c0,a1,c1] of rects)quad([a0,c0,zr,a0,c0],[a1,c0,zr,a1,c0],[a1,c1,zr,a1,c1],[a0,c1,zr,a0,c1],[0,0,1],M10(ROLE.surface),undefined,RF);
   }
   /* glass let into it (look.roof.skylights: a mall's atrium, a market's lantern): a low upstand and the glass on it,
      in world metres */
   for(const s of R.skylights||[]){
    const k=Math.min(.6,(s.x1-s.x0)/4,(s.y1-s.y0)/4);
    box(s.x0,s.y0,zr,s.x1,s.y1,zr+.35,M10(ROLE.eave),tone(L.trim,.85),Object.assign({noTop:true},RF));
    quad([s.x0,s.y0,zr+.35],[s.x1,s.y0,zr+.35],[s.x1-k,s.y0+k,zr+.35+k*.6],[s.x0+k,s.y0+k,zr+.35+k*.6],[0,-.6,1],M10(ROLE.glassRoof),undefined,RF);
    quad([s.x1,s.y1,zr+.35],[s.x0,s.y1,zr+.35],[s.x0+k,s.y1-k,zr+.35+k*.6],[s.x1-k,s.y1-k,zr+.35+k*.6],[0,.6,1],M10(ROLE.glassRoof),undefined,RF);
    quad([s.x1,s.y0,zr+.35],[s.x1,s.y1,zr+.35],[s.x1-k,s.y1-k,zr+.35+k*.6],[s.x1-k,s.y0+k,zr+.35+k*.6],[.6,0,1],M10(ROLE.glassRoof),undefined,RF);
    quad([s.x0,s.y1,zr+.35],[s.x0,s.y0,zr+.35],[s.x0+k,s.y0+k,zr+.35+k*.6],[s.x0+k,s.y1-k,zr+.35+k*.6],[-.6,0,1],M10(ROLE.glassRoof),undefined,RF);
    quad([s.x0+k,s.y0+k,zr+.35+k*.6],[s.x1-k,s.y0+k,zr+.35+k*.6],[s.x1-k,s.y1-k,zr+.35+k*.6],[s.x0+k,s.y1-k,zr+.35+k*.6],[0,0,1],M10(ROLE.glassRoof),undefined,RF);
   }
  }else{
   /* no parapet: the slab laid over the walls, a little over them, its edge a fascia */
   const zr=zt+.18;roofZ=()=>zr;
   box(X0-e,Y0-e,zt,X1+e,Y1+e,zr,M10(ROLE.eave),R.colour,Object.assign({bottom:true,topMat:M10(ROLE.surface)},RF));
  }
 }else if(R.kind==='gable'||R.kind==='hip'){
  const rise=Hq*tn,ze=zt-e*tn,Q=Hq+e,S=Ls/2+(R.kind==='gable'?e:e),zr=zt+rise,sl=slopeLen(Q);
  const ridge=R.kind==='hip'?Math.max(0,Ls/2-Hq):Ls/2+e;
  roofZ=(x     ,y     )=>{const q=Math.abs((along?y:x)-qc),s=Math.abs((along?x:y)-sc);let z=zr-q*tn;if(R.kind==='hip')z=Math.min(z,zr-(s-ridge)*tn);return z;};
  for(const sg of [-1,1]){
   /* the long planes: from the eave up to the ridge (u along the ridge, v up the slope from the eave) */
   quad(W3(-S,sg*Q,ze,-S,0),W3(S,sg*Q,ze,S,0),W3(ridge,0,zr,ridge,sl),W3(-ridge,0,zr,-ridge,sl),WN(0,sg*tn,1),M10(ROLE.surface),undefined,RF);
   /* the soffit under the eave, and the fascia board along it */
   quad(W3(-S,sg*Hq,zt-.02),W3(S,sg*Hq,zt-.02),W3(S,sg*Q,ze-.02),W3(-S,sg*Q,ze-.02),[0,0,-1],M10(ROLE.eave),R.colour,RF);
   quad(W3(-S,sg*Q,ze-.1),W3(S,sg*Q,ze-.1),W3(S,sg*Q,ze),W3(-S,sg*Q,ze),WN(0,sg,0),M10(ROLE.eave),tone(L.trim,.92),RF);
  }
  if(R.kind==='gable'){
   for(const sg of [-1,1]){
    /* the gable's triangle, in the walls' finish, flush with the end wall; the verges' boards over it */
    gable([W3(sg*Ls/2,-Hq,zt),W3(sg*Ls/2,Hq,zt),W3(sg*Ls/2,0,zr)],WN(sg,0,0),along?'y':'x');
    for(const sq of [-1,1])quad(W3(sg*S,sq*Q,ze-.1),W3(sg*S,0,zr-.1),W3(sg*S,0,zr),W3(sg*S,sq*Q,ze),WN(sg,0,0),M10(ROLE.eave),tone(L.trim,.92),RF);
   }
  }else{
   /* the hip's ends: a triangle down to each end's eave */
   for(const sg of [-1,1])tri(W3(sg*S,-Q,ze,-Q,0),W3(sg*S,Q,ze,Q,0),W3(sg*ridge,0,zr,0,sl),WN(sg*tn,0,1),M10(ROLE.surface),undefined,RF);
   for(const sg of [-1,1])quad(W3(sg*S,-Q,ze-.1),W3(sg*S,Q,ze-.1),W3(sg*S,Q,ze),W3(sg*S,-Q,ze),WN(sg,0,0),M10(ROLE.eave),tone(L.trim,.92),RF);
  }
  /* the ridge's cap */
  if(ridge>.1){const r0=W3(-ridge,-.13,zr-.04),r1=W3(ridge,.13,zr+.08);box(Math.min(r0[0],r1[0]),Math.min(r0[1],r1[1]),zr-.04,Math.max(r0[0],r1[0]),Math.max(r0[1],r1[1]),zr+.08,M10(ROLE.eave),tone(R.colour,.8),RF);}
 }else if(R.kind==='shed'){
  /* one slope, up toward the building's front; the high side's wall run up under it */
  const f=frontSign(L,along),rise=2*Hq*tn,Q=Hq+e,S=Ls/2+e,zlo=zt-e*tn,zhi=zt+rise+e*tn,sl=slopeLen(2*Q);
  roofZ=(x     ,y     )=>zt+((along?y:x)-qc+Hq)*f*tn+(f<0?rise:0);
  quad(W3(-S,-f*Q,zlo,-S,0),W3(S,-f*Q,zlo,S,0),W3(S,f*Q,zhi,S,sl),W3(-S,f*Q,zhi,-S,sl),WN(0,-f*tn,1),M10(ROLE.surface),undefined,RF);
  const hiN=WN(0,f,0),axF=along?'x':'y';
  const hw=[W3(-Ls/2,f*Hq,zt),W3(Ls/2,f*Hq,zt),W3(Ls/2,f*Hq,zt+rise),W3(-Ls/2,f*Hq,zt+rise)];
  quad(...hw.map(p=>p.concat(fuv(p,axF))),hiN,M9(ROLE.gable),undefined,RF);
  for(const sg of [-1,1])gable([W3(sg*Ls/2,-Hq,zt),W3(sg*Ls/2,Hq,zt),W3(sg*Ls/2,f*Hq,zt+rise)],WN(sg,0,0),along?'y':'x');
 }else if(R.kind==='barrel'){
  /* a hangar's vault: an arc of facets along its length, its ends closed in the walls' sheet */
  const n=10,rise=Math.max(1,2*Hq*.18),Rc=(Hq*Hq+rise*rise)/(2*rise),zc=zt+rise-Rc,ph=Math.asin(Math.min(1,Hq/Rc)),S=Ls/2+e;
  const at=(k     )=>{const a=-ph+2*ph*k/n;return[Rc*Math.sin(a),zc+Rc*Math.cos(a),a];};
  roofZ=(x     ,y     )=>{const q=(along?y:x)-qc;return zc+Math.sqrt(Math.max(0,Rc*Rc-q*q));};
  for(let k=0;k<n;k++){const [q0,z0,a0]=at(k),[q1,z1,a1]=at(k+1),am=(a0+a1)/2;
   quad(W3(-S,q0,z0,-S,Rc*a0),W3(S,q0,z0,S,Rc*a0),W3(S,q1,z1,S,Rc*a1),W3(-S,q1,z1,-S,Rc*a1),WN(0,Math.sin(am),Math.cos(am)),M10(ROLE.surface),undefined,RF);}
  for(const sg of [-1,1])for(let k=0;k<n;k++){const [q0,z0]=at(k),[q1,z1]=at(k+1);
   if(z0<=zt+.01&&z1<=zt+.01)continue;
   const ps=[W3(sg*Ls/2,q0,zt),W3(sg*Ls/2,q1,zt),W3(sg*Ls/2,q1,Math.max(zt,z1)),W3(sg*Ls/2,q0,Math.max(zt,z0))],ax=along?'y':'x';
   quad(...ps.map(p=>p.concat(fuv(p,ax))),WN(sg,0,0),M9(ROLE.gable),undefined,RF);}
 }else if(R.kind==='dome'||R.kind==='onion'){
  /* a drum on the roof, and on it a dome (copper) or an onion (gilt or green), and a cross */
  const cx=(X0+X1)/2,cy=(Y0+Y1)/2,rd=Math.min(L.w,L.d)*(R.kind==='onion'?.24:.32),dh=rd*(R.kind==='onion'?1.3:.7),n=16,zr=zt+.1;
  /* the roof the drum stands on: painted sheet, laid flat over the walls; the dome alone is in the roof's colour */
  box(X0,Y0,zt,X1,Y1,zr,M10(ROLE.eave),'#6f7a72',RF);
  ring(cx,cy,zr,zr+dh,rd,rd,n,M9(ROLE.gable),undefined);
  /* an onion swells past its drum and draws in to a neck and a point, taller than it is wide (EST, from the Line's
     churches); a dome is a little less than a half sphere */
  const prof=R.kind==='onion'?[[0,1],[.3,1.22],[.6,1.3],[.9,1.15],[1.2,.8],[1.45,.42],[1.65,.15],[1.9,0]]:[[0,1],[.35,.93],[.62,.76],[.84,.52],[.97,.25],[1,0]];
  const top=zr+dh;
  for(let k=0;k+1<prof.length;k++)ring(cx,cy,top+prof[k][0]*rd,top+prof[k+1][0]*rd,rd*prof[k][1],rd*prof[k+1][1],n,M10(ROLE.surface),undefined);
  const zc=top+prof[prof.length-1][0]*rd;
  box(cx-.05,cy-.05,zc,cx+.05,cy+.05,zc+1.6,M10(ROLE.eave),'#c9a548',RF);box(cx-.4,cy-.04,zc+1.05,cx+.4,cy+.04,zc+1.15,M10(ROLE.eave),'#c9a548',RF);
  roofZ=()=>zr;
 }
 /* a ring of n facets round (cx, cy) from z0 (radius ra) to z1 (radius rb): a drum, a dome's or an onion's course */
 function ring(cx     ,cy     ,z0     ,z1     ,ra     ,rb     ,n     ,mat     ,col     ){
  const sl=(ra-rb)/Math.max(EPS,z1-z0),vz=mat.id===9?zb:z0;
  const P=(r     ,g     ,z     ,u     )=>[cx+Math.cos(g)*r,cy+Math.sin(g)*r,z,u,z-vz];
  for(let i=0;i<n;i++){const a=i/n*TAU,c=(i+1)/n*TAU,m=(a+c)/2;
   quad(P(ra,a,z0,a*ra),P(ra,c,z0,c*ra),P(rb,c,z1,c*rb),P(rb,a,z1,a*rb),[Math.cos(m),Math.sin(m),sl],mat,col,RF);}
 }
 /* ---- roof plant ---- */
 plant(L,b,R,roofZ,{X0,Y0,X1,Y1,zt,h,add,box,quad,tri,M10,RF});
 /* ---- the walls' own dressing: balconies, canopies, a cornice, drainpipes, signs ---- */
 const out=(s     )=>s==='n'?[0,-1]:s==='s'?[0,1]:s==='w'?[-1,0]:[1,0];
 const faceAt=(s     )=>s==='n'?Y0:s==='s'?Y1:s==='w'?X0:X1;
 /* a box standing out from face s, from u0 to u1 along it (from the building's corner), z0..z1, `d` deep */
 const proud=(s     ,u0     ,u1     ,z0     ,z1     ,d     ,mat     ,col     ,extra      )=>{const [nx,ny]=out(s),F=faceAt(s);
  if(nx===0){const a=L.x0+u0,c=L.x0+u1;return box(a,ny<0?F-d:F,z0,c,ny<0?F:F+d,z1,mat,col,extra);}
  const a=L.y0+u0,c=L.y0+u1;return box(nx<0?F-d:F,a,z0,nx<0?F:F+d,c,z1,mat,col,extra);};
 const faceLen=(s     )=>s==='n'||s==='s'?L.w:L.d;
 if(L.balconies==='cantilever'||L.balconies==='french'){
  const side=L.balconySide,len=faceLen(side),n0=Math.max(1,L.paintFrom),ww=L.win.w,D=L.balconies==='cantilever'?1.15:.12;
  for(let k=n0;k<L.storeys&&L.bay>.5;k++){
   const zf=zb+L.groundH+(k-1)*L.storeyH;
   if(zf-.16<zb+2.4)continue;
   for(let i=Math.ceil((.45+ww/2-L.phase)/L.bay);;i++){
    const c=L.phase+i*L.bay;if(c+ww/2>len-.45)break;if(c-ww/2<.45)continue;
    if(L.balconies==='cantilever'){
     if(i%2!==0)continue;   // every other bay, as the shader's shadows are (gl-core.js facade)
     const half=Math.min(L.bay*.43,ww/2+.55);
     proud(side,c-half,c+half,zf-.16,zf,D,M9(ROLE.trim),tone(L.colour,.86),{bottom:true});
     /* its three railing panels, sheet on a frame, as thin as they are: one face each (the drawing has no backs to
        hide, and a box of 6 cm a panel is five faces for nothing) */
     const [nx,ny]=out(side),F=faceAt(side),o2=F+(nx+ny)*D,zt2=zf+1.0;
     const P=(u     ,f     ,z     )=>nx===0?[L.x0+u,f,z]:[f,L.y0+u,z],nOut=[nx,ny,0],nSide=nx===0?[1,0,0]:[0,1,0];
     /* each household its own: the sheet of a balcony front painted, or not, by whoever lives there (EST) */
     const bc=pick(BALCONY,hash2(L.seed^k*131,i*977+7));
     quad(P(c-half,o2,zf),P(c+half,o2,zf),P(c+half,o2,zt2),P(c-half,o2,zt2),nOut,M9(ROLE.accent),bc);
     for(const u of [c-half,c+half])quad(P(u,F,zf),P(u,o2,zf),P(u,o2,zt2),P(u,F,zt2),nSide,M9(ROLE.accent),tone(bc,.9));
     /* the rail along the top of the front */
     proud(side,c-half,c+half,zt2-.05,zt2,D+.03,M9(ROLE.trim),'#3c4144');
     /* (the look's second pass) what each household did with its balcony: about a third glazed it in to the slab over it
        (timber or aluminium frames, the glass in a grid), and on some of the open ones the washing hangs over the rail
        (EST, as such blocks look) */
     const hb=hash2(L.seed^k*313,i*577+11),zTop=zf+L.storeyH-.17;
     if(hb<.32&&k+1<L.storeys&&zTop>zt2+.4){
      const fr=hb<.16?'#e6e3dc':'#8a6a4c';
      quad(P(c-half,o2,zt2),P(c+half,o2,zt2),P(c+half,o2,zTop),P(c-half,o2,zTop),nOut,{id:12,u:5,v:0,f:2},'#2f383d');
      for(const u of [c-half,c+half])quad(P(u,F,zt2),P(u,o2,zt2),P(u,o2,zTop),P(u,F,zTop),nSide,{id:12,u:5,v:0,f:2},'#2f383d');
      proud(side,c-half,c+half,zTop-.06,zTop,D+.01,M9(ROLE.trim),fr);
     }else if(hb>.8){
      const pal=['#ece9e1','#b8c9d8','#d9b4ad','#c9c0a0','#9fa9b2'],o3=o2+(nx+ny)*.03;
      for(let j=0;j<3;j++){const u0=c-half+.25+j*(2*half-.5)/3,u1=u0+(2*half-.5)/3-.12,hh=.32+.25*hash2(hb*1e6|0,j);
       quad(P(u0,o3,zt2+.12-hh),P(u1,o3,zt2+.12-hh),P(u1,o3,zt2+.12),P(u0,o3,zt2+.12),nOut,M9(ROLE.accent),pal[(j+((hb*97)|0))%pal.length]);}
     }
    }else proud(side,c-ww/2,c+ww/2,zf+L.win.sill-.05,zf+L.win.sill+.85,.12,M9(ROLE.accent),'#2f3336');
   }
  }
 }
 if(L.canopy)for(const d of b.doors||[]){
  if(!d.exterior)continue;
  const s=d.axis==='h'?(Math.abs(d.y-L.y0)<Math.abs(d.y-(L.y0+L.d))?'n':'s'):(Math.abs(d.x-L.x0)<Math.abs(d.x-(L.x0+L.w))?'w':'e');
  const u=d.axis==='h'?d.x-L.x0:d.y-L.y0,z=zb+Math.max(2.5,(d.head||2.1)+.3);
  if(z>zt-.1)continue;
  proud(s,u-d.w/2-.4,u+d.w/2+.4,z,z+.14,1.0,M9(ROLE.trim),tone(L.colour,.84),{bottom:true});
 }
 if(L.cornice&&L.top>2.9){for(const s of ['n','s'])proud(s,-t/2-.22,L.w+t/2+.22,zt-.38,zt-.08,.22,M9(ROLE.trim),L.trim,{bottom:true});
  for(const s of ['w','e'])proud(s,-t/2,L.d+t/2,zt-.38,zt-.08,.22,M9(ROLE.trim),L.trim,{bottom:true});}
 if(L.pipes&&L.top>2.6){
  /* drainpipes down the corners, from the eaves to a hand over the ground: 12 cm proud, inside the budget */
  const zTopPipe=R.kind==='flat'?zt-.1:zt-e*tn-.05,pc='#575c5f';
  const sides=R.kind==='gable'||R.kind==='shed'?(along?['n','s']:['w','e']):['n','s'];
  for(const s of sides)for(const u of [.18,faceLen(s)-.28])proud(s,u,u+.1,zb+.12,zTopPipe,.12,M9(ROLE.trim),pc);
 }
 for(const g of L.signs||[])sign(g);
 /* bands round all four walls (look.bands [{z0, z1, c, d}], z over the walls' foot): a retail box's colours along its
    top; below 2.4 m held to the 15 cm a man may brush past */
 for(const bd of L.bands||[]){const z0=zb+bd.z0,z1=zb+bd.z1,d=z0-zb<2.4?Math.min(.14,bd.d||.08):(bd.d||.08);
  for(const s of ['n','s','w','e']){const len=faceLen(s),ext=s==='n'||s==='s'?t/2+d:t/2;proud(s,-ext,len+ext,z0,z1,d,M9(ROLE.accent),bd.c||L.accent,{bottom:true});}}
 function sign(g     ){
  const s=g.side||L.balconySide,len=faceLen(s),w=Math.min(g.w||3,len),hh=g.h||.7,u0=g.at!=null?g.at-w/2:(len-w)/2,z0=zb+(g.z!=null?g.z:Math.max(2.5,L.groundH-.9));
  const board=proud(s,u0,u0+w,z0,z0+hh,z0-zb<2.4?.06:.1,M9(ROLE.accent),g.bg||'#e9e4d6');
  if(board&&g.text)letters(s,u0,w,z0,hh,z0-zb<2.4?.06:.1,String(g.text),g.colour||'#2a2d30');
 }
 function letters(s     ,u0     ,w     ,z0     ,hh     ,d     ,text     ,col     ){
  /* block capitals from a 5 x 7 grid, each run of a row one quad, laid on the board's face */
  const glyphs=[...text.toUpperCase()].map(ch=>FONT[ch]||FONT[' ']),n=glyphs.length;if(!n)return;
  const cell=Math.min(hh*.8/7,w*.92/(n*6)),tw=n*6*cell,ua=u0+(w-tw)/2,za=z0+(hh-7*cell)/2,[nx,ny]=out(s),F=faceAt(s)+(nx+ny)*(d+.012);
  glyphs.forEach((g,i)=>{for(let r=0;r<7;r++){const row=g[r];let c=0;while(c<5){if(!(row>>(4-c)&1)){c++;continue;}let e2=c;while(e2<5&&row>>(4-e2)&1)e2++;
   const uL=ua+(i*6+c)*cell,uR=ua+(i*6+e2)*cell,zA=za+(6-r)*cell,zB=zA+cell;
   /* the face's own left to right, as a reader outside sees it */
   const fl=(s==='n'||s==='e')?-1:1,uu=(x     )=>fl>0?x:u0+w-(x-u0);
   const pA=nx===0?[L.x0+uu(uL),F,zA]:[F,L.y0+uu(uL),zA],pB=nx===0?[L.x0+uu(uR),F,zA]:[F,L.y0+uu(uR),zA];
   const pC=[pB[0],pB[1],zB],pD=[pA[0],pA[1],zB];
   quad(pA,pB,pC,pD,[nx,ny,0],M9(ROLE.accent),col);c=e2;}}});
 }
 return{parts,reach:L.reach};
};
function frontSign(L     ,along     ){const f=L.balconySide;return along?(f==='n'?-1:1):(f==='w'?-1:1);}
function nrm(n     ){const l=Math.hypot(n[0],n[1],n[2])||1;return[n[0]/l,n[1]/l,n[2]/l];}
/* rectangles less one: what of each is outside `c` (an open court in a roof, a hold in a deck) */
function cut(rects     ,c     ){
 const out=[];
 for(const r of rects){
  const [a0,b0,a1,b1]=r;
  if(c[2]<=a0||c[0]>=a1||c[3]<=b0||c[1]>=b1){out.push(r);continue;}
  if(c[1]>b0)out.push([a0,b0,a1,c[1]]);if(c[3]<b1)out.push([a0,c[3],a1,b1]);
  const y0=Math.max(b0,c[1]),y1=Math.min(b1,c[3]);
  if(c[0]>a0)out.push([a0,y0,c[0],y1]);if(c[2]<a1)out.push([c[2],y0,a1,y1]);
 }
 return out.filter(r=>r[2]-r[0]>.05&&r[3]-r[1]>.05);
}
BG.cutRects=cut;
/* Roof plant by the roof's clutter, from the building's seed (duel-arenas.js crown() is the model): a house's chimneys
   and an aerial; a block of flats' stair heads (one an entrance), tanks, vents, aerials and dishes; an office's motor
   room and air handlers; a works' vents and stack; a church's cupola. Three items at most on a house or a shed, thirty
   on flats and offices (3.12). */
function plant(L     ,b     ,R     ,roofZ     ,W     ){
 const {X0,Y0,X1,Y1,zt,h,box,quad,M10,RF}=W,cl=R.clutter,rc='#8e8a80',bc=tone(L.colour,.92);
 /* each item of plant tagged with its number (the tests count items, not parts) */
 const RFk=()=>({roof:true,item:k});
 if(!cl||cl==='none'||R.kind==='none')return;
 const flatOn=R.kind==='flat'&&(R.parapet||0)>=.05,inset=(L.t||.3)+.5;
 const xa=X0+inset,xb=X1-inset,ya=Y0+inset,yb=Y1-inset;if(!(xb>xa&&yb>ya))return;
 let k=0;const cap=cl==='house'||cl==='church'||cl==='market'?3:30;
 const put=(x     ,y     ,w     ,d     ,hh     ,col     ,role      )=>{if(k>=cap)return null;const z=roofZ(x,y);const x0=Math.max(xa,x-w/2),x1=Math.min(xb,x+w/2),y0=Math.max(ya,y-d/2),y1=Math.min(yb,y+d/2);
  if(!(x1>x0&&y1>y0))return null;k++;
  /* on a pitched roof a thing stands from below the slope up, so it meets it */
  const zl=Math.min(roofZ(x0,y0),roofZ(x1,y0),roofZ(x0,y1),roofZ(x1,y1),z);
  return box(x0,y0,(flatOn||R.kind==='flat')?z:zl-.3,x1,y1,z+hh,M10(role==null?ROLE.plant:role),col,RFk());};
 const mast=(x     ,y     ,hh     )=>{if(k>=cap)return;const z=roofZ(x,y);k++;box(x-.04,y-.04,z,x+.04,y+.04,z+hh,M10(ROLE.plant),'#4d5357',RFk());box(x-.6,y-.03,z+hh*.8,x+.6,y+.03,z+hh*.8+.05,M10(ROLE.plant),'#4d5357',RFk());};
 /* a dish on a post, turned to the south-east's sky: a shallow cone of six facets */
 const dish=(x     ,y     )=>{if(k>=cap)return;const z=roofZ(x,y),cz=z+.85,r=.42;k++;box(x-.05,y-.05,z,x+.05,y+.05,z+.65,M10(ROLE.plant),'#6a6f72',RFk());
  for(let i=0;i<6;i++){const a=i/6*TAU,c=(i+1)/6*TAU;
   W.tri([x+.12,y+.08,cz+.04],[x,y+Math.cos(a)*r,cz+Math.sin(a)*r],[x,y+Math.cos(c)*r,cz+Math.sin(c)*r],[.9,.3,.3],M10(ROLE.plant),'#d9dad6',RFk());}};
 const along=X1-X0>=Y1-Y0,cxm=(X0+X1)/2,cym=(Y0+Y1)/2;
 const at=(f     )=>along?[X0+(X1-X0)*f,cym]:[cxm,Y0+(Y1-Y0)*f];
 if(cl==='house'){
  /* (Lived in) the battle's own stacks where it laid them (war-battle.js stacksOf), each up to its pot, where a fire's
     smoke leaves; else the look's own */
  if(b&&Array.isArray(b.chimneys)&&b.chimneys.length){for(const c of b.chimneys){const hh=c.z-roofZ(c.x,c.y);put(c.x,c.y,.55,.75,hh>.3&&hh<3?hh:.9,'#8a5340');}}
  else{const nc=1+(h(40)<.4?1:0);
  for(let i=0;i<nc;i++){const [x,y]=at(.25+.5*i+(h(41+i)-.5)*.15);put(x+(along?0:(h(43)-.5)*.6),y+(along?(h(44)-.5)*.6:0),.55,.75,.9,'#8a5340');}}
  if(h(45)<.6){const [x,y]=at(.62);mast(x,y,2.2);}
 }else if(cl==='church'){
  /* a cupola on the ridge: a drum and a small onion */
  const [x,y]=at(.5),z=roofZ(x,y),r=Math.min(1.1,Math.min(L.w,L.d)*.12);
  if(k<cap){k++;for(let i=0;i<8;i++){const a=i/8*TAU,c=(i+1)/8*TAU,m=(a+c)/2;quad([x+Math.cos(a)*r,y+Math.sin(a)*r,z-.4],[x+Math.cos(c)*r,y+Math.sin(c)*r,z-.4],[x+Math.cos(c)*r,y+Math.sin(c)*r,z+1.8],[x+Math.cos(a)*r,y+Math.sin(a)*r,z+1.8],[Math.cos(m),Math.sin(m),0],M10(ROLE.plant),L.colour,RFk());}
   const prof=[[0,1.1],[.5,1.35],[1,1.05],[1.4,.5],[1.75,0]];
   for(let j=0;j+1<prof.length;j++)for(let i=0;i<8;i++){const a=i/8*TAU,c=(i+1)/8*TAU,m=(a+c)/2,za=z+1.8+prof[j][0]*r,zc=z+1.8+prof[j+1][0]*r,ra=prof[j][1]*r,rb=prof[j+1][1]*r;
    quad([x+Math.cos(a)*ra,y+Math.sin(a)*ra,za],[x+Math.cos(c)*ra,y+Math.sin(c)*ra,za],[x+Math.cos(c)*rb,y+Math.sin(c)*rb,zc],[x+Math.cos(a)*rb,y+Math.sin(a)*rb,zc],[Math.cos(m),Math.sin(m),(ra-rb)/(zc-za)],M10(ROLE.surface),undefined,RFk());}
   const zc=z+1.8+1.75*r;box(x-.04,y-.04,zc,x+.04,y+.04,zc+1.2,M10(ROLE.eave),'#c9a548',RFk());box(x-.3,y-.03,zc+.75,x+.3,y+.03,zc+.83,M10(ROLE.eave),'#c9a548',RFk());}
 }else if(cl==='market'){
  const [x0,y0]=at(.15),[x1,y1]=at(.85),z0=roofZ(x0,y0);
  if(along)box(x0,cym-.6,z0-.1,x1,cym+.6,z0+.35,M10(ROLE.glassRoof),undefined,RFk());else box(cxm-.6,y0,z0-.1,cxm+.6,y1,z0+.35,M10(ROLE.glassRoof),undefined,RFk());k++;
  const [x,y]=at(.3);put(x,y,.6,.6,.8,rc);
 }else if(cl==='retail'){
  /* a retail box's roof (the look's second pass; EST, as such sheds are): its air handlers on their frames in a line down
     the middle, clear of a lantern there; two strips of rooflight along its length that light the sales floor; a smoke
     vent here and there along them; a mast for the security's radio */
  const len=along?X1-X0:Y1-Y0,wid=along?Y1-Y0:X1-X0,at2=(f     ,g     )=>along?[X0+len*f,Y0+wid*g]:[X0+wid*g,Y0+len*f];
  const clear=(x     ,y     ,r     )=>!(R.skylights||[]).some((s     )=>x>s.x0-r&&x<s.x1+r&&y>s.y0-r&&y<s.y1+r);
  for(const g of [.2,.8]){const [x,y]=at2(.5,g);if(along)put(x,y,len-16,1.6,.45,null,ROLE.glassRoof);else put(x,y,1.6,len-16,.45,null,ROLE.glassRoof);}
  for(let i=0;i<10;i++){const f=.06+.88*i/9,[x,y]=at2(f,.5);if(!clear(x,y,4))continue;put(x,y,along?4:2.4,along?2.4:4,1.7,'#b3b6b2');}
  for(let i=0;i<6;i++){const [x,y]=at2(.12+.76*h(150+i),i%2?.29:.71);put(x,y,1.1,1.1,.8,'#7d7a73');}
  {const [x,y]=at2(.97,.1);mast(x,y,6);}
 }else if(cl==='flats'||cl==='office'||cl==='industrial'){
  const len=along?X1-X0:Y1-Y0;
  if(cl==='flats'){
   /* a stair head over each entrance (each outside door on its front), else one each 15 m */
   const doors=(b.doors||[]).filter((d     )=>d.exterior),us=doors.length?doors.map((d     )=>along?d.x:d.y):Array.from({length:Math.max(1,Math.round(len/15))},(_,i)=>(along?X0:Y0)+len*(i+.5)/Math.max(1,Math.round(len/15)));
   for(const u of us){const x=along?u:cxm,y=along?cym:u;put(x,y,along?2.8:3.6,along?3.6:2.8,2.6,bc,ROLE.plant);}
   if(L.storeys>=6){const [x,y]=at(.5);put(x,y,2.4,2.4,2.2,bc);}
   const nv=3+Math.floor(h(50)*4);for(let i=0;i<nv;i++){const [x,y]=at(.08+.84*h(51+i));put(x+(along?0:(h(60+i)-.5)*4),y+(along?(h(60+i)-.5)*4:0),.45,.45,.7,'#7d7a73');}
   const na=1+Math.floor(h(70)*3);for(let i=0;i<na;i++){const [x,y]=at(.1+.8*h(71+i));mast(x+(along?0:(h(75+i)-.5)*3),y+(along?(h(75+i)-.5)*3:0),2.4+h(78+i)*1.5);}
   if(h(80)<.6){const [x,y]=at(.2+.6*h(81));dish(x+(along?0:1.5),y+(along?1.5:0));}
   if(h(82)<.35){const [x,y]=at(.3+.4*h(83));put(x,y,1.6,1.6,1.4,'#8a8f8a');}
  }else if(cl==='office'){
   {const [x,y]=at(.35+.3*h(90));put(x,y,3,3,2.4,bc);}
   /* air handlers spread over the roof, more of them on a big one (a mall's, a terminal's) */
   const na=Math.min(22,4+Math.floor(h(91)*5)+Math.floor((X1-X0)*(Y1-Y0)/900));
   for(let i=0;i<na;i++)put(xa+.6+(xb-xa-1.2)*h(92+i),ya+.6+(yb-ya-1.2)*h(140+i),1.2,.8,1.0,'#a6aaa7');
   const nv=2+Math.floor(h(110)*3);for(let i=0;i<nv;i++){const [x,y]=at(.1+.8*h(111+i));put(x+(along?0:(h(115+i)-.5)*6),y+(along?(h(115+i)-.5)*6:0),.4,.4,.9,'#7d7a73');}
   if(h(120)<.5){const [x,y]=at(.8);mast(x,y,4);}
  }else{
   const nv=3+Math.floor(h(130)*4);for(let i=0;i<nv;i++){const [x,y]=at(.1+.8*(i+.5)/nv);put(x,y,1,1,.9,'#6f7372');}
   if(h(131)<.5){const [x,y]=at(.9);const z=roofZ(x,y);if(k<cap){k++;for(let i=0;i<8;i++){const a=i/8*TAU,c=(i+1)/8*TAU,m=(a+c)/2;
    quad([x+Math.cos(a)*.55,y+Math.sin(a)*.55,z-.3],[x+Math.cos(c)*.55,y+Math.sin(c)*.55,z-.3],[x+Math.cos(c)*.45,y+Math.sin(c)*.45,z+8],[x+Math.cos(a)*.45,y+Math.sin(a)*.45,z+8],[Math.cos(m),Math.sin(m),.01],M10(ROLE.plant),'#7a4e3c',RFk());}}}
  }
 }
}
/* A 5 x 7 block capital for every Latin and Cyrillic letter and the figures (the rows top to bottom, five bits each):
   enough for a shop's board, a station's name, АЭРОПОРТ. */
const FONT     =(()=>{
 const F     ={},g=(chars     ,rows     )=>{for(const c of chars)F[c]=rows;};
 g(' ',[0,0,0,0,0,0,0]);g('-',[0,0,0,31,0,0,0]);g('.',[0,0,0,0,0,12,12]);g(',',[0,0,0,0,12,4,8]);g('№',[18,26,22,18,18,0,0]);
 g('0',[14,17,19,21,25,17,14]);g('1',[4,12,4,4,4,4,14]);g('2',[14,17,1,2,4,8,31]);g('3',[31,2,4,2,1,17,14]);g('4',[2,6,10,18,31,2,2]);
 g('5',[31,16,30,1,1,17,14]);g('6',[6,8,16,30,17,17,14]);g('7',[31,1,2,4,8,8,8]);g('8',[14,17,17,14,17,17,14]);g('9',[14,17,17,15,1,2,12]);
 g('AА',[14,17,17,31,17,17,17]);g('B',[30,17,17,30,17,17,30]);g('CС',[14,17,16,16,16,17,14]);g('D',[30,17,17,17,17,17,30]);g('EЕ',[31,16,16,30,16,16,31]);
 g('F',[31,16,16,30,16,16,16]);g('G',[14,17,16,23,17,17,15]);g('HН',[17,17,17,31,17,17,17]);g('I',[14,4,4,4,4,4,14]);g('J',[7,2,2,2,2,18,12]);
 g('KК',[17,18,20,24,20,18,17]);g('L',[16,16,16,16,16,16,31]);g('MМ',[17,27,21,21,17,17,17]);g('N',[17,17,25,21,19,17,17]);g('OО',[14,17,17,17,17,17,14]);
 g('PР',[30,17,17,30,16,16,16]);g('Q',[14,17,17,17,21,18,13]);g('R',[30,17,17,30,20,18,17]);g('S',[15,16,16,14,1,1,30]);g('TТ',[31,4,4,4,4,4,4]);
 g('U',[17,17,17,17,17,17,14]);g('V',[17,17,17,17,17,10,4]);g('W',[17,17,17,21,21,21,10]);g('XХ',[17,17,10,4,10,17,17]);g('Y',[17,17,10,4,4,4,4]);g('Z',[31,1,2,4,8,16,31]);
 g('Б',[31,16,16,30,17,17,30]);g('В',[30,17,17,30,17,17,30]);g('Г',[31,16,16,16,16,16,16]);g('Д',[6,10,10,10,10,31,17]);g('Ж',[21,21,21,14,21,21,21]);
 g('З',[14,17,1,6,1,17,14]);g('И',[17,17,19,21,25,17,17]);g('Й',[21,17,19,21,25,17,17]);g('Л',[7,9,9,9,9,9,25]);g('П',[31,17,17,17,17,17,17]);
 g('У',[17,17,17,15,1,17,14]);g('Ф',[4,14,21,21,21,14,4]);g('Ц',[18,18,18,18,18,31,1]);g('Ч',[17,17,17,15,1,1,1]);g('Ш',[21,21,21,21,21,21,31]);
 g('Щ',[21,21,21,21,21,31,1]);g('Ъ',[24,8,8,14,9,9,14]);g('Ы',[17,17,17,29,19,19,29]);g('Ь',[16,16,16,30,17,17,30]);g('Э',[14,17,1,7,1,17,14]);
 g('Ю',[18,21,21,29,21,21,18]);g('Я',[15,17,17,15,5,9,17]);g('Ё',[10,31,16,30,16,16,31]);
 /* (Town lights 7.332) what the shop boards of the war's other tongues need (brands.ts). An accented capital is its
    mark in the top row (two for a circumflex) over the same letter a row or two shorter, the row taken out one of two
    alike; then the letters Danish, Norwegian and French have of their own, the four Ukrainian has beyond Russian's, and
    the apostrophe of KELLER'S and КАВ’ЯРНЯ. */
 const sq=(rows     ,n     )=>{const r=rows.slice();for(let k=0;k<n;k++){let i=r.findIndex((v     ,j     )=>j>0&&j<r.length-1&&v===r[j-1]);if(i<0)i=r.length>>1;r.splice(i,1);}return r;};
 const acc=(pairs     ,mark     )=>{for(let i=0;i<pairs.length;i+=2)F[pairs[i]]=mark.concat(sq(F[pairs[i+1]],mark.length));};
 acc('ÁAÉEÍIÓOÚU',[2]);acc('ÀAÈEÙU',[8]);acc('ÄAËEÏIÖOÜUЇI',[10]);acc('ÂAÊEÎIÔOÛU',[4,10]);acc('ÅA',[4]);acc('ÑN',[13]);
 g('Æ',[15,20,20,31,20,20,23]);g('Ø',[15,19,19,21,25,25,30]);g('Ç',[14,17,16,16,17,14,4]);
 F['І']=F.I;g('Є',[14,17,16,28,16,17,14]);g('Ґ',[1,31,16,16,16,16,16]);
 g('\'’',[4,4,8,0,0,0,0]);g('&',[12,18,20,8,21,18,13]);g('!',[4,4,4,4,4,0,4]);g('/',[1,1,2,4,8,16,16]);g(':',[0,12,12,0,12,12,0]);
 return F;
})();
BG.FONT=FONT;

/* ---- BG.dress: what a wall piece has round an opening of its building --------------------------------------------
   For a piece that spans an outside opening of its building (the sill under a window, the piece over it, the lintel
   over a door: the record's opening as wide as the piece), on its outer face: an architrave round the opening (jambs
   and head, 4 cm proud, beside the gap and never in it: the battle's gap stays the gap), a sill's lip (7 cm proud), a
   shop's fascia over it on 'shops' ground (above 2.4 m), and where the glass went in the first week (look.glass
   'blown') a few shards in its corners. About 110 vertices an opening. Pure, as BG.building. */
BG.dress=function(o     ,box     ,b     ,L     ){
 const parts       =[];if(!L||!b||!o||o.building!==b.id)return{parts};
 const side=BG.sideOf(o,L);if(!side)return{parts};
 const along=side==='n'||side==='s',lo=along?o.x-o.w/2:o.y-o.d/2,hi=along?o.x+o.w/2:o.y+o.d/2,line=along?o.y:o.x,t=Math.min(o.w,o.d);
 const sg=side==='s'||side==='e'?1:-1,F=line+sg*t/2,zg=box.z+box.h-o.h-(o.z||0),raised=(o.z||0)>0;
 const add=(p     )=>{parts.push(p);return p;};
 /* a box on the outer face: from u0 to u1 along the wall (world), z0..z1 (over the ground), from `back` behind the face to
    `d` proud of it */
 const fb=(u0     ,u1     ,z0     ,z1     ,d     ,mat     ,col     ,back      ,extra      )=>{const a=sg>0?F-(back||0):F-d,c=sg>0?F+d:F+(back||0);
  if(!(u1-u0>EPS&&z1-z0>EPS))return null;
  return add(Object.assign(along?{t:'box',x0:u0,y0:a,z0:zg+z0,x1:u1,y1:c,z1:zg+z1}:{t:'box',x0:a,y0:u0,z0:zg+z0,x1:c,y1:u1,z1:zg+z1},{paint:'look',mat,c:col,u0x:L.x0,u0y:L.y0,zBase:L.zBase},extra||null));};
 const M9=(role     )=>({id:9,role}),trim=L.trim,ax=along?'h':'v';
 /* the opening this piece spans: on its wall line, centred on it, as wide as it (a generator's window record carries no
    width: the sill or the head over it is then the opening's own width) */
 const spans=(rec     )=>{const c=ax==='h'?rec.y:rec.x,at=ax==='h'?rec.x:rec.y;
  return rec.axis===ax&&Math.abs(c-line)<.35&&Math.abs(at-(lo+hi)/2)<.08&&(rec.w==null||Math.abs(rec.w-(hi-lo))<.16);};
 for(const w of b.windows||[]){
  if(!spans(w))continue;
  const a=lo,c=hi,sill=w.sill!=null?w.sill:.95,head=w.head!=null?w.head:2.05;
  if(raised){
   /* the head piece carries the architrave: the jambs down the gap's sides, the head over it */
   fb(a-.1,a,sill-.03,head+.1,.04,M9(ROLE.trim),trim,0,{noTop:true});
   fb(c,c+.1,sill-.03,head+.1,.04,M9(ROLE.trim),trim,0,{noTop:true});
   fb(a-.1,c+.1,head,head+.12,.045,M9(ROLE.trim),trim);
   if(L.ground==='shops'&&head<3.2)fb(a-.25,c+.25,Math.max(2.45,head+.25),Math.max(2.45,head+.25)+.55,.1,M9(ROLE.accent),L.accent,0,{bottom:true});
   if(L.glass==='blown')shards(a,c,sill,head);
  }else fb(a-.08,c+.08,sill-.06,sill,.07,M9(ROLE.trim),tone(trim,.95),.02);
 }
 if(raised)for(const d of b.doors||[]){
  if(!d.exterior||!spans(d))continue;
  const a=lo,c=hi,head=(o.z||0);
  fb(a-.12,a,0,head+.12,.04,M9(ROLE.trim),trim,0,{noTop:true});
  fb(c,c+.12,0,head+.12,.04,M9(ROLE.trim),trim,0,{noTop:true});
  fb(a-.12,c+.12,head,head+.14,.05,M9(ROLE.trim),trim);
  if(L.ground==='shops')fb(a-.3,c+.3,Math.max(2.45,head+.3),Math.max(2.45,head+.3)+.55,.1,M9(ROLE.accent),L.accent,0,{bottom:true});
 }
 function shards(a     ,c     ,sill     ,head     ){
  /* what is left of a pane: a few dark slivers in the corners of the frame, in the wall's middle plane */
  const P=(u     ,z     )=>along?[u,line,zg+z]:[line,u,zg+z],n=along?[0,sg,0]:[sg,0,0],k=hash2(o.id,77);
  const s1=.12+.18*k,s2=.1+.15*hash2(o.id,78);
  add({t:'tri',p:[P(a,head),P(a+s1,head),P(a,head-s1*1.4)],n,paint:'look',mat:{id:12,u:5,v:0,f:0},c:'#2a3338'});
  add({t:'tri',p:[P(c,sill),P(c-s2,sill),P(c,sill+s2*1.6)],n,paint:'look',mat:{id:12,u:5,v:0,f:0},c:'#2a3338'});
  if(k<.5)add({t:'tri',p:[P(c,head),P(c-s2*1.3,head),P(c,head-s2)],n,paint:'look',mat:{id:12,u:5,v:0,f:0},c:'#2a3338'});
 }
 return{parts};
};
root.CinderBoxGeom=BG;
if(typeof module!=='undefined'&&module.exports)module.exports=BG;
})(typeof globalThis!=='undefined'?globalThis:this);
