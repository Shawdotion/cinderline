/* GENERATED from src/canopy-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Green light 7.354 — canopies drawn: the cloth, the lines, the man in his harness, the loads.

   The battle flies each canopy (canopies.ts) and says where it is over its load, how full it is and which way it heads
   (paratroopers.ts: a man's u.jump, a load's record). This draws what that is:

     A ROUND CANOPY   A dome of gores from the vent at its crown to a skirt that tucks in under its widest part, each
                      gore bulging between its seams, set on the line from the harness to where the battle has the
                      canopy: when the man swings, the canopy leans. Filling, it is a streamer first, then a bulb that
                      widens from the crown down. Its suspension lines run from the seams at the skirt to the four
                      risers on his shoulders. A cruciform canopy (the T-11) is square in plan with its corners open.
     THE SKIRT        Each point of the skirt is a small mass on a spring to where the air's pressure would hold it,
                      shaken by the air while the canopy fills and by the canopy's own changes of speed after: the cloth
                      flaps as it opens, breathes when it is open, and ripples when it swings. Cloth of this kind for
                      the canopies near the eye; a cheap answer to cloth, and a true one in the one thing that shows.
     A WING           A ram-air canopy: cells between ribs, an open nose, the span curved down round its lines, its
                      trailing edge pulled down by the brakes as the battle has them, its slider coming down the lines as
                      it fills.
     THE CLOTH'S LIGHT  Thin nylon: lit on the sun's side, and on the other side by what comes through it, so a canopy
                      seen from under glows. By the battle's own sun (the light a man's clothes are lit by).
     ON THE GROUND    Standing on its edge full of wind while it drags him; or let fall, a crumpled sheet where it came
                      down, kept there (the battle's airborne.cloth). In a tree, draped over the crown.
     THE MAN          In free fall he lies on the air, arms and legs spread. Out of the door he is upright, feet and
                      knees together, hands on his reserve. Under the canopy his hands are up on the risers (or on a
                      wing's toggles, coming down as he brakes); his body hangs the way the battle has it swing
                      under his risers. Killed or out, he is the battle's falling body held by his harness.
                      (GL.airPose, given to the battle's own figure: gl-world.ts glAir.) On him: the main's pack
                      on his back, the reserve on his front, his weapon in its case down his left side, and his pack
                      under the reserve until he lets it down on its line.
     A LOAD           The crate on its slings under a cargo canopy; on the ground it is the battle's own crate.

     THE LINES        (Open sky 7.364) Each suspension line is as long as it is. Taut, it is straight. With its ends
                      nearer than its length (the canopy filling or fallen in, nothing hanging on it) it bows the way
                      the air and its own weight push it. A line fire has cut (the battle's list) is two ends: one
                      hanging from its riser, one streaming from the skirt, and the skirt there, held by nothing,
                      rides up and flaps. The pack hangs on its lowering line where the battle has it swing.

   Presentation only. Nothing here changes the battle. */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderGL||!CinderGL.scene||!CinderGL.internal||!window.CinderCanopies||!window.CinderRagdoll)return;
const GL=CinderGL,I=GL.internal,gl=I.gl,C=I.core,CN=window.CinderCanopies,J=window.CinderRagdoll.J;
const FX     ={on:true,
 /* the most gores drawn to a canopy near the eye (two columns each) and far off, the rings from crown to skirt, the
    skirt's tuck (rad past its widest), the vent's angle, the height of an open canopy over its mouth's radius, how far
    each gore bulges between its seams */
 gores:30,goresMid:12,goresFar:8,rings:8,tuck:.3,vent:.09,tall:.66,bulge:.05,
 /* the skirt's spring (per s^2), its damping (per s), the air's shaking open and filling (m/s^2), its share of the
    canopy's own changes of speed, and how far a point may go (a share of the mouth's radius) */
 spring:60,damp:5,breathe:.5,flap:14,inertia:.5,most:.3,
 /* m from the eye: inside `near` every gore, seam and line, the skirt as cloth, and what hangs on the man; beyond `far`
    the shape alone. On the map (no eye) by its scale: `mapNear` pixels a metre and over is near. */
 near:150,far:700,mapNear:9,
 through:.62,             // of the sun's light on a cloth's far side, what shows on the near one (EST: ripstop nylon)
 cord:.004,               // m, a suspension line's width (nylon cord of 375 to 550 lb is 3 to 4 mm)
 stats:{canopies:0,verts:0,lines:0,ms:0}};

