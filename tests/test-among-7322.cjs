/* Among their own 7.322: shapes and directions. Kleiland's men serve in sections of their own, a few men of other coasts
   posted in; out loud inside the section a Kleiland man's calls, drills, cries and chatter are German, while the net and a
   posted man stay in the Compact's English; the German reader stresses and lengthens as the book marks it; each set of
   tunes is brought to one haste; and the battle is the same with the sections and without (who a man is said to be
   from is presentation, his dice are kept).  node tests/test-among-7322.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(GAME + '/' + f); }
for (const f of ['voice-tongue.js', 'voice-g2p.js', 'voice-model.js', 'voice-live.js']) require(GAME + '/' + f);
const S = CinderSim.Simulation, K = S.peoples.kleiland, VT = globalThis.CinderVoiceTongue, VL = globalThis.CinderVoiceLive, VM = globalThis.CinderVoiceModel;
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('ok  ', name); };
const battle = (seed, secs) => {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 0, factions: ['coalition', 'federation'],
    environment: 'woodland', mode: 'skirmish', mapSize: 1000, squads: 3, armour: 'none', transport: 'none', fireSupport: 'none' };
  const s = new S(seed); s.setAutoplay(true); while (s.time < secs && !s.result) s.step(1 / 30); return s;
};
const foot = (s) => s.units.filter((u) => u.team === 0 && !u.vehicle && u.crewOf == null);
K.every = 3;                                            // a Kleiland section in every three, so this small battle has one
const s = battle(2, 0.5), men = foot(s), P = (u) => s.ensurePerson(u);
const inK = men.filter((u) => P(u).sectionCoast === 'Kleiland'), kle = men.filter((u) => P(u).coast === 'Kleiland');

ok('Kleiland\'s men serve in a section of their own, most of it from Kleiland, a few posted in; none outside it', () => {
  console.log('     ' + inK.length + ' men in Kleiland sections, ' + inK.filter((u) => P(u).coast === 'Kleiland').length + ' of them from Kleiland; ' +
    kle.filter((u) => P(u).sectionCoast !== 'Kleiland').length + ' Kleiland men outside');
  assert.ok(inK.length >= 5, 'a section');
  assert.ok(inK.filter((u) => P(u).coast === 'Kleiland').length >= 0.7 * inK.length, 'most of it from Kleiland');
  assert.equal(kle.filter((u) => P(u).sectionCoast !== 'Kleiland').length, 0, 'no Kleiland man outside one');
});

const man = inK.find((u) => P(u).coast === 'Kleiland'), t = VL.who(s, man).tongue;
const posted = VT.of({ name: 'Neil Sinclair', coast: 'the Aird', people: 'northsea', sectionCoast: 'Kleiland' }, 'coalition');   // a man of the Aird posted in
ok('out loud among his own he shouts in German; the same words not out loud, on the net, or from a posted man stay English', () => {
  const frag = VT.say('FRAG OUT!', t, 0, false, true), contact = VT.say("CONTACT, TWO O'CLOCK, 150, BY THE WALL, MACHINE GUN!", t, 0, false, true);
  const net = VT.say('GAT TWO, THIS IS GAT TWO ONE, CONTACT. ENEMY INFANTRY, RANGE TWO THREE ZERO METRES. OVER.', t, 0, false, true);
  console.log('     ' + frag.text + ' | ' + contact.text + ' | net: ' + net.text.slice(0, 32) + '...');
  assert.ok(frag.own && /Hand=granate/.test(frag.text), 'FRAG OUT in German');
  assert.ok(contact.own && /zwo Uhr/.test(contact.text) && /MG/.test(contact.text), 'a contact report in German, its clock and its weapon');
  assert.ok(!VT.say('FRAG OUT!', t, 0, false, false).own, 'not out loud: English');
  assert.ok(!net.own && !/‹/.test(net.text), 'the net in English');
  assert.ok(!VT.say('FRAG OUT!', posted, 0, false, true).own, 'a posted man in English');
});

ok('his chatter and his hey are German; a posted man keeps his own', () => {
  const ask = VT.chatter(t, { kind: 'ask', level: 'easy', k: 1 }, P(man).name), hey = VT.hey(t, 'Brodersen', P(man).name);
  console.log('     ' + ask.text + ' | ' + hey + ' | posted: ' + VT.hey(posted, 'Brodersen', 'Neil Sinclair'));
  assert.ok(ask.own && /‹/.test(ask.text), 'chatter in German');
  assert.ok(/hˈeː/.test(hey), 'his hey a German one');
  assert.ok(!/hˈeː/.test(VT.hey(posted, 'Brodersen', 'Neil Sinclair')), 'a posted man\'s his own');
});

ok('the German reader: stress, length and compounds as the book marks them', () => {
  const r = (w) => VT.deWord(w);
  console.log('     zwo ' + r('zwo') + ', hundert=fünfzig ' + r('hundert=fünfzig') + ', ge·troffen ' + r('ge·troffen') + ', Hand=granate ' + r('Hand=granate'));
  assert.equal(r('zwo'), 'ʦvˈoː');
  assert.ok(/^hˈʊndɐt/.test(r('hundert=fünfzig')) && /ˌ/.test(r('hundert=fünfzig')), 'a compound: main stress on its first part, a second on the next');
  assert.ok(/^ɡə/.test(r('ge·troffen')) && /ˈ/.test(r('ge·troffen')), 'a weak prefix unstressed, the stem stressed');
});

ok('each set of tunes is brought to the American men\'s haste: Thorsten and Dima slowed, Kokoro\'s British men quickened', () => {
  const f = (p) => VM.paceOf({ prosody: [[p, 1]] });
  console.log('     am_michael ' + f('am_michael') + ', bm_george ' + f('bm_george') + ', em_alex ' + f('em_alex') + ', thorsten ' + f('thorsten') + ', dima ' + f('dima'));
  assert.equal(f('am_michael'), 1);
  assert.ok(f('thorsten') < 0.95 && f('dima') < 0.97 && f('em_alex') < 0.95, 'the quick ones slowed');
  assert.ok(f('bm_george') > 1.03, 'the slow ones quickened');
  assert.equal(VM.models.de.dir, 'de/', 'the German throat');
});

ok('the battle is the same with Kleiland sections and without (60 s: every man\'s place, life and rounds)', () => {
  const hash = (b) => { let h = 2166136261; const mix = (x) => { const q = String(x); for (let i = 0; i < q.length; i++) { h ^= q.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } };
    for (const u of b.units) { mix(u.id); mix(u.x.toFixed(4)); mix(u.y.toFixed(4)); mix(u.alive); mix(u.hp); mix(u.rounds); } return h.toString(16); };
  const inSec = (x) => foot(x).filter((u) => x.ensurePerson(u).sectionCoast === 'Kleiland').length;
  const a = battle(3, 60), hA = hash(a), kA = inSec(a);
  K.on = false; const b = battle(3, 60), hB = hash(b), kB = inSec(b); K.on = true;
  console.log('     with: ' + hA + ' (' + kA + ' men in Kleiland sections, ' + a.stats.shots + ' shots); without: ' + hB + ' (' + kB + ', ' + b.stats.shots + ')');
  assert.ok(kA > 0 && kB === 0);
  assert.equal(hA, hB);
});
K.every = 12;
console.log(n + ' checks passed');
