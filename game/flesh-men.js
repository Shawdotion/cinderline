/* GENERATED from src/flesh-men.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Flesh and bone: THE BATTLE'S BODIES. Who has a solid body (flesh.ts), what it is held to, when it is let go, and what
   the battle reads back from it.

   Until this a fall was a word. The step a man lost his balance, was thrown or was put out, the battle wrote "lying"
   (body height 1 to 0.12 in that one step, measured on every road), and what was then shown was one of four figures
   none of which was the battle's: the fighter's own rag doll (hips down in 0.33-0.43 s whatever the cause, left lying
   where it fell while the battle shoved the "lying" man about as a standing disc, up to 4.1 m away), the exported body
   (a stiff plank turned about the ankles), today's figure (flat in 0.13 s) and the infected's crumple. Blows at a man in
   the first step of his fall were placed on a lying body while he was still drawn upright.

   Now the battle keeps the body. A man with a plan for his body (body.ts: a fighter, or anyone whose balance is not
   steady) has a solid body HELD to that plan: his plan says where each joint means to be, and a blow, a hand on him or
   another body in his way moves it from there as far as his muscles let it. When his balance is lost (men-balance.ts),
   or he is put out or killed, the body is let go: FREE, it falls as a body falls, in the time that takes (flesh.ts), with
   what a living body does on the way down and to get up again (flesh-moves.ts). While it is free, the man IS his body:
     his place (u.x, u.y) is where his hips are;
     his height (u._ph: what a round, a blow and an eye ask) is how high his head is, step by step, so he is lying
       when he lies and not before;
     he has landed when his body has (the balance's clock is not asked), he lies the way his body lies, and he is up
       when his body is.
   What the picture draws is this body and nothing else: its joints go out in u.cqc (J in his own frame, as before, and
   W in the world), marked `solid`, and the fighter's figure draws them as they are (melee-figure.ts).

   Order in a step: this runs as the last of the step's end hooks, after the balance (men-balance.ts) has said who is
   going over and after body.ts has written every plan's pose, so it holds this step's plans and lets go this step's
   falls. It cannot be an engine system of the end phase: the engine's end hook runs before the balance's. */
