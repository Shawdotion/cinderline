/* The G90 (7.191): a portable amateur station on radio.ts, the Xiegu G90 and its kin worked by their modes and as
   impedances, and what is on the air in a battle (spectrum.ts) with what a receiver there hears of it. Shapes and
   directions: a receiver's noise grows with its band, so through 500 Hz Morse reads 7.3 dB more signal-to-noise than voice
   through 2,700 at the same power and path, and FT8 has 27.3 dB more margin than voice; a man's ear, not the filter, does
   the rest of Morse's work, by his skill; a random wire on 7 MHz has a high SWR and costs real loss in its feeder and
   tuner, a short whip far more in the tuner; an end-fed half wave matches on its harmonics and not between them; the G90's
   tuner matches its maker's 15 to 250 ohm on 80 m and not 5 or 1,000, and where it cannot match, the transmitter folds
   its power back; FT8 spends more battery on a report than SSB, its frames in every other period; an operator chooses only
   among the frequencies his set keys on, and its LUF is searched on its own bands; the trained man keeps voice, the
   skilled goes to Morse when voice will not read, the elite to a digital mode when Morse fails and he has a computer; the
   battle's own sets are worked as they were, by their own band and need. On the air: a transmission the net puts on the
   air is in the spectrum on the set the net carried it on, heard with the net's own SNR, and a command post's
   rebroadcast is followed by its own net; a channel away, a band his set cannot tune and what has ended are not heard; a
   jammer is on the air while it is switched on; the HF floor rises at night where the world's thunderstorms come in, and
   the screen's floor is the link's own noise; the setting puts the G90 on the company commander's back, its wire kept at
   its height; the screen's envelopes: Morse keys its dots, FT8 its slots, a voice its words; the recorder is an engine
   system in order with what it reads. node tests/test-g90-7191.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const R = CinderRadio, AT = CinderAtlasTime;
const S = CinderSim.Simulation, SP = CinderSpectrum, NP = S.radioNetParts;
const f1 = (v, n) => Number(v).toFixed(n == null ? 1 : n);
const UV = { lat: 54.2944, lon: 24.2504 };                     /* Ust-Vir */
const tDay = AT.t(2028, 3, 14, 12, 0, 2), tNight = AT.t(2028, 3, 15, 0, 0, 2);
const away = (p, brg, km) => { const d = km / 6371, b = brg * Math.PI / 180, p1 = p.lat * Math.PI / 180, l1 = p.lon * Math.PI / 180; const p2 = Math.asin(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(b)); return { lat: p2 * 180 / Math.PI, lon: (l1 + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(p1), Math.cos(d) - Math.sin(p1) * Math.sin(p2))) * 180 / Math.PI }; };
const us = () => Number(process.hrtime.bigint()) / 1e3;
const keyedOn = (set, f) => R.set(set).tx.some((q) => f >= q[0] && f <= q[1]);

test('the modes: noise grows as 10 log10 B, so Morse reads 7.3 dB more SNR than voice through 500 Hz, FT8 27.3 dB more margin: 20 W of it reaches as 10.8 kW of voice', () => {
  const a = { ...UV, set: 'g90' }, b = { ...away(UV, 120, 300), set: 'g90' }, o = { t: tDay, f: 7.074, cache: false };
  const ssb = R.link(a, b, { ...o, mode: 'ssb' }), cw = R.link(a, b, { ...o, mode: 'cw', rxSkill: 0.45 }), ft8 = R.link(a, b, { ...o, mode: 'ft8' });
  const dS = cw.snr - ssb.snr, dF = ft8.margin - ssb.margin, kW = 20 * 10 ** (dF / 10) / 1000;
  say('G90 to G90, 300 km on 7.074 MHz by day: the same', f1(ssb.signal), 'dBm in each; SNR SSB', f1(ssb.snr), 'in 2.7 kHz, CW', f1(cw.snr), 'in 500 Hz (+' + f1(dS, 2) + '), FT8', f1(ft8.snr), 'in 2.5 kHz');
  say('margins: SSB', f1(ssb.margin), 'CW (a trained ear)', f1(cw.margin), 'FT8', f1(ft8.margin), '(+' + f1(dF, 2) + ' over voice: 20 W of FT8 is', f1(kW, 1), 'kW of voice)');
  assert.ok(Math.abs(cw.signal - ssb.signal) < 1e-9 && Math.abs(ft8.signal - ssb.signal) < 1e-9, 'one signal, read three ways');
  assert.ok(Math.abs(dS - 10 * Math.log10(2700 / 500)) < 0.01, 'the noise in 500 Hz against 2,700 Hz');
  assert.ok(Math.abs(dF - (27 + 10 * Math.log10(2700 / 2500))) < 0.01, 'FT8\'s -21 dB in 2,500 Hz against voice\'s +6 in 2,700');
  assert.ok(kW > 9 && kW < 12);
  /* a set keys only where it can: the G90 not on 8.5 MHz, the CB nothing but AM on its own band */
  const off = R.link(a, b, { ...o, f: 8.5 }), cb = R.link({ ...UV, set: 'cb' }, { ...away(UV, 90, 8), set: 'cb' }, { t: tDay, cache: false }), cbSsb = R.link({ ...UV, set: 'cb' }, { ...away(UV, 90, 8), set: 'cb' }, { t: tDay, mode: 'ssb', cache: false });
  say('the G90 on 8.5 MHz:', off.why[1], '; a CB 8 km off:', f1(cb.snr), 'dB in AM (' + cb.readable + '), in SSB', cbSsb.readable);
  assert.ok(off.readable === 1 && off.signal === -Infinity && cb.readable >= 4 && cbSsb.readable === 1);
});

