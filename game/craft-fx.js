/* GENERATED from src/craft-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Pristan 7.10 — river craft drawn (craft-fx.js): what craft.js decided, as it looks. Read-only: nothing here changes the
   battle; what it keeps (where each craft was before the last step, its wake's trail) is its own.

     THE CRAFT       From the description the battle hits (craft.js TYPES), in the craft's own frame, where it is drawn
                     between the steps (draw-tween.js's rule), rolled by its list and the river, its bow lifting as it
                     gets up on the plane: the CRRC's tubes chamber by chamber (a chamber that has lost its air sags
                     thin and low; swamped, she lies awash), its floor, transom, outboard and tiller; the SOC-R's hull,
                     console, plates and guns laid where its gunners lay them; the launch's hull, wheelhouse, mast,
                     searchlight and the DShK behind its shield; the skiff's planks and oars; a tow line, sagging.
     THE MEN         Each in his seat as a pose of the figure's seventeen joints (ragdoll.js), drawn as the field draws
                     a man (GL.api figure): raiders sat on the tubes, the ones with paddles pulling in time, a man firing
                     from his seat with his weapon in his shoulder laid on what he fires at; the boat keeper kneeling at
                     the bow; the coxswain with the tiller; gunners and helmsmen standing; a dead man slumped where he
                     sat. Page files write no posture: the pose is made here, from the seat.
     THE WATER       Its wake, drawn here (water.js draws wakes for landing craft and sim.boats only): the churned
                     trail it leaves and the two arms of the V spreading behind it at speed, foam at its bow, all
                     fading; and for a barge holed under the waterline, the river pouring in at the hole, the water
                     rising in its holds, the river climbing her sides as she settles and lists (her low side under
                     first, then her deck awash from that side), and the column a charge throws up.
     THE LIGHT       The launch's searchlight: the beam out to where it lands, the pool it makes there.
     THE OTHER SIDE  In a Pristan battle its craft are drawn when our side has seen them in the last second and a half
                     (as 3.9 has their men), or with V (the truth).

   When a barge goes down (craft.js changes its deck once: sim.duelGround), the squares over it are built again. */
(function(){
'use strict';
if(typeof document==='undefined'||typeof appendTacticalEntries!=='function')return;
const G=()=>window.CinderGL&&window.CinderGL.active&&window.CinderGL.api?window.CinderGL.api:null;
const RGBA=(r     ,g     ,b     ,a     )=>window.CinderGLCore.rgba(r,g,b,a);
const RCM=()=>CinderSim.Simulation.riverCraftModel;
const on=()=>typeof sim!=='undefined'&&!!sim&&((sim.riverCraft&&sim.riverCraft.length)||(sim.rcHulls&&sim.rcHulls.length)||sim.duelGroundSerial);
const TAU=Math.PI*2,wrapA=(a     )=>{a=(a+Math.PI)%TAU;if(a<0)a+=TAU;return a-Math.PI;};
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));

/* ---- where a craft is drawn: between the steps, never across a jump (draw-tween.js's rule, kept here for craft) ------- */
const KEPT=new WeakMap();
const rec=(c     )=>{let r=KEPT.get(c);if(!r){r={px:c.x,py:c.y,pa:c.angle,cx:c.x,cy:c.y,ca:c.angle,bt:-1,at:-1,trail:[],sp:0};KEPT.set(c,r);}return r;};
const TW=window.CinderTween;
if(TW&&typeof TW.before==='function'&&typeof TW.after==='function'){
 const before=TW.before,after=TW.after;
 TW.before=function(s     ){if(s&&s.riverCraft)for(const c of s.riverCraft){const r=rec(c);r.px=c.x;r.py=c.y;r.pa=c.angle;r.bt=s.tick;}return before.call(this,s);};
 TW.after=function(s     ){const out=after.call(this,s);if(s&&s.riverCraft)for(const c of s.riverCraft){const r=rec(c);r.cx=c.x;r.cy=c.y;r.ca=c.angle;r.at=s.tick;trailOf(s,c,r);}return out;};
}
/* the wake's trail: where it has been, a point every metre and a half it moves, for 30 s */
function trailOf(s     ,c     ,r     ){
 const T=r.trail,last=T[T.length-1],v=Math.hypot(c.vx||0,c.vy||0);r.sp=v;
 if(c.state==='SUNK'||c.state==='GONE'){T.length=0;return;}
 if(!last||Math.hypot(c.x-last.x,c.y-last.y)>1.5)T.push({x:c.x,y:c.y,a:c.angle,t:s.time,v,w:c.T.beam});
 while(T.length&&(s.time-T[0].t>30||T.length>90))T.shift();
}
function drawn(c     ){
 const r=KEPT.get(c);
 if(!r||!TW||!TW.valid||r.at!==sim.tick||r.bt!==r.at-1||Math.hypot(r.cx-r.px,r.cy-r.py)>8)return{x:c.x,y:c.y,a:c.angle};
 const k=TW.alpha;return{x:r.px+(r.cx-r.px)*k,y:r.py+(r.cy-r.py)*k,a:r.pa+wrapA(r.ca-r.pa)*k};
}
const clock=()=>TW&&TW.valid?TW.time:sim.time;

