/* GENERATED from src/rig.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The rig 7.349 — the men's skeleton, as the page and the tests use it: the host of the rig core (rust/rig; its twin
   rig-core.js; the layout rig-schema.js). No drawing here (gl-rig.js draws); this file loads without a canvas.

   ONE WORLD. The man is the battle's man: his pose is the 17 joints ragdoll.ts makes (livingPose, and the same 17
   from a fall), his widths are the ones kit.ts gives his limbs and trunk from his body and his clothes (limbsOf,
   trunkOf), his boots lie as gl-world.ts lays them. The rig adds the one thing a skin needs that those do not say:
   which way each bone faces. It keeps no man of its own: a frame's rows are written from the men drawn that frame and
   forgotten with it.

   A FRAME
     CinderRig.begin(ox, oy, oz)      the origin the matrices are made about (the camera's ground point)
     k = CinderRig.add(pose)          a man's 17 joints (51 numbers, world metres): his row; his boots east and
                                      level, his widths the skin's, until said otherwise:
     CinderRig.boot(k, side, fx, fy, fz, lift[, ux, uy, uz])   side 0 his left, 1 his right: the way it points, how
                                      far the ground lifts it, and the way its top faces (the world's up if not said)
     CinderRig.width(k, bone, sx, sy)            ratios of his width to the skin's, across a bone
     v = CinderRig.run()              every row's 19 matrices: v.pal, 228 numbers a man (rig-schema.js `pal`)
   CinderRig.rest(rj, rf)             the rest pose of the skin in use (restPose() until a skin brings its own)
   CinderRig.restPose()               the standard man in the pose his skin is modelled in

   THE REST POSE is a man standing with his arms out and down (38 degrees from his sides, an "A"), feet a little apart,
   elbows and knees half bent (REST_POSE below): every joint near the middle of what it does in a battle, so no part of
   the skin is carried far from where it was modelled. Its trunk is the standing figure's (ragdoll.ts livingPoseTrunk: chest 0.47
   over the pelvis, head 0.22 over that, shoulders 0.19 out, hips 0.10 out) and its limbs the pose's own bones
   (RD.ARM, RD.LEG), so a standard man standing is the skin at very nearly its modelled size. */
