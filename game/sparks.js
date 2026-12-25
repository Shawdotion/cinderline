/* GENERATED from src/sparks.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* sparks.ts (Sparks): what flies off when something is struck: hot metal, crumbs, dust, and the light they throw.

   A SPARK IS A SUM, NOT A THING. Nothing here is moved from picture to picture. A strike is written down once, as a few short
   records of a jet each (where, when, which way, how fast, how hot, what lies under it), and the graphics card works out
   where every grain of it is at the moment being drawn, from the law it flies by. So ten thousand grains in the air cost the
   processor what none do, and the records of a strike (a hundred and eight bytes to thirty-two grains) go to the card once.

   THE LAW. A small thing going fast is slowed by the air as the square of its speed. That gives a length L, the metres in
   which it loses most of its speed, which depends on what it is and how large it is and on nothing else:

        L = 4/3 (its density / the air's) (its width / Cd)       a 0.3 mm bead of iron: 4 m; a 0.1 mm one: under 1 m

        along its way      s = L ln(1 + v t / L)            speed = v / (1 + v t / L)
        and falling        h = L ln cosh(t sqrt(g / L))     speed = sqrt(g L) tanh(t sqrt(g / L))

   (each exact alone; together, near enough for what is seen for a second). Where that path meets the ground is found by
   Newton's method, from the far side, where the path only ever bends one way and so cannot be overshot; from there it goes
   again with a share of its speed. A spark of steel may burst on the way, as high-carbon steel does, and its pieces go on.

   ITS HEAT. It burns while there is iron in it to burn (a time as the square of its width), then cools toward the air's.
   What it gives off is a hot body's light by Wien's law, exp(-14,388 um K / (wavelength x T)), worked for red, green and blue
   each: which is why a spark goes from gold to orange to red and out, and why it goes out so suddenly (from 2,300 K to 1,500 K
   it loses a hundred and thirty times in brightness). Nobody chose those colours.

   DUST goes the way a puff of air does: it takes in air as it goes, grows by about a quarter of the way it has gone, and since
   its push is shared among more and more of it, goes as the fourth root of the time: out at once, then hanging. As it grows it
   thins, by the area it is spread over.

   Everything is seeded from where and when, so a battle seen again throws the same sparks. The battle never reads any of it.

     CinderSparks.hot(o)    hot grains          CinderSparks.grit(o)   cold ones (earth, chips, splinters)
     CinderSparks.dust(o)   puffs               CinderSparks.pool(o)   the light a strike throws on what it struck */