test('Morse by ear: the ear\'s own 90 Hz band, not the set\'s filter, sets what a man needs; the untrained reads none, the elite copies deepest by slowing', () => {
  const N = R.cwNeed, e = R.ERB(600);
  /* a wider filter lets in more noise and costs the ear exactly that much less need: the margin is the same */
  assert.ok(Math.abs((N(0.45, 12, 500) - N(0.45, 12, 2200)) - 10 * Math.log10(2200 / 500)) < 1e-9 && Math.abs(N(0.45, 12, 50) - N(0.45, 12, e)) < 1e-9);
  assert.equal(N(0.1, 12, 500), Infinity, 'the untrained man reads no Morse');
  const top = [0.45, 0.7, 0.9].map((sk) => N(sk, null, 500)), slow = [0.45, 0.7, 0.9].map((sk) => N(sk, 12, 500));
  say('the ear\'s band at a 600 Hz note', f1(e), 'Hz; need in 500 Hz at his own speed (12, 20, 30 wpm):', top.map((x) => f1(x)).join(', '), '; at 12 wpm:', slow.map((x) => f1(x)).join(', '), '; the elite at 12 in 2,500 Hz', f1(N(0.9, 12, 2500)));
  assert.ok(Math.max(...top) - Math.min(...top) < 1.5, 'each man at his own top speed needs much the same');
  assert.ok(slow[2] < slow[1] && slow[1] < slow[0] && slow[0] - slow[2] > 4, 'slowed, the better ear copies deeper');
  /* over the air: every man who reads Morse has at least the band's 7.3 dB over voice, and his ear adds the rest */
  const a = { ...UV, set: 'g90' }, b = { ...away(UV, 120, 300), set: 'g90' }, o = { t: tDay, f: 7.074, cache: false };
  const ssb = R.link(a, b, { ...o, mode: 'ssb' }).margin, cw = [0.45, 0.7, 0.9].map((sk) => R.link(a, b, { ...o, mode: 'cw', rxSkill: sk, wpm: 12 }).margin - ssb);
  say('Morse\'s margin over voice at 12 wpm, trained to elite:', cw.map((x) => '+' + f1(x)).join(', '), 'dB');
  assert.ok(cw.every((x) => x > 10 * Math.log10(2700 / 500)) && cw[2] > cw[0]);
  assert.equal(R.cwSpeed(0.9, 0.45, 40, 500), 12, 'the elite sends no faster than the trained man copies');
  assert.equal(R.cwSpeed(0.9, 0.9, 40, 500), 30);
  assert.equal(R.messageTime('cw', 100, 0.45, { wpm: 5 }).wpm, 12, 'no slower than 12, where his ear copies no deeper');
});

test('antennas as impedances: a random wire on 7 MHz has a high SWR and its feeder and tuner take real loss, a short whip far more in the tuner; an end-fed half wave matches on its harmonics and not between them', () => {
  assert.ok(Math.abs(R.rmDip(Math.PI) - 73.13) < 0.05 && Math.abs(R.rmDip(2 * Math.PI) - 199.1) < 0.1, 'the induced EMF: a half wave 73 ohm, a full wave 199');
  /* (the 20.5 m wire at its electrical quarter wave, the end effect's 0.97: a monopole's 36.5 ohm and resonant; a flat
     dipole of it at its half wave 73) */
  const G = R.set('g90'), fq = 299.792458 * 0.97 / (4 * 20.5), q = R.antZ(G.ants.efhw, fq), dp = R.antZ({ kind: 'dipole', L: 20.5, Rloss: 0 }, 2 * fq);
  const s = R.station('g90', null, 7.074), w = R.station('g90', 'whip', 14.285);
  say(s.why);
  say(w.why);
  say('the 20.5 m wire at its quarter wave,', f1(fq, 3), 'MHz:', f1(q.Rr) + (q.X < 0 ? ' - j' : ' + j') + f1(Math.abs(q.X)), 'ohm; as a flat dipole at its half wave', f1(dp.R) + (dp.X < 0 ? ' - j' : ' + j') + f1(Math.abs(dp.X)));
  assert.ok(Math.abs(q.Rr - 36.5) < 0.5 && Math.abs(q.X) < 5 && Math.abs(dp.R - 73.1) < 0.5 && Math.abs(dp.X) < 5);
  assert.ok(s.swr > 4, 'the random wire through its 9:1 on 7 MHz: SWR ' + f1(s.swr));
  assert.ok(s.tuner.ok && s.swrSet < 1.5, 'the G90\'s tuner matches it');
  assert.ok(s.tuner.loss > 0.05 && s.lineDb > s.matchedDb + 0.2 && -s.txDb > 0.7, 'the tuner and the feeder at that SWR take real loss');
  assert.ok(w.tuner.ok && w.tuner.loss > 0.5 && w.tuner.loss > 5 * s.tuner.loss, 'a short whip\'s reactance costs the tuner\'s inductor its loss');
  /* a whip worked as an impedance has one law for its link and its station's words */
  const W = R.set('ic705').ants.whip;
  assert.ok([14.285, 50.15, 144.3].every((f) => Math.abs(R.effOf(W, f) - R.antZ(W, f).eff) < 1e-12), 'the whip\'s efficiency in the link is its impedance\'s');
  const E = G.ants.efhw, on = [7.09, 14.285, 21.285, 28.36], off = [10.116, 18.13, 24.95], sw = (f) => R.station('ic705', E, f).swr;
  say('the end-fed half wave\'s SWR at its 49:1\'s 50 ohms, on its harmonics', on.map((f) => f + ' ' + f1(sw(f))).join(', '), '; between', off.map((f) => f + ' ' + f1(sw(f))).join(', '));
  assert.ok(on.every((f) => sw(f) < 2) && off.every((f) => sw(f) > 10));
  /* with no tuner the IC-705 folds back between them; on a harmonic it keeps its power */
  const h = R.station('ic705', E, 14.285), btw = R.station('ic705', E, 18.13);
  assert.ok(h.fold === 1 && btw.fold < 0.3 && btw.txDb < h.txDb - 10);
});

