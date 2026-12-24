/* GENERATED from src/searchlight.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* searchlight.ts (By their own light 7.422): A GREAT LAMP, AND THE MAN WHO WORKS IT.

   The largest lamp here (beams.ts, `arc`): a carbon arc a centimetre across and as bright as a third of the sun's face, before a mirror
   nearly a yard wide. Two hundred million candela go out of it in a beam a little over a degree wide: a man half a mile off stands in
   the light of an office, and one a mile and a quarter off is found by it. It stands in a yoke on a block, its generator behind it on a cable.
   It is a thing of the battle: a steel box that stops a round and a body (sim.objects, fixture 'searchlight'), so the map
   editor and the field tools lay one down like any other thing, and whoever makes the box has made the lamp.

     WHO WORKS IT     The nearest able man to it, of whoever holds the place, and not a gunner, if there is another. He turns it from
                      where he already is, his pit or his trench, by a box with two wheels on up to `reach` metres of cable: beside it
                      the air in front of the glass is a wall of light to him (beams.ts, ITS OWN LIT AIR), and it is what gets shot
                      at. Both his hands are on the wheels, so he does not fire.
     WHEN IT BURNS    It shows its side whatever it points at, and shows everyone else where it stands. So it is dark until
                      somebody has been seen, or engines heard coming in; it goes dark when its man is under fire; and in a line told to
                      hold its fire it stays dark with the rest. One put down by hand burns as soon as it is night.
     WHERE IT LOOKS   At what one of his side has in sight; else it is worked over where somebody was last seen, as every
                      beam is (lamp-mounts.ts workBeam); else over its arc of the ground before it, quicker, for a boat or a file of men needs no
                      long look. It weighs most of a ton and is turned by hand: `turn` radians a second and no more.
     THE ARC          is struck: the carbons touch, are drawn apart, and the light comes up over two seconds, wavering. Put
                      out, their tips glow for a few seconds.
     WHAT ENDS IT     A round through its glass (it is one of the battle's lamps too, power.ts: a section it lights sends a man to
                      shoot it out), a burst close by, or its generator hit.

   sim.searchlights is the list of them; S.searchlightModel.on the switch. Nothing here is random. */
