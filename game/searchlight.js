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
     ON THE CLOUD     (Borrowed light 7.425) Straight, it lights a spot ten yards across, and says where it stands to all who are in it. Under low
                      cloud it can be pointed up instead, and the whole field is lit as by a half moon (cloud-light.ts), from behind a hill if
                      need be: "artificial moonlight", 1944. Who holds it counts what that is worth (`worth`): the men of his side who would
                      then see somebody they have lost, and those afoot who feel their way in the dark; against them, his own whom it would
                      show crossing the open, and a section closing unseen. Never where the dark is his (his men have goggles and theirs have
                      not), and soonest where it is theirs. Once he has been shot at for showing it straight, he had rather have it on the
                      cloud whenever that will do. It takes somebody who knows the trick (`knows`).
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
    cloud: {                 // (Borrowed light 7.425) laid on the cloud
      on: true,
      every: 2, stay: 20,    // s between two looks at whether it is worth it, and the least it is left so (it takes seven to swing)
      gain: 1.5, need: 3,    // his men must see half as far again by it; and so many must be the better for it (EST)
      fresh: 60, lost: 45,   // s for which a man lost from sight is looked for, and for which it stays up when nobody needs it any more
      knows: 0.35,           // the fieldcraft from which a leader has heard of it (EST)
      even: 0.3,             // how much larger a share of one side has goggles, from which the dark is that side's
      ear: 40, foot: 6,      // m his word carries to the man at the wheels; m over the lamp at which its shaft is seen by whoever looks that way
    },
    stats: { made: 0, lit: 0, out: 0, cloud: 0 },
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
      face: a, a, e: -0.03, want: a, far: 0, on: false, k: 0, hot: 0, man: null, set: false, broken: false, nextAt: 0, darkUntil: -1, sign: -1e9, why: null, light: null, work: {}, order: null, lay: null, layAt: 0, needAt: 0, thinkAt: 0, burnt: false, word: null };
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
  /* ---- on the cloud ------------------------------------------------------------------------------------------------------- */
  /* a section closing on somebody who does not know of it: the dark is its cover (flares.ts sectionFlare has the same) */
  const CLOSING = new Set(['ASSEMBLE', 'ASSAULT', 'HASTY', 'CLEAR', 'BOMB']);
  const LAMP_LM = ()         => S.beams && S.beams.LAMPS.arc ? S.beams.LAMPS.arc.core : 0;
  /* the light of the open sky and the street lamps on a place: all there is without this */
  const bare = (sim     , x        , y        )         => { PT.x = x; PT.y = y; PT.z = undefined; return sim.ambientLux() + (sim.staticLux ? sim.staticLux(PT) || 0 : 0); };
  const PT      = { x: 0, y: 0, z: undefined }, E1      = { x: 0, y: 0, z: 0 }, E2      = { x: 0, y: 0, z: 0 };
  /* What it would be worth to his side: {eyes, feet, against, x, y}, the ground wanted in the middle of those it is for. G, the glow it would make. */
  function worth(sim     , q     , G     )      {
    const C = SL.cloud, now = sim.time, lm = LAMP_LM(), LK = S.lampKitModel, air = sim.skyShare ? Math.min(1, sim.visibility / Math.max(1e-6, sim.skyShare())) : 1;
    const h = (x        , y        )         => sim.heightAt ? sim.heightAt(x, y) || 0 : 0, W      = { eyes: 0, feet: 0, against: 0, x: 0, y: 0 }; let n = 0, looks = 0;
    for (const u of sim.units) {
      if (u.team !== q.team || !able(u) || u.civ || u.id === q.man) continue;
      const nv = !!(sim.gogglesOn && sim.gogglesOn(u)), sec = sim.sectionAI && sim.sectionAI[u.squad], going = !!(u.path && u.path.length) && (u._speed ?? 1) > 0.05 && u.posture !== 'prone';
      if (sec && CLOSING.has(sec.drill) && !(now - (sec.contactAt ?? -99) < 10)) { W.against++; continue; }
      const M = u.memory && u.memory.x != null && !u.memory.lamp && now - u.memory.time < C.fresh ? u.memory : sec && sec.threat && now - sec.threat.time < C.fresh ? sec.threat : null;
      if (M && !(u.seen && u.seen.length)) {
        const d = Math.hypot(M.x - u.x, M.y - u.y), E0 = bare(sim, M.x, M.y), E = E0 + S.cloudLight.wouldBe(G, lm, M.x, M.y, h(M.x, M.y)); PT.x = M.x; PT.y = M.y;
        const r = (e        )         => { const s = sim.showLux ? sim.showLux(PT, e) : e; return air * EY.both(nv ? EY.tubeReach(s, u.tubeKind) : EY.reach(s)); };
        if (d > r(E0) && d <= r(E) && looks < 12) {
          looks++; E1.x = u.x; E1.y = u.y; E1.z = h(u.x, u.y) + 1.5; E2.x = M.x; E2.y = M.y; E2.z = h(M.x, M.y) + 1.2;
          /* he would see him, and be seen: it is worth it to the man who lies still, and not to one who is crossing the open */
          if (!sim.losBlocked(E1, E2, u, null)) { if (going) W.against++; else { W.eyes++; W.x += M.x; W.y += M.y; n++; } continue; }
        }
        if (going && d < r(E)) continue;      // (near enough to somebody to be better off in the dark)
      }
      if (going && !nv && !u.torch && LK && LK.paceBy && !(sim.buildingAt && sim.buildingAt(u.x, u.y))) {
        const E0 = bare(sim, u.x, u.y), show = (e        )         => sim.showLux ? sim.showLux(u, e) : e, p = LK.paceBy(sim, u, show(E0));
        if (p < LK.walk && LK.paceBy(sim, u, show(E0 + S.cloudLight.wouldBe(G, lm, u.x, u.y, h(u.x, u.y)))) > p + 0.2) { W.feet++; W.x += u.x; W.y += u.y; n++; }
      }
    }
    if (n) { W.x /= n; W.y /= n; } else { W.x = q.at ? q.at.x : sim.map.w / 2; W.y = q.at ? q.at.y : sim.map.h / 2; }
    return W;
  }
  /* which side the dark belongs to: the share of his men with goggles less that of theirs. (What the other army is issued is no secret.) */
  function darkIs(sim     , team     )         {
    let a = 0, b = 0, na = 0, nb = 0;
    for (const u of sim.units) { if (!u.alive || u.vehicle || u.civ || u.zombie) continue; if (u.team === team) { na++; if (u.nightSight) a++; } else { nb++; if (u.nightSight) b++; } }
    return (na ? a / na : 0) - (nb ? b / nb : 0);
  }
  /* whether it should be on the cloud, looked at every couple of seconds by whoever leads the man at its wheels: sets q.lay {a, e} or takes it away.
     s: who is known of (known); clear: whether the lamp itself has a line to him */
  function weigh(sim     , q     , m     , s     )       {
    const C = SL.cloud, now = sim.time, CLO = S.cloudLight; if (now < q.thinkAt) return; q.thinkAt = now + C.every;
    const drop = ()       => { if (q.lay) { q.lay = null; q.layAt = now; } q.word = null; };
    if (!C.on || !CLO || !S.lampKitModel || q.order === 'ground') return drop();
    const node = sim.commandNet && sim.commandNet.squads ? sim.commandNet.squads[m.squad] : null, L = node && node.leader !== m.id && sim.unitById ? sim.unitById(node.leader) : null;
    const boss = L && able(L) && Math.hypot(L.x - m.x, L.y - m.y) < C.ear ? L : m, wise = Math.max(sim.skill ? sim.skill(boss, 'fieldcraft') : 0.5, sim.skill ? sim.skill(m, 'fieldcraft') : 0.5);
    if (!q.order && wise < C.knows) return drop();
    const at = q.at || { x: sim.map.w / 2, y: sim.map.h / 2 }, G = CLO.lay(sim, q.x, q.y, q.z, at.x, at.y), E0 = bare(sim, at.x, at.y), E = G ? G.g.E * LAMP_LM() : 0;
    if (!G || q.order !== 'cloud' && !(EY.both(EY.reach(E0 + E)) >= C.gain * EY.both(EY.reach(E0)))) { if (!q.lay || now - q.layAt > C.stay) drop(); return; }
    let yes = q.order === 'cloud', W      = null;
    if (!yes) {
      const own = darkIs(sim, q.team); if (own > C.even) return drop();
      W = worth(sim, q, G.g); const good = W.eyes + W.feet, theirs = own < -C.even;
      yes = good >= (theirs ? 1 : C.need) && good > 1.5 * W.against;
      /* and where the other side sees in the dark and his own does not, whenever he would burn it at all: a beam swung about shows his men a spot at a time */
      if (theirs && !W.against && (s || q.set || now - q.sign < SL.search)) yes = true;
      /* somebody in sight whom the beam cannot be laid on, for what stands between, or not without being shot at for it again */
      if (s && s.seen && !W.against) {
        E1.x = q.x + DM.cos(q.a); E1.y = q.y + DM.sin(q.a); E1.z = q.z; E2.x = s.x; E2.y = s.y; E2.z = (sim.heightAt ? sim.heightAt(s.x, s.y) || 0 : 0) + 1;
        const hid = sim.losBlocked(E1, E2, null, null); if (!yes) yes = hid || q.burnt; else if (!hid && !q.burnt && !q.lay) yes = false;
      }
      if (yes) q.needAt = now; else if (q.lay && now - q.needAt < C.lost && !W.against) yes = true;
      if (yes && (W.eyes || W.feet)) q.at = { x: clamp(W.x, 0, sim.map.w), y: clamp(W.y, 0, sim.map.h) };
    }
    if (!yes) { if (!q.lay || now - q.layAt > C.stay) drop(); return; }
    if (q.lay) { q.lay.a = G.a ?? q.a; q.lay.e = G.e; return; }
    if (!q.order && now - q.layAt < C.stay && q.layAt > 0) return;
    /* his word for it, if he is not the man himself, and it is done when it has been heard */
    if (boss !== m && sim.cqbCall && !q.word) { const call = sim.cqbCall(boss, 'Get that light on the cloud!', { effort: 'raised' }); if (call) { q.word = call; return; } }
    if (q.word) { if (!q.word.done && now < q.word.t1 + 2) return; const heard = q.word.heard.includes(m.id); q.word = null; if (!heard) return; }
    q.lay = { a: G.a ?? q.a, e: G.e }; q.layAt = now; q.needAt = now; SL.stats.cloud++;
    if (!q.toldUp && sim.log) { q.toldUp = true; sim.log(sim.landing ? 'LANDING' : 'LIGHTS', 'A searchlight is laid on the cloud, to light the ground under it.'); }
  }

  function mind(sim     , q     , dark         )       {
    const now = sim.time, m = dark ? worker(sim, q) : null; q.man = m ? m.id : null;
    let want = false; q.why = null;
    if (m && (m.suppression || 0) > SL.duck && q.on) { q.darkUntil = now + SL.dark; q.why = 'The searchlight: out, he is under fire'; if (!q.lay) q.burnt = true; }
    if (q.lay && (!m || now < q.darkUntil)) { q.lay = null; q.layAt = now; }
    if (m && now >= q.darkUntil && !(q.team === 1 && sim.disciplineHeld && sim.landing && sim.disciplineHeld())) {
      const s = known(sim, q, m); if (s && s.t > q.sign) q.sign = s.t;
      weigh(sim, q, m, s);
      if (q.lay) {
        /* tipped up in the dark, and struck when it is near where it is to be */
        q.want = q.lay.a; q.far = 0; q.work.off = null; want = q.on || Math.abs(q.lay.e - q.e) < 0.15; q.why = 'Lighting the ground by the cloud';
      } else if (s || q.set || now - q.sign < SL.search) {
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
    if (m && (q.on || q.lay)) { m.intent = q.why; if (!(m.cooldown > 0.3)) m.cooldown = 0.3; }
  }
  /* everyone it shines on knows where it is, if he knows of nobody nearer his mind */
  function shown(sim     , q     )       {
    if (!(q.k > 0.3) || !sim.lampToEye) return; const box = sim.objects[q.box];
    /* (Borrowed light 7.425) pointed up it dazzles nobody, but the shaft of it stands over the lamp for miles, and whoever can see the foot of that knows */
    if (q.e > 0.6) {
      if (sim.time < (q.footAt || 0)) return; q.footAt = sim.time + 2; FOOT.x = q.x + DM.cos(q.a) * 1.2; FOOT.y = q.y + DM.sin(q.a) * 1.2; FOOT.z = q.z + SL.cloud.foot;
      for (const u of sim.units) {
        if (u.team === q.team || !able(u) || u.seen && u.seen.length) continue; const M = u.memory; if (M && sim.time - M.time < 30 && !M.lamp) continue;
        const g = sim.heightAt ? sim.heightAt(u.x, u.y) || 0 : 0; E1.x = u.x; E1.y = u.y; E1.z = g + (u.posture === 'prone' ? 0.4 : u.posture === 'crouch' ? 1.1 : 1.6);
        if (!sim.losBlocked(E1, FOOT, u, null)) u.memory = { x: q.x, y: q.y, time: sim.time, id: null, source: 'sight', lamp: true };
      }
      return;
    }
    for (const u of sim.units) {
      if (u.team === q.team || !able(u) || u.seen && u.seen.length) continue;
      const M = u.memory; if (M && sim.time - M.time < 5 && !M.lamp) continue;
      if (sim.lampToEye(u, box) > SL.told) u.memory = { x: q.x, y: q.y, time: sim.time, id: null, source: 'sight', lamp: true };
    }
  }

  /* ---- each step ------------------------------------------------------------------------------------------------------------- */
  const AT      = { l: { x: 0, y: 0, z: 0 }, far: 0, now: 0 }, FOOT      = { x: 0, y: 0, z: 0 };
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
      if (!q.on && !q.lay) continue;
      q.a += clamp(wrap(q.want - q.a), -SL.turn * dt, SL.turn * dt);
      if (q.lay) { q.e += clamp(q.lay.e - q.e, -SL.tip * dt, SL.tip * dt); continue; }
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

  SL.worth = worth;
  root.CinderSearchlight = SL;
  if (typeof module !== 'undefined' && module.exports) module.exports = SL;
})(typeof globalThis !== 'undefined' ? globalThis : this);
