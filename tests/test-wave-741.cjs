/* The sky wave 7.41: the ionosphere (ionosphere.ts) and the radio links (radio.ts).

   Shape and direction, not golden numbers. Each builder keeps his checks in his own block below.

   THE IONOSPHERE: that the F2 layer is higher by day than at night and at solar maximum than at minimum (monthly medians
   at the Vir, so a storm day is not the answer); that an oblique hop's MUF stands above the control point's foF2 and
   rises with the hop's length, as the secant law and the M-factor say, and the E layer's is foE sec i; that the D layer
   absorbs more at noon than at night and less at higher frequencies; that a flare fades HF on the day side and not on the
   night side, a great storm depresses the F2 layer at high and middle latitudes and brings the oval toward the equator,
   and a proton event blacks out the polar cap and not the Vir; and that it is the same ionosphere whoever asks first.

   THE RADIO LINKS: that a hill, two brick walls or fifty metres of woods cost a VHF and a UHF link what the open does not,
   concrete more than brick and leaves more of UHF than of VHF; that a ground wave goes farther over the sea than over
   land; that an oblique path's MUF stands above foF2 and is higher by day, the D layer takes more by day and of lower
   frequencies, a frequency far above foF2 skips a near station and reaches a far one, and a low dipole beats a whip at
   300 km (NVIS); that the LUF is higher by day; that a flare fades a link on the sunlit side and leaves the dark side
   alone; that an operator chooses by what he knows (the untrained keeps the day frequency at night and is read worse);
   that a link is the same cold, kept or after the caches are cleared; and that a drone near a jammer and far from its
   operator is jammed and one far from it is not.

   THE WORLD BY RADIO (coast-radio.ts, sea.ts, world-ui.ts): that each ship's report to her owner's coast station is the
   link at its minute on the frequency her radio officer picks (read at readability 3 and better), most get through and
   the night loses more than the day, each lost one says why in the sky's terms, her card says when she was last heard,
   and the calls are the same whoever asks first; and that THE WORLD's RADIO layer (on a stub page and canvases that write
   down their calls) works a station's hearing over the globe, draws its ground wave's reach, its skip distance, the
   terminator, the D layer's contours and the oval, labels the best frequency on Auto, and a click opens the path's card
   with its 24 hours drawn.

   THE BATTLE BY RADIO (radio-net.ts, ai-net.js, comms.js, drones.js, air-guard.js): that the net's link between two men is
   the radio model's (no 600 m: 800 m in the open is a link, and the old range and wall share are not read; walls cost
   what they cost; comms.js's quality is the link's; the page's CinderRadio, the radio voice's, does not stand in for it;
   the other side's 2.4 GHz jammer takes the PRR and not the VHF net) and with the switch off the old rule; that a drone is taken by a
   jammer's power at its receiver against its operator's, near a jammer with its operator far and not with its operator
   near, through the failsafe's second and never a chance (drones.js's and the drone gun's dice are not drawn); and that a
   battle with it on is the same battle twice. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict');
const fs = require('node:fs');
let n = 0; function test(name, f) { f(); console.log('PASS ' + name); n++; }
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }

/* ==== the ionosphere (ionosphere.ts) ================================================================================ */
{
  const I = CinderIono, AT = CinderAtlasTime;
  const VIR = [50.5, 24.0];
  /* a month's median at a local hour, at a place */
  const median = (lat, lon, y, m, hh, key) => {
    const v = [];
    for (let d = 1; d <= 28; d++) v.push(I.at(lat, lon, AT.t(y, m, d, hh, 0, 0) - lon / 15 * 3600)[key]);
    v.sort((a, b) => a - b);
    return v[v.length >> 1];
  };
  /* the years of the stream's maximum and minimum about the war (by the sun's own count) */
  const cyc = I.sun(AT.WAR.now).cycle, yMax = AT.date(cyc.maxAt).y, yMin = AT.date(cyc.start + 11.5 * 365.25 * 86400).y;

  test('The F2 layer: higher by day than at night, higher at solar maximum than at minimum', () => {
    assert.ok(I.r12(AT.t(yMax, 3, 15)) > 4 * I.r12(AT.t(yMin, 3, 15)), 'a maximum and a minimum: R12 ' + I.r12(AT.t(yMax, 3, 15)).toFixed(0) + ' and ' + I.r12(AT.t(yMin, 3, 15)).toFixed(0));
    for (const y of [yMax, yMin]) for (const m of [1, 3, 6]) {
      const day = median(VIR[0], VIR[1], y, m, 13, 'foF2'), night = median(VIR[0], VIR[1], y, m, 3, 'foF2');
      assert.ok(day > 1.2 * night, y + '-' + m + ': foF2 ' + day.toFixed(1) + ' MHz at 13 h against ' + night.toFixed(1) + ' at 03 h');
    }
    for (const m of [1, 3, 6]) for (const hh of [3, 13]) {
      const hi = median(VIR[0], VIR[1], yMax, m, hh, 'foF2'), lo = median(VIR[0], VIR[1], yMin, m, hh, 'foF2');
      assert.ok(hi > 1.2 * lo, 'month ' + m + ' at ' + hh + ' h: ' + hi.toFixed(1) + ' MHz at the maximum against ' + lo.toFixed(1) + ' at the minimum');
    }
    /* and the known shapes: the winter anomaly at a maximum, the equatorial anomaly's crest above the magnetic equator */
    assert.ok(median(VIR[0], VIR[1], yMax, 1, 13, 'foF2') > median(VIR[0], VIR[1], yMax, 6, 13, 'foF2'), 'winter noon above summer noon at a maximum');
    const crest = median(24.9, 121.2, yMax, 3, 15, 'foF2'), dip = median(-12.05, -75.3, yMax, 3, 15, 'foF2');
    assert.ok(crest > 1.2 * dip, 'the anomaly\'s crest (' + crest.toFixed(1) + ' MHz) above the magnetic equator (' + dip.toFixed(1) + ')');
  });

  test('An oblique hop\'s MUF stands above foF2 and rises with its length (the secant law); the E layer\'s is foE sec i', () => {
    for (const hh of [3, 13]) {
      const t = AT.t(2028, 3, 14, hh, 0, 2);
      const p = I.at(VIR[0], VIR[1], t);
      let last = 0;
      for (const d of [0, 500, 1000, 2000, 3000]) {
        const muf = I.mufF2(p, Math.min(d, I.dmaxF2(p)));
        assert.ok(muf > last && muf >= p.foF2, hh + ' h: F2 MUF ' + muf.toFixed(2) + ' MHz at ' + d + ' km (foF2 ' + p.foF2.toFixed(2) + ')');
        last = muf;
      }
      assert.ok(I.mufF2(p, 3000) > 2.5 * p.foF2, 'the 3000 km MUF ' + I.mufF2(p, 3000).toFixed(1) + ' is the M-factor\'s times foF2 ' + p.foF2.toFixed(1));
      const g = I.hop(1500, 110);
      assert.ok(Math.abs(I.mufE(p, 1500) - p.foE * g.secH) < 1e-9 && g.secH > 3, 'E MUF at 1500 km is foE sec i (sec ' + g.secH.toFixed(2) + ')');
    }
    const P = I.path(VIR, [45, 58], AT.t(2028, 3, 14, 12, 0, 2));
    assert.ok(P.bmuf > P.mid.foF2 * 2 && P.modes.some((m) => m.layer === 'F2'), 'a 2,600 km path\'s MUF ' + P.bmuf.toFixed(1) + ' MHz above mid-path foF2 ' + P.mid.foF2.toFixed(1));
  });

  test('The D layer absorbs more at noon than at night, and less at higher frequencies', () => {
    const noon = I.at(VIR[0], VIR[1], AT.t(2028, 3, 14, 12, 30, 2)), night = I.at(VIR[0], VIR[1], AT.t(2028, 3, 14, 0, 30, 2));
    for (const f of [3, 7, 14]) assert.ok(I.absorb(noon, f).q > 5 * I.absorb(night, f).q, f + ' MHz: ' + I.absorb(noon, f).q.toFixed(2) + ' dB a pass at noon against ' + I.absorb(night, f).q.toFixed(2) + ' at night');
    assert.ok(I.absorb(noon, 3).q > I.absorb(noon, 7).q && I.absorb(noon, 7).q > I.absorb(noon, 14).q, 'falling with frequency at noon');
    assert.ok(I.absorb(noon, 7, 3).q > 2.9 * I.absorb(noon, 7, 1).q, 'an oblique pass absorbs as its secant');
  });

  test('Disturbances from causes: a flare fades HF on the day side only; a great storm depresses F2 and spreads the oval; protons black out the polar cap', () => {
    const ev = I.events(AT.WAR.began, AT.WAR.now);
    const fl = ev.filter((e) => e.kind === 'flare').sort((a, b) => b.flux - a.flux)[0];
    assert.ok(fl && fl.flux >= 1e-4, 'an X flare in the war (' + (fl && fl.cls) + ')');
    let sub = null; for (let lon = -180; lon < 180; lon += 5) { const q = I.dAt(0, lon, fl.t); if (!sub || q.chi < sub.chi) sub = q; }
    const lit = I.at(30, sub.lon, fl.t), dark = I.at(30, sub.lon + 180, fl.t);
    assert.ok(I.absorb(lit, 10).flare > 1, 'the sunlit side: ' + I.absorb(lit, 10).total.toFixed(1) + ' dB a pass at 10 MHz in the flare, ' + I.absorb(lit, 10).q.toFixed(1) + ' of it the quiet D layer\'s');
    assert.ok(I.absorb(dark, 10).flare === 0, 'the night side untouched');
    const st = ev.filter((e) => e.kind === 'storm').sort((a, b) => b.kp - a.kp)[0];
    assert.ok(st && st.kp >= 7, 'a great storm in the war (Kp ' + (st && st.kp.toFixed(1)) + ')');
    let dep = 0, k = 0;
    for (const dh of [9, 12, 15, 18]) { const t = st.t + dh * 3600, a = I.at(60, 24, t), b = I.at(60, 24, t - 14 * 86400); dep += a.foF2 / b.foF2; k++; assert.ok(a.kp > b.kp && a.aurora.eq < b.aurora.eq - 3, 'the oval toward the equator: ' + a.aurora.eq.toFixed(1) + ' against ' + b.aurora.eq.toFixed(1)); }
    assert.ok(dep / k < 0.85, 'F2 at 60 N in the storm ' + (dep / k * 100).toFixed(0) + '% of a fortnight before at the same hours');
    const sep = ev.filter((e) => e.kind === 'sep').sort((a, b) => b.pfu - a.pfu)[0];
    assert.ok(sep && sep.pfu >= 10, 'a proton event in the war');
    const t = sep.t + 6 * 3600, pol = I.at(80, 15, t), vir = I.at(VIR[0], VIR[1], t);
    assert.ok(pol.pca && I.absorb(pol, 10).pca > 3 && !vir.pca, 'polar cap absorption at 80 N (' + I.absorb(pol, 10).pca.toFixed(1) + ' dB a pass at 10 MHz), none at the Vir');
  });

  test('Deterministic: the same ionosphere whoever asks first', () => {
    const ask = (M) => [M.at(50.5, 24, AT.WAR.now), M.at(-12, -75, AT.WAR.now - 40000), M.at(70, 20, AT.WAR.now - 9e6)].map((p) => [p.foF2, p.foE, p.foEs, p.hmF2, p.kp, p.absI, p.haf]).concat([M.path([50.5, 24], [40, 60], AT.WAR.now).bmuf]);
    const a = ask(I);
    /* a second copy of the module, fresh caches, asked in another order after other questions */
    delete require.cache[require.resolve('../game/ionosphere.js')];
    const S = CinderSim.Simulation, keep = globalThis.CinderIono;
    require('../game/ionosphere.js'); const J = globalThis.CinderIono; globalThis.CinderIono = keep; S.ionosphere = keep;
    for (let i = 0; i < 50; i++) J.at(-60 + i * 2, i * 7, AT.WAR.now - i * 777777);
    J.events(AT.WAR.now - 30 * 86400, AT.WAR.now);
    assert.deepEqual(ask(J), a);
  });
}

