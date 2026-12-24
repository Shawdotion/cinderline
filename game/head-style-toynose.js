/* GENERATED from src/head-style-toynose.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The head (6.5; head-mesh.js): 'toynose', the style chosen from eight (2026-10-20, "a slightly longer toy nose").
   A smooth ball in the same rounded language as the capsule limbs and trunk, and the face circle made solid as the big
   nose: a short round barrel out along his gaze whose end is the circle, its edge rounded like a limb's end, flaring back
   into the ball so that it is one shape with the head. From the front it is his face; from the side, a nose; from the
   map, which way he looks. Hats, hair and a beard are soft shells that ride over the flare. The colours are lifted a
   little (LIFT) so the lit ball matches the capsules' brighter shading, and the shape is built once per kind of head and
   kept, then placed and coloured per man; a short full neck, the limbs' own capsule, sits it on his collar. A helmet keeps
   what the billboards gave it: its army's pattern printed on the cover (each triangle carries its own metres, laid flat
   along whichever way it faces most, so the print is sewn in panels as a cover is), the Fifth's tape band under its
   edge, and the night sight's mount on its front. */
(function(root){'use strict';
const HM=root.CinderHeadMesh;if(!HM)return;
const add=(a     ,b     )=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a     ,b     )=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a     ,k     )=>[a[0]*k,a[1]*k,a[2]*k];
const dot=(a     ,b     )=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a     ,b     )=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=(a     )=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];};
const TAU=Math.PI*2,LIFT=1.22;
/* his head's frame (x his gaze, y to his side, z up his neck); safe when he lies with his gaze along his neck */
function frame(o     ){
 const u=unit(o.up);let f=sub(o.fwd,mul(u,dot(o.fwd,u)));
 if(Math.hypot(f[0],f[1],f[2])<.2){f=sub([0,0,1],mul(u,u[2]));if(Math.hypot(f[0],f[1],f[2])<.2)f=sub([1,0,0],mul(u,u[0]));}
 f=unit(f);const l=cross(u,f),s=o.r/.11,c=o.c;
 return{s,f,l,u,c,local:(p     )=>{const d=sub(p,c);return[dot(d,f)/s,dot(d,l)/s,dot(d,u)/s];}};
}
/* One triangle into the shape being built. The game's cloth light turns a face's normal by which way it winds on the
   screen, and its projection is mirrored, so cloth is wound against its normals; then the side that faces the eye is
   the side lit, in the game as in the preview. */
function tri(T     ,a     ,b     ,c     ,na     ,nb     ,nc     ,col     ){
 const w=cross(sub(b,a),sub(c,a));if(Math.hypot(w[0],w[1],w[2])<1e-10)return;
 if(dot(w,add(add(na,nb),nc))>0)T.push([a,c,b,na,nc,nb,col]);else T.push([a,b,c,na,nb,nc,col]);
}
/* A sheet of rows of points, wrapping round when wrap; smooth normals from the faces about each point, turned away from
   ref; col(j) the colour of the band from row j, skip(j,i) a quad to leave out. */
function sheet(T     ,rows     ,col     ,wrap     ,ref     ,skip      ){
 const R=rows.length,C=rows[0].length,Q=wrap?C:C-1,fn       =[];
 for(let j=0;j<R-1;j++){const r=[];for(let i=0;i<Q;i++){const i1=(i+1)%C;r.push(cross(sub(rows[j+1][i1],rows[j][i]),sub(rows[j+1][i],rows[j][i1])));}fn.push(r);}
 let sgn=0;const nv       =rows.map((row     ,j     )=>row.map((p     ,i     )=>{let n=[0,0,0];
  for(const jj of [j-1,j])for(const ii of [i-1,i]){if(jj<0||jj>=R-1)continue;const k=wrap?(ii+C)%C:ii;if(k<0||k>=Q)continue;n=add(n,fn[jj][k]);}
  sgn+=dot(n,sub(p,ref));return n;}));
 /* a row gathered to a point (a pole) takes one normal from all round it, or the shading pinwheels */
 nv.forEach((row     ,j     )=>{const p=rows[j];if(Math.hypot(...sub(p[0],p[C>>1]))>1e-7)return;row.fill(row.reduce(add,[0,0,0]));});
 const f=sgn<0?-1:1;
 for(let j=0;j<R-1;j++)for(let i=0;i<Q;i++){
  if(skip&&skip(j,i))continue;const i1=(i+1)%C,c=typeof col==='function'?col(j):col;
  const A=unit(mul(nv[j][i],f)),B=unit(mul(nv[j][i1],f)),Cn=unit(mul(nv[j+1][i1],f)),D=unit(mul(nv[j+1][i],f));
  tri(T,rows[j][i],rows[j][i1],rows[j+1][i1],A,B,Cn,c);tri(T,rows[j][i],rows[j+1][i1],rows[j+1][i],A,Cn,D,c);
 }
}
const rimOf=(front     ,side     ,back     )=>(ph     )=>{const c=Math.cos(ph);return c>=0?side+(front-side)*c:side+(back-side)*-c;};
/* the head: Toy Ball's ball, near the old head's size, a touch squat, narrowing a little under the cheeks into the neck.
   (Helmets 7.265) at a man's proportions: the battle's head (helmets.ts S.headShape, ANSUR II's median man: 20 cm from brow
   to back, 16.2 across, 22.4 from chin to crown). The ball had been 22.2 by 21.4 by 21.8, as wide as a helmet, so a helmet
   on it could only be a skin over it; now there is room for the pads and the shell, and every hat sits on a head of a
   head's size. S.helmetModel.real false draws the old ball. */
const B0=[0,0,-.01],TAPER=.13;
const SHAPE=()=>{const C=root.CinderSim&&root.CinderSim.Simulation,H=C&&C.headShape,M=C&&C.helmetModel;return{H,M,RA:H&&!(M&&M.real===false)?H.RA:[.111,.107,.109],real:!!(H&&!(M&&M.real===false))};};
function head(e     ,ratio     ,human      ){
 const SH=SHAPE(),RA=SH.RA,HU=human&&SH.real?HM.human:null;
 const Df=[Math.cos(e),0,Math.sin(e)],E1=[-Math.sin(e),0,Math.cos(e)],E2=[0,1,0];
 const rEll=(d     )=>1/Math.sqrt((d[0]/RA[0])**2+(d[1]/RA[1])**2+(d[2]/RA[2])**2);
 const ball=(d     ,off     )=>{const p=add(B0,mul(d,rEll(d)+off));const z=(p[2]-B0[2])/RA[2];if(z<0)p[1]*=1-TAPER*z*z;return p;};
 const faceDir=(r     ,ps     )=>add(mul(Df,Math.cos(r)),mul(add(mul(E1,Math.cos(ps)),mul(E2,Math.sin(ps))),Math.sin(r)));
 const upDir=(th     ,ph     )=>[Math.sin(th)*Math.cos(ph),Math.sin(th)*Math.sin(ph),Math.cos(th)];
 const polar=(p     )=>{const d=sub(p,B0);return[Math.acos(Math.max(-1,Math.min(1,d[2]/(Math.hypot(d[0],d[1],d[2])||1)))),Math.atan2(d[1],d[0])];};
 /* the snout: as wide as the circle was, standing out about five and a half centimetres (the brief's "a slightly longer toy nose"), its end the circle; from its wall back it
    flares onto the ball along a cubic that leaves the wall straight and meets the ball's curve, so the two are one.
    (Helmets 7.265) on a head of a head's size it stands as far out of the face as it did, and is as wide against the head
    as it was (0.61 of its half breadth) */
 const fw=SH.real?.75:1,front=RA[0];
 const ws=Math.min(.078,Math.max(.045,ratio*.11*.88))*fw,rc=.025*fw,Lend=front+.052,t1=front+.019,rj=Math.asin(Math.min(.95,(ws+.015)/(SH.real?(RA[0]+RA[1]+RA[2])/3:.109)));
 const axial=(t     ,w     ,ps     )=>add(add(B0,mul(Df,t)),mul(add(mul(E1,Math.cos(ps)),mul(E2,Math.sin(ps))),w));
 const fillet=(s     ,ps     )=>{const P0=axial(t1,ws,ps),P1=ball(faceDir(rj,ps),0),P1b=ball(faceDir(rj+.01,ps),0);
  const k=Math.hypot(...sub(P1,P0))*1.1,m0=mul(Df,-k),m1=mul(unit(sub(P1b,P1)),k),s2=s*s,s3=s2*s;
  return add(add(mul(P0,2*s3-3*s2+1),mul(m0,s3-2*s2+s)),add(mul(P1,-2*s3+3*s2),mul(m1,s3-s2)));};
 /* how far the snout's flare stands off the ball, by angle from his gaze, so a hat's edge or a beard rides over it */
 const env       =[];for(let i=0;i<=12;i++){const p=sub(fillet(i/12,Math.PI/2),B0);env.push([Math.acos(dot(unit(p),Df)),Math.hypot(...p)-rEll(unit(p))]);}
 env.unshift([0,env[0][1]]);
 const over     =(r     )=>{if(r>=rj)return 0;for(let i=1;i<env.length;i++)if(r<=env[i][0]){const [a,ha]       =env[i-1],[b,hb]       =env[i];return Math.max(0,ha+(hb-ha)*(r-a)/((b-a)||1));}return 0;};
 /* (The face 7.365) on a man's head (head-human.ts) what lies on him lies on the egg where the egg is his head (the vault:
    every hat's and helmet's fit is as it was) and on his face, his jaw and his neck where they stand out of it */
 const atH=(d     ,off     )=>{const p=ball(d,0),q=sub(p,B0),l=Math.hypot(q[0],q[1],q[2])||1,u=[q[0]/l,q[1]/l,q[2]/l];return add(B0,mul(u,Math.max(l,HU.radius(u))+off));};
 const at=HU?atH:(d     ,off     )=>ball(d,off+(off>0?over(Math.acos(Math.max(-1,Math.min(1,dot(d,Df))))):0));
 /* (Helmets 7.265) the point on his head toward p (his head's frame), `off` out from it: where a strap lies on him */
 const onHead=(p     ,off     )=>HU?atH(unit(sub(p,B0)),off||0):ball(unit(sub(p,B0)),off||0);
 return{ws,rc,Lend,t1,rj,at,ball,axial,fillet,faceDir,upDir,polar,onHead,RA,real:SH.real,H:SH.H,e,Df,E1,E2,human:HU};
}
/* a shell over the head from the crown down to rim(phi), off out from it; its last rows given as [extra polar angle,
   offset], so an edge can roll out and tuck back in */
