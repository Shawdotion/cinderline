/* GENERATED from src/gl-lorries.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The lorries' looks (Built to carry): every load carrier drawn from its build sheet (lorry.ts), so what is seen is what
   the battle holds: the wheels where the body has them (each tyre of a twin pair its own), the frame and its rails, the
   axles on their leaf springs, the shafts, the tanks, the batteries and the exhaust where the sheet puts them; the cab as
   its kind is built (forward control over the front axle, a bonnet and wings ahead of it, a crew cab with its second
   row); the body as the lorry is for (drop sides, a headboard, a tailgate and a canvas tilt on its hoops, rolled up at
   the back; a refueller's barrel with its domes, walkway and pump cabinet; a crash tender's lockers, monitor and lamp
   bar; a low-loader's planked deck, beavertail and ramps). Drawing only: the battle's parts are in the sheet.

   Registered as GL.lorryLook and called from gl-world.js for a lorry three pixels a metre and more (the boxes below
   that), in its level frame and carried through its body's attitude like every other part (the kit, GL.vk). Three levels
   of detail by how near it is: from three pixels a metre the shapes; from nine the mirrors, steps, lamps, springs, hoops
   and the wheels' faces; from twenty-two the tyres' tread, the wheel nuts, wipers, ropes and the deck's planks. */
