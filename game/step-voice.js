/* GENERATED from src/step-voice.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Underfoot 7.187 — a boot coming down: the step's voice, made from the step itself.

   Before, a footstep was gunaudio.js renderFootstep: a sine swept down an octave for the thud (heard as a bloop: the
   tonal line under every step in a spectrogram), a bandpassed noise burst for the heel and a little noise for the grit,
   peak-normalised, four takes a surface, played at random pitches 8 % either way on a clock of its own. Mud was the
   bloop and a whisper; snow a block of noise; every step the same length and shape at a walk or a run.

   A step is not a sample. It is a force, and the ground answers it (Turchet, Nordahl and Serafin's footstep engine, IEEE
   TVCG 17(9), 2011, and Cook's PhISEM before it: the ground reaction force drives many small events). So here each
   footfall is rendered from its own numbers, once, as it happens:

     THE FORCE       his weight W and his gait. A foot is down for 0.62 of a walking stride and 0.38 of a running one
                     (duty factors, memory), so at 1.85 steps a second the stance is 0.67 s, at a run 0.27 s. Walking the
                     ground's push is two humps, 1.15 W under the heel and 1.1 W at the push-off with 0.75 W between; a
                     run one hump of about 2.4 W. The heel lands at about 0.3 of his speed plus a little (EST: 0.5 m/s at
                     a 1.4 m/s walk) and the leg's 6.5 % of his mass stops on the sole in τ: 10 ms on a road, 50 in mud,
                     which is the heel-strike transient on top of the humps.
     THE GROUND      what the force does to what is under it, by mechanism:
                       rigid ground rings for a millisecond (the heel block and the boot's shell), the sole's forefoot
                         slaps flat and puffs out the air under it, grit is crushed under the rolling foot, the toes scuff;
                       boards add the floor's bay and its planks, and now and then a creak;
                       stones crack and shift while the load climbs (events at a rate set by dF/dt, their sizes a power
                         law: a few loud among many small), settle as it falls, and are kicked as the toes push off;
                       sand hisses as it shears and sprays off the toe; wet sand pats;
                       soil thuds and crumbles; ploughland's clods break;
                       mud squelches as the sole goes in (water and air squeezed out: bubbles ringing at Minnaert's
                         f = 3.26 / R, R the radius in metres) and sucks as it comes out, longer and louder the deeper the
                         boot sank (Bekker's sinkage, the battle's: chassis-ground.ts);
                       grass and reeds swish under the sole and, where they stand tall, against the leg swinging through;
                         dry stalks and frost crackle;
                       leaf litter crumples, and a dry twig may snap;
                       water slaps and sprays in a puddle, plunges and sloshes at the shin, surges round a wading leg;
                       snow crunches by how much this step presses (the battle's trail: what a print already pressed
                         gives little more), squeaks below about -10 °C as the bonds between the ice grains break instead
                         of half-melting (the two maxima of the squeak, 250-400 Hz and 1000-1600 Hz, as recalled from the
                         Soviet measurements translated as "The Squeak of Snow", 1966), and goes soft and slushy near 0.
     THE LEVEL       each render is measured the way a sound level meter would (A-weighted, FAST, 125 ms) and brought to one
                     level, REF; how loud the step is at a metre is the battle's (footing.ts S.footfallLevel), so the
                     player's ear and the men's ears hear the same footfall.

   Every take is rendered from a seed the footfall gives, so the same step sounds the same; no two steps are alike. In
   the page the takes are made in the sound worker (sound-worker.js), off the page's thread; with no worker, or for the
   gallery's microphone, where they are wanted. Nothing here reads or writes the battle. EST unless cited. */
