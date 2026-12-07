/* Glass and windows 7.308: a window is a pane of clear glass in a hole in the wall, with a room behind it lit as the
   battle lights it, storey by storey. Headless, First Night's grown town (seed 7), by day and by night. Shape and
   direction:
   - the pane passes light as float glass does, most of it looking square on and little at a graze, where it is a
     mirror (the shader's own arithmetic, worked here as the shader works it); a pane is not built into the walls;
   - every storey has its own light: by day a room upstairs is dim as a room is, not lit as the street;
   - by night the storeys over the ground floor have bulbs, and a bulb lights its own floor only;
   - a bulb switched or a door opened lights its own building again, not the town, and the page's picture takes that
     building's piece only, the same to the byte as the whole picture packed again.
   node tests/test-windows-7308.cjs   (TREE=<a game folder> for another copy) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, IL = S.interiorLightModel;
let pass = 0, fail = 0;
const check = (ok, what, detail) => { console.log((ok ? 'PASS ' : 'FAIL ') + what + (detail ? ' (' + detail + ')' : '')); ok ? pass++ : fail++; };
const town = (time) => { S.settings = S.firstNightSettings('standard', 0, { grown: true, timeOfDay: time }); const s = new S(7); s.step(1 / 30); s.step(1 / 30); return s; };
const f3 = (v) => (+v).toFixed(3);

/* 1. The pane. The shader's Fresnel for a 6 mm pane of float glass (n 1.52), both faces and each polarisation, its body
      the pane's colour's alpha (4 of 255: tau = (1 - a)^2.2 a pass), worked as the shader works it */
{
  const text = require('./source-text.cjs');
  const core = text(path.join(TREE, 'gl-core.js')), world = text(path.join(TREE, 'gl-world.js'));
  const lines = ['const float NG=1.52;', 'float rs=(ci-NG*ct)/(ci+NG*ct),rp=(NG*ci-ct)/(NG*ci+ct);', 'vec2 rr=fresnelSP(ci),t1=1.-rr,dd=1.-rr*rr*tau*tau;',
    'vec2 Rp=rr+t1*t1*rr*tau*tau/dd,Tp=t1*t1*tau/dd;', 'float R=.5*(Rp.x+Rp.y),T=.5*(Tp.x+Tp.y);'];
  const has = lines.every(l => core.includes(l)), walls = world.includes('if(o.pane)return;'), colour = world.includes("PANE_C=col('#5a786c04')");
  const NG = 1.52, tau = Math.pow(1 - 4 / 255, 2.2);
  const pane = (deg) => {
    const ci = Math.cos(deg * Math.PI / 180), ct = Math.sqrt(Math.max(0, 1 - (1 - ci * ci) / (NG * NG)));
    const rs = (ci - NG * ct) / (ci + NG * ct), rp = (NG * ci - ct) / (NG * ci + ct), rr = [rs * rs, rp * rp];
    const one = (r) => { const t1 = 1 - r, dd = 1 - r * r * tau * tau; return [r + t1 * t1 * r * tau * tau / dd, t1 * t1 * tau / dd]; };
    const a = one(rr[0]), b = one(rr[1]);
    return { R: (a[0] + b[0]) / 2, T: (a[1] + b[1]) / 2 };
  };
  const p0 = pane(0), p60 = pane(60), p85 = pane(85);
  check(has && walls && colour && p0.T > .87 && p0.T < .9 && p0.R > .07 && p0.R < .09 && p60.T > .78 && p85.R > .7 && p85.T < .25,
    'a pane is clear float glass: most of the light through square on, a mirror at a graze; it is drawn as glass, not built into the walls',
    'through ' + f3(p0.T) + ' / ' + f3(p60.T) + ' / ' + f3(p85.T) + ' and back ' + f3(p0.R) + ' / ' + f3(p60.R) + ' / ' + f3(p85.R) + ' at 0, 60, 85 deg; the shader\'s lines ' + has + ', out of the walls ' + walls);
}