(function () {
  'use strict';
  const root      = typeof window !== 'undefined' ? window : globalThis;
  const max = Math.max, min = Math.min, cos = Math.cos, sqrt = Math.sqrt, ceil = Math.ceil, floor = Math.floor;

  /* ---- the law, in numbers ------------------------------------------------------------------------------------------------- */
  const G9 = 9.81, AIR = 1.2;
  /* the metres a grain of density rho (kg/m3) and width d (m) goes in losing most of its speed */
  const slowing = (rho        , d        , cd = .65)         => 4 / 3 * (rho / AIR) * d / cd;
  /* how far along and how far fallen, and how fast each way, t seconds after leaving at v */
  const along = (v        , L        , t        )         => L * Math.log(1 + v * t / L);
  const speed = (v        , L        , t        )         => v / (1 + v * t / L);
  const fallen = (L        , t        , g = G9)         => { const k = sqrt(g / L), e = Math.exp(-2 * k * t); return L * (k * t + Math.log((1 + e) / 2)); };
  const sinking = (L        , t        , g = G9)         => { const e = Math.exp(-2 * sqrt(g / L) * t); return sqrt(g * L) * (1 - e) / (1 + e); };
  /* when a grain that leaves h metres over the ground, rising at `up` of its speed, is down again: Newton from the far side */
  function landing(h        , up        , v        , L        , g = G9)         {
    const vn = up * v; let t = (vn + sqrt(vn * vn + 2 * g * max(0, h))) / g * 1.02 + 1e-4;
    for (let i = 0; i < 5; i++) t -= (h + up * along(v, L, t) - fallen(L, t, g)) / min(up * speed(v, L, t) - sinking(L, t, g), -1e-3);
    return t;
  }
  /* a hot body's light at T kelvin, red, green and blue, against its red at 2,300 K */
  const WIEN = [23587, 26160, 30942], AT = [1, .474, .123], T0 = 2300;
  const glow = (T        )           => WIEN.map((c, i) => AT[i] * Math.exp(-c * (1 / T - 1 / T0)));
  /* a puff thrown at v with a middle r wide: the metres it has gone, taking in air as it goes */
  const puffed = (v        , r        , t        , a = .25)         => { const X = r / a; return X * (Math.pow(1 + 4 * v * t / X, .25) - 1); };

  const M      = {
    on: true,
    rich: 1,                       // how many grains, against what a strike asks for
    shutter: 1 / 80,               // s: how long the eye takes a moving spark for a line
    most: 2.1,                     // the brightest a spark shows, in the picture's whites: near to, white-hot at its middle
    thin: 1.15,                    // and one that is only a thin line, farther off: iron's gold at twice white is a pale yellow
    laid: 3,                       // the light at the middle of a pool in the dark, in whites
    least: 1.25,                   // px: the narrowest line drawn (a thinner one is drawn so wide and as much fainter)
    law: { slowing, along, speed, fallen, sinking, landing, glow, puffed },
    stats: { hot: 0, grit: 0, dust: 0, pool: 0, grains: 0, puffs: 0, bytes: 0, draws: 0 },
  };

  /* ---- the records ----------------------------------------------------------------------------------------------------------- */
  const GRAINS = 32, WORDS = 28, BYTES = WORDS * 4;
  /* a ring: written at its head, given back at its tail as the oldest burn out */
  function ring(cap        ) {
    const f = new Float32Array(cap * WORDS), b = new Uint8Array(f.buffer), dies = new Float64Array(cap), born = new Float64Array(cap);
    const R      = {
      cap, f, b, dies, born, head: 0, n: 0, wrote: 0, gpu: null, vao: null,
      take()         { const i = R.head; R.head = (i + 1) % cap; if (R.n < cap) R.n++; if (R.wrote < cap) R.wrote++; return i; },
      tail()         { return (R.head - R.n + cap) % cap; },
      /* the oldest whose time is up are given back (a short one behind a long one waits for it) */
      sweep(t        )       { while (R.n) { const i = R.tail(); if (dies[i] > t && born[i] < t + 5) break; R.n--; } },
      clear()       { R.n = 0; R.wrote = 0; },
    };
    return R;
  }
  const HOT = ring(3072), GRIT = ring(2048), DUST = ring(768);
  const POOL        = [];
  let from = 1;                                      // the seed of the next record
  /* the seed of a strike, from where and when it is: every record after it takes the next */
  function seed(x        , y        , z        , t        )       { let h = 0x9e3779b9; for (const v of [x, y, z, t]) h = Math.imul(h ^ Math.round(v * 97), 2654435761) >>> 0; from = h || 1; }
  function next()         { from = (Math.imul(from, 1664525) + 1013904223) >>> 0; return from / 4294967296; }

  const byte = (v        )         => max(0, min(255, Math.round(v * 255)));
  /* one jet written down, thirty-two grains to a record */
  function write(R     , o     , n        , a          , life        , tint          )       {
    const d = max(1e-6, Math.hypot(o.ax, o.ay, o.az)), F = o.floor, c = o.cone;
    for (let left = n; left > 0; left -= GRAINS) {
      const i = R.take(), k = i * WORDS, f = R.f;
      f[k] = o.x; f[k + 1] = o.y; f[k + 2] = o.z; f[k + 3] = o.t;
      f[k + 4] = o.ax / d; f[k + 5] = o.ay / d; f[k + 6] = o.az / d; f[k + 7] = o.strewn ? 1 + o.strewn : c < 0 ? -max(.001, cos(-c)) : cos(c);
      f[k + 8] = o.v; f[k + 9] = o.least == null ? .15 : o.least; f[k + 10] = a[0]; f[k + 11] = a[1];
      f[k + 12] = a[2]; f[k + 13] = a[3]; f[k + 14] = a[4]; f[k + 15] = a[5];
      f[k + 16] = F ? F.nx || 0 : 0; f[k + 17] = F ? F.ny || 0 : 0; f[k + 18] = F ? max(0, F.h || 0) : 1e3; f[k + 19] = a[6];
      f[k + 20] = o.wx || 0; f[k + 21] = o.wy || 0; f[k + 22] = o.size; f[k + 23] = a[7];
      const b = (k + 24) * 4; R.b[b] = byte(tint[0]); R.b[b + 1] = byte(tint[1]); R.b[b + 2] = byte(tint[2]); R.b[b + 3] = byte(tint[3]);
      f[k + 25] = 1 + next() * 8191; f[k + 26] = min(GRAINS, left); f[k + 27] = n;
      R.born[i] = o.t; R.dies[i] = o.t + life;
    }
  }
  const many = (n        )         => { const k = n * M.rich, w = floor(k); return w + (next() < k - w ? 1 : 0); };
  const WHITE = [1, 1, 1, 0];

  /* HOT GRAINS. {x,y,z, t: when; ax,ay,az: which way; cone: the half angle they spread in (rad; under 0, only near that angle);
     n; v: the quickest (m/s); least: the slowest's share; L: metres (law.slowing); g: gravity's share; T: kelvin; burn, cool: s;
     light: 1e5 cd/m2 at 2,300 K; size: how wide a middling one shows (m); bounce; bursts: they burst when they have burnt;
     strewn: in place of a cone, laid evenly along the last so many metres of the way ax, ay, az, and leaving every way (a trail);
     floor: {nx, ny, h}: the ground under it, h metres below; wx, wy: the wind; tint: [r,g,b,a] a colour in place of its heat's,
     by a} */
  function hot(o     )       {
    if (!M.on) return; const n = many(o.n); if (n <= 0) return;
    const burn = o.burn == null ? .08 : o.burn, cool = o.cool == null ? .14 : o.cool, T = o.T || 2300;
    /* a large one is 1.7 times a middling one: it burns 2.9 times as long and cools in 2.2 times as long; it is out by 1,150 K */
    const life = o.life || burn * 2.9 + cool * 2.2 * Math.log(max(1.5, (T - 293) / 857));
    write(HOT, o, n, [o.L || 3, o.g == null ? 1 : o.g, T, burn, cool, o.light == null ? 2 : o.light, o.bounce == null ? .35 : o.bounce, o.bursts || 0], life, o.tint || WHITE);
    M.stats.hot += n;
  }
  /* COLD GRAINS. As hot(), with colour: [r,g,b] as a picture has it, long: how many times longer than wide, spin: turns a second,
     life: s, opaque: 0 to 1 */
  function grit(o     )       {
    if (!M.on) return; const n = many(o.n); if (n <= 0) return; const c = o.colour;
    write(GRIT, o, n, [o.L || 6, o.g == null ? 1 : o.g, o.long || 1.4, o.spin == null ? 6 : o.spin, o.life || 1.6, o.opaque == null ? 1 : o.opaque, o.bounce == null ? .18 : o.bounce, o.jitter == null ? .25 : o.jitter], (o.life || 1.6) + .05, [c[0], c[1], c[2], 1]);
    M.stats.grit += n;
  }
  /* PUFFS. v: how fast they leave (m/s); size: a middling one's half width as it leaves (m); takes: its growth for the way it goes
     (a quarter); thick: what it stops of what is behind it as it leaves (optical depth); rise: m/s (under 0 it settles); stir: m2/s;
     life: s; root: the light at its root as it starts (1e5 cd/m2) and rootFor: s; colour; flat: how much flatter than round */
  function dust(o     )       {
    if (!M.on) return; const n = many(o.n); if (n <= 0) return; const c = o.colour;
    write(DUST, o, n, [o.takes || .25, o.rise || 0, o.thick || 2, o.life || 2, o.root || 0, o.rootFor || .15, o.flat || 0, o.stir == null ? .02 : o.stir], (o.life || 2) + .05, [c[0], c[1], c[2], o.lit == null ? .5 : o.lit]);
    M.stats.dust += n;
  }
  /* LIGHT ON WHAT WAS STRUCK. {x,y,z,t, nx,ny,nz: its face; up: how far off the face the light is (m); cd: candela; T or rgb; fades: s; r: m} */
  function pool(o     )       { if (!M.on || POOL.length > 95) return; POOL.push(o); M.stats.pool++; }
  function clear()       { HOT.clear(); GRIT.clear(); DUST.clear(); POOL.length = 0; }

  /* gain: how far open the eye was to the picture last drawn (GL.hotGain, which cannot say until a picture's light is worked out) */
  const API      = root.CinderSparks = { model: M, hot, grit, dust, pool, seed, next, clear, rings: { HOT, GRIT, DUST, POOL }, GRAINS, WORDS, gain: 0 };

  /* ================================================================================================
     THE DRAWING
     ================================================================================================ */
  const GL      = root.CinderGL, I      = GL && GL.internal;
  if (typeof document === 'undefined' || !I || !I.gl || !GL.scene) return;
  const gl      = I.gl, C      = I.core;

  /* ---- what every grain's shader has ---------------------------------------------------------------------------------------- */
  const RECORD = `layout(location=0)in vec4 iAt;layout(location=1)in vec4 iAim;layout(location=2)in vec4 iGo;layout(location=3)in vec4 iIs;
layout(location=4)in vec4 iLie;layout(location=5)in vec4 iAir;layout(location=6)in vec4 iTint;layout(location=7)in vec3 iOwn;   // its seed, how many it writes down, how many left together
uniform mat4 uMVP;uniform vec2 uViewport;uniform float uPxPerMetre;uniform float uPersp;uniform float uNearW;
uniform vec4 uNow;               // the moment drawn (s), the shutter (s), the narrowest line (px), 1 where the picture is light
uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 rnd(uint a,uint b){return vec3(pcg(uvec3(a,b,floatBitsToUint(iOwn.x))))*2.3283064e-10;}
void square(vec3 n,out vec3 a,out vec3 b){float s=n.z>=0.?1.:-1.,k=-1./(s+n.z),m=n.x*n.y*k;a=vec3(1.+s*n.x*n.x*k,s*m,-s*n.x);b=vec3(m,s+n.y*n.y*k,-n.y);}
/* a way within the cone, evenly over the sphere; or (c under nought) near the cone's own edge; or (over one) any way at all */
vec3 way(vec3 n,float c,vec2 r){
 float z=c<0.?clamp(-c+(r.x-.5)*.3,0.02,1.):c>1.?1.-2.*r.x:1.-r.x*(1.-c),s=sqrt(max(0.,1.-z*z)),f=6.2831853*r.y;vec3 a,b;square(n,a,b);
 return a*(cos(f)*s)+b*(sin(f)*s)+n*z;}
/* where along the way it was laid (c over one: strewn over its last c - 1 metres), or all from the one point */
vec3 laid(uint id,float own){return iAim.w>1.?iAim.xyz*((1.-iAim.w)*(float(id)+own)/iOwn.y):vec3(0.);}
const float G=9.81;
/* where it is and how fast, t after leaving along d at v (the law: sparks.ts, at its head) */
vec3 fly(vec3 d,float v,float L,float g,float t,out vec3 V){
 float q=1.+v*t/L,k=sqrt(g/L),e=exp(-2.*k*t);
 V=d*(v/q)-vec3(0.,0.,sqrt(g*L)*(1.-e)/(1.+e));
 return d*(L*log(q))-vec3(0.,0.,L*(k*t+log((1.+e)*.5)));}
/* when it is down: h over the ground whose normal's climb is nz, dn its climb off that ground; t is any time after */
float down(float h,float dn,float nz,float v,float L,float g,float t){
 float k=sqrt(g/L),T=sqrt(g*L);
 for(int i=0;i<4;i++){float q=1.+v*t/L,e=exp(-2.*k*t);
  t-=(h+dn*L*log(q)-nz*L*(k*t+log((1.+e)*.5)))/min(dn*v/q-nz*T*(1.-e)/(1.+e),-1e-3);}
 return max(t,0.);}
/* one grain's flight, with the once it bounces or bursts. gSize: its width over a middling one's; gRest: it lies still */
vec3 gP,gV;float gSize,gRest;
void flight(uint id,float t,float burn){
 bool bursts=burn>0.;uint who=bursts?id>>2:id;
 vec3 r=rnd(who,0u),q=rnd(who,1u);gRest=0.;
 gSize=.45+1.25*q.x*q.x*q.x;
 vec3 d=way(iAim.xyz,iAim.w,r.xy);float L=iGo.z*gSize,v=iGo.x*(iGo.y+(1.-iGo.y)*r.z*r.z),g=G*max(iGo.w,1e-3);
 float t1=1e9;vec3 kick=vec3(0.);
 if(bursts){float tb=burn*gSize*gSize*(.5+q.y);if(t>tb){t1=tb;vec3 a=rnd(id,2u);kick=normalize(a*2.-1.+1e-3)*(1.5+3.5*q.z);}}
 vec3 p=fly(d,v,L,g,min(t,t1),gV);
 vec3 n=vec3(iLie.xy,sqrt(max(0.,1.-dot(iLie.xy,iLie.xy))));
 if(!bursts&&iLie.z+dot(n,p)<0.){                       // it has been down: from there, with what the ground gave it back
  float dn=dot(n,d),vn=dn*v,far=(vn+sqrt(vn*vn+2.*g*n.z*iLie.z))/(g*n.z)*1.02+1e-4;
  t1=down(iLie.z,dn,n.z,v,L,g,min(t,far));p=fly(d,v,L,g,t1,gV);
  float in_=max(0.,-dot(n,gV));vec3 a=rnd(id,3u),s=(gV+n*in_)*(.25+.5*a.x)+(a-.5)*in_*.8;s-=n*dot(n,s);
  vec3 w=s+n*in_*iLie.w*(.4+1.2*a.y);float up=max(dot(n,w),1e-3),hop=2.*up/(g*n.z),u=min(t-t1,hop),wv=length(w);vec3 V2;
  p+=fly(w/max(wv,1e-4),wv,L,g,u,V2);p+=n*max(0.,.004-iLie.z-dot(n,p));gV=t-t1<hop?V2:vec3(0.);gRest=t-t1<hop?0.:1.;
 }else if(t1<1e8){vec3 w=gV+kick;float wv=length(w);vec3 V2;gSize*=.62;p+=fly(w/max(wv,1e-4),wv,L*.62,g,t-t1,V2);gV=V2;}
 /* the wind has it as it slows to the air's own speed */
 float take=L/(v*.3+3.);if(gRest<.5)p.xy+=iAir.xy*max(0.,t-take*(1.-exp(-t/take)));
 gP=iAt.xyz+laid(id,q.z)+p;}
/* the line it makes on the picture: its two ends, and the corner of the box round it. False: not to be seen */
flat out vec2 vRun;out vec2 vLoc;
float gPx,gOn;vec2 gAt;         // how wide it is on the picture, in points; how many of them it covers; where its head is
bool line(vec3 P,vec3 Q,float w,float halo,out float cover,out vec4 at){
 vec4 a=uMVP*vec4(P,1.),b=uMVP*vec4(Q,1.);cover=0.;at=vec4(2.,2.,2.,1.);
 if(uPersp>.5&&min(a.w,b.w)<uNearW)return false;
 vec2 A=(a.xy/a.w*.5+.5)*uViewport,B=(b.xy/b.w*.5+.5)*uViewport,d=A-B;float l=length(d);
 float px=w*(uPersp>.5?uPxPerMetre/a.w:uPxPerMetre),W=max(px,uNow.z);gPx=px;gOn=W*(l+W);gAt=A;
 if(min(A.x,B.x)>uViewport.x+80.||max(A.x,B.x)<-80.||min(A.y,B.y)>uViewport.y+80.||max(A.y,B.y)<-80.)return false;
 cover=min(1.,px/W)*(l+px)/(l+W);
 /* (a glow round a line a pixel wide would be nine tenths of what is drawn, and is not seen) */
 if(halo<0.)halo=mix(3.,6.4,smoothstep(1.2,4.,px));
 vec2 u=l>.01?d/l:vec2(0.,1.);float R=W*halo*.5+.5;int c=gl_VertexID&3;
 vec2 o=vec2((c&1)==1?l+R:-R,(c&2)==2?R:-R),s=B+u*o.x+vec2(-u.y,u.x)*o.y;
 vLoc=o;vRun=vec2(l,1./(R*R));
 at=vec4(s/uViewport*2.-1.,mix(b.z/b.w,a.z/a.w,clamp(l>.01?o.x/l:1.,0.,1.)),1.);
 return true;}`;

  /* ---- hot grains ------------------------------------------------------------------------------------------------------------- */
  const HOT_VS = `#version 300 es
precision highp float;precision highp int;
${C.LIGHT_GLSL}
${RECORD}
uniform vec4 uShine;             // the light's value for 1e5 cd/m2, the most shown, the most of a thin one, and the light of what is behind it
flat out vec4 vCol;
void main(){
 gl_Position=vec4(2.,2.,2.,1.);vCol=vec4(0.);vLoc=vec2(0.);vRun=vec2(0.,1.);
 uint id=uint(gl_VertexID>>2);float t=uNow.x-iAt.w;
 if(t<0.||float(id)>=iOwn.y)return;
 flight(id,t,iAir.w>.5?iIs.y:0.);
 /* its heat, and the light of it (Wien's law, for red, green and blue) */
 float burn=iIs.y*gSize*gSize,T=293.+(iIs.x-293.)*exp(-max(0.,t-burn)/(iIs.z*gSize*sqrt(gSize)));
 vec3 c=vec3(1.,.474,.123)*exp(-vec3(23587.,26160.,30942.)*(1./T-1./2300.));
 if(iTint.a>0.)c=mix(c,iTint.rgb*iTint.rgb*c.r,iTint.a);
 float cover;vec4 at;
 float w=iAir.z*gSize;
 if(!line(gP,gP-gV*min(uNow.y,t),w,w>.02?2.6:-1.,cover,at))return;
 if(w>.02&&uPersp>.5){vec4 z=uMVP*vec4(gP+normalize(uHaze.xyz-gP)*w*2.,1.);if(z.w>uNearW)at.z=z.z/z.w;}   // a flash is a ball: the ground it stands on does not cut it
 /* it is not a steady light: it crackles as it burns */
 vec3 f=rnd(id,uint(t*50.)+9u);
 c*=iIs.w*uShine.x*cover*(iAir.w>.5?.3:1.)*(.6+.8*f.x);
 float y=max(c.r,max(c.g,c.b));if(y<.004)return;
 float most=w>.02?uShine.y*3.5:mix(uShine.z,uShine.y,smoothstep(1.5,5.,gPx));c*=most/(most+y);
 /* Light goes on light, but the picture holds values (light's 2.2th root), and one value put on another is far too much of the
    weakest: gold on a lit wall comes out white. So what is put on is the step from what is behind to that with the spark on it */
 /* And of those that left with it some are on the same points of the picture, nearly all of them when it is far off. N roots put
    together are far more than the root of N: a strike across a field came out a hundred times too bright, and the eye's glare
    made a white square of it. So it is worked out how many there are to a point, m, and each puts on its share of the root of
    them all. (How far they have spread is taken from how far this one has gone) */
 vec4 h=uMVP*vec4(iAt.xyz,1.);float gone=length(gP-iAt.xyz)*gPx/w;vec2 d=uPersp>.5&&h.w<uNearW?vec2(gone):gAt-(h.xy/h.w*.5+.5)*uViewport;
 float m=1.+iOwn.z*gOn/(gOn+3.*(dot(d,d)+.1*gone*gone));
 vCol=vec4((pow(c*m+uShine.w,vec3(.4545))-pow(uShine.w,.4545))/m*hazeFade(gP),m);
 gl_Position=at;}`;
  const HOT_FS = `#version 300 es
precision highp float;
in vec2 vLoc;flat in vec2 vRun;flat in vec4 vCol;out vec4 o;
void main(){
 /* a dash: its light falls away toward both its ends, the hinder one more (it was cooler there); a thin core in a glow */
 float x=vLoc.x-clamp(vLoc.x,0.,vRun.x),e=.5/sqrt(vRun.y),k=clamp((vLoc.x+e)/(vRun.x+2.*e),0.,1.),s=max(0.,1.-(x*x+vLoc.y*vLoc.y)*vRun.y);
 float s2=s*s,b=(s2*s2*s2*s2*s*.92+s2*s*.1)*smoothstep(0.,.45,k)*(1.-.35*smoothstep(.8,1.,k));
 vec3 c=vCol.rgb*b;o=vec4(c,1.-smoothstep(.1,.5,max(c.r,max(c.g,c.b))*vCol.a));}`;

  /* ---- cold grains -------------------------------------------------------------------------------------------------------------- */
  const GRIT_VS = `#version 300 es
precision highp float;precision highp int;
${C.LIGHT_GLSL}
${RECORD}
flat out vec4 vCol;
void main(){
 gl_Position=vec4(2.,2.,2.,1.);vCol=vec4(0.);vLoc=vec2(0.);vRun=vec2(0.,1.);
 uint id=uint(gl_VertexID>>2);float t=uNow.x-iAt.w;
 if(t<0.||t>iIs.z||float(id)>=iOwn.y)return;
 flight(id,t,0.);
 vec3 r=rnd(id,4u);
 /* it turns over as it goes, showing its long side and its end; and is drawn out by its speed */
 float turn=gRest>.5?r.x*6.28:6.2831853*(r.x+iIs.y*(.4+r.y)*t);vec3 ax=normalize(rnd(id,5u)*2.-1.+1e-3),a1,a2;square(ax,a1,a2);
 vec3 k=a1*cos(turn)+a2*sin(turn);float w=iAir.z*gSize;
 vec3 half_=k*w*.5*max(0.,iIs.x*(.6+.8*r.z)-1.)+gV*min(uNow.y,t)*.14;
 float cover;vec4 at;
 if(!line(gP+half_,gP-half_,w,1.25,cover,at))return;
 /* one of its faces to the sun, then another */
 vec3 n=normalize(k+cross(ax,k)*.6+vec3(0.,0.,.35));float sun=max(0.,dot(n,uLook.w>0.?uLookSun.xyz:normalize(vec3(.4,.3,.8))));
 vec3 base=iTint.rgb*(1.-iAir.w*.5+iAir.w*rnd(id,6u).x);
 if(uLook.w>0.&&uLookFx.x>.5)gLookE=lookIrrOne(n,sun*lookShadow(gP,vec3(0.))*cloudSunT(gP));else base*=.72+.45*sun;
 vec3 c=haze(finish(base,bodyLux(gP)),gP);
 float a=cover*iIs.w*(1.-smoothstep(.75,1.,t/iIs.z));
 if(a<.004)return;
 vCol=vec4(c*a,a);gl_Position=at;}`;
  const GRIT_FS = `#version 300 es
precision highp float;
in vec2 vLoc;flat in vec2 vRun;flat in vec4 vCol;out vec4 o;
void main(){
 float x=vLoc.x-clamp(vLoc.x,0.,vRun.x),d=(x*x+vLoc.y*vLoc.y)*vRun.y;
 o=vCol*smoothstep(1.,.35,d);}`;

  /* ---- puffs --------------------------------------------------------------------------------------------------------------------- */
  const DUST_VS = `#version 300 es
precision highp float;precision highp int;
${C.LIGHT_GLSL}
${RECORD}
out vec4 vUv;                    // the picture of a puff (x, y), how high over the ground (in its own softness), the root's nearness
out vec2 vAt;                    // over the puff, -1 to 1
flat out vec4 vSun;flat out vec4 vSky;flat out vec3 vLow;flat out vec4 vAir;flat out vec3 vRoot;flat out vec4 vTo;flat out float vSoft;
uniform vec4 uShine;             // the light's value for 1e5 cd/m2, the most shown, unused, the light of what is behind it
void main(){
 gl_Position=vec4(2.,2.,2.,1.);vUv=vec4(0.);vAt=vec2(0.);vSun=vec4(0.);vSky=vec4(0.);vLow=vec3(0.);vAir=vec4(0.);vRoot=vec3(0.);vTo=vec4(0.);vSoft=0.;
 uint id=uint(gl_VertexID>>2);float t=uNow.x-iAt.w;vec3 r=rnd(id,0u),q=rnd(id,1u);
 float life=iIs.y*(.55+.45*q.z);
 if(t<0.||t>life||float(id)>=iOwn.y)return;
 vSoft=1.1*log2(1.+2.5*t);
 vec3 n=vec3(iLie.xy,sqrt(max(0.,1.-dot(iLie.xy,iLie.xy)))),d=way(iAim.xyz,iAim.w,r.xy);
 /* (a jet's later part is its slower: as the fourth root of its speed is how far each goes, by the cube they stand all along it) */
 float r0=iAir.z*(.6+.8*q.x),X=r0/iGo.z,v=iGo.x*(iGo.y+(1.-iGo.y)*r.z*r.z*r.z),gone=X*(sqrt(sqrt(1.+4.*v*t/X))-1.);
 float R=r0+iGo.z*gone+sqrt(iAir.w*(.5+q.y)*t);
 vec3 p=laid(id,q.x)+d*gone;p.z+=iGo.w*(.5+q.y)*(t-.25*(1.-exp(-t*4.)));p.xy+=iAir.xy*max(0.,t-.3*(1.-exp(-t/.3)));
 float h=iLie.z+dot(n,p);p+=n*max(0.,R*.45-h);h=max(h,R*.45);
 vec3 P=iAt.xyz+p;vec4 c=uMVP*vec4(P,1.);
 if(uPersp>.5&&c.w<max(uNearW,R*.6))return;
 float pxm=uPersp>.5?uPxPerMetre/c.w:uPxPerMetre,px=R*pxm;
 int k=gl_VertexID&3;vec2 o=vec2((k&1)==1?1.:-1.,(k&2)==2?1.:-1.);
 vec2 mid=(c.xy/c.w*.5+.5)*uViewport;if(any(lessThan(mid,vec2(-px)))||any(greaterThan(mid,uViewport+px)))return;
 /* the eye's own right and up, out of its matrix */
 vec3 cr=normalize(vec3(uMVP[0].x,uMVP[1].x,uMVP[2].x)),cu=normalize(vec3(uMVP[0].y,uMVP[1].y,uMVP[2].y)),ce=cross(cr,cu);
 /* which of the eight pictures of a puff, turned as it comes */
 float turn=6.2831853*q.y+(q.z-.5)*1.6*log(1.+t*2.),cs=cos(turn),sn=sin(turn);
 vec2 O=vec2(o.x*cs-o.y*sn,(o.x*sn+o.y*cs)*(1.-iLie.w*abs(cu.z)*.5));vec3 W=P+(cr*O.x+cu*O.y)*R;
 gl_Position=vec4((mid+O*px)/uViewport*2.-1.,c.z/c.w,1.);
 float tile=floor(rnd(id,2u).x*8.);vUv.xy=(vec2(mod(tile,4.),floor(tile/4.))+.5+o*.49)/vec2(4.,2.);vAt=o;
 vUv.z=(iLie.z+dot(n,W-iAt.xyz))/(R*.55);
 if(iLie.z>.15&&iAim.w<=1.)vUv.z=min(vUv.z,.2+dot(iAim.xyz,W-iAt.xyz)/(R*.5));   // struck off a wall: soft against the wall too
 /* as thick as what was in it to begin with, spread over what it has grown to; and gone at the end of its time */
 float thin=iIs.x*(r0*r0)/(R*R)*(1.-smoothstep(.45,1.,t/life))*min(1.,t*90.);if(thin<.004)return;
 vTo=vec4(cs,sn,thin,px);
 /* the light where it is: the sun's, the sky's, the ground's thrown back, the lamps' */
 vec3 alb=pow(iTint.rgb,vec3(2.2)),lamp=bodyLux(P);
 if(uLook.w>0.&&uLookFx.x>.5){
  float s=lookShadow(P,vec3(0.))*cloudSunT(P);
  vSun=vec4(alb*uLookSunCol*s,0.);vSky=vec4(alb*(uLookUp*gDF+lamp*uLookLux*.6),0.);vec3 dn=uLookDown*gDF;vLow=alb*(mix(dn,vec3(dot(dn,vec3(.2126,.7152,.0722))),.6)+lamp*uLookLux*.4);
  vec3 S=uLookSun.xyz;S=vec3(dot(S,cr),dot(S,cu),dot(S,ce));vSun.w=S.x;vSky.w=S.y;vAir.a=S.z;
 }else{vec3 f=pow(max(finish(iTint.rgb,lamp),vec3(0.)),vec3(2.2));vec3 S=normalize(vec3(.4,.3,.8));vSun=vec4(f*.75,dot(S,cr));vSky=vec4(f*.62,dot(S,cu));vLow=f*.3;vAir.a=dot(S,ce);}
 /* the fire at its root shows through it, and lights it from inside: white-hot against the day, and in the dark, where any fire
    would be white, no more than leaves it the colour of one */
 float fire=iIs.z*uShine.x,most=uShine.y*(uShine.w>0.?mix(.5,2.2,min(1.,uShine.w*5.)):2.2);vRoot=vec3(0.);
 if(fire>.001){fire*=most/(fire+most)*exp(-t/iIs.w);vec3 e=W-iAt.xyz;vUv.w=dot(e,e)*min(9.,.06/(iAir.z*iAir.z));vRoot=vec3(1.,.5,.16)*fire;}
 vec3 a=uLook.w>0.?lookSky(normalize(P-uHaze.xyz+vec3(0.,0.,1e-4))):uSky;float k2=1.-hazeFade(P);
 vAir.rgb=a*k2;vTo.w=1.-k2;}`;
  const DUST_FS = `#version 300 es
precision highp float;
in vec4 vUv;in vec2 vAt;flat in vec4 vSun;flat in vec4 vSky;flat in vec3 vLow;flat in vec4 vAir;flat in vec3 vRoot;flat in vec4 vTo;flat in float vSoft;
uniform sampler2D uPuff;out vec4 o;
void main(){
 /* its folds are lost as it mixes with the air */
 vec4 m=texture(uPuff,vUv.xy,vSoft);float tau=vTo.z*m.b*3.2*clamp(vUv.z,0.,1.);
 float a=1.-exp(-tau);if(a<.003)discard;
 vec2 g=m.rg*2.-1.;g=vec2(g.x*vTo.x-g.y*vTo.y,g.x*vTo.y+g.y*vTo.x);
 vec3 n=vec3(g,sqrt(max(0.,1.-dot(g,g)))),S=vec3(vSun.w,vSky.w,vAir.a);
 /* thin dust is lit all through; thick has a side to the sun and one away from it */
 float wrap=mix(1.,.25,clamp(vTo.z*.6,0.,1.)),s=clamp((dot(n,S)+wrap)/(1.+wrap),0.,1.),up=.5+.5*n.y;
 vec3 c=(vSun.rgb*s*.9+mix(vLow,vSky.rgb,.3+.7*up)*1.3)*(.68+.32*m.a);   // (light goes from grain to grain in it, and so into its folds)
 if(vRoot.r>0.)c+=vRoot*exp(-vUv.w)*(.4+.6*m.b);
 c=c*vTo.w+vAir.rgb;
 o=vec4(pow(max(c,vec3(0.)),vec3(.4545))*a,a);}`;

  /* ---- eight pictures of a puff -------------------------------------------------------------------------------------------------

     Smoke driven by its own heat or its own speed turns over in balls upon balls, as a cauliflower does. Each picture is a ball
     with balls on it and smaller balls on those, a line of sight taken through it at every point of it: how much of it the line
     goes through, which way the first of it faces, and how deep in a fold that is. Made once, by the card, a picture at a time. */
  const BAKE_VS = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1);gl_Position=vec4(p*2.-1.,0.,1.);}`;
  const BAKE_FS = `#version 300 es
