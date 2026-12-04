//! The demonstration core's phases: line for line hdemo-twin.js, which is their definition (HYBRID §2 rule 2).
//!
//! Nothing here allocates (no Vec growth, no Box, no format!: test-hybrid-lint.cjs greps this file); everything is a
//! slice the host bound or scratch sized at bind. Transcendentals only through the kit; no f64 min, max, signum,
//! round or %; every float cast to an integer is of a floor of a clamped value.
use crate::*;
use dmath::{atan2, clamp, cos, exp, hypot, log10, norm, pow, sin};
use zrow::count_of;

/// The bucket of a cell: an integer hash, the same bits as the twin's Math.imul.
#[inline(always)]
fn bucket(cx: i32, cy: i32, mask: usize) -> usize {
    (((cx as u32).wrapping_mul(0x9e37_79b1) ^ (cy as u32).wrapping_mul(0x85eb_ca77)) as usize) & mask
}
/// The cell of a coordinate (clamped to the map first, so the cast is always in range).
#[inline(always)]
fn cell(v: f64, hi: f64, c: f64) -> i32 { (clamp(v, 0.0, hi) / c).floor() as i32 }

impl Core {
    /// The step's start: the clock, the lists emptied, where everyone stood (px, py), the men's outputs cleared, and
    /// the step's scratch.
    pub fn begin(&mut self, dt: f64) {
        let z = &mut self.z;
        z.ctrl[T_DT] = dt;
        z.ctrl[T_TIME] = z.ctrl[T_TIME] + dt;
        z.ctrl[T_TICK] = z.ctrl[T_TICK] + 1.0;
        z.ctrl[T_NEV] = 0.0;
        z.ctrl[T_NCT] = 0.0;
        z.count[K_ROOM] = 0;
        let n = count_of(z.ctrl[T_N]);
        for i in 0..n { z.px[i] = z.x[i]; z.py[i] = z.y[i]; }
        let m = count_of(z.ctrl[T_M]);
        for j in 0..m { z.mdx[j] = 0.0; z.mdy[j] = 0.0; z.mcnt[j] = 0; }
        self.scratch();
    }

    /// The step's cells, from where each row stood at the step's start (px, py), which no later phase writes: so the
    /// twin can make the same scratch again at any phase (a trap, a shadow's mismatch) and go on exactly.
    pub fn scratch(&mut self) {
        let n = count_of(self.z.ctrl[T_N]);
        let w = self.z.ctrl[T_W]; let h = self.z.ctrl[T_H]; let c = self.z.param[P_CELL];
        let nb = self.mask + 1;
        for b in 0..nb + 1 { self.head[b] = 0; }
        for i in 0..n {
            let cx = cell(self.z.px[i], w, c); let cy = cell(self.z.py[i], h, c);
            let b = bucket(cx, cy, self.mask);
            self.rcx[i] = cx; self.rcy[i] = cy; self.rb[i] = b as u32;
            self.head[b + 1] = self.head[b + 1] + 1;
        }
        for b in 0..nb { self.head[b + 1] = self.head[b + 1] + self.head[b]; }
        for b in 0..nb { self.fill[b] = self.head[b]; }
        for i in 0..n {
            let b = self.rb[i] as usize; let p = self.fill[b] as usize;
            self.order[p] = i as u32; self.fill[b] = (p + 1) as u32;
        }
    }

    /// One event, if there is room; else the room bit, and the loss counted.
    fn event(&mut self, kind: f64, a: f64, b: f64, x: f64, y: f64, p: f64, q: f64) -> bool {
        let cap = self.z.ev.len() / EVW;
        let e = count_of(self.z.ctrl[T_NEV]);
        if e < cap {
            let o = e * EVW;
            self.z.ev[o] = kind; self.z.ev[o + 1] = a; self.z.ev[o + 2] = b; self.z.ev[o + 3] = x;
            self.z.ev[o + 4] = y; self.z.ev[o + 5] = p; self.z.ev[o + 6] = q; self.z.ev[o + 7] = 0.0;
            self.z.ctrl[T_NEV] = (e + 1) as f64;
            true
        } else {
            self.z.count[K_ROOM] = self.z.count[K_ROOM] | ROOM_EVENTS;
            self.z.count[K_DROPPED] = self.z.count[K_DROPPED].wrapping_add(1);
            false
        }
    }

