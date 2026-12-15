//! The rig's phase: line for line rig-core.js, which is its definition.
//!
//! Nothing here allocates (test-hybrid-lint.cjs greps this file): the store is slices the host bound, and the frames
//! of the man in hand are two arrays of a fixed size in the core. Every expression is written in the twin's order, with
//! + - * / and sqrt alone; no f64 min, max, signum, round or %; no float is cast to an integer.
use crate::*;
use zrow::count_of;

/// A length under a nanometre is no direction (its square).
const EPS2: f64 = 1e-18;
/// The least turn is not defined for a line turned right round on itself; this close to it the frame is turned over.
const FLIP: f64 = 1e-6;

/// (ax, ay, az) made a unit vector, or (fx, fy, fz) when it has no length; and its length.
#[inline(always)]
fn unit(ax: f64, ay: f64, az: f64, fx: f64, fy: f64, fz: f64) -> (f64, f64, f64, f64) {
    let l2 = ax * ax + ay * ay + az * az;
    if l2 > EPS2 { let l = l2.sqrt(); (ax / l, ay / l, az / l, l) } else { (fx, fy, fz, 0.0) }
}
/// Some unit vector square to the unit vector u: the world's x made square to it, or its y where u lies near x.
#[inline(always)]
fn perp(ux: f64, uy: f64, uz: f64) -> (f64, f64, f64) {
    if ux * ux < 0.5 { let (x, y, z, _) = unit(1.0 - ux * ux, -ux * uy, -ux * uz, 0.0, 0.0, 1.0); (x, y, z) }
    else { let (x, y, z, _) = unit(-uy * ux, 1.0 - uy * uy, -uy * uz, 0.0, 0.0, 1.0); (x, y, z) }
}
/// (ax, ay, az) made square to the unit vector u, and a unit: what is left of a when its part along u is taken away.
#[inline(always)]
fn square(ax: f64, ay: f64, az: f64, ux: f64, uy: f64, uz: f64) -> (f64, f64, f64) {
    let d = ax * ux + ay * uy + az * uz;
    let bx = ax - d * ux; let by = ay - d * uy; let bz = az - d * uz;
    let l2 = bx * bx + by * by + bz * bz;
    if l2 > EPS2 { let l = l2.sqrt(); (bx / l, by / l, bz / l) } else { perp(ux, uy, uz) }
}
/// A bone's frame from its side Y, its line Z and its origin: the front is X = Y x Z.
#[inline(always)]
fn put(f: &mut [f64; NF], b: usize, yx: f64, yy: f64, yz: f64, zx: f64, zy: f64, zz: f64, ox: f64, oy: f64, oz: f64) {
    let o = b * 12;
    f[o] = yy * zz - yz * zy; f[o + 1] = yz * zx - yx * zz; f[o + 2] = yx * zy - yy * zx;
    f[o + 3] = yx; f[o + 4] = yy; f[o + 5] = yz;
    f[o + 6] = zx; f[o + 7] = zy; f[o + 8] = zz;
    f[o + 9] = ox; f[o + 10] = oy; f[o + 11] = oz;
}

/// THE TRUNK, from the joints j at o: the pelvis, the chest and the neck (rig-core.js trunk).
fn trunk(f: &mut [f64; NF], ln: &mut [f64; NB], j: &[f64], o: usize) {
    let px = j[o]; let py = j[o + 1]; let pz = j[o + 2]; let cx = j[o + 3]; let cy = j[o + 4]; let cz = j[o + 5];
    let (ux, uy, uz, lt) = unit(cx - px, cy - py, cz - pz, 0.0, 0.0, 1.0);
    let (hx, hy, hz) = square(j[o + 36] - j[o + 27], j[o + 37] - j[o + 28], j[o + 38] - j[o + 29], ux, uy, uz);
    put(f, PELVIS, hx, hy, hz, ux, uy, uz, px, py, pz); ln[PELVIS] = lt;
    let (sx, sy, sz) = square(j[o + 18] - j[o + 9], j[o + 19] - j[o + 10], j[o + 20] - j[o + 11], ux, uy, uz);
    put(f, CHEST, sx, sy, sz, ux, uy, uz, cx, cy, cz); ln[CHEST] = lt;
    let (nx, ny, nz, lnk) = unit(j[o + 6] - cx, j[o + 7] - cy, j[o + 8] - cz, ux, uy, uz);
    let (rx, ry, rz) = square(sx, sy, sz, nx, ny, nz);
    put(f, NECK, rx, ry, rz, nx, ny, nz, cx, cy, cz); ln[NECK] = lnk;
}

