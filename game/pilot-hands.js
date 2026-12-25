/* GENERATED from src/pilot-hands.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* pilot-hands.ts (In his hands 7.370): his hands, gloved, on what he holds in his seat, and what they do there.

     THE HAND        made as a hand is: a palm, four fingers of three bones each, and a thumb of three (its first, the
                     metacarpal, in the heel of the palm), each bone its own shape about its own joint (EST: a man's hand
                     19 cm from the crease of his wrist to the tip of his middle finger, 8.6 cm across the knuckles; the
                     glove adds 2 mm all round). The glove is the aircrew's: Nomex over the back of the hand and leather
                     over the palm and the inside of each finger (the Soviet types' all leather, as the battle dresses
                     them: face-cam.ts dressFor), its cuff over the end of his sleeve.
     ITS GRIP        each finger closed round the grip it holds as a finger closes on a bar: its middle line lies on a
                     circle round the grip's axis (the grip's radius and the finger's own half-thickness), and each bone
                     is a chord of that circle, so each turns through the chord's angle, 2 asin(l / 2R), and each joint
                     bends by half the two it joins. The index finger lies along the trigger, standing off by it. The
                     thumb is where its work is, found by a small solution of its three bones from its root to its tip:
                     on the stick's top by the trim hat or on the weapon release, on the throttle's inboard face by the
                     microphone's switch, the speed brake's and the dispenser's.
     WHAT THEY DO    what the battle has him do, when it has him do it: his right thumb onto the weapon release as he
                     settles on the target on a pass he is cleared for (passes.ts R.started, p.cleared), down on it
                     when he chooses to let go (R.pickleAt) and held until the pair have gone; his left thumb on the
                     microphone's switch while he speaks (comms.ts: the record's time and its length); on the
                     dispenser's when a pair of flares goes (heat.ts); his index finger squeezing on a gun run. A thumb's
                     move takes the battle's reach law (body.ts reach: its transport time and the corrections its
                     endpoint needs, by his skill). Both hands go with the stick and the throttle as the flight has them
                     (jet-pit.ts), and his arms after them (face-cam.ts manPose: the forearm through the wrist).

   The battle's axes are left-handed (x east, y south, z up; an airframe's x forward, y to starboard, z up), so one hand of
   a pair is drawn through a mirror; that hand's shapes are made mirrored, their triangles turned over, so that each is
   drawn by a matrix that keeps the winding the shader lights by.
   Presentation only: it reads the battle and writes nothing. CinderPilotHands = {pose, draw, wrists, doing}. */
(function(){
'use strict';
/* ---- the hand's measures (m, EST, with the glove over them) ------------------------------------------------------------
   Each finger: its knuckle (MCP) in the hand (x from the wrist toward the knuckles, y toward the thumb), its three bones'
   lengths (joint to joint, the last to the tip), its half-thickness. The thumb: its root (CMC) and its three bones.
   (Small things in the hand) One table for every hand drawn as a hand: the player's own (hand-mesh.ts) is made to it as well,
   so it is given out before anything here asks for a page. */
const FING=[
 {n:'index',m:[.094,.029],L:[.044,.025,.021],r:.0102},
 {n:'middle',m:[.098,.009],L:[.048,.029,.022],r:.0108},
 {n:'ring',m:[.094,-.011],L:[.045,.027,.021],r:.0104},
 {n:'little',m:[.086,-.029],L:[.036,.021,.019],r:.0094}];
const THUMB={cmc:[.03,.026,-.014],L:[.044,.032,.027],r:.0118};
(globalThis       ).CinderHandSize={FING,THUMB};

if(typeof document==='undefined'||!window.CinderAirModels)return;
const AM=window.CinderAirModels,hex=AM.hex,TAU=Math.PI*2,DEG=Math.PI/180;
const add=(a     ,b     )=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a     ,b     )=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],sc=(a     ,k        )=>[a[0]*k,a[1]*k,a[2]*k];
const dot=(a     ,b     )=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a     ,b     )=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const len=(a     )=>Math.hypot(a[0],a[1],a[2]),norm=(a     )=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l];};
const clamp=(v        ,a        ,b        )=>v<a?a:v>b?b:v;
const JPk=()=>(window       ).CinderJetPit,TWk=()=>(window       ).CinderTween,SIMk=()=>(window       ).sim;
const tNow=()=>{const T=TWk();return T&&T.valid?T.time:SIMk().time;};

const TAPER=[.93,.9,.84];

