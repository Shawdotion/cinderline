/* GENERATED from src/ops-room.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* ops-room.ts (7.2 The ops room; The command room 7.9.6): the base's operations room as a command centre. One battle is
   fought in the battle worker (battle-link.ts); you stand in the operations room of the headquarters block (places.js),
   watch it on the walls, and command from the plot table.

     THE WALL      six screens on the west wall, where the cork board was:
                     1 THE PICTURE   the company commander's picture: sections where their last SITREP put them, the enemy
                                     only as reported, each report fading with its age
                     2 UAV           the drone's camera over the hottest part of the field: what it sees, as it sees it
                     3 HELMET        one man's helmet, his facing up: his cone, his mates near him, what his own eyes and
                                     ears have, his rounds and his state
                     4 RADIO         the nets as they were heard, ours and theirs (intercepted), and the post's own
                     5 STRENGTH      each section as its last SITREP had it: men, wounded, ammunition, pressure, and age
                     6 THE BATTLE    the clock, where the battle is fought, how fast, how stale the picture is
     THE DESKS     a screen on each of the four desks along the north wall: one section each, its report and its net
     THE TABLE     the plot table (7.9.6): the picture big enough to stand round, and the post's own screen. Walk up to it
                   as yourself (you.ts) and press E: your hand is on the glass. Pick a section where its SITREP put it,
                   pick an order, touch the ground, and ZERO calls SUNRAY on the battalion net (post.ts). Each order is
                   drawn with where it has got to: CALLING, WITH SUNRAY, SENT (by radio, voice or runner), WILCO, or why
                   not. P gives the company to its commander's own plan or takes it into the post's hands; N and ENTER
                   put another war on the wall.
     THE CLOCK     a small screen over the east door: the battle's time
     THE AIR WALL  (The keep 7.15) two screens on the east wall either side of the clock, drawn by air-feeds.ts:
                     7 STRIKE CAM    the attack aircraft's targeting pod, thermal, laid on its aim point
                     8 COCKPIT       the view ahead of the same aircraft under its head-up display; the drone's nose
                                     camera when no aircraft is up
                   They have their own canvas and texture, redrawn twelve times a second while anything flies, so a
                   dive and a bank read as motion, and four times a second otherwise. The first war on the wall is the
                   company fight with the jets on call (fire support 'full'), so there is something in the air.

   How it is built. The wall's screens are one canvas (an atlas, 2048 x 1024), redrawn four times a second from two
   sources: the snapshot table the battle publishes every step (where every man is, which only the cameras use), and a
   read the page asks for twice a second (ops-board.ts: the picture, the sections, the radio, the helmet, the post's
   orders). The atlas goes up to the graphics card as one texture, and every screen is a quad that samples its own
   rectangle of it. The table has a canvas of its own at about three millimetres of glass a pixel (the 7.2 table, a
   corner of the atlas, had half the pixels each way and blurred to a man leaning over it), redrawn thirty times a
   second while a hand is on it and four times otherwise. Both are drawn in the battlefield renderer's opaque pass, so
   a man walking in front of the wall hides it, and they give their own light to the eye, which is what a screen in a
   dark room does.

   The base is the page's battle (window.sim); the watched battle is another, in the worker. The only things the room
   writes to the watched battle are the post's orders and the company's reins, and both go through the worker's
   whitelist at a step's boundary, as the map's own orders go. */