precision highp float;
uniform vec4 uTile;out vec4 o;   // the tile's corner (px), its side, its number
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
/* the balls: one minus how far to the nearest of a scatter of points */
float balls(vec3 p){vec3 i=floor(p),f=p-i;float d=1e9;for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 g=vec3(x,y,z),e=g+h3(i+g)*.9-f;d=min(d,dot(e,e));}return 1.-min(1.,sqrt(d));}
float body(vec3 p){vec3 s=vec3(uTile.w*7.3,uTile.w*3.1,uTile.w*11.7);
 return .44+.36*balls(p*2.1+s)+.17*balls(p*4.7+s.yzx)+.055*balls(p*9.7+s.zxy)-length(p);}
void main(){
 vec2 q=((gl_FragCoord.xy-uTile.xy)/uTile.z*2.-1.);float tau=0.;vec3 n=vec3(0.),N=vec3(0.);float w=0.;
 const int K=30;float dz=2./float(K),z=1.;
 for(int i=0;i<K;i++){z-=dz;vec3 p=vec3(q,z);if(dot(p,p)>1.)continue;
  float d=smoothstep(0.,.13,body(p));if(d<=0.)continue;
  float seen=exp(-tau*6.)*d;
  if(seen>.03){float e=.045,b=body(p);vec3 g=vec3(body(p+vec3(e,0.,0.))-b,body(p+vec3(0.,e,0.))-b,body(p+vec3(0.,0.,e))-b);
   N+=-normalize(g+1e-5)*seen;w+=seen;}
  tau+=d*dz;}
 n=w>0.?normalize(N/w+vec3(0.,0.,.001)):vec3(0.,0.,1.);
 float edge=1.-smoothstep(.8,1.,length(q)),fold=w>0.?clamp(length(N/w)*1.15,0.,1.):1.;
 float hump=clamp((length(vec3(q,n.z*.5))-.1)*1.1,0.,1.);
 o=vec4(n.xy*.5+.5,clamp(tau*.75,0.,1.)*edge,mix(.35,1.,fold*mix(.75,1.,hump)));}`;
  const SIDE = 256;
  let sheet      = null, bakeFb      = null, baked = 0;
  function bake(all          )          {
    if (baked >= 8) return true;
    const P = progs(); if (!P || !P.bake.u.uTile) return false;
    const was = gl.getParameter(gl.FRAMEBUFFER_BINDING), vp = gl.getParameter(gl.VIEWPORT);
    if (!sheet) {
      sheet = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sheet);
      gl.texStorage2D(gl.TEXTURE_2D, 7, gl.RGBA8, SIDE * 4, SIDE * 2);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      bakeFb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, bakeFb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sheet, 0);
      gl.bindTexture(gl.TEXTURE_2D, null);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, bakeFb); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.useProgram(P.bake.p); gl.bindVertexArray(empty);
    do {
      const x = baked % 4 * SIDE, y = floor(baked / 4) * SIDE; gl.viewport(x, y, SIDE, SIDE);
      gl.uniform4f(P.bake.u.uTile, x, y, SIDE, baked + 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); baked++;
    } while (all && baked < 8);
    if (baked >= 8) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sheet); gl.generateMipmap(gl.TEXTURE_2D); gl.bindTexture(gl.TEXTURE_2D, null); gl.deleteFramebuffer(bakeFb); bakeFb = null; }
    gl.bindVertexArray(null); gl.enable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, was); gl.viewport(vp[0], vp[1], vp[2], vp[3]);
    return baked >= 8;
  }

  /* ---- the light on what was struck ---------------------------------------------------------------------------------------------

     A light of I candela, h off a face, puts I h / (h2 + r2)^1.5 lux on it at r from under it. The picture there is already the
     face's own colour under the day: it is multiplied by how many times more light there is now, which needs nothing known of the
     face. (In the picture's own values, whose 2.2th power is light.)

     In the dark that will not do: a face with next to no light on it is multiplied by a million, three pools on one face by a
     million three times over, and what the strike's own lamp has just put there (strikes.ts) along with it. So by day a pool takes a
     face's light up seven times at the most, and in the dark it is laid on instead, as light off a face that gives back three tenths
     of it. A lens open to the night would show all of that white out to its edge; it is taken down to where its middle is bright
     and it falls away as it should. */
  const POOL_VS = `#version 300 es
