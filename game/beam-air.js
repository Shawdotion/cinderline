/* GENERATED from src/beam-air.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* beam-air.ts (By their own light 7.422): A BEAM IS SEEN IN THE AIR, and a lamp in the eye.

   Air is never empty: haze, fog, rain and smoke turn a little of the light that crosses them toward the eye, and that is all
   a beam seen from the side is. For each pixel its ray is followed to what it ends on, and for each lamp the part of it that
   lies in the beam is found (a ray and a cone meet in one piece at most) and the light scattered along it summed:

       L = integral of  I(th) / r^2 x beta x p(phi) x e^(-beta (r + s)) x V  ds

     I(th)  the lamp's candela at the angle th off its line there (gl-core.ts lightBeam, the battle's own law)
     r, s   how far that place is from the lamp, and from the eye (m)
     beta   the air's extinction, the battle's own (beams.ts airOf, light-seen.ts): 0.0002 a metre on a clear night, 0.02 in fog
     p(phi) how much of what is scattered goes the way of the eye: most goes nearly straight on, so a beam that points your way
            is far brighter in the air than the same beam going away
     V      whether the lamp sees that place: 0 behind a man or a wall, so men stand in fog as dark shafts

   The light is thickest near the lamp, where 1 / r^2 runs away. Looked at from the lamp, equal angles along the ray hold
   equal light, so the places are taken at equal angles (s = D tan a, D the lamp's distance from the ray): the 1 / r^2 goes out of the sum, and
   eight places do what a hundred even steps would not. Each pixel of four by four takes its own eighths, and the four by four
   are averaged, so the sum is of a hundred and twenty-eight. Worked at half size, laid on by depth. Each pixel keeps, with its light,
   how much of it was cut off by the thing it ends on: two that end on different things are still averaged where neither was (a twig
   thirty metres behind a lamp two metres off takes nothing away), so no pixel is left with some of its sixteen and a step at its edge. */
