/* GENERATED from src/air-feeds.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* air-feeds.ts (The keep 7.15): the command room's two air screens, drawn as an aircraft's own cameras would see the
   battle the room is watching.

     7  STRIKE CAM   the attack aircraft's targeting pod: a narrow thermal picture laid on its aim point, white-hot, the
                     men in it as warm figures, the bombs' flashes and the ground they leave hot; the pod's numbers (slant
                     range, height, heading, the grid, how far the mission has got, the bombs' time to fall)
     8  COCKPIT      the view ahead of the same aircraft, banked and pitched as it flies, under its head-up display: the
                     horizon and pitch ladder, the flight path marker, speed, height, heading, the target's diamond. With
                     no aircraft up it is the drone's nose camera, and with no drone it says so

   How a picture is made. The battle's ground is a plate (ops-room.ts draws it once: roads, trees, buildings, water, at a
   few pixels a metre). A camera at (x, y, z) looking along f with right r and up u sees a ground point P at
       X = (P - C) . r,   Y = (P - C) . u,   Z = (P - C) . f,   screen x = w/2 + F X / Z,   y = h/2 - F Y / Z,
   F = (h / 2) / tan(fov / 2). Going the other way, a screen point's ray C + t d meets the ground (z = 0) at t = -C_z / d_z.
   A small patch of screen meets a small patch of ground, and across so small a patch the perspective is nearly an affine
   map, so the plate is drawn patch by patch, each with the affine transform its three corners give: the canvas does the
   rest. Men, vehicles, buildings and blasts are drawn over it, projected one by one, far ones first.

   Page only: it reads the snapshot the battle publishes and the board the page asks for (ops-board.ts: each aircraft's
   attitude, aim and mission), and writes nothing to any battle. */
