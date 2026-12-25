/* GENERATED from src/gl-things.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Heave: the loose things' looks (things.ts). Drawing only: each thing is drawn where the battle's body of it is, turned
   as its body is turned, so what is seen tumbling off a lorry or lying askew against a wall is the thing the battle
   holds there. Its parts are boxes in its own frame, laid on its body's attitude (gl-world.js's instanced boxes turn
   about their centre). A gun or a magazine that is a ground item (kit.js) is drawn by the kit's own drawing, at the
   body's pose (kit-draw.js drawGround); a thing in a man's hands is drawn where his hands hold it, which is where its
   body is. Under about two pixels a thing is not drawn.

   Registered as GL.thingsLook and called once a frame from gl-world.js, after what lies on the ground. */
(function(){
'use strict';
const GL=window.CinderGL;
if(!GL||!GL.vk)return;
const K=GL.vk,C=K.C,col=K.col;
const shade=(c     ,k     )=>C.shadePacked(c,k);
const COL     ={};
const cc=(h     )=>COL[h]||(COL[h]=col(h));
/* the colours: painted wood and steel of the army's olive, a sandbag's woven grey, a drum's blue, card */
/* (How to carry anything 7.220) a shape's stuff: timber, steel, stone */
const STUFF     ={wood:'#8a6b45',steel:'#5d6266',stone:'#7d786e',concrete:'#8d8b84',card:'#a58a5d',bag:'#9a9a8e'};
const PAL={wood:'#5c5b3b',batten:'#47462c',rope:'#2e2b22',steel:'#4b5537',lid:'#3f4830',can:'#4d5a39',canDark:'#3b4530',
 bag:'#9a9a8e',bagTop:'#a6a598',tie:'#7b7a6e',drum:'#3f5f7a',hoop:'#33506a',card:'#a58a5d',tape:'#c9b98f',
 chair:'#6b4a2e',chairDark:'#58391f',table:'#7a5634',tableDark:'#5e4026',broken:'#3a352c',stores:'#7a6a44',strap:'#2f3026',
 pack:'#5a6141',packDark:'#474d33'};
const Q=[0,0,0,1];
/* one box of the thing: its centre (ox, oy, oz) in the thing's frame from its centre of mass, its sizes along the thing's
   own axes, its colour */
function part(t     ,ox     ,oy     ,oz     ,a     ,b     ,c     ,colour     ){
 const R=t.R,x=t.px+R[0]*ox+R[1]*oy+R[2]*oz,y=t.py+R[3]*ox+R[4]*oy+R[5]*oz,z=t.pz+R[6]*ox+R[7]*oy+R[8]*oz;
 Q[0]=t.qx;Q[1]=t.qy;Q[2]=t.qz;Q[3]=t.qw;
 K.box(x,y,z-c/2,a,b,c,Q,colour);
}
/* the same turned about the thing's own z by r (a drum's facets) */
const QR=[0,0,0,1];
function partR(t     ,ox     ,oy     ,oz     ,a     ,b     ,c     ,r     ,colour     ){
 const R=t.R,x=t.px+R[0]*ox+R[1]*oy+R[2]*oz,y=t.py+R[3]*ox+R[4]*oy+R[5]*oz,z=t.pz+R[6]*ox+R[7]*oy+R[8]*oz;
 /* its attitude times a turn about its own z: q (x) (cos r/2, 0, 0, sin r/2) */
 const s=Math.sin(r/2),c0=Math.cos(r/2),w=t.qw,qx=t.qx,qy=t.qy,qz=t.qz;
 QR[0]=qx*c0+qy*s;QR[1]=qy*c0-qx*s;QR[2]=w*s+qz*c0;QR[3]=w*c0-qz*s;
 K.box(x,y,z-c/2,a,b,c,QR,colour);
}
/* the same box turned by a local turn lq ([x, y, z, w]) in the thing's own frame: its attitude times lq */
const QL=[0,0,0,1];
function partQ(t     ,ox     ,oy     ,oz     ,a     ,b     ,c     ,lq     ,colour     ){
 const R=t.R,x=t.px+R[0]*ox+R[1]*oy+R[2]*oz,y=t.py+R[3]*ox+R[4]*oy+R[5]*oz,z=t.pz+R[6]*ox+R[7]*oy+R[8]*oz;
 const w1=t.qw,x1=t.qx,y1=t.qy,z1=t.qz,x2=lq[0],y2=lq[1],z2=lq[2],w2=lq[3];
 QL[0]=w1*x2+x1*w2+y1*z2-z1*y2;QL[1]=w1*y2-x1*z2+y1*w2+z1*x2;QL[2]=w1*z2+x1*y2-y1*x2+z1*w2;QL[3]=w1*w2-x1*x2-y1*y2-z1*z2;
 K.box(x,y,z-c/2,a,b,c,QL,colour);
}
const LQ=[0,0,0,1],BOARDS=[1,.93,1.04,.97,1.01];
const LOOK     ={
 /* (How to carry anything 7.220) a thing of any shape (things.ts hull): each of its parts as it is, a box as a box, a round
    part as a prism of faces turned about its own axis (a drum's, a pipe's, a log's), in its stuff's colour, a shade apart
    from the next of the same stuff */
 hull(t     ,near     ,c0     ){
  const P=t.parts;if(!P)return;
  let hsh=0;const id=String(t.id);for(let i=0;i<id.length;i++)hsh=(hsh*31+id.charCodeAt(i))|0;
  const base=c0||shade(cc(STUFF[t.mat]||STUFF.wood),.86+.28*((hsh>>>0)%97)/97);
  for(const q of P){
   if(q.r!=null){
    const k=near?8:5,ax=q.axis||'z',L=2*q.hz,d=2*q.r*.975,th=2*q.r*Math.tan(Math.PI/(2*k));
    for(let i=0;i<k;i++){
     const h2=i*Math.PI/(2*k),s=Math.sin(h2),c=Math.cos(h2);
     LQ[0]=ax==='x'?s:0;LQ[1]=ax==='y'?s:0;LQ[2]=ax==='z'?s:0;LQ[3]=c;
     if(ax==='x')partQ(t,q.c[0],q.c[1],q.c[2],L,d,th,LQ,base);
     else if(ax==='y')partQ(t,q.c[0],q.c[1],q.c[2],d,L,th,LQ,base);
     else partQ(t,q.c[0],q.c[1],q.c[2],d,th,L,LQ,base);
    }
   }else part(t,q.c[0],q.c[1],q.c[2],2*q.h[0],2*q.h[1],2*q.h[2],base);
  }
 },
 crate(t     ,near     ,c0     ){
  const l=t.l,w=t.w,h=t.h,cz=t.cz-h/2;
  part(t,0,0,-cz,l*.96,w,h,c0||cc(PAL.wood));
  /* its end battens and, near, the rope beckets and the lid's line */
  const b=cc(PAL.batten);
  for(const s of [-1,1])part(t,s*(l/2-.035),0,-cz,.07,w+.012,h+.012,b);
  if(near){const r=cc(PAL.rope);for(const s of [-1,1])part(t,s*(l/2+.012),0,h*.12-cz,.02,w*.42,.035,r);part(t,0,0,h/2-.035-cz,l*.9,w+.004,.012,b);}
 },
 /* (Tailgate 7.58) a crate of engineer stores: an ammunition crate's build, its wood bare and lighter */
 stores(t     ,near     ,c0     ){LOOK.crate(t,near,c0||cc(PAL.stores));},
 /* (Heavy things) a heavy crate: the ammunition crate's build, larger, its rope beckets at each end for two men */
 chest(t     ,near     ,c0     ){LOOK.crate(t,near,c0||cc(PAL.wood));},
 ammo(t     ,near     ,c0     ){
  const l=t.l,w=t.w,h=t.h;
  part(t,0,0,-.012,l,w,h-.024,c0||cc(PAL.steel));
  part(t,0,0,h/2-.02,l+.008,w+.008,.03,cc(PAL.lid));
  if(near)part(t,0,0,h/2+.012,l*.42,.018,.016,cc(PAL.canDark));
  /* (Room aboard) lashed in its rack (stow.ts: a vehicle's spare belts), two straps over it and down its long sides to
     what it stands on, clear of its handle; they hold it till a crash breaks them (things.ts ride: about 1.2 g) */
  if(t.lashed&&near){const sp=cc(PAL.strap);for(const k of [-1,1]){const x=k*l*.27;part(t,x,0,h/2,.032,w+.02,.006,sp);for(const sy of [-1,1])part(t,x,sy*(w/2+.007),0,.032,.006,h,sp);}}
 },
 jerrycan(t     ,near     ,c0     ){
  const l=t.l,w=t.w,h=t.h,c=c0||cc(PAL.can);
  part(t,0,0,-.03,l,w,h-.06,c);
  /* its three handles across the top, and the spout at the front corner */
  const d=cc(PAL.canDark);
  part(t,0,0,h/2-.03,l*.62,w*.82,.04,d);
  if(near){for(const k of [-1,0,1])part(t,k*l*.2,0,h/2+.01,.025,w*.5,.03,d);part(t,l*.36,0,h/2-.005,.05,.045,.05,d);
   /* the pressed X on each face */
   for(const s of [-1,1]){part(t,0,s*(w/2+.002),-.03,l*.8,.004,.02,d);}}
 },
 sandbag(t     ,near     ,c0     ){
  const l=t.l,w=t.w,h=t.h,c=c0||cc(PAL.bag);
  part(t,0,0,-h*.12,l*.94,w*.9,h*.76,c);
  part(t,0,0,h*.2,l*.82,w*.72,h*.5,c0||cc(PAL.bagTop));
  if(near){const tie=cc(PAL.tie);part(t,l*.49,0,0,.05,w*.42,h*.5,tie);}
 },
 drum(t     ,near     ,c0     ){
  const r=t.l/2,h=t.h,c=c0||cc(PAL.drum),k=near?6:4,th=2*r*.975*Math.tan(Math.PI/(2*k));
  for(let i=0;i<k;i++)partR(t,0,0,0,2*r*.975,th,h,i*Math.PI/k,c);
  if(near){const hp=cc(PAL.hoop),th2=2*r*1.02*Math.tan(Math.PI/(2*k));
   for(const z of [-h/6,h/6])for(let i=0;i<k;i++)partR(t,0,0,z,2*r*1.02,th2,.03,i*Math.PI/k,hp);
   part(t,r*.5,0,h/2+.008,.06,.06,.016,hp);}
 },
 /* (Using it 7.233) an assault pack where he put it down: its bag, its lid, the pocket on its face (+x), its shoulder straps
    down its back (-x) */
 pack(t     ,near     ,c0     ){
  const l=t.l,w=t.w,h=t.h,c=c0||cc(PAL.pack),d=cc(PAL.packDark);
  part(t,-l*.05,0,-h*.04,l*.86,w*.94,h*.88,c);
  part(t,-l*.03,0,h*.42,l*.92,w*.97,h*.12,d);
  if(near){part(t,l*.4,0,-h*.12,l*.2,w*.7,h*.46,d);for(const s of [-1,1])part(t,-l*.47,s*w*.26,0,.012,.045,h*.8,cc(PAL.strap));}
 },
 carton(t     ,near     ,c0     ){
  const l=t.l,w=t.w,h=t.h;
  part(t,0,0,0,l,w,h,c0||cc(PAL.card));
  if(near)part(t,0,0,h/2,l*.2,w+.004,.004,cc(PAL.tape));
 },
 chair(t     ,near     ,c0     ){
  const l=t.l,w=t.w,h=t.h,cz=t.cz,c=c0||cc(PAL.chair),d=cc(PAL.chairDark),f=.42*l,seat=.46;
  for(const sx of [-1,1])for(const sy of [-1,1])part(t,sx*f,sy*f,seat/2-cz,.035,.035,seat,d);
  part(t,0,0,seat-cz,l,w,.035,c);
  for(const sy of [-1,1])part(t,-f,sy*f,(seat+h)/2-cz,.035,.035,h-seat,d);
  part(t,-f,0,h-.09-cz,.03,w*.92,.12,c);
 },
 table(t     ,near     ,c0     ,px        ){
  const l=t.l,w=t.w,h=t.h,cz=t.cz,c=c0||cc(PAL.table),d=cc(PAL.tableDark);
  /* (Small things in the hand) near enough to work at, its top is five boards, each its own shade, a dark line between two */
  if(px>=120){for(let i=0;i<5;i++)part(t,0,(i-2)*w/5,h-.02-cz,l,w/5-.0016,.04,shade(c,BOARDS[i]));part(t,0,0,h-.026-cz,l-.004,w-.004,.03,shade(d,.7));}
  else part(t,0,0,h-.02-cz,l,w,.04,c);
  for(const sx of [-1,1])for(const sy of [-1,1])part(t,sx*(l/2-.06),sy*(w/2-.06),(h-.04)/2-cz,.05,.05,h-.04,d);
  if(near)for(const sx of [-1,1])part(t,sx*(l/2-.06),0,h-.09-cz,.03,w-.12,.08,d);
 },
 /* a pallet of stores: its slatted base, the boxes on it and the two straps over them */
 pallet(t     ,near     ,c0     ){
  const l=t.l,w=t.w,h=t.h,base=.14;
  part(t,0,0,-h/2+base/2,l,w,base,cc(PAL.batten));
  part(t,0,0,base/2,l*.98,w*.98,h-base,c0||cc(PAL.steel));
  if(near){const d=cc(PAL.lid);for(const k of [-1,1])part(t,k*l*.22,0,h/2+.004,.05,w+.01,.012,d);for(let i=1;i<3;i++)part(t,-l/2+i*l/3,0,base/2,.008,w*.985,h-base,d);}
 },
 gun(t     ){part(t,0,0,0,t.l,.05,.07,cc('#2a2c27'));},
 /* (Loading the line 7.220) a missile: its body in white with its seeker's dark nose and a yellow band (a live round), its
    four tail fins and four canards */
 aim9(t     ){missile(t);},hellfire(t     ){missile(t);},
 mag(t     ){part(t,0,0,0,t.l,t.w,t.h,cc('#2c2e2a'));},
 /* (Each hand) a regular solid or one of Kepler's stars (solids.ts): its own faces, each turned out, in its painted colour
    (the element Kepler gave it) or its stuff's */
 solid(t     ,near     ,c0     ){
  const g=t.geo;if(!g||!g.tris)return;
  const SO=(window       ).CinderSim&&(window       ).CinderSim.Simulation.solidsModel,set=SO&&SO.sets[g.name];
  /* (Small things in the hand) its own colour, where it was given one; painted wood has a gloss, bare steel is steel */
  const base=c0||cc(t.col||(t.mat==='steel'||t.mat==='stone'?STUFF[t.mat]:set&&set.col||STUFF.wood));
  if(GL.api&&GL.api.mesh){const steel=t.mat==='steel'&&!t.col;lay(t,eased(g,Math.min(.0009,.02*(g.R||t.rad))),steel?cc('#b9c0c6'):base,c0||t.mat==='stone'?plain():steel?bare(60):gloss());return;}
  for(const tr of g.tris){
   const a=wp(t,tr[0],WA),b=wp(t,tr[1],WB),c=wp(t,tr[2],WC);
   const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
   let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
   /* a point a centimetre inside the face: the face is turned away from it */
   WI[0]=(a[0]+b[0]+c[0])/3-nx*.01;WI[1]=(a[1]+b[1]+c[1])/3-ny*.01;WI[2]=(a[2]+b[2]+c[2])/3-nz*.01;
   K.tri(a.slice(),b.slice(),c.slice(),WI,base);
  }
 },
 /* (Each hand) a stick or a branch (solids.ts): each length a round rod of its mean girth, the bark of dead wood grey and a
    green bough's darker */
 stick(t     ,near     ,c0     ){
  const g=t.geo;if(!g||!g.segs)return;
  const bark=c0||cc(t.stick&&t.stick.green?'#55442f':'#6d6150');
  for(const s of g.segs){
   const a=wp(t,s.a,WA),b=wp(t,s.b,WB);
   K.seg(a[0],a[1],a[2],b[0],b[1],b[2],s.r0+s.r1,1,bark,K.SEG_ROUND|K.SEG_SHADED);
  }
 },
};
/* a point of the thing's own frame (from its middle) in the world */
const WA=[0,0,0],WB=[0,0,0],WC=[0,0,0],WI=[0,0,0];
function wp(t     ,v     ,out     ){const R=t.R;out[0]=t.px+R[0]*v[0]+R[1]*v[1]+R[2]*v[2];out[1]=t.py+R[3]*v[0]+R[4]*v[1]+R[5]*v[2];out[2]=t.pz+R[6]*v[0]+R[7]*v[1]+R[8]*v[2];return out;}
function missile(t     ){
 const l=t.l,d=t.w,f=t.h,white=cc('#d8d9d4'),dark=cc('#3a3d40'),band=cc('#c9a227');
 part(t,0,0,0,l*.86,d,d,white);part(t,l*.45,0,0,l*.1,d*.8,d*.8,dark);part(t,l*.3,0,0,.03,d*1.02,d*1.02,band);
 for(const k of [0,1]){part(t,-l*.44,0,0,l*.12,k?f:.006,k?.006:f,white);part(t,l*.33,0,0,l*.06,k?f*.7:.006,k?.006:f*.7,white);}
}
/* ---- (Small things in the hand) WHAT IS HELD UP TO THE EYE ----------------------------------------------------------------
   The things above are boxes: right for a crate across a yard. What a man turns over in his fingers is seen from 40 cm. These are
   surfaces of many small faces with a normal at each corner, made once in the thing's own axes and laid on its body each frame
   (gl-world.js's mesh), with as many sides as its size on the screen asks for: a round r pixels in radius drawn with n sides falls
   short of the true one by r (1 - cos(pi / n)), near enough r pi^2 / 2 n^2, so n = pi sqrt(r / 2e) keeps it within e of a pixel. A
   bottle at 40 cm is 70 pixels from its axis to its side: 37 sides for a quarter of a pixel.
   Their sizes are the bodies' own (hand-props.ts, solids.ts): what is drawn is what the hand meets. */
const TAU=Math.PI*2,EASE=.25,SIDES=[8,12,16,24,32,40,48,64];
const PROPS=()=>{const G=(window       ).CinderSim;return G&&G.Simulation&&G.Simulation.propsModel||null;};
const ramp=(x        )=>x<=0?0:x>=1?1:x*x*(3-2*x),between=(x        ,a        ,b        )=>x<a?a:x>b?b:x;
const sidesOf=(r        )=>{const n=Math.PI*Math.sqrt(Math.max(0,r)/(2*EASE));for(const s of SIDES)if(s>=n)return s;return 64;};
/* the materials (gl-core.ts MESH_FS, its patterns): paper and cloth plain, hide and leather a soft sheen, paint and glass a gloss, a
   blade's coat, bare steel by its polish (the melee's own: melee-figure.ts BL.gl) */
const plain=()=>GL.api.mat(8,0,0,0),soft=()=>GL.api.mat(8,0,0,12),gloss=()=>GL.api.mat(8,0,0,10),coat=()=>GL.api.mat(8,0,0,13),bare=(p        )=>GL.api.mat(8,140,p,14);
/* a surface being made: its corners (place and normal), the colour, the material and the depth of glass at each, and its triangles */
const mesh=()     =>({v:[],c:[],m:[],k:[],e:[],x:[],n:0});
function corner(M     ,x        ,y        ,z        ,a        ,b        ,c        ,colour        ,mat        ,deep         ,rim         ){
 const l=Math.hypot(a,b,c)||1;M.v.push(x,y,z,a/l,b/l,c/l);M.c.push(colour);M.m.push(mat);M.k.push(deep||0);M.e.push(rim||0);return M.n++;
}
const four=(M     ,a        ,b        ,c        ,d        )=>{M.x.push(a,b,c,a,c,d);};
function seal(M     ){M.v=new Float64Array(M.v);M.c=new Uint32Array(M.c);M.m=new Uint32Array(M.m);M.k=new Float64Array(M.k);M.e=new Float64Array(M.e);M.x=new Uint32Array(M.x);return M;}
const MADE=new Map            (),OWN=new WeakMap         ();
const made=(key        ,f     )=>{let M=MADE.get(key);if(!M)MADE.set(key,M=f());return M;};
/* laid on the thing's body: in its own colours, or all of it in one (c) and one material (m) */
function lay(t     ,M     ,c      ,m      ){
 const S=GL.api.mesh(M.n,M.x,M.x.length),f=S.f,u=S.u,v=M.v,R=t.R,X=t.px,Y=t.py,Z=t.pz;
 for(let k=0,o=S.i*10,q=0;k<M.n;k++,o+=10,q+=6){
  const x=v[q],y=v[q+1],z=v[q+2],a=v[q+3],b=v[q+4],d=v[q+5];
  f[o]=X+R[0]*x+R[1]*y+R[2]*z;f[o+1]=Y+R[3]*x+R[4]*y+R[5]*z;f[o+2]=Z+R[6]*x+R[7]*y+R[8]*z;
  f[o+3]=R[0]*a+R[1]*b+R[2]*d;f[o+4]=R[3]*a+R[4]*b+R[5]*d;f[o+5]=R[6]*a+R[7]*b+R[8]*d;f[o+6]=0;f[o+7]=0;
  u[o+8]=c==null?M.c[k]:c;u[o+9]=m==null?M.m[k]:m;
 }
}
/* a sheet P(u, v), both from 0 to 1, in ni by nj parts, facing its side s; its normals across its own two ways (where it runs to a
   point, the way it faces a little before) */
function sheet(M     ,ni        ,nj        ,P     ,s        ,colour        ,mat        ,deep      ){
 const e=.002,b=M.n,to=(u        ,v        )=>{
  const a=P(Math.min(1,u+e),v),c=P(Math.max(0,u-e),v),d=P(u,Math.min(1,v+e)),f=P(u,Math.max(0,v-e));
  const ax=a[0]-c[0],ay=a[1]-c[1],az=a[2]-c[2],bx=d[0]-f[0],by=d[1]-f[1],bz=d[2]-f[2];
  return[s*(ay*bz-az*by),s*(az*bx-ax*bz),s*(ax*by-ay*bx),Math.hypot(ax,ay,az)*Math.hypot(bx,by,bz)];};
 for(let i=0;i<=ni;i++)for(let j=0;j<=nj;j++){
  const u=i/ni,v=j/nj,p=P(u,v);let n=to(u,v);
  if(!(Math.hypot(n[0],n[1],n[2])>1e-3*n[3]+1e-14))n=to(between(u,.04,.96),between(v,.04,.96));
  corner(M,p[0],p[1],p[2],n[0],n[1],n[2],colour,mat,typeof deep==='function'?deep(u,v):deep);
 }
 for(let i=0;i<ni;i++)for(let j=0;j<nj;j++){const q=b+i*(nj+1)+j;four(M,q,q+1,q+nj+2,q+nj+1);}
}
/* a round or an oval turned along x: L its rings [x, half its height, half its width, colour, material, glass, its dark edge], taken in
   the way its outline runs. An oval's normal is the slope of (y/a)^2 + (z/b)^2 = 1, with how a and b change along it */
function turned(M     ,L       ,n        ){
 const b=M.n,N=L.length;
 for(let i=0;i<N;i++){
  const q=L[i],p=L[Math.max(0,i-1)],r=L[Math.min(N-1,i+1)],dx=r[0]-p[0],da=(r[1]-p[1])/Math.max(q[1],1e-5),db=(r[2]-p[2])/Math.max(q[2],1e-5);
  for(let j=0;j<n;j++){const h=TAU*j/n,c=Math.cos(h),s=Math.sin(h);
   corner(M,q[0],q[1]*c,q[2]*s,-(c*c*da+s*s*db),c/Math.max(q[1],1e-5)*dx,s/Math.max(q[2],1e-5)*dx,q[3],q[4],q[5],q[6]);}
 }
 for(let i=0;i+1<N;i++)for(let j=0;j<n;j++){const a=b+i*n+j,c=b+i*n+(j+1)%n;four(M,a,c,c+n,a+n);}
}
/* made on a drawing board (x from its butt, y to its back, z its thin way) and turned into its body's own axes */
function offBoard(M     ,g     ){
 const Q=g.Q,m=g.mid,v=M.v,w=[0,0,0];
 for(let k=0;k<v.length;k+=3){const at=k%6===0;for(let i=0;i<3;i++)w[i]=v[k+i]-(at?m[i]:0);for(let j=0;j<3;j++)v[k+j]=Q[0][j]*w[0]+Q[1][j]*w[1]+Q[2][j]*w[2];}
 return seal(M);
}
/* A SOLID WITH ITS EDGES EASED, as a painter or a joiner leaves them: each face drawn in from its sides by `cut`, the strip between two
   faces and the corner between several filled, and each corner keeping its own face's normal, so the light runs round an edge
   and does not break on it. In from both its sides, a corner of a face whose sides' inward ways are a and b moves cut (a + b) / (1 + a.b). */
function eased(g     ,cut        ){
 let M=OWN.get(g);if(M)return M;
 M=mesh();const at=new Map               (),V       =[],F       =[],E=new Map               ();
 const id=(p     )=>{const k=p.map((x        )=>Math.round(x*1e6)).join();let i=at.get(k);if(i===undefined){at.set(k,i=V.length);V.push(p);}return i;};
 for(const t of g.tris){
  const q=t.map(id),a=V[q[0]],b=V[q[1]],c=V[q[2]],ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
  const n=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx],l=Math.hypot(n[0],n[1],n[2])||1;
  F.push({q,n:n.map(x=>x/l),of:F.length});
 }
 for(let i=0;i<F.length;i++)for(let k=0;k<3;k++)E.set(F[i].q[k]+'>'+F[i].q[(k+1)%3],i);
 /* triangles of one flat are one face */
 const top=(i        )        =>F[i].of===i?i:top(F[i].of),dot=(a     ,b     )=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 for(const[k,i]of E){const[a,b]=k.split('>'),j=E.get(b+'>'+a);if(j!==undefined&&dot(F[i].n,F[j].n)>.99999)F[top(i)].of=top(j);}
 /* each face's sides in their order, drawn in */
 const next=new Map               (),mine=new Map               ();
 for(const[k,i]of E){const[a,b]=k.split('>'),j=E.get(b+'>'+a);if(j===undefined||top(j)!==top(i))next.set(top(i)+':'+a,+b);}
 const seen=new Set        ();
 for(const k of next.keys()){
  if(seen.has(k))continue;
  const f=+k.split(':')[0],n=F[f].n,loop          =[];
  for(let a=+k.split(':')[1];!seen.has(f+':'+a);a=next.get(f+':'+a) ){seen.add(f+':'+a);loop.push(a);}
  const N=loop.length,b0=M.n,inw=(a        ,b        )=>{const p=V[a],q=V[b],e=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],w=[n[1]*e[2]-n[2]*e[1],n[2]*e[0]-n[0]*e[2],n[0]*e[1]-n[1]*e[0]],l=Math.hypot(w[0],w[1],w[2])||1;return[w[0]/l,w[1]/l,w[2]/l];};
  for(let i=0;i<N;i++){
   const a=inw(loop[(i+N-1)%N],loop[i]),b=inw(loop[i],loop[(i+1)%N]),k2=cut/Math.max(.12,1+dot(a,b)),p=V[loop[i]];
   mine.set(f+':'+loop[i],corner(M,p[0]+k2*(a[0]+b[0]),p[1]+k2*(a[1]+b[1]),p[2]+k2*(a[2]+b[2]),n[0],n[1],n[2],0,0));
  }
  for(let i=1;i+1<N;i++)M.x.push(b0,b0+i,b0+i+1);
 }
 /* the strips along the edges, and what is left at each corner, face by face round it */
 for(const[k,b]of next){const[f,a]=k.split(':'),i=E.get(b+'>'+a);if(i!==undefined&&top(i)>+f||i!==undefined&&next.get(top(i)+':'+b)===+a&&top(i)>+f){const g2=top(i);four(M,mine.get(f+':'+a) ,mine.get(f+':'+b) ,mine.get(g2+':'+b) ,mine.get(g2+':'+a) );}}
 for(let a=0;a<V.length;a++){
  const R          =[];let f=-1;for(const k of next.keys())if(+k.split(':')[1]===a){f=+k.split(':')[0];break;}
  for(let k=0,g2=f;k<12&&g2>=0;k++){R.push(mine.get(g2+':'+a) );const b=next.get(g2+':'+a) ,i=E.get(b+'>'+a);g2=i===undefined?-1:top(i);if(g2===f)break;}
  for(let i=1;i+1<R.length;i++)M.x.push(R[0],R[i],R[i+1]);
 }
 OWN.set(g,seal(M));return M;
}