/* ==== the radio links (radio.ts) ===================================================================================== */
{
  const R = CinderRadio, AT = CinderAtlasTime, IO = CinderIono;
  const UV = { lat: 54.2944, lon: 24.2504 };                     /* Ust-Vir */
  const tDay = AT.t(2028, 3, 14, 12, 0, 2), tNight = AT.t(2028, 3, 15, 0, 0, 2);
  const away = (p, brg, km) => { const d = km / 6371, b = brg * Math.PI / 180, p1 = p.lat * Math.PI / 180, l1 = p.lon * Math.PI / 180; const p2 = Math.asin(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(b)); return { lat: p2 * 180 / Math.PI, lon: (l1 + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(p1), Math.cos(d) - Math.sin(p1) * Math.sin(p2))) * 180 / Math.PI }; };
  /* a battle's ground as radio.ts reads it (heights, the boxes a line passes, the leaves along it), flat or with a hill */
  const ground = (o = {}) => ({ map: { w: 3000, h: 400 }, settings: {}, weather: 'CLEAR', time: 0,
    heightAt: (x) => o.hill ? o.hill * Math.exp(-((x - o.at) ** 2) / 3200) : 0, collisionCandidates: () => o.walls || [], worldBox: (b) => b, foliageAlong: () => o.leaves || 0 });
  const wall = (x, material) => ({ x, y: 200, z: 0, w: 0.44, d: 8, h: 6, material, hp: 100 });
  const snr = (set, d, o, f) => R.link({ x: 0, y: 200, set }, { x: d, y: 200, set }, { sim: ground(o), f, cache: false }).snr;
  const sky = (r) => r.paths.filter((p) => p.kind === 'sky').reduce((s, p) => Math.max(s, p.signal), -Infinity);

  test('Radio on the ground: a hill, two brick walls or 50 m of woods cost a VHF and a UHF link what the open does not; concrete costs more than brick; a ground wave goes farther over the sea', () => {
    for (const [set, d] of [['kestrel', 1000], ['wren', 300]]) {
      const open = snr(set, d, {});
      assert.ok(snr(set, d, { hill: 25, at: d / 2 }) < open - 3, set + ' behind a hill');
      assert.ok(snr(set, d, { walls: [wall(d * 0.3, 'brick'), wall(d * 0.6, 'brick')] }) < open, set + ' through two brick walls');
      assert.ok(snr(set, d, { leaves: 50 }) < open, set + ' through 50 m of woods');
    }
    assert.ok(snr('wren', 300, { walls: [wall(100, 'concrete')] }) < snr('wren', 300, { walls: [wall(100, 'brick')] }) - 3, 'P.2040: concrete takes more of 2.4 GHz than brick');
    const leafCost = (set) => snr(set, 300, {}) - snr(set, 300, { leaves: 50 });
    assert.ok(leafCost('wren') > leafCost('kestrel') + 10, 'P.833: leaves take more of UHF than of VHF');
    const gw = (g) => R.link({ ...UV, set: 'coast' }, { ...away(UV, 270, 300), set: 'petrel' }, { t: tDay, f: 2.182, sky: false, ground: g }).snr;
    assert.ok(gw('sea') > gw('land') + 20, 'a 2 MHz ground wave over 300 km of sea against land: ' + gw('sea').toFixed(1) + ' against ' + gw('land').toFixed(1));
  });

  test('Radio by the sky: an oblique path\'s MUF is above foF2; the D layer takes more by day and of lower frequencies; the skip zone and NVIS come out of the geometry', () => {
    const near = away(UV, 120, 300), far = away(UV, 225, 1500);
    for (const t of [tDay, tNight]) { const M = R.muf(UV, far, t); assert.ok(M.muf > M.foF2 * 1.2, 'secant law at 1500 km: MUF ' + M.muf.toFixed(1) + ' over foF2 ' + M.foF2.toFixed(1)); }
    assert.ok(R.muf(UV, far, tDay).muf > R.muf(UV, far, tNight).muf, 'the MUF higher by day');
    const F2 = (t) => R.skyGeom(UV.lat, UV.lon, near.lat, near.lon, t).modes.find((m) => m.layer === 'F2');
    assert.ok(F2(tDay).absorb(5) > F2(tNight).absorb(5) + 3, 'absorption by day and at night');
    assert.ok(F2(tDay).absorb(5) > F2(tDay).absorb(9) * 1.5, 'absorption falls with frequency');
    const at = (b, f) => sky(R.link({ ...UV, set: 'osprey' }, { ...b, set: 'osprey' }, { t: tDay, f }));
    assert.ok(at(far, 22) > at(away(UV, 120, 100), 22) + 20, 'a frequency far above foF2 skips the near station and reaches the far one');
    const nv = (ant) => R.link({ ...UV, set: 'merlin', ant }, { ...near, set: 'merlin', ant }, { t: tDay, f: 6.9 }).snr;
    assert.ok(nv('nvis') > nv(undefined) + 6, 'NVIS: a low dipole beats the whip at 300 km');
    assert.ok(R.luf({ ...UV, set: 'osprey' }, { ...far, set: 'osprey' }, tDay, 'osprey').luf > R.luf({ ...UV, set: 'osprey' }, { ...far, set: 'osprey' }, tNight, 'osprey').luf, 'the LUF higher by day');
  });

  test('Radio and a flare: the D layer fades HF on the sunlit side and leaves the dark side alone', () => {
    const fl = IO.events(AT.t(2026, 1, 1), AT.t(2028, 6, 1)).find((e) => e.kind === 'flare' && e.flux >= 1e-4);
    assert.ok(fl, 'an X-class flare in the war\'s years');
    let lit = null, dark = null;
    for (let lon = -180; lon < 180 && (!lit || !dark); lon += 15) { const e = AT.sun(10, lon, fl.t).elev; if (!lit && e > 45) lit = { lat: 10, lon }; if (!dark && e < -30) dark = { lat: 10, lon }; }
    const pass = (p, t) => { const r = R.link({ ...p, set: 'osprey' }, { ...away(p, 45, 500), set: 'osprey' }, { t, f: 7.3 }); return { snr: r.snr, abs: r.paths.filter((q) => q.kind === 'sky').reduce((s, q) => Math.max(s, q.absorption), 0) }; };
    const lb = pass(lit, fl.t - 1800), la = pass(lit, fl.t), db = pass(dark, fl.t - 1800), da = pass(dark, fl.t);
    assert.ok(la.abs > lb.abs + 3 && la.snr < lb.snr - 3, 'sunlit: D layer ' + lb.abs + ' -> ' + la.abs + ' dB, SNR ' + lb.snr.toFixed(1) + ' -> ' + la.snr.toFixed(1));
    assert.ok(Math.abs(da.abs - db.abs) < 0.5, 'dark: D layer ' + db.abs + ' -> ' + da.abs + ' dB');
  });

  test('Radio\'s operator chooses by what he knows, and a link is the same however it is asked', () => {
    const a = { ...UV, set: 'merlin', ant: 'nvis' }, b = { ...away(UV, 120, 300), set: 'merlin', ant: 'nvis' };
    const raw = R.choose({ skill: 0.1 }, a, b, { t: tNight }), trained = R.choose({ skill: 0.45 }, a, b, { t: tNight });
    assert.equal(raw.f, 6.9, 'the untrained stays on the day frequency at night');
    assert.equal(trained.f, 3.6, 'the trained takes the plan\'s night frequency');
    assert.ok(R.link(a, b, { t: tNight, f: trained.f }).margin > R.link(a, b, { t: tNight, f: raw.f }).margin + 6, 'and is read better for it');
    const sim = ground({ walls: [wall(400, 'brick')], leaves: 20 });
    const x = R.link({ id: 1, x: 0, y: 200, set: 'kestrel' }, { id: 2, x: 900, y: 200, set: 'kestrel' }, { sim, now: 10 });
    const y = R.link({ id: 1, x: 0, y: 200, set: 'kestrel' }, { id: 2, x: 900, y: 200, set: 'kestrel' }, { sim, now: 10.5 });
    const z = R.link({ id: 1, x: 0, y: 200, set: 'kestrel' }, { id: 2, x: 900, y: 200, set: 'kestrel' }, { sim, cache: false });
    assert.equal(x, y, 'kept within its second');
    assert.equal(JSON.stringify(x), JSON.stringify(z), 'cold and kept agree to the bit');
    const h1 = R.link({ ...UV, set: 'osprey' }, { ...away(UV, 225, 1500), set: 'osprey' }, { t: tDay + 7, f: 11.4 }); R.clear();
    const h2 = R.link({ ...UV, set: 'osprey' }, { ...away(UV, 225, 1500), set: 'osprey' }, { t: tDay + 7, f: 11.4 });
    assert.equal(JSON.stringify(h1), JSON.stringify(h2), 'an HF link the same from a cold start');
  });

  test('Radio\'s jamming is the jammer\'s power at the receiver against the wanted signal: a drone near the jammer and far from its operator is jammed', () => {
    const sim = ground({});
    const js = (dj) => R.jamToSignal({ x: 2400, y: 200, set: 'shrike', antH: 1.5 }, { x: 2400 - dj, y: 200, set: 'midgeCtl', alt: 40 }, { x: 0, y: 200, set: 'midgeCtl' }, { sim, f: 868 });
    const far = js(2000), near = js(40);
    assert.ok(near.js > far.js + 20, 'J/S ' + far.js.toFixed(1) + ' at 2 km, ' + near.js.toFixed(1) + ' at 40 m');
    assert.ok(near.jammed && !far.jammed, 'jammed near the jammer, not far from it');
    assert.equal(R.jamToSignal({ x: 2400, y: 200, set: 'shrike' }, { x: 2000, y: 200, set: 'kestrel' }, { x: 0, y: 200, set: 'kestrel' }, { sim, f: 52 }).jammed, false, 'a drone jammer has no VHF band');
  });
}

