/* GENERATED from src/fought-eye.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* fought-eye.ts (Already fought 7.407): FOLLOW, a camera that knows what comes next.

   A camera at a battle being fought is always late: it turns to where something has just happened. In one already fought
   every round that will meet a man is known, whose it is and when, so the camera can be at the shooter's shoulder five
   seconds before he fires it, and with the man it meets as it comes.

   THE PLAN. What could be shown is a list of shots, each with its beginning, its end and what it is worth: a man hit or down (over
   the shoulder of the one who does it, then with him), a vehicle lost, ground taken, a shell. One camera can be at one place, so
   the question is which of them to take, none overlapping, to be worth the most together. That has an exact answer (weighted
   interval scheduling): with the shots in the order they end, the best of the first j is either the best of the first j - 1, or
   shot j and the best of those that end before it begins:

     best(j) = max( best(j - 1), w(j) + best(p(j)) )      p(j): how many end before shot j begins

   one pass over a sorted list. What is left between them is given to the man of the next shot, on his way to it, or to the whole
   ground from above.

   THE STAND. For each shot some tens of places are tried, near and far, low and high, on either side; those from which the ground, a
   wall or a tree hides what is to be seen are out (the battle's own line of sight, losBlocked), and the best of the rest is
   taken, as it is seen through the smoke and the dust: of a thing's light exp(-tau) comes through, by the battle's own depth along
   the line. When what was planned is not to be seen from anywhere, something else that happens then is shown in its place.
   (It did not ask about dust at first. Under the bombardment before a landing it took its stand in it, and showed what it was
   looking at a little under half of the time.) The other men are in the way too, each a post as tall as he is: with a company
   packed behind a hamlet it stood in the thick of it, a man's back filling the picture. Now it looks over their heads.

   FROM THE SEA. Until the first men of a landing are on the sand the boats are the battle, so it goes in with them. It flies the free camera (free-cam.ts), and a hand on that camera's keys or a drag takes it from there. */
