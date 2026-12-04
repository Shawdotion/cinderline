//! zcrowd's phases: z-core.js's twin(), expression for expression (the twin is their definition: read its comments for
//! the why of each step; these say only where the translation needed care).
//!
//! Nothing here allocates (the lint checks); everything is a column the host bound or scratch sized at bind. The
//! arithmetic is HYBRID §5.4's: + - * / and sqrt on f64 in the twin's order; f32 columns read as f64 and stored with
//! `as f32` (round to nearest, as a Float32Array store); the kit's clamp; every index of a float a floor of a clamped
//! value; Math.imul's low 32 bits as wrapping_mul; Uint32Array counters as wrapping adds. Where the twin reads past a
//! view's end it gets undefined, which only the walk raster's test can meet (a raster smaller than the map says):
//! there `get` answers blocked, as undefined !== 0 does.
use crate::*;
use dmath::clamp;
use zrow::count_of;

/// The bucket of a cell: the twin's Math.imul hash, the same low bits.
#[inline(always)]
fn bucket(cx: i32, cy: i32, mask: usize) -> usize {
    (((cx as u32).wrapping_mul(0x9e37_79b1) ^ (cy as u32).wrapping_mul(0x85eb_ca77)) as usize) & mask
}
/// The cell of a coordinate, clamped to the map first.
#[inline(always)]
fn cell_of(v: f64, hi: f64, c: f64) -> i32 { (clamp(v, 0.0, hi) / c).floor() as i32 }

/// Off the map, or a blocked cell of the 0.5 m walk raster (1 blocked, 0 free; past the raster's end blocked).
#[inline(always)]
fn blocked(blk: &[u8], w: f64, h: f64, rc: f64, rgw: usize, rgh: usize, x: f64, y: f64) -> bool {
    if !(x >= 0.0 && y >= 0.0 && x < w && y < h) { return true; }
    let fx = (x / rc).floor();
    let fy = (y / rc).floor();
    if fx >= rgw as f64 || fy >= rgh as f64 { return true; }
    if !(fx >= 0.0 && fy >= 0.0) { return true; }
    let i = fy.floor() as usize * rgw + fx.floor() as usize;
    match blk.get(i) { Some(&b) => b != 0, None => true }
}

/// A coordinate's 16 m square along one axis, clamped to the map first (the twin's Math.floor(clamp(v, 0, hi)/q)).
#[inline(always)]
fn sq_of(v: f64, hi: f64, q: f64) -> i64 { (clamp(v, 0.0, hi) / q).floor() as i64 }
/// The 16 m square of a point, clamped into the field's squares as the men index clamps a man off its edge.
#[inline(always)]
fn square_of(x: f64, y: f64, w: f64, h: f64, q: f64, gw: i64, gh: i64) -> usize {
    let mut sx = sq_of(x, w, q);
    let mut sy = sq_of(y, h, q);
    if sx > gw - 1 { sx = gw - 1; }
    if sy > gh - 1 { sy = gh - 1; }
    (sy * gw + sx) as usize
}

/// The map's walls as the step reads them.
#[derive(Clone, Copy)]
struct Walls { w: f64, h: f64, rc: f64, rgw: usize, rgh: usize }

impl Core {
    /// The step's cells, from where each row stood when the step began (px, py) and the men's discs (mx, my), which
    /// nothing writes within a step.
    pub fn scratch(&mut self) {
        let Core { z, mask, mmask, head, fill, order, rcx, rcy, rb, mhead, mfill, morder, mcx, mcy, mb, .. } = self;
        let n = count_of(z.ctrl[T_N]); let m = count_of(z.ctrl[T_M]);
        let w = z.ctrl[T_W]; let h = z.ctrl[T_H]; let c = z.param[P_CELL];
        let nb = *mask + 1; let nbm = *mmask + 1;
        for b in 0..nb + 1 { head[b] = 0; }
        for i in 0..n {
            if z.flag[i] & ON == 0 { continue; }
            let cx = cell_of(z.px[i], w, c); let cy = cell_of(z.py[i], h, c); let b = bucket(cx, cy, *mask);
            rcx[i] = cx; rcy[i] = cy; rb[i] = b as u32;
            head[b + 1] = head[b + 1].wrapping_add(1);
        }
        for b in 0..nb { head[b + 1] = head[b + 1].wrapping_add(head[b]); }
        for b in 0..nb { fill[b] = head[b]; }
        for i in 0..n {
            if z.flag[i] & ON == 0 { continue; }
            let b = rb[i] as usize; let p = fill[b];
            order[p as usize] = i as u32; fill[b] = p.wrapping_add(1);
        }
        for b in 0..nbm + 1 { mhead[b] = 0; }
        for j in 0..m {
            let cx = cell_of(z.mx[j], w, c); let cy = cell_of(z.my[j], h, c); let b = bucket(cx, cy, *mmask);
            mcx[j] = cx; mcy[j] = cy; mb[j] = b as u32;
            mhead[b + 1] = mhead[b + 1].wrapping_add(1);
        }
        for b in 0..nbm { mhead[b + 1] = mhead[b + 1].wrapping_add(mhead[b]); }
        for b in 0..nbm { mfill[b] = mhead[b]; }
        for j in 0..m {
            let b = mb[j] as usize; let p = mfill[b];
            morder[p as usize] = j as u32; mfill[b] = p.wrapping_add(1);
        }
    }

