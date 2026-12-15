/* GENERATED from src/air-view.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Air & Home Front 4.1 — the air viewer.

   A window onto one aircraft: a mini window in the corner, or the whole screen. What it shows is what the
   war says that aircraft is doing (war-air.js), filmed: the pilot walking round it with a torch before
   dawn, the crew chief on the intercom lead, the engine spooling up and the heat coming off the pipe, the
   controls checked one by one while somebody watches each surface move, the chocks pulled, the taxi, the
   pins pulled at the end of the runway, the take-off — or on a carrier, the yellow shirts walking it onto
   the catapult, the blast deflector coming up behind it, the shooter's signal and the stroke; the flight out
   over the real ground of the war; the passes over the fight; the way home, the approach with the lights
   in the rain, the touchdown or the wire, and the turn-round. A helicopter is started, lifted and flown
   the same way.

   The war goes at the film's pace while it is watched: when the film has shown everything about the
   aircraft's present state it asks the war to move on to the next (`hold`), so nothing is skipped and
   nothing is invented — a sortie that is scrubbed on the ground for the weather ends on the ground. Left
   to run beside it (`hold: false`), the film follows the war and cuts ahead when it falls behind.

   This file is the camera, the lights, the sky, the weather, the ground and the sound; what each part of a
   sortie looks like — who stands where and does what — is air-scenes.js. Combat radio comes from war-air.js.
   Presentation only: it reads the war and never writes to it (the only thing it asks is that the war's
   clock be moved on, through the war screen, which is the player's own control). */
(function(root){
'use strict';
if(typeof document==='undefined')return;
const AM=root.CinderAirModels;
if(!AM)return;
const AV     =root.CinderAirView={};
/* (Same keys 7.295) F takes over, everywhere (keys.ts). A film with something in it to take (the hose's helicopter, a
   fighter in the fight) answers F here: f(film, go) -> whether it has one to take or give back now, and with go, does it.
   Where no film has one, F is the viewer's full screen as before; a film in full screen that has one keeps F, held or
   not. The films kept P as well. */
const TAKERS       =[];
AV.onTake=(f     )=>{if(typeof f==='function'&&!TAKERS.includes(f))TAKERS.push(f);};
function taker(film     )     {
 if(!film)return null;
 for(const f of TAKERS){try{if(f(film,false))return f;}catch(e){console.warn('Cinderline: F in the air viewer',e);}}
 return null;
}
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v)),lerp=(a     ,b     ,t     )=>a+(b-a)*t,smooth=(t     )=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const TAU=Math.PI*2,DEG=Math.PI/180;
AV.util={clamp,lerp,smooth,TAU,DEG};

/* ==== numbers ============================================================================================ */

const v3={
 add:(a     ,b     )=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a     ,b     )=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul:(a     ,k     )=>[a[0]*k,a[1]*k,a[2]*k],
 dot:(a     ,b     )=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a     ,b     )=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 len:(a     )=>Math.hypot(a[0],a[1],a[2]),norm:(a     )=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];},
 lerp:(a     ,b     ,t     )=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],
 dist:(a     ,b     )=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
};
/* 3×3 rotations, row-major. Model frame: x forward, y up, z right. */
const m3={
 mul(a     ,b     ){const o=new Array(9);for(let r=0;r<3;r++)for(let c=0;c<3;c++)o[r*3+c]=a[r*3]*b[c]+a[r*3+1]*b[3+c]+a[r*3+2]*b[6+c];return o;},
 ry(t     ){const c=Math.cos(t),s=Math.sin(t);return[c,0,s,0,1,0,-s,0,c];},
 rz(t     ){const c=Math.cos(t),s=Math.sin(t);return[c,-s,0,s,c,0,0,0,1];},
 rx(t     ){const c=Math.cos(t),s=Math.sin(t);return[1,0,0,0,c,-s,0,s,c];},
 axis(a     ,t     ){const c=Math.cos(t),s=Math.sin(t),k=1-c,[x,y,z]=a;return[k*x*x+c,k*x*y-s*z,k*x*z+s*y,k*x*y+s*z,k*y*y+c,k*y*z-s*x,k*x*z-s*y,k*y*z+s*x,k*z*z+c];},
 apply(R     ,v     ){return[R[0]*v[0]+R[1]*v[1]+R[2]*v[2],R[3]*v[0]+R[4]*v[1]+R[5]*v[2],R[6]*v[0]+R[7]*v[1]+R[8]*v[2]];},
 /* yaw about y, then pitch about z, then roll about x: heading, nose up, right wing down. */
 euler(yaw     ,pitch     ,roll     ){return m3.mul(m3.mul(m3.ry(yaw),m3.rz(pitch)),m3.rx(roll));}
};
/* 4×4, column-major for GL. */
const m4={
 ident(){const m=new Float32Array(16);m[0]=m[5]=m[10]=m[15]=1;return m;},
 mul(a     ,b     ,out      ){out=out||new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){out[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];}return out;},
 rt(R     ,p     ,s      ){const m=new Float32Array(16),sx=s?s[0]:1,sy=s?s[1]:1,sz=s?s[2]:1;
  m[0]=R[0]*sx;m[1]=R[3]*sx;m[2]=R[6]*sx;m[4]=R[1]*sy;m[5]=R[4]*sy;m[6]=R[7]*sy;m[8]=R[2]*sz;m[9]=R[5]*sz;m[10]=R[8]*sz;m[12]=p[0];m[13]=p[1];m[14]=p[2];m[15]=1;return m;},
 persp(fov     ,asp     ,n     ,f     ){const t=1/Math.tan(fov/2),m=new Float32Array(16);m[0]=t/asp;m[5]=t;m[10]=(f+n)/(n-f);m[11]=-1;m[14]=2*f*n/(n-f);return m;},
 lookAt(e     ,c     ,up     ){const z=v3.norm(v3.sub(e,c)),x=v3.norm(v3.cross(up,z)),y=v3.cross(z,x),m=new Float32Array(16);
  m[0]=x[0];m[4]=x[1];m[8]=x[2];m[1]=y[0];m[5]=y[1];m[9]=y[2];m[2]=z[0];m[6]=z[1];m[10]=z[2];m[12]=-v3.dot(x,e);m[13]=-v3.dot(y,e);m[14]=-v3.dot(z,e);m[15]=1;return m;},
 invert(m     ){const o=new Float32Array(16);
  const a00=m[0],a01=m[1],a02=m[2],a03=m[3],a10=m[4],a11=m[5],a12=m[6],a13=m[7],a20=m[8],a21=m[9],a22=m[10],a23=m[11],a30=m[12],a31=m[13],a32=m[14],a33=m[15];
  const b00=a00*a11-a01*a10,b01=a00*a12-a02*a10,b02=a00*a13-a03*a10,b03=a01*a12-a02*a11,b04=a01*a13-a03*a11,b05=a02*a13-a03*a12,
   b06=a20*a31-a21*a30,b07=a20*a32-a22*a30,b08=a20*a33-a23*a30,b09=a21*a32-a22*a31,b10=a21*a33-a23*a31,b11=a22*a33-a23*a32;
  let d=b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06;if(!d)return m4.ident();d=1/d;
  o[0]=(a11*b11-a12*b10+a13*b09)*d;o[1]=(a02*b10-a01*b11-a03*b09)*d;o[2]=(a31*b05-a32*b04+a33*b03)*d;o[3]=(a22*b04-a21*b05-a23*b03)*d;
  o[4]=(a12*b08-a10*b11-a13*b07)*d;o[5]=(a00*b11-a02*b08+a03*b07)*d;o[6]=(a32*b02-a30*b05-a33*b01)*d;o[7]=(a20*b05-a22*b02+a23*b01)*d;
  o[8]=(a10*b10-a11*b08+a13*b06)*d;o[9]=(a01*b08-a00*b10-a03*b06)*d;o[10]=(a30*b04-a31*b02+a33*b00)*d;o[11]=(a21*b02-a20*b04-a23*b00)*d;
  o[12]=(a11*b07-a10*b09-a12*b06)*d;o[13]=(a00*b09-a01*b07+a02*b06)*d;o[14]=(a31*b01-a30*b03-a32*b00)*d;o[15]=(a20*b03-a21*b01+a22*b00)*d;return o;},
 point(m     ,p     ){return[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];},
 dir(m     ,p     ){return[m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]];}
};
AV.v3=v3;AV.m3=m3;AV.m4=m4;
/* A heading in the viewer's ground plane (x east, z south) from a direction. */
AV.yawOf=(dx     ,dz     )=>Math.atan2(-dz,dx);
AV.fwdOf=(yaw     )=>[Math.cos(yaw),0,-Math.sin(yaw)];
function hashf(n     ){n=(n|0)^0x9e3779b9;n=Math.imul(n^(n>>>16),0x85ebca6b);n=Math.imul(n^(n>>>13),0xc2b2ae35);return((n^(n>>>16))>>>0)/4294967296;}
function rngOf(seed     ){let s=(seed>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
AV.rngOf=rngOf;AV.hashf=hashf;

/* ==== the shaders ========================================================================================== */

const NOISE=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
`;
const FINISH=`
uniform int uLDR;uniform float uExposure;
vec3 finish(vec3 c){if(uLDR==1){c=1.-exp(-c*uExposure);c=pow(c,vec3(1./2.2));}return c;}
`;
/* (The clouds' look 7.41.1) What is drawn after the sky's cloud (the sprites, the glass, the glowing meshes) takes the
   share of its light the cloud lets through between the eye and it (cloud-look.js cloudT), and the cloud writes no depth
   here: laid behind the cloud's depth, a smoke column rising into a deck's base was cut off level where it crossed the
   depth at which the cloud's light fell to a half. Without the cloud's pass, the cloud lets everything through. */
const CFADE=(root.CinderCloudLook&&root.CinderCloudLook.fadeGLSL)||'\nuniform vec4 uCldHs;float cloudT(vec2 f,float d){return 1.;}\n';
const VS_MESH=`#version 300 es
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aC;layout(location=3) in vec2 aU;
uniform mat4 uVP,uM;
out vec3 vW;out vec3 vN;out vec4 vC;out vec2 vU;out vec3 vL;
void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=mat3(uM)*aN;vC=vec4(pow(aC.rgb,vec3(2.2)),aC.a);vU=aU;vL=aP;gl_Position=uVP*w;}`;
const FS_MESH=`#version 300 es
precision highp float;
in vec3 vW;in vec3 vN;in vec4 vC;in vec2 vU;in vec3 vL;
uniform vec3 uCam,uSunDir,uSunCol,uSkyAmb,uGndAmb,uFogCol,uTint,uSpotP,uSpotD,uSpotC;
uniform float uFogDen,uTime,uWet,uEmis,uAlpha,uSpec,uFlow;
uniform int uMat,uNPL;
uniform int uCloudFade;  // (7.41.1) drawn after the sky's cloud: 1 its opacity, 2 its light (added) through the cloud's share
uniform vec4 uPL[8];uniform vec4 uPLC[8];
out vec4 o;
${NOISE}${FINISH}${CFADE}
void main(){
 vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
 vec3 base=vC.rgb*uTint;float spec=uSpec,gloss=28.,alpha=vC.a*uAlpha;
 vec2 wp=vW.xz;
 if(uMat==0){float g=fbm(vL.xz*1.7+vL.y*.9);base*=.9+.2*g;}
 else if(uMat==1){
  float g=fbm(wp*.3)*.6+fbm(wp*2.7)*.4;base=vec3(.028+.022*g);
  float u=vU.x,v=vU.y,W=45.,L=1800.,c=abs(v-W*.5),m=0.;
  m=max(m,step(c,.45)*step(fract(u/50.),.6)*step(70.,u)*step(u,L-70.));
  m=max(m,step(v,.9)+step(W-.9,v));
  float k=step(mod(v-3.,3.6),1.8)*step(3.,v)*step(v,W-3.);m=max(m,k*(step(6.,u)*step(u,36.)+step(L-36.,u)*step(u,L-6.)));
  m=max(m,step(abs(c-6.5),2.8)*(step(abs(u-340.),24.)+step(abs(u-L+340.),24.)));
  for(int i=0;i<3;i++){float uu=170.+float(i)*150.;m=max(m,step(abs(c-8.),.9)*(step(abs(u-uu),11.)+step(abs(u-L+uu),11.)));}
  base=mix(base,vec3(.42),clamp(m,0.,1.)*(.8+.2*g));
  float rub=exp(-pow((u-400.)/150.,2.))+exp(-pow((u-L+400.)/150.,2.));
  base*=1.-.55*rub*smoothstep(9.,1.,c+(fbm(vec2(u*.04,v*.3))-.5)*5.);
  spec=.12+uWet*.75;gloss=mix(18.,160.,uWet);
 }
 else if(uMat==2){float g=fbm(wp*.35)*.6+fbm(wp*3.)*.4;base*=.75+.4*g;spec=.1+uWet*.7;gloss=mix(18.,140.,uWet);}
 else if(uMat==3){
  float g=fbm(wp*.012),f=fbm(wp*.09),d=fbm(wp*.7);
  base=mix(vec3(.05,.085,.025),vec3(.11,.12,.045),g)*(.8+.35*f)*(.85+.3*d);
  float mow=step(.5,fract(vU.y/18.))*step(abs(vU.y),140.)*step(abs(vU.x),1100.);base*=1.+.08*mow;
  spec=.03+uWet*.25;gloss=mix(10.,60.,uWet);
 }
 else if(uMat==4){
  float g=fbm(wp*.006),d=fbm(wp*.05),e=fbm(wp*.6);
  base*=(.78+.42*g)*(.86+.28*d)*(.9+.2*e);
  if(vC.a<.6){vec2 q=wp*.05+vec2(uTime*.02,uTime*.013);n=normalize(n+vec3(fbm(q)-.5,0.,fbm(q+9.)-.5)*.25);base=vec3(.012,.025,.03);spec=.9;gloss=160.;alpha=1.;}
  else{spec=.03+uWet*.2;gloss=20.;}
 }
 else if(uMat==5){
  vec2 q=wp+vec2(uTime*uFlow,0.);
  float w1=sin(q.x*.09+q.y*.05+uTime*1.1)+sin(q.x*.05-q.y*.11+uTime*.8)*.7+fbm(q*.05+uTime*.05)*2.;
  vec2 gr=vec2(fbm(q*.08+vec2(.5,0.)+uTime*.07)-fbm(q*.08-vec2(.5,0.)+uTime*.07),fbm(q*.08+vec2(0.,.5)+uTime*.07)-fbm(q*.08-vec2(0.,.5)+uTime*.07));
  n=normalize(vec3(gr.x*1.6+cos(q.x*.09)*.03,1.,gr.y*1.6));
  base=mix(vec3(.004,.016,.024),vec3(.01,.035,.04),clamp(w1*.15+.4,0.,1.));
  float wake=0.;if(vW.x<-150.){float back=-150.-vW.x;float wd=8.+back*.09;wake=exp(-pow(vW.z/wd,2.))*exp(-back/1400.)*(.6+.6*fbm(q*.2));
   float vee=abs(abs(vW.z)-back*.34);wake+=exp(-vee*vee/(30.+back*.4))*exp(-back/700.)*.5;}
  float bow=exp(-pow((abs(vW.z)-21.)/4.,2.))*step(-160.,vW.x)*step(vW.x,170.)*.35;
  base=mix(base,vec3(.6,.65,.66),clamp(wake+bow,0.,1.)*(.5+.5*fbm(q*.6)));
  spec=1.;gloss=220.;
 }
 else if(uMat==6){spec=1.;gloss=200.;}
 else if(uMat==8){float g=fbm(wp*.9)*.6+fbm(wp*8.)*.4;base*=.82+.3*g;spec=.06+uWet*.5;gloss=mix(20.,120.,uWet);}
 vec3 V=normalize(uCam-vW);
 float ndl=max(dot(n,uSunDir),0.);
 vec3 amb=mix(uGndAmb,uSkyAmb,clamp(n.y*.5+.5,0.,1.));
 vec3 col=base*(amb+uSunCol*ndl);
 float fres=pow(1.-max(dot(n,V),0.),5.);
 vec3 H=normalize(uSunDir+V);
 col+=uSunCol*pow(max(dot(n,H),0.),gloss)*spec*(gloss+8.)/80.*step(0.001,ndl);
 vec3 R=reflect(-V,n);
 vec3 env=mix(uGndAmb*.6,mix(uFogCol,uSkyAmb*1.2,clamp(R.y*2.,0.,1.)),step(0.,R.y));
 col+=env*(.04+fres*.96)*spec*(uMat==5?1.:.55);
 for(int i=0;i<8;i++){if(i>=uNPL)break;vec3 L=uPL[i].xyz-vW;float d=length(L);float at=clamp(1.-d/uPL[i].w,0.,1.);at*=at;vec3 Ln=L/max(d,.001);
  vec3 lc=uPLC[i].rgb*uPLC[i].a*at;col+=base*lc*max(dot(n,Ln),0.);col+=lc*pow(max(dot(n,normalize(Ln+V)),0.),gloss)*spec*(gloss+8.)/60.;}
 if(dot(uSpotC,uSpotC)>0.){vec3 L=uSpotP-vW;float d=length(L);vec3 Ln=L/max(d,.01);float cone=smoothstep(.9,.985,dot(-Ln,uSpotD));float at=1./(1.+d*d*.00035);
  col+=base*uSpotC*cone*at*max(dot(n,Ln),0.);col+=uSpotC*cone*at*pow(max(dot(n,normalize(Ln+V)),0.),gloss)*spec*(gloss+8.)/50.;}
 col+=base*uEmis+uTint*uEmis*.0;
 if(uMat==6){alpha=clamp(alpha+fres*.3,0.,.92);col+=env*fres*.22;}
 float dist=length(vW-uCam);
 col=mix(col,uFogCol,1.-exp(-pow(dist*uFogDen,1.5)));
 o=vec4(finish(col),alpha);
 if(uCloudFade>0){float k=cloudT(gl_FragCoord.xy,dist);if(uCloudFade==2)o.rgb*=k;else o.a*=k;}
}`;
const VS_FULL=`#version 300 es
out vec2 vUV;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));vUV=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const FS_SKY=`#version 300 es
precision highp float;
in vec2 vUV;
uniform mat4 uInv;uniform vec3 uCam,uSunDir,uSunCol,uZen,uHor,uFogCol;uniform float uCloud,uCloudDark,uTime,uNight,uFogDen,uFlash;
out vec4 o;
${NOISE}${FINISH}
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
void main(){
 vec4 a=uInv*vec4(vUV*2.-1.,1.,1.);vec3 rd=normalize(a.xyz/a.w-uCam);
 float y=rd.y;
 vec3 sky=mix(uHor,uZen,pow(clamp(y,0.,1.),.45));
 if(y<0.)sky=mix(uHor,uHor*.55,clamp(-y*5.,0.,1.));
 float sd=max(dot(rd,uSunDir),0.);
 sky+=uSunCol*(pow(sd,1400.)*60.*step(-.03,uSunDir.y)+pow(sd,12.)*.12+pow(sd,3.)*.04)*(1.-uCloud*.9);
 vec3 md=normalize(vec3(-uSunDir.x,abs(uSunDir.y)*.6+.35,-uSunDir.z));float mm=max(dot(rd,md),0.);
 sky+=vec3(.7,.74,.85)*(pow(mm,3000.)*9.+pow(mm,60.)*.02)*uNight*(1.-uCloud);
 if(uNight>.01&&y>0.){vec3 s=floor(rd*260.);float h=h31(s);float st=step(.9972,h)*smoothstep(0.,.12,y);sky+=vec3(1.,.97,.92)*st*uNight*(1.-uCloud)*(.25+.75*fract(h*91.7))*.8;}
 float base=max(2300.,uCam.y+900.);
 if(y>.004){float t=(base-uCam.y)/y;vec2 p=uCam.xz+rd.xz*t;
  float d=fbm(p*.00028+vec2(uTime*.002,0.))*.75+fbm(p*.0021)*.25;
  float cov=smoothstep(1.-uCloud-.08,1.-uCloud+.32,d)*smoothstep(0.,.09,y);
  vec3 lit=(uSunCol*.35*(1.-uCloudDark)+uZen*.9+uHor*.4)*(1.-uCloudDark*.75);
  vec3 cc=mix(lit,lit*.55,smoothstep(.4,1.,d));
  sky=mix(sky,cc,cov*.96);}
 sky+=vec3(.55,.6,.75)*uFlash*(.4+.6*smoothstep(-.1,.4,y));
 sky=mix(sky,uFogCol,clamp(uFogDen*700.,0.,1.)*(1.-smoothstep(-.05,.45,y)));
 o=vec4(finish(sky),1.);
}`;
const VS_FX=`#version 300 es
layout(location=0) in vec2 aQ;layout(location=1) in vec4 aPS;layout(location=2) in vec4 aCol;layout(location=3) in vec4 aDK;
uniform mat4 uVP;uniform vec3 uCamR,uCamU,uCam;
out vec2 vQ;out vec4 vCol;flat out float vKind;out float vDist;
void main(){
 vec3 p=aPS.xyz;float s=aPS.w,k=aDK.w;vec3 w;
 if(k>3.5&&k<4.5){float c=cos(aDK.z),sn=sin(aDK.z);vec3 ax=vec3(c,0.,-sn),az=vec3(sn,0.,c);w=p+ax*aQ.x*aDK.x+az*aQ.y*aDK.y;}
 else if(k>1.5&&k<2.5){vec3 d=aDK.xyz;vec3 tc=normalize(uCam-p);vec3 side=normalize(cross(d,tc)+vec3(1e-5))*s;w=p+side*aQ.x+d*(aQ.y*.5+.5);}
 else{w=p+(uCamR*aQ.x+uCamU*aQ.y)*s;}
 vQ=aQ;vCol=aCol;vKind=k;vDist=length(w-uCam);gl_Position=uVP*vec4(w,1.);
}`;
const FS_FX=`#version 300 es
precision highp float;
in vec2 vQ;in vec4 vCol;flat in float vKind;in float vDist;
uniform float uFogDen;uniform vec3 uFogCol;uniform int uAdd;
out vec4 o;
${FINISH}${CFADE}
void main(){
 float r=length(vQ),a;
 if(vKind<.5)a=smoothstep(1.,.15,r)*(.75+.25*cos(vQ.x*3.+vQ.y*2.));
 else if(vKind<1.5)a=pow(max(0.,1.-r),2.4)+smoothstep(.22,.0,r)*1.5;
 else if(vKind<2.5)a=1.-abs(vQ.x);
 else if(vKind<3.5)a=smoothstep(1.,.0,r);
 else a=smoothstep(1.,.25,r);
 a*=vCol.a;if(a<.002)discard;
 /* (7.41.1) through the sky's cloud between the eye and it */
 a*=cloudT(gl_FragCoord.xy,vDist);if(a<.002)discard;
 float f=1.-exp(-pow(vDist*uFogDen,1.5));
 if(uAdd==1){o=vec4(finish(vCol.rgb*a*(1.-f*.85)),1.);}
 else{o=vec4(finish(mix(vCol.rgb,uFogCol,f*(vKind>3.5?0.:1.))),a*(vKind>3.5?1.-f:1.));}
}`;
const FS_BRIGHT=`#version 300 es
precision highp float;in vec2 vUV;uniform sampler2D uTex;uniform vec2 uTexel;uniform float uThresh;out vec4 o;
void main(){vec3 c=texture(uTex,vUV+uTexel*vec2(-.5,-.5)).rgb+texture(uTex,vUV+uTexel*vec2(.5,-.5)).rgb+texture(uTex,vUV+uTexel*vec2(-.5,.5)).rgb+texture(uTex,vUV+uTexel*vec2(.5,.5)).rgb;
 c*=.25;o=vec4(max(c-uThresh,0.),1.);}`;
