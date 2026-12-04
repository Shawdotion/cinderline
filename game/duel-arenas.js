/* GENERATED from src/duel-arenas.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The duel's arenas (Hands 6.4.1, the Melee Duel): where the two fight. Owner: M (with duel-yard.js).

   The yard was one place, 28 × 22 m of brick. A fight is shaped by where it is as much as by who is in it, and every
   way a place shapes it is already in the model, so an arena is only the place: walls, furniture and a ceiling (the
   arc check, melee-contact.js meleeArc: an overhead swing under an 8 ft ceiling hits the ceiling, a flat one in a
   hallway hits the wall, and a trained man looks for the line with room); the ground under them (locomotion.js's
   surfaces: wet grass grips like mud, rubble like rubble, and grip is what a shove, a start and a fall are made of);
   room to run or none (the minds' flight, melee-mind.js). Nothing here decides a blow.

   THE CONTRACT
   S.duelArenas                      {key: {label, note, w, h, indoor, cut, light, build(sim, A), spots}}: the places (cut: its walls are drawn cut down)
   S.duelFootings                    {dry, wet, rubble}: the ground, laid as locomotion.js's surface zones
   S.settings.duelYard.arena         an arena's key ('yard', the old yard, when absent)
   S.settings.duelYard.footing       a footing's key ('dry' when absent)
   P.duelYardSetup(spec)             wrapped: the arena is built first, then the yard arms its two fighters

   Deterministic and headless: the same spec and seed build the same place (no dice are drawn here at all). */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S}=root.CinderSim,P=S.prototype;
const ML=S.meleeModel||(S.meleeModel={on:true});
const on=()=>ML.on===true;

/* a room's walls: four, with a doorway left in the one named (EST: an interior wall a brick's breadth, 0.2 m; the
   ceiling 2.44 m, the American house's 8 ft, which is melee-contact.js's C.ceiling for every building) */
function walls(sim     ,x0     ,y0     ,w     ,h     ,door     ,mat     ){
 const t=.2,H=2.44,m=mat||'brick',hp=900,dw=.9;
 const seg=(ax     ,ay     ,bx     ,by     )=>{const cx=(ax+bx)/2,cy=(ay+by)/2,lw=Math.abs(bx-ax),ld=Math.abs(by-ay);
  if(lw>.05||ld>.05)sim.object(cx,cy,Math.max(lw,t),Math.max(ld,t),H,m,hp);};
 const side=(ax     ,ay     ,bx     ,by     ,gap     )=>{
  if(!gap){seg(ax,ay,bx,by);return;}
  if(ay===by){const mx=(ax+bx)/2;seg(ax,ay,mx-dw/2,by);seg(mx+dw/2,ay,bx,by);}
  else{const my=(ay+by)/2;seg(ax,ay,bx,my-dw/2);seg(ax,my+dw/2,bx,by);}
 };
 side(x0,y0,x0+w,y0,door==='n');side(x0,y0+h,x0+w,y0+h,door==='s');
 side(x0,y0,x0,y0+h,door==='w');side(x0+w,y0,x0+w,y0+h,door==='e');
 sim.buildings.push({id:sim.buildings.length,x:x0+w/2,y:y0+h/2,w,d:h,material:m,duelRoom:true});
}
const fence=(sim     ,w     ,h     ,mat     ,ht     )=>{
 const t=.15;
 sim.object(w/2,t,w,t*2,ht,mat,60);sim.object(w/2,h-t,w,t*2,ht,mat,60);
 sim.object(t,h/2,t*2,h,ht,mat,60);sim.object(w-t,h/2,t*2,h,ht,mat,60);
};
const brickYard=(sim     ,w     ,h     )=>{
 sim.object(w/2,.6,w,1.2,3.2,'brick',900);sim.object(w/2,h-.6,w,1.2,3.2,'brick',900);
 sim.object(.6,h/2,1.2,h,3.2,'brick',900);sim.object(w-.6,h/2,1.2,h,3.2,'brick',900);
};

const ARENAS     =S.duelArenas={
 yard:{label:'The walled yard',note:'28 × 22 m of brick with a pillar and crates: room to move and something to circle.',
  w:28,h:22,keep:true,
  /* the two set out on a clear line (M1b): from 6.4.1 they stood either side of the pillar, exactly on a line through it, so
     neither saw the other until they met at it, and the one who rounded it first struck first (blue 15 times in 16) */
  spots:[[4,14.2,0],[24,14.2,Math.PI]]},
 room:{label:'A living room',note:'5 × 4.2 m under an 8 ft ceiling, a sofa, a table and an armchair. No room for an overhead swing; a long thing catches on everything.',
  w:9,h:8.2,indoor:true,cut:true,
  build(sim     ){
   walls(sim,2,2,5,4.2,'e','brick');
   sim.object(3.1,2.55,1.9,.85,.8,'wood',90);         // the sofa against the north wall
   sim.object(4.5,4.1,1.1,.6,.45,'wood',60);          // the coffee table
   sim.object(6.3,5.6,.85,.85,.95,'wood',70);         // the armchair in the corner
   sim.object(2.35,5.4,.45,1.2,1.1,'wood',60);        // a sideboard
  },
  spots:[[3,4.6,0],[6.1,3.6,Math.PI]]},
 corridor:{label:'A hallway',note:'1.3 m wide, 9 m long, a door at each end. A flat swing finds the wall and an overhead the ceiling: the knife and the bayonet\'s place.',
  w:13,h:6,indoor:true,cut:true,
  build(sim     ){
   const x0=2,y0=2.35,L=9,W=1.3;
   walls(sim,x0,y0,L,W,null,'brick');
   sim.object(x0+L*.62,y0+.18,.6,.3,.9,'wood',40);    // a hall table, narrowing it further
  },
  spots:[[3,3,0],[10,3,Math.PI]]},
 field:{label:'An open field',note:'Grass, 40 × 30 m and a few hay bales. Nothing to put your back to, and nothing to stop him running.',
  w:40,h:30,
  build(sim     ,A     ){
   for(const [x,y] of [[12,8],[29,22],[31,9]])sim.object(x,y,1.2,1.2,1,'wood',40);
  },
  spots:[[16,15,0],[24,15,Math.PI]]},
 mat:{label:'The combatives pit',note:'A training area: a 9 m sawdust pit inside a fenced compound, dummies, a tyre stack and the benches. Where men learn this.',
  w:24,h:18,
  build(sim     ){
   fence(sim,24,18,'wood',2);            // a board fence round the compound
   /* the pit's curb, a sleeper's height: a man can step over it, and a man shoved into it can go over it */
   const cx=10,cy=9,R=4.5,t=.15,c=.2;
   sim.object(cx,cy-R,2*R,t*2,c,'wood',200);sim.object(cx,cy+R,2*R,t*2,c,'wood',200);
   sim.object(cx-R,cy,t*2,2*R,c,'wood',200);sim.object(cx+R,cy,t*2,2*R,c,'wood',200);
   for(const [x,y] of [[18,4],[19.5,4],[21,4]])sim.object(x,y,.3,.3,1.75,'wood',60);   // the dummies
   sim.object(19.5,13.5,1.4,1.4,1.1,'wood',120);      // the tyre stack
   sim.object(18.5,9,.5,3,.45,'wood',50);             // a bench
  },
  spots:[[8,9,0],[12,9,Math.PI]]},
 alley:{label:'A back alley',note:'3 m between two brick backs, a dumpster and crates, and a dead end. Dark at night.',
  w:22,h:9,light:'night',cut:true,
  build(sim     ){
   brickYard(sim,22,9);
   sim.object(11,1.8,22,2.4,6,'brick',900);sim.object(11,7.2,22,2.4,6,'brick',900);   // the two backs: 3 m between
   sim.object(9,3.75,1.8,.9,1.3,'steel',300);         // the dumpster
   sim.object(14.5,5.3,.8,.8,.8,'wood',40);sim.object(15.3,5.4,.6,.6,.6,'wood',30);
  },
  spots:[[4,4.5,0],[18,4.5,Math.PI]]}
};