test('the G90\'s tuner matches its maker\'s 15 to 250 ohm on 80 m and not 5 or 1,000; wider higher up; where it cannot match, the transmitter folds its power back', () => {
  const t = (r, f) => R.tune('g90', [r, 0], f);
  say('on 3.6 MHz:', [5, 15, 50, 250, 1000].map((r) => r + ' ohm ' + (t(r, 3.6).ok ? 'matched' : 'not (' + f1(t(r, 3.6).swr) + ')')).join(', '), '; on 7.1 MHz 5 ohm', t(5, 7.1).ok ? 'matched' : 'not');
  assert.ok([15, 50, 250].every((r) => t(r, 3.6).ok) && ![5, 1000].some((r) => t(r, 3.6).ok) && t(5, 7.1).ok);
  /* a load at its 50 ohms needs nothing of the network; a set with no tuner has none to ask */
  const m = t(50, 7.1);
  assert.ok(m.ok && m.L === 0 && m.C === 0 && m.loss === 0 && R.tune('ic705', [20, 0], 7.1) === null && R.tune('kestrel', [20, 0], 7.1) === null);
  const f80 = R.station('g90', 'efhw', 3.573), f40 = R.station('g90', 'efhw', 7.074);
  say(f80.why);
  assert.ok(!f80.tuner.ok && f80.fold < 0.5 && f80.txDb < f40.txDb - 10 && f80.tuner.secs > f40.tuner.secs);
  /* and the link carries it: the same path, sets and antennas, against an ideal station (no chain), the signal down by
     what both chains take; the SNR down by less, the world's noise on HF falling with the signal at the receiver */
  const a = { ...UV, set: 'g90', ant: 'efhw' }, b = { ...away(UV, 120, 300), set: 'g90', ant: 'efhw' }, ideal = { ...R.set('g90'), key: 'g90ideal', match: undefined };
  const L80 = R.link(a, b, { t: tNight, f: 3.573, mode: 'ft8', cache: false }), Li = R.link({ ...a, set: ideal }, { ...b, set: ideal }, { t: tNight, f: 3.573, mode: 'ft8', cache: false });
  const chain = L80.station.tx.txDb + 10 * Math.log10(L80.station.rx.rxEta);
  say('FT8 at night on 3.573 MHz, 300 km on the end-feds: the signal', f1(L80.signal - Li.signal), 'dB under an ideal station\'s (the chains', f1(chain), '), the SNR', f1(L80.snr - Li.snr));
  assert.ok(L80.station.tx.fold < 0.5 && Math.abs(L80.signal - Li.signal - chain) < 1e-9 && L80.snr - Li.snr > chain);
});

test('the battery: a report in FT8 spends more of it than in SSB, Morse between; FT8\'s frames in every other period; each mode\'s draw', () => {
  const c = (m, sk) => R.messageCost('g90', m, 100, sk), ssb = c('ssb', 0.45), cw = c('cw', 0.45), ft8 = c('ft8', 0.9), js8 = c('js8', 0.9);
  say('100 characters from the G90: SSB', f1(ssb.secs), 's', f1(ssb.Ah * 1000), 'mAh; CW at 12 wpm', f1(cw.secs), 's', f1(cw.Ah * 1000), 'mAh; FT8', f1(ft8.secs), 's', f1(ft8.Ah * 1000), 'mAh (' + f1(ft8.share * 100, 2) + '% of its 7 Ah pack); JS8', f1(js8.secs), 's', f1(js8.Ah * 1000), 'mAh');
  assert.ok(ft8.Ah > 4 * ssb.Ah && cw.Ah > ssb.Ah && ft8.Ah > cw.Ah);
  const P = R.set('g90').power, d = (m) => R.draw('g90', m, true);
  assert.ok(Math.abs(d('ft8') - P.tx) < 1e-12 && Math.abs(d('ssb') - (P.rx + 0.25 * (P.tx - P.rx))) < 1e-12 && Math.abs(d('am') - (P.rx + 0.5 * (P.tx - P.rx))) < 1e-12 && R.draw('g90') === P.rx);
  /* a station sends in its own periods, the even or the odd: its frames 30 s apart; JS8's back to back */
  const T = R.messageTime('ft8', 26), J = R.messageTime('js8', 40);
  say('FT8, 26 characters:', T.frames, 'frames in', f1(T.secs, 2), 's; JS8, 40:', J.frames, 'frames in', f1(J.secs, 2), 's');
  assert.ok(T.frames === 2 && Math.abs(T.tx - 2 * 12.64) < 1e-9 && Math.abs(T.secs - (15 + 30 + 12.64)) < 1e-9, '13 characters a frame, one each 30 s');
  assert.ok(J.frames === 2 && Math.abs(J.secs - (7.5 + 15 + 12.64)) < 1e-9, 'JS8\'s frames back to back');
  assert.ok(Math.abs(R.drain('g90', 3600, 0) - P.rx / P.bat.Ah) < 1e-12, 'an hour listening: its receiving draw over its amp-hours');
});

