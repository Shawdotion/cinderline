/* GENERATED from src/rope.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* rope.ts (the rotor road, piece 6: On the rope): a rope out of a helicopter is a body hanging from its bar, and a man goes
   down it by the forces his hands, his boots and his weight put on it.

   Until now a fast rope was drawn and walked as a straight line from the bar to where it met the ground, a man went down
   it at the speed his hands chose, and whether he fell was settled at the door by a draw of his own (rotors.ts onTheRope:
   a chance by his hands, his fear and the dark; half of the falls at the door, half on the way down). The battle has what
   it takes to do without the draw: the air (sward.js windAt, with every rotor's wash in it since Downwash 7.110), a man's
   body (physique.js: his mass and his grip), what he carries (locomotion.js locoMass), his wounds (injuries.js: each arm,
   each leg) and his fatigue.

     THE ROPE        links of a metre, each with its own weight (a 1.75 in fast rope, 0.74 kg a metre: EST) and drag
                     across the air the battle has where it hangs (a cylinder's, Cd 1.2: EST), its top on the bar as the
                     aircraft moves about in its hover, what lies on the ground held there by friction. Stepped in
                     small steps of its own (Verlet: each link held to its length but free to go slack, as a rope is).
                     A man on it rides its shape: his weight only pulls straight the rope above him, which hangs
                     straight in the downwash already (with his weight on a link of it, the links' few passes let that
                     link sag to the ground under him, and he was landed early, at the speed he had).
     THE SLIDE       his weight, his kit's with it, against the friction he can put on the rope: his gloves, both hands'
                     grip (each by its arm's wounds and his fatigue) with the braid bent across the palm (1.25 of the grip
                     in friction: EST), and his boots clamped on it (400 N: EST, less on a hurt leg). An unhurt man of the
                     standard body with his kit has half as much again as his weight to hold. He goes at the pace he
                     wants (his hands' skill, slower afraid), keeps his distance over the man below, and brakes in time to
                     land at 1.5 m/s (EST); a man who cannot make the friction he needs goes faster than he wants and
                     meets the ground at the speed that leaves him, hurt as the battle hurts any fall (rotors.ts
                     fallHurt). Hit and down, he lets go. Nothing is drawn by chance.
     THE RAPPEL      from higher than the fast rope reaches (over woods, wires, a roof under the hover): a 60 m line fixed
                     at the bar, each man on it in his harness through a descender, whose friction is the capstan's,
                     T_load = T_brake e^(mu theta) (a figure of eight: theta 3 pi, mu .25: EST, so e^(mu theta) is about
                     10.6), the tension on the free end his brake hand's pull or the weight of the line below him,
                     whichever is more; so a fifth of one hand's grip holds him still. One man to a line, hooking on and
                     off by his hands, going down at 2 to 3 m/s (EST).

   S.ropeBodyModel off: as 7.112. Deterministic: the battle's maths kit and its own air; no dice. */
