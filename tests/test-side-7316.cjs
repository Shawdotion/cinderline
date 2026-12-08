/* What the side knows 7.316: shape and direction.
   - the side's picture: at the start every man is briefed with his side's words, and the mission brief says how much it
     matters; a man who comes onto the field later is briefed with the picture as it stands then
   - the net: a sighting that reaches the company commander is said on the net and reaches his section leaders
   - the spoken brief: in the side's own language (the Line's in Russian)
   - the datalink: a Foundry tasking is a modem's burst, longer for a longer message, and no two alike
   - men's own talk: the same man speaks more loosely pressed than calm, an untrained man more loosely than an elite one;
     after a contact the section commander asks, and every answer comes from a man the question, or his name, reached
   - Haute-Grève: men of the French shore drawn among the coalition, their English with French sounds; with the coast off
     the names are those of a battle without it
   - grids: four figures on a kilometre's map, six on a larger one
   - the air net: an aircraft's words are its pilot's, in his army's tongue (HIT there the aircraft's); the Foundry's are on
     its datalink
   - switched off, nobody is briefed and nothing is said
   node tests/test-side-7316.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const VT = require(path.join(TREE, 'voice-tongue.js')), RV = require(path.join(TREE, 'radio-voice.js'));
require(path.join(TREE, 'voice-g2p.js'));
const G2P = globalThis.CinderVoiceG2P, VD = path.join(TREE, 'assets', 'voice');
const S = CinderSim.Simulation, SP = S.sidePictureModel, CH = S.chatterModel;
const tests = []; const test = (n, f) => tests.push([n, f]);
const able = (u) => u && u.alive && !u.incapacitated && !u.vehicle && !u.zombie;
function battle(seed, size) {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 0, factions: ['coalition', 'federation'],
    environment: 'woodland', mode: 'skirmish', mapSize: size, squads: 3, armour: 'none', transport: 'none', fireSupport: 'none' };
  const sim = new S(seed); sim.setAutoplay(true); return sim;
}
const run = (sim, secs) => { const end = sim.time + secs; while (sim.time < end && !sim.result) sim.step(1 / 30); };

test('the side\'s picture: every man briefed at the start, the mission weighed; a late man gets the picture as it stands', () => {
  assert.ok(SP && SP.on === true && CH && CH.on === true, 'both models on');
  const sim = battle(3, 1000); run(sim, 3);
  for (const team of [0, 1]) {
    const men = sim.units.filter((u) => able(u) && u.team === team);
    assert.ok(men.length > 10 && men.every((u) => u.knows && u.knows.at <= 1), 'team ' + team + ': every man briefed at the start');
    const B = sim.missionBrief(team);
    assert.ok(B && B.matters > 0 && B.matters <= 1, 'team ' + team + ': the mission brief weighs how much it matters');
  }
  const words = sim.sideWords(0);
  assert.ok(words.length > 0 && words.every((w) => w.src === 'brief' || w.src === 'patrol'), 'the brief\'s and the patrol\'s words, ' + words.length);
  const late = sim.units.find((u) => able(u) && u.team === 0 && u !== sim.companyCommander(0));
  late.knows = null; run(sim, 1.2);
  assert.ok(late.knows && late.knows.at > 3, 'a man come later is briefed when he comes');
  const worth = sim.sideWords(0).filter((w) => w.sureNow >= 0.05).length;
  assert.ok(late.knows.ids.length >= Math.min(1, worth), 'with the words still worth anything: ' + late.knows.ids.length + ' of ' + worth);
});

test('the net: a sighting the company has goes out on the net and reaches its section leaders', () => {
  const sim = battle(3, 1000); run(sim, 30);
  const co = sim.companyNode(0), e = sim.units.find((u) => able(u) && u.team === 1);
  co.reports.push({ source: 'sight', x: e.x, y: e.y, time: sim.time, confidence: 0.95, id: e.id, kind: 'infantry' });
  run(sim, 45);
  const w = sim.sideWords(0).find((it) => it.src === 'net' && Math.hypot(it.x - e.x, it.y - e.y) < 60);
  assert.ok(w, 'the word is on the side\'s log');
  const leaders = Object.keys(sim.sectionAI).map((k) => sim.sectionLeader(k)).filter((u) => able(u) && u.team === 0 && u !== sim.companyCommander(0));
  const told = leaders.filter((u) => u.knows && u.knows.has[w.k]);
  assert.ok(leaders.length && told.length >= 1, 'section leaders who have it: ' + told.length + ' of ' + leaders.length);
});

test('the spoken brief: the Line\'s company commander says it in Russian', () => {
  const r = VT.say('ALL STATIONS UTYOS ONE, ORDERS. ENEMY, ABOUT TWO SECTIONS, WEST, ONE THOUSAND METRES. SEEN FROM THE AIR ONE HOUR AGO. EXPECT HIM TO ADVANCE. BREAK.',
    { net: 'ru', key: 'a', slang: 0, uk: 0 });
  const said = r.text.replace(/[+]/g, '');   // the stress marks the voice reads
  assert.ok(r.own, 'all of it in his own language');
  assert.match(said, /Слушай приказ/); assert.match(said, /Обнаружен с воздуха час назад/); assert.match(said, /Далее/);
});

test('the datalink: a tasking is a burst, longer for a longer message, never the same twice', () => {
  const o = (id) => ({ sampleRate: 16000, id });
  const a = RV.renderBurst('TASKING. EXECUTE.', o('f1')), b = RV.renderBurst('TASKING. LINE CLEAR. TRACKS 3: 19 FOOT, 0 HULLS. SECTORS JORVILLE / HILL 55. LIMIT 1200 S. EXECUTE.', o('f1'));
  /* the preamble is the same 0.6 s for any message; the data after it grow with the message */
  assert.ok((b.length - a.length) / 16000 > 0.2, 'longer: ' + a.length + ' and ' + b.length + ' samples');
  const c = RV.renderBurst('TASKING. EXECUTE.', o('f2'));
  let d = 0; for (let i = 0; i < Math.min(a.length, c.length); i++) d += Math.abs(a[i] - c[i]);
  assert.ok(d > 1, 'another set, another burst');
});

