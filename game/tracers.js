/* GENERATED from src/tracers.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* tracers.ts (Sparks): a round in the air, as the eye has it.

   Every bullet was the same thick pale line, one step's flight long, whatever it was and wherever it was seen from. A bullet
   gives no light: what is seen of one, by day, is hardly more than a scratch in the air. What is seen is the tracer, one round
   in four of a belt and the last three of a rifle's magazine (fall-of-shot.ts tracerRound, the battle's own rule: the painted
   tips that come up the belt, what the gunner learns from, and the light in the air are the same rounds).

   A TRACER IS A SMALL FIRE GOING VERY FAST. In its base burns a pinch of metal and salts: strontium for red, barium for green.
   It gives I candela, and that light is all there is. Seen from the side it is spread along the whole way the round goes while
   the eye gathers it, some fourteen metres, and is faint; seen from behind, going away or coming, it falls on one spot, and
   that spot blazes. Nobody drew the two differently: it is one sum,

        L = I p^2 / (Wa Wb (l + w) w)        cd/m2

   where p is the picture's points to a metre at one metre, Wa and Wb how far off the two ends of the streak are (m), and l and
   w how long and wide it comes out on the picture (points). A streak l long takes l times the points of a dot, and is as many
   times fainter. A dim igniter burns first, so the shooter is not blinded; then the full charge; then it is out, and the bullet
   goes on unseen.

   So too a rocket while its motor burns, a shell with its tracer, and a bolt of plasma, which is a longer fire and a ragged
   one. What they shed on the way (sparks, smoke) is thrown by sparks.ts, and so is the blast behind a launcher (launch).

   A round that strikes flat and goes on is drawn along both its ways, in and out, with the corner where it struck: the corner is
   where the two lines meet, worked back from the speeds it had before and after.

   The page calls round() once for each round in the air as it lays out the picture (gl-world.ts glEffects); they are drawn
   together, over the smoke, in one go. Nothing here is read by the battle. */