/* THE BALL: eight panels of hide sewn along three great circles, every other one darker, so that its turning is seen. The hide goes
   down a millimetre into each seam, as d mm from it 0.9 exp(-(d / 1.1)^2), and the thread is drawn tight across it. */
function ballMesh(r        ,n        ,c        ,sewn         ){
 const M=mesh(),m=n>>2,h=Math.PI/2/m,sm=soft(),dark=shade(c,.36),two=[c,shade(c,.7)],near=n>=24;
 const steps=(k        )=>{const L          =[];for(let q=0;q<4;q++){if(near)L.push(0,Math.min(.3*h,.0008/k),Math.min(.7*h,.0024/k));else L.push(0);for(let i=1;i<m;i++)L.push(i*h);if(near)L.push(Math.PI/2-Math.min(.7*h,.0024/k),Math.PI/2-Math.min(.3*h,.0008/k));}return L;};
 const per=near?m+4:m,ring=per*4,rows          =[];
 for(let i=-m;i<=m;i++){if(near&&i===0)rows.push(-.0024/r,-.0008/r,0,.0008/r,.0024/r);else rows.push(i*h);}
 const mix=(a        ,b        ,k        )=>{let o=0xff000000;for(const s of[0,8,16])o|=Math.round(((a>>>s)&255)*(1-k)+((b>>>s)&255)*k)<<s;return o>>>0;};
 const on=(x        ,y        ,z        )=>{
  /* the seam nearest, and how the hide slopes down to it */
  const ax=Math.abs(x),ay=Math.abs(y),az=Math.abs(z),k=ax<=ay&&ax<=az?0:ay<=az?1:2,d=[x,y,z],q=d[k],mm=r*Math.abs(q)*1000,go=near?.9*Math.exp(-(mm/1.1)*(mm/1.1)):0,sl=go*2*mm/1.21,R=r-go/1000;
  const s=q<0?-1:1,w=[-q*s*x,-q*s*y,-q*s*z];w[k]+=s;const l=Math.hypot(w[0],w[1],w[2])||1;
  return{p:[x*R,y*R,z*R],n:[x-sl*w[0]/l,y-sl*w[1]/l,z-sl*w[2]/l],mm,side:(x<0?1:0)^(y<0?1:0)^(z<0?1:0)};
 };
 if(near){
  for(const a of rows){const k=Math.max(1e-6,Math.cos(a)*r),L=steps(k);
   for(let j=0;j<ring;j++){const f=Math.floor(j/per)*Math.PI/2+L[j%per+Math.floor(j/per)*per],q=on(Math.cos(a)*Math.cos(f),Math.cos(a)*Math.sin(f),Math.sin(a));
    corner(M,q.p[0],q.p[1],q.p[2],q.n[0],q.n[1],q.n[2],mix(two[q.side],dark,q.mm<.4?.85:q.mm<1.2?.3:0),sm);}}
  for(let i=0;i+1<rows.length;i++)for(let j=0;j<ring;j++){const a=i*ring+j,b=i*ring+(j+1)%ring;four(M,a,b,b+ring,a+ring);}
 }else{
  /* far off: each small face in its own panel's colour */
  for(let i=0;i<2*m;i++)for(let j=0;j<4*m;j++){const c2=(a        ,f        )=>[Math.cos(a)*Math.cos(f),Math.cos(a)*Math.sin(f),Math.sin(a)],a0=-Math.PI/2+i*h,f0=j*h,mid=c2(a0+h/2,f0+h/2),col=two[on(mid[0],mid[1],mid[2]).side],k=M.n;
   for(const[p,q]of[[0,0],[0,1],[1,1],[1,0]]){const d=c2(a0+p*h,f0+q*h);corner(M,d[0]*r,d[1]*r,d[2]*r,d[0],d[1],d[2],col,sm);}four(M,k,k+1,k+2,k+3);}
 }
 if(sewn){
  const th=mix(c,0xffffffff,.45),N=Math.round(TAU*r/.0042);
  for(let k=0;k<3;k++)for(let i=0;i<N;i++){
   const b=M.n;
   for(const s of[-1,0,1])for(const w of[-1,1]){
    /* 3 mm of thread across the seam, a little aslant, 0.4 wide, lying on the hide each side and stretched over the seam between */
    const f=TAU*(i+.5)/N+(s*.0006+w*.0002)/r,o=s*.0015/r,d=[0,0,0];d[k]=Math.sin(o);d[(k+1)%3]=Math.cos(o)*Math.cos(f);d[(k+2)%3]=Math.cos(o)*Math.sin(f);
    const R=r+(s?.00005:-.0003);corner(M,d[0]*R,d[1]*R,d[2]*R,d[0],d[1],d[2],th,sm);
   }
   four(M,b,b+1,b+3,b+2);four(M,b+2,b+3,b+5,b+4);
  }
 }
 return seal(M);
}

