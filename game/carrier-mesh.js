/* GENERATED from src/carrier-mesh.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Carriers 7.179 — his carrier as a solid. Browser only; drawing only.

   Near to, a man's carrier was six round segments (Side on 7.176): two to each plate, one for the cummerbund each side.
   That is the shape the clearance and his seat read, and it is right for them; drawn, it was a set of sausages whatever
   was in it. Here it is built as what it is, from what the battle says it is (body-armour.ts S.carrierOf, by way of kit.ts
   S.trunkOf, whose parts it shares its every measure with):

   A PLATE CARRIER. Two panels, front and back, each cut to the plate it was made for (the pocket's binding round a plate's
   outline: the shooter's cut at its top corners, the foot's corners rounded) and bound at its edges. With its plate in, a
   panel is the plate: rigid, curved across on the plate's radius and resting on his chest's foremost, its face as far off
   him as the plate and what is behind it (3.5 cm), standing off his chest at its edges where his chest falls away faster
   than the plate does. Without its plate, a panel is cloth: on his chest, as round as his chest, and below where his
   chest is fullest it hangs straight down; with only the soft insert in it 1.3 cm thick, empty half a centimetre and in
   shallow folds. The cummerbund round his sides from under the front panel to under the back, as thick as its soft
   armour, and over a side plate (6 by 8 in) a pocket standing out by the plate. Two padded straps over his shoulders,
   lying on him; a drag handle at the top of the back; the placard across the front that his magazines hang on.
   A SOFT VEST. Round all of him from his belt to the top of his chest, cut low under his arms, its shoulders wide, cloth on
   him as the empty panel is.

   The panels, the cummerbund and the placard carry webbing (MESH_FS: cloth flagged 128): rows of inch tape an inch apart,
   tacked every inch and a half. Every part is lit as cloth (the one light, or the battle's sun on the map: Dressed 7.175).
   The shape is built once for each carrier and trunk (kept: CinderCarrierMesh.shapes) and placed each frame in his trunk's
   frame. Farther off than minPx on the screen, the round parts are drawn, as they were.

   CinderCarrierMesh.draw(K, o) -> triangles written, or -1 (the caller draws the round parts)
     K gl-world.js's API (vert, MAT_CLOTH); o {pel (his pelvis joint, world), f, l, u (his trunk's frame: forward, to his
     left, up his spine), tl (his trunk's length), T (his trunk: kit.ts S.trunkOf, its vest with its carrier), pouch
     (whether his magazines hang on the front: the placard), cols (packed colours: cloth, binding, strap, placard, handle,
     its inside)}
   CinderCarrierMesh.shape(T, tl, CD, pouch) -> the shape, in his trunk's frame (forward, left, up from his pelvis), for a
     test or a preview: {pos, nrm (9 numbers a triangle), uv (6), ci (a colour's index), web (1 webbed), n}
   CinderCarrierMesh.px(GL, p, r)   how many pixels a thing of radius r at p is on the screen now (as CinderHeadMesh.px) */
(function(root     ){
'use strict';
const CM=root.CinderCarrierMesh=root.CinderCarrierMesh||{};
Object.assign(CM,{on:CM.on!==false,minPx:CM.minPx||15,max:512,stats:{carriers:0,tris:0,built:0},shapes:CM.shapes||new Map()});
const unit=(a     )=>{const l=Math.hypot(a[0],a[1],a[2]);return l>1e-12?[a[0]/l,a[1]/l,a[2]/l]:[1,0,0];};
const cross=(a     ,b     )=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const lerp=(a     ,b     ,t     )=>a+(b-a)*t;
const sim0=()=>root.CinderSim&&root.CinderSim.Simulation||null;
const KC0={r:.09,plateFrom:.45,from:.3,to:.83,sideTo:.75};
const kc=()=>{const S=sim0(),K=S&&S.kitModel&&S.kitModel.carrier;return K||KC0;};
const SIDE0={w:.152,h:.203,t:.02};
const sidePlate=()=>{const S=sim0(),C=S&&S.carrierModel;return C&&C.side||SIDE0;};

/* ---- his trunk where it lies on him (kit.ts S.trunkOf, gl-world.ts trunk3): a middle column and one each side at
   `spread`, each tapered from his pelvis to his chest and round past them; all in m, forward (F), to his left (L), up his
   trunk from his pelvis (U) ---------------------------------------------------------------------------------------- */
function cols(T     ,tl     ,U     ){
 const s=Math.max(0,Math.min(1,U/tl));let rm=lerp(T.mid[0],T.mid[1],s)/2,rs=lerp(T.side[0],T.side[1],s)/2;
 const d=U>tl?U-tl:U<0?-U:0;
 if(d>0){rm=Math.sqrt(Math.max(0,rm*rm-d*d));rs=Math.sqrt(Math.max(0,rs*rs-d*d));}
 return[rm,rs];
}
/* how far before his trunk's line his front is, L to his left of it, at U */
function frontAt(T     ,tl     ,L     ,U     ){
 const c=cols(T,tl,U),rm=c[0],rs=c[1],a=Math.abs(L);let f=a<rm?Math.sqrt(rm*rm-a*a):0;
 const d=a-T.spread;if(Math.abs(d)<rs)f=Math.max(f,Math.sqrt(rs*rs-d*d));
 return f;
}
/* how far out he is along a line from his trunk's line at th (0 forward, pi/2 to his left), at U */
function rayAt(T     ,tl     ,th     ,U     ){
 const c=cols(T,tl,U),rm=c[0],rs=c[1],s=Math.sin(th);let t=rm;
 for(const sg of [-1,1]){const cy=sg*T.spread,b=cy*s,q=b*b-(cy*cy-rs*rs);if(q>=0)t=Math.max(t,b+Math.sqrt(q));}
 return t;
}
/* the top of him at (F, L): his columns' round tops over his chest joint; -1 off him */
function topAt(T     ,tl     ,F     ,L     ){
 const rm=T.mid[1]/2,rs=T.side[1]/2;let h=-1;
 const q=rm*rm-F*F-L*L;if(q>0)h=Math.sqrt(q);
 const d=Math.abs(L)-T.spread,q2=rs*rs-F*F-d*d;if(q2>0)h=Math.max(h,Math.sqrt(q2));
 return h<0?-1:tl+h;
}

/* ---- the shape being built: triangles in his trunk's frame ------------------------------------------------------ */
const ZU=[0,0];
function tri(S     ,a     ,b     ,c     ,na     ,nb     ,nc     ,ta     ,tb     ,tc     ,ci     ,web     ){
 S.P.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);
 S.N.push(na[0],na[1],na[2],nb[0],nb[1],nb[2],nc[0],nc[1],nc[2]);
 S.UV.push(ta[0],ta[1],tb[0],tb[1],tc[0],tc[1]);S.C.push(ci);S.W.push(web?1:0);
}
/* a sheet of rows of points (round its columns when wrap), smooth normals from its neighbours; which side is lit is the
   shader's (cloth is lit on the side the eye sees: MESH_FS) */
function sheet(S     ,G     ,UVG     ,ci     ,web     ,wrap      ){
 const R=G.length,Cn=G[0].length,Q=wrap?Cn:Cn-1;
 const at=(j     ,i     )=>G[Math.max(0,Math.min(R-1,j))][wrap?(i+Cn)%Cn:Math.max(0,Math.min(Cn-1,i))];
 const NN=G.map((row     ,j     )=>row.map((_p     ,i     )=>{
  const a=at(j+1,i),b=at(j-1,i),c=at(j,i+1),d=at(j,i-1);
  return unit(cross([c[0]-d[0],c[1]-d[1],c[2]-d[2]],[a[0]-b[0],a[1]-b[1],a[2]-b[2]]));}));
 for(let j=0;j<R-1;j++)for(let i=0;i<Q;i++){const i1=(i+1)%Cn;
  const a=G[j][i],b=G[j][i1],c=G[j+1][i1],d=G[j+1][i];
  const ua=UVG?UVG[j][i]:ZU,ub=UVG?UVG[j][i1]:ZU,uc=UVG?UVG[j+1][i1]:ZU,ud=UVG?UVG[j+1][i]:ZU;
  tri(S,a,b,c,NN[j][i],NN[j][i1],NN[j+1][i1],ua,ub,uc,ci,web);
  tri(S,a,c,d,NN[j][i],NN[j+1][i1],NN[j+1][i],ua,uc,ud,ci,web);
 }
}
/* a face from its middle out to a closed ring */
function fan(S     ,ring     ,ci     ){
 const c=[0,0,0];for(const p of ring){c[0]+=p[0]/ring.length;c[1]+=p[1]/ring.length;c[2]+=p[2]/ring.length;}
 for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];
  const n=unit(cross([a[0]-c[0],a[1]-c[1],a[2]-c[2]],[b[0]-c[0],b[1]-c[1],b[2]-c[2]]));tri(S,c,a,b,n,n,n,ZU,ZU,ZU,ci,0);}
}
/* a band swept along a path: a rectangle across it, w wide along `side` and t thick square to the path in the plane it is
   drawn in; the four faces, its ends left open where they lie on what they are sewn to */