const FS_BLUR=`#version 300 es
precision highp float;in vec2 vUV;uniform sampler2D uTex;uniform vec2 uDir;out vec4 o;
void main(){vec3 c=texture(uTex,vUV).rgb*.227;c+=(texture(uTex,vUV+uDir*1.385).rgb+texture(uTex,vUV-uDir*1.385).rgb)*.316;c+=(texture(uTex,vUV+uDir*3.231).rgb+texture(uTex,vUV-uDir*3.231).rgb)*.07;o=vec4(c,1.);}`;
const FS_COMP=`#version 300 es
precision highp float;in vec2 vUV;uniform sampler2D uScene,uB1,uB2;uniform float uExposure,uBloom,uTime,uGrain,uVig,uFade;out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 c=texture(uScene,vUV).rgb+(texture(uB1,vUV).rgb*.6+texture(uB2,vUV).rgb*.9)*uBloom;
 c*=uExposure;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));
 float v=smoothstep(1.25,.35,length((vUV-.5)*vec2(1.25,1.)));c*=mix(1.,v,uVig);
 c+=(h(vUV*vec2(1913.,1077.)+fract(uTime*7.))-.5)*uGrain;c*=1.-uFade;o=vec4(c,1.);}`;

function compile(gl     ,type     ,src     ){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const e=gl.getShaderInfoLog(s);gl.deleteShader(s);throw new Error('air-view shader: '+e);}return s;}
function program(gl     ,vs     ,fs     ){const p=gl.createProgram();gl.attachShader(p,compile(gl,gl.VERTEX_SHADER,vs));gl.attachShader(p,compile(gl,gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('air-view link: '+gl.getProgramInfoLog(p));
 const u     ={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const info=gl.getActiveUniform(p,i);u[info.name.replace(/\[0\]$/,'')]=gl.getUniformLocation(p,info.name);}
 return{p,u};}

/* ==== the renderer ========================================================================================= */

/* Particles and sprites are written into one buffer each frame: position and size, colour, a direction (for a
   streak or a decal's extent) and a kind — 0 a soft puff, 1 a glow, 2 a streak, 3 a flame, 4 a ground decal. */
class FxBuf{                                
 constructor(){this.a=new Float32Array(12*2048);this.n=0;}
 push(x     ,y     ,z     ,s     ,r     ,g     ,b     ,al     ,dx     ,dy     ,dz     ,k     ){if((this.n+1)*12>this.a.length){const b2=new Float32Array(this.a.length*2);b2.set(this.a);this.a=b2;}
  const o=this.n*12,a=this.a;a[o]=x;a[o+1]=y;a[o+2]=z;a[o+3]=s;a[o+4]=r;a[o+5]=g;a[o+6]=b;a[o+7]=al;a[o+8]=dx||0;a[o+9]=dy||0;a[o+10]=dz||0;a[o+11]=k||0;this.n++;}
 clear(){this.n=0;}
}
AV.FxBuf=FxBuf;

class Renderer{                                                                                                                                                                                                                                                                                                                                                                                         
 constructor(canvas     ,opts     ){
  this.canvas=canvas;this.opts=opts||{};
  let gl=null;try{gl=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:true,stencil:false,premultipliedAlpha:false,powerPreference:'high-performance'});}catch(e){}
  this.gl=gl;this.ok=!!gl;if(!gl)return;
  this.cache=new WeakMap();
  this.hdr=!!gl.getExtension('EXT_color_buffer_float');
  try{
   this.pm=program(gl,VS_MESH,FS_MESH);this.psky=program(gl,VS_FULL,FS_SKY);this.pfx=program(gl,VS_FX,FS_FX);
   if(this.hdr){this.pbright=program(gl,VS_FULL,FS_BRIGHT);this.pblur=program(gl,VS_FULL,FS_BLUR);this.pcomp=program(gl,VS_FULL,FS_COMP);}
  }catch(e){console.warn(e);this.ok=false;return;}
  this.empty=gl.createVertexArray();
  /* The sprite quad and its instance buffer. */
  this.fxVao=gl.createVertexArray();gl.bindVertexArray(this.fxVao);
  const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  this.fxBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.fxBuf);gl.bufferData(gl.ARRAY_BUFFER,4,gl.DYNAMIC_DRAW);
  for(let i=0;i<3;i++){gl.enableVertexAttribArray(1+i);gl.vertexAttribPointer(1+i,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(1+i,1);}
  gl.bindVertexArray(null);
  this.w=0;this.h=0;this.targets=null;
 }
 dispose(){const gl=this.gl;if(!gl)return;try{const x=gl.getExtension('WEBGL_lose_context');if(x)x.loseContext();}catch(e){}this.gl=null;this.ok=false;}
 /* A mesh, once, on the card. */
 upload(mesh     ){
  let h=this.cache.get(mesh);if(h)return h;
  const gl=this.gl,n=mesh.p.length/3,data=new Float32Array(n*12);
  for(let i=0;i<n;i++){const o=i*12;data[o]=mesh.p[i*3];data[o+1]=mesh.p[i*3+1];data[o+2]=mesh.p[i*3+2];data[o+3]=mesh.n[i*3];data[o+4]=mesh.n[i*3+1];data[o+5]=mesh.n[i*3+2];
   data[o+6]=mesh.c[i*4];data[o+7]=mesh.c[i*4+1];data[o+8]=mesh.c[i*4+2];data[o+9]=mesh.c[i*4+3];data[o+10]=mesh.u[i*2]||0;data[o+11]=mesh.u[i*2+1]||0;}
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,48,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,48,12);
  gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.FLOAT,false,48,24);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,2,gl.FLOAT,false,48,40);
  const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(mesh.i),gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  h={vao,count:mesh.i.length,vb,ib};this.cache.set(mesh,h);return h;
 }
 free(mesh     ){const h=this.cache.get(mesh);if(!h||!this.gl)return;const gl=this.gl;gl.deleteBuffer(h.vb);gl.deleteBuffer(h.ib);gl.deleteVertexArray(h.vao);this.cache.delete(mesh);}
 size(){
  const c=this.canvas,r=c.getBoundingClientRect(),d=Math.min(this.opts.maxDpr||1.5,root.devicePixelRatio||1);
  const w=Math.max(16,Math.round(r.width*d)),h=Math.max(16,Math.round(r.height*d));
  if(c.width!==w||c.height!==h){c.width=w;c.height=h;}
  if(w!==this.w||h!==this.h){this.w=w;this.h=h;if(this.hdr)this.makeTargets();}
  return{w,h};
 }
 makeTargets(){
  const gl=this.gl,w=this.w,h=this.h;
  if(this.targets)for(const k in this.targets){const t=this.targets[k];if(t instanceof WebGLFramebuffer)gl.deleteFramebuffer(t);else if(t instanceof WebGLTexture)gl.deleteTexture(t);else if(t instanceof WebGLRenderbuffer)gl.deleteRenderbuffer(t);}
  const T     ={};
  const tex=(tw     ,th     )=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,tw,th,0,gl.RGBA,gl.HALF_FLOAT,null);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t;};
  const fbo=(t     )=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return f;};
  const samples=Math.min(4,gl.getParameter(gl.MAX_SAMPLES)||0);
  T.msFB=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,T.msFB);
  T.msC=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,T.msC);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,samples,gl.RGBA16F,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,T.msC);
  T.msD=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,T.msD);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,samples,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,T.msD);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){this.hdr=false;gl.bindFramebuffer(gl.FRAMEBUFFER,null);this.targets=null;return;}
  T.res=tex(w,h);T.resFB=fbo(T.res);
  const w2=Math.max(1,w>>1),h2=Math.max(1,h>>1),w4=Math.max(1,w>>2),h4=Math.max(1,h>>2),w8=Math.max(1,w>>3),h8=Math.max(1,h>>3);
  T.b2=tex(w2,h2);T.b2FB=fbo(T.b2);T.b4=tex(w4,h4);T.b4FB=fbo(T.b4);T.b4b=tex(w4,h4);T.b4bFB=fbo(T.b4b);T.b8=tex(w8,h8);T.b8FB=fbo(T.b8);T.b8b=tex(w8,h8);T.b8bFB=fbo(T.b8b);
  T.sz={w2,h2,w4,h4,w8,h8};
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  this.targets=T;
 }
 /* One frame: `C` the camera {pos, at, up, fov, near, far}, `E` the light and air, `D` what to draw. */
 render(C     ,E     ,D     ){
  if(!this.ok)return;
  const gl=this.gl,{w,h}=this.size();
  const asp=w/h,P=m4.persp(C.fov,asp,C.near||.3,C.far||60000),Vw=m4.lookAt(C.pos,C.at,C.up||[0,1,0]),VP=m4.mul(P,Vw);
  this.VP=VP;this.cam=C;
  const hdr=this.hdr&&this.targets;
  gl.bindFramebuffer(gl.FRAMEBUFFER,hdr?this.targets.msFB:null);
  gl.viewport(0,0,w,h);
  gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const ldr=hdr?0:1;
  /* The sky. */
  gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
  {const S=this.psky;gl.useProgram(S.p);const u=S.u;
   gl.uniformMatrix4fv(u.uInv,false,m4.invert(VP));gl.uniform3fv(u.uCam,C.pos);gl.uniform3fv(u.uSunDir,E.sunDir);gl.uniform3fv(u.uSunCol,E.sunCol);
   /* (under the sky's own cloud, drawn below at its heights, the dome's painted cloud is left out: The air aloft 7.38) */
   gl.uniform3fv(u.uZen,E.zen);gl.uniform3fv(u.uHor,E.hor);gl.uniform3fv(u.uFogCol,E.fogCol);gl.uniform1f(u.uCloud,D.clouds&&root.CinderCloudLook&&root.CinderCloudLook.on?0:E.cloud);gl.uniform1f(u.uCloudDark,E.cloudDark);
   gl.uniform1f(u.uTime,E.time);gl.uniform1f(u.uNight,E.night);gl.uniform1f(u.uFogDen,E.fogDen);gl.uniform1f(u.uFlash,E.flash||0);gl.uniform1i(u.uLDR,ldr);gl.uniform1f(u.uExposure,E.exposure);
   gl.bindVertexArray(this.empty);gl.drawArrays(gl.TRIANGLES,0,3);}
  /* The solid world. */
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);
  const M=this.pm,u=M.u;gl.useProgram(M.p);
  gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniform3fv(u.uCam,C.pos);gl.uniform3fv(u.uSunDir,E.sunDir);gl.uniform3fv(u.uSunCol,E.sunCol);
  gl.uniform3fv(u.uSkyAmb,E.skyAmb);gl.uniform3fv(u.uGndAmb,E.gndAmb);gl.uniform3fv(u.uFogCol,E.fogCol);gl.uniform1f(u.uFogDen,E.fogDen);
  gl.uniform1f(u.uTime,E.time);gl.uniform1f(u.uWet,E.wet);gl.uniform1i(u.uLDR,ldr);gl.uniform1f(u.uExposure,E.exposure);gl.uniform1f(u.uFlow,E.flow||0);
  /* The nearest lights to the camera light the surfaces round them. */
  const pl=(D.lights||[]).slice().sort((a     ,b     )=>v3.dist(a.p,C.pos)/(a.r||10)-v3.dist(b.p,C.pos)/(b.r||10)).slice(0,8);
  const PL=new Float32Array(32),PLC=new Float32Array(32);
  pl.forEach((l     ,i     )=>{PL[i*4]=l.p[0];PL[i*4+1]=l.p[1];PL[i*4+2]=l.p[2];PL[i*4+3]=l.r||10;PLC[i*4]=l.c[0];PLC[i*4+1]=l.c[1];PLC[i*4+2]=l.c[2];PLC[i*4+3]=l.i==null?1:l.i;});
  gl.uniform4fv(u.uPL,PL);gl.uniform4fv(u.uPLC,PLC);gl.uniform1i(u.uNPL,pl.length);
  const sp=D.spot;gl.uniform3fv(u.uSpotP,sp?sp.p:[0,0,0]);gl.uniform3fv(u.uSpotD,sp?sp.d:[0,-1,0]);gl.uniform3fv(u.uSpotC,sp?sp.c:[0,0,0]);
  const draw=(it     )=>{const hh=this.upload(it.mesh);gl.uniformMatrix4fv(u.uM,false,it.m);gl.uniform1i(u.uMat,it.mat||0);gl.uniform1f(u.uEmis,it.emis||0);
   gl.uniform1f(u.uAlpha,it.alpha==null?1:it.alpha);gl.uniform1f(u.uSpec,it.spec==null?.25:it.spec);gl.uniform3fv(u.uTint,it.tint||[1,1,1]);
   gl.bindVertexArray(hh.vao);gl.drawElements(gl.TRIANGLES,hh.count,gl.UNSIGNED_INT,0);};
  if(u.uCloudFade)gl.uniform1i(u.uCloudFade,0);
  for(const it of D.opaque)draw(it);
  gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-1,-2);
  for(const it of D.decal)draw(it);
  gl.disable(gl.POLYGON_OFFSET_FILL);
  /* (The air aloft 7.38) the sky's cloud over a fight's place, at its heights, against the depth of the solid world: the
     one cloud pass the battle's picture draws too (cloud-look.js), finished by this renderer's own exposure. (7.41.1) It
     writes no depth here: what is drawn after it fades into it by its own distance (CFADE) */
  const CL=D.clouds?root.CinderCloudLook:null;
  if(CL){
   CL.airView(this,C,E,D.clouds,{key:'air-view',depth:false,glsl:FINISH+'vec3 finishCloud(vec3 c){return finish(c);}',set:(g     ,cu     )=>{g.uniform1i(cu.uLDR,ldr);g.uniform1f(cu.uExposure,E.exposure);}});
   gl.useProgram(M.p);
  }
  /* (7.41.1) the cloud's share for a program drawn after it (its textures on units 4 to 6), or none */
  const fade=(P     )=>{if(!(CL&&CL.cloudFade&&CL.cloudFade(gl,'air-view',P.u,[4,5,6]))&&P.u.uCldHs)gl.uniform4f(P.u.uCldHs,1,1,1,0);};
  /* Shadows on the ground, glass, then the sprites: soft ones blended, glowing ones added. */
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  if(D.glass.length||D.emis.length){fade(M);if(u.uCloudFade)gl.uniform1i(u.uCloudFade,1);}
  if(D.glass.length){for(const it of D.glass)draw(it);}
  let fxFaded=false;
  const fx=(buf     ,add     )=>{
   if(!buf.n)return;const F=this.pfx,fu=F.u;gl.useProgram(F.p);
   if(!fxFaded){fade(F);fxFaded=true;}
   gl.uniformMatrix4fv(fu.uVP,false,VP);gl.uniform3fv(fu.uCam,C.pos);
   const r=[Vw[0],Vw[4],Vw[8]],up=[Vw[1],Vw[5],Vw[9]];gl.uniform3fv(fu.uCamR,r);gl.uniform3fv(fu.uCamU,up);
   gl.uniform1f(fu.uFogDen,E.fogDen);gl.uniform3fv(fu.uFogCol,E.fogCol);gl.uniform1i(fu.uAdd,add?1:0);gl.uniform1i(fu.uLDR,ldr);gl.uniform1f(fu.uExposure,E.exposure);
   gl.bindVertexArray(this.fxVao);gl.bindBuffer(gl.ARRAY_BUFFER,this.fxBuf);gl.bufferData(gl.ARRAY_BUFFER,buf.a.subarray(0,buf.n*12),gl.DYNAMIC_DRAW);
   if(add)gl.blendFunc(gl.ONE,gl.ONE);else gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
   gl.drawArraysInstanced(gl.TRIANGLES,0,6,buf.n);};
  if(D.shadow){gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-4);fx(D.shadow,false);gl.disable(gl.POLYGON_OFFSET_FILL);}
  fx(D.fx,false);
  fx(D.add,true);
  /* Glowing meshes (flames, lit panels) last, added. */
  if(D.emis.length){gl.useProgram(M.p);gl.blendFunc(gl.ONE,gl.ONE);if(u.uCloudFade)gl.uniform1i(u.uCloudFade,2);for(const it of D.emis)draw(it);}
  if(u.uCloudFade){gl.useProgram(M.p);gl.uniform1i(u.uCloudFade,0);}
  for(const k of [4,5,6]){gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,null);}gl.activeTexture(gl.TEXTURE0);
  gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null);
  if(hdr)this.post(E);
 }
 post(E     ){
  const gl=this.gl,T=this.targets,w=this.w,h=this.h;
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,T.msFB);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,T.resFB);
  gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
  gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(this.empty);
  const pass=(prog     ,fb     ,vw     ,vh     ,set     )=>{gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,vw,vh);gl.useProgram(prog.p);set(prog.u);gl.drawArrays(gl.TRIANGLES,0,3);};
  const bind=(unit     ,t     )=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);};
  const S=T.sz;
  pass(this.pbright,T.b2FB,S.w2,S.h2,(u     )=>{bind(0,T.res);gl.uniform1i(u.uTex,0);gl.uniform2f(u.uTexel,1/w,1/h);gl.uniform1f(u.uThresh,E.bloomThresh==null?1:E.bloomThresh);});
  pass(this.pbright,T.b4FB,S.w4,S.h4,(u     )=>{bind(0,T.b2);gl.uniform1i(u.uTex,0);gl.uniform2f(u.uTexel,1/S.w2,1/S.h2);gl.uniform1f(u.uThresh,0);});
  pass(this.pblur,T.b4bFB,S.w4,S.h4,(u     )=>{bind(0,T.b4);gl.uniform1i(u.uTex,0);gl.uniform2f(u.uDir,1/S.w4,0);});
  pass(this.pblur,T.b4FB,S.w4,S.h4,(u     )=>{bind(0,T.b4b);gl.uniform1i(u.uTex,0);gl.uniform2f(u.uDir,0,1/S.h4);});
  pass(this.pbright,T.b8FB,S.w8,S.h8,(u     )=>{bind(0,T.b4);gl.uniform1i(u.uTex,0);gl.uniform2f(u.uTexel,1/S.w4,1/S.h4);gl.uniform1f(u.uThresh,0);});
  pass(this.pblur,T.b8bFB,S.w8,S.h8,(u     )=>{bind(0,T.b8);gl.uniform1i(u.uTex,0);gl.uniform2f(u.uDir,1.5/S.w8,0);});
  pass(this.pblur,T.b8FB,S.w8,S.h8,(u     )=>{bind(0,T.b8b);gl.uniform1i(u.uTex,0);gl.uniform2f(u.uDir,0,1.5/S.h8);});
  pass(this.pcomp,null,w,h,(u     )=>{bind(0,T.res);bind(1,T.b4);bind(2,T.b8);gl.uniform1i(u.uScene,0);gl.uniform1i(u.uB1,1);gl.uniform1i(u.uB2,2);
   gl.uniform1f(u.uExposure,E.exposure);gl.uniform1f(u.uBloom,E.bloom==null?.35:E.bloom);gl.uniform1f(u.uTime,E.time);gl.uniform1f(u.uGrain,E.grain==null?.018:E.grain);
   gl.uniform1f(u.uVig,E.vignette==null?.35:E.vignette);gl.uniform1f(u.uFade,E.fade||0);});
  gl.activeTexture(gl.TEXTURE0);gl.enable(gl.DEPTH_TEST);
 }
 /* Where a world point falls on the canvas, in CSS pixels; null behind the camera. */
 project(p     ){
  if(!this.VP)return null;const m=this.VP;const x=m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],y=m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];
  if(w<=.01)return null;const r=this.canvas.getBoundingClientRect();return{x:(x/w*.5+.5)*r.width,y:(1-(y/w*.5+.5))*r.height,d:w};
 }
}
AV.Renderer=Renderer;

