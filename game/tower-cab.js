/* GENERATED from src/tower-cab.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* tower-cab.ts (The cab 7.25): the control tower's twelve screens, and the player's hands in the cab.

   The tower (src/airbase.ts, 7.23) had its controllers and nothing for them to look at: a glazed room with men stood
   in it. These are their instruments, hung where the cab's plan puts them (src/airbase-tower.ts, S.airbaseModel.cab):

     THE CAB            six on the console under the north glass, two to a position, and two hung from the roof beams
                          radar       local, left        the tower's radar repeater, 10 nm
                          runway      local, right       the wind, the runway's state, the cables, the lights
                          surface     ground, left       the surface movement display
                          strips      ground, right      the flight progress strips, as an electronic bay
                          programme   assistant, left    the day's programme and the net's log
                          field       assistant, right   fuel, bombs, bowsers, the crash crew, the day's counts
                          clock       overhead           the clock and the wind, large
                          status      overhead           the runway's state, large
     THE APPROACH ROOM  four on the two consoles at the tower's foot
                          approach    the approach radar, 25 nm        tracks   every airborne track, as a table
                          par         the precision approach radar     met      the day's wind

   One world. A screen is a drawing of sim.airbaseTowerData() and of nothing else: a strip is one of the day's
   sorties, the wind is the wind, and (since The umbrella, U1) a radar screen's blip is what the field's radars saw
   (src/radar.ts: their plots and tracks, their own sweep), not where the aircraft truly is. Where a real display keeps
   a memory of its own (a precision radar leaves a trail of its last paints) the screen keeps that memory, and what it
   remembers is still only what the battle had. Nothing is invented and nothing is random.

   How it is built. The command room's wall (src/ops-room.ts) is one canvas, uploaded whole as one texture four times
   a second. That was right for six screens of 512 pixels; these are twelve that a man leans in to read, at 2,048
   pixels a metre of glass, nearly nine million pixels together, and one upload of that would cost a frame every
   quarter second. So each screen has its own canvas and its own texture, and they are redrawn in turn, never more
   than one a frame (two while one is held large), each four times a second: the cost is spread evenly and the eye
   never feels it. Only the room the eye can see is redrawn; the rest keep their last picture. With no airfield open
   the module does nothing: no canvas, no shader, no timer.

   The player's hands (pov-control.js onUse): E at the stair's foot or head climbs or goes down; E at a screen leans
   in to it (the screen drawn large over the view, live), and E again or two metres' walk steps back.

   Page only. Presentation and input: nothing here is read by the battle. */