function band(S     ,path     ,side     ,w     ,t     ,ci     ){
 const n=path.length,G       =[[],[],[],[],[]];
 for(let k=0;k<n;k++){const a=path[Math.max(0,k-1)],b=path[Math.min(n-1,k+1)],p=path[k];
  const tg=unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),nr=unit(cross(tg,side));
  const o=(sw     ,sn     )=>[p[0]+side[0]*sw*w/2+nr[0]*sn*t/2,p[1]+side[1]*sw*w/2+nr[1]*sn*t/2,p[2]+side[2]*sw*w/2+nr[2]*sn*t/2];
  G[0].push(o(-1,1));G[1].push(o(1,1));G[2].push(o(1,-1));G[3].push(o(-1,-1));G[4].push(o(-1,1));}
 for(let r=0;r<4;r++)sheet(S,[G[r],G[r+1]],null,ci,false);
}
/* (Shouldered 7.423) a strap lying on what is under it: its underside's two edges, inner (A) and outer (B), and its top t off that,
   square to it; sg 1 on his left */
function laid(S     ,A     ,B     ,sg     ,t     ,ci     ){
 const n=A.length,A1       =[],B1       =[];
 for(let k=0;k<n;k++){const i=Math.max(0,k-1),j=Math.min(n-1,k+1);
  const tg=[A[j][0]+B[j][0]-A[i][0]-B[i][0],0,A[j][2]+B[j][2]-A[i][2]-B[i][2]],sd=[0,sg*(B[k][1]-A[k][1]),sg*(B[k][2]-A[k][2])],nr=unit(cross(sd,tg));
  A1.push([A[k][0]+nr[0]*t,A[k][1]+nr[1]*t,A[k][2]+nr[2]*t]);B1.push([B[k][0]+nr[0]*t,B[k][1]+nr[1]*t,B[k][2]+nr[2]*t]);}
 sheet(S,[A1,B1],null,ci,false);sheet(S,[B1,B],null,ci,false);sheet(S,[B,A],null,ci,false);sheet(S,[A,A1],null,ci,false);
}

/* ---- a panel, front (side 1) or back (-1) ----------------------------------------------------------------------- */
const NR=6,NC=8;
function panel(S     ,T     ,tl     ,CD     ,side     ,K     ){
 const V=T.vest,pl=CD.plates,stack=side>0?CD.front:CD.back,D2=T.mid[1]/2;
 const Ut=V.to*tl+K.r,Uf=K.plateFrom*tl-K.r,W=CD.w||.25;
 /* the pocket's outline: the plate's own with its binding round it (body-armour.ts CARRIER.edge) */
 const cutIn=(pl?pl.cut[0]:.055)+.0045,cutDn=(pl?pl.cut[1]:.065)+.021,rc=.02;
 const hw=(U     )=>{let h=W/2;const top=Ut-cutDn;if(U>top)h-=cutIn*(U-top)/cutDn;
  if(U<Uf+rc){const d=Uf+rc-U;h-=rc-Math.sqrt(Math.max(0,rc*rc-d*d));}return Math.max(.008,h);};
 const R=pl?pl.R:0,curve=(L     )=>R>0?R-Math.sqrt(Math.max(0,R*R-L*L)):0;
 const rows       =[];for(let j=0;j<=NR;j++)rows.push(Uf+(Ut-Uf)*j/NR);
 const inner       =[],outer       =[],uvo       =[];
 for(let j=NR;j>=0;j--){const U=rows[j],h=hw(U),ri       =[],ro       =[],ru       =[];
  for(let i=0;i<=NC;i++){const s=-1+2*i/NC,L=s*h;
   /* the face against him: a plate's back on his chest's foremost, curving away from him; without one the cloth on his
      chest, and hanging straight down below where it is fullest: the most forward his chest is at this same L in this row
      and every row above it (the cut narrows the rows near the top, so not a column's) */
   let fi;
   if(pl)fi=D2-curve(L);
   else{fi=0;for(let k=j;k<=NR;k++)fi=Math.max(fi,frontAt(T,tl,L,rows[k])+.001);}
   /* an empty pocket is slack: shallow folds across it (EST) */
   const fo=fi+stack+(!pl&&!CD.soft?.0018*Math.sin((Ut-U)/.07*Math.PI*2)*(1-s*s):0);
   ri.push([side*fi,L,U]);ro.push([side*fo,L,U]);ru.push([L,U]);}
  inner.unshift(ri);outer.unshift(ro);uvo.unshift(ru);}
 sheet(S,outer,uvo,0,true);
 /* the binding: round the outline from the face to the back, bulging out by half its thickness */
 const loop       =[];
 for(let i=0;i<=NC;i++)loop.push([outer[0][i],inner[0][i]]);
 for(let j=1;j<=NR;j++)loop.push([outer[j][NC],inner[j][NC]]);
 for(let i=NC-1;i>=0;i--)loop.push([outer[NR][i],inner[NR][i]]);
 for(let j=NR-1;j>=1;j--)loop.push([outer[j][0],inner[j][0]]);
 const n=loop.length,cU=(Uf+Ut)/2,ring       =[[],[],[]],back       =[];
 for(let k=0;k<n;k++){const a=loop[(k-1+n)%n][0],b=loop[(k+1)%n][0],p=loop[k][0],q=loop[k][1];
  let nl=b[2]-a[2],nu=-(b[1]-a[1]);if(nl*p[1]+nu*(p[2]-cU)<0){nl=-nl;nu=-nu;}
  const m=Math.hypot(nl,nu)||1,bw=Math.max(.004,stack/2);nl/=m;nu/=m;
  ring[0].push(p);ring[1].push([(p[0]+q[0])/2,p[1]+nl*bw,p[2]+nu*bw]);ring[2].push(q);back.push(q);}
 sheet(S,ring,null,1,false,true);
 fan(S,back,5);
 return{Ut,Uf,W,face:(L     )=>side*((pl?D2-curve(L):frontAt(T,tl,L,Ut)+.001)+stack)};
}

