/* GENERATED from src/rig-core.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The rig 7.349 — the skeleton's twin: the definition, in JavaScript. rust/rig/src/phases.rs is its translation,
   expression for expression, and the two give the same bits in every column (the kernel fuzz, S.cores.fuzz).

   WHAT IT DOES. A man's pose is 17 points. For a skin, each bone needs a FRAME: three unit vectors square to each
   other (its front X, its side Y, its own line Z) and where it starts. With every bone's frame in the pose the skin
   was modelled in (the rest pose) and in the pose he is in now, a vertex that belongs to a bone is carried by

       posed = F_now * S * inverse(F_rest) * rest          (S: his length along the bone and his widths across it)

   and the phase writes that as 12 numbers a bone, which is all the graphics card needs.

   WHY NO ANGLES. Every frame here is made with + - * / and square root alone: differences of points, dot and cross
   products, lengths. IEEE 754 fixes those five to the last bit, so this file and the Rust give the same answer on any
   machine, and no sine or arctangent has to be made to agree. An angle would also have to be undone again to turn a
   vertex; a frame is already the thing that turns it.

   THE THREE RULES A FRAME COMES FROM
   - Two points give a line (Z, along the bone), and a line alone does not say how the bone is rolled about itself.
   - THE BEND says it, when there is one: thigh and shin lie in a plane, and the knee's hinge is square to that plane
     (their cross product). So the hinge is Y, and the front is X = Y x Z.
   - A STRAIGHT limb has no plane. Then the roll is the one its parent gives it by the least turn: take the limb's rest
     frame as the trunk carries it, and turn it by the smallest rotation that lays its line on his limb's line (the
     SWING; no twist is added). Between 6 and 23 degrees of bend the two answers are blended, so a leg passing through
     straight does not flick.
   The swing alone is also what the TOP bone of each limb takes at all times, so the skin at a shoulder or hip follows
   the limb's direction and leaves its twist to be spread down the limb.

   THE WORLD'S HAND. The ground is x east, y south, z up. A man's frame here is front, right, up (ragdoll.ts: "his front
   is his right turned up"), which in the world's numbers is an ordinary right-handed frame: X x Y = Z for every bone.
   So a skin modelled facing +x with its right at +y comes out the right way round, never as its own mirror image.

   twin(views, L) -> {pose()}; fuzz(seed) -> {caps, steps, init(views, L)}; spec: what S.cores.register('rig', spec)
   takes. */