(function (root     ) {
'use strict';
const G = root.CinderGunAudio;
if (!G) return;
const TAU = Math.PI * 2;
const clamp = (v        , a        , b        )         => v < a ? a : v > b ? b : v;
const mulberry32 = G.dsp.mulberry32;

const SV      = {
  REF: -30,               // dB re full scale: every take's A-weighted FAST maximum before the battle's level is put on it
  duty: { walk: 0.62, run: 0.38 },
  stats: { renders: 0, ms: 0, worst: 0 }
};

/* ---- small pieces of signal ------------------------------------------------------------------------------------------ */
/* A bus: a buffer the events of one kind are written into, filtered as one afterwards. `end` is the last sample written. */
function bus(n        )      { const b      = new Float32Array(n); b.end = 0; return b; }
const mark = (b     , i        )       => { if (i > b.end) b.end = i; };
/* A biquad over a bus up to what was written and its ringing (RBJ, gunaudio.js bq) */
function band(b     , lo        , hi        , sr        , steep         )       {
  const n = Math.min(b.length, b.end + 4096), v = b.subarray(0, n);
  if (lo > 0) G.dsp.filt(v, G.dsp.bq('hp', lo, 0.707, sr));
  if (hi > 0 && hi < sr * 0.45) G.dsp.filt(v, G.dsp.bq('lp', hi, 0.707, sr), steep || 1);
}
function peakQ(b     , f        , Q        , sr        )       {
  const n = Math.min(b.length, b.end + 4096); G.dsp.filt(b.subarray(0, n), G.dsp.bq('bp', f, Q, sr));
}
/* a bus's energy, what was written and its ringing */
function energy(b     )         { let e = 0; const n = Math.min(b.length, b.end + 4096); for (let i = 0; i < n; i++) e += b[i] * b[i]; return e; }
function addInto(out     , b     , g        )       {
  const n = Math.min(out.length, b.end + 4096);
  for (let i = 0; i < n; i++) out[i] += b[i] * g;
  mark(out, n - 1);
}
/* A burst of noise at t (s), dying as e^(-t/tau), with an attack of `att` s (a raised cosine, so nothing starts on a step) */
function burst(b     , t        , amp        , tau        , sr        , rnd              , att         )       {
  const i0 = Math.round(t * sr); if (i0 < 0 || i0 >= b.length) return;
  const n = Math.min(b.length - i0, Math.ceil(tau * 7 * sr) + 2), a = Math.max(1, Math.round((att || 0.00005) * sr)), k = Math.exp(-1 / (tau * sr));
  let e = amp;
  for (let i = 0; i < n; i++) { const w = i < a ? 0.5 - 0.5 * Math.cos(Math.PI * i / a) : 1; b[i0 + i] += (rnd() * 2 - 1) * e * w; e *= k; }
  mark(b, i0 + n - 1);
}
/* A ringing mode at t: a sinusoid of frequency f dying in tau, its phase at random */
function ring(b     , t        , f        , tau        , amp        , sr        , rnd              , rise         )       {
  const i0 = Math.round(t * sr); if (i0 < 0 || i0 >= b.length || f >= sr * 0.45) return;
  const n = Math.min(b.length - i0, Math.ceil(tau * 7 * sr) + 2), k = Math.exp(-1 / (tau * sr)), r = rise || 0;
  let e = amp, ph = rnd() * TAU;
  const a = Math.max(1, Math.round(0.00015 * sr));
  for (let i = 0; i < n; i++) {
    const w = i < a ? 0.5 - 0.5 * Math.cos(Math.PI * i / a) : 1;
    ph += TAU * f * (1 + r * i / (tau * sr)) / sr;
    b[i0 + i] += Math.sin(ph) * e * w; e *= k;
  }
  mark(b, i0 + n - 1);
}
/* A gas bubble ringing as it forms or bursts: Minnaert's resonance f = 3.26 / R (an air bubble of radius R metres in water
   at one atmosphere), its damping delta (0.05 in clean water, more in mud), its pitch rising a little as it rises (van den
   Doel's bubble, 2005) */
function bubble(b     , t        , R        , amp        , delta        , sr        , rnd              )       {
  const f = 3.26 / R, tau = 1 / (Math.PI * f * delta);
  ring(b, t, f, tau, amp, sr, rnd, 0.1 + 0.2 * rnd());
}
/* A swish: noise under a smooth swell from t0 for d seconds, `shape` its power (1 a sine arch, more for a sharper middle) */
function swish(b     , t0        , d        , amp        , sr        , rnd              , shape         )       {
  const i0 = Math.max(0, Math.round(t0 * sr)), n = Math.min(b.length - i0, Math.round(d * sr)), p = shape || 1;
  if (n <= 0) return;
  for (let i = 0; i < n; i++) b[i0 + i] += (rnd() * 2 - 1) * amp * Math.pow(Math.sin(Math.PI * i / n), p);
  mark(b, i0 + n - 1);
}
/* A swish whose loudness wanders as turbulence does (the water round a wading leg): three slow sines at random rates */
function surge(b     , t0        , d        , amp        , sr        , rnd              )       {
  const i0 = Math.max(0, Math.round(t0 * sr)), n = Math.min(b.length - i0, Math.round(d * sr));
  if (n <= 0) return;
  const f = [2 + rnd() * 3, 4 + rnd() * 4, 7 + rnd() * 5], ph = [rnd() * TAU, rnd() * TAU, rnd() * TAU];
  for (let i = 0; i < n; i++) {
    const t = i / sr, m = 0.55 + 0.25 * Math.sin(TAU * f[0] * t + ph[0]) + 0.15 * Math.sin(TAU * f[1] * t + ph[1]) + 0.1 * Math.sin(TAU * f[2] * t + ph[2]);
    b[i0 + i] += (rnd() * 2 - 1) * amp * m * Math.sin(Math.PI * i / n);
  }
  mark(b, i0 + n - 1);
}
/* A blow through something soft: the force a half-sine of length tau (s) on a mass-spring of frequency f and damping
   zeta, which is what the body of a heel landing is, a dull "dup" with nothing ringing after it (zeta near a half) */
function thump(b     , t        , tau        , f        , zeta        , amp        , sr        )       {
  const i0 = Math.round(t * sr); if (i0 < 0 || i0 >= b.length) return;
  const w = TAU * f, wd = w * Math.sqrt(Math.max(0.05, 1 - zeta * zeta)), n = Math.min(b.length - i0, Math.round((tau + 6 / (zeta * w)) * sr));
  const np = Math.max(2, Math.round(tau * sr)), dt = 1 / sr;
  /* the spring's displacement x'' + 2 zeta w x' + w^2 x = F(t), stepped semi-implicitly; what is heard is its velocity */
  let x = 0, v = 0, pk = 0;
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const F = i < np ? Math.sin(Math.PI * i / np) : 0;
    v += (F * w * w - 2 * zeta * w * v - w * w * x) * dt; x += v * dt;
    out[i] = v; if (Math.abs(v) > pk) pk = Math.abs(v);
  }
  if (pk > 0) for (let i = 0; i < n; i++) b[i0 + i] += out[i] / pk * amp;
  mark(b, i0 + n - 1);
  void wd;
}
/* The modes of something struck by a half-sine blow of length tau: each mode at its own frequency f, dying in tau = Q /
   (pi f), at the share of the blow's spectrum at f, |cos(pi f tau) / (1 - (2 f tau)^2)| (a short blow excites the high
   modes, a long one only the low) */
function struck(b     , t        , blow        , modes            , amp        , sr        , rnd              )       {
  for (const [f0, Q, g] of modes) {
    const f = f0 * (0.9 + 0.2 * rnd()), x = 2 * f * blow, d = Math.abs(1 - x * x) < 1e-3 ? Math.PI / 4 : Math.abs(Math.cos(Math.PI * f * blow) / (1 - x * x));
    ring(b, t, f, Q / (Math.PI * f), amp * g * Math.min(1, d), sr, rnd);
  }
}
/* An amplitude from a power law (Pareto, shape alpha), capped: most events small, a few large, as cracks and crumples are */
const pareto = (rnd              , alpha        , cap        )         => Math.min(cap, Math.pow(1 - rnd() * 0.999, -1 / alpha));

/* ---- the step's force -------------------------------------------------------------------------------------------------- */
/* The ground's push through one stance, a sample a millisecond, in his body weights; and the moments that matter. */
function stance(sp     , tauHeel        )      {
  const V = sp.speed > 0 ? sp.speed : 1.4, run = sp.run != null ? !!sp.run : V > 2.2;
  const hz = sp.hz > 0 ? sp.hz : run ? 2.55 + 0.08 * V : 1 + 0.55 * V;
  const care = clamp(sp.careful || 0, 0, 1);
  const duty = run ? SV.duty.run : SV.duty.walk - 0.04 * clamp(V - 1.4, 0, 1);
  const T = clamp(2 * duty / hz, 0.16, 1.2);
  /* the heel's speed down onto the ground (EST: 0.3 of his speed and a little, slower placed with care or crouching) */
  const vh = (0.3 * V + (run ? 0.2 : 0.08)) * (1 - 0.55 * care) * (sp.crouch ? 0.85 : 1);
  const M = sp.mass > 0 ? sp.mass : 104, W = M * 9.81;
  const n = Math.max(2, Math.round(T * 1000)), F = new Float32Array(n + 1);
  /* the heel transient: the leg's 6.5 % of his mass stopped by the sole in tau, a half-sine of impulse m v */
  const tauI = clamp(tauHeel, 0.004, 0.08), Ai = 0.065 * M * vh * Math.PI / (2 * tauI) / W, ni = Math.round(tauI * 1000);
  const s1 = 0.85 + 0.15 * Math.min(1.6, V / 1.4);
  for (let k = 0; k <= n; k++) {
    const x = k / n, taper = x < 0.06 ? (x / 0.06) * (x / 0.06) * (3 - 2 * x / 0.06) : x > 0.94 ? ((1 - x) / 0.06) * ((1 - x) / 0.06) * (3 - 2 * (1 - x) / 0.06) : 1;
    let f        ;
    if (run) f = 2.4 * Math.pow(Math.min(1.5, V / 3.5), 0.3) * Math.pow(Math.sin(Math.PI * x), 1.3);
    else {
      const g1 = Math.exp(-0.5 * ((x - 0.25) / 0.13) ** 2), g2 = Math.exp(-0.5 * ((x - 0.75) / 0.13) ** 2);
      f = (0.5 * Math.sin(Math.PI * x) + 0.8 * s1 * g1 + 0.75 * s1 * g2) * taper;
    }
    if (k < ni) f += Ai * Math.sin(Math.PI * k / ni);
    F[k] = f;
  }
  /* where the ground's events fall: mostly while the load climbs (dF/dt > 0), a quarter as much while it falls, and a
     little all through the roll of the foot */
  const up = new Float32Array(n), down = new Float32Array(n);
  for (let k = 0; k < n; k++) { const d = F[k + 1] - F[k]; up[k] = d > 0 ? d : 0; down[k] = d < 0 ? -d : 0; }
  return { V, run, hz, care, T, vh, M, W, F, up, down, n, tauI,
    flat: run ? 0.035 : clamp(0.1 * T, 0.05, 0.12),     // the forefoot down
    heelOff: run ? 0.5 * T : 0.62 * T,                  // the heel up, the toes still down
    swing: Math.max(0.15, (1 - duty) * 2 / hz),          // the foot in the air until the next
    E: Math.sqrt(M / 104) * (vh / 0.5) };               // the blow against a man of 104 kg walking at 1.4 m/s
}
/* Event times (s) drawn from a weighting over the stance's milliseconds (inverse sampling of its sum) */
function times(n        , w              , from        , to        , rnd              )           {
  const a = Math.max(0, Math.floor(from * 1000)), b = Math.min(w.length, Math.ceil(to * 1000));
  let sum = 0; for (let k = a; k < b; k++) sum += w[k];
  const out           = [];
  if (!(sum > 0) || n <= 0) { for (let i = 0; i < n; i++) out.push(from + rnd() * (to - from)); return out; }
  for (let i = 0; i < n; i++) {
    let r = rnd() * sum, k = a;
    for (; k < b - 1; k++) { r -= w[k]; if (r <= 0) break; }
    out.push((k + rnd()) / 1000);
  }
  return out;
}
/* the loading weights: the load's climb, `down` of its fall (what was pressed springing back, settling), and a floor
   through the stance (the foot rolling over it) */
function loadW(st     , floor        , down         )               {
  const w = new Float32Array(st.n), m = st.up.reduce((s        , v        ) => s + v, 0) / st.n, d = down != null ? down : 0.25;
  for (let k = 0; k < st.n; k++) w[k] = st.up[k] + d * st.down[k] + floor * m;
  return w;
}

/* ---- the A-weighted level a meter reads -------------------------------------------------------------------------------- */
/* IEC 61672's A-weighting as six first-order sections by the bilinear transform with prewarped corners (poles at 20.6 Hz
   twice, 107.7, 737.9 and 12194 Hz twice; four zeros at nought), set to 0 dB at 1 kHz. */
const AW = new Map             ();
function aSections(sr        )      {
  let S = AW.get(sr); if (S) return S;
  const K = 2 * sr, sec             = [];
  const pre = (f        )         => 2 * sr * Math.tan(Math.PI * f / sr);
  const hp = (f        ) => { const w = pre(f); sec.push([K / (K + w), -K / (K + w), (w - K) / (K + w)]); };
  const lp = (f        ) => { const w = pre(f); sec.push([w / (K + w), w / (K + w), (w - K) / (K + w)]); };
  hp(20.598997); hp(20.598997); hp(107.65265); hp(737.86223); lp(12194.217); lp(12194.217);
  /* the gain at 1 kHz, put back to 1 */
  const om = TAU * 1000 / sr; let g = 1;
  for (const [b0, b1, a1] of sec) {
    const nr = b0 + b1 * Math.cos(om), ni = -b1 * Math.sin(om), dr = 1 + a1 * Math.cos(om), di = -a1 * Math.sin(om);
    g *= Math.hypot(nr, ni) / Math.hypot(dr, di);
  }
  S = { sec, g: 1 / g }; AW.set(sr, S); return S;
}
/* LAFmax in dB re full scale: A-weighted, the square averaged with a 125 ms time constant, its greatest value */
function afMax(x              , sr        )         {
  const A = aSections(sr), s = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) s[i] = x[i] * A.g;
  for (const [b0, b1, a1] of A.sec) { let x1 = 0, y1 = 0; for (let i = 0; i < s.length; i++) { const y = b0 * s[i] + b1 * x1 - a1 * y1; x1 = s[i]; y1 = y; s[i] = y; } }
  const k = 1 / (0.125 * sr); let m = 0, top = 0;
  for (let i = 0; i < s.length; i++) { m += (s[i] * s[i] - m) * k; if (m > top) top = m; }
  return 10 * Math.log10(top + 1e-20);
}
SV.afMax = afMax;