(function(root){
'use strict';
const Z     =root.CinderRigSchema,ci=Z.ci,NB=Z.NB;
const J={pelvis:0,chest:1,head:2,lSh:3,lEl:4,lHa:5,rSh:6,rEl:7,rHa:8,lHi:9,lKn:10,lFo:11,rHi:12,rKn:13,rFo:14,butt:15,muzzle:16};
/* Where each bone is hinged and what it hangs from, in the order of rig-schema.js BONES: the joint (of the pose's 17) at
   its origin, and its parent bone (-1: the root). A skin's file carries its bones so, by name (rig-skin.js reads one,
   scripts/make-body.cjs writes one). */
const ORIGIN=[J.pelvis,J.chest,J.chest,J.lSh,J.lSh,J.lEl,J.lHa,J.rSh,J.rSh,J.rEl,J.rHa,J.lHi,J.lHi,J.lKn,J.lFo,J.rHi,J.rHi,J.rKn,J.rFo];
const PARENT=[-1,0,1,1,3,4,5,1,7,8,9,0,11,12,13,0,15,16,17];
/* The pose the skin is modelled in, which every bone's matrix is measured from. Not a man at attention: his arms out
   from his sides (so a sleeve is clear of his jacket), and his elbows, hips and knees HALF BENT (60, 25 and 50 degrees:
   `knee` is the tangent of his thigh's lean forward and his shin's back). A joint modelled half bent has the round of it
   as real surface, the point of an elbow or a kneecap, where a straight limb is a plain tube with nothing to show when
   it bends; and the battle's poses then turn a joint 80 degrees or so from the skin's own at most, not 140, so the
   cloth between two bones is drawn out about half as far. */
const REST_POSE={arm:38*Math.PI/180,elbow:60*Math.PI/180,knee:.466,splay:.033,foot:.05};
/* His boots as the skin is modelled (rig-schema.js `ft`, left then right): pointing forward, not lifted, their tops up. */
const REST_FEET=[1,0,0,0,0,0,1, 1,0,0,0,0,0,1];
function restPose(){
 const RDm     =root.CinderRagdoll,LEG=RDm&&RDm.LEG||{thigh:.46,shin:.45},ARM=RDm&&RDm.ARM||{upper:.3255,fore:.3311};
 const rj=new Float64Array(51),rf=new Float64Array(REST_FEET);
 const set=(k     ,x     ,y     ,z     )=>{rj[k*3]=x;rj[k*3+1]=y;rj[k*3+2]=z;};
 const along=(x     ,y     ,z     ,l     )=>{const d=Math.hypot(x,y,z);return[x/d*l,y/d*l,z/d*l];};
 const P=REST_POSE;
 /* up from his feet's points: the thigh a little forward, the shin a little back (the knee half bent), both a little out */
 const th=along(P.knee,P.splay,-1,LEG.thigh),sh=along(-P.knee,P.splay,-1,LEG.shin);
 const zh=P.foot-th[2]-sh[2],pz=zh+.04,cz=pz+.47;
 set(J.pelvis,0,0,pz);set(J.chest,0,0,cz);set(J.head,.02,0,cz+.22);
 const up=along(0,Math.sin(P.arm),-Math.cos(P.arm),ARM.upper);
 const fo=along(Math.tan(P.elbow),Math.sin(P.arm),-Math.cos(P.arm),ARM.fore);
 /* his right is +y (the world's hand: front x, right y, up z) */
 for(const side of [-1,1]){
  const l=side<0;
  const hip=[0,side*.1,zh],kn=[hip[0]+th[0],hip[1]+side*th[1],hip[2]+th[2]];
  set(l?J.lHi:J.rHi,hip[0],hip[1],hip[2]);set(l?J.lKn:J.rKn,kn[0],kn[1],kn[2]);
  set(l?J.lFo:J.rFo,kn[0]+sh[0],kn[1]+side*sh[1],kn[2]+sh[2]);
  const s=[-.01,side*.19,cz-.03],el=[s[0]+up[0],s[1]+side*up[1],s[2]+up[2]];
  set(l?J.lSh:J.rSh,s[0],s[1],s[2]);set(l?J.lEl:J.rEl,el[0],el[1],el[2]);
  set(l?J.lHa:J.rHa,el[0]+fo[0],el[1]+side*fo[1],el[2]+fo[2]);
 }
 set(J.butt,0,0,cz);set(J.muzzle,0,0,cz);
 return{rj,rf};
}

let E     =null,V     =null,n=0,REST     =null;
/* The engine (S.cores): the core once it has loaded and passed the kernel fuzz in this browser, else the twin; the
   two make the same frame. No copy is kept before the phase (writeSetCopy): it writes nothing a man was given, so a
   core that traps is simply made again by the twin. */
function engine(){
 if(E)return E;
 const S     =root.CinderSim&&root.CinderSim.Simulation;
 if(!S||!S.cores)return null;
 E=S.cores.get('rig',{caps:{rows:64},writeSetCopy:false});
 putRest(E.views());
 return E;
}
function putRest(v     ){
 const r=REST||(REST=restPose());
 v.rj.set(r.rj);v.rf.set(r.rf);v.ctrl[ci.rest]=1;
}
function rest(rj     ,rf     ){
 REST={rj:Float64Array.from(rj),rf:Float64Array.from(rf||REST_FEET)};
 if(E)putRest(E.views());
}
function begin(ox     ,oy     ,oz     ){
 const e=engine();if(!e)return false;
 e.barrier();
 V=e.views();n=0;
 V.ctrl[ci.ox]=ox||0;V.ctrl[ci.oy]=oy||0;V.ctrl[ci.oz]=oz||0;V.ctrl[ci.n]=0;
 return true;
}
function add(p     ){
 if(n>=E.caps.rows){E.ensure({rows:n+1});V=E.views();}
 const k=n++,o=k*51,g=k*14,s=k*NB*2,jt=V.jt,ft=V.ft,sz=V.sz;
 for(let i=0;i<51;i++)jt[o+i]=p[i];
 for(let i=0;i<14;i++)ft[g+i]=REST_FEET[i];
 for(let i=0;i<NB*2;i++)sz[s+i]=1;
 V.ctrl[ci.n]=n;
 return k;
}
function boot(k     ,side     ,fx     ,fy     ,fz     ,lift     ,ux      ,uy      ,uz      ){
 const g=k*14+side*7,ft=V.ft;ft[g]=fx;ft[g+1]=fy;ft[g+2]=fz;ft[g+3]=lift||0;
 if(ux==null){ft[g+4]=0;ft[g+5]=0;ft[g+6]=1;}else{ft[g+4]=ux;ft[g+5]=uy;ft[g+6]=uz;}
}
function width(k     ,bone     ,sx     ,sy     ){const s=k*NB*2+bone*2;V.sz[s]=sx;V.sz[s+1]=sy==null?sx:sy;}
function run(){E.pose();V=E.views();return V;}

/* HOW HIS BOOT LIES, ON HIS SHIN AND ON THE GROUND (the law of the ankle). The round-segment man's boot was laid flat
   on the ground under his foot's point, toes the way his legs face, whatever his shin did: under a kneeling man's rear
   shin and a prone man's it lay forward inside the shin. A skin's boot is on his leg, and an ankle is a hinge across
   the shin:

       a  up his shin (his foot's point to his knee);  x  the way his knee faces, square to a
       a boot turned phi about the hinge points   f = x cos(phi) - a sin(phi),   its top   u = a cos(phi) + x sin(phi)

   phi nought is a foot square to the shin; under nought his toes are drawn up toward his shin (a man stood over his
   planted foot), over it they are pointed away. So:
   - FLAT, as it always lay (on the ground under heel and toe, lifted by it, toe down with his heel up), wherever an
     ankle can do it: the flat lie's own phi between ANKLE.up and ANKLE.down and its top within ANKLE.roll of the
     hinge's own. Its share fades over ANKLE.soft past either, and as his foot leaves the ground (a ski's binding and a
     vehicle's floor hold it flat whatever his height over the ground).
   - otherwise ON THE HINGE, hanging slack at ANKLE.hang; where that would put the boot into the floor under it, turned
     the least that clears it, as far as ANKLE.lain (a boot lying on its instep behind a kneeling or a prone man, its
     sole up); where no turn an ankle has clears it, turned to where it is least in, and lifted by what is left.
   EST: an ankle under his weight lets the shin 40 degrees over the foot (the weight-bearing lunge) and points 50; it
   hangs slack some 12 degrees pointed; it rolls 25 either way; a boot pressed flat on its instep, 80.

   THE LEAST TURN, WORKED AND NOT SEARCHED. A point of the boot d ahead of his foot's point, h above it and w out to
   its side goes round a circle as the ankle turns, and the floor under it is a plane (g0 at his foot's point, rising
   gs a metre the way his toes are laid). Its depth in the floor comes out as

       E + m (d cos(psi) + h sin(psi)) + k w,     psi = phi + gamma

   E the floor's height over his foot's point; m and gamma from how the hinge's plane stands to the floor, and k from
   how the hinge itself does (for a shin in the upright plane his toes point along m is 1 and k nought: the boot's
   breadth lies level and counts for nothing; for a man on his side m is nought and k 1: his ankle turns his boot
   along the floor and not into it, and it is the boot's side that is down). The boot is as broad one side as the
   other, so a point W broad is in by E + m r cos(psi - its bearing) + k W, and the whole boot by the largest of those:
   a few sines, each raised by its point's breadth. A point is clear where its cosine is at most
   (clear - E - k W) / (m r): it bars an arc of psi, and the least turn is from slack to the nearer end of the barred
   arcs about it. Where nothing clears it, leastIn. (It was stepped three degrees at a time and halved: some thirteen
   outlines a boot, a millisecond a frame for 240 kneeling men. And it was first worked in the boot's profile alone,
   m and no k: a prone man's boots, which lie toes out on their sides, went 3 cm into the ground by their breadth.) */
/* how far under his foot's point his sole is: the body's own (ragdoll.ts FEET: the lever from his ankle to the ball of
   his foot), which the skin's boot is made to (scripts/make-body.cjs) */
const SOLE=(root.CinderRagdoll&&root.CinderRagdoll.FEET&&root.CinderRagdoll.FEET.sole)||.046;
const ANKLE={up:.70,down:.87,soft:.21,hang:.21,lain:1.40,roll:.44,
 clear:.004,          /* in the floor by no more than this, m, is clear of it */
 lift:.06,            /* the most the floor lifts a boot no turn clears, m */
 across:[.1,.3]};     /* m under which the hinge no longer turns the boot out of the floor: slack there, the turn's whole from the second on */
/* the boot about his foot's point: (ahead, above, half its breadth there) in metres. Eighteen points of the skin's own
   boot below his ankle (scripts/body-mesh.py: the part his foot's bone carries; the shaft above is his shin's): round
   its profile, and its sides where it is broadest (the ball of the sole, the heel, the ankle). The boot's reach any
   way in space these keep to within some 3 mm (test-rig-7349.cjs). His foot's point is inside it, the sole SOLE under
   it. */
const BOOT_PTS=[-.078,-.025,.01, -.062,-.038,.038, -.071,-.046,.022, .15,-.046,.045, .154,-.034,.053, .187,-.039,.044,
 .202,-.037,.027, .207,-.036,.01, .204,-.012,.01, .181,-.006,.039, .198,-.005,.022, .149,.005,.043, .183,.007,.027,
 .078,.042,.02, .001,.038,.047, -.05,.05,.022, -.066,.04,.013, -.069,.019,.027];
const NP=BOOT_PTS.length/3,TAU=Math.PI*2;
/* each point's distance from his foot's point in the boot's profile, its bearing there (nought ahead, a quarter turn
   above), and half its breadth */
const PR=new Float64Array(NP),PB=new Float64Array(NP),PW=new Float64Array(NP);
for(let i=0;i<NP;i++){PR[i]=Math.hypot(BOOT_PTS[i*3],BOOT_PTS[i*3+1]);PB[i]=Math.atan2(BOOT_PTS[i*3+1],BOOT_PTS[i*3]);PW[i]=BOOT_PTS[i*3+2];}
/* how far the boot is in the floor, turned to psi (E, m, k as above) */
function sinkAt(E        ,m        ,k        ,psi        ){
 const c=Math.cos(psi)*m,s=Math.sin(psi)*m;let w=-9;
 for(let i=0;i<BOOT_PTS.length;i+=3){const v=BOOT_PTS[i]*c+BOOT_PTS[i+1]*s+BOOT_PTS[i+2]*k;if(v>w)w=v;}
 return E+w;
}
/* its profile's reach alone, the way psi */
function reach(psi        ){return sinkAt(0,1,0,psi);}
/* which point is deepest at psi */
function deepest(m        ,k        ,psi        ){
 const c=Math.cos(psi)*m,s=Math.sin(psi)*m;let w=-9,at=0;
 for(let i=0;i<NP;i++){const v=BOOT_PTS[i*3]*c+BOOT_PTS[i*3+1]*s+PW[i]*k;if(v>w){w=v;at=i;}}
 return at;
}
/* the turn between lo and hi at which points i and j are in alike (NaN: none): (di - dj) cos + (hi - hj) sin, one
   sine, equal to what their breadths differ by */
function alike(i        ,j        ,m        ,k        ,lo        ,hi        ){
 const dx=BOOT_PTS[i*3]-BOOT_PTS[j*3],dy=BOOT_PTS[i*3+1]-BOOT_PTS[j*3+1],A=Math.sqrt(dx*dx+dy*dy)*m;
 if(A<1e-12)return NaN;
 const q=k*(PW[j]-PW[i])/A;if(q<-1||q>1)return NaN;
 const de=Math.atan2(dy,dx),al=Math.acos(q);
 for(let c=-TAU;c<=TAU;c+=TAU){let f=de+al+c;if(f>=lo&&f<=hi)return f;f=de-al+c;if(f>=lo&&f<=hi)return f;}
 return NaN;
}
/* nothing an ankle has clears it: the turn, between w0 and w1, at which it is least in. Round the hinge the boot's
   depth is the largest of a few sines, each raised by its own point's breadth: least at an end of what the ankle has,
   or where two points are in alike (the boot lying on a face of itself), or at the foot of one point's own sine.
   Stepped across what the ankle has, then worked: the meeting of the points that are deepest either side of the best
   step, and where a third is deeper there, its meetings with each. */
const LEAST_STEPS=24;
function leastIn(E        ,m        ,k        ,w0        ,w1        ){
 const dw=(w1-w0)/LEAST_STEPS;let best=w0,bv=1e9;
 for(let i=0;i<=LEAST_STEPS;i++){const f=w0+i*dw,v=sinkAt(E,m,k,f);if(v<bv){bv=v;best=f;}}
 const lo=Math.max(w0,best-dw),hi=Math.min(w1,best+dw),a=deepest(m,k,lo),b=deepest(m,k,hi);
 let f=NaN;
 if(a===b){f=PB[a]+Math.PI;while(f>hi)f-=TAU;while(f<lo)f+=TAU;if(f>hi)f=NaN;}
 else f=alike(a,b,m,k,lo,hi);
 if(f===f){
  const c=deepest(m,k,f);
  if(c!==a&&c!==b){
   const f1=alike(a,c,m,k,lo,f),f2=alike(c,b,m,k,f,hi);
   if(f1===f1){const v=sinkAt(E,m,k,f1);if(v<bv){bv=v;best=f1;}}
   if(f2===f2){const v=sinkAt(E,m,k,f2);if(v<bv){bv=v;best=f2;}}
  }
  const v=sinkAt(E,m,k,f);if(v<bv){bv=v;best=f;}
 }
 return best;
}
const ARC=new Float64Array(NP);
const TURN={phi:0,up:0};
/* the boot on its hinge over a floor (E, m, gamma, k as above): TURN.phi, and TURN.up, how far the floor lifts it */
function hingeTurn(E        ,m        ,gam        ,k        ){
 const tol=ANKLE.clear,p0=ANKLE.hang+gam;
 TURN.phi=ANKLE.hang;TURN.up=0;
 const s0=sinkAt(E,m,k,p0);
 if(s0<=tol)return;
 let psi=p0;
 /* a hinge lying along the floor turns him out of nothing: slack, and into its turn as it stands up out of it */
 const t=Math.max(0,Math.min(1,(m-ANKLE.across[0])/(ANKLE.across[1]-ANKLE.across[0]))),w=t*t*(3-2*t);
 if(w>0){
  const w0=gam-ANKLE.up,w1=gam+ANKLE.lain;
  /* each point's barred arc: it is in by more than `clear` where m r cos(psi - its bearing) + k W is over clear - E */
  let found=false,all=false;
  for(let i=0;i<NP;i++){const q=(tol-E-k*PW[i])/(m*PR[i]);if(q>=1)ARC[i]=-1;else if(q<=-1){all=true;break;}else ARC[i]=Math.acos(q);}
  if(!all){
   /* out of them all, up and down from slack: the nearer way an ankle has */
   let pu=p0,pd=p0;
   for(let pass=0;pass<=NP;pass++){
    let moved=false;
    for(let i=0;i<NP;i++){
     const al=ARC[i];if(al<0)continue;
     for(let c=-TAU;c<=TAU;c+=TAU){
      const ce=PB[i]+c;
      if(pu>ce-al&&pu<ce+al){pu=ce+al;moved=true;}
      if(pd>ce-al&&pd<ce+al){pd=ce-al;moved=true;}
     }
    }
    if(!moved)break;
   }
   const okU=pu<=w1+1e-9,okD=pd>=w0-1e-9;
   if(okU&&(!okD||pu-p0<=p0-pd)){psi=pu;found=true;}else if(okD){psi=pd;found=true;}
  }
  if(!found)psi=leastIn(E,m,k,w0,w1);
 }
 const phi=ANKLE.hang+(psi-gam-ANKLE.hang)*w;
 TURN.phi=phi;
 TURN.up=Math.max(0,Math.min(ANKLE.lift,sinkAt(E,m,k,phi+gam)-tol));
}
/* A boot's lie (BL: the way it points, the way its top faces, its lift; rig-schema.js `ft`) from his pose p (51
   numbers) and its leg's joints (hip, knee, foot); (tx, ty, tz) the way his legs face; (ux, uy) the way his toes are
   laid, level; the flat lie as the ground gives it (zb the sole's height, sl its rise a metre, th his heel's angle
   up); bear, how far his foot is down on the ground (1 on a floor); held, a binding holds it flat; the floor under it
   (g0 at his foot's point, NaN none; gs its rise a metre along (ux, uy)). */
const BL={fx:1,fy:0,fz:0,ux:0,uy:0,uz:1,lift:0};
function bootLie(p     ,hi        ,kn        ,fo        ,tx        ,ty        ,tz        ,ux        ,uy        ,zb        ,sl        ,th        ,bear        ,held         ,g0        ,gs        ){
 const i=fo*3,k=kn*3,h=hi*3,zj=p[i+2];
 /* the flat lie */
 let gx,gy,gz,nx,ny,nz,lift=0;
 if(th){const c=Math.cos(th),s=Math.sin(th);gx=ux*c;gy=uy*c;gz=-s;nx=ux*s;ny=uy*s;nz=c;}
 else{const c=1/Math.sqrt(1+sl*sl),s=sl*c;gx=ux*c;gy=uy*c;gz=s;nx=-ux*s;ny=-uy*s;nz=c;
  /* its sole is SOLE under his foot's point, square to the boot; the round-segment boot's was 3 cm under it, and zb
     is where that one's sole was put. Held on a ski, its sole on the ski. Else lifted by what stands nearer under
     his foot's point than its own sole does: what the flat lie stood the old boot on (zb, when that is not just 3 cm
     under his foot's point), and the floor */
  const drop=SOLE/c;
  if(held)lift=zb-zj+drop;
  else{let on=Math.abs(zb-zj+.03)>1e-6?zb:-1e9;if(g0===g0&&g0>on)on=g0;lift=Math.max(0,on-zj+drop);}}
 BL.fx=gx;BL.fy=gy;BL.fz=gz;BL.ux=nx;BL.uy=ny;BL.uz=nz;BL.lift=lift;
 if(held)return BL;
 let ax=p[k]-p[i],ay=p[k+1]-p[i+1],az=p[k+2]-zj;const al=Math.sqrt(ax*ax+ay*ay+az*az);
 if(al<1e-4)return BL;
 ax/=al;ay/=al;az/=al;
 /* the way his knee faces: out of its bend; a straight leg bends no way, and faces the way his legs do, square to his
    shin (as his knee pad sits) */
 const hx=p[h]-p[k],hy=p[h+1]-p[k+1],hz=p[h+2]-p[k+2],hl=Math.sqrt(hx*hx+hy*hy+hz*hz)||1;
 let ox=ax-hx/hl,oy=ay-hy/hl,oz=az-hz/hl;const ol=Math.sqrt(ox*ox+oy*oy+oz*oz),bw=Math.max(0,Math.min(1,(ol-.1)/.3));
 let qx=tx,qy=ty,qz=tz;const qd=qx*ax+qy*ay+qz*az;qx-=ax*qd;qy-=ay*qd;qz-=az*qd;let ql=Math.sqrt(qx*qx+qy*qy+qz*qz);
 if(ql<.05){qx=-ax*az;qy=-ay*az;qz=1-az*az;ql=Math.sqrt(qx*qx+qy*qy+qz*qz)||1;}
 qx/=ql;qy/=ql;qz/=ql;
 if(ol>1e-6){ox/=ol;oy/=ol;oz/=ol;}
 let xx=ox*bw+qx*(1-bw),xy=oy*bw+qy*(1-bw),xz=oz*bw+qz*(1-bw);
 const xd=xx*ax+xy*ay+xz*az;xx-=ax*xd;xy-=ay*xd;xz-=az*xd;
 const xl=Math.sqrt(xx*xx+xy*xy+xz*xz);
 if(xl<1e-4){xx=qx;xy=qy;xz=qz;}else{xx/=xl;xy/=xl;xz/=xl;}
 /* how much of the flat lie an ankle can do */
 const ag=ax*gx+ay*gy+az*gz,xg=xx*gx+xy*gy+xz*gz,pg=Math.atan2(-ag,xg),cg=Math.cos(pg),sg=Math.sin(pg);
 const e=Math.max(0,-ANKLE.up-pg,pg-ANKLE.down),et=Math.min(1,e/ANKLE.soft);
 /* its top against the hinge's own top at that phi */
 const roll=Math.acos(Math.max(-1,Math.min(1,nx*(ax*cg+xx*sg)+ny*(ay*cg+xy*sg)+nz*(az*cg+xz*sg)))),rt=Math.max(0,Math.min(1,(roll-ANKLE.roll)/ANKLE.soft));
 /* and its toes against the knee's own way (a foot turns with its knee) */
 const out=Math.sqrt(ag*ag+xg*xg),ot=Math.max(0,Math.min(1,(.9-out)/.25));
 const wF=bear*(1-et*et*(3-2*et))*(1-rt*rt*(3-2*rt))*(1-ot*ot*(3-2*ot));
 if(wF>.999)return BL;
 /* on the hinge */
 TURN.phi=ANKLE.hang;TURN.up=0;
 if(g0===g0){
  const pp=gs*(xx*ux+xy*uy)-xz,qq=gs*(ax*ux+ay*uy)-az;
  /* and across the boot, along the hinge itself (his shin crossed with the way his knee faces) */
  const rx=ay*xz-az*xy,ry=az*xx-ax*xz,rz=ax*xy-ay*xx;
  hingeTurn(g0-zj,Math.sqrt(pp*pp+qq*qq),Math.atan2(qq,pp),Math.abs(gs*(rx*ux+ry*uy)-rz));
 }
 const c=Math.cos(TURN.phi),s=Math.sin(TURN.phi),v=1-wF;
 BL.fx=gx*wF+(xx*c-ax*s)*v;BL.fy=gy*wF+(xy*c-ay*s)*v;BL.fz=gz*wF+(xz*c-az*s)*v;
 BL.ux=nx*wF+(ax*c+xx*s)*v;BL.uy=ny*wF+(ay*c+xy*s)*v;BL.uz=nz*wF+(az*c+xz*s)*v;
 BL.lift=lift*wF+TURN.up*v;
 return BL;
}
const api={J,ORIGIN,PARENT,REST_POSE,REST_FEET,restPose,rest,engine,begin,add,boot,width,run,
 ANKLE,SOLE,BOOT_PTS,bootLie,hingeTurn,bootReach:reach,bootSink:sinkAt,TURN,
 get count(){return n;},get views(){return V;},get kind(){return E?E.kind:null;}};
root.CinderRig=api;
if(typeof module==='object'&&module&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
