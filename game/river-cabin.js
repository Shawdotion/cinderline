/* GENERATED from src/river-cabin.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Aboard 7.4.3 — the riders' view of Over the river: the men in the helicopters seen from their own seats, in the air,
   landing, getting out and carrying on as the same man; the cockpit and the door gun. Page only, and presentation only:
   it reads the battle and the cabin's own records (cabin.ts), and writes nothing into either; what it keeps is its own,
   on the eye (POV) and the free camera.

     THE SEAT         a man aboard is off the field (extraction.js putAboard: alive false, editorRemoved), so the eye had
                      nothing to look through. gl-world.js's povUnitEye now asks here first: his eye in his head, in his
                      seat, in the cabin as it is drawn this frame, turned where his attention is (cabin.ts gaze), the
                      player's drag inside his neck's reach. The cabin is the still frame: nothing moves it on the screen
                      but his head, and every manoeuvre shows in the openings.
     THE CABIN        drawn round the eye from the one description of it (rotors.ts RT.cabins): walls with the door and the
                      round windows cut out of them, the floor, the ceiling's frames and the gearbox's hump, the bulkhead
                      and its doorway, the clamshell's leaves; the troop seats; the section in them in their own dress and
                      kit, breathing, shifting a hand on the weapon, their heads on their gaze; the crew; the gun laid where
                      the battle lays it; his own knees, hands and weapon.
     GETTING OUT      the door line walks to the sill in time for each man's turn (cabin.ts exitPlan), up the aisle and
                      in, past the man in the doorway, who leans aft out of the way, and the engineer at his gun forward
                      of him; the clamshell's line is a cut, counted. Each door exit's last 0.9 s is drawn as the man goes:
                      the sill, the drop, two strides, ending where the battle lets him off; the eye's own man goes so
                      too, his eye with him, and then the game's own eye on him (pov-control.js watch), seeded with the
                      ride's, or the player's if F was pressed while he sat.
     THE CREW         on the free camera, nobody's eye, placed inside its own step so it is this frame's: THE COCKPIT, the
                      commander's eye, along the route and onto the spot, rolling with the aircraft (levelled by 0.3 of the
                      bank with STEADY VIEW off); THE DOOR GUN, behind the gun along its lay.
     COMFORT          a cut (120 ms of black) for anything he does not do himself; STEADY VIEW, on by default, takes the
                      trunk's sway out of the eye, caps a head turn at 400 degrees a second and darkens the edges while
                      the view turns fast; it never levels the horizon. */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderGL||!window.CinderGL.pov||!window.CinderCabin||!window.CinderRotors)return;
const GL=window.CinderGL,POV=GL.pov,CC=window.CinderCabin,TW=window.CinderTween,K=CC.K;
const RD=()=>window.CinderRagdoll;
const API=()=>GL.active&&GL.api?GL.api:null;
const warned=new Set(),warn=(what     ,e     )=>{if(!warned.has(what)){warned.add(what);console.warn('Aboard: '+what,e);}};
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v)),wrap=(a     )=>Math.atan2(Math.sin(a),Math.cos(a)),lerp=(a     ,b     ,t     )=>a+(b-a)*t;
const smooth=(t     )=>t<=0?0:t>=1?1:t*t*(3-2*t);
/* any battle with aircraft in it (Pristan 7.10): until then the airfield's alone, Over the river, Lift after lift (7.5),
   whose transports are the same aircraft, and the three trades' missions (7.6), whose H-60s have no cabin drawn but bank
   and pitch as the others do; now a Pristan battle's too, whose aircraft are drawn wherever they are */