/// A LIMB, q of the four: its top, upper and lower bones and its hand or boot (rig-core.js limb). r: the limbs' rest
/// frames as their parents saw them; ft at fo: his boot (a leg only).
fn limb(f: &mut [f64; NF], ln: &mut [f64; NB], r: &[f64], q: usize, j: &[f64], o: usize, ft: &[f64], fo: usize) {
    let m = &LIMBS[q];
    let top = m.top; let p = m.parent * 12; let rr = q * 9; let fold = m.fold;
    let a = o + m.a * 3; let b = o + m.b * 3; let c = o + m.c * 3;
    let ax = j[a]; let ay = j[a + 1]; let az = j[a + 2];
    let bx = j[b]; let by = j[b + 1]; let bz = j[b + 2];
    let cx = j[c]; let cy = j[c + 1]; let cz = j[c + 2];
    // the limb's rest side and line as its parent carries them now
    let ypx = f[p] * r[rr + 3] + f[p + 3] * r[rr + 4] + f[p + 6] * r[rr + 5];
    let ypy = f[p + 1] * r[rr + 3] + f[p + 4] * r[rr + 4] + f[p + 7] * r[rr + 5];
    let ypz = f[p + 2] * r[rr + 3] + f[p + 5] * r[rr + 4] + f[p + 8] * r[rr + 5];
    let zpx = f[p] * r[rr + 6] + f[p + 3] * r[rr + 7] + f[p + 6] * r[rr + 8];
    let zpy = f[p + 1] * r[rr + 6] + f[p + 4] * r[rr + 7] + f[p + 7] * r[rr + 8];
    let zpz = f[p + 2] * r[rr + 6] + f[p + 5] * r[rr + 7] + f[p + 8] * r[rr + 8];
    // his upper bone's line, and his lower's
    let (zx, zy, zz, l1) = unit(bx - ax, by - ay, bz - az, zpx, zpy, zpz);
    let (wx, wy, wz, l2) = unit(cx - bx, cy - by, cz - bz, zx, zy, zz);
    // THE SWING: the least turn that lays the carried line on his line, applied to the carried side
    let c1 = 1.0 + (zpx * zx + zpy * zy + zpz * zz);
    let mut tx = -ypx; let mut ty = -ypy; let mut tz = -ypz;
    if c1 > FLIP {
        let qx = zpy * zz - zpz * zy; let qy = zpz * zx - zpx * zz; let qz = zpx * zy - zpy * zx;
        let sx = qy * ypz - qz * ypy; let sy = qz * ypx - qx * ypz; let sz = qx * ypy - qy * ypx;
        let ux = qy * sz - qz * sy; let uy = qz * sx - qx * sz; let uz = qx * sy - qy * sx;
        tx = ypx + sx + ux / c1; ty = ypy + sy + uy / c1; tz = ypz + sz + uz / c1;
    }
    let (sx, sy, sz) = square(tx, ty, tz, zx, zy, zz);
    put(f, top, sx, sy, sz, zx, zy, zz, ax, ay, az); ln[top] = l1;
    // THE BEND: the hinge square to both bones, counted by how bent the limb is
    let mut w = (1.0 - (zx * wx + zy * wy + zz * wz) - BEND0) / (BEND1 - BEND0);
    if !(w > 0.0) { w = 0.0; }
    if w > 1.0 { w = 1.0; }
    w = w * w * (3.0 - 2.0 * w);
    let nx = (zy * wz - zz * wy) * fold; let ny = (zz * wx - zx * wz) * fold; let nz = (zx * wy - zy * wx) * fold;
    let n2 = nx * nx + ny * ny + nz * nz;
    let mut yx = sx; let mut yy = sy; let mut yz = sz;
    if w > 0.0 && n2 > EPS2 {
        let nl = n2.sqrt(); let u = 1.0 - w;
        let (mx, my, mz, _) = unit(u * sx + w * (nx / nl), u * sy + w * (ny / nl), u * sz + w * (nz / nl), sx, sy, sz);
        let (gx, gy, gz) = square(mx, my, mz, zx, zy, zz);
        yx = gx; yy = gy; yz = gz;
    }
    put(f, top + 1, yx, yy, yz, zx, zy, zz, ax, ay, az); ln[top + 1] = l1;
    // the lower bone: the same hinge, made square to its own line
    let (vx, vy, vz) = square(yx, yy, yz, wx, wy, wz);
    put(f, top + 2, vx, vy, vz, wx, wy, wz, bx, by, bz); ln[top + 2] = l2;
    if !m.boot {
        // his hand goes with his forearm
        put(f, top + 3, vx, vy, vz, wx, wy, wz, cx, cy, cz); ln[top + 3] = 0.0;
        return;
    }
    // HIS BOOT lies the way it points: its front that way, its up the way its top is said to face made square to it
    let k = (top + 2) * 12;
    let (ex, ey, ez, _) = unit(ft[fo], ft[fo + 1], ft[fo + 2], f[k], f[k + 1], f[k + 2]);
    let (ux, uy, uz) = square(ft[fo + 4], ft[fo + 5], ft[fo + 6], ex, ey, ez);
    put(f, top + 3, uy * ez - uz * ey, uz * ex - ux * ez, ux * ey - uy * ex, ux, uy, uz, cx, cy, cz + ft[fo + 3]); ln[top + 3] = 0.0;
}