/* ---- the grounds' voices ----------------------------------------------------------------------------------------------- */
/* What a hard surface is to a boot heel: the heel block's and the shell's modes (f, Q, share), how bright the blow is (the
   top of its click), the grit lying on it, the body's thump, how rough it is to a scuffing toe. EST, from the shape of
   footsteps recorded on each (the clicks of a heel on concrete near 1-3 kHz, darker on asphalt, brighter on ice). */
const HARD      = {
  asphalt: { modes: [[1100, 3, 1], [2600, 4, 0.7], [5200, 2.5, 0.3]], top: 5500, grit: 0.5, thump: 0.9, rough: 0.6 },
  concrete: { modes: [[1300, 3, 1], [3000, 4, 0.7], [6200, 2.5, 0.35]], top: 7500, grit: 0.35, thump: 0.8, rough: 0.45 },
  flags: { modes: [[1250, 3, 1], [2900, 4, 0.7], [6000, 2.5, 0.35]], top: 7000, grit: 0.45, thump: 0.8, rough: 0.5, rock: 0.25 },
  setts: { modes: [[1200, 3, 0.8], [2700, 4, 0.6], [5600, 2.5, 0.3]], top: 6500, grit: 0.6, thump: 0.85, rough: 0.55, knock: true },
  ice: { modes: [[2200, 6, 1], [4800, 7, 0.6], [8200, 5, 0.3]], top: 11000, grit: 0.1, thump: 0.7, rough: 0.15 },
  floor: { modes: [[1300, 3, 1], [3100, 4, 0.7], [6400, 2.5, 0.35]], top: 8000, grit: 0.2, thump: 0.75, rough: 0.3, squeak: 0.04 },
  frozen: { modes: [[1000, 2.5, 1], [2400, 3, 0.6], [5000, 2.5, 0.25]], top: 6000, grit: 0.7, frost: true, thump: 1, rough: 0.55 }
};
const HARD_OF      = { asphalt: 'asphalt', concrete: 'concrete', slabs: 'concrete', airfield: 'concrete', quay: 'concrete', flags: 'flags', paving: 'flags', setts: 'setts', cobbles: 'setts', ice: 'ice', floor: 'floor', frozen: 'frozen' };

/* A heel and a forefoot on something hard: the click, the thump, the slap and its puff, the grit, the scuff, a wet film */
function hard(C     , kind        , gain        )       {
  const { sp, st, sr, rnd, out } = C, H = HARD[kind] || HARD.concrete, E = st.E;
  const click = bus(out.length), air = bus(out.length), grit = bus(out.length), body = bus(out.length);
  const tauC = 0.00025 * (1 + 0.6 * rnd());
  /* the heel: its modes struck by a blow of a quarter of a millisecond, a touch of raw noise for the lugs' bite */
  struck(click, 0, tauC, H.modes, Math.pow(E, 1.3), sr, rnd);
  burst(click, 0, 0.5 * Math.pow(E, 1.3), 0.0004, sr, rnd);
  thump(body, 0, st.tauI, 110 + 40 * rnd(), 0.45, H.thump * E, sr);
  /* the forefoot comes down flat: a softer click, lower, and the air under the sole puffed out */
  struck(click, st.flat, tauC * 1.8, H.modes.map((m          ) => [m[0] * 0.85, m[1], m[2]]), 0.45 * E, sr, rnd);
  burst(air, st.flat + 0.001, 0.35 * E, 0.0025, sr, rnd, 0.0008);
  thump(body, st.flat, st.tauI * 1.5, 90 + 30 * rnd(), 0.5, 0.35 * H.thump * E, sr);
  /* a sett or two knocking in its bed of sand; a flag that rocks on its bed */
  if (H.knock) for (let i = 0; i < 2; i++) ring(click, 0.002 + i * (st.flat - 0.002), 650 + 650 * rnd(), 0.004 + 0.004 * rnd(), 0.35 * E, sr, rnd);
  if (H.rock && rnd() < H.rock) { thump(body, st.flat + 0.01, 0.006, 160 + 100 * rnd(), 0.3, 0.45 * E, sr); burst(grit, st.flat + 0.012, 0.2 * E, 0.002, sr, rnd); }
  /* grit under the heel and the rolling foot, and under the toes as they pivot: tiny crushings, bright; on frozen ground
     the frost crystals */
  const gw = loadW(st, 0.15), ng = Math.round((H.grit + (C.sp.grit || 0)) * (25 + 25 * E) * (C.wet > 0.5 ? 0.5 : 1));
  for (const t of times(Math.round(ng * 0.7), gw, 0, Math.min(st.T, st.flat + 0.15), rnd)) burst(grit, t, 0.25 * pareto(rnd, 2.5, 5) * Math.sqrt(E), 0.00008 + 0.00017 * rnd(), sr, rnd);
  for (const t of times(ng - Math.round(ng * 0.7), gw, st.heelOff, st.T, rnd)) burst(grit, t, 0.2 * pareto(rnd, 2.5, 5) * Math.sqrt(E), 0.00008 + 0.00017 * rnd(), sr, rnd);
  /* the toes scuff as they push off and leave: friction noise for 60 ms; dragged feet (the infected) far longer */
  const sc = (sp.drag ? 2.5 : 1) * H.rough * (0.6 + 0.4 * E) * (st.run ? 1.4 : 1), sd = sp.drag ? 0.16 : 0.06;
  swish(air, Math.max(st.heelOff, st.T - sd), sd, 0.12 * sc, sr, rnd, 1.5);
  burst(click, st.T, 0.08 * E, 0.0003, sr, rnd);
  /* rubber on a smooth wet or polished floor: now and then a squeak, a stick-slip chirp */
  if ((H.squeak || (C.wet > 0.5 && kind !== 'ice' ? 0.05 : 0)) && rnd() < (H.squeak || 0.05)) {
    const f0 = 1300 + 1300 * rnd(), i0 = Math.round((st.T - 0.04) * sr), n = Math.round((0.02 + 0.03 * rnd()) * sr); let ph = 0;
    for (let i = 0; i < n && i0 + i < air.length; i++) { const x = i / n; ph += TAU * f0 * (1 + 0.15 * x) / sr; air[i0 + i] += 0.12 * E * Math.sin(Math.PI * x) * (Math.sin(ph) + 0.4 * Math.sin(2 * ph) + 0.2 * Math.sin(3 * ph)); }
    mark(air, i0 + n);
  }
  /* a road running with water: the heel's splat and the sole lifting off the film */
  if (C.wet >= 0.6 && kind !== 'floor' && kind !== 'frozen') {
    burst(air, 0.001, 0.35 * E * C.wet, 0.012, sr, rnd, 0.002);
    burst(air, st.T - 0.01, 0.15 * E * C.wet, 0.01, sr, rnd, 0.003);
  }
  band(click, 300, H.top, sr); band(air, 800, 7000, sr); band(grit, H.frost ? 4500 : 3000, H.frost ? 10000 : 11000, sr); band(body, 40, 600, sr);
  addInto(out, click, gain); addInto(out, air, gain); addInto(out, grit, gain * (H.frost ? 1.2 : 1)); addInto(out, body, gain * 0.9);
}