precision highp float;precision highp int;
layout(location=0)in vec4 iAt;layout(location=1)in vec4 iFace;layout(location=2)in vec4 iLight;
${C.LIGHT_GLSL}
uniform mat4 uMVP;uniform float uPersp;uniform float uNearW;
out vec2 vAt;flat out vec4 vI;flat out vec4 vDay;flat out float vFade;
void main(){
 vec3 n=iFace.xyz;float s=n.z>=0.?1.:-1.,k=-1./(s+n.z),m=n.x*n.y*k;vec3 a=vec3(1.+s*n.x*n.x*k,s*m,-s*n.x),b=vec3(m,s+n.y*n.y*k,-n.y);
 vec2 o=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;vAt=o*iAt.w;
 vec3 p=iAt.xyz+n*.01;vec3 lamp=staticLux(p,n);if(uLitN>0)lamp+=litLux(p,n,1);
 vec3 day=vec3(1.);
 if(uLook.w>0.&&uLookFx.x>.5)day=lookIrrOne(n,max(dot(n,uLookSun.xyz),0.)*lookShadow(p,n)*cloudSunT(p))*gDF+lamp*uLookLux;
 else day=vec3(max(.02,uAmbLux*gDF+dot(lamp,vec3(.33))))*1e-5;
 vec3 I=uLookFx.x>.5&&uLook.w>0.?iLight.rgb*uLookLux:iLight.rgb*1e-5;
 vFade=iLight.w;vI=vec4(I,iAt.w);vDay=vec4(max(day,vec3(1e-7)),iFace.w);
 vec3 q=iAt.xyz+n*.012+(a*o.x+b*o.y)*iAt.w;vec4 c=uMVP*vec4(q,1.);
 if(uPersp>.5){vec4 z=uMVP*vec4(q+normalize(uHaze.xyz-q)*min(.18,.3*c.w),1.);c.z=z.z/z.w*c.w;}else c.z-=.0006*c.w;
 gl_Position=c;}`;
  const POOL_FS = `#version 300 es
