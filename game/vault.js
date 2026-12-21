/* GENERATED from src/vault.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* vault.ts (Over the top 7.393): a man getting over a wall, a car, a window or the sandbags of a position, as men get over
   them: recorded men (vault-data.ts), fitted to what is in front of him and to him.

   WHAT WAS WRONG. Over anything above a stride (traverse.ts kinds vault and window) a man was drawn from six hand-made
   poses (ragdoll.ts TKEYS) eased one into the next, the same six for a fit runner and a loaded man, whatever he went
   over: his hips on half a sine over the top, his hands and feet where the six poses put them. Over anything lower
   (a log, a kerb, sandbags up to 0.6 of his leg: 0.56 m on the standard man) he was drawn walking, his shins through
   it. And the battle had his body over the top on a curve of its own (traverse.ts profile), not the one drawn.

   WHAT IT IS NOW. Sixteen crossings of four men (CMU's motion capture: leaps over low things, jumps over hurdles to
   0.69 m of clearance, steps up onto boxes and off), one chosen for each crossing (WHICH WAY OVER) and fitted to it and
   to him (THE FIT). The battle moves him along the fitted path, and raises his eye, his muzzle and his boxes with his
   fitted hips (traverse.ts), so the man drawn is the man fought: one path.

   WHICH WAY OVER. What the battle already has decides it: how high the top is for his leg, how deep, the kind of
   crossing (traverse.ts kindOf: a step under 0.6 of his leg, a vault under 1.35 of it, a window), and the time the
   battle gives it (his load, strength, fitness, tiredness, schooling, wounds: traverse.ts crossTime). Over a low thing
   a man strides (a leap); over sandbags or a low wall a light man moving fast jumps it (both feet off, knees up) and a
   loaded or slower man steps up onto it and off; over anything to vault, a car's bonnet, a metre of wall, a window's
   sill, he steps up onto it with his hands on it. Among the takes of a kind, the one nearest his pace and the height
   its man went over, a little of the man's own seed in it so that a section does not go over as one man.

   THE FIT (motion warping: Witkin and Popovic, SIGGRAPH 1995; per contact, as from-life.ts does it per movement). The
   take says when each foot of its man was on the floor, on top and in the air. Each footing is moved to where it must
   be here: a footfall before the obstacle by the same shift as its near face (the take's near face to this one's), a
   footfall after it by its far face's, a foot on top onto this top, as far across it as it was across the take's and
   no nearer its edges than VK.edge. A foot in the air goes from the one footing's shift to the next's as it goes
   along its own path:

        foot(t) = r(t) + (1 - s) d_k + s d_k+1       s: how far along its own path the foot has got, from footing k to k+1

   so a planted foot stays planted, and what differs between the take and this crossing is fed in while the foot is
   moving. His body follows his feet: its shift is the shift of the feet he stands on, carried across a flight from
   the last footing to the next, and spread in time (a Gaussian of VK.hips): a man steps up and his hips rise as his
   weight goes onto the top. Then what must not be hit is not: a foot in the air over the top stays VK.foot over it; a
   flight fitted to a top higher than its man's feet went lifts him that much more at its height; under a window's head
   his hips go down (he crouches on the sill) and his trunk folds forward over them until his head clears it. The body
   is the game's: his trunk, neck, shoulders and hips their own lengths, laid along the recorded man's.

   THE TIME. The battle's time for the crossing is his; the recorded one is the recorded man's (fit, unloaded, often
   running). Played over the battle's time a slower man would be the recorded man in slow motion, air and all. So a
   flight keeps its own time (a jump is as long in the air as gravity makes it), and the time on his feet is
   stretched, the still moments the most: a loaded man goes up at the pace he can push and is longer on the top.

   HIS HANDS. A man who gets over with his hands (a vault, a window) has his weapon on its sling across his back, as
   the hand-made poses had it; his hands are the recorded man's until he goes up, then on the top at its near edge, a
   shoulder's breadth apart, for as long as his arm reaches (EST: none of the takes has a hand on what it crosses, so
   where the hands go is fitted, not recorded). A man who strides, jumps or steps over a low thing keeps his weapon in
   his hands, carried on his trunk as the game carries it (ragdoll.ts).

   WHAT IT IS NOT. A wall over 1.35 of his leg (mantle) and a window too low to go through on his feet (an opening
   under VK.room of his stature) are still the hand-made poses; crawling under and pushing through a hedge are still
   his crawl and his walk. Nothing here is a dice roll: the choice is the crossing's, his and his seed's.

   Pure: no battle, no page (traverse.ts and ragdoll.ts call it; the tests run it headless). The battle keeps only what
   a fit is made from on the crossing (traverse.ts tv.vault, a few numbers) and the battle and the page each make the
   same fit from them (planFor): the battle's men reach the page as a diff of their fields (ghost.ts), and a fit is too
   big a record to send. */