/* ---- the shapes (each in its bone's own axes: x along it, y toward the thumb's side, z out of the back of the hand) ---- */
/* normals from the faces round each corner, so that they agree with the winding the shader lights by */
function smooth(m     ){
 const n=new Array(m.p.length).fill(0);
 for(let i=0;i<m.i.length;i+=3){const a=m.i[i]*3,b=m.i[i+1]*3,c=m.i[i+2]*3;
  const f=cross([m.p[b]-m.p[a],m.p[b+1]-m.p[a+1],m.p[b+2]-m.p[a+2]],[m.p[c]-m.p[a],m.p[c+1]-m.p[a+1],m.p[c+2]-m.p[a+2]]);
  for(const k of [a,b,c]){n[k]+=f[0];n[k+1]+=f[1];n[k+2]+=f[2];}}
 for(let k=0;k<n.length;k+=3){const l=Math.hypot(n[k],n[k+1],n[k+2])||1;m.n[k]=n[k]/l;m.n[k+1]=n[k+1]/l;m.n[k+2]=n[k+2]/l;}
 return m;
}
/* the same shape through a mirror in its own z = 0, its triangles turned over (the other hand's) */
function flipZ(m     ){
 const o=new AM.Mesh();o.p=m.p.slice();o.n=m.n.slice();o.c=m.c.slice();o.u=m.u.slice();o.i=m.i.slice();
 for(let k=2;k<o.p.length;k+=3){o.p[k]=-o.p[k];o.n[k]=-o.n[k];}
 for(let i=0;i<o.i.length;i+=3){const t=o.i[i+1];o.i[i+1]=o.i[i+2];o.i[i+2]=t;}
 return o;
}
function loft(m     ,rings        ,N        ){
 for(let j=0;j+1<rings;j++)for(let i=0;i<N;i++){const a=j*N+i,b=j*N+(i+1)%N,c=(j+1)*N+(i+1)%N,d=(j+1)*N+i;m.i.push(a,b,c,a,c,d);}
}
/* a finger's bone: round over the joint behind it, wider than deep, its pad (the inside) fuller and of the palm's leather,
   narrowing to the joint ahead or to the round of the fingertip */
function boneMesh(l        ,r        ,k        ,tip         ,back     ,palm     ){
 const m=new AM.Mesh(),N=12,P            =[];
 for(let i=0;i<=3;i++){const a=i/3*Math.PI/2;P.push([-r*.8*Math.cos(a),r*Math.sin(a)]);}
 for(let i=1;i<=4;i++){const t=i/4;P.push([l*t,r*(1+(k-1)*t)]);}
 const re=r*k,cap=tip?1.1:.7,M2=tip?5:3;
 for(let i=1;i<=M2;i++){const a=i/M2*Math.PI/2;P.push([l+re*cap*Math.sin(a),re*Math.cos(a)]);}
 for(const [x,rho] of P)for(let i=0;i<N;i++){const b=i/N*TAU,c=Math.cos(b),s=Math.sin(b);
  m.vert([x,rho*1.07*c,rho*(s<0?.98:.86)*s],[0,0,1],s<-.3?palm:back);}
 loft(m,P.length,N);
 return smooth(m);
}
/* the palm: from the wrist to the knuckles, rounder at the wrist and flatter toward the knuckles, its back flatter than
   its palm, the ball of the thumb and the heel by the little finger standing out of the palm */