    /// The step's start: dt and the tick, the lists emptied, where everyone stood, the men's outputs cleared, the
    /// cells, and the density round each man.
    pub fn begin(&mut self, dt: f64) {
        {
            let z = &mut self.z;
            z.ctrl[T_DT] = dt;
            z.ctrl[T_TICK] = z.ctrl[T_TICK] + 1.0;
            z.ctrl[T_NCT] = 0.0;
            z.count[K_ROOM] = 0;
            let n = count_of(z.ctrl[T_N]);
            for i in 0..n { z.px[i] = z.x[i]; z.py[i] = z.y[i]; }
            let m = count_of(z.ctrl[T_M]);
            for j in 0..m { z.mdx[j] = 0.0; z.mdy[j] = 0.0; z.mcnt[j] = 0; }
        }
        self.scratch();
        let Core { z, mask, head, order, rcx, rcy, mcx, mcy, .. } = self;
        let m = count_of(z.ctrl[T_M]);
        let area = 9.0 * z.param[P_CELL] * z.param[P_CELL]; let down_share = z.param[P_DOWNSHARE];
        for j in 0..m {
            let qx0 = mcx[j]; let qy0 = mcy[j];
            let mut dens = 1.0;
            for oy in -1i32..2 {
                for ox in -1i32..2 {
                    let qx = qx0 + ox; let qy = qy0 + oy; let b = bucket(qx, qy, *mask);
                    let p1 = head[b + 1] as usize;
                    for p in head[b] as usize..p1 {
                        let i = order[p] as usize;
                        if rcx[i] != qx || rcy[i] != qy { continue; }
                        dens = dens + if z.flag[i] & DOWN != 0 { down_share } else { 1.0 };
                    }
                }
            }
            z.mrho[j] = (dens / area) as f32;
        }
    }

    /// The body: desire, legs and walls for every row on the map that nobody holds; the contacts (the Gauss-Seidel
    /// passes, or the Jacobi variant's); the heading.
    pub fn step(&mut self) {
        let n = count_of(self.z.ctrl[T_N]);
        let wl = Walls { w: self.z.ctrl[T_W], h: self.z.ctrl[T_H], rc: self.z.ctrl[T_RCELL],
                         rgw: count_of(self.z.ctrl[T_RGW]), rgh: count_of(self.z.ctrl[T_RGH]) };
        self.legs(n, wl);
        for k in 0..n { self.z.cnt[k] = 0; }
        let jac = count_of(self.z.param[P_JACOBI]);
        if jac > 0 {
            let m = count_of(self.z.ctrl[T_M]);
            let rs = count_of(self.z.param[P_JSPLIT]);
            let omega = self.z.param[P_OMEGA];
            self.jacobi(n, m, jac, omega, if rs > 0 { rs } else { 1 }, wl);
        } else {
            let it0 = count_of(self.z.param[P_ITERS]);
            let iters = if it0 > 0 { it0 } else { 1 };
            for it in 0..iters { self.pass(n, it == 0, wl); }
        }
        let z = &mut self.z;
        let head_min = z.param[P_HEADMIN];
        for k in 0..n {
            let f = z.flag[k];
            if f & ON == 0 { continue; }
            let vx = z.vx[k] as f64; let vy = z.vy[k] as f64; let s = (vx * vx + vy * vy).sqrt();
            if s > head_min { z.hx[k] = (vx / s) as f32; z.hy[k] = (vy / s) as f32; }
            else if f & LOOK != 0 {
                let lx = z.lx[k] as f64; let ly = z.ly[k] as f64; let l = (lx * lx + ly * ly).sqrt();
                if l > 1e-6 { z.hx[k] = (lx / l) as f32; z.hy[k] = (ly / l) as f32; z.count[K_LOOKH] = z.count[K_LOOKH].wrapping_add(1); }
            }
        }
        z.count[K_STEPS] = z.count[K_STEPS].wrapping_add(1);
    }