function shell(T     ,S     ,rim     ,off     ,edge     ,col     ,col2     ,nc     ,fr     ){
 const rows=[],ring=(f     )=>Array.from({length:nc},(_,i)=>f(TAU*i/nc));
 for(const t of fr)rows.push(ring((ph     )=>S.at(S.upDir(rim(ph)*t,ph),off)));
 for(const [dt,o2] of edge)rows.push(ring((ph     )=>S.at(S.upDir(rim(ph)+dt,ph),o2)));
 sheet(T,rows,(j     )=>j<fr.length-1?col:col2,true,B0);
}
/* colours by name, so one shape serves every man who wears it. (Helmets 7.265) and a helmet's own: its rubber edge, its
   inside, webbing, the dark polymer and metal of its fittings, a lens, a luminous tab, a loop panel */
const SKIN=0,FACE=1,HAIR=2,G1=3,G2=4,BAND=5,MOUNT=6,SLIT=7,TRIM=8,INSIDE=9,STRAP=10,METAL=11,LENS=12,GLOW=13,PATCH=14,PRO=15;
/* (The face 7.365) a man's face: what a corner of his skin blends toward (head-human.ts P_LIP ... P_DARK, in that order from
   LIP), his eyes' white, iris and pupil; and an airman's kit (flight-kit.ts): his visor's lens, his mask's soft face piece
   and its hard shell, its hose, a valve, the stripe on his visor's housing */
const LIP=16,FLUSH=18,STUBBLE=19,DARK=20,EYEW=21,IRIS=22,PUPIL=23,VISOR=24,MASK=25,MASKHARD=26,HOSE=27,VALVE=28,STRIPE=29;
const PAINT_SLOT=[SKIN,LIP,HAIR,FLUSH,STUBBLE,DARK];
/* (Helmets 7.265) HIS EARS. The ball had none, so a helmet's cut round them and what goes in or over them could not be seen.
   Each an ear's size (helmets.ts S.headShape.ear: 6.2 cm tall, 3.4 wide), set on the side of his head a little behind its
   middle and below it, leaned back: a lump whose front is fast to his head and whose rim stands out behind, most at its
   top and back, rolled back into his head behind it. */
function ears(T     ,S     ,skip     ){
 const E=S.H&&S.H.ear;if(!E)return;
 const RA=S.RA,n=10,side=(x     ,z     )=>{const q=1-((x-B0[0])/RA[0])**2-((z-B0[2])/RA[2])**2,zz=(z-B0[2])/RA[2];return RA[1]*Math.sqrt(Math.max(0,q))*(zz<0?1-TAPER*zz*zz:1);};
 const cl=Math.cos(E.lean),sl=Math.sin(E.lean);
 for(const sd of [1,-1]){
  if(skip&&skip(sd))continue;
  /* a point of the ear by where on its outline (a from its top, round toward its back) and how far out from its middle (rho) */
  const P=(a     ,rho     ,off     )=>{const u=Math.sin(a)*E.w/2*rho,v=Math.cos(a)*E.h/2*rho,x=E.x-u*cl+v*sl,z=E.z+v*cl+u*sl;return[x,sd*(side(x,z)+off),z];};
  const lift=(a     )=>{const back=(1-Math.sin(a))/2+.5*Math.max(0,Math.cos(a));return E.out*(.45+.55*Math.min(1,back));};
  const ring=(rho     ,f     )=>Array.from({length:n},(_,i)=>{const a=TAU*i/n;return P(a,rho,f(a));});
  sheet(T,[ring(0,()=>.003),ring(.55,(a     )=>.004+lift(a)*.45),ring(1,(a     )=>lift(a)),ring(1.03,(a     )=>lift(a)*.4),ring(.9,()=>-.002)],SKIN,true,[E.x,0,E.z]);
 }
}
/* (Muffs 7.267) WHAT IS IN OR OVER HIS EARS (ear-defence.ts, as the battle has it in or on: gl-world.ts hands it in as o.earpro):
     plug   a plug's stem standing out of the canal at the front of his ear, the maker's colour
     inear  an electronic earpiece in the bowl of his ear, dark, its cable down behind his jaw to his collar
     cups   electronic muffs: a domed cup on its dark cushion over each ear, a microphone's grille on its face and a knob under
            it; in his helmet's fittings' colour where it has them; the band over his crown where nothing is on his head over it
            (under a helmet it is the helmet's own business)
     muff   ear defenders: the same cups, plain, their band over his crown
   (Press to talk 7.415) and what he talks through (P.talk, headset.ts talkKitOf's look), on his left, clear of the stock at his
   other cheek:
     boom   a microphone on a stalk from the front of his left cup round to his lips, and that cup's cable down to his collar
     open   the set's own earpiece where he has no electronic cups: a flat pad on his left ear, open to the sound round him, with
            its boom and its cable, and a thin band over his crown where nothing is on his head over it */
