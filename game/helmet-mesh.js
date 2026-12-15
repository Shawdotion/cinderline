/* GENERATED from src/helmet-mesh.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Helmets 7.265: A HELMET DRAWN AS IT IS. Browser only; drawing only.

   head-style-toynose.ts asks for it (HM.helmetBuild) when the man has a helmet on and the battle's record of it (helmets.ts
   S.helmetOf); the shape is built once for each kind of helmet and kept with the head's shape, then placed and coloured per
   man. Everything is in his head's frame (x along his gaze, y to his left, z up, metres, from the middle of his head), and
   every point on the shell is the record's own (S.helmetModel.shellOf(type, k).at): the drawn helmet is the one a round
   meets and a roof must clear.

     THE SHELL     sampled along its own profile round him: from the crown over the dome to its equator, down the skirt to
                   the rim, in rows evenly spaced along that line in every column, so the cut is drawn where it is cut (a
                   high-cut's notch over the ear, a Stahlhelm's flared skirt, a full cut's lip over the brow)
     THE EDGE      round the rim, its rubber edging (a bead a little proud of the shell), a steel shell's rolled edge, or the
                   cover turned over it; under it the inside of the shell, dark, a little way up
     THE COVER     the army's pattern on the shell (the triangles' own metres, as before) and its seams over the crown,
                   front to back and side to side
     ITS FITTINGS  each laid on the shell where it sits (patch: a panel standing off the shell, with its edges; strip: a
                   band along a line on it): the goggles' shroud and its receiver; the goggles on their arm, down over his
                   eyes or swung up over his brow; the battery case behind; the rails along the cut, a light and a strobe;
                   the loop panel on the crown; bungee retention; the elastic band and its luminous tabs; ballistic goggles
                   on their strap; a lamp on its strap; the valley band; a net; the chin strap from inside the rim down his
                   cheeks to his chin, four points or two, or hanging loose
   Returns the test for the head under it (a point of his head the shell covers is not drawn).

   o.lod 'mid' draws half the columns (a man a few pixels across does not need forty). */