(function (root     ) {
  'use strict';
  if (typeof document === 'undefined') return;

                                      
                      

  const TAU = Math.PI * 2, DEG = Math.PI / 180;
  /* a nautical mile (m), feet in a metre, knots in a metre a second */
  const NM = 1852, FT = 3.28084, KT = 1.943844;

  const CAB = {
    on: true,            // a switch, for a test and for measuring what the screens cost (CinderTowerCab.model.on):
                         // false, and the module does what it does with no airfield open, which is nothing
    draw: 0.25,          // seconds between redraws of a screen
    density: 2048,       // pixels a metre of glass on a screen a man leans in to (1,024 across a 0.5 m display)
    densityFar: 1600,    // ...and on the two hung overhead, which are read from across the room
    bezel: 8,            // pixels of casing round the glass
    proud: 0.005,        // metres the picture stands in front of the plan's plane, so no casing drawn there fights it
    back: 0.012,         // metres behind the picture its back plate is, and how far it overlaps
    lip: 0.02,
    sweep: 4,            // (before The umbrella the radar screens' own sweep; now each radar turns in its own period, src/radar.ts)
    near: 1.6,           // metres: CinderTowerCab.nearest finds a screen's centre within this of a point
    reach: 2.5,          // metres from his eye a man can lean in from: where a man looking over a controller's shoulder
                         // stands. Measured in the cab: a pace behind the controller (1.0 m, clear of him) a standing
                         // eye is 2.3 m from the middle of a desk screen, which lies low and well back from upright; at
                         // 2.2 the hint came only to a man stood on the controller's heels
    gaze: 0.6,           // radians off his line of sight a screen may be and still be the one he means: about the
                         // middle half of what he sees. (It was 1.2, which is wider than the view: a man looking down at
                         // the desk from a pace too far back was offered the clock over his head.)
    gazeHead: 0.35,      // ...and at the stair's head, where E is the stair's unless he is looking straight at a screen
    away: 2,             // metres he walks before the screen he leant in to is put away
    eye: 1.6,            // metres his eye is above his floor when nothing better is known
    seeCab: 40,          // the cab's screens are redrawn with the eye this near (m) and this far above the ground (m)
    seeCabAbove: 8,
    seeBelow: 15,        // ...and the approach room's with the eye this near
    mapPx: 3,            // on the map: only when a desk screen covers this many pixels (below that it is a dot)
    stairDim: 0.96,      // how dark the view is on the stair: a concrete tube with a slit of glass every three metres.
                         // (Nearly black, and it has to be: the battle carries him from the stair's foot to its head in
                         // a straight line, which for two thirds of the climb lies outside the shaft, and at 0.85 the
                         // field could be made out round him as he rose through the air beside the tower.)
  };

  /* Dark glass and phosphor. A screen keeps to one or two of these, and red for what must not be missed. */
  const INK = {
    casing: '#020403', glass: '#040a09', strip: '#0a1614', rim: '#1c3531',
    green: '#5df28c', greenDim: '#2c8a52', greenFaint: '#16482b',
    amber: '#ffb648', amberDim: '#8f6a2c', red: '#ff5b49',
    white: '#e6f1ec', dim: '#7f968f', cyan: '#62d6e6', cyanDim: '#2f7f8b',
    blue: '#7ab8ff', buff: '#e6c98c',
  };
  const FACE = 'Consolas, "Lucida Console", "DejaVu Sans Mono", monospace';

  const clamp = (v        , a        , b        ) => Math.max(a, Math.min(b, v));
  const up = (s     )         => String(s == null ? '' : s).toUpperCase();
  const pad = (n        , w        )         => String(Math.max(0, Math.round(n))).padStart(w, '0');
  const day = (h        )         => ((h % 24) + 24) % 24;
  const hhmm = (h        )         => { const m = Math.floor(day(h) * 60 + 1e-6); return pad(Math.floor(m / 60), 2) + ':' + pad(m % 60, 2); };
  const hhmmss = (h        )         => { const s = Math.floor(day(h) * 3600 + 1e-6); return pad(Math.floor(s / 3600), 2) + ':' + pad(Math.floor(s / 60) % 60, 2) + ':' + pad(s % 60, 2); };
  const mmss = (t        )         => { const s = Math.max(0, Math.floor(t)); return pad(Math.floor(s / 60), 2) + ':' + pad(s % 60, 2); };
  const hits = (a     , b     , m        )          => a[0] < b[2] + m && a[2] > b[0] - m && a[1] < b[3] + m && a[3] > b[1] - m;
  const tail = (c        )         => String(c).split(' ').pop() || '';
  const model = ()      => (root.CinderSim && root.CinderSim.Simulation && root.CinderSim.Simulation.airbaseModel) || null;

  /* ---- writing on the glass ------------------------------------------------------------------------------------- */

  /* Every size here is the canvas's own pixels. A desk screen is 1,024 of them across half a metre; a man stood at
     his position sees that half metre about 330 pixels wide (1.4 m off, an ordinary field of view), so a letter 26
     high on the canvas is 8 or 9 on his screen: the least that reads. Nothing a controller must read at a glance is
     smaller than 26; a label he reads leaning in is 20 or more. */
  function ink(x     , size        , colour        , bold          , align                  )       {
    x.font = (bold ? 'bold ' : '') + size + 'px ' + FACE; x.fillStyle = colour; x.textAlign = align || 'left'; x.textBaseline = 'alphabetic';
  }
  function put(x     , s        , px        , py        , size        , colour        , bold          , align                  )       {
    ink(x, size, colour, bold, align); x.fillText(s, px, py);
  }
  /* A line that must fit a width: its size comes down until it does. */
  function fitPut(x     , s        , px        , py        , size        , colour        , maxW        , bold          , align                  )       {
    let z = size; ink(x, z, colour, bold, align);
    while (z > 14 && x.measureText(s).width > maxW) { z -= 2; ink(x, z, colour, bold, align); }
    x.fillText(s, px, py);
  }
  /* Words broken into at most `max` lines of `first` then `rest` letters; what will not go in ends in dots. */
  function wrap(s        , first        , rest        , max        )           {
    const words = String(s).split(/\s+/).filter(Boolean), out           = [];
    let cur = '';
    for (let i = 0; i < words.length; i++) {
      const cap = Math.max(4, out.length ? rest : first), next = cur ? cur + ' ' + words[i] : words[i];
      if (next.length <= cap) { cur = next; continue; }
      if (!cur) { cur = words[i].slice(0, cap); continue; }
      if (out.length === max - 1) { cur = cur.slice(0, cap - 3) + ' ..'; break; }
      out.push(cur); cur = words[i];
    }
    if (cur) out.push(cur);
    return out;
  }

  const TOP = 44;
  /* The title strip every screen has: what it is, and something small at its right. */
  function title(x     , w        , left        , right        , colour        )       {
    x.fillStyle = INK.strip; x.fillRect(0, 0, w, TOP);
    x.fillStyle = INK.rim; x.fillRect(0, TOP - 2, w, 2);
    put(x, left, 14, 31, 26, colour, true);
    if (right) put(x, right, w - 14, 31, 24, INK.dim, false, 'right');
  }
  const posOf = (D     , pos        )      => (D.positions || []).find((q     ) => q.pos === pos) || null;
  /* A console screen's strip says whose it is: the position, the man logged on at it, and a lamp that is lit while
     his voice is on the air (airbaseTowerData().positions). */
  function titlePos(x     , w        , left        , D     , pos        , colour        )       {
    title(x, w, left, '', colour);
    const P = posOf(D, pos), on = !!(P && P.talking), lw = 54;
    x.fillStyle = on ? INK.amber : INK.strip; x.fillRect(w - lw - 12, 8, lw, 27);
    x.strokeStyle = on ? INK.amber : INK.rim; x.lineWidth = 2; x.strokeRect(w - lw - 12, 8, lw, 27);
    put(x, 'TX', w - 12 - lw / 2, 29, 22, on ? '#1a1206' : INK.dim, true, 'center');
    if (P) put(x, up(P.label || P.pos) + (P.manned && P.name ? '  ' + up(P.name) : '  UNMANNED'), w - lw - 26, 31, 22, P.manned ? INK.dim : INK.amberDim, false, 'right');
  }
  /* A mark round the aircraft a controller's eyes are on (positions[].working). */
  function bracket(x     , px        , py        , r        , colour        )       {
    x.strokeStyle = colour; x.lineWidth = 2; x.beginPath();
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { x.moveTo(px + sx * r, py + sy * (r - 7)); x.lineTo(px + sx * r, py + sy * r); x.lineTo(px + sx * (r - 7), py + sy * r); }
    x.stroke();
  }

  /* ---- the two radars -------------------------------------------------------------------------------------------- */

  /* A radar as a controller knows one. North is up and the picture is centred on the runway's middle; the rings are
     labelled in nautical miles. Since The umbrella (U1) what is on the glass is the field's surveillance radar
     (src/radar.ts, airbaseTowerData().radar.asr) and nothing else: its trace turns where its aerial points, once in its
     own period; each plot it made is painted where it was measured and fades over a turn and a half, a plain echo as a
     dot and a transponder's reply as a short slash across the line to the radar, the way such displays draw them; and
     each of its tracks carries its symbol at its last plot, its trail of plots behind it, and its tag. The tag is two
     lines: the code the transponder answered (the callsign the tower gave it) or, for an echo with no reply, the
     track's number; the height above the field in hundreds of feet from the reply's pressure height (none from a plain
     echo: this radar measures no height) and the ground speed in tens of knots from the track (012 14: twelve hundred
     feet, a hundred and forty knots). A track that missed its last plot is coasting (its tag dim); what the radar does
     not see is not on the glass, low behind the hill, in the notch, below the beam or on the ground.

     The geometry: a place (x east, y south, metres) goes to the glass at
         px = cx + (x - mx) k,   py = cy + (y - my) k,   k = half the picture's width / (range x 1,852)
     and a bearing b (clockwise from north) is the screen direction (sin b, -cos b). */
  /* (`eyes`: the position of the cab whose man this display is, for the mark round the aircraft he is looking at.
     The approach room's men are not among the cab's positions, so their radar has no such mark: the local
     controller's on it would say an approach controller was watching what he may not be.) */
                                                                                                          
  const RADAR            = { range: 10, rings: [2, 5, 10], round: false, ip: false, eyes: 'local' };
  const APPROACH            = { range: 25, rings: [5, 10, 15, 20, 25], round: true, ip: true, eyes: null };
  const airborne = (t     )          => !t.gnd && t.agl > 5;
  /* a radar track's name, height above the field (ft, or null) and ground speed (m/s) */
  const trackName = (T     )         => T.code || 'T' + pad(T.n, 2);
  const trackFt = (T     , D     )                => T.alt != null ? T.alt - ((D.radar && D.radar.field) || 0) * FT : T.z != null ? (T.z - ((D.radar && D.radar.field) || 0)) * FT : null;
  const trackSpeed = (T     )         => Math.hypot(T.vx || 0, T.vy || 0);
  /* (On the scope, S3) A special code the transponder answers with, as the tag says it: EMERG for 7700 (as the brief for
     this display asks; the FAA's STARS writes EMRG), RDOF for 7600 (radio failure, STARS's word). The word flashes, on
     for the first half of each second of the battle's clock, as such displays flash it, and the track is drawn red.
     (A word for a code; null for none.) */
  const SQWORD                             = { '7700': 'EMERG', '7600': 'RDOF' };
  const sqWord = (T     )                => T.sq ? SQWORD[T.sq] || T.sq : T.em ? 'EMERG' : null;
  const flashOn = (D     )          => (Math.floor((D.time || 0) * 2) & 1) === 0;

  /* (On the scope, S2) The weather channel as the controller sees it: the six levels of the National Weather Service's
     scale in three shades (levels 1 and 2 light, 3 and 4 heavy, 5 and 6 the storm's core: the way ATC displays group
     them), dark enough that every blip and tag stays clear over them. Each bearing's run of cells at one level is one
     wedge from the aerial's place (px, py), k pixels a metre, out to `reach` metres. It returns the highest level whose
     cell lies on the screen (`onScreen`, by the cell's middle), for the word on the scope (review: the channel's own
     highest reaches 60 nm, and the tower's 10 nm screen had said WX LVL 5 over a picture with no level 5 on it). */
  const WX_INK = ['', 'rgba(36,86,104,.55)', 'rgba(36,86,104,.55)', 'rgba(52,122,146,.62)', 'rgba(52,122,146,.62)', 'rgba(104,162,186,.7)', 'rgba(104,162,186,.7)'];
  function drawWeather(x     , W     , px        , py        , k        , reach        , onScreen                                     )         {
    const nR = Math.min(W.nR, Math.ceil(reach / W.dr)), da = TAU / W.nA;
    let seen = 0;
    for (let a = 0; a < W.nA; a++) {
      const b0 = a * da - Math.PI / 2, b1 = b0 + da, cb = Math.cos(b0 + da / 2), sb = Math.sin(b0 + da / 2);
      let r = 0;
      while (r < nR) {
        const lv = W.lv[a * W.nR + r];
        let e = r + 1;
        while (e < nR && W.lv[a * W.nR + e] === lv) e++;
        if (lv > 0) {
          const ink = WX_INK[Math.min(6, lv)];
          x.fillStyle = ink; x.beginPath(); x.arc(px, py, e * W.dr * k, b0, b1); x.arc(px, py, r * W.dr * k, b1, b0, true); x.closePath(); x.fill();
          if (lv > seen) for (let q = r; q < e; q++) { const rho = (q + .5) * W.dr * k; if (onScreen(px + rho * cb, py + rho * sb)) { seen = lv; break; } }
        }
        r = e;
      }
    }
    return seen;
  }

  function drawScope(x     , w        , h        , D     , S     , o           )       {
    const R = D.runway, mx = (R.x0 + R.x1) / 2, my = R.y, A = D.radar && D.radar.asr;
    const cx = w / 2, cy = TOP + (h - TOP) / 2, half = o.round ? Math.min(w, h - TOP) / 2 - 12 : w / 2 - 14;
    const k = half / (o.range * NM), X = (v        ) => cx + (v - mx) * k, Y = (v        ) => cy + (v - my) * k;
    const far = Math.hypot(w, h) + 400;
    x.save();
    x.beginPath(); if (o.round) x.arc(cx, cy, half + 3, 0, TAU); else x.rect(0, TOP, w, h - TOP);
    x.clip();
    /* the afterglow behind the trace: thirty wedges laid one on another from the aerial's place, each reaching a
       little less far back from the trace, so the glow is deepest just behind it and no seam shows between them */
    const ax = A ? X(A.x) : cx, ay = A ? Y(A.y) : cy, ang = A ? A.az : 0;
    /* (On the scope, S2) the weather beneath everything else: the surveillance radar's own weather channel, its cells
       of half a mile by 2.8 degrees each shaded by its level, as an ATC display lays the weather under the traffic */
    const onScreen = o.round ? (sx        , sy        ) => Math.hypot(sx - cx, sy - cy) <= half : (sx        , sy        ) => sx >= 0 && sx <= w && sy >= TOP && sy <= h;
    const wxSeen = A && A.weather && A.weather.max > 0 ? drawWeather(x, A.weather, ax, ay, k, o.range * NM * 1.45, onScreen) : 0;
    if (A) {
      const N = 30, step = 4 * DEG;
      x.fillStyle = 'rgba(93,242,140,.0085)';
      for (let i = N; i >= 1; i--) { x.beginPath(); x.moveTo(ax, ay); x.arc(ax, ay, far, ang - i * step - Math.PI / 2, ang - Math.PI / 2); x.closePath(); x.fill(); }
    }
    /* (what is written on the glass already is kept: a target's tag is set clear of it) */
    const tags        = [];
    /* the rings, each with its miles */
    x.lineWidth = 1.5; x.strokeStyle = INK.greenDim;
    for (const r of o.rings) {
      const rr = r * NM * k;
      x.beginPath(); x.arc(cx, cy, rr, 0, TAU); x.stroke();
      /* its figure at 045 where that is on the glass, lower round the ring where it is not */
      let b = 45 * DEG; if (cy - rr * Math.cos(b) < TOP + 34) b = Math.acos(clamp((cy - TOP - 60) / rr, -1, 1));
      const fx = cx + rr * Math.sin(b) + (o.round && r === o.range ? -34 : 7), fy = cy - rr * Math.cos(b) + (o.round && r === o.range ? 30 : -6);
      put(x, String(r), fx, fy, 24, INK.greenDim, true);
      tags.push([fx, fy - 20, fx + 15 * String(r).length, fy + 4]);
    }
    /* the centre line carried out to the edge of the range both ways, a tick every mile from the threshold */
    x.strokeStyle = INK.greenDim; x.lineWidth = 1.5;
    for (const [ex, s] of [[R.x0, -1], [R.x1, 1]]) {
      x.setLineDash([12, 9]); x.beginPath(); x.moveTo(X(ex), cy); x.lineTo(X(mx + s * o.range * NM), cy); x.stroke(); x.setLineDash([]);
      for (let n = 1; Math.abs(ex + s * n * NM - mx) <= o.range * NM; n++) { const px = X(ex + s * n * NM), t = n % 5 === 0 ? 11 : 6; x.beginPath(); x.moveTo(px, cy - t); x.lineTo(px, cy + t); x.stroke(); }
    }
    /* the runway to scale (its length; its width would be a hairline), and the number at each end */
    x.strokeStyle = INK.green; x.lineWidth = Math.max(4, R.w * k); x.beginPath(); x.moveTo(X(R.x0), cy); x.lineTo(X(R.x1), cy); x.stroke();
    const west = R.thr.x === R.x0 ? R.name : R.other, east = R.thr.x === R.x0 ? R.other : R.name;
    put(x, west, X(R.x0) - 5, cy + 30, 22, west === R.name ? INK.green : INK.greenDim, true, 'right');
    put(x, east, X(R.x1) + 5, cy + 30, 22, east === R.name ? INK.green : INK.greenDim, true);
    tags.push([X(R.x0) - 36, cy + 10, X(R.x0) - 5, cy + 34], [X(R.x1) + 5, cy + 10, X(R.x1) + 36, cy + 34]);
    /* the initial points: where an arrival comes onto the frequency, out on each approach (the field's state says
       how far out: approach.spawn; without it there is no mark, a mark being a place and not a guess) */
    if (o.ip) {
      const sp = (D.approach && D.approach.spawn) || 0;
      if (sp) for (const [thx, dir, name] of [[R.thr.x, R.dir, R.name], [R.thr.x === R.x1 ? R.x0 : R.x1, -R.dir, R.other]]         ) {
        const px = X(thx - dir * sp), col = name === R.name ? INK.amber : INK.amberDim;
        x.strokeStyle = col; x.lineWidth = 2; x.beginPath(); x.moveTo(px, cy - 13); x.lineTo(px + 11, cy + 8); x.lineTo(px - 11, cy + 8); x.closePath(); x.stroke();
        put(x, 'IP ' + name, px, cy - 22, 22, col, true, 'center');
        tags.push([px - 36, cy - 42, px + 36, cy + 8]);
      }
    }
    if (!A) {
      x.restore();
      put(x, 'NO RADAR', cx, cy - 40, 40, INK.amber, true, 'center');
      put(x, 'RINGS ' + o.rings.join(' ') + ' NM', 12, h - 12, 22, INK.dim);
      return;
    }
    /* the aerial's place, a small cross */
    x.strokeStyle = INK.greenDim; x.lineWidth = 2; x.beginPath(); x.moveTo(ax - 7, ay); x.lineTo(ax + 7, ay); x.moveTo(ax, ay - 7); x.lineTo(ax, ay + 7); x.stroke();
    /* the plots, as painted: a dot for an echo, a slash across the radar's line for a transponder's reply */
    const keep = (A.period || 4.8) * 1.5;
    for (const p of A.plots || []) {
      const age = D.time - p.t; if (age < 0 || age > keep) continue;
      const px = X(p.x), py = Y(p.y); if (px < -20 || px > w + 20 || py < TOP - 20 || py > h + 20) continue;
      x.globalAlpha = clamp(1 - age / keep, .1, 1) * .9;
      if (p.kind !== 'ssr') { x.fillStyle = p.em ? INK.red : INK.green; x.fillRect(px - 3, py - 3, 6, 6); }
      if (p.kind !== 'pri') {
        const b = Math.atan2(p.x - A.x, -(p.y - A.y)), ux = Math.cos(b), uy = Math.sin(b);
        x.strokeStyle = p.em ? INK.red : INK.white; x.lineWidth = 3; x.beginPath(); x.moveTo(px - ux * 8, py - uy * 8); x.lineTo(px + ux * 8, py + uy * 8); x.stroke();
      }
    }
    x.globalAlpha = 1;
    /* the tracks */
    const working = o.eyes ? (posOf(D, o.eyes) || {}).working || null : null;
    const shown = (A.tracks || []).filter((T     ) => { const px = X(T.x), py = Y(T.y); return px > 0 && px < w && py > TOP && py < h; }).sort((a     , b     ) => a.x - b.x);
    for (const T of shown) {
      const px = X(T.x), py = Y(T.y), coast = T.state === 'coast';
      const col = T.em ? INK.red : coast ? INK.dim : INK.white;
      T.hist.forEach((q          , j        ) => {
        const qx = X(q[0]), qy = Y(q[1]); if (Math.hypot(qx - px, qy - py) < 6) return;
        x.globalAlpha = .18 + .5 * (j + 1) / T.hist.length; x.fillStyle = T.em ? INK.red : INK.green; x.fillRect(qx - 2, qy - 2, 4, 4);
      });
      x.globalAlpha = coast ? .6 : 1;
      x.strokeStyle = T.em ? INK.red : INK.green; x.lineWidth = 2; x.strokeRect(px - 6, py - 6, 12, 12);
      if (working && working === T.code) bracket(x, px, py, 15, INK.amber);
      const ft = trackFt(T, D);
      const word = sqWord(T), l1 = trackName(T) + (word ? ' ' + word : ''), l2 = (ft == null ? '---' : pad(Math.max(0, ft) / 100, 3)) + ' ' + pad(trackSpeed(T) * KT / 10, 2) + (coast ? ' CST' : '');
      ink(x, 24, col, true);
      const tw = Math.max(x.measureText(l1).width, x.measureText(l2).width), th = 54;
      /* the tag goes where it covers no other: up and right first, then round the blip */
      let at                  = null;
      for (const [sx, sy] of [[1, -1], [1, 1], [-1, -1], [-1, 1], [1, -3], [1, 3], [-1, -3], [-1, 3]]) {
        const ax2 = px + sx * 30, ay2 = py + sy * 30, bx = sx > 0 ? ax2 + 5 : ax2 - 5 - tw, by = sy > 0 ? ay2 - 4 : ay2 - th + 4, box = [bx, by, bx + tw, by + th];
        if (box[1] < TOP + 2 || box[3] > h - 2 || box[0] < 2 || box[2] > w - 2 || tags.some((r) => hits(box, r, 6))) continue;
        at = [ax2, ay2, bx, by]; tags.push(box); break;
      }
      if (!at) at = [px + 30, py - 30, px + 35, py - 30 - th + 4];
      x.strokeStyle = col; x.lineWidth = 1.5; x.beginPath(); x.moveTo(px, py); x.lineTo(at[0], at[1]); x.stroke();
      /* (S3) the special code's word after the name, flashing; the tag keeps its room while the word is off */
      x.fillStyle = col; x.textAlign = 'left'; x.fillText(word && !flashOn(D) ? trackName(T) : l1, at[2], at[3] + 21); x.fillText(l2, at[2], at[3] + 48);
      x.globalAlpha = 1;
    }
    /* the trace itself, from the aerial, where it points */
    x.strokeStyle = 'rgba(93,242,140,.9)'; x.lineWidth = 2; x.beginPath(); x.moveTo(ax, ay); x.lineTo(ax + Math.sin(ang) * far, ay - Math.cos(ang) * far); x.stroke();
    x.restore();
    put(x, 'RINGS ' + o.rings.join(' ') + ' NM', 12, h - 12, 22, INK.dim);
    /* (S2) the weather channel's word: the highest level on this screen (review: guarded as the drawing above is, since
       a battle with no radar picture has no A, and the throw had cost both radar screens their title and clock) */
    if (wxSeen > 0) put(x, 'WX LVL ' + wxSeen, 12, h - 40, 22, INK.cyanDim);
    put(x, shown.length + (shown.length === 1 ? ' TRACK  ' : ' TRACKS  ') + hhmmss(D.hour), w - 12, h - 12, 22, INK.dim, false, 'right');
  }

  /* ---- the tracks, as a table ------------------------------------------------------------------------------------- */

  const AIRWORD                              = { roll: 'ROLLING', climb: 'CLIMBING', inbound: 'INBOUND', final: 'FINAL', goaround: 'GO AROUND', rollout: 'LANDING', lifting: 'LIFTING', padin: 'TO THE PAD' };
  /* (The umbrella U1) The surveillance radar's tracks, nearest the field first: what the radar knows of each (its code
     or its number, its place and speed, the height its transponder gave), and what the tower knows of whoever answers
     to that code from the radio and the strips (her phase). A track the radar has no code for has no phase. */
  function drawTracks(x     , w        , h        , D     )       {
    const R = D.runway, mx = (R.x0 + R.x1) / 2, my = R.y, A = D.radar && D.radar.asr;
    const air = (A ? A.tracks || [] : []).map((T     ) => ({ T, d: Math.hypot(T.x - mx, T.y - my) })).sort((a     , b     ) => a.d - b.d);
    title(x, w, A ? 'TRACKS  ' + air.length + ' ON RADAR' : 'TRACKS  NO RADAR', 'RWY ' + R.name + '  ' + hhmmss(D.hour), INK.green);
    /* where each column stands, and which are figures (set to the right) */
    const col                                   = [['CALLSIGN', 14, false], ['RNG NM', 330, true], ['BRG', 420, true], ['HT FT', 550, true], ['KT', 640, true], ['PHASE', 672, false], ['THR S', w - 14, true]];
    for (const [name, px, right] of col) put(x, name, px, TOP + 36, 22, INK.dim, true, right ? 'right' : 'left');
    x.fillStyle = INK.rim; x.fillRect(10, TOP + 46, w - 20, 2);
    if (!air.length) { put(x, A ? 'NO TRACKS' : 'NO RADAR', w / 2, h / 2 + 20, 40, INK.greenDim, true, 'center'); return; }
    air.slice(0, 14).forEach(({ T, d }     , i        ) => {
      const y = TOP + 84 + i * 37, coast = T.state === 'coast', c = T.em ? INK.red : coast ? INK.greenDim : INK.green;
      const brg = (Math.atan2(T.x - mx, -(T.y - my)) / DEG + 360) % 360, ft = trackFt(T, D), v = trackSpeed(T);
      const known = T.code ? (D.tracks || []).find((t     ) => t.callsign === T.code) : null, phase = known ? known.phase : null;
      /* to the threshold: what is left of the approach, at the speed the radar has her making */
      const left = (R.thr.x - T.x) * R.dir, tts = known && known.kind === 'jet' && (phase === 'inbound' || phase === 'final') && left > 0 ? left / Math.max(1, v) : null;
      put(x, trackName(T) + (T.em ? ' EM' : '') + (coast ? ' CST' : ''), col[0][1], y, 28, c, true);
      put(x, (d / NM).toFixed(1), col[1][1], y, 28, c, false, 'right');
      put(x, pad(brg, 3), col[2][1], y, 28, c, false, 'right');
      put(x, ft == null ? '-' : String(Math.round(Math.max(0, ft) / 10) * 10), col[3][1], y, 28, c, false, 'right');
      put(x, String(Math.round(v * KT)), col[4][1], y, 28, c, false, 'right');
      put(x, phase ? AIRWORD[phase] || up(phase) : '-', col[5][1], y, 28, c);
      put(x, tts == null ? '-' : String(Math.round(tts)), col[6][1], y, 28, tts != null && tts < 60 ? INK.amber : c, false, 'right');
    });
    put(x, 'RANGE AND BEARING FROM THE FIELD  THR S: SECONDS TO THE THRESHOLD', 14, h - 12, 20, INK.dim);
  }

  /* ---- the precision approach radar ------------------------------------------------------------------------------ */

  /* Two pictures of the same approach, one over the other, for the aircraft nearest touchdown on final. Both have the
     range from touchdown along the bottom, touchdown at the left, so she flies from right to left.

       ELEVATION   her height against her range. The glide path is the line from the aim point at the approach's
                   slope:  h = r tan(slope);  the two lines either side of it are half a degree above and below.
       AZIMUTH     how far she is left or right of the centre line, as seen from above (her right is up the glass).

     What the talk-down controller would say is how far she is off each line as an angle at the aim point, because the
     same fifty feet matters more at half a mile than at five:
         glide path error = atan(height / range) - slope        centre line error = atan(offset / range)
     and the words go by that angle (EST: on within 0.15 degrees of the path and 0.2 of the line; slightly to 0.4 and
     0.6; well beyond 0.8 and 1.5).

     Since The umbrella (U1) both are drawn from the precision approach radar's own tracks (src/radar.ts,
     airbaseTowerData().radar.par), which measure her range, bearing and elevation from its aerial beside the runway: her
     height is the radar's, not her altimeter's. The aircraft it shows is the track nearest touchdown that is closing
     on it; her name is the code the surveillance radar's track beside her answers to (a precision radar has no
     interrogator), else TARGET. This display keeps its own trail: where it painted her every two seconds, the last ten. */
  const PARM = { range: 6, top: 2500, side: 300, on: .15, slight: .4, well: .8, onAz: .2, slightAz: .6, wellAz: 1.5, every: 2, keep: 10, floor: 300, closing: 20, beside: 600 };
  function drawPar(x     , w        , h        , D     , S     )       {
    const R = D.runway, A = D.approach, tdx = R.thr.x + R.dir * A.aim, max = PARM.range * NM;
    const Pr = D.radar && D.radar.par, As = D.radar && D.radar.asr, field = (D.radar && D.radar.field) || 0;
    let on      = null;
    for (const T of Pr ? Pr.tracks || [] : []) {
      if (T.z == null || (T.vx || 0) * R.dir < PARM.closing) continue;
      /* where the track has her now: its last place carried on by its own speed and descent to the moment shown (its
         last paint can be up to a sweep old, and at 70 m/s and three degrees down a second is 70 m and 4 m) */
      const dt = Math.max(0, D.time - (T.t ?? D.time)), tx = T.x + (T.vx || 0) * dt, ty = T.y + (T.vy || 0) * dt, tz = T.z + (T.vz || 0) * dt;
      const r = (tdx - tx) * R.dir;
      if (r < -200 || r > max * 1.05) continue;
      if (on && r >= on.r) continue;
      /* her name, from the surveillance radar's track beside her */
      let name = null, em = false, bd = PARM.beside;
      for (const Q of As ? As.tracks || [] : []) { const dd = Math.hypot(Q.x - tx, Q.y - ty); if (Q.code && dd < bd) { bd = dd; name = Q.code; em = !!Q.em; } }
      const hft = (tz - field) * FT;
      on = { t: { id: 'par:' + T.n, callsign: name || 'TARGET', emergency: em, speed: trackSpeed(T), agl: hft / FT }, r, off: (ty - R.y) * R.dir, hft };
    }
    title(x, w, 'PAR  RWY ' + R.name, on ? on.t.callsign : 'NO TARGET', INK.green);
    const M = S.mem || (S.mem = { id: null, pts: []          });
    if (!on) { M.id = null; M.pts = []; }
    else {
      if (M.id !== on.t.id) { M.id = on.t.id; M.pts = []; }
      M.pts = M.pts.filter((q     ) => D.time - q.t >= 0 && D.time - q.t < PARM.every * (PARM.keep + 2));
      const last = M.pts[M.pts.length - 1];
      if (!last || D.time - last.t >= PARM.every) { M.pts.push({ r: on.r, hft: on.hft, off: on.off, t: D.time }); if (M.pts.length > PARM.keep) M.pts.shift(); }
    }
    const L = 118, Wp = w - L - 26, e0 = TOP + 44, eh = Math.round((h - TOP) * .38), a0 = e0 + eh + 56, ah = Math.round((h - TOP) * .27), t0 = a0 + ah + 54;
    const PX = (r        ) => L + clamp(r / max, -.02, 1.02) * Wp;
    const EY = (ft        ) => e0 + eh - clamp(ft / PARM.top, 0, 1.03) * eh, AY = (m        ) => a0 + ah / 2 - clamp(m / PARM.side, -1.03, 1.03) * ah / 2;
    const slopeFt = (r        , by        ) => r * Math.tan(A.slope + by * DEG) * FT;
    /* the frames and the miles */
    x.lineWidth = 1.5;
    for (const [y0, hh] of [[e0, eh], [a0, ah]]) {
      x.strokeStyle = INK.greenFaint;
      for (let n = 1; n < PARM.range; n++) { x.beginPath(); x.moveTo(PX(n * NM), y0); x.lineTo(PX(n * NM), y0 + hh); x.stroke(); }
      x.strokeStyle = INK.greenDim; x.strokeRect(L, y0, Wp, hh);
    }
    for (let n = 0; n <= PARM.range; n++) put(x, String(n), PX(n * NM), a0 + ah + 30, 24, INK.dim, true, 'center');
    put(x, 'NM FROM TOUCHDOWN', L + Wp, a0 + ah + 54, 20, INK.dim, false, 'right');
    /* elevation: the feet up the side, the glide path and half a degree either way, where a pilot must decide */
    x.strokeStyle = INK.greenFaint;
    for (let ft = 500; ft < PARM.top; ft += 500) { x.beginPath(); x.moveTo(L, EY(ft)); x.lineTo(L + Wp, EY(ft)); x.stroke(); put(x, String(ft), L - 10, EY(ft) + 8, 24, INK.dim, false, 'right'); }
    put(x, 'FT', L - 10, e0 + 22, 22, INK.dim, true, 'right');
    put(x, 'ELEVATION', L + 12, e0 + 30, 24, INK.greenDim, true);
    x.save(); x.beginPath(); x.rect(L, e0, Wp, eh); x.clip();
    for (const by of [-.5, .5]) { x.strokeStyle = INK.greenDim; x.setLineDash([10, 8]); x.beginPath(); x.moveTo(PX(0), EY(0)); x.lineTo(PX(max), EY(slopeFt(max, by))); x.stroke(); }
    x.setLineDash([]); x.strokeStyle = INK.green; x.lineWidth = 2; x.beginPath(); x.moveTo(PX(0), EY(0)); x.lineTo(PX(max), EY(slopeFt(max, 0))); x.stroke();
    const dr = A.decide + A.aim, dx = PX(dr), dy = EY(slopeFt(dr, 0));
    x.strokeStyle = INK.amber; x.beginPath(); x.moveTo(dx, dy - 12); x.lineTo(dx, dy + 12); x.stroke(); put(x, 'DECIDE', dx + 8, dy + 30, 20, INK.amberDim, true);
    x.restore();
    /* azimuth: metres either side, the centre line */
    put(x, 'R ' + PARM.side, L - 10, a0 + 22, 22, INK.dim, false, 'right'); put(x, 'CL', L - 10, AY(0) + 8, 22, INK.dim, true, 'right'); put(x, 'L ' + PARM.side, L - 10, a0 + ah - 6, 22, INK.dim, false, 'right');
    put(x, 'AZIMUTH  M', L + 12, a0 + 30, 24, INK.greenDim, true);
    x.strokeStyle = INK.greenFaint; x.lineWidth = 1.5; x.setLineDash([10, 8]);
    for (const m of [-PARM.side / 2, PARM.side / 2]) { x.beginPath(); x.moveTo(L, AY(m)); x.lineTo(L + Wp, AY(m)); x.stroke(); }
    x.setLineDash([]); x.strokeStyle = INK.green; x.lineWidth = 2; x.beginPath(); x.moveTo(L, AY(0)); x.lineTo(L + Wp, AY(0)); x.stroke();
    if (!on) {
      put(x, 'NO TARGET', L + Wp - 24, e0 + eh - 34, 64, INK.greenDim, true, 'right');
      put(x, 'NOBODY ON FINAL', 20, t0 + 50, 44, INK.dim, true);
      return;
    }
    /* her trail and her blip on both */
    const c = on.t.emergency ? INK.red : INK.white;
    for (const [y0, hh, YY, key] of [[e0, eh, EY, 'hft'], [a0, ah, AY, 'off']]         ) {
      x.save(); x.beginPath(); x.rect(L, y0, Wp, hh); x.clip();
      M.pts.forEach((q     , j        ) => { x.globalAlpha = .2 + .5 * (j + 1) / M.pts.length; x.fillStyle = INK.green; x.fillRect(PX(q.r) - 3, YY(q[key]) - 3, 6, 6); });
      x.globalAlpha = 1; x.fillStyle = c; x.fillRect(PX(on.r) - 7, YY(on[key]) - 7, 14, 14);
      x.restore();
    }
    /* the talk-down */
    const rr = Math.max(on.r, PARM.floor), ge = (Math.atan2(on.t.agl, rr) - A.slope) / DEG, az = Math.atan2(on.off, rr) / DEG;
    const say = (e        , a        , b        , c2        , hi        , lo        , what        , onIt        )                   => {
      const m = Math.abs(e);
      if (m < a) return [onIt, INK.green];
      return [(m < b ? 'SLIGHTLY ' : m < c2 ? '' : 'WELL ') + (e > 0 ? hi : lo) + ' ' + what, m < b ? INK.white : m < c2 ? INK.amber : INK.red];
    };
    const gp = on.r < 0 ? ['OVER TOUCHDOWN', INK.white] : say(ge, PARM.on, PARM.slight, PARM.well, 'ABOVE', 'BELOW', 'GLIDE PATH', 'ON GLIDE PATH');
    const cl = say(az, PARM.onAz, PARM.slightAz, PARM.wellAz, 'RIGHT OF', 'LEFT OF', 'CENTRE LINE', 'ON CENTRE LINE');
    put(x, on.t.callsign + (on.t.emergency ? '  EMERGENCY' : ''), 20, t0 + 46, 44, c, true);
    put(x, (Math.max(0, on.r) / NM).toFixed(1) + ' NM', w - 20, t0 + 46, 44, INK.white, true, 'right');
    put(x, gp[0], 20, t0 + 100, 42, gp[1], true);
    put(x, cl[0], 20, t0 + 152, 42, cl[1], true);
    /* (her offset to the metre; on the line to the metre, no side is given: "0 M LEFT" is nothing a controller says) */
    const offM = Math.round(Math.abs(on.off));
    put(x, 'HEIGHT ' + Math.round(on.hft / 10) * 10 + ' FT   PATH ' + Math.round(slopeFt(Math.max(0, on.r), 0) / 10) * 10 + ' FT   ' + Math.round(on.t.speed * KT) + ' KT   ' + offM + ' M' + (offM ? (on.off >= 0 ? ' RIGHT' : ' LEFT') : ''), 20, t0 + 196, 26, INK.dim);
  }

  /* ---- the met display ------------------------------------------------------------------------------------------- */

  function drawMet(x     , w        , h        , D     )       {
    title(x, w, 'MET  ' + up(D.tower && D.tower.name).replace(/ TOWER$/, ''), hhmmss(D.hour), INK.cyan);
    const W = D.wind || {}, met        = D.met || [];
    put(x, 'SURFACE WIND', 16, TOP + 36, 24, INK.dim, true);
    put(x, pad(W.from || 0, 3) + '/' + pad(W.kt || 0, 2), 16, TOP + 118, 88, INK.white, true);
    put(x, 'KT', 322, TOP + 118, 34, INK.dim, true);
    put(x, 'WEATHER', 470, TOP + 36, 24, INK.dim, true); put(x, up(D.weather), 470, TOP + 78, 40, INK.cyan, true);
    put(x, D.dark ? 'NIGHT' : 'DAY', 470, TOP + 118, 30, INK.white, true);
    put(x, 'RUNWAY ' + D.runway.name, 760, TOP + 36, 24, INK.dim, true);
    put(x, D.runway.wet ? 'WET' : 'DRY', 760, TOP + 78, 40, D.runway.wet ? INK.amber : INK.cyan, true);
    put(x, 'HEAD ' + (W.head || 0) + '  CROSS ' + Math.abs(W.cross || 0), 760, TOP + 118, 26, INK.white);
    /* the day's wind: its speed as a curve, its direction as figures under it, a line at now */
    const L = 74, T = TOP + 172, Wp = w - L - 24, Hp = h - T - 92;
    const top = Math.max(20, Math.ceil(Math.max(0, ...met.map((m) => m.kt)) / 5) * 5);
    const PX = (hr        ) => L + 26 + hr / 24 * (Wp - 30), PY = (kt        ) => T + Hp - kt / top * Hp;
    x.lineWidth = 1.5;
    for (let v = 0; v <= top; v += 5) { x.strokeStyle = v ? INK.rim : INK.cyanDim; x.beginPath(); x.moveTo(L, PY(v)); x.lineTo(L + Wp, PY(v)); x.stroke(); put(x, String(v), L - 10, PY(v) + 8, 22, INK.dim, false, 'right'); }
    put(x, 'KT', L - 10, T - 12, 20, INK.dim, true, 'right');
    x.strokeStyle = INK.cyan; x.lineWidth = 3; x.beginPath();
    met.forEach((m, i) => (i ? x.lineTo(PX(m.h), PY(m.kt)) : x.moveTo(PX(m.h), PY(m.kt)))); x.stroke();
    for (const m of met) {
      x.fillStyle = INK.cyan; x.fillRect(PX(m.h) - 3, PY(m.kt) - 3, 6, 6);
      if (m.h % 2 === 0) { put(x, pad(m.from, 3), PX(m.h), T + Hp + 30, 24, INK.white, true, 'center'); put(x, pad(m.h, 2), PX(m.h), T + Hp + 58, 22, INK.dim, false, 'center'); }
    }
    put(x, 'FROM', L - 10, T + Hp + 30, 20, INK.dim, true, 'right'); put(x, 'HOUR', L - 10, T + Hp + 58, 20, INK.dim, true, 'right');
    const nx = PX(day(D.hour));
    x.strokeStyle = INK.amber; x.lineWidth = 2; x.beginPath(); x.moveTo(nx, T - 6); x.lineTo(nx, T + Hp); x.stroke();
    put(x, 'NOW', nx + (nx > L + Wp - 70 ? -8 : 8), T + 16, 22, INK.amber, true, nx > L + Wp - 70 ? 'right' : 'left');
    put(x, 'THE DAY\'S WIND, ON EACH HOUR', L, h - 10, 20, INK.dim);
  }

  /* ---- wind, runway and cable state ------------------------------------------------------------------------------ */

  const CABLE                              = { ready: 'RIGGED', engaged: 'ENGAGED', out: 'OUT', slack: 'SLACK', rewinding: 'REWINDING' };
  function drawRunway(x     , w        , h        , D     )       {
    titlePos(x, w, 'WIND AND RUNWAY', D, 'local', INK.amber);
    const R = D.runway, W = D.wind || {};
    put(x, 'SURFACE WIND', 16, TOP + 38, 26, INK.dim, true);
    put(x, pad(W.from || 0, 3) + '/' + pad(W.kt || 0, 2), 14, TOP + 150, 124, INK.white, true);
    put(x, 'KT', 14 + 6 * 68.2 + 14, TOP + 150, 38, INK.dim, true);
    const head = W.head || 0, cross = W.cross || 0;
    put(x, (head >= 0 ? 'HEADWIND ' : 'TAILWIND ') + Math.abs(head) + ' KT', 16, TOP + 200, 32, head >= 0 ? INK.white : INK.amber, true);
    put(x, 'CROSSWIND ' + Math.abs(cross) + ' KT' + (cross ? ' FROM THE ' + (cross > 0 ? 'RIGHT' : 'LEFT') : ''), 16, TOP + 242, 32, INK.white, true);
    /* the rose: north up, the runway as it lies, the wind's arrow flying down the wind */
    const cx = w - 170, cy = TOP + 138, r = 112;
    x.strokeStyle = INK.amberDim; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.stroke();
    for (let d = 0; d < 360; d += 30) { const a = d * DEG, t = d % 90 ? 8 : 16; x.beginPath(); x.moveTo(cx + Math.sin(a) * r, cy - Math.cos(a) * r); x.lineTo(cx + Math.sin(a) * (r - t), cy - Math.cos(a) * (r - t)); x.stroke(); }
    put(x, 'N', cx, cy - r - 8, 24, INK.dim, true, 'center');
    x.strokeStyle = INK.white; x.lineWidth = 12; x.beginPath(); x.moveTo(cx - r * .62, cy); x.lineTo(cx + r * .62, cy); x.stroke();
    const west = R.thr.x === R.x0 ? R.name : R.other, east = R.thr.x === R.x0 ? R.other : R.name;
    put(x, west, cx - r * .62, cy + 36, 24, west === R.name ? INK.white : INK.dim, true, 'center'); put(x, east, cx + r * .62, cy + 36, 24, east === R.name ? INK.white : INK.dim, true, 'center');
    {
      const a = (W.from || 0) * DEG, sx = Math.sin(a), sy = -Math.cos(a), tipx = cx + sx * 18, tipy = cy + sy * 18;
      x.strokeStyle = INK.amber; x.fillStyle = INK.amber; x.lineWidth = 5; x.beginPath(); x.moveTo(cx + sx * (r - 4), cy + sy * (r - 4)); x.lineTo(tipx + sx * 14, tipy + sy * 14); x.stroke();
      x.beginPath(); x.moveTo(tipx, tipy); x.lineTo(tipx + sx * 24 - sy * 13, tipy + sy * 24 + sx * 13); x.lineTo(tipx + sx * 24 + sy * 13, tipy + sy * 24 - sx * 13); x.closePath(); x.fill();
    }
    x.fillStyle = INK.rim; x.fillRect(10, TOP + 266, w - 20, 2);
    /* the runway: clear, or whose it is, or closed and for how long */
    put(x, 'RWY ' + R.name, 16, TOP + 336, 64, INK.white, true);
    const held           = R.held || [];
    if (R.closed) { put(x, 'CLOSED ' + mmss(R.closedFor), 290, TOP + 336, 64, INK.red, true); fitPut(x, up(R.closed), 16, TOP + 374, 26, INK.red, w - 32); }
    else if (held.length) fitPut(x, held.join('  '), 290, TOP + 336, 64, INK.amber, w - 310, true);
    else put(x, 'CLEAR', 290, TOP + 336, 64, INK.green, true);
    /* the cables, by the end of the runway in use each lies at */
    const cables        = (D.field && D.field.cables || []).slice().sort((a     , b     ) => Math.abs(a.x - R.thr.x) - Math.abs(b.x - R.thr.x));
    cables.forEach((c2, i) => {
      const y = TOP + 422 + i * 40, st = CABLE[c2.state] || up(c2.state), busy = c2.state !== 'ready';
      put(x, (i === 0 ? 'APP END' : 'DEP END') + ' CABLE', 16, y, 30, INK.dim, true);
      put(x, st + (busy ? ' ' + Math.round(c2.out) + ' M' : ''), 290, y, 30, busy ? INK.amber : INK.green, true);
    });
    const yl = TOP + 422 + Math.max(2, cables.length) * 40, lit = D.lit || {};
    put(x, 'LIGHTS', 16, yl, 30, INK.dim, true);
    put(x, 'RWY ' + (lit.runway ? 'ON' : 'OFF'), 290, yl, 30, lit.runway ? INK.green : INK.dim, true);
    put(x, 'APRON ' + (lit.apron ? 'ON' : 'OFF'), 480, yl, 30, lit.apron ? INK.green : INK.dim, true);
    put(x, 'WEATHER', 16, yl + 40, 30, INK.dim, true);
    put(x, up(D.weather) + (D.dark ? '  NIGHT' : ''), 290, yl + 40, 30, INK.white, true);
    if (R.wet) put(x, 'RUNWAY WET', w - 16, yl + 40, 30, INK.amber, true, 'right');
  }

  /* ---- the surface movement display ------------------------------------------------------------------------------ */

  /* The pavement in outline and everything on it. The field is 1,800 m long and 350 deep, and to scale on this glass
     its apron would be an inch across; so, as a real surface display does, the screen has two windows: the whole
     field across the top, and the apron and the pads enlarged under it (the box drawn on the first shows what the
     second holds). An aircraft is an arrow along its nose with its callsign and two letters for what it is doing; a
     helicopter a diamond; a vehicle that is moving a square. A taxiing aircraft's way lies ahead of it, dashed. */
                                                                                                                                  
  const within = (V      , px        , py        )          => px >= V.x0 && px <= V.x1 && py >= V.y0 && py <= V.y1;
  const GROUND2                              = { taxiout: 'TX', taxiin: 'TX', hold: 'HD', lineup: 'LU', roll: 'TO', rollout: 'RO', stuck: 'SK', towed: 'TW', start: 'ST', waittaxi: 'ST', waitlift: 'ST', lifting: 'LF', padin: 'LD' };
  const vehName = (v     )         => { const n = /(\d+)$/.exec(String(v.id)), i = n ? ' ' + (+n[1] + 1) : ''; return v.kind === 'tender' ? 'CRASH' + i : v.kind === 'tug' ? 'TUG' : v.kind === 'bowser' ? 'BWSR' + i : 'LORRY' + i; };

  /* Half a pad's side, from the field's state (field.padSize). 26 m, EST for a pad a medium helicopter lands on, is
     drawn only if the state does not say. */
  const padHalf = (F     )         => ((F && F.padSize) || 26) / 2;
  /* (it gives back where it wrote the stands', the pads' and the tower's names, for the callsigns to keep clear of) */
  function pavement(x     , V      , D     , whole         )        {
    const R = D.runway, F = D.field, A = F.apron, T = F.taxiway, hw = T.w / 2, ps = padHalf(F), wrote        = [];
    const name = (s        , px        , py        , align                 ) => { put(x, s, px, py, 22, INK.cyanDim, true, align); const tw = x.measureText(s).width, x0 = align === 'center' ? px - tw / 2 : px; wrote.push([x0, py - 20, x0 + tw, py + 4]); };
    const slab = (x0        , y0        , x1        , y1        ) => { const px = V.X(x0), py = V.Y(y0), pw = (x1 - x0) * V.k, ph = (y1 - y0) * V.k; x.fillRect(px, py, pw, ph); x.strokeRect(px, py, pw, ph); };
    x.fillStyle = 'rgba(98,214,230,.07)'; x.strokeStyle = INK.cyanDim; x.lineWidth = 1.5;
    slab(R.x0, R.y - R.w / 2, R.x1, R.y + R.w / 2);
    slab(R.x0 - hw, T.y - hw, R.x1 + hw, T.y + hw);
    for (const L of F.links) slab(L.x - hw, R.y + R.w / 2, L.x + hw, T.y - hw);
    slab(A.x0, A.y0, A.x1, A.y1);
    for (const p of F.pads) slab(p.x - ps, p.y - ps, p.x + ps, p.y + ps);
    /* the runway held is tinted; closed, hatched */
    const rx = V.X(R.x0), ry = V.Y(R.y - R.w / 2), rw = (R.x1 - R.x0) * V.k, rh = R.w * V.k;
    if (R.closed) {
      x.save(); x.beginPath(); x.rect(rx, ry, rw, rh); x.clip(); x.strokeStyle = INK.red; x.lineWidth = 2;
      for (let i = -rh; i < rw + rh; i += 12) { x.beginPath(); x.moveTo(rx + i, ry + rh); x.lineTo(rx + i + rh, ry); x.stroke(); }
      x.restore();
    } else if ((R.held || []).length) { x.fillStyle = 'rgba(255,182,72,.32)'; x.fillRect(rx, ry, rw, rh); }
    /* the links' letters and their holding bars at the strip's edge */
    for (const L of F.links) {
      const by = V.Y(R.y + F.hold);
      x.strokeStyle = INK.amber; x.lineWidth = 2.5; x.beginPath(); x.moveTo(V.X(L.x - hw) - 3, by); x.lineTo(V.X(L.x + hw) + 3, by); x.stroke();
      const lx = V.X(L.x + hw) + 8, ly = V.Y(R.y + R.w / 2) + 26;
      put(x, L.id, lx, ly, 24, INK.cyan, true); wrote.push([lx, ly - 22, lx + 16, ly + 4]);
    }
    /* each stand's stop bar; the stands' and the pads' numbers where there is room for them */
    x.strokeStyle = INK.cyanDim; x.lineWidth = 1.5;
    for (const s of F.stands) { x.beginPath(); x.moveTo(V.X(s.x - 4), V.Y(s.y - 7)); x.lineTo(V.X(s.x + 4), V.Y(s.y - 7)); x.stroke(); if (!whole) name(String(s.k + 1), V.X(s.x), V.Y(A.y1) - 8, 'center'); }
    if (!whole) for (const p of F.pads) name('H' + (p.i + 1), V.X(p.x), V.Y(p.y + ps) + 24, 'center');
    x.fillStyle = INK.cyanDim; x.fillRect(V.X(F.tower.x) - 5, V.Y(F.tower.y) - 5, 10, 10);
    if (!whole) name('TWR', V.X(F.tower.x) + 12, V.Y(F.tower.y) + 8, 'left');
    if (!whole) return wrote;
    /* the runway's numbers, and the cables across it: taken, the V to the hook */
    const west = R.thr.x === R.x0 ? R.name : R.other, east = R.thr.x === R.x0 ? R.other : R.name;
    put(x, west, V.X(R.x0) - 6, V.Y(R.y) + 9, 24, west === R.name ? INK.white : INK.cyanDim, true, 'right'); put(x, east, V.X(R.x1) + 6, V.Y(R.y) + 9, 24, east === R.name ? INK.white : INK.cyanDim, true);
    for (const c of F.cables || []) {
      const busy = c.state !== 'ready', px = V.X(c.x), y0 = V.Y(c.y - c.half), y1 = V.Y(c.y + c.half);
      x.strokeStyle = busy ? INK.amber : INK.cyan; x.lineWidth = busy ? 2.5 : 1.5; x.beginPath(); x.moveTo(px, y0);
      if (c.hook) x.lineTo(V.X(c.hook.x), V.Y(c.hook.y));
      x.lineTo(px, y1); x.stroke();
    }
    return wrote;
  }

  function traffic(x     , V      , D     , other             , working               , taken       )       {
    const boxes        = taken.slice(), big = V.k > 1, s = big ? 9 : 7;
    const gnd = (D.tracks || []).filter((t     ) => !airborne(t) && within(V, t.x, t.y)).sort((a     , b     ) => a.x - b.x);
    for (const t of gnd) if (t.way && t.way.length) {
      x.strokeStyle = INK.white; x.globalAlpha = .75; x.lineWidth = 1.5; x.setLineDash([7, 6]);
      x.beginPath(); x.moveTo(V.X(t.x), V.Y(t.y)); for (const q of t.way) x.lineTo(V.X(q.x), V.Y(q.y)); x.stroke();
      x.setLineDash([]); x.globalAlpha = 1;
    }
    /* A name is written in the first free place by its mark: above it, below it, beside it, then further out. It is
       kept inside its window (a name half off the glass is no name), clear of every other name, and clear of every
       other aircraft's mark; one that had to be set away from its mark is tied to it by a thin line, so that on a
       full apron it is still plain whose it is. */
    const vx0 = V.X(V.x0), vx1 = V.X(V.x1), vy0 = V.Y(V.y0), vy1 = V.Y(V.y1);
    const marks        = gnd.map((t     ) => { const px = V.X(t.x), py = V.Y(t.y); return [px - s, py - s, px + s, py + s]; });
    const label = (text        , px        , py        , colour        , size        , own        ) => {
      ink(x, size, colour, true, 'left');
      const tw = x.measureText(text).width, mid = tw + 8 < vx1 - vx0 ? clamp(px - tw / 2, vx0 + 4, vx1 - tw - 4) : px - tw / 2;
      /* each place: which side of the mark (0 over or under it, 1 to its right, -1 to its left), and the line's foot */
      const places = [[0, -16], [0, 16 + size], [1, size * .36], [-1, size * .36], [0, -22 - size], [0, 34 + 2 * size], [0, -30 - 2 * size], [0, 52 + 3 * size]];
      let at                  = null, n = 0;
      for (const [side, dy] of places) {
        const x0 = side > 0 ? px + s + 9 : side < 0 ? px - s - 9 - tw : mid, box = [x0, py + dy - size, x0 + tw, py + dy + 4];
        n++;
        if (box[0] < vx0 + 2 || box[2] > vx1 - 2 || box[1] < vy0 + 1 || box[3] > vy1 - 1 || boxes.some((b) => hits(box, b, 3)) || marks.some((m, j) => j !== own && hits(box, m, 1))) continue;
        at = [x0, py + dy]; boxes.push(box); break;
      }
      if (!at) { at = [mid, clamp(py - 16, vy0 + size + 1, vy1 - 5)]; n = 1; }
      if (n > 4 || n <= 2 && Math.abs(at[0] + tw / 2 - px) > tw / 2) {
        const above = at[1] < py, ex = clamp(px, at[0], at[0] + tw);
        x.save(); x.strokeStyle = colour; x.globalAlpha = .55; x.lineWidth = 1.5;
        x.beginPath(); x.moveTo(px, py + (above ? -s - 3 : s + 3)); x.lineTo(ex, above ? at[1] + 6 : at[1] - size - 1); x.stroke(); x.restore();
      }
      /* (a plate of the glass's own dark under it: a name that has to lie over a closed runway's hatching, a cable
         or a dashed way is still read) */
      x.fillStyle = 'rgba(4,10,9,.8)'; x.fillRect(at[0] - 3, at[1] - size + 2, tw + 6, size + 3);
      x.fillStyle = colour; x.fillText(text, at[0], at[1]);
    };
    gnd.forEach((t     , gi        ) => {
      const px = V.X(t.x), py = V.Y(t.y), st = GROUND2[t.phase] || '', col = t.emergency ? INK.red : st ? INK.white : INK.cyan;
      x.save(); x.translate(px, py); x.rotate(t.heading || 0); x.fillStyle = col; x.strokeStyle = col; x.lineWidth = 2;
      x.beginPath();
      if (t.kind === 'helo') { x.moveTo(s, 0); x.lineTo(0, s * .8); x.lineTo(-s, 0); x.lineTo(0, -s * .8); x.closePath(); x.moveTo(s, 0); x.lineTo(s * 2, 0); x.stroke(); }
      else { x.moveTo(s * 1.6, 0); x.lineTo(-s, s * .8); x.lineTo(-s * .45, 0); x.lineTo(-s, -s * .8); x.closePath(); x.fill(); }
      x.restore();
      if (working === t.callsign) bracket(x, px, py, s + 9, INK.amber);
      if (other && within(other, t.x, t.y)) return;                 /* named in the window that has room for it */
      label(t.callsign + (st ? ' ' + st : ''), px, py, col, 22, gi);
    });
    for (const v of D.vehicles || []) {
      if (!v.moving || !within(V, v.x, v.y)) continue;
      const px = V.X(v.x), py = V.Y(v.y);
      x.fillStyle = INK.amber; x.fillRect(px - 4, py - 4, 8, 8);
      if (other && within(other, v.x, v.y)) continue;
      label(vehName(v), px, py, INK.amber, 20, -1);
    }
  }

  function drawSurface(x     , w        , h        , D     )       {
    titlePos(x, w, 'SURFACE MOVEMENT', D, 'ground', INK.cyan);
    const R = D.runway, F = D.field, A = F.apron, ps = padHalf(F);
    const south = Math.max(A.y1, F.tower.y) + 13;
    /* the whole field */
    const b = { x0: R.x0 - 70, y0: R.y - 82, x1: R.x1 + 70, y1: south }, k1 = (w - 20) / (b.x1 - b.x0), by = TOP + 6;
    const band       = { ...b, k: k1, X: (v) => 10 + (v - b.x0) * k1, Y: (v) => by + (v - b.y0) * k1 };
    const bandH = (b.y1 - b.y0) * k1;
    /* the apron and the pads, enlarged */
    const i = { x0: Math.min(A.x0, ...F.pads.map((p     ) => p.x - ps)) - 24, y0: F.taxiway.y - F.taxiway.w / 2 - 8, x1: A.x1 + 24, y1: south };
    const top2 = by + bandH + 36, k2 = Math.min((w - 20) / (i.x1 - i.x0), (h - top2 - 8) / (i.y1 - i.y0)), ox = (w - (i.x1 - i.x0) * k2) / 2;
    const inset       = { ...i, k: k2, X: (v) => ox + (v - i.x0) * k2, Y: (v) => top2 + (v - i.y0) * k2 };
    const working = (posOf(D, 'ground') || {}).working || null;

    x.save(); x.beginPath(); x.rect(10, by, w - 20, bandH); x.clip();
    const lettered = pavement(x, band, D, true);
    x.strokeStyle = INK.dim; x.lineWidth = 1.5; x.setLineDash([5, 5]); x.strokeRect(band.X(i.x0), band.Y(i.y0), (i.x1 - i.x0) * k1, (i.y1 - i.y0) * k1 - 2); x.setLineDash([]);
    /* the runway's state, written over it (and the callsigns keep clear of the words) */
    const held           = R.held || [], word = R.closed ? 'RWY ' + R.name + ' CLOSED ' + mmss(R.closedFor) : held.length ? 'RWY ' + R.name + '  ' + held.join(' ') : 'RWY ' + R.name + ' CLEAR';
    const wx = band.X((R.x0 + R.x1) / 2), wy = band.Y(R.y - R.w / 2) - 10;
    put(x, word, wx, wy, 24, R.closed ? INK.red : held.length ? INK.amber : INK.cyanDim, true, 'center');
    const ww = x.measureText(word).width;
    traffic(x, band, D, inset, working, lettered.concat([[wx - ww / 2, wy - 24, wx + ww / 2, wy + 4]]));
    x.restore();

    put(x, 'APRON AND PADS', 12, top2 - 10, 22, INK.dim, true);
    x.fillStyle = INK.rim; x.fillRect(210, top2 - 18, w - 222, 2);
    x.save(); x.beginPath(); x.rect(ox, top2, (i.x1 - i.x0) * k2, (i.y1 - i.y0) * k2); x.clip();
    traffic(x, inset, D, null, working, pavement(x, inset, D, false));
    x.restore();
  }

  /* ---- the flight progress strips -------------------------------------------------------------------------------- */

  /* Three bays, as a strip board has: what is to come, what is on its way out, what is on its way home. A strip is one
     sortie of the day's programme: its aircraft, their type, the programmed time, the task, and where each has got to
     in a controller's words. A departure's strip is blue, an arrival's buff, and an emergency's has a red edge.

     A sortie airborne stays in the departures for a quarter of an hour of the clock with the time it went, as a strip
     stays in its bay until the aircraft is off the frequency, and is then an arrival due at its time home. */
  const STRIPM = { airborneFor: .25 };
  /* Where a sortie has got to, for the bay its strip lies in and the word the programme gives it. The battle's own
     word is kept (due, forming, out, back, flown), but of a sortie it still calls forming the aircraft themselves say
     more, and they are read: the reaction force's helicopter flies its drill and comes back to its pad without ever
     leaving the field, so the battle never calls that sortie out (seen in the cab: her strip read INBOUND PAD 3 in
     the departures); and a pair in the climb is airborne before the second of them has gone from the radar. So, of a
     forming sortie: every aircraft on its way in or home again, 'back'; every aircraft off the ground, 'up'. */
  const HOME = ['inbound', 'final', 'goaround', 'rollout', 'stuck', 'towed', 'taxiin', 'padin', 'padded', 'shutdown', 'turn'];
  const aloft = (m     , byCall     )          => m.phase === 'away' || (m.phase === 'climb' || m.phase === 'lifting') && !!byCall[m.callsign] && airborne(byCall[m.callsign]);
  function stageOf(s     , byCall     )         {
    const ph        = s.phases || [];
    if (s.state !== 'forming' || !ph.length) return s.state;
    if (ph.every((m) => HOME.includes(m.phase))) return 'back';
    return ph.every((m) => aloft(m, byCall)) ? 'up' : 'forming';
  }
  const taskOf = (s     )         => up(s.what).replace(/^(A|AN|THE) /, '');
  const callsOf = (s     )         => (s.callsigns && s.callsigns.length ? s.callsigns[0] + s.callsigns.slice(1).map((c        ) => ' ' + tail(c)).join('') : up(s.flight));
  /* The hold a taxiing aircraft is making for: the link its way ends on. */
  function linkOf(t     , D     )         {
    const last = t && t.way && t.way.length ? t.way[t.way.length - 1] : null;
    const L = last ? (D.field.links || []).find((q     ) => Math.abs(q.x - last.x) < 2) : null;
    return L ? ' ' + L.id : '';
  }
  function phaseWord(m     , D     , t     )         {
    const at = m.stand != null ? 'ON STAND ' + (m.stand + 1) : m.pad != null ? 'ON PAD ' + (m.pad + 1) : 'PARKED';
    switch (m.phase) {
      case 'crew': return 'CREW OUT';
      case 'start': return 'START';
      case 'waittaxi': return 'READY TO TAXI';
      case 'taxiout': return 'TAXI' + linkOf(t, D);
      case 'hold': return 'HOLDING' + (typeof m.node === 'string' && /^H[A-Z]$/.test(m.node) ? ' ' + m.node[1] : '');
      case 'lineup': return 'LINED UP ' + D.runway.name;
      case 'roll': return 'ROLLING';
      case 'climb': case 'away': return 'AIRBORNE';
      case 'inbound': return 'INBOUND';
      case 'final': return 'FINAL';
      case 'goaround': return 'GO AROUND';
      case 'rollout': return 'LANDED';
      case 'stuck': return t && t.hook ? 'IN THE CABLE' : 'STOPPED ON THE RUNWAY';
      case 'towed': return 'UNDER TOW';
      case 'taxiin': return 'TAXI IN';
      case 'waitlift': return 'READY TO LIFT';
      case 'lifting': return t && airborne(t) ? 'AIRBORNE' : 'LIFTING';
      case 'padin': return 'INBOUND' + (m.pad != null ? ' PAD ' + (m.pad + 1) : '');
      case 'padded': case 'shutdown': case 'turn': case 'cold': return at;
      default: return up(m.phase);
    }
  }
  function stripLines(s     , D     , byCall     , bay        )           {
    if (bay === 'pending') return [];
    /* (On the scope, S3) the code the aircraft is squawking for its emergency goes on the strip, first, in red, as the
       controller writes it there when it is declared */
    if (s.sq) return ['SQ ' + s.sq + ' ' + (SQWORD[s.sq] || '')].concat(stripLines({ ...s, sq: null }, D, byCall, bay));
    if (s.state === 'out') return [bay === 'dep' ? 'AIRBORNE ' + hhmm(s.outAt) : 'DUE ' + hhmm(s.homeAt)];
    const ph        = s.phases || [], words = ph.map((m) => phaseWord(m, D, byCall[m.callsign]));
    if (!words.length) return [up(s.state)];
    /* one line when the whole flight is at the same thing; a line each, by its number, when they differ or when
       some of the flight are no longer on the sortie (the first home has shut down and been turned round) */
    if (ph.length >= (s.callsigns || []).length && words.every((q) => q === words[0])) return [words[0]];
    return ph.map((m, i) => tail(m.callsign) + ' ' + words[i]);
  }
  function drawStrips(x     , w        , h        , D     )       {
    titlePos(x, w, 'FLIGHT PROGRESS', D, 'ground', INK.white);
    const byCall      = {}; for (const t of D.tracks || []) byCall[t.callsign] = t;
    const bays        = [{ key: 'pending', name: 'PENDING', ink: INK.white, list: [] }, { key: 'dep', name: 'DEPARTURES', ink: INK.blue, list: [] }, { key: 'arr', name: 'ARRIVALS', ink: INK.buff, list: [] }];
    for (const s of D.strips || []) {
      const st = stageOf(s, byCall);
      if (st === 'due') bays[0].list.push(s);
      else if (st === 'forming' || st === 'up') bays[1].list.push(s);
      else if (st === 'out') bays[s.outAt != null && day(D.hour - s.outAt) < STRIPM.airborneFor ? 1 : 2].list.push(s);
      else if (st === 'back') bays[2].list.push(s);
    }
    const bw = (w - 16) / 3;
    bays.forEach((B, bi) => {
      const bx = 8 + bi * bw, sw = bw - 10;
      put(x, B.name, bx + 4, TOP + 34, 26, B.ink, true); put(x, String(B.list.length), bx + sw, TOP + 34, 26, INK.dim, true, 'right');
      x.fillStyle = B.ink; x.globalAlpha = .6; x.fillRect(bx, TOP + 44, sw, 2); x.globalAlpha = 1;
      let y = TOP + 56, shown = 0;
      for (const s of B.list) {
        const lines = stripLines(s, D, byCall, B.key), hh = 68 + lines.length * 30;
        if (y + hh > h - 30 && shown < B.list.length - 1 || y + hh > h - 4) break;
        x.save(); x.beginPath(); x.rect(bx, y, sw, hh); x.clip();
        x.globalAlpha = .13; x.fillStyle = B.ink; x.fillRect(bx, y, sw, hh); x.globalAlpha = 1;
        x.fillStyle = B.ink; x.fillRect(bx, y, 7, hh);
        put(x, hhmm(s.at), bx + sw - 10, y + 30, 24, B.ink, false, 'right');
        fitPut(x, callsOf(s), bx + 18, y + 30, 26, B.ink, sw - 18 - 86, true);
        fitPut(x, (s.model ? up(s.model) + '  ' : '') + taskOf(s), bx + 18, y + 58, 22, INK.dim, sw - 28);
        lines.forEach((t, i) => fitPut(x, t, bx + 18, y + 90 + i * 30, 26, s.sq && i === 0 ? INK.red : INK.white, sw - 28, true));
        x.restore();
        x.strokeStyle = s.emergency ? INK.red : B.ink; x.lineWidth = s.emergency ? 5 : 1.5; x.globalAlpha = s.emergency ? 1 : .65; x.strokeRect(bx + (s.emergency ? 2 : 0), y + (s.emergency ? 2 : 0), sw - (s.emergency ? 4 : 0), hh - (s.emergency ? 4 : 0)); x.globalAlpha = 1;
        y += hh + 8; shown++;
      }
      if (shown < B.list.length) put(x, '+' + (B.list.length - shown) + ' MORE', bx + 4, h - 8, 22, INK.dim, true);
      if (!B.list.length) put(x, 'NONE', bx + 4, TOP + 86, 24, INK.dim);
    });
  }

  /* ---- the programme and the net's log --------------------------------------------------------------------------- */

  const SORTIE                              = { due: 'DUE', forming: 'FORMING', up: 'AIRBORNE', out: 'AIRBORNE', back: 'RECOVERING', flown: 'FLOWN', scrubbed: 'SCRUBBED' };
  function drawProgramme(x     , w        , h        , D     )       {
    titlePos(x, w, 'PROGRAMME', D, 'assistant', INK.green);
    const list        = D.strips || [], now = day(D.hour), rows = 7;
    const byCall      = {}; for (const t of D.tracks || []) byCall[t.callsign] = t;
    put(x, 'TIME', 14, TOP + 32, 22, INK.dim, true); put(x, 'FLT', 108, TOP + 32, 22, INK.dim, true); put(x, 'AIRCRAFT', 172, TOP + 32, 22, INK.dim, true);
    put(x, 'TASK', 446, TOP + 32, 22, INK.dim, true); put(x, 'STATE', w - 14, TOP + 32, 22, INK.dim, true, 'right');
    /* a window of the day about now: the three before it and what comes after; but a sortie still in hand (forming,
       out, or coming back) is not run off the top of it, however late it is */
    const inHand = (s     )          => s.state === 'forming' || s.state === 'out' || s.state === 'back';
    let next = list.findIndex((s) => s.at > now); if (next < 0) next = list.length;
    let first = clamp(next - 3, 0, Math.max(0, list.length - rows));
    const oldest = list.findIndex(inHand); if (oldest >= 0 && oldest < first) first = oldest;
    const end = Math.min(list.length, first + rows);
    let y = TOP + 66;
    const line = () => { x.fillStyle = INK.amber; x.fillRect(10, y - 24, w - 20, 2); put(x, 'NOW ' + hhmm(now), w - 14, y - 4, 22, INK.amber, true, 'right'); y += 28; };
    for (let j = first; j < end; j++) {
      if (j === next) line();
      const s = list[j], live = inHand(s), c = live ? INK.green : s.state === 'due' ? INK.white : INK.dim;
      put(x, hhmm(s.at), 14, y, 26, c, live); put(x, up(s.flight), 108, y, 26, c, live);
      fitPut(x, s.callsigns && s.callsigns.length ? callsOf(s) : '-', 172, y, 26, c, 262, live);
      fitPut(x, taskOf(s), 446, y, 26, c, w - 446 - 190, live);
      const st = stageOf(s, byCall);
      put(x, SORTIE[st] || up(st), w - 14, y, 26, s.emergency ? INK.red : c, true, 'right');
      y += 31;
    }
    if (next >= end) line();
    /* the last six calls on the tower's net, the newest at the foot: how long ago, who to whom, what was said */
    const y0 = TOP + 66 + rows * 31 + 34;
    x.fillStyle = INK.rim; x.fillRect(10, y0 - 30, w - 20, 2);
    put(x, 'TOWER NET', 14, y0, 22, INK.dim, true);
    const calls        = (D.radio || []).slice(-6);
    if (!calls.length) { put(x, 'NOTHING HEARD', 160, y0, 22, INK.dim); return; }
    ink(x, 22, INK.white);
    const cw = x.measureText('0').width, cap = Math.floor((w - 28) / cw), room = Math.floor((h - y0 - 10) / 24);
    /* each call has up to two lines; when the six will not all go in, the oldest gives way whole */
    const said = calls.map((m) => {
      const age = m.t < 60 ? Math.round(m.t) + 'S' : Math.floor(m.t / 60) + 'M', head = age.padStart(4, ' ') + ' ' + up(m.from) + (m.to ? ' > ' + up(m.to) : '') + ': ';
      return { head, body: wrap(up(m.text), cap - head.length, cap - 5, 2) };
    });
    while (said.length > 1 && said.reduce((n, c) => n + Math.max(1, c.body.length), 0) > room) said.shift();
    let y1 = y0 + 28;
    for (const c of said) {
      put(x, c.head, 14, y1, 22, INK.green, true);
      c.body.forEach((t, i) => put(x, t, 14 + (i ? 5 : c.head.length) * cw, y1 + i * 24, 22, INK.white));
      y1 += Math.max(1, c.body.length) * 24;
    }
  }

  /* ---- fuel, bombs, vehicles, crews ------------------------------------------------------------------------------ */

  const tonnes = (kg        )         => ((kg || 0) / 1000).toFixed(1);
  /* What each of the field's parties is at, in words. The battle keeps these as short keys (src/airbase.ts: the
     bowsers', the crash crew's, the tug's, the drill's, the casualty party's and the supply run's steps); the display
     only says them in full, and a key it does not know is shown as it is. */
                                           
  const BOWSERW        = { idle: 'IDLE', toCab: 'DRIVER TO THE CAB', toCab2: 'DRIVER TO THE CAB', drive: 'DRIVING OUT', pump: 'PUMPING', home: 'RETURNING', refill: 'REFILLING' };
  const CRASHW        = { call: 'MOUNTING THE TENDER', standby: 'STANDING BY', toher: 'GOING TO THE AIRCRAFT', attend: 'WITH THE AIRCRAFT', board: 'MOUNTING UP', toreel: 'TO THE CABLE REELS',
    rewind: 'WINDING IN THE CABLE', home: 'RETURNING', done: 'STOOD DOWN' };
  const TUGW        = { idle: 'IDLE', cab: 'DRIVER TO THE CAB', go: 'GOING OUT', hitch: 'HITCHING ON', hitched: 'HITCHED ON', tow: 'TOWING', home: 'RETURNING' };
  const DRILLW        = { muster: 'MUSTERING ON THE LORRY', drive: 'DRIVING TO THE PADS', chalk: 'IN ITS CHALK AT THE PADS', emplane: 'EMPLANING', flight: 'IN FLIGHT', remount: 'REMOUNTING THE LORRY', home: 'RETURNING' };
  const CASEVACW        = { wait: 'WAITING FOR THE HELICOPTER', door: 'AT HER DOOR', carry: 'CARRYING THE CASUALTY IN' };
  const RUNW        = { cab: 'DRIVER TO THE CAB', out: 'DRIVING OUT', away: 'AWAY', in: 'COMING IN', unload: 'UNLOADING', home: 'RETURNING' };
  const word = (T       , s     )         => (s == null || s === '' ? '-' : T[s] || up(s));
  function drawField(x     , w        , h        , D     )       {
    titlePos(x, w, 'FIELD STATE', D, 'assistant', INK.amber);
    const St = D.stock || {}, f = clamp((St.fuel || 0) / Math.max(1, St.fuelMost || 1), 0, 1);
    put(x, 'FUEL', 16, TOP + 46, 28, INK.dim, true); put(x, tonnes(St.fuel) + ' T', 150, TOP + 48, 42, f < .25 ? INK.red : INK.white, true);
    x.fillStyle = INK.rim; x.fillRect(370, TOP + 20, w - 370 - 190, 30); x.fillStyle = f < .25 ? INK.red : INK.amber; x.fillRect(370, TOP + 20, (w - 370 - 190) * f, 30);
    put(x, 'OF ' + tonnes(St.fuelMost) + ' T', w - 16, TOP + 46, 26, INK.dim, false, 'right');
    put(x, 'BOMBS', 16, TOP + 96, 28, INK.dim, true); put(x, (St.airmun ?? 0) + ' LOADS', 150, TOP + 98, 42, INK.white, true);
    x.fillStyle = INK.rim; x.fillRect(10, TOP + 116, w - 20, 2);
    /* each bowser: what it is at, what it has aboard, and who it is fuelling */
    put(x, 'BOWSER', 16, TOP + 148, 22, INK.dim, true); put(x, 'STATE', 150, TOP + 148, 22, INK.dim, true); put(x, 'LOAD', 520, TOP + 148, 22, INK.dim, true, 'right'); put(x, 'FUELLING', 560, TOP + 148, 22, INK.dim, true);
    (D.bowsers || []).slice(0, 4).forEach((b     , i        ) => {
      const y = TOP + 182 + i * 32, busy = b.state !== 'idle', c = busy ? INK.amber : INK.white;
      put(x, String(i + 1), 16, y, 28, c, true); fitPut(x, word(BOWSERW, b.state), 150, y, 28, c, 290, true);
      put(x, tonnes(b.load) + ' T', 520, y, 28, c, false, 'right'); put(x, b.job ? up(b.job) : '-', 560, y, 28, c, true);
    });
    x.fillStyle = INK.rim; x.fillRect(10, TOP + 296, w - 20, 2);
    const Cr = D.crash, doing = D.doing || {};
    const rows                                  = [
      ['CRASH CREW', Cr ? up(Cr.callsign) + '  ' + (Cr.kind === 'practice' ? 'PRACTICE  ' : '') + word(CRASHW, Cr.state) + '  ' + Cr.men + ' MEN' : 'NOT CALLED' + (D.practice ? '  A PRACTICE ENGAGEMENT IS ASKED FOR' : ''), Cr ? (Cr.kind === 'practice' ? INK.amber : INK.red) : INK.white],
      ['STANDBY', D.standby ? up(D.standby) : '-', D.standby ? INK.amber : INK.white],
      ['TUG', word(TUGW, D.tug), D.tug && D.tug !== 'idle' ? INK.amber : INK.white],
      ['DRILL', word(DRILLW, doing.drill), doing.drill ? INK.amber : INK.white],
      ['CASEVAC', word(CASEVACW, doing.casevac), doing.casevac ? INK.amber : INK.white],
      ['SUPPLY RUN', word(RUNW, doing.run), doing.run ? INK.amber : INK.white],
    ];
    rows.forEach(([name, text, c], i) => { const y = TOP + 332 + i * 34; put(x, name, 16, y, 26, INK.dim, true); fitPut(x, text, 220, y, 28, c, w - 236, true); });
    x.fillStyle = INK.rim; x.fillRect(10, TOP + 516, w - 20, 2);
    /* the day's counts */
    const N = D.stats || {};
    put(x, 'TODAY', 16, TOP + 550, 24, INK.dim, true);
    put(x, 'DEP ' + (N.departures || 0) + '   ARR ' + (N.arrivals || 0) + '   GO-AROUNDS ' + (N.goArounds || 0) + '   HELD ' + (N.holds || 0), 130, TOP + 550, 26, INK.white, true);
    put(x, 'LIFTS ' + (N.lifts || 0) + '   PAD LANDINGS ' + (N.padLandings || 0) + '   EMERGENCIES ' + (N.emergencies || 0) + '   CLOSED ' + mmss(N.closedFor || 0), 130, TOP + 584, 26, INK.white, true);
  }

  /* ---- the two overhead ------------------------------------------------------------------------------------------ */

  function drawClock(x     , w        , h        , D     )       {
    title(x, w, up(D.tower && D.tower.name), 'LOCAL TIME', INK.amber);
    put(x, hhmmss(D.hour), w / 2, TOP + 252, 250, INK.amber, true, 'center');
    const W = D.wind || {};
    put(x, 'WIND ' + pad(W.from || 0, 3) + '/' + pad(W.kt || 0, 2) + ' KT', w / 2, TOP + 440, 128, INK.green, true, 'center');
  }

  function drawStatus(x     , w        , h        , D     )       {
    const R = D.runway, T = D.tower || {}, Cr = D.crash, held           = R.held || [];
    /* the field's emergency in hand, or (S3) one squawked by an aircraft of the field's in the air (radar.ts emergencyOf) */
    const em = Cr && Cr.kind !== 'practice' ? Cr : (D.tracks || []).find((t     ) => t.sq && !t.gnd) || null;
    title(x, w, 'RUNWAY STATE', T.manned ? (T.hands ? 'TOWER BY HAND' : 'TOWER MANNED') : 'TOWER UNMANNED', R.closed ? INK.red : em ? INK.amber : INK.green);
    if (R.closed) fitPut(x, 'RUNWAY CLOSED ' + mmss(R.closedFor), w / 2, TOP + 172, 132, INK.red, w - 40, true, 'center');
    else fitPut(x, 'RUNWAY ' + R.name + ' OPEN', w / 2, TOP + 172, 132, INK.green, w - 40, true, 'center');
    if (em) fitPut(x, 'EMERGENCY  ' + em.callsign + (em.sq && em.sq !== '7700' ? '  ' + em.sq : ''), w / 2, TOP + 326, 116, INK.amber, w - 40, true, 'center');
    else if (held.length) fitPut(x, 'OCCUPIED  ' + held.join('  '), w / 2, TOP + 326, 104, INK.white, w - 40, true, 'center');
    else if (!R.closed) fitPut(x, 'CLEAR', w / 2, TOP + 326, 104, INK.greenDim, w - 40, true, 'center');
    const foot = R.closed ? up(R.closed) : Cr && !em ? 'PRACTICE ENGAGEMENT  ' + Cr.callsign : D.standby ? up(D.standby) : '';
    if (foot) fitPut(x, foot, w / 2, TOP + 452, 64, R.closed ? INK.red : INK.amber, w - 40, true, 'center');
  }

  /* ---- the twelve -------------------------------------------------------------------------------------------------- */

  const DRAW                                                                                                   = {
    radar: { name: 'the tower radar', draw: (x, w, h, D, S) => { drawScope(x, w, h, D, S, RADAR); titlePos(x, w, 'TWR RADAR 10NM  RWY ' + D.runway.name, D, 'local', INK.green); } },
    runway: { name: 'the wind and runway display', draw: drawRunway },
    surface: { name: 'the surface movement display', draw: drawSurface },
    strips: { name: 'the flight progress strips', draw: drawStrips },
    programme: { name: 'the programme and the net log', draw: drawProgramme },
    field: { name: 'the field state display', draw: drawField },
    clock: { name: 'the clock', draw: drawClock },
    status: { name: 'the runway state board', draw: drawStatus },
    approach: { name: 'the approach radar', draw: (x, w, h, D, S) => { drawScope(x, w, h, D, S, APPROACH); title(x, w, 'APP RADAR 25NM  RWY ' + D.runway.name, hhmmss(D.hour), INK.green); } },
    tracks: { name: 'the track list', draw: drawTracks },
    par: { name: 'the precision approach radar', draw: drawPar },
    met: { name: 'the met display', draw: drawMet },
  };

  /* Each screen of the plan that this file can draw, with its canvas (made when it is first drawn), its texture (made
     by the renderer's pass), when it was last drawn and what its display remembers. */
  let LIST               = null;
  const BY                        = {};
  function screens()        {
    if (LIST) return LIST;
    const A = model();
    if (!A || !A.cabScreens) return [];
    const L = A.cabScreens().filter((p     ) => DRAW[p.id]).map((p     ) => {
      const d = p.w > .7 ? CAB.densityFar : CAB.density;
      return { id: p.id, plan: p, room: p.room, name: DRAW[p.id].name, draw: DRAW[p.id].draw, pw: Math.round(p.w * d / 16) * 16, ph: Math.round(p.h * d / 16) * 16,
        canvas: null, g: null, tex: null, at: -1e9, dirty: false, mem: null, warned: false };
    });
    if (!L.length) return L;
    for (const S of L) BY[S.id] = S;
    return (LIST = L);
  }
  function ctxOf(S     )      {
    if (!S.g) {
      S.canvas = document.createElement('canvas'); S.canvas.width = S.pw; S.canvas.height = S.ph;
      S.g = S.canvas.getContext('2d'); S.g.fillStyle = '#000'; S.g.fillRect(0, 0, S.pw, S.ph);
      live.made = true;
    }
    return S.g;
  }

  const live      = { sim: null, D: null, readAt: -1e9, seen: { cab: false, approach: false }, draws: 0, uploads: 0, reads: 0, made: false };
  /* The field's state, read at most four times a second however many screens ask. */
  function data(now        , force          )      {
    const sim = root.sim;
    if (!CAB.on || !sim || !sim.airbase || !sim.place || !sim.airbaseTowerData) return null;
    if (live.sim !== sim) { live.sim = sim; live.D = null; for (const S of screens()) { S.mem = null; S.at = -1e9; } }
    if (force || !live.D || now - live.readAt >= CAB.draw * 1000 - 30) { live.D = sim.airbaseTowerData(); live.readAt = now; live.reads++; }
    return live.D;
  }
  /* One screen's picture on a canvas, in the screen's own pixels: the casing, the glass, the drawing clipped to the
     glass, a thin line round it. */
  function picture(x     , S     , D     )       {
    const b = CAB.bezel, w = S.pw - 2 * b, h = S.ph - 2 * b;
    x.save();
    x.fillStyle = INK.casing; x.fillRect(0, 0, S.pw, S.ph);
    x.translate(b, b); x.beginPath(); x.rect(0, 0, w, h); x.clip();
    x.fillStyle = INK.glass; x.fillRect(0, 0, w, h);
    try { S.draw(x, w, h, D, S); }
    catch (e) { if (!S.warned) { S.warned = true; console.warn('Cinderline: the tower\'s ' + S.id + ' screen could not be drawn.', e); } }
    x.restore();
    x.globalAlpha = 1; x.setLineDash([]); x.strokeStyle = INK.rim; x.lineWidth = 2; x.strokeRect(b - 1, b - 1, w + 2, h + 2);
  }
  /* One screen drawn for the glass (its texture goes up on the next frame). */
  function paint(S     , D     , now        )       {
    if (!D) return;
    picture(ctxOf(S), S, D);
    S.at = now; S.dirty = true; live.draws++;
  }
  /* Every screen now, whatever the eye can see: for tests and frames. */
  function redraw()         {
    const now = performance.now(), D = data(now, true);
    if (!D) return 0;
    for (const S of screens()) paint(S, D, now);
    if (zoomId && BY[zoomId]) paintZoom(BY[zoomId], D);
    return screens().length;
  }
  /* A screen's picture, for tests and frames: its canvas and its rectangle of it (each screen has a canvas of its own,
     so the rectangle is the whole of it). Nothing is made for it while no airfield is open. */
  function canvasOf(id        )      {
    screens();
    const S = BY[id]; if (!S || !S.canvas && !atField()) return null;
    ctxOf(S);
    if (S.at < 0) paint(S, data(performance.now()), performance.now());
    return { canvas: S.canvas, x: 0, y: 0, w: S.pw, h: S.ph };
  }
  /* The screen whose centre is nearest a point, within arm's length of it: x, y on the map, z above the ground under
     the tower. (With no airfield open there are no screens to be near.) */
  function nearest(px        , py        , pz        )                {
    if (!atField()) return null;
    let best                = null, bd = CAB.near;
    for (const S of screens()) { const d = Math.hypot(S.plan.x - px, S.plan.y - py, S.plan.z - pz); if (d <= bd) { bd = d; best = S.id; } }
    return best;
  }

  /* ---- leaning in -------------------------------------------------------------------------------------------------- */

  /* A screen held large over the view is drawn again, by the same hand from the same reading of the field, on a
     canvas of the size it is held at: so it is exactly what is on the glass, and its letters are as sharp as the
     window allows (the glass's own canvas stretched to the window would be soft, and softer on a dense display).
     It keeps the screen's shape and fits the part of the window the page's own bars leave free (it lies under them,
     as the view does, so a bar would hide its edge): with that part `free` pixels high,
         k = min(0.94 window width / screen width, (free - the caption) / screen height). */
  let zoomId                = null, holder                        = null, zcan                           = null, zg             = null, caption                        = null;
  let lean                                                      = null;
  const overlayParent = ()              => { const c = document.querySelector('#battlefield'); return (c && c.parentElement) || document.body; };
  const Named = (S     )         => S.name.charAt(0).toUpperCase() + S.name.slice(1);
  const ZOOM = { caption: 52, top: ['uiTop', 'dirBar'], bottom: ['placeBar'] };   /* (the bars: ui-shell.js, director, places-ui.js) */
  /* Where the page's bars end at the top and begin at the bottom, as they are laid out now. */
  function freeBox()                                  {
    const H = root.innerHeight;
    const rect = (id        )                 => { const e = document.getElementById(id); return e && e.getClientRects().length ? e.getBoundingClientRect() : null; };
    let top = 0, bottom = H;
    for (const id of ZOOM.top) { const r = rect(id); if (r && r.height > 0 && r.bottom < H * .3 && r.bottom > top) top = r.bottom; }
    for (const id of ZOOM.bottom) { const r = rect(id); if (r && r.height > 0 && r.top > H * .6 && r.top < bottom) bottom = r.top; }
    return { top, bottom };
  }
  /* The large canvas laid out for the window as it is now; true when its size changed (which empties it). */
  function fitZoom(S     )          {
    if (!zcan || !holder) return false;
    const F = freeBox(), free = Math.max(120, F.bottom - F.top);
    holder.style.paddingTop = Math.round(F.top) + 'px'; holder.style.paddingBottom = Math.round(Math.max(0, root.innerHeight - F.bottom)) + 'px';
    const k = Math.max(.05, Math.min(root.innerWidth * .94 / S.pw, (free - ZOOM.caption) / S.ph)), dpr = Math.min(root.devicePixelRatio || 1, 2);
    const W = Math.max(2, Math.round(S.pw * k * dpr)), H = Math.max(2, Math.round(S.ph * k * dpr));
    if (zcan.width === W && zcan.height === H) return false;
    zcan.width = W; zcan.height = H; zcan.style.width = Math.round(S.pw * k) + 'px'; zcan.style.height = Math.round(S.ph * k) + 'px';
    return true;
  }
  function paintZoom(S     , D     )       {
    if (!zcan || !zg || !D) return;
    fitZoom(S);
    zg.setTransform(zcan.width / S.pw, 0, 0, zcan.height / S.ph, 0, 0);
    picture(zg, S, D);
  }
  function zoom(id               )                {
    screens();
    const S = id ? BY[id] : null;
    if (zoomId && (!S || S.id !== zoomId)) {
      if (holder) holder.style.display = 'none';
      zoomId = null; lean = null;
    }
    const now = performance.now(), D = S ? data(now) : null;
    if (!S || !D) return null;                                     /* (no such screen, or no airfield to show on it) */
    if (!holder) {
      holder = document.createElement('div'); holder.id = 'tower-cab-zoom';
      holder.style.cssText = 'position:fixed;inset:0;z-index:2;box-sizing:border-box;display:none;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:rgba(2,4,4,.66);pointer-events:none';
      const slot = document.createElement('div'); slot.style.cssText = 'line-height:0;box-shadow:0 0 0 2px #1c3531,0 12px 48px rgba(0,0,0,.6)';
      zcan = document.createElement('canvas'); zg = zcan.getContext('2d'); slot.appendChild(zcan);
      caption = document.createElement('div'); caption.style.cssText = 'font:bold 12px var(--ui-font,Arial);color:#f2c46b;background:rgba(18,26,30,.62);padding:4px 11px';
      holder.appendChild(slot); holder.appendChild(caption); overlayParent().appendChild(holder);
    }
    zoomId = S.id;
    paint(S, D, now); paintZoom(S, D);
    caption .textContent = Named(S) + (lean ? ' · E, or walk away, to step back' : '');
    holder.style.display = 'flex';
    return zoomId;
  }

  /* ---- the stair ----------------------------------------------------------------------------------------------------- */

  let dim                        = null;
  /* On the stair the view is nearly dark: the shaft is a concrete tube with a slit of glass every three metres. */
  function stairDim(s                                   )       {
    if (!s) { if (dim && dim.style.display !== 'none') dim.style.display = 'none'; return; }
    if (!dim) {
      dim = document.createElement('div'); dim.id = 'tower-cab-stair';
      dim.style.cssText = 'position:fixed;inset:0;z-index:2;display:none;flex-direction:column;align-items:center;justify-content:center;gap:6px;pointer-events:none;background:rgba(5,6,7,' + CAB.stairDim + ');color:#e9eef0;font:bold 15px var(--ui-font,Arial);text-align:center';
      dim.appendChild(document.createElement('div')); dim.appendChild(document.createElement('div'));
      (dim.lastChild               ).style.cssText = 'font-weight:normal;font-size:12px;color:#aeb9bc';
      overlayParent().appendChild(dim);
    }
    (dim.firstChild               ).textContent = 'On the tower stair';
    (dim.lastChild               ).textContent = Math.round(s.z) + ' m up, of ' + Math.round(s.top);
    dim.style.display = 'flex';
  }

  /* ---- the player's hands ------------------------------------------------------------------------------------------ */

  /* The screen a man means: of those within reach of his eye and facing him, the one nearest his line of sight (a man
     at a position stands between its two screens, as near to one as to the other: it is where he looks that says
     which). With no line of sight known, the nearest. His eye is over his feet, its height above his floor.
     `within` asks for more: only a screen he is looking at that closely (radians), and none if his look is not known. */
  function pickFor(u     , C     , within         )                {
    const z = ((u.routine && u.routine.z) || 0) + (C && C.eyeH > .3 ? C.eyeH : CAB.eye);
    const look = C && C.look && Number.isFinite(C.look.yaw) ? C.look : null;
    if (within != null && !look) return null;
    const gaze = within != null ? within : CAB.gaze;
    let best                = null, bv = Infinity;
    for (const S of screens()) {
      const s = S.plan, dx = s.x - u.x, dy = s.y - u.y, dz = s.z - z, d = Math.hypot(dx, dy, dz);
      if (d > CAB.reach) continue;
      const ct = Math.cos(s.tilt);
      if (dx * Math.cos(s.yaw) * ct + dy * Math.sin(s.yaw) * ct + dz * Math.sin(s.tilt) >= 0) continue;   /* he is behind its face */
      let v = d;
      if (look) {
        const cp = Math.cos(look.pitch || 0), off = Math.acos(clamp((dx * cp * Math.cos(look.yaw) + dy * cp * Math.sin(look.yaw) + dz * Math.sin(look.pitch || 0)) / (d || 1), -1, 1));
        if (off > gaze) continue;
        v = off;
      }
      if (v < bv) { bv = v; best = S.id; }
    }
    return best;
  }
  const atField = ()      => { const sim = root.sim; return CAB.on && sim && sim.airbase && sim.place ? sim : null; };
  /* At the stair's head E is the stair's, unless he is looking straight at a screen within his reach: the two
     displays hung overhead are in reach of where the stair puts him down, and a man who looks up at one and presses E
     must not find himself half a minute down the shaft. */
  const meantAtHead = (sim     , u     , C     )                => (sim.towerStairAt && sim.towerStairAt(u) === 'down' ? pickFor(u, C, CAB.gazeHead) : null);
  function handHint(u     , C     )                {
    const sim = atField();
    if (!sim || !u) return null;
    if (lean && lean.u === u && zoomId) return 'E: step back from ' + BY[zoomId].name;
    const meant = meantAtHead(sim, u, C);
    if (meant) return 'E: lean in to ' + BY[meant].name;
    const way = sim.towerStairAt ? sim.towerStairAt(u) : null;
    if (way === 'up') return 'E: climb to the cab';
    if (way === 'down') return 'E: go down the stair';
    if (sim.towerStairProgress && sim.towerStairProgress(u) != null) return null;
    const id = pickFor(u, C);
    return id ? 'E: lean in to ' + BY[id].name : null;
  }
  function handUse(u     , C     )                {
    const sim = atField();
    if (!sim || !u) return null;
    if (lean && lean.u === u && zoomId) { const name = BY[zoomId].name; zoom(null); return 'Stepped back from ' + name + '.'; }
    let id = meantAtHead(sim, u, C);
    if (!id) {
      const way = sim.towerStairUse ? sim.towerStairUse(u) : null;
      if (way === 'up') return 'Climbing the tower stair.';
      if (way === 'down') return 'Going down the tower stair.';
      if (sim.towerStairProgress && sim.towerStairProgress(u) != null) return 'On the tower stair.';
      id = pickFor(u, C);
    }
    if (!id) return null;
    if (!zoom(id)) return null;
    lean = { id, u, x: u.x, y: u.y };
    if (caption) caption.textContent = Named(BY[id]) + ' · E, or walk away, to step back';
    return 'Leaning in to ' + BY[id].name + '.';
  }
  if (root.CinderPOVControl && root.CinderPOVControl.onUse) root.CinderPOVControl.onUse({ hint: handHint, use: handUse });

  /* ---- each frame: the stair, the screen leant in to, and the screens due ----------------------------------------- */

  function upkeep(now        )       {
    const sim = atField();
    if (!sim) { if (zoomId) zoom(null); stairDim(null); return; }
    const PC = root.CinderPOVControl, u = PC && PC.active && PC.active() ? PC.man() : null;
    const k = u && sim.towerStairProgress ? sim.towerStairProgress(u) : null, A = model();
    stairDim(k == null || !A || !A.cab ? null : { z: (u.routine && u.routine.z) || 0, top: A.cab.z });
    /* the screen he leant in to is put away when he lets go, takes the stair, or walks off */
    if (lean && (lean.u !== u || k != null || Math.hypot(u.x - lean.x, u.y - lean.y) > CAB.away)) zoom(null);
    /* the screens due: the one held large first (on the glass and over the view, from one reading; and at once when
       the window has changed its size), then whichever has waited longest; never more than that in a frame */
    const due = (S     ) => (S.id === zoomId || live.seen[S.room]) && now - S.at >= CAB.draw * 1000;
    const Z = zoomId ? BY[zoomId] : null;
    if (Z && (fitZoom(Z) || due(Z))) { const D = data(now); paint(Z, D, now); paintZoom(Z, D); }
    let pick      = null;
    for (const S of screens()) if (S !== Z && due(S) && (!pick || S.at < pick.at)) pick = S;
    if (pick) paint(pick, data(now), now);
  }

  /* ---- the renderer's pass ----------------------------------------------------------------------------------------- */

  /* A screen in the world is a rectangle of its width and height about its centre c, facing along its normal. With its
     yaw a (the compass way it looks: 0 east, pi/2 south) and its tilt t (how far it leans back from upright):
         normal  n = ( cos a cos t,  sin a cos t,  sin t)
         up      u = (-cos a sin t, -sin a sin t,  cos t)
         right   r = ( sin a,       -cos a,        0    )      as a man looking at it has his right
     and a corner is  c + r (+-w/2) + u (+-h/2).  The canvas's top left goes to the corner at -r, +u. (A screen facing
     south has its right to the east: sin(pi/2) = 1.) Behind each is a dark plate a little larger, so that from behind
     a screen is its casing and not its picture the wrong way round. */
  const GL = root.CinderGL;
  if (GL && GL.scene && GL.internal) {
    const I = GL.internal, gl                         = I.gl, core = I.core;
    const VS = `#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec2 aUV;
uniform mat4 uMVP;out vec2 vUV;
void main(){vUV=aUV;gl_Position=uMVP*vec4(aP,1.);}`;
    /* A screen gives its own light: the picture is drawn as it is, whatever the hour. It is sampled half a level
       sharper than the renderer would choose: small letters seen from a position keep their edges, at the price of
       a little sparkle nobody will see on dark glass. */
    const FS = `#version 300 es
precision highp float;
in vec2 vUV;uniform sampler2D uScreen;out vec4 outColor;
void main(){outColor=vec4(texture(uScreen,vUV,-.5).rgb*1.05,1.);}`;
    let prog      = null, failed = false, vao                                = null, vb                     = null, builtFor      = null, plate                      = null, warned = false;
    const texture = ()               => {
      const t = gl.createTexture() ; gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      /* the desk's screens lie well back from upright and are seen along the glass: keep them sharp at that slant */
      const ext = gl.getExtension('EXT_texture_filter_anisotropic');
      if (ext) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 1));
      return t;
    };
    /* the plates first (one draw), then each screen's picture (its own texture) */
    function build(L       , sim     )       {
      const A = model(), g0 = I.hAt(A.cab.x, A.cab.y), plates           = [], faces           = [];
      const quad = (v          , p            , uv            ) => { for (const i of [0, 1, 2, 0, 2, 3]) v.push(p[i][0], p[i][1], p[i][2], uv[i][0], uv[i][1]); };
      for (const S of L) {
        const s = S.plan, ca = Math.cos(s.yaw), sa = Math.sin(s.yaw), ct = Math.cos(s.tilt), st = Math.sin(s.tilt);
        const n = [ca * ct, sa * ct, st], u = [-ca * st, -sa * st, ct], r = [sa, -ca, 0];
        const at = (a        , b        , out        ) => [s.x + r[0] * a + u[0] * b + n[0] * out, s.y + r[1] * a + u[1] * b + n[1] * out, g0 + s.z + r[2] * a + u[2] * b + n[2] * out];
        const hw = s.w / 2, hh = s.h / 2, m = CAB.lip, back = CAB.proud - CAB.back;
        quad(plates, [at(-hw - m, -hh - m, back), at(hw + m, -hh - m, back), at(hw + m, hh + m, back), at(-hw - m, hh + m, back)], [[.5, .5], [.5, .5], [.5, .5], [.5, .5]]);
        quad(faces, [at(-hw, -hh, CAB.proud), at(hw, -hh, CAB.proud), at(hw, hh, CAB.proud), at(-hw, hh, CAB.proud)], [[0, 1], [1, 1], [1, 0], [0, 0]]);
      }
      if (!vao) { vao = gl.createVertexArray(); vb = gl.createBuffer(); }
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(plates.concat(faces)), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
      gl.bindVertexArray(null);
      builtFor = sim;
    }
    /* Which room the eye can see. In a man's eyes or the free camera's: the cab's from within forty metres and above
       eight (from the ground the console's screens are faces turned to the sky), the approach room's from within
       fifteen. On the map: each with its room in the picture and a screen more than a dot. */
    function see()       {
      const A = model(), K = A.cab, P = I.POV, g0 = I.hAt(K.x, K.y);
      let cab = false, below = false;
      if (P && P.on) {
        const e = P.eye, B        = K.below || [];
        cab = e.z - g0 > CAB.seeCabAbove && Math.hypot(e.x - K.x, e.y - K.y, e.z - (g0 + K.z + 1.2)) < CAB.seeCab;
        if (B.length) { const bx = B.reduce((s2, q) => s2 + q.x, 0) / B.length, by = B.reduce((s2, q) => s2 + q.y, 0) / B.length; below = Math.hypot(e.x - bx, e.y - by, e.z - (g0 + 1)) < CAB.seeBelow; }
      } else {
        /* The map: a room's screens are redrawn while the room itself is in the picture and half a metre of screen
           is more than a dot (view.k, the renderer's scale, pixels a metre). The room is put through the frame's
           own matrix, at its own height: clip = MVP (x, y, z, 1), on the glass when |clip.x| and |clip.y| are
           within clip.w (a tenth over, for a room at the edge). It is the room and not the ground under it that is
           asked after: on the map a thing 14 m up is drawn well up the glass from its foot, and with the cab in the
           middle of a close view the tower's foot is off the bottom of it. (Seen in the page: the view turned and
           brought in on the cab, and its screens stood still.) */
        const v = I.view, m = I.MVP, big = !!v && v.k * (I.dpr || 1) * .5 >= CAB.mapPx;
        const onGlass = (x        , y        , z        )          => {
          if (!m) return !!v && x > v.x0 && x < v.x1 && y > v.y0 && y < v.y1;
          const cw = m[3] * x + m[7] * y + m[11] * z + m[15];
          return cw > 0 && Math.abs(m[0] * x + m[4] * y + m[8] * z + m[12]) <= cw * 1.1 && Math.abs(m[1] * x + m[5] * y + m[9] * z + m[13]) <= cw * 1.1;
        };
        const B        = K.below || [];
        cab = big && onGlass(K.x, K.y, g0 + K.z + 1.2);
        below = big && B.length > 0 && onGlass(B.reduce((s2, q) => s2 + q.x, 0) / B.length, B.reduce((s2, q) => s2 + q.y, 0) / B.length, g0 + 1);
      }
      live.seen.cab = cab; live.seen.approach = below;
    }
    /* The base left behind: the twelve pictures (nine million pixels, and as much again on the graphics card) are
       given back, so that an ordinary battle carries nothing of the tower's. They are made again when next seen. */
    function release()       {
      for (const S of LIST || []) { if (S.tex) { gl.deleteTexture(S.tex); S.tex = null; } S.canvas = null; S.g = null; S.at = -1e9; S.dirty = false; S.mem = null; }
      if (zcan) { zcan.width = 2; zcan.height = 2; }
      live.made = false; live.D = null; live.sim = null; builtFor = null;
    }
    GL.scene.add('opaque', (scope     ) => {
      const sim = root.sim;
      /* no airfield (or switched off): nothing, but for putting away whatever was up when the base was left */
      if (failed || !CAB.on || !sim || !sim.airbase || !sim.place) {
        if (zoomId || (dim && dim.style.display !== 'none')) upkeep(0);
        if (live.made) release();
        live.seen.cab = live.seen.approach = false;
        return;
      }
      const L = screens();
      if (!L.length) return;
      if (!scope) {
        see();
        try { upkeep(performance.now()); } catch (e) { if (!warned) { warned = true; console.warn('Cinderline: the tower\'s screens stopped.', e); } }
      }
      if (!prog) {
        try { prog = core.program(gl, VS, FS, 'tower-cab'); } catch (e) { failed = true; console.warn('Cinderline: the tower screens\' shader is unavailable.', e); return; }
      }
      if (builtFor !== sim) build(L, sim);
      gl.activeTexture(gl.TEXTURE7);
      gl.useProgram(prog.p); I.setCommon(prog, false);
      gl.uniform1i(prog.u.uScreen, 7);
      gl.disable(gl.BLEND); gl.depthMask(true); gl.disable(gl.CULL_FACE);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      if (!plate) {
        plate = gl.createTexture() ; gl.bindTexture(gl.TEXTURE_2D, plate);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([12, 14, 15, 255]));
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      }
      gl.bindVertexArray(vao);
      gl.bindTexture(gl.TEXTURE_2D, plate); gl.drawArrays(gl.TRIANGLES, 0, L.length * 6);
      L.forEach((S, i) => {
        if (!S.canvas) return;                                   /* never yet in view: only its plate */
        if (!S.tex) { S.tex = texture(); S.dirty = true; }
        gl.bindTexture(gl.TEXTURE_2D, S.tex);
        if (S.dirty) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, S.canvas); gl.generateMipmap(gl.TEXTURE_2D); S.dirty = false; live.uploads++; }
        gl.drawArrays(gl.TRIANGLES, (L.length + i) * 6, 6);
      });
      gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0);
    }, 'tower-cab');
  }

  root.CinderTowerCab = {
    zoom, zoomed: () => zoomId, nearest, redraw,
    screens: () => screens().map((S) => S.id),
    canvas: canvasOf,
    /* what each is called, the figures above, and how busy the module has been (tests: idle means none of these move) */
    name: (id        ) => { screens(); return BY[id] ? BY[id].name : null; },
    model: CAB,
    state: () => ({ seen: { ...live.seen }, draws: live.draws, uploads: live.uploads, reads: live.reads, zoomed: zoomId, leaning: !!lean, stair: !!(dim && dim.style.display !== 'none'), made: screens().filter((S) => S.canvas).length }),
    hands: { hint: handHint, use: handUse, pick: pickFor },
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