function boom(T     ,S     ,from     ){
 /* its foam at the left corner of his lips: a man's own (head-human.ts MARK), or on the Toy Nose against the snout's lower left near
    its root, 4 mm clear of it and lying along its round toward his middle (under the snout is his helmet strap's cup) */
 const MK=S.human&&S.human.MARK,a=Math.PI+.95;
 const m=MK?[MK.mouth[0]+.013,-.024,MK.mouth[2]-.001]:S.axial(S.t1+.012,S.ws+.0115,a);
 const w=MK?[.004,.017,0]:mul(add(mul(S.E1,Math.sin(a)),mul(S.E2,-Math.cos(a))),.017),el=[m[0]-.05,-.078,m[2]-.004];
 rod(T,from,el,.0024,METAL,6);rod(T,el,m,.0024,METAL,6);rod(T,m,add(m,w),.0075,INSIDE,8);
}
function collarCable(T     ,from     ){
 const k=[from[0]-.012,from[1]*.86,(from[2]-.115)/2],d=[-.022,-.052,-.115];
 rod(T,from,k,.0018,METAL,5);rod(T,k,d,.0018,METAL,5);
}
/* a round bar from a to b, closed at both ends */
function rod(T     ,a     ,b     ,r     ,col     ,n     ){
 const d=unit(sub(b,a)),s=unit(cross(Math.abs(d[2])<.9?[0,0,1]:[1,0,0],d)),w=cross(d,s);
 const ring=(p     ,q     )=>Array.from({length:n},(_,i)=>{const t=TAU*i/n;return add(p,add(mul(s,q*Math.cos(t)),mul(w,q*Math.sin(t))));});
 sheet(T,[ring(a,0),ring(a,r),ring(b,r),ring(b,0)],col,true,mul(add(a,b),.5));
}
function earpro(T     ,S     ,P     ,crown         ){
 const E=S.H&&S.H.ear;if(!E||!P)return;
 const RA=S.RA,side=(x     ,z     )=>{const q=1-((x-B0[0])/RA[0])**2-((z-B0[2])/RA[2])**2,zz=(z-B0[2])/RA[2];return RA[1]*Math.sqrt(Math.max(0,q))*(zz<0?1-TAPER*zz*zz:1);};
 const cylY=(c     ,sd     ,len     ,r     ,col     ,n=10)=>{const ring=(y     ,rr     )=>Array.from({length:n},(_,i)=>{const q=TAU*i/n;return[c[0]+rr*Math.cos(q),c[1]+sd*y,c[2]+rr*Math.sin(q)];});
  sheet(T,[ring(0,r*.9),ring(len*.5,r),ring(len,r*.85),ring(len+.001,0)],col,true,[c[0],c[1]-sd*.05,c[2]]);};
 /* (Ear kit 7.284) cups he has off, round his neck (ear-kit.ts: where a man keeps his cups between loud moments): a cup at
    each side of his neck under his jaw, open to it, the band round the back of his neck from cup top to cup top (the neck
    15 cm under his head's middle and 6.5 either side of it: hands.ts's neck sites) */
 if(P.at==='neck'){
  if(P.look!=='cups'&&P.look!=='muff')return;
  const n=14,rz=.043,rx=.035,dep=P.look==='cups'?.03:.025;
  for(const sd of [1,-1]){const C=[-.012,sd*.066,-.155];
   const ring=(t     ,s     )=>Array.from({length:n},(_,i)=>{const q=TAU*i/n;return[C[0]+rx*s*Math.sin(q),C[1]+sd*dep*t,C[2]+rz*s*Math.cos(q)];});
   sheet(T,[ring(0,1.0),ring(.24,1.05)],INSIDE,true,[C[0],C[1]-sd*.05,C[2]]);
   sheet(T,[ring(.24,1.05),ring(.55,1.0),ring(.84,.78),ring(.98,.42),ring(1.0,0)],PRO,true,[C[0],C[1]-sd*.05,C[2]]);}
  const m=12,pts       =[];for(let i=0;i<=m;i++){const a=-Math.PI/2+Math.PI*i/m;pts.push([-.012-.072*Math.cos(a),(.066+dep*.5)*Math.sin(a),-.125+.01*Math.cos(a)]);}
  const w=[0,0,.0125];sheet(T,[pts.map((p     )=>sub(p,w)),pts.map((p     )=>add(p,w))],PRO,false,[-.012,0,-.13]);
  return;
 }
 if(P.talk==='open'){
  /* the pad: a disc on foam, flat to his ear */
  const n=14,r=.027,base=side(E.x,E.z)+E.out*.8,C=[E.x+.002,-base,E.z+.002];
  const ring=(t     ,s     )=>Array.from({length:n},(_,i)=>{const q=TAU*i/n;return[C[0]+r*s*Math.sin(q),C[1]-.016*t,C[2]+r*s*Math.cos(q)];});
  sheet(T,[ring(-.4,.95),ring(.4,1.05)],INSIDE,true,[C[0],C[1]+.05,C[2]]);
  sheet(T,[ring(.4,1.02),ring(.8,.96),ring(1,.7),ring(1.02,0)],METAL,true,[C[0],C[1]+.05,C[2]]);
  boom(T,S,[C[0]+.018,C[1]-.01,C[2]-.014]);collarCable(T,[C[0]-.004,C[1]-.006,C[2]-.026]);
  if(crown){const m=14,pts       =[];for(let i=0;i<=m;i++){const a=-Math.PI/2+Math.PI*i/m,d=[0,Math.sin(a),Math.cos(a)],p=add(B0,mul(d,1/Math.sqrt((d[1]/RA[1])**2+(d[2]/RA[2])**2)+.008));p[0]=E.x+.004;pts.push(p);}
   const w=[.006,0,0];sheet(T,[pts.map((p     )=>sub(p,w)),pts.map((p     )=>add(p,w))],METAL,false,[E.x,0,0]);}
 }
 for(const sd of [1,-1]){
  if(P.talk==='open'&&sd<0)continue;   // (that ear has the pad on it)
  if(P.look==='plug'||P.look==='inear'){
   const cx=E.canal[0],cz=E.canal[1],c=[cx,sd*(side(cx,cz)+.001),cz];
   if(P.look==='plug')cylY(c,sd,.008,.0045,PRO,8);
   else{cylY(c,sd,.011,.0085,METAL,10);
    /* its cable from the earpiece down behind his jaw to his collar */
    const a=[cx-.006,sd*(side(cx,cz)+.011),cz-.006],b=[cx-.016,sd*(side(cx-.016,cz-.05)+.004),cz-.05],d=[cx-.026,sd*.05,-.115];
    for(const [p0,p1] of [[a,b],[b,d]]){const w=[0,0,.0016];sheet(T,[[sub(p0,w),add(p0,w)],[sub(p1,w),add(p1,w)]],METAL,false,[0,0,0]);}}
  }else if(P.look==='cups'||P.look==='muff'){
   /* the cup: a dome on a cushion, its rim round his ear (6.2 by 3.4 cm) with room to spare */
   const n=16,rz=.043,rx=.035,dep=.03,base=side(E.x,E.z)+.004,C=[E.x,sd*base,E.z];
   const ring=(t     ,s     )=>Array.from({length:n},(_,i)=>{const q=TAU*i/n;return[C[0]+rx*s*Math.sin(q),C[1]+sd*dep*t,C[2]+rz*s*Math.cos(q)];});
   sheet(T,[ring(0,1.0),ring(.24,1.05)],INSIDE,true,[C[0],C[1]-sd*.05,C[2]]);
   sheet(T,[ring(.24,1.05),ring(.55,1.0),ring(.84,.78),ring(.98,.42),ring(1.0,0)],PRO,true,[C[0],C[1]-sd*.05,C[2]]);
   if(P.look==='cups'){
    /* the microphone's grille, forward on the cup's face, and the knob at its foot */
    const g=[C[0]+.012,C[1]+sd*(dep*.93),C[2]+.008];
    block(T,g,[.006,0,0],[0,sd*.0015,0],[0,0,.006],LENS);
    block(T,[C[0]-.004,C[1]+sd*(dep*.55),C[2]-rz*.98],[.006,0,0],[0,sd*.006,0],[0,0,.0045],METAL);
    if(P.talk==='boom'&&sd<0){boom(T,S,[C[0]+rx*.62,C[1]-dep*.5,C[2]-rz*.62]);collarCable(T,[C[0]-.004,C[1]-dep*.5,C[2]-rz]);}
   }
  }
 }
 /* the band over his crown, a hand off his head, from cup to cup */
 if(crown&&(P.look==='cups'||P.look==='muff')){
  const m=14,pts       =[];for(let i=0;i<=m;i++){const a=-Math.PI/2+Math.PI*i/m,d=[.0,Math.sin(a),Math.cos(a)];const p=add(B0,mul(d,1/Math.sqrt((d[1]/RA[1])**2+(d[2]/RA[2])**2)+.011));p[0]=E.x+.004;pts.push(p);}
  const w=[.0125,0,0];sheet(T,[pts.map((p     )=>sub(p,w)),pts.map((p     )=>add(p,w))],PRO,false,[E.x,0,0]);
 }
}
/* a small block: centre, its three half-axes (the last its outward one) */
function block(T     ,c     ,ax     ,ay     ,az     ,col     ){
 for(const [n,s] of [[ax,1],[ax,-1],[ay,1],[ay,-1],[az,1],[az,-1]]){
  const N=unit(mul(n,s)),o=[ax,ay,az].filter(v=>v!==n),q=(a     ,b     )=>add(add(add(c,mul(n,s)),mul(o[0],a)),mul(o[1],b));
  const A=q(-1,-1),B=q(1,-1),C=q(1,1),D=q(-1,1);tri(T,A,B,C,N,N,N,col);tri(T,A,C,D,N,N,N,col);
 }
}
function build(k     ){
 const S=head(k.e,k.ratio,k.human),T       =[],g=k.gear;let covered=null,bearded=null,under     =null;
 /* what he wears: soft shells that hug the ball, edges rolled */
 if(g==='helmet'&&k.hel&&HM.helmetBuild){
  /* (Helmets 7.265) his helmet as it is (helmet-mesh.ts, from helmets.ts's record): its shell over the pads, cut where its
     type is cut, and what is on it; the head under it hidden where the shell covers it */
  under=HM.helmetBuild(T,k.hel,{S,tri,sheet,block,B0,TAU,add,sub,mul,dot,cross,unit,lod:k.lod,dev:k.dev,tape:!!k.tb,lens:k.lens,
   C:{G1,G2,BAND,MOUNT,SLIT,TRIM,INSIDE,STRAP,METAL,LENS,GLOW,PATCH,SKIN,VISOR,MASK,MASKHARD,HOSE,VALVE,STRIPE}});
 }else if(g==='helmet'){
  const rim=rimOf(1.13,1.6,1.76);covered=rim;
  shell(T,S,rim,.017,[[.035,.026],[.085,.024],[.11,.008]],G1,G2,14,[0,.26,.5,.72,.88,1]);
  /* the Fifth's valley band: a tape round the cover just above the brim, its edges rolled down onto it */
  if(k.band){const nc=16,ring=(dt     ,o2     )=>Array.from({length:nc},(_,i)=>{const ph=TAU*i/nc;return S.at(S.upDir(rim(ph)+dt,ph),o2);});
   sheet(T,[ring(-.2,.018),ring(-.185,.023),ring(-.04,.023),ring(-.025,.018)],BAND,true,B0);}
  /* the night sight's mount: a small dark plate on the front of the helmet, over his brow */
  if(k.mount){const o_=S.upDir(.78,0),side=[0,1,0],v=unit(cross(side,o_)),at=S.at(o_,.017);
   block(T,add(at,mul(o_,.008)),mul(side,.022),mul(v,.017),mul(o_,.009),MOUNT);}
 }else if(g==='cap'){
  const rim=rimOf(1.24,1.5,1.66);covered=rim;
  shell(T,S,rim,.01,[[.03,.002]],G1,G1,14,[0,.3,.56,.8,.92,1]);
  /* the peak: a short rounded bill off the front of the band, with a little thickness at its edge */
  const top=[],low=[],m=8;
  for(let i=0;i<=m;i++){const ph=-1.15+2.3*i/m,base=S.at(S.upDir(rim(ph)-.05,ph),.005),q=Math.cos(ph*1.37);
   const out=add(base,[.074*q*Math.cos(ph*.7),.074*q*Math.sin(ph*.7)*.6,-.013*q]);top.push([base,out]);low.push([out,add(out,[0,0,-.006])]);}
  sheet(T,[top.map(p=>p[0]),top.map(p=>p[1])],G2,false,B0);
  sheet(T,[low.map(p=>p[0]),low.map(p=>p[1])],G2,false,B0);
 }else if(g==='beanie'){
  const rim=rimOf(1.3,1.58,1.72);covered=rim;
  shell(T,S,rim,.009,[[-.3,.017],[-.02,.017],[.025,.004]],G1,G2,14,[0,.3,.58,.86]);
 }else if(g==='boonie'){
  const rim=()=>1.28;covered=rim;
  shell(T,S,rim,.012,[],G1,G1,14,[0,.4,.75,1]);
  /* the brim, wide and soft, drooping to a rolled edge; its inner edge tucked up under the crown so no chink shows */
  const nc=16,ring=(t     ,dr     ,dz     )=>Array.from({length:nc},(_,i)=>{const ph=TAU*i/nc,b=S.at(S.upDir(1.2,ph),.004),w=(.205-Math.hypot(b[0],b[1]))*t+dr;
   return[b[0]+Math.cos(ph)*w,b[1]+Math.sin(ph)*w*.96,b[2]-.032*t*t-dz];});
  sheet(T,[ring(0,0,0),ring(.5,0,0),ring(1,0,0),ring(1,.004,.006),ring(1,-.002,.01)],G2,true,[0,0,-1]);
 }else if(g==='crewhelm'||g==='padded'||g==='tanker44'||g==='sidecap'){
  /* (Aboard 7.37.16) WHAT A VEHICLE'S CREW WEAR ON THEIR HEADS (crewmen.ts CREW_KIT):
       crewhelm  a crewman's helmet: a smooth shell low over the ears, an earphone cup on either side, the boom of its
                 microphone round from the left cup to his mouth
       padded    the padded tank helmet: cloth over the head, the ears and down the cheeks, three padded ridges from
                 his brow over the crown to the back, the earphones' bulges at his ears
       tanker44  the 1944 tank helmet: fibre and leather over the head and ears, ventilated ridges over the crown, its
                 goggles pushed up on the brow
       sidecap   a side cap, low on the head, the headphones' band over it and their cups on his ears */
  const ear     =(sd     ,th     ,off     ,hw     ,hh     ,ho     ,col     )=>{const o_=S.upDir(th,sd*Math.PI/2),at=S.at(o_,off);block(T,add(at,mul(o_,ho)),[hw,0,0],[0,0,hh],mul(o_,ho),col);};
  const ridge     =(alpha     ,ths     ,off     ,w     ,col     )=>{const ca=Math.cos(alpha),sa=Math.sin(alpha),rot=(d     )=>[d[0],d[1]*ca-d[2]*sa,d[1]*sa+d[2]*ca];
   const side=rot([0,1,0]);for(const th of ths){const d=rot(S.upDir(Math.abs(th),th<0?Math.PI:0)),p=S.at(d,off),along=unit(cross(side,d));
    block(T,add(p,mul(d,.006)),mul(along,.03),mul(side,w),mul(d,.007),col);}};
  if(g==='crewhelm'){
   const rim=rimOf(1.2,1.95,1.85);covered=rim;
   shell(T,S,rim,.02,[[.03,.022],[.06,.008]],G1,G2,14,[0,.26,.5,.72,.88,1]);
   for(const sd of [-1,1])ear(sd,1.72,.03,.032,.038,.012,G2);
   const cup=S.at(S.upDir(1.8,-Math.PI/2),.05),mouth=S.at(S.upDir(2.0,-.32),.035);
   for(const k of [.2,.45,.7])block(T,add(mul(cup,1-k),mul(mouth,k)),[.007,0,0],[0,.007,0],[0,0,.007],SLIT);
   block(T,mouth,[.011,0,0],[0,.011,0],[0,0,.011],SLIT);
  }else if(g==='padded'){
   const rim=rimOf(1.18,2.25,1.95);covered=rim;
   shell(T,S,rim,.022,[[.03,.016]],G1,G1,14,[0,.26,.5,.72,.88,1]);
   for(const a of [-.42,0,.42])ridge(a,[1.0,.72,.44,.16,-.16,-.44,-.72,-1.0],.028,.011,G2);
   for(const sd of [-1,1])ear(sd,1.7,.028,.034,.04,.01,G2);
  }else if(g==='tanker44'){
   const rim=rimOf(1.15,1.95,1.8);covered=rim;
   shell(T,S,rim,.022,[[.03,.018]],G1,G2,14,[0,.26,.5,.72,.88,1]);
   for(const a of [-.6,-.2,.2,.6])ridge(a,[.6,.32,.04,-.24,-.52,-.8],.027,.008,G2);
   for(const sd of [-1,1])ear(sd,1.75,.026,.03,.04,.01,G2);
   /* the goggles up on his brow, their strap round the helmet */
   for(const sd of [-1,1]){const o_=S.upDir(.8,sd*.36),at=S.at(o_,.034);block(T,add(at,mul(o_,.012)),[0,.026,0],[0,0,.02],mul(o_,.012),SLIT);}
  }else{
   const rim=rimOf(1.36,1.42,1.5);covered=rim;
   shell(T,S,rim,.012,[[.02,.004]],G1,G1,14,[0,.3,.56,.8,.92,1]);
   /* the headphones: the band from ear to ear over the cap, the cups on his ears */
   for(const th of [-1.5,-1.15,-.8,-.45,-.1,.25,.6,.95,1.3]){const d=S.upDir(Math.abs(th),th<0?-Math.PI/2:Math.PI/2),p=S.at(d,.03);block(T,add(p,mul(d,.004)),[.012,0,0],[0,0,.012],mul(d,.004),SLIT);}
   for(const sd of [-1,1])ear(sd,1.72,.012,.03,.034,.016,SLIT);
  }
 }else if(g==='kettle'){
  /* Steel 6.6: the kettle hat: a round steel crown and a broad brim sloping down all round, a militiaman's */
  const rim=()=>1.3;covered=rim;
  shell(T,S,rim,.016,[],G1,G1,14,[0,.3,.6,.85,1]);
  const nc=16,ring=(t     ,dz     )=>Array.from({length:nc},(_,i)=>{const ph=TAU*i/nc,b=S.at(S.upDir(1.22,ph),.012),w=.075*t;
   return[b[0]+Math.cos(ph)*w,b[1]+Math.sin(ph)*w,b[2]-.04*t-dz];});
  sheet(T,[ring(0,0),ring(.5,0),ring(1,0),ring(1,.005)],G2,true,[0,0,-1]);
 }else if(g==='coif'){
  /* a mail coif: the hood of the hauberk over the head, the cheeks and the neck, the face left open */
  const rim=rimOf(1.12,2.45,2.85);covered=rim;
  shell(T,S,rim,.014,[[.04,.02],[.08,.012]],G1,G2,14,[0,.25,.5,.72,.88,1]);
 }else if(g==='bascinet'){
  /* a bascinet (c. 1370): a crown drawn up to a point, down over the ears, its visor the snout in steel, and a mail
     aventail hung from its edge over the neck and shoulders */
  const rim=rimOf(1.42,2.15,2.45);covered=rim;
  const nc=14,rows=[];
  for(const t of [0,.12,.3,.55,.8,1]){const lift=.06*(1-t)*(1-t)*(1-t);rows.push(Array.from({length:nc},(_,i)=>{const ph=TAU*i/nc;return S.at(S.upDir(rim(ph)*Math.max(t,.02),ph),.016+lift);}));}
  sheet(T,rows,G1,true,B0);
  const av=(dt     ,o2     )=>Array.from({length:nc},(_,i)=>{const ph=TAU*i/nc;return S.at(S.upDir(Math.min(2.9,rim(ph)+dt),ph),o2);});
  sheet(T,[av(-.02,.016),av(.25,.03),av(.55,.05),av(.8,.07)],G2,true,B0,(j     ,i     )=>{const ph=TAU*i/nc;return Math.cos(ph)>.55;});
  /* Harness 6.8 (H2): the visor raised: the pig-faced snout in steel, a little bigger than his face, swung up about the
     pivots at his temples until it stands over his brow, and his face open under it */
  if(k.visorUp){const a=1.25,c=Math.cos(a),s=Math.sin(a),zc=.01,rot=(p     )=>{const z=p[2]-zc;return[p[0]*c-z*s,p[1],p[0]*s+z*c+zc];};
   const vr=(t     ,w     )=>Array.from({length:12},(_,i)=>rot(S.axial(t,w,TAU*i/12)));
   sheet(T,[vr(.06,S.ws+.03),vr(.11,S.ws+.022),vr(S.Lend-.01,S.ws+.006),vr(S.Lend+.012,.012),vr(S.Lend+.014,0)],G1,true,rot(add(B0,mul(S.faceDir(0,0),.1))));}
 }else if(g==='sallet'){
  /* a sallet (c. 1450): a rounded shell to the nose, its tail flaring out behind, a slit to see through; a bevor below
     covering the chin and the mouth. (The review of 6.8: an open sallet, the archer's, has no visor: its brim stops above
     his brows and his face is bare; the band at his chin is the bevor, drawn only while he has one on him.) */
  const rim=k.open?rimOf(1.3,1.9,2.3):rimOf(1.92,1.95,2.3);covered=rim;
  shell(T,S,rim,.017,[[.05,.028],[.12,.05],[.16,.052]],G1,G1,14,[0,.26,.5,.72,.88,1]);
  const n=9,band=(th     ,o2     )=>Array.from({length:n},(_,i)=>{const ph=-.95+1.9*i/(n-1);return S.at(S.upDir(th,ph),o2);});
  /* Harness 6.8 (H2): the visor raised: the front of the shell over the eyes swung up flush over the brow, the slit with it */
  if(k.open){}
  else if(k.visorUp){sheet(T,[band(.98,.03),band(1.08,.032),band(1.2,.03)],G1,false,B0);sheet(T,[band(1.11,.033),band(1.16,.033)],SLIT,false,B0);}
  else sheet(T,[band(1.43,.022),band(1.53,.022)],SLIT,false,B0);
  if(k.bevor)sheet(T,[band(1.85,.022),band(2.15,.026),band(2.45,.024),band(2.7,.012)],G2,false,B0);
 }else if(g==='headset'){
  /* (Aboard the Stork 7.104) A HEADSET over his own hair (an aircraft's mission crew, aew-cabin.ts): its band over his
     crown from ear to ear, a padded cup on either ear, the boom of its microphone round from his left cup to his mouth */
  if(k.hair){shell(T,S,rimOf(.98,1.52,2.02),.0075,[[.045,.001]],HAIR,HAIR,14,[0,.28,.52,.74,.9,1]);covered=rimOf(.9,1.45,1.95);}
  for(const th of [-1.45,-1.1,-.75,-.4,-.05,.3,.65,1,1.35]){const d=S.upDir(Math.abs(th),th<0?-Math.PI/2:Math.PI/2),p=S.at(d,.017);block(T,add(p,mul(d,.004)),[.011,0,0],[0,0,.011],mul(d,.004),G1);}
  for(const sd of [-1,1]){const o_=S.upDir(1.72,sd*Math.PI/2),at=S.at(o_,.012);block(T,add(at,mul(o_,.017)),[.034,0,0],[0,0,.041],mul(o_,.017),G1);}
  const cup=S.at(S.upDir(1.8,-Math.PI/2),.045),mouth=S.at(S.upDir(2.0,-.32),.03);
  for(const q of [.2,.45,.7])block(T,add(mul(cup,1-q),mul(mouth,q)),[.006,0,0],[0,.006,0],[0,0,.006],SLIT);
  block(T,mouth,[.011,0,0],[0,.011,0],[0,0,.011],SLIT);
 }else if(k.hair){
  shell(T,S,rimOf(.98,1.52,2.02),.0075,[[.045,.001]],HAIR,HAIR,14,[0,.28,.52,.74,.9,1]);
  covered=rimOf(.9,1.45,1.95);
 }
 if(k.beard){
  /* a beard round the jaw, under the nose and up to the ears, its edges rounded */
  const nc=9,t0=(ph     )=>{const a=Math.abs(ph);return a<1.2?1.98-.28*(a/1.2)**2:1.7-.1*(a-1.2)/.55;},t1=(ph     )=>2.95-.2*(Math.abs(ph)/1.75)**2;
  const rows=[[0,.0005],[.12,.007],[.5,.008],[.88,.007],[1,.0005]].map(([t,off])=>Array.from({length:nc+1},(_,i)=>{const ph=-1.75+3.5*i/nc;return S.at(S.upDir(t0(ph)+(t1(ph)-t0(ph))*t,ph),off);}));
  sheet(T,rows,HAIR,false,B0);
  bearded=(th     ,ph     )=>Math.abs(ph)<1.6&&th>t0(ph)+.1&&th<t1(ph)-.04;
 }
 /* (Helmets 7.265) his ears, where nothing he wears is over them: a crewman's helmet, a padded tank helmet, the 1944 tank
    helmet, a coif, a bascinet or a closed sallet covers them, a headset's cups are on them, and a helmet's shell over them
    hides them (its own test) */
 /* (Muffs 7.267) what is in or over his ears, on them: the band over his crown where nothing he wears is over it */
 /* (On his head 7.379) o.gearOnly: what he wears alone, without his head (a helmet turned on him, drawn in its own frame
    over his head drawn bare; one lying on the ground), so nothing of the head itself below */
 if(k.pro&&S.real&&!k.gearOnly)earpro(T,S,k.pro,!(g==='helmet'||g==='crewhelm'||g==='padded'||g==='tanker44'||g==='coif'||g==='bascinet'||g==='sallet'||g==='kettle'||g==='boonie'));
 if(k.ears&&S.real&&!k.gearOnly){const E=S.H.ear,overEars=g==='crewhelm'||g==='padded'||g==='tanker44'||g==='coif'||g==='bascinet'||g==='headset'||(g==='sallet'&&!k.open);
  if(!overEars)ears(T,S,under?(sd     )=>under([E.x,sd*.08,E.z+.012]):null);}
 /* the ball and its snout, turned about his gaze so the snout's end is a true circle: the end, its rounded edge, the
    wall, the flare, then the ball round to the back of his head; under a shell or the beard the ball's hidden quads
    are left out (the snout's own rows always drawn) */
 /* (The face 7.365, the Toy Nose kept 2026-12-15) but not under a jet pilot's oxygen mask: it closes over the snout as a
    real one closes over a man's nose and mouth (flight-kit.ts), and its test is worked in the snout's own frame, so the
    snout's rows inside it are left out too and nothing of the snout is drawn through it */
 const maskOn=!!(k.hel&&k.hel.type==='flight'&&k.hel.att&&k.hel.att.mask&&HM.flightKit);
 const hid=(covered||bearded||under)&&((p     )=>{if(under&&under(p))return true;const [th,ph]=S.polar(p);return covered&&th<covered(ph)-.08||bearded&&bearded(th,ph);});
 if(k.gearOnly){}else if(S.human)humanHead(T,S,k,hid);
 else{
 const NC=14,ring=(f     )=>Array.from({length:NC},(_,i)=>f(TAU*i/NC)),q=1-Math.SQRT1_2;
 const rows=[ring(()=>S.axial(S.Lend+.005,0,0)),ring((p     )=>S.axial(S.Lend,S.ws-S.rc,p)),ring((p     )=>S.axial(S.Lend-S.rc*q,S.ws-S.rc*q,p)),
  ring((p     )=>S.axial(S.Lend-S.rc,S.ws,p)),ring((p     )=>S.axial(S.t1,S.ws,p)),ring((p     )=>S.fillet(.5,p))];
 for(const k of [0,.27,.52,.77])rows.push(ring((p     )=>S.ball(S.faceDir(S.rj+(Math.PI-S.rj)*k,p),0)));
 rows.push(ring(()=>S.ball(mul(S.faceDir(0,0),-1),0)));
 sheet(T,rows,(j     )=>j<2?FACE:SKIN,true,B0,hid&&((j     ,i     )=>{if(j<6&&!maskOn)return false;const i1=(i+1)%NC;return hid(rows[j][i])&&hid(rows[j][i1])&&hid(rows[j+1][i])&&hid(rows[j+1][i1]);}));
 }
 /* each triangle's own metres, flat along whichever way it faces most: where a pattern is printed on it */
 for(const t of T){const w=cross(sub(t[1],t[0]),sub(t[2],t[0])),ax=Math.abs(w[0]),ay=Math.abs(w[1]),az=Math.abs(w[2]);
  const pr=az>=ax&&az>=ay?(p     )=>[p[0],p[1]]:ax>=ay?(p     )=>[p[1],p[2]]:(p     )=>[p[0],p[2]];t.push([...pr(t[0]),...pr(t[1]),...pr(t[2])]);}
 return pack(T);
}
/* (The face 7.365) A MAN'S HEAD in place of the ball (head-human.ts): its surface as a grid of rows from the crown down, each
   corner with its own normal, how open it is (its shade) and what its skin blends toward; the quads a hat, a helmet, a
   visor, a mask or a beard hides left out; then his eyes, each a ball in its socket (left out where a visor or a far look
   hides them). A corner's blend is kept with its triangle (vp: the slot, the share, the shade), an eye's triangles marked
   (eye: 1 his left, 2 his right) so the drawing can turn them where he looks. */
