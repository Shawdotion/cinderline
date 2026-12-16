/* GENERATED from src/flight-kit.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* An airman's kit on his flight helmet (The face 7.365). Browser and node; drawing only.

   helmet-mesh.ts builds the shell of a flight helmet from the battle's record of it (helmets.ts: a smooth round shell low
   over the ears) and asks here for what is on it. It had been two panels over the brow and three rods for a microphone;
   the camera on a pilot's panel showed a pudding basin. Now, in his head's frame (x along his gaze, y to his right as the
   battle's frames have it, x forward and y starboard, z up, metres from the middle of his head), fitted to the shell's own
   surface and to his face (head-human.ts):

     THE HOUSING   the fairing over his forehead that his visor slides up into: a smooth blister on the shell from the brow's
                   edge up, tapering round to the pivots at his temples, its lock knob on the track down its middle, and a
                   stripe down it in his flight's colour
     THE VISOR     one lens from temple to temple, a bubble standing off his face, cut up over the nose so it sits on his
                   mask: down over his eyes (H's lens 'down'), or up in the housing with its lower edge showing under it.
                   Its glass is the drawing's (the finish the head's style gives the VISOR colour: dark, or gold)
     THE MASK      a jet's pilot's (att.mask): the soft face piece sealed on his face from the bridge of his nose to under
                   his chin, narrow at the top, the hard shell on its front with the valve in it, the hose from under it
                   down to his chest, and a strap on either side back to its receiver on the shell
     THE BOOM      a helicopter's crew's (att.boom): the microphone on its boom round from his ear to his lips

   (The face 7.365, the Toy Nose kept 2026-12-15) ON THE TOY NOSE (head-style-toynose.ts: no man's face, a snout standing
   out of the ball, its shape the game's own and left as it is) the same kit is fitted to the snout as real kit is fitted to
   a face. The mask's soft piece seals on the ball round the snout's root and, as a real one seals across the bridge of the
   nose, across the snout's top just in front of the visor; its hard shell wraps the snout 8 mm clear over its top and
   1.2 cm under it, with the valve on its front, so the snout is inside it and hidden by it. The visor comes down to the
   mask's top, or with no mask to 4 mm above the snout, and where either stands higher than the lens reaches, that part of
   the lens stays up in the housing. The boom's microphone is under the snout where a mouth would be, on his left (-y),
   and the eastern mask's hose leaves it on his left, as its record has it. On a man's head both are still drawn at +y,
   his right, as they always have been.

   Returns the test for what of his face the mask and a lowered visor hide (not drawn under them).
   EST: shapes from the published outlines of the patterns as remembered (a housing-type helmet with a single lens; a
   pressure-demand mask with a hard shell and bayonet straps); sizes to fit the battle's head. */