(function(){
'use strict';
const GL=window.CinderGL;
if(!GL||!GL.vk)return;
const K=GL.vk,C=K.C,col=K.col;
const shade=(c     ,k     )=>C.shadePacked(c,k);
const T12=Math.tan(Math.PI/12),T6=Math.tan(Math.PI/6),T8=Math.tan(Math.PI/8);

/* ---- the kit ------------------------------------------------------------------------------------------------------ */

/* a box of the lorry: its middle (lx, ly) and its foot z0 in the lorry's frame, its length, breadth and height */
function box(D     ,lx     ,ly     ,z0     ,w     ,d     ,h     ,c     ){const [x,y]=K.toWorld(D.T,lx,ly,D.a);K.box(x,y,D.g+z0,w,d,h,K.quatYaw(D.a),c);}
/* the same pitched about its middle by p (its top leaning back, toward the tail, for p > 0) */
function boxP(D     ,lx     ,ly     ,zc     ,w     ,d     ,h     ,p     ,c     ){const [x,y]=K.toWorld(D.T,lx,ly,D.a);K.box(x,y,D.g+zc-h/2,w,d,h,K.wheelQ(D.a,-p),c);}
/* the same rolled about the lorry's length by r (its top leaning to the right for r < 0) */
const RQ=[0,0,0,1];
function rollQ(a     ,r     ){const sz=Math.sin(a/2),cz=Math.cos(a/2),sx=Math.sin(r/2),cx=Math.cos(r/2);RQ[0]=cz*sx;RQ[1]=sz*sx;RQ[2]=sz*cx;RQ[3]=cz*cx;return RQ;}
function boxR(D     ,lx     ,ly     ,zc     ,w     ,d     ,h     ,r     ,c     ){const [x,y]=K.toWorld(D.T,lx,ly,D.a);K.box(x,y,D.g+zc-h/2,w,d,h,rollQ(D.a,r),c);}
/* a rod between two points of the lorry */
function rod(D     ,A     ,B     ,w     ,c     ,f      ){const [ax,ay]=K.toWorld(D.T,A[0],A[1],D.a),[bx,by]=K.toWorld(D.T,B[0],B[1],D.a);K.seg(ax,ay,D.g+A[2],bx,by,D.g+B[2],w,1,c,f==null?K.SEG_SHADED:f);}
/* a symmetric section at x: `half` is the right side's points [y, z] from the bottom up, mirrored down the left */
function sym(x     ,half     ){const r=half.map(([y,z]     )=>[x,y,z]);for(let i=half.length-1;i>=0;i--)r.push([x,-half[i][0],half[i][1]]);return r;}
function solid(D     ,stations     ,c     ){K.loft(D.T,D.a,D.g,stations.map(([x,h]     )=>sym(x,h)),c);}
/* a cylinder along the lorry (an air tank, a silencer, a barrel): n sides, its section an ellipse ry by rz */
function cylX(D     ,x0     ,x1     ,y     ,z     ,ry     ,rz     ,n     ,c     ,dish      ){
 const ring=(x     ,k     )=>{const r=[];for(let i=0;i<n;i++){const t=(i+.5)/n*2*Math.PI;r.push([x,y+Math.cos(t)*ry*k,z+Math.sin(t)*rz*k]);}return r;};
 const S=dish?[ring(x0,.86),ring(x0+dish,1),ring(x1-dish,1),ring(x1,.86)]:[ring(x0,1),ring(x1,1)];
 K.loft(D.T,D.a,D.g,S,c);
}
/* a cylinder across the lorry, or standing (an octagonal prism from boxes turned about its axis): across, its axis along
   the lorry's breadth (a wheel's), the boxes turned about it; standing, about the upright */
function cylY(D     ,lx     ,ly     ,zc     ,r     ,len     ,c     ,yaw     ,n      ){
 const [x,y]=K.toWorld(D.T,lx,ly,D.a),a=r*.975,k=n||6,th=2*a*(k===6?T12:T6);
 for(let i=0;i<k;i++)K.box(x,y,D.g+zc-th/2,2*a,len,th,K.wheelQ(yaw==null?D.a:yaw,i*Math.PI/k),c);
}
function cylZ(D     ,lx     ,ly     ,z0     ,r     ,h     ,c     ){const [x,y]=K.toWorld(D.T,lx,ly,D.a),a=r*.96,th=2*a*T8;for(let i=0;i<4;i++)K.box(x,y,D.g+z0,2*a,th,h,K.quatYaw(D.a+i*Math.PI/4),c);}
/* a flat panel through four points of the lorry, turned to face away from R (a point inside what it covers) */
function quad(D     ,p0     ,p1     ,p2     ,p3     ,R     ,c     ){
 const P=(q     )=>K.P(D.T,D.a,D.g,q[0],q[1],q[2]),A=P(p0),B=P(p1),Cc=P(p2),E=P(p3),Rw=P(R);
 K.tri(A,B,Cc,Rw,c);K.tri(A,Cc,E,Rw,c);
}
/* a lamp: its housing and its lens, lit or dark */
function lamp(D     ,lx     ,ly     ,z     ,lens     ,glow     ,size     ){
 const s=size||1;box(D,lx,ly,z,.1*s,.2*s,.16*s,D.C.steel);
 const [x,y]=K.toWorld(D.T,lx+.055*s,ly,D.a);K.glow(x,y,D.g+z+.08*s,.05*s,glow?lens:D.C.lensOff,1);
}

/* ---- the wheels ---------------------------------------------------------------------------------------------------- */

/* A tyre on its rim, round and turning: the tyre a twelve-sided solid of six bars (as gl-world.js glWheel), near enough the
   tread's lugs in a chevron that turns with it; on its outer face (`face`, the side it looks out to) the rim's disc with
   its hand holes, the hub and its nuts. lx, ly: its middle in the lorry's frame; yaw the wheel's heading (the lorry's
   and its steer); spin how far it has rolled. */
function tyre(D     ,lx     ,ly     ,z     ,yaw     ,spin     ,r     ,tw     ,face     ){
 const C0=D.C,[x,y]=K.toWorld(D.T,lx,ly,D.a),g=D.g,lod=D.lod;
 if(lod>=1){const a=r*.983,th=2*a*T12;for(let k=0;k<6;k++)K.box(x,y,g+z-th/2,2*a,tw,th,K.wheelQ(yaw,spin+k*Math.PI/6),C0.rubber);}
 else{const a=r*.95,th=2*a*T6;for(let k=0;k<6;k+=2)K.box(x,y,g+z-th/2,2*a,tw,th,K.wheelQ(yaw,spin+k*Math.PI/6),C0.rubber);}
 const c=Math.cos(yaw),s=Math.sin(yaw);
 if(lod>=2){
  /* the tread: lugs a fifth of a metre apart round it, alternately left and right of the middle (a cross-country chevron) */
  const N=Math.max(14,Math.round(2*Math.PI*r/.2));
  for(let i=0;i<N;i++){const ph=spin+i*2*Math.PI/N,fw=r*Math.sin(ph),up=r*Math.cos(ph),off=(i%2?1:-1)*tw*.2;
   K.box(x+c*fw-s*off,y+s*fw+c*off,g+z+up-.022,.075,tw*.52,.044,K.wheelQ(yaw,ph),C0.lug);}
 }
 if(!face||lod<1)return;
 const ox=-s*face,oy=c*face,f=tw/2;
 /* the rim's disc, dished a little inside the tyre's wall, painted as the lorry is */
 const ra=r*.6,rt=2*ra*T12;
 for(let k=0;k<6;k++)K.box(x+ox*(f-.015),y+oy*(f-.015),g+z-rt/2,2*ra,.03,rt,K.wheelQ(yaw,spin+k*Math.PI/6),C0.rim);
 if(lod>=2)for(let k=0;k<6;k++){const ph=spin+k*Math.PI/3+.26,fw=r*.42*Math.sin(ph),up=r*.42*Math.cos(ph);
  K.box(x+c*fw+ox*f,y+s*fw+oy*f,g+z+up-.04,.08,.02,.08,K.wheelQ(yaw,ph),C0.hole);}
 const rh=r*.25,ht=2*rh*T6;
 for(let k=0;k<6;k+=2)K.box(x+ox*(f+.02),y+oy*(f+.02),g+z-ht/2,2*rh,.06,ht,K.wheelQ(yaw,spin+k*Math.PI/6),C0.hub);
 if(lod>=2)for(let k=0;k<8;k++){const ph=spin+k*Math.PI/4,fw=r*.19*Math.sin(ph),up=r*.19*Math.cos(ph);
  K.box(x+c*fw+ox*(f+.055),y+s*fw+oy*(f+.055),g+z+up-.016,.032,.03,.032,K.wheelQ(yaw,ph),C0.nut);}
 else{const fw=r*.19*Math.sin(spin),up=r*.19*Math.cos(spin);K.box(x+c*fw+ox*(f+.05),y+s*fw+oy*(f+.05),g+z+up-.03,.06,.04,.06,K.wheelQ(yaw,spin),C0.nut);}
}
/* Every wheel of the lorry: where its body has it (the chassis's wheel list, t.chw: its place along and across, its
   hub's height, its steer, how far it has turned, its radius), else standing at rest where the sheet's axles are; a
   twin pair either side of the place the body holds for the wheel, each tyre a part of the sheet. */
function wheels(D     ){
 const sh=D.sh,run=sh.run,B=sh.B,W=K.wheels?K.wheels(D.t):D.t.chw;
 const axleOf=(x     )=>{let best=0,bd=Infinity;run.axles.forEach((A     ,i     )=>{const d=Math.abs(A.x-x);if(d<bd){bd=d;best=i;}});return best;};
 const one=(x     ,y     ,z     ,st     ,sp     ,r     )=>{
  const ai=axleOf(x),twin=!!(B.twin&&B.twin[ai]),side=y>0?1:-1,yaw=D.a+st;
  if(twin){const tw=B.twinW,o=tw/2+.02;tyre(D,x,y-side*o,z,yaw,sp,r,tw,0);tyre(D,x,y+side*o,z,yaw,sp,r,tw,side);}
  else tyre(D,x,y,z,yaw,sp,r,B.tyreW,side);
  D.hub[ai]=z;
 };
 if(W&&W.length>=6&&D.t.chw)for(let o=0;o+5<W.length;o+=6)one(W[o],W[o+1],W[o+2],W[o+3],W[o+4],W[o+5]);
 else for(const A of run.axles)for(const s of [-1,1])one(A.x,s*run.half,run.r,0,0,run.r);
}

/* ---- the chassis ------------------------------------------------------------------------------------------------- */

function chassis(D     ){
 const by=D.by,C0=D.C,run=D.sh.run,B=D.sh.B,lod=D.lod;
 /* the rails, and a crossmember every metre or so between them */
 for(const k of ['rail.L','rail.R']){const p=by[k];if(p)box(D,p.x,p.y,p.z-p.h/2,p.l,p.w,p.h,C0.black);}
 const rl=by['rail.L'];
 if(rl&&lod>=1)for(let x=rl.x-rl.l/2+.15;x<rl.x+rl.l/2-.1;x+=1.15)box(D,x,0,rl.z-.09,.09,2*Math.abs(rl.y)-.04,.18,C0.black);
 /* the bumper, its towing eyes and the plate */
 const bu=by.bumper;
 if(bu){box(D,bu.x,0,bu.z-bu.h/2,bu.l,bu.w,bu.h,D.front);
  if(lod>=1){for(const s of [-1,1])box(D,bu.x+bu.l/2+.03,s*.42,bu.z-.06,.08,.1,.12,C0.black);box(D,bu.x+bu.l/2+.006,0,bu.z-.08,.012,.52,.12,C0.plate);}}
 /* the rear crossmember, its towing jaw, the lamps and their reflectors */
 const tail=D.sh.B.tail,rz=B.railZ;
 box(D,tail+.12,0,rz-.12,.12,2*B.frameY+.3,.24,C0.black);
 if(GL.tailGlass)GL.tailGlass(D.T,D.a,D.g,tail-.01,D.sh.Bw/2-.24,rz+.01);
 if(lod>=1){box(D,tail+.04,0,rz-.2,.12,.18,.18,C0.steel);rod(D,[tail+.02,0,rz-.11],[tail-.08,0,rz-.11],.05,C0.steel);
  for(const s of [-1,1]){const y=s*(D.sh.Bw/2-.2);box(D,tail+.06,y,rz-.05,.08,.22,.12,C0.black);
   const [lx,ly]=K.toWorld(D.T,tail+.01,y-s*.04,D.a);K.glow(lx,ly,D.g+rz+.01,.04,C0.red,1);
   const [ax,ay]=K.toWorld(D.T,tail+.01,y+s*.06,D.a);K.glow(ax,ay,D.g+rz+.01,.035,C0.amber,1);}}
 /* the axles: the beam between the hubs, a driven one's differential in the middle; the leaf springs over them, each
    a stack of leaves shorter as they go down, hung from the rails on their hangers and shackles */
 for(let i=0;i<run.axles.length;i++){
  const p=by['axle.'+i];if(!p)continue;const z=D.hub[i]!=null?D.hub[i]:p.z;
  box(D,p.x,0,z-.09,.18,2*run.half-.25,.18,C0.black);
  if(p.form&&p.form.driven)box(D,p.x,-.05,z-.2,.34,.44,.4,C0.black);
  if(lod<1)continue;
  for(const s of [-1,1]){const sp=by['spring.'+i+(s>0?'R':'L')];if(!sp)continue;
   const top=sp.z+sp.h/2,ys=sp.y;
   for(let k=0;k<4;k++){const L=sp.l*(1-k*.17);box(D,sp.x,ys,top-.035*(k+1),L,.085,.03,C0.spring);}
   box(D,sp.x,ys,z+.08,.16,.12,top-.14-(z+.08),C0.black);
   rod(D,[sp.x+sp.l/2,ys,top-.02],[sp.x+sp.l/2-.02,ys,rz-.08],.05,C0.black);rod(D,[sp.x-sp.l/2,ys,top-.02],[sp.x-sp.l/2+.05,ys,rz-.12],.05,C0.black);}
 }
 /* the engine's sump and the gearbox, the transfer box, the shafts to the driven axles with their joints */
 const E=by.engine,G=by.gearbox,X=by.transfer;
 if(E)box(D,E.x,0,E.z-E.h/2,E.l*.92,E.w*.92,Math.min(.5,E.h),C0.black);
 if(G)box(D,G.x,G.y,G.z-G.h/2,G.l,G.w,G.h,C0.black);
 if(X)box(D,X.x,X.y,X.z-X.h/2,X.l,X.w,X.h,C0.black);
 if(lod>=1&&G){
  const from=X||G,fx=from.x-from.l/2,fz=from.z-from.h/4,drive=D.drive||[];
  run.axles.forEach((A     ,i     )=>{if(!(drive[i]>0))return;const z=(D.hub[i]!=null?D.hub[i]:run.r)+.06;
   if(A.x<fx)rod(D,[fx,-.05,fz],[A.x+.2,-.05,z],.075,C0.shaft);
   else if(X)rod(D,[X.x+X.l/2,.05,fz],[A.x-.2,-.05,z],.07,C0.shaft);});
 }
 /* the fuel tank: a box with its edges taken off, its straps and the cap on top */
 const F=by.fuel;
 if(F){const y0=F.y-F.w/2,y1=F.y+F.w/2,z0=F.z-F.h/2,z1=F.z+F.h/2,ch=.06;
  const ring=(x     )=>[[x,y0+ch,z0],[x,y1-ch,z0],[x,y1,z0+ch],[x,y1,z1-ch],[x,y1-ch,z1],[x,y0+ch,z1],[x,y0,z1-ch],[x,y0,z0+ch]];
  K.loft(D.T,D.a,D.g,[ring(F.x-F.l/2),ring(F.x+F.l/2)],D.C.tank);
  if(lod>=1){for(const k of [-.3,.3])box(D,F.x+k*F.l,F.y,z0-.01,.05,F.w+.02,F.h+.02,C0.black);
   const cx=F.form&&F.form.cap!=null?F.form.cap:F.x;cylZ(D,cx,F.y+(F.y>0?-.08:.08),z1,.065,.06,C0.steel);
   for(const k of [-.35,.35])rod(D,[F.x+k*F.l,F.y-(F.y>0?F.w/2:-F.w/2),z1-.05],[F.x+k*F.l,F.y>0?D.sh.B.frameY:-D.sh.B.frameY,z1-.05],.04,C0.black);}}
 /* the batteries' box and its lid */
 const Bt=by.battery;
 if(Bt){box(D,Bt.x,Bt.y,Bt.z-Bt.h/2,Bt.l,Bt.w,Bt.h,D.paintDark);if(lod>=1)box(D,Bt.x,Bt.y,Bt.z+Bt.h/2-.02,Bt.l+.03,Bt.w+.03,.04,D.paint);}
 /* the air tanks, the silencer and its pipe, the stack behind the cab with its cap */
 for(const p of D.sh.parts)if(p.kind==='air')cylX(D,p.x-p.l/2,p.x+p.l/2,p.y,p.z,p.w/2,p.h/2,8,C0.black,.06);
 const Sx=by.silencer;
 if(Sx){cylX(D,Sx.x-Sx.l/2,Sx.x+Sx.l/2,Sx.y,Sx.z,Sx.w/2,Sx.h/2,8,C0.exhaust,.05);
  if(lod>=1&&E)rod(D,[E.x-E.l/2+.1,Sx.y>0?.3:-.3,E.z-E.h/2+.1],[Sx.x+Sx.l/2,Sx.y,Sx.z],.07,C0.exhaust);}
 const St=by.stack;
 if(St){const z0=St.z-St.h/2,z1=St.z+St.h/2;rod(D,[St.x,St.y,z0],[St.x,St.y,z1],.1,C0.exhaust,K.SEG_ROUND);
  if(Sx)rod(D,[Sx.x-Sx.l/2,Sx.y,Sx.z],[St.x,St.y,z0],.08,C0.exhaust);
  if(lod>=1){boxP(D,St.x-.02,St.y,z1+.03,.16,.13,.02,.5,C0.steel);
   for(const k of [.35,.7])rod(D,[St.x,St.y,z0+k*(z1-z0)],[St.x+.1,St.y*.92,z0+k*(z1-z0)],.025,C0.steel);}}
 /* the spare: standing behind the cab facing ahead, or hung under the body's side; on its carrier */
 const Sp=by.spare;
 if(Sp){const r=Sp.h/2,ax=Sp.shape==='cx',tw=ax?Sp.l:Sp.w;
  if(ax){tyre(D,Sp.x,Sp.y,Sp.z,D.a+Math.PI/2,0,r,tw,1);if(lod>=1)for(const s of [-1,1])rod(D,[Sp.x,s*.35,Sp.z-r+.1],[Sp.x,s*.42,B.railZ+.14],.05,C0.black);}
  else{tyre(D,Sp.x,Sp.y,Sp.z,D.a,0,r,tw,Sp.y>0?1:-1);if(lod>=1)rod(D,[Sp.x,Sp.y,Sp.z],[Sp.x,Sp.y>0?B.frameY:-B.frameY,Sp.z],.06,C0.black);}}
}

/* ---- the cabs ------------------------------------------------------------------------------------------------------ */

/* Mudguards over a wheel: a strip on the arc round its top, out to the tyre's width and a little more */
function arch(D     ,ai     ,c     ,width     ,from     ,to     ){
 const run=D.sh.run,A=run.axles[ai],z=D.hub[ai]!=null?D.hub[ai]:run.r,R=run.r+.07,n=7;
 for(const s of [-1,1])for(let i=0;i<n;i++){const ph=from+(to-from)*(i+.5)/n,step=R*(to-from)/n;
  const [x,y]=K.toWorld(D.T,A.x+R*Math.sin(ph),s*run.half,D.a);
  K.box(x,y,D.g+z+R*Math.cos(ph)-.015,step+.02,width,.03,K.wheelQ(D.a,ph),c);}
}
/* The forward-control cab (and the crew cab, its long kind): a shell lofted through sections along it, its sides dropping to
   a skirt ahead of the front wheel and standing over the wheel behind; the raked windscreen in two panes, the doors'
   windows, the back window; the grille, the lamps, the mirrors, the steps and the grab handle, the sun visor, the hatch. */
function cabFC(D     ,p     ){
 const c=p.form,C0=D.C,run=D.sh.run,hw=c.w/2,x0=c.x0,x1=c.x1,rk=c.rake,fl=c.floor,rf=c.roof,w0=c.ws0,w1=c.ws1,lod=D.lod,col0=D.cab;
 const A=run.axles[0],wx=A.x+run.r+.08,skirt=Math.max(D.sh.B.railZ-.02,fl-.32),over=fl-.04;
 const xr=x1-rk-.3,xs=[];
 const sec=(x     ,lo     ,sh     ,top     )=>xs.push([x,[[hw,lo],[hw,sh],[hw-.1,top]]]);
 sec(x0,over,rf-.14,rf);
 if(wx<xr-.05){sec(wx,over,rf-.14,rf);sec(wx+.03,skirt,rf-.14,rf);sec(xr,skirt,rf-.14,rf);}
 else sec(xr,over,rf-.14,rf);
 const lo1=wx<xr-.05?skirt:over;
 xs.push([x1-rk,[[hw,lo1],[hw,w1],[hw-.08,w1+.07]]]);
 xs.push([x1,[[hw,lo1],[hw,w0],[hw-.05,w0+.03]]]);
 solid(D,xs,col0);
 const R=[(x0+x1)/2,0,(fl+rf)/2];
 /* the windscreen: two panes either side of a post, on the raked face, set a little proud of it */
 const nx=(w1-w0),nz=rk,nl=Math.hypot(nx,nz),ox=.012*nx/nl,oz=.012*nz/nl;
 for(const s of [-1,1]){const yi=s*.03,yo=s*(hw-.12);
  quad(D,[x1-.01+ox,yi,w0+.05+oz],[x1-.01+ox,yo,w0+.05+oz],[x1-rk+.012+ox,yo,w1-.03+oz],[x1-rk+.012+ox,yi,w1-.03+oz],R,C0.screen);}
 /* the doors' windows (their front edge along the pillar), the back window */
 const db=c.belt+.05,dt=w1-.06,xa=c.door[0]+.1,xb=Math.min(c.door[1]-.06,x1-.12),xt=x1-rk-.08;
 for(const s of [-1,1]){const y=s*(hw+.004);
  quad(D,[xa,y,db],[xb,y,db],[Math.min(xb,xt),y,dt],[xa,y,dt],R,C0.glass);
  if(c.rows===2)quad(D,[x0+.18,y,db],[xa-.22,y,db],[xa-.22,y,dt],[x0+.18,y,dt],R,C0.glass);}
 quad(D,[x0-.004,-.4,c.belt+.15],[x0-.004,.4,c.belt+.15],[x0-.004,.4,rf-.28],[x0-.004,-.4,rf-.28],R,C0.glass);
 if(lod<1)return;
 /* the grille under the windscreen and the badge; the headlamps and indicators in the skirt's corners */
 const gz0=Math.max(lo1+.12,w0-.85),gz1=w0-.12;
 box(D,x1+.004,0,gz0,.012,Math.min(1.3,c.w-.5),gz1-gz0,C0.grille);
 for(let k=1;k<5;k++)box(D,x1+.012,0,gz0+(gz1-gz0)*k/5-.012,.012,Math.min(1.3,c.w-.5)-.04,.024,shade(col0,.8));
 if(GL.headGlass)GL.headGlass(D.T,D.a,D.g,x1+.04,hw-.3,lo1+.15);
 for(const s of [-1,1]){lamp(D,x1-.03,s*(hw-.3),lo1+.06,C0.lens,D.live,1.1);box(D,x1-.01,s*(hw-.12),lo1+.08,.04,.1,.08,C0.amberBox);}
 /* the doors: their seams and handles; the steps ahead of the wheel and the grab handle up the pillar */
 for(const s of [-1,1]){const y=s*(hw+.003);
  for(const xd of [c.door[0],c.door[1]])box(D,xd,y,fl-.02,.012,.006,w1-fl+.02,C0.seam);
  box(D,(c.door[0]+c.door[1])/2,y,fl-.03,c.door[1]-c.door[0],.006,.012,C0.seam);
  box(D,c.door[0]+.16,s*(hw+.012),c.belt-.12,.12,.02,.035,C0.steel);
  for(const z of [D.sh.B.railZ-.38,D.sh.B.railZ-.02])box(D,(c.step[0]+c.step[1])/2,s*(hw-.12),z,c.step[1]-c.step[0],.26,.035,C0.black);
  rod(D,[c.door[1]+.06,s*(hw+.03),fl+.1],[c.door[1]+.06,s*(hw+.03),c.belt+.45],.03,C0.steel);
  /* the mirror on its arm, and the small one under it */
  const mx=x1-rk-.05,my=s*(hw+.32);
  rod(D,[mx,s*hw,w1-.1],[mx+.02,my,w1-.12],.025,C0.black);rod(D,[mx,s*hw,c.belt+.05],[mx+.02,my,w1-.4],.025,C0.black);
  box(D,mx+.02,my,w1-.5,.05,.18,.38,C0.black);box(D,mx+.05,my,w1-.48,.01,.14,.32,C0.mirror);
 }
 box(D,x1-rk+.04,0,w1+.05,.16,c.w-.25,.03,shade(col0,.85));
 if(c.hatch){const [hx,hy]=c.hatch;for(let k=0;k<8;k++){const b=k*Math.PI/4,[x,y]=K.toWorld(D.T,hx+Math.cos(b)*.32,hy+Math.sin(b)*.32,D.a);K.box(x,y,D.g+rf-.01,.08,.26,.07,K.quatYaw(D.a+b),C0.black);}
  box(D,hx,hy,rf+.02,.46,.46,.04,shade(col0,.9));}
 if(lod>=2)for(const s of [-1,1])rod(D,[x1-.02+ox,s*.62,w0+.07],[x1-rk*.45+ox,s*.12,(w0+w1)/2],.018,C0.black);
}
/* The bonneted cab: the bonnet over the engine with its louvres, the grille and brush guard at its nose, the wings over
   the front wheels with the lamps on them; the cab behind, its windscreen two flat panes nearly upright. */
function cabBonnet(D     ,p     ){
 const c=p.form,C0=D.C,run=D.sh.run,hw=c.w/2,x0=c.x0,x1=c.x1,fl=c.floor,rf=c.roof,w0=c.ws0,w1=c.ws1,lod=D.lod,col0=D.cab;
 const front=D.sh.B.front-.12,bw=c.bw/2,A=run.axles[0],hubz=D.hub[0]!=null?D.hub[0]:run.r,R=run.r+.1;
 solid(D,[[x1+.02,[[bw,c.bz0],[bw,c.bz1-.05],[bw-.1,c.bz1]]],[front,[[bw,c.bz0],[bw,c.bz1-.12],[bw-.1,c.bz1-.07]]]],col0);
 /* the wings: a plate on the arc over each wheel from the bonnet's side out to the lorry's width, running on flat to the
    cab and to the nose */
 const xs=[];
 const top=(x     )=>{const d=x-A.x;return Math.abs(d)<R?hubz+Math.sqrt(R*R-d*d):hubz+.05;};
 for(let i=0;i<=8;i++){const x=front+.05-(front+.05-(x1+.02))*i/8;xs.push(Math.max(top(x),c.wz0-.04));}
 for(const s of [-1,1]){
  const S=[];for(let i=0;i<=8;i++){const x=front+.05-(front+.05-(x1+.02))*i/8,z=xs[i],y0=s*bw,y1=s*(D.sh.Bw/2-.03);
   S.push([[x,y0,z],[x,y1,z],[x,y1,z+.035],[x,y0,z+.035]]);}
  K.loft(D.T,D.a,D.g,S,col0);
  if(s>0&&GL.headGlass)GL.headGlass(D.T,D.a,D.g,front+.02,bw+.28,xs[0]+.12);
  if(lod>=1)lamp(D,front-.05,s*(bw+.28),xs[0]+.03,C0.lens,D.live,1.1);
 }
 /* the grille and its bars, the brush guard */
 box(D,front+.01,0,c.bz0+.05,.04,c.bw-.08,c.bz1-c.bz0-.12,C0.grille);
 if(lod>=1){for(let k=-4;k<=4;k++)box(D,front+.035,k*(c.bw-.16)/9,c.bz0+.07,.015,.025,c.bz1-c.bz0-.16,shade(col0,.7));
  for(const s of [-1,1])rod(D,[front+.14,s*.42,D.sh.B.railZ-.15],[front+.14,s*.42,c.bz1-.05],.05,C0.black);
  rod(D,[front+.14,-.42,c.bz1-.05],[front+.14,.42,c.bz1-.05],.05,C0.black);
  for(const s of [-1,1])for(let k=0;k<3;k++)box(D,(x1+front)/2+(k-1)*.18,s*(bw+.003),c.bz1-.28,.04,.006,.16,C0.seam);}
 /* the cab: a box with its roof's edges taken off, the windscreen's two panes, the doors, the back window, the hatch */
 solid(D,[[x0,[[hw,fl-.03],[hw,rf-.1],[hw-.08,rf]]],[x1,[[hw,fl-.03],[hw,rf-.1],[hw-.08,rf]]]],col0);
 const Rc=[(x0+x1)/2,0,(fl+rf)/2];
 for(const s of [-1,1])quad(D,[x1+.006,s*.04,w0],[x1+.006,s*(hw-.12),w0],[x1+.006,s*(hw-.12),w1],[x1+.006,s*.04,w1],Rc,C0.screen);
 for(const s of [-1,1]){const y=s*(hw+.004);quad(D,[c.door[0]+.12,y,c.belt+.04],[c.door[1]-.1,y,c.belt+.04],[c.door[1]-.1,y,w1-.04],[c.door[0]+.12,y,w1-.04],Rc,C0.glass);}
 quad(D,[x0-.004,-.35,c.belt+.15],[x0-.004,.35,c.belt+.15],[x0-.004,.35,rf-.25],[x0-.004,-.35,rf-.25],Rc,C0.glass);
 if(lod<1)return;
 for(const s of [-1,1]){const y=s*(hw+.003);
  for(const xd of [c.door[0],c.door[1]])box(D,xd,y,fl-.02,.012,.006,w1-fl,C0.seam);
  box(D,c.door[0]+.16,s*(hw+.012),c.belt-.12,.12,.02,.035,C0.steel);
  box(D,(c.step[0]+c.step[1])/2,s*(hw-.05),D.sh.B.railZ-.3,c.step[1]-c.step[0],.24,.035,C0.black);
  const mx=x1-.05,my=s*(hw+.3);
  rod(D,[mx,s*hw,w1-.1],[mx,my,w1-.12],.025,C0.black);box(D,mx,my,w1-.48,.05,.18,.36,C0.black);box(D,mx+.03,my,w1-.46,.01,.14,.3,C0.mirror);}
 if(c.hatch){const [hx,hy]=c.hatch;for(let k=0;k<8;k++){const b=k*Math.PI/4,[x,y]=K.toWorld(D.T,hx+Math.cos(b)*.32,hy+Math.sin(b)*.32,D.a);K.box(x,y,D.g+rf-.01,.08,.26,.07,K.quatYaw(D.a+b),C0.black);}
  box(D,hx,hy,rf+.02,.46,.46,.04,shade(col0,.9));}
 if(lod>=2)for(const s of [-1,1])rod(D,[x1+.02,s*.62,w0+.03],[x1+.02,s*.2,w0+.38],.018,C0.black);
}

/* ---- the bodies ---------------------------------------------------------------------------------------------------- */

/* The cargo body: the floor on its subframe, the drop sides with their rails and stakes, the headboard and the tailgate
   with its latches; the troop seats inside; the tilt over its hoops, laced to the sides, its back flap rolled up so the
   load or the men show; the mudguards over the rear wheels and the mud flaps behind them. */
function cargo(D     ){
 const by=D.by,C0=D.C,sh=D.sh,Dd=sh.B.body,half=sh.Bw/2,x0=Dd.x0,x1=Dd.x1,f=Dd.floor,top=f+.08+Dd.side,lod=D.lod,L=x1-x0,xm=(x0+x1)/2;
 box(D,xm,0,f,L,sh.Bw,.08,D.paintDark);
 box(D,xm,0,f+.079,L-.08,sh.Bw-.08,.004,C0.timber);
 if(by.subframe){const p=by.subframe;box(D,p.x,0,p.z-p.h/2,p.l,p.w,p.h,C0.black);}
 for(const s of [-1,1]){
  box(D,xm,s*(half-.02),f+.08,L,.04,Dd.side,D.paint);
  if(lod>=1){box(D,xm,s*(half+.004),top-.05,L,.012,.05,D.paintDark);box(D,xm,s*(half+.004),f+.1,L,.012,.04,D.paintDark);
   for(let x=x0+.05;x<=x1-.04;x+=Math.max(.6,L/Math.round(L/1.1)))box(D,x,s*(half+.006),f+.08,.06,.012,Dd.side,D.paintDark);
   if(lod>=2)for(let x=x0+.5;x<x1-.3;x+=1.2)box(D,x,s*(half+.01),f+.12,.1,.02,.04,C0.steel);}
 }
 box(D,x1-.02,0,f+.08,.04,sh.Bw,Dd.headTop-f-.08,D.paint);
 /* (Tailgate 7.58) let down for unloading, the tailgate hangs below the floor on its hinges */
 if(D.t.tailDown)box(D,x0-.02,0,f+.08-Dd.side,.04,sh.Bw,Dd.side,D.paint);
 else box(D,x0+.02,0,f+.08,.04,sh.Bw,Dd.side,D.paint);
 if(lod>=1&&!D.t.tailDown){for(const k of [-.33,.33])box(D,x0-.002,k*sh.Bw,f+.08,.012,.08,Dd.side,D.paintDark);
  for(const s of [-1,1])box(D,x0+.01,s*(half-.06),top-.12,.04,.06,.08,C0.steel);
  if(lod>=2){for(const s of [-1,1])rod(D,[x0-.02,s*.3,f+.1],[x0-.02,s*.3,f-.42],.02,C0.steel);for(const z of [f-.12,f-.36])rod(D,[x0-.02,-.3,z],[x0-.02,.3,z],.025,C0.steel);}}
 /* (the proving ground) its load, as the body weighs it (lorry.ts aboardOf, v.load): crates stacked on the floor to its
    height across the middle of the body, in rows a man can lift two to a box (0.9 by 0.55 m, 0.45 high), seen over the
    tailgate and under the rolled flap */
 const LD=D.t.load;
 /* (Heave) a load that is things (stow.ts) draws itself (gl-things.js) */
 if(LD&&LD.kg>0&&!LD.things){const lh=Math.min(Dd.side+(Dd.tilt?Dd.tilt-top-.25:0),LD.h||.9),ll=L-.3,lw=sh.Bw-.3;
  if(lod<1)box(D,xm,0,f+.08,ll,lw,lh,C0.crate);
  else{const nx=Math.max(1,Math.floor(ll/.92)),ny=Math.max(1,Math.floor(lw/.57)),nz=Math.max(1,Math.round(lh/.46)),dz=lh/nz;
   for(let k=0;k<nz;k++)for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
    const cx=xm-ll/2+(i+.5)*ll/nx,cy=-lw/2+(j+.5)*lw/ny,c=(i+j+k)%3===0?C0.crate2:C0.crate;
    box(D,cx,cy,f+.08+k*dz,ll/nx-.04,lw/ny-.04,dz-.02,c);}}}
 /* the troop seats: a slatted seat and a back rail down each side */
 if(Dd.benches)for(const s of [-1,1]){box(D,xm,s*(half-.24),f+.46,L-.5,.32,.04,C0.timber);box(D,xm,s*(half-.07),f+.62,L-.5,.04,.12,C0.timber);
  if(lod>=1)for(let x=x0+.4;x<x1-.3;x+=1.0)box(D,x,s*(half-.24),f+.08,.04,.3,.38,C0.black);}
 /* the tilt: its sides down to the drop sides, its shoulders and roof, its front against the headboard; the hoops as
    straps over it; the flap rolled up at the back */
 if(Dd.tilt){
  const T0=Dd.tilt,sd=top,cn=D.canvas,sh2=.2;
  for(const s of [-1,1]){box(D,xm,s*(half+.008),sd,L,.02,T0-sh2-sd,cn);
   boxR(D,xm,s*(half-sh2/2+.005),T0-sh2/2,L,sh2*1.414,.02,-s*Math.PI/4,cn);}
  box(D,xm,0,T0-.02,L,sh.Bw-2*sh2+.02,.02,cn);
  box(D,x1+.004,0,Dd.headTop,.02,sh.Bw,T0-Dd.headTop,cn);
  /* the inside of the tilt, seen through the open back: darker */
  box(D,xm,0,T0-.045,L-.06,sh.Bw-2*sh2-.04,.012,D.canvasIn);
  for(const s of [-1,1])box(D,xm,s*(half-.012),sd+.02,L-.06,.012,T0-sh2-sd-.04,D.canvasIn);
  if(lod>=1){
   const n=Math.max(2,Dd.hoops||3),hx=(i     )=>x0+.12+(L-.24)*i/(n-1),hc=shade(D.canvas,.82);
   for(let i=0;i<n;i++){const x=hx(i);
    for(const s of [-1,1]){box(D,x,s*(half+.02),sd,.05,.012,T0-sh2-sd,hc);boxR(D,x,s*(half-sh2/2+.018),T0-sh2/2+.012,.05,sh2*1.414,.012,-s*Math.PI/4,hc);}
    box(D,x,0,T0-.005,.05,sh.Bw-2*sh2+.02,.012,hc);}
   cylY(D,x0+.06,0,T0-.12,.08,sh.Bw-.06,D.canvasRoll,D.a);
   for(const s of [-1,1])box(D,x0+.06,s*(half-.35),T0-.3,.03,.03,.2,C0.black);
   if(lod>=2)for(const s of [-1,1])for(let x=x0+.2;x<x1-.1;x+=.4)box(D,x,s*(half+.024),sd-.03,.03,.012,.06,C0.black);
  }
 }
 /* the mudguards over the rear wheels and the mud flaps behind each */
 if(lod>=1)for(const p of sh.parts)if(p.kind==='guard'){
  box(D,p.x,p.y,p.z-p.h/2,p.l,p.w,p.h,C0.black);
  const A=sh.run.axles[p.ax];if(A&&(p.ax===sh.run.axles.length-1||!sh.run.axles[p.ax+1]))box(D,A.x-sh.run.r-.14,p.y,.22,.02,p.w,f-.28,C0.black);
 }
}
/* The bowser's barrel: an ellipse in section, its ends dished, with bands where it sits on its cradle; the walkway along
   its top between folding rails, the domes, the ladder at the back; the pump cabinet behind with its roller shutter, its
   hazard plates; the guards between the wheels. */
function tanker(D     ){
 const by=D.by,C0=D.C,sh=D.sh,Dd=sh.B.body,lod=D.lod,b=by.barrel;if(!b)return;
 const ry=b.w/2,rz=b.h/2,x0=b.x-b.l/2,x1=b.x+b.l/2,bc=D.barrel;
 cylX(D,x0,x1,0,b.z,ry,rz,lod>=1?16:10,bc,.18);
 if(by.cradle){const p=by.cradle;box(D,p.x,0,p.z-p.h/2,p.l,p.w,p.h,C0.black);}
 if(lod>=1){for(const x of [x0+.5,b.x,x1-.5])cylX(D,x-.04,x+.04,0,b.z,ry+.012,rz+.012,16,shade(bc,.75));
  /* the walkway's grating and the rails folded up beside it */
  const zt=b.z+rz;box(D,b.x,0,zt-.03,b.l-.6,.6,.04,C0.black);
  for(const s of [-1,1]){for(let x=x0+.4;x<=x1-.3;x+=1.15)rod(D,[x,s*.42,zt],[x,s*.42,zt+.38],.03,C0.rail);rod(D,[x0+.4,s*.42,zt+.38],[x1-.3,s*.42,zt+.38],.03,C0.rail);}
  for(const x of (Dd.domes||[]))cylZ(D,x,0,zt-.05,.3,.14,shade(bc,.9));
  for(const s of [-1,1])rod(D,[x0-.06,s*.22,b.z-rz+.1],[x0-.06,s*.22,zt+.4],.035,C0.rail);
  for(let z=b.z-rz+.25;z<zt+.3;z+=.3)rod(D,[x0-.06,-.22,z],[x0-.06,.22,z],.025,C0.rail);
  for(const s of [-1,1])box(D,b.x,s*(ry*.98),b.z-.25,.42,.01,.3,C0.hazard);}
 const p=by.pump;
 if(p){box(D,p.x,0,p.z-p.h/2,p.l,p.w,p.h,D.paint);
  if(lod>=1){for(let z=p.z-p.h/2+.1;z<p.z+p.h/2-.05;z+=.09)box(D,p.x-p.l/2-.004,0,z,.008,p.w-.12,.02,shade(D.paint,.8));
   box(D,p.x-p.l/2-.006,0,p.z+p.h/2-.45,.01,.4,.3,C0.hazard);
   for(const s of [-1,1])for(let z=p.z-p.h/2+.1;z<p.z+p.h/2-.05;z+=.09)box(D,p.x,s*(p.w/2+.004),z,p.l-.12,.008,.02,shade(D.paint,.8));}}
 if(lod>=1){const r=sh.run,xa=r.axles[0].x-r.r-.1,xb=r.axles[1].x+r.r+.1;for(const s of [-1,1])for(const z of [.5,.8])rod(D,[xb,s*(sh.Bw/2-.06),z],[xa,s*(sh.Bw/2-.06),z],.05,C0.black);}
}
/* The crash tender's body: lockers down its sides behind roller shutters, the reflective band along it, the roof's
   walkway and the ladder at the back, the pump bay; the monitor on the cab roof and the lamp bar ahead of it. */
function tenderBody(D     ){
 const by=D.by,C0=D.C,sh=D.sh,Dd=sh.B.body,lod=D.lod,half=sh.Bw/2,x0=Dd.x0,x1=Dd.x1,z0=Dd.z0,z1=Dd.z1,red=D.cab;
 solid(D,[[x0,[[half,z0],[half,z1-.14],[half-.14,z1]]],[x1,[[half,z0],[half,z1-.14],[half-.14,z1]]]],red);
 const n=Dd.lockers||3,L=(x1-x0-.3)/n;
 for(const s of [-1,1]){
  for(let i=0;i<n;i++){const xc=x0+.15+L*(i+.5);box(D,xc,s*(half+.004),z0+.25,L-.12,.012,z1-z0-.55,C0.shutter);
   if(lod>=2)for(let z=z0+.32;z<z1-.32;z+=.1)box(D,xc,s*(half+.012),z,L-.14,.006,.012,C0.shutterLine);}
  box(D,(x0+x1)/2,s*(half+.014),z0+.08,x1-x0,.008,.1,C0.stripe);
 }
 if(lod>=1){box(D,x0-.004,0,z0+.25,.012,sh.Bw-.4,z1-z0-.6,C0.shutter);
  for(const s of [-1,1])rod(D,[x0-.05,s*.25,z0+.1],[x0-.05,s*.25,z1+.15],.035,C0.rail);
  for(let z=z0+.3;z<z1;z+=.3)rod(D,[x0-.05,-.25,z],[x0-.05,.25,z],.025,C0.rail);
  box(D,(x0+x1)/2,0,z1,x1-x0-.6,.7,.03,C0.black);
  for(let k=0;k<5;k++)rod(D,[x0-.008,-half+.1+k*.5,z0+.05],[x0-.008,-half+.35+k*.5,z0+.2],.06,k%2?C0.stripe:C0.redStripe);}
 /* the monitor on the cab roof: its base, its body and its barrel; the lamp bar */
 const M=by.monitor,cab=by.cab;
 if(M&&cab){const zr=cab.z+cab.h/2;cylZ(D,M.x,0,zr,.2,.16,C0.steel);box(D,M.x,0,zr+.16,.32,.3,.18,shade(red,.9));
  rod(D,[M.x+.12,0,zr+.27],[M.x+.95,0,zr+.33],.1,C0.steel,K.SEG_ROUND);rod(D,[M.x+.95,0,zr+.33],[M.x+1.05,0,zr+.34],.14,C0.black);
  box(D,cab.x+cab.l/2-.35,0,zr,.2,cab.w-.3,.1,C0.black);
  if(lod>=1)for(let k=-3;k<=3;k++){const [x,y]=K.toWorld(D.T,cab.x+cab.l/2-.24,k*.3,D.a);K.glow(x,y,D.g+zr+.05,.05,k%2?C0.blue:C0.lensOff,1);}}
}
/* The low-loader's deck: its timber over the steel, the outer beams and stake pockets, the beavertail falling to the
   ground behind, the two ramps standing up on their hinges, the headboard rack with its chains; and the vehicle the
   convoy has put on it, under its sheet and chained down. */
function deck(D     ){
 const by=D.by,C0=D.C,sh=D.sh,Dd=sh.B.body,lod=D.lod,half=sh.Bw/2,x0=Dd.x0,x1=Dd.x1,z=Dd.z,L=x1-x0,xm=(x0+x1)/2;
 box(D,xm,0,z-.24,L,sh.Bw-.1,.2,C0.black);box(D,xm,0,z-.04,L,sh.Bw,.04,C0.timber);
 for(const s of [-1,1])box(D,xm,s*(half-.04),z-.24,L,.08,.24,D.paint);
 if(lod>=1)for(const s of [-1,1])for(let x=x0+.3;x<x1;x+=.9)box(D,x,s*(half+.01),z-.18,.08,.04,.14,C0.black);
 if(lod>=2)for(let y=-half+.2;y<half-.1;y+=.22)box(D,xm,y,z-.002,L,.012,.004,shade(C0.timber,.7));
 /* the beavertail */
 const bl=Dd.beaver,dz=z-Dd.bz,pa=Math.atan2(dz,bl),hl=Math.hypot(bl,dz);
 boxP(D,x0-bl/2,0,(z+Dd.bz)/2-.06,hl,sh.Bw,.12,pa,C0.timber);
 boxP(D,x0-bl/2,0,(z+Dd.bz)/2-.16,hl,sh.Bw-.1,.1,pa,C0.black);
 /* the ramps on their hinges at its end, stood up and leant a little forward */
 for(const p of sh.parts)if(p.kind==='ramp'){const len=p.form&&p.form.len||1.6,lean=.32,xb=x0-bl;
  boxP(D,xb+Math.sin(lean)*len/2,p.y,Dd.bz+Math.cos(lean)*len/2,.07,p.w,len,-lean,C0.rampSteel);
  if(lod>=1)for(let k=1;k<6;k++){const u=k/6*len;box(D,xb+Math.sin(lean)*u+.04,p.y,Dd.bz+Math.cos(lean)*u-.01,.02,p.w-.04,.02,C0.black);}}
 /* the headboard rack and its chains */
 const rk=by.rack;
 if(rk){for(const s of [-1,0,1])rod(D,[rk.x,s*(half-.15),z],[rk.x,s*(half-.15),z+1.0],.06,C0.black);
  rod(D,[rk.x,-(half-.15),z+1.0],[rk.x,half-.15,z+1.0],.06,C0.black);rod(D,[rk.x,-(half-.15),z+.5],[rk.x,half-.15,z+.5],.05,C0.black);
  if(lod>=1)for(const s of [-1,1])for(let k=0;k<5;k++)rod(D,[rk.x-.04,s*(.3+k*.12),z+.9],[rk.x-.04,s*(.32+k*.12),z+.2],.025,C0.chain,0);}
 /* (the proving ground) its load as the body weighs it (v.load): a machine of its length, the deck's width less 0.3 m and
    its height, under a sheet and chained at its corners */
 const LD=D.t.load;
 if(LD&&LD.kg>0&&!D.t.cargoVehicle){const lw=Math.min(L-.4,LD.len||5),ld=sh.Bw-.3,lh=LD.h||2,lx=xm;
  solid(D,[[lx-lw/2,[[ld/2,z],[ld/2,z+lh*.55],[ld/2-.35,z+lh*.8],[ld/2-.7,z+lh]]],[lx+lw/2,[[ld/2,z],[ld/2,z+lh*.55],[ld/2-.35,z+lh*.8],[ld/2-.7,z+lh]]]],C0.sheet);
  if(lod>=1)for(const fx of [-1,1])for(const s2 of [-1,1])rod(D,[lx+fx*(lw/2-.25),s2*(ld/2),z+.35],[lx+fx*(lw/2+.3),s2*Math.min(half-.05,ld/2+.1),z],.03,C0.chain,0);}
 /* the load a convoy has given it: the vehicle's own size, under a sheet, chained at its corners */
 const cv=D.t.cargoVehicle,VC=cv&&window.CinderSim&&CinderSim.Simulation.vehicleClasses&&CinderSim.Simulation.vehicleClasses[cv];
 if(VC){const lw=Math.min(L-.2,VC.w||4),ld=VC.d||2.4,lh=Math.max(1,(VC.h||2)-.1),lx=xm+.1;
  solid(D,[[lx-lw/2,[[ld/2,z],[ld/2,z+lh*.7],[ld/2-.3,z+lh]]],[lx+lw/2,[[ld/2,z],[ld/2,z+lh*.7],[ld/2-.3,z+lh]]]],C0.sheet);
  if(lod>=1)for(const fx of [-1,1])for(const s of [-1,1])rod(D,[lx+fx*(lw/2-.2),s*(ld/2),z+.3],[lx+fx*(lw/2+.25),s*Math.min(half-.05,ld/2+.3),z],.03,C0.chain,0);}
}

/* ---- (articulated) the tractor unit's fifth wheel, and the trailers --------------------------------------------------- */

/* A load on a floor (lorry.ts aboardOf, v.load): steel for a load said to be steel, in bundles of beams under their
   straps; anything else crates on pallets, stacked to its height across the floor, as the 3-tonner's are */
function loadOn(D     ,x0     ,x1     ,z     ,w     ,maxH     ){
 const LD=D.t.load,C0=D.C,lod=D.lod;if(!LD||!(LD.kg>0))return;
 const lh=Math.min(maxH,LD.h||1),ll=x1-x0-.3,lw=w-.3,xm=(x0+x1)/2;
 if(/steel|beam|girder/i.test(LD.what||'')){
  const n=Math.max(2,Math.round(lw/.5)),bh=Math.min(.45,lh/2);
  for(let k=0;k<Math.max(1,Math.round(lh/bh));k++)for(let j=0;j<n;j++)box(D,xm,-lw/2+(j+.5)*lw/n,z+.08+k*bh,ll*(k%2?.96:1),lw/n-.06,bh-.03,k%2?C0.rail:C0.rampSteel);
  if(lod>=1)for(let x=xm-ll/2+.6;x<xm+ll/2;x+=1.6){box(D,x,0,z+.08+lh+.01,.05,lw+.04,.012,C0.hazard);for(const s of [-1,1])rod(D,[x,s*(lw/2+.02),z+.08+lh],[x,s*(w/2-.02),z],.025,C0.hazard,0);}
  for(let x=xm-ll/2+.3;x<xm+ll/2;x+=2.2)box(D,x,0,z,.1,lw,.08,C0.timber);
  return;}
 if(lod<1){box(D,xm,0,z,ll,lw,lh,C0.crate);return;}
 const nx=Math.max(1,Math.floor(ll/1.25)),ny=Math.max(1,Math.floor(lw/1.05)),nz=Math.max(1,Math.round(lh/.6)),dz=lh/nz;
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const cx=xm-ll/2+(i+.5)*ll/nx,cy=-lw/2+(j+.5)*lw/ny;
  box(D,cx,cy,z,ll/nx-.08,lw/ny-.08,.14,C0.timber);
  for(let k=0;k<nz;k++)box(D,cx,cy,z+.14+k*(dz-.14/nz),ll/nx-.12,lw/ny-.12,dz-.16/nz-.02,(i+j+k)%3===0?C0.crate2:C0.crate);}
}
/* The fifth wheel: its plate on its mounting over the bogie, tilted a little back as it rocks, the jaws' slot open behind;
   the air and electric lines coiled from the back of the cab to where a trailer's nose would take them */
