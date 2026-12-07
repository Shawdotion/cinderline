/* GENERATED from src/radio-ears.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* radio-ears.ts (Both ears 7.300): the net in two ears, one side's in each, every station where it stands.

   A signaller who has to follow two nets at once wears one in each ear: a vehicle's intercom box and a two-channel
   radio both offer it (net A in the left earphone, net B in the right), and a fighter's 3-D audio goes further and puts
   each radio at its own place round the pilot's head, so that two voices at once are two people in two places and both
   can be followed. The player here listens to both sides: blue's nets in the left half of the head, red's in the right
   (as the Pulse has them, ours at the left). Within its half each station is put where it is:
     - how far off the middle it is, its bearing over the ground from the listener (the man whose eyes these are, or the
       middle of the view the camera hangs over), whichever side of the middle: a station straight ahead of him or
       behind him 15 degrees off the middle, one abeam at the ear itself, 90, the angles between in proportion;
     - its real distance over the ground from the listener (the man whose eyes these are, or the middle of the view the
       camera hangs over: what he looks at is near), squeezed too: ten times as far is 6 dB down where a real voice
       would be 20, so the farthest is still read, never more than 12;
     - a station with no place on the field (a battery's fire direction, far behind the lines) at the half's outer edge,
       as far as the law goes.
   It moves as he moves and as the listener turns, a few times a second.
   The player sets it in the SOUND panel (soundscape.js prefs, read here as each line is placed, so a change is heard at
   once): whose half is the left; where a station is in its half (where he stands, as above; all of a side from its
   half's middle; or all in its one earphone and nothing in the other, as a split headset or an aircraft's audio panel
   in split mode gives it); how much quieter ten times the distance is (6 dB by default, 0 for none, the floor always two
   tenfolds down); and the radio's level. With the two halves off the radio is our own net, in both ears alike.

   The place is drawn by a head: a sphere a man's size (radius 8.75 cm), its ears at its sides. A sound from one side
   reaches the far ear later, by the path round the sphere (Woodworth: a (phi + sin phi) / c, up to 0.66 ms at the ear),
   and darker, because the head shades the far ear from the short waves, which cannot bend round it (Brown and Duda
   1998: each ear a shelf, its gain 1 below the head's own frequency 2c/a, 1.25 kHz, and alpha above, alpha from 2 for
   the ear facing the sound to 0.1 for one a little behind the head). Those two are how a listener tells left from right,
   on headphones and from speakers both.
   And the near ear is louder by the pan the world's own sounds are put with (soundscape.js place, through the page's
   stereo panner): the share of the line to the station that runs across, sin phi, as the pan, the power kept, each ear
   cos and sin of a quarter turn times (1 + pan) / 2, and lifted by root 2 so that a line in the middle is as loud as a
   line in both ears alike. The head alone shades little of a voice (its strength is below 1 kHz, where the head is small
   to the wave): measured in the page, half a decibel between the ears for stations 25 and 40 degrees off, so a side
   was told only by the ears' time, which loudspeakers blur. With the pan the same stations are 6 and 11 dB apart, on
   loudspeakers as on earphones (decided 2026-12-06).

   Browser and tools only: nothing here reads into a battle or changes one. The page's radio (comms-ui.js) gives each of
   its two speakers this file's route; a line said with `place` ({team, from}, or {team or ear, fixed}) is put in its place, any
   other line (a crewman's helmet in his seat, the AEW crew's, the air viewer's) is in both ears as before. */