/* ---- the film's places (Hands 6.4.4: the reference film, a sword duel cut across four brutalist places) ----------------
   Each is a place the fight can be filmed in from a still, wide camera (duel-film.js; the arena's `cinema`: which side the
   camera stands, how far, how high, what it looks at, how long its lens is, and how far off its bearing it may swing).
   Big maps, so the towers stand well back; the fight is in the middle. Nothing in them decides a blow.

   Duel 6.5 (the places, drawn): the battle has what it always had of them — the slab wall, the towers, the long wall, the
   curbs — as structures, now with a drawing hint (o.look: precast, gl-core.js's material 7, in the place's own colour,
   o.tint). Everything else is scenery, drawing only, never a collider and never read by the battle (sim.duelScenery,
   gl-world.js buildScenery): the blocks that crowd the towers' faces, their roof plant, the bridges between them,
   terraces stepped like hillsides, drifts against a wall, and a city or snowy hills all round, so the camera may look any
   way. The roof and the ledge are raised ground (sim.duelGround below): men fight on a flat top at its real height, with a
   sheer drop beyond a curb. */
const FILM_W=120,FILM_H=90,CX=60,CY=40,ST=3.2,SNOW='#eef2f6';
const lcg=(seed     )=>{let k=seed|0;return()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296;};};
const look=(o     ,kind     ,tint     ,seed     )=>{o.look=kind;o.tint=tint;o.lookSeed=seed&255;return o;};
function slabs(sim     ,x0     ,x1     ,y     ,rows     ,seed     ,tint     ){
 /* a wall of slabs laid in courses, each course a little offset, gaps between them (the reference's stacked blocks) */
 const r=lcg(seed),out=[];
 for(let row=0;row<rows;row++){
  let x=x0+(row%2?1.1:0);
  while(x<x1){const L=1.6+r()*1.8,o=sim.object(x+L/2,y+(r()-.5)*.5,L,1.6,.42,'concrete',900);o.z=row*.5;out.push(look(o,'slab',tint,row*13+out.length));x+=L+.25+r()*.5;}
 }
 return out;
}
function towers(sim     ,x0     ,x1     ,y     ,hMin     ,hMax     ,seed     ,tint     ,o     ){
 const r=lcg(seed),W=o&&o.w||[6,20],G=o&&o.gap||[2,8],out=[];
 let x=x0;
 while(x<x1){const w=W[0]+r()*(W[1]-W[0]),h=hMin+r()*(hMax-hMin),d=6+r()*10;out.push(look(sim.object(x+w/2,y+r()*6,w,d,h,'concrete',5000),'tower',tint,seed+out.length*7));
  /* stepped shoulders, as the reference's towers fall away like terraced hillsides */
  if(r()<.6)out.push(look(sim.object(x+w/2+(r()<.5?-1:1)*(w*.5+3),y+r()*4,7+r()*6,8,h*(.35+r()*.3),'concrete',5000),'tower',tint,seed+out.length*7));
  x+=w+G[0]+r()*(G[1]-G[0]);}
 return out;
}

