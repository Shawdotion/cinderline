/* GENERATED from src/eye-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* eye-fx.ts (As dark as it is 7.421): THE PLAYER'S OWN EYE, worked from the picture itself.

   The picture was exposed by what the battle's light says at the place the eye stands (gl-world.ts oneEye). That is right for
   a field and wrong for a beam: a man in the dark with a torch stands in no light at all and looks at a pool of it, so the
   pool was drawn as the dark-adapted eye would have it, a white fog; and a lamp shone in his face dimmed nothing. An eye
   goes by what falls on it. So the finished picture, before it is shown, is measured as light, in cd/m2, and an eye is kept
   for it, a few dozen patches of its field across:

     WHAT IT SEES      each patch's mean light, with the veil that everything bright in the view lays over it (the glare's
                       own picture, gl-world.ts oneGlare)
     WHAT IT TAKES     the eye's gain is set partly by the patch itself and partly by the whole view (LOCAL: the nerves pool
                       over a good part of the field, and the eye looks about), the whole being a mean of roots: a lamp far
                       off is a point that moves it little, a lit wall is the view
     HOW LONG          eyesight.ts `dark`, the men's own eye, with the same numbers: light taken up in a second, the dark back
                       in the nerves in a few, and the pigment it has bleached in minutes. So a searchlight leaves its mark
                       where it stood in the view, and the dark after it is darker. And the cones' quick part, within the
                       flash itself: a man sees the room by his own muzzle's light, though not wholly (QUICK short of it)
     WHAT IS SHOWN     skylight.ts `adapt`, the picture's one exposure, for the light each patch is used to: the picture is
                       multiplied by it, patch by patch, read through a smooth curve so that no patch has an edge

   and in the dark two things more, both the rods' own: fine detail goes (Shlaer 1937, as Ward fits it: 20 cycles a degree by
   a street lamp, 5 under a full moon, 2 under cloud), and the least steps swim a little (the grain of too few photons).

   AN IMAGE TUBE before the eye (nvg.ts: MODEL.tube) is measured the same way: the tube's own automatic brightness holds what
   it puts out to a few cd/m2 on a bright night and gives all the gain it has on a black one; the eye is used to the tube's
   glass, not to the night; and its grain is eyesight.ts's own figure for what the men can make out through it.

   By day the picture is as it was: the eye's part fades out over a street lamp's light (DAY). All of it is on the card, a few
   hundred points of work; nothing here is read by the battle. GL.eyeModel.on false: the old exposure alone. */