function humanHead(T     ,S     ,k     ,hid     ){
 const HU=S.human,G=HU.grid(k.hl),R=G.R,C=G.C;
 const H=hid?G.pos.map((row     )=>row.map((p     )=>!!hid(p))):null;
 const put=(j0     ,i0     ,j1     ,i1     ,j2     ,i2     )=>{
  const a=G.pos[j0][i0],b=G.pos[j1][i1],c=G.pos[j2][i2],na=G.nrm[j0][i0],nb=G.nrm[j1][i1],nc=G.nrm[j2][i2];
  const w=cross(sub(b,a),sub(c,a));if(Math.hypot(w[0],w[1],w[2])<1e-12)return;
  const va=[...G.pnt[j0][i0],G.shade[j0][i0]],vb=[...G.pnt[j1][i1],G.shade[j1][i1]],vc=[...G.pnt[j2][i2],G.shade[j2][i2]];
  const t     =dot(w,add(add(na,nb),nc))>0?[a,c,b,na,nc,nb,SKIN]:[a,b,c,na,nb,nc,SKIN];t.vp=t[1]===c?[va,vc,vb]:[va,vb,vc];T.push(t);};
 for(let j=0;j<R-1;j++)for(let i=0;i<C;i++){const i1=(i+1)%C;
  if(H&&H[j][i]&&H[j][i1]&&H[j+1][i]&&H[j+1][i1])continue;
  put(j,i,j,i1,j+1,i1);put(j,i,j+1,i1,j+1,i);}
 if(k.hl>=3)return;
 const E=HU.MARK.eye,part=[EYEW,IRIS,PUPIL];
 for(const sd of [1,-1]){
  if(hid&&hid([E[0]+HU.MARK.eyeR,sd*E[1],E[2]]))continue;
  for(const q of HU.eye(k.hl)){const at=(p     )=>[E[0]+p[0],sd*E[1]+p[1],E[2]+p[2]],a=at(q[0]),b=at(q[1]),c=at(q[2]);
   const w=cross(sub(b,a),sub(c,a)),fl=dot(w,add(add(q[3],q[4]),q[5]))>0;
   const t     =fl?[a,c,b,q[3],q[5],q[4],part[q[6]]]:[a,b,c,q[3],q[4],q[5],part[q[6]]];
   t.vp=fl?[[0,0,q[7]],[0,0,q[9]],[0,0,q[8]]]:[[0,0,q[7]],[0,0,q[8]],[0,0,q[9]]];t.eye=sd>0?1:2;T.push(t);}}
}
/* a kept shape packed flat: corners and normals nine numbers a triangle, the pattern's metres six, the colour one; (The
   face 7.362) and where any corner blends or is shaded, three numbers a triangle for that (the slot in three bits, the
   share in six, the shade in seven), and which eye each triangle is of */
