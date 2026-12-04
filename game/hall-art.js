/* GENERATED from src/hall-art.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* hall-art.ts (The keep 7.15): the pictures on the headquarters' walls.

   places.js hangs them (decor 'painting': where, which way it faces, its size, the height of its lower edge, which
   picture) and places-fx.js draws their frames; this paints each picture once, on a canvas of its own, packs them into
   one texture and draws each as a quad just proud of its frame, lit by its room: a room's lights when they are on
   (power.js, the place's own model), and the day through the windows, dimmer indoors.

     THE VIR            the river from the atlas's own sheet (atlas.ts), its heights hill-shaded in sepia, the river as
                        wide as its flow, the towns by their size: a map a headquarters would keep (operations room)
     ROLL OF HONOUR     the company's dead by name, from the campaign's roster (places.js baseProps), gold on oak
                        (entrance hall)
     COAL SHIPS OVER THE MOUTH   the age of steam: the long airships of the Vir's past at dusk over the estuary
     THE FOUNDER        a portrait, dark, in a high collar
     THE VIR AT MORNING the valley in mist
     THE STEAM KITE     a bat-winged steam machine over the fields, its plume, the people looking up
     THE GOVERNOR       a draughtsman's sheet of Watt's fly-ball governor, with its law: h = g / omega^2
     THE WINTER LINE    a trench across the snow and its sentry
     THE ENGINE         a sheet of a compound steam engine's cylinder in section, with Rankine's work

   Painted from a seed of its own, so a picture is the same every time the base is opened. Page only: nothing here is
   in any battle. */