/* ---- scenery: drawing only ---- */
const B=(SC     ,x0     ,y0     ,z0     ,x1     ,y1     ,z1     ,c     ,v     ,s     ,ct      )=>SC.push({k:'b',x0,y0,z0,x1,y1,z1,c,m:7,v:v|0,s:s&255,ct});
const boxOf=(o     ,g     )=>({x0:o.x-o.w/2,y0:o.y-o.d/2,x1:o.x+o.w/2,y1:o.y+o.d/2,z0:(o.z||0)+g,z1:(o.z||0)+g+o.h,s:o.lookSeed|0});
/* What clings to a tower's faces: blocks a storey or three high and a room or two deep, plant rooms, ducts, balconies with
   their rails. `dens` is blocks per hundred square metres of face; `toward` keeps them to the faces that look at a point
   (the far city, whose backs nobody sees); none lower than P.zMin, on a tower men can walk up to (drawing only: a man
would walk through it). */
function greeble(SC     ,b     ,r     ,P     ,dens     ,toward      ){
 const F=[[b.x0,b.y0,b.x1,b.y0,0,-1],[b.x1,b.y1,b.x0,b.y1,0,1],[b.x1,b.y0,b.x1,b.y1,1,0],[b.x0,b.y1,b.x0,b.y0,-1,0]];
 const H=b.z1-b.z0;
 for(const [ax,ay,bx,by,nx,ny] of F){
  if(toward&&nx*(toward.x-(ax+bx)/2)+ny*(toward.y-(ay+by)/2)<0)continue;
  const L=Math.hypot(bx-ax,by-ay),n=Math.round(L*H*dens/100);
  for(let i=0;i<n;i++){
   const t=r(),bal=t<.18,duct=t>.93;
   const w=bal?3+r()*9:duct?.8+r()*1.2:1.6+r()*r()*8,h=bal?.25:duct?8+r()*H*.4:ST*(1+Math.floor(r()*r()*3))-.2,d=bal?1.3:duct?.8+r():.5+r()*r()*3;
   if(w>L-1||h>H)continue;
   const u=w/2+.5+r()*(L-w-1),z=b.z0+(bal?Math.floor(r()*H/ST)*ST+.1:Math.floor(r()*(H-h)/ST)*ST+.1);
   if(z<b.z0+(P.zMin||0))continue;
   if(z+h>b.z1)continue;
   const cx=ax+(bx-ax)*u/L+nx*(d/2-.05),cy=ay+(by-ay)*u/L+ny*(d/2-.05),hx=nx?d/2:w/2,hy=nx?w/2:d/2;
   B(SC,cx-hx,cy-hy,z,cx+hx,cy+hy,z+h,P.tint,bal?1:r()<.4?1:0,b.s+i,P.snow&&!bal&&r()<.6?SNOW:null);
   /* a balcony's rail: a thin upstand along its front edge */
   if(bal){const fx=cx+nx*(d/2-.05),fy=cy+ny*(d/2-.05),rx=nx?.05:w/2,ry=nx?w/2:.05;B(SC,fx-rx,fy-ry,z+.25,fx+rx,fy+ry,z+1.15,P.tint,1,b.s);}
  }
 }
}
/* A roof's plant: a lift motor room, tanks, a mast; on some a smaller crown of a storey or two. */
function crown(SC     ,b     ,r     ,P     ){
 const w=b.x1-b.x0,d=b.y1-b.y0,cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2,z=b.z1;
 const pw=w*(.3+r()*.3),pd=d*(.3+r()*.3),ph=3+r()*4,ox=(r()-.5)*(w-pw)*.6,oy=(r()-.5)*(d-pd)*.6;
 B(SC,cx+ox-pw/2,cy+oy-pd/2,z,cx+ox+pw/2,cy+oy+pd/2,z+ph,P.tint,1,b.s+1,P.snow?SNOW:null);
 for(let k=0,n=Math.floor(r()*3);k<n;k++){const tx=b.x0+1.5+r()*(w-4.5),ty=b.y0+1.5+r()*(d-4.5);B(SC,tx,ty,z,tx+2.6,ty+2.6,z+2.4,P.tint,1,b.s+k,P.snow?SNOW:null);}
 if(r()<.35&&z>50){const mx=cx+(r()-.5)*w*.4,my=cy+(r()-.5)*d*.4,mh=8+r()*22;B(SC,mx-.25,my-.25,z,mx+.25,my+.25,z+mh,'#3a3d40',1,b.s);}
 if(r()<.4&&w>9&&d>9){const s=.55+r()*.2;B(SC,cx-w*s/2,cy-d*s/2,z,cx+w*s/2,cy+d*s/2,z+ST*(1+Math.floor(r()*3)),P.tint,0,b.s+3,P.snow?SNOW:null);}
}
/* Bridges between neighbouring towers, a storey or two deep, glazed; now and then a bare pair of girders. */
function bridges(SC     ,list     ,r     ,P     ){
 const T=list.slice().sort((a     ,b     )=>a.x0-b.x0);
 for(let i=0;i+1<T.length;i++){
  const a=T[i],b=T[i+1],gap=b.x0-a.x1,y0=Math.max(a.y0,b.y0),y1=Math.min(a.y1,b.y1);
  if(gap<2||gap>40||y1-y0<3)continue;
  const top=Math.min(a.z1,b.z1)-a.z0;
  for(let k=0,n=r()<.45?2:1;k<n;k++){
   if(r()<.25)continue;
   const z=a.z0+Math.floor((.2+r()*.62)*top/ST)*ST,w=Math.min(y1-y0,3+r()*5),yc=y0+w/2+r()*(y1-y0-w);
   if(r()<.25){for(const dz of [0,3.4])B(SC,a.x1-.3,yc-.35,z+dz,b.x0+.3,yc+.35,z+dz+.6,'#45494c',1,a.s);}
   else B(SC,a.x1-.3,yc-w/2,z,b.x0+.3,yc+w/2,z+ST*(r()<.3?2:1),P.tint,0,a.s+k,P.snow?SNOW:null);
  }
 }
}
/* A terrace: a mass falling away in steps like a hillside, toward 'n', 's', 'e' or 'w'; each riser a storey or two of
   windows, each tread open (snow on it where it snows). */
function terrace(SC     ,x0     ,y0     ,x1     ,y1     ,z0     ,steps     ,rise     ,dir     ,P     ,s     ){
 for(let k=0;k<steps;k++){
  const f=k/steps;let a=x0,b=x1,c=y0,d=y1;
  if(dir==='s')c=y0+(y1-y0)*f;else if(dir==='n')d=y1-(y1-y0)*f;else if(dir==='w')a=x0+(x1-x0)*f;else b=x1-(x1-x0)*f;
  B(SC,a,c,z0+k*rise,b,d,z0+(k+1)*rise,P.tint,0,s+k,P.snow?SNOW:null);
 }
}
/* The place's own towers dressed: blocks on every face, roof plant, bridges between neighbours. P.ground: the ground
   they stand on (the sea bed under a quay). */
function dress(SC     ,objs     ,r     ,P     ){
 const bs=objs.map((o     )=>boxOf(o,P.ground||0));
 for(const b of bs){greeble(SC,b,r,P,P.dens);crown(SC,b,r,P);}
 bridges(SC,bs.filter((b     )=>b.z1-b.z0>30),r,P);
}
/* All round: rings of towers and terraced masses, nearer ones dressed on the faces that look in; where it snows, hills
   beyond them. Nothing nearer than R0 of the middle, so the place itself is left as it is. */
function ring(SC     ,cx     ,cy     ,r     ,P     ){
 for(const L of P.ring){
  let a=r()*.4;
  while(a<Math.PI*2){
   const R=L.R0+r()*(L.R1-L.R0),w=L.w[0]+r()*(L.w[1]-L.w[0]),d=L.w[0]+r()*(L.w[1]-L.w[0]),h=L.h[0]+r()*r()*(L.h[1]-L.h[0]);
   const x=cx+R*Math.cos(a),y=cy+R*Math.sin(a),s=(r()*255)|0,b={x0:x-w/2,y0:y-d/2,x1:x+w/2,y1:y+d/2,z0:L.z0||0,z1:(L.z0||0)+h,s};
   if(r()<(L.terr||0)){
    const dir=Math.abs(Math.cos(a))>Math.abs(Math.sin(a))?(Math.cos(a)>0?'w':'e'):(Math.sin(a)>0?'s':'n');
    terrace(SC,x-w,y-d,x+w,y+d,b.z0,4+Math.floor(r()*6),ST*(1+Math.floor(r()*2)),dir,P,s);
   }else{
    B(SC,b.x0,b.y0,b.z0,b.x1,b.y1,b.z1,L.tint||P.tint,0,s,P.snow&&r()<.5?SNOW:null);
    if(L.g)greeble(SC,b,r,{tint:L.tint||P.tint,snow:P.snow},L.g,{x:cx,y:cy});
    if(r()<.6)crown(SC,b,r,P);
   }
   a+=(Math.max(w,d)*1.15+(L.gap||0)*r())/R;
  }
 }
 if(P.hills)for(let k=0;k<P.hills.n;k++){
  const a=k/P.hills.n*Math.PI*2+r()*.5,R=P.hills.R[0]+r()*(P.hills.R[1]-P.hills.R[0]);
  SC.push({k:'m',x:cx+R*Math.cos(a),y:cy+R*Math.sin(a),rx:P.hills.r[0]+r()*(P.hills.r[1]-P.hills.r[0]),ry:P.hills.r[0]+r()*(P.hills.r[1]-P.hills.r[0]),
   h:P.hills.h[0]+r()*(P.hills.h[1]-P.hills.h[0]),z0:P.hills.z0||0,s:(r()*255)|0});
 }
}
/* Drifts against the foot of a wall, on the side the wind left them (the reference's snow lies against the slabs). */
const drift=(SC     ,ax     ,ay     ,bx     ,by     ,nx     ,ny     ,h     ,d     ,s     )=>SC.push({k:'w',ax,ay,bx,by,nx,ny,h,d,s,c:SNOW});