/* A wooden floor or a deck: the heel on boards, and the boards and their bay answering the blow; now and then a creak */
function boards(C     , deck         , gain        )       {
  const { sp, st, sr, rnd, out } = C, E = st.E, b = bus(out.length), creak = bus(out.length);
  hard(C, 'floor', gain * 0.6);
  /* the bay between the joists and the planks: struck by the heel's whole blow (tauI), so the low modes take it */
  const modes = deck ? [[65, 4, 1], [170, 9, 0.6], [420, 12, 0.3]] : [[90, 4, 1], [220, 9, 0.6], [520, 12, 0.35]];
  struck(b, 0, st.tauI, modes, 0.9 * E, sr, rnd);
  struck(b, st.flat, st.tauI * 1.3, modes, 0.4 * E, sr, rnd);
  /* a creak: a board's nails slipping, stick after stick, quickening, each slip ringing the board */
  if (!deck && rnd() < 0.07 + 0.1 * (sp.careful || 0)) {
    const t0 = 0.15 * st.T + rnd() * 0.3 * st.T, d = 0.12 + 0.18 * rnd(), f0 = 120 + 80 * rnd(), f1 = f0 * (1.6 + 0.6 * rnd()), fr = 600 + 500 * rnd();
    for (let t = 0; t < d;) { const x = t / d, r = f0 + (f1 - f0) * x; ring(creak, t0 + t, fr * (0.97 + 0.06 * rnd()), 0.002, 0.25 * Math.sin(Math.PI * x), sr, rnd); t += (1 / r) * (0.9 + 0.2 * rnd()); }
  }
  band(b, 40, 2000, sr); band(creak, 300, 3000, sr);
  addInto(out, b, gain); addInto(out, creak, gain);
}

/* Stones: gravel, ballast, a bed of rounded pebbles, rubble. Events while the load climbs, sizes by a power law; the big
   ones crunch low as well; the toes kick a few that roll; rubble has glass and metal in it that rings. */
const STONES      = {
  gravel: { n: 140, tau: [0.00025, 0.0009], hi: [1200, 9000], lo: 0.35, alpha: 2.2, kick: 0.12 },
  ballast: { n: 90, tau: [0.0004, 0.0016], hi: [700, 6500], lo: 0.55, alpha: 2, kick: 0.1 },
  pebbles: { n: 220, tau: [0.00015, 0.0006], hi: [1800, 11000], lo: 0.25, alpha: 2.4, kick: 0.25 },
  rubble: { n: 70, tau: [0.0006, 0.003], hi: [500, 5000], lo: 0.8, alpha: 1.8, kick: 0.1, clinks: true }
};
function stones(C     , kind        , gain        )       {
  const { st, sr, rnd, out } = C, K = STONES[kind] || STONES.gravel, E = st.E;
  const hi = bus(out.length), lo = bus(out.length), ringing = bus(out.length), body = bus(out.length);
  const N = Math.round(K.n * Math.pow(st.M / 104, 0.7) * (0.6 + 0.4 * st.vh / 0.5) * (C.wet > 0.6 ? 0.85 : 1) * (0.85 + 0.3 * rnd()));
  const w = loadW(st, 0.03, 0.1), loadN = Math.round(N * 0.84), pushN = N - loadN, kickN = Math.round((3 + 4 * rnd()) * (st.run ? 2 : 1));
  const rate = (t        )         => { const k = Math.min(st.n - 1, Math.max(0, Math.floor(t * 1000))); return Math.pow((st.up[k] + 1e-4) / (C.upMean || 1e-4), 0.25); };
  C.upMean = st.up.reduce((s        , v        ) => s + v, 0) / st.n;
  const one = (t        , s        ) => {
    const a = pareto(rnd, K.alpha, 6) * (t < st.T ? Math.min(2, rate(t)) : 0.7), tau = K.tau[0] + (K.tau[1] - K.tau[0]) * Math.min(1, (a - 1) / 3) * (0.7 + 0.6 * rnd());
    burst(hi, t, 0.22 * a * s, tau, sr, rnd);
    if (a > 1.6 && rnd() < K.lo + 0.3) burst(lo, t, 0.2 * a * s, 0.002 + 0.003 * rnd(), sr, rnd, 0.0004);
  };
  for (const t of times(loadN, w, 0, st.T, rnd)) one(t, Math.sqrt(E));
  for (const t of times(pushN, w, st.heelOff, st.T, rnd)) one(t, 0.8 * Math.sqrt(E));
  /* stones kicked by the toes, rolling and settling after the foot has gone */
  for (let i = 0; i < kickN + Math.round(K.kick * 10 * (st.run ? 2 : 1)); i++) one(st.T + Math.min(0.2, -Math.log(1 - rnd() * 0.99) * 0.03), 0.4);
  if (K.clinks) for (let i = 0, m = 2 + Math.floor(rnd() * 6); i < m; i++) { const t = st.T * rnd(); ring(ringing, t, 2500 + 4500 * rnd(), 0.006 + 0.014 * rnd(), 0.12 * pareto(rnd, 2, 3), sr, rnd); }
  thump(body, 0, Math.max(0.018, st.tauI), 95 + 25 * rnd(), 0.5, 0.5 * E, sr);
  const wetTop = C.wet > 0.6 ? 0.8 : 1;
  band(hi, K.hi[0], K.hi[1] * wetTop, sr); band(lo, 180, 1100, sr); band(ringing, 1500, 12000, sr); band(body, 40, 500, sr);
  addInto(out, hi, gain); addInto(out, lo, gain * (0.6 + K.lo)); addInto(out, ringing, gain); addInto(out, body, gain);
}