/* ---- the craft's frame drawn: heading, list, trim and the river's roll ---------------------------------------------- */
function poseOf(c     ,t     ){
 const d=drawn(c),R=RCM(),v=Math.hypot(c.vx||0,c.vy||0),T=c.T;
 const planing=c.kind==='crrc'||c.kind==='socr';
 /* the list is the battle's (+ to starboard, down); about +x, a positive roll lifts the starboard side, so it is turned */
 const bob=.025*Math.sin(t*1.3+c.serial*1.7),roll=-(c.list||0)+.02*Math.sin(t*.9+c.serial)+(c.state==='SUNK'?.12:0);
 const pitch=(planing?.065*clamp((v-2)/5,0,1)-.025*clamp((v-9)/8,0,1):.01*clamp(v/5,0,1))+.012*Math.sin(t*1.1+c.serial*.7);
 const P     ={x:d.x,y:d.y,a:d.a,z:R.baseZ(c)+bob,ca:Math.cos(d.a),sa:Math.sin(d.a),cr:Math.cos(roll),sr:Math.sin(roll),cp:Math.cos(pitch),sp:Math.sin(pitch)};
 /* the same turn as W below, for the boxes: the heading about z, then -pitch about y, then the roll about x */
 P.q=qmul(qmul([0,0,Math.sin(d.a/2),Math.cos(d.a/2)],[0,Math.sin(-pitch/2),0,Math.cos(-pitch/2)]),[Math.sin(roll/2),0,0,Math.cos(roll/2)]);
 return P;
}
function qmul(a     ,b     ){return[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];}
/* local [x forward, y starboard, z up] to the world: roll about x, pitch about y (bow up), the heading, then where it is */
function W(P     ,x     ,y     ,z     ){
 const y1=y*P.cr-z*P.sr,z1=y*P.sr+z*P.cr;
 const x2=x*P.cp-z1*P.sp,z2=x*P.sp+z1*P.cp;
 return[P.x+x2*P.ca-y1*P.sa,P.y+x2*P.sa+y1*P.ca,P.z+z2];
}
const WL=(P     ,l     )=>W(P,l[0],l[1],l[2]);
/* a box in the frame: turned about its middle with the craft (the instanced box stands on its base, its middle half its
   height up) */
function box(A     ,P     ,x0     ,x1     ,y0     ,y1     ,z0     ,z1     ,col     ){
 const c=W(P,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);A.boxI(c[0],c[1],c[2]-(z1-z0)/2,x1-x0,y1-y0,z1-z0,P.q,col);
}
const seg=(A     ,P     ,a     ,b     ,w     ,col     ,flags      )=>{const p=WL(P,a),q=WL(P,b);A.seg(p[0],p[1],p[2],q[0],q[1],q[2],w,1,col,flags==null?(A.SEG_ROUND|A.SEG_SHADED):flags);};
function quad(A     ,P     ,a     ,b     ,c     ,d     ,col     ){const pa=WL(P,a),pb=WL(P,b),pc=WL(P,c),pd=WL(P,d);A.tri(pa,pb,pc,col,0);A.tri(pa,pc,pd,col,0);}

/* ---- hulls ------------------------------------------------------------------------------------------------------------ */
/* A hull from its plan: the gunwale's half-breadths along it (stern to bow, the bow last at the centre line), the gunwale's
   height, the chine's height and inset, the keel's depth. Sides, bottom and transom, each side's panels. */
