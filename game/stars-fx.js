/* GENERATED from src/stars-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* stars-fx.ts: the sky beyond the air, drawn (Stars 7.326).

   stars.ts says where every star and planet stands and how much light each puts on an eye; atlas-time.ts where the
   moon is; skylight.ts how bright the air in front of them is. This file draws what an eye makes of them.

   - Each star and planet is a point. It shows when its light at the eye beats the least the eye can find against the
     sky behind it (Hecht's thresholds, stars.ts: the rods' by night, the cones' by day). So nothing switches the stars
     on at dusk: the sky's own luminance falls and they come out in order of brightness, Venus first, and they go the
     same way at dawn, in the moon's glare and under a total eclipse of the sun.
       How bright it is drawn: the picture is light, and whoever watches the screen has an eye of his own, which makes
     of a point on the screen what the soldier's makes of the star. So a point r times over the eye's threshold is drawn
     r times over the screen's: the least step a watcher finds for a point of this size on the ground behind it, a share
     of that ground (Weber; EST 0.4 for a point two pixels across). Sixth magnitude is then just found, third plain,
     first near the screen's white; past white a point cannot be brighter, so its light spreads instead, as a bright
     star's does in the eye. (The tower lamps' cores are older and go as the square root in the picture's own values,
     towers-fx.ts: a lamp is drawn fainter than a star of the same light until the two are made one.)
       Round every point is the light the eye itself scatters from it, the veil that makes a bright star look larger
     than a faint one though both are points: Stiles and Holladay's 10 E / theta^2 cd/m2 at theta degrees from it, the
     law the flares' and the lamps' glare is drawn by, added as light out to where it is a tenth of the sky's (the few
     brightest have theirs from the renderer's own glare, which reaches farther and asks whether a roof is in the way).
       A star has its colour only where the cones see it; it reddens and dims toward the horizon by the air's own
     extinction, is lifted by refraction, and twinkles more the more air it is seen through (a planet's disc far less).
     The moon hides the stars behind it.
   - The moon is a lit ball in the sky's own shader (gl-world.ts SKY_FS): this file hands it the moon's place, its
     axes, the sun's direction from it, the Earth's shadow and its face's map, and gives the eye its glare.
   - The night's own light by direction (the Milky Way, the zodiacal light, the airglow) and the aurora are in the same
     shader, from stars.ts's and aurora.ts's numbers.
   - A meteor (meteors.ts: a thing in the world's air, the same one for every watcher) is a streak: its head a point
     of its magnitude by the stars' own law, and behind it the light the eye has not yet let go of (a moving point's
     light stays in the eye a tenth of a second), with the slower-fading green train a fast one leaves. One as bright
     as the brightest stars throws the eye's glare as they do.

   Off the atlas (a set with no place, or one dated at an hour that is not its light's) the stars are those of the
   battle's place, or of Vir, at the hour of that day when the sun stands as the battle's light says; the moon is then
   the battle's own fitted one, drawn where its light comes from.

   The moon's face is a table of its seas and bright craters as recalled (EST: selenographic places to a degree or
   two), not a mapped photograph: enough for the naked eye's man in the moon and a rifle scope's seas. */
