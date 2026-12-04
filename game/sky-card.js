/* GENERATED from src/sky-card.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* sky-card.ts (The constellation 7.160): the sky over the battle, on a card that opens with F7 wherever the battle has a
   place on the planet (the atlas gives every battle one).

   What is on it is the battle's own sky (satellites.ts space.sky): every GPS satellite above the horizon over the
   battle's place, where it stands (north up, the zenith in the middle, the rings 30 and 60 degrees up, the dashed ring 10
   degrees), the path it flies over the hour either side, and the strength of its signal at an antenna on a pole at the
   battle's middle (C/N0 at the antenna, through the battle's own hills, walls and leaves): dark green 45 dB-Hz and over,
   olive 35 to 45, amber under 35, grey where a receiver could not keep it (under 28). A spare (its code passed to a new
   satellite) is a hollow ring: it is up there and silent. Below the plot, each satellite's numbers: its block, elevation
   and azimuth, C/N0, and the delays its signal took on the way down, through the ionosphere's electrons and through the
   air. Opening the card asks the battle for its sky; shutting it stops the asking. Nothing here touches the battle. */
(function (root     ) {
  'use strict';
  if (typeof document === 'undefined') return;
  const RAD = Math.PI / 180;
  const g = (name        )      => { try { return (0, eval)('typeof ' + name + "==='undefined'?undefined:" + name); } catch (e) { return undefined; } };
  const css = `
#skyCard{position:fixed;top:64px;right:12px;z-index:1000;width:300px;max-height:calc(100vh - 140px);overflow:auto;
 background:var(--ui-panel-solid,#f7f9f6);color:var(--ui-ink,#2f3f45);border:1px solid var(--ui-line,#c3cfc8);
 border-radius:var(--ui-radius,4px);box-shadow:var(--ui-shadow,0 6px 22px #2c3a3d1f);font:11px/1.45 var(--ui-font,system-ui);padding:8px 10px}
#skyCard[hidden]{display:none}
#skyCard h4{margin:2px 0 3px;font-size:9px;letter-spacing:.12em;color:var(--ui-blue,#3c7fa0);font-weight:700}
#skyCard .k{color:#6c7b80}
#skyCard canvas{display:block;margin:4px auto;width:280px;height:280px}
#skyCard table{width:100%;border-collapse:collapse;font:10px var(--ui-mono,monospace)}
#skyCard td,#skyCard th{padding:1px 3px;text-align:right}#skyCard th{color:#6c7b80;font-weight:600}
#skyCard td:first-child,#skyCard th:first-child{text-align:left}
#skyCard tr.spare td{color:#9aa4a6}
#skyCard .tools{display:flex;justify-content:flex-end;margin-top:6px}
#skyCard .sb{font:600 9px var(--ui-font,system-ui);letter-spacing:.08em;border:1px solid var(--ui-line,#c3cfc8);background:none;color:inherit;padding:2px 7px;border-radius:3px;cursor:pointer}`;
  let card                     = null, timer      = null, tracks      = null;

  function build()              {
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    const el = document.createElement('div');
    el.id = 'skyCard'; el.hidden = true;
    el.innerHTML = '<h4>SKY · GPS</h4><div id="skyHead" class="k"></div><canvas id="skyPlot" width="560" height="560"></canvas><div id="skySum"></div><div id="skyRows"></div>' +
      '<div class="tools"><button class="sb" data-a="shut" title="Close (F7)">CLOSE</button></div>';
    el.addEventListener('pointerdown', (e) => e.stopPropagation());
    el.addEventListener('click', (e) => { if ((e.target               ).closest('button')?.getAttribute('data-a') === 'shut') toggle(false); });
    document.body.appendChild(el);
    return el;
  }
  const colour = (r     )         => r.status !== 'healthy' && r.status !== 'testing' ? '#9aa4a6' : !(r.cn0 >= 28) ? '#9aa4a6' : r.cn0 >= 45 ? '#2f7d4f' : r.cn0 >= 35 ? '#7d8f2f' : '#c08a2c';
  /* the hour either side of each satellite's path, worked once a world minute */
  function pathsFor(P     , t        )      {
    const Sa = root.CinderSats, key = Math.floor(t / 60);
    if (tracks && tracks.key === key && tracks.lat === P.lat) return tracks.by;
    const by                             = {};
    for (let k = -6; k <= 6; k++) {
      for (const r of Sa.skyAt({ lat: P.lat, lon: P.lon, h: P.elev }, t + k * 600, { mask: -5 * RAD })) (by[r.sat.index] || (by[r.sat.index] = [])).push([r.el, r.az]);
    }
    tracks = { key, lat: P.lat, by };
    return by;
  }
  function draw()       {
    if (!card) return;
    const sim = g('sim'), Sa = root.CinderSats, O = root.CinderOrbits;
    const head = card.querySelector('#skyHead')               , sum = card.querySelector('#skySum')               , rowsEl = card.querySelector('#skyRows')               ;
    const cv = card.querySelector('#skyPlot')                     , c = cv.getContext('2d')                            ;
    if (!sim || !Sa) { head.textContent = 'No battle.'; return; }
    Sa.want(sim, true);
    const K = Sa.sky(sim);
    if (!K.place) { head.textContent = sim.atlas ? 'Reading the sky...' : 'This battle has no place on the planet: no sky to read.'; c.clearRect(0, 0, 560, 560); rowsEl.innerHTML = ''; sum.textContent = ''; return; }
    const P = K.place, t = K.t, gp = O.gps(t);
    head.textContent = Math.abs(P.lat).toFixed(2) + (P.lat >= 0 ? ' N ' : ' S ') + Math.abs(P.lon).toFixed(2) + (P.lon >= 0 ? ' E' : ' W') + ' · GPS week ' + gp.week + ', ' + Math.floor(gp.tow) + ' s into it';
    /* the plot: radius by the angle from the zenith */
    const W = 560, cx = W / 2, cy = W / 2, R0 = 250, rad = (el        )         => R0 * (90 - el / RAD) / 90;
    const at = (el        , az        )           => [cx + rad(el) * Math.sin(az), cy - rad(el) * Math.cos(az)];
    c.clearRect(0, 0, W, W);
    c.fillStyle = '#eef2ee'; c.beginPath(); c.arc(cx, cy, R0, 0, 2 * Math.PI); c.fill();
    c.strokeStyle = '#b9c6bf'; c.lineWidth = 1.5;
    for (const e of [0, 30, 60]) { c.beginPath(); c.arc(cx, cy, rad(e * RAD), 0, 2 * Math.PI); c.stroke(); }
    c.setLineDash([6, 6]); c.beginPath(); c.arc(cx, cy, rad(10 * RAD), 0, 2 * Math.PI); c.stroke(); c.setLineDash([]);
    c.beginPath(); c.moveTo(cx - R0, cy); c.lineTo(cx + R0, cy); c.moveTo(cx, cy - R0); c.lineTo(cx, cy + R0); c.stroke();
    c.fillStyle = '#6c7b80'; c.font = '600 20px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('N', cx, cy - R0 + 16); c.fillText('S', cx, cy + R0 - 16); c.fillText('E', cx + R0 - 16, cy); c.fillText('W', cx - R0 + 16, cy);
    /* the paths over the hour either side, faint */
    const paths = pathsFor(P, t);
    c.lineWidth = 2;
    for (const r of K.rows) {
      const pts = paths[r.sat.index]; if (!pts) continue;
      c.strokeStyle = 'rgba(60,127,160,.28)'; c.beginPath(); let first = true;
      for (const p of pts) { if (p[0] < 0) { first = true; continue; } const q = at(p[0], p[1]); if (first) c.moveTo(q[0], q[1]); else c.lineTo(q[0], q[1]); first = false; }
      c.stroke();
    }
    /* the satellites */
    c.font = '600 18px system-ui'; c.textAlign = 'left';
    for (const r of K.rows) {
      if (r.el < 0) continue;
      const q = at(r.el, r.az), col = colour(r), silent = r.status === 'spare';
      c.beginPath(); c.arc(q[0], q[1], 11, 0, 2 * Math.PI);
      if (silent) { c.strokeStyle = col; c.lineWidth = 2.5; c.stroke(); } else { c.fillStyle = col; c.fill(); }
      c.fillStyle = silent ? '#9aa4a6' : '#2f3f45'; c.fillText(r.id, q[0] + 14, q[1] - 10);
    }
    const up = K.rows.filter((r     ) => r.el > 0 && (r.status === 'healthy')), kept = up.filter((r     ) => r.cn0 >= 28), high = up.filter((r     ) => r.el > 10 * RAD);
    sum.innerHTML = '<b>' + up.length + '</b> healthy satellites up, <b>' + high.length + '</b> above 10 degrees; <b>' + kept.length + '</b> strong enough to track (28 dB-Hz) at the battle\'s middle';
    let h = '<table><tr><th>sat</th><th>block</th><th>el</th><th>az</th><th>C/N0</th><th>iono m</th><th>air m</th></tr>';
    for (const r of K.rows) {
      if (r.el < 0) continue;
      h += '<tr class="' + (r.status === 'spare' ? 'spare' : '') + '" title="' + r.sat.name + ', slot ' + r.sat.slot + (r.status !== 'healthy' ? ', ' + r.status : '') + '"><td>' + r.id + '</td><td>' + r.sat.block + '</td><td>' + (r.el / RAD).toFixed(0) + '</td><td>' + (r.az / RAD).toFixed(0) + '</td><td style="color:' + colour(r) + '">' +
        (Number.isFinite(r.cn0) ? r.cn0.toFixed(1) : '-') + '</td><td>' + (r.iono != null ? r.iono.toFixed(1) : '') + '</td><td>' + (r.tropo != null ? r.tropo.toFixed(1) : '') + '</td></tr>';
    }
    rowsEl.innerHTML = h + '</table>';
  }
  function toggle(open          )       {
    if (!card) card = build();
    const wantIt = open === undefined ? card.hidden === true : open;
    card.hidden = !wantIt;
    const sim = g('sim'), Sa = root.CinderSats;
    if (sim && Sa) Sa.want(sim, wantIt);
    if (wantIt) { draw(); if (!timer) timer = setInterval(draw, 1000); }
    else if (timer) { clearInterval(timer); timer = null; }
  }
  root.addEventListener('keydown', (e               ) => {
    if (e.code !== 'F7' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const tg = e.target               ; if (tg && /INPUT|TEXTAREA|SELECT/.test(tg.tagName)) return;
    e.preventDefault(); toggle();
  });
  root.CinderSkyCard = { toggle, draw, open: ()          => !!(card && !card.hidden) };
})(typeof globalThis !== 'undefined' ? globalThis : this);