(function () {
  'use strict';
  const root      = typeof window !== 'undefined' ? window : globalThis;
  const max = Math.max, min = Math.min, hypot = Math.hypot, sqrt = Math.sqrt;

  /* ---- what each is ------------------------------------------------------------------------------------------------------------
     cd: candela at its full burn; w: how wide the fire is (m); dim, full, out: the metres from the muzzle at which its igniter
     has it seen at all, at which the whole charge is lit, and at which it is spent. The distances are the cartridges' own as
     they are published, rounded; the candela are EST from the charge. */
  const KINDS                      = {
    r556: { cd: 260, w: .012, dim: 6, full: 25, out: 800 },
    r762: { cd: 520, w: .016, dim: 10, full: 35, out: 850 },
    r127: { cd: 1700, w: .028, dim: 20, full: 80, out: 1900 },
    shell: { cd: 5000, w: .06, dim: 0, full: 12, out: 3500 },
    rocket: { cd: 26000, w: .11, body: 1.1, dim: 0, full: 1, out: 1e9 },     // the motor alight: a metre of flame behind it
    spent: { cd: 220, w: .02, dim: 0, full: 1, out: 1e9 },                   // and when it has burnt out: the glow of its hot throat
    bolt: { cd: 9000, w: .034, body: .6, dim: 0, full: 0, out: 1e9, fade: .7, rag: .2, glow: 6.5, white: .8 },
  };
  /* what burns in them, as the eye sees it (red, green and blue light, each a share of the strongest) */
  const FLAME                           = {
    strontium: [1, .13, .03], barium: [.3, 1, .22], magnesium: [1, .66, .26], motor: [1, .55, .18], nitrogen: [.5, .34, 1], argon: [.24, .4, 1], neon: [1, .24, .06],
  };
  /* The eastern guns' tracers burn green, the western ones' red; a German gun's of the old war, a yellowish white */
  const EAST = /^(ak|rp[dk]|pk|svd|tt33|makarov|dshk|kord|nsv|kpv|zu|yak|gsh|2a|7\.62x54|7\.62x39|5\.45|12\.7x108|14\.5|23x)/i, OLD = /^(mg42|mg34|kar98|k98|p38|p08)/i;
  const burns = (gun        )         => EAST.test(gun) ? 'barium' : OLD.test(gun) ? 'magnesium' : 'strontium';
  /* the share of its light it gives `way` metres out: a dim igniter, the whole charge, and out */
  function burning(K     , way        )         {
    if (way >= K.out) return 0; if (way < K.dim) return .03;
    const k = min(1, (way - K.dim) / max(.1, K.full - K.dim)), end = min(1, (K.out - way) / (K.out * .06));
    return (.03 + .97 * k * k * (3 - 2 * k)) * end;
  }
  /* the light of it on the picture, cd/m2 (the sum above) */
  const shown = (I        , p        , Wa        , Wb        , l        , w        )         => I * p * p / (Wa * Wb * (l + w) * w);

  const M      = {
    on: true,
    ball: .16,                     // how plain a round that carries no light is, by day: a scratch in the air, about so much brighter than what is behind it at its head (0: unseen)
    eye: 60,                       // how much more of it an eye gets than the picture: it goes with a moving light, so that hardly a metre of its fourteen is smeared, and tells apart things a quarter as wide as the picture's points (EST, 14 x 4)
    most: 8,                       // the brightest it shows, in the picture's whites
    thin: 1.8,                     // and the brightest of a bolt where it is only a line, far off, or its colour would be lost in white
    least: 1.5,                    // px: the narrowest drawn
    embers: 120,                   // m from the eye within which one sheds sparks
    law: { burning, shown, burns, KINDS, FLAME },
    stats: { drawn: 0, tracers: 0, ball: 0, splinters: 0, bolts: 0, rockets: 0 },
  };
  const API      = root.CinderTracers = { model: M };

  const GL      = root.CinderGL, I      = GL && GL.internal, S      = root.CinderSparks;
  if (typeof document === 'undefined' || !I || !I.gl || !GL.scene) return;
  const gl      = I.gl, C      = I.core;

  /* ---- the drawing -------------------------------------------------------------------------------------------------------------- */
  const VS = `#version 300 es
precision highp float;precision highp int;
${C.LIGHT_GLSL}
layout(location=0)in vec4 iTail;  // its hinder end, and how wide it burns (m)
layout(location=1)in vec4 iHead;  // its fore end, and a number of its own
layout(location=2)in vec4 iFire;  // its colour, and its candela (under nought: no light of its own, and how plain it is)
layout(location=3)in vec4 iForm;  // how soon its tail goes out, how ragged it is, how wide its glow (in its widths), how white its middle
uniform mat4 uMVP;uniform vec2 uViewport;uniform float uPxPerMetre;uniform float uPersp;uniform float uNearW;
uniform vec4 uEye;                // whites to a cd/m2 as the eye has it, the most shown, the narrowest drawn (px), the time (s)
flat out vec4 vA;                 // how long it comes out, how wide at its tail and head (px), and how much further off the tail is
flat out vec4 vB;flat out vec4 vC;flat out vec3 vD;
out vec2 vP;                      // along it from its tail, and across it (px)
void main(){
 gl_Position=vec4(2.,2.,2.,1.);vA=vec4(1.);vB=vec4(0.);vC=vec4(1.);vD=vec3(0.);vP=vec2(0.);
 vec3 T=iTail.xyz,H=iHead.xyz;vec4 a=uMVP*vec4(T,1.),b=uMVP*vec4(H,1.);float wa=1.,wb=1.;
 if(uPersp>.5){
  float n=max(uNearW,.12);if(a.w<n&&b.w<n)return;
  if(a.w<n){float k=(n-a.w)/(b.w-a.w);a=mix(a,b,k);T=mix(T,H,k);}else if(b.w<n){float k=(n-b.w)/(a.w-b.w);b=mix(b,a,k);H=mix(H,T,k);}
  wa=a.w;wb=b.w;}
 vec2 A=(a.xy/a.w*.5+.5)*uViewport,B=(b.xy/b.w*.5+.5)*uViewport,d=B-A;float l=length(d);
 float ta=iTail.w*uPxPerMetre/wa,tb=iTail.w*uPxPerMetre/wb,least=uEye.z*(1.+iForm.w),ra=max(ta,least),rb=max(tb,least),wide=.5*(ra+rb);   // (the whiter its middle, the wider its line has to be to show its colour too)
 float E=iFire.w<0.?-iFire.w*min(.55,.5*(ta+tb)/wide+.42):iFire.w*uPxPerMetre*uPxPerMetre/(wa*wb*(l+wide)*wide)*uEye.x;
 if(E<.004)return;
 float g=iForm.z*.5,ha=ra*g,hb=rb*g;
 if(max(A.x,B.x)<-ha-hb||min(A.x,B.x)>uViewport.x+ha+hb||max(A.y,B.y)<-ha-hb||min(A.y,B.y)>uViewport.y+ha+hb)return;
 vec2 u=l>.01?d/l:vec2(1.,0.);bool fore=(gl_VertexID&1)==1;float side=(gl_VertexID&2)==2?1.:-1.;
 vP=vec2(fore?l+hb:-ha,side*(fore?hb:ha));
 vec2 s=A+u*vP.x+vec2(-u.y,u.x)*vP.y;
 vA=vec4(l,ra,rb,wa/wb);vB=vec4(iFire.rgb,E*wide*hazeFade((T+H)*.5));vC=iForm;vD=vec3(length(H-T),iHead.w,uEye.w);
 gl_Position=vec4(s/uViewport*2.-1.,mix(a.z/a.w,b.z/b.w,clamp(vP.x/max(l,.01),0.,1.)),1.);}`;
  const FS = `#version 300 es
precision highp float;
flat in vec4 vA;flat in vec4 vB;flat in vec4 vC;flat in vec3 vD;in vec2 vP;
uniform vec4 uEye;uniform float uBack;uniform float uPlain;uniform float uThin;out vec4 o;
float h1(float n){return fract(sin(n*12.9898+vD.y*78.233)*43758.547);}
float n1(float x){float i=floor(x),f=x-i;return mix(h1(i),h1(i+1.),f*f*(3.-2.*f));}
void main(){
 float k=clamp(vP.x/max(vA.x,.01),0.,1.),r=.5*mix(vA.y,vA.z,k),s=k*vA.w/(1.-k+k*vA.w),m=s*vD.x;   // s: how far along it, m: in metres
 float y=vP.y,x=vP.x-clamp(vP.x,0.,vA.x),e=vB.w/(2.*r);
 if(vC.y>0.){y+=r*vC.y*1.6*(n1(m*2.3)-.5)*(1.-s*.7);r*=1.+vC.y*.9*(n1(m*5.1+vD.z*30.)-.5);}
 float d=sqrt(x*x+y*y)/r,q=max(0.,1.-d/vC.z),core=exp(-1.15*d*d),glow=q*q/(1.+.45*d*d);
 /* its tail is where it was a sixtieth of a second ago: the eye is letting go of it */
 float tail=pow(s,vC.x)*(.72+.28*n1(m*1.7+3.))*(1.+.7*smoothstep(.86,1.,s));
 e*=tail;float hot=max(0.,log2(1.+e/uEye.y)),in_=smoothstep(0.,.55,s);
 /* Near to, a bolt is a white-hot thing in a coloured glow. Far off it is a line two or three points wide, and in eight times white
    a blue is white as well (a tracer's red is not): there its middle has a lower most, and is the colour of what burns in it */
 float near=max(smoothstep(2.5,10.,2.*r),1.-min(1.,vC.w*1.25)),top=mix(uThin,uEye.y,near),most=mix(uThin*2.7,uEye.y,near);
 float halo=e*most/(most+e)*in_*glow*(1.-.85*core*(1.-near))*(.2+.05*min(hot,6.));e*=top/(top+e)*in_;
 vec3 c=vB.rgb*e*core+pow(vB.rgb,vec3(1.8-.8*near))*halo+vec3(e*vC.w*core*core*near);
 /* light goes on what is there already, whose own light is about the picture's middle tone */
 float back=pow(uBack,.4545);vec3 v=pow(c+uBack,vec3(.4545))-back;
 /* a round that gives no light only shows as a share of what is behind it: the same line over a field and lost in a wood's shade */
 if(uPlain>.5){o=vec4(v/back,1.);return;}
 /* (it is a light, and the eye open to the night sees the colour of one down to its faint edge: gl-world.ts FINAL_FS) */
 o=vec4(v,1.-smoothstep(.02,.13,max(v.r,max(v.g,v.b))));}`;

  const WORDS = 16, CAP = 4096, F = new Float32Array(CAP * WORDS);
  let P      = null, failed = false, vao      = null, buf      = null, n = 0, plain = 0, sent = -1, live = false;   // n: those that burn, from the front of the store; plain: those that do not, from its end
  function prog()      {
    if (P || failed) return P;
    try {
      P = C.program(gl, VS, FS, 'tracers'); vao = gl.createVertexArray(); buf = gl.createBuffer();
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, F.byteLength, gl.DYNAMIC_DRAW);
      for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribDivisor(i, 1); }
      from(0);
      gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, null);
    } catch (e) { failed = true; P = null; console.warn('Cinderline GL: the tracers are unavailable.', e); }
    return P;
  }
  const from = (k        )       => { for (let i = 0; i < 4; i++) gl.vertexAttribPointer(i, 4, gl.FLOAT, false, WORDS * 4, k * WORDS * 4 + i * 16); };
  function put(tx        , ty        , tz        , w        , hx        , hy        , hz        , own        , c          , cd        , fade        , rag        , glow        , white        )       {
    if (n + plain >= CAP) return; const k = (cd < 0 ? CAP - ++plain : n++) * WORDS;
    F[k] = tx; F[k + 1] = ty; F[k + 2] = tz; F[k + 3] = w; F[k + 4] = hx; F[k + 5] = hy; F[k + 6] = hz; F[k + 7] = own;
    F[k + 8] = c[0]; F[k + 9] = c[1]; F[k + 10] = c[2]; F[k + 11] = cd; F[k + 12] = fade; F[k + 13] = rag; F[k + 14] = glow; F[k + 15] = white;
  }

  /* ---- the rounds ----------------------------------------------------------------------------------------------------------------- */
  const KNOWN                    = new WeakMap();
  let now = 0, before = -1, blink = 1 / 60, day = 1, eye      = null, own = 1;
  const gunOf = (p     )      => p.owner != null && sim.unitById ? sim.unitById(p.owner) : null;
  /* what a round is, asked once, when it is first seen */
  function meet(p     , x        , y        , z        )      {
    own = (own + .61803) % 97;
    const r      = { x, y, z, own, K: null, c: null, light: false, bounces: p.bounces || 0, shed: -1, E: p.energy || 1, vx: p.vx, vy: p.vy, vz: p.vz, turned: -1, bx: 0, by: 0, bz: 0, ax: 0, ay: 0, az: 0, owner: p.owner, mass: p.mass, hx: x, hy: y, hz: z, at: now };
    const u = gunOf(p), gun = String(u && (u.mountGun || u.weaponId) || p.round || '');
    if (p.plasma) { r.K = KINDS.bolt; r.c = FLAME[p.gas] || FLAME.nitrogen; r.light = true; r.bolt = true; return r; }
    if (p.kind === 'fragment') { r.splinter = true; r.c = [1, .42, .12]; return r; }
    if (p.kind === 'rocket') {
      if (p.motor) { r.K = KINDS.rocket; r.c = FLAME.motor; r.light = true; r.rocket = true; }
      /* a cannon's shell: every one is a tracer, a carrier's quick ones as much as a tank's. The slowest leaves at five times the
         speed of a launcher's grenade, which gives no light and is slow enough to be seen for the dark thing it is */
      else if ((p.mass || 0) > .5 || hypot(p.vx, p.vy, p.vz) > 350) { r.K = KINDS.shell; r.c = FLAME[burns(gun)]; r.light = true; }
      else r.slug = true;
      return r;
    }
    const m = p.mass || .004; r.K = m < .006 ? KINDS.r556 : m < .02 ? KINDS.r762 : m < .1 ? KINDS.r127 : KINDS.shell; r.c = FLAME[burns(gun)];
    r.light = !!(p.tracer || p.fos && p.fos.tracer);  // the battle's own word (a battle played from a file has it in the second)
    return r;
  }
  /* once a picture, before the rounds: how long a way each is seen over, and by what light */
  function begin()          {
    n = plain = 0; sent = -1; live = M.on && !!prog(); if (!live) return false;
    now = GL.timeDrawn(); const dt = now - before; before = now;
    if (dt > 0 && dt < .2) blink = max(1 / 200, min(1 / 45, dt * 1.15));
    day = max(0, min(1, (Math.log10(max(1e-3, I.ambLux)) - .7) / 2.3)); eye = I.POV.on ? I.POV.eye : null;
    const s = M.stats; s.drawn = s.tracers = s.ball = s.splinters = s.bolts = s.rockets = 0;
    const q = then; then = seen; seen = q; q.length = 0;
    let k = 0; for (const L of LAST) if (last(L)) LAST[k++] = L; LAST.length = k;
    return true;
  }
  /* ITS LAST STRETCH. A round that strikes is gone from the battle before the picture has shown the end of its way, and went out up
     to fourteen metres short of what it struck. It is kept, with the moment it struck (when: worked out from where it was as the step
     began and how fast it went), until the eye has let go of it. */
  const LAST        = [];
  /* A battle on another thread tells of a strike with a copy of the round (ghost-relay.ts): the one that was drawn is found by whose it
     was and where it had got to */
  let seen        = [], then        = [];
  function kin(p     )      {
    let best      = null, b = 30;
    for (const L of [seen, then]) for (const r of L) { if (r.owner !== p.owner || r.mass !== p.mass) continue; const d = hypot(r.hx - p.px, r.hy - p.py, r.hz - p.pz); if (d < b) { b = d; best = r; } }
    return best;
  }
  const when = (p     , t        )         => { const s = sim.stepSeconds || 1 / 60, v = hypot(p.vx, p.vy, p.vz), d = hypot(p.x - p.px, p.y - p.py, p.z - p.pz); return t - s + (v > 1 ? min(s, d / v) : 0); };
  function ended(p     , t        )       {
    const r = KNOWN.get(p) || (live && p.kind !== 'fragment' ? kin(p) || meet(p, p.px, p.py, p.pz) : null); if (!r || r.slug || LAST.length > 400) return;
    const v = hypot(r.vx, r.vy, r.vz); if (v < 1) return;
    LAST.push({ p, r, t: when(p, t), x: p.x, y: p.y, z: p.z, v, ux: r.vx / v, uy: r.vy / v, uz: r.vz / v, from: r.turned >= 0 ? hypot(p.x - r.bx, p.y - r.by, p.z - r.bz) : hypot(p.x - r.x, p.y - r.y, p.z - r.z) });
  }
  function last(L     )          {
    const s = L.t - now; if (s < -blink || s > .2) return false;
    const h = max(0, s) * L.v, l = min(L.from, (max(0, s) + min(blink, blink + s)) * L.v); if (l <= h) return s > 0;
    one(L.p, L.r, L.x - L.ux * l, L.y - L.uy * l, L.z - L.uz * l, L.x - L.ux * h, L.y - L.uy * h, L.z - L.uz * h, L.ux * L.v, L.uy * L.v, L.uz * L.v);
    return true;
  }
  /* Is this thing in the list still the round it was? A battle run on another thread (the base) is sent as what has changed, place by
     place: when one round goes, the next in the list takes over the thing it was written in. So a round that is not his, or is further
     from where it was than it could have flown, is a new one */
  const another = (p     , r     , hx        , hy        , hz        )          => r.owner !== p.owner || r.mass !== p.mass || r.bolt !== (p.plasma ? true : undefined)
    || hypot(hx - r.hx, hy - r.hy, hz - r.hz) > hypot(r.vx, r.vy, r.vz) * Math.abs(now - r.at) * 1.3 + 4;
  /* One round: its tail (where it was a step ago, or the muzzle it has just left) and its head. 1: it is drawn here; 2: it gives no
     light and is slow enough to be seen as the thing it is (a grenade), and is for the page to draw; 0: neither */
  function round(p     , tx        , ty        , tz        , hx        , hy        , hz        )         {
    if (!live) return 0;
    let r = KNOWN.get(p); if (!r || another(p, r, hx, hy, hz)) KNOWN.set(p, r = meet(p, tx, ty, tz));
    r.hx = hx; r.hy = hy; r.hz = hz; r.at = now;
    if (r.slug) return 2; if (!r.splinter) seen.push(r);
    if ((p.bounces || 0) !== r.bounces) turn(p, r);
    r.vx = p.vx; r.vy = p.vy; r.vz = p.vz;
    if (r.turned >= 0 && now - blink < r.turned) {    // the picture's moment, or its shutter's opening, is before it struck
      const s = r.turned - now, l = s > 0 ? blink : blink + s;
      if (l > 0) one(p, r, r.bx - r.ax * (s > 0 ? s + blink : l), r.by - r.ay * (s > 0 ? s + blink : l), r.bz - r.az * (s > 0 ? s + blink : l), r.bx - r.ax * max(0, s), r.by - r.ay * max(0, s), r.bz - r.az * max(0, s), r.ax, r.ay, r.az);
      if (s > 0) return 1; tx = r.bx; ty = r.by; tz = r.bz;
    }
    one(p, r, tx, ty, tz, hx, hy, hz, p.vx, p.vy, p.vz); return 1;
  }
  /* It has struck and gone on: where, and when. It came on at the speed it had, a, and left at b, and is at P now, s after the step
     began at Q: Q + a t = P - b (s - t), so t is the length along a - b of (P - Q - b s), over that of a - b itself */
  function turn(p     , r     )       {
    r.bounces = p.bounces || 0; const s = sim.stepSeconds || 1 / 60, a = r.vx - p.vx, b = r.vy - p.vy, c = r.vz - p.vz, q = a * a + b * b + c * c; if (q < 1) return;
    const t = max(0, min(s, ((p.x - p.px - p.vx * s) * a + (p.y - p.py - p.vy * s) * b + (p.z - p.pz - p.vz * s) * c) / q));
    r.turned = sim.time - s + t; r.ax = r.vx; r.ay = r.vy; r.az = r.vz; r.bx = p.px + r.vx * t; r.by = p.py + r.vy * t; r.bz = p.pz + r.vz * t; r.dim = .5;
  }
  function one(p     , r     , tx        , ty        , tz        , hx        , hy        , hz        , vx        , vy        , vz        )          {
    const dx = hx - tx, dy = hy - ty, dz = hz - tz, have = hypot(dx, dy, dz), v = hypot(vx, vy, vz), s = M.stats; s.drawn++;
    if (!(have > 1e-4)) return true;
    const ux = dx / have, uy = dy / have, uz = dz / have;
    if (r.splinter) {                                 // a splinter: hot off the burst, and dark within a tenth of a second or two
      const l = min(have, v * blink), T = 2050 * Math.exp(-(FRAG_LIFE - p.life) / (.12 + .2 * (r.own % 1))) + 300, k = Math.exp(-25690 * (1 / T - 1 / 2300)); s.splinters++;
      put(hx - ux * l, hy - uy * l, hz - uz * l, .006, hx, hy, hz, r.own, r.c, max(1e-4, 60 * k), .6, 0, 4, 0);
      if (day > .02 && M.ball > 0) put(hx - ux * l * .5, hy - uy * l * .5, hz - uz * l * .5, .005, hx, hy, hz, r.own, WHITE, -M.ball * .55 * day, .8, 0, 2, 0);
      return true;
    }
    const K = r.rocket && !(p.motor && p.motor.spent < p.motor.burn && sim.time >= p.motor.startAt) ? KINDS.spent : r.K;
    const way = hypot(hx - r.x, hy - r.y, hz - r.z), lit = r.light ? burning(K, way) * (r.dim || 1) : 0;
    if (r.bolt) return bolt(p, r, ux, uy, uz, hx, hy, hz, have, v);
    if (lit > 0) {
      const l = min(have + (K.body || 0), v * blink + (K.body || .08)), rk = K === KINDS.rocket;
      put(hx - ux * l, hy - uy * l, hz - uz * l, K.w, hx, hy, hz, r.own, r.c, K.cd * lit, rk ? .9 : 1.1, rk ? .5 : 0, rk ? 7 : 11, rk ? .5 : .4);
      if (r.rocket) s.rockets++; else s.tracers++;
      if (S && r.shed !== sim.time && lit > .1) shed(p, r, rk, ux, uy, uz, hx, hy, hz, have, v);
      return true;
    }
    if (M.ball > 0 && day > .02 && !r.rocket) { const l = min(have, v * blink); put(hx - ux * l, hy - uy * l, hz - uz * l, .007, hx, hy, hz, r.own, WHITE, -M.ball * day, .9, 0, 2, 0); s.ball++; }
    return true;
  }
  const WHITE = [1, .97, .9], FRAG_LIFE = (root.CinderSim && root.CinderSim.Simulation.fragmentModel || {}).life || .9;
  const near = (x        , y        , z        , m        )          => !eye || (x - eye.x) ** 2 + (y - eye.y) ** 2 + (z - eye.z) ** 2 < m * m;
  /* What a fire sheds as it goes, once a step: a tracer, a few crumbs of its charge that drop behind and burn out; a rocket's motor,
     sparks and the smoke of its powder. They leave at the round's own speed and the air stops them (sparks.ts, the law), so
     they are strewn along the way by themselves. */
  function shed(p     , r     , motor         , ux        , uy        , uz        , hx        , hy        , hz        , have        , v        )       {
    r.shed = sim.time; if (!near(hx, hy, hz, motor ? 400 : M.embers)) return;
    const w = sim.windAt ? sim.windAt(hx, hy, hz, sim.time) : sim.wind || ORIGIN, g = I.hAt(hx, hy), floor = { nx: 0, ny: 0, h: max(0, hz - g) };
    S.seed(hx, hy, hz, sim.time);
    const k = S.next(), x = hx - ux * have * k, y = hy - uy * have * k, z = hz - uz * have * k, at = { x, y, z, t: now, wx: w.x, wy: w.y, floor };
    if (!motor) { S.hot({ ...at, ax: ux, ay: uy, az: uz, cone: .03, n: 3, v: v * .5, least: .1, L: .8, T: 2300, burn: .05, cool: .07, light: 2.5, size: .0028, tint: [r.c[0], sqrt(r.c[1]), sqrt(r.c[2]), .9] }); return; }
    S.hot({ ...at, ax: -ux, ay: -uy, az: -uz, cone: .42, n: 14, v: 34, least: .1, L: 1.6, T: 2500, burn: .09, cool: .12, light: 5, size: .004 });
    S.dust({ ...at, x: hx, y: hy, z: hz, ax: ux, ay: uy, az: uz, strewn: have, n: 8 + min(24, have * 2.6), v: 4.5, least: .2, size: .13, takes: .24, thick: .62, rise: .2, stir: .035, life: 2.8, colour: [.8, .79, .76], root: .8, rootFor: .05 });
  }
  /* A LAUNCHER FIRED. What drives its round out of the tube goes out of the back of it as hard: burning powder, a cone of smoke,
     and the dust it lifts where that cone meets the ground. e: the battle's flash; m: the tube as it is drawn (its two ends) */
  /* once a shot, told by whose tube it is and when it was fired: from a battle on another thread the same flash may be another object
     by the next picture, and the same object another flash */
  const FIRED                   = new Map();
  function launch(e     , m     )          {
    if (!live || !S || !S.model.on) return false; const at = sim.time - (e.max - e.life), was = FIRED.get(e.owner);
    if (was !== undefined && Math.abs(was - at) < .1) return true; FIRED.set(e.owner, at);
    const x = m.bx, y = m.by, z = m.bz, g = I.hAt(x, y), h = max(0, z - g), t = now - max(0, min(.05, e.max - e.life)), k = sqrt(e.scale || 1), w = sim.windAt ? sim.windAt(x, y, z, sim.time) : sim.wind || ORIGIN;
    const back = { x, y, z, t, ax: -m.ax, ay: -m.ay, az: -m.az, wx: w.x, wy: w.y, floor: { nx: 0, ny: 0, h } }, fore = { ...back, x: m.x, y: m.y, z: m.z, ax: m.ax, ay: m.ay, az: m.az };
    S.seed(x, y, z, sim.time);
    S.hot({ ...back, cone: .13, n: 9, v: 34, least: .05, L: .8, g: 0, T: 2350, burn: .018, cool: .03, light: 4.5, size: .13 * k, tint: [1, .72, .36, .4] });
    S.hot({ ...back, cone: .2, n: 150, v: 95, least: .05, L: 1.1, T: 2400, burn: .05, cool: .09, light: 5, size: .003, bounce: .3 });
    S.dust({ ...back, cone: .2, n: 44, v: 70, least: .03, size: .11 * k, takes: .2, thick: 2.2, rise: .22, stir: .04, life: 3.4, colour: [.79, .78, .75], root: 2.2, rootFor: .07 });
    S.dust({ ...fore, cone: .24, n: 16, v: 34, least: .05, size: .07 * k, takes: .22, thick: 1.4, rise: .2, stir: .04, life: 2.4, colour: [.79, .78, .75], root: 1.6, rootFor: .05 });
    /* the ground behind him: where the edge of the cone (0.2 rad) comes down to it */
    const f = h / max(.12, Math.tan(.2) + m.az), gx = x - m.ax * min(6, f), gy = y - m.ay * min(6, f), gz = I.hAt(gx, gy), gm = root.CinderGore && root.CinderGore.ground ? root.CinderGore.ground() : null;
    if (f < 9) S.dust({ ...back, x: gx, y: gy, z: gz + .05, az: .22, cone: 1.05, n: 26, v: 9, least: .1, size: .16, takes: .2, thick: 1.1, rise: .1, stir: .03, life: 3.2, flat: .5, colour: gm ? gm.dust.map((v        ) => v / 255) : [.62, .55, .44] });
    S.pool({ x, y, z: g, t, nz: 1, up: max(.4, h), cd: 60000, T: 2300, fades: .035, r: 7 });
    return true;
  }
  const ORIGIN = { x: 0, y: 0, z: 0 };
  /* a bolt of plasma: half a metre of light, wider and brighter by the energy still in it. A picture is open for longer than it takes
     to go its own length, so what is seen is a rod of light as long as the way it went in that time */
  function bolt(p     , r     , ux        , uy        , uz        , hx        , hy        , hz        , have        , v        )          {
    const K = KINDS.bolt, e = max(.12, min(1, sqrt((p.energy || r.E) / r.E))), l = min(have + K.body, v * blink * .75 + K.body);
    put(hx - ux * l, hy - uy * l, hz - uz * l, K.w * (.5 + .5 * e), hx, hy, hz, r.own, r.c, K.cd * e * e, K.fade, K.rag, K.glow, K.white); M.stats.bolts++;
    return true;
  }

  /* the colour a round burns in, if there is fire in it as it strikes (strikes.ts: it breaks up and goes on burning) */
  function flame(p     )                  {
    if (!p || !live || p.plasma || p.kind === 'rocket' || p.kind === 'fragment') return null;
    const r = KNOWN.get(p) || (p.px != null ? kin(p) || meet(p, p.px, p.py, p.pz) : null);
    return r && r.light && burning(r.K, hypot(p.x - r.x, p.y - r.y, p.z - r.z)) > .05 ? r.c : null;
  }
  /* the light the brighter of them throw on what they pass (gl-world.ts lights): a motor, a bolt. It is where the round is drawn: the
     battle is a step ahead of the picture, and in a step a bolt goes seven metres. Its most by night is strikes.ts's */
  function lights(push     )       {
    if (!M.on || !sim || !sim.projectiles) return; const X = root.CinderStrikes, T = GL.timeDrawn();
    const lamp = (p     , r     , x        , y        , z        )       => {
      const bolt = !!p.plasma, motor = p.motor && p.motor.spent < p.motor.burn && sim.time >= p.motor.startAt; if (!bolt && !motor) return;
      const c = r ? r.c : bolt ? FLAME[p.gas] || FLAME.nitrogen : FLAME.motor, e = r && bolt ? max(.12, min(1, (p.energy || r.E) / r.E)) : 1;
      let cd = bolt ? KINDS.bolt.cd * e : KINDS.rocket.cd * .6; if (X && X.held) { if (cd < X.enough()) return; cd = X.held(x, y, z, cd, bolt ? 1.1 : 5); }
      push(x, y, z, cd, c[0], c[1], c[2], 0, 'many', min(400, sqrt(cd / .015)));
    };
    for (const p of sim.projectiles) {
      if (!p.plasma && p.kind !== 'rocket') continue; const r = KNOWN.get(p), d = r ? max(0, min(.05, T - r.at)) : 0;
      if (r) lamp(p, r, r.hx + p.vx * d, r.hy + p.vy * d, r.hz + p.vz * d); else lamp(p, r, p.px ?? p.x, p.py ?? p.y, p.pz ?? p.z);
    }
    /* and on to where it strikes, though the battle is done with it by then: the eye has closed down for its light, and without it the
       wall it was coming at went black for the last picture or two */
    for (const L of LAST) { const s = L.t - T; if (s > 0 && s < .2) lamp(L.p, L.r, L.x - L.ux * s * L.v, L.y - L.uy * s * L.v, L.z - L.uz * s * L.v); }
  }

  function draw()       {
    if (!live || !(n + plain)) return;
    gl.useProgram(P.p); I.setCommon(P, true);
    const one = !!(I.look.on && I.look.one && I.post && I.post.fb), gain = GL.hotGain() / 1e5 * M.eye, back = S && S.behind ? S.behind() : day * .17 + .012;
    gl.uniform4f(P.u.uEye, gain, M.most, M.least * max(1, I.dpr * .75), now % 1000); gl.uniform1f(P.u.uBack, back); gl.uniform1f(P.u.uThin, M.thin);
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); const first = CAP - plain;
    if (sent !== n + plain) { if (n) gl.bufferSubData(gl.ARRAY_BUFFER, 0, F, 0, n * WORDS); if (plain) gl.bufferSubData(gl.ARRAY_BUFFER, first * WORDS * 4, F, first * WORDS, plain * WORDS); sent = n + plain; }
    gl.depthMask(false);
    if (one) gl.blendEquationSeparate(gl.FUNC_ADD, gl.MIN); else gl.colorMask(true, true, true, false);
    if (plain) { from(first); gl.uniform1f(P.u.uPlain, 1); gl.blendFunc(gl.DST_COLOR, gl.ONE); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, plain); from(0); }
    if (n) { gl.uniform1f(P.u.uPlain, 0); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); }
    gl.bindBuffer(gl.ARRAY_BUFFER, null); gl.blendFunc(gl.ONE, gl.ONE);
    gl.blendEquation(gl.FUNC_ADD); gl.colorMask(true, true, true, true); gl.bindVertexArray(null);
  }
  GL.scene.add('light', draw, 'tracers');
  addEventListener('cinder:moment', () => { before = -1; LAST.length = 0; FIRED.clear(); });
  GL.tracers = { begin, round, ended, when, launch, put, flame, lights, get count() { return n + plain; } };
  Object.assign(API, GL.tracers);
  prog();
})();
