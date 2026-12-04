/* In the hull 7.286: a fighting vehicle's crew heard on their intercom. Shape and direction:
   - the hull's own noise (vehicle-voice.js inside): its engine's firing rate and harmonics standing; its tracks' strikes
     added when it moves, at its speed over the links' pitch, louder at a crewman's ear
   - each crewman on his own microphone (a padded helmet's throat microphone, a crewman's helmet's boom), his voice raised
     over what reaches his ear under his helmet: more when it moves, more under the padded helmet than the crewman's
   - the throat microphone passes less of the top of his voice and less of the hull's noise than a boom
   - the seat's ear passes the man with each line, and a fire command's calls go as priority traffic; lines for the
     listener's own ears are made first and a line past its use is dropped unmade; a call is said keyed, in the battle's
     time for its words, and held on the crew's party line only to its last word
   - a vehicle's crew are men of its army: its names and its army's ways, their dice where they were
   node tests/test-hull-7286.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
for (const f of ['radio-chain.js', 'voice-tongue.js', 'voice-g2p.js', 'voice-model.js', 'voice-live.js', 'vehicle-voice.js']) require(path.join(TREE, f));
const S = CinderSim.Simulation, VL = CinderVoiceLive, RC = CinderRadioChain, VV = CinderVehicleVoice, CIx = CinderCrewIntercom;
const tests = []; const test = (n, f) => tests.push([n, f]);

S.settings = { mode: 'battle', mapSize: 240, biome: 'summer', seed: 5, factions: ['federation', 'coalition'] };
const sim = new S(5);
for (let i = 0; i < 200; i++) sim.step(.1);   // the crews have talked by now (the carriers' fire commands)
const crewed = (sim.vehicles || []).filter((v) => CIx.hasIntercom(sim, v));
const cdr = (v) => sim.unitById(v.crew.find((c) => c.station === 'Commander').unitId);
const at = (v, sp, f) => { const was = v.speedNow; v.speedNow = sp; try { return f(); } finally { v.speedNow = was; } };

test("the hull's own noise: its engine standing, its tracks' strikes as it moves, louder at his ear", () => {
  const v = crewed[0]; assert.ok(v, 'a crewed vehicle');
  const still = at(v, 0, () => VV.inside(sim, v)), moving = at(v, 2.6, () => VV.inside(sim, v));
  const D = VV.DT[v.vehicleClass], f = VV.fireHz(D, D.E.idle);
  assert.ok(Math.abs(still.tones[0][0] - f) < .01, 'its firing rate at idle, ' + f + ' Hz');
  assert.equal(still.tones.length, 4); assert.equal(still.clatter, null);
  assert.ok(Math.abs(moving.clatter[0] - 2.6 / VV.PITCH[D.key]) < .01, 'the links strike at speed over pitch');
  const u = cdr(v), il = S.earProtectorSpec(u, sim).il;
  assert.ok(RC.placeAtEar(moving, il) > RC.placeAtEar(still, il) + 5, 'moving is louder at his ear');
});

test('each crewman on his own microphone, his voice raised over his hull: more moving, more under a padded helmet', () => {
  const byHead = {};
  for (const v of crewed) {
    const u = cdr(v), line = (sp) => at(v, sp, () => VL.lineOf(sim, 'GUNNER, SABOT, TANK.', { id: 'x', from: u.id, priority: 'priority', quality: 1, channel: 'intercom' }));
    const a = line(0), b = line(2.6);
    assert.equal(a.R.mic, CIx.model.boom[u.headgear] ? 'boom' : 'throat');
    assert.equal(typeof a.R.place, 'object', 'his own hull, not the fixed place');
    assert.ok(b.m.effort > a.m.effort + 2, u.headgear + ': ' + a.m.effort.toFixed(1) + ' standing, ' + b.m.effort.toFixed(1) + ' moving');
    byHead[u.headgear] = b.m.effort;
    /* a man of his army: named by its people, his dice under the name he was first made with (the base lists') */
    assert.equal(u.person.faction, sim.factionKey(v.team), u.person.name);
    assert.ok(u.person.nameKey && u.person.nameKey !== u.person.name, u.person.name + ' dealt as ' + u.person.nameKey);
  }
  assert.ok(byHead.padded > byHead.crewhelm + 4, 'the padded helmet keeps less out: ' + JSON.stringify(byHead));
});