/* GLASS. What comes to the eye from a wall of brown glass is the light behind it, less what the glass keeps, and the light it throws
   back. Of what is behind it a wall t thick lets
        T = exp(-K t / cos b)
   through, b the slant of the ray inside it: sin b = sin a / 1.52, so even a grazing look goes through only a third more glass than
   a square one. It throws back F = 0.05 + 0.95 (1 - cos a)^5 of what it mirrors (Schlick), which the mesh's own light adds (gl-core.ts,
   the gloss). So it hides
        1 - (1 - F) T
   of what is behind it. A wall that bends round has a dark edge besides: a look that strikes it at sin a > ri / ro never comes out inside
   the bottle, it is turned back within the glass (cos a under sqrt(2 t / r): 0.34 on its side, over half on its neck).
   Amber glass 1.8 mm thick passes about 0.65 of the red, 0.42 of the green and next to none of the blue (EST, from container glass's
   curves). The blend can hide what is behind but not colour it, and left at 0.42 the grey that came through made milk of it; so K is 700
   a metre, 0.28 a wall, and the brown is the wall's own. The far wall is laid first and the near one over it. */
const BROWN={lit:[92,38,8],deep:[23,9,3]},EYE=[0,0,0],KEPT=700;
let IDX=new Uint32Array(4096);
/* where the eye is, in the thing's own axes (over the map: far off along the way it looks) */
function eyeIn(t     ){
 const e=GL.api.eye,R=t.R;let x,y,z;
 if(e){x=e.x-t.px;y=e.y-t.py;z=e.z-t.pz;}else{const d=GL.api.eyeward(t.px,t.py,t.pz);x=d[0]*50;y=d[1]*50;z=d[2]*50;}
 EYE[0]=R[0]*x+R[3]*y+R[6]*z;EYE[1]=R[1]*x+R[4]*y+R[7]*z;EYE[2]=R[2]*x+R[5]*y+R[8]*z;
}
function layGlass(t     ,M     ){
 eyeIn(t);
 const v=M.v,X=M.x,nq=X.length/6,ex=EYE[0],ey=EYE[1],ez=EYE[2],up=ex>0;let k=0;
 if(IDX.length<X.length)IDX=new Uint32Array(X.length*2);
 /* its faces turned from the eye, then those toward it, and in each the end away from the eye first */
 for(let pass=0;pass<2;pass++)for(let a=0;a<nq;a++){
  const o=(up?a:nq-1-a)*6,p=X[o]*6,q=X[o+2]*6,nx=v[p+3]+v[q+3],ny=v[p+4]+v[q+4],nz=v[p+5]+v[q+5];
  if((nx*(2*ex-v[p]-v[q])+ny*(2*ey-v[p+1]-v[q+1])+nz*(2*ez-v[p+2]-v[q+2])>0)!==(pass===1))continue;
  for(let i=0;i<6;i++)IDX[k++]=X[o+i];
 }
 const S=GL.api.glassMesh(M.n,IDX,k),f=S.f,u=S.u,R=t.R,c0=t.col?cc(t.col):0,A=c0?[c0&255,(c0>>>8)&255,(c0>>>16)&255]:BROWN.lit,B=c0?A.map(x=>x*.26):BROWN.deep;
 for(let i=0,o=S.i*10,q=0;i<M.n;i++,o+=10,q+=6){
  const x=v[q],y=v[q+1],z=v[q+2],a=v[q+3],b=v[q+4],d=v[q+5];
  f[o]=t.px+R[0]*x+R[1]*y+R[2]*z;f[o+1]=t.py+R[3]*x+R[4]*y+R[5]*z;f[o+2]=t.pz+R[6]*x+R[7]*y+R[8]*z;
  f[o+3]=R[0]*a+R[1]*b+R[2]*d;f[o+4]=R[3]*a+R[4]*b+R[5]*d;f[o+5]=R[6]*a+R[7]*b+R[8]*d;f[o+6]=0;f[o+7]=0;u[o+9]=M.m[i];
  if(M.c[i]){u[o+8]=M.c[i];continue;}
  const vx=ex-x,vy=ey-y,vz=ez-z,co=Math.abs(a*vx+b*vy+d*vz)/(Math.sqrt(vx*vx+vy*vy+vz*vz)||1),g=1-co,g2=g*g,F=.05+.95*g2*g2*g;
  const e=M.e[i],T=Math.exp(-KEPT*M.k[i]/Math.sqrt(1-(1-co*co)/2.31))*(e?ramp((co/e-.8)/.45):1),w=Math.min(1,T/.28);
  u[o+8]=(((255*(1-(1-F)*T))|0)<<24|((B[2]+(A[2]-B[2])*w)|0)<<16|((B[1]+(A[1]-B[1])*w)|0)<<8|((B[0]+(A[0]-B[0])*w)|0))>>>0;
 }
}
/* what is printed on paper stuck to glass: seen from outside, its print; through the glass, the bare back of the paper. It is laid with the glass
   and before it, so that a look through both finds them in that order */
