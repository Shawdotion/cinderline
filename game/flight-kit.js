/* GENERATED from src/flight-kit.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* An airman's kit on his flight helmet (The face 7.365). Browser and node; drawing only.

   helmet-mesh.ts builds the shell of a flight helmet from the battle's record of it (helmets.ts: a smooth round shell low
   over the ears) and asks here for what is on it. It had been two panels over the brow and three rods for a microphone;
   the camera on a pilot's panel showed a pudding basin. Now, in his head's frame (x along his gaze, y to his left, z up,
   metres from the middle of his head), fitted to the shell's own surface and to his face (head-human.ts):

     THE HOUSING   the fairing over his forehead that his visor slides up into: a smooth blister on the shell from the brow's
                   edge up, tapering round to the pivots at his temples, its lock knob on the track down its middle, and a
                   stripe down it in his flight's colour
     THE VISOR     one lens from temple to temple, a bubble standing off his face, cut up over the nose so it sits on his
                   mask: down over his eyes (H's lens 'down'), or up in the housing with its lower edge showing under it.
                   Its glass is the drawing's (the finish the head's style gives the VISOR colour: dark, or gold)
     THE MASK      a jet's pilot's (att.mask): the soft face piece sealed on his face from the bridge of his nose to under
                   his chin, narrow at the top, the hard shell on its front with the valve in it, the hose from under it
                   down to his chest, and a strap on either side back to its receiver on the shell
     THE BOOM      a helicopter's crew's (att.boom): the microphone on its boom round from his left ear to his lips

   Returns the test for what of his face the mask and a lowered visor hide (not drawn under them).
   EST: shapes from the published outlines of the patterns as remembered (a housing-type helmet with a single lens; a
   pressure-demand mask with a hard shell and bayonet straps); sizes to fit the battle's head. */
(function (root     ) {
  'use strict';
  const HM = root.CinderHeadMesh; if (!HM) return;
  const PI = Math.PI;

  HM.flightKit = function (T       , H     , X     , U     ) {
    const { sheet, block, add, sub, mul, cross, unit, TAU, C, S } = X;
    const { G, cyl, onS, strip } = U;
    const lod = X.lod === 'mid' ? 1 : X.lod === 'far' ? 2 : 0, far = lod === 2;
    const att = H.att || {}, down = X.lens === 'down';
    const HU = S.human, MK = HU ? HU.MARK : { mouth: [0.106, 0, -0.07], menton: [0.086, 0, -0.122] };
    const ref = [G.cx, 0, 0];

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
    if (att.visor) {
      const nc = [30, 16, 8][lod], nr = [8, 5, 3][lod];
      const rows = [];
      for (let j = 0; j <= nr; j++) rows.push(Array.from({ length: nc + 1 }, (_, i) => {
        const phi = -LEND + 2 * LEND * i / nc, zt = lensTop(phi), zb = down ? lensBot(phi) : zt - 0.011;
        return lensAt(phi, zt + (zb - zt) * j / nr);
      }));
      sheet(T, rows, C.VISOR, false, ref);
    }

    /* ---- the mask ---- */
    const W0 = 0.046, H0 = 0.047, MZ = -0.074;
    const taper = (s        ) => s > 0 ? 1 - 0.5 * Math.pow(s, 1.6) : 1;
    if (att.mask) {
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
      const pts = [port, ...way], ribs = far ? 1 : lod ? 3 : 6;
      for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < ribs; k++) {
        const a = add(mul(pts[i], 1 - k / ribs), mul(pts[i + 1], k / ribs)), b = add(mul(pts[i], 1 - (k + 1) / ribs), mul(pts[i + 1], (k + 1) / ribs));
        cyl(a, b, far ? 0.014 : k % 2 ? 0.0128 : 0.0148, C.HOSE, far ? 5 : 8);
      }
      if (!far) for (const s of [-1, 1]) {
        /* a strap from the hard shell back to its receiver on the helmet, the bayonet's bright fitting near the receiver */
        const a = [0.124, s * 0.036, -0.072], rc = onS(s * 1.06, -0.056, 0.004), mid = add(add(mul(a, 0.5), mul(rc, 0.5)), [0, s * 0.012, 0]);
        const outs = [[0, s, 0], [0, s, 0], [0, s, 0]];
        strip([a, mid, rc], outs, 0.017, C.STRAP);
        const rn = unit(sub(onS(s * 1.06, -0.056, 0.02), rc));
        block(T, add(rc, mul(rn, 0.0025)), [0.008, 0, 0], [0, 0, 0.006], mul(rn, 0.0025), C.METAL);
        block(T, add(add(mul(a, 0.2), mul(rc, 0.8)), [0, s * 0.005, 0]), [0.006, 0, 0], [0, 0, 0.0045], [0, s * 0.0018, 0], C.METAL);
      }
    }

    /* ---- the boom microphone ---- */
    if (att.boom && !far) {
      const s0 = G.at(PI / 2 + 0.15, G.rim(PI / 2 + 0.15) + 0.02, 0.004), m0 = [MK.mouth[0] + 0.012, 0.024, MK.mouth[2] - 0.001], el = [m0[0] - 0.05, 0.074, m0[2] + 0.012];
      cyl(s0, el, 0.0035, C.METAL, 6); cyl(el, m0, 0.0035, C.METAL, 6); cyl(m0, add(m0, [0.004, -0.016, 0]), 0.0085, C.VALVE, 10);
    }

    /* ---- what of his face they hide ---- */
    return (p          ) => {
      if (att.mask && p[0] > 0.06) { const v = (p[2] - MZ) / H0; if (Math.abs(v) < 0.92 && Math.abs(p[1]) < W0 * Math.sqrt(1 - v * v) * taper(v) * 0.92) return true; }
      if (att.visor && down && p[0] > 0.03) { const phi = Math.atan2(p[1], p[0] - G.cx); if (Math.abs(phi) < 1.02 && p[2] < lensTop(phi) - 0.004 && p[2] > lensBot(phi) + 0.007) return true; }
      return false;
    };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
