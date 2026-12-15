/* GENERATED from src/camera-lens.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* A camera's lens and sensor (The face 7.365).

   The battle's cameras (gl-world.ts GL.camShot: a gunship's sight, a pilot's eye, the camera on a pilot's panel) each drew
   the world as a pinhole draws it: straight lines straight, a field of a hundred degrees stretched hard toward its
   corners, one exposure whatever was in the picture. A camera bolted into a cockpit is a device with a lens and a sensor
   of its own, and its picture is theirs. This file is that device, for any camera that asks for it (cam.lens):

     THE LENS       where a ray that comes in at an angle theta off the lens's line lands on the sensor, r from its
                    middle. One family covers the lenses there are (Fleck 1995), by one number k:
                        r = f tan(k theta) / k       k = 1    a pinhole (rectilinear): straight lines stay straight,
                                                              the edge of a wide field is stretched without limit
                                                     k = 1/2  stereographic: a small action camera's fisheye; shapes
                                                              keep their shape, straight lines off the middle bow
                        r = f theta                  k = 0    equidistant: equal angles, equal distances
                    f is fixed by the field: the edge of the picture (r = 1, half its width) is half the field across.
                    The battle is drawn once as a pinhole sees it, wide enough to hold the whole field and fine enough
                    that the middle of the lens's picture is as sharp as its screen (source), and each point of the
                    lens's picture takes its light from where its own ray lands in that (the pass below). A point of the
                    world is put on the lens's picture by the same law (project), so a mark drawn over the picture sits
                    on what it marks.
     ITS COLOURS    a simple lens bends blue a little more than red: toward the edge the three colours of a bright
                    edge part by a few thousandths of the picture (ca), as they do in a cheap wide lens.
     ITS EDGE       less light reaches the edge of a wide lens's picture than its middle (vig).
     THE SENSOR     meters the middle of its picture and sets its own exposure to bring that to a middle grey, not at
                    once: with a lag (tau), as such a camera does. A rocket lit in front of it burns the picture out and
                    then, as the exposure comes down, leaves the cockpit dark until it has gone; a camera looking at a
                    man against a bright sky lifts him and lets the sky go white. What it cannot hold it clips, with a
                    short shoulder. Its grain shows when it has had to lift a dim picture.

   The pass runs on the picture GL.camShot has just drawn into the corner of the drawing buffer: copied to a texture,
   metered into one texel that is kept from picture to picture (the lag), and drawn back through the lens at the size of
   the camera's screen. Three small draws; nothing is read back from the card.

   Presentation only: it changes no battle. The law and its numbers are plain functions here, tested without a page. */