let PAPER     =null;
function layPaper(t     ,M     ){
 eyeIn(t);
 PAPER=[GL.api.paneAt,M.x.length];
 const S=GL.api.glassMesh(M.n,M.x,M.x.length),f=S.f,u=S.u,v=M.v,R=t.R,back=cc('#a8977a');
 for(let i=0,o=S.i*10,q=0;i<M.n;i++,o+=10,q+=6){
  const x=v[q],y=v[q+1],z=v[q+2],a=v[q+3],b=v[q+4],d=v[q+5];
  f[o]=t.px+R[0]*x+R[1]*y+R[2]*z;f[o+1]=t.py+R[3]*x+R[4]*y+R[5]*z;f[o+2]=t.pz+R[6]*x+R[7]*y+R[8]*z;
  f[o+3]=R[0]*a+R[1]*b+R[2]*d;f[o+4]=R[3]*a+R[4]*b+R[5]*d;f[o+5]=R[6]*a+R[7]*b+R[8]*d;f[o+6]=0;f[o+7]=0;
  u[o+8]=a*(EYE[0]-x)+b*(EYE[1]-y)+d*(EYE[2]-z)>0?M.c[i]:back;u[o+9]=M.m[i];
 }
}

/* THE BOTTLE's outline (hand-props.ts bottle.fine) as one smooth line: a cubic between each two of its points, its slope at each the
   two sides' own weighed so that it never runs past either (Fritsch and Butland), so no ring shows on it. -> [radius, slope] x from its foot */
