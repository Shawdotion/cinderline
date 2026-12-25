/* GENERATED from src/drones-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Factions 4.3 — the drones, seen and heard. Read-only: nothing here changes the battle.

   Drawn in the battle's own 3D world at their own size and height, so from a man's eyes a reconnaissance quad is
   a speck a hundred metres up and an FPV is a small dark thing coming in low and fast; on the map each also has a
   mark, a thin line down to the ground under it and what it is, because a speck is not something a commander can
   see from the map. Heard through the battle's own ears (soundscape.js): the reconnaissance quad's high thin
   buzz, the heavier hexacopter's deeper one, and the FPV's whine, which rises as it comes in. */
(function(){
'use strict';
if(typeof document==='undefined')return;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));

/* ---- the models -------------------------------------------------------------------------------------- */
/* Built from boxes in the model's own frame (x forward, y up, z right), the same frame battle-air.js draws in. */
function mesh(){return{p:[],n:[],c:[],i:[]};}
function box(m     ,cx     ,cy     ,cz     ,sx     ,sy     ,sz     ,rgba     ,yaw      ){
 const hx=sx/2,hy=sy/2,hz=sz/2,C=yaw?Math.cos(yaw):1,N=yaw?Math.sin(yaw):0;   // (yaw: from x toward -z)
 const F     =[[[1,0,0],[[hx,-hy,-hz],[hx,hy,-hz],[hx,hy,hz],[hx,-hy,hz]]],[[-1,0,0],[[-hx,-hy,hz],[-hx,hy,hz],[-hx,hy,-hz],[-hx,-hy,-hz]]],
  [[0,1,0],[[-hx,hy,-hz],[-hx,hy,hz],[hx,hy,hz],[hx,hy,-hz]]],[[0,-1,0],[[-hx,-hy,hz],[-hx,-hy,-hz],[hx,-hy,-hz],[hx,-hy,hz]]],
  [[0,0,1],[[-hx,-hy,hz],[hx,-hy,hz],[hx,hy,hz],[-hx,hy,hz]]],[[0,0,-1],[[hx,-hy,-hz],[-hx,-hy,-hz],[-hx,hy,-hz],[hx,hy,-hz]]]];
 for(const [n,q] of F){
  const b=m.p.length/3;
  for(const v of q){m.p.push(cx+v[0]*C+v[2]*N,cy+v[1],cz+v[2]*C-v[0]*N);m.n.push(n[0]*C+n[2]*N,n[1],n[2]*C-n[0]*N);m.c.push(rgba[0],rgba[1],rgba[2],rgba[3]);}
  m.i.push(b,b+1,b+2,b,b+2,b+3);
 }
}
/* (Through the blades 7.193) Each kind's props: where each hub is (the model's frame), the hand it turns (a multirotor's
   neighbours turn against each other, so that their torques cancel) and the prop's facts for rotor-look.ts, which draws
   every rotor in the game (EST, from props of these sizes: two blades on the quad's 0.22 m and the hexacopter's 0.44 m,
   three on the FPV's 0.18 m, at their speeds in the hover). Until now a grey disc at 32 % stood for each, a part of the
   model, written into the depth like a plate. */
const PROPS     ={
 isr:{spec:{blades:2,R:.11,chord:.02,root:.15,rpm:7500},at:[[.12,.05,.14,1],[.12,.05,-.14,-1],[-.12,.05,.14,-1],[-.12,.05,-.14,1]]},
 drop:{spec:{blades:2,R:.22,chord:.035,root:.12,rpm:4500},at:[0,1,2,3,4,5].map(k=>{const a=k/6*Math.PI*2;return[Math.cos(a)*.52,.07,Math.sin(a)*.52,k%2?-1:1];})},
 fpv:{spec:{blades:3,R:.09,chord:.016,root:.15,rpm:14000},at:[[.11,.03,.11,1],[.11,.03,-.11,-1],[-.11,.03,.11,-1],[-.11,.03,-.11,1]]},
 /* (The halter 7.330) four three-bladed rotors of 85 mm in their ducts; turning at what its flight has them at (d.rpm) */
 halter:{spec:{blades:3,R:.082,chord:.022,root:.18,rpm:11700},at:[[.115,.012,.115,1],[.115,.012,-.115,-1],[-.115,.012,.115,-1],[-.115,.012,-.115,1]]}
};
const GREY=[.16,.17,.18,1],DARK=[.08,.08,.09,1],OLIVE=[.27,.3,.22,1],WHITE=[.82,.83,.84,1],TAN=[.55,.5,.4,1],COLS     ={GREY,DARK,OLIVE,WHITE,TAN};
/* (Small things in the hand) The four that a thing can strike are built of the very parts it strikes (drone-body.ts: its axes x
   forward, y to the right and z up are this frame's x, -z and y), so what is seen is what is met. off: a bit for each arm
   that has broken: it hangs on by its wires, swept round its root (bent: a bit, the other way), its motor with it. bombs: how
   many a bomber has left under it. */