test('the operator: his frequency only among the bands his set keys on; its LUF and top searched on its own bands; his mode by his skill', () => {
  /* a skilled man on the (tr)uSDX's five bands, 2,500 km at noon in March: the band plan's prediction would put him on
     15 m, which his set cannot key; a KX2's at 3 a.m. in December, 50 km: under all of 80 m, where the plan has 160 m */
  const c = { ...UV, set: 'trusdx' }, d = { ...away(UV, 250, 2500), set: 'trusdx' };
  const ch = R.choose({ skill: 0.7 }, c, d, { t: tDay }), cm = R.chooseMode({ skill: 0.7, computer: true }, c, d, { t: tDay });
  const k2 = R.choose({ skill: 0.7 }, { ...UV, set: 'kx2' }, { ...away(UV, 120, 50), set: 'kx2' }, { t: AT.t(2028, 12, 15, 3, 0, 2), mode: 'cw' });
  say('(tr)uSDX, a skilled man, 2,500 km at noon in March:', ch.f, 'MHz (' + ch.how + '); his mode', cm.mode, cm.f, 'MHz (' + cm.link.readable + ':', cm.why + '); the KX2 at 3 a.m. in December:', k2.f, 'MHz (' + k2.why + ')');
  assert.ok(keyedOn('trusdx', ch.f) && keyedOn('trusdx', cm.f) && cm.link.readable >= 3, 'on a band his set keys on, and read');
  assert.ok(keyedOn('kx2', k2.f), 'the KX2 has no 160 m: ' + k2.f);
  /* the G90 300 km at noon: its 60 m and 30 m read, which the grid's steps would jump */
  const a = { ...UV, set: 'g90' }, b = { ...away(UV, 120, 300), set: 'g90' }, l = R.luf(a, b, tDay, 'g90'), H = R.hours(a, b, tDay, 'g90');
  say('G90 to G90, 300 km at noon:', l.why, '; the day by hours:', H.filter((h) => h.hour % 3 === 0).map((h) => h.hour + 'h ' + h.luf + '-' + h.top).join(', '));
  assert.ok(l.luf <= 5.405 && l.top >= 10.1 && keyedOn('g90', l.luf) && keyedOn('g90', l.top) && l.at.margin >= 0, 'read from 60 m to 30 m at least');
  assert.ok(H.every((h) => (h.luf == null) === (h.top == null)), 'a top wherever there is a LUF');
  /* his mode: the trained man keeps voice, the skilled goes to Morse, the elite to a digital mode with a computer */
  const wa = { ...UV, set: 'g90', ant: 'whip' }, wb = { ...away(UV, 120, 600), set: 'g90', ant: 'whip' };
  const tr = R.chooseMode({ skill: 0.45, computer: true }, wa, wb, { t: tDay }), sk = R.chooseMode({ skill: 0.7, computer: true }, wa, wb, { t: tDay });
  say('G90s on their whips, 600 km by day: trained', tr.mode, tr.f, '(' + tr.link.readable + ':', tr.why + '); skilled', sk.mode, sk.f, 'at', sk.wpm, 'wpm (' + sk.link.readable + ':', sk.why + ')');
  assert.ok(tr.mode === 'ssb' && tr.link.readable < 3 && sk.mode === 'cw' && sk.link.readable >= 3);
  const e = { ...UV, set: 'trusdx', ant: 'whip' }, f = { ...away(UV, 120, 300), set: 'trusdx', ant: 'whip' };
  const s2 = R.chooseMode({ skill: 0.7, computer: true }, e, f, { t: tDay }), el = R.chooseMode({ skill: 0.9, computer: true }, e, f, { t: tDay }), np = R.chooseMode({ skill: 0.9 }, e, f, { t: tDay });
  say('(tr)uSDXs on their whips, 300 km by day: skilled', s2.mode, '(' + s2.link.readable + '); elite with a computer', el.mode, el.f, '(' + el.link.readable + ':', el.why + '); without one', np.mode, '(' + np.link.readable + ')');
  assert.ok(s2.mode === 'cw' && s2.link.readable < 3 && R.mode(el.mode).frame && el.link.readable >= 3 && !R.mode(np.mode).frame && np.link.readable < 3);
  const t0 = us(); R.chooseMode({ skill: 0.9, computer: true }, e, f, { t: tDay }); say('an elite man\'s choice', f1((us() - t0) / 1000, 2), 'ms (an occasional decision, a message\'s)');
});