function palmMesh(back     ,palm     ){
 const m=new AM.Mesh(),N=18,S=[[-.006,.03,.013],[.015,.035,.0152],[.04,.04,.016],[.065,.043,.0155],[.085,.044,.0138],[.097,.042,.0118],[.104,.033,.0085]];
 for(const [x,a,b] of S)for(let i=0;i<N;i++){const t=i/N*TAU,c=Math.cos(t),s=Math.sin(t),cy=Math.sign(c)*Math.pow(Math.abs(c),.6),sz=Math.sign(s)*Math.pow(Math.abs(s),.6);
  let y=a*cy,z=b*sz;
  if(z<0){const th=Math.max(0,1-Math.abs(x-.03)/.035)*Math.max(0,y/a),hy=Math.max(0,1-Math.abs(x-.045)/.04)*Math.max(0,-y/a);z-=.007*th+.004*hy;}
  m.vert([x,y,z],[0,0,1],sz<-.25?palm:back);}
 loft(m,S.length,N);
 const L=(S.length-1)*N,ci=m.vert([.108,0,0],[1,0,0],back);for(let i=0;i<N;i++)m.i.push(L+i,L+(i+1)%N,ci);
 return smooth(m);
}
/* the glove's cuff over the end of his sleeve: from his wrist back up his forearm, wider where it ends */
function cuffMesh(back     ,rim     ){
 const m=new AM.Mesh(),N=16,S=[[.012,.031,.022],[-.01,.033,.026],[-.045,.037,.031],[-.07,.041,.035],[-.074,.042,.036],[-.076,.036,.03]];
 S.forEach(([x,a,b],j)=>{for(let i=0;i<N;i++){const t=i/N*TAU;m.vert([x,a*Math.cos(t),b*Math.sin(t)],[0,0,1],j>=3?rim:back);}});
 loft(m,S.length,N);
 return smooth(m);
}
const MESHES     ={};
function meshes(east         ,mirror         ){
 const key=(east?'e':'w')+(mirror?'m':'');
 if(MESHES[key])return MESHES[key];
 /* the back of the glove the battle's own (face-cam.ts dressFor), its palm leather */
 const back=hex(east?'#3a3a36':'#59624f'),palm=hex(east?'#2c2a27':'#86775f'),rim=hex(east?'#2a2a27':'#4b5343');
 const f=(m     )=>mirror?flipZ(m):m,out     ={palm:f(palmMesh(back,palm)),cuff:f(cuffMesh(back,rim)),fing:[],thumb:[]};
 for(const F of FING)out.fing.push(F.L.map((l        ,k        )=>f(boneMesh(l,F.r*(1-k*.05),TAPER[k],k===2,back,palm))));
 out.thumb=THUMB.L.map((l        ,k        )=>f(boneMesh(l,THUMB.r*(k===0?1.35:1-k*.04),k===0?.82:TAPER[k],k===2,back,palm)));
 return MESHES[key]=out;
}

/* ---- the reach law (body.ts S.bodyMotor: the battle's) -------------------------------------------------------------------
   A move of D metres takes T = max(1.875 D / vmax, sqrt(5.774 D / amax)) to carry the hand there (the minimum-jerk path's
   peak speed and peak acceleration), and it lands off by e = (0.012 - 0.008 skill) D / T; each correction halves that and
   costs 0.15 s, until it is inside half the target's width. */
const mj5=(s        )=>s<=0?0:s>=1?1:s*s*s*(10+s*(-15+6*s));
function moveTime(D        ,skill        ,tol        ){
 const S=(window       ).CinderSim&&(window       ).CinderSim.Simulation,R=S&&S.bodyMotor&&S.bodyMotor.reach||{vmax:4.5,amax:45};
 if(D<1e-4)return 0;
 const T=Math.max(1.875*D/R.vmax,Math.sqrt(5.774*D/R.amax));
 let e=(.012-.008*clamp(skill,0,1))*D/T,n=0;
 while(e>tol/2&&n<4){e/=2;n++;}
 return T+n*.15;
}

/* ---- where each thumb goes (in its grip's axes: forward, across to the thumb's side, up its axis), and which way the
   switch is pressed. The stick's are on its head (jet-pit.ts stickGrip), the throttle's on its inboard face (thrGrip). */
const PAD=.0085;
const SPOTS     ={
 /* (the right thumb rests on the side of the head under its switches, as a pilot's does, and goes up onto the one he
    wants: the weapon release 4 cm away) */
 stick:{rest:{at:[.012,.029,.074],n:[0,1,0]},release:{at:[.0153,.014,.1+PAD],n:[0,0,1],tol:.008},trim:{at:[.0215,-.006,.104+PAD],n:[0,0,1],tol:.008},
  cms:{at:[.024,.024+PAD,.07],n:[0,1,0],tol:.008}},
 thr:{rest:{at:[-.01,.034,.05],n:[0,1,0]},mic:{at:[-.004,.03+PAD,.035],n:[0,1,0],tol:.009},brake:{at:[-.012,.024+PAD,.012],n:[0,1,0],tol:.01},
  cms:{at:[.012,.029+PAD,.045],n:[0,1,0],tol:.008}}};
const LABEL     ={release:'thumb on the weapon release',trim:'thumb on the trim',cms:'thumb on the dispenser',mic:'thumb on the microphone',brake:'thumb on the speed brake'};