function hullShell(A     ,P     ,plan     ,col     ,dark     ,deckCol     ){
 const {pts,gz,cz,cin,kz}=plan,n=pts.length;
 for(const s of [-1,1]){
  for(let i=0;i<n-1;i++){
   const [ax,ay]=pts[i],[bx,by]=pts[i+1];
   quad(A,P,[ax,s*ay,gz],[bx,s*by,gz],[bx,s*Math.max(0,by-cin),cz],[ax,s*Math.max(0,ay-cin),cz],col);
   quad(A,P,[ax,s*Math.max(0,ay-cin),cz],[bx,s*Math.max(0,by-cin),cz],[bx,0,kz],[ax,0,kz],dark);
  }
 }
 const [sx,sy]=pts[0];
 quad(A,P,[sx,-sy,gz],[sx,sy,gz],[sx,Math.max(0,sy-cin),cz],[sx,-Math.max(0,sy-cin),cz],dark);
 if(deckCol!=null){for(let i=0;i<n-1;i++){const [ax,ay]=pts[i],[bx,by]=pts[i+1],z=plan.dz??gz-.35;quad(A,P,[ax,-ay+.05,z],[bx,-by+.05,z],[bx,by-.05,z],[ax,ay-.05,z],deckCol);}}
}
const COL     ={};
function cols(A     ){
 if(COL.ok)return COL;
 Object.assign(COL,{ok:true,tube:A.col('#3b4246'),tubeSoft:A.col('#33393c'),floor:A.col('#25292b'),eng:A.col('#1d2022'),cowl:A.col('#2b2f31'),fuel:A.col('#2f3a33'),
  soc:A.col('#535b52'),socDark:A.col('#30352f'),socDeck:A.col('#3f463e'),plate:A.col('#454c45'),gun:A.col('#1b1d1c'),
  pat:A.col('#5d6469'),patDark:A.col('#2d3236'),house:A.col('#7d8488'),glass:A.col('#1f2a30'),patDeck:A.col('#4a4f50'),
  wood:A.col('#6d5639'),woodDark:A.col('#4a3a27'),oar:A.col('#8a7350'),paddle:A.col('#2a2d2b'),lamp:A.col('#c9c7bb')});
 return COL;
}
function drawCRRC(A     ,P     ,c     ,C     ){
 const ch     ={};for(const q of c.chambers||[])ch[q.name]=q;
 const awash=c.state==='SUNK';
 /* the tubes, a chamber at a time: soft as it loses its air */
 const tube=(name     ,a     ,b     )=>{const q=ch[name],air=awash?.15:q?q.air:1,r=.23*(.45+.55*air),dz=-(1-air)*.13;seg(A,P,[a[0],a[1],a[2]+dz],[b[0],b[1],b[2]+dz],r*2,air<.6?C.tubeSoft:C.tube);};
 for(const s of [-1,1]){
  const k=s<0?'tP':'tS',y=.72*s;
  tube(k+'0',[-2.3,y,.11],[-.9,y,.11]);tube(k+'1',[-.9,y,.11],[.55,y,.11]);tube(k+'2',[.55,y,.11],[1.55,y,.12]);
  tube(k+'2',[1.55,y,.12],[2.22,.16*s,.24]);
 }
 tube('bow',[2.2,-.16,.25],[2.2,.16,.25]);
 /* floor, transom, fuel */
 quad(A,P,[-2.2,-.5,-.04],[1.8,-.5,-.04],[1.8,.5,-.04],[-2.2,.5,-.04],C.floor);
 box(A,P,-2.36,-2.26,-.5,.5,-.15,.3,C.floor);
 if(!awash)box(A,P,-2.05,-1.6,-.3,.3,-.04,.12,C.fuel);
 /* the outboard: cowling, the leg into the water, the tiller forward */
 if(!awash){
  box(A,P,-2.72,-2.34,-.19,.19,.28,.72,c.engineOut?C.eng:C.cowl);
  seg(A,P,[-2.5,0,.3],[-2.5,0,-.45],.13,C.eng);
  seg(A,P,[-2.4,0,.55],[-1.8,.28,.62],.04,C.eng);
 }
}
const SOC_PLAN={pts:[[-5,1.3],[-2,1.36],[1.5,1.34],[2.8,1.2],[3.9,.85],[4.7,.35],[5,0]],gz:.75,cz:-.15,cin:.12,kz:-.6,dz:.35};
function drawSOCR(A     ,P     ,c     ,C     ,t     ){
 hullShell(A,P,SOC_PLAN,C.soc,C.socDark,C.socDeck);
 /* the console and its plates; the gunners' shields; the engine hatches aft */
 box(A,P,-.2,.65,-.55,.55,.35,1.45,C.plate);box(A,P,.5,.62,-.55,.55,1.45,1.75,C.glass);
 box(A,P,3.35,3.45,-.55,.55,.75,1.55,C.plate);
 box(A,P,-1.2,-.6,-1.38,-1.3,.75,1.45,C.plate);box(A,P,-1.2,-.6,1.3,1.38,.75,1.45,C.plate);
 box(A,P,-4.7,-2.8,-1.05,1.05,.35,.6,C.socDark);
 /* the guns, laid as the battle lays them */
 const T=c.T;
 c.guns.forEach((g     ,i     )=>{const m=T.guns[i],a=m.at,lay=g.target!=null?g.lay:m.bearing,dx=Math.cos(lay),dy=Math.sin(lay);
  const len=m.gun==='m2'?1.6:m.gun==='m134x2'?.95:1.1,w=m.gun==='m2'?.07:.05;
  seg(A,P,[a[0],a[1],a[2]-.5],[a[0],a[1],a[2]-.08],.1,C.gun);
  if(m.gun==='m134x2')for(const o of [-.12,.12])seg(A,P,[a[0]-dx*.25-dy*o,a[1]-dy*.25+dx*o,a[2]],[a[0]+dx*len-dy*o,a[1]+dy*len+dx*o,a[2]],w,C.gun);
  else seg(A,P,[a[0]-dx*.35,a[1]-dy*.35,a[2]],[a[0]+dx*len,a[1]+dy*len,a[2]],w,C.gun);});
}
const PAT_PLAN={pts:[[-6,1.5],[-3,1.6],[1.5,1.6],[3.5,1.35],[5,.8],[5.8,.3],[6.1,0]],gz:1,cz:-.25,cin:.18,kz:-.9,dz:.85};
function drawPatrol(A     ,P     ,c     ,C     ){
 hullShell(A,P,PAT_PLAN,C.pat,C.patDark,C.patDeck);
 box(A,P,-1.5,1.5,-1.1,1.1,1,3,C.house);box(A,P,1.45,1.55,-1,1,2,2.7,C.glass);box(A,P,-1.4,1.4,-1.12,-1.08,2.05,2.6,C.glass);box(A,P,-1.4,1.4,1.08,1.12,2.05,2.6,C.glass);
 seg(A,P,[-.9,0,3],[-.9,0,5.2],.07,C.patDark);
 /* the lamp on the wheelhouse roof, and the DShK behind its shield on the foredeck */
 const l=c.light,T=c.T,lt=T.light;
 /* (By their own light 7.422) the lamp itself (lamp-shapes.ts), turned as the battle has it, its yoke on the roof */
 const LD=(window.CinderGL       ).lampDraw,BMo=(CinderSim.Simulation       ).beamModel;
 if(lt&&LD&&LD.on&&BMo&&BMo.on&&!(l&&l.broken)){const b=l?l.bearing:0,k=RCM().lampAhead||0,o=W(P,lt.at[0]+Math.cos(b)*k,lt.at[1]+Math.sin(b)*k,lt.at[2]);LD.mount('kit:boat',o[0],o[1],o[2],P.a+b,l&&l.on?Math.atan2(.8-lt.at[2],l.far>5?l.far:160):0);}
 else if(lt){const b=l?l.bearing:0;box(A,P,-.22,.22,-.22,.22,3,3.2,C.patDark);seg(A,P,[lt.at[0]-Math.cos(b)*.15,lt.at[1]-Math.sin(b)*.15,lt.at[2]],[lt.at[0]+Math.cos(b)*.2,lt.at[1]+Math.sin(b)*.2,lt.at[2]],.34,l&&l.broken?C.patDark:C.lamp);}
 const g=c.guns[0],m=T.guns[0];
 if(g&&m){const a=m.at,lay=g.target!=null?g.lay:m.bearing,dx=Math.cos(lay),dy=Math.sin(lay);
  seg(A,P,[a[0],a[1],1],[a[0],a[1],a[2]-.1],.12,C.patDark);
  seg(A,P,[a[0]-dx*.4,a[1]-dy*.4,a[2]],[a[0]+dx*1.5,a[1]+dy*1.5,a[2]],.07,C.gun);
  const sx=a[0]+dx*.35,sy=a[1]+dy*.35;quad(A,P,[sx-dy*.45,sy+dx*.45,a[2]-.45],[sx+dy*.45,sy-dx*.45,a[2]-.45],[sx+dy*.45,sy-dx*.45,a[2]+.4],[sx-dy*.45,sy+dx*.45,a[2]+.4],C.patDark);}
}
const SKIFF_PLAN={pts:[[-2.1,.55],[-1,.68],[.5,.66],[1.5,.42],[2.1,0]],gz:.35,cz:-.05,cin:.18,kz:-.2};
function drawSkiff(A     ,P     ,c     ,C     ,t     ){
 hullShell(A,P,SKIFF_PLAN,C.wood,C.woodDark,null);
 box(A,P,-.15,.15,-.62,.62,.12,.18,C.woodDark);
 /* the oars, pulling while it is rowed */
 const row=c.throttle==='paddle'&&Math.abs(c.u||0)>.05,ph=row?(t*.8+c.serial*.3)%1:.2,sw=row?Math.sin(ph*TAU)*.5:.15;
 for(const s of [-1,1])seg(A,P,[.2,s*.4,.42],[.2-sw*1.2,s*2.3,row&&ph<.5?-.1:.15],.05,C.oar);
}