/* ---- the cummerbund, each side, from under the front panel round him to under the back ---------------------------- */
function cummerbund(S     ,T     ,tl     ,CD     ,K     ,W     ){
 const U0=K.from*tl,U1=K.sideTo*tl,sp=CD.side?sidePlate():null,cb=CD.cumber-(sp?sp.t:0),Uc=(U0+U1)/2;
 const D2=T.mid[1]/2,th0=Math.atan2(W/2-.015,D2*.8),RN=5,QN=10;
 const smooth=(x     )=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
 for(const sg of [1,-1]){
  const G       =[],UVG       =[],top       =[],bot       =[];
  for(let j=0;j<=RN;j++){const U=lerp(U0,U1,j/RN),row       =[],ru       =[];
   for(let i=0;i<=QN;i++){const th=sg*lerp(th0,Math.PI-th0,i/QN),r0=rayAt(T,tl,th,U);
    /* over a side plate the pocket stands out by the plate (flat-topped, eased in over 2 cm at its edges) */
    let bump=0;if(sp){const a=(Math.abs(th)-Math.PI/2)*r0;bump=sp.t*smooth((sp.w/2+.01-Math.abs(a))/.02)*smooth((sp.h/2+.01-Math.abs(U-Uc))/.02);}
    const r=r0+cb+bump;row.push([r*Math.cos(th),r*Math.sin(th),U]);ru.push([th*r0,U]);
    if(j===0)bot.push([r0*Math.cos(th),r0*Math.sin(th),U]);if(j===RN)top.push([r0*Math.cos(th),r0*Math.sin(th),U]);}
   G.push(row);UVG.push(ru);}
  sheet(S,G,UVG,0,true);
  /* its bound edges, top and foot, down onto him */
  sheet(S,[G[RN],top],null,1,false);sheet(S,[bot,G[0]],null,1,false);
 }
}

/* ---- the straps over his shoulders, lying on him, sewn to the panels' tops ----------------------------------------
   (Shouldered 7.423) They were laid on the round top of his trunk's columns, which is his body only where he is drawn as round
   segments. A man near the eye is drawn in his skin (gl-rig.ts), whose shoulders are 7 cm lower: his straps stood over
   them like a bag's handles. They lie on whichever he is drawn as (skin: rig-skin.ts over).
   A strap has the carrier's weight on it, so it is taut: from one panel's top to the other's each of its edges takes the
   shortest way over him, the upper hull of his shoulder under it. It touches him over the top and runs straight from
   there to each panel. His shoulder falls away outward and the outer edge with it, so the strap lies over to the slope.
   strapLine -> {F, a, b}: its underside at N+1 places from front to back, its inner edge's height and its outer's. */
const bedOf=(T     ,tl     ,skin     )=>{const RS=root.CinderRigSkin;
 return skin&&RS&&RS.over&&RS.skin?(F     ,L     )=>RS.over(T,tl,F,L):(F     ,L     )=>topAt(T,tl,F,L);};
/* h(i) at each of x: the least line over them all that bends only one way (the upper hull), at the same x */
function taut(x     ,h     ){
 const Q       =[],n=x.length,o       =[];
 for(let i=0;i<n;i++){
  while(Q.length>1){const a=Q[Q.length-2],b=Q[Q.length-1];if((h[b]-h[a])*(x[i]-x[a])<=(h[i]-h[a])*(x[b]-x[a]))Q.pop();else break;}
  Q.push(i);}
 for(let i=0,k=0;i<n;i++){while(k<Q.length-2&&i>Q[k+1])k++;const a=Q[k],b=Q[k+1];o.push(lerp(h[a],h[b],(x[i]-x[a])/(x[b]-x[a])));}
 return o;
}
const STRAP={N:14,off:.002};   // stretches from panel to panel; m, its underside off his jacket
function strapLine(T     ,tl     ,Ut     ,fF     ,fB     ,L     ,w     ,skin     ){
 const at=bedOf(T,tl,skin),sg=L<0?-1:1,N=STRAP.N,x       =[],a       =[],b       =[],F       =[];
 for(let k=0;k<=N;k++){const f=lerp(fF,fB,k/N),end=k===0||k===N;let hi=Ut,ho=Ut;
  if(!end){
   const h=[-.5,-.25,0,.25,.5].map((s     )=>at(f,L+sg*s*w));
   hi=h[0];ho=h[4];if(hi<0)hi=ho;if(ho<0)ho=hi;
   /* (and between its edges, where he is rounder than the straight line across) */
   let up=0;for(let i=1;i<4;i++)if(h[i]>0)up=Math.max(up,hi<0?0:h[i]-lerp(hi,ho,i/4));
   hi+=up+STRAP.off;ho+=up+STRAP.off;}
  F.push(f);x.push(k);a.push(hi);b.push(ho);}
 return{F,a:taut(x,a),b:taut(x,b)};
}
function straps(S     ,T     ,tl     ,Ut     ,front     ,back     ,wide     ,skin     ){
 const Lc=wide?.09:.085,w=wide?.07:.045,t=.012;
 for(const sg of [1,-1]){const L=sg*Lc,fF=front(L)-.01,fB=back(L)+.01,Q=strapLine(T,tl,Ut,fF,fB,L,w,skin),n=Q.F.length;
  /* its underside, inner edge and outer: down the front panel's face, over him, down the back's */
  const A       =[[fF,L-sg*w/2,Ut-.05]],B       =[[fF,L+sg*w/2,Ut-.05]];
  for(let k=0;k<n;k++){A.push([Q.F[k],L-sg*w/2,Q.a[k]]);B.push([Q.F[k],L+sg*w/2,Q.b[k]]);}
  A.push([fB,L-sg*w/2,Ut-.05]);B.push([fB,L+sg*w/2,Ut-.05]);
  laid(S,A,B,sg,t,2);
  S.strap=S.strap||{t,Ut};S.strap[sg>0?'l':'r']={L,w,F:Q.F,a:Q.a,b:Q.b};
 }
}
/* the drag handle: a loop of tape standing up off the back panel's top */
function handle(S     ,Ut     ,fB     ){
 const path       =[],F=fB-.006;
 for(let k=0;k<=8;k++){const a=Math.PI*k/8;path.push([F,-.04*Math.cos(a),Ut-.015+.045*Math.sin(a)]);}
 band(S,path,[1,0,0],.025,.005,4);
}
/* the placard across the front, under his magazines (kit.ts KM.carrierSites: they hang on its face), as wide as their row
   (the six sites from 13 cm to his right to 12 to his left, and half a pouch each end) */
function placard(S     ,tl     ,face     ){
 const U0=.32*tl,U1=.6*tl,L0=-.16,L1=.15,f0=face(0)-.002,f1=f0+.006;
 const P=(F     ,L     ,U     )=>[F,L,U];
 const fr=[[P(f1,L1,U0),P(f1,L0,U0)],[P(f1,L1,U1),P(f1,L0,U1)]];
 sheet(S,fr,[[[L1,U0],[L0,U0]],[[L1,U1],[L0,U1]]],3,true);
 sheet(S,[[P(f0,L0,U1),P(f0,L1,U1)],[P(f1,L0,U1),P(f1,L1,U1)]],null,1,false);
 sheet(S,[[P(f1,L0,U0),P(f1,L1,U0)],[P(f0,L0,U0),P(f0,L1,U0)]],null,1,false);
 sheet(S,[[P(f0,L0,U0),P(f0,L0,U1)],[P(f1,L0,U0),P(f1,L0,U1)]],null,1,false);
 sheet(S,[[P(f1,L1,U0),P(f1,L1,U1)],[P(f0,L1,U0),P(f0,L1,U1)]],null,1,false);
}