/* ---- what he is doing with each thumb, from the battle ---------------------------------------------------------------- */
function talking(c     ,t        ,M     ){
 const sim=SIMk(),L=sim.radioLog;if(!L||!L.length)return false;
 const AC=(window       ).CinderAircrew,who=AC&&AC.talker?(M.who!==undefined?M.who:(M.who=AC.talker(sim,c)||null)):null;
 const call=c.callsign?String(c.callsign).split(' ')[0].toUpperCase():null,net='AIR:'+c.team;
 for(let i=L.length-1;i>=0&&i>=L.length-16;i--){const r=L[i];
  if(r.net!==net)continue;
  if(who?r.voiceId!==who.id&&r.fromCall!==call:r.fromCall!==call)continue;
  if(t>=r.time-.25&&t<=r.time+r.seconds+.1)return true;}
 return false;
}
function flaring(c     ,t        ){
 const H=SIMk().heat,D=H&&H.decoys;
 if(D)for(let i=D.length-1;i>=0&&i>=D.length-80;i--){const d=D[i];if(d.from===c.id&&t-d.born>=-.05&&t-d.born<.3)return true;}
 return !!(c.cm&&c.cm.salvo>0&&c.cm.salvoNext-t<.15&&c.cm.salvoNext-t>-.05);
}
function wants(c     ,t        ,M     ,side        ,viper         ){
 const R=c.run||{};
 if(side>0){
  /* (on the final run of a pass he is cleared for, tracking the target, his thumb rests on the release, as a pilot's
     does. It goes down when the battle lets the first bomb go, his own moment after his eye (passes.ts pickleAt, where
     the battle may still call it off for friends in the target area), and is held until the pair have gone. Not cleared,
     his pass is dry and his thumb stays off it) */
  const hot=!!c.cleared,track=hot&&!!R.started&&(R.phase==='DIVE'||R.phase==='RUNIN');
  const rel=track||hot&&R.pickleAt!=null||R.phase==='RELEASE'||R.dropped!=null&&t-R.dropped>=0&&t-R.dropped<.15;
  if(rel)return{k:'release',press:R.phase==='RELEASE'||R.dropped!=null&&t-R.dropped>=0&&t-R.dropped<.12};
  if(viper&&flaring(c,t))return{k:'cms',press:true};
  return{k:'rest',press:false};
 }
 if(talking(c,t,M))return{k:'mic',press:true};
 if(!viper&&flaring(c,t))return{k:'cms',press:true};
 const F=c.fm,b=F?F.brake||0:0;
 if(M.brake==null)M.brake=b;
 if(Math.abs(b-M.brake)>1e-4){M.brakeAt=t;M.brake=b;}
 if(M.brakeAt!=null&&t-M.brakeAt<.4&&t>=M.brakeAt)return{k:'brake',press:true};
 return{k:'rest',press:false};
}

/* ---- the chord wrap: from a finger's knuckle round the circle its middle line lies on -------------------------------- */
/* the next joint: on the circle (radius Rc, about the grip's axis) at l from p, the way the fingers close (from forward
   toward the thumb's side); where the circle is out of its reach, as near it as the bone will go */
function onCircle(p          ,l        ,Rc        ){
 const d=Math.hypot(p[0],p[1]);if(d<1e-6)return[p[0]+l,p[1]];
 const ux=p[0]/d,uy=p[1]/d,px=-uy,py=ux,a=(Rc*Rc-l*l+d*d)/(2*d),h2=Rc*Rc-a*a;
 if(h2<0){const q=Math.hypot(px*.8-ux*.6,py*.8-uy*.6);return[p[0]+(px*.8-ux*.6)/q*l,p[1]+(py*.8-uy*.6)/q*l];}
 const h=Math.sqrt(h2);return[ux*a+px*h,uy*a+py*h];
}
/* the thumb: three bones from its root to a point, by turns from the tip and from the root (FABRIK), begun bent the way a
   thumb bends (its knuckles out toward the pole) */
function reachChain(p0          ,T          ,Ls          ,pole          ){
 const n=Ls.length,tot=Ls.reduce((a,b)=>a+b,0),to=sub(T,p0),dT=len(to),dir=norm(to);
 const pl=norm(sub(pole,sc(dir,dot(pole,dir)))),P=[p0];
 for(let k=0;k<n;k++){const b=k===0?.7:k===1?.15:-.45;P.push(add(P[k],sc(norm(add(dir,sc(pl,b))),Ls[k])));}
 if(dT>=tot*.999){for(let k=0;k<n;k++)P[k+1]=add(P[k],sc(dir,Ls[k]));return P;}
 for(let it=0;it<12;it++){
  P[n]=T.slice();for(let k=n-1;k>=0;k--)P[k]=add(P[k+1],sc(norm(sub(P[k],P[k+1])),Ls[k]));
  P[0]=p0.slice();for(let k=0;k<n;k++)P[k+1]=add(P[k],sc(norm(sub(P[k+1],P[k])),Ls[k]));
 }
 return P;
}

