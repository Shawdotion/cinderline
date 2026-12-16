/* GENERATED from src/headgear.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* On his head 7.379 (piece one, the seat): A HELMET SITS ON HIS HEAD, AND CAN BE KNOCKED ASKEW OR OFF IT.
   Hats on 7.381 (piece two): a cap, a knitted cap, a scarf and a bush hat sit on the same seat (SOFT HATS, below).

   A helmet was fixed to a man's head. helmets.ts gave it its shape, its size and its chin strap, and the drawing put it on
   his head's own frame, so a man pitched on his face from a run kept it as square as a man on parade, a dead man lay in it
   as he had been issued it, and only a crewman's own hands (headset.ts) or the Foundry's halter ever took one off. Here it
   is a body on his head, held there by its pads' grip and its strap, and moved by what moves it:

     ITS STRAP     as his army issues it (helmets.ts chin: four points, two, or hanging) and as he wears it: done up, loose
                   or undone, a share of his army's men by their habit, and which share he is in by who he is (his own
                   draw, not the battle's dice)
     A JOLT        his head landing as he goes down (bodies.ts: how, from what posture, which way up he settles), a round
                   the shell stops, a blast's wind: the shell keeps sliding over the pads after his head has stopped,
                       v_t' = max(0, v_t - mu v_n)          dtheta = v_t'^2 / (2 mu (g + F/m) r)
                   v_n and v_t its speed into and along what it meets (m/s), mu the pads' grip, F the fit's own squeeze on
                   his head (N), m the shell with what is on it (kg), r its reach about the middle of his head (m). The
                   push into the pads while the jolt lasts takes mu v_n off the slide (a ball skidding on a floor loses
                   speed the same way), and what is left is worked off against the shell's weight and its fit.
     LYING         his head rests in the shell where the shell meets the ground, and the shell rolls under it until his head
                   is as low as it will go: h(theta), the height of his head's middle over the ground with the shell turned
                   by theta, falls while the shell turns one way, and it turns that way while the fall is steeper than the
                   pads can hold, |dh/dtheta| > mu r_p (the weight's turning moment against the friction's, the weight in
                   both). A steel pot's flared skirt meets the ground under the nape of a man on his back and tips the bowl
                   over his face; a high-cut's round back lets it lie.
     HIS HEAD      lolling over on the ground once he lies (bodies.ts limbs.head) turns inside the shell, not with it: the
     TURNED        ground holds the shell harder than the pads hold his head (mu_g r_s against mu r_p, the push of his head's
                   weight in both), so the pads slip, and the shell stays as it lay while his face turns under it, as far as
                   the strap lets it.
     ITS LIMITS    a strap done up lets the shell turn as far as its slack allows, s / r_a (four points, 0.8 cm with the
                   pads' give and his scalp's: 5 degrees); a two-point strap holds it down but lets it rock fore and aft
                   about the line through its anchors until the rim meets his nose or his nape, and past the nape it rolls
                   off the back of his head and hangs at his throat by the strap; worn loose, 3.5 cm of slack, 22 degrees;
                   undone, nothing holds it past his nose or his nape: it comes off and lies where it goes. A jolt carries
                   the shell along its way until the first stop meets it; the stop takes the push into it, and what is left
                   runs on along the stop less the stop's own friction (the pads' law again).
     WHAT FOLLOWS  a round meets the shell where it now is (body-armour.ts helmetAt); off his head it stops nothing and is
                   not on him (it is on the ground, one of the battle's things there: S.groundItemsOf); its brim down over
                   his eyes cuts what he sees (senses.ts) until his hand pushes it back up, an act of his hands timed as
                   theirs are; one of his own on the ground within his reach he takes up and puts on when nothing presses
                   him. A crewman's own off and on (headset.ts u.helm) is his hands', as before.

   Every figure EST: the pads' grip of foam on hair and skin (about 0.45), the fit's squeeze (a pad set about 3 N, a steel
   pot's liner 1.5), the landing speeds of a man's head by how he goes down, the slack of each strap. S.headgearModel.on
   false: every helmet sits as it was issued, as before. */