test('the battle\'s own sets are worked as they were: by their own band and need, with no mode or station of their own; a set with modes meets their modes without a NaN', () => {
  const ground = (o = {}) => ({ map: { w: 3000, h: 400 }, settings: {}, weather: 'CLEAR', time: 0,
    heightAt: (x) => o.hill ? o.hill * Math.exp(-((x - o.at) ** 2) / 3200) : 0, collisionCandidates: () => o.walls || [], worldBox: (q) => q, foliageAlong: () => o.leaves || 0 });
  const wall = (x, material) => ({ x, y: 200, z: 0, w: 0.44, d: 8, h: 6, material, hp: 100 });
  const man = (set, x) => ({ x, y: 200, set });
  const pairs = [
    [man('kestrel', 0), man('kestrel', 1000), { sim: ground({ hill: 25, at: 500 }) }],
    [man('wren', 0), man('wren', 300), { sim: ground({ walls: [wall(90, 'brick'), wall(180, 'concrete')] }) }],
    [{ x: 0, y: 200, set: 'midgeCtl', antH: 4.2 }, { x: 1800, y: 200, set: 'midgeCtl', alt: 60 }, { sim: ground() }],
    [{ ...UV, set: 'merlin', ant: 'nvis' }, { ...away(UV, 120, 300), set: 'merlin', ant: 'nvis' }, { t: tDay, f: 6.9 }],
    [{ ...away(UV, 270, 1000), set: 'petrel' }, { ...UV, set: 'coast' }, { t: tNight, f: 4.125 }],
    [{ ...UV, set: 'airCom', alt: 900 }, { ...away(UV, 0, 40), set: 'airCom', h: 10 }, { t: tDay }],
  ];
  for (const [a, b, o] of pairs) {
    const L = R.link(a, b, { cache: false, ...o }), Lm = R.link(a, b, { cache: false, ...o, mode: 'ft8' });
    assert.ok(L.mode === undefined && L.station === undefined && L.bw === undefined && Lm.snr === L.snr, a.set + ': no mode, no station, and a mode asked for changes nothing');
    assert.ok(Math.abs(L.noise - R.noise(b, L.f, o.t, b.set, { sim: o.sim }).N) < 1e-9, a.set + ': noise() is the link\'s noise');
  }
  /* a drone's control link heard on an IC-705, a DME on a G90: read in the receiver's own band, and not demodulated */
  const m1 = R.link({ ...UV, set: 'midgeCtl' }, { ...away(UV, 90, 2), set: 'ic705' }, { t: tDay, cache: false }), m2 = R.link({ ...UV, set: 'airDme' }, { ...away(UV, 90, 20), set: 'g90' }, { t: tDay, cache: false });
  say('a Midge\'s control link on an IC-705: noise', f1(m1.noise), 'dBm in', m1.bw, 'Hz, readable', m1.readable, '; a DME on a G90: noise', f1(m2.noise), 'dBm, readable', m2.readable);
  assert.ok([m1, m2].every((L) => Number.isFinite(L.noise) && Number.isFinite(L.snr) && L.readable === 1));
  /* the Merlin's operators by their tiers: the untrained stays on his day frequency, the trained keeps the plan's day and
     night ones by his sun, the skilled and the elite choose from the plan, lower by night when the MUF falls */
  const plan = R.set('merlin').plan.map((p) => p.f);
  const pick = (sk, t) => R.choose({ skill: sk }, { ...UV, set: 'merlin', ant: 'nvis' }, { ...away(UV, 120, 300), set: 'merlin', ant: 'nvis' }, { t }).f;
  const nights = [0.1, 0.45, 0.7, 0.9].map((sk) => pick(sk, tNight)), days = [0.1, 0.45, 0.7, 0.9].map((sk) => pick(sk, tDay));
  say('the Merlin\'s operators, untrained to elite, by night', nights.join(', '), 'MHz, by day', days.join(', '));
  assert.ok(nights[0] === 6.9 && days[0] === 6.9 && nights[1] === 3.6 && days[1] === 6.9, 'the untrained and the trained by their rules');
  assert.ok(nights.concat(days).every((f) => plan.includes(f)) && nights[2] < days[2] && nights[3] < days[3], 'the skilled and the elite from the plan, lower by night');
  /* the cost: the station's chain once worked, and kept */
  const n = 2000; let t0 = us(); for (let i = 0; i < n; i++) R.station('g90', 'efhw', 7 + i * 1e-5); const cold = (us() - t0) / n;
  t0 = us(); for (let i = 0; i < 20000; i++) R.station('g90', 'efhw', 7.074); const warm = (us() - t0) / 20000;
  say('the station\'s chain (antenna, transformer, feeder, tuner):', f1(cold, 2), 'us worked,', f1(warm, 3), 'us kept');
});

/* ---- on the air (spectrum.ts) ------------------------------------------------------------------------------------ */
function field(extra) {
  S.settings = { mode: 'skirmish', aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', squads: 2, mapSize: 1000,
    armour: 'none', fireSupport: 'none', fires: 'off', drones: 0, factions: ['coalition', 'federation'], ...(extra || {}) };
  const s = new S(71911);
  for (const u of s.units) { u.jammer = false; u.droneGun = false; }
  for (const v of s.vehicles || []) v.droneEW = false;
  return s;
}
/* two men of a side on the VHF net and the PRR, 600 m apart in the open, and a third between them */
function pair(s) {
  const y = s.map.h / 2, men = s.units.filter((u) => u.team === 0 && u.alive && !u.vehicle && !u.zombie).slice(0, 3);
  for (const u of men) { u.radio = true; u.radioBattery = 1; u.radioSets = ['kestrel', 'wren']; u.posture = 'stand'; }
  Object.assign(men[0], { x: 150, y }); Object.assign(men[1], { x: 750, y }); Object.assign(men[2], { x: 450, y: y + 40 });
  s.objects = s.objects.filter((o) => o.fixture !== 'hq'); s.rebuildSpatial();
  return men;
}

