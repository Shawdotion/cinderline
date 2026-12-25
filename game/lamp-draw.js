/* GENERATED from src/lamp-draw.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* lamp-draw.ts (By their own light 7.422): THE LAMPS THEMSELVES IN THE PICTURE, and where in it each one's light starts.

   The battle has a lamp at a place on its man (lamp-kit.ts), on a post, a wheelhouse roof (beams.ts). Here it is drawn there, a
   made thing (lamp-shapes.ts), and the light leaves the glass that is drawn and not a point near it: a beam that starts a
   hand's breadth beside its lamp is seen at once for a trick.

     brow     on his head as it was last drawn (gl-world.ts headDrawn): on his forehead with its strap round his head, over
              his helmet's rim, or, with a mount for goggles there, on the left of the helmet
     strap    where his outfit puts it (outfit.ts), hung by its clip: a lamp on a clip hangs plumb, so a man who leans still
              lights what is before him and not his boots
     hand     in his left hand: with his rifle up, along its fore-end; else held out where he points it
     posts    on the yoke, turned with the battle's own lamp
     mounts   on a truck's ring, a police car's pillar, under a helicopter's nose (lamp-mounts.ts), drawn with them by whoever
              draws them, so they rock with the hull
   A man too far off for his kit to be models (gl-world.ts farMen.close) has his lamps as blocks, as his kit is.

   For a man whose eyes the picture is seen through, none of him is drawn: his lamps are where they are from his eye.

   GL.lampsOn(u, p, M, G, carry)   his lamps, after his kit (gl-world.ts kitItems): p his joints as drawn, M their names, G his outfit
   GL.lampArm(u, p, M, x, y, f, carry)   his left hand put where he holds a lit torch out, before the hands are eased
   GL.lampLens(b)           {x, y, z, dx, dy, dz} where the light of the battle's lit lamp b starts, or null: where the battle has it
   GL.headGlass(T, a, g, x, y, z)   the glasses of the machine being drawn (GL.veh): its right headlamp's place on the hull (m ahead, to its
                            right, up), the left one its mirror image; tilted with the hull as everything of it is
   GL.headAt(v)             {L, R, ca, sa, p, r}: where v's two glasses were drawn, its heading, its nose and its right side up (degrees)
   GL.tailGlass, GL.tailAt  the same of its lamps behind (a motorcycle's one lamp has no y)
   GL.tailPaint(v)          0, or 1 a tail lamp and 2 a stop lamp to be painted as a glow: on the map, and where the beams are off
   GL.lampMounts()          the posts', the boats' and the rest, once a picture */