precision highp float;
in vec2 vAt;flat in vec4 vI;flat in vec4 vDay;flat in float vFade;uniform float uLaid;out vec4 o;
void main(){
 float r=dot(vAt,vAt),h=vDay.w,q=h*h+r,f=max(0.,1.-r/(vI.w*vI.w));f*=f*f;f*=f;if(f<=0.||vFade<=0.)discard;
 vec3 L=vI.rgb*h/(q*sqrt(q));
 if(uLaid<.5){L*=.8/(.8+max(L.r,max(L.g,L.b)))*f*vFade;o=vec4(pow(1.+min(L,vDay.rgb*6.)/vDay.rgb,vec3(.4545))-1.,1.-smoothstep(.03,.4,max(L.r,max(L.g,L.b))));return;}
 /* (to an eye open to the night any fire at all is white out to where it is drawn to: it has a most, and falls off from that) */
 float top=max(vI.r,max(vI.g,vI.b))/(h*h);vec3 c=pow(L*uLaid/(uLaid+top)*f*sqrt(vFade)*.3,vec3(.4545));
 o=vec4(c,.25*(1.-smoothstep(.02,.25,max(c.r,max(c.g,c.b)))));}`;

  /* ---- light seen in its own colour -----------------------------------------------------------------------------------------------

     The last of the picture (gl-world.ts FINAL_FS) gives what is dim by night to the rods, which see no colour, and how dim a
     thing is it takes from the picture. But a light with a most (strikes.ts `white`) stands in the picture far under what it is:
     the ground under a bolt has six hundred cd/m2 on it, and is shown as half of one. So by night the picture is told, in its
     alpha, to leave what is near such a light its colour: a ball of it, R wide, and by the card's own depth no more than is
     nearer than the ball's far side (so not the sky behind it). */
  const BALL_VS = `#version 300 es
