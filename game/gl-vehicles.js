/* GENERATED from src/gl-vehicles.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The vehicles' looks (Their fire): each fighting vehicle built of plates as the Basilisk is (gl-world.js glMBTHull),
   inside the battle's own boxes for it, on its own running gear, with its gun where the battle keeps it.

   Drawing only. Each look is registered on gl-world.js's VLOOK (GL.vehicleLooks) and drawn from glTankParts when the
   vehicle is near enough to be seen (three pixels a metre and more; the boxes below that), in its level frame, carried
   through its body's attitude like every other part. The kit (GL.vk) is gl-world.js's own drawing: P (a point of the
   vehicle in the world), loft (a solid through rings of points), box, seg, glow. A look keeps to what the battle has:
     THE HULL      over the running gear the battle has for the class (chassis.ts runOf: the tracks' middle and width, the
                   sprocket and idler, the axles and wheels), its roof at the class's height less half a metre where the
                   hatches are (the boarding model's hatch for the driver, at 0.36 of the length forward), its marks on
                   the face of its sides.
     THE TURRET    on the ring's middle, about the box the battle has for it (turretW, turretD, turretH at turretZ); its
                   hatches where the boarding model has them; its gun on the trunnion at 0.35 of the turret's length
                   ahead of the ring and 0.45 of its height up (gunlay.ts), raised by the gun's elevation (t.gunEl), the
                   recoiling parts back by the battle's stroke (gunlay.ts GL.stroke, rec).
   Each gun is drawn as what it echoes, so its recoil can be seen against what does not recoil: the 30 mm chain gun's
   thin barrel with its brake, the 75 mm's sleeve and counterweight, the howitzer's short barrel over its recuperator, the
   ring mounts' .50 and 40 mm grenade launcher with their receivers. EST throughout: these are not any real vehicle, only
   built to the proportions of the kinds they belong to (vehicles.js, amphibians.js). */