(function (root     ) {
  'use strict';
  const HM = root.CinderHeadMesh; if (!HM) return;
  const PI = Math.PI;

  HM.flightKit = function (T       , H     , X     , U     ) {
    const { sheet, block, add, sub, mul, dot, cross, unit, TAU, C, S, B0 } = X;
    const { G, cyl, onS, strip } = U;
    const lod = X.lod === 'mid' ? 1 : X.lod === 'far' ? 2 : 0, far = lod === 2;
    const att = H.att || {}, down = X.lens === 'down';
    const HU = S.human, MK = HU ? HU.MARK : { mouth: [0.106, 0, -0.07], menton: [0.086, 0, -0.122] };
    const ref = [G.cx, 0, 0];
    /* (The face 7.365, the Toy Nose kept 2026-12-15) the Toy Nose: no man's face here, so the kit is fitted to his snout */
    const TN = !HU;

    /* ---- the housing ---- */
    const EDGE = 1.05;                                                     // how far round it reaches, rad from his front
    const zLow = (phi        ) => Math.max(G.rim(phi) + 0.004, 0.04 - 0.055 * Math.pow(Math.abs(phi) / EDGE, 2.2));
    const zHigh = (phi        ) => 0.098 - 0.06 * (phi / EDGE) ** 2;
    if (att.visor) {
      const nc = [26, 14, 8][lod], vs = far ? [0, 0.3, 0.7, 1] : [0, 0.07, 0.25, 0.55, 0.82, 0.95, 1], offs = far ? [0.0005, 0.012, 0.012, 0.0005] : [0.0005, 0.008, 0.013, 0.0135, 0.011, 0.005, 0.0005];
      const rows = vs.map((v, j) => Array.from({ length: nc + 1 }, (_, i) => {
        const a = -1 + 2 * i / nc, phi = a * EDGE, z = zLow(phi) + (zHigh(phi) - zLow(phi)) * v;
        return onS(phi, z, 0.0005 + (offs[j] - 0.0005) * Math.min(1, 5 * (1 - Math.abs(a))));
      }));
      sheet(T, rows, C.G2, false, ref);
      if (!far) {
        /* the stripe down its middle, the track in it and the lock knob on the track */
        const sr = [0.02, 0.2, 0.5, 0.8, 0.97].map((v) => [-0.115, -0.04, 0.04, 0.115].map((phi) => onS(phi, zLow(phi) + (zHigh(phi) - zLow(phi)) * v, 0.0142 - (v < 0.1 || v > 0.9 ? 0.006 : 0))));
        sheet(T, sr, C.STRIPE, false, ref);
        const k0 = onS(0, 0.064, 0.014), kn = unit(sub(k0, onS(0, 0.064, 0)));
        cyl(k0, add(k0, mul(kn, 0.008)), 0.0085, C.METAL, 10);
        /* the pivots at his temples */
        for (const s of [-1, 1]) { const p = onS(s * 1.12, -0.014, 0.001), n = unit(sub(onS(s * 1.12, -0.014, 0.01), p)); cyl(p, add(p, mul(n, 0.007)), 0.0105, C.TRIM, 10); cyl(add(p, mul(n, 0.007)), add(p, mul(n, 0.0095)), 0.006, C.METAL, 8); }
      }
    }

    /* ---- the visor's lens ---- */
    const AX = G.ax + 0.009, AY = G.ay + 0.006, ZC = -0.004, HH = 0.045, LEND = 1.12;
    const lensAt = (phi        , z        ) => { const c = Math.cos(phi) / AX, s = Math.sin(phi) / AY, r = (1 / Math.sqrt(c * c + s * s)) * (1 - 0.05 * ((z - ZC) / HH) ** 2); return [G.cx + r * Math.cos(phi), r * Math.sin(phi), z]; };
    const lensTop = (phi        ) => Math.min(0.037, zLow(phi) + 0.008);
    const lensBot = (phi        ) => -0.047 + 0.013 * Math.exp(-((phi / 0.16) ** 2));
    /* (The face 7.365, the Toy Nose kept 2026-12-15) the mask on the Toy Nose, worked out before the lens is cut to it */
    const fit = TN ? toyNose() : null;
    let cutAt      = null;
    if (att.visor) {
      const nc = [30, 16, 8][lod], nr = [8, 5, 3][lod];
      if (fit) {
        /* (The face 7.365, the Toy Nose kept 2026-12-15) the lens's lower edge, column by column, clears the highest point
           of the snout (4 mm) or of the mask (2 mm) standing to within that of the lens at its own angle round it and at
           its neighbours' (so the straight edge between two columns clears what lies between them); a column that cannot
           clear it under the lens's top stays up in the housing, and the lens is drawn in the pieces either side */
        const cols           = [], zbs           = [];
        for (let i = 0; i <= nc; i++) {
          const phi = -LEND + 2 * LEND * i / nc, zt = lensTop(phi), z0 = down ? lensBot(phi) : zt - 0.011, zc = fit.clear(phi, 2 * LEND / nc);
          cols.push(phi); zbs.push(zc > zt - 0.002 ? NaN : Math.max(z0, zc));
        }
        for (let i0 = 0; i0 < cols.length;) {
          if (Number.isNaN(zbs[i0])) { i0++; continue; }
          let i1 = i0; while (i1 + 1 < cols.length && !Number.isNaN(zbs[i1 + 1])) i1++;
          if (i1 > i0) {
            const rows = [];
            for (let j = 0; j <= nr; j++) {
              const row = [];
              for (let i = i0; i <= i1; i++) { const zt = lensTop(cols[i]); row.push(lensAt(cols[i], zt + (zbs[i] - zt) * j / nr)); }
              rows.push(row);
            }
            sheet(T, rows, C.VISOR, false, ref);
          }
          i0 = i1 + 1;
        }
        /* where the drawn lens's lower edge is at phi (between its columns), or null where none is drawn */
        cutAt = (phi        ) => { const f = (phi + LEND) / (2 * LEND) * nc, i = Math.floor(f); if (i < 0 || i >= nc) return null; const a = zbs[i], b = zbs[i + 1]; return Number.isNaN(a) || Number.isNaN(b) ? null : a + (b - a) * (f - i); };
      } else {
        const rows = [];
        for (let j = 0; j <= nr; j++) rows.push(Array.from({ length: nc + 1 }, (_, i) => {
          const phi = -LEND + 2 * LEND * i / nc, zt = lensTop(phi), zb = down ? lensBot(phi) : zt - 0.011;
          return lensAt(phi, zt + (zb - zt) * j / nr);
        }));
        sheet(T, rows, C.VISOR, false, ref);
      }
    }

    /* ---- the mask ---- */
    const W0 = 0.046, H0 = 0.047, MZ = -0.074;
    const taper = (s        ) => s > 0 ? 1 - 0.5 * Math.pow(s, 1.6) : 1;
    if (att.mask && fit) fit.draw();
    else if (att.mask) {
      const n = [22, 12, 8][lod];
      const ring = (f                         ) => Array.from({ length: n }, (_, i) => f(TAU * i / n));
      /* its seal on his face: each point where the line from his head's middle through the ring's own point meets his face */
      const seal = ring((q) => S.onHead([0.095, W0 * Math.cos(q) * taper(Math.sin(q)), MZ + H0 * Math.sin(q)], 0.002));
      const oval = (x        , w        , h        , zc        ) => ring((q) => [x, w * Math.cos(q) * taper(Math.sin(q)), zc + h * Math.sin(q)]);
      const soft1 = seal.map((p          ) => [Math.max(p[0] + 0.012, 0.094), p[1] * 0.97, MZ + (p[2] - MZ) * 0.97]);
      const r2 = oval(0.121, 0.037, 0.037, -0.077);
      sheet(T, [seal, soft1, r2], C.MASK, true, [0.06, 0, MZ]);
      sheet(T, [r2, oval(0.123, 0.0385, 0.0385, -0.0775), oval(0.138, 0.029, 0.03, -0.081), oval(0.147, 0.018, 0.019, -0.084), oval(0.1495, 0.0001, 0.0001, -0.084)], C.MASKHARD, true, [0.06, 0, MZ]);
      /* the valve in its front, and the hose from under it down toward his chest, ribbed */
      const side = att.mask === 'east' ? 1 : 0;
      cyl([0.1475, 0, -0.084], [0.1535, 0, -0.084], 0.0122, C.VALVE, far ? 6 : 12);
      const port = side ? [0.118, 0.03, -0.094] : [0.128, 0, -0.108];
      const way = side ? [[0.112, 0.05, -0.118], [0.1, 0.058, -0.155], [0.085, 0.05, -0.2]] : [[0.127, -0.002, -0.128], [0.118, -0.008, -0.162], [0.1, -0.016, -0.205]];
      hose(port, way);
      if (!far) for (const s of [-1, 1]) strap([0.124, s * 0.036, -0.072], s);
    }

    /* ---- the boom microphone ---- */
    if (att.boom && !far && fit) {
      /* (The face 7.365, the Toy Nose kept 2026-12-15) from his left ear round under the snout: the microphone where a
         mouth would be, in front of the ball below the snout's foot and clear of the snout, its end at his middle */
      const foot = S.fillet(1, PI), m0 = add(add(add(foot, mul(S.Df, 0.016)), mul(S.E1, -0.012)), [0, -0.022, 0]);
      const s0 = G.at(-(PI / 2 + 0.15), G.rim(-(PI / 2 + 0.15)) + 0.02, 0.004), el = [m0[0] - 0.05, -0.074, m0[2] + 0.012];
      cyl(s0, el, 0.0035, C.METAL, 6); cyl(el, m0, 0.0035, C.METAL, 6); cyl(m0, add(m0, [0.004, 0.016, 0]), 0.0085, C.VALVE, 10);
    } else if (att.boom && !far) {
      const s0 = G.at(PI / 2 + 0.15, G.rim(PI / 2 + 0.15) + 0.02, 0.004), m0 = [MK.mouth[0] + 0.012, 0.024, MK.mouth[2] - 0.001], el = [m0[0] - 0.05, 0.074, m0[2] + 0.012];
      cyl(s0, el, 0.0035, C.METAL, 6); cyl(el, m0, 0.0035, C.METAL, 6); cyl(m0, add(m0, [0.004, -0.016, 0]), 0.0085, C.VALVE, 10);
    }

    /* ---- what of his face they hide ---- */
    return (p          ) => {
      if (att.mask && fit) { if (fit.covers(p)) return true; }
      else if (att.mask && p[0] > 0.06) { const v = (p[2] - MZ) / H0; if (Math.abs(v) < 0.92 && Math.abs(p[1]) < W0 * Math.sqrt(1 - v * v) * taper(v) * 0.92) return true; }
      if (att.visor && down && p[0] > 0.03) {
        const phi = Math.atan2(p[1], p[0] - G.cx);
        if (fit) {
          /* (The face 7.365, the Toy Nose kept 2026-12-15) only behind the lens as drawn: the snout stands out through its cut */
          const zb = cutAt ? cutAt(phi) : null;
          if (zb != null && Math.abs(phi) < 1.02 && p[2] < lensTop(phi) - 0.004 && p[2] > zb + 0.007 && Math.hypot(p[0] - G.cx, p[1]) < lensR(phi, p[2]) - 0.004) return true;
        } else if (Math.abs(phi) < 1.02 && p[2] < lensTop(phi) - 0.004 && p[2] > lensBot(phi) + 0.007) return true;
      }
      return false;
    };

    /* the hose from its port, ribbed, through the points of its way */
    function hose(port          , way            ) {
      const pts = [port, ...way], ribs = far ? 1 : lod ? 3 : 6;
      for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < ribs; k++) {
        const a = add(mul(pts[i], 1 - k / ribs), mul(pts[i + 1], k / ribs)), b = add(mul(pts[i], 1 - (k + 1) / ribs), mul(pts[i + 1], (k + 1) / ribs));
        cyl(a, b, far ? 0.014 : k % 2 ? 0.0128 : 0.0148, C.HOSE, far ? 5 : 8);
      }
    }
    /* a strap from the hard shell at a back to its receiver on the helmet (side s), the bayonet's bright fitting near the
       receiver */
    function strap(a          , s        ) {
      const rc = onS(s * 1.06, -0.056, 0.004), mid = add(add(mul(a, 0.5), mul(rc, 0.5)), [0, s * 0.012, 0]);
      const outs = [[0, s, 0], [0, s, 0], [0, s, 0]];
      strip([a, mid, rc], outs, 0.017, C.STRAP);
      const rn = unit(sub(onS(s * 1.06, -0.056, 0.02), rc));
      block(T, add(rc, mul(rn, 0.0025)), [0.008, 0, 0], [0, 0, 0.006], mul(rn, 0.0025), C.METAL);
      block(T, add(add(mul(a, 0.2), mul(rc, 0.8)), [0, s * 0.005, 0]), [0.006, 0, 0], [0, 0, 0.0045], [0, s * 0.0018, 0], C.METAL);
    }
    /* the lens's own distance out from the middle of its curve at (phi, z) */
    function lensR(phi        , z        ) { const c = Math.cos(phi) / AX, s = Math.sin(phi) / AY; return (1 / Math.sqrt(c * c + s * s)) * (1 - 0.05 * ((z - ZC) / HH) ** 2); }

    /* (The face 7.365, the Toy Nose kept 2026-12-15) THE KIT ON THE TOY NOSE. Worked in the snout's own frame
       (head-style-toynose.ts head()): t along its axis from the ball's middle (B0), rho out from the axis, psi round it from
       its top (0) toward +y (his right). His head along one meridian psi is one curve, u: -1 to 0 the snout's wall from its
       rounded edge back to the flare, 0 to 1 the flare down onto the ball, past 1 the ball (half a radian of it a unit). */
    function toyNose() {
      const { Df, E1, E2, ws, rc, Lend, t1, rj } = S;
      const local = (p          ) => { const d = sub(p, B0), t = dot(d, Df), q = sub(d, mul(Df, t)); return [t, Math.hypot(q[0], q[1], q[2]), Math.atan2(dot(q, E2), dot(q, E1))]; };
      const surf = (u        , psi        ) => u <= 0 ? S.axial(t1 + Math.min(1, -u) * (Lend - rc - t1), ws, psi) : u <= 1 ? S.fillet(u, psi) : S.ball(S.faceDir(rj + (u - 1) * 0.5, psi), 0);
      const tr = (u        , psi        ) => { const q = local(surf(u, psi)); return [q[0], q[1]]; };
      /* the mask's hard shell: 8 mm out from the snout's wall over its top, 1.2 cm under it, where the helmet's chin strap
         ends in its cup under the snout (helmet-mesh.ts); its front rounding from 1.2 cm past the wall's end to 1.3 cm before
         the snout's end, flatter than a ball (a superellipse, power 2.6), as a real hard shell's front is */
      const TD = Lend - rc + 0.012, TF = Lend + 0.018, NP = 2.6, TH0 = t1 - 0.019;
      const RM = (psi        ) => ws + 0.008 + 0.002 * (1 - Math.cos(psi));
      const front = (t        , psi        ) => t <= TD ? RM(psi) : t >= TF ? 0 : RM(psi) * Math.pow(1 - Math.pow((t - TD) / (TF - TD), NP), 1 / NP);
      /* the seal across his snout's top stands 2 mm in front of the lens, so the lens's lower edge comes down onto the mask's
         top and the mask's top is clear of the helmet's brow; no further forward than the wall's end */
      let tTop = t1 + 0.004;
      while (tTop < Lend - rc) { const p = S.axial(tTop, ws, 0); if (Math.hypot(p[0] - G.cx, p[1]) >= lensR(0, p[2]) + 0.002) break; tTop += 0.0005; }
      tTop = Math.min(tTop, Lend - rc);
      const uTop = -(tTop - t1) / (Lend - rc - t1), U_SIDE = 1.25;
      /* where the seal lies round the snout: over its top in front of the lens, down its flare at the sides onto the ball an
         eighth of a radian past the flare's foot, and so round under it */
      const uSeal = (psi        ) => { const a = Math.abs(Math.atan2(Math.sin(psi), Math.cos(psi))), w = a <= 0.3 ? 0 : a >= 1.5 ? 1 : ((a - 0.3) / 1.2) ** 2 * (3 - 2 * (a - 0.3) / 1.2); return uTop + (U_SIDE - uTop) * w; };
      /* the hard shell's back edge: 1.9 cm behind the foot of the snout's wall, where the flare is 5 mm inside the shell
         over its top, or 6 mm in front of the seal (a smooth greater of the two, so its edge has no kink) */
      const tBack = (psi        ) => { const a = TH0, b = tr(uSeal(psi), psi)[0] + 0.006, k = 0.006; return (a + b + Math.sqrt((a - b) * (a - b) + k * k)) / 2; };
      /* the meridian's parameter at t (the wall and flare: t falls as u rises) */
      const uAt = (t        , psi        ) => { let lo = -1, hi = 1; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (tr(m, psi)[0] > t) lo = m; else hi = m; } return (lo + hi) / 2; };
      /* the soft piece along a meridian: from the seal (1.5 mm off his skin, and the more with fewer points round it, so the
         straight edges between them stay off his skin too) to the hard shell's back, each point off his head along its own
         outward normal by an offset that grows to meet the hard shell */
      const D0 = 0.0015 + 0.06 * (1 - Math.cos(PI / [22, 12, 8][lod]));
      const softAt = (lam        , psi        ) => {
        const us = uSeal(psi), tb = tBack(psi), ub = uAt(tb, psi), u = us + (ub - us) * lam;
        const a = tr(u - 0.002, psi), b = tr(u + 0.002, psi), q = tr(u, psi);
        let nt = b[1] - a[1], nr = -(b[0] - a[0]); const nl = Math.hypot(nt, nr) || 1; nt /= nl; nr /= nl;
        if (nr < 0) { nt = -nt; nr = -nr; }
        const dB = RM(psi) - tr(ub, psi)[1], d = D0 + (dB - D0) * Math.pow(lam, 1.5);
        return [q[0] + nt * d, q[1] + nr * d];
      };
      const at = (tp          , psi        ) => S.axial(tp[0], tp[1], psi);
      /* the hose's way from its port on the hard shell: the western mask's from under it down to his chest, the eastern's
         from its lower left side; each port on the shell's own surface, so nothing of the hose is inside the mask */
      const hoseWay = (() => {
        if (att.mask === 'east') { const q = -(PI / 2 + 0.55), port = S.axial(TH0 + 0.025, RM(q), q); return [port, add(port, [-0.006, -0.018, -0.024]), add(port, [-0.018, -0.026, -0.06]), add(port, [-0.035, -0.02, -0.105])]; }
        const port = S.axial(TD - 0.006, RM(PI), PI); return [port, add(port, [-0.002, -0.002, -0.024]), add(port, [-0.012, -0.008, -0.058]), add(port, [-0.03, -0.016, -0.1])];
      })();
      const LAMS = [0, 0.35, 0.7];
      /* the mask's whole outline along a meridian, back to front, as (t, rho) */
      const profile = (psi        ) => {
        const P = LAMS.map((l) => softAt(l, psi)), tb = tBack(psi);
        P.push([tb, RM(psi)]);
        for (const f of [0, 0.5, 0.8, 0.93, 1]) { const t = TD + (TF - TD) * f; if (t > tb + 0.002) P.push([t, front(t, psi)]); }
        return P;
      };

      /* what the lens must clear: the snout (4 mm) and the mask (2 mm), each point of theirs standing out to within that of
         the lens's surface, the highest kept by its angle round the lens */
      const NB = 400, PH = LEND + 0.15, top = new Float64Array(NB).fill(-1);
      const mark = (p          , gap        ) => {
        const dx = p[0] - G.cx, phi = Math.atan2(p[1], dx); if (Math.abs(phi) > PH) return;
        if (Math.hypot(dx, p[1]) < lensR(phi, p[2]) - gap) return;
        const b = Math.round((phi + PH) / (2 * PH) * (NB - 1)), z = p[2] + gap; if (z > top[b]) top[b] = z;
      };
      for (let i = 0; i < 72; i++) {
        const psi = TAU * i / 72;
        for (let k = 0; k <= 40; k++) mark(surf(-1 + 2 * k / 40, psi), 0.004);                          // the wall and flare
        for (let k = 0; k <= 8; k++) { const b = PI / 2 * k / 8; mark(S.axial(Lend - rc + rc * Math.sin(b), ws - rc + rc * Math.cos(b), psi), 0.004); }   // its rounded edge
        if (att.mask) { const P = profile(psi); for (let k = 0; k < P.length - 1; k++) for (let m = 0; m < 4; m++) mark(at([P[k][0] + (P[k + 1][0] - P[k][0]) * m / 4, P[k][1] + (P[k + 1][1] - P[k][1]) * m / 4], psi), 0.002); }
      }
      /* and the hose, its own thickness out from its middle */
      if (att.mask) for (let k = 0; k < hoseWay.length - 1; k++) for (let m = 0; m <= 8; m++) mark(add(mul(hoseWay[k], 1 - m / 8), mul(hoseWay[k + 1], m / 8)), 0.017);
      /* the highest a column's lower edge must clear, over its own angle and its neighbours' */
      const clear = (phi        , w        ) => {
        let m = -1; const b0 = Math.max(0, Math.floor((phi - w + PH) / (2 * PH) * (NB - 1))), b1 = Math.min(NB - 1, Math.ceil((phi + w + PH) / (2 * PH) * (NB - 1)));
        for (let b = b0; b <= b1; b++) m = Math.max(m, top[b]);
        return m;
      };

      /* a point of his head the mask covers: in front of its seal along its own meridian, inside its outline */
      const covers = (p          ) => {
        const [t, r, psi] = local(p); if (r > 0.1) return false;
        if (t < tr(uSeal(psi), psi)[0] + 0.002) return false;
        return t < TF && (t < tBack(psi) || r < front(t, psi));
      };

      const draw = () => {
        const n = [22, 12, 8][lod], psis = Array.from({ length: n }, (_, i) => TAU * i / n);
        const Ps = psis.map(profile), mid = S.axial(TH0, 0, 0);
        /* the soft face piece: its seal, two rows rising to the hard shell's back */
        sheet(T, [0, 1, 2, 3].map((k) => psis.map((psi, i) => at(Ps[i][k], psi))), C.MASK, true, mid);
        /* the hard shell: its back, the front rounding to its middle (a pole) */
        const hardRows = [psis.map((psi, i) => at(Ps[i][3], psi))];
        for (const f of [0, 0.5, 0.8, 0.93]) { const t = TD + (TF - TD) * f; hardRows.push(psis.map((psi, i) => { const tt = Math.max(t, Ps[i][3][0] + 0.002); return at([tt, front(tt, psi)], psi); })); }
        hardRows.push(psis.map(() => S.axial(TF, 0, 0)));
        sheet(T, hardRows, C.MASKHARD, true, mid);
        /* the valve in the middle of its front, standing 6 mm proud of it */
        cyl(S.axial(TF - 0.003, 0, 0), S.axial(TF + 0.006, 0, 0), 0.0122, C.VALVE, far ? 6 : 12);
        /* the hose */
        hose(hoseWay[0], hoseWay.slice(1));
        /* its straps back to the receivers, each from the hard shell's side where it is 6.6 cm below the middle of his head
           (or as low as the shell goes), so the strap runs under the lens's edge however his snout is tipped */
        if (!far) for (const s of [-1, 1]) {
          const t = TH0 + 0.015, z0 = S.axial(t, 0, 0)[2], k = Math.max(-0.95, Math.min(0.2, (-0.066 - z0) / (S.E1[2] * RM(0.75 * PI)))), q = s * Math.acos(k);
          strap(S.axial(t, RM(q), q), s);
        }
      };
      return { clear, covers, draw };
    }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