    /// The body: each row, in index order, wants its point, turns a little with its own wobble, eases its velocity
    /// toward that, moves, stops at the map's edge, and is pushed off the rows in its cells and off the men.
    pub fn step(&mut self) {
        let n = count_of(self.z.ctrl[T_N]); let m = count_of(self.z.ctrl[T_M]);
        let dt = self.z.ctrl[T_DT]; let time = self.z.ctrl[T_TIME];
        let w = self.z.ctrl[T_W]; let h = self.z.ctrl[T_H];
        let near = self.z.param[P_NEAR]; let wob = self.z.param[P_WOBBLE]; let wfreq = self.z.param[P_WFREQ];
        let gait = self.z.param[P_GAIT]; let low = self.z.param[P_LOW]; let share = self.z.param[P_MANSHARE];
        let reach_e = self.z.param[P_REACHE]; let kick = self.z.param[P_EKICK];
        let k = 1.0 - exp(-dt / self.z.param[P_TAU]);
        let decay = exp(-dt / self.z.param[P_EDECAY]);
        let ccap = self.z.crow.len();
        for i in 0..n {
            let f = self.z.flag[i];
            if f & ON == 0 || f & HELD != 0 { self.z.cnt[i] = 0; continue; }
            let x0 = self.z.x[i]; let y0 = self.z.y[i];
            let mut dvx = 0.0; let mut dvy = 0.0;
            if f & DESIRE != 0 {
                let dx = self.z.tx[i] - x0; let dy = self.z.ty[i] - y0; let d = hypot(dx, dy);
                if d > 0.05 {
                    let mut spd = (self.z.vmax[i] as f64) * pow(1.0 - exp(-d / near), gait);
                    if f & LOW != 0 { spd = spd * low; self.z.count[K_LOW] = self.z.count[K_LOW].wrapping_add(1); }
                    let a = atan2(dy, dx) + wob * sin(wfreq * time + self.z.ph[i]);
                    dvx = spd * cos(a); dvy = spd * sin(a);
                }
            }
            let vx0 = self.z.vx[i] as f64; let vy0 = self.z.vy[i] as f64;
            let mut nvx = (vx0 + (dvx - vx0) * k) as f32 as f64;
            let mut nvy = (vy0 + (dvy - vy0) * k) as f32 as f64;
            let nx = x0 + nvx * dt; let ny = y0 + nvy * dt;
            let xc = clamp(nx, 0.0, w); let yc = clamp(ny, 0.0, h);
            if xc != nx { nvx = 0.0; }
            if yc != ny { nvy = 0.0; }
            if xc != nx || yc != ny { self.z.count[K_WALL] = self.z.count[K_WALL].wrapping_add(1); }
            self.z.vx[i] = nvx as f32; self.z.vy[i] = nvy as f32;
            self.z.x[i] = xc; self.z.y[i] = yc;
            let mut c: u32 = 0;
            // the rows in the 3 x 3 cells round where it stood at the step's start
            let qx0 = self.rcx[i]; let qy0 = self.rcy[i];
            for oy in -1i32..2 {
                for ox in -1i32..2 {
                    let qx = qx0 + ox; let qy = qy0 + oy;
                    let b = bucket(qx, qy, self.mask);
                    let p0 = self.head[b] as usize; let p1 = self.head[b + 1] as usize;
                    for p in p0..p1 {
                        let j = self.order[p] as usize;
                        if j == i || self.rcx[j] != qx || self.rcy[j] != qy { continue; }
                        let fj = self.z.flag[j];
                        if fj & ON == 0 { continue; }
                        let ddx = self.z.x[i] - self.z.x[j]; let ddy = self.z.y[i] - self.z.y[j];
                        let dd = norm(ddx, ddy); let r = (self.z.rad[i] as f64) + (self.z.rad[j] as f64);
                        if dd < r && dd > 1e-9 {
                            let ov = (r - dd) * 0.5; let ux = ddx / dd; let uy = ddy / dd;
                            self.z.x[i] = clamp(self.z.x[i] + ux * ov, 0.0, w); self.z.y[i] = clamp(self.z.y[i] + uy * ov, 0.0, h);
                            if fj & HELD == 0 {
                                self.z.x[j] = clamp(self.z.x[j] - ux * ov, 0.0, w); self.z.y[j] = clamp(self.z.y[j] - uy * ov, 0.0, h);
                            }
                            c += 1; self.z.count[K_ROWC] = self.z.count[K_ROWC].wrapping_add(1);
                        }
                    }
                }
            }
            // the men
            for j in 0..m {
                let ddx = self.z.x[i] - self.z.mx[j]; let ddy = self.z.y[i] - self.z.my[j];
                let dd = hypot(ddx, ddy); let r = (self.z.rad[i] as f64) + (self.z.mr[j] as f64);
                if dd < r && dd > 1e-9 {
                    let ov = r - dd; let ux = ddx / dd; let uy = ddy / dd;
                    self.z.x[i] = clamp(self.z.x[i] + ux * ov * (1.0 - share), 0.0, w);
                    self.z.y[i] = clamp(self.z.y[i] + uy * ov * (1.0 - share), 0.0, h);
                    self.z.mdx[j] = self.z.mdx[j] - ux * ov * share; self.z.mdy[j] = self.z.mdy[j] - uy * ov * share;
                    if self.z.mcnt[j] < 65535 { self.z.mcnt[j] = self.z.mcnt[j] + 1; }
                    c += 1; self.z.count[K_MANC] = self.z.count[K_MANC].wrapping_add(1);
                    let q = count_of(self.z.ctrl[T_NCT]);
                    if q < ccap {
                        self.z.crow[q] = i as u32; self.z.cman[q] = j as u32;
                        self.z.cnx[q] = ux as f32; self.z.cny[q] = uy as f32; self.z.cov[q] = ov as f32;
                        self.z.ctrl[T_NCT] = (q + 1) as f64;
                    } else {
                        self.z.count[K_ROOM] = self.z.count[K_ROOM] | ROOM_CONTACTS;
                        self.z.count[K_DROPPED] = self.z.count[K_DROPPED].wrapping_add(1);
                    }
                    self.z.E[i] = self.z.E[i] + kick;
                    if self.z.E[i] > reach_e {
                        let (xi, yi, ei) = (self.z.x[i], self.z.y[i], self.z.E[i]);
                        if self.event(EV_REACH, i as f64, j as f64, xi, yi, ei, ov) {
                            self.z.count[K_REACH] = self.z.count[K_REACH].wrapping_add(1);
                        }
                    }
                }
            }
            self.z.cnt[i] = if c > 255 { 255 } else { c as u8 };
            self.z.E[i] = self.z.E[i] * decay;
            let vxr = self.z.vx[i] as f64; let vyr = self.z.vy[i] as f64; let sp = norm(vxr, vyr);
            if sp > 0.1 { self.z.hx[i] = (vxr / sp) as f32; self.z.hy[i] = (vyr / sp) as f32; }
        }
        self.z.count[K_STEPS] = self.z.count[K_STEPS].wrapping_add(1);
    }