/* ---- the raised ground: a roof, a ledge ----------------------------------------------------------------------------
   The relief is smooth bumps (battlefield.js), so neither a roof over a street nor a ledge over a drop could be built from
   it. A place may lay flat tops instead: inside a top the ground is its height (men stand, see and are filmed from it);
   outside every top it is the ground as it was (the street, the snowy hills). The edge is sheer, and a curb runs along it
   (operations.js fixedAt: anything standing on the ground in a man's way stops him, a curb a hand high as surely as a
   wall), so footwork, a shove or a flight cannot carry a man over. sim.duelGround={tops:[{x0,y0,x1,y1,z}], base}: base, if
   given, is the ground below everywhere else (a sea bed); the sight workers are sent it with the rest of the ground. */
const topAt=(g     ,x     ,y     )=>{const T=g.tops;for(let i=0;i<T.length;i++){const t=T[i];if(x>=t.x0&&x<t.x1&&y>=t.y0&&y<t.y1)return t.z;}return null;};
/* The raised ground is put on the one battle that has it, as its own heightAt over the prototype's, and never on the
   prototype: every other battle asks for the ground as it always did, through nothing of this (a wrapper on the prototype
   looked to cost a battle up to a tenth of its time, in noisy timings; this way there is nothing to cost). The sight
   workers put it on their copy the same way. */
const baseHeight=P.heightAt,baseTerrain=P.terrainHeightAt;
S.duelGroundOn=function(sim     ){
 sim.heightAt=function(x     ,y     ){const g=this.duelGround,z=topAt(g,x,y);return z!==null?z:g.base!=null?g.base:baseHeight.call(this,x,y);};
 if(baseTerrain)sim.terrainHeightAt=function(x     ,y     ){const g=this.duelGround,z=topAt(g,x,y);return z!==null?z:g.base!=null?g.base:baseTerrain.call(this,x,y);};
};
function raise(sim     ,g     ){sim.duelGround=g;if(g)S.duelGroundOn(sim);else if(Object.prototype.hasOwnProperty.call(sim,'heightAt')){delete sim.heightAt;delete sim.terrainHeightAt;}}
P.duelTopAt=function(x     ,y     ){return this.duelGround?topAt(this.duelGround,x,y):null;};
/* a top's curb: a run of precast along each edge named, inside the top so it stands on it. It is never crossed
   (traverse.js classify: o.noCross): what is past it is a sheer drop, and a man who will step or vault a kerb in a street
   does not step off a roof (6.5 review: with two or more a side, men vaulted it and landed unhurt 22-38 m below) */
function curbs(sim     ,t     ,sides     ,h     ,tint     ){
 const c=.5,W=t.x1-t.x0,D=t.y1-t.y0,mx=(t.x0+t.x1)/2,my=(t.y0+t.y1)/2,edge=(o     )=>{o.noCross=true;return o;};
 if(sides.includes('s'))look(edge(sim.object(mx,t.y0+c/2,W,c,h,'concrete',9000)),'curb',tint,1);
 if(sides.includes('n'))look(edge(sim.object(mx,t.y1-c/2,W,c,h,'concrete',9000)),'curb',tint,2);
 if(sides.includes('w'))look(edge(sim.object(t.x0+c/2,my,c,D,h,'concrete',9000)),'curb',tint,3);
 if(sides.includes('e'))look(edge(sim.object(t.x1-c/2,my,c,D,h,'concrete',9000)),'curb',tint,4);
}