(function (root     ) {
  'use strict';
  const HM = root.CinderHeadMesh; if (!HM) return;
  const model = () => root.CinderSim && root.CinderSim.Simulation && root.CinderSim.Simulation.helmetModel;

  HM.helmetBuild = function (T       , H     , X     ) {
    const M = model(); if (!M || !H) return null;
    const G = M.shellOf(H.type, H.k), ty = G.T, C = X.C, S = X.S;
    const { tri, sheet, block, add, sub, mul, cross, unit, TAU } = X;
    /* how near he is: 'near' every curve and fitting, 'mid' half the curves, 'far' (a head under twenty pixels) the shell,
       its edge and its bands alone */
    const lod = X.lod === 'mid' ? 1 : X.lod === 'far' ? 2 : 0, near = lod === 0, far = lod === 2, NC = [44, 22, 14][lod], NR = [14, 8, 6][lod];
    const PI = Math.PI;
    const cover = H.finish === 'cover', steel = ty.mat === 'steel';
    const shellCol = C.G1, edgeCol = cover ? C.G2 : steel ? C.G2 : C.TRIM;

    /* ---- the shell, along its profile ---- */
    /* the profile at azimuth phi: the dome from the crown (psi 0) to where it meets the rim or its equator, then the skirt to
       the rim; a point a fraction s of the way along it */
    function profile(phi        ) {
      const zr = G.rim(phi), e = G.rE(phi), az = G.az;
      const psiEnd = zr >= G.zEq ? Math.acos(Math.min(1, (zr - G.zEq) / az)) : PI / 2;
      const N = 16, cum = [0];
      for (let i = 1; i <= N; i++) { const a = psiEnd * (i - .5) / N; cum.push(cum[i - 1] + Math.hypot(e * Math.cos(a), az * Math.sin(a)) * psiEnd / N); }
      const Ld = cum[N], zs = zr < G.zEq ? G.zEq - zr : 0, Ls = zs > 0 ? Math.hypot(zs, G.r(phi, zr) - e) : 0, L = Ld + Ls;
      return (s        ) => {
        const w = s * L;
        if (w <= Ld || Ls === 0) {
          let i = 1; while (i < N && cum[i] < w) i++;
          const a = psiEnd * ((i - 1) + (w - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1)) / N;
          const z = G.zEq + az * Math.cos(a), rr = e * Math.sin(a);
          return [G.cx + rr * Math.cos(phi), rr * Math.sin(phi), z];
        }
        const z = G.zEq - (w - Ld) / Ls * zs;
        return G.at(phi, z);
      };
    }
    const phis = Array.from({ length: NC }, (_, i) => TAU * i / NC), prof = phis.map(profile);
    const rows        = [];
    for (let j = 0; j <= NR; j++) rows.push(prof.map((f) => f(j / NR)));
    /* the edge: a bead round the rim (rubber edging, a rolled steel edge, the cover turned over it), from outside the shell,
       under it, to its inside, and the inside up a little way */
    const out = (phi        ) => [Math.cos(phi), Math.sin(phi), 0];
    const rimP = phis.map((phi) => G.at(phi, G.rim(phi)));
    const re = ty.edge === 'trim' ? G.t / 2 + (ty.rT || .0045) * .55 : G.t / 2 + (ty.rT || .0025) * .35;
    const bead = (a        ) => phis.map((phi, i) => { const n = out(phi), c = sub(rimP[i], mul(n, G.t / 2)); return add(c, add(mul(n, re * Math.cos(a)), [0, 0, -re * Math.sin(a)])); });
    const inner = (dz        ) => phis.map((phi) => G.at(phi, G.rim(phi) + dz, -G.t));
    sheet(T, rows, shellCol, true, [G.cx, 0, G.zEq - .05]);
    sheet(T, [rows[NR], bead(0), bead(PI / 3), bead(2 * PI / 3), bead(PI)], edgeCol, true, [G.cx, 0, G.zEq - .05]);
    /* ((The face 7.365) a flight helmet is open in front down to his cheeks, and an eye in front of him sees into it past his
       temples: its lining goes on up the inside, dark, where the shell's own back had shown in its paint) */
    const innerTo = (dz        ) => phis.map((phi) => G.at(phi, Math.min(G.rim(phi) + dz, Math.max(G.rim(phi) + .03, .08)), -G.t));
    if (!far) sheet(T, H.type === 'flight' ? [bead(PI), inner(.006), inner(.03), innerTo(.07), innerTo(.115)] : [bead(PI), inner(.006), inner(.022)], C.INSIDE, true, [G.cx, 0, G.zEq + .2]);

    /* ---- laying things on it ---- */
    /* the outward normal of the shell at (phi, z) */
    const nrm = (phi        , z        ) => {
      const p = G.at(phi, z), a = G.at(phi + .01, z), b = G.at(phi, z + .002), n = unit(cross(sub(a, p), sub(b, p)));
      return n[0] * Math.cos(phi) + n[1] * Math.sin(phi) < 0 ? mul(n, -1) : n;
    };
    const onS = (phi        , z        , off        ) => add(G.at(phi, z), mul(nrm(phi, z), off));
    /* a panel on the shell: azimuths a0 to a1, heights z0(phi) to z1(phi), standing `off` off it, with its four edges down
       to the shell (n by m cells) */
    function patch(a0        , a1        , z0     , z1     , off        , col        , n = 6, m = 3) {
      n = Math.max(2, Math.round(n / (1 + lod))); m = Math.max(1, Math.round(m / (1 + lod)));
      const Z0 = typeof z0 === 'function' ? z0 : () => z0, Z1 = typeof z1 === 'function' ? z1 : () => z1;
      const grid = (o        ) => { const R = []; for (let j = 0; j <= m; j++) { const r = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, z = Z0(a) + (Z1(a) - Z0(a)) * j / m; r.push(onS(a, z, o)); } R.push(r); } return R; };
      const top = grid(off), base = grid(.0005);
      sheet(T, top, col, false, [G.cx, 0, 0]);
      const ring = (R       ) => [...R[0], ...R.slice(1, -1).map((r) => r[r.length - 1]), ...R[R.length - 1].slice().reverse(), ...R.slice(1, -1).reverse().map((r) => r[0])];
      sheet(T, [ring(base), ring(top)], col, true, [G.cx, 0, 0]);
    }
    /* a band right round it, z(phi) its foot, w wide, `off` proud, its edges rolled down onto the shell */
    function band(z     , w        , off        , col        , from = -PI, to = PI) {
      const n = Math.max(8, Math.round(NC * (to - from) / TAU)), closed = to - from >= TAU - 1e-6;
      const ring = (dz        , o        ) => { const r = []; for (let i = 0; i < (closed ? n : n + 1); i++) { const a = from + (to - from) * i / n; r.push(onS(a, z(a) + dz, o)); } return r; };
      sheet(T, [ring(0, .0005), ring(.002, off), ring(w - .002, off), ring(w, .0005)], col, closed, [G.cx, 0, 0]);
    }
    /* a strip along a line of points (each with the way out there), w wide */
    function strip(pts            , outs            , w        , col        ) {
      const L        = [], R        = [];
      for (let i = 0; i < pts.length; i++) {
        const t = unit(sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)])), s = unit(cross(outs[i], t));
        L.push(add(pts[i], mul(s, w / 2))); R.push(add(pts[i], mul(s, -w / 2)));
      }
      sheet(T, [L, R], col, false, [G.cx, 0, 0]);
    }
    /* a cylinder from a to b, radius r, its ends closed */
    function cyl(a          , b          , r        , col        , n = 10) {
      const ax = unit(sub(b, a)), u0 = unit(cross(ax, Math.abs(ax[2]) < .9 ? [0, 0, 1] : [1, 0, 0])), v0 = cross(ax, u0);
      const ringAt = (p          , rr        ) => Array.from({ length: n }, (_, i) => { const q = TAU * i / n; return add(p, add(mul(u0, rr * Math.cos(q)), mul(v0, rr * Math.sin(q)))); });
      sheet(T, [ringAt(a, 0), ringAt(a, r), ringAt(b, r), ringAt(b, 0)], col, true, mul(add(a, b), .5));
    }
    const zr0 = G.rim(0), zb0 = G.rim(PI);

    /* ---- the cover's seams: front to back and side to side over the crown ---- */
    if (cover && near) for (const phi of [0, PI / 2]) {
      const pts             = [], outs             = [];
      for (let j = 0; j <= 16; j++) { const s = -1 + 2 * j / 16, ph = s < 0 ? phi + PI : phi, f = profile(ph)(Math.abs(s) * .97); const z = f[2]; pts.push(add(f, mul(nrm(ph, Math.min(z, G.top - .004)), .0012))); outs.push(nrm(ph, Math.min(z, G.top - .004))); }
      strip(pts, outs, .004, C.G2);
    }
    /* ---- an elastic band round it, its luminous tabs at the back ---- */
    const bandZ = (a        ) => Math.max(G.zEq + .02, G.rim(a) + .016);
    if (H.att.band && !far) {
      band(bandZ, .024, .0032, C.STRAP);
      if (H.att.cateyes) for (const s of [-1, 1]) patch(PI + s * .2 - .06, PI + s * .2 + .06, (a        ) => bandZ(a) + .006, (a        ) => bandZ(a) + .018, .0048, C.GLOW, 2, 1);
    }
    /* ---- the valley band: ochre tape round it, a finger over the rim ---- */
    if (H.att.valley || X.tape) band((a        ) => G.rim(a) + .012, .02, .0022, C.BAND);
    /* ---- ballistic goggles on their strap, the lenses up on the front ---- */
    if (H.att.goggles) {
      const gz = (a        ) => Math.max(G.rim(a) + .026, Math.min(G.zEq + .045, G.rim(a) + .05));
      if (!far) band(gz, .02, .0035, C.STRAP);
      patch(-.62, .62, zr0 + .024, zr0 + .07, .012, C.METAL, 10, 3);
      for (const s of [-1, 1]) patch(s > 0 ? .06 : -.56, s > 0 ? .56 : -.06, zr0 + .03, zr0 + .064, .0135, C.LENS, 6, 2);
    }
    /* ---- a miner's lamp on its strap ---- */
    if (H.att.lamp && !far) {
      band((a        ) => G.rim(a) + .02, .022, .003, C.STRAP);
      const c0 = onS(0, zr0 + .032, .02), n0 = nrm(0, zr0 + .032);
      block(T, c0, [0, .022, 0], [0, 0, .016], mul(n0, .016), C.METAL);
      cyl(add(c0, mul(n0, .014)), add(c0, mul(n0, .02)), .011, C.GLOW, 10);
    }
    /* ---- a net over it, tied under the rim ---- */
    if (H.att.net && near) {
      for (let i = 0; i < 10; i++) { const ph = TAU * i / 10, f = profile(ph), pts             = [], outs             = []; for (let j = 1; j <= 10; j++) { const p = f(j / 10 * .98); pts.push(add(p, mul(nrm(ph, Math.min(p[2], G.top - .004)), .003))); outs.push(nrm(ph, Math.min(p[2], G.top - .004))); } strip(pts, outs, .0028, C.STRAP); }
      for (const t of [.35, .6, .85]) band((a        ) => profile(a)(t)[2], .003, .003, C.STRAP);
    }
    /* ---- the rails along the cut, a light on the right one ---- */
    const railZ = (a        ) => G.rim(a) + .012;
    if (H.att.rails && !far) for (const s of [-1, 1]) {
      const a0 = s * .92, a1 = s * 2.22;
      patch(Math.min(a0, a1), Math.max(a0, a1), (a        ) => railZ(a) - .006, (a        ) => railZ(a) + .008, .0085, C.METAL, near ? 12 : 6, 1);
    }
    if (H.att.light && !far) { const a = -1.12, p = onS(a, railZ(a) + .001, .02), fwd = [1, 0, 0]; block(T, sub(p, mul(nrm(a, railZ(a)), .008)), [.012, 0, 0], [0, .005, 0], [0, 0, .007], C.METAL); cyl(sub(p, mul(fwd, .035)), add(p, mul(fwd, .035)), .0105, C.METAL, 10); cyl(add(p, mul(fwd, .035)), add(p, mul(fwd, .039)), .0115, C.LENS, 10); }
    if (H.att.strobe && !far) { const p = onS(PI, G.top - .03, .008), n = nrm(PI, G.top - .03); block(T, add(p, mul(n, .006)), [.014, 0, 0], [0, .014, 0], mul(n, .007), C.METAL); }
    /* ---- the loop panel on the crown ---- */
    /* a panel on the crown, laid on the dome as seen from above: a rounded oblong `xs` along his gaze and `ys` across, its
       middle `x0` along, `off` proud, its edge down to the shell */
    const domeZ = (x        , y        ) => { const ph = Math.atan2(y, x - G.cx), q = Math.hypot(x - G.cx, y) / G.rE(ph); return G.zEq + G.az * Math.sqrt(Math.max(0, 1 - q * q)); };
    const domeN = (x        , y        ) => { const h = .002, gx = (domeZ(x + h, y) - domeZ(x - h, y)) / (2 * h), gy = (domeZ(x, y + h) - domeZ(x, y - h)) / (2 * h); return unit([-gx, -gy, 1]); };
    function crown(xs        , ys        , x0        , off        , col        ) {
      const n = near ? 20 : 10, P4 = (a        , t        , o        ) => { const c = Math.cos(a), s = Math.sin(a), x = x0 + xs * t * Math.sign(c) * Math.pow(Math.abs(c), .5), y = ys * t * Math.sign(s) * Math.pow(Math.abs(s), .5); return add([x, y, domeZ(x, y)], mul(domeN(x, y), o)); };
      const ring = (t        , o        ) => Array.from({ length: n }, (_, i) => P4(TAU * i / n, t, o));
      sheet(T, [ring(0, off), ring(.5, off), ring(.88, off), ring(1, off * .6), ring(1, .0004)], col, true, [x0, 0, G.zEq]);
    }
    if (H.att.velcro && !far) { crown(.06, .042, G.cx - .004, .0022, C.PATCH); if (!H.att.counter) patch(PI - .3, PI + .3, zb0 + .035, zb0 + .075, .0022, C.PATCH, 6, 2); }
    /* ---- the battery case behind, the goggles' counterweight ---- */
    if (H.att.counter && !far) { patch(PI - .34, PI + .34, zb0 + .014, zb0 + .066, .024, C.G2, 6, 2); patch(PI - .3, PI + .3, zb0 + .052, zb0 + .058, .0255, C.STRAP, 6, 1); }
    /* ---- the goggles' shroud and receiver on the front ---- */
    if (H.att.shroud && !far) {
      patch(-.22, .22, zr0 + .004, (a        ) => zr0 + .044 - .03 * (a / .22) ** 2, .0035, C.METAL, 8, 2);
      const rc = onS(0, zr0 + .018, .011), n = nrm(0, zr0 + .018);
      block(T, rc, [0, .01, 0], [0, 0, .009], mul(n, .0065), C.METAL);
      if (H.att.bungee) for (const s of [-1, 1]) {
        const a = onS(s * .25, zr0 + .04, .007), b = onS(s * .95, railZ(s * .95) + .002, .011), pts             = [], outs             = [];
        for (let i = 0; i <= 6; i++) { const t = i / 6, ph = s * (.25 + .7 * t), z = (zr0 + .04) * (1 - t) + (railZ(s * .95) + .002) * t; pts.push(onS(ph, z, .007 + .004 * t)); outs.push(nrm(ph, z)); }
        void a; void b; strip(pts, outs, .004, C.STRAP);
      }
      /* the goggles on their arm (helmets.ts: a man with them on his mount; by day they are in his pouch): down, the tubes in
         front of his eyes, the arm from the receiver to their bridge; up, the arm and the goggles swung about the receiver
         over his brow */
      if (H.device && X.dev !== '-') {
        const piv = add(rc, mul(n, .014)), up = X.dev === 'up', ca = Math.cos(2.15), sa = Math.sin(2.15);
        const turn = (p          ) => { if (!up) return p; const x = p[0] - piv[0], z = p[2] - piv[2]; return [piv[0] + x * ca - z * sa, p[1], piv[2] + x * sa + z * ca]; };
        const eyeZ = -.012, eyeX = S.Lend * Math.cos(S.e) + .012;
        const arm0 = piv, arm1 = [eyeX + .02, 0, eyeZ + .03];
        const A = turn(arm0), Bp = turn(arm1);
        cyl(A, Bp, .008, C.METAL, 8);
        const tubes = H.device === 'quad' ? [[-.052, .2], [-.018, 0], [.018, 0], [.052, -.2]] : H.device === 'bino' ? [[-.031, 0], [.031, 0]] : [[-.031, 0]];
        for (const [y, splay] of tubes) {
          const e0 = [eyeX, y, eyeZ], d = [Math.cos(splay          ), Math.sin(splay          ), 0], len = H.device === 'quad' ? .08 : H.device === 'bino' ? .085 : .095;
          cyl(turn(e0), turn(add(e0, mul(d, len))), H.device === 'quad' ? .0145 : .018, C.METAL, 10);
          cyl(turn(add(e0, mul(d, len - .012))), turn(add(e0, mul(d, len + .004))), H.device === 'quad' ? .0165 : .021, C.LENS, 10);
        }
        if (tubes.length > 1) cyl(turn([eyeX + .03, tubes[0][0]          , eyeZ + .012]), turn([eyeX + .03, tubes[tubes.length - 1][0]          , eyeZ + .012]), .009, C.METAL, 8);
        cyl(Bp, turn([eyeX + .03, 0, eyeZ + .014]), .007, C.METAL, 8);
      }
    }
    /* ---- a flight helmet's visor housing over the brow, its boom microphone round from his left to his mouth ---- */
    /* (The face 7.365) an airman's kit as it is (flight-kit.ts): the housing his visor slides into, the lens down or up, a
       jet pilot's mask and hose, a helicopter crew's boom; what of his face they hide is not drawn under them */
    let kitHides      = null;
    if (H.type === 'flight' && HM.flightKit) kitHides = HM.flightKit(T, H, X, { G, cyl, onS, strip });
    else if (H.att.visor && !far) { patch(-.62, .62, zr0 + .006, (a        ) => zr0 + .062 - .03 * (a / .62) ** 2, .011, C.G2, 12, 3); patch(-.5, .5, zr0 + .008, zr0 + .016, .012, C.METAL, 8, 1); }
    if (H.att.boom && !far && !(H.type === 'flight' && HM.flightKit)) { const s0 = G.at(PI / 2 + .15, G.rim(PI / 2 + .15) + .02, .004), m0 = [S.Lend * Math.cos(S.e) - .01, .028, -.062]; cyl(s0, [m0[0] - .05, .07, -.05], .004, C.METAL, 6); cyl([m0[0] - .05, .07, -.05], m0, .004, C.METAL, 6); cyl(m0, add(m0, [.012, -.012, 0]), .009, C.METAL, 8); }
    /* ---- the chin strap: from inside the rim down his cheeks to his chin ---- */
    const head = (p          , off        ) => S.onHead(p, off);
    /* (The face 7.365) on a man's head the strap's cup is under his chin (head-human.ts's own landmark), not the snout's foot */
    const MKH = S.human ? S.human.MARK : null;
    const chin = MKH ? [MKH.menton[0] - .012, 0, MKH.menton[2] - .0025] : S.axial(S.Lend - S.rc * .8, S.ws - .004, PI), chinN = MKH ? [0, 0, -1] : unit(sub(chin, S.axial(S.Lend - S.rc * .8, 0, 0)));
    const strapPath = (from          , to          , k        , off        ) => { const pts             = [], outs             = []; for (let i = 0; i <= k; i++) { const t = i / k, q = add(mul(from, 1 - t), mul(to, t)); const p = head(q, off); pts.push(p); outs.push(unit(sub(p, X.B0))); } return { pts, outs }; };
    const inRim = (phi        ) => G.at(phi, G.rim(phi) + .004, -G.t - .002);
    if (far) { /* far off, no strap */ }
    else if (H.chin === '4pt' || H.chin === '2pt') {
      for (const s of [-1, 1]) {
        const J = [-.004, s * .085, -.072];
        const legs = H.chin === '4pt' ? [s * 1.12, s * 2.2] : [s * PI / 2];
        for (const a of legs) { const r = inRim(a), pa = strapPath(r, J, 5, .0035); strip(pa.pts, pa.outs, H.chin === '4pt' ? .012 : .016, C.STRAP); }
        const pc = strapPath(J, chin, 6, .0035); strip(pc.pts, pc.outs, H.chin === '4pt' ? .014 : .016, C.STRAP);
        if (H.chin === '4pt') block(T, head(J, .006), [.008, 0, 0], [0, .004, 0], [0, 0, .008], C.METAL);
      }
      { const along = unit(S.Df), side = [0, 1, 0]; block(T, add(chin, mul(chinN, .004)), mul(along, .016), mul(side, .02), mul(chinN, .004), C.STRAP); }
    } else if (H.chin === 'hang') {
      /* left undone, as a 1944 infantryman's often was: hanging from his helmet's sides, a buckle at one end */
      for (const s of [-1, 1]) { const r = G.at(s * PI / 2, G.rim(s * PI / 2), -.002), pts = [r, add(r, [-.012, s * .006, -.045]), add(r, [-.03, s * .01, -.09])], outs = pts.map(() => [0, s, 0]);
        strip(pts, outs, .016, C.STRAP); if (s > 0) block(T, pts[2], [.008, 0, 0], [0, .003, 0], [0, 0, .011], C.METAL); }
    }

    /* ---- the head under it: a point of his head the shell covers (with its pads between) is not drawn ---- */
    return (p          ) => { if (kitHides && kitHides(p)) return true; const phi = Math.atan2(p[1], p[0] - G.cx); return p[2] > G.rim(phi) + .012 && p[2] < G.top; };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