function fifth(D     ){
 const by=D.by,C0=D.C,p=by.fifth,m=by.mount,lod=D.lod;if(!p)return;
 if(m)box(D,m.x,0,m.z-m.h/2,m.l,m.w,m.h,C0.black);
 boxP(D,p.x,0,p.z,p.l,p.w,p.h,.035,C0.steel);
 if(lod>=1){box(D,p.x-p.l/2+.16,0,p.z+p.h/2-.004,.34,.1,.01,C0.black);
  for(const s of [-1,1])box(D,p.x,s*(p.w/2+.04),p.z-p.h/2,.18,.08,.14,C0.black);
  const cab=by.cab;if(cab){const x=cab.x-cab.l/2-.05;for(const [y,c] of [[-.15,C0.red],[0,C0.amber],[.15,C0.black]])rod(D,[x,y,D.sh.B.railZ+.6],[p.x+.3,y,p.z+.35],.025,c,0);}}
}
/* A semi-trailer's own gear: the kingpin plate under its nose and the pin, the landing legs with their feet and the crank's
   gearbox, the guards over its wheels with their flaps, the side guards between legs and wheels, the rear bar and lamps */
function trailerGear(D     ){
 const by=D.by,C0=D.C,sh=D.sh,run=sh.run,lod=D.lod,half=sh.Bw/2,kp=by.kingplate,pin=by.kingpin;
 if(kp)box(D,kp.x,0,kp.z-kp.h/2,kp.l,kp.w,kp.h,C0.black);
 if(pin&&lod>=1)cylZ(D,pin.x,0,pin.z-pin.h/2,.045,pin.h,C0.steel);
 const lL=by['leg.L'],lR=by['leg.R'];
 for(const L of [lL,lR]){if(!L)continue;const z0=L.z-L.h/2,z1=L.z+L.h/2;
  box(D,L.x,L.y,z0+.24,.14,.14,z1-z0-.24,D.paintDark);box(D,L.x,L.y,z0+.06,.1,.1,.2,C0.black);box(D,L.x,L.y,z0,.32,.26,.06,C0.black);}
 if(lod>=1&&lL&&lR){rod(D,[lL.x,lL.y,lL.z+.2],[lR.x,lR.y,lR.z+.2],.04,C0.black);box(D,lR.x,lR.y+.13,lR.z+lR.h/2-.5,.14,.12,.2,C0.black);
  rod(D,[lR.x,lR.y+.2,lR.z+lR.h/2-.42],[lR.x+.05,lR.y+.32,lR.z+lR.h/2-.7],.03,C0.steel);}
 /* the guards: one strip over each side's wheels from the first axle's front to the last's back */
 const ax=run.axles,r=run.r,xa=ax[0].x+r+.12,xb=ax[ax.length-1].x-r-.12,zg=(D.hub[0]!=null?D.hub[0]:r)+r+.1;
 for(const s of [-1,1]){box(D,(xa+xb)/2,s*(run.half),zg,xa-xb,sh.B.twin&&sh.B.twin[0]?sh.B.twinW*2+.12:sh.B.tyreW+.12,.04,C0.black);
  if(lod>=1)box(D,xb-.02,s*run.half,.25,.02,.4,zg-.25,C0.black);}
 /* side guards, two rails from behind the legs to before the wheels */
 if(lod>=1&&lL)for(const s of [-1,1])for(const z of [.55,.85])if(z<sh.B.railZ-.05)rod(D,[xa+.15,s*(half-.06),z],[lL.x-.25,s*(half-.06),z],.05,C0.rail);
 /* the rear underrun bar and the tail lamps along it */
 const tail=sh.B.tail;box(D,tail+.15,0,.45,.12,sh.Bw-.25,.14,C0.black);
 for(const s of [-1,1])rod(D,[tail+.2,s*.8,.52],[tail+.2,s*.8,sh.B.railZ-.15],.06,C0.black);
 if(GL.tailGlass)GL.tailGlass(D.T,D.a,D.g,tail+.06,half-.25,.62);
 if(lod>=1)for(const s of [-1,1]){const y=s*(half-.25);const [lx,ly]=K.toWorld(D.T,tail+.08,y,D.a);K.glow(lx,ly,D.g+.62,.05,C0.red,1);
  const [ax2,ay2]=K.toWorld(D.T,tail+.08,y-s*.18,D.a);K.glow(ax2,ay2,D.g+.62,.04,C0.amber,1);}
}
/* The flatbed: its deck the trailer's length, the outer beams and their stake pockets, the planks, the headboard with its
   ribs; and its load */
