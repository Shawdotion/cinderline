/* GENERATED from src/hdemo-twin.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hybrid H0 — the demonstration core's twin: the definition, in JavaScript (HYBRID §2 rule 2). rust/hdemo/src/phases.rs
   is its translation, expression for expression, and the two give the same bits on every column after every phase
   (the kernel fuzz, S.cores.fuzz; test-hybrid-switch.cjs). Tests only: the game does not load it.

   A small crowd, shaped as Stage 2's body core will be (STAGE2 §4.4): each row wants its point and eases toward it
   with a wobble of its own; it stops at the map's edge; rows in the same cells are pushed apart in index order, and a
   row on a man is pushed off him (the man asked to give a quarter, mdx and mdy); an excited row that touches a man
   reaches for him (an event, never a bite: the host decides, HYBRID A.4); once a second each 16 m square with rows on
   the move groans. Every transcendental is the kit's (D.exp ...); velocity and heading are stored to f32 and read back,
   as the core does.

   twin(views, L) -> {begin(dt), step(), groans(), scratch()}: the phases over a store's views, with scratch of its own
   sized from the layout's capacities. scratch() makes the step's cells again from px and py (where each row stood at
   the step's start, which no later phase writes), so a twin that takes over in the middle of a step — after a trap, or
   a shadow's mismatch — goes on exactly as if it had run the step from its start.
   fuzz(seed) -> {caps, init(views, L)}: a random state with every flag, for the kernel fuzz.
   spec: what S.cores.register('hdemo', spec) takes. */
