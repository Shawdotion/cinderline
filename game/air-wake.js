/* GENERATED from src/air-wake.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* air-wake.ts (Gunsmoke 7.405): how far what goes through the air has carried it, kept as a map.

   body-air.ts says how fast the air is going at any place it is asked about. A gun's smoke asks for each of its few thousand
   points, and goes along. A grenade's cloud has no points: it is a field of metre squares that a picture looks up along each of
   its rays (smoke-look.ts), some millions of times. So it is told instead where to look. For every eighth of a metre about
   the men this map keeps D, how far the air that is there now has been carried from where the wind alone would have it, and the
   smoke at a place p is looked up at p - D: where it came from. A man who walks out of a cloud has smoke after him because the
   air at his back, a pace outside, came from inside it.

   Each picture, on the card: first the speed v that everything moving gives the air, seen from above, a small square drawn for
   each body and each swirl it left (the push round an ellipse, the turning of a swirl and what goes along with it, as body-air.ts has them); then, for each
   cell, where its air was one picture ago, what that had been carried already, and what this picture adds:

       D(p) = (D(p - (w + v) dt) + v dt) exp(-dt / 7 s)

   with w the wind, which carries the map along with the smoke. In seven seconds smoke mixes with its neighbours over that
   distance, and no trace of where it came from is left. D is across the ground, two numbers; the third the map holds is how
   high the thing that moved the air there reaches, and over that the smoke is looked up where it is.

   The map is 64 m across, about the men who move, and costs nothing while nobody does. It is a drawing's: what the men of the
   battle can see through a cloud is worked out from the cloud itself (smoke-field.ts), and nobody's passing changes it. */