/// THE REST TABLES, from the rest pose: what "no twist" is for each limb, then every bone's rest frame and length, made
/// by the same functions that make a man's (rig-core.js restTables).
fn rest_tables(z: &mut Store, f: &mut [f64; NF], ln: &mut [f64; NB]) {
    trunk(f, ln, &z.rj[..], 0);
    for q in 0..4 {
        let m = &LIMBS[q];
        let p = m.parent * 12; let rr = q * 9; let a = m.a * 3; let b = m.b * 3;
        let j = &z.rj;
        let (zx, zy, zz, _) = unit(j[b] - j[a], j[b + 1] - j[a + 1], j[b + 2] - j[a + 2], 0.0, 0.0, -1.0);
        let (xx, xy, xz) = square(f[p], f[p + 1], f[p + 2], zx, zy, zz);
        let yx = zy * xz - zz * xy; let yy = zz * xx - zx * xz; let yz = zx * xy - zy * xx;
        z.rel[rr] = f[p] * xx + f[p + 1] * xy + f[p + 2] * xz; z.rel[rr + 1] = f[p + 3] * xx + f[p + 4] * xy + f[p + 5] * xz; z.rel[rr + 2] = f[p + 6] * xx + f[p + 7] * xy + f[p + 8] * xz;
        z.rel[rr + 3] = f[p] * yx + f[p + 1] * yy + f[p + 2] * yz; z.rel[rr + 4] = f[p + 3] * yx + f[p + 4] * yy + f[p + 5] * yz; z.rel[rr + 5] = f[p + 6] * yx + f[p + 7] * yy + f[p + 8] * yz;
        z.rel[rr + 6] = f[p] * zx + f[p + 1] * zy + f[p + 2] * zz; z.rel[rr + 7] = f[p + 3] * zx + f[p + 4] * zy + f[p + 5] * zz; z.rel[rr + 8] = f[p + 6] * zx + f[p + 7] * zy + f[p + 8] * zz;
    }
    for q in 0..4 { limb(f, ln, &z.rel[..], q, &z.rj[..], 0, &z.rf[..], if q == 3 { 7 } else { 0 }); }
    for k in 0..NF { z.rest[k] = f[k]; }
    for b in 0..NB { z.rlen[b] = ln[b]; }
}