/* Sand: dry, it shears and hisses as the boot sinks and sprays off the toe; wet, it pats and squishes */
function sand(C     , gain        )       {
  const { st, sr, rnd, out } = C, E = st.E, wet = C.wet;
  const hiss = bus(out.length), grains = bus(out.length), body = bus(out.length), sq = bus(out.length);
  if (wet < 0.45) {
    /* the hiss follows the sinking: the load's climb, smoothed over 6 ms, and the shear of the toe pushing back */
    const w = loadW(st, 0.05, 0.1), n = w.length, env = new Float32Array(n);
    let m = 0; for (let k = 0; k < n; k++) { m += (w[k] - m) * 0.17; env[k] = Math.sqrt(m); }
    let top = 0; for (let k = 0; k < n; k++) if (env[k] > top) top = env[k];
    for (let i = 0, N = Math.min(hiss.length, Math.round(st.T * sr)); i < N; i++) { const k = Math.min(n - 1, Math.floor(i / sr * 1000)); hiss[i] += (rnd() * 2 - 1) * 0.5 * E * env[k] / (top || 1); }
    mark(hiss, Math.round(st.T * sr));
    swish(hiss, st.T - 0.08, 0.14, 0.3 * E * (st.run ? 1.6 : 1), sr, rnd, 1.2);
    for (const t of times(40, w, 0, st.T, rnd)) burst(grains, t, 0.12 * pareto(rnd, 2.5, 4), 0.0001 + 0.0002 * rnd(), sr, rnd);
    for (let i = 0; i < 30; i++) burst(grains, st.T + rnd() * 0.12, 0.05 * pareto(rnd, 2.5, 3), 0.0001, sr, rnd);
    thump(body, 0, Math.max(0.045, st.tauI), 70 + 15 * rnd(), 0.6, 0.3 * E, sr);
    band(hiss, 300, 2500, sr, 2); band(grains, 1500, 6500, sr);
  } else {
    thump(body, 0, Math.max(0.022, st.tauI), 110 + 20 * rnd(), 0.5, 0.7 * E, sr);
    burst(hiss, 0.001, 0.4 * E, 0.004, sr, rnd, 0.001);
    burst(sq, 0.004, 0.3 * E * wet, 0.025, sr, rnd, 0.004);
    for (let i = 0, k = 3 + Math.floor(rnd() * 6); i < k; i++) bubble(grains, 0.01 + rnd() * 0.15 * st.T, 0.0005 + 0.0015 * rnd(), 0.08, 0.1, sr, rnd);
    if ((C.sp.sink || 0) > 0.008) suction(C, 0.3, gain);
    band(hiss, 300, 2500, sr); band(sq, 300, 1800, sr); band(grains, 1200, 9000, sr);
  }
  band(body, 40, 500, sr);
  addInto(out, hiss, gain); addInto(out, grains, gain); addInto(out, body, gain); addInto(out, sq, gain);
}

/* Soil: a dull thud and its crumbs; frozen, it is hard; ploughed, its clods break; wet, it squelches */
function soil(C     , opt     , gain        )       {
  const { st, sr, rnd, out } = C, E = st.E, sp = C.sp;
  if (sp.frozen && !(C.wet >= 0.85)) return hard(C, 'frozen', gain);
  const body = bus(out.length), crumbs = bus(out.length), clods = bus(out.length);
  const firm = opt.firm != null ? opt.firm : 1, dry = clamp(1 - C.wet * 1.4, 0, 1);
  thump(body, 0, Math.max(0.018 + 0.02 * (1 - firm), st.tauI), 85 + 45 * firm * rnd(), 0.5, (0.5 + 0.3 * firm) * E, sr);
  if (firm > 0.5 && dry > 0.3) burst(crumbs, 0, 0.25 * E * dry, 0.0003, sr, rnd);
  const w = loadW(st, 0.2);
  for (const t of times(Math.round((opt.plough ? 35 : 12) * dry * (0.7 + 0.6 * rnd())), w, 0, st.T, rnd)) burst(crumbs, t, 0.12 * pareto(rnd, 2.2, 4) * Math.sqrt(E), 0.0003 + 0.0012 * rnd(), sr, rnd);
  if (opt.plough) for (const t of times(Math.round(6 * (0.5 + dry)), w, 0, st.T, rnd)) burst(clods, t, 0.3 * pareto(rnd, 2, 3) * Math.sqrt(E), 0.002 + 0.002 * rnd(), sr, rnd, 0.0005);
  /* the trickle of soil off the boot as it lifts */
  if (dry > 0.4) for (let i = 0; i < 8; i++) burst(crumbs, st.T + rnd() * 0.2, 0.04 * pareto(rnd, 2.5, 3), 0.0003, sr, rnd);
  band(body, 40, 500, sr); band(crumbs, 600, 5500, sr); band(clods, 300, 2200, sr);
  addInto(out, body, gain); addInto(out, crumbs, gain); addInto(out, clods, gain);
  if (C.wet >= 0.4) squelch(C, (C.wet - 0.4) / 0.6 * 0.6, gain);
}

/* Wet ground taking a boot: the splat of water and soil pushed aside, bubbles of the air squeezed out ringing, a squish */
function squelch(C     , amount        , gain        )       {
  const { st, sr, rnd, out } = C, E = st.E, sink = C.sp.sink || 0;
  if (!(amount > 0.02)) return;
  const splat = bus(out.length), bub = bus(out.length);
  const deep = clamp(sink / 0.05, 0, 3);
  burst(splat, 0.002, 0.5 * E * Math.sqrt(amount), 0.02 + 0.015 * deep, sr, rnd, 0.004);
  burst(splat, 0.2 * st.T, 0.2 * amount, 0.04, sr, rnd, 0.01);
  const nb = Math.round(8 + 40 * amount * Math.pow(Math.max(0.1, deep), 0.7));
  for (const t of times(nb, loadW(st, 0.05, 0.3), 0.005, 0.45 * st.T, rnd)) {
    const R = 0.0015 * Math.pow(7 / 1.5, rnd());                  // log-uniform, 1.5 to 7 mm
    bubble(bub, t, R, 0.5 * Math.pow(R / 0.004, 0.8) * (0.6 + 0.8 * rnd()), 0.12, sr, rnd);
  }
  band(splat, 90, 1100, sr, 2); band(bub, 250, 5000, sr);
  addInto(out, splat, gain); addInto(out, bub, gain);
  if (sink > 0.01 || amount > 0.5) suction(C, (amount - 0.3) / 0.7, gain);
}
/* The boot coming out: the sole lifts, a hollow opens under it that the wet ground holds shut until air breaks in at its
   edge. The hollow sings as it opens (its pitch rising with the opening, as a Helmholtz resonator's does: f grows as the
   root of the neck's area), the seal goes with a pop, and a few bubbles after. How hard the ground holds is how wet it is
   (a flat sole seals on saturated soil however little it went in); how deep the boot went makes it longer. */
function suction(C     , amount        , gain        )       {
  const { st, sr, rnd, out } = C, sink = C.sp.sink || 0, sat = clamp(amount, 0, 1);
  const z = clamp(sink, 0, 0.2), D = 0.06 + 0.06 * sat + 1.0 * z, A = 0.8 * sat * (0.6 + 0.4 * Math.min(1, z / 0.05)) * (st.run ? 1.3 : 1);
  if (!(A > 0.02)) return;
  const cav = bus(out.length), pop = bus(out.length);
  const t0 = Math.max(st.heelOff, st.T - D * 0.6), i0 = Math.round(t0 * sr), n = Math.round(D * sr);
  const f1 = 110 * (1 + 0.3 * rnd()) / (1 + z * 3 + 0.3 * sat), f2 = f1 * (3.2 + rnd());
  /* the hollow: noise through a resonance swept from f1 to f2 (Q 4), swelling as the pressure under the sole falls; a
     resonator's own gain grows as its frequency falls, so the hollow is set by what it measures (its RMS), not by that */
  let y1 = 0, y2 = 0, ss = 0;
  const h = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = i / n, f = f1 * Math.pow(f2 / f1, x), w = TAU * f / sr, r = Math.exp(-Math.PI * f / 4 / sr);
    const y = (rnd() * 2 - 1) + 2 * r * Math.cos(w) * y1 - r * r * y2; y2 = y1; y1 = y;
    h[i] = y * Math.pow(x, 0.7) * (x > 0.92 ? (1 - x) / 0.08 : 1); ss += h[i] * h[i];
  }
  const k = 0.18 * A / Math.sqrt(ss / n + 1e-20);
  for (let i = 0; i < n && i0 + i < cav.length; i++) cav[i0 + i] += h[i] * k;
  mark(cav, i0 + n);
  /* the seal going, and the air in it as bubbles */
  const tp = t0 + D;
  burst(pop, tp, 0.6 * A, 0.003, sr, rnd, 0.0003);
  for (let i = 0, k = 2 + Math.floor(rnd() * 5); i < k; i++) bubble(pop, tp + rnd() * 0.06, 0.002 + 0.006 * rnd(), 0.2 * A, 0.1, sr, rnd);
  band(cav, 60, 1500, sr); band(pop, 150, 4000, sr);
  addInto(out, cav, gain); addInto(out, pop, gain);
}