/* ==== the light and the air ================================================================================ */

/* Where the sun is at a time of day: up at five, highest at one, down at nine, rising in the east (+x) and
   setting in the west, south (+z) at noon. `turn` rotates it into a scene whose x is not east. */
function sunAt(minutes     ,turn     ){
 const m=((minutes%1440)+1440)%1440,day=(m-5*60)/(16*60);
 const el=day>=0&&day<=1?Math.sin(day*Math.PI)*52*DEG:-Math.sin(((m-21*60+1440)%1440)/(8*60)*Math.PI)*28*DEG;
 const az=Math.PI*clamp(day,-.2,1.2);
 let x=Math.cos(az)*Math.cos(el),z=Math.sin(az)*Math.cos(el);
 if(turn){const c=Math.cos(turn),s=Math.sin(turn);const x2=x*c-z*s,z2=x*s+z*c;x=x2;z=z2;}
 return[x,Math.sin(el),z];
}
const SKY={
 day:{zen:[.085,.2,.5],hor:[.5,.6,.75]},gold:{zen:[.13,.18,.38],hor:[.95,.55,.3]},
 dusk:{zen:[.025,.035,.09],hor:[.3,.18,.2]},night:{zen:[.0025,.004,.011],hor:[.012,.016,.028]}
};
const mixc=(a     ,b     ,t     )=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
/* The whole environment from the time of day and the weather: what the renderer is told every frame. */
AV.envFor=function(minutes     ,weather     ,opts     ){
 opts=opts||{};
 /* (a scene may bring its own sun, a direction: the fights' sky from the atlas, wings-range.js) */
 const sun=opts.sun||sunAt(minutes,opts.turn||0),el=Math.asin(clamp(sun[1],-1,1))/DEG;
 const wk=weather||'CLEAR';
 const over=/OVERCAST/.test(wk)?.75:/RAIN/.test(wk)?.95:/STORM/.test(wk)?1:/FOG/.test(wk)?.85:.18;
 let zen,hor;
 if(el>12){zen=SKY.day.zen;hor=SKY.day.hor;}
 else if(el>2){const t=(el-2)/10;zen=mixc(SKY.gold.zen,SKY.day.zen,t);hor=mixc(SKY.gold.hor,SKY.day.hor,t);}
 else if(el>-6){const t=(el+6)/8;zen=mixc(SKY.dusk.zen,SKY.gold.zen,t);hor=mixc(SKY.dusk.hor,SKY.gold.hor,t);}
 else if(el>-14){const t=(el+14)/8;zen=mixc(SKY.night.zen,SKY.dusk.zen,t);hor=mixc(SKY.night.hor,SKY.dusk.hor,t);}
 else{zen=SKY.night.zen;hor=SKY.night.hor;}
 const daylight=clamp((el+4)/16,0,1),night=1-clamp((el+10)/10,0,1);
 /* Cloud takes the colour out and the light down. */
 const grey=mixc([.012,.014,.018],[.36,.39,.42],daylight);
 zen=mixc(zen,grey,over*.85);hor=mixc(hor,mixc(grey,hor,.3),over*.8);
 const warm=el<12?mixc([1,.55,.3],[1,.93,.85],clamp((el-1)/11,0,1)):[1,.95,.88];
 const sunStr=clamp(el/6,0,1)*2.6*(1-over*.82);
 const sunCol=[warm[0]*sunStr,warm[1]*sunStr,warm[2]*sunStr];
 const moon=night*(1-over*.7)*.11*(opts.moon!=null?opts.moon:1);
 const skyAmb=v3.add(v3.mul(mixc(zen,hor,.45),1.15+over*.6),[moon*.5,moon*.6,moon*.85]);
 const gndAmb=v3.add(v3.mul([.25,.22,.17],daylight*.35*(1-over*.3)),[moon*.15,moon*.17,moon*.22]);
 /* At night the moon lights things from where the sun is not. */
 const sunDir=el>-2?sun:v3.norm([-sun[0],.6,-sun[2]]);
 const nightSun=el>-2?sunCol:[moon*.55,moon*.62,moon*.8];
 const fogDen=/FOG/.test(wk)?1/700:/STORM/.test(wk)?1/3200:/RAIN/.test(wk)?1/5200:/OVERCAST/.test(wk)?1/16000:1/32000;
 const fogCol=mixc(hor,grey,/FOG|RAIN|STORM/.test(wk)?.6:.2);
 return{minutes,weather:wk,sunDir,sunCol:nightSun,zen,hor,skyAmb,gndAmb,fogCol,fogDen,cloud:clamp(over,0,1),cloudDark:/STORM/.test(wk)?.65:/RAIN/.test(wk)?.4:over>.5?.15:0,
  night,daylight,el,wet:/RAIN|STORM/.test(wk)?1:/FOG/.test(wk)?.35:0,rain:/STORM/.test(wk)?1:/RAIN/.test(wk)?.6:0,storm:/STORM/.test(wk),
  exposure:lerp(3.4,.88,clamp((el+8)/22,0,1))*(1+over*.35),bloom:night>.5?.5:.25,bloomThresh:night>.5?.6:1.3,time:0,flash:0,flow:0};
};