/* ---- the men in their seats ------------------------------------------------------------------------------------------- */
const LP=new Float64Array(51),WP=new Float32Array(51),JN={pelvis:0,chest:1,head:2,lSh:3,lEl:4,lHa:5,rSh:6,rEl:7,rHa:8,lHi:9,lKn:10,lFo:11,rHi:12,rKn:13,rFo:14,butt:15,muzzle:16};
const set=(j     ,x     ,y     ,z     )=>{LP[j*3]=x;LP[j*3+1]=y;LP[j*3+2]=z;};
const gunLen=(u     )=>{const R=window.CinderRagdoll;return R&&R.gunOf?R.gunOf(u.weapon,u.weaponId).len||.9:.9;};
/* A man sat on a tube or a bench, facing `f` (in the craft's frame), his feet on the floor at `floor`; paddling on side
   `pad` at stroke phase `ph` if he paddles; firing along `aim` (a bearing in the craft's frame) if he fires from his
   seat (craft.js paxFire); slumped if dead. The joints in the craft's frame (LP). The paddle's grip and blade come back
   for drawing it. */
function sitPose(st     ,u     ,f     ,floor     ,pad     ,ph     ,dead     ,aim     ){
 const k=1,cf=Math.cos(f),sf=Math.sin(f),lx=sf,ly=-cf;   // forward and his left in the frame ((Right-handed) its y to starboard, his left -y facing forward)
 const sx=st.x,sy=st.y,hz=st.z+.08;
 const at=(fw     ,l     ,z     ,j     )=>set(j,sx+cf*fw+lx*l,sy+sf*fw+ly*l,z);
 /* his feet inboard of a tube, ahead of a bench */
 const ib=Math.abs(st.y)>.6&&f===0?-Math.sign(st.y):0;
 at(-.03,0,hz+.04,JN.pelvis);at(0,.1*k,hz,JN.lHi);at(0,-.1*k,hz,JN.rHi);
 const kz=floor+.43,kx=.36;
 set(JN.lKn,sx+cf*kx+lx*.13+0,sy+sf*kx+ly*.13+ib*.12,kz);set(JN.rKn,sx+cf*kx-lx*.13,sy+sf*kx-ly*.13+ib*.12,kz);
 set(JN.lFo,sx+cf*(kx+.08)+lx*.15,sy+sf*(kx+.08)+ly*.15+ib*.3,floor+.03);set(JN.rFo,sx+cf*(kx+.08)-lx*.15,sy+sf*(kx+.08)-ly*.15+ib*.3,floor+.03);
 const pull=pad?(ph<.55?ph/.55:1-(ph-.55)/.45):0,lean=pad?.06+.1*Math.sin(pull*Math.PI):0;
 const cu=dead?.32:.04+lean,cz=dead?hz+.38:hz+.47*k;
 at(cu,0,cz,JN.chest);at(cu-.01,.19*k,cz-.03,JN.lSh);at(cu-.01,-.19*k,cz-.03,JN.rSh);
 at(dead?.42:cu+.05,0,dead?cz+.05:cz+.28,JN.head);
 let grip=null,blade=null;
 if(pad&&!dead){
  /* the stroke: the blade in at the catch ahead of him, pulled aft through the water, out and forward again */
  const fwb=.55-1.05*pull,up=ph<.55?0:Math.sin((ph-.55)/.45*Math.PI)*.18,o=pad;
  blade=[sx+fwb,sy+o*.55,(ph<.55?-.25:.08)+up];
  grip=[sx+fwb+.12,sy+o*.08,hz+.62+up*.5];
  const lo=[blade[0]+(grip[0]-blade[0])*.55,blade[1]+(grip[1]-blade[1])*.55,blade[2]+(grip[2]-blade[2])*.55];
  /* his outboard hand low on the shaft, the other on the grip */
  const outL=o*ly>0;
  set(outL?JN.lHa:JN.rHa,lo[0],lo[1],lo[2]);set(outL?JN.rHa:JN.lHa,grip[0],grip[1],grip[2]);
  /* the weapon slung across his back */
  at(-.16,.16,hz+.62,JN.butt);at(-.2,-.2,hz+.05,JN.muzzle);
 }else if(aim!=null&&!dead){
  /* the weapon in his shoulder, laid along what he fires at, his cheek on the stock */
  const gl=gunLen(u),dx=Math.cos(aim),dy=Math.sin(aim),s=JN.rSh*3,bx=LP[s]+dx*.04,by=LP[s+1]+dy*.04,bz=LP[s+2]+.03;
  set(JN.butt,bx,by,bz);set(JN.muzzle,bx+dx*gl,by+dy*gl,bz+.05);
  set(JN.rHa,bx+dx*.22,by+dy*.22,bz-.02);set(JN.lHa,bx+dx*.5,by+dy*.5,bz+.01);
  set(JN.head,LP[s]+dx*.02-(LP[s]-LP[JN.chest*3])*.3,LP[s+1]+dy*.02-(LP[s+1]-LP[JN.chest*3+1])*.3,bz+.2);
 }else{
  /* the weapon across his lap, its muzzle out and forward; or down by him, dead */
  const gl=gunLen(u),ox=dead?.3:.62,oy=st.y>=0?.45:-.45,ol=Math.hypot(ox,oy),dx=ox/ol,dy=oy/ol;
  const bx=sx+cf*.02,by=sy+sf*.02-oy*.15,bz=hz+.22;
  set(JN.butt,bx,by,bz);set(JN.muzzle,bx+dx*gl,by+dy*gl,bz+(dead?-.2:.08));
  set(JN.rHa,bx+dx*.25,by+dy*.25,bz+.03);set(JN.lHa,bx+dx*.55,by+dy*.55,bz+(dead?-.08:.05));
 }
 for(const [sh,el,ha] of [[JN.lSh,JN.lEl,JN.lHa],[JN.rSh,JN.rEl,JN.rHa]]){
  const j=el*3,a=sh*3,b=ha*3,side=sh===JN.lSh?1:-1;
  LP[j]=(LP[a]+LP[b])/2+lx*side*.07;LP[j+1]=(LP[a+1]+LP[b+1])/2+ly*side*.07;LP[j+2]=(LP[a+2]+LP[b+2])/2-.1;
 }
 return{grip,blade};
}
function toWorldPose(P     ){for(let j=0;j<17;j++){const w=W(P,LP[j*3],LP[j*3+1],LP[j*3+2]);WP[j*3]=w[0];WP[j*3+1]=w[1];WP[j*3+2]=w[2];}return WP;}
/* standing or kneeling crew: the field's own living pose, on the deck, facing his work */
function livingAt(u     ,P     ,st     ,face     ,posture     ,weapon     ){
 const R=window.CinderRagdoll;if(!R||!R.livingPose)return null;
 const w=W(P,st.x,st.y,st.z-(posture==='stand'?.02:0));
 R.livingPose(WP,{x:w[0],y:w[1],g:w[2],facing:face,posture,moving:false,weapon,weaponId:weapon?u.weaponId:null,headYaw:face});
 return WP;
}
/* the floor a sitting man's feet are on, in the craft's frame */
const FLOOR     ={crrc:-.04,socr:.35,patrol:.85,rowing:-.1};
const NOGUN=new WeakMap();
/* what a man aboard is firing at, as a bearing in the craft's frame, while he fires from his seat (craft.js paxFire) */
function aimOf(c     ,st     ,P     ){
 const F=st.fire;if(!F||F.target==null||!(st.firingUntil>sim.time))return null;
 const q=F.craft?sim.rcById(F.target):sim.unitById(F.target);if(!q)return null;
 return wrapA(Math.atan2(q.y-P.y,q.x-P.x)-P.a);
}
/* Over a Proxy of the man, not the man himself: a live object made a prototype is given a layout of its own by the
   engine for good (cry.ts standIn, test-layout-7402, found 2026-12-20). Reads go through to him as before. */