(function (root     ) {
  'use strict';
  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const S = CS.Simulation, P = S.prototype;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const TAU = Math.PI * 2;
  if (S.soldierShape && S.soldierShape.fields) S.soldierShape.fields.push('headSeat', '_brim', '_strapC', '_hgFall', '_hatC');

  const HG      = S.headgearModel = S.headgearModel || {
    on: true,
    mu: 0.45,          // the pads' grip on his head (foam and cloth on hair and skin, EST)
    g: 9.81,
    rShell: 0.11,      // m: the shell's reach about the middle of his head, where it slides
    rPad: 0.1,         // m: where the pads bear, for the friction's turning moment
    rAnchor: 0.09,     // m: the strap's anchors from the middle of his head
    /* the fit's own squeeze on his head (N, EST): a set of pads, a steel pot on its liner's headband, a flight helmet fitted to
       him; what is new: the shell's mass with what is on it is the record's (helmets.ts kg, nvgKg) */
    fit: { composite: 3, aramid: 3, polyethylene: 3, steel: 1.5, flight: 6 },
    /* each way of wearing the strap: its slack (m) fore and aft, side to side, and round about his head (the pads' give and his
       scalp's own slide in it: a strap done up snug still lets the rim move about a centimetre, EST); null where nothing holds
       the shell that way but its stops ('2pt' rocks fore and aft about its anchors; undone, round about it nothing stops it) */
    straps: { '4pt': { pitch: 0.008, roll: 0.008, yaw: 0.008 }, '2pt': { pitch: null, roll: 0.015, yaw: 0.015 },
      loose: { pitch: 0.035, roll: 0.035, yaw: 0.035 }, undone: { pitch: null, roll: null, yaw: null },
      /* (Hats on 7.381) a soft hat's: none at all; a bush hat's cord round the back of his neck (nothing holds it on his head,
         but off it, it hangs at his back); its cord drawn up under his chin, 4 cm of slack in it */
      none: { pitch: null, roll: null, yaw: null }, cord: { pitch: null, roll: null, yaw: null }, chin: { pitch: 0.04, roll: 0.04, yaw: 0.04 },
      /* a scarf wound round his head and knotted: the knot holds it as a strap would, the cloth's give about 2 cm (EST) */
      tied: { pitch: 0.02, roll: 0.02, yaw: 0.02 } },
    /* the ground's grip on the shell's cover lying on it (cloth and paint on earth and grass, EST): against the pads' on his
       head, at their reaches, which of the two slips when his head turns on the ground */
    muGround: 0.6,
    /* WHO WEARS IT HOW (EST): of each army's men, the share who leave the strap undone and the share who wear it loose. The
       armies of plates fight with it done up by their drill; the Whistle's men as they please; the landing's Americans of 1944
       with it unbuckled or over the brim (their issue hangs it: helmets.ts chin 'hang', so all of theirs are undone) */
    habit: { coalition: [0.03, 0.06], meridian: [0.03, 0.06], legion: [0.04, 0.08], federation: [0.06, 0.1], baseline: [0.05, 0.1],
      militia: [0.3, 0.25], police: [0.04, 0.08], '1944:1': [0.25, 0.2], 'cold:0': [0.15, 0.15], 'cold:1': [0.15, 0.15], any: [0.05, 0.1] },
    /* HIS HEAD LANDING, by how he goes down (bodies.ts mode), from standing: [into the ground, along it] m/s (EST). A man's
       head falls 1.45 m to the ground (5.3 m/s in free fall); a man who drops goes straight down under himself, braking a
       little at the knees and hips; one who crumples sags and rolls; one who folds lowers himself; one who pitches is carried
       on by his run (bodies.ts travel over duration, added along); one who slumps is already low. From a crouch the drop is
       0.95 m, from lying 0.15: the speeds go as the square root of the drop. */
    land: { dropped: [3.0, 0.7], crumpled: [2.2, 1.1], folded: [0.45, 0.35], pitched: [2.0, 0.9], slumped: [0.5, 0.3] },
    drop: { stand: 1.45, crouch: 0.95, prone: 0.15 },
    /* where the rim stops against him, in his head's frame (m): its front on the bridge of his nose, its back on his nape and
       collar, its side on the angle of his jaw */
    stopAt: { front: -0.035, back: -0.105, side: -0.075 },
    /* past its stops by this much (rad) a shell held by nothing there comes off; a two-point strap's goes off the back of his
       head and hangs at his throat */
    past: 0.3, hangPast: 0.35,
    /* his head propped off the ground by what is under him, and how far it hangs back (rad a m of prop, at most): his back's
       panel and pack, his front's plates and pouches, his shoulder on his side */
    hangBy: 6.5, hangMax: 0.9,
    /* the blast's wind: a helmet's area for its mass against a man's (bodies: 0.0086 m2/kg; a helmet 0.045 m2 over 1.4 kg) */
    blastArea: 0.045,
    /* a living man notices his shell turned past this (rad), or its brim down into his sight, and pushes it back */
    notice: 0.12, cutNotice: 0.15,
    /* where his eye is in his head's frame (m: helmets.ts S.headShape eye), and the brim's angle over the line he looks along
       at which it starts to cut, and over how much more it cuts it all (rad) */
    eye: [0.078, -0.022], cutFrom: 0.1, cutOver: 0.2,
    /* takes his own up within this reach (m), when his fear is under this */
    reach: 1.3, calm: 0.4,
    stats: { landed: 0, tipped: 0, off: 0, hung: 0, struck: 0, blown: 0, pushed: 0, takenUp: 0, cut: 0, hatLanded: 0, hatOff: 0, corded: 0 },
    /* his head's weight on the ground as he lies (N, EST: head and neck about 4.5 kg), pressing a hat between his head and the
       ground: which of the two holds it when his head turns (below, his head turned) */
    headN: 44,
    /* (Hats on 7.381) soft hats on the seat: false, every hat sits as issued */
    hatsOn: true,
    /* of the men in bush hats, the share who tie its cord under the chin, and who wear it round the back of the neck (EST) */
    cord: [0.12, 0.5],
  };
  { const L = S.livingSwitches || (S.livingSwitches = []); if (!L.includes('headgearModel')) L.push('headgearModel'); }

  /* his own number from 0 to 1, the same every time: keyed by the name his dice were dealt under, as his helmet is */
  function own(u     , salt        ) {
    const p = u && u.person;
    let h = 2166136261 >>> 0; const s = salt + ':' + (u && u.id != null ? u.id : 0) + ':' + (p && (p.nameKey ?? p.name) || '');
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; h ^= h >>> 13;
    return (h >>> 0) / 4294967296;
  }
  const armyKey = (u     , sim     ) => {
    const cq = u.person && u.person.cqb, era = cq && cq.era && cq.era !== 'modern' ? cq.era : null;
    const D = sim && sim.landingDoctrine ? sim.landingDoctrine() : null, le = D && (D.era === '1944' || D.era === 'cold') ? D.era : null;
    const e = era || le;
    if (e) return e + ':' + (u.team ? 1 : 0);
    if (u.police) return 'police';
    return u.kitArmy || u.faction || (sim && sim.factionKey ? sim.factionKey(u.team) : null) || 'any';
  };

  /* ---- SOFT HATS (Hats on 7.381) -----------------------------------------------------------------------------------------
     A cap, a knitted cap, a scarf wound round his head, a bush hat: each a body on his head on the helmet's own law, its slide
     worked off against its weight and its fit, stopped where its edge meets his nose or his nape, off past them. What differs
     is what holds it. A band round his head at tension T presses in on him T/R on every metre of it (a hoop's law: a
     stretched band bent round a curve of radius R), and there are 2 pi R metres of it round him:
         F = 2 pi T                          the fit's squeeze (N), whatever the size of his head
     A cap's band is sized to him and barely stretched (T about 0.3 N: F 1.9 N); a knitted cap is pulled down over his head and
     ears a seventh past its own size (T about 2.5 N: F 16 N); a scarf is wound and knotted (F about 25 N); a bush hat sits on
     its own weight and its sweatband's touch (F about 0.3 N). They weigh 0.08 to 0.15 kg, so the fit is most of what holds
     each: g + F/m is 29 for the cap and 206 for the knitted cap against a helmet's 12, and the same speed slides them about
     two fifths and a seventeenth as far. A bush hat's cord is tied under his chin, worn round the back of his neck (off his
     head it hangs at his back) or not worn. A cap's peak is stiff: the ground meets it and turns the cap, and it is what
     comes down over his eyes; a bush hat's brim is soft and folds under his head, but it too comes over his eyes. None
     stops a round, and a round through cloth gives it next to nothing. */
  HG.hats = HG.hats || {
    /* kg; its band's tension (N); its edge's polar angle from his crown at his front, his side and his back (the drawing's
       own, head-style-toynose rimOf, on the battle's head); how far it stands off his hair (m); a stiff peak's reach out from
       its edge (m) or a soft brim's from his head's axis (m); its area to a blast's wind (m2). EST, every one. */
    cap: { kg: 0.1, T: 0.3, rim: [1.24, 1.5, 1.66], stand: 0.004, peak: 0.074, area: 0.035 },
    beanie: { kg: 0.08, T: 2.5, rim: [1.3, 1.58, 1.72], stand: 0.007, area: 0.03 },
    scarf: { kg: 0.15, T: 4, rim: [1.3, 1.58, 1.72], stand: 0.012, area: 0.04 },
    boonie: { kg: 0.12, T: 0.05, rim: [1.28, 1.28, 1.28], stand: 0.01, brim: 0.205, area: 0.1 },
  };
  /* the hat on his head as a record the seat reads as it reads a helmet's (helmets.ts S.helmetOf); null under a helmet or
     bare-headed */
  S.hatOf = function (u     , sim      ) {
    if (!u || HG.hatsOn === false) return null;
    const g = u.headgear, H = HG.hats[g];
    if (!H || u.harness || u.zombie || u.civilian || u.civ) return null;
    const c = u._hatC;
    if (c && c.g === g) return c.d;
    const head = S.headOf ? S.headOf(u, sim) : null;
    const d = { hat: g, type: 'hat:' + g, k: 1, headScale: head && head.scale > 0 ? head.scale : 1, kg: H.kg, F: TAU * H.T, key: 'hat:' + g };
    u._hatC = { g, d };
    return d;
  };
  /* what is on his head for the seat: his helmet, or his hat */
  const wornOf = (u     , sim     ) => (S.helmetOf ? S.helmetOf(u, sim) : null) || S.hatOf(u, sim);
  S.headWornOf = wornOf;
  /* A HAT'S SHAPE on his head (the battle's head, helmets.ts S.headShape: an egg about B0): its surface the egg stood off by
     the hat's thickness, from its crown down to its edge, the same functions a helmet's shell gives (rim, r, at, top) */
  const HAT_SHELLS = new Map();
  function hatShellOf(g        ) {
    let G = HAT_SHELLS.get(g); if (G) return G;
    const H = HG.hats[g] || HG.hats.cap, HS = S.headShape, B0 = HS.B0, RA = HS.RA, st = H.stand;
    const a = RA[0] + st, b = RA[1] + st, c = RA[2] + st;
    /* the edge's polar angle round him: the drawing's rimOf, from his front through his side to his back */
    const th = (ph        ) => { const q = Math.cos(ph); return q >= 0 ? H.rim[1] + (H.rim[0] - H.rim[1]) * q : H.rim[1] + (H.rim[2] - H.rim[1]) * -q; };
    const dir = (t        , ph        ) => [Math.sin(t) * Math.cos(ph), Math.sin(t) * Math.sin(ph), Math.cos(t)];
    /* the point on his head along d, off out from it (the drawing's S.at on the egg) */
    const on = (d          , off        ) => { const l = 1 / Math.hypot(d[0] / RA[0], d[1] / RA[1], d[2] / RA[2]) + off; return [B0[0] + d[0] * l, B0[1] + d[1] * l, B0[2] + d[2] * l]; };
    const rim = (ph        ) => on(dir(th(ph), ph), st)[2];
    const rE = (ph        ) => 1 / Math.hypot(Math.cos(ph) / a, Math.sin(ph) / b);
    const r = (ph        , z        ) => { const q = (z - B0[2]) / c; return rE(ph) * Math.sqrt(Math.max(0, 1 - q * q)); };
    const at = (ph        , z        , off = 0) => { const rr = r(ph, z) + off; return [rr * Math.cos(ph), rr * Math.sin(ph), z]; };
    /* a stiff peak (the drawing's: off the front of the band, its reach falling away round the sides) and a soft brim's
       edge round its front (where it comes over his eyes) */
    const peakAt = (ph        ) => { const q = Math.cos(ph * 1.37), p = on(dir(th(ph) - 0.05, ph), 0.005);
      return [p[0] + H.peak * q * Math.cos(ph * 0.7), p[1] + H.peak * q * Math.sin(ph * 0.7) * 0.6, p[2] - 0.013 * q]; };
    const brimAt = (ph        ) => { const p = on(dir(1.2, ph), 0.004), w = H.brim - Math.hypot(p[0], p[1]);
      return [p[0] + Math.cos(ph) * w, p[1] + Math.sin(ph) * w * 0.96, p[2] - 0.032]; };
    G = { hat: g, top: B0[2] + c, rim, r, at, rE, th, half: b, front: a, back: a, cx: 0,
      peak: H.peak ? Array.from({ length: 9 }, (_, i) => peakAt(-1.15 + 2.3 * i / 8)) : null,
      edge: H.peak ? [-0.5, -0.25, 0, 0.25, 0.5].map(peakAt) : H.brim ? [-0.5, -0.25, 0, 0.25, 0.5].map(brimAt) : null };
    HAT_SHELLS.set(g, G);
    return G;
  }
  HG.hatShellOf = hatShellOf;

  /* HOW HE WEARS HIS STRAP: '4pt' | '2pt' (done up as issued), 'loose' (done up, slack), 'undone'. Kept while his helmet is.
     (Hats on 7.381) a soft hat's: 'none'; a scarf's knot, 'tied'; a bush hat's cord 'chin', 'cord' (round the back of his
     neck) or 'none' */
  S.strapOf = function (u     , sim      , H      ) {
    const d = H || wornOf(u, sim);
    if (!d) return null;
    const c = u._strapC;
    if (c && c.key === d.key) return c.s;
    let s        ;
    if (d.hat) { const x = own(u, 'cord'); s = d.hat === 'scarf' ? 'tied' : d.hat !== 'boonie' ? 'none' : x < HG.cord[0] ? 'chin' : x < HG.cord[0] + HG.cord[1] ? 'cord' : 'none'; }
    else if (d.type === 'flight') s = '4pt';
    else if (d.chin === 'hang') s = 'undone';
    else {
      const k = sim ? armyKey(u, sim) : 'any', hb = HG.habit[k] || HG.habit[String(k).split(':')[0]] || HG.habit.any, x = own(u, 'strap');
      s = x < hb[0] ? 'undone' : x < hb[0] + hb[1] ? 'loose' : (d.chin === '2pt' ? '2pt' : '4pt');
    }
    u._strapC = { key: d.key, s };
    return s;
  };

  /* ---- THE SHELL AS POINTS: its outer surface sampled round him and up from the rim to the crown, in his head's frame ---- */
  const SHAPES = new Map();
  function shapeOf(d     ) {
    const HM = S.helmetModel, key = d.type + '|' + d.k;
    let K = SHAPES.get(key); if (K) return K;
    const G = d.hat ? hatShellOf(d.hat) : HM.shellOf(d.type, d.k), pts             = [];
    for (let i = 0; i < 24; i++) {
      const ph = TAU * i / 24, z0 = G.rim(ph), z1 = G.top;
      for (let j = 0; j <= 5; j++) { const z = z0 + (z1 - z0) * (j / 5) * (j / 5 * 0.4 + 0.6); pts.push(G.at(ph, Math.min(z, z1 - 1e-4))); }
    }
    /* the rim's front, back and side and the head's own egg (which the shell turns about, and which meets the ground itself once
       the shell has turned far enough off it) */
    const H = S.headShape, B0 = H.B0, RA = H.RA, egg             = [];
    for (let i = 0; i < 16; i++) for (let j = 1; j < 8; j++) {
      const ph = TAU * i / 16, th = Math.PI * j / 8, st = Math.sin(th);
      egg.push([B0[0] + RA[0] * st * Math.cos(ph), B0[1] + RA[1] * st * Math.sin(ph), B0[2] + RA[2] * Math.cos(th)]);
    }
    const lim = stopsOf(G);
    /* (Hats on 7.381) a cap's stiff peak meets the ground with the rest of it; a bush hat's soft brim folds under his head and
       does not (it is in edge: what comes over his eyes) */
    if (G.peak) for (const q of G.peak) pts.push(q);
    K = { G, pts, egg, lim, edge: G.edge || null };
    if (SHAPES.size > 64) SHAPES.clear();
    SHAPES.set(key, K);
    return K;
  }
  /* the turn (rad) at which the rim meets him: its front point down onto the bridge of his nose (+, crown forward), its back
     point down onto his nape (-), its side down onto the angle of his jaw. A point (x, z) turned by t about his head's middle
     falls to z' = z cos t - x sin t: solved for the stop's height by bisection, the shell's own numbers. */
  function stopsOf(G     ) {
    const solve = (x        , z        , zs        ) => { let a = 0, b = 1.4; for (let k = 0; k < 30; k++) { const m = (a + b) / 2; if (z * Math.cos(m) - x * Math.sin(m) > zs) a = m; else b = m; } return (a + b) / 2; };
    const front = G.at(0, G.rim(0)), back = G.at(Math.PI, G.rim(Math.PI)), side = G.at(Math.PI / 2, G.rim(Math.PI / 2));
    return { fwd: solve(front[0], front[2], HG.stopAt.front), back: solve(-back[0], back[2], HG.stopAt.back), roll: solve(side[1], side[2], HG.stopAt.side) };
  }
  /* turned by yaw y (about his crown: + its brim to his left), then roll r (about his gaze: + its crown to his left), then
     pitch p (about his left: + its crown forward) */
  function turn(v          , p        , r        , y        , out           ) {
    const cy = Math.cos(y), sy = Math.sin(y), cr = Math.cos(r), sr = Math.sin(r), cp = Math.cos(p), sp = Math.sin(p);
    /* yaw: (x cy - y sy, x sy + y cy, z); roll: (x, y cr + z sr, -y sr + z cr); pitch: (x cp + z sp, y, -x sp + z cp) */
    const x0 = v[0] * cy - v[1] * sy, y0 = v[0] * sy + v[1] * cy;
    const y1 = y0 * cr + v[2] * sr, z1 = -y0 * sr + v[2] * cr;
    const o = out || [0, 0, 0];
    o[0] = x0 * cp + z1 * sp; o[1] = y1; o[2] = -x0 * sp + z1 * cp;
    return o;
  }
  S.headSeatTurn = turn;
  /* the other way: a point fixed to his head into the turned shell's own frame (body-armour.ts tests it against the rim) */
  S.headSeatUnturn = function (v          , p        , r        , y         ) {
    const cp = Math.cos(p), sp = Math.sin(p), cr = Math.cos(r), sr = Math.sin(r), cy = Math.cos(y || 0), sy = Math.sin(y || 0);
    const x = v[0] * cp - v[2] * sp, w = v[1], z = v[0] * sp + v[2] * cp;
    const y0 = w * cr - z * sr, z0 = w * sr + z * cr;
    return [x * cy + y0 * sy, -x * sy + y0 * cy, z0];
  };
  const TMP = [0, 0, 0];
  /* the height of his head's middle over the ground below it (d: down in his head's frame), the shell turned (p, r, y) */
  function heightOf(K     , d          , p        , r        , y        , k        ) {
    let h = -1e9;
    for (const q of K.pts) { turn(q, p, r, y, TMP); const s = (TMP[0] * d[0] + TMP[1] * d[1] + TMP[2] * d[2]) * k; if (s > h) h = s; }
    for (const q of K.egg) { const s = q[0] * d[0] + q[1] * d[1] + q[2] * d[2]; if (s > h) h = s; }
    return h;
  }

  /* THE LIMITS of his shell on his head as he wears its strap: [lo, hi] of pitch, of roll and of yaw, and whether it can come
     off (round about his head nothing but the strap stops it) */
  function limitsOf(K     , strap        ) {
    const L = K.lim, st = HG.straps[strap] || HG.straps['4pt'], rA = HG.rAnchor;
    const pa = st.pitch != null ? Math.min(st.pitch / rA, L.fwd, L.back) : null, ra = st.roll != null ? st.roll / rA : null, ya = st.yaw != null ? st.yaw / rA : null;
    return { p: pa != null ? [-Math.min(pa, L.back), Math.min(pa, L.fwd)] : [-L.back, L.fwd], r: ra != null ? [-Math.min(ra, L.roll), Math.min(ra, L.roll)] : [-L.roll, L.roll],
      y: ya != null ? [-ya, ya] : [-Math.PI, Math.PI], off: strap === 'undone' || strap === 'none', hangs: strap === '2pt', cord: strap === 'cord' };
  }

  /* what it weighs (kg) and how hard its fit squeezes his head (N): a helmet's with what is on it, a hat's own (F = 2 pi T) */
  const massOf = (d     ) => d.hat ? d.kg : Math.max(0.3, (d.kg || 1.3) + (d.nvgKg || 0));
  const fitOf = (d     ) => d.hat ? d.F : HG.fit[d.type === 'flight' ? 'flight' : (S.helmetModel.types[d.type] || {}).mat] || 3;
  /* THE SLIDE of a jolt: speeds into and along (m/s) -> how far the shell turns (rad) */
  function slideOf(vn        , vt        , d     ) {
    const m = massOf(d), F = fitOf(d);
    const v2 = Math.max(0, vt - HG.mu * Math.max(0, vn));
    return v2 * v2 / (2 * HG.mu * (HG.g + F / m) * HG.rShell * (d.headScale || 1));
  }
  S.headSeatSlide = slideOf;

  /* his seat, made when first needed: p, r (rad), off null | 'ground' | 'strap', the strap he wore it with */
  function seatOf(u     , d     , sim     ) {
    let s = u.headSeat;
    if (!s) s = u.headSeat = { p: 0, r: 0, y: 0, off: null, strap: S.strapOf(u, sim, d), key: d.key, t: sim ? sim.time : 0, why: '', fall: null, blast: null, cut: 0, hat: d.hat || null };
    /* (Hats on 7.381) a seat is the thing on his head: a different thing on it (a helmet taken from the ground by a man who
       wore a cap) starts as issued */
    else if (s.key !== d.key && !s.off) { s.p = 0; s.r = 0; s.y = 0; s.cut = 0; s.key = d.key; s.hat = d.hat || null; s.strap = S.strapOf(u, sim, d); }
    return s;
  }
  /* (for the drawing and the tests) his seat, or null where it is as issued */
  S.headSeatOf = function (u     ) { const s = u && u.headSeat; return s && (s.off || Math.abs(s.p) > 1e-3 || Math.abs(s.r) > 1e-3 || Math.abs(s.y || 0) > 1e-3) ? s : null; };

  /* HOW MUCH OF WHAT HE LOOKS AT THE BRIM CUTS (0..1): the lowest of its front edge against his eye, over the line he looks
     along: from the brim cutFrom over it, all of it cutOver further down */
  function cutOf(K     , p        , r        , y        , k        ) {
    if (p <= 0.05) return 0;
    let b = 9;
    const G = K.G, E = HG.eye;
    /* (Hats on 7.381) a cap's peak and a bush hat's brim come over his eyes before their edge does: their own edge */
    for (let i = 0; i < 5; i++) {
      const ph = -0.5 + 0.25 * i, q = turn(K.edge ? K.edge[i] : G.at(ph, G.rim(ph)), p, r, y, TMP), dx = q[0] * k - E[0], dz = q[2] * k - E[1];
      /* (turned round about him, the part of the brim no longer in front of his eyes cuts nothing) */
      if (Math.abs(q[1] * k) > 0.07) continue;
      if (dx > 0.01) b = Math.min(b, Math.atan2(dz, dx));
    }
    return b > 8 ? 0 : clamp((HG.cutFrom - b) / HG.cutOver, 0, 1);
  }

  /* settle him in his helmet: the turn so far, then the rest while he lies (d: down in his head's frame), within the strap's
     limits; returns past (rad beyond a limit that holds nothing: >0 it comes off), and the axis 'p' or 'r' it went along */
  function rest(K     , s     , d          , lim     , k        , axis        ) {
    const dl = 0.015, hold = HG.mu * HG.rPad;
    const lo = axis === 'p' ? lim.p[0] : lim.r[0], hi = axis === 'p' ? lim.p[1] : lim.r[1];
    let th = axis === 'p' ? s.p : s.r;
    const other = axis === 'p' ? s.r : s.p, y = s.y || 0;
    const h = (t        ) => axis === 'p' ? heightOf(K, d, t, other, y, k) : heightOf(K, d, other, t, y, k);
    for (let i = 0; i < 90; i++) {
      const h0 = h(th);
      if (th + dl <= hi && (h0 - h(th + dl)) / dl > hold) { th += dl; continue; }
      if (th - dl >= lo && (h0 - h(th - dl)) / dl > hold) { th -= dl; continue; }
      break;
    }
    if (axis === 'p') s.p = th; else s.r = th;
  }

  /* where his head is, and which way his body points to it (the battle's head box: bodyVolumes; lying, along him) */
  function headAt(sim     , u     ) {
    let V      = null; try { V = sim.bodyVolumes ? sim.bodyVolumes(u) : null; } catch (e) { V = null; }
    let b      = null; if (V) for (const q of V) if (q.region === 'brain') { b = q; break; }
    const x = b ? b.x : u.x, y = b ? b.y : u.y, z = b ? b.z + b.h / 2 : (sim.heightAt ? sim.heightAt(u.x, u.y) || 0 : 0) + 0.15;
    const dx = x - u.x, dy = y - u.y, l = Math.hypot(dx, dy);
    const a = l > 0.05 ? Math.atan2(dy, dx) : (u.angle || 0);
    return { x, y, z, a };
  }

  /* ---- OFF HIS HEAD ---------------------------------------------------------------------------------------------------- */
  /* onto the ground: a thing lying there (S.groundItemsOf), drawn by headgear-fx.ts */
  function offToGround(sim     , u     , d     , s     , along        , why        ) {
    const A = u.armour, at = headAt(sim, u);
    /* it goes on over the way it was turning, the speed it has left worked off on the ground (a shell rolling and skidding on
       earth, its resistance about a third of its weight, EST) */
    const go = 0.12 + clamp(along * along / (2 * 0.33 * HG.g), 0, 1.6);
    const side = (s.r || 0) * 0.8 + (own(u, 'roll' + sim.time) - 0.5) * 0.6;
    const ax = at.a + side, x = at.x + Math.cos(ax) * go, y = at.y + Math.sin(ax) * go;
    /* how it comes to lie: slid off beside his head, on its rim as it sat, or tipped on its side against him; tumbling on the
       ground, any way up, a bowl most often on its rim or rocking on its crown (its own draw: the tumble is not followed) */
    const q = own(u, 'lie' + sim.time), hat = d.hat || null;
    /* (Hats on 7.381) cloth does not stand on its edge: a hat lies on its band or on its crown, slid off mostly the right
       way up, tumbled either way */
    const lie = hat ? (q < (go < 0.45 ? 0.8 : 0.5) ? 'rim' : 'crown') : go < 0.45 ? (q < 0.7 ? 'rim' : 'side') : q < 0.5 ? 'rim' : q < 0.8 ? 'crown' : 'side';
    const L = sim.groundItems || (sim.groundItems = []);
    const it      = { kind: hat || 'helmet', drawnBy: 'headgear', x, y, z: sim.heightAt ? sim.heightAt(x, y) || 0 : 0, angle: ax + own(u, 'yaw' + sim.time) * 2 - 1,
      lie, tip: side >= 0 ? 1 : -1, rec: d, armour: hat ? null : A && A.helmet, from: u.id, owner: u.id, state: 'lying', why };
    it.id = sim._giN = (sim._giN || 0) + 1; it.t = sim.time;
    L.push(it);
    /* a helmet off is armour off and his goggles with it; a hat is neither */
    if (!hat) { if (A) u.armour = Object.assign({}, A, { helmet: null }); u.nightSight = u.nightSight && !d.device ? u.nightSight : false; }
    u.headgear = 'bare'; u._helmetC = null; u._hatC = null;
    s.off = 'ground'; s.item = it; s.p = 0; s.r = 0; s.y = 0; s.cut = 0; u._brim = 0; s.t = sim.time; s.why = why;
    HG.stats[hat ? 'hatOff' : 'off']++;
    return it;
  }
  /* (a two-point strap) rolled off the back of his head, hanging at his throat by it: still on him, guarding nothing */
  function offToStrap(sim     , u     , s     , why        ) {
    s.off = 'strap'; s.p = 0; s.r = 0; s.y = 0; s.cut = 0; u._brim = 0; s.t = sim.time; s.why = why;
    HG.stats.hung++;
  }
  /* (Hats on 7.381) a bush hat off his head on the cord round the back of his neck: hanging at his back, still his */
  function offToCord(sim     , u     , s     , why        ) {
    s.off = 'cord'; s.p = 0; s.r = 0; s.y = 0; s.cut = 0; u._brim = 0; s.t = sim.time; s.why = why;
    HG.stats.corded++;
  }

  /* ---- A JOLT --------------------------------------------------------------------------------------------------------- */
  /* the shell turned dth (rad of slide) along the way (wp pitch, wr roll), until the first stop meets it: past a stop that
     holds nothing beyond it, off; held, the stop takes the push into it and the rest of the slide runs on along the stop, its
     speed there (the slide goes as the square of the speed) less mu times the push into the stop, as the pads take theirs */
  function jolt(sim     , u     , d     , s     , dth        , wp        , wr        , along        , why        ) {
    const K = shapeOf(d), lim = limitsOf(K, s.strap);
    const n = Math.hypot(wp, wr) || 1, cp = wp / n, cr = wr / n;
    const reach = (c        , v        , L          ) => c > 1e-9 ? (L[1] - v) / c : c < -1e-9 ? (L[0] - v) / c : Infinity;
    const toP = Math.max(0, reach(cp, s.p, lim.p)), toR = Math.max(0, reach(cr, s.r, lim.r)), t0 = Math.min(toP, toR);
    s.why = why; s.t = sim.time;
    if (dth > 0.03) HG.stats.tipped++;
    if (dth <= t0) { s.p += dth * cp; s.r += dth * cr; return 'on'; }
    s.p += t0 * cp; s.r += t0 * cr;
    const over = dth - t0, byP = toP <= toR;
    /* (Hats on 7.381) a bush hat's cord round his neck: off his head, it hangs at his back */
    if (lim.cord && over > HG.past) { offToCord(sim, u, s, why); return 'hung'; }
    if (lim.off && over > HG.past) {
      /* what it has left to go on with past its stop: its speed less the work its slide did getting there */
      offToGround(sim, u, d, s, along * Math.sqrt(over / Math.max(dth, 1e-6)), why);
      return 'off';
    }
    if (lim.hangs && byP && cp < 0 && over > HG.hangPast) { offToStrap(sim, u, s, why); return 'hung'; }
    const cn = byP ? Math.abs(cp) : Math.abs(cr), ct = byP ? cr : cp, on = over * Math.max(0, Math.abs(ct) - HG.mu * cn) ** 2;
    if (on > 0) {
      const L = byP ? lim.r : lim.p, v = (byP ? s.r : s.p) + Math.sign(ct) * on;
      if (lim.cord && (v > L[1] + HG.past || v < L[0] - HG.past)) { offToCord(sim, u, s, why); return 'hung'; }
      if (lim.off && (v > L[1] + HG.past || v < L[0] - HG.past)) { offToGround(sim, u, d, s, along * Math.sqrt(on / Math.max(dth, 1e-6)), why); return 'off'; }
      if (byP) s.r = clamp(v, L[0], L[1]); else s.p = clamp(v, L[0], L[1]);
    }
    s.p = clamp(s.p, lim.p[0], lim.p[1]); s.r = clamp(s.r, lim.r[0], lim.r[1]);
    return 'on';
  }

  /* his head prop off the ground lying, by what is under him there (m, EST) */
  function propOf(sim     , u     , way        ) {
    if (way === 'side') return 0.2;
    const pk = S.packOn ? S.packOn(u) : null, cw = S.carrierWorn ? S.carrierWorn(u, sim) : null;
    if (way === 'back') return (cw ? 0.05 : 0.01) + (pk ? (pk.out || 0.17) * 0.8 : 0);
    return cw ? 0.09 : 0.03;
  }
  /* down in his head's frame, lying 'back', 'face' or on his 'side' (sd +1 his left side down), his head turned tau to his
     left and hanging eps toward the ground off what props it */
  function downOf(way        , tau        , eps        , sd        ) {
    const ce = Math.cos(eps), se = Math.sin(eps);
    if (way === 'back') return [-ce * Math.cos(tau), ce * Math.sin(tau), se];
    if (way === 'face') return [ce * Math.cos(tau), -ce * Math.sin(tau), se];
    return [0, sd * ce, se];
  }

  /* HE HAS LANDED: his head's jolt, then his head resting in the shell as he lies */
  function landed(sim     , u     , b     ) {
    const d = wornOf(u, sim);
    if (!d) return;
    const s = seatOf(u, d, sim);
    s.fall = b.born;
    HG.stats[d.hat ? 'hatLanded' : 'landed']++;
    if (s.off) return;
    const way = b.settle === 'back' ? 'back' : b.settle === 'face' ? 'face' : 'side';
    const L = HG.land[b.mode] || HG.land.crumpled, drop = HG.drop[b.startPosture] || HG.drop.stand, k = Math.sqrt(drop / HG.drop.stand);
    const run = b.mode === 'pitched' && b.duration > 0 ? (b.travel || 0) / b.duration : 0;
    const vn = L[0] * k, vt = L[1] * k + run;
    const dth = slideOf(vn, vt, d);
    /* which way the ground turns it: the brim caught by the ground on his face turns the crown back; the back of the shell
       caught on his back turns it forward over his face; the side caught turns the crown up, away from the ground */
    const sd = b.side > 0 ? 1 : -1;
    const wp = way === 'back' ? 1 : way === 'face' ? -1 : 0.15 * (own(u, 'tip') - 0.5);
    const wr = way === 'side' ? -sd : (b.limbs ? -(b.limbs.head || 0) : 0);
    const out = jolt(sim, u, d, s, dth, wp, wr, Math.max(0, vt - HG.mu * vn), 'fall');
    if (out !== 'on') return;
    const K = shapeOf(d), lim = limitsOf(K, s.strap), tau = b.limbs ? b.limbs.head || 0 : 0;
    /* his head lolled over on the ground: the ground keeps the shell where the pads let his head go (the larger grip wins), so
       it turns on him the other way, as far as the strap lets it. (Hats on 7.381) his head's weight N presses it on both
       faces, and the fit's squeeze adds to his head's: mu_g N r_s against mu (N + F) r_p, so his head takes it round with him
       only past F = 20 N: a helmet (3 N), a cap (1.9 N) and a knitted cap (16 N) stay with the ground; a knotted scarf (25 N)
       turns with his head. */
    const N = HG.headN;
    if (HG.muGround * N * HG.rShell > HG.mu * (N + fitOf(d)) * HG.rPad) s.y = clamp((s.y || 0) - tau, lim.y[0], lim.y[1]);
    /* lying: his head rests in it where it meets the ground */
    const eps = Math.min(HG.hangMax, propOf(sim, u, way) * HG.hangBy);
    const down = downOf(way, tau, eps, sd);
    rest(K, s, down, lim, d.headScale || 1, way === 'side' ? 'r' : 'p');
    s.cut = u._brim = cutOf(K, s.p, s.r, s.y || 0, d.headScale || 1);
  }

  /* A ROUND ON THE SHELL (body-armour.ts, a round the shell met): its momentum (2E/v) at the point it struck (his head's
     frame), into the shell and along it; stopped, all of it is the shell's */
  S.helmetStruck = function (sim     , u     , p     , at                 , stopped         ) {
    if (!HG.on || !u || !p || !at) return;
    const d = S.helmetOf(u, sim);
    if (!d) return;
    const s = seatOf(u, d, sim);
    if (s.off) return;
    const v = Math.hypot(p.vx || 0, p.vy || 0, p.vz || 0);
    if (!(v > 1)) return;
    const J = (stopped ? 1 : 0.25) * 2 * Math.max(0, p.energy || 0) / v, m = Math.max(0.3, (d.kg || 1.3) + (d.nvgKg || 0));
    /* the round's way in his head's frame (his head turned from the world by u.head or his facing) */
    const a = u.head != null ? u.head : u.facing != null ? u.facing : (u.angle || 0), c = Math.cos(a), sn = Math.sin(a);
    const w = [((p.vx || 0) * c + (p.vy || 0) * sn) / v, (-(p.vx || 0) * sn + (p.vy || 0) * c) / v, (p.vz || 0) / v];
    const l = Math.hypot(at[0], at[1], at[2]) || 1, nrm = [at[0] / l, at[1] / l, at[2] / l];
    const into = -(w[0] * nrm[0] + w[1] * nrm[1] + w[2] * nrm[2]);
    const t = [w[0] + into * nrm[0], w[1] + into * nrm[1], w[2] + into * nrm[2]], tl = Math.hypot(t[0], t[1], t[2]);
    const vn = J * Math.max(0, into) / m, vt = J * tl / m;
    /* it turns about the axis the push makes at that point: at x (push along the surface there) */
    const ax = at[1] * t[2] - at[2] * t[1], ay = at[2] * t[0] - at[0] * t[2];
    HG.stats.struck++;
    jolt(sim, u, d, s, slideOf(vn, vt, d), ay, -ax, Math.max(0, vt - HG.mu * vn), 'round');
    s.cut = u._brim = s.off ? 0 : cutOf(shapeOf(d), s.p, s.r, s.y || 0, d.headScale || 1);
  };

  /* A BLAST'S WIND (blast-throw.ts u.thrown: the velocity the wind gave his body): the shell takes more of it for its mass
     than he does, Cd (A/m) i each, so it moves on him by the difference, along the wind, pushed at its middle over his head's */
  function blown(sim     , u     , d     , s     , th     ) {
    const v = Math.hypot(th.vx || 0, th.vy || 0);
    if (!(v > 0.02)) return;
    /* (Hats on 7.381) a hat's own area for its own mass: a bush hat's brim takes 0.1 m2 on 0.12 kg, 24 times a helmet's share */
    const m = massOf(d), rel = v * (((d.hat ? HG.hats[d.hat].area : HG.blastArea) / m) / 0.0086 - 1);
    if (!(rel > 0)) return;
    const a = u.facing != null ? u.facing : (u.angle || 0), c = Math.cos(a), sn = Math.sin(a);
    const fx = ((th.vx || 0) * c + (th.vy || 0) * sn) / v, fy = (-(th.vx || 0) * sn + (th.vy || 0) * c) / v;
    HG.stats.blown++;
    jolt(sim, u, d, s, slideOf(0, rel, d), fx, fy, rel, 'blast');
    s.cut = u._brim = s.off ? 0 : cutOf(shapeOf(d), s.p, s.r, s.y || 0, d.headScale || 1);
  }

  /* ---- HIS HANDS: pushing it back, taking it up ---------------------------------------------------------------------- */
  {
    const H = S.handlingModel;
    if (H && H.registerAct && H.api) {
      const SITE = H.api.sites();
      /* his support hand on the front of his brim, as a man pushes his helmet back up; under it, the ground he takes it from */
      if (SITE && !SITE.brim) SITE.brim = ['head', 0.11, 0.03, 0.06];
      const planBrim = function (sim     , u     , m     , arg     , A     ) {
        const steps        = [], [r, l, gun] = A.lead(u, m, steps, true), g = [gun, gun], hand = l === 'grip' ? 'grip' : l;
        const a = A.motor2(m, hand, 'brim');
        steps.push(A.kstep('reach', a.T, [r, r], [hand, 'brim'], g, { nh: 'L' }));
        steps.push(A.kstep('push', 0.28, [r, r], ['brim', 'brim'], g, { nh: 'L', fx: 'brimUp' }));
        steps.push(A.kstep('back', a.T, [r, r], ['brim', hand], g, { nh: 'L' }));
        return steps;
      };
      /* bent down to it where it lies, his hand to it and closed on it, up again with it to his head, seated, his hands back:
         the reach and the bend timed as every other reach to the ground is (hands.ts: 'ground' is timed to its 'low') */
      const planUp = function (sim     , u     , m     , arg     , A     ) {
        const steps        = [], [r, l, gun] = A.lead(u, m, steps), g = [gun, gun];
        const a = A.motor2(m, r, 'ground'), b = A.motor2(m, 'ground', 'over'), c = A.motor2(m, 'over', 'side');
        steps.push(A.kstep('bend', A.bodyT(u, m, 'bend'), [r, r], [l, l], g, { body: true, stoop0: 0, stoop: 1 }));
        steps.push(A.kstep('reach', a.T, [r, 'ground'], [l, l], g, { look: true, stoop0: 1, stoop: 1 }));
        steps.push(A.kstep('take', (H.grasp || 0.15) + 0.15, ['ground', 'ground'], [l, l], g, { look: true, stoop0: 1, stoop: 1, fx: 'hatTaken' }));
        steps.push(A.kstep('rise', A.bodyT(u, m, 'rise'), ['ground', 'over'], [l, 'ear'], g, { body: true, stoop0: 1, stoop: 0 }));
        steps.push(A.kstep('seat', 0.7 + b.T * 0.2, ['over', 'over'], ['ear', 'ear'], g, { fx: 'hatOn' }));
        steps.push(A.kstep('back', c.T, ['over', 'side'], ['ear', 'side'], g, {}));
        A.mount(m, steps, 'side', gun);
        return steps;
      };
      H.registerAct('brim', planBrim, 'Pushing his helmet back up');
      H.registerAct('hatUp', planUp, 'Taking his helmet up');
      /* (Hats on 7.381) the same hands for a hat */
      H.registerAct('capSet', planBrim, 'Setting his hat straight');
      H.registerAct('capUp', planUp, 'Taking his hat up');
    }
  }
  const ACTS      = { brim: 1, hatUp: 1, capSet: 1, capUp: 1 };
  const baseStepEnd = P.kitStepEnd, baseDone = P.kitDone, baseAbort = P.kitAbort;
  P.kitStepEnd = function (           u     , h     , s     ) {
    if (!ACTS[h.act]) return baseStepEnd ? baseStepEnd.apply(this, arguments) : undefined;
    const st = u.headSeat;
    if (s.fx === 'brimUp' && st && (st.off === 'strap' || st.off === 'cord')) {
      /* off the back of his head on its strap (a bush hat at his back on its cord): up and on again */
      st.off = null; st.p = 0; st.r = 0; st.y = 0; st.cut = 0; u._brim = 0; st.why = 'pushed'; HG.stats.pushed++;
    } else if (s.fx === 'brimUp' && st && !st.off) {
      /* back up square on his head, unless what pushed it down is still there (lying on his front under his pack: below) */
      st.p = Math.min(st.p, st.hold || 0); st.r = 0; st.y = 0; st.why = 'pushed';
      const d = wornOf(u, this);
      st.cut = u._brim = d ? cutOf(shapeOf(d), st.p, st.r, 0, d.headScale || 1) : 0;
      HG.stats.pushed++;
    } else if (s.fx === 'hatTaken') {
      const it = h.arg && h.arg.item, L = this.groundItems, i = L ? L.indexOf(it) : -1;
      if (i < 0) { h.failed = true; return; }
      L.splice(i, 1); it.taken = true; h.arg.inHand = it;
    } else if (s.fx === 'hatOn') {
      const it = h.arg && h.arg.inHand;
      if (it) { putOn(this, u, it); h.arg.inHand = null; HG.stats.takenUp++; }
    }
  };
  P.kitDone = function (           u     , h     ) {
    if (!ACTS[h.act]) return baseDone ? baseDone.apply(this, arguments) : undefined;
  };
  P.kitAbort = function (           u     , h     ) {
    if (!ACTS[h.act]) return baseAbort ? baseAbort.apply(this, arguments) : undefined;
    /* stopped with it in his hand: it falls at his feet */
    const it = h.arg && h.arg.inHand;
    if (it) { it.taken = false; it.x = u.x + 0.25 * Math.cos(u.angle || 0); it.y = u.y + 0.25 * Math.sin(u.angle || 0); it.lie = 'rim'; (this.groundItems || (this.groundItems = [])).push(it); h.arg.inHand = null; }
  };
  /* back on his head as he had it */
  function putOn(sim     , u     , it     ) {
    const R = it.rec;
    /* (Hats on 7.381) a hat is his hat again, and no armour */
    if (R && R.hat) { u.headgear = R.hat; u._hatC = null; }
    else {
      const A = u.armour;
      u.armour = Object.assign({}, A || {}, { helmet: it.armour || (A && A.helmet) || { limit: 900, cover: 0.55 } });
      u.headgear = 'helmet'; u._helmetC = null;
    }
    const s = u.headSeat;
    if (s) { s.off = null; s.item = null; s.p = 0; s.r = 0; s.y = 0; s.cut = 0; s.why = 'on'; s.t = sim.time; }
    u._brim = 0;
  }
  S.headgearPutOn = putOn;

  /* ---- THE STEP: who has landed, been blown on, or has his hands free for it ------------------------------------------ */
  function seatStep(sim     ) {
    const U = sim.units;
    if (!U) return;
    for (let i = 0; i < U.length; i++) {
      const u = U[i];
      if (!u || u.zombie || u.vehicle || u.civilian || u.civ) continue;
      const b = u.body;
      /* each fall once: a man with nothing on his head is marked as seen too (_hgFall), or every bare head among the dead would
         be looked over for a helmet every tenth of a second for the rest of the battle */
      if (b && b.settled && u._hgFall !== b.born && !(u.headSeat && u.headSeat.fall === b.born)) {
        u._hgFall = b.born;
        if (wornOf(u, sim)) landed(sim, u, b); else if (u.headSeat) u.headSeat.fall = b.born;
        continue;
      }
      const th = u.thrown;
      if (th && th.at != null && !(u.headSeat && u.headSeat.blast === th.at)) {
        const d = wornOf(u, sim);
        if (d) { const s = seatOf(u, d, sim); s.blast = th.at; if (!s.off) blown(sim, u, d, s, th); }
      }
      if (!u.alive || u.dead || b || u.incapacitated || u.carried || u.pw) continue;
      const s = u.headSeat;
      if (!s) continue;
      /* his hands are free (hands.ts starts nothing while an act holds them) */
      if (u.hands) continue;
      /* (Hats on 7.381) his hands at a hat as at a helmet; which he has on is the seat's */
      const soft = !!s.hat;
      if (!s.off && (Math.abs(s.p) > HG.notice || Math.abs(s.r) > HG.notice || Math.abs(s.y || 0) > HG.notice || s.cut > HG.cutNotice) && sim.time - s.t > 0.6 + own(u, 'react') * 0.8) {
        if (sim.handsStart && sim.handsStart(u, soft ? 'capSet' : 'brim', {}) > 0) s.t = sim.time;
        continue;
      }
      if ((s.off === 'strap' || s.off === 'cord') && sim.time - s.t > 1.5 && (u.suppression || 0) < HG.calm) {
        /* hanging at his throat (a bush hat at his back): up and back on (the push's end puts it there) */
        if (sim.handsStart && sim.handsStart(u, soft ? 'capSet' : 'brim', {}) > 0) s.t = sim.time;
        continue;
      }
      if (s.off === 'ground' && s.item && !s.item.taken && (u.suppression || 0) < HG.calm && sim.time - s.t > 1.2) {
        const it = s.item, r = Math.hypot(it.x - u.x, it.y - u.y);
        if (r <= HG.reach && sim.handsStart && sim.handsStart(u, it.rec && it.rec.hat ? 'capUp' : 'hatUp', { item: it }) > 0) s.t = sim.time;
      }
    }
  }
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'headgear.seat', reads: ['units', 'units.body', 'units.thrown', 'units.hands', 'groundItems'],
    writes: ['units.headSeat', 'units.armour', 'units.headgear', 'units.hands', 'groundItems'], phase: 'end', every: 0.1,
    when: (sim     ) => HG.on === true,
    run(sim     ) { seatStep(sim); },
  });
  HG.step = seatStep; HG.shapeOf = shapeOf; HG.limitsOf = limitsOf; HG.cutOf = cutOf; HG.heightOf = heightOf; HG.downOf = downOf; HG.rest = rest;
  if (typeof module !== 'undefined') module.exports = HG;
})(typeof globalThis !== 'undefined' ? globalThis : this);