/* ==== the ground =========================================================================================== */

/* The ground under a scene, from the war's own map when there is one: its heights, forests, fields, towns
   and rivers, the right way round, so that the airfield is where it is on the map with its own country
   round it. `frame` {x, y, angle} says where the scene's origin is on the map and which way its x points;
   `flat` is a rectangle the ground is levelled to (the airfield). Without a war, invented country. */
AV.landOf=function(war     ){
 if(war&&root.CinderWar){const map=root.CinderWar.mapOf(war);return{w:map.w,h:map.h,hAt:map.hAt,coverAt:map.coverAt,towns:map.towns,road:(x     ,y     )=>map.road[map.idx(clamp(Math.floor(x/100),0,map.gw-1),clamp(Math.floor(y/100),0,map.gh-1))],seed:war.seed,real:true};}
 const seed=1234;
 const fb=(x     ,y     ,o     )=>{let s=0,a=.5,f=1;for(let i=0;i<5;i++){s+=a*noise2(x*f,y*f,seed+i*31+o);a*=.5;f*=2.03;}return s;};
 return{w:1e9,h:1e9,hAt:(x     ,y     )=>Math.max(0,(fb(x/5000,y/5000,0)-.35)*160),coverAt:(x     ,y     )=>{const f=fb(x/2500,y/2500,77);return f>.62?1:f<.32?6:0;},towns:[],road:()=>0,seed,real:false};
};
function noise2(x     ,y     ,s     ){const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
 const h=(a     ,b     )=>hashf(Math.imul(a,0x27d4eb2d)^Math.imul(b,0x165667b1)^Math.imul(s,0x9e3779b9));
 const a=h(xi,yi),b=h(xi+1,yi),c=h(xi,yi+1),d=h(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
const COVER_COL=[[.32,.36,.2],[.12,.18,.1],[.29,.31,.2],[.42,.4,.36],[.1,.16,.2],[.4,.37,.31],[.44,.42,.24]];
/* The height and the cover anywhere: the war's map where there is one, and beyond its edges invented country
   that grows out of the map's edge over a few kilometres. */
let FAKE     =null;
function sampleLand(land     ,x     ,y     ){
 if(!land.real)return{h:land.hAt(x,y),c:land.coverAt(x,y)};
 const ex=clamp(x,0,land.w-1),ey=clamp(y,0,land.h-1),out=Math.hypot(x-ex,y-ey);
 if(out<1)return{h:land.hAt(x,y),c:land.coverAt(x,y)};
 FAKE=FAKE||AV.landOf(null);
 const k=smooth(out/3500);
 return{h:lerp(land.hAt(ex,ey),FAKE.hAt(x,y),k),c:k>.5?FAKE.coverAt(x,y):land.coverAt(ex,ey)};
}
AV.sampleLand=sampleLand;
/* Far country: a coarse square from `R0` out to `R1` with a hole where the near terrain is, its inner edge
   tucked a little under the near terrain's so that no seam shows. */
AV.terrainRing=function(land     ,frame     ,R0     ,R1     ,step     ){
 const n=Math.round(R1*2/step)+1,m=new AM.Mesh(),c=Math.cos(frame.angle||0),s=Math.sin(frame.angle||0);
 const h0=frame.h0!=null?frame.h0:land.hAt(frame.x,frame.y);
 const H=new Float32Array(n*n),C=new Array(n*n);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const X=-R1+i*step,Z=-R1+j*step,px=frame.x+X*c-Z*s,py=frame.y+X*s+Z*c;
  const sm=sampleLand(land,px,py);let h=sm.h-h0;if(sm.c===4)h-=3;if(Math.max(Math.abs(X),Math.abs(Z))<=R0+1)h-=40;H[j*n+i]=h;
  let col=COVER_COL[sm.c]||COVER_COL[0];if(sm.c===1)H[j*n+i]+=10;C[j*n+i]=col;}
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*n+i,hx=H[j*n+Math.min(n-1,i+1)]-H[j*n+Math.max(0,i-1)],hz=H[Math.min(n-1,j+1)*n+i]-H[Math.max(0,j-1)*n+i];
  m.vert([-R1+i*step,H[k],-R1+j*step],v3.norm([-hx,2*step,-hz]),[C[k][0],C[k][1],C[k][2],1],[-R1+i*step,-R1+j*step]);}
 for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){
  const x0=-R1+i*step,x1=x0+step,z0=-R1+j*step,z1=z0+step;
  if(x0>=-R0&&x1<=R0&&z0>=-R0&&z1<=R0)continue;
  const a=j*n+i,b=a+1,c2=a+n,d=c2+1;m.i.push(a,c2,b,b,c2,d);}
 return m;
};
/* A square of terrain `R` metres either side of the frame's origin at `step` metres a vertex. */
AV.terrain=function(land     ,frame     ,R     ,step     ,opts     ){
 opts=opts||{};
 const n=Math.round(R*2/step)+1,m=new AM.Mesh();
 const c=Math.cos(frame.angle||0),s=Math.sin(frame.angle||0);
 const toMap=(X     ,Z     )=>({x:frame.x+X*c-Z*s,y:frame.y+X*s+Z*c});
 const h0=frame.h0!=null?frame.h0:land.hAt(frame.x,frame.y);
 const flat=opts.flat;
 const H=new Float32Array(n*n),COL=new Array(n*n),WAT=new Uint8Array(n*n);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const X=-R+i*step,Z=-R+j*step,p=toMap(X,Z);
  const s0=sampleLand(land,p.x,p.y);
  let hh=s0.h-h0,cov=s0.c;
  if(cov===1)hh+=opts.canopy==null?11:opts.canopy;
  if(cov===4){hh-=3;WAT[j*n+i]=1;}
  if(flat){const dx=Math.max(0,Math.abs(X-(flat.x||0))-flat.hx),dz=Math.max(0,Math.abs(Z-(flat.z||0))-flat.hz),d=Math.hypot(dx,dz);const k=smooth(d/(flat.blend||700));hh=lerp(flat.y==null?-.4:flat.y,hh,k);if(d<1&&cov!==4)cov=0;}
  H[j*n+i]=hh;
  let col=COVER_COL[cov]||COVER_COL[0];
  if(cov===6){const f=hashf(Math.floor(p.x/180)*7919+Math.floor(p.y/140)*131+land.seed);col=f<.3?[.47,.43,.24]:f<.6?[.3,.36,.18]:f<.8?[.4,.34,.23]:[.36,.38,.2];}
  if(cov===0){const f=noise2(p.x/900,p.y/900,land.seed+5);col=mixc([.27,.33,.17],[.4,.41,.24],f);}
  if(land.road(p.x,p.y)&&cov!==4){col=mixc(col,[.45,.43,.4],.55);}
  COL[j*n+i]=col;
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const k=j*n+i,hx=H[j*n+Math.min(n-1,i+1)]-H[j*n+Math.max(0,i-1)],hz=H[Math.min(n-1,j+1)*n+i]-H[Math.max(0,j-1)*n+i];
  const nn=v3.norm([-hx,2*step,-hz]);
  const cc=COL[k];
  m.vert([-R+i*step,H[k],-R+j*step],nn,[cc[0],cc[1],cc[2],WAT[k]?.5:1],[-R+i*step,-R+j*step]);
 }
 for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i,b=a+1,c2=a+n,d=c2+1;m.i.push(a,c2,b,b,c2,d);}
 m.heightAt=(X     ,Z     )=>{const fi=clamp((X+R)/step,0,n-1.001),fj=clamp((Z+R)/step,0,n-1.001),i=Math.floor(fi),j=Math.floor(fj),tx=fi-i,tz=fj-j;
  const a=H[j*n+i],b=H[j*n+i+1],c3=H[(j+1)*n+i],d=H[(j+1)*n+i+1];return a+(b-a)*tx+(c3-a)*tz+(a-b-c3+d)*tx*tz;};
 m.toMap=toMap;m.R=R;m.h0=h0;
 return m;
};
/* Houses in the towns within a terrain square, and trees in its forest near the middle. */
AV.dressing=function(land     ,frame     ,terr     ,opts     ){
 opts=opts||{};
 const houses=new AM.Mesh(),trees=new AM.Mesh(),R=terr.R,c=Math.cos(frame.angle||0),s=Math.sin(frame.angle||0);
 const fromMap=(x     ,y     )=>{const dx=x-frame.x,dy=y-frame.y;return[dx*c+dy*s,-dx*s+dy*c];};
 const wall=[[.62,.58,.52],[.55,.52,.47],[.68,.63,.55],[.5,.47,.44]],roof=[[.42,.2,.15],[.35,.22,.18],[.3,.3,.32],[.45,.28,.2]];
 for(const t of land.towns||[]){
  const [X,Z]=fromMap(t.x,t.y);if(Math.abs(X)>R+t.radius||Math.abs(Z)>R+t.radius)continue;
  const r=rngOf((land.seed^Math.imul(t.id+1,0x9e3779b1))>>>0),n=Math.round(t.radius*t.radius/(opts.sparse?9000:2600));
  for(let k=0;k<n;k++){
   const a=r()*TAU,d=Math.sqrt(r())*t.radius,x=X+Math.cos(a)*d,z=Z+Math.sin(a)*d;if(Math.abs(x)>R-20||Math.abs(z)>R-20)continue;
   const y=terr.heightAt(x,z),w=4+r()*5,l=6+r()*7,hh=3+r()*(t.kind==='city'?9:4),yaw=Math.round(r()*4)*Math.PI/2+(r()-.5)*.3;
   const R3=m3.ry(yaw),ax=m3.apply(R3,[1,0,0]),az=m3.apply(R3,[0,0,1]);
   const wc=wall[Math.floor(r()*wall.length)],rc=roof[Math.floor(r()*roof.length)];
   houses.box([x,y+hh/2,z],[l/2,hh/2,w/2],[...wc,1],ax,[0,1,0],az);
   const top=y+hh,ridge=top+w*.45;
   const P=(u     ,v     ,h     )=>[x+ax[0]*u+az[0]*v,h,z+ax[2]*u+az[2]*v];
   houses.quad(P(-l/2,-w/2,top),P(-l/2,0,ridge),P(l/2,0,ridge),P(l/2,-w/2,top),[...rc,1]);
   houses.quad(P(l/2,w/2,top),P(l/2,0,ridge),P(-l/2,0,ridge),P(-l/2,w/2,top),[...rc,1]);
   houses.tri(P(-l/2,-w/2,top),P(-l/2,w/2,top),P(-l/2,0,ridge),[...wc,1]);houses.tri(P(l/2,w/2,top),P(l/2,-w/2,top),P(l/2,0,ridge),[...wc,1]);
  }
 }
 if(opts.trees!==false){
  const TR=opts.treeRadius||1800,r=rngOf((land.seed^0x7ee5)>>>0),N=opts.treeCount||2600;
  for(let k=0;k<N;k++){
   const x=(r()*2-1)*TR,z=(r()*2-1)*TR;const p=terr.toMap(x,z);
   if(land.coverAt(clamp(p.x,0,land.w-1),clamp(p.y,0,land.h-1))!==1&&r()>.025)continue;
   if(opts.avoid&&opts.avoid(x,z))continue;
   const y=terr.heightAt(x,z)-(land.coverAt(clamp(p.x,0,land.w-1),clamp(p.y,0,land.h-1))===1?(opts.canopy==null?11:opts.canopy):0),hh=9+r()*12,rad=2+r()*2.4;
   const g=.7+r()*.5;
   trees.cyl([x,y,z],[x,y+hh*.35,z],.25,.2,[.25,.2,.15,1],5);
   trees.cyl([x,y+hh*.25,z],[x,y+hh,z],rad,.15,[.11*g,.2*g,.09*g,1],7,true);
  }
 }
 return{houses,trees};
};
/* A plain flat ground for scenes without a map underneath: grass, `R` metres each way. */
AV.groundPlane=function(R     ,y     ){const m=new AM.Mesh();m.decal(-R,-R,R,R,y==null?-.4:y,[1,1,1,1],[-R,-R,R,R]);return m;};
AV.seaPlane=function(R     ){const m=new AM.Mesh(),n=24;
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=-R+i*2*R/n,z=-R+j*2*R/n;m.vert([x,0,z],[0,1,0],[1,1,1,1],[x,z]);}
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;m.i.push(a,c,b,b,c,d);}return m;};

/* ==== particles ============================================================================================ */