test('the register: pressed looser than calm, untrained looser than elite', () => {
  const sim = battle(1, 600); run(sim, 1);
  const u = sim.units.find((v) => able(v) && v.person);
  const at = (training, T) => { u.person.training = training; u.mind = { T, at: sim.time }; return sim.netRegister(u); };
  const calmElite = at(0.95, 30), pressedElite = at(0.95, 0.5), calmRaw = at(0.05, 30), pressedRaw = at(0.05, 0.5);
  assert.ok(pressedElite.x > calmElite.x && pressedRaw.x > calmRaw.x, 'pressed looser than calm');
  assert.ok(calmRaw.x > calmElite.x && pressedRaw.x > pressedElite.x, 'untrained looser than elite');
  assert.ok(['pressed', 'frantic'].includes(pressedRaw.level), 'an untrained man with a second to spare: ' + pressedRaw.level);
});

test('the head check: every answer comes from a man the question, or his name, reached', () => {
  const said = [], P = S.prototype, base = P.chatterSay;
  P.chatterSay = function (u, kind, gloss, o) { const c = base.call(this, u, kind, gloss, o); if (c) said.push({ t: this.time, u, kind, c }); return c; };
  try {
    const sim = battle(1, 600);
    let ask = null;
    while (sim.time < 150 && !sim.result && !(ask && sim.time > ask.t + 20)) { sim.step(1 / 30); if (!ask) ask = said.find((s) => s.kind === 'ask') || null; }
    assert.ok(ask, 'a head check after the first contact');
    const answers = said.filter((s) => s.kind === 'answer');
    assert.ok(answers.length > 0, 'answers: ' + answers.length);
    for (const a of answers) {
      const reached = said.some((s) => s.t < a.t && (s.kind === 'ask' && s.u.squad === a.u.squad || s.kind === 'missing' && s.c.chatter && s.c.chatter.to === a.u.id) && s.c.heard.includes(a.u.id));
      assert.ok(reached, a.u.person.name + ' answered at ' + a.t.toFixed(1) + ' s what never reached him');
    }
  } finally { P.chatterSay = base; }
});

test('Haute-Grève: French names among the coalition, their English with French sounds; off, as if no such coast', () => {
  const Pool = S.factionPools.northsea;
  const stream = (seed) => { let s = seed >>> 0 || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };
  const draw = (n, seed) => { const r = stream(seed), a = []; for (let i = 0; i < n; i++) a.push(Pool.make(r, {})); return a; };
  const fr = draw(2000, 11).filter((m) => m.coast === 'Haute-Grève').length;
  assert.ok(fr > 40 && fr < 300, 'men of Haute-Grève in 2000: ' + fr);
  S.peoples.french.on = false; const off = draw(400, 5).map((m) => m.name);
  const W = S.peoples.coasts.french; delete S.peoples.coasts.french;
  const none = draw(400, 5).map((m) => m.name);
  S.peoples.coasts.french = W; S.peoples.french.on = true;
  assert.deepEqual(off, none, 'off: the same names as with no French coast at all');
  G2P.load(JSON.parse(fs.readFileSync(path.join(VD, 'lexicon.json'), 'utf8')), JSON.parse(fs.readFileSync(path.join(VD, 'kokoro.json'), 'utf8')).vocab);
  if (G2P.loadGB) G2P.loadGB(JSON.parse(fs.readFileSync(path.join(VD, 'lexicon-gb.json'), 'utf8')));
  const th = (p) => { const ph = VT.tokens('THE THREE OF THEM, THAT ONE THERE, THINK', p, G2P).tokens.map((k) => k.ph).join(''); return (ph.match(/[θð]/g) || []).length; };
  let kept = 0, all = 0, ʁ = 0;
  for (let i = 0; i < 30; i++) {
    const t = VT.of({ name: 'Fr' + i, coast: 'Haute-Grève', people: 'northsea' }, 'coalition', 'Haute-Greve ' + i);
    assert.equal(t.l1, 'fr'); kept += th(t); if (t.r === 'ʁ') ʁ++;
    all += th({ key: 'plain', l1: 'en', region: 'general', base: 'gb', strength: 0.5, r: 'ɹ', english: 1 });
  }
  assert.ok(all > 0 && kept < 0.7 * all, 'TH kept: ' + kept + ' of ' + all + ' a Briton says');
  assert.ok(ʁ >= 18, 'the back r of French, in ' + ʁ + ' of 30');
});