const BODY=()=>CinderSim.Simulation.droneBody;
function swung(kind     ,k     ,off     ,bent     ,x     ,y     ){
 const H=off>>k&1?BODY().hang(kind,k,bent):null;if(!H)return[x,y,0];
 const c=Math.cos(H.turn),s=Math.sin(H.turn),a=x-H.x,b=y-H.y;
 return[H.x+a*c-b*s,H.y+a*s+b*c,H.turn];
}
function partsMesh(kind     ,off     ,bent     ,bombs     ){
 const m=mesh();
 for(const p of BODY()?BODY().kinds[kind].parts:[]){
  if(p.what==='bomb'&&p.k>=bombs)continue;
  const [x,y,a]=p.what==='arm'||p.what==='motor'?swung(kind,p.k,off,bent,p.c[0],p.c[1]):[p.c[0],p.c[1],0];
  box(m,x,p.c[2],-y,p.h[0]*2,p.h[2]*2,p.h[1]*2,COLS[p.col],p.yaw+a);
 }
 return m;
}
const MODELS     ={
 isr(){return partsMesh('isr',0,0,0);},
 drop(){return partsMesh('drop',0,0,2);},
 fpv(){return partsMesh('fpv',0,0,0);},
 wing(){return partsMesh('wing',0,0,0);},
 /* (The halter 7.330) The works' S8: a flat spine with the battery under it, four ducts (each a ring of twelve flats, a
    stator's three spokes across its mouth), and under the spine the clamp: four jointed legs that hang open in flight and
    close round a head, with the installer's pod between them and its lens at the front. Bone-grey ducts on a dark spine:
    nothing on it is painted to be hidden. */
 halter(){return halterMesh(0);},
 halterOn(){return halterMesh(1);},
 halterBare(){return halterMesh(2);},
 bomb(){const m=mesh();box(m,0,0,0,.14,.06,.06,OLIVE);box(m,-.08,0,0,.04,.08,.08,DARK);return m;}
};