class Particles{                   
 constructor(){this.list=[];}
 /* {p, v, life, size, grow, col:[r,g,b,a], fade, kind, drag, buoy, add, spin} */
 emit(o     ){if(this.list.length>3500)this.list.shift();o.age=0;o.v=o.v||[0,0,0];this.list.push(o);return o;}
 update(dt     ,wind     ){
  const keep=[];
  for(const p of this.list){
   p.age+=dt;if(p.age>=p.life)continue;
   const dr=Math.exp(-(p.drag||0)*dt);
   p.v[0]=p.v[0]*dr+(wind?wind[0]*(1-dr):0);p.v[2]=p.v[2]*dr+(wind?wind[2]*(1-dr):0);p.v[1]=p.v[1]*dr+(p.buoy||0)*dt-(p.grav||0)*dt;
   p.p[0]+=p.v[0]*dt;p.p[1]+=p.v[1]*dt;p.p[2]+=p.v[2]*dt;
   if(p.floor!=null&&p.p[1]<p.floor){p.p[1]=p.floor;p.v[1]=Math.abs(p.v[1])*.2;p.v[0]*=.6;p.v[2]*=.6;}
   keep.push(p);
  }
  this.list=keep;
 }
 write(fxA     ,fxB     ){
  for(const p of this.list){
   const t=p.age/p.life,s=p.size*(1+(p.grow||0)*t);
   let a=p.col[3]*(p.fade==='in'?Math.sin(t*Math.PI):p.fade==='late'?1-smooth((t-.6)/.4):1-t);
   const c=p.col2?mixc(p.col,p.col2,t):p.col;
   const buf=p.add?fxB:fxA;
   if(p.kind===2)buf.push(p.p[0],p.p[1],p.p[2],s,c[0],c[1],c[2],a,p.v[0]*(p.stretch||.05),p.v[1]*(p.stretch||.05),p.v[2]*(p.stretch||.05),2);
   else buf.push(p.p[0],p.p[1],p.p[2],s,c[0],c[1],c[2],a,0,0,0,p.kind||0);
  }
 }
}
AV.Particles=Particles;

/* ==== the things in a scene ================================================================================ */

const MODEL_CACHE     ={};
AV.model=function(name     ){if(!MODEL_CACHE[name]){const f=AM.MODELS[name]||AM.MODELS.viper;MODEL_CACHE[name]=f();}return MODEL_CACHE[name];};
/* An aircraft in a scene: where it is, its attitude, and the state of everything on it that moves. */
AV.aircraft=function(name     ,team     ){
 const model=AV.model(name);
 return{type:'aircraft',name,team:team||0,model,p:[0,0,0],yaw:0,pitch:0,roll:0,vel:[0,0,0],
  canopy:0,gear:1,ail:0,elev:0,rud:0,flap:0,hook:0,rotor:0,rotorRpm:0,rpm:0,ab:0,pilotIn:true,collective:0,
  lights:{nav:false,beacon:false,strobe:false,landing:false,taxi:false},visible:true,smoke:0,fire:0,heat:0,wheelsOn:true,id:Math.random()};
};
/* A person: a jersey and a pose. Arms and legs are two segments each so they can signal and kneel. */
AV.person=function(jersey     ,opts     ){
 const fig=AM.figure(jersey);
 return Object.assign({type:'person',jersey,fig,p:[0,0,0],yaw:0,walk:0,move:0,pose:null,armL:[0,0,.15],armR:[0,0,.15],legL:[0,0],legR:[0,0],head:0,drop:0,visible:true,torch:false,carry:null,
  target:null,speed:1.4,path:null},opts||{});
};
/* An aircraft's world matrix and each of its parts'. */
AV.aircraftMatrix=function(a     ){return m4.rt(m3.euler(a.yaw,a.pitch,a.roll),a.p);};
function partAngle(a     ,part     ){
 const n=part.name;
 if(n==='aileronL')return .38*a.ail+.35*a.flap;
 if(n==='aileronR')return -.38*a.ail+.35*a.flap;
 if(n==='stabL')return -.3*a.elev+.12*a.ail;
 if(n==='stabR')return -.3*a.elev-.12*a.ail;
 if(n.startsWith('rudder'))return .42*a.rud;
 if(n==='canopy')return a.canopy*.62;
 if(part.gear)return(1-a.gear)*Math.PI/2*(part.fold||1);
 if(n==='hook')return a.hook*.62;
 if(n==='rotor')return a.rotor;
 if(n==='tailrotor')return a.rotor*4.3;
 return 0;
}
/* Everything about an aircraft that is drawn: its meshes, its lights, its flame and its heat. */
/* (Through the blades 7.193) A turning part's speed (rad/s) in a scene: a rotor at its full speed by the share the scene
   turns it (a.rotorRpm, 1 at full), a propeller at its governed speed while its engines run (a.rpm, the engines' power:
   a constant-speed propeller holds its speed while its engine runs) */
function spinAV(a     ,part     ){
 const L=part.look;if(!L)return 0;
 const share=L.prop?(a.rpm>.2?1:0):(a.rotorRpm||0);
 return (L.rpm||0)/60*TAU*share;
}
AV.drawAircraft=function(D     ,a     ,opts     ){
 if(!a.visible)return;
 opts=opts||{};
 const M=AV.aircraftMatrix(a),md=a.model,RL=root.CinderRotorLook,tau=AV.tau||1/60;
 D.opaque.push({mesh:md.body,m:M,spec:.35});
 for(const part of md.parts){
  if(part.pilot&&(!a.pilotIn||opts.hidePilot))continue;
  /* (Through the blades 7.193) a rotor or a propeller too fast to be seen whole is its blades' smear over this picture
     (rotor-look.ts, as everywhere in the game), over the scene's cloud like its glass; seen whole, its blades. Until now a
     rotor past 55 % was its blades at up to half their darkness over a grey disc of 12 %, a propeller never turned. */
  if(part.look&&RL){
   const om=spinAV(a,part),d=om*tau;
   if(om>0&&!RL.solid(part.look,d)){
    const ang=part.look.prop?(performance.now()/1000)*om:partAngle(a,part);
    D.glass.push({mesh:RL.mesh(part.look,d),m:m4.mul(m4.mul(M,m4.rt(m3.axis(part.axis,ang),part.pivot)),part._rlB||(part._rlB=RL.basis(part.look.e||[0,1,0],part.axis))),alpha:1,spec:.1});
    continue;
   }
  }
  const ang=partAngle(a,part);
  let Mp=m4.mul(M,m4.rt(m3.axis(part.axis,ang),part.pivot));
  if(part.offset)Mp=m4.mul(Mp,m4.rt([1,0,0,0,1,0,0,0,1],part.offset));
  (part.glass?D.glass:D.opaque).push({mesh:part.mesh,m:Mp,mat:part.glass?6:0,spec:part.glass?.9:.35,alpha:part.glass?.55:1});
  /* (In his hands 7.370) the frame its glass is held in (air-models.ts canopy) */
  if(part.frame)D.opaque.push({mesh:part.frame,m:Mp,mat:0,spec:.35,alpha:1});
 }
 /* The flame of an afterburner, and the heat of an engine at any power: a shimmer of thin smoke. */
 const lkE=.15+.85*(opts.dark==null?1:clamp(opts.dark,0,1));
 if(md.kind==='jet'){
  for(const e of md.engines){
   const wp=m4.point(M,e),back=m4.dir(M,[-1,0,0]);
   if(a.ab>.05){
    const abk=.3+.7*(opts.dark==null?1:clamp(opts.dark,0,1));
    const fl=AV.flameMesh();
    const Mf=m4.mul(M,m4.rt([1,0,0,0,1,0,0,0,1],e,[1+a.ab*1.3+Math.random()*.15,1,1]));
    D.emis.push({mesh:fl,m:Mf,mat:7,emis:6*a.ab,tint:[1,.55,.25],alpha:1});
    D.lights.push({p:v3.add(wp,v3.mul(back,3)),r:40,c:[1,.55,.25],i:4*a.ab*abk});
    D.add.push(wp[0]+back[0]*2,wp[1]+back[1]*2,wp[2]+back[2]*2,(1.4+a.ab*1.6)*(.6+.4*abk),1.6*a.ab*abk,.8*a.ab*abk,.4*a.ab*abk,1,0,0,0,1);
   }
   if(a.rpm>.25)D.add.push(wp[0],wp[1],wp[2],.5,.1*a.rpm*lkE,.04*a.rpm*lkE,.015*a.rpm*lkE,1,0,0,0,1);
  }
 }
 /* Lights: red to port, green to starboard, white aft, the red beacon and the white strobes. */
 const t=(root.performance?performance.now():Date.now())/1000;
 const L=a.lights,dark=opts.dark==null?1:clamp(opts.dark,0,1),lk=.14+.86*dark;
 const glow=(p     ,c     ,s     ,i     )=>{const w=m4.point(M,p);D.add.push(w[0],w[1],w[2],s*(.45+.55*dark),c[0]*i*lk,c[1]*i*lk,c[2]*i*lk,1,0,0,0,1);return w;};
 if(L.nav&&md.wingtips){glow(md.wingtips[0],[.15,1,.3],.55,3);glow(md.wingtips[1],[1,.12,.1],.55,3);glow(md.nozzle||[-md.len*.5,1,0],[1,1,.95],.45,2);}
 if(L.beacon&&Math.sin(t*TAU*1.1+a.id*9)>.82){const w=glow([0,md.kind==='helo'?1.6:1.2,0],[1,.1,.06],1.2,6);D.lights.push({p:w,r:22,c:[1,.15,.1],i:1.5});}
 if(L.strobe&&md.wingtips&&(t*1.3+a.id)%1<.06){glow(md.wingtips[0],[1,1,1],1.6,10);glow(md.wingtips[1],[1,1,1],1.6,10);}
 if(L.landing||L.taxi){
  const lp=[md.len*.36,-.9,0],w=m4.point(M,lp),d=v3.norm(m4.dir(M,L.landing?[1,-.08,0]:[1,-.25,0]));
  glow(lp,[1,.97,.9],.9,6);
  if(!D.spot||L.landing)D.spot={p:w,d,c:v3.mul(L.landing?[30,29,26]:[14,13,12],.08+.92*dark)};
 }
 /* Smoke from a damaged aircraft, and fire. */
 if(a.smoke>0||a.fire>0){const w=m4.point(M,md.nozzle||[-md.len*.45,0,0]);if(opts.fx){
  if(Math.random()<a.smoke*.9)opts.fx.emit({p:w.slice(),v:v3.add(v3.mul(a.vel,.2),[(Math.random()-.5)*2,1,(Math.random()-.5)*2]),life:6,size:2.5,grow:4,col:[.08,.08,.08,.7],drag:.6,kind:0});
  if(a.fire>0&&Math.random()<a.fire)opts.fx.emit({p:w.slice(),v:v3.add(v3.mul(a.vel,.4),[0,1,0]),life:.6,size:1.8,grow:1.5,col:[2.4,1.1,.3,1],col2:[.6,.15,.05,1],kind:3,add:true,drag:2});}}
 /* Its shadow. */
 if(D.shadow&&opts.ground!=null&&a.p[1]-opts.ground<120){
  const hgt=a.p[1]-opts.ground,f=clamp(1-hgt/120,0,1)*(opts.shadowK==null?.55:opts.shadowK);
  const fwd=m3.apply(m3.euler(a.yaw,0,0),[1,0,0]);const span=md.wingtips?Math.abs(md.wingtips[0][2])+1:md.rotorR||4;
  D.shadow.push(a.p[0],opts.ground+.05,a.p[2],1,0,0,0,f,md.len*.5,span*.8,a.yaw,4);void fwd;
 }
};
let FLAME     =null;
AV.flameMesh=function(){if(!FLAME){FLAME=new AM.Mesh();FLAME.cyl([0,0,0],[-4.5,0,0],.42,.05,[1,1,1,1],12,false);FLAME.cyl([0,0,0],[-2.2,0,0],.3,.12,[1,.9,.8,1],10,false);}return FLAME;};
/* (Through the blades 7.193) the time this window's picture stands for (s), for what is smeared over it (rotor-look.ts) */
AV.tau=1/60;

/* A person's parts, posed. Arm angles: [raise sideways, swing forward, elbow]; legs: [hip, knee]. `tilt` turns him about
   his hips, forward for less than nought (a man falling face down, or lying on his front), back for more (on his back). */