(function (root     ) {
  'use strict';
  const GL = root.CinderGL, I = GL && GL.internal, KD = root.CinderKitDraw, S = root.CinderSim && root.CinderSim.Simulation, LS = root.CinderLampShapes;
  if (!GL || !I || !S || !LS) return;
  const LD      = GL.lampDraw = { on: true, least: 1.6, stats: { men: 0, mounts: 0 } };     // least: the fewest pixels across a lamp is drawn at
  const FR = { O: [0, 0, 0], F: [1, 0, 0], R: [0, 1, 0], U: [0, 0, 1] }, OPT      = { hands: false, near: false, later: true, tint: 1 };
  const LENS = new Map          ();
  const pxAt = (x        , y        , z        )         => GL.api ? GL.api.pxAt(x, y, z) : 0;
  /* a frame whose ahead is f and whose up is as near u as that lets it be (its right is up x ahead: x east, y south) */
  function frame(f          , u          )       {
    const F = FR.F, U = FR.U, R = FR.R, fl = Math.hypot(f[0], f[1], f[2]) || 1; for (let i = 0; i < 3; i++) F[i] = f[i] / fl;
    const d = u[0] * F[0] + u[1] * F[1] + u[2] * F[2]; let l = 0;
    for (let i = 0; i < 3; i++) { U[i] = u[i] - F[i] * d; l += U[i] * U[i]; } l = Math.sqrt(l); if (l < 1e-4) { U[0] = -F[2]; U[1] = 0; U[2] = F[0]; l = Math.hypot(U[0], U[2]) || 1; }
    for (let i = 0; i < 3; i++) U[i] /= l;
    R[0] = U[1] * F[2] - U[2] * F[1]; R[1] = U[2] * F[0] - U[0] * F[2]; R[2] = U[0] * F[1] - U[1] * F[0];
  }
  /* the model `key` with its glass at (x, y, z), or, `by` given (mm from its glass: ahead, right, up), with that part of it there */
  function put(key        , x        , y        , z        , by                 , size        )          {
    const NG = GL.guns; if (!NG || !NG.ready()) return false;
    const O = FR.O, F = FR.F, R = FR.R, U = FR.U; O[0] = x; O[1] = y; O[2] = z;
    if (by) for (let i = 0; i < 3; i++) O[i] -= (F[i] * by[0] + R[i] * by[1] + U[i] * by[2]) / 1000;
    const k = pxAt(O[0], O[1], O[2]); if (k * size / 1000 < LD.least) return true;
    OPT.near = k >= NG.close; return NG.put(key, FR, null, null, OPT);
  }
  /* the same, on a man: near, the model; further off, a block along the line of its body (mm: how long, how thick; down its up, or back) */
  const FAR      = { 'kit:angle': [180, 42, '#4a5138', 1], 'kit:head': [48, 52, '#2a2d2f', 0], 'kit:torch': [130, 26, '#1c1e20', 2] };
  function worn(key        , x        , y        , z        , by                 , size        )       {
    const FM = GL.farMen, A = GL.api; if (!FM || !A || !(pxAt(x, y, z) < FM.close)) { put(key, x, y, z, by, size); return; }
    const q = FAR[key.replace(':red', '')], O = FR.O, F = FR.F, R = FR.R, U = FR.U; O[0] = x; O[1] = y; O[2] = z; if (!q) return;
    if (by) for (let i = 0; i < 3; i++) O[i] -= (F[i] * by[0] + R[i] * by[1] + U[i] * by[2]) / 1000;
    const D = q[3] === 1 ? U : F, s = (q[3] === 2 ? 1 : -1) * q[0] / 1000, b = q[3] === 1 ? 0.028 : 0;
    A.seg(O[0] - F[0] * b, O[1] - F[1] * b, O[2] - F[2] * b, O[0] - F[0] * b + D[0] * s, O[1] - F[1] * b + D[1] * s, O[2] - F[2] * b + D[2] * s, q[1] / 1000, 1, I.col(q[2]), A.SEG_ROUND | A.SEG_SHADED);
  }
  const UP = [0, 0, 1], V = [0, 0, 0];
  const keep = (u     , key        , o          , f          , ahead        )       => {
    let r = LENS.get(u.id); if (!r) LENS.set(u.id, r = { frame: 0, key: '', x: 0, y: 0, z: 0, dx: 1, dy: 0, dz: 0 });
    r.frame = I.frame; r.key = key; r.x = o[0] + f[0] * ahead; r.y = o[1] + f[1] * ahead; r.z = o[2] + f[2] * ahead; r.dx = f[0]; r.dy = f[1]; r.dz = f[2];
  };
  /* the battle's own of this lamp of his, if it is lit: on him, or on him where he lies (b.down) */
  const lit = (u     , key        )      => { const s = root.sim, B = s && s._beams; if (!B || !(u.alive && !u.incapacitated ? u.torch && u.lamp === key : s.lampsDown && s.lampsDown.length)) return null; for (const b of B) if (b.key === key && (b.who === u || b.down && b.down.who === u.id && b.down.on)) return b; return null; };

  /* ---- ON HIS BROW ------------------------------------------------------------------------------------------------------ */
  const STRAP = 18;
  function brow(u     , red         )       {
    const D = GL.headDrawn && GL.headDrawn(u), HD = S.headShape; if (!D || !HD || performance.now() - D.t > 400) return;
    const px = pxAt(D.c[0], D.c[1], D.c[2]); if (px * 0.068 < LD.least) return;
    const seat = S.headSeatOf ? S.headSeatOf(u) : null; if (seat && seat.off) return;                    // (gone with his helmet)
    const t = D.up, f = D.fwd, d = f[0] * t[0] + f[1] * t[1] + f[2] * t[2], a = [f[0] - t[0] * d, f[1] - t[1] * d, f[2] - t[2] * d], n = Math.hypot(a[0], a[1], a[2]) || 1; for (let i = 0; i < 3; i++) a[i] /= n;
    const left = [a[1] * t[2] - a[2] * t[1], a[2] * t[0] - a[0] * t[2], a[0] * t[1] - a[1] * t[0]];
    const hel = S.helmetOf ? S.helmetOf(u, root.sim) : null, HM = S.helmetModel;
    let at          , side = false;
    if (hel && HM && HM.shellOf) {
      const G = HM.shellOf(hel.type, hel.k);
      if (hel.device) { side = true; at = G.at(1.32, G.rim(1.32) + 0.052, 0.019); at[0] += 0.03; } else at = G.at(0, G.rim(0) + 0.04, 0.001);
    } else { const z = 0.05, B = HD.B0, A = HD.RA; at = [B[0] + A[0] * Math.sqrt(Math.max(0, 1 - ((z - B[2]) / A[2]) ** 2)) + 0.004, 0, z]; }
    /* it looks a little down, to where his eyes are; or at his work */
    const b = lit(u, 'head'), e = 0.11; for (let i = 0; i < 3; i++) V[i] = a[i] * Math.cos(e) - t[i] * Math.sin(e);
    if (b && !b.down) { const q = b.dx * V[0] + b.dy * V[1] + b.dz * V[2]; if (q < 0.93 && q > 0.5) { V[0] = b.dx; V[1] = b.dy; V[2] = b.dz; } }
    frame(V, t);
    const O = [0, 0, 0]; for (let i = 0; i < 3; i++) O[i] = D.c[i] + a[i] * at[0] + left[i] * at[1] + t[i] * at[2];
    worn(red ? 'kit:head:red' : 'kit:head', O[0], O[1], O[2], side ? [-14, 0, 0] : [-33, 0, 0], 68);
    if (b) keep(u, 'head', FR.O, FR.F, 0.002);
    /* its strap round his head, with no helmet: a band 25 mm deep, in pieces */
    if (!hel && px * 0.025 > 2.2 && GL.api) {
      const B = HD.B0, A = HD.RA, c = I.col('#23262a'), ring = (z        , w        ) => { const q = Math.sqrt(Math.max(0, 1 - ((z - B[2]) / A[2]) ** 2)), p = [B[0] + (A[0] * q + 0.004) * Math.cos(w), (A[1] * q + 0.004) * Math.sin(w), z], o = [0, 0, 0]; for (let i = 0; i < 3; i++) o[i] = D.c[i] + a[i] * p[0] + left[i] * p[1] + t[i] * p[2]; return o; };
      for (let i = 0; i < STRAP; i++) { const w0 = 0.3 + (6.2832 - 0.6) * i / STRAP, w1 = 0.3 + (6.2832 - 0.6) * (i + 1) / STRAP; GL.api.quad(ring(0.038, w0), ring(0.038, w1), ring(0.062, w1), ring(0.062, w0), c, 0); }
    }
  }

  /* ---- ON HIS STRAP ------------------------------------------------------------------------------------------------------- */
  const RF      = {}, PF      = { O: [0, 0, 0], F: [0, 0, 0], L: [0, 0, 0], U: [0, 0, 0] };
  function strap(u     , red         , p     , M     , G     )       {
    if (!KD || !G || !S.outfitAt) return; const pl = S.outfitAt(G, 'lampStrap', 'lamp', 0); if (!pl) return;
    const R = KD.frameOf(p, M, RF), Q = KD.placeFrame(R, pl, PF);
    if (pxAt(Q.O[0], Q.O[1], Q.O[2]) * 0.2 < LD.least) return;
    frame(Q.F, Q.U); worn(red ? 'kit:angle:red' : 'kit:angle', Q.O[0], Q.O[1], Q.O[2], [-42, 0, -75], 203);
    if (lit(u, 'angle')) { V[0] = Q.F[0]; V[1] = Q.F[1]; V[2] = Q.F[2]; keep(u, 'angle', FR.O, V, 0.004); }
  }

  /* ---- IN HIS HAND -------------------------------------------------------------------------------------------------------- */
  function inHand(u     , p     , M     , carry     )       {
    const i = M.hL * 3; if (pxAt(p[i], p[i + 1], p[i + 2]) * 0.13 < LD.least) return;
    const b = lit(u, 'hand'), up = (carry === 'aim' || carry === 'high') && M.muzzle != null && u.activeSlot !== 'secondary';
    if (up) for (let k = 0; k < 3; k++) V[k] = p[M.muzzle * 3 + k] - p[M.butt * 3 + k];
    else if (b) { V[0] = b.dx; V[1] = b.dy; V[2] = b.dz; }
    else { const e = M.elL * 3; for (let k = 0; k < 3; k++) V[k] = p[i + k] - p[e + k]; }
    frame(V, UP);
    /* under the fore-end and on its left, his palm round both; else in his fist */
    const F = FR.F, R = FR.R, U = FR.U, l = up ? -0.028 : 0, d = up ? -0.02 : 0.012, O = [0, 0, 0]; for (let k = 0; k < 3; k++) O[k] = p[i + k] + R[k] * l + U[k] * d - F[k] * 0.07;
    worn('kit:torch', O[0], O[1], O[2], null, 132);
    if (b) keep(u, 'hand', FR.O, F, 0.134);
  }
  const WT = [0, 0, 0];
  /* his left hand held out where he points it, before his shoulder: with his rifle down, or a pistol in the other hand */
  GL.lampArm = function (u     , p     , M     , f        , carry     )          {
    if (!LD.on || !u.lampHeld || !u.torch || u.lamp !== 'hand' || !KD || !KD.reachArm || carry === 'aim' && u.activeSlot !== 'secondary' || carry === 'high') return false;
    const b = lit(u, 'hand'); if (!b) return false;
    const R = KD.frameOf(p, M, RF), s = M.shL * 3, a = Math.atan2(b.dy, b.dx), off = Math.atan2(Math.sin(a - f), Math.cos(a - f)), w = f + Math.max(-0.7, Math.min(1.5, off));
    WT[0] = p[s] + Math.cos(w) * 0.36; WT[1] = p[s + 1] + Math.sin(w) * 0.36; WT[2] = p[s + 2] - 0.12 + 0.3 * Math.max(-0.8, Math.min(0.6, b.dz));
    return !!KD.reachArm(p, M, 'L', WT, R);
  };

  let lampMen = 0;
  GL.lampsOn = function (u     , p     , M     , G     , carry     )       {
    if (!LD.on || !S.lampKitModel || !S.lampKitModel.on || !root.sim || u.vehicle) return;
    const L = S.lampsOf(root.sim, u); if (!L.length) return;
    lampMen++;
    for (const q of L) {
      if (q.at === 'gun') continue;
      if (q.at === 'brow') { const b = u.lampRed ? lit(u, 'head') : null; brow(u, !!(b && b.red)); }
      else if (q.at === 'strap') strap(u, q.red, p, M, G);
      else if (q.at === 'pocket' && u.lampHeld) inHand(u, p, M, carry);
    }
  };

  /* ---- IN THE PLAYER'S OWN HAND, before his eye --------------------------------------------------------------------------
     His support hand has it: out at his left, looking where he looks a moment after he does, as a hand follows an eye; with his
     sights up, under the fore-end with the torch along it, looking where the rifle does. {p: the middle of what he holds, w: the
     place his hand goes to under it on a rifle (gl-world.ts supportHand), fr, at: the torch's own frame and its underside}, or null: no torch in it, or it is at something else. */
  const OWN      = { hands: true, near: true, later: true, tint: 1 }, FOL = { y: 0, p: 0, t: -1e9 }, HAND      = { p: [0, 0, 0], w: [0, 0, 0], fr: { O: [0, 0, 0], F: [1, 0, 0], R: [0, 1, 0], U: [0, 0, 1] }, at: [0.05, 0, -0.013] };
  GL.lampHand = function (u     , C     , fr     , S_     )      {
    const NG = GL.guns, K = C && C.cam; if (!LD.on || !u.lampHeld || !K || !NG || !NG.ready() || u.hands && u.hands.act !== 'lamp') return null;
    const now = performance.now(), dt = (now - FOL.t) / 1000, dy = Math.atan2(Math.sin(K.yaw - FOL.y), Math.cos(K.yaw - FOL.y)); FOL.t = now;
    if (dt > 0.25 || dt < 0 || Math.abs(dy) > 1) { FOL.y = K.yaw; FOL.p = K.pitch; } else { const k = 1 - Math.exp(-dt / 0.07); FOL.y += dy * k; FOL.p += (K.pitch - FOL.p) * k; }
    /* (his hand is never quite still) */
    const t = now / 1000, y = FOL.y + 0.0045 * Math.sin(t * 1.7) + 0.0025 * Math.sin(t * 4.3 + 1), p = FOL.p + 0.004 * Math.sin(t * 2.1 + 2) + 0.002 * Math.sin(t * 5.1), a = fr && S_ ? Math.max(0, Math.min(1, C.adsT || 0)) : 0;
    const cy = Math.cos(K.yaw), sy = Math.sin(K.yaw), cp = Math.cos(K.pitch), sp = Math.sin(K.pitch), cF = [cy * cp, sy * cp, sp], cR = [-sy, cy, 0], cU = [-sp * cy, -sp * sy, cp], W = FROM_EYE.hand, E = [K.x, K.y, K.z];
    const D = [Math.cos(y) * Math.cos(p), Math.sin(y) * Math.cos(p), Math.sin(p)], P = HAND.p, f = S_ && S_.fore || [0.2, 0, -0.1];
    for (let i = 0; i < 3; i++) {
      const hip = E[i] + cF[i] * W[0] - cR[i] * W[1] + cU[i] * W[2], on = a > 0 ? fr.O[i] + fr.F[i] * f[0] + fr.R[i] * (f[1] - 0.022) + fr.U[i] * (f[2] + 0.014) : 0;
      P[i] = hip + (on - hip) * a; if (a > 0) D[i] += (fr.F[i] - D[i]) * a; HAND.w[i] = P[i] - (fr ? fr.U[i] : cU[i]) * 0.04;
    }
    /* (Small things in the hand) coming up out of his pocket, or going down into it, it is in the hand that has it: on the act's own stroke (hands.ts), the other end of which is
       this place. It hangs nose down at the pocket, and levels as it rises */
    const hp = u.hands && C.hp && C.hp.act === 'lamp' && I.POV.handAt ? C.hp : null;
    if (hp) {
      const Q = [P[0], P[1], P[2]], q = I.POV.handAt(u, hp, 'L', { grip: Q, guard: Q, side: Q, sideL: Q }), s0 = hp.t1 > hp.t0 ? Math.max(0, Math.min(1, (hp.t - hp.t0) / (hp.t1 - hp.t0))) : 1;
      const s = hp.ph === 'up' ? s0 : hp.ph === 'down' ? 1 - s0 : 0, k = s * s * (3 - 2 * s);
      if (q) for (let i = 0; i < 3; i++) { HAND.w[i] += q[i] - P[i]; P[i] = q[i]; D[i] = D[i] * k + (i < 2 ? cF[i] * 0.3 : -1) * (1 - k); }
    }
    frame(D, fr ? fr.U : cU); const F = FR.F, O = FR.O; for (let i = 0; i < 3; i++) O[i] = P[i] - F[i] * 0.05;
    const H = HAND.fr; for (let i = 0; i < 3; i++) { H.O[i] = O[i]; H.F[i] = F[i]; H.R[i] = FR.R[i]; H.U[i] = FR.U[i]; }
    NG.put('kit:torch', FR, null, null, OWN);
    if (u.torch && u.lamp === 'hand') keep(u, 'hand', O, F, 0.134);
    return HAND;
  };

  /* ---- A MACHINE'S HEADLAMPS ------------------------------------------------------------------------------------------------- */
  const HEADS = new Map          (), TAILS = new Map          ();
  GL.lampsLit = ()          => LD.on && !!(S.beamModel && S.beamModel.on);        // (the light of a lit glass is gl-world.ts lampFaces': no glow painted over it)
  function glasses(M               , v     , T     , a        , g        , x        , y        , z        )       {
    let r = M.get(v.id); if (!r) M.set(v.id, r = { frame: 0, L: null, R: null, ca: 1, sa: 0, p: 0, r: 0 });
    const P = GL.vk.P, F = P(T, a, g, x + 1, y, z), W = P(T, a, g, x, y + 1, z), G = 180 / Math.PI; r.frame = I.frame;
    r.R = P(T, a, g, x, y, z); r.L = P(T, a, g, x, -y, z);
    const fx = F[0] - r.R[0], fy = F[1] - r.R[1], h = Math.hypot(fx, fy) || 1; r.ca = fx / h; r.sa = fy / h; r.p = Math.atan2(F[2] - r.R[2], h) * G; r.r = Math.asin(Math.max(-1, Math.min(1, W[2] - r.R[2]))) * G;
  }
  const lately = (r     )      => r && I.frame - r.frame <= 2 ? r : null;
  GL.headGlass = (T     , a        , g        , x        , y        , z        )       => { const v = GL.veh; if (v && v.lamps) glasses(HEADS, v, T, a, g, x, y, z); };
  GL.headAt = (v     )      => lately(v && HEADS.get(v.id));
  /* (Borrowed light 7.425) and the lamps behind (traffic.ts v.rear) */
  GL.tailGlass = (T     , a        , g        , x        , y        , z        )       => { const v = GL.veh; if (v && v.rear) glasses(TAILS, v, T, a, g, x, y, z); };
  GL.tailAt = (v     )      => lately(v && TAILS.get(v.id));
  GL.tailPaint = (v     )         => v.rear && !(GL.lampsLit() && I.POV.on) ? v.rear : 0;

  /* ---- where a lit lamp's light starts -------------------------------------------------------------------------------------- */
  const OUT = { x: 0, y: 0, z: 0, dx: 1, dy: 0, dz: 0 };
  /* his lamps from his eye, seen through it (m: ahead, left, up): over it, on his chest, and in his left hand (its palm) */
  const FROM_EYE      = { head: [0.09, 0, 0.085], angle: [0.17, 0.085, -0.34], hand: [0.4, 0.17, -0.17] };
  GL.lampLens = function (b     )      {
    const u = b.who, id = b.down ? b.down.on ? b.down.who : null : b.id; if (id == null) return null;
    const P = I.POV, W = FROM_EYE[b.key];
    if (W && u && P.on && P.target === u && P.hideSelf && P.look && !P.look.shot && !P.look.free && b.key !== 'hand') {
      const K = P.look, body = b.key === 'angle', y = body ? Math.atan2(b.dy, b.dx) : K.yaw, e = body ? Math.asin(Math.max(-1, Math.min(1, b.dz))) : K.pitch - (b.key === 'head' ? 0.03 : 0), c = Math.cos(y), s = Math.sin(y), ce = Math.cos(e), se = Math.sin(e);
      OUT.dx = c * ce; OUT.dy = s * ce; OUT.dz = se; OUT.x = P.eye.x + c * W[0] + s * W[1]; OUT.y = P.eye.y + s * W[0] - c * W[1]; OUT.z = P.eye.z + W[2]; return OUT;
    }
    const r = LENS.get(id); if (!r || r.key !== b.key || I.frame - r.frame > 2) return null;
    OUT.x = r.x; OUT.y = r.y; OUT.z = r.z;
    /* the line as drawn, which goes smoothly between the battle's steps, unless the battle has it looking elsewhere */
    if (b.down || r.dx * b.dx + r.dy * b.dy + r.dz * b.dz > 0.9) { OUT.dx = r.dx; OUT.dy = r.dy; OUT.dz = r.dz; } else { OUT.dx = b.dx; OUT.dy = b.dy; OUT.dz = b.dz; }
    return OUT;
  };

  /* a man drawn again as he was (gl-world.ts farMan) has his lit glass with him: what is kept of it, and where it goes when he has moved
     (from X, Y to x, y, dz higher, turned by c, s about himself) */
  GL.lampKept = (u     )      => { const r = LENS.get(u.id); return r && r.frame === I.frame ? Object.assign({}, r) : null; };
  GL.lampAgain = function (u     , k     , X        , Y        , x        , y        , dz        , c        , s        )       {
    const r = LENS.get(u.id) || {}, px = k.x - X, py = k.y - Y; LENS.set(u.id, r);
    r.frame = I.frame; r.key = k.key; r.x = x + px * c - py * s; r.y = y + px * s + py * c; r.z = k.z + dz; r.dx = k.dx * c - k.dy * s; r.dy = k.dx * s + k.dy * c; r.dz = k.dz;
  };

  /* ---- ON POSTS, BOATS AND THE GROUND --------------------------------------------------------------------------------------- */
  /* a lamp of the battle's on a mount: f(sim, put) (put(key, x, y, z, a, e): its glass's middle, the way it looks), lit or not */
  const MOUNTS        = LD.mounts = [];
  function mount(key        , x        , y        , z        , a        , e        , roll         )       {
    const row = LS.ROWS[key] || root.CinderGunKit && root.CinderGunKit.ROWS[key]; if (!row || GL.api && GL.api.inView && !GL.api.inView(x, y, 3)) return;
    const ce = Math.cos(e); V[0] = Math.cos(a) * ce; V[1] = Math.sin(a) * ce; V[2] = Math.sin(e); frame(V, UP);
    if (roll) { const c = Math.cos(roll), s = Math.sin(roll), U = FR.U, R = FR.R; for (let i = 0; i < 3; i++) { const v = U[i], w = R[i]; U[i] = v * c + w * s; R[i] = w * c - v * s; } }
    LD.stats.mounts++; put(key, x, y, z, null, row.size || 140);
  }
  /* a torch out of a hand that let it go, still burning where it fell */
  MOUNTS.push((sim     ) => { for (const q of sim.lampsDown || []) if (!q.on) mount('kit:torch', q.x - Math.cos(q.a) * 0.132, q.y - Math.sin(q.a) * 0.132, I.hAt(q.x, q.y) + 0.018, q.a, 0); });
  /* the posts' searchlights: a sealed beam on its bracket, at the head of a pole (life.ts: turned as the battle has it turned) */
  MOUNTS.push((sim     ) => {
    const L = sim.life && sim.life.lights && sim.life.lights.search, A = GL.api; if (!L) return;
    for (const s of L) {
      const l = s.l; if (!l) continue; const g = I.hAt(l.x, l.y), z = l.z || g + 4, a = s.now ?? l.yaw ?? 0, e = l.on && S.searchDip && s.now != null ? S.searchDip(sim, s) : -0.3;   // (its z counts the ground's height; out, it hangs its head)
      if (A && A.inView && !A.inView(l.x, l.y, 4)) continue;
      const up = z - g, mast = up > 6, grey = I.col('#5b605c');
      A.seg(l.x, l.y, g, l.x, l.y, z - 0.19, mast ? 0.16 : 0.1, 1, grey, A.SEG_ROUND | A.SEG_SHADED);
      if (mast) {
        /* on a mast it is turned from the ground: a rod in two brackets down to a crank at the sentry's waist, geared six to one */
        const x = l.x + 0.17, c = g + 1.12, w = a * 6, hx = Math.cos(w) * 0.15, hy = Math.sin(w) * 0.15;
        A.seg(x, l.y, c, x, l.y, z - 0.24, 0.026, 1, grey, A.SEG_ROUND | A.SEG_SHADED);
        for (const h of [0.24, up * 0.55, up - 0.24]) A.seg(l.x, l.y, g + Math.max(1.4, h), x, l.y, g + Math.max(1.4, h), 0.045, 1, grey, A.SEG_ROUND | A.SEG_SHADED);
        A.seg(x, l.y, c, x + hx, l.y + hy, c, 0.03, 1, grey, A.SEG_ROUND | A.SEG_SHADED);
        A.seg(x + hx, l.y + hy, c, x + hx, l.y + hy, c - 0.14, 0.034, 1, I.col('#2c2f2d'), A.SEG_ROUND | A.SEG_SHADED);
      }
      mount('kit:post', l.x + Math.cos(a) * 0.056, l.y + Math.sin(a) * 0.056, z, a, e);
      /* the swivel on the pole's head, to the foot of its yoke wherever the lamp is tipped (lamp-shapes.ts kit:post, hang) */
      { const f = -0.056 * Math.cos(e) + 0.137 * Math.sin(e) + 0.056, h = -0.056 * Math.sin(e) - 0.137 * Math.cos(e);
        A.seg(l.x, l.y, z - 0.2, l.x + Math.cos(a) * f, l.y + Math.sin(a) * f, z + h, 0.034, 1, I.col('#6b706b'), A.SEG_ROUND | A.SEG_SHADED); }
    }
  });
  /* the great searchlight on its block, its cable back to its generator (searchlight.ts) */
  MOUNTS.push((sim     ) => {
    const A = GL.api, T = S.searchlightModel; if (!A || !T) return;
    for (const q of sim.searchlights || !sim._searchBegun && T.standing(sim) || []) {
      if (q.gone || A.inView && !A.inView(q.x, q.y, 8)) continue;
      const g = I.hAt(q.x, q.y), z = g + T.z, a = q.a, e = q.broken ? -0.42 : q.on ? q.e : -0.02, c = Math.cos(a), s = Math.sin(a), ce = Math.cos(e), se = Math.sin(e);
      A.seg(q.x, q.y, g - 0.1, q.x, q.y, z - 0.64, 0.98, 1, I.col('#77766e'), A.SEG_ROUND | A.SEG_SHADED); A.seg(q.x, q.y, z - 0.64, q.x, q.y, z - 0.6, 0.7, 1, I.col('#4b514b'), A.SEG_ROUND | A.SEG_SHADED);
      mount('kit:arc', q.x + c * ce * T.ahead, q.y + s * ce * T.ahead, z + se * T.ahead, a, e);
      /* the tips of the carbons, red for a few seconds after */
      if (q.hot > 0.02 && !(q.k > 0.02)) A.seg(q.x + c * 0.05, q.y + s * 0.05, z, q.x + c * 0.09, q.y + s * 0.09, z, 0.02, 1, I.core.packColour('#ff5a1e', 0.3 * Math.pow(q.hot, 6)), A.SEG_GLOW | A.SEG_ROUND | 240);
      const o = q.gen != null ? sim.objects[q.gen] : null; if (!o) continue;
      const n = 6, col = I.col('#1d1e1f'); let x0 = q.x - Math.cos(q.face) * 0.5, y0 = q.y - Math.sin(q.face) * 0.5;
      const x9 = o.x + Math.cos(q.face) * 0.7, y9 = o.y + Math.sin(q.face) * 0.7, ox = -(y9 - y0) * 0.09, oy = (x9 - x0) * 0.09, ax = x0, ay = y0;
      for (let i = 1; i <= n; i++) { const t = i / n, w = Math.sin(t * Math.PI * 2), x = ax + (x9 - ax) * t + ox * w, y = ay + (y9 - ay) * t + oy * w; A.seg(x0, y0, I.hAt(x0, y0) + 0.025, x, y, I.hAt(x, y) + 0.025, 0.035, 1, col, A.SEG_ROUND | A.SEG_SHADED); x0 = x; y0 = y; }
    }
  });
  GL.lampMounts = function ()       {
    const sim = root.sim; if (!LD.on || !sim || !S.beamModel || !S.beamModel.on) return;
    LD.stats.men = lampMen; lampMen = 0; LD.stats.mounts = 0;
    for (const f of MOUNTS) f(sim, mount);
    if ((I.frame & 1023) === 0) for (const [k, r] of LENS) if (I.frame - r.frame > 600) LENS.delete(k);
  };
  /* ---- ON A HULL OR UNDER A NOSE: drawn with it, by whoever draws it ----------------------------------------------------------- */
  const litBy = (id        )      => { const B = root.sim && root.sim._beams; if (B) for (const b of B) if (b.id === id) return b; return null; };
  const KID = { id: '' }, D3 = [0, 0, 0], U3 = [0, 0, 1];
  /* the lamp `key` with its glass at o, looking where the battle has its light, or, dark, along d */
  function fit(id        , key        , o          , d          , up          )       {
    const b = litBy(id), row = LS.ROWS[key]; if (!row) return;
    if (b) { V[0] = b.dx; V[1] = b.dy; V[2] = b.dz; } else { V[0] = d[0]; V[1] = d[1]; V[2] = d[2]; }
    frame(V, up); LD.stats.mounts++; put(key, o[0], o[1], o[2], null, row.size);
    if (b) { KID.id = id; keep(KID, b.key, FR.O, FR.F, 0.004); }
  }
  /* on a truck's ring, beside the gun (gl-vehicles.ts ringGun: o the gun as it is laid, in the hull's axes) */
  LD.truck = function (t     , T     , yaw        , g        , live     , o     )       {
    const LM = S.lampMountModel, q = LM && LM.on && LM.spot[t.vehicleClass], K = GL.vk; if (!LD.on || !q || !q.ring || !K) return;
    const at = (s        , r        , u        )           => [o.px + s * o.ax + r * o.rx + u * o.ux, o.py + s * o.ay + r * o.ry + u * o.uy, o.pz + s * o.az + u * o.uz];
    const h = LS.ROWS['kit:spot'].hang, s = q.at[0], r = q.at[1], u = q.at[2], c = at(s, r, u), e = at(s + 1, r, u), O = K.P(T, yaw, g, c[0], c[1], c[2]), E = K.P(T, yaw, g, e[0], e[1], e[2]);
    /* its bracket, from the gun's cradle out to its yoke's foot */
    const f = at(s + h[0] / 1000, r, u + h[2] / 1000), k = at(0.02, 0, -0.1), P0 = K.toWorld(T, k[0], k[1], yaw), P1 = K.toWorld(T, f[0], f[1], yaw);
    K.seg(P0[0], P0[1], g + k[2], P1[0], P1[1], g + f[2], 0.028, 1, I.col(live ? '#262a28' : '#2f3331'), K.SEG_SHADED);
    for (let i = 0; i < 3; i++) D3[i] = E[i] - O[i];
    if (live) fit('s' + t.id, 'kit:spot', O, D3, UP);
  };
  /* on a police car's pillar */
  LD.pillar = function (t     , T     , yaw        , g        , live     )       {
    const LM = S.lampMountModel, q = LM && LM.on && LM.spot[t.vehicleClass], K = GL.vk; if (!LD.on || !live || !q || q.ring || !K) return;
    const id = 's' + t.id, b = litBy(id), x = q.at[0], y = q.at[1], z = q.at[2], O = K.P(T, yaw, g, x, y, z), E = K.P(T, yaw, g, x + 1, y, z - 0.05); for (let i = 0; i < 3; i++) D3[i] = E[i] - O[i];
    /* it tips and turns about the neck under its middle, 27 mm behind its glass */
    O[0] += (b ? b.dx : D3[0]) * 0.027; O[1] += (b ? b.dy : D3[1]) * 0.027; O[2] += (b ? b.dz : D3[2]) * 0.027;
    fit(id, 'kit:pillar', O, D3, UP);
    /* its shaft, in through the pillar to the handle by his left hand */
    const N = K.toWorld(T, x, y, yaw), S0 = K.toWorld(T, x - 0.18, y + 0.12, yaw), S1 = K.toWorld(T, x - 0.4, y + 0.27, yaw), c = I.col('#3a3e40');
    K.seg(N[0], N[1], g + z - 0.108, S0[0], S0[1], g + z - 0.1, 0.02, 1, c, K.SEG_SHADED | 1); K.seg(S0[0], S0[1], g + z - 0.1, S1[0], S1[1], g + z - 0.12, 0.02, 1, c, K.SEG_SHADED | 1);
    K.seg(S1[0], S1[1], g + z - 0.17, S1[0], S1[1], g + z - 0.08, 0.03, 1, I.col('#1c1e1f'), K.SEG_SHADED);
  };
  /* under an aircraft's nose: X its own frame to the world (river-fx.ts). Its base stands on the belly's skin as that is drawn */
  const SEAT = new Map                  ();
  const seat = (kind        , n          )           => {
    let q = SEAT.get(kind); if (q) return q;
    const F = root.CinderRiverFX, H = F && F.hullOf ? F.hullOf(kind) : null, g = LS.ROWS['kit:heli'].hang, s = H ? H.secAt(n[0] + g[0] / 1000) : null;
    q = s ? [n[0], 0, s[2] - g[2] / 1000 + 0.03] : n; SEAT.set(kind, q); return q;
  };
  LD.nose = function (h     , X     )       {
    const LM = S.lampMountModel, m = LM && LM.on && h.type.role === 'transport' ? LM.nose(h.type) : null; if (!LD.on || !m || h.state === 'DOWN') return;
    const n = seat(h.kind, m);
    const O = X(n), E = X([n[0] + 1, n[1], n[2] - 0.45]), Q = X([n[0], n[1], n[2] + 1]); for (let i = 0; i < 3; i++) { D3[i] = E[i] - O[i]; U3[i] = Q[i] - O[i]; }
    fit('h' + h.id, 'kit:heli', O, D3, U3);
  };
  LD.mount = mount; LD.lens = LENS;
})(typeof window !== 'undefined' ? window : globalThis);
