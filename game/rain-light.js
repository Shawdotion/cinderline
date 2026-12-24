/* GENERATED from src/rain-light.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* rain-light.ts (By their own light 7.422): RAIN AND SNOW IN A LAMP'S LIGHT.

   At night rain is seen where a lamp is, and what is seen is drops: each a ball of water that takes the lamp's light and sends it on,
   drawn out into a streak because it falls while the eye is still looking.

     HOW MANY      Marshall and Palmer (1948): of drops D mm wide there are N = 8000 e^(-L D) in a cubic metre for each mm, L = 4.1 R^-0.21,
                   R the rain (mm an hour). In a steady rain, 5 mm/h, 34 in each cubic metre are wider than 1.5 mm; in a storm's 25, 38 are
                   wider than 2.2. The rest are too small to be seen singly, and are part of the air (beam-air.ts).
     HOW FAST      v = 9.65 - 10.3 e^(-0.6 D) metres a second (Atlas, Srivastava and Sekhon 1973): 5.5 at 1.5 mm, 8 at 3.
     HOW BRIGHT    E lux on a drop comes off it as E G / 4 pi (cd/m2), G how much goes the way of the eye against the same every way. A ball
                   of water is a lens: traced through one, G is 15 straight on, 2.4 at 40 degrees to it, .03 from the side, .4 at the
                   rainbow's place and .1 straight back. So rain before a lamp that faces you blazes, and rain before your own is a
                   hundred and fifty times fainter. (A flake is a tangle of crystals: 5, .5, and .8 back.)
     THE STREAK    In the T seconds an eye sums over (.045 here) a drop goes v T and covers any one place on its way for D / v of them: the
                   streak has D / (v T) of the drop's brightness, a hundred-and-fiftieth, and is v T long, a foot. What counts is its
                   way past the eye: at the wheel the rain comes in flat.
     A FINE LINE   Six metres off it is a quarter of a pixel wide. It is drawn a pixel wide with a quarter of the light.

   The drops are worked out in the graphics card from their number and the clock, and stand still in the world as the eye goes among them.
   Three boxes go with the eye: in the near one every drop is a drop; in the two further ones one streak stands for some, and has their light.
   They are summed as light in a picture of their own, tested against the world's depth, and laid on with the lit air. */