(function(root){
'use strict';
const Z=typeof CinderRigSchema!=='undefined'?CinderRigSchema:require('./rig-schema.js');
const D=typeof CinderDMath!=='undefined'?CinderDMath:require('./dmath.js');
const {NB,ci,bi,LIMBS,BEND0,BEND1}=Z;
const T_REST=ci.rest,T_OX=ci.ox,T_OY=ci.oy,T_OZ=ci.oz,T_N=ci.n;
const PELVIS=bi.pelvis,CHEST=bi.chest,NECK=bi.neck;
/* A length under a nanometre is no direction (its square). */
const EPS2=1e-18;
/* The least turn is not defined for a line turned right round on itself; this close to it (1 + cos under 1e-6, the last
   0.08 of a degree) the frame is turned over instead. */
const FLIP=1e-6;
const countOf=(x     )=>x>0?Math.floor(x):0;

function twin(z     ,L     ){
 /* The frames of the man in hand (12 numbers a bone: X, Y, Z, origin) and each bone's length as he has it. */
 const F=new Float64Array(NB*12),LN=new Float64Array(NB);
 /* What the helpers below make: a vector. */
 let vx=0,vy=0,vz=0;
 /* (ax, ay, az) made a unit vector, or (fx, fy, fz) when it has no length; its length. */
 function unit(ax     ,ay     ,az     ,fx     ,fy     ,fz     ){
  const l2=ax*ax+ay*ay+az*az;
  if(l2>EPS2){const l=Math.sqrt(l2);vx=ax/l;vy=ay/l;vz=az/l;return l;}
  vx=fx;vy=fy;vz=fz;return 0;
 }
 /* Some unit vector square to the unit vector u: the world's x made square to it, or its y where u lies near x. */
 function perp(ux     ,uy     ,uz     ){
  if(ux*ux<0.5)unit(1-ux*ux,-ux*uy,-ux*uz,0,0,1);
  else unit(-uy*ux,1-uy*uy,-uy*uz,0,0,1);
 }
 /* (ax, ay, az) made square to the unit vector u, and a unit: what is left of a when its part along u is taken away. */
 function square(ax     ,ay     ,az     ,ux     ,uy     ,uz     ){
  const d=ax*ux+ay*uy+az*uz;
  const bx=ax-d*ux,by=ay-d*uy,bz=az-d*uz;
  const l2=bx*bx+by*by+bz*bz;
  if(l2>EPS2){const l=Math.sqrt(l2);vx=bx/l;vy=by/l;vz=bz/l;return;}
  perp(ux,uy,uz);
 }
 /* A bone's frame from its side Y, its line Z and its origin: the front is X = Y x Z. */
 function put(b     ,Yx     ,Yy     ,Yz     ,Zx     ,Zy     ,Zz     ,ox     ,oy     ,oz     ){
  const o=b*12;
  F[o]=Yy*Zz-Yz*Zy;F[o+1]=Yz*Zx-Yx*Zz;F[o+2]=Yx*Zy-Yy*Zx;
  F[o+3]=Yx;F[o+4]=Yy;F[o+5]=Yz;
  F[o+6]=Zx;F[o+7]=Zy;F[o+8]=Zz;
  F[o+9]=ox;F[o+10]=oy;F[o+11]=oz;
 }
 /* THE TRUNK, from the joints j at o: the pelvis, the chest and the neck. One line (pelvis to chest) is the line of
    both; the pelvis's side is the line of his hips made square to it, the chest's the line of his shoulders, so a
    turn of his shoulders against his hips is two frames a skin blends between, down his waist. */
 function trunk(j     ,o     ){
  const px=j[o],py=j[o+1],pz=j[o+2],cx=j[o+3],cy=j[o+4],cz=j[o+5];
  const lt=unit(cx-px,cy-py,cz-pz,0,0,1);
  const Ux=vx,Uy=vy,Uz=vz;
  square(j[o+36]-j[o+27],j[o+37]-j[o+28],j[o+38]-j[o+29],Ux,Uy,Uz);   // left hip to right hip
  put(PELVIS,vx,vy,vz,Ux,Uy,Uz,px,py,pz);LN[PELVIS]=lt;
  square(j[o+18]-j[o+9],j[o+19]-j[o+10],j[o+20]-j[o+11],Ux,Uy,Uz);    // left shoulder to right shoulder
  const Sx=vx,Sy=vy,Sz=vz;
  put(CHEST,Sx,Sy,Sz,Ux,Uy,Uz,cx,cy,cz);LN[CHEST]=lt;
  const ln=unit(j[o+6]-cx,j[o+7]-cy,j[o+8]-cz,Ux,Uy,Uz);              // chest to head
  const Nx=vx,Ny=vy,Nz=vz;
  square(Sx,Sy,Sz,Nx,Ny,Nz);
  put(NECK,vx,vy,vz,Nx,Ny,Nz,cx,cy,cz);LN[NECK]=ln;
 }
 /* A LIMB, q of the four (LIMBS): its top, upper and lower bones and its hand or boot, from its three joints and its
    parent's frame (made already). ft at fo: his boot (a leg only). */
 function limb(q     ,j     ,o     ,ft     ,fo     ){
  const m=LIMBS[q],top=m.top,P=m.parent*12,R=q*9,fold=m.fold;
  const a=o+m.a*3,b=o+m.b*3,c=o+m.c*3;
  const ax=j[a],ay=j[a+1],az=j[a+2],bx=j[b],by=j[b+1],bz=j[b+2],cx=j[c],cy=j[c+1],cz=j[c+2];
  /* the limb's rest side and line as its parent carries them now (rel: the rest frame as the parent saw it) */
  const r=z.rel;
  const Ypx=F[P]*r[R+3]+F[P+3]*r[R+4]+F[P+6]*r[R+5],Ypy=F[P+1]*r[R+3]+F[P+4]*r[R+4]+F[P+7]*r[R+5],Ypz=F[P+2]*r[R+3]+F[P+5]*r[R+4]+F[P+8]*r[R+5];
  const Zpx=F[P]*r[R+6]+F[P+3]*r[R+7]+F[P+6]*r[R+8],Zpy=F[P+1]*r[R+6]+F[P+4]*r[R+7]+F[P+7]*r[R+8],Zpz=F[P+2]*r[R+6]+F[P+5]*r[R+7]+F[P+8]*r[R+8];
  /* his upper bone's line, and his lower's */
  const l1=unit(bx-ax,by-ay,bz-az,Zpx,Zpy,Zpz);
  const Zx=vx,Zy=vy,Zz=vz;
  const l2=unit(cx-bx,cy-by,cz-bz,Zx,Zy,Zz);
  const Wx=vx,Wy=vy,Wz=vz;
  /* THE SWING: the least turn that lays the carried line Z' on his line Z, applied to the carried side Y'.
     With v = Z' x Z and c = Z' . Z, a vector u is turned to  u + v x u + v x (v x u) / (1 + c). */
  const c1=1+(Zpx*Zx+Zpy*Zy+Zpz*Zz);
  let Tx=-Ypx,Ty=-Ypy,Tz=-Ypz;
  if(c1>FLIP){
   const qx=Zpy*Zz-Zpz*Zy,qy=Zpz*Zx-Zpx*Zz,qz=Zpx*Zy-Zpy*Zx;
   const sx=qy*Ypz-qz*Ypy,sy=qz*Ypx-qx*Ypz,sz=qx*Ypy-qy*Ypx;
   const tx=qy*sz-qz*sy,ty=qz*sx-qx*sz,tz=qx*sy-qy*sx;
   Tx=Ypx+sx+tx/c1;Ty=Ypy+sy+ty/c1;Tz=Ypz+sz+tz/c1;
  }
  square(Tx,Ty,Tz,Zx,Zy,Zz);
  const Sx=vx,Sy=vy,Sz=vz;
  put(top,Sx,Sy,Sz,Zx,Zy,Zz,ax,ay,az);LN[top]=l1;
  /* THE BEND: the hinge is square to both bones (their cross product, turned over for a knee, which folds back), and
     it counts by how bent the limb is: nothing under 6 degrees, all of it from 23, eased between. */
  let w=(1-(Zx*Wx+Zy*Wy+Zz*Wz)-BEND0)/(BEND1-BEND0);
  if(!(w>0))w=0;
  if(w>1)w=1;
  w=w*w*(3-2*w);
  const nx=(Zy*Wz-Zz*Wy)*fold,ny=(Zz*Wx-Zx*Wz)*fold,nz=(Zx*Wy-Zy*Wx)*fold;
  const n2=nx*nx+ny*ny+nz*nz;
  let Yx=Sx,Yy=Sy,Yz=Sz;
  if(w>0&&n2>EPS2){
   const nl=Math.sqrt(n2),u=1-w;
   unit(u*Sx+w*(nx/nl),u*Sy+w*(ny/nl),u*Sz+w*(nz/nl),Sx,Sy,Sz);
   square(vx,vy,vz,Zx,Zy,Zz);
   Yx=vx;Yy=vy;Yz=vz;
  }
  put(top+1,Yx,Yy,Yz,Zx,Zy,Zz,ax,ay,az);LN[top+1]=l1;
  /* the lower bone: the same hinge, made square to its own line */
  square(Yx,Yy,Yz,Wx,Wy,Wz);
  const Vx=vx,Vy=vy,Vz=vz;
  put(top+2,Vx,Vy,Vz,Wx,Wy,Wz,bx,by,bz);LN[top+2]=l2;
  if(!m.boot){
   /* his hand goes with his forearm */
   put(top+3,Vx,Vy,Vz,Wx,Wy,Wz,cx,cy,cz);LN[top+3]=0;
   return;
  }
  /* HIS BOOT lies the way it points (its pitch in that): its front is that way, its up the way its top is said to
     face (the world's up for a boot flat on the ground) made square to it, its side Y = Z x X. Unlike the others it is
     given its front and not its line. */
  const k=(top+2)*12;
  unit(ft[fo],ft[fo+1],ft[fo+2],F[k],F[k+1],F[k+2]);
  const Bx=vx,By=vy,Bz=vz;
  square(ft[fo+4],ft[fo+5],ft[fo+6],Bx,By,Bz);
  const Ux=vx,Uy=vy,Uz=vz;
  put(top+3,Uy*Bz-Uz*By,Uz*Bx-Ux*Bz,Ux*By-Uy*Bx,Ux,Uy,Uz,cx,cy,cz+ft[fo+3]);LN[top+3]=0;
 }
 /* THE REST TABLES, from the rest pose (rj, rf): what "no twist" is for each limb, then every bone's rest frame and
    length, made by the same functions that make a man's, so that the rest pose itself comes out as no change at all. */
 function restTables(){
  const j=z.rj;
  trunk(j,0);
  for(let q=0;q<4;q++){
   const m=LIMBS[q],P=m.parent*12,R=q*9,a=m.a*3,b=m.b*3;
   /* the limb's rest frame: its line, its front the parent's front made square to it, its side Y = Z x X */
   unit(j[b]-j[a],j[b+1]-j[a+1],j[b+2]-j[a+2],0,0,-1);
   const Zx=vx,Zy=vy,Zz=vz;
   square(F[P],F[P+1],F[P+2],Zx,Zy,Zz);
   const Xx=vx,Xy=vy,Xz=vz;
   const Yx=Zy*Xz-Zz*Xy,Yy=Zz*Xx-Zx*Xz,Yz=Zx*Xy-Zy*Xx;
   /* as the parent sees it: each axis along the parent's X, Y and Z */
   z.rel[R]=F[P]*Xx+F[P+1]*Xy+F[P+2]*Xz;z.rel[R+1]=F[P+3]*Xx+F[P+4]*Xy+F[P+5]*Xz;z.rel[R+2]=F[P+6]*Xx+F[P+7]*Xy+F[P+8]*Xz;
   z.rel[R+3]=F[P]*Yx+F[P+1]*Yy+F[P+2]*Yz;z.rel[R+4]=F[P+3]*Yx+F[P+4]*Yy+F[P+5]*Yz;z.rel[R+5]=F[P+6]*Yx+F[P+7]*Yy+F[P+8]*Yz;
   z.rel[R+6]=F[P]*Zx+F[P+1]*Zy+F[P+2]*Zz;z.rel[R+7]=F[P+3]*Zx+F[P+4]*Zy+F[P+5]*Zz;z.rel[R+8]=F[P+6]*Zx+F[P+7]*Zy+F[P+8]*Zz;
  }
  for(let q=0;q<4;q++)limb(q,j,0,z.rf,q===3?7:0);
  for(let k=0;k<NB*12;k++)z.rest[k]=F[k];
  for(let b=0;b<NB;b++)z.rlen[b]=LN[b];
 }
 /* THE MATRICES of man i, from his frames: for each bone A = [X sx, Y sy, Z sl] * transpose(rest axes), and
    t = (origin - the frame's origin point) - A * rest origin. sl is his length along the bone over the skin's; a hand
    or a boot (no rest length) takes one scale for all three. */
 function palette(i     ){
  const ox=z.ctrl[T_OX],oy=z.ctrl[T_OY],oz=z.ctrl[T_OZ];
  const R=z.rest,P=z.pal,p0=i*NB*12,s0=i*NB*2;
  for(let b=0;b<NB;b++){
   const f=b*12,p=p0+f,l0=z.rlen[b];
   const sx=z.sz[s0+b*2];
   let sy=z.sz[s0+b*2+1],sl=sx;
   if(l0>0)sl=LN[b]/l0;else sy=sx;
   const Xx=F[f]*sx,Xy=F[f+1]*sx,Xz=F[f+2]*sx;
   const Yx=F[f+3]*sy,Yy=F[f+4]*sy,Yz=F[f+5]*sy;
   const Zx=F[f+6]*sl,Zy=F[f+7]*sl,Zz=F[f+8]*sl;
   const a00=Xx*R[f]+Yx*R[f+3]+Zx*R[f+6],a01=Xx*R[f+1]+Yx*R[f+4]+Zx*R[f+7],a02=Xx*R[f+2]+Yx*R[f+5]+Zx*R[f+8];
   const a10=Xy*R[f]+Yy*R[f+3]+Zy*R[f+6],a11=Xy*R[f+1]+Yy*R[f+4]+Zy*R[f+7],a12=Xy*R[f+2]+Yy*R[f+5]+Zy*R[f+8];
   const a20=Xz*R[f]+Yz*R[f+3]+Zz*R[f+6],a21=Xz*R[f+1]+Yz*R[f+4]+Zz*R[f+7],a22=Xz*R[f+2]+Yz*R[f+5]+Zz*R[f+8];
   const qx=R[f+9],qy=R[f+10],qz=R[f+11];
   P[p]=a00;P[p+1]=a01;P[p+2]=a02;P[p+3]=(F[f+9]-ox)-(a00*qx+a01*qy+a02*qz);
   P[p+4]=a10;P[p+5]=a11;P[p+6]=a12;P[p+7]=(F[f+10]-oy)-(a10*qx+a11*qy+a12*qz);
   P[p+8]=a20;P[p+9]=a21;P[p+10]=a22;P[p+11]=(F[f+11]-oz)-(a20*qx+a21*qy+a22*qz);
  }
 }
 /* The phase: the rest tables when the rest pose was written, then every man's matrices. */
 function pose(){
  if(z.ctrl[T_REST]!==0){restTables();z.ctrl[T_REST]=0;}
  const n=countOf(z.ctrl[T_N]);
  for(let i=0;i<n;i++){
   const o=i*51;
   trunk(z.jt,o);
   for(let q=0;q<4;q++)limb(q,z.jt,o,z.ft,i*14+(q===3?7:0));
   palette(i);
  }
 }
 return{pose};
}

/* ---- the kernel fuzz's states -----------------------------------------------------------------------------------
   A rough figure (not the skin's rest pose: the fuzz wants every branch, not a likeness) thrown about: joints moved
   at random, the whole man far from the map's corner, and the cases a frame can fail on, each several times a state:
   a limb dead straight, a limb folded flat on itself, two joints in one place, every joint in one place, a limb laid
   right back along the line it rests on, a boot pointing nowhere or straight up, its top facing nowhere or along the way
   it points, widths of nought. */
const FIGURE=[0,0,.99, 0,0,1.46, .02,0,1.68,
 -.01,-.19,1.43, -.01,-.4,1.18, .03,-.6,.92,  -.01,.19,1.43, -.01,.4,1.18, .03,.6,.92,
 0,-.1,.95, .02,-.115,.49, 0,-.13,.05,  0,.1,.95, .02,.115,.49, 0,.13,.05,
 .2,.1,1.3, .9,.1,1.3];
function fuzz(seed     ){
 const die=(id     ,k     )=>D.livingDice(seed,id,k);
 const n=8+Math.floor(die(1,1)*56);
 return{caps:{rows:n+Math.floor(die(1,2)*8)},steps:3,init(v     ){
  for(let k=0;k<51;k++)v.rj[k]=FIGURE[k]+(die(2,k)-.5)*.02;
  for(let k=0;k<14;k++)v.rf[k]=k%7===0||k%7===6?1:0;
  v.ctrl[ci.rest]=1;v.ctrl[ci.ox]=(die(3,1)-.5)*8000;v.ctrl[ci.oy]=(die(3,2)-.5)*8000;v.ctrl[ci.oz]=(die(3,3)-.5)*400;
  v.ctrl[ci.n]=n;
  for(let i=0;i<n;i++){
   const id=100+i,o=i*51,kind=Math.floor(die(id,1)*12),far=die(id,2)<.3?6000:40;
   const wx=(die(id,3)-.5)*far,wy=(die(id,4)-.5)*far,wz=(die(id,5)-.5)*60,amp=die(id,6)*die(id,6)*1.2;
   for(let k=0;k<17;k++){
    v.jt[o+k*3]=wx+FIGURE[k*3]+(die(id,10+k*3)-.5)*amp;
    v.jt[o+k*3+1]=wy+FIGURE[k*3+1]+(die(id,11+k*3)-.5)*amp;
    v.jt[o+k*3+2]=wz+FIGURE[k*3+2]+(die(id,12+k*3)-.5)*amp;
   }
   const q=LIMBS[Math.floor(die(id,7)*4)],a=o+q.a*3,b=o+q.b*3,c=o+q.c*3;
   const set=(to     ,x     ,y     ,zz     )=>{v.jt[to]=x;v.jt[to+1]=y;v.jt[to+2]=zz;};
   if(kind===1)set(c,2*v.jt[b]-v.jt[a],2*v.jt[b+1]-v.jt[a+1],2*v.jt[b+2]-v.jt[a+2]);          // dead straight
   else if(kind===2)set(c,v.jt[a],v.jt[a+1],v.jt[a+2]);                                        // folded flat
   else if(kind===3)set(b,v.jt[a],v.jt[a+1],v.jt[a+2]);                                        // no upper bone
   else if(kind===4)for(let k=1;k<17;k++)set(o+k*3,v.jt[o],v.jt[o+1],v.jt[o+2]);               // all in one place
   else if(kind===5){                                                                          // back along its rest line
    const dx=FIGURE[q.b*3]-FIGURE[q.a*3],dy=FIGURE[q.b*3+1]-FIGURE[q.a*3+1],dz=FIGURE[q.b*3+2]-FIGURE[q.a*3+2];
    for(let k=0;k<17;k++){v.jt[o+k*3]=wx+FIGURE[k*3];v.jt[o+k*3+1]=wy+FIGURE[k*3+1];v.jt[o+k*3+2]=wz+FIGURE[k*3+2];}
    set(b,v.jt[a]-dx,v.jt[a+1]-dy,v.jt[a+2]-dz);
   }
   else if(kind===6)set(o+3,v.jt[o],v.jt[o+1],v.jt[o+2]);                                      // no trunk
   else if(kind===7)set(o+36,v.jt[o+27],v.jt[o+28],v.jt[o+29]);                                // no hip line
   for(let f=0;f<2;f++){
    const g=i*14+f*7,fk=Math.floor(die(id,70+f)*6),uk=Math.floor(die(id,80+f)*6);
    v.ft[g]=fk===1?0:die(id,72+f)-.5;v.ft[g+1]=fk===1?0:die(id,74+f)-.5;v.ft[g+2]=fk===1?0:fk===2?5:(die(id,76+f)-.5)*.4;
    if(fk===2){v.ft[g]=0;v.ft[g+1]=0;}
    v.ft[g+3]=(die(id,78+f)-.5)*.1;
    /* its top: up (two in six), nowhere, along the way it points, any way */
    v.ft[g+4]=uk<3?0:uk===3?v.ft[g]:die(id,82+f)-.5;v.ft[g+5]=uk<3?0:uk===3?v.ft[g+1]:die(id,84+f)-.5;v.ft[g+6]=uk<2?1:uk===2?0:uk===3?v.ft[g+2]:die(id,86+f)-.5;
   }
   for(let k=0;k<NB*2;k++)v.sz[i*NB*2+k]=kind===8&&k%5===0?0:.6+die(id,200+k)*.9;
  }
 }};
}
const spec={schema:Z.SCHEMA,rev:Z.REV,prefix:Z.PREFIX,phases:Z.PHASES,twin,layout:Z.layout,caps:Z.CAPS,fuzz,dtArg:-1};
const api={twin,fuzz,spec,FIGURE};
root.CinderRigCore=api;
const CS     =typeof CinderSim!=='undefined'?CinderSim:null;
if(CS&&CS.Simulation&&CS.Simulation.cores&&!CS.Simulation.cores.names().includes('rig'))CS.Simulation.cores.register('rig',spec);
if(typeof module==='object'&&module&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