function flatDeck(D     ){
 const by=D.by,C0=D.C,sh=D.sh,Dd=sh.B.body,lod=D.lod,half=sh.Bw/2,x0=sh.B.tail,x1=sh.B.front,z=Dd.z,L=x1-x0,xm=(x0+x1)/2;
 box(D,xm,0,z-.1,L,sh.Bw,.1,C0.timber);
 for(const s of [-1,1])box(D,xm,s*(half-.04),z-.3,L,.08,.22,D.paint);
 if(lod>=1)for(const s of [-1,1])for(let x=x0+.4;x<x1-.3;x+=1.0)box(D,x,s*(half+.012),z-.26,.08,.04,.18,C0.black);
 if(lod>=2)for(let y=-half+.2;y<half-.1;y+=.22)box(D,xm,y,z-.002,L,.012,.004,shade(C0.timber,.7));
 const hd=by.head;if(hd){box(D,hd.x,0,hd.z-hd.h/2,hd.l,hd.w,hd.h,D.paint);if(lod>=1)for(let y=-half+.3;y<half;y+=.4)box(D,hd.x-.05,y,hd.z-hd.h/2,.04,.06,hd.h,D.paintDark);}
 loadOn(D,x0+.2,x1-.2,z,sh.Bw,2.4);
}
/* The box van: its body to the 4 m line, a little rounded at the front's top, its rubbing strips, the rear doors with
   their bars and hinges */