const withAir=(s     )=>!!s&&!!s.rotors&&s.rotors.length>0;
const river=()=>typeof sim!=='undefined'&&withAir(sim);
/* the moment drawn: the battle's clock between the steps */
const tNow=()=>TW&&TW.valid?TW.time:sim.time;
const cabinOf=(h     )=>h?CC.cabinOf(h):null;
/* (The Ka-52, rebuilt 7.257) a type's cockpit where it has no cabin, its pilots' eyes as the battle seats them (h.crew[i].seat) */
const cockpitOf=(h     )=>{const R=window.CinderRotors&&CinderRotors.model,K=h&&R&&R.cockpits?R.cockpits[h.kind]:null;return K||null;};
/* a man who can get up and go out himself: not dead, not out, not down hurt (extraction.js letOff lets those off as casualties) */
const able=(u     )=>!u.dead&&!u.incapacitated&&!(u.injury&&u.injury.out);
/* the free camera is the view: but not while a helmet camera's picture is drawn (gl-world.js GL.eyeShot), which is a man's eye */
const freeOn=()=>!!(POV.free&&POV.free.on&&!GL.eyeCam);
const ORD=['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'];
const mm=(t     )=>{t=Math.max(0,Math.round(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');};
/* his gaze's words (cabin.ts gaze) after "Looking": a thing is looked at, a way is looked ("Looking the gun", it said) */
const lookAt=(w     )=>w==='in'?'across the cabin':/^(out|forward|about|at )/.test(w)?w:'at '+w;

/* ---- STEADY VIEW: a switch on the raid's panel, remembered ------------------------------------------------------------ */
let steady=true;try{steady=localStorage.getItem('cinderline.aboard.steady')!=='0';}catch(_){steady=true;}
CC.steady=steady;
function setSteady(v     ){steady=!!v;CC.steady=steady;try{localStorage.setItem('cinderline.aboard.steady',steady?'1':'0');}catch(_){}}

/* ---- the step: the cabin's records, once a battle step, after it (as sound-tap.js hangs on the tween) ----------------- */
if(TW&&typeof TW.after==='function'){
 const after=TW.after;
 TW.after=function(s     ){const r=after.call(this,s);if(withAir(s))try{CC.sample(s);}catch(e){warn('the cabin\'s step',e);}return r;};
}

/* ---- the shell: the cabin's inside, made once, in the aircraft's frame ------------------------------------------------- */
const SHELL=new WeakMap(),COLS     ={};
/* the inside's paint, dim and unlit (EST: a light grey-green at 0.35 of its brightness), so that nothing in the cabin seems
   lit through the hull and the openings are the bright parts of the picture; the panel, the gun and the dark parts as
   they are */
const PAINT     ={wall:'#a9b2a3',floor:'#8a877a',ceil:'#a3aaa0',rib:'#7d8479',bulk:'#9aa296',seat:'#8f8d6b',fold:'#7a7860',ring:'#3a3b36',
 hump:'#959c91',frame:'#8c9488',panel:'#3f8f87',dark:'#1e2220',gun:'#2a2c2b',
 /* (The remodel 7.224) an American cockpit's panel: black, as the H-60's is (EST); the troop seats' aluminium tube and their
    olive webbing, the harness's straps, the crew seats' armour */
 panelUS:'#2b2f30',tube:'#9a9d96',web:'#5d6148',strap:'#3d3f30',armour:'#4a4d4b'},LIT     ={panel:.75,panelUS:.75,dark:1,gun:1},DIM=.35;
function colOf(A     ,k     ){let c=COLS[k];if(c===undefined){const v=parseInt(PAINT[k].slice(1),16),f=LIT[k]||DIM;c=COLS[k]=window.CinderGLCore.rgba(((v>>16)&255)*f,((v>>8)&255)*f,(v&255)*f,1);}return c;}
function shellOf(C     ){
 let T=SHELL.get(C);if(T)return T;
 T=[];
 const W=C.wall,F=C.floor,Ce=C.ceil,Fo=C.fore,Af=C.aft;
 const q=(a     ,b     ,c     ,d     ,col     ,n     )=>{T.push([a,b,c,col,n],[a,c,d,col,n]);};
 /* the floor, and its tie-down rings in rows */
 q([Af,-W,F],[Fo,-W,F],[Fo,W,F],[Af,W,F],'floor',[0,0,1]);
 for(let x=Fo-.5;x>Af+.3;x-=.55)for(const y of [-.5,.5])q([x-.03,y-.03,F+.004],[x+.03,y-.03,F+.004],[x+.03,y+.03,F+.004],[x-.03,y+.03,F+.004],'ring',[0,0,1]);
 /* the ceiling, the gearbox's hump coming down into it, and the frames every 0.55 m */
 q([Af,-W,Ce],[Af,W,Ce],[Fo,W,Ce],[Fo,-W,Ce],'ceil',[0,0,-1]);
 if(C.hump){const x0=C.hump.x0,x1=C.hump.x1,y0=-C.hump.y,y1=C.hump.y,z0=Ce-.14;
  q([x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[x1,y0,z0],'hump',[0,0,-1]);
  q([x0,y0,z0],[x1,y0,z0],[x1,y0,Ce],[x0,y0,Ce],'hump',[0,1,0]);q([x0,y1,z0],[x0,y1,Ce],[x1,y1,Ce],[x1,y1,z0],'hump',[0,-1,0]);
  q([x0,y0,z0],[x0,y0,Ce],[x0,y1,Ce],[x0,y1,z0],'hump',[1,0,0]);q([x1,y0,z0],[x1,y1,z0],[x1,y1,Ce],[x1,y0,Ce],'hump',[-1,0,0]);}
 for(let x=Fo-.3;x>Af+.1;x-=.55)q([x-.03,-W,Ce-.006],[x-.03,W,Ce-.006],[x+.03,W,Ce-.006],[x+.03,-W,Ce-.006],'rib',[0,0,-1]);
 /* the walls, with what is cut out of them: the door, the round windows (each a twelve-sided hole) */
 for(const side of [-1,1]){
  const y=side*W,n=[0,-side,0],wall=side<0?'port':'stbd';
  const holes=C.holes.filter((h     )=>h.wall===wall).map((h     )=>h.c?{x0:h.c[0]-h.r,x1:h.c[0]+h.r,z0:h.c[1]-h.r,z1:h.c[1]+h.r,c:h.c,r:h.r}:{x0:h.x[0],x1:h.x[1],z0:h.z[0],z1:h.z[1]}).sort((a     ,b     )=>a.x0-b.x0);
  const rect=(x0     ,x1     ,z0     ,z1     )=>{if(x1-x0<1e-6||z1-z0<1e-6)return;q([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],'wall',n);};
  let x=Af;
  for(const H of holes){
   rect(x,H.x0,F,Ce);
   rect(H.x0,H.x1,F,H.z0);rect(H.x0,H.x1,H.z1,Ce);
   if(H.c){
    /* the ring between the window's square and its twelve sides, corner to corner */
    const P=[],S=[];
    for(let i=0;i<12;i++){const a=(15+30*i)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),m=Math.max(Math.abs(c),Math.abs(s));
     P.push([H.c[0]+H.r*c*.999,y,H.c[1]+H.r*s*.999]);S.push([H.c[0]+H.r*c/m,y,H.c[1]+H.r*s/m]);}
    for(let i=0;i<12;i++){const j=(i+1)%12;q(P[i],P[j],S[j],S[i],'wall',n);}
   }
   x=H.x1;
  }
  rect(x,Fo,F,Ce);
  /* the frames down the walls, where the wall is whole */
  for(let fx=Fo-.3;fx>Af+.1;fx-=.55){if(holes.some((H     )=>fx>H.x0-.05&&fx<H.x1+.05))continue;const yy=side*(W-.006);q([fx-.03,yy,F],[fx+.03,yy,F],[fx+.03,yy,Ce],[fx-.03,yy,Ce],'rib',n);}
 }
 /* the bulkhead to the flight deck, its doorway open */
 {const D=C.holes.find((h     )=>h.key==='doorway'),n=[-1,0,0],x=Fo;
  q([x,-W,F],[x,D.y[0],F],[x,D.y[0],Ce],[x,-W,Ce],'bulk',n);q([x,D.y[1],F],[x,W,F],[x,W,Ce],[x,D.y[1],Ce],'bulk',n);
  q([x,D.y[0],D.z[1]],[x,D.y[1],D.z[1]],[x,D.y[1],Ce],[x,D.y[0],Ce],'bulk',n);}
 /* the flight deck through the doorway, as far as stage 1 goes (EST): its floor a little over the cabin's, its sides up
    to the glazing (the hull mesh's glass, river-fx.js) and, aft of the glazing, to its roof; the panel's foot. The hull
    from inside leaves out the faces the eye is inside of, its bottom under the deck with them, and a third of the lines
    through the doorway from the benches met the ground under the pilots */
 if(C.deck){const z0=F+.1,x1=C.deck.x1,gx=C.deck.gx,gz=C.deck.gz,rz=C.deck.rz,yw=C.deck.yw;
  q([Fo,-yw,z0],[x1,-yw,z0],[x1,yw,z0],[Fo,yw,z0],'floor',[0,0,1]);
  for(const s of [-1,1]){const y=s*yw,n=[0,-s,0];q([Fo,y,z0],[x1,y,z0],[x1,y,gz],[Fo,y,gz],'wall',n);q([Fo,y,gz],[gx,y,gz],[gx,y,rz],[Fo,y,rz],'wall',n);}
  q([Fo,-yw,rz],[Fo,yw,rz],[gx,yw,rz],[gx,-yw,rz],'ceil',[0,0,-1]);
  /* (The remodel 7.237) the console's face under the panel, at the panel's foot (it stood at 7.4's 6.6 m) */
  const Pn=C.panel,px=Pn?Pn.x0+.05:6.6,pz=Pn?Pn.z0:1.75;
  q([px,-yw,z0],[px,yw,z0],[px,yw,pz],[px,-yw,pz],'dark',[-1,0,0]);}
 /* the frame round the clamshell's opening (its leaves are drawn as they swing) */
 {const D=C.holes.find((h     )=>h.key==='clamshell'),n=[1,0,0],x=Af;if(D){
  q([x,-W,F],[x,-W,Ce],[x,D.y[0],Ce],[x,D.y[0],F],'frame',n);q([x,D.y[1],F],[x,D.y[1],Ce],[x,W,Ce],[x,W,F],'frame',n);
  q([x,D.y[0],D.z[1]],[x,D.y[0],Ce],[x,D.y[1],Ce],[x,D.y[1],D.z[1]],'frame',n);}
  /* (Seen aboard) a cabin without a clamshell (the H-60's): its after wall whole */
  else q([x,-W,F],[x,-W,Ce],[x,W,Ce],[x,W,F],'bulk',n);}
 SHELL.set(C,T);
 return T;
}

/* ---- the men: poses in the aircraft's frame, then the world ---------------------------------------------------------- */
const LP=new Float32Array(51),WP=new Float32Array(51),SP=new Float64Array(51),TMP=[0,0,0];
const gunLen=(u     )=>{const R=RD();return R&&R.gunOf?R.gunOf(u.weapon,u.weaponId).len||.9:.9;};
/* a pose made in the frame onto the world, by the frame drawn this frame */
function toWorldPose(P     ,src     ,dst     ){for(let j=0;j<17;j++){TMP[0]=src[j*3];TMP[1]=src[j*3+1];TMP[2]=src[j*3+2];const w=CC.toWorld(P,TMP);dst[j*3]=w[0];dst[j*3+1]=w[1];dst[j*3+2]=w[2];}return dst;}
/* a man on his feet in the frame (ragdoll.js's own crouch: walking stooped under the ceiling, or kneeling): made at the
   floor, facing an azimuth in the frame */
function crouchAt(u     ,x     ,y     ,g     ,az     ,moving     ,phase     ,out     ){
 const R=RD();if(!R||!R.livingPose)return null;
 R.livingPose(out,{x,y,g,facing:az,posture:'crouch',moving,pace:'walk',phase,strideScale:moving?1:0,weapon:u.weapon,weaponId:u.weaponId,headYaw:az});
 return out;
}
const breathOf=(u     ,t     )=>.006*Math.sin(t*1.55+(u.id%7)*.9);
const handOf=(u     ,t     )=>{const p=4+5*(((u.id*2654435761)>>>0)%1000)/1000;return Math.floor((t+u.id*3.1)/p)%2;};
/* the world azimuth of a direction in the frame (for the figure's facing and head) */
const yawW=(P     ,az     )=>CC.lookWorld(P,az,0).yaw;
/* his going out of the door, if it is under way at t: from the sill his walk has him at (cabin.ts jumpAt) to where the
   battle lets him off at his turn; never a man who cannot get up, whom the battle puts down outside as a casualty */
function jumpNow(h     ,u     ,m     ,t     ){
 const mine=m&&m.plan&&m.plan.men.find((q     )=>q.id===u.id),C=cabinOf(h);
 if(!mine||!C||!CC.walked(C,h,mine.door)||!able(u))return null;
 const t0=CC.jumpAt(m.M&&m.M.walk,mine.t);
 if(t0==null||t<t0||t>=mine.t+.05||!(h.state==='LANDED'||h.state==='UNLOADING'||h.state==='APPROACH'&&h.h<1.5))return null;
 return jumpOf(h,C,u,mine,t0,m.M);
}
/* (In and out) his going out by his door: the door, the sill his walk ends at (else his own at that door), its side */
function jumpOf(h     ,C     ,u     ,mine     ,t0     ,M     ){
 const D=h.type.doors[mine.door],W=M&&M.walk,i=u.rotorSeat!=null?u.rotorSeat:h.seats.indexOf(u.id);
 const sill=W?W.path.pts[W.path.pts.length-1]:CC.sillOf(C,D.key,i>=0?CC.seatOf(i,h):null);
 return{mine,t0,D,sill,sd:sill[1]<0?-1:1};
}
/* one man of the cabin's at the frame: where his joints are in the world, and how he faces. The eye's own man goes out
   as the rest do, his eye with him (jumpEye): his lap is drawn from this. */
function manPose(h     ,P     ,C     ,u     ,m     ,plan     ,t     ,dst     ){
 /* (a row seat's man faces the way his seat does: CC.seatOf's frame) */
 const st=m.st,face=st.fx!=null?Math.atan2(st.fy,st.fx):-st.side*Math.PI/2;
 let local=null,faceAz=face,headAz=face+m.yaw,legAz=face;
 const w=m.walk,J=jumpNow(h,u,m,t);
 let seated=false;
 if(J)return jumpPose(h,P,C,u,J,t,dst);
 /* (In and out) just in by his door: stooped from the sill to his seat, then down into it */
 const wi=!w&&!u.dead?m.walkIn:null;
 if(wi){
  crouchAt(u,wi.x,wi.y,C.floor,wi.az,wi.phase==='walk',wi.s/.62*Math.PI*2,LP);
  let fa=wi.az;
  if(wi.phase==='sit'){
   CC.seatedPose(C,st,m.H,{yaw:m.yaw,pitch:m.pitch,gun:gunLen(u)},SP);
   const f=smooth(wi.f);for(let i=0;i<51;i++)LP[i]=lerp(LP[i],SP[i],f);
   fa=wi.az+wrap(face-wi.az)*f;
  }
  keepInside(h,C,LP);
  toWorldPose(P,LP,dst);
  return{facing:yawW(P,fa),headYaw:yawW(P,fa),legYaw:yawW(P,fa)};
 }
 if(!w||u.dead){
  seated=true;
  const tuck=kneesIn(h,C,u,st,t);
  CC.seatedPose(C,st,m.H,{yaw:m.yaw,pitch:m.pitch,du:m.sway.du,ds:m.sway.ds,dz:m.sway.dz,ride:m.sway.ride,gun:gunLen(u),dead:u.dead,breath:breathOf(u,t),hand:handOf(u,t),tuck},SP);
  for(let i=0;i<51;i++)LP[i]=SP[i];local=LP;
  /* the section's commander repeating the engineer's sign to the cabin, his arm up from his seat */
  if(u.isCommander&&!u.dead){const sg=CC.signAt(h,t,'commander');if(sg)signArm(LP,sg.kind);}
 }else{
  const az=w.az;
  crouchAt(u,w.x,w.y,C.floor,az,w.phase==='walk'&&!w.held,w.s/.62*Math.PI*2,LP);
  if(w.phase==='rise'){
   CC.seatedPose(C,st,m.H,{yaw:m.yaw,pitch:m.pitch,gun:gunLen(u)},SP);
   const f=smooth(w.f);for(let i=0;i<51;i++)LP[i]=lerp(SP[i],LP[i],f);
   faceAz=lerp(face,face+wrap(az-face),f);
  }else faceAz=az;
  headAz=faceAz;legAz=faceAz;local=LP;
  keepInside(h,C,LP);
 }
 toWorldPose(P,local,dst);
 return{facing:yawW(P,faceAz),headYaw:u.dead?null:yawW(P,headAz),legYaw:yawW(P,legAz),seated};
}
/* (The remodel 7.224) A MAN ON HIS FEET IN THE CABIN KEPT INSIDE ITS SKIN: his drawn pose (in the frame) moved in across the
   cabin by the most any of his joints, with his body's breadth about it (0.15 m: his pack, his shoulders), stands out
   through the hull's lining (4 cm in) where there is no opening; and his knees kept on the floor, not through it. Drawing
   only: the battle has him in his seat until he is out (cabin.ts walkAt). The gallery's hull clip found walkers' packs
   17 cm through the wall aft of the door, and knees 10 cm under the floor as the aft row stood up. */
function keepInside(h     ,C     ,p     ){
 const FX=window.CinderRiverFX,Hl=FX&&FX.hullOf?FX.hullOf(h.kind):null;if(!Hl)return;
 let over=0,sd=0;
 for(let j=0;j<16;j++){
  const x=p[j*3],y=p[j*3+1],z=p[j*3+2],s=y<0?-1:1;
  if(Hl.holes.some((H     )=>x>=H.x0&&x<=H.x1&&z>=H.z0&&z<=H.z1&&(!H.side||H.side===s)))continue;
  const sw=Hl.skinAt(x,z);if(!(sw>0))continue;
  const o=Math.abs(y)+.15-(sw-.04);if(o>over){over=o;sd=s;}
 }
 if(over>0)for(let j=0;j<17;j++)p[j*3+1]-=sd*over;
 const J=CC.JN;for(const j of [J.lKn,J.rKn])if(p[j*3+2]<C.floor+.07)p[j*3+2]=C.floor+.07;
}
/* the man in the doorway pulls his knees in while a man of the door line squeezes past them */
function kneesIn(h     ,C     ,u     ,st     ,t     ){
 const R=CC.record(h);if(!R||st.side<0||st.fx!=null)return 0;
 const kx=st.x,ky=st.side*(C.wall-.79);
 for(const [id,M] of R.men){if(id===u.id||!M.walk)continue;const w=CC.walkAt(M.walk,t);if(w&&w.phase==='walk'&&Math.hypot(w.x-kx,w.y-ky)<.6)return .25;}
 return 0;
}
/* from t0, the sill (where his walk left him, cabin.ts sillOf), the drop of 0.75 m and two strides out to where the battle
   puts him, ending as it does at his let-off */
/* (In and out) by his own door (J: jumpOf), the port door's as the starboard's mirrored (sd) */
function jumpPose(h     ,P     ,C     ,u     ,J     ,t     ,dst     ){
 const D=J.D,mine=J.mine,t0=J.t0,sd=J.sd,k=clamp((t-t0)/Math.max(.05,mine.t-t0),0,1),sl=J.sill,dx=sl[0],sy=sl[1],ow=sd*(C.wall+.8);
 let x=dx,y,g,moving=false,ph=0;
 /* (The remodel 7.224) out over the sill before he drops: at the floor's height until he stands a quarter of a metre past the
    skin there (the hull's own, river-fx.ts hullOf), then down; dropping as he went, his boots went 10 cm through the turned-in
    corner under the sill */
 const FX=window.CinderRiverFX,Hl=FX&&FX.hullOf?FX.hullOf(h.kind):null,ys=sd*Math.min(Math.abs(ow)-.05,(Hl?Hl.skinAt(dx,C.floor+.02):C.wall)+.25);
 if(k<.33){y=sy;g=C.floor;}
 else if(k<.66){const f=(k-.33)/.33;if(f<.5){y=sy+(ys-sy)*(f/.5);g=C.floor;}else{const e=(f-.5)/.5;y=ys+(ow-ys)*e;g=C.floor*(1-e*e);}}
 else{const f=(k-.66)/.34;x=dx+(D.out[0]-dx)*f;y=ow+(D.out[1]-ow)*f;g=0;moving=true;ph=f*Math.PI*2;}
 crouchAt(u,x,y,g,sd*Math.PI/2,moving,ph,LP);
 toWorldPose(P,LP,dst);
 const a=yawW(P,sd*Math.PI/2);
 return{facing:a,headYaw:a,legYaw:a};
}

/* ---- the crew: in flying suits and helmets, at the battle's crew seats ---------------------------------------------------- */
let CREWDRESS     =null;
function crewDress(A     ){
 if(CREWDRESS)return CREWDRESS;
 const c=(s     )=>A.col(s);
 CREWDRESS={key:'crew',jacket:c('#56604c'),trousers:c('#56604c'),boot:c('#24231f'),camoJ:0,camoT:0,camoH:0,tape:null,vest:null,pouch:null,pack:null,packW:.25,
  helmet:c('#c3c6c0'),rim:c('#7d827f'),dark:c('#1c1f20'),glove:c('#2c2925'),pad:null,rolled:false,role:'CREW',lead:false,team:0,nvg:false,head:null,vestOff:false,boonie:false,f:1};
 return CREWDRESS;
}
/* a pilot sat facing forward, his eye where the cabin says, hands on the stick and the collective; (The remodel 7.224) his
   feet on his pedals 0.1 m either side of his middle and 0.6 m ahead of his eye, inside the nose as it narrows there
   (they had stood 0.17 m out and 0.72 ahead, and his outer boot went 8.7 cm out through the H-60's nose) */
function pilotPose(C     ,e          ,out     ){
 const y=e[1],X=e[0]+.05,ez=e[2],pan=ez-.8,hip=pan+.09;
 /* (Right-handed) the craft's +y is to starboard, his right as he faces forward: his left side is -y. He had sat as his own
    mirror image, the collective in his right hand */
 const P=(j     ,x     ,yy     ,z     )=>{out[j*3]=x;out[j*3+1]=yy;out[j*3+2]=z;},J=CC.JN;
 P(J.pelvis,X-.08,y,hip+.04);P(J.lHi,X-.05,y-.1,hip);P(J.rHi,X-.05,y+.1,hip);
 P(J.lKn,X+.38,y-.13,hip+.04);P(J.rKn,X+.38,y+.13,hip+.04);P(J.lFo,X+.6,y-.1,pan-.38);P(J.rFo,X+.6,y+.1,pan-.38);
 P(J.chest,X-.04,y,hip+.51);P(J.lSh,X-.05,y-.19,hip+.48);P(J.rSh,X-.05,y+.19,hip+.48);P(J.head,X-.02,y,ez-.02);
 P(J.rHa,X+.33,y,hip+.22);P(J.lHa,X+.12,y-.27,hip+.12);
 P(J.lEl,X+.05,y-.25,hip+.27);P(J.rEl,X+.13,y+.18,hip+.3);P(J.butt,X,y,hip);P(J.muzzle,X,y,hip);
 return out;
}
function drawCrew(A     ,h     ,P     ,C     ,t     ,skipRole     ){
 const R=RD(),dress=crewDress(A);
 /* (Face on) with the camera on their panel the two pilots are drawn close, each as himself (face-cam.js) */
 /* (the face camera's records of them, where it is loaded: GL.faceCam) */
 const FCH=GL.faceCam&&GL.faceCam.headOpts?GL.faceCam:null,FCP=FCH?FCH.seatsOf(h):[],FCF=FCH&&FCP.length?FCH.frameOf(h):null;
 for(const [i,role] of [[0,'commander'],[1,'pilot']]){
  if(role===skipRole)continue;
  /* (First seat 7.244) each at his own seat's eye, on the side his type seats him (rotors.ts crewEye): the commander had
     been drawn on the left whatever the cabin said */
  const c=h.crew[i],e=i?C.crewEye.pilot:C.crewEye.commander;drawPilotSeat(A,P,C,e);pilotPose(C,e,LP);toWorldPose(P,LP,WP);
  /* (The face 7.365) his head as the battle has it for the camera on his panel and for an eye outside alike (face-cam.ts
     headOpts: turned on his look, his visor down or up, his own skin): the two had been different men */
  const HO=FCH&&!(c&&c.out)&&FCP[i]?FCH.headOpts(FCP[i],FCF):null;
  A.skeleton(WP,0,!!(c&&c.out),Object.assign({dress,facing:yawW(P,0),headYaw:c&&c.out?null:yawW(P,0)},HO));
 }
 if(!R||!R.livingPose)return;
 if(skipRole!=='engineer')drawEngineer(A,h,P,C,t,R,dress);
 if(skipRole!=='gun2')drawGunner2(A,h,P,C,R,dress);
}
/* the engineer kneels at his gun, forward of it and clear of the way to the sill (cabin.ts engineerAt), his hands back on
    its grips; turned to the cabin while he makes a sign */
function drawEngineer(A     ,h     ,P     ,C     ,t     ,R     ,dress     ){
 const eng=h.crew[2],g=CC.gunAt(h,P.alpha),sign=CC.signAt(h,t,'engineer');
 if(!eng||!g)return;
 if(C.gunSeat){gunnerSat(A,P,C,g,eng,dress,sign);return;}
 const az=sign?-2.2:g.yaw,ep=CC.engineerAt(C,g);
 R.livingPose(LP,{x:ep[0],y:ep[1],g:C.floor,facing:az,posture:'crouch',moving:false,weapon:null,headYaw:az});
 if(!sign){
  const grip=[g.pivot[0]-g.dir[0]*.32,g.pivot[1]-g.dir[1]*.32,g.pivot[2]-g.dir[2]*.32];
  for(const [j,o] of [[CC.JN.rHa,.08],[CC.JN.lHa,-.08]]){LP[j*3]=grip[0]-g.dir[1]*o;LP[j*3+1]=grip[1]+g.dir[0]*o;LP[j*3+2]=grip[2]-.03;}
 }else signArm(LP,sign.kind);
 toWorldPose(P,LP,WP);
 A.skeleton(WP,0,!!eng.out,{dress,facing:yawW(P,az),headYaw:eng.out?null:yawW(P,az)});
}
/* (Seen aboard) the second gunner at the second gun (the H-60's port M134), kneeling at it, facing out over its barrel */
function drawGunner2(A     ,h     ,P     ,C     ,R     ,dress     ){
 const g2=C.gun2?CC.gunAt(h,P.alpha,1):null,gun2=h.crew[3];
 if(g2&&gun2&&C.gunSeat){gunnerSat(A,P,C,g2,gun2,dress,null);return;}
 if(g2&&gun2){
  /* kneeling where the engineer kneels at his, the other side: the place mirrored, his hands back on its grips */
  const e1=CC.engineerAt(C,{pivot:[g2.pivot[0],-g2.pivot[1],g2.pivot[2]],yaw:-g2.yaw}),az2=g2.yaw;
  R.livingPose(LP,{x:e1[0],y:-e1[1],g:C.floor,facing:az2,posture:'crouch',moving:false,weapon:null,headYaw:az2});
  const grip=[g2.pivot[0]-g2.dir[0]*.32,g2.pivot[1]-g2.dir[1]*.32,g2.pivot[2]-g2.dir[2]*.32];
  for(const [j,o] of [[CC.JN.rHa,.08],[CC.JN.lHa,-.08]]){LP[j*3]=grip[0]-g2.dir[1]*o;LP[j*3+1]=grip[1]+g2.dir[0]*o;LP[j*3+2]=grip[2]-.03;}
  toWorldPose(P,LP,WP);
  A.skeleton(WP,0,!!gun2.out,{dress,facing:yawW(P,az2),headYaw:gun2.out?null:yawW(P,az2)});
 }
}
/* a sign: the right arm up, a finger for the minute, the flat hand for thirty seconds, a fist for stand by, the arm
   swept to the door for go (EST signs) */
function signArm(p     ,kind     ){
 const J=CC.JN,s=J.rSh*3,up=kind==='go'?.25:.5;
 p[J.rEl*3]=p[s];p[J.rEl*3+1]=p[s+1];p[J.rEl*3+2]=p[s+2]+up*.5;
 p[J.rHa*3]=p[s];p[J.rHa*3+1]=p[s+1]+(kind==='go'?.35:0);p[J.rHa*3+2]=p[s+2]+up;
}

/* ---- the gun on its mount: receiver, four barrels, the box; laid as cabin.ts lays it ------------------------------------- */
/* (`k` 1, Seen aboard: the second gun, the H-60's port M134) */
function drawGun(A     ,h     ,P     ,C     ,t     ,k      ){
 const g=CC.gunAt(h,P.alpha,k);if(!g)return;
 const W=(v     )=>CC.toWorld(P,v),gc=colOf(A,'gun'),S=(a     ,b     ,w     )=>{const p=W(a),q=W(b);A.seg(p[0],p[1],p[2],q[0],q[1],q[2],w,1,gc,5);};
 const p=g.pivot,d=g.dir,r=[-d[1],d[0],0],rl=Math.hypot(r[0],r[1])||1;r[0]/=rl;r[1]/=rl;
 S([p[0],p[1],C.floor],[p[0],p[1],p[2]-.05],.06);
 S([p[0]-d[0]*.38,p[1]-d[1]*.38,p[2]-d[2]*.38],[p[0]+d[0]*.12,p[1]+d[1]*.12,p[2]+d[2]*.12],.12);
 for(const [a,b] of [[.025,.025],[-.025,.025],[.025,-.025],[-.025,-.025]]){
  const o=[r[0]*a,r[1]*a,b];S([p[0]+d[0]*.12+o[0],p[1]+d[1]*.12+o[1],p[2]+d[2]*.12+o[2]],[g.muzzle[0]+o[0],g.muzzle[1]+o[1],g.muzzle[2]+o[2]],.018);
 }
 S([p[0]-d[0]*.2-r[0]*.16,p[1]-d[1]*.2-r[1]*.16,p[2]-.2],[p[0]-d[0]*.2-r[0]*.16,p[1]-d[1]*.2-r[1]*.16,p[2]-.06],.14);
 /* the burst: one glow from its first round to its last, never a flicker (WCAG 2.3.1) */
 const G=h.guns&&h.guns[k||0];
 if(G&&sim.time<(G.until||0)&&G.burstFrom!=null&&sim.time>=G.burstFrom){const m=W(g.muzzle);A.glowParticle(m[0],m[1],m[2],.35,A.col('#ffc070cc'),1);}
}

/* ---- the seats: canvas pans and backs, folded up when nobody is in them ------------------------------------------------- */
function drawSeats(A     ,h     ,P     ,C     ){
 /* (Seen aboard) a row's seat: its pan and back in its own frame. (The remodel 7.237) A bench's (the Mi-8's) the same seat of
    tube and webbing, in the frame of its place down the wall, folded up empty: they had been two flat plates each, 0.54 m
    wide, the pan's and the back's */
 for(let i=0;i<h.seats.length;i++)drawSeatAt(A,P,C,CC.seatOf(i,h),h.seats[i]!=null);
}
/* (The remodel 7.224) A TROOP SEAT AS A BLACK HAWK'S: a frame of aluminium tube (the pan's rails and its front bar, two legs
   raked back to the floor, the back's posts and its top bar), webbing slung in it for the pan and the back, and two struts
   from the back's top up to the ceiling, which hold the seat and give under a crash's load (its energy absorbers). Folded
   up when no one sits in it. In the seat's own frame (CC.seatPt): u from its back the way he faces, s along it, z up from
   the floor. EST sizes: 0.47 m across, the pan 0.42 deep, the back 0.58 high. It had been two flat plates. */
function drawSeatAt(A     ,P     ,C     ,st     ,full     ){
 const W=(v     )=>CC.toWorld(P,v),pan=C.seat.pan,top=pan+.58,ceil=C.ceil-C.floor,tc=colOf(A,'tube'),wc=colOf(A,full?'web':'fold');
 const o=[0,0,0],Q=(u        ,s        ,z        )=>{CC.seatPt(C,st,u,s,z,o,0);return W(o);};
 const T=(a     ,b     ,c     )=>A.tri(a,b,c,wc,0),S=(a     ,b     ,w        )=>A.seg(a[0],a[1],a[2],b[0],b[1],b[2],w,1,tc,5),R=.235,r=.22;
 /* (The remodel 7.237) the struts to the ceiling only on a seat that stands in a row (the H-60's crash seats, the V-22's);
    a bench's seat (the Mi-8's) hangs on the wall's rail */
 for(const s of [-R,R]){S(Q(.03,s,pan),Q(.45,s,pan),.028);S(Q(.42,s,pan),Q(.36,s,0),.028);S(Q(.03,s,pan),Q(0,s,top),.028);if(st.fx!=null)S(Q(0,s*.85,top),Q(-.02,s*.85,ceil),.022);}
 S(Q(.45,-R,pan),Q(.45,R,pan),.028);S(Q(0,-R,top),Q(0,R,top),.028);
 T(Q(.02,-r,pan+.06),Q(.02,r,pan+.06),Q(.005,r,top-.03));T(Q(.02,-r,pan+.06),Q(.005,r,top-.03),Q(.005,-r,top-.03));
 if(full){T(Q(.05,-r,pan-.012),Q(.05,r,pan-.012),Q(.43,r,pan-.005));T(Q(.05,-r,pan-.012),Q(.43,r,pan-.005),Q(.43,-r,pan-.005));}
 else{T(Q(.06,-r,pan+.02),Q(.06,r,pan+.02),Q(.06,r,pan+.42));T(Q(.06,-r,pan+.02),Q(.06,r,pan+.42),Q(.06,-r,pan+.42));}
}
/* (The remodel 7.224) HIS HARNESS, as a Black Hawk's troop seats have one (four points): the two shoulder straps from the
   seat's back over his pack and his shoulders down his chest to the buckle at his belly, and the lap belt across his hips
   to it. On his pose as drawn (his joints, p, in the world): the straps lie on his front, 0.12 to 0.15 m out from his
   joints along the way he faces, so that they are on his chest and not through it. */
function drawHarness(A     ,P     ,C     ,st     ,p     ){
 const J=CC.JN,L=st.L!=null?st.L:1,col=colOf(A,'strap'),o=[0,0,0],X=(j        )=>[p[j*3],p[j*3+1],p[j*3+2]];
 const fw=CC.rotW(P,[st.fx,st.fy,0]),up=CC.rotW(P,[0,0,1]),add=(a     ,v     ,k        )=>[a[0]+v[0]*k,a[1]+v[1]*k,a[2]+v[2]*k];
 const mid=(a     ,b     ,k        )=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
 const S=(a     ,b     )=>A.seg(a[0],a[1],a[2],b[0],b[1],b[2],.045,1,col,5);
 const pel=X(J.pelvis),ch=X(J.chest),buckle=add(mid(pel,ch,.3),fw,.15);
 for(const [sh,s] of [[J.lSh,-.1*L],[J.rSh,.1*L]]){
  CC.seatPt(C,st,.01,s,C.seat.pan+.56,o,0);const anchor=CC.toWorld(P,o),top=add(X(sh),up,.06),chest=add(mid(X(sh),buckle,.5),fw,.12);
  S(anchor,top);S(top,chest);S(chest,buckle);
 }
 S(add(add(X(J.lHi),fw,.08),up,.03),buckle);S(add(add(X(J.rHi),fw,.08),up,.03),buckle);
}
/* (The remodel 7.224) A PILOT'S ARMOURED SEAT under him where pilotPose sits him: its pan, its back to the top of his helmet,
   the bucket's sides and front down to the floor, and the side armour on its outboard side (a Black Hawk's crew seats carry
   sliding armour panels beside them; EST sizes). His back 0.2 m behind his eye's x, as pilotPose sits him upright. */
/* (The Ka-52, rebuilt 7.257) under the eye it is given: it took an eye's y and looked the eye up by its side, but drawCrew
   hands it the eye itself, which is never below 0, so both seats stood under the second pilot's eye and the first sat
   on nothing (by side it would have put the H-60's on the wrong sides, its commander on the right) */
function drawPilotSeat(A     ,P     ,C     ,e          ){
 const y=e[1],X=e[0]+.05,ez=e[2],pan=ez-.8,F=C.floor,W=(v     )=>CC.toWorld(P,v),ca=colOf(A,'armour'),cs=colOf(A,'seat');
 const q=(a     ,b     ,c     ,d     ,col     )=>{A.tri(W(a),W(b),W(c),col,0);A.tri(W(a),W(c),W(d),col,0);};
 const x0=X-.2,x1=X+.25,w=.25,ob=y<0?-1:1,bt=ez+.1,lean=.06;
 q([x0,y-w,pan],[x1,y-w,pan],[x1,y+w,pan],[x0,y+w,pan],cs);
 q([x0,y-w,pan],[x0,y+w,pan],[x0-lean,y+w,bt],[x0-lean,y-w,bt],ca);
 for(const s of [-1,1])q([x0,y+s*w,F],[x1,y+s*w,F],[x1,y+s*w,pan+.1],[x0,y+s*w,pan+.32],ca);
 q([x1,y-w,F],[x1,y+w,F],[x1,y+w,pan],[x1,y-w,pan],ca);
 q([x0-.02,y+ob*(w+.03),pan+.05],[x1-.05,y+ob*(w+.03),pan+.05],[x1-.14,y+ob*(w+.03),pan+.62],[x0-.06,y+ob*(w+.03),pan+.62],ca);
}
/* (The remodel 7.224) A GUNNER SAT AT HIS GUN on his seat (C.gunSeat, the H-60's), facing out, his hands back on its grips,
   his feet drawn in under him clear of the wall, his harness on; his head turned to the cabin while he makes a sign. Until
   now he knelt on the floor beside it, through a flight. */
function gunnerSat(A     ,P     ,C     ,g     ,crew     ,dress     ,sign     ){
 const side=g.pivot[1]<0?-1:1,st=CC.gunSeatOf(C,side),face=Math.atan2(st.fy,st.fx),J=CC.JN,L=st.L;
 drawSeatAt(A,P,C,st,true);
 CC.seatedPose(C,st,1.75,{yaw:wrap((sign?-2.2:g.yaw)-face),pitch:sign?0:g.pitch,tuck:.12},LP);
 for(const j of [J.butt,J.muzzle]){LP[j*3]=LP[J.pelvis*3];LP[j*3+1]=LP[J.pelvis*3+1];LP[j*3+2]=LP[J.pelvis*3+2];}
 if(!sign){
  const grip=[g.pivot[0]-g.dir[0]*.32,g.pivot[1]-g.dir[1]*.32,g.pivot[2]-g.dir[2]*.32];
  for(const [j,o] of [[J.rHa,.08],[J.lHa,-.08]]){LP[j*3]=grip[0]-g.dir[1]*o;LP[j*3+1]=grip[1]+g.dir[0]*o;LP[j*3+2]=grip[2]-.03;}
  for(const [sh,el,ha,k] of [[J.lSh,J.lEl,J.lHa,-1],[J.rSh,J.rEl,J.rHa,1]]){
   LP[el*3]=(LP[sh*3]+LP[ha*3])/2+k*L*st.ex*.07;LP[el*3+1]=(LP[sh*3+1]+LP[ha*3+1])/2+k*L*st.ey*.07;LP[el*3+2]=(LP[sh*3+2]+LP[ha*3+2])/2-.1;
  }
 }else signArm(LP,sign.kind);
 toWorldPose(P,LP,WP);
 A.skeleton(WP,0,!!crew.out,{dress,facing:yawW(P,face),headYaw:crew.out?null:yawW(P,sign?-2.2:g.yaw)});
 drawHarness(A,P,C,st,WP);
}
/* the clamshell's two leaves on their hinges at the edge of the opening, swinging out from wheels-down, in again lifting */
function drawLeaves(A     ,h     ,P     ,C     ,t     ){
 const R=CC.record(h),D=C.holes.find((q     )=>q.key==='clamshell');
 /* (The remodel 7.237) a cabin whose leaves are its hull's own skin (the Mi-8's): swung by the hull's drawing */
 if(!D||C.leaves==='hull')return;
 let k=0;
 if(R&&R.landedSeen!=null)k=smooth((t-R.landedSeen)/K.leaves);
 else if(R&&R.liftAt!=null)k=1-smooth((t-R.liftAt)/K.leaves);
 const th=1.45*k,W=(v     )=>CC.toWorld(P,v),col=colOf(A,'frame');
 for(const s of [-1,1]){
  const hy=s*D.y[1],tip=[C.aft-Math.sin(th)*D.y[1],hy-s*Math.cos(th)*D.y[1]];
  const a=W([C.aft,hy,D.z[0]]),b=W([tip[0],tip[1],D.z[0]]),c=W([tip[0],tip[1],D.z[1]]),d=W([C.aft,hy,D.z[1]]);
  A.tri(a,b,c,col,0);A.tri(a,c,d,col,0);
 }
}
/* the flight deck as far as stage 1 goes: a plain panel (Soviet turquoise, EST) under the glazing, and its posts */
/* (`outside`: the panel without the glazing's posts, which stood clear of the nose; the cut hull's frames are the panes') */
function drawPanel(A     ,h     ,P     ,C     ,outside     ){
 const Pn=C.panel||{x0:6.55,x1:6.75,y:1.05,z0:1.75,z1:2.12};
 const W=(v     )=>CC.toWorld(P,v),pc=colOf(A,Pn.paint||'panel'),dk=colOf(A,'dark');
 const a=W([Pn.x0,-Pn.y,Pn.z0]),b=W([Pn.x0,Pn.y,Pn.z0]),c=W([Pn.x1,Pn.y,Pn.z1]),d=W([Pn.x1,-Pn.y,Pn.z1]);
 A.tri(a,b,c,pc,0);A.tri(a,c,d,pc,0);
 /* (The remodel 7.237) the posts only where the panel gives them ([x, z] at their foot and top): 7.4's stood at 7.6 m and
    7.2, out in the air ahead of the Mi-8's nose as it now is; its cut glazing's own frames are seen from the flight deck */
 const Q=Pn.posts;
 if(outside||!C.deck||!Q)return;
 const S=(p     ,q     ,w     )=>{const u=W(p),v=W(q);A.seg(u[0],u[1],u[2],v[0],v[1],v[2],w,1,dk,5);};
 for(const y of [-1,-.35,.35,1])S([Q[0],y*Pn.y,Q[1]],[Q[2],y*Pn.y,Q[3]],.035);
 S([Q[0],-Pn.y,Q[1]],[Q[0],Pn.y,Q[1]],.05);S([Q[2],-Pn.y,Q[3]],[Q[2],Pn.y,Q[3]],.04);
}
/* his own knees, boots, forearms, hands and weapon: what a man sees of himself sat on a bench (no head, no upper arms,
   as gl-world.js's povOwnWeapon draws a man on his feet) */
/* (Dressed) HIS LEGS AND SLEEVES AS EVERYONE ELSE SEES THEM ON HIM, m across (GL.api limbsOf: kit.ts S.limbsOf, from his
   body and his dress), each tapered from one joint to the next (taperF), as gl-world.js drawSkeleton draws them: the seat
   of his trousers one bar across his hip joints; the thighs to the knees; the shins in their trouser legs to the boots'
   tops, 0.78 of the way to the ankle, and the boots' shafts below (drawSkeleton's BOOT_W, 0.11); the sleeves elbow to
   hand, or his forearms bare with his sleeves rolled up. They had been even copies of the figure's old widths, the same
   on every man: the thigh 0.13, the shin 0.11 in its trouser leg to the ankle, the sleeve 0.085, rolled or not. */
const LAP0     ={thigh:[.13,.13],shin:[.11,.11],fore:[.085,.085],foreBare:[.085,.085],hips:0};
/* (Dressed) his trousers, boots, sleeves and skin flagged as his figure's are where everyone else sees him (gl-world.js
   drawSkeleton): round and shaded (5) and a man's cloth (8), 13; his hands' balls shaded (4) and a man's ball (1), 5. In the
   battle's own light the map's sun lights them (gl-core.js bodyShade), so his own knees are lit from the side the men sat
   across from him are, not from the screen's right. His weapon keeps its own (drawWeapon). */
const LAP_SEG=5|8,LAP_DISC=4|1;
function drawLap(A     ,u     ,p     ){
 const J=CC.JN,d=A.dressOf(u,false),tr=d.trousers,jk=d.jacket,bt=d.boot,sk=A.col('#c8a58a'),hd=d.glove||sk,X=(j     )=>p[j*3],Y=(j     )=>p[j*3+1],Z=(j     )=>p[j*3+2];
 const L=A.limbsOf?A.limbsOf(u,d):LAP0,tf=A.taperF||((f     )=>f);
 const S=(a     ,b     ,w0     ,w1     ,c     )=>A.seg(X(a),Y(a),Z(a),X(b),Y(b),Z(b),w0,1,c,tf(LAP_SEG,w0,w1));
 if(L.hips)S(J.lHi,J.rHi,L.hips,L.hips,tr);
 S(J.lHi,J.lKn,L.thigh[0],L.thigh[1],tr);S(J.rHi,J.rKn,L.thigh[0],L.thigh[1],tr);
 for(const [k,f] of [[J.lKn,J.lFo],[J.rKn,J.rFo]]){
  const mx=X(k)+(X(f)-X(k))*.78,my=Y(k)+(Y(f)-Y(k))*.78,mz=Z(k)+(Z(f)-Z(k))*.78;
  A.seg(X(k),Y(k),Z(k),mx,my,mz,L.shin[0],1,tr,tf(LAP_SEG,L.shin[0],L.shin[1]));A.seg(mx,my,mz,X(f),Y(f),Z(f),.11,1,bt,LAP_SEG);
 }
 for(const j of [J.lFo,J.rFo])A.seg(X(j),Y(j),Z(j)-.02,X(j)+(X(J.lKn)-X(J.lHi))*.4,Y(j)+(Y(J.lKn)-Y(J.lHi))*.4,Z(j)-.02,.1,1,bt,LAP_SEG);
 const F=d.rolled?L.foreBare:L.fore,fc=d.rolled?sk:jk;
 S(J.lEl,J.lHa,F[0],F[1],fc);S(J.rEl,J.rHa,F[0],F[1],fc);
 A.disc(X(J.lHa),Y(J.lHa),Z(J.lHa),.045,1,hd,1,LAP_DISC);A.disc(X(J.rHa),Y(J.rHa),Z(J.rHa),.045,1,hd,1,LAP_DISC);
 if(u.weapon&&A.drawWeapon)A.drawWeapon(X(J.butt),Y(J.butt),Z(J.butt),X(J.muzzle),Y(J.muzzle),Z(J.muzzle),u.weapon,u.weaponId,0,false,!!u.dead);
}

/* ---- the cabin round the eye: GL.cabin.draw, from river-fx.js for the aircraft the eye is in ------------------------------ */
/* `outside` (Seen aboard): drawn from outside, near the eye, through the hull's openings: what is in it, not its square walls
   (the hull's own lining stands for them; the walls stood out through the round skin above and below the windows) */
function drawCabin(h     ,A     ,P     ,outside     ){
 const C=cabinOf(h);
 /* (The Ka-52, rebuilt 7.257) a type with only a cockpit (rotors.ts cockpits): its two pilots in their seats at their places,
    its panel under the windscreen, seen through its glazing; they had not been drawn at all, behind a box of glass */
 if(!C){const K=cockpitOf(h);if(K){drawPanel(A,h,P,K,outside);drawCrew(A,h,P,K,tNow(),CREW.h===h&&freeOn()?CREW.role:null);}return;}
 const t=tNow(),W=(v     )=>CC.toWorld(P,v);
 /* (the seats too: they stand on the square walls, and their pans and backs stood out through the skin below the windows) */
 if(!outside){const T=shellOf(C);for(const [a,b,c,k,n] of T)A.tri(W(a),W(b),W(c),colOf(A,k),0,CC.rotW(P,n));drawLeaves(A,h,P,C,t);drawSeats(A,h,P,C);}
 /* (Seen aboard) a cabin whose seats stand in rows across it (the H-60's): from outside its floor and its seats, which stand
    clear of the walls, the floor as wide as the hull's lining is at it */
 else if(C.rows){const fw=Math.min(C.wall,.85),f=C.floor,fc=colOf(A,'floor');A.tri(W([C.aft,-fw,f]),W([C.fore,-fw,f]),W([C.fore,fw,f]),fc,0);A.tri(W([C.aft,-fw,f]),W([C.fore,fw,f]),W([C.aft,fw,f]),fc,0);drawSeats(A,h,P,C);}
 drawPanel(A,h,P,C,outside);drawGun(A,h,P,C,t);if(C.gun2)drawGun(A,h,P,C,t,1);
 drawCrew(A,h,P,C,t,CREW.h===h&&freeOn()?CREW.role:null);
 const R=CC.record(h),plan=R&&R.plan,eyeMan=eyeManOf();
 for(let i=0;i<h.seats.length;i++){
  const id=h.seats[i];if(id==null)continue;
  const u=sim.unitById(id);if(!u)continue;
  const m=CC.manAt(h,u);if(!m)continue;
  const o=manPose(h,P,C,u,m,plan,t,WP);
  if(u===eyeMan){drawLap(A,u,WP);continue;}
  if(tooNear(WP))continue;
  /* (The remodel 7.224) strapped in, in a row's seat */
  if(o.seated&&m.st&&m.st.fx!=null)drawHarness(A,P,C,m.st,WP);
  if(A.figure)A.figure(u,WP,{dead:!!u.dead,facing:o.facing,headYaw:o.headYaw,legYaw:o.legYaw,onHim:false});
 }
}
/* the man whose eye it is (his own lap, not his figure), if the eye is a man's */
const eyeManOf=()=>POV.on&&POV.target&&POV.mode!=='cabin'&&!freeOn()?POV.target:null;
/* A man whose head or chest is within a hand's breadth of the eye (EST 0.25 m) is not drawn: the eye would be inside his
   helmet. The door line is laid out so that it does not happen (cabin.ts K.door); this is the last word, and counted. */
function tooNear(p     ){
 const e=freeOn()?POV.free:POV.eye,J=CC.JN;if(!POV.on||!e)return false;
 for(const j of [J.head,J.chest])if(Math.hypot(p[j*3]-e.x,p[j*3+1]-e.y,p[j*3+2]-e.z)<.25){CC.stats.nearEye=(CC.stats.nearEye||0)+1;return true;}
 return false;
}
/* From outside: each door exit's last 0.9 s for an aircraft putting men down in view (the battle's own order). */
function drawJumpers(h     ,A     ,P     ){
 if(!(h.state==='LANDED'||h.state==='UNLOADING'||h.state==='APPROACH'&&h.h<1.5))return;
 const C=cabinOf(h);if(!C||!A.figure)return;
 const t=tNow(),R=CC.record(h);
 let plan=R&&R.plan&&CC.focused===h?R.plan:null;
 if(!plan){const key=sim.tick;if(JUMP.get(h)&&JUMP.get(h).key===key)plan=JUMP.get(h).plan;else{plan=CC.exitPlan(h,sim);JUMP.set(h,{key,plan});}}
 if(!plan)return;
 for(const q of plan.men){
  if(!CC.walked(C,h,q.door)||t>=q.t)continue;
  /* from the sill as his walk has him there in the aircraft the eye was last in, else K.jump before his turn */
  const M=R&&R.men.get(q.id),t0=M&&M.walk?CC.jumpAt(M.walk,q.t):q.t-K.jump;
  if(t0==null||t<t0)continue;
  const u=sim.unitById(q.id);if(!u||!able(u)||!u.aboardHost)continue;
  const o=jumpPose(h,P,C,u,jumpOf(h,C,u,q,t0,M),t,WP);
  /* the eye's own man, out of the door with his eye: his knees, hands and weapon below it */
  if(u===eyeManOf()){drawLap(A,u,WP);continue;}
  if(tooNear(WP))continue;
  A.figure(u,WP,{facing:o.facing,headYaw:o.headYaw,legYaw:o.legYaw,onHim:false});
 }
}
const JUMP=new WeakMap();
/* (In and out) a man climbing in at a walked door (rotors.ts rotorBoardAtDoor's door time): able and on his own feet (a
   casualty lifted in is drawn as the battle has him) */
function climbing(u     ){
 const h=u.loadingInto,C=h&&cabinOf(h),di=u.doorIn;
 if(!C||!di||u.dead||!u.alive||u.loadingUntil==null)return false;
 const d=h.type.doors?h.type.doors.findIndex((q     )=>q.key===di.key):-1;
 return d>=0&&CC.walked(C,h,d);
}
/* his climb at k (0 to 1) of his door time: a pace to the door from where he stands against it, up onto the floor and
   in, and stooped at the sill his walk to his seat starts from (the seat the battle will give him, rotors.ts seatFor) */
function climbPose(h     ,P     ,C     ,u     ,k     ,dst     ){
 const RM=window.CinderRotors&&CinderRotors.model,D=h.type.doors.find((q     )=>q.key===u.doorIn.key),c=RM.climbOf(h,D),i=RM.seatFor(h,D.key);
 const sl=CC.sillOf(C,D.key,i>=0?CC.seatOf(i,h):null),sd=sl[1]<0?-1:1,inA=-sd*Math.PI/2;
 let x,y,g,moving=false,ph=0;
 if(k<.25){const f=k/.25;x=c[0]+(sl[0]-c[0])*.3*f;y=c[1];g=0;moving=true;ph=f*Math.PI;}
 else if(k<.65){const f=(k-.25)/.4,e=f*f*(3-2*f);x=c[0]+(sl[0]-c[0])*(.3+.7*e);y=c[1]+(sl[1]-c[1])*e;g=C.floor*Math.min(1,f*1.6);}
 else{x=sl[0];y=sl[1];g=C.floor;moving=true;ph=(k-.65)*8;}
 crouchAt(u,x,y,g,inA,moving,ph,LP);
 toWorldPose(P,LP,dst);
 const a=yawW(P,inA);return{facing:a,headYaw:a,legYaw:a};
}
function drawClimbers(h     ,A     ,P     ){
 const C=cabinOf(h);if(!C||!A.figure)return;
 const t=tNow();
 for(const u of sim.units){
  if(u.loadingInto!==h||!climbing(u))continue;
  const k=clamp((t-u.doorIn.from)/Math.max(.05,u.loadingUntil-u.doorIn.from),0,1);
  const o=climbPose(h,P,C,u,k,WP);
  if(tooNear(WP))continue;
  A.figure(u,WP,{facing:o.facing,headYaw:o.headYaw,legYaw:o.legYaw,onHim:false});
 }
}

/* ---- the eye in his head ------------------------------------------------------------------------------------------------ */
/* What the ride last looked through, for the drop and the hand-off: the man, his aircraft, the eye and the look, and
   whether it was the cabin camera (nobody's eye: never dropped from, nor blended out of). */
const LAST     ={u:null,h:null,eye:null,look:null,at:-1,cam:false};
const DROP     ={u:null,h:null,t0:0,from:null,look:null,seeded:false,black:0,cut:false,dur:0};
function setLast(u     ,h     ,e     ,look     ,cam     ){LAST.u=u;LAST.h=h;LAST.eye=[e.x,e.y,e.z];LAST.look={yaw:look.yaw,pitch:look.pitch,roll:look.roll||0};LAST.at=sim.time;LAST.cam=cam;}
/* whether a man just let off went out from the sill (his drop is drawn) or from anywhere else, a cut then: his seat (the
   clamshell's line), his walk (late to the door), the cabin camera, a crash */
function cutOff(u     ,h     ){
 if(LAST.cam||h.state==='DOWN')return true;
 const R=CC.record(h),M=R&&R.men.get(u.id),w=M&&M.walk?CC.walkAt(M.walk,u.landedAt!=null?u.landedAt:sim.time):null;
 return!(w&&w.phase==='sill');
}
/* a cut: 120 ms of black, for anything he does not do himself (the map to a seat, seat to seat, his eyes to the cabin
   camera); kept on the eye itself, which the Director's helmet cameras put back as they found it */
function cutCheck(key     ){if(POV.cabinKey!==key){POV.cabinKey=key;POV.cabinCut=performance.now()+120;}}
/* where his eye is in the frame and where it looks (an azimuth and an elevation in the frame), seated, getting up,
   walking stooped, kneeling at the sill; dead, knocked out, braced */
/* a look held off his facing (the gallery's g.look, for frames that come out the same twice), or null for his own */
let HOLD     =null;
/* `shot`: a helmet camera's picture, which writes nothing of this eye's (eye, below) */
function riderEye(u     ,h     ,P     ,C     ,m     ,shot     ){
 const w=m.walk,stoop=Math.min(.936*m.H,C.ceil-C.floor-.22),by     =HOLD?HOLD.yaw:m.yaw,bp     =HOLD?HOLD.pitch:m.pitch;
 /* sat: his head off facing in by his gaze and the player's drag, within his neck's reach; the drag is kept to what is
    left of the reach, so that dragging past it does nothing, dragging back answers at once and, let go, his head comes
    off the stop straight away (it built up to half a turn, and held his head at the stop for most of a second) */
 const sy=clamp(by+POV.yawOff,-K.head.yaw,K.head.yaw),sp=clamp(bp+POV.pitchOff,K.head.pitchLo,K.head.pitchHi);
 if(!w||u.dead){
  if(!shot){POV.yawOff=sy-by;POV.pitchOff=sp-bp;}
  let yaw=sy,pitch=sp,low=0,fwd=0;
  const R=CC.record(h);
  /* braced as it falls: head down to his knees within 0.3 s */
  if(h.state==='FALLING'){if(R&&R._brace==null)R._brace=sim.time;const f=smooth((sim.time-(R?R._brace:sim.time))/.3);pitch=lerp(pitch,-1.2,f);yaw=lerp(yaw,0,f);low=.28*f;fwd=.22*f;}
  if(u.dead){let f=1;if(!shot){if(DEAD.u!==u){DEAD.u=u;DEAD.t0=tNow();}f=smooth((tNow()-DEAD.t0)/.6);}pitch=lerp(pitch,-.9,f);yaw=lerp(yaw,0,f);low=.18*f;fwd=.12*f;}
  else if(u.injury&&u.injury.out){pitch=-.6;yaw=0;low=.08;}
  const e=CC.seatEye(C,m.st,m.H,yaw,pitch,steady?null:m.sway);
  {const Fr=CC.frameOfSeat(C,m.st);e.at[0]+=Fr.fx*fwd;e.at[1]+=Fr.fy*fwd;}e.at[2]-=low;
  return{at:e.at,az:e.az,el:pitch};
 }
 /* up, walking stooped, and down onto the sill: his head along his way and, at the sill, low and round out of the door as
    he kneels (cabin.ts walkAt); the drag within his neck's reach, and kept to it */
 const kn=w.phase==='sill'?smooth(w.k):0,base=lerp(-.2,-.32,kn),ay=clamp(POV.yawOff,-1.6,1.6),el=clamp(base+POV.pitchOff,-1,.6),az=w.az+ay;
 if(w.phase==='rise'){
  /* (from the look he had sat, the drag and his sway in it: from his gaze alone, the view jumped back by the drag) */
  const s=CC.seatEye(C,m.st,m.H,sy,sp,steady?null:m.sway),f=smooth(w.f);
  return{at:[lerp(s.at[0],w.x,f),lerp(s.at[1],w.y,f),lerp(s.at[2],C.floor+stoop,f)],az:s.az+wrap(az-s.az)*f,el:lerp(sp,el,f)};
 }
 if(!shot){POV.yawOff=ay;POV.pitchOff=el-base;}
 const z=C.floor+stoop+.012*Math.sin(w.s/.31*Math.PI);
 return{at:[w.x,w.y,w.phase==='sill'?lerp(z,C.floor+1.15*m.H/1.75,kn):z],az,el};
}
const DEAD={u:null,t0:0};
/* His eye going out of the door as his figure goes (jumpPose), in the frame: kneeling at the sill, down off it and two
   strides out to where the battle lets him off, looking out and then ahead; the drag within his neck's reach. Held at
   the sill until his let-off and dropped after it, the eye was still kneeling there when the next man came up behind
   him, whose head was then a hand's breadth from it; and the drawing already goes ahead of the battle by these 0.9 s for
   every other man. */
function jumpEye(h     ,C     ,u     ,m     ,J     ,t     ,shot     ){
 const D=J.D,sl=J.sill,sd=J.sd,ow=sd*(C.wall+.8),k=clamp((t-J.t0)/Math.max(.05,J.mine.t-J.t0),0,1),S=m.H/1.75,crouch=1.2*clamp(S,.8,1.2);
 let x=sl[0],y=sl[1],z=C.floor+1.15*S,el=-.32;
 if(k>=.66){const f=(k-.66)/.34;x=sl[0]+(D.out[0]-sl[0])*f;y=ow+(D.out[1]-ow)*f;z=crouch+.02*Math.sin(f*Math.PI*2);el=lerp(-.25,-.2,f);}
 else if(k>=.33){const f=(k-.33)/.33;y=sl[1]+(ow-sl[1])*f;z=C.floor*(1-f*f)+lerp(1.15*S,crouch,f);el=lerp(-.32,-.25,f);}
 const ay=clamp(POV.yawOff,-1.6,1.6),pe=clamp(el+POV.pitchOff,-1,.6);
 if(!shot){POV.yawOff=ay;POV.pitchOff=pe-el;}
 return{at:[x,y,z],az:sd*Math.PI/2+ay,el:pe};
}
/* the aircraft whose door the eye is going out of this frame (its hull and cabin are then drawn as the eye's place in
   them has it: from outside once it is out of the cabin's box) */
let EYEJUMP     =null;
function cameraLook(h     ,P     ,C     ,e     ){
 const a=CC.aimAt(C.camera.at,C.camera.look),L=CC.lookWorld(P,a.az+POV.yawOff,clamp(a.el+POV.pitchOff,-1.2,1));
 const w=CC.toWorld(P,C.camera.at);e.x=w[0];e.y=w[1];e.z=w[2];
 POV.hideSelf=false;POV.headJolt=null;
 return{yaw:L.yaw,pitch:L.pitch,roll:L.roll,fovY:C.camera.fovY/POV.zoom,control:true,watched:false,inside:true,cabin:h.id};
}
function eye(u     ,e     ,mode     ){
 if(!river())return null;
 /* A helmet camera's picture (gl-world.js GL.eyeShot, the Director's) is another man's eye for a moment: it reads what
    this one keeps and writes none of it, so that the eye on the screen, its drop and its hand-off go on as they were. */
 const shot=!!GL.eyeCam;
 const h=u.aboardHost&&cabinOf(u.aboardHost)?u.aboardHost:null;
 if(h){
  if(!shot){DROP.u=null;POV.cabinBlack=false;CC.focus(h);if(h.state==='GONE')gone(h);else goneAt=null;}
  const P=CC.pose(h),C=cabinOf(h);
  /* (the cabin camera is nobody's eye: let off while it is on, he is cut to, not dropped from its corner) */
  if(mode==='cabin'){const look=cameraLook(h,P,C,e);if(!shot){cutCheck(u.id+':cabin');setLast(u,h,e,look,true);}return look;}
  if(!shot)cutCheck(u.id+':eyes');
  const m=CC.manAt(h,u);if(!m)return null;
  const J=u.dead?null:jumpNow(h,u,m,tNow());
  if(!shot)EYEJUMP=J?h:null;
  const E=J?jumpEye(h,C,u,m,J,tNow(),shot):riderEye(u,h,P,C,m,shot),L=CC.lookWorld(P,E.az,E.el),w=CC.toWorld(P,E.at);
  e.x=w[0];e.y=w[1];e.z=w[2];
  POV.hideSelf=true;POV.headJolt=null;
  const look     ={yaw:L.yaw,pitch:L.pitch,roll:L.roll,fovY:1.05/POV.zoom,control:true,watched:false,inside:true,cabin:h.id};
  if(u.dead)look.dying=true;
  if(!shot)setLast(u,h,e,look,false);
  return look;
 }
 /* let off: the drop, from the sill to his crouched eye, inside the battle's hold; then his own eye, seeded with this */
 if(shot||LAST.u!==u||!LAST.h)return null;
 if(DROP.u!==u){
  DROP.u=u;DROP.h=LAST.h;DROP.t0=u.landedAt!=null?u.landedAt:sim.time;DROP.from=LAST.eye .slice();DROP.look={...LAST.look};DROP.seeded=false;
  /* down with it: black for as long as the impact was hard (EST), then wherever the battle put him */
  DROP.black=DROP.h .state==='DOWN'?clamp(.3+((DROP.h .impactV||0)-3)/4,.3,2):0;
  /* let off from anywhere but the sill (the clamshell's line, a man late to the door) or from the cabin camera: a cut,
     never a glide through the cabin and the men in it */
  DROP.cut=!DROP.black&&cutOff(u,DROP.h);
  if(DROP.cut)POV.cabinCut=performance.now()+120;
  /* out of the door with his figure (jumpEye), the eye is already where the battle puts him: the rest of the way, if any,
     at the drop's pace (a metre in K.drop) */
  const gz=(sim.heightAt?sim.heightAt(u.x,u.y):0)+1.2*clamp(CC.statureOf(u)/1.75,.8,1.2);
  DROP.dur=K.drop*clamp(Math.hypot(DROP.from [0]-u.x,DROP.from [1]-u.y,DROP.from [2]-gz),0,1);
 }
 /* the player took him on the frame he was let off (F while he sat): his hands have him, from the ride's eye */
 if(POV.control){LAST.u=null;DROP.u=null;POV.cabinKey=null;POV.cabinBlack=false;return null;}
 if(DROP.black>0&&tNow()-DROP.t0<DROP.black){POV.cabinBlack=true;e.x=DROP.from [0];e.y=DROP.from [1];e.z=DROP.from [2];return{...DROP.look,fovY:1.05,control:true,watched:false,cabinDrop:true};}
 POV.cabinBlack=false;
 /* a cut, or the black after a crash: straight to his own eye where the battle has him, looking his own head's way (his
    body, his eyes, the dark of a man knocked out, or the next man), never a glide out through the cabin or the wreck */
 if(DROP.cut||DROP.black>0){
  const PC=window.CinderPOVControl,ux=TW?TW.x(u):u.x,uy=TW?TW.y(u):u.y,g=sim.heightAt?sim.heightAt(ux,uy):0;
  if(PC&&PC.seedWatch&&u.alive)PC.seedWatch(u,{x:ux,y:uy,z:g+1.2*clamp(CC.statureOf(u)/1.75,.8,1.2),yaw:u.head??u.facing??DROP.look .yaw,pitch:-.2},.05);
  /* (out of the cabin camera, his eyes: watch() looks through nobody else) */
  if(POV.mode==='cabin'){POV.mode='eyes';POV.yawOff=0;POV.pitchOff=0;}
  LAST.u=null;DROP.u=null;POV.cabinKey=null;return null;
 }
 const k=DROP.dur>.04?(tNow()-DROP.t0)/DROP.dur:1;
 const g=sim.heightAt?sim.heightAt(TW?TW.x(u):u.x,TW?TW.y(u):u.y):0,ux=TW?TW.x(u):u.x,uy=TW?TW.y(u):u.y;
 const to=[ux,uy,g+1.2*clamp(CC.statureOf(u)/1.75,.8,1.2)];
 const f=clamp(k,0,1),fh=smooth(f),fz=f*f;
 e.x=lerp(DROP.from [0],to[0],fh);e.y=lerp(DROP.from [1],to[1],fh);e.z=lerp(DROP.from [2],to[2],fz);
 /* (cabinDrop: neither his body nor his weapon is drawn on the way down, gl-world.js; both are where he lands, ahead of the eye) */
 const look={yaw:DROP.look .yaw,pitch:lerp(DROP.look .pitch,-.3,fh),roll:DROP.look .roll*(1-fh),fovY:1.05,control:true,watched:false,cabinDrop:true};
 POV.hideSelf=true;POV.headJolt=null;
 if(f>=1){
  /* the hand-off: the game's own eye on him (pov-control.js watch), starting where this one is and blended out of it */
  if(!DROP.seeded){DROP.seeded=true;const PC=window.CinderPOVControl;if(PC&&PC.seedWatch)PC.seedWatch(u,{x:e.x,y:e.y,z:e.z,yaw:look.yaw,pitch:look.pitch});return look;}
  LAST.u=null;DROP.u=null;POV.cabinKey=null;return null;
 }
 return look;
}
/* the aircraft gone out over the river with him aboard: a moment, the word, and back to the map */
let goneAt     =null;
function gone(h     ){
 if(goneAt==null){goneAt=performance.now();NOTE={text:'Out over the river, '+h.men.length+' aboard',until:performance.now()+3200};}
 if(performance.now()-goneAt>2500){goneAt=null;if(window.CinderPOV)CinderPOV.exit();}
}
let NOTE     =null;
/* whether the eye wants this man: aboard an aircraft with a cabin, or just let off by the one the eye was in. Not aboard
   one still waiting to take off, off the map with nothing drawn round it, which RIDE IN waits for the map's edge to avoid */
function wants(u     ){
 if(!u||u.vehicle||!river())return false;
 if(u.aboardHost)return!!cabinOf(u.aboardHost)&&u.aboardHost.state!=='WAITING';
 return LAST.u===u&&!!LAST.h&&sim.time-LAST.at<1.5||DROP.u===u;
}
/* The eye the ride last had, for a man let off (pov-control.js takes him from it on F); none when his going out was a
   cut, so that the take is a cut too, not a glide from his seat or the camera's corner out through the cabin. */
function lastEye(u     ){return LAST.u===u&&LAST.eye&&LAST.h&&!cutOff(u,LAST.h)?{x:LAST.eye[0],y:LAST.eye[1],z:LAST.eye[2],yaw:LAST.look .yaw,pitch:LAST.look .pitch}:null;}

/* ---- the crew's eyes: the free camera, placed inside its own step ------------------------------------------------------- */
const CREW     ={h:null,role:null,yawOff:0,pitchOff:0,setYaw:null,setPitch:null,ys:null,ps:null,t:null,glance:null};
/* (From every seat) a crew seat by its man's place: 'commander' (the first seat), 'pilot' (the second), 'engineer' (the crew
   chief at the door gun), 'gun2' (the second gunner at his); the panels' old names, 'cockpit' and 'gunner', are the first
   and the third. (First seat 7.244) The pilots' seats named by the side their type seats them on (the Mi-8's commander on
   the left, the H-60's and the MV-22's on the right): the label had said left for every commander. */
const ROLE_OF     ={cockpit:'commander',gunner:'engineer'};
const CREW_LABEL     ={commander:['THE COCKPIT','the commander\'s eye'],pilot:['THE COCKPIT','the pilot\'s eye'],
 engineer:['THE DOOR GUN','the crew chief\'s eye'],gun2:['THE SECOND GUN','the gunner\'s eye']};
function crewLabel(h     ,role     ){
 const LB=CREW_LABEL[role]||CREW_LABEL.commander,e=h&&(role==='commander'||role==='pilot')?CC.crewEye(h,role):null;
 return e?[LB[0],LB[1]+', in the '+(e.at[1]<0?'left':'right')+' seat']:LB;
}
function crewStart(h     ,role     ){
 role=ROLE_OF[role]||role;
 const FC=window.CinderFreeCam,F=POV.free;if(!FC||!F||!h)return false;
 wrapFreeStep();
 if(FC.active())FC.exit();
 FC.enter();if(!FC.active())return false;
 Object.assign(CREW,{h,role,yawOff:0,pitchOff:0,setYaw:null,setPitch:null,ys:null,ps:null,t:null,glance:null});
 F.fovY=role==='engineer'||role==='gun2'?2*Math.atan(12/20):2*Math.atan(12/22);
 cutCheck('crew:'+h.id+':'+role);
 return true;
}
function crewStop(){const F=POV.free;CREW.h=null;CREW.role=null;if(F){F.roll=0;F.inside=false;}}
function wrapFreeStep(){
 const F=POV.free;if(!F||F.cabinWrapped)return;
 const base=F.step;
 F.step=function(t     ){if(base)base.call(this,t);try{crewPlace();}catch(e){warn('the crew\'s eye',e);}};
 F.cabinWrapped=true;
}
/* Where the commander looks: along the route four seconds ahead; on the spot in the approach (a constant-deceleration
   stop is tau theory's τ̇ = 0.5); within 30 m, down out of the left blister as the spot goes under the nose; a glance to
   the side a round came through. */
function cockpitWant(h     ,P     ,E     ,side     ){
 const R=CC.record(h);
 if(R&&R.struck.length){const s=R.struck[R.struck.length-1];if(sim.time-s.t<1.2){const a=CC.aimAt(E,s.at);return{az:a.az,el:a.el};}}
 let to     =null;
 if((h.state==='APPROACH'||h.state==='LANDED'||h.state==='UNLOADING')&&h.lz){
  const d=Math.hypot(h.lz.x-h.x,h.lz.y-h.y),g=sim.heightAt?sim.heightAt(h.lz.x,h.lz.y):0;
  /* (the left of the nose, the port side, is (sin a, -cos a) on the ground) */
  /* (the right seat looks down out of the starboard side, (−sin a, cos a)) */
  const sd=side||-1;
  if(d<30)to={x:h.lz.x+Math.cos(h.angle)*4-sd*Math.sin(h.angle)*6,y:h.lz.y+Math.sin(h.angle)*4+sd*Math.cos(h.angle)*6,z:g};
  else to={x:h.lz.x,y:h.lz.y,z:g};
 }else if(h.route&&h.route.length){
  let left=Math.max(30,(h.speed||0)*4),p={x:h.x,y:h.y};
  for(const q of h.route){const l=Math.hypot(q.x-p.x,q.y-p.y);if(l>=left){to={x:p.x+(q.x-p.x)*left/l,y:p.y+(q.y-p.y)*left/l};break;}left-=l;p=q;}
  if(!to)to={x:p.x,y:p.y};
  to.z=(sim.heightAt?sim.heightAt(to.x,to.y):0)+2;
 }
 if(!to)return{az:0,el:-.12};
 const l=CC.toLocal(P,to),a=CC.aimAt(E,l);
 return{az:clamp(a.az,-1.6,1.6),el:clamp(a.el,-1,.4)};
}
function crewPlace(){
 const F=POV.free;
 if(!CREW.h){if(F.roll||F.inside){F.roll=0;F.inside=false;}return;}
 const h     =CREW.h;
 if(!river()||h.state==='GONE'||!sim.rotors.includes(h)){crewStop();return;}
 CC.focus(h);
 const P=CC.pose(h),C=cabinOf(h);if(!C){crewStop();return;}
 /* the player's drag, which the free camera's own handlers put into its heading: kept as an offset inside his neck */
 if(CREW.setYaw!=null){CREW.yawOff=clamp(CREW.yawOff+wrap(F.yaw-CREW.setYaw),-1.6,1.6);CREW.pitchOff=clamp(CREW.pitchOff+(F.pitch-CREW.setPitch ),-1,1);}
 const t=tNow(),dt=CREW.t==null?0:clamp(t-CREW.t,0,.25);CREW.t=t;
 let E,az,el,roll=0;
 if(CREW.role==='engineer'||CREW.role==='gun2'){
  const g=CC.crewEye(h,CREW.role,P.alpha);if(!g){crewStop();return;}E=g.at;az=g.az;el=g.el;
 }else{
  E=CREW.role==='pilot'?C.crewEye.pilot:C.crewEye.commander;const want=cockpitWant(h,P,E,CREW.role==='pilot'?1:-1);
  if(!CREW.ys){CREW.ys={x:want.az,v:0,r:want.az,rv:0};CREW.ps={x:want.el,v:0,r:want.el,rv:0};}
  const vmax=steady?K.head.steadyVmax:K.head.vmax;
  az=CC.spring2(CREW.ys,want.az,dt,12,vmax);el=CC.spring2(CREW.ps,want.el,dt,12,vmax);
  /* he levels his head by 0.3 of the bank (Patterson et al. 1997); with STEADY VIEW the cockpit stays still on the screen */
  if(!steady)roll=-.3*P.roll;
 }
 const L=CC.lookWorld(P,az+CREW.yawOff,clamp(el+CREW.pitchOff,-1.4,1.2),roll),w=CC.toWorld(P,E);
 F.x=w[0];F.y=w[1];F.z=w[2];F.vx=F.vy=F.vz=0;F.yaw=L.yaw;F.pitch=L.pitch;F.roll=L.roll;F.inside=true;
 CREW.setYaw=F.yaw;CREW.setPitch=F.pitch;
}
setInterval(()=>{const F=POV.free;if(CREW.h&&F&&!F.on)crewStop();},250);

/* ---- (From every seat) the seats of the aircraft the eye is in, [ and ] round them; the free camera's I into one ---------- */
/* a seat of cabin.ts's list (CC.seats): a crewman's on the free camera placed in his seat, a rider's through his own eyes */
function goSeat(h     ,s     ){
 if(!h||!s)return false;
 const FC=window.CinderFreeCam;
 if(s.u){crewStop();if(FC&&FC.active())FC.exit();if(window.CinderPOV){if(CinderPOV.active())CinderPOV.exit();CinderPOV.enter(s.u);}POV.mode='eyes';return true;}
 if(window.CinderPOV&&CinderPOV.active())CinderPOV.exit();
 const ok=crewStart(h,s.role);
 if(ok){const LB=crewLabel(h,s.role);NOTE={text:LB[0]+' · '+LB[1],until:performance.now()+2400};}
 return ok;
}
/* the aircraft the eye is in (a crewman's seat or a rider's eyes), and the next seat in it each way */
function cycleSeat(dir     ){
 const inCrew=!!(CREW.h&&freeOn()),t=POV.target;
 const h=inCrew?CREW.h:t&&!t.vehicle&&t.aboardHost&&cabinOf(t.aboardHost)?t.aboardHost:null;
 if(!h)return false;
 const L=CC.seats(h,sim);if(!L.length)return false;
 let i=L.findIndex((s     )=>inCrew?s.role===CREW.role:s.u===t);
 i=(i<0?0:i+dir+L.length)%L.length;
 return goSeat(h,L[i]);
}
/* the free camera's I (free-cam.js): the seat nearest the middle of its picture, of the aircraft of the side the eye may look
   through (pov.js: in autoplay any, else the player's), at its own place in the aircraft */
function seatNear(e     ,v     ,fovY     ){return CC.seatNear(sim,e,v,fovY,(h     )=>sim.autoplay||h.team===0);}
addEventListener('keydown',(e     )=>{
 if(e.target&&e.target.matches&&e.target.matches('input,select,textarea'))return;
 if(e.code!=='BracketLeft'&&e.code!=='BracketRight')return;
 if(!(CREW.h&&freeOn()))return;
 e.preventDefault();e.stopImmediatePropagation();
 try{cycleSeat(e.code==='BracketRight'?1:-1);}catch(err){warn('the next seat',err);}
},true);

/* ---- the screen: the cut, the dark after a crash, STEADY VIEW's edges, the crew's line ---------------------------------- */
/* STEADY VIEW's edges darken while a quarter of the picture flows faster than 60 degrees a second as it plays (Fernandes &
   Feiner 2016, EST): the camera's own turn between two frames, and, for the crew's eyes out through the glazing and the
   door, the ground going by as the aircraft flies (a point r away and θ off the line of flight goes by at v·sin θ / r),
   sampled over the screen. Turning alone, the door gun's view at cruise never darkened, its lowest quarter going by at 70
   to 100 degrees a second. The seats see mostly the still cabin, so there only the turn counts. On the battle's clock,
   none across a jump of it and none while it is paused, so that a gallery frame comes out the same twice. */
let lastCam     =null;
function flowOf(cam     ){
 const t=tNow(),run=typeof paused!=='undefined'&&paused?0:(typeof speed==='number'&&speed>0?speed:1)*(sim.timeScale>0&&sim.timeScale<1?sim.timeScale:1);
 let turn=0,by=0;
 if(lastCam&&t>lastCam.t&&t-lastCam.t<=.1)turn=Math.hypot(wrap(cam.yaw-lastCam.yaw)*Math.cos(cam.pitch),cam.pitch-lastCam.pitch,wrap((cam.roll||0)-lastCam.roll))/(t-lastCam.t);
 if(!lastCam||t!==lastCam.t)lastCam={t,yaw:cam.yaw,pitch:cam.pitch,roll:cam.roll||0};
 const h=CREW.h&&POV.free&&POV.free.on?CREW.h:null;
 if(h&&run>0){
  const P=CC.pose(h),e=POV.eye,v=P.speed||0,gh=e.z-(sim.heightAt?sim.heightAt(e.x,e.y):0);
  if(v>.5&&gh>.3){
   /* the screen's axes as povMatrix (gl-world.js) makes them, its roll in them */
   const cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw),cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch),cr=Math.cos(cam.roll||0),sr=Math.sin(cam.roll||0);
   const F=[cy*cp,sy*cp,sp],R0=[-sy,cy,0],U0=[-sp*cy,-sp*sy,cp];
   const R=[R0[0]*cr-U0[0]*sr,R0[1]*cr-U0[1]*sr,R0[2]*cr-U0[2]*sr],U=[U0[0]*cr+R0[0]*sr,U0[1]*cr+R0[1]*sr,U0[2]*cr+R0[2]*sr];
   const tv=Math.tan((cam.fovY||1)/2),th=tv*(cam.aspect||1.6),vx=Math.cos(P.angle),vy=Math.sin(P.angle),r=[];
   for(const a of [-.75,-.25,.25,.75])for(const b of [-.75,-.25,.25,.75]){
    const dx=F[0]+R[0]*a*th+U[0]*b*tv,dy=F[1]+R[1]*a*th+U[1]*b*tv,dz=F[2]+R[2]*a*th+U[2]*b*tv,l=Math.hypot(dx,dy,dz),z=dz/l;
    if(z>-.02){r.push(0);continue;}
    const c=(vx*dx+vy*dy)/l;r.push(v*Math.sqrt(Math.max(0,1-c*c))*-z/gh);
   }
   r.sort((p,q)=>q-p);by=r[3];
  }
 }
 return(turn+by)*run;
}
function hud(ctx     ,W     ,H     ){
 const now=performance.now();
 const cam=POV.cam;
 if(steady&&cam&&(POV.look&&POV.look.inside||CREW.h)){
  const rate=flowOf(cam)*180/Math.PI,k=clamp((rate-60)/120,0,1)*.7;
  if(k>.02){const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.7);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,'+k.toFixed(3)+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
 }else lastCam=null;
 if(CREW.h&&POV.free&&POV.free.on){
  const h     =CREW.h,clock=CC.planClock(h);
  ctx.fillStyle='rgba(18,26,30,.62)';ctx.fillRect(12,40,Math.min(470,W*.42),52);ctx.textAlign='left';
  ctx.font='bold 12px Arial';ctx.fillStyle='#e6ecee';const LB=crewLabel(h,CREW.role);ctx.fillText(LB[0]+' · '+h.callsign+' · '+LB[1],21,57);
  ctx.font='11px Arial';ctx.fillText((clock!=null&&clock>sim.time&&(h.state==='ENROUTE'||h.state==='APPROACH')?'About '+mm(clock-sim.time)+' to the ground, by the crew\'s reckoning · ':'')+'STEADY VIEW '+(steady?'on':'off'),21,72);
  ctx.fillStyle='#9fb0b6';ctx.fillText('drag: look about · [ ]: seat by seat · \\ or ESC: out',21,86);
 }
 /* the dark after a crash is his alone: left for another man, the map or the next battle, it is over (painted for any eye
    while it was set, it stayed black until a man sat in a cabin was looked through); nor is it drawn over the free camera */
 if(DROP.u&&POV.target!==DROP.u){DROP.u=null;POV.cabinBlack=false;}
 if(POV.cabinBlack&&DROP.u&&!(POV.free&&POV.free.on)||now<(POV.cabinCut||0)){ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);}
 if(NOTE&&now<NOTE.until){ctx.font='bold 13px Arial';ctx.textAlign='center';ctx.fillStyle='rgba(18,26,30,.7)';const w=ctx.measureText(NOTE.text).width+24;ctx.fillRect(W/2-w/2,H*.3-16,w,24);ctx.fillStyle='#fff';ctx.fillText(NOTE.text,W/2,H*.3);}
}
function wrapHud(){const base=POV.hud;if(!base||base.cabin)return;const f=function(           ctx     ,W     ,H     ){base.call(this,ctx,W,H);if(river())try{hud(ctx,W,H);}catch(e){warn('the screen',e);}};f.cabin=true;POV.hud=f;}