    /// 1-3: desire (density, drift, arrival), legs, walls.
    fn legs(&mut self, n: usize, wl: Walls) {
        let Core { z, mask, head, order, rcx, rcy, .. } = self;
        let dt = z.ctrl[T_DT]; let t = z.ctrl[T_T];
        let tau = z.param[P_TAU]; let amax = z.param[P_AMAX]; let cell = z.param[P_CELL];
        let damp = z.param[P_DRIFT]; let hamp = z.param[P_HAMP];
        let wstep = z.param[P_WSTEP]; let phs = z.param[P_PHS]; let arrive = z.param[P_ARRIVE];
        let down_share = z.param[P_DOWNSHARE];
        let wn = count_of(z.param[P_WN]); let sn = count_of(z.param[P_SN]);
        let wn_top = wn as f64 - 1.0; let snf = sn as f64; let sn_top = sn as f64 - 1.0;
        let area = 9.0 * cell * cell; let amax2 = amax * amax;
        let (w, h, rc, rgw, rgh) = (wl.w, wl.h, wl.rc, wl.rgw, wl.rgh);
        for k in 0..n {
            let f = z.flag[k];
            if f & ON == 0 { continue; }
            if f & PIN != 0 { z.count[K_PINNED] = z.count[K_PINNED].wrapping_add(1); continue; }
            let x0 = z.x[k]; let y0 = z.y[k];
            let mut vdx = 0.0; let mut vdy = 0.0;
            if f & DOWN != 0 { z.count[K_DOWN] = z.count[K_DOWN].wrapping_add(1); }
            else if f & DESIRE != 0 {
                let dx = z.tx[k] - x0; let dy = z.ty[k] - y0; let l = (dx * dx + dy * dy).sqrt();
                if l > 1e-6 {
                    let qx0 = rcx[k]; let qy0 = rcy[k];
                    let mut dens = 0.0;
                    for oy in -1i32..2 {
                        for ox in -1i32..2 {
                            let qx = qx0 + ox; let qy = qy0 + oy; let b = bucket(qx, qy, *mask);
                            let p1 = head[b + 1] as usize;
                            for p in head[b] as usize..p1 {
                                let j = order[p] as usize;
                                if rcx[j] != qx || rcy[j] != qy { continue; }
                                dens = dens + if z.flag[j] & DOWN != 0 { down_share } else { 1.0 };
                            }
                        }
                    }
                    let rho = dens / area;
                    let fac = z.wtab[clamp(rho / wstep, 0.0, wn_top).floor() as usize];
                    let mut ux = dx / l; let mut uy = dy / l;
                    let ds = z.drift[k] as f64;
                    if ds > 0.0 {
                        let hsh = (z.zid[k].wrapping_add(1).wrapping_mul(2_654_435_761u32) as f64) / 4294967296.0;
                        let ph = (t * 0.45 + (z.zid[k] as f64) * 1.7) * phs;
                        let qf = (ph / snf).floor(); let fr = ph - qf * snf;
                        let st = z.stab[clamp(fr, 0.0, sn_top).floor() as usize];
                        let kd = ((hsh - 0.5) * hamp + st * damp) * ds;
                        let pxx = -uy; let pyy = ux;
                        let u2x = ux + pxx * kd; let u2y = uy + pyy * kd; let n2 = (u2x * u2x + u2y * u2y).sqrt();
                        if n2 > 1e-9 { ux = u2x / n2; uy = u2y / n2; }
                    }
                    let mut sp = (z.vmax[k] as f64) * fac;
                    if l < arrive { sp = sp * (l / arrive); z.count[K_ARRIVE] = z.count[K_ARRIVE].wrapping_add(1); }
                    vdx = ux * sp; vdy = uy * sp;
                    z.count[K_DESIRE] = z.count[K_DESIRE].wrapping_add(1);
                    if f & LOW != 0 { z.count[K_LOW] = z.count[K_LOW].wrapping_add(1); }
                }
            }
            let vx0 = z.vx[k] as f64; let vy0 = z.vy[k] as f64;
            let mut ax = (vdx - vx0) / tau; let mut ay = (vdy - vy0) / tau;
            let a2 = ax * ax + ay * ay;
            if a2 > amax2 { let s = amax / a2.sqrt(); ax = ax * s; ay = ay * s; }
            z.vx[k] = (vx0 + ax * dt) as f32; z.vy[k] = (vy0 + ay * dt) as f32;
            let vx1 = z.vx[k] as f64; let vy1 = z.vy[k] as f64;
            if vx1 == 0.0 && vy1 == 0.0 { continue; }
            let nx = x0 + vx1 * dt; let ny = y0 + vy1 * dt;
            if !blocked(z.blk, w, h, rc, rgw, rgh, nx, ny) { z.x[k] = nx; z.y[k] = ny; }
            else if !blocked(z.blk, w, h, rc, rgw, rgh, nx, y0) { z.x[k] = nx; z.vy[k] = 0.0; z.count[K_SLIDE] = z.count[K_SLIDE].wrapping_add(1); }
            else if !blocked(z.blk, w, h, rc, rgw, rgh, x0, ny) { z.y[k] = ny; z.vx[k] = 0.0; z.count[K_SLIDE] = z.count[K_SLIDE].wrapping_add(1); }
            else { z.vx[k] = 0.0; z.vy[k] = 0.0; z.count[K_STOP] = z.count[K_STOP].wrapping_add(1); }
        }
    }

