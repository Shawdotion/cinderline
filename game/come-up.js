/* GENERATED from src/come-up.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* come-up.ts (Quarters 7.424): only as high as he must. A man behind something comes up over it as far as he needs to see
   and shoot, and no further; and what shows of him over it can be seen.

   WHAT IT WAS, found when the arena's columns were given heights of their own (decided 2026-12-22). A man had three heights,
   lying, kneeling and standing, and picked the lowest his eye could see from. Three things were wrong with that.
   - NOBODY SAW HIM. A man is looked for at his chest (operations.ts lookPoint: 0.95 m up kneeling, 1.4 standing), and only a
     man leaning out past the end of something was looked for at his head as well. So a man kneeling behind a metre of
     sandbags, or standing behind a metre and a half of anything, saw over it, shot over it, and was seen by nobody.
   - HIS GUN WAS NEVER ASKED ABOUT. With his gun up his muzzle is 1.48 m over the ground where his eye is at 1.65 (muzzles.ts;
     both times his height over a standard man's), and the man he shoots at is lower than either. So over something 1.5 m
     high he saw the other man and his rounds went into the thing in front of him: of those fired from behind columns of
     that height, 13 in 196. A shorter man stood there seeing them, "No line of fire from where he is".
   - THERE WAS NOTHING BETWEEN HIS KNEE AND HIS FULL HEIGHT. Over 1.2 m he stood right up and showed 60 cm of himself.

   HOW HIGH HE MUST COME. His muzzle is z over the floor, the thing in front of him is H high and its far edge q of the way
   from the muzzle to the man he shoots at, who is laid on at zt. The round's line is at z - (z - zt) q over that edge, and
   has to clear it by c, and by what his rounds stray before they get there: they go anywhere within s radians of where he lays
   them (zombies.ts expectedSpread, which sim.ts draws them from), and the edge is d metres off. So
        z = (H + c + s d - q zt) / (1 - q)
   and he keeps down from his full height, on bent knees, by the rest of it (u.stoop, m): anywhere between his knee and his
   full height. Found by the lines the battle draws (P.ray, P.losBlocked), his eye's and his gun's, along the gun first and
   then from its muzzle on, so that it holds for anything he is behind, at any angle, on any ground; and by his own height
   and the gun he holds (muzzles.ts muzzleHeld), so that a tall man shoots standing over what a short one has to go round.
   What he leaves, c, is 3.5 cm (EST: the muzzle's own radius, about 1.5, and what the gun moves while he fires). The second
   part he sees as well, by how his sights wander over the edge: 2 cm for a steady man two metres back from it. If his gun
   cannot clear it at his full height he goes round the end of it if he can reach it (corners.ts), and the gun is asked
   about there too, to the side.

   BEFORE EACH ROUND he looks to the edge again, since the man he fires at may lie lower than the one he came up for: too
   near it and he comes up a hand's breadth first, or, at his full height already, does not fire from there. A man leaning out
   round the end of something looks to that as well. His eye is out further than his gun, so at his fullest lean he could see
   past an end his muzzle was still a centimetre behind, and four of one man's six rounds went into the corner of it: he puts
   his feet out until his gun is past it by as much as it has to be over an edge (gone, below), the same rule on its side.

   WHO DOES IT. Showing no more than he has to is taught, as leaning out no further than he has to is (corners.ts LEAN.knows),
   so it is the same men who do it; one below that comes right up, and leaves nothing for his gun to clear by, so some of
   his rounds go into what he is behind.

   WHAT SHOWS OF HIM. The line he looks along is the line he can be looked back along. A man whose chest is hidden by
   something beside him, with his eye over the top of it, is looked for at his eye as well (headOver below; operations.ts
   sight, sight-lines.ts), and is as hard to pick out as a man at a corner: a head and a gun (corners.ts conspicuity).

   A LOW THING hides a man who lies down behind it. Cover was only looked for that hid him kneeling; now one that hides him
   only lying counts too, for less, since he has to come up on his knee to shoot over it (ai-section.ts findCover).

   Switch: S.comeUpModel.on. Mark: 'comesup'. All figures marked EST are estimates. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim, E = root.CinderEngine;
  if (!SIM || !SIM.Simulation || !E) return;
  const S = SIM.Simulation, P = S.prototype, clamp = SIM.clamp;
  const CU      = S.comeUpModel = S.comeUpModel || {
    on: true,
    low: .4,              // m: the most he keeps down from his full height, his gun up and his feet under him: his gun is then where it is on his knee
    fine: .03,            // m: how finely he finds the height
    clear: .035,          // m between his bore and an edge (EST, above)
    knows: .5,            // of fieldcraft, as LEAN.knows
    knee: .65,            // m a root metre: how far ahead of him his knees come for how far he keeps down (the pose's own: 0.21 m at 10 cm, 0.29 at 20, 0.39 at 40)
    flesh: .07,           // m from the middle of his knee to the front of it
    strays: .01,          // rad: how far his rounds may go of his aim, for a place asked about with no man in it yet
    edge: 3,              // m past his muzzle: what is this near is what his gun has to clear; past it is the other man's cover
    rate: 1.4,            // m/s, up or down on his knees: the 40 cm in three tenths of a second (EST)
    hand: .08,            // m: how much further he comes up at a time when the edge is still in his round's way...
    keeps: 2,             // s: ...and how long he stays up by it
    out: .3,              // m: the furthest he puts his feet out past where he leaned from, to bring his gun past the end of it
    shift: .35,           // m/s, moving over on his feet or his knee with his gun up (EST)
    again: 1.2,           // s: how long what he found holds while neither of them has moved
    holds: 1.5,           // s: how long he keeps to it without being told again (his thoughts are a fraction of a second apart)
    beside: 2.4,          // m: a thing this near can hide his chest from somebody
    looks: .4,            // s between his looks at what is beside him
    lyingCosts: 3,        // what a spot that hides him only lying down is short of one that hides him kneeling (findCover's score)
    stats: { plans: 0, over: 0, short: 0, heads: 0 }
  };
  { const L = S.livingSwitches || (S.livingSwitches = []); if (!L.includes('comeUpModel')) L.push('comeUpModel'); }
  if (S.soldierShape) S.soldierShape.fields.push('stoop', 'stoopTo', 'stoopAt', 'stoopMost', 'stoopMostTill', 'comeUpPlan', 'overIt', 'footOut');
  if (S.mindMark) S.mindMark({ key: 'comesup', label: 'Comes up no higher than he must', edition: '7.424', date: '2026-12-22', model: CU,
    what: 'Behind something, he comes up over it only as far as his eye and his gun need, by his own height, and goes round it if his gun cannot clear it; and with nothing better he lies down behind a low one.' });
  P.comeUpHas = function (           u     )          { return CU.on === true && !!u && !u.vehicle && !u.zombie && (!this.mindHas || this.mindHas(u, 'comesup')); };

  /* His height as it is built (physique.ts), and as he holds himself now: everything that asks how high his eye, his gun or
     his chest is asks bodyK, so a man on bent knees is as much shorter to all of them, his muzzle by exactly u.stoop. */
  const STOOD = 1.6, tall0 = P.bodyK;
  P.bodyTall = function (           u     )         { return tall0 ? tall0.call(this, u) : 1; };
  P.bodyK = function (           u     )         { const k = tall0 ? tall0.call(this, u) : 1; return u && u.stoop > 0 && u.posture === 'stand' ? k - u.stoop / STOOD : k; };
  /* ...and where he can be hit: his legs are shorter by it and the rest of him lower. */
  const volumes0 = P.bodyVolumes;
  P.bodyVolumes = function (           u     )      {
    const B = volumes0.apply(this, arguments), s = u && u.posture === 'stand' && u._solid !== 2 ? u.stoop : 0;
    if (s > 0) for (const b of B) if (b.region === 'legs') b.h = Math.max(.2, b.h - s); else b.z -= s;
    return B;
  };

  /* ---- what his gun has to clear ------------------------------------------------------------------------------------- */
  const A      = { x: 0, y: 0, z: 0 }, B      = { x: 0, y: 0, z: 0 }, LEANT      = { prone: .5, crouch: 1.1, stand: STOOD };   // a leaning man's muzzle (corners.ts gunPoint)
  const hz = (sim     , x        , y        ) => sim.heightAt ? sim.heightAt(x, y) || 0 : 0;
  /* how far his rounds may stray, radians each way, standing still and at the first of them; and how much steadier he is lower
     down (expectedSpread's own shares) */
  const STEADY      = { prone: .55, crouch: .75, stand: 1 };
  function strays(sim     , u     , look     )         {
    if (!u || u.id == null || !sim.expectedSpread) return CU.strays;
    const p = u.path, b = u.burstShot; u.path = []; u.burstShot = 0;
    try { return sim.expectedSpread(u, look) / (STEADY[u.posture] || 1); } finally { u.path = p; u.burstShot = b; }
  }
  /* A muzzle at (x, y), z over the ground there, laid on `look` (his chest, or a place's): nothing within CU.edge of it in the
     way of the edge of where his rounds may go, `down` radians under his aim and `aside` to the side of it (corners.ts's side 1). */
  function clears(sim     , x        , y        , z        , look     , down        , aside        )          {
    const D = Math.hypot(look.x - x, look.y - y) || 1;
    A.x = x; A.y = y; A.z = hz(sim, x, y) + z;
    B.x = look.x - aside * (look.y - y); B.y = look.y + aside * (look.x - x); B.z = laid(sim, look) - down * D;
    return !near(sim, D);
  }
  /* What stands in the first CU.edge metres of the line from A to B, D metres long over the ground, or nothing: past them it is
     the other man's cover. */
  function near(sim     , D        )      {
    if (D > CU.edge) { const t = CU.edge / D; B.x = A.x + (B.x - A.x) * t; B.y = A.y + (B.y - A.y) * t; B.z = A.z + (B.z - A.z) * t; }
    return sim.ray(A, B);
  }
  /* ...and whether his round is meant to go through it, a fence or a door (operations.ts aimPointFor has said it may), or it is
     the hull he fires at. */
  function meant(sim     , g     , x        , y        , a     , h     , target     )          {
    if (h.o === target) return true;
    if (a.z == null || a.part === 'cover') return false;
    const q = sim.ray(g, { x, y, z: a.z });
    return !!q && q.o === h.o;
  }
  /* where a round for him, or for a place, is laid first (operations.ts aimPointFor) */
  const laid = (sim     , look     )         => hz(sim, look.x, look.y) + (look.posture && !look.vehicle ? S.aimModel.chest[look.posture] || S.aimModel.chest.stand : 1.2);
  const knows = (sim     , u     ) => (sim.skill ? sim.skill(u, 'fieldcraft') : .5) >= CU.knows;
  /* Out past the end of something, his gun at (x, y), out to one side of his feet (corners.ts leanView, 1 or -1): the end is
     on the other side of it, and that is where his rounds must not stray. */
  P.gunRound = function (           u     , x        , y        , look     , posture        , side        )          {
    return clears(this, x, y, (LEANT[posture] || STOOD) * (u && u.id != null ? this.bodyTall(u) : 1), look, 0, -side * strays(this, u, look) * (STEADY[posture] || 1));
  };
  /* The lowest he can see `look` and shoot at it from where he is: {posture, stoop, gun}, gun false where he can see and
     not shoot. Null where he cannot see it at any height, undefined where the question is not his. */
  P.comeUp = function (           u     , look     )      {
    if (!look || !this.comeUpHas(u)) return undefined;
    const m = u.comeUpPlan;
    if (m && this.time < m.until && Math.abs(m.x - u.x) < .12 && Math.abs(m.y - u.y) < .12 && Math.abs(m.lx - look.x) < 1.5 && Math.abs(m.ly - look.y) < 1.5 && m.lp === (look.posture || '')) return m.plan;
    const k = this.bodyTall(u), wise = knows(this, u), c = wise ? CU.clear : 0, eye = S.eyeHeight.stand, at = { x: u.x, y: u.y };
    const D = Math.hypot(look.x - u.x, look.y - u.y) || 1, fx = (look.x - u.x) / D, fy = (look.y - u.y) / D;
    const s0 = wise ? strays(this, u, look) : 0;
    /* the gun held up in a posture, `low` down from its height there: nothing along it, and nothing its round would meet, `s`
       radians under his aim */
    const gun = (p        , low        , s        ) => {
      const M = this.muzzleHeld ? this.muzzleHeld(u, p) : null, out = M ? M.out : 0, left = M ? M.left : 0, z = (M ? M.up : LEANT[p] * k) - low - c;
      const mx = u.x + fx * out + fy * left, my = u.y + fy * out - fx * left;
      if (out > 0) { A.x = u.x + fy * left; A.y = u.y - fx * left; A.z = B.z = hz(this, u.x, u.y) + z; B.x = mx; B.y = my; if (this.ray(A, B)) return false; }
      return clears(this, mx, my, z, look, s, 0);
    };
    const sees = (stoop        ) => {
      const z = hz(this, u.x, u.y) + eye * (k - stoop / STOOD);
      return !this.losBlocked({ x: u.x, y: u.y, z }, { x: look.x, y: look.y, z: hz(this, look.x, look.y) + 1.1 }, null, null);   // (viewFrom's line, from his own eye)
    };
    let plan      = null;
    for (const p of ['prone', 'crouch']) if (this.viewFrom(at, look, p) && gun(p, 0, s0 * STEADY[p])) { plan = { posture: p, stoop: 0, gun: true }; break; }
    if (!plan && sees(0)) {
      const ok = (s        ) => gun('stand', s, s0) && sees(s);
      /* (at his full height he fires if his bore is clear of it, and some of them may strike it) */
      if (!gun('stand', 0, 0)) { plan = { posture: 'stand', stoop: 0, gun: false }; CU.stats.short++; }
      else {
        let lo = 0;                                          // the most he can keep down and still do both
        if (wise) {
          /* there has to be room for his knees between him and it */
          let hi = CU.low;
          A.x = u.x; A.y = u.y; A.z = B.z = hz(this, u.x, u.y) + .5; B.x = u.x + fx; B.y = u.y + fy;
          const wall = this.ray(A, B);
          if (wall) hi = Math.min(hi, (Math.max(0, wall.t - CU.flesh) / CU.knee) ** 2);
          if (ok(hi)) lo = hi; else while (hi - lo > CU.fine) { const q = (lo + hi) / 2; if (ok(q)) lo = q; else hi = q; }
        }
        plan = { posture: 'stand', stoop: lo, gun: true };
        CU.stats.over++;
      }
    }
    CU.stats.plans++;
    u.comeUpPlan = { until: this.time + CU.again, x: u.x, y: u.y, lx: look.x, ly: look.y, lp: look.posture || '', plan, s: s0 };
    return plan;
  };
  /* He comes up to that height, or stays at it. From his knee he comes up through the heights between, so for the first
     tenths of a second his gun is still behind the thing. */
  P.keepLow = function (           u     , plan     )       {
    if (!plan || plan.posture !== 'stand' || !(plan.stoop > 0)) { u.stoopTo = 0; return; }
    if (u.posture !== 'stand') u.stoop = CU.low;
    u.stoopTo = this.time < u.stoopMostTill ? Math.min(plan.stoop, u.stoopMost) : plan.stoop; u.stoopAt = this.time;
  };
  /* Out round the end of something, `a` his point of aim: what his gun has to clear is on the other side of it from the way he
     leans. Too near it, and he moves his feet out until it is not (the system below), as far as CU.out from where he was. */
  function gone(sim     , u     , target     , a     )      {
    const g = sim.muzzleAt(u), x = a.x != null ? a.x : target.x, y = a.y != null ? a.y : target.y, D = Math.hypot(x - g.x, y - g.y) || 1;
    const side = u.lean > 0 ? 1 : -1, ox = -(y - g.y) / D * side, oy = (x - g.x) / D * side;   // the way he leans, across his line
    const s = strays(sim, u, target) * (STEADY[u.posture] || 1) * D;
    A.x = g.x - ox * CU.clear; A.y = g.y - oy * CU.clear; A.z = g.z; B.x = x - ox * s; B.y = y - oy * s; B.z = a.z != null ? a.z : laid(sim, target);
    const h = near(sim, D);
    if (!h || meant(sim, g, x, y, a, h, target)) return a;
    const F = u.footOut || (u.footOut = { x: u.x, y: u.y, ox, oy, to: 0 }), by = (u.x - F.x) * F.ox + (u.y - F.y) * F.oy;
    if (by > CU.out - .01) return { z: null, why: 'muzzle' };
    F.to = Math.min(CU.out, by + CU.hand);
    return { z: null, why: 'end' };
  }
  /* Before each round (operations.ts P.shoot asks for its line here, and nobody else does). */
  const aim0 = P.aimPointFor;
  if (aim0) P.aimPointFor = function (           u     , target     )      {
    const a = aim0.call(this, u, target), m = u ? u.comeUpPlan : null;
    if (!a || a.z == null && a.why !== 'muzzle' || !u || u.vehicle || u.possessed) return a;
    if (u.lean) return !this.comeUpHas(u) || !knows(this, u) ? a : gone(this, u, target, a);
    if (u.posture !== 'stand' || u.mounted || !this.comeUpHas(u) || !knows(this, u)) return a;
    /* (a man who has come up over it by a plan leaves what the plan left for his rounds to stray by; one with none, walking by it or
       only just there, still does not fire into it) */
    const by = m && m.plan && this.time - m.until <= CU.again && Math.abs(m.x - u.x) <= .3 && Math.abs(m.y - u.y) <= .3;
    const g = this.muzzleAt(u), low = !!by && u.stoop > .01, x = a.x != null ? a.x : target.x, y = a.y != null ? a.y : target.y, D = Math.hypot(x - g.x, y - g.y);
    A.x = g.x; A.y = g.y; A.z = g.z - CU.clear; B.x = x; B.y = y; B.z = (a.z != null ? a.z : laid(this, target)) - (low ? m.s * D : 0);
    const h = near(this, D);
    if (!h || !by && h.o.vehicle || meant(this, g, x, y, a, h, target)) return a;
    if (!low) return { z: null, why: 'muzzle' };
    u.stoopMost = Math.max(0, u.stoop - CU.hand); u.stoopMostTill = this.time + CU.keeps; u.stoopTo = u.stoopMost; u.stoopAt = this.time;
    return { z: null, why: 'edge' };
  };
  E.system({
    name: 'comeup', reads: ['units'], writes: ['units'], when: () => CU.on === true,
    run(sim     , dt        ) {
      for (const u of sim.units) {
        const F = u.footOut;
        if (F) {
          if (!u.alive || u.incapacitated || u.mounted || !u.leanTo || u.path && u.path.length) u.footOut = null;
          else {
            const left = Math.min(F.to - ((u.x - F.x) * F.ox + (u.y - F.y) * F.oy), CU.shift * dt), x = u.x + F.ox * left, y = u.y + F.oy * left;
            if (left > 1e-4 && !sim.blocked(x, y, .23)) { u.x = x; u.y = y; if (sim.menMoved) sim.menMoved(u); }
          }
        }
        if (!(u.stoop > 0) && !(u.stoopTo > 0)) continue;
        const keeps = u.alive && !u.incapacitated && !u.mounted && !(u.path && u.path.length) && sim.time - u.stoopAt < CU.holds;
        if (!keeps) u.stoopTo = 0;
        if (u.posture !== 'stand') { u.stoop = 0; continue; }
        const s = u.stoop || 0, w = u.stoopTo || 0, by = CU.rate * dt;
        u.stoop = s < w ? Math.min(w, s + by) : Math.max(w, s - by);
      }
    }
  });

  /* ---- what shows of him ---------------------------------------------------------------------------------------------- */
  /* Whether something beside him is low enough for his eye to be over it and high enough to hide his chest from somebody: then
     he is looked for at his eye too. Looked up on the grid a few times a second, and not again while he stays as he is. */
  P.headOver = function (           u     )          {
    if (CU.on !== true || !u || u.id == null || u.vehicle || u.posture === 'prone' || !u.alive || u.perchZ > 0) return false;
    let m = u.overIt;
    if (m && this.time < m.until && m.p === u.posture && Math.abs(m.x - u.x) < .3 && Math.abs(m.y - u.y) < .3) return m.is;
    const k = this.bodyK(u), g = hz(this, u.x, u.y), low = u.posture === 'crouch', lo = g + (low ? .95 : 1.4) * k - .14, hi = g + (low ? S.eyeHeight.crouch : S.eyeHeight.stand) * k, r = CU.beside;
    /* straight off the grid's cells round him, as findCover's own candidates are (ai-section.ts), and the vehicles by him */
    const over = (o     )          => {
      if (!o || o.hp <= 0) return false;
      const b = this.worldBox(o), top = b.z + b.h;
      if (top <= lo || top >= hi || b.z > lo) return false;
      const R = Math.hypot(b.w, b.d) / 2 + r;
      return Math.abs(b.x - u.x) < R && Math.abs(b.y - u.y) < R;
    };
    let is = false;
    const cells = this.cells, C = this.GRID_CELL || 6, pad = this.GRID_PAD || 2;
    if (cells) {
      const x0 = Math.max(0, Math.floor((u.x - r) / C) + pad), x1 = Math.min(this.gridW - 1, Math.floor((u.x + r) / C) + pad), y0 = Math.max(0, Math.floor((u.y - r) / C) + pad), y1 = Math.min(this.gridH - 1, Math.floor((u.y + r) / C) + pad);
      for (let gy = y0; gy <= y1 && !is; gy++) for (let gx = x0; gx <= x1 && !is; gx++) { const L = cells[gy * this.gridW + gx]; if (L) for (let i = 0; i < L.length && !is; i++) is = over(L[i]); }
    }
    const V = this.vehicles;
    if (V && !is) for (let i = 0; i < V.length && !is; i++) if (Math.abs(V[i].x - u.x) < 14 && Math.abs(V[i].y - u.y) < 14) is = over(V[i]);
    if (!m) m = u.overIt = { until: 0, x: 0, y: 0, p: '', is: false };
    m.until = this.time + CU.looks; m.x = u.x; m.y = u.y; m.p = u.posture; m.is = is;
    return is;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