/* 2. By day: a room upstairs is lit by its own windows, not as the street */
{
  const s = town('day');
  const b = s.buildings.find(q => q.upper && q.upper.length >= 2 && s.interiorLight && s.interiorLight.blds.has(q.id));
  const B = b && s.interiorLight.blds.get(b.id), SH = b ? (b.top - .4) / (1 + b.upper.length) : 0;
  const rows = [];
  if (b) for (let st = 1; st <= b.upper.length; st++) {
    const r = b.upper[st - 1].rooms.find(q => !q.stair && (q.x1 - q.x0) > 2 && (q.y1 - q.y0) > 2);
    if (r) { const I = s.interiorAt((r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2, st * SH + 1.2); rows.push(I ? I.df : 1); }
  }
  check(!!B && B.tops.length === 1 + b.upper.length && rows.length > 0 && rows.every(df => df < .2),
    'by day every storey is lit by its own windows: a room upstairs is dim as a room is, not the street',
    b ? 'building ' + b.id + ', ' + (1 + b.upper.length) + ' storeys, tops ' + B.tops.map(t => t.toFixed(1)).join(' ') + ' m; the middle of a room upstairs at ' + rows.map(f3).join(', ') + ' of the sky\'s light (it was 1, the street\'s)' : 'no storeyed building');
}

/* 3. By night: bulbs upstairs, and a bulb lights its own floor only */
const n = town('night');
{
  const rooms = n.power.lights.filter(l => l.kind === 'room'), up = rooms.filter(l => l.storey > 0);
  /* a lit bulb on a ground floor with no lit bulb in the rooms over it */
  const l = rooms.find(q => q.lit && !q.storey && n.buildings[q.building].upper && !rooms.some(o => o.lit && o.building === q.building && o.storey > 0 && q.x > o.rx0 && q.x < o.rx1 && q.y > o.ry0 && q.y < o.ry1));
  let row = [];
  if (l) { const b = n.buildings[l.building], SH = (b.top - .4) / (1 + b.upper.length);
    for (let st = 0; st <= b.upper.length; st++) { const p = { x: l.x + .3, y: l.y + .3, z: st * SH + 1.2 }, I = n.interiorAt(p.x, p.y, p.z); row.push({ lamp: I ? I.lamp : 0, lux: n.luxAt(p) }); } }
  check(up.length > 0 && up.some(q => q.lit) && !!l && row[0].lamp > 30 && row.slice(1).every(r => r.lamp < row[0].lamp / 4 && r.lux < row[0].lux / 4),
    'by night the storeys over the ground floor have bulbs, and a bulb lights its own floor only',
    up.length + ' bulbs upstairs of ' + rooms.length + ', ' + up.filter(q => q.lit).length + ' lit; under a lit bulb downstairs and over it, storey by storey: ' + row.map(r => r.lux.toFixed(1)).join(' / ') + ' lux (it was the same on every floor)');
}

/* 4. A bulb switched: its own building lit again, and the picture's piece of it the whole picture's to the byte */
{
  const t0 = n.interiorTexture(), whole = t0.W * t0.H;
  const l = n.power.lights.find(q => q.kind === 'room' && q.lit && !q.storey), bakes = IL.stats.bakes, re = IL.stats.rebakes || 0;
  const before = n.interiorAt(l.x + .3, l.y + .3, 1).lamp;
  l.on = false; n.power.dirty = true; n.energise();
  const after = n.interiorAt(l.x + .3, l.y + .3, 1).lamp;
  const t1 = n.interiorTexture(), patched = Buffer.from(t1.data), news = t1.patches.filter(q => q.serial > t0.patchFrom);
  n.interiorLight.tex = null; const t2 = n.interiorTexture();
  let diff = 0; for (let i = 0; i < patched.length; i++) if (patched[i] !== t2.data[i]) diff++;
  const area = news.reduce((a, q) => a + q.w * q.h, 0);
  check(IL.stats.bakes === bakes && (IL.stats.rebakes || 0) === re + 1 && after < before / 4 && diff === 0 && area > 0 && area < whole / 100,
    'a bulb switched off lights its own building again, not the town, and the page takes that piece of its picture only',
    'the light under it ' + before.toFixed(1) + ' to ' + after.toFixed(1) + ' lux; whole bakes ' + (IL.stats.bakes - bakes) + ', buildings ' + ((IL.stats.rebakes || 0) - re) + '; the piece ' + area + ' texels of ' + whole + ', ' + diff + ' bytes off the whole picture packed again');
}

/* 5. A door opened: its own building lit again (the grown town hangs no leaves: one hung in a street door here, shut) */
{
  const b = n.buildings.find(q => n.interiorLight.blds.has(q.id) && q.doors.some(d => d.exterior && d.rooms && d.rooms.length));
  const d = b.doors.find(q => q.exterior && q.rooms && q.rooms.length), r = b.rooms.find(q => q.id === d.rooms[0]);
  const leaf = n.hangLeaf(b, d, {});
  n.interiorRelightBuilding(b.id);
  const cx = (r.x0 + r.x1) / 2, cy = (r.y0 + r.y1) / 2, k = Math.hypot(cx - d.x, cy - d.y) || 1, p = { x: d.x + (cx - d.x) / k, y: d.y + (cy - d.y) / k };
  const shut = n.interiorAt(p.x, p.y, 1), bakes = IL.stats.bakes, re = IL.stats.rebakes || 0;
  n.openLeaf(leaf, 'open', null);
  const open = n.interiorAt(p.x, p.y, 1);
  check(!!leaf && IL.stats.bakes === bakes && (IL.stats.rebakes || 0) === re + 1 && shut && open && open.df > shut.df,
    'a door opened lights its own building again, not the town, and the day comes in at it',
    'building ' + b.id + '\'s street door: a metre in from it ' + f3(shut && shut.df) + ' of the sky shut, ' + f3(open && open.df) + ' open; whole bakes ' + (IL.stats.bakes - bakes) + ', buildings ' + ((IL.stats.rebakes || 0) - re));
}

console.log(pass + ' passed, ' + fail + ' failed');
if (fail) process.exit(1);