/* ---- one hand on one grip, in the grip's own axes (a forward, b across toward the thumb's side, c up its axis) ---------
   side +1: his right hand (b is his left); -1: his left (b is his right, and the hand comes out a left hand). */
const PSI=-70*DEG;
function handOn(G     ,side        ,kind        ,M     ,t        ,want     ,skill        ,squeeze        ){
 /* the grip's radius where the fingers close (EST, its mesh's: the stick's 39 mm, the throttle's 42) and the heights of
    the fingers on it (the index at the trigger, under the head) */
 const Rg=kind==='stick'?.0195:.021,zmid=.012;
 const X=[-Math.sin(PSI),Math.cos(PSI),0],Y=[0,0,1],Z=[Math.cos(PSI),Math.sin(PSI),0];
 const rm=FING[1].r,Pm=[(Rg+rm)*Math.cos(PSI),(Rg+rm)*Math.sin(PSI),zmid];
 const Wr=sub(sub(Pm,sc(X,FING[1].m[0])),sc(Y,FING[1].m[1]));
 const at=(q          )=>add(add(add(Wr,sc(X,q[0])),sc(Y,q[1])),sc(Z,q[2]||0));
 const bones       =[];
 FING.forEach((F,i)=>{
  const m=at([F.m[0],F.m[1],0]),Rc=Rg+F.r+(i===0&&kind==='stick'?.012*(1-.55*squeeze):0)+(i===0&&kind==='thr'?.004:0);
  let p=[m[0],m[1]];const z=m[2],pts=[p];
  for(const l of F.L){p=onCircle(p,l,Rc);pts.push(p);}
  for(let k=0;k<3;k++){const a=pts[k],b=pts[k+1],x=norm([b[0]-a[0],b[1]-a[1],0]);bones.push({mesh:['f',i,k],o:[a[0],a[1],z],x,y:Y,z:cross(x,Y)});}
 });
 /* the thumb: from its root to where its work is, its pad on the switch (pressed in 3 mm while he holds it) */
 const S=SPOTS[kind],w=S[want.k]||S.rest;
 if(!M.tip){M.tip=w.at.slice();M.to=w.at.slice();M.from=w.at.slice();M.t0=t;M.T=0;M.k=want.k;}
 if(M.k!==want.k){const now=M.T>0?add(M.from,sc(sub(M.to,M.from),mj5((t-M.t0)/M.T))):M.to.slice();
  M.from=now;M.to=w.at.slice();M.t0=t;M.T=moveTime(len(sub(M.to,M.from)),skill,w.tol||.012);M.k=want.k;}
 const s=M.T>0?mj5((t-M.t0)/M.T):1,there=s>=1;
 let T=add(M.from,sc(sub(M.to,M.from),s));
 if(there&&want.press&&want.k!=='rest')T=sub(T,sc(w.n,.003));
 const cmc=at(THUMB.cmc),pole=norm(add(add(sc(Z,.55),sc(Y,.6)),sc(X,.25))),P=reachChain(cmc,T,THUMB.L,pole);
 for(let k=0;k<3;k++){const x=norm(sub(P[k+1],P[k])),z=norm(sub(pole,sc(x,dot(pole,x))));bones.push({mesh:['t',k],o:P[k],x,y:cross(z,x),z});}
 return{Wr,X,Y,Z,bones,thumb:{k:M.k,there,press:there&&want.press&&want.k!=='rest'}};
}

