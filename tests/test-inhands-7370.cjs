/* In his hands 7.370: shapes and directions. A gloved hand closes round a grip as a hand does: each bone of a finger is a
   chord of the circle round the grip's axis, so each joint bends by half the two chords it joins, and no joint further than
   a finger's can. When he lets go, his right thumb goes from its rest to the weapon release in the battle's reach time
   (an elite's no slower than an untrained man's) and presses it; while he speaks, his left thumb holds the microphone's
   switch, and lets it go after. Not cleared, his thumb stays off the release. The cockpit's probe turns its depth back into distance by the lens's own law, and its
   faces leave out nothing its march can reach.
     node tests/test-inhands-7370.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
const base = GAME + '/';
for (const [, f] of fs.readFileSync(base + 'index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(base + f); }
/* (the hands, the cockpit and the shaders' text are the page's: loaded here by name over a bare document) */
global.window = global;
const el = () => ({ style: {}, getContext: () => null, appendChild() {}, addEventListener() {}, setAttribute() {}, classList: { add() {}, remove() {}, toggle() {} }, querySelector: () => null, querySelectorAll: () => [] });
global.document = { createElement: el, getElementById: () => null, addEventListener() {}, body: el(), head: el(), querySelector: () => null, querySelectorAll: () => [], documentElement: el() };
for (const f of ['air-models.js', 'jet-pit.js', 'pilot-hands.js', 'gl-core.js']) require(base + f);
const PH = globalThis.CinderPilotHands, JP = globalThis.CinderJetPit, GC = globalThis.CinderGLCore, DEG = Math.PI / 180;
let n = 0; const ok = (name, fn) => { const note = fn(); n++; console.log('ok  ', name + (note ? '\n       ' + note : '')); };
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, what + ': ' + a + ' against ' + b);

/* TEST BED: the cockpit's two grips put where the test wants them, upright and facing forward (jet-pit.ts places them
   where face-cam.ts's seated man has his hands, and face-cam needs the page's renderer); the hands are the module's own.
   The battle's time and radio log are the test's, and the talker is found by his call sign alone. */
JP.pose = () => ({ R: { T: { east: false } }, grip: { r: { c: [.45, .17, -.3], g: [0, 0, 1], f: [1, 0, 0] }, l: { c: [.42, -.24, -.22], g: [0, 0, 1], f: [1, 0, 0] } } });
delete globalThis.CinderAircrew; globalThis.CinderTween = { valid: false };
const SIM = global.sim = { time: 0, radioLog: [] };
let jets = 0; const jet = (skill) => ({ id: 'j' + (++jets), callsign: 'TALON 1-1', team: 0, skill, cleared: true, run: { phase: 'RUNIN' } });
const SEAT = { kind: 'jet', model: 'hog' };
const at = (c, t) => { SIM.time = t; return PH.pose(c, SEAT); };

ok('a finger closes round the grip as a finger does: each bone a chord of the circle round its axis', () => {
  /* the stick's grip is 39 mm across where the fingers close (pilot-hands.ts handOn); a finger's middle line lies on the
     circle of the grip's radius and the finger's half-thickness; the index stands off it along the trigger */
  const H = at(jet(.7), 10).r.H, Rg = .0195, rows = [];
  PH.FING.forEach((F, i) => {
    if (i === 0) return;
    const b = H.bones.filter(q => q.mesh[0] === 'f' && q.mesh[1] === i), Rc = Rg + F.r;
    for (const k of [1, 2]) near(Math.hypot(b[k].o[0], b[k].o[1]), Rc, 1e-9, F.n + ' joint ' + k + ' on its circle');
    /* each bone turns through its chord's angle, 2 asin(l / 2R); a joint bends by half the two it joins */
    const th = F.L.map(l => 2 * Math.asin(l / (2 * Rc)));
    const turn = (u, v) => Math.acos(Math.max(-1, Math.min(1, u.x[0] * v.x[0] + u.x[1] * v.x[1] + u.x[2] * v.x[2])));
    const pip = turn(b[0], b[1]), dip = turn(b[1], b[2]);
    near(dip, (th[1] + th[2]) / 2, 1e-9, F.n + ': the last joint');
    /* (the middle finger's knuckle is on its circle, so its first bone is a chord too; the ring's and the little finger's
       lie back along the hand, off theirs, and their first bones are not) */
    if (i === 1) near(pip, (th[0] + th[1]) / 2, 1e-9, F.n + ': the middle joint');
    /* inside what a finger can: the middle joint to about 110 degrees, the last to about 90 */
    assert.ok(pip < 110 * DEG && dip < 90 * DEG, F.n + ' bent past a finger: ' + pip / DEG + ', ' + dip / DEG);
    rows.push(F.n + ' ' + Math.round(pip / DEG) + ' and ' + Math.round(dip / DEG));
  });
  return 'on the stick its joints bend ' + rows.join(', ') + ' degrees';
});