test('a transmission on the net is on the air on the set that carried it, and heard with the net\'s own SNR; a command post\'s rebroadcast is followed by its own net', () => {
  const s = field(), [a, b, c] = pair(s), RS = S.radio;
  const rec = s.transmit({ from: a, to: b, type: 'CONTACT', priority: 'priority', text: 'HAWK SUNRAY THIS IS HAWK ONE CONTACT ENEMY INFANTRY GRID ZERO SIX ZERO FOUR OVER' });
  assert.ok(rec && rec.kind === 'radio', 'the net put it on the air by radio: ' + JSON.stringify(rec && rec.kind));
  SP.record(s);
  const e = SP.list(s).find((x) => x.log === rec.id);
  assert.ok(e, 'the recorder has it');
  const net = s.radioNetLink(a, b);
  say('on the air:', e.what, 'on the', e.set, 'at', e.f, 'MHz,', e.mode, f1(e.bw / 1000), 'kHz, from', f1(e.t0, 2), 'to', f1(e.t1, 2), 's; the net:', net.net, f1(net.snr), 'dB');
  assert.equal(e.net, net.net, 'on the net the net carried it on');
  assert.ok(Math.abs(e.t1 - e.t0 - rec.seconds) < 1e-9, 'for as long as its words take');
  const tt = Math.max(s.time, e.t0) + 0.01, H = SP.heard(s, b, e.f, SP.span(e.set), tt, { set: e.set }), h = H.find((x) => x.e === e);
  assert.ok(h, 'b hears it: ' + JSON.stringify(H.map((x) => x.what)));
  say('b hears it at', f1(h.snr, 2), 'dB SNR (the net\'s link', f1(net.snr, 2) + '), C/N0', f1(h.cn0), 'dB-Hz, readable', h.readable);
  assert.ok(Math.abs(h.snr - net.snr) < 1e-6, 'the link\'s own SNR: ' + h.snr + ' against ' + net.snr);
  const hc = SP.heard(s, c, e.f, SP.span(e.set), tt, { set: e.set }).find((x) => x.e === e), ha = SP.heard(s, a, e.f, SP.span(e.set), tt, { set: e.set }).find((x) => x.e === e);
  say('c, nearer, hears it at', f1(hc.snr), 'dB; a, keyed, hears himself not at all:', ha === undefined);
  assert.ok(hc.snr > h.snr && ha === undefined, 'nearer is louder; a set keyed hears nothing');
  /* the command post's set at its own power is a row of its own (radioNetStation's harrier50): on the side's VHF net */
  const K = RS.set('harrier'), row50 = { ...K, W: 50, key: 'harrier50' };
  const cp = SP.put(s, { set: row50.key, row: row50, f: 52, mode: 'fm', bw: K.bw, W: 50, hop: K.hop, team: 0, net: 'vhf', what: 'put on again by the command post', from: { kind: 'station', id: 'cp0:station', x: 450, y: a.y, antH: 3 }, t0: s.time, t1: s.time + 5 });
  const hp = SP.heard(s, b, 52, SP.span('kestrel'), s.time, { set: 'kestrel' }).find((x) => x.e === cp);
  say('the command post\'s rebroadcast on b\'s Kestrel: followed', hp.follows, ', its hops', f1(hp.duty * 100), '% in his channel,', f1(hp.snr), 'dB');
  assert.ok(hp.follows && hp.duty === 1, 'his own net follows its hops');
  SP.close(s, cp.id, s.time);
});

test('a channel away is not heard, nor a band his set cannot tune, and what has ended is gone; a jammer while it is on', () => {
  const s = field(), [a, b] = pair(s), RS = S.radio, K = RS.set('kestrel'), W = RS.set('wren');
  const near = SP.put(s, { set: 'kestrel', row: K, f: 52.1, mode: K.mode, bw: K.bw, W: K.W, team: 0, what: 'a channel up', from: { kind: 'man', id: 'x1', x: a.x, y: a.y, antH: 1.7 }, t0: s.time, t1: s.time + 5 });
  const prr = SP.put(s, { set: 'wren', row: W, f: W.f0, mode: W.mode, bw: W.bw, W: W.W, spread: W.spread, team: 0, what: 'a PRR', from: { kind: 'man', id: 'x2', x: a.x + 20, y: a.y, antH: 1.6 }, t0: s.time, t1: s.time + 5 });
  const at52 = SP.heard(s, b, 52, SP.span('kestrel'), s.time, { set: 'kestrel' }), at521 = SP.heard(s, b, 52.1, SP.span('kestrel'), s.time, { set: 'kestrel' });
  say('dial 52.000 +-', SP.span('kestrel') / 1000, 'kHz hears', at52.length, '; dial 52.100 hears', at521.map((h) => h.what + ' ' + f1(h.snr) + ' dB').join(', '));
  assert.ok(!at52.some((h) => h.e === near) && at521.some((h) => h.e === near), 'heard only inside his window');
  assert.ok(!at52.concat(at521).some((h) => h.e === prr), 'a 2.4 GHz PRR is not on his VHF set');
  const onPrr = SP.heard(s, b, W.f0, SP.span('wren'), s.time, { set: 'wren' }).find((h) => h.e === prr);
  say('on his PRR (+-', SP.span('wren') / 1e6, 'MHz, its chips): the other PRR', f1(onPrr.snr), 'dB despread, its density', f1(onPrr.cn0 - 10 * Math.log10(onPrr.occ)), 'dB over the noise in a hertz');
  assert.ok(onPrr.follows && onPrr.cn0 - 10 * Math.log10(onPrr.occ) < onPrr.snr - 25, 'his own side\'s PRR he despreads; spread over 22 MHz it lies far under its despread SNR');
  /* the net's own transmission ends when its words do */
  const rec = s.transmit({ from: a, to: b, type: 'SITREP', priority: 'routine', text: 'HAWK SUNRAY THIS IS HAWK ONE SITREP OVER' });
  SP.record(s);
  const e = SP.list(s).find((x) => x.log === rec.id), mid = (e.t0 + e.t1) / 2;
  const during = SP.heard(s, b, e.f, SP.span(e.set), mid, { set: e.set }).some((h) => h.e === e), after = SP.heard(s, b, e.f, SP.span(e.set), e.t1 + 0.5, { set: e.set }).some((h) => h.e === e);
  say('the SITREP', f1(e.t0, 2), 'to', f1(e.t1, 2), 's: heard at', f1(mid, 2), during, ', at', f1(e.t1 + 0.5, 2), after);
  assert.ok(during && !after && !SP.on(s, e.t1 + 0.5).includes(e), 'gone once it has ended');
  /* a jammer: on the air while it is switched on, and not after */
  const red = s.units.find((u) => u.team === 1 && u.alive && !u.vehicle);
  red.jammer = true; Object.assign(red, { x: 300, y: a.y + 30 });
  s.time += SP.model.jamEvery; SP.record(s);
  const jams = SP.on(s).filter((x) => x.mode === 'jam' && x.from.id === 'j' + red.id);
  const wj = SP.heard(s, a, W.f0, SP.span('wren'), s.time, { set: 'wren' }).find((h) => h.mode === 'jam');
  say('his trench jammer on:', jams.map((x) => f1(x.f) + ' MHz ' + f1(x.bw / 1e6) + ' MHz wide ' + x.W + ' W').join('; '), '; on a\'s PRR', wj ? f1(wj.snr) + ' dB in his channel' : 'unheard');
  assert.ok(jams.length === 3 && wj, 'three barrages on the air, the 2.4 GHz one on a\'s PRR');
  s.time += SP.model.jamEvery; red.jammer = false; SP.record(s); s.time += 0.5;
  assert.ok(!SP.on(s).some((x) => x.mode === 'jam') && SP.on(s, s.time - 1).some((x) => x.mode === 'jam'), 'switched off, it has left the air (and was on it before)');
});