/* ---- a soft vest: round all of him from his belt, cut low under his arms -------------------------------------------- */
function vest(S     ,T     ,tl     ,CD     ,K     ,pouch     ,skin     ){
 const U0=K.from*tl-.09,Ut=K.to*tl+K.r,Ua=K.sideTo*tl+.03,QN=20,RN=6,t=CD.front;
 const topAt2=(th     )=>lerp(Ua,Ut,Math.pow(Math.abs(Math.cos(th)),.6));
 const G       =[],UVG       =[],hang=new Array(QN).fill(0);
 for(let j=RN;j>=0;j--){const row       =[],ru       =[];
  for(let i=0;i<QN;i++){const th=-Math.PI+2*Math.PI*i/QN,U=lerp(U0,topAt2(th),j/RN);
   hang[i]=Math.max(hang[i],rayAt(T,tl,th,U)+.001);const r=hang[i]+t;
   row.push([r*Math.cos(th),r*Math.sin(th),U]);ru.push([th*.15,U]);}
  G.unshift(row);UVG.unshift(ru);}
 /* (plain cloth: a soft vest has no webbing, which tells it from a plate carrier at a glance) */
 sheet(S,G,UVG,0,false,true);
 const edge=(j     )=>G[j].map((p     )=>{const m=Math.hypot(p[0],p[1])||1,k=(m-t)/m;return[p[0]*k,p[1]*k,p[2]];});
 sheet(S,[G[RN],edge(RN)],null,1,false,true);sheet(S,[edge(0),G[0]],null,1,false,true);
 const fr=(L     )=>Math.max(frontAt(T,tl,L,Ut)+.001+t,.02),bk=(L     )=>-fr(L);
 straps(S,T,tl,Ut-.01,fr,bk,true,skin);
 /* his magazines on a placard across its front, as on a plate carrier (the vest is round, the row of pouches straight) */
 if(pouch)placard(S,tl,(L     )=>frontAt(T,tl,0,.45*tl)+.001+t);
}

/* ---- the shape for a carrier and a trunk, kept --------------------------------------------------------------------- */
function build(T     ,tl     ,CD     ,pouch     ,skin     ){
 const S     ={P:[],N:[],UV:[],C:[],W:[]},K=kc();
 if(CD.kind==="softvest")vest(S,T,tl,CD,K,pouch,skin);
 else{
  const F=panel(S,T,tl,CD,1,K),B=panel(S,T,tl,CD,-1,K);
  cummerbund(S,T,tl,CD,K,F.W);
  straps(S,T,tl,F.Ut,F.face,B.face,false,skin);
  handle(S,B.Ut,B.face(0));
  if(pouch)placard(S,tl,F.face);
 }
 CM.stats.built++;
 const sh     =made(S);sh.strap=S.strap;
 return sh;
}
const mm=(x     )=>Math.round(x*1000),q5=(x     )=>Math.round(x*200);
/* a carrier's shape for a trunk, kept: its measures to 5 mm and the trunk's length to a centimetre (a shape that differs by
   less is not to be seen), so men of a build share one; a man also keeps his own on his dress (gl-world.ts carrierSolid), so
   a frame asks this only when his carrier or his trunk has changed. skin: he is drawn in his skin (gl-rig.ts), so its
   straps lie on that and not on his trunk's columns */
CM.shape=function(T     ,tl     ,CD     ,pouch     ,skin      ){
 const tq=Math.round(tl*100),RS=root.CinderRigSkin,sk=skin&&RS&&RS.skin?RS.rev:0;
 const key=CD.key+'|'+q5(T.mid[0])+','+q5(T.mid[1])+','+q5(T.side[0])+','+q5(T.side[1])+','+q5(T.spread)+'|'+tq+'|'+(pouch?1:0)+'|'+sk;
 const M=CM.shapes;let s=M.get(key);
 if(s){M.delete(key);M.set(key,s);return s;}
 const Tq={mid:[q5(T.mid[0])/200,q5(T.mid[1])/200],side:[q5(T.side[0])/200,q5(T.side[1])/200],spread:q5(T.spread)/200,vest:T.vest};
 s=build(Tq,tq/100,CD,pouch,sk);M.set(key,s);
 if(M.size>CM.max)M.delete(M.keys().next().value);
 return s;
};
/* (Shouldered 7.423) the top of what lies over his shoulder at (F, L): his strap's outer face across its breadth, or his
   jacket; for a cable or a cord laid over it (kit-draw.ts). G his outfit's geometry (outfit.ts S.outfitGeom) */
CM.shoulderAt=function(G     ,F     ,L     ,skin      ){
 const V=G.T.vest,CD=V&&V.carrier,RS=root.CinderRigSkin,sk=skin&&RS&&RS.skin?RS.rev:0;
 let c=G.strapOf;if(!c||c.sk!==sk)c=G.strapOf={sk,s:CD&&CD.kind?CM.shape(G.T,G.tl,CD,true,skin).strap:null,at:new Map()};
 /* (a cable asks for the same few places every frame: each kept with his outfit's geometry, to a tenth of a millimetre) */
 const key=Math.round(F*1e4)*65536+Math.round(L*1e4),had=c.at.get(key);if(had!==undefined)return had;
 let h=bedOf(G.T,G.tl,skin)(F,L);
 if(c.s){
  const q=c.s&&c.s[L<0?'r':'l'],n=q?q.F.length-1:0;
  if(q&&Math.abs(L-q.L)<=q.w/2+.003&&F<=q.F[0]&&F>=q.F[n]){
   const x=(F-q.F[0])/(q.F[n]-q.F[0])*n,k=Math.min(n-1,Math.floor(x)),s=Math.max(0,Math.min(1,.5+(Math.abs(L)-Math.abs(q.L))/q.w));
   h=Math.max(h,lerp(lerp(q.a[k],q.a[k+1],x-k),lerp(q.b[k],q.b[k+1],x-k),s)+c.s.t*1.08);}   // (1.08: up through a strap lying over at 20 degrees or so)
 }
 c.at.set(key,h);
 return h;
};
/* how many pixels a thing of radius r at p is on the screen now: through a scope (POV.glass) by its magnification, for the
   scope's picture is drawn from the same frame's triangles */
CM.px=function(G     ,p     ,r     ){
 const P=G&&G.pov,I=G&&G.internal;
 if(P&&P.on&&P.eye){const d=Math.hypot(p[0]-P.eye.x,p[1]-P.eye.y,p[2]-P.eye.z)||1,g=P.glass,m=g&&g.mag>1?g.mag:1;return r*(P.focalPx||600)*m/d;}
 const v=I&&I.view;return r*(v&&v.k||1)*(I&&I.dpr||1);
};
CM.draw=function(K     ,o     ){
 if(!CM.on||!K||!K.vert||!o||!o.T||!o.T.vest)return -1;
 const CD=o.CD||o.T.vest.carrier;if(!CD||!CD.kind)return -1;
 const sh=o.shape||CM.shape(o.T,o.tl,CD,o.pouch),n=place(K,sh,o.pel,o.f,o.l,o.u,o.cols,o.pat|0);
 CM.stats.carriers++;
 return n;
};