/* ==== the world by radio (coast-radio.ts, sea.ts, world-ui.ts) ======================================================= */
{
  const AT = CinderAtlasTime, R = CinderRadio, RAD = Math.PI / 180;
  for (const f of ['rail', 'freight', 'sea', 'coast-radio']) require('../game/' + f + '.js');
  const F = CinderFreight, CR = CinderCoastRadio;

  test('The world by radio: ships report to their owners\' coast stations through the link on the frequency their officers pick; the map draws a station\'s hearing, its skip zone and the sky; a click gives the path\'s hours', () => {
    const W = F.world(); W.ensure(AT.WAR.now);
    const Z = W.sea, t0 = AT.WAR.now - 2 * 86400, rows = Z.radio.between(t0, AT.WAR.now);
    assert.ok(rows.length > 60, rows.length + ' reports in two days');
    /* each report is the link at its minute, on the frequency her officer chose from what he knows */
    for (const r of rows.filter((x, i) => i % 7 === 0)) {
      const w = r.res, st = CR.stations().by[r.ship.home], tx = { lat: w.lat, lon: w.lon, set: 'petrel' }, rx = { lat: st.lat, lon: st.lon, set: 'coast', noise: 'rural' };
      assert.equal(R.choose({ skill: CR.skillOf(r.ship.name) }, tx, rx, { t: r.t }).f, w.f, r.ship.name + ' at ' + F.when(r.t) + ': her officer\'s frequency');
      assert.equal(R.link(tx, rx, { t: r.t, f: w.f, cache: false }).readable >= 3, w.ok, r.ship.name + ' at ' + F.when(r.t) + ': read as the link says');
    }
    const lost = rows.filter((r) => !r.res.ok), share = (a) => a.filter((r) => !r.res.ok).length / Math.max(1, a.length);
    assert.ok(lost.length > 0 && lost.length < rows.length / 2, lost.length + ' of ' + rows.length + ' lost');
    const night = rows.filter((r) => r.res.sky.light === 'night'), day = rows.filter((r) => r.res.sky.light === 'day');
    assert.ok(share(night) > share(day), 'the night loses more: ' + (100 * share(night)).toFixed(0) + '% against ' + (100 * share(day)).toFixed(0) + '% by day');
    assert.ok(lost.every((r) => /MUF|LUF|carries|reflects/.test(r.res.lost.text)), 'each lost call says why in the sky\'s terms');
    /* her card: when her station last heard her, on what, how well, and the sky then */
    const c = Z.card(Z.ships[0], AT.WAR.now);
    assert.ok(c.radio && c.radio.heard && c.radio.heard.res.ok && /Radio$/.test(c.radio.station.name) && c.radio.heard.res.f > 0 && c.radio.heard.res.sky.text, 'the card: last heard ' + (c.radio.heard && F.when(c.radio.heard.t)));
    /* the same calls from another world, asked for in another order with every radio cache cleared */
    const sig = (a) => JSON.stringify(a.map((r) => [r.ship.name, r.t, r.kind, r.res.f, r.res.snr, r.res.ok]));
    const W2 = F.world(); W2.ensure(AT.WAR.now); R.clear();
    W2.sea.card(W2.sea.ships[9], AT.WAR.now);
    assert.equal(sig(W2.sea.radio.between(t0, AT.WAR.now)), sig(rows), 'the same calls whoever asks first');

    /* THE WORLD's RADIO layer, on the page as little as world-ui.ts touches it and canvases that write down their calls */
    const find = (nd, f) => { for (const ch of nd.children || []) { if (f(ch)) return ch; const r = find(ch, f); if (r) return r; } return null; };
    const ctx = () => { const log = [], tg = {}; return new Proxy(tg, { get: (o, k) => k in o ? o[k] : k === 'log' ? log : k === 'measureText' ? (x) => ({ width: 6 * String(x).length }) : (...a) => { log.push([k, ...a]); }, set: (o, k, v) => { o[k] = v; return true; } }); };
    const mk = (tag) => {
      const e = { tagName: tag.toUpperCase(), children: [], style: {}, className: '', id: '', _t: '', scrollTop: 0, classList: { add() {}, remove() {}, toggle() {} },
        append(...xs) { for (const x of xs) e.children.push(typeof x === 'string' ? { children: [], textContent: x } : x); }, querySelector: (q) => find(e, (ch) => ch.className === q.slice(1)) };
      Object.defineProperty(e, 'textContent', { get: () => e._t + e.children.map((ch) => ch.textContent).join(' '), set(v) { e._t = String(v); e.children = []; } });
      Object.defineProperty(e, 'innerHTML', { set() { e._t = ''; e.children = []; } });
      if (tag === 'canvas') e.getContext = () => e._g || (e._g = ctx());
      return e;
    };
    const wrap = mk('div'), ov = [], clk = [], wv = { X: 0, Y: 0, k: 170 }, view = { cx: 0, cy: -40, s: 0.6 }, W0 = 1000, H0 = 700;
    let mode = 'world';
    global.document = { createElement: mk, head: mk('head'), body: mk('body'), getElementById: (id) => find(wrap, (ch) => ch.id === id) };
    global.requestAnimationFrame = () => {};
    global.CinderAtlasMap = { wrapEl: () => wrap, addOverlay: (f) => ov.push(f), onClick: (f) => clk.push(f), open() {}, setMode(m) { mode = m; }, mode: () => mode, isOpen: () => true,
      view, world: wv, redrawOverlay() {}, centre(x, y) { view.cx = x; view.cy = y; }, render() {} };
    /* (the planet plate carree here: an overlay asks only for a point's pixel and back) */
    const api = { mode: 'world', sheet: 'vir', view, world: wv, w: W0, h: H0, wPx: (lo, la) => [W0 / 2 + (lo * RAD - wv.X) * wv.k, H0 / 2 - (la * RAD - wv.Y) * wv.k],
      toLL: (px, py) => { const lo = ((px - W0 / 2) / wv.k + wv.X) / RAD, la = ((H0 / 2 - py) / wv.k + wv.Y) / RAD; return Math.abs(lo) > 180 || Math.abs(la) > 90 ? null : [lo, la]; } };
    api.fromLL = api.wPx;
    const draw = () => { const g = ctx(); g.drawImage = (...a) => g.log.push(['drawImage', ...a]); for (const f of ov) f(g, api); return g; };
    try {
      require('../game/world-ui.js');
      CinderWorld.open(); mode = 'world';
      CinderWorld.radio({ on: true, station: 'ustvir', f: 8.291 });
      assert.ok(CinderWorld.radioWork() && CinderWorld.radio().on && CinderWorld.radio().f === 8.291, 'the hour\'s hearing in hand');
      draw();
      let st = CinderWorld.radioStats();
      assert.ok(st.cells === CR.NB * CR.RINGS.length && st.read > 40 && st.read < st.cells, 'Ust-Vir Radio reads ' + st.read + ' of ' + st.cells + ' places at 8.291 MHz');
      assert.ok(st.reach > 30 && st.skip > 20, 'the ground wave\'s reach on ' + st.reach + ' bearings, the skip distance on ' + st.skip);
      assert.ok(st.term > 50 && st.contours > 0 && st.oval > 0, 'the terminator, the D layer\'s contours and the oval (' + st.oval + ' cells)');
      CinderWorld.radio({ f: 'auto' }); assert.ok(CinderWorld.radioWork());
      draw(); st = CinderWorld.radioStats();
      assert.ok(st.f === 'auto' && st.read > 40 && st.labels.some((l) => /^\d+(\.\d+)?$/.test(l)), 'on Auto, the best frequency named: ' + st.labels.join(', '));
      /* a click inland opens the path to the station and its day */
      const p = api.wPx(10, 47);
      assert.ok(clk[0](0, 0, p[0], p[1], api), 'the click opened the path');
      const card = find(wrap, (ch) => ch.id === 'worldCard'), body = card.querySelector('.wc-body').textContent;
      assert.ok(card.querySelector('.wc-head').textContent.includes('Radio path') && /MUF/.test(body) && /LUF/.test(body) && /hour by hour/.test(body), 'the path\'s card');
      const cv = find(card, (ch) => ch.tagName === 'CANVAS');
      assert.ok(cv && cv._g && cv._g.log.filter((e) => e[0] === 'lineTo').length > 30, 'its 24 hours drawn');
    } finally { setTimeout(() => { delete global.document; delete global.CinderAtlasMap; delete global.requestAnimationFrame; }, 300); }
  });
}