const unarmed=(u     )=>{let p=NOGUN.get(u);if(!p){p=Object.create(new Proxy(u,{}));p.weapon=null;NOGUN.set(u,p);}return p;};
function drawMen(A     ,P     ,c     ,t     ,C     ){
 const paddling=c.throttle==='paddle'&&Math.abs(c.u||0)>.05&&c.state!=='SUNK';
 c.seats.forEach((st     ,i     )=>{
  if(st.id==null)return;
  const u=sim.unitById(st.id);if(!u||!A.figure)return;
  const dead=!!u.dead||!!u.incapacitated;
  let p=null,face=P.a,who=u,head=null;
  const am=dead||st.role==='gun'||st.role==='light'||st.role==='cox'?null:aimOf(c,st,P);
  if(st.pose==='stand'){
   const g=st.role==='gun'?(c.guns.findIndex((q     )=>(st.mounts||[]).includes(q.key)&&q.target!=null)):-1;
   face=P.a+(am!=null?am:g>=0?c.guns[g].lay:st.role==='light'&&c.light?c.light.bearing:0);
   who=st.role==='gun'?unarmed(u):u;
   p=livingAt(who,P,st,face,dead?'crouch':'stand',st.role==='gun'?null:u.weapon);
  }else if(st.pose==='kneel'){
   face=P.a+(am??0);
   p=livingAt(u,P,{x:st.x,y:st.y,z:st.z-.02},face,'crouch',u.weapon);
  }else{
   const f=c.kind==='socr'||c.kind==='patrol'?(st.y<0?-Math.PI/2:Math.PI/2):0;
   const pad=paddling&&st.paddle&&!dead&&am==null?st.paddle:0,ph=(t*.75+i*.07)%1;
   const r=sitPose(st,u,f,FLOOR[c.kind]??st.z-.4,pad,ph,dead,am);
   p=toWorldPose(P);face=P.a+f;if(am!=null)head=P.a+am;
   if(r.blade){seg(A,P,r.grip,r.blade,.035,C.paddle);const b=WL(P,r.blade);A.boxI(b[0],b[1],b[2]-.21,.06,.18,.42,P.q,C.paddle);}
  }
  if(p)A.figure(who,p,{dead,facing:face,headYaw:head??face,legYaw:face,onHim:false});
 });
}