let LINE     =null;
function outlineAt(x        ){
 if(!LINE){
  const F=PROPS().bottle.fine.map((p     )=>[p[0]/1000,p[1]/1000]),n=F.length,h          =[],s          =[],d          =[];
  for(let i=0;i+1<n;i++){h[i]=F[i+1][0]-F[i][0];s[i]=(F[i+1][1]-F[i][1])/h[i];}
  d[0]=s[0];d[n-1]=s[n-2];
  for(let i=1;i+1<n;i++){const a=2*h[i]+h[i-1],b=h[i]+2*h[i-1];d[i]=s[i-1]*s[i]<=0?0:(a+b)/(a/s[i-1]+b/s[i]);}
  LINE={F,h,d};
 }
 const{F,h,d}=LINE,n=F.length;let i=0;x=between(x,F[0][0],F[n-1][0]);while(i+2<n&&x>F[i+1][0])i++;
 const u=(x-F[i][0])/h[i],w=1-u,a=F[i][1],b=F[i+1][1],p=d[i]*h[i],q=d[i+1]*h[i];
 return[w*w*(1+2*u)*a+u*u*(3-2*u)*b+u*w*w*p-u*u*w*q,(6*u*w*(b-a)+w*(1-3*u)*p+u*(3*u-2)*q)/h[i]];
}
/* the rings it is drawn with: a stretch h long whose slope turns by s bows h s / 8 off its chord, so in n parts h s / 8 n^2; as many parts as
   keep that within e metres */
const ringsAt=(e        )=>{outlineAt(0);const{F,h,d}=LINE,L          =[];for(let i=0;i+1<F.length;i++){const k=between(Math.ceil(Math.sqrt(h[i]*Math.abs(d[i+1]-d[i])/(8*e))-.1),1,4);for(let j=0;j<k;j++)L.push(F[i][0]+h[i]*j/k);}L.push(F[F.length-1][0]);return L;};
/* its glass: the foot pushed up in its middle, its side, over the lip and down the bore */
function bottleGlass(n        ,e        ){
 const PM=PROPS(),mid=PM.glassBetween(0,1).c,M=mesh(),g=gloss(),L       =[];
 for(const[x,r]of[[.0036,.00001],[.0032,.009],[.0018,.0165],[.0003,.0222]])L.push([x-mid,r,r,0,g,.006]);
 for(const x of ringsAt(e)){const r=outlineAt(x)[0],k=x<.0045?.006:PM.glassAt(x).t;L.push([x-mid,r,r,0,g,k,Math.sqrt(Math.min(.5,2*k/r))]);}
 for(const[x,r]of[[.2291,.0098],[.2284,.0088],[.226,.0083],[.216,.0083],[.206,.0104],[.198,.0119]])L.push([x-mid,r,r,0,g,.0004]);
 turned(M,L,n);return seal(M);
}
/* Its paper. Every place on it is a turn a round the bottle (0 at the label's middle, its own +z; to the right as it is read, +y) and a
   height x from its foot, `off` above the glass. */
const LETTERS     =(()=>{
 const arc=(cx        ,cy        ,rx        ,ry        ,a        ,b        ,n        )=>{const L       =[];for(let i=0;i<=n;i++){const t=(a+(b-a)*i/n)*Math.PI/180;L.push([cx+rx*Math.cos(t),cy+ry*Math.sin(t)]);}return L;};
 return{A:[.66,[[0,0],[.32,1],[.64,0]],[[.13,.33],[.51,.33]]],B:[.6,[[.3,.53],[.06,.53],[.06,1],[.28,1],...arc(.28,.765,.22,.235,90,-90,6)],[[.06,.53],[.06,0],[.3,0],...arc(.3,.265,.25,.265,-90,90,6)]],
  C:[.62,arc(.34,.5,.3,.5,52,308,12)],D:[.62,[[.06,0],[.06,1],[.22,1],...arc(.22,.5,.35,.5,90,-90,9),[.06,0]]],E:[.54,[[.52,1],[.06,1],[.06,0],[.52,0]],[[.06,.52],[.44,.52]]],
  I:[.14,[[.07,0],[.07,1]]],L:[.5,[[.06,1],[.06,0],[.5,0]]],N:[.64,[[.06,0],[.06,1]],[[.09,.92],[.54,.08]],[[.57,0],[.57,1]]],O:[.72,arc(.36,.5,.32,.5,0,360,16)],
  R:[.6,[[.06,0],[.06,1],[.28,1],...arc(.28,.745,.25,.255,90,-90,7),[.06,.49]],[[.3,.49],[.56,0]]],W:[.88,[[0,1],[.21,0],[.43,.82],[.65,0],[.86,1]]],' ':[.34]};
})();
function labelMesh(fine         ,mid        ){
 const M=mesh(),pm=plain(),B=PROPS().bottle.label,r0=.0305,cream=cc('#e9dec5'),red=cc('#8e2419'),gold=cc('#c69a3c'),dark=cc('#3a1d10');
 const at=(a        ,x        ,off        ,c        )=>{const q=outlineAt(x),r=q[0]+off,s=Math.sin(a),k=Math.cos(a);return corner(M,x-mid,r*s,r*k,-q[1],s,k,c,pm);};
 /* a patch from a0 to a1 round it and from lo to hi up it (each a height, or a rule for it by the turn) */
 const patch=(a0        ,a1        ,lo     ,hi     ,off        ,c        ,up=1,w=.07)=>{
  const n=Math.max(1,Math.ceil((a1-a0)/(fine?w:.2)-1e-6)),b=M.n,h=(q     ,a        )=>typeof q==='function'?q(a):q;
  for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,l=h(lo,a),t=h(hi,a);for(let j=0;j<=up;j++)at(a,l+(t-l)*j/up,off,c);}
  for(let i=0;i<n;i++)for(let j=0;j<up;j++){const q=b+i*(up+1)+j;four(M,q,q+1,q+up+2,q+up+1);}
 };
 /* the paper, its corners rounded to 5 mm */
 const W=1.4,x0=B[0],x1=B[1],in5=(a        )=>{const s=Math.max(0,Math.abs(a)-W+.005/r0)*r0;return .005-Math.sqrt(Math.max(0,.000025-s*s));};
 patch(-W,W,(a        )=>x0+in5(a),(a        )=>x1-in5(a),.00012,cream);
 patch(-W+.09,W-.09,x0+.036,x0+.0555,.00018,red);
 /* and the band round its neck */
 patch(-1.25,1.25,.159,.176,.00012,red,4);
 if(fine){
  const e=.00018,i=.00024,b=.0022;
  for(const x of[x0+b,x1-b-.0008])patch(-W+.085,W-.085,x,x+.0008,e,red);
  for(const s of[-1,1])patch(s*(W-.07)-.013,s*(W-.07)+.013,x0+b,x1-b,e,red);
  for(const x of[x0+.0345,x0+.0562])patch(-W+.09,W-.09,x,x+.0008,e,gold);
  for(const x of[.1602,.1741])patch(-1.25,1.25,x,x+.0007,e,gold,1);
  /* a line of letters h high, its middle at x and its strokes w of h wide */
  const say=(words        ,x        ,h        ,w        ,gap        ,c        )=>{
   let wide=-gap;for(const q of words)wide+=LETTERS[q][0]+gap;
   let s=-wide*h/2;
   for(const q of words){const G=LETTERS[q];
    for(let l=1;l<G.length;l++){
     const P=G[l],n=P.length-1,U       =[],loop=Math.hypot(P[0][0]-P[n][0],P[0][1]-P[n][1])<1e-6;
     for(let k=0;k<n;k++){const dx=P[k+1][0]-P[k][0],dy=P[k+1][1]-P[k][1],L=Math.hypot(dx,dy)||1;U.push([dx/L,dy/L]);}
     /* the two sides of the stroke where it goes from the way a to the way b at a place: square across it at an end (and past it by
        half its width), along the bisector where it bends, or nothing where it doubles back */
     const side=(p     ,a     ,b     )=>{const e=!a?-1:!b?1:0,u=a||b,v=b||a,k=1+u[0]*v[0]+u[1]*v[1];if(k<.8)return null;
      const nx=-(u[1]+v[1])/k*w/2,ny=(u[0]+v[0])/k*w/2,ex=e*u[0]*w/2,ey=e*u[1]*w/2;return[[p[0]+ex-nx,p[1]+ey-ny],[p[0]+ex+nx,p[1]+ey+ny]];};
     for(let k=0;k<n;k++){
      const A=side(P[k],k?U[k-1]:loop?U[n-1]:null,U[k])||side(P[k],null,U[k]) ,B=side(P[k+1],U[k],k+1<n?U[k+1]:loop?U[0]:null)||side(P[k+1],U[k],null) ;
      const m=Math.max(1,Math.ceil(Math.abs(P[k+1][0]-P[k][0])*h/.002)),b2=M.n;
      for(let j=0;j<=m;j++)for(const y of[0,1])at((s+(A[y][0]+(B[y][0]-A[y][0])*j/m)*h)/r0,x+(A[y][1]+(B[y][1]-A[y][1])*j/m-.5)*h,i,c);
      for(let j=0;j<m;j++)four(M,b2+2*j,b2+2*j+1,b2+2*j+3,b2+2*j+2);
     }
    }
    s+=(G[0]+gap)*h;}
  };
  say('CINDER',x0+.0458,.0112,.19,.24,cream);say('BROWN ALE',x0+.0637,.0052,.15,.26,dark);
  /* the mark: a flame in a ring */
  const cx=x0+.0195,ring=(r        ,w        ,c        )=>{const b2=M.n;for(let j=0;j<=36;j++)for(const q of[r,r+w]){const f=TAU*j/36;at(q*Math.cos(f)/r0,cx+q*Math.sin(f),i,c);}for(let j=0;j<36;j++)four(M,b2+2*j,b2+2*j+1,b2+2*j+3,b2+2*j+2);};
  ring(.0118,.0011,gold);ring(.0106,.0005,red);
  const FL=[[0,-7],[4.2,-6],[6.4,-2.6],[6.1,1.6],[4.6,5],[2.9,3],[1.5,9],[-1.2,5],[-2.4,2.2],[-4.8,4.4],[-6.4,.2],[-6.2,-3.2],[-4.2,-6]],flame=(k        ,y        ,off        ,c        )=>{
   const b2=M.n;for(const q of[.02,.5,1])for(const p of FL)at(p[0]*q*k/1000/r0,cx+(y+((p[1]+2.5)*q-2.5)*k)/1000,off,c);
   for(let q=0;q<2;q++)for(let j=0;j<FL.length;j++){const a=b2+q*FL.length+j,b3=b2+q*FL.length+(j+1)%FL.length;four(M,a,b3,b3+FL.length,a+FL.length);}};
  flame(1,0,i,red);flame(.52,-2.2,i+.00006,gold);
  /* the small print */
  for(const[s,w,x]of[[-.024,.017,.0085],[-.024,.013,.0062],[.0065,.018,.0085],[.0105,.014,.0062]])patch(s/r0,(s+w)/r0,x0+x,x0+x+.0009,e,dark);
 }
 return seal(M);
}
/* far off: a brown bottle with a pale label, its glass no longer seen through */
function bottleFar(n        ,mid        ){
 const M=mesh(),g=gloss(),br=cc('#4a240d'),nk=cc('#5a2d12'),B=PROPS().bottle.label,cream=cc('#d9cdb2'),red=cc('#8e2419'),pm=plain(),L       =[[-mid,.00001,.00001,br,g]];
 for(const x of[0,.008,B[0],B[1],.118,.134,.15,.166,.2,.229]){const r=outlineAt(x)[0];L.push([x-mid,r,r,x>.13?nk:br,g]);}
 turned(M,L,n);
 const k=Math.max(4,n>>1);
 for(const[x0,x1,c]of[[B[0],B[0]+.036,cream],[B[0]+.036,B[0]+.056,red],[B[0]+.056,B[1],cream],[.159,.176,red]]         ){const b=M.n;
  for(let j=0;j<=k;j++){const a=-1.4+2.8*j/k,s=Math.sin(a),q=Math.cos(a);for(const x of[x0,x1]){const r=outlineAt(x)[0]/Math.cos(Math.PI/n)+.0006;corner(M,x-mid,r*s,r*q,0,s,q,c,pm);}}
  for(let j=0;j<k;j++)four(M,b+2*j,b+2*j+1,b+2*j+3,b+2*j+2);}
 return seal(M);
}
/* WHAT IS LEFT OF ONE (hand-props.ts shatter): a curved piece of its wall between the cracks, or its neck or its foot with a ragged edge;
   by the same cracks its body was made with. Its broken edge is the bright part of it. The label's paper stays on the glass it was stuck to,
   torn along the crack: whatever of it lies on this piece, in scraps 2.4 mm across. A bottle goes in the middle of a fight, so each crack
   is worked out once for each row and column and not at every corner. */