(function (root     ) {
  'use strict';
  const M = { on: true, cells: 512, cell: .125, hold: 7, most: 2.5, step: 1 / 45 };   // cells a side; m a cell; s a trace lasts; m, the furthest anything is said to have come; s, the shortest step worth taking
  const BODIES = 24, SWIRLS = 96;

  const MARK_VS = `#version 300 es
precision highp float;
layout(location=0)in vec2 aC;
layout(location=1)in vec4 a0;       // a body: where, half its breadth, half its depth. A swirl: where, its strength over 2 pi, its core's square
layout(location=2)in vec4 a1;       // a body: which way and how fast, its foot, its top. A swirl: what goes along with it, its reach's square, its top
uniform vec3 uWin;                  // the map's corner (m), one over its breadth
uniform float uKind;                // 0 bodies, 1 swirls
out vec2 vP;flat out vec4 vA,vB;
void main(){
 vA=a0;vB=a1;float U=length(a1.xy);vec2 d=U>1e-4?a1.xy/U:vec2(1.,0.),o=aC*(uKind<.5?7.*max(a0.z,a0.w):sqrt(a1.z));
 vP=uKind<.5?vec2(dot(o,d),dot(o,vec2(-d.y,d.x))):o;                       // (a body's own frame: ahead, and to its left)
 gl_Position=vec4((a0.xy+o-uWin.xy)*uWin.z*2.-1.,0.,1.);
}`;
  const MARK_FS = `#version 300 es
precision highp float;
in vec2 vP;flat in vec4 vA,vB;uniform float uKind;
out vec4 outColor;                  // m/s, how fast times how high, how fast
void main(){
 float r2=dot(vP,vP);vec2 v;
 if(uKind<.5){
  /* the push round an ellipse, by Joukowski's map (body-air.ts): e deep, w broad */
  float w=vA.z,e=vA.w,R=.5*(w+e),k=.25*(e*e-w*w),U=length(vB.xy),A=max(w,e),t=1.-r2/(49.*A*A);if(t<=0.)discard;
  vec2 q=vP/vec2(e,w);
  if(dot(q,q)<1.)v=vec2(U,0.);
  else{
   vec2 z=vec2(vP.x*vP.x-vP.y*vP.y-4.*k,2.*vP.x*vP.y);float m=length(z);
   vec2 s=vec2(sqrt(max(0.,.5*(m+z.x))),sqrt(max(0.,.5*(m-z.x))));if(z.y<0.)s.y=-s.y;if(dot(s,vP)<0.)s=-s;
   vec2 g=.5*(vP+s),d=vec2(g.x*s.x-g.y*s.y,g.x*s.y+g.y*s.x);
   v=U*(R*R-k)*d/max(dot(d,d),1e-6)*t*t;
  }
  vec2 f=vB.xy/max(U,1e-5);v=vec2(f.x*v.x-f.y*v.y,f.y*v.x+f.x*v.y);
 }else{
  float c=1.-r2/vB.z;if(c<=0.)discard;
  float b=vA.w+.025*vB.z;
  v=(vA.z*(r2<1e-4*vA.w?1./vA.w:(1.-exp(-r2/vA.w))/r2)*vec2(-vP.y,vP.x)+vB.xy*exp(-r2/b)/b)*c*c;
 }
 float s=length(v);outColor=vec4(v,s*vB.w,s);
}`;
  const STEP_VS = `#version 300 es
layout(location=0)in vec2 aC;
void main(){gl_Position=vec4(aC,0.,1.);}`;
  const STEP_FS = `#version 300 es
precision highp float;
uniform sampler2D uOld,uV;
uniform vec4 uWin;                  // this map's corner and the last one's (m)
uniform vec4 uHow;                  // the wind (m/s), the time (s), what is left of a trace after it
uniform vec3 uMap;                  // one over its cells, one over its breadth, the most
out vec4 outColor;                  // how far it has come (m), how high what brought it reaches (m, the world's), and how far in all
/* the old map between its cells, by a cubic through four of them each way (Catmull and Rom's, in nine looks). Straight lines between two cells
   blur a trace a little at every step: a man's was half gone in half a second, four times as fast as his own wake mixes it */
vec4 was(vec2 u){
 vec2 s=u/uMap.x,t=floor(s-.5)+.5,f=s-t,a=f*(-.5+f*(1.-.5*f)),b=1.+f*f*(-2.5+1.5*f),c=f*(.5+f*(2.-1.5*f)),d=f*f*(-.5+.5*f),m=b+c;
 vec2 p=(t-1.)*uMap.x,q=(t+c/m)*uMap.x,r=(t+2.)*uMap.x;
 return (texture(uOld,vec2(p.x,p.y))*a.x+texture(uOld,vec2(q.x,p.y))*m.x+texture(uOld,vec2(r.x,p.y))*d.x)*a.y
       +(texture(uOld,vec2(p.x,q.y))*a.x+texture(uOld,vec2(q.x,q.y))*m.x+texture(uOld,vec2(r.x,q.y))*d.x)*m.y
       +(texture(uOld,vec2(p.x,r.y))*a.x+texture(uOld,vec2(q.x,r.y))*m.x+texture(uOld,vec2(r.x,r.y))*d.x)*d.y;
}
void main(){
 vec2 at=gl_FragCoord.xy*uMap.x,p=uWin.xy+at/uMap.y;vec4 v=texture(uV,at);
 vec2 u=(p-(v.xy+uHow.xy)*uHow.z-uWin.zw)*uMap.y;
 vec4 D=any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.)))?vec4(0.):was(u);
 vec2 m=v.xy*uHow.z,d=(D.xy+m)*uHow.w;float l=length(d),a=length(D.xy),b=length(m);
 outColor=vec4(d*min(1.,uMap.z/max(l,1e-5)),(D.z*a+v.z/max(v.w,1e-6)*b)/max(a+b,1e-6),min(l,uMap.z));
}`;

  function make(gl     , host     )      {
    const N = M.cells, SIZE = N * M.cell, B8 = new Float32Array(BODIES * 8), S8 = new Float32Array(SWIRLS * 8), Z = [0, 0];
    const W      = { failed: false, on: false, ready: null, i: 0, x: 0, y: 0, dt: 0, idle: 0, cx: 0, cy: 0, wx: 0, wy: 0, n: Z, steps: 0 };
    const half = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');

    function kit()      {
      if (W.ready || W.failed) return W.ready;
      if (!half) { W.failed = true; return null; }
      try {
        const K      = { mark: host.program(gl, MARK_VS, MARK_FS, 'wakemark'), step: host.program(gl, STEP_VS, STEP_FS, 'wakestep') };
        const pic = () => {
          const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, N, N, 0, gl.RGBA, gl.HALF_FLOAT, null);
          for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
          for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
          gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
          if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('no picture of the air');
          return { t, f };
        };
        K.d = [pic(), pic()]; K.v = pic(); for (const d of K.d) { gl.bindTexture(gl.TEXTURE_2D, d.t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_NEAREST); gl.generateMipmap(gl.TEXTURE_2D); }
        const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const corners = () => { gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0); };
        K.all = gl.createVertexArray(); gl.bindVertexArray(K.all); corners();
        K.marks = gl.createVertexArray(); gl.bindVertexArray(K.marks); corners(); K.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, K.buf); gl.bufferData(gl.ARRAY_BUFFER, max(B8.byteLength, S8.byteLength), gl.DYNAMIC_DRAW);
        for (const k of [0, 1]) { gl.enableVertexAttribArray(1 + k); gl.vertexAttribPointer(1 + k, 4, gl.FLOAT, false, 32, k * 16); gl.vertexAttribDivisor(1 + k, 1); }
        gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, null); W.ready = K;
      } catch (e) { console.warn('Cinderline GL: the air keeps no trace of who went by.', e); W.failed = true; }
      return W.ready;
    }
    const max = Math.max;

    /* A picture's time, told once a frame before anything is drawn from the map: what moves (body-air.ts), about where, and the wind
       there. Only kept: the card's work is done when somebody asks (now), who has the card in his hands. */
    W.tick = function (dt        , air     , x        , y        , wx        , wy        )       {
      if (!M.on || W.failed) { W.on = false; return; }
      W.n = air ? air.pack(x, y, B8, S8) : Z; const some = W.n[0] + W.n[1] > 0;
      if (some) { W.idle = 0; W.cx = x; W.cy = y; if (!W.on) { W.on = true; W.fresh = true; W.dt = 0; } } else if (W.on && (W.idle += dt) > 3 * M.hold) W.on = false;
      W.wx = wx; W.wy = wy; if (W.on) W.dt = Math.min(.2, W.dt + dt);
    };
    /* THE MAP AS IT IS: its picture, its corner (m) and one over its breadth; null when nobody has moved. The card's state is the
       asker's to set again: its framebuffer, its viewport, its blending, its program and the first two units. */
    W.now = function ()      {
      if (!W.on || !kit()) return null; const K = W.ready;
      if (W.dt >= M.step || W.fresh) {
        const x = Math.floor((W.cx - SIZE / 2) / M.cell) * M.cell, y = Math.floor((W.cy - SIZE / 2) / M.cell) * M.cell, from = K.d[W.i], to = K.d[1 - W.i];
        gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.SCISSOR_TEST); gl.viewport(0, 0, N, N); gl.clearColor(0, 0, 0, 0);
        if (W.fresh) { gl.bindFramebuffer(gl.FRAMEBUFFER, from.f); gl.clear(gl.COLOR_BUFFER_BIT); W.x = x; W.y = y; W.fresh = false; }
        gl.bindFramebuffer(gl.FRAMEBUFFER, K.v.f); gl.clear(gl.COLOR_BUFFER_BIT);
        if (W.n[0] + W.n[1]) {
          gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(K.mark.p); gl.uniform3f(K.mark.u.uWin, x, y, 1 / SIZE); gl.bindVertexArray(K.marks); gl.bindBuffer(gl.ARRAY_BUFFER, K.buf);
          for (const k of [0, 1]) if (W.n[k]) { gl.bufferSubData(gl.ARRAY_BUFFER, 0, k ? S8 : B8, 0, W.n[k] * 8); gl.uniform1f(K.mark.u.uKind, k); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, W.n[k]); }
          gl.bindBuffer(gl.ARRAY_BUFFER, null);
        }
        gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); const u = K.step.u; gl.useProgram(K.step.p);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, K.v.t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, from.t); gl.uniform1i(u.uOld, 0); gl.uniform1i(u.uV, 1);
        gl.uniform4f(u.uWin, x, y, W.x, W.y); gl.uniform4f(u.uHow, W.wx, W.wy, W.dt, Math.exp(-W.dt / M.hold)); gl.uniform3f(u.uMap, 1 / N, 1 / SIZE, M.most);
        gl.bindVertexArray(K.all); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindVertexArray(null);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, to.t); gl.generateMipmap(gl.TEXTURE_2D); gl.bindTexture(gl.TEXTURE_2D, null);
        W.i = 1 - W.i; W.x = x; W.y = y; W.dt = 0; W.steps++;
      }
      /* (carried on by the wind for the time not stepped yet) */
      return { tex: K.d[W.i].t, x: W.x + W.wx * W.dt, y: W.y + W.wy * W.dt, k: 1 / SIZE };
    };
    W.clear = function ()       { W.on = false; W.dt = 0; };
    return W;
  }

  /* for a shader that asks where the smoke at a place came from: bind the map to uWake, its corner and one over its breadth to uWakeW,
     with a fourth of one (nought: there is no map, and it costs nothing) */
  const FROM_GLSL = `
uniform sampler2D uWake;uniform vec4 uWakeW;
vec3 cameFrom(vec3 p){
 if(uWakeW.w<.5)return p;
 vec2 u=(p.xy-uWakeW.xy)*uWakeW.z,e=abs(u*2.-1.);float k=1.-smoothstep(.85,1.,max(e.x,e.y));if(k<=0.)return p;
 vec4 D=textureLod(uWake,u,0.);return vec3(p.xy-D.xy*(k*(1.-smoothstep(D.z,D.z+.8,p.z))),p.z);
}
/* how far the air about a place has come, at the most a step there can miss: its mean over squares 4 m across (5) or 2 (4), at the thinnest a man's lane */
float stirred(vec3 p,float size){return uWakeW.w<.5?0.:textureLod(uWake,(p.xy-uWakeW.xy)*uWakeW.z,size).w;}`;
  root.CinderAirWake = { model: M, make, FROM_GLSL };
  if (typeof module !== 'undefined') module.exports = root.CinderAirWake;
})(typeof globalThis !== 'undefined' ? globalThis : this);