(function (root     ) {
  'use strict';
  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const Sim = CS.Simulation, P = Sim.prototype, DM = root.CinderDMath;
  const G = 9.81;

  const RB      = Sim.ropeBodyModel || (Sim.ropeBodyModel = {});
  if (RB.on === undefined) RB.on = true;
  {
    const L = Sim.livingSwitches || (Sim.livingSwitches = []);
    if (!L.includes('ropeBodyModel')) L.push('ropeBodyModel');
  }
  Object.assign(RB, {
    /* the rope: its links (m), its weight (kg a metre, EST), its thickness (m), its drag across the flow (EST), the air's
       density (kg/m^3), the passes that hold its links to length, the small steps to a battle step, how much of its way
       along the ground a link on it keeps from step to step */
    rope: { link: 1, kgm: .74, d: .045, cd: 1.2, rho: 1.225, iters: 24, sub: 4, ground: .5 },
    /* a man on it: his gloves' friction for his grip (both faces of the braid in his palm, EST), the other hand's share of
       his grip, his boots' clamp (N: EST), his fatigue's toll on his grip, the time he takes to bring his speed to what he
       wants (s), the speed he means to land at (m/s, EST), and the share of his most braking he counts on */
    slide: { muHand: 1.25, offHand: .9, boots: 400, tire: .3, tau: .3, land: 1.5, margin: .8 },
    /* the rappel: its line (m), the descender's wraps (rad) and friction (EST), his brake hand's pull as a share of its grip,
       his pace (m/s, worst, best) and the speed he lands at, hooking on and off (s, worst, best: EST) */
    rappel: { len: 60, wraps: 3 * Math.PI, mu: .25, brake: .5, speed: [2, 3], land: 1, hook: [8, 4], unhook: [4, 2] },
    stats: { ropes: 0, steps: 0, slid: 0, couldNot: 0, rappelled: 0, landed: 0, hardest: 0 },
  });
  const clamp = (v        , a        , b        ) => v < a ? a : v > b ? b : v;
  const lerp = (a        , b        , t        ) => a + (b - a) * t;
  const on = () => RB.on === true;
  const groundAt = (sim     , x        , y        ) => (sim.heightAt ? sim.heightAt(clamp(x, 0, sim.map.w), clamp(y, 0, sim.map.h)) : 0);

  /* ---- the rope ---------------------------------------------------------------------------------------------------- */

                                                                                         
                                                                         

  /* A rope of `len` from `top` (world x, y, z), hanging straight down to the ground and the rest lying along it away
     from the aircraft's side (ox, oy: a unit vector), as it lies when the crew chief has thrown it. */
  function make(sim     , top                                     , len        , ox        , oy        )       {
    const L = RB.rope.link, count = Math.max(2, Math.ceil(len / L) + 1), link = len / (count - 1), n         = [];
    const g0 = groundAt(sim, top.x, top.y);
    let x = top.x, y = top.y, z = top.z;
    for (let i = 0; i < count; i++) {
      n.push({ x, y, z, px: x, py: y, pz: z });
      /* down to the ground, then along it: the link that reaches the ground goes down what is left and out the rest of
         its length, so that every link is its own length from the start */
      if (z - link > g0) z -= link;
      else {
        const d = Math.max(0, z - g0), out = Math.sqrt(Math.max(0, link * link - d * d));
        x = clamp(x + ox * out, 1, sim.map.w - 1); y = clamp(y + oy * out, 1, sim.map.h - 1); z = Math.max(groundAt(sim, x, y), z - d);
      }
    }
    RB.stats.ropes++;
    return { n, link, len, touch: 0 };
  }

  /* The air where a link hangs: the battle's one air with every wash in it (z over the ground there). */
  const AIR = { x: 0, y: 0, z: 0 };
  function airAt(sim     , x        , y        , z        )                                      {
    if (!sim.windAt) { AIR.x = 0; AIR.y = 0; AIR.z = 0; return AIR; }
    const w = sim.windAt(x, y, Math.max(0, z), sim.time);
    AIR.x = w && w.x || 0; AIR.y = w && w.y || 0; AIR.z = w && w.z || 0;
    return AIR;
  }

  /* One battle step of the rope: its top where the bar is now (`top`, from `was`, where it was a step ago), its own weight,
     the air's drag across each link, and the ground under it.
     Verlet in RB.rope.sub small steps, the links held to their length (never pushed apart: a rope goes slack). */
  function step(sim     , B      , was                                     , top                                     , dt        )       {
    const R = RB.rope, n = B.n, N = n.length, sub = R.sub, h = dt / sub, link = B.link;
    const mLink = R.kgm * link;
    for (let k = 1; k <= sub; k++) {
      const f = k / sub;
      /* the top on the bar, moved over the small steps from where it was to where it is */
      n[0].px = n[0].x; n[0].py = n[0].y; n[0].pz = n[0].z;
      n[0].x = was.x + (top.x - was.x) * f; n[0].y = was.y + (top.y - was.y) * f; n[0].z = was.z + (top.z - was.z) * f;
      for (let i = 1; i < N; i++) {
        const p = n[i], vx = (p.x - p.px) / h, vy = (p.y - p.py) / h, vz = (p.z - p.pz) / h;
        /* the drag across the link: the air's velocity past it, less what runs along it */
        const q = n[i - 1], tx = p.x - q.x, ty = p.y - q.y, tz = p.z - q.z, tl = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1;
        const gz = groundAt(sim, p.x, p.y), A = airAt(sim, p.x, p.y, p.z - gz);
        let rx = A.x - vx, ry = A.y - vy, rz = A.z - vz;
        const along = (rx * tx + ry * ty + rz * tz) / tl;
        rx -= along * tx / tl; ry -= along * ty / tl; rz -= along * tz / tl;
        const rs = Math.sqrt(rx * rx + ry * ry + rz * rz), kd = .5 * R.rho * R.cd * R.d * link * rs / mLink;
        const ax = kd * rx, ay = kd * ry, az = kd * rz - G;
        p.px = p.x; p.py = p.y; p.pz = p.z;
        p.x += vx * h + ax * h * h; p.y += vy * h + ay * h * h; p.z += vz * h + az * h * h;
      }
      /* the links to their length, the heavier end moving the less; the top held on the bar */
      for (let it = 0; it < R.iters; it++) {
        for (let i = 1; i < N; i++) {
          const a = n[i - 1], b = n[i], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (d <= link || d < 1e-9) continue;
          const wa = i === 1 ? 0 : 1, wb = 1, c = (d - link) / d / (wa + wb);
          a.x += dx * c * wa; a.y += dy * c * wa; a.z += dz * c * wa;
          b.x -= dx * c * wb; b.y -= dy * c * wb; b.z -= dz * c * wb;
        }
        /* the ground: nothing goes into it, and what lies on it keeps only part of its way along it */
        for (let i = 1; i < N; i++) {
          const p = n[i], g = groundAt(sim, p.x, p.y);
          if (p.z < g) { p.z = g; p.pz = g; p.px = p.x - (p.x - p.px) * R.ground; p.py = p.y - (p.y - p.py) * R.ground; }
        }
      }
      for (const p of n) { p.x = clamp(p.x, .5, sim.map.w - .5); p.y = clamp(p.y, .5, sim.map.h - .5); }
    }
    /* where it first meets the ground, as an arc length from the top (m): where a man's boots reach the ground */
    B.touch = B.len;
    let hPrev = n[0].z - groundAt(sim, n[0].x, n[0].y);
    for (let i = 1; i < N; i++) {
      const hi = n[i].z - groundAt(sim, n[i].x, n[i].y);
      /* (between the last link off the ground and the first on it, where it crosses: not a whole link at a time, which
         gave a man a metre less rope than he had counted on) */
      if (hi < .05) { B.touch = (i - 1) * link + link * clamp((hPrev - .05) / Math.max(1e-6, hPrev - hi), 0, 1); break; }
      hPrev = hi;
    }
    RB.stats.steps++;
  }

  /* The point at arc length s from the top (into `out`). */
  function at(B      , s        , out                                     )                                      {
    const n = B.n, q = clamp(s / B.link, 0, n.length - 1), i = Math.min(n.length - 2, Math.floor(q)), f = q - i, a = n[i], b = n[i + 1];
    out.x = a.x + (b.x - a.x) * f; out.y = a.y + (b.y - a.y) * f; out.z = a.z + (b.z - a.z) * f;
    return out;
  }

  /* ---- a man on it ------------------------------------------------------------------------------------------------- */

  /* What he weighs going down it (kg): his body and all he carries. */
  function massOf(sim     , u     )         {
    if (sim.locoMass) { const m = sim.locoMass(u); if (m > 0) return m; }
    const b = sim.bodyOf ? sim.bodyOf(u) : null;
    return (b && b.mass || 78) + 25;
  }
  /* Each hand's grip as his body and his wounds leave it (kgf): the right his own, the left a little less, each by its
     arm's wound (injuries.js limbs, 0 to 1) and his fatigue. */
  function hands(sim     , u     )                           {
    const b = sim.bodyOf ? sim.bodyOf(u) : null, g = b && b.strength && b.strength.grip || 45;
    const L = u.injury && u.injury.limbs || {}, tire = 1 - RB.slide.tire * clamp(u.fatigue || 0, 0, 1);
    return { r: g * clamp(1 - (L.rArm || 0), 0, 1) * tire, l: g * RB.slide.offHand * clamp(1 - (L.lArm || 0), 0, 1) * tire };
  }
  /* The most friction he can put on a fast rope (N): his gloves and his boots. */
  function fastMost(sim     , u     )         {
    const H = hands(sim, u), L = u.injury && u.injury.limbs || {};
    const legs = clamp(1 - Math.max(L.lLeg || 0, L.rLeg || 0), 0, 1);
    return RB.slide.muHand * (H.r + H.l) * G + RB.slide.boots * legs;
  }
  /* The most a descender holds for him (N): the capstan's gain on the free end's tension, his brake hand's pull (the better
     hand; none if he is down or `u` is nobody) or the weight of the line below him, whichever is more. */
  function rappelMost(sim     , u     , below        )         {
    /* (no man's hands on the brake: down in his harness, or nobody: the line's weight alone) */
    const R = RB.rappel, H = u ? hands(sim, u) : null, pull = H ? R.brake * Math.max(H.r, H.l) * G : 0, line = RB.rope.kgm * Math.max(0, below) * G;
    return Math.max(pull, line) * DM.exp(R.mu * R.wraps);
  }

  /* One step of his way down (O: his record on the rope; `want`, the pace he means to go at (m/s); `left`, the rope
     between his boots and where it meets the ground (m); `most`, the friction he can make (N); `land`, the speed he means
     to land at): the friction he puts on is what holds his speed to what he wants, as much as he has; braking in time to
     land at `land` if his friction allows. Returns the friction he used (N). */
  function slide(O     , M        , want        , left        , most        , land        , dt        )         {
    const S = RB.slide, brake = most / M - G;
    /* the distance he needs to come down to his landing speed at what he counts on of his braking */
    const need = brake > 0 ? (O.v * O.v - land * land) / (2 * brake * S.margin) : Infinity;
    /* braking, the deceleration that brings him to it where the rope meets the ground, (v^2 - land^2) / 2 left; else his
       pace. (Braking at his pace's rate, (v - land) / tau, he began to brake as if he had all of his braking and used a
       third of it: every man landed a metre a second harder than he meant.) */
    const wanted = left <= Math.max(0, need) && O.v > land ? M * (G + (O.v * O.v - land * land) / (2 * Math.max(left, .05)))
      : M * (G + (O.v - (left <= Math.max(0, need) ? land : want)) / S.tau);
    const F = clamp(wanted, 0, most);
    O.v = Math.max(0, O.v + (G - F / M) * dt);
    O.s += O.v * dt;
    if (wanted > most + 1e-6) O.short = (O.short || 0) + dt;
    return F;
  }

  root.CinderRope = { RB, make, step, at, massOf, hands, fastMost, rappelMost, slide, on };
  if (typeof module !== 'undefined') module.exports = root.CinderRope;
})(typeof globalThis !== 'undefined' ? globalThis : this);