(function (root     ) {
  'use strict';
  const TP = root.CinderTape, UI = root.CinderFoughtUI, FC = root.CinderFreeCam;
  if (!TP || !UI || !FC || typeof document === 'undefined') return;
  const F = FC.state, MM = (f        )         => 2 * Math.atan(12 / f), clamp = (v        , a        , b        )         => Math.max(a, Math.min(b, v));
  const E      = TP.eye = { on: false, shots: [], shot: null, stand: null, at: 0, cut: 0, blind: 0, lead: 5.5, own: false };

  /* ---- the plan ------------------------------------------------------------------------------------------------------------------ */
  const PAY      = { hit: 1, down: 3, dead: 3.4, wreck: 9, taken: 4, blast: 2 };
  function plan(H     , g     )        {
    const M        = H.marks || [], C        = [];
    for (let i = 0; i < M.length; i++) {
      const m = M[i], t = m[0], k = m[1]; if (!PAY[k] || (k === 'blast' && !(m[4] >= .5))) continue; const man = k === 'hit' || k === 'down' || k === 'dead', by = man && typeof m[5] === 'number' && m[5] >= 0 ? g.unitById(m[5]) : null, a = by ? t - E.lead : t - 3.5, b = t + (man ? 2.8 : k === 'blast' ? 3.6 : 5); let w = PAY[k] * (k === 'blast' ? Math.min(3, m[4]) : 1) * (man && !by ? .5 : 1);
      /* what else happens in the picture meanwhile, near the same place */
      for (let j = i - 1; j >= 0 && M[j][0] > t - 1; j--) if (Math.hypot(M[j][2] - m[2], M[j][3] - m[3]) < 22) w += (PAY[M[j][1]] || 0) * .5; for (let j = i + 1; j < M.length && M[j][0] < b; j++) if (Math.hypot(M[j][2] - m[2], M[j][3] - m[3]) < 22) w += (PAY[M[j][1]] || 0) * .5;
      C.push({ a: Math.max(0, a), b, w, t, kind: man ? 'met' : 'spot', far: k === 'wreck' || k === 'blast' || k === 'taken', id: man ? m[4] : null, by: by ? m[5] : null, x: m[2], y: m[3] });
    }
    /* men who come in by sea: a boat from beside, a boat over its stern with the shore before it, and so by turns until the ramp is down */
    const T = g.landing && g.landing.craft && g.landing.touchdown > 6 ? g.landing.touchdown : 0, m2 = T ? Math.max(2, Math.round(T / 13)) : 0; for (let i = 0; i < m2; i++) C.push({ a: T * i / m2, b: i < m2 - 1 ? T * (i + 1) / m2 : T + 7, w: 40, t: T, kind: 'boat', over: (m2 - 1 - i) % 2 === 0, far: false, id: null, by: null, x: null, y: null });
    E.all = C.slice(); C.sort((p, q) => p.b - q.b); const n = C.length, best = new Float64Array(n + 1), take = new Uint8Array(n), prev = new Int32Array(n);
    for (let j = 0; j < n; j++) { let lo = 0, hi = j; while (lo < hi) { const m = (lo + hi) >> 1; if (C[m].b <= C[j].a) lo = m + 1; else hi = m; } prev[j] = lo; const v = C[j].w + best[lo]; if (v > best[j]) { best[j + 1] = v; take[j] = 1; } else best[j + 1] = best[j]; }
    const pick        = []; for (let j = n; j > 0;) if (take[j - 1]) { pick.push(C[j - 1]); j = prev[j - 1]; } else j--; pick.reverse(); E.worth = best[n]; E.could = n;
    /* the shots as they are filmed: over his shoulder, then the cut to the man it meets just before it does; and what lies between them */
    const out        = []; let t = 0;
    for (const s of pick) {
      const gap = s.a - t, who = s.by !== null ? s.by : s.id; if (gap > 12) { out.push({ a: t, b: s.a - 9, kind: 'wide', x: s.x, y: s.y }); if (who !== null) out.push({ a: s.a - 9, b: s.a, kind: 'walk', id: who }); else out[out.length - 1].b = s.a; } else if (gap > 2.5) out.push(who !== null ? { a: t, b: s.a, kind: 'walk', id: who } : { a: t, b: s.a, kind: 'wide', x: s.x, y: s.y }); else if (out.length) out[out.length - 1].b = s.a; else s.a = 0;
      if (s.by !== null) { out.push({ ...s, kind: 'over', b: s.t - .9 }); out.push({ ...s, a: s.t - .9 }); } else out.push(s); t = s.b;
    }
    if (H.seconds > t + .1) out.push({ a: t, b: H.seconds + 60, kind: 'wide', x: null, y: null }); return out;
  }
  const shotAt = (t        )      => { const L = E.shots; let a = 0, b = L.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (L[m].a <= t) a = m; else b = m - 1; } return L[a] || null; };

  /* ---- the stand -------------------------------------------------------------------------------------------------------------------- */
  /* the ground, or the face of the sea where that is the higher */
  let g      = null; const up = (x        , y        )         => Math.max(g.heightAt ? g.heightAt(x, y) : 0, g.shore ? g.shore.level : -1e9);
  /* how well a point is seen through smoke and dust: with half of its light come through a man is a good dark shape, so half is as good as all */
  const SF = root.CinderSmokeField, through = (x        , y        , z        , p          )         => (SF && g.smokeField ? Math.min(1, 2 * Math.exp(-SF.depth(g.smokeField, x, y, z, p[0], p[1], p[2], undefined, 5))) : 1);
  const tall = (u     )         => (u.posture === 'prone' ? .35 : u.posture === 'crouch' ? 1 : 1.5), foot = (u     )         => up(u.x, u.y) + (u.perchZ || 0);   // (foot: the ground, or the floor or the roof he is on)
  /* what a man is aboard; and the hulls near what is to be shown, which stop a camera as they would a man (the battle's line of sight
     is for men looking for men, and goes through a lorry) */
  const boats = ()        => (g.landing && g.landing.craft) || [];
  const ride = (u     )      => (u && u.mounted != null ? (g.vehicles || []).find((v     ) => v.id === u.mounted) || (u.embarkedUnit ? boats().find((c     ) => c.men && c.men.includes(u.id)) : null) || null : null);
  let near        = []; const about = (x        , y        , r        , but     , a      , b      )       => { near = (g.hulls ? g.hulls() : g.vehicles || []).concat(boats()).filter((v     ) => v !== but && Math.hypot(v.x - x, v.y - y) < r); others(x, y, r, a, b); };
  /* and the other men near, up or down (but not a and b, who are to be shown): where each stands, his feet and the top of him */
  let crowd           = []; const GIRTH = .34; function others(x        , y        , r        , a     , b     )       {
    crowd = []; for (const o of g.units) if (o && o !== a && o !== b && !o.unmanned && !o.embarkedUnit && Math.abs(o.x - x) < r && Math.abs(o.y - y) < r) { const z = foot(o); crowd.push(o.x, o.y, z, z + (o.alive ? tall(o) + .25 : .4)); }
  }
  /* whether one of them is in the line from a to b */
  const hid = (ax        , ay        , az        , bx        , by        , bz        )          => {
    const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy); if (l < .5) return false; const c = dx / l, n = dy / l;
    for (let i = 0; i < crowd.length; i += 4) { const px = crowd[i] - ax, py = crowd[i + 1] - ay, d = px * c + py * n; if (d <= 0 || d > l - .3 || Math.abs(py * c - px * n) > GIRTH) continue; const z = az + (bz - az) * d / l; if (z > crowd[i + 2] && z < crowd[i + 3]) return true; }
    return false;
  };
  /* and how much of a picture taken from there, looking to (bx, by), those right at the lens would fill */
  const LENS = 2.6, close = (ax        , ay        , az        , bx        , by        )         => {
    const l = Math.hypot(bx - ax, by - ay) || 1, c = (bx - ax) / l, n = (by - ay) / l; let v = 0;
    for (let i = 0; i < crowd.length; i += 4) { const px = crowd[i] - ax, py = crowd[i + 1] - ay, d = Math.hypot(px, py); if (d < LENS && az < crowd[i + 3] + .2 && az > crowd[i + 2] && (d < .7 || px * c + py * n > .7 * d)) v += d < .7 ? 3 : 1.4 * (1 - d / LENS) + .2; }
    return v;
  };
  const inHull = (x        , y        , z        , m        )          => { for (const v of near) { const dx = x - v.x, dy = y - v.y, c = Math.cos(v.angle || 0), n = Math.sin(v.angle || 0); if (Math.abs(dx * c + dy * n) < (v.w || 6) / 2 + m && Math.abs(dy * c - dx * n) < (v.d || 2.6) / 2 + m && z < up(v.x, v.y) + (v.h || 2.5) + m) return true; } return false; };
  const sees = (ax        , ay        , az        , bx        , by        , bz        )          => {
    if (near.length) { const n = Math.ceil(Math.hypot(bx - ax, by - ay) / .7); for (let i = 1; i < n; i++) { const t = i / n; if (inHull(ax + (bx - ax) * t, ay + (by - ay) * t, az + (bz - az) * t, 0)) return false; } }
    try { return !g.losBlocked({ x: ax, y: ay, z: az }, { x: bx, y: by, z: bz }, null, null); } catch (e) { return true; }
  };
  /* a man as four points to be seen: his head, his middle, and either side of him as it is looked at from (x, y) */
  const body = (u     , x        , y        )             => { const g0 = foot(u), h = tall(u), a = Math.atan2(u.y - y, u.x - x), c = Math.cos(a) * .32, n = Math.sin(a) * .32; return [[u.x, u.y, g0 + h, 1], [u.x, u.y, g0 + h * .55, 1], [u.x - n, u.y + c, g0 + h * .8, 1], [u.x + n, u.y - c, g0 + h * .8, 1]]; };
  const man = (id     )      => (id === null || id === undefined ? null : g.unitById(id));
  /* which way a man is going, or facing */
  const heading = (u     )         => { const dx = u.x - (E.wx ?? u.x), dy = u.y - (E.wy ?? u.y); return Math.hypot(dx, dy) > .25 ? Math.atan2(dy, dx) : u.angle || 0; };
  /* what a place is worth: what there is to be said for it, less a hull there or men at the lens, and all that is to be seen, each point as well as it is
     seen from there. What a man hides is worth a quarter: he may move */
  const worth = (x        , y        , z        , like        , on            )         => {
    let v = like - (near.length && inHull(x, y, z, .9) ? 6 : 0) - (crowd.length ? close(x, y, z, on[0][0], on[0][1]) : 0);
    for (const p of on) if (sees(x, y, z, p[0], p[1], p[2])) v += p[3] * through(x, y, z, p) * (crowd.length && hid(x, y, z, p[0], p[1], p[2]) ? .25 : 1); return v;
  };
  /* the best of some tens of places, for a shot as it begins */
  function stand(s     )      {
    const L        = [], put = (x        , y        , z        , like        , on            , o     )       => { if (!o.out && (x < 2 || y < 2 || x > g.map.w - 2 || y > g.map.h - 2)) like -= 3; let v = like; for (const p of on) v += p[3]; L.push({ v, x, y, z, like, on, ...o }); };
    /* The best of them. What a place is worth with everything seen from it is known at once (v), and a wall, a hull or dust can only take from that. So
       they are looked from in that order, and once none that is left could be better than the best is, the rest need not be looked from at all: the same
       place is found, with some tens of looks for it where there were hundreds */
    const best = ()      => { let b      = null; L.sort((p, q) => q.v - p.v); for (const c of L) { if (b && c.v <= b.v) break; c.v = worth(c.x, c.y, c.z, c.like, c.on); if (!b || c.v > b.v) b = c; } return b; };
    if (s.kind === 'over') {
      const u = man(s.by), v = man(s.id); if (!u || !v) return null; const V = ride(u), P = V || u, a = Math.atan2(v.y - P.y, v.x - P.x), c = Math.cos(a), n = Math.sin(a), h = V ? V.h || 2.5 : tall(u), far = foot(v) + tall(v); about(P.x, P.y, 30, V, u, v);
      /* over his shoulder; over the whole of what he fires from, if he is aboard something */
      for (const D of V ? [10, 13, 17] : [3.6, 5.2, 7.5]) for (const S of V ? [3, -3, 5.5, -5.5] : [1.1, -1.1, 2.4, -2.4]) for (const H of V ? [h + .8, h + 2.6] : [h * .5 + .95, h + 1.1, h + 2.6]) { const x = P.x - c * D - n * S, y = P.y - n * D + c * S, z = Math.max(up(x, y) + .5, foot(P) + H); put(x, y, z, -.12 * Math.abs(D - (V ? 12 : 4.6)) - .22 * (V ? H - h : H), [...(V ? [[V.x, V.y, up(V.x, V.y) + h, 4]] : body(u, x, y)), [v.x, v.y, far, 1.6]], { D, S, H }); } return best();
    }
    if (s.kind === 'met' || s.kind === 'spot') {
      const u = man(s.id), by = man(s.by), V = ride(u), P = V || u, x0 = P ? P.x : s.x, y0 = P ? P.y : s.y, z1 = P ? foot(P) : up(x0, y0), z0 = z1 + (V ? (V.h || 2.5) + .1 : 1.2), from = by ? Math.atan2(by.y - y0, by.x - x0) : 0, low = u && !V && u.posture === 'prone'; about(x0, y0, s.far ? 50 : 24, V, u);
      /* a man on his belly is looked down on: from as low as he is there is nothing but grass */
      for (let i = 0; i < 16; i++) for (const D of s.far ? [20, 30, 44] : V ? [9, 13, 18] : [4.5, 7, 11]) for (const H of s.far ? [4, 9, 16] : V ? [2, 3.6, 6] : [1.25, 1.9, 4]) { const a = i / 16 * 6.2832, x = x0 + Math.cos(a) * D, y = y0 + Math.sin(a) * D, z = Math.max(up(x, y) + .5, z1 + H); put(x, y, z, (by ? -.7 * Math.abs(Math.cos(a - from)) : 0) + (low ? .16 : -.05) * H - (s.far ? .012 * Math.abs(D - 28) : .05 * Math.abs(D - (V ? 12 : 6))), u && !V ? body(u, x, y) : [[x0, y0, z0, 4]], { a, D, H }); } return best();
    }
    if (s.kind === 'walk') { const u = man(s.id); if (!u) return null; const V = ride(u), P = V || u, h = V ? V.angle || 0 : heading(u); about(P.x, P.y, 24, V, u); for (const da of [1.75, -1.75, 2.5, -2.5, .8, -.8, 3.1]) for (const D of V ? [9, 13, 17] : [4.2, 6.5, 9.5]) for (const H of V ? [2.2, 4, 6.5] : [1.35, 2.4, 5]) { const a = h + da, x = P.x + Math.cos(a) * D, y = P.y + Math.sin(a) * D, z = Math.max(up(x, y) + .5, foot(P) + H); put(x, y, z, -.1 * Math.abs(D - (V ? 12 : 5.5)) - .12 * H, V ? [[V.x, V.y, up(V.x, V.y) + (V.h || 2.5) + .1, 4]] : body(u, x, y), { da, D, H }); } return best(); }
    if (s.kind === 'boat') {
      /* those under way with men aboard, the next to land first, and the one it was with before all others; with what lies beyond the bow, and the boats
         beside it, in the picture */
      const left = (c     )         => (c.state === 'RUN_IN' ? Math.max(0, (c.stopX ?? 40) - c.x) : 0) - (c.men.length ? 120 : 0) - (c.id === E.boat ? 60 : 0), B = boats().filter((c     ) => c.alive !== false && (c.men.length || c.cargo) && (c.state === 'RUN_IN' || c.state === 'RAMP' || c.state === 'UNLOADING')).sort((p     , q     ) => left(p) - left(q)).slice(0, 6); near = []; crowd = [];
      B.forEach((c     , i        ) => { const h = c.angle || 0, z0 = up(c.x, c.y), top = z0 + (c.h || 2.4), go = Math.max(0, (c.stopX ?? 40) - c.x) + 22, sx = c.x + Math.cos(h) * go, sy = c.y + Math.sin(h) * go, on = [[c.x, c.y, top + .4, 3.4], [sx, sy, up(sx, sy) + 3, .8]]; for (const o of B) if (o !== c && Math.hypot(o.x - c.x, o.y - c.y) < 70) on.push([o.x, o.y, up(o.x, o.y) + 2.6, .3]); const F0 = 7.5 + (c.w || 11) * .55;
        for (const [da, k, H] of s.over ? [[3.14, 1, 2], [2.75, 1, 2], [-2.75, 1, 2], [2.9, 1.35, 3.4], [-2.9, 1.35, 3.4]] : [[1.95, 1, .4], [-1.95, 1, .4], [2.3, 1.15, 1.2], [-2.3, 1.15, 1.2], [1.2, 1.1, .3], [-1.2, 1.1, .3]]) { const x = c.x + Math.cos(h + da) * F0 * k, y = c.y + Math.sin(h + da) * F0 * k; put(x, y, Math.max(up(x, y) + .9, top + H), -.25 * i - .1 * Math.abs(k - 1), on, { da, D: F0 * k, H: (c.h || 2.4) + H, boat: c.id, over: s.over, out: true }); } });
      const q = best(); if (q) E.boat = q.boat; return q;
    }
    /* the whole ground, over the middle of the men still up and ashore: from behind the first side's shoulder, or from where more of them are to be seen */
    let x = 0, y = 0, n = 0, bx = 0, by = 0, bn = 0; let U = g.units.filter((u     ) => u && u.alive && !u.unmanned && !u.embarkedUnit); if (!U.length) U = g.units.filter((u     ) => u && u.alive && !u.unmanned); for (const u of U) { x += u.x; y += u.y; n++; if (u.team === 0) { bx += u.x; by += u.y; bn++; } } if (!n) return null; x /= n; y /= n; const w = Math.max(g.map.w, g.map.h), D = clamp(w * .34, 60, 330), a = bn ? Math.atan2(by / bn - y, bx / bn - x) + .6 : .8; if (s.x !== null && s.x !== undefined) { x = x * .5 + s.x * .5; y = y * .5 + s.y * .5; }
    const some             = [], each = Math.ceil(U.length / 12); for (let i = 0; i < U.length; i += each) some.push([U[i].x, U[i].y, up(U[i].x, U[i].y) + 1.2, 6 * each / U.length]); near = []; crowd = [];
    for (let i = 0; i < 12; i++) for (const k of [.42, .62]) { const b = a + i / 12 * 6.2832, X = x + Math.cos(b) * D, Y = y + Math.sin(b) * D; put(X, Y, up(clamp(X, 0, g.map.w), clamp(Y, 0, g.map.h)) + D * k, .9 * Math.cos(b - a) - (k > .5 ? .3 : 0), some, { wide: true, cx: x, cy: y, a: b, D, H: D * k, out: true }); }
    const q = best(); q.v = 9; return q;
  }
  /* where the camera wants to be for a shot at this moment, and what it looks at */
  function want(s     , q     , age        )      {
    if (s.kind === 'over') { const w0 = man(s.by), v = man(s.id), u = ride(w0) || w0; if (!u || !v) return null; const a = Math.atan2(v.y - u.y, v.x - u.x), c = Math.cos(a), n = Math.sin(a), x = u.x - c * q.D - n * q.S, y = u.y - n * q.D + c * q.S, d = Math.hypot(v.x - u.x, v.y - u.y), k = Math.min(1, 14 / Math.max(1, d)); return { x, y, z: Math.max(up(x, y) + .45, foot(u) + q.H), lx: v.x, ly: v.y, lz: (foot(v) + 1) * (1 - k * .4) + (foot(u) + (u === w0 ? tall(u) : u.h || 2.5)) * k * .4, f: MM(30 + Math.min(16, age * 2.6)), who: w0, on: v, d }; }
    if (s.kind === 'met' || s.kind === 'spot') { const u = man(s.id), V = ride(u), P = V || u, x0 = P ? P.x : s.x, y0 = P ? P.y : s.y, in2 = 1 - Math.min(.22, age * .035), x = x0 + (q.x - x0) * in2, y = y0 + (q.y - y0) * in2; return { x, y, z: Math.max(up(x, y) + .45, q.z), lx: x0, ly: y0, lz: (P ? foot(P) : up(x0, y0)) + (V ? (V.h || 2.5) * .6 : u ? Math.max(.4, tall(u) * .62) : 1), f: MM(s.far ? 32 : 36), who: u }; }
    if (s.kind === 'walk') { const u = man(s.id); if (!u) return null; const V = ride(u), P = V || u, h = V ? V.angle || 0 : heading(u), a = (E.h = turnTo(E.h ?? h, h, .02)) + q.da, x = P.x + Math.cos(a) * q.D, y = P.y + Math.sin(a) * q.D; return { x, y, z: Math.max(up(x, y) + .45, foot(P) + q.H), lx: P.x, ly: P.y, lz: foot(P) + (V ? (V.h || 2.5) * .65 : tall(u) * .72), f: MM(35), who: u }; }
    if (s.kind === 'boat') { const c = boats().find((k     ) => k.id === q.boat); if (!c) return null; const h = c.angle || 0, a = (E.h = turnTo(E.h ?? h, h, .02)) + q.da, x = c.x + Math.cos(a) * q.D, y = c.y + Math.sin(a) * q.D, z = up(c.x, c.y), n = c.men ? c.men.length : 0, k = q.over ? 24 : 2; return { x, y, z: Math.max(up(x, y) + .8, z + q.H), lx: c.x + Math.cos(h) * k, ly: c.y + Math.sin(h) * k, lz: z + (q.over ? 2.4 : (c.h || 2.4) * .7), f: MM(q.over ? 26 : 32), boat: c, says: (c.kind === 'lct' ? 'Tank landing craft|' : 'Landing craft|') + (n ? n + (n === 1 ? ' man aboard' : ' men aboard') : c.cargo ? (Array.isArray(c.cargo) ? c.cargo.length + ' vehicles' : 'a vehicle') + ' aboard' : 'empty') }; }
    const a = q.a + age * .012; const x = q.cx + Math.cos(a) * q.D, y = q.cy + Math.sin(a) * q.D; return { x, y, z: up(clamp(x, 0, g.map.w), clamp(y, 0, g.map.h)) + q.H, lx: q.cx, ly: q.cy, lz: up(q.cx, q.cy), f: MM(24) };
  }
  const turnTo = (a        , b        , k        )         => { let d = (b - a) % 6.28319; if (d > 3.14159) d -= 6.28319; else if (d < -3.14159) d += 6.28319; return a + d * k; };

  /* ---- each picture --------------------------------------------------------------------------------------------------------------------- */
  const label = document.createElement('div'); label.id = 'foWho'; document.body.append(label); let said = '';
  const ROLES      = { RIFLE: 'rifleman', MG: 'machine gunner', AT: 'anti-tank gunner', SCOUT: 'scout', MEDIC: 'medic', ENGINEER: 'engineer', SNIPER: 'sniper', MARKSMAN: 'marksman', GRENADIER: 'grenadier', LEADER: 'section leader', OFFICER: 'officer', CREW: 'crewman', DRIVER: 'driver', MORTAR: 'mortarman' }; const roleOf = (u     )         => { const r = String(u.role || u.weapon || ''); return ROLES[r] || (r === r.toUpperCase() ? r.toLowerCase() : r); }; const says = (w     )       => { const u = w && w.who, t = w && w.says ? w.says : !u ? '' : (u.name || (u.person && u.person.name) || '') + '|' + [u.squad ? String(u.squad).toLowerCase().replace(/^./, (c        ) => c.toUpperCase()) : '', roleOf(u)].filter(Boolean).join(', ') + (w.on ? ' · ' + Math.round(w.d) + ' m' : ''); if (t === said) return; said = t; label.textContent = ''; if (!t) { label.classList.remove('on'); return; } const [a, b] = t.split('|'), n = document.createElement('b'); n.textContent = a; n.className = 's' + (u || w.boat).team; label.append(n, document.createTextNode(b)); label.classList.add('on'); };
  let wide      = null;
  /* what was planned is not to be seen from anywhere: the best of what else happens in that time that is; or a boat coming in; or the whole ground */
  const POOR = 2.5; function instead(s     , t        )       {
    const of = s.of || s, put = (k     , q     )       => { const n = { ...k, a: of.a, b: of.b, of }, i = E.shots.indexOf(s); if (i >= 0) E.shots[i] = n; E.shot = n; E.stand = q; E.h = null; E.wx = E.wy = undefined; E.fresh = true; };
    const C = E.all.filter((c     ) => c.kind !== 'boat' && c.t !== of.t && c.t > t - .8 && c.t < Math.max(of.b, t + 4)).sort((p     , q     ) => q.w - p.w).slice(0, 5);
    for (const c of C) { E.h = null; const k = c.by !== null && c.t - t > 1.6 ? { ...c, kind: 'over' } : c, q = stand(k); if (q && q.v >= POOR + .4) return put(k, q); }
    if (boats().length) { const k = { kind: 'boat', over: false, id: null, by: null, x: null, y: null }, q = stand(k); if (q && q.v >= POOR + .4) return put(k, q); }
    const k = { kind: 'wide', id: null, by: null, x: of.x ?? null, y: of.y ?? null }; put(k, stand(k));
  }
  function drive()       {
    const c = TP.play; if (!c || !E.on) return; g = c.sim; const t = c.time, now = performance.now(), dt = clamp((now - E.at) / 1000, 0, .1); E.at = now; if (c.jump) return;
    /* faster than twice real time there is no following a man: the whole ground instead */
    let s = speed > 2.01 ? (wide || (wide = { kind: 'wide', a: 0, b: 1e9, x: null, y: null })) : shotAt(t); if (!s) return; if (s !== E.shot) { const from = E.shot; E.shot = s; E.h = null; if (!from || from.id !== s.id) E.wx = E.wy = undefined; E.stand = stand(s); E.began = now; E.blind = 0; E.fresh = !(from && from.kind === 'walk' && s.kind === 'over' && from.id === s.by); if (!E.stand || (E.stand.v < POOR && !E.stand.wide)) { instead(s, t); s = E.shot; } } if (!E.stand) return;
    if (!paused) E.age = (now - E.began) / 1000; const w = want(s, E.stand, E.age || 0); if (!w) return; const yaw = Math.atan2(w.ly - w.y, w.lx - w.x), k1 = 1 - Math.exp(-dt / .45), k2 = 1 - Math.exp(-dt / .28);
    if (E.fresh) { E.fresh = false; F.x = w.x; F.y = w.y; F.z = w.z; F.yaw = yaw; F.pitch = Math.atan2(w.lz - w.z, Math.hypot(w.lx - w.x, w.ly - w.y)); F.fovY = w.f; }
    else { F.x += (w.x - F.x) * k1; F.y += (w.y - F.y) * k1; F.z += (w.z - F.z) * k1; F.yaw = turnTo(F.yaw, Math.atan2(w.ly - F.y, w.lx - F.x), k2); F.pitch += (clamp(Math.atan2(w.lz - F.z, Math.hypot(w.lx - F.x, w.ly - F.y)), -1.5, 1.5) - F.pitch) * k2; F.fovY += (w.f - F.fovY) * k1; }
    F.vx = F.vy = F.vz = 0; says(w);
    /* walked behind something: another place, when it has been hidden for most of a second; or for three in dust, which passes; or for two by men, if there
       is a place a good deal better */
    if (now - (E.looked || 0) > (E.every || 220) && !E.stand.wide) { const u = w.who; if (u && Math.hypot(u.x - (E.wx ?? 1e9), u.y - (E.wy ?? 1e9)) > .6) { E.wx = u.x; E.wy = u.y; } const V = ride(u); about(w.lx, w.ly, 24, V, u, w.on); const o = u || w.boat, at = [o ? o.x : w.lx, o ? o.y : w.ly, u ? foot(u) + tall(u) : o ? up(o.x, o.y) + (o.h || 2.4) + .4 : w.lz], wall = !V && !w.boat && !sees(F.x, F.y, F.z, at[0], at[1], at[2]), men = !wall && !w.boat && !!u && (hid(F.x, F.y, F.z, at[0], at[1], at[2]) || close(F.x, F.y, F.z, at[0], at[1]) > 1.1); E.blind = !wall && !men && through(F.x, F.y, F.z, at) > .3 ? 0 : E.blind + (now - (E.looked || now)) * (wall ? 1 : men ? .45 : .3); E.looked = now; if (E.blind > 850) { E.blind = 0; const here = men ? worth(F.x, F.y, F.z, 0, V ? [[at[0], at[1], at[2], 4]] : body(u, F.x, F.y)) + .8 : 0, q = stand(s); if (q && q.v > Math.max(POOR + .4, here)) { E.stand = q; E.fresh = true; } else if (!men && s.b - t > 1.5) instead(s, t); } /* (not oftener than it can afford: while walls are falling a line of sight has its walls to look up afresh) */ E.every = clamp(70 * (performance.now() - now), 220, 700); }
  }
  const base = F.step; F.step = function (t        )       { base.call(F, t); if (E.on) try { drive(); } catch (e) { console.error(e); E.set(false); } };

  /* ---- on, off, and a hand on it ----------------------------------------------------------------------------------------------------------- */
  E.set = (on         , hand          )       => {
    if (on === E.on) return; const c = TP.play;
    if (on) { if (!c) return; E.shots = plan(c.head, c.sim); E.shot = null; E.at = performance.now(); E.own = !FC.active(); F.held = true; if (E.own) FC.enter(); if (!FC.active()) { F.held = false; return; } E.on = true; }
    else { E.on = false; F.held = false; label.classList.remove('on'); said = ''; F.vx = F.vy = F.vz = 0; if (!hand && E.own) FC.exit(); } if (UI.bar && UI.bar.follow) UI.bar.follow.classList.toggle('on', E.on);
  };
  E.plan = plan;
  const FLY = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
  addEventListener('keydown', (e     ) => { if (!E.on || e.ctrlKey || e.metaKey || e.altKey || (e.target && e.target.matches && e.target.matches('input,select,textarea'))) return; if (FLY.has(e.code)) { e.stopImmediatePropagation(); E.set(false, true); } else if (e.code === 'Escape' || e.code === 'Backslash') { e.preventDefault(); e.stopImmediatePropagation(); E.set(false); } }, true);
  addEventListener('pointerdown', (e     ) => { if (!E.on || !e.target || e.target.id !== 'battlefield') return; e.preventDefault(); e.stopImmediatePropagation(); E.set(false, true); e.target.dispatchEvent(new PointerEvent('pointerdown', e)); }, true);
  TP.watchers.push((what        ) => { if (what === 'closed' || what === 'failed' || what === 'taken') { if (E.on) E.set(false, true); } else if (what === 'opened') { wide = null; if (E.on) { const own = E.own; E.on = false; E.set(true); E.own = E.own || own; } }   /* (another battle has put the camera back over its map: FOLLOW goes in again) */
    else if (what === 'there') { E.shot = null; E.wx = E.wy = undefined; } });
})(typeof globalThis !== 'undefined' ? globalThis : this);