/* ---- both hands this picture, about his neck in the airframe's axes ------------------------------------------------------ */
const CACHE=new WeakMap();
function pose(c     ,S     ){
 const JP=JPk();if(!JP||!S||S.kind!=='jet'||!c)return null;
 const t=tNow();let M=CACHE.get(c);if(!M){M={t:NaN,P:null,r:{},l:{}};CACHE.set(c,M);}
 if(M.t===t&&M.P)return M.P;
 const p=JP.pose(c,S.model,S),east=!!p.R.T.east,viper=S.model==='viper',skill=Number.isFinite(c.skill)?c.skill:.7;
 const R=c.run||{},squeeze=R.phase==='FIRE'?1:0,out     ={east};
 for(const [side,key,kind] of [[1,'r','stick'],[-1,'l','thr']]       ){
  const g=p.grip[key],f=norm(g.f),up=norm(g.g),lat=sc(cross(f,up),side);
  /* (the grip's axes into the airframe's about his neck: a point q is c + f q0 + lat q1 + up q2) */
  const Gp=(q          )=>add(add(add(g.c,sc(f,q[0])),sc(lat,q[1])),sc(up,q[2])),Gv=(v          )=>add(add(sc(f,v[0]),sc(lat,v[1])),sc(up,v[2]));
  const want=wants(c,t,M[key],side,viper),H=handOn(g,side,kind,M[key],t,want,skill,side>0?squeeze:0);
  out[key]={side,kind,Gp,Gv,H,W:Gp(H.Wr),X:Gv(H.X),thumb:H.thumb,squeeze:side>0?squeeze:0,
   /* (his right hand's grip axes are mirrored in the airframe's: its shapes are the mirrored set) */
   mirror:side>0};
 }
 M.t=t;M.P=out;return out;
}
/* each wrist, and the way the hand goes from it, about his neck (face-cam.ts manPose lays his forearm through it) */
function wrists(c     ,S     ){const P=pose(c,S);return P?{r:P.r,l:P.l}:null;}
/* what each hand is doing, in words (sight-view.ts handsMarks) */
function doing(c     ){
 const M=CACHE.get(c),P=M&&M.P;if(!P)return null;
 const say=(h     ,base        )=>h.thumb.k==='rest'?base:(h.thumb.press?LABEL[h.thumb.k].replace('thumb on','pressing'):LABEL[h.thumb.k]);
 return{r:say(P.r,P.r.squeeze?'squeezing the trigger':'on the stick'),l:say(P.l,'on the throttle')};
}
/* the matrix of a shape whose axes (x, y, z) and origin are in a grip's axes, into the battle */
function placed(Fr     ,n0          ,h     ,o          ,x          ,y          ,z          ){
 const wv=(v          )=>{const q=h.Gv(v);return[Fr.F[0]*q[0]+Fr.R[0]*q[1]+Fr.U[0]*q[2],Fr.F[1]*q[0]+Fr.R[1]*q[1]+Fr.U[1]*q[2],Fr.F[2]*q[0]+Fr.R[2]*q[1]+Fr.U[2]*q[2]];};
 const X=wv(x),Y=wv(y),Z=wv(h.mirror?sc(z,-1):z),q=h.Gp(o),O=[n0[0]+Fr.F[0]*q[0]+Fr.R[0]*q[1]+Fr.U[0]*q[2],n0[1]+Fr.F[1]*q[0]+Fr.R[1]*q[1]+Fr.U[1]*q[2],n0[2]+Fr.F[2]*q[0]+Fr.R[2]*q[1]+Fr.U[2]*q[2]];
 const m=new Float32Array(16);m.set([X[0],X[1],X[2],0,Y[0],Y[1],Y[2],0,Z[0],Z[1],Z[2],0,O[0],O[1],O[2],1]);return m;
}
/* both hands drawn (face-cam.ts drawMan, after the cockpit) */
function draw(K     ,c     ,S     ,Fr     ,n0          ){
 const P=pose(c,S);if(!P)return;
 for(const key of ['r','l']){
  const h=P[key],H=h.H,MS=meshes(P.east,h.mirror);
  K.draw(K.upload(MS.palm),placed(Fr,n0,h,H.Wr,H.X,H.Y,H.Z),1);
  /* the cuff along his forearm (manPose leaves his elbow on the pose: h.E, about his neck), else along his hand */
  let cx=H.X;
  if(h.E){const inv=(v          )=>{const f=h.Gv([1,0,0]),l=h.Gv([0,1,0]),u=h.Gv([0,0,1]);return[dot(v,f),dot(v,l),dot(v,u)];};
   const d=norm(inv(sub(h.W,h.E)));cx=norm(add(d,sc(H.X,.35)));}
  const cz=norm(sub(H.Z,sc(cx,dot(H.Z,cx)))),cy=cross(cz,cx);
  K.draw(K.upload(MS.cuff),placed(Fr,n0,h,H.Wr,cx,cy,cz),1);
  for(const b of H.bones){const m=b.mesh[0]==='f'?MS.fing[b.mesh[1]][b.mesh[2]]:MS.thumb[b.mesh[1]];K.draw(K.upload(m),placed(Fr,n0,h,b.o,b.x,b.y,b.z),1);}
 }
}
(window       ).CinderPilotHands={pose,draw,wrists,doing,moveTime,FING,THUMB};
})();