(function (root     ) {
  'use strict';
  if (typeof document === 'undefined') return;

                    
                                                                                                           
                                                                              

  const FT = 3.28084, KT = 1.943844;

  /* the camera's axes: f ahead, r to its right, u up (the battle's x east, y south, z up; yaw from east toward south) */
  function view(C     , w        , h        )       {
    const cp = Math.cos(C.pitch), sp = Math.sin(C.pitch), cy = Math.cos(C.yaw), sy = Math.sin(C.yaw);
    const f = [cp * cy, cp * sy, sp], r0 = [-sy, cy, 0];
    const u0 = [f[1] * r0[2] - f[2] * r0[1], f[2] * r0[0] - f[0] * r0[2], f[0] * r0[1] - f[1] * r0[0]];
    const cr = Math.cos(C.roll), sr = Math.sin(C.roll);
    const r = [0, 1, 2].map((i) => r0[i] * cr - u0[i] * sr), u = [0, 1, 2].map((i) => u0[i] * cr + r0[i] * sr);
    return { C, f, r, u, F: (h / 2) / Math.tan(C.fovY / 2), w, h };
  }
  /* a point of the battle to the screen: [x, y, depth], or null behind the camera */
  function project(v      , px        , py        , pz        )           {
    const dx = px - v.C.x, dy = py - v.C.y, dz = pz - v.C.z;
    const Z = dx * v.f[0] + dy * v.f[1] + dz * v.f[2];
    if (Z < 0.5) return null;
    return [v.w / 2 + v.F * (dx * v.r[0] + dy * v.r[1] + dz * v.r[2]) / Z, v.h / 2 - v.F * (dx * v.u[0] + dy * v.u[1] + dz * v.u[2]) / Z, Z];
  }
  /* a screen point's ray to the ground; rays at or above the horizon are cut off at `far` along the ground */
  function groundAt(v      , sx        , sy        , far        )    {
    const a = (sx - v.w / 2) / v.F, b = -(sy - v.h / 2) / v.F;
    const d = [0, 1, 2].map((i) => v.f[i] + a * v.r[i] + b * v.u[i]);
    const hz = Math.hypot(d[0], d[1]) || 1e-9;
    let t = d[2] < -1e-6 ? -v.C.z / d[2] : Infinity;
    if (t * hz > far) t = far / hz;
    return [v.C.x + t * d[0], v.C.y + t * d[1], t * hz];
  }

  /* The ground under the horizon in one colour, then the plate in patches. `rows` x `cols` patches over the screen;
     a patch wholly above the horizon is left to the sky. */
  function drawGround(x                          , v      , plate                   , k        , base        , rows        , cols        , far        )       {
    const T0 = x.getTransform();
    /* the horizon: two points far off ahead, either side; the ground is the side the screen's bottom-centre ray falls on */
    const fh = [Math.cos(v.C.yaw), Math.sin(v.C.yaw)], D = 1e6;
    const h1 = project(v, v.C.x + D * (fh[0] - fh[1] * 0.3), v.C.y + D * (fh[1] + fh[0] * 0.3), 0);
    const h2 = project(v, v.C.x + D * (fh[0] + fh[1] * 0.3), v.C.y + D * (fh[1] - fh[0] * 0.3), 0);
    let poly      = [[0, 0], [v.w, 0], [v.w, v.h], [0, v.h]];
    if (h1 && h2) {
      const nx = -(h2[1] - h1[1]), ny = h2[0] - h1[0];
      const below = (p   ) => (p[0] - h1[0]) * nx + (p[1] - h1[1]) * ny;
      const probe = groundAt(v, v.w / 2, v.h, far), sgn = probe[2] < far * 0.999 ? Math.sign(below([v.w / 2, v.h])) || 1 : -(Math.sign(below([v.w / 2, 0])) || 1);
      const out      = [];
      for (let i = 0; i < 4; i++) {
        const p = poly[i], q = poly[(i + 1) % 4], a = below(p) * sgn, b = below(q) * sgn;
        if (a >= 0) out.push(p);
        if ((a >= 0) !== (b >= 0)) { const t = a / (a - b); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
      }
      poly = out;
    }
    if (poly.length >= 3) { x.fillStyle = base; x.beginPath(); poly.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); x.fill(); }
    const pw = v.w / cols, ph = v.h / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const sx = i * pw, sy = j * ph;
      const g0 = groundAt(v, sx, sy, far), g1 = groundAt(v, sx + pw, sy, far), g2 = groundAt(v, sx, sy + ph, far), g3 = groundAt(v, sx + pw, sy + ph, far);
      if (g0[2] >= far * 0.999 && g1[2] >= far * 0.999 && g2[2] >= far * 0.999 && g3[2] >= far * 0.999) continue;
      /* the affine map from the ground to the screen that takes the patch's three corners where they belong */
      const a1 = g1[0] - g0[0], b1 = g1[1] - g0[1], a2 = g2[0] - g0[0], b2 = g2[1] - g0[1], det = a1 * b2 - a2 * b1;
      if (Math.abs(det) < 1e-9) continue;
      const i00 = b2 / det, i01 = -a2 / det, i10 = -b1 / det, i11 = a1 / det;
      const m00 = pw * i00, m01 = pw * i01, m10 = ph * i10, m11 = ph * i11;   // screen dx = pw along g1, dy = ph along g2
      const e = sx - (m00 * g0[0] + m01 * g0[1]), f = sy - (m10 * g0[0] + m11 * g0[1]);
      x.save();
      x.beginPath(); x.rect(sx - 0.5, sy - 0.5, pw + 1, ph + 1); x.clip();
      const near = Math.min(g0[2], g3[2]);
      x.globalAlpha = near > far * 0.5 ? Math.max(0.15, 1 - (near - far * 0.5) / (far * 0.5)) : 1;
      x.transform(m00 / k, m10 / k, m01 / k, m11 / k, e, f);
      x.drawImage(plate, 0, 0);
      x.restore();
    }
    x.setTransform(T0);
  }

  /* Buildings as boxes of their footprint and a storey and a half (the board gives no heights: 6 m, EST), each face
     drawn that looks toward the camera, the far ones first. */
  function drawBuildings(x                          , v      , G     , wall        , roof        , edge        , hb = 6)       {
    const list = (G.buildings || []).map((b          ) => ({ b, d: Math.hypot(b[0] - v.C.x, b[1] - v.C.y) })).sort((p     , q     ) => q.d - p.d);
    for (const { b } of list) {
      const x0 = b[0] - b[2] / 2, x1 = b[0] + b[2] / 2, y0 = b[1] - b[3] / 2, y1 = b[1] + b[3] / 2;
      const P = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
      const lo = P.map((p) => project(v, p[0], p[1], 0)), hi = P.map((p) => project(v, p[0], p[1], hb));
      if (lo.some((p) => !p) || hi.some((p) => !p)) continue;
      if (lo.every((p) => p [0] < -50 || p [0] > v.w + 50) || lo.every((p) => p [1] < -50 || p [1] > v.h + 50)) continue;
      x.strokeStyle = edge; x.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        const a = P[i], c = P[(i + 1) % 4], nx = c[1] - a[1], ny = -(c[0] - a[0]);   // outward normal of a counter-clockwise side
        if ((v.C.x - (a[0] + c[0]) / 2) * nx + (v.C.y - (a[1] + c[1]) / 2) * ny <= 0) continue;
        x.fillStyle = wall; x.beginPath();
        x.moveTo(lo[i] [0], lo[i] [1]); x.lineTo(lo[(i + 1) % 4] [0], lo[(i + 1) % 4] [1]); x.lineTo(hi[(i + 1) % 4] [0], hi[(i + 1) % 4] [1]); x.lineTo(hi[i] [0], hi[i] [1]);
        x.closePath(); x.fill(); x.stroke();
      }
      x.fillStyle = roof; x.beginPath(); hi.forEach((p, i) => (i ? x.lineTo(p [0], p [1]) : x.moveTo(p [0], p [1]))); x.closePath(); x.fill(); x.stroke();
    }
  }

  /* The men and vehicles the snapshot has, projected: a man stood is a warm upright figure 1.75 m tall, a man down a warm
     smear, the dead cooling; a vehicle a hot box. `hot` gives each its colour (the pod's white-hot, the cockpit's day). */
  function drawPeople(x                          , v      , p     , hot                                                                     )       {
    const CS = root.CinderSnapshot, f = p.cur, c = f.men.col, o = f.objects.col, items        = [];
    for (let i = 0; i < f.menRows; i++) {
      const fl = c.flags[i];
      if (fl & (CS.FLAG.inVehicle | CS.FLAG.editorRemoved)) continue;
      const px = p.manX(i), py = p.manY(i), s = project(v, px, py, 0);
      if (!s || s[0] < -20 || s[0] > v.w + 20 || s[1] < -20 || s[1] > v.h + 40) continue;
      items.push({ s, px, py, kind: !(fl & CS.FLAG.alive) ? 'dead' : fl & CS.FLAG.down ? 'down' : 'man', team: c.team[i], shot: c.shotAt[i] >= 0 && f.time - c.shotAt[i] < 0.2 });
    }
    for (let i = 0; i < f.objectRows; i++) {
      if (o.kind[i] > 3 || !(o.flags[i] & CS.OBJ_FLAG.whole) || o.flags[i] & CS.OBJ_FLAG.departed) continue;
      const s = project(v, o.x[i], o.y[i], 0);
      if (s) items.push({ s, px: o.x[i], py: o.y[i], kind: 'vehicle', angle: o.angle[i] || 0, team: 0 });
    }
    items.sort((a, b) => b.s[2] - a.s[2]);
    for (const it of items) {
      const k = v.F / it.s[2];
      if (it.kind === 'vehicle') {
        const ca = Math.cos(it.angle), sa = Math.sin(it.angle), pts      = [];
        for (const [a, b] of [[3, 1.3], [-3, 1.3], [-3, -1.3], [3, -1.3]]) { const q = project(v, it.px + ca * a - sa * b, it.py + sa * a + ca * b, 1.6); if (q) pts.push(q); }
        if (pts.length === 4) { x.fillStyle = hot('vehicle', 0); x.beginPath(); pts.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.fill(); }
        continue;
      }
      const top = project(v, it.px, it.py, it.kind === 'man' ? 1.75 : 0.35);
      const wd = Math.max(1.2, 0.5 * k), col = hot(it.kind, it.team);
      x.fillStyle = col;
      if (top && it.kind === 'man') { const hgt = Math.max(1.5, it.s[1] - top[1]); x.fillRect(it.s[0] - wd / 2, it.s[1] - hgt, wd, hgt); x.beginPath(); x.arc(it.s[0], it.s[1] - hgt - wd * 0.3, wd * 0.45, 0, 6.2832); x.fill(); }
      else { const ln = Math.max(2, 1.7 * k); x.fillRect(it.s[0] - ln / 2, it.s[1] - Math.max(1, wd * 0.5), ln, Math.max(1, wd * 0.6)); }
      if (it.shot) { x.fillStyle = '#ffffff'; x.beginPath(); x.arc(it.s[0] + wd, it.s[1] - 1.4 * k, Math.max(1.5, 0.35 * k), 0, 6.2832); x.fill(); }
    }
  }

  /* A bomb's burst seen from above it: a flash that grows for a second and a half, then hot ground cooling for ten. */
  function drawBlasts(x                          , v      , blasts       , t        , ir         )       {
    for (const b of blasts) {
      const age = t - b.at;
      if (age < 0 || age > 12) continue;
      const s = project(v, b.x, b.y, 0);
      if (!s) continue;
      const m = v.F / s[2];
      if (age < 1.5) {
        const r = (6 + 18 * age / 1.5) * m;
        x.fillStyle = ir ? `rgba(255,255,255,${1 - age / 1.6})` : `rgba(255,214,140,${1 - age / 1.6})`;
        x.beginPath(); x.ellipse(s[0], s[1] - r * 0.4, r, r * 0.75, 0, 0, 6.2832); x.fill();
      }
      const c = Math.max(0, 1 - age / 12), r2 = 8 * m;
      x.fillStyle = ir ? `rgba(${Math.round(150 + 100 * c)},${Math.round(150 + 100 * c)},${Math.round(150 + 100 * c)},${0.35 + 0.5 * c})` : `rgba(40,36,32,${0.5 + 0.3 * c})`;
      x.beginPath(); x.ellipse(s[0], s[1], r2, r2 * 0.5, 0, 0, 6.2832); x.fill();
    }
  }

  const pad = (n        , w = 3) => String(Math.max(0, Math.round(n))).padStart(w, '0');
  const bearing = (angle        ) => ((angle * 180 / Math.PI + 90) % 360 + 360) % 360;

  /* ---- 7: the strike camera ----------------------------------------------------------------------------------------- */

  /* The pod looks from the aircraft at its aim point, its field narrowed to about 90 m across the picture's height at
     whatever range (a pod's narrow field is a degree or two; its zoom keeps the target's size), turned so the picture's
     up is away from the aircraft (a pod derotates its image). */
  function strike(x                          , w        , h        , a     , pic     , G     , plates     , blasts       , t        , night         , falling        = [])       {
    x.fillStyle = '#101010'; x.fillRect(0, 0, w, h);
    const tx = a.tx ?? a.x, ty = a.ty ?? a.y, hd = Math.hypot(tx - a.x, ty - a.y), R = Math.hypot(hd, a.z);
    const fovY = Math.max(0.004, Math.min(0.4, 2 * Math.atan(45 / Math.max(1, R))));
    const C      = { x: a.x, y: a.y, z: Math.max(2, a.z), yaw: Math.atan2(ty - a.y, tx - a.x), pitch: -Math.atan2(a.z, Math.max(1, hd)), roll: 0, fovY };
    const v = view(C, w, h);
    drawGround(x, v, plates.ir, plates.k, '#3a3a3a', 8, 6, 20000);
    drawBuildings(x, v, G, '#7a7a7a', '#9a9a9a', '#b8b8b8');
    drawPeople(x, v, pic, (k) => (k === 'man' ? '#f4f4f4' : k === 'down' ? '#d8d8d8' : k === 'dead' ? '#8a8a8a' : '#e6e6e6'));
    drawBlasts(x, v, blasts, t, true);
    /* the bombs on their way down, carried on from the last read at their velocity: a dark body (cold steel against warm
       ground) with a short streak behind it */
    for (const b of falling) {
      const dt = Math.max(0, Math.min(0.6, t - b.readAt)), bx = b.x + (b.vx || 0) * dt, by = b.y + (b.vy || 0) * dt, bz = Math.max(0, b.z + (b.vz || 0) * dt - 4.9 * dt * dt);
      const s = project(v, bx, by, bz), s2 = project(v, bx - (b.vx || 0) * 0.05, by - (b.vy || 0) * 0.05, bz - (b.vz || 0) * 0.05);
      if (!s) continue;
      x.strokeStyle = '#202020'; x.lineWidth = Math.max(2, 0.4 * v.F / s[2]);
      if (s2) { x.beginPath(); x.moveTo(s2[0], s2[1]); x.lineTo(s[0], s[1]); x.stroke(); }
      x.fillStyle = '#151515'; x.beginPath(); x.arc(s[0], s[1], Math.max(2, 0.3 * v.F / s[2]), 0, 6.2832); x.fill();
    }
    /* the picture's grain, and the reticle */
    for (let i = 0; i < 700; i++) { const q = ((i * 2654435761 + Math.floor(t * 30) * 97) >>> 0); x.fillStyle = `rgba(255,255,255,${(q >>> 24) / 255 * 0.06})`; x.fillRect(q % w, (q >>> 10) % h, 1, 1); }
    x.strokeStyle = 'rgba(0,0,0,.9)'; x.lineWidth = 3; reticle(x, w, h); x.strokeStyle = '#ffffff'; x.lineWidth = 1.2; reticle(x, w, h);
    x.fillStyle = '#ffffff'; x.font = '13px Consolas, monospace'; x.textBaseline = 'top';
    x.fillText('TGP  WHOT  NFOV ' + (fovY * 180 / Math.PI).toFixed(1) + '°', 8, 28);
    x.fillText('SLANT ' + (R / 1000).toFixed(2) + ' KM', 8, 46);
    x.fillText('ALT ' + Math.round(a.z * FT).toLocaleString('en-GB') + ' FT', 8, 64);
    x.fillText('HDG ' + pad(bearing(a.angle)), 8, 82);
    x.textAlign = 'right';
    x.fillText(a.call + (a.model ? '  ' + String(a.model).toUpperCase() : ''), w - 8, 28);
    x.fillText((a.state || (a.released ? 'IN HOT' : 'INBOUND')) + (a.phase ? ' · ' + a.phase : '') + (a.aborted ? '  ABORT' : ''), w - 8, 46);
    const due = blasts.filter((b) => b.at > t);
    if (due.length) x.fillText('TTI ' + (Math.min(...due.map((b) => b.at)) - t).toFixed(1) + ' S', w - 8, 64);
    else if (falling.length) x.fillText('BOMBS FALLING ' + falling.length, w - 8, 64);
    x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    x.fillText('TGT ' + (a.grid || pad(tx) + ' ' + pad(ty)), 8, h - 10);
    if (night) { x.textAlign = 'right'; x.fillText('NIGHT · THERMAL', w - 8, h - 10); x.textAlign = 'left'; }
  }
  function reticle(x                          , w        , h        )       {
    const cx = w / 2, cy = h / 2 + 8, g = 10, L = 34, b = 70;
    x.beginPath();
    x.moveTo(cx - L, cy); x.lineTo(cx - g, cy); x.moveTo(cx + g, cy); x.lineTo(cx + L, cy);
    x.moveTo(cx, cy - L); x.lineTo(cx, cy - g); x.moveTo(cx, cy + g); x.lineTo(cx, cy + L);
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { x.moveTo(cx + sx * b, cy + sy * (b - 18)); x.lineTo(cx + sx * b, cy + sy * b); x.lineTo(cx + sx * (b - 18), cy + sy * b); }
    x.stroke();
  }

  /* ---- 8: the cockpit ------------------------------------------------------------------------------------------------ */

  const HUD = '#8dffb0';
  /* the view ahead through the aircraft's own attitude (its nose, banked and pitched as it is), 52 degrees top to bottom,
     the ground in daylight or through the night sight */
  function cockpit(x                          , w        , h        , a     , pic     , G     , plates     , blasts       , t        , night         , uav         )       {
    const C      = { x: a.x, y: a.y, z: Math.max(2, a.z), yaw: a.angle, pitch: a.pitch || 0, roll: a.roll || 0, fovY: (uav ? 46 : 52) * Math.PI / 180 };
    const v = view(C, w, h);
    const sky = x.createLinearGradient(0, 0, 0, h);
    if (night) { sky.addColorStop(0, '#020803'); sky.addColorStop(1, '#0b2410'); } else { sky.addColorStop(0, '#5f86ad'); sky.addColorStop(1, '#c9d6de'); }
    x.fillStyle = sky; x.fillRect(0, 0, w, h);
    drawGround(x, v, night ? plates.nvg : plates.day, plates.k, night ? '#0d2a12' : '#5d6646', 30, 10, 14000);
    drawBuildings(x, v, G, night ? '#2c6a35' : '#8a7c6c', night ? '#3f8a48' : '#9b8d7b', night ? '#5fb06a' : '#5e5448');
    drawPeople(x, v, pic, (k) => (night ? (k === 'dead' ? '#3b7a45' : '#b8ffc4') : k === 'vehicle' ? '#3d4236' : k === 'dead' ? '#5a5245' : '#2d3528'));
    drawBlasts(x, v, blasts, t, false);
    if (uav) { uavMarks(x, w, h, a, t); return; }
    hud(x, v, a, t);
  }
  function hud(x                          , v      , a     , t        )       {
    const w = v.w, h = v.h, D = 1e5;
    x.strokeStyle = HUD; x.fillStyle = HUD; x.lineWidth = 1.5; x.font = '13px Consolas, monospace';
    /* the pitch ladder: a line every ten degrees of elevation either side of the heading, the horizon whole */
    for (let e = -40; e <= 40; e += 10) {
      const er = e * Math.PI / 180, ce = Math.cos(er), se = Math.sin(er), sp = (e === 0 ? 14 : 5) * Math.PI / 180, gap = 2.2 * Math.PI / 180;
      for (const s of [-1, 1]) {
        const p = project(v, v.C.x + D * ce * Math.cos(a.angle + s * gap), v.C.y + D * ce * Math.sin(a.angle + s * gap), v.C.z + D * se);
        const q = project(v, v.C.x + D * ce * Math.cos(a.angle + s * sp), v.C.y + D * ce * Math.sin(a.angle + s * sp), v.C.z + D * se);
        if (!p || !q) continue;
        x.setLineDash(e < 0 ? [6, 4] : []); x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke();
        if (e !== 0) x.fillText(String(Math.abs(e)), q[0] + (s > 0 ? 4 : -22), q[1] + 4);
      }
    }
    x.setLineDash([]);
    /* the nose (the gun cross) and the flight path marker, where it is going */
    const cx = w / 2, cy = h / 2;
    x.beginPath(); x.moveTo(cx - 10, cy); x.lineTo(cx + 10, cy); x.moveTo(cx, cy - 10); x.lineTo(cx, cy + 10); x.stroke();
    const sp = Math.hypot(a.vx, a.vy, a.vz) || 1, fp = project(v, v.C.x + D * a.vx / sp, v.C.y + D * a.vy / sp, v.C.z + D * a.vz / sp);
    if (fp) { x.beginPath(); x.arc(fp[0], fp[1], 7, 0, 6.2832); x.moveTo(fp[0] - 17, fp[1]); x.lineTo(fp[0] - 7, fp[1]); x.moveTo(fp[0] + 7, fp[1]); x.lineTo(fp[0] + 17, fp[1]); x.moveTo(fp[0], fp[1] - 7); x.lineTo(fp[0], fp[1] - 14); x.stroke(); }
    /* the target's diamond and its range */
    if (a.tx != null) {
      const tp = project(v, a.tx, a.ty, 0);
      if (tp && tp[0] > 0 && tp[0] < w && tp[1] > 0 && tp[1] < h) {
        x.beginPath(); x.moveTo(tp[0], tp[1] - 10); x.lineTo(tp[0] + 10, tp[1]); x.lineTo(tp[0], tp[1] + 10); x.lineTo(tp[0] - 10, tp[1]); x.closePath(); x.stroke();
        x.fillText((Math.hypot(a.tx - a.x, a.ty - a.y, a.z) / 1852).toFixed(1) + ' NM', tp[0] + 14, tp[1] + 4);
      }
    }
    /* speed left, height right, heading above */
    const box = (bx        , s        ) => { x.strokeRect(bx, cy - 12, 70, 24); x.textAlign = 'center'; x.fillText(s, bx + 35, cy + 5); x.textAlign = 'left'; };
    box(30, String(Math.round(a.speed * KT))); box(w - 100, String(Math.round(a.z * FT / 10) * 10));
    x.fillText('KT', 30, cy + 28); x.fillText('FT', w - 100, cy + 28);
    const hd = bearing(a.angle);
    x.textAlign = 'center';
    for (let d = -30; d <= 30; d += 10) { const b = Math.round((hd + d) / 10) * 10, px = w / 2 + ((b - hd + 540) % 360 - 180) * 6; x.beginPath(); x.moveTo(px, 34); x.lineTo(px, 42); x.stroke(); x.fillText(pad(((b % 360) + 360) % 360 / 10, 2), px, 30); }
    x.strokeRect(w / 2 - 22, 46, 44, 18); x.fillText(pad(hd), w / 2, 60);
    x.textAlign = 'left';
    x.fillText(a.call + (a.model ? ' ' + String(a.model).toUpperCase() : ''), 12, h - 30);
    x.fillText('A/G  ' + (a.state || (a.released ? 'IN HOT' : 'INBOUND')) + (a.phase ? '  ' + a.phase : ''), 12, h - 12);
    x.textAlign = 'right'; x.fillText('G ' + (1 / Math.max(0.2, Math.cos(a.roll || 0))).toFixed(1), w - 12, h - 12); x.textAlign = 'left';
  }
  function uavMarks(x                          , w        , h        , a     , t        )       {
    x.strokeStyle = 'rgba(255,255,255,.8)'; x.fillStyle = '#ffffff'; x.lineWidth = 1; x.font = '13px Consolas, monospace';
    x.beginPath(); x.moveTo(w / 2 - 16, h / 2); x.lineTo(w / 2 + 16, h / 2); x.moveTo(w / 2, h / 2 - 16); x.lineTo(w / 2, h / 2 + 16); x.stroke();
    x.fillText('UAV · NOSE CAMERA', 8, 40); x.fillText('ALT ' + Math.round(a.z) + ' M   HDG ' + pad(bearing(a.angle)), 8, 58);
  }

  /* ---- the plates the cameras look at ---------------------------------------------------------------------------------- */

  /* Three more plates of the room's ground at its camera plate's scale: the thermal (cool trees, warm tarmac and roofs,
     water coldest), the day (grass, woods, roads, roofs) and the night sight's (the day's, green and dim). */
  function plates(G     , k        )      {
    const make = (pal     )                    => {
      const c = document.createElement('canvas'); c.width = Math.ceil(G.w * k); c.height = Math.ceil(G.h * k);
      const x = c.getContext('2d') ;
      x.fillStyle = pal.ground; x.fillRect(0, 0, c.width, c.height);
      for (let i = 0; i < 12000; i++) { const q = (i * 2654435761) >>> 0; x.fillStyle = pal.grain[(q >>> 28) % pal.grain.length]; x.fillRect((i * 7919) % c.width, (i * 104729) % c.height, 2, 2); }
      for (const w of G.water) { x.fillStyle = pal.water; x.fillRect(w[0] * k, w[1] * k, (w[2] - w[0]) * k, (w[3] - w[1]) * k); }
      x.lineCap = 'round';
      for (const r of G.roads) { x.strokeStyle = pal.road; x.lineWidth = Math.max(1, r.w * k); x.beginPath(); r.p.forEach((q          , i        ) => (i ? x.lineTo(q[0] * k, q[1] * k) : x.moveTo(q[0] * k, q[1] * k))); x.stroke(); }
      for (const t of G.trees) { x.fillStyle = pal.tree; x.beginPath(); x.arc(t[0] * k, t[1] * k, Math.max(.8, t[2] * k), 0, 6.2832); x.fill(); }
      for (const b of G.buildings) { x.fillStyle = pal.roof; x.fillRect((b[0] - b[2] / 2) * k, (b[1] - b[3] / 2) * k, b[2] * k, b[3] * k); }
      return c;
    };
    return {
      k,
      ir: make({ ground: '#4a4a4a', grain: ['#444', '#505050', '#3f3f3f'], water: '#1e1e1e', road: '#6e6e6e', tree: '#333333', roof: '#858585' }),
      day: make({ ground: '#6b7447', grain: ['#626b40', '#747d4e', '#5e6a3c', '#7a7a52'], water: '#3d5868', road: '#8f8a78', tree: '#34482a', roof: '#857565' }),
      nvg: make({ ground: '#174a20', grain: ['#13401b', '#1b5524', '#11391a'], water: '#062010', road: '#2f7a3a', tree: '#0d3014', roof: '#3a8a46' }),
    };
  }

  root.CinderAirFeeds = { view, project, groundAt, strike, cockpit, plates, bearing };
})(typeof globalThis !== 'undefined' ? globalThis : this);