function pack(T     ){
 /* (In his hands 7.370) a visor's lens after everything else: it is glass laid over what is behind it (his face, which the
    lens lets through at its tint squared, gl-core.ts), so his face must be drawn before it */
 {const g=T.filter((t     )=>t[6]===VISOR);if(g.length&&g.length<T.length)T=T.filter((t     )=>t[6]!==VISOR).concat(g);}
 const n=T.length,pos=new Float32Array(n*9),nrm=new Float32Array(n*9),uv=new Float32Array(n*6),col=new Uint8Array(n);
 let vp     =null,eye     =null;
 T.forEach((t     ,i     )=>{for(let k=0;k<3;k++){pos.set(t[k],i*9+k*3);nrm.set(t[3+k],i*9+k*3);}uv.set(t[7],i*6);col[i]=t[6];
  if(t.vp){if(!vp)vp=new Uint16Array(n*3);for(let k=0;k<3;k++){const q=t.vp[k];vp[i*3+k]=(q[0]&7)|(Math.round(Math.max(0,Math.min(1,q[1]))*63)<<3)|(Math.round(Math.max(0,Math.min(1,q[2]))*127)<<9);}}
  if(t.eye){if(!eye)eye=new Uint8Array(n);eye[i]=t.eye;}});
 return{n,pos,nrm,uv,col,vp,eye,d:null       ,e:0,ratio:0,kind:''};
}
/* (Close heads for less 7.378) A KEPT SHAPE'S DISTINCT CORNERS. Every corner of every triangle was turned into his head's
   frame and written whole into the frame's triangles, every frame: 9,413 of them for a man in a helmet a few metres off,
   though most stand at the same point, with the same normal, colour and print, as the corners of the five or six triangles
   round it (2,406 of those 9,413 are distinct). Each distinct corner is found once, by its own numbers to the bit (where it
   is, its normal, its print's metres, its colour's slot and blend, which eye it is of): ix holds each triangle's corners as
   indices into them. A frame then writes the distinct corners and an index a corner (gl-world.ts API.mesh), and the GPU
   draws the same triangles, in the same order, from the same numbers. The distinct corners' own numbers are laid out once
   in the order they are written, so a frame reads them in a line: g, eight each (where it is, its normal, its print's
   metres, the same 32-bit numbers as the shape's), and k, one word each (its colour's slot, which eye, its blend). */