/* Mud and marsh: little thud, a heavy squelch, and the suck coming out */
function mud(C     , marsh         , gain        )       {
  const { st, sr, out } = C, body = bus(out.length);
  thump(body, 0, Math.max(0.05, st.tauI), 70, 0.7, 0.35 * st.E, sr);
  band(body, 40, 400, sr); addInto(out, body, gain);
  squelch(C, clamp(0.45 + 0.55 * C.wet, 0, 1) * (marsh ? 1.2 : 1), gain);
  if (marsh) puddle(C, 0.01 + 0.02 * C.wet, gain * 0.4);
}

/* Grass and reeds: the turf under the sole, the blades crushed (a swish), and where they stand tall the leg swinging
   through them; dry stalks and frost crackle, wet blades are softer and throw drops */
function blades(C     , kind        , gain        )       {
  const { sp, st, sr, rnd, out } = C, E = st.E;
  const h = sp.grass > 0 ? sp.grass : kind === 'reeds' ? 1.2 : kind === 'meadow' ? 0.3 : 0.06;
  const dry = clamp(sp.dry || 0, 0, 1) * (1 - 0.8 * clamp(C.wet, 0, 1)), wet = clamp(C.wet - 0.3, 0, 0.7) / 0.7;
  const frost = sp.tempC != null && sp.tempC < -1 && !(sp.snow > 0.02);
  if (kind === 'reeds') squelch(C, 0.3 + 0.4 * wet, gain * 0.6); else soil(C, { firm: kind === 'grass' ? 0.8 : 0.6 }, gain * (kind === 'grass' ? 0.7 : 0.6));
  const sw = bus(out.length), cr = bus(out.length), knocks = bus(out.length);
  /* under the sole */
  burst(sw, 0.002, 0.35 * Math.min(1, h / 0.08) * (1 - 0.5 * wet) * Math.sqrt(E), 0.045, sr, rnd, 0.008);
  /* the leg through it: from the heel coming up until the foot is down again ahead, louder the faster */
  if (h > 0.12) {
    const t0 = st.T - 0.05, d = st.swing + 0.1, a = 0.5 * clamp((h - 0.1) / 0.4, 0, 1.2) * Math.pow(Math.min(2.5, st.V / 1.4), 1.5);
    swish(sw, t0, d, a, sr, rnd, 1.5);
    if (kind === 'reeds') for (let i = 0, k = 8 + Math.floor(rnd() * 8); i < k; i++) burst(knocks, t0 + rnd() * d, 0.25 * pareto(rnd, 2, 3), 0.0005 + 0.001 * rnd(), sr, rnd);
    if (wet > 0) for (let i = 0, k = Math.round(10 * wet * Math.min(1, h / 0.2)); i < k; i++) bubble(knocks, t0 + rnd() * d, 0.0004 + 0.0006 * rnd(), 0.05, 0.08, sr, rnd);
  }
  const nc = Math.round((kind === 'grass' ? 25 : 50) * dry + (frost ? 30 : 0));
  if (nc > 0) {
    const w = loadW(st, 0.2), nl = Math.round(nc * (h > 0.12 ? 0.6 : 1));
    for (const t of times(nl, w, 0, st.T, rnd)) burst(cr, t, 0.15 * pareto(rnd, 2, 5), 0.0001 + 0.0002 * rnd(), sr, rnd);
    for (let i = nl; i < nc; i++) burst(cr, st.T - 0.05 + rnd() * (st.swing + 0.1), 0.1 * pareto(rnd, 2, 4), 0.0001 + 0.0002 * rnd(), sr, rnd);
  }
  if (wet > 0) burst(sw, 0.003, 0.25 * wet * Math.sqrt(E), 0.02, sr, rnd, 0.003);
  if (kind === 'reeds') band(sw, 800, 5000, sr); else band(sw, 1500, wet > 0.3 ? 5500 : 8500, sr);
  band(cr, frost ? 3000 : 2500, 10000, sr); band(knocks, 700, 6000, sr);
  addInto(out, sw, gain); addInto(out, cr, gain); addInto(out, knocks, gain);
}

/* The forest floor: humus under leaf litter. Dry litter crumples, a power law of crackles (crumpling's own statistics:
   Houle and Sethna, 1996); a dry twig may snap, in two; wet litter is a damp hush */
function litter(C     , gain        )       {
  const { sp, st, sr, rnd, out } = C, E = st.E;
  const dry = clamp(sp.dry != null ? sp.dry : 0.5, 0, 1) * (1 - 0.85 * clamp(C.wet, 0, 1)), wet = clamp(C.wet, 0, 1);
  soil(C, { firm: 0.3 }, gain * 0.6);
  const cr = bus(out.length), rus = bus(out.length), snap = bus(out.length);
  const N = Math.round((60 + 120 * dry) * (1 - 0.7 * wet) * Math.sqrt(E) * (0.8 + 0.4 * rnd())), w = loadW(st, 0.25);
  for (const t of times(Math.round(N * 0.75), w, 0, st.T, rnd)) burst(cr, t, 0.12 * pareto(rnd, 1.6, 8), 0.00008 + 0.0003 * rnd(), sr, rnd);
  for (const t of times(N - Math.round(N * 0.75), w, st.heelOff, st.T + 0.05, rnd)) burst(cr, t, 0.1 * pareto(rnd, 1.6, 6), 0.00008 + 0.0003 * rnd(), sr, rnd);
  swish(rus, 0, st.T * 0.5, 0.08 * (0.4 + dry), sr, rnd, 1);
  if (dry > 0.3 && rnd() < 0.1 * dry + 0.02) {
    const t = 0.03 + rnd() * 0.25 * st.T;
    burst(snap, t, 1.2 * E, 0.00015, sr, rnd);
    ring(snap, t, 1600 + 1900 * rnd(), 0.004 + 0.006 * rnd(), 0.5, sr, rnd); ring(snap, t, 2800 + 2000 * rnd(), 0.003 + 0.004 * rnd(), 0.3, sr, rnd);
    burst(snap, t + 0.015 + rnd() * 0.02, 0.5 * E, 0.00015, sr, rnd);
  }
  band(cr, wet > 0.5 ? 900 : 1500, wet > 0.5 ? 5000 : 10000, sr); band(rus, 2000, 8000, sr); band(snap, 900, 12000, sr);
  addInto(out, cr, gain); addInto(out, rus, gain); addInto(out, snap, gain);
}