function vanBox(D     ){
 const by=D.by,C0=D.C,sh=D.sh,Dd=sh.B.body,lod=D.lod,half=sh.Bw/2,x0=sh.B.tail,x1=sh.B.front,z=Dd.z,top=Dd.top,xm=(x0+x1)/2,vc=D.van;
 box(D,xm,0,z-.1,x1-x0,sh.Bw-.02,.1,C0.black);
 solid(D,[[x0,[[half,z],[half,top]]],[x1-.12,[[half,z],[half,top]]],[x1,[[half-.04,z],[half-.04,top-.12],[half-.16,top]]]],vc);
 if(lod>=1){for(const s of [-1,1]){box(D,xm,s*(half+.006),z+.3,x1-x0,.012,.06,shade(vc,.8));box(D,xm,s*(half+.006),top-.12,x1-x0,.012,.05,shade(vc,.85));
   for(let x=x0+.6;x<x1-.3;x+=1.2)box(D,x,s*(half+.004),z+.06,.03,.008,top-z-.15,shade(vc,.9));}
  box(D,x0-.006,0,z+.05,.012,.02,top-z-.1,shade(vc,.6));
  for(const s of [-1,1]){for(const y of [s*.55,s*1.05])rod(D,[x0-.03,y,z+.15],[x0-.03,y,top-.15],.035,C0.steel);
   for(const zz of [z+.4,top-.5])box(D,x0-.02,s*(half-.08),zz,.04,.08,.16,C0.black);}}
}
/* The low-bed: its gooseneck over the kingpin, falling to a deck that rides at knee height over its small wheels; the
   outer beams, the planks, the ramps stood up at its tail; and its machine under a sheet, chained down */
