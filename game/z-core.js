/* GENERATED from src/z-core.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* z-core.js — Z's (STAGE2-PLAN.md §4.4; D-S2-2, D-S2-5, D-S2-16, D-S2-21): the infected's bodies in a crowd, the twin.

   zcrowd's JavaScript twin: the definition of the body step over the columns of z-schema.js (zrow/1, HYBRID Appendix
   A.2), which the Rust core (rust/zcrowd, Z2) translates expression for expression. The twin is the reference and the
   fallback; a battle never knows which of the two stepped it (hybrid.js, S.cores). The host (z-store.js) writes the
   rows, the men's discs, the parameters and the tables between calls, and calls the phases one by one:

     begin(dt)  the step's start: dt and the tick, the lists emptied, where everyone stood (px, py), the men's outputs
                cleared, the density of bodies round each man (mrho), and the step's cells (hashed 1 m buckets: the cost follows the rows, never the map's area —
                the prototype's first kernel cleared a 1 m grid of the whole map each step and paid 3-5 ms at 1 km for a
                thousand; STAGE2-PLAN §1.3).
     step()     the body: for every row on the map that nobody holds —
                1. DESIRE (it walks to tx, ty, and is not down): the density in the 3 x 3 cells round it (the fallen
                   counting half), and the speed from Weidmann's relation with the infected's own jam density
                   (Weidmann 1993 via Seyfried et al.; zJam 9 /m² FICTION, D-S2-21) as a table; the way to its point,
                   turned across itself by its own drift (the outbreak's hordeSteer drift: a hash of the row and a sine
                   of time, times how much it wanders, so a horde comes across the width of a street); and within
                   `arrive` of its point it eases off to stand there;
                2. LEGS: a = (v_wanted - v)/tau, capped at amax (mu·g, mu 0.5: S.livingParams.zAccel); v stored f32. A
                   row with no desire, or down, brakes with the same legs (a body sliding to rest);
                3. WALLS: the step against the 0.5 m walk raster; blocked, it slides along one axis, else stops;
                4. CONTACTS, one Gauss-Seidel pass in row order (each pair once, the later row of a pair met from the
                   earlier): two rows overlapping are pushed apart half each (a held or holding row is pinned: the
                   other takes it all; the fallen meet only the fallen); a row on a man's disc is pushed off him and he
                   back by MASS SHARE (D-S2-16): the row o·m_man/(m_man + m_row), the man o·m_row/(m_man + m_row) the
                   other way, added to his (mdx, mdy), and his working position in the pass is where he has been pushed
                   so far; every man-row contact is listed (zc_contacts: row, man, normal, overlap) and counted (mcnt).
                   NO BODY IS PUSHED INTO A WALL: a share that would put a row into a blocked cell goes to the other
                   party (the wall holds the row as a pinned body would; the man's whole share is the host's to apply,
                   through blocked). The plan's revert of a walled row to where its legs left it (§4.4 step 5) is
                   superseded: it left bodies squeezed against a door's jamb 35 cm into each other; this leaves 6 cm.
                   `iters` passes (2): one left 7.7 cm at the 99th percentile in a pack of 2,000 (MEASURED,
                   UPDATE-LIVING-2-Z.md); the first pass lists and counts, the later only correct;
                5. HEADING, its one writer: v/|v| above headMin, else toward its look (LOOK), else as it was.
     index16()  a counting sort of the rows on the map into the men index's 16 m squares (sqs, sqo), so the host's
                questions of men and of infected look in the same squares.
     movers()   for each row thinking this step (DUE): the rows on the move (not dormant, at least `moving` m/s) within
                its radius (mvr): how many, their heading sum, their mean excitation (the host's mEsrc) — the quorum's
                inputs (infected-mind.js mindMovers, without the closure).
     groans()   the moving, roused rows per 16 m square, in the order each square first fills, with their position sums
                (the host makes each square's groan, G + 10·log10 n).

   THE ARITHMETIC (HYBRID §5.4, D-S2-3): + - × ÷ and sqrt on f64, left to right as written; floor of a clamped value
   before every index; comparisons; Math.imul for the hashes; no transcendental (Weidmann's curve and the sine are the
   host's tables); f32 columns rounded by their stores and read back; no NaN made (every division is guarded). Order is
   row order throughout; the cells' buckets are filled by a counting sort in row order; the groan squares in the order
   each first fills. A row's own state is all the core reads of it; nothing reads the battle.

   twin(views, L) -> {begin, step, index16, movers, groans, scratch}: the phases over a store's views, with scratch of
   its own sized from the layout's capacities. scratch() makes the step's cells again from px, py and the men's mx, my
   (which nothing writes within a step), so a twin that takes over in the middle of a step — after a trap, or a
   shadow's mismatch — goes on exactly as if it had run the step from its start.
   fuzz(seed) -> {caps, steps, init(views, L)}: a random state with every flag and kind, for the kernel fuzz.
   tables(views): Weidmann's curve and the sine, as the host makes them. spec: S.cores.register('zcrowd', spec). */
