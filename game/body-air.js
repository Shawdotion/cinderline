/* GENERATED from src/body-air.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* body-air.ts (Gunsmoke 7.405): the air that solid things move as they go through it, and that a burst throws out.

   Smoke shows what the air is doing, and air does not stand still while a man walks through it or a gun is swung in it. What
   he is about to fill has to get out of his way, what he leaves has to be filled, and his back drags some of it after him.
   This is that air, one model of it for whatever hangs in it: the smoke of the guns (gun-gas.ts) and a grenade's cloud
   (smoke-look.ts). It goes by how fast a thing moves against the wind, so a man standing in a breeze has the same air about
   him as one walking through still air at that pace, and the smoke parts round him as it blows by.

   Everything solid is made of RODS: straight pieces, each with an axis, a length and a section across it, round or longer
   one way than the other (an ellipse). A man is as he is drawn: his trunk with his carrier on it, his head, his pack, his two
   arms and his two legs in two pieces each, every one where his own joints have it in this picture, so that a leg swung
   through goes twice as fast as he does and the one he stands on is still. A gun is three, its barrel, its body and its
   stock; what a man strikes with is one, a grenade in the air a very short one, a vehicle one as long as it is. Nothing is
   wider than what is seen: smoke comes up to his sleeve, and goes round it. Along its own axis a rod slips through the
   air; across it, it has to push. All of them do the same three things, each at its own size:

     THE PUSH       What a rod is about to fill has to get out of its way, and what it leaves has to be filled. The air's way
                    of doing that round an ellipse is known exactly: with z a place across the rod (as a complex number,
                    from its middle, x along the long way of it), A and B its half-widths, R = (A + B) / 2 and
                    k2 = (A2 - B2) / 4,
                        zeta = (z + sqrt(z2 - 4 k2)) / 2,   vx - i vy = (U R2 - U* k2) / (zeta2 - k2)
                    (Joukowski's map, which makes the ellipse a circle). On its front the air goes just as fast as the rod does,
                    and not a finger's breadth sooner; on its sides it slides back past; and it falls off as the square of
                    the distance: half a metre from a man's middle, a fifth of his pace, at a metre a twentieth. A rod is not
                    endless: its hold on the air is the share F of an endless one's that its length is seen as from
                    there (F = half of (L - s) / sqrt(r2 + (L - s)2) + (L + s) / sqrt(r2 + (L + s)2)), half of it at its ends,
                    where the air goes over his head and down behind it.
     THE SWIRLS     A blunt back sheds the air that slid past it. It rolls up behind his left shoulder and behind his right
                    by turns, each of them turning inward, forward along his path, until it is as strong as 2.1 U D (m2/s, D
                    the rod's breadth across its way) and is left behind: one every 2.5 D of the way (0.2 U / D a second to a
                    side, as a post in a stream does it: Strouhal's number), 1.2 m for a man's trunk, a hand's breadth or two for a
                    leg or a gun. Between the two rows the air is drawn after him. Each then goes where the air takes it (the wind, and the swirls round it), spreads, by 0.1 of its
                    strength in m2 of core a second, and dies in some 25 D of the way: a trunk's in eight seconds, a gun's in
                    one or two. His arms and his pack lie against him, and shed nothing of their own.
     WHAT FOLLOWS   He pushes on the air, and what he has pushed goes on after him when he has gone: 0.42 U D m2/s of it for
                    each metre of his height, half of Cd U D at a Cd of 0.85, and it only slows as it widens. (A swirl alone takes as
                    much air back outside it as it brings on inside.) So each swirl has its share, half of D times its
                    strength, going his way in a bell about it that is as wide as he is at first:
                        u = 0.5 D G / (pi b2) exp(-r2 / b2),   b2 = its core's square + 0.4 D2
                    four tenths of his pace a metre behind him, a sixth of it at three, for as long as the swirl lasts: that is the
                    smoke that comes along after him, and goes on past him when he stops.
     THE WASH       What is short lets the air over its top as well as round its sides, and that comes down behind it: over a
                    man's shoulders, at about a quarter of his pace, some three of his widths long. It is two swirls lying along his
                    way, one from each shoulder, turning down between them: 0.28 U D each. So smoke that hung over his head is
                    drawn down after him.
     THE STIRRING   The rest of the work done on the air is small eddies: 0.12 U3 / D m2/s3 at its back, dying off as (1 + t U
                    / 1.3 D)^-2.2. A walk leaves the air for a second a hundred times as churned as a light wind has it.

     A BURST        throws the air out as its wave goes by, by I / (rho c) of the wave's own push I (the battle's, blast-throw.ts:
                    5 cm at 3 m from a hand grenade), and draws it back in the slack behind; and it leaves its fireball's
                    room, 1.6 W^(1/3) m of radius, which everything round it has had to make way for.

   A post's figures are the textbooks'; a man's drag is measured (0.9 to 1.3 standing, about 0.7 walking and running); his
   swirls as such are not, and are taken to be a post's. No dice: the same men on the same ways leave the same air. The page
   asks for it (gunsmoke-fx.ts hands it what moves, as it is drawn); nothing in it knows of the page. Switch:
   CinderBodyAir.model.on. */