(function (root     ) {
  'use strict';
  if (typeof document === 'undefined') return;

  /* The wars the wall can show: the 7.2 company fight first, then the proof cases' other grounds (harness cases sk360,
     night240, big480), so each is a battle the proofs already fight. */
  const TAC = { aiProfile: 'tactical', weather: 'CLEAR', lighting: 'natural', fires: 'off', factions: ['coalition', 'federation'] };
  const WARS = [
    { key: 'air', label: 'THE WOODS, JETS ON CALL', line: 'the company fight with the guns and the attack aircraft on call',
      settings: { ...TAC, mode: 'skirmish', mapSize: 360, squads: 12, environment: 'woodland', timeOfDay: 'day', drones: 1, armour: 'auto', transport: 'seeded', fireSupport: 'full' } },
    { key: 'woods', label: 'THE WOODS BY DAY', line: 'a company a side, 360 m of woodland, a drone and the guns',
      settings: { ...TAC, mode: 'skirmish', mapSize: 360, squads: 12, environment: 'woodland', timeOfDay: 'day', drones: 1, armour: 'auto', transport: 'seeded', fireSupport: 'combined' } },
    { key: 'woodsNight', label: 'THE WOODS AT NIGHT', line: 'the same company fight after dark',
      settings: { ...TAC, mode: 'skirmish', mapSize: 360, squads: 12, environment: 'woodland', timeOfDay: 'night', drones: 1, armour: 'auto', transport: 'seeded', fireSupport: 'combined' } },
    { key: 'town', label: 'THE TOWN AT NIGHT', line: 'six sections in 240 m of streets, mortars on call',
      settings: { ...TAC, mode: 'skirmish', mapSize: 240, squads: 6, environment: 'urban', timeOfDay: 'night', drones: 0, armour: 'auto', transport: 'seeded', fireSupport: 'mortars' } },
    { key: 'big', label: 'THE BIG FIGHT', line: 'two dozen sections a side over 480 m of woods',
      settings: { ...TAC, mode: 'skirmish', mapSize: 480, squads: 24, environment: 'woodland', timeOfDay: 'day', drones: 1, armour: 'auto', transport: 'seeded', fireSupport: 'combined' } },
  ];

  const OPS = {
    team: 0,
    draw: 0.25,            // seconds between redraws of the screens
    ask: 0.5,              // seconds between reads of the board
    follow: 20,            // seconds on one man's helmet before the screen goes to the next leader
    uavSpan: 220,          // metres across the drone's picture
    airDraw: 1 / 12,       // seconds between redraws of the air wall while anything flies
    wars: WARS,
    battle: WARS[0].settings,   // the watched battle (7.2's name for it)
    table: {
      x: 16, y: 10, w: 3.8, h: 2.25, z: 0.95,   // the glass over the map table (places.js: the table 4 x 2.4 at 16,10, 0.9 high)
      reach: 0.8,          // metres from its edge a man can put a hand on it
      fast: 1 / 30,        // seconds between redraws while a hand is on it
      hand: 0.0021,        // metres of glass the hand moves for a count of the mouse
      pick: 18,            // pixels from a section's mark that pick it
      follow: 0.35,        // how far the eye goes after the hand, from the middle of the map
      fov: 1.2,            // radians top to bottom of the glance at the table (the hands' own view is 1.02)
      leanReach: 0.55,     // metres the head goes out over the glass, leant right in (EST: a man's reach bent at the hips)
      leanDrop: 0.45,      // ...and down
    },
  };

  /* Phosphor: what a screen in an operations room looks like. */
  const INK = { bg: '#06110f', panel: '#0a1917', line: '#173532', teal: '#4fd1c5', text: '#c9e9e4', dim: '#6f8f8a', amber: '#ffb84d',
    red: '#ff6a55', blue: '#5aa8ff', white: '#e8f4f2', grey: '#7a8b88' };

  /* ---- the atlas -------------------------------------------------------------------------------------------------- */

  const AW = 2048, AH = 1024;
                                                               
  const R = (x        , y        , w        , h        )       => ({ x, y, w, h });
  const A = {
    picture: R(0, 0, 512, 292), uav: R(512, 0, 512, 292), helmet: R(1024, 0, 512, 292),
    radio: R(0, 292, 512, 292), strength: R(512, 292, 512, 292), battle: R(1024, 292, 512, 292),
    desk: [R(1536, 0, 256, 160), R(1536, 160, 256, 160), R(1536, 320, 256, 160), R(1536, 480, 256, 160)],
    clock: R(1792, 0, 256, 160),
    black: R(2032, 1008, 16, 16),
  };
  /* the air wall's own canvas: two screens of 16 by 9 */
  const BW = 1536, BH = 432, B = { strike: R(0, 0, 768, 432), cockpit: R(768, 0, 768, 432) };
  let bcan                           = null, bg                                  = null;
  function airCanvas()                           {
    if (!bg) { bcan = document.createElement('canvas'); bcan.width = BW; bcan.height = BH; bg = bcan.getContext('2d') ; bg.fillStyle = '#000'; bg.fillRect(0, 0, BW, BH); }
    return bg;
  }

  let atlas                           = null, g                                  = null;
  function canvas()                           {
    if (!g) {
      atlas = document.createElement('canvas'); atlas.width = AW; atlas.height = AH;
      g = atlas.getContext('2d') ;
      g.fillStyle = '#000'; g.fillRect(0, 0, AW, AH);
    }
    return g;
  }

  /* The table's own canvas, the glass's shape (3.8 by 2.25 m) at about three millimetres a pixel. */
  const TW = 1280, TH = 758;
  let tcan                           = null, tg                                  = null;
  function tableCanvas()                           {
    if (!tg) {
      tcan = document.createElement('canvas'); tcan.width = TW; tcan.height = TH;
      tg = tcan.getContext('2d') ;
      tg.fillStyle = '#000'; tg.fillRect(0, 0, TW, TH);
    }
    return tg;
  }

  /* ---- the watched battle --------------------------------------------------------------------------------------- */

  const live      = {
    handle: null, mode: '', reason: null                 , board: null       , ground: null       , plates: null       ,
    radio: []         , since: -1, follow: null                 , followSince: 0, asking: false, askedAt: -1, drawnAt: -1,
    tableAt: -1, boardAt: 0, uav: null       , on: false, raf: 0, watchdog: 0, last: 0, error: '', war: 0, seed: 0,
    /* the air wall: each own aircraft as the board last had it (its attitude eased toward each new read), the bombs
       let go (kept after they land, for their flashes), the plates the cameras look at, when it was last drawn */
    air: new Map             (), blasts: []         , falling: new Map             (), airPlates: null       , airAt: -1, flying: false,
  };

  async function startBattle(seed        , settings      = OPS.battle)                {
    const L = root.CinderLink;
    if (!L) throw new Error('battle-link.js is not loaded');
    const spec = { settings, seed, autoplay: true, clocked: true };
    let handle      = null, reason                = null;
    try { const r = await L.start(spec, { error: (m     ) => { live.error = m.message; } }); handle = r.handle; reason = r.reason; }
    catch (e     ) { reason = String(e && e.message || e); }
    if (!handle) handle = L.local(spec, {});
    live.handle = handle; live.mode = handle.mode; live.reason = reason;
    handle.clock({ speed: 1 });
  }

  function stopBattle()       {
    if (live.handle) try { live.handle.stop(); } catch (e) { /* already gone */ }
    live.handle = null; live.board = null; live.ground = null; live.plates = null; live.radio = []; live.since = -1;
    live.follow = null; live.uav = null; live.asking = false;
    live.air = new Map(); live.blasts = []; live.falling = new Map(); live.airPlates = null;
  }

  function ask(now        )       {
    const h = live.handle;
    if (!h || live.asking) return;
    live.asking = true; live.askedAt = now;
    const time = h.picture && h.picture.cur ? h.picture.cur.time : 0;
    /* A new helmet every so often: the next section leader round. */
    if (live.board && time - live.followSince > OPS.follow) {
      const leaders = (live.board.sections || []).map((s     ) => s.leader).filter((x     ) => x != null);
      live.follow = null; live.followSince = time;
      if (leaders.length) live.follow = leaders[Math.floor(time / OPS.follow) % leaders.length];
    }
    h.ask('ops', { team: OPS.team, since: live.since, follow: live.follow, ground: !live.ground }).then((b     ) => {
      if (h !== live.handle) return;   // an answer from a war taken off the wall
      live.asking = false;
      if (!b) return;
      if (b.ground) { live.ground = b.ground; live.plates = plates(b.ground); live.airPlates = root.CinderAirFeeds ? root.CinderAirFeeds.plates(b.ground, live.plates.k) : null; }
      hearAir(b);
      for (const m of b.radio) { live.radio.push(m); if (m.ours && m.net === 'BATTALION') hear(m); }
      if (live.radio.length > 60) live.radio.splice(0, live.radio.length - 60);
      if (b.radio.length) live.since = b.radio[b.radio.length - 1].id;
      if (b.helmet && live.follow == null) { live.follow = b.helmet.id; live.followSince = b.time; }
      live.board = b; live.boardAt = performance.now();
    }, (e     ) => { if (h === live.handle) { live.asking = false; live.error = String(e && e.message || e); } });
  }

  /* What the board says of the aircraft: a new read replaces each one's place and aim; its pitch and roll are eased
     toward the new read as the frames go (a read comes twice a second, a frame twelve times); one gone from the board
     is gone. Bombs are kept by where and when they land, for a quarter of a minute after. */
  function hearAir(b     )       {
    const seen = new Set        ();
    for (const a of b.air || []) {
      seen.add(a.id);
      const o = live.air.get(a.id);
      if (o) { const keep = { pitch: o.pitch, roll: o.roll }; Object.assign(o, a, { readAt: b.time, wantPitch: a.pitch, wantRoll: a.roll }, keep); }
      else {
        live.air.set(a.id, Object.assign({}, a, { readAt: b.time, wantPitch: a.pitch, wantRoll: a.roll }));
        /* (the airbase 7.23) an aircraft has come up over the fight on the wall: it came from somewhere. The base's own
           field is asked for its alert pair (src/airbase.ts airbaseScramble), once for each aircraft the wall first
           sees; with no pair on the ground and ready, nothing goes, and the field says nothing. */
        const base = root.sim;
        if (base && base.airbaseScramble && base.place && base.place.key === 'base') base.airbaseScramble('close support for the company on the wall');
      }
    }
    for (const id of [...live.air.keys()]) if (!seen.has(id)) live.air.delete(id);
    /* a bomb whose landing time is known goes on the list at once; one falling is watched, and when it is gone from the
       board it has landed, at the point its sight worked out, between the last two reads (the later is taken) */
    const now = new Map             ();
    for (const m of b.bombs || []) {
      if (m.at != null) { if (!live.blasts.some((q     ) => q.k === m.k)) live.blasts.push({ k: m.k, x: m.ix, y: m.iy, at: m.at }); continue; }
      now.set(m.k, { ...m, readAt: b.time });
    }
    for (const [k, m] of live.falling) if (!now.has(k)) live.blasts.push({ k, x: m.ix, y: m.iy, at: b.time });
    live.falling = now;
    live.blasts = live.blasts.filter((q     ) => b.time - q.at < 15);
  }

  /* The room's loudspeaker: the battalion net, the post's own, heard as it came over the set (comms-ui.js's queue,
     radio-voice.js's voice), when the page's radio is on. The company's own nets are the company's: a headquarters hears
     them only as what comes up them. */
  function hear(m     )       {
    const R = root.CinderRadio;
    if (!R || !R.listening) return;
    R.enqueue({ text: m.text, fromCall: m.from, voiceId: 'net:' + m.from, quality: m.quality, relay: m.relay, stress: 0,
      channel: 'ground', priority: m.priority || 'priority', type: m.type });
  }

  /* ---- the ground, drawn once ------------------------------------------------------------------------------------- */

  /* Two plates of the battle's ground: the map's (dark, buildings outlined, for the picture and the table) and the
     camera's (the drone's electro-optical grey). The map's is drawn at the table's size, so the glass is sharp. */
  function plates(G     )      {
    const make = (style              , k        )                    => {
      const c = document.createElement('canvas'); c.width = Math.ceil(G.w * k); c.height = Math.ceil(G.h * k);
      const x = c.getContext('2d') ;
      const eo = style === 'eo';
      x.fillStyle = eo ? '#4a4d45' : '#0b1d1b'; x.fillRect(0, 0, c.width, c.height);
      if (eo) {   /* ground texture: a little noise so the camera's picture has grain */
        for (let i = 0; i < 9000; i++) { const v = 60 + ((i * 2654435761) >>> 24) % 30; x.fillStyle = `rgb(${v},${v + 3},${v - 4})`; x.fillRect(((i * 7919) % c.width), ((i * 104729) % c.height), 2, 2); }
      }
      for (const w of G.water) { x.fillStyle = eo ? '#2b2f30' : '#0d2a33'; x.fillRect(w[0] * k, w[1] * k, (w[2] - w[0]) * k, (w[3] - w[1]) * k); }
      x.lineCap = 'round';
      for (const r of G.roads) {
        x.strokeStyle = eo ? '#77786f' : '#1d3f3b'; x.lineWidth = Math.max(1, r.w * k);
        x.beginPath(); r.p.forEach((q          , i        ) => (i ? x.lineTo(q[0] * k, q[1] * k) : x.moveTo(q[0] * k, q[1] * k))); x.stroke();
      }
      x.fillStyle = eo ? '#2f332b' : '#103a2a';
      for (const t of G.trees) { x.beginPath(); x.arc(t[0] * k, t[1] * k, Math.max(.8, t[2] * k), 0, 6.2832); x.fill(); }
      for (const b of G.buildings) {
        const bx = (b[0] - b[2] / 2) * k, by = (b[1] - b[3] / 2) * k, bw = b[2] * k, bh = b[3] * k;
        x.fillStyle = eo ? '#8d8c84' : '#12302d'; x.fillRect(bx, by, bw, bh);
        x.strokeStyle = eo ? '#b5b3a8' : INK.teal; x.lineWidth = eo ? 1 : 1.2; x.strokeRect(bx + .5, by + .5, bw - 1, bh - 1);
      }
      return c;
    };
    const k = 1024 / Math.max(1, G.w, G.h);
    return { k, map: make('map', 1600 / Math.max(1, G.w, G.h)), eo: make('eo', k) };
  }

  /* ---- the screens ------------------------------------------------------------------------------------------------ */

  /* Each screen draws in its own coordinates, clipped to its rectangle, with a thin bezel left round it. */
  function pane(r      , draw                                                             )       {
    const x = canvas();
    x.save();
    x.fillStyle = '#020403'; x.fillRect(r.x, r.y, r.w, r.h);
    const b = 5;
    x.translate(r.x + b, r.y + b);
    x.beginPath(); x.rect(0, 0, r.w - 2 * b, r.h - 2 * b); x.clip();
    x.fillStyle = INK.bg; x.fillRect(0, 0, r.w - 2 * b, r.h - 2 * b);
    try { draw(x, r.w - 2 * b, r.h - 2 * b); } catch (e) { /* a screen that cannot draw shows its last picture */ }
    x.restore();
  }
  function title(x                          , w        , text        , right         , big          )       {
    const hh = big ? 26 : 20;
    x.fillStyle = INK.panel; x.fillRect(0, 0, w, hh);
    x.fillStyle = INK.teal; x.font = 'bold ' + (big ? 16 : 13) + 'px Consolas, monospace'; x.textBaseline = 'middle'; x.textAlign = 'left';
    x.fillText(text, 6, hh / 2 + .5);
    if (right) { x.textAlign = 'right'; x.fillStyle = INK.dim; x.fillText(right, w - 6, hh / 2 + .5); x.textAlign = 'left'; }
    x.textBaseline = 'alphabetic';
  }
  const mmss = (t        )         => { const s = Math.max(0, Math.floor(t)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const fade = (age        , life        )         => Math.max(.25, Math.min(1, 1 - age / life));

  /* A map fitted into a box: map metres to the box's pixels. */
  function fit(w        , h        , top        , G     ) {
    const k = Math.min(w / G.w, (h - top) / G.h), ox = (w - G.w * k) / 2, oy = top + (h - top - G.h * k) / 2;
    return { k, ox, oy, X: (v        ) => ox + v * k, Y: (v        ) => oy + v * k };
  }

  /* NATO symbols, much simplified: a friendly unit a rectangle, a hostile one a diamond. */
  function friendly(x                          , px        , py        , s        , label        , alpha        )       {
    x.globalAlpha = alpha;
    x.strokeStyle = INK.blue; x.fillStyle = 'rgba(90,168,255,.22)'; x.lineWidth = 1.5;
    x.fillRect(px - s, py - s * .65, 2 * s, 1.3 * s); x.strokeRect(px - s, py - s * .65, 2 * s, 1.3 * s);
    x.beginPath(); x.moveTo(px - s, py - s * .65); x.lineTo(px + s, py + s * .65); x.moveTo(px + s, py - s * .65); x.lineTo(px - s, py + s * .65); x.stroke();
    x.fillStyle = INK.white; x.font = (s > 10 ? 'bold 16' : '10') + 'px Consolas, monospace'; x.textAlign = 'center'; x.fillText(label, px, py - s - 6); x.textAlign = 'left';
    x.globalAlpha = 1;
  }
  function hostile(x                          , px        , py        , s        , alpha        , vehicle         , sound         )       {
    x.globalAlpha = alpha;
    x.strokeStyle = INK.red; x.fillStyle = 'rgba(255,106,85,.25)'; x.lineWidth = 1.5;
    if (sound) x.setLineDash([3, 2]);
    x.beginPath(); x.moveTo(px, py - s); x.lineTo(px + s, py); x.lineTo(px, py + s); x.lineTo(px - s, py); x.closePath(); x.fill(); x.stroke();
    x.setLineDash([]);
    if (vehicle) { x.beginPath(); x.ellipse(px, py, s * .55, s * .3, 0, 0, 6.2832); x.stroke(); }
    x.globalAlpha = 1;
  }

  /* The picture on a map fitted at f: the wall's first screen, and the table's map. */
  const callOf = (sec     ) => sec.call.replace(/^\w+\s/, '') + (sec.report.age > 25 ? ' ' + Math.round(sec.report.age) + 's' : '');
  function plotPicture(x                          , f     , G     , s        )       {
    const b = live.board;
    x.drawImage(live.plates.map, f.ox, f.oy, G.w * f.k, G.h * f.k);
    /* the grid, a hundred metres a square, numbered as the radio gives grids */
    x.strokeStyle = 'rgba(79,209,197,.18)'; x.lineWidth = 1;
    for (let v = 0; v <= G.w; v += 100) { x.beginPath(); x.moveTo(f.X(v), f.Y(0)); x.lineTo(f.X(v), f.Y(G.h)); x.stroke(); }
    for (let v = 0; v <= G.h; v += 100) { x.beginPath(); x.moveTo(f.X(0), f.Y(v)); x.lineTo(f.X(G.w), f.Y(v)); x.stroke(); }
    if (!b) return;
    for (const c of b.picture) hostile(x, f.X(c.x), f.Y(c.y), s * (.7 + .3 * c.confidence), fade(c.age, 70), c.vehicle, c.source === 'sound');
    for (const sec of b.sections) if (sec.report) friendly(x, f.X(sec.report.x), f.Y(sec.report.y), s, callOf(sec), fade(sec.report.age, 120));
  }

  function drawPicture(r      )       {
    pane(r, (x, w, h) => {
      const b = live.board, G = live.ground;
      title(x, w, '1  THE PICTURE', b ? (b.picture.length + ' reports') : 'waiting');
      if (!G || !live.plates) return;
      plotPicture(x, fit(w, h, 22, G), G, 6);
      if (!b) return;
      const oldest = b.picture.reduce((m        , c     ) => Math.max(m, c.age), 0);
      x.fillStyle = INK.dim; x.font = '10px Consolas, monospace';
      x.fillText('enemy as reported, faded by age · oldest ' + Math.round(oldest) + ' s · dashed: heard, not seen', 6, h - 6);
    });
  }

  /* The drone looks where the fighting is: at the newest report, easing across rather than jumping. */
  function drawUav(r      )       {
    pane(r, (x, w, h) => {
      const p = live.handle && live.handle.picture, G = live.ground, b = live.board;
      title(x, w, '2  UAV · EO', 'own drone');
      if (!p || !p.cur || !G || !live.plates) return;
      let want = { x: G.w / 2, y: G.h / 2 };
      if (b && b.picture.length) { const c = b.picture.reduce((a     , c     ) => (c.age < a.age ? c : a)); want = { x: c.x, y: c.y }; }
      const v = live.uav || (live.uav = { ...want });
      v.x += (want.x - v.x) * .08; v.y += (want.y - v.y) * .08;
      const span = OPS.uavSpan, k = w / span, X = (q        ) => w / 2 + (q - v.x) * k, Y = (q        ) => h / 2 + 10 + (q - v.y) * k;
      const pk = live.plates.k;
      x.drawImage(live.plates.eo, (v.x - span / 2) * pk, (v.y - span / 2 * h / w) * pk, span * pk, span * h / w * pk, 0, 10 + 0, w, h);
      const CS = root.CinderSnapshot, f = p.cur, c = f.men.col;
      for (let i = 0; i < f.menRows; i++) {
        const fl = c.flags[i];
        if (fl & (CS.FLAG.inVehicle | CS.FLAG.editorRemoved)) continue;
        const px = X(p.manX(i)), py = Y(p.manY(i));
        if (px < -4 || py < 0 || px > w + 4 || py > h + 4) continue;
        const alive = fl & CS.FLAG.alive, down = fl & CS.FLAG.down;
        /* the camera sees men, not sides: warm bodies white-hot, the dead cooling grey */
        x.fillStyle = !alive ? '#6d6d66' : down ? '#bdbdb2' : '#f2f2e8';
        x.beginPath(); x.arc(px, py, alive && !down ? 2.2 : 1.6, 0, 6.2832); x.fill();
        if (c.shotAt[i] >= 0 && f.time - c.shotAt[i] < .25) { x.fillStyle = '#ffffff'; x.beginPath(); x.arc(px, py, 4.5, 0, 6.2832); x.fill(); }
      }
      const o = f.objects.col;
      for (let i = 0; i < f.objectRows; i++) {
        if (!(o.flags[i] & CS.OBJ_FLAG.whole) || o.flags[i] & CS.OBJ_FLAG.departed) continue;
        const px = X(o.x[i]), py = Y(o.y[i]);
        if (px < 0 || py < 0 || px > w || py > h) continue;
        x.save(); x.translate(px, py); x.rotate(o.angle[i] || 0); x.fillStyle = '#d6d5cb'; x.fillRect(-3.5, -1.8, 7, 3.6); x.restore();
      }
      /* the reticle and the numbers a drone's operator reads */
      x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 1;
      x.beginPath(); x.moveTo(w / 2 - 14, h / 2 + 10); x.lineTo(w / 2 - 5, h / 2 + 10); x.moveTo(w / 2 + 5, h / 2 + 10); x.lineTo(w / 2 + 14, h / 2 + 10);
      x.moveTo(w / 2, h / 2 - 4); x.lineTo(w / 2, h / 2 + 5); x.moveTo(w / 2, h / 2 + 15); x.lineTo(w / 2, h / 2 + 24); x.stroke();
      x.fillStyle = '#ffffff'; x.font = '10px Consolas, monospace';
      x.fillText('ALT 180 m  FOV ' + span + ' m', 6, 34);
      x.fillText('TGT ' + String(Math.round(v.x)).padStart(3, '0') + ' ' + String(Math.round(v.y)).padStart(3, '0'), 6, 47);
      x.textAlign = 'right'; x.fillText('T+' + mmss(f.time), w - 6, 34); x.textAlign = 'left';
      title(x, w, '2  UAV · EO', 'own drone');   // over the picture, which runs under the bar
    });
  }

  function drawHelmet(r      )       {
    pane(r, (x, w, h) => {
      const m = live.board && live.board.helmet, p = live.handle && live.handle.picture, G = live.ground;
      title(x, w, '3  HELMET' + (m ? ' · ' + m.call : ''), m ? m.name : '');
      if (!m || !p || !p.cur || !G || !live.plates) return;
      /* his facing up: rotate the ground about him, sixty metres ahead and twenty behind */
      const span = 80, k = (h - 22) / span, cx = w / 2, cy = h - 18 * k - 8;
      const rot = -(m.head ?? m.angle) - Math.PI / 2;
      x.save();
      x.beginPath(); x.rect(0, 22, w, h - 22); x.clip();
      x.translate(cx, cy); x.rotate(rot); x.scale(k, k); x.translate(-m.x, -m.y);
      const pk = live.plates.k;
      x.globalAlpha = .9; x.drawImage(live.plates.eo, 0, 0, live.plates.eo.width, live.plates.eo.height, 0, 0, live.plates.eo.width / pk, live.plates.eo.height / pk); x.globalAlpha = 1;
      /* his cone: what is in front of him */
      x.fillStyle = 'rgba(79,209,197,.16)';
      const a = m.head ?? m.angle;
      x.beginPath(); x.moveTo(m.x, m.y); x.arc(m.x, m.y, 60, a - .6, a + .6); x.closePath(); x.fill();
      /* his mates near him, from the table */
      const CS = root.CinderSnapshot, f = p.cur, c = f.men.col;
      for (let i = 0; i < f.menRows; i++) {
        if (c.team[i] !== OPS.team || !(c.flags[i] & CS.FLAG.alive) || c.id[i] === m.id) continue;
        const dx = p.manX(i) - m.x, dy = p.manY(i) - m.y;
        if (dx * dx + dy * dy > 70 * 70) continue;
        x.fillStyle = INK.blue; x.beginPath(); x.arc(p.manX(i), p.manY(i), 1.1, 0, 6.2832); x.fill();
      }
      /* what he has: his own observations, as he has them */
      for (const o of m.seen) {
        x.strokeStyle = o.source === 'sound' ? INK.amber : INK.red; x.lineWidth = .5;
        x.beginPath(); x.arc(o.x, o.y, 1.6, 0, 6.2832); x.stroke();
      }
      x.restore();
      x.fillStyle = INK.white; x.beginPath(); x.moveTo(cx, cy - 6); x.lineTo(cx + 4, cy + 4); x.lineTo(cx - 4, cy + 4); x.closePath(); x.fill();
      /* his card */
      x.fillStyle = 'rgba(6,17,15,.78)'; x.fillRect(0, 22, 168, 76);
      x.font = '10px Consolas, monospace'; x.fillStyle = INK.text;
      const mags = m.magazine ? ((m.rounds + m.reserve) / m.magazine).toFixed(1) : '-';
      const lines = [m.down ? 'DOWN' : !m.alive ? 'KILLED' : (m.intent || 'steady').toUpperCase(), 'HP ' + m.hp + '   MAGS ' + mags,
        'SUPP ' + bar(m.suppression) + '  FTG ' + bar(m.fatigue), 'SEES ' + m.seen.filter((o     ) => o.source !== 'sound').length + '  HEARS ' + m.seen.filter((o     ) => o.source === 'sound').length];
      lines.forEach((t, i) => { x.fillStyle = i === 0 && (m.down || !m.alive) ? INK.red : INK.text; x.fillText(t, 6, 36 + i * 15); });
    });
  }
  const bar = (v        )         => { const n = Math.round(Math.max(0, Math.min(1, v)) * 5); return '█'.repeat(n) + '░'.repeat(5 - n); };

  function drawRadio(r      , filter                      , small          )       {
    const lines = live.radio.filter(filter || (() => true));
    const fs = small ? 10 : 11, lh = small ? 13 : 14;
    const draw = (x                          , w        , h        ) => {
      x.font = fs + 'px Consolas, monospace'; x.textBaseline = 'alphabetic';
      const max = Math.floor((h - 26) / lh);
      const shown = lines.slice(-Math.max(1, Math.floor(max / 1.6)));
      /* one line for the header of a call, wrapped text under it; the battalion net, the post's own, in amber */
      const rows                                  = [];
      for (const m of shown) {
        const post = m.net === 'BATTALION';
        const col = !m.ours ? INK.grey : m.priority === 'flash' || m.priority === 'immediate' || post ? INK.amber : INK.text;
        rows.push({ t: mmss(m.time) + ' ' + (m.ours ? '' : '(int) ') + (m.from || '?') + (m.to ? ' > ' + m.to : '') + '  ' + (m.type || ''), c: m.ours ? (post ? INK.amber : INK.teal) : INK.grey });
        const words = String(m.text || '').toUpperCase().split(/\s+/);
        let cur = '  ';
        const cap = Math.floor((w - 8) / (fs * .55));
        for (const wd of words) { if ((cur + ' ' + wd).length > cap) { rows.push({ t: cur, c: col }); cur = '  ' + wd; } else cur += (cur.trim() ? ' ' : '') + wd; }
        if (cur.trim()) rows.push({ t: cur, c: col });
      }
      const vis = rows.slice(-max);
      vis.forEach((row, i) => { x.fillStyle = row.c; x.fillText(row.t, 5, 34 + i * lh); });
    };
    if (small) { draw(canvas(), r.w, r.h); return; }
    pane(r, (x, w, h) => { title(x, w, '4  RADIO · ALL NETS', live.radio.length ? live.radio.length + ' calls' : 'quiet'); draw(x, w, h); });
  }

  function drawStrength(r      )       {
    pane(r, (x, w, h) => {
      const b = live.board;
      title(x, w, '5  STRENGTH', 'by SITREP');
      if (!b) return;
      const secs = b.sections.slice(0, 12), row = Math.min(22, (h - 40) / Math.max(1, secs.length));
      x.font = '10px Consolas, monospace';
      secs.forEach((s     , i        ) => {
        const y = 28 + i * row, rp = s.report;
        x.fillStyle = INK.text; x.fillText(s.call.slice(0, 12), 5, y + 10);
        if (!rp) { x.fillStyle = INK.dim; x.fillText('no report', 100, y + 10); return; }
        const bw = 110;
        const men = rp.men - rp.wounded;
        x.fillStyle = INK.line; x.fillRect(100, y + 2, bw, 9);
        x.fillStyle = men >= rp.men * .75 ? INK.teal : men >= rp.men * .5 ? INK.amber : INK.red; x.fillRect(100, y + 2, bw * men / Math.max(1, rp.men), 9);
        x.fillStyle = INK.line; x.fillRect(220, y + 2, 60, 9); x.fillStyle = rp.ammo > .3 ? INK.text : INK.amber; x.fillRect(220, y + 2, 60 * rp.ammo, 9);
        x.fillStyle = INK.line; x.fillRect(290, y + 2, 60, 9); x.fillStyle = INK.red; x.fillRect(290, y + 2, 60 * Math.min(1, rp.pressure), 9);
        x.fillStyle = rp.age > 40 ? INK.amber : INK.dim;
        x.fillText(men + '/' + rp.men + (rp.wounded ? ' +' + rp.wounded + 'w' : '') + '  ' + Math.round(rp.age) + 's ' + (s.link === 'lost' ? 'NO LINK' : ''), 358, y + 10);
      });
      x.fillStyle = INK.dim; x.fillText('men up · ammunition · pressure · age of the report', 5, h - 6);
    });
  }

  function drawBattle(r      )       {
    pane(r, (x, w, h) => {
      const hd = live.handle;
      title(x, w, '6  THE BATTLE', WARS[live.war] ? WARS[live.war].label : '');
      if (!hd || !hd.picture || !hd.picture.cur) { x.fillStyle = INK.dim; x.font = '14px Consolas, monospace'; x.fillText('starting…', 10, 60); return; }
      const CS = root.CinderSnapshot, clock = hd.picture.snapshot.clock, f = hd.picture.cur;
      x.fillStyle = INK.white; x.font = 'bold 64px Consolas, monospace'; x.fillText(mmss(f.time), 14, 104);
      x.font = '12px Consolas, monospace'; x.fillStyle = INK.text;
      const age = live.boardAt ? (performance.now() - live.boardAt) / 1000 : 0;
      const n = [0, 0], d = [0, 0], c = f.men.col;
      for (let i = 0; i < f.menRows; i++) { const t = c.team[i] ? 1 : 0; if (c.flags[i] & CS.FLAG.alive) n[t]++; else d[t]++; }
      [
        'fought in ' + (live.mode === 'worker' ? 'the battle worker' : 'this page (' + (live.reason || 'no worker') + ')'),
        'speed ' + clock[CS.CLOCK.simRate].toFixed(2) + 'x   step ' + clock[CS.CLOCK.stepMs].toFixed(1) + ' ms',
        'board read ' + age.toFixed(1) + ' s ago',
        'ours on their feet ' + n[0] + ', lost ' + d[0],
        live.board && live.board.result ? 'RESULT: ' + String(live.board.result).toUpperCase() : live.error ? 'error: ' + live.error : '',
      ].forEach((t, i) => { x.fillStyle = i === 4 ? INK.amber : INK.text; x.fillText(t, 14, 132 + i * 17); });
    });
  }

  function drawDesk(r      , s     )       {
    pane(r, (x, w, h) => {
      title(x, w, s ? s.call : '—', s && s.report ? Math.round(s.report.age) + 's' : '');
      if (!s) return;
      x.font = '10px Consolas, monospace';
      const rp = s.report;
      x.fillStyle = INK.text;
      x.fillText(rp ? (rp.men - rp.wounded) + '/' + rp.men + ' up  ammo ' + Math.round(rp.ammo * 100) + '%' : 'no report', 5, 34);
      x.fillStyle = rp && rp.status ? INK.amber : INK.dim; x.fillText(String(rp && rp.status || s.task || '').toUpperCase().slice(0, 34), 5, 48);
      const mine = (m     ) => m.ours && (String(m.from || '').startsWith(s.call) || String(m.to || '').startsWith(s.call));
      x.save(); x.translate(0, 26); drawRadio({ x: 0, y: 0, w, h: h - 26 }, mine, true); x.restore();
    });
  }

  function drawClock(r      )       {
    pane(r, (x, w, h) => {
      const f = live.handle && live.handle.picture && live.handle.picture.cur;
      x.fillStyle = '#ff5a48'; x.font = 'bold 54px Consolas, monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(f ? mmss(f.time) : '--:--', w / 2, h / 2 + 4); x.textAlign = 'left';
      x.fillStyle = INK.dim; x.font = '10px Consolas, monospace'; x.textBaseline = 'alphabetic'; x.fillText('BATTLE TIME', 6, 14);
    });
  }

  /* The air wall. The aircraft on the strike camera is the one nearest its bombs' release: one already in hot, else
     the one closest to its aim. Its place now is the board's read carried on at its velocity (a read is at most half a
     second old, and an aircraft flies straight over so short a time). */
  function drawAir()       {
    const AF = root.CinderAirFeeds, p = live.handle && live.handle.picture, G = live.ground;
    const x = airCanvas();
    const t = p && p.cur ? p.cur.time : 0, night = (WARS[live.war].settings       ).timeOfDay === 'night';
    let pick      = null, best = Infinity;
    for (const a of live.air.values()) {
      a.pitch = a.pitch == null ? a.wantPitch : a.pitch + (a.wantPitch - a.pitch) * 0.35;
      a.roll = a.roll == null ? a.wantRoll : a.roll + (a.wantRoll - a.roll) * 0.35;
      const dt = Math.max(0, Math.min(1, t - a.readAt));
      a.nx = a.x + a.vx * dt; a.ny = a.y + a.vy * dt; a.nz = a.z + a.vz * dt;
      const d = (a.released ? 0 : 1e6) + (a.tx != null ? Math.hypot(a.tx - a.x, a.ty - a.y) : 5e5);
      if (d < best) { best = d; pick = a; }
    }
    const now = pick && { ...pick, x: pick.nx, y: pick.ny, z: pick.nz };
    /* with no aircraft, the drone's nose: the first drone the snapshot has */
    let drone      = null;
    if (!now && p && p.cur) { const o = p.cur.objects.col; for (let i = 0; i < p.cur.objectRows; i++) if (o.kind[i] === 6 && o.flags[i] & root.CinderSnapshot.OBJ_FLAG.whole) { drone = { x: o.x[i], y: o.y[i], z: Math.max(40, o.z[i] || 120), angle: o.angle[i] || 0, pitch: -0.42, roll: 0, call: 'UAV' }; break; } }
    live.flying = !!(now || drone);
    const screen = (r      , label        , right        , body                                                                      , idle        ) => {
      x.save(); x.fillStyle = '#020403'; x.fillRect(r.x, r.y, r.w, r.h);
      const bz = 5; x.translate(r.x + bz, r.y + bz); const w = r.w - 2 * bz, h = r.h - 2 * bz;
      x.beginPath(); x.rect(0, 0, w, h); x.clip(); x.fillStyle = INK.bg; x.fillRect(0, 0, w, h);
      try { if (body) body(x, w, h); else { x.fillStyle = INK.dim; x.font = 'bold 22px Consolas, monospace'; x.textAlign = 'center'; x.fillText(idle, w / 2, h / 2 + 8); x.textAlign = 'left'; } }
      catch (e) { /* a screen that cannot draw shows its last picture */ }
      title(x, w, label, right, true);
      x.restore();
    };
    const ok = AF && p && p.cur && G && live.airPlates;
    const recent = live.blasts.length ? 'last bomb ' + Math.round(t - Math.max(...live.blasts.map((q     ) => q.at))) + ' s ago' : 'no strikes yet';
    screen(B.strike, '7  STRIKE CAM', now ? now.call : recent, ok && now ? (c, w, h) => AF.strike(c, w, h, now, p, G, live.airPlates, live.blasts, t, night, [...live.falling.values()]) : null, 'NO AIRCRAFT ON STATION');
    screen(B.cockpit, '8  COCKPIT', now ? 'HUD · ' + now.call : drone ? 'UAV' : '', ok && (now || drone) ? (c, w, h) => AF.cockpit(c, w, h, now || drone, p, G, live.airPlates, live.blasts, t, night, !now) : null, 'NO FEED');
    airDirty = true;
  }

  function redraw()       {
    const b = live.board;
    drawPicture(A.picture); drawUav(A.uav); drawHelmet(A.helmet);
    drawRadio(A.radio); drawStrength(A.strength); drawBattle(A.battle);
    for (let i = 0; i < 4; i++) drawDesk(A.desk[i], b && b.sections[i]);
    drawClock(A.clock);
    const x = canvas(); x.fillStyle = '#000'; x.fillRect(A.black.x, A.black.y, A.black.w, A.black.h);
    dirty = true;
  }

  /* ---- the plot table: the post's own screen (The command room 7.9.6) ------------------------------------------ */

  /* What a hand on the glass is doing: the section picked, the order waiting for its ground, the cursor (in the table's
     pixels), who is at the table and from which side, the war on offer, a word on the glass. */
  const plot      = { sel: null                 , pend: null                 , cur: { x: TW * .3, y: TH / 2 }, at: null       ,
    war: 0, offer: false, word: '', wordUntil: 0, cam: null       , buttons: []          };
                                                                
  const ORDER                            = {
    KeyM: { key: 'move', label: 'MOVE', place: true }, KeyR: { key: 'rush', label: 'RUSH', place: true },
    KeyX: { key: 'assault', label: 'ASSAULT', place: true }, KeyG: { key: 'flank', label: 'FLANK', place: true },
    KeyF: { key: 'suppress', label: 'SUPPRESS', place: true }, KeyC: { key: 'cover', label: 'COVER', place: true },
    KeyH: { key: 'hold', label: 'HOLD', place: false }, KeyB: { key: 'withdraw', label: 'BREAK CONTACT', place: false },
  };
  const ORDER_KEYS = Object.keys(ORDER);
  const KIND_LABEL                             = {};
  for (const k of ORDER_KEYS) KIND_LABEL[ORDER[k].key] = ORDER[k].label;
  /* The map's box on the glass, and the column beside it. */
  const MAPBOX = { x: 10, y: 38, w: 736, h: TH - 48 };
  const SIDE = { x: 758, y: 38, w: TW - 768, h: TH - 48 };
  const mapFit = ()      => (live.ground ? fit(MAPBOX.w, MAPBOX.h, 0, live.ground) : null);
  /* the battle's metres under a pixel of the glass, or null off the map */
  function onMap(f     , px        , py        )                                  {
    const G = live.ground;
    if (!f || !G) return null;
    const mx = (px - MAPBOX.x - f.ox) / f.k, my = (py - MAPBOX.y - f.oy) / f.k;
    return mx >= 0 && my >= 0 && mx <= G.w && my <= G.h ? { x: mx, y: my } : null;
  }
  const say = (t        ) => { plot.word = t; plot.wordUntil = performance.now() + 4000; };

  const STATE                                                     = {
    calling: { word: 'CALLING SUNRAY', ink: INK.amber }, answered: { word: 'WITH SUNRAY', ink: INK.teal },
    sent: { word: 'SENT', ink: INK.teal }, wilco: { word: 'WILCO', ink: INK.white },
    overtaken: { word: 'OVERTAKEN', ink: INK.grey }, lost: { word: 'LOST', ink: INK.red },
    'no answer': { word: 'NO ANSWER', ink: INK.red }, 'not given': { word: 'NOT GIVEN', ink: INK.red },
  };
  function stateLine(o     )         {
    const s = STATE[o.state] || { word: String(o.state).toUpperCase() };
    if (o.state === 'calling') return s.word + (o.calls > 1 ? ' (CALL ' + o.calls + ')' : '');
    if (o.state === 'sent') return 'SENT ' + mmss(o.sent) + ' BY ' + String(o.by || 'radio').toUpperCase();
    if (o.state === 'wilco') return 'WILCO ' + mmss(o.wilco) + ' · ' + Math.round(o.wilco - o.issued) + ' S FROM HERE';
    return s.word + (o.why ? ': ' + String(o.why).toUpperCase() : '');
  }

  function drawTable()       {
    const x = tableCanvas(), b = live.board, G = live.ground;
    x.fillStyle = '#020403'; x.fillRect(0, 0, TW, TH);
    x.fillStyle = INK.bg; x.fillRect(5, 5, TW - 10, TH - 10);
    x.save(); x.translate(5, 5);
    const own = b ? b.own : true;
    title(x, TW - 10, 'PLOT · ' + (WARS[live.war] ? WARS[live.war].label : 'THE COMPANY PICTURE'),
      (b ? b.picture.length + ' reports · ' + mmss(b.time) : 'waiting') + '   THE COMPANY: ' + (own ? "SUNRAY'S OWN PLAN" : 'FROM THE POST'), true);
    x.restore();
    const f = mapFit();
    plot.buttons = [];
    if (G && live.plates && f) {
      x.save();
      x.translate(MAPBOX.x, MAPBOX.y);
      x.beginPath(); x.rect(0, 0, MAPBOX.w, MAPBOX.h); x.clip();
      plotPicture(x, f, G, 12);
      if (b) {
        /* SUNRAY's own section, and the one picked */
        for (const sec of b.sections) {
          if (!sec.report) continue;
          const px = f.X(sec.report.x), py = f.Y(sec.report.y);
          if (sec.leader != null && sec.leader === b.commander) { x.fillStyle = INK.amber; x.font = 'bold 14px Consolas, monospace'; x.textAlign = 'center'; x.fillText('SUNRAY', px, py + 30); x.textAlign = 'left'; }
          if (sec.key === plot.sel) { x.strokeStyle = INK.white; x.lineWidth = 2; x.beginPath(); x.arc(px, py, 20, 0, 6.2832); x.stroke(); }
        }
        /* the post's orders, each from where its section was last reported to its ground, with where it has got to */
        for (const o of b.orders || []) {
          if (o.ended >= 0 && b.time - o.ended > 90) continue;
          const sec = b.sections.find((s     ) => s.key === o.key);
          const st = STATE[o.state] || { word: o.state, ink: INK.dim };
          const from = sec && sec.report ? { x: f.X(sec.report.x), y: f.Y(sec.report.y) } : null;
          const to = o.at ? { x: f.X(o.at.x), y: f.Y(o.at.y) } : from;
          if (!to) continue;
          x.strokeStyle = st.ink; x.fillStyle = st.ink; x.lineWidth = 2;
          if (o.state === 'calling' || o.state === 'answered') x.setLineDash([7, 5]);
          if (from && o.at) {
            x.beginPath(); x.moveTo(from.x, from.y); x.lineTo(to.x, to.y); x.stroke();
            x.setLineDash([]);
            const a = Math.atan2(to.y - from.y, to.x - from.x);
            x.beginPath(); x.moveTo(to.x, to.y); x.lineTo(to.x - 12 * Math.cos(a - .4), to.y - 12 * Math.sin(a - .4)); x.lineTo(to.x - 12 * Math.cos(a + .4), to.y - 12 * Math.sin(a + .4)); x.closePath(); x.fill();
          } else { x.beginPath(); x.arc(to.x, to.y, 15, 0, 6.2832); x.stroke(); }
          x.setLineDash([]);
          x.font = 'bold 15px Consolas, monospace';
          x.fillText((KIND_LABEL[o.kind] || String(o.kind).toUpperCase()) + ' · ' + st.word, to.x + 10, to.y - 8);
        }
        /* an order waiting for its ground: a line from the section to the hand */
        const sel = plot.sel && b.sections.find((s     ) => s.key === plot.sel);
        if (sel && sel.report && plot.pend && plot.at) {
          x.strokeStyle = INK.amber; x.lineWidth = 2; x.setLineDash([4, 4]);
          x.beginPath(); x.moveTo(f.X(sel.report.x), f.Y(sel.report.y)); x.lineTo(plot.cur.x - MAPBOX.x, plot.cur.y - MAPBOX.y); x.stroke(); x.setLineDash([]);
        }
      }
      x.restore();
    }
    drawSide(x, b);
    /* the hand on the glass */
    if (plot.at) {
      const cx = plot.cur.x, cy = plot.cur.y;
      x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 2;
      x.beginPath(); x.moveTo(cx - 16, cy); x.lineTo(cx - 5, cy); x.moveTo(cx + 5, cy); x.lineTo(cx + 16, cy);
      x.moveTo(cx, cy - 16); x.lineTo(cx, cy - 5); x.moveTo(cx, cy + 5); x.lineTo(cx, cy + 16); x.stroke();
      const m = onMap(f, cx, cy);
      if (m && G) {
        x.fillStyle = INK.white; x.font = 'bold 15px Consolas, monospace';
        x.fillText('GRID ' + String(Math.round(m.x / 10)).padStart(2, '0') + String(Math.round((G.h - m.y) / 10)).padStart(2, '0'), cx + 14, cy + 22);
      }
    }
    tableDirty = true;
  }

  /* The column beside the map: the section picked, the orders (each a button too), the post's orders sent and where
     each has got to, the company's reins, and the war on the wall. */
  function drawSide(x                          , b     )       {
    const L = SIDE.x, T0 = SIDE.y, Wd = SIDE.w;
    x.save();
    x.fillStyle = INK.panel; x.fillRect(L, T0, Wd, SIDE.h);
    x.font = 'bold 18px Consolas, monospace'; x.fillStyle = INK.teal; x.textBaseline = 'alphabetic';
    let y = T0 + 28;
    const sel = b && plot.sel ? b.sections.find((s     ) => s.key === plot.sel) : null;
    x.fillText(sel ? sel.call + (sel.leader === b.commander ? '  (SUNRAY)' : '') : 'PICK A SECTION', L + 12, y);
    x.font = '15px Consolas, monospace'; y += 24;
    if (sel && sel.report) {
      const rp = sel.report;
      x.fillStyle = INK.text; x.fillText((rp.men - rp.wounded) + '/' + rp.men + ' UP · AMMO ' + Math.round(rp.ammo * 100) + '% · ' + String(rp.status || 'no contact').toUpperCase().slice(0, 22), L + 12, y); y += 20;
      x.fillStyle = rp.age > 40 ? INK.amber : INK.dim; x.fillText('SITREP ' + Math.round(rp.age) + ' S OLD · LINK ' + String(sel.link || '?').toUpperCase(), L + 12, y);
    } else { x.fillStyle = INK.dim; x.fillText(b ? 'touch its mark on the map, or 1-9, or TAB' : 'waiting for the board', L + 12, y); y += 16; }
    y += 16;
    const bw = (Wd - 34) / 2, bh = 38;
    ORDER_KEYS.forEach((k, i) => {
      const o = ORDER[k], bx = L + 12 + (i % 2) * (bw + 10), by = y + Math.floor(i / 2) * (bh + 6);
      const on = plot.pend === o.key, can = !!sel;
      x.fillStyle = on ? '#3d3216' : can ? '#0f2724' : '#0b1615'; x.fillRect(bx, by, bw, bh);
      x.strokeStyle = on ? INK.amber : can ? INK.teal : INK.line; x.lineWidth = 1; x.strokeRect(bx + .5, by + .5, bw - 1, bh - 1);
      x.fillStyle = on ? INK.amber : can ? INK.text : INK.dim; x.font = 'bold 17px Consolas, monospace';
      x.fillText(k.slice(3) + '  ' + o.label, bx + 12, by + 26);
      plot.buttons.push({ x: bx, y: by, w: bw, h: bh, act: () => pick(o.key) });
    });
    y += 4 * (bh + 6) + 10;
    x.fillStyle = INK.dim; x.font = '14px Consolas, monospace';
    x.fillText(plot.pend ? 'now touch the ground for ' + KIND_LABEL[plot.pend] : 'HOLD and BREAK CONTACT go at once', L + 12, y); y += 24;
    x.fillStyle = INK.teal; x.font = 'bold 16px Consolas, monospace'; x.fillText("ZERO · THE POST'S ORDERS", L + 12, y);
    const list = b ? (b.orders || []).slice(-4).reverse() : [];
    x.font = '14px Consolas, monospace';
    if (!list.length) { y += 18; x.fillStyle = INK.dim; x.fillText('none yet', L + 12, y); }
    for (const o of list) {
      const st = STATE[o.state] || { ink: INK.dim };
      y += 21; x.fillStyle = INK.text; x.fillText(mmss(o.issued) + '  ' + String(o.key).slice(0, 10) + '  ' + (KIND_LABEL[o.kind] || o.kind), L + 12, y);
      y += 18; x.fillStyle = st.ink; x.fillText('   ' + stateLine(o).slice(0, 46), L + 12, y);
    }
    /* the company's reins, and the war on the wall */
    const own = b ? b.own : true, by2 = T0 + SIDE.h - 92;
    x.font = 'bold 14px Consolas, monospace';
    x.fillStyle = '#0f2724'; x.fillRect(L + 12, by2, Wd - 24, 38); x.strokeStyle = INK.teal; x.strokeRect(L + 12.5, by2 + .5, Wd - 25, 37);
    x.fillStyle = INK.text; x.fillText('P  THE COMPANY: ' + (own ? "SUNRAY'S OWN PLAN (OURS HOLD 90 S)" : 'FROM THE POST (HE PLANS NOTHING)'), L + 22, by2 + 25);
    plot.buttons.push({ x: L + 12, y: by2, w: Wd - 24, h: 38, act: () => reins() });
    const by3 = by2 + 46, war = WARS[plot.offer ? plot.war : live.war];
    x.fillStyle = plot.offer ? '#3d3216' : '#0f2724'; x.fillRect(L + 12, by3, Wd - 24, 38); x.strokeStyle = plot.offer ? INK.amber : INK.teal; x.strokeRect(L + 12.5, by3 + .5, Wd - 25, 37);
    x.fillStyle = plot.offer ? INK.amber : INK.text;
    x.fillText((plot.offer ? 'ENTER  PUT ON: ' : 'N  ON THE WALL: ') + war.label, L + 22, by3 + 25);
    plot.buttons.push({ x: L + 12, y: by3, w: Wd - 24, h: 38, act: () => (plot.offer ? goWar() : nextWar()) });
    /* a word on the glass */
    if (plot.word && performance.now() < plot.wordUntil) {
      x.font = 'bold 19px Consolas, monospace'; const tw = x.measureText(plot.word).width + 28;
      x.fillStyle = 'rgba(6,17,15,.92)'; x.fillRect(MAPBOX.x + MAPBOX.w / 2 - tw / 2, TH - 58, tw, 34);
      x.fillStyle = INK.amber; x.textAlign = 'center'; x.fillText(plot.word, MAPBOX.x + MAPBOX.w / 2, TH - 35); x.textAlign = 'left';
    }
    x.restore();
  }

  /* ---- what the hand does -------------------------------------------------------------------------------------- */

  function reported()        { return live.board ? live.board.sections.filter((s     ) => s.report) : []; }
  function choose(key               )       {
    plot.sel = key; plot.pend = null;
    const s = key && live.board && live.board.sections.find((q     ) => q.key === key);
    if (s) say(s.call + ' picked');
  }
  function pick(kind        )       {
    if (!plot.sel) { say('Pick a section first'); return; }
    const o = ORDER_KEYS.map((k) => ORDER[k]).find((q) => q.key === kind);
    if (!o) return;
    if (!o.place) { send(plot.sel, kind, null); return; }
    plot.pend = kind; say(o.label + ': touch the ground');
  }
  function send(key        , kind        , at     )       {
    const h = live.handle;
    if (!h) { say('No battle on the wall'); return; }
    h.call('postOrder', [OPS.team, key, kind, at ? { x: at.x, y: at.y } : null]);
    plot.pend = null;
    const s = live.board && live.board.sections.find((q     ) => q.key === key);
    say('ZERO calling SUNRAY: ' + (s ? s.call : key) + ', ' + (KIND_LABEL[kind] || kind));
    live.askedAt = -1e9;   // the next board as soon as it can be had, to show the call
  }
  function reins()       {
    const h = live.handle, own = live.board ? live.board.own : true;
    if (!h) return;
    h.call('setAutoplay', [!own]);
    say(own ? 'The company is the post\'s: SUNRAY passes ours on and plans nothing of his own' : 'The company is SUNRAY\'s again: ours hold ninety seconds');
    live.askedAt = -1e9;
  }
  function nextWar()       {
    plot.war = ((plot.offer ? plot.war : live.war) + 1) % WARS.length;
    plot.offer = plot.war !== live.war;
    say(WARS[plot.war].label + ': ' + WARS[plot.war].line + (plot.offer ? ' · ENTER puts it on' : ''));
  }
  async function goWar()                {
    if (!plot.offer) return;
    plot.offer = false;
    const war = plot.war;
    stopBattle();
    plot.sel = null; plot.pend = null;
    live.war = war;
    say('Putting ' + WARS[war].label + ' on the wall');
    await startBattle((live.seed + 7919 * (war + 1)) >>> 0, WARS[war].settings);
  }

  function click(button        )       {
    if (button === 2) { if (plot.pend) { plot.pend = null; say('Order dropped'); } else choose(null); return; }
    if (button !== 0) return;
    const cx = plot.cur.x, cy = plot.cur.y;
    for (const btn of plot.buttons) if (cx >= btn.x && cx <= btn.x + btn.w && cy >= btn.y && cy <= btn.y + btn.h) { btn.act(); return; }
    const f = mapFit(), m = onMap(f, cx, cy);
    if (!m) return;
    if (plot.sel && plot.pend) { send(plot.sel, plot.pend, m); return; }
    /* a section's mark under the hand */
    let best      = null, bd = OPS.table.pick;
    for (const s of reported()) {
      const d = Math.hypot(MAPBOX.x + f.X(s.report.x) - cx, MAPBOX.y + f.Y(s.report.y) - cy);
      if (d < bd) { bd = d; best = s; }
    }
    if (best) choose(best.key);
    else if (plot.sel) say('Now an order: M R X G F C H B');
  }

  function key(e               )          {
    if (e.ctrlKey || e.metaKey || e.altKey) return false;
    const c = e.code;
    if (c === 'Escape') { if (plot.pend || plot.offer) { plot.pend = null; plot.offer = false; say('Dropped'); return true; } return false; }
    if (c === 'KeyE' || c === 'Space') return false;
    if (e.repeat) return true;
    if (/^Digit[1-9]$/.test(c)) { const s = reported()[+c.slice(5) - 1]; if (s) choose(s.key); return true; }
    if (c === 'Tab') { const L = reported(); if (L.length) { const i = L.findIndex((s) => s.key === plot.sel); choose(L[(i + 1) % L.length].key); } return true; }
    if (ORDER[c]) { pick(ORDER[c].key); return true; }
    if (c === 'KeyP') { reins(); return true; }
    if (c === 'KeyN') { nextWar(); return true; }
    if (c === 'Enter' || c === 'NumpadEnter') { goWar(); return true; }
    return true;   // the rest of the keyboard is nobody's while the hand is on the glass
  }

  /* The table's glass in the world: the point of glass a pixel of its canvas is drawn on. */
  /* (the airbase 7.23) the compound no longer stands at its map's corner (places.js LAYOUTS.base.origin): everything the
     room places is written from the compound's own corner, as places.js writes its plan, and stands at the origin */
  const ORG = ()                           => { const s = root.sim, o = s && s.place && s.place.origin; return o || { x: 0, y: 0 }; };
  const T      = new Proxy(OPS.table, { get(t     , k        ) { return k === 'x' ? t.x + ORG().x : k === 'y' ? t.y + ORG().y : t[k]; } });
  const glassOf = (px        , py        ) => ({ x: T.x - T.w / 2 + px / TW * T.w, y: T.y - T.h / 2 + py / TH * T.h });

  /* Who can put a hand on it: a man at the base with the ops room open, within reach of its edge, facing it. */
  function reachOf(u     , C     )                                                                     {
    const sim = root.sim;
    if (!live.on || !sim || !sim.place || sim.place.key !== 'base' || !u) return null;
    const hw = 2, hh = 1.2;   // the table's own half sizes (places.js)
    const nx = Math.max(T.x - hw, Math.min(T.x + hw, u.x)), ny = Math.max(T.y - hh, Math.min(T.y + hh, u.y));
    const d = Math.hypot(u.x - nx, u.y - ny);
    if (d > T.reach) return null;
    const look = C && C.look ? C.look.yaw : (u.head ?? u.angle ?? 0);
    const to = Math.atan2(ny - u.y, nx - u.x), off = Math.abs(Math.atan2(Math.sin(to - look), Math.cos(to - look)));
    if (d > .05 && off > 1.25) return null;
    /* square to the edge he is at */
    const face = Math.abs(u.x - nx) > Math.abs(u.y - ny) ? (u.x < nx ? 0 : Math.PI) : (u.y < ny ? Math.PI / 2 : -Math.PI / 2);
    return { d, near: { x: nx, y: ny }, face };
  }

  const device = {
    key,
    look(dx        , dy        )       {
      if (!plot.at) return;
      /* his right and his forward on the glass: the hand goes where his hand would */
      const f = plot.at.face, rx = -Math.sin(f), ry = Math.cos(f), fx = Math.cos(f), fy = Math.sin(f);
      const k = T.hand;
      const wx = (rx * dx - fx * dy) * k, wy = (ry * dx - fy * dy) * k;
      plot.cur.x = Math.max(4, Math.min(TW - 4, plot.cur.x + wx / T.w * TW));
      plot.cur.y = Math.max(4, Math.min(TH - 4, plot.cur.y + wy / T.h * TH));
    },
    click,
    /* the wheel leans him in to read and back to take it all in */
    wheel(dy        )       { plot.lean = Math.max(0, Math.min(1, (plot.lean || 0) - dy * .0012)); },
    /* His eyes over the glass, standing at its edge: on the middle of the map, drawn a third of the way after his hand as
       a head follows a hand. From a man's height that takes in the map's depth and most of its width, as standing at a
       real table does; the eye's own field (a little wider than the screen's usual, as a man's is) is the glance. */
    cam(C     , dt        )      {
      if (!plot.at) return null;
      const e = C.cam;
      const GLi = root.CinderGL && root.CinderGL.internal;
      const z0 = (GLi && GLi.hAt ? GLi.hAt(T.x, T.y) : 0) + T.z;
      const hand = glassOf(plot.cur.x, plot.cur.y), mid = glassOf(MAPBOX.x + MAPBOX.w / 2, MAPBOX.y + MAPBOX.h / 2);
      /* leaning in (the wheel): the eye goes down and over towards the hand, and stays on it */
      const c = plot.cam || (plot.cam = { yaw: 0, pitch: -.5, lean: 0, fresh: true });
      const a = 1 - Math.exp(-(dt || .016) * 6);
      c.lean += ((plot.lean || 0) - c.lean) * a;
      const k = T.follow + (1 - T.follow) * c.lean;
      const tx = mid.x + (hand.x - mid.x) * k, ty = mid.y + (hand.y - mid.y) * k;
      const d0 = Math.hypot(tx - e.x, ty - e.y) || 1, reach = Math.min(d0 * .6, T.leanReach) * c.lean;
      const ex = e.x + (tx - e.x) / d0 * reach, ey = e.y + (ty - e.y) / d0 * reach, ez = e.z - T.leanDrop * c.lean;
      const yaw = Math.atan2(ty - ey, tx - ex), pitch = Math.atan2(z0 - ez, Math.hypot(tx - ex, ty - ey));
      if (c.fresh) { c.yaw = yaw; c.pitch = pitch; c.fresh = false; }
      c.yaw += Math.atan2(Math.sin(yaw - c.yaw), Math.cos(yaw - c.yaw)) * a; c.pitch += (pitch - c.pitch) * a;
      return { x: ex, y: ey, z: ez, yaw: c.yaw, pitch: c.pitch, roll: 0, fov: T.fov - .3 * c.lean };
    },
    hint()         {
      const b = live.board, sel = plot.sel && b ? b.sections.find((s     ) => s.key === plot.sel) : null;
      return plot.pend ? KIND_LABEL[plot.pend] + ' — touch the ground · RIGHT drops it'
        : sel ? sel.call + ' — M R X G F C H B an order · RIGHT lets it go'
        : 'THE PLOT TABLE — touch a section';
    },
    help()           {
      return ['the mouse is your hand on the glass · LEFT touch · RIGHT drop · WHEEL lean in to read · 1-9 or TAB a section · M move R rush X assault G flank F suppress C cover H hold B break contact',
        'P the company: its own plan or the post\'s · N another war on the wall, ENTER to put it on · E or ESC step back'];
    },
    end()       {
      const u = plot.at && plot.at.u;
      if (u && u.routine) { u.routine.pose = 'walk'; u.routine.at = null; }
      plot.at = null; plot.pend = null; plot.offer = false; plot.cam = null; plot.lean = 0;
    },
  };

  /* E at the table: his hands on the glass, leaning over it square to the edge he is at. */
  function atTable(u     , C     )                {
    const r = reachOf(u, C);
    if (!r || !root.CinderPOVControl) return null;
    plot.at = { u, face: r.face };
    if (u.routine) { u.routine.pose = 'lean'; u.routine.at = { x: T.x, y: T.y }; u.routine.face = r.face; }
    /* the table is read through his own eyes, whatever the camera was */
    if (root.CinderGL && root.CinderGL.pov) root.CinderGL.pov.mode = 'eyes';
    /* the hand starts in the middle of the map */
    plot.cur.x = MAPBOX.x + MAPBOX.w / 2; plot.cur.y = MAPBOX.y + MAPBOX.h / 2;
    plot.cam = null;
    root.CinderPOVControl.lend(device);
    drawTable();
    return 'At the plot table: the mouse is your hand on the glass.';
  }
  if (root.CinderPOVControl && root.CinderPOVControl.onUse) root.CinderPOVControl.onUse({
    hint: (u     , C     ) => (reachOf(u, C) ? 'E  THE PLOT TABLE' : null),
    use: atTable,
  });

  /* ---- in the room ------------------------------------------------------------------------------------------------ */

  /* Where each screen hangs in the operations room (places.js: the room is x 6-26, y 4-15; the four desks along the
     north wall at x 9, 12, 20, 23; the map table at 16, 10). A screen is its centre, the way it faces, its size and the
     height of its lower edge above the floor. */
  const N = -Math.PI / 2, S = Math.PI / 2, E = 0, W = Math.PI;
                                                                                                    
  function hangings()         {
    const out         = [];
    const wall = [A.picture, A.uav, A.helmet, A.radio, A.strength, A.battle];
    /* the wall seen from the room: the first screen top left, which is the south end of a west wall */
    for (let i = 0; i < 6; i++) {
      const col = i % 3, row = i < 3 ? 1 : 0;
      out.push({ rect: wall[i], x: 6.42, y: 9.5 + (1 - col) * 1.45, face: E, w: 1.4, h: 0.8, z: 0.92 + row * 0.84 });
    }
    [9, 12, 20, 23].forEach((dx, i) => out.push({ rect: A.desk[i], x: dx, y: 4.95, face: S, w: 0.56, h: 0.35, z: 0.83 }));
    out.push({ rect: A.clock, x: 25.84, y: 9.5, face: W, w: 0.8, h: 0.5, z: 2.0 });
    const o = ORG();
    return out.map((s) => ({ ...s, x: s.x + o.x, y: s.y + o.y }));
  }
  /* the air wall on the east wall, the strike camera to the left as the room sees it (north), the cockpit to the right */
  function airHangings()         {
    const o = ORG();
    return [{ rect: B.strike, x: 25.84 + o.x, y: 6.9 + o.y, face: W, w: 1.76, h: 0.99, z: 1.05 }, { rect: B.cockpit, x: 25.84 + o.x, y: 12.1 + o.y, face: W, w: 1.76, h: 0.99, z: 1.05 }];
  }

  /* The quads: position, then the atlas coordinate; a bezel behind each upright screen from the black square. */
  function geometry(floor                                  , list         = hangings(), TW_ = AW, TH_ = AH)               {
    const v           = [];
    const bu = (A.black.x + 8) / AW, bv = (A.black.y + 8) / AH;
    const quad = (p            , uv            ) => { for (const i of [0, 1, 2, 0, 2, 3]) v.push(p[i][0], p[i][1], p[i][2], uv[i][0], uv[i][1]); };
    for (const s of list) {
      const g0 = floor(s.x, s.y);
      const u0 = s.rect.x / TW_, v0 = s.rect.y / TH_, u1 = (s.rect.x + s.rect.w) / TW_, v1 = (s.rect.y + s.rect.h) / TH_;
      /* the viewer faces against the screen's normal; his right hand is (ny, -nx) */
      const nx = Math.cos(s.face), ny = Math.sin(s.face), rx = ny, ry = -nx;
      const at = (dx        , dz        , out        ) => [s.x + rx * dx + nx * out, s.y + ry * dx + ny * out, g0 + s.z + dz];
      const hw = s.w / 2, b = 0.03;
      quad([at(-hw - b, -b, -0.012), at(hw + b, -b, -0.012), at(hw + b, s.h + b, -0.012), at(-hw - b, s.h + b, -0.012)], [[bu, bv], [bu, bv], [bu, bv], [bu, bv]]);
      /* a desk screen stands on the desk: a stalk down to the top, 0.76 m */
      if (s.face === S) quad([at(-0.05, 0.76 - s.z, -0.02), at(0.05, 0.76 - s.z, -0.02), at(0.05, 0, -0.02), at(-0.05, 0, -0.02)], [[bu, bv], [bu, bv], [bu, bv], [bu, bv]]);
      quad([at(-hw, 0, 0), at(hw, 0, 0), at(hw, s.h, 0), at(-hw, s.h, 0)], [[u0, v1], [u1, v1], [u1, v0], [u0, v0]]);
    }
    return new Float32Array(v);
  }
  /* The table's glass over the map sheet: its own quad, its own picture (north of the battle's map at the north edge). */
  function tableGeometry(floor                                  )               {
    const z = floor(T.x, T.y) + T.z, x0 = T.x - T.w / 2, x1 = T.x + T.w / 2, y0 = T.y - T.h / 2, y1 = T.y + T.h / 2;
    const p = [[x0, y1, z, 0, 1], [x1, y1, z, 1, 1], [x1, y0, z, 1, 0], [x0, y0, z, 0, 0]];
    const v           = [];
    for (const i of [0, 1, 2, 0, 2, 3]) v.push(...p[i]);
    return new Float32Array(v);
  }

  /* ---- the renderer's pass ---------------------------------------------------------------------------------------- */

  let dirty = false, tableDirty = false, airDirty = false;
  const GL = root.CinderGL;
  if (GL && GL.scene && GL.internal) {
    const I = GL.internal, gl                         = I.gl, C = I.core;
    const VS = `#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec2 aUV;
uniform mat4 uMVP;out vec2 vUV;
void main(){vUV=aUV;gl_Position=uMVP*vec4(aP,1.);}`;
    /* A screen gives its own light, so the picture is drawn as it is, with a faint line structure for the glass. */
    const FS = `#version 300 es
precision highp float;
in vec2 vUV;uniform sampler2D uScreens;uniform float uLines;out vec4 outColor;
void main(){
 vec3 c=texture(uScreens,vUV).rgb;
 float lines=.94+.06*sin(vUV.y*uLines*3.14159*.5);
 outColor=vec4(c*lines*1.08,1.);
}`;
    let prog      = null;
    try { prog = C.program(gl, VS, FS, 'ops-room'); } catch (e) { console.warn('Cinderline: the ops room shader is unavailable.', e); }
                                                                                                
    const wallMesh       = { vao: null, vb: null, count: 0 }, tableMesh       = { vao: null, vb: null, count: 0 }, airMesh       = { vao: null, vb: null, count: 0 };
    let tex                      = null, ttex                      = null, atex                      = null, builtFor      = null;
    const upload = (m      , data              )       => {
      if (!m.vao) { m.vao = gl.createVertexArray(); m.vb = gl.createBuffer(); }
      gl.bindVertexArray(m.vao); gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
      gl.bindVertexArray(null);
      m.count = data.length / 5;
    };
    const texture = ()               => {
      const t = gl.createTexture() ; gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    };
    if (prog) GL.scene.add('opaque', () => {
      const sim = root.sim;
      if (!live.on || !sim || !sim.place || sim.place.key !== 'base' || !atlas || !tcan) return;
      if (builtFor !== sim) {
        upload(wallMesh, geometry((x, y) => I.hAt(x, y)));
        upload(tableMesh, tableGeometry((x, y) => I.hAt(x, y)));
        upload(airMesh, geometry((x, y) => I.hAt(x, y), airHangings(), BW, BH));
        builtFor = sim; dirty = true; tableDirty = true; airDirty = true;
      }
      gl.activeTexture(gl.TEXTURE7);
      if (!tex) { tex = texture(); dirty = true; }
      if (!ttex) { ttex = texture(); tableDirty = true; }
      if (!atex) { atex = texture(); airDirty = true; }
      gl.useProgram(prog.p); I.setCommon(prog, false);
      gl.uniform1i(prog.u.uScreens, 7);
      gl.disable(gl.BLEND); gl.depthMask(true); gl.disable(gl.CULL_FACE);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      if (dirty) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas); gl.generateMipmap(gl.TEXTURE_2D); dirty = false; }
      gl.uniform1f(prog.u.uLines, AH);
      gl.bindVertexArray(wallMesh.vao); gl.drawArrays(gl.TRIANGLES, 0, wallMesh.count);
      gl.bindTexture(gl.TEXTURE_2D, ttex);
      if (tableDirty) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tcan); gl.generateMipmap(gl.TEXTURE_2D); tableDirty = false; }
      gl.uniform1f(prog.u.uLines, TH);
      gl.bindVertexArray(tableMesh.vao); gl.drawArrays(gl.TRIANGLES, 0, tableMesh.count);
      if (bcan) {
        gl.bindTexture(gl.TEXTURE_2D, atex);
        if (airDirty) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bcan); gl.generateMipmap(gl.TEXTURE_2D); airDirty = false; }
        gl.uniform1f(prog.u.uLines, BH);
        gl.bindVertexArray(airMesh.vao); gl.drawArrays(gl.TRIANGLES, 0, airMesh.count);
      }
      gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0);
    }, 'ops-room');
  }

  /* ---- the loop: step a battle fought here, read the board, redraw the screens --------------------------------------- */

  function frame(now        )       {
    live.last = now;
    const h = live.handle;
    if (!live.on) return;
    const sim = root.sim;
    if (!sim || !sim.place || sim.place.key !== 'base') { close(); return; }
    if (h) {
      h.frame(now);
      const p = h.picture; p.read(now); p.at(now, 1);
      if (now - live.askedAt > OPS.ask * 1000) ask(now);
      if (now - live.drawnAt > OPS.draw * 1000) { live.drawnAt = now; redraw(); }
      if (now - live.airAt > (live.flying ? OPS.airDraw : OPS.draw) * 1000) { live.airAt = now; drawAir(); }
    }
    /* the table: fast while a hand is on it, with the walls otherwise */
    if (now - live.tableAt > (plot.at ? T.fast : OPS.draw) * 1000) { live.tableAt = now; drawTable(); }
    live.raf = requestAnimationFrame(frame);
  }

  /* ---- going there ---------------------------------------------------------------------------------------------- */

  /* Into the operations room: a new company's base at ten in the morning, the battle starting in the worker, and you at
     the door from the corridor, looking in (you.ts). `stand` or a `view` stands the free camera instead, as 7.2 did (the
     gallery's frames come from it); `war` picks the battle on the wall. */
  async function open(opts      = {})                   {
    const Cmp = root.CinderCampaign, places = root.CinderPlaces;
    if (!Cmp || !Cmp.newCampaign || !places) return false;
    close();
    const seed = (opts.seed ?? (typeof root.freshSeed === 'function' ? root.freshSeed() : Math.floor(Math.random() * 1e9))) >>> 0;
    const c = Cmp.newCampaign({ seed, strength: 64 });
    if (!places.open('base', { campaign: c, force: true, hour: opts.hour ?? 10 })) return false;
    live.on = true; live.error = ''; live.seed = seed;
    live.war = Math.max(0, WARS.findIndex((w) => w.key === opts.war));
    plot.war = live.war; plot.offer = false; plot.sel = null; plot.pend = null;
    canvas(); tableCanvas(); airCanvas(); redraw(); drawTable(); drawAir();
    await startBattle(opts.battleSeed ?? seed, WARS[live.war].settings);
    cancelAnimationFrame(live.raf);
    live.raf = requestAnimationFrame(frame);
    /* a hidden or embedded pane withholds animation frames: a timer keeps the screens going, as game.js does */
    clearInterval(live.watchdog);
    live.watchdog = setInterval(() => { if (live.on && performance.now() - live.last > 250) frame(performance.now()); }, 250);
    if (opts.stand || opts.view) stand(opts.view);
    else if (root.CinderYou) root.CinderYou.walk({ x: 16 + ORG().x, y: 16.6 + ORG().y }, N);
    return true;
  }

  /* Where the free camera stands to look at the room: 'door' (from the corridor door, the whole room), 'wall' (in front
     of the video wall), 'table' (over the plot table), 'desk' (behind a desk), 'air' (facing the air wall). */
  const VIEWS                                                                                                  = {
    door: { x: 23.5, y: 14.2, z: 1.75, yaw: Math.atan2(-4.6, -17), pitch: -0.08, mm: 18 },
    wall: { x: 11.5, y: 9.6, z: 1.7, yaw: W, pitch: 0.02, mm: 24 },
    table: { x: 16, y: 13.2, z: 2.5, yaw: N, pitch: -0.75, mm: 24 },
    desk: { x: 12, y: 7.2, z: 1.3, yaw: N, pitch: -0.12, mm: 28 },
    air: { x: 19.2, y: 9.5, z: 1.65, yaw: E, pitch: 0.02, mm: 20 },
  };
  function stand(which         )       {
    const FC = root.CinderFreeCam, sim = root.sim;
    if (!FC || !sim) return;
    if (!FC.active()) FC.enter();
    const v0 = VIEWS[which || 'door'] || VIEWS.door, F = FC.state, v = { ...v0, x: v0.x + ORG().x, y: v0.y + ORG().y };
    const GLi = root.CinderGL && root.CinderGL.internal;
    const ground = GLi && GLi.hAt ? GLi.hAt(v.x, v.y) : 0;
    F.x = v.x; F.y = v.y; F.z = ground + v.z; F.yaw = v.yaw; F.pitch = v.pitch;
    F.fovY = 2 * Math.atan(12 / v.mm);
    if (F.vx !== undefined) { F.vx = 0; F.vy = 0; F.vz = 0; }
  }

  function close()       {
    if (!live.on && !live.handle) return;
    live.on = false;
    if (plot.at && root.CinderPOVControl) root.CinderPOVControl.lend(null);
    cancelAnimationFrame(live.raf); clearInterval(live.watchdog);
    stopBattle();
  }

  root.CinderOpsRoom = { open, close, stand, active: () => live.on, live, model: OPS, atlas: () => atlas, table: () => tcan, air: () => bcan, drawAir, plot,
    /* the hand on the glass without a mouse, for tests and the gallery */
    hand: { choose, pick, send, reins, click, at: atTable, nextWar, goWar, glassOf, mapFit, onMap, draw: drawTable } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