    /// Once a second, a groan from each 16 m square that has rows on the move: louder by 10 log10 of how many, in the
    /// order the squares first filled.
    pub fn groans(&mut self) {
        let time = self.z.ctrl[T_TIME];
        let sec = (time / self.z.param[P_GROANEVERY]).floor();
        if self.z.ctrl[T_GROANSEC] == sec { return; }
        self.z.ctrl[T_GROANSEC] = sec;
        let n = count_of(self.z.ctrl[T_N]);
        let w = self.z.ctrl[T_W]; let h = self.z.ctrl[T_H];
        let q = self.z.param[P_SQUARE]; let moving = self.z.param[P_MOVING]; let g0 = self.z.param[P_GROAN0];
        let mut k = 0usize;
        for i in 0..n {
            if self.z.flag[i] & ON == 0 { continue; }
            let sp = norm(self.z.vx[i] as f64, self.z.vy[i] as f64);
            if sp < moving { continue; }
            let sx = cell(self.z.x[i], w, q); let sy = cell(self.z.y[i], h, q);
            let key = sx + sy * 65536;
            let mut s = bucket(sx, sy, self.mask);
            loop {
                if self.gused[s] == 0 {
                    self.gused[s] = 1; self.gkey[s] = key; self.gn[s] = 0; self.gx[s] = 0.0; self.gy[s] = 0.0;
                    self.gorder[k] = s as u32; k += 1;
                    break;
                }
                if self.gkey[s] == key { break; }
                s = (s + 1) & self.mask;
            }
            self.gn[s] = self.gn[s] + 1; self.gx[s] = self.gx[s] + self.z.x[i]; self.gy[s] = self.gy[s] + self.z.y[i];
        }
        for t in 0..k {
            let s = self.gorder[t] as usize; let cnt = self.gn[s] as f64;
            let (gx, gy) = (self.gx[s] / cnt, self.gy[s] / cnt);
            if self.event(EV_GROAN, -1.0, cnt, gx, gy, g0 + 10.0 * log10(cnt), 0.0) {
                self.z.count[K_GROAN] = self.z.count[K_GROAN].wrapping_add(1);
            }
            self.gused[s] = 0;
        }
    }
}