/* The line on his panel (pov.js): where he sits, which way he goes out and when, and what he is looking at. */
function lines(u     ){
 const h=u.aboardHost;if(!h||!cabinOf(h))return null;
 const i=u.rotorSeat!=null?u.rotorSeat:h.seats.indexOf(u.id),st=i>=0?CC.seatOf(i,h):null,m=CC.manAt(h,u),R=CC.record(h);
 const seat=st?(st.side<0?'port':'starboard')+' bench, '+(ORD[Math.floor(i/2)]||Math.floor(i/2)+1+'th')+' seat':'';
 /* his turn, from the plan read ahead, else from the order alone (rotors.ts: the door from the front, the clamshell from the back) */
 let exit='';const k=h.men.indexOf(u.id),n=h.men.length;
 if(k>=0){
  const plan=R&&R.plan;let door     ,nth;
  if(plan){const q=plan.men.find((x     )=>x.id===u.id);door=q?q.door:0;nth=plan.men.filter((x     )=>x.door===door&&x.t<=(q?q.t:0)).length;}
  else{const T=CC.turnOf(k,n,0,0,h.type);door=T.door;nth=door?n-k:k+1;}
  /* (The remodel 7.237) by the way out's own name (the plan's door is its index: the H-60's port door had been called the
     clamshell) */
  const dk=h.type.doors&&h.type.doors[door]?h.type.doors[door].key:door?'clamshell':'door';
  exit=(dk==='clamshell'?'out of the clamshell, ':dk==='port'?'out of the port door, ':'out of the starboard door, ')+(ORD[nth-1]||nth+'th');
 }
 const clock=CC.planClock(h),flying=h.state==='ENROUTE'||h.state==='APPROACH';
 const when=flying&&clock!=null&&clock>sim.time?'about '+mm(clock-sim.time)+' to the ground (the crew\'s reckoning)':h.state==='LANDED'||h.state==='UNLOADING'?'on the ground':h.state==='WAITING'?'waiting to take off':h.state==='FALLING'?'GOING DOWN':'';
 const out=[{t:'Aboard '+h.callsign+' · '+[seat,exit,when].filter(Boolean).join(' · ')}];
 const going=m&&!u.dead&&jumpNow(h,u,m,tNow());
 out.push({t:POV.mode==='cabin'?'The cabin camera, in the aft port corner':going?'Going out of the door':'Looking '+(m&&m.walk?m.walk.phase==='sill'?'out of the door, at the ground':'at the door, on his way to it':m?lookAt(m.why):'about the cabin')+(POV.yawOff||POV.pitchOff?' (you are looking about)':'')});
 return out;
}