ok('on a cleared run his right thumb rests on the weapon release, presses it when he lets go and holds it for the pair', () => {
  const T = {};
  for (const skill of [0, 1]) {
    const c = jet(skill); c.run = { phase: 'DIVE', started: false };
    assert.equal(at(c, 10).r.thumb.k, 'rest');                  // rolling in: his thumb on the side of the grip
    assert.match(PH.doing(c).r, /on the stick/);
    c.run.started = true;                                        // on the dive line, tracking the target (passes.ts)
    let P = at(c, 10.5);
    assert.equal(P.r.thumb.k, 'release'); assert.ok(!P.r.thumb.there, 'there at once');
    let t = 10.5; while (t < 11 && !at(c, t).r.thumb.there) t += .002;
    T[skill] = t - 10.5;
    assert.ok(T[skill] > .05 && T[skill] < .45, 'a thumb\'s 4 cm in ' + T[skill] + ' s');
    assert.ok(!at(c, 11.5).r.thumb.press, 'pressed while he tracks'); assert.match(PH.doing(c).r, /thumb on the weapon release/);
    c.run.pickleAt = 12;                                         // his eye has it; his thumb a moment after (passes.ts)
    assert.ok(!at(c, 11.98).r.thumb.press, 'pressed before the battle let go');
    c.run.pickleAt = null; c.run.phase = 'RELEASE';              // the first bomb gone
    assert.ok(at(c, 12.01).r.thumb.press, 'not pressed as the first bomb goes'); assert.ok(at(c, 12.04).r.thumb.press, 'let up between the bombs');
    c.run.phase = 'OVER'; c.run.dropped = 12.07;                 // the second bomb gone
    assert.ok(at(c, 12.15).r.thumb.press); assert.match(PH.doing(c).r, /pressing the weapon release/);
    assert.ok(!at(c, 12.21).r.thumb.press, 'held long after the pair');
    assert.equal(at(c, 12.3).r.thumb.k, 'rest');
  }
  assert.ok(T[1] <= T[0], 'the elite slower than the untrained');
  /* not cleared, the pass is dry: his thumb stays off the release, and his moment comes and goes with no press */
  const d = jet(.7); d.cleared = false; d.run = { phase: 'DIVE', started: true };
  assert.equal(at(d, 30).r.thumb.k, 'rest'); d.run.pickleAt = 30.5;
  assert.ok(!at(d, 30.49).r.thumb.press && at(d, 30.49).r.thumb.k === 'rest', 'pressed on a dry pass');
  return 'onto the release as he settles in the dive: untrained ' + Math.round(T[0] * 1000) + ' ms, elite ' + Math.round(T[1] * 1000) + ' ms (' + PH.moveTime(.0378, 0, .008).toFixed(3) + ' and ' + PH.moveTime(.0378, 1, .008).toFixed(3) + ' s by the law); pressed from the first bomb to 0.12 s after the second';
});

ok('while he speaks his left thumb holds the microphone switch, and lets it go after', () => {
  const c = jet(.7);
  SIM.radioLog = [{ net: 'AIR:0', fromCall: 'TALON', time: 21, seconds: 1.6 }];
  assert.equal(at(c, 20).l.thumb.k, 'rest');
  assert.equal(at(c, 20.8).l.thumb.k, 'mic');        // (a quarter of a second before his first word)
  const P = at(c, 21.4); assert.ok(P.l.thumb.press); assert.match(PH.doing(c).l, /pressing the microphone/);
  assert.equal(at(c, 23).l.thumb.k, 'rest');
  SIM.radioLog = [];
  return 'on the switch from 20.75 s, pressing by 21.4, back on the throttle by 23 (his call 21 to 22.6 s)';
});

ok('the cockpit\'s probe turns its depth back into distance, and its faces leave out nothing its march can reach', () => {
  const G = GC.PROBE_GLSL, src = (f) => fs.readFileSync(base + f, 'utf8');
  /* the shader's own law, read from its text and run: 2FN / ((F+N) - z (F-N)), then |d| over d's largest part */
  const m = G.match(/return (2\.\*F\*N\/\(\(F\+N\)-z\*\(F-N\)\)\*length\(d\)\/max\(w,1e-6\));/); assert.ok(m, 'probeAt\'s law');
  const law = new Function('F', 'N', 'z', 'd', 'w', 'const length=v=>Math.hypot(...v),max=Math.max;return ' + m[1].replace(/(\d)\.(?!\d)/g, '$1.0') + ';');
  const N = +src('gl-world.js').match(/const PROBE[^\n]*near:([\d.]+)/)[1], F = +src('gl-world.js').match(/const PROBE[^\n]*far:([\d.]+)/)[1];
  for (const d of [[1, 0, 0], [.3, -.9, .2], [.5, .5, .5], [-.2, .1, -.7]]) for (const s of [.05, .4, 1.3, 2.8]) {
    const L = Math.hypot(...d), w = Math.max(...d.map(Math.abs)), zv = s * w / L;           // its depth along its face's axis
    const zn = (F + N) / (F - N) - 2 * F * N / ((F - N) * zv);                                 // what that lens writes, -1 to 1
    near(law(F, N, zn, d, w), s, 1e-9, 'a distance of ' + s + ' m back');
  }
  /* the march: its steps grow from 1.5 cm by 5%, forty of them, and it stops at 97% of the far plane */
  const st = G.match(/for\(int i=0;i<(\d+);i\+\+\)/), t0 = G.match(/float t=([\d.]+),tp=t;/), inc = G.match(/t\+=([\d.]+)\+([\d.]+)\*t;/), stop = G.match(/if\(L>uProbeK\.y\*([\d.]+)\)break;/);
  assert.ok(st && t0 && inc && stop, 'the march\'s steps');
  let t = +t0[1]; for (let i = 0; i < +st[1]; i++) t += +inc[1] + +inc[2] * t;
  const REACH = +src('battle-air.js').match(/const REACH=([\d.]+);/)[1];
  assert.ok(REACH > F * +stop[1], 'the faces leave out what the march can reach');
  return 'near ' + N + ' m, far ' + F + ' m; the march goes ' + t.toFixed(2) + ' m from the glass and stops ' + (F * +stop[1]).toFixed(2) + ' m from the probe; its faces leave out only what is wholly past ' + REACH + ' m';
});

console.log('\n' + n + ' passed');