(function(root){
'use strict';
const Z=typeof CinderZSchema!=='undefined'?CinderZSchema:require('./z-schema.js');
const D=typeof CinderDMath!=='undefined'?CinderDMath:require('./dmath.js');
const {ci,ki,pi,FLAG,ROOM}=Z;
const ON=FLAG.ON,DESIRE=FLAG.DESIRE,LOW=FLAG.LOW,HELD=FLAG.HELD,DOWN=FLAG.DOWN,DUE=FLAG.DUE,HOLDING=FLAG.HOLDING,LOOK=FLAG.LOOK,
 DEAD=FLAG.DEAD;
const PIN=HELD|HOLDING;
const T_T=ci.t,T_DT=ci.dt,T_W=ci.w,T_H=ci.h,T_N=ci.n,T_M=ci.m,T_NCT=ci.nct,T_TICK=ci.tick,T_RGW=ci.rgw,T_RGH=ci.rgh,T_RCELL=ci.rcell,
 T_GW16=ci.gw16,T_GH16=ci.gh16,T_NSQ=ci.nsq,T_NGQ=ci.ngq,T_N16=ci.n16;
const K_ROOM=ki.room,K_DROPPED=ki.dropped,K_DESIRE=ki.desire,K_LOW=ki.low,K_SLIDE=ki.slide,K_STOP=ki.stop,K_ROWC=ki.rowContact,
 K_MANC=ki.manContact,K_LOOKH=ki.lookHeading,K_PINNED=ki.pinned,K_DOWN=ki.down,K_STEPS=ki.steps,K_MOVERS=ki.movers,
 K_GROANROWS=ki.groanRows,K_ARRIVE=ki.arrive,K_WALL=ki.wall;
const P_TAU=pi.tau,P_AMAX=pi.amax,P_CELL=pi.cell,P_DRIFT=pi.drift,P_HAMP=pi.hamp,P_WSTEP=pi.wstep,P_PHS=pi.phs,P_SQUARE=pi.square,
 P_MOVING=pi.moving,P_ARRIVE=pi.arrive,P_HEADMIN=pi.headMin,P_DOWNSHARE=pi.downShare,P_WN=pi.wn,P_SN=pi.sn,P_ITERS=pi.iters,
 P_JACOBI=pi.jacobi,P_OMEGA=pi.omega,P_JSPLIT=pi.jsplit;
const clamp=D.clamp;
const countOf=(x     )=>x>0?Math.floor(x):0;
/* The bucket of a cell: Math.imul's low 32 bits are the core's wrapping_mul. */
const bucket=(cx     ,cy     ,mask     )=>(Math.imul(cx,0x9e3779b1)^Math.imul(cy,0x85ebca77))&mask;
/* The cell of a coordinate, clamped to the map first, so the index is always in range. */
const cellOf=(v     ,hi     ,c     )=>Math.floor(clamp(v,0,hi)/c);
function bucketsFor(cap     ){const want=cap*2>16?cap*2:16;let b=16;while(b<want)b*=2;return b;}

function twin(z     ,L     ){
 const cap=L.caps.rows,mcap=L.caps.men,nsqCap=Math.max(1,Math.floor(L.caps.sq||0)-1);
 const nb=bucketsFor(cap),mask=nb-1,nbm=bucketsFor(mcap),mmask=nbm-1;
 /* the rows' cells (by where each stood at the step's start) */
 const head=new Uint32Array(nb+1),fill=new Uint32Array(nb),order=new Uint32Array(cap),rcx=new Int32Array(cap),rcy=new Int32Array(cap),
  rb=new Uint32Array(cap);
 /* the men's cells */
 const mhead=new Uint32Array(nbm+1),mfill=new Uint32Array(nbm),morder=new Uint32Array(mcap),mcx=new Int32Array(mcap),mcy=new Int32Array(mcap),
  mb=new Uint32Array(mcap);
 /* the 16 m squares' fill cursors */
 const sqfill=new Int32Array(nsqCap);
 /* the Jacobi variant's sums (each body's own: its corrections and how many there were) */
 const jdx=new Float64Array(cap),jdy=new Float64Array(cap),jn=new Uint32Array(cap),
  mjdx=new Float64Array(mcap),mjdy=new Float64Array(mcap),mjn=new Uint32Array(mcap);

 function scratch(){
  const n=countOf(z.ctrl[T_N]),m=countOf(z.ctrl[T_M]);
  const w=z.ctrl[T_W],h=z.ctrl[T_H],c=z.param[P_CELL];
  head.fill(0);
  for(let i=0;i<n;i++){
   if((z.flag[i]&ON)===0)continue;
   const cx=cellOf(z.px[i],w,c),cy=cellOf(z.py[i],h,c),b=bucket(cx,cy,mask);
   rcx[i]=cx;rcy[i]=cy;rb[i]=b;
   head[b+1]=head[b+1]+1;
  }
  for(let b=0;b<nb;b++)head[b+1]=head[b+1]+head[b];
  for(let b=0;b<nb;b++)fill[b]=head[b];
  for(let i=0;i<n;i++){if((z.flag[i]&ON)===0)continue;const b=rb[i],p=fill[b];order[p]=i;fill[b]=p+1;}
  mhead.fill(0);
  for(let j=0;j<m;j++){
   const cx=cellOf(z.mx[j],w,c),cy=cellOf(z.my[j],h,c),b=bucket(cx,cy,mmask);
   mcx[j]=cx;mcy[j]=cy;mb[j]=b;
   mhead[b+1]=mhead[b+1]+1;
  }
  for(let b=0;b<nbm;b++)mhead[b+1]=mhead[b+1]+mhead[b];
  for(let b=0;b<nbm;b++)mfill[b]=mhead[b];
  for(let j=0;j<m;j++){const b=mb[j],p=mfill[b];morder[p]=j;mfill[b]=p+1;}
 }
 function begin(dt     ){
  z.ctrl[T_DT]=dt;
  z.ctrl[T_TICK]=z.ctrl[T_TICK]+1;
  z.ctrl[T_NCT]=0;
  z.count[K_ROOM]=0;
  const n=countOf(z.ctrl[T_N]);
  for(let i=0;i<n;i++){z.px[i]=z.x[i];z.py[i]=z.y[i];}
  const m=countOf(z.ctrl[T_M]);
  for(let j=0;j<m;j++){z.mdx[j]=0;z.mdy[j]=0;z.mcnt[j]=0;}
  scratch();
  /* the density of bodies round each man: the rows in the 3 x 3 cells round his (the fallen half), and himself */
  const area=9.0*z.param[P_CELL]*z.param[P_CELL],downShare=z.param[P_DOWNSHARE];
  for(let j=0;j<m;j++){
   const qx0=mcx[j],qy0=mcy[j];
   let cnt=1.0;
   for(let oy=-1;oy<2;oy++){
    for(let ox=-1;ox<2;ox++){
     const qx=qx0+ox,qy=qy0+oy,b=bucket(qx,qy,mask),p1=head[b+1];
     for(let p=head[b];p<p1;p++){
      const i=order[p];
      if(rcx[i]!==qx||rcy[i]!==qy)continue;
      cnt=cnt+((z.flag[i]&DOWN)!==0?downShare:1.0);
     }
    }
   }
   z.mrho[j]=cnt/area;
  }
 }
 function step(){
  const n=countOf(z.ctrl[T_N]);
  const dt=z.ctrl[T_DT],t=z.ctrl[T_T],w=z.ctrl[T_W],h=z.ctrl[T_H];
  const rgw=countOf(z.ctrl[T_RGW]),rgh=countOf(z.ctrl[T_RGH]),rc=z.ctrl[T_RCELL];
  const tau=z.param[P_TAU],amax=z.param[P_AMAX],cell=z.param[P_CELL],damp=z.param[P_DRIFT],hamp=z.param[P_HAMP];
  const wstep=z.param[P_WSTEP],phs=z.param[P_PHS],arrive=z.param[P_ARRIVE],headMin=z.param[P_HEADMIN],downShare=z.param[P_DOWNSHARE];
  const wn=countOf(z.param[P_WN]),sn=countOf(z.param[P_SN]);
  const area=9.0*cell*cell,amax2=amax*amax,ccap=z.crow.length,iters=countOf(z.param[P_ITERS])>0?countOf(z.param[P_ITERS]):1;
  /* blocked: off the map, or a cell of the raster that is (the host's: 1 blocked, 0 free) */
  const blocked=(X     ,Y     )=>{
   if(!(X>=0&&Y>=0&&X<w&&Y<h))return true;
   const cx=Math.floor(X/rc),cy=Math.floor(Y/rc);
   if(cx>=rgw||cy>=rgh)return true;
   return z.blk[cy*rgw+cx]!==0;
  };
  /* 1-3: desire, legs, walls */
  for(let k=0;k<n;k++){
   const f=z.flag[k];
   if((f&ON)===0)continue;
   if((f&PIN)!==0){z.count[K_PINNED]=z.count[K_PINNED]+1;continue;}
   const X=z.x[k],Y=z.y[k];
   let vdx=0.0,vdy=0.0;
   if((f&DOWN)!==0)z.count[K_DOWN]=z.count[K_DOWN]+1;
   else if((f&DESIRE)!==0){
    const dx=z.tx[k]-X,dy=z.ty[k]-Y,l=Math.sqrt(dx*dx+dy*dy);
    if(l>1e-6){
     const qx0=rcx[k],qy0=rcy[k];
     let cnt=0.0;
     for(let oy=-1;oy<2;oy++){
      for(let ox=-1;ox<2;ox++){
       const qx=qx0+ox,qy=qy0+oy,b=bucket(qx,qy,mask),p1=head[b+1];
       for(let p=head[b];p<p1;p++){
        const j=order[p];
        if(rcx[j]!==qx||rcy[j]!==qy)continue;
        cnt=cnt+((z.flag[j]&DOWN)!==0?downShare:1.0);
       }
      }
     }
     const rho=cnt/area;
     const wi=Math.floor(clamp(rho/wstep,0.0,wn-1));
     const fac=z.wtab[wi];
     let ux=dx/l,uy=dy/l;
     const ds=z.drift[k];
     if(ds>0){
      const hsh=(Math.imul(z.zid[k]+1,2654435761)>>>0)/4294967296;
      const ph=(t*0.45+z.zid[k]*1.7)*phs,q=Math.floor(ph/sn),fr=ph-q*sn;
      const si=Math.floor(clamp(fr,0.0,sn-1));
      const kd=((hsh-0.5)*hamp+z.stab[si]*damp)*ds;
      const px=-uy,py=ux;
      const u2x=ux+px*kd,u2y=uy+py*kd,n2=Math.sqrt(u2x*u2x+u2y*u2y);
      if(n2>1e-9){ux=u2x/n2;uy=u2y/n2;}
     }
     let sp=z.vmax[k]*fac;
     if(l<arrive){sp=sp*(l/arrive);z.count[K_ARRIVE]=z.count[K_ARRIVE]+1;}
     vdx=ux*sp;vdy=uy*sp;
     z.count[K_DESIRE]=z.count[K_DESIRE]+1;
     if((f&LOW)!==0)z.count[K_LOW]=z.count[K_LOW]+1;
    }
   }
   const vx0=z.vx[k],vy0=z.vy[k];
   let ax=(vdx-vx0)/tau,ay=(vdy-vy0)/tau;
   const a2=ax*ax+ay*ay;
   if(a2>amax2){const s=amax/Math.sqrt(a2);ax=ax*s;ay=ay*s;}
   z.vx[k]=vx0+ax*dt;z.vy[k]=vy0+ay*dt;
   const vx1=z.vx[k],vy1=z.vy[k];
   if(vx1===0&&vy1===0)continue;   // standing: nothing to step (the same answer as stepping zero)
   const nx=X+vx1*dt,ny=Y+vy1*dt;
   if(!blocked(nx,ny)){z.x[k]=nx;z.y[k]=ny;}
   else if(!blocked(nx,Y)){z.x[k]=nx;z.vy[k]=0;z.count[K_SLIDE]=z.count[K_SLIDE]+1;}
   else if(!blocked(X,ny)){z.y[k]=ny;z.vx[k]=0;z.count[K_SLIDE]=z.count[K_SLIDE]+1;}
   else{z.vx[k]=0;z.vy[k]=0;z.count[K_STOP]=z.count[K_STOP]+1;}
  }
  /* 4: contacts, in `iters` passes (each pair once a pass); the first lists and counts them. Or the Jacobi variant's. */
  for(let k=0;k<n;k++)z.cnt[k]=0;
  const jac=countOf(z.param[P_JACOBI]);
  if(jac>0)jacobi(n,countOf(z.ctrl[T_M]),jac,z.param[P_OMEGA],countOf(z.param[P_JSPLIT])>0?countOf(z.param[P_JSPLIT]):1,blocked);
  else for(let it=0;it<iters;it++){
  const first=it===0;
  for(let k=0;k<n;k++){
   const fk=z.flag[k];
   if((fk&ON)===0)continue;
   const downK=(fk&DOWN)!==0,pinK=(fk&PIN)!==0;
   const qx0=rcx[k],qy0=rcy[k];
   for(let oy=-1;oy<2;oy++){
    for(let ox_=-1;ox_<2;ox_++){
     const qx=qx0+ox_,qy=qy0+oy,b=bucket(qx,qy,mask),p1=head[b+1];
     for(let p=head[b];p<p1;p++){
      const j=order[p];
      if(j<=k||rcx[j]!==qx||rcy[j]!==qy)continue;
      const fj=z.flag[j];
      if(((fj&DOWN)!==0)!==downK)continue;
      const pinJ=(fj&PIN)!==0;
      if(pinK&&pinJ)continue;
      const ex=z.x[k]-z.x[j],ey=z.y[k]-z.y[j],r=z.rad[k]+z.rad[j],d2=ex*ex+ey*ey;
      if(d2<r*r&&d2>1e-12){
       const d=Math.sqrt(d2),o=r-d,ux=ex/d,uy=ey/d;
       let sk=0.5,sj=0.5;
       if(pinK){sk=0.0;sj=1.0;}
       else if(pinJ){sk=1.0;sj=0.0;}
       /* a share that would put a body into a wall goes to the other: the wall holds it as a pinned body would */
       if(sk>0&&blocked(z.x[k]+ux*o*sk,z.y[k]+uy*o*sk)){sk=0.0;if(!pinJ)sj=1.0;z.count[K_WALL]=z.count[K_WALL]+1;}
       if(sj>0&&blocked(z.x[j]-ux*o*sj,z.y[j]-uy*o*sj)){
        sj=0.0;z.count[K_WALL]=z.count[K_WALL]+1;
        if(!pinK&&sk<1.0&&!blocked(z.x[k]+ux*o,z.y[k]+uy*o))sk=1.0;
       }
       if(sk>0){z.x[k]=z.x[k]+ux*o*sk;z.y[k]=z.y[k]+uy*o*sk;}
       if(sj>0){z.x[j]=z.x[j]-ux*o*sj;z.y[j]=z.y[j]-uy*o*sj;}
       if(first){
        if(pinK||pinJ)z.count[K_PINNED]=z.count[K_PINNED]+1;
        if(z.cnt[k]<255)z.cnt[k]=z.cnt[k]+1;
        if(z.cnt[j]<255)z.cnt[j]=z.cnt[j]+1;
        z.count[K_ROWC]=z.count[K_ROWC]+1;
       }
      }
     }
    }
   }
   if(downK)continue;   // the fallen lie underfoot: a man steps over them
   for(let oy=-1;oy<2;oy++){
    for(let ox_=-1;ox_<2;ox_++){
     const qx=qx0+ox_,qy=qy0+oy,b=bucket(qx,qy,mmask),p1=mhead[b+1];
     for(let p=mhead[b];p<p1;p++){
      const j=morder[p];
      if(mcx[j]!==qx||mcy[j]!==qy)continue;
      const mxw=z.mx[j]+z.mdx[j],myw=z.my[j]+z.mdy[j];
      const ex=z.x[k]-mxw,ey=z.y[k]-myw,r=z.rad[k]+z.mr[j],d2=ex*ex+ey*ey;
      if(d2<r*r&&d2>1e-12){
       const d=Math.sqrt(d2),o=r-d,ux=ex/d,uy=ey/d;
       let sr=0.0,sm=1.0;
       if(!pinK){
        const mm=z.mm[j],ma=z.mass[k],tot=mm+ma;
        if(tot>0){sr=mm/tot;sm=ma/tot;}else{sr=0.5;sm=0.5;}
       }
       if(first){
        if(pinK)z.count[K_PINNED]=z.count[K_PINNED]+1;
        const q=countOf(z.ctrl[T_NCT]);
        if(q<ccap){
         z.crow[q]=k;z.cman[q]=j;z.cnx[q]=ux;z.cny[q]=uy;z.cov[q]=o;
         z.ctrl[T_NCT]=q+1;
        }else{
         z.count[K_ROOM]=z.count[K_ROOM]|ROOM.contacts;
         z.count[K_DROPPED]=z.count[K_DROPPED]+1;
        }
        if(z.mcnt[j]<65535)z.mcnt[j]=z.mcnt[j]+1;
        if(z.cnt[k]<255)z.cnt[k]=z.cnt[k]+1;
        z.count[K_MANC]=z.count[K_MANC]+1;
       }
       if(sr>0&&blocked(z.x[k]+ux*o*sr,z.y[k]+uy*o*sr)){sr=0.0;sm=1.0;z.count[K_WALL]=z.count[K_WALL]+1;}
       if(sr>0){z.x[k]=z.x[k]+ux*o*sr;z.y[k]=z.y[k]+uy*o*sr;}
       z.mdx[j]=z.mdx[j]-ux*o*sm;z.mdy[j]=z.mdy[j]-uy*o*sm;
      }
     }
    }
   }
  }
  }
  /* 5: heading */
  for(let k=0;k<n;k++){
   const f=z.flag[k];
   if((f&ON)===0)continue;
   const vx=z.vx[k],vy=z.vy[k],s=Math.sqrt(vx*vx+vy*vy);
   if(s>headMin){z.hx[k]=vx/s;z.hy[k]=vy/s;}
   else if((f&LOOK)!==0){
    const lx=z.lx[k],ly=z.ly[k],l=Math.sqrt(lx*lx+ly*ly);
    if(l>1e-6){z.hx[k]=lx/l;z.hy[k]=ly/l;z.count[K_LOOKH]=z.count[K_LOOKH]+1;}
   }
  }
  z.count[K_STEPS]=z.count[K_STEPS]+1;
 }
 /* THE JACOBI VARIANT (S.zJacobiModel; STAGE2-PLAN §4.4, D-S2-20). The passes above let an early row's correction move
    later rows within the pass: the order of the rows is in the answer, and the work cannot be split. Here every body
    gathers what each of its contacts asks of it against where everybody stood when the pass began, sums it in its
    cells' order, and divides by how many asked (constraint averaging); the corrections are applied after the gather,
    times omega (over-relaxation): the parallel form of position-based dynamics (Macklin, Müller, Chentanez & Kim 2014,
    "Unified particle physics for real-time applications", ACM TOG 33(4)). A pair is reckoned from its earlier row's
    side on both sides, so the two halves of it are the same bits; the walls and the pinned share it as the passes do.
    A body whose averaged step would put it in a wall slides on one axis, else stays. The rows are gathered by ranges,
    last first (jsplit): each writes only its own sums, so any split gives the same bits. The men gather in the
    order of the roll, and the first pass lists their contacts there. */
 function jacobi(n     ,m     ,passes     ,omega     ,ranges     ,blocked     ){
  const ccap=z.crow.length;
  for(let it=0;it<passes;it++){
   const first=it===0;
   for(let k=0;k<n;k++){jdx[k]=0.0;jdy[k]=0.0;jn[k]=0;}
   for(let j=0;j<m;j++){mjdx[j]=0.0;mjdy[j]=0.0;mjn[j]=0;}
   for(let r=ranges-1;r>=0;r--){
    const k0=Math.floor(n*r/ranges),k1=Math.floor(n*(r+1)/ranges);
    for(let k=k0;k<k1;k++)gatherRow(k,first,blocked);
   }
   for(let j=0;j<m;j++)gatherMan(j,first,ccap,blocked);
   for(let k=0;k<n;k++){
    const c=jn[k];
    if(c===0)continue;
    const s=omega/c,X=z.x[k],Y=z.y[k],nx=X+jdx[k]*s,ny=Y+jdy[k]*s;
    if(!blocked(nx,ny)){z.x[k]=nx;z.y[k]=ny;}
    else if(!blocked(nx,Y))z.x[k]=nx;
    else if(!blocked(X,ny))z.y[k]=ny;
   }
   for(let j=0;j<m;j++){
    const c=mjn[j];
    if(c===0)continue;
    const s=omega/c;
    z.mdx[j]=z.mdx[j]+mjdx[j]*s;z.mdy[j]=z.mdy[j]+mjdy[j]*s;
   }
  }
 }
 /* a row's share of a contact with a man, by mass (a pinned row none) */
 function manShare(k     ,pinK     ,j     ){
  if(pinK)return 0.0;
  const mm=z.mm[j],ma=z.mass[k],tot=mm+ma;
  return tot>0?mm/tot:0.5;
 }
 function gatherRow(k     ,first     ,blocked     ){
  const fk=z.flag[k];
  if((fk&ON)===0)return;
  const downK=(fk&DOWN)!==0,pinK=(fk&PIN)!==0,qx0=rcx[k],qy0=rcy[k];
  let sx=0.0,sy=0.0,c=0;
  for(let oy=-1;oy<2;oy++){
   for(let ox_=-1;ox_<2;ox_++){
    const qx=qx0+ox_,qy=qy0+oy,b=bucket(qx,qy,mask),p1=head[b+1];
    for(let p=head[b];p<p1;p++){
     const j=order[p];
     if(j===k||rcx[j]!==qx||rcy[j]!==qy)continue;
     const fj=z.flag[j];
     if(((fj&DOWN)!==0)!==downK)continue;
     const pinJ=(fj&PIN)!==0;
     if(pinK&&pinJ)continue;
     const lo=k<j,a=lo?k:j,e=lo?j:k,pinA=lo?pinK:pinJ,pinE=lo?pinJ:pinK;
     const ex=z.x[a]-z.x[e],ey=z.y[a]-z.y[e],r=z.rad[a]+z.rad[e],d2=ex*ex+ey*ey;
     if(!(d2<r*r&&d2>1e-12))continue;
     const d=Math.sqrt(d2),o=r-d,ux=ex/d,uy=ey/d;
     let sa=0.5,se=0.5,walls=0;
     if(pinA){sa=0.0;se=1.0;}
     else if(pinE){sa=1.0;se=0.0;}
     if(sa>0&&blocked(z.x[a]+ux*o*sa,z.y[a]+uy*o*sa)){sa=0.0;if(!pinE)se=1.0;walls++;}
     if(se>0&&blocked(z.x[e]-ux*o*se,z.y[e]-uy*o*se)){
      se=0.0;walls++;
      if(!pinA&&sa<1.0&&!blocked(z.x[a]+ux*o,z.y[a]+uy*o))sa=1.0;
     }
     if(lo){
      if(sa>0){sx=sx+ux*o*sa;sy=sy+uy*o*sa;c++;}
      z.count[K_WALL]=z.count[K_WALL]+walls;
      if(first){
       if(pinA||pinE)z.count[K_PINNED]=z.count[K_PINNED]+1;
       z.count[K_ROWC]=z.count[K_ROWC]+1;
      }
     }else if(se>0){sx=sx-ux*o*se;sy=sy-uy*o*se;c++;}
     if(first&&z.cnt[k]<255)z.cnt[k]=z.cnt[k]+1;
    }
   }
  }
  if(!downK){
   for(let oy=-1;oy<2;oy++){
    for(let ox_=-1;ox_<2;ox_++){
     const qx=qx0+ox_,qy=qy0+oy,b=bucket(qx,qy,mmask),p1=mhead[b+1];
     for(let p=mhead[b];p<p1;p++){
      const j=morder[p];
      if(mcx[j]!==qx||mcy[j]!==qy)continue;
      const mxw=z.mx[j]+z.mdx[j],myw=z.my[j]+z.mdy[j];
      const ex=z.x[k]-mxw,ey=z.y[k]-myw,r=z.rad[k]+z.mr[j],d2=ex*ex+ey*ey;
      if(!(d2<r*r&&d2>1e-12))continue;
      const d=Math.sqrt(d2),o=r-d,ux=ex/d,uy=ey/d;
      let sr=manShare(k,pinK,j);
      if(sr>0&&blocked(z.x[k]+ux*o*sr,z.y[k]+uy*o*sr)){sr=0.0;z.count[K_WALL]=z.count[K_WALL]+1;}
      if(sr>0){sx=sx+ux*o*sr;sy=sy+uy*o*sr;c++;}
      if(first){
       if(pinK)z.count[K_PINNED]=z.count[K_PINNED]+1;
       if(z.cnt[k]<255)z.cnt[k]=z.cnt[k]+1;
      }
     }
    }
   }
  }
  jdx[k]=sx;jdy[k]=sy;jn[k]=c;
 }
 function gatherMan(j     ,first     ,ccap     ,blocked     ){
  const qx0=mcx[j],qy0=mcy[j],mxw=z.mx[j]+z.mdx[j],myw=z.my[j]+z.mdy[j];
  let sx=0.0,sy=0.0,c=0;
  for(let oy=-1;oy<2;oy++){
   for(let ox_=-1;ox_<2;ox_++){
    const qx=qx0+ox_,qy=qy0+oy,b=bucket(qx,qy,mask),p1=head[b+1];
    for(let p=head[b];p<p1;p++){
     const k=order[p];
     if(rcx[k]!==qx||rcy[k]!==qy)continue;
     const fk=z.flag[k];
     if((fk&DOWN)!==0)continue;
     const ex=z.x[k]-mxw,ey=z.y[k]-myw,r=z.rad[k]+z.mr[j],d2=ex*ex+ey*ey;
     if(!(d2<r*r&&d2>1e-12))continue;
     const d=Math.sqrt(d2),o=r-d,ux=ex/d,uy=ey/d,pinK=(fk&PIN)!==0;
     let sr=0.0,sm=1.0;
     if(!pinK){
      const mm=z.mm[j],ma=z.mass[k],tot=mm+ma;
      if(tot>0){sr=mm/tot;sm=ma/tot;}else{sr=0.5;sm=0.5;}
     }
     if(sr>0&&blocked(z.x[k]+ux*o*sr,z.y[k]+uy*o*sr))sm=1.0;
     if(sm>0){sx=sx-ux*o*sm;sy=sy-uy*o*sm;c++;}
     if(first){
      const q=countOf(z.ctrl[T_NCT]);
      if(q<ccap){
       z.crow[q]=k;z.cman[q]=j;z.cnx[q]=ux;z.cny[q]=uy;z.cov[q]=o;
       z.ctrl[T_NCT]=q+1;
      }else{
       z.count[K_ROOM]=z.count[K_ROOM]|ROOM.contacts;
       z.count[K_DROPPED]=z.count[K_DROPPED]+1;
      }
      if(z.mcnt[j]<65535)z.mcnt[j]=z.mcnt[j]+1;
      z.count[K_MANC]=z.count[K_MANC]+1;
     }
    }
   }
  }
  mjdx[j]=sx;mjdy[j]=sy;mjn[j]=c;
 }
 /* the square of a coordinate pair, clamped into the field's squares as the men index clamps a man off its edge */
 function squareOf(X     ,Y     ,w     ,h     ,q     ,gw     ,gh     ){
  let sx=Math.floor(clamp(X,0.0,w)/q),sy=Math.floor(clamp(Y,0.0,h)/q);
  if(sx>gw-1)sx=gw-1;
  if(sy>gh-1)sy=gh-1;
  return sy*gw+sx;
 }
 function index16(){
  const n=countOf(z.ctrl[T_N]),gw=countOf(z.ctrl[T_GW16]),gh=countOf(z.ctrl[T_GH16]),nsq=gw*gh;
  const w=z.ctrl[T_W],h=z.ctrl[T_H],q=z.param[P_SQUARE];
  for(let s=0;s<=nsq;s++)z.sqs[s]=0;
  for(let i=0;i<n;i++){
   if((z.flag[i]&ON)===0)continue;
   const s=squareOf(z.x[i],z.y[i],w,h,q,gw,gh);
   z.sqs[s+1]=z.sqs[s+1]+1;
  }
  for(let s=0;s<nsq;s++)z.sqs[s+1]=z.sqs[s+1]+z.sqs[s];
  for(let s=0;s<nsq;s++)sqfill[s]=z.sqs[s];
  for(let i=0;i<n;i++){
   if((z.flag[i]&ON)===0)continue;
   const s=squareOf(z.x[i],z.y[i],w,h,q,gw,gh),p=sqfill[s];
   z.sqo[p]=i;sqfill[s]=p+1;
  }
  z.ctrl[T_N16]=n;
 }
 function movers(){
  const n=countOf(z.ctrl[T_N]),gw=countOf(z.ctrl[T_GW16]),gh=countOf(z.ctrl[T_GH16]);
  const w=z.ctrl[T_W],h=z.ctrl[T_H],q=z.param[P_SQUARE],mv=z.param[P_MOVING],mv2=mv*mv;
  for(let i=0;i<n;i++){
   if((z.flag[i]&DUE)===0)continue;
   z.count[K_MOVERS]=z.count[K_MOVERS]+1;
   const X=z.x[i],Y=z.y[i],r=z.mvr[i],r2=r*r;
   let sx0=Math.floor(clamp(X-r,0.0,w)/q),sx1=Math.floor(clamp(X+r,0.0,w)/q),sy0=Math.floor(clamp(Y-r,0.0,h)/q),sy1=Math.floor(clamp(Y+r,0.0,h)/q);
   if(sx1>gw-1)sx1=gw-1;
   if(sy1>gh-1)sy1=gh-1;
   if(sx0>sx1)sx0=sx1;
   if(sy0>sy1)sy0=sy1;
   let cnt=0,hx=0.0,hy=0.0,e=0.0;
   for(let sy=sy0;sy<=sy1;sy++){
    for(let sx=sx0;sx<=sx1;sx++){
     const s=sy*gw+sx,p1=z.sqs[s+1];
     for(let p=z.sqs[s];p<p1;p++){
      const j=z.sqo[p];
      if(j===i)continue;
      const fj=z.flag[j];
      if((fj&ON)===0||(fj&DEAD)!==0)continue;
      const md=z.mode[j];
      if(md===0||md===3)continue;
      const vx=z.vx[j],vy=z.vy[j];
      if(vx*vx+vy*vy<mv2)continue;
      const dx=z.x[j]-X,dy=z.y[j]-Y;
      if(dx*dx+dy*dy>r2)continue;
      cnt++;hx=hx+z.hx[j];hy=hy+z.hy[j];e=e+z.mEsrc[j];
     }
    }
   }
   z.mn[i]=cnt>65535?65535:cnt;
   z.mhx[i]=hx;z.mhy[i]=hy;
   z.mE[i]=cnt>0?e/cnt:0.0;
  }
 }
 function groans(){
  const n=countOf(z.ctrl[T_N]),gw=countOf(z.ctrl[T_GW16]),gh=countOf(z.ctrl[T_GH16]);
  const w=z.ctrl[T_W],h=z.ctrl[T_H],q=z.param[P_SQUARE],mv=z.param[P_MOVING],mv2=mv*mv;
  /* last call's squares made empty again (a slot is its place in the list plus one; 0 is empty) */
  const k0=countOf(z.ctrl[T_NGQ]);
  for(let t=0;t<k0;t++)z.gslot[z.gq[t]]=0;
  let k=0;
  for(let i=0;i<n;i++){
   const f=z.flag[i];
   if((f&ON)===0||(f&DEAD)!==0)continue;
   const md=z.mode[i];
   if(md===0||md===3)continue;
   const vx=z.vx[i],vy=z.vy[i];
   if(vx*vx+vy*vy<mv2)continue;
   const s=squareOf(z.x[i],z.y[i],w,h,q,gw,gh);
   let sl=z.gslot[s];
   if(sl===0){sl=k+1;z.gslot[s]=sl;z.gq[k]=s;z.gn[k]=0;z.gsx[k]=0.0;z.gsy[k]=0.0;k++;}
   const g=sl-1;
   z.gn[g]=z.gn[g]+1;z.gsx[g]=z.gsx[g]+z.x[i];z.gsy[g]=z.gsy[g]+z.y[i];
   z.count[K_GROANROWS]=z.count[K_GROANROWS]+1;
  }
  z.ctrl[T_NGQ]=k;
 }
 return{begin,step,index16,movers,groans,scratch};
}

/* ---- the host's tables (made once, by the host, with the kit; HYBRID §5.4: the core reads them, computes none) ----
   wtab[i]: Weidmann's speed factor at density (i + 0.5)·wstep, 1 - exp(-gamma·(1/rho - 1/jam)), floored at 0.05 (a body
   in a crush still shuffles); jam is the infected's own (zJam, D-S2-21). stab[i]: sin(2·pi·i/SN). */
function tables(z     ,o     ){
 o=o||{};
 const gamma=o.gamma!=null?o.gamma:1.913,jam=o.jam!=null?o.jam:9,wstep=z.param[P_WSTEP]||.01,WN=z.wtab.length,SN=z.stab.length;
 for(let i=0;i<WN;i++){
  const rho=Math.max(.05,(i+.5)*wstep);
  const v=1-D.exp(-gamma*(1/rho-1/jam));
  z.wtab[i]=v<.05?.05:v>1?1:v;
 }
 for(let i=0;i<SN;i++)z.stab[i]=D.sin(i/SN*2*Math.PI);
 z.param[P_WN]=WN;z.param[P_SN]=SN;
}
/* The parameters a step reads, from z-schema.js's PARAMS and what the host overrides. */
function params(z     ,o     ){
 const P=Object.assign({},Z.PARAMS,o||{});
 for(const [name,v] of Object.entries(P))if(pi[name]!=null)z.param[pi[name]]=v;
}
/* The map's part of the control block: its size, the raster's cells and the squares'. */
function mapCtrl(z     ,w     ,h     ,rcell     ){
 const mc=Z.mapCaps(w,h,rcell||.5,z.param[P_SQUARE]||16);
 z.ctrl[T_W]=w;z.ctrl[T_H]=h;z.ctrl[T_RCELL]=rcell||.5;z.ctrl[T_RGW]=mc.rgw;z.ctrl[T_RGH]=mc.rgh;
 z.ctrl[T_GW16]=mc.gw;z.ctrl[T_GH16]=mc.gh;z.ctrl[T_NSQ]=mc.gw*mc.gh;
 return mc;
}

/* ---- the kernel fuzz's states (HYBRID §7.2; STAGE2-PLAN §3.6) --------------------------------------------------------
   A small dense yard with rows of every flag and kind (on and off, walking and standing, crawling, fallen, held,
   holding, looking, due, dead), some on top of one another, men among them (light and heavy, some with no mass), walls
   in the raster (some rows already in them), a few whose point is behind a wall, and sometimes a contacts list too short,
   so the truncation and the room bit run too. Dice are livingDice's: a state is a function of its seed alone. */
function fuzz(seed     ){
 let k=0;const u=()=>D.livingDice(seed,0x7a63,k++);
 const rows=48+Math.floor(u()*400),men=1+Math.floor(u()*20);
 const side=10+u()*40,W=side,H=side*(0.6+u()*0.8);
 const mc=Z.mapCaps(W,H,.5,16);
 const caps={rows,men,contacts:u()<0.3?2:16*men,ras:mc.ras,sq:mc.sq,grn:mc.grn};
 return{caps,steps:3,init(z     ,L     ){
  params(z,{});
  tables(z,{jam:6+u()*5});
  mapCtrl(z,W,H,.5);
  z.ctrl[T_N]=rows;z.ctrl[T_M]=men;z.ctrl[T_T]=u()*600;z.ctrl[ci.seed]=seed;
  /* walls: a few blocks in the raster, and the 2 m edge the game keeps */
  const rgw=z.ctrl[T_RGW],rgh=z.ctrl[T_RGH],blocks=Math.floor(u()*6);
  const wall=[];for(let b=0;b<blocks;b++)wall.push([u()*W,u()*H,0.5+u()*4,0.5+u()*4]);
  for(let cy=0;cy<rgh;cy++)for(let cx=0;cx<rgw;cx++){
   const X=(cx+.5)*.5,Y=(cy+.5)*.5;
   let bl=X<2||Y<2||X>W-2||Y>H-2?(u()<0.7?1:0):0;
   for(const [bx,by,bw,bh] of wall)if(Math.abs(X-bx)<bw/2&&Math.abs(Y-by)<bh/2)bl=1;
   z.blk[cy*rgw+cx]=bl;
  }
  const crowd=u()<0.5;   // packed toward one corner
  for(let i=0;i<rows;i++){
   z.x[i]=crowd?1+u()*W*0.3:u()*W;z.y[i]=crowd?1+u()*H*0.3:u()*H;
   if(u()<0.08&&i>0){z.x[i]=z.x[i-1];z.y[i]=z.y[i-1];}            // on top of the one before (no direction to push)
   else if(u()<0.1&&i>0){z.x[i]=z.x[i-1]+(u()-.5)*.2;z.y[i]=z.y[i-1]+(u()-.5)*.2;}
   z.px[i]=z.x[i];z.py[i]=z.y[i];
   z.tx[i]=u()*W*1.2-W*0.1;z.ty[i]=u()*H*1.2-H*0.1;
   if(u()<0.1){z.tx[i]=z.x[i]+(u()-.5)*1.2;z.ty[i]=z.y[i]+(u()-.5)*1.2;}   // all but at its point
   z.vx[i]=(u()-0.5)*4;z.vy[i]=(u()-0.5)*4;
   const a=u()*6.283185307179586;z.hx[i]=D.cos(a);z.hy[i]=D.sin(a);
   z.lx[i]=(u()-.5)*2;z.ly[i]=(u()-.5)*2;if(u()<0.05){z.lx[i]=0;z.ly[i]=0;}
   z.vmax[i]=0.2+u()*3;z.rad[i]=0.18+u()*0.14;z.mass[i]=u()<0.03?0:40+u()*80;
   z.E0[i]=u();z.Et[i]=z.ctrl[T_T]-u()*30;z.tau[i]=15+u()*15;z.think[i]=z.ctrl[T_T]+u();z.turnedAt[i]=-u()*3e5;
   z.partner[i]=-1;z.pid[i]=u()<0.5?-1:Math.floor(u()*5000);z.zid[i]=i*3+Math.floor(u()*3);
   z.kind[i]=Math.floor(u()*6);z.mode[i]=Math.floor(u()*4);z.cnt[i]=0;z.mn[i]=0;
   z.mEsrc[i]=u();z.drift[i]=u()<0.2?0:u()*1.2;z.mvr[i]=2+u()*14;
   z.flag[i]=(u()<0.92?ON:0)|(u()<0.6?FLAG.AWAKE:0)|(u()<0.8?DESIRE:0)|(u()<0.15?LOW:0)|(u()<0.1?FLAG.INDOORS:0)|(u()<0.05?HELD:0)|
    (u()<0.08?DOWN:0)|(u()<0.3?DUE:0)|(u()<0.04?HOLDING:0)|(u()<0.3?LOOK:0)|(u()<0.03?DEAD:0);
   if((z.flag[i]&DEAD)!==0)z.flag[i]=z.flag[i]&~ON;
  }
  for(let j=0;j<men;j++){
   z.mx[j]=crowd?1+u()*W*0.35:u()*W;z.my[j]=crowd?1+u()*H*0.35:u()*H;z.mr[j]=0.3;
   z.mm[j]=u()<0.05?0:60+u()*60;z.mid[j]=1000+j;z.mdx[j]=0;z.mdy[j]=0;z.mcnt[j]=0;
  }
  /* a third of the states on the Jacobi variant, with 1-4 passes and the rows gathered in 1-4 ranges (dice of their own,
     so the states the passes are fuzzed on stay what they were) */
  const jd=(k2     )=>D.livingDice(seed,0x6a63,k2);
  if(jd(0)<0.34){z.param[pi.jacobi]=1+Math.floor(jd(1)*4);z.param[pi.jsplit]=1+Math.floor(jd(2)*4);z.param[pi.omega]=1+jd(3);}
 }};
}

const spec={schema:Z.SCHEMA,rev:Z.REV,prefix:Z.PREFIX,phases:Z.PHASES,coverage:Z.COVERAGE,
 coverageAt:Object.fromEntries(Z.COVERAGE.map((n     )=>[n,ki[n]])),room:{block:'count',index:K_ROOM,bits:{contacts:ROOM.contacts}},
 caps:Z.CAPS,derive:Z.derive,layout:Z.layout,twin,fuzz,dtArg:0,
 /* with {sim}, the battle's store fills its own (z-store.js), once it has loaded */
 fill(views     ,sim     ,L     ){if(root.CinderZStore&&root.CinderZStore.fill)root.CinderZStore.fill(views,sim,L);},
 tables(views     ,sim     ,L     ){if(root.CinderZStore&&root.CinderZStore.tables)root.CinderZStore.tables(views,sim,L);else{params(views,{});tables(views,{});}}};
const api={twin,fuzz,spec,tables,params,mapCtrl,bucketsFor};
root.CinderZCore=api;
if(typeof module==='object'&&module&&module.exports)module.exports=api;

/* In a battle: zcrowd registered with S.cores, whose setting is 'auto' unless somebody says otherwise: the Rust core
   (wasm/zcrowd.wasm, Z2) once it has loaded and passed the kernel fuzz in this engine, the twin until then and wherever it
   cannot; a battle begun on the twin is handed to the core at a step's boundary (hybrid.js barrier), to the bit. */
const CS=root.CinderSim;
if(CS&&CS.Simulation&&CS.Simulation.cores&&!CS.Simulation.cores.names().includes('zcrowd'))CS.Simulation.cores.register('zcrowd',spec);
})(typeof globalThis!=='undefined'?globalThis:this);