/* ---- THE KIT ON HIM, AS SOLIDS ------------------------------------------------------------------------------------
   (Decided 2026-11-28: no more simplified basic shapes.) Every pouch, radio, bottle, grenade, knife and
   tool on him had been a round segment or two, and his pack a round segment the size of a barrel. Each is built here as
   what it is from rounded solids: a superellipsoid, |x/a|^(2/e2) + |y/b|^(2/e2) raised to e2/e1, plus |z/c|^(2/e1), equal to
   one, which with small exponents is a box with its edges rounded as cloth over a frame is, and with e2 = 1 a cylinder
   with flat ends; its normals from the same formula (no seams, no dark poles). In its own frame (forward out from him,
   across, up) at the site the battle hangs it on (kit-draw.ts), each kind built once and kept. */
function sq(S     ,C     ,H     ,e1     ,e2     ,ci     ,web     ,A      ,NT=8,NP=4){
 const pw=(v     ,e     )=>Math.sign(v)*Math.pow(Math.abs(v),e);
 const X=A?A[0]:[1,0,0],Y=A?A[1]:[0,1,0],Z=A?A[2]:[0,0,1];
 const P=(x     ,y     ,z     )=>[C[0]+X[0]*x+Y[0]*y+Z[0]*z,C[1]+X[1]*x+Y[1]*y+Z[1]*z,C[2]+X[2]*x+Y[2]*y+Z[2]*z];
 const N=(x     ,y     ,z     )=>unit([X[0]*x+Y[0]*y+Z[0]*z,X[1]*x+Y[1]*y+Z[1]*z,X[2]*x+Y[2]*y+Z[2]*z]);
 const G       =[],NN       =[],UVG       =[],ra=(H[0]+H[1])/2;
 for(let j=0;j<=NP;j++){const ph=-Math.PI/2+Math.PI*j/NP,cp=Math.cos(ph),sp=Math.sin(ph),row       =[],nr       =[],ur       =[];
  for(let i=0;i<NT;i++){const th=-Math.PI+2*Math.PI*i/NT,ct=Math.cos(th),st=Math.sin(th);
   row.push(P(H[0]*pw(cp,e1)*pw(ct,e2),H[1]*pw(cp,e1)*pw(st,e2),H[2]*pw(sp,e1)));
   nr.push(N(pw(cp,2-e1)*pw(ct,2-e2)/H[0],pw(cp,2-e1)*pw(st,2-e2)/H[1],pw(sp,2-e1)/H[2]));
   ur.push([th*ra,H[2]*pw(sp,e1)]);}
  G.push(row);NN.push(nr);UVG.push(ur);}
 for(let j=0;j<NP;j++)for(let i=0;i<NT;i++){const i1=(i+1)%NT;
  if(j>0)tri(S,G[j][i],G[j][i1],G[j+1][i1],NN[j][i],NN[j][i1],NN[j+1][i1],UVG[j][i],UVG[j][i1],UVG[j+1][i1],ci,web);
  if(j<NP-1)tri(S,G[j][i],G[j+1][i1],G[j+1][i],NN[j][i],NN[j+1][i1],NN[j+1][i],UVG[j][i],UVG[j+1][i1],UVG[j+1][i],ci,web);}
}
/* a thin slab hinged at h, running d (a unit direction in the forward-up plane) for len: an open flap */
function flap(S     ,h     ,d     ,len     ,half     ,ci     ){
 const Z=d,Y=[0,1,0],X=unit(cross(Y,Z));
 sq(S,[h[0]+d[0]*len/2,h[1]+d[1]*len/2,h[2]+d[2]*len/2],[.003,half,len/2],.3,.3,ci,0,[X,Y,Z],8,4);
}
const RE=.25,FE=.15;   // the exponents: a pouch's rounding, a firm thing's
/* each kind: its colours (kit-draw.ts PAL's names, and a shade), and how it is built, in its site's frame */
const GEAR     ={
 /* a magazine's pouch on the placard, open topped: the magazine's top over it when there is one; empty, its flap open */
 mag:{cols:[['pouch',1],['pouch',.8],['mag',1]],build(S     ,v     ){sq(S,[0,0,-.015],[.031,.0285,.06],RE,RE,0,0);
  if(v==='empty')flap(S,[.026,0,.045],unit([.86,0,.51]),.05,.0285,1);else sq(S,[0,0,.063],[.027,.011,.026],FE,FE,2,0);}},
 grenade:{cols:[['olive',1],['olive',.78]],build(S     ){sq(S,[0,0,-.006],[.033,.034,.04],RE,RE,0,0);sq(S,[.002,0,.036],[.035,.036,.009],RE,RE,1,0);}},
 smoke:{cols:[['smoke',1],['black',1]],build(S     ){sq(S,[0,0,0],[.025,.025,.06],FE,1,0,0);sq(S,[0,0,.067],[.016,.016,.008],FE,1,1,0);}},
 knife:{cols:[['black',1],['leather',1]],build(S     ){sq(S,[0,0,.05],[.014,.012,.07],RE,.6,0,0);sq(S,[0,0,-.07],[.016,.01,.05],RE,RE,1,0);}},
 bayonet:{cols:[['black',1]],build(S     ){sq(S,[0,0,.08],[.015,.013,.12],RE,.6,0,0);sq(S,[0,0,-.095],[.016,.01,.055],RE,RE,0,0);}},
 spade:{cols:[['olive',1],['wood',1]],build(S     ){sq(S,[0,0,-.125],[.022,.062,.078],RE,RE,0,0);sq(S,[0,0,.065],[.016,.016,.115],FE,1,1,0);}},
 ifak:{cols:[['pouch',1],['red',1]],build(S     ){sq(S,[0,0,0],[.04,.065,.06],RE,RE,0,0);
  sq(S,[.041,0,.01],[.003,.024,.008],FE,FE,1,0,null,8,4);sq(S,[.041,0,.01],[.003,.008,.024],FE,FE,1,0,null,8,4);}},
 tourniquet:{cols:[['black',1],['red',1]],build(S     ){sq(S,[0,0,0],[.017,.02,.045],RE,RE,0,0);sq(S,[.012,0,.05],[.004,.012,.01],RE,RE,1,0,null,8,4);}},
 radio:{cols:[['olive',1],['black',1]],build(S     ){sq(S,[0,0,-.01],[.04,.045,.12],RE,RE,0,0);sq(S,[0,-.015,.115],[.026,.022,.014],RE,RE,1,0);}},
 handset:{cols:[['black',1]],build(S     ){sq(S,[0,0,0],[.016,.026,.052],RE,RE,0,0);}},
 /* (Press to talk 7.415) a headset's switch on his chest, a button for each of two sets standing out of its face to be found by
    feel; and the one on his fore-end, narrower, its two buttons in line under his thumb (EST, the makers' pictures) */
 ptt:{cols:[['black',1],['steel',.52]],build(S     ){sq(S,[0,0,0],[.011,.024,.03],RE,RE,0,0);
  for(const z of [.0125,-.0115])sq(S,[.0115,0,z],[.0045,.0135,.0085],FE,.6,1,0,null,8,4);}},
 pttGun:{cols:[['black',1],['steel',.52]],build(S     ){sq(S,[0,0,0],[.008,.0115,.024],RE,RE,0,0);
  for(const z of [.0105,-.0105])sq(S,[.0085,0,z],[.0035,.0075,.0075],FE,.6,1,0,null,8,4);}},
 canteen:{cols:[['olive',1],['black',1]],build(S     ){sq(S,[0,0,-.005],[.042,.045,.075],RE,RE,0,0);sq(S,[0,0,.08],[.015,.015,.01],FE,1,1,0);}},
 charge:{cols:[["tan",1]],build(S     ){sq(S,[-.036,0,0],[.03,.045,.05],FE,FE,0,0);}},
 /* (Where it hangs 7.208) a general-purpose pouch, its lid over its top (a charge out of his pack rides in one); a pistol magazine's
    pouch on his belt, the magazine's foot over it */
 gp:{cols:[['pouch',1],['pouch',.8]],build(S     ){sq(S,[0,0,-.006],[.04,.058,.064],RE,RE,0,0);sq(S,[.004,0,.056],[.038,.06,.012],RE,RE,1,0);}},
 pmag:{cols:[['pouch',1],['mag',1]],build(S     ){sq(S,[0,0,-.006],[.017,.021,.049],RE,RE,0,0);sq(S,[0,0,.05],[.011,.015,.009],FE,FE,1,0);}},
 flare:{cols:[['red',1]],build(S     ){sq(S,[0,0,0],[.015,.015,.08],FE,1,0,0);}},
 /* (Using it 7.233) a dump pouch: empty, a cloth roll on its strap at the belt (10 cm wide, 4 thick, 7 tall); with empties
    in it, a bag hanging open from its collar, as full as it is, and the magazines' feet standing out of its mouth (the
    variant: how many, 0-5) */
 dump:{cols:[['pouch',1],['pouch',.8],['mag',1]],build(S     ,v     ){const n=Math.max(0,Math.min(5,+v||0));
  if(!n){sq(S,[-.012,0,.035],[.02,.05,.035],RE,.5,0,0);sq(S,[.008,0,.045],[.004,.014,.03],FE,FE,1,0,null,8,4);return;}
  const d=.022+.0028*n;sq(S,[d-.035,0,-.015],[d,.05,.075],RE,RE,0,0);sq(S,[d-.035,0,.06],[d+.003,.052,.008],RE,RE,1,0,null,8,4);
  for(let i=0;i<Math.min(3,n);i++)sq(S,[d-.035+(i-1)*.012,(i-1)*.026,.07],[.012,.006,.022],FE,FE,2,0,null,8,4);}},
 pack:{cols:[['pack',1],['pack',.82]],build(S     ){sq(S,[0,0,-.01],[.1,.15,.17],.3,.3,0,0,null,10,5);sq(S,[-.02,0,.16],[.09,.13,.04],.35,.35,1,0);}},
 /* an ammunition box or a belt pouch at his hip; a launcher's tube across his back (its length the variant, cm) */
 ammo:{cols:[['olive',1],['olive',.75]],build(S     ){sq(S,[0,0,0],[.05,.06,.055],FE,FE,0,0);sq(S,[0,0,.058],[.052,.062,.006],FE,FE,1,0,null,8,4);}},
 tube:{cols:[['olive',1],['olive',.6]],build(S     ,v     ){const L=(+v||60)/100;sq(S,[0,0,0],[.0425,.0425,L/2],.12,1,0,0,null,10,4);
  sq(S,[0,0,L/2-.03],[.046,.046,.03],.2,1,1,0);sq(S,[0,0,-L/2+.03],[.046,.046,.03],.2,1,1,0);}},
 /* (Ear kit 7.284) a pair of ear protection off his head: in his hand, on a bench, on the ground (ear-kit.ts). Ear defenders
    and electronic muffs: two cups facing each other across, 17 cm between their middles, each a shell 7 cm across and 9
    tall over its dark cushion, their band arched from the top of one to the other (EST, a passive muff's); the electronic
    set's shells deeper, a knob under one. Plugs: a foam pair, each 13 mm long and 9 across, rolled loose; flanged and
    level-dependent pairs on their cord, each stem with its flanges; an in-ear set's earpieces on their cable. */
 earMuff:{cols:[['earMuff',1],['earPad',1],['earMuff',.82]],build(S     ){earCups(S,.022,false);}},
 earElec:{cols:[['earElec',1],['earPad',1],['earElec',.7]],build(S     ){earCups(S,.028,true);}},
 earFoam:{cols:[['earFoam',1],['earFoam',.85]],build(S     ){sq(S,[0,.011,0],[.0045,.0045,.0065],.6,1,0,0,null,8,3);sq(S,[0,-.011,.002],[.0045,.0045,.0065],.6,1,1,0,null,8,3);}},
 earFlange:{cols:[['earFlange',1],['earCord',1]],build(S     ){earStems(S);}},
 earLevel:{cols:[['earLevel',1],['earCord',1]],build(S     ){earStems(S);}},
 earInear:{cols:[['earInear',1],['earCord',1]],build(S     ){for(const s of [1,-1])sq(S,[0,s*.022,0],[.009,.009,.011],.5,.7,0,0,null,8,4);earCord(S,.022,.06);}}
};
/* the two cups and the band: the cups across (the frame's y), the band over them in the y-z plane; dep the shell's depth */
function earCups(S     ,dep        ,knob         ){
 const Y=.085;
 for(const s of [1,-1]){
  sq(S,[0,s*(Y+dep*.5),0],[.034,dep*.5,.044],.4,.6,0,0,null,12,5);
  sq(S,[0,s*(Y-.007),0],[.031,.008,.041],.55,.65,1,0,null,10,4);
 }
 if(knob)sq(S,[-.004,Y+dep*.55,-.046],[.006,.006,.005],FE,1,2,0,null,8,3);
 /* the band: nine pieces round half an ellipse, its feet in the cups' tops */
 const ry=Y+dep*.5,rz=.09,z0=.03,m=9;
 for(let i=0;i<m;i++){
  const th=Math.PI*(i+.5)/m,c=Math.cos(th),s=Math.sin(th),t=unit([0,-ry*s,rz*c]),n=unit([0,c*rz,s*ry]),len=Math.PI*Math.sqrt((ry*ry+rz*rz)/2)/m;
  sq(S,[0,ry*c,z0+rz*s],[.012,.0035,len*.58],FE,.5,2,0,[[1,0,0],n,t],8,3);
 }
}
/* a corded pair of plugs: each a stem with three flanges, the cord between them hanging in a loop below */
function earStems(S     ){
 for(const s of [1,-1]){sq(S,[0,s*.02,.006],[.0035,.0035,.009],FE,1,0,0,null,8,3);
  for(let f=0;f<3;f++)sq(S,[0,s*.02,-.002-f*.005],[.0058-f*.0008,.0058-f*.0008,.0018],.5,1,0,0,null,10,2);}
 earCord(S,.02,.05);
}
function earCord(S     ,w        ,drop        ){
 const m=8,len=Math.PI*Math.sqrt((w*w+drop*drop)/2)/m;
 for(let i=0;i<m;i++){const a=Math.PI*(i+.5)/m,c=Math.cos(a),s=Math.sin(a),t=unit([0,-w*s,-drop*c]);
  sq(S,[0,w*c,-drop*s],[.0012,.0012,len*.6],.6,1,1,0,[[1,0,0],unit([0,t[2],-t[1]]),t],6,2);}   // (its frame right-handed: y x z along x, as sq winds its faces)
}
CM.GEAR=GEAR;
const GEAR_SHAPES=new Map();
function gearShape(k     ,v     ){
 const key=k+'|'+(v||''),M=GEAR_SHAPES;let s=M.get(key);if(s)return s;
 const G=GEAR[k];if(!G)return null;
 const S     ={P:[],N:[],UV:[],C:[],W:[]};G.build(S,v);
 s=made(S);
 M.set(key,s);CM.stats.built++;return s;
}
CM.gearShape=gearShape;
/* A SHAPE AS IT IS KEPT (Already fought 7.407). All that is worn was written into the frame a triangle at a time, each of its three corners
   whole: of a carrier's 3,054 corners 966 differ, of a pack's 1,368, 364. A crowd round the camera was two hundred thousand triangles of it
   a picture, 25 MB written and sent. Where the frame's triangles take a mesh (gl-world.ts API.mesh) the corners that differ are found
   once, as a head's are (head-style-toynose.ts distinct), and each is turned and written once, the triangles naming which three are
   theirs: the same sums, so the same numbers to the bit. Kept so, a shape is half as big, and twice as many are kept (CM.max). */
