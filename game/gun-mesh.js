/* GENERATED from src/gun-mesh.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* gun-mesh.ts (Openings): from a gun's shapes (gun-shapes.ts) to the triangles the graphics card draws. Browser and node.

   HOW DARK A HOLE IS. Out of doors the light on a gun is mostly sky, and it comes from everywhere at once. So how bright a
   spot can be is how much of the sky it can see: all of its half of it on a flat top, a sliver down a slot, next to nothing
   down a bore. The drawing cannot work that out as it goes, so it is worked out here, once, for every corner:

     A   the gun is laid in a grid of small cubes, and each cube a surface passes through is marked
     B   from each corner, lines are walked out through the cubes in every direction its surface faces. A line that meets a
         marked cube does not reach the sky. The share that do, each counted by how squarely it strikes the surface, is how
         open the corner lies: 1 on the open side of a receiver, .3 under a rail
     C   a cube is 2 mm, too coarse for a 4 mm slot or a 5.6 mm bore, so those say for themselves (gun-shapes.ts `lathe`,
         `skin`) and the darker of the two is taken

   WHERE A FACE IS CUT. Light changes along a face (a receiver under its sight), and a triangle can only shade evenly from
   corner to corner. So wherever the middle of a long edge is lit otherwise than its two ends say, the edge is cut there, and
   only there: the flat side of a magazine stays two triangles. Both faces on an edge are cut at once, so no crack opens.

   What comes out is in the weapon's own frame: metres, x forward, y right, z up from the sight line. */