/* ---- the water ---------------------------------------------------------------------------------------------------------- */
/* The wake: the churned trail behind it, the two arms of the V (about 19.5° each side of the track, Kelvin's angle) at
   speed, foam along its bow; soft flat puffs on the surface, fading as they age and spread. */
function drawWake(A     ,c     ,P     ,now     ){
 const r=KEPT.get(c);if(!r)return;
 const T=r.trail,lv=c.level+.04,tn=sim.time;
 for(let i=T.length-1;i>=0;i--){
  const q=T[i],age=tn-q.t;if(age>25)break;
  const v=q.v;if(v<.4)continue;
  const fade=clamp(1-age/(8+v*1.6),0,1);if(fade<=0)continue;
  const k=clamp(v/8,0,1),cx=Math.cos(q.a),sx=Math.sin(q.a),back=c.T.len/2;
  const x0=q.x-cx*back,y0=q.y-sx*back;
  /* the churned trail */
  A.particle(x0,y0,lv,(q.w*.45+age*.35)*(.6+k*.6),RGBA(232,236,238,.32*fade*(.4+k)),0,.18,0,i*1.7);
  /* the V's arms, out from the track by its spread over its age */
  if(v>2){const sp=Math.tan(.34)*age*Math.min(v,6)*.9+q.w*.5;for(const s of [-1,1])A.particle(x0-sx*sp*s,y0+cx*sp*s,lv,.5+age*.12,RGBA(225,230,232,.28*fade*k),0,.15,0,i*2.3+s);}
 }
 /* foam at the bow and the stern's churn while it is under way */
 const v=r.sp||0;
 if(v>1.2&&c.state!=='SUNK'){
  const b=W(P,c.T.len/2-.2,0,0);
  for(const s of [-1,1]){const p=W(P,c.T.len/2-.6,s*c.T.beam*.55,0);A.particle(p[0],p[1],lv+.05,.35+v*.05,RGBA(240,244,246,.35*clamp(v/6,0,1)),0,.3,0,s*3+now);}
  A.particle(b[0],b[1],lv+.05,.25+v*.04,RGBA(240,244,246,.3*clamp(v/6,0,1)),0,.4,0,now*2);
 }
 if(c.T.engine&&!c.engineOut&&c.throttle!=='drift'&&c.throttle!=='paddle'&&c.state!=='SUNK'){
  const s=W(P,-c.T.len/2-.4,0,0),k=c.throttle==='full'?1:c.throttle==='half'?.7:c.throttle==='slow'?.4:.2;
  A.particle(s[0],s[1],lv+.05,.5+k*.9,RGBA(236,240,242,.4*k),0,.25,0,now*3);
 }
}
/* The searchlight: a beam from the lamp to where it lands (the thing it is held on, or the water ahead of it at its dip
   of 2°, at most 400 m), widening as it goes; a glare at the lamp and a pool where it falls. */
function drawBeam(A     ,c     ,P     ){
 /* (By their own light 7.422) the lamp is among the battle's, and its beam drawn as every lamp's is: in the air, by the air (beams.ts, beam-air.ts) */
 {const S=window.CinderSim&&window.CinderSim.Simulation       ;if(S&&S.beamModel&&S.beamModel.on)return;}
 const l=c.light,lt=c.T.light;if(!l||!l.on||l.broken||!lt||c.state==='SUNK')return;
 const o=W(P,lt.at[0],lt.at[1],lt.at[2]),a=P.a+l.bearing,dx=Math.cos(a),dy=Math.sin(a);
 let len=Math.min(400,(o[2]-c.level)/Math.tan(.035)),ez=c.level+.1;
 const tgt=l.fix||(c.seesCraft.length?sim.rcById(c.seesCraft[0]):c.sees.length?sim.unitById(c.sees[0]):null);
 if(tgt){len=Math.min(400,Math.hypot(tgt.x-o[0],tgt.y-o[1]));ez=(tgt.T?RCM().baseZ(tgt)+1:sim.heightAt(tgt.x,tgt.y)+1);}
 const ex=o[0]+dx*len,ey=o[1]+dy*len,n=6;
 for(let i=0;i<n;i++){
  const f0=i/n,f1=(i+1)/n,w=2*Math.tan(lt.half)*len*(f0+f1)/2+.3;
  A.seg(o[0]+(ex-o[0])*f0,o[1]+(ey-o[1])*f0,o[2]+(ez-o[2])*f0,o[0]+(ex-o[0])*f1,o[1]+(ey-o[1])*f1,o[2]+(ez-o[2])*f1,w,1,RGBA(255,246,220,.07*(1-f0*.5)),A.SEG_GLOW);
 }
 A.glowParticle(o[0],o[1],o[2],.6,RGBA(255,250,235,.95),1);
 A.glowParticle(ex,ey,ez,Math.max(2,len*Math.tan(lt.half)*1.4),RGBA(255,246,225,.22),1);
}
/* How a hull lies as she floods, drawn on a hull that stands still: her deck and sides are the world's (static squares,
   changed once, when she goes down), so it is the river that is drawn moving against her. She settles by the water's
   weight (craft.js: draught over draught0) and lists toward the holed side (s.list, to 3°), and in her own frame the
   river climbs her sides by both: higher on the low side by half her beam times the list's sine, lower on the other.
   Her frame's lateral coordinate u runs across her (x for a hull lying along y), uc its middle, sg the low side. */