(function(root){
'use strict';
const Z=typeof CinderHDemoSchema!=='undefined'?CinderHDemoSchema:require('./hdemo-schema.js');
const D=typeof CinderDMath!=='undefined'?CinderDMath:require('./dmath.js');
const {ci,ki,pi,FLAG,ROOM,EV,EVW}=Z;
const T_TIME=ci.time,T_DT=ci.dt,T_W=ci.w,T_H=ci.h,T_N=ci.n,T_M=ci.m,T_NEV=ci.nEv,T_NCT=ci.nCt,T_TICK=ci.tick,T_GROANSEC=ci.groanSec;
const K_ROOM=ki.room,K_DROPPED=ki.dropped,K_ROWC=ki.rowContacts,K_MANC=ki.manContacts,K_WALL=ki.wallStops,K_REACH=ki.reaches,
 K_GROAN=ki.groans,K_LOW=ki.low,K_STEPS=ki.steps;
const P_CELL=pi.cell,P_TAU=pi.tau,P_NEAR=pi.near,P_WOBBLE=pi.wobble,P_WFREQ=pi.wfreq,P_REACHE=pi.reachE,P_EDECAY=pi.eDecay,
 P_GROAN0=pi.groan0,P_GROANEVERY=pi.groanEvery,P_SQUARE=pi.square,P_MANSHARE=pi.manShare,P_LOW=pi.low,P_GAIT=pi.gait,
 P_MOVING=pi.moving,P_EKICK=pi.eKick;
const ON=FLAG.ON,LOW=FLAG.LOW,DESIRE=FLAG.DESIRE,HELD=FLAG.HELD;
const {exp,pow,atan2,sin,cos,hypot,norm,log10,clamp}=D;
const countOf=(x     )=>x>0?Math.floor(x):0;
/* The bucket of a cell: Math.imul's low 32 bits are the core's wrapping_mul. */
const bucket=(cx     ,cy     ,mask     )=>(Math.imul(cx,0x9e3779b1)^Math.imul(cy,0x85ebca77))&mask;
const cell=(v     ,hi     ,c     )=>Math.floor(clamp(v,0,hi)/c);
function bucketsFor(cap     ){const want=cap*2>16?cap*2:16;let b=16;while(b<want)b*=2;return b;}

function twin(z     ,L     ){
 const cap=L.caps.rows,nb=bucketsFor(cap),mask=nb-1;
 const head=new Uint32Array(nb+1),fill=new Uint32Array(nb),order=new Uint32Array(cap),rcx=new Int32Array(cap),rcy=new Int32Array(cap),
  rb=new Uint32Array(cap),gkey=new Int32Array(nb),gn=new Uint32Array(nb),gx=new Float64Array(nb),gy=new Float64Array(nb),
  gorder=new Uint32Array(cap),gused=new Uint8Array(nb);
 function scratch(){
  const n=countOf(z.ctrl[T_N]);
  const w=z.ctrl[T_W],h=z.ctrl[T_H],c=z.param[P_CELL];
  head.fill(0);
  for(let i=0;i<n;i++){
   const cx=cell(z.px[i],w,c),cy=cell(z.py[i],h,c);
   const b=bucket(cx,cy,mask);
   rcx[i]=cx;rcy[i]=cy;rb[i]=b;
   head[b+1]=head[b+1]+1;
  }
  for(let b=0;b<nb;b++)head[b+1]=head[b+1]+head[b];
  for(let b=0;b<nb;b++)fill[b]=head[b];
  for(let i=0;i<n;i++){const b=rb[i],p=fill[b];order[p]=i;fill[b]=p+1;}
 }
 function begin(dt     ){
  z.ctrl[T_DT]=dt;
  z.ctrl[T_TIME]=z.ctrl[T_TIME]+dt;
  z.ctrl[T_TICK]=z.ctrl[T_TICK]+1;
  z.ctrl[T_NEV]=0;
  z.ctrl[T_NCT]=0;
  z.count[K_ROOM]=0;
  const n=countOf(z.ctrl[T_N]);
  for(let i=0;i<n;i++){z.px[i]=z.x[i];z.py[i]=z.y[i];}
  const m=countOf(z.ctrl[T_M]);
  for(let j=0;j<m;j++){z.mdx[j]=0;z.mdy[j]=0;z.mcnt[j]=0;}
  scratch();
 }
 function event(kind     ,a     ,b     ,x     ,y     ,p     ,q     ){
  const cap=Math.floor(z.ev.length/EVW);
  const e=countOf(z.ctrl[T_NEV]);
  if(e<cap){
   const o=e*EVW;
   z.ev[o]=kind;z.ev[o+1]=a;z.ev[o+2]=b;z.ev[o+3]=x;z.ev[o+4]=y;z.ev[o+5]=p;z.ev[o+6]=q;z.ev[o+7]=0;
   z.ctrl[T_NEV]=e+1;
   return true;
  }
  z.count[K_ROOM]=z.count[K_ROOM]|ROOM.events;
  z.count[K_DROPPED]=z.count[K_DROPPED]+1;
  return false;
 }
 function step(){
  const n=countOf(z.ctrl[T_N]),m=countOf(z.ctrl[T_M]);
  const dt=z.ctrl[T_DT],time=z.ctrl[T_TIME];
  const w=z.ctrl[T_W],h=z.ctrl[T_H];
  const near=z.param[P_NEAR],wob=z.param[P_WOBBLE],wfreq=z.param[P_WFREQ];
  const gait=z.param[P_GAIT],low=z.param[P_LOW],share=z.param[P_MANSHARE];
  const reachE=z.param[P_REACHE],kick=z.param[P_EKICK];
  const k=1.0-exp(-dt/z.param[P_TAU]);
  const decay=exp(-dt/z.param[P_EDECAY]);
  const ccap=z.crow.length;
  for(let i=0;i<n;i++){
   const f=z.flag[i];
   if((f&ON)===0||(f&HELD)!==0){z.cnt[i]=0;continue;}
   const x0=z.x[i],y0=z.y[i];
   let dvx=0.0,dvy=0.0;
   if((f&DESIRE)!==0){
    const dx=z.tx[i]-x0,dy=z.ty[i]-y0,d=hypot(dx,dy);
    if(d>0.05){
     let spd=z.vmax[i]*pow(1.0-exp(-d/near),gait);
     if((f&LOW)!==0){spd=spd*low;z.count[K_LOW]=z.count[K_LOW]+1;}
     const a=atan2(dy,dx)+wob*sin(wfreq*time+z.ph[i]);
     dvx=spd*cos(a);dvy=spd*sin(a);
    }
   }
   const vx0=z.vx[i],vy0=z.vy[i];
   let nvx=Math.fround(vx0+(dvx-vx0)*k);
   let nvy=Math.fround(vy0+(dvy-vy0)*k);
   const nx=x0+nvx*dt,ny=y0+nvy*dt;
   const xc=clamp(nx,0.0,w),yc=clamp(ny,0.0,h);
   if(xc!==nx)nvx=0.0;
   if(yc!==ny)nvy=0.0;
   if(xc!==nx||yc!==ny)z.count[K_WALL]=z.count[K_WALL]+1;
   z.vx[i]=nvx;z.vy[i]=nvy;
   z.x[i]=xc;z.y[i]=yc;
   let c=0;
   const qx0=rcx[i],qy0=rcy[i];
   for(let oy=-1;oy<2;oy++){
    for(let ox=-1;ox<2;ox++){
     const qx=qx0+ox,qy=qy0+oy;
     const b=bucket(qx,qy,mask);
     const p0=head[b],p1=head[b+1];
     for(let p=p0;p<p1;p++){
      const j=order[p];
      if(j===i||rcx[j]!==qx||rcy[j]!==qy)continue;
      const fj=z.flag[j];
      if((fj&ON)===0)continue;
      const ddx=z.x[i]-z.x[j],ddy=z.y[i]-z.y[j];
      const dd=norm(ddx,ddy),r=z.rad[i]+z.rad[j];
      if(dd<r&&dd>1e-9){
       const ov=(r-dd)*0.5,ux=ddx/dd,uy=ddy/dd;
       z.x[i]=clamp(z.x[i]+ux*ov,0.0,w);z.y[i]=clamp(z.y[i]+uy*ov,0.0,h);
       if((fj&HELD)===0){z.x[j]=clamp(z.x[j]-ux*ov,0.0,w);z.y[j]=clamp(z.y[j]-uy*ov,0.0,h);}
       c++;z.count[K_ROWC]=z.count[K_ROWC]+1;
      }
     }
    }
   }
   for(let j=0;j<m;j++){
    const ddx=z.x[i]-z.mx[j],ddy=z.y[i]-z.my[j];
    const dd=hypot(ddx,ddy),r=z.rad[i]+z.mr[j];
    if(dd<r&&dd>1e-9){
     const ov=r-dd,ux=ddx/dd,uy=ddy/dd;
     z.x[i]=clamp(z.x[i]+ux*ov*(1.0-share),0.0,w);
     z.y[i]=clamp(z.y[i]+uy*ov*(1.0-share),0.0,h);
     z.mdx[j]=z.mdx[j]-ux*ov*share;z.mdy[j]=z.mdy[j]-uy*ov*share;
     if(z.mcnt[j]<65535)z.mcnt[j]=z.mcnt[j]+1;
     c++;z.count[K_MANC]=z.count[K_MANC]+1;
     const q=countOf(z.ctrl[T_NCT]);
     if(q<ccap){
      z.crow[q]=i;z.cman[q]=j;
      z.cnx[q]=ux;z.cny[q]=uy;z.cov[q]=ov;
      z.ctrl[T_NCT]=q+1;
     }else{
      z.count[K_ROOM]=z.count[K_ROOM]|ROOM.contacts;
      z.count[K_DROPPED]=z.count[K_DROPPED]+1;
     }
     z.E[i]=z.E[i]+kick;
     if(z.E[i]>reachE){
      if(event(EV.reach,i,j,z.x[i],z.y[i],z.E[i],ov))z.count[K_REACH]=z.count[K_REACH]+1;
     }
    }
   }
   z.cnt[i]=c>255?255:c;
   z.E[i]=z.E[i]*decay;
   const vxr=z.vx[i],vyr=z.vy[i],sp=norm(vxr,vyr);
   if(sp>0.1){z.hx[i]=vxr/sp;z.hy[i]=vyr/sp;}
  }
  z.count[K_STEPS]=z.count[K_STEPS]+1;
 }
 function groans(){
  const time=z.ctrl[T_TIME];
  const sec=Math.floor(time/z.param[P_GROANEVERY]);
  if(z.ctrl[T_GROANSEC]===sec)return;
  z.ctrl[T_GROANSEC]=sec;
  const n=countOf(z.ctrl[T_N]);
  const w=z.ctrl[T_W],h=z.ctrl[T_H];
  const q=z.param[P_SQUARE],moving=z.param[P_MOVING],g0=z.param[P_GROAN0];
  let k=0;
  for(let i=0;i<n;i++){
   if((z.flag[i]&ON)===0)continue;
   const sp=norm(z.vx[i],z.vy[i]);
   if(sp<moving)continue;
   const sx=cell(z.x[i],w,q),sy=cell(z.y[i],h,q);
   const key=sx+sy*65536;
   let s=bucket(sx,sy,mask);
   for(;;){
    if(gused[s]===0){
     gused[s]=1;gkey[s]=key;gn[s]=0;gx[s]=0.0;gy[s]=0.0;
     gorder[k]=s;k++;
     break;
    }
    if(gkey[s]===key)break;
    s=(s+1)&mask;
   }
   gn[s]=gn[s]+1;gx[s]=gx[s]+z.x[i];gy[s]=gy[s]+z.y[i];
  }
  for(let t=0;t<k;t++){
   const s=gorder[t],cnt=gn[s];
   const ggx=gx[s]/cnt,ggy=gy[s]/cnt;
   if(event(EV.groan,-1.0,cnt,ggx,ggy,g0+10.0*log10(cnt),0.0))z.count[K_GROAN]=z.count[K_GROAN]+1;
   gused[s]=0;
  }
 }
 return{begin,step,groans,scratch};
}

/* ---- the kernel fuzz's states (HYBRID §7.2; STAGE2 §3.6) --------------------------------------------------------
   A small dense square with rows of every kind (on, off, crawling, held, with and without a point), men among them,
   some rows already excited, rows at the edge and on top of one another, and lists sometimes too small, so the
   truncation and the room bits run too. The dice are livingDice's, so a state is a function of its seed alone. */
function fuzz(seed     ){
 let k=0;const u=()=>D.livingDice(seed,0x6675,k++);
 const rows=64+Math.floor(u()*449),men=1+Math.floor(u()*24);
 const caps={rows,men,events:u()<0.3?4:256,contacts:u()<0.3?2:128};
 return{caps,steps:3,init(z     ,L     ){
  const P=Z.PARAMS;
  for(const [name,v] of Object.entries(P))z.param[pi[name]]=v;
  const side=12+u()*48;
  z.ctrl[T_W]=side;z.ctrl[T_H]=side*(0.6+u()*0.8);z.ctrl[T_N]=rows;z.ctrl[T_M]=men;z.ctrl[T_TIME]=u()*100;
  z.ctrl[T_GROANSEC]=-1;z.ctrl[ci.seed]=seed;
  const W=z.ctrl[T_W],H=z.ctrl[T_H];
  for(let i=0;i<rows;i++){
   const edge=u()<0.1;
   z.x[i]=edge?(u()<0.5?0:W):u()*W;z.y[i]=u()*H;
   if(u()<0.1&&i>0){z.x[i]=z.x[i-1];z.y[i]=z.y[i-1];}   // on top of the one before (a contact with no direction)
   z.tx[i]=u()*W*1.2-W*0.1;z.ty[i]=u()*H*1.2-H*0.1;
   z.E[i]=u()<0.3?u()*3:0;z.ph[i]=u()*6.283185307179586;
   z.vx[i]=(u()-0.5)*3;z.vy[i]=(u()-0.5)*3;z.hx[i]=1;z.hy[i]=0;
   z.vmax[i]=0.5+u()*3;z.rad[i]=0.15+u()*0.25;z.rid[i]=i+1;
   z.flag[i]=(u()<0.92?ON:0)|(u()<0.2?LOW:0)|(u()<0.85?DESIRE:0)|(u()<0.05?HELD:0);
  }
  for(let j=0;j<men;j++){z.mx[j]=u()*W;z.my[j]=u()*H;z.mr[j]=0.3;z.mid[j]=1000+j;}
 }};
}

const spec={schema:Z.SCHEMA,rev:Z.REV,prefix:Z.PREFIX,phases:Z.PHASES,coverage:Z.COVERAGE,
 coverageAt:Object.fromEntries(Z.COVERAGE.map((n     )=>[n,ki[n]])),room:{block:'count',index:K_ROOM,bits:{contacts:ROOM.contacts,events:ROOM.events}},
 caps:Z.CAPS,derive:Z.derive,layout:Z.layout,twin,fuzz,dtArg:0};
const api={twin,fuzz,spec,bucketsFor};
root.CinderHDemo=api;
if(typeof module==='object'&&module&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