function lowBed(D     ){
 const by=D.by,C0=D.C,sh=D.sh,Dd=sh.B.body,lod=D.lod,half=sh.Bw/2,x0=sh.B.tail,gx=Dd.gx,z=Dd.z,L=gx-x0,xm=(x0+gx)/2;
 const gn=by.gooseneck;
 if(gn){box(D,gn.x,0,gn.z-gn.h/2,gn.l,gn.w,gn.h,D.paint);boxP(D,gx+.25,0,(z+gn.z+gn.h/2)/2-.1,.75,gn.w-.1,gn.z+gn.h/2-z,.5,D.paintDark);
  if(lod>=1)box(D,gn.x,0,gn.z+gn.h/2-.004,gn.l-.2,gn.w-.1,.01,C0.timber);}
 box(D,xm,0,z-.22,L,sh.Bw-.1,.18,C0.black);box(D,xm,0,z-.04,L,sh.Bw,.04,C0.timber);
 for(const s of [-1,1])box(D,xm,s*(half-.04),z-.24,L,.08,.24,D.paint);
 if(lod>=1)for(const s of [-1,1])for(let x=x0+.3;x<gx;x+=.9)box(D,x,s*(half+.01),z-.18,.08,.04,.14,C0.black);
 if(lod>=2)for(let y=-half+.2;y<half-.1;y+=.22)box(D,xm,y,z-.002,L,.012,.004,shade(C0.timber,.7));
 for(const p of sh.parts)if(p.kind==='ramp'){const len=p.form&&p.form.len||2,lean=.3;
  boxP(D,x0+Math.sin(lean)*len/2,p.y,z+Math.cos(lean)*len/2,.08,p.w,len,-lean,C0.rampSteel);
  if(lod>=1)for(let k=1;k<7;k++){const u=k/7*len;box(D,x0+Math.sin(lean)*u+.045,p.y,z+Math.cos(lean)*u-.01,.02,p.w-.04,.02,C0.black);}}
 const LD=D.t.load;
 if(LD&&LD.kg>0){const lw=Math.min(L-.6,LD.len||6),ld=sh.Bw-.3,lh=LD.h||2.6,lx=xm+.2;
  solid(D,[[lx-lw/2,[[ld/2,z],[ld/2,z+lh*.5],[ld/2-.3,z+lh*.78],[ld/2-.65,z+lh]]],[lx+lw/2,[[ld/2,z],[ld/2,z+lh*.5],[ld/2-.3,z+lh*.78],[ld/2-.65,z+lh]]]],C0.sheet);
  if(lod>=1)for(const fx of [-1,1])for(const s2 of [-1,1])rod(D,[lx+fx*(lw/2-.25),s2*(ld/2),z+.35],[lx+fx*(lw/2+.35),s2*Math.min(half-.05,ld/2+.12),z],.035,C0.chain,0);}
}

