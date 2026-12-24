/* GENERATED from src/gunsmoke-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* gunsmoke-fx.ts (Gunsmoke 7.405): the gas out of every gun in the picture: its smoke, its fire and the hot air off it.

   The gas is gun-gas.ts's and the drawing air-pass.ts's. This is where they meet the battle: which guns there are and where
   their ends are drawn, what each round was, what the air does where it was fired, and at which points of the frame the
   air is laid over the picture. Everything it goes by is the battle's own:

     THE ROUND      its powder (rounds.ts), what is on the muzzle (a fitted suppressor, or the gun's own device), how long ago
                    it left (the battle's muzzle effect, against the time the picture is drawn at).
     THE GUN        where its muzzle is and how the gun is turned, from the drawing (gl-world.ts MUZZLE: the gun in his own
                    hands, another man's, a mounted one). A gun drawn from its parts may say where its openings are
                    (pov-weapons.ts `outlets`): the gas leaves by those. One that does not has its device's jets, its
                    ejection port, a Kalashnikov's gas tube, a revolver's gap.
     ITS HEAT       the battle's own barrel (barrels.ts). A hot barrel gives hot air by its warmth over the air's (W a
                    metre), and from about 200 C the oil on it smokes, till that is burnt off. A suppressor takes the
                    gas's heat in thin steel, and runs hotter than the barrel behind it.
     THE AIR        the battle's wind where the smoke is (sward.ts windAt, with a rotor's wash in it), and how
                    hard that wind stirs: u* = 0.4 U / ln(z / z0), e = u*^3 / (0.4 z). In a house next to no wind,
                    its walls, its floor and its ceiling (grenades.ts buildingAt, ceilingAt), a room where it has a plan of
                    them (strongpoints.ts roomAt), a storey at a time.
     THE COLD       the battle's own reckoning of a breath's mist (aloft.ts mist) for a gas at 1,740 K over the air with
                    a fifth of it water: how much of it is mist, and how much air must have got into it before it is gone.
     WHAT MOVES     the men and vehicles near, every gun in the picture, what is swung in a fight, a grenade in the air, where
                    each is drawn, and the bursts: the air they push aside, draw after them and leave turning
                    (body-air.ts), which is laid over the wind's. A thread is carried by it node by node; the haze and a
                    grenade's cloud, which have no nodes, are looked up where it brought them from (air-wake.ts).
     THE GROUND     what loose ground gives to a blast (gunlay.ts groundGives), for a gun fired close over it.

   How much of it is worked out goes by how many pixels a metre is where it is, through the telescope if that is more: sixteen
   threads for a gun in the hands, one for a man at a hundred metres, none where a puff would be under a pixel or two.

   The smoke, the shimmer and the fire need the picture's own depth and light (the duel's light, gl-world.ts postTarget).
   Where the frame is drawn without (the map, a helmet camera's corner), the same smoke is drawn as soft puffs, and the
   flash as it was. Presentation only: the battle never reads any of it. */
