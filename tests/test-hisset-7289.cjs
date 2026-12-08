/* His set 7.289: in a vehicle's seat the net is heard as the vehicle's own set hears it. Shape and direction:
   - a transmission on the VHF net reaches a vehicle's Harrier over the battle's ground from where it was sent: heard, its
     carrier over the noise falling as the set is farther off; one on a section's personal radios is not on the vehicle's
     set, but on the man's own where the battle gives him one; one said face to face, one on an aircraft's net
     and one of the other side's are on neither; a station off the field, at the quality the battle gives it
   - asking changes nothing: the same battle with a listener asking of every transmission as without, the net's counts too
   - the seat's radio takes it: the carrier over the noise at his set reaches the radio chain (VL.lineOf: cn), whose squelch
     and fades chop a weak link and leave a strong one whole
   node tests/test-hisset-7289.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
for (const f of ['radio-chain.js', 'voice-tongue.js', 'voice-g2p.js', 'voice-model.js', 'voice-live.js']) require(path.join(TREE, f));
const S = CinderSim.Simulation, VL = CinderVoiceLive, RC = CinderRadioChain, CIx = CinderCrewIntercom;
const tests = []; const test = (n, f) => tests.push([n, f]);

const make = () => { S.settings = { mode: 'battle', mapSize: 240, biome: 'summer', seed: 5, factions: ['federation', 'coalition'] }; return new S(5); };
const sim = make();
for (let i = 0; i < 600; i++) sim.step(.1);   // the sections have reported by now (the command net, the sections' own radios)
const v = (sim.vehicles || []).find((x) => x.team === 0 && CIx.hasIntercom(sim, x));
const recs = (sim.radioLog || []).filter((r) => r.team === 0);
const hears = (r, rx) => sim.radioNetHears(r, rx || v);

test('his set hears the VHF net over the ground from where it was sent, weaker farther off; not the rest', () => {
  assert.ok(v && sim.radioNetOn(), 'a crewed vehicle, the radio model on');
  const on = recs.find((r) => { const h = hears(r); return h && h.heard && h.why !== 'self'; });
  assert.ok(on, 'a transmission his set hears');
  const h = hears(on);
  assert.equal(h.net, 'vhf'); assert.ok(h.readable >= 2 && Number.isFinite(h.snr), JSON.stringify(h));
  /* the same transmission at a Harrier farther from where it was sent (on the map: its ground ends at the edge), the
     carrier over the noise falls */
  const H = S.radio.set('harrier'), u = sim.unitById(on.from), W = sim.map.w, Hh = sim.map.h;
  const far0 = [[0, 0], [W, 0], [0, Hh], [W, Hh]].map(([x, y]) => [x - u.x, y - u.y]).sort((a, b) => Math.hypot(b[0], b[1]) - Math.hypot(a[0], a[1]))[0];
  const L0 = Math.hypot(far0[0], far0[1]), at = (d) => hears(on, { id: 'test:' + d, x: u.x + far0[0] * d / L0, y: u.y + far0[1] * d / L0, set: 'harrier', antH: H.ant.h, team: 0 });
  const near = at(20), far = at(.9 * L0);
  assert.ok(far.snr < near.snr - 6, '20 m ' + near.snr + ' dB, ' + Math.round(.9 * L0) + ' m ' + far.snr + ' dB');
  /* not on his set. A section's own radio carries a report only past voice range (18 m, ai-net.ts), and in its first minute a
     section can be all within it: on 8 Dec 2026 a change to the ground's footing moved this seed's men so that all 21 of the
     sections' reports were said face to face. Failing one sent by radio, the test bed sends one of theirs, from a man with a
     radio, as if by radio (at any quality: radioNetHears reads it only to find null, face to face, and works the link afresh
     from where the two ends are) */
  const sent = recs.find((r) => r.quality !== null && /^SQUAD:/.test(r.net) && hears(r).why === 'net');
  const said = recs.find((r) => r.quality === null && /^SQUAD:/.test(r.net) && (sim.unitById(r.from) || {}).radio);
  const prr = sent || (said && { ...said, quality: .8 });
  assert.ok(prr && hears(prr).why === 'net', "a section's own radios: " + JSON.stringify(recs.map((r) => [r.net, hears(r).why])));
  /* the man in the seat hears a section's own radios on the personal radio the battle gives him, while he sits there;
     once he has got out it goes with him (the battle's man read through a stand-in: the test sets his radio, not the battle) */
  /* (the commander's seat, or the first of the crew where no one has it: on 8 Dec 2026 this seed's tank was hit in its first
     minute and its commander moved into the driver's seat) */
  const cdr = sim.unitById((v.crew.find((c) => c.station === 'Commander') || v.crew[0]).unitId);
  const as = (o) => Object.assign(Object.create(cdr), o), hp = hears(prr, { v, u: as({ radio: true, mounted: v.id }) });
  assert.ok(hp.net === 'prr' && hp.why !== 'net', 'on his own, in the seat: ' + JSON.stringify(hp));
  assert.equal(hears(prr, { v, u: as({ radio: true, mounted: null }) }).why, 'net', 'his own radio, once he has got out');
  assert.equal(hears(prr, { v, u: as({ radio: false, mounted: v.id }) }).why, 'net', 'no radio of his own');
  const face = recs.find((r) => r.quality === null);
  assert.equal(hears(face).why, 'face');
  assert.equal(hears({ ...on, team: 1 }).why, 'net', "the other side's");
  /* a station off the field has no place on the map: heard at the quality the battle gives its link; an aircraft's net is
     another band */
  const st = hears({ ...on, to: null, from: 'battery:0', net: 'SUPPORT:0', channel: 'ground', quality: .62 });
  assert.ok(st.heard && st.why === 'given' && st.quality === .62, 'a battery: ' + JSON.stringify(st));
  assert.equal(hears({ ...on, to: null, from: 'x:air', net: 'SUPPORT:0', channel: 'aviation' }).why, 'net', "an aircraft's net");
});