/* The places. Storeys are 3.2 m, so the roof (seven of them) and the ledge (twelve) meet the facade's floors. */
const ROOF={z:7*ST,zc:5*ST,men:{x0:8,y0:57,x1:112,y1:71},cam:{x0:3,y0:4,x1:117,y1:33}},LEDGE={z:12*ST,x0:20,y0:3,x1:100,y1:44};
Object.assign(ARENAS,{
 snowfield:{label:'The snow field (film)',note:'Fresh snow, a long wall of stacked slabs behind, towers beyond it. Filmed side-on from chest height.',
  w:FILM_W,h:FILM_H,film:true,env:'winter',
  build(sim     ){
   const SC=sim.duelScenery=[],r=lcg(71),P={tint:'#959ca2',snow:true,dens:7,zMin:3,
    ring:[{R0:170,R1:260,w:[14,34],h:[50,170],g:2.5,terr:.3},{R0:330,R1:520,w:[25,60],h:[90,280],g:1,terr:.25,tint:'#8f989f'}],
    hills:{n:9,R:[600,1100],r:[180,320],h:[60,170]}};
   slabs(sim,8,112,CY+20,10,7,'#bdb6ad');
   dress(SC,towers(sim,4,116,82,45,130,11,P.tint,{w:[8,16],gap:[16,30]}),r,P);
   terrace(SC,-42,62,-2,98,0,7,ST*2,'w',P,40);terrace(SC,122,66,160,100,0,6,ST*2,'e',P,41);
   drift(SC,8,CY+19.1,112,CY+19.1,0,-1,.7,2.2,5);
   ring(SC,CX,CY,r,P);
  },
  cinema:{yaw:Math.PI/2,dist:13,height:1.25,lookZ:3.4,fovY:.66,swing:Math.PI},
  spots:[[CX-1.4,CY,0],[CX+1.4,CY,Math.PI]]},
 shallows:{label:'The shallows (film)',note:'A hand of water over flat ground, a long tall wall behind, towers in the haze. Filmed low, from the water.',
  w:FILM_W,h:FILM_H,film:true,pool:.18,
  build(sim     ){
   const SC=sim.duelScenery=[],r=lcg(73),P={tint:'#a3acae',snow:true,dens:7,zMin:3,
    ring:[{R0:170,R1:260,w:[14,34],h:[50,170],g:2.5,terr:.35},{R0:330,R1:520,w:[25,60],h:[90,280],g:1,terr:.3,tint:'#9ba6a9'}]};
   look(sim.object(CX,CY+19,118,2,10,'concrete',9000),'grid','#4d6668',5);
   dress(SC,towers(sim,4,116,84,40,110,23,P.tint,{w:[6,14],gap:[10,24]}),r,P);
   terrace(SC,30,96,70,120,0,8,ST,'s',P,50);terrace(SC,-20,92,20,130,0,7,ST*2,'w',P,51);
   ring(SC,CX,CY,r,P);
  },
  cinema:{yaw:Math.PI/2,dist:12,height:.7,lookZ:3.2,fovY:.62,swing:Math.PI},
  spots:[[CX-1.4,CY,0],[CX+1.4,CY,Math.PI]]},
 rooftop:{label:'A roof at dusk (film)',note:'A flat roof at dusk seven storeys over the street, its curb in front, the city\'s towers behind. Filmed from the roof across the street, so they stand on the edge of it against the sky.',
  w:FILM_W,h:150,film:true,light:'dusk',
  /* the men on a slab block's roof, a curb round it; the camera on the roof of the lower block across a street 24 m wide,
     two storeys down, so it looks up at them on their edge with their block's dark facade under them */
  ground:{tops:[Object.assign({z:ROOF.z},ROOF.men),Object.assign({z:ROOF.zc},ROOF.cam)]},
  build(sim     ){
   const SC     =sim.duelScenery=[],r=lcg(79),Z=ROOF.z,Zc=ROOF.zc,m=ROOF.men,c=ROOF.cam,P={tint:'#5f6064',dens:3,
    ring:[{R0:150,R1:240,w:[14,30],h:[30,110],g:1.5,terr:.2},{R0:280,R1:450,w:[20,45],h:[80,220],g:.6,terr:.15,tint:'#55595e'},{R0:550,R1:900,w:[30,70],h:[120,320],tint:'#4f5459'}]};
   curbs(sim,Object.assign({},m),'s',.5,'#77746a');curbs(sim,Object.assign({},m),'nwe',1.1,'#77746a');
   for(const x of [16,104])look(sim.object(x,67,3.2,3.6,2.6,'concrete',9000),'slab','#6a685f',x);   // vent housings at the ends
   /* the two blocks, from the street to their roofs: the men's a deep frame of dark bays, the camera's a facade of windows */
   B(SC,m.x0-.5,m.y0-.5,0,m.x1+.5,m.y1+.5,Z-.02,'#6b6656',2,9);B(SC,c.x0-.5,c.y0-.5,0,c.x1+.5,c.y1+.5,Zc-.02,'#55585c',0,10);
   SC.push({k:'q',x0:m.x0-.5,y0:m.y0-.5,x1:m.x1+.5,y1:m.y1+.5,z:Z+.015,c:'#4d4b47',m:7,s:11},{k:'q',x0:c.x0-.5,y0:c.y0-.5,x1:c.x1+.5,y1:c.y1+.5,z:Zc+.015,c:'#4a4b4d',m:7,s:12});
   crown(SC,{x0:c.x0+20,y0:c.y0+4,x1:c.x0+44,y1:c.y0+16,z0:0,z1:Zc,s:13},r,P);
   /* the street and the city's ground, out to the horizon */
   SC.push({k:'q',x0:-2200,y0:-2200,x1:2320,y1:2350,z:.02,c:'#2c2e31'});
   dress(SC,towers(sim,2,118,112,16,40,37,P.tint,{w:[10,22],gap:[6,14]}).concat(towers(sim,10,110,138,50,130,41,'#585c61',{w:[8,16],gap:[14,26]})),r,P);
   terrace(SC,80,92,118,112,0,9,ST,'s',P,60);terrace(SC,-10,96,26,116,0,7,ST,'s',P,61);
   ring(SC,CX,75,r,P);
  },
  cinema:{yaw:Math.PI/2,dist:38,height:1,lookZ:.8,fovY:.44,swing:.12},
  spots:[[CX-1.4,60,0],[CX+1.4,60,Math.PI]]},
 ledge:{label:'Under the tower (film)',note:'A red ledge twelve storeys up at the foot of a stepped tower, snow on the hills below. Filmed from along the ledge, looking up.',
  w:FILM_W,h:FILM_H,film:true,env:'winter',
  ground:{tops:[LEDGE]},
  build(sim     ){
   const SC     =sim.duelScenery=[],r=lcg(83),Z=LEDGE.z,L=LEDGE,P={tint:'#3b4045',dens:3,snow:true,
    ring:[{R0:430,R1:640,w:[20,50],h:[60,220],g:.4,terr:.3,tint:'#6f7a85',gap:70}],hills:{n:18,R:[140,800],r:[90,240],h:[30,100],z0:-20}};
   /* the tower: the battle's box, drawn as the stepped tower it is, two storeys a step, each set back as it rises */
   const T=sim.object(CX+19,CY+14,30,22,200,'concrete',20000);T.look='drawn';
   const tx0=CX+4,tx1=CX+34,ty0=CY+3,ty1=CY+25;
   B(SC,tx0,ty0,-4,tx1,ty1,Z,P.tint,0,20);
   for(let k=0;k<18;k++)B(SC,tx0+k*1.1,ty0+k*.5,Z+k*2*ST,tx1-k*.2,ty1,Z+(k+1)*2*ST,P.tint,0,21+k);
   crown(SC,{x0:tx0+17*1.1,y0:ty0+17*.5,x1:tx1-17*.2,y1:ty1,z0:0,z1:Z+36*ST,s:3},r,P);
   /* the ledge: the tower's podium, falling away below it in steps into the hills; its deck painted red */
   curbs(sim,L,'nswe',.3,'#7b3a31');
   for(let k=0;k<3;k++)B(SC,L.x0-.5-k*5,L.y0-.5-k*4,-6,L.x1+.5+k*3,L.y1+.5,Z-.02-k*3*ST,P.tint,0,30+k,k?SNOW:null);
   SC.push({k:'q',x0:L.x0-.5,y0:L.y0-.5,x1:L.x1+.5,y1:L.y1+.5,z:Z+.015,c:'#8a3a30',m:7,s:31});
   /* the snowy hills below and the far city, and past them the great hazed mass with its arch, as in the reference */
   for(const [x,y,rr,h] of [[14,88,30,12],[0,70,26,9],[34,92,24,8],[4,30,24,10],[110,84,26,8]])sim.relief.push({x,y,r:rr,h});
   ring(SC,CX,CY,r,P);
   const mass=(x     ,y     ,w     ,d     ,h     ,s     )=>{B(SC,x-w/2,y-d/2,-4,x+w/2,y+d/2,h,'#7c8894',0,s);greeble(SC,{x0:x-w/2,y0:y-d/2,x1:x+w/2,y1:y+d/2,z0:0,z1:h,s},r,{tint:'#7c8894'},.25,{x:CX,y:CY});};
   mass(CX-260,CY+520,140,90,330,90);mass(CX+180,CY+600,160,110,300,91);
   for(let k=0;k<=24;k++){const f=k/24,x=CX-190+f*300,y=CY+520+f*80,z=210+Math.sin(f*Math.PI)*60;B(SC,x-7,y-6,z,x+7,y+6,z+9,'#7c8894',1,92);}
  },
  cinema:{yaw:Math.PI/2,dist:21,height:1.4,lookZ:4,fovY:.72,swing:.5},
  spots:[[CX-1.4,CY,0],[CX+1.4,CY,Math.PI]]}
});

/* ---- the light (Duel 6.5): how each place is lit, for the renderer only (gl-world.js LIGHT) --------------------------
   sun: its bearing in the world's own angles (as a man's facing: 0 along +x, 90 along +y, which is where the film
   places' backdrops are) and its height, both in degrees, its colour and strength; sky: overhead and at the horizon;
   ambient: how much the sky lights a face turned up; ground: what the ground is (snow throws light back up) and bounce,
   how much of it; haze: the air's thickness per metre at the ground and the height over which it thins; glow: the
   sun's in the air; rim: the sun along a backlit man's edges; grade: exposure, lift/gamma/gain, saturation, bloom,
   vignette. A place's look is for its own light; at another time of day it takes that time's (S.duelLooks). Nothing
   here touches the fight. */
