/* The figure the game drew before the skin (The rig 7.349), as the solid its segments and boxes made: three columns
   for a man's trunk, a bar across his shoulders and one across his hips, a tapered round limb for every bone, a round
   fist, boxes and a shaft for each boot (gl-world.ts trunk3, drawSkeletonIn, foreHand, shinJ, drawKit).

   It is what everything else about a man is fitted to: his carrier and its pouches, his pack, the rifle the pose keeps
   clear of his chest, the seat under him. So the skin is cut to lie inside it (scripts/make-body.cjs hands it to
   Blender, which prints how far the skin leaves it and where), and tests/test-rig-*.cjs measures that it does.

     figure({rj, J, limbs, trunk})   the pieces, in the frame of the joints handed in (rig.ts restPose for the skin's):
                                     {part, kind:'capsule', a, b, ra, rb} or {part, kind:'box', lo, hi}
     outside(pieces, x, y, z)        how far the point is outside all of them (m; nought or less inside any one) */
'use strict';
const SHOULDER_W=.15,SHIN_SPLIT=.78,WRIST_BACK=.07,HAND_W=.086,BOOT_W=.11;
function figure(o){
 const rj=o.rj,J=o.J,L=o.limbs,T=o.trunk,P=[];
 const at=(k)=>[rj[k*3],rj[k*3+1],rj[k*3+2]];
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
 const cap=(part,a,b,wa,wb)=>P.push({part,kind:'capsule',a,b,ra:wa/2,rb:wb/2});
 const box=(part,c,l,w,h)=>P.push({part,kind:'box',lo:[c[0]-l/2,c[1]-w/2,c[2]],hi:[c[0]+l/2,c[1]+w/2,c[2]+h]});
 const pel=at(J.pelvis),che=at(J.chest);
 cap('trunk',pel,che,T.mid[0],T.mid[1]);
 /* his side columns, either side along his shoulders' line (the rest pose's is square to his trunk already) */
 for(const sg of [-1,1])cap('trunk',[pel[0],pel[1]+sg*T.spread,pel[2]],[che[0],che[1]+sg*T.spread,che[2]],T.side[0],T.side[1]);
 cap('seat',at(J.lHi),at(J.rHi),L.hips,L.hips);
 cap('neck',che,at(J.head),L.neck,L.neck);
 for(const s of ['l','r']){
  const sh=at(J[s+'Sh']),el=at(J[s+'El']),ha=at(J[s+'Ha']),hi=at(J[s+'Hi']),kn=at(J[s+'Kn']),fo=at(J[s+'Fo']);
  cap('shoulder',che,sh,SHOULDER_W,SHOULDER_W);
  cap('arm',sh,el,L.upper[0],L.upper[1]);
  const fl=Math.hypot(ha[0]-el[0],ha[1]-el[1],ha[2]-el[2])||1,wrist=mix(el,ha,Math.max(.55,Math.min(.85,1-WRIST_BACK/fl)));
  cap('arm',el,wrist,L.fore[0],L.fore[1]);
  cap('hand',wrist,ha,HAND_W,HAND_W);
  cap('leg',hi,kn,L.thigh[0],L.thigh[1]);
  const split=mix(kn,fo,SHIN_SPLIT);
  cap('leg',kn,split,L.shin[0],L.shin[1]);
  cap('boot',split,fo,BOOT_W,BOOT_W);
  /* the near boot (drawKit), flat and pointing the way he faces: its sole's bottom 3 cm under his foot's point */
  const zb=fo[2]-.03,x=fo[0],y=fo[1];
  box('boot',[x+.065,y,zb],.28,.108,.032);
  box('boot',[x-.035,y,zb+.03],.11,.096,.085);
  box('boot',[x+.075,y,zb+.03],.13,.092,.07);
  cap('boot',[x+.115,y,zb+.064],[x+.185,y,zb+.06],.08,.08);
  const sl=Math.hypot(kn[0]-x,kn[1]-y,kn[2]-fo[2])||1,d=[(kn[0]-x)/sl,(kn[1]-y)/sl,(kn[2]-fo[2])/sl],b0=[x-.02,y,zb+.05];
  cap('boot',b0,[b0[0]+d[0]*.17,b0[1]+d[1]*.17,b0[2]+d[2]*.17],.122,.122);
  cap('boot',[b0[0]+d[0]*.155,b0[1]+d[1]*.155,b0[2]+d[2]*.155],[b0[0]+d[0]*.18,b0[1]+d[1]*.18,b0[2]+d[2]*.18],.13,.13);
 }
 return P;
}
function outside(P,x,y,z){
 let best=Infinity,who=null;
 for(const e of P){
  let d;
  if(e.kind==='capsule'){
   const a=e.a,b=e.b,ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],l2=ux*ux+uy*uy+uz*uz||1;
   const t=Math.max(0,Math.min(1,((x-a[0])*ux+(y-a[1])*uy+(z-a[2])*uz)/l2));
   d=Math.hypot(x-a[0]-ux*t,y-a[1]-uy*t,z-a[2]-uz*t)-(e.ra+(e.rb-e.ra)*t);
  }else{
   const qx=Math.abs(x-(e.lo[0]+e.hi[0])/2)-(e.hi[0]-e.lo[0])/2,qy=Math.abs(y-(e.lo[1]+e.hi[1])/2)-(e.hi[1]-e.lo[1])/2,qz=Math.abs(z-(e.lo[2]+e.hi[2])/2)-(e.hi[2]-e.lo[2])/2;
   d=Math.hypot(Math.max(qx,0),Math.max(qy,0),Math.max(qz,0))+Math.min(Math.max(qx,qy,qz),0);
  }
  if(d<best){best=d;who=e;}
 }
 return{d:best,piece:who};
}
module.exports={figure,outside,HAND_W,BOOT_W};