/* Water by its depth: a puddle's slap and spray, a plunge and slosh at the shin, a surge round a wading leg */
function puddle(C     , d        , gain        )       {
  const { st, sr, rnd, out } = C, E = st.E, k = Math.min(1, d / 0.025);
  const sl = bus(out.length), dr = bus(out.length), bub = bus(out.length);
  burst(sl, 0.0005, 0.9 * E * k, 0.003, sr, rnd, 0.0005);
  /* the spray: drops thrown up and falling back, thick at first, fewer after; some trap a bubble as they land */
  const n = Math.round((40 + 300 * d) * k * (0.8 + 0.4 * rnd()));
  for (let i = 0; i < n; i++) { const t = 0.002 + Math.min(0.2, -Math.log(1 - rnd() * 0.99) * 0.045); burst(dr, t, 0.12 * pareto(rnd, 2.2, 3), 0.0002 + 0.0004 * rnd(), sr, rnd); if (rnd() < 0.3) bubble(bub, t, 0.0005 + 0.001 * rnd(), 0.08, 0.06, sr, rnd); }
  for (let i = 0, m = 1 + Math.floor(rnd() * 3); i < m; i++) bubble(bub, 0.005 + rnd() * 0.025, 0.0025 + 0.0045 * rnd(), 0.35 * k, 0.06, sr, rnd);
  /* the foot lifting out, and the drips off the boot */
  for (let i = 0; i < 15 * k; i++) burst(dr, st.T + rnd() * 0.05, 0.08, 0.0003, sr, rnd);
  for (let i = 0; i < 6 * k; i++) { const t = st.T + 0.05 + rnd() * 0.25; burst(dr, t, 0.05, 0.0003, sr, rnd); bubble(bub, t, 0.0008 + 0.0008 * rnd(), 0.04, 0.06, sr, rnd); }
  band(sl, 700, 7000, sr); band(dr, 1500, 9000, sr); band(bub, 400, 9000, sr);
  addInto(out, sl, gain); addInto(out, dr, gain); addInto(out, bub, gain);
}
function water(C     , d        , gain        )       {
  const { st, sr, rnd, out } = C, E = st.E;
  if (d < 0.08) { puddle(C, d, gain); const b = bus(out.length); thump(b, 0, 0.015, 120, 0.5, 0.3 * E, sr); band(b, 40, 1500, sr); addInto(out, b, gain); return; }
  const pl = bus(out.length), bub = bus(out.length), sl = bus(out.length), dr = bus(out.length);
  if (d < 0.3) {
    /* the plunge: the foot going in, the big bubble of air it takes down with it, the water sloshing round the shin */
    burst(pl, 0.002, 0.8 * E, 0.06, sr, rnd, 0.004);
    bubble(bub, 0.015 + rnd() * 0.025, 0.008 + 0.01 * rnd(), 0.45, 0.1, sr, rnd);
    for (let i = 0, k = 4 + Math.floor(rnd() * 5); i < k; i++) bubble(bub, 0.01 + rnd() * 0.12, 0.002 + 0.004 * rnd(), 0.18, 0.08, sr, rnd);
    surge(sl, 0.05, 0.3, 0.35 * (d / 0.3), sr, rnd);
    /* out again: the water pouring off the boot */
    burst(pl, st.T, 0.3 * E, 0.04, sr, rnd, 0.01);
    for (let i = 0; i < 60; i++) { const t = st.T + 0.05 + Math.min(0.35, -Math.log(1 - rnd() * 0.99) * 0.08); burst(dr, t, 0.06 * pareto(rnd, 2.2, 3), 0.0003, sr, rnd); if (rnd() < 0.25) bubble(bub, t, 0.0006 + 0.001 * rnd(), 0.05, 0.06, sr, rnd); }
  } else {
    /* wading: the foot's fall is under water; what is heard is the leg pushed through it and where it cuts the surface */
    const b = bus(out.length); thump(b, 0, 0.03, 60, 0.6, 0.25 * E, sr); band(b, 30, 300, sr); addInto(out, b, gain);
    const step = 1 / Math.max(0.6, st.hz);
    surge(sl, 0, step * 1.1, 0.7 * Math.pow(Math.min(2, st.V / 1), 1.5) * Math.min(1, d / 0.6), sr, rnd);
    for (let i = 0; i < 40; i++) burst(dr, rnd() * step, 0.05 * pareto(rnd, 2.2, 3), 0.0003, sr, rnd);
    for (let i = 0, k = 4 + Math.floor(rnd() * 7); i < k; i++) bubble(bub, rnd() * step, 0.004 + 0.011 * rnd(), 0.2, 0.08, sr, rnd);
  }
  band(pl, 300, 4000, sr); band(bub, 120, 9000, sr); band(sl, 120, d < 0.3 ? 900 : 1400, sr); band(dr, 1500, 9000, sr);
  addInto(out, pl, gain); addInto(out, bub, gain); addInto(out, sl, gain); addInto(out, dr, gain);
}

/* Snow: crunched by what this step presses; squeaking when cold; slushy when near melting; a powder's hush in deep fresh
   snow; the ground under it when the boot gets down to it */
function snow(C     , gain        )       {
  const { sp, st, sr, rnd, out } = C, E = st.E;
  const tc = Number.isFinite(sp.tempC) ? sp.tempC : -6;
  const cold = clamp((-tc - 5) / 15, 0, 1), wetS = clamp((tc + 2) / 2, 0, 1);
  const dz = Math.max(0, sp.dz != null ? sp.dz : Math.min(0.1, (sp.snow || 0) * 0.6)), fresh = clamp(dz / 0.08, 0, 1.2);
  const packed = (sp.pressed || 0) > 0.01 || sp.packed ? 1 : 0;
  const hi = bus(out.length), lo = bus(out.length), sq = bus(out.length), soft = bus(out.length), body = bus(out.length);
  const w = loadW(st, 0.03, 0.08);
  /* the bonds breaking as the pack is pressed: the more pressed, the more; fewer and duller as it turns wet */
  const N = Math.round(((25 + 120 * fresh) * (1 - 0.6 * wetS) + 15 * packed) * Math.sqrt(st.M / 104) * (0.85 + 0.3 * rnd()));
  const cr = 1 - 0.5 * cold;
  for (const t of times(Math.round(N * 0.8), w, 0, st.T, rnd)) { const a = pareto(rnd, 2, 6); burst(hi, t, 0.18 * a * cr, 0.00015 + 0.00065 * rnd(), sr, rnd); if (rnd() < 0.4) burst(lo, t, 0.25 * a, 0.002 + 0.002 * rnd(), sr, rnd, 0.0005); }
  for (const t of times(N - Math.round(N * 0.8), w, st.heelOff, st.T, rnd)) burst(hi, t, 0.14 * pareto(rnd, 2, 5), 0.00015 + 0.0005 * rnd(), sr, rnd);
  /* the squeak: bonds slipping in quick succession, stick and slip a thousand times a second and more, a rasp near
     1-1.6 kHz; more of it the colder, and in a packed print */
  const K = Math.round(cold * (6 + 10 * fresh + 6 * packed));
  for (const t of times(K, w, 0, st.T, rnd)) {
    /* one train: the same slip again and again, at its own rate (the squeak's pitch), each a click */
    const f = 1000 * Math.pow(1.6, rnd()), d = 0.01 + 0.025 * rnd(), a = 1.6 * cold * (0.5 + rnd());
    for (let u = 0; u < d;) { const x = u / d, i = Math.round((t + u) * sr); if (i >= 0 && i + 1 < sq.length) { const v = a * Math.sin(Math.PI * x); sq[i] += v; sq[i + 1] -= 0.6 * v; mark(sq, i + 1); } u += (1 / f) * (0.97 + 0.06 * rnd()); }
  }
  /* wet snow: a squish, and slush's small bubbles */
  if (wetS > 0) {
    burst(soft, 0.003, 0.5 * wetS * E, 0.04, sr, rnd, 0.005);
    for (let i = 0, k = Math.round(6 * wetS); i < k; i++) bubble(soft, 0.01 + rnd() * 0.3 * st.T, 0.001 + 0.002 * rnd(), 0.1, 0.1, sr, rnd);
  }
  /* deep fresh snow: the boot ploughing in and lifting out, a soft hush */
  if (fresh > 0.3) { swish(soft, 0, 0.3 * st.T, 0.12 * Math.min(1, fresh), sr, rnd, 1); swish(soft, 0.8 * st.T, 0.2 * st.T + 0.12, 0.08 * Math.min(1, fresh), sr, rnd, 1); }
  /* the body's thud through the snow, softer the more there is to press */
  thump(body, 0, clamp(0.02 + 0.04 * fresh, st.tauI, 0.08), 80 + 20 * rnd(), 0.6, 0.4 * E, sr);
  /* the snow is porous: fresh powder soaks up the top, a packed print less */
  const top = (2000 + 3000 * (1 - 0.6 * Math.min(1, fresh))) * (1 - 0.5 * wetS) * (packed ? 1.2 : 1);
  band(hi, 500, top, sr, 2); peakQ(lo, 320, 1.5, sr); band(sq, 850, 1900, sr, 2); band(soft, 250, 2000, sr, 2); band(body, 40, 450, sr);
  /* below about -10 °C the squeak is the step's loudest part, the crunch under it: its energy set against the crunch's,
     2.5 times the cold's share of it (at -16 °C about twice the crunch) */
  const es = energy(sq);
  if (es > 0) { const g = Math.sqrt(2.5 * cold * (energy(hi) + energy(lo) * (1 - 0.6 * wetS) ** 2) / es), n = Math.min(sq.length, sq.end + 4096); for (let i = 0; i < n; i++) sq[i] *= g; }
  addInto(out, hi, gain); addInto(out, lo, gain * (1 - 0.6 * wetS)); addInto(out, sq, gain); addInto(out, soft, gain); addInto(out, body, gain);
  /* the ground under it, if the boot gets down to it: muffled by what is left over it */
  if ((sp.snow || 0) < 0.06 && sp.under) { const g = bus(out.length); thump(g, 0.01, 0.012, 120, 0.5, 0.4 * E, sr); burst(g, 0.01, 0.2 * E, 0.0006, sr, rnd); band(g, 40, 900, sr); addInto(out, g, gain); }
}

