/* GENERATED from src/waterfall-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* waterfall-ui.ts (The G90 7.191): the selected man's receiver, as a waterfall. A small panel, folded to one line or
   open, shown while the man the player has selected carries a receiver: his set's screen either side of his dial
   (spectrum.ts's span: the set's own display, a VHF set its channel, a PRR its chips), time running down it, each
   emission he hears drawn by what the battle says of it (spectrum.ts heard: its power at his receiver by radio.ts's link,
   its width by what it occupies, its shape in time by its mode: a voice by its own words, CW by its Morse, FT8 by its
   slots, a barrage, a picture or a spread set steady), on the noise radio.ts gives at his receiver: the night's rise on
   HF, and a thunderstorm near as crashes, its flashes placed by a hash of the place and the minute at the model's own
   rate, each flash carrying its share of the storm's mean noise (so over the minutes the crashes add up to the model's
   noise, no more). Page only: it reads the battle and changes nothing in it.

   Nothing is drawn that the model does not say, but for the look of a power estimate: a bin's power read over a few looks
   scatters about its mean (a gamma of K looks, EST 6), as every waterfall's does. The colour is the bin's power over the
   reference the screen was set to (6 dB under his floor when it was opened, his dial moved or REF pressed: EST), 0 to
   50 dB, dark blue through cyan and yellow to white: a trace's brightness is its signal over the noise in that bin, and a
   rising floor is the background brightening. A voice is a ragged band: SSB above its suppressed carrier (300 Hz up to
   as far as the syllable reaches), AM its carrier and both sidebands, FM a carrier that spreads with the speech (EST
   after Carson's rule). The emission a hopping set's own net follows sits in its channel; another net's hops cross it a
   share of the time, drawn as that share of its power. */