(function (root     ) {
  'use strict';
  const RE      = root.CinderRadioEars = {};

  /* ---- the head ---------------------------------------------------------------------------------------------------- */
  const HEAD      = RE.head = { a: .0875, c: 343, amin: .1, thmin: 150 };
  /* the far ear's lag, in seconds, for a sound at lateral angle phi (radians: 0 ahead, -pi/2 at the left ear) */
  RE.itd = (phi        )         => { const p = Math.min(Math.PI / 2, Math.abs(phi)); return HEAD.a / HEAD.c * (p + Math.sin(p)); };
  /* an ear's shelf above the head's frequency, theta the angle from that ear's own axis to the sound */
  RE.alpha = (theta        )         => { const t = Math.min(Math.PI, Math.abs(theta)); return (1 + HEAD.amin / 2) + (1 - HEAD.amin / 2) * Math.cos(t * 180 / HEAD.thmin); };
  /* the head's own frequency, 2c/a radians a second, in hertz */
  RE.corner = HEAD.c / (Math.PI * HEAD.a);
  /* the shelf's response at f hertz: |(alpha s + b) / (s + b)|, b = 2c/a */
  RE.shelf = (alpha        , f        )         => { const b = 2 * HEAD.c / HEAD.a, w = 2 * Math.PI * f; return Math.sqrt((alpha * alpha * w * w + b * b) / (w * w + b * b)); };
  /* each ear's cue for a sound at phi: its delay, and its shelf as the page's biquad shelf takes one (its gain in dB, and
     its mid-point, where half that gain is: the first-order shelf's is at b / sqrt(alpha)) */
  RE.cues = (phi        )      => {
    const dt = RE.itd(phi), aL = RE.alpha(Math.PI / 2 + phi), aR = RE.alpha(Math.PI / 2 - phi);
    const w = RE.pan(Math.sin(phi));
    return { dL: phi > 0 ? dt : 0, dR: phi < 0 ? dt : 0, aL, aR, gL: 20 * Math.log10(aL), gR: 20 * Math.log10(aR), fL: RE.corner / Math.sqrt(aL), fR: RE.corner / Math.sqrt(aR), wL: w.L, wR: w.R };
  };
  /* the pan, p from -1 (the left) to 1: the stereo panner's law, power kept, lifted by root 2 */
  RE.pan = (p        )      => { const x = (Math.max(-1, Math.min(1, p)) + 1) / 2 * Math.PI / 2; return { L: Math.SQRT2 * Math.cos(x), R: Math.SQRT2 * Math.sin(x) }; };
  /* one earphone only (s -1 the left, 1 the right): the line whole in it, nothing in the other, no head between */
  RE.cup = (s        )      => { const w = RE.pan(s); return { dL: 0, dR: 0, aL: 1, aR: 1, gL: 0, gR: 0, fL: RE.corner, fR: RE.corner, wL: w.L < 1e-9 ? 0 : w.L, wR: w.R < 1e-9 ? 0 : w.R }; };

  /* ---- the stage --------------------------------------------------------------------------------------------------- */
  const STAGE      = RE.stage = { inner: 15, outer: 90, perTen: 6, tens: 2, near: 25, far: 3000 };
  const DEG = Math.PI / 180;
  /* the player's settings (soundscape.js prefs: the SOUND panel), or the defaults where there are none (the tools) */
  RE.prefs = ()      => { const SS = root.CinderSoundscape, P = SS && SS.prefs || {};
    return { split: P.radioSplit !== false, left: P.radioLeft === 'red' ? 'red' : 'blue', place: P.radioPlace === 'middle' || P.radioPlace === 'cups' ? P.radioPlace : 'placed',
      perTen: Number.isFinite(P.radioFar) ? Math.max(0, Math.min(12, P.radioFar)) : STAGE.perTen }; };
  /* the half a side's net is in, -1 the left, 1 the right: blue's the left and red's the right, or the other way round as
     set; any side not red goes with blue */
  RE.sideOf = (team     )         => { const red = team === 1 ? 1 : -1; return RE.prefs().left === 'red' ? -red : red; };
  /* where p is from the listener L: its bearing over the ground from where he stands (the man whose eyes these are, or
     the middle of the view the camera hangs over), as an angle off the middle from left to right: the part of the line
     to it that runs across his right, over its length; and that length, how far it is. The world's own sounds are put
     by the line from the camera itself (soundscape.js place); the radio is in the earphones, not at the camera, and
     from 1.5 km up (a 2 km map's whole view) that line put every station within 40 degrees of the middle (decided
     2026-12-06: over the ground, so that zooming out does not crowd the stations). Within 25 m the angle eases toward
     the middle, so a station passing close does not swing from ear to ear. */
  RE.realOf = (L     , p     )      => {
    const dx = p.x - L.x, dy = p.y - L.y, d = Math.hypot(dx, dy);
    const lat = dx * L.right.x + dy * L.right.y;
    return { phi: Math.asin(Math.max(-1, Math.min(1, lat / Math.hypot(d, STAGE.near)))), d };
  };
  /* the real angle off the middle, 0 to 90 degrees, onto a half's inner..outer: the side picks the ear, how far off the
     middle he stands picks how far out to it, whichever side of the middle that is (decided 2026-12-06: keeping the
     world's left-to-right order instead crowded both sides to the middle whenever the camera had blue on the screen's
     right, as seed 4242's opening view has: 15 to 43 degrees off the middle, the two sides 30 apart at the closest).
     s is -1 for the left half, 1 for the right */
  RE.squeeze = (phiReal        , s        )         => s * (STAGE.inner + (STAGE.outer - STAGE.inner) * Math.min(1, Math.abs(phiReal) / (Math.PI / 2))) * DEG;
  /* the range law, in dB: perTen down for each ten times the distance from 25 m (a real voice's is 20), and never more
     than two tenfolds' worth, so the farthest is still read */
  RE.rangeDb = (d        , perTen         )         => { const k = perTen == null ? RE.prefs().perTen : perTen;
    return Math.max(-STAGE.tens * k, -k * Math.log10(Math.max(1, d / STAGE.near))); };
  /* the angle a station is given in its half, by the setting: where he stands, the half's middle, or the ear itself */
  const angleIn = (how        , phiReal        , s        )         =>
    how === 'middle' ? s * (STAGE.inner + STAGE.outer) / 2 * DEG : how === 'cups' ? s * STAGE.outer * DEG : RE.squeeze(phiReal, s);
  /* where a station is heard: its angle on the stage and its level; `where` null for a station with no place */
  RE.placeOf = (L     , where     , team     )      => {
    const s = RE.sideOf(team), pr = RE.prefs(), cups = pr.place === 'cups';
    if (!L || !where) return { phi: angleIn(pr.place, Math.PI / 2, s), db: RE.rangeDb(STAGE.far, pr.perTen), real: null, d: STAGE.far, off: true, s, cups };
    const r = RE.realOf(L, where);
    return { phi: angleIn(pr.place, r.phi, s), db: RE.rangeDb(r.d, pr.perTen), real: r.phi, d: r.d, off: false, s, cups };
  };
  /* where the man who said it stands now: his unit's place in the battle (a man, a crewman riding in his vehicle), his
     head a metre and a half over the ground where the battle gives him no height (as soundscape.js sourceZ) */
  RE.whereOf = (s     , from     )      => {
    if (typeof from !== 'number' || !s) return null;
    const u = s.unitById ? s.unitById(from) : s.units && s.units[from];
    if (!u || !Number.isFinite(u.x) || !Number.isFinite(u.y)) return null;
    const ground = s.heightAt ? s.heightAt(u.x, u.y) || 0 : 0;
    return { x: u.x, y: u.y, z: Number.isFinite(u.z) && u.z > ground - .5 ? u.z : ground + 1.5 };
  };
  /* a line's place now: a fixed one (a receiver test: in the ear it names, or its side's), or its station's from the
     listener */
  RE.now = (P     , s     , L     )      => {
    if (P.fixed) { const sd = P.ear === -1 || P.ear === 1 ? P.ear : RE.sideOf(P.team), cups = RE.prefs().place === 'cups';
      return { phi: angleIn(cups ? 'cups' : 'middle', 0, sd), db: 0, real: null, d: 0, off: false, s: sd, fixed: true, cups }; }
    return RE.placeOf(L, RE.whereOf(s, P.from), P.team);
  };

  /* ---- the nodes: a line's own, between its gain and its speaker's ------------------------------------------------- */
  const LINES = RE.lines = new Set     ();
  RE.stats = { routed: 0, moved: 0 };
  const listenerNow = ()      => { const SS = root.CinderSoundscape; try { return SS && SS.listener ? SS.listener() : null; } catch (e) { return null; } };
  const simNow = ()      => (typeof sim !== 'undefined' ? sim : root.sim || null);
  function put(line     , t        , tau        )       {
    const p = RE.now(line.P, simNow(), listenerNow()), c = p.cups ? RE.cup(p.s) : RE.cues(p.phi), g = Math.pow(10, p.db / 20);
    const set = (a     , v        ) => { if (tau > 0) a.setTargetAtTime(v, t, tau); else a.setValueAtTime(v, t); };
    set(line.lvl.gain, g); set(line.dL.delayTime, c.dL); set(line.dR.delayTime, c.dR);
    set(line.hL.gain, c.gL); set(line.hR.gain, c.gR); set(line.hL.frequency, c.fL); set(line.hR.frequency, c.fR);
    set(line.wL.gain, c.wL); set(line.wR.gain, c.wR);
    line.last = p; line.cues = c;
  }
  /* sp: the speaker (radio-voice.js Speaker); g: the line's own gain node; opt: what the line was said with. Returns what
     takes the nodes down again when the line has ended, or null for a line in both ears alike (no place, or a helmet) */
  RE.route = function (sp     , g     , opt     )      {
    const P = opt && opt.place;
    if (!P || sp.ear) return null;
    const ctx = sp.ctx, lvl = ctx.createGain(), m = ctx.createChannelMerger(2);
    const dL = ctx.createDelay(.01), dR = ctx.createDelay(.01), hL = ctx.createBiquadFilter(), hR = ctx.createBiquadFilter();
    const wL = ctx.createGain(), wR = ctx.createGain();
    hL.type = 'highshelf'; hR.type = 'highshelf';
    g.connect(lvl); lvl.connect(dL); lvl.connect(dR); dL.connect(hL); dR.connect(hR); hL.connect(wL); hR.connect(wR);
    wL.connect(m, 0, 0); wR.connect(m, 0, 1); m.connect(sp.gain);
    const line      = { P, lvl, dL, dR, hL, hR, wL, wR, nodes: [lvl, dL, dR, hL, hR, wL, wR, m], born: ctx.currentTime, last: null, cues: null, rec: opt.rec || null };
    LINES.add(line); RE.stats.routed++;
    put(line, ctx.currentTime, 0);
    return () => { LINES.delete(line); for (const n of line.nodes) { try { n.disconnect(); } catch (e) { } } };
  };
  /* the lines in the ears now, moved to where their stations are now; a line left over by a speaker stopped before it
     began is let go after a minute and a half */
  RE.tick = function ()       {
    if (!LINES.size) return;
    for (const line of LINES) {
      const t = line.lvl.context.currentTime;
      if (t - line.born > 90) { LINES.delete(line); for (const n of line.nodes) { try { n.disconnect(); } catch (e) { } } continue; }
      put(line, t, .06); RE.stats.moved++;
    }
  };
  if (typeof setInterval !== 'undefined' && typeof document !== 'undefined') setInterval(RE.tick, 120);

  if (typeof module !== 'undefined' && module.exports) module.exports = RE;
})(typeof globalThis !== 'undefined' ? globalThis : this);
