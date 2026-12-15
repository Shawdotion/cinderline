/* GENERATED from src/hatch-shot.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* hatch-shot.ts (7.310): a man out of his vehicle's armour is a man to a rifleman, and a round can find him there.

   A commander up in his cupola, a gunner at a ring mount, a driver with his head out of his hatch: the battle has each
   where he is (boarding.ts crewOutside: the place he is drawn at and feels the hull at), and nothing else knew it. A
   round met the hull's parts and never him (hull-plan.ts hullHit), and a rifleman who saw a vehicle his rifle could not
   hurt (vehicles.ts canDefeat) chose it all the same when it was the only enemy he saw (marksmanship.ts selectTarget:
   one candidate is the target), aimed at its middle, and the shot was refused without a word (operations.ts shoot).
   With a Kestrel driven by hand through a company's ground (a 1 km skirmish, seed 3), 26 men round it fired not a round
   at it or at the two men standing up in it: most never saw it (HIS EYE, below), and the one who did pulled his trigger
   at its armour 27 times without a round leaving. On a carriers skirmish (seed 3, ten minutes) one side's riflemen did
   so 233 times.

     HIS EYE      he sees a vehicle by the head of any of its crew out of its armour, as well as by its hull (below).
     HIS CHOICE   a vehicle he cannot hurt is a mark for him only while one of its crew is out of its armour where he can
                  see him (crewTarget below), and is then scored as that man would be: its armour no longer counts
                  against it (marksmanship.ts). With nobody out it is no target of his at all, and he takes the next he
                  sees, or none.
     HIS AIM      at that man: the middle of his chest, or of his head where that is all that shows (a driver's).
     THE ROUND    meets that man where he stands: his body from his hatch's rim to the top of his head, half a metre
                  square in plan, turned with the hull, tested with the hull's own parts, the nearer first. The part it
                  meets is by where it meets him: his head over the chin, an arm off his middle across the round's line,
                  else his chest, and below that his belly. It wounds him by the battle's one rule for a round in a man
                  (wounds.ts: its energy times that part's share, over 900 J), through the crew's own injury
                  (armor.ts injureCrew; crewmen.ts puts the wound on his soldier, on that part). A round that strikes the
                  hull instead buttons the crew up, as every strike does (armor.ts vehicleImpact), and so does one that
                  strikes a man of them.

   Off (S.hatchShotModel.on = false), everything is as before. */