(function(){
'use strict';
const GL=window.CinderGL;
if(!GL||!GL.vk||!GL.vehicleLooks)return;
const K=GL.vk,LOOK=GL.vehicleLooks,C=K.C,col=K.col;

/* ---- the kit ------------------------------------------------------------------------------------------------------ */

/* a symmetric section at x: `half` is the right side's points from the bottom up, mirrored down the left */
function sym(x     ,half     ){const r=half.map(([y,z]     )=>[x,y,z]);for(let i=half.length-1;i>=0;i--)r.push([x,-half[i][0],half[i][1]]);return r;}
/* a solid lofted along the vehicle (or the turret, a = its bearing) through symmetric sections [x, half] */
function solid(T     ,a     ,g     ,stations     ,c     ){K.loft(T,a,g,stations.map(([x,h]     )=>sym(x,h)),c);}
/* the tub between the tracks: half-width W, its top `top`, its bottom by [x, zlo] */
function tub(T     ,a     ,g     ,W     ,top     ,pts     ,c     ){K.loft(T,a,g,pts.map(([x,z]     )=>[[x,-W,z],[x,W,z],[x,W,top],[x,-W,top]]),c);}
/* a plate, square on the frame (a is the frame's bearing) */
function box(T     ,a     ,g     ,lx     ,ly     ,z0     ,w     ,d     ,h     ,c     ){const [x,y]=K.toWorld(T,lx,ly,a);K.box(x,y,g+z0,w,d,h,K.quatYaw(a),c);}
/* a plate pitched about the frame's across axis (nose up by p) */
function boxP(T     ,a     ,g     ,lx     ,ly     ,z0     ,w     ,d     ,h     ,p     ,c     ){const [x,y]=K.toWorld(T,lx,ly,a);K.box(x,y,g+z0,w,d,h,K.wheelQ(a,-p),c);}
/* (Aboard 7.37.16) a pane of glass, square on the frame or pitched: drawn after the men behind it (gl-world.js B.glass) */
function pane(T     ,a     ,g     ,lx     ,ly     ,z0     ,w     ,d     ,h     ,c     ,p      ){const [x,y]=K.toWorld(T,lx,ly,a),q=p?K.wheelQ(a,-p):K.quatYaw(a);(K.glass||K.box)(x,y,g+z0,w,d,h,q,c);}
/* (Room aboard) a plate rolled about the frame's long axis by r (a chamfer, a V-hull's side), its middle at (lx, ly, zc) */
function boxR(T     ,a     ,g     ,lx     ,ly     ,zc     ,w     ,d     ,h     ,r     ,c     ){
 const [x,y]=K.toWorld(T,lx,ly,a),ca=Math.cos(a/2),sa=Math.sin(a/2),cr=Math.cos(r/2),sr=Math.sin(r/2);
 K.box(x,y,g+zc-h/2,w,d,h,[ca*sr,sa*sr,sa*cr,ca*cr],c);
}
/* (Room aboard) A CARRIER'S TROOP BAY AS WALLS round its men (its class's cab and bay: amphibians.ts), behind the bulkhead at
   bay.x[1] to the ramp at bay.x[0]: the floor its men's feet are on, its side walls to `wall` (their outer faces where the
   hull's were), a pad on each above its bench, the bench's cushion at `bench` on legs with room under it for the packs, the
   bulkhead, and the rear plate round the ramp's opening (the ramp's width and its top, doors.ts). What is above the walls
   (the roof, a chamfer) and outside them is the look's own. Its men are drawn on their benches (gl-world.ts glAboard: the
   look's seeIn), seen down the ramp. The bay had been inside the hull's solid, a dark card standing in its opening. */
function bayWalls(cls     ,T     ,a     ,g     ,hc     ,live     ,o     ){
 const C=cls.cab,BY=C.bay,fl=C.floor,wi=BY.wall,x0=BY.x[0],x1=BY.x[1],L=x1-x0,xm=(x0+x1)/2;
 const inside=col(live?'#4b4f47':'#2f322e'),floorC=col(live?'#3d403a':'#2a2c29'),seatC=col(live?'#33372f':'#24261f'),pad=col(live?'#565b4c':'#343730');
 box(T,a,g,xm,0,fl-.05,L,wi*2,.05,floorC);
 for(const s of [-1,1]){
  if(o.walls)box(T,a,g,xm,s*(wi+o.walls[1]/2),o.walls[0],L,o.walls[1],o.walls[2]-o.walls[0],hc);
  box(T,a,g,xm,s*(wi-BY.depth/2-.015),BY.bench-.05,L-.3,BY.depth,.05,seatC);
  for(const lx of [x0+.25,x1-.25,xm])box(T,a,g,lx,s*(wi-BY.depth+.03),fl,.05,.05,BY.bench-.05-fl,shade(hc,.5));
  box(T,a,g,xm,s*(wi-.015),BY.bench+.08,L-.3,.03,.62,pad);
 }
 box(T,a,g,x1+.02,0,fl,.04,wi*2,(C.roof!=null?C.roof:o.top)-fl,inside);
 /* the rear plate round the ramp's opening */
 const W=o.rampW/2,ot=o.outer;
 for(const s of [-1,1])box(T,a,g,x0-.03,s*(W+(ot-W)/2),fl-.05,.04,ot-W,o.top-fl+.05,hc);
 if(o.rampTop<o.top)box(T,a,g,x0-.03,0,o.rampTop,.04,W*2,o.top-o.rampTop,hc);
}
/* a rod between two points of the frame */
/* ---- (Mount up 7.150) A DOOR WHERE THE BATTLE HAS IT ----------------------------------------------------------------
   Each leaf of a vehicle (doors.ts: v.doors, the battle's angle tweened between its steps, so a door swings smoothly at
   any frame rate) drawn from its own parts in its own frame: u along it from its hinge, v up it from its foot (a ramp's or
   a tailgate's across it from its left end), n off its outer face (outward +). A part is a box centred where its middle
   is carried by the leaf's turn (doors.ts leafAt, the battle's own rule), turned with the leaf: about the upright for a
   door on its hinges or along its track, about the hull's crosswise axis for a leaf hinged along its foot. The hull's
   attitude carries it after (TILT), as every part of the hull. */
const LP=[0,0,0],LQ=[0,0,0];
function leafTh(d     ){const TW=(window       ).CinderTween,al=TW&&TW.valid?TW.alpha:1;return d.th0+(d.th-d.th0)*al;}
function leafPart(T     ,a     ,g     ,d     ,th     ,u0     ,u1     ,v0     ,v1     ,n0     ,n1     ,c     ,glass      ){
 const VD=(window       ).CinderSim.Simulation.vehicleDoorModel,s=d.s;if(!VD)return;
 LQ[0]=(u0+u1)/2;LQ[1]=(v0+v1)/2;LQ[2]=(n0+n1)/2;VD.leafAt(d,LQ,th,LP);
 const [x,y]=K.toWorld(T,LP[0],LP[1],a),put=glass&&K.glass?K.glass:K.box;
 /* (Room aboard: not kept among the hull's parts for the way's solvers, which have the leaf from the battle, gl-world.ts
    wayBoxes) */
 if(K.capSkip)K.capSkip(true);
 try{
 if(s.kind==='drop'){put(x,y,g+LP[2]-(u1-u0)/2,n1-n0,v1-v0,u1-u0,K.wheelQ(a,-th),c);return;}
 const c0=s.kind==='slide'?1:Math.cos(th),s0=s.kind==='slide'?0:Math.sin(th);
 const ex=s.e0[0]*c0+s.n0[0]*s0,ey=s.e0[1]*c0+s.n0[1]*s0;
 put(x,y,g+LP[2]-(v1-v0)/2,u1-u0,n1-n0,v1-v0,K.quatYaw(a+Math.atan2(ey,ex)),c);
 }finally{if(K.capSkip)K.capSkip(false);}
}
/* every leaf of t through fn(d, th); null if it has none (or doors are off) */
function eachLeaf(t     ,fn     ){const S_=K.sim(),VD=(window       ).CinderSim.Simulation.vehicleDoorModel,L=S_&&VD&&VD.view?VD.view(S_,t):null;if(!L)return null;for(const d of L)fn(d,leafTh(d));return L;}
GL.leafPart=leafPart;GL.eachLeaf=eachLeaf;GL.leafTh=leafTh;
/* A carrier's ramp where the battle has it: the armoured plate on its hinge along its foot, the treads across its inside
   face, and while it stands open the compartment behind it dark through the opening (the hull is drawn whole: what shows of
   its inside is the dark). True if it drew one. */
function rampOf(t     ,T     ,a     ,g     ,hc     ,dark     ){
 return !!eachLeaf(t,(d     ,th     )=>{
  if(d.s.kind!=='drop')return;
  const L=d.s.w,W=d.s.h,P=(u0     ,u1     ,v0     ,v1     ,n0     ,n1     ,c     )=>leafPart(T,a,g,d,th,u0,u1,v0,v1,n0,n1,c);
  P(0,L,0,W,-.07,0,hc);
  /* (Room aboard: its treads a centimetre proud of its face, a man's boots on them; at 3 they stood through his soles) */
  for(let k=0;k<6;k++){const u=L*(k+.5)/6;P(u-.025,u+.025,.12,W-.12,-.08,-.07,dark);}
  P(0,L,0,.05,-.12,0,shade(hc,.8));P(0,L,W-.05,W,-.12,0,shade(hc,.8));
  /* (Room aboard: the dark card that stood in the open ramp for the inside is gone; the bay is drawn, bayWalls) */
  if(th>.04&&!(K.sim()&&(K.sim().vehicleClass(t)||{}).cab&&(K.sim().vehicleClass(t)||{}).cab.bay))box(T,a,g,d.s.p[0]-.015,d.s.p[1],d.s.p[2],.02,W-.04,Math.min(L,d.s.way.top-d.s.p[2]),col('#0a0b0a'));
 });
}
function rod(T     ,a     ,g     ,A     ,B     ,w     ,c     ,f      ){const [ax,ay]=K.toWorld(T,A[0],A[1],a),[bx,by]=K.toWorld(T,B[0],B[1],a);K.seg(ax,ay,g+A[2],bx,by,g+B[2],w,1,c,f==null?K.SEG_SHADED:f);}
/* lamps either side of the nose: a housing and its lens */
function lamps(T     ,a     ,g     ,x     ,y     ,z     ,live     ){if(GL.headGlass)GL.headGlass(T,a,g,x+.075,y,z+.06);for(const s of [-1,1]){box(T,a,g,x,s*y,z,.12,.2,.12,col(live?'#2c302d':'#2f3331'));const [lx,ly]=K.toWorld(T,x+.065,s*y,a);K.glow(lx,ly,g+z+.06,.045,col(live?'#d9dcc8':'#3a3f3a'),1);}}
/* smoke dischargers on a turret's cheek: n tubes a side, out and up */
function dischargers(T     ,a     ,g     ,x     ,y     ,z     ,n     ,c     ){for(const s of [-1,1])for(let k=0;k<n;k++){const lx=x-(k%2)*.11,lz=z+Math.floor(k/2)*.1;rod(T,a,g,[lx,s*y,lz],[lx+.1,s*(y+.24),lz+.08],.075,c);}}
/* a whip aerial on its base */
function aerial(T     ,a     ,g     ,x     ,y     ,z     ,len     ){box(T,a,g,x,y,z,.1,.1,.08,col('#262a27'));rod(T,a,g,[x,y,z+.08],[x,y,z+len],.012,col('#1d2021'),0);}
/* a sight's housing with its window to the front, turned to `look` (the frame's bearing when not given) */
function sight(T     ,a     ,g     ,x     ,y     ,z     ,w     ,d     ,h     ,c     ,look      ){
 const [px,py]=K.toWorld(T,x,y,a),b=look==null?a:look;K.box(px,py,g+z,w,d,h,K.quatYaw(b),c);
 const cb=Math.cos(b),sb=Math.sin(b);K.box(px+cb*(w/2+.005),py+sb*(w/2+.005),g+z+h*.3,.02,d*.75,h*.45,K.quatYaw(b),col('#15191a'));
}
/* (Head out 7.277) a turret's sights where the battle has them (hull-plan.ts S.turretSights: the gunner's, the
   commander's), each on its post, the one that turns turned to its man's watch */
function sights(t     ,cls     ,T     ,aim     ,g     ,zr     ,c     ){
 const S=CinderSim.Simulation,SG=S.turretSights&&S.turretSights(cls);if(!SG)return;
 for(const [x,y,zb,w,d,h,post,turns] of SG){
  if(post>0){const [px,py]=K.toWorld(T,x,y,aim);K.seg(px,py,g+zr+zb,px,py,g+zr+zb+post,.12,1,c,K.SEG_SHADED);}
  sight(T,aim,g,x,y,zr+zb+post,w,d,h,c,turns?K.watch(t):undefined);
 }
}
/* THE GUN: its parts along the bore from the trunnion (s, m), each [s0, s1, width, colour, recoils]; a mantlet [s, length,
   width, height, colour] on the cradle, raised with the gun but not recoiling. Returns the barrel's ends for the muzzle. */
function gun(t     ,cls     ,T     ,aim     ,g     ,tz     ,tw     ,th     ,rec     ,parts     ,mantlet      ){
 const el=t.gunEl||0,ce=Math.cos(el),se=Math.sin(el),L=cls.barrel??2.3,tx=tw*.35,gz=g+tz+th*.45;
 const at=(s     )=>{const [x,y]=K.toWorld(T,tx+s*ce,0,aim);return[x,y,gz+s*se];};
 const qe=K.wheelQ(aim,-el);
 if(mantlet)for(const [s,len,wd,ht,c] of mantlet){const p=at(s);K.box(p[0],p[1],p[2]-ht/2,len,wd,ht,qe,c);}
 for(const [s0,s1,wd,c,r] of parts){const A=at(s0-(r?rec:0)),B=at(s1-(r?rec:0));K.seg(A[0],A[1],A[2],B[0],B[1],B[2],wd,Math.max(1.5,wd*12),c,K.SEG_SHADED);}
 const r0=at(-tw*.15-rec),r1=at(L-rec);
 return{x0:r0[0],y0:r0[1],z0:r0[2],x1:r1[0],y1:r1[1],z1:r1[2],L,at,qe};
}
const shade=(c     ,k     )=>C.shadePacked(c,k);
const STEEL=(live     )=>col(live?'#2c302d':'#2f3331'),DARK=col('#15191a');

/* ---- THE MACHINE GUNS ON MOUNTS (Aboard 7.37.13) ---------------------------------------------------------------------
   A ring's, a roof's or a post's gun, built as the gun it is on the battle's own geometry for it (gunlay.ts mountGrips:
   its pivot on its cradle, its bore, its right and up, the gun's own lengths, the kick that has it back on its cradle),
   in the hull's level frame (the caller has the hull's attitude on: TILT), so the man whose hands the battle puts on its
   grips holds these grips. Everything but the cradle and its post moves back with the kick. Along the bore from the pivot
   (s, + forward), across it (r, + right) and up from it (u), in metres (EST, to the proportions of the guns they echo):
     M2HB   the long receiver with its feed cover and rear sight leaf, the back plate and its two spade grips and the
            butterfly trigger between, the retracting slide lever on the right, the barrel support's perforated jacket,
            the heavy barrel with its carrying handle and front sight, the flash hider; the can on the left and its belt
            up into the feed tray.
     M240   the slimmer receiver and feed cover, spade grips, the gas cylinder under the barrel, the slotted flash
            suppressor, the carrying handle, the cocking handle; a 100-round can and belt.
     Mk 19  the big square receiver, its feed cover and leaf sight, the two charging handles out to the sides, the short
            barrel in its finned cooling rings; the 48-round can and its belt of 40 mm grenades.
   Under 6 pixels a metre the receiver, barrel and can; under 2.5 the receiver and barrel only. Returns the barrel's ends
   in the level frame (x0, y0, z0 its root, x1, y1, z1 its muzzle) and the bore's direction (dx, dy, dz). */
const MGC={steel:col('#2b2f2c'),dark:col('#191c1b'),worn:col('#3d423e'),can:col('#4c5541'),brass:col('#b08a3c'),grip:col('#232625'),
 dead:col('#2f3331'),ball:col('#a5673f'),tracer:col('#d2622a'),link:col('#24282a'),shell:col('#5d6650'),ogive:col('#c2a24a')};
/* (One gun 7.375) A mounted gun's belt as its rounds: each round's length, its case's width, the belt's pitch (m), how much
   of its length is the bullet, and how long the gun takes to draw one round across (s; about half its cycle). */
const MG_BELT     ={m2hb:{len:.138,d:.02,pitch:.03,tip:.045,feed:.06},m240b:{len:.071,d:.012,pitch:.018,tip:.024,feed:.045},mk19:{len:.112,d:.04,pitch:.058,tip:.04,feed:.08}};
function drawMG(t     ,m     ,T     ,yaw     ,g     ,live     ,o     ,px     ){
 const kind=m.mountGun,k=o.k||0,ST=live?MGC.steel:MGC.dead,DK=live?MGC.dark:MGC.dead,WN=live?MGC.worn:MGC.dead;
 const yw=yaw+(o.rb||0),q=K.wheelQ(yw,-(o.el||0));
 /* a point of the gun (s along the bore from the pivot, r right, u up), kicked back or not, into the level frame */
 const at=(s     ,r     ,u     ,fixed      )=>{const ss=fixed?s:s-k,bx=o.px+ss*o.ax+r*o.rx+u*o.ux,by=o.py+ss*o.ay+r*o.ry+u*o.uy,bz=o.pz+ss*o.az+u*o.uz;
  const [x,y]=K.toWorld(T,bx,by,yaw);return[x,y,g+bz];};
 const box=(s     ,r     ,u     ,L     ,W     ,H     ,c     ,fixed      )=>{const p=at(s,r,u,fixed);K.box(p[0],p[1],p[2]-H/2,L,W,H,q,c);};
 const rod=(s0     ,s1     ,r     ,u     ,w     ,c     ,u1      ,r1      ,fixed      )=>{const a=at(s0,r,u,fixed),b=at(s1,r1??r,u1??u,fixed);K.seg(a[0],a[1],a[2],b[0],b[1],b[2],w,1,c,K.SEG_SHADED);};
 const G=o.G||{reach:.65,back:.42,drop:.07,half:.06},R=G.reach,B=G.back,near=px>=6,fine=px>=16;
 /* the cradle and its post, which do not recoil: the yoke under the receiver's front and the post down to what holds it */
 const post=o.post!=null?o.post:m.post!=null?m.post:m.kind==='pintle'?.32:0;
 if(px>=2.5){
  box(.02,0,-.11,.16,.11,.05,DK,true);
  if(near)for(const sd of [-1,1])box(.02,sd*.065,-.07,.12,.015,.08,DK,true);
  if(post>0){const a=at(.02,0,-.13,true);K.seg(a[0],a[1],a[2],a[0],a[1],a[2]-post,.05,1,DK,K.SEG_SHADED);
   if(near)K.box(a[0],a[1],a[2]-post-.03,.14,.14,.05,K.quatYaw(yw),DK);}
 }
 const hw=kind==='mk19'?.19:kind==='m2hb'?.12:.075,hh=kind==='mk19'?.2:kind==='m2hb'?.17:.1;
 /* the receiver (its back plate at -B + 0.02, its front at the trunnion block) */
 const r0=-B+.02,r1=kind==='m240b'?.05:.08;
 box((r0+r1)/2,0,-.02,r1-r0,hw,hh,ST);
 /* the barrel and its muzzle */
 const bw=kind==='m2hb'?.048:kind==='mk19'?.06:.032;
 rod(r1,R,0,0,bw,DK);
 const out     ={dx:o.ax,dy:o.ay,dz:o.az};
 {const a=at(r1,0,0),b=at(R,0,0);out.x0=a[0];out.y0=a[1];out.z0=a[2];out.x1=b[0];out.y1=b[1];out.z1=b[2];}
 if(px<2.5)return out;
 /* the can on its left and the belt up into the feed tray */
 const canL=kind==='mk19'?.42:kind==='m2hb'?.3:.27,canW=kind==='mk19'?.15:.1,canH=kind==='mk19'?.3:kind==='m2hb'?.19:.17;
 const canS=-B*.45,canR=-(hw/2+canW/2+.02),canU=-hh/2-canH/2+.06;
 box(canS,canR,canU,canL,canW,canH,live?MGC.can:MGC.dead);
 if(!near)return out;
 /* the feed cover on top, a shade worn, and its latch at the back */
 const fc0=-B*.75,fc1=kind==='mk19'?-.04:-.1;
 box((fc0+fc1)/2,0,hh/2-.02+.012,fc1-fc0,hw*.98,.026,WN);
 box(fc0-.015,0,hh/2,.03,hw*.6,.03,DK);
 /* the back plate and the spade grips with the trigger between: the battle's grips (mountGrips lx.., hx..) are their middles */
 box(-B+.01,0,-.02,.025,hw+.02,hh+.02,DK);
 for(const sd of [-1,1]){
  const gr=sd*G.half;
  rod(-B+.02,-B,gr,0,.022,DK,-.02);
  rod(-B,-B-.015,gr,-.02,.034,MGC.grip,-G.drop-.06);
 }
 box(-B-.025,0,-G.drop+.005,.025,G.half*1.3,.025,DK);
 /* the bullet's way in: the belt from the can's mouth up to the feed tray on the receiver's left */
 /* (One gun 7.375) THE BELT MOVES. It was a picture: the same links in the same places whether the gun fired or not.
    The battle counts each round the gun fires (gunlay.ts gunKick.n) and when; the belt is drawn that many rounds along,
    the last one drawn across over the time the gun takes to feed it, so it steps once a round and stands still
    between bursts. Close, it is its rounds: each lying along the bore, case and bullet, a link between it and the next,
    every fifth a tracer's tip (a grenade launcher's are its grenades); further off, the brass band it was. */
 const BT=MG_BELT[kind]||MG_BELT.m240b,gk=live?m.gunKick:null,tau=gk?K.dT()-gk.t:9;
 const drawn=gk?(gk.n||0)-(tau>=0&&tau<BT.feed?1-tau/BT.feed:0):0,ph=drawn-Math.floor(drawn),nth=Math.floor(drawn);
 const bs=canS+canL*.25,bu=canU+canH/2,fs=-B*.55,fu=hh*.15,er=-hw/2-.005;
 const way=(f     )=>[bs+(fs-bs)*f,canR*(1-f)+er*f,bu+(fu-bu)*(f*(2-f))];
 if(px>=70){
  const run=Math.hypot(fs-bs,er-canR,fu-bu),n=Math.max(3,Math.round(run/BT.pitch));
  for(let i=0;i<n;i++){
   const [s,r,u]=way((i+ph)/n),h=BT.len/2,tr=kind!=='mk19'&&((nth+n-i)%5+5)%5===0;
   rod(s-h,s+h-BT.tip,r,u,BT.d,live?(kind==='mk19'?MGC.shell:MGC.brass):MGC.dead);
   rod(s+h-BT.tip,s+h,r,u,BT.d*(kind==='mk19'?.92:.62),live?(kind==='mk19'?MGC.ogive:tr?MGC.tracer:MGC.ball):MGC.dead);
   if(i<n-1){const [s2,r2,u2]=way((i+1+ph)/n);rod(s-h*.25,s2-h*.25,r,u,BT.d*.5,live?MGC.link:MGC.dead,u2,r2);}
  }
 }else{
  const links=fine?6:3;
  for(let i=0;i<links;i++){
   const [s,r,u]=way((i+ph)/links);
   if(kind==='mk19')rod(s-.03,s+.03,r,u,.042,live?MGC.shell:MGC.dead);
   else box(s,r,u,kind==='m2hb'?.1:.06,.022,.012,live?MGC.brass:MGC.dead);
  }
 }
 if(kind==='m2hb'){
  /* the barrel support with its jacket's holes, the front sight on it, the carrying handle, the flash hider */
  rod(r1-.01,.42,0,0,.08,ST);
  if(fine)for(let i=0;i<5;i++){const s=r1+.06+i*.055;box(s,0,.035,.022,.07,.012,DK);box(s,0,-.035,.022,.07,.012,DK);}
  box(.4,0,.05,.02,.012,.04,DK);
  rod(.5,.62,0,.06,.015,DK,.06);rod(.5,.5,0,.026,.015,DK,.06);rod(.62,.62,0,.026,.015,DK,.06);
  rod(R-.07,R,0,0,.06,DK);
  /* the retracting slide lever along the right, its handle out; the rear sight leaf over the feed cover's back */
  box(-B*.55,hw/2+.012,-.03,.18,.018,.035,DK);
  rod(-B*.62,-B*.62,hw/2+.02,-.03,.02,DK,-.03,hw/2+.07);
  box(-B*.8,0,hh/2+.04,.012,.05,.06,DK);
 }else if(kind==='m240b'){
  /* the gas cylinder under the barrel, its block, the slotted flash suppressor, the carrying handle, the cocking handle,
     the rear sight leaf */
  rod(r1,R*.72,0,-.035,.022,DK);box(R*.72,0,-.025,.04,.03,.045,DK);
  rod(R-.075,R,0,0,.042,DK);
  if(fine)for(let i=0;i<3;i++)box(R-.06+i*.022,0,0,.008,.046,.046,ST);
  rod(.1,.22,0,.05,.012,DK,.05);rod(.1,.1,0,.02,.012,DK,.05);rod(.22,.22,0,.02,.012,DK,.05);
  rod(-B*.45,-B*.45,hw/2,-.02,.016,DK,-.02,hw/2+.045);
  /* (One gun 7.375) its rear sight on the back of the receiver, behind the feed cover, standing on it (it hung 5 mm over
     the middle of the cover, on nothing); and the front sight on the barrel behind the flash suppressor, where the gun's has it */
  box(r0+.05,0,hh/2+.012,.012,.035,.07,DK);
  box(R-.1,0,.03,.012,.008,.035,DK);
 }else if(kind==='mk19'){
  /* the block at the receiver's front, the short barrel in its cooling fins, the charging handles out to either side, the
     leaf sight */
  box(r1+.04,0,-.01,.1,.15,.15,ST);
  for(let i=0;i<5;i++){const s=r1+.12+i*.06;rod(s,s+.022,0,0,.095,ST);}
  rod(R-.05,R,0,0,.07,DK);
  for(const sd of [-1,1]){rod(-B*.35,-B*.35,sd*hw/2,-.02,.025,DK,-.02,sd*(hw/2+.06));rod(-B*.35,-B*.25,sd*(hw/2+.06),-.02,.03,MGC.grip,-.02,sd*(hw/2+.06));}
  /* (One gun 7.375) the leaf at the back of the top cover, standing on it (it hung 5 mm over the cover's front), and
     the blade at the cover's front */
  box(fc0+.04,0,hh/2+.035,.012,.08,.07,DK);
  box(fc1-.02,0,hh/2+.018,.01,.008,.03,DK);
 }
 return out;
}
GL.drawMG=drawMG;

/* ---- the 30 mm chain gun (the Falconet): a thin barrel in a short sleeve, a double-baffle muzzle brake ----------------- */
function falconet(L     ,bc     ,dk     ){return[[.25,.9,.12,bc,1],[.3,L-.32,.085,bc,1],[L-.32,L-.12,.12,dk,1],[L-.2,L-.16,.145,dk,1],[L-.12,L,.13,dk,1]];}

/* ---- KESTREL, the tracked carrier --------------------------------------------------------------------------------------
   An aluminium box on five road wheels a side, its sprocket at the front: the tub between the tracks, the hull over them
   with a steep glacis down from the driver's hatch to the nose, the roof flat, the troop compartment's door in the rear
   plate and its hatch in the roof behind the turret; thin skirts over the track's top run, lamps, tow hooks, the exhaust's
   grille on the right by the engine (its driver on the left: boarding.js hatchAt, hull-plan.ts; Real sides 7.239), an aerial. A two-man turret, its sides sloped in and its front swept, with its 30 mm, sights and
   dischargers. */
LOOK.carrier={
 hull(t     ,cls     ,T     ,a     ,g     ,live     ,hc     ){
  const steel=STEEL(live),dark=shade(hc,.55),plate=shade(hc,.92);
  tub(T,a,g,.86,.86,[[-2.3,.72],[-2.0,.42],[2.0,.42],[2.3,.86]],shade(hc,.8));
  solid(T,a,g,[[-2.3,[[1.28,.86],[1.28,1.5],[1.2,1.55]]],[1.85,[[1.28,.86],[1.28,1.5],[1.2,1.55]]],[2.3,[[1.28,.86],[1.28,.98],[1.2,1.02]]]],hc);
  for(const s of [-1,1])for(const [x0,x1] of [[-2.1,-.72],[-.68,.7],[.74,2.1]])box(T,a,g,(x0+x1)/2,s*1.3,.56,x1-x0,.035,.31,plate);
  /* the rear door, its frame and hinge; the troop hatch and its periscopes; the exhaust; lamps, hooks, an aerial */
  for(const [y,z,w2,h2] of [[0,.82,.04,.7],[-.78,.82,.04,.7],[.78,.82,.04,.7],[0,1.5,1.6,.04]])box(T,a,g,-2.31,y,z,.025,w2===.04?.05:w2,h2,dark);
  box(T,a,g,-2.31,0,.8,.03,1.5,.05,steel);
  box(T,a,g,-1.55,0,1.55,.9,.95,.05,shade(hc,.86));
  for(const s of [-1,1])for(const x of [-1.9,-1.3])box(T,a,g,x,s*1.1,1.55,.12,.08,.06,DARK);
  box(T,a,g,1.2,1.29,1.05,.5,.03,.32,dark);rod(T,a,g,[1.45,1.3,1.3],[1.45,1.42,1.45],.07,steel);
  lamps(T,a,g,2.12,1.05,1.12,live);
  for(const s of [-1,1])box(T,a,g,2.34,s*.55,.7,.1,.1,.12,steel);
  aerial(T,a,g,-2.1,1.05,1.55,1.8);
  return{side:1.33,hz:.86,panelX:-1.75,panelZ:1.6};
 },
 turret(t     ,cls     ,T     ,yaw     ,aim     ,g     ,live     ,tc     ,tz     ,tw     ,td     ,th     ,rec     ){
  const zr=tz+th,steel=STEEL(live),dk=shade(tc,.6);
  solid(T,aim,g,[[-1.2,[[.8,tz],[.88,tz+.18],[.7,zr]]],[.7,[[.86,tz],[.9,tz+.18],[.74,zr]]],[1.2,[[.48,tz],[.5,tz+.14],[.38,zr-.08]]]],tc);
  sights(t,cls,T,aim,g,zr,shade(tc,.9));
  dischargers(T,aim,g,.45,.86,tz+.2,4,steel);
  aerial(T,aim,g,-1.05,-.6,zr,1.4);
  const bc=shade(tc,.85);
  return gun(t,cls,T,aim,g,tz,tw,th,rec,falconet(cls.barrel??2.3,bc,dk),[[.3,.42,.5,.34,shade(tc,.9)]]);
 }
};

/* ---- MERLIN, the tracked reconnaissance vehicle -------------------------------------------------------------------------
   Small and low: a long glacis sloped back from the nose to the driver's hatch, the engine's louvres on the front deck
   beside him, on his right over the engine, the exhaust down the right side, bins on the rear sides, no skirts, as a
   CVR(T)'s: its driver on the left (Real sides 7.239; Which side 7.238 had put the louvres over the engine, then on the
   left). An angular two-man turret with its
   30 mm and a flash eliminator, its sights and two banks of dischargers. */
LOOK.recce={
 hull(t     ,cls     ,T     ,a     ,g     ,live     ,hc     ){
  const steel=STEEL(live),dark=shade(hc,.55);
  tub(T,a,g,.78,.78,[[-2.15,.66],[-1.9,.38],[1.75,.38],[2.15,.78]],shade(hc,.8));
  solid(T,a,g,[[-2.15,[[1.2,.78],[1.2,1.4],[1.13,1.45]]],[1.6,[[1.2,.78],[1.2,1.4],[1.13,1.45]]],[2.15,[[1.2,.78],[1.2,.9],[1.13,.95]]]],hc);
  for(let k=0;k<5;k++)box(T,a,g,.75+k*.14,.55,1.45,.06,.75,.03,dark);
  rod(T,a,g,[1.2,1.21,1.0],[-1.4,1.21,1.0],.09,steel);
  for(const s of [-1,1])box(T,a,g,-1.45,s*1.16,1.05,.9,.12,.3,shade(hc,.9));
  lamps(T,a,g,2.0,.95,.9,live);
  for(const s of [-1,1])box(T,a,g,2.17,s*.5,.62,.1,.1,.12,steel);
  aerial(T,a,g,-1.95,-.95,1.45,1.7);
  return{side:1.21,hz:.78,panelX:-1.6,panelZ:1.5};
 },
 turret(t     ,cls     ,T     ,yaw     ,aim     ,g     ,live     ,tc     ,tz     ,tw     ,td     ,th     ,rec     ){
  const zr=tz+th,steel=STEEL(live),dk=shade(tc,.6),L=cls.barrel??2.1;
  solid(T,aim,g,[[-1.0,[[.72,tz],[.78,tz+.15],[.6,zr]]],[.5,[[.78,tz],[.8,tz+.15],[.64,zr]]],[1.0,[[.5,tz],[.52,tz+.12],[.38,zr-.06]]]],tc);
  sights(t,cls,T,aim,g,zr,shade(tc,.9));
  dischargers(T,aim,g,.35,.78,tz+.15,4,steel);
  aerial(T,aim,g,-.85,-.5,zr,1.3);
  const bc=shade(tc,.85);
  return gun(t,cls,T,aim,g,tz,tw,th,rec,[[.25,.75,.11,bc,1],[.3,L-.28,.08,bc,1],[L-.28,L-.04,.115,dk,1],[L-.04,L,.1,dk,1]],[[.28,.36,.42,.3,shade(tc,.9)]]);
 }
};

/* ---- MULE, the utility vehicle ------------------------------------------------------------------------------------------
   A wide, low four-door car on its four wheels: the bonnet over the engine with its grille, the cab with its doors' windows
   and a split windscreen, a short cargo deck behind with its tailgate, mudguards over the wheels. On the cab roof the
   gunner's ring, turned with the gun, its shield a front plate and two wings, and in it the .50: its receiver and grips,
   the barrel in its perforated jacket. */
/* Section flashes on the grille and tailboard. One bar for Rook, two for Bell.
   These belong to the vehicle even after the last passenger has left it. */
function watchFlash(t     ,T     ,a        ,g        ,live         ){
 if(!t.airSection)return;
 const bell=t.airSection.kind==='bell',ink=col(live?'#222c30':'#333533'),ochre=col(live?'#d5ae63':'#685e4d');
 for(const side of [-1,1]){
  const x=side>0?(bell?2.515:2.56):(bell?-2.46:-2.54),y=side>0?.35:-.67;
  box(T,a,g,x,y,.71,.025,.44,.25,ink);
  for(const dy of bell?[-.085,.085]:[0])box(T,a,g,x+side*.019,y+dy,.74,.018,.087,.19,ochre);
 }
}
LOOK.utility={
 noHatches:true,
 /* (Aboard 7.37.16) its glass is glass: the men in its cab are seen through it (gl-world.js glAboard) */
 seeIn:true,
 /* (Mount up 7.150) its frame rails under the cab's floor (gl-world.ts glTank's chassis between the wheels), not a block up
    through the cab that an open door would show */
 chassis:[.14,.26],
 hull(t     ,cls     ,T     ,a     ,g     ,live     ,hc     ){
  const dark=shade(hc,.6),glass=col(live?'#24303a88':'#1d2124'),steel=STEEL(live),W=1.08,trim=shade(hc,.45),seat=col(live?'#3b3c34':'#2a2b27');
  /* (To scale 7.153) its cab as the battle measures it (vehicles.ts MULE_CAB: the floor, the seats, the beltline, the roof,
     the doorways); it was drawn here 0.3 m lower than the class's own box, its roof at 1.5 m */
  /* (No clipping 7.155: the cushions' tops 0.1 m under the hips, where the trunk's drawn round bottom rests on them; (Side on
     7.176) lower by as much as his round bottom is deeper than the old figure's: GL.seatDrop) */
  const C=cls.cab||{floor:.45,hip:.69,roof:1.5,skin:.07,belt:1.12,sill:.62},fl=C.floor,belt=C.belt,roof=C.roof,sk=C.skin,sill=C.sill,bh=belt-sill,cush=C.hip-.1-(GL.seatDrop?GL.seatDrop():0);
  /* (Mount up 7.150) THE BODY ROUND ITS DOORS: to the beltline before the front doors and behind the rear ones, its sills
     under them; inside, the cab's floor, the tunnel down its middle, the two front seats, the back seat and the dash, seen
     through an open door or the glass. Its body had been one block from end to end with the doors painted on it. */
  /* (No clipping 7.155) the firewall under the dash, forward at the bonnet's back: the footwells open to it (the front pair's
     boots were in it at 0.95 m) */
  box(T,a,g,1.12,0,sill,.06,W*2-.1,bh,hc);box(T,a,g,-.95,0,sill,.1,W*2-.1,bh,hc);
  for(const s of [-1,1]){box(T,a,g,0,s*.995,fl-.1,1.8,.07,sill-fl+.1,hc);box(T,a,g,.96,s*1.0,belt,.12,.05,roof-belt,hc);}
  box(T,a,g,0,0,fl-.05,1.8,W*2-.24,.05,trim);
  box(T,a,g,.05,0,fl,1.75,.3,.3,shade(hc,.7));
  /* the seats: cushions under their men's hips (the cab's), their backs up behind them */
  /* (No clipping 7.155) the front seats' cushions on a pedestal under their front half, room under the back half for the
     boots of the men behind (their toes were in solid seat to the floor) */
  /* (Room aboard) each back leaned back by the cab's recline about its foot at the cushion's back (the driver's, on his side
     (Real sides 7.239: boarding.js driveSide, the Mule's left), more upright: he sits up to his wheel), where the back of a
     man sat back in it lies */
  const RC=C.recline||0,back=(x     ,y     ,wd     ,r     )=>{const h=.62,cr=Math.cos(r),sr=Math.sin(r);boxP(T,a,g,x-.04*cr-h/2*sr,y,cush-.02+h/2*cr-.04*sr-h/2,.08,wd,h,r,seat);};
  const BDs=(window       ).CinderSim&&CinderSim.Simulation.boardingModel,DS=BDs&&BDs.driveSide?BDs.driveSide(cls):-1;
  for(const s of [-1,1]){box(T,a,g,.45,s*.5,cush-.12,.44,.44,.12,seat);box(T,a,g,.55,s*.5,fl,.22,.36,cush-.12-fl,shade(hc,.55));back(.25,s*.5,.44,s===DS?Math.min(RC,.12):C.reclineFront!=null?C.reclineFront:RC);}
  /* (No clipping 7.155: the back seat 1.5 m across, its ends clear of the doors; at 1.72 a man's shin on the sill crossed
     its end) */
  box(T,a,g,-.55,0,fl,.44,1.5,cush-fl,seat);back(-.76,0,1.5,RC);
  /* (Room aboard) THE DRIVER'S RIFLE RACK, on the tunnel's side by his seat: two clamps that hold a rifle upright, its butt on
     the floor (vehicles.ts rack: where the battle has his rifle while he drives) */
  {const RK=cls.rack&&cls.rack.Driver;if(RK){const ry=RK[1],ty=.15,cx=(RK[0]+RK[3])/2;for(const z of [fl+.3,fl+.64])box(T,a,g,cx+(RK[3]-RK[0])*((z-RK[2])/(RK[5]-RK[2])-.5),(ry+ty)/2,z,.05,Math.abs(ry-ty)+.03,.035,dark);
   box(T,a,g,RK[0],ry,fl,.08,.07,.04,dark);}}
  box(T,a,g,.97,0,belt-.26,.1,W*2-.22,.26,col('#1f2220'));
  for(const s of [-1,1]){box(T,a,g,1.65,s*.9,1.0,1.2,.38,.12,hc);box(T,a,g,-1.65,s*.9,1.0,1.2,.38,.12,hc);}
  box(T,a,g,2.3,0,.6,.35,W*2-.06,.48,hc);box(T,a,g,-2.3,0,.6,.35,W*2-.06,.48,hc);
  /* the bonnet, up to the cowl at the beltline, near flat as a utility's is (No clipping 7.155: its air panel lies on it) */
  solid(T,a,g,[[1.15,[[.95,1.0],[.95,belt-.02]]],[2.42,[[.95,1.0],[.95,belt-.05]]]],shade(hc,1.05));
  box(T,a,g,2.46,0,.62,.04,1.3,.42,dark);for(let k=0;k<6;k++)box(T,a,g,2.48,-.55+k*.22,.66,.02,.04,.34,shade(hc,.4));
  box(T,a,g,-1.7,0,1.0,1.5,W*2-.12,.15,shade(hc,.9));box(T,a,g,-2.42,0,.75,.06,W*2-.2,.42,dark);
  /* the cab: its roof, its pillars and the panes that are not in a door (the back window, the windscreen from the cowl to
     the roof's front edge, raked); the beltline's sill and each door's window go with its door */
  /* (No clipping 7.155) the roof round the gunner's hole, under the ring (0.46 m from its middle each way): it was one
     plate, through which he stood */
  {const hr=.46,x0=-.965,x1=1.005,y1=.93;box(T,a,g,(hr+x1)/2,0,roof,x1-hr,y1*2,sk,hc);box(T,a,g,(x0-hr)/2,0,roof,-hr-x0,y1*2,sk,hc);
   for(const s of [-1,1])box(T,a,g,0,s*(hr+y1)/2,roof,hr*2,y1-hr,sk,hc);}
  const wsF=1.18,wsH=1.0,wsL=Math.hypot(wsF-wsH,roof-belt),wsP=Math.atan2(wsF-wsH,roof-belt);
  for(const s of [-1,1]){
   rod(T,a,g,[wsF,s*.97,belt],[wsH,s*.93,roof+sk*.5],.07,hc);
   for(const x of [-.05,-.93])box(T,a,g,x,s*.95,belt,.09,.06,roof-belt,hc);
  }
  box(T,a,g,-.95,0,belt,.06,1.8,.07,hc);box(T,a,g,-.95,0,roof-.07,.06,1.8,.07,hc);
  pane(T,a,g,-.97,0,belt+.07,.03,1.7,roof-belt-.14,glass);
  for(const s of [-1,1])pane(T,a,g,(wsF+wsH)/2,s*.42,(belt+roof)/2-wsL/2,.04,.72,wsL,glass,wsP);
  /* its four doors where the battle has them: each its skin to the waist and its beltline, its window in its frame, its
     handle outside, its trim and its pull inside */
  if(!eachLeaf(t,(d     ,th     )=>{
   const w=d.s.w,P=(u0     ,u1     ,v0     ,v1     ,n0     ,n1     ,c     ,gl      )=>leafPart(T,a,g,d,th,u0,u1,v0,v1,n0,n1,c,gl),o=d.s.out,p=d.s.pull;
   const hb=belt-d.s.p[2],ht=d.s.h;
   P(0,w,0,hb,-.05,0,hc);P(0,w,hb-.03,hb+.03,-.06,.012,shade(hc,1.05));
   P(0,.06,hb,ht,-.045,0,hc);P(w-.06,w,hb,ht,-.045,0,hc);P(0,w,ht-.06,ht,-.045,0,hc);
   P(.06,w-.06,hb+.03,ht-.06,-.03,-.015,glass,1);
   P(o[0]-.07,o[0]+.07,o[1]-.015,o[1]+.015,0,.03,dark);
   P(.04,w-.04,.06,hb-.04,-.09,-.05,trim);P(p[0]-.16,p[0]+.16,p[1]-.025,p[1]+.025,-.13,-.09,dark);
  })){
   /* (doors off) as it was: the beltline's sill, the doors' windows and their seams on its sides */
   for(const s of [-1,1])box(T,a,g,.12,s*.97,belt-.02,2.2,.06,.05,hc);
   for(const s of [-1,1])for(const x of [-.5,.45])pane(T,a,g,x,s*.985,belt+.05,.83,.03,roof-belt-.12,glass);
   for(const s of [-1,1])for(const x of [-.05,.9])box(T,a,g,x,s*1.0,sill+.06,.04,.03,bh-.02,dark);
   box(T,a,g,0,0,sill,2.0,W*2-.1,bh,hc);
  }
  watchFlash(t,T,a,g,live);
  lamps(T,a,g,2.36,.78,.9,live);
  for(const s of [-1,1]){rod(T,a,g,[1.05,s*1.0,1.3],[1.15,s*1.25,1.32],.03,steel);box(T,a,g,1.15,s*1.27,1.25,.04,.14,.12,steel);}
  aerial(T,a,g,-2.2,.9,1.15,1.9);
  /* (No clipping 7.155) its air panel on the bonnet, where such vehicles carry one: it lay on the deck its riders sit on */
  return{side:1.09,hz:.62,panelX:1.8,panelZ:belt-.02};
 },
 turret(t     ,cls     ,T     ,yaw     ,aim     ,g     ,live     ,tc     ,tz     ,tw     ,td     ,th     ,rec     ){
  const steel=STEEL(live),sh=shade(tc,.95),z0=tz;
  /* the ring on the roof, eight sides, and the shield turned with the gun */
  for(let k=0;k<8;k++){const b=aim+k*Math.PI/4,[x,y]=K.toWorld(T,Math.cos(k*Math.PI/4)*.5,Math.sin(k*Math.PI/4)*.5,aim);K.box(x,y,g+z0,.1,.42,.1,K.quatYaw(b),steel);}
  /* (Aboard 7.37.13) the shield up to the gunner's shoulders (his chest at the gun's bore: gunlay.ts GL.ringBore), the gun
     through its window */
  const GLM=K.sim()&&CinderSim.Simulation.gunLayModel,top=GLM&&GLM.ringBore?GLM.ringFloor+GLM.ringBore+.3:z0+.58,sht=top-z0-.1;
  box(T,aim,g,.62,.23,z0+.1,.04,.29,sht,sh);box(T,aim,g,.62,-.23,z0+.1,.04,.29,sht,sh);
  box(T,aim,g,.62,0,z0+.1,.04,.17,sht-.36,sh);box(T,aim,g,.62,0,top-.12,.04,.17,.12,sh);
  for(const s of [-1,1]){const [x,y]=K.toWorld(T,.45,s*.5,aim);K.box(x,y,g+z0+.1,.04,.42,sht,K.quatYaw(aim-s*.75),sh);}
  /* (Aboard 7.37.13) the .50 built as one, where the battle has it and its gunner's hands (drawMG, ringGun) */
  return ringGun(t,cls,T,yaw,aim,g,live,tc,tz,tw,th,rec,1.4);
 }
};
/* A ring's gun: drawMG on the battle's geometry for its ring mount (gunlay.ts mountGrips, at the moment drawn), else (no
   mount, the battle's mounts switched off) the turret's own gun as before */
const RING_O={};
function ringGun(t     ,cls     ,T     ,yaw     ,aim     ,g     ,live     ,tc     ,tz     ,tw     ,th     ,rec     ,L0     ){
 const S_=K.sim(),m=(t.mounts||[]).find((x     )=>x.kind==='pintle'&&x.station==='Gunner');
 /* the cradle's post down to the ring's top (the ring drawn 0.1 m deep at turretZ) */
 if(m&&S_&&S_.mountGrips){const o=S_.mountGrips(t,m,K.dT(),RING_O);o.ring=true;o.post=Math.max(0,o.pz-.13-(tz+.1));if(GL.lampDraw&&GL.lampDraw.truck)GL.lampDraw.truck(t,T,yaw,g,live,o);return drawMG(t,m,T,yaw,g,live,o,K.kitPx(T.x,T.y,g+tz));}
 const L=cls.barrel??L0,steel=STEEL(live);
 return gun(t,cls,T,aim,g,tz,tw,th,rec,[[-.32,.06,.17,steel,1],[.06,.3,.095,steel,1],[.3,L-.06,.06,steel,1],[L-.06,L,.07,steel,1]]);
}

/* ---- JACKAL, the gun truck ----------------------------------------------------------------------------------------------
   Open: a low hull on four wheels with no roof, its walls thin so the crew sat in it are seen, a short bonnet and a low
   windscreen, a roll cage over the crew, jerrycans and a spare wheel at the back, sand channels on its flanks. Its 40 mm
   on a ring over the back on posts, open (no shield), the launcher's receiver and short barrel with its cooling rings
   and its ammunition can; the door gun on its post is the battle's mount (glMountGuns). */
LOOK.guntruck={
 noHatches:true,
 hull(t     ,cls     ,T     ,a     ,g     ,live     ,hc     ){
  const dark=shade(hc,.6),steel=STEEL(live),W=1.12;
  box(T,a,g,0,0,.62,4.6,W*2-.4,.2,shade(hc,.8));
  for(const s of [-1,1]){box(T,a,g,-.1,s*(W-.03),.62,3.4,.06,.5,hc);box(T,a,g,1.72,s*.95,.98,1.15,.4,.1,hc);box(T,a,g,-1.72,s*.95,.98,1.15,.4,.1,hc);}
  box(T,a,g,-2.5,0,.62,.06,W*2-.1,.5,hc);
  solid(T,a,g,[[1.3,[[1.0,.82],[1.0,1.15]]],[2.5,[[1.0,.82],[1.0,1.05]]]],shade(hc,1.05));
  box(T,a,g,2.53,0,.62,.04,1.25,.38,dark);
  /* the windscreen's frame and its glass, the roll cage over the crew; (Aboard 7.37.13) the screen is two halves, and the
     commander's (the left) is folded down onto the bonnet, so his gun on its post before him (vehicles.js) has its arc */
  for(const s of [-1,1])rod(T,a,g,[1.25,s*1.0,1.15],[1.18,s*1.0,1.55],.04,steel);
  rod(T,a,g,[1.25,0,1.15],[1.18,0,1.55],.035,steel);
  rod(T,a,g,[1.18,0,1.55],[1.18,1.0,1.55],.04,steel);pane(T,a,g,1.22,.5,1.18,.03,.95,.34,col(live?'#36424a99':'#1d2124'),.2);
  box(T,a,g,1.45,-.5,1.155,.36,.95,.025,steel);pane(T,a,g,1.45,-.5,1.18,.3,.9,.012,col(live?'#36424a99':'#1d2124'));
  for(const s of [-1,1]){rod(T,a,g,[.2,s*1.02,1.12],[.2,s*.95,1.85],.05,steel);rod(T,a,g,[1.18,s*1.0,1.55],[.2,s*.95,1.85],.05,steel);rod(T,a,g,[.2,s*.95,1.85],[-1.2,s*.95,1.5],.05,steel);rod(T,a,g,[-1.2,s*.95,1.5],[-1.2,s*1.02,1.12],.05,steel);}
  rod(T,a,g,[.2,-.95,1.85],[.2,.95,1.85],.05,steel);
  /* seats for the two in front, the stowage behind */
  for(const s of [-1,1]){box(T,a,g,.75,s*.5,.82,.45,.45,.12,dark);box(T,a,g,.52,s*.5,.94,.08,.45,.42,dark);}
  for(let k=0;k<4;k++)box(T,a,g,-2.3,-.75+k*.5,1.12,.18,.32,.42,col(live?'#56603f':'#3a3f3a'));
  {const [x,y]=K.toWorld(T,-2.62,0,a);K.box(x,y,g+.7,.26,.8,.8,K.wheelQ(a,0),col(live?'#25292a':'#2e3230'));}
  for(const s of [-1,1])box(T,a,g,-.2,s*(W+.02),.82,1.4,.04,.25,col(live?'#6f6a4a':'#3a3f3a'));
  watchFlash(t,T,a,g,live);
  lamps(T,a,g,2.46,.8,.92,live);
  aerial(T,a,g,-2.3,.95,1.12,2.0);
  return{side:1.13,hz:.62,panelX:-1.75,panelZ:.84};
 },
 turret(t     ,cls     ,T     ,yaw     ,aim     ,g     ,live     ,tc     ,tz     ,tw     ,td     ,th     ,rec     ){
  const steel=STEEL(live);
  /* the ring on its four posts from the floor, turned with the gun */
  for(let k=0;k<8;k++){const b=aim+k*Math.PI/4,[x,y]=K.toWorld(T,Math.cos(k*Math.PI/4)*.48,Math.sin(k*Math.PI/4)*.48,aim);K.box(x,y,g+tz,.08,.4,.07,K.quatYaw(b),steel);}
  for(const [px,py] of [[.4,.4],[.4,-.4],[-.4,.4],[-.4,-.4]]){const [x,y]=K.toWorld(T,px,py,aim);K.seg(x,y,g+.82,x,y,g+tz,.05,1,steel,0);}
  /* (Aboard 7.37.13) the Mk 19 built as one, where the battle has it and its gunner's hands (drawMG, ringGun) */
  return ringGun(t,cls,T,yaw,aim,g,live,tc,tz,tw,th,rec,1.1);
 }
};

/* ---- SAKER, the 1944 medium tank ----------------------------------------------------------------------------------------
   High and narrow on its bogies: the rounded transmission cover at the nose, the glacis sloped back to the drivers'
   hatches, sponsons over the tracks, the engine deck's grilles and the exhaust deflector at the tail, spare track links on
   the glacis, tools on the deck. A cast turret, round in every section (eight-sided rings lofted), its bustle, its
   rounded mantlet and the 75 mm with its sleeve and the counterweight at its muzzle. */
LOOK.saker={
 hull(t     ,cls     ,T     ,a     ,g     ,live     ,hc     ){
  const steel=STEEL(live),dark=shade(hc,.55);
  tub(T,a,g,.84,1.1,[[-2.95,.95],[-2.6,.48],[2.25,.48],[2.7,.62],[2.95,1.1]],shade(hc,.85));
  solid(T,a,g,[[-2.95,[[1.3,1.1],[1.3,2.15],[1.2,2.25]]],[2.2,[[1.3,1.1],[1.3,2.15],[1.2,2.25]]],[2.95,[[1.3,1.1],[1.3,1.28],[1.2,1.36]]]],hc);
  /* spare track links on the glacis, the drivers' periscope hoods, lamps and their guards. (Head out 7.277) The links on the
     glacis's face (2.25 m at 2.2 m forward to 1.36 m at the nose: 0.89 m down in 0.75, 49.9 degrees), not 17 cm into it;
     the hoods on it before the hatches, from the deck's edge, where the battle has the driver's (boarding.ts hatchOf), not
     over them: with his head out he was 14 cm into his */
  for(let k=0;k<5;k++)boxP(T,a,g,2.5,-.8+k*.4,1.9,.42,.32,.05,.85,shade(hc,.7));
  {const A=CinderSim.Simulation.boardingModel.hatchOf(cls,'Driver'),hy=Math.abs(A.y*(cls.d||2.6));
   for(const s of [-1,1])boxP(T,a,g,2.28,s*hy,2.18,.24,.22,.1,.87,shade(hc,.9));}
  lamps(T,a,g,2.85,1.05,1.32,live);
  /* the engine deck: grille, exhaust deflector, tools */
  box(T,a,g,-2.2,0,2.25,1.2,1.4,.03,dark);for(let k=0;k<7;k++)box(T,a,g,-2.75+k*.18,0,2.27,.06,1.3,.03,shade(hc,.7));
  boxP(T,a,g,-3.0,0,1.3,.08,2.2,.6,-.35,shade(hc,.8));
  rod(T,a,g,[-1.0,-1.24,2.27],[.6,-1.24,2.27],.06,col(live?'#5b4a32':'#3a3f3a'));
  aerial(T,a,g,-2.6,-1.0,2.25,2.2);
  return{side:1.31,hz:1.1,panelX:-1.9,panelZ:2.28};
 },
 turret(t     ,cls     ,T     ,yaw     ,aim     ,g     ,live     ,tc     ,tz     ,tw     ,td     ,th     ,rec     ){
  const zr=tz+th,steel=STEEL(live),L=cls.barrel??2.6;
  /* round in every section: four points a side, from the base up to the roof's edge */
  const r=(x     ,k     )=>[x,[[.95*k,tz],[1.08*k,tz+.25],[1.02*k,tz+.52],[.75*k,zr]]];
  solid(T,aim,g,[r(-1.2,.68),r(-.75,.92),r(.55,1.0),r(1.05,.82),r(1.2,.5)],tc);
  /* (Head out 7.277) a plate on the roof between the commander's cupola and the loader's hatch, not over the cupola's
     opening: 0.6 m across it reached 13 cm into it, 10 cm into the commander up in it */
  box(T,aim,g,-.35,-.1,zr,.5,.34,.04,shade(tc,.9));
  const bc=shade(tc,.85);
  return gun(t,cls,T,aim,g,tz,tw,th,rec,[[.35,.95,.17,bc,1],[.4,L-.3,.12,bc,1],[L-.3,L-.08,.165,shade(tc,.7),1],[L-.08,L,.14,shade(tc,.7),1]],[[.5,.42,.78,.55,shade(tc,.92)]]);
 }
};

/* ---- the 1944 amphibians' common hull: a boat over its tracks ----------------------------------------------------------
   An amphibious tractor's hull is a pontoon: the tracks run down its sides (their grousers paddle it in the water), the
   hull between and over them, its bow rising from low down at the front to the deck, a sloped stern. */
function amphiHull(T     ,a     ,g     ,hc     ,deck     ,bowX     ,front     ,back     ,dark     ){
 tub(T,a,g,1.25,1.15,[[back-.1,1.0],[back+.45,.5],[front-.6,.5],[front,1.15]],shade(hc,.82));
 solid(T,a,g,[[back,[[1.62,1.15],[1.62,deck-.1],[1.55,deck]]],[bowX,[[1.62,1.15],[1.62,deck-.1],[1.55,deck]]],[front,[[1.62,1.15],[1.62,1.32],[1.55,1.4]]]],hc);
 for(const s of [-1,1])box(T,a,g,(back+bowX)/2,s*1.63,1.45,bowX-back-.4,.03,.08,dark);
}

/* ---- SNAPPER, the 1944 amphibious tank: the amphibian's hull, an open-topped turret's armour round a short howitzer --- */
LOOK.snapper={
 hull(t     ,cls     ,T     ,a     ,g     ,live     ,hc     ){
  const dark=shade(hc,.55),deck=(cls.h||3.1)-.5;
  amphiHull(T,a,g,hc,deck,3.0,4.0,-3.95,dark);
  /* (Head out 7.277) the drivers' vision hoods before their hatches (the battle's, boarding.ts hatchOf), to the deck's edge
     at 3.0 m, not over them: with his head out the driver was 18 cm into his */
  {const A=CinderSim.Simulation.boardingModel.hatchOf(cls,'Driver'),hx=A.x*(cls.w||8),hy=Math.abs(A.y*(cls.d||3.25)),x0=hx+.27;
   for(const s of [-1,1])box(T,a,g,(x0+3.0)/2,s*hy,deck,3.0-x0,.45,.08,shade(hc,.9));}
  box(T,a,g,-2.8,0,deck,1.4,2.2,.03,dark);
  lamps(T,a,g,3.6,1.2,1.75,live);
  aerial(T,a,g,-3.5,1.2,deck,2.0);
  return{side:1.63,hz:1.15,panelX:-2.6,panelZ:deck+.04};
 },
 turret(t     ,cls     ,T     ,yaw     ,aim     ,g     ,live     ,tc     ,tz     ,tw     ,td     ,th     ,rec     ){
  const zr=tz+th,L=cls.barrel??1.4,bc=shade(tc,.85),steel=STEEL(live);
  solid(T,aim,g,[[-1.1,[[.95,tz],[.95,zr-.1],[.85,zr]]],[.7,[[1.0,tz],[1.0,zr-.1],[.9,zr]]],[1.1,[[.7,tz],[.7,zr-.15],[.6,zr-.05]]]],tc);
  const G=gun(t,cls,T,aim,g,tz,tw,th,rec,[[.2,.7,.2,bc,1],[.25,L-.08,.13,bc,1],[L-.08,L,.16,shade(tc,.7),1]],[[.35,.35,.7,.45,shade(tc,.92)]]);
  /* the recuperator under the barrel: the cradle's, it does not recoil */
  {const A=G.at(.15),B=G.at(.95);K.seg(A[0],A[1],A[2]-.13,B[0],B[1],B[2]-.13,.11,1,steel,K.SEG_SHADED);}
  return G;
 }
};

/* ---- TERRAPIN, the 1944 amphibious tractor: the amphibian's hull opened into a hold, a cab at the front, a ramp ----- */
LOOK.terrapin={
 noHatches:true,seeIn:true,bay:true,
 hull(t     ,cls     ,T     ,a     ,g     ,live     ,hc     ){
  const dark=shade(hc,.55),deck=(cls.h||2.5)-.1,steel=STEEL(live);
  tub(T,a,g,1.25,1.1,[[-4.05,1.0],[-3.5,.5],[3.4,.5],[4.0,1.1]],shade(hc,.82));
  /* the hold's floor and its walls, open above; the cab at the front, its armoured screen and roof; the ramp */
  /* (Room aboard: the floor's top at its hold's floor, the one its men stand on; it was drawn a centimetre over it) */
  const HF=cls.cab&&cls.cab.floor!=null?cls.cab.floor:1.16;
  box(T,a,g,-.75,0,HF-.06,6.2,2.9,.06,shade(hc,.7));
  for(const s of [-1,1])box(T,a,g,-.6,s*1.55,1.15,6.7,.14,deck-1.15,hc);
  /* (Room aboard) its benches down each side of the hold, its men's packs under them */
  {const BY=cls.cab&&cls.cab.bay;if(BY){const seatC=col(live?'#4a4433':'#2a2720'),L=BY.x[1]-BY.x[0],xm=(BY.x[0]+BY.x[1])/2;
   for(const s of [-1,1]){box(T,a,g,xm,s*(BY.wall-BY.depth/2),BY.bench-.05,L-.3,BY.depth,.05,seatC);
    for(const lx of [BY.x[0]+.25,BY.x[1]-.25,xm])box(T,a,g,lx,s*(BY.wall-BY.depth+.03),cls.cab.floor+.01,.05,.05,BY.bench-.06-cls.cab.floor,dark);}}}
  solid(T,a,g,[[2.2,[[1.62,1.15],[1.62,deck-.05],[1.55,deck]]],[3.0,[[1.62,1.15],[1.62,deck-.05],[1.55,deck]]],[4.0,[[1.62,1.15],[1.62,1.32],[1.55,1.4]]]],hc);
  for(const s of [-1,1])box(T,a,g,3.0,s*.7,deck,.25,.45,.35,shade(hc,.9));
  if(!rampOf(t,T,a,g,shade(hc,.88),dark))boxP(T,a,g,-3.95,0,1.15,.12,2.9,deck-1.2,-.12,shade(hc,.88));
  for(const s of [-1,1])rod(T,a,g,[-3.9,s*1.45,deck-.05],[-3.2,s*1.45,deck+.6],.03,steel,0);
  lamps(T,a,g,3.6,1.2,1.75,live);
  return{side:1.63,hz:1.15,panelX:2.6,panelZ:deck+.02};
 },
 turret(){return{none:true};}
};

/* ---- CAIMAN, the amphibious assault vehicle -----------------------------------------------------------------------------
   Tall and slab-sided: its bow in two facets, steep low and gentler high, to the flat roof with its cargo hatches; the
   sides armoured down over the tracks; the big ramp in the stern. A small turret, eight-sided, with its 30 mm. */
LOOK.caiman={
 seeIn:true,bay:true,
 hull(t     ,cls     ,T     ,a     ,g     ,live     ,hc     ){
  const dark=shade(hc,.55),deck=(cls.h||3.3)-.5,steel=STEEL(live),BY=cls.cab&&cls.cab.bay;
  if(!BY){
  tub(T,a,g,1.1,1.1,[[-3.95,.9],[-3.65,.5],[3.0,.5],[3.95,1.0]],shade(hc,.82));
  solid(T,a,g,[[-3.95,[[1.66,.85],[1.66,deck-.08],[1.58,deck]]],[3.0,[[1.66,.85],[1.66,deck-.08],[1.58,deck]]],[3.6,[[1.66,.85],[1.66,2.0],[1.58,2.05]]],[4.0,[[1.66,.85],[1.66,1.05],[1.58,1.1]]]],hc);
  }else{
   /* (Room aboard) the tub under the bay's floor; the crew's and the engine's end solid from the bulkhead forward, as it
      was; the bay behind it as walls, under a roof with the hull's chamfered edges (bayWalls) */
   const x0=BY.x[0],x1=BY.x[1],L=x1-x0,xm=(x0+x1)/2;
   tub(T,a,g,1.1,.85,[[-3.95,.84],[-3.65,.5],[3.0,.5],[3.95,.84]],shade(hc,.82));
   solid(T,a,g,[[x1,[[1.66,.85],[1.66,deck-.08],[1.58,deck]]],[3.0,[[1.66,.85],[1.66,deck-.08],[1.58,deck]]],[3.6,[[1.66,.85],[1.66,2.0],[1.58,2.05]]],[4.0,[[1.66,.85],[1.66,1.05],[1.58,1.1]]]],hc);
   bayWalls(cls,T,a,g,hc,live,{walls:[.85,.05,deck-.08],rampW:1.84,rampTop:2.4,top:deck,outer:1.66});
   box(T,a,g,xm,0,cls.cab.roof,L,1.58*2,deck-cls.cab.roof,hc);
   for(const s of [-1,1])boxR(T,a,g,xm,s*1.625,deck-.04,L,.05,.115,s*Math.PI/4,hc);
  }
  for(const s of [-1,1])for(const x of [-3.0,-1.7])box(T,a,g,x,s*.75,deck,1.1,.7,.05,shade(hc,.86));
  for(const [y,z,w2,h2] of [[0,2.4,1.8,.04],[-.92,.9,.04,1.5],[.92,.9,.04,1.5]])box(T,a,g,-3.96,y,z,.025,w2===.04?.05:w2,h2,dark);
  rampOf(t,T,a,g,shade(hc,.95),dark);
  lamps(T,a,g,3.75,1.3,1.6,live);
  for(const s of [-1,1])box(T,a,g,3.97,s*.6,.75,.08,.12,.14,steel);
  aerial(T,a,g,-3.6,1.3,deck,2.0);
  return{side:1.67,hz:.85,panelX:-2.4,panelZ:deck+.06};
 },
 turret(t     ,cls     ,T     ,yaw     ,aim     ,g     ,live     ,tc     ,tz     ,tw     ,td     ,th     ,rec     ){
  const zr=tz+th,L=cls.barrel??1.6,bc=shade(tc,.85),dk=shade(tc,.6);
  const r=(x     ,k     )=>[x,[[.66*k,tz],[.7*k,tz+.2],[.55*k,zr]]];
  solid(T,aim,g,[r(-.7,.9),r(-.35,1),r(.35,1),r(.7,.75)],tc);
  sights(t,cls,T,aim,g,zr,shade(tc,.9));
  return gun(t,cls,T,aim,g,tz,tw,th,rec,falconet(L,bc,dk),[[.15,.3,.4,.3,shade(tc,.9)]]);
 }
};

/* ---- OTTER, the eight-wheeled amphibious combat vehicle -----------------------------------------------------------------
   A boat on eight wheels: the hull narrow between the wheels and wide over them, its V-bow raking up from the waterline
   to the roof, the ramp in its stern, lamps, an aerial; a turret faceted all round with its 30 mm and dischargers. */
LOOK.otter={
 seeIn:true,bay:true,
 /* (Room aboard) its frame under its V-hull's bottom (gl-world.ts glTank's chassis between the wheels), not up through its bay's
    floor */
 chassis:[.3,.42],
 hull(t     ,cls     ,T     ,a     ,g     ,live     ,hc     ){
  const dark=shade(hc,.55),deck=(cls.h||2.9)-.5,steel=STEEL(live),BY=cls.cab&&cls.cab.bay;
  if(!BY)solid(T,a,g,[[-4.5,[[.95,.75],[1.55,1.4],[1.55,deck-.08],[1.48,deck]]],[3.5,[[.95,.75],[1.55,1.4],[1.55,deck-.08],[1.48,deck]]],[4.5,[[.4,1.1],[.9,1.3],[.9,1.5],[.84,1.55]]]],hc);
  else{
   /* (Room aboard) its crew's and engine's end solid from the bulkhead forward; the bay behind as walls: its V-hull's bottom
      and its sloped sides below 1.4 m (rolled plates on its lines), its sides upright above, its roof with the hull's
      chamfered edges (bayWalls) */
   const x0=BY.x[0],x1=BY.x[1],L=x1-x0,xm=(x0+x1)/2,fl=cls.cab.floor;
   solid(T,a,g,[[x1,[[.95,.75],[1.55,1.4],[1.55,deck-.08],[1.48,deck]]],[3.5,[[.95,.75],[1.55,1.4],[1.55,deck-.08],[1.48,deck]]],[4.5,[[.4,1.1],[.9,1.3],[.9,1.5],[.84,1.55]]]],hc);
   box(T,a,g,xm,0,.75,L,1.9,fl-.05-.75,hc);
   const vr=Math.atan2(1.4-.75,1.55-.95),vl=Math.hypot(1.4-.75,1.55-.95);
   for(const s of [-1,1])boxR(T,a,g,xm,s*((.95+1.55)/2-.02),(.75+1.4)/2,L,vl,.05,s*vr,hc);
   bayWalls(cls,T,a,g,hc,live,{walls:[1.4,.05,deck-.08],rampW:1.84,rampTop:2.2,top:deck,outer:1.55});
   box(T,a,g,xm,0,cls.cab.roof,L,1.48*2,deck-cls.cab.roof,hc);
   for(const s of [-1,1])boxR(T,a,g,xm,s*1.515,deck-.04,L,.05,.105,s*Math.PI/4,hc);
  }
  /* (Room aboard: its ledges over the wheels outside its sides, not in its bay) */
  for(const s of [-1,1])for(const x of [3,1.6,-.6,-2])box(T,a,g,x,s*(BY?1.61:1.42),1.4,1.3,BY?.12:.32,.06,shade(hc,.85));
  for(const [y,z,w2,h2] of [[0,2.2,1.8,.04],[-.92,.85,.04,1.35],[.92,.85,.04,1.35]])box(T,a,g,-4.51,y,z,.025,w2===.04?.05:w2,h2,dark);
  rampOf(t,T,a,g,shade(hc,.95),dark);
  for(const s of [-1,1])box(T,a,g,-3.0,s*.7,deck,1.0,.6,.05,shade(hc,.86));
  lamps(T,a,g,3.95,1.15,1.6,live);
  aerial(T,a,g,-4.1,1.2,deck,2.0);
  return{side:1.56,hz:1.4,panelX:-2.8,panelZ:deck+.06};
 },
 turret(t     ,cls     ,T     ,yaw     ,aim     ,g     ,live     ,tc     ,tz     ,tw     ,td     ,th     ,rec     ){
  const zr=tz+th,L=cls.barrel??2.4,bc=shade(tc,.85),dk=shade(tc,.6),steel=STEEL(live);
  solid(T,aim,g,[[-1.1,[[.8,tz],[.9,tz+.2],[.7,zr]]],[.6,[[.92,tz],[.95,tz+.2],[.75,zr]]],[1.15,[[.5,tz],[.52,tz+.16],[.38,zr-.08]]]],tc);
  sights(t,cls,T,aim,g,zr,shade(tc,.9));
  dischargers(T,aim,g,.45,.92,tz+.18,4,steel);
  return gun(t,cls,T,aim,g,tz,tw,th,rec,falconet(L,bc,dk),[[.3,.42,.5,.34,shade(tc,.9)]]);
 }
};
/* ---- (The open road, piece 2) THE MOTORCYCLES ---------------------------------------------------------------------------
   Drawing only, in the bike's own frame (carried through its body's lean like every look); its two wheels are its running
   gear's, drawn as every wheel is, the front turned by the steering head the battle turns (bikes.ts). EST proportions.
   THE SPORTBIKE  a 1,000 cc four in a twin-spar frame: the engine block low in the middle with its exhaust under the right,
                  the tank over it, the seat and the tail rising behind, the fairing round the nose with its lamps and its
                  screen, clip-on bars low on the forks, the forks raked 24 degrees down to the front axle, the swingarm
                  back to the rear one.
   THE TRAIL BIKE a dispatch rider's single: a tall, thin frame, the engine and its high pipe, a long flat seat, a small
                  screen and a lamp, wide bars, long forks, a rack behind with its panniers. */
function bikeForks(T     ,a     ,g     ,ax     ,az     ,hx     ,hz     ,c     ){for(const s of [-1,1])rod(T,a,g,[ax,s*.1,az],[hx,s*.1,hz],.055,c);}
/* how far its front is turned (rad, + to its right, as the chassis steers: its foremost wheel's, v.chw), and a point of what
   turns with the front (the bars, the top yoke) turned by it about the steering head at hx along the bike */
function bikeSteer(t     ){const A=t.chw;if(!A)return 0;let x=-1e9,d=0;for(let o=0;o+5<A.length;o+=6)if(A[o]>x){x=A[o];d=A[o+3];}return d||0;}
function bikeTurn(p     ,hx     ,d     ){const c=Math.cos(d),s=Math.sin(d),x=p[0]-hx;return[hx+x*c-p[1]*s,x*s+p[1]*c,p[2]];}
LOOK.sportbike={
 noHatches:true,seeIn:true,
 hull(t     ,cls     ,T     ,a     ,g     ,live     ,hc     ){
  const dark=col(live?'#1b1d20':'#202224'),steel=STEEL(live),glass=col(live?'#2a3a46aa':'#1d2124'),hi=shade(hc,1.18);
  /* the frame's spars and the engine block, low in the middle */
  box(T,a,g,.05,0,.3,.62,.36,.36,dark);
  for(const s of [-1,1])rod(T,a,g,[.48,s*.12,.92],[-.12,s*.17,.6],.07,steel);
  /* the exhaust: its headers under the engine, its can under the right */
  rod(T,a,g,[.2,0,.24],[-.25,.08,.22],.07,steel);rod(T,a,g,[-.25,.12,.24],[-.55,.16,.34],.11,col('#3a3d40'));
  /* the tank over the engine, the seat and the tail rising behind it */
  solid(T,a,g,[[.38,[[.12,.66],[.17,.82],[.12,.94]]],[.05,[[.16,.62],[.19,.86],[.12,.98]]],[-.2,[[.14,.66],[.15,.84],[.09,.9]]]],hc);
  box(T,a,g,-.42,0,.8,.48,.26,.07,dark);
  solid(T,a,g,[[-.2,[[.13,.66],[.13,.8]]],[-.65,[[.11,.74],[.11,.9]]],[-.98,[[.06,.86],[.06,.96]]]],hi);
  /* the fairing round the nose: its flanks, its beak, its lamps and its screen */
  solid(T,a,g,[[.2,[[.2,.36],[.24,.66],[.18,.9]]],[.62,[[.17,.42],[.2,.7],[.14,.98]]],[.9,[[.07,.55],[.1,.72],[.06,.86]]]],hc);
  if(GL.headGlass)GL.headGlass(T,a,g,.9,.07,.72);
  for(const s of [-1,1]){const [lx,ly]=K.toWorld(T,.88,s*.07,a);K.glow(lx,ly,g+.72,live&&t.lamps&&!(GL.lampsLit&&GL.lampsLit())?.16:.04,col(live?(t.lamps?'#fff4dc':'#e6e9d8'):'#3a3f3a'),1);}
  pane(T,a,g,.7,0,.92,.32,.3,.03,glass,-.9);
  /* the clocks behind the screen on the fairing's stay, their face tilted to the rider; the mirrors on the fairing */
  box(T,a,g,.57,0,.93,.1,.25,.1,dark);boxP(T,a,g,.555,0,1.02,.075,.21,.012,.75,col(live?'#9fb4bf':'#2a2f33'));
  {const [lx,ly]=K.toWorld(T,.54,-.07,a);K.glow(lx,ly,g+1.035,.008,col(live?'#ff9a3a':'#3a2f2a'),1);}
  for(const s of [-1,1]){rod(T,a,g,[.66,s*.2,.9],[.6,s*.3,1.0],.02,dark);box(T,a,g,.6,s*.31,.97,.04,.14,.08,hc);
   /* (its glass, to the rider: the sky and the road behind him in it) */
   box(T,a,g,.578,s*.31,.977,.006,.12,.06,col(live?'#a9bcc8':'#2a2f33'));}
  /* the forks raked back from the front axle to the head; the clip-on bars low on them and the top yoke over them, turned
     with the front about the head */
  bikeForks(T,a,g,.7,.31,.5,.96,steel);
  {const d=bikeSteer(t);
   for(const s of [-1,1])rod(T,a,g,bikeTurn([.48,s*.1,.9],.5,d),bikeTurn([.42,s*.34,.86],.5,d),.035,dark);
   const [yx,yy]=bikeTurn([.5,0,0],.5,d);const [wx,wy]=K.toWorld(T,yx,yy,a);K.box(wx,wy,g+.95,.12,.26,.03,K.quatYaw(a+d),steel);}
  /* the swingarm back to the rear axle, the tail lamp */
  for(const s of [-1,1])rod(T,a,g,[-.12,s*.11,.42],[-.7,s*.11,.31],.07,dark);
  if(live&&GL.tailGlass)GL.tailGlass(T,a,g,-1.03,0,.9);
  {const k=live&&GL.tailPaint?GL.tailPaint(t):0,[lx,ly]=K.toWorld(T,-.99,0,a);K.glow(lx,ly,g+.9,k?.1+.05*k:.035,col(live?(k?'#ff2a1c':'#b8221d'):'#3a1f1e'),1);}
  return{side:.2,hz:.4,panelX:-.6,panelZ:.86};
 },
 /* (a motorcycle has no turret) */
 turret(){return{none:true};}
};
LOOK.trailbike={
 noHatches:true,seeIn:true,
 hull(t     ,cls     ,T     ,a     ,g     ,live     ,hc     ){
  const dark=col(live?'#25271f':'#282a24'),steel=STEEL(live),glass=col(live?'#2a3a46aa':'#1d2124');
  /* a tall thin frame, the single's barrel and its high pipe */
  box(T,a,g,.08,0,.38,.42,.28,.4,dark);rod(T,a,g,[.25,0,.45],[.12,0,.85],.12,steel);
  for(const s of [-1,1])rod(T,a,g,[.52,s*.08,1.02],[-.15,s*.12,.7],.05,steel);
  rod(T,a,g,[.15,.1,.4],[-.2,.17,.75],.06,steel);rod(T,a,g,[-.2,.17,.75],[-.62,.17,.8],.1,col('#4a4c46'));
  /* the tank, the long flat seat, the rack and its panniers */
  solid(T,a,g,[[.42,[[.12,.78],[.15,.95],[.1,1.04]]],[.0,[[.14,.76],[.16,.96],[.1,1.02]]]],hc);
  box(T,a,g,-.32,0,.88,.66,.25,.08,dark);box(T,a,g,-.8,0,.92,.32,.3,.04,steel);
  for(const s of [-1,1])box(T,a,g,-.78,s*.26,.6,.36,.14,.3,shade(hc,.8));
  /* the lamp and its small screen, the wide bars, the long forks */
  if(GL.headGlass)GL.headGlass(T,a,g,.79,0,.98);
  {const [lx,ly]=K.toWorld(T,.72,0,a);K.glow(lx,ly,g+.98,.06,col(live?'#e6e9d8':'#3a3f3a'),1);}
  box(T,a,g,.66,0,.92,.1,.24,.2,hc);pane(T,a,g,.64,0,1.12,.18,.26,.025,glass,-1.0);
  bikeForks(T,a,g,.74,.34,.55,1.08,steel);
  /* the wide bars and the round clock on them, turned with the front about the head */
  {const d=bikeSteer(t);rod(T,a,g,bikeTurn([.5,-.42,1.14],.55,d),bikeTurn([.5,.42,1.14],.55,d),.03,dark);
   const [cx,cy]=bikeTurn([.56,0,0],.55,d);const [wx,wy]=K.toWorld(T,cx,cy,a);K.box(wx,wy,g+1.1,.06,.1,.06,K.quatYaw(a+d),dark);}
  for(const s of [-1,1])rod(T,a,g,[-.1,s*.11,.45],[-.74,s*.11,.34],.06,dark);
  if(live&&GL.tailGlass)GL.tailGlass(T,a,g,-1.02,0,.88);
  {const k=live&&GL.tailPaint?GL.tailPaint(t):0,[lx,ly]=K.toWorld(T,-.98,0,a);K.glow(lx,ly,g+.88,k?.1+.05*k:.03,col(live?(k?'#ff2a1c':'#b8221d'):'#3a1f1e'),1);}
  return{side:.2,hz:.45,panelX:-.6,panelZ:.95};
 },
 /* (a motorcycle has no turret) */
 turret(){return{none:true};}
};

})();