    /// 4: one Gauss-Seidel pass of the contacts in row order (each pair once, the later met from the earlier); the
    /// first lists and counts them.
    fn pass(&mut self, n: usize, first: bool, wl: Walls) {
        let Core { z, mask, mmask, head, order, rcx, rcy, mhead, morder, mcx, mcy, .. } = self;
        let (w, h, rc, rgw, rgh) = (wl.w, wl.h, wl.rc, wl.rgw, wl.rgh);
        let ccap = z.crow.len();
        for k in 0..n {
            let fk = z.flag[k];
            if fk & ON == 0 { continue; }
            let down_k = fk & DOWN != 0; let pin_k = fk & PIN != 0;
            let qx0 = rcx[k]; let qy0 = rcy[k];
            for oy in -1i32..2 {
                for ox in -1i32..2 {
                    let qx = qx0 + ox; let qy = qy0 + oy; let b = bucket(qx, qy, *mask);
                    let p1 = head[b + 1] as usize;
                    for p in head[b] as usize..p1 {
                        let j = order[p] as usize;
                        if j <= k || rcx[j] != qx || rcy[j] != qy { continue; }
                        let fj = z.flag[j];
                        if (fj & DOWN != 0) != down_k { continue; }
                        let pin_j = fj & PIN != 0;
                        if pin_k && pin_j { continue; }
                        let ex = z.x[k] - z.x[j]; let ey = z.y[k] - z.y[j];
                        let r = (z.rad[k] as f64) + (z.rad[j] as f64); let d2 = ex * ex + ey * ey;
                        if d2 < r * r && d2 > 1e-12 {
                            let d = d2.sqrt(); let o = r - d; let ux = ex / d; let uy = ey / d;
                            let mut sk = 0.5; let mut sj = 0.5;
                            if pin_k { sk = 0.0; sj = 1.0; }
                            else if pin_j { sk = 1.0; sj = 0.0; }
                            if sk > 0.0 && blocked(z.blk, w, h, rc, rgw, rgh, z.x[k] + ux * o * sk, z.y[k] + uy * o * sk) {
                                sk = 0.0; if !pin_j { sj = 1.0; } z.count[K_WALL] = z.count[K_WALL].wrapping_add(1);
                            }
                            if sj > 0.0 && blocked(z.blk, w, h, rc, rgw, rgh, z.x[j] - ux * o * sj, z.y[j] - uy * o * sj) {
                                sj = 0.0; z.count[K_WALL] = z.count[K_WALL].wrapping_add(1);
                                if !pin_k && sk < 1.0 && !blocked(z.blk, w, h, rc, rgw, rgh, z.x[k] + ux * o, z.y[k] + uy * o) { sk = 1.0; }
                            }
                            if sk > 0.0 { z.x[k] = z.x[k] + ux * o * sk; z.y[k] = z.y[k] + uy * o * sk; }
                            if sj > 0.0 { z.x[j] = z.x[j] - ux * o * sj; z.y[j] = z.y[j] - uy * o * sj; }
                            if first {
                                if pin_k || pin_j { z.count[K_PINNED] = z.count[K_PINNED].wrapping_add(1); }
                                if z.cnt[k] < 255 { z.cnt[k] = z.cnt[k] + 1; }
                                if z.cnt[j] < 255 { z.cnt[j] = z.cnt[j] + 1; }
                                z.count[K_ROWC] = z.count[K_ROWC].wrapping_add(1);
                            }
                        }
                    }
                }
            }
            if down_k { continue; }
            for oy in -1i32..2 {
                for ox in -1i32..2 {
                    let qx = qx0 + ox; let qy = qy0 + oy; let b = bucket(qx, qy, *mmask);
                    let p1 = mhead[b + 1] as usize;
                    for p in mhead[b] as usize..p1 {
                        let j = morder[p] as usize;
                        if mcx[j] != qx || mcy[j] != qy { continue; }
                        let mxw = z.mx[j] + z.mdx[j]; let myw = z.my[j] + z.mdy[j];
                        let ex = z.x[k] - mxw; let ey = z.y[k] - myw;
                        let r = (z.rad[k] as f64) + (z.mr[j] as f64); let d2 = ex * ex + ey * ey;
                        if d2 < r * r && d2 > 1e-12 {
                            let d = d2.sqrt(); let o = r - d; let ux = ex / d; let uy = ey / d;
                            let mut sr = 0.0; let mut sm = 1.0;
                            if !pin_k {
                                let mm = z.mm[j] as f64; let ma = z.mass[k] as f64; let tot = mm + ma;
                                if tot > 0.0 { sr = mm / tot; sm = ma / tot; } else { sr = 0.5; sm = 0.5; }
                            }
                            if first {
                                if pin_k { z.count[K_PINNED] = z.count[K_PINNED].wrapping_add(1); }
                                let q = count_of(z.ctrl[T_NCT]);
                                if q < ccap {
                                    z.crow[q] = k as u32; z.cman[q] = j as u32;
                                    z.cnx[q] = ux as f32; z.cny[q] = uy as f32; z.cov[q] = o as f32;
                                    z.ctrl[T_NCT] = (q + 1) as f64;
                                } else {
                                    z.count[K_ROOM] = z.count[K_ROOM] | ROOM_CONTACTS;
                                    z.count[K_DROPPED] = z.count[K_DROPPED].wrapping_add(1);
                                }
                                if z.mcnt[j] < 65535 { z.mcnt[j] = z.mcnt[j] + 1; }
                                if z.cnt[k] < 255 { z.cnt[k] = z.cnt[k] + 1; }
                                z.count[K_MANC] = z.count[K_MANC].wrapping_add(1);
                            }
                            if sr > 0.0 && blocked(z.blk, w, h, rc, rgw, rgh, z.x[k] + ux * o * sr, z.y[k] + uy * o * sr) {
                                sr = 0.0; sm = 1.0; z.count[K_WALL] = z.count[K_WALL].wrapping_add(1);
                            }
                            if sr > 0.0 { z.x[k] = z.x[k] + ux * o * sr; z.y[k] = z.y[k] + uy * o * sr; }
                            z.mdx[j] = z.mdx[j] - ux * o * sm; z.mdy[j] = z.mdy[j] - uy * o * sm;
                        }
                    }
                }
            }
        }
    }