function hullFrame(s     ){
 const lat=s.along==='y'?[s.x0,s.x1]:[s.y0,s.y1],len=s.along==='y'?[s.y0,s.y1]:[s.x0,s.x1],uc=(lat[0]+lat[1])/2;
 const sg=Math.sign(s.list||0)||0,sinL=Math.sin(Math.abs(s.list||0)),rise=Math.max(0,(s.draught||0)-(s.draught0||0));
 return{lat,len,uc,sg,sinL,rise,P:(a     ,u     ,z     )=>s.along==='y'?[u,a,z]:[a,u,z],
  /* the river's line on her at u, as she lies (and, for the water in her holds, its own level's tilt) */
  zw:(u     )=>s.level+rise+sinL*(sg<0?uc-u:sg>0?u-uc:0),tilt:(u     )=>sinL*(sg<0?uc-u:sg>0?u-uc:0)};
}
/* The river up her sides and ends, from its drawn surface to its line on her (no higher than her deck), a hand's breadth
   out from her plating; and once her low edge is under, the water over her deck as far in as it reaches, foam where it
   meets the dry deck. A barge's list, computed since Build A and never drawn: her low side going under first is what it
   is for. */
function drawSettling(A     ,s     ,now     ){
 if(s.goneAt!=null||!(s.water>0))return;
 const F=hullFrame(s),{lat,len,P,zw}=F,o=.06,top=s.deck+.04,col=RGBA(38,50,48,.72),lv=s.level+.02;
 const band=(a0     ,a1     ,u0     ,u1     ,out     )=>{
  /* a strip of her side between (a0,u0) and (a1,u1), sampled so a sloping line is followed; `out` the way off her */
  const n=u0===u1?1:6;
  for(let i=0;i<n;i++){
   const f0=i/n,f1=(i+1)/n,ua=u0+(u1-u0)*f0,ub=u0+(u1-u0)*f1,aa=a0+(a1-a0)*f0,ab=a0+(a1-a0)*f1;
   const za=Math.min(zw(ua),top),zb=Math.min(zw(ub),top);
   if(za<=lv+.01&&zb<=lv+.01)continue;
   const p0=P(aa+out[0],ua+out[1],lv),p1=P(ab+out[0],ub+out[1],lv),p2=P(ab+out[0],ub+out[1],Math.max(lv,zb)),p3=P(aa+out[0],ua+out[1],Math.max(lv,za));
   A.tri(p0,p1,p2,col,0);A.tri(p0,p2,p3,col,0);
  }
 };
 band(len[0],len[1],lat[0],lat[0],[0,-o]);band(len[0],len[1],lat[1],lat[1],[0,o]);
 band(len[0],len[0],lat[0],lat[1],[-o,0]);band(len[1],len[1],lat[0],lat[1],[o,0]);
 /* awash: her low edge under; the water over her deck to where its line meets the deck */
 if(F.sg){
  const u0=F.sg<0?lat[0]:lat[1],ze=zw(u0);
  if(ze>s.deck+.01){
   const reach=Math.min(lat[1]-lat[0],(ze-s.deck)/Math.max(1e-4,F.sinL)),u1=u0-F.sg*reach,wc=RGBA(42,56,54,.78);
   const p0=P(len[0],u0,ze+.02),p1=P(len[1],u0,ze+.02),p2=P(len[1],u1,s.deck+.03),p3=P(len[0],u1,s.deck+.03);
   A.tri(p0,p1,p2,wc,0);A.tri(p0,p2,p3,wc,0);
   for(let k=0;k<10;k++){const a=len[0]+(len[1]-len[0])*((k+.5)/10)+Math.sin(now*1.7+k)*.6,p=P(a,u1,s.deck+.06);
    A.particle(p[0],p[1],p[2],.5+.3*Math.sin(now*2.3+k*1.9),RGBA(226,232,232,.3),0,.2,0,k*2.1+now);}
  }
 }
}
/* A barge holed: the river pouring in at each hole, the water rising in its holds; the column the charge threw up. */
function drawHulls(A     ,now     ){
 for(const s of sim.rcHulls||[]){
  if(s.goneAt!=null&&sim.time-s.goneAt>30)continue;
  drawSettling(A,s,now);
  const F=hullFrame(s);
  for(const q of s.comps){
   if(!q.holes.length)continue;
   const inside=q.water/(q.len*s.B*s.perm),keel=s.deck-s.depth,z=keel+inside;
   /* the water in the hold, where it is above the hold's floor: level in the world, so in her frame deeper on her low
      side by her list */
   if(z>keel+.05&&s.goneAt==null){
    const a=q.a+.6,b=q.b-.6,c0=s.along==='x'?s.y0+1:s.x0+1,c1=s.along==='x'?s.y1-1:s.x1-1;
    const z0=Math.min(s.deck,z+F.tilt(c0)),z1=Math.min(s.deck,z+F.tilt(c1));
    const p=[F.P(a,c0,z0),F.P(b,c0,z0),F.P(b,c1,z1),F.P(a,c1,z1)];
    const col=RGBA(40,52,48,.55);
    A.tri(p[0],p[1],p[2],col,0);A.tri(p[0],p[2],p[3],col,0);
   }
   for(const h of q.holes){
    const ch=(sim.hullCharges||[]).find((c     )=>c.id===h.charge);if(!ch)continue;
    const head=s.draught-Math.max(h.z,inside);if(head<=0||s.goneAt!=null)continue;
    /* where the river stands on her at the hole's side */
    const zs=F.zw(s.along==='x'?ch.y:ch.x)+.05;
    for(let k=0;k<3;k++){const t=(now*1.3+k/3)%1;A.particle(ch.x+(s.along==='x'?(k-1)*.4:-ch.side*t*.8),ch.y+(s.along==='x'?-ch.side*t*.8:(k-1)*.4),zs,.4+t*.8,RGBA(225,232,232,.35*(1-t)*clamp(head,0,1)),0,.25,0,k+now);}
   }
  }
 }
 for(const ch of sim.hullCharges||[]){
  /* placed: a dark block on the plate at the waterline; gone off: a column of water for a few seconds */
  const hs=(sim.rcHulls||[]).find((s     )=>s.id===ch.hull);if(!hs)continue;
  if(!ch.done){A.boxI(ch.x,ch.y,hs.level-.25,.35,.35,.3,[0,0,0,1],A.col('#1c1f1d'));continue;}
  const age=sim.time-ch.firedAt;if(age>6)continue;
  const lv=hs.level;
  for(let k=0;k<14;k++){const t=clamp(age/2.5,0,1),h=(k/14)*(3+ch.kg*1.5)*Math.sin(t*Math.PI*.9+.2),spread=1+t*2+k*.08;
   A.particle(ch.x+Math.cos(k*2.4)*spread*.4,ch.y+Math.sin(k*2.4)*spread*.4,lv+h,1+t*2,RGBA(220,226,226,.55*(1-age/6)),0,1,0,k*1.3);}
 }
}

