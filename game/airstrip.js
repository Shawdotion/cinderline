/* GENERATED from src/airstrip.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* airstrip.ts (The 172, 7.148, piece 3): a light aircraft's field on the battle's own ground, and the operation that
   flies from it (FLY THE 172, play-hub.ts).

     THE FIELD     Clermont County's (I69, Ohio, the field of his video) made the game's own: one runway of 1,087 m by 23 m
                   (3,567 by 75 ft) on I69's bearing of 037 deg, its two ends 04 and 22; a parallel taxiway 61 m to its
                   north-west with a link at each end and one in the middle; a ramp beyond it with the field's building
                   and two rows of T-hangars. It is laid where the window's ground lies gentlest along a runway's length
                   and no water crosses it (the country's own, grown by the battle's generators: woods, fields, roads,
                   houses). The runway is graded to one straight fall along its length, fitted to that ground (I69's
                   own falls 9 m to the north-east), and cut and filled to the country beyond its strip (battlefield.ts's
                   designed bed), crowned as runways are (1.2 % each way from its centre; the taxiway 1.5, the ramp
                   0.5: FAA AC 150/5300-13's ranges; a road's 2.5 would have stood the ramp's middle 0.7 m over its
                   edges). The strip and both approaches (400 m out, widening 15 % a side) are cleared of houses,
                   woods and the roads that crossed them.
     THE PAINT     a non-precision runway's (FAA AC 150/5340-1): the threshold's eight bars, the 04 and 22 in 60 ft
                   figures, the centre line's 120 ft dashes and 80 ft gaps; the taxiway's yellow centre line and the
                   holding bars where each link meets the runway.
     THE DAY       the battle's own weather and light. The runway in use is the one into the wind: the take-off and the
                   landing both into it, the circuit to the left.
     ITS FLYING    the armies taken off the window, as a ride's are (ride.ts); nobody wins or loses it. A 172 on the
                   ramp, its pilot (a man of the battle, a civilian in his own clothes, aircrew.ts's person) at the field's
                   building. He walks out, round the aeroplane (nose, left wing tip, tail, right wing tip), climbs in at
                   the left door and flies the circuit (planes-pilot.ts) until the player takes the controls.

   S.airstripModel.on false: settings.c172 is ignored and a battle is laid as before. Every figure EST unless it names
   its source. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim, W = root.CinderWar;
  if (!SIM || !SIM.Simulation || !W || !W.localeFor) return;
  const S = SIM.Simulation, P = S.prototype, DM = root.CinderDMath;
  const DEG = Math.PI / 180, FT = 0.3048;
  const AS      = S.airstripModel = S.airstripModel || { on: true, stats: { fields: 0 } };
  AS.field = Object.assign({ len: 3567 * FT, w: 75 * FT, brg: 37, taxiOff: 61, taxiW: 10.7, rampS: -0.18, rampLen: 100, rampDeep: 55, clear: 75,
    approach: 400, search: 7, step: 110 }, AS.field || {});
  AS.quiet = AS.quiet || /^(STANCE|OBSERVER MODE|PLAYER COMMAND|AID POST|DRONES)\b/;

  /* ---- where the field goes in a window: the runway's middle on a grid round the window's, at its bearing; the one
     whose ground along the runway lies nearest one straight fall, with no water on its strip, nothing steeper than
     1.2 % along it, few houses on its land, and its circuit inside the window ---- */
  function siteOf(map     , L     )      {
    const F = AS.field, x0 = L.x0, y0 = L.y0, SZ = L.size, dz = L.datum, b = F.brg * DEG;
    const u = { x: DM.sin(b), y: -DM.cos(b) }, n = { x: u.y, y: -u.x }, half = F.len / 2;
    let best      = null;
    for (let i = -F.search; i <= F.search; i++) for (let j = -F.search; j <= F.search; j++) {
      const cx = SZ / 2 + i * F.step, cy = SZ / 2 + j * F.step;
      /* (the runway and its approaches inside the window by 300 m, the ramp's side too) */
      let inside = true;
      for (const [s, o] of [[-half - 400, 0], [half + 400, 0], [0, F.taxiOff + F.rampDeep + 60], [0, -F.clear]]) {
        const px = cx + u.x * s + n.x * o, py = cy + u.y * s + n.y * o;
        if (px < 300 || py < 300 || px > SZ - 300 || py > SZ - 300) inside = false;
      }
      if (!inside) continue;
      const pts             = [];
      for (let s = -half; s <= half + 1e-6; s += 25) pts.push([s, map.hAt(x0 + cx + u.x * s, y0 + cy + u.y * s) - dz]);
      /* the straight fall nearest the ground (least squares), and how far the ground is from it */
      let Ss = 0, Sg = 0, Sss = 0, Ssg = 0;
      for (const [s, g] of pts) { Ss += s; Sg += g; Sss += s * s; Ssg += s * g; }
      const N = pts.length, k = (N * Ssg - Ss * Sg) / (N * Sss - Ss * Ss || 1), a = (Sg - k * Ss) / N;
      let cut = 0; for (const [s, g] of pts) cut += Math.abs(g - (a + k * s));
      /* water on the strip: any river point on it */
      let wet = 0;
      for (const rv of L.rivers || []) for (const q of rv.points) {
        const dx = q[0] - cx, dy = q[1] - cy, s = dx * u.x + dy * u.y, o = dx * n.x + dy * n.y;
        if (Math.abs(s) < half + 150 && o > -F.clear - rv.width && o < F.taxiOff + F.rampDeep + rv.width) wet++;
      }
      let homes = 0;
      for (const h of L.houses || []) { const dx = h.x - cx, dy = h.y - cy, s = dx * u.x + dy * u.y, o = dx * n.x + dy * n.y; if (Math.abs(s) < half + 100 && o > -F.clear && o < F.taxiOff + F.rampDeep + 40) homes++; }
      const score = cut + Math.max(0, Math.abs(k) - 0.012) * 2e5 + wet * 1e6 + homes * 40 + Math.hypot(i, j) * 3;
      if (!best || score < best.score) best = { cx, cy, a, k, score, cut, u, n, homes, wet };
    }
    return best;
  }

  /* a polyline's road records with the stretches on the field taken out (each road made dense first, a point every 8 m,
     so a long straight crossing the field is cut where it meets it) */
  function cutRoad(r     , onField                                   )        {
    const P0 = r.points.map((p     ) => [p.x, p.y]), dense             = [];
    for (let i = 0; i + 1 < P0.length; i++) {
      const a = P0[i], b = P0[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.ceil(d / 8));
      for (let j = 0; j < k; j++) dense.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]);
    }
    if (P0.length) dense.push(P0[P0.length - 1]);
    if (!dense.some((p) => onField(p[0], p[1]))) return [r];
    const out        = [];
    let run             = [];
    const flush = () => { if (run.length >= 2) { const c = Object.assign({}, r); c.points = run.map((p) => ({ x: +p[0].toFixed(2), y: +p[1].toFixed(2) })); if (r.extra && r.extra.zs) c.extra = Object.assign({}, r.extra, { zs: undefined }); out.push(c); } run = []; };
    for (const p of dense) { if (onField(p[0], p[1])) flush(); else run.push(p); }
    flush();
    AS.stats.cut = (AS.stats.cut || 0) + 1;
    return out;
  }

  /* ---- where the field is: its strip to the ramp's back, and its approaches widening beyond each end, pad m wider
     across (G: a site or a laid field, {cx, cy, u, n, half}); the one test, for the roads it cuts here and for whatever
     else must keep off it (towers.ts: no mast on it) ---- */
  function onField(G     , x        , y        , pad         )          {
    const F = AS.field, pd = pad || 0, dx = x - G.cx, dy = y - G.cy, s = dx * G.u.x + dy * G.u.y, o = dx * G.n.x + dy * G.n.y, half = G.half;
    if (Math.abs(s) < half + 70 && o > -F.clear - pd && o < F.taxiOff + F.rampDeep + 45 + pd) return true;
    const beyond = Math.abs(s) - half;
    return beyond > 0 && beyond < F.approach && Math.abs(o) < 40 + 0.15 * beyond + pd;
  }

  /* ---- the field laid into a window's locale: its roads with their levels, the country cleared off it ---- */
  let LAID      = null;
  function layField(war     , L     )       {
    const map = W.mapOf(war), F = AS.field, St = siteOf(map, L);
    if (!St) return;
    const { cx, cy, a, k, u, n } = St, half = F.len / 2;
    const at = (s        , o        ) => ({ x: +(cx + u.x * s + n.x * o).toFixed(2), y: +(cy + u.y * s + n.y * o).toFixed(2) });
    const zAt = (s        ) => +(a + k * s).toFixed(3);
    const quiet = { circuit: true, kerb: false, marks: false, drains: false, manholes: false, field: true, power: 0 };
    const roadsBefore = L.roads.slice(), site = { cx, cy, u, n, half };
    /* the country's roads cut where they cross it; the field's own laid */
    L.roads = [];
    for (const r of roadsBefore) for (const c of cutRoad(r, (x, y) => onField(site, x, y, 4))) L.roads.push(c);
    const line = (s0        , s1        , o0        , o1        , step        ) => { const pts        = [], zs           = []; const N = Math.max(1, Math.ceil(Math.hypot(s1 - s0, o1 - o0) / step)); for (let i = 0; i <= N; i++) { const s = s0 + (s1 - s0) * i / N, o = o0 + (o1 - o0) * i / N; pts.push(at(s, o)); zs.push(zAt(s)); } return { pts, zs }; };
    /* the runway: a point every 25 m at its graded level, the strip's land kept clear each side */
    const rw = line(-half, half, 0, 0, 25);
    L.roads.push({ points: rw.pts, width: F.w, surface: 'airfield', extra: Object.assign({ zs: rw.zs, form: F.w / 2 + 12, lands: rw.pts.map(() => F.clear), runway: true, camber: 0.012 }, quiet) });
    /* the taxiway, its three links, the ramp (a road as wide as it is deep) and its own link */
    const tw = line(-half - 10, half + 10, F.taxiOff, F.taxiOff, 25);
    L.roads.push({ points: tw.pts, width: F.taxiW, surface: 'airfield', extra: Object.assign({ zs: tw.zs, form: F.taxiW / 2 + 5, lands: tw.pts.map(() => 20), taxiway: true, camber: 0.015 }, quiet) });
    const links = [-half + 15, 0, half - 15];
    for (const s of links) { const l = line(s, s, F.w / 2 - 2, F.taxiOff, 10); L.roads.push({ points: l.pts, width: F.taxiW, surface: 'airfield', extra: Object.assign({ zs: l.zs, form: F.taxiW / 2 + 4, lands: l.pts.map(() => 14), link: true, camber: 0.015 }, quiet) }); }
    const rs = F.rampS * F.len, ro = F.taxiOff + F.taxiW / 2 + F.rampDeep / 2 + 4;
    const rp = line(rs - F.rampLen / 2, rs + F.rampLen / 2, ro, ro, 20);
    L.roads.push({ points: rp.pts, width: F.rampDeep, surface: 'airfield', extra: Object.assign({ zs: rp.zs, form: F.rampDeep / 2 + 4, lands: rp.pts.map(() => F.rampDeep / 2 + 10), ramp: true, camber: 0.005 }, quiet) });
    /* the country's houses, lots and woods off the field */
    const before = { h: (L.houses || []).length, g: (L.groves || []).length, l: (L.lots || []).length };
    if (L.houses) L.houses = L.houses.filter((h     ) => !onField(site, h.x, h.y, Math.max(h.w || 0, h.d || 0) / 2 + 3));
    if (L.lots) L.lots = L.lots.filter((o     ) => !onField(site, o.x != null ? o.x : (o.x0 + o.x1) / 2, o.y != null ? o.y : (o.y0 + o.y1) / 2, 8));
    if (L.groves) L.groves = L.groves.filter((g     ) => !onField(site, g.x, g.y, (g.r || 0) * 0.8));
    LAID = { cx, cy, u, n, a, k, half, len: F.len, w: F.w, taxiOff: F.taxiOff, links, ramp: { s: rs, o: ro, len: F.rampLen, deep: F.rampDeep }, zAt, at,
      cut: +St.cut.toFixed(1), fall: +(k * F.len).toFixed(2), removed: { houses: before.h - (L.houses || []).length, groves: before.g - (L.groves || []).length, lots: before.l - (L.lots || []).length } };
    AS.stats.fields++;
  }
  const baseLocale = W.localeFor;
  W.localeFor = function (           war     , e     , opts     ) {
    const L = baseLocale.apply(this, arguments       );
    if (AS.on === true && S.settings && S.settings.c172 && L && L.datum != null && !L.airstrip) { LAID = null; layField(war, L); L.airstrip = LAID; }
    return L;
  };

  /* ---- the paint: dressing strips on the ground (dress-fx.ts 'marking') ---- */
  /* the figures, as seven strokes each (a b c d e f g: top, upper right, lower right, bottom, lower left, upper left,
     middle), in a box w wide and h tall, read standing at its foot */
  const SEVEN                         = { '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcfgd' };
  function figures(sim     , D       , text        , foot     , up     , right     , w        , h        , wd        , c        )       {
    const gap = w * 0.5, total = text.length * w + (text.length - 1) * gap;
    for (let i = 0; i < text.length; i++) {
      const s = SEVEN[text[i]] || '';
      const o = -total / 2 + i * (w + gap);
      const P = (x        , y        ) => ({ x: foot.x + right.x * (o + x) + up.x * y, y: foot.y + right.y * (o + x) + up.y * y });
      const seg = (a     , b     ) => D.push({ k: 'marking', x: +a.x.toFixed(2), y: +a.y.toFixed(2), x2: +b.x.toFixed(2), y2: +b.y.toFixed(2), wd, c, field: true });
      if (s.includes('a')) seg(P(0, h), P(w, h));
      if (s.includes('b')) seg(P(w, h), P(w, h / 2));
      if (s.includes('c')) seg(P(w, h / 2), P(w, 0));
      if (s.includes('d')) seg(P(0, 0), P(w, 0));
      if (s.includes('e')) seg(P(0, 0), P(0, h / 2));
      if (s.includes('f')) seg(P(0, h / 2), P(0, h));
      if (s.includes('g')) seg(P(0, h / 2), P(w, h / 2));
    }
  }
  function paint(sim     , Fd     )       {
    if (!Array.isArray(sim.dressing)) sim.dressing = [];
    const D = sim.dressing, white = '#e4e3da', yellow = '#c9a83a', u = Fd.u, n = Fd.n, half = Fd.half, w = Fd.w;
    const mk = (a     , b     , wd        , c        ) => D.push({ k: 'marking', x: +a.x.toFixed(2), y: +a.y.toFixed(2), x2: +b.x.toFixed(2), y2: +b.y.toFixed(2), wd, c, field: true });
    /* the centre line: 120 ft dashes, 80 ft gaps, 18 in wide, from the figures' far side to the other's (past a displaced
       threshold's, The field 7.164) */
    const dispOf = (end        ) => (AS.lights && AS.lights.disp && AS.lights.disp[nameOf(end)]) || 0;
    const c0 = -half + 95 + dispOf(-1), c1 = half - 95 - dispOf(1);
    for (let s = c0; s + 36.6 <= c1; s += 36.6 + 24.4) mk(Fd.at(s, 0), Fd.at(s + 36.6, 0), 0.46, white);
    for (const end of [-1, 1]) {
      /* (looking in from this end: along -end u; this end's threshold at end * half) */
      const inward = { x: -end * u.x, y: -end * u.y }, right = { x: -end * n.x * -1, y: -end * n.y * -1 };
      /* (The field 7.164) a displaced threshold (04's, 395 ft): the pavement before it is for taking off and rolling out,
         not landing. Its 10 ft bar across the runway where the landing threshold is, arrows down the centre line toward
         it and four arrowheads before the bar (FAA AC 150/5340-1); the threshold's bars and the number past it */
      const hdg = ((Math.round((AS.field.brg + (end < 0 ? 0 : 180)) / 10) + 35) % 36) + 1, txt = String(hdg).padStart(2, '0');
      const disp = (AS.lights && AS.lights.disp && AS.lights.disp[txt]) || 0, e0 = half - disp;
      if (disp > 0) {
        mk(Fd.at(end * (e0 + 1.5), -w / 2 + 1), Fd.at(end * (e0 + 1.5), w / 2 - 1), 3.05, white);
        const head = (s        , o        , len        , wd        ) => { for (const sg of [-1, 1]) mk(Fd.at(end * s, o), Fd.at(end * (s + len * 0.87), o + sg * len * 0.5), wd, white); };
        for (let s = half - 10; s - 36.6 > e0 + 12; s -= 61) { mk(Fd.at(end * s, 0), Fd.at(end * (s - 36.6), 0), 0.46, white); head(s - 36.6, 0, 6, 0.46); }
        for (const o of [-w / 2 + 3.5, -w / 6, w / 6, w / 2 - 3.5]) head(e0 + 6, o, 4.5, 0.9);
      }
      /* the threshold's bars: eight, 150 ft long, 5.75 ft wide, either side of the centre */
      for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) {
        const o = sd * (3 * FT + (i + 0.5) * (w / 2 - 3 * FT - 1.5) / 4);
        mk(Fd.at(end * (e0 - 6), o), Fd.at(end * (e0 - 6 - 45.7), o), 1.75, white);
      }
      /* the runway's number: its heading over ten, as the pilot reads it coming in */
      const foot = Fd.at(end * (e0 - 6 - 45.7 - 12), 0);
      figures(sim, D, txt, foot, inward, right, 6.1, 18.3, 1.0, white);
    }
    /* the taxiway's line and the links', the holding bars across each link where it meets the strip */
    mk(Fd.at(-half - 10, Fd.taxiOff), Fd.at(half + 10, Fd.taxiOff), 0.15, yellow);
    for (const s of Fd.links) {
      mk(Fd.at(s, w / 2 + 1), Fd.at(s, Fd.taxiOff), 0.15, yellow);
      for (const dd of [0, 0.9, 1.8, 2.7]) mk(Fd.at(s - AS.field.taxiW / 2, w / 2 + 26 + dd), Fd.at(s + AS.field.taxiW / 2, w / 2 + 26 + dd), 0.15, yellow);
    }
  }

  /* ---- (The field 7.164) what stands and shines on the field: I69's own, from its airport record (the FAA's, as AirNav
     shows it, effective 2026-10-29): medium-intensity edge lights (MIRL) along 4/22; a two-light PAPI on the left of each
     end, 4.00 deg to runway 04 and 3.00 deg to 22; runway end identifier lights (REIL) at both; 04's threshold displaced
     395 ft; a white and green beacon from sunset to sunrise; a wind cone. The edge lights, the PAPI and the REIL are lit by
     the pilots themselves, keying the mic on the field's frequency (CTAF 122.975): three clicks within five seconds low,
     five medium, seven high, for fifteen minutes from the last.
       The edge lights stand a metre off the pavement, as near 200 ft apart as the length divides into (the most the
     FAA allows), white both ways; in a displaced threshold's stretch red toward the aeroplanes landing over it. Each end of
     the pavement shows red inward (the runway ends here); where the landing threshold is the pavement's end its lights are
     split, green out toward the approach. A displaced threshold has its green bars beside the runway where it is.
       A PAPI unit shows white to an eye above its setting and red below; the two units are set a quarter of a degree either
     side of the path (EST: the two-light PAPI's usual spread), the one nearer the runway the higher, so on the path a
     pilot sees one of each: two white, high; two red, low. They stand where the path's eye crosses the threshold at 40 ft
     (the threshold crossing height, EST for a field of light aircraft): 233 m in for 3.00 deg, 174 m for 4.00.
       (Towers 7.190) A unit's light toward the approach is 30,000 cd of white and 15,000 of red in the middle of its beam
     (the innermost of the FAA's isocandela curves for a PAPI, AC 150/5345-28, as a summary of its figure gives them: the
     figure itself not read); an edge light's some 100 cd (EST, airstrip-fx.ts's figure). All are stepped by the clicks'
     level as a three-step regulator steps a field's lights: a tenth, three tenths and all of it (as recalled). How far a
     pilot has them in sight is the law's (light-seen.ts). ---- */
  AS.lights = Object.assign({ ctaf: 122.975, step: 200 * FT, off: 1.0, disp: { '04': 395 * FT }, gp: { '04': 4.0, '22': 3.0 }, spread: 0.25, tch: 40 * FT,
    papiOff: 15, papiGap: 6, papiH: 0.9, reilOff: 12, beaconH: 12, sockH: 6.5, hold: 15 * 60, window: 5, gapEnd: 0.7, dusk: 400, dark: 120,
    papiCd: [30000, 15000], edgeCd: 100, stepShare: [0, 0.1, 0.3, 1] }, AS.lights || {});
  /* the end's runway number: its heading over ten, as the pilot reads it coming in (end -1 the end at -half) */
  const nameOf = (end        ) => String(((Math.round((AS.field.brg + (end < 0 ? 0 : 180)) / 10) + 35) % 36) + 1).padStart(2, '0');
  function furniture(Fd     )       {
    const L = AS.lights, u = Fd.u, n = Fd.n, half = Fd.half, w = Fd.w, lamps        = [], papi        = [], reil        = [];
    /* each end: its pavement's end (s0), its landing threshold (thr), the way a landing aeroplane moves (inward) */
    const ends = [-1, 1].map((end) => { const nm = nameOf(end), d = L.disp[nm] || 0; return { end, name: nm, s0: end * half, thr: end * (half - d), inward: { x: -end * u.x, y: -end * u.y }, gp: L.gp[nm] || 3 }; });
    const nE = Math.ceil(Fd.len / L.step);
    for (let i = 0; i <= nE; i++) {
      const s = -half + Fd.len * i / nE;
      for (const sd of [-1, 1]) {
        const p = Fd.at(s, sd * (w / 2 + L.off)), lamp      = { x: p.x, y: p.y, kind: 'edge', c: 'white' };
        for (const E of ends) if ((E.end < 0 && s < E.thr - 0.5) || (E.end > 0 && s > E.thr + 0.5)) lamp.split = { to: { x: -E.inward.x, y: -E.inward.y }, c: 'red' };
        lamps.push(lamp);
      }
    }
    for (const E of ends) {
      const out = { x: -E.inward.x, y: -E.inward.y }, k = 8;
      for (let j = 0; j < k; j++) {
        const p = Fd.at(E.s0 + E.end * 1.0, -w / 2 + 1 + (w - 2) * j / (k - 1));
        lamps.push(E.thr === E.s0 ? { x: p.x, y: p.y, kind: 'threshold', c: 'red', split: { to: out, c: 'green' } } : { x: p.x, y: p.y, kind: 'end', c: 'red', split: { to: out, c: null } });
      }
      if (E.thr !== E.s0) for (const sd of [-1, 1]) for (let j = 0; j < 4; j++) { const p = Fd.at(E.thr, sd * (w / 2 + 1.5 + j * 1.5)); lamps.push({ x: p.x, y: p.y, kind: 'threshold', c: null, split: { to: out, c: 'green' } }); }
      for (const sd of [-1, 1]) { const p = Fd.at(E.thr, sd * (w / 2 + L.reilOff)); reil.push({ x: p.x, y: p.y, to: out, end: E.name }); }
      /* (left of a way v in this frame, x east and y south, is (v.y, -v.x)) */
      const D = L.tch / Math.tan(E.gp * Math.PI / 180), sP = E.thr - E.end * D, lv = { x: E.inward.y, y: -E.inward.x }, oSign = lv.x * n.x + lv.y * n.y > 0 ? 1 : -1;
      const units = [0, 1].map((j) => { const p = Fd.at(sP, oSign * (w / 2 + L.papiOff + j * L.papiGap)); return { x: p.x, y: p.y, deg: E.gp + (j === 0 ? L.spread : -L.spread), h: L.papiH }; });
      papi.push({ end: E.name, gp: E.gp, s: sP, to: out, units });
    }
    Fd.ends = ends; Fd.lamps = lamps; Fd.papi = papi; Fd.reil = reil;
    /* the beacon on its mast by the building; the wind cone across the runway from the taxiway, about the middle, out of
       the strip's way; a hold-short sign each side of each link at its holding bars, facing the taxiway's traffic, the
       runway end to that pilot's left named first */
    const R = Fd.ramp, bc = Fd.at(R.s + R.len / 2 + 34, R.o + 12), sc = Fd.at(-100, -(w / 2 + 34));
    Fd.beacon = { x: bc.x, y: bc.y, z: L.beaconH };
    Fd.socks = [{ x: sc.x, y: sc.y, h: L.sockH }];
    Fd.signs = [];
    const d = { x: -n.x, y: -n.y }, left = { x: d.y, y: -d.x }, leftEnd = left.x * u.x + left.y * u.y > 0 ? 1 : -1;
    const tag = (end        ) => nameOf(end).replace(/^0/, '');
    for (const s of Fd.links) for (const sd of [-1, 1]) {
      const p = Fd.at(s + sd * (AS.field.taxiW / 2 + 2.5), w / 2 + 27.4);
      Fd.signs.push({ x: p.x, y: p.y, yaw: Math.atan2(n.y, n.x), text: tag(leftEnd) + '-' + tag(-leftEnd), kind: 'hold' });
    }
  }
  /* (The paint) the field's paint as pieces for the ground's decals: each of its marking records (field: true) cut along
     its run into pieces of no more than `step` metres, each piece's middle, its half-length and half-width (m), its way
     (rad) and its colour: short enough that the runway's fall (0.8 per cent) and its crown keep a flat piece on the
     ground the renderer draws (gl-world.ts's decal pass, which lies on the ground by a depth offset) */
  function paintPieces(D       , step        )        {
    const out        = [];
    for (const r of D || []) {
      if (!r || !r.field || r.k !== 'marking') continue;
      const dx = r.x2 - r.x, dy = r.y2 - r.y, L = Math.hypot(dx, dy);
      if (!(L > 0)) continue;
      const n = Math.max(1, Math.ceil(L / step)), a = Math.atan2(dy, dx);
      /* (each piece 2 cm longer at each end than its share, so the joins overlap and show no seam) */
      for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; out.push({ x: r.x + dx * t, y: r.y + dy * t, su: L / n / 2 + (n > 1 ? 0.02 : 0), sv: (r.wd || 0.1) / 2, a, c: String(r.c || '#e4e3da') }); }
    }
    return out;
  }
  /* a PAPI unit's light to an eye e deg over it: white above its setting, red below, with three minutes of arc of pink
     between, as the real lens's sharp change looks (0 red to 1 white) */
  const papiWhite = (e        , deg        ) => Math.max(0, Math.min(1, (e - deg) / (3 / 60) + 0.5));
  /* the field's light: dusk (the beacon's sunset to sunrise) and dark (the pilot wants the runway lit), by the battle's
     own daylight (lux) where it has it */
  const luxOf = (sim     ) => (typeof sim.ambientLux === 'function' ? sim.ambientLux() : sim.timeOfDay === 'night' ? 0.05 : sim.timeOfDay === 'dusk' ? 11.6 : 2000);
  const powered = (rec     ) => !!(rec.hands && rec.hands.master && rec.hands.avionics && (!rec.ins || !(rec.ins.volts < 20)));
  /* The lights the pilots key on: each rising edge of an aeroplane's mic key (hands.ptt) while its selected COM is on the
     field's frequency and has its power is a click; three within the window, then a pause, light the edge lights, the
     PAPI and the REIL at low, five at medium, seven at high, for fifteen minutes from the last. */
  const KEYED = new WeakMap              (), CLK = new WeakMap          ();
  function litOf(Fd     )      { return Fd.lit || (Fd.lit = { level: 0, until: -1, clicks: []            , last: -9 }); }
  function lightsStep(sim     )       {
    const Fd = sim.airstrip, F = AS.lights; if (!Fd || !Fd.lamps) return;
    const L = litOf(Fd), t = sim.time || 0;
    for (const rec of sim.planes || []) {
      const R = rec.radio, k = !!(rec.hands && rec.hands.ptt), f = R && R.com ? R.com[R.mic || 0].act : 0;
      if (k && !KEYED.get(rec) && powered(rec) && Math.abs(f - F.ctaf) < 0.004) { L.clicks.push(t); L.last = t; }
      KEYED.set(rec, k);
    }
    while (L.clicks.length && t - L.clicks[0] > F.window) L.clicks.shift();
    if (L.clicks.length >= 3 && t - L.last > F.gapEnd) {
      const nC = L.clicks.length, lv = nC >= 7 ? 3 : nC >= 5 ? 2 : 1;
      L.level = lv; L.until = t + F.hold; L.clicks = [];
      if (sim.log) sim.log('THE FIELD', nC + ' clicks on ' + F.ctaf.toFixed(3) + ': the runway lights, PAPI and REIL on ' + ['', 'low', 'medium', 'high'][lv] + ' for fifteen minutes.');
    }
    if (L.level && t > L.until) { L.level = 0; if (sim.log) sim.log('THE FIELD', 'The runway lights went out: fifteen minutes since the last clicks.'); }
    Fd.dusk = luxOf(sim) < F.dusk; Fd.dark = luxOf(sim) < F.dark;
    /* the field's own pilot's lights after sunset, by what he is doing (EST, the usual way): his navigation lights once
       the engine runs; the taxi light while he taxies and lines up; strobes and the landing light from lining up to the
       end of the roll-out (EST: planes-pilot.ts may take this over) */
    if (Fd.dusk) for (const rec of sim.planes || []) {
      if (rec.player || !rec.pilot || !rec.eng || !rec.eng.firing) continue;
      const ph = rec.pilot.phase, h = rec.hands, rw = ph === 'lineup' || ph === 'takeoff' || ph === 'circuit' || ph === 'goaround' || ph === 'flare' || ph === 'rollout';
      h.nav = 1; h.taxi = ph === 'taxi' || ph === 'lineup' ? 1 : 0; h.land = rw ? 1 : 0; h.strobe = rw ? 1 : 0;
      /* (and the panel's flood light, dimmed to what he can read by and still see out) */
      if (Fd.dark && !(h.panelLt > 0)) h.panelLt = 0.6;
    }
    /* the field's own pilot, by night: seven clicks before he taxies, and again on the downwind if they have gone out, as
       pilots at fields with pilot-controlled lighting do (his mic key pulsed, a click every 0.36 s) */
    if (!Fd.dark || L.level) return;
    for (const rec of sim.planes || []) {
      if (rec.player || !rec.pilot || !powered(rec)) continue;
      const ph = rec.pilot.phase;
      if (!(ph === 'taxi' || (ph === 'circuit' && rec.pilot.legName === 'downwind'))) continue;
      let c = CLK.get(rec);
      if (!c || (c.n === 0 && t > c.again)) { c = { n: 14, at: t, again: t + 60 }; CLK.set(rec, c); }
      if (c.n > 0 && t >= c.at) { rec.hands.ptt = rec.hands.ptt ? 0 : 1; c.n--; c.at = t + 0.18; }
    }
  }
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'airstrip.lights', reads: ['planes'], writes: ['airstrip.lights'], phase: 'end', after: ['planes.fly'],
    when: (sim     ) => !!(sim.airstrip && sim.airstrip.lamps),
    run(sim     ) { lightsStep(sim); },
  });

  /* ---- its flying: the armies off, a 172 on the ramp, its pilot at the building ---- */
  function fieldOn(sim     , spec     )       {
    const Fd = sim.airstrip, u = Fd.u, n = Fd.n;
    sim.units.length = 0;
    if (sim.squads) sim.squads.length = 0;
    sim.vehicles.length = 0;
    if (sim.transports) sim.transports.length = 0;
    sim.startingStrength = null;
    if (Array.isArray(sim.events)) sim.events.length = 0;
    paint(sim, Fd);
    /* (The field 7.164) its lights, PAPI, REIL, beacon, wind cone and signs */
    furniture(Fd);
    /* the building and the hangars beyond the ramp, turned with the runway: two rows of T-hangars of eight */
    const yaw = Math.atan2(u.y, u.x), R = Fd.ramp;
    const box = (s        , o        , len        , deep        , h        , kind        ) => {
      const c = Fd.at(s, o), ob = sim.object ? sim.object(c.x, c.y, len, deep, h, 'steel', 600) : null;
      if (ob) { ob.yaw = yaw; ob.fieldBuilding = kind; }
      return ob;
    };
    box(R.s + R.len / 2 + 22, R.o, 30, 18, 5, 'building');
    for (const row of [0, 1]) box(R.s - 10, R.o + R.deep / 2 + 16 + row * 22, 96, 12, 4, 'T-hangars');
    /* the runway in use: into the wind (the take-off and the landing both); its circuit to the left */
    const w = sim.wind || { x: 0, y: 0 }, along = (w.x || 0) * u.x + (w.y || 0) * u.y;
    const toB = along <= 0, A = Fd.at(toB ? -Fd.half : Fd.half, 0), B = Fd.at(toB ? Fd.half : -Fd.half, 0);
    Fd.active = { A, B, s: toB ? 1 : -1, z: Fd.zAt(toB ? -Fd.half : Fd.half) };
    /* the 172's place on the ramp's middle, its nose to the taxiway; the way out: off the ramp to the taxiway, along it to
       the link at the end in use, onto the link to the hold */
    const pc = Fd.at(R.s, R.o - 6), toTaxi = Math.atan2(-n.y, -n.x);
    const sEnd = toB ? Fd.links[0] : Fd.links[2], sDir = toB ? -1 : 1;
    Fd.taxi = [pc, Fd.at(R.s, Fd.taxiOff), Fd.at(sEnd + sDir * 6, Fd.taxiOff), Fd.at(sEnd, Fd.taxiOff - 8), Fd.at(sEnd, Fd.w / 2 + 30)];
    /* (Lessons) where it starts: on the ramp, or at the holding bars of the end in use, nose to the runway, its spinner
       a metre short of the bars (the bars' far edge 28.7 m from the centre line, the spinner 2 m ahead of its centre) */
    const start = AS.lesson.starts.indexOf(spec.start) >= 0 ? spec.start : 'ramp';
    Fd.landings = [];
    const at0 = start === 'hold' ? Fd.at(sEnd, Fd.w / 2 + 31.7) : pc, ang0 = start === 'hold' ? Math.atan2(-n.y, -n.x) : toTaxi;
    const rec = sim.planePark({ x: at0.x, y: at0.y, angle: ang0, mark: 'c172rg', id: 'N172RG', team: 0, load: { front: 0 }, gal: spec.gal != null ? spec.gal : 40 });
    Fd.plane = rec.id;
    /* (The field 7.164) its first radio set on the field's frequency, as a pilot leaves it at his home field */
    if (rec.radio && rec.radio.com && rec.radio.com[0]) rec.radio.com[0].act = AS.lights.ctaf;
    /* the pilot: at the building's door, a civilian with his own person, to walk out */
    const key = 'FIELD ' + rec.id, door = Fd.at(R.s + R.len / 2 + 6, R.o);
    if (sim.squads && !sim.squads.some((s     ) => s.key === key)) sim.squads.push({ key, team: 0, type: 'ASSAULT', initial: 1, index: 0, aggression: 0, flankSign: 1, vehicleCrew: true, aircrewOf: rec.id, noMerge: true });
    const AC = root.CinderAircrew, u0 = sim.newInfantry ? sim.newInfantry(0, 'RIFLE', key, { x: door.x, y: door.y }) : null;
    if (u0) {
      if (AC && AC.make) u0.person = AC.make(sim, 0, rec.id + ':pilot');
      u0.civilian = true; u0.kitRole = 'aircrew'; u0.intent = 'The pilot of ' + rec.id;
      u0.roe = 'hold'; u0.roeOrder = 'hold'; u0.planePilotOf = rec.id;
    }
    AS.stats.flights = (AS.stats.flights || 0) + 1;
    /* (Checklists and loading) its passengers aboard and its bags stowed, as the lesson's loading has them */
    loadAboard(sim, rec, spec.load);
    if (start !== 'ramp' && u0) { lessonStart(sim, rec, u0, start, spec); return; }
    sim.airstripCrew = { rec: rec.id, unit: u0 ? u0.id : null, phase: u0 ? 'out' : 'seated', k: 0, wait: 0 };
    if (!u0) startFlying(sim, rec, null);
    if (sim.log) sim.log('THE FIELD', 'Runway ' + (toB ? '04' : '22') + ' in use, ' + Math.round(Fd.len) + ' m of asphalt falling ' + Math.abs(Fd.fall).toFixed(1) + ' m along it. ' + rec.id + ' on the ramp' + (u0 && u0.person && u0.person.name ? ', ' + u0.person.name + ' walking out to it.' : '.'));
  }
  function startFlying(sim     , rec     , unit     )       {
    const Fd = sim.airstrip, a = Fd.active;
    /* (lined up from the link at the end in use: onto the runway's edge, round onto the centre line, along it) */
    const sL = a.s > 0 ? Fd.links[0] : Fd.links[2], inw = a.s;
    const lineup = [Fd.taxi[Fd.taxi.length - 1], Fd.at(sL, Fd.w / 2 - 1), Fd.at(sL + inw * 30, 0), Fd.at(sL + inw * 250, 0)];
    sim.planeFly(rec, { A: a.A, B: a.B, z: a.z, w: Fd.w, side: -1, taxi: Fd.taxi, hold: Fd.taxi[Fd.taxi.length - 1], lineup }, { unit: unit ? unit.id : -1, phase: 'start' });
  }

  /* ---- (Checklists and loading) who and what is aboard: its passengers, men of the battle as its pilot is (civilians,
     each his own person and his own weight, seated: the right front seat and the two rear), its bags (lb, the
     handbook's two baggage areas: area 1 to 200 lb, area 2 to 50, the two together to 200), its fuel; and the load sheet
     a pilot works for it, the handbook's way: each weight at its station's arm (POH fig 6-3: the front seats 37 in, the
     rear 73, baggage 95 and 115, fuel 48.0, the empty aeroplane's own), the moments summed, the centre of gravity their
     sum over the weight, against the handbook's envelope (POH 2: forward 36.0 in at 1,950 lb or less, straight to 39.5
     in at 2,650; aft 46.5 at all weights; 2,650 lb the most to take off). The battle's own body is loaded by the same
     weights at its own stations (c172.ts loadout), and its own centre of gravity is set beside the sheet's. ---- */
  AS.load = Object.assign({ arms: { front: 37, rear: 73, bagA: 95, bagB: 115, fuel: 48.0 }, fwd: [[1950, 36.0], [2650, 39.5]], aft: 46.5, mtow: 2650, ramp: 2658,
    bagA: 200, bagB: 50, bags: 200, galMax: 62 }, AS.load || {});
  const LB = 0.45359237;
  /* a man's weight: his own body's, the one the battle draws him with (aircrew.ts bodyOf, physique.ts: his person and his
     army's people); 80 kg only for a man with no person */
  const manKg = (sim     , u     ) => { const AC = root.CinderAircrew, B = u && u.person && AC && AC.bodyOf ? AC.bodyOf(sim, u.team || 0, u.person) : null; return B && B.mass > 0 ? B.mass : 80; };
  const kgOfMan = (sim     , id     ) => { const u = id != null && sim.unitById ? sim.unitById(id) : null; return u ? manKg(sim, u) : 0; };
  const nameOfMan = (sim     , id     ) => { const u = id != null && sim.unitById ? sim.unitById(id) : null; return u && u.person && u.person.name ? u.person.name : null; };
  function loadAboard(sim     , rec     , L     )       {
    if (!L) return;
    const AC = root.CinderAircrew, seats           = [];
    if (L.right) seats.push(1);
    for (let i = 0; i < Math.min(2, L.rear || 0); i++) seats.push(2 + i);
    for (const k of seats) {
      if (k >= rec.seats.length) continue;
      const key = 'FIELD ' + rec.id + ' pax', at = { x: rec.p.x, y: rec.p.y };
      if (sim.squads && !sim.squads.some((q     ) => q.key === key)) sim.squads.push({ key, team: 0, type: 'ASSAULT', initial: 1, index: 0, aggression: 0, flankSign: 1, vehicleCrew: true, aircrewOf: rec.id, noMerge: true });
      const u = sim.newInfantry ? sim.newInfantry(0, 'RIFLE', key, at) : null;
      if (!u) continue;
      if (AC && AC.make) u.person = AC.make(sim, 0, rec.id + ':seat' + k);
      u.civilian = true; u.kitRole = 'passenger'; u.roe = 'hold'; u.roeOrder = 'hold'; u.intent = 'Aboard ' + rec.id;
      u.alive = false; u.editorRemoved = true; u.planeSeated = rec.id; u.path = []; u.goal = null;
      rec.seats[k] = u.id;
    }
    rec.bags = { bagA: Math.max(0, Math.min(AS.load.bagA, +L.bagA || 0)) * LB, bagB: Math.max(0, Math.min(AS.load.bagB, +L.bagB || 0)) * LB };
    if (SIM.menMoved) SIM.menMoved();
  }
  /* the loading in kg at the body's stations: the front seats the pilot and the right seat's man, the rear the two
     behind, the bags, the fuel in US gallons usable */
  function loadOf(sim     , rec     , pilotKg        , gal        )      {
    return { front: pilotKg + kgOfMan(sim, rec.seats[1]), rear: kgOfMan(sim, rec.seats[2]) + kgOfMan(sim, rec.seats[3]), bagA: rec.bags ? rec.bags.bagA : 0, bagB: rec.bags ? rec.bags.bagB : 0, gal };
  }
  /* the load sheet, as a pilot works it (lb, in, lb-in), and the body's own centre of gravity beside it */
  function sheetOf(sim     , rec     )      {
    const C = root.CinderC172, L = AS.load, A = L.arms, b = rec.b, af = b.af;
    /* (the empty aeroplane: its own mass and every part's, the handbook's basic empty weight and its arm) */
    let em = af.own.mass, ex = af.own.mass * af.own.cg[0];
    for (const P of af.parts) if (P.mass) { em += P.mass; ex += P.mass * P.at[0]; }
    const gal = (rec.p.fuel || 0) / (C ? C.KGAL : 2.72155), who = (k        ) => (nameOfMan(sim, rec.seats[k]) ? ' (' + nameOfMan(sim, rec.seats[k]) + ')' : '');
    const rows        = [{ what: 'Basic empty weight', lb: em / LB, arm: -ex / em / 0.0254 }];
    rows.push({ what: 'Pilot' + who(0), lb: kgOfMan(sim, rec.seats[0]) / LB, arm: A.front });
    if (rec.seats[1] != null) rows.push({ what: 'Right seat' + who(1), lb: kgOfMan(sim, rec.seats[1]) / LB, arm: A.front });
    for (const k of [2, 3]) if (rec.seats[k] != null) rows.push({ what: 'Rear seat' + who(k), lb: kgOfMan(sim, rec.seats[k]) / LB, arm: A.rear });
    if (rec.bags && rec.bags.bagA) rows.push({ what: 'Baggage area 1', lb: rec.bags.bagA / LB, arm: A.bagA });
    if (rec.bags && rec.bags.bagB) rows.push({ what: 'Baggage area 2', lb: rec.bags.bagB / LB, arm: A.bagB });
    rows.push({ what: 'Fuel, ' + gal.toFixed(1) + ' gal usable', lb: gal * 6, arm: A.fuel });
    let W = 0, M = 0;
    for (const r of rows) { r.m = r.lb * r.arm; W += r.lb; M += r.m; }
    const cg = M / W, f0 = L.fwd[0], f1 = L.fwd[1], fwd = W <= f0[0] ? f0[1] : f0[1] + (f1[1] - f0[1]) * (W - f0[0]) / (f1[0] - f0[0]);
    const bagsOk = !rec.bags || (rec.bags.bagA / LB <= L.bagA + 1e-6 && rec.bags.bagB / LB <= L.bagB + 1e-6 && (rec.bags.bagA + rec.bags.bagB) / LB <= L.bags + 1e-6);
    return { rows, lb: W, moment: M, cg, fwd, aft: L.aft, mtow: L.mtow, within: W <= L.mtow && cg >= fwd - 1e-9 && cg <= L.aft + 1e-9 && bagsOk, bagsOk, body: C && C.arm ? C.arm(b) : null, bodyLb: b.m / LB };
  }

  /* ---- (Lessons) where a lesson starts: the aeroplane as it would be there, by the battle's own laws ----
     settings.c172.start: 'ramp' (its pilot walks out to it, as before), 'cold' (cold and dark on the ramp, its pilot in
     his seat), 'hold' (at the holding bars of the end in use, its engine run warm by the taxi out), 'circuit' (on the
     downwind leg abeam the runway's middle, at the pilot's circuit height and offset, planes-pilot.ts) and 'final' (on the
     field's own approach path, its PAPI's angle, as far out as two miles and the window allow, 300 m inside its edge).
       In the air it is trimmed where it flies: its own body asked (wings.ts trim) for the elevator that balances its
     moments at the lesson's speed, and the charge halved toward the one whose balance has the lesson's path; the trim
     wheel set to that elevator and the throttle where the engine gives that charge (planes-engine.ts between the hand
     and the body). It is headed into the wind's drift, so that its track over the ground is the leg's: the wind's part
     square to the track, w, taken off by a heading turned asin(w / V cos gamma) toward it. Then its engine, propeller,
     fuel and instruments run for the minutes they would have run before the lesson (the climb out and the circuit; the
     taxi out and the wait), each by its own law, the battle's clock not moved (as planePark settles a parked aeroplane on
     its legs), the body flown steadily: its place, attitude and motion put back after each step. The man in the seat is
     the battle's own, seated with his own weight. */
  AS.lesson = Object.assign({
    starts: ['ramp', 'cold', 'hold', 'circuit', 'final'],
    /* final: 65 KIAS, full flap, the gear down, the carb heat on (POH 4-9: before landing, the heat on before the throttle
       comes back) */
    final: { ias: 65, flap: 30, out: 2 * 1852, margin: 300 },
    /* the downwind: 95 KIAS, clean, level (the pilot's own circuit speed, planes-pilot.ts PP.fly.cruise) */
    circuit: { ias: 95 },
    /* the minutes run before: on the ground at the hold, and in the air (EST) */
    warm: { hold: 300, air: 240 },
    /* the hold's engine turning at its idle when the run before begins (EST: a warm O-360's) */
    idleRpm: 700,
    /* the trim on its own forces while it is held (false: the trim solver's first guess alone, for the checks) */
    trimHeld: true,
  }, AS.lesson || {});
  /* the minutes before, run: on the ground the body stepped on its wheels, its brakes on; in the air held in its own wind
     tunnel (wings.ts tunnel: its forces as it meets the air, its states carried on, the body not moved), and while it is
     held it is trimmed on its own forces, as a pilot settles an aeroplane onto a speed and a path: the pitch nudged until
     its lift holds its weight off the path, the trim wheel until the moments balance, the throttle until it neither
     gains nor loses speed along the path, and the speed until its own airspeed indicator reads the lesson's (the
     handbook's speeds are indicated). The first two thirds trim, the gains easing to nothing by their end; the last
     third runs with the hands still, so the engine and instruments settle on what the trim left. */
  function warm(sim     , rec     , secs        , held         , ias         )      {
    const WG = root.CinderWings, PLs = root.CinderPlanes, IM = root.CinderPlaneInstruments, AIR = root.CinderAir, b = rec.b, CH = WG.CH;
    const h = held ? 1 / 120 : 1 / 30, n = Math.round(secs / h), every = held ? 4 : 1;
    if (IM && !rec.ins) IM.make(sim, rec);
    const t0 = sim.time || 0, C9 = new Float64Array(9), Wv = { x: 0, y: 0, z: 0 }, G = 9.80665, hand = rec.hands;
    const wn0 = () => { AIR.wind(sim, b.e, -b.n, -b.d, t0, Wv); return [-Wv.y, Wv.x, -Wv.z]; };
    const trimEnd = Math.round(n * 2 / 3);
    for (let i = 0; i < n; i++) {
      rec.world.t = t0;
      const c = PLs.commandsOf(rec, sim, h);
      /* (the carburettor kept clear meanwhile: this is a settling run, not the weather's history, and the trim would
         otherwise open the throttle against ice growing in it; from the lesson's first second the ice grows or melts in
         the day's own air, planes-engine.ts) */
      if (rec.eng) rec.eng.ice = 0;
      if (!held) WG.step(b, rec.world, h);
      else {
        for (const k in CH) { const v = c[k]; if (typeof v === 'number' && Number.isFinite(v)) b.cmd[CH[k]] = v; }
        const Wr = WG.tunnel(b, rec.world, h);
        /* (its airspeed and the air's angles as the step reckons them, wings.ts observe: the tunnel leaves them, and the
           instruments read them) */
        const cx = WG.look(b, rec.world, b.t);
        let au = cx.u, av = cx.v, aw = cx.w;
        if (!cx.still) { const wb = cx.wind(0, 0, 0); au -= wb[0]; av -= wb[1]; aw -= wb[2]; }
        b.tas = Math.sqrt(au * au + av * av + aw * aw); b.alpha = Math.atan2(aw, au); b.beta = Math.atan2(av, Math.sqrt(au * au + aw * aw));
        b.rho = cx.rho; b.mach = b.tas / cx.a; b.hASL = cx.hASL;
        if (i < trimEnd && AS.lesson.trimHeld !== false) {
          const ease = 1 - i / trimEnd, m = b.m;
          /* the force on it in the earth's axes, its weight added; the air's way past it (its velocity less the wind) */
          WG.dcm(b, C9);
          const Fn = C9[0] * Wr.fx + C9[1] * Wr.fy + C9[2] * Wr.fz, Fe = C9[3] * Wr.fx + C9[4] * Wr.fy + C9[5] * Wr.fz, Fd = C9[6] * Wr.fx + C9[7] * Wr.fy + C9[8] * Wr.fz + m * G;
          const w = wn0(), an = b.vn - w[0], ae = b.ve - w[1], ad = b.vd - w[2], V = Math.hypot(an, ae, ad) || 1, en = an / V, ee = ae / V, ed = ad / V;
          const along = Fn * en + Fe * ee + Fd * ed;
          /* (up square to the path, in its vertical plane) */
          const ul = Math.hypot(ed * en, ed * ee, ed * ed - 1) || 1, un = ed * en / ul, ue = ed * ee / ul, ud = (ed * ed - 1) / ul;
          const lift = Fn * un + Fe * ue + Fd * ud, q = 0.5 * (b.rho || 1.2) * V * V, S = b.af.S || 16;
          /* (the slopes a light aeroplane has, EST: lift 5 a radian of attack on its wing, the elevator's moment a fifth of
             the wing's area at four metres; under-estimated, so each nudge falls short and none overshoots) */
          const E = WG.eulerOf(b), dth = -lift / (q * S * 5) * 0.05 * ease;
          WG.quat(E.psi, E.theta + Math.max(-0.002, Math.min(0.002, dth)), E.phi, b);
          hand.trim += Math.max(-0.0005, Math.min(0.0005, -Wr.my / (q * S * 0.2 * 4 * 4) * 0.05 * ease));
          hand.throttle = Math.max(0, Math.min(1, hand.throttle - along / (m * G) * 0.5 * h * ease));
          /* (the speed: its own indicator's reading, the air's way scaled toward the lesson's) */
          if (ias && rec.ins && rec.ins.asi > 10 && i > 240 && i % every === 0) {
            const k = 1 + Math.max(-0.002, Math.min(0.002, (ias * 0.514444 - rec.ins.asi) / (ias * 0.514444) * 0.02 * ease));
            b.vn = w[0] + an * k; b.ve = w[1] + ae * k; b.vd = w[2] + ad * k;
          }
        }
      }
      if (IM && i % every === 0) IM.read(sim, rec, h * every);
    }
    b.t = 0; rec.peakN = 0;
    WG.write(b, rec.p); PLs.fieldsOf(sim, rec);
    return rec.ins ? { asi: rec.ins.asi } : null;
  }
  /* the throttle lever whose charge is c: halved along its travel, the engine's own mapping asked each time */
  function lever(sim     , rec     , c        )       {
    const PLs = root.CinderPlanes;
    let lo = 0, hi = 1;
    for (let i = 0; i < 18; i++) { const mid = (lo + hi) / 2; rec.hands.throttle = mid; if (PLs.commandsOf(rec, sim, 0).throttle < c) lo = mid; else hi = mid; }
    rec.hands.throttle = (lo + hi) / 2;
  }
  /* the elevator and the charge it balances on at true airspeed V (m/s) on path gamma (rad), flaps (rad) and gear as set,
     loaded as `load` is, in the battle's own air at height z */
  function trimFor(sim     , mark        , load     , V        , gamma        , flap        , gear        , z        )      {
    const WG = root.CinderWings, AIR = root.CinderAir, C = root.CinderC172, datum = AIR.datumOf(sim);
    const air = (hA        , t        , o     ) => AIR.airOf(sim, hA - datum, o);
    const set = (b     ) => { if (C && mark.indexOf('c172') === 0) C.loadout(b, load); };
    let lo = 0, hi = 1, best      = null;
    for (let i = 0; i < 14; i++) {
      const mid = (lo + hi) / 2, r = WG.trim(mark, { h: datum + z, V, ctl: { throttle: mid, flap, gear }, set, air });
      if (!(r.gamma === r.gamma)) { lo = mid; continue; }
      if (r.gamma < gamma) lo = mid; else hi = mid;
      best = Object.assign({ thr: mid }, r);
    }
    return best;
  }
  /* the aeroplane made again where it flies (o: x, y, z its centre of gravity; track, gamma rad; ias kt; flap deg; gear;
     carb; load), as airrace.ts makes its racers, trimmed and run warm */
  function airStart(sim     , rec     , o     )      {
    const WG = root.CinderWings, AIR = root.CinderAir, PLs = root.CinderPlanes, C = root.CinderC172, IM = root.CinderPlaneInstruments;
    const air = AIR.airOf(sim, o.z), V = o.ias * 0.514444 / Math.sqrt(air.rho / 1.225);
    const tr = trimFor(sim, rec.mark, o.load, V, o.gamma, o.flap * DEG, o.gear, o.z);
    if (!tr) return null;
    const Wv = AIR.wind(sim, o.x, o.y, o.z, sim.time || 0, { x: 0, y: 0, z: 0 });
    /* (the track's way t and its left (t.y, -t.x)... the battle's frame is x east, y south: the wind's part square to the
       track, toward (-t.y, t.x), is taken off by a heading turned the other way) */
    const cg = Math.cos(o.gamma), tx = Math.cos(o.track), ty = Math.sin(o.track), cross = -Wv.x * ty + Wv.y * tx;
    const psi = o.track - Math.asin(Math.max(-0.6, Math.min(0.6, cross / (V * cg))));
    const vx = V * cg * Math.cos(psi) + Wv.x, vy = V * cg * Math.sin(psi) + Wv.y, vz = V * Math.sin(o.gamma) + (Wv.z || 0);
    const b = WG.body(rec.mark, { x: o.x, y: o.y, z: o.z, angle: psi, pitch: tr.theta, roll: 0, vx, vy, vz });
    if (C && rec.mark.indexOf('c172') === 0) C.loadout(b, o.load);
    const CH = WG.CH;
    b.ctl[CH.gear] = b.cmd[CH.gear] = o.gear; b.ctl[CH.flap] = b.cmd[CH.flap] = o.flap * DEG; b.ctl[CH.valve] = b.cmd[CH.valve] = 1;
    b.ctl[CH.wheelbrake] = b.cmd[CH.wheelbrake] = 0;
    b.ctl[CH.elevator] = b.cmd[CH.elevator] = tr.de; b.ctl[CH.throttle] = b.cmd[CH.throttle] = tr.thr;
    for (const Pt of b.af.parts) for (const e of Pt.fx) if (e.def.name === 'propeller') b.s[e.off] = -1;
    rec.b = b; rec.hard = root.CinderWingsFly ? root.CinderWingsFly.hardPoints(b.af) : rec.hard; rec.state = 'flying';
    rec.parkHeld = [0, 0];
    Object.assign(rec.hands, { pitch: 0, roll: 0, yaw: 0, gear: o.gear, flap: o.flap / 30, trim: tr.de, brake: 0, brakeL: 0, brakeR: 0, park: 0,
      key: 3, mags: 1, master: 1, mix: 1, prop: 1, carb: o.carb ? 1 : 0, fuel: 3, avionics: 1, beacon: 1, cowl: 0 });
    lever(sim, rec, tr.thr);
    WG.write(b, rec.p); PLs.fieldsOf(sim, rec);
    const w0 = warm(sim, rec, AS.lesson.warm.air, true, o.ias);
    if (IM && IM.setDG) IM.setDG(rec);
    const Ef = WG.eulerOf(rec.b), track = Math.atan2(rec.p.vy, rec.p.vx);
    return { de: tr.de, trim: rec.hands.trim, thr: tr.thr, lever: rec.hands.throttle, theta: tr.theta, pitch: Ef.theta, V, tas: rec.b.tas, asi: w0 ? w0.asi : null, psi: Ef.psi, crab: wrapPI(rec.p.angle - track), wind: { x: Wv.x, y: Wv.y } };
  }
  function lessonStart(sim     , rec     , u     , start        , spec     )       {
    const Fd = sim.airstrip, a = Fd.active, L = AS.lesson, PPm = root.CinderPlanePilot ? root.CinderPlanePilot.model.fly : { offset: 1300, height: 1000 * FT };
    const kg = manKg(sim, u), load = loadOf(sim, rec, kg, spec.gal != null ? spec.gal : 40);
    /* the pilot in his seat, his weight in it */
    u.alive = false; u.editorRemoved = true; u.planeSeated = rec.id; u.path = []; u.goal = null; u.intent = 'Flying ' + rec.id;
    rec.seats[0] = u.id;
    if (SIM.menMoved) SIM.menMoved();
    sim.airstripCrew = { rec: rec.id, unit: u.id, phase: 'seated', k: 0, wait: 0 };
    const C = root.CinderC172;
    const night = luxOf(sim) < AS.lights.dusk, dark = luxOf(sim) < AS.lights.dark, h = rec.hands;
    let what = '', made      = null;
    if (start === 'cold' || start === 'hold') {
      if (C && C.loadout) C.loadout(rec.b, load);
      if (start === 'hold') {
        /* (run as the taxi out ran it: the engine at its idle, the brakes on, the cowl flaps open) */
        Object.assign(h, { key: 3, mags: 1, master: 1, mix: 1, prop: 1, carb: 0, fuel: 3, avionics: 1, beacon: 1, throttle: 0.06, brake: 1, cowl: 1 });
        if (night) Object.assign(h, { nav: 1, taxi: 1 });
        /* (turning at its idle, its blades on the fine stop: a propeller left to settle on the ground found no balance at
           the idle's power and stopped) */
        for (const Pt of rec.b.af.parts) for (const e of Pt.fx) if (e.def.name === 'propeller') { rec.b.s[e.off] = L.idleRpm * Math.PI / 30; rec.b.s[e.off + 1] = e.fig.fine; }
        warm(sim, rec, L.warm.hold, false);
      }
      startFlying(sim, rec, u);
      if (start === 'hold') { const st = rec.pilot; st.phase = 'runup'; st.since = sim.time || 0; st.gleg = 0; }
      what = start === 'cold' ? 'cold and dark on the ramp' : 'at the hold for runway ' + nameOf(-a.s) + ', its engine warm';
    } else {
      const ux = (a.B.x - a.A.x) / Fd.len, uy = (a.B.y - a.A.y) / Fd.len, nL = { x: uy, y: -ux };
      let o     ;
      if (start === 'circuit') {
        const m = { x: (a.A.x + a.B.x) / 2 + nL.x * PPm.offset, y: (a.A.y + a.B.y) / 2 + nL.y * PPm.offset };
        o = { x: m.x, y: m.y, z: a.z + PPm.height, track: Math.atan2(-uy, -ux), gamma: 0, ias: L.circuit.ias, flap: 0, gear: 0, carb: 0, load };
      } else {
        const E = Fd.ends.find((e     ) => e.end === -a.s), Pp = Fd.papi.find((q     ) => q.end === E.name), gp = Pp.gp * DEG;
        const mg = L.final.margin, inside = (q     ) => q.x > mg && q.y > mg && q.x < sim.map.w - mg && q.y < sim.map.h - mg;
        let D = L.final.out;
        while (D > 600 && !inside(Fd.at(Pp.s + E.end * D, 0))) D -= 50;
        const q0 = Fd.at(Pp.s + E.end * D, 0);
        /* (the centre of gravity on the path: the eye 0.8 m over it is 0.02 deg off it two kilometres out) */
        o = { x: q0.x, y: q0.y, z: Fd.zAt(Pp.s) + AS.lights.papiH + D * Math.tan(gp), track: Math.atan2(E.inward.y, E.inward.x), gamma: -gp, ias: L.final.ias, flap: L.final.flap, gear: 1, carb: 1, load, D };
      }
      if (night) Object.assign(h, { nav: 1, strobe: 1, land: start === 'final' ? 1 : 0 });
      made = airStart(sim, rec, o);
      startFlying(sim, rec, u);
      const st = rec.pilot; st.phase = 'circuit'; st.since = sim.time || 0; st.leg = start === 'circuit' ? 2 : 4;
      if (start === 'final') {
        /* (his final from where he is: the base leg's end moved out to him, if he is beyond it) */
        const F = rec.field, c4 = F.circuit[4], dA = (q     ) => -((q.x - a.A.x) * ux + (q.y - a.A.y) * uy);
        if (dA(o) > dA(c4)) { F.circuit[4] = { x: o.x, y: o.y }; F.circuit[3] = { x: o.x + nL.x * PPm.offset, y: o.y + nL.y * PPm.offset }; }
      }
      what = start === 'circuit' ? 'on the downwind leg for ' + nameOf(-a.s) + ', ' + Math.round(PPm.height / FT) + ' ft over the field at ' + L.circuit.ias + ' KIAS'
        : 'on final for ' + nameOf(-a.s) + ', ' + (o.D / 1852).toFixed(1) + ' nm out on its PAPI\'s ' + (Fd.papi.find((q     ) => q.end === nameOf(-a.s)).gp).toFixed(1) + ' deg at ' + L.final.ias + ' KIAS, full flap';
    }
    /* by night the field lit, as its pilot would have keyed it on before taxiing; the panel's flood on */
    if (night && start !== 'cold') { const Lt = litOf(Fd); Lt.level = 3; Lt.until = (sim.time || 0) + AS.lights.hold; }
    if (dark && start !== 'cold') h.panelLt = 0.6;
    Fd.lesson = { start, made, t: sim.time || 0, what: rec.id + ' ' + what };
    if (sim.log) sim.log('THE FIELD', 'Runway ' + nameOf(-a.s) + ' in use. A lesson: ' + rec.id + ' ' + what + (made ? ' (trimmed: elevator ' + (made.de / DEG).toFixed(1) + ' deg, crab ' + (made.crab / DEG).toFixed(1) + ' deg)' : '') + (u.person && u.person.name ? ', ' + u.person.name + ' in the left seat.' : '.'));
  }

  /* the walk out and the climb in: the points round the aeroplane (m, its own axes from its datum: forward, right) that
     he stops at to look, then its left door */
  const ROUND = [[2.4, 0], [-1.3, -6.0], [-7.6, 0], [-1.3, 6.0], [-1.25, -1.15]];
  function crewStep(sim     )       {
    const C = sim.airstripCrew;
    if (!C || C.phase === 'seated' || C.unit == null) return;
    const u = sim.unitById ? sim.unitById(C.unit) : null, rec = (sim.planes || []).find((r     ) => r.id === C.rec);
    if (!u || !rec) return;
    if (!u.alive || u.dead || u.incapacitated) { C.phase = 'seated'; return; }
    const pt = ROUND[C.k], c = Math.cos(rec.p.angle), s = Math.sin(rec.p.angle);
    /* (the aeroplane's own x forward, its right (sin a, -cos a) turned round: the battle's right of a heading a is
       (-sin a, cos a)) */
    const gx = rec.p.x + c * pt[0] - s * pt[1], gy = rec.p.y + s * pt[0] + c * pt[1], d = Math.hypot(u.x - gx, u.y - gy);
    /* (his own man, not a soldier's: the battle's soldier AI would take him to cover; autoplay's switch-on clears the
       flag on every man of the side, so it is set again each look) */
    u.manual = true; u.roe = 'hold'; u.posture = 'stand'; u.stanceOrder = 'stand';
    if (C.wait > 0) { C.wait -= 0.25; return; }
    if (d > 1.4) {
      if (sim.time >= (C.again || 0)) {
        C.again = sim.time + 2;
        const g = sim.standable ? sim.standable({ x: gx, y: gy }) : { x: gx, y: gy };
        if (sim.assignTactical) sim.assignTactical(u, g, C.k < ROUND.length - 1 ? 'Round ' + rec.id + ' before flight' : 'To ' + rec.id + ': in at the left door');
        else { u.goal = g; u.path = sim.pathTo ? sim.pathTo(u, g) : []; }
        u.paceOrder = 'walk';
      }
      return;
    }
    if (C.k < ROUND.length - 1) { C.k++; C.wait = 4; return; }
    /* in at the door (EST: a door, a step and the belts, eight seconds), then seated, his weight in the left seat */
    if (!C.climbAt) { C.climbAt = sim.time + 8; u.path = []; u.goal = null; u.intent = 'Climbing into ' + rec.id; return; }
    if (sim.time < C.climbAt) return;
    u.alive = false; u.editorRemoved = true; u.planeSeated = rec.id; u.path = []; u.goal = null; u.intent = 'Flying ' + rec.id;
    rec.seats[0] = u.id;
    const Cc = root.CinderC172, kg = manKg(sim, u);
    if (Cc && Cc.loadout) { const gal = (rec.p.fuel || 0) / Cc.KGAL; Cc.loadout(rec.b, loadOf(sim, rec, kg, gal)); }
    if (SIM.menMoved) SIM.menMoved();
    C.phase = 'seated';
    startFlying(sim, rec, u);
  }

  /* ---- (Lessons) the field's book of its landings: what the battle measured as the wheels met the ground ----
     Every aeroplane on the field keeps a trail (twenty times a second for its last three minutes: where it was, its
     attitude, its indicated airspeed, its sink, its wheels' height, its gear, flaps and throttle), and a landing is booked
     when its wheels bear after more than five seconds in the air: on which runway (the end it rolls in from), how far past
     that end's landing threshold (a displaced one's, 04's) and how far left or right of the centre line, as its pilot sees
     them; its sink and its airspeed as the wheels met (the instant before: the step that bore had already begun to stop
     it), its speed over the ground, its crab (the nose's way against the track's) and the track's against the runway, its
     bank and pitch, which wheels met first and how fast each tyre's patch was sliding sideways, whether the stall warning
     was sounding. From the trail: its height over the threshold, where the wheels passed 50 ft (so the air distance from
     there), and at 500 and 200 ft over the field its speed, sink, offset and its eye's angle over that end's PAPI. Then its
     roll: bounces (back in the air more than 0.3 s) and how high, the hardest load on the legs in its first two seconds, the
     most it wandered off the centre line, whether it left the pavement; booked as stopped (under 5 kt), off again (in the
     air eight seconds: a touch-and-go, or a bounce gone round), or crashed. A crash in the air is booked too. */
  AS.book = Object.assign({ hz: 20, keep: 180, airborne: 5, bounce: 0.3, again: 8, stop: 5 * 0.514444, firstS: 2 }, AS.book || {});
  const TR_N = 16;
  function trailOf(rec     )      {
    const n = AS.book.hz * AS.book.keep;
    return rec.trail || (rec.trail = { a: new Float32Array(n * TR_N), cap: n, i: 0, n: 0, last: -1e9, t0: 0 });
  }
  /* the trail's k-th sample back from the newest (0 the newest), as a view of its fields */
  function sampleOf(T     , k        )      {
    if (k < 0 || k >= T.n) return null;
    const j = ((T.i - 1 - k) % T.cap + T.cap) % T.cap, o = j * TR_N, A = T.a;
    return { t: T.t0 + A[o], x: A[o + 1], y: A[o + 2], z: A[o + 3], angle: A[o + 4], pitch: A[o + 5], roll: A[o + 6], ias: A[o + 7], vz: A[o + 8], wh: A[o + 9], gear: A[o + 10], flap: A[o + 11], thr: A[o + 12], on: A[o + 13], rpm: A[o + 14], warn: A[o + 15] };
  }
  /* how high the lowest main tyre stands over the ground under it (m), its leg out: as the wheel effect finds it */
  const CMb = new Float64Array(9);
  function wheelsOver(sim     , rec     )         {
    const WG = root.CinderWings, AIR = root.CinderAir, b = rec.b;
    WG.dcm(b, CMb);
    let lo = Infinity;
    for (const Pt of b.af.parts) for (const e of Pt.fx) if (e.def.name === 'wheel' && /^main/.test(Pt.id)) {
      const rx = Pt.at[0] - b.cgx, ry = Pt.at[1] - b.cgy, rz = Pt.at[2] - b.cgz + e.fig.L;
      const nn = b.n + CMb[0] * rx + CMb[1] * ry + CMb[2] * rz, ee = b.e + CMb[3] * rx + CMb[4] * ry + CMb[5] * rz, dd = b.d + CMb[6] * rx + CMb[7] * ry + CMb[8] * rz;
      lo = Math.min(lo, -dd - AIR.groundAt(sim, ee, -nn));
    }
    return lo;
  }
  const wrapPI = (x        ) => Math.atan2(Math.sin(x), Math.cos(x));
  const iasKt = (rec     ) => (rec.ins ? rec.ins.asi : rec.p.ias) / 0.514444;
  function bookStep(sim     , dt        )       {
    const Fd = sim.airstrip, t = sim.time || 0, B = AS.book, WG = root.CinderWings;
    for (const rec of sim.planes) {
      if (rec.gone || !rec.b) continue;
      const p = rec.p, b = rec.b, T = trailOf(rec), wh = wheelsOver(sim, rec);
      if (t - T.last >= 1 / B.hz - 1e-6) {
        if (!T.n) T.t0 = t;
        const o = T.i * TR_N, A = T.a, E = WG.eulerOf(b);
        A[o] = t - T.t0; A[o + 1] = p.x; A[o + 2] = p.y; A[o + 3] = p.z; A[o + 4] = p.angle; A[o + 5] = E.theta; A[o + 6] = E.phi; A[o + 7] = iasKt(rec);
        A[o + 8] = p.vz; A[o + 9] = wh; A[o + 10] = b.ctl[WG.CH.gear]; A[o + 11] = b.ctl[WG.CH.flap] / DEG; A[o + 12] = rec.hands.throttle; A[o + 13] = p.onGround ? 1 : 0;
        A[o + 14] = p.rpm || 0; A[o + 15] = rec.eng && rec.eng.stall ? 1 : 0;
        T.i = (T.i + 1) % T.cap; T.n = Math.min(T.cap, T.n + 1); T.last = t;
      }
      const Lg = rec.landing || (rec.landing = { air: 0, cur: null, prev: null });
      const cur = Lg.cur && !Lg.cur.done ? Lg.cur : null;
      if (rec.crashed) {
        if (cur) finish(sim, Fd, rec, cur, 'crashed');
        else if (!Lg.crashBooked && Lg.air > B.airborne) { Lg.crashBooked = true; const c = { id: rec.id, t, kind: 'crash', why: rec.crashed, x: p.x, y: p.y, done: true, how: 'crashed' }; Fd.landings.push(c); rec.book.push({ t, what: 'landing', how: 'crashed', why: rec.crashed }); }
        continue;
      }
      if (!p.onGround) {
        Lg.air += dt;
        Lg.prev = { x: p.x, y: p.y, z: p.z, vx: p.vx, vy: p.vy, vz: p.vz, angle: p.angle, ias: iasKt(rec), wh, t };
        if (cur) {
          cur.up = (cur.up || 0) + dt;
          if (cur.up > B.bounce && !cur.inAir) { cur.inAir = true; cur.bounces++; cur.bounceUp = 0; }
          if (cur.inAir) cur.bounceUp = Math.max(cur.bounceUp, wh);
          if (cur.up > B.again) finish(sim, Fd, rec, cur, 'off again');
        }
        continue;
      }
      if (Lg.air > B.airborne && !cur) Lg.cur = touchdown(sim, Fd, rec, Lg.prev || { x: p.x, y: p.y, z: p.z, vx: p.vx, vy: p.vy, vz: p.vz, angle: p.angle, ias: iasKt(rec), wh, t });
      else if (cur) {
        if (cur.inAir) { cur.inAir = false; cur.bounceMax = Math.max(cur.bounceMax || 0, cur.bounceUp || 0); }
        cur.up = 0;
        const rel = { x: p.x - Fd.cx, y: p.y - Fd.cy }, E = cur.E, lft = { x: E.inward.y, y: -E.inward.x };
        const off = rel.x * lft.x + rel.y * lft.y, s = rel.x * Fd.u.x + rel.y * Fd.u.y, o = rel.x * Fd.n.x + rel.y * Fd.n.y;
        if (Math.abs(off) > Math.abs(cur.wander)) cur.wander = off;
        if (Math.abs(o) > Fd.w / 2 || Math.abs(s) > Fd.half) cur.offPaved = true;
        if (t - cur.t < B.firstS) cur.peakG = Math.max(cur.peakG, b.gN / (b.m * 9.80665));
        if (Math.hypot(p.vx, p.vy) < B.stop) finish(sim, Fd, rec, cur, 'stopped');
      }
      Lg.air = 0;
    }
  }
  function touchdown(sim     , Fd     , rec     , q     )      {
    const p = rec.p, b = rec.b, WG = root.CinderWings, t = sim.time || 0;
    /* the runway it lands on: the end it rolls in from, by its way along the runway */
    const al = q.vx * Fd.u.x + q.vy * Fd.u.y, E = Fd.ends.find((e     ) => e.end === (al > 0 ? -1 : 1));
    const rel = { x: p.x - Fd.cx, y: p.y - Fd.cy }, s = rel.x * Fd.u.x + rel.y * Fd.u.y, o = rel.x * Fd.n.x + rel.y * Fd.n.y;
    const lft = { x: E.inward.y, y: -E.inward.x }, past = (s - E.thr) * -E.end, off = rel.x * lft.x + rel.y * lft.y;
    const track = Math.atan2(q.vy, q.vx), rwy = Math.atan2(E.inward.y, E.inward.x), Eu = WG.eulerOf(b);
    /* which wheels bear, and each tyre's patch sliding across its way (m/s) */
    const first           = [], side                         = {};
    for (const Pt of b.af.parts) for (const e of Pt.fx) if (e.def.name === 'wheel' && b.s[e.off + 2] > 0) { first.push(Pt.id); side[Pt.id] = +b.s[e.off + 4].toFixed(2); }
    const c      = {
      id: rec.id, t, kind: 'landing', end: E.name, E, past, off, onRunway: Math.abs(o) <= Fd.w / 2 && Math.abs(s) <= Fd.half,
      sink: -q.vz, ias: q.ias, gs: Math.hypot(q.vx, q.vy) / 0.514444, crab: wrapPI(q.angle - track) / DEG, trackOff: wrapPI(track - rwy) / DEG,
      bank: Eu.phi / DEG, pitch: Eu.theta / DEG, first, side, warn: !!(rec.eng && rec.eng.stall), flap: b.ctl[WG.CH.flap] / DEG, gear: b.ctl[WG.CH.gear],
      bounces: 0, bounceMax: 0, peakG: b.gN / (b.m * 9.80665), wander: off, offPaved: !(Math.abs(o) <= Fd.w / 2 && Math.abs(s) <= Fd.half), x: p.x, y: p.y, done: false,
    };
    /* from the trail: over the threshold, at 50 ft, at 500 and 200 ft over the field */
    const T = trailOf(rec), Pp = Fd.papi.find((r     ) => r.end === E.name), zF = Fd.zAt(E.thr);
    const pastOf = (S     ) => (((S.x - Fd.cx) * Fd.u.x + (S.y - Fd.cy) * Fd.u.y) - E.thr) * -E.end;
    const papiAt = (S     ) => { if (!Pp) return null; const U = Pp.units, ux = (U[0].x + U[1].x) / 2, uy = (U[0].y + U[1].y) / 2; return Math.atan2(S.z - (Fd.zAt(Pp.s) + AS.lights.papiH), Math.hypot(S.x - ux, S.y - uy)) / DEG; };
    const gates                         = { at500: 500 * FT, at200: 200 * FT };
    for (let k = 1; k < T.n; k++) {
      const A0 = sampleOf(T, k), A1 = sampleOf(T, k - 1);
      if (!A0 || !A1 || t - A0.t > 150) break;
      const p0 = pastOf(A0), p1 = pastOf(A1);
      if (c.tch == null && p0 < 0 && p1 >= 0) c.tch = (A0.wh + (A1.wh - A0.wh) * (-p0) / (p1 - p0 || 1)) / FT;
      if (c.from50 == null && A0.wh >= 50 * FT && A1.wh < 50 * FT) c.from50 = past - (p0 + (p1 - p0) * (A0.wh - 50 * FT) / (A0.wh - A1.wh || 1));
      for (const g in gates) {
        const h0 = A0.z - zF, h1 = A1.z - zF;
        if (c[g] == null && h0 >= gates[g] && h1 < gates[g]) c[g] = { ias: +A1.ias.toFixed(1), fpm: Math.round(-A1.vz / 0.00508), off: +(((A1.x - Fd.cx) * lft.x + (A1.y - Fd.cy) * lft.y)).toFixed(1), papi: papiAt(A1), gp: Pp ? Pp.gp : null, past: +pastOf(A1).toFixed(0) };
      }
    }
    Fd.landings.push(c);
    return c;
  }
  function finish(sim     , Fd     , rec     , c     , how        )       {
    const p = rec.p, rel = { x: p.x - Fd.cx, y: p.y - Fd.cy }, s = rel.x * Fd.u.x + rel.y * Fd.u.y;
    /* (off again: its last time off the ground was the going, not a bounce) */
    if (how === 'off again' && c.inAir && c.bounces > 0) c.bounces--;
    c.done = true; c.how = how; c.tEnd = sim.time || 0;
    c.roll = how === 'stopped' ? (s - (((c.x - Fd.cx) * Fd.u.x + (c.y - Fd.cy) * Fd.u.y))) * -c.E.end : null;
    if (how === 'crashed') c.why = rec.crashed;
    const r1 = (v        ) => Math.round(v * 10) / 10;
    const summary = { t: c.t, what: 'landing', how, end: c.end, past: Math.round(c.past), off: r1(c.off), fpm: Math.round(c.sink / 0.00508), ias: r1(c.ias), crab: r1(c.crab), bounces: c.bounces, roll: c.roll != null ? Math.round(c.roll) : null };
    rec.book.push(summary);
    if (sim.log) sim.log('THE FIELD', rec.id + ' down on ' + c.end + ' ' + Math.round(c.past) + ' m past its threshold, ' + Math.abs(r1(c.off)) + ' m ' + (c.off >= 0 ? 'left' : 'right') + ' of the centre line, ' + summary.fpm + ' ft a minute at ' + Math.round(c.ias) + ' KIAS' + (c.bounces ? ', ' + c.bounces + ' bounce' + (c.bounces > 1 ? 's' : '') : '') + '; ' + (how === 'stopped' ? 'stopped in ' + summary.roll + ' m.' : how === 'off again' ? 'off again.' : 'crashed: ' + rec.crashed + '.'));
  }
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'airstrip.book', reads: ['planes', 'planes.ins'], writes: ['airstrip.book'], phase: 'end', after: ['planes.fly'],
    when: (sim     ) => !!(sim.airstrip && sim.airstrip.landings && sim.planes && sim.planes.length),
    run(sim     , dt        ) { bookStep(sim, dt); },
  });

  const setupBefore = P.setup;
  P.setup = function (         )      {
    const r = setupBefore.apply(this, arguments);
    this.airstrip = null;
    const spec = AS.on === true && S.settings && S.settings.c172;
    if (spec && LAID && this.planePark) {
      this.airstrip = Object.assign({}, LAID);
      fieldOn(this, typeof spec === 'object' ? spec : {});
    }
    return r;
  };
  const logBefore = P.log;
  if (logBefore) P.log = function (           title     )      { if (this.airstrip && AS.quiet && AS.quiet.test(String(title))) return; return logBefore.apply(this, arguments); };
  /* nobody wins a flight, nor breaks off from one */
  const resolveBefore = P.resolveObjectives;
  if (resolveBefore) P.resolveObjectives = function (         )      { if (this.airstrip) return; return resolveBefore.apply(this, arguments); };
  const breakBefore = P.checkBreakOff;
  if (breakBefore) P.checkBreakOff = function (         )      { if (this.airstrip) return; return breakBefore.apply(this, arguments); };
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'airstrip.crew', reads: ['planes', 'planes.crew'], writes: ['planes.crew'], phase: 'end', every: 0.25, after: ['planes.fly'],
    when: (sim     ) => !!(sim.airstripCrew && sim.airstripCrew.phase !== 'seated'),
    run(sim     ) { crewStep(sim); },
  });

  /* The operation's settings: a window of the country four kilometres a side with the field in it. (I69 placed, 7.168) It
     asks to be placed: atlas-place.ts stands it at I69 on the planet on a day of the setup's month, weather and light, so
     it has the world's date, the sky's own air and the satellites over Ohio; its ground stays the window's own. A caller
     may still hand it a record of its own (settings.atlas). spec: { gal, circuits, start, load: { right, rear, bagA, bagB }
     (bags in lb) } */
  S.c172Settings = function (spec      )      {
    return { mode: 'skirmish', scenario: 'none', compactLayout: '', mapSize: 4000, squads: 1, armour: 'none', transport: 'none', fireSupport: 'none', drones: 0,
      atlas: 'shape', c172: Object.assign({ gal: 40 }, spec || {}) };
  };
  S.airstrip = { model: AS, siteOf, onField, paint, figures, furniture, lightsStep, nameOf, papiWhite, trailOf, sampleOf, wheelsOver, lessonStart, airStart, warm, paintPieces, loadOf, sheetOf, loadAboard };
})(typeof globalThis !== 'undefined' ? globalThis : this);