const made=(S     )=>({pos:Float32Array.from(S.P)       ,nrm:Float32Array.from(S.N)       ,uv:Float32Array.from(S.UV)       ,ci:Uint8Array.from(S.C),web:Uint8Array.from(S.W),n:S.C.length,d:null       });
/* its corners that differ (g eight numbers each, k its colour's index and, in the eighth bit, whether it is webbed), and which three each
   triangle has (ix); all of them as they were made are let go */
function corners(sh     ){
 const HM=root.CinderHeadMesh,n=sh.n;if(!HM||!HM.distinct)return null;
 const col=new Uint8Array(n);for(let t=0;t<n;t++)col[t]=sh.ci[t]|(sh.web[t]?128:0);
 sh.d=HM.distinct({n,pos:sh.pos,nrm:sh.nrm,uv:sh.uv,col});sh.pos=sh.nrm=sh.uv=null;return sh.d;
}
/* and all of them again, for a drawing that takes no mesh */
function whole(sh     ){
 const {g,ix}=sh.d,m=ix.length;sh.pos=new Float32Array(m*3);sh.nrm=new Float32Array(m*3);sh.uv=new Float32Array(m*2);
 for(let c=0;c<m;c++){const e=ix[c]*8;for(let i=0;i<3;i++){sh.pos[c*3+i]=g[e+i];sh.nrm[c*3+i]=g[e+3+i];}sh.uv[c*2]=g[e+6];sh.uv[c*2+1]=g[e+7];}
}
function placeCorners(U        ,g     ,k     ,f     ,u     ,o        ,O     ,X     ,Y     ,Z     ,pal     ,MAT        ,MW        ){
 const O0=O[0],O1=O[1],O2=O[2],X0=X[0],X1=X[1],X2=X[2],Y0=Y[0],Y1=Y[1],Y2=Y[2],Z0=Z[0],Z1=Z[1],Z2=Z[2];
 for(let j=0,e=0;j<U;j++,e+=8,o+=10){
  const x=g[e],y=g[e+1],z=g[e+2],a=g[e+3],b=g[e+4],c=g[e+5],w=k[j];
  f[o]=O0+X0*x+Y0*y+Z0*z;f[o+1]=O1+X1*x+Y1*y+Z1*z;f[o+2]=O2+X2*x+Y2*y+Z2*z;
  f[o+3]=X0*a+Y0*b+Z0*c;f[o+4]=X1*a+Y1*b+Z1*c;f[o+5]=X2*a+Y2*b+Z2*c;f[o+6]=g[e+6];f[o+7]=g[e+7];u[o+8]=pal[w&127];u[o+9]=w&128?MW:MAT;
 }
}
/* place a shape: origin O, axes X (its forward), Y (across), Z (up), its colours (packed, by index) */
/* pat: the pattern in the flags byte (MESH_FS's cloth), 0 plain; (The hall floor) 9 metal, the Lab's aluminium plates, which
   shine as its suit does */