/* ---- the whole lorry ------------------------------------------------------------------------------------------------ */

const PAL     ={};
function palette(live     ,hc     ,cls     ){
 const k=(live?1:0)+':'+hc+':'+(cls.tender?1:cls.tanker?2:0);
 if(PAL[k])return PAL[k];
 const P0={
  black:col(live?'#202427':'#2a2e2f'),steel:col(live?'#2c302d':'#2f3331'),rubber:col(live?'#222527':'#2c2f2f'),lug:col(live?'#191b1d':'#262929'),
  rim:shade(hc,.9),hole:col('#141618'),hub:shade(hc,.7),nut:col(live?'#4a4e4b':'#3b3e3c'),spring:col(live?'#2e3133':'#333637'),
  shaft:col(live?'#34383a':'#333637'),exhaust:col(live?'#4b4239':'#3a3836'),tank:shade(hc,.95),plate:col(live?'#e6e2d6':'#6a6b66'),
  red:col(live?'#c0392b':'#4a2c28'),amber:col(live?'#d08a2a':'#4a3f2c'),amberBox:col(live?'#b98a3a':'#4f4a3e'),lens:col('#e4e6d8'),lensOff:col('#3a3f3a'),
  glass:col(live?'#26323b':'#1d2124'),screen:col(live?'#33475a':'#1d2124'),mirror:col(live?'#56697a':'#2a2e30'),grille:col(live?'#1c2022':'#262a2b'),
  seam:shade(hc,.55),timber:col(live?'#6f5d45':'#4a443c'),rail:col(live?'#8a8d88':'#4a4d4b'),hazard:col(live?'#d8742a':'#4f4237'),
  shutter:col(live?'#b6b9b5':'#5e605d'),shutterLine:col(live?'#8e918d':'#4a4c4a'),stripe:col(live?'#e8e4d2':'#5e5f5a'),redStripe:col(live?'#c23b2c':'#4a2c28'),
  blue:col('#3d6fd0'),chain:col(live?'#5d605c':'#3a3c3a'),crate:col(live?'#5b5e3f':'#46473c'),crate2:col(live?'#6e6448':'#4a473f'),rampSteel:col(live?'#4f5450':'#3a3d3b'),sheet:col(live?'#5d5a46':'#45443d')
 };
 PAL[k]=P0;return P0;
}