test('grids: four figures on a kilometre\'s map, six on a larger one', () => {
  const g = (w, x, y) => S.prototype.gridOf.call({ map: { w, h: w } }, { x, y });
  assert.equal(g(1000, 455, 300).length, 4);
  assert.equal(g(3000, 2455, 300).length, 6);
  assert.notEqual(g(3000, 1500, 300).slice(0, 3), g(3000, 2500, 300).slice(0, 3), 'past a kilometre, places still differ');
});

test('the air net: an aircraft speaks as its pilot, in his army\'s tongue; the Foundry\'s goes on its datalink', () => {
  const AC = globalThis.CinderAircrew, sim = battle(1, 600);          // the coalition (0) and Zarechye (1)
  const plane = { id: 'attack:t', team: 1, mission: 'm1', callsign: 'ROOK 1-1' };
  (sim.aircraft || (sim.aircraft = [])).push(plane);
  const pilot = AC.talker(sim, plane);
  assert.ok(pilot && pilot.name && pilot.people === 'slavic', 'a Zarechye jet is flown by a man of its people: ' + (pilot && pilot.people));
  const station = { station: true, id: 'battery:1:air', team: 1, alive: true, callsign: 'TALON' };
  const r = sim.transmit({ from: station, by: pilot, to: null, net: 'AIR:1', channel: 'aviation', quality: 0.82, text: 'UTYOS TWO, THIS IS ROOK, CONTACT TARGET. OVER.' });
  assert.ok(r && r.fromName === pilot.name && r.voiceId === pilot.id, 'the record is his');
  assert.equal(sim.speakerOf(r.voiceId).person, pilot, 'and the page finds him by the voice it names');
  const t = VT.of(pilot, 'federation', pilot.nameKey ?? pilot.name), said = (x, air) => VT.say(x, t, 0, air).text.replace(/\+/g, '');
  assert.match(said(r.text, true), /^Утёс два, я Грач\. Цель вижу/, 'his words in Russian');
  assert.match(said('HIT', true), /Подбит/, 'on the air net HIT is the aircraft hit');
  assert.match(said('HIT', false), /Ранен/, 'and on the ground the man');
  S.settings = { ...S.settings, factions: ['machines', 'coalition'] };
  const m = new S(2), n = m.radioLog.length;
  const d = m.transmit({ from: { station: true, id: 'battery:0:air', team: 0, alive: true, callsign: 'TALON' }, to: null, net: 'AIR:0', channel: 'aviation', quality: 0.82, text: 'LINE TWO, THIS IS TALON, CONTACT TARGET. OVER.' });
  assert.ok(d && d.datalink && /^TALON > LINE TWO: CONTACT TARGET\.$/.test(d.data), 'the Foundry\'s aircraft on its datalink: ' + (d && d.data));
  assert.equal(m.radioLog.length, n, 'and not on a man\'s net');
});

test('switched off: nobody is briefed and nothing is said', () => {
  SP.on = false; CH.on = false;
  const said = [], P = S.prototype, base = P.chatterSay;
  P.chatterSay = function (u, kind, gloss, o) { const c = base.call(this, u, kind, gloss, o); if (c) said.push(kind); return c; };
  try {
    const sim = battle(1, 600); run(sim, 60);
    assert.ok(sim.units.every((u) => !u.knows), 'nobody briefed');
    assert.equal(sim.missionBrief(0), null);
    assert.equal(said.length, 0, 'nothing said');
  } finally { P.chatterSay = base; SP.on = true; CH.on = true; }
});

let failed = 0;
for (const [n, f] of tests) {
  try { f(); console.log('ok  ', n); } catch (e) { failed++; console.log('FAIL', n, '\n     ', e.message); }
}
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);
