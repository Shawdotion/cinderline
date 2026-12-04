/* GENERATED from src/stroke-voice.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The hall 7.192 — the stroke's voice: what a burst sounds like where the listener stands, made from the burst's own
   numbers (stroke.ts), and the charger's whine while the bank fills.

   THE CRACK. A pulse heats its channel in microseconds and the air it heated bursts outward: an N-wave from every piece
   of the channel at once. Its pitch is set by the energy per metre (Few's relaxation radius R0 = sqrt(E_l / (pi p0)),
   the peak near c0 / R0): a hall stroke of 1 to 2 J a metre peaks above hearing at the source, so what is heard is a dry
   crack, the low end of a very short pulse, darkened by the air on its way (the Player's own air and room). Lightning,
   at 50 kJ a metre, peaks near 500 Hz: the same physics a hundred thousand times bigger is a rumble.

   THE RIP. The listener hears the nearest piece of the channel first and the far end later: each piece arrives at
   t0 + r_i / 343. Seen side-on, a straight guided channel is one hard clap (all its pieces about as far); seen along
   its length, the arrivals spread over the channel's own length in sound-time, and a 12 m channel tears for 35 ms.
   A burst repeats the crack at its rate (80 a second for the hall carbine's STUN): the rips overlap into a rasp.

   THE WHINE. The bank is filled through a flyback charger, whose switching frequency rises as the voltage on the
   capacitors rises (a camera's flash charging): a thin tone climbing for the seconds the bank takes, quiet, but heard
   in a still hall from round a corner (and by the men: stroke.ts gives it a level they hear by).

   One take per burst and one per charge, rendered off the page's thread (the sound worker loads this file), played at
   the moment its sound arrives. No dice: a burst's sizzle is seeded by the burst itself. Page only; the battle's ears
   have their own levels (stroke.ts soundSourceLevel rows). */
(function (root     ) {
'use strict';
const SV      = { stats: { renders: 0, ms: 0, played: 0, whines: 0 },
  L1: 128,                // dB a crack at a metre from the channel (EST: lab sparks of about a joule, 136-139 dB peak at 1 m)
  whineL1: 55,            // dB the charger at a metre (EST: a camera flash charging, 45-60 dB)
  pieces: 24,             // the channel in this many pieces for the arrivals
  sizzle: .022            // s of the arc root's sputter after each crack
};
const C0 = 343;

/* spec: {sampleRate, kind:'burst', n, hz, arr:[[d s, a],...], seed} or {sampleRate, kind:'whine', secs, f0, f1} */
function render(spec     )               {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const sr = spec.sampleRate || 48000;
  let out              ;
  if (spec.kind === 'whine') {
    const n = Math.max(1, Math.round((spec.secs || 2) * sr)), f0 = spec.f0 || 3000, f1 = spec.f1 || 9000;
    out = new Float32Array(n);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const u = i / n, f = f0 + (f1 - f0) * Math.sqrt(u);                 // V rises as the square root of the time at constant power
      ph += 2 * Math.PI * f / sr;
      const env = Math.min(1, i / (.02 * sr)) * Math.min(1, (n - i) / (.02 * sr));
      out[i] = env * (.8 * Math.sin(ph) + .2 * Math.sin(2 * ph));
    }
  } else {
    const n = spec.n || 1, hz = spec.hz || 1, arr = spec.arr || [[0, 1]];
    let last = 0; for (const [d] of arr) if (d > last) last = d;
    const len = Math.ceil(((n - 1) / hz + last + SV.sizzle + .01) * sr);
    out = new Float32Array(len);
    let s = (spec.seed >>> 0) || 1;
    const rnd = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) / 4294967296) * 2 - 1; };
    for (let k = 0; k < n; k++) {
      const tk = k / hz;
      for (let i = 0; i < arr.length; i++) {
        const [d, a] = arr[i], j = Math.round((tk + d) * sr);
        if (j + 3 >= len) continue;
        /* the N-wave, a few tens of microseconds by the time it has travelled: up, down, back */
        out[j] += a; out[j + 1] += -.85 * a; out[j + 2] += -.15 * a;
      }
      /* the root's sputter where it struck (the last piece): a short decaying hiss */
      const [dr, ar] = arr[arr.length - 1], j0 = Math.round((tk + dr) * sr), m = Math.round(SV.sizzle * sr);
      for (let q = 0; q < m && j0 + q < len; q++) out[j0 + q] += .18 * ar * rnd() * Math.exp(-q / (m * .3));
    }
  }
  let pk = 0; for (let i = 0; i < out.length; i++) { const v = Math.abs(out[i]); if (v > pk) pk = v; }
  const k = pk > 0 ? (spec.kind === 'whine' ? .35 : .95) / pk : 1;
  for (let i = 0; i < out.length; i++) out[i] *= k;
  const ms = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
  SV.stats.renders++; SV.stats.ms += ms;
  return out;
}
SV.render = render;

/* The arrivals of a channel's pieces at a listener L: [delay after the nearest, relative amplitude], the nearest point,
   and its distance. Each piece's pressure falls as one over its own distance; the struck end carries the root's crack. */