(function (root     ) {
  'use strict';
  const GL = root.CinderGL, GC = root.CinderGLCore, EY = root.CinderEyesight, SL = root.CinderSkylight;
  const I = GL && GL.internal, gl                         = I && I.gl;
  if (!GL || !gl || !GC || !EY || !SL) return;
  const MODEL      = GL.eyeModel = {
    on: true,
    cols: 32,                 // patches across the view
    local: 0.45,              // LOCAL: how much of a patch's gain is its own light's, the rest the whole view's (in the logarithm)
    power: 0.5, centre: [0.3, 6],   // the whole view's mean: of this power of the light; the edge's weight, and how fast the middle's falls (heights squared)
    quick: 0.6, back: 0.1,    // the cones' quick part stops this many powers of ten short of the light, and lets go in so many seconds
    day: [1, 2.2],            // log10 cd/m2 of what the eye stands in: under the first this is all the eye, over the second none of it
    after: 0.12,              // how much of the light a bleached patch still seems to see is shown (EST): the after-image
    grain: 2.2,               // the dark's own swimming, in 255ths of the picture, one sigma (EST: about its least step)
    soft: 0.8,                // the most of the fine detail that goes
    tube: null,               // the tube before the eye: null, 'green' or 'white' (nvg.ts), or 'old'
    /* a tube: the most it gives (cd/m2 out for one in, a PVS-14's 3,000), what its automatic brightness holds the mean of
       its glass to, how many times that its brightest is, and its halo (the share of a lamp's light thrown round it, and how
       many degrees out: twice the gap between its plates, 0.2 mm in 18 mm of glass that shows 40 degrees; an old tube's wider) */
    tubes: { green: { gain: 3000, hold: 4, most: 9, halo: 0.03, wide: 0.9, col: [0.42, 1.2, 0.34], law: 'gen3' }, white: { gain: 3600, hold: 4.5, most: 9, halo: 0.02, wide: 0.75, col: [0.86, 1.02, 1.12], law: 'gen3' },
      old: { gain: 900, hold: 3, most: 7, halo: 0.06, wide: 1.4, col: [0.45, 1.2, 0.3], law: 'old' } },
  };
  const VS = `#version 300 es
layout(location=0)in vec2 aCorner;out vec2 vUv;void main(){vUv=aCorner*.5+.5;gl_Position=vec4(aCorner,0.,1.);}`;
  /* the light an eye takes from a colour: the cones' luminance by day, the rods' by night (gl-world.ts RODS_GLSL: a red goes
     dark, a blue keeps its light, white is the same to both), in cd/m2 */
  const LAW = `
uniform float uUnit;          // cd/m2 of a value of one as light
float lg(float v){return log(max(v,1e-12))/2.302585;}
float eyeL(vec3 c){
 float Y=max(dot(c,vec3(.2126,.7152,.0722)),0.),X=dot(c,vec3(.4124,.3576,.1805)),Z=dot(c,vec3(.0193,.1192,.9505));
 float V=X>1e-12?Y*max(0.,1.33*(1.+(Y+Z)/X)-1.68)/2.573:Y;
 return max(mix(Y,V,1.-smoothstep(-2.301,.699,lg(Y*uUnit)))*uUnit,1e-7);
}
/* what an image tube takes: red and the near infrared more than blue (a gallium arsenide cathode's), white as white */
float tubeL(vec3 c){return max(dot(c,vec3(.45,.45,.1))*uUnit,1e-9);}`;
  /* the whole view, as one light */
  const GLOB_FS = `#version 300 es
precision highp float;
uniform sampler2D uImg;uniform vec4 uMean;   // the power; the edge's weight; how fast the middle's falls; the picture's width over its height
uniform float uTubeOn;` + LAW + `
out vec4 o;
void main(){
 ivec2 n=textureSize(uImg,0);float s=0.,w=0.,q=0.;
 for(int j=0;j<n.y;j++)for(int i=0;i<n.x;i++){
  vec3 c=texelFetch(uImg,ivec2(i,j),0).rgb;vec2 p=(vec2(i,j)+.5)/vec2(n)-.5;p.x*=uMean.w;
  float k=uMean.y+exp(-dot(p,p)*uMean.z);
  s+=k*pow(eyeL(c),uMean.x);q+=k*min(tubeL(c),1e4);w+=k;
 }
 o=vec4(pow(s/w,1./uMean.x),q/w,0.,1.);
}`;
  /* each patch of the eye, a step on: r the log10 of what its nerves are used to, g the share of its pigment bleached, b the
     quick part (log10) */
  const STEP_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uImg;uniform sampler2D uVeil;uniform sampler2D uGlob;uniform sampler2D uWas;
uniform vec4 uT;               // seconds; adapt at once; the nerves' time to take light up and to lose it
uniform vec4 uPig;             // the pigment's time to grow again; the light that bleaches it; how much of a patch's gain is its own; what it starts with
uniform vec2 uQuick;           // how far short the quick part stops; how fast it lets go` + LAW + `
out vec4 o;
void main(){
 vec3 c=texture(uImg,vUv).rgb+texture(uVeil,vUv).rgb*.0133;
 float L=eyeL(c),G=texelFetch(uGlob,ivec2(0),0).r,l=lg(max(exp(mix(log(G),log(L),uPig.z)),1e-6));
 vec4 a=texelFetch(uWas,ivec2(gl_FragCoord.xy),0);
 if(uT.y>.5){o=vec4(l,uPig.w,l-uQuick.x,1.);return;}
 float d=l-a.r,q=l-uQuick.x;
 a.r=l-d*exp(-uT.x/(d>0.?uT.z:uT.w));
 a.b=q>a.b?q:q+(a.b-q)*exp(-uT.x/uQuick.y);
 /* the pupil it leaves open (Moon and Spencer 1944, mm2), and what that lets in to bleach */
 float pd=4.9-3.*tanh(.4*(lg(L)+.5)),on=L>.01?L*.785398*pd*pd*1.4/uPig.y:0.,k=on+1./uPig.x,ps=on/k;
 a.g=ps+(a.g-ps)*exp(-k*uT.x);
 o=vec4(a.rgb,1.);
}`;
  /* and what the picture is to be multiplied by there: r its logarithm, g the after-image's light, b the log10 of the light
     the patch is used to */
  const MAP_FS = `#version 300 es
precision highp float;
uniform sampler2D uEye;uniform sampler2D uGlob;uniform sampler2D uExpo;
uniform vec4 uK;               // Crawford's equivalent background for a whole bleach; the after-image's share; how much of this eye there is; unused
uniform vec4 uTb;              // a tube: on; the most it gives; what it holds its glass to; unused` + LAW + `
out vec4 o;
/* the picture's share for a cd/m2, to an eye used to L (skylight.ts adapt, as a table: its logarithm by log10 L from -7 to 6) */
float expoOf(float l){float x=clamp((l+7.)/13.,0.,1.)*255.;int i=int(min(x,254.));return mix(texelFetch(uExpo,ivec2(i,0),0).r,texelFetch(uExpo,ivec2(i+1,0),0).r,x-float(i));}
void main(){
 if(uTb.x>.5){
  float G=texelFetch(uGlob,ivec2(0),0).g,k=min(uTb.y,uTb.z/G),out1=k*G;
  o=vec4(log(k*uUnit)+expoOf(lg(max(out1,.02))),0.,lg(out1),1.);return;
 }
 ivec2 n=textureSize(uEye,0),p=ivec2(gl_FragCoord.xy);vec3 a=vec3(0.);
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){float w=(i==0?.5:.25)*(j==0?.5:.25);a+=w*texelFetch(uEye,clamp(p+ivec2(i,j),ivec2(0),n-1),0).rgb;}
 float over=uK.x*a.g*a.g,L=max(pow(10.,a.b),pow(10.,a.r)+over),l=lg(L),x=expoOf(l);
 o=vec4((x+log(uUnit))*uK.z,uK.y*over*exp(x)*uK.z,l,1.);
}`;
  let PRG      = null, failed = false, W = 0, H = 0, S      = null, X      = null, G1      = null, M      = null, cur = 0, key = '', was      = { sim: null, tgt: null, t: 0, now: 0 };
  function make(w        , h        , inner        , type        , lin         )      {
    const t = gl.createTexture(), f = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, inner, w, h, 0, gl.RGBA, type, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, lin ? gl.LINEAR : gl.NEAREST], [gl.TEXTURE_MAG_FILTER, lin ? gl.LINEAR : gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('no float target for the eye');
    return { t, f, w, h };
  }
  /* the exposure as a table, from the one function there is */
  function table()       {
    const NL = root.CinderNightLight, k = (SL.SIGHT.on ? 1 : 0) + '|' + SL.SIGHT.lo + '|' + SL.SIGHT.hi + '|' + (NL && NL.model.on !== false ? 1 : 0);
    if (X && key === k) return;
    const a = new Float32Array(256 * 4), un = Math.PI / SL.REF().lux;
    for (let i = 0; i < 256; i++) a[i * 4] = Math.log(SL.adapt(Math.pow(10, -7 + 13 * i / 255)) * un);
    if (!X) { X = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, X); for (const [q, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, q, v); }
    gl.bindTexture(gl.TEXTURE_2D, X); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 256, 1, 0, gl.RGBA, gl.FLOAT, a);
    key = k;
  }
  function ready(w        , h        )          {
    if (failed) return false;
    try {
      if (!PRG) PRG = { glob: GC.program(gl, VS, GLOB_FS, 'eyeglob'), step: GC.program(gl, VS, STEP_FS, 'eyestep'), map: GC.program(gl, VS, MAP_FS, 'eyemap') };
      const cw = MODEL.cols | 0, ch = Math.max(4, Math.round(cw * h / w));
      if (!S || W !== cw || H !== ch) {
        if (S) for (const s of [S[0], S[1], M]) { gl.deleteTexture(s.t); gl.deleteFramebuffer(s.f); }
        S = [make(cw, ch, gl.RGBA32F, gl.FLOAT, false), make(cw, ch, gl.RGBA32F, gl.FLOAT, false)]; M = make(cw, ch, gl.RGBA16F, gl.HALF_FLOAT, true);
        if (!G1) G1 = make(1, 1, gl.RGBA32F, gl.FLOAT, false);
        W = cw; H = ch; was.sim = null;
      }
      table();
      if (PRG.glob.failed || PRG.step.failed || PRG.map.failed) throw new Error('the eye would not build');
    } catch (e) { failed = true; console.warn('Cinderline GL: the player\'s own eye is unavailable; the picture is exposed as before.', e); return false; }
    return true;
  }
  const bind = (unit        , t     )       => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); };
  /* The eye a step on, from the picture's pyramid (POST.pyr: as light, a quarter the size and halved down) and its veil; gives
     the map the finishing pass multiplies by, or null (the picture is then exposed as it was). Called with the finishing
     pass's state: nothing tested, nothing blended, its corners bound. */
  /* how much of this is the picture's: all of it by night, none by day (MODEL.day, by the light the eye stands in) */
  function muchOf(LIGHT     )         {
    const L = LIGHT.spec && LIGHT.spec.Leye > 0 ? Math.log10(LIGHT.spec.Leye) : 9, z = Math.min(1, Math.max(0, (L - MODEL.day[0]) / (MODEL.day[1] - MODEL.day[0])));
    return 1 - z * z * (3 - 2 * z);
  }
  function step(POST     , LIGHT     , veil     )      {
    if (!MODEL.on || !LIGHT.one || !(LIGHT.rodUnit > 0) || !POST.pyr || POST.pyr.length < 3 || !veil) { was.sim = null; return null; }
    if (!ready(POST.w, POST.h)) return null;
    /* (the battle's clock; and while the battle is held, the watcher's own: he goes on looking about, and his eye goes on) */
    const P = I.POV, sim = LIGHT.sim, E = GL.eye, t = GL.timeDrawn ? GL.timeDrawn() : 0, now = performance.now() / 1000, dt = t > was.t ? t - was.t : t === was.t ? Math.min(0.1, Math.max(0, now - was.now)) : 0;
    const tgt = P && P.target || null, tb = MODEL.tube ? MODEL.tubes[MODEL.tube] : null;
    /* at once where the camera has jumped, the battle is another or the eyes are another man's: and those are as his are */
    const jump = was.sim !== sim || was.tgt !== tgt || (E && E.jump) || t < was.t - 0.5 || dt > 30, y = EY.EYE;
    was.sim = sim; was.tgt = tgt; was.t = t; was.now = now;
    const much = muchOf(LIGHT);
    const Y = POST.pyr, small = Y[Y.length - 1], lv = Math.max(0, Math.min(Y.length - 1, Math.round(Math.log2(Math.max(1, Y[0].w / (W * 1.3))))));
    const pass = (prog     , to     , set                  )       => { gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); gl.viewport(0, 0, to.w, to.h); gl.useProgram(prog.p); gl.uniform1f(prog.u.uUnit, LIGHT.rodUnit); set(prog.u); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    const src = Y.length > 4 ? Y[Y.length - 2] : small;
    bind(0, src.dn);
    pass(PRG.glob, G1, (u) => { gl.uniform1i(u.uImg, 0); gl.uniform4f(u.uMean, MODEL.power, MODEL.centre[0], MODEL.centre[1], POST.w / POST.h); });
    const nx = 1 - cur;
    bind(0, Y[lv].dn); bind(1, veil); bind(2, G1.t); bind(3, S[cur].t);
    pass(PRG.step, S[nx], (u) => {
      gl.uniform1i(u.uImg, 0); gl.uniform1i(u.uVeil, 1); gl.uniform1i(u.uGlob, 2); gl.uniform1i(u.uWas, 3);
      gl.uniform4f(u.uT, Math.min(dt, 5), jump ? 1 : 0, y.up, y.down); gl.uniform4f(u.uPig, y.pig, y.Q, MODEL.local, tgt && tgt._eyP > 0 ? tgt._eyP : 0); gl.uniform2f(u.uQuick, MODEL.quick, MODEL.back);
    });
    cur = nx;
    bind(0, S[cur].t); bind(1, G1.t); bind(2, X); bind(3, null);
    pass(PRG.map, M, (u) => {
      gl.uniform1i(u.uEye, 0); gl.uniform1i(u.uGlob, 1); gl.uniform1i(u.uExpo, 2);
      gl.uniform4f(u.uK, y.eq, MODEL.after, much, 0); gl.uniform4f(u.uTb, tb ? 1 : 0, tb ? tb.gain : 0, tb ? tb.hold : 0, 0);
    });
    bind(2, null); bind(1, null); bind(0, null);
    /* what the finishing pass wants: the map, how many degrees a pixel is, and the grain and halo of a tube */
    const deg = (P && P.cam ? P.cam.fovY : 1) * 180 / Math.PI / POST.h, law = tb ? EY.TUBE[tb.law] : null;
    return { map: M.t, deg, much, tube: tb, soft: Y[0].dn, halo: Y[Math.max(0, Math.min(3, Y.length - 1, Math.round(Math.log2(Math.max(1, (tb ? tb.wide : 1) / deg / 14)))))].dn, wide: tb ? tb.wide / deg / POST.h : 0,
      /* a tube's grain, one sigma of a patch a minute of arc across at a lux, for a picture shown a sixtieth of a second: a man's
         two-fifths of contrast is just made out at three sigma in the eye's fifth of a second (eyesight.ts tubeReach) */
      noise: law ? 0.4 / 3 * Math.sqrt(law.b2) * Math.sqrt(12) : 0 };
  }
  /* for a bench and a test: what the eye is now (a read of the card, which waits for it: never in play) */
  function read()      {
    if (!S) return null;
    const a = new Float32Array(4), b = new Float32Array(W * H * 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, G1.f); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, a);
    gl.bindFramebuffer(gl.FRAMEBUFFER, S[cur].f); gl.readPixels(0, 0, W, H, gl.RGBA, gl.FLOAT, b);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    let n = 0, p = 0, lo = 9, hi = -9; for (let i = 0; i < W * H; i++) { n += b[4 * i]; p = Math.max(p, b[4 * i + 1]); lo = Math.min(lo, b[4 * i]); hi = Math.max(hi, b[4 * i]); }
    return { view: a[0], tube: a[1], used: n / (W * H), lo, hi, bleached: p };
  }
  GL.eyeFx = { MODEL, step, read, much: muchOf, get failed()          { return failed; } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