function place(K     ,sh     ,O     ,X     ,Y     ,Z     ,pal     ,pat         ){
 const pt=(pat||0)&127,ci=sh.ci,web=sh.web,n=sh.n,MAT=((K.MAT_CLOTH||8)|(pt<<24))>>>0,MW=((K.MAT_CLOTH||8)|((128+pt)<<24))>>>0;
 const D=K.mesh?sh.d||corners(sh):null;
 if(D){const R=K.mesh(D.U,D.ix,n*3);placeCorners(D.U,D.g,D.k,R.f,R.u,R.i*10,O,X,Y,Z,pal,MAT,MW);CM.stats.tris+=n;return n;}
 if(!sh.pos)whole(sh);const pos=sh.pos,nrm=sh.nrm,uv=sh.uv;
 const O0=O[0],O1=O[1],O2=O[2],X0=X[0],X1=X[1],X2=X[2],Y0=Y[0],Y1=Y[1],Y2=Y[2],Z0=Z[0],Z1=Z[1],Z2=Z[2];
 /* written straight into the frame's triangles where the drawing gives room for them all at once (gl-world.ts
    API.reserve: a call a vertex had cost a near man a millisecond), else a vertex at a time */
 if(K.reserve){
  const R=K.reserve(n*3),f=R.f,u=R.u;let o=R.i*10;
  for(let t=0;t<n;t++){const m=web[t]?MW:MAT,colour=pal[ci[t]];
   for(let k=0;k<3;k++){const q=t*9+k*3,x=pos[q],y=pos[q+1],z=pos[q+2],a=nrm[q],b=nrm[q+1],c=nrm[q+2],w=t*6+k*2;
    f[o]=O0+X0*x+Y0*y+Z0*z;f[o+1]=O1+X1*x+Y1*y+Z1*z;f[o+2]=O2+X2*x+Y2*y+Z2*z;
    f[o+3]=X0*a+Y0*b+Z0*c;f[o+4]=X1*a+Y1*b+Z1*c;f[o+5]=X2*a+Y2*b+Z2*c;f[o+6]=uv[w];f[o+7]=uv[w+1];u[o+8]=colour;u[o+9]=m;o+=10;}}
  CM.stats.tris+=n;return n;
 }
 const V=K.vert;
 for(let t=0;t<n;t++){const m=web[t]?MW:MAT,colour=pal[ci[t]];
  for(let k=0;k<3;k++){const q=t*9+k*3,x=pos[q],y=pos[q+1],z=pos[q+2],a=nrm[q],b=nrm[q+1],c=nrm[q+2],w=t*6+k*2;
   V(O0+X0*x+Y0*y+Z0*z,O1+X1*x+Y1*y+Z1*z,O2+X2*x+Y2*y+Z2*z,X0*a+Y0*b+Z0*c,X1*a+Y1*b+Z1*c,X2*a+Y2*b+Z2*c,colour,m,uv[w],uv[w+1]);}}
 CM.stats.tris+=n;return n;
}
const PALS=new Map();
/* CinderCarrierMesh.gear(K, kind, variant, O, X, Y, Z, colourOf, shade) -> triangles, or -1 for a kind not built here.
   colourOf(name) a packed colour (kit-draw's PAL by gl-world's kitCol); shade(packed, k) the shaded colour */
CM.gear=function(K     ,k     ,v     ,O     ,X     ,Y     ,Z     ,colourOf     ,shade     ){
 if(!CM.on||!K||!K.vert)return -1;
 const sh=gearShape(k,v);if(!sh)return -1;
 let pal=PALS.get(k);
 if(!pal){pal=GEAR[k].cols.map((c     )=>c[1]===1||!shade?colourOf(c[0]):shade(colourOf(c[0]),c[1]));PALS.set(k,pal);}
 return place(K,sh,O,X,Y,Z,pal);
};

/* ---- HIS PACK: an assault pack riding on his back panel, as it is drawn far off as a round segment (gl-world.ts drawKit):
   as deep as the battle's pack stands out behind him (kit.ts S.packOf: its back where the round pack's back was, so his seat
   and the clearance meet it where they did), as wide as his pack, from the small of his back to his shoulders. Its main bag
   against the panel, a webbed pocket low on its back within that depth (what is strapped to the pack, his charges, his
   medic's bag, rides on the bag's face over it: kit.ts's pack site), a lid over its top, a bottle pocket each side, two
   compression straps across it; a medic's white patch and red cross. In his trunk's frame, from his pelvis. ----------- */