(function () {
  'use strict';
  if (typeof document === 'undefined') return;
  const root      = window, GL      = root.CinderGL, I      = GL && GL.internal, S      = root.CinderSim && root.CinderSim.Simulation;
  const G      = root.CinderGunGas, A      = root.CinderAirPass;
  /* the bursts of the battle on the screen since the last picture, each with when it was: heard at the battle's outlet, which
     only tells (they throw the air about: WHAT MOVES) */
  const booms        = [];
  if (S && S.outlet) S.outlet.watch('blast', { after(s     , a     , _r     , _     , threw     ) { if (!threw && a[0] && s === root.sim && booms.length < 12) booms.push([a[0], s.time]); } });
  if (!I || !S || !G || !A || !GL.muzzleOf) return;
  const gl      = I.gl, C      = I.core, M      = G.model, max = Math.max, min = Math.min, hypot = Math.hypot, floor = Math.floor;

  const FX      = GL.gunAir = {
    on: true,
    strands: 16, full: 450,        // threads for a gun this many pixels a metre away or nearer
    least: 1.3,                    // px: a puff smaller than this across its smoke's size is not worked out
    hotFrom: 45,                   // pixels a metre: nearer than this a hot barrel's own lines are drawn
    fire: 1.5, fireMost: 150,      // a flash's light over a lamp's (gl-world.ts hotGain: 1e5 cd/m2), and the most of it
    film: .0035, filmAt: 235, filmW: 28, oil: .12, foul: 1.5e-4,   // m2/s of smoke off a gun's oil, the heat it comes at (C), over how many degrees; g of oil on a gun, and of fouling a round adds
    can: 1.7,                      // a suppressor's warmth over the air's, over its barrel's
    room: .03,                     // the share of the wind outside that moves in a room
    bodies: 45,                    // m from the eye: men and vehicles nearer than this move the air
    stats: { nodes: 0, flames: 0, ms: 0, step: 0, drawn: 0 },
  };

  /* ---- the light on it (LIGHT_GLSL's own sun, sky, lamps and flashes, at the place the smoke is) ---------------------------------

     Light E on a white face comes back from it as E / pi. From a thin veil that stops tau of it, the same light comes back as
     E x P(mu) / 4 pi x tau, P how much more goes this way than evenly (smoke's particles, about as large as light's waves, throw
     it mostly onward: looked at toward the sun, smoke is bright; from the sun's side, faint). So a unit of veil is worth
     P / 4 of a white face. Where it is thick the light has been round in it, and it comes to look like a white face itself. */
  const LIT = `${C.LIGHT_GLSL}
float airHG(float m,float g){float q=g*g;return (1.-q)/pow(max(1.+q-2.*g*m,1e-3),1.5);}
vec3 airSun(){return uLookSun.xyz;}
vec3 airLight(vec3 p,vec3 rd,float tau,vec3 alb,float sunT){
 vec3 E=bodyLux(p);float mu=dot(rd,uLookSun.xyz),ph=min(6.,.85*airHG(mu,.65)+.15*airHG(mu,-.3)),thick=1.-exp(-tau*.35);
 if(uLookFx.x>.5&&uLook.w>0.){
  float vis=lookShadow(p,vec3(0.))*cloudSunT(p)*(gDF<.999?gDF:1.);
  vec3 s=alb*(uLookSunCol*(vis*sunT*mix(ph*.25,.7,thick))+(uLookUp+uLookDown)*(gDF*mix(.5,.75,thick))+E*uLookLux*mix(.3,.6,thick));
  return lookLin(haze(lookEnc(s),p));
 }
 return haze(finish(alb*mix(.72,.86,clamp(ph*.2,0.,1.)),E*.5),p);
}
vec3 airOver(vec3 b,vec3 T,vec3 S,vec3 F){return uLookFx.x>.5&&uLook.w>0.?lookEnc(lookLin(b)*T+S*(vec3(1.)-T)+F):b*T+S*(vec3(1.)-T)+F;}`;
  const pass      = A.make(gl, { program: C.program, lit: LIT, setLit: (P     ) => I.setCommon(P, true), grain: G.grain, GN: G.GN, askew: G.ASKEW, from: root.CinderAirWake && root.CinderAirWake.FROM_GLSL });
  /* begun now with the renderer's own, so no picture waits for it (KHR_parallel_shader_compile) */
  try { pass.ready(); } catch (e) { FX.on = false; }
  /* the grain (0.4 s of work in all) a layer at a time while the page has nothing better to do: as many as the pause has room for */
  const idle      = root.requestIdleCallback ? (f     ) => root.requestIdleCallback(f, { timeout: 250 }) : (f     ) => setTimeout(f, 30);
  (function more(d      )       { do { if (G.grainStep(1)) return; } while (d && d.timeRemaining && d.timeRemaining() > 9); idle(more); })();

  /* whether this picture can have it: the full light, an eye's view, and the pass working */
  function live()          { const P = I.post; return FX.on && I.POV.on && I.look.on && !I.eyeCam && !P.failed && !pass.state.failed; }
  FX.live = live;

  const W      = G.world(), CAP = M.cap + 200;
  let NB = new Float32Array(CAP * 20), n = 0, FB = new Float32Array(1024 * 20), m = 0;
  let SIM      = null, T = -1, Ta = 20, AIR      = null, airAt = -1e9, dust = [.5, .42, .32];
  FX.gas = W;
  G.list = () => W.list();

  /* ---- the air where the smoke is ---------------------------------------------------------------------------------------- */
  const cells                   = new Map(); let cellsAt = -9, z0 = .05;
  const OUT      = { wx: 0, wy: 0, wz: 0, eps: M.still, roof: Infinity, floor: 0, box: null };
  const spot = { x: 0, y: 0 };
  /* what stands at a place, by the half metre: kept for a second (a wall may come down) */
  function place(x        , y        )      {
    if (Math.abs(T - cellsAt) > 1) { cells.clear(); cellsAt = T; z0 = S.groundRoughness ? S.groundRoughness(SIM) : .05; }
    const k = floor(x * 2) * 100003 + floor(y * 2); let c = cells.get(k);
    if (c) return c;
    c = { g: I.hAt(x, y), top: 0, n: 1, H: 0, ceil: 2.6, box: null }; cells.set(k, c);
    const b = SIM.buildingAt ? SIM.buildingAt(x, y) : null;
    if (b) {
      const ups = Array.isArray(b.upper) ? b.upper.length : 0, h = SIM.ceilingAt ? SIM.ceilingAt(x, y) : b.ceiling;
      c.n = 1 + ups; c.ceil = h > 0 && h < 1e3 ? h : 2.6; c.H = ups ? (b.top - .4) / c.n : max(c.ceil + .1, (b.top || 0) - .4); c.top = c.H * c.n;
      /* the room, where the house has a plan of them; else its outer walls */
      spot.x = x; spot.y = y; const R = SIM.roomAt ? SIM.roomAt(spot) : null, r = R && R.room; c.box = r ? [r.x0, r.y0, r.x1, r.y1] : [b.x - b.w / 2 + .2, b.y - b.d / 2 + .2, b.x + b.w / 2 - .2, b.y + b.d / 2 - .2];
    }
    return c;
  }
  /* ---- what is going through it (body-air.ts) --------------------------------------------------------------------------------

     Everything solid that moves near the eye, where this picture has it and as large as it is drawn: a man by his own joints and
     his own widths (gl-world.ts drawSkeleton hands them over as it draws him: his trunk and carrier, his head, his pack, his arms
     and his legs), so that no smoke is moved by a body wider than the one that is seen; the vehicles; every gun drawn, his own
     and the others', in three pieces from its butt to its muzzle, so that a swung barrel goes faster than its stock; what a man
     strikes with in a fight, from its grip to its tip (u.cqc); a grenade in the air. And the bursts, as the battle has them.
     A man not drawn this time (behind the eye, or the eye's own) is three plain pieces where he stands. */
  const BA      = root.CinderBodyAir, bodyAir      = BA ? BA.world() : null, X      = GL.api, EYE = { x: 0, y: 0, z: 0 };
  const wakes      = root.CinderAirWake ? root.CinderAirWake.make(gl, { program: C.program }) : null;
  let bodyT = -1, bodyS      = null; const men        = [];
  /* a rod of `of`'s from one place to another, of a half-width and as much more along `up` */
  function rod(of     , id     , x0        , y0        , z0        , x1        , y1        , z1        , a        , l        , up                 )      {
    const x = x1 - x0, y = y1 - y0, z = z1 - z0, L = hypot(x, y, z); if (!(L > .01)) return null;
    const o = { id, of, x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: (z0 + z1) / 2, kx: x / L, ky: y / L, kz: z / L, L: L / 2, a, l: up ? l : 0, hx: up ? up[0] : 0, hy: up ? up[1] : 0, hz: up ? up[2] : 0, broad: 0, top: 0, sheds: true, quick: .03, leap: 30 };
    men.push(o); return o;
  }
  /* A MAN AS HE IS DRAWN. His joints, his widths (kit.ts limbsOf, trunkOf) and his dress, kept as he is drawn when there is smoke he
     could touch: asked of every man in the picture, so it answers a man with none near him at once. */
  const J      = root.CinderRagdoll && root.CinderRagdoll.J, DRAWN                = new Map();
  let clouded = false, seenX = 0, seenY = 0;
  const near = (x        , y        , r        )          => W.lowest(x, y, r) < Infinity;
  /* whether a grenade's cloud or a burst's dust lies at a place, or within r of it: by the battle's own tiles of it (smoke-field.ts, 16 m a side) */
  function inCloud(x        , y        , r        )          {
    const f = sim.smokeField; if (!f) return false;
    for (const g of [f.smoke, f.dust]) {
      const b = g && g.liveCount ? g.box : null; if (!b || x < b.x0 - r || x > b.x1 + r || y < b.y0 - r || y > b.y1 + r) continue;
      for (let k = 0; k < 4; k++) { const i = floor((x + (k & 1 ? r : -r) - f.origin) / 16), j = floor((y + (k & 2 ? r : -r) - f.origin) / 16), s = i >= 0 && j >= 0 && i < f.tilesX && j < f.tilesY ? g.dir[j * f.tilesX + i] : -1; if (s >= 0 && g.live[s]) return true; }
    }
    return false;
  }
  FX.body = function (u     , p     , L     , K     , o     )       {
    if (!u || !J || !bodyAir || !(W.box || clouded)) return; const x = p[0], y = p[1];
    if (Math.abs(x - seenX) > FX.bodies || Math.abs(y - seenY) > FX.bodies || !near(x, y, 3) && !(clouded && inCloud(x, y, 2))) return;
    let D = DRAWN.get(u.id); if (!D) { DRAWN.set(u.id, D = { p: new Float32Array(p.length), frame: -1, L: null, K: null, off: false, ids: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => 'b' + u.id + ':' + i) }); if (DRAWN.size > 300) { DRAWN.clear(); DRAWN.set(u.id, D); } }
    D.p.set(p); D.frame = I.frame; D.L = L; D.K = K; D.off = !!(o && o.pack);
  };
  const F3 = [0, 0, 0], L3 = [0, 0, 0];
  function pieces(u     , D     )       {
    const p = D.p, L = D.L, K = D.K, T = L && L.trunk, id = D.ids, of = u.id, C = J.chest * 3, P = J.pelvis * 3, H = J.head * 3, a = J.lSh * 3, b = J.rSh * 3;
    let ux = p[C] - p[P], uy = p[C + 1] - p[P + 1], uz = p[C + 2] - p[P + 2]; const tl = hypot(ux, uy, uz) || 1; ux /= tl; uy /= tl; uz /= tl;
    let lx = p[a] - p[b], ly = p[a + 1] - p[b + 1], lz = p[a + 2] - p[b + 2]; const q = lx * ux + ly * uy + lz * uz, across = hypot(lx, ly, lz); lx -= q * ux; ly -= q * uy; lz -= q * uz; const ll = hypot(lx, ly, lz) || 1; lx /= ll; ly /= ll; lz /= ll;
    const fx = uy * lz - uz * ly, fy = uz * lx - ux * lz, fz = ux * ly - uy * lx, V = T && T.vest, front = V ? V.front : T ? T.front : .12, back = V ? V.back : T ? T.back : .12, deep = (front + back) / 2, out = (front - back) / 2;
    const wide = T ? T.spread + (V && V.parts ? V.parts[4][3] : T.side[1] / 2) : .2; L3[0] = lx; L3[1] = ly; L3[2] = lz;
    /* his trunk from his seat to his shoulders, with his carrier on it; his back as broad as his shoulders to the air behind him */
    const at = (i        , f        , h        ) => { F3[0] = p[i] + fx * f + ux * h; F3[1] = p[i + 1] + fy * f + uy * h; F3[2] = p[i + 2] + fz * f + uz * h; };
    at(P, out, -.1); let x0 = F3[0], y0 = F3[1], z0 = F3[2]; at(C, out, .05);
    const t = rod(of, id[0], x0, y0, z0, F3[0], F3[1], F3[2], deep, max(0, wide - deep), L3); if (t) { t.broad = across / 2 + .05; t.top = Math.abs(uz) > .7 ? .8 * t.L : 0; }
    at(H, 0, -.11); x0 = F3[0]; y0 = F3[1]; z0 = F3[2]; at(H, 0, .12); rod(of, id[1], x0, y0, z0, F3[0], F3[1], F3[2], .115, 0, null);
    if (K && K.pack && !D.off) {
      const w = (K.packW || .25) / 2, d = (K.packOut || .17) / 2, lo = tl * (K.packLo != null ? K.packLo : .4), hi = tl * (K.packHi != null ? K.packHi : 1.05);
      at(P, -(back + d), lo); x0 = F3[0]; y0 = F3[1]; z0 = F3[2]; at(P, -(back + d), hi); const k = rod(of, id[2], x0, y0, z0, F3[0], F3[1], F3[2], min(w, d), Math.abs(w - d), w >= d ? L3 : [fx, fy, fz]); if (k) k.sheds = false;
    }
    const limb = (i        , j0        , j1        , w          , fast         ) => { const m = j0 * 3, n = j1 * 3, r = rod(of, id[i], p[m], p[m + 1], p[m + 2], p[n], p[n + 1], p[n + 2], w ? (w[0] + w[1]) / 4 : .06, 0, null); if (r) r.sheds = fast && r.z + r.L + .4 > low; };                   // (what his legs leave behind them, where the smoke about him hangs that low)
    const low = W.lowest(p[P], p[P + 1], 1.5);
    limb(3, J.lHi, J.lKn, L && L.thigh, true); limb(4, J.rHi, J.rKn, L && L.thigh, true); limb(5, J.lKn, J.lFo, L && L.shin, true); limb(6, J.rKn, J.rFo, L && L.shin, true);
    limb(7, J.lSh, J.lEl, L && L.upper, false); limb(8, J.rSh, J.rEl, L && L.upper, false); limb(9, J.lEl, J.lHa, L && L.fore, false); limb(10, J.rEl, J.rHa, L && L.fore, false);
  }
  /* ...and one who is not drawn: his legs, his trunk and his head, by how he holds himself */
  function plain(u     , x        , y        , z        , k        , a        )       {
    const c = Math.cos(a), s = Math.sin(a), low = u.incapacitated || u.posture === 'prone', i = 'p' + u.id; L3[0] = low ? 0 : -s; L3[1] = low ? 0 : c; L3[2] = low ? 1 : 0;
    if (low) { L3[0] = -s; L3[1] = c; L3[2] = 0; rod(u.id, i + 0, x - c * .8 * k, y - s * .8 * k, z + .1, x + c * .1 * k, y + s * .1 * k, z + .13, .1, .08, L3); rod(u.id, i + 1, x + c * .1 * k, y + s * .1 * k, z + .15, x + c * .6 * k, y + s * .6 * k, z + .24, .14, .09, L3); return; }
    const h = u.posture === 'crouch' ? .7 : 1; rod(u.id, i + 0, x, y, z, x, y, z + .86 * h * k, .09, .07, L3).sheds = false; const t = rod(u.id, i + 1, x, y, z + .86 * h * k, x, y, z + 1.5 * h * k, .14, .08, L3); if (t) { t.broad = .25; t.top = .8 * t.L; } rod(u.id, i + 2, x, y, z + 1.52 * h * k, x, y, z + (1.52 * h + .26) * k, .115, 0, null);
  }
  function movers(t        )       {
    if (!bodyAir || !BA.model.on) return; if (sim !== bodyS || t < bodyT || t > bodyT + 1.5) { bodyAir.clear(); if (wakes) wakes.clear(); bodyS = sim; bodyT = t; booms.length = 0; return; }
    const dt = t - bodyT; if (!(dt > 0)) return; bodyT = t; SIM = SIM || sim; men.length = 0;
    const P = I.POV, V = P.on ? P.eye : root.unproject ? root.unproject(root.innerWidth / 2, root.innerHeight * .49) : { x: sim.map.w / 2, y: sim.map.h / 2 }, ex = V.x, ey = V.y, R = FX.bodies, H = S.eyeHeight || {}, b = W.box, f = sim.smokeField, cloud = !!(f && (f.smoke.liveCount || f.dust.liveCount));
    clouded = cloud; seenX = ex; seenY = ey;
    const by = near, NEAR        = [];                         // (near enough to a gun's smoke to touch it)
    if (b || cloud) {
      const far = (o     , r        ) => Math.abs(o.x - ex) > r || Math.abs(o.y - ey) > r;
      for (const u of sim.units) {
        if (far(u, R) || !(u.alive || u.incapacitated) || u.editorRemoved || u.vehicle != null || u.inVehicle || u.aboard != null || u.loadingInto || u.swimmer || u.inAir) continue;
        const x = X.dX(u), y = X.dY(u); if (by(x, y, 3) || cloud && inCloud(x, y, 2)) NEAR.push([(x - ex) * (x - ex) + (y - ey) * (y - ey), u, x, y]);
      }
      if (NEAR.length > 10) { NEAR.sort((p, q) => p[0] - q[0]); NEAR.length = 10; }
      for (const [, u, x, y] of NEAR) {
        const D = DRAWN.get(u.id);
        if (D && D.frame === I.frame) pieces(u, D);
        else {
          const k = SIM.bodyK ? SIM.bodyK(u) : 1, e = SIM.eyeAt ? SIM.eyeAt(u, EYE) : null, low = u.incapacitated || u.posture === 'prone';
          plain(u, x, y, e ? e.z - (H[low ? 'prone' : u.posture === 'crouch' ? 'crouch' : 'stand'] || 0) * k : I.hAt(x, y), k, X.dA(u));
        }
        const o = u.cqc && u.cqc.obj; if (o && o.grip && o.tip && sim.time - u.cqc.t < .2 && by(x, y, 1.5)) rod('m' + u.id, 'm' + u.id, o.grip[0], o.grip[1], o.grip[2], o.tip[0], o.tip[1], o.tip[2], /knife|dagger|bayonet|blade/.test(o.key) ? .022 : .035, 0, null);
      }
      for (const v of sim.vehicles || []) {
        if (far(v, R) || v.editorRemoved) continue;
        const a = X.dA(v), x = X.dX(v), y = X.dY(v), hw = .5 * (v.d || 2.4), h = v.height || 2.2; if (!by(x, y, 6) && !(cloud && inCloud(x, y, 6))) continue; men.push({ id: 'v' + v.id, of: 'v' + v.id, x, y, z: I.hAt(x, y) + h / 2, L: h / 2, a: hw, l: max(0, .5 * (v.w || 4.6) - hw), hx: Math.cos(a), hy: Math.sin(a), top: .4 * h, leap: 60 });
      }
      if (P.on && b) {
        let n = 0;
        for (const [id, r] of GL.muzzles) {
          if (r.frame !== I.frame || !r.u || !by(r.x, r.y, 1.2) || far(r, 16) || n++ > 9) continue;
          const s = r.spec, long = r.bx != null ? min(2.2, hypot(r.x - r.bx, r.y - r.by, r.z - r.bz)) : .8, up = upOf(r), at = (d        ) => [r.x - r.ax * d, r.y - r.ay * d, r.z - r.az * d], g = 'g' + id;
          const one = (k        , d0        , d1        , a        , l        ) => { const p = at(d1), q = at(d0); rod(g, g + k, p[0], p[1], p[2], q[0], q[1], q[2], a, l, l ? up : null); };
          if (long < .42) { one(0, .02, long, .02, .045); continue; }
          const f = s && s.muzzle > 0 && s.hgEnd > 0 ? s.muzzle - s.hgEnd : long * .28;
          one(0, .02, f, s && s.can || r.u.suppressor ? .019 : .011, 0); one(1, f, max(f + .1, long * .72), .035, .035); one(2, max(f + .1, long * .72), long, .022, .035);
        }
        for (const g of sim.grenades || []) if (!g.rest && by(g.x, g.y, 1) && !far(g, 16)) { const z = I.hAt(g.x, g.y) + (g.z || 0); rod(g.__air || (g.__air = 'n' + (++thrown)), g.__air, g.x, g.y, z - .035, g.x, g.y, z + .035, .03, 0, null); }
      }
      if (men.length > BA.model.rods) men.length = BA.model.rods;
    }
    bodyAir.move(men, dt, (x        , y        , z        ) => air.at(x, y, z), (x        , y        , r        ) => near(x, y, r) || cloud && inCloud(x, y, r));
    const TH = S.blastThrowModel;
    for (const [p, at] of booms) {
      const k = max(.15, min(6, p.blastScale || 1)), kg = TH ? TH.charge.coefficient * Math.pow(k, TH.charge.exponent) : .8 * k * k;
      if (TH && TH.impulse && Math.abs(p.x - ex) < 90 && Math.abs(p.y - ey) < 90) bodyAir.burst(p.x, p.y, I.hAt(p.x, p.y) + max(.2, p.z || 0), kg, TH.impulse, t - at);
    }
    booms.length = 0;
    /* the map of it, for what is looked up and not carried along (air-wake.ts): about the middle of those who move */
    if (wakes) { let x = 0, y = 0, k = 0; for (const o of men) if (o.top || o.broad) { x += o.x; y += o.y; k++; } if (k) { mapX = x / k; mapY = y / k; } const hang = cloud || W.hazes.length > 0, v = hang && (k || wakes.on) ? air.at(mapX, mapY, I.hAt(mapX, mapY) + 1.2) : OUT; wakes.tick(dt, hang ? bodyAir : null, mapX, mapY, v.wx, v.wy); }
  }
  let thrown = 0, mapX = 0, mapY = 0;
  FX.wakes = wakes;
  FX.bodyAir = bodyAir; FX.movers = movers;

  const air      = {
    x: 0, y: 0, z: 0, body: bodyAir,
    at(x        , y        , z        )      {
      const c = place(x, y), h = z - c.g, o = OUT, w = SIM.wind;
      if (h < c.top) {
        const s = max(0, min(c.n - 1, floor((h + .05) / c.H)));
        o.floor = c.g + s * c.H; o.roof = o.floor + (c.n > 1 ? c.H - .22 : c.ceil); o.box = c.box;
        o.wx = w ? (w.x || 0) * FX.room : 0; o.wy = w ? (w.y || 0) * FX.room : 0; o.wz = 0; o.eps = M.still;
        return o;
      }
      o.floor = c.top ? c.g + c.top : c.g; o.roof = Infinity; o.box = null;
      const up = max(.1, h - c.top), v = SIM.windAt ? SIM.windAt(x, y, up, T) : w || { x: 0, y: 0, z: 0 };
      o.wx = v.x || 0; o.wy = v.y || 0; o.wz = v.z || 0;
      /* how hard it is stirred, from how fast it goes at this height over ground this rough */
      const u = .4 * hypot(o.wx, o.wy, o.wz) / Math.log(max(up, 4 * z0) / z0); o.eps = min(4, M.still + u * u * u / (.4 * max(up, .2)));
      return o;
    },
  };
  /* the day's air (aloft.ts: its warmth, and the water in it), read each battle minute */
  function weather()       {
    if (Math.abs(T - airAt) < 60 && AIR) return; airAt = T;
    Ta = SIM.airTempC ? SIM.airTempC() : 20;
    const al = root.CinderAloft; try { AIR = al && al.airOf ? al.airOf(SIM) : null; } catch (e) { AIR = null; } if (!AIR) AIR = { none: true };
    MIST.clear();
  }
  /* THE COLD'S MIST for q grammes of powder from a jet of strength k: how much thicker than the smoke alone it is at first (a share
     more), and how long till enough dry air is in it. Water at 0.21 g a gramme (nitrocellulose's hydrogen), drops of a micron's
     radius, which stop 1.5 m2 a gramme. A jet has (4 pi / 3)(x / 4)^3 of air in it x metres out, and is there at x^4 / 4k. */
  const MIST                        = new Map();
  function mist(q        , k        , smoke        )           {
    const key = q.toFixed(1) + ':' + k.toFixed(1); let R = MIST.get(key); if (R) return R;
    R = [0, 1]; MIST.set(key, R); const al = root.CinderAloft; if (!al || !al.mist || AIR.none) return R;
    const kg = q * 1e-3, rho = AIR.rho || 1.2, E = M.kappa * smoke * 1e-3; let gone = 0, most = 0;
    for (let i = 0; i < 40; i++) {
      const x = .15 * Math.pow(1.12, i), N = 1 + rho * .06545 * x * x * x / kg, f = al.mist(N, AIR.T + 1740, .21, AIR), e = f * N * kg * 1500;
      if (e > .02 * E) { gone = x; if (e > most) most = e; } else if (gone) break;
    }
    if (gone) { R[0] = min(9, .7 * most / E); R[1] = max(.05, gone * gone * gone * gone / (4 * max(.5, k))); }
    return R;
  }

  /* ---- a gun's openings, and where it is hot --------------------------------------------------------------------------------------- */
  const WEAR                   = new Map();
  /* the action its rounds work (rounds.ts), its powder (g), its barrel (mm); null for what is no gun of this kind */
  function roundOf(id     )      { const R = root.CinderRounds, r = id && R && R.of ? R.of(id) : null; return r && r.charge > 0 && r.charge < 45 ? r : null; }
  function wearOf(key     , spec     , id        , can         )      {
    const k = (key || '') + ':' + id + (can ? ':can' : ''); let H = WEAR.get(k); if (H && H.spec === spec && H.outlets === (spec && spec.outlets)) return H;
    const r = roundOf(id) || {}, w = S.weaponProfiles && S.weaponProfiles[id] || {}, dev = G.deviceOf(id, can), q = r.charge || 1.7, small = !!(w.pistol || r.device === 'none' && q < .8 || spec && (spec.cls === 'pistol' || spec.fam === 'shotgun'));
    H = { spec, outlets: spec && spec.outlets, dev, q, small, smoke: G.smokeOf(q, small), long: r.barrel || 400, jets: null, extra: [], port: null, gas: null, bare: null, vent: null, can: 0, act: r.action || '' };
    /* the fire's size: by the cube root of the powder against a rifle's 1.7 g (a blast's own rule), and more of it left to burn from a
       short barrel; a pistol's quick powder is burnt before it is out */
    H.size = Math.cbrt(q / 1.7) * Math.pow(370 / max(90, H.long), .45) * (w.pistol || spec && spec.cls === 'pistol' ? .5 : spec && spec.fam === 'shotgun' ? .7 : 1);
    if (spec && spec.muzzle > 0 && spec.cls !== 'tube') {
      /* the weapon's own frame has its x ahead, y to the right and z up, from its sights: here everything is from the end of the bore */
      const X = spec.muzzle, up = spec.sightH || .06, side = spec.boreY || 0, from = (a          ) => [a[0] - X, a[1] - side, a[2] + up], O = spec.outlets;
      const bolt = /bolt|pump/.test(H.act), auto = !bolt && !spec.rev;
      if (O && O.length) {
        const of = (kind          ) => O.filter((o     ) => kind.includes(o.kind)), jet = (o     ) => ({ at: from(o.at), dir: o.dir, mom: o.mom || 0, smoke: o.smoke || 0, cone: o.cone || 1, r: o.r || .004 });
        const front = of(['muzzle']); if (front.length && !can) H.jets = front.map(jet);
        for (const o of of(['gap', 'port', 'gas'])) { if (o.kind === 'port' && !auto) continue; const j      = jet(o); j.E = M.kappa * H.smoke * 1e-3 * (j.smoke || .01) * (can && o.kind === 'port' ? 3 : 1); if (o.kind === 'gap') j.hot = 1; H.extra.push(j); }
        const p = of(['port'])[0], g = of(['gas'])[0], v = of(['vent']); if (p) H.port = from(p.at); if (g) H.gas = from(g.at);
        if (v.length) { const a = [0, 0, 0]; for (const o of v) { const f = from(o.at); a[0] += f[0] / v.length; a[1] += Math.abs(f[1]) / v.length; a[2] += f[2] / v.length; } H.vent = a; }
      } else {
        const c = spec.caseOut || { at: [.03, .02, -up * .6], dir: [-.1, .85, .4] }, share = (can ? .06 : .02) * (H.small ? 2 : 1), E = M.kappa * H.smoke * 1e-3;
        if (auto) { const l = hypot(c.dir[0], c.dir[1], c.dir[2]) || 1; H.port = from(c.at); H.extra.push({ at: H.port, dir: [c.dir[0] / l, c.dir[1] / l, c.dir[2] / l], mom: can ? .012 : .004, smoke: 0, cone: 1.3, r: .009, E: E * share }); }
        /* a Kalashnikov's gas tube lets the gas out by holes on both sides behind its block, a revolver between cylinder and barrel */
        if (spec.fam === 'ak') for (const s of [-1, 1]) H.extra.push({ at: [-.19, s * .011, .03], dir: [.25, s * .85, .45], mom: .003, smoke: 0, cone: 1.1, r: .003, E: E * .012 });
        if (spec.rev && spec.cyl) for (const s of [-1, 1]) H.extra.push({ at: [spec.cyl.x1 + .002 - X, s * .012, 0], dir: [.05, s * .97, .22], mom: .025, smoke: 0, cone: .7, r: .003, E: E * .07, hot: 1 });
      }
      /* where it is hot: the gas block, the bare barrel, the hand guard's slots (or a suppressor in place of the last) */
      const gx = spec.fsb != null ? spec.fsb : spec.gasX != null ? spec.gasX : spec.fam === 'ak' || spec.fam === 'svd' ? X - .19 : null, ge = spec.hgEnd != null ? spec.hgEnd : spec.guard ? spec.guard[1] : null;
      if (!H.gas && gx != null) H.gas = [gx - X, 0, spec.gasZ != null ? spec.gasZ : .028];
      H.bare = [ge != null ? (ge - X) * .5 : -.12, 0, .012];
      if (!H.vent && ge != null) H.vent = [ge - .08 - X, .012, .026];
      if (can) H.can = spec.can || .17;
    }
    WEAR.set(k, H); return H;
  }
  const FILM                   = new Map();

  /* ---- each picture ------------------------------------------------------------------------------------------------------------- */
  let eye      = null, focal = 0, tele = 0;
  /* the pixels a metre is at a place, through the telescope if that is more */
  function sharp(x        , y        , z        )         { const P = I.POV, d = max(.25, hypot(x - eye.x, y - eye.y, z - eye.z)); return P.on ? max(focal, tele) / d : I.view.k * I.dpr; }
  const upOf = (r     ) => {
    if (r.uz != null) return [r.ux, r.uy, r.uz];
    /* nobody said how the gun is turned: upright, square to its bore */
    const k = r.az, x = -r.ax * k, y = -r.ay * k, z = 1 - r.az * k, l = hypot(x, y, z) || 1; return [x / l, y / l, z / l];
  };
  const ownMan = () => { const P = I.POV; return (P.control || P.auto) && P.ctrl && P.target || null; };
  function gunOf(r     )      { const u = r.u; return u ? u.weaponId && !u.mountGun ? u.weaponId : u.mountGun || u.weaponId || null : null; }

  /* the hot guns, and those that have just fired: what leaves each since the last picture */
  function guns()       {
    const own = ownMan(), wet = SIM.weather === 'RAIN' || SIM.weather === 'STORM' ? 1 : 0;
    for (const [id, r] of GL.muzzles) {
      if (r.frame !== I.frame || !r.u || r.tube) continue;
      const u = r.u, px = sharp(r.x, r.y, r.z), mine = u === own; if (!mine && px < FX.hotFrom) continue;
      const wid = gunOf(r); if (!wid || !roundOf(wid)) continue;
      const B = SIM.barrelTemp && u.weaponId && u.posture !== undefined ? SIM.barrelTemp(u, T) : Ta, since = u.shotAt != null ? T - u.shotAt : 1e9;
      const Tb = B > 0 || B < 0 ? B : Ta, over = Tb - Ta;
      if (over < 35 && !(since >= -.1 && since < 2.6)) continue;
      const H = wearOf(r.key, r.spec, wid, !!(u.suppressor || r.spec && r.spec.can)), up = upOf(r), Tc = Ta + over * FX.can;
      const lod = px > 330 || mine ? 0 : px > 120 ? 1 : 2, fk = id + ':' + wid; let F = FILM.get(fk); if (!F) FILM.set(fk, F = { oil: FX.oil, shot: u.shotAt });
      if (u.shotAt !== F.shot) { F.shot = u.shotAt; F.oil = min(.3, F.oil + FX.foul); }
      const dt = max(0, min(.2, T - (F.t == null ? T : F.t))); F.t = T;
      const smokes = (t        ) => FX.film / (1 + Math.exp(-(t - FX.filmAt) / FX.filmW)), film = smokes(Tb) * min(1, F.oil / FX.oil); F.oil = max(0, F.oil - film * dt / 3);
      /* rain on a barrel over the boil: 9 mg/s of steam at 4 mm an hour, gone again half a second up */
      const steam = wet * max(0, min(1, (Tb - 100) / 60)) * 9e-4, h = over / 180, N = lod === 0 ? [8, 5, 4, 4, 3] : lod === 1 ? [4, 2, 2, 2, 1] : [2, 1, 1, 0, 0];
      const cold = mist(H.q, 20, H.smoke), L = r.spec && H.bare ? 1 : 0, src        = SRC;
      src[0] = [.012, 0, 0, N[0], .004, film * .3, 8 * h, .25, cold[0] * .5, min(.6, cold[1] * 2)];
      src[1] = L && H.gas ? [-H.gas[0], H.gas[2], H.gas[1], N[1], .012, film * .35, 14 * h, 0, 0, 1] : NIL;
      src[2] = L ? [-H.bare[0], H.bare[2], 0, N[2], .02, film * .2 + steam, 14 * h, 0, steam > 1e-5 ? 14 * steam / (film * .2 + steam) : 0, .55] : NIL;
      src[3] = L && H.can ? [H.can * .5, .02, 0, N[3] + 2, H.can * .35, smokes(Tc - 30) * .3 + steam, 22 * (Tc - Ta) / 180, 0, steam > 1e-5 ? 10 : 0, .55]
        : L && H.vent ? [-H.vent[0], H.vent[2], H.vent[1], N[3], .03, film * .15, 14 * h, 0, 0, 1] : NIL;
      /* THE EMPTY CHAMBER. The bolt held back on an empty magazine, or a bolt worked by hand, leaves the bore open at both ends: what
         smoke is in it comes out of whichever is higher */
      const open = (r.spec && r.spec.holdOpen && (u.rounds || 0) <= 0 ? since > .04 : H.act === 'bolt' && since > .75) && since < 5 ? 9e-4 * Math.exp(-since / 1.3) * Math.cbrt(H.q / 1.7) : 0, tip = max(.1, min(.9, .5 + 2 * r.az));
      if (open > 1e-6) src[0][5] += open * tip;
      src[4] = L && H.port && open > 1e-6 ? [-H.port[0], H.port[2], H.port[1], max(1, N[4]), .008, open * (1 - tip), 3 * h + .4, .3, 0, 1] : NIL;
      W.gun(id, { x: r.x, y: r.y, z: r.z, ax: r.ax, ay: r.ay, az: r.az, ux: up[0], uy: up[1], uz: up[2], strands: N[0], src });
      r.wear = H; r.Tb = Tb; r.Tc = H.can ? Tc : 0;
    }
    /* a gun no longer seen, or cold: what it was giving off is the air's now */
    for (const id of W.guns.keys()) if (W.guns.get(id).at < W.t - 1e-6) W.release(id);
  }
  const NIL = [0, 0, 0, 0, 0, 0, 0, 0, 0, 1], SRC        = [NIL, NIL, NIL, NIL, NIL];

  /* the rounds fired since the last picture. (A battle run on another thread sends its effects afresh each step: a round is known by
     its gun and the moment it left, not by the object.) */
  const DOOR = 'm240b';                                            // (a door gun's round is a rifle's, 7.62 x 51)
  const lastOf                   = new Map(); let seen = new WeakSet();
  const from = { x: 0, y: 0, z: 0 }, to = { x: 0, y: 0, z: 0 };
  function rounds()       {
    const own = ownMan();
    for (const e of SIM.effects) {
      if (e.type !== 'muzzle' || seen.has(e) || e.labHeld) continue;
      const left = SIM.time - (e.max - e.life), age = T - left; if (age < -.002) continue;
      seen.add(e); if (age > .35) continue;
      const door = e.owner == null, r = flashAt(e); if (!r) continue;
      const key = door ? r : e.owner, was = lastOf.get(key); if (was != null && left < was + .004 && left > was - 1) continue; lastOf.set(key, left);
      const id = door ? DOOR : gunOf(r), R = roundOf(id); if (!R || !takes(e, r, T) && live()) continue;
      const can = !!(r.u && (r.u.suppressor || r.spec && r.spec.can)), H = wearOf(r.key, r.spec, id, can), px = sharp(r.x, r.y, r.z), mine = r.u && r.u === own, E = M.kappa * H.smoke * 1e-3;
      if (px * Math.sqrt(E) < FX.least) continue;
      let strands = max(1, min(FX.strands, Math.round(FX.strands * min(1, Math.pow(px / FX.full, .6)))));
      /* many guns at once: fewer threads for each but his own */
      if (W.nodes > 2400) strands = max(mine ? 7 : 1, Math.round(strands * 2400 / W.nodes));
      const up = upOf(r), D = G.DEV[H.dev], cold = mist(H.q, H.q * 1e-3 * M.vGas * D.jets[0][2] / M.C, H.smoke);
      /* what stands ahead of it, near enough for the gas to reach (the ground is the air's own floor) */
      let stop = 0;
      if (strands > 2 && SIM.ray) {
        from.x = r.x - r.ax * .05; from.y = r.y - r.ay * .05; from.z = r.z - r.az * .05; to.x = r.x + r.ax * 3; to.y = r.y + r.ay * 3; to.z = r.z + r.az * 3;
        const hit = SIM.ray(from, to, null); if (hit && hit.o) stop = max(.03, hit.t * 3.05 - .05);
      }
      const extra = strands > 4 ? H.extra.slice() : [];
      const d = strands > 1 ? kicks(r, up, H, D) : null; if (d) for (const j of d) extra.push(j);
      W.shot({ id: r.u ? r.u.id : 'door', x: r.x, y: r.y, z: r.z, ax: r.ax, ay: r.ay, az: r.az, ux: up[0], uy: up[1], uz: up[2], q: H.q * (door ? 2.5 : 1), smoke: H.smoke * (door ? 2.5 : 1), dev: H.dev,
        jets: H.jets, extra, strands, age: max(.008, age), mist: cold[0], mistT: cold[1], stop });       // (a picture is open some 8 ms: what left in it is on its way, not a ball at the muzzle)
      FX.stats.rounds = (FX.stats.rounds || 0) + 1;
    }
    if (lastOf.size > 400) lastOf.clear();
  }
  /* A GUN FIRED CLOSE OVER LOOSE GROUND lifts some of it. Blasts scale by the cube root of what makes them, so what matters is the
     height over that: Z = h / W^(1/3) (m, kg). A tank's gun 2 m up has Z = 1, and lifts about its own powder's weight in dust; a rifle
     on its bipod has Z = 1.5 to 2, and lifts a gramme or so, by one over Z squared (the blast spreads as a sphere does). A gramme
     of such dust, some 7 microns through its middle grain, stops 0.09 m2 of light. What the ground gives is its own
     (gunlay.ts). A bird cage has no slot under it for this reason; a brake throws its gas to the sides and down onto it. */
  function kicks(r     , up          , H     , D     )               {
    const c = place(r.x, r.y); if (c.top && r.z - c.g < c.top || !GL.groundGives) return null;
    const h = r.z - c.g; if (h > .75) return null;
    const st = SIM.groundState ? SIM.groundState() : null, give = GL.groundGives(SIM, r.x + r.ax * .5, r.y + r.ay * .5, st); if (!(give > .03)) return null;
    const low = max(.08, h), side = D.jets.reduce((s        , j          ) => s + (j[0] > 1.4 ? j[2] : 0), 0), Z = 10 * low / Math.cbrt(H.q), E = .09 * H.q * give * (1 + 3 * side) * min(2, 1 / (Z * Z)); if (E < .0008) return null;
    const kind = SIM.groundKindAt ? SIM.groundKindAt(r.x, r.y) : 'loam';
    dust = st && st.snow > .02 ? [.93, .95, .98] : kind === 'sand' || kind === 'beach' ? [.74, .64, .46] : kind === 'road' || kind === 'gravel' || kind === 'rubble' || kind === 'setts' ? [.6, .57, .52] : [.5, .42, .31];
    /* on the ground ahead of it and to its sides, whichever way the gun is rolled: from the map's axes into the gun's own */
    const l = hypot(r.ax, r.ay) || 1, hx = r.ax / l, hy = r.ay / l, ux = up[0], uy = up[1], uz = up[2], rx = uy * r.az - uz * r.ay, ry = uz * r.ax - ux * r.az, rz = ux * r.ay - uy * r.ax;
    const own = (a        , s        , z        ) => { const x = hx * a - hy * s, y = hy * a + hx * s; return [x * r.ax + y * r.ay + z * r.az, x * rx + y * ry + z * rz, x * ux + y * uy + z * uz]; };
    const list        = [{ at: own(.35, 0, -low + .03), dir: own(.93, 0, .36), mom: .02, smoke: 0, cone: 2.6, r: .07, E: E * (side > .3 ? .3 : 1), sp: 1 }];
    if (side > .3) for (const s of [-1, 1]) list.push({ at: own(-.05, s * .14, -low + .03), dir: own(-.1, s * .93, .35), mom: .03, smoke: 0, cone: 2.4, r: .06, E: E * .35, sp: 1 });
    return list;
  }

  /* ---- the fire ----------------------------------------------------------------------------------------------------------------------

     A rifle's flash is about 2,500 candela for a couple of milliseconds, from a patch the size of a hand: 1.5e5 cd/m2, a few times a
     sunlit wall by day and a million times the ground by night. A picture is open for longer than that, and holds the share of it
     that the flash lasted: about an eighth for most rounds, near all of it for the odd one whose gas catches again in the air ahead.
     Its shape is the device's: the fire ahead (short with a flash hider, which breaks it up before it can burn on; long without)
     and a tongue out of each slot. Each round's is its own size (they vary by half as much again and by half) and its own shape. */
  const SHAPE                    = new WeakMap(), shapes                = new Map();
  function node(x        , y        , z        , s        , E        , sp        , tr        , g          )       {
    if ((m + 1) * 20 > FB.length) { const b = new Float32Array(FB.length * 2); b.set(FB); FB = b; }
    const o = m++ * 20; FB[o] = x; FB[o + 1] = y; FB[o + 2] = z; FB[o + 3] = s; FB[o + 4] = g[0]; FB[o + 5] = g[1]; FB[o + 6] = g[2]; FB[o + 19] = 1; FB[o + 7] = .12; FB[o + 8] = E; FB[o + 9] = 0; FB[o + 10] = sp; FB[o + 11] = tr;
  }
  function takes(e     , r     , t        )          {
    if (!live() || !r || r.tube || e.labHeld) return false;
    const u = r.u; if (!u) return e.owner == null;
    if (u.gunKick && u.gunKick.m && Math.abs(t - u.gunKick.t) < .3) return false;                 // (a vehicle's gun: glGunBlast)
    return burns(gunOf(r));
  }
  /* whether a gun of this kind throws powder's gas (a launcher's and a plasma arm's fire are drawn elsewhere) */
  function burns(id     )          { const w = S.weaponProfiles && S.weaponProfiles[id]; return !(w && w.plasma) && !!roundOf(id); }
  /* the same asked of a man before his gun is drawn (gl-world.ts drawPlayerWeapon: whether its flash is drawn here) */
  FX.fires = (u     )          => live() && burns(gunOf({ u }));
  function flashAt(e     )      {
    const c = e.owner == null && GL.cabin && GL.cabin.flashOf ? GL.cabin.flashOf(e) : null; if (c) return c.skip ? null : c;
    return GL.muzzleOf(e.owner);
  }
  FX.takes = (e     , r     )          => takes(e, r, GL.timeDrawn());
  function flames()       {
    m = 0; const own = ownMan();
    for (const e of SIM.effects) {
      if (e.type !== 'muzzle') continue;
      const left = SIM.time - (e.max - e.life), age = T - left; if (age < -.002 || age > .09) continue;
      const r = flashAt(e); if (!r || !takes(e, r, T)) continue;
      const id = r.u ? gunOf(r) : DOOR, can = !!(r.u && (r.u.suppressor || r.spec && r.spec.can)), H = wearOf(r.key, r.spec, id, can), D = G.DEV[H.dev];
      const sk = (e.owner == null ? 'd' : e.owner) + ':' + left.toFixed(3); let R = SHAPE.get(e) || shapes.get(sk);
      if (!R) { const q = [Math.random(), Math.random(), Math.random(), Math.random(), Math.random()]; R = { s: Math.exp((q[0] + Math.random() + Math.random() - 1.5) * .7), r: q, n: W.round + floor(q[1] * 97), sparks: null }; SHAPE.set(e, R); shapes.set(sk, R); if (shapes.size > 80) shapes.clear(); }
      const up = upOf(r), ux = up[0], uy = up[1], uz = up[2], rx = uy * r.az - uz * r.ay, ry = uz * r.ax - ux * r.az, rz = ux * r.ay - uy * r.ax;
      /* seen for one picture and some of the next (19 ms in all): 2.5 ms of it, more of a big one */
      const k = min(1, .13 * Math.pow(R.s, 1.7)) * (age < .012 ? 1 : max(0, 1 - (age - .012) / .014)), px = sharp(r.x, r.y, r.z);
      const g = (i        ) => [R.n * .37 + i * .013, R.n * .61, R.n * .13 + i * .07];
      let nf = 0; const spark = (a        , s        , h        , w        , E        , sp        , tr        ) => node(r.x + r.ax * a + rx * s + ux * h, r.y + r.ay * a + ry * s + uy * h, r.z + r.az * a + rz * s + uz * h, w, E, sp, tr, g(nf++));
      const at = (a        , s        , h        , w        , E        , sp        , tr        ) => spark(a, s, h, w, E * k, sp, tr);
      if (k > 0) {
        const b = D.ball * R.s * H.size, j1 = (R.r[2] - .5) * .03 * b, j2 = (R.r[3] - .5) * .03 * b;
        at(-.01, 0, 0, .007, .0012 * min(1, b * 3), 1, .4); at(.05 * b + .02, 0, 0, .013 * b + .004, .0024 * b * b, .6, 2); at(.13 * b + .03, j1, .004 + j2, .026 * b, .0042 * b * b, .2, 2.8); at(.24 * b + .03, j1 * 2, .008 + j2 * 2, .016 * b, 0, 0, 3);
        const J = H.jets || G.jetsOf(H.dev);
        if (D.tongue && px > 60) for (let i = 0; i < J.length; i++) {
          const j = J[i]; if (j.dir[0] > .95) continue;
          const l = D.tongue * (.08 + .1 * R.r[i % 5]) * R.s * H.size, d = j.dir, o = j.at;
          at(o[0] + d[0] * .008, o[1] + d[1] * .008, o[2] + d[2] * .008, .0045, .0007, .7, 1.4); at(o[0] + d[0] * l * .5, o[1] + d[1] * l * .5, o[2] + d[2] * l * .5, .0085, .0007, .2, 3); at(o[0] + d[0] * l, o[1] + d[1] * l, o[2] + d[2] * l, .012, 0, 0, 3.6);
        }
        /* a revolver's gap: a thin flash to each side of it */
        for (const j of H.extra) if (j.hot && px > 60) { const l = .05 * R.s, d = j.dir, o = j.at; at(o[0], o[1], o[2], .003, .0005, .8, 1); at(o[0] + d[0] * l, o[1] + d[1] * l, o[2] + d[2] * l, .006, 0, .2, 2); }
      }
      /* GRAINS still burning as they leave: a few, some rounds none, slowed by the air to a stop in half a metre or so */
      if (px > 90 && !H.can && !H.small) {
        if (!R.sparks) { R.sparks = []; const c = (H.dev === 'none' || H.dev === 'brake' || H.dev === 'slant' ? 2.6 : 1.3) * H.size; for (let i = floor(c * 1.6 * Math.random() * Math.random() + .35); i > 0; i--) R.sparks.push([(Math.random() - .5) * .42, (Math.random() - .5) * .42, 50 + 90 * Math.random(), 22 + 20 * Math.random(), .03 + .05 * Math.random()]); }
        for (const s of R.sparks) {
          if (age > s[4]) continue; const go = (t        ) => t <= 0 ? 0 : s[2] / s[3] * (1 - Math.exp(-s[3] * t)), a = go(age - .007), b = go(age + .002), q = 1 - age / s[4];
          spark(.02 + a, s[0] * a, s[1] * a, .0008, 2.2e-5 * q, 1, 0); spark(.02 + b, s[0] * b, s[1] * b, .0008, 0, 1, 0);
        }
      }
    }
    /* A BARREL HOT ENOUGH TO GLOW: a dull red from about 500 C, seen only in the dark. What steel gives as light at T kelvin,
       cd/m2: e^(25.1 - 23,460 / T): a hundredth at 800 K, 5 at 1,000 K, 250 at 1,200. In the picture as any wall of that light is
       (pi L, times the picture's value for a lux), less the rods' share, for they see no red (gl-world.ts RODS_GLSL has the same
       law), and less for the eye's settling on the one bright thing in the dark (EST: a sixth is as bright as it gets). An image
       tube sees past the red, where hot steel gives far more, e^(22.2 - 17,540 / T): through goggles a barrel shows from about
       450 C. */
    const lux = I.look.lux && I.look.lux[1] || 0, gain = min(FX.fireMost, FX.fire * GL.hotGain()), tube = !!(GL.canvas && GL.canvas.style && /^grayscale\(1\)/.test(GL.canvas.style.filter));
    for (const [, r] of GL.muzzles) {
      if (r.frame !== I.frame || !r.wear || !r.wear.bare) continue; const H = r.wear, hot = max(r.Tb || 0, r.Tc || 0) + 273; if (hot < (tube ? 680 : 740)) continue;
      const L = Math.exp(tube ? 22.2 - 17540 / hot : 25.1 - 23460 / hot), t = max(0, min(1, (Math.log10(L) + 2.301) / 3)), lit = Math.PI * L * lux, seen = tube ? lit / (1 + 2 * lit) : t * t * (3 - 2 * t) * lit / (1 + 6 * lit);
      const l = H.can || .16, c = H.can ? .013 : .0055, E = seen / gain * 2.507 * c * l, b = H.can ? .01 : .03; if (seen < 4e-4 || sharp(r.x, r.y, r.z) < 60) continue;
      /* on the side of it that is seen, not down its middle */
      const e = I.POV.eye, ex = e.x - r.x, ey = e.y - r.y, ez = e.z - r.z, q = (c * 2.2) / (hypot(ex, ey, ez) || 1);
      const p = (a        , g        ) => node(r.x - r.ax * a + ex * q, r.y - r.ay * a + ey * q, r.z - r.az * a + ez * q, c, g, -hot / 1000, 0, [0, 0, 0]); p(b, E); p(b + l, 0);
    }
  }

  /* ---- where the frame has no depth or light of its own: soft puffs, three along each round's smoke ----------------------------------------- */
  function puffs()       {
    const API = GL.api, sets                        = new Map(); if (!API) return;
    const add = (k        , x        , y        , z        , s        , E        ) => {
      let q = sets.get(k); if (!q) sets.set(k, q = [0, 0, 0, 0, 0]); q[0] += E; q[1] += E * x; q[2] += E * y; q[3] += E * z; q[4] += E * (x * x + y * y + z * z + 3 * s * s);
    };
    for (const t of W.threads) for (let i = 0, d = t.d; i < t.n - 1; i++) { const a = i * 21, E = d[a + 10]; if (E > 0) add(t.round ? t.round + ':' + floor(i * 3 / t.n) : 'l' + t.seed.toFixed(6) + floor(i / 5), d[a], d[a + 1], d[a + 2], d[a + 3], E); }
    let i = 0; for (const h of W.hazes) add('h' + i++, h.x, h.y, h.z, h.s, h.E);
    const c = C.packColour('#c8c8c2', 1);
    for (const q of sets.values()) {
      const E = q[0], x = q[1] / E, y = q[2] / E, z = q[3] / E, s = Math.sqrt(max(4e-4, (q[4] / E - x * x - y * y - z * z) / 3)), tau = E / (6.283 * s * s);
      if (tau > .012) API.particle(x, y, z, 2 * s, c, 5, 1, min(4, tau));
    }
  }

  /* what else is hot, or smokes, in the picture (a road under the sun, an engine's deck): each writes nodes of its own after these,
     sixteen numbers each (gun-gas.ts pack), and says how many */
  const others        = [];
  FX.add = (f                                                                  )       => { others.push(f); };

  /* A PICTURE. From the effects' drawing (gl-world.ts glEffects), when every gun has been drawn. */
  FX.frame = function ()       {
    n = m = 0; if (!FX.on) return;
    const t0 = performance.now(), t = GL.timeDrawn(), now = sim;
    if (I.eyeCam) { if (now === SIM) puffs(); return; }                                     // (a helmet camera's picture inside the frame: the same air, looked at again)
    let dt = t - T; T = t;
    if (now !== SIM || dt < -.001 || dt > 1.5) { SIM = now; W.clear(); FILM.clear(); lastOf.clear(); shapes.clear(); cells.clear(); cellsAt = -9; seen = new WeakSet(); airAt = -1e9; dt = 0; }
    const P = I.POV; eye = P.eye; focal = P.focalPx || 800; tele = 0;
    const sc = ownMan() && P.ctrl.scope; if (sc && sc.on && sc.cover > .3) tele = focal * (sc.mag || 1);
    weather(); air.x = P.on ? eye.x : now.map.w / 2; air.y = P.on ? eye.y : now.map.h / 2; air.z = P.on ? eye.z : I.hAt(air.x, air.y) + 1.5;
    movers(t); if (dt > 0 || W.t === 0) W.step(max(dt, W.t === 0 ? 1e-4 : 0), air);
    guns(); rounds();
    if (W.round && !G.grain.ready) G.grainStep(1);                                       // (a battle begun before the page had a pause)
    if (live()) {
      n = W.pack(NB, M.cap); for (const f of others) n += f(NB, n, CAP, t) | 0;
      flames();
    } else puffs();
    const s = FX.stats; s.nodes = n; s.flames = m; s.step = W.ms; s.ms = performance.now() - t0; s.drawn = 0;
  };

  /* ---- laid over the picture ---------------------------------------------------------------------------------------------------------------- */
  /* a camera from its matrix (gl-world.ts povMatrix: its rows are the camera's right, up and forward, over the half-angles' tangents) */
  function camera(M4     , w        , h        )      {
    const a = hypot(M4[0], M4[4], M4[8]), b = hypot(M4[1], M4[5], M4[9]);
    return { w, h, R: [M4[0] / a, M4[4] / a, M4[8] / a], U: [M4[1] / b, M4[5] / b, M4[9] / b], F: [M4[3], M4[7], M4[11]], tanX: 1 / a, tanY: 1 / b, focal: h / 2 * b };
  }
  const zOf = (near        , far        ) => [(far + near) / (far - near), -2 * far * near / (far - near)];
  function lay(v     )       {
    v.fire = min(FX.fireMost, FX.fire * GL.hotGain()); v.dust = dust; v.tiles = 1 / M.sheet; W.seen(v, v.eye, v.F);
    if (pass.draw(v, NB, n, FB, m)) FX.stats.drawn++;
    gl.depthMask(true); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(null);
  }
  const some = () => (n > 1 || m > 1) && live();
  /* the map of where bodies have carried the air, for the haze; the picture being drawn is put back */
  function wakeFor(src     , w        , h        )      { if (!wakes || !wakes.on || !W.hazes.length) return null; const k = wakes.now(); gl.bindFramebuffer(gl.FRAMEBUFFER, src); gl.viewport(0, 0, w, h); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); return k; }
  /* through the telescope, its picture n pixels across: what is just before its front glass is spread over it */
  FX.scope = function (sc     , size        , src     )       {
    if (!some()) return; const v = camera(I.MVP, size, size), o = ownMan(), key = o && GL.muzzleOf(o.id), tel = key && key.spec && key.spec.optic && key.spec.optic.tel;
    pass.depth(0, src, size, size); v.fb = src; v.eye = [sc.eye[0], sc.eye[1], sc.eye[2]]; v.z = [zOf(sc.near || .3, I.POV.far), null]; v.fmt = gl.RGBA8; v.type = gl.UNSIGNED_BYTE; v.glass = tel && tel.objR ? tel.objR / 2 : .008;
    lay(v);
  };
  /* the world drawn: its depth kept; with nothing in the hands, laid now */
  FX.after = function (hands         )       {
    if (!some()) return; const P = I.POV, D = I.post, src = D.ms || D.fb, w = gl.canvas.width, h = gl.canvas.height;
    const k = wakeFor(src, w, h); pass.depth(0, src, w, h); if (hands) return;
    const v = camera(I.MVP, w, h); v.wake = k; v.fb = src; v.eye = [P.eye.x, P.eye.y, P.eye.z]; v.z = [zOf(P.near, P.far), null]; v.fmt = D.fmt; v.type = D.type; lay(v);
  };
  /* what is in the hands drawn, in its own depth, from its own eye: the gun is before some of its smoke and behind the rest */
  FX.hands = function (he     )       {
    if (!some()) return; const P = I.POV, D = I.post, src = D.ms || D.fb, w = gl.canvas.width, h = gl.canvas.height;
    const k = wakeFor(src, w, h); pass.depth(1, src, w, h);
    const v = camera(I.MVP, w, h); v.wake = k; v.fb = src; v.eye = [P.eye.x, P.eye.y, P.eye.z]; v.eye2 = [he.x, he.y, he.z]; v.near = [.2, .75]; v.z = [zOf(P.near, P.far), zOf(.006, 10)]; v.fmt = D.fmt; v.type = D.type; lay(v);
  };
  FX.pass = pass;
})();
