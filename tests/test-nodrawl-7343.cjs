/* No drawl 7.343: a high voice's least pace, and every man a little quicker. Under a second, no model loaded.
   - a man's habitual pace is never under .88 + .02 a semitone his calm pitch sits over 112 Hz
   - a man at or under 112 Hz is drawn as he was (the floor does not move his draw, nor any other trait of his)
   - the high men's least pace is above the low men's
   - every line is said 1.06 times as fast as the same man in the same moment was
   node tests/test-nodrawl-7343.cjs */
'use strict';
const path = require('node:path'), assert = require('node:assert/strict');
const GAME = path.join(__dirname, '..', 'game');
for (const f of ['voice-model.js', 'voice-live.js']) require(path.join(GAME, f));
const VM = globalThis.CinderVoiceModel, VL = globalThis.CinderVoiceLive, P = VL.F.voice.pace;
const men = [];
for (let i = 0; i < 400; i++) {
  const name = 'test-' + i, body = { stature: 1.6 + .3 * ((i * 37) % 100) / 100 };
  const per = P.per; P.per = 0; const old = VL.voiceOf(name, body); P.per = per;
  men.push({ old, now: VL.voiceOf(name, body) });
}
const tests = []; const test = (n, f) => tests.push([n, f]);
test('his pace is never under the least his pitch allows', () => {
  for (const { now } of men) {
    const least = Math.max(.88, .88 + .02 * 12 * Math.log2(now.hz / 112));
    assert(now.pace >= least - 1e-9, now.key + ': ' + now.hz.toFixed(1) + ' Hz at pace ' + now.pace.toFixed(3) + ' under ' + least.toFixed(3));
  }
});
test('a man at or under 112 Hz is drawn as before, and nobody else changes', () => {
  for (const { old, now } of men) {
    const { pace: a, ...restOld } = old, { pace: b, ...restNow } = now;
    assert.deepEqual(restNow, restOld, now.key + ': a trait other than his pace moved');
    if (now.hz <= 112) assert.equal(b, a, now.key + ': a low voice\'s pace moved');
    assert(b >= a, now.key + ': the floor slowed a man');
  }
  assert(men.some(m => m.now.pace > m.old.pace), 'the floor lifted nobody');
});
test('the high voices\' least pace is above the low voices\'', () => {
  const lo = Math.min(...men.filter(m => m.now.hz < 112).map(m => m.now.pace)), hi = Math.min(...men.filter(m => m.now.hz >= 135).map(m => m.now.pace));
  assert(hi > lo + .04, 'least pace over 135 Hz ' + hi.toFixed(3) + ', under 112 Hz ' + lo.toFixed(3));
});
test('every line 1.06 times as quick, in every moment', () => {
  const v = men[0].now;
  for (const m of [{ effort: 2, arousal: .1, composure: .8 }, { effort: 15, arousal: .7, composure: .5 }, { effort: 14, arousal: .5, composure: .2 }]) {
    const all = VM.K.pace.all, a = VM.knobs(v, m, 110).speed; VM.K.pace.all = 1; const b = VM.knobs(v, m, 110).speed; VM.K.pace.all = all;
    assert(Math.abs(a / b - 1.06) < 1e-9, 'ratio ' + (a / b));
  }
});
let fail = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { fail++; console.log('FAIL ' + n + '\n     ' + e.message); } }
console.log(fail ? fail + ' failed' : 'all ' + tests.length + ' passed'); process.exit(fail ? 1 : 0);