(function(root     ){
'use strict';
const DATA     =root.CinderVaultData||(typeof require==='function'?require('./vault-data.js'):null);
/* the battle's transcendentals (dmath.ts): a fit moves the battle's man, so it is the same to the bit in every engine */
const DM     =root.CinderDMath||(typeof require==='function'?require('./dmath.js'):null);
const NJ=15,N3=45;
const P_=0,C_=1,H_=2,LS=3,LE=4,LH=5,RS=6,RE=7,RH=8,LI=9,LK=10,LF=11,RI=12,RK=13,RF=14;
/* each joint's own on the other side, for a take mirrored */
const SWAP=[0,1,2,6,7,8,3,4,5,12,13,14,9,10,11];
const VK     ={on:true,
 raise:.12,        // m: a leap or a jump is fitted to a top at most this much above what its man's feet went over
 deep:.7,          // m: and to a top at most this deep along his line (deeper is a long jump, EST)
 stride:.3,        // m: a top under this he strides over (a leap) or steps on and off; nothing lower is jumped
 jumpLoad:15,      // kg: a man carrying more does not jump a thing, he steps up onto it (EST)
 sole:.05,         // m: the foot's point over what it stands on (ragdoll.ts standing pose)
 foot:.06,         // m: a foot in the air over the top keeps this much over it
 edge:.1,          // m: a foot put on top is put no nearer its near or far face than this
 band:.12,         // m: the reach of a top beyond its faces that a foot in the air keeps clear of
 hips:.1,          // s: the spread (σ) in time of his body following his feet (THE FIT)
 trunk:.47,neck:.22,shoulder:[.19,.03,.01],hip:[.1,.04],   // m on the standard man: pelvis to chest, chest to head; a
                   // shoulder across, down and back from the chest; a hip across and down from the pelvis (ragdoll.ts)
 room:.62,         // of his stature: the least opening he goes through on his feet (1.08 m on the standard man, EST)
 headroom:.14,     // m: his head's point kept this far under a window's head (its top is 12 cm over it)
 pelvisRoom:.74,   // m on the standard man: his pelvis kept this far under a window's head (folded over his knees)
 crouch:.7,lean:.35,   // m on the standard man, rad: on top of what he vaults, his hips no higher over it than this and his
                   // trunk forward over them by this, low and over his hands (EST: the takes step up onto 0.2-0.33 m
                   // boxes, upright and in stride; a man stood up on a metre of wall is the most exposed man there is)
 fold:1.25,        // rad: the most his trunk folds forward for it
 bow:.8,              // rad: the most he bends forward at his hips to get his hands onto the top (EST)
 stance:.5,stanceFrom:.4,  // his last footing before a top this much further off its face for each m it stands over
                   // stanceFrom of his stature (and his first after it), room for his knee to come up in front of it (EST)
 knee:.05,          // m: a knee kept this far out of what he crosses (its own thickness)
 end:.02,           // m: his hips end this near where the battle ends him, or his last steps are shifted to it
 thigh:.46,shin:.45, // m on the standard man: the drawn leg's bones (ragdoll.ts LEG), for where a knee goes
 plant:{before:.25,reach:.18,after:.1,into:.14,out:.21,z:.03},  // HIS HANDS: s before his foot goes on top that his hands are
                   // on it, s to reach there or let go, s after his other foot is up that they come off; m in from the
                   // near face, out from his middle on the standard man, over the top (EST)
 arm:.64,          // m on the standard man: shoulder to the middle of the hand, all but straight
 keep:.15,         // THE TIME: how much more than the rest a moment on his feet is stretched, at its stillest ...
 flight:0,         // ... and a moment with both feet off the ground (a flight keeps its own time)
 squeeze:.5,       // the most a moment on his feet is shortened for a man faster than the take
 stats:{plans:0,refused:0,byTake:{}       ,byStyle:{}       }
};

/* ---- the takes ------------------------------------------------------------------------------------------------- */
const CLIPS       =[];
function clips(){
 if(CLIPS.length||!DATA)return CLIPS;
 DATA.clips.forEach((d     ,i        )=>{
  const n=Math.floor(d.P.length/N3),R=new Float32Array(n*N3);
  for(let k=0;k<n*N3;k++)R[k]=d.P[k]/1000;
  const runs=d.feet.map((F          )=>{const o=[];for(let k=0;k+2<F.length;k+=3)o.push({s:F[k],a:F[k+1],b:F[k+2]});return o;});
  CLIPS.push({i,d,n,R,runs,fps:DATA.fps});
 });
 return CLIPS;
}
/* a repeatable number in [0, 1) from two integers */
function hash(a        ,b        ){let h=Math.imul((a|0)^0x9e3779b9,0x85ebca6b)^Math.imul((b|0)+0x632be5ab,0xc2b2ae35);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;return(h>>>0)/4294967296;}

/* ---- which way over ----------------------------------------------------------------------------------------------
   q: {kind, H, D, O, an, af, aFrom, aTo, T, h, w, leg, load, still, seed}: the crossing's kind (traverse.ts kindOf),
   its top over his ground, its depth along his line and the opening over it (m; O Infinity where nothing is over it);
   its faces on his line from its middle (an < af, m, where the battle found them; otherwise -D/2 and D/2); where he
   starts and ends along his line from its middle (m, aFrom < 0 < aTo); the battle's time for it (s); his size (stature
   over the standard man's), breadth, leg (hip height, m) and load (kg); whether he starts from a stand (glass to clear,
   or up off the ground); his seed. The take for it, mirrored or not, or null where none is fitted. */
function choose(q     ){
 const kind=q.kind;
 if(kind!=='step'&&kind!=='vault'&&kind!=='window')return null;
 const h=q.h||1,H=q.H,D=q.af>q.an?q.af-q.an:q.D;
 if(kind==='window'&&!(q.O>=VK.room*1.75*h))return null;
 const pace=q.still?.5:Math.max(.3,(q.aTo-q.aFrom)/Math.max(.2,q.T));
 let best=null,bc=Infinity;
 for(const c of clips())for(let m=0;m<2;m++){
  const d=c.d;let cost=Math.abs(DM.ln(Math.max(.2,d.speedIn)/pace));
  if(d.style==='stepup')cost+=2*Math.abs(H-d.top*h)/q.leg+(kind==='step'&&H<VK.stride?.6:0);
  else{
   /* a leap or a jump: only a step, not too deep, and its man's feet went nearly high enough */
   if(kind!=='step'||D>VK.deep||H>d.clear*h-VK.foot+VK.raise)continue;
   if(d.style==='jump'&&(H<VK.stride||(q.load||0)>VK.jumpLoad))continue;
   cost+=2*Math.abs(H+VK.foot-d.clear*h)/q.leg;
  }
  cost+=.25*hash(q.seed|0,c.i*2+m);
  if(cost<bc){bc=cost;best={c,m:!!m};}
 }
 return best;
}

/* ---- the fit ----------------------------------------------------------------------------------------------------- */
const dist3=(R     ,a        ,b        )=>Math.hypot(R[b]-R[a],R[b+1]-R[a+1],R[b+2]-R[a+2]);
/* a run of values, its gaps (where `has` is 0) filled on the straight line between the values either side */
function fill(V              ,has            ){
 const n=V.length;let last=-1;
 for(let k=0;k<n;k++){
  if(!has[k])continue;
  if(last<0)for(let i=0;i<k;i++)V[i]=V[k];
  else for(let i=last+1;i<k;i++)V[i]=V[last]+(V[k]-V[last])*(i-last)/(k-last);
  last=k;
 }
 if(last>=0)for(let i=last+1;i<n;i++)V[i]=V[last];
}
/* spread in time: a Gaussian of s frames (its ends held) */
function gauss(V              ,s        ){
 if(!(s>.3))return;
 const n=V.length,r=Math.ceil(s*2.5),W=[];let sum=0;
 for(let i=-r;i<=r;i++){const w=DM.exp(-i*i/(2*s*s));W.push(w);sum+=w;}
 const O=new Float32Array(n);
 for(let k=0;k<n;k++){let v=0;for(let i=-r;i<=r;i++)v+=V[Math.max(0,Math.min(n-1,k+i))]*W[i+r];O[k]=v/sum;}
 V.set(O);
}
/* a need (how far something must go), kept to its full size where it is needed and eased in and out round it */
function ease(V              ,r        ,s        ){
 const n=V.length,O=new Float32Array(n);
 for(let k=0;k<n;k++){let m=V[k];for(let i=-r;i<=r;i++){const v=V[Math.max(0,Math.min(n-1,k+i))];if(Math.abs(v)>Math.abs(m))m=v;}O[k]=m;}
 gauss(O,s);
 for(let k=0;k<n;k++)V[k]=Math.abs(V[k])>Math.abs(O[k])?V[k]:O[k];
}
/* a knee's bend about its leg: with c null, how far the knee in A stands in front of (n) and out from (m) the line from
   hip to foot, n being forward of that line in the plane of travel (a x up-across, so straight down is forward, out in
   front is up) and m across it; with c, the offset those make about the leg in A. */
const SW=[0,0,0];
/* a knee K (hip P, foot F, thigh a, shin b) out of the crossing's block (from an to af along his line, up to H): where
   it is in it, to the places the thigh reaches that are out of it (off a face, over the top, m clear), and the foot,
   where it is free (in the air), hung the shin from there towards where it was. True where it moved them.
   (Over the top 7.394) Not to the nearest of those places alone: which is nearest changes from the face to the top in
   one frame as his thigh comes over, and the knee leapt 47 cm in a thirtieth of a second (a shin through the sill's
   edge on the way, and a body held to it unable to follow through the wall). It goes to the nearest way off a face and
   the nearest over the top together, each the more the nearer it is (the other's distance over both), laid back on the
   thigh's reach: just in by a face, it is just off that face; just under the top, just over it; between, between, and
   what that leaves in the corner his solid body keeps out (flesh-men.ts crossing). */
function keepKnee(an        ,af        ,H        ,m        ,P          ,K          ,F          ,a        ,b        ,free         ){
 const inside=(x        ,z        )=>x>an-m+1e-3&&x<af+m-1e-3&&z<H+m-1e-3;
 if(!inside(K[0],K[2]))return false;
 const r2=a*a-(K[1]-P[1])*(K[1]-P[1]);if(!(r2>0))return false;
 let fx=0,fz=0,fd=Infinity,tx=0,tz=0,td=Infinity;
 const face=(x        ,z        )=>{if(inside(x,z))return;const dd=Math.hypot(x-K[0],z-K[2]);if(dd<fd){fd=dd;fx=x;fz=z;}};
 const top=(x        ,z        )=>{if(inside(x,z))return;const dd=Math.hypot(x-K[0],z-K[2]);if(dd<td){td=dd;tx=x;tz=z;}};
 for(const x of [an-m,af+m]){const e=r2-(x-P[0])*(x-P[0]);if(e>=0){face(x,P[2]+Math.sqrt(e));face(x,P[2]-Math.sqrt(e));}}
 {const e=r2-(H+m-P[2])*(H+m-P[2]);if(e>=0){top(P[0]+Math.sqrt(e),H+m);top(P[0]-Math.sqrt(e),H+m);}}
 let bx=0,bz=0;
 if(fd<Infinity&&td<Infinity){
  const w=fd/(fd+td);bx=fx+(tx-fx)*w;bz=fz+(tz-fz)*w;
  const dx=bx-P[0],dz=bz-P[2],l=Math.hypot(dx,dz);if(l>1e-6){const k=Math.sqrt(r2)/l;bx=P[0]+dx*k;bz=P[2]+dz*k;}
 }else if(fd<Infinity){bx=fx;bz=fz;}
 else if(td<Infinity){bx=tx;bz=tz;}
 else return false;
 if(free){const vx=F[0]-bx,vy=F[1]-K[1],vz=F[2]-bz,l=Math.hypot(vx,vy,vz)||1;F[0]=bx+vx/l*b;F[1]=K[1]+vy/l*b;F[2]=bz+vz/l*b;}
 K[0]=bx;K[2]=bz;
 return true;
}
/* the same for the drawn leg of a fit (ragdoll.ts vaultPose, between its frames): hip, knee, foot in his crossing's
   frame, the foot free or not */
function kneeOut(pl     ,P          ,K          ,F          ,free         ,a        ,b        ){return keepKnee(pl.an,pl.af,pl.H,VK.knee,P,K,F,a,b,free);}
/* ragdoll.ts solve2 for a knee: hip S, foot F, the way it bends p, the bones a and b; into o */
function knee2(sx        ,sy        ,sz        ,fx        ,fy        ,fz        ,px        ,py        ,pz        ,a        ,b        ,o          ){
 let dx=fx-sx,dy=fy-sy,dz=fz-sz,d=Math.hypot(dx,dy,dz);const most=a+b-.004;
 if(d>most){const k=most/d;dx*=k;dy*=k;dz*=k;d=most;}
 d=Math.max(d,1e-4);
 const ux=dx/d,uy=dy/d,uz=dz/d,x=(a*a-b*b+d*d)/(2*d),hh=Math.sqrt(Math.max(0,a*a-x*x));
 const dot=px*ux+py*uy+pz*uz;px-=ux*dot;py-=uy*dot;pz-=uz*dot;const pl=Math.hypot(px,py,pz)||1;
 o[0]=sx+ux*x+px/pl*hh;o[1]=sy+uy*x+py/pl*hh;o[2]=sz+uz*x+pz/pl*hh;
}
function swivel(A     ,b        ,kn        ,hi        ,fo        ,c     ){
 let ax=A[b+fo*3]-A[b+hi*3],ay=A[b+fo*3+1]-A[b+hi*3+1],az=A[b+fo*3+2]-A[b+hi*3+2];const l=Math.hypot(ax,ay,az)||1;ax/=l;ay/=l;az/=l;
 let nx=-az,nz=ax;const nl=Math.hypot(nx,nz)||1;nx/=nl;nz/=nl;
 const mx=ay*nz,my=az*nx-ax*nz,mz=-ay*nx;
 if(c){SW[0]=c[0]*nx+c[1]*mx;SW[1]=c[1]*my;SW[2]=c[0]*nz+c[1]*mz;
  if(Math.hypot(SW[0],SW[1],SW[2])<.05){SW[0]+=nx*.05;SW[2]+=nz*.05;}
  return SW;}
 const vx=A[b+kn*3]-(A[b+hi*3]+A[b+fo*3])/2,vy=A[b+kn*3+1]-(A[b+hi*3+1]+A[b+fo*3+1])/2,vz=A[b+kn*3+2]-(A[b+hi*3+2]+A[b+fo*3+2])/2;
 return[vx*nx+vz*nz,vx*mx+vy*my+vz*mz];
}
function fit(pick     ,q     ){
 const c=pick.c,mir=pick.m,d=c.d,n=c.n,fps=c.fps,h=q.h||1,w=q.w||1;
 /* its faces on his line (q.an, q.af: traverse.ts faces), or its depth about the middle */
 const H=q.H,mid=q.af>q.an?(q.an+q.af)/2:0,D=Math.max(.12,q.af>q.an?q.af-q.an:q.D),an=mid-D/2,af=mid+D/2,Z=q.O>0&&q.O<9?H+q.O:Infinity;
 /* the recorded man at his size, his sides changed over if the take is mirrored */
 const R=new Float32Array(n*N3);
 for(let k=0;k<n;k++)for(let j=0;j<NJ;j++){const o=k*N3+j*3,i=k*N3+(mir?SWAP[j]:j)*3;R[o]=c.R[i]*h;R[o+1]=(mir?-1:1)*c.R[i+1]*h;R[o+2]=c.R[i+2]*h;}
 /* turned about his hips at the take-off so his hips' way from the start of the take to its end is along his line:
    a take's man came in a little from one side, and the battle has him on the line (a turn: nothing he stands on slides) */
 {
  const e=(n-1)*N3,dx=R[e]-R[0],dy=R[e+1]-R[1],th=-DM.atan2(dy,Math.max(.1,dx)),cs=DM.cos(th),sn=DM.sin(th),ko=Math.max(0,Math.min(n-1,Math.round(d.off*fps)))*N3,ox=R[ko],oy=R[ko+1];
  for(let k=0;k<n;k++)for(let j=0;j<NJ;j++){const o=k*N3+j*3,x=R[o]-ox,y=R[o+1]-oy;R[o]=ox+x*cs-y*sn;R[o+1]=oy+x*sn+y*cs;}
  const y0=R[1];for(let k=0;k<n;k++)for(let j=0;j<NJ;j++)R[k*N3+j*3+1]-=y0;
 }
 const runs=mir?[c.runs[1],c.runs[0]]:c.runs;
 const xn=d.near*h,xf=d.far*h,Hr=d.top*h,off=d.off,land=d.land,flight=d.style!=='stepup';
 /* the shifts: the take's near face to this one's, its far face to this one's; a foot on top, as far across this top */
 const sN=an-xn,sF=af-xf,back=VK.edge+VK.stance*Math.max(0,H-VK.stanceFrom*h);
 const across=(x        )=>{const u=(x-xn)/Math.max(.05,xf-xn),a=an+u*D;return D>2*VK.edge?Math.max(an+VK.edge,Math.min(af-VK.edge,a)):0;};
 /* each foot's shift, frame by frame (dx, dz), and what it stands on (0 the air, 1 the floor, 2 the top) */
 const FX=[new Float32Array(n),new Float32Array(n)],FZ=[new Float32Array(n),new Float32Array(n)],ON=[new Uint8Array(n),new Uint8Array(n)];
 const SX=new Float32Array(n),SZ=new Float32Array(n);
 /* tail: the more each footing after his landing is shifted on, from none at the landing to dl at tb (s) */
 const place=(dl        ,tb        )=>{
 const tail=(t        )=>{if(!dl)return 0;const u=Math.max(0,Math.min(1,(t-land)/Math.max(1e-3,tb-land)));return dl*u*u*(3-2*u);};
 for(let f=0;f<2;f++){
  FX[f].fill(0);FZ[f].fill(0);ON[f].fill(0);
  const j=(f?RF:LF)*3,rs=runs[f],fr=(t        )=>Math.max(0,Math.min(n-1,Math.round(t*fps)));
  const sh=rs.map((r     )=>{
   if(r.s===2)return null;
   const k0=fr(r.a),k1=fr(r.b);let mx=0,mz=0,m=0;
   for(let k=k0;k<=k1;k++){mx+=R[k*N3+j];mz+=R[k*N3+j+2];m++;}
   mx/=m;mz/=m;
   /* on top: each footing onto this top (the take's man did not put each foot at the same height: a heel down off
      an edge, a step onto a higher part) */
   if(r.s===1)return{dx:across(mx)-mx,dz:H+VK.sole-mz};
   /* a footfall on the floor is off the top whatever the take's own faces were (they are where its man's feet were,
      and he came down nearer the far face than his last step on top put it) */
   const mid=(r.a+r.b)/2,before=mid<off+.05||(mid<land-.05&&mx<(xn+xf)/2);
   return{dx:before?Math.min(sN,an-back-mx):Math.max(sF,af+back-mx)+tail(r.a),dz:0};
  });
  let set=new Uint8Array(n);
  for(let r=0;r<rs.length;r++){
   const run=rs[r],k0=fr(run.a),k1=fr(run.b);
   if(run.s!==2){for(let k=k0;k<=k1;k++){FX[f][k]=sh[r].dx;FZ[f][k]=sh[r].dz;ON[f][k]=run.s+1;set[k]=1;}continue;}
   let A=null,B=null;
   for(let i=r-1;i>=0&&!A;i--)A=sh[i];
   for(let i=r+1;i<rs.length&&!B;i++)B=sh[i];
   const after=run.a>=land-.1;
   if(!B)B=after?{dx:sF+tail(run.b),dz:0}:A;
   if(!A)A=B;
   /* along its own path */
   let tot=0;const acc=[0];
   for(let k=k0+1;k<=k1;k++){tot+=dist3(R,(k-1)*N3+j,k*N3+j);acc.push(tot);}
   for(let k=k0;k<=k1;k++){
    if(set[k]&&ON[f][k])continue;
    const s=tot>1e-6?acc[k-k0]/tot:(k-k0)/Math.max(1,k1-k0);
    /* up onto a top higher than the take's, the foot comes up before it comes forward (his knee up in front of the
       face, not into it); down off one, it comes out past the edge before it goes down */
    const up=B.dz>A.dz+.05,down=B.dz<A.dz-.05,sx=up?s*s:down?1-(1-s)*(1-s):s,sz=up?1-(1-s)*(1-s):s;
    FX[f][k]=A.dx+(B.dx-A.dx)*sx;FZ[f][k]=A.dz+(B.dz-A.dz)*sz;set[k]=1;
   }
  }
  fill(FX[f],set);fill(FZ[f],set);
 }
 /* his body: the shift of the feet he stands on, across a flight from the footing before to the one after, spread */
 const has=new Uint8Array(n);SX.fill(0);SZ.fill(0);
 for(let k=0;k<n;k++){let sx=0,sz=0,m=0;for(let f=0;f<2;f++)if(ON[f][k]){sx+=FX[f][k];sz+=FZ[f][k];m++;}if(m){SX[k]=sx/m;SZ[k]=sz/m;has[k]=1;}}
 fill(SX,has);fill(SZ,has);gauss(SX,VK.hips*fps);gauss(SZ,VK.hips*fps);
 };
 place(0,0);
 /* THE END: his hips end where the battle ends him (aTo) with both feet down: his steps after his landing are shifted
    on or back that much, a footing at a time, where the take's would end him short of it or past it */
 {
  const PE=(k        )=>R[k*N3+P_*3]+SX[k],kl=Math.min(n-1,Math.round(land*fps)+3);
  let ke=n-1;for(let k=kl;k<n;k++)if(PE(k)>=q.aTo){ke=k;break;}
  const dl=q.aTo-PE(ke);
  if(Math.abs(dl)>VK.end)place(dl,ke/fps);
 }
 /* a flight fitted to a top higher than its man's feet went: the whole man that much higher at its height */
 const UP=new Float32Array(n);
 if(flight){
  const extra=Math.max(0,H+VK.foot-d.clear*h);
  const k0=Math.round(off*fps),k1=Math.round(land*fps);
  if(extra>0&&k1>k0)for(let k=k0;k<=k1;k++)UP[k]=extra*DM.sin(Math.PI*(k-k0)/(k1-k0));
 }
 /* the pose, joint by joint, the body the game's */
 const POS=new Float32Array(n*N3);
 for(let k=0;k<n;k++){
  const b=k*N3,rp=b+P_*3,o=POS;
  const px=R[rp]+SX[k],py=R[rp+1],pz=R[rp+2]+SZ[k]+UP[k];
  o[rp]=px;o[rp+1]=py;o[rp+2]=pz;
  /* up the trunk, across the shoulders, forward (across x up) */
  let ux=R[b+C_*3]-R[rp],uy=R[b+C_*3+1]-R[rp+1],uz=R[b+C_*3+2]-R[rp+2];let l=Math.hypot(ux,uy,uz)||1;ux/=l;uy/=l;uz/=l;
  let ax=R[b+RS*3]-R[b+LS*3],ay=R[b+RS*3+1]-R[b+LS*3+1],az=R[b+RS*3+2]-R[b+LS*3+2];
  let t=ax*ux+ay*uy+az*uz;ax-=ux*t;ay-=uy*t;az-=uz*t;l=Math.hypot(ax,ay,az)||1;ax/=l;ay/=l;az/=l;
  const fx=ay*uz-az*uy,fy=az*ux-ax*uz,fz=ax*uy-ay*ux;
  const cx=px+ux*VK.trunk*h,cy=py+uy*VK.trunk*h,cz=pz+uz*VK.trunk*h;
  o[b+C_*3]=cx;o[b+C_*3+1]=cy;o[b+C_*3+2]=cz;
  let hx=R[b+H_*3]-R[b+C_*3],hy=R[b+H_*3+1]-R[b+C_*3+1],hz=R[b+H_*3+2]-R[b+C_*3+2];l=Math.hypot(hx,hy,hz)||1;
  o[b+H_*3]=cx+hx/l*VK.neck*h;o[b+H_*3+1]=cy+hy/l*VK.neck*h;o[b+H_*3+2]=cz+hz/l*VK.neck*h;
  const S0=VK.shoulder[0]*w*h,S1=VK.shoulder[1]*h,S2=VK.shoulder[2]*h;
  for(const [j,sg] of [[LS,-1],[RS,1]]){o[b+j*3]=cx+ax*S0*sg-ux*S1-fx*S2;o[b+j*3+1]=cy+ay*S0*sg-uy*S1-fy*S2;o[b+j*3+2]=cz+az*S0*sg-uz*S1-fz*S2;}
  let qx=R[b+RI*3]-R[b+LI*3],qy=R[b+RI*3+1]-R[b+LI*3+1],qz=R[b+RI*3+2]-R[b+LI*3+2];
  t=qx*ux+qy*uy+qz*uz;qx-=ux*t;qy-=uy*t;qz-=uz*t;l=Math.hypot(qx,qy,qz)||1;qx/=l;qy/=l;qz/=l;
  const I0=VK.hip[0]*w*h,I1=VK.hip[1]*h;
  for(const [j,sg] of [[LI,-1],[RI,1]]){o[b+j*3]=px+qx*I0*sg-ux*I1;o[b+j*3+1]=py+qy*I0*sg-uy*I1;o[b+j*3+2]=pz+qz*I0*sg-uz*I1;}
  /* arms carried with the chest; knees with the hips (where they bend to: the knee is solved for his own legs) */
  const dcx=cx-R[b+C_*3],dcy=cy-R[b+C_*3+1],dcz=cz-R[b+C_*3+2];
  for(const j of [LE,LH,RE,RH]){o[b+j*3]=R[b+j*3]+dcx;o[b+j*3+1]=R[b+j*3+1]+dcy;o[b+j*3+2]=R[b+j*3+2]+dcz;}
  for(const [kn,hi] of [[LK,LI],[RK,RI]]){for(let i=0;i<3;i++)o[b+kn*3+i]=R[b+kn*3+i]+(o[b+hi*3+i]-R[b+hi*3+i]);}
  for(const [fo,f] of [[LF,0],[RF,1]]){o[b+fo*3]=R[b+fo*3]+FX[f][k];o[b+fo*3+1]=R[b+fo*3+1];o[b+fo*3+2]=R[b+fo*3+2]+FZ[f][k]+UP[k];}
 }
 /* a foot in the air over the top keeps clear of it */
 for(const [fo,f] of [[LF,0],[RF,1]]){
  const need=new Float32Array(n);
  for(let k=0;k<n;k++){const x=POS[k*N3+fo*3],z=POS[k*N3+fo*3+2];if(!ON[f][k]&&x>an-VK.band&&x<af+VK.band)need[k]=Math.max(0,H+VK.sole+VK.foot-z);}
  ease(need,2,1.5);
  for(let k=0;k<n;k++)if(need[k]>0){POS[k*N3+fo*3+2]+=need[k];POS[k*N3+(fo-1)*3+2]+=need[k]*.6;}
 }
 /* over what he vaults, low on it and forward over his hands; under a window's head, down on the sill and folded
    forward over his hips till his head clears it */
 const FOLD=new Float32Array(n),vaults=q.kind==='vault';
 if(Z<Infinity||vaults){
  const low=new Float32Array(n);
  for(let k=0;k<n;k++){const x=POS[k*N3],z=POS[k*N3+2];if(x>an-.25&&x<af+.25)low[k]=Math.min(0,Math.min(Z-VK.pelvisRoom*h,vaults?H+VK.crouch*h:Infinity)-z);}
  ease(low,3,2);
  for(let k=0;k<n;k++)if(low[k]<0)for(const j of [P_,C_,H_,LS,LE,LH,RS,RE,RH,LI,RI,LK,RK])POS[k*N3+j*3+2]+=low[k];
  for(let k=0;k<n;k++){
   const b=k*N3,hx=POS[b+H_*3],vx=hx-POS[b],vz=POS[b+H_*3+2]-POS[b+2],px=POS[b];
   if(vaults&&px>an-.15&&px<af+.15)FOLD[k]=VK.lean;
   if(!(Z<Infinity&&hx>an-.15&&hx<af+.15))continue;
   const lim=Z-VK.headroom-POS[b+2],r=Math.hypot(vx,vz);
   if(vz<=lim||r<1e-6)continue;
   FOLD[k]=Math.max(FOLD[k],Math.min(VK.fold,Math.max(0,DM.acos(Math.max(-1,Math.min(1,lim/r)))-DM.atan2(vx,vz))));
  }
  ease(FOLD,3,2);
  for(let k=0;k<n;k++){
   const th=FOLD[k];if(!(th>1e-4))continue;
   const b=k*N3,ox=POS[b],oz=POS[b+2],cs=DM.cos(th),sn=DM.sin(th);
   for(const j of [C_,H_,LS,LE,LH,RS,RE,RH]){const vx=POS[b+j*3]-ox,vz=POS[b+j*3+2]-oz;POS[b+j*3]=ox+vx*cs+vz*sn;POS[b+j*3+2]=oz-vx*sn+vz*cs;}
  }
 }
 /* which way each knee bends: the recorded knee's bend about its own leg (how far in front of the line from hip to
    foot, how far out), laid about the leg as it now is. Carried with the hips alone, a knee ends behind the leg once
    the foot is raised onto a top higher than the take's; the knee itself is solved for his own legs where he is drawn. */
 for(let k=0;k<n;k++){
  const b=k*N3;
  for(const [kn,hi,fo] of [[LK,LI,LF],[RK,RI,RF]]){
   const cn=swivel(R,b,kn,hi,fo,null),out=swivel(POS,b,kn,hi,fo,cn);
   for(let i=0;i<3;i++)POS[b+kn*3+i]=(POS[b+hi*3+i]+POS[b+fo*3+i])/2+out[i];
  }
 }
 /* and no knee in what he crosses: one the bend puts in it goes to the nearest place its thigh reaches that is out of
    it (over the top, off a face), the foot, where it is in the air, hung from there */
 {
  const lk=q.lk||1,TH=VK.thigh*h*lk,SK=VK.shin*h*lk,mg=VK.knee,K=[0,0,0];
  const HP=[0,0,0],FP=[0,0,0];
  for(let k=0;k<n;k++)for(const [kn,hi,fo,f] of [[LK,LI,LF,0],[RK,RI,RF,1]]){
   const b=k*N3;
   for(let i=0;i<3;i++){HP[i]=POS[b+hi*3+i];FP[i]=POS[b+fo*3+i];}
   knee2(HP[0],HP[1],HP[2],FP[0],FP[1],FP[2],POS[b+kn*3]-(HP[0]+FP[0])/2,POS[b+kn*3+1]-(HP[1]+FP[1])/2,POS[b+kn*3+2]-(HP[2]+FP[2])/2,TH,SK,K);
   if(!keepKnee(an,af,H,mg,HP,K,FP,TH,SK,!ON[f][k]))continue;
   for(let i=0;i<3;i++){POS[b+kn*3+i]=K[i];POS[b+fo*3+i]=FP[i];}
  }
 }
 /* the window of the take he is on: from where his hips pass his start to where they pass his end, not cut before
    his feet are both down */
 let k0=0,k1=n-1;
 const PX=(k        )=>POS[k*N3];
 for(let k=0;k<n-1;k++){if(PX(k+1)>=q.aFrom){k0=PX(k+1)>PX(k)?Math.max(0,k+Math.max(0,Math.min(1,(q.aFrom-PX(k))/(PX(k+1)-PX(k))))):k;break;}}
 const kl=Math.min(n-1,Math.round(land*fps)+3);
 for(let k=Math.max(Math.ceil(k0),1);k<n;k++){if(PX(k)>=q.aTo){k1=PX(k)>PX(k-1)?k-1+Math.max(0,Math.min(1,(q.aTo-PX(k-1))/(PX(k)-PX(k-1)))):k;break;}}
 k1=Math.max(k1,kl);
 if(!(k1-k0>=3))return null;
 /* THE TIME: each frame's share of the battle's time */
 const lo=Math.floor(k0),hi=Math.ceil(k1),m=hi-lo;
 const sp=new Float32Array(m+1);let top=1e-6;
 for(let k=lo;k<=hi;k++){const a=Math.max(0,k-1),b2=Math.min(n-1,k+1);sp[k-lo]=dist3(POS,a*N3,b2*N3)*fps/Math.max(1,b2-a);if(sp[k-lo]>top)top=sp[k-lo];}
 const air=(k        )=>!ON[0][k]&&!ON[1][k];
 const g=new Float32Array(m+1);
 for(let k=lo;k<=hi;k++){const st=1-sp[k-lo]/top;g[k-lo]=air(k)?VK.flight:VK.keep+st*st;}
 const part=(k        )=>Math.max(0,Math.min(k+1,k1)-Math.max(k,k0));   // the share of the step from frame k to k+1 in the window
 let Tw=0,Gs=0;
 for(let k=lo;k<hi;k++){const p=part(k)/fps;Tw+=p;Gs+=p*(g[k-lo]+g[k-lo+1])/2;}
 const T=Math.max(.2,q.T);
 let lam=0,uni=1;
 if(T>=Tw)lam=Gs>1e-6?(T-Tw)/Gs:0;
 else{
  let Gq=0;for(let k=lo;k<hi;k++)Gq+=part(k)/fps*((air(k)?0:1)+(air(k+1)?0:1))/2;
  lam=-Math.min(VK.squeeze,Gq>1e-6?(Tw-T)/Gq:0);
  let Tn=0;for(let k=lo;k<hi;k++){const ga=(air(k)?0:1)+(air(k+1)?0:1);Tn+=part(k)/fps*(1+lam*ga/2);}
  uni=T/Math.max(1e-6,Tn);
 }
 const TB=new Float32Array(m+1);
 for(let k=lo;k<hi;k++){
  const p=part(k)/fps,r=lam>=0?1+lam*(g[k-lo]+g[k-lo+1])/2:(1+lam*((air(k)?0:1)+(air(k+1)?0:1))/2)*uni;
  TB[k-lo+1]=TB[k-lo]+p*r;
 }
 const sc=T/Math.max(1e-6,TB[m]);for(let i=0;i<=m;i++)TB[i]*=sc;
 /* HIS HANDS: on the top from just before his foot goes on it till his other foot is up, while his arms reach */
 const WL=new Float32Array(n),WR=new Float32Array(n);
 const hands=q.kind==='vault'||q.kind==='window';
 let plant     =null;
 if(hands){
  let A=Infinity,B2=-Infinity;const tops       =[];
  for(let f=0;f<2;f++)for(const r of runs[f])if(r.s===1)tops.push({f,a:r.a,b:r.b});
  tops.sort((p     ,q2     )=>p.a-q2.a);
  if(tops.length){
   A=tops[0].a-VK.plant.before;
   const other=tops.find((t2     )=>t2.f!==tops[0].f);
   B2=other?other.a+VK.plant.after:tops[0].b-.1;
   plant={a:an+Math.min(VK.plant.into,D/2),y:VK.plant.out*h*w,z:H+VK.plant.z};
   /* bent forward at his hips as far as his hands need to reach it: a man puts his hands on a sill or a wall top
      leaning over them (the takes' men stepped onto tops a third the height, hands free) */
   {
    const reach=VK.arm*h*.95,ka=Math.max(0,Math.round(A*fps)),kb=Math.min(n-1,Math.round(B2*fps)),PHI=new Float32Array(n);
    for(let k=ka;k<=kb;k++){
     const b=k*N3,ox=POS[b],oz=POS[b+2];let best=0,bx=Infinity;
     for(let ph=0;ph<=VK.bow+1e-6;ph+=.05){
      const cs=DM.cos(ph),sn=DM.sin(ph);let ex=0;
      for(const [sh,sg] of [[LS,-1],[RS,1]]){const vx=POS[b+sh*3]-ox,vz=POS[b+sh*3+2]-oz;
       ex=Math.max(ex,Math.hypot(ox+vx*cs+vz*sn-plant.a,POS[b+sh*3+1]-sg*plant.y,oz-vx*sn+vz*cs-plant.z)-reach);}
      if(ex<bx-.01){bx=ex;best=ph;}
      if(ex<=0)break;
     }
     PHI[k]=best;
    }
    ease(PHI,3,2);
    for(let k=0;k<n;k++){
     const th=PHI[k];if(!(th>1e-4))continue;
     FOLD[k]+=th;
     const b=k*N3,ox=POS[b],oz=POS[b+2],cs=DM.cos(th),sn=DM.sin(th);
     for(const j of [C_,H_,LS,LE,LH,RS,RE,RH]){const vx=POS[b+j*3]-ox,vz=POS[b+j*3+2]-oz;POS[b+j*3]=ox+vx*cs+vz*sn;POS[b+j*3+2]=oz-vx*sn+vz*cs;}
    }
   }
   for(const [WS,sh,sg] of [[WL,LS,-1],[WR,RS,1]]       ){
    /* the time his shoulder is within an arm's reach of where his hand goes, round the middle of it */
    const reach=VK.arm*h,ka=Math.max(0,Math.round(A*fps)),kb=Math.min(n-1,Math.round(B2*fps));
    const ok=(k        )=>Math.hypot(POS[k*N3+sh*3]-plant.a,POS[k*N3+sh*3+1]-sg*plant.y,POS[k*N3+sh*3+2]-plant.z)<=reach;
    let a2=-1,b3=-1;
    for(let k=ka;k<=kb;k++){if(ok(k)){if(a2<0)a2=k;b3=k;}else if(a2>=0)break;}
    if(a2<0)continue;
    const rk=VK.plant.reach*fps;
    for(let k=0;k<n;k++){let v=0;if(k>=a2&&k<=b3)v=1;else if(k<a2&&k>a2-rk)v=1-(a2-k)/rk;else if(k>b3&&k<b3+rk)v=1-(k-b3)/rk;WS[k]=v*v*(3-2*v);}
   }
  }
 }
 /* how much his hips go up over his ground at their highest, for the work of it (traverse.ts) */
 let rise=0;const stand=POS[2];
 for(let k=lo;k<=hi;k++)rise=Math.max(rise,POS[k*N3+2]-stand);
 VK.stats.plans++;VK.stats.byTake[d.take]=(VK.stats.byTake[d.take]||0)+1;VK.stats.byStyle[d.style]=(VK.stats.byStyle[d.style]||0)+1;
 return{take:d.take,style:d.style,mirrored:mir,carry:!hands,n,fps,POS,k0,k1,lo,TB,T,aFrom:q.aFrom,aTo:q.aTo,stand:.95*h,rise,WL,WR,plant,
  H,D,an,af,Z,FOLD,UP,ON,kind:q.kind,h};
}

/* ---- reading a fit ------------------------------------------------------------------------------------------------ */
/* the moment of the take at t seconds into the battle's crossing (a fractional frame) */
function frameAt(pl     ,t        ){
 const TB=pl.TB,m=TB.length-1;
 if(!(t>0))return pl.k0;
 if(t>=TB[m])return pl.k1;
 let a=0,b=m;while(b-a>1){const c=(a+b)>>1;if(TB[c]<=t)a=c;else b=c;}
 /* the step from frame lo+a to lo+a+1, as much of it as is in the window */
 const fs=Math.max(pl.lo+a,pl.k0),fe=Math.min(pl.lo+b,pl.k1);
 return Math.max(pl.k0,Math.min(pl.k1,fs+(TB[b]>TB[a]?(t-TB[a])/(TB[b]-TB[a]):0)*(fe-fs)));
}
/* The fitted pose t seconds into the crossing (into out: fifteen joints, x along his line from the obstacle's middle, y
   to his right, z over his ground), the curve through the take's frames (Catmull-Rom); and how far each hand is on
   the top (aux.wl, aux.wr: 0 to 1) and where (aux.plant). */
function sample(pl     ,t        ,out     ,aux      ){
 const f=frameAt(pl,t),n=pl.n,i1=Math.min(n-2,Math.max(0,Math.floor(f))),u=Math.max(0,Math.min(1,f-i1)),u2=u*u,u3=u2*u;
 const i0=Math.max(0,i1-1),i2=i1+1,i3=Math.min(n-1,i1+2),R=pl.POS;
 const w0=(-u+2*u2-u3)*.5,w1=(2-5*u2+3*u3)*.5,w2=(u+4*u2-3*u3)*.5,w3=(-u2+u3)*.5;
 for(let i=0;i<N3;i++)out[i]=R[i0*N3+i]*w0+R[i1*N3+i]*w1+R[i2*N3+i]*w2+R[i3*N3+i]*w3;
 if(aux){aux.wl=pl.WL[i1]+(pl.WL[i2]-pl.WL[i1])*u;aux.wr=pl.WR[i1]+(pl.WR[i2]-pl.WR[i1])*u;aux.plant=pl.plant;aux.f=f;
  const k=u<.5?i1:i2;aux.onL=pl.ON[0][k]>0;aux.onR=pl.ON[1][k]>0;}
 return out;
}
/* Where the battle has him t seconds into the crossing: the share of the way from his start to his end (a, 0 to 1),
   and how far his hips are over their standing height (lift, m, never below it). */
const PATH={a:0,lift:0,z:0},PONE=new Float32Array(N3);
function path(pl     ,t        ){
 sample(pl,t,PONE);
 PATH.a=Math.max(0,Math.min(1,(PONE[0]-pl.aFrom)/Math.max(1e-3,pl.aTo-pl.aFrom)));
 PATH.z=PONE[2];PATH.lift=Math.max(0,PONE[2]-pl.stand);
 return PATH;
}
/* The fit for a crossing, made once on each side from what the battle keeps of it (q), kept while the crossing is the
   same one (its start and his seed). The page's copy of q is a new one each time the ghost sends his crossing (ghost.ts
   GH.slow _tv), so the fit is kept by what q says (BY: the last few) as well as by q itself. */
const MADE=new WeakMap(),BY=new Map();
const keyOf=(q     )=>q.seed+'|'+q.t0+'|'+q.T+'|'+q.kind+'|'+q.H+'|'+q.aFrom+'|'+q.aTo;
function planFor(q     ){
 if(!q||!VK.on||!DATA)return null;
 const m=MADE.get(q);
 if(m&&m.t0===q.t0&&m.seed===q.seed&&m.T===q.T)return m.plan;
 const key=keyOf(q);
 let plan;
 if(BY.has(key))plan=BY.get(key);
 else{
  const pick=choose(q);plan=pick?fit(pick,q):null;
  if(!plan)VK.stats.refused++;
  BY.set(key,plan);if(BY.size>64)BY.delete(BY.keys().next().value);
 }
 MADE.set(q,{t0:q.t0,seed:q.seed,T:q.T,plan});
 return plan;
}
const API     ={VK,clips,choose,fit,sample,path,frameAt,planFor,hash,kneeOut};
root.CinderVault=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
