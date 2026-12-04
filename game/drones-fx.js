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
function box(m     ,cx     ,cy     ,cz     ,sx     ,sy     ,sz     ,rgba     ){
 const hx=sx/2,hy=sy/2,hz=sz/2;
 const F     =[[[1,0,0],[[hx,-hy,-hz],[hx,hy,-hz],[hx,hy,hz],[hx,-hy,hz]]],[[-1,0,0],[[-hx,-hy,hz],[-hx,hy,hz],[-hx,hy,-hz],[-hx,-hy,-hz]]],
  [[0,1,0],[[-hx,hy,-hz],[-hx,hy,hz],[hx,hy,hz],[hx,hy,-hz]]],[[0,-1,0],[[-hx,-hy,hz],[-hx,-hy,-hz],[hx,-hy,-hz],[hx,-hy,hz]]],
  [[0,0,1],[[-hx,-hy,hz],[hx,-hy,hz],[hx,hy,hz],[-hx,hy,hz]]],[[0,0,-1],[[hx,-hy,-hz],[-hx,-hy,-hz],[-hx,hy,-hz],[hx,hy,-hz]]]];
 for(const [n,q] of F){
  const b=m.p.length/3;
  for(const v of q){m.p.push(cx+v[0],cy+v[1],cz+v[2]);m.n.push(n[0],n[1],n[2]);m.c.push(rgba[0],rgba[1],rgba[2],rgba[3]);}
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
 fpv:{spec:{blades:3,R:.09,chord:.016,root:.15,rpm:14000},at:[[.11,.03,.11,1],[.11,.03,-.11,-1],[-.11,.03,.11,-1],[-.11,.03,-.11,1]]}
};
const GREY=[.16,.17,.18,1],DARK=[.08,.08,.09,1],OLIVE=[.27,.3,.22,1],WHITE=[.82,.83,.84,1],TAN=[.55,.5,.4,1];
const MODELS     ={
 isr(){const m=mesh();box(m,0,0,0,.26,.08,.1,GREY);box(m,.03,-.03,0,.05,.04,.05,DARK);
  for(const [x,z] of [[.12,.14],[.12,-.14],[-.12,.14],[-.12,-.14]]){box(m,x/2,0,z/2,Math.abs(x)+.02,.02,.02,DARK);box(m,x,.03,z,.02,.03,.02,DARK);}
  return m;},
 drop(){const m=mesh();box(m,0,0,0,.36,.12,.36,DARK);
  for(let k=0;k<6;k++){const a=k/6*Math.PI*2,x=Math.cos(a)*.52,z=Math.sin(a)*.52;box(m,x/2,0,z/2,Math.max(.03,Math.abs(x)),.03,Math.max(.03,Math.abs(z)),DARK);box(m,x,.045,z,.04,.04,.04,DARK);}
  box(m,0,-.13,.06,.07,.14,.07,OLIVE);box(m,0,-.13,-.06,.07,.14,.07,OLIVE);
  return m;},
 fpv(){const m=mesh();box(m,0,0,0,.18,.04,.18,DARK);
  for(const [x,z] of [[.11,.11],[.11,-.11],[-.11,.11],[-.11,-.11]])box(m,x,.02,z,.025,.02,.025,DARK);
  box(m,.14,-.04,0,.3,.07,.07,OLIVE);box(m,.31,-.04,0,.05,.09,.09,OLIVE);box(m,-.08,.04,0,.05,.05,.04,TAN);
  return m;},
 wing(){const m=mesh();box(m,0,0,0,1.6,.18,.18,WHITE);box(m,.1,.02,0,.36,.04,2.8,WHITE);box(m,-.72,.16,0,.2,.3,.04,WHITE);box(m,-.72,.02,0,.22,.03,.7,WHITE);box(m,.84,0,0,.08,.08,.08,DARK);
  return m;},
 bomb(){const m=mesh();box(m,0,0,0,.14,.06,.06,OLIVE);box(m,-.08,0,0,.04,.08,.08,DARK);return m;}
};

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
 function upload(name     ){
  if(UP[name])return UP[name];
  const md=MODELS[name](),n=md.p.length/3,data=new Float32Array(n*10);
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
 /* A quad leans into where it is going; an FPV dives nose down; a downed one lies on its side. As flown (drone-flight.js):
    nose down to go, banked into the turn — where the flight model has it. */
 function poseOf(d     ,s     ,t        ){
  const down=d.state==='DOWN',terminal=d.state==='TERMINAL',lost=d.state==='LOST';
  const flown=d.pitch!=null&&!down&&!lost;
  const pitch=down?0:flown?d.pitch:d.kind==='wing'?0:terminal?-.7:-clamp((d.speed||0)/30,0,.45);
  const roll=down?1.2:lost?Math.sin(t*9+d.seed)*.6:flown?(d.roll||0)+Math.sin(t*1.7+d.seed)*.02:d.kind==='wing'?.25:Math.sin(t*1.7+d.seed)*.04;
  return frame(d.x,d.y,down?(s.heightAt?s.heightAt(d.x,d.y):0)+.1:d.z,d.heading||0,pitch,roll);
 }
 /* (Through the blades 7.193) the props' smear, in the veil (after the cloud, no depth): each at its hub, about the
    model's up, the hand it turns, at its speed in the hover; a downed one's are still, and drawn as nothing */
 const BAS=new Map();
 GL.scene.add('veil',()=>{
  const s=window.sim,D=s&&s.drones,RL=window.CinderRotorLook,BK=window.CinderBattleAir&&CinderBattleAir.kit;
  if(!D||!D.level||!D.list.length||!RL||!BK)return;
  gl.useProgram(prog.p);I.setCommon(prog,true);
  const t=performance.now()/1000,A=GL.api,tau=A&&A.exposure||RL.STILL,tD=A&&A.dT?A.dT():s.time,pov=window.CinderGL&&CinderGL.pov;
  for(const d of D.list){
   const P=PROPS[d.kind];if(!P||d.state==='GONE'||d.state==='RELOAD'||d.state==='DOWN'||d.x<-120||d.x>s.map.w+120)continue;
   if(pov&&pov.on&&pov.droneId===d.id)continue;
   const M=poseOf(d,s,t),om=P.spec.rpm/60*Math.PI*2;
   for(const [x,y,z,hand] of P.at){
    const dth=om*tau;if(RL.solid(P.spec,dth))continue;
    let B=BAS.get(hand);if(!B){B=RL.basis([1,0,0],[0,hand>0?1:-1,0]);BAS.set(hand,B);}
    const Mp=BK.mul(BK.mul(M,BK.partMatrix([x,y,z],[0,hand>0?1:-1,0],om*tD)),B);
    gl.uniformMatrix4fv(prog.u.uModel,false,Mp);gl.uniform1f(prog.u.uAlpha,1);
    const hm=uploadMesh(RL.mesh(P.spec,dth));gl.bindVertexArray(hm.vao);gl.drawElements(gl.TRIANGLES,hm.count,gl.UNSIGNED_INT,0);
   }
  }
 },'drone props');
 GL.scene.add('opaque',()=>{
  const s=window.sim,D=s&&s.drones;
  if(!D||!D.level||(!D.list.length&&!D.munitions.length))return;
  gl.useProgram(prog.p);I.setCommon(prog,true);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true);
  const t=performance.now()/1000;
  const pov=window.CinderGL&&CinderGL.pov;
  for(const d of D.list){
   if(d.state==='GONE'||d.state==='RELOAD'||d.x<-120||d.x>s.map.w+120)continue;
   /* Not the one whose camera we are looking through. */
   if(pov&&pov.on&&pov.droneId===d.id)continue;
   const h=upload(d.kind==='wing'?'wing':d.kind);
   const M=poseOf(d,s,t);
   gl.uniformMatrix4fv(prog.u.uModel,false,M);gl.uniform1f(prog.u.uAlpha,1);
   gl.bindVertexArray(h.vao);gl.drawElements(gl.TRIANGLES,h.count,gl.UNSIGNED_INT,0);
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
  const D=sim.drones;if(!D||!D.level)return;
  /* Ours, always; theirs once one of ours has heard it — a speck is not seen from the map. */
  const show=(d     )=>sim.autoplay||d.team===0||debug||d.heardBy&&sim.time-(d.heardBy[0]??-99)<8;
  for(const d of D.list){
   if(d.state==='GONE'||d.state==='RELOAD'||d.state==='DOWN'||d.x<-20||d.x>sim.map.w+20)continue;
   if(!show(d))continue;
   const K=CinderSim.Simulation.droneModel.kinds[d.kind];
   entries.push({depth:project(d.x,d.y,d.z).y+300,draw:()=>{
    const g=sim.heightAt?sim.heightAt(clamp(d.x,0,sim.map.w),clamp(d.y,0,sim.map.h)):0;
    const top=project(d.x,d.y,Math.min(d.z,d.kind==='wing'?60:d.z)),foot=project(d.x,d.y,g);
    const col=d.team?'#b0483ecc':'#3c7fa0cc';
    ctx.save();
    try{
     line(foot,top,col.slice(0,7)+'55',1,[2,3]);
     ctx.fillStyle=col;ctx.beginPath();ctx.arc(top.x,top.y,d.kind==='fpv'?2.4:3.2,0,Math.PI*2);ctx.fill();
     ctx.font='8px monospace';ctx.textAlign='center';ctx.fillStyle=col;
     ctx.fillText(K.short+(d.kind==='wing'?'':' · '+Math.round(d.z-g)+' m')+(d.state==='TERMINAL'?' · DIVING':d.state==='HOVER'?' · OVER TARGET':d.state==='LOST'?' · LINK LOST':''),top.x,top.y-6);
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
  fpv:{level:90,make:(sr     )=>rotors(sr,37,330,4,1,1.2),key:'drone-fpv'}
 };
 AM.add(function(L     ){
  const s=window.sim,D=s&&s.drones;
  if(!D||!D.level)return;
  for(const d of D.list){
   const v=VOICE[d.kind];
   if(!v||d.state==='GONE'||d.state==='DOWN'||d.state==='RELOAD'){AM.quiet('drone-'+d.id);continue;}
   const pl=SS.heard({x:d.x,y:d.y,z:d.z},v.level,.004,d.z);
   if(!pl){AM.quiet('drone-'+d.id);continue;}
   AM.bed('drone-'+d.id,v.make,pl,clamp((d.kind==='fpv'?.75:.5)*pl.audible,0,.9),v.key);
   /* Pitch: the motors working harder, and coming towards the listener raises it. */
   const toward=L?((L.x-d.x)*Math.cos(d.heading||0)+(L.y-d.y)*Math.sin(d.heading||0))/Math.max(1,Math.hypot(L.x-d.x,L.y-d.y)):0;
   const work=d.kind==='fpv'?.9+clamp((d.speed||0)/30,0,1)*.35:d.state==='HOVER'||d.state==='STATION'?1:1.08;
   AM.rate('drone-'+d.id,clamp(work*(1+toward*(d.speed||0)/343),.6,1.8));
  }
 });
}

window.CinderDronesFX={MODELS};
})();