/* ---- the other side's craft: drawn as our side knows them ------------------------------------------------------------- */
function shown(c     ){
 if(c.team===0||typeof debug!=='undefined'&&debug)return true;
 if(sim.scenario!=='pristan')return true;
 const s=c.seenBy&&c.seenBy[0];return!!(s&&sim.time-s.t<1.5);
}

/* ---- per frame -------------------------------------------------------------------------------------------------------- */
let lastSerial=0,lastSim     =null;
function rebuildSunk(){
 /* a barge gone down changed its deck once: the squares over it are built again (Headroom 7.9's statics.touch) */
 if(lastSim!==sim){lastSim=sim;lastSerial=sim.duelGroundSerial||0;return;}
 const n=sim.duelGroundSerial||0;if(n===lastSerial)return;
 for(const r of sim.rcSunk||[])if(r.serial>lastSerial&&window.CinderGL&&CinderGL.statics)CinderGL.statics.touch(r.x0-3,r.y0-3,r.x1+3,r.y1+3);
 lastSerial=n;
}
function drawAll(){
 if(!on())return;
 rebuildSunk();
 const A=G(),now=clock();
 if(A){
  const C     =cols(A),POV=window.CinderGL&&CinderGL.pov;
  for(const c of sim.riverCraft||[]){
   if(c.state==='GONE'||!shown(c))continue;
   if(POV&&POV.on?Math.hypot(c.x-POV.eye.x,c.y-POV.eye.y)>1500:!A.inView(c.x,c.y,c.light&&c.light.on?400:30))continue;
   const P=poseOf(c,now);
   if(c.kind==='crrc')drawCRRC(A,P,c,C);else if(c.kind==='socr')drawSOCR(A,P,c,C,now);else if(c.kind==='patrol')drawPatrol(A,P,c,C);else drawSkiff(A,P,c,C,now);
   if(c.state!=='SUNK'||sim.time-(c.sunkAt||0)<3)drawMen(A,P,c,now,C);
   drawWake(A,c,P,now);drawBeam(A,c,P);
   /* a tow line from its stern to each boat it tows, sagging to the water between */
   for(const id of c.tows||[]){const b=sim.rcById(id);if(!b||b.state!=='TOWED')continue;const Q=poseOf(b,now),p=W(P,-c.T.len/2,0,.6),q=W(Q,b.T.len/2,0,.3),m=[(p[0]+q[0])/2,(p[1]+q[1])/2,c.level+.05];
    A.seg(p[0],p[1],p[2],m[0],m[1],m[2],.025,1,C.eng,A.SEG_ROUND);A.seg(m[0],m[1],m[2],q[0],q[1],q[2],.025,1,C.eng,A.SEG_ROUND);}
   if(typeof label==='function'&&(!window.CinderDisplay||CinderDisplay.on('labels'))){
    const n=CinderSim.Simulation.riverCraftModel.men(c).length;
    label(P.x,P.y-c.T.len*.6,c.callsign+(c.state==='SUNK'?' · SUNK':' · '+c.throttle.toUpperCase())+(n?' · '+n:''),c.team?'#c99a7c':'#8fb2c2',8);
   }
  }
  drawHulls(A,now);
 }else if(typeof ctx!=='undefined'&&typeof project==='function'){
  for(const c of sim.riverCraft||[]){
   if(c.state==='GONE'||!shown(c))continue;
   const d=drawn(c),ca=Math.cos(d.a),sa=Math.sin(d.a),L=c.T.len/2,B=c.T.beam/2,z=c.level+.3;
   const pts=[[L,0],[L*.6,B],[-L,B],[-L,-B],[L*.6,-B]].map(([fx,fy])=>project(d.x+ca*fx-sa*fy,d.y+sa*fx+ca*fy,z));
   ctx.fillStyle=c.state==='SUNK'?'#30363a':c.team?'#6a6560':'#4a5154';ctx.strokeStyle='#1d2123';ctx.lineWidth=1;
   ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fill();ctx.stroke();
   if(typeof label==='function')label(d.x,d.y-L-1,c.callsign,c.team?'#c99a7c':'#8fb2c2',8);
  }
 }
}
const previousEntries=appendTacticalEntries;
appendTacticalEntries=function(entries     ){
 previousEntries(entries);
 if(on())entries.push({depth:1e9-1,draw:drawAll});
};
window.CinderCraftFX={drawn,poseOf,W,sitPose,drawAll};
})();