(function (root     ) {
  'use strict';
  const GL = root.CinderGL, GC = root.CinderGLCore, I = GL && GL.internal, gl      = I && I.gl, ST = root.CinderStars;
  if (!GL || !GC || !I || !gl || !GL.scene || !ST) return;
  const PI = Math.PI, RAD = PI / 180;
  const clamp = (v        , a        , b        )         => Math.max(a, Math.min(b, v));
  const LUMW = [0.2126, 0.7152, 0.0722], lum = (v                   )         => LUMW[0] * v[0] + LUMW[1] * v[1] + LUMW[2] * v[2];
  const FX      = {
    on: true,
    blurPx: 1.6,                             // a point's blur on the screen, px (the lamps' own, towers-fx.ts)
    spot: 2, black: 0.004,                   // the least step a watcher of the screen finds for such a point, as a share of the ground behind it (EST: a point a pixel or two across, on a dark ground, in a room with a lamp in it); the least ground a screen shows, of its white
    coreMax: 4,                              // the most light a point's heart is given, in the picture's whites (over one, the eye's glare finds it)
    twinkle: 0.03, planetTw: 0.12,           // a star's flicker overhead, as a share (it grows as the air's mass to the 1.75); a planet's share of that
    glareMag: 0.6, glareMax: 8,              // what is brighter than this magnitude throws the eye's glare by the renderer's own pass; at most so many
    veilPx: 22, veilMin: 0.05,               // the rest carry theirs in their own point: out to so many px at most, and no nearer the point than this, degrees
    face: 0.7,                               // how bright the eye's centre, adapted to it, makes the moon's sunlit face: a share of the picture's white (EST)
    ashen: 0.1, veil: 0.2,                   // the most the ashen light shows, and the moon's own glare round it (EST: both are the dark-adapted eye's)
    corona: 1.5,                             // the whites the corona can come to at the eye's centre (EST)
    coronaVeil: 0.05,                        // the most the corona's glare shows in the eye, the picture's whites: what its veil over the moon's disc is to an eye adapted to the corona (EST)
    coronaAt: 100,                           // cd/m2: what the eye's centre is adapted to, turned to the corona (EST: the corona's own brightness two thirds of a radius out from the sun's edge)
    floorBelow: -5,                          // the sun's height under which the night's own light is drawn by direction, degrees
    far: 0.9,                                // where along its line of sight a body's glare is asked of the picture's depth: this share of the far cut
    meteors: true,                           // the meteors' streaks (meteors.ts)
    meteorEye: 0.1,                          // s: how long a moving point's light stays in the eye (EST)
    meteorTrain: 0.02, meteorTrainHold: 0.7, // a fast meteor's train: its light as a share of the head's (none at 40 km/s, whole at 65), and the seconds it falls by e in (EST)
    meteorTail: 2.4,                         // s of a meteor's past the picture keeps: the last of its train's light
    meteorMag: 7.5, meteorMax: 24,           // the faintest, at its brightest and above the air, handed to the picture; the most at once
    unitGal: 24, unitMoon: 25, unitGlow: 26,
    glowDirs: 16,                            // the directions of the lamps' glow worked a frame (sky-glow.ts sky: 192 make its map)
  };
  const STAT      = { stars: 0, planets: 0, meteors: 0, glares: 0, placed: false, limit: 0 };
  const OMEGA_MOON = PI * (1737.4 / 384400) * (1737.4 / 384400);   /* the moon's disc at its mean distance, sr */

  /* ---- the moon's face ------------------------------------------------------------------------------------------------
     Its seas: latitude and longitude (east of the middle of the face, degrees), half-width (degrees of the moon's own
     arc), how dark (1 a full sea), and how much wider east to west than north to south. Then the bright young craters
     and their splash. */
  const SEAS             = [
    [32.8, -15.6, 18.5, 1, 1], [28, 17.5, 11.5, 1, 1.05], [8.5, 31.4, 13.5, 1, 1.15], [17, 59.1, 8.6, 1, 1.25], [-7.8, 51.3, 12.5, 0.95, 0.8],
    [-15.2, 35.5, 5.6, 0.95, 1], [-21.3, -16.6, 11.5, 0.9, 1.1], [-24.4, -38.6, 6.9, 1, 1], [-10.5, -22.3, 6, 0.85, 1.1], [7.5, -30.9, 8.4, 0.8, 1.2],
    [20, -57, 14, 0.95, 0.9], [8, -50, 12, 0.9, 1], [36, -55, 10, 0.9, 0.9], [-3, -44, 9, 0.85, 1], [48, -62, 7, 0.8, 0.8], [-12, -55, 6, 0.6, 1],
    [13.3, 3.6, 4.2, 0.85, 1], [2.4, 1.7, 4.2, 0.7, 1.2], [10.9, -8.8, 4.6, 0.75, 1], [44.1, -31.5, 4.2, 1, 1.1],
    [57, -42, 4.2, 0.8, 2.2], [58, -18, 4, 0.8, 2.2], [56, 4, 4, 0.8, 2.4], [55, 24, 3.6, 0.75, 2.2], [53, 38, 3.2, 0.6, 1.8], [54, -56.6, 4, 0.7, 1.4],
    [38, 29, 4, 0.6, 1.3], [45, 27, 2.5, 0.6, 1], [56.8, 81.5, 4, 0.8, 1], [1.3, 87.5, 6, 0.8, 0.8], [13.3, 86.1, 5.6, 0.7, 0.9], [-39, 93, 9, 0.5, 1],
    [-19.4, -92.8, 5, 0.9, 1], [-5.2, -68.6, 2.9, 1, 1], [51.6, -9.3, 1.7, 1, 1.2], [-4, 27, 3.5, 0.6, 1.4], [27, 148, 4.6, 0.9, 1], [-20, 129, 3, 1, 1], [-34, 163, 5, 0.7, 1],
  ];
  const BRIGHT             = [   /* lat, lon, half-width, how much brighter, how far its rays run (degrees) */
    [-43.3, -11.2, 2.6, 0.75, 38], [9.6, -20.1, 3, 0.5, 12], [8.1, -38, 2, 0.45, 9], [23.7, -47.4, 1.5, 0.9, 5], [16.1, 46.8, 1.3, 0.6, 7],
    [-8.9, 61, 2.4, 0.35, 5], [-24.5, -63.7, 1.3, 0.55, 8], [-32.5, 54.2, 1.6, 0.5, 9], [49.5, 44.6, 1.6, 0.3, 4], [-58.4, -14.4, 2, 0.25, 0],
  ];
  const h3 = (x        , y        , z        )         => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
  function n3(x        , y        , z        )         {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), fx = x - xi, fy = y - yi, fz = z - zi;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), sz = fz * fz * (3 - 2 * fz);
    const L = (a        , b        , t        )         => a + (b - a) * t;
    return L(L(L(h3(xi, yi, zi), h3(xi + 1, yi, zi), sx), L(h3(xi, yi + 1, zi), h3(xi + 1, yi + 1, zi), sx), sy),
      L(L(h3(xi, yi, zi + 1), h3(xi + 1, yi, zi + 1), sx), L(h3(xi, yi + 1, zi + 1), h3(xi + 1, yi + 1, zi + 1), sx), sy), sz);
  }
  const fbm = (x        , y        , z        )         => 0.5 * n3(x, y, z) + 0.25 * n3(2.1 * x, 2.1 * y, 2.1 * z) + 0.125 * n3(4.3 * x, 4.3 * y, 4.3 * z) + 0.0625 * n3(8.7 * x, 8.7 * y, 8.7 * z);
  /* how bright the moon's ground is at a place on it, against its near side's mean (before the mean is taken out) */
  function faceAt(lat        , lon        )         {
    const cl = Math.cos(lat * RAD), x = cl * Math.cos(lon * RAD), y = cl * Math.sin(lon * RAD), z = Math.sin(lat * RAD);
    /* the shores' wander, degrees: a slow one that gives each sea an outline of its own, and a quick one its bays (a
       small sea has less of both, or it would be wandered away); the shore itself a degree and a half wide, whatever
       the sea's size. Drawn as plain discs with one soft edge each, the seas were a row of bubbles. */
    const w1 = (fbm(x * 4 + 3, y * 4, z * 4) - 0.47) * 20, w2 = (fbm(x * 13 + 5, y * 13 + 1, z * 13) - 0.47) * 8;
    let land = 1;
    for (const s of SEAS) {
      let dl = lon - s[1]; dl -= 360 * Math.round(dl / 360);
      const dx = dl * cl / s[4], dy = lat - s[0], d = Math.sqrt(dx * dx + dy * dy) + (w1 + w2) * Math.min(1, s[2] / 9);
      if (d < s[2] + 1) { const t = clamp((s[2] - d) / 1.5 + 0.5, 0, 1); land *= 1 - s[3] * t * t * (3 - 2 * t); }
    }
    const high = 1.2 + 0.2 * (fbm(x * 5, y * 5 + 7, z * 5) - 0.47) + 0.1 * (n3(x * 34, y * 34, z * 34) - 0.5);
    /* a sea's own floor is patched: older and younger flows, a third apart in what they give back */
    const sea = 0.62 + 0.42 * (fbm(x * 6 + 11, y * 6, z * 6) - 0.47) + 0.06 * (n3(x * 30 + 2, y * 30, z * 30) - 0.5);
    let a = sea + (high - sea) * land;
    for (const b of BRIGHT) {
      let dl = lon - b[1]; dl -= 360 * Math.round(dl / 360);
      const dx = dl * cl, dy = lat - b[0], d = Math.sqrt(dx * dx + dy * dy);
      if (d < b[2] * 3) a += b[3] * Math.exp(-(d * d) / (b[2] * b[2]));
      if (b[4] > 0 && d < b[4]) { const ang = Math.atan2(dy, dx), ray = Math.pow(Math.abs(Math.sin(ang * 5.5 + 9 * h3(b[0], b[1], 1))), 10) + 0.5 * Math.pow(Math.abs(Math.sin(ang * 3.5 + 5 * h3(b[1], b[0], 2))), 14); a += 0.22 * b[3] * ray * (1 - d / b[4]) * (0.6 + 0.4 * n3(x * 20, y * 20, z * 20)); }
    }
    return a;
  }
  function moonMap()                                               {
    const W = 512, H = 256, data = new Float32Array(W * H);
    let s = 0, w = 0;
    for (let j = 0; j < H; j++) {
      const lat = -90 + (j + 0.5) * 180 / H, cl = Math.cos(lat * RAD);
      for (let i = 0; i < W; i++) {
        const lon = -180 + (i + 0.5) * 360 / W, a = faceAt(lat, lon);
        data[j * W + i] = a;
        /* the near side's mean, each place weighted as the disc shows it */
        const k = cl * Math.cos(lon * RAD) * cl;
        if (k > 0) { s += a * k; w += k; }
      }
    }
    const m = s / w;
    for (let i = 0; i < data.length; i++) data[i] /= m;
    return { W, H, data };
  }

  /* ---- textures -------------------------------------------------------------------------------------------------------- */
  let GALTEX      = null, MOONTEX      = null, MOONMAP      = null;
  function tex(unit        , W        , H        , data              )      {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, W, H, 0, gl.RED, gl.FLOAT, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.activeTexture(gl.TEXTURE0);
    return t;
  }
  /* the lamps' glow by direction (sky-glow.ts), as a small table the sky's shader and the points' law look up: round
     from the battle's east through its south, up by the root of the height. Sent GLOW_K times its cd/m2, as the sky's
     own table is sent scaled: half-floats hold nothing small. One texel of nought when nothing shines. */
  const GLOW_K = 1024;
  let GLOWTEX      = null, GLOWMAP     , GLOWBUF                      = null;
  function glowTex(M     )      {
    const m = M || null;
    if (GLOWTEX && m === GLOWMAP) return GLOWTEX;
    if (!GLOWTEX) GLOWTEX = gl.createTexture();
    const W = m ? m.W : 1, H = m ? m.H : 1;
    if (!GLOWBUF || GLOWBUF.length !== W * H * 4) GLOWBUF = new Float32Array(W * H * 4);
    for (let i = 0; i < W * H; i++) for (let c = 0; c < 4; c++) GLOWBUF[4 * i + c] = c === 3 ? 1 : m ? m.data[3 * i + c] * GLOW_K : 0;
    gl.activeTexture(gl.TEXTURE0 + FX.unitGlow); gl.bindTexture(gl.TEXTURE_2D, GLOWTEX);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, W, H, 0, gl.RGBA, gl.FLOAT, GLOWBUF);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.activeTexture(gl.TEXTURE0);
    GLOWMAP = m;
    return GLOWTEX;
  }
  const galTex = ()      => { if (!GALTEX) { const G = ST.galaxyMap(); GALTEX = tex(FX.unitGal, G.W, G.H, G.data); } return GALTEX; };
  const moonTex = ()      => { if (!MOONTEX) { MOONMAP = moonMap(); MOONTEX = tex(FX.unitMoon, MOONMAP.W, MOONMAP.H, MOONMAP.data); } return MOONTEX; };
  /* both made while the page is otherwise idle, a little after it loads, so the first night does not wait for them */
  setTimeout(() => { try { ST.galaxyMap(); } catch (e) { /* made when first drawn */ } }, 2500);

  /* ---- the points' pass ------------------------------------------------------------------------------------------------ */
  /* what the points' pass and the meteors' share: the camera, the sky's table, the air, and the eye's law for a point */
  const LAW = `
uniform vec3 uCamF;uniform vec3 uCamR;uniform vec3 uCamU;uniform vec2 uTan;
uniform vec2 uViewport;uniform float uPxPerMetre;uniform float uDpr;uniform float uTime;
uniform sampler2D uSkyLut;uniform vec4 uLookAz;
uniform vec3 uLumK;                 // the sky table's three values to a luminance, cd/m2
uniform vec3 uTau;                  // the air's depth overhead, by colour
uniform vec3 uWb;                   // the picture's white, one over it
uniform vec4 uEye;                  // the light of magnitude nought above the air, lux; the screen's least step for a point, of its ground; a point's most light; its blur, px
uniform vec2 uPic;                  // the sky table's values to the picture's light; the least ground the screen shows
uniform vec4 uVeil;                 // to what dazzles (the sun, or the moon by night); its light on the eye, lux
uniform vec4 uK;                    // the sky's clear share; a star's twinkle overhead; the lowest height drawn, rad; unused
uniform sampler2D uGlowTex;uniform vec4 uGlowK;   // the lamps' glow by direction (sky-glow.ts), sent scaled; that to the picture's light by colour, and to cd/m2 (nought: none)
float mass(float e){float h=max(e,0.)*57.29578;return 1./(sin(max(e,0.))+.50572*pow(h+6.07995,-1.6364));}
float hsh(float x){return fract(sin(x*91.7)*43758.5453);}
/* A point of light as the eye has it: d to it as seen and e its height (rad), col its colour above the air (luminance
   one) and mag its magnitude there. X the air's mass that way; E3 its light at the eye by colour and E the whole, lux;
   B the sky behind it, cd/m2, and bg that sky in the picture; iD the least the cones find against it; r how many times
   over the eye's own least it is; dl what the picture gives it. */
void seenAt(vec3 d,float e,vec3 col,float mag,out float X,out vec3 E3,out float E,out float B,out vec3 bg,out float iD,out float r,out float dl){
 X=mass(e);
 E3=col*exp(-uTau*X)*(uEye.x*pow(10.,-.4*mag)*uK.x);
 E=dot(E3,vec3(.2126,.7152,.0722));
 /* the sky behind it: the air's own light there, and the veil of what dazzles (Stiles and Holladay: 10 E / theta^2) */
 float hl=length(d.xy),cb=hl>1e-5?dot(d.xy/hl,uLookAz.xy):1.;
 vec3 lut=textureLod(uSkyLut,vec2(acos(clamp(cb,-1.,1.))/3.14159265,sqrt(max(e,0.)/1.5707963)),0.).rgb;
 B=dot(lut,uLumK);
 if(uVeil.w>0.){float th=max(.3,acos(clamp(dot(d,uVeil.xyz),-1.,1.))*57.29578);B+=10.*uVeil.w/(th*th);}
 /* and the lamps' glow in the air that way: the sky a star over a lit town is lost in */
 vec3 gw=vec3(0.);
 if(uGlowK.a>0.){gw=textureLod(uGlowTex,vec2(atan(d.y,d.x)*.15915494+.5,sqrt(max(e,0.)/1.5707963)),0.).rgb;B+=dot(gw,vec3(.2126,.7152,.0722))*uGlowK.a;}
 /* the least light the eye finds against it: the rods' law and the cones' (Hecht, as Schaefer has it) */
 float bn=max(B,0.)*314159.27,rn=1.+sqrt(.012589*bn),rd=1.+sqrt(1.2589e-6*bn);
 iD=4.4668e-9*rd*rd*10.764;
 r=E/min(1.5849e-10*rn*rn*10.764,iD);
 /* the sky's own light in the picture behind it, and the least step a watcher of the screen finds for a point there;
    the point is drawn as far over that as its light is over the eye's own threshold */
 bg=lut*uPic.x+gw*uGlowK.rgb;
 dl=uEye.y*(dot(bg,vec3(.2126,.7152,.0722))+uPic.y)*r;
}`;
  const VS = `#version 300 es
layout(location=0)in vec4 aDir;     // where it stands on J2000's equator; its magnitude
layout(location=1)in vec4 aCol;     // its colour above the air, luminance one; how much of a star's twinkle it has
layout(location=2)in vec2 aPar;     // its half-width, rad; a seed
uniform mat3 uM;                    // J2000 to the battle's frame (x east, y south, z up)
uniform vec4 uMoon;                 // to the moon as it is seen; the cosine of its half-width (2: no moon)
uniform vec3 uVk;                   // a cd/m2 in the picture's light, by colour
uniform vec2 uGl;                   // the magnitude under which the renderer's own glare has the veil; the veil's most reach, px
` + LAW + `
out vec3 vBg;out vec4 vS;out vec4 vV;out float vK;
void main(){
 gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;vBg=vec3(0.);vS=vec4(0.);vV=vec4(0.);vK=1.;
 vec3 d=uM*aDir.xyz;
 /* the air's lift (Saemundsson: 1.02' / tan(h + 10.3 / (h + 5.11)), h the true height in degrees) */
 float e0=asin(clamp(d.z,-1.,1.))*57.29578;
 if(e0<-1.2)return;
 float e=(e0+1.02/60./tan((e0+10.3/(e0+5.11))*.0174533))*.0174533;
 if(e<uK.z)return;
 float hl=length(d.xy);
 d=vec3(d.xy/max(hl,1e-6)*cos(e),sin(e));
 float f=dot(d,uCamF);
 if(f<.02)return;
 if(dot(d,uMoon.xyz)>uMoon.w)return;
 float X,E,B,iD,r,dl;vec3 E3,bg;
 seenAt(d,e,aCol.rgb,aDir.w,X,E3,E,B,bg,iD,r,dl);
 if(r<1.)return;
 /* its flicker through the air */
 float k=floor(uTime*11.),ft=fract(uTime*11.),n=mix(hsh(aPar.y+k*.731),hsh(aPar.y+(k+1.)*.731),ft),n2=mix(hsh(aPar.y*1.7+k*.377),hsh(aPar.y*1.7+(k+1.)*.377),ft);
 float tw=min(.6,uK.y*aCol.w*pow(X,1.75));
 float s=min(uEye.z,dl)*(1.+tw*(2.*n-1.));
 /* its colour where the cones see it; grey where only the rods do */
 vec3 c=E3*uWb;c/=max(dot(c,vec3(.2126,.7152,.0722)),1e-30);
 c*=1.+vec3(1.,0.,-1.)*(tw*.8*(2.*n2-1.));
 float sat=smoothstep(1.,4.,E/iD);
 /* past the most a point's heart is given, its light spreads */
 float core=max(uEye.w*uDpr*clamp(sqrt(dl/uEye.z),1.,3.),aPar.x*uPxPerMetre);
 /* the eye's own scattered light round it, out to where it is a tenth of the sky's */
 float veil=aDir.w>uGl.x?1.:0.,thm=sqrt(10.*E/(.1*max(B,1e-5)));
 float rpx=max(core,min(uGl.y*uDpr,thm*.0174533*uPxPerMetre)*veil);
 gl_Position=vec4(dot(d,uCamR)/(f*uTan.x),dot(d,uCamU)/(f*uTan.y),0.,1.);
 gl_PointSize=2.*rpx;
 float fl=1.+tw*(2.*n-1.);
 vBg=bg;vS=vec4(mix(vec3(1.),c,sat)*s,sat);vK=(rpx/core)*(rpx/core);
 vV=vec4(E3*uVk*(10.*veil*fl),rpx/uPxPerMetre*57.29578);
}`;
  const FS = `#version 300 es
precision highp float;
in vec3 vBg;in vec4 vS;in vec4 vV;in float vK;
uniform float uThMin;
out vec4 outColor;
void main(){
 vec2 q=gl_PointCoord*2.-1.;float d2=dot(q,q);
 if(d2>1.)discard;
 /* its own blurred point, and the eye's veil round it (vV.a: the point's whole radius, degrees), both as light */
 float d=sqrt(d2),th=max(d*vV.a,uThMin),g=d2*vK;
 vec3 lin=vS.rgb*exp(-4.5*g)+vV.rgb*(smoothstep(1.,.6,d)/(th*th));
 /* (the picture is kept as values, light to the power 1/2.2: what this adds to the value there) */
 vec3 inc=pow(vBg+lin,vec3(.4545))-pow(vBg,vec3(.4545));
 if(max(inc.r,max(inc.g,inc.b))<.0015)discard;
 /* the picture's alpha put to nought at the heart of one the cones see, which keeps its colour through the rods' night
    (gl-world.ts FINAL_FS), and left alone elsewhere */
 outColor=vec4(inc,vS.a>.5&&g<.15?0.:1.);
}`;
  /* A meteor's streak, a strip along its way: each place of it is lit as the head was when it passed, less what the eye
     has let go of since (and a fast one's train, which fades slower and is the green of the oxygen it has stirred). */
  const VSM = `#version 300 es
layout(location=0)in vec4 aP0;      // to the older end of what is drawn, as seen, in the battle's frame; its share of the way there
layout(location=1)in vec4 aP1;      // to the newer end (its head, while it burns); its share of the way there
layout(location=2)in vec4 aK;       // which end this corner is at (0, 1); which side (-1, 1); its magnitude at its brightest, from here, above the air; the time since it began, of its whole time
layout(location=3)in vec4 aCol;     // its colour above the air, luminance one; its whole time, s
layout(location=4)in float aTr;     // its train's light, a share of its head's
` + LAW + `
out vec3 vBg;out vec4 vS;out vec4 vQ;out vec4 vL;out vec2 vT;
void main(){
 gl_Position=vec4(2.,2.,2.,1.);vBg=vec3(0.);vS=vec4(0.);vQ=vec4(0.);vL=vec4(0.);vT=vec2(0.);
 /* (both ends decide for all four corners alike: a strip is whole or left out) */
 float f0=dot(aP0.xyz,uCamF),f1=dot(aP1.xyz,uCamF);
 if(f0<.05||f1<.05||min(aP0.z,aP1.z)<sin(uK.z))return;
 vec2 hv=uViewport*.5;
 vec2 p0=vec2(dot(aP0.xyz,uCamR)/(f0*uTan.x),dot(aP0.xyz,uCamU)/(f0*uTan.y))*hv,p1=vec2(dot(aP1.xyz,uCamR)/(f1*uTan.x),dot(aP1.xyz,uCamU)/(f1*uTan.y))*hv;
 vec2 al=p1-p0;float len=length(al);vec2 tn=len>1e-3?al/len:vec2(1.,0.),nn=vec2(-tn.y,tn.x);
 /* the eye's law at this corner's own end: the air and the sky behind differ along a long one */
 vec3 d=aK.x<.5?aP0.xyz:aP1.xyz;
 float X,E,B,iD,r,dl;vec3 E3,bg;
 seenAt(d,asin(clamp(d.z,-1.,1.)),aCol.rgb,aK.z,X,E3,E,B,bg,iD,r,dl);
 vec3 c=E3*uWb;c/=max(dot(c,vec3(.2126,.7152,.0722)),1e-30);
 float core=uEye.w*uDpr,w=3.*core+1.;
 vec2 p=(aK.x<.5?p0-tn*w:p1+tn*w)+nn*(aK.y*w);
 gl_Position=vec4(p/hv,0.,1.);
 vBg=bg;vS=vec4(c,E/iD);
 vQ=vec4(aK.x<.5?-w:len+w,aK.y*w,len,dl);
 vL=vec4(aP0.w,aP1.w,core,aTr);vT=vec2(aK.w,aCol.w);
}`;
  const FSM = `#version 300 es
precision highp float;
in vec3 vBg;in vec4 vS;in vec4 vQ;in vec4 vL;in vec2 vT;
uniform vec4 uEye;
uniform vec4 uMet;                  // how long a moving point's light stays in the eye, s; how long a train's falls by e, s
out vec4 outColor;
void main(){
 float len=max(vQ.z,1e-3),a=clamp(vQ.x,0.,len);
 /* this place's share of its way, and how long since its head was here */
 float x=mix(vL.x,vL.y,a/len),lag=max(0.,(vT.x-x)*vT.y);
 /* its light there, of its brightest: rising to two thirds of the way and falling (meteors.ts) */
 float cu=x<=0.||x>=1.?0.:6.75*x*x*(1.-x);
 float hd=cu*exp(-lag/uMet.x),tr=cu*vL.w*exp(-lag/uMet.y),k=hd+tr;
 float dl=vQ.w*k;
 if(dl<=0.)discard;
 /* (past the most a point's heart is given its light spreads, as a star's does) */
 vec2 off=vec2(vQ.x-a,vQ.y);
 float core=vL.z*clamp(sqrt(dl/uEye.z),1.,3.),g=dot(off,off)/(core*core);
 /* its colour where the cones see it; grey where only the rods do */
 float sat=smoothstep(1.,4.,vS.a*k);
 vec3 c=mix(vec3(1.),(vS.rgb*hd+vec3(.075,1.375,0.)*tr)/k,sat);
 vec3 lin=c*(min(uEye.z,dl)*exp(-4.5*g));
 vec3 inc=pow(vBg+lin,vec3(.4545))-pow(vBg,vec3(.4545));
 if(max(inc.r,max(inc.g,inc.b))<.0015)discard;
 outColor=vec4(inc,sat>.5&&g<.15?0.:1.);
}`;
  const W = 10;   /* floats a point */
  let PROG      = null, VAO_S      = null, VAO_P      = null, BUF_S      = null, BUF_P      = null, NS = 0, NP = 0, YEAR = NaN;
  const PF = new Float32Array(16 * W);
  function vao(buf     )      {
    const v = gl.createVertexArray();
    gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, W * 4, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, W * 4, 16);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, W * 4, 32);
    gl.bindVertexArray(null);
    return v;
  }
  try {
    PROG = GC.program(gl, VS, FS, 'stars');
    BUF_S = gl.createBuffer(); BUF_P = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, BUF_P); gl.bufferData(gl.ARRAY_BUFFER, PF.byteLength, gl.DYNAMIC_DRAW);
    VAO_S = vao(BUF_S); VAO_P = vao(BUF_P);
  } catch (err) { PROG = null; console.warn('Cinderline: the stars have no pass of their own (stars-fx.js).', err); }
  /* the meteors' strips: six corners each */
  const WM = 17, CORN = [0, -1, 1, -1, 0, 1, 0, 1, 1, -1, 1, 1];
  let MPROG      = null, VAO_M      = null, BUF_M      = null, MF = new Float32Array(0);
  try {
    MPROG = GC.program(gl, VSM, FSM, 'meteors');
    MF = new Float32Array(FX.meteorMax * 6 * WM);
    BUF_M = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, BUF_M); gl.bufferData(gl.ARRAY_BUFFER, MF.byteLength, gl.DYNAMIC_DRAW);
    VAO_M = gl.createVertexArray(); gl.bindVertexArray(VAO_M);
    for (let a = 0; a < 5; a++) { gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, a < 4 ? 4 : 1, gl.FLOAT, false, WM * 4, a * 16); }
    gl.bindVertexArray(null);
  } catch (err) { MPROG = null; console.warn('Cinderline: the meteors have no pass of their own (stars-fx.js).', err); }
  /* the catalogue as the pass wants it, for a year (the stars' own motions move the brightest a second of arc or so a
     year: made again when the battle's year changes) */
  const BRIGHTEST        = [];
  function fillStars(year        )       {
    const U = ST.unit(year), n = ST.count;
    YEAR = year; NS = 0; BRIGHTEST.length = 0;
    if (!U || !n) return;
    const f = new Float32Array(n * W), col = [0, 0, 0];
    for (let i = 0; i < n; i++) {
      const s = ST.star(i), o = i * W;
      ST.colour(s.bv != null && isFinite(s.bv) ? s.bv : 0.6, col);
      f[o] = U[3 * i]; f[o + 1] = U[3 * i + 1]; f[o + 2] = U[3 * i + 2]; f[o + 3] = s.v;
      f[o + 4] = col[0]; f[o + 5] = col[1]; f[o + 6] = col[2]; f[o + 7] = 1; f[o + 8] = 0; f[o + 9] = (i * 0.6180339887) % 1 * 97;
      if (s.v <= FX.glareMag) BRIGHTEST.push({ i, v: s.v, col: col.slice(), name: s.name || s.label });
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, BUF_S); gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW);
    NS = n;
  }

  /* ---- the frame's sky --------------------------------------------------------------------------------------------------- */
  const NONE        = [];
  const CUR      = { ok: false, fresh: false, moon: null, floor: null, aur: null, sun: null, meteors: NONE, veil: [0, 0, 1, 0], Mb: new Float32Array(9), Jb: new Float32Array(9), tau: [0.1, 0.1, 0.1], clear: 1, P: null, planets: [] };
  const b3 = (v                   )           => [v[0], -v[1], v[2]];                    /* east-north-up to the battle's x, y, z */
  const dirOf = (el        , az        )           => { const c = Math.cos(el * RAD); return [c * Math.sin(az * RAD), -c * Math.cos(az * RAD), Math.sin(el * RAD)]; };
  const norm = (v          )           => { const r = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / r, v[1] / r, v[2] / r]; };
  const cross = (a          , b          )           => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  /* Lommel and Seeliger's ball: the light of its whole disc at the phase angle a (degrees), against full */
  const phiLS = (a        )         => { const h = clamp(a, 0, 179.5) * RAD / 2; return a < 0.01 ? 1 : 1 - Math.sin(h) * Math.tan(h) * Math.log(1 / Math.tan(h / 2)); };
  const allen = (a        )         => Math.pow(10, -0.4 * (0.026 * a + 4e-9 * a * a * a * a));
  /* Off the atlas: the hour, within half a day of the battle's date, at which the sun stands as the battle's light has
     it (its height first, then its bearing: an evening or a morning) */
  const FIT      = { key: '', t: 0 };
  function fitTime(lat        , lon        , t0        , el        , az        )         {
    const AT = root.CinderAtlasTime, key = lat + '|' + lon + '|' + Math.floor(t0 / 3600) + '|' + Math.round(el) + '|' + Math.round(az / 10);
    if (FIT.key === key) return FIT.t;
    let best = t0, cost = 1e9;
    if (AT && AT.sun) for (let k = -72; k <= 72; k++) {
      const t = t0 + k * 600, s = AT.sun(lat, lon, t);
      let da = Math.abs(s.az - az) % 360; if (da > 180) da = 360 - da;
      const c = Math.abs(s.elev - el) + 0.01 * da + 0.002 * Math.abs(k);
      if (c < cost) { cost = c; best = t; }
    }
    FIT.key = key; FIT.t = best;
    return best;
  }
  function place(L     )      {
    const sp = L.spec;
    /* (As dark as it is 7.421) a battle off the atlas has a night of its own now (night-light.ts), its place and minute known too */
    if ((sp.placed || sp.own) && sp.t != null) return { lat: sp.lat, lon: sp.lon, t: sp.t, h: sp.h || 0, placed: true };
    if (!(sp.el < 3)) return null;                 /* a day off the atlas: nothing beyond the air but the set's own sun */
    const P = ST.placeOf(root.sim), AT = root.CinderAtlasTime;
    const lat = P ? P.lat : 50.5, lon = P ? P.lon : 24, t0 = P ? P.t : AT && AT.WAR && typeof AT.WAR.now === 'number' ? AT.WAR.now : 0;
    return { lat, lon, t: fitTime(lat, lon, t0, sp.el, sp.az), h: sp.h || 0, placed: false };
  }
  const T3 = [1, 1, 1], C3 = [0, 0, 0];
  let PLT = -1e99, PLR        = [];
  /* The meteors alight over the place now (meteors.ts), as the picture wants each: where the light of its last moments
     lies in this sky, brightest first. (Off the atlas the stars stand at a fitted hour; the meteors run on from it with
     the battle's own seconds.) */
  function meteorsNow(P     )        {
    const ME = root.CinderMeteors;
    if (!FX.meteors || !ME || !ME.near) return NONE;
    const out        = [], t = P.placed ? P.t : P.t + ((root.sim && +root.sim.time) || 0), hk = (P.h || 0) / 1000;
    for (const m of ME.near(P.lat, P.lon, t, FX.meteorTail)) {
      const xn = (t - m.t0) / m.dur, x1 = Math.min(1, xn), x0 = Math.max(0, (t - FX.meteorTail - m.t0) / m.dur);
      if (!(x1 > x0)) continue;
      const s1 = ME.seen(m, P.lat, P.lon, hk, m.t0 + x1 * m.dur), mag = m.M + 5 * Math.log10(Math.max(s1.d, 1) / 100);
      if (mag > FX.meteorMag || s1.el < 0.5) continue;
      const s0 = ME.seen(m, P.lat, P.lon, hk, m.t0 + x0 * m.dur);
      if (s0.el < 0.5) continue;
      out.push({ m, d0: dirOf(s0.el + ST.refract(s0.el), s0.az), d1: dirOf(s1.el + ST.refract(s1.el), s1.az), mag, now: s1.mag, x0, x1, xn, el: s1.el + ST.refract(s1.el), az: s1.az,
        train: FX.meteorTrain * clamp((m.speed - 40) / 25, 0, 1) });
    }
    out.sort((a, b) => a.mag - b.mag);
    if (out.length > FX.meteorMax) out.length = FX.meteorMax;
    return out;
  }
  function state(L     )      {
    const sp = L && L.spec, Lg = L && L.lg, C = CUR;
    C.ok = false; C.fresh = false; C.moon = null; C.floor = null; C.aur = null; C.sun = null; C.meteors = NONE; C.veil[3] = 0; C.P = null; C.glow = null;
    STAT.glares = 0; STAT.placed = false;
    if (!FX.on || ST.model.on === false || !sp || !Lg || !Lg.kE) return C;
    const P = place(L);
    if (!P) return C;
    const F = ST.frame(P.lat, P.lon, P.t, P.h), M = F.M, e = L.expo, kE = Lg.kE, wb = Lg.wb, kL = [PI * kE / wb[0], PI * kE / wb[1], PI * kE / wb[2]];
    C.Mb.set([M[0], -M[3], M[6], M[1], -M[4], M[7], M[2], -M[5], M[8]]);
    C.Jb.set([M[0], M[1], M[2], -M[3], -M[4], -M[5], M[6], M[7], M[8]]);
    C.P = P; C.F = F; C.kL = kL; C.e = e; STAT.placed = P.placed;
    if (PROG) { const year = Math.round(ST.yearOf(P.t)); if (year !== YEAR) fillStars(year); }
    if (ST.trans(Lg.air, P.h, 90, T3)) for (let c = 0; c < 3; c++) C.tau[c] = -Math.log(Math.max(1e-9, T3[c]));
    /* a deck the cloud's own drawing does not draw is over everything beyond the air */
    C.clear = sp.keepBeam ? 1 : 1 - clamp(sp.cover || 0, 0, 1) * (1 - Math.exp(-(sp.tau || 0)));
    /* the lamps' glow from where the eye is (sky-glow.ts: a few directions worked a frame, handed over whole) */
    { const SG = root.CinderSkyGlow, eye = I.POV && I.POV.eye;
      if (SG && SG.sky && SG.model.on !== false && root.sim && eye && sp.el < 3) { try { C.glow = SG.sky(root.sim, eye, FX.glowDirs); } catch (err) { C.glow = null; } } }
    /* the night's own light by direction */
    if (sp.el < FX.floorBelow && C.clear > 0.02) {
      const fl = ST.floorAt(P.lat, P.lon, P.t, Lg.air, P.h), SL = root.CinderSkylight, FL = SL && SL.FLOOR ? SL.FLOOR : [1, 1, 1], lf = lum(FL) || 1;
      const k = ST.R_EARTH / (ST.R_EARTH + ST.AG.h);
      C.floor = { s10: ST.s10(), airglow: fl.airglow, sunLon: fl.sunLon * RAD, mean: fl.mean, k2: k * k, col: [FL[0] / lf * kL[0], FL[1] / lf * kL[1], FL[2] / lf * kL[2]] };
    }
    /* the moon */
    /* (the placed moon is a ball in the sky whether or not it has light to send: new, it is what stands in front of
       the sun) */
    const beam = Lg.moonBeam, haveBeam = beam && lum(beam) > 0, bm = haveBeam ? beam : C3;
    let mb      = null;
    if (P.placed) { try { mb = ST.moonAt(P.lat, P.lon, P.t, P.h); } catch (err) { mb = null; } }
    if (mb && mb.el > -0.8) {
      const dir = dirOf(mb.el, mb.az), tru = b3(mb.dir), ph = phiLS(mb.alpha), fa = allen(mb.alpha);
      const L0 = [0, 1, 2].map((c) => bm[c] / (OMEGA_MOON * Math.max(ph, 1e-3)));
      const kEarth = Math.pow((1 - Math.cos(mb.alpha * RAD)) / 2, 1.3);
      /* The eye's centre adapts to the moon it looks at: its sunlit face is as many whites as FX.face says. Going into
         the Earth's shadow the eye stays with the sunlit part while a sixth of the disc has it (the part in shadow is
         black beside it, as it is seen); with less it opens to what is left, the last sliver burning, and with none
         it is adapted to the copper of the umbra itself. */
      const q6 = Math.min(1, 6 * (mb.lit != null ? mb.lit : mb.shade));
      const inShade = mb.shade < 0.999, sb = inShade ? Math.max(lum(ST.model.umbra), q6 * q6) : 1;
      const sh = b3(mb.shadeDir);
      C.moon = {
        dir, sun: b3(mb.toSun), ax: [...b3(mb.axes.x), ...b3(mb.axes.y), ...b3(mb.axes.z)], sinR: Math.sin(mb.rad), cosR: Math.cos(mb.rad), L0,
        ash: ST.model.earthshine * kEarth * ph / Math.max(fa, 1e-6), shade: inShade, shDir: norm([dir[0] + sh[0] - tru[0], dir[1] + sh[1] - tru[1], dir[2] + sh[2] - tru[2]]),
        um: Math.sin(Math.max(1e-4, mb.umbra)), pen: Math.sin(mb.penumbra), scale: Math.min(1, FX.face / Math.max(1e-12, lum(L0) * e * sb * C.clear)),
        E: [0, 1, 2].reduce((a, c) => a + LUMW[c] * bm[c] / kL[c], 0) * mb.gain * mb.shade * C.clear, col: [bm[0] * wb[0], bm[1] * wb[1], bm[2] * wb[2]], body: mb,
      };
    } else if (!P.placed && sp.moonEl != null && sp.moonEl > -0.8 && haveBeam && sp.moon > 0) {
      /* the battle's own fitted moon: its lit side toward where that day's sun went down, its pole the sky's */
      const dir = dirOf(sp.moonEl, sp.moonAz), al = Math.acos(clamp(2 * sp.moon - 1, -1, 1)) / RAD, ph = phiLS(al), fa = allen(al);
      const AT = root.CinderAtlasTime, s = AT && AT.sun ? AT.sun(P.lat, P.lon, P.t) : { elev: -30, az: 0 }, sd = dirOf(s.elev, s.az);
      const k = dir[0] * sd[0] + dir[1] * sd[1] + dir[2] * sd[2], w = norm([sd[0] - k * dir[0], sd[1] - k * dir[1], sd[2] - k * dir[2]]);
      const ca = Math.cos(al * RAD), sa = Math.sin(al * RAD), toSun = [-dir[0] * ca + w[0] * sa, -dir[1] * ca + w[1] * sa, -dir[2] * ca + w[2] * sa];
      const pole = [0, -Math.cos(P.lat * RAD), Math.sin(P.lat * RAD)], x = [-dir[0], -dir[1], -dir[2]], kp = pole[0] * x[0] + pole[1] * x[1] + pole[2] * x[2];
      const z = norm([pole[0] - kp * x[0], pole[1] - kp * x[1], pole[2] - kp * x[2]]), y = cross(z, x);
      const L0 = [0, 1, 2].map((c) => beam[c] / (OMEGA_MOON * Math.max(ph, 1e-3)));
      C.moon = {
        dir, sun: toSun, ax: [...x, ...y, ...z], sinR: 1737.4 / 384400, cosR: Math.cos(1737.4 / 384400), L0, ash: ST.model.earthshine * Math.pow((1 - ca) / 2, 1.3) * ph / Math.max(fa, 1e-6),
        shade: false, shDir: [0, 0, 1], um: 0.01, pen: 0.02, scale: Math.min(1, FX.face / Math.max(1e-12, lum(L0) * e * C.clear)),
        E: [0, 1, 2].reduce((a, c) => a + LUMW[c] * beam[c] / kL[c], 0) * C.clear, col: [beam[0] * wb[0], beam[1] * wb[1], beam[2] * wb[2]], body: null,
      };
    }
    /* the sun where the stars' own frame has it, for the moon across it and its corona */
    if (mb && Lg.body === 'sun' && mb.sun.el > 0.5) {
      /* the ecliptic's pole in the battle's frame (the sun's equator lies within seven degrees of the ecliptic), how
         quiet the sun is (its streamers stand out at its minimum and the corona is round at its maximum) and where
         this rotation of the sun has them */
      const IO = root.CinderIono, sn = IO && IO.sun ? IO.sun(P.t) : null, quiet = sn && sn.f107 != null ? clamp((200 - sn.f107) / 130, 0.15, 1) : 0.6;
      const pj = [0, -0.39777716, 0.91748206], Mb = C.Mb, pole = [Mb[0] * pj[0] + Mb[3] * pj[1] + Mb[6] * pj[2], Mb[1] * pj[0] + Mb[4] * pj[1] + Mb[7] * pj[2], Mb[2] * pj[0] + Mb[5] * pj[1] + Mb[8] * pj[2]];
      C.sun = { dir: mb.ecl.sep < 3 ? dirOf(mb.sun.el, mb.sun.az) : null, sinR: Math.sin(mb.sun.rad), cosR: Math.cos(mb.sun.rad), rad: mb.sun.rad / RAD, pole, quiet, turn: (Math.floor(P.t / 2356560) * 2.399963) % (2 * PI),
        direct: mb.ecl.direct, total: mb.ecl.cover >= 0.9999 };
    }
    /* what dazzles: the sun while it is up, else the moon */
    if (Lg.body === 'sun' && sp.el > -1 && L.sun) {
      /* (its own light at the eye: what the moon leaves of its disc, and under the whole of it the corona's) */
      const E = [0, 1, 2].reduce((a, c) => a + LUMW[c] * (Lg.disc[c] || 0) / kL[c], 0) * 6.794e-5 * (C.sun && C.sun.direct != null ? Math.min(1, C.sun.direct) : 1) * C.clear;
      C.veil[0] = L.sun[0]; C.veil[1] = L.sun[1]; C.veil[2] = L.sun[2]; C.veil[3] = E;
      if (C.sun) C.sun.E = E;
    } else if (C.moon) { C.veil[0] = C.moon.dir[0]; C.veil[1] = C.moon.dir[1]; C.veil[2] = C.moon.dir[2]; C.veil[3] = C.moon.E; }
    /* the aurora, where the ionosphere's oval reaches this sky (aurora.ts) */
    const AU = root.CinderAurora;
    if (AU && AU.look && sp.el < -4 && C.clear > 0.02) { try { C.aur = AU.look(P.lat, P.lon, P.t, P.h); } catch (err) { C.aur = null; } }
    /* the planets, a second of the battle's time apart */
    if (Math.abs(P.t - PLT) > 1) { PLT = P.t; try { PLR = ST.planets(P.t).filter((p     ) => p.key !== 'sun' && p.key !== 'earth'); } catch (err) { PLR = []; } }
    C.planets = PLR;
    try { C.meteors = meteorsNow(P); } catch (err) { C.meteors = NONE; }
    C.ok = true; C.fresh = true;
    return C;
  }
  /* The eye's glare from the moon and from the few brightest points, by the renderer's own law (gl-world.ts oneGlare):
     each handed in from along its line of sight inside the far cut, its candela in proportion, so the eye gets the
     same light and the picture's own depth says whether a roof or a hill is in the way. */
  function glares(L     )       {
    const C = CUR, ONE = I.one, POV = I.POV, e = POV && POV.eye, Lg = L.lg;
    if (!C.ok || !ONE || !ONE.glare || !e || I.RT || (GL.shot && GL.shot.thermal)) return;
    const D = FX.far * (POV.far || 2600), put = (d          , E        , c          , cap        , least        , hole = 0)       => {
      const l = lum(c) || 1;
      ONE.glare.push({ x: e.x + d[0] * D, y: e.y + d[1] * D, z: e.z + d[2] * D, I: E * D * D, c: [c[0] / l, c[1] / l, c[2] / l], cap, least, hole });
      STAT.glares++;
    };
    /* (the moon's own face is left out of its veil, and of the corona's: gl-world.ts GLARE_FS) */
    const mr = C.moon ? Math.asin(C.moon.sinR) / RAD : 0;
    if (C.moon && C.moon.E > 1e-6 && Lg.body !== 'sun') put(C.moon.dir, C.moon.E, C.moon.col, FX.veil, mr, mr);
    /* the corona under the whole moon: a light about half a full moon's, glared as the moon's is */
    if (C.sun && C.sun.total && C.sun.dir && C.sun.E > 1e-7) { const wb = Lg.wb, d = Lg.disc; put(C.sun.dir, C.sun.E, [d[0] * wb[0], d[1] * wb[1], d[2] * wb[2]], FX.coronaVeil, C.sun.rad, mr); }
    const U = ST.unit(YEAR), M = C.F.M, list        = [], v = [0, 0, 0], E0 = ST.lux(0);
    const addAt = (el        , az        , mag        , col          , near         )       => {
      if (el < 0.5 || !ST.trans(Lg.air, C.P.h, el, T3)) return;
      const c = [col[0] * T3[0], col[1] * T3[1], col[2] * T3[2]], E = E0 * Math.pow(10, -0.4 * mag) * lum(c) * C.clear, d = dirOf(el, az);
      if (!near && C.moon && d[0] * C.moon.dir[0] + d[1] * C.moon.dir[1] + d[2] * C.moon.dir[2] > C.moon.cosR) return;
      list.push({ d, E, c });
    };
    const add = (x        , y        , z        , mag        , col          )       => { v[0] = x; v[1] = y; v[2] = z; const a = ST.altaz(M, v); addAt(a.el, a.az, mag, col, false); };
    if (U) for (const b of BRIGHTEST) add(U[3 * b.i], U[3 * b.i + 1], U[3 * b.i + 2], b.v, b.col);
    for (const p of C.planets) if (p.mag <= FX.glareMag) add(p.dir[0], p.dir[1], p.dir[2], p.mag, ST.colour(p.bv, C3));
    /* a meteor as bright as these, while it burns (it is this side of the moon) */
    for (const q of C.meteors) if (q.now <= FX.glareMag) addAt(q.el, q.az, q.now, ST.colour(q.m.bv, C3), true);
    list.sort((a, b) => b.E - a.E);
    for (let i = 0; i < list.length && i < FX.glareMax; i++) put(list[i].d, list[i].E, list[i].c, 0, 0.05);
  }

  /* ---- the sky shader's share (gl-world.ts drawSky calls this with the sky program in use) ----------------------------- */
  function sky(_gl     , u     , L     )       {
    const C = state(L);
    gl.uniform1i(u.uGalTex, FX.unitGal); gl.uniform1i(u.uMoonTex, FX.unitMoon);
    gl.activeTexture(gl.TEXTURE0 + FX.unitGal); gl.bindTexture(gl.TEXTURE_2D, C.floor ? galTex() : MOONTEX || GALTEX || moonTex());
    gl.activeTexture(gl.TEXTURE0 + FX.unitMoon); gl.bindTexture(gl.TEXTURE_2D, moonTex());
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform4f(u.uFloorT, C.tau[1], ST.model.scatter, C.ok ? C.clear : 1, C.floor ? C.floor.k2 : 0);
    if (C.floor) {
      const f = C.floor, Z = ST.ZOD;
      gl.uniformMatrix3fv(u.uSkyJ, false, C.Jb);
      gl.uniform4f(u.uFloorK, f.s10, f.airglow, f.sunLon, f.mean); gl.uniform3f(u.uFloorCol, f.col[0], f.col[1], f.col[2]);
      gl.uniform4f(u.uZodA, Z.pole, Z.q90, Z.slope, Z.min); gl.uniform4f(u.uZodB, Z.geg, Z.gegW, Z.w0, Z.w1); gl.uniform1f(u.uZodRise, Z.rise);
    } else gl.uniform4f(u.uFloorK, 0, 0, 0, 0);
    if (u.uGlowTex) {
      const g = C.ok ? C.glow : null;
      gl.uniform1i(u.uGlowTex, FX.unitGlow); gl.activeTexture(gl.TEXTURE0 + FX.unitGlow); gl.bindTexture(gl.TEXTURE_2D, glowTex(g)); gl.activeTexture(gl.TEXTURE0);
      if (g && C.kL) gl.uniform4f(u.uGlowK, C.kL[0] / GLOW_K, C.kL[1] / GLOW_K, C.kL[2] / GLOW_K, 1); else gl.uniform4f(u.uGlowK, 0, 0, 0, 0);
    }
    const m = C.moon;
    if (m) {
      gl.uniform4f(u.uMoonDir, m.dir[0], m.dir[1], m.dir[2], 1); gl.uniform4f(u.uMoonSun, m.sun[0], m.sun[1], m.sun[2], m.sinR);
      gl.uniformMatrix3fv(u.uMoonAx, false, m.ax); gl.uniform4f(u.uMoonL, m.L0[0], m.L0[1], m.L0[2], m.ash);
      gl.uniform4f(u.uMoonSh, m.shDir[0], m.shDir[1], m.shDir[2], m.shade ? 1 : 0); gl.uniform4f(u.uMoonK, m.um, m.pen, m.scale, FX.ashen);
      const U = ST.model.umbra; gl.uniform3f(u.uUmbra, U[0], U[1], U[2]);
      /* its own disc is the ball now: the table's plain disc is left out when the beam is the moon's */
      if (L.lg.body === 'moon' && u.uSkyDisc) gl.uniform3f(u.uSkyDisc, 0, 0, 0);
    } else gl.uniform4f(u.uMoonDir, 0, 0, 1, 0);
    if (C.sun) {
      /* the corona as the eye's centre takes it, turned to it and adapted to the corona itself: so many whites at the
         most, half of them where it is as bright as that adaptation (1 / (pi kE e) is the cd/m2 of a value of one) */
      gl.uniform4f(u.uSunK, C.sun.sinR, FX.corona, C.sun.quiet, C.sun.turn);
      if (u.uSunHalf) gl.uniform1f(u.uSunHalf, FX.coronaAt * PI * L.lg.kE * L.expo);
      if (u.uSunAx) gl.uniform3f(u.uSunAx, C.sun.pole[0], C.sun.pole[1], C.sun.pole[2]);
      gl.uniform4f(u.uSkyK, L.expo, 1, C.sun.cosR, 1 / (I.one.k || 1));
      if (C.sun.dir && u.uLookSun) gl.uniform4f(u.uLookSun, C.sun.dir[0], C.sun.dir[1], C.sun.dir[2], L.glow || 0);
    } else gl.uniform4f(u.uSunK, 0.00465, 0, 0, 0);
    const a = C.aur;
    if (a && a.on) {
      gl.uniform4f(u.uAurA, a.mlat, a.eq, a.pole, 1.927e-4 * PI * L.lg.kE); gl.uniform4f(u.uAurB, a.north[0], a.north[1], a.time, a.kp);
      gl.uniform4f(u.uAurC, a.red, a.violet, a.swell, a.eyeKm); gl.uniform4f(u.uAurD, a.lean, a.arcKR, a.bandKR, 0);
    } else gl.uniform4f(u.uAurA, 0, 0, 0, 0);
    glares(L);
  }

  /* the stars and planets, on the sky and behind everything else */
  if (PROG) GL.scene.add('sky', () => {
    const L = I.look, C = CUR, ONE = I.one;
    if (!C.fresh || !L || !L.one || !ONE || !ONE.tex) return;
    C.fresh = false;
    if (GL.shot && GL.shot.thermal) return;
    const u = PROG.u;
    if (PROG.failed || !u.uM) return;
    /* the planets' points */
    NP = 0;
    for (const p of C.planets) {
      if (NP >= 16) break;
      const o = NP++ * W; ST.colour(p.bv, C3);
      PF[o] = p.dir[0]; PF[o + 1] = p.dir[1]; PF[o + 2] = p.dir[2]; PF[o + 3] = p.mag; PF[o + 4] = C3[0]; PF[o + 5] = C3[1]; PF[o + 6] = C3[2];
      PF[o + 7] = FX.planetTw; PF[o + 8] = (p.diam || 0) / 2 / 3600 * RAD; PF[o + 9] = 3.7 + NP * 11.3;
    }
    /* (what a program has no use for it has no place for, and the setting is passed over) */
    const set = (p     )       => {
      const u = p.u;
      gl.useProgram(p.p); I.setCommon(p, false);
      gl.uniformMatrix3fv(u.uM, false, C.Mb);
      const ty = L.tanY || 0.3;
      gl.uniform3fv(u.uCamF, L.camF); gl.uniform3fv(u.uCamR, L.camR); gl.uniform3fv(u.uCamU, L.camU); gl.uniform2f(u.uTan, ty * (L.aspect || 1), ty);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ONE.tex); gl.uniform1i(u.uSkyLut, 0);
      gl.uniform4f(u.uLookAz, L.az[0], L.az[1], 0, 0);
      const kL = C.kL, wb = L.lg.wb, tk = ONE.k || 1;      /* the table is sent tk times its values (gl-world.ts oneLut) */
      gl.uniform3f(u.uLumK, LUMW[0] / (kL[0] * tk), LUMW[1] / (kL[1] * tk), LUMW[2] / (kL[2] * tk)); gl.uniform3f(u.uTau, C.tau[0], C.tau[1], C.tau[2]); gl.uniform3f(u.uWb, 1 / wb[0], 1 / wb[1], 1 / wb[2]);
      gl.uniform4f(u.uEye, ST.lux(0), FX.spot, FX.coreMax, FX.blurPx); gl.uniform2f(u.uPic, C.e / tk, FX.black);
      const m = C.moon;
      if (m) gl.uniform4f(u.uMoon, m.dir[0], m.dir[1], m.dir[2], m.cosR); else gl.uniform4f(u.uMoon, 0, 0, 1, 2);
      gl.uniform4f(u.uVeil, C.veil[0], C.veil[1], C.veil[2], C.veil[3]);
      gl.uniform4f(u.uK, C.clear, FX.twinkle, -0.3 * RAD, 0);
      gl.uniform3f(u.uVk, kL[0] * C.e, kL[1] * C.e, kL[2] * C.e); gl.uniform2f(u.uGl, FX.glareMag, FX.veilPx); gl.uniform1f(u.uThMin, FX.veilMin);
      if (u.uGlowTex) {
        const g = C.glow;
        gl.uniform1i(u.uGlowTex, FX.unitGlow); gl.activeTexture(gl.TEXTURE0 + FX.unitGlow); gl.bindTexture(gl.TEXTURE_2D, glowTex(g)); gl.activeTexture(gl.TEXTURE0);
        if (g) gl.uniform4f(u.uGlowK, kL[0] * C.e / GLOW_K, kL[1] * C.e / GLOW_K, kL[2] * C.e / GLOW_K, 1 / GLOW_K); else gl.uniform4f(u.uGlowK, 0, 0, 0, 0);
      }
    };
    set(PROG);
    gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.SRC_ALPHA);
    if (NS) { gl.bindVertexArray(VAO_S); gl.drawArrays(gl.POINTS, 0, NS); }
    if (NP) { gl.bindBuffer(gl.ARRAY_BUFFER, BUF_P); gl.bufferSubData(gl.ARRAY_BUFFER, 0, PF, 0, NP * W); gl.bindVertexArray(VAO_P); gl.drawArrays(gl.POINTS, 0, NP); }
    /* the meteors' strips */
    let nm = 0;
    if (MPROG && !MPROG.failed && C.meteors.length && MPROG.u.uMet) {
      for (const q of C.meteors) {
        ST.colour(q.m.bv, C3);
        for (let k = 0; k < 6; k++) {
          const o = (nm * 6 + k) * WM;
          MF[o] = q.d0[0]; MF[o + 1] = q.d0[1]; MF[o + 2] = q.d0[2]; MF[o + 3] = q.x0; MF[o + 4] = q.d1[0]; MF[o + 5] = q.d1[1]; MF[o + 6] = q.d1[2]; MF[o + 7] = q.x1;
          MF[o + 8] = CORN[2 * k]; MF[o + 9] = CORN[2 * k + 1]; MF[o + 10] = q.mag; MF[o + 11] = q.xn;
          MF[o + 12] = C3[0]; MF[o + 13] = C3[1]; MF[o + 14] = C3[2]; MF[o + 15] = q.m.dur; MF[o + 16] = q.train;
        }
        nm++;
      }
      set(MPROG);
      gl.uniform4f(MPROG.u.uMet, FX.meteorEye, FX.meteorTrainHold, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, BUF_M); gl.bufferSubData(gl.ARRAY_BUFFER, 0, MF, 0, nm * 6 * WM);
      gl.bindVertexArray(VAO_M); gl.drawArrays(gl.TRIANGLES, 0, nm * 6);
    }
    gl.bindVertexArray(null);
    STAT.stars = NS; STAT.planets = NP; STAT.meteors = nm;
  }, 'stars');

  /* ---- for the gallery and the sky card: what stands where in the picture --------------------------------------------- */
  /* the named stars to a magnitude, the planets and the moon as they stand in the last frame drawn: each its name, its
     height and bearing as seen, its magnitude, and its place in the picture (x right and y down, shares of the
     picture's width and height; null when it is not in it) */
  function marks(maxMag = 2)        {
    const C = CUR, L = I.look, out        = [];
    if (!C.P || !C.F || !L || !L.camF) return out;
    const M = C.F.M, U = ST.unit(YEAR), ty = L.tanY || 0.3, tx = ty * (L.aspect || 1), v = [0, 0, 0];
    const at = (name        , kind        , el        , az        , mag        )       => {
      const d = dirOf(el, az), f = d[0] * L.camF[0] + d[1] * L.camF[1] + d[2] * L.camF[2];
      let xy      = null;
      if (f > 0.02) { const x = (d[0] * L.camR[0] + d[1] * L.camR[1] + d[2] * L.camR[2]) / (f * tx), y = (d[0] * L.camU[0] + d[1] * L.camU[1] + d[2] * L.camU[2]) / (f * ty); if (Math.abs(x) <= 1 && Math.abs(y) <= 1) xy = { x: x / 2 + 0.5, y: 0.5 - y / 2 }; }
      out.push({ name, kind, el, az, mag, at: xy });
    };
    if (U) for (let i = 0; i < ST.count; i++) {
      const s = ST.star(i);
      if (s.v > maxMag) break;
      v[0] = U[3 * i]; v[1] = U[3 * i + 1]; v[2] = U[3 * i + 2];
      const a = ST.altaz(M, v);
      if (a.el > 0) at(s.name || s.label || 'HIP ' + s.hip, 'star', a.el, a.az, s.v);
    }
    for (const p of C.planets) { const a = ST.altaz(M, p.dir); if (a.el > 0) at(p.name, 'planet', a.el, a.az, p.mag); }
    /* the showers awake (where each one's meteors come from, with how many an hour it gives when overhead) and the
       meteors alight */
    const ME = root.CinderMeteors;
    if (ME && ME.rate) { try { for (const r of ME.rate(C.P.lat, C.P.lon, C.P.t).list) if (r.shower && r.zhr >= 3 && r.el > 0) at(r.name, 'radiant', r.el + ST.refract(r.el), r.az, r.zhr); } catch (err) { /* none */ } }
    for (const q of C.meteors) if (q.xn <= 1) at(q.m.name, 'meteor', q.el, q.az, q.now);
    if (C.moon) { const d = C.moon.dir; at('Moon', 'moon', Math.asin(clamp(d[2], -1, 1)) / RAD, (Math.atan2(d[0], -d[1]) / RAD + 360) % 360, C.moon.body ? -12.7 + 2.5 * Math.log10(1 / Math.max(1e-6, allen(C.moon.body.alpha))) : -12); }
    return out;
  }
  root.CinderStarsFx = { FX, sky, state: ()      => CUR, stats: STAT, marks, moonMap, faceAt, phiLS, get pass()          { return !!PROG; }, skyFailed: false };
})(typeof globalThis !== 'undefined' ? globalThis : this);