    /// 4, the Jacobi variant: `passes` gathers against where everybody stood when each began, then the averaged
    /// corrections applied times omega. The rows are gathered by ranges, last first.
    fn jacobi(&mut self, n: usize, m: usize, passes: usize, omega: f64, ranges: usize, wl: Walls) {
        let ccap = self.z.crow.len();
        for it in 0..passes {
            let first = it == 0;
            for k in 0..n { self.jdx[k] = 0.0; self.jdy[k] = 0.0; self.jn[k] = 0; }
            for j in 0..m { self.mjdx[j] = 0.0; self.mjdy[j] = 0.0; self.mjn[j] = 0; }
            let mut r = ranges;
            while r > 0 {
                r -= 1;
                let k0 = n * r / ranges; let k1 = n * (r + 1) / ranges;
                for k in k0..k1 { self.gather_row(k, first, wl); }
            }
            for j in 0..m { self.gather_man(j, first, ccap, wl); }
            let (w, h, rc, rgw, rgh) = (wl.w, wl.h, wl.rc, wl.rgw, wl.rgh);
            let z = &mut self.z;
            for k in 0..n {
                let c = self.jn[k];
                if c == 0 { continue; }
                let s = omega / (c as f64); let x0 = z.x[k]; let y0 = z.y[k];
                let nx = x0 + self.jdx[k] * s; let ny = y0 + self.jdy[k] * s;
                if !blocked(z.blk, w, h, rc, rgw, rgh, nx, ny) { z.x[k] = nx; z.y[k] = ny; }
                else if !blocked(z.blk, w, h, rc, rgw, rgh, nx, y0) { z.x[k] = nx; }
                else if !blocked(z.blk, w, h, rc, rgw, rgh, x0, ny) { z.y[k] = ny; }
            }
            for j in 0..m {
                let c = self.mjn[j];
                if c == 0 { continue; }
                let s = omega / (c as f64);
                z.mdx[j] = z.mdx[j] + self.mjdx[j] * s; z.mdy[j] = z.mdy[j] + self.mjdy[j] * s;
            }
        }
    }