/* (shut: 0 open in flight; 1 round a helmet, its legs outside the shell and hooked in under the rim; 2 on a bare skull) */
function halterMesh(shut        ){
 const m=mesh(),BONE=[.62,.6,.55,1],SPINE=[.07,.07,.08,1],STEEL=[.33,.34,.36,1],LENS=[.02,.02,.03,1],RED=[.55,.08,.06,1];
 box(m,0,0,0,.2,.028,.07,SPINE);box(m,0,-.03,0,.12,.035,.062,SPINE);box(m,0,.018,0,.09,.012,.05,STEEL);
 for(const [x,z] of [[.115,.115],[.115,-.115],[-.115,.115],[-.115,-.115]]){
  /* the arm out to the duct, the duct's ring, the motor's can and the stator's spokes */
  box(m,x*.5,0,z*.5,Math.abs(x)*.75,.016,.02,SPINE);box(m,x*.5,0,z*.5,.02,.016,Math.abs(z)*.75,SPINE);
  for(let k=0;k<12;k++){const a=(k+.5)/12*Math.PI*2,c=Math.cos(a),s=Math.sin(a),r=.092;
   /* a flat of the ring, long way round the ring: wide across x where the ring runs along x */
   box(m,x+c*r,.008,z+s*r,.012+Math.abs(s)*.04,.05,.012+Math.abs(c)*.04,BONE);}
  box(m,x,-.012,z,.03,.026,.03,STEEL);
  for(let k=0;k<3;k++){const a=k/3*Math.PI*2+.4,c=Math.cos(a),s=Math.sin(a);box(m,x+c*.045,-.016,z+s*.045,.008+Math.abs(c)*.08,.006,.008+Math.abs(s)*.08,SPINE);}
 }
 /* the clamp's four legs: a thigh out and down, a shin in; open they splay, shut they come in under a head's width */
 for(const [sx,sz] of [[1,1],[1,-1],[-1,1],[-1,-1]]){
  const out=shut===1?.135:shut?.095:.125,low=shut===1?-.17:shut?-.13:-.1,tip=shut===1?.112:shut?.07:.14;
  box(m,sx*out*.6,-.06,sz*out*.5,.016,.06,.016,STEEL);
  box(m,sx*out,(-.06+low)/2-.02,sz*out*.8,.014,Math.abs(low)+.0,.014,STEEL);
  box(m,sx*(out+tip)/2,low-.03,sz*(out*.8+tip*.8)/2,Math.abs(out-tip)+.016,.012,.016,BONE);
 }
 /* the installer's pod, its three arms folded along it (out and down the back of a head when it is on one), its lens */
 box(m,-.01,-.06,0,.07,.03,.05,SPINE);box(m,.1,-.035,0,.022,.026,.03,LENS);box(m,.112,-.035,0,.004,.012,.012,RED);
 if(shut){box(m,-.085,-.12,0,.012,.13,.012,STEEL);box(m,-.03,-.115,.072,.012,.1,.01,STEEL);box(m,-.03,-.115,-.072,.012,.1,.01,STEEL);}
 else{box(m,-.03,-.082,.014,.08,.008,.008,STEEL);box(m,-.03,-.082,0,.08,.008,.008,STEEL);box(m,-.03,-.082,-.014,.08,.008,.008,STEEL);}
 return m;
}

