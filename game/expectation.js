/* GENERATED from src/expectation.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* What he expects 7.314 — where a man believes the enemy may be, from what he has seen, heard and been told, how sure he
   still is and how soon it could reach him; read by his frame of mind (frame-of-mind.ts), his eyes and his carry.

   What a man knew of an enemy out of sight lived seconds: his memory (one slot, the newest contact) 14 s, what a mate's
   call told him 10 s, his section's contact 20 s, and every reader asked its own window of it (5 s to 120 s). Sized for a
   fight across a few hundred metres, it made a man told of a section at the farm 800 m ahead forget it before he had
   walked ten paces, and nothing he expected changed where he looked or how he carried his rifle: carry, eyes, pace and
   pulse moved only for an enemy seen or rounds coming in.

   A BELIEF is a place the enemy may be, gathered from the battle's own stores as they change (nothing here sees or
   hears anything itself):

     HIS OWN EYES AND EARS   u.memory (weapons.ts perceive, ai-picture.ts, ears.ts): a sighting to a couple of metres, a
                             sound to a tenth of its distance.
     A MATE'S CALL           u.mk.told (mates-word.ts): what the words he heard place, with their own error.
     HIS SECTION             the section's contact as its plan hands it to its men (ai-section.ts publishPlan, the one
                             soldierThreat reads).
     HIS BRIEF               where his side was told the enemy is (sim.briefedEnemy: an exercise's position, a drill's
                             figures, a raid's posts), from the start and at any distance, as only suspected.

   HOW OLD IS TOO OLD depends on how far away it is. An unseen enemy may have moved: he may be anywhere in a circle that
   grows at a walking pace from when the word was true (a vehicle's at a track's), with even odds after two minutes that
   he is still where he was (EST), and the whole belief fades with a half life (EST). A minute-old word of a rifleman in
   the next room still points at the room, as he is likely still in it, and the share that may have gone anywhere is
   spread over a circle bigger than the house; a minute-old report of a section 800 m off points within a few degrees.
   So no belief has a window: what the circle, the odds and the fading make of it is all there is, in a house and on a
   march alike.

   HOW SOON IT COULD REACH HIM is read as the frame of mind reads a man it can see (frame-of-mind.ts hurtRate): the share
   of a fight's rounds that would land on him from where the enemy may be, over the time to lay a rifle on him from a
   face turned who knows where, halved because nobody has fired yet; less if something hides him from the place he was
   told of. Where the enemy may be is a spread, so it is the mean over the place he was (the word's own error) and over
   the circle he could have reached, not the circle's nearest point: a man the circle has grown round is not under the
   rifle of a man who may be anywhere in it. A belief about a man he can see now is that man, already counted. Told of a
   rifleman 20 m off a man has about two seconds; 300 m off, minutes; 3 km off, a day. Nothing knows the map.

   WHAT IT CHANGES. His frame of mind counts it (in place of the 8 s memory 7.313 read). His eyes, when nothing claims them
   (walking his route, looking about, or his arc in a defence when the belief lies in it), go to the most pressing belief
   within 900 m while more of its danger is at the place than anywhere the enemy could have gone since, swept as wide
   as the place looks from him; one behind him on the move, or outside his arc, gets a glance over his shoulder about
   once in the time it gives him (3 to 15 s), while that is under two minutes. His carry: with contact a few seconds off
   (EST 6 s) the high ready, the weapon most of the way up; within a minute and a half the low ready; otherwise the
   patrol carry.

   Since: his pace and route and a task's own clock (Pace 7.315, pace.ts); what his side has told him, its brief, the last
   patrol's word and the company net's, kept here as beliefs (What the side knows 7.316, side-picture.ts).
   Not yet: his pulse in anticipation.
   Switch: S.expectModel.on (false: nothing gathered, every seam returns what it did, the frame of mind reads as 7.313). */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, DM = root.CinderDMath, clamp = SIM.clamp;
  const EX      = S.expectModel = S.expectModel || {};
  if (EX.on === undefined) EX.on = true;
  Object.assign(EX, {
    every: 0.5,                               // s: beliefs gathered and weighed
    most: 12,                                 // the most beliefs a man keeps (the newest)
    mostSide: 16,                             // (7.316) with his side's picture: the most he keeps (the most pressing)
    speed: { man: 1.4, vehicle: 6 },          // m/s: how fast the circle an unseen enemy may be in grows (EST)
    stay: 120,                                // s: after this, even odds he is still where he was (EST)
    half: 300,                                // s: a belief's half life (EST)
    gone: 0.02,                               // a belief this faint is let go
    same: 15,                                 // m: within this (or inside its circle) a new word is about the same place
    own: { sight: 2, sound: 0.1, least: 5, sureSeen: 1.0, sureHeard: 0.7 },   // m, share of distance, m; how sure
    call: { sure: 0.8, least: 4 },            // a mate's call: how sure, and the least error its words carry
    section: { r: 15, sure: 0.6, suspected: 40, sureSuspected: 0.4 },        // his section's contact; a briefed one
    /* his eyes: within m, the widest sweep (rad), beyond side (rad) off his way it is behind him; a glance over his
       shoulder (for s) about every T s, between least and most, while T is under glance s; on his way, back on his
       route routeFor s of every route s */
    look: { within: 900, wide: 0.8, side: 1.75, least: 3, most: 15, for: 1.5, glance: 120, route: 4, routeFor: 1.2 },
    carry: { high: 6, low: 90 },              // s: contact this soon raises the weapon (EST)
    stats: { gathered: 0, looks: 0 }
  });
  if (S.soldierShape) S.soldierShape.fields.push('expect');
  const wrap = (a        ) => DM.atan2(DM.sin(a), DM.cos(a));
  const on = () => EX.on === true;
  const able = (u     ) => !!u && u.alive && !u.dead && !u.zombie && !u.vehicle && !u.incapacitated && !u.editorRemoved && !u.civilian;
  /* (7.316) a vehicle holds its crew's beliefs: the hull's own eyes (v.memory, v.seen) and the side's words it was given */
  const hull = (v     ) => !!v && v.vehicle && v.alive !== false && !v.dead && !v.editorRemoved && (v.team === 0 || v.team === 1);
  const side = () => !!(S.sidePictureModel && S.sidePictureModel.on === true);
  const h01 = (a        , b        ) => { let h = Math.imul((a | 0) ^ 0x9e3779b9, 2246822507) ^ Math.imul(b | 0, 3266489917); h ^= h >>> 15; return (h >>> 0) / 4294967296; };

  /* ---- what he believes ---------------------------------------------------------------------------------------------- */

  /* A belief as it stands now: how far the enemy could have gone, the odds he is still where he was, how sure he still
     is that anyone is there at all. (7.316) A word of the side's picture keeps its own clock: a position the enemy means
     to hold stays held for hours (side-picture.ts), a man in a fight moves on in minutes (EX.stay, EX.half). A word of a
     force waiting to move (still: the hour it steps off) has it going nowhere until then; it grows less sure from when it
     was true all the same. */
  function grown(sim     , b     ) {
    const age = Math.max(0, sim.time - b.t), went = b.still != null ? Math.max(0, sim.time - Math.max(b.t, b.still)) : age;
    return { r: b.r0 + went * (b.vehicle ? EX.speed.vehicle : EX.speed.man), stay: DM.pow(0.5, went / (b.stay || EX.stay)),
      sure: b.sure * DM.pow(0.5, age / (b.half || EX.half)), age };
  }
  /* How wide the place he believes in has become: the word's own error while the enemy is likely still there, opening out
     to all he could have reached as the odds go. */
  const spread = (b     , n     ) => b.r0 + (1 - n.stay) * (n.r - b.r0);
  /* (7.316) What another word must fall within to be about the same enemy. A minute-old word's place is as wide as it has
     become; a word of the side's picture that is likely still true (a position held) is its place, not the hours of
     walking its circle has grown by: a fresh contact 2 km off is not the platoon the patrol saw at the farm. */
  const reach = (b     , n     ) => (b.stay != null && n.stay >= 0.5 ? b.r0 : spread(b, n));
  /* Add a belief, or freshen the one about the same enemy or the same place (a newer word replaces an older). */
  function believe(sim     , u     , b     ) {
    const E = u.expect || (u.expect = { list: [], rate: 0, T: Infinity, why: '', look: null, at: -1 });
    for (let i = 0; i < E.list.length; i++) {
      const o = E.list[i];
      if ((o.src === 'brief') !== (b.src === 'brief')) continue;   // a brief stands beside what he learns, never in place of it
      const same = (b.id != null && o.id === b.id) || Math.hypot(o.x - b.x, o.y - b.y) < Math.max(EX.same, reach(o, grown(sim, o)));
      if (!same) continue;
      if (o.t > b.t || (o.t === b.t && o.r0 <= b.r0)) return;
      E.list[i] = b; return;
    }
    E.list.push(b);
    if (side()) {
      /* (7.316) with his side's picture he keeps the most pressing (the rate each gave at the last weighing), not the
         newest: a brief's position hours old can matter more than a minute-old crack */
      if (E.list.length > EX.mostSide) {
        let k = -1, lo = Infinity;
        for (let i = 0; i < E.list.length - 1; i++) { const l = E.list[i]._l; if (l != null && l < lo) { lo = l; k = i; } }
        if (k >= 0) E.list.splice(k, 1); else { E.list.sort((a     , c     ) => c.t - a.t); E.list.length = EX.mostSide; }
      }
    } else if (E.list.length > EX.most) { E.list.sort((a     , c     ) => c.t - a.t); E.list.length = EX.most; }
  }
  /* Whose side a known entity is on, and whether it could hurt him (an infected is the frame of mind's other part). */
  function hostile(sim     , u     , id     ) {
    if (id == null || !sim.entity) return true;
    const e = sim.entity(id);
    if (!e) return true;
    return e.team !== u.team && !e.zombie && !e.civilian && (!sim.threatens || sim.threatens(e));
  }
  /* What has reached him since the last gathering, from the battle's own stores; brief: where the enemy is, as his side
     was told it (sim.briefedEnemy: an exercise's position, a drill's figures, a raid's posts), standing knowledge as long
     as the brief stands, so it is as fresh as the gathering. */
  function gather(sim     , u     , brief        ) {
    if (brief) for (const p of brief) {
      if (p && p.x != null) believe(sim, u, { x: p.x, y: p.y, t: sim.time, id: null, vehicle: false, src: 'brief',
        r0: EX.section.suspected, sure: EX.section.sureSuspected });
    }
    const m = u.memory;
    if (m && m.x != null && m.time != null && hostile(sim, u, m.id)) {
      const seen = m.source === 'sight' || (m.source == null && !m.heard);
      const d = Math.hypot(m.x - u.x, m.y - u.y);
      believe(sim, u, { x: m.x, y: m.y, t: m.time, id: m.id ?? null, vehicle: !!m.vehicle, src: 'own', heard: !seen,
        r0: seen ? EX.own.sight : Math.max(EX.own.least, EX.own.sound * d), sure: seen ? EX.own.sureSeen : EX.own.sureHeard });
    }
    const T = u.mk && u.mk.told;
    if (T && !T.there && T.x != null && T.t != null)
      believe(sim, u, { x: T.x, y: T.y, t: T.t, id: null, vehicle: T.kind === 'vehicle', src: 'call', by: T.by,
        r0: Math.max(EX.call.least, T.err || 0), sure: EX.call.sure });
    const plan = sim.plans && u.squad != null ? sim.plans[u.squad] : null, c = plan && plan.contact;
    if (c && c.x != null && c.time != null && c !== m && hostile(sim, u, c.id)) {
      const sus = !!c.suspected;
      believe(sim, u, { x: c.x, y: c.y, t: c.time, id: c.id ?? null, vehicle: !!c.vehicle, src: sus ? 'brief' : 'section',
        r0: sus ? EX.section.suspected : EX.section.r, sure: sus ? EX.section.sureSuspected : EX.section.sure });
    }
    /* (7.316) his side's words (side-picture.ts): his brief, the last patrol's, the net's, each once, as it reached him,
       with when it was true, its error, how sure and its own clock */
    const K = side() ? u.knows : null;
    if (K && K.g < K.ids.length && sim.sideWord) {
      for (let i = K.g; i < K.ids.length; i++) {
        const w = sim.sideWord(u.team, K.ids[i]);
        if (w) believe(sim, u, { x: w.x, y: w.y, t: w.t, id: w.eid ?? null, vehicle: !!w.vehicle, src: w.src, heard: !!w.heard,
          r0: w.r0, sure: w.sure, stay: w.stay, half: w.half, still: w.still, n: w.n, what: w.what });
      }
      K.g = K.ids.length;
    }
    EX.stats.gathered++;
  }

  /* ---- how soon it could reach him ------------------------------------------------------------------------------------- */

  /* The rate (/s) an armed man x m off could hurt him at, nobody having fired yet and his face turned who knows where:
     frame-of-mind.ts hurtRate's own law (the time to lay a rifle on him by Fitts, a gun's lay for a vehicle; the share
     of a fight's rounds on his body's box), so a belief and a man he can see are weighed alike. */
  const log2 = (x        ) => DM.log10(x) * 3.321928094887362;
  function lawFor(u     , vehicle         ) {
    const MIND = S.mindModel || {}, FP = S.firePaceModel || { a: 0.1, eye: 0.1, chest: 0.36 }, H = S.headModel || { bodyW: 0.36, bodyH: 0.87 };
    const share = S.shareIn || ((w        , h        , s        , x        ) => Math.min(1, w / (2 * s * x)) * Math.min(1, h / (2 * s * x)));
    /* (7.316) a hull's crew (side-picture.ts) is weighed as its hull: its own breadth and height take the rounds */
    const bw = u.vehicle ? (u.w || 2.5) : H.bodyW;
    const bh = u.vehicle ? (u.h || 2) : H.bodyH * (u.posture === 'prone' ? 0.5 : u.posture === 'crouch' ? 0.7 : 1), quiet = MIND.quiet ?? 0.5;
    const fitts = MIND.fitts ?? 0.086, off = (MIND.remembered ? MIND.remembered.off : 1.57) + FP.eye;
    const s = vehicle ? (MIND.gun ? MIND.gun.spread : 0.004) : (MIND.theirSpread ?? 0.012), lay = vehicle && MIND.gun ? MIND.gun.lay : 0;
    return (x        ) => {
      const t = lay || FP.a + fitts * log2(1 + off / (FP.chest / Math.max(1, x)));
      return quiet * share(bw, bh, s, Math.max(1, x)) / Math.max(0.1, t);
    };
  }
  /* The mean of f over a disc of radius r whose centre is d m from him, the enemy as likely anywhere in it: rings round
     him, each weighted by the length of it inside the disc (half-angle a: cos a = (x² + d² - r²) / 2xd), summed in equal
     steps of ln x so the near rings, where f is large, are not skipped. A disc small for its distance is its centre. */
  const RINGS = 20;
  function overDisc(f                       , d        , r        ) {
    if (r <= Math.max(1, 0.1 * d)) return f(d);
    const dd = Math.max(d, 0.01), lo = Math.max(0.5, dd - r), hi = dd + r, k = DM.ln(hi / lo) / (RINGS - 1);
    let sum = 0, prev = 0;
    for (let i = 0; i < RINGS; i++) {
      const x = lo * DM.exp(k * i);
      const a = x <= r - dd ? Math.PI : DM.acos(clamp((x * x + dd * dd - r * r) / (2 * x * dd), -1, 1));
      const h = f(x) * 2 * a * x * x;                            // f × the ring's length inside × dx/d(ln x)
      if (i) sum += 0.5 * (h + prev) * k;
      prev = h;
    }
    if (dd < r) sum += f(0.5) * Math.PI * 0.25;                  // the little disc round him the rings start outside
    return sum / (Math.PI * r * r);
  }
  /* The rate one belief could hurt him at (/s): sure the enemy is there at all, times the mean over where he may be: still
     at the place he was (the word's own error round it; hidden from there, the rate his cover leaves), or anywhere the
     time since lets him have got to. A minute-old word of a rifleman in the next room stays pressing while he may well
     still be in it; the share that has gone anywhere is spread over a circle that soon holds the whole house. */
  function rateOf(sim     , u     , b     , n     , d        ) {
    const MIND = S.mindModel || {}, f = lawFor(u, !!b.vehicle);
    let still = overDisc(f, d, b.r0);
    if (d > b.r0 && d - b.r0 < (MIND.coverWithin ?? 150) && sim.protectedAt && !u.vehicle) {
      const k = b.r0 / d, q = { x: b.x + (u.x - b.x) * k, y: b.y + (u.y - b.y) * k };
      if (sim.protectedAt(u, q, u.posture)) still *= MIND.covered ?? 0.15;
    }
    const moved = n.stay < 0.999 ? overDisc(f, d, n.r) : 0, here = n.stay * still, all = here + (1 - n.stay) * moved;
    n.place = all > 0 ? here / all : 1;   // how much of it comes from the place he was told of (his eyes, below)
    return n.sure * all * (u.vehicle ? hullHurt(sim, u.of || u, b) : 1);
  }
  /* (7.316) The share of what a word is about that could get through a hull's side (vehicles.ts canDefeat): rounds that
     cannot are no harm to it, so a tank's crew does not creep away from riflemen a kilometre off, nor from a truck heard
     3 km off as from a tank. A known man or vehicle is asked about himself; an anti-tank team is taken to; men, a machine
     gun, a marksman or a vehicle with nothing more named are the share of the enemy's of that kind whose weapons could,
     by what his side issues (a section's launcher, a carrier's cannon), not by where they are. Kept a minute on the
     hull's beliefs. v is the hull itself (a stand-in at another place carries it as `of`). */
  function hullHurt(sim     , v     , b     ) {
    if (!sim.canDefeat || !v.expect) return 1;
    if (b.id != null && sim.entity) { const e = sim.entity(b.id); if (e) return sim.canDefeat(e, v) ? 1 : 0; }
    if (b.what === 'AT') return 1;
    const k = b.vehicle ? 'veh' : b.what === 'MG' || b.what === 'marksman' ? b.what : 'men';
    const H = v.expect.hurt || (v.expect.hurt = { at: -Infinity, men: -1, MG: -1, marksman: -1, veh: -1 });
    if (sim.time - H.at > 60) { H.men = H.MG = H.marksman = H.veh = -1; H.at = sim.time; }
    if (H[k] < 0) {
      let n = 0, can = 0;
      const foe = (e     ) => e.team !== v.team && (e.team === 0 || e.team === 1);
      if (k === 'veh') {
        for (const e of sim.vehicles || []) if (e.alive !== false && !e.dead && !e.destroyed && !e.knockedOut && !e.editorRemoved && foe(e)) { n++; if (sim.canDefeat(e, v)) can++; }
      } else for (const m of sim.units) {
        if (!m.alive || m.vehicle || m.zombie || m.civilian || !foe(m)) continue;
        if (k !== 'men' && (!sim.contactKind || sim.contactKind(m) !== k)) continue;
        n++; if (sim.canDefeat(m, v)) can++;
      }
      H[k] = n ? can / n : 1;
    }
    return H[k];
  }
  /* "one a mate called, 300 m north-east, 40 s ago" */
  const POINTS = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];
  function describe(b     , n     , d        , u     ) {
    const brg = DM.atan2(b.y - u.y, b.x - u.x), dir = POINTS[((Math.round(brg / (Math.PI / 4)) % 8) + 8) % 8];
    const ago = n.age < 90 ? Math.round(n.age) + ' s ago' : n.age < 5400 ? Math.round(n.age / 60) + ' min ago' : Math.round(n.age / 3600) + ' h ago';
    /* (7.316) the patrol's and the net's words say what they were about */
    const thing = b.what === 'MG' ? 'a machine gun' : b.what === 'AT' ? 'an anti-tank team' : b.vehicle ? 'a vehicle' : 'the enemy';
    const what = b.src === 'own' ? (b.heard ? 'one he heard' : 'one he lost sight of') : b.src === 'call' ? 'one a mate called'
      : b.src === 'brief' ? 'the enemy he was briefed on' : b.src === 'patrol' ? thing + ' the patrol saw'
      : b.src === 'net' ? thing + (b.heard ? ' heard firing, on the net' : ' reported on the net') : 'the enemy his section reported';
    return what + ', ' + Math.round(d) + ' m ' + dir + (b.src === 'brief' && n.age < 1 ? '' : ', ' + ago);
  }
  /* Weigh his beliefs: the rate they give, the largest and why, the one his eyes should go to; let go of the faint ones
     and the ones he has seen fall. A belief about an enemy he can see now is that man, counted by the frame of mind. */
  function weigh(sim     , u     ) {
    const E = u.expect;
    if (!E) return null;
    const seen        = [];
    for (const id of u.seen || []) { const e = sim.entity ? sim.entity(id) : null; if (e && e.team !== u.team) seen.push(e); }
    let rate = 0, top = 0, why = '', look      = null, lookRate = 0;
    const keep        = [], now        = [];
    for (const b of E.list) {
      const n = grown(sim, b);
      if (n.sure < EX.gone) continue;
      if (b.id != null && sim.entity) {
        const e = sim.entity(b.id);
        if (e && (e.alive === false || e.dead) && u.spotted && (u.spotted[b.id] || 0) > 0.5) continue;   // he saw him go down
      }
      keep.push(b); now.push(n);
    }
    for (let i = 0; i < keep.length; i++) {
      const b = keep[i], n = now[i], s = spread(b, n), rr = reach(b, n);
      if (seen.some((e     ) => (b.id != null && e.id === b.id) || Math.hypot(e.x - b.x, e.y - b.y) < Math.max(EX.same, rr))) continue;
      /* a brief is what he was told before; a firmer word of the same place since stands for it */
      if (b.src === 'brief' && keep.some((o     , j        ) => o.src !== 'brief' && now[j].sure >= n.sure &&
        Math.hypot(o.x - b.x, o.y - b.y) < Math.max(EX.same, rr))) continue;
      const d = Math.hypot(b.x - u.x, b.y - u.y), l = rateOf(sim, u, b, n, d);
      b._l = l;   // (7.316) what it gave: the least pressing goes first when he holds too many (believe)
      rate += l;
      if (l > top) { top = l; why = describe(b, n, d, u); }
      /* where his eyes can do some good: the place he was told of, outside him and within his sight, while more of the
         danger is there than anywhere the enemy could have gone since; swept as wide as the place now looks */
      if (d > b.r0 && d - b.r0 < EX.look.within && n.place >= 0.5 && l > lookRate) {
        lookRate = l; look = { x: b.x, y: b.y, w: clamp(DM.atan2(s, d), 0.08, EX.look.wide), s, T: 1 / l };
      }
    }
    E.list = keep; E.rate = rate; E.top = top; E.why = why; E.look = look; E.T = rate > 1e-9 ? 1 / rate : Infinity; E.at = sim.time;
    return E;
  }
  /* For the frame of mind: the rate his expectations add, its largest part, and why (fresh to a gathering's interval). */
  P.expectRate = function (           u     ) {
    if (!on() || !u || !u.expect) return null;
    const E = this.time - u.expect.at < EX.every ? u.expect : weigh(this, u);
    return E && E.rate > 0 ? { rate: E.rate, top: E.top, why: E.why } : null;
  };
  /* (Pace 7.315) For judging the way ahead: the rate his beliefs would give him at another place p, as if he stood
     there (his own body, in his posture or the one given), read as weigh reads them: a belief a man he sees explains,
     or a brief a firmer word of the same place stands for, is left out. Nothing of his is changed. */
  /* (Pace 7.315) withSeen: and the armed men he can see now, each as a belief at the place he stands, as sure as can
     be and going nowhere, through the same law: so the danger of a place ahead (pace.ts) counts the enemy in plain
     view. A hull counts only the men whose weapons could get through its side (vehicles.ts canDefeat). */
  P.expectRateAt = function (           u     , p     , posture         , withSeen          ) {
    const has = !!(u && u.expect && u.expect.list && u.expect.list.length);
    if (!on() || !u || !p || !(has || (withSeen && u.seen && u.seen.length))) return 0;
    /* a stand-in at p with what the law reads of him; never Object.create(u): a man made a prototype gets a layout of
       his own, and the men of a battle split into dozens (test-layout-7402) */
    const v = { x: p.x, y: p.y, posture: posture || u.posture, vehicle: !!u.vehicle, w: u.w, h: u.h, of: u };   // of: the hull itself, for hullHurt
    const seen        = [];
    for (const id of u.seen || []) { const e = this.entity ? this.entity(id) : null; if (e && e.team !== u.team) seen.push(e); }
    let rate = 0;
    if (withSeen) for (const e of seen) {
      if (e.zombie || e.civilian || e.alive === false || (e.vehicle && (e.knockedOut || e.destroyed)) || (this.threatens && !this.threatens(e))) continue;
      if (u.vehicle && this.canDefeat && !this.canDefeat(e, u)) continue;
      rate += rateOf(this, v, { x: e.x, y: e.y, id: e.id, vehicle: !!e.vehicle, r0: EX.own.sight }, { sure: 1, stay: 1, r: EX.own.sight }, Math.hypot(e.x - v.x, e.y - v.y));
    }
    const list = has ? u.expect.list : [], now = list.map((b     ) => grown(this, b));
    for (let i = 0; i < list.length; i++) {
      const b = list[i], n = now[i], s = reach(b, n);   // (7.316) as weigh: a side's word likely still true is its place
      if (n.sure < EX.gone) continue;
      if (seen.some((e     ) => (b.id != null && e.id === b.id) || Math.hypot(e.x - b.x, e.y - b.y) < Math.max(EX.same, s))) continue;
      if (b.src === 'brief' && list.some((o     , j        ) => o.src !== 'brief' && now[j].sure >= n.sure &&
        Math.hypot(o.x - b.x, o.y - b.y) < Math.max(EX.same, s))) continue;
      rate += rateOf(this, v, b, n, Math.hypot(b.x - v.x, b.y - v.y));
    }
    return rate;
  };
  /* For anyone: what he believes now, each with how far the enemy could have gone, the odds he is still there, how sure
     he still is and how wide the place has become. */
  P.expectations = function (           u     ) {
    if (!u || !u.expect) return [];
    return u.expect.list.map((b     ) => { const n = grown(this, b); return { ...b, ...n, spread: spread(b, n) }; });
  };
  /* Gather and weigh one man now, between the engine's turns (his record, a test). */
  P.expectNow = function (           u     ) {
    if (!on() || !(able(u) || (side() && hull(u)))) return null;
    gather(this, u, this.briefedEnemy ? this.briefedEnemy(u.team) : null);
    return u.expect ? weigh(this, u) : null;
  };

  if (root.CinderEngine) root.CinderEngine.system({
    name: 'mind.expect',
    reads: ['units.memory', 'units.mk', 'plans.contact', 'units.seen', 'units.spotted', 'units.posture', 'briefedEnemy',
      'units.knows', 'sideKnows', 'vehicles.memory', 'vehicles.seen'],
    writes: ['units.expect', 'vehicles.expect'],
    every: EX.every,
    when: () => on(),
    run(sim     ) {
      const briefs      = {};
      for (const u of sim.units) {
        if (!able(u)) continue;
        if (!(u.team in briefs)) briefs[u.team] = sim.briefedEnemy ? sim.briefedEnemy(u.team) || null : null;
        gather(sim, u, briefs[u.team]);
        if (u.expect) weigh(sim, u);
      }
      /* (7.316) each hull's crew: what the hull's eyes have had, and the side's words it was given (side-picture.ts) */
      if (side()) for (const v of sim.vehicles || []) {
        if (!hull(v)) continue;
        if (!(v.team in briefs)) briefs[v.team] = sim.briefedEnemy ? sim.briefedEnemy(v.team) || null : null;
        gather(sim, v, briefs[v.team]);
        if (v.expect) weigh(sim, v);
      }
    }
  });

  /* ---- his eyes -------------------------------------------------------------------------------------------------- */
  /* After everything else that places his eyes (senses.ts attend, the told point of mates-word.ts, coverage.ts): only
     eyes nothing has claimed (walking his route, looking about, or an arc the belief lies in). */
  const baseAttend = P.attend;
  if (baseAttend) P.attend = function (           u     ) {
    const r = baseAttend.apply(this, arguments);
    if (!on() || !u || !u.alive || u.zombie || !u.expect || !u.expect.look) return r;
    const k = u._lookKind;
    if (k !== 'route' && k !== 'idle' && k !== 'arc') return r;
    const L = u.expect.look, now = this.time, brg = DM.atan2(L.y - u.y, L.x - u.x), n = u.id | 0;
    const sweep = this.sweep ? this.sweep(u, clamp(L.w, 0.08, 0.8)) : 0;
    /* a look over his shoulder: the sooner it could reach him the oftener, about once in the time it gives him; past
       two minutes he leaves it to his arc, his way and his mates */
    const glance = () => {
      if (!(L.T < EX.look.glance)) return false;
      const every = clamp(L.T, EX.look.least, EX.look.most), ph = (now + h01(n, 3) * every) % every;
      if (ph >= EX.look.for) return false;
      u._look = brg; u._lookRel = false; u._lookAt = null; u._lookOff = 0; u._lookKind = 'expect'; EX.stats.looks++;
      return true;
    };
    if (k === 'arc') {
      /* a man on an arc in a defence watches the part of his arc it lies in; outside it, a glance now and then */
      const centre = u._bodyLook ?? u._look ?? u.facing, arcW = (u.slot && u.slot.arc) || 0.5;
      if (Math.abs(wrap(brg - centre)) > arcW + L.w) { glance(); return r; }
      u._look = brg + sweep; u._lookKind = 'expect'; EX.stats.looks++; return r;
    }
    if (k === 'route') {
      const ahead = Math.abs(wrap(brg - (u._travel ?? u.facing ?? 0)));
      if (ahead > EX.look.side) { glance(); return r; }   // behind him
      /* ahead or to a side: his eyes there, and now and then back on his way */
      const ph = (now + h01(n, 5) * EX.look.route) % EX.look.route;
      if (ph < EX.look.routeFor) return r;
    }
    u._lookAt = { x: L.x, y: L.y }; u._lookRel = false; u._look = null; u._lookOff = sweep;
    if (k === 'idle') u._bodyLook = brg;
    u._lookKind = 'expect'; EX.stats.looks++;
    return r;
  };

  /* ---- his carry ------------------------------------------------------------------------------------------------- */
  /* Only the patrol carry is his to choose here: anything the battle has already decided (an act, the sights, the low
     ready for a reload or a man in his line, the high ready of a clearing team) stands. */
  const baseCarry = S.carryOf;
  if (baseCarry) S.carryOf = function (sim     , u     , t     ) {
    const c = baseCarry.apply(this, arguments);
    if (c !== 'patrol' || !on() || !u || !u.expect) return c;
    const T = u.expect.T;
    if (!(T < EX.carry.low)) return c;
    return T < EX.carry.high ? 'high' : 'low';
  };

  /* ---- for the interface ----------------------------------------------------------------------------------------- */
  P.expectReport = function (           u     ) {
    if (!on() || !u || !u.expect || !u.expect.list.length) return null;
    const E = u.expect;
    return { T: E.T, why: E.why, n: E.list.length, looking: u._lookKind === 'expect', carry: S.carryOf ? S.carryOf(this, u, this.time) : null };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
