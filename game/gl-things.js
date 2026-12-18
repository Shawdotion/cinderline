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
const LQ=[0,0,0,1];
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
 table(t     ,near     ,c0     ){
  const l=t.l,w=t.w,h=t.h,cz=t.cz,c=c0||cc(PAL.table),d=cc(PAL.tableDark);
  part(t,0,0,h-.02-cz,l,w,.04,c);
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
  const base=c0||(t.mat==='steel'||t.mat==='stone'?cc(STUFF[t.mat]):cc(set&&set.col||STUFF.wood));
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
GL.thingsLook=function(sim     ){
 const L=sim.things;if(!L||!L.length)return 0;
 const t0=performance.now();N=0;
 for(const t of L){
  /* a ground item's own drawing has it (kit-draw.js), at the body's pose */
  if(t.item)continue;
  if(K.inView&&!K.inView(t.px,t.py))continue;
  const px=K.kitPx(t.px,t.py,t.pz);
  if(px*Math.max(t.l,t.w,t.h)<2)continue;
  const f=LOOK[t.kind];if(!f)continue;
  const tw=tweenIn(t);
  try{f(t,px>=18,t.broken?cc(PAL.broken):null);}finally{if(tw)tweenOut(t);}
  N++;
 }
 MS+=performance.now()-t0;
 return N;
};
GL.thingsTime=()=>({n:N,ms:MS});
})();