    /// A row's corrections from the rows and men in the 3 x 3 cells round it, each pair reckoned from its earlier
    /// row's side.
    fn gather_row(&mut self, k: usize, first: bool, wl: Walls) {
        let Core { z, mask, mmask, head, order, rcx, rcy, mhead, morder, mcx, mcy, jdx, jdy, jn, .. } = self;
        let (w, h, rc, rgw, rgh) = (wl.w, wl.h, wl.rc, wl.rgw, wl.rgh);
        let fk = z.flag[k];
        if fk & ON == 0 { return; }
        let down_k = fk & DOWN != 0; let pin_k = fk & PIN != 0;
        let qx0 = rcx[k]; let qy0 = rcy[k];
        let mut sx = 0.0; let mut sy = 0.0; let mut c: u32 = 0;
        for oy in -1i32..2 {
            for ox in -1i32..2 {
                let qx = qx0 + ox; let qy = qy0 + oy; let b = bucket(qx, qy, *mask);
                let p1 = head[b + 1] as usize;
                for p in head[b] as usize..p1 {
                    let j = order[p] as usize;
                    if j == k || rcx[j] != qx || rcy[j] != qy { continue; }
                    let fj = z.flag[j];
                    if (fj & DOWN != 0) != down_k { continue; }
                    let pin_j = fj & PIN != 0;
                    if pin_k && pin_j { continue; }
                    let lo = k < j;
                    let a = if lo { k } else { j }; let e = if lo { j } else { k };
                    let pin_a = if lo { pin_k } else { pin_j }; let pin_e = if lo { pin_j } else { pin_k };
                    let ex = z.x[a] - z.x[e]; let ey = z.y[a] - z.y[e];
                    let r = (z.rad[a] as f64) + (z.rad[e] as f64); let d2 = ex * ex + ey * ey;
                    if !(d2 < r * r && d2 > 1e-12) { continue; }
                    let d = d2.sqrt(); let o = r - d; let ux = ex / d; let uy = ey / d;
                    let mut sa = 0.5; let mut se = 0.5; let mut walls: u32 = 0;
                    if pin_a { sa = 0.0; se = 1.0; }
                    else if pin_e { sa = 1.0; se = 0.0; }
                    if sa > 0.0 && blocked(z.blk, w, h, rc, rgw, rgh, z.x[a] + ux * o * sa, z.y[a] + uy * o * sa) {
                        sa = 0.0; if !pin_e { se = 1.0; } walls += 1;
                    }
                    if se > 0.0 && blocked(z.blk, w, h, rc, rgw, rgh, z.x[e] - ux * o * se, z.y[e] - uy * o * se) {
                        se = 0.0; walls += 1;
                        if !pin_a && sa < 1.0 && !blocked(z.blk, w, h, rc, rgw, rgh, z.x[a] + ux * o, z.y[a] + uy * o) { sa = 1.0; }
                    }
                    if lo {
                        if sa > 0.0 { sx = sx + ux * o * sa; sy = sy + uy * o * sa; c += 1; }
                        z.count[K_WALL] = z.count[K_WALL].wrapping_add(walls);
                        if first {
                            if pin_a || pin_e { z.count[K_PINNED] = z.count[K_PINNED].wrapping_add(1); }
                            z.count[K_ROWC] = z.count[K_ROWC].wrapping_add(1);
                        }
                    } else if se > 0.0 { sx = sx - ux * o * se; sy = sy - uy * o * se; c += 1; }
                    if first && z.cnt[k] < 255 { z.cnt[k] = z.cnt[k] + 1; }
                }
            }
        }
        if !down_k {
            for oy in -1i32..2 {
                for ox in -1i32..2 {
                    let qx = qx0 + ox; let qy = qy0 + oy; let b = bucket(qx, qy, *mmask);
                    let p1 = mhead[b + 1] as usize;
                    for p in mhead[b] as usize..p1 {
                        let j = morder[p] as usize;
                        if mcx[j] != qx || mcy[j] != qy { continue; }
                        let mxw = z.mx[j] + z.mdx[j]; let myw = z.my[j] + z.mdy[j];
                        let ex = z.x[k] - mxw; let ey = z.y[k] - myw;
                        let r = (z.rad[k] as f64) + (z.mr[j] as f64); let d2 = ex * ex + ey * ey;
                        if !(d2 < r * r && d2 > 1e-12) { continue; }
                        let d = d2.sqrt(); let o = r - d; let ux = ex / d; let uy = ey / d;
                        let mut sr = 0.0;
                        if !pin_k {
                            let mm = z.mm[j] as f64; let ma = z.mass[k] as f64; let tot = mm + ma;
                            sr = if tot > 0.0 { mm / tot } else { 0.5 };
                        }
                        if sr > 0.0 && blocked(z.blk, w, h, rc, rgw, rgh, z.x[k] + ux * o * sr, z.y[k] + uy * o * sr) {
                            sr = 0.0; z.count[K_WALL] = z.count[K_WALL].wrapping_add(1);
                        }
                        if sr > 0.0 { sx = sx + ux * o * sr; sy = sy + uy * o * sr; c += 1; }
                        if first {
                            if pin_k { z.count[K_PINNED] = z.count[K_PINNED].wrapping_add(1); }
                            if z.cnt[k] < 255 { z.cnt[k] = z.cnt[k] + 1; }
                        }
                    }
                }
            }
        }
        jdx[k] = sx; jdy[k] = sy; jn[k] = c;
    }