const DAYLIGHT={exposure:1,lift:[0,0,0],gamma:[1,1,1],gain:[1,1,1],saturation:1,bloom:.12,vignette:.16};
S.duelLooks={
 /* a clear day, the sun where the map's shadows have always put it (south-west of overhead, 46 degrees up) */
 day:{sun:{bearing:187,elevation:46,colour:[1,.95,.87],strength:.95},sky:{zenith:[.36,.53,.78],horizon:[.74,.8,.86]},
  ambient:.62,bounce:.3,haze:{density:.0012,height:160},glow:.45,rim:.6,grade:DAYLIGHT},
 /* the sun on the horizon, warm, the sky going blue overhead; the air thicker and lit from the west */
 dusk:{sun:{bearing:187,elevation:4,colour:[1,.58,.32],strength:.75},sky:{zenith:[.16,.21,.36],horizon:[.74,.55,.44]},
  ambient:.55,bounce:.25,haze:{density:.002,height:120},glow:1,rim:.9,
  grade:{exposure:1.05,lift:[.01,.01,.02],gamma:[1,1,1.03],gain:[1.03,1,.97],saturation:.95,bloom:.18,vignette:.2}},
 /* the moon: the night's darkness is the simulation's own (its fills and its lamps); this is only the moon's direction
    and colour on what it lights */
 night:{sun:{bearing:150,elevation:38,colour:[.62,.7,.9],strength:.55},sky:{zenith:[.025,.035,.07],horizon:[.06,.08,.12]},
  ambient:.8,bounce:.25,haze:{density:.0025,height:100},glow:.2,rim:.4,
  grade:{exposure:1,lift:[0,0,.01],gamma:[1,1,1],gain:[1,1,1],saturation:.85,bloom:.15,vignette:.22}}
};
/* The film's places, against the reference: high-key snow with the men black against it and the slabs' tops lit; a
   bright hazy day over the water with the wall in its own shade; the blue hour on the roof, the sun just down behind the
   towers; cold air under the tower, which stands between the men and the sun. In each the sun is behind the backdrop,
   so the camera looks toward it a little, as the reference's does: faces toward the camera in shade, tops lit, a rim
   on the men. */
Object.assign(ARENAS.snowfield,{look:{sun:{bearing:105,elevation:55,colour:[1,.96,.9],strength:1},
 sky:{zenith:[.38,.55,.82],horizon:[.84,.88,.93]},ambient:.8,ground:[.9,.92,.95],bounce:.45,haze:{density:.0042,height:80},glow:.5,rim:.7,
 grade:{exposure:1.15,lift:[0,0,.01],gamma:[1,1,1],gain:[1,1,1.02],saturation:.9,bloom:.14,vignette:.15}}});
Object.assign(ARENAS.shallows,{look:{sun:{bearing:75,elevation:52,colour:[1,.97,.92],strength:1},
 sky:{zenith:[.42,.6,.82],horizon:[.8,.86,.9]},ambient:.65,ground:[.35,.45,.45],bounce:.3,haze:{density:.006,height:90},glow:.5,rim:.6,
 grade:{exposure:1.1,lift:[0,.005,.01],gamma:[1,1,1],gain:[.98,1.01,1.02],saturation:.9,bloom:.14,vignette:.16}}});
Object.assign(ARENAS.rooftop,{look:{when:'dusk',sun:{bearing:120,elevation:3,colour:[1,.55,.28],strength:.9},
 sky:{zenith:[.1,.15,.26],horizon:[.36,.42,.5]},ambient:.6,ground:[.3,.3,.3],bounce:.2,haze:{density:.006,height:70},glow:1.2,rim:1,
 grade:{exposure:.95,lift:[0,.01,.02],gamma:[1,1,1.04],gain:[1.02,1,.96],saturation:.85,bloom:.2,vignette:.24}}});
Object.assign(ARENAS.ledge,{look:{sun:{bearing:60,elevation:30,colour:[1,.95,.88],strength:1.05},
 sky:{zenith:[.3,.48,.75],horizon:[.72,.8,.9]},ambient:.7,ground:[.88,.9,.94],bounce:.45,haze:{density:.005,height:100},glow:.5,rim:.7,
 grade:{exposure:1.1,lift:[0,.005,.015],gamma:[1,1,1],gain:[.97,1,1.04],saturation:.88,bloom:.12,vignette:.18}}});


/* ---- a place of its own (Duel 6.5): the film's makings laid out from the battle's seed ---------------------------------
   The same pieces as the four film places, put together by the seed: where the two stand (a roof seven storeys up or
   more, a ledge at the foot of a stepped tower, snow, a pool a hand deep, or a quay over the open sea), what stands behind
   them (a wall of slabs, a screen wall, terraces, or nothing but water), the city round them and its colour. The camera
   is placed to suit what was built (on the lower roof across the street, along the ledge, on the quay). A new seed is a
   new place; the same seed the same place. */
const PALS=[{tint:'#959ca2',slab:'#bdb6ad',deck:'#8a3a30',wall:'#4d6668'},{tint:'#a39a8c',slab:'#cbbfae',deck:'#6d6a64',wall:'#7a6f60'},
 {tint:'#5f6064',slab:'#77746a',deck:'#4d4b47',wall:'#3f4a4c'},{tint:'#8a9a9b',slab:'#b5bcb8',deck:'#6b4a3a',wall:'#556d70'},
 {tint:'#b0aaa0',slab:'#d4cdc2',deck:'#7c3428',wall:'#68625a'}];