(function (root     ) {
  'use strict';
  const PI = Math.PI, min = Math.min, max = Math.max, abs = Math.abs, hypot = Math.hypot, floor = Math.floor, round = Math.round;

  /* directions spread evenly over a ball (a spiral from pole to pole) */
  const DIRS             = []; { const n = 46, gold = PI * (3 - Math.sqrt(5)); for (let i = 0; i < n; i++) { const z = 1 - (2 * i + 1) / n, r = Math.sqrt(1 - z * z); DIRS.push([Math.cos(gold * i) * r, Math.sin(gold * i) * r, z]); } }
  /* how far out along a line it is looked at, in cubes, and how much of the sky's light a surface met there keeps off: what
     is close hides the sky and lies in the dark itself, what is 5 cm off is lit and gives some of it back */
  const WALK = [1.1, 2, 3.1, 4.5, 6.5, 9.5, 14, 21], KEEP = [1, 1, 1, .96, .9, .8, .66, .5];

  /* PARTS THAT LEAVE THE GUN, or swing away from it: they do not shade the rest of it, and it does not shade them, or a port's
     cover would hang open as black as it was when it lay shut. Each kind has a bit of its own in the grid; what each sees
     is itself, and for a belt the gun as well, which it always lies against. The rest of the gun is bit 1. */
  const LOOSE      = { dust: [2, 2], mag: [4, 4], follower: [4, 4], box: [4, 4], round: [4, 4], top: [4, 4], belt: [8, 9], tip: [8, 9], beltOut: [8, 9] };
  /* PARTS THAT RUN BACK in the gun, by about BACK (mm). A bolt lies half in the dark under its receiver, and is drawn out into the
     light: so each corner of it is looked at in both places, shut and drawn back, and is as open as the better of the two. What
     is dark on it when it is shut and light when it is back cannot be seen when it is shut. They do not shade the rest. */
  const RUNS      = { bolt: 1, boltBody: 1, charge: 1, pump: 1 }, RUN = 128, BACK = 90;

  /* where a gun's moving parts are hung, as their motion wants it (actions.ts place): metres, up from the sight line. The
     builders leave them in the spec in millimetres from the bore. */
  function places(g     , s     )      {
    const h = s.sightH || 0, P      = {}, at = (x        , y        , z        ) => [x / 1000, y / 1000, z / 1000 - h];
    if (s.coverHinge) P.cover = at(s.coverHinge[0], s.coverHinge[1], s.coverHinge[2]);
    if (s.handleHinge) P.handle = at(0, s.handleHinge[0], s.handleHinge[1]);
    if (s.dustAt) P.dust = { o: at(s.dustAt[0], s.dustAt[1], s.dustAt[2]), a: s.dustAt[3], each: !!s.dustEach };
    if (s.breech) P.breech = { o: at(0, s.breech[0], s.breech[1]), a: s.breech[2] };
    const L = g.marks && g.marks.legs; if (L) P.legs = { o: at(L.at[0], abs(L.at[1]), L.at[2]), dir: L.dir, l: L.l / 1000, splay: L.splay };
    const w = g.marks && g.marks.latch; if (w) P.latch = at(w.at[0], w.at[1], w.at[2]);
    /* a belt's run too: its points were laid down in millimetres */
    for (const k of ['beltRun', 'beltOut']) { const R = s[k]; if (R && R.ds > .1) s[k] = { ds: R.ds / 1000, Y: R.Y.map((v        ) => v / 1000), Z: R.Z.map((v        ) => v / 1000 - h), len: R.len / 1000, sLip: R.sLip / 1000, sMouth: R.sMouth / 1000, sd: R.sd, x: R.x / 1000, pitch: R.pitch / 1000, n: R.n, r: R.r / 1000 }; }
    return P;
  }

  function finish(g     , o     )      {
    const far = g.far, h = o.cell || 2, zs = (o.sightH || 0) * 1000;
    let P           = g.pos, N           = g.nor, A           = g.at, I           = g.idx;

    /* ---- a corner where an outline is pinched to nothing has no way it faces: it is given its triangles' own ---- */
    {
      let lost      = null; const n = P.length / 3; for (let i = 0; i < n; i++) if (abs(N[i * 3]) + abs(N[i * 3 + 1]) + abs(N[i * 3 + 2]) < .5) (lost = lost || {})[i] = [0, 0, 0];
      if (lost) {
        for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2]; if (!lost[a] && !lost[b] && !lost[c]) continue;
          const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2], vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2], w = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
          for (const i of [a, b, c]) if (lost[i]) for (let k = 0; k < 3; k++) lost[i][k] += w[k]; }
        for (const i in lost) { const v = lost[i], l = hypot(v[0], v[1], v[2]); for (let k = 0; k < 3; k++) N[+i * 3 + k] = l > 1e-9 ? v[k] / l : k === 2 ? 1 : 0; }
      }
    }

    /* ---- corners that are the same corner, made once ---- */
    {
      const n = P.length / 3, size = 1 << Math.ceil(Math.log2(n * 2 + 16)), mask = size - 1, table = new Int32Array(size).fill(-1), to = new Int32Array(n);
      const p           = [], q           = [], a           = [], K = new Int32Array(n * 5); let m = 0;
      for (let i = 0; i < n; i++) {
        const i3 = i * 3, i4 = i * 4, x = round(P[i3] * 500), y = round(P[i3 + 1] * 500), z = round(P[i3 + 2] * 500);
        const w = (round(N[i3] * 60) + 64) | (round(N[i3 + 1] * 60) + 64) << 8 | (round(N[i3 + 2] * 60) + 64) << 16, v = A[i4] | round(A[i4 + 1] * 63) << 6 | round(A[i4 + 2] * 15) << 12 | A[i4 + 3] << 16;
        let k = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791) ^ Math.imul(w, 2654435) ^ Math.imul(v, 40503)) & mask;
        for (;;) {
          const t = table[k];
          if (t < 0) { table[k] = m; const j = m * 5; K[j] = x; K[j + 1] = y; K[j + 2] = z; K[j + 3] = w; K[j + 4] = v; p.push(P[i3], P[i3 + 1], P[i3 + 2]); q.push(N[i3], N[i3 + 1], N[i3 + 2]); a.push(A[i4], A[i4 + 1], A[i4 + 2], A[i4 + 3]); to[i] = m++; break; }
          const j = t * 5; if (K[j] === x && K[j + 1] === y && K[j + 2] === z && K[j + 3] === w && K[j + 4] === v) { to[i] = t; break; }
          k = (k + 1) & mask;
        }
      }
      const idx           = []; for (let t = 0; t < I.length; t += 3) { const x = to[I[t]], y = to[I[t + 1]], z = to[I[t + 2]]; if (x !== y && y !== z && z !== x) idx.push(x, y, z); }
      P = p; N = q; A = a; I = idx;
    }

    /* ---- A: the grid ---- */
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) { const k = i % 3; if (P[i] < lo[k]) lo[k] = P[i]; if (P[i] > hi[k]) hi[k] = P[i]; }
    const nx = floor((hi[0] - lo[0]) / h) + 3, ny = floor((hi[1] - lo[1]) / h) + 3, nz = floor((hi[2] - lo[2]) / h) + 3, ox = lo[0] - h, oy = lo[1] - h, oz = lo[2] - h, cube = new Uint8Array(nx * ny * nz), ih = 1 / h;
    /* (a gun may say for its own parts what shades what: g.loose, by tag, a numbered part's by its name alone; `all` the rest's) */
    const loose = (t        ) => t && (g.loose && (g.loose[t] || g.loose[t.replace(/\d+$/, '')]) || LOOSE[t]), runs = g.parts.map((q     ) => !g.loose && !!RUNS[q.tag]), bit = g.parts.map((q     , i        ) => { const l = loose(q.tag); return l ? l[0] : runs[i] ? RUN : 1; }), sees = g.parts.map((q     , i        ) => { const l = loose(q.tag); return l ? l[1] : g.loose && g.loose.all || (runs[i] ? 1 | RUN : 1); });
    for (let t = 0; t < I.length; t += 3) {
      const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, own = bit[A[I[t] * 4 + 3]];
      const ax = P[a], ay = P[a + 1], az = P[a + 2], ux = P[b] - ax, uy = P[b + 1] - ay, uz = P[b + 2] - az, vx = P[c] - ax, vy = P[c + 1] - ay, vz = P[c + 2] - az;
      const lu = hypot(ux, uy, uz), lv = hypot(vx, vy, vz), lw = hypot(ux - vx, uy - vy, uz - vz), n = max(1, Math.ceil(max(lu, lv, lw) * ih * 1.25));
      /* (a long thin triangle is walked along its length only as finely as it needs to be) */
      const nu = lu < h * .5 ? 1 : n, nv = lv < h * .5 ? 1 : n;
      for (let i = 0; i <= nu; i++) for (let j = 0, m = nv === 1 ? 1 : floor(nv * (1 - i / nu)); j <= m; j++) {
        const u = i / nu, v = min(1 - u, j / nv), x = floor((ax + ux * u + vx * v - ox) * ih), y = floor((ay + uy * u + vy * v - oy) * ih), z = floor((az + uz * u + vz * v - oz) * ih);
        cube[(z * ny + y) * nx + x] |= own;
      }
    }

    /* ---- B: how open a place lies ---- */
    const D = far ? DIRS.filter((_, i) => i % 2 === 0) : DIRS, nd = D.length, steps = WALK.length;
    /* (slid: how far back the part it is on has gone, in cubes: what it met of itself it meets still, the rest from there) */
    function openAt(x        , y        , z        , a        , b        , c        , mask        , slid = 0)         {
      let sum = 0, got = 0;
      const px = (x + a * h * 1.35 - ox) * ih, py = (y + b * h * 1.35 - oy) * ih, pz = (z + c * h * 1.35 - oz) * ih;
      for (let i = 0; i < nd; i++) {
        const d = D[i], w = a * d[0] + b * d[1] + c * d[2]; if (w < .12) continue;
        sum += w; let clear = 1;
        for (let s = 0; s < steps; s++) {
          const r = WALK[s], X = floor(px + d[0] * r), Y = floor(py + d[1] * r), Z = floor(pz + d[2] * r);
          if (Y < 0 || Z < 0 || Y >= ny || Z >= nz) break;
          const at = (Z * ny + Y) * nx + X, back = X - slid;
          if (slid) { if (X >= 0 && X < nx && cube[at] & RUN || back >= 0 && back < nx && cube[at - slid] & 1) { clear = 1 - KEEP[s]; break; } continue; }
          if (X < 0 || X >= nx) break;
          if (cube[at] & mask) { clear = 1 - KEEP[s]; break; }
        }
        got += w * clear;
      }
      return sum ? got / sum : 1;
    }
    const drawn = round(BACK / h), lit = (x        , y        , z        , a        , b        , c        , part        ) => { const s = openAt(x, y, z, a, b, c, sees[part]); return runs[part] ? max(s, openAt(x, y, z, a, b, c, 0, drawn)) : s; };
    const own           = [], sky           = [];
    for (let i = 0, n = P.length / 3; i < n; i++) { own.push(A[i * 4 + 1]); sky.push(lit(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], N[i * 3], N[i * 3 + 1], N[i * 3 + 2], A[i * 4 + 3])); }

    /* ---- where the light on a face is not what its corners say, the face is cut ---- */
    const least = far ? 26 : 11, off = far ? .16 : .115, rounds = o.rounds != null ? o.rounds : far ? 3 : 5;
    {
      /* corners at one place share a number, so that two faces on an edge know it for the same edge */
      const place = (() => { const m = new Map                (), f = (x        , y        , z        ) => { const k = (round((x - lo[0]) * 100) * 40009 + round((y - lo[1]) * 100)) * 40009 + round((z - lo[2]) * 100); let i = m.get(k); if (i === undefined) { i = m.size; m.set(k, i); } return i; }; return f; })();
      const at           = []; for (let i = 0; i < P.length; i += 3) at.push(place(P[i], P[i + 1], P[i + 2]));
      const shut           = [], mids = new Map                (); let live = I;
      for (let r = 0; r < rounds && live.length; r++) {
        const want = new Set        (), key = (a        , b        ) => { const p = at[a], q = at[b]; return p < q ? p * 4194304 + q : q * 4194304 + p; };
        const test = (a        , b        ) => {
          const x = P[a * 3] - P[b * 3], y = P[a * 3 + 1] - P[b * 3 + 1], z = P[a * 3 + 2] - P[b * 3 + 2], l2 = x * x + y * y + z * z; if (l2 < least * least) return;
          const k = key(a, b); if (want.has(k)) return;
          const mk = a < b ? a * 4194304 + b : b * 4194304 + a; let s = mids.get(mk);
          if (s === undefined) {
            let u = N[a * 3] + N[b * 3], v = N[a * 3 + 1] + N[b * 3 + 1], w = N[a * 3 + 2] + N[b * 3 + 2]; const l = hypot(u, v, w) || 1;
            s = lit((P[a * 3] + P[b * 3]) / 2, (P[a * 3 + 1] + P[b * 3 + 1]) / 2, (P[a * 3 + 2] + P[b * 3 + 2]) / 2, u / l, v / l, w / l, A[a * 4 + 3]); mids.set(mk, s);
          }
          /* a very long edge is looked at as if it might hide a change at its quarters too */
          if (abs(s - (sky[a] + sky[b]) / 2) > off || r === 0 && l2 > 3600) want.add(k);
        };
        for (let t = 0; t < live.length; t += 3) { test(live[t], live[t + 1]); test(live[t + 1], live[t + 2]); test(live[t + 2], live[t]); }
        if (!want.size) break;
        const made = new Map                (), cut = (a        , b        ) => {
          const mk = a < b ? a * 4194304 + b : b * 4194304 + a; let i = made.get(mk); if (i !== undefined) return i;
          i = P.length / 3; let u = N[a * 3] + N[b * 3], v = N[a * 3 + 1] + N[b * 3 + 1], w = N[a * 3 + 2] + N[b * 3 + 2]; const l = hypot(u, v, w) || 1; u /= l; v /= l; w /= l;
          const x = (P[a * 3] + P[b * 3]) / 2, y = (P[a * 3 + 1] + P[b * 3 + 1]) / 2, z = (P[a * 3 + 2] + P[b * 3 + 2]) / 2;
          P.push(x, y, z); N.push(u, v, w); A.push(A[a * 4], (A[a * 4 + 1] + A[b * 4 + 1]) / 2, (A[a * 4 + 2] + A[b * 4 + 2]) / 2, A[a * 4 + 3]);
          own.push((own[a] + own[b]) / 2); const s = mids.get(mk); sky.push(s === undefined ? lit(x, y, z, u, v, w, A[a * 4 + 3]) : s); at.push(place(x, y, z)); made.set(mk, i); return i;
        };
        const next           = [], long = (i        , j        ) => hypot(P[i * 3] - P[j * 3], P[i * 3 + 1] - P[j * 3 + 1], P[i * 3 + 2] - P[j * 3 + 2]) >= least;
        for (let t = 0; t < live.length; t += 3) {
          const a = live[t], b = live[t + 1], c = live[t + 2], p = want.has(key(a, b)), q = want.has(key(b, c)), s = want.has(key(c, a)), n = +p + +q + +s;
          /* (one not cut this time may yet have to be, if its neighbour is: only one with no edge long enough is finished with) */
          if (!n) { (long(a, b) || long(b, c) || long(c, a) ? next : shut).push(a, b, c); continue; }
          if (n === 3) { const x = cut(a, b), y = cut(b, c), z = cut(c, a); next.push(a, x, z, x, b, y, z, y, c, x, y, z); continue; }
          /* turned so that the first edge is the one cut (or the one of the three that is not) */
          let [d, e, f] = n === 1 ? (p ? [a, b, c] : q ? [b, c, a] : [c, a, b]) : (!p ? [a, b, c] : !q ? [b, c, a] : [c, a, b]);
          if (n === 1) { const x = cut(d, e); next.push(d, x, f, x, e, f); }
          else { const y = cut(e, f), z = cut(f, d); next.push(d, e, y, d, y, z, z, y, f); }
        }
        live = next;
      }
      I = live.concat(shut);
    }

    /* ---- out: metres, z from the sight line; each part's own box ---- */
    const n = P.length / 3, buf = new ArrayBuffer(n * 20), F = new Float32Array(buf), W = new Int32Array(buf), B = new Uint8Array(buf);
    const parts = g.parts.map((q     ) => ({ tag: q.tag, j: q.j, lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9], n: 0, from: 0 }));
    const s10 = (v        ) => round(max(-1, min(1, v)) * 511) & 1023;
    for (let i = 0; i < n; i++) {
      const x = P[i * 3] / 1000, y = P[i * 3 + 1] / 1000, z = (P[i * 3 + 2] - zs) / 1000, q = parts[A[i * 4 + 3]];
      F[i * 5] = x; F[i * 5 + 1] = y; F[i * 5 + 2] = z; W[i * 5 + 3] = s10(N[i * 3]) | s10(N[i * 3 + 1]) << 10 | s10(N[i * 3 + 2]) << 20;
      B[i * 20 + 16] = A[i * 4]; B[i * 20 + 17] = round(255 * max(.02, min(own[i], sky[i], own[i] * .35 + sky[i] * .65))); B[i * 20 + 18] = round(255 * min(1, A[i * 4 + 2])); B[i * 20 + 19] = A[i * 4 + 3];
      if (x < q.lo[0]) q.lo[0] = x; if (y < q.lo[1]) q.lo[1] = y; if (z < q.lo[2]) q.lo[2] = z; if (x > q.hi[0]) q.hi[0] = x; if (y > q.hi[1]) q.hi[1] = y; if (z > q.hi[2]) q.hi[2] = z;
    }
    /* the triangles of one part together, in the parts' order, so that a part can be drawn alone */
    const count = new Array(parts.length).fill(0); for (let t = 0; t < I.length; t += 3) count[A[I[t] * 4 + 3]] += 3;
    let k = 0; const next = parts.map((q     , i        ) => { q.from = k; q.n = count[i]; k += count[i]; return q.from; });
    const idx = n > 65535 ? new Uint32Array(I.length) : new Uint16Array(I.length);
    /* and what each is mostly made of: the finish with the most of its outside (what is open to the sky counts, a bore does not) */
    const area = parts.map(() => ({}       ));
    for (let t = 0; t < I.length; t += 3) {
      const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, p = A[I[t] * 4 + 3], i = next[p]; idx[i] = I[t]; idx[i + 1] = I[t + 1]; idx[i + 2] = I[t + 2]; next[p] += 3;
      const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], m = A[I[t] * 4];
      area[p][m] = (area[p][m] || 0) + hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) * B[I[t] * 20 + 17];
    }
    parts.forEach((q     , i        ) => { let m = 0, most = -1; for (const k in area[i]) if (area[i][k] > most) { most = area[i][k]; m = +k; } q.mat = m; });
    return { buf, idx, n, tris: I.length / 3, parts, far };
  }

  /* WHERE THE TRIGGER RESTS. Most of these guns were read off photographs of an empty gun with its trigger lying back where the last
     pull left it, so a pull from there would drive it on into the frame. A row's trigF is how far forward of that it rests, mm at the
     fingertip: it is turned there about its own pin at the top (or slid, where it slides), and a pull brings it back to where the
     photograph has it. The pin and the length from it to the fingertip are kept for the motion (actions.ts trigger). */
  function rest(g     , s     )      {
    const k = g.parts.findIndex((q     ) => q.tag === 'trig' || q.tag === 'trigger'); if (k < 0) return null;
    const P = g.pos, N = g.nor, A = g.at, n = P.length / 3, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < n; i++) if (A[i * 4 + 3] === k) for (let c = 0; c < 3; c++) { const v = P[i * 3 + c]; if (v < lo[c]) lo[c] = v; if (v > hi[c]) hi[c] = v; }
    if (!(hi[0] > lo[0])) return null;
    const x = (lo[0] + hi[0]) / 2, z = (lo[2] + hi[2]) / 2 + (hi[2] - lo[2]) * .42, l = (hi[2] - lo[2]) * .72, f = s.trigF || 0;
    if (f) { const a = f / l, c = Math.cos(a), q = Math.sin(a), turn = (B          , i        , ox        , oz        ) => { const u = B[i * 3] - ox, w = B[i * 3 + 2] - oz; B[i * 3] = ox + u * c - w * q; B[i * 3 + 2] = oz + u * q + w * c; };
      for (let i = 0; i < n; i++) if (A[i * 4 + 3] === k) { if (s.slides) P[i * 3] += f; else { turn(P, i, x, z); turn(N, i, 0, 0); } } }
    return { o: [x / 1000, (lo[1] + hi[1]) / 2000, z / 1000 - (s.sightH || 0)], l: l / 1000 };
  }

  /* A GUN FROM ITS ROW (pov-weapons.ts SPECS): the builder the row names, the sight on it, then all of the above. The same on the
     page and on the thread that makes the close ones (gun-worker.ts). What the builder finds out as it works (the belt's run, the
     slide's travel) it leaves in the row it was given. */
  const MAKERS = ['CinderGunRifles', 'CinderGunBelts', 'CinderGunScoped', 'CinderGunRollers', 'CinderGunHeavy', 'CinderGunPlasma', 'CinderGunPistols', 'CinderGunKit', 'CinderLampShapes'];
  function make(name        , s     , far = 0)      {
    let f      = null; for (const k of MAKERS) if (root[k] && root[k][name]) f = root[k][name]; if (!f) return null;
    const g = root.CinderGunParts.gun(far); f(g, s); if (s.optic && root.CinderGunSights) root.CinderGunSights.optic(g, s, s.tel);
    const trig = rest(g, s), m = finish(g, { sightH: s.sightH }); m.lenses = g.lenses; m.outlets = g.outlets; m.marks = g.marks; m.seats = g.seats; m.at = places(g, s); if (trig) m.at.trig = trig;
    /* where a torch lies against it and what the tape goes round, on a gun with no rail (gun-kit.ts lay) */
    if (far && s.tapeAt && root.CinderGunKit) m.tape = root.CinderGunKit.lay(m, s.tapeAt, s.sightH);
    return m;
  }

  root.CinderGunMesh = { finish, places, make, LOOSE };
})(typeof globalThis !== 'undefined' ? globalThis : this);