/* Draws the lorry `t` of class `cls` (a vehicle's class, or a convoy lorry's from trucks.js) with its build sheet, if it
   has one, at T (its drawn place), heading a, its ground g, in its paint hc. Returns where its marks go (its cab's doors),
   or null when it has no sheet (and is drawn as before). */
GL.lorryLook=function(t     ,cls     ,T     ,a     ,g     ,live     ,hc     ){
 const SIM=window.CinderSim&&CinderSim.Simulation,LM=SIM&&SIM.lorryModel,sim=K.sim();
 if(!LM||!sim)return null;
 const sh=cls&&cls.key&&LM.BUILD[cls.key]?LM.sheetFor(cls):LM.sheetOf(sim,t);
 if(!sh)return null;
 const px=K.kitPx(T.x,T.y,g+1),lod=px>=22?2:px>=9?1:0;
 const red=col(live?'#b23a2e':'#4f504a');
 const paint=cls.tender?red:hc;
 const CM=SIM.chassisModel,eng=CM&&CM.api&&CM.api.engOf?CM.api.engOf(cls,sh.run,(cls.mass||10)*1000):null;
 const D={t,sh,by:sh.by,T,a,g,live,lod,px,C:palette(live,hc,cls),hub:[],drive:eng&&eng.drive||[],
  paint,paintDark:shade(paint,.72),cab:paint,front:shade(paint,.85),canvas:shade(hc,1.08),canvasIn:shade(hc,.55),canvasRoll:shade(hc,.95),
  barrel:cls.tanker?shade(hc,1.12):paint,van:shade(hc,1.18)};
 wheels(D);
 chassis(D);
 const cb=sh.by.cab;
 if(cb&&cb.form){if(cb.form.kind==='bonnet')cabBonnet(D,cb);else cabFC(D,cb);
  if(D.lod>=1&&cb.form.kind!=='bonnet'){const A=sh.run.axles[0];arch(D,0,D.C.black,sh.B.tyreW+.1,-1.25,1.05);}}
 const kind=sh.B.body&&sh.B.body.kind;
 if(kind==='cargo')cargo(D);else if(kind==='tanker'||kind==='stank')tanker(D);else if(kind==='tender')tenderBody(D);else if(kind==='deck')deck(D);
 else if(kind==='fifth'){fifth(D);if(D.lod>=1)for(let i=1;i<sh.run.axles.length;i++)arch(D,i,D.C.black,sh.B.twinW*2+.14,-.95,.95);}
 else if(kind==='flat')flatDeck(D);else if(kind==='van')vanBox(D);else if(kind==='lowbed')lowBed(D);
 if(sh.B.trailer)trailerGear(D);
 /* anything a row has added of its own, as its box */
 for(const p of sh.parts)if(p.kind==='extra')box(D,p.x,p.y,p.z-p.h/2,p.l,p.w,p.h,D.paint);
 /* where its marks go: on the cab's doors; the recognition panel (an army's for its aircraft) on the tilt's roof, else the
    cab's */
 const c=cb&&cb.form,bd=sh.B.body||{};
 /* (articulated) a trailer's on its side near its front and on its roof or deck */
 if(!c&&sh.B.trailer){const half=sh.Bw/2,F=sh.B.front,Tl=sh.B.tail;
  if(kind==='van')return{mx:F-2.5,my:half+.012,mz:bd.z+1.6,px:(F+Tl)/2,pz:bd.top+.005};
  if(kind==='stank'){const b=sh.by.barrel;return{mx:b.x+3.5,my:b.w/2+.02,mz:b.z,px:b.x,pz:b.z+b.h/2+.06};}
  const zt=bd.z||1.2;return{mx:F-2.2,my:half+.02,mz:zt-.2,px:kind==='lowbed'?(Tl+bd.gx)/2:(F+Tl)/2,pz:zt+.005};}
 if(!c)return null;
 const onTilt=kind==='cargo'&&bd.tilt;
 return{mx:(c.door[0]+c.door[1])/2,my:c.w/2+.012,mz:c.belt-.48,px:onTilt?(bd.x0+bd.x1)/2:cb.x,pz:onTilt?bd.tilt+.005:c.roof+.005};
};
})();