(function(root     ){
'use strict';
const CS=root.CinderSim;if(!CS||!CS.Simulation)return;
const S=CS.Simulation,P=S.prototype,FL=root.CinderFlesh;
if(!FL||S.fleshModel)return;
const DM=()=>root.CinderDMath||Math,MV=()=>root.CinderFleshMoves||null;
const NJ=16,N3=48,NP=FL.NP,JJ=FL.joints,CC=FL.parts,sqrt=Math.sqrt;
const clamp=(v     ,a     ,b     )=>v<a?a:v>b?b:v;
const JI     ={};(S.cqcJoints||['pelvis','chest','neck','head','lSh','lEl','lWr','rSh','rEl','rWr','lHip','lKn','lAn','rHip','rKn','rAn']).forEach((n     ,i     )=>{JI[n]=i;});

const FM     =S.fleshModel={on:true,version:1,
 lean:.2,          // m: how far past his feet his balance point is taken to be at the moment the balance law says he is
                   //   going, when nothing gave him more (a step blocked, a leg held). His centre then moves at w0 x this,
                   //   about 0.6 m/s. EST: a little beyond the widest margin of a stance (0.16 m, men-balance.ts)
 topMax:3.5,       // m/s, the most his centre is given by what knocked him over. EST: a rugby tackle
 landH:.32,        // of his stature: free, his hips this low...
 landV:.45,        // m/s ...and his hips and chest no faster than this...
 landFor:.25,      // s ...for this long: he has landed (the figure's own rule was 0.35 and 0.4 m/s)
 gate:.3,          // s: while he is going down he is counted down for this much longer, each step (u.downUntil)
 lie:.6,           // s he lies before he wants his feet (men-balance.ts MB.lie)
 idleFor:.4,       // s a body on its feet that nothing holds to a plan and nothing has moved is kept
 hand:.035,        // m, half a hand's thickness on what it holds (body.ts S.trunkThick: 0.0375)
 grip:250,         // N one hand holds when the hold has no strength of its own to ask (a walker on cloth: 210 to 260, grapple.ts)
 jaw:300,          // N teeth closed on cloth or flesh hold against a pull. EST: an incisal bite is 150 to 300 N, the molars more
 pull:[.6,.4],     // a push or a pull on a man is taken at his chest and his hips in these shares. EST: a sleeve, a collar, a shoulder
 tripKeep:.25,     // what is left of his feet's speed when they are caught (a trip). EST
 crouch:.55,       // the least body height a man is handed back to his plan at (locomotion.ts: crouching)
 living:true,      // a man with no plan for his body starts from the living figure's pose (livingInto, below)
 infected:true,    // the infected's falls are their bodies' too (zbody.ts zFall -> fleshZFall)
 /* (Over the top 7.394) a man going over something on a fitted crossing has a held body for it, kept out of the solid
    things round him (off: the pose alone, as before); its solids are looked for this far round the crossing's middle (m) */
 cross:{on:true,reach:2.6,
  mu:.6,           // (Over the top 7.394) of the weight on them: the most his hands and feet on a car push along it (EST: skin and soles on
                   // painted steel)
  pad:.025,        // m: a knee pad stands this far proud of his trouser leg (gl-world.ts: a soldier's hard-capped pad, EST)
  touch:.03,       // m: a hand or foot this near the car's surface (past its own thickness) bears on it, or on the ground under
                   // it; the body is held 3 mm off what it rests on (flesh.ts K.gap)
  ride:.05,        // m: a hand or foot of the plan as near the car as it stood (none at all at this far) goes down with it
  tau:.1},         // s: his centre of mass's acceleration, from the plan's last three steps, eased over this long (the fit's frames at
                   // 30 Hz, differenced twice, gave 3.1 times his weight on a bonnet in one thirtieth of a second; a vault's
                   // hands bear about once to one and a half times it, EST)
 stats:{bodies:0,held:0,free:0,falls:0,lands:0,rises:0,crawls:0,pins:0,dropped:0,steps:0,rest:0,cross:0}};
for(const L of [S.meleeSwitches||(S.meleeSwitches=[]),S.livingSwitches||(S.livingSwitches=[])])if(!L.includes('fleshModel'))L.push('fleshModel');
const ON=()=>!!FM.on;

/* ---- who has one ------------------------------------------------------------------------------------------------- */
const REC=new WeakMap();
function stateOf(sim     ){return sim._flesh||(sim._flesh={list:[]         ,live:[]         ,pins:[]         ,pool:[]         ,seq:0,boxes:new WeakMap(),stamp:0});}
const KL     ={thigh:[0,0],shin:[0,0],upper:[0,0],fore:[0,0],foreBare:[0,0],neck:0,hips:0},KT     ={};
/* His mass and how thick he is: the body record the battle has (physique.ts), the trunk as the figure draws it
   (body.ts) and his limbs as he is dressed (kit.ts). */
function specOf(sim     ,u     ){
 const b=sim.bodyOf?sim.bodyOf(u):S.bodyOf(u),inf=!!(u.zombie||u.isRow),caps     ={};
 const tt=S.trunkThick?S.trunkThick(b,KT):null,lw=S.limbsOf?S.limbsOf(b,inf?'rags':'issue',KL):null;
 if(tt){caps.abdomen=tt.abdomen;caps.thorax=tt.thorax;caps.head=tt.head;}
 if(lw){caps.neck=lw.neck*.5;caps.hips=lw.hips*.5;
  caps.upper=[lw.upper[0]*.5,lw.upper[1]*.5];caps.fore=[lw.fore[0]*.5,lw.fore[1]*.5];
  caps.thigh=[lw.thigh[0]*.5,lw.thigh[1]*.5];caps.shin=[lw.shin[0]*.5,lw.shin[1]*.5];}
 let mass=b.mass,stature=b.stature||1.75;
 if(inf){
  /* one of the infected: its mass is its kind's on its person (zbody.ts zBody: a brute 110 kg where a walker is 75) and
     its height its fighting plan's (z-fight.ts: a brute 1.2 times its person's). A body of the same stuff that is
     heavier for its height is thicker: the area across it goes as mass over length, so its parts' radii as the square
     root of that, against the person it was */
  const zb=u.zb||(sim.zBody?sim.zBody(u):null),B=sim.zFightBuild?sim.zFightBuild(u):null;
  if(zb&&zb.mass>0)mass=zb.mass;
  if(B&&B.stature>0)stature=B.stature;
  const k=sqrt((mass/(b.mass||mass))/(stature/(b.stature||stature)));
  if(k>0&&Math.abs(k-1)>1e-3)for(const n in caps){const c=caps[n];if(Array.isArray(c)){c[0]*=k;c[1]*=k;}else caps[n]=c*k;}
 }
 return{mass,hand:b.seg&&b.seg.hand>0?b.seg.hand:.19,caps,stature};
}
function need(sim     ,u     ){
 let r=REC.get(u);if(r)return r;
 const F=stateOf(sim),sp=specOf(sim,u),b=FL.make(++F.seq);
 FL.size(b,sp);
 /* what he carries rides on his trunk: his pack and his plates on his chest, his belt on his hips. EST: 70 and 30 */
 const c=u._lcap,all=c&&c.mass>0?c.mass:0,extra=all>sp.mass?all-sp.mass:0;
 if(extra>0){b.m[JJ.CHE]+=extra*.7;b.m[JJ.PEL]+=extra*.3;b.w[JJ.CHE]=1/b.m[JJ.CHE];b.w[JJ.PEL]=1/b.m[JJ.PEL];b.mass+=extra;}
 r={u,b,inf:!!(u.zombie||u.isRow),stature:sp.stature,own:sp.mass,load:extra,st:{}       ,mode:'held',
  T:new Float64Array(N3),Ts:new Float64Array(N3),Jp:new Float32Array(N3),W:new Float32Array(N3),W0:new Float32Array(N3),
  J:new Float32Array(N3),J0:new Float32Array(N3),cq:null       ,g:0,hitAt:-1,slow:0,idle:0,fall:null       ,downAt:0,
  planned:false,fresh:true,cannot:null       ,skip:null       ,o:null       ,act:null       ,unw:0,restPub:0};
 REC.set(u,r);F.list.push(r);FM.stats.bodies++;
 return r;
}
P.fleshOf=function(u     ){const r=u?REC.get(u):null;return r&&r.b.mode?r.b:null;};
P.fleshRec=function(u     ){return u?REC.get(u)||null:null;};

/* ---- his frame and the world -------------------------------------------------------------------------------------- */
/* J: sixteen joints in his frame (x along his heading, y to his left, z over the ground under him). The map's y runs
   the other way from a right-handed frame, so this is a turn and a mirror; flesh.ts is told (release(), shape()). */
function toWorld(u     ,J     ,T     ,g     ){
 const D=DM(),a=u.angle||0,cs=D.cos(a),sn=D.sin(a),x=u.x,y=u.y;
 for(let i=0;i<NJ;i++){const o=i*3,lx=J[o],ly=J[o+1];T[o]=x+lx*cs+ly*sn;T[o+1]=y+lx*sn-ly*cs;T[o+2]=g+J[o+2];}
}
function toFrame(u     ,p     ,J     ,g     ){
 const D=DM(),a=u.angle||0,cs=D.cos(a),sn=D.sin(a),x=u.x,y=u.y;
 for(let i=0;i<NJ;i++){const o=i*3,dx=p[o]-x,dy=p[o+1]-y;J[o]=dx*cs+dy*sn;J[o+1]=dx*sn-dy*cs;J[o+2]=p[o+2]-g;}
}
const ground=(sim     ,x     ,y     )=>sim.heightAt?sim.heightAt(x,y):0;
/* What stands in a falling body's way: the battle's own fixed things (walls, kerbs, cars, sandbags: sim.cells, the
   grid that says where a man may not walk), as boxes. One a man was standing inside when he was let go (a doorway's
   frame, the wall he leant on) is passed over for him, or it would throw him out of itself. */
function boxOf(sim     ,F     ,o     ){
 let B=F.boxes.get(o);
 if(!B||B.w!==o.w||B.d!==o.d||B.ox!==o.x||B.oy!==o.y||B.oh!==o.h){
  const D=DM(),yaw=o.yaw||0,g=ground(sim,o.x,o.y)+(o.z||0);
  B={x:o.x,y:o.y,hw:o.w*.5,hd:o.d*.5,c:yaw?D.cos(yaw):1,s:yaw?D.sin(yaw):0,z0:g,z1:g+(o.h>0?o.h:1),w:o.w,d:o.d,ox:o.x,oy:o.y,oh:o.h,seen:0,o};
  F.boxes.set(o,B);
 }
 return B;
}
function boxesNear(sim     ,F     ,x     ,y     ,r     ,skip     ){
 const cells=sim.cells;if(!cells)return null;
 const pad=sim.GRID_PAD||0,gw=sim.gridW,gh=sim.gridH,st=++F.stamp;let out     =null;
 for(let a=Math.floor((x-r)/6);a<=Math.floor((x+r)/6);a++)for(let c=Math.floor((y-r)/6);c<=Math.floor((y+r)/6);c++){
  const gx=a+pad,gy=c+pad,list=gx>=0&&gy>=0&&gx<gw&&gy<gh?cells[gy*gw+gx]:null;
  if(!list)continue;
  for(let i=0;i<list.length;i++){
   const o=list[i];if(!(o.hp>0)||o.carries!==undefined||!(o.w>0)||!(o.d>0))continue;
   const B=boxOf(sim,F,o);if(B.seen===st)continue;B.seen=st;
   const dx=x-B.x,dy=y-B.y,lx=dx*B.c+dy*B.s,ly=-dx*B.s+dy*B.c;
   if(Math.abs(lx)>B.hw+r||Math.abs(ly)>B.hd+r)continue;
   if(skip&&skip.has(B))continue;
   (out||(out=[])).push(B);
  }
 }
 return out;
}
const inBox=(B     ,x     ,y     ,z     )=>{const dx=x-B.x,dy=y-B.y;return Math.abs(dx*B.c+dy*B.s)<B.hw&&Math.abs(-dx*B.s+dy*B.c)<B.hd&&z>B.z0&&z<B.z1;};

/* A man up on something (a gallery's deck, a vehicle's: u.perchZ) or in the air has no solid body yet: the ground a body
   falls to is the battle's ground (sim.heightAt), and it would fall through the deck he stands on. He goes down by the
   balance's own clock, as before. */
const aloft=(u     )=>u.perchZ>0||!!u.inAir;
/* What keeps a man or one of the infected out of a body of his own: in or on a vehicle, thrown, carried (dragged is on
   the ground), lifted, on a mount, in the air. Asked before a body is made and every step after, by the same test: a
   man on a mount with a fighting pose was given a body at the top of every step and dropped by the loop below in the
   same step (217 times in a 150 s survival battle, seed 9). */
const kept=(u     )=>!!(u.editorRemoved||u.vehicle||u.thrown||u.carried&&u.carried!=='drag'||u.lifted||u.mounted!=null&&u.mounted!==false||aloft(u));

/* ---- where a free body is, for what asks ---------------------------------------------------------------------------- */
/* What a round, a blade or a blast can meet: the same regions as a standing or a lying man's boxes (wounds.ts
   bodyVolumes), each put round the joints that part has now, turned along it. A falling man is met where he is, at
   every moment of the fall; lying, where he lies and whichever way he lies (the boxes of a "prone" man were laid along
   his facing, which a fallen man does not lie along).
   A box: {region, x, y (its middle), w (along its turn), d (across), z (its foot), h, yaw, yc, ys}. Heights go out over the
   ground the callers then add (battlefield.ts: under each box's own middle for a man it counts lying, under his place
   otherwise), so what they end with is the joints' own height. */
const VOL     =[
 ['brain',[JJ.HEA],[CC.C_HEAD],JJ.NEC,JJ.HEA],
 ['chest',[JJ.CHE,JJ.NEC,JJ.LSH,JJ.RSH],[CC.C_THO,CC.C_THO,CC.C_SHO,CC.C_SHO],JJ.CHE,JJ.NEC],
 ['abdomen',[JJ.PEL,JJ.CHE,JJ.LHI,JJ.RHI],[CC.C_ABD,CC.C_ABD,CC.C_HIP,CC.C_HIP],JJ.PEL,JJ.CHE],
 ['arms',[JJ.LSH,JJ.LEL,JJ.LWR],[CC.C_LUP,CC.C_LFO,CC.C_LFO],JJ.LSH,JJ.LWR],
 ['arms',[JJ.RSH,JJ.REL,JJ.RWR],[CC.C_RUP,CC.C_RFO,CC.C_RFO],JJ.RSH,JJ.RWR],
 ['legs',[JJ.LHI,JJ.LKN,JJ.LAN],[CC.C_LTH,CC.C_LSK,CC.C_LSK],JJ.LHI,JJ.LAN],
 ['legs',[JJ.RHI,JJ.RKN,JJ.RAN],[CC.C_RTH,CC.C_RSK,CC.C_RSK],JJ.RHI,JJ.RAN]];
P.fleshVolumes=function(u     ){
 const r=u?REC.get(u):null;if(!r||r.b.mode!==2)return null;
 const b=r.b,p=b.p,cr=b.cr,out       =[],D=DM();
 const turned=!(S.turnedBodyModel&&S.turnedBodyModel.on!==true);
 const lying=u.posture==='prone'&&!!(S.lyingBodyModel&&S.lyingBodyModel.on),g0=lying?0:ground(this,u.x,u.y);
 for(let k=0;k<VOL.length;k++){
  const V=VOL[k],I=V[1],C=V[2],a=V[3]*3,z=V[4]*3;
  let dx=p[z]-p[a],dy=p[z+1]-p[a+1];const l=sqrt(dx*dx+dy*dy);
  if(l>1e-4){dx/=l;dy/=l;}else{dx=1;dy=0;}
  const ox=p[I[0]*3],oy=p[I[0]*3+1];
  let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9,z0=1e9,z1=-1e9;
  for(let q=0;q<I.length;q++){
   const i=I[q]*3,rad=cr[C[q]*2],ex=p[i]-ox,ey=p[i+1]-oy,a1=ex*dx+ey*dy,a2=-ex*dy+ey*dx,h=p[i+2];
   if(a1-rad<u0)u0=a1-rad;if(a1+rad>u1)u1=a1+rad;if(a2-rad<v0)v0=a2-rad;if(a2+rad>v1)v1=a2+rad;if(h-rad<z0)z0=h-rad;if(h+rad>z1)z1=h+rad;
  }
  const mu=(u0+u1)*.5,mv=(v0+v1)*.5,x=ox+dx*mu-dy*mv,y=oy+dy*mu+dx*mv,w=u1-u0,d=v1-v0;
  const g=lying?ground(this,x,y):g0,zz=Math.max(z0,g)-g,h=Math.max(.05,z1-g-zz);
  if(turned)out.push({region:V[0],x,y,w,d,z:zz,h,yaw:D.atan2(dy,dx),yc:dx,ys:dy});
  else out.push({region:V[0],x,y,w:Math.abs(dx)*w+Math.abs(dy)*d,d:Math.abs(dy)*w+Math.abs(dx)*d,z:zz,h,yaw:0,yc:1,ys:0});
 }
 return out;
};
/* Where he lies, for the men who walk round him (men-balance.ts groundBody): from his feet to his head, on the ground. */
P.fleshLine=function(u     ,out     ){
 const r=u?REC.get(u):null;if(!r||r.b.mode!==2)return null;
 const p=r.b.p,o=out||{};
 o.x0=(p[JJ.LAN*3]+p[JJ.RAN*3])*.5;o.y0=(p[JJ.LAN*3+1]+p[JJ.RAN*3+1])*.5;o.x1=p[JJ.HEA*3];o.y1=p[JJ.HEA*3+1];
 return o;
};

/* ---- the plan's pose ---------------------------------------------------------------------------------------------- */
/* A man who was not fighting (a rifleman walking, kneeling, on his sights) has no plan for his body, and the pose the
   battle has for him is the living figure's (ragdoll.ts livingPose): the one the page draws him in and the battle
   already asks for where his round leaves (muzzles.ts). His body starts from that, so the man who is pulled over is the
   man who was standing there with his rifle, not a boxer who appears in his place (the fighter's stance moved his
   hand 33 cm, his hips 12 cm and his shoulders 45 degrees in the picture the fall began).
   Its seventeen joints are the man and his weapon, and laid out a little differently from the body's sixteen:
     its pelvis sits over the hips' line and its chest is the middle of the shoulders' line, where the body has its
       pelvis between the hips, its chest part-way up the spine and a neck: LV.chest and LV.neck of the way, as a
       standing fighter has them (body.ts: chest 0.29 m over the hips of 0.49 to the shoulders, neck 0.05 m over them);
     its hand is the grip, 0.4 of a hand past the wrist (muzzles.ts poseBuild), the body's the middle of the fist, 0.5. */
const LV     ={chest:.6,neck:.25,grip:.4,fist:.5};
const LARG     ={x:0,y:0,g:0,facing:0,posture:'stand',moving:false,pace:null,phase:0,aiming:false,weapon:null,weaponId:null,build:null};
const LBUILD=new WeakMap();
let LP     =null,LW     =null;
/* the ragdoll's pose and its sixteen joints in the world, made the first time either is wanted (a caller hands LW on,
   so it must exist before the call that fills it: the first body of a battle may be one of the infected's) */
function lpReady(){const R=root.CinderRagdoll;if(!R||!R.J)return false;if(!LP){LP=new Float32Array((R.JOINTS||17)*3);LW=new Float64Array(N3);}return true;}
function livingInto(sim     ,r     ,to      ){
 const R=root.CinderRagdoll;if(!R||!R.livingPose||!lpReady())return false;
 const u=r.u,Q=R.J;
 let build=LBUILD.get(u);
 if(build===undefined){build=sim.poseBuild?sim.poseBuild(u):null;LBUILD.set(u,build);}
 /* to: a body height he is getting up to (then still, his weapon down); else as he is this step */
 const pc=u.pace,w=pc==='sprint'?10.5:pc==='run'?8.8:pc==='slow'?4.2:6.4,pa=u.path,sp=u._speed,ph=to!=null?to:u._ph;
 LARG.x=u.x;LARG.y=u.y;LARG.g=r.g;LARG.facing=u.angle||0;
 LARG.posture=ph===undefined?(u._pr||'stand'):ph>=.78?'stand':ph>=.34?'crouch':'prone';
 LARG.moving=to==null&&(sp!==undefined?sp>.2&&!!(pa&&pa.length):!!(pa&&pa.length));
 LARG.pace=pc;LARG.phase=sim.time*w+u.id*1.7;                 // the stride the page is drawing (gl-world.ts gaitPhase)
 LARG.aiming=to==null&&!u.noFirearm&&(u.aimTarget!=null||!!u.weaponUp||sim.time-(u.shotAt!=null?u.shotAt:-99)<1.4);
 LARG.weapon=u.noFirearm?null:u.weapon;LARG.weaponId=u.weaponId;LARG.build=build;
 R.livingPose(LP,LARG);
 if(!laidOut(sim,u,r.g,r.b.rj,LW,true))return false;
 toFrame(u,LW,r.Jp,r.g);
 return true;
}
/* The ragdoll's seventeen joints at LP, as the page draws him (a man's livingPose, one of the infected's zombiePose),
   laid out as the body's sixteen (LV, above) in the world at W, none under the ground at g. False if the pose has no
   numbers. man: his own forearm and hand from his body record; the infected's are the record's usual. */
function laidOut(sim     ,u     ,g     ,rj     ,W     ,man     ){
 const Q=root.CinderRagdoll.J,put=(i     ,x     ,y     ,z     )=>{W[i*3]=x;W[i*3+1]=y;W[i*3+2]=z;};
 const cp=(i     ,q     )=>put(i,LP[q*3],LP[q*3+1],LP[q*3+2]);
 const hx=(LP[Q.lHi*3]+LP[Q.rHi*3])*.5,hy=(LP[Q.lHi*3+1]+LP[Q.rHi*3+1])*.5,hz=(LP[Q.lHi*3+2]+LP[Q.rHi*3+2])*.5;
 const cx=LP[Q.chest*3],cy=LP[Q.chest*3+1],cz=LP[Q.chest*3+2],ex=LP[Q.head*3],ey=LP[Q.head*3+1],ez=LP[Q.head*3+2];
 if(!(hx===hx&&cz===cz&&ez===ez))return false;
 put(JJ.PEL,hx,hy,hz);
 put(JJ.CHE,hx+(cx-hx)*LV.chest,hy+(cy-hy)*LV.chest,hz+(cz-hz)*LV.chest);
 put(JJ.NEC,cx+(ex-cx)*LV.neck,cy+(ey-cy)*LV.neck,cz+(ez-cz)*LV.neck);
 put(JJ.HEA,ex,ey,ez);
 cp(JJ.LSH,Q.lSh);cp(JJ.LEL,Q.lEl);cp(JJ.RSH,Q.rSh);cp(JJ.REL,Q.rEl);
 cp(JJ.LHI,Q.lHi);cp(JJ.LKN,Q.lKn);cp(JJ.LAN,Q.lFo);cp(JJ.RHI,Q.rHi);cp(JJ.RKN,Q.rKn);cp(JJ.RAN,Q.rFo);
 /* elbow to the middle of his fist: the pose's elbow to its grip, a tenth of a hand longer */
 const bd=man&&sim.bodyOf?sim.bodyOf(u):null,sg=bd&&bd.seg,fo=sg&&sg.forearm>0?sg.forearm:.257,ha=sg&&sg.hand>0?sg.hand:.19;
 const k=(fo+LV.fist*ha)/(fo+LV.grip*ha);
 for(const [e,h,wj] of [[Q.lEl,Q.lHa,JJ.LWR],[Q.rEl,Q.rHa,JJ.RWR]]       )
  put(wj,LP[e*3]+(LP[h*3]-LP[e*3])*k,LP[e*3+1]+(LP[h*3+1]-LP[e*3+1])*k,LP[e*3+2]+(LP[h*3+2]-LP[e*3+2])*k);
 /* no joint under the ground it stands on (a foot's joint is its ankle, the shin's own thickness up) */
 for(let i=0;i<NJ;i++){const lo=g+(rj?rj[i]*.5:.04);if(W[i*3+2]<lo)W[i*3+2]=lo;}
 return true;
}
/* ---- over something (Over the top 7.394) --------------------------------------------------------------------------
   A man going over a wall, out through a window or across a parked car on a fitted crossing (traverse.ts tv.vault,
   vault.ts) has a held body for it from when he starts over (after the glass) until he is over: held to the pose the page
   draws for him (ragdoll.ts traversePose, from the same record), and kept out of the solid things round him (flesh.ts
   b.solids): the wall or the sill under his legs, the head of the window over him and its jambs, a parked car as its own
   shape (car-shape.ts: its body to its waist and its glasshouse), not as the box the grid keeps for it, nor its engine
   block, which is inside that shape. What his body was moved by is what the page adds to the pose it draws (u._tvb: off,
   at this step's end, and off0, at the step's before; metres, in the world, for the body's sixteen joints), sent each
   step as his close-fight body is (the crossing's own record goes a quarter second at a time). Before, the pose was all
   there was, and a pose has no thickness: the shin of the man going out of a window was drawn through the sill's corner
   in every one of 264 crossings, its line 7.6 cm in at the median. */
const XBUILD=new WeakMap();
/* his build as he is drawn (ragdoll.ts manBuild), once */
function crossBuild(sim     ,u     ){
 let build=XBUILD.get(u);
 if(!build){build=root.CinderRagdoll.manBuild?root.CinderRagdoll.manBuild(u,sim.poseBuild?sim.poseBuild(u):null):null;XBUILD.set(u,build);}
 return build;
}
const XARG     ={x:0,y:0,g:0,dir:0,cx:0,cy:0,kind:'',top:0,open:0,depth:0,p:0,build:null,weapon:null,weaponId:null,phase:0,vault:null};
function crossing(sim     ,u     ){
 const c=u._tv,FC=FM.cross;
 return !!(FC&&FC.on&&c&&c.go&&c.vault&&u.alive&&!u.incapacitated&&!u.zombie&&sim.time>=c.t0+c.tg&&root.CinderVault&&root.CinderRagdoll&&root.CinderRagdoll.traversePose);
}
/* his crossing's pose at this step (the page's poseTraverse, with the battle's numbers), as his sixteen joints in his frame */
function crossInto(sim     ,r     ){
 if(!lpReady())return false;
 const u=r.u,c=u._tv,A=XARG;
 /* posed as he is drawn: his name's build with his body record's over it (ragdoll.ts manBuild, as gl-world.ts buildOf) */
 const build=crossBuild(sim,u);
 const pc=u.pace,w=pc==='sprint'?10.5:pc==='run'?8.8:pc==='slow'?4.2:6.4;
 A.x=u.x;A.y=u.y;A.g=ground(sim,c.cx,c.cy);A.dir=c.dir;A.cx=c.cx;A.cy=c.cy;A.kind=c.kind;A.top=c.top;A.open=c.open;A.depth=c.depth;
 A.p=clamp((sim.time-c.t0-c.tg)/c.T,0,1);A.build=build;A.weapon=u.weapon;A.weaponId=u.weaponId;A.phase=sim.time*w+u.id*1.7;A.vault=c.vault;
 root.CinderRagdoll.traversePose(LP,A);
 if(!laidOut(sim,u,r.g,r.b.rj,LW,true))return false;
 toFrame(u,LW,r.Jp,r.g);
 return true;
}
/* The solid things round his crossing, into r.solids (records kept from step to step in r.spool). */
function crossSolids(sim     ,r     ){
 const u=r.u,c=u._tv,F=stateOf(sim),L=boxesNear(sim,F,c.cx,c.cy,FM.cross.reach,null);
 const out=r.solids||(r.solids=[]),pool=r.spool||(r.spool=[]);out.length=0;
 r.car=null;
 if(L)for(const B of L){
  const o=B.o;
  if(!o||o.engine)continue;
  if(o.fixture==='car'&&o.carBody&&root.CinderCarShape){
   /* (Over the top 7.394) the car on its own springs, as it stands this step (parked.ts) */
   const v=sim.parkedOf?sim.parkedOf(o):null;
   if(v&&!r.car)r.car=v;
   carSolids(sim,o,B,out,pool,v);continue;
  }
  const S=FL.boxSolid(pool[out.length]||(pool[out.length]={P:null,m:0,x:0,y:0,z:0,R:0,o:null}),B);
  S.o=o;out.push(S);
 }
 return out;
}
/* A parked car as two solids, its body to its waist and its glasshouse, with the numbers it is drawn with (car-shape.ts;
   box-geom.ts SHAPES.car: the body 4 cm in from its ends and 3 cm from its sides), on the ground under it. Its planes are
   written in its own axes (q forward along its length to its front, t across it, z up from its base) and turned into the
   world. */
const CPL=new Float64Array(32);let CPN=0;
function cpl(a        ,b        ,c        ,d        ){const l=Math.hypot(a,b,c);CPL[CPN*4]=a/l;CPL[CPN*4+1]=b/l;CPL[CPN*4+2]=c/l;CPL[CPN*4+3]=d/l;CPN++;}
const PLN=[0,0,0,0],CMV=[0,0,0];
function carSolids(sim     ,o     ,B     ,out       ,pool       ,v     ){
 const K=root.CinderCarShape.of(o),along=o.w>=o.d,cs=B.c,sn=B.s,f=K.f;
 const qx=(along?cs:-sn)*f,qy=(along?sn:cs)*f,tx=along?-sn:cs,ty=along?cs:sn,ox=B.x,oy=B.y,oz=B.z0;
 const put=(q        ,t        ,z        ,R        )=>{
  const S=pool[out.length]||(pool[out.length]={P:null,m:0,x:0,y:0,z:0,R:0,o:null,rest:null});
  const P=S.P&&S.P.length>=CPN*4?S.P:(S.P=new Float64Array(32));
  for(let i=0;i<CPN;i++){const a=CPL[i*4],b=CPL[i*4+1],c=CPL[i*4+2],nx=a*qx+b*tx,ny=a*qy+b*ty;
   P[i*4]=nx;P[i*4+1]=ny;P[i*4+2]=c;P[i*4+3]=CPL[i*4+3]+nx*ox+ny*oy+c*oz;}
  S.m=CPN;S.x=ox+q*qx+t*tx;S.y=oy+q*qy+t*ty;S.z=oz+z;S.R=R;S.o=o;out.push(S);
  /* its shape as it was put (S.rest: what the plan, fitted to the car as it stands parked, is measured against), then
     moved as the car has moved on its springs since */
  const R0=S.rest||(S.rest={P:new Float64Array(32),m:0});R0.P.set(P);R0.m=CPN;
  if(v&&v.rest&&PKM()){const K2=PKM();for(let i=0;i<CPN;i++){K2.plane(v,P[i*4],P[i*4+1],P[i*4+2],P[i*4+3],PLN);P[i*4]=PLN[0];P[i*4+1]=PLN[1];P[i*4+2]=PLN[2];P[i*4+3]=PLN[3];}
   K2.moved(v,S.x,S.y,S.z,CMV);S.x+=CMV[0];S.y+=CMV[1];S.z+=CMV[2];}
 };
 const hl=K.L/2-.04,hw=K.W/2-.03,zw=K.zw,H=K.H,rise=H-zw,qF=K.sF*f,qT=K.sT*f,qR=K.sR*f,qB=K.sB*f,wb=K.wb,wt=K.wt;
 CPN=0;cpl(1,0,0,hl);cpl(-1,0,0,hl);cpl(0,1,0,hw);cpl(0,-1,0,hw);cpl(0,0,1,zw);cpl(0,0,-1,0);
 put(0,0,zw/2,Math.hypot(hl,hw,zw/2));
 /* the glasshouse: its floor at the waist, its roof, the windscreen through (qF, waist) and (qT, roof), the rear screen
    through (qB, waist) and (qR, roof), its sides through (wb, waist) and (wt, roof) */
 CPN=0;cpl(0,0,-1,-zw);cpl(0,0,1,H);
 cpl(rise,0,qF-qT,rise*qF+(qF-qT)*zw);cpl(-rise,0,qR-qB,-rise*qB+(qR-qB)*zw);
 cpl(0,rise,wb-wt,rise*wb+(wb-wt)*zw);cpl(0,-rise,wb-wt,rise*wb+(wb-wt)*zw);
 put((qF+qB)/2,0,(zw+H)/2,Math.hypot((qF-qB)/2,wb,rise/2));
}
const PKM=()=>S.parkedModel&&S.parkedModel.on?S.parkedModel:null;
/* How far the point (x, y, z) is out of the car's shape (S.rest: as it was put; else as it stands), over its solids in the
   body's list: no further than the reach checked (`far`) where none is near */
const ENDS=[JJ.LWR,JJ.RWR,JJ.LAN,JJ.RAN];
function offCar(b     ,o     ,x        ,y        ,z        ,rest         ,far        ){
 let d=far;
 if(b.solids)for(const Sd of b.solids)if(Sd.o===o){const g=FL.solidOut(rest&&Sd.rest?Sd.rest:Sd,x,y,z);if(g<d)d=g;}
 return d;
}
/* His hands and feet on a car ride it as it gives under them (parked.ts PK.moved: how far the point of it under each has
   gone): each as near the car's shape as the plan puts it, all the way at its surface and not at all from cross.ride out.
   The plan is fitted to the car as it stands parked; what he is held to is the pose on the car as it stands now. Measured
   by where each is, not by the take's own marks of a hand or foot planted, which do not say on what (the first foot of
   a vault planted on the road counted as on the car). */
function rideCar(sim     ,r     ){
 const v=r.car,K2=PKM(),T=r.T,b=r.b,R=FM.cross.ride;
 if(!v||!v.rest||!K2)return;
 for(const j of ENDS){
  const x=T[j*3],y=T[j*3+1],z=T[j*3+2],d=offCar(b,v.kerbside,x,y,z,true,R)-b.rj[j],w=d<=0?1:d>=R?0:1-d/R;
  if(!(w>0))continue;
  K2.moved(v,x,y,z,CMV);T[j*3]+=CMV[0]*w;T[j*3+1]+=CMV[1]*w;T[j*3+2]+=CMV[2]*w;
 }
}
/* His weight on the car he goes over (parked.ts PK.load), from the plan he is held to. What holds him up is what his
   weight and his speeding up and slowing down take, F = m (g + a), a the plan's centre of mass's acceleration (its last
   three steps; m with all he carries). The car bears the share of it that the lever rule gives between his feet on the
   ground and what of him is on the car (along his line: all of it with no foot on the ground, none with nothing on the
   car), shared among his hands and feet on it by how much each is on it, at each one's place; along it, no more than
   cross.mu of the weight. A car he is not on is told so, and comes back up on its springs. */
const GRAV=9.81,NOLOAD       =[];
function crossLoad(sim     ,r     ,dt        ){
 const v=r.car,K2=PKM();if(!v||!K2)return;
 const u=r.u,b=r.b,T=r.T,m=b.m,c=u._tv;
 if(!c||!(dt>0)){K2.load(sim,v,NOLOAD);return;}
 let M=0,cx=0,cy=0,cz=0;
 for(let i=0;i<NJ;i++){const mi=m[i];M+=mi;cx+=mi*T[i*3];cy+=mi*T[i*3+1];cz+=mi*T[i*3+2];}
 cx/=M;cy/=M;cz/=M;
 const H=r.cc||(r.cc=new Float64Array(9));H.copyWithin(0,3);H[6]=cx;H[7]=cy;H[8]=cz;r.ccn=(r.ccn||0)+1;
 const As=r.as||(r.as=new Float64Array(3));
 if(r.ccn>=3){const k=1/(dt*dt),e=1-Math.exp(-dt/FM.cross.tau);
  As[0]+=((H[6]-2*H[3]+H[0])*k-As[0])*e;As[1]+=((H[7]-2*H[4]+H[1])*k-As[1])*e;As[2]+=((H[8]-2*H[5]+H[2])*k-As[2])*e;}
 const ax=As[0],ay=As[1],az=As[2];
 const mass=b.mass,fz=mass*(az+GRAV);
 if(!(fz>0)){K2.load(sim,v,NOLOAD);return;}
 let fx=mass*ax,fy=mass*ay;const fh=Math.hypot(fx,fy),most=FM.cross.mu*fz;if(fh>most){fx*=most/fh;fy*=most/fh;}
 const D=DM(),e0=D.cos(c.dir),e1=D.sin(c.dir),P=b.p,along=(x        ,y        )=>(x-u.x)*e0+(y-u.y)*e1;
 /* on it: each hand and foot of the body as held within cross.touch of the car's shape as it stands; on the ground: a
    foot within it of the ground */
 const on       =[],tc=FM.cross.touch;let wc=0,xc=0,wg=0,xg=0;
 for(const j of ENDS){
  const x=P[j*3],y=P[j*3+1],z=P[j*3+2],rj=b.rj[j];
  if(offCar(b,v.kerbside,x,y,z,false,1)-rj<tc){on.push(j,1);wc++;xc+=along(x,y);}
  else if((j===JJ.LAN||j===JJ.RAN)&&z-ground(sim,x,y)<rj+tc){wg++;xg+=along(x,y);}
 }
 if(!(wc>0)){K2.load(sim,v,NOLOAD);return;}
 xc/=wc;
 let share=1;
 if(wg>0){xg/=wg;const span=xc-xg;share=Math.abs(span)>.05?clamp((along(cx,cy)-xg)/span,0,1):.5;}
 const list       =[];
 for(let i=0;i<on.length;i+=2){const j=on[i],k=share*on[i+1]/wc;list.push({x:P[j*3],y:P[j*3+1],z:P[j*3+2]-b.rj[j],fx:-fx*k,fy:-fy*k,fz:-fz*k});}
 K2.load(sim,v,list);
 FM.stats.carLoad=Math.max(FM.stats.carLoad||0,fz*share);
}
/* What his body was moved by, for the page: a fresh record each step (never written into once sent). */
function publishCross(sim     ,r     ,t     ){
 /* his crossing gone between this step's planning and now (decided 2026-12-20: a bout of the arena threw here on a null
    crossing, the battle stopped dead): nothing moved him off a pose, and the page draws his own */
 if(!r.u._tv){r.u._tvb=null;return;}
 const u=r.u,c=u._tv,o=u._tvb,D=r.b.D,off=new Float32Array(N3);
 for(let j=0;j<N3;j++)off[j]=D[j];
 u._tvb={t0:c.t0,t,off,off0:o&&o.t0===c.t0?o.off:off};
}

/* One of the infected as the page draws it while it has no body (gl-world.ts glZombie: ragdoll.ts zombiePose), from what
   the battle has for it: its kind and build, its gait's phase at its kind's cadence (RD.ZRATE), whether it is going
   anywhere, at a man, staggering or screaming, and the limbs it limps on (zbody.ts u.zb, read as the page reads it).
   The page eases its stride, its reach and a stagger toward these; here each is where that easing is going, which is
   where the page has it once it has been at it a moment. Not here: the page's own short reaction to a hit. At W, the
   world; false if the ragdoll cannot be had. Its body and its plan's hands begin from this, so the moment it comes into
   a fight or goes over is not a jump: its plan's first answer had its hands on the man already, 24 to 78 cm from where
   they were drawn the picture before. */
const ZARG     ={x:0,y:0,g:0,facing:0,type:'walker',phase:0,moving:false,strideScale:0,attack:0,stagger:0,scream:0,seed:1,
 time:0,headYaw:null,build:null,limp:null,staggerSign:1};
const ZAT=new Set(['Attacking survivor','Tearing at the headquarters','Tearing at cover','Tearing at a barricade']);
function zLimpOf(u     ){
 const zb=u.zb,L=zb&&zb.legs,A=zb&&zb.arms;if(!L||!A||!L.l||!L.r||!A.l||!A.r)return null;
 const m={lLeg:!!(L.l.broken||L.l.cap<.35),rLeg:!!(L.r.broken||L.r.cap<.35),lArm:!!A.l.broken,rArm:!!A.r.broken};
 return m.lLeg||m.rLeg||m.lArm||m.rArm?m:null;
}
function zombieAt(sim     ,u     ,g     ,rj     ,W     ){
 const R=root.CinderRagdoll;if(!R||!R.zombiePose||!lpReady())return false;
 let build=LBUILD.get(u);
 if(build===undefined){build=sim.poseBuild?sim.poseBuild(u):null;LBUILD.set(u,build);}
 const kind=u.zombie||'walker',sp=u._speed,pa=u.path,b=u.bal&&u.zb?u.bal:null,t=sim.time,f=u.angle||0,D=DM();
 const id=typeof u.id==='number'?u.id:0,moving=sp!==undefined?sp>.12&&!!(pa&&pa.length):!!(pa&&pa.length),A=ZARG;
 A.x=u.x;A.y=u.y;A.g=g;A.facing=f;A.type=u.zcrawl||kind==='crawler'?'crawler':kind;A.moving=moving;A.strideScale=moving?1:0;
 A.build=build;A.phase=t*(R.ZRATE&&R.ZRATE[kind]||4.4)+id*1.3;
 A.attack=ZAT.has(u.intent)||!!(sim.gripsOn&&sim.gripsOn(u).length)?1:0;
 A.stagger=(b?b.mode==='stagger':t<(u.staggerUntil||0))?1:0;
 A.scream=t-((u.screamAt??-99)-6)<1.6?1:0;
 A.seed=Math.imul((id|0)+7,2246822519)>>>0;A.time=t;A.headYaw=null;A.limp=b?zLimpOf(u):null;
 A.staggerSign=b&&b.mode==='stagger'&&b.dir?(-(b.dir.x*D.cos(f)+b.dir.y*D.sin(f))>=0?1:-1):1;
 R.zombiePose(LP,A);
 return laidOut(sim,u,g,rj,W,false);
}
/* Where one of the infected was drawn a moment ago, sixteen joints in the world at W: its body's if it has one, else the
   pose the page draws it in (zombieAt). z-fight.ts begins a plan's hands and head from here. */
P.zDrawnPose=function(z     ,W     ){
 if(!z)return false;
 const r=REC.get(z);
 if(r&&r.b.mode){const p=r.b.p;for(let j=0;j<N3;j++)W[j]=p[j];return true;}
 return zombieAt(this,z,ground(this,z.x,z.y),null,W);
};
function planInto(sim     ,r     ,ph      ){
 const u=r.u;
 if(r.inf){
  if(!sim.zFightPlan)return false;
  const res=sim.zFightPlan(u,sim.time,r.Jp);r.o=res||null;return true;
 }
 /* a fighter's plan (body.ts: a man it has in hand); anyone else as the living figure has him */
 if(FM.living&&!(u._bp&&sim._bodyActive&&sim._bodyActive.has(u))&&livingInto(sim,r,ph))return true;
 if(!S.bodyPlanInto)return false;
 return !!S.bodyPlanInto(sim,u,sim.time,r.Jp,ph);
}
/* Whether he has no tone at all: dead, or knocked senseless. */
function limpOf(sim     ,u     ){
 if(u.dead||!u.alive)return true;
 if(u.zombie||u.isRow)return false;
 return !!(sim.conscious&&u.vitals&&!sim.conscious(u));
}
const CT     ={},PA     ={};

/* ---- letting go ---------------------------------------------------------------------------------------------------- */
/* His whole body turning about his feet: his centre at vc along dir, each part in proportion to its height. */
function topple(r     ,dx     ,dy     ,vc     ){
 const b=r.b,p=b.p,v=b.v,c=FL.centre(b,CT),zf=Math.min(p[JJ.LAN*3+2],p[JJ.RAN*3+2]),h=Math.max(.3,c.z-zf);
 for(let i=0;i<NP;i++){const k=clamp((p[i*3+2]-zf)/h,0,2);v[i*3]+=dx*vc*k;v[i*3+1]+=dy*vc*k;}
}
function free(sim     ,r     ,dir     ,why     ){
 const u=r.u,b=r.b,t=sim.time,D=DM(),F=stateOf(sim);
 if(b.mode===2)return true;
 let made=false;
 if(b.mode===0){
  r.g=ground(sim,u.x,u.y);
  /* one of the infected as it was drawn (zombieAt), not as its plan would have it: the plan lays down one whose legs bear
     nothing, and what put it down has been written before this (a leg spent, its cord cut), so a body made from the plan
     began lying (sixty walkers whose legs both gave were a third of their height in the step they began to fall) */
  let laid=false;
  if(r.inf&&lpReady()&&zombieAt(sim,u,r.g,b.rj,LW)){toFrame(u,LW,r.Jp,r.g);laid=true;}
  if(!laid&&!planInto(sim,r))return false;
  toWorld(u,r.Jp,r.T,r.g);FL.hold(b,r.T);made=true;
  for(let j=0;j<N3;j++)r.W[j]=r.W0[j]=r.T[j];r.fresh=false;
 }
 const a=u.angle||0;
 b.dt=sim._bodyDt||sim.stepSeconds||1/60;     // the step the battle is taking (body-clock.ts), which made his plan's last move
 FL.release(b,[D.cos(a*.5),0,0,D.sin(a*.5)]);
 /* a body made at this moment was nobody's a step ago: it has the speed he was walking at */
 if(made&&u._vx!=null&&(u._vx||u._vy))for(let i=0;i<NP;i++){b.v[i*3]+=u._vx;b.v[i*3+1]+=u._vy;}
 r.mode='falling';r.fall={t0:t,dir:dir&&(dir.x||dir.y)?{x:dir.x,y:dir.y}:null,why:why||'out'};r.slow=0;r.st={};r.cannot=null;
 /* what he stood inside is not in his way */
 r.skip=null;
 const near=boxesNear(sim,F,b.p[0],b.p[1],.6,null);
 if(near)for(const B of near)if(inBox(B,b.p[0],b.p[1],b.p[2])){(r.skip||(r.skip=new Set())).add(B);}
 u._solid=2;
 FM.stats.falls++;
 return true;
}
/* The balance law says he is going over (men-balance.ts fall): dir the way, why the cause, f his frame there (l, w0, M).
   True if his body takes the fall from here; false and the balance keeps its own clock, as it did. */
P.fleshFall=function(u     ,dir     ,why     ,f     ){
 if(!ON()||!u||kept(u))return false;
 const r=need(this,u),was=r.b.mode;
 if(was===2){refall(this,r,dir,why);return true;}
 if(!free(this,r,dir,why)){drop(this,r);return false;}
 const b=r.b,mb=u.mbal,w0=f&&f.w0>0?f.w0:3.1;
 /* what sent him: the shove's own momentum where there was one (the balance keeps how far it moved his balance point:
    that distance times w0 is his centre's speed), and at the least a balance point that has left his feet */
 const vJ=mb&&mb.jAt===this.time?sqrt(mb.ex*mb.ex+mb.ey*mb.ey)*w0:0;
 const vc=clamp(Math.max(vJ,w0*FM.lean),0,FM.topMax);
 if(why==='sweep'){
  /* his feet are taken from under him: it is his feet that move, the way they were swept */
  const v=b.v;for(const i of [JJ.LAN,JJ.RAN]){v[i*3]+=dir.x*vc*3;v[i*3+1]+=dir.y*vc*3;}
  for(const i of [JJ.LKN,JJ.RKN]){v[i*3]+=dir.x*vc*1.5;v[i*3+1]+=dir.y*vc*1.5;}
 }else if(why==='trip'){
  /* his feet are caught and the rest of him goes on */
  const v=b.v;for(const i of [JJ.LAN,JJ.RAN]){v[i*3]*=FM.tripKeep;v[i*3+1]*=FM.tripKeep;}
  topple(r,dir.x,dir.y,w0*FM.lean);
 }else topple(r,dir.x,dir.y,vc);
 return true;
};
/* Asked to fall while his body is already free (he was getting up, or lying): the fall starts again from where he is,
   so that it lands and says so (landed), which is what the balance waits for. */
function refall(sim     ,r     ,dir     ,why     ){
 r.fall={t0:sim.time,dir:dir&&(dir.x||dir.y)?{x:dir.x,y:dir.y}:null,why:why||'out'};
 if(r.mode!=='falling'){r.mode='falling';r.slow=0;r.st={};r.act=null;FL.wake(r.b);}
}
/* One of the infected goes over (zbody.ts zFall: a push, a leg that gives, its trunk spent, a TASER): its body takes the
   fall, as a man's does (fleshFall), wherever its plan can be had (z-fight.ts). True if its body falls from here; false
   and zbody.ts keeps its own clock. */
P.fleshZFall=function(u     ,dir     ,why     ){
 if(!ON()||FM.infected===false||!u||kept(u)||!this.zFightPlan)return false;
 const r=need(this,u),was=r.b.mode;
 if(was===2){refall(this,r,dir,why);return true;}
 if(!free(this,r,dir,why)){drop(this,r);return false;}
 const b=r.b,D=DM(),zb=u.zb,mb=u.bal,w0=zb&&zb.omega>0?zb.omega:3.1;
 /* made at this moment, it has the speed it was going at (a row has no _vx: its speed along its heading) */
 if(was===0&&u._vx==null){
  const s=u.groundSpeed||0;
  if(s>.05){const a=u.angle||0,vx=D.cos(a)*s,vy=D.sin(a)*s;for(let i=0;i<NP;i++){b.v[i*3]+=vx;b.v[i*3+1]+=vy;}}
 }
 /* The push itself has reached its chest already (zbody.ts zResolveImpulse gives it to the body before the balance is
    judged). What it is given here is only what more it needs to be past its feet, as a man's balance point is when the
    law says he goes (FM.lean): its centre at w0 x lean, less what the push gave it. */
 const vJ=mb&&mb.exAt===this.time?sqrt(mb.ex*mb.ex+mb.ey*mb.ey)*w0:0;
 const vc=clamp(w0*FM.lean-vJ,0,FM.topMax);
 if(dir&&vc>0)topple(r,dir.x,dir.y,vc);
 return true;
};
/* Whether his body is free now (falling, lying or getting up): zbody.ts waits on it. */
P.fleshFree=function(u     ){const r=u?REC.get(u):null;return !!(r&&r.b.mode===2);};
/* He has been set down somewhere afresh, standing, by a hand outside the battle's own (an editor, a test bed): the body
   he had is let go of, and made again where he stands when one is next wanted. Left, a body lying where he had fallen
   took him back to its hips at the next step (decided 2026-12-17: a man stood up again 0.5 m away was put back on the
   spot he had fallen on, a step on). */
P.fleshForget=function(u     ){const r=u?REC.get(u):null;if(r)drop(this,r);};
/* What pushed him this step (men-balance.ts resolve): J an impulse (N s), F a force (N), both along the ground. A
   blow's own impulse reaches his body at the joint it met (hits(), below), so it is not given a second time here. */
P.fleshPushed=function(u     ,J     ,F     ){
 if(!ON())return;
 const r=REC.get(u);if(!r||!r.b.mode)return;
 const b=r.b;
 if(J&&J.why!=='blow'&&(J.x||J.y))FL.impulse(b,JJ.CHE,J.x,J.y,0);
 if(F&&(F.x||F.y)){const dt=this._bodyDt||this.stepSeconds||1/60;
  FL.impulse(b,JJ.CHE,F.x*dt*FM.pull[0],F.y*dt*FM.pull[0],0);FL.impulse(b,JJ.PEL,F.x*dt*FM.pull[1],F.y*dt*FM.pull[1],0);}
};
/* Whether a man lying can start to get up (men-balance.ts asks before it lets him try). */
P.fleshCanRise=function(u     ){
 const r=REC.get(u);if(!r||r.b.mode!==2)return true;
 if(r.mode!=='down')return false;
 const M=MV();
 r.cannot=M&&M.canRise?M.canRise(r.b,r.st,optsOf(this,r,false)):null;
 return !r.cannot;
};
/* ---- what a man off his feet does on purpose ------------------------------------------------------------------------
   Lying, a man cannot plan a blow as a standing man does (body.ts gives him none: its plans are made on his feet). What
   he can do, his body does (flesh-acts.ts act): he covers, he keeps something off with his arms or his feet, he takes
   hold of a wrist, he heaves his hips, he kicks, he strikes short from where he lies, he rolls, he drags himself off.
   Whoever decides for him (grapple.ts for a man down among the infected, wrestle.ts for the man under a mount) says so
   here, each time it decides; the act holds until `until` and then lapses, and while one holds he is not getting up.
     act = {kind: 'cover'|'guard'|'frame'|'seize'|'strike'|'kick'|'buck'|'roll'|'scramble',
            on: the other man or infected (or null), part: the joint of the other's it is aimed at (S.cqcJoints' names),
            hand: 'l'|'r'|'both'|null (for a kick, which leg), dir: {x, y} the way (a roll, a scramble, a heave),
            power: 0..1 of what he has, until: battle time (default: half a second on)}
   P.fleshAct(u, act) -> true if his body took it (he is lying, conscious, and has a body); P.fleshAct(u, null) ends it.
   P.fleshActState(u) -> {kind, on, part, hand, t0, res} | null; res is flesh-moves' word on it this step:
     {gap: [l, r] m from each hand (or foot) to what it goes for, touching: boolean, F: N it presses with,
      landed: {t, joint, v (m/s), m (kg behind it)} | null when a kick or a blow met something this step}. */
P.fleshAct=function(u     ,act     ){
 if(!ON())return false;
 const r=u?REC.get(u):null;if(!r||r.b.mode!==2||r.mode!=='down'||limpOf(this,u))return false;
 if(!act){r.act=null;return true;}
 const t=this.time,on=act.on||null,part=act.part||null,hand=act.hand||null;
 let a=r.act;
 if(!a||a.kind!==act.kind||a.on!==on||a.part!==part||a.hand!==hand)a=r.act={kind:act.kind,on,part,hand,t0:t,dir:null       ,power:1,until:0,st:{}       ,res:null       ,o:null       };
 a.dir=act.dir&&(act.dir.x||act.dir.y)?{x:act.dir.x,y:act.dir.y}:null;
 a.power=act.power!=null?clamp(act.power,0,1):1;a.until=act.until!=null?act.until:t+.5;
 if(!r.inf&&u.alive&&!u.dead)u.downUntil=Math.max(u.downUntil||0,a.until);
 return true;
};
P.fleshActState=function(u     ){
 const r=u?REC.get(u):null,a=r&&r.act;
 return a?{kind:a.kind,on:a.on,part:a.part,hand:a.hand,t0:a.t0,res:a.res}:null;
};
/* his act, as his body is told it: the other's body and the point of it he goes for, now */
const STANDZ     ={head:1.64,neck:1.49,chest:1.24,pelvis:.95,lSh:1.44,rSh:1.44,lEl:1.15,rEl:1.15,lWr:.95,rWr:.95,lKn:.5,rKn:.5,lAn:.08,rAn:.08};
function actInto(sim     ,r     ,o     ){
 const a=r.act,A=a.o||(a.o={kind:'',hand:null       ,power:1,dir:[0,0],target:[0,0,0],r:0,other:null       ,cap:-1,s:0,t0:0});
 A.kind=a.kind;A.hand=a.hand;A.power=a.power;A.t0=a.t0;
 if(a.dir){A.dir[0]=a.dir.x;A.dir[1]=a.dir.y;}else{A.dir[0]=o.facing[0];A.dir[1]=o.facing[1];}
 A.other=null;A.cap=-1;A.s=0;A.r=0;
 const v=a.on;
 if(v){
  const rv=REC.get(v),pt=a.part?PART[a.part]:null;
  if(rv&&rv.b.mode&&pt){const q=FL.partAt(rv.b,pt[0],pt[1],PA);A.other=rv.b;A.cap=pt[0];A.s=pt[1];A.target[0]=q.x;A.target[1]=q.y;A.target[2]=q.z;A.r=q.r;}
  else{
   /* the other has no solid body (far from any fight, or the bodies of its kind are off): the part at its standing
      height over its place, or as low as it is */
   const k=sim.bodyK?sim.bodyK(v):1,h=(STANDZ[a.part]||1.2)*k*(v._ph!=null?clamp(v._ph,.12,1):v.posture==='prone'?.15:1);
   A.target[0]=v.x;A.target[1]=v.y;A.target[2]=ground(sim,v.x,v.y)+h;A.r=.1;
  }
 }else{A.target[0]=r.b.p[0]+A.dir[0];A.target[1]=r.b.p[1]+A.dir[1];A.target[2]=r.b.p[2];}
 o.act=A;
 return A;
}
/* a blow's impulse at the joint it met (body.ts keeps the last one on his plan) */
function hits(sim     ,r     ){
 const bp=r.u._bp,h=bp&&bp.hit;
 if(!h||!h.J||!(h.at>r.hitAt)||h.at>sim.time+1e-9)return;
 r.hitAt=h.at;
 const i=JI[h.joint];if(i===undefined)return;
 FL.impulse(r.b,i,h.J[0],h.J[1],h.J[2]||0);
}
function drop(sim     ,r     ){
 const F=stateOf(sim),i=F.list.indexOf(r);
 if(i>=0)F.list.splice(i,1);
 r.b.mode=0;REC.delete(r.u);
 const u=r.u;if(u._solid)u._solid=0;
 if(u.cqc&&u.cqc===r.cq)u.cqc=null;
 /* a man who is out and was to lie when his body had fallen: with no body to fall, he lies as the battle wrote it */
 if(u._pw==='prone'&&u._ph>.2&&(u.dead||u.alive===false))u.posture='prone';
 FM.stats.dropped++;
}

/* ---- what a living body does while it is free (flesh-moves.ts) ------------------------------------------------------- */
const CAP={lArm:1,rArm:1,lLeg:1,rLeg:1};
function optsOf(sim     ,r     ,limp     ){
 const u=r.u,o=r.o2||(r.o2={t:0,dt:0,dir:[1,0],why:'out',conscious:true,kind:'man',cap:{lArm:1,rArm:1,lLeg:1,rLeg:1},facing:[1,0],
  stand:r.Ts,mass:r.own,load:r.load,strength:1,pace:1,liftW:0,world:null       });
 const D=DM(),a=u.angle||0,fa=r.fall;
 o.t=sim.time;o.dt=sim._bodyDt||sim.stepSeconds||1/60;o.conscious=!limp;o.kind=r.inf?'infected':'man';
 o.facing[0]=D.cos(a);o.facing[1]=D.sin(a);
 if(fa&&fa.dir){o.dir[0]=fa.dir.x;o.dir[1]=fa.dir.y;}else{o.dir[0]=o.facing[0];o.dir[1]=o.facing[1];}
 o.why=fa?fa.why:'out';
 const c=o.cap;c.lArm=c.rArm=c.lLeg=c.rLeg=1;
 if(r.inf){
  const zb=u.zb;
  if(zb){if(zb.legs){c.lLeg=zb.legs.l?clamp(zb.legs.l.cap,0,1):1;c.rLeg=zb.legs.r?clamp(zb.legs.r.cap,0,1):1;}
   if(zb.arms){c.lArm=zb.arms.l?clamp(zb.arms.l.cap!=null?zb.arms.l.cap:1,0,1):1;c.rArm=zb.arms.r?clamp(zb.arms.r.cap!=null?zb.arms.r.cap:1,0,1):1;}
   /* what zbody.ts says of its legs and arms (zLegsBearing, the crawl): with its cord cut, its pelvis broken or its
      trunk spent no leg bears it, whatever is left in them, and a spent trunk halves what its arms can do. Its body is
      told the same, so a collapse goes down at the legs instead of standing on legs that bear nothing. */
   if(zb.cord||zb.pelvis||zb.collapsed){c.lLeg=0;c.rLeg=0;}
   if(zb.collapsed){const f=S.zbodyModel&&S.zbodyModel.crawl&&S.zbodyModel.crawl.feeble||.5;c.lArm*=f;c.rArm*=f;}}
 }else{
  const I=sim.injuryOf?sim.injuryOf(u):null,L=I&&I.limbs;
  if(L){c.lArm=clamp(1-(L.lArm||0),0,1);c.rArm=clamp(1-(L.rArm||0),0,1);c.lLeg=clamp(1-(L.lLeg||0),0,1);c.rLeg=clamp(1-(L.rLeg||0),0,1);}
  o.strength=clamp(1-.5*(u.fatigue||0),.3,1.2);
  /* (From life 7.336) with nothing pressing him a man takes his own time over getting up: how many times the quickest
     (locomotion.ts S.paceOver: 1 when hurried, up to the recorded man's 2.63 s from lying to the knee over a rifleman's
     quickest 1.0 s). flesh-moves.ts rise() takes it as o.pace. */
  const E=S.locomotionModel&&S.locomotionModel.post&&S.locomotionModel.post.ease;
  o.pace=E&&E.on!==false&&S.paceOver?Math.max(1,S.paceOver(sim,u,1,E.up[1])):1;
  /* the power of his legs as the battle has it (locomotion.ts caps: his fitness, his wounds, how tired he is), so that
     his body gets up in the time the battle's own law gives him (flesh-moves.ts durOf) */
  const lc=u._lcap;o.liftW=lc&&lc.liftW>1?lc.liftW:0;
 }
 o.world=WORLD;
 return o;
}
const WORLD     ={ground:(x     ,y     )=>0,boxes:null,sim:null};

function landed(sim     ,r     ){
 const u=r.u,p=r.b.p,t=sim.time;
 r.mode='down';r.downAt=t;r.slow=0;
 /* the way he lies: from his hips to his head, along the ground */
 const dx=p[JJ.HEA*3]-p[JJ.PEL*3],dy=p[JJ.HEA*3+1]-p[JJ.PEL*3+1],l=sqrt(dx*dx+dy*dy);
 const mb=r.inf?u.bal:u.mbal;
 if(mb){
  if(l>.15){if(r.inf)mb.fallDir={x:dx/l,y:dy/l};else mb.dir={x:dx/l,y:dy/l};}
  if(mb.mode==='falling'){mb.mode='down';mb.landed=t;if(r.inf)mb.until=t+(S.zbodyModel&&S.zbodyModel.lieFor||.4);}
 }
 if(!r.inf&&u.alive&&!u.dead)u.downUntil=Math.max(u.downUntil||0,t+FM.lie);
 FM.stats.lands++;
}
/* Back on his plan: his body is held again, at the height it has reached. */
function taken(sim     ,r     ){
 const u=r.u;
 FL.take(r.b,r.Ts);
 for(let j=0;j<N3;j++)r.T[j]=r.Ts[j];
 r.mode='held';r.fall=null;r.st={};r.skip=null;r.idle=0;
 u._solid=1;
 FM.stats.rises++;
}
function freeStep(sim     ,r     ,dt     ,limp     ){
 const u=r.u,b=r.b,M=MV(),t=sim.time,mb=r.inf?u.bal:u.mbal,mode=mb&&mb.mode;
 if(r.mode==='falling'){
  if(!limp&&M&&M.fall)M.fall(b,r.st,optsOf(sim,r,limp));
  else if(limp&&!r.st.limp){b.sk.fill(0);b.ga=0;b.gk.fill(0);r.st.limp=true;}
  if(!r.inf&&u.alive&&!u.dead)u.downUntil=Math.max(u.downUntil||0,t+FM.gate);
  /* his trunk is what has landed or not: a hand or a foot may still be falling into place */
  const v=b.v,P3=JJ.PEL*3,C3=JJ.CHE*3,lv=FM.landV*FM.landV;
  const hz=b.p[P3+2]-b.gz[JJ.PEL],slow=v[P3]*v[P3]+v[P3+1]*v[P3+1]+v[P3+2]*v[P3+2]<lv&&v[C3]*v[C3]+v[C3+1]*v[C3+1]+v[C3+2]*v[C3+2]<lv;
  if(b.asleep||hz<FM.landH*r.stature&&slow){r.slow+=dt;if(b.asleep||r.slow>=FM.landFor)landed(sim,r);}else r.slow=0;
  return;
 }
 if(r.mode==='down'){
  if(limp){if(!r.st.limp){b.sk.fill(0);b.ga=0;b.gk.fill(0);r.st={limp:true};}return;}
  if(r.st.limp){r.st={};FL.wake(b);}                      // he has come round
  if(mode==='rising'){
   r.mode='rising';r.st.riseAt=t;r.act=null;FL.wake(b);
   /* he gets up facing the way he lies (flesh-moves.ts heading), so the pose his plan has for him is made that way */
   const h=M&&M.heading?M.heading(b):null;if(h&&(h[0]||h[1]))u.angle=DM().atan2(h[1],h[0]);
  }
  else if(r.inf&&mode==='crawl'){
   /* it crawls (zbody.ts zOnGround: its legs are gone, its arms are not): it moves by its own mover from here, so its
      body goes back to its plan, which crawls, facing the way it lies (hips to head) */
   const p=b.p,hx=p[JJ.HEA*3]-p[JJ.PEL*3],hy=p[JJ.HEA*3+1]-p[JJ.PEL*3+1];
   if(hx*hx+hy*hy>.01)u.angle=DM().atan2(hy,hx);
   r.g=ground(sim,u.x,u.y);
   if(planInto(sim,r)){toWorld(u,r.Jp,r.Ts,r.g);taken(sim,r);FM.stats.crawls++;FM.stats.rises--;}
   return;
  }
  else{
   const a=r.act;
   if(a&&(t>=a.until||a.on&&(a.on.dead||a.on.alive===false||a.on.editorRemoved)))r.act=null;
   const o=optsOf(sim,r,false);
   const MA=root.CinderFleshActs;
   if(r.act&&MA&&MA.act){actInto(sim,r,o);FL.wake(b);r.act.res=MA.act(b,r.act.st,o)||null;}
   else{o.act=null;if(M&&M.lie)M.lie(b,r.st,o);}
   return;
  }
 }
 if(r.mode==='rising'){
  if(limp||mode==='down'){r.mode='down';return;}
  if(mode==='falling'){refall(sim,r,r.fall&&r.fall.dir,r.fall?r.fall.why:'out');return;}
  /* the pose he is getting up to: his plan's, crouching where he is (body.ts), which his legs then straighten */
  r.g=ground(sim,u.x,u.y);
  if(!planInto(sim,r,FM.crouch)){taken(sim,r);return;}
  toWorld(u,r.Jp,r.Ts,r.g);
  const o=optsOf(sim,r,false);
  /* the movement's clock runs by the step his body is stepped by (decided 2026-12-17: by the battle's usual step, a
     battle stepped at a 30th of a second ran it at half speed, and getting up took twice the law's time) */
  o.dt=dt;
  const res=M&&M.rise?M.rise(b,r.st,o):{done:true,cannot:null};
  if(res&&res.cannot){
   /* he cannot (weight on him, no legs for it): he lies, and asks again in a moment */
   r.cannot=res.cannot;r.mode='down';r.st={};
   if(mb&&mb.mode==='rising'){mb.mode='down';if(!r.inf)u.downUntil=t+1;else mb.until=t+1;}
   return;
  }
  if(res&&res.done){
   /* where he has come up: the movement set his plan's pose on his planted foot (turned by res.turn about res.about and
      moved by res.dx, res.dy), so his place and facing in the battle go with it */
   if(res.turn){
    const c=res.turn[0],s=res.turn[1],ax=res.about[0],ay=res.about[1],x=u.x-ax,y=u.y-ay;
    u.x=ax+c*x-s*y+res.dx;u.y=ay+s*x+c*y+res.dy;if(sim.menMoved&&!u.isRow)sim.menMoved(u);
    if(c!==1||s!==0)u.angle=(u.angle||0)+DM().atan2(s,c);
   }
   /* handed back at the height his body has come up to (a crouch's at the least), his plan made at that height: handed
      back at a crouch's whatever his height, a man up off his knee was taken back down to kneel, his head 31 cm in two
      steps, and stood up again over a second by his plan's own pace (decided 2026-12-17) */
   if(!r.inf){
    const hb=clamp(u._ph||0,FM.crouch,1);
    r.g=ground(sim,u.x,u.y);
    if(planInto(sim,r,hb))toWorld(u,r.Jp,r.Ts,r.g);
    taken(sim,r);u._ph=hb;
   }else taken(sim,r);
  }
 }
}

/* ---- hands that hold ------------------------------------------------------------------------------------------------- */
const PART     ={chest:[CC.C_THO,.75],collar:[CC.C_THO,.9],neck:[CC.C_NCK,.4],head:[CC.C_HEAD,0],pelvis:[CC.C_ABD,.1],
 lSh:[CC.C_LUP,.05],rSh:[CC.C_RUP,.05],lEl:[CC.C_LUP,.95],rEl:[CC.C_RUP,.95],lWr:[CC.C_LFO,.9],rWr:[CC.C_RFO,.9],
 lKn:[CC.C_LTH,.95],rKn:[CC.C_RTH,.95],lAn:[CC.C_LSK,.92],rAn:[CC.C_RSK,.92],leg:[CC.C_LSK,.5],arm:[CC.C_LFO,.3]};
function pinFor(F     ,n     ){return F.pool[n]||(F.pool[n]={a:null,i:0,b:null,j:0,k:0,s:0,d:0,within:false,stiff:1,off:false,acc:0,f:0,gap:0,grip:null,max:0,over:0});}
/* What one hand of a hold can take before it is dragged along what it holds (N): the grip's own strength (grapple.ts
   holdOf: the hand's grip against the friction of what it is on), shared between its hands. Teeth: FM.jaw. */
const handMax=(g     ,hands     )=>g&&g.Fmax>0?g.Fmax/(hands>1?2:1):FM.grip;
function pinsOf(sim     ,F     ){
 const out=F.pins;out.length=0;let n=0;
 /* the infected's plan says where each of its hands and its mouth are on the man it holds (z-fight.ts) */
 for(let k=0;k<F.live.length;k++){
  const r=F.live[k],o=r.inf?r.o:null,H=o&&o.hands;
  if(!H||!H.length||r.b.mode===0)continue;
  for(let h=0;h<H.length;h++){
   const e=H[h],rb=e.man?REC.get(e.man):null;if(!rb||!rb.b.mode||e.cap==null)continue;
   const q=FL.partAt(rb.b,e.cap,e.s||0,PA),pn=pinFor(F,n++);
   pn.a=r.b;pn.i=e.hand==='teeth'?JJ.HEA:e.hand==='l'?JJ.LWR:JJ.RWR;pn.b=rb.b;pn.j=q.j;pn.k=q.k;pn.s=q.j===q.k?0:(e.s||0);
   pn.d=e.d>0?e.d:q.r+(e.hand==='teeth'?r.b.cr[CC.C_HEAD*2]*.9:FM.hand);pn.within=false;pn.stiff=1;pn.off=false;pn.grip=e.grip||null;
   pn.max=e.hand==='teeth'?FM.jaw:handMax(e.grip,e.grip?e.grip.hands:1);
   out.push(pn);
  }
 }
 /* men's grips on each other (grapple.ts): each hand of the hold on the part it names */
 const G=sim._gr&&sim._gr.grips;
 if(G&&G.size)for(const g of G.values()){
  if(g.what==='weapon'||g.what==='haul')continue;
  const A=sim.entity?sim.entity(g.holder):null,B=sim.entity?sim.entity(g.held):null;
  if(!A||!B||A.zombie||A.isRow)continue;
  const ra=REC.get(A),rb=REC.get(B);if(!ra||!rb||!ra.b.mode||!rb.b.mode)continue;
  const pt=PART[g.part]||PART.chest,q=FL.partAt(rb.b,pt[0],pt[1],PA);
  /* one hand: the one his plan has nearer the hold */
  const pa=ra.b.p,dl=(pa[JJ.LWR*3]-q.x)*(pa[JJ.LWR*3]-q.x)+(pa[JJ.LWR*3+1]-q.y)*(pa[JJ.LWR*3+1]-q.y)+(pa[JJ.LWR*3+2]-q.z)*(pa[JJ.LWR*3+2]-q.z);
  const dr=(pa[JJ.RWR*3]-q.x)*(pa[JJ.RWR*3]-q.x)+(pa[JJ.RWR*3+1]-q.y)*(pa[JJ.RWR*3+1]-q.y)+(pa[JJ.RWR*3+2]-q.z)*(pa[JJ.RWR*3+2]-q.z);
  const hands=g.hands>1?2:1;
  for(let h=0;h<hands;h++){
   const pn=pinFor(F,n++);
   pn.a=ra.b;pn.i=hands>1?(h?JJ.LWR:JJ.RWR):(dl<dr?JJ.LWR:JJ.RWR);pn.b=rb.b;pn.j=q.j;pn.k=q.k;pn.s=q.j===q.k?0:pt[1];
   pn.d=q.r+FM.hand;pn.within=false;pn.stiff=1;pn.off=false;pn.grip=g;pn.max=handMax(g,hands);
   out.push(pn);
  }
 }
 FM.stats.pins+=out.length;
 return out;
}

/* ---- what goes out ----------------------------------------------------------------------------------------------- */
/* What he holds goes with his hand: its grip and its tip are carried by how his forearm now lies against how his plan
   had it (the least turn that takes the one onto the other, and the wrist's move). */
function carry(c     ,r     ){
 const ob=c.obj;if(!ob||!ob.grip)return;
 const left=c.side==='L',E=(left?JJ.LEL:JJ.REL)*3,Wr=(left?JJ.LWR:JJ.RWR)*3,P0=r.Jp,P1=c.J;
 let ax=P0[Wr]-P0[E],ay=P0[Wr+1]-P0[E+1],az=P0[Wr+2]-P0[E+2],bx=P1[Wr]-P1[E],by=P1[Wr+1]-P1[E+1],bz=P1[Wr+2]-P1[E+2];
 const la=sqrt(ax*ax+ay*ay+az*az),lb=sqrt(bx*bx+by*by+bz*bz);
 const mv=Math.abs(P1[Wr]-P0[Wr])+Math.abs(P1[Wr+1]-P0[Wr+1])+Math.abs(P1[Wr+2]-P0[Wr+2]);
 if(la<1e-6||lb<1e-6||mv<1e-5)return;
 ax/=la;ay/=la;az/=la;bx/=lb;by/=lb;bz/=lb;
 /* the turn from a to b as a quaternion (1 + a.b, a x b), made unit */
 let qw=1+ax*bx+ay*by+az*bz,qx=ay*bz-az*by,qy=az*bx-ax*bz,qz=ax*by-ay*bx;
 const n=sqrt(qw*qw+qx*qx+qy*qy+qz*qz);
 if(n<1e-6){qw=1;qx=qy=qz=0;}else{qw/=n;qx/=n;qy/=n;qz/=n;}
 const turn=(v     )=>{
  const x=v[0]-P0[Wr],y=v[1]-P0[Wr+1],z=v[2]-P0[Wr+2];
  const tx=2*(qy*z-qz*y),ty=2*(qz*x-qx*z),tz=2*(qx*y-qy*x);
  return[P1[Wr]+x+qw*tx+(qy*tz-qz*ty),P1[Wr+1]+y+qw*ty+(qz*tx-qx*tz),P1[Wr+2]+z+qw*tz+(qx*ty-qy*tx)];
 };
 c.obj={key:ob.key,grip:turn(ob.grip),tip:ob.tip?turn(ob.tip):null};
}
function publish(sim     ,r     ,t     ){
 const u=r.u,b=r.b,p=b.p;
 let c=u.cqc;
 const own=!c||c===r.cq;
 if(own){
  /* body.ts has nothing out for him (he is dead, or was never a fighter): this is his record */
  if(!r.cq){r.cq={t,tech:null,phase:'fall',s:1,side:'R',aim:null,guard:null,J:r.J,J0:r.J0,A:null,obj:null,drop:null,grips:[],hit:null,wounds:[],strike:null};
   toFrame(u,r.W,r.J,r.g);}
  const k=r.J0;r.J0=r.J;r.J=k;c=r.cq;c.J=r.J;c.J0=r.J0;u.cqc=c;
 }
 r.W0.set(r.W);
 for(let j=0;j<N3;j++)r.W[j]=p[j];
 if(r.fresh){r.W0.set(r.W);r.fresh=false;}
 toFrame(u,p,c.J,r.g);
 c.t=t;c.solid=true;c.free=b.mode===2;c.rest=!!b.asleep;c.W=r.W;c.W0=r.W0;c.kind=r.inf?'infected':'man';
 if(b.mode===2){c.phase=r.mode==='rising'?'getup':'fall';c.s=r.mode==='falling'?clamp((t-(r.fall?r.fall.t0:t))/.9,0,1):1;}
 else if(!own&&b.moved>1e-5)carry(c,r);
}

/* ---- the step ------------------------------------------------------------------------------------------------------ */
/* one of the infected going over, down or getting up (zbody.ts): with S.fleshModel.infected false it has no body then */
const offFeet=(z     )=>{const b=z.bal;return !!b&&(b.mode==='falling'||b.mode==='down'||b.mode==='rising');};
function stepAll(sim     ,dt     ){
 const F=sim._flesh;
 if(!ON()){if(F&&F.list.length)for(const r of F.list.slice())drop(sim,r);return;}
 const A=sim._bodyActive,t=sim.time;
 if(A&&A.size)for(const u of A)if(u&&u.cqc&&!u.cqc.rest&&!u.zombie&&!u.isRow&&!REC.get(u)&&!kept(u))need(sim,u);
 if(sim.zFightWants&&sim._zFighters)for(const z of sim._zFighters)if(z&&!REC.get(z)&&!kept(z)&&sim.zFightWants(z)&&!(FM.infected===false&&offFeet(z)))need(sim,z);
 /* (Over the top 7.394) and a man starting over something on a fitted crossing (one already held is held to it) */
 const TR=sim._tvS;
 if(FM.cross&&FM.cross.on&&TR&&TR.crossers&&TR.crossers.size)for(const id of TR.crossers){const u=sim.unitById?sim.unitById(id):sim.units[id];if(u&&!kept(u)&&crossing(sim,u)){const r=need(sim,u);if(r.b.mode!==2&&!r.cross){r.cross=true;r.b.he=0;r.b.pad=S.wearsPads&&S.wearsPads(sim,u,crossBuild(sim,u))?FM.cross.pad:0;}}}
 const G=sim._flesh;if(!G||!G.list.length)return;
 WORLD.ground=(x     ,y     )=>ground(sim,x,y);WORLD.sim=sim;
 const live=G.live;live.length=0;
 const list=G.list;
 for(let n=0;n<list.length;n++){
  const r=list[n],u=r.u,b=r.b;
  if(kept(u)){drop(sim,r);n--;continue;}
  const limp=limpOf(sim,u),mb=r.inf?u.bal:u.mbal,mode=mb&&mb.mode;
  if(b.mode!==2){
   r.g=ground(sim,u.x,u.y);
   const c=u.cqc,mine=c&&c===r.cq;
   let has=false;
   if(r.cross){
    /* over, or stopped short: let go (the page goes on from the pose it last drew him in) */
    if(!crossing(sim,u)){if(u._tvb)u._tvb=null;if(r.car&&PKM())PKM().load(sim,r.car,NOLOAD);drop(sim,r);n--;continue;}
    has=crossInto(sim,r);
   }else if(r.inf){
    has=planInto(sim,r);
    /* nothing wants it fighting any more (z-fight.ts) and it is on its feet: its body is let go of after a moment */
    if(has&&!limp&&(mode==='up'||mode==='stagger'||mode==='crawl')&&sim.zFightWants&&!sim.zFightWants(u)){
     r.unw=(r.unw||0)+dt;
     if(r.unw>=FM.idleFor&&b.mode===1){drop(sim,r);n--;continue;}
    }else r.unw=0;
   }
   else if(c&&c.J&&!mine){r.Jp.set(c.J);has=true;}
   /* Killed or put out, he is let go from where he is, at the speed his last step gave him: no plan is asked where he
      goes next. Held for the step he died in to its plan, one of the infected was laid down by it at once (the plan
      lays one with nothing in its legs on the ground) and let go with the speed of getting there: its head came down
      half a metre in a thirtieth of a second (decided 2026-12-17: five of seventeen watched going down in an overrun).
      One with no body yet has it made as it is drawn (free). */
   if(limp){/* let go below, as he is */}
   else if(has){
    toWorld(u,r.Jp,r.T,r.g);
    if(r.cross&&r.car)rideCar(sim,r);
    /* (Over the top 7.394) a crossing's forearm ends at his wrist: a hand flat on a sill or a bonnet lies along it,
       not on out along his forearm as a fist does (flesh.ts b.he) */
    if(b.mode===0){FL.hold(b,r.T);if(r.cross)b.he=0;else u._solid=1;r.fresh=true;}else FL.plan(b,r.T);
    r.idle=0;
    if(r.cross)b.solids=crossSolids(sim,r);
   }else if(b.mode===0){drop(sim,r);n--;continue;}
   else{
    /* nothing holds him to a plan any more (he has walked off, the fight is over): kept until his body is still */
    FL.plan(b,r.T);
    r.idle=b.moved>1e-4?0:r.idle+dt;
    if(r.idle>=FM.idleFor&&!limp){drop(sim,r);n--;continue;}
   }
   b.dt=dt;
   hits(sim,r);
   if(!r.cross&&(limp||!r.inf&&(mode==='down'||mode==='falling')||r.inf&&(mode==='falling'||mode==='down'&&!u.zcrawl))){
    /* the infected's falls by the old clock (S.fleshModel.infected false): no body takes them */
    if(r.inf&&FM.infected===false){drop(sim,r);n--;continue;}
    /* put out or killed on his feet, or a fall the balance made before his body was there to take it */
    const d=mb&&(r.inf?mb.fallDir:mb.dir)||null;
    if(!free(sim,r,d,limp?'out':mb&&mb.why||'out')){drop(sim,r);n--;continue;}
    if(r.inf&&mb)mb.solid=true;                             // zbody.ts waits on its body from here
   }
  }
  if(b.mode===2){
   freeStep(sim,r,dt,limp);
   if(b.mode===2&&!b.asleep)b.near=boxesNear(sim,G,b.p[0],b.p[1],1.3,r.skip);
  }
  live.push(r);
 }
 if(!live.length)return;
 const bodies=G.bodies||(G.bodies=[]);bodies.length=0;
 for(let k=0;k<live.length;k++)bodies.push(live[k].b);
 const pins=pinsOf(sim,G);
 FL.step(bodies,pins.length?pins:null,WORLD,dt);
 FM.stats.steps++;
 /* what each hold took to stay on this step (N, the most of its hands) and how far off its hand still is (m): the grip's
    own strength is asked against it (grapple.ts gripStep) */
 for(let k=0;k<pins.length;k++){
  const pn=pins[k],g=pn.grip;if(!g)continue;
  if(g.pinAt!==t){g.pinAt=t;g.pinF=0;g.pinGap=0;g.pinOver=0;}
  if(pn.f>g.pinF)g.pinF=pn.f;if(pn.gap>g.pinGap)g.pinGap=pn.gap;if(pn.over>g.pinOver)g.pinOver=pn.over;
 }
 let held=0,fr=0;
 for(let k=0;k<live.length;k++){
  const r=live[k],u=r.u,b=r.b;
  if(b.mode===2){
   fr++;
   /* he is where his hips are, and as high as his head is */
   const px=b.p[JJ.PEL*3],py=b.p[JJ.PEL*3+1];
   if(px!==u.x||py!==u.y){u.x=px;u.y=py;if(sim.menMoved&&!u.isRow)sim.menMoved(u);}
   r.g=ground(sim,u.x,u.y);
   const top=Math.max(b.p[JJ.HEA*3+2]+b.cr[CC.C_HEAD*2]-r.g,b.p[JJ.CHE*3+2]+b.cr[CC.C_THO*2]-r.g);
   u._ph=clamp(top/r.stature,.12,1);
   /* one of the infected has no posture of its own but a word (a row: _post and its LOW flag; a unit: written at once):
      the word is the body's, step by step (locomotion.ts's classes: standing from 0.78, crouching from 0.34); one that
      crawls is prone, as the horde's think says each time it thinks (zombies.ts), however its body is held up on its
      arms, or the two would write over each other */
   if(r.inf){const w=u.zcrawl?'prone':u._ph>=.78?'stand':u._ph>=.34?'crouch':'prone';if(u.posture!==w)u.posture=w;}
   if(u.path&&u.path.length)u.path=[];
  }else{
   held++;
   /* the same word once its body is held: a crawl begun while it still lay free was written as the class of its height
      (locomotion.ts takes the body's height for one off its feet), and nothing wrote it again (decided 2026-12-17: one
      with both legs shot away crawled as 'crouch', at a crouching man's pace and in his hit box) */
   if(r.inf&&u.zcrawl&&u.posture!=='prone')u.posture='prone';
  }
  /* (with a record of his own: one held by somebody else since he fell has none, and let go of as he lies still there was
     nothing to write on, which stopped the battle; decided 2026-12-24) */
  if(b.mode===2&&b.asleep&&r.restPub>=2&&r.cq&&u.cqc===r.cq){r.cq.t=t;FM.stats.rest++;continue;}
  if(r.cross){publishCross(sim,r,t);crossLoad(sim,r,dt);FM.stats.cross++;continue;}
  publish(sim,r,t);
  r.restPub=b.mode===2&&b.asleep?(r.restPub||0)+1:0;
 }
 FM.stats.held=held;FM.stats.free=fr;
}
if(S.onStepEnd)S.onStepEnd('flesh',function(          dt     ){
 if(!(dt>0))return;
 if(!this._flesh&&!(this._bodyActive&&this._bodyActive.size)&&!(this._zFighters&&this._zFighters.size)&&!(this._tvS&&this._tvS.crossers&&this._tvS.crossers.size))return;
 stepAll(this,dt);
});
})(typeof globalThis!=='undefined'?globalThis:this);