test('HF: the floor rises at night where the world\'s thunderstorms come in, and the screen\'s floor is the link\'s own noise; the setting\'s G90 on the company commander, its wire kept at its height', () => {
  const s = field({ hfKit: 'g90' }), [a] = pair(s), RS = S.radio, T = S.atlasTime;
  s.atlas = { where: { lat: 39.0783961, lon: -84.2102078, elev: 257.1 }, when: { t: T.t(2026, 7, 15, 12, 0, -4) } };
  const hf = NP.hfKit(s);
  a.radioSets = ['kestrel', 'wren', 'merlin'];
  const keys = NP.setsOf(a, s), rxs = SP.receivers(s, a), mine = rxs.find((r) => r.net === 'hf');
  say('the setting asks for the G90:', hf, '; his sets', keys.join(', '), '; his HF set', mine && mine.name, 'shows +-', mine && mine.span / 1000, 'kHz');
  assert.ok(hf === 'g90' && keys.includes('g90') && mine && mine.key === 'g90' && mine.span === 24000, 'the G90 in his kit, on its own screen: +-24 kHz, as its manual gives it');
  const f = SP.dial(s, a, hf, 0), day = SP.floor(s, a, f, 0, { set: hf }), night = SP.floor(s, a, f, 12 * 3600, { set: hf });
  const fn = SP.dial(s, a, hf, 12 * 3600), nightOwn = SP.floor(s, a, fn, 12 * 3600, { set: hf });
  say('at', f, 'MHz by day', f1(day.nq0), 'dBm/Hz (' + day.why + ');');
  say('at midnight', f1(night.nq0), 'dBm/Hz (' + night.why + '); on his night frequency', fn, 'MHz', f1(nightOwn.nq0));
  assert.ok(night.nq0 > day.nq0 + 3 && night.parts.atmospheric > day.parts.atmospheric + 10, 'the night sky brings the world\'s thunderstorms in');
  /* the screen's floor is the noise the link hears with, his station's chain and all: another G90 300 km off, on his */
  const G = RS.set('g90'), far = away({ lat: 39.0783961, lon: -84.2102078 }, 60, 300), tw = 1;
  const other = SP.put(s, { set: 'g90', row: G, f: 7.09, mode: 'ssb', bw: 2700, W: G.W, team: null, what: 'another G90', text: 'CQ CQ CQ THIS IS A PORTABLE STATION', from: { kind: 'place', id: 'g90:far', lat: far.lat, lon: far.lon }, t0: 0, t1: 30 });
  const hs = SP.heard(s, a, 7.09, 24000, tw, { set: 'g90' }).find((h) => h.e === other), fl = SP.floor(s, a, 7.09, tw, { set: 'g90' });
  say('another G90 300 km off, on his:', f1(hs.snr), 'dB; the link\'s noise', f1(hs.n0, 2), 'dBm/Hz, the screen\'s floor', f1(fl.n0, 2));
  assert.ok(Math.abs(hs.n0 - fl.n0) < 1e-9, 'one noise, the station\'s chain in both');
  SP.close(s, other.id, tw);
  /* the company commander carries the setting's HF set; its wire stays strung when he goes prone */
  const cc = s.units.find((u) => u.team === 0 && u.alive && !u.vehicle && u !== a);
  cc.radio = true; cc.radioSets = undefined; cc.commandRole = 'Company commander';
  assert.ok(NP.setsOf(cc, s).includes(hf), 'the company commander\'s kit: ' + NP.setsOf(cc, s).join(', '));
  const hts = ['stand', 'crouch', 'prone'].map((p) => { cc.posture = p; return SP.receivers(s, cc).find((r) => r.net === 'hf').end.antH; });
  cc.posture = 'stand';
  const wh = ['stand', 'prone'].map((p) => { a.posture = p; return SP.receivers(s, a).find((r) => r.net === 'vhf').end.antH; });
  a.posture = 'stand';
  say('his G90\'s wire standing, crouched and prone:', hts.join(', '), 'm; a Kestrel\'s whip standing and prone', wh.join(', '), 'm');
  assert.ok(hts.every((x) => x === G.ant.h) && wh[1] < wh[0], 'a strung wire keeps its height; a worn whip goes down with him');
  S.settings.hfKit = 'merlin';
  const plain = s.units.find((u) => u.team === 0 && u.alive && !u.vehicle && u !== a && u !== cc);
  plain.radio = true; plain.radioSets = undefined; plain.commandRole = 'Company commander';
  assert.ok(NP.setsOf(plain, s).includes('merlin'), 'and by default the Merlin');
});