/* ---- command taken: what the rider's own lines reach through the openings, while nobody else of the raid can see ------- */
/* With the battle in the player's hands and the whole raid aboard, nobody of his side sees anything, and the cabin would
   show tracers coming out of an empty field: the enemy his own eye reaches through an opening, over the ground and the
   buildings in between, is drawn. Four times a second of battle time, at most sixty lines. A later stage gives the men
   aboard their own perception, and this goes. */
const SEEN     ={at:-1,ids:new Set(),sim:null};
function lineSeen(u     ){
 if(!river()||sim.autoplay||!POV.on||u.team===0)return false;
 const t=POV.target,h=t&&t.aboardHost,R=sim.river||sim.lift;if(!h||!cabinOf(h)||!R)return false;
 if(SEEN.sim!==sim||sim.time-SEEN.at>=.25){SEEN.sim=sim;SEEN.at=sim.time;SEEN.ids=new Set();
  const raid=R.raid.map((id     )=>sim.units[id]).filter(Boolean);
  if(raid.some((v     )=>v.alive&&!v.aboardHost)){SEEN.ids=null;}
  else{
   const P=CC.pose(h),C=cabinOf(h),e=[POV.eye.x,POV.eye.y,POV.eye.z],el=CC.toLocal(P,e),SB=CinderSim.segmentBox;
   const cand=sim.units.filter((v     )=>v.alive&&v.team!==0&&!v.editorRemoved).map((v     )=>({v,d:Math.hypot(v.x-e[0],v.y-e[1])})).filter((o     )=>o.d<900).sort((a     ,b     )=>a.d-b.d).slice(0,60);
   for(const {v} of cand){
    const g=sim.heightAt?sim.heightAt(v.x,v.y):0,to=[v.x,v.y,g+(v.posture==='prone'?.3:v.posture==='crouch'?1:1.5)],tl=CC.toLocal(P,to);
    const d=[tl[0]-el[0],tl[1]-el[1],tl[2]-el[2]],hit=window.CinderRotors.cabinView(C,el,d,null,['clamshell']);
    if(!hit||hit.hole==='doorway'&&d[2]<0)continue;
    const a={x:e[0]+(to[0]-e[0])*hit.t,y:e[1]+(to[1]-e[1])*hit.t,z:e[2]+(to[2]-e[2])*hit.t},b={x:to[0],y:to[1],z:to[2]};
    let clear=true;
    for(let k=1;k<12&&clear;k++){const f=k/12,x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f;if((sim.heightAt?sim.heightAt(x,y):0)>a.z+(b.z-a.z)*f+.2)clear=false;}
    if(clear&&SB)for(const B of sim.buildings||[]){if(SB(a,b,{x:B.x,y:B.y,w:B.w,d:B.d,z:B.z||0,h:B.h||6})){clear=false;break;}}
    if(clear)SEEN.ids.add(v.id);
   }
  }
 }
 return!!(SEEN.ids&&SEEN.ids.has(u.id));
}
if(typeof visible==='function'){const baseVisible=visible;visible=function(u     ){return baseVisible(u)||lineSeen(u);};}