AV.drawPerson=function(D     ,f     ,opts     ){
 if(!f.visible)return;
 const F=f.fig.parts,base=f.tilt?m4.mul(m4.rt(m3.mul(m3.ry(f.yaw),m3.rz(f.tilt)),[f.p[0],f.p[1]-f.drop+.9,f.p[2]]),m4.rt([1,0,0,0,1,0,0,0,1],[0,-.9,0])):m4.rt(m3.ry(f.yaw),[f.p[0],f.p[1]-f.drop,f.p[2]]);
 D.opaque.push({mesh:F.torso,m:base,spec:.1});
 D.opaque.push({mesh:F.head,m:m4.mul(base,m4.rt(m3.ry(f.head),[0,1.68,0])),spec:.3});
 const half=[1,.5,1];
 const limb=(mesh     ,at     ,R1     ,R2     ,len     )=>{
  const up=m4.mul(base,m4.rt(R1,at));D.opaque.push({mesh,m:m4.mul(up,m4.rt([1,0,0,0,1,0,0,0,1],[0,0,0],half)),spec:.1});
  const lo=m4.mul(up,m4.rt(R2,[0,-len,0]));D.opaque.push({mesh,m:m4.mul(lo,m4.rt([1,0,0,0,1,0,0,0,1],[0,0,0],half)),spec:.1});
  return lo;};
 for(const [side,arm,mesh] of [[1,f.armR,F.armR],[-1,f.armL,F.armL]]){
  const R1=m3.mul(m3.rx(-side*arm[0]),m3.rz(arm[1]));
  const hand=limb(mesh,[0,1.5,.2*side],R1,m3.rz(arm[2]||0),.29);
  if(side===1&&f.torch&&opts&&opts.night){const w=m4.point(hand,[0,-.32,0]),d=v3.norm(m4.dir(hand,[.6,-1,0]));D.add.push(w[0],w[1],w[2],.16,6,5.6,4.6,1,0,0,0,1);D.lights.push({p:v3.add(w,v3.mul(d,1.5)),r:7,c:[1,.95,.8],i:2.2});}
  if(side===1&&f.wands&&opts&&opts.night){const w=m4.point(hand,[0,-.4,0]);D.add.push(w[0],w[1],w[2],.22,f.wands[0]*4,f.wands[1]*4,f.wands[2]*4,1,0,0,0,1);}
  if(side===-1&&f.wands&&opts&&opts.night){const w=m4.point(hand,[0,-.4,0]);D.add.push(w[0],w[1],w[2],.22,f.wands[0]*4,f.wands[1]*4,f.wands[2]*4,1,0,0,0,1);}
 }
 for(const [side,leg,mesh] of [[1,f.legR,F.legR],[-1,f.legL,F.legL]]){
  limb(mesh,[0,.88,.1*side],m3.rz(leg[0]),m3.rz(-(leg[1]||0)),.44);
 }
 if(D.shadow&&opts&&opts.ground!=null&&!f.airborne)D.shadow.push(f.p[0],opts.ground+.03,f.p[2],1,0,0,0,.35*(opts.shadowK==null?1:opts.shadowK),.45,.35,f.yaw,4);
};
/* Walking: the legs and arms swing with the distance covered. */
AV.stride=function(f     ,dist     ){
 f.walk+=dist/.72*Math.PI;
 const s=Math.sin(f.walk),k=f.move;
 f.legR=[s*.42*k,Math.max(0,-Math.cos(f.walk))*.7*k];f.legL=[-s*.42*k,Math.max(0,Math.cos(f.walk))*.7*k];
 if(!f.pose){f.armR=[.06,-s*.34*k,.25];f.armL=[.06,s*.34*k,.25];}
};
/* The poses the deck and the line use. `t` is seconds, for the ones that move. */
AV.POSES={
 rest:()=>({armL:[.08,0,.15],armR:[.08,0,.15]}),
 beckon:(t     )=>({armL:[2.7,0,.4+Math.max(0,Math.sin(t*5))*1.4],armR:[2.7,0,.4+Math.max(0,Math.sin(t*5))*1.4]}),
 stop:()=>({armL:[2.6,.35,.2],armR:[2.6,.35,.2]}),
 left:(t     )=>({armL:[1.57,0,0],armR:[2.7,0,.4+Math.max(0,Math.sin(t*5))*1.4]}),
 right:(t     )=>({armR:[1.57,0,0],armL:[2.7,0,.4+Math.max(0,Math.sin(t*5))*1.4]}),
 spin:(t     )=>({armR:[2.95+Math.sin(t*9)*.12,Math.cos(t*9)*.18,.15],armL:[.1,0,.2]}),
 tension:(t     )=>({armR:[2.95+Math.sin(t*12)*.1,Math.cos(t*12)*.15,.1],armL:[1.2,.4,.3]}),
 salute:()=>({armR:[.35,.95,2.35],armL:[.08,0,.15]}),
 point:()=>({armR:[.12,1.5,0],armL:[.1,0,.2]}),
 thumbs:()=>({armR:[.15,1.25,.45],armL:[.08,0,.15]}),
 torch:(t     )=>({armR:[.12,.9+Math.sin(t*1.7)*.25,.55],armL:[.1,.2,.4]}),
 work:(t     )=>({armR:[.2,1.1+Math.sin(t*3)*.3,1.1],armL:[.25,1.2+Math.cos(t*3)*.3,1.1]}),
 carry:()=>({armR:[.15,.9,1.2],armL:[.15,.9,1.2]}),
 kneelTouch:()=>({armR:[.2,1.45,.1],armL:[.3,.2,.4]}),
 clear:(t     )=>({armR:[1.57,Math.sin(t*2)*.2,0],armL:[1.57,-Math.sin(t*2)*.2,0]}),
 chocks:(t     )=>({armR:[1.4+Math.sin(t*4)*.15,0,.2],armL:[1.4+Math.sin(t*4)*.15,0,.2]})
};
AV.pose=function(f     ,name     ,t     ){f.pose=name;const P=AV.POSES[name];if(!P)return;const p=P(t||0);if(p.armL)f.armL=p.armL;if(p.armR)f.armR=p.armR;};
AV.kneel=function(f     ,k     ){f.drop=.42*k;f.legR=[1.35*k,1.6*k];f.legL=[-.25*k,1.45*k];};
AV.crouch=function(f     ,k     ){f.drop=.35*k;f.legR=[.95*k,1.9*k];f.legL=[.95*k,1.9*k];};
/* Move a person towards a point at his own pace; true when there. */
AV.walkTo=function(f     ,to     ,dt     ,speed     ){
 const dx=to[0]-f.p[0],dz=to[2]-f.p[2],d=Math.hypot(dx,dz);
 if(d<.15){f.move=Math.max(0,f.move-dt*4);AV.stride(f,0);return true;}
 const sp=(speed||f.speed||1.4)*dt,k=Math.min(1,sp/d);
 f.p[0]+=dx*k;f.p[2]+=dz*k;if(to[1]!=null)f.p[1]=lerp(f.p[1],to[1],Math.min(1,dt*4));
 const want=AV.yawOf(dx,dz);let dy=want-f.yaw;while(dy>Math.PI)dy-=TAU;while(dy<-Math.PI)dy+=TAU;f.yaw+=dy*Math.min(1,dt*6);
 f.move=Math.min(1,f.move+dt*4);AV.stride(f,Math.min(d,sp));
 return false;
};
AV.face=function(f     ,to     ,dt     ){const want=AV.yawOf(to[0]-f.p[0],to[2]-f.p[2]);let dy=want-f.yaw;while(dy>Math.PI)dy-=TAU;while(dy<-Math.PI)dy+=TAU;f.yaw+=dy*Math.min(1,(dt||1)*4);};

/* ==== sound ================================================================================================ */

/* Engines, wind, rain and the radio, synthesised: noise through filters for the roar and the burner, a
   tone for the turbine, the blades of a rotor chopping the air. Nothing recorded. */
class Sound{                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
 constructor(){this.on=true;this.ac=null;this.ready=false;this.sources=new Set();}
 start(){
  if(this.ready)return true;
  try{
   if(typeof enableAudio==='function')try{enableAudio();}catch(e){}
   let ac=null;try{ac=(typeof audio!=='undefined'&&audio&&audio.ac)||null;}catch(e){}
   if(!ac){ac=AV._ac||(AV._ac=new (root.AudioContext||root.webkitAudioContext)());}
   this.ac=ac;if(ac.state==='suspended')ac.resume();
   const vol=(()=>{const s     =document.querySelector('#volume');return s?clamp(+s.value/100,0,1):.55;})();
   this.master=ac.createGain();this.master.gain.value=.0001;this.master.connect(ac.destination);
   this.master.gain.setTargetAtTime(this.on?vol:0,ac.currentTime,.3);
   this.vol=vol;
   const len=ac.sampleRate*2,buf=ac.createBuffer(1,len,ac.sampleRate),d=buf.getChannelData(0);let b=0;
   for(let i=0;i<len;i++){const w=Math.random()*2-1;b=.97*b+.03*w;d[i]=w*.6+b*2.2;}
   const noise=()=>{const s=ac.createBufferSource();s.buffer=buf;s.loop=true;s.loopStart=Math.random();s.start(0,Math.random()*1.5);this.sources.add(s);s.onended=()=>{this.sources.delete(s);s.disconnect();};return s;};
   const bp=(f     ,q     )=>{const x=ac.createBiquadFilter();x.type='bandpass';x.frequency.value=f;x.Q.value=q;return x;};
   const lp=(f     )=>{const x=ac.createBiquadFilter();x.type='lowpass';x.frequency.value=f;return x;};
   const hp=(f     )=>{const x=ac.createBiquadFilter();x.type='highpass';x.frequency.value=f;return x;};
   const gain=(v     )=>{const g=ac.createGain();g.gain.value=v;return g;};
   /* The engine: roar and rumble and whine, through a panner. */
   this.pan=ac.createStereoPanner?ac.createStereoPanner():gain(1);this.pan.connect(this.master);
   this.eng=gain(0);this.eng.connect(this.pan);
   const n1=noise(),f1=lp(240),g1=gain(.9);n1.connect(f1);f1.connect(g1);g1.connect(this.eng);
   const n2=noise(),f2=bp(900,.8),g2=gain(.45);n2.connect(f2);f2.connect(g2);g2.connect(this.eng);
   this.roarF=f2;
   this.whine=ac.createOscillator();this.whine.type='sawtooth';this.whine.frequency.value=2000;const wf=bp(3000,6),wg=gain(.03);this.whine.connect(wf);wf.connect(wg);wg.connect(this.eng);this.whine.start();this.whineF=wf;
   this.abG=gain(0);const n3=noise(),f3=lp(380);n3.connect(f3);f3.connect(this.abG);this.abG.connect(this.pan);
   /* Rotor: noise chopped at the blade rate. */
   this.rotG=gain(0);const n4=noise(),f4=bp(170,1.1);n4.connect(f4);const chop=gain(0);f4.connect(chop);chop.connect(this.rotG);this.rotG.connect(this.pan);
   this.lfo=ac.createOscillator();this.lfo.type='sawtooth';this.lfo.frequency.value=17;const lfoG=gain(.5);this.lfo.connect(lfoG);lfoG.connect(chop.gain);chop.gain.value=.5;this.lfo.start();
   /* Wind and rain. */
   this.windG=gain(0);const n5=noise(),f5=bp(420,.6);n5.connect(f5);f5.connect(this.windG);this.windG.connect(this.master);
   this.rainG=gain(0);const n6=noise(),f6=hp(2600);n6.connect(f6);f6.connect(this.rainG);this.rainG.connect(this.master);
   this.noise=noise;this.lp=lp;this.hp=hp;this.bp=bp;this.gain=gain;
   /* The radio. */
   const RV=root.CinderRadioVoice;
   if(RV&&RV.Speaker){this.radioBus=gain(1);const lim=ac.createDynamicsCompressor();lim.threshold.value=-6;lim.ratio.value=6;this.radioBus.connect(lim);lim.connect(this.master);this.speaker=new RV.Speaker(ac,this.radioBus,{volume:.95});}
   this.ready=true;return true;
  }catch(e){console.warn('air-view sound',e);this.ready=false;return false;}
 }
 setOn(on     ){this.on=on;if(!on)this.speaker?.stop();if(this.ready)this.master.gain.setTargetAtTime(on?this.vol:0,this.ac.currentTime,.15);}
 /* Every frame: what the aircraft is doing and where it is from the camera. */
 update(a     ,cam     ,env     ,dt     ){
  if(!this.ready||!a)return;
  const ac=this.ac,t=ac.currentTime;
  this.vol=+((document.querySelector('#volume')       )?.value??55)/100;
  this.master.gain.setTargetAtTime(this.on&&!this.muted&&(typeof audioOn==='undefined'||audioOn)?this.vol:0,t,.05);
  if(this.muted||typeof audioOn!=='undefined'&&!audioOn)this.speaker?.stop();
  if(root.CinderRadio&&!root.CinderRadio.listening)this.speaker?.stop();
  if(this.radioBus)this.radioBus.gain.setTargetAtTime(+((document.querySelector('#radioLevel')       )?.value??85)/100,t,.05);
  const d=v3.dist(a.p,cam.pos),near=1/(1+d/45);
  const right=v3.norm(v3.cross(v3.sub(cam.at,cam.pos),[0,1,0])),rel=v3.sub(a.p,cam.pos);
  if(this.pan.pan)this.pan.pan.setTargetAtTime(clamp(v3.dot(right,rel)/(Math.abs(d)+5),-1,1)*.8,t,.1);
  const jet=a.model.kind==='jet',rpm=a.rpm||0,inside=cam.inside?.35:1;
  this.eng.gain.setTargetAtTime(jet?(rpm*rpm*1.4+(rpm>.02?.05:0))*near*inside*1.6:0,t,.12);
  this.whine.frequency.setTargetAtTime(900+rpm*5200,t,.2);this.whineF.frequency.setTargetAtTime(1000+rpm*5200,t,.2);
  this.roarF.frequency.setTargetAtTime(500+rpm*900,t,.2);
  this.abG.gain.setTargetAtTime(jet?a.ab*near*2.6*inside:0,t,.1);
  const rr=a.rotorRpm||0;
  this.rotG.gain.setTargetAtTime(!jet?(rr*rr*1.6)*near*inside*1.5:0,t,.15);
  this.lfo.frequency.setTargetAtTime(2+rr*15,t,.2);
  const speed=v3.len(a.vel||[0,0,0]);
  this.windG.gain.setTargetAtTime(clamp(speed/150,0,1)*(cam.inside?.35:.12)+(env.storm?.25:.04),t,.3);
  this.rainG.gain.setTargetAtTime((env.rain||0)*(cam.inside?.35:.22),t,.4);
 }
 /* One-off noises: a catapult, the wire, a touchdown, a bomb, thunder. */
 event(kind     ,dist     ){
  if(!this.ready||!this.on)return;
  const ac=this.ac,t=ac.currentTime,near=1/(1+(dist||0)/80);
  const burst=(dur     ,freq     ,type     ,vol     ,att     )=>{const s=this.noise();const f=type==='lp'?this.lp(freq):type==='hp'?this.hp(freq):this.bp(freq,1.2);const g=this.gain(0);
   s.connect(f);f.connect(g);g.connect(this.master);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*near,t+(att||.01));g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.stop(t+dur+.1);};
  if(kind==='cat'){burst(1.4,180,'lp',1.6,.02);burst(2.6,2500,'hp',.35,.3);}
  else if(kind==='trap'){burst(1.8,700,'bp',.9,.03);burst(.5,120,'lp',1.4,.01);}
  else if(kind==='touch'){burst(.35,900,'bp',.5,.005);}
  else if(kind==='boom'){burst(2.5,140,'lp',2.2,.005);burst(.8,1400,'bp',.4,.005);}
  else if(kind==='thunder'){burst(5,90,'lp',1.6,.4);}
  else if(kind==='gun'){burst(1.2,600,'bp',.8,.01);}
 }
 say(text     ,opt     ){if(!this.ready||!this.on||this.muted||!this.speaker||root.CinderRadio&&!root.CinderRadio.listening)return null;try{return this.speaker.say(AV.spoken(text),{channel:'aviation',...opt});}catch(e){return null;}}
 stop(){if(!this.ready)return;this.speaker?.dispose();for(const s of [...this.sources,this.whine,this.lfo]){try{s.stop();s.disconnect();}catch(e){}}this.sources.clear();try{this.master.disconnect();}catch(e){}this.ready=false;}
}
AV.Sound=Sound;
/* What a line sounds like over the radio: numbers read out the way pilots and controllers read them. */
const WORDS=['zero','one','two','three','four','five','six','seven','eight','niner'];
AV.spoken=function(text     ){
 return String(text).replace(/(\d+)-(\d+)/g,(m,a,b)=>a+' '+b).replace(/\d/g,d=>' '+WORDS[+d]+' ').replace(/[·—–]/g,',').replace(/\s+/g,' ').trim();
};

/* ==== the window =========================================================================================== */

const css=document.createElement('style');
css.textContent=`
.av-win{position:fixed;z-index:2400;background:#05080a;border:1px solid #4d5d62;border-radius:7px;box-shadow:0 14px 50px #000c;display:flex;flex-direction:column;overflow:hidden;color:#e3e9ea;font:12px/1.35 var(--ui-font,system-ui)}
.av-win.mini{right:16px;bottom:16px;width:min(560px,calc(100vw - 32px));height:min(350px,calc(100vh - 80px))}
.av-win.full{inset:0;border-radius:0;border:0}
.av-win.hidden{display:none}
.av-bar{display:flex;align-items:center;gap:6px;padding:5px 7px;background:#151d20;border-bottom:1px solid #2b373b;flex:0 0 auto;cursor:move;user-select:none;flex-wrap:wrap}
.av-win.full .av-bar{cursor:default}
.av-title{font:700 11px/1.1 var(--ui-font);letter-spacing:.1em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:46%}
.av-title small{display:block;font:500 9px/1.3 var(--ui-mono,monospace);letter-spacing:.06em;color:#8fa3a9}
.av-sp{flex:1}
.av-bar button{font:600 9px/1 var(--ui-font);letter-spacing:.06em;padding:5px 6px;border-radius:3px;border:1px solid #3d4c51;background:#222d31;color:#d5e0e3;cursor:pointer}
.av-bar button:hover{background:#2e3b40}
.av-bar button.on{background:#3c7fa0;border-color:#5b9cbd;color:#fff}
.av-stage{position:relative;flex:1;min-height:0}
.av-stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:grab}
.av-cap{position:absolute;left:50%;bottom:9%;transform:translateX(-50%);max-width:82%;text-align:center;font:500 13px/1.4 var(--ui-font);color:#f3f6f7;text-shadow:0 1px 3px #000,0 0 10px #000a;pointer-events:none;transition:opacity .4s}
.av-win.mini .av-cap{font-size:11px;bottom:6%}
.av-radio{position:absolute;left:10px;top:10px;display:flex;flex-direction:column;gap:4px;max-width:70%;pointer-events:none}
.av-radio div{background:#0b1215cc;border-left:3px solid #5b9cbd;padding:4px 7px;border-radius:3px;font:11px/1.35 var(--ui-mono,monospace);color:#dbe7ea;animation:avIn .25s ease-out}
.av-radio div b{color:#9fd0e8;font-weight:600;margin-right:6px}
.av-radio div.red{border-left-color:#d77a63}.av-radio div.red b{color:#f0b2a2}
.av-act{position:absolute;right:10px;top:10px;font:600 9px/1.3 var(--ui-mono,monospace);letter-spacing:.1em;color:#cfdde1;background:#0b1215b0;padding:4px 7px;border-radius:3px;pointer-events:none;text-align:right}
.av-act small{display:block;color:#8fa3a9;font-weight:500}
.av-end{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#05080acc;flex-direction:column;gap:10px;text-align:center;padding:20px}
.av-end h3{margin:0;font:700 15px/1.2 var(--ui-font);letter-spacing:.08em}
.av-end p{margin:0;color:#b9c7cb;max-width:520px}
.av-end button{font:600 10px/1 var(--ui-font);letter-spacing:.06em;padding:7px 10px;border-radius:4px;border:1px solid #5b9cbd;background:#3c7fa0;color:#fff;cursor:pointer}
.av-fade{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .25s}
.av-nogl{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#b9c7cb;padding:20px;text-align:center}
@keyframes avIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
`;
document.head.append(css);
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
const esc=(s     )=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]       );
AV.el=el;AV.esc=esc;