ARENAS.megablock={label:'A brutalist place (from the seed)',note:'Made from the seed: a roof, a ledge under a tower, snow, a pool or a quay over the sea, among precast towers. A new seed is a new place.',
 w:FILM_W,h:100,film:true,
 build(sim     ){
  const r=lcg(Math.imul((sim.diceSeed|0)+1,2654435761)^0x5bd1e995),pick=(a     )=>a[Math.floor(r()*a.length)];
  const kind=pick(['roof','ledge','snow','pool','sea']),pal=pick(PALS),Y=50;
  /* its light (Duel 6.5, gl-world.js LIGHT): the film place nearest it in kind, by day */
  sim.duelLook=Object.assign({key:kind},(kind==='snow'?ARENAS.snowfield:kind==='ledge'?ARENAS.ledge:ARENAS.shallows).look);
  const snow=kind==='snow'||kind==='ledge'&&r()<.7||kind==='pool'&&r()<.4;
  const SC     =sim.duelScenery=[],P     ={tint:pal.tint,snow,dens:4+r()*6,zMin:3,ground:kind==='sea'?-14:0,
   ring:[{R0:160,R1:250,w:[14,34],h:[40,170],g:1.5+r()*1.5,terr:.15+r()*.25},{R0:320,R1:520,w:[25,60],h:[90,300],g:.8,terr:.2}],
   hills:snow?{n:8+Math.floor(r()*8),R:[500,1100],r:[160,320],h:[50,180]}:null};
  if(snow&&S.biomes&&S.biomes.winter)sim.biome=S.biomes.winter;
  let cinema;
  const city=(y0     ,h0     ,h1     ,gap     )=>dress(SC,towers(sim,2,118,y0,h0,h1,(r()*1e6)|0,pal.tint,{w:[7,16],gap}),r,P);
  if(kind==='roof'){
   /* the men's block: 4 to 10 storeys, 10 to 14 m deep; across a street 16 to 24 m wide, the camera's block 2 or 3 storeys
      lower, so the camera looks up at them and its own roof stays under the picture */
   const z=ST*(4+Math.floor(r()*7)),zc=z-ST*(2+Math.floor(r()*2)),dep=10+r()*4,st=16+r()*8;
   const m={x0:8,y0:Y-3,x1:112,y1:Y-3+dep,z},c={x0:3,y0:4,x1:117,y1:Y-3-st,z:zc};
   raise(sim,{tops:[m,c]});
   curbs(sim,m,'s',.5,pal.slab);curbs(sim,m,'nwe',1.1,pal.slab);
   B(SC,m.x0-.5,m.y0-.5,0,m.x1+.5,m.y1+.5,z-.02,pal.tint,r()<.6?2:0,9);B(SC,c.x0-.5,c.y0-.5,0,c.x1+.5,c.y1+.5,zc-.02,pal.tint,0,10);
   SC.push({k:'q',x0:m.x0-.5,y0:m.y0-.5,x1:m.x1+.5,y1:m.y1+.5,z:z+.015,c:pal.deck,m:7,s:11},{k:'q',x0:c.x0-.5,y0:c.y0-.5,x1:c.x1+.5,y1:c.y1+.5,z:zc+.015,c:pal.deck,m:7,s:12},
    {k:'q',x0:-2200,y0:-2200,x1:2320,y1:2300,z:.02,c:'#2c2e31'});
   city(m.y1+22,14,z+14,[6,14]);city(m.y1+50,z+20,z+110,[14,26]);
   /* the camera stands on its roof whichever way along it the fight goes: far enough back for the deepest the men can
      stand, and no further than its roof goes */
   const dist=Math.min(m.y1-.8-c.y1+.5,Y-3+.8-c.y0-2);
   cinema={yaw:Math.PI/2,dist,height:1,lookZ:.8,fovY:Math.max(.36,Math.min(.6,2*Math.atan(8.5/dist))),swing:.1};
  }else if(kind==='ledge'){
   const z=ST*(6+Math.floor(r()*9)),L={x0:20,y0:3,x1:100,y1:Y+4,z};
   raise(sim,{tops:[L]});
   const T=sim.object(CX+19,Y+14,30,22,z+120+r()*80,'concrete',20000);T.look='drawn';
   const tx0=CX+4,tx1=CX+34,ty0=Y+3,ty1=Y+25,n=12+Math.floor(r()*10),sx=.6+r()*.6,sy=.3+r()*.4;
   B(SC,tx0,ty0,-4,tx1,ty1,z,P.tint,0,20);
   for(let k=0;k<n;k++)B(SC,tx0+k*sx,ty0+k*sy,z+k*2*ST,tx1-k*.2,ty1,z+(k+1)*2*ST,P.tint,0,21+k);
   crown(SC,{x0:tx0+(n-1)*sx,y0:ty0+(n-1)*sy,x1:tx1-(n-1)*.2,y1:ty1,z0:0,z1:z+n*2*ST,s:3},r,P);
   curbs(sim,L,'nswe',.3,pal.deck);
   for(let k=0;k<3;k++)B(SC,L.x0-.5-k*5,L.y0-.5-k*4,-6,L.x1+.5+k*3,L.y1+.5,z-.02-k*3*ST,P.tint,0,30+k,k&&snow?SNOW:null);
   SC.push({k:'q',x0:L.x0-.5,y0:L.y0-.5,x1:L.x1+.5,y1:L.y1+.5,z:z+.015,c:pal.deck,m:7,s:31});
   for(let k=0;k<5;k++)sim.relief.push({x:r()*FILM_W,y:Y+10+r()*40,r:20+r()*14,h:6+r()*10});
   cinema={yaw:Math.PI/2,dist:18+r()*5,height:1.4,lookZ:3+r()*2,fovY:.7,swing:.4};
  }else if(kind==='sea'){
   /* a quay 2.5 to 5 m over the open sea, 14 m deep: towers stand in the water well out, and terraces step down into it */
   const z=2.5+r()*2.5,Q={x0:10,y0:8,x1:110,y1:Y+5,z};
   raise(sim,{tops:[Q],base:-14});
   curbs(sim,Q,'nswe',.45,pal.slab);
   B(SC,Q.x0-.5,Q.y0-.5,-14,Q.x1+.5,Q.y1+.5,z-.02,pal.tint,1,40);
   SC.push({k:'q',x0:Q.x0-.5,y0:Q.y0-.5,x1:Q.x1+.5,y1:Q.y1+.5,z:z+.015,c:pal.deck,m:7,s:41});
   water(sim,{w:FILM_W,h:100},0,'the sea',{deep:[.03,.13,.19],shallow:[.1,.27,.31]});
   const T=towers(sim,6,114,Y+52+r()*20,40,160,(r()*1e6)|0,pal.tint,{w:[8,18],gap:[18,34]});
   dress(SC,T,r,P);
   terrace(SC,-30,Y+20,20,Y+60,-14,9,ST,'e',P,42);terrace(SC,100,Y+24,150,Y+64,-14,8,ST,'w',P,43);
   for(const L of P.ring)L.z0=-14;
   cinema={yaw:Math.PI/2,dist:12+r()*4,height:1.2,lookZ:2.5,fovY:.62,swing:.6};
  }else{
   /* level ground: snow, or a pool a hand deep; behind them a wall of slabs, a screen wall or terraces */
   if(kind==='pool')water(sim,{w:FILM_W,h:100},.1+r()*.15,'the shallows',{deep:[.05,.27,.29],shallow:[.2,.44,.43]});
   const back=pick(['slabs','screen','terraces']);
   if(back==='slabs'){slabs(sim,8,112,Y+16+r()*8,6+Math.floor(r()*6),(r()*1e6)|0,pal.slab);if(snow)drift(SC,8,Y+15,112,Y+15,0,-1,.7,2.2,5);}
   else if(back==='screen')look(sim.object(CX,Y+18+r()*6,118,2,8+r()*8,'concrete',9000),'grid',pal.wall,5);
   else for(const [x0,y0,x1,y1,n,s] of [[10,Y+26,50,Y+44,6,50],[70,Y+24,112,Y+46,7,51]]){
    terrace(SC,x0,y0,x1,y1,0,n,ST,'s',P,s);sim.object((x0+x1)/2,(y0+y1)/2,x1-x0,y1-y0,ST,'concrete',9000).look='drawn';   // its foot, which a man meets
   }
   city(Y+36+r()*8,40,140,[14,30]);
   cinema={yaw:Math.PI/2,dist:12+r()*2,height:kind==='pool'?.7:1.25,lookZ:3.3,fovY:.64,swing:Math.PI};
  }
  ring(SC,CX,Y,r,P);
  sim.duelPlaceKind=kind;
  return{cinema};
 },
 spots:[[CX-1.4,50,0],[CX+1.4,50,Math.PI]]};