const VS=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aC;
uniform mat4 uMVP;uniform float uLine;uniform float uHalfH;
out vec3 vPos;out vec3 vN;out vec4 vC;out float vCov;
void main(){vPos=aP;vN=aN;vC=aC;gl_Position=uMVP*vec4(aP,1.);vCov=1.;
 /* A line is drawn a pixel wide however far off it is, and a suspension line is 4 mm: so it is drawn as strongly as
    the share of that pixel it would fill (its width in metres is in the normal's first place). The picture's scale is
    read off the matrix: its y row is the view's up by 1/tan(half the field), its w row the view's forward. A view
    with no perspective has no forward there, and draws the line in full. */
 if(uLine>.5){float f=length(vec3(uMVP[0][1],uMVP[1][1],uMVP[2][1]))/max(1e-6,length(vec3(uMVP[0][3],uMVP[1][3],uMVP[2][3])));
  vCov=clamp(aN.x*f*uHalfH/max(.05,gl_Position.w),0.,1.);vN=vec3(0.,0.,1.);}
}`;
const FS=`#version 300 es
precision highp float;
in vec3 vPos;in vec3 vN;in vec4 vC;in float vCov;
uniform float uThrough;uniform float uLine;
${C.LIGHT_GLSL}
out vec4 outColor;
void main(){
 vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
 /* the battle's sun and its share of the light, as a man's clothes are lit (bodyShade); where that is not given, the
    map view's fixed sun. The far side's light comes through the cloth. A line is not shaded. */
 float w=uBodySun.w<0.?1.:clamp(uBodySun.w,0.,1.);
 vec3 L=uBodySun.w<0.?normalize(vec3(-.67,-.08,.72)):uBodySun.xyz;
 float d=dot(n,L),sun=clamp((d+.2)/1.2,0.,1.),thru=clamp(-d,0.,1.)*uThrough;
 float shade=uLine>.5?1.:.62+.1*(.5+.5*n.z)+.5*mix(.42,max(sun,thru),w);
 vec3 c=vC.rgb*shade;
 /* light that came through the cloth is the cloth's colour twice over */
 if(uLine<.5&&thru>sun)c*=mix(vec3(1.),vec3(1.06,1.08,.9),w*clamp((thru-sun)*2.,0.,1.));
 outColor=vec4(haze(finish(c,sceneLux(vPos,n,0.)),vPos),vC.a*vCov);
}`;
let prog     =null;
try{prog=C.program(gl,VS,FS,'canopies');}catch(e){console.warn('Cinderline: canopy shader unavailable.',e);return;}

/* ---- the frame's mesh: triangles (position, normal, colour) and lines, built each frame --------------------------------- */
let V=new Float32Array(10*8192),nv=0,IX=new Uint32Array(6*8192),ni=0,LN=new Float32Array(10*4096),nl=0;
function vert(x        ,y        ,z        ,r        ,g        ,b        ,a         )        {
 if((nv+1)*10>V.length){const n=new Float32Array(V.length*2);n.set(V);V=n;}
 const o=nv*10;V[o]=x;V[o+1]=y;V[o+2]=z;V[o+3]=0;V[o+4]=0;V[o+5]=0;V[o+6]=r;V[o+7]=g;V[o+8]=b;V[o+9]=a==null?1:a;
 return nv++;
}
/* a triangle: its face's normal is added to its corners (the shader makes them unit length) */
function tri(a        ,b        ,c        )      {
 if(ni+3>IX.length){const n=new Uint32Array(IX.length*2);n.set(IX);IX=n;}
 IX[ni++]=a;IX[ni++]=b;IX[ni++]=c;
 const A=a*10,B=b*10,Cc=c*10,ux=V[B]-V[A],uy=V[B+1]-V[A+1],uz=V[B+2]-V[A+2],vx=V[Cc]-V[A],vy=V[Cc+1]-V[A+1],vz=V[Cc+2]-V[A+2];
 const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
 V[A+3]+=nx;V[A+4]+=ny;V[A+5]+=nz;V[B+3]+=nx;V[B+4]+=ny;V[B+5]+=nz;V[Cc+3]+=nx;V[Cc+4]+=ny;V[Cc+5]+=nz;
}
function quad(a        ,b        ,c        ,d        )      {tri(a,b,c);tri(a,c,d);}
/* a line, and how wide the real thing is (m): a suspension line's cord unless said, webbing 2 to 4 cm */
function line(x0        ,y0        ,z0        ,x1        ,y1        ,z1        ,r        ,g        ,b        ,a        ,w         )      {
 if((nl+2)*10>LN.length){const n=new Float32Array(LN.length*2);n.set(LN);LN=n;}
 const wd=w||FX.cord;
 let o=nl*10;LN[o]=x0;LN[o+1]=y0;LN[o+2]=z0;LN[o+3]=wd;LN[o+4]=0;LN[o+5]=1;LN[o+6]=r;LN[o+7]=g;LN[o+8]=b;LN[o+9]=a;
 o+=10;LN[o]=x1;LN[o+1]=y1;LN[o+2]=z1;LN[o+3]=wd;LN[o+4]=0;LN[o+5]=1;LN[o+6]=r;LN[o+7]=g;LN[o+8]=b;LN[o+9]=a;
 nl+=2;
}
const hash=(n        )        =>{n=Math.imul(n^(n>>>15),0x2c1b3c6d);n=Math.imul(n^(n>>>12),0x297a2d39);return((n^(n>>>15))>>>0)/4294967296;};
const hashS=(s     )        =>{let n=2166136261;s=String(s);for(let i=0;i<s.length;i++){n^=s.charCodeAt(i);n=Math.imul(n,16777619);}return n>>>0;};
const clamp=(v        ,a        ,b        )        =>v<a?a:v>b?b:v;

/* a rig's cloth is the colour its rig says (canopies.ts RIGS tint) */
const tintOf=(R     )          =>(R&&R.tint)||[.5,.52,.45];
const WEB=[.3,.33,.24],LINEC=[.8,.8,.74];          // webbing and packs; suspension line

/* ---- a canopy's own cloth: the skirt's points, each a mass on a spring ----------------------------------------------- */
const CLOTH=new Map         ();let FRAME=0;
/* the turn of each column of a canopy of so many: its cosine and sine, a cruciform's plan there and its open corners */
const TRIG=new Map            ();
function trigOf(cols        )     {
 let T=TRIG.get(cols);
 if(!T){T={c:new Float32Array(cols),s:new Float32Array(cols),q:new Float32Array(cols),n4:new Float32Array(cols)};
  for(let j=0;j<cols;j++){const th=j/cols*6.2832,c=Math.cos(th),s=Math.sin(th);T.c[j]=c;T.s[j]=s;
   T.q[j]=.93/Math.pow(Math.pow(Math.abs(c),3.4)+Math.pow(Math.abs(s),3.4),1/3.4);T.n4[j]=Math.max(0,-Math.cos(4*th));}
  TRIG.set(cols,T);}
 return T;
}
function clothOf(id     ,cols        ,t        ,cx        ,cy        ,cz        ,fill        ,near         ,T     )     {
 let s=CLOTH.get(id);
 if(!s||s.d.length!==cols){
  const seed=hashS(id);
  s={d:new Float32Array(cols),v:new Float32Array(cols),a:new Float32Array(cols),w:new Float32Array(cols*4),t,x:cx,y:cy,z:cz,vx:0,vy:0,vz:0,ax:0,ay:0,az:0};
  /* each point's own two rates and phases: the air does not shake two of them alike */
  for(let j=0;j<cols;j++){s.w[j*4]=7+5*hash(seed+j*31);s.w[j*4+1]=6.283*hash(seed+j*17);s.w[j*4+2]=17+9*hash(seed+j*13);s.w[j*4+3]=6.283*hash(seed+j*7);}
  CLOTH.set(id,s);
  /* first seen, it has been in the air already: its cloth is as the air has had it for a second or so, not at rest */
  if(near){const amp=FX.breathe+FX.flap*(1-fill)*(1-fill),W=s.w,h=.012;
   for(let tt=t-1.2;tt<t;tt+=h)for(let j=0;j<cols;j++){
    const dj=s.d[j],nb=(s.d[j+1<cols?j+1:0]+s.d[j?j-1:cols-1])/2-dj,a=amp*(Math.sin(tt*W[j*4]+W[j*4+1])*.6+Math.sin(tt*W[j*4+2]+W[j*4+3])*.4);
    let v=s.v[j]+(a-FX.spring*dj-FX.damp*s.v[j]+40*nb)*h,d2=dj+v*h;
    if(d2>FX.most){d2=FX.most;v=0;}else if(d2<-FX.most){d2=-FX.most;v=0;}
    s.v[j]=v;s.d[j]=d2;
   }}
 }
 s.frame=FRAME;
 const dt=Math.min(.05,t-s.t);
 if(dt>1e-4){
  /* the canopy's own change of speed, which its cloth lags */
  const vx=(cx-s.x)/dt,vy=(cy-s.y)/dt,vz=(cz-s.z)/dt,k=Math.min(1,dt*8);
  s.ax+=((vx-s.vx)/dt-s.ax)*k;s.ay+=((vy-s.vy)/dt-s.ay)*k;s.az+=((vz-s.vz)/dt-s.az)*k;
  s.vx=vx;s.vy=vy;s.vz=vz;s.x=cx;s.y=cy;s.z=cz;s.t=t;
  if(near){
   const amp=FX.breathe+FX.flap*(1-fill)*(1-fill),sub=Math.max(1,Math.ceil(dt/.012)),h=dt/sub,ax=clamp(s.ax,-30,30)*FX.inertia*.2,ay=clamp(s.ay,-30,30)*FX.inertia*.2,W=s.w;
   /* what pushes each point this frame: the air's shaking and the canopy's own lurch */
   for(let j=0;j<cols;j++)s.a[j]=amp*(Math.sin(t*W[j*4]+W[j*4+1])*.6+Math.sin(t*W[j*4+2]+W[j*4+3])*.4)-ax*T.c[j]-ay*T.s[j];
   for(let q=0;q<sub;q++)for(let j=0;j<cols;j++){
    /* a point is tied to its neighbours through the cloth: drawn toward their mean */
    const dj=s.d[j],nb=(s.d[j+1<cols?j+1:0]+s.d[j?j-1:cols-1])/2-dj;
    let v=s.v[j]+(s.a[j]-FX.spring*dj-FX.damp*s.v[j]+40*nb)*h,d2=dj+v*h;
    if(d2>FX.most){d2=FX.most;v=0;}else if(d2<-FX.most){d2=-FX.most;v=0;}
    s.v[j]=v;s.d[j]=d2;
   }
  }else{s.d.fill(0);s.v.fill(0);}
 }else if(t<s.t){s.t=t;s.x=cx;s.y=cy;s.z=cz;}
 return s;
}

/* two unit vectors square to a unit axis: the first as near a given direction as may be */
function square(ux        ,uy        ,uz        ,hx        ,hy        ,hz        ,out          )      {
 let d=hx*ux+hy*uy+hz*uz,ax=hx-ux*d,ay=hy-uy*d,az=hz-uz*d,l=Math.hypot(ax,ay,az);
 if(l<1e-4){ax=1-ux*ux;ay=-ux*uy;az=-ux*uz;l=Math.hypot(ax,ay,az);if(l<1e-4){ax=0;ay=1;az=0;l=1;}}
 ax/=l;ay/=l;az/=l;
 out[0]=ax;out[1]=ay;out[2]=az;out[3]=uy*az-uz*ay;out[4]=uz*ax-ux*az;out[5]=ux*ay-uy*ax;
}
const AX=[0,0,0,0,0,0],AX2=[0,0,0,0,0,0];
/* (Open sky 7.364) THE AIR ON A CORD. Air going past a cord pushes each metre of it across its length (half rho times
   1.1 times its 4 mm, times the square of the air's speed across it: 0.00264 N for each m/s squared), and its weight
   pulls each metre down (nylon cord of 4 mm, 6.6 g a metre: 0.065 N). The two are equal in air crossing it at 4.95 m/s,
   and a man's canopy comes down at 5 to 6: so a cut line under one neither hangs nor streams but lies out on the air
   and wanders, and streams hard only while the canopy opens. AIRW: the air's way past this rig (m/s). */
const AIRW=[0,0,0],WND=[0,0,-1],FREE=new Float32Array(512),CORD_C=.5*1.2*1.1*.004,CORD_W=.0066*9.81;
function airIs(wx        ,wy        ,wz        )      {AIRW[0]=wx;AIRW[1]=wy;AIRW[2]=wz;}
/* what pushes a cord lying along the unit way (ex, ey, ez) across itself (N a metre), into WND: the air's push, and
   the part of its weight that is across it */
function across(ex        ,ey        ,ez        )      {
 const d=AIRW[0]*ex+AIRW[1]*ey+AIRW[2]*ez,px=AIRW[0]-ex*d,py=AIRW[1]-ey*d,pz=AIRW[2]-ez*d,k=CORD_C*Math.hypot(px,py,pz);
 WND[0]=k*px+CORD_W*ez*ex;WND[1]=k*py+CORD_W*ez*ey;WND[2]=k*pz-CORD_W*(1-ez*ez);
}
/* A line of length L between two ends. Taut it is straight; slack it is a bow of its own length (a shallow arc is its
   chord and 8 h^2 / 3 d more, so its depth is sqrt(3 s d / 8) for s of slack), square to its chord, the way it is
   pushed. */
function cord(ax        ,ay        ,az        ,bx        ,by        ,bz        ,L        ,al        ,w         )      {
 const dx=bx-ax,dy=by-ay,dz=bz-az,d=Math.hypot(dx,dy,dz),s=L-d;
 if(!(s>.012*L)||d<.05){line(ax,ay,az,bx,by,bz,LINEC[0],LINEC[1],LINEC[2],al,w);return;}
 const h=Math.min(.45*L,Math.sqrt(.375*s*d)),ex=dx/d,ey=dy/d,ez=dz/d;
 across(ex,ey,ez);
 let nx=WND[0],ny=WND[1],nz=WND[2];const nl=Math.hypot(nx,ny,nz);
 if(nl<1e-6){square(ex,ey,ez,1,0,0,AX2);nx=AX2[0];ny=AX2[1];nz=AX2[2];}else{nx/=nl;ny/=nl;nz/=nl;}
 let lx=ax,ly=ay,lz=az;
 for(let i=1;i<=6;i++){const u=i/6,b=4*h*u*(1-u),x=ax+dx*u+nx*b,y=ay+dy*u+ny*b,z=az+dz*u+nz*b;line(lx,ly,lz,x,y,z,LINEC[0],LINEC[1],LINEC[2],al,w);lx=x;ly=y;lz=z;}
}
/* A cord held at one end only. Every metre of it is pushed alike, so it lies straight, along a way where nothing
   pushes it across itself. In air faster than 4.95 m/s there are two such ways: hanging against the air, which holds
   only while it is tipped less than asin(w / q) from that (q the air's push on a metre held square to it, w a metre's
   weight), and streamed out, that angle short of straight down the air. Which it takes is where it was: so its way is
   kept (D, three numbers from o: how it lay at the last frame; nothing yet, and it starts along (sx, sy, sz), the line
   it was cut from, tipped a little a way of its own), and each sixtieth of a second (n of them since) it goes the way
   it is pushed, a long cord coming round slower than a short one (a rod of it turns as the root of its length; the
   rate EST). On that lies the wave the air puts down a loose cord: widest where the air and its weight nearly cancel,
   quicker in faster air. */
function loose(x        ,y        ,z        ,len        ,seed        ,t        ,al        ,D                   ,o        ,sx        ,sy        ,sz        ,n        )      {
 if(len<.05)return;
 const W2=AIRW[0]*AIRW[0]+AIRW[1]*AIRW[1]+AIRW[2]*AIRW[2],q=CORD_C*W2,st=Math.min(.55/Math.sqrt(len),.45/(q+CORD_W));
 let ex=sx,ey=sy,ez=sz;
 if(D&&(D[o]!==0||D[o+1]!==0||D[o+2]!==0)){ex=D[o];ey=D[o+1];ez=D[o+2];}
 else{const h0=hash(seed*13+5)*6.283,l=Math.hypot(ex,ey,ez)||1;ex=ex/l+.06*Math.cos(h0);ey=ey/l+.06*Math.sin(h0);ez/=l;if(n<1)n=1;}
 for(let i=0;i<n;i++){const l=Math.hypot(ex,ey,ez)||1;ex/=l;ey/=l;ez/=l;across(ex,ey,ez);ex+=WND[0]*st;ey+=WND[1]*st;ez+=WND[2]*st;}
 {const l=Math.hypot(ex,ey,ez)||1;ex/=l;ey/=l;ez/=l;}
 if(D){D[o]=ex;D[o+1]=ey;D[o+2]=ez;}
 const amp=.07+.3/(1+4*Math.abs(q-CORD_W)/CORD_W),w=2.5+1.6*Math.sqrt(W2),ph=hash(seed*7+3)*6.283;
 square(ex,ey,ez,1,0,0,AX2);
 let lx=x,ly=y,lz=z;
 for(let i=1;i<=6;i++){const u=i/6,s=len*u,a=amp*u*len*.3,c=Math.sin(t*w+ph-u*5),d=Math.cos(t*w*.8+ph*1.7-u*4);
  const px=x+ex*s+(AX2[0]*c+AX2[3]*d)*a,py=y+ey*s+(AX2[1]*c+AX2[4]*d)*a,pz=z+ez*s+(AX2[2]*c+AX2[5]*d)*a;
  line(lx,ly,lz,px,py,pz,LINEC[0],LINEC[1],LINEC[2],al);lx=px;ly=py;lz=pz;}
}

/* A round canopy. (px, py, pz) where its lines meet (the risers' tops); (ux, uy, uz) the unit line to the canopy; len
   how far it is to the canopy's middle; R its rig; fill 0 to 1; hd a heading to lay the gores by; ris: four points its lines go to. */
function round(id     ,px        ,py        ,pz        ,ux        ,uy        ,uz        ,len        ,R     ,fill        ,hd        ,t        ,ris               ,lod        ,cut                ,slack         ,rw                )      {
 const N=Math.max(6,Math.min(R.gores||FX.gores,lod>=1?FX.gores:lod>0?FX.goresMid:FX.goresFar)),cols=2*N,M=lod>=1?FX.rings:lod>0?5:4,col=tintOf(R),cross=!!R.cross;
 const f=clamp(fill,.02,1),Rp=R.Dp/2,bul=FX.bulge,tall=FX.tall,a0=FX.vent,a1=Math.PI/2+FX.tuck,ca0=Math.cos(a0);
 /* How far it has filled is the share of its drag area the battle flies it by (canopies.ts shownOf): the picture and
    the physics show one area. A canopy fills from its crown down: a bulb at the top of the cloth, and the cloth the
    air has not reached yet a pleated throat narrowing to the mouth, until the bulb has taken all of it. The cloth's
    own length down a gore (Lm) is kept, so a canopy just out is long and thin. */
 const A=f>=1?1:clamp(CN.shownOf?CN.shownOf(R.id,f):f*f,.02,1),rA=Math.sqrt(A),W=Rp*rA,ecc=tall+(1.25-tall)*(1-rA),Wz=W*ecc;
 const pm=a1+(2.2-a1)*(1-A),Lm=(a1-a0)*Rp*Math.sqrt((1+tall*tall)/2),sf=Math.min(1,(pm-a0)*W*Math.sqrt((1+ecc*ecc)/2)/Lm);
 const spm=Math.sin(pm),rb=W*spm,mth=rb*(.55+.45*sf),Ls=Lm*(1-sf),Lt=sf<1?Math.sqrt(Math.max(.01*Ls*Ls,Ls*Ls-(rb-mth)*(rb-mth))):0;
 const zb=Wz*(ca0-Math.cos(pm)),Hc=zb+Lt,kb=sf>.97?M:Math.max(2,Math.min(M-1,Math.round(M*sf))),tn=Math.hypot(Lt,rb-mth)||1;
 /* (len is to the canopy's middle, which the battle flies: two fifths up the open dome from its mouth. Its lines do
    not change their length as it fills, so the mouth is as far out as the open dome's is.) */
 const d=Math.max(.6,len-.4*tall*Rp*(ca0-Math.cos(a1))),sx=px+ux*d,sy=py+uy*d,sz=pz+uz*d;
 square(ux,uy,uz,Math.cos(hd),Math.sin(hd),0,AX);
 const T=trigOf(cols),S=clothOf(id,cols,t,sx,sy,sz,f,lod>=1,T),base=nv,D=S.d;
 const e0=AX[0],e1=AX[1],e2=AX[2],g0=AX[3],g1=AX[4],g2=AX[5],c0=col[0],c1=col[1],c2=col[2];
 while((nv+(M+1)*cols)*10>V.length){const n=new Float32Array(V.length*2);n.set(V);V=n;}
 while(ni+M*cols*6>IX.length){const n=new Uint32Array(IX.length*2);n.set(IX);IX=n;}
 /* (Open sky 7.364) a seam whose line is cut is held by nothing: the skirt there rides up and in and flaps, the seams
    each side of it half as much */
 if(cut&&!cut.length)cut=null;
 if(cut&&cols<=FREE.length){FREE.fill(0,0,cols);const Nl=R.lineN||N;
  for(let q=0;q<cut.length;q+=2){const jc=Math.round(cut[q]/Nl*N)*2%cols,w=.75+.25*Math.sin(t*11+jc*1.7);
   for(const [dj,k] of [[0,1],[1,.75],[cols-1,.75],[2,.5],[cols-2,.5]]){const jj=(jc+dj)%cols;if(FREE[jj]<w*k)FREE[jj]=w*k;}}}
 else cut=null;
 let o=nv*10;
 for(let k=0;k<=M;k++){
  const low=Math.max(0,(k-(M-3))/3);   // how much of the skirt's motion this ring has
  /* this ring: its radius, how far down the axis from the crown, and the cloth's own normal there (out along the
     radius, up the axis): on the bulb an ellipse's, down the throat a cone's */
  let rr,zz,nr,na,sa,pl=0;
  if(k<=kb){const ph=a0+(pm-a0)*k/kb,cp=Math.cos(ph);sa=Math.sin(ph);rr=W*sa;zz=Wz*(ca0-cp);const nl=Math.hypot(Wz*sa,W*cp)||1;nr=Wz*sa/nl;na=W*cp/nl;}
  else{const q=(k-kb)/(M-kb);sa=spm;rr=rb+(mth-rb)*q;zz=zb+Lt*q;nr=Lt/tn;na=-(rb-mth)/tn;pl=.3*(1-sf)*q;}
  /* (pl: the throat's cloth is gathered in pleats, deeper toward the mouth) */
  const hh=Hc-zz,sq0=A*sa,lb=bul*sa*sa*A+pl,hb=bul*Rp*.5*sa*A,top=.94+.06*Math.max(0,1-zz/(Hc||1));
  for(let j=0;j<cols;j++){
   const seam=(j&1)===0,ct=T.c[j],st=T.s[j],dj=D[j]*low,fr=cut?FREE[j]*low:0;
   /* a cruciform canopy: square in plan, its corners open, so the skirt is higher there */
   const r=rr*(seam?1-lb:1+lb)*(cross?1+(T.q[j]-1)*sq0:1)*(1+dj)*(1-.22*fr),h=hh+(seam?0:hb)-(dj<0?-dj:dj)*W*.25+(cross?T.n4[j]*low*A*Rp*.22:0)+fr*W*.42;
   const ex=e0*ct+g0*st,ey=e1*ct+g1*st,ez=e2*ct+g2*st;
   /* a seam lies in the fold between two gores: a shade darker, the gore's middle lighter */
   const gs=(seam?.9:1.03)*top;
   V[o]=sx+ex*r+ux*h;V[o+1]=sy+ey*r+uy*h;V[o+2]=sz+ez*r+uz*h;V[o+3]=ex*nr+ux*na;V[o+4]=ey*nr+uy*na;V[o+5]=ez*nr+uz*na;V[o+6]=c0*gs;V[o+7]=c1*gs;V[o+8]=c2*gs;V[o+9]=1;
   o+=10;
  }
 }
 nv+=(M+1)*cols;
 for(let k=0;k<M;k++){const r0=base+k*cols;for(let j=0;j<cols;j++){const a=r0+j,b=r0+(j+1<cols?j+1:0);IX[ni++]=a;IX[ni++]=b;IX[ni++]=b+cols;IX[ni++]=a;IX[ni++]=b+cols;IX[ni++]=a+cols;}}
 if(lod>0){
  /* near: its seams, a shade darker down the cloth; and its lines, from every seam at the skirt to the riser on that
     quarter (a few of them further off) */
  const sk=base+M*cols,step=lod<1?4:2;
  if(lod>=1)for(let j=0;j<cols;j+=2)for(let k=0;k<M;k++){const a=(base+k*cols+j)*10,b=a+cols*10;line(V[a],V[a+1],V[a+2],V[b],V[b+1],V[b+2],c0*.62,c1*.62,c2*.62,.75,.025);}
  /* (Open sky 7.364) its lines: each to the riser of its own quarter, front or rear, one side or the other, by the
     canopy's own frame (canopies.ts lines, where a round is tried against them: the risers' second pair is the side
     of the axis crossed with the heading). Each as long as it is (cord), and a cut one in its two ends (loose). */
  /* Under load a line is straight from its riser to its seam. It has slack only when the battle has the canopy nearer
     the man than his lines are long (`slack`, m: held up by a hand, fallen in, the load come off), and then every
     line has that much to bow with. The air past it is the battle's (rw), or the canopy's own way through still air. */
  const Nl=R.lineN||N,sl=slack!=null&&slack>.02?slack:0;
  if(rw)airIs(rw[0],rw[1],rw[2]);else airIs(-S.vx,-S.vy,-S.vz);
  /* (how each cut end lay at the last frame, six numbers a seam, and the sixtieths of a second since) */
  let CD                   =null,nc=0;
  if(cut&&cut.length){
   if(!S.cd||S.cd.length!==cols*6)S.cd=new Float32Array(cols*6);
   CD=S.cd;nc=S.ct==null||t<S.ct?0:Math.min(240,Math.round((t-S.ct)*60));S.ct=t;
  }
  for(let j=0;j<cols;j+=step){
   const a=(sk+j)*10,q=ris?((T.s[j]>=0?2:0)+(T.c[j]>=0?0:1))*3:-1;
   const ax=q<0?px:ris [q],ay=q<0?py:ris [q+1],az=q<0?pz:ris [q+2];
   let at=-1;
   if(cut){const li=Math.round(j/cols*Nl)%Nl;for(let k=0;k<cut.length;k+=2)if(cut[k]===li){at=cut[k+1];break;}}
   if(at>=0){
    const dx=V[a]-ax,dy=V[a+1]-ay,dz=V[a+2]-az,L=Math.hypot(dx,dy,dz)+sl;
    loose(ax,ay,az,L*at,j+1,t,.6,CD,j*6,dx,dy,dz,nc);loose(V[a],V[a+1],V[a+2],L*(1-at),j+97,t,.6,CD,j*6+3,-dx,-dy,-dz,nc);
   }
   else if(sl>0)cord(ax,ay,az,V[a],V[a+1],V[a+2],Math.hypot(V[a]-ax,V[a+1]-ay,V[a+2]-az)+sl,.6);
   else line(V[a],V[a+1],V[a+2],ax,ay,az,LINEC[0],LINEC[1],LINEC[2],.6);
  }
 }
 FX.stats.canopies++;
}

/* A wing: ribs along a span curved down round its lines, cells between them, a nose open to the air. hd its heading;
   br its brakes, 0 to 1. */
const WX=[0,.08,.3,.68,1],WT=[.012,.075,.1,.055,.004],WB=[-.012,-.03,-.024,-.012,-.004];
function wing(id     ,px        ,py        ,pz        ,ux        ,uy        ,uz        ,len        ,R     ,fill        ,hd        ,br        ,ris               ,lod        )      {
 const f=clamp(fill,.05,1),cells=lod<1?5:(R.gores||9),cols=2*cells+1,col=tintOf(R),c=R.chord,span=R.span*(.25+.75*Math.pow(f,.7));
 /* the chord lies along his heading, square to the lines, nose a little down: the trim it glides at */
 square(ux,uy,uz,Math.cos(hd),Math.sin(hd),0,AX);
 const fx=AX[0]-ux*.1,fy=AX[1]-uy*.1,fz=AX[2]-uz*.1,sxv=-AX[3],syv=-AX[4],szv=-AX[5];   // forward; along the span to his right
 const Ra=len*.85,phi=span/Ra,cxp=px+ux*len,cyp=py+uy*len,czp=pz+uz*len,thick=.35+.65*f;
 const top=nv;
 for(let s=0;s<2;s++)for(let i=0;i<cols;i++){
  const u=i/(cols-1)-.5,a=u*phi,sp=Ra*Math.sin(a),dn=Ra*(Math.cos(a)-1),mid=(i&1)===1,edge=Math.abs(u)*2;
  for(let k=0;k<WX.length;k++){
   const x=WX[k],bulge=mid?(s?-.008:.014)*thick:0;
   /* the brakes pull the trailing edge down, the outer part most */
   const flap=x>.68?br*.22*(x-.68)/.32*(.6+.4*edge):0;
   const zc=((s?WB[k]:WT[k])*thick+bulge-flap)*c,fw=(.3-x)*c;
   const sh=s?.82:(mid?1.03:.93)*(.92+.08*(1-x));
   vert(cxp+fx*fw+sxv*sp+ux*(dn+zc),cyp+fy*fw+syv*sp+uy*(dn+zc),czp+fz*fw+szv*sp+uz*(dn+zc),col[0]*sh,col[1]*sh,col[2]*sh);
  }
 }
 const K=WX.length,at=(s        ,i        ,k        )        =>top+(s*cols+i)*K+k;
 for(let i=0;i<cols-1;i++)for(let k=0;k<K-1;k++){quad(at(0,i,k),at(0,i,k+1),at(0,i+1,k+1),at(0,i+1,k));quad(at(1,i,k),at(1,i+1,k),at(1,i+1,k+1),at(1,i,k+1));}
 /* the ends closed by their ribs; the stabilisers under them */
 for(const i of [0,cols-1]){
  for(let k=0;k<K-1;k++)quad(at(0,i,k),at(1,i,k),at(1,i,k+1),at(0,i,k+1));
  const a=at(1,i,1)*10,b=at(1,i,3)*10,sh=.8,m=vert((V[a]+V[b])/2-ux*.55,(V[a+1]+V[b+1])/2-uy*.55,(V[a+2]+V[b+2])/2-uz*.55,col[0]*sh,col[1]*sh,col[2]*sh);
  tri(at(1,i,1),m,at(1,i,3));
 }
 /* the open nose: each cell's mouth dark between its ribs */
 if(lod>=1)for(let i=0;i<cols-1;i++){const a=at(0,i,0)*10,b=at(0,i+1,0)*10,d2=at(1,i,1)*10,e=at(1,i+1,1)*10;
  const q=[a,b,e,d2].map((o)=>vert(V[o]-fx*.02,V[o+1]-fy*.02,V[o+2]-fz*.02,col[0]*.3,col[1]*.3,col[2]*.3));quad(q[0],q[1],q[2],q[3]);}
 /* lines: from each rib's front and middle to the front and rear riser of its side; the brake lines to the rear */
 if(lod>0)for(let i=0;i<cols;i+=2){
  const right=i>=cols/2?1:0;
  for(const [k,rr] of [[1,0],[3,1]]              ){
   const o=at(1,i,k)*10,q=ris?(right*2+rr)*3:-1;
   line(V[o],V[o+1],V[o+2],q<0?px:ris [q],q<0?py:ris [q+1],q<0?pz:ris [q+2],LINEC[0],LINEC[1],LINEC[2],.55);
  }
  if(i===0||i===2||i===cols-1||i===cols-3){const o=at(1,i,4)*10,q=ris?(right*2+1)*3:-1;line(V[o],V[o+1],V[o+2],q<0?px:ris [q],q<0?py:ris [q+1],q<0?pz:ris [q+2]-.25*br,.8,.76,.6,.55);}
 }
 /* the slider: a square of cloth on the lines, at the canopy while it is reefed and down at the risers once it is open */
 if(f<.97&&lod>0){
  const dd=.7+(len-1.6)*(1-f),mx=px+ux*dd,my=py+uy*dd,mz=pz+uz*dd,h=.3+.5*f,sh=.8;
  const a=vert(mx+fx*h+sxv*h,my+fy*h+syv*h,mz+fz*h+szv*h,col[0]*sh,col[1]*sh,col[2]*sh),b=vert(mx-fx*h+sxv*h,my-fy*h+syv*h,mz-fz*h+szv*h,col[0]*sh,col[1]*sh,col[2]*sh);
  const cc=vert(mx-fx*h-sxv*h,my-fy*h-syv*h,mz-fz*h-szv*h,col[0]*sh,col[1]*sh,col[2]*sh),dq=vert(mx+fx*h-sxv*h,my+fy*h-syv*h,mz+fz*h-szv*h,col[0]*sh,col[1]*sh,col[2]*sh);
  quad(a,b,cc,dq);
 }
 FX.stats.canopies++;
}

/* A canopy let fall: a crumpled sheet on the ground where it came down, or draped over the crown of the tree that kept
   it. Made once and kept (it does not move), by where it lies. */
const LAID=new Map            ();
function laid(key        ,x        ,y        ,R     ,tree     ,sim     )      {
 let m=LAID.get(key);
 if(!m){
  const v0=nv,i0=ni,seed=hashS(key),col=tintOf(R),rings=5,cols=18;
  let top=0,cr=0,hc=0;
  if(tree!=null&&typeof tree==='object'){top=tree.top;cr=tree.r;hc=tree.hc;}   // (Long way down) over a power line
  else if(tree!=null&&tree>=0){const c=(sim.foliage||[]).find((q     )=>q.tree===tree&&!q.gone);if(c){top=(c.g!=null?c.g:I.hAt(c.x,c.y))+c.z1;cr=c.r;hc=Math.max(.5,(c.z1-(c.z0||0))/2);}}
  /* crumpled on the ground it covers less than it measures flat; hung over a crown it is nearer its whole length */
  const R0=(R.kind==='wing'?Math.sqrt(R.S0/Math.PI):R.D0/2)*(cr?.9:.72);
  const centre=vert(x,y,cr?top+.1:I.hAt(x,y)+(sim.waterDepth&&sim.waterDepth(x,y)>.2?sim.waterDepth(x,y)+.08:.28),col[0],col[1],col[2]);
  for(let k=1;k<=rings;k++)for(let j=0;j<cols;j++){
   /* on the ground it lies on it in folds; over a tree it lies on the crown, which is taken as round from its top to
      its widest (`ph` the angle down it that the cloth's length reaches), and what is left over hangs straight down */
   /* (a canopy does not come down square on a crown: most of it is over one side, by where it was caught) */
   const th=j/cols*6.2832+hash(seed+k)*.6,r=R0*k/rings*(cr?(.85+.3*hash(seed+j*7+k*3))*(1+.45*Math.cos(th-hash(seed+91)*6.2832)):.7+.5*hash(seed+j*7+k*3));
   const mean=(cr+hc)/2,ph=cr?Math.min(1.5708,r/mean):0,over=cr?Math.max(0,r-1.5708*mean):0,ro=cr?cr*Math.sin(ph)*1.04:r,vx=x+Math.cos(th)*ro,vy=y+Math.sin(th)*ro;
   /* (on water it lies on the water, flatter: wet cloth holds no folds up) */
   const wd=!cr&&sim.waterDepth?Math.max(0,sim.waterDepth(vx,vy)||0):0;
   const z=cr?top+.1-hc*(1-Math.cos(ph))-over*.96+.22*hash(seed+j+k*11):I.hAt(vx,vy)+wd+.04+(wd>.2?.06:.34)*hash(seed+j*5+k*13)*(1-k/(rings+1));
   const sh=.82+.26*hash(seed+j*3+k*5);
   vert(vx,vy,z,col[0]*sh,col[1]*sh,col[2]*sh);
  }
  for(let j=0;j<cols;j++)tri(centre,centre+1+j,centre+1+(j+1)%cols);
  for(let k=0;k<rings-1;k++)for(let j=0;j<cols;j++){const a=centre+1+k*cols+j,b=centre+1+k*cols+(j+1)%cols;quad(a,b,b+cols,a+cols);}
  m={v:V.slice(v0*10,nv*10),i:Uint32Array.from(IX.subarray(i0,ni),(q        )=>q-v0)};
  LAID.set(key,m);
  if(LAID.size>400){const first=LAID.keys().next().value;if(first!==undefined)LAID.delete(first);}
  return;
 }
 /* (kept: laid into this frame's mesh as it was made, normals and all) */
 const n=m.v.length/10,base=nv,L=m.i,nL=L.length;
 while((nv+n)*10>V.length){const q=new Float32Array(V.length*2);q.set(V);V=q;}
 while(ni+nL>IX.length){const q=new Uint32Array(IX.length*2);q.set(IX);IX=q;}
 V.set(m.v,nv*10);nv+=n;
 for(let k=0;k<nL;k++)IX[ni++]=base+L[k];
}

/* a box by its middle, three unit axes and half sizes along them; each face its own corners, so its edges are sharp */
const BOXF=[[0,3,2,1,.62],[4,5,6,7,1.04],[0,1,5,4,.86],[2,3,7,6,.86],[1,2,6,5,.96],[3,0,4,7,.76]];
const BOXC=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],BP=new Float64Array(24);
function obox(cx        ,cy        ,cz        ,ax        ,ay        ,az        ,bx        ,by        ,bz        ,ux        ,uy        ,uz        ,ha        ,hb        ,hu        ,col          )      {
 for(let k=0;k<8;k++){const c=BOXC[k],a=c[0]*ha,b=c[1]*hb,u=c[2]*hu;BP[k*3]=cx+ax*a+bx*b+ux*u;BP[k*3+1]=cy+ay*a+by*b+uy*u;BP[k*3+2]=cz+az*a+bz*b+uz*u;}
 for(const F of BOXF){const sh=F[4],q0=vert(BP[F[0]*3],BP[F[0]*3+1],BP[F[0]*3+2],col[0]*sh,col[1]*sh,col[2]*sh),q1=vert(BP[F[1]*3],BP[F[1]*3+1],BP[F[1]*3+2],col[0]*sh,col[1]*sh,col[2]*sh),
  q2=vert(BP[F[2]*3],BP[F[2]*3+1],BP[F[2]*3+2],col[0]*sh,col[1]*sh,col[2]*sh),q3=vert(BP[F[3]*3],BP[F[3]*3+1],BP[F[3]*3+2],col[0]*sh,col[1]*sh,col[2]*sh);quad(q0,q1,q2,q3);}
}
/* a load's crate, on its slings to where its canopy's lines meet */
function crate(x        ,y        ,z        ,l        ,w        ,h        ,yaw        ,cx        ,cy        ,cz        )      {
 const c=Math.cos(yaw),s=Math.sin(yaw);
 obox(x,y,z,c,s,0,-s,c,0,0,0,1,l/2,w/2,h/2,[.46,.38,.25]);
 /* its webbing, round it both ways, and the four slings from its top corners */
 obox(x,y,z,c,s,0,-s,c,0,0,0,1,l/2+.012,.04,h/2+.012,WEB);obox(x,y,z,c,s,0,-s,c,0,0,0,1,.04,w/2+.012,h/2+.012,WEB);
 for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const lx=a*l/2,ly=b*w/2;line(x+c*lx-s*ly,y+s*lx+c*ly,z+h/2,cx,cy,cz,.3,.3,.26,.85,.045);}
}

/* ---- the man in his harness (GL.airPose: gl-world.ts glAir lays the battle's figure by it) ------------------------------ */
/* What the canopy's drawing needs of him as he was posed: the four risers' tops (left front, left rear, right front,
   right rear), his shoulders, his weapon's case, and his own frame (where his feet are, his forward, his left, his up). */
const HUNG=new WeakMap         ();
/* (Open sky 7.364) A MAN OUT OF IT IN HIS HARNESS. He hangs by his shoulders and sits in his leg straps: those are held
   where his harness has them, and the rest of him is the battle's own falling body (ragdoll.ts), kept in his harness's
   frame and stepped on the battle's time. Every joint goes where his harness goes, and feels its changes of speed as a
   push the other way (the opening throws his legs on the way he was going; a swing carries them out), and the air's
   push on each part of him by the skin it carries, which in a fall is what lifts his arms and legs over his trunk.
   With no canopy over him nothing holds him but the place the battle has him at. */
const LIMP=new WeakMap         (),RD=window.CinderRagdoll,NO_GROUND=()        =>-1e9;
/* each joint's share of the air's push on the whole of him */
const SHARE=[.14,.2,.07,.03,.045,.04,.03,.045,.04,.04,.09,.055,.04,.09,.055,0,0];
function limpBody(u     ,out     ,f        ,px        ,py        ,pz        ,held         ,hang        )      {
 const sim=window.sim;if(!sim)return;
 const Jm=u.jump,t=sim.time||0,n3=RD.JOINTS*3,SUB=RD.SUB;
 /* the battle's own place for his harness at its last step; the picture runs on between steps by (ox, oy, oz) */
 const bx=u.x,by=u.y,bz=I.hAt(bx,by)+(u.perchZ>0?u.perchZ:0)+hang,ox=px-bx,oy=py-by,oz=pz-bz;
 let st=LIMP.get(u);
 if(!st||st.sim!==sim||t<st.t-1e-6||t-st.t>6){
  const pose=new Float32Array(n3);for(let i=0;i<n3;i+=3){pose[i]=out[i]-ox;pose[i+1]=out[i+1]-oy;pose[i+2]=out[i+2]-oz;}
  const rd=new RD.Ragdoll(pose,{mode:'crumpled',duration:.15,facing:f,seed:hashS(u.id)+7,heightAt:NO_GROUND,alive:u.alive?.5:0,noBrace:true});
  rd.gripUntil=0;rd.q.set(rd.p);               // his weapon is in its case; and he goes limp as he hangs, not thrown over
  const pin=(j        ,k        )     =>({j,x:0,y:0,z:0,k});
  st={sim,rd,t,clock:t,x:bx,y:by,z:bz,vx:0,vy:0,vz:0,first:true,hold:[pin(J.lSh,.7),pin(J.rSh,.7),pin(J.pelvis,.4)],free:[pin(J.pelvis,.5)]};LIMP.set(u,st);
 }
 const rd=st.rd,P=rd.p,Q=rd.q,dt=t-st.t;
 if(dt>1e-6){
  const dx=bx-st.x,dy=by-st.y,dz=bz-st.z,vx=dx/dt,vy=dy/dt,vz=dz/dt;
  let ax=st.first?0:vx-st.vx,ay=st.first?0:vy-st.vy,az=st.first?0:vz-st.vz;const al=Math.hypot(ax,ay,az);if(al>8){ax*=8/al;ay*=8/al;az*=8/al;}
  const W=Jm.rw,A=.5*1.2*(Jm.hang||.5),M=rd.m;
  for(let i=0,j=0;i<n3;i+=3,j++){
   let qx=dx+ax*SUB,qy=dy+ay*SUB,qz=dz+az*SUB;
   if(W&&SHARE[j]>0){
    const wx=W[0]-(P[i]-Q[i])/SUB,wy=W[1]-(P[i+1]-Q[i+1])/SUB,wz=W[2]-(P[i+2]-Q[i+2])/SUB,k=Math.min(.5,A*SHARE[j]/M[j]*Math.hypot(wx,wy,wz)*dt)*SUB;
    qx-=wx*k;qy-=wy*k;qz-=wz*k;
   }
   P[i]+=dx;P[i+1]+=dy;P[i+2]+=dz;Q[i]+=qx;Q[i+1]+=qy;Q[i+2]+=qz;
  }
  st.vx=vx;st.vy=vy;st.vz=vz;st.x=bx;st.y=by;st.z=bz;st.t=t;st.first=false;
 }
 rd.setState(u.alive?.5:0,0);
 const pins=held?st.hold:st.free;
 for(const p of pins){const o=p.j*3;p.x=out[o]-ox;p.y=out[o+1]-oy;p.z=out[o+2]-oz;}
 rd.setPins(pins);
 /* (a frame's worth as a rule; a gap in the drawing, he out of sight, is caught up to four seconds of) */
 let n=Math.floor((t-st.clock)/SUB+1e-6);if(n>480){st.clock+=(n-480)*SUB;n=480;}
 if(n>0){rd.step(n*SUB);st.clock+=n*SUB;}
 /* His head only where a neck lets it lie. The falling body holds it by its length and its stays to his shoulders, which
    on the ground is enough; hung upright it went right over onto his pack. Against his trunk (pelvis to chest): forward,
    back and to a side half as far again as a man carries his head (ragdoll.ts NECK; a limp neck's range, EST), and
    stopped there, not thrown back. */
 {const N=RD.NECK||{flex:.61,ext:.7,side:.44},pe=J.pelvis*3,c=J.chest*3,h=J.head*3,l=J.lSh*3,r=J.rSh*3;
  let tx=P[c]-P[pe],ty=P[c+1]-P[pe+1],tz=P[c+2]-P[pe+2];const tl=Math.hypot(tx,ty,tz)||1;tx/=tl;ty/=tl;tz/=tl;
  const nx=P[h]-P[c],ny=P[h+1]-P[c+1],nz=P[h+2]-P[c+2],nl=Math.hypot(nx,ny,nz)||1e-6,d=(nx*tx+ny*ty+nz*tz)/nl;
  let px=nx/nl-tx*d,py=ny/nl-ty*d,pz=nz/nl-tz*d;const pl=Math.hypot(px,py,pz);
  if(pl>1e-5){
   px/=pl;py/=pl;pz/=pl;
   let sx=P[l]-P[r],sy=P[l+1]-P[r+1],sz=P[l+2]-P[r+2];const sl=Math.hypot(sx,sy,sz)||1;sx/=sl;sy/=sl;sz/=sl;
   const cf=px*(ty*sz-tz*sy)+py*(tz*sx-tx*sz)+pz*(tx*sy-ty*sx),cs=px*sx+py*sy+pz*sz;   // (how far forward the lean is, how far to his left)
   const fb=(cf>=0?N.flex:N.ext)*1.5,sd=N.side*1.5,lim=1/Math.sqrt(cf*cf/(fb*fb)+cs*cs/(sd*sd)+1e-9);
   if(Math.acos(Math.max(-1,Math.min(1,d)))>lim){
    const cl=Math.cos(lim),sn=Math.sin(lim),gx=P[c]+(tx*cl+px*sn)*nl,gy=P[c+1]+(ty*cl+py*sn)*nl,gz=P[c+2]+(tz*cl+pz*sn)*nl;
    const vx=(P[h]-Q[h])*.5,vy=(P[h+1]-Q[h+1])*.5,vz=(P[h+2]-Q[h+2])*.5;
    P[h]=gx;P[h+1]=gy;P[h+2]=gz;Q[h]=gx-vx;Q[h+1]=gy-vy;Q[h+2]=gz-vz;
   }
  }}
 for(let i=0;i<J.butt*3;i+=3)if(P[i]===P[i]&&P[i+1]===P[i+1]&&P[i+2]===P[i+2]){out[i]=P[i]+ox;out[i+1]=P[i+1]+oy;out[i+2]=P[i+2]+oz;}
 /* his weapon in its case down his left side, from his shoulder toward his hip, whatever his arms do */
 const ls=J.lSh*3,hi=J.lHi*3,b=J.butt*3,m=J.muzzle*3;
 let dx=out[hi]-out[ls],dy=out[hi+1]-out[ls+1],dz=out[hi+2]-out[ls+2];const dl=Math.hypot(dx,dy,dz)||1;dx/=dl;dy/=dl;dz/=dl;
 out[b]=out[ls]+dx*.08;out[b+1]=out[ls+1]+dy*.08;out[b+2]=out[ls+2]+dz*.08;out[m]=out[ls]+dx*.88;out[m+1]=out[ls+1]+dy*.88;out[m+2]=out[ls+2]+dz*.88;
 P[b]=Q[b]=out[b]-ox;P[b+1]=Q[b+1]=out[b+1]-oy;P[b+2]=Q[b+2]=out[b+2]-oz;P[m]=Q[m]=out[m]-ox;P[m+1]=Q[m+1]=out[m+1]-oy;P[m+2]=Q[m+2]=out[m+2]-oz;
}
/* An arm from its shoulder to where its hand is: the elbow where two bones of the arm's own lengths meet, out to his
   side and a little forward (sgn: 1 his left, -1 his right). */
const ARM=.262;
function elbow(out     ,sh        ,el        ,ha        ,sgn        ,F          )      {
 const s=sh*3,e=el*3,h=ha*3;
 let dx=out[h]-out[s],dy=out[h+1]-out[s+1],dz=out[h+2]-out[s+2],d=Math.hypot(dx,dy,dz)||1e-6;
 const far=2*ARM*.995;
 if(d>far){const k=far/d;out[h]=out[s]+dx*k;out[h+1]=out[s+1]+dy*k;out[h+2]=out[s+2]+dz*k;dx*=k;dy*=k;dz*=k;d=far;}
 dx/=d;dy/=d;dz/=d;
 /* the way his elbow goes: to his side, forward, a little down; square to the arm's own line */
 let ex=F[6]*sgn+F[3]*.6-F[9]*.3,ey=F[7]*sgn+F[4]*.6-F[10]*.3,ez=F[8]*sgn+F[5]*.6-F[11]*.3;
 const k=ex*dx+ey*dy+ez*dz;ex-=dx*k;ey-=dy*k;ez-=dz*k;const l=Math.hypot(ex,ey,ez)||1,r=Math.sqrt(Math.max(0,ARM*ARM-d*d/4))/l;
 out[e]=out[s]+dx*d/2+ex*r;out[e+1]=out[s+1]+dy*d/2+ey*r;out[e+2]=out[s+2]+dz*d/2+ez*r;
}
/* what the pose says of his head, for the man's drawing (gl-world.ts glAir): its pitch (rad up), or, for a man out of
   it, its own axes */
const HEADO={el:0,own:false,up:[0,0,1],fwd:[1,0,0]};GL.airHead=HEADO;
GL.airPose=function(u     ,out     ,x        ,y        ,f        )        {
 HEADO.el=0;HEADO.own=false;
 const Jm=u.jump,g=I.hAt(x,y)+(u.perchZ>0?u.perchZ:0),st=Jm.state,open=st==='CANOPY'||st==='HUNG'||Jm.stage>=2;
 const R=CN.RIGS[Jm.rig],isWing=!!R&&R.kind==='wing',limp=!u.alive||!!u.incapacitated;
 const AM=CinderSim.Simulation.airborneModel,hang=AM&&AM.hang||1.4;
 /* his lines' own line, from his harness to his canopy */
 let ax=0,ay=0,az=1,lines=false;
 if(open&&st!=='HUNG'){const cx=Jm.cx||0,cy=Jm.cy||0,cz=(Jm.cz||(R?R.len:8))-hang,l=Math.hypot(cx,cy,cz);if(l>.5){ax=cx/l;ay=cy/l;az=cz/l;lines=true;}}
 /* (Open sky 7.364) The way his body hangs is the battle's (paratroopers.ts swing: a pendulum under his risers, which
    lags his lines and swings through under them; in free fall, his back to the air's push). He is turned to it from
    upright the short way round, so his facing goes over with him. Where the battle keeps none (a seat's canopy): along
    his lines when a canopy holds him, else straight up. */
 let ux=0,uy=0,uz=1,own=false;
 if(st!=='HUNG'&&Jm.bz!=null&&(Jm.bx||Jm.by||Jm.bz)){ux=Jm.bx||0;uy=Jm.by||0;uz=Jm.bz;own=true;}
 else if(lines){ux=ax;uy=ay;uz=Math.max(.5,az);const n=Math.hypot(ux,uy,uz);ux/=n;uy/=n;uz/=n;}
 if(own){
  /* the turn that takes straight up to his up, about the level line square to both, given to his facing */
  const cf=Math.cos(f),sf=Math.sin(f),s=Math.hypot(ux,uy);
  let kx=-sf,ky=cf;if(s>1e-4){kx=-uy/s;ky=ux/s;}
  const kv=kx*cf+ky*sf;                                       // (k x facing is level-free: (0, 0, kx sf - ky cf))
  AX[0]=cf*uz+kx*kv*(1-uz);AX[1]=sf*uz+ky*kv*(1-uz);AX[2]=(kx*sf-ky*cf)*s;
  const d=AX[0]*ux+AX[1]*uy+AX[2]*uz;AX[0]-=ux*d;AX[1]-=uy*d;AX[2]-=uz*d;const l=Math.hypot(AX[0],AX[1],AX[2])||1;AX[0]/=l;AX[1]/=l;AX[2]/=l;
 }else square(ux,uy,uz,Math.cos(f),Math.sin(f),0,AX);
 const fx=AX[0],fy=AX[1],fz=AX[2],lx=fy*uz-fz*uy,ly=fz*ux-fx*uz,lz=fx*uy-fy*ux;   // his left: forward x up
 /* He hangs from his harness (the battle's point, AIR.hang over where his feet would be straight under it): upright he
    is turned about that; lying on the air, about his own middle. (ox, oy, oz): where his feet's own frame starts. */
 const flat=!open&&FREEK(Jm.kind),hx=x,hy=y,hz=g+hang;
 const ox=flat?x:hx-ux*hang,oy=flat?y:hy-uy*hang,oz=flat?g:hz-uz*hang;
 const P=(i        ,fw        ,lf        ,z        )      =>{out[i*3]=ox+fx*fw+lx*lf+ux*z;out[i*3+1]=oy+fy*fw+ly*lf+uy*z;out[i*3+2]=oz+fz*fw+lz*lf+uz*z;};
 let H=HUNG.get(u);if(!H){H={r:new Array(12).fill(0),sh:new Array(6).fill(0),wc:new Array(6).fill(0),f:new Array(12).fill(0),p:[0,0,0],flat:false,frame:0};HUNG.set(u,H);}
 H.frame=FRAME;H.flat=false;
 H.f[0]=ox;H.f[1]=oy;H.f[2]=oz;H.f[3]=fx;H.f[4]=fy;H.f[5]=fz;H.f[6]=lx;H.f[7]=ly;H.f[8]=lz;H.f[9]=ux;H.f[10]=uy;H.f[11]=uz;
 H.p[0]=x;H.p[1]=y;H.p[2]=g;
 /* his risers' tops: up his lines from his harness (webbing in the lines' pull lies along it, whatever way his body
    hangs), front and rear, left and right of him. A round that cannot be turned is slipped by a pair of them pulled
    down to his chest: the pair on the side he slips to (the battle's slip, along its heading). */
 const sl=lines&&!isWing&&R&&!(R.turn>0)&&!limp?clamp(Jm.sl||0,0,1)*clamp(Jm.arms==null?1:Jm.arms,0,1):0,sdx=Math.cos(Jm.hd||0),sdy=Math.sin(Jm.hd||0);
 square(ax,ay,az,fx,fy,fz,AX2);                                   // (his forward square to his lines; then his right)
 let k=0,pl0=0,pl1=0,pl2=0,pl3=0;
 for(const side of [1,-1])for(const fw of [1,-1]){
  const dx=AX2[0]*fw-AX2[3]*side,dy=AX2[1]*fw-AX2[4]*side,w=sl>0?Math.max(0,(dx*sdx+dy*sdy)/1.4142)*sl:0,len=.61-.42*w;
  if(k===0)pl0=w;else if(k===3)pl1=w;else if(k===6)pl2=w;else pl3=w;
  H.r[k++]=hx+ax*len+AX2[0]*fw*.07-AX2[3]*side*.19;H.r[k++]=hy+ay*len+AX2[1]*fw*.07-AX2[4]*side*.19;H.r[k++]=hz+az*len+AX2[2]*fw*.07-AX2[5]*side*.19;
 }
 if(flat){
  /* free fall: lying on the air, hips down, arms and legs spread and bent */
  P(J.pelvis,-.05,0,.02);P(J.chest,.42,0,.1);P(J.head,.68,0,.2);
  P(J.lSh,.44,.2,.1);P(J.rSh,.44,-.2,.1);P(J.lEl,.5,.47,.16);P(J.rEl,.5,-.47,.16);P(J.lHa,.78,.5,.2);P(J.rHa,.78,-.5,.2);
  P(J.lHi,-.07,.1,.02);P(J.rHi,-.07,-.1,.02);P(J.lKn,-.48,.2,.1);P(J.rKn,-.48,-.2,.1);P(J.lFo,-.72,.24,.44);P(J.rFo,-.72,-.24,.44);
  P(J.butt,.32,.27,.04);P(J.muzzle,-.55,.29,.04);
  H.flat=true;
 }else{
  /* upright: feet and knees together, a little bent, ready for the ground */
  P(J.pelvis,0,0,.95);P(J.lHi,0,.09,.91);P(J.rHi,0,-.09,.91);P(J.lKn,.1,.06,.52);P(J.rKn,.1,-.06,.52);P(J.lFo,.02,.05,.08);P(J.rFo,.02,-.05,.08);
  P(J.chest,0,0,1.42);P(J.lSh,0,.2,1.39);P(J.rSh,0,-.2,1.39);
  /* His arms and his head are where the battle has them in two movements of his (paratroopers.ts limbs): `arms` from
     his hands on his reserve, chin down, counting, to his hands up on his risers; `look` his head back to see his
     canopy. A wing's or a steerable round's toggles come down as he brakes and on the side he turns to. */
  const a=clamp(Jm.arms!=null?Jm.arms:(lines&&Jm.stage>=3)||st==='HUNG'?1:0,0,1),lk=clamp(Jm.look||0,0,1);
  const tog=isWing||(R&&R.turn>0),br=tog?clamp(Jm.br||0,0,1):0,tn=tog?clamp(Jm.tn||0,-1,1):0;
  const hk=(.09+(.03-.09)*a)+(-.08-.03)*lk,hzz=(1.6+(1.64-1.6)*a)+(1.6-1.64)*lk;
  P(J.head,hk,0,hzz);
  HEADO.el=-.5*(1-a)+1.05*lk;                                    // (his chin down while he counts; 60 degrees back to see his canopy)
  /* (In his hands 7.370) a man out of an aircraft's seat: his risers come down to the fittings on his harness (face-cam.ts
     harnessFit), and his hands go up them from there */
  const FC=GL.faceCam,FT=Jm.kind==='seat'&&FC&&FC.harnessFit?FC.harnessFit(out,u):null;
  for(const sgn of [1,-1]){
   const sh=sgn>0?J.lSh:J.rSh,el=sgn>0?J.lEl:J.rEl,ha=sgn>0?J.lHa:J.rHa,s3=sh*3,h3=ha*3;
   /* on his reserve; and on the riser he holds: the rear one for a toggle, else the front, or whichever he has pulled */
   P(ha,.24,sgn*.09,1.08);
   const q0=sgn>0?0:6,rear=tog||(sgn>0?pl1>pl0:pl3>pl2),q=q0+(rear?3:0),drop=.8*br+.45*Math.max(0,sgn>0?-tn:tn);
   const b3=FT?(sgn>0?0:3):-1,bx=FT?FT[b3]:out[s3],by=FT?FT[b3+1]:out[s3+1],bz=FT?FT[b3+2]:out[s3+2];
   const rx=bx+(H.r[q]-bx)*.8-ux*drop,ry=by+(H.r[q+1]-by)*.8-uy*drop,rz=bz+(H.r[q+2]-bz)*.8-uz*drop;
   out[h3]+=(rx-out[h3])*a;out[h3+1]+=(ry-out[h3+1])*a;out[h3+2]+=(rz-out[h3+2])*a;
   elbow(out,sh,el,ha,sgn,H.f);
  }
  /* his weapon in its case down his left side */
  P(J.butt,-.02,.25,1.3);P(J.muzzle,.02,.26,.5);
 }
 if(limp&&RD&&RD.Ragdoll){
  limpBody(u,out,f,hx,hy,hz,lines||st==='HUNG',hang);
  /* his head lies as his neck does (the drawing holds a living man's level): up his neck, forward square to his
     shoulders */
  const c=J.chest*3,h=J.head*3,l=J.lSh*3,r=J.rSh*3;
  let nx=out[h]-out[c],ny=out[h+1]-out[c+1],nz=out[h+2]-out[c+2],sx=out[l]-out[r],sy=out[l+1]-out[r+1],sz=out[l+2]-out[r+2];
  const nl=Math.hypot(nx,ny,nz),sl2=Math.hypot(sx,sy,sz);
  if(nl>1e-4&&sl2>1e-4){
   nx/=nl;ny/=nl;nz/=nl;sx/=sl2;sy/=sl2;sz/=sl2;
   const qx=ny*sz-nz*sy,qy=nz*sx-nx*sz,qz=nx*sy-ny*sx,ql=Math.hypot(qx,qy,qz);
   if(ql>1e-4){HEADO.up[0]=nx;HEADO.up[1]=ny;HEADO.up[2]=nz;HEADO.fwd[0]=qx/ql;HEADO.fwd[1]=qy/ql;HEADO.fwd[2]=qz/ql;HEADO.own=true;}
  }
 }else if(!limp)LIMP.delete(u);
 for(let q=0;q<3;q++){H.sh[q]=out[J.lSh*3+q];H.sh[3+q]=out[J.rSh*3+q];H.wc[q]=out[J.butt*3+q];H.wc[3+q]=out[J.muzzle*3+q];}
 /* (In his hands 7.370) an airman's risers are fixed to his harness, on the front of his shoulders (face-cam.ts harnessFit),
    wherever his body is now */
 if(Jm.kind==='seat'){const FC=GL.faceCam,Fp=FC&&FC.harnessFit?FC.harnessFit(out,u):null;if(Fp)for(let q=0;q<6;q++)H.sh[q]=Fp[q];}
 return g;
};
/* What hangs on him. In his own frame (H.f): the main's pack on his back, the reserve on his front, his weapon's case,
   and his pack under the reserve, or down on its line (straight down: it hangs by its weight), or on the ground. */
function harness(u     ,Jm     ,H     )      {
 /* (a man out of an aircraft's seat, ejection.ts: his canopy was packed in the seat's headbox; he has no pack on his
    back, no reserve, no weapon's case. (In his hands 7.370) His torso harness is drawn with him, as he is drawn: face-cam.ts
    harnessOn, from gl-world.ts glAir) */
 if(Jm.kind==='seat')return;
 const F=H.f,x=F[0],y=F[1],g=F[2],fx=F[3],fy=F[4],fz=F[5],lx=F[6],ly=F[7],lz=F[8],ux=F[9],uy=F[10],uz=F[11];
 const at=(fw        ,lf        ,z        ,ha        ,hb        ,hu        ,col          )      =>obox(x+fx*fw+lx*lf+ux*z,y+fy*fw+ly*lf+uy*z,g+fz*fw+lz*lf+uz*z,fx,fy,fz,lx,ly,lz,ux,uy,uz,ha,hb,hu,col);
 if(H.flat){at(.2,0,.17,.24,.17,.07,WEB);return;}                 // free fall: his rig on his back
 at(-.19,0,1.22,.07,.17,.25,WEB);                                  // the main's pack
 at(.2,0,1.07,.08,.15,.1,[.33,.36,.27]);                           // the reserve,
 at(.26,-.11,1.08,.03,.035,.03,[.7,.13,.1]);                       // and its handle, red, to his right hand
 /* his weapon's case, along the weapon */
 {const W=H.wc,dx=W[3]-W[0],dy=W[4]-W[1],dz=W[5]-W[2],l=Math.hypot(dx,dy,dz)||1;
  obox((W[0]+W[3])/2,(W[1]+W[4])/2,(W[2]+W[5])/2,fx,fy,fz,lx,ly,lz,dx/l,dy/l,dz/l,.07,.035,l/2+.06,[.27,.29,.21]);}
 if(Jm.pack>0){
  const pk=[.31,.34,.25];
  if(!Jm.lowered){at(.24,0,.66,.1,.16,.21,pk);at(.36,0,.62,.03,.12,.13,[.35,.38,.28]);}      // under the reserve, its pocket outward
  else{
   /* (Open sky 7.364) where the battle has it on its line (paratroopers.ts packStep: it falls the line's length, is
      brought up by it, swings under him and is on the ground before he is): hanging along the line while that is taut,
      lying on the ground with the line slack after */
   const AIR=CinderSim.Simulation.airborneModel,ln=AIR?AIR.lowerLine:4.6,hx=x+ux*.95,hy=y+uy*.95,hz=g+uz*.95,K=Jm.pk,B=H.p||F;
   let qx=hx,qy=hy,qz=Math.max(I.hAt(hx,hy)+.24,hz-.95-ln),taut=true;
   if(K){qx=B[0]+K[0];qy=B[1]+K[1];qz=B[2]+K[2];taut=K[3]>0;}
   let wx=hx-qx,wy=hy-qy,wz=hz-qz;const wl=Math.hypot(wx,wy,wz)||1;wx/=wl;wy/=wl;wz/=wl;
   if(taut){square(wx,wy,wz,fx,fy,fz,AX2);obox(qx,qy,qz,AX2[0],AX2[1],AX2[2],AX2[3],AX2[4],AX2[5],wx,wy,wz,.11,.17,.24,pk);}
   else obox(qx,qy,qz,fx,fy,0,-fy,fx,0,0,0,1,.11,.17,.24,pk);
   airIs(0,0,0);
   if(taut||!Jm.packDown)cord(hx+fx*.14,hy+fy*.14,hz,qx+(taut?wx*.24:0),qy+(taut?wy*.24:0),qz+(taut?wz*.24:.24),taut?0:ln,.8,.025);
   else{
    /* (the pack down and its line slack: straight down from him to the ground, the rest of it lying to the pack) */
    const sx=hx+fx*.14,sy=hy+fy*.14,sz=I.hAt(sx,sy)+.03;
    line(sx,sy,hz,sx,sy,sz,LINEC[0],LINEC[1],LINEC[2],.8,.025);line(sx,sy,sz,qx,qy,qz+.24,LINEC[0],LINEC[1],LINEC[2],.8,.025);
   }
  }
 }
}

/* ---- the frame ---------------------------------------------------------------------------------------------------------- */
const DROGUE={id:'drogue',Dp:1.1,D0:1.38,gores:8,tint:[.86,.84,.78]};
/* (Long way down) a free-fall rig's pilot chute (zero-porosity, black: about a metre across) and its bridle's length
   (m); a reserve's cloth (white: what is drawn of it is from its rig's area, canopies.ts res); a platform's deck and
   the honeycomb on it (aluminium, kraft paper) */
const PILOT={id:'pilot',Dp:.9,D0:1.0,gores:6,tint:[.1,.1,.09],bridle:2.6};
const RESV=new Map            ();
const resOf=(S0        )     =>{let r=RESV.get(S0);if(!r){const D0=Math.sqrt(4*S0/Math.PI);r={id:'res',Dp:.7*D0,D0,gores:20,tint:[.88,.88,.84]};RESV.set(S0,r);}return r;};
const DECK=[.56,.57,.55],HONEY=[.72,.6,.42];
const FREEK=(k     )         =>k==='halo'||k==='haho';
/* (Long way down) a vehicle's platform: the deck, the honeycomb stacked on it under the vehicle's ends (crushed by what
   it took at the landing), and in the air the slings from its sides to where the cluster's risers meet. The vehicle on
   it is the battle's own, drawn standing on the honeycomb (gl-world.ts: a hull over the ground by floatZ). */
function deck(x        ,y        ,zb        ,l        ,w        ,yaw        ,crushed        ,cx        ,cy        ,cz        )      {
 const H=CinderSim.Simulation.airborneModel.heavy.platform,c=Math.cos(yaw),s=Math.sin(yaw),dk=H.deck,hh=Math.max(.05,H.honeyH-crushed);
 obox(x,y,zb+dk/2,c,s,0,-s,c,0,0,0,1,l/2,w/2,dk/2,DECK);
 for(const a of [-.3,.3])for(const b of [-.28,.28])obox(x+c*a*l-s*b*w,y+s*a*l+c*b*w,zb+dk+hh/2,c,s,0,-s,c,0,0,0,1,l*.13,w*.17,hh/2,HONEY);
 if(cz===cz)for(const [a,b] of [[-.42,-1],[.42,-1],[.42,1],[-.42,1]]){const lx=a*l,ly=b*w/2;line(x+c*lx-s*ly,y+s*lx+c*ly,zb+dk,cx,cy,cz,.3,.3,.26,.85,.05);}
}
function build(sim     )      {
 nv=0;ni=0;nl=0;FRAME++;FX.stats.canopies=0;
 const state=sim.airborne;if(!state)return;
 const TW=window.CinderTween,P=I.POV,e=P.on?(I.RT&&I.RT.eye||P.eye):null,t=sim.time||0;
 /* how much of a thing is drawn: by how far it is from the eye; on the map by the map's own scale */
 const flat=e?-1:(typeof scale==='function'&&scale()>=FX.mapNear?1:.5);
 const lodOf=(x        ,y        ,z        )        =>{if(!e)return flat;const d=Math.hypot(x-e.x,y-e.y,z-e.z);return d>FX.far?0:d>FX.near?.5:1;};
 let high=0;
 for(const u of sim.units){
  const Jm=u.jump;if(!Jm||!Jm.rig||u.editorRemoved)continue;
  if(u.inAir&&u.perchZ>high)high=u.perchZ;
  const R=CN.RIGS[Jm.rig];if(!R)continue;
  /* (Long way down) a man past the battle's edge is held at it by the battle and drawn where he is (J.ox, J.oy): his
     canopy only, far off, his body not (gl-world.ts glAir) */
  const ox=Jm.ox||0,oy=Jm.oy||0,away=ox*ox+oy*oy>4,x=(TW?TW.x(u):u.x)+ox,y=(TW?TW.y(u):u.y)+oy;
  if(u.inAir){
   const g=I.hAt(x,y)+(u.perchZ>0?u.perchZ:0),lod=lodOf(x,y,g);
   const H=away?null:HUNG.get(u),live=H&&FRAME-H.frame<=2?H:null,ris=live?live.r:null;
   if(live&&lod>=1)harness(u,Jm,live);
   if(Jm.state==='HUNG'){
    /* the canopy over the tree's crown (or let fall on the roof beside him); his lines up to it */
    const c=Jm.can;
    if(c){laid(u.id+':'+Math.round(c.x)+':'+Math.round(c.y),c.x,c.y,R,c.wire?{top:c.z,r:.35,hc:.25}:c.tree,sim);if(c.tree!=null)for(let q=0;q<4;q++)line(ris?ris[q*3]:x,ris?ris[q*3+1]:y,ris?ris[q*3+2]:g+2,c.x+(q-1.5)*.5,c.y+((q*7)%3-1)*.5,(c.z||g+3)-.4,LINEC[0],LINEC[1],LINEC[2],.6,.012);}
    continue;
   }
   const px=ris?(ris[0]+ris[3]+ris[6]+ris[9])/4:x,py=ris?(ris[1]+ris[4]+ris[7]+ris[10])/4:y,pz=ris?(ris[2]+ris[5]+ris[8]+ris[11])/4:g+2;
   if(!(Jm.stage>=2||Jm.state==='CANOPY')){
    /* a static line at work: from the anchor cable in the aircraft, the line, the bag at its end, and out of the bag
       toward the man his canopy and then its lines, as far as he has fallen away */
    if(Jm.stage===1&&!FREEK(Jm.kind)&&lod>=1&&live){
     const ac=(state.aircraft||[]).find((a     )=>a.id===Jm.from),AIR=CinderSim.Simulation.airborneModel;
     if(ac&&AIR){
      const a=ac.angle||0,F=live.f,bx=F[0]-F[3]*.2+F[9]*1.35,by=F[1]-F[4]*.2+F[10]*1.35,bz=F[2]-F[5]*.2+F[11]*1.35;
      const ax=ac.x-Math.cos(a)*AIR.door.back,ay=ac.y-Math.sin(a)*AIR.door.back,az=ac.z-AIR.door.down+1.9;
      let wx=ax-bx,wy=ay-by,wz=az-bz;const dd=Math.hypot(wx,wy,wz)||1;wx/=dd;wy/=dd;wz/=dd;
      const sl=Math.min(4.6,dd),rest=dd-sl,ln=Math.min(rest,R.len-1.2),cn=rest-ln;
      if(dd<60){
       for(let q=-1;q<=1;q++)line(bx+q*.05,by,bz,bx+wx*ln,by+wy*ln,bz+wz*ln,LINEC[0],LINEC[1],LINEC[2],.7,.012);
       square(wx,wy,wz,0,0,1,AX);
       const tn=tintOf(R);
       if(cn>.05)obox(bx+wx*(ln+cn/2),by+wy*(ln+cn/2),bz+wz*(ln+cn/2),AX[0],AX[1],AX[2],AX[3],AX[4],AX[5],wx,wy,wz,.11,.11,cn/2,tn);
       obox(bx+wx*rest,by+wy*rest,bz+wz*rest,AX[0],AX[1],AX[2],AX[3],AX[4],AX[5],wx,wy,wz,.13,.2,.24,WEB);
       line(bx+wx*rest,by+wy*rest,bz+wz*rest,ax,ay,az,.82,.72,.2,.95,.02);
      }
     }
    }
    /* (Long way down) a free-fall rig's pilot chute out of its pouch: on its bridle it drags the bag off his back, and
       the bag his lines as it goes (the bag where the flight has the canopy, the pilot chute a bridle beyond it) */
    if(FREEK(Jm.kind)&&Jm.stage===1&&lod>0){
     /* out of the pack on his back, where his risers still are: lying on the air it faces up, upright it is behind his
        shoulders. (From the risers' tops, two metres up his frame, the bag a metre and a half over his feet lay below
        them, and the bridle and its pilot chute were drawn straight down through him.) */
     const F=live?live.f:null,fw=F?(live.flat?.2:-.19):0,up=F?(live.flat?.24:1.22):2;
     const kx=F?F[0]+F[3]*fw+F[9]*up:x,ky=F?F[1]+F[4]*fw+F[10]*up:y,kz=F?F[2]+F[5]*fw+F[11]*up:g+up;
     const bx=x+(Jm.cx||0),by=y+(Jm.cy||0),bz=g+(Jm.cz||0);let wx=bx-kx,wy=by-ky,wz=bz-kz;const dd=Math.hypot(wx,wy,wz);
     if(dd>.05){wx/=dd;wy/=dd;wz/=dd;}else{wx=0;wy=0;wz=1;}
     if(lod>=1){
      const lx=F?F[6]:0,ly=F?F[7]:1,lz=F?F[8]:0;
      for(let q=0;q<4;q++){const s=(q-1.5)*.06;line(kx+lx*s,ky+ly*s,kz+lz*s,bx,by,bz,LINEC[0],LINEC[1],LINEC[2],.7,.012);}
      square(wx,wy,wz,F?F[3]:1,F?F[4]:0,F?F[5]:0,AX);obox(bx,by,bz,AX[0],AX[1],AX[2],AX[3],AX[4],AX[5],wx,wy,wz,.17,.11,.22,tintOf(R));
     }
     const L=PILOT.bridle;line(bx,by,bz,bx+wx*L,by+wy*L,bz+wz*L,WEB[0],WEB[1],WEB[2],1,.025);
     round('p'+u.id,bx+wx*L,by+wy*L,bz+wz*L,wx,wy,wz,1.1,PILOT,1,0,t,null,lod>=1?.5:0);
    }
    /* nothing out of its bag yet: a drogue rig's drogue streams above him */
    if(R.drogue>0&&!FREEK(Jm.kind)&&lod>0&&t-(Jm.left||t)>.6)round('d'+u.id,px,py,pz-.5,0,0,1,3.4,DROGUE,1,0,t,null,lod>=1?.5:0);
    continue;
   }
   let ux=x+(Jm.cx||0)-px,uy=y+(Jm.cy||0)-py,uz=g+(Jm.cz||R.len)-pz,len=Math.hypot(ux,uy,uz)||1;ux/=len;uy/=len;uz/=len;
   const fill=Jm.fill==null?1:Jm.fill;
   if(R.kind==='wing')wing(u.id,px,py,pz,ux,uy,uz,Math.max(2,len),R,fill,Jm.hd||0,Jm.br||0,ris,lod);
   else{
    /* (Open sky 7.364) a round that cannot be turned lies over him as he faces (its heading is only the way he slips
       it); and its lines have slack when the battle has it nearer his harness than they are long */
    const AM=CinderSim.Simulation.airborneModel,hg=AM&&AM.hang||1.4,far=Math.hypot(Jm.cx||0,Jm.cy||0,(Jm.cz||R.len)-hg);
    round(u.id,px,py,pz,ux,uy,uz,Math.max(2,len),R,fill,R.turn>0||Jm.face==null?Jm.hd||0:Jm.face,t,ris,lod,Jm.cutL||null,Math.max(0,R.len-far),Jm.rw||null);
   }
   /* (Long way down) a free-fall rig's pilot chute, on top of the canopy where its kill line has pulled it down */
   if(FREEK(Jm.kind)&&lod>=1){const L2=Math.max(2,len)+.3;round('p'+u.id,px+ux*L2,py+uy*L2,pz+uz*L2,ux,uy,uz,.6,PILOT,.3,0,t,null,.5);}
   /* (Long way down) his reserve, out: from his chest and up beside the main (if the main is still with him) */
   if(Jm.res!=null&&Jm.res>=0&&R.res&&typeof R.res==='object'&&lod>0){
    const RR=resOf(R.res.S0),hx=Math.cos(Jm.hd||0),hy=Math.sin(Jm.hd||0);
    let ax=ux*.82+hx*.57,ay=uy*.82+hy*.57,az=uz*.82;const al=Math.hypot(ax,ay,az)||1;ax/=al;ay/=al;az/=al;
    round('r'+u.id,px,py,pz-.35,ax,ay,az,Math.max(1.5,RR.D0*.85*Math.min(1,.3+Jm.res)),RR,Math.max(.05,Jm.res),0,t,null,lod);
   }
   /* his risers: webbing from each shoulder to its two tops; (Long way down) twisted, they wind together above his head
      in a knot of turns before they part for the canopy */
   const tw=Math.abs(Jm.tw||0);
   if(live&&lod>=1&&tw>.25){
    const kx=(live.sh[0]+live.sh[3])/2+ux*.5,ky=(live.sh[1]+live.sh[4])/2+uy*.5,kz=(live.sh[2]+live.sh[5])/2+uz*.5;
    for(let q=0;q<4;q++){const s=q<2?0:3;line(live.sh[s],live.sh[s+1],live.sh[s+2],kx,ky,kz,WEB[0],WEB[1],WEB[2],1,.044);line(kx,ky,kz,ris [q*3],ris [q*3+1],ris [q*3+2],WEB[0],WEB[1],WEB[2],1,.044);}
    square(ux,uy,uz,0,0,1,AX);
    const turns=Math.min(12,Math.round(tw*4));
    for(let k=0;k<turns;k++){const a0=k*1.7,a1=a0+1.7,z0=k*.05,z1=z0+.05,r=.05;
     line(kx+ux*(z0-.3)+(AX[0]*Math.cos(a0)+AX[3]*Math.sin(a0))*r,ky+uy*(z0-.3)+(AX[1]*Math.cos(a0)+AX[4]*Math.sin(a0))*r,kz+uz*(z0-.3)+(AX[2]*Math.cos(a0)+AX[5]*Math.sin(a0))*r,
      kx+ux*(z1-.3)+(AX[0]*Math.cos(a1)+AX[3]*Math.sin(a1))*r,ky+uy*(z1-.3)+(AX[1]*Math.cos(a1)+AX[4]*Math.sin(a1))*r,kz+uz*(z1-.3)+(AX[2]*Math.cos(a1)+AX[5]*Math.sin(a1))*r,WEB[0],WEB[1],WEB[2],1,.03);}
   }
   else if(live&&lod>=1)for(let q=0;q<4;q++){const s=q<2?0:3;line(live.sh[s],live.sh[s+1],live.sh[s+2],ris [q*3],ris [q*3+1],ris [q*3+2],WEB[0],WEB[1],WEB[2],1,.044);}
  }else if(Jm.can&&Jm.state==='DOWN'){
   const c=Jm.can,g=I.hAt(x,y);
   if(c.up){
    /* full of wind on its edge: its mouth toward him, its lines along the ground to his shoulders */
    let ux=c.x-x,uy=c.y-y,uz=.28*Math.hypot(ux,uy),len=Math.hypot(ux,uy,uz)||1;ux/=len;uy/=len;uz/=len;
    if(R.kind==='wing')wing(u.id,x,y,g+.4,ux,uy,uz,R.len,R,.8,Math.atan2(uy,ux),0,null,lodOf(x,y,g));
    else round(u.id,x,y,g+.4,ux,uy,uz,R.len,R,.62,0,t,null,lodOf(x,y,g));
   }else{
    laid(u.id+':'+Math.round(c.x)+':'+Math.round(c.y),c.x,c.y,R,c.wire?{top:c.z,r:.35,hc:.25}:c.tree,sim);
    if(!Jm.free&&!c.wire&&(c.tree==null||c.tree<0))for(let q=-1;q<=1;q+=2)line(x,y,g+.35,c.x+q*.8,c.y-q*.6,I.hAt(c.x,c.y)+.15,LINEC[0],LINEC[1],LINEC[2],.5,.012);
   }
  }
 }
 for(const r of state.loads||[]){
  const R=CN.RIGS[r.rig];if(!R)continue;
  /* (Long way down) a platform down: its deck under the vehicle the battle now has standing on it */
  if(r.state==='DOWN'){if(r.platform)deck(r.x,r.y,I.hAt(r.x,r.y),r.l,r.w,r.hd||0,(r.land&&r.land.stroke)||0,NaN,NaN,NaN);continue;}
  const lx=r.x,ly=r.y,lz=r.z+r.h/2+1.2,lod=lodOf(lx,ly,lz);
  if(r.platform)deck(r.x,r.y,r.z-r.h/2,r.l,r.w,r.hd||0,0,lx,ly,lz);else crate(r.x,r.y,r.z,r.l,r.w,r.h,r.hd||0,lx,ly,lz);
  if(r.stage>=2){
   let ux=r.cx||0,uy=r.cy||0,uz=(r.cz||R.len)-r.h/2-1.2,len=Math.hypot(ux,uy,uz)||1;ux/=len;uy/=len;uz/=len;
   const n=r.platform?r.platform.n:1,fill=r.fill==null?1:r.fill,L0=Math.max(2,len);
   if(n<=1)round(r.id,lx,ly,lz,ux,uy,uz,L0,R,fill,0,t,null,lod);
   else{
    /* (Long way down) a cluster: its canopies on risers from the one link, each leaning off the common axis until its
       skirt meets its neighbours' (the circle through their middles is a canopy's breadth from each to the next) */
    const Rp=R.Dp/2*Math.max(.3,fill),tilt=Math.min(.6,Math.atan2(Rp/Math.sin(Math.PI/n),L0)),ct=Math.cos(tilt),st=Math.sin(tilt);
    square(ux,uy,uz,0,0,1,AX);
    for(let k=0;k<n;k++){const a=k*2*Math.PI/n+.4,ca=Math.cos(a),sa=Math.sin(a),ox=AX[0]*ca+AX[3]*sa,oy=AX[1]*ca+AX[4]*sa,oz=AX[2]*ca+AX[5]*sa;
     round(r.id+':'+k,lx,ly,lz,ux*ct+ox*st,uy*ct+oy*st,uz*ct+oz*st,L0,R,fill,0,t,null,lod);}
   }
  }
 }
 for(const d of state.decks||[])deck(d.x,d.y,I.hAt(d.x,d.y),d.l,d.w,d.hd||0,d.crushed||0,NaN,NaN,NaN);
 for(const c of state.cloth||[]){const R=CN.RIGS[c.rig];if(R)laid(c.id+':'+Math.round(c.x)+':'+Math.round(c.y),c.x,c.y,R,c.tree,sim);}
 /* the free camera may go as high as the highest of them, and a little over (free-cam.ts F.top) */
 for(const a of state.aircraft||[]){const hz=(a.z||0)-I.hAt(clamp(a.x,0,sim.map.w),clamp(a.y,0,sim.map.h));if(a.remaining>0&&hz>high)high=hz;}
 if(window.CinderFreeCam&&window.CinderFreeCam.state)window.CinderFreeCam.state.top=high>600?high+300:0;
 if(FRAME%120===0)for(const [k,s] of CLOTH)if(FRAME-s.frame>4)CLOTH.delete(k);
 FX.stats.verts=nv;FX.stats.lines=nl/2;
}

let vao     =null,vb     =null,ib     =null,lvao     =null,lvb     =null;
function buffers()      {
 vao=gl.createVertexArray();gl.bindVertexArray(vao);
 vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,40,0);
 gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,40,12);
 gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.FLOAT,false,40,24);
 ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);
 lvao=gl.createVertexArray();gl.bindVertexArray(lvao);
 lvb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,lvb);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,40,0);
 gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,40,12);
 gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.FLOAT,false,40,24);
 gl.bindVertexArray(null);
}
/* On the map (a parallel view from above) a canopy is over everything under it, and may be higher than the view's depth
   holds: its depth is squeezed to the front, the canopies still in their own order (as the aircraft's, battle-air.ts). */
function infront(M     )              {const o=new Float32Array(M),k=.005;o[2]*=k;o[6]*=k;o[10]*=k;o[14]=o[14]*k-.94;return o;}
function pass()      {
 const sim=window.sim;
 if(!FX.on||!sim||!sim.airborne||!GL.active)return;
 const S=sim.airborne;
 if(!(S.jumpers&&S.jumpers.length)&&!(S.loads&&S.loads.length)&&!(S.cloth&&S.cloth.length)&&!(S.decks&&S.decks.length))return;
 const t0=performance.now();
 build(sim);
 if(!ni&&!nl)return;
 if(!vao)buffers();
 gl.useProgram(prog.p);I.setCommon(prog,true);
 if(prog.u.uThrough)gl.uniform1f(prog.u.uThrough,FX.through);
 if(prog.u.uLine)gl.uniform1f(prog.u.uLine,0);
 if(prog.u.uHalfH)gl.uniform1f(prog.u.uHalfH,gl.getParameter(gl.VIEWPORT)[3]/2);
 if(!I.POV.on)gl.uniformMatrix4fv(prog.u.uMVP,false,infront(I.MVP));
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true);
 const cull=gl.isEnabled(gl.CULL_FACE);if(cull)gl.disable(gl.CULL_FACE);
 if(ni){
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,V.subarray(0,nv*10),gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,IX.subarray(0,ni),gl.DYNAMIC_DRAW);
  gl.drawElements(gl.TRIANGLES,ni,gl.UNSIGNED_INT,0);
 }
 if(nl){
  if(prog.u.uLine)gl.uniform1f(prog.u.uLine,1);
  gl.bindVertexArray(lvao);
  gl.bindBuffer(gl.ARRAY_BUFFER,lvb);gl.bufferData(gl.ARRAY_BUFFER,LN.subarray(0,nl*10),gl.DYNAMIC_DRAW);
  gl.drawArrays(gl.LINES,0,nl);
 }
 gl.bindVertexArray(null);
 if(cull)gl.enable(gl.CULL_FACE);
 if(!I.POV.on)gl.uniformMatrix4fv(prog.u.uMVP,false,I.MVP);
 FX.stats.ms=performance.now()-t0;
}
GL.scene.add('opaque',pass,'canopies');
window.CinderCanopyFX=FX;
})();