let WIN     =null;
function makeWindow(){
 const w=el('div','av-win mini hidden');
 w.innerHTML=`<div class="av-bar"><div class="av-title"><span class="t"></span><small class="s"></small></div><div class="av-sp"></div>
  <button data-k="play" title="Pause or run the film (Space)">❚❚</button><button data-k="speed" title="Film speed">1×</button><button data-k="skip" title="Skip to what happens next">SKIP ›</button>
  <button data-cam="cine" title="The director's cut">CINEMA</button><button data-cam="chase" title="Behind the aircraft">CHASE</button><button data-cam="cockpit" title="From the cockpit">COCKPIT</button><button data-cam="ground" title="From the tower, the deck or the ground">GROUND</button><button data-cam="orbit" title="Drag to look round it">ORBIT</button>
  <button data-k="hold" title="While the film is open it sets the pace of the war; press to let the war run at its own speed instead">WAR HELD</button><button data-k="films" title="Battle passes open this window as they are flown (Hunters 4.2, battle-air.js). Press to stop them opening.">PASS FILMS ON</button><button data-k="snd" title="Sound">♫</button><button data-k="cc" title="Captions">CC</button><button data-k="size" title="Full screen or the corner (F)">⤢</button><button data-k="close" title="Close (Esc)">×</button></div>
  <div class="av-stage"><canvas></canvas><div class="av-radio"></div><div class="av-act"></div><div class="av-cap"></div><div class="av-fade"></div></div>`;
 document.body.append(w);
 const q=(s     )=>w.querySelector(s);
 const W2     ={el:w,canvas:q('canvas'),title:q('.av-title .t'),sub:q('.av-title .s'),radio:q('.av-radio'),act:q('.av-act'),cap:q('.av-cap'),fade:q('.av-fade'),stage:q('.av-stage'),renderer:null,film:null,mode:'mini',cc:true,raf:0,last:0};
 w.addEventListener('click',(e     )=>{
  const b=e.target.closest('button');if(!b)return;
  const F     =W2.film;
  if(b.dataset.cam){if(F){F.rig.mode=b.dataset.cam;F.rig.cut=true;}syncBar();return;}
  const k=b.dataset.k;
  if(k==='close')AV.close();
  else if(k==='size')setMode(W2.mode==='mini'?'full':'mini');
  else if(k==='play'&&F){F.paused=!F.paused;syncBar();}
  else if(k==='speed'&&F){const S=[.5,1,2,4];F.speed=S[(S.indexOf(F.speed)+1)%S.length];syncBar();}
  else if(k==='skip'&&F)F.skip();
  else if(k==='snd'&&F){F.sound.setOn(!F.sound.on);if(F.sound.on)F.sound.start();syncBar();}
  else if(k==='cc'){W2.cc=!W2.cc;syncBar();}
  else if(k==='hold'&&F&&F.war){F.hold=!F.hold;const UI=root.CinderWarUI;if(UI&&UI.api){UI.api.paused=F.hold;}syncBar();}
  else if(k==='films'&&root.CinderBattleAir){root.CinderBattleAir.films=!root.CinderBattleAir.films;if(!root.CinderBattleAir.films)AV.close();syncBar();}
 });
 /* Dragging the bar moves the mini window; dragging the picture looks round. */
 const bar=q('.av-bar');let drag     =null;
 bar.addEventListener('pointerdown',(e     )=>{if(W2.mode!=='mini'||e.target.closest('button'))return;const r=w.getBoundingClientRect();drag={x:e.clientX,y:e.clientY,l:r.left,t:r.top};bar.setPointerCapture(e.pointerId);});
 bar.addEventListener('pointermove',(e     )=>{if(!drag)return;w.style.left=clamp(drag.l+e.clientX-drag.x,0,innerWidth-120)+'px';w.style.top=clamp(drag.t+e.clientY-drag.y,0,innerHeight-60)+'px';w.style.right='auto';w.style.bottom='auto';});
 bar.addEventListener('pointerup',()=>{drag=null;});
 let look     =null;
 W2.canvas.addEventListener('pointerdown',(e     )=>{look={x:e.clientX,y:e.clientY};W2.canvas.setPointerCapture(e.pointerId);});
 W2.canvas.addEventListener('pointermove',(e     )=>{if(!look||!W2.film)return;const R=W2.film.rig;if(R.mode!=='orbit'){R.mode='orbit';R.fromCurrent=true;syncBar();}
  R.orbit.yaw-=(e.clientX-look.x)*.006;R.orbit.pitch=clamp(R.orbit.pitch+(e.clientY-look.y)*.005,-.2,1.45);look={x:e.clientX,y:e.clientY};});
 W2.canvas.addEventListener('pointerup',()=>{look=null;});
 W2.canvas.addEventListener('wheel',(e     )=>{if(!W2.film)return;e.preventDefault();const R=W2.film.rig;if(R.mode!=='orbit'){R.mode='orbit';R.fromCurrent=true;syncBar();}R.orbit.dist=clamp(R.orbit.dist*Math.exp(e.deltaY*.0012),2,4000);},{passive:false});
 W2.canvas.addEventListener('dblclick',()=>setMode(W2.mode==='mini'?'full':'mini'));
 addEventListener('keydown',(e     )=>{
  if(w.classList.contains('hidden')||e.target .matches&&e.target .matches('input,select,textarea'))return;
  /* A pass film that opened itself over a battle keeps its hands off the battle's keys (C, F, Space) unless it
     is full screen; Escape still closes it. */
  const battleFilm=W2.film&&W2.film.src&&W2.film.src.demo&&W2.film.src.demo.battle&&W2.mode!=='full';
  if(battleFilm&&e.code!=='Escape')return;
  if(e.code==='Escape'){if(W2.mode==='full')setMode('mini');else AV.close();e.stopPropagation();}
  else if(e.code==='KeyF'&&!e.ctrlKey){const tk=W2.mode==='full'?taker(W2.film):null;if(tk){if(!e.repeat)tk(W2.film,true);}else setMode(W2.mode==='mini'?'full':'mini');e.preventDefault();e.stopPropagation();}
  else if(e.code==='Space'&&W2.film&&W2.mode==='full'){W2.film.paused=!W2.film.paused;syncBar();e.preventDefault();e.stopPropagation();}
  else if(e.code==='KeyC'&&W2.film){const M=['cine','chase','cockpit','ground','orbit'],R=W2.film.rig;R.mode=M[(M.indexOf(R.mode)+1)%M.length];R.cut=true;syncBar();e.stopPropagation();}
 },true);
 WIN=W2;
 return W2;
}
function setMode(m     ){if(!WIN)return;WIN.mode=m;WIN.el.classList.toggle('mini',m==='mini');WIN.el.classList.toggle('full',m==='full');if(m==='full'){WIN.el.style.left=WIN.el.style.top=WIN.el.style.right=WIN.el.style.bottom='';}syncBar();}
function syncBar(){
 if(!WIN)return;const F=WIN.film,w=WIN.el;
 for(const b of w.querySelectorAll('[data-cam]'))b.classList.toggle('on',!!F&&F.rig.mode===b.dataset.cam);
 const q=(s     )=>w.querySelector(s);
 q('[data-k="play"]').textContent=F&&F.paused?'▶':'❚❚';q('[data-k="speed"]').textContent=(F?F.speed:1)+'×';
 q('[data-k="snd"]').classList.toggle('on',!!F&&F.sound.on);q('[data-k="cc"]').classList.toggle('on',WIN.cc);
 q('[data-k="size"]').textContent=WIN.mode==='mini'?'⤢':'⤡';
 const hb=q('[data-k="hold"]');hb.style.display=F&&F.war?'':'none';hb.textContent=F&&F.hold?'WAR HELD':'WAR RUNNING';hb.classList.toggle('on',!!F&&F.hold);
 const fb=q('[data-k="films"]');if(fb){const battle=!!(F&&F.src&&F.src.demo&&F.src.demo.battle);fb.style.display=battle?'':'none';const on=!root.CinderBattleAir||root.CinderBattleAir.films;fb.textContent=on?'PASS FILMS ON':'PASS FILMS OFF';fb.classList.toggle('on',on);}
 WIN.cap.style.display=WIN.cc?'':'none';
}
AV.window=()=>WIN;

/* ==== the camera =========================================================================================== */

class Rig{                                                                                                                                                                                                                                                                                                                                                
 constructor(){this.mode='cine';this.pos=[0,6,30];this.at=[0,2,0];this.fov=50*DEG;this.orbit={yaw:.7,pitch:.22,dist:40};this.cut=true;this.shot=null;this.shotT=0;this.vel=[0,0,0];this.inside=false;this.up=[0,1,0];}
 /* `S` is what the scene offers: the focus, the ground point, the director's shots for this moment. */
 update(film     ,dt     ){
  const a=film.star,S=film.scene,act=film.act;
  const focus=film.focusPoint();
  let want=null;
  this.inside=false;this.up=[0,1,0];
  if(this.mode==='cine'){
   const shots=act&&act.shots?act.shots(film,film.actT):null;
   if(shots&&shots.length){
    /* A shot can say when it is worth taking (`when`): the director moves on as soon as it is not, and
       picks the next one that is. */
    const ok=(s     )=>!s.when||s.when(film);
    const cur=this.shotAct===act?shots[this.shotIdx]:null;
    if(!cur||this.shotT>=(cur.dur||8)||!ok(cur)||this.cut){
     const from=this.shotAct===act?(this.shotIdx||0)+1:0;let pick=-1;
     for(let k=0;k<shots.length;k++){const i=(from+k)%shots.length;if(ok(shots[i])){pick=i;break;}}
     if(pick<0)pick=from%shots.length;
     if(pick!==this.shotIdx||this.shotAct!==act||this.shotT>=(cur&&cur.dur||8)){this.shotT=0;film.flash();}
     this.shotIdx=pick;this.shotAct=act;this.cut=true;}
    const sh=shots[this.shotIdx];this.shot=sh;
    want=sh.cam(film,this.shotT,film.actT);
    /* A camera a long way from its subject is a long lens: the subject is kept a third of the frame. */
    if(want&&!want.near&&want.auto!==false&&a){const d=v3.dist(want.pos,want.at),size=(want.size||a.model.len)*1.7;want.fov=Math.min(want.fov||50*DEG,Math.max(2.2*DEG,2*Math.atan(size/Math.max(1,d))));}
    this.shotT+=dt;
   }else want=this.chase(film,a);
  }
  else if(this.mode==='chase')want=this.chase(film,a);
  else if(this.mode==='cockpit'&&a){const M=AV.aircraftMatrix(a),ck=a.model.cockpit;const eye=m4.point(M,[ck[0]+.05,ck[1]+.12,ck[2]]);const fw=m4.dir(M,[1,-.05,0]);this.inside=true;
   want={pos:eye,at:v3.add(eye,v3.mul(fw,100)),fov:68*DEG,near:.05,up:m4.dir(M,[0,1,0]),hidePilot:true};}
  else if(this.mode==='ground'){const g=S.groundCam?S.groundCam(film):null;want=g?{pos:g,at:focus,fov:clamp(2*Math.atan(30/v3.dist(g,focus)),4*DEG,55*DEG)}:this.chase(film,a);}
  else{
   if(this.fromCurrent){const d=v3.sub(this.pos,focus);this.orbit.dist=clamp(v3.len(d),3,4000);this.orbit.yaw=Math.atan2(d[2],d[0]);this.orbit.pitch=Math.asin(clamp(d[1]/(this.orbit.dist||1),-1,1));this.fromCurrent=false;}
   const o=this.orbit,c=Math.cos(o.pitch);
   want={pos:v3.add(focus,[Math.cos(o.yaw)*c*o.dist,Math.sin(o.pitch)*o.dist,Math.sin(o.yaw)*c*o.dist]),at:focus,fov:45*DEG};
  }
  if(!want)return;
  /* (a director's shot from inside a cabin says so, and is heard from inside: Tankers aloft) */
  if(want.inside)this.inside=true;
  /* Never under the ground or the deck. */
  const gy=film.groundAt?film.groundAt(want.pos[0],want.pos[2]):0;
  if(want.pos[1]<gy+.4&&!want.near)want.pos[1]=gy+.4;
  if(this.cut||this.mode==='cockpit'||want.lock){this.pos=want.pos.slice();this.at=want.at.slice();this.cut=false;}
  else{const k=1-Math.exp(-dt*(want.stiff||5));this.pos=v3.lerp(this.pos,want.pos,k);this.at=v3.lerp(this.at,want.at,1-Math.exp(-dt*(want.stiff||5)*1.6));}
  this.fov=want.fov||50*DEG;this.near=want.near||(v3.dist(this.pos,this.at)>400?2:.25);this.hidePilot=!!want.hidePilot;this.far=want.far||70000;
  if(want.up)this.up=want.up;
  if(want.shake){const s=want.shake;this.pos=v3.add(this.pos,[(Math.random()-.5)*s,(Math.random()-.5)*s,(Math.random()-.5)*s]);}
 }
 chase(film     ,a     ){
  if(!a)return{pos:[30,8,30],at:[0,2,0],fov:50*DEG};
  const M=AV.aircraftMatrix(a),L=a.model.len;
  const air=a.p[1]-(film.groundAt?film.groundAt(a.p[0],a.p[2]):0)>8;
  const back=air?m4.point(M,[-L*2.6,L*.55,L*.35]):[a.p[0]-AV.fwdOf(a.yaw)[0]*L*2.2+0,a.p[1]+L*.45,a.p[2]-AV.fwdOf(a.yaw)[2]*L*2.2];
  return{pos:back,at:m4.point(M,[L*.6,0,0]),fov:55*DEG,stiff:air?3:4};
 }
}
AV.Rig=Rig;

/* ==== the film ============================================================================================= */

/* A film follows one subject. `src` says what: {war, id} for an aircraft of the war, {demo:{...}} for one that
   is only being shown. The scene, its people and its acts come from air-scenes.js. */