/* The ground: locomotion.js's surfaces, as zones over the whole arena (wet grass, a hosed mat or a floor with water on
   it grips about as mud does, EST; rubble as rubble) */
const FOOT     =S.duelFootings={dry:{label:'Dry'},wet:{label:'Wet (grips like mud)',zone:'mud'},rubble:{label:'Rubble underfoot',zone:'rubble'}};

function build(sim     ,A     ,spec     ){
 sim.map={w:A.w,h:A.h};sim.objects=[];sim.buildings=[];sim.zones=[];if(A.film)sim.relief=[];
 /* the raised ground first, so that what is built on it is seated on it (seat.js) */
 sim.duelScenery=null;
 raise(sim,A.ground?{tops:A.ground.tops.map((t     )=>({x0:t.x0,y0:t.y0,x1:t.x1,y1:t.y1,z:t.z}))}:null);
 const made=A.build?A.build(sim,A):null;
 const F=FOOT[spec.footing];
 if(F&&F.zone)sim.zones.push({type:F.zone,x:A.w/2,y:A.h/2,r:Math.hypot(A.w,A.h)/2+1,duel:true});
 sim.objects.forEach((o     ,i     )=>o.id=i);
 sim._indoorsIx=null;
 /* the one sector, where the men are: on raised ground the middle of the map can be the street below, and the section's
    mind walked men toward it, off the edge (6.5 review) */
 const sx=sim.duelGround&&A.spots?(A.spots[0][0]+A.spots[1][0])/2:A.w/2,sy=sim.duelGround&&A.spots?(A.spots[0][1]+A.spots[1][1])/2:A.h/2;
 sim.sectors=[{name:'YARD',x:sx,y:sy,id:0,control:0,owner:-1,weight:1,contested:false}];
 sim.bases=[Math.min(3.5,A.w*.25),Math.max(A.w-3.5,A.w*.75)];
 sim.duelArena=spec.arena;
 sim.duelCut=!!A.cut;          // its tall walls drawn cut down, so the fight inside is seen (gl-world.js)
 sim.duelCinema=made&&made.cinema||A.cinema||null; // the film's camera for this place (duel-film.js, gl-world.js's 'cinema' eye)
 /* its ground: snow where the place is under snow (biomes.js's own winter: the ground, the trees, the light) */
 if(A.env&&S.biomes&&S.biomes[A.env])sim.biome=S.biomes[A.env];
 /* a pool a hand deep over the whole place (water.js draws it, to the horizon; sim.waterDepth reads it: wakes round
    the men, the splash of a step) */
 if(A.pool)water(sim,A,A.pool,'the shallows',{deep:[.05,.27,.29],shallow:[.2,.44,.43]});
}
/* water at a level over the whole place, to the horizon: a pool a hand deep, or the sea under a quay */
function water(sim     ,A     ,lv     ,name     ,colours     ){
 sim.seaDepth=function(x     ,y     ){return Math.max(0,lv-(this.heightAt?this.heightAt(x,y):0));};
 sim.waterBodies=[{id:'pool',kind:'sea',level:lv,surf:0,flow:null,name,bbox:{x0:0,y0:0,x1:A.w,y1:A.h},colours,
  depthAt:(x     ,y     )=>Math.max(0,lv-(sim.heightAt?sim.heightAt(x,y):0)),beyond:()=>true}];
}

const base=P.duelYardSetup;
P.duelYardSetup=function(spec     ){
 if(!on()||!spec||this.scenario!=='duel'||this.units.length<2)return base.apply(this,arguments);
 const A=ARENAS[spec.arena];
 raise(this,null);
 if(A&&!A.keep){
  build(this,A,spec);
  spec=Object.assign({},spec,{yard:null});
 }else if(spec.footing&&FOOT[spec.footing]&&FOOT[spec.footing].zone){
  this.zones=(this.zones||[]).concat([{type:FOOT[spec.footing].zone,x:this.map.w/2,y:this.map.h/2,r:Math.hypot(this.map.w,this.map.h)/2+1,duel:true}]);
 }
 const r=base.call(this,spec);
 if(A){
  /* each side at its own spot; more than one a side (Duel 6.4.3) stand across it a pace apart, the nearest free places
     first (a living room holds four a side only shoulder to shoulder and against the furniture, as it would) */
  const taken       =[];
  for(const [t,s] of [[0,A.spots[0]],[1,A.spots[1]]]){
   const L=this.units.filter((u     )=>u.team===t);if(!s)continue;
   if(L.length===1){const u=L[0];u.x=s[0];u.y=s[1];u.angle=s[2];u.path=[];u.goal=null;taken.push({x:s[0],y:s[1]});if(this.menMoved)this.menMoved(u);continue;}
   /* across the spot first, then a row behind, then a row in front (a small room has no row behind), a man's breadth
      and a little between them; the last resort, the nearest free place anywhere */
   const D=root.CinderDMath,cx=-D.sin(s[2]),cy=D.cos(s[2]),bx=-D.cos(s[2]),by=-D.sin(s[2]);
   /* free ground, and in the same place as the spot: nothing in the way between them (a man is not set out on the far side
      of the hallway's end wall) */
   const clear=(x     ,y     )=>{const d=Math.hypot(x-s[0],y-s[1]),n=Math.ceil(d/.2);for(let i=1;i<=n;i++){const f=i/n;if(this.blocked&&this.blocked(s[0]+(x-s[0])*f,s[1]+(y-s[1])*f,.15))return false;}return true;};
   const free     =(x     ,y     )=>x>.6&&y>.6&&x<A.w-.6&&y<A.h-.6&&!(this.blocked&&this.blocked(x,y,.3))&&taken.every(p=>Math.hypot(p.x-x,p.y-y)>.7)&&clear(x,y);
   for(const u of L){
    let at=null;
    for(const row of [0,1,-1,2,-2,3])for(let k=0;k<14&&!at;k++){
     if(at)break;
     const off=(k%2?1:-1)*Math.ceil(k/2)*.8+(row%2?.4:0),x=s[0]+cx*off+bx*row*.8,y=s[1]+cy*off+by*row*.8;
     if(free(x,y))at={x,y};
    }
    for(let r=.25;!at&&r<Math.max(A.w,A.h);r+=.25)for(let k=0;k<24&&!at;k++){const a=k/24*6.283185307179586,x=s[0]+r*D.cos(a),y=s[1]+r*D.sin(a);if(free(x,y))at={x,y};}
    at=at||{x:s[0],y:s[1]};taken.push(at);
    u.x=at.x;u.y=at.y;u.angle=s[2];u.path=[];u.goal=null;if(this.menMoved)this.menMoved(u);
   }
  }
  if(this.rebuildSpatial)this.rebuildSpatial();
  this.log('DUEL YARD',A.label+'. '+A.note+(spec.footing&&spec.footing!=='dry'&&FOOT[spec.footing]?' The ground: '+FOOT[spec.footing].label.toLowerCase()+'.':''));
 }
 return r;
};
})(typeof globalThis!=='undefined'?globalThis:this);