(function (root     ) {
  'use strict';
  const S = root.CinderSim && root.CinderSim.Simulation, DM = root.CinderDMath, E = root.CinderEngine, EY = root.CinderEyesight;
  if (!S || !DM || !E || !S.beamModel || !S.workBeam) return;
  const P = S.prototype, BM = S.beamModel, TAU = Math.PI * 2;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const wrap = (a        ) => a - TAU * Math.round(a / TAU);
  const SL      = S.searchlightModel || (S.searchlightModel = {});
  if (SL.on == null) SL.on = true;
  { const L = S.livingSwitches || (S.livingSwitches = []); if (!L.includes('searchlightModel')) L.push('searchlightModel'); }
  Object.assign(SL, {
    box: [0.9, 1.1, 1.75],   // m, front to back, across, high
    hp: 9,                   // five or six rifle rounds through the drum
    z: 1.22,                 // m from the ground to the middle of its glass, on its block
    ahead: 0.23,             // m the glass is before the pin it tips on
    glass: 0.43,             // m: the half width of it a round breaks
    set: 7,                  // m its generator stands behind it
    reach: 30,               // m of cable (EST: the great lights had remote gear on more)
    turn: 0.35, tip: 0.2,    // rad/s it is swung and tipped (EST)
    arc: 0.8,                // rad to either side of its front that it searches
    far: 420,                // m out that it is laid, searching
    quick: 4,                // times as short a look at open ground or water as at a place a man may lie in (EST)
    keep: 25,                // s it goes on about the last place somebody was seen
    search: 120,             // s it goes on searching after the last sign of anybody
    hear: 520,               // m at which engines are heard coming in on a night beach (EST)
    strike: 2, ember: 5,     // s for the arc to come up, and for its tips to stop glowing
    duck: 0.35, dark: 14,    // the fire on its man that puts it out, and s before he strikes it again (EST)
    told: 0.05,              // lux on a man's eye from which he knows it for what it is
    stats: { made: 0, lit: 0, out: 0 },
  });

  /* put one down: the lamp's box, its generator, and the record. at {x, y}; face, the way it looks (rad) */
  P.placeSearchlight = function (           at     , face        , o      = {})      {
    if (!SL.on || !this.object) return null;
    const box = this.object(at.x, at.y, SL.box[0], SL.box[1], SL.box[2], 'steel', SL.hp); box.fixture = 'searchlight'; box.yaw = box.looks = face;
    if (o.team != null) box.team = o.team;
    const gx = at.x - DM.cos(face) * SL.set, gy = at.y - DM.sin(face) * SL.set;
    if (!o.bare && !(this.blocked && this.blocked(gx, gy, 0.7))) { const g = this.object(gx, gy, 1.5, 0.8, 1, 'steel', 60); g.yaw = face; box.runs = g.id; }
    if (this.rebuildSpatial) this.rebuildSpatial();
    const q = record(this, box); q.set = !!o.set; return q;
  };
  const SIDE      = { e: 0, s: Math.PI / 2, w: Math.PI, n: -Math.PI / 2 };
  /* the way its box has it look (the map editor's things front the way their depth runs: map-build.ts) */
  const looks = (box     )         => box.looks ?? (box.yaw ? wrap(box.yaw + Math.PI / 2) : SIDE[box.face] ?? 0);
  /* before a battle has begun (a map on its table) a lamp is a thing that stands there, and this is what the picture needs of it */
  SL.standing = (sim     )        => {
    const L        = []; for (const o of sim.objects) if (o.fixture === 'searchlight' && o.hp > 0 && !o.editorRemoved) L.push({ x: o.x, y: o.y, a: looks(o), face: looks(o), e: -0.02, on: false, k: 0, hot: 0, gen: null });
    return L;
  };
  function record(sim     , box     )      {
    const L = sim.searchlights || (sim.searchlights = []), a = looks(box);
    const q = { id: L.length, box: box.id, gen: box.runs ?? null, team: box.team ?? null, x: box.x, y: box.y, z: (sim.heightAt ? sim.heightAt(box.x, box.y) : 0) + SL.z,
      face: a, a, e: -0.03, want: a, far: 0, on: false, k: 0, hot: 0, man: null, set: false, broken: false, nextAt: 0, darkUntil: -1, sign: -1e9, why: null, light: null, work: {} };
    L.push(q); SL.stats.made++; return q;
  }

  /* ---- who, whether, and where ---------------------------------------------------------------------------------------------- */
  const able = (u     )          => !!(u && u.alive && !u.incapacitated && !u.dead && !u.pw && !u.surrendered && !u.vehicle && !u.mounted && !u.zombie && !u.possessed && !u.machine && u.x != null);
  const NOT      = { MG: 40, AT: 25, MARKSMAN: 25, SNIPER: 25, MEDIC: 25 };      // (m further off he counts as, for what he is wanted at)
  function worker(sim     , q     )      {
    const was = q.man != null && sim.unitById ? sim.unitById(q.man) : null;
    if (able(was) && Math.hypot(was.x - q.x, was.y - q.y) < SL.reach) return was;
    let best      = null, bd = Infinity;
    for (const u of sim.units) {
      if (!able(u)) continue; const d = Math.hypot(u.x - q.x, u.y - q.y); if (d > SL.reach) continue;
      /* (whoever is there has it: the other side only by standing at it with none of its own left) */
      if (q.team != null && u.team !== q.team && d > 4) continue;
      const s = d + (NOT[u.weapon] || 0) + (q.team != null && u.team !== q.team ? 1000 : 0); if (s < bd) { bd = s; best = u; }
    }
    if (best) q.team = best.team;
    return best;
  }
  /* the light on a hull's side toward the lamp (its middle is in its own shadow) */
  const SIDE_OF = { x: 0, y: 0, z: 0 };
  SL.onHull = function (sim     , q     , c     )         {
    const d = Math.hypot(c.x - q.x, c.y - q.y), k = Math.max(0, d - Math.max(c.w || 4, c.d || 4) / 2 - 0.5) / (d || 1);
    SIDE_OF.x = q.x + (c.x - q.x) * k; SIDE_OF.y = q.y + (c.y - q.y) * k; SIDE_OF.z = (c.z || 0) + 1.5; return sim.luxAt ? sim.luxAt(SIDE_OF) : 0;
  };
  /* what is known out there: {x, y, t, seen}, or null. The nearest thing in sight; with nothing in sight, the best word there is:
     somebody seen a moment ago before engines heard out on the water, and those before a noise somewhere, the newest first */
  const KNOWN      = { x: 0, y: 0, t: 0, seen: false };
  function known(sim     , q     , m     )      {
    const now = sim.time, air = sim.skyShare ? Math.min(1, sim.visibility / Math.max(1e-6, sim.skyShare())) : 1; let bd = Infinity, any1 = false;
    const take = (x        , y        , t        , seen         , worth        ) => {
      const d = Math.hypot(x - q.x, y - q.y); if (d < 9) return; const c = seen ? d : 5000 + worth + (now - t) * 20 + d * 0.3; if (c >= bd) return;
      bd = c; KNOWN.x = x; KNOWN.y = y; KNOWN.t = t; KNOWN.seen = seen; any1 = true;
    };
    for (const u of sim.units) {
      if (u.team !== q.team || !u.alive || Math.abs(u.x - q.x) > 150 || Math.abs(u.y - q.y) > 150) continue;
      if (u.seen) for (const id of u.seen) { const t = sim.entity ? sim.entity(id) : null; if (t && t.alive !== false && t.x != null) take(t.x, t.y, now, true, 0); }
      const M = u.memory; if (M && M.x != null && now - M.time < SL.keep) take(M.x, M.y, M.time, false, M.source === 'sight' ? 0 : 400);
    }
    /* boats coming in: seen by its own light, as far as an eye sees a hull in so much of it, or their engines heard */
    for (const c of sim.landing && sim.landing.craft || []) {
      if (c.team === q.team || c.alive === false || c.hp <= 0 || !(c.men && c.men.length) || c.state === 'WAITING' || c.x == null) continue;
      const d = Math.hypot(c.x - q.x, c.y - q.y), lux = EY && d < 2500 ? SL.onHull(sim, q, c) : 0;
      if (lux > 0.01 && d < 1500 * air * EY.share(lux, 0, EY.SIZE.hull) && (!sim.smokeClear || sim.smokeClear(q, SIDE_OF))) take(c.x, c.y, now, true, 0);
      else if (d < SL.hear) take(c.x, c.y, now - 5, false, 100);
    }
    return any1 ? KNOWN : null;
  }
  function mind(sim     , q     , dark         )       {
    const now = sim.time, m = dark ? worker(sim, q) : null; q.man = m ? m.id : null;
    let want = false; q.why = null;
    if (m && (m.suppression || 0) > SL.duck && q.on) { q.darkUntil = now + SL.dark; q.why = 'The searchlight: out, he is under fire'; }
    if (m && now >= q.darkUntil && !(q.team === 1 && sim.disciplineHeld && sim.landing && sim.disciplineHeld())) {
      const s = known(sim, q, m); if (s && s.t > q.sign) q.sign = s.t;
      if (s || q.set || now - q.sign < SL.search) {
        want = true;
        const skill = sim.skill ? sim.skill(m, 'fieldcraft') : 0.5, mid = s ? DM.atan2(s.y - q.y, s.x - q.x) : q.face, d = s ? Math.hypot(s.x - q.x, s.y - q.y) : SL.far;
        if (s && s.seen) { q.want = mid; q.far = d; q.work.off = null; q.why = 'Holding the searchlight on them'; }
        else {
          const wide = s ? S.workWide(d, now - s.t) : SL.arc, w = S.workBeam(q.work, now, 'arc', s ? d : SL.far / SL.quick, wide, skill, S.halfSeen(sim, m.spotted, q.x, q.y, mid, wide + 0.05));
          q.want = mid + w.off; q.far = s ? d : 0; q.why = s ? 'Looking for them with the searchlight' : 'Searching with the searchlight';
        }
      }
    }
    if (want !== q.on) { q.on = want; if (want) { SL.stats.lit++; if (!q.told && sim.log) { q.told = true; sim.log(sim.landing ? 'LANDING' : 'LIGHTS', 'A searchlight comes on.'); } } }
    if (m && q.on) { m.intent = q.why; if (!(m.cooldown > 0.3)) m.cooldown = 0.3; }
  }
  /* everyone it shines on knows where it is, if he knows of nobody nearer his mind */
  function shown(sim     , q     )       {
    if (!(q.k > 0.3) || !sim.lampToEye) return; const box = sim.objects[q.box];
    for (const u of sim.units) {
      if (u.team === q.team || !able(u) || u.seen && u.seen.length) continue;
      const M = u.memory; if (M && sim.time - M.time < 5 && !M.lamp) continue;
      if (sim.lampToEye(u, box) > SL.told) u.memory = { x: q.x, y: q.y, time: sim.time, id: null, source: 'sight', lamp: true };
    }
  }

  /* ---- each step ------------------------------------------------------------------------------------------------------------- */
  const AT      = { l: { x: 0, y: 0, z: 0 }, far: 0, now: 0 };
  function step(sim     , dt        )       {
    const dark = !!(sim.isDark && sim.isDark());
    for (const q of sim.searchlights) {
      if (q.broken) { q.on = false; q.k = 0; q.hot = Math.max(0, q.hot - dt / SL.ember); continue; }
      /* one of the battle's lamps as well, for whoever shoots at it (power.ts), but with no light there: its light is in beams.ts */
      if (q.light == null && dark && sim.addLight) q.light = sim.addLight({ x: q.x, y: q.y, z: SL.z, kind: 'flood', I: 0, half: 0.1, yaw: q.face, on: false, team: q.team, extra: { search: 'a' + q.id, r: SL.glass } }).id;
      const l = q.light != null && sim.power ? sim.power.lights[q.light] : null, box = sim.objects[q.box], gen = q.gen != null ? sim.objects[q.gen] : null;
      if (l && l.broken || !box || !(box.hp > 0) || gen && !(gen.hp > 0)) {
        q.broken = true; q.on = false; q.k = 0; SL.stats.out++; if (l && !l.broken && sim.breakLight) sim.breakLight(l, 'hit');
        if (sim.log) sim.log(sim.landing ? 'LANDING' : 'LIGHTS', 'The searchlight is out.'); continue;
      }
      if (sim.time >= q.nextAt) { q.nextAt = sim.time + 0.25; mind(sim, q, dark); shown(sim, q); }
      q.k = clamp(q.k + (q.on ? dt / SL.strike : -dt / 0.15), 0, 1); q.hot = q.k > 0 ? 1 : Math.max(0, q.hot - dt / SL.ember);
      if (l) { const f = SL.box[0] / 2 + 0.03; l.on = q.on; l.lit = q.k > 0.3; l.team = q.team; l.x = q.x + DM.cos(q.a) * f; l.y = q.y + DM.sin(q.a) * f; }      // (its glass, clear of its own box)
      if (!q.on) continue;
      q.a += clamp(wrap(q.want - q.a), -SL.turn * dt, SL.turn * dt);
      AT.l.x = q.x; AT.l.y = q.y; AT.l.z = q.z; AT.far = q.far > 5 ? q.far : SL.far; AT.now = q.a;
      q.e += clamp(S.searchDip(sim, AT) - q.e, -SL.tip * dt, SL.tip * dt);
    }
  }
  /* the arc wavers as it burns: slow, a few in the hundred, and more while it is coming up */
  const waver = (t        , k        )         => 1 - (0.03 + 0.25 * (1 - k)) * (0.5 + 0.5 * DM.sin(t * 23) * DM.sin(t * 7.3 + 1));
  BM.sources.push((sim     , lamp     ) => {
    if (!SL.on || !sim.searchlights) return;
    for (const q of sim.searchlights) {
      if (!(q.k > 0.02)) continue;
      const c = DM.cos(q.a), s = DM.sin(q.a), ce = DM.cos(q.e), f = SL.ahead + 0.02;
      lamp('a' + q.id, sim.objects[q.box] || null, 'arc', q.x + c * ce * f, q.y + s * ce * f, q.z + DM.sin(q.e) * f, q.a, q.e, q.k * q.k * waver(sim.time + q.id, q.k));
    }
  });

  /* ---- where a beach has them ----------------------------------------------------------------------------------------------- */
  /* One to a stretch of beach, where the night is dark and the shore is held by men: on the highest ground behind one of its positions that looks
     down on the water, its cable's length from the men who will work it. */
  function onTheShore(sim     )       {
    const Lg = sim.landing; if (!Lg || !Lg.posts || !Lg.posts.length || !(sim.isDark && sim.isDark())) return;
    const DF = sim.landingDefence && sim.landingDefence(); if (DF && (DF.dispersed || DF.sentries)) return;      // (the defences of today do not show themselves so)
    const done = new Set     (), by = Lg.posts.slice().sort((a     , b     ) => (b.weight || 1) - (a.weight || 1));
    for (const p of by) {
      const k = p.sector || 0; if (done.has(k) || p.site === 'village' || !p.face) continue;
      const a = DM.atan2(p.face.y - p.y, p.face.x - p.x), c = DM.cos(a), s = DM.sin(a); let best      = null, bh = -Infinity;
      for (const back of [5, 9, 13, 17]) for (const side of [0, 6, -6, 12, -12]) {
        const x = p.x - c * back - s * side, y = p.y - s * back + c * side; if (x < 4 || y < 4 || x > sim.map.w - 4 || y > sim.map.h - 4 || sim.blocked(x, y, 1.4)) continue;
        const h = sim.heightAt(x, y), z = h + SL.z; let clear = true;
        for (const off of [-0.35, 0, 0.35]) { const w = a + off, d = 130; if (sim.losBlocked({ x: x + DM.cos(w), y: y + DM.sin(w), z }, { x: x + DM.cos(w) * d, y: y + DM.sin(w) * d, z: 1.5 }, null, null)) { clear = false; break; } }
        if (clear && h - back * 0.02 > bh) { bh = h - back * 0.02; best = { x, y }; }
      }
      if (best) { sim.placeSearchlight(best, a, { team: 1 }); done.add(k); }
    }
  }
  function begin(sim     )       {
    /* whoever laid one down as a thing (the map editor, map-doc.ts) has made a lamp */
    for (const o of sim.objects) if (o.fixture === 'searchlight' && o.hp > 0 && !(sim.searchlights || []).some((q     ) => q.box === o.id)) record(sim, o).set = true;
    if (sim.landing) onTheShore(sim);
  }
  if (Array.isArray(S.battleShape)) for (const k of ['searchlights', '_searchBegun']) if (!S.battleShape.includes(k)) S.battleShape.push(k);
  E.system({ name: 'searchlights', reads: ['units', 'light', 'landing'], writes: ['searchlights'], phase: 'end', after: ['mounted lamps'], before: ['beams'], when: () => SL.on === true && BM.on === true,
    run: (sim     , dt        ) => { if (!sim._searchBegun) { sim._searchBegun = true; begin(sim); } if (sim.searchlights && sim.searchlights.length) step(sim, dt || 0); } });

  root.CinderSearchlight = SL;
  if (typeof module !== 'undefined' && module.exports) module.exports = SL;
})(typeof globalThis !== 'undefined' ? globalThis : this);
