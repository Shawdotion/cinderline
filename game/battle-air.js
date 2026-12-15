/* GENERATED from src/battle-air.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hunters 4.2 — aircraft in the battle, seen as aircraft.

   The battle has had aircraft in it for a long while — the ground-attack pass (fire-support.js, ordnance.js),
   the recovery helicopter that goes in for a starred man (extraction.js), the casualty helicopter after the
   fight (aftermath.js), the transports that drop the paratroopers (paratroopers.js) — and they were drawn as
   grey boxes and lines on the map's overlay, which a man's eyes (pov.js) do not see at all. So from the
   ground, the jet that bombed the tree line in front of you was not there.

   They are drawn now with the air viewer's own models (air-models.js) — the fuselage, the wings, the fin,
   the canopy, the rotor turning — in the battle's own 3D world, at their own height and attitude: a jet
   diving on its target and pulling out, a helicopter in the hover with its rotor a blur, seen from the map
   and from the ground. And when a pass is called, the air viewer opens in its small window and films it:
   the aircraft over the fight, rolling in, the stores coming off and the pull-out (air-scenes.js) — the same
   film the war's aircraft have, for the battle's (PASS FILMS on the air viewer's bar turns it off).

   Presentation only. Nothing here changes the battle. */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderGL||!CinderGL.scene||!CinderGL.internal||!window.CinderAirModels)return;
const GL=CinderGL,I=GL.internal,gl=I.gl,C=I.core,AM=window.CinderAirModels;

const VS=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aC;
uniform mat4 uMVP,uModel;
out vec3 vPos;out vec3 vN;out vec4 vC;out vec3 vM;
void main(){vec4 w=uModel*vec4(aP,1.);vPos=w.xyz;vN=mat3(uModel)*aN;vC=aC;vM=aP;gl_Position=uMVP*w;}`;
const FS=`#version 300 es
precision highp float;
in vec3 vPos;in vec3 vN;in vec4 vC;in vec3 vM;
uniform float uAlpha;
/* (Face on) the cockpit opened for a camera inside it: the body's skin inside this box of the model's own frame is not
   drawn (the box's w is 1 while it is on), so the camera on the panel sees the pilot, his seat and the tub round him */