(function (root     ) {
  'use strict';
  const GL = root.CinderGL, C = root.CinderGLCore, I = GL && GL.internal, AIR = GL && GL.beamAir;
  if (!GL || !C || !I || !AIR || !C.LIGHT_GLSL) return;
  const gl = I.gl;
  const R      = AIR.rain = { on: true, eye: 0.045, dark: 60, stats: { drawn: 0 } };
  /* the least width drawn (mm), how much wider they are on the mean, how many in a cubic metre, how fast (m/s, for the splashes), and
     how far up the wind is that a drop still goes with (m: what it falls while it gives its way up to the air's, v^2 / g) */
  const KIND      = R.KIND = {
    RAIN: { snow: 0, least: 1.5, more: 0.34, per: 34, v: 6, up: 4 },
    STORM: { snow: 0, least: 2.2, more: 0.48, per: 38, v: 7.4, up: 5 },
    SNOWFALL: { snow: 1, least: 3, more: 1.6, per: 50, v: 1.1, up: 0.2 },
  };
  /* the boxes: side and height (m), how far before the eye their middle is, from where to where they show, the drops a streak stands for */
  const SHELLS        = R.SHELLS = [
    { S: 7, H: 5, ahead: 2, a: 0.4, b: 3, M: 1 },
    { S: 18, H: 9, ahead: 6, a: 3, b: 8, M: 6 },
    { S: 42, H: 14, ahead: 16, a: 8, b: 20, M: 60 },
  ];
  const LIFE = 0.07;   // s a splash is to be seen
  const VS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
${C.LIGHT_GLSL}
uniform mat4 uMVP;uniform vec2 uViewport;
uniform vec4 uBox;       // its lowest corner, its side (m)
uniform vec4 uBoxH;      // its height, the drops a streak stands for, seen from and to (m)
uniform vec4 uDrop;      // the least width (mm), how much more on the mean, the eye's time (s), 1 snow
uniform vec4 uFell;      // how long it has been falling (s), how far the wind has carried it (m), which box; a splash: + 8
uniform vec4 uMove;      // the wind less the eye's own way (m/s), pixels a metre spans a metre off
uniform vec4 uBeamE[16];
uniform sampler2D uGround;uniform vec4 uGroundMap;
out vec3 vL;out vec2 vAt;flat out vec2 vW;
uint hs(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}
float f(uint n,uint k){return float(hs(n*8u+k)>>8)/16777216.;}
float gAt(vec2 p){float g=uGroundMap.z>.5?texture(uGround,p*uGroundMap.xy).r:-1e3;if(uOccMap.z>.5)g=max(g,texture(uOcc,p*uOccMap.xy).r);return g;}
/* how much of what falls on it goes the way whose cosine is c from straight on; the rainbow's red, green and blue a degree apart */
vec3 onward(float c,bool snow){
 if(snow)return vec3(.5+5.*exp(-(1.-c)*9.)+.3*exp(-(1.+c)*6.));
 vec3 b=(c+vec3(.772,.790,.808))/.08;
 return vec3(13.*exp(-7.*(1.-c))+.03+.09*smoothstep(.8,.97,-c))+.42*exp(-b*b);
}
/* the light sent on toward the eye from X, as the picture counts light on a white face; e the way to the eye */
vec3 lamps(vec3 X,vec3 e,bool snow){
 vec3 s=vec3(0.);
 for(int i=0;i<16;i++){
  if(i>=uLightCount)break;
  vec3 d=uLightPos[i].xyz-X;float r2=dot(d,d),kind=uLightCol[i].w;if(r2>uLightPos[i].w*uLightPos[i].w)continue;
  float r=sqrt(r2);vec3 l=d/max(r,1e-3),b=lightBeam(i,l);if(b.r+b.g<=0.)continue;
  if(kind>.5&&uBeamD[i].w>1.5){vec4 x=uBeamK[i];if(X.x<x.x||X.y<x.y||X.x>x.z||X.y>x.w)continue;s+=uLightCol[i].rgb*b*(.4/max(r2,.25));continue;}
  if(kind>.5){
   if(uBeamE[i].x>0.&&-dot(d,uBeamD[i].xyz)<uBeamE[i].x)continue;      // (behind a wide mirror's face)
   int lens=int(kind)-2;if(lens>=0&&abs(beamLit(lens,X))<.5)continue;
   b*=exp(-uBeamB*r);r+=uBeamE[i].y;
  }
  s+=uLightCol[i].rgb*b*onward(-dot(l,e),snow)/max(r*r,.01);
 }
 if(uLuxMap.z>.5)s+=texture(uLux,X.xy*uLuxMap.xy).rgb*.4;              // (a street's lamps: which way each lies is not kept)
 return s;
}
void main(){
 gl_Position=vec4(2.,2.,2.,1.);vL=vec3(0.);vAt=vec2(0.);vW=vec2(0.);if(uAmbLux<-1.)return;   // (never: a program that reads the sky's light is handed the lamps and the maps, gl-world.ts setCommon)
 bool splash=uFell.w>7.5,snow=uDrop.w>.5;
 uint n=uint(gl_InstanceID)+uint(uFell.w)*400000u;
 vec2 c=vec2(float(gl_VertexID&1),float(gl_VertexID>>1)*2.-1.);
 vec3 eye=uHaze.xyz;float D=uDrop.x-log(1.-.9999*f(n,1u))*uDrop.y;
 vec3 X,V=vec3(0.);float ph=0.,w;
 if(splash){
  float q=uFell.x/${LIFE.toFixed(3)}+f(n,2u),k=floor(q);ph=q-k;uint g=hs(n)^hs(uint(int(k))+7u);
  X.xy=uBox.xy+mod(vec2(f(g,4u),f(g,5u))*uBox.w-uBox.xy,uBox.w);X.z=gAt(X.xy)+.008;
 }else{
  float v=snow?.8+.5*f(n,2u):9.65-10.3*exp(-.6*D),z0=f(n,3u)*uBoxH.x-v*uFell.x,k=floor((z0-uBox.z)/uBoxH.x);
  uint g=hs(n)^hs(uint(int(k)+100000));vec2 at=vec2(f(g,4u),f(g,5u))*uBox.w+uFell.yz,fl=vec2(0.);
  if(snow){vec2 p=vec2(uFell.x*1.3,uFell.x*1.1)+40.*vec2(f(n,6u),f(n,7u));at+=.25*vec2(sin(p.x),cos(p.y));fl=.25*vec2(1.3*cos(p.x),-1.1*sin(p.y));}
  X=vec3(uBox.xy+mod(at-uBox.xy,uBox.w),z0-k*uBoxH.x);V=vec3(uMove.xy+fl,-v-uMove.z);
 }
 float far=distance(X,eye);w=smoothstep(uBoxH.z*.75,uBoxH.z*1.25,far)*(1.-smoothstep(uBoxH.w*.75,uBoxH.w*1.25,far));if(w<=0.)return;
 vec3 Y=X-V*uDrop.z;vec4 A=uMVP*vec4(X,1.),B=uMVP*vec4(Y,1.);if(min(A.w,B.w)<.1)return;
 vec2 a=(A.xy/A.w*.5+.5)*uViewport,b=(B.xy/B.w*.5+.5)*uViewport,lo=min(a,b),hi=max(a,b);
 if(hi.x<-4.||hi.y<-4.||lo.x>uViewport.x+4.||lo.y>uViewport.y+4.)return;
 if(!splash&&min(X.z,Y.z)<gAt(X.xy))return;
 vec3 M=(X+Y)*.5,L=lamps(M,normalize(eye-M),snow);if(max(L.r,max(L.g,L.b))<1e-5)return;
 float px=uMove.w/A.w;
 if(splash){
  /* a ring of droplets thrown a thumb's breadth up, as bright as they are many: a third of its face at first */
  float r=(.004+.011*sqrt(ph))*px,h=max(r,.8);
  vL=L*uLookLux*(.25*.3*w*uBoxH.y*(1.-ph)*(1.-ph)*min(1.,r*r/(h*h)));vW=vec2(-1.,0.);vAt=vec2(c.x*2.-1.,c.y);
  gl_Position=vec4((a+vec2(vAt.x,vAt.y*.7+.5)*h)/uViewport*2.-1.,A.z/A.w,1.);return;
 }
 float dp=D*.001*px;vec2 d=b-a;float len=length(d);d=len>1e-3?d/len:vec2(0.,1.);vec2 u=vec2(-d.y,d.x);
 float half_=(dp+1.)*.5,s=mix(-half_,len+half_,c.x);
 /* the drop's light over all it covers while the eye looks: its own face when it hardly moves */
 float share=dp/max(dp,len+dp)*(snow?.5:1.);
 vL=L*uLookLux*(.25*w*uBoxH.y*share);vW=vec2(dp,len);vAt=vec2(s,c.y*half_);
 gl_Position=vec4((a+d*s+u*vAt.y)/uViewport*2.-1.,mix(A.z/A.w,B.z/B.w,clamp(c.x,0.,1.)),1.);
}`;
  const FS = `#version 300 es
precision highp float;
in vec3 vL;in vec2 vAt;flat in vec2 vW;out vec4 o;
void main(){
 float k;
 if(vW.x<0.){float d=length(vAt);k=smoothstep(1.,.75,d)*(.35+.65*smoothstep(.3,.75,d));}
 /* how much of this pixel the line covers: its width against a pixel's, across and at its ends */
 else k=clamp((vW.x+1.)*.5-abs(vAt.y),0.,min(vW.x,1.))*clamp(.5+vW.x*.5-max(-vAt.x,vAt.x-vW.y),0.,1.);
 if(k<=0.)discard;o=vec4(vL*k,0.);
}`;
  let pr      = null, bad = false, vao      = null, T      = null;
  function program()      {
    if (pr || bad) return pr;
    try { pr = C.program(gl, VS, FS, 'rainlight'); vao = gl.createVertexArray(); } catch (e) { console.warn('Cinderline GL: no rain in the lamps.', e); bad = true; }
    return pr;
  }
  R.program = program;
  /* its own clock, the battle's; how far the wind has carried what falls; how fast the eye goes */
  const K = { t: null       , fell: 0, dx: 0, dy: 0, ex: 0, ey: 0, ez: 0, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0 };
  function clock(sim     , e     , up        )       {
    /* the battle's wind is the open air's, ten metres up: near the ground there is less of it (smoke-field.ts windShare) */
    const F = root.CinderSmokeField, S = sim.constructor, z = Math.max(0.5, e.z - I.hAt(e.x, e.y)) + up, q = F && F.windShare ? F.windShare(z, S.groundRoughness ? S.groundRoughness(sim) : 0.1) : 1;
    const w = { x: K.wx = (sim.wind && sim.wind.x || 0) * q, y: K.wy = (sim.wind && sim.wind.y || 0) * q }, dt = K.t == null ? 0 : sim.time - K.t;
    if (K.t == null || dt < 0 || dt > 1) { K.vx = K.vy = K.vz = 0; }
    else if (dt > 0) {
      K.fell = (K.fell + dt) % 900; K.dx = (K.dx + w.x * dt) % 4096; K.dy = (K.dy + w.y * dt) % 4096;
      const vx = (e.x - K.ex) / dt, vy = (e.y - K.ey) / dt, vz = (e.z - K.ez) / dt, k = Math.min(1, dt * 12), far = Math.hypot(vx, vy, vz) > 90;
      if (far) K.vx = K.vy = K.vz = 0; else { K.vx += (vx - K.vx) * k; K.vy += (vy - K.vy) * k; K.vz += (vz - K.vz) * k; }
    }
    if (K.t == null || dt !== 0) { K.t = sim.time; K.ex = e.x; K.ey = e.y; K.ez = e.z; }
  }
  /* whether this picture has it: something falling, a night (or a dusk) for a lamp to show it in, an eye among the men and not in a cabin */
  R.live = function ()          {
    const sim = root.sim, P = I.POV, L = I.look;
    return !!(R.on && !bad && AIR.on && sim && KIND[sim.weather] && P.on && L.on && L.one && I.post && I.post.fb && !(P.look && P.look.inside) && I.ambLux < R.dark && I.shown('weather'));
  };
  /* draws them, as light, in a picture as large as the screen; the picture, or null. V: beam-air.ts's pictures (the world's depth among them) */
  R.draw = function (V     , w        , h        )      {
    const sim = root.sim, Q = KIND[sim.weather], p = program(); if (!p) return null;
    const P = I.POV, e = P.eye, u = p.u; clock(sim, e, Q.up); R.stats.drawn = 0;
    if (!T || T.w !== w || T.h !== h || T.d !== V.depth.tex) {
      if (T) { gl.deleteTexture(T.tex); gl.deleteFramebuffer(T.fb); }
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
      for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
      const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.TEXTURE_2D, V.depth.tex, 0);
      T = { tex: t, fb, w, h, d: V.depth.tex };
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { bad = true; console.warn('Cinderline GL: no rain in the lamps (its picture could not be made).'); return null; }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.fb); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.disable(gl.CULL_FACE); gl.disable(gl.SCISSOR_TEST);
    gl.useProgram(p.p); I.setCommon(p, true); gl.uniform3fv(u.uLookLux, I.look.lux);
    const G = I.ground, M = I.MVP, fx = M[3], fy = M[7], fl = Math.hypot(fx, fy) || 1;
    gl.activeTexture(gl.TEXTURE21); gl.bindTexture(gl.TEXTURE_2D, G.height || G.occ); gl.uniform1i(u.uGround, 21); gl.uniform4f(u.uGroundMap, 1 / (G.hw || sim.map.w), 1 / (G.hh || sim.map.h), G.height ? 1 : 0, 0); gl.activeTexture(gl.TEXTURE0);
    gl.uniform4f(u.uDrop, Q.least, Q.more, R.eye, Q.snow); gl.uniform4f(u.uMove, K.wx - K.vx, K.wy - K.vy, K.vz, P.focalPx);
    gl.bindVertexArray(vao);
    SHELLS.forEach((s     , i        ) => {
      gl.uniform4f(u.uBox, e.x + fx / fl * s.ahead - s.S / 2, e.y + fy / fl * s.ahead - s.S / 2, e.z - s.H * 0.42, s.S); gl.uniform4f(u.uBoxH, s.H, s.M, s.a, s.b);
      let n = Math.round(Q.per * s.S * s.S * s.H / s.M); gl.uniform4f(u.uFell, K.fell, K.dx, K.dy, i); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); R.stats.drawn += n;
      if (!Q.snow && i < 2) { n = Math.round(Q.per * Q.v * LIFE * s.S * s.S / s.M); gl.uniform4f(u.uFell, K.fell, 0, 0, 8 + i); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); R.stats.drawn += n; }
    });
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE21); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0);
    return T.tex;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