(function () {
  'use strict';
  const SPC = ()      => (window       ).CinderSpectrum;
  /* (CRASH: a lightning flash's crash on the band, s, EST) */
  const BINS = 300, STRIP = 40, FALL = 120, RANGE = 50, LOOKS = 6, CRASH = 0.35;
  const FOLD_KEY = 'cinderline.waterfall.fold';

  const panel = document.createElement('aside');
  panel.id = 'waterfallPanel'; panel.className = 'hidden tactical-panel';
  panel.innerHTML = `<div class="wf-head"><b id="wfTitle">RECEIVER</b><button id="wfFold" type="button" title="Fold the waterfall to a line">▾</button></div>
<div id="wfBody">
 <div class="wf-bar">
  <select id="wfSet" title="His set"></select>
  <button id="wfDown" type="button" title="Tune down">−</button><span id="wfDial">—</span><button id="wfUp" type="button" title="Tune up">+</button>
  <select id="wfPlan" title="His plan's frequencies"></select>
  <button id="wfRef" type="button" title="Set the screen's reference to the floor now">REF</button>
 </div>
 <canvas id="wfCanvas" width="${BINS}" height="${STRIP + FALL}"></canvas>
 <div class="wf-scale"><span id="wfLo"></span><span id="wfMid"></span><span id="wfHi"></span></div>
 <div id="wfFloor"></div>
 <div id="wfHeard"></div>
</div>`;
  document.body.append(panel);
  const css = document.createElement('style');
  css.textContent = `
#waterfallPanel{right:14px;bottom:76px;width:${BINS + 16}px}
#waterfallPanel .wf-head{display:flex;justify-content:space-between;align-items:center;gap:6px}
#waterfallPanel .wf-head b{font-size:10px;letter-spacing:.06em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#waterfallPanel #wfFold{flex:0 0 auto;width:22px;padding:0;margin-right:18px}
#waterfallPanel.wf-folded #wfBody{display:none}
#waterfallPanel .wf-bar{display:flex;align-items:center;gap:4px;margin:4px 0}
#waterfallPanel .wf-bar select{max-width:92px;font-size:10px}
#waterfallPanel .wf-bar button{padding:1px 6px;font-size:10px}
#waterfallPanel #wfDial{font:10px monospace;min-width:72px;text-align:center}
#waterfallPanel canvas{display:block;width:${BINS}px;height:${STRIP + FALL}px;background:#071026;border:1px solid #9fb0b4;image-rendering:pixelated}
#waterfallPanel .wf-scale{display:flex;justify-content:space-between;font:9px monospace;color:#6c8389;margin:1px 0 3px}
#waterfallPanel #wfFloor{font:9px/1.35 monospace;color:#4d666d}
#waterfallPanel #wfHeard{font:9px/1.35 monospace;color:#3a5259;max-height:64px;overflow:auto;border-top:1px solid #c2d2ce;margin-top:3px;padding-top:2px}
#waterfallPanel #wfHeard .red{color:#9a5c44}
`;
  document.head.append(css);
  const $ = (id        )      => panel.querySelector('#' + id);
  const canvas                    = $('wfCanvas'), ctx = canvas.getContext('2d') ;
  const setSel = $('wfSet'), planSel = $('wfPlan'), dialEl = $('wfDial'), title = $('wfTitle'), floorEl = $('wfFloor'), heardEl = $('wfHeard');

  /* ---- the colour, and the scatter of a power estimate ------------------------------------------------------- */
  const LUT = new Uint8ClampedArray(256 * 3);
  {
    const stops = [[0, 7, 16, 38], [0.3, 29, 63, 143], [0.55, 43, 179, 201], [0.8, 242, 227, 92], [1, 255, 255, 255]];
    for (let i = 0; i < 256; i++) {
      const v = i / 255; let j = 0; while (j < stops.length - 2 && v > stops[j + 1][0]) j++;
      const a = stops[j], b = stops[j + 1], k = (v - a[0]) / (b[0] - a[0]);
      for (let c = 0; c < 3; c++) LUT[i * 3 + c] = a[c + 1] + (b[c + 1] - a[c + 1]) * k;
    }
  }
  /* a page-only hash (no battle dice): the same frame for the same moment */
  const h32 = (a        , b        )         => { let x = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); x = Math.imul(x ^ (x >>> 13), 1274126177); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
  /* K looks of an exponentially scattered power, averaged: a gamma variate of mean 1 */
  const SCATTER = new Float32Array(4096);
  for (let i = 0; i < SCATTER.length; i++) { let s = 0; for (let k = 0; k < LOOKS; k++) s -= Math.log(Math.max(1e-9, h32(i * 7 + k, 99991))); SCATTER[i] = s / LOOKS; }

  /* ---- what is shown ----------------------------------------------------------------------------------------- */
  const st      = { sim: null, uid: null, key: null, dial: {}                          , ref: null, t: null, row: 0, heard: [], floor: null, at: -Infinity, rx: null, last: null };
  let folded = false;
  try { folded = localStorage.getItem(FOLD_KEY) === '1'; } catch (e) { /* no storage: open */ }
  panel.classList.toggle('wf-folded', folded);
  $('wfFold').onclick = () => { folded = !folded; panel.classList.toggle('wf-folded', folded); $('wfFold').textContent = folded ? '▸' : '▾'; try { localStorage.setItem(FOLD_KEY, folded ? '1' : '0'); } catch (e) { /* kept for this page */ } };
  $('wfFold').textContent = folded ? '▸' : '▾';

  function selectedMan()      {
    if (typeof sim === 'undefined' || !sim || typeof selected === 'undefined') return null;
    for (const id of selected         ) { const u = sim.unitById ? sim.unitById(id) : null; if (u && u.alive) return u; }
    return null;
  }
  const fmtF = (f        )         => f >= 30 ? f.toFixed(3) + ' MHz' : (f * 1000).toFixed(f >= 10 ? 1 : 2) + ' kHz';
  const fmtSpan = (hz        )         => hz >= 1e6 ? (hz / 1e6).toFixed(hz >= 1e7 ? 0 : 1) + ' MHz' : (hz / 1000).toFixed(hz >= 1e4 ? 0 : 1) + ' kHz';
  const WORDS = ['', 'unreadable', 'now and then', 'with difficulty', 'readable', 'loud and clear'];
  function stepOf(rx     )         { return rx.band[1] <= 30.001 ? 0.001 : rx.bw >= 1e5 ? 1 : 0.025; }
  function planOf(row     )           {
    const fs           = [];
    const add = (p                          ) => { for (const q of p || []) if (!fs.includes(q.f)) fs.push(q.f); };
    add(row.plan); if (row.plans) for (const k in row.plans) add(row.plans[k]);
    return fs.sort((a, b) => a - b);
  }

  function rebuildSets(rxs       )       {
    const key = rxs.map((r) => r.key).join(',');
    if (setSel.dataset.keys === key) return;
    setSel.dataset.keys = key; setSel.replaceChildren();
    for (const r of rxs) { const o = document.createElement('option'); o.value = r.key; o.textContent = r.name; setSel.append(o); }
    setSel.value = st.key;
  }
  function rebuildPlan(row     )       {
    if (planSel.dataset.key === row.key) return;
    planSel.dataset.key = row.key; planSel.replaceChildren();
    const a = document.createElement('option'); a.value = 'auto'; a.textContent = 'his choice'; planSel.append(a);
    /* (a dial moved by hand off his plan: shown, so that his choice is a change to go back to) */
    const h = document.createElement('option'); h.value = 'tuned'; h.textContent = 'tuned by hand'; planSel.append(h);
    for (const f of planOf(row)) { const o = document.createElement('option'); o.value = String(f); o.textContent = fmtF(f); planSel.append(o); }
  }
  /* what the plan's list shows: his choice, a frequency of his plan, or a dial tuned by hand */
  function planShown(row     )         { const f = st.dial[st.key]; return f == null ? 'auto' : planOf(row).includes(f) ? String(f) : 'tuned'; }
  setSel.onchange = () => { st.key = setSel.value; st.ref = null; st.at = -Infinity; };
  planSel.onchange = () => { if (planSel.value === 'tuned') return; if (planSel.value === 'auto') delete st.dial[st.key]; else st.dial[st.key] = Number(planSel.value); st.ref = null; st.at = -Infinity; };
  const tune = (dir        ) => { if (!st.rx) return; const f = (st.dial[st.key] ?? st.f) + dir * stepOf(st.rx); st.dial[st.key] = Math.round(f * 1e6) / 1e6; st.at = -Infinity; };
  $('wfDown').onclick = () => tune(-1); $('wfUp').onclick = () => tune(1);
  $('wfRef').onclick = () => { st.ref = null; st.at = -Infinity; };

  /* ---- a row of the waterfall ------------------------------------------------------------------------------ */
  const pw = new Float64Array(BINS), img = ctx.createImageData(BINS, 1);
  /* the share of [t0, t1) inside a flash's crash, the flashes of each world minute at the model's rate */
  function crashShare(F     , tw0        , tw1        )         {
    if (!F || !F.storm || !(F.rate > 0)) return 0;
    let s = 0;
    const seed = Math.round(((F.lat || 0) * 100 + 9000) * 36001 + (F.lon || 0) * 100);
    for (let m = Math.floor((tw0 - CRASH) / 60); m <= Math.floor(tw1 / 60); m++) {
      const n = Math.floor(F.rate) + (h32(m, seed) < F.rate - Math.floor(F.rate) ? 1 : 0);
      for (let j = 0; j < n; j++) { const at = m * 60 + h32(m * 31 + j, seed + 17) * 60, x = Math.max(tw0, at), y = Math.min(tw1, at + CRASH); if (y > x) s += y - x; }
    }
    return s / (tw1 - tw0);
  }
  /* spread p (mW) evenly over [a, b] Hz from the dial */
  function addBand(a        , b        , p        , rbw        , span        )       {
    if (!(p > 0)) return;
    if (b - a < rbw * 0.5) { const m = (a + b) / 2, i = Math.floor((m + span) / rbw); if (i >= 0 && i < BINS) pw[i] += p; return; }
    const i0 = Math.max(0, Math.floor((a + span) / rbw)), i1 = Math.min(BINS - 1, Math.floor((b + span) / rbw)), per = p / (b - a);
    for (let i = i0; i <= i1; i++) { const lo = -span + i * rbw, x = Math.max(a, lo), y = Math.min(b, lo + rbw); if (y > x) pw[i] += per * (y - x); }
  }
  function rowAt(t0        , t1        , f0        , span        , w0               )       {
    const SP = SPC(), F = st.floor, rbw = 2 * span / BINS, row = st.row++;
    const quiet = Math.pow(10, (F.nq0 + 10 * Math.log10(rbw)) / 10), stormMean = Math.max(0, Math.pow(10, (F.n0 + 10 * Math.log10(rbw)) / 10) - quiet);
    const crash = w0 != null && stormMean > 0 ? crashShare(F, w0 + t0, w0 + t1) : 0;
    const storm = crash > 0 ? stormMean * 60 / (F.rate * CRASH) * crash : 0;
    for (let i = 0; i < BINS; i++) pw[i] = quiet * SCATTER[Math.floor(h32(row, i) * 4096)] + storm;
    for (const h of st.heard) {
      const env = SP.envelope(h.e, t0, t1, w0 != null ? w0 + t0 : undefined);
      if (!(env.on > 0)) continue;
      const P = Math.pow(10, h.signal / 10) * h.duty, off = (h.f - f0) * 1e6;
      if (h.mode === 'ssb') {
        /* (an amateur set's voice under 10 MHz is on the lower sideband, but for 60 m's, by the band plans; the services'
           and the sea's on the upper) */
        const w = 2400 * Math.max(0.2, env.hi), lsb = !!(h.e.row && h.e.row.modes) && h.f < 10 && !(h.f > 5.25 && h.f < 5.45);
        if (lsb) addBand(off - 300 - w, off - 300, P * env.level, rbw, span); else addBand(off + 300, off + 300 + w, P * env.level, rbw, span);
      }
      else if (h.mode === 'am') { addBand(off - 15, off + 15, P * 0.67 * env.on, rbw, span); const w = 300 + 2700 * Math.max(0.2, env.hi); addBand(off - w, off - 300, P * 0.165 * env.level, rbw, span); addBand(off + 300, off + w, P * 0.165 * env.level, rbw, span); }
      else if (h.mode === 'fm') { const dev = (h.bw / 2) * Math.min(1, env.level * 1.2); addBand(off - 15 - dev, off + 15 + dev, P * env.on, rbw, span); }
      else if (h.mode === 'cw') addBand(off - 15, off + 15, P * env.on, rbw, span);
      else if (h.mode === 'ft8') addBand(off, off + SP.model.ft8.width, P * env.on, rbw, span);
      else addBand(off - h.occ / 2, off + h.occ / 2, P * env.on, rbw, span);
    }
    const d = img.data;
    for (let i = 0; i < BINS; i++) {
      const v = Math.max(0, Math.min(255, Math.round((10 * Math.log10(pw[i]) - st.ref) / RANGE * 255)));
      d[i * 4] = LUT[v * 3]; d[i * 4 + 1] = LUT[v * 3 + 1]; d[i * 4 + 2] = LUT[v * 3 + 2]; d[i * 4 + 3] = 255;
    }
    st.last = pw.slice();
  }
  /* the newest row as a trace across the strip, and the floor's level */
  function strip()       {
    ctx.fillStyle = '#0b1830'; ctx.fillRect(0, 0, BINS, STRIP);
    if (!st.last) return;
    const y = (db        ) => STRIP - 2 - Math.max(0, Math.min(1, (db - st.ref) / RANGE)) * (STRIP - 4);
    const fl = y(st.floor.nq0 + 10 * Math.log10(2 * st.span / BINS));
    ctx.strokeStyle = '#3d5f86'; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(0, fl); ctx.lineTo(BINS, fl); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = '#9fe6f0'; ctx.beginPath();
    for (let i = 0; i < BINS; i++) { const yy = y(10 * Math.log10(st.last[i])); if (i) ctx.lineTo(i + 0.5, yy); else ctx.moveTo(0.5, yy); }
    ctx.stroke();
    /* (the dial's mark kept inside the strip: a pixel on the waterfall's first row would be carried down it) */
    ctx.strokeStyle = '#d8c26a66'; ctx.beginPath(); ctx.moveTo(BINS / 2 + 0.5, 0); ctx.lineTo(BINS / 2 + 0.5, STRIP - 2); ctx.stroke();
  }

  function words(F     , rx     )         {
    const parts = [F.n0.toFixed(1) + ' dBm/Hz', (F.N).toFixed(0) + ' dBm in ' + fmtSpan(rx.bw)];
    if (F.storm) parts.push('a storm near, ' + (F.rate >= 1 ? F.rate.toFixed(1) + ' flashes a minute' : Math.max(1, Math.round(F.rate * 60)) + ' an hour'));
    return 'floor ' + parts.join(' · ') + '<br>' + String(F.why || '').replace(/^noise [^,]*, /, '');
  }
  function listHeard()       {
    const H = st.heard.filter((h     ) => h.mode !== 'jam' || h.snr > -10).slice(0, 6);
    heardEl.innerHTML = H.length ? H.map((h     ) => '<div class="' + (h.team != null && st.team != null && h.team !== st.team ? 'red' : '') + '">' + fmtF(h.f) + ' ' + h.mode.toUpperCase() + ' · ' + h.what +
      ' · ' + (h.snr >= 0 ? '+' : '') + h.snr.toFixed(0) + ' dB' + (h.jam != null ? ' (jammed: ' + h.sinr.toFixed(0) + ')' : '') + (h.mode === 'jam' ? '' : ' · ' + WORDS[h.readable]) + (h.duty < 1 ? ' · hops through ' + (h.duty * 100).toFixed(2) + '%' : '') + '</div>').join('')
      : '<div>nothing on the air here</div>';
  }

  /* ---- the tick: a row for each slice of battle time, the air looked at again every half second ---------------------------- */
  function tick()       {
    const SP = SPC();
    if (panel.classList.contains('ui-dismissed')) return;
    const u = SP ? selectedMan() : null, rxs = u ? SP.receivers(sim, u) : [];
    if (!u || !rxs.length) { panel.classList.add('hidden'); st.uid = null; return; }
    panel.classList.remove('hidden');
    if (st.sim !== sim || st.uid !== u.id) {
      st.sim = sim; st.uid = u.id; st.ref = null; st.t = null; st.at = -Infinity; st.team = u.team;
      /* (his VHF set first, where the net's traffic is: no net of the battle works on HF yet, so its set is his to pick) */
      const pick = rxs.find((r     ) => r.net === 'vhf') || rxs.find((r     ) => r.net === 'hf') || rxs[0];
      st.key = pick.key;
    }
    if (!rxs.some((r     ) => r.key === st.key)) st.key = rxs[0].key;
    rebuildSets(rxs);
    if (setSel.value !== st.key) setSel.value = st.key;
    const RD = (window       ).CinderSim.Simulation.radio, rx = rxs.find((r     ) => r.key === st.key), row = RD.set(rx.key);
    st.rx = rx; rebuildPlan(row);
    const shown = planShown(row); if (planSel.value !== shown) planSel.value = shown;
    const now = sim.time || 0, person = sim.ensurePerson ? sim.ensurePerson(u) : null;
    const f0 = st.dial[st.key] ?? SP.dial(sim, u, st.key, now), span = rx.span;
    if (st.f !== f0) st.ref = null;
    st.f = f0; st.span = span;
    title.textContent = 'RECEIVER · ' + rx.name + ' · ' + fmtF(f0) + ' · ' + (person ? person.name : (sim.callsign ? sim.callsign(u) : 'man ' + u.id));
    dialEl.textContent = fmtF(f0);
    if (folded) { st.t = null; return; }
    const A = sim.atlas, w0 = A && A.when && typeof A.when.t === 'number' && A.where ? A.when.t : null;
    if (now - st.at >= 0.5 || now < st.at) {
      st.at = now;
      st.floor = SP.floor(sim, u, f0, now, { set: st.key });
      if (st.floor) { st.floor.lat = A && A.where ? A.where.lat : 0; st.floor.lon = A && A.where ? A.where.lon : 0; }
      st.heard = SP.heard(sim, u, f0, span, now, { set: st.key });
      if (st.floor) floorEl.innerHTML = words(st.floor, rx);
      listHeard();
      (panel.querySelector('#wfLo')       ).textContent = '−' + fmtSpan(span);
      (panel.querySelector('#wfMid')       ).textContent = fmtF(f0);
      (panel.querySelector('#wfHi')       ).textContent = '+' + fmtSpan(span);
    }
    if (!st.floor) { st.t = now; return; }
    if (st.ref == null || st.t == null) { st.ref = st.floor.nq0 + 10 * Math.log10(2 * span / BINS) - 6; ctx.fillStyle = '#071026'; ctx.fillRect(0, STRIP, BINS, FALL); st.t = now; }
    /* (rows of a tenth of a second of battle time, at most eight a tick: faster, each row holds more) */
    const since = now - (st.t ?? now);
    if (!(since > 0)) return;
    const n = Math.min(8, Math.max(1, Math.floor(since / 0.1))), dt = since / n;
    ctx.drawImage(canvas, 0, STRIP, BINS, FALL - n, 0, STRIP + n, BINS, FALL - n);
    for (let k = 0; k < n; k++) {
      const a = st.t + (n - 1 - k) * dt;
      rowAt(a, a + dt, f0, span, w0);
      ctx.putImageData(img, 0, STRIP + k);
    }
    st.t = now;
    strip();
  }
  setInterval(tick, 100);
  if ((window       ).CinderPanels) (window       ).CinderPanels.register({ id: 'waterfall', el: panel, label: 'Waterfall (receiver)' });
})();