function distinct(T     ){
 const n3=T.n*3,P=new Uint32Array(T.pos.buffer),N=new Uint32Array(T.nrm.buffer),W=new Uint32Array(T.uv.buffer),col=T.col,vp=T.vp,E=T.eye;
 let cap=1;while(cap<n3*2)cap<<=1;
 const tab=new Int32Array(cap).fill(-1),ix=new Uint32Array(n3),first=new Uint32Array(n3);let U=0;
 /* two corners the same: every number of theirs the same to the bit */
 const same=(c        ,e        )=>{const i=(c/3)|0,j=(e/3)|0,q=c*3,r=e*3,w=i*6+(c-i*3)*2,x=j*6+(e-j*3)*2;
  return P[q]===P[r]&&P[q+1]===P[r+1]&&P[q+2]===P[r+2]&&N[q]===N[r]&&N[q+1]===N[r+1]&&N[q+2]===N[r+2]&&W[w]===W[x]&&W[w+1]===W[x+1]&&
   col[i]===col[j]&&(!vp||vp[c]===vp[e])&&(!E||E[i]===E[j]);};
 for(let c=0;c<n3;c++){
  const i=(c/3)|0,q=c*3,w=i*6+(c-i*3)*2;
  let h=Math.imul(P[q],0x9E3779B1)^Math.imul(P[q+1],0x85EBCA77)^Math.imul(P[q+2],0xC2B2AE3D)^Math.imul(N[q],0x27D4EB2F)^Math.imul(N[q+1],0x165667B1)^
   Math.imul(N[q+2],0xD3A2646C)^Math.imul(W[w],0x2545F491)^Math.imul(W[w+1],0x61C88647)^(col[i]<<8)^(vp?vp[c]<<12:0)^(E?E[i]:0);
  h=Math.imul(h^(h>>>15),0x2C1B3C6D);h=(h^(h>>>12))&(cap-1);
  for(;;){const t=tab[h];if(t<0){tab[h]=U;first[U]=c;ix[c]=U++;break;}if(same(first[t],c)){ix[c]=t;break;}h=(h+1)&(cap-1);}
 }
 const g=new Float32Array(U*8),k=new Uint32Array(U),pos=T.pos,nrm=T.nrm,uv=T.uv;
 for(let j=0;j<U;j++){const c=first[j],i=(c/3)|0,q=c*3,w=i*6+(c-i*3)*2,o=j*8;
  g[o]=pos[q];g[o+1]=pos[q+1];g[o+2]=pos[q+2];g[o+3]=nrm[q];g[o+4]=nrm[q+1];g[o+5]=nrm[q+2];g[o+6]=uv[w];g[o+7]=uv[w+1];
  k[j]=(col[i]|(E?E[i]<<8:0)|(vp?vp[c]<<16:0))>>>0;}
 /* top: one past the highest colour slot it uses, so a frame fills that much of the palette and no more */
 let top=0;for(let i=0;i<T.n;i++)if(col[i]>=top)top=col[i]+1;
 return{U,ix,g,k,top};
}
/* (Close heads for less 7.378) the distinct corners turned into his head's frame and written in, ten numbers each as the
   frame's triangles keep them: the same sums, in the same order, as the corner-by-corner loop in draw, so every number is
   that loop's to the bit. A function of its own over arrays of numbers, so the optimiser keeps it however varied the heads
   that come through draw (draw itself it gave up and remade every few hundred heads). g and k: the distinct corners'
   numbers in a line (distinct, above). FR: his head's frame (its middle, its three axes, its scale), whether his eyes are
   turned and by how much, and where his eyes are; PAL and MATW: the colour and the material word of each slot; PCI: the
   colours a corner's skin blends toward */
const FR=new Float64Array(21),PAL=new Uint32Array(256),MATW=new Uint32Array(256),PCI=new Int32Array(24);
HM.distinct=distinct;   // (Already fought 7.407: carrier-mesh.ts, for what he wears)
function placeDistinct(U        ,g     ,k     ,f     ,u32     ,o        ,camo        ){
 const c0=FR[0],c1=FR[1],c2=FR[2],F0=FR[3],F1=FR[4],F2=FR[5],L0=FR[6],L1=FR[7],L2=FR[8],U0=FR[9],U1=FR[10],U2=FR[11],s=FR[12];
 const turn=FR[13]!==0,ecy=FR[14],esy=FR[15],ecp=FR[16],esp=FR[17],E0=FR[18],E1=FR[19],E2=FR[20];
 for(let j=0,e=0;j<U;j++,e+=8){
  const wd=k[j],ci=wd&255,p=wd>>>16,cv=camo!==0&&(ci===G1||ci===G2),colour=PAL[ci];
  let cw=colour;
  if(p){const br=colour&255,bg=(colour>>>8)&255,bb=(colour>>>16)&255,al=colour&0xff000000,w=((p>>>3)&63)/63,sh=(p>>>9)/127,m=(p&7)*3;
   cw=(al|(((bb+(PCI[m+2]-bb)*w)*sh)&255)<<16|(((bg+(PCI[m+1]-bg)*w)*sh)&255)<<8|(((br+(PCI[m]-br)*w)*sh)&255))>>>0;}
  let x=g[e],y=g[e+1],z=g[e+2],a=g[e+3],b=g[e+4],d=g[e+5];
  const ey=turn?(wd>>>8)&255:0;
  if(ey){const eyY=ey===1?E1:ey===2?-E1:0,px=x-E0,py=y-eyY,pz=z-E2,x1=px*ecp-pz*esp,z1=px*esp+pz*ecp,a1=a*ecp-d*esp,d1=a*esp+d*ecp;
   x=E0+x1*ecy-py*esy;y=eyY+x1*esy+py*ecy;z=E2+z1;const a2=a1*ecy-b*esy;b=a1*esy+b*ecy;a=a2;d=d1;}
  f[o]=c0+(F0*x+L0*y+U0*z)*s;f[o+1]=c1+(F1*x+L1*y+U1*z)*s;f[o+2]=c2+(F2*x+L2*y+U2*z)*s;f[o+3]=F0*a+L0*b+U0*d;f[o+4]=F1*a+L1*b+U1*d;f[o+5]=F2*a+L2*b+U2*d;
  if(cv){const uu=g[e+6]*s,vv=g[e+7]*s;f[o+6]=uu||0;f[o+7]=vv||0;}else{f[o+6]=0;f[o+7]=0;}
  u32[o+8]=cw;u32[o+9]=cv?camo:MATW[ci];o+=10;
 }
}
/* The shapes kept, the one used longest ago first. (Already fought 7.407) There were 96 at the most, and then all were let go at once:
   with a company round the camera, each helmet as finely as it is near and each face at the height it looks, there are a couple of
   hundred, and two or three were made again for every picture, a millisecond or two each. KEEP of them now, those used last. Of a
   shape whose distinct corners are found, all the corners as they were made (three quarters of it) are let go.
   One not kept is made, half a millisecond each: a crowd met for the first time had twenty made for one picture. So making them has a
   twentieth of the time that passes (BANK), and until it is made a man has the nearest of the same head: the same helmet and what is on
   it, his face up to a centimetre higher or lower. HM.owed counts those, so that who keeps a drawing of him asks again (gl-world.ts). */