(function(){
'use strict';
const root     =typeof window!=='undefined'?window:globalThis,DEG=Math.PI/180;
const LENSES     ={
 /* a small action camera's, as fitted in cockpits: a stereographic fisheye 118 degrees across its picture (EST: the
    wide setting of such cameras is 118 to 123); its colours part by 0.15% of the picture at its edge, its edge is a
    third darker; the sensor finds its exposure in half a second, aims the middle of its picture at grey (a fifth of
    white, in light) and can lift or cut by the gains given */
 action:{label:'action camera, wide',k:.5,hfov:118*DEG,ca:.0015,vig:.3,tau:.5,grey:.2,gain:[.4,2.4]},
};
/* the lens's focal length in half-widths of its picture, from its field */
function focal(L     )        {const a=L.hfov/2;return L.k>1e-6?L.k/Math.tan(L.k*a):1/a;}
/* where a ray theta off the line lands (half-widths from the middle), and the angle of a ray that lands at r */
function radius(L     ,th        )        {const f=focal(L);return L.k>1e-6?f*Math.tan(Math.min(L.k*th,1.55))/L.k:f*th;}
function angle(L     ,r        )        {const f=focal(L);return L.k>1e-6?Math.atan(L.k*r/f)/L.k:r/f;}
/* The pinhole picture the lens's is taken from, for a screen w by h: wide enough for the screen's corner (its field
   up and across, as tangents), and as many pixels across as give the middle of the lens's picture a pixel of this for
   each of its own (scale: f times the tangent), no larger than the drawing buffer has room for (maxW, maxH). */
function source(L     ,w        ,h        ,maxW        ,maxH        ){
 const a=h/w,rc=Math.hypot(1,a),thc=Math.min(angle(L,rc),86*DEG),tanH=Math.tan(thc)/rc,want=focal(L)*tanH;
 let sw=Math.max(16,Math.round(w*want)),sh=Math.max(16,Math.round(sw*a));
 if(sw>maxW){sw=Math.floor(maxW);sh=Math.round(sw*a);}
 if(sh>maxH){sh=Math.floor(maxH);sw=Math.round(sh/a);}
 const tanV=tanH*sh/sw;
 return{w:sw,h:sh,tanH,tanV,fovY:2*Math.atan(tanV),fovH:2*Math.atan(tanH),want,scale:sw/w,edge:thc};
}
/* a point in the camera's own lines (x to its right, y up, d along its line) on a screen w by h: {x, y} in pixels, or
   null behind the lens's field */
function project(L     ,x        ,y        ,d        ,w        ,h        ){
 const rho=Math.hypot(x,y),th=Math.atan2(rho,d);
 if(th>(L.k>1e-6?Math.min(1.5,1.5/L.k):3))return null;
 const k=rho>1e-9?radius(L,th)/rho:0;
 return{x:w/2+w/2*k*x,y:h/2-w/2*k*y,d:Math.hypot(rho,d)};
}
/* the sensor's exposure: the gain that brings a metered light m (0 to 1, in light) to its grey, within what it can do */
function gain(L     ,m        )        {return Math.max(L.gain[0],Math.min(L.gain[1],L.grey/Math.max(m,.004)));}
/* the share of the way to a new reading the meter goes in dt seconds */
function settle(L     ,dt        )        {return dt>=0?1-Math.exp(-dt/Math.max(L.tau,1e-3)):1;}
const CL     ={on:true,LENSES,focal,radius,angle,source,project,gain,settle,pass:null,stats:{passes:0,failed:false}};
root.CinderCameraLens=CL;
if(typeof document==='undefined')return;

/* ---- the pass ---------------------------------------------------------------------------------------------------------- */
const VS=`#version 300 es
layout(location=0)in vec2 aCorner;
out vec2 vUv;
void main(){vUv=aCorner*.5+.5;gl_Position=vec4(aCorner,0.,1.);}`;
/* the meter: the light of the middle of the picture (its centre twice, six points round it), eased toward from the
   last reading; kept as its root, for an eight-bit texel's sake */
const METER_FS=`#version 300 es
precision highp float;
uniform sampler2D uImg;uniform sampler2D uPrev;uniform vec4 uM;
in vec2 vUv;out vec4 o;
float lum(vec2 uv){vec3 c=pow(textureLod(uImg,uv,uM.x).rgb,vec3(2.2));return dot(c,vec3(.2126,.7152,.0722));}
void main(){
 float cur=(2.*lum(vec2(.5,.5))+lum(vec2(.36,.42))+lum(vec2(.64,.42))+lum(vec2(.36,.6))+lum(vec2(.64,.6))+lum(vec2(.5,.34))+lum(vec2(.5,.68)))/8.;
 float prev=texture(uPrev,vec2(.5)).r;prev*=prev;
 o=vec4(sqrt(clamp(mix(prev,cur,uM.y),0.,1.)),0.,0.,1.);
}`;
/* the lens and the sensor. uL: k, f, the screen's height over its width, the radius of its corner; uT: one over the
   source's tangents across and up; uS: the colours' parting, the edge's loss, the grey aimed at, a seed for the grain;
   uG: the least and most gain, 1 to show the gain as it is (0: none) */
const LENS_FS=`#version 300 es
precision highp float;
uniform sampler2D uImg;uniform sampler2D uMeter;uniform vec4 uL;uniform vec4 uT;uniform vec4 uS;uniform vec4 uG;
in vec2 vUv;out vec4 o;
float ang(float r){return uL.x>1e-4?atan(uL.x*r/uL.y)/uL.x:r/uL.y;}
vec3 take(vec2 p,float s){
 float l=length(p),th=ang(l*s);
 if(th>1.52)return vec3(0.);
 vec2 q=l>1e-5?p/l*tan(th):vec2(0.);
 vec2 uv=q*uT.xy*.5+.5;
 if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)return vec3(0.);
 return pow(texture(uImg,uv).rgb,vec3(2.2));
}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){
 vec2 p=vec2(vUv.x*2.-1.,(vUv.y*2.-1.)*uL.z);
 float e=length(p)/uL.w;
 vec3 c=vec3(take(p,1.+uS.x).r,take(p,1.).g,take(p,1.-uS.x).b);
 c*=1.-uS.y*e*e*sqrt(e);
 float m=texture(uMeter,vec2(.5)).r;m*=m;
 float g=uG.z>.5?clamp(uS.z/max(m,.004),uG.x,uG.y):1.;
 c*=g;
 c+=(hash(gl_FragCoord.xy+uS.w)-.5)*.02*max(g-1.,0.);
 c=mix(c,.8+.2*(1.-exp(-(c-.8)/.2)),step(.8,c));
 o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);
}`;
/* the corners of the picture, as two triangles: the pass's own (the page's post stage has one only where it runs) */
let QUAD     =null;
function quad(gl     ){
 if(QUAD)return QUAD;
 QUAD=gl.createVertexArray();gl.bindVertexArray(QUAD);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,null);
 return QUAD;
}
let PR     =null;
function progs(gl     ,C     ){
 if(PR||CL.stats.failed)return PR;
 try{PR={lens:C.program(gl,VS,LENS_FS,'lens'),meter:C.program(gl,VS,METER_FS,'lensmeter')};}
 catch(e){CL.stats.failed=true;console.warn('Cinderline GL: the camera\'s lens is unavailable.',e);}
 return PR;
}
/* the picture as drawn, as a texture with its smaller copies (the meter reads a small one; the lens's edge, where the
   source is finer than the screen, the one that fits) */
const SRC     ={t:null,w:0,h:0};
function srcTex(gl     ,w        ,h        ){
 if(!SRC.t)SRC.t=gl.createTexture();
 gl.bindTexture(gl.TEXTURE_2D,SRC.t);
 if(SRC.w!==w||SRC.h!==h){
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB8,w,h,0,gl.RGB,gl.UNSIGNED_BYTE,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  SRC.w=w;SRC.h=h;
 }
 return SRC.t;
}
/* each camera's meter, by its screen: two texels, read from one and written to the other by turns */
const METERS=new WeakMap();
function meterOf(gl     ,key     ){
 let M=METERS.get(key);if(M)return M;
 M={tex:[],fb:[],i:0,t:null};
 for(let i=0;i<2;i++){
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([115,0,0,255]));
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
  M.tex.push(t);M.fb.push(f);
 }
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 METERS.set(key,M);return M;
}
/* The picture in the drawing buffer's corner (w by h, a pinhole's: lens.src) through lens.L onto the corner again at
   the size of lens.out, the camera's screen; lens.t the battle's time (the meter's lag). Returns {w, h, out} for the
   copy out, or null where it could not be done (the caller copies the pinhole's picture as it is). */