const SCRAPS       =[[0,1.4,[0,.003,.006,.009,.0125,.016,.0195,.023,.0265,.03,.0345,.036,.0395,.043,.0465,.05,.0555,.0562,.06,.0635,.067,.0705,.074]],[1,1.25,[0,.0012,.0048,.0084,.012,.0151,.017]]];
let FRESH=0;
function shardMesh(g     ,near         ){
 const PM=PROPS(),M=mesh(),S=mesh(),gl=gloss(),rim=(cc('#dba468')&0xffffff|0xe8000000)>>>0,B=PM.bottle.label,inn=(x        )=>{const r=outlineAt(x)[0];return r-Math.min(PM.glassAt(x).t,r*.8);};
 /* a place and a way of the bottle (x from its foot) in the piece's own axes */
 const m=g.mid,Q=g.kind==='round'?null:g.Q,go=(x        ,y        ,z        )=>Q?[Q[0][0]*x+Q[1][0]*y+Q[2][0]*z,Q[0][1]*x+Q[1][1]*y+Q[2][1]*z,Q[0][2]*x+Q[1][2]*y+Q[2][2]*z]:[x,y,z];
 const add=(K     ,x        ,r        ,h        ,a        ,b        ,c        ,col        ,mat        ,deep        )=>{const p=Q?go(x-m[0],r*Math.cos(h)-m[1],r*Math.sin(h)-m[2]):[x-m,r*Math.cos(h),r*Math.sin(h)],w=go(a,b,c);return corner(K,p[0],p[1],p[2],w[0],w[1],w[2],col,mat,deep);};
 let ring     ,sides     =null;
 if(!Q){
  const neck=g.name==='neck',n=near?32:12,end=neck?g.from:g.to,s=neck?-1:1,c          =[],b=M.n;
  for(let j=0;j<n;j++)c.push(end+PM.crackRound(g.seed,neck?1:0,TAU*j/n));
  const X       =ringsAt(near?.0002:.002).filter(x=>neck?x>end-.006:x<end+.006);
  const rows       =neck?[null,...X.map(x=>[x]),[.2291,.0098],[.2284,.0088],[.226,.0083],[.206,.0104]]:[[.0036,.00001],[.0032,.009],[.0018,.0165],[.0003,.0222],...X.map(x=>[x]),null];
  for(const q of rows)for(let j=0;j<n;j++){
   const h=TAU*j/n;
   if(q&&q.length>1){add(M,q[0],q[1],h,neck?(q[0]>.2285?1:0):-1,neck?-Math.cos(h):0,neck?-Math.sin(h):0,0,gl,neck?.0004:.006);continue;}
   const x=!q?c[j]:neck?Math.max(q[0],c[j]):Math.min(q[0],c[j]),o=outlineAt(x);add(M,x,o[0],h,-o[1],Math.cos(h),Math.sin(h),0,gl,x<.0045?.006:PM.glassAt(x).t);
  }
  for(let i=0;i+1<rows.length;i++)for(let j=0;j<n;j++){const a=b+i*n+j,d=b+i*n+(j+1)%n;four(M,a,d,d+n,a+n);}
  /* the edge itself, and a little of the inside of it */
  const k=M.n;
  for(let q=0;q<4;q++)for(let j=0;j<n;j++){const h=TAU*j/n,x=q<3?c[j]:c[j]-s*.008;add(M,x,q?inn(x):outlineAt(x)[0],h,q<2?s:0,q<2?.3*Math.cos(5*h):-Math.cos(h),q<2?.3*Math.sin(7*h):-Math.sin(h),q<2?rim:0,gl,.0004);}
  for(const q of[0,2])for(let j=0;j<n;j++){const a=k+q*n+j,d=k+q*n+(j+1)%n;four(M,a,d,d+n,a+n);}
  ring=(h        )=>{const e=end+PM.crackRound(g.seed,neck?1:0,h);return neck?[e,1]:[0,e];};
 }else{
  const nu=near?14:4,nw=near?Math.max(4,Math.ceil((g.a1-g.a0)/.16)):3,w=nw+1,P          =[],O       =[];
  sides=(x        )=>[g.a0+PM.crackAlong(g.seed,g.k,x),g.a1+PM.crackAlong(g.seed,g.k1,x)];ring=(h        )=>[g.from+PM.crackRound(g.seed,0,h),g.to+PM.crackRound(g.seed,1,h)];
  for(let i=0;i<=nu;i++){const e=sides(g.from+(g.to-g.from)*i/nu);for(let j=0;j<=nw;j++){const h=e[0]+(e[1]-e[0])*j/nw,r=ring(h),x=r[0]+(r[1]-r[0])*i/nu;P.push(x,h);O.push(outlineAt(x));}}
  /* its outside, which is given all its glass, and its inside, which only shines */
  for(let q=0;q<(near?2:1);q++){const b=M.n;
   for(let i=0;i<O.length;i++){const x=P[2*i],h=P[2*i+1],k=q?-1:1;add(M,x,q?inn(x):O[i][0],h,-k*O[i][1],k*Math.cos(h),k*Math.sin(h),0,gl,q?.0002:PM.glassAt(x).t);}
   for(let i=0;i<nu;i++)for(let j=0;j<nw;j++){const a=b+i*w+j;four(M,a,a+1,a+w+1,a+w);}}
  if(near){
   /* round its four broken edges */
   const E       =[[0,1,nw,-1,0],[nu*w,1,nw,1,0],[0,w,nu,0,-1],[nw,w,nu,0,1]];
   for(const[i0,st,n,ax,ar]of E){const b=M.n;for(let i=0;i<=n;i++){const q=i0+i*st,x=P[2*q],h=P[2*q+1];for(const r of[O[q][0],inn(x)])add(M,x,r,h,ax,-ar*Math.sin(h),ar*Math.cos(h),rim,gl,.0004);}for(let i=0;i<n;i++)four(M,b+2*i,b+2*i+1,b+2*i+3,b+2*i+2);}
  }
 }
 if(near){
  const pm=plain(),cream=cc('#e9dec5'),red=cc('#8e2419'),gold=cc('#c69a3c');
  for(const[band,W,rows]of SCRAPS){
   const x0=band?.159:B[0],n=Math.round(2*W/.08),R       =[];for(let j=0;j<n;j++)R.push(ring(Math.PI/2-W+2*W*(j+.5)/n));
   for(let i=0;i+1<rows.length;i++){
    const xa=x0+rows[i],xb=x0+rows[i+1],xm=(xa+xb)/2,e=sides&&sides(xm),h0=rows[i],col=band?(i===0||i===rows.length-2?gold:red):h0>=.036&&h0<.0555?red:h0===.0345||h0===.0555?gold:cream,oa=outlineAt(xa),ob=outlineAt(xb);
    for(let j=0;j<n;j++){
     if(!(xm>R[j][0]&&xm<R[j][1]))continue;
     const a0=Math.PI/2-W+2*W*j/n,a1=a0+2*W/n;
     if(e){const t=(a0+a1)/2-e[0];if(!(t-Math.floor(t/TAU)*TAU<e[1]-e[0]))continue;}
     const k=S.n;for(const[x,h,o]of[[xa,a0,oa],[xb,a0,ob],[xb,a1,ob],[xa,a1,oa]]         )add(S,x,o[0]+.00012,h,-o[1],Math.cos(h),Math.sin(h),col,pm,0);
     four(S,k,k+1,k+2,k+3);
    }
   }
  }
 }
 return{glass:seal(M),paper:S.n?seal(S):null};
}