/* A man crawling: no heel, the body and limbs dragged over the ground, a push at a time */
function crawl(C     , gain        )       {
  const { sp, st, sr, rnd, out } = C, g = sp.ground, d = clamp(0.8 / Math.max(0.5, st.hz), 0.3, 0.9);
  const dragB = bus(out.length), ev = bus(out.length);
  const snowy = (sp.snow || 0) > 0.02, wetd = sp.water > 0.02;
  let lo = 900, hi = 5000, a = 0.35;
  if (wetd) { lo = 150; hi = 1200; a = 0.5; for (let i = 0; i < 3; i++) bubble(ev, rnd() * d, 0.003 + 0.004 * rnd(), 0.15, 0.08, sr, rnd); }
  else if (snowy) { lo = 400; hi = 3000; a = 0.3; }
  else if (g === 'grass' || g === 'meadow' || g === 'reeds' || g === 'forest') { lo = 1500; hi = 7000; a = 0.35; for (let i = 0; i < (g === 'forest' ? 50 : 10); i++) burst(ev, rnd() * d, 0.08 * pareto(rnd, 1.8, 5), 0.0002, sr, rnd); }
  else if (g === 'gravel' || g === 'ballast' || g === 'pebbles' || g === 'rubble') { for (let i = 0; i < 45; i++) burst(ev, rnd() * d, 0.15 * pareto(rnd, 2.2, 4), 0.0004 + 0.0006 * rnd(), sr, rnd); a = 0.15; lo = 1000; hi = 7000; }
  else if (g === 'mud' || g === 'marsh') { lo = 150; hi = 1500; a = 0.45; for (let i = 0; i < 4; i++) bubble(ev, rnd() * d, 0.002 + 0.004 * rnd(), 0.15, 0.12, sr, rnd); }
  else { for (let i = 0; i < 30; i++) burst(ev, rnd() * d, 0.06 * pareto(rnd, 2.5, 4), 0.0001, sr, rnd); }
  swish(dragB, 0, d, a, sr, rnd, 1.2);
  band(dragB, lo, hi, sr); band(ev, 300, 10000, sr);
  addInto(out, dragB, gain); addInto(out, ev, gain);
}

/* ---- one footfall ------------------------------------------------------------------------------------------------------- */
/* How long the heel's blow takes on each ground (s): the sole's give on hard ground, the ground's own give elsewhere */
const BLOW      = { hard: 0.01, setts: 0.01, ice: 0.008, boards: 0.012, gravel: 0.02, ballast: 0.02, pebbles: 0.025, rubble: 0.018,
  sand: 0.045, soil: 0.022, plough: 0.035, forest: 0.03, grass: 0.025, meadow: 0.028, reeds: 0.04, mud: 0.05, marsh: 0.06, snow: 0.04, water: 0.03 };
/* sp: the footing (footing.ts P.footingAt) and the step (P.stepOf), and a seed; sampleRate. A Float32Array at the level REF. */
function render(sp     )               {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  sp = sp || {};
  const sr = sp.sampleRate || 48000, rnd = mulberry32(((sp.seed | 0) * 2654435761) ^ 0x51f7);
  const g = sp.ground || 'hard', wet = clamp(sp.wet || 0, 0, 1);
  const st = stance(sp, sp.frozen && !(sp.snow > 0.02) ? 0.01 : BLOW[g] || 0.02);
  const n = Math.round((st.T + (sp.prone ? 1 : 0) + 0.75) * sr), out      = new Float32Array(n); out.end = 0;
  const C = { sp, st, sr, rnd, out, wet };
  const surface = sp.surface || '';
  if (sp.prone) crawl(C, 1);
  else if ((sp.water || 0) >= 0.01) water(C, sp.water, 1);
  else if ((sp.snow || 0) >= 0.02 || g === 'snow') snow(C, 1);
  else switch (g) {
    case 'hard': hard(C, HARD_OF[surface] || (sp.indoor ? 'floor' : 'asphalt'), 1); break;
    case 'setts': hard(C, 'setts', 1); break;
    case 'ice': hard(C, 'ice', 1); break;
    case 'boards': boards(C, surface === 'deck', 1); break;
    case 'gravel': case 'ballast': case 'pebbles': case 'rubble': stones(C, g, 1); break;
    case 'sand': sand(C, 1); break;
    case 'plough': soil(C, { firm: 0.4, plough: true }, 1); break;
    case 'mud': mud(C, false, 1); break;
    case 'marsh': mud(C, true, 1); break;
    case 'forest': litter(C, 1); break;
    case 'grass': case 'meadow': case 'reeds': blades(C, g, 1); break;
    default: soil(C, { firm: surface === 'track' ? 1 : 0.8 }, 1);
  }
  /* the end: nothing under 30 Hz, trimmed after its last sound, faded, and brought to the reference level */
  const v = out.subarray(0, Math.min(n, out.end + 1));
  G.dsp.filt(v, G.dsp.bq('hp', 30, 0.707, sr));
  let pk = 0; for (let i = 0; i < v.length; i++) { const a = Math.abs(v[i]); if (a > pk) pk = a; }
  let last = v.length - 1; while (last > 0 && Math.abs(v[last]) < pk * 2e-4) last--;
  const res = new Float32Array(Math.min(v.length, last + Math.round(0.01 * sr)));
  res.set(v.subarray(0, res.length));
  G.dsp.fade(res, sr, Math.min(0.01, res.length / sr / 4));
  const L = afMax(res, sr);
  let k = Math.pow(10, (SV.REF - L) / 20);
  if (pk * k > 0.95) k = 0.95 / pk;
  for (let i = 0; i < res.length; i++) res[i] *= k;
  const ms = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
  SV.stats.renders++; SV.stats.ms += ms; if (ms > SV.stats.worst) SV.stats.worst = ms;
  return res;
}
SV.render = render; SV.stance = stance; SV.HARD = HARD; SV.STONES = STONES; SV.BLOW = BLOW;
root.CinderStepVoice = SV;
if (typeof module !== 'undefined' && module.exports) module.exports = SV;

/* ---- in the page: the Player plays a footfall ------------------------------------------------------------------------- */
/* The sound worker loads this file with gunaudio.js, so a footfall is rendered off the page's thread. */
const SW = root.CinderSoundWorker;
if (SW && SW.register) SW.register('step-voice.js');
if (G.Player && typeof document !== 'undefined') {
  /* spec: what render() takes; opt: what Player.play takes (distance, pan, env, when, volume, db...). Played at its time
     (opt.when) if its take is back by then; up to a tenth of a second late it is played at once; later than that it is
     dropped (a footfall heard a tenth of a second after the foot is down is a footfall on the wrong foot). */
  G.Player.prototype.footfall = function (           spec     , opt     ) {
    const pl = this, sr = pl.sr, job = Object.assign({}, spec, { sampleRate: sr });
    const play = (data              ) => {
      if (!data || !data.length) return null;
      const now = pl.ctx.currentTime, when = opt.when != null ? opt.when : now;
      if (when < now - 0.1) { SV.stats.late = (SV.stats.late || 0) + 1; return null; }
      const b = pl.ctx.createBuffer(1, data.length, sr); b.copyToChannel(data, 0);
      return pl.play(b, Object.assign({}, opt, { when: Math.max(when, now), rate: 1 }), 'step');
    };
    const W = root.CinderSoundWorker;
    if (!W || W.sync || !W.start || !W.start()) return play(render(job));
    W.request({ kind: 'footfall', spec: job, sampleRate: sr }).then((out     ) => play(out && out[0]), () => play(render(job)));
    return null;
  };
}
})(typeof self !== 'undefined' && typeof window === 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