(function (root     ) {
  'use strict';
  const GL = root.CinderGL, C = root.CinderGLCore, I = GL && GL.internal;
  if (!GL || !C || !I || !C.LIGHT_GLSL) return;
  const gl = I.gl;
  const AIR      = GL.beamAir = { on: true, steps: 8, least: 0.0004, stats: { drawn: 0, ms: 0 } };

  const TRI_VS = `#version 300 es
precision highp float;out vec2 vUV;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vUV=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
  const RAY = `uniform vec3 uEye0,uAx,uAy,uAz;uniform vec4 uTan;uniform vec2 uZl;uniform highp sampler2D uDepthT;
float dist(ivec2 p){float z=texelFetch(uDepthT,p,0).r*2.-1.;return z>.99999?1e6:uZl.y/(z-uZl.x);}   // how far ahead of the eye (m)`;
  /* the walk: at half size */
  const WALK_FS = `#version 300 es
precision highp float;precision highp int;
${C.LIGHT_GLSL}
${RAY}
uniform vec4 uAirK;          // the air's extinction (1/m), its forward share, how many places, the most a ray is followed (m)
uniform vec4 uBeamE[16];     // how far behind its face a wide mirror's beam goes from (m); a small lamp's own near part; the height of the cloud it ends on (0: none)
in vec2 vUV;out vec4 o;
float hg(float c,float g){float k=1.+g*g-2.*g*c;return(1.-g*g)/(12.566*k*sqrt(k));}
/* the ray's one piece inside a cone of al about A from the lamp (Q the eye from it), past its face */
bool inCone(vec3 A,vec3 Q,vec3 V,float al,float ap,float S,out vec2 r){
 float c2=cos(al);c2*=c2;float av=dot(A,V),aq=dot(A,Q),vq=dot(V,Q),qq=dot(Q,Q),a=av*av-c2,b=av*aq-c2*vq,c=aq*aq-c2*qq,D=b*b-a*c;
 r=vec2(0.,S);
 if(D<=0.){if(c<=0.||aq<=0.)return false;}
 else{
  float q=sqrt(D),x0=(-b-q)/a,x1=(-b+q)/a;if(x0>x1){float t=x0;x0=x1;x1=t;}
  if(a<0.){if(aq+av*(x0+x1)*.5<=0.)return false;r=vec2(max(0.,x0),min(S,x1));}   // between the two
  else if(av>0.)r.x=max(0.,x1);                                                    // on from the further
  else r.y=min(S,x0);                                                              // up to the nearer
 }
 if(ap>0.){float s=(ap-aq)/(abs(av)<1e-6?1e-6:av);if(av>0.)r.x=max(r.x,s);else r.y=min(r.y,s);}
 return r.y>r.x;
}
void main(){
 ivec2 at=ivec2(gl_FragCoord.xy)*2;vec2 n=vUV*2.-1.;
 vec3 V=uAz+uAx*(n.x*uTan.x)+uAy*(n.y*uTan.y);float len=length(V);V/=len;
 float S=min(dist(at)*len,uAirK.w);
 int bx=int(gl_FragCoord.x)&3,by=int(gl_FragCoord.y)&3;
 /* each of four by four pixels its own sixteenth (an ordered square, so neighbours are far apart) */
 int m=((bx&1)^(by&1))*8+(by&1)*4+(((bx>>1)^(by>>1))&1)*2+((by>>1)&1);float j=(float(m)+.5)/16.;
 vec3 sum=vec3(0.),deck=vec3(0.);float lost=0.,all=0.,hid=0.,far=dist(at)*len;int N=int(uAirK.z);
 /* (Borrowed light 7.425) the cloud a lamp is laid on, seen from under it: what goes in at one place comes out round it, as diffusion has it from l and 7/3 l down
    (cloud-light.ts), its candela spread over it */
 for(int i=0;i<4;i++){
  if(i>=uLitN)break;
  float zc=uLitQ[i].w-uEye0.z;if(zc<1.||V.z<1e-3)continue;float s=zc/V.z;if(s>far)continue;
  vec2 q=uEye0.xy+V.xy*s-uLitP[i].xy;float r2=dot(q,q),a=uLitC[i].a,b=a*2.3333,p=r2+a*a,t=r2+b*b;
  deck+=uLitC[i].rgb*(uLitP[i].w*.0795775*(a/(p*sqrt(p))+b/(t*sqrt(t))));
 }
 for(int i=0;i<16;i++){
  if(i>=uLightCount)break;
  float kind=uLightCol[i].w;if(kind<.5||uBeamD[i].w>1.5)continue;
  bool dip=uBeamD[i].w>.995;
  vec3 P=uLightPos[i].xyz,Q=uEye0-P,A=normalize(dip?vec3(uBeamD[i].xy,tan(radians(uBeamK[i].x))-.1):uBeamD[i].xyz);
  /* (Borrowed light 7.425) and the spot itself on it: a fortieth of the light there comes straight back to every candela's worth of eye (a drop throws a twentieth behind it, EST, half of it out again) */
  float zc=uBeamE[i].z>0.?uBeamE[i].z-uEye0.z:0.;
  if(zc>1.&&V.z>1e-3){float s=zc/V.z;if(s<far){vec3 X=uEye0+V*s,l=P-X;float r=length(l);l/=r;deck+=uLightCol[i].rgb*lightBeam(i,l)*(.025*exp(-uAirK.x*(r+s))/(r*r));}}
  float vq=dot(V,Q),del=-vq,D=sqrt(max(dot(Q,Q)-vq*vq,1e-4)),ap=uBeamE[i].x,ne=uBeamE[i].y;int lens=int(kind)-2;
  /* the beam, and then what spills round it: the one narrow and bright, the other wide and even, so each has places of its own */
  for(int part=0;part<2;part++){
   if(part==1&&(dip||uBeamK[i].z<=0.))break;
   vec2 w;if(part==0&&uBeamK[i].x>999.||!inCone(A,Q,V,part==1?min(uBeamK[i].w,1.5):dip?.8:pow(7.,1./uBeamK[i].y)/uBeamK[i].x,ap,uAirK.w,w))continue;
   if(zc!=0.){if(V.z*zc>0.){if(zc>0.)w.y=min(w.y,zc/V.z);else w.x=max(w.x,zc/V.z);}else if(zc<0.)continue;if(w.y<=w.x)continue;}      // (none of it goes on through the cloud)
   /* what of it lies short of the thing the ray ends on, and what beyond */
   float a0=atan((w.x-del)/D),aw=atan((w.y-del)/D)-a0;if(S<=w.x){hid=1.;continue;}
   int n=part==1?N/2:N;float ae=min(aw,atan((S-del)/D)-a0),da=ae/float(n);vec3 got=vec3(0.);
   for(int k=0;k<n;k++){
    float s=del+D*tan(a0+da*(float(k)+j));vec3 X=uEye0+V*s,l=P-X;float r=length(l);l/=max(r,1e-4);
    if(r>uLightPos[i].w)continue;
    float c=-dot(l,A),th=atan(length(cross(l,A)),c);
    vec3 b1=part==1?beamSpill(i,th,c):lightBeam(i,l)-(dip?vec3(0.):beamSpill(i,th,c));if(b1.g<=0.)continue;
    if(lens>=0&&abs(beamLit(lens,X))<.5)continue;
    float ph=dot(l,V),q=part==0?r/(r+ne):min(1.,r*20.),e=r/uLightPos[i].w;if(uBeamK[i].x>999.)q*=max(0.,1.-e*e*e*e);
    got+=b1*((uAirK.y*hg(ph,.8)+(1.-uAirK.y)*hg(ph,-.35))*exp(-uAirK.x*(r+s))*q*q);
   }
   vec3 L=uLightCol[i].rgb*got*(da/D);sum+=L;all+=L.g;lost+=L.g*(aw/max(ae,1e-6)-1.);
  }
 }
 o=vec4((sum*uAirK.x+deck)*3.14159*uLookLux,max(hid,smoothstep(.02,.15,lost/max(all+lost,1e-12))));
}`;
  /* the four by four averaged: where the thing it ends on has cut the light short, only with what stands as far off */
  const MEAN_FS = `#version 300 es
precision highp float;
${RAY}
uniform sampler2D uAirT;in vec2 vUV;out vec4 o;
void main(){
 ivec2 c=ivec2(gl_FragCoord.xy),hi=textureSize(uAirT,0)-1;float z0=dist(c*2),a0=texelFetch(uAirT,c,0).a;vec3 s=vec3(0.);float w=0.;
 for(int k=0;k<16;k++){ivec2 q=clamp(c+ivec2((k&3)-2,(k>>2)-2),ivec2(0),hi);vec4 t=texelFetch(uAirT,q,0);float z=dist(q*2),g=mix(1.,1./(1.+40.*abs(z-z0)/(min(z,z0)+.3)),max(a0,t.a));s+=t.rgb*g;w+=g;}
 o=vec4(s/w,1.);
}`;
  /* and laid on the picture, which holds light to the power 1/2.2 */
  const LAY_FS = `#version 300 es
precision highp float;
${RAY}
uniform sampler2D uAirT,uBackT,uDropT;uniform vec2 uLay;in vec2 vUV;out vec4 o;   // uLay: whether there is lit air, whether there are drops
void main(){
 ivec2 p=ivec2(gl_FragCoord.xy),hi=textureSize(uAirT,0)-1;vec2 h=gl_FragCoord.xy*.5-.5,f=fract(h);ivec2 b=ivec2(floor(h));
 vec3 s=vec3(0.);
 if(uLay.x>.5){
  float z0=dist(p),w=0.;
  for(int k=0;k<4;k++){ivec2 d=ivec2(k&1,k>>1),q=clamp(b+d,ivec2(0),hi);float z=dist(q*2),g=(d.x>0?f.x:1.-f.x)*(d.y>0?f.y:1.-f.y)/(1.+40.*abs(z-z0)/(min(z,z0)+.3))+1e-5;s+=texelFetch(uAirT,q,0).rgb*g;w+=g;}
  s/=w;
 }
 if(uLay.y>.5)s+=texelFetch(uDropT,p,0).rgb;
 vec4 B=texelFetch(uBackT,p,0);
 if(max(s.r,max(s.g,s.b))<1e-7)discard;
 o=vec4(pow(pow(max(B.rgb,0.),vec3(2.2))+s,vec3(1./2.2)),B.a);
}`;
  const V      = { pr: null, failed: false, vao: null, w: 0, h: 0, depth: null, back: null, a: null, b: null };
  function programs()      {
    if (V.pr || V.failed) return V.pr;
    try { V.pr = { walk: C.program(gl, TRI_VS, WALK_FS, 'beamwalk'), mean: C.program(gl, TRI_VS, MEAN_FS, 'beammean'), lay: C.program(gl, TRI_VS, LAY_FS, 'beamlay') }; V.vao = gl.createVertexArray(); }
    catch (e) { console.warn('Cinderline GL: no light in the air.', e); V.failed = true; }
    return V.pr;
  }
  function target(w        , h        , inner        , fmt        , type        , depth         )      {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, inner, w, h, 0, fmt, type, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, depth ? gl.DEPTH_STENCIL_ATTACHMENT : gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) V.failed = true;
    return { tex: t, fb, w, h };
  }
  function sized(w        , h        , D     )          {
    if (V.w === w && V.h === h) return !V.failed;
    for (const k of ['depth', 'back', 'a', 'b']) if (V[k]) { gl.deleteTexture(V[k].tex); gl.deleteFramebuffer(V[k].fb); }
    const hw = Math.ceil(w / 2), hh = Math.ceil(h / 2);
    V.depth = target(w, h, gl.DEPTH24_STENCIL8, gl.DEPTH_STENCIL, gl.UNSIGNED_INT_24_8, true);
    V.back = target(w, h, D.fmt, gl.RGBA, D.type, false);
    V.a = target(hw, hh, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, false); V.b = target(hw, hh, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, false);
    V.w = w; V.h = h;
    if (V.failed) console.warn('Cinderline GL: no light in the air (its pictures could not be made).');
    return !V.failed;
  }
  AIR.programs = programs; AIR.state = V;
  /* the state as it was found */
  function done()       {
    for (const k of [21, 22, 23, 24]) { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, null); }
    gl.activeTexture(gl.TEXTURE0); gl.bindVertexArray(null); gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  }
  /* is any lamp's beam worth looking for: one that throws light the eye could make out in this air */
  const shows = ()        => GL.beamList ? GL.beamList().filter((l     ) => l.beam) : [];

  /* the world drawn, before what is in the hands: the beams laid through its air */
  AIR.after = function ()       {
    AIR.stats.drawn = 0;
    const P = I.POV, D = I.post, L = I.look, sim = root.sim, B = sim && sim.constructor.beams;
    if (!AIR.on || !P.on || !L.on || !L.one || !D || !D.fb || !B) return;
    const list = shows(), drops = AIR.rain && AIR.rain.live() ? AIR.rain : null; if (!list.length && !drops || !programs()) return;
    const src = D.ms || D.fb, w = gl.canvas.width, h = gl.canvas.height; if (!sized(w, h, D)) { gl.bindFramebuffer(gl.FRAMEBUFFER, src); return; }
    const t0 = performance.now(), M = I.MVP, a = Math.hypot(M[0], M[4], M[8]), b = Math.hypot(M[1], M[5], M[9]), nr = P.near || 0.06, fr = P.far;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, src);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, V.depth.fb); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, V.back.fb); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.SCISSOR_TEST);
    const ray = (u     ) => {
      gl.uniform3f(u.uEye0, P.eye.x, P.eye.y, P.eye.z); gl.uniform3f(u.uAx, M[0] / a, M[4] / a, M[8] / a); gl.uniform3f(u.uAy, M[1] / b, M[5] / b, M[9] / b); gl.uniform3f(u.uAz, M[3], M[7], M[11]);
      gl.uniform4f(u.uTan, 1 / a, 1 / b, 0, 0); gl.uniform2f(u.uZl, (fr + nr) / (fr - nr), -2 * fr * nr / (fr - nr));
      gl.activeTexture(gl.TEXTURE21); gl.bindTexture(gl.TEXTURE_2D, V.depth.tex); gl.uniform1i(u.uDepthT, 21);
    };
    const wet = drops ? drops.draw(V, w, h) : null; if (!list.length && !wet) { gl.bindFramebuffer(gl.FRAMEBUFFER, src); gl.viewport(0, 0, w, h); done(); return; }
    const W = V.pr.walk, beta = B.airOf(sim);
    if (list.length) {
    gl.useProgram(W.p); I.lampUniforms(W.u); gl.uniform3fv(W.u.uLookLux, L.lux); ray(W.u); gl.uniform4f(W.u.uAirK, beta, 0.93, AIR.steps, Math.min(fr, 4 / Math.max(beta, 1e-4)));
    gl.bindFramebuffer(gl.FRAMEBUFFER, V.a.fb); gl.viewport(0, 0, V.a.w, V.a.h); gl.bindVertexArray(V.vao); gl.drawArrays(gl.TRIANGLES, 0, 3);
    const Q = V.pr.mean; gl.useProgram(Q.p); ray(Q.u); gl.activeTexture(gl.TEXTURE22); gl.bindTexture(gl.TEXTURE_2D, V.a.tex); gl.uniform1i(Q.u.uAirT, 22);
    gl.bindFramebuffer(gl.FRAMEBUFFER, V.b.fb); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    const Y = V.pr.lay; gl.bindVertexArray(V.vao); gl.useProgram(Y.p); ray(Y.u); gl.uniform2f(Y.u.uLay, list.length ? 1 : 0, wet ? 1 : 0); gl.activeTexture(gl.TEXTURE24); gl.bindTexture(gl.TEXTURE_2D, wet || V.b.tex); gl.uniform1i(Y.u.uDropT, 24); gl.activeTexture(gl.TEXTURE22); gl.bindTexture(gl.TEXTURE_2D, V.b.tex); gl.uniform1i(Y.u.uAirT, 22);
    gl.activeTexture(gl.TEXTURE23); gl.bindTexture(gl.TEXTURE_2D, V.back.tex); gl.uniform1i(Y.u.uBackT, 23);
    gl.bindFramebuffer(gl.FRAMEBUFFER, src); gl.viewport(0, 0, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3);
    done();
    AIR.stats.drawn = list.length; AIR.stats.beta = beta; AIR.stats.ms = performance.now() - t0;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