uniform vec4 uCut0,uCut1;
/* (Inside) 1 while a craft's inside is drawn in its own light (GL.craft, its frame's out false) */
uniform float uInside;
/* (The face 7.365) glass seen from inside it (a camera in the cockpit): above 0, the share of its tint that is kept */
uniform float uGlass;
${C.LIGHT_GLSL}
${C.PROBE_GLSL||'vec4 probeTrace(vec3 X,vec3 r){return vec4(0.);}'}
out vec4 outColor;
void main(){
 if(uCut0.w>.5&&all(greaterThan(vM,uCut0.xyz))&&all(lessThan(vM,uCut1.xyz)))discard;
 vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
 /* The map view's fixed sun (gl-world.js SUN), a sky light from above and a little bounce from below. */
 float sun=max(dot(n,normalize(vec3(-.67,-.08,.72))),0.);
 float shade=.5+.42*sun+.12*clamp(n.z,0.,1.);
 /* (Inside) a cabin has no such sun: each of its faces is lit by how it is turned to the cabin's own light from above and
    below (the world's hemisphere, lookIrrOne), where before every face took a level face's light and the fixed sun's
    shading, which left its walls with half of it */
 if(uInside>.5){gLookE=lookIrrOne(n,0.);shade=1.;}
 /* (The face 7.365) GLASS FROM INSIDE. A sheet of acrylic lets through nearly all the light that meets it squarely and
    throws back more the flatter it is met (Fresnel; Schlick's form of it, 4% square on, for each of its two faces). What
    it throws back at an eye inside a bubble is what lies along the mirrored ray, across the cockpit and out through the
    far side: the sky, and where that ray runs at the sun, the sun (a sharp glint, and a wide faint one off the scratches
    every canopy has). So the glass is clear in front of the lens and bright where it curves away overhead. */
 if(uGlass>0.){
  vec3 v=normalize(uHaze.xyz-vPos);float c=abs(dot(n,v)),f=.04+.96*pow(1.-c,5.),F=2.*f/(1.+f);
  vec3 r=reflect(-v,n);float mu=max(dot(r,uLookSun.xyz),0.),g=uLook.w>0.?pow(mu,220.)+.12*pow(mu,18.):0.;
  /* (In his hands 7.370) and before the ray leaves her, what it meets crossing her cockpit (the probe, gl-core.ts
     PROBE_GLSL): him, his helmet and his hands, her panel and the light of its displays; the sun is behind those */
  /* (each of the sheet's two faces gives back its share: the far one from 9 mm further out, an image a little apart
     from the first, the ghost every canopy has) */
  vec4 pm=.5*(probeTrace(vPos,r)+probeTrace(vPos-n*.009,r));g*=1.-pm.a;
  vec3 back=mix(mix(uSky,vec3(1.),clamp(g,0.,1.)),pm.rgb,pm.a),tint=haze(finish(vC.rgb*shade,sceneLux(vPos,n,0.)),vPos);
  float at=uGlass*vC.a,ar=clamp(F*.6+g,0.,1.),a=at+ar*(1.-at);
  outColor=vec4((tint*at+back*ar*(1.-at))/max(a,1e-4),a*uAlpha);
  return;
 }
 outColor=vec4(haze(finish(vC.rgb*shade,sceneLux(vPos,n,0.)),vPos),vC.a*uAlpha);
}`;
let prog     =null;
try{prog=C.program(gl,VS,FS,'aircraft');}catch(e){console.warn('Cinderline: aircraft shader unavailable.',e);return;}

/* ---- meshes, uploaded once each ---------------------------------------------------------------------- */
const UP=new WeakMap();
function upload(mesh     ){
 let h=UP.get(mesh);if(h)return h;
 const n=mesh.p.length/3,data=new Float32Array(n*10);
 for(let i=0;i<n;i++){const o=i*10;data[o]=mesh.p[i*3];data[o+1]=mesh.p[i*3+1];data[o+2]=mesh.p[i*3+2];data[o+3]=mesh.n[i*3];data[o+4]=mesh.n[i*3+1];data[o+5]=mesh.n[i*3+2];
  data[o+6]=mesh.c[i*4];data[o+7]=mesh.c[i*4+1];data[o+8]=mesh.c[i*4+2];data[o+9]=mesh.c[i*4+3];}
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);
 const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,40,0);
 gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,40,12);
 gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.FLOAT,false,40,24);
 const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(mesh.i),gl.STATIC_DRAW);
 gl.bindVertexArray(null);
 h={vao,count:mesh.i.length,ball:ballOf(mesh)};UP.set(mesh,h);return h;
}
/* (In his hands 7.370) a mesh's ball: the middle of its box and the radius that holds every point, in its own frame */
function ballOf(mesh     ){
 const p=mesh.p,n=p.length/3;if(!n)return null;
 let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
 for(let i=0;i<n;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z;}
 const cx=(x0+x1)/2,cy=(y0+y1)/2,cz=(z0+z1)/2;let r2=0;
 for(let i=0;i<n;i++){const dx=p[i*3]-cx,dy=p[i*3+1]-cy,dz=p[i*3+2]-cz,d=dx*dx+dy*dy+dz*dz;if(d>r2)r2=d;}
 return[cx,cy,cz,Math.sqrt(r2)];
}
const MODELS     ={};
/* (On the scope, S3) A jet's drawing, the right way round. air-models.js builds a model with x forward, y up and z to its
   right, and the air viewer draws it so. The battle's ground is x east, y south, z up, and frame() below sends the model's
   z to r0 = (sin yaw, -cos yaw), which is the port side (heading east, r0 points north): so every jet in the battle was
   drawn as its own mirror image. A symmetrical jet shows nothing of it; the A-10 did: its GAU-8, built "out of the nose a
   little left of the middle", came out of it a little to starboard, and its nose leg, set to starboard to make room for
   the gun, stood to port (the airframe, airframe.ts, keeps the gun on the port side, where it is). The battle's copy of
   each jet is turned over side for side once, when it is first made: every point and every normal has its z negated, so
   that z is to port as frame() draws it, and every triangle is wound the other way so that its front is still its front.
   A moving part keeps its hinge's axis: the canopy and the gear turn about the side axis, the same either way, and the
   pilot's head about the up axis, which face-cam.js already turns in the battle's own sense. What reads a part's place
   reads it turned over too (noseWheel: the A-10's nose wheel now stands where the battle has it, to starboard). Only the
   jets: a helicopter of air-models.js is drawn only far off, by river-fx.js's own shape near.
   (Which side 7.238) Every model of air-models.js now, not the jets alone. The four helicopters it builds fly the battle's
   attack passes, and the transports and the Stork fly over it, and all of them had been drawn as their own mirror images:
   what is built to starboard drawn to port, every rotor and propeller turning the other way from its build, and the
   Stork's dome against its radar (the battle sets it to the beam, which turns clockwise seen from above; mirrored, the
   drawing turned anticlockwise). Their turning parts keep the senses they are built with, as a handed model's do; a jet's
   hinges stay as they were, for its pilot's head turns in the battle's own sense (face-cam.js). */
function overSide(md     ){
 /* (The 172, piece 2b) and any model that says it is handed (built with z to starboard, as c172-model.ts builds the
    Cessna): every part's hinge too, since its surfaces, legs and blades turn about axes that are not all the side axis.
    Turned over, a turn about the axis a by an angle is a turn about (-ax, -ay, az) by the same angle (the mirror's turn is
    the reverse turn about the mirrored axis), so its parts are given that axis and keep their angles' senses.
    (Which side 7.238) every model is turned over; all but a jet's hinges with it */
 if(!md)return md;
 if(md.handed||md.kind!=='jet')for(const q of md.parts||[])if(Array.isArray(q.axis))q.axis=[-q.axis[0],-q.axis[1],q.axis[2]];
 const done=new Set();
 const flip=(m     )=>{
  if(!m||done.has(m))return;done.add(m);
  for(let k=2;k<m.p.length;k+=3)m.p[k]=-m.p[k];
  for(let k=2;k<m.n.length;k+=3)m.n[k]=-m.n[k];
  for(let k=0;k+2<m.i.length;k+=3){const a=m.i[k+1];m.i[k+1]=m.i[k+2];m.i[k+2]=a;}
 };
 const neg=(v     )=>{if(Array.isArray(v)&&v.length>=3&&typeof v[2]==='number')v[2]=-v[2];};
 flip(md.body);
 for(const q of md.parts||[]){flip(q.mesh);neg(q.pivot);neg(q.offset);}
 neg(md.nozzle);neg(md.cockpit);
 for(const e of md.engines||[])neg(e);
 for(const w of md.wingtips||[])neg(w);
 md.overSide=true;
 return md;
}
function model(name     ){return MODELS[name]||(MODELS[name]=overSide((AM.MODELS[name]||AM.MODELS.viper)()));}
/* (Brought down 7.363) a transport's wreck after its fire: the model's own copy under soot. A kerosene fire's soot over
   alloy leaves a tenth to a fifth of the paint's light (EST, by eye), the lower parts, nearest the fire, the darker */
function burntOf(name     ){
 const key=name+':burnt';if(MODELS[key])return MODELS[key];
 const md=model(name),seen=new Map();
 const soot=(m     )=>{if(!m||!m.c)return m;let o=seen.get(m);if(o)return o;
  o=Object.assign({},m,{c:m.c.slice()});
  for(let k=0,v=0;k<o.c.length;k+=4,v+=3){const up=Math.max(0,Math.min(1,(m.p[v+1]+2)/6)),f=.1+.1*up;o.c[k]=o.c[k]*f+.02;o.c[k+1]=o.c[k+1]*f+.018;o.c[k+2]=o.c[k+2]*f+.016;}
  seen.set(m,o);return o;};
 return MODELS[key]=Object.assign({},md,{body:soot(md.body),parts:md.parts.map((q     )=>Object.assign({},q,{mesh:soot(q.mesh)}))});
}
/* (Brought down 7.363) A structure broken off in a crash (wings-struck.ts crash: what the blow broke, by the strength
   rules), lying beside the hull: its parts as they hung, a fin laid over onto its side about its root, a wing or a tail
   half turned a little on the ground, each set down so its lowest point is on the ground where the hull's belly is, and
   out from the hull by its side until it clears it. The frame (in the model's own) once a model and piece. Presentation:
   where a piece comes to rest is not reckoned, and the hull is drawn whole. */
const PIECES                 =new Map();
function pieceOf(name     ,md     ,part     ,pieces     ){
 const hang=part.on||part.follows;if(!hang)return null;
 for(const pc of pieces){
  if(pc.ids.indexOf(hang)<0)continue;
  const key=name+'|'+pc.kind+'|'+pc.side+'|'+pc.ids.join(',');let P=PIECES.get(key);
  if(!P){P=pieceFrame(name,md,pc);PIECES.set(key,P);}
  return P;
 }
 return null;
}
function pieceFrame(name     ,md     ,pc     ){
 const pts          =[];
 for(const q of md.parts){const h=q.on||q.follows;if(!h||pc.ids.indexOf(h)<0||q.blades||q.disc)continue;const p=q.mesh&&q.mesh.p,pv=q.pivot||[0,0,0];if(!p)continue;for(let k=0;k<p.length;k+=3)pts.push(p[k]+pv[0],p[k+1]+pv[1],p[k+2]+pv[2]);}
 if(!pts.length)return partMatrix([0,0,0],[0,1,0],0);
 const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(let k=0;k<pts.length;k+=3)for(let j=0;j<3;j++){const v=pts[k+j];if(v<lo[j])lo[j]=v;if(v>hi[j])hi[j]=v;}
 const c=[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,(lo[2]+hi[2])/2],fin=pc.kind==='fin';
 /* (the drawn frame: x forward, y up, z to port) a piece of the left side lies to port, the fin laid over to port */
 const sz=fin||pc.side<0?1:-1,axis=fin?[1,0,0]:[0,1,0],ang=fin?Math.PI/2:(pc.kind==='wing'?.16:.3)*sz,piv=fin?[c[0],lo[1],0]:c;
 const R=mul(partMatrix(piv,axis,ang),partMatrix([-piv[0],-piv[1],-piv[2]],[0,1,0],0));
 let ly=Infinity,zin=sz>0?Infinity:-Infinity;
 for(let k=0;k<pts.length;k+=3){const x=pts[k],y=pts[k+1],z=pts[k+2],Y=R[1]*x+R[5]*y+R[9]*z+R[13],Z=R[2]*x+R[6]*y+R[10]*z+R[14];if(Y<ly)ly=Y;if(sz>0?Z<zin:Z>zin)zin=Z;}
 const half=halfOf(name),out=sz>0?Math.max(.4,half+.5-zin):-Math.max(.4,half+.5+zin);
 return mul(partMatrix([0,lowOf(name)-ly,out],[0,1,0],0),R);
}
/* the half breadth of a model's hull (its body's widest) */
const HALF     ={};
function halfOf(name     ){
 if(HALF[name]!=null)return HALF[name];
 const p=model(name).body&&model(name).body.p;let h=0;
 if(p)for(let k=2;k<p.length;k+=3)if(Math.abs(p[k])>h)h=Math.abs(p[k]);
 return HALF[name]=h||2;
}
/* the lowest point of a model's own shape (its belly: not its legs, its blades or what opens), in its frame */
const LOW     ={};
function lowOf(name     ){
 if(LOW[name]!=null)return LOW[name];
 let lo=Infinity;
 for(const q of model(name).parts||[]){if(q.gear||q.blades||q.disc||q.opens||q.shows||q.rotor||q.feather!=null)continue;const p=q.mesh&&q.mesh.p;if(!p)continue;for(let k=1;k<p.length;k+=3)if(p[k]<lo)lo=p[k];}
 return LOW[name]=Number.isFinite(lo)?lo:-2;
}

/* ---- matrices: the model's frame (x forward, y up, z to port: its copy turned over, overSide) into the battle's (x, y on
   the ground, z up). r0 = (sin yaw, -cos yaw) is the left of a heading in a ground of x east and y south. -- */
function frame(x     ,y     ,z     ,yaw     ,pitch     ,roll     ,scale     ){
 const s=scale||1,cp=Math.cos(pitch),f=[Math.cos(yaw)*cp,Math.sin(yaw)*cp,Math.sin(pitch)];
 const r0=[Math.sin(yaw),-Math.cos(yaw),0];
 const u0=[r0[1]*f[2]-r0[2]*f[1],r0[2]*f[0]-r0[0]*f[2],r0[0]*f[1]-r0[1]*f[0]];
 const cr=Math.cos(roll||0),sr=Math.sin(roll||0);
 const r=[r0[0]*cr-u0[0]*sr,r0[1]*cr-u0[1]*sr,r0[2]*cr-u0[2]*sr],u=[u0[0]*cr+r0[0]*sr,u0[1]*cr+r0[1]*sr,u0[2]*cr+r0[2]*sr];
 const m=new Float32Array(16);
 m[0]=f[0]*s;m[1]=f[1]*s;m[2]=f[2]*s;m[4]=u[0]*s;m[5]=u[1]*s;m[6]=u[2]*s;m[8]=r[0]*s;m[9]=r[1]*s;m[10]=r[2]*s;m[12]=x;m[13]=y;m[14]=z;m[15]=1;
 return m;
}
function mul(a     ,b     ){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;}
/* A part: turned about its axis at its pivot, in the model's own frame. */
function partMatrix(pivot     ,axis     ,ang     ){
 const [x,y,z]=axis,c=Math.cos(ang),s=Math.sin(ang),k=1-c,m=new Float32Array(16);
 m[0]=k*x*x+c;m[1]=k*x*y+s*z;m[2]=k*x*z-s*y;m[4]=k*x*y-s*z;m[5]=k*y*y+c;m[6]=k*y*z+s*x;m[8]=k*x*z+s*y;m[9]=k*y*z-s*x;m[10]=k*z*z+c;
 m[12]=pivot[0];m[13]=pivot[1];m[14]=pivot[2];m[15]=1;return m;
}
function draw(h     ,M     ,alpha     ){
 if(CULL&&h.ball&&!CULL.sees(h.ball,M))return;
 gl.uniformMatrix4fv(prog.u.uModel,false,M);gl.uniform1f(prog.u.uAlpha,alpha==null?1:alpha);
 gl.bindVertexArray(h.vao);gl.drawElements(gl.TRIANGLES,h.count,gl.UNSIGNED_INT,0);
}
/* ---- (the cable 7.24) her tail hook --------------------------------------------------------------------- */
/* A tail hook is a steel bar hinged under the rear fuselage, with a shoe on its end. Let down, it trails on the runway
   behind the main wheels, held there by its own damper, and the shoe runs under the arresting cable and takes it. The
   battle says where the shoe is on the ground and how long the bar is (CinderFlight.GEAR[model].hook: `aft` metres
   behind her own point, along her heading; `len` metres), and that fixes the hinge: it is where a bar that long,
   from that point on the runway, meets her belly as she stands on her wheels. So the hinge is found from the model's
   own belly and not written down a second time.

   The belly at a station: the lowest point of the body's skin over the centre line there (each triangle that lies
   over the line, and its height at it). Null where there is no body over it. */
function bellyAt(md     ,x     ){
 const p=md.body.p,ix=md.body.i,Z=.02;let low=Infinity;
 for(let t=0;t<ix.length;t+=3){
  const a=ix[t]*3,b=ix[t+1]*3,c=ix[t+2]*3,ax=p[a]-x,az=p[a+2]-Z,bx=p[b]-x,bz=p[b+2]-Z,cx=p[c]-x,cz=p[c+2]-Z;
  const d=(bx-ax)*(cz-az)-(cx-ax)*(bz-az);if(Math.abs(d)<1e-10)continue;
  const wa=(bx*cz-cx*bz)/d,wb=(cx*az-ax*cz)/d,wc=1-wa-wb;
  if(wa<-1e-6||wb<-1e-6||wc<-1e-6)continue;
  const yy=wa*p[a+1]+wb*p[b+1]+wc*p[c+1];if(yy<low)low=yy;
 }
 return low<Infinity?low:null;
}
/* The shoe's middle rides this far off the runway: the height the pendant is held at on its discs (airbase-fx.js
   CABLE.up), which is what it is there to get under. */
const SHOE=.08;
/* A type's hook, made once: the bar and its shoe as a part (along the model's own aft, to be turned down about the
   hinge), the hinge in the model's frame, and the angle below her own line that the bar hangs at when its shoe is on
   the runway and she stands level, which is the angle it hangs at in the air too. */
const HOOKS     ={};
function hookOf(name     ,md     ,K     ){
 const key=name+'/'+K.aft+'/'+K.len;let H=HOOKS[key];if(H)return H;
 const gh=md.gearH||2,len=K.len;let hx=-K.aft+len*.5,hy=-.3;
 /* (the bar's reach along her depends on how far the belly is above the runway where the hinge is, and that on where
    the hinge is: a few turns settle it. A bar too short to reach the runway from the belly is hinged a fifth of its
    length ahead of the shoe's place, and hangs short of the runway.) */
 for(let i=0;i<6;i++){const b=bellyAt(md,hx);if(b!=null)hy=b;const drop=gh+hy-SHOE;hx=-K.aft+Math.sqrt(Math.max(len*len-drop*drop,len*len*.04));}
 const m=new AM.Mesh(),bar=AM.hex('#2c2f32'),shoe=AM.hex('#4d5155');
 m.cyl([0,0,0],[-len+.2,0,0],.045,.04,bar,8,true);
 m.cyl([-len+.2,0,0],[-len-.06,0,0],.055,.075,shoe,8,true);
 m.box([-len+.03,-.07,0],[.09,.035,.05],shoe);
 return HOOKS[key]={mesh:m,hx,hy,len,rest:Math.atan2(gh+hy-SHOE,hx+K.aft)};
}
function hookSpec(p     ){
 const FL=window.CinderFlight,G=FL&&FL.GEAR&&FL.GEAR[p.model],K=G&&G.hook;
 return K&&K.aft>0&&K.len>0&&Number.isFinite(K.aft+K.len)?K:null;
}
/* Where the bar is, on an aircraft whose matrix is M (unscaled) over ground at height g: let down as far as `down`
   says (0 to 1) toward the angle it hangs at, or as far as the runway lets it, whichever is the less. It is a rigid
   bar on a hinge and is drawn as one: with the hinge h metres over the shoe's height, the shoe is on the ground
   where the bar's length reaches it, and as her nose goes up and the hinge comes down the bar lies flatter and the
   shoe trails further behind her. (The bar's far end is the hinge less len (cos a, sin a) in her own frame, so its
   height in the world is the hinge's less len (M2 cos a + M6 sin a), M2 and M6 being how much her own forward and
   her own up each point upward: one equation in the angle.) Into POSE: the angle, the shoe's place, and whether it is
   on the ground. */
const POSE={ang:0,on:false,x:0,y:0,z:0};
function hookPose(H     ,M     ,g     ,down     ){
 const zh=M[14]+M[2]*H.hx+M[6]*H.hy,R=Math.hypot(M[2],M[6]),q=(zh-g-SHOE)/H.len;
 let ang=H.rest*down,on=false;
 if(R>1e-6&&q<R){const a=Math.atan2(M[6],M[2])-Math.acos(Math.max(-1,q/R));if(a<ang){ang=Math.max(0,a);on=true;}}
 const X=H.hx-H.len*Math.cos(ang),Y=H.hy-H.len*Math.sin(ang);
 POSE.ang=ang;POSE.on=on;POSE.x=M[0]*X+M[4]*Y+M[12];POSE.y=M[1]*X+M[5]*Y+M[13];POSE.z=M[2]*X+M[6]*Y+M[14];
 return POSE;
}
/* Drawn on the aircraft p whose matrix is M, at (x, y) heading yaw; p.hook is how far it is let down. Nothing for a
   type that carries none. (Drawn larger as a speck far off, it is left hanging: nobody can see which.) */
function hook(p     ,name     ,md     ,M     ,x     ,y     ,yaw     ,scale     ,alpha     ){
 const K=hookSpec(p);if(!K)return;
 const H=hookOf(name,md,K),down=Math.min(1,p.hook);
 const ang=scale&&scale!==1?H.rest*down:hookPose(H,M,ground(x-Math.cos(yaw)*K.aft,y-Math.sin(yaw)*K.aft),down).ang;
 draw(upload(H.mesh),mul(M,partMatrix([H.hx,H.hy,0],[0,0,1],ang)),alpha);
}
/* Where her hook's shoe is drawn at this moment, if it is on the runway ({x, y, z}; null in the air, or with no hook
   down): what holds the gear's pendant, so where airbase-fx.js draws the pendant's middle. As the scene below poses
   her. */
function hookShoe(p     ){
 if(!p||!(p.hook>0)||!p.fm||p.fm.owner!==p||!Number.isFinite(p.x))return null;
 const K=hookSpec(p);if(!K)return null;
 const TW=window.CinderTween,name=attackModel(p);
 const x=TW?TW.x(p):p.x,y=TW?TW.y(p):p.y,z=TW&&TW.z(p)!=null?TW.z(p):p.z,a=(TW?TW.angle(p):p.angle)||0;
 const P=hookPose(hookOf(name,model(name),K),frame(x,y,z,a,p.pitch||0,-(p.roll||0),1),ground(x-Math.cos(a)*K.aft,y-Math.sin(a)*K.aft),Math.min(1,p.hook));
 return P.on?P:null;
}
/* Where her nose wheel stands on the ground as she is drawn at this moment ({x, y}, a shared object; null for
   anything but a jet the forces fly, on her wheels, whose model has a nose leg): what a towbar's head is clamped to,
   so where airbase-fx.js draws that end of the bar. It is the model's own leg (its part 'gearN', the pivot's station
   along her and across her), posed as the scene below poses her; the degree her nose stands up at on her wheels
   moves the wheel under 4 cm and is left out. */
const NOSE={x:0,y:0};
function noseWheel(p     ){
 if(!p||!p.fm||p.fm.owner!==p||!Number.isFinite(p.x)||!Number.isFinite(p.y)||!(p.gear>.5))return null;
 const leg=model(attackModel(p)).parts.find((q     )=>q.gear&&q.name==='gearN');if(!leg)return null;
 const TW=window.CinderTween,x=TW?TW.x(p):p.x,y=TW?TW.y(p):p.y,a=(TW?TW.angle(p):p.angle)||0,c=Math.cos(a),s=Math.sin(a);
 /* (frame() above: her own x is forward, her own z the side (sin a, -cos a)) */
 NOSE.x=x+c*leg.pivot[0]+s*leg.pivot[2];NOSE.y=y+s*leg.pivot[0]-c*leg.pivot[2];
 return NOSE;
}

/* ---- (Through the blades 7.193) the turning parts, as rotor-look.ts draws them ---------------------------------------- */
/* A part that turns (a rotor, a tail rotor, a propeller: it carries its facts, part.look) at this moment: its speed (rad/s)
   and its angle. A propeller flown by Wings turns as its shaft does (opts.prop: ang, rpm); a rotor or a transport's
   propeller at its speed at full, by the share opts.rotor gives (30 is full, as every caller has passed it; a hit
   helicopter's 6), at the angle the battle's drawn time has turned it to. Null for a part that does not turn. */
const SPIN={om:0,ang:0};
function spinOf(part     ,opts     ){
 const L=part.look;if(!L)return null;
 /* (Brought down 7.363) an aircraft of several engines turns each propeller as its own shaft does (opts.props, by the
    part's engine: ang, rpm) */
 if(part.blades){const pr=part.eng&&opts.props?opts.props[part.eng]:opts.prop;SPIN.om=pr?(pr.rpm||0)/60*Math.PI*2:0;SPIN.ang=pr?pr.ang||0:0;return SPIN;}
 const share=opts.rotor==null?1:opts.rotor/30,A=GL.api;
 SPIN.om=(L.rpm||0)/60*Math.PI*2*share;SPIN.ang=(A&&A.dT?A.dT():performance.now()/1000)*SPIN.om;
 return SPIN;
}
/* the battle's time this picture stands for (gl-world.ts) */
function tauNow(){const A=GL.api,RL=window.CinderRotorLook;return A&&A.exposure||(RL?RL.STILL:1/60);}
/* seen whole (rotor-look.ts solid): drawn as the solid part it is, in the solid pass */
function seenWhole(part     ,om        ){const RL=window.CinderRotorLook;return !RL||RL.solid(part.look,om*tauNow());}
/* rotor-look.ts's frame into the part's: blade 0 along the part's own (look.e, turned over side for side with a model that
   is: overSide), the axis its own */
function basisOf(md     ,part     ){
 if(part._rlB)return part._rlB;
 const e=(part.look.e||[0,1,0]).slice();if(md.overSide&&(md.handed||md.kind!=='jet'))e[2]=-e[2];   // (Which side 7.238) every model turned over with its hinges
 return part._rlB=window.CinderRotorLook.basis(e,part.axis);
}
/* Every turning part of an aircraft too fast to be seen whole, its blades' smear over this picture: drawn in the veil
   (the 'veil' pass below, or a craft's own frame: opts.side 'veil'). */
function blurs(md     ,M     ,opts     ,k        ){
 const RL=window.CinderRotorLook;if(!RL)return;
 const tau=tauNow();
 for(const part of md.parts){
  if(!part.look||!shown(part,opts))continue;
  const sp=spinOf(part,opts);if(!sp||!sp.om)continue;
  const d=sp.om*tau;if(RL.solid(part.look,d))continue;
  draw(upload(RL.mesh(part.look,d)),mul(mul(M,partMatrix(part.pivot,part.axis,sp.ang)),basisOf(md,part)),k);
 }
}
/* (Brought down 7.363) a part drawn only as its aircraft is now: a propeller's running blades or its feathered ones
   (part.feather, by opts.props[part.eng].feathered), a door's opening or its static lines (part.shows: opts.open's share
   past a half), and nothing that hangs on a part broken off the body (part.on or part.follows; with no body here, a
   battle drawn from another core, the battle's list of them: opts.gone) */
function shown(part     ,opts     ){
 if(part.feather!=null){const pr=part.eng&&opts.props?opts.props[part.eng]:null;if(!!(pr&&pr.feathered)!==part.feather)return false;}
 if(part.shows&&!(opts.open&&opts.open[part.shows]>.5))return false;
 const hang=part.on||part.follows;
 if(hang){const WB=opts.body,WG=WB&&window.CinderWings;
  if(WB&&WB.gone&&WG&&WG.isGone?WG.isGone(WB,hang):!!(opts.gone&&opts.gone.indexOf(hang)>=0))return false;}
 return true;
}
/* (Brought down 7.363) a transport's propellers: each one's angle turned on by its own shaft's speed (the battle's look)
   over the page's own frames, as planes-page.ts turns the 172's; by the aircraft's id, so that a battle drawn from another
   core (whose records are new each step) keeps them turning */
const PROPA                 =new Map();
function propsOf(p     ){
 const L=p.look,now=performance.now();let r=PROPA.get(p.id);
 if(!r){r={last:now,at:{}};PROPA.set(p.id,r);if(PROPA.size>48){const k0=PROPA.keys().next().value;if(k0!=null)PROPA.delete(k0);}}
 const dtf=Math.min(.1,(now-r.last)/1000);r.last=now;
 for(const id in L.props){const q=L.props[id],o=r.at[id]||(r.at[id]={ang:0,rpm:0,feathered:false});o.ang=(o.ang+(q.w||0)*dtf)%(Math.PI*2);o.rpm=q.rpm;o.feathered=q.feathered;}
 return r.at;
}
/* set while the 'veil' pass runs: what each item draws then is its blur alone */
let VEILP=false;

/* One aircraft: its body, its moving parts, its rotor turning (a blur, fast). */
function aircraft(name     ,x     ,y     ,z     ,yaw     ,pitch     ,roll     ,opts     ){
 opts=opts||{};
 const md=opts.burnt?burntOf(name):model(name),M=frame(x,y,z,yaw,pitch,roll,opts.scale),k=opts.alpha==null?1:opts.alpha;
 /* (Through the blades 7.193) in the veil, its turning parts' smear and nothing else */
 if(VEILP||opts.side==='veil'){blurs(md,M,opts,k);return;}
 /* (Face on) a cut in her body round the cockpit, for a camera inside it (opts.cut: [x0,y0,z0, x1,y1,z1] in her frame) */
 const cut     =opts.cut&&prog.u.uCut0;
 if(cut){gl.uniform4f(prog.u.uCut0,opts.cut[0],opts.cut[1],opts.cut[2],1);gl.uniform4f(prog.u.uCut1,opts.cut[3],opts.cut[4],opts.cut[5],1);}
 /* (The panel 7.149) a body seen from its own seat is drawn in parts (opts.side): 'outside' its skin and every part not of
    its cabin, 'inside' its cabin's parts alone (the lining, the floor, the seats), lit as the cabin is lit, 'glass' its
    glass alone, last of all; a cabin part that stands in for what the seat's own drawing has in detail (part.inside
    'simple': the plain panel and yokes) is left out of all three. With no side given everything is drawn, the glass last. */
 const side=opts.side;
 if(side!=='inside'&&side!=='glass')draw(upload(md.body),M,k);
 if(cut)gl.uniform4f(prog.u.uCut0,0,0,0,0);
 const t=performance.now()/1000;
 /* (the cable 7.24) her hook, when the battle has it down (opts.hook: her record) */
 if(opts.hook)hook(opts.hook,name,md,M,x,y,yaw,opts.scale,k);
 /* (The 172, piece 2b) a body flown by Wings (opts.body) moves its own parts: each surface as far as the body's surface
    stands (W.deflectionOf on the part it follows), its legs by what is left of the gear's travel (opts.gear, 1 down and
    locked, 0 up), its blades where its shaft has turned them (opts.prop: ang, rpm), and the blur of its disc as thick as
    the blades are too fast to follow. */
 const WB=opts.body,WG=WB&&window.CinderWings,gear=opts.gear;
 /* (The panel) the glass after every other part, so whatever is behind it shows through it from the seat */
 const glassLast=!side&&md.parts.some((q     )=>q.glass);
 for(let pass=0;pass<(glassLast?2:1);pass++)for(const part of md.parts){
  if(glassLast&&!!part.glass!==(pass===1))continue;
  if(side&&(part.inside==='simple'||(side==='glass'?!part.glass:side==='outside'?(!!part.inside||!!part.glass):part.inside!==true)))continue;
  if(part.pilot&&(opts.empty||opts.noPilot))continue;
  /* (On her rails 7.269) a round on a rail only while one is on it (opts.rails: her base's record, airbase.ts) */
  if(part.rail!=null&&opts.rails&&!opts.rails[part.rail])continue;
  /* (Breaking point 7.198) a part of the drawing whose flying part has broken off the body is not drawn; (Brought down
     7.363) nor one that hangs on it, a propeller not turning that way, a door's opening while it is shut (shown) */
  /* (Brought down 7.363) a structure broken off in a crash (opts.pieces), drawn where it lies beside the hull */
  const pc=opts.pieces?pieceOf(name,md,part,opts.pieces):null;
  if(!pc&&!shown(part,opts))continue;
  const Mx=pc?mul(M,pc):M;
  /* (The panel) a part its owner poses this picture (opts.pose: its matrix in the model's frame, or null to leave it) */
  if(opts.pose&&part.posed){const Pm=opts.pose(part);if(Pm){draw(upload(part.mesh),mul(Mx,Pm),k);if(part.frame)draw(upload(part.frame),mul(Mx,Pm),k);continue;}}
  /* (Eyes out) gear up is put away behind its doors: not drawn swung out under the belly */
  if(part.gear&&opts.gearUp)continue;
  if(part.gear&&gear!=null&&gear<.01)continue;
  if(part.foldAng!=null||part.follows||part.blades||part.disc||part.opens){
   let ang=0,a=k;
   /* ((Brought down 7.363) with no body here, the deflections the battle wrote for it: opts.defl, by part) */
   if(part.follows)ang=WG?part.sense*WG.deflectionOf(WB,part.follows):part.sense*(opts.defl&&opts.defl[part.follows]||0);
   /* (Brought down 7.363) a door, a ramp, an air deflector: as far open as opts.open's share of it */
   else if(part.opens)ang=(opts.open&&opts.open[part.opens]||0)*part.openAng;
   else if(part.foldAng!=null)ang=(1-(gear==null?(opts.gearUp?0:1):gear))*part.foldAng;
   /* (Through the blades 7.193) the blades where the shaft has turned them, while they are seen whole; faster, their smear
      is the veil's (blurs). (Inside) A disc of its own stood for the blur, faded in from 300 to 1,200 rpm: retired. */
   else if(part.blades){const sp=spinOf(part,opts);ang=sp?sp.ang:(opts.prop?opts.prop.ang:0);if(sp&&!seenWhole(part,sp.om))continue;}
   else continue;
   draw(upload(part.mesh),mul(Mx,partMatrix(part.pivot,part.axis,ang)),part.glass?a*.6:a);
   continue;
  }
  /* (Face on) her canopy gone (jettisoned: opts.canopy false), or flying off her (opts.canopy a matrix of its own) */
  /* ((In his hands 7.370) and its frame with it: air-models.ts canopy) */
  if(part.name==='canopy'&&opts.canopy!=null){if(opts.canopy){const Mc=mul(Mx,opts.canopy(part));draw(upload(part.mesh),Mc,k*.6);if(part.frame)draw(upload(part.frame),Mc,k);}continue;}
  /* (a model with a stowed hook of its own is not shown that one as well) */
  if(part.hook&&opts.hook)continue;
  let ang=0;
  /* (Through the blades 7.193) a rotor or a propeller as a solid part only while it is seen whole; faster, its smear is the
     veil's (blurs). Until now its blades were drawn at 45 % at whatever angle the picture caught them, over a 12 % disc
     of a transport's own, written into the depth. */
  if(part.rotor){const sp=part.look?spinOf(part,opts):null;if(sp&&!seenWhole(part,sp.om))continue;ang=sp?sp.ang:t*(part.name==='tailrotor'?60:(opts.rotor==null?28:opts.rotor));}
  /* (On station) the radar's dome at the radar's own angle from the nose, clockwise seen from above */
  else if(part.dome)ang=-(opts.dome||0);
  else if(part.gear)ang=(opts.gearUp?1:0)*Math.PI/2*(part.fold||1);
  /* (Face on) the pilot's head and shoulders turned on his look (pilot-look.ts), seen from outside */
  else if(part.pilot&&opts.headYaw)ang=opts.headYaw;
  let Mp=mul(Mx,partMatrix(part.pivot,part.axis,ang));
  /* (Face on) a part's mesh set off from its hinge (the fighters' canopy, hinged at its back and reaching forward over the
     pilot): until now the offset was left out, and the canopy was drawn 1.4 m aft of the seat with the pilot's helmet
     through its nose */
  if(part.offset)Mp=mul(Mp,partMatrix(part.offset,[0,1,0],0));
  /* (The face 7.365) her glass for a camera inside her (opts.glassIn): by the shader's law for it, and writing no depth, so
     the cockpit drawn after it is not cut by a pane beside the lens */
  /* (In his hands 7.370) for her cockpit's probe (gl-world.ts probeDraw) her glass is left out: it is what will give back
     what the probe sees. Her canopy's frame stays */
  if(part.glass&&GL.probing){if(part.frame)draw(upload(part.frame),Mp,k);continue;}
  if(part.glass&&opts.glassIn!=null&&prog.u.uGlass){
   gl.uniform1f(prog.u.uGlass,opts.glassIn);gl.depthMask(false);
   draw(upload(part.mesh),Mp,k);
   gl.depthMask(true);gl.uniform1f(prog.u.uGlass,0);
   if(part.frame)draw(upload(part.frame),Mp,k);
   continue;
  }
  draw(upload(part.mesh),Mp,k*(part.glass?.6:1));
  /* (In his hands 7.370) the frame the glass is held in (air-models.ts canopy), solid */
  if(part.frame)draw(upload(part.frame),Mp,k);
 }
}

/* (In hot 7.12) An aircraft of parts (rotors.ts) far off, past where river-fx.js draws it (2 km from an eye): the same
   shape river-fx.js builds it from, uploaded once a kind, with its rotor's disc, at the pose the cabin draws it in
   (cabin.ts pose: the flown attitude when the forces fly it). river-fx.js's frame: x forward, y to starboard, z up,
   turned through a point 2 m up. */
const ROTMESH     ={};
function rotorMeshes(h     ){
 const kind=h.kind;if(ROTMESH[kind]!==undefined)return ROTMESH[kind];
 const RF=window.CinderRiverFX,A=GL.api;
 if(!RF||!RF.meshOf||!A){ROTMESH[kind]=null;return null;}
 const pack=(T     )=>{const body     ={p:[],n:[],c:[],i:[]};
  for(const t of T){
   const [a,b,c,col,,,nn]=t,rgba=C.unpack(col),k=body.p.length/3;
   for(const v of [a,b,c]){body.p.push(v[0],v[1],v[2]);body.n.push(nn[0],nn[1],nn[2]);body.c.push(rgba[0],rgba[1],rgba[2],1);}
   body.i.push(k,k+1,k+2);
  }
  return body;};
 /* (Through the blades 7.193) the blades are rotor-look.ts's, drawn in the veil (farBlur), where a disc of one grey stood.
    (The conversion 7.196) a tilt-rotor's nacelles a mesh of their own, given from their pivot (river-fx.ts nacelleMesh),
    turned as they stand (nacDraw) */
 const nac=h.type&&h.type.nacelle&&RF.nacelleMesh?pack(RF.nacelleMesh(h.type,A)):null;
 return ROTMESH[kind]={body:pack(RF.meshOf(kind,A)),nac};
}
/* (The conversion 7.196) the turn about the nacelles' pivot (its y axis) that stands a tilt-rotor's nacelles, and its
   discs, as the battle has them: up turned forward by d (river-fx.ts nacTurn) */
function nacMatrix(h     ){const RF=window.CinderRiverFX,N=h.type.nacelle;return partMatrix([N.pivot[0],0,N.pivot[1]],[0,1,0],RF&&RF.nacTurn?RF.nacTurn(h):0);}
function nacDraw(h     ,Ms     ,M     ,k        ){if(Ms.nac)draw(upload(Ms.nac),mul(M,nacMatrix(h)),k);}
/* (Through the blades 7.193) Its main rotors' smear (rotor-look.ts), far off: each at its hub, turned to its phase, the
   hand its type turns it, at the battle's speed for it. (A tail rotor 3 or 4 m across is a pixel at two kilometres and
   is left out.) The frame M is river-fx.js's (x forward, y to starboard, z up), as rotorMatrix makes it. */
function farBlur(h     ,Q     ,M     ,k        ){
 const RL=window.CinderRotorLook;if(!RL||h.bladesGone)return;
 const spin=sim.rotorSpin?sim.rotorSpin(h):1,tau=tauNow();
 for(const ro of RL.rotorsOf(h.type)){
  if(ro.tail)continue;
  const d=ro.hand*ro.rpm/60*Math.PI*2*spin*tau;
  if(RL.solid(ro.look,d))continue;
  /* (The conversion 7.196: a tilt-rotor's disc on its hub as its nacelle stands, its axis turned with it) */
  const Mh=h.type.nacelle?mul(mul(M,nacMatrix(h)),partMatrix([ro.hub[0]-h.type.nacelle.pivot[0],ro.hub[1],ro.hub[2]-h.type.nacelle.pivot[1]],[0,0,1],ro.hand*(Q.rotorPhase||0)))
   :mul(M,partMatrix(ro.hub,[0,0,1],ro.hand*(Q.rotorPhase||0)));
  draw(upload(RL.mesh(ro.look,d)),Mh,k);
 }
}
function rotorMatrix(P     ,scale     ){
 const s=scale||1,rw=(v     )=>{const y1=v[1]*P.cr+v[2]*P.sr,z1=-v[1]*P.sr+v[2]*P.cr,x2=v[0]*P.cp-z1*P.sp,z2=v[0]*P.sp+z1*P.cp;return[x2*P.ca-y1*P.sa,x2*P.sa+y1*P.ca,z2];};
 const f=rw([1,0,0]),r=rw([0,1,0]),u=rw([0,0,1]),m=new Float32Array(16);
 m[0]=f[0]*s;m[1]=f[1]*s;m[2]=f[2]*s;m[4]=r[0]*s;m[5]=r[1]*s;m[6]=r[2]*s;m[8]=u[0]*s;m[9]=u[1]*s;m[10]=u[2]*s;
 m[12]=P.x-u[0]*2*s;m[13]=P.y-u[1]*2*s;m[14]=P.base+2-u[2]*2*s;m[15]=1;
 return m;
}

/* ---- what is in the air over the battle ----------------------------------------------------------------- */
function ground(x     ,y     ){return sim.heightAt?sim.heightAt(Math.max(0,Math.min(sim.map.w,x)),Math.max(0,Math.min(sim.map.h,y))):0;}
function attackModel(p     ){
 if(p.model)return p.model;
 const helo=/helo|apache|hind/.test(p.airType||'');
 if(helo)return p.team?'hind':'apache';
 return p.team?'rook':'hog';
}
/* Each item: where it is (x, y, z, its middle), how big (m, nose to tail or across its rotor), and how to draw it at a
   scale and an alpha (the speck below); `ground` asks the ground's haze rather than the air's. */
function scene(){
 if(!sim)return;
 const list=[],TW=window.CinderTween,hide=GL.shot&&GL.shot.hide;
 /* Ground-attack passes: diving on the target until the release, then pulling up and away. (In hot 7.12) A jet flown
    by the forces on it is drawn where the draw tween has it between the steps, with the heading, the nose and the bank
    the forces give it: frame() below puts the port wing down for a positive roll (r0 is the port side in the battle's
    x east, y south), flight.ts and the eye the starboard, so its bank is handed over turned round. Wherever it is: on
    its wheel nine kilometres out it is still in the sky. (The airbase 7.23) Her wheels are where the battle has them
    (p.gear: 1 down, 0 up, and on the way between: they are drawn down while more than half down), and a jet standing
    with nobody in her (p.empty) is drawn with her seat empty. (The cable 7.24) And her tail hook, while the battle has
    it down (p.hook, 0 to 1), if her type carries one. */
 for(const p of sim.aircraft||[]){
  if(p===hide||!Number.isFinite(p.x))continue;
  const m=attackModel(p);
  const helo=/apache|hind|hawk|hip/.test(m);
  /* (Face on) the camera on her panel is inside her (face-cam.js): her body cut open round the cockpit, her pilot and his
     seat drawn close instead of the figure under her canopy, her canopy where it is; seen from outside, near, her pilot's
     head turned on his look */
  /* (The face 7.365) near an eye among the men her pilot is the battle's man, sat in her seat (face-cam.ts near, drawPilot,
     seatOutside): her model's own figure of balls and boxes is left out, and her canopy is where the battle has it */
  const FC=window.CinderFaceCam,io=FC&&GL.shot&&GL.shot.inside===p?FC.jetInside(p):null,nr=!io&&FC&&FC.near&&FC.near(p)?FC.jetOutside(p):null,hy=!io&&!nr&&FC?FC.headYaw(p):0;
  /* (far off, her canopy still goes when the battle throws it: ejection.ts canopyState) */
  const EJ=window.CinderEject,cg=!io&&!nr&&EJ&&p.eject&&EJ.canopyState(sim,p,TW&&TW.valid?TW.time:sim.time)?false:undefined;
  const inside=io?{cut:io.cut,noPilot:true,canopy:io.canopy,glassIn:io.glassIn}:nr?{noPilot:true,canopy:nr.canopy}:{headYaw:hy,canopy:cg};
  if(p.fm&&p.fm.owner===p){
   const x=TW?TW.x(p):p.x,y=TW?TW.y(p):p.y,z=TW&&TW.z(p)!=null?TW.z(p):p.z,a=TW?TW.angle(p):p.angle;
   list.push({x,y,z,span:17,veil:true,craft:p,draw:(s     ,k     )=>aircraft(m,x,y,z,a||0,p.pitch||0,-(p.roll||0),{gearUp:!(p.gear>.5),empty:!!p.empty,hook:p.hook>0?p:null,rotor:helo?30:0,scale:s,alpha:k,rails:p.base?p.base.rails:null,...inside})});
   /* (In his hands 7.370) the cockpit is placed in the list by its own middle (io.at): her datum is behind a camera at his
      eyes, and a thing behind the camera is not drawn */
   if(io)list.push({x:io.at?io.at[0]:x,y:io.at?io.at[1]:y,z:io.at?io.at[2]:z,span:4,craft:p,draw:()=>io.draw(KIT)});
   else if(nr)list.push({x,y,z,span:4,draw:()=>nr.draw(KIT)});
   continue;
  }
  if(p.x<-1200||p.x>sim.map.w+1200)continue;
  const pitch=p.released||p.aborted?(helo?.05:.32):-(p.dive||0),z=p.z||120;
  list.push({x:p.x,y:p.y,z,span:17,veil:true,craft:p,draw:(s     ,k     )=>aircraft(m,p.x,p.y,z,p.angle||0,pitch,p.released?.25:0,{gearUp:true,rotor:helo?30:0,scale:s,alpha:k,...inside})});
  if(io)list.push({x:io.at?io.at[0]:p.x,y:io.at?io.at[1]:p.y,z:io.at?io.at[2]:z,span:4,craft:p,draw:()=>io.draw(KIT)});
  else if(nr)list.push({x:p.x,y:p.y,z,span:4,draw:()=>nr.draw(KIT)});
 }
 /* (Face on) a helicopter with the camera in it: river-fx.js draws its hull from inside (river-cabin.js inside()), and its
    cockpit and its two pilots are drawn here */
 {const FC=window.CinderFaceCam,h=GL.shot&&GL.shot.inside;
  if(FC&&h&&sim.rotors&&sim.rotors.includes(h))list.push({x:h.x,y:h.y,z:(sim.rotorBase?sim.rotorBase(h):0)+2,span:4,draw:()=>FC.rotorInside(h,KIT)});}
 /* (One fleet 7.194) The recovery helicopter, the casualty helicopter after the fight and the outbreak's aircraft were drawn
    here from the air viewer's 'hawk' model when the mission flew a point of its own; every one of them is now one of
    sim.rotors, drawn by river-fx.js as every aircraft of parts is. */
 /* The transports over the drop. (Brought down 7.363) drawn as the Stork they fly as (stork-model.ts, in their side's
    paint), about the point the body's figures are reckoned from, which the battle writes on the record each step
    (paratroopers.ts lookOf); at the attitude they fly, the bank turned over for the frame (its roll is to port, the
    body's to starboard: as the 172 and the jets are drawn); their surfaces as the body has them, each propeller where its
    own shaft has turned it, their doors, ramp and static lines as the loadmasters have them, nothing broken off them. (One
    with no look, flown along its line, about its own middle.) They were drawn from sim.airborneStatus(), which counts
    every man in the battle to say how many are in the air; the aircraft are on the drop's own record. */
 const AB=sim.airborne;
 for(const p of AB&&AB.aircraft||[]){
  if(!Number.isFinite(p.x)||p.x<-600||p.x>sim.map.w+600)continue;
  const L=p.look,ox=L?L.ox:p.x,oy=L?L.oy:p.y,oz=L?L.oz:(p.z||180),props=L?propsOf(p):null,body=p.w?p.w.b:null;
  list.push({x:p.x,y:p.y,z:p.z||180,span:42,veil:true,draw:(s     ,k     )=>aircraft(p.team?'stork-owl':'stork',ox,oy,oz,p.angle||0,p.pitch||0,-(p.roll||0),{scale:s||1,gearUp:true,alpha:k,body,defl:L&&L.defl,props,open:L&&L.open,gone:L&&L.gone})});
 }
 /* (Brought down 7.363) one brought down, where it struck (wings-struck.ts crash): on its belly along the way it was going,
    what broke off it gone, its blades still, under the soot of its fire (its fuel's fire and column are river-fx.ts's) */
 for(const r of AB&&AB.wrecks||[]){
  const nm=r.team?'stork-owl':'stork',z=r.z-lowOf(nm);
  list.push({x:r.x,y:r.y,z,span:42,veil:true,draw:(s     ,k     )=>aircraft(nm,r.x,r.y,z,r.angle||0,0,0,{scale:s||1,gearUp:true,alpha:k,props:r.props,gone:r.gone,pieces:r.pieces,burnt:true})});
 }
 /* (On station 7.96) a radar aircraft on station (aew.ts): flown by its forces, drawn as it flies, its dome where its
    radar points; at the bank it flies turned over for the frame, as the transports are (its roll is to port, the body's to
    starboard: before 2026-12-14 it was passed as the body has it, and banked out of every turn it flew) */
 for(const w of sim.aew||[]){
  const p=w&&w.p;if(!p||w.gone||!Number.isFinite(p.x))continue;
  /* (Aboard the Stork 7.104) not the one the eye is in: that one is drawn in its own frame (aew-cabin.ts) */
  if(GL.craft&&GL.craft.hides&&GL.craft.hides(w))continue;
  list.push({x:p.x,y:p.y,z:p.z,span:40,veil:true,draw:(s     ,k     )=>aircraft('aew',p.x,p.y,p.z,p.angle||0,p.pitch||0,-(p.roll||0),{scale:s||1,gearUp:true,alpha:k,dome:p.dome||0})});
 }
 /* (The 172, 7.148) the aeroplanes of Wings flown in the battle by their own men (planes.ts): each where its body is
    between the steps (planes-page.ts drawn), its surfaces as its body has them, its legs by what is left of the gear's
    travel, its blades where its shaft has turned them. The model's own seated figure is never drawn: the man in its seat is
    the battle's own, drawn as the battle draws its men (planes-page.ts) */
 {const PG=window.CinderPlanesPage;
  if(PG)for(const r of sim.planes||[]){
   if(r.gone)continue;
   /* (The panel 7.149) not the one the eye sits in: that one is drawn in its own frame (c172-cockpit.ts) */
   if(GL.craft&&GL.craft.hides&&GL.craft.hides(r))continue;
   const Q=PG.drawn(sim,r);if(!Q||!Number.isFinite(Q.x))continue;
   /* (The race) a type whose seat the battle does not draw (the Spitfire) shows its model's own pilot */
   const own=String(r.mark).indexOf('c172')===0;
   list.push({x:Q.x,y:Q.y,z:Q.z,span:11,veil:true,draw:(s     ,k     )=>aircraft(r.model,Q.x,Q.y,Q.z,Q.angle,Q.pitch,Q.roll,{scale:s||1,alpha:k,body:r.b,gear:Q.gear,prop:{ang:Q.prop,rpm:Q.rpm},noPilot:own})});
  }}
 /* (In hot 7.12) the aircraft of parts beyond river-fx.js's two kilometres from an eye: at the ground's own haze, so that
    one going out past two kilometres fades on as it was fading, rather than going */
 const P=I.POV,RF=window.CinderRiverFX,cab=GL.cabin;
 if(P.on&&RF&&RF.poseOf){
  const e=I.RT&&I.RT.eye||P.eye;
  for(const h of sim.rotors||[]){
   if(h.state==='GONE'||h.state==='WAITING'||h===hide||cab&&cab.inside&&cab.inside(h))continue;
   if(Math.hypot(h.x-e.x,h.y-e.y)<=2000)continue;
   const Ms=rotorMeshes(h);if(!Ms)continue;
   const Q=RF.wreckPose?RF.wreckPose(h,RF.poseOf(h)):RF.poseOf(h);
   list.push({x:Q.x,y:Q.y,z:Q.base+2,span:2*h.type.rotorR,ground:true,veil:true,draw:(s     ,k     )=>{const M=rotorMatrix(Q,s);if(VEILP)farBlur(h,Q,M,k);else{draw(upload(Ms.body),M,k);nacDraw(h,Ms,M,k);}}});
  }
 }
 return list;
}
/* The air's own extinction for an aircraft against the sky (per km, EST: Koschmieder's beta = 3.912 / the visibility,
   25 km on a clear day, 5 in rain, 3 in snow, 2.5 in a storm, about 200 m in fog). The ground's haze (gl-world.js povSky) is thicker on
   purpose: it fades the world out before the far plane at 2.6 km. Nothing in the sky needs that, and through it a jet on
   its wheel three kilometres up would be the sky's own colour. Never more than the ground's (in fog, the fog). */
const AIR_EXT     ={CLEAR:.16,RAIN:.8,SNOWFALL:1.3,STORM:1.6,FOG:18};
function airHaze(P     ){const b=(AIR_EXT[sim.weather]??AIR_EXT.CLEAR)/1000;return Math.min(P.haze||b,b);}
/* The pass's own depth for something past the far plane: the camera's matrix with its depth row made again round the
   aircraft (near and far either side of it), so that it is not clipped; drawn at the depth range's far end, it is behind
   everything the world draws and shows only where the sky does (gl.depthRange(1,1)). The world's own far plane and its
   precision are untouched. A perspective matrix's depth row is A times its w row plus B (povMatrix). */
function beyond(M     ,d     ,r     ){
 const n=Math.max(1,d-r),f=d+r,A=(f+n)/(f-n),B=-2*f*n/(f-n),o=new Float32Array(M);
 o[2]=A*M[3];o[6]=A*M[7];o[10]=A*M[11];o[14]=A*M[15]+B;return o;
}
/* On the map (gl-core.js cameraMatrix, a parallel view), an aircraft high or far enough to fall outside its depth range
   is the nearest thing at its place on the screen (height brings a thing toward the map's eye): its depth squeezed to
   the front, its own parts still in order. */
function infront(M     ,z0     ){const o=new Float32Array(M),k=.05;o[2]*=k;o[6]*=k;o[10]*=k;o[14]=o[14]*k-z0*k-.99;return o;}
/* The aircraft, each at its camera's depth and size (below); (Through the blades 7.193) in the 'veil' pass, after the cloud
   and writing no depth, the smear of their turning parts (VEILP: each item's own blur, those that have one). */
/* (The face 7.365) what other files hang in this pass: each is called with the list and adds its own items (ejection-fx.ts:
   a seat in the air, an empty one falling, a canopy thrown off), drawn with this pass's kit as the aircraft are */
const EXTRA       =[];
function pass(veil         ){
 const list     =scene()||[];
 if(sim)for(const f of EXTRA){try{f(list,KIT);}catch(e){console.warn('Cinderline: the air\'s pass',e);}}
 if(!list.length)return;
 gl.useProgram(prog.p);I.setCommon(prog,true);if(prog.u.uInside)gl.uniform1f(prog.u.uInside,0);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(!veil);
 VEILP=veil;
 try{passItems(list);}finally{VEILP=false;}
}
function passItems(list     ){
 const P=I.POV,M=I.MVP,RT=I.RT,e=RT&&RT.eye||P.eye,far=P.far||2600,hz=prog.u.uHaze,uM=prog.u.uMVP;
 const focal=RT?RT.focal:P.focalPx||1,air=airHaze(P);
 for(const it of list){
  let mvp=null,back=false,s=1,k=1;
  if(P.on){
   const d=Math.hypot(it.x-e.x,it.y-e.y,it.z-e.z);
   if(d>25000)continue;
   /* (the clip is by the view's depth, w = the matrix's w row: an aircraft off the axis is nearer in depth than in
      distance, d cos(off), and a depth row made round its distance put it in front of its own near plane: past 2.5 km
      only those within a few degrees of the middle of the screen were drawn) */
   const w=M[3]*it.x+M[7]*it.y+M[11]*it.z+M[15];
   /* (In his hands 7.370) left out only when the whole of it is behind the eye: an A-10's middle is behind a camera at
      her pilot's eyes, and her canopy, its frame and its glass all round him were left out with it */
   if(w<=-it.span)continue;
   if(hz)gl.uniform4f(hz,e.x,e.y,e.z,it.ground?P.haze:air);
   if(w>far-60){mvp=beyond(M,w,it.span*2+20);back=true;}
   /* a speck: under two and a half pixels across, drawn two and a half wide and as much fainter (the eye sees a jet
      the screen's pixels are too coarse for; its darkness spread over a pixel) */
   const px=it.span*focal/Math.max(1,d);
   if(px<2.5){s=2.5/Math.max(.05,px);k=Math.max(.3,px/2.5);}
  }else{
   const cx=M[0]*it.x+M[4]*it.y+M[8]*it.z+M[12],cy=M[1]*it.x+M[5]*it.y+M[9]*it.z+M[13],cz=M[2]*it.x+M[6]*it.y+M[10]*it.z+M[14];
   if(Math.abs(cx)>1.3||Math.abs(cy)>1.3)continue;
   if(Math.abs(cz)>.97)mvp=infront(M,cz);
  }
  if(VEILP&&!it.veil)continue;
  if(mvp)gl.uniformMatrix4fv(uM,false,mvp);
  if(back)gl.depthRange(1,1);
  try{it.draw(s,k);}
  finally{if(mvp)gl.uniformMatrix4fv(uM,false,M);if(back)gl.depthRange(0,1);}
 }
}
/* (In his hands 7.370) her, and her cockpit with her pilot in it, for her cockpit's probe (gl-world.ts probeDraw, while
   GL.probing): at full size, and none left out for lying behind the probe's middle (each of its six lenses clips her
   for itself) */
/* (her list is made once for the probe's six faces: scene() goes over every aircraft in the battle, and nothing moves
   between one face and the next) */
const PRB     ={spec:null,c:null,list:null};
/* (In his hands 7.370) each of the probe's faces draws only what lies in it. A mesh whose ball is wholly outside one of
   the face's six planes (taken from its matrix, Gribb and Hartmann's way) would be clipped whole, and one wholly farther
   off than REACH is never looked at (gl-core.ts probeTrace stops its ray 2.91 m from the probe, 97% of its far plane,
   gl-world.ts PROBE.far); neither is drawn. The probe is the same to the bit for 70% fewer calls (402 to 122, an A-10's
   cockpit). probeCull=false draws everything, for the comparison. */
let CULL     =null;
const REACH=5;
function cullOf(m     ,at     ){
 const P       =[];
 for(const [sg,i] of [[1,0],[-1,0],[1,1],[-1,1],[1,2],[-1,2]]){
  const a=m[3]+sg*m[i],b=m[7]+sg*m[4+i],c=m[11]+sg*m[8+i],d=m[15]+sg*m[12+i],l=Math.hypot(a,b,c)||1;P.push([a/l,b/l,c/l,d/l]);}
 return{sees(B     ,M     ){
  const x=M[0]*B[0]+M[4]*B[1]+M[8]*B[2]+M[12],y=M[1]*B[0]+M[5]*B[1]+M[9]*B[2]+M[13],z=M[2]*B[0]+M[6]*B[1]+M[10]*B[2]+M[14];
  const k=Math.sqrt(Math.max(M[0]*M[0]+M[1]*M[1]+M[2]*M[2],M[4]*M[4]+M[5]*M[5]+M[6]*M[6],M[8]*M[8]+M[9]*M[9]+M[10]*M[10])),r=B[3]*k;
  for(const p of P)if(p[0]*x+p[1]*y+p[2]*z+p[3]<-r)return false;
  return!(at&&Math.hypot(x-at[0],y-at[1],z-at[2])-r>REACH);}};
}
function probePass(c     ){
 if(!GL.probing||PRB.spec!==GL.probing||PRB.c!==c){PRB.spec=GL.probing;PRB.c=c;PRB.list=(scene()||[]).filter((it     )=>it.craft===c);}
 const list=PRB.list;
 if(!list.length)return;
 gl.useProgram(prog.p);I.setCommon(prog,true);if(prog.u.uInside)gl.uniform1f(prog.u.uInside,0);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true);
 CULL=API.probeCull!==false?cullOf(I.MVP,GL.probing&&GL.probing.at):null;
 try{for(const it of list)it.draw(1,1);}finally{CULL=null;}
}
GL.scene.add('opaque',()=>pass(false),'aircraft');
GL.scene.add('veil',()=>pass(true),'aircraft blades');

/* ---- the pass, filmed ------------------------------------------------------------------------------------- */
let films=(()=>{try{return localStorage.getItem('cinderline.passFilms')!=='off';}catch(e){return true;}})();
const seen=new WeakSet();let lastSim     =null;
function minutesOf(s     ){return s.timeOfDay==='night'?60:s.timeOfDay==='dusk'?19*60+30:s.timeOfDay==='dawn'?5*60+50:12*60;}
function weatherOf(s     ){return({RAIN:'RAIN',STORM:'STORM',FOG:'FOG',SNOWFALL:'OVERCAST'}       )[s.weather]||'CLEAR';}
setInterval(()=>{
 const AV=window.CinderAirView;
 if(!AV||!window.sim||!sim.aircraft)return;
 if(sim!==lastSim){lastSim=sim;}
 for(const p of sim.aircraft){
  if(seen.has(p))continue;
  seen.add(p);
  if(!films||sim.result)continue;
  /* (In hot 7.12) a pass flown by the forces on it is shown from the battle itself, as its pilot sees it, in the sight's
     window (sight-view.js) when it dives: the staged film is not opened for it while those windows are on (the window
     has the film a click away, FILM) */
  if(p.fm&&p.fm.owner===p&&window.CinderSightView&&CinderSightView.on&&CinderSightView.takes(p))continue;
  /* (Overhead 7.29) nor ever, of itself, for a jet flown by its forces: the staged film is the same pass every time, and
     this one is the battle's own, flying over the site in the battle's own picture (the sight window watches it from the
     ground, EYES); the film stays a click away there (FILM) */
  if(p.fm&&p.fm.owner===p)continue;
  /* Not over the top of a film the player is watching, and not one for every pass of a busy afternoon. */
  if(AV.isOpen&&AV.isOpen()&&!(AV.film()&&AV.film().ended))continue;
  if(window.CinderWarUI&&CinderWarUI.isOpen&&CinderWarUI.isOpen())continue;
  film(p);
 }
},500);
/* The staged film of a pass (air-scenes.js), in the air viewer's small window. */
function film(p     ){
 const AV=window.CinderAirView;if(!AV||!p||!window.sim)return false;
 const m=attackModel(p),helo=/apache|hind/.test(m);
 const mission=sim.support&&sim.support[p.team]?sim.support[p.team].missions.find((x     )=>x.id===p.mission):null;
 const call=(window.CinderSim&&CinderSim.Simulation.supportAssets.air.call)||'TALON';
 AV.demo({type:helo?'helo':'attack',model:m,team:p.team||0,name:p.callsign||(p.team?'Their aircraft':call.charAt(0)+call.slice(1).toLowerCase()+' 1-1'),
  from:'station',minutes:minutesOf(sim),weather:weatherOf(sim),firstPass:1,passEvery:60,
  mission:{kind:'cas',place:mission&&sim.gridOf?'grid '+sim.gridOf(mission.aim):'the fight'},battle:true},
  {mode:'mini',hold:false,autoClose:true});
 return true;
}
/* (the cable 7.24: hookShoe for whoever draws what the hook holds and noseWheel for whoever draws what is made fast to
   her nose leg; hookOf and bellyAt for a probe or a whiteboard, a type's hinge and the angle its hook hangs at) */
/* (Face on) what face-cam.js draws the cockpit with: this pass's own meshes and matrices */
/* (Aboard the Stork 7.104) an aircraft drawn by this pass's program inside another pass (gl-world.js craftPass, a body's
   own frame), at x, y, z of that pass's coordinates, with its matrix and its light as that pass has them */
function drawIn(name     ,x     ,y     ,z     ,yaw     ,pitch     ,roll     ,opts     ){
 gl.useProgram(prog.p);I.setCommon(prog,true);
 /* (Inside) in a craft's frame that asks for it (faces: the 172's), its inside in the cabin's own light, its faces lit as
    they are turned (its out pass as the world); the other cabins keep the map view's shading until each is looked at */
 if(prog.u.uInside){const c=I.RT&&I.RT.craft;gl.uniform1f(prog.u.uInside,c&&!c.out&&c.faces?1:0);}
 /* (Through the blades 7.193) opts.side 'veil': its turning parts' smear, over what is drawn, writing no depth */
 const veil=!!opts&&opts.side==='veil';
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(!veil);
 try{aircraft(name,x,y,z,yaw,pitch,roll,opts);}finally{if(veil)gl.depthMask(true);}
}
const KIT={upload,draw,mul,partMatrix,frame};
const API     =window.CinderBattleAir={probeCull:true,probePass,film,hookShoe,noseWheel,kit:KIT,extra:EXTRA,model,drawIn,modelOf:attackModel,hookOf:(name     ,K     )=>hookOf(name,model(name),K),bellyAt:(name     ,x     )=>bellyAt(model(name),x),
 get films(){return films;},set films(v){films=!!v;try{localStorage.setItem('cinderline.passFilms',films?'on':'off');}catch(e){}}};
})();