const CACHE=new Map(),KEEP=600,KIN=new Map                        (),BANK={ms:6,at:0,share:.05,most:6,far:.1};
function draw(K     ,o     ,asMan      ){
 const F=frame(o);
 /* (The face 7.365) as a man's head (the style 'human'), where the battle's head is at a head's size; a closed visor of
    steel keeps the snout that is its shape (a bascinet's, a sallet's front) */
 const human=!!(asMan&&HM.human&&!o.visor&&SHAPE().real);
 /* the face circle's height and size, from where the game puts it; a man with none (the dead) keeps the usual face */
 let e=-.2,ratio=.68;
 if(o.face){const q=F.local(o.face.at);e=Math.max(-.4,Math.min(.15,.7*Math.atan2(q[2]-B0[2],Math.hypot(q[0],q[1]))));ratio=o.face.r/o.r;}
 /* (Already fought 7.407) to a fiftieth; a head under forty pixels across to a third of a pixel, so that men far off share a shape */
 const small=o.lod==='far',qe=small?16:50,qr=small?25:50;
 e=Math.round(e*qe)/qe;ratio=Math.round(ratio*qr)/qr;
 /* a man's face is where his head's own frame puts it (its up is already square to where he looks): no snout to tip */
 if(human){e=0;ratio=.68;}
 const g=o.gear==='helmet'||o.gear==='cap'||o.gear==='beanie'||o.gear==='boonie'||o.gear==='kettle'||o.gear==='coif'||o.gear==='bascinet'||o.gear==='sallet'||
  o.gear==='crewhelm'||o.gear==='padded'||o.gear==='tanker44'||o.gear==='sidecap'||o.gear==='headset'?o.gear:'bare';
 const k     ={e,ratio,gear:g,visor:!!o.visor,hair:(g==='bare'||g==='headset')&&o.hair!=null&&!o.bald,beard:!!o.beard,band:g==='helmet'&&o.band!=null,mount:g==='helmet'&&o.mount!=null};
 /* Harness 6.8 (H2): the visor up is a shape of its own (two to a helm, kept like the rest); a helm knocked round is the
    same shape turned on his head (below), never a kept shape of its own */
 k.visorUp=!!(k.visor&&o.visorUp);
 /* (the review of 6.8: an open sallet, and a sallet with no bevor under it; a caller that does not say has its bevor) */
 k.open=g==='sallet'&&!k.visor&&!!o.open;k.bevor=g==='sallet'&&o.bevor!==false;
 /* (Helmets 7.265) his helmet as the battle has it (helmets.ts S.helmetOf), how near he is (o.lod: 'near' every curve, 'mid'
    half of them), his goggles down over his eyes, up on his brow, or not on it ('-': by day they are in his pouch), and his
    ears, drawn on the head of a head's size */
 k.hel=g==='helmet'&&o.helmet&&HM.helmetBuild?o.helmet:null;k.lod=k.hel?(o.lod==='mid'||o.lod==='far'?o.lod:'near'):'';k.dev=k.hel&&k.hel.device?(o.nvg||'-'):'-';
 if(k.hel){k.tb=o.band!=null;k.band=false;k.mount=false;}
 k.ears=o.ears!==false;
 /* (The face 7.365) a man's head and how fine (0 the camera on his panel, 1 near, 2 mid, 3 far); an airman's visor, down
    over his eyes or up in its housing (flight-kit.ts) */
 k.human=human;k.hl=human?(o.lod==='close'?0:o.lod==='mid'?2:o.lod==='far'?3:1):0;
 k.lens=k.hel&&k.hel.att&&k.hel.att.visor?(o.lens==='down'?'down':'up'):'';
 /* (Muffs 7.267) what is in or over his ears (gl-world.ts o.earpro: {look, colour}); a man a few pixels across, nothing */
 k.pro=o.earpro&&(o.earpro.look||o.earpro.talk)&&o.lod!=='far'?{look:o.earpro.look||'',at:o.earpro.at||'',talk:o.earpro.talk||''}:null;   // (Ear kit 7.284) at: 'neck' for cups he has off; (Press to talk 7.415) talk: his microphone
 k.gearOnly=!!o.gearOnly;
 const kind=[g,k.hair,k.beard,k.band,k.mount,k.visor,k.visorUp,k.open,k.bevor,k.hel?k.hel.key:'',k.lod,k.dev,k.tb,k.ears,k.pro?k.pro.look+k.pro.at+'/'+k.pro.talk:'',SHAPE().real,k.human,k.hl,k.lens].join()+(k.gearOnly?'|gear':''),key=e+','+ratio+','+kind;
 let T=CACHE.get(key),lent=false;
 if(T&&!T.pos&&!(K.vert&&K.mesh))T=null;   // (a preview wants every corner)
 if(!T){
  const now=performance.now(),own=KIN.get(kind);BANK.ms=Math.min(BANK.most,BANK.ms+(now-BANK.at)*BANK.share);BANK.at=now;
  if(BANK.ms<0&&own&&K.vert&&K.mesh){let near=BANK.far;for(const w of own.values()){const d=Math.abs(w.e-e)+Math.abs(w.ratio-ratio);if(d<near){near=d;T=w;}}}
  if(T){lent=true;HM.owed=(HM.owed||0)+1;}
  else{
   T=build(k);T.e=e;T.ratio=ratio;T.kind=kind;if(K.vert&&K.mesh)T.d=distinct(T);BANK.ms-=performance.now()-now;
   while(CACHE.size>=KEEP){const old=CACHE.keys().next().value,gone=CACHE.get(old),m=KIN.get(gone.kind);CACHE.delete(old);if(m){m.delete(old);if(!m.size)KIN.delete(gone.kind);}}
   let m=KIN.get(kind);if(!m)KIN.set(kind,m=new Map());m.set(key,T);
  }
 }else CACHE.delete(key);
 if(!lent)CACHE.set(key,T);
 const lift=(c     )=>K.shade?K.shade(c,LIFT):c,sk=lift(o.skin),gc=o.gearCol!=null?lift(o.gearCol):sk;
 const C_=(h     ,fb     )=>K.col?lift(K.col(h)):fb;
 const pal=[sk,K.shade?K.shade(o.face&&o.face.col!=null?o.face.col:o.skin,LIFT*1.1):sk,o.hair!=null?lift(o.hair):sk,gc,o.gearCol2!=null?lift(o.gearCol2):gc,
  o.band!=null?lift(o.band):gc,o.mount!=null?lift(o.mount):gc,K.col?lift(K.col('#1d1f22')):gc,
  /* (Helmets 7.265) the rubber edge, the inside and its pads, webbing (his army's dark), the fittings' polymer, a lens, a
     luminous tab, a loop panel (the cover's own colour a shade down) */
  C_('#1b1c1d',gc),C_('#2b2c2a',gc),o.strap!=null?lift(o.strap):C_('#34362f',gc),C_(o.helmet&&o.helmet.fit||'#25272a',gc),C_('#121a1c',gc),C_('#a9d48a',gc),o.gearCol2!=null?lift(o.gearCol2):gc,
  /* (Muffs 7.267) what is in or over his ears: its own colour */
  o.earpro&&o.earpro.colour?C_(o.earpro.colour,gc):gc];
 /* (The face 7.365) the face's own colours from his skin and his hair (his lips, the flush of his cheeks, a day's beard, the
    dark of a nostril and of his lashes), his eyes; an airman's visor (dark, or gold), his mask and its hose */
 {const u8=(q     )=>[q&255,(q>>>8)&255,(q>>>16)&255],pk=(r     ,g     ,b     )=>((255<<24)|(Math.min(255,b|0)<<16)|(Math.min(255,g|0)<<8)|Math.min(255,r|0))>>>0;
  const s3=u8(sk),h3=u8(pal[HAIR]),H_=o.helmet||{};
  pal[LIP]=pk(s3[0]*.93+8,s3[1]*.63,s3[2]*.62);pal[17]=pal[LIP];pal[FLUSH]=pk(s3[0]*1.06,s3[1]*.88,s3[2]*.84);
  pal[STUBBLE]=pk(s3[0]*.64+h3[0]*.28,s3[1]*.66+h3[1]*.28,s3[2]*.68+h3[2]*.28);pal[DARK]=pk(s3[0]*.16,s3[1]*.12,s3[2]*.11);
  const raw=(h     ,fb     )=>K.col?K.col(h):fb;
  pal[EYEW]=raw('#d8d2c8',sk);pal[IRIS]=o.iris!=null?o.iris:raw('#4d3826',sk);pal[PUPIL]=raw('#060606',sk);
  pal[VISOR]=raw(o.tint==='gold'?'#c9a044':'#191c21',gc);pal[MASK]=raw(H_.maskCol||'#474b44',gc);pal[MASKHARD]=raw(H_.maskHard||'#8b8f89',gc);
  pal[HOSE]=raw(H_.hoseCol||'#34372f',gc);pal[VALVE]=raw('#242625',gc);pal[STRIPE]=o.stripe!=null?o.stripe:pal[G2];}
 /* a visor: the snout is steel (Steel 6.6: the bascinet's pig-faced visor, the sallet's front) */
 if(k.visor&&!k.visorUp){pal[SKIN]=gc;pal[FACE]=gc;}
 /* Harness 6.8 (H2): a helm a blow knocked round is turned about his neck, its slits off his eyes: with the visor down the
    face is the visor, so the whole head is turned. o.askew is the turn in radians, its sign the way the blow pushed it
    (harness.js u.harness.askewA: +1 to his left, -1 to his right, as S.harnessDress hands it on) */
 if(o.askew&&k.visor){const a=Math.max(-1.2,Math.min(1.2,Math.abs(o.askew)>1.6?.6*Math.sign(o.askew):o.askew)),ca=Math.cos(a),sa=Math.sin(a),f0=F.f,l0=F.l;
  F.f=[f0[0]*ca+l0[0]*sa,f0[1]*ca+l0[1]*sa,f0[2]*ca+l0[2]*sa];F.l=[l0[0]*ca-f0[0]*sa,l0[1]*ca-f0[1]*sa,l0[2]*ca-f0[2]*sa];}
 const {f,l,u,c}=F,s=F.s,mat=K.MAT_CLOTH||0;
 /* the cover's pattern: its palette number in the flags byte, a seed in the second (as the billboard helmet's, one for all) */
 const camo=g==='helmet'&&o.camo>0?(mat|(94<<8)|((o.camo&255)<<24))>>>0:0;
 const P=(q     )=>[c[0]+(f[0]*q[0]+l[0]*q[1]+u[0]*q[2])*s,c[1]+(f[1]*q[0]+l[1]*q[1]+u[1]*q[2])*s,c[2]+(f[2]*q[0]+l[2]*q[1]+u[2]*q[2])*s];
 /* every corner turned into his head's frame and written straight in (K.vert), or as triangles where there is no such
    call (a preview) */
 const {pos,nrm,uv,col}=T,V=K.vert,F0=f[0],F1=f[1],F2=f[2],L0=l[0],L1=l[1],L2=l[2],U0=u[0],U1=u[1],U2=u[2],c0=c[0],c1=c[1],c2=c[2];
 const at=new Float64Array(18);
 /* (The face 7.365) what each colour is made of, to the light: skin (its soft sheen), an eye and paint (a gloss), a visor's
    tinted glass (its share of the sky given back in the second byte: gold's 0.55, a dark lens's 0.14); cloth as before.
    gl-core.ts reads the finish from the flags byte (10 gloss, 11 a visor, 12 skin) */
 const MK=(fl     ,sh      )=>K.mat?K.mat(8,sh||0,0,fl):mat,mSkin=human?MK(12):mat,mGloss=MK(10),mVis=MK(11,o.tint==='gold'?140:36);
 const flightKit=!!(k.hel&&k.hel.type==='flight');
 const MATS       =[];for(let q=0;q<32;q++)MATS.push(q===SKIN||q===FACE?mSkin:q===EYEW||q===IRIS||q===PUPIL?mGloss:q===VISOR?mVis:
  flightKit&&(q===G1||q===G2||q===STRIPE||q===MASKHARD||q===VALVE||q===TRIM)?mGloss:mat);
 const vp=T.vp,eyeOf=T.eye,PC=vp?PAINT_SLOT.map((sl)=>{const q=pal[sl];return[q&255,(q>>>8)&255,(q>>>16)&255];}):null,cols=[0,0,0];
 /* his eyes turned where he looks, about their own middles (o.eyes: to his left and up, radians from his head's own gaze) */
 const EY=human?HM.human.MARK.eye:null,eyeTurn=eyeOf&&o.eyes&&(o.eyes[0]||o.eyes[1])?[Math.max(-.6,Math.min(.6,o.eyes[0]||0)),Math.max(-.45,Math.min(.45,o.eyes[1]||0))]:null;
 const ecy=eyeTurn?Math.cos(eyeTurn[0]):1,esy=eyeTurn?Math.sin(eyeTurn[0]):0,ecp=eyeTurn?Math.cos(eyeTurn[1]):1,esp=eyeTurn?Math.sin(eyeTurn[1]):0;
 /* (Close heads for less 7.378) where the frame's triangles take a mesh's distinct corners and an index a corner (gl-world.ts
    API.mesh), each distinct corner is turned and written once (distinct, placeDistinct, above); a caller without that call
    (a preview, a drawing of its own) has every corner as before */
 if(V&&K.mesh){
  const D=T.d||(T.d=distinct(T)),R=K.mesh(D.U,D.ix,T.n*3);T.pos=T.nrm=T.uv=null;
  FR[0]=c0;FR[1]=c1;FR[2]=c2;FR[3]=F0;FR[4]=F1;FR[5]=F2;FR[6]=L0;FR[7]=L1;FR[8]=L2;FR[9]=U0;FR[10]=U1;FR[11]=U2;FR[12]=s;
  FR[13]=eyeTurn?1:0;FR[14]=ecy;FR[15]=esy;FR[16]=ecp;FR[17]=esp;FR[18]=EY?EY[0]:0;FR[19]=EY?EY[1]:0;FR[20]=EY?EY[2]:0;
  for(let q=0;q<D.top;q++){PAL[q]=pal[q];MATW[q]=q<32?MATS[q]??mat:mat;}
  if(PC)for(let q=0;q<PC.length;q++){PCI[q*3]=PC[q][0];PCI[q*3+1]=PC[q][1];PCI[q*3+2]=PC[q][2];}
  placeDistinct(D.U,D.g,D.k,R.f,R.u,R.i*10,camo);
 }else
 for(let i=0;i<T.n;i++){
  const ci=col[i],cv=camo&&(ci===G1||ci===G2),colour=pal[ci],m=cv?camo:MATS[ci]??mat;
  cols[0]=cols[1]=cols[2]=colour;
  if(vp){const br=colour&255,bg=(colour>>>8)&255,bb=(colour>>>16)&255,al=colour&0xff000000;
   for(let k=0;k<3;k++){const q=vp[i*3+k];if(!q)continue;const w=((q>>>3)&63)/63,sh=(q>>>9)/127,p2=PC [q&7];
    cols[k]=(al|(((bb+(p2[2]-bb)*w)*sh)&255)<<16|(((bg+(p2[1]-bg)*w)*sh)&255)<<8|(((br+(p2[0]-br)*w)*sh)&255))>>>0;}}
  const ey=eyeTurn?eyeOf[i]:0,eyY=ey===1?EY[1]:ey===2?-EY[1]:0;
  for(let k=0;k<3;k++){const o=i*9+k*3,w=k*6;let x=pos[o],y=pos[o+1],z=pos[o+2],a=nrm[o],b=nrm[o+1],d=nrm[o+2];
   if(ey){const px=x-EY[0],py=y-eyY,pz=z-EY[2],x1=px*ecp-pz*esp,z1=px*esp+pz*ecp,a1=a*ecp-d*esp,d1=a*esp+d*ecp;
    x=EY[0]+x1*ecy-py*esy;y=eyY+x1*esy+py*ecy;z=EY[2]+z1;const a2=a1*ecy-b*esy;b=a1*esy+b*ecy;a=a2;d=d1;}
   at[w]=c0+(F0*x+L0*y+U0*z)*s;at[w+1]=c1+(F1*x+L1*y+U1*z)*s;at[w+2]=c2+(F2*x+L2*y+U2*z)*s;at[w+3]=F0*a+L0*b+U0*d;at[w+4]=F1*a+L1*b+U1*d;at[w+5]=F2*a+L2*b+U2*d;}
  if(V)for(let k=0;k<3;k++){const w=k*6;V(at[w],at[w+1],at[w+2],at[w+3],at[w+4],at[w+5],cols[k],m,cv?uv[i*6+k*2]*s:0,cv?uv[i*6+k*2+1]*s:0);}
  else K.tri([at[0],at[1],at[2]],[at[6],at[7],at[8]],[at[12],at[13],at[14]],colour,m,[at[3],at[4],at[5]],[at[9],at[10],at[11]],[at[15],at[16],at[17]],
   cv?Array.from(uv.subarray(i*6,i*6+6),(q     )=>q*s):null);
 }
 /* the neck: a short full one, the same rounded capsule as his limbs and in his body's own skin, from his collar into the
    underside of the ball, so the head sits on him rather than on a stick */
 /* (The face 7.365) a man's neck is in his head's own shape down to where it is cut: the column from his collar stands
    inside it, as wide (10.6 cm) */
 if(o.neckFrom&&K.seg){const b=human?P([-.022,0,-.125]):P([-.012,0,-.075]),w=human?.106*s:Math.max(2*(o.neckR||.04)*1.2,.096*s);
  K.seg(o.neckFrom[0],o.neckFrom[1],o.neckFrom[2],b[0],b[1],b[2],w,1,o.skin,(K.SEG_ROUND|0)|(K.SEG_SHADED|0));}
 return T.n+1;
}
HM.styles.toynose={label:'Toy Nose',note:'A smooth ball like the body, the face circle made solid as a round nose out along his gaze.',draw:(K     ,o     )=>draw(K,o,false)};
/* (The face 7.365) the same hats, helmets, hair and ears on a man's head (head-human.ts) */
HM.styles.human={label:'A man\'s head',note:'A skull, a brow, eyes with lids, a nose, lips, a chin and a jaw; every hat and helmet as it was.',draw:(K     ,o     )=>draw(K,o,true)};
})(typeof globalThis!=='undefined'?globalThis:this);