(function (root     ) {
  'use strict';
  const PI = Math.PI, exp = Math.exp, sqrt = Math.sqrt, cbrt = Math.cbrt, min = Math.min, max = Math.max, abs = Math.abs;
  const M = {
    on: true,
    turns: .2, turn: 2.1,        // swirls a second to a side, times D / U; how strong one is when it goes, over U D
    along: .5,                   // ...how much air goes on with it the way it was made, over its strength times D
    tip: .28,                    // ...and how strong the two that lie along its way are, from the top of a short one
    core: .3, spread: .1,        // a new swirl's core over D; m2 its core's square grows a second for each m2/s of its strength
    last: 25,                    // D of the way it takes a swirl to die to a third
    stir: .12, calm: 1.3,        // how hard the air at its back is churned (over U3 / D), and D of the way till that has begun to die
    slow: .18,                   // m/s against the air: slower than this it sheds nothing
    quick: .07,                  // s over which a speed is taken: a step's own jerk is not a man's speed
    ball: 1.6,                   // m of fireball for the cube root of a kilogramme
    rods: 160, swirls: 130,      // the most of each kept
    block: .9, least: .012,      // m: the blocks it is asked by, and m/s: a swirl that would do less than this in one is left out there (ASKING FOR THE AIR)
  };

  /* a rod: its middle, its axis and half its length; its section's half-widths, A along h and B along p, both square to its axis; its
     speed, and against the air across its axis: how fast, which way (d) and to that way's left (n); half its breadth across its way (w) and
     half its depth along it (e); what the push goes by (rr = R2, kk = k2 and its strength, n1 and n2; low, the least zeta2 - k2 is on its
     skin); whether it sheds, and what it is shedding */
                                                                                                                                                                                                                 
                                                                                                                                                                                                                                                             
                                                                                                                            
  /* one of the blocks the air is asked by: which, as of when; the rods that reach it and the swirls that do (where each is in SW) */
                                                                                               
  /* the rods of one man or one gun, and the box that all they do to the air is in */
                                                                                                         
                                                                                                                                                                                                                                                                                          
                                                                                                                                                     

  function world()      {
    const rods                = new Map(), all        = [], wholes          = [], swirls          = [], bursts          = [];
    /* the two swirls each rod is still making, as swirls */
    const made          = []; let frame = 0, last = 1 / 60;
    const w      = { t: 0, vx: 0, vy: 0, vz: 0, eps: 0, swirls, rods: all, bursts };

    const swirl = ()        => ({ ax: 0, ay: 0, az: 0, x: 0, y: 0, z: 0, kx: 0, ky: 0, kz: 1, L: 0, fade: .35, g: 0, c2: 1, R2: 0, die: 0, grow: 0, e: 0, te: 1, t: 0, ux: 0, uy: 0, uz: 0 });
    /* the swirl on one side of a rod as it stands: how far on it is (0 to 1) is how far back it has come */
    function making(B     , side        , g        , o       )        {
      const D = 2 * B.w, full = M.turn * max(B.U, .3) * D, s = min(1, g / full), back = .8 * B.e + .8 * D * s, off = side * B.w;
      o.x = B.x - B.dx * back + B.nx * off; o.y = B.y - B.dy * back + B.ny * off; o.z = B.z - B.dz * back + B.nz * off; o.kx = B.kx; o.ky = B.ky; o.kz = B.kz; o.L = B.L; o.fade = B.fade; o.g = side * g;
      { const a = M.along * D; o.ax = B.dx * a; o.ay = B.dy * a; o.az = B.dz * a; }
      o.c2 = M.core * D * M.core * D; o.R2 = 16 * D * D; o.die = B.U / (M.last * D); o.grow = M.spread * g; o.e = M.stir * B.U * B.U * B.U / D * s; o.te = M.calm * D / max(B.U, .3); o.t = 0;
      return o;
    }
    /* one of the two that lie along its way, from its back to where the last was left */
    function lying(B     , side        , o       )        {
      const D = 2 * B.w, back = .8 * B.e + .5 * B.way, off = side * .3 * D, up = B.top;
      o.x = B.x - B.dx * back + B.nx * off + B.kx * up; o.y = B.y - B.dy * back + B.ny * off + B.ky * up; o.z = B.z - B.dz * back + B.nz * off + B.kz * up; o.kx = B.dx; o.ky = B.dy; o.kz = B.dz; o.L = .5 * B.way; o.fade = min(.3, .4 * D); o.g = side * M.tip * B.U * D;
      o.c2 = .04 * D * D; o.R2 = 9 * D * D; o.die = B.U / (.4 * M.last * D); o.grow = M.spread * abs(o.g); o.e = 0; o.te = 1; o.t = 0; return o;
    }
    function leave(B     , side        , g        )       { if (g > .02) { const o = making(B, side, g, swirl()); o.t = w.t; swirls.push(o); } }

    /* WHAT MOVES, as it stands now, dt seconds after the last time. `list`: {id, of (whose piece it is: a man's all have the
       same), x, y, z (its middle), kx, ky, kz (its axis; upright if not said), L (half its length), a (its half-width), l and hx,
       hy, hz (how much more than that it is one way across its axis, and which way), broad (half its breadth that way as its
       back sees it, if that is more: his shoulders'), sheds (false: it lies against something that does), quick, leap}; `wind`
       (x, y, z) gives {wx, wy, wz}; `wanted` (x, y, r), if there is one, whether there is anything within r of a place for a swirl
       to move: one with nothing is let go. One not in the list any more leaves behind it what it was making. */
    function move(list       , dt        , wind                                          , wanted                                               )       {
      frame++; if (!(dt > 0)) return; dt = min(dt, .25); w.t += dt; last = dt;
      const n = Math.ceil(dt / .034), h = dt / n; let G               = null, of      = NaN; wholes.length = 0; all.length = 0;
      for (const o of list) {
        let B = rods.get(o.id);
        const far = B ? abs(o.x - B.x) + abs(o.y - B.y) + abs(o.z - B.z) > (o.leap || 16) * dt + .6 : true;      // (come from nowhere: nobody walked that)
        if (!B || far) {
          B = { id: o.id, of: o.of, x: o.x, y: o.y, z: o.z, kx: 0, ky: 0, kz: 1, L: o.L, A: o.a, B: o.a, hx: 1, hy: 0, hz: 0, px: 0, py: 1, pz: 0, vx: o.vx || 0, vy: o.vy || 0, vz: o.vz || 0, wx: 0, wy: 0, wz: 0, U: 0, dx: 1, dy: 0, dz: 0, nx: 0, ny: 1, nz: 0,
            w: o.a, e: o.a, rr: 0, kk: 0, n1: 0, n2: 0, low: 1, R2: 0, sheds: true, top: 0, way: 0, fade: 0, ph: 0, side: 1, g0: 0, g1: 0, seen: 0 };
          rods.set(o.id, B);
        } else { const k = (1 - exp(-dt / (o.quick || M.quick))); B.vx += ((o.x - B.x) / dt - B.vx) * k; B.vy += ((o.y - B.y) / dt - B.vy) * k; B.vz += ((o.z - B.z) / dt - B.vz) * k; }
        const x0 = B.x, y0 = B.y, z0 = B.z, more = o.l || 0; B.seen = frame; B.L = o.L; B.A = o.a + more; B.B = o.a; B.sheds = o.sheds !== false; B.top = o.top || 0; B.fade = min(.35, 1.5 * B.A);
        if (o.kz == null) { B.kx = B.ky = 0; B.kz = 1; } else { B.kx = o.kx; B.ky = o.ky; B.kz = o.kz; }
        /* the long way across it, square to its axis (any way, for a round one), and the short */
        let ax = more ? o.hx : abs(B.kx) < .8 ? 1 : 0, ay = more ? o.hy : ax ? 0 : 1, az = more ? o.hz || 0 : 0; const s0 = ax * B.kx + ay * B.ky + az * B.kz; ax -= s0 * B.kx; ay -= s0 * B.ky; az -= s0 * B.kz; const al = sqrt(ax * ax + ay * ay + az * az) || 1;
        B.hx = ax /= al; B.hy = ay /= al; B.hz = az /= al; B.px = B.ky * az - B.kz * ay; B.py = B.kz * ax - B.kx * az; B.pz = B.kx * ay - B.ky * ax;
        const v = wind(o.x, o.y, o.z); B.wx = v.wx; B.wy = v.wy; B.wz = v.wz || 0;
        let rx = B.vx - B.wx, ry = B.vy - B.wy, rz = B.vz - B.wz; const s = rx * B.kx + ry * B.ky + rz * B.kz; rx -= s * B.kx; ry -= s * B.ky; rz -= s * B.kz;
        const U = B.U = sqrt(rx * rx + ry * ry + rz * rz);
        if (U > .02) { B.dx = rx / U; B.dy = ry / U; B.dz = rz / U; } else { const q = B.dx * B.kx + B.dy * B.ky + B.dz * B.kz; B.dx -= q * B.kx; B.dy -= q * B.ky; B.dz -= q * B.kz; }
        B.nx = B.ky * B.dz - B.kz * B.dy; B.ny = B.kz * B.dx - B.kx * B.dz; B.nz = B.kx * B.dy - B.ky * B.dx;
        const u1 = rx * B.hx + ry * B.hy + rz * B.hz, u2 = rx * B.px + ry * B.py + rz * B.pz, half = .5 * (B.A + B.B); B.rr = half * half; B.kk = .25 * (B.A * B.A - B.B * B.B); B.n1 = u1 * (B.rr - B.kk); B.n2 = u2 * (B.rr + B.kk); B.low = B.B * half;
        const nh = B.nx * B.hx + B.ny * B.hy + B.nz * B.hz, np = B.nx * B.px + B.ny * B.py + B.nz * B.pz, wide = max(B.A, o.broad || 0);
        B.w = sqrt(wide * wide * nh * nh + B.B * B.B * np * np); B.e = sqrt(B.A * B.A * np * np + B.B * B.B * nh * nh); B.R2 = 49 * B.A * B.A;
        const D = 2 * B.w;
        for (let i = 1; i <= n; i++) {
          const f = far ? 1 : i / n; B.x = x0 + (o.x - x0) * f; B.y = y0 + (o.y - y0) * f; B.z = z0 + (o.z - z0) * f;
          if (!B.sheds) continue;
          /* it has stopped, or turned back on its way: what was coming off its back goes on without it */
          if (U < M.slow || U * M.turn * D < .4 * B.g0) { if (B.g0 > 0 || B.g1 > 0) { leave(B, B.side, B.g0); leave(B, -B.side, B.g1); B.g0 = B.g1 = 0; B.ph = 0; } if (U < M.slow) continue; }
          if (B.top) { B.way += U * h; if (B.way > 3 * D) { for (const s of [-1, 1]) { const o = lying(B, s, swirl()); o.t = w.t; swirls.push(o); } B.way = 0; } }
          const q = M.turns * M.turn * U * U * h; B.g0 += q; B.g1 += q; B.ph += 2 * M.turns * U / D * h;
          if (B.ph >= 1) { B.ph = min(1, B.ph - 1); leave(B, B.side, min(B.g0, 1.15 * M.turn * U * D)); B.side = -B.side; B.g0 = B.g1; B.g1 = 0; }
        }
        all.push(B);
        const R = 7 * B.A, X = R + B.L * abs(B.kx), Y = R + B.L * abs(B.ky), Z = R + B.L * abs(B.kz);
        if (!G || o.of == null || o.of !== of) { wholes.push(G = { x0: 1e9, y0: 1e9, z0: 1e9, x1: -1e9, y1: -1e9, z1: -1e9, rods: [] }); of = o.of; }
        G.rods.push(B); if (B.x - X < G.x0) G.x0 = B.x - X; if (B.y - Y < G.y0) G.y0 = B.y - Y; if (B.z - Z < G.z0) G.z0 = B.z - Z; if (B.x + X > G.x1) G.x1 = B.x + X; if (B.y + Y > G.y1) G.y1 = B.y + Y; if (B.z + Z > G.z1) G.z1 = B.z + Z;
      }
      for (const [id, B] of rods) if (B.seen !== frame) { leave(B, B.side, B.g0); leave(B, -B.side, B.g1); rods.delete(id); }
      /* the swirls: where the air takes them, the swirls about them in it; wider and weaker */
      /* two of a kind that have run into one another are one: as strong as both, where the two of them balance (a leg sheds several a
         stride) */
      if (frame % 4 === 0) for (let i = 0; i < swirls.length; i++) for (let j = swirls.length - 1; j > i; j--) {
        const a = swirls[i], b = swirls[j], x = b.x - a.x, y = b.y - a.y, z = b.z - a.z; if (a.g * b.g <= 0 || abs(x) > .6 || abs(y) > .6 || b.R2 > 4 * a.R2 || a.R2 > 4 * b.R2) continue;
        const s = x * a.kx + y * a.ky + z * a.kz, r2 = x * x + y * y + z * z - s * s; if (r2 > .4 * (a.c2 + b.c2) || abs(s) > .4 * (a.L + b.L) || a.kx * b.kx + a.ky * b.ky + a.kz * b.kz < .85) continue;
        const G = a.g + b.g, f = b.g / G; a.c2 = a.c2 * (1 - f) + b.c2 * f + f * (1 - f) * r2; a.x += x * f; a.y += y * f; a.z += z * f; a.ax += (b.ax - a.ax) * f; a.ay += (b.ay - a.ay) * f; a.az += (b.az - a.az) * f; a.g = G; a.L = max(a.L, b.L); a.R2 = max(a.R2, b.R2); a.die = a.die * (1 - f) + b.die * f; a.grow = max(a.grow, b.grow); a.e = max(a.e, b.e); a.t = max(a.t, b.t);
        swirls[j] = swirls[swirls.length - 1]; swirls.pop();
      }
      /* (each asks the others every other picture: it does not change its way in a thirtieth of a second. Those too weak to move another
         a centimetre in a second are not asked) */
      ready(false);
      for (let i = 0; i < swirls.length; i++) {
        const o = swirls[i]; if (o.t < w.t && (i + frame) & 1) continue; const v = wind(o.x, o.y, o.z), x = o.x, y = o.y; o.ux = v.wx; o.uy = v.wy; o.uz = v.wz || 0;
        for (let k = 0; k < swirls.length; k++) { const p = swirls[k], a = x - p.x, b = y - p.y; if (a > 2.5 || a < -2.5 || b > 2.5 || b < -2.5 || p === o || p.g < .06 && p.g > -.06) continue; if (turned(k * SN, x, y, o.z)) { o.ux += TX; o.uy += TY; o.uz += TZ; } }
      }
      for (let i = swirls.length - 1; i >= 0; i--) {
        const o = swirls[i]; o.x += o.ux * dt; o.y += o.uy * dt; o.z += o.uz * dt; o.g *= exp(-o.die * dt); o.c2 += o.grow * dt;
        if (abs(o.g) < .015 || abs(o.g) < .4 * sqrt(o.c2) || wanted && (i + frame) % 6 === 0 && !wanted(o.x, o.y, sqrt(o.R2))) {                                     // (it turns no faster than 4 cm/s)
           swirls[i] = swirls[swirls.length - 1]; swirls.pop(); }
      }
      while (swirls.length > M.swirls) { let k = 0; for (let i = 1; i < swirls.length; i++) if (abs(swirls[i].g) < abs(swirls[k].g)) k = i; swirls[k] = swirls[swirls.length - 1]; swirls.pop(); }
      made.length = 0; for (const B of all) if (B.sheds) { if (B.g0 > .015) made.push(making(B, B.side, B.g0, swirl())); if (B.g1 > .015) made.push(making(B, -B.side, B.g1, swirl())); if (B.top && B.way > .1 && B.U > M.slow) made.push(lying(B, -1, swirl()), lying(B, 1, swirl())); }
      for (let i = bursts.length - 1; i >= 0; i--) { const b = bursts[i]; b.a = b.b; b.b = w.t - b.t; if (b.a > .4) bursts.splice(i, 1); }
      ready(true);
    }

    /* A BURST of W kilogrammes at a place, `ago` seconds since; `push` (Z, W) the wave's own (Pa s) at Z m over the cube root of W */
    function burst(x        , y        , z        , W        , push                                  , ago = 0)       {
      const R = M.ball * cbrt(W); bursts.push({ x, y, z, W, R3: R * R * R, t: w.t - ago, a: 0, b: 0, push }); if (bursts.length > 12) bursts.shift();
    }
    /* how far it has thrown the air r metres off, t seconds after it */
    function thrown(b       , r        , t        )         {
      t -= r / 420; if (t <= 0) return 0; const q = cbrt(b.W), T = .012 * q + .004, k = t / T;
      return (cbrt(r * r * r + b.R3) - r) * (1 - exp(-t / .025)) + min(.5 * q, b.push(r / q, b.W) / 410) * k * exp(1 - k);
    }

    /* ASKING FOR THE AIR. A gun's smoke asks at some three thousand places in every picture, and with a squad going through it there
       are eighty rods and a hundred swirls about. So the room is asked by blocks, M.block across: which of them reach into a block
       is found when something in it is first asked for after anything has moved, and a place asks only those. The swirls'
       numbers lie side by side in SW, as they are used: where, which way, how far along it reaches and over what it tails off
       there, its strength over 2 pi, its core's square, its reach's square; how churned its middle is, and over what square of a width; what
       goes along with it. */
    const SN = 17, SW = new Float64Array(SN * (M.swirls + 4 * M.rods + 64)), H = M.block, BN = 1024, blocks          = []; let moved = 1, count = 0, here        = { i: 0, j: 0, k: 0, t: 0, rods: [], swirls: [] };
    let lx = 1e9, ly = 1e9, lz = 1e9, hx = -1e9, hy = -1e9, hz = -1e9;                       // the box all the swirls reach
    function ready(all         )       {
      let a = 0; moved = moved + 1 | 0; lx = ly = lz = 1e9; hx = hy = hz = -1e9;
      for (const L of all ? [swirls, made] : [swirls]) for (const o of L) {
        if (a + SN > SW.length) break; const g = 1 + (w.t - (o.t || w.t)) / o.te, E = o.L + o.fade, R = sqrt(o.R2), X = R + E * abs(o.kx), Y = R + E * abs(o.ky), Z = R + E * abs(o.kz);
        SW[a] = o.x; SW[a + 1] = o.y; SW[a + 2] = o.z; SW[a + 3] = o.kx; SW[a + 4] = o.ky; SW[a + 5] = o.kz; SW[a + 6] = E; SW[a + 7] = .5 / o.fade; SW[a + 8] = o.g / (2 * PI); SW[a + 9] = o.c2; SW[a + 10] = o.R2; SW[a + 11] = R;
        SW[a + 12] = o.e > 0 ? o.e / (g * g * Math.pow(g, .2)) : 0; SW[a + 13] = 1 / (6 * (2.5 * o.c2 + .6 * M.core * M.core * o.R2 * .0625)); { const f = .9375 * abs(o.g) / PI; SW[a + 14] = o.ax * f; SW[a + 15] = o.ay * f; SW[a + 16] = o.az * f; } a += SN;
        lx = min(lx, o.x - X); ly = min(ly, o.y - Y); lz = min(lz, o.z - Z); hx = max(hx, o.x + X); hy = max(hy, o.y + Y); hz = max(hz, o.z + Z);
      }
      count = a;
    }
    /* one swirl's own air at a place: how fast it turns (radians a second), all of a piece inside its core, by the inverse square
       outside it, nothing by four widths (its neighbours' cancels it there). Lamb's (1 - exp(-q)) / q, q the square of how many cores
       off it is, is taken as (1 + q / 6) / (1 + 2 q / 3 + q2 / 6), which is the same at both ends and within a tenth of it between; and
       what goes along with it, exp(-q), as (1 + q / 16)^-16, which holds 16 / 15 as much.
       Left as a velocity in TX, TY, TZ, its hold there in TK, the square of how far off in TR */
    let TX = 0, TY = 0, TZ = 0, TK = 0, TR = 0;
    function turned(a        , x        , y        , z        )          {
      const px = x - SW[a], py = y - SW[a + 1], pz = z - SW[a + 2], kx = SW[a + 3], ky = SW[a + 4], kz = SW[a + 5], s = px * kx + py * ky + pz * kz, r2 = px * px + py * py + pz * pz - s * s, R2 = SW[a + 10]; if (r2 >= R2) return false;
      const u = (SW[a + 6] - abs(s)) * SW[a + 7]; if (u <= 0) return false;
      const k = u >= 1 ? 1 : u * u * (3 - 2 * u), c2 = SW[a + 9], q = r2 / c2, c = 1 - r2 / R2, f = k * SW[a + 8] * c * c * (1 + q / 6) / (c2 * (1 + q * (2 / 3 + q / 6)));
      const b2 = c2 + .025 * R2; let t = 1 + r2 / (16 * b2); t *= t; t *= t; t *= t; t *= t; const l = k * c * c / (b2 * t);
      TX = f * (ky * pz - kz * py) + SW[a + 14] * l; TY = f * (kz * px - kx * pz) + SW[a + 15] * l; TZ = f * (kx * py - ky * px) + SW[a + 16] * l; TK = k; TR = r2; return true;
    }
    function block(at        , i        , j        , k        )        {
      const C = blocks[at] || (blocks[at] = { i: 0, j: 0, k: 0, t: 0, rods: [], swirls: [] }), x = (i + .5) * H, y = (j + .5) * H, z = (k + .5) * H, h = .5 * H, r = h * 1.7321; C.i = i; C.j = j; C.k = k; C.t = moved; C.rods.length = C.swirls.length = 0;
      for (const G of wholes) if (G.x0 < x + h && G.x1 > x - h && G.y0 < y + h && G.y1 > y - h && G.z0 < z + h && G.z1 > z - h) for (const B of G.rods) {
        if (!(B.U > .05 || B.A > .06)) continue; const px = x - B.x, py = y - B.y, pz = z - B.z, s = px * B.kx + py * B.ky + pz * B.kz, R = 7 * B.A + r; if (abs(s) < B.L + R && px * px + py * py + pz * pz - s * s < R * R) C.rods.push(B);
      }
      for (let a = 0; a < count; a += SN) { const px = x - SW[a], py = y - SW[a + 1], pz = z - SW[a + 2], s = px * SW[a + 3] + py * SW[a + 4] + pz * SW[a + 5], R = min(SW[a + 11], abs(SW[a + 8]) / M.least) + r; if (abs(s) < SW[a + 6] + r && px * px + py * py + pz * pz - s * s < R * R) C.swirls.push(a); }
      return C;
    }

    /* Whether anything can move the air in this box. (To save asking at each place in it) */
    function near(x0        , y0        , z0        , x1        , y1        , z1        )          {
      if (!M.on) return false;
      for (const G of wholes) if (G.x0 < x1 && G.x1 > x0 && G.y0 < y1 && G.y1 > y0 && G.z0 < z1 && G.z1 > z0) return true;
      /* (a swirl's reach is cut short where a block leaves it out for what little it does there: a block is .87 of its width from corner to middle) */
      if (x0 < hx && x1 > lx && y0 < hy && y1 > ly && z0 < hz && z1 > lz) for (let a = 0; a < count; a += SN) {
        const E = SW[a + 6], R = min(SW[a + 11], abs(SW[a + 8]) / M.least + 1.7321 * H), X = R + E * abs(SW[a + 3]), Y = R + E * abs(SW[a + 4]), Z = R + E * abs(SW[a + 5]);
        if (SW[a] - X < x1 && SW[a] + X > x0 && SW[a + 1] - Y < y1 && SW[a + 1] + Y > y0 && SW[a + 2] - Z < z1 && SW[a + 2] + Z > z0) return true;
      }
      for (const b of bursts) { const R = 12 * cbrt(b.W); if (x0 < b.x + R && x1 > b.x - R && y0 < b.y + R && y1 > b.y - R && z0 < b.z + R && z1 > b.z - R) return true; }
      return false;
    }
    /* THE AIR at a place, over the wind's own: vx, vy, vz (m/s) and how hard it is churned, eps (m2/s3). False: as the wind left it. */
    function at(x        , y        , z        )          {
      let vx = 0, vy = 0, vz = 0, eps = 0, any = false;
      const i = Math.floor(x / H) | 0, j = Math.floor(y / H) | 0, k = Math.floor(z / H) | 0; let C = here;
      if (C.t !== moved || C.i !== i || C.j !== j || C.k !== k) { const n = (Math.imul(i, 73) ^ Math.imul(j, 1021) ^ Math.imul(k, 331)) & (BN - 1); C = blocks[n]; if (!C || C.t !== moved || C.i !== i || C.j !== j || C.k !== k) C = block(n, i, j, k); here = C; }
      for (const B of C.rods) {
        const px = x - B.x, py = y - B.y, pz = z - B.z, s = px * B.kx + py * B.ky + pz * B.kz, a = px * B.hx + py * B.hy + pz * B.hz, b = px * B.px + py * B.py + pz * B.pz, r2 = a * a + b * b, p = B.L - s, q = B.L + s;
        if (r2 >= B.R2 || p < -7 * B.A || q < -7 * B.A) continue; any = true;
        /* where it is itself there is no air: what is there goes with it, and out by the nearest way */
        if (p > 0 && q > 0) {
          const ga = a / (B.A * B.A), gb = b / (B.B * B.B), e = a * ga + b * gb;
          if (e < 1) {
            const g = sqrt(ga * ga + gb * gb) + 1e-6, f = min(3, min(B.B, .5 * (1 - e) / g) / .05) / g, ua = ga * f, ub = gb * f;
            vx += ua * B.hx + ub * B.px + B.vx - B.wx; vy += ua * B.hy + ub * B.py + B.vy - B.wy; vz += ua * B.hz + ub * B.pz + B.vz - B.wz; continue;
          }
        }
        if (B.U < .02) continue;
        /* zeta, and zeta2 - k2 = zeta sqrt(z2 - 4 k2), the root on z's own side of the middle */
        const re = a * a - b * b - 4 * B.kk, im = 2 * a * b, m = sqrt(re * re + im * im); let sr = sqrt(max(0, .5 * (m + re))), si = sqrt(max(0, .5 * (m - re))); if (im < 0) si = -si; if (a * sr + b * si < 0) { sr = -sr; si = -si; }
        const zr = .5 * (a + sr), zi = .5 * (b + si), dr = zr * sr - zi * si, di = zr * si + zi * sr, dl = sqrt(dr * dr + di * di), c = 1 / (max(dl, 1e-6) * max(dl, B.low)), pot = -(B.n1 * zr + B.n2 * zi) / max(zr * zr + zi * zi, B.rr);
        /* as much of an endless rod's as this one's length is from here, and how that changes from place to place */
        const ip = 1 / sqrt(r2 + p * p + 1e-9), iq = 1 / sqrt(r2 + q * q + 1e-9), F = .5 * (p * ip + q * iq), ip3 = ip * ip * ip, iq3 = iq * iq * iq, t = 1 - r2 / B.R2, T = t * t, fr = -.5 * pot * (p * ip3 + q * iq3);
        const ua = T * ((B.n1 * dr + B.n2 * di) * c * F + fr * a), ub = T * ((B.n1 * di - B.n2 * dr) * c * F + fr * b), us = T * .5 * pot * r2 * (iq3 - ip3);
        vx += ua * B.hx + ub * B.px + us * B.kx; vy += ua * B.hy + ub * B.py + us * B.ky; vz += ua * B.hz + ub * B.pz + us * B.kz;
      }
      for (const a of C.swirls) {
        if (!turned(a, x, y, z)) continue; any = true; vx += TX; vy += TY; vz += TZ;
        const e = 1 - TR * SW[a + 13]; if (e > 0) { const g = e * e; eps += SW[a + 12] * TK * g * g * g; }          // (a bell, to nothing at six of that square)
      }
      for (const b of bursts) {
        const px = x - b.x, py = y - b.y, pz = z - b.z, r = max(.05, sqrt(px * px + py * py + pz * pz)); if (r > 12 * cbrt(b.W)) continue; const g = (thrown(b, r, b.b) - thrown(b, r, b.a)) / last; if (!g) continue;
        any = true; const q = g / r; vx += px * q; vy += py * q; vz += pz * q; eps += min(20, .02 * abs(g * g * g) / (.3 * r));
      }
      w.vx = vx; w.vy = vy; w.vz = vz; w.eps = eps; return any;
    }
    /* For a map of it from above (air-wake.ts): the men's trunks and the vehicles nearest a place, eight numbers each (where, half its
       breadth, half its depth; which way and how fast, its foot, its top), and the swirls they left, eight each (where, its strength
       over 2 pi, its core's square; what goes along with it, its reach's square, its top); how many of each */
    function pack(x        , y        , B8              , S8              )           {
      const by = (a     , b     ) => (a.x - x) * (a.x - x) + (a.y - y) * (a.y - y) - (b.x - x) * (b.x - x) - (b.y - y) * (b.y - y);
      const L = all.filter((B) => B.sheds && B.w > .14 && B.U > .05).sort(by), Q = swirls.concat(made).filter((o) => abs(o.kz) > .7 && o.R2 > 1.9).sort(by), a = min(L.length, B8.length >> 3), b = min(Q.length, S8.length >> 3);
      for (let i = 0; i < a; i++) { const B = L[i], o = i * 8; B8[o] = B.x; B8[o + 1] = B.y; B8[o + 2] = B.w; B8[o + 3] = B.e; B8[o + 4] = B.dx * B.U; B8[o + 5] = B.dy * B.U; B8[o + 6] = B.z - B.L; B8[o + 7] = B.z + B.L; }
      for (let i = 0; i < b; i++) { const q = Q[i], o = i * 8; S8[o] = q.x; S8[o + 1] = q.y; S8[o + 2] = q.g / (2 * PI) * (q.kz < 0 ? -1 : 1); S8[o + 3] = q.c2; S8[o + 4] = q.ax * abs(q.g) / PI; S8[o + 5] = q.ay * abs(q.g) / PI; S8[o + 6] = q.R2; S8[o + 7] = q.z + q.L; }
      return [a, b];
    }
    function clear()       { rods.clear(); all.length = wholes.length = swirls.length = made.length = bursts.length = 0; ready(true); }
    return Object.assign(w, { move, burst, thrown, near, at, pack, clear });
  }

  root.CinderBodyAir = { model: M, world };
  if (typeof module !== 'undefined') module.exports = root.CinderBodyAir;
})(typeof globalThis !== 'undefined' ? globalThis : this);