CL.pass=function(lens     ,w        ,h        ){
 const GL=root.CinderGL,I=GL&&GL.internal;
 if(!CL.on||!I||!lens||!lens.L||!lens.out||!lens.src)return null;
 const gl=I.gl,C=I.core;if(!gl||!C)return null;
 const pr=progs(gl,C);if(!pr)return null;
 const ul=pr.lens.u,um=pr.meter.u;if(pr.lens.failed||pr.meter.failed||!ul||!um)return null;
 const ow=lens.out.width|0,oh=lens.out.height|0;
 if(ow<8||oh<8||ow>gl.canvas.width||oh>gl.canvas.height)return null;
 const L=lens.L,S=lens.src,caps=[gl.DEPTH_TEST,gl.BLEND,gl.STENCIL_TEST,gl.CULL_FACE,gl.SCISSOR_TEST],was=caps.map((c)=>gl.isEnabled(c));
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 gl.activeTexture(gl.TEXTURE0);
 const M=meterOf(gl,lens.out);
 gl.bindTexture(gl.TEXTURE_2D,srcTex(gl,w,h));
 gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,w,h);
 gl.generateMipmap(gl.TEXTURE_2D);
 for(const c of caps)gl.disable(c);
 gl.depthMask(false);gl.bindVertexArray(quad(gl));
 /* the meter */
 const t=lens.t,a=M.t==null||!(t>=M.t)||lens.fresh?1:settle(L,t-M.t),j=1-M.i;M.t=t;
 gl.bindFramebuffer(gl.FRAMEBUFFER,M.fb[j]);gl.viewport(0,0,1,1);gl.useProgram(pr.meter.p);
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,M.tex[M.i]);gl.activeTexture(gl.TEXTURE0);
 gl.uniform1i(um.uImg,0);gl.uniform1i(um.uPrev,1);gl.uniform4f(um.uM,Math.max(0,Math.log2(Math.max(w,h))-3),a,0,0);
 gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 M.i=j;
 /* the lens */
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,ow,oh);gl.useProgram(pr.lens.p);
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,M.tex[j]);gl.activeTexture(gl.TEXTURE0);
 gl.uniform1i(ul.uImg,0);gl.uniform1i(ul.uMeter,1);
 gl.uniform4f(ul.uL,L.k,focal(L),oh/ow,Math.hypot(1,oh/ow));
 gl.uniform4f(ul.uT,1/S.tanH,1/S.tanV,0,0);
 gl.uniform4f(ul.uS,L.ca||0,L.vig||0,L.grey||.2,(t*60%1000)||0);
 gl.uniform4f(ul.uG,L.gain?L.gain[0]:1,L.gain?L.gain[1]:1,lens.auto===false?0:1,0);
 gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 /* as it was */
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);
 gl.bindVertexArray(null);gl.depthMask(true);
 caps.forEach((c,i)=>{if(was[i])gl.enable(c);});
 CL.stats.passes++;
 return{w:ow,h:oh,out:lens.out};
};
})();