    /// A man's share of his contacts with the rows round him (the fallen lie underfoot); the first pass lists them.
    fn gather_man(&mut self, j: usize, first: bool, ccap: usize, wl: Walls) {
        let Core { z, mask, head, order, rcx, rcy, mcx, mcy, mjdx, mjdy, mjn, .. } = self;
        let (w, h, rc, rgw, rgh) = (wl.w, wl.h, wl.rc, wl.rgw, wl.rgh);
        let qx0 = mcx[j]; let qy0 = mcy[j];
        let mxw = z.mx[j] + z.mdx[j]; let myw = z.my[j] + z.mdy[j];
        let mut sx = 0.0; let mut sy = 0.0; let mut c: u32 = 0;
        for oy in -1i32..2 {
            for ox in -1i32..2 {
                let qx = qx0 + ox; let qy = qy0 + oy; let b = bucket(qx, qy, *mask);
                let p1 = head[b + 1] as usize;
                for p in head[b] as usize..p1 {
                    let k = order[p] as usize;
                    if rcx[k] != qx || rcy[k] != qy { continue; }
                    let fk = z.flag[k];
                    if fk & DOWN != 0 { continue; }
                    let ex = z.x[k] - mxw; let ey = z.y[k] - myw;
                    let r = (z.rad[k] as f64) + (z.mr[j] as f64); let d2 = ex * ex + ey * ey;
                    if !(d2 < r * r && d2 > 1e-12) { continue; }
                    let d = d2.sqrt(); let o = r - d; let ux = ex / d; let uy = ey / d; let pin_k = fk & PIN != 0;
                    let mut sr = 0.0; let mut sm = 1.0;
                    if !pin_k {
                        let mm = z.mm[j] as f64; let ma = z.mass[k] as f64; let tot = mm + ma;
                        if tot > 0.0 { sr = mm / tot; sm = ma / tot; } else { sr = 0.5; sm = 0.5; }
                    }
                    if sr > 0.0 && blocked(z.blk, w, h, rc, rgw, rgh, z.x[k] + ux * o * sr, z.y[k] + uy * o * sr) { sm = 1.0; }
                    if sm > 0.0 { sx = sx - ux * o * sm; sy = sy - uy * o * sm; c += 1; }
                    if first {
                        let q = count_of(z.ctrl[T_NCT]);
                        if q < ccap {
                            z.crow[q] = k as u32; z.cman[q] = j as u32;
                            z.cnx[q] = ux as f32; z.cny[q] = uy as f32; z.cov[q] = o as f32;
                            z.ctrl[T_NCT] = (q + 1) as f64;
                        } else {
                            z.count[K_ROOM] = z.count[K_ROOM] | ROOM_CONTACTS;
                            z.count[K_DROPPED] = z.count[K_DROPPED].wrapping_add(1);
                        }
                        if z.mcnt[j] < 65535 { z.mcnt[j] = z.mcnt[j] + 1; }
                        z.count[K_MANC] = z.count[K_MANC].wrapping_add(1);
                    }
                }
            }
        }
        mjdx[j] = sx; mjdy[j] = sy; mjn[j] = c;
    }

    /// A counting sort of the rows on the map into the men index's 16 m squares.
    pub fn index16(&mut self) {
        let Core { z, sqfill, .. } = self;
        let n = count_of(z.ctrl[T_N]);
        let gwu = count_of(z.ctrl[T_GW16]); let ghu = count_of(z.ctrl[T_GH16]);
        let gw = gwu as i64; let gh = ghu as i64;
        let nsq = (gw * gh) as usize;
        let w = z.ctrl[T_W]; let h = z.ctrl[T_H]; let q = z.param[P_SQUARE];
        for s in 0..nsq + 1 { z.sqs[s] = 0; }
        for i in 0..n {
            if z.flag[i] & ON == 0 { continue; }
            let s = square_of(z.x[i], z.y[i], w, h, q, gw, gh);
            z.sqs[s + 1] = z.sqs[s + 1].wrapping_add(1);
        }
        for s in 0..nsq { z.sqs[s + 1] = z.sqs[s + 1].wrapping_add(z.sqs[s]); }
        for s in 0..nsq { sqfill[s] = z.sqs[s]; }
        for i in 0..n {
            if z.flag[i] & ON == 0 { continue; }
            let s = square_of(z.x[i], z.y[i], w, h, q, gw, gh); let p = sqfill[s];
            z.sqo[p as usize] = i as u32; sqfill[s] = p.wrapping_add(1);
        }
        z.ctrl[T_N16] = n as f64;
    }