/* ==== the battle by radio (radio-net.ts) ============================================================================== */
{
  const S = CinderSim.Simulation, NR = S.radioLinkModel, DR = S.droneModel;
  const field = (extra) => {
    S.settings = { mode: 'skirmish', aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', squads: 2, mapSize: 1000,
      armour: 'none', fireSupport: 'none', fires: 'off', drones: 2, factions: ['coalition', 'federation'], ...(extra || {}) };
    const s = new S(73901);
    if (s.drones) s.drones.next = [1e9, 1e9];
    for (const u of s.units) { u.jammer = false; u.droneGun = false; }
    for (const v of s.vehicles || []) v.droneEW = false;
    return s;
  };
  const withOff = (f) => { const was = NR.on; NR.on = false; try { return f(); } finally { NR.on = was; } };

  test('The battle\'s net is the radio model\'s link: no 600 m and no share a wall, walls by what they are, comms\' quality the link\'s', () => {
    assert.ok(NR && NR.on === true && S.livingSwitches.includes('radioLinkModel'), 'the switch, in the living switches');
    const s = field(), y = s.map.h / 2;
    const [a, b] = s.units.filter((u) => u.team === 0 && u.alive && !u.vehicle && !u.zombie).slice(0, 2);
    for (const u of [a, b]) { u.radio = true; u.radioBattery = 1; u.radioSets = ['kestrel', 'wren']; u.posture = 'stand'; }
    s.objects = s.objects.filter((o) => o.fixture === 'hq' ? false : true); s.rebuildSpatial();
    Object.assign(a, { x: 100, y }); Object.assign(b, { x: 900, y });
    const far = s.radioLink(a, b);
    assert.ok(far && far.model && far.kind === 'radio' && far.net === 'vhf', 'two VHF sets 800 m apart in the open: ' + JSON.stringify(far));
    assert.equal(withOff(() => s.radioLink(a, b)), null, 'with the switch off, the old 600 m');
    const N = S.netModel, r0 = N.radio, w0 = N.throughWall;
    N.radio = 1; N.throughWall = 0;
    s.time += 2;
    const still = s.radioLink(a, b); N.radio = r0; N.throughWall = w0;
    assert.ok(still && still.kind === 'radio' && Math.abs(still.snr - far.snr) < 1e-9, 'the old range and share a wall are not read');
    /* two men on their personal role radios 250 m apart, then the same through a row of houses' concrete walls */
    a.radioSets = b.radioSets = ['wren']; Object.assign(a, { x: 300, y }); Object.assign(b, { x: 550, y });
    s.time += 2;
    const open = s.radioLink(a, b);
    assert.ok(open && open.net === 'prr', 'the Wren across 250 m of open ground: ' + JSON.stringify(open));
    for (let i = 0; i < 4; i++) s.object(360 + i * 40, y, 0.4, 14, 9, 'concrete', 900);
    s.rebuildSpatial(); s.time += 2;
    const walled = s.radioLink(a, b);
    assert.ok(walled === null || walled.snr < open.snr - 20, 'four concrete walls 9 m high cost the 2.4 GHz link: ' + open.snr.toFixed(1) + ' to ' + (walled ? walled.snr.toFixed(1) : 'nothing'));
    a.radioSets = b.radioSets = ['kestrel']; s.time += 2;
    const vhf = s.radioLink(a, b);
    assert.ok(vhf && vhf.readable >= 3, 'the VHF set gets through or over the same walls');
    const q = s.linkQuality(a, b);
    assert.ok(q && q.kind === 'radio' && Math.abs(q.quality - Math.max(0.12, Math.min(1, vhf.quality))) < 1e-12, 'comms.js reads the link\'s quality');
    /* in the page comms-ui.js names the radio voice's API CinderRadio (it has no link): the net reads radio.ts where it
       also puts itself */
    const voice = { enqueue() {}, get listening() { return false; }, stop() {}, setListening() {} }, was = globalThis.CinderRadio;
    globalThis.CinderRadio = voice;
    try { s.time += 2; const v2 = s.radioLink(a, b); assert.ok(v2 && v2.model && v2.readable >= 3, 'the net with the page\'s CinderRadio the voice\'s: ' + JSON.stringify(v2)); }
    finally { globalThis.CinderRadio = was; }
    /* the other side's trench jammer 5 m from the receiving man: its 2.4 GHz barrage takes the PRR, not the VHF net */
    s.objects = s.objects.filter((o) => o.material !== 'concrete' || o.hp !== 900); s.rebuildSpatial();
    const e = s.units.find((u) => u.team === 1 && u.alive && !u.vehicle && !u.zombie);
    Object.assign(e, { x: 555, y, jammer: true, posture: 'stand' });
    a.radioSets = b.radioSets = ['wren']; s.time += 2;
    const prr = s.radioLink(a, b);
    assert.ok(!prr || prr.readable < open.readable, 'the jammer takes the PRR: ' + JSON.stringify(prr) + ' against ' + open.readable + ' in the quiet');
    a.radioSets = b.radioSets = ['kestrel']; s.time += 2;
    const vj = s.radioLink(a, b);
    assert.ok(vj && vj.net === 'vhf' && vj.readable >= 3, 'and leaves the VHF net: ' + JSON.stringify(vj));
    e.jammer = false;
  });

  test('A drone is taken by a jammer\'s power at its receiver against its operator\'s, through its failsafe, never by a chance', () => {
    const s = field(), y = s.map.h / 2, D = s.drones;
    const J = s.units.find((u) => u.team === 0 && u.alive && !u.vehicle && !u.zombie);
    Object.assign(J, { x: 300, y, posture: 'stand', jammer: true });
    for (const u of s.units) if (u !== J && u.team === 0) { u.x = 20; u.y = 20; }
    /* a quad on station 60 m up, 40 m off the jammer's foot, flown from its home at the field's far edge (drones.js's).
       (Not straight over it: the jammer's whip, like any vertical element on the ground, has its null overhead, and a
       quad 90 m above one 20 m off is spared.) */
    const quad = (x) => {
      J.x = x - 40; J.y = y;
      const d = s.launchDrone(1, 'isr');
      Object.assign(d, { x, y, z: s.heightAt(x, y) + 60, alt: s.heightAt(x, y) + 60, state: 'STATION', watch: { x, y }, fiber: false, crew: null, home: { x: s.map.w + 45, y },
        moveAt: 1e9, until: 1e9 });
      return d;
    };
    /* (the old chance made sure: a quad under the jammer would be lost at once, if the chance were read) */
    const jam0 = DR.kinds.isr.jam; DR.kinds.isr.jam = 1e9;
    const rng = D.rng; let draws = 0; D.rng = () => { draws++; return rng(); };
    const fly = (d, secs) => { for (let i = 0; i < secs * 30 && d.state === 'STATION'; i++) { s.stepDrone(d, 1 / 30); s.time += 1 / 30; } };
    try {
      const far = quad(320); fly(far, 3);
      assert.equal(far.state, 'RTB', 'its operator 680 m off, the jammer 40 m from its foot took the quad home: ' + JSON.stringify(far.radio));
      assert.ok(far.radio && far.radio.ctl.jam > 0 && far.radio.cause === 'jammed', 'by the jammer\'s power over its operator\'s');
      assert.ok(far.jammedFor >= NR.failsafe.ctl - 1e-9, 'after its failsafe\'s second, not at once');
      const near = quad(900); fly(near, 3);
      assert.equal(near.state, 'STATION', 'its operator 100 m off, the same jammer did not (and the chance, made sure, was not read): ' + JSON.stringify(near.radio));
      J.jammer = false;
      /* the drone gun: a jammer pointed at it while the air guard holds it on it (air-guard.js), and no die thrown */
      J.droneGun = true;
      const gunned = quad(320); gunned.kind = 'drop'; gunned.state = 'HOVER'; gunned.hoverAt = 1e9;
      const before = draws;
      assert.ok(s.droneGunAt(J, gunned, 20, false), 'he points the gun');
      assert.equal(draws, before, 'the drone gun drew a chance');
      const r = s.droneRadio(gunned);
      assert.ok(r.down === 'ctl' && r.ctl.by === 'gun', 'the gun\'s power at the bomber\'s receiver takes its control: ' + JSON.stringify(r.ctl));
    } finally { DR.kinds.isr.jam = jam0; D.rng = rng; }
  });

  test('A battle with the radio model on is the same battle twice', () => {
    const fight = () => {
      S.settings = { mode: 'skirmish', aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'urban', squads: 4, mapSize: 240,
        armour: 'none', fireSupport: 'none', fires: 'off', drones: 3, factions: ['coalition', 'federation'] };
      const s = new S(73902); s.setAutoplay(true);
      for (let i = 0; i < 20 * 30 && !s.result; i++) s.step(1 / 30);
      const net = s.radioNetReport();
      return JSON.stringify({ men: s.units.map((u) => [u.x, u.y, u.hp, u.intent]), asked: net.asked, worked: net.worked, drone: net.drone, msgs: s.commandNet.history.length });
    };
    const one = fight(), two = fight();
    assert.ok(JSON.parse(one).asked > 0, 'the net asked the model');
    assert.equal(one, two, 'the same battle');
  });
}

console.log(n + ' tests passed');