function packBuild(o     ){
 const S     ={P:[],N:[],UV:[],C:[],W:[]};
 /* within the round pack's own reach (gl-world.ts drawKit, kit.ts S.packOf): its back `out` behind his, its sides at half
    its width, from .45 of his trunk less half its width to 1.02 of it and half its width more. (Marching order 7.386) A
    bergen from his belt to the back of his head (o.lo, o.hi: shares of his trunk, loads.ts) */
 const tl=o.tl||.47,W=o.w/2,berg=o.lo!=null,Ub=berg?o.lo*tl:.45*tl-W+.004,Utop=berg?o.hi*tl:1.02*tl+W,Fb=-(o.back+.004),PD=.045,D=o.out-PD,Fc=Fb-D/2,Fo=Fb-D;
 const LID=berg?.075:.045,U1=Utop-LID,U0=Ub,Uc=(U0+U1)/2,Uh=(U1-U0)/2,SW=berg?.03:.022,BW=W-2*SW+.004,Ul=(Utop+U1)/2;
 sq(S,[Fc,0,Uc],[D/2,BW,Uh],.28,.3,0,0,null,12,6);
 sq(S,[Fc-.005,0,Ul],[D/2+.005,BW+.006,(Utop-U1)/2+.005],.32,.35,1,0,null,10,4);
 sq(S,[Fo-PD/2+.002,0,U0+.075],[PD/2,BW-.03,.07],.28,.3,1,1,null,10,4);
 if(berg){
  /* a bergen's side pouches, half his back's height, and its roll mat strapped across the lid, wider than the bag */
  for(const s of [1,-1])sq(S,[Fc+.01,s*(W-SW),U0+.24],[D/2-.02,SW,.2],.28,.3,1,0,null,8,4);
  sq(S,[Fc,0,Utop+.065],[.065,.065,.25],.2,1,1,0,[[1,0,0],[0,0,-1],[0,1,0]],12,6);
  for(const u of [U0+.2,U0+.4,U0+.6])sq(S,[Fo-.003,0,u],[.006,BW+.004,.012],.15,.15,2,0,null,10,4);
 }else{
 for(const s of [1,-1])sq(S,[Fc,s*(W-SW),U0+.1],[.045,SW,.085],.28,.3,1,0,null,8,4);
 for(const u of [U0+.24,U0+.38])sq(S,[Fo-.003,0,u],[.006,BW+.004,.012],.15,.15,2,0,null,10,4);
 }
 if(o.medic){const um=U0+.31;sq(S,[Fo-.004,0,um],[.003,.055,.055],.15,.15,3,0,null,8,4);
  sq(S,[Fo-.008,0,um],[.003,.04,.012],.15,.15,4,0,null,8,4);sq(S,[Fo-.008,0,um],[.003,.012,.04],.15,.15,4,0,null,8,4);}
 CM.stats.built++;
 return made(S);
}
const PACKS=new Map();
/* CinderCarrierMesh.pack(K, o): o {pel, f, l, u (his trunk's frame), back (how far behind his trunk's line his back is: his
   carrier's back), w (his pack's width), out (how far it stands out behind him), medic, lo and hi (a bergen's foot and top,
   shares of his trunk: loads.ts), cols [pack, its pockets, its straps, white, red]} -> triangles, or -1 */
CM.packShape=function(o     ){
 const key=q5(o.back)+'|'+mm(o.w)+'|'+mm(o.out)+'|'+Math.round((o.tl||.47)*100)+'|'+(o.medic?1:0)+(o.lo!=null?'|'+o.lo+'|'+o.hi:'');
 let s=PACKS.get(key);if(s){PACKS.delete(key);PACKS.set(key,s);return s;}
 s=packBuild({back:q5(o.back)/200,w:o.w,out:o.out,tl:Math.round((o.tl||.47)*100)/100,medic:o.medic,lo:o.lo,hi:o.hi});PACKS.set(key,s);
 if(PACKS.size>CM.max)PACKS.delete(PACKS.keys().next().value);
 return s;
};
/* ---- (Where it hangs 7.208) HIS BELT: a band round his waist on the hull of his trunk there (outfit.ts S.outfitRing: the trunk's
   columns, and his hips' bar where it reaches up), as tall and as thick as his belt is (a battle belt webbed, a web belt
   plain), its buckle at his front. Each angle round him is taken as the hull's point facing it, so where the hull runs
   straight from his middle column to a side column the band does too. In his trunk's frame, from his pelvis. ---------- */
function beltBuild(G     ){
 const S     ={P:[],N:[],UV:[],C:[],W:[]},B=G.belt,SM=root.CinderSim&&root.CinderSim.Simulation,R=SM&&SM.outfitRing,QN=40;
 if(!B||!R)return null;
 /* (Already fought 7.407: V, where its webbing's rows begin, is the belt's own, as on the standard man standing. It was how high on his trunk the
    belt was, so the rows ran up and down it as he bent) */
 const U0=G.bFoot,U1=G.bTop,Um=G.bU,V=(SM.outfitModel&&SM.outfitModel.beltU||.12)*.47-B.h/2,lo       =[],hi       =[],ilo       =[],ihi       =[],uvl       =[],uvh       =[],q={h:0,f:0,l:0};
 let arc=0,prev     =null;
 for(let i=0;i<QN;i++){const ph=-Math.PI+2*Math.PI*i/QN,nf=Math.cos(ph),nl=Math.sin(ph);R(G,ph,Um,q);
  const of=q.f+nf*B.t,ol=q.l+nl*B.t;if(prev)arc+=Math.hypot(of-prev[0],ol-prev[1]);prev=[of,ol];
  lo.push([of,ol,U0]);hi.push([of,ol,U1]);ilo.push([q.f,q.l,U0]);ihi.push([q.f,q.l,U1]);uvl.push([arc,V]);uvh.push([arc,V+B.h]);}
 sheet(S,[lo,hi],[uvl,uvh],0,!!B.web,true);
 /* its edges, top and foot, in to him */
 sheet(S,[hi,ihi],null,1,false,true);sheet(S,[ilo,lo],null,1,false,true);
 /* the buckle at his front: a cobra's or a web belt's plate (EST) */
 R(G,0,Um,q);const bk=B.buckle;
 sq(S,[q.f+B.t+bk[2]/2,0,Um],[bk[2]/2,bk[0],bk[1]],FE,FE,3,0,null,8,4);
 CM.stats.built++;
 return made(S);
}
/* CinderCarrierMesh.beltShape(G) -> the shape (kept by the caller with G); CinderCarrierMesh.belt(K, o): o {pel, f, l, u, cols
   [belt, its edges, its inside, buckle], shape} -> triangles, or -1 */
CM.beltShape=function(G     ){return beltBuild(G);};
CM.belt=function(K     ,o     ){
 if(!CM.on||!K||!K.vert||!o||!o.shape)return -1;
 return place(K,o.shape,o.pel,o.f,o.l,o.u,o.cols);
};
CM.pack=function(K     ,o     ){
 if(!CM.on||!K||!K.vert||!o)return -1;
 return place(K,o.shape||CM.packShape(o),o.pel,o.f,o.l,o.u,o.cols);
};
})(typeof globalThis!=='undefined'?globalThis:this);