/* ---- the eye in a cabin, and the door gun as drawn ------------------------------------------------------------------------ */
/* The eye inside an aircraft's cabin (its box and a hand's breadth round it, in the frame as drawn): on its way out of the
   door, or blended out of it as a man is taken the moment he is let off, the eye is still in the cabin, and with only the
   aircraft's men to go by the whole hull, without a door in it, was drawn round the eye for a tenth of a second. */
function eyeIn(h     ){
 const C=cabinOf(h);if(!C)return false;
 const e=POV.eye,l=CC.toLocal(CC.pose(h),[e.x,e.y,e.z]),m=.12;
 return l[0]>C.aft-m&&l[0]<C.fore+m&&Math.abs(l[1])<C.wall+m&&l[2]>C.floor-m&&l[2]<C.ceil+m;
}
/* The door gun's muzzle as drawn this frame, in the world, with the barrels' line: where its fresh rounds' tracers and its
   flash come from (gl-world.js), so that they leave the barrels as they are drawn, banked with the aircraft, and not the
   battle's point by its heading alone, a metre off. Kept on the frame's pose. */
function muzzle(id     ){
 const h=sim.rotorById?sim.rotorById(id):null;if(!h||!cabinOf(h))return null;
 const P=CC.pose(h);
 if(P.muzzle===undefined){const g=CC.gunAt(h,P.alpha);if(!g)P.muzzle=null;else{const a=CC.toWorld(P,g.muzzle),d=CC.rotW(P,g.dir);P.muzzle={x:a[0],y:a[1],z:a[2],ax:d[0],ay:d[1],az:d[2],bx:a[0],by:a[1],bz:a[2],tube:false,u:null};}}
 return P.muzzle;
}
/* A flash the battle made for a door gun (rotors.ts rotorDoorGun: at the gun's own point by the heading, nobody's): at its
   barrels as drawn; in the aircraft the eye is in, none, the burst's one glow being drawn there (drawGun). */