/* THE KNIFE, by the melee's own record of it (melee-arms.ts) and the outline its body has (hand-props.ts): a blade 32 mm deep, black-coated,
   its lower half ground to an edge that is ground bright again at the edge's own angle (the first half centimetre by the guard left as thick
   as it was forged), a fuller along it under its back, the back of the clip ground thin toward the point; a double guard; a grip of leather washers, five grooves cut round it; a steel cap. */
function knifeMesh(g     ,fine         ){
 const S=(window       ).CinderSim.Simulation,N=S.propsModel.knife,ph=S.meleeObjects[N.key].phys,O=S.propsModel.outline(ph),M=mesh(),x0=N.root,bl=O.bl,ni=fine?34:9;
 const blade=coat(),bright=bare(60),edge=cc('#dde1e4'),dark=cc('#2b2e31'),deep=cc('#1f2224'),F=ph.shape.fuller||[0,0],tanB=Math.tan(ph.edge.angle*Math.PI/360);
 /* one side of its section x from the guard, the edge first: how far across it and how far out of its middle each corner is */
 const cut=(x        )=>{
  const ye=O.edge(x),yb=O.back(x),W=Math.max(yb-ye,1e-6),h=O.th(x)/2*Math.min(1,W/(.62*O.w1)),left=1-ramp((x-.005)/.007),bv=Math.min(.0027*(1-left)+.0004*left,.3*W),tb=Math.min(.0001+bv*tanB,.8*h)*(1-left)+(h-.0004)*left,yg=between(O.grind(x),ye+bv,yb-.1*W);
  const c=ramp((x-O.xc)/.014),sw=Math.min(.0005+.0052*c,.4*W),f0=F[0]*bl,f1=F[1]*bl,run=x<=f0||x>=f1?0:Math.min(1,(x-f0)/.016,(f1-x)/.022),yf=yb-.3*W,fw=.12*W;
  return[[ye,0],[ye+bv,tb],[yg,h],[Math.max(yg,yf-fw),h],[Math.max(yg,yf+fw),h],[Math.max(yg,yb-sw),h],[yb,h*(1-.84*c)-(1-c)*.0004],.56*h*Math.sin(Math.PI/2*run)];
 };
 /* the places along it, the same for every face, or slits show between them: two as far as the grind's beginning, then closer and closer
    toward the point */
 const NI=ni+2,k0=2/NI,from=1-Math.pow(1-.0085/bl,1/1.55),X=(u        )=>bl*(1-Math.pow(1-(u<k0?u/k0*from:from+(1-from)*(u-k0)/(1-k0)),1.55));
 for(const s of[1,-1]){
  const on=(a        ,b        ,u        ,v        )=>{const x=X(u),q     =cut(x);return[x0+x,q[a][0]+(q[b][0]-q[a][0])*v,s*(q[a][1]+(q[b][1]-q[a][1])*v)];};
  const face=(a        ,b        ,c        ,m        )=>sheet(M,NI,1,(u        ,v        )=>on(a,b,u,v),s,c,m);
  /* its edge, bright from where the grind begins */
  sheet(M,2,1,(u        ,v        )=>on(0,1,u*k0,v),s,dark,blade);sheet(M,ni,1,(u        ,v        )=>on(0,1,k0+(1-k0)*u,v),s,edge,bright);
  face(1,2,dark,blade);face(2,3,dark,blade);
  sheet(M,NI,fine?6:2,(u        ,v        )=>{const x=X(u),q     =cut(x);return[x0+x,q[3][0]+(q[4][0]-q[3][0])*v,s*(q[3][1]-q[7]*Math.sin(Math.PI*v))];},s,deep,blade);
  face(4,5,dark,blade);face(5,6,dark,blade);
 }
 sheet(M,NI,1,(u        ,v        )=>{const x=X(u),q     =cut(x);return[x0+x,q[6][0],q[6][1]*(1-2*v)];},1,dark,blade);
 /* the guard: a bar with round ends, its corners eased */
 const G=N.guard,gx=N.handle+.0005,k=fine?10:4,hy=G[1]/2-G[2]/2,hz=G[2]/2,steel=cc('#8d9499'),sat=bare(15),R       =[];
 for(const e of[1,-1])for(let i=0;i<=k;i++){const a=-Math.PI/2+Math.PI*i/k;R.push([e*Math.cos(a),e*Math.sin(a),e*hy]);}
 const L       =[[gx,.0011,-1],[gx+.0008,0,-.35],[gx+G[0]-.0008,0,.35],[gx+G[0],.0011,1]],b=M.n;
 for(const[x,e,w]of L)for(const p of R)corner(M,x,p[2]+(hz-e)*p[0],(hz-e)*p[1],w,p[0],p[1],steel,sat);
 for(let i=0;i<3;i++)for(let j=0;j<R.length;j++){const a=b+i*R.length+j,c=b+i*R.length+(j+1)%R.length;four(M,a,c,c+R.length,a+R.length);}
 for(const[i,w]of[[0,-1],[3,1]]){const o=corner(M,L[i][0],0,0,w,0,0,steel,sat),f=M.n;for(const p of R)corner(M,L[i][0],p[2]+(hz-.0011)*p[0],(hz-.0011)*p[1],w,0,0,steel,sat);for(let j=0;j<R.length;j++)M.x.push(o,f+j,f+(j+1)%R.length);}
 grip(M,N,N.cap,N.handle,fine?24:8,fine?5:0,['#4a3020','#543824','#432a1b'],steel);
 return offBoard(M,g);
}
/* a grip of leather washers on an oval handle, `cuts` grooves round it, and the steel at its butt */
function grip(M     ,N     ,xa        ,xb        ,n        ,cuts        ,hide          ,steel        ){
 const w=N.swell,mid=xb/2,at=(x        )=>x<mid?w[0]+(w[1]-w[0])*x/mid:w[1]+(w[2]-w[1])*(x-mid)/mid,A=N.oval[0],B=N.oval[1],L       =[],le=soft(),dk=cc('#24160e'),sat=bare(15),step=(xb-xa)/(cuts+1);
 const ring=(x        ,d        ,c        ,m        )=>L.push([x,(A-d)*at(x),(B-d)*at(x),c,m]);
 for(let i=0;i<=cuts;i++){
  const a=xa+i*step,b=a+step,e=.0011;
  if(i)ring(a,.0011,dk,le);else ring(a,.0004,dk,le);
  ring(a+e*.6,.0003,cc(hide[2]),le);ring(a+e,0,cc(hide[0]),le);
  const k=cuts?5:2;for(let j=1;j<k;j++)ring(a+e+(step-2*e)*j/k,0,cc(hide[(i+j)%hide.length]),le);
  ring(b-e,0,cc(hide[0]),le);ring(b-e*.6,.0003,cc(hide[2]),le);
 }
 ring(xb,.0006,dk,le);
 turned(M,L,n);
 /* the butt's steel, its rim eased, and the end of the tang through it */
 const C       =[[0,.00001,.00001,steel,sat],[0,A*at(0)*.8,B*at(0)*.8,steel,sat],[.0005,A*at(0)*.92,B*at(0)*.92,steel,sat],[.0018,A*at(.002),B*at(.002),steel,sat],[xa-.0006,A*at(xa),B*at(xa),steel,sat],[xa,(A-.0006)*at(xa),(B-.0006)*at(xa),steel,sat]];
 if(xa>.001)turned(M,C,n);
 const t=cc('#b9c0c6');if(cuts&&xa>.001)turned(M,[[-.0004,.00001,.00001,t,sat],[-.0004,.0026,.0021,t,sat],[.0001,.0032,.0026,t,sat]],12);
}
/* THE HATCHET, one forging: a flat poll to hammer with, cheeks drawn in and out again to a bowed bit 83 mm long, ground bright; the steel of
   its haft bare as far as the leather */