/// THE MATRICES of man i, from his frames (rig-core.js palette): A = [X sx, Y sy, Z sl] * transpose(rest axes) and
/// t = (origin - the frame's origin point) - A * rest origin, stored to 32 bits.
fn palette(z: &mut Store, f: &[f64; NF], ln: &[f64; NB], i: usize) {
    let ox = z.ctrl[T_OX]; let oy = z.ctrl[T_OY]; let oz = z.ctrl[T_OZ];
    let p0 = i * NF; let s0 = i * NB * 2;
    for b in 0..NB {
        let k = b * 12; let p = p0 + k; let l0 = z.rlen[b];
        let sx = z.sz[s0 + b * 2];
        let mut sy = z.sz[s0 + b * 2 + 1]; let mut sl = sx;
        if l0 > 0.0 { sl = ln[b] / l0; } else { sy = sx; }
        let xx = f[k] * sx; let xy = f[k + 1] * sx; let xz = f[k + 2] * sx;
        let yx = f[k + 3] * sy; let yy = f[k + 4] * sy; let yz = f[k + 5] * sy;
        let zx = f[k + 6] * sl; let zy = f[k + 7] * sl; let zz = f[k + 8] * sl;
        let r = &z.rest;
        let a00 = xx * r[k] + yx * r[k + 3] + zx * r[k + 6]; let a01 = xx * r[k + 1] + yx * r[k + 4] + zx * r[k + 7]; let a02 = xx * r[k + 2] + yx * r[k + 5] + zx * r[k + 8];
        let a10 = xy * r[k] + yy * r[k + 3] + zy * r[k + 6]; let a11 = xy * r[k + 1] + yy * r[k + 4] + zy * r[k + 7]; let a12 = xy * r[k + 2] + yy * r[k + 5] + zy * r[k + 8];
        let a20 = xz * r[k] + yz * r[k + 3] + zz * r[k + 6]; let a21 = xz * r[k + 1] + yz * r[k + 4] + zz * r[k + 7]; let a22 = xz * r[k + 2] + yz * r[k + 5] + zz * r[k + 8];
        let qx = r[k + 9]; let qy = r[k + 10]; let qz = r[k + 11];
        z.pal[p] = a00 as f32; z.pal[p + 1] = a01 as f32; z.pal[p + 2] = a02 as f32; z.pal[p + 3] = ((f[k + 9] - ox) - (a00 * qx + a01 * qy + a02 * qz)) as f32;
        z.pal[p + 4] = a10 as f32; z.pal[p + 5] = a11 as f32; z.pal[p + 6] = a12 as f32; z.pal[p + 7] = ((f[k + 10] - oy) - (a10 * qx + a11 * qy + a12 * qz)) as f32;
        z.pal[p + 8] = a20 as f32; z.pal[p + 9] = a21 as f32; z.pal[p + 10] = a22 as f32; z.pal[p + 11] = ((f[k + 11] - oz) - (a20 * qx + a21 * qy + a22 * qz)) as f32;
    }
}

impl Core {
    /// The phase: the rest tables when the rest pose was written, then every man's matrices.
    pub fn pose(&mut self) {
        let Core { z, f, ln } = self;
        if z.ctrl[T_REST] != 0.0 { rest_tables(z, f, ln); z.ctrl[T_REST] = 0.0; }
        let n = count_of(z.ctrl[T_N]);
        for i in 0..n {
            let o = i * 51;
            trunk(f, ln, &z.jt[..], o);
            for q in 0..4 { limb(f, ln, &z.rel[..], q, &z.jt[..], o, &z.ft[..], i * 14 + if q == 3 { 7 } else { 0 }); }
            palette(z, f, ln, i);
        }
    }
}