function flashOf(e     ){
 if(!river()||e.owner!=null)return null;
 for(const h of sim.rotors){
  const G=h.guns&&h.guns[0],g=h.type.guns&&h.type.guns[0];
  if(!G||!g||!cabinOf(h)||G.burstFrom==null||sim.time<G.burstFrom||sim.time>(G.until||0)+.2)continue;
  const at=window.CinderRotors.toWorld(h,sim.rotorBase(h),g.at);
  if(Math.abs(at.x-e.x)>4||Math.abs(at.y-e.y)>4||Math.abs(at.z-e.z)>3)continue;
  return GL.cabin.inside(h)?{skip:true}:muzzle(h.id);
 }
 return null;
}

/* ---- GL.cabin: what gl-world.js, river-fx.js, pov.js and the raid's panel ask of the cabin -------------------------------- */
GL.cabin={
 wants,eye,lines,lastEye,muzzle,flashOf,
 /* hold the eye's man's head at a look off his facing in (yaw, pitch), or let it go (null) */
 look(yaw     ,pitch     ){HOLD=yaw==null?null:{yaw:+yaw||0,pitch:+pitch||0};},
 /* whether the eye is in this aircraft this frame (its cabin is drawn round it, its hull from inside): the crew's eye in
    it, a man aboard it, or the eye in its cabin on the way out */
 inside(h     ){
  if(!h||!POV.on)return false;
  /* (Face on) the camera on a pilot's panel (face-cam.js, through GL.camShot) */
  if(GL.shot&&GL.shot.inside===h)return true;
  const free=freeOn();
  if(free&&CREW.h===h)return true;
  /* (In hot 7.12) the pilot's seat of a gunship the player flies (cockpit.js): the hull drawn from inside */
  if(free&&GL.cabin.flown===h)return true;
  const t=POV.target;if(!free&&t&&!t.vehicle&&t.aboardHost===h&&EYEJUMP!==h)return true;
  return eyeIn(h);
 },
 draw(h     ,A     ,P     ,outside     ){try{drawCabin(h,A,P||CC.pose(h),!!outside);}catch(e){warn('the cabin',e);}},
 jumpers(h     ,A     ,P     ){try{drawJumpers(h,A,P||CC.pose(h));}catch(e){warn('the men getting out',e);}},
 /* (In and out) the men climbing in at its doors, drawn here and not where the battle stands them (gl-world.js asks) */
 climbs(u     ){try{return climbing(u);}catch(e){return false;}},
 climbers(h     ,A     ,P     ){try{drawClimbers(h,A,P||CC.pose(h));}catch(e){warn('the men climbing in',e);}},
 crew:{start:crewStart,stop:crewStop,get riding(){return CREW.h?{id:CREW.h.id,seat:CREW.role==='commander'?'cockpit':CREW.role==='engineer'?'gunner':CREW.role}:null;}},
 /* (From every seat) [ ] round the seats of the aircraft a rider's eye is in (pov.js asks first), a seat, the free camera's pick */
 cycle(dir     ){try{return cycleSeat(dir);}catch(e){warn('the next seat',e);return false;}},
 goSeat,seatNear,
 get steady(){return steady;},set steady(v){setSteady(v);},
 stats:CC.stats
};
function boot(){wrapHud();wrapFreeStep();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else setTimeout(boot,0);
})();