test('the throat microphone: less of the top of his voice and less of the hull than a boom', () => {
  const sr = 24000, n = sr, dry = new Float32Array(n);
  let s = 7; const r = () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) >>> 0) / 4294967296) - .5;
  for (let i = 0; i < n; i++) dry[i] = (i % 200 === 0 ? .9 : 0) + (i > .7 * n ? .25 * r() : 0);   // a 120 Hz buzz, then a hiss
  const v = crewed[0], place = at(v, 2.6, () => VV.inside(sim, v));
  const top = (x) => { const y = x.slice(); RC._test.butter(y, 'hp', 3000, 4, sr); let a = 0, b = 0; for (let i = 0; i < x.length; i++) { a += y[i] * y[i]; b += x[i] * x[i]; } return a / b; };
  const spec = (mic) => ({ set: 'intercom', mic, place, effort: 10, quality: 1, seed: 3 });
  const boom = RC.render(dry, sr, spec('boom')), throat = RC.render(dry, sr, spec('throat'));
  assert.ok(top(throat.audio) < top(boom.audio) / 3, 'over 3 kHz: ' + top(throat.audio).toFixed(4) + ' against ' + top(boom.audio).toFixed(4));
  assert.ok(throat.info.snrMic > boom.info.snrMic + 6, 'his voice over the hull at the mic: ' + throat.info.snrMic + ' against ' + boom.info.snrMic + ' dB');
});

test("the seat's ear passes the man with each line; a fire command's calls are priority, keyed and at the battle's pace; the headsets find the game's sound", () => {
  const src = fs.readFileSync(path.join(TREE, 'seat-intercom.js'), 'utf8');
  assert.match(src, /sp\.say\(r\.text, \{[^}]*from: r\.from, priority: r\.priority/);
  /* game.js's audio is a variable of the page's script; window.audio is the sound button (an element by its id), with no
     AudioContext: a headset that looks there never makes its speaker (the radar's was silent from 7.102 to 7.286) */
  for (const f of ['seat-intercom.js', 'aew-scope.js', 'stroke-voice.js'])
    assert.doesNotMatch(fs.readFileSync(path.join(TREE, f), 'utf8'), /\(root\s*\)\.audio\b|\broot\.audio\b|window\.audio\s*[;&|)]/, f + ' takes the game\'s sound from the window');
  /* the worker: a flash call, then the listener's own ears (the seat's and the radar's headsets), then the rest; a line
     past its use (by) dropped unmade, the world's shouts given theirs */
  const W = fs.readFileSync(path.join(TREE, 'voice-worker.js'), 'utf8');
  assert.ok(W.includes('order(a)-order(b)') && W.includes('job.by&&Date.now()>job.by'), 'the worker orders by ear and drops past use');
  for (const f of ['seat-intercom.js', 'aew-scope.js']) assert.ok(fs.readFileSync(path.join(TREE, f), 'utf8').includes('speaker.ear = true'), f + ': a headset');
  assert.ok(fs.readFileSync(path.join(TREE, 'voices-out.js'), 'utf8').includes("rank:L.flash?'flash':'shout',by}"), 'the world\'s shouts carry their use');
  const log = crewed.flatMap((v) => (v.ic ? v.ic.log : []));
  const fire = log.find((r) => /^GUNNER, /.test(r.text)), move = log.find((r) => /^DRIVER, /.test(r.text));
  assert.ok(fire && fire.priority === 'priority', 'the fire command');
  if (move) assert.equal(move.priority, 'routine');
  /* a call is said as the battle has it said: keyed (his breath before his switch, none on the intercom), its words in the
     battle's time for them (the time the seat asks of a line made ahead is the one the battle gives it when said), the
     voice keeping to it within its reach; and on the crew's party line the seat's speaker holds a line only to its last
     word, not to its whole sound */
  assert.ok(src.includes('lead: false') && src.includes('IC.secsOf(text)'), "keyed, at the battle's length");
  for (const r of log) assert.equal(r.seconds, CIx.secsOf(r.text), r.text);
  const VMsrc = fs.readFileSync(path.join(TREE, 'voice-model.js'), 'utf8');
  assert.ok(VMsrc.includes('kn.fit=clamp(kn.own/opt.secs,1,K.fit.most)'), 'the voice keeps to it');
  assert.ok(VMsrc.includes('(words[0].t0-K.edge[0])*SR'), "the decoder's own silence before his first word is not his");
  assert.ok(fs.readFileSync(path.join(TREE, 'voice-live.js'), 'utf8').includes("party=opt.channel==='intercom'"), 'the party line');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok  ', n); } catch (e) { failed++; console.log('FAIL', n, '\n     ', e.message); } }
console.log(tests.length - failed + '/' + tests.length);
process.exit(failed ? 1 : 0);