class Film{                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        
 constructor(src     ,opts     ){
  this.src=src;this.opts=opts||{};this.hold=this.opts.hold!==false&&!!src.war;
  this.speed=1;this.paused=false;this.t=0;this.actT=0;this.act=null;this.queue=[];this.ended=null;
  this.fx=new Particles();this.fxA=new FxBuf();this.fxB=new FxBuf();this.shadowBuf=new FxBuf();
  this.rig=new Rig();this.sound=new Sound();this.captions=[];this.radioLines=[];
  this.memo={};this.events=[];
  this.radioCursor=src.war?.air?.radioSerial||0;
  this.refreshSim();
  this.env=this.makeEnv();
  this.scene=AV.SCENES.build(this);
  this.star=this.scene.star;
  this.lastState=this.simState;
  this.plan(this.simState,true);
 }
 /* What the war says the aircraft is doing now. */
 refreshSim(){
  const s=this.src;
  if(s.war){
   const W=root.CinderWar,war=s.war,a=war.air&&war.air.aircraft.find((x     )=>x.id===s.id);
   this.a=a||null;this.base=a?W.airBase(war,a.base):null;
   this.simState=a?a.state:'gone';this.war=war;
   this.minutes=war.time%1440;this.weather=war.weather.kind;
  }else{
   const d=s.demo||{};this.a=null;this.base=null;this.simState=this.demoState||d.from||'preflight';this.minutes=d.minutes!=null?d.minutes:this.minutes!=null?this.minutes:10*60;this.weather=d.weather||'CLEAR';
  }
 }
 makeEnv(){const S=this.scene;return AV.envFor(this.minutes,this.weather,{turn:S&&S.sunTurn||this.sunTurn||0,sun:this.sunDir||null,moon:this.moonK});}
 /* What the film is going to show of this state, in order. */
 plan(state     ,first      ){
  const acts=AV.SCENES.plan(this,state,first)||[];
  this.queue=acts.slice();
  if(first||!this.act||this.act.interruptible!==false){this.next();}
 }
 next(){
  this.events=[];this.memo={};
  const name=this.queue.shift();
  const A=name&&AV.SCENES.acts[name];
  this.actName=name||null;
  this.act=A||null;this.actT=0;this.rig.cut=this.rig.mode==='cine';
  if(A&&A.enter)A.enter(this,this.scene);
  if(!A){this.idle=true;}else this.idle=false;
 }
 /* SKIP: on to whatever comes next — in the war, the next thing that happens to the aircraft. */
 skip(){
  if(this.ended)return;
  if(this.queue.length){this.next();return;}
  if(this.hold&&this.war){const before=this.simState;this.advanceUntil(()=>{this.refreshSim();return this.simState!==before;},24*60);}
  else if(this.act)this.actT=Math.max(this.act.dur||0,1e6);
 }
 /* Ask the war to move on, a minute at a time, until `pred` is true or `max` minutes have gone. */
 advanceUntil(pred     ,max     ){
  if(!this.war)return false;
  const UI=root.CinderWarUI,W=root.CinderWar;
  for(let i=0;i<(max||60);i++){
   if(pred())return true;
   if(this.war.result)return false;
   if(UI&&UI.api&&UI.api.advance)UI.api.advance(1);else W.step(this.war,1);
  }
  return pred();
 }
 /* The war's clock, moved on at the film's pace (`perSec` war minutes a real second). */
 pace(dt     ,perSec     ){
  if(!this.hold||!this.war||this.paused)return;
  this.paceAcc=(this.paceAcc||0)+dt*perSec;
  const n=Math.floor(this.paceAcc);
  if(n>0){this.paceAcc-=n;const UI=root.CinderWarUI;if(UI&&UI.api&&UI.api.advance)UI.api.advance(n);else root.CinderWar.step(this.war,n);}
 }
 caption(text     ,dur     ){this.captions.push({text,t:this.t,dur:dur||6});}
 after(seconds     ,fn     ){this.events.push({at:this.t+seconds,fn});}
 /* A radio call: shown, and spoken through the radio voice. */
 radio(who     ,text     ,opt     ){
  opt=opt||{};
  this.radioLines.push({who,text,t:this.t,dur:opt.dur||7,red:!!opt.red});
  if(this.radioLines.length>4)this.radioLines.shift();
  if(!opt.silent)this.sound.say(text,{id:opt.voice||who,quality:opt.quality==null?.85:opt.quality,stress:opt.stress||0,channel:opt.channel||'aviation',maxWait:6});
 }
 /* Once per act: things that should only happen once while an act runs. */
 once(key     ){if(this.memo[this.actName+':'+key])return false;this.memo[this.actName+':'+key]=true;return true;}
 flash(){if(WIN&&WIN.film===this){WIN.fade.style.transition='none';WIN.fade.style.opacity=.42;requestAnimationFrame(()=>{WIN.fade.style.transition='opacity .35s';WIN.fade.style.opacity=0;});}}
 focusPoint(){const S=this.scene;if(S.focus)return S.focus(this);const a=this.star;return a?a.p.slice():[0,2,0];}
 groundAt(x     ,z     ){return this.scene.groundAt?this.scene.groundAt(x,z):0;}
 end(title     ,text     ){this.ended={title,text};}
 update(dt     ){
  if(this.paused||this.ended)return;
  const d=dt*this.speed;
  this.t+=d;
  const due=this.events.filter((e     )=>e.at<=this.t);this.events=this.events.filter((e     )=>e.at>this.t);for(const e of due)e.fn();
  this.refreshSim();
  for(const r of this.war?.air?.radio||[]){if(r.id<=this.radioCursor)continue;this.radioCursor=r.id;if(r.aircraft===this.src.id&&this.war.time-r.time<4)this.radio(r.fromCall,r.text,{voice:r.voiceId,quality:r.quality,channel:r.channel});}
  const now=this.simState;
  /* The war has moved on under the film. */
  if(now!==this.lastState){
   const prev=this.lastState;this.lastState=now;
   const urgent=AV.SCENES.urgent&&AV.SCENES.urgent(this,prev,now);
   if(urgent||!this.queue.length&&(!this.act||this.act.hold||this.act.interruptible!==false&&this.actT>=(this.act.dur||0)))this.plan(now);
   else this.pending=now;
  }
  if(this.act){
   this.act.run(this,this.scene,this.actT,d);
   this.actT+=d;
   const done=this.act.hold?(this.act.until?this.act.until(this,this.scene):false):this.actT>=(this.act.dur||0);
   if(done){
    if(this.queue.length)this.next();
    else if(this.pending){const p=this.pending;this.pending=null;this.plan(p);}
    else if(this.act&&!this.act.hold){
     const after=AV.SCENES.after&&AV.SCENES.after(this,this.actName);
     if(after){this.queue=after.slice();this.next();}
     else if(AV.SCENES.wait){const w=AV.SCENES.wait(this,this.simState);if(w&&w!==this.actName){this.queue=[w];this.next();}}
    }
   }
  }else if(AV.SCENES.idleAct)AV.SCENES.idleAct(this,d);
  if(this.scene.update)this.scene.update(this,d);
  this.fx.update(d,this.scene.wind||[0,0,0]);
  this.env=this.makeEnv();this.env.time=this.t;
  if(this.scene.envTweak)this.scene.envTweak(this,this.env);
 }
 /* Everything to draw, for the renderer. */
 drawList(){
  const D={opaque:[],decal:[],glass:[],emis:[],lights:[],spot:null,fx:this.fxA,add:this.fxB,shadow:this.shadowBuf};
  this.fxA.clear();this.fxB.clear();this.shadowBuf.clear();
  this.scene.draw(this,D);
  this.fx.write(this.fxA,this.fxB);
  AV.weatherFx(this,D);
  return D;
 }
}
AV.Film=Film;

/* Rain round the camera, and lightning in a storm. */
AV.weatherFx=function(film     ,D     ){
 const E=film.env,cam=film.rig.pos;
 if(E.rain>0){
  const n=Math.round(1600*E.rain),t=film.t,wind=film.scene.wind||[0,0,0];
  const box=36,fall=9.5;
  for(let i=0;i<n;i++){
   const hx=hashf(i*3+1),hy=hashf(i*7+2),hz=hashf(i*11+3);
   const y=((hy*box*2-t*fall)%(box*2)+box*2)%(box*2)-box;
   const x=((hx*box*2+wind[0]*t*.5-cam[0])%(box*2)+box*2)%(box*2)-box,z=((hz*box*2+wind[2]*t*.5-cam[2])%(box*2)+box*2)%(box*2)-box;
   const p=[cam[0]+x,cam[1]+y,cam[2]+z];
   const g=film.groundAt(p[0],p[2]);if(p[1]<g)continue;
   const lit=.55+E.daylight*1.6;
   D.fx.push(p[0],p[1],p[2],.012,lit*.7,lit*.75,lit*.8,.42,wind[0]*.04,-fall*.07,wind[2]*.04,2);
  }
 }
 if(E.storm){
  if(!film.nextBolt||film.t>film.nextBolt){film.nextBolt=film.t+6+Math.random()*14;film.bolt=film.t;setTimeout(()=>film.sound.event('thunder',600+Math.random()*1500),900+Math.random()*2500);}
  const k=film.t-(film.bolt||-9);E.flash=k<.5?(k<.08||k>.18&&k<.24?1.6:.2):0;
 }
};

/* ==== running a film in the window ========================================================================= */

function loop(now     ){
 if(!WIN||!WIN.film){WIN&&(WIN.raf=0);return;}
 const dt=Math.min(.1,(now-(WIN.last||now))/1000);WIN.last=now;
 if(dt>1e-4)AV.tau=dt;
 frame(dt);
 WIN.raf=requestAnimationFrame(loop);
}
function frame(dt     ){
 const F     =WIN&&WIN.film;if(!F)return;
 try{
  F.update(dt);
  F.rig.update(F,dt);
  const D=F.drawList();
  const C={pos:F.rig.pos,at:F.rig.at,up:F.rig.up,fov:F.rig.fov,near:F.rig.near,far:F.rig.far};
  if(WIN.renderer&&WIN.renderer.ok)WIN.renderer.render(C,F.env,D);
  F.sound.muted=F.paused||!!F.ended;
  F.sound.update(F.star,{pos:F.rig.pos,at:F.rig.at,inside:F.rig.inside},F.env,dt);
  paintText(F);
 }catch(e){console.warn('air view',e);AV.lastError=e;}
}
/* One frame by hand, for tests and for a pane that does not animate. */
AV.step=function(dt     ,n     ){for(let i=0;i<(n||1);i++)frame(dt||1/30);};
function paintText(F     ){
 const t=F.t;
 const cap=F.captions.filter((c     )=>t-c.t<c.dur).pop();
 const txt=cap?cap.text:'';
 if(WIN.cap.textContent!==txt)WIN.cap.textContent=txt;
 WIN.cap.style.opacity=cap?1:0;
 const lines=F.radioLines.filter((l     )=>t-l.t<l.dur);
 const key=lines.map((l     )=>l.t).join(',');
 if(WIN.radio.dataset.k!==key){WIN.radio.dataset.k=key;WIN.radio.innerHTML='';for(const l of lines){const d=el('div',l.red?'red':null);d.append(el('b',null,l.who));d.append(document.createTextNode(l.text));WIN.radio.append(d);}}
 const info=AV.SCENES.describe?AV.SCENES.describe(F):{title:'',sub:'',act:''};
 if(WIN.title.textContent!==info.title)WIN.title.textContent=info.title;
 if(WIN.sub.textContent!==info.sub)WIN.sub.textContent=info.sub;
 const ah=esc(info.act||'')+(info.actSub?'<small>'+esc(info.actSub)+'</small>':'');if(WIN.act.innerHTML!==ah)WIN.act.innerHTML=ah;
 if(F.ended&&!WIN.endShown){WIN.endShown=true;const box=el('div','av-end');box.append(el('h3',null,F.ended.title));box.append(el('p',null,F.ended.text||''));
  const row=el('div');const b=el('button',null,'CLOSE');b.onclick=()=>AV.close();row.append(b);
  if(F.src.war&&AV.SCENES.nextSubject){const n=AV.SCENES.nextSubject(F);if(n){const b2=el('button',null,'WATCH '+n.name.toUpperCase());b2.style.marginLeft='6px';b2.onclick=()=>AV.watch(F.src.war,n.id,{hold:F.hold,mode:WIN.mode});row.append(b2);}}
  box.append(row);WIN.stage.append(box);WIN.endBox=box;
  if(WIN.mode==='mini'&&F.opts.autoClose!==false)setTimeout(()=>{if(WIN&&WIN.film===F)AV.close();},12000);}
}

/* ==== the public face ====================================================================================== */

function show(src     ,opts     ){
 opts=opts||{};
 if(!AV.SCENES){console.warn('air-scenes.js is not loaded');return null;}
 const W2     =WIN||makeWindow();
 if(W2.film){W2.film.sound.stop();}
 if(W2.endBox){W2.endBox.remove();W2.endBox=null;}W2.endShown=false;
 W2.el.classList.remove('hidden');
 setMode(opts.mode||W2.mode||'mini');
 if(!W2.renderer){W2.renderer=new Renderer(W2.canvas,{maxDpr:1.5});
  if(!W2.renderer.ok){const n=el('div','av-nogl','This browser cannot draw the air viewer (it needs WebGL 2).');W2.stage.append(n);}}
 let F     =null;
 try{F=new Film(src,opts);}catch(e){console.warn('air view',e);AV.close();return null;}
 W2.film=F;
 if(opts.camera)F.rig.mode=opts.camera;
 F.sound.on=opts.sound!==false&&AV.soundOn!==false;
 if(F.sound.on)F.sound.start();
 /* While the film paces the war, the war's own clock is stopped. */
 if(F.hold&&root.CinderWarUI&&root.CinderWarUI.api)root.CinderWarUI.api.paused=true;
 syncBar();
 W2.last=0;if(!W2.raf)W2.raf=requestAnimationFrame(loop);
 return F;
}
/* Watch an aircraft of the war. */
AV.watch=function(war     ,id     ,opts     ){return show({war,id},opts);};
/* Show an aircraft that is not in a war: `demo` {model, team, base:'airfield'|'carrier', from, weather, minutes}. */
AV.demo=function(demo     ,opts     ){return show({demo},Object.assign({hold:false},opts||{}));};
AV.close=function(){
 if(!WIN)return;
 const F=WIN.film;
 if(F){F.sound.stop();if(F.hold&&F.war&&root.CinderWarUI&&root.CinderWarUI.toast)root.CinderWarUI.toast('The war is paused where the film left it. Press RUN when you are ready.');}
 WIN.film=null;WIN.el.classList.add('hidden');
 if(WIN.endBox){WIN.endBox.remove();WIN.endBox=null;}
 if(WIN.raf){cancelAnimationFrame(WIN.raf);WIN.raf=0;}
};
AV.isOpen=()=>!!(WIN&&WIN.film);
/* Whether a film fills the screen: the battle behind it is out of sight, and its keys are the film's (command-ui.js and
   operation-controls.js stand aside while it does). (Tankers aloft) */
AV.full=()=>!!(WIN&&WIN.film&&WIN.mode==='full');
/* Whether a film is setting the pace of the war: the war screen does not run its own clock meanwhile. */
AV.holding=()=>!!(WIN&&WIN.film&&WIN.film.hold&&!WIN.film.ended);
AV.film=()=>WIN&&WIN.film;
AV.setMode=setMode;
})(typeof globalThis!=='undefined'?globalThis:this);