(function (root     ) {
  'use strict';
  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const S = CS.Simulation, P = S.prototype, DM = root.CinderDMath;
  const ASK      = S.losAskModel || { on: false };
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  if (S.soldierShape && S.soldierShape.fields) S.soldierShape.fields.push('_crewAim');

  const HS      = S.hatchShotModel = S.hatchShotModel || {
    on: true,
    half: 0.25,       // m: half the side of his box in plan, shoulders and arms whichever way he faces
    over: 0.12,       // m: the top of his head over crewOutside's head height (his eyes')
    rim: 1.05,        // m: a standing man's hatch rim over his feet (boarding.ts HOLD.rimOut)
    neck: 0.32,       // m: of a man with his head out, his head and neck over the hatch (EST)
    waist: 0.45,      // m: of a man sat in an open seat, his body under his chest over the side (EST)
    chin: 0.19,       // m: his head is what is over his head height less this (wounds.ts: the head 0.29 m, from 1.51 of 1.80)
    side: 0.18,       // m: off his middle across the round's line, an arm (wounds.ts: the chest 0.36 m wide)
    belly: 0.39,      // m: his chest goes down this far under his chest height (wounds.ts: 0.96 to 1.51 of 1.80)
    /* a round's energy left in each part it meets, as wounds.ts takes it */
    share: { brain: 0.72, chest: 0.6, abdomen: 0.55, arms: 0.24, legs: 0.3 }                          ,
    stats: { aimed: 0, struck: 0, refused: 0, headSeen: 0 },
  };

  /* Who of v's crew u could shoot at now: out of its armour, up (not going down into it, nor limp), and a line from his
     muzzle to him that meets nothing on the way but that vehicle (a round that strikes its hull buttons them up, which
     is a reason to fire too). The nearest such man, as { c, x, y, z, part }, or null. Kept for the step it was asked in. */
  const AIM_L        = [];
  P.crewTarget = function (           u     , v     )      {
    if (!HS.on || !u || !v || !v.vehicle || !v.crew || !v.crew.length || !this.crewOutside) return null;
    const k = u._crewAim;
    if (k && k.t === this.time && k.v === v.id) return k.k;
    const L = this.crewOutside(v, AIM_L);
    let best      = null, bd = Infinity;
    if (L.length) {
      const box = this.worldBox ? this.worldBox(v) : v, ang = v.angle || 0, c = DM.cos(ang), s = DM.sin(ang), z0 = box.z || 0;
      const muzzle = this.muzzleAt ? this.muzzleAt(u) : { x: u.x, y: u.y, z: (this.heightAt ? this.heightAt(u.x, u.y) : 0) + 1.5 };
      for (const m of L) {
        if (m.limp || m.down > 0.5 || m.how === 'climb') continue;
        const x = v.x + m.x * c - m.y * s, y = v.y + m.x * s + m.y * c, d = Math.hypot(x - u.x, y - u.y);
        if (d >= bd) continue;
        for (const part of m.how === 'head' ? ['head'] : ['chest', 'head']) {
          /* (The eye in a hull 7.347) struck by anything but v: losBlocked's question (operations.js S.losAskModel) */
          const z = z0 + (part === 'head' ? m.hz : m.cz), to = { x, y, z }, ign = u.vehicle ? u : null;
          if (ASK.on === true && this.losBlocked) { if (this.losBlocked(muzzle, to, ign, v)) continue; }
          else { const hit = this.ray ? this.ray(muzzle, to, ign) : null; if (hit && hit.o !== v) continue; }
          best = { c: m.c, x, y, z, part }; bd = d; break;
        }
      }
    }
    u._crewAim = { t: this.time, v: v.id, k: best };
    return best;
  };

  /* HIS EYE: a man sees a vehicle by whatever of it shows. The battle looked for a vehicle at one point, on its hull,
     never higher than 1.7 m (operations.js lookPoint, S.hullLook); a garden wall hid it there, and the commander stood in
     his cupola with his head 2.9 m up, over the wall, unseen. On a 1 km skirmish (seed 3) a Kestrel held 120 m from a
     company in a village, its commander and driver up, was seen by none of the 26 men round it: every line to the hull's
     point met a house or a tree 7 to 30 m from the man looking. A line to the head of any of its crew out of its armour
     is now a line to the vehicle: the same test (losBlocked: the battle's solids, nothing of the vehicle itself in the
     way), through the same smoke and fire, from the same eye. */
  const SEE_L        = [], EYE = { x: 0, y: 0, z: 0 }, HEAD = { x: 0, y: 0, z: 0 };
  const sight0 = P.sight;
  if (sight0) P.sight = function (           a     , b     )          {
    const r = sight0.call(this, a, b);
    if (r || !HS.on || !a || !b || !b.vehicle || a.vehicle || a.zombie || !b.crew || !b.crew.length || !this.crewOutside || !this.losBlocked || !this.eyeAt) return r;
    const L = this.crewOutside(b, SEE_L);
    if (!L.length) return r;
    if (this.smokeClear && !this.smokeClear(a, b)) return false;
    if (this.fireBlocksSight && this.fireBlocksSight(a, b)) return false;
    const box = this.worldBox ? this.worldBox(b) : b, ang = b.angle || 0, c = DM.cos(ang), s = DM.sin(ang), z0 = box.z || 0;
    this.eyeAt(a, EYE);
    for (const m of L) {
      if (m.limp || m.down > 0.5 || m.how === 'climb') continue;
      HEAD.x = b.x + m.x * c - m.y * s; HEAD.y = b.y + m.x * s + m.y * c; HEAD.z = z0 + m.hz;
      if (!this.losBlocked(EYE, HEAD, null, b)) { HS.stats.headSeen++; return true; }
    }
    return r;
  };

  /* HIS CHOICE: a vehicle he cannot hurt, with nobody of it to shoot at, is not among what he chooses from. */
  const select0 = P.selectTarget;
  if (select0) P.selectTarget = function (           u     , candidates     )      {
    if (!HS.on || !u || u.vehicle || !candidates || !candidates.length || u.weapon === 'AT') return select0.call(this, u, candidates);
    let keep = candidates;
    for (let i = 0; i < candidates.length; i++) {
      const v = candidates[i];
      const out = !!(v && v.vehicle && !(this.canDefeat && this.canDefeat(u, v)) && !this.crewTarget(u, v));
      if (out && keep === candidates) keep = candidates.slice(0, i);
      else if (!out && keep !== candidates) keep.push(v);
    }
    if (!keep.length) { HS.stats.refused++; return null; }
    return select0.call(this, u, keep);
  };

  /* HIS AIM: at the man, not at the armour. */
  const aim0 = P.aimPointFor;
  if (aim0) P.aimPointFor = function (           u     , target     )      {
    if (HS.on && target && target.vehicle && u && !u.vehicle && u.weapon !== 'AT' && !(this.canDefeat && this.canDefeat(u, target))) {
      const k = this.crewTarget(u, target);
      if (k) { HS.stats.aimed++; return { z: k.z, part: 'crew', x: k.x, y: k.y }; }
    }
    return aim0.call(this, u, target);
  };

  /* THE ROUND: the segment (f, r, z) + t (df, dr, dz), 0 <= t <= 1, against a box in the hull's frame: where it enters, or
     -1 (a segment starting in him is not a strike on him: the fragment of a burst on his own hatch). */
  function enters(f        , r        , z        , df        , dr        , dz        ,
    f0        , f1        , r0        , r1        , z0        , z1        )         {
    let lo = 0, hi = 1;
    const p = [f, r, z], d = [df, dr, dz], a = [f0, r0, z0], b = [f1, r1, z1];
    for (let i = 0; i < 3; i++) {
      if (Math.abs(d[i]) < 1e-12) { if (p[i] < a[i] || p[i] > b[i]) return -1; continue; }
      let t1 = (a[i] - p[i]) / d[i], t2 = (b[i] - p[i]) / d[i];
      if (t1 > t2) { const w = t1; t1 = t2; t2 = w; }
      if (t1 > lo) lo = t1;
      if (t2 < hi) hi = t2;
      if (lo > hi) return -1;
    }
    return lo > 0 ? lo : -1;
  }
  /* The part of him where the round met him, at (lf, lr, lz) in the hull's frame, flying (df, dr) across it. */
  function partOf(m     , lf        , lr        , lz        , df        , dr        )         {
    if (lz >= m.hz - HS.chin) return 'brain';
    const l = Math.hypot(df, dr);
    const off = l > 1e-9 ? Math.abs((lf - m.x) * dr - (lr - m.y) * df) / l : 0;
    if (off > HS.side) return 'arms';
    return lz >= m.cz - HS.belly ? 'chest' : 'abdomen';
  }
  const HIT_L        = [];
  const hullHit0 = P.hullHit;
  if (hullHit0) P.hullHit = function (           a     , b     , v     , all          )      {
    const h = hullHit0.call(this, a, b, v, all);
    if (all || !HS.on || !v || !v.crew || !v.crew.length || !this.crewOutside) return h;
    const L = this.crewOutside(v, HIT_L);
    if (!L.length) return h;
    const box = this.worldBox ? this.worldBox(v) : v, ang = v.angle || 0, c = DM.cos(ang), s = DM.sin(ang), z0 = box.z || 0;
    const ax = a.x - v.x, ay = a.y - v.y, bx = b.x - v.x, by = b.y - v.y;
    const af = ax * c + ay * s, ar = -ax * s + ay * c, az = a.z - z0;
    const df = bx * c + by * s - af, dr = -bx * s + by * c - ar, dz = b.z - z0 - az;
    let best = h ? h.t : Infinity, who      = null;
    for (const m of L) {
      const top = m.hz + HS.over;
      const low = m.how === 'stand' ? m.f + HS.rim : m.how === 'head' ? m.hz - HS.neck : m.how === 'climb' ? m.f : m.cz - HS.waist;
      const t = enters(af, ar, az, df, dr, dz, m.x - HS.half, m.x + HS.half, m.y - HS.half, m.y + HS.half, low, top);
      if (t >= 0 && t < best) { best = t; who = m; }
    }
    if (!who) return h;
    const lf = af + df * best, lr = ar + dr * best, lz = az + dz * best;
    return { t: best, axis: 'crew', crew: who, part: partOf(who, lf, lr, lz, df, dr), lf, lr, lz };
  };

  /* ...and what it does to him: his wound, on that part, by the battle's rule; the crew go down inside. */
  const impact0 = P.vehicleImpact;
  if (impact0) P.vehicleImpact = function (           v     , p     , hit     )      {
    if (!hit || !hit.crew) return impact0.call(this, v, p, hit);
    const m = hit.crew, c = m.c, i = (v.crew || []).indexOf(c), part = hit.part || 'chest';
    const severity = clamp(Math.max(0, p.energy || 0) * (HS.share[part] ?? 0.5) / 900, 0, 2);
    p.material = 'flesh';
    HS.stats.struck++;
    if (this.stats) this.stats.hits++;
    if (i >= 0 && c.condition !== 'Dead' && this.injureCrew) {
      const where = m.how === 'head' ? 'with his head out of his hatch' : m.kind === 'ring' ? 'at his gun' : m.how === 'sit' ? 'in his seat' : 'up in his hatch';
      c._struck = { part, energy: Math.max(0, p.energy || 0), owner: p.owner ?? null };
      try { this.injureCrew(v, i, severity, 'shot ' + where, null); } finally { c._struck = null; }
    }
    v.buttonedUntil = Math.max(v.buttonedUntil ?? -1, this.time + 20);
    v.suppression = clamp((v.suppression || 0) + 0.12, 0, 1);
    return { outcome: 'crew', part, severity, time: this.time, owner: p.owner };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = HS;
})(typeof globalThis !== 'undefined' ? globalThis : this);