/* ---- the GL pass ---------------------------------------------------------------------------------------- */
let G     =null;
function glSetup(){
 if(G!==null)return G;
 G=false;
 const GL=window.CinderGL;if(!GL||!GL.scene||!GL.internal)return G;
 const I=GL.internal,gl=I.gl,C=I.core;
 const VS=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aC;
uniform mat4 uMVP,uModel;out vec3 vPos;out vec3 vN;out vec4 vC;
void main(){vec4 w=uModel*vec4(aP,1.);vPos=w.xyz;vN=mat3(uModel)*aN;vC=aC;gl_Position=uMVP*w;}`;
 const FS=`#version 300 es
precision highp float;in vec3 vPos;in vec3 vN;in vec4 vC;uniform float uAlpha;
${C.LIGHT_GLSL}
out vec4 outColor;
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;float sun=max(dot(n,normalize(vec3(-.67,-.08,.72))),0.);
float shade=.5+.42*sun+.12*clamp(n.z,0.,1.);outColor=vec4(haze(finish(vC.rgb*shade,sceneLux(vPos,n,0.)),vPos),vC.a*uAlpha);}`;
 let prog;try{prog=C.program(gl,VS,FS,'drones');}catch(e){console.warn('Cinderline: drone shader unavailable.',e);return G;}
 const UP     ={};
 function upload(name     ,make      ){
  if(UP[name])return UP[name];
  const md=(make||MODELS[name])(),n=md.p.length/3,data=new Float32Array(n*10);
  for(let i=0;i<n;i++){const o=i*10;data[o]=md.p[i*3];data[o+1]=md.p[i*3+1];data[o+2]=md.p[i*3+2];data[o+3]=md.n[i*3];data[o+4]=md.n[i*3+1];data[o+5]=md.n[i*3+2];
   data[o+6]=md.c[i*4];data[o+7]=md.c[i*4+1];data[o+8]=md.c[i*4+2];data[o+9]=md.c[i*4+3];}
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,40,0);
  gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,40,12);
  gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.FLOAT,false,40,24);
  const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(md.i),gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  return UP[name]={vao,count:md.i.length};
 }
 /* (Through the blades 7.193) a mesh made elsewhere (rotor-look.ts), uploaded once */
 const UPM=new WeakMap();
 function uploadMesh(md     ){
  let h=UPM.get(md);if(h)return h;
  const n=md.p.length/3,data=new Float32Array(n*10);
  for(let i=0;i<n;i++){const o=i*10;data[o]=md.p[i*3];data[o+1]=md.p[i*3+1];data[o+2]=md.p[i*3+2];data[o+3]=md.n[i*3];data[o+4]=md.n[i*3+1];data[o+5]=md.n[i*3+2];
   data[o+6]=md.c[i*4];data[o+7]=md.c[i*4+1];data[o+8]=md.c[i*4+2];data[o+9]=md.c[i*4+3];}
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,40,0);
  gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,40,12);
  gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.FLOAT,false,40,24);
  const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(md.i),gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  h={vao,count:md.i.length};UPM.set(md,h);return h;
 }
 function frame(x     ,y     ,z     ,yaw     ,pitch     ,roll     ){
  const cp=Math.cos(pitch),f=[Math.cos(yaw)*cp,Math.sin(yaw)*cp,Math.sin(pitch)];
  const r0=[Math.sin(yaw),-Math.cos(yaw),0];
  const u0=[r0[1]*f[2]-r0[2]*f[1],r0[2]*f[0]-r0[0]*f[2],r0[0]*f[1]-r0[1]*f[0]];
  const cr=Math.cos(roll||0),sr=Math.sin(roll||0);
  const r=[r0[0]*cr-u0[0]*sr,r0[1]*cr-u0[1]*sr,r0[2]*cr-u0[2]*sr],u=[u0[0]*cr+r0[0]*sr,u0[1]*cr+r0[1]*sr,u0[2]*cr+r0[2]*sr];
  const m=new Float32Array(16);
  m[0]=f[0];m[1]=f[1];m[2]=f[2];m[4]=u[0];m[5]=u[1];m[6]=u[2];m[8]=r[0];m[9]=r[1];m[10]=r[2];m[12]=x;m[13]=y;m[14]=z;m[15]=1;
  return m;
 }
 /* (Small things in the hand) A loose body (drone-body.ts): as it lies, its quaternion (w first; x forward, y to its right, z
    up), between how it lay and where it was as the step began (d.q0: the four, then the place) and now. */
 function bodyPose(d     ){
  const TW=window.CinderTween,p=d.q0,k=p&&TW&&TW.valid?TW.alpha:1;
  let [w,x,y,z]=d.q,X=d.x,Y=d.y,Z=d.z;
  if(k<1){
   const j=(w*p[0]+x*p[1]+y*p[2]+z*p[3]<0?-1:1)*(1-k);
   w=w*k+p[0]*j;x=x*k+p[1]*j;y=y*k+p[2]*j;z=z*k+p[3]*j;
   const l=1/(Math.hypot(w,x,y,z)||1);w*=l;x*=l;y*=l;z*=l;
   X=p[4]+(X-p[4])*k;Y=p[5]+(Y-p[5])*k;Z=p[6]+(Z-p[6])*k;
  }
  const m=new Float32Array(16);
  m[0]=1-2*(y*y+z*z);m[1]=2*(x*y+w*z);m[2]=2*(x*z-w*y);
  m[4]=2*(x*z+w*y);m[5]=2*(y*z-w*x);m[6]=1-2*(x*x+y*y);
  m[8]=2*(w*z-x*y);m[9]=2*(x*x+z*z)-1;m[10]=-2*(y*z+w*x);
  m[12]=X;m[13]=Y;m[14]=Z;m[15]=1;
  return m;
 }
 /* A quad leans into where it is going; an FPV dives nose down; a downed one lies on its side. As flown (drone-flight.js):
    nose down to go, banked into the turn — where the flight model has it. */
 function poseOf(d     ,s     ,t        ){
  if(d.loose&&d.q)return bodyPose(d);
  const down=d.state==='DOWN',terminal=d.state==='TERMINAL',lost=d.state==='LOST';
  const flown=d.pitch!=null&&!down&&!lost;
  /* (The halter 7.330) carried: as his head is. On a man flat on the ground his crown points along him, so it is on its
     end there, its legs back along his head, not standing on the side of it. */
  if(d.state==='ON'){const h=d.heading||0;
   /* (Shot at 7.331) on his head as his head is drawn: where the men's own drawing last put it and how it lay (gl-world.ts
      headDrawn: its middle, its up, his gaze), standing on its crown, its nose where he looks. A man lying has his head
      on its side or face down, at whatever angle his neck has it, and the halter is on it at that angle. Only a head too
      far off to be drawn as a solid falls back on the rule below. */
   const SS=CinderSim.Simulation,who=d.on!=null&&s.unitById?s.unitById(d.on):null,F=who&&GL.headDrawn?GL.headDrawn(who):null;
   if(F&&performance.now()-F.t<300){
    const HS=SS.headShape,k=SS.headOf?SS.headOf(who,s).scale:1,hel=!d.bare&&SS.helmetOf?SS.helmetOf(who,s):null;
    /* from the middle of his skull to the top of what is on it (helmets.ts: the skull's own half height, or his shell's crown) */
    const rise=(hel&&HS?SS.helmetTop(who,s)-HS.B0[2]*k:(HS?HS.RA[2]:.112)*k)+.095;
    const u=F.up,q=F.fwd[0]*u[0]+F.fwd[1]*u[1]+F.fwd[2]*u[2];
    let f=[F.fwd[0]-u[0]*q,F.fwd[1]-u[1]*q,F.fwd[2]-u[2]*q],fl=Math.hypot(f[0],f[1],f[2]);
    if(fl<1e-4){f=Math.abs(u[2])<.9?[-u[1],u[0],0]:[1,0,0];fl=Math.hypot(f[0],f[1],f[2])||1;}
    f=[f[0]/fl,f[1]/fl,f[2]/fl];
    const r=[f[1]*u[2]-f[2]*u[1],f[2]*u[0]-f[0]*u[2],f[0]*u[1]-f[1]*u[0]],m=new Float32Array(16);
    m[0]=f[0];m[1]=f[1];m[2]=f[2];m[4]=u[0];m[5]=u[1];m[6]=u[2];m[8]=r[0];m[9]=r[1];m[10]=r[2];
    m[12]=F.c[0]+u[0]*rise;m[13]=F.c[1]+u[1]*rise;m[14]=F.c[2]+u[2]*rise;m[15]=1;
    return m;
   }
   return d.lie?frame(d.x+Math.cos(h)*(d.lie.out+.055),d.y+Math.sin(h)*(d.lie.out+.055),d.lie.z,h,-Math.PI/2,0):frame(d.x,d.y,d.z+.055,h,0,0);}
  const pitch=down?0:flown?d.pitch:d.kind==='wing'?0:terminal?-.7:-clamp((d.speed||0)/30,0,.45);
  const roll=down?1.2:lost?Math.sin(t*9+d.seed)*.6:flown?(d.roll||0)+Math.sin(t*1.7+d.seed)*.02:d.kind==='wing'?.25:Math.sin(t*1.7+d.seed)*.04;
  /* (Small things in the hand) where it is between the battle's last two steps, as everything else that moves is drawn
     (draw-tween.ts); and banked into its turn: frame() puts the left side down for a positive roll (battle-air.ts), and a
     drone's roll is its right side down (drone-flight.ts), so every one of them leaned out of its turns until now. */
  const TW=window.CinderTween,X=TW?TW.x(d):d.x,Y=TW?TW.y(d):d.y;
  return frame(X,Y,down?(s.heightAt?s.heightAt(X,Y):0)+.1:TW?TW.z(d):d.z,(TW?TW.heading(d):d.heading)||0,pitch,-roll);
 }
 /* a propeller's own matrix: at its hub (P.at's k-th; with its arm, where that has broken), about the model's up, the hand it
    turns, at the angle ang */
 function propAt(BK     ,RL     ,M     ,d     ,P     ,k     ,ang     ){
  const [x,y,z,hand]=P.at[k],h=d.arms?swung(d.kind,k,d.arms,d.bent,x,-z):null;
  let B=BAS.get(hand);if(!B){B=RL.basis([1,0,0],[0,hand>0?1:-1,0]);BAS.set(hand,B);}
  return BK.mul(BK.mul(M,BK.partMatrix(h?[h[0],y,-h[1]]:[x,y,z],[0,hand>0?1:-1,0],ang)),B);
 }
 /* (Through the blades 7.193) the props' smear, in the veil (after the cloud, no depth): each at its hub, about the
    model's up, the hand it turns, at its speed in the hover; a downed one's are still, and drawn as nothing */
 const BAS=new Map();
 GL.scene.add('veil',()=>{
  const s=window.sim,D=s&&s.drones,RL=window.CinderRotorLook,BK=window.CinderBattleAir&&CinderBattleAir.kit;
  /* (Small things in the hand) whenever there is a drone to draw, whatever the battle's level: one sent up on its own, in a
     training range or by a script, was in the air and drawn nowhere */
  if(!D||!D.list.length||!RL||!BK)return;
  gl.useProgram(prog.p);I.setCommon(prog,true);
  const t=performance.now()/1000,A=GL.api,tau=A&&A.exposure||RL.STILL,tD=A&&A.dT?A.dT():s.time,pov=window.CinderGL&&CinderGL.pov;
  for(const d of D.list){
   const P=PROPS[d.kind];if(!P||d.state==='GONE'||d.state==='RELOAD'||d.state==='DOWN'||d.quiet||d.x<-120||d.x>s.map.w+120)continue;
   if(pov&&pov.on&&pov.droneId===d.id)continue;
   const M=poseOf(d,s,t),om=(d.rpm!=null&&d.kind==='halter'?Math.max(600,d.rpm):P.spec.rpm)/60*Math.PI*2;
   for(let k=0;k<P.at.length;k++){
    /* (Small things in the hand) one that has been struck off, or whose arm has, turns no more */
    if((d.props|d.arms)>>k&1)continue;
    const dth=om*tau;if(RL.solid(P.spec,dth))continue;
    gl.uniformMatrix4fv(prog.u.uModel,false,propAt(BK,RL,M,d,P,k,om*tD));gl.uniform1f(prog.u.uAlpha,1);
    const hm=uploadMesh(RL.mesh(P.spec,dth));gl.bindVertexArray(hm.vao);gl.drawElements(gl.TRIANGLES,hm.count,gl.UNSIGNED_INT,0);
   }
  }
 },'drone props');
 GL.scene.add('opaque',()=>{
  const s=window.sim,D=s&&s.drones,RL=window.CinderRotorLook,BK=window.CinderBattleAir&&CinderBattleAir.kit;
  if(!D||(!D.list.length&&!D.munitions.length))return;
  gl.useProgram(prog.p);I.setCommon(prog,true);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true);
  const t=performance.now()/1000;
  const pov=window.CinderGL&&CinderGL.pov;
  for(const d of D.list){
   if(d.state==='GONE'||d.state==='RELOAD'||d.x<-120||d.x>s.map.w+120)continue;
   /* Not the one whose camera we are looking through. */
   if(pov&&pov.on&&pov.droneId===d.id)continue;
   const name=d.kind==='wing'?'wing':d.kind==='halter'&&d.state==='ON'?(d.bare?'halterBare':'halterOn'):d.kind;
   if(!MODELS[name])continue;   // (The mayfly 7.348) a kind its own file draws (mayfly-fx.ts) has no model here
   /* (Small things in the hand) as it is: its broken arms hanging, the grenades it has left */
   const off=d.arms|0,bent=d.bent|0,bombs=name==='drop'?clamp(d.bombs|0,0,2):0;
   const h=off||name==='drop'&&bombs<2?upload(name+'|'+off+'|'+bent+'|'+bombs,()=>partsMesh(name,off,bent,bombs)):upload(name);
   const M=poseOf(d,s,t);
   gl.uniformMatrix4fv(prog.u.uModel,false,M);gl.uniform1f(prog.u.uAlpha,1);
   gl.bindVertexArray(h.vao);gl.drawElements(gl.TRIANGLES,h.count,gl.UNSIGNED_INT,0);
   /* and the propellers it still has that no longer turn, standing as they stopped */
   const P=(d.struck||off)&&RL&&BK?PROPS[name]:null;
   if(P)for(let k=0;k<P.at.length;k++){
    if(d.props>>k&1||!(d.dark||off>>k&1))continue;
    const hm=uploadMesh(RL.mesh(P.spec,0));
    gl.uniformMatrix4fv(prog.u.uModel,false,propAt(BK,RL,M,d,P,k,(d.seed%628)/100+k*2.1));
    gl.bindVertexArray(hm.vao);gl.drawElements(gl.TRIANGLES,hm.count,gl.UNSIGNED_INT,0);
   }
  }
  const hb=upload('bomb');
  for(const m of D.munitions){
   const M=frame(m.x,m.y,m.z,0,-Math.PI/2,0);
   gl.uniformMatrix4fv(prog.u.uModel,false,M);gl.uniform1f(prog.u.uAlpha,1);
   gl.bindVertexArray(hb.vao);gl.drawElements(gl.TRIANGLES,hb.count,gl.UNSIGNED_INT,0);
  }
 },'drones');
 G=true;return G;
}
/* The GL world may arrive after this file: try until it is there. */
const tryGL     =setInterval(()=>{if(glSetup()!==false||G===true){clearInterval(tryGL);}},500);
setTimeout(()=>clearInterval(tryGL),30000);

/* ---- on the map: a mark, a line to the ground, and what it is --------------------------------------------- */
if(typeof appendTacticalEntries==='function'){
 const baseEntries=appendTacticalEntries;
 appendTacticalEntries=function(entries     ){
  baseEntries(entries);
  const D=sim.drones;if(!D||!D.list.length)return;
  /* Ours, always; theirs once one of ours has heard it — a speck is not seen from the map. */
  const show=(d     )=>sim.autoplay||d.team===0||debug||d.heardBy&&sim.time-(d.heardBy[0]??-99)<8;
  for(const d of D.list){
   if(d.state==='GONE'||d.state==='RELOAD'||d.state==='DOWN'||d.x<-20||d.x>sim.map.w+20)continue;
   if(!show(d))continue;
   const K=CinderSim.Simulation.droneModel.kinds[d.kind];
   if(!K||K.own&&!(D.level||D.halters))continue;   // (a kind with a file of its own is marked by that)
   entries.push({depth:project(d.x,d.y,d.z).y+300,draw:()=>{
    const g=sim.heightAt?sim.heightAt(clamp(d.x,0,sim.map.w),clamp(d.y,0,sim.map.h)):0;
    const top=project(d.x,d.y,Math.min(d.z,d.kind==='wing'?60:d.z)),foot=project(d.x,d.y,g);
    const col=d.team?'#b0483ecc':'#3c7fa0cc';
    ctx.save();
    try{
     line(foot,top,col.slice(0,7)+'55',1,[2,3]);
     ctx.fillStyle=col;ctx.beginPath();ctx.arc(top.x,top.y,d.kind==='fpv'?2.4:3.2,0,Math.PI*2);ctx.fill();
     ctx.font='8px monospace';ctx.textAlign='center';ctx.fillStyle=col;
     ctx.fillText(K.short+(d.kind==='wing'?'':' · '+Math.round(d.z-g)+' m')+(d.struck?' · FALLING':d.state==='TERMINAL'?' · DIVING':d.state==='HOVER'?' · OVER TARGET':d.state==='LOST'?' · LINK LOST':''),top.x,top.y-6);
    }finally{ctx.restore();}
   }});
  }
 };
}

/* ---- heard --------------------------------------------------------------------------------------------- */
const AM=window.CinderAmbience,SS=window.CinderSoundscape;
if(AM&&SS&&AM.bed){
 /* Rotors: several props a little apart in speed, so the note beats; blade passing as its harmonics; and the air
    off them as noise. Rendered once as a loop and pitched by speed as it flies. */
 function rotors(sr     ,seed     ,f0     ,props     ,harsh     ,secs     ){
  const n=Math.round(sr*secs),out=new Float32Array(n),r=AM.rngOf(seed);
  for(let p=0;p<props;p++){
   const f=f0*(1+(r()-.5)*.035),ph=r()*6.283;
   for(let i=0;i<n;i++){
    const t=i/sr,a=2*Math.PI*f*t+ph;
    let v=Math.sin(a)+.55*Math.sin(2*a)+.32*Math.sin(3*a)+harsh*(.25*Math.sin(4*a)+.18*Math.sin(5*a)+.12*Math.sin(7*a));
    out[i]+=v*(.8+.2*Math.sin(2*Math.PI*.7*t+p));
   }
  }
  const air=AM.bp(AM.noise(n,r),f0*6,.7,sr);
  for(let i=0;i<n;i++)out[i]=out[i]*.18+air[i]*.5;
  /* A loop with no click at its seam. */
  const fade=Math.round(sr*.2);
  for(let i=0;i<fade;i++){const w=i/fade;out[i]=out[i]*w+out[n-fade+i]*(1-w);}
  return AM.norm(out.subarray(0,n-fade).slice(),.7);
 }
 const VOICE     ={
  isr:{level:66,make:(sr     )=>rotors(sr,11,190,4,.2,1.6),key:'drone-isr'},
  drop:{level:78,make:(sr     )=>rotors(sr,23,118,6,.35,1.8),key:'drone-drop'},
  fpv:{level:90,make:(sr     )=>rotors(sr,37,330,4,1,1.2),key:'drone-fpv'},
  /* (The halter 7.330) four small ducted rotors, heavily loaded: blade-pass near 580 Hz in the hover, harsh (the ducts'
     stators chop each blade's wake), and what is heard of it goes as how hard they are working (d.loud, d.rpm): all but
     nothing as it falls, a shriek for the second it stops itself in */
  halter:{level:86,make:(sr     )=>rotors(sr,53,584,4,1.3,1.4),key:'drone-halter'}
 };
 AM.add(function(L     ){
  const s=window.sim,D=s&&s.drones;
  if(!D||!D.list.length)return;
  for(const d of D.list){
   /* (Its voice 7.333) the halter has a voice of its own (halter-audio.ts: its rotors' model); this loop only without it */
   if(!VOICE[d.kind]&&!(D.level||D.halters))continue;
   const v=d.kind==='halter'&&window.CinderHalterAudio&&window.CinderHalterAudio.on()?null:VOICE[d.kind];
   if(!v||d.state==='GONE'||d.state==='DOWN'||d.state==='RELOAD'){AM.quiet('drone-'+d.id);continue;}
   /* (The halter 7.330) its level by its thrust: sound power as the square of thrust, 20 dB a tenfold */
   /* (Small things in the hand) and one that has lost some of its propellers by those it has left: their powers add, 10 dB a tenfold */
   const lvl=d.kind==='halter'?v.level+20*Math.log10(Math.max(.02,d.loud||0)):d.loud!=null?v.level+10*Math.log10(Math.max(.02,d.loud)):v.level;
   if(d.quiet){AM.quiet('drone-'+d.id);continue;}
   const pl=SS.heard({x:d.x,y:d.y,z:d.z},lvl,.004,d.z);
   if(!pl){AM.quiet('drone-'+d.id);continue;}
   AM.bed('drone-'+d.id,v.make,pl,clamp((d.kind==='fpv'?.75:.5)*pl.audible,0,.9),v.key);
   /* Pitch: the motors working harder, and coming towards the listener raises it. */
   const toward=L?((L.x-d.x)*Math.cos(d.heading||0)+(L.y-d.y)*Math.sin(d.heading||0))/Math.max(1,Math.hypot(L.x-d.x,L.y-d.y)):0;
   const work=d.kind==='halter'?clamp((d.rpm||0)/11690,.3,2.2):d.kind==='fpv'?.9+clamp((d.speed||0)/30,0,1)*.35:d.state==='HOVER'||d.state==='STATION'?1:1.08;
   AM.rate('drone-'+d.id,clamp(work*(1+toward*(d.speed||0)/343),d.kind==='halter'?.3:.6,d.kind==='halter'?2.4:1.8));
  }
 });
}

window.CinderDronesFX={MODELS};
})();