precision highp float;precision highp int;
uniform mat4 uMVP;uniform vec2 uViewport;uniform float uPxPerMetre;uniform float uPersp;uniform vec4 uBall[16];out vec2 vAt;
void main(){
 vec4 b=uBall[gl_InstanceID];vAt=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;
 vec3 on=normalize(uPersp>.5?vec3(uMVP[0].w,uMVP[1].w,uMVP[2].w):vec3(uMVP[0].z,uMVP[1].z,uMVP[2].z));   // the way the eye looks
 vec4 c=uMVP*vec4(b.xyz,1.),f=uMVP*vec4(b.xyz+on*b.w,1.);
 if(uPersp>.5&&c.w<b.w*.4){                                                                       // the eye is in it, or it is behind
  if(f.w<.05){gl_Position=vec4(2.,2.,2.,1.);return;}
  gl_Position=vec4(vAt,f.z/f.w,1.);vAt*=.8;return;}
 gl_Position=vec4(c.xy/c.w+vAt*b.w*(uPersp>.5?uPxPerMetre/c.w:uPxPerMetre)/uViewport*2.,f.z/f.w,1.);}`;
  const BALL_FS = `#version 300 es
precision highp float;
in vec2 vAt;out vec4 o;
void main(){float r=dot(vAt,vAt);if(r>=1.)discard;o=vec4(0.,0.,0.,.25*smoothstep(.05,1.,r));}`;
  const BALLS = new Float32Array(16 * 4); let balls = 0;
  function seen(x        , y        , z        , wide        )       { if (balls < 16) BALLS.set([x, y, z, wide], balls++ * 4); }
  function drawBalls()       {
    const p = P.ball; gl.useProgram(p.p); I.setCommon(p, true); gl.uniform4fv(p.u.uBall, BALLS, 0, balls * 4);
    gl.depthMask(false); gl.depthFunc(gl.GREATER); gl.colorMask(false, false, false, true); gl.blendEquation(gl.MIN);
    gl.bindVertexArray(empty); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, balls); M.stats.draws++; gl.bindVertexArray(null);
    gl.blendEquation(gl.FUNC_ADD); gl.colorMask(true, true, true, true); gl.depthFunc(gl.LEQUAL);
  }

  let P      = null, failed = false, empty      = null, idx      = null, poolBuf      = null, poolVao      = null;
  function progs()      {
    if (P || failed) return P;
    try {
      P = { hot: C.program(gl, HOT_VS, HOT_FS, 'sparks'), grit: C.program(gl, GRIT_VS, GRIT_FS, 'grit'), dust: C.program(gl, DUST_VS, DUST_FS, 'dust'), pool: C.program(gl, POOL_VS, POOL_FS, 'pool'), ball: C.program(gl, BALL_VS, BALL_FS, 'colours'), bake: C.program(gl, BAKE_VS, BAKE_FS, 'puffs') };
      empty = gl.createVertexArray();
      const I16 = new Uint16Array(GRAINS * 6); for (let i = 0; i < GRAINS; i++) I16.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3], i * 6);
      idx = gl.createBuffer(); gl.bindVertexArray(null); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I16, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);
      for (const R of [HOT, GRIT, DUST]) {
        R.gpu = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, R.gpu); gl.bufferData(gl.ARRAY_BUFFER, R.f.byteLength, gl.DYNAMIC_DRAW);
        R.vao = gl.createVertexArray(); gl.bindVertexArray(R.vao); gl.bindBuffer(gl.ARRAY_BUFFER, R.gpu);
        for (let i = 0; i < 8; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribDivisor(i, 1); }
        point(0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx); gl.bindVertexArray(null); R.wrote = R.n;
      }
      poolBuf = gl.createBuffer(); poolVao = gl.createVertexArray(); gl.bindVertexArray(poolVao); gl.bindBuffer(gl.ARRAY_BUFFER, poolBuf); gl.bufferData(gl.ARRAY_BUFFER, 96 * 48, gl.DYNAMIC_DRAW);
      for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(i, 1); }
      gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, null);
    } catch (e) { failed = true; P = null; console.warn('Cinderline GL: the sparks are unavailable.', e); }
    return P;
  }
  /* the records from the i-th on (there is no first instance in WebGL: the pointers are moved instead) */
  function point(i        )       {
    const o = i * BYTES;
    for (let k = 0; k < 6; k++) gl.vertexAttribPointer(k, 4, gl.FLOAT, false, BYTES, o + k * 16);
    gl.vertexAttribPointer(6, 4, gl.UNSIGNED_BYTE, true, BYTES, o + 96); gl.vertexAttribPointer(7, 3, gl.FLOAT, false, BYTES, o + 100);
  }
  /* what has been written since the last picture goes to the card, in one piece or two */
  function send(R     )       {
    if (!R.wrote) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, R.gpu);
    const a = (R.head - R.wrote + R.cap) % R.cap, one = min(R.wrote, R.cap - a);
    gl.bufferSubData(gl.ARRAY_BUFFER, a * BYTES, R.f, a * WORDS, one * WORDS);
    if (R.wrote > one) gl.bufferSubData(gl.ARRAY_BUFFER, 0, R.f, 0, (R.wrote - one) * WORDS);
    M.stats.bytes += R.wrote * BYTES; R.wrote = 0; gl.bindBuffer(gl.ARRAY_BUFFER, null);
  }
  function draw(R     )       {
    if (!R.n) return; const a = R.tail(), one = min(R.n, R.cap - a);
    gl.bindVertexArray(R.vao); gl.bindBuffer(gl.ARRAY_BUFFER, R.gpu);
    point(a); gl.drawElementsInstanced(gl.TRIANGLES, GRAINS * 6, gl.UNSIGNED_SHORT, 0, one); M.stats.draws++;
    if (R.n > one) { point(0); gl.drawElementsInstanced(gl.TRIANGLES, GRAINS * 6, gl.UNSIGNED_SHORT, 0, R.n - one); M.stats.draws++; }
    gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, null);
  }
  const one = ()          => !!(I.look.on && I.look.one && I.post && I.post.fb);
  /* the light of what a small fire is seen against, nothing being known of it: the picture's middle tone by day, next to none by night */
  const behind = ()         => .17 * max(0, min(1, (Math.log10(max(1e-3, I.ambLux)) - .7) / 2.3)) + .012;
  function common(p     )       {
    gl.useProgram(p.p); I.setCommon(p, true);
    if (p.u.uNow) gl.uniform4f(p.u.uNow, now, M.shutter, M.least * max(1, I.dpr * .75), one() ? 1 : 0);
    if (p.u.uShine) gl.uniform4f(p.u.uShine, GL.hotGain(), M.most, M.thin, one() ? behind() + .018 : 0);
  }
  let now = -1, frame = -1, was      = null;
  /* once a picture: the moment drawn, the burnt out given back, the new sent */
  function begin()          {
    if (!M.on || typeof sim === 'undefined' || !sim) return false;
    if (sim !== was) { was = sim; clear(); now = -1; }
    if (frame !== I.frame) {
      frame = I.frame; now = GL.timeDrawn(); API.gain = GL.hotGain(); if (!progs()) return false; M.stats.draws = 0;
      if (baked < 8) bake();
      for (const R of [HOT, GRIT, DUST]) { R.sweep(now); send(R); }
      M.stats.grains = (HOT.n + GRIT.n) * GRAINS; M.stats.puffs = DUST.n * GRAINS;
      for (let i = POOL.length - 1; i >= 0; i--) if (now > POOL[i].t + POOL[i].fades * 5 || POOL[i].t > now + 5) { POOL[i] = POOL[POOL.length - 1]; POOL.pop(); }
    }
    return !!P;
  }
  const PB = new Float32Array(96 * 12), FADE = new Float32Array(96);
  function drawPools()       {
    let n = 0;
    for (const p of POOL) {
      const t = now - p.t; if (t < 0) continue; const k = p.cd, c = p.rgb || glow(p.T || 2300), r = p.r, m = max(c[0], c[1], c[2]);
      PB.set([p.x, p.y, p.z, r, p.nx || 0, p.ny || 0, p.nz == null ? 1 : p.nz, p.up || .12, c[0] / m * k, c[1] / m * k, c[2] / m * k, Math.exp(-t / p.fades) * max(0, 1 - t / (5 * p.fades))], n * 12); FADE[n] = PB[n * 12 + 11]; n++;
    }
    if (!n) return;
    const dark = GL.hotGain() > 60;
    /* laid on in the dark, those on one spot share the root of them all, as the sparks do (HOT_VS): m to the 1/2.2 - 1, which is put in
       under the shader's own roots, of the light and of its fading */
    if (dark && n > 1) {
      for (let i = 0; i < n; i++) { let m = 1; for (let j = 0; j < n; j++) if (j !== i) { const a = i * 12, b = j * 12, r = PB[b + 3], q = ((PB[a] - PB[b]) ** 2 + (PB[a + 1] - PB[b + 1]) ** 2 + (PB[a + 2] - PB[b + 2]) ** 2) / (r * r); if (q < 1) m += FADE[j] * (1 - q); } PB[i * 12 + 11] = FADE[i] * Math.pow(m, -2.4); }
    }
    common(P.pool); gl.bindBuffer(gl.ARRAY_BUFFER, poolBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, PB, 0, n * 12);
    gl.depthMask(false); if (dark) { gl.blendFunc(gl.ONE, gl.ONE); gl.blendEquationSeparate(gl.FUNC_ADD, gl.MIN); } else gl.blendFuncSeparate(gl.DST_COLOR, gl.ONE, gl.ZERO, one() ? gl.SRC_ALPHA : gl.ONE);
    gl.uniform1f(P.pool.u.uLaid, dark ? M.laid : 0); gl.bindVertexArray(poolVao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); M.stats.draws++;
    gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, null); gl.blendEquation(gl.FUNC_ADD); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  /* the light on the ground, the crumbs and the dust: before the battle's own smoke, which may hang in front of them */
  GL.scene.add('veil', () => {
    if (!begin()) return;
    if (POOL.length) drawPools();
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (GRIT.n) { common(P.grit); draw(GRIT); }
    if (DUST.n && baked >= 8) { common(P.dust); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sheet); gl.uniform1i(P.dust.u.uPuff, 0); draw(DUST); gl.bindTexture(gl.TEXTURE_2D, null); }
  }, 'grit and dust');
  /* the hot grains: over the smoke, which they light their way through. Their light is added; and where one stands the picture's
     alpha is taken down, which tells the eye's night colours to leave it its own (gl-world.ts FINAL_FS) */
  GL.scene.add('light', () => {
    if (!begin()) return; if (balls && one() && GL.hotGain() > 60) drawBalls();
    if (!HOT.n) return;
    common(P.hot); gl.depthMask(false); gl.blendFunc(gl.ONE, gl.ONE);
    if (one()) gl.blendEquationSeparate(gl.FUNC_ADD, gl.MIN); else gl.colorMask(true, true, true, false);
    draw(HOT);
    gl.blendEquation(gl.FUNC_ADD); gl.colorMask(true, true, true, true);
  }, 'sparks');
  addEventListener('cinder:moment', () => clear());
  API.ready = () => !!progs(); API.bake = () => bake(true); API.draw = { point, begin, programs: () => P }; API.sheet = () => sheet; API.behind = behind; API.seen = seen; API.anew = () => { balls = 0; };
  progs();
})();