function arrivals(a     , b     , L     ) {
  const M = SV.pieces, out        = [];
  let rmin = Infinity, near      = null;
  const rs           = [];
  for (let i = 0; i < M; i++) {
    const u = (i + .5) / M, x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u, z = a.z + (b.z - a.z) * u;
    const r = Math.max(.5, Math.hypot(x - L.x, y - L.y, z - L.z));
    rs.push(r); if (r < rmin) { rmin = r; near = { x, y, z }; }
  }
  for (let i = 0; i < M; i++) out.push([(rs[i] - rmin) / C0, (i === M - 1 ? 2 : 1) * rmin / rs[i]]);
  return { arr: out, rmin, near };
}
SV.arrivals = arrivals;

root.CinderStrokeVoice = SV;
if (typeof module !== 'undefined' && module.exports) module.exports = SV;

/* ---- in the page: the tap's claims ------------------------------------------------------------------------------------- */
const SW = root.CinderSoundWorker;
if (SW && SW.register) SW.register('stroke-voice.js');
if (typeof document === 'undefined') return;
const TAP = () => root.CinderTap, SSk = () => root.CinderSoundscape;
/* (In the hull 7.286) game.js's `audio` and `audioOn` are variables of the page's script, not the window's: window.audio
   is the sound button (the page's elements are the window's properties by their ids), with no player, so the crack and
   the whine were never played in the page until now */
function player() { return typeof audio !== 'undefined' && audio && audio.player && (typeof audioOn === 'undefined' || audioOn) ? audio.player : null; }
/* the audio time of battle time t heard D metres off (crack-field.ts's whenOf) */
function whenOf(pl     , s     , t        , D        ) {
  const T = TAP(), now = pl.ctx.currentTime, base = T && T.mapTime ? T.mapTime(s.time, now) : now;
  const O = T && T.offline, K = T && T.clock, slope = O ? O.speed : K && K.ok ? K.r : 1;
  return Math.max(now, base + (t - s.time) / slope + D / C0);
}
function take(pl     , spec     , opt     ) {
  const go = (data              ) => {
    if (!data || !data.length) return;
    const b = pl.ctx.createBuffer(1, data.length, pl.sr); b.copyToChannel(data, 0);
    if (pl.play(b, Object.assign({}, opt, { when: Math.max(pl.ctx.currentTime, opt.when), rate: 1 }), 'stroke')) SV.stats.played++;
  };
  const W = root.CinderSoundWorker, job = Object.assign({}, spec, { sampleRate: pl.sr });
  if (!W || W.sync || !W.start || !W.start()) return go(render(job));
  W.request({ kind: 'stroke', spec: job, sampleRate: pl.sr }).then((out     ) => go(out && out[0]), () => go(render(job)));
}
function burst(type     , p     , raw     , s     ) {
  const pl = player(), SS = SSk(); if (!pl || !SS || !SS.listener || !SS.heard) return;
  const L = SS.listener(), A = { x: p.x, y: p.y, z: p.z }, B = { x: p.bx, y: p.by, z: p.bz }, g = arrivals(A, B, L);
  const P0 = SS.heard({ x: g.near.x, y: g.near.y }, SV.L1, .006, g.near.z, 'crack'); if (!P0) return;
  const seed = (Math.imul((p.owner | 0) + 7, 2654435761) ^ Math.round((p.stroke && p.stroke.t || 0) * 1e4)) >>> 0;
  take(pl, { kind: 'burst', n: p.n || 1, hz: p.hz || 1, arr: g.arr, seed },
    Object.assign({}, P0, { volume: P0.audible, reference: 60, skipDelay: true, when: whenOf(pl, s, p.stroke ? p.stroke.t : s.time, g.rmin) }));
  if (P0.distance < 6 && pl.deafen) pl.deafen(.2 * (1 - P0.distance / 6), whenOf(pl, s, p.stroke ? p.stroke.t : s.time, g.rmin));
}
function whine(type     , p     , raw     , s     ) {
  const pl = player(), SS = SSk(); if (!pl || !SS || !SS.heard) return;
  const P0 = SS.heard(p, SV.whineL1, .01, p.z, 'sound'); if (!P0) return;
  SV.stats.whines++;
  take(pl, { kind: 'whine', secs: Math.min(6, p.secs || 2), f0: 3000, f1: 9000 },
    Object.assign({}, P0, { volume: .5 * P0.audible, reference: 20, skipDelay: true, when: whenOf(pl, s, s.time, P0.distance) }));
}
/* FLASH: the laser's plasma bang where it lands, a point source: one crack a pulse, no channel to tear */
function flashBang(type     , p     , raw     , s     ) {
  const pl = player(), SS = SSk(); if (!pl || !SS || !SS.heard) return;
  const P0 = SS.heard(p, 130, .006, p.z, 'crack'); if (!P0) return;
  const seed = (Math.imul((p.owner | 0) + 11, 2654435761) ^ Math.round((p.stroke && p.stroke.t || 0) * 1e4)) >>> 0;
  take(pl, { kind: 'burst', n: p.n || 1, hz: p.hz || 1, arr: [[0, 1]], seed },
    Object.assign({}, P0, { volume: P0.audible, reference: 60, skipDelay: true, when: whenOf(pl, s, p.stroke ? p.stroke.t : s.time, P0.distance) }));
}
const claim = () => { const T = TAP(); if (T && T.claim) { T.claim('stroke', 'stroke-voice', burst); T.claim('strokeCharge', 'stroke-voice', whine); T.claim('laserflash', 'stroke-voice', flashBang); } else setTimeout(claim, 400); };
claim();
})(typeof self !== 'undefined' && typeof window === 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