function hatchetMesh(g     ,fine         ){
 const S=(window       ).CinderSim.Simulation,N=S.propsModel.hatchet,ph=S.meleeObjects[N.key].phys,M=mesh(),steel=cc('#a4abb0'),edge=cc('#dde1e4'),sat=bare(20),bright=bare(75),hx=N.headAt,hl=N.headL/2,ht=N.headT/2,el=ph.edge.len/2,bow=ph.edge.curve,out=.088,n=fine?16:4,s2=N.swell;
 /* a place on a cheek: v from the poll (0) to the edge (1), q across it (-1 to 1) */
 const half=(y        )=>{const v=(N.poll-y)/(N.poll+out),k=ramp((v-.24)/.76);return hl*(1-.06*Math.sin(Math.PI*between(v/.5,0,1)))+(el-hl)*k*k;},mid=(y        )=>hx-.004*ramp((N.poll-y)/(N.poll+out));
 const thick=(y        )=>{const d=(y+out)/out;return y>0?ht*(.9+.1*(1-y/N.poll)):.0002+(ht-.0002)*(.86*d+.14*d*d*d);};
 const place=(v        ,q        ,s        )=>{const y0=N.poll+(-out-N.poll)*v,y=y0+bow*q*q*ramp((v-.35)/.65),e=Math.max(0,Math.abs(q)-.93)/.07;return[mid(y0)+q*half(y0),y,s*thick(y0)*(1-.12*e*e)];},gr=.9;
 for(const s of[1,-1]){
  sheet(M,n,fine?14:4,(u        ,v        )=>place(.02+(gr-.02)*u,2*v-1,s),s,steel,sat);
  sheet(M,2,fine?14:4,(u        ,v        )=>place(gr+(1-gr)*u,2*v-1,s),s,edge,bright);
  /* its top and its foot */
  sheet(M,n,2,(u        ,v        )=>{const p=place(.02+.98*u,s,1);return[p[0],p[1],p[2]*(1-2*v)];},-1*s,steel,sat);
 }
 /* the poll, and the strip round it */
 sheet(M,2,2,(u        ,v        )=>[hx+(hl-.0012)*(2*u-1),N.poll,(ht*.9-.0012)*(2*v-1)],-1,edge,bare(30));
 {const P=[[-1,-1],[1,-1],[1,1],[-1,1]],b=M.n;for(const[d,y,w]of[[.0012,N.poll,1],[0,N.poll-.0024,0]])for(const p of P)corner(M,hx+p[0]*(hl-d),y,p[1]*(ht*(w?.9:.908)-d),p[0]*.6,w?1:.2,p[1]*.6,steel,sat);for(let j=0;j<4;j++)four(M,b+j,b+(j+1)%4,b+4+(j+1)%4,b+4+j);}
 /* its haft: the bare steel up into the head, then the leather, a groove at each end of it, and the steel at its butt */
 const O=N.oval,at=(x        )=>s2[1]+(s2[2]-s2[1])*between((x-.14)/.17,0,1),L       =[];
 for(const x of[.128,.15,.2,.26,.3,hx+hl-.002])L.push([x,O[0]*at(x)*.94,O[1]*at(x)*.94,steel,sat]);
 turned(M,L,fine?20:8);
 const m={oval:O,swell:[s2[0],(s2[0]+s2[1])/2,s2[1]]};
 grip(M,m,.006,.132,fine?24:8,fine?3:0,['#5a3a22','#64432a','#50321d'],steel);
 return offBoard(M,g);
}
Object.assign(LOOK,{
 ball(t     ,near     ,c0     ,px        ){const r=t.ball||t.l/2,n=sidesOf(r*px),c=c0||cc(t.col||'#2f8f45'),sewn=r*px>30;lay(t,made('ball|'+r+'|'+c+'|'+n+sewn,()=>ballMesh(r,n,c,sewn)));},
 bottle(t     ,near     ,c0     ,px        ){
  if(!t.geo||!PROPS())return;
  const mid=t.geo.mid,n=sidesOf(.0305*px);
  if(px<170||c0){lay(t,made('far|'+Math.min(n,12),()=>bottleFar(Math.min(n,12),mid)),c0);return;}
  /* within a quarter of a pixel, as its sides are */
  const fine=px>=450,e=px>=1400?.0001:px>=700?.0002:px>=350?.0004:.0008;
  layPaper(t,made('label|'+fine,()=>labelMesh(fine,mid)));layGlass(t,made('glass|'+n+'|'+e,()=>bottleGlass(n,e)));
 },
 shard(t     ,near     ,c0     ,px        ){
  const g=t.geo;if(!g||g.seed==null||!PROPS())return;
  let M=OWN.get(g);if(!M)OWN.set(g,M=[null,null]);
  /* no more than two of them made fine in one frame: a bottle's seven would be five milliseconds, just as it goes */
  let k=px>=250?1:0;if(k&&!M[1]&&FRESH++>=2)k=0;
  const Q=M[k]||(M[k]=shardMesh(g,!!k));
  if(Q.paper)layPaper(t,Q.paper);layGlass(t,Q.glass);
 },
 knife(t     ,near     ,c0     ,px        ){if(t.geo&&t.geo.Q&&PROPS()){const f=px>=250;lay(t,made('knife|'+f,()=>knifeMesh(t.geo,f)),c0);}},
 hatchet(t     ,near     ,c0     ,px        ){if(t.geo&&t.geo.Q&&PROPS()){const f=px>=200;lay(t,made('hatchet|'+f,()=>hatchetMesh(t.geo,f)),c0);}},
});
let N=0,MS=0;
/* (The throw 7.205) A thing moving is drawn where it is at the moment drawn, between its pose at the step's start (t.dp)
   and at its end, as a man is (draw-tween.js): drawn at the step's end, a thing in a thrower's hand ran up to 0.6 m ahead
   of the hand drawn between the steps, and a thing in flight went in jumps. Its pose is put back after it is drawn. */
const TWN=(window       ).CinderTween||null,KEEP=new Float64Array(16);
function tweenIn(t     ){
 const a=TWN&&TWN.valid?TWN.alpha:1,d=t.dp;
 if(t.asleep||!d||!(a<1))return false;
 KEEP[0]=t.px;KEEP[1]=t.py;KEEP[2]=t.pz;KEEP[3]=t.qw;KEEP[4]=t.qx;KEEP[5]=t.qy;KEEP[6]=t.qz;for(let i=0;i<9;i++)KEEP[7+i]=t.R[i];
 t.px=d[0]+(t.px-d[0])*a;t.py=d[1]+(t.py-d[1])*a;t.pz=d[2]+(t.pz-d[2])*a;
 let bw=t.qw,bx=t.qx,by=t.qy,bz=t.qz;
 if(d[3]*bw+d[4]*bx+d[5]*by+d[6]*bz<0){bw=-bw;bx=-bx;by=-by;bz=-bz;}
 let w=d[3]+(bw-d[3])*a,x=d[4]+(bx-d[4])*a,y=d[5]+(by-d[5])*a,z=d[6]+(bz-d[6])*a;
 const l=Math.hypot(w,x,y,z)||1;w/=l;x/=l;y/=l;z/=l;
 t.qw=w;t.qx=x;t.qy=y;t.qz=z;
 const R=t.R;
 R[0]=1-2*(y*y+z*z);R[1]=2*(x*y-w*z);R[2]=2*(x*z+w*y);R[3]=2*(x*y+w*z);R[4]=1-2*(x*x+z*z);R[5]=2*(y*z-w*x);R[6]=2*(x*z-w*y);R[7]=2*(y*z+w*x);R[8]=1-2*(x*x+y*y);
 return true;
}
function tweenOut(t     ){t.px=KEEP[0];t.py=KEEP[1];t.pz=KEEP[2];t.qw=KEEP[3];t.qx=KEEP[4];t.qy=KEEP[5];t.qz=KEEP[6];for(let i=0;i<9;i++)t.R[i]=KEEP[7+i];}
/* (Small things in the hand) The frame's glass, the farthest first, laid when the other things have been and drawn after everything solid
   (gl-world.ts PANE). GL.glassAt: where in it each thing's lies, [the first index, how many], and its paper's own: a player's hands are drawn
   after the world, and what glass is before them goes over them once more (hand-mesh.ts) */
const GLASS       =[];
GL.glassAt=new Map();
function glassLook(){
 for(const[px,t,f]of GLASS.sort((a     ,b     )=>a[0]-b[0])){
  const tw=tweenIn(t),at=GL.api.paneAt;PAPER=null;
  try{f(t,px>=18,null,px);}finally{if(tw)tweenOut(t);}
  const n=GL.api.paneAt-at;if(n)GL.glassAt.set(t,{all:[at,n],paper:PAPER});N++;
 }
 GLASS.length=0;
}
GL.thingsLook=function(sim     ){
 const L=sim.things;if(!L||!L.length)return 0;
 const t0=performance.now();N=0;FRESH=0;GLASS.length=0;GL.glassAt.clear();
 for(const t of L){
  /* a ground item's own drawing has it (kit-draw.js), at the body's pose */
  if(t.item)continue;
  if(K.inView&&!K.inView(t.px,t.py))continue;
  const px=K.kitPx(t.px,t.py,t.pz);
  if(px*Math.max(t.l,t.w,t.h)<2)continue;
  const f=LOOK[t.kind];if(!f)continue;
  /* (Small things in the hand) glass is seen through: after everything else */
  if(t.mat==='glass'&&t.geo){GLASS.push([px,t,f]);continue;}
  const tw=tweenIn(t);
  try{f(t,px>=18,t.broken?cc(PAL.broken):null,px);}finally{if(tw)tweenOut(t);}
  N++;
 }
 if(GLASS.length)glassLook();
 MS+=performance.now()-t0;
 return N;
};
GL.thingsTime=()=>({n:N,ms:MS});
})();