test('asking changes nothing: the same battle with a listener asking as without, the net\'s counts too', () => {
  const sig = (s) => JSON.stringify([(s.radioLog || []).map((r) => [r.id, r.time, r.from, r.to, r.quality]), s.units.map((u) => [u.id, Math.round(u.x * 100), Math.round(u.y * 100), u.alive ? 1 : 0]), s.radioNetReport()]);
  const a = make(), b = make();
  let asked = 0;
  for (let i = 0; i < 450; i++) {
    a.step(.1); b.step(.1);
    if (i % 3) continue;
    const w = (b.vehicles || []).find((x) => x.team === 0 && CIx.hasIntercom(b, x));
    if (w) for (const r of b.radioLog || []) if (r.team === 0) { b.radioNetHears(r, w); asked++; }
  }
  assert.ok(asked > 100, asked + ' asked');
  assert.equal(sig(b), sig(a));
});

test("the seat's radio takes the carrier over the noise at his set; the chain chops a weak link, not a strong one", () => {
  const src = fs.readFileSync(path.join(TREE, 'comms-ui.js'), 'utf8');
  /* (Both ears 7.300 gave each side's net a speaker of its own: the seat's helmet is on both) */
  assert.ok(src.includes('sim.radioNetHears(p,his)') && src.includes("cn:h&&h.why!=='self'?h.snr:undefined") && src.includes('for(const sp of speakers)sp.ear=!!seat'), 'comms-ui.js: in a seat, his set');
  const on = recs.find((r) => { const h = hears(r); return h && h.heard; });
  const L = VL.lineOf(sim, on.text, { id: 'x', from: on.from, priority: 'routine', quality: .5, cn: 6.5, channel: 'ground' });
  assert.equal(L.radio.cn, 6.5);
  const sr = 24000, n = 2 * sr, dry = new Float32Array(n);
  for (let i = 0; i < n; i++) { const t = i / sr; dry[i] = .2 * Math.sin(2 * Math.PI * 140 * t) * (1 + .6 * Math.sin(2 * Math.PI * 4 * t)) * (t % .5 < .4 ? 1 : 0); }
  const go = (cn) => RC.render(dry, sr, { set: 'secure', mic: 'boom', place: 'open', effort: 0, cn, seed: 11 }).info;
  const weak = go(6), strong = go(40);
  assert.ok(weak.chopped > .2 && strong.chopped === 0, 'chopped: ' + weak.chopped + ' s at 6 dB, ' + strong.chopped + ' s at 40 dB');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok  ', n); } catch (e) { failed++; console.log('FAIL', n, '\n     ', e.message); } }
console.log(tests.length - failed + '/' + tests.length);
process.exit(failed ? 1 : 0);