(function (root     ) {
  'use strict';
  if (typeof document === 'undefined') return;
  const GL = root.CinderGL;
  if (!GL || !GL.scene || !GL.internal) return;

  const PX = 300;                 // pixels a metre of canvas
  const AW = 2048, AH = 2048;

  /* a small deterministic random, so a picture is the same each time */
  const rng = (seed        ) => { let s = seed >>> 0 || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
  const hash = (t        ) => { let n = 2166136261; for (let i = 0; i < t.length; i++) n = Math.imul(n ^ t.charCodeAt(i), 16777619); return n >>> 0; };

  /* brush strokes over a region: short dabs of nearby colours, so a flat fill reads as paint */
  function dabs(x                          , r              , x0        , y0        , w        , h        , cols          , n        , len        , a = 0.35)       {
    x.save(); x.globalAlpha = a; x.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const px = x0 + r() * w, py = y0 + r() * h, ang = (r() - 0.5) * 0.8;
      x.strokeStyle = cols[Math.floor(r() * cols.length)]; x.lineWidth = 1 + r() * len * 0.25;
      x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(ang) * len * (0.5 + r()), py + Math.sin(ang) * len * 0.3); x.stroke();
    }
    x.restore();
  }
  const sky = (x                          , w        , h        , stops          ) => { const g = x.createLinearGradient(0, 0, 0, h); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); x.fillStyle = g; x.fillRect(0, 0, w, h); };

  /* the coal ship in paint: a long hull, its gondola and funnel's smoke */
  function ship(x                          , cx        , cy        , L        , hull        , dark        , smoke        , r              )       {
    x.fillStyle = hull; x.beginPath(); x.ellipse(cx, cy, L / 2, L * 0.11, 0, 0, 6.2832); x.fill();
    x.strokeStyle = dark; x.lineWidth = Math.max(1, L * 0.006);
    for (let i = 1; i < 8; i++) { const t = -0.5 + i / 8, yy = L * 0.11 * Math.sqrt(1 - 4 * t * t); x.beginPath(); x.moveTo(cx + t * L, cy - yy); x.lineTo(cx + t * L, cy + yy); x.stroke(); }
    x.fillStyle = dark;
    x.beginPath(); x.moveTo(cx - L * 0.5, cy); x.lineTo(cx - L * 0.6, cy - L * 0.1); x.lineTo(cx - L * 0.4, cy); x.fill();
    x.beginPath(); x.moveTo(cx - L * 0.5, cy); x.lineTo(cx - L * 0.6, cy + L * 0.08); x.lineTo(cx - L * 0.4, cy); x.fill();
    x.fillRect(cx - L * 0.12, cy + L * 0.13, L * 0.24, L * 0.045);
    x.fillRect(cx + L * 0.02, cy + L * 0.06, L * 0.02, L * 0.08);
    x.save(); x.globalAlpha = 0.5; x.fillStyle = smoke;
    for (let i = 0; i < 14; i++) { const t = i / 13; x.beginPath(); x.arc(cx + L * 0.03 - t * L * 0.7, cy + L * 0.04 - t * L * 0.1 + (r() - 0.5) * L * 0.03, L * (0.02 + t * 0.05), 0, 6.2832); x.fill(); }
    x.restore();
  }

  const PAINT                                                                                                           = {
    coalships(x, w, h, r) {
      sky(x, w, h * 0.62, ['#4b3a5e', '#a65a5a', '#e39a5b', '#f2c879']);
      dabs(x, r, 0, 0, w, h * 0.6, ['#f0b56a', '#c96f5a', '#8a5a7a', '#f6d28c'], 900, w * 0.05);
      x.fillStyle = '#3d3346'; x.beginPath(); x.moveTo(0, h * 0.6); for (let i = 0; i <= 12; i++) x.lineTo(i / 12 * w, h * (0.55 + 0.05 * Math.sin(i * 1.7))); x.lineTo(w, h * 0.62); x.lineTo(0, h * 0.62); x.fill();
      const g = x.createLinearGradient(0, h * 0.62, 0, h); g.addColorStop(0, '#d98a52'); g.addColorStop(1, '#2d2a3c'); x.fillStyle = g; x.fillRect(0, h * 0.62, w, h * 0.38);
      dabs(x, r, 0, h * 0.62, w, h * 0.38, ['#f0b060', '#5a4a60', '#a0605a', '#2a2838'], 700, w * 0.06, 0.4);
      ship(x, w * 0.36, h * 0.28, w * 0.42, '#3a3040', '#1e1a24', '#6a5a6a', r);
      ship(x, w * 0.74, h * 0.4, w * 0.22, '#4a3e4c', '#2a2430', '#7a6a72', r);
      for (const [px, s] of [[0.2, 1], [0.55, 0.7], [0.85, 0.5]]) { x.fillStyle = '#1e1a22'; x.beginPath(); x.moveTo(w * px, h * 0.78); x.lineTo(w * (px + 0.02 * s), h * (0.78 - 0.1 * s)); x.lineTo(w * (px + 0.03 * s), h * 0.78); x.fill(); x.fillRect(w * (px - 0.02 * s), h * 0.78, w * 0.06 * s, h * 0.012); }
    },
    vir(x, w, h, r) {
      sky(x, w, h * 0.5, ['#a9b9c4', '#dfe3dc', '#f1eadb']);
      dabs(x, r, 0, 0, w, h * 0.5, ['#e8e2d2', '#c8d0d0', '#f4eee0'], 500, w * 0.06, 0.3);
      for (const [y0, c] of [[0.38, '#9aa79a'], [0.46, '#7f9180'], [0.55, '#5f7a5c']]                      ) {
        x.fillStyle = c; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 16; i++) x.lineTo(i / 16 * w, h * (y0 + 0.05 * Math.sin(i * 0.9 + y0 * 20))); x.lineTo(w, h); x.fill();
      }
      x.fillStyle = '#5d7553'; x.fillRect(0, h * 0.62, w, h * 0.38);
      dabs(x, r, 0, h * 0.6, w, h * 0.4, ['#6f8a5c', '#4f6a48', '#8a9a64', '#a8a070'], 1200, w * 0.04, 0.45);
      /* the river, wide at the front, meandering to the hills */
      x.fillStyle = '#c9d4d6'; x.beginPath(); x.moveTo(w * 0.45, h * 0.6);
      x.bezierCurveTo(w * 0.7, h * 0.66, w * 0.15, h * 0.76, w * 0.42, h * 0.84); x.bezierCurveTo(w * 0.6, h * 0.9, w * 0.3, h * 0.96, w * 0.25, h);
      x.lineTo(w * 0.55, h); x.bezierCurveTo(w * 0.62, h * 0.95, w * 0.82, h * 0.88, w * 0.5, h * 0.83); x.bezierCurveTo(w * 0.32, h * 0.77, w * 0.75, h * 0.66, w * 0.47, h * 0.6); x.fill();
      x.save(); x.globalAlpha = 0.45; x.fillStyle = '#f5f2ea'; for (let i = 0; i < 5; i++) x.fillRect(0, h * (0.5 + i * 0.03), w, h * 0.015); x.restore();
      for (let i = 0; i < 9; i++) { const bx = w * (0.05 + r() * 0.3) + (i % 2 ? w * 0.6 : 0), by = h * (0.7 + r() * 0.22); x.strokeStyle = '#efece4'; x.lineWidth = w * 0.005; x.beginPath(); x.moveTo(bx, by); x.lineTo(bx + (r() - 0.5) * 6, by - h * 0.25); x.stroke(); x.fillStyle = 'rgba(160,170,90,.55)'; x.beginPath(); x.arc(bx, by - h * 0.25, w * 0.025, 0, 6.2832); x.fill(); }
    },
    kite(x, w, h, r) {
      sky(x, w, h * 0.7, ['#7d9ab5', '#b9c9d2', '#e7e0cc']);
      dabs(x, r, 0, 0, w, h * 0.7, ['#cfd8dc', '#a8bccb', '#f0ead8'], 600, w * 0.05, 0.3);
      x.fillStyle = '#9a9a5c'; x.fillRect(0, h * 0.7, w, h * 0.3);
      for (let i = 0; i < 7; i++) { x.fillStyle = i % 2 ? '#b0a565' : '#8f9a52'; x.beginPath(); x.moveTo(0, h * (0.72 + i * 0.04)); x.lineTo(w, h * (0.7 + i * 0.045)); x.lineTo(w, h * (0.74 + i * 0.045)); x.lineTo(0, h * (0.76 + i * 0.04)); x.fill(); }
      /* the machine: two bat wings ribbed in bamboo, a boiler and a four-blade airscrew, its plume of steam */
      const cx = w * 0.48, cy = h * 0.34, S = w * 0.28;
      x.fillStyle = '#5a4632';
      for (const s of [-1, 1]) {
        x.beginPath(); x.moveTo(cx, cy); x.quadraticCurveTo(cx + s * S * 0.6, cy - S * 0.35, cx + s * S * 1.1, cy - S * 0.05);
        for (let k = 0; k < 4; k++) x.quadraticCurveTo(cx + s * S * (1 - k * 0.22), cy + S * 0.05, cx + s * S * (0.88 - k * 0.22), cy + S * 0.12);
        x.closePath(); x.fill();
        x.strokeStyle = '#2e2418'; x.lineWidth = 1.5; for (let k = 0; k < 5; k++) { x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + s * S * (0.3 + k * 0.18), cy + S * 0.11 - k * S * 0.03); x.stroke(); }
      }
      x.fillStyle = '#2b2620'; x.fillRect(cx - S * 0.08, cy - S * 0.02, S * 0.16, S * 0.09);
      x.fillStyle = '#7a5a30'; x.beginPath(); x.arc(cx + S * 0.1, cy + S * 0.03, S * 0.03, 0, 6.2832); x.fill();
      x.save(); x.globalAlpha = 0.55; x.fillStyle = '#ffffff';
      for (let i = 0; i < 18; i++) { const t = i / 17; x.beginPath(); x.arc(cx - S * 0.05 - t * S * 1.1, cy - S * 0.03 - t * S * 0.25 + (r() - 0.5) * S * 0.06, S * (0.03 + t * 0.09), 0, 6.2832); x.fill(); }
      x.restore();
      for (let i = 0; i < 6; i++) { const px = w * (0.12 + i * 0.06 + r() * 0.03), py = h * 0.86; x.fillStyle = '#3a2e22'; x.fillRect(px, py - h * 0.05, w * 0.008, h * 0.05); x.beginPath(); x.arc(px + w * 0.004, py - h * 0.058, w * 0.006, 0, 6.2832); x.fill(); x.strokeStyle = '#3a2e22'; x.beginPath(); x.moveTo(px + w * 0.004, py - h * 0.045); x.lineTo(px + w * 0.016, py - h * 0.075); x.stroke(); }
    },
    founder(x, w, h, r) {
      sky(x, w, h, ['#2a2219', '#15110c']);
      dabs(x, r, 0, 0, w, h, ['#33291d', '#1d1810', '#3d3223'], 800, w * 0.08, 0.5);
      const cx = w * 0.5;
      x.fillStyle = '#121212'; x.beginPath(); x.moveTo(cx - w * 0.42, h); x.quadraticCurveTo(cx - w * 0.35, h * 0.62, cx, h * 0.58); x.quadraticCurveTo(cx + w * 0.35, h * 0.62, cx + w * 0.42, h); x.fill();
      x.fillStyle = '#e8e0cc'; x.beginPath(); x.moveTo(cx - w * 0.09, h * 0.6); x.lineTo(cx, h * 0.72); x.lineTo(cx + w * 0.09, h * 0.6); x.fill();
      const fg = x.createRadialGradient(cx - w * 0.04, h * 0.4, w * 0.02, cx, h * 0.42, w * 0.2); fg.addColorStop(0, '#d9b08c'); fg.addColorStop(1, '#5a3f2b');
      x.fillStyle = fg; x.beginPath(); x.ellipse(cx, h * 0.42, w * 0.13, h * 0.15, 0, 0, 6.2832); x.fill();
      x.fillStyle = '#2a2420'; x.beginPath(); x.ellipse(cx, h * 0.32, w * 0.14, h * 0.07, 0, Math.PI, 0); x.fill();
      x.fillStyle = '#c8c0b0'; x.fillRect(cx - w * 0.07, h * 0.5, w * 0.14, h * 0.025);
      x.fillStyle = '#b8902e'; x.beginPath(); x.arc(cx - w * 0.2, h * 0.8, w * 0.03, 0, 6.2832); x.fill(); x.fillStyle = '#7a2a2a'; x.fillRect(cx - w * 0.21, h * 0.74, w * 0.02, h * 0.04);
      x.fillStyle = 'rgba(0,0,0,.55)'; x.beginPath(); x.rect(0, 0, w, h); x.ellipse(cx, h * 0.5, w * 0.48, h * 0.48, 0, 0, 6.2832, true); x.fill();
    },
    winter(x, w, h, r) {
      sky(x, w, h * 0.55, ['#6f7680', '#a4a8ad', '#c9cacb']);
      x.fillStyle = '#e9ecef'; x.fillRect(0, h * 0.55, w, h * 0.45);
      dabs(x, r, 0, h * 0.55, w, h * 0.45, ['#d6dbe2', '#f5f7f8', '#c3cad4'], 900, w * 0.05, 0.5);
      x.strokeStyle = '#3d3a36'; x.lineWidth = h * 0.03; x.beginPath(); x.moveTo(0, h * 0.72); for (let i = 1; i <= 10; i++) x.lineTo(i / 10 * w, h * (0.72 + (i % 2 ? 0.03 : -0.01))); x.stroke();
      for (let i = 0; i < 12; i++) { const px = w * (i / 12 + 0.02); x.strokeStyle = '#4a4440'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(px, h * 0.62); x.lineTo(px, h * 0.68); x.stroke(); }
      x.strokeStyle = '#2f2b28'; x.lineWidth = w * 0.01; x.beginPath(); x.moveTo(w * 0.8, h * 0.66); x.lineTo(w * 0.79, h * 0.3); x.moveTo(w * 0.79, h * 0.42); x.lineTo(w * 0.86, h * 0.34); x.moveTo(w * 0.79, h * 0.38); x.lineTo(w * 0.72, h * 0.31); x.stroke();
      x.fillStyle = '#26231f'; x.fillRect(w * 0.3, h * 0.6, w * 0.022, h * 0.1); x.beginPath(); x.arc(w * 0.311, h * 0.59, w * 0.014, 0, 6.2832); x.fill();
      x.strokeStyle = '#26231f'; x.lineWidth = 2; x.beginPath(); x.moveTo(w * 0.322, h * 0.62); x.lineTo(w * 0.34, h * 0.55); x.stroke();
      x.save(); x.fillStyle = '#ffffff'; for (let i = 0; i < 300; i++) { x.globalAlpha = 0.3 + r() * 0.5; x.beginPath(); x.arc(r() * w, r() * h, 0.8 + r() * 1.6, 0, 6.2832); x.fill(); } x.restore();
    },
    governor(x, w, h) {
      blueprint(x, w, h, 'FLY-BALL GOVERNOR', 'after Watt, 1788 · the balls ride at h = g / ω² below the pivot: faster, higher; the sleeve closes the throttle');
      const cx = w * 0.42, top = h * 0.25, L = h * 0.32, th = 0.6, k = Math.min(w, h);
      x.strokeStyle = '#e8f0ff'; x.lineWidth = Math.max(1.5, k * 0.006);
      x.beginPath(); x.moveTo(cx, top - h * 0.05); x.lineTo(cx, h * 0.88); x.stroke();
      for (const s of [-1, 1]) {
        const bx = cx + s * L * Math.sin(th), by = top + L * Math.cos(th);
        x.beginPath(); x.moveTo(cx, top); x.lineTo(bx, by); x.lineTo(cx + s * k * 0.03, top + L * 1.25); x.stroke();
        x.beginPath(); x.arc(bx, by, k * 0.06, 0, 6.2832); x.stroke();
      }
      x.strokeRect(cx - k * 0.04, top + L * 1.22, k * 0.08, k * 0.06);
      x.setLineDash([6, 5]); x.beginPath(); x.moveTo(cx, top); x.lineTo(cx + w * 0.35, top); x.moveTo(cx + L * Math.sin(th), top + L * Math.cos(th)); x.lineTo(cx + w * 0.35, top + L * Math.cos(th)); x.stroke(); x.setLineDash([]);
      x.beginPath(); x.moveTo(cx + w * 0.33, top); x.lineTo(cx + w * 0.33, top + L * Math.cos(th)); x.stroke();
      x.fillStyle = '#e8f0ff'; x.font = 'italic ' + Math.round(k * 0.06) + 'px Georgia, serif'; x.fillText('h', cx + w * 0.35, top + L * Math.cos(th) / 2);
      x.font = Math.round(k * 0.05) + 'px Georgia, serif'; x.fillText('ω', cx - k * 0.02, top - h * 0.07);
      x.fillText('tan θ = ω² r / g', w * 0.62, h * 0.72); x.fillText('h = g / ω²', w * 0.62, h * 0.8);
    },
    engine(x, w, h) {
      blueprint(x, w, h, 'COMPOUND STEAM ENGINE · CYLINDER IN SECTION', 'steam admitted to the cut-off, then expanding: the work is the area of the card, p dV');
      const k = Math.min(w, h), x0 = w * 0.08, y0 = h * 0.3, cw = w * 0.42, ch = h * 0.42;
      x.strokeStyle = '#e8f0ff'; x.lineWidth = Math.max(1.5, k * 0.006);
      x.strokeRect(x0, y0, cw, ch); x.strokeRect(x0 + cw * 0.35, y0 + ch * 0.05, cw * 0.08, ch * 0.9);
      x.beginPath(); x.moveTo(x0 + cw * 0.43, y0 + ch / 2); x.lineTo(x0 + cw * 1.25, y0 + ch / 2); x.stroke();
      x.strokeRect(x0 + cw * 0.1, y0 - ch * 0.3, cw * 0.6, ch * 0.25);
      x.beginPath(); x.moveTo(x0 + cw * 0.15, y0 - ch * 0.05); x.lineTo(x0 + cw * 0.15, y0); x.moveTo(x0 + cw * 0.65, y0 - ch * 0.05); x.lineTo(x0 + cw * 0.65, y0); x.stroke();
      /* the indicator card: admission at the boiler's pressure to the cut-off, expansion as p V = constant, exhaust */
      const px0 = w * 0.6, py0 = h * 0.82, pw = w * 0.34, ph = h * 0.45, cut = 0.3;
      x.beginPath(); x.moveTo(px0, py0); x.lineTo(px0, py0 - ph); x.moveTo(px0, py0); x.lineTo(px0 + pw, py0); x.stroke();
      x.beginPath(); x.moveTo(px0 + pw * 0.04, py0 - ph * 0.9); x.lineTo(px0 + pw * cut, py0 - ph * 0.9);
      for (let i = 1; i <= 20; i++) { const v = cut + (1 - cut) * i / 20; x.lineTo(px0 + pw * v, py0 - ph * 0.9 * cut / v); }
      x.lineTo(px0 + pw, py0 - ph * 0.1); x.lineTo(px0 + pw * 0.04, py0 - ph * 0.1); x.closePath(); x.stroke();
      x.fillStyle = '#e8f0ff'; x.font = 'italic ' + Math.round(k * 0.05) + 'px Georgia, serif';
      x.fillText('p', px0 - k * 0.05, py0 - ph * 0.95); x.fillText('V', px0 + pw * 0.95, py0 + k * 0.06); x.fillText('pV = const', px0 + pw * 0.4, py0 - ph * 0.45);
    },
    honour(x, w, h, r, PL) {
      const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#4a2e1c'); g.addColorStop(1, '#2e1c10'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.save(); x.globalAlpha = 0.15; for (let i = 0; i < 60; i++) { x.strokeStyle = r() < 0.5 ? '#1c1008' : '#6a4630'; x.lineWidth = 1 + r() * 2; const yy = r() * h; x.beginPath(); x.moveTo(0, yy); x.bezierCurveTo(w * 0.3, yy + (r() - 0.5) * 20, w * 0.7, yy + (r() - 0.5) * 20, w, yy); x.stroke(); } x.restore();
      const gold = '#d9b25a', k = w;
      x.strokeStyle = gold; x.lineWidth = 2; x.strokeRect(k * 0.04, k * 0.04, w - k * 0.08, h - k * 0.08);
      x.fillStyle = gold; x.textAlign = 'center';
      x.font = 'bold ' + Math.round(k * 0.075) + 'px Georgia, serif'; x.fillText('ROLL OF HONOUR', w / 2, h * 0.09);
      x.font = 'italic ' + Math.round(k * 0.04) + 'px Georgia, serif'; x.fillText((PL && PL.spec && PL.spec.name) || 'The company', w / 2, h * 0.13);
      x.fillRect(w * 0.3, h * 0.15, w * 0.4, 2);
      const names = (PL && PL.spec && PL.spec.props && PL.spec.props.fallen) || [];
      if (!names.length) { x.font = 'italic ' + Math.round(k * 0.045) + 'px Georgia, serif'; x.fillText('No name is cut here yet.', w / 2, h * 0.45); x.fillText('May the board stay bare.', w / 2, h * 0.5); }
      else {
        const cols = names.length > 22 ? 2 : 1, per = Math.ceil(names.length / cols), lh = Math.min(k * 0.05, (h * 0.78) / per);
        x.font = Math.round(lh * 0.72) + 'px Georgia, serif';
        names.forEach((n     , i        ) => { const c = Math.floor(i / per), row = i % per; x.textAlign = 'center'; x.fillText((n.rank ? n.rank + ' ' : '') + n.name, w * (cols === 1 ? 0.5 : 0.27 + c * 0.46), h * 0.19 + row * lh + lh * 0.7); });
      }
      x.textAlign = 'left';
    },
    virmap(x, w, h, r) {
      x.fillStyle = '#e9dcc0'; x.fillRect(0, 0, w, h);
      const A = root.CinderAtlas, sh = A && A.sheet ? A.sheet('vir') : null;
      if (sh) {
        const G = sh.grid, k = Math.min((w * 0.9) / (G.x1 - G.x0), (h * 0.86) / (G.y1 - G.y0)), ox = (w - (G.x1 - G.x0) * k) / 2, oy = h * 0.1;
        const X = (v        ) => ox + (v - G.x0) * k, Y = (v        ) => oy + (G.y1 - v) * k;
        /* the heights, hill-shaded from the north-west, in sepia; the sea a cool grey */
        const img = x.createImageData(G.W, G.H), d = img.data, el = (c        , rr        ) => A.elevAt('vir', G.x0 + (c + 0.5) * G.cell, G.y1 - (rr + 0.5) * G.cell) || 0;
        const E = new Float32Array(G.W * G.H); for (let rr = 0; rr < G.H; rr++) for (let c = 0; c < G.W; c++) E[rr * G.W + c] = el(c, rr);
        for (let rr = 0; rr < G.H; rr++) for (let c = 0; c < G.W; c++) {
          const e = E[rr * G.W + c], i = (rr * G.W + c) * 4;
          if (e <= 0) { d[i] = 170; d[i + 1] = 184; d[i + 2] = 186; d[i + 3] = 255; continue; }
          const ex = E[rr * G.W + Math.min(G.W - 1, c + 1)] - E[rr * G.W + Math.max(0, c - 1)], ey = E[Math.min(G.H - 1, rr + 1) * G.W + c] - E[Math.max(0, rr - 1) * G.W + c];
          const sh2 = Math.max(0.35, Math.min(1.25, 1 - (ex - ey) * 0.004)), t = Math.min(1, e / 2200);
          d[i] = (233 - 90 * t) * sh2; d[i + 1] = (220 - 105 * t) * sh2; d[i + 2] = (190 - 115 * t) * sh2; d[i + 3] = 255;
        }
        const tmp = document.createElement('canvas'); tmp.width = G.W; tmp.height = G.H; tmp.getContext('2d') .putImageData(img, 0, 0);
        x.imageSmoothingEnabled = true; x.drawImage(tmp, X(G.x0), Y(G.y1), (G.x1 - G.x0) * k, (G.y1 - G.y0) * k);
        /* the river, as wide as its flow (scaled up to be seen) */
        const P = sh.river && sh.river.pts;
        if (P) { x.strokeStyle = '#3d6680'; x.lineCap = 'round'; for (let i = 0; i + 1 < P.length; i++) { x.lineWidth = 1 + Math.sqrt(P[i][3] || 0) * 0.06; x.beginPath(); x.moveTo(X(P[i][0]), Y(P[i][1])); x.lineTo(X(P[i + 1][0]), Y(P[i + 1][1])); x.stroke(); } }
        /* the towns by their size */
        const big = [...sh.places].filter((p     ) => p.kind !== 'valley' && p.pop > 0).sort((a     , b     ) => b.pop - a.pop);
        x.fillStyle = '#2a1c10'; x.font = Math.round(w * 0.016) + 'px Georgia, serif';
        big.slice(0, 120).forEach((p     , i        ) => { const s = p.pop > 100000 ? 4 : p.pop > 20000 ? 3 : 2; x.beginPath(); x.arc(X(p.x), Y(p.y), s, 0, 6.2832); x.fill(); if (i < 26) x.fillText(p.name, X(p.x) + 6, Y(p.y) + 4); });
        /* the scale */
        x.fillRect(w * 0.08, h * 0.965, 100 * k, 3); x.fillText('100 km', w * 0.08, h * 0.955);
      }
      x.fillStyle = '#3a2614'; x.textAlign = 'center'; x.font = 'bold ' + Math.round(w * 0.05) + 'px Georgia, serif'; x.fillText('THE VIR', w / 2, h * 0.06);
      x.font = 'italic ' + Math.round(w * 0.022) + 'px Georgia, serif'; x.fillText('from the source to the sea, from the survey', w / 2, h * 0.085); x.textAlign = 'left';
      dabs(x, r, 0, 0, w, h, ['#c8b48c', '#f0e4c8'], 300, w * 0.02, 0.12);
    },
  };
  function blueprint(x                          , w        , h        , title        , line        )       {
    x.fillStyle = '#1d4677'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(232,240,255,.12)'; x.lineWidth = 1;
    for (let i = 0; i < w; i += Math.max(8, w / 40)) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); }
    for (let i = 0; i < h; i += Math.max(8, w / 40)) { x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); }
    x.strokeStyle = '#e8f0ff'; x.lineWidth = 2; x.strokeRect(w * 0.02, h * 0.02, w * 0.96, h * 0.96);
    x.fillStyle = '#e8f0ff'; x.font = 'bold ' + Math.round(Math.min(w, h) * 0.055) + 'px Consolas, monospace'; x.fillText(title, w * 0.05, h * 0.11);
    x.font = Math.round(Math.min(w, h) * 0.032) + 'px Consolas, monospace'; x.fillText(line, w * 0.05, h * 0.95);
  }

  /* ---- the atlas of pictures, and the pass --------------------------------------------------------------------------- */

                                                                          
  let can                           = null, pics        = [], builtFor      = null, dirty = false;
  function build(PL     )       {
    can = document.createElement('canvas'); can.width = AW; can.height = AH;
    const x = can.getContext('2d') ; x.fillStyle = '#000'; x.fillRect(0, 0, AW, AH);
    pics = [];
    let sx = 0, sy = 0, row = 0;
    for (const d of PL.decor) {
      if (d.kind !== 'painting' || !PAINT[d.art]) continue;
      const w = Math.min(AW, Math.round(d.w * PX)), h = Math.min(AH, Math.round(d.h * PX));
      if (sx + w > AW) { sx = 0; sy += row + 2; row = 0; }
      if (sy + h > AH) break;
      x.save(); x.translate(sx, sy); x.beginPath(); x.rect(0, 0, w, h); x.clip();
      try { PAINT[d.art](x, w, h, rng(hash(d.art + ':' + (PL.seed || 0))), PL); } catch (e) { x.fillStyle = '#444'; x.fillRect(0, 0, w, h); }
      x.restore();
      pics.push({ d, u0: sx / AW, v0: sy / AH, u1: (sx + w) / AW, v1: (sy + h) / AH });
      sx += w + 2; row = Math.max(row, h);
    }
    dirty = true;
  }

  /* how much light a picture has: its room's lamps when they are on, and the day through the windows, a little of it */
  function lightOf(sim     , room        )         {
    const Pw = sim.power, lit = !!(Pw && Pw.lights && Pw.lights.some((l     ) => l.kind === 'room' && l.roomKey === room && l.on));
    const lux = sim.ambientLux ? sim.ambientLux() : 1000, day = Math.max(0, Math.min(1, Math.log10(lux + 1) / 4.3));
    return Math.max(0.07, Math.min(1, (lit ? 0.82 : 0) + 0.55 * day * (lit ? 0.35 : 1) + 0.05));
  }

  const I = GL.internal, gl                         = I.gl, C = I.core;
  const VS = `#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec2 aUV;
uniform mat4 uMVP;out vec2 vUV;
void main(){vUV=aUV;gl_Position=uMVP*vec4(aP,1.);}`;
  const FS = `#version 300 es
precision highp float;
in vec2 vUV;uniform sampler2D uArt;uniform float uLight;out vec4 outColor;
void main(){outColor=vec4(texture(uArt,vUV).rgb*uLight,1.);}`;
  let prog      = null;
  try { prog = C.program(gl, VS, FS, 'hall-art'); } catch (e) { console.warn('Cinderline: the hall art shader is unavailable.', e); }
  let vao                                = null, vb                     = null, tex                      = null;
  if (prog) GL.scene.add('opaque', () => {
    const sim = root.sim, PL = sim && sim.place;
    if (!PL || PL.key !== 'base') return;
    if (builtFor !== sim) {
      build(PL); builtFor = sim;
      /* each picture a quad 4 mm proud of its wall, in its frame */
      const v           = [];
      for (const p of pics) {
        const d = p.d, f = d.face || 0, nx = Math.cos(f), ny = Math.sin(f), rx = ny, ry = -nx, g0 = I.hAt(d.x, d.y) + (d.z || 1), hw = d.w / 2;
        const at = (s        , z        ) => [d.x + rx * s + nx * 0.004, d.y + ry * s + ny * 0.004, g0 + z];
        const q = [[at(-hw, 0), p.u0, p.v1], [at(hw, 0), p.u1, p.v1], [at(hw, d.h), p.u1, p.v0], [at(-hw, d.h), p.u0, p.v0]]         ;
        for (const i of [0, 1, 2, 0, 2, 3]) v.push(...q[i][0], q[i][1], q[i][2]);
      }
      if (!vao) { vao = gl.createVertexArray(); vb = gl.createBuffer(); }
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
      gl.bindVertexArray(null);
    }
    if (!can || !pics.length) return;
    gl.activeTexture(gl.TEXTURE7);
    if (!tex) {
      tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      dirty = true;
    }
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    if (dirty) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, can); gl.generateMipmap(gl.TEXTURE_2D); dirty = false; }
    gl.useProgram(prog.p); I.setCommon(prog, false);
    gl.uniform1i(prog.u.uArt, 7);
    gl.disable(gl.BLEND); gl.depthMask(true); gl.disable(gl.CULL_FACE);
    gl.bindVertexArray(vao);
    pics.forEach((p, i) => { gl.uniform1f(prog.u.uLight, lightOf(sim, p.d.room || '')); gl.drawArrays(gl.TRIANGLES, i * 6, 6); });
    gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0);
  }, 'hall-art');

  root.CinderHallArt = { canvas: () => can, pictures: () => pics.map((p) => ({ art: p.d.art, room: p.d.room, w: p.d.w, h: p.d.h })), paint: PAINT };
})(typeof globalThis !== 'undefined' ? globalThis : this);