    /// For each row thinking this step: the roused rows on the move within its radius, their heading sum and their
    /// mean excitation (the quorum's inputs).
    pub fn movers(&mut self) {
        let z = &mut self.z;
        let n = count_of(z.ctrl[T_N]);
        let gwu = count_of(z.ctrl[T_GW16]); let ghu = count_of(z.ctrl[T_GH16]);
        let gw = gwu as i64; let gh = ghu as i64;
        let w = z.ctrl[T_W]; let h = z.ctrl[T_H]; let q = z.param[P_SQUARE]; let mv = z.param[P_MOVING]; let mv2 = mv * mv;
        for i in 0..n {
            if z.flag[i] & DUE == 0 { continue; }
            z.count[K_MOVERS] = z.count[K_MOVERS].wrapping_add(1);
            let x0 = z.x[i]; let y0 = z.y[i]; let r = z.mvr[i] as f64; let r2 = r * r;
            let mut sx0 = sq_of(x0 - r, w, q); let mut sx1 = sq_of(x0 + r, w, q);
            let mut sy0 = sq_of(y0 - r, h, q); let mut sy1 = sq_of(y0 + r, h, q);
            if sx1 > gw - 1 { sx1 = gw - 1; }
            if sy1 > gh - 1 { sy1 = gh - 1; }
            if sx0 > sx1 { sx0 = sx1; }
            if sy0 > sy1 { sy0 = sy1; }
            let mut cnt: u32 = 0; let mut hx = 0.0; let mut hy = 0.0; let mut e = 0.0;
            let mut sy = sy0;
            while sy <= sy1 {
                let mut sx = sx0;
                while sx <= sx1 {
                    let s = (sy * gw + sx) as usize;
                    let p1 = z.sqs[s + 1] as usize;
                    for p in z.sqs[s] as usize..p1 {
                        let j = z.sqo[p] as usize;
                        if j == i { continue; }
                        let fj = z.flag[j];
                        if fj & ON == 0 || fj & DEAD != 0 { continue; }
                        let md = z.mode[j];
                        if md == 0 || md == 3 { continue; }
                        let vx = z.vx[j] as f64; let vy = z.vy[j] as f64;
                        if vx * vx + vy * vy < mv2 { continue; }
                        let dx = z.x[j] - x0; let dy = z.y[j] - y0;
                        if dx * dx + dy * dy > r2 { continue; }
                        cnt += 1; hx = hx + (z.hx[j] as f64); hy = hy + (z.hy[j] as f64); e = e + (z.mEsrc[j] as f64);
                    }
                    sx += 1;
                }
                sy += 1;
            }
            z.mn[i] = if cnt > 65535 { 65535 } else { cnt as u16 };
            z.mhx[i] = hx as f32; z.mhy[i] = hy as f32;
            z.mE[i] = if cnt > 0 { (e / (cnt as f64)) as f32 } else { 0.0 };
        }
    }

    /// The roused rows on the move per 16 m square, in the order each square first fills, with their position sums.
    pub fn groans(&mut self) {
        let z = &mut self.z;
        let n = count_of(z.ctrl[T_N]);
        let gwu = count_of(z.ctrl[T_GW16]); let ghu = count_of(z.ctrl[T_GH16]);
        let gw = gwu as i64; let gh = ghu as i64;
        let w = z.ctrl[T_W]; let h = z.ctrl[T_H]; let q = z.param[P_SQUARE]; let mv = z.param[P_MOVING]; let mv2 = mv * mv;
        let k0 = count_of(z.ctrl[T_NGQ]);
        for t in 0..k0 { let s = z.gq[t] as usize; z.gslot[s] = 0; }
        let mut k: usize = 0;
        for i in 0..n {
            let f = z.flag[i];
            if f & ON == 0 || f & DEAD != 0 { continue; }
            let md = z.mode[i];
            if md == 0 || md == 3 { continue; }
            let vx = z.vx[i] as f64; let vy = z.vy[i] as f64;
            if vx * vx + vy * vy < mv2 { continue; }
            let s = square_of(z.x[i], z.y[i], w, h, q, gw, gh);
            let mut sl = z.gslot[s];
            if sl == 0 {
                sl = (k + 1) as i32; z.gslot[s] = sl; z.gq[k] = s as i32; z.gn[k] = 0; z.gsx[k] = 0.0; z.gsy[k] = 0.0; k += 1;
            }
            let g = (sl - 1) as usize;
            z.gn[g] = z.gn[g].wrapping_add(1); z.gsx[g] = z.gsx[g] + z.x[i]; z.gsy[g] = z.gsy[g] + z.y[i];
            z.count[K_GROANROWS] = z.count[K_GROANROWS].wrapping_add(1);
        }
        z.ctrl[T_NGQ] = k as f64;
    }
}