test('the screen\'s envelopes: Morse keys its dots, FT8 its slots, a voice its words', () => {
  const m = SP.morse('E T', 20);
  say('E T at 20 wpm:', m.on.map((x) => f1(x, 2)).join(' '), 's on and off; a dot 1.2 / 20 =', f1(1.2 / 20, 3), 's');
  assert.ok(Math.abs(m.on[1] - m.on[0] - 0.06) < 1e-9 && Math.abs(m.on[3] - m.on[2] - 0.18) < 1e-9, 'a dot of 60 ms and a dash of three');
  const ft8 = { mode: 'ft8', t0: 0, t1: 60, slots: 'even' }, cw = { mode: 'cw', t0: 0, t1: 30, text: 'CQ CQ', wpm: 20 };
  const share = SP.envelope(ft8, 0, 30, 0).on;
  say('FT8 on even slots keyed', f1(share * 30, 2), 's of 30 (12.64 of each 15 s slot, every other slot); CW keyed', f1(SP.envelope(cw, 0, 30).on * 30, 2), 's of CQ CQ');
  assert.ok(Math.abs(share * 30 - 12.64) < 1e-6, 'one 12.64 s transmission in a pair of slots');
  const v = { mode: 'ssb', t0: 10, t1: 14, text: 'SAY AGAIN ALL AFTER GRID OVER' };
  const before = SP.envelope(v, 9, 9.9), mids = [10.4, 11.2, 12.0, 12.8].map((t) => SP.envelope(v, t, t + 0.1));
  say('a voice: before it', before.level, '; in it', mids.map((x) => f1(x.level, 2) + (x.hi > 0.9 ? ' (hiss)' : '')).join(', '));
  assert.ok(before.on === 0 && mids.some((x) => x.level > 0.3) && mids.some((x) => x.hi > 0.9), 'nothing before its words; its syllables, a hiss in SAY');
});

test('the recorder is an engine system, in order with what writes what it reads, and what it costs', () => {
  const clash = CinderEngine.check().conflicts.filter((c) => /spectrum/.test(c));
  assert.ok(CinderEngine.order().includes('spectrum.record') && !clash.length, 'registered, after what it reads: ' + clash.join('; '));
  const s = field({ drones: 2 }); pair(s);
  if (s.drones) s.drones.next = [0, 0];
  for (let i = 0; i < 30 * 40; i++) s.step(1 / 30);
  const p = CinderEngine.profile(s).find((x) => x.name === 'spectrum.record'), L = SP.list(s);
  const kinds = {}; for (const e of L) kinds[e.mode] = (kinds[e.mode] || 0) + 1;
  say('40 s of battle:', L.length, 'emissions recorded', JSON.stringify(kinds), '; the recorder ran', p && p.calls, 'times,', p && f1(p.meanMs * 1000), 'us each (', p && f1(p.maxMs * 1000), 'at most),',
    p && f1(p.ms * 1000 / (30 * 40), 2), 'us a step');
  assert.ok(p && p.calls >= 150 && L.length > 0, 'it ran on the step and recorded what was on the air');
  /* heard: what one look at the air costs a receiver */
  const rxs = s.units.filter((u) => u.alive && !u.vehicle && u.team === 0).slice(0, 8);
  for (const u of rxs) { u.radio = true; if (!u.radioSets) u.radioSets = ['kestrel', 'wren']; }
  let n = 0; const t0 = performance.now();
  for (let k = 0; k < 5; k++) for (const u of rxs) n += SP.heard(s, u, 52, 12500, s.time - k * 0.5).length + SP.heard(s, u, 2441, 11e6, s.time - k * 0.5, { set: 'wren' }).length;
  const ms = performance.now() - t0;
  say('heard():', rxs.length * 10, 'looks,', n, 'emissions heard,', f1(ms * 1000 / (rxs.length * 10)), 'us a look,', n ? f1(ms * 1000 / n) : '-', 'us an emission heard');
});

let failed = 0;
(async () => {
  for (const [n, f] of tests) {
    try { await f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n   ' + (e && e.stack ? e.stack.split('\n').slice(0, 6).join('\n   ') : e)); }
  }
  console.log(failed ? failed + ' failed' : 'all passed');
  process.exitCode = failed ? 1 : 0;
})();
