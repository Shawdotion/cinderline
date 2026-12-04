//! The deterministic maths kit, Rust half (HYBRID.md §5). Its JavaScript half is dmath.js at the project's root, line
//! for line; test-hybrid-dmath.cjs compares the two on 200,000 inputs a function, and the page's kernel fuzz at load
//! (hybrid.js) on the edges again in the player's own browser.
//!
//! Every transcendental a core needs, from + - * / sqrt and fixed polynomials in the order of operations of Sun's
//! fdlibm, each constant given by its bits. No fused multiply-add: rustc never contracts a*b+c on its own, and wasm32
//! has no FMA outside relaxed-simd, which no core enables. `jmin`/`jmax` are JavaScript's Math.min/Math.max to the
//! bit (NaN in, NaN out; -0 below +0), which f64::min/max are not.
//!
//! Stage 2's M0 (6.2.1), when the simulation itself moved onto the kit's JavaScript half, added tan, acos, cbrt, expm1
//! and tanh, and the reduction of large arguments (fdlibm k_rem_pio2.c, Payne and Hanek's) past the medium path's
//! bound, so that sin, cos and tan are V8's bits at every scale; both halves gained them together.
//!
//! ====================================================
//! Copyright (C) 1993 by Sun Microsystems, Inc. All rights reserved.
//! Developed at SunPro, a Sun Microsystems, Inc. business.
//! Permission to use, copy, modify, and distribute this software is freely granted, provided that this notice
//! is preserved.
//! ====================================================

#![allow(clippy::excessive_precision, clippy::many_single_char_names)]

#[inline(always)]
fn hi(x: f64) -> i32 { (x.to_bits() >> 32) as u32 as i32 }
#[inline(always)]
fn lo(x: f64) -> u32 { x.to_bits() as u32 }
#[inline(always)]
const fn bits(h: u32, l: u32) -> f64 { f64::from_bits(((h as u64) << 32) | (l as u64)) }
#[inline(always)]
fn set_hi(x: f64, h: i32) -> f64 { f64::from_bits(((h as u32 as u64) << 32) | (x.to_bits() & 0xffff_ffff)) }
#[inline(always)]
fn set_lo0(x: f64) -> f64 { f64::from_bits(x.to_bits() & 0xffff_ffff_0000_0000) }

/// JavaScript's Math.min, to the bit.
#[inline(always)]
pub fn jmin(a: f64, b: f64) -> f64 {
    if a != a || b != b { return f64::NAN; }
    if a == 0.0 && b == 0.0 { return if a.is_sign_negative() || b.is_sign_negative() { -0.0 } else { 0.0 }; }
    if a < b { a } else { b }
}
/// JavaScript's Math.max, to the bit.
#[inline(always)]
pub fn jmax(a: f64, b: f64) -> f64 {
    if a != a || b != b { return f64::NAN; }
    if a == 0.0 && b == 0.0 { return if a.is_sign_positive() || b.is_sign_positive() { 0.0 } else { -0.0 }; }
    if a > b { a } else { b }
}
/// clamp as the game writes it: Math.max(a, Math.min(b, v)).
#[inline(always)]
pub fn clamp(v: f64, a: f64, b: f64) -> f64 { jmax(a, jmin(b, v)) }
/// JavaScript's Math.sign, to the bit: NaN for NaN, +0 and -0 as they came, else 1 or -1. f64::signum is not it
/// (signum(0.0) is 1.0, signum(-0.0) is -1.0), which is why test-hybrid-lint.cjs forbids `.signum(` in a core.
#[inline(always)]
pub fn jsign(x: f64) -> f64 {
    if x != x { return f64::NAN; }
    if x > 0.0 { 1.0 } else if x < 0.0 { -1.0 } else { x }
}
#[inline(always)]
pub fn sqrt(x: f64) -> f64 { x.sqrt() }
#[inline(always)]
pub fn floor(x: f64) -> f64 { x.floor() }

const LN2_HI: f64 = bits(0x3fe62e42, 0xfee00000);
const LN2_LO: f64 = bits(0x3dea39ef, 0x35793c76);
const TWO54: f64 = bits(0x43500000, 0);
const LG1: f64 = bits(0x3fe55555, 0x55555593);
const LG2: f64 = bits(0x3fd99999, 0x9997fa04);
const LG3: f64 = bits(0x3fd24924, 0x94229359);
const LG4: f64 = bits(0x3fcc71c5, 0x1d8e78af);
const LG5: f64 = bits(0x3fc74664, 0x96cb03de);
const LG6: f64 = bits(0x3fc39a09, 0xd078c69f);
const LG7: f64 = bits(0x3fc2f112, 0xdf3e5244);
const IVLN10: f64 = bits(0x3fdbcb7b, 0x1526e50e);
const LOG10_2HI: f64 = bits(0x3fd34413, 0x509f6000);
const LOG10_2LO: f64 = bits(0x3d59fef3, 0x11f12b36);
const O_THRESHOLD: f64 = bits(0x40862e42, 0xfefa39ef);
const U_THRESHOLD: f64 = bits(0xc0874910, 0xd52d3051);
const INVLN2: f64 = bits(0x3ff71547, 0x652b82fe);
const TWOM1000: f64 = bits(0x01700000, 0);
const P1: f64 = bits(0x3fc55555, 0x5555553e);
const P2: f64 = bits(0xbf66c16c, 0x16bebd93);
const P3: f64 = bits(0x3f11566a, 0xaf25de2c);
const P4: f64 = bits(0xbebbbd41, 0xc5d26bf1);
const P5: f64 = bits(0x3e663769, 0x72bea4d0);
const S1: f64 = bits(0xbfc55555, 0x55555549);
const S2: f64 = bits(0x3f811111, 0x1110f8a6);
const S3: f64 = bits(0xbf2a01a0, 0x19c161d5);
const S4: f64 = bits(0x3ec71de3, 0x57b1fe7d);
const S5: f64 = bits(0xbe5ae5e6, 0x8a2b9ceb);
const S6: f64 = bits(0x3de5d93a, 0x5acfd57c);
const C1: f64 = bits(0x3fa55555, 0x5555554c);
const C2: f64 = bits(0xbf56c16c, 0x16c15177);
const C3: f64 = bits(0x3efa01a0, 0x19cb1590);
const C4: f64 = bits(0xbe927e4f, 0x809c52ad);
const C5: f64 = bits(0x3e21ee9e, 0xbdb4b1c4);
const C6: f64 = bits(0xbda8fae9, 0xbe8838d4);
const INVPIO2: f64 = bits(0x3fe45f30, 0x6dc9c883);
const PIO2_1: f64 = bits(0x3ff921fb, 0x54400000);
const PIO2_1T: f64 = bits(0x3dd0b461, 0x1a626331);
const PIO2_2: f64 = bits(0x3dd0b461, 0x1a600000);
const PIO2_2T: f64 = bits(0x3ba3198a, 0x2e037073);
const PIO2_3: f64 = bits(0x3ba3198a, 0x2e000000);
const PIO2_3T: f64 = bits(0x397b839a, 0x252049c1);
const ATANHI: [f64; 4] = [bits(0x3fddac67, 0x0561bb4f), bits(0x3fe921fb, 0x54442d18), bits(0x3fef730b, 0xd281f69b), bits(0x3ff921fb, 0x54442d18)];
const ATANLO: [f64; 4] = [bits(0x3c7a2b7f, 0x222f65e2), bits(0x3c81a626, 0x33145c07), bits(0x3c700788, 0x7af0cbbd), bits(0x3c91a626, 0x33145c07)];
const AT: [f64; 11] = [bits(0x3fd55555, 0x5555550d), bits(0xbfc99999, 0x9998ebc4), bits(0x3fc24924, 0x920083ff), bits(0xbfbc71c6, 0xfe231671),
    bits(0x3fb745cd, 0xc54c206e), bits(0xbfb3b0f2, 0xaf749a6d), bits(0x3fb10d66, 0xa0d03d51), bits(0xbfadde2d, 0x52defd9a),
    bits(0x3fa97b4b, 0x24760deb), bits(0xbfa2b444, 0x2c6a6c2f), bits(0x3f90ad3a, 0xe322da11)];
const PI: f64 = bits(0x400921fb, 0x54442d18);
const PI_O_2: f64 = bits(0x3ff921fb, 0x54442d18);
const PI_O_4: f64 = bits(0x3fe921fb, 0x54442d18);
const PI_LO: f64 = bits(0x3ca1a626, 0x33145c07);

/// ln x (fdlibm e_log.c).
pub fn ln(mut x: f64) -> f64 {
    let mut hx = hi(x);
    let lx = lo(x);
    let mut k: i32 = 0;
    if hx < 0x00100000 {
        if ((hx & 0x7fffffff) as u32 | lx) == 0 { return f64::NEG_INFINITY; }
        if hx < 0 { return f64::NAN; }
        k -= 54; x *= TWO54; hx = hi(x);
    }
    if hx >= 0x7ff00000 { return x + x; }
    k += (hx >> 20) - 1023;
    hx &= 0x000fffff;
    let mut i = (hx + 0x95f64) & 0x100000;
    x = set_hi(x, hx | (i ^ 0x3ff00000));
    k += i >> 20;
    let f = x - 1.0;
    if (0x000fffff & (2 + hx)) < 3 {
        if f == 0.0 { if k == 0 { return 0.0; } let dk = k as f64; return dk * LN2_HI + dk * LN2_LO; }
        let r = f * f * (0.5 - 0.33333333333333333 * f);
        if k == 0 { return f - r; }
        let dk = k as f64; return dk * LN2_HI - ((r - dk * LN2_LO) - f);
    }
    let s = f / (2.0 + f);
    let dk = k as f64;
    let z = s * s;
    i = hx - 0x6147a;
    let w = z * z;
    let j = 0x6b851 - hx;
    let t1 = w * (LG2 + w * (LG4 + w * LG6));
    let t2 = z * (LG1 + w * (LG3 + w * (LG5 + w * LG7)));
    i |= j;
    let r = t2 + t1;
    if i > 0 {
        let hfsq = 0.5 * f * f;
        if k == 0 { return f - (hfsq - s * (hfsq + r)); }
        return dk * LN2_HI - ((hfsq - (s * (hfsq + r) + dk * LN2_LO)) - f);
    }
    if k == 0 { return f - s * (f - r); }
    dk * LN2_HI - ((s * (f - r) - dk * LN2_LO) - f)
}

/// log10 x (fdlibm e_log10.c).
pub fn log10(mut x: f64) -> f64 {
    let mut hx = hi(x);
    let lx = lo(x);
    let mut k: i32 = 0;
    if hx < 0x00100000 {
        if ((hx & 0x7fffffff) as u32 | lx) == 0 { return f64::NEG_INFINITY; }
        if hx < 0 { return f64::NAN; }
        k -= 54; x *= TWO54; hx = hi(x);
    }
    if hx >= 0x7ff00000 { return x + x; }
    k += (hx >> 20) - 1023;
    let i = ((k as u32) >> 31) as i32;
    hx = (hx & 0x000fffff) | ((0x3ff - i) << 20);
    let y = (k + i) as f64;
    x = set_hi(x, hx);
    let z = y * LOG10_2LO + IVLN10 * ln(x);
    z + y * LOG10_2HI
}

/// e^x (fdlibm e_exp.c).
pub fn exp(mut x: f64) -> f64 {
    let mut hx = hi(x);
    let xsb = ((hx as u32) >> 31) & 1;
    hx &= 0x7fffffff;
    let (mut h, mut l, mut k): (f64, f64, i32) = (0.0, 0.0, 0);
    if hx >= 0x40862e42 {
        if hx >= 0x7ff00000 {
            if ((hx & 0xfffff) as u32 | lo(x)) != 0 { return x + x; }
            return if xsb == 0 { x } else { 0.0 };
        }
        if x > O_THRESHOLD { return f64::INFINITY; }
        if x < U_THRESHOLD { return 0.0; }
    }
    if hx > 0x3fd62e42 {
        if hx < 0x3ff0a2b2 {
            if xsb == 0 { h = x - LN2_HI; l = LN2_LO; k = 1; } else { h = x + LN2_HI; l = -LN2_LO; k = -1; }
        } else {
            k = (INVLN2 * x + (if xsb == 0 { 0.5 } else { -0.5 })) as i32;
            let t = k as f64;
            h = x - t * LN2_HI;
            l = t * LN2_LO;
        }
        x = h - l;
    } else if hx < 0x3e300000 {
        return 1.0 + x;
    } else {
        k = 0;
    }
    let t = x * x;
    let c = x - t * (P1 + t * (P2 + t * (P3 + t * (P4 + t * P5))));
    if k == 0 { return 1.0 - ((x * c) / (c - 2.0) - x); }
    let y = 1.0 - ((l - (x * c) / (2.0 - c)) - h);
    if k >= -1021 { return set_hi(y, hi(y).wrapping_add(k << 20)); }
    set_hi(y, hi(y).wrapping_add((k + 1000) << 20)) * TWOM1000
}

fn k_sin(x: f64, y: f64, iy: i32) -> f64 {
    let ix = hi(x) & 0x7fffffff;
    if ix < 0x3e400000 { return x; }
    let z = x * x;
    let v = z * x;
    let r = S2 + z * (S3 + z * (S4 + z * (S5 + z * S6)));
    if iy == 0 { return x + v * (S1 + z * r); }
    x - ((z * (0.5 * y - v * r) - y) - v * S1)
}
fn k_cos(x: f64, y: f64) -> f64 {
    let ix = hi(x) & 0x7fffffff;
    if ix < 0x3e400000 { return 1.0; }
    let z = x * x;
    let r = z * (C1 + z * (C2 + z * (C3 + z * (C4 + z * (C5 + z * C6)))));
    if ix < 0x3fd33333 { return 1.0 - (0.5 * z - (z * r - x * y)); }
    let qx = if ix > 0x3fe90000 { 0.28125 } else { bits((ix - 0x00200000) as u32, 0) };
    let hz = 0.5 * z - qx;
    let a = 1.0 - qx;
    a - (hz - (z * r - x * y))
}
/// x - n pi/2 as (y0, y1) and n mod 4: fdlibm's medium path up to |x| = 2^20 pi/2 (e_rem_pio2.c's bound), Payne and
/// Hanek's reduction beyond it (`rem_pio2_large`), as V8 does. Before Stage 2's M0 the medium path ran on past its
/// bound, where its first product is no longer exact (dmath.js says more).
fn rem_pio2(x: f64) -> (u32, f64, f64) {
    let hx = hi(x);
    let ix = hx & 0x7fffffff;
    if ix > 0x413921fb { return rem_pio2_large(x, hx, ix); }
    let t0 = x.abs();
    let fnn = (t0 * INVPIO2 + 0.5).floor();
    let mut r = t0 - fnn * PIO2_1;
    let mut w = fnn * PIO2_1T;
    let j = ix >> 20;
    let mut y0 = r - w;
    let mut i = j - ((hi(y0) >> 20) & 0x7ff);
    if i > 16 {
        let mut t = r; w = fnn * PIO2_2; r = t - w; w = fnn * PIO2_2T - ((t - r) - w); y0 = r - w;
        i = j - ((hi(y0) >> 20) & 0x7ff);
        if i > 49 { t = r; w = fnn * PIO2_3; r = t - w; w = fnn * PIO2_3T - ((t - r) - w); y0 = r - w; }
    }
    let y1 = (r - y0) - w;
    let n4 = (fnn - 4.0 * (fnn / 4.0).floor()) as u32;
    if hx < 0 { return ((4 - n4) & 3, -y0, -y1); }
    (n4, y0, y1)
}

/// 2/pi in 24-bit pieces and pi/2 in 24-bit pieces (fdlibm k_rem_pio2.c's ipio2 and PIo2), checked against 2/pi and
/// pi/2 worked out from scratch in BigInt arithmetic (design-work/stage2/i/m0/twooverpi.cjs).
const IPIO2: [i32; 66] = [0xA2F983, 0x6E4E44, 0x1529FC, 0x2757D1, 0xF534DD, 0xC0DB62, 0x95993C, 0x439041, 0xFE5163, 0xABDEBB,
    0xC561B7, 0x246E3A, 0x424DD2, 0xE00649, 0x2EEA09, 0xD1921C, 0xFE1DEB, 0x1CB129, 0xA73EE8, 0x8235F5, 0x2EBB44, 0x84E99C,
    0x7026B4, 0x5F7E41, 0x3991D6, 0x398353, 0x39F49C, 0x845F8B, 0xBDF928, 0x3B1FF8, 0x97FFDE, 0x05980F, 0xEF2F11, 0x8B5A0A,
    0x6D1F6D, 0x367ECF, 0x27CB09, 0xB74F46, 0x3F669E, 0x5FEA2D, 0x7527BA, 0xC7EBE5, 0xF17B3D, 0x0739F7, 0x8A5292, 0xEA6BFB,
    0x5FB11F, 0x8D5D08, 0x560330, 0x46FC7B, 0x6BABF0, 0xCFBC20, 0x9AF436, 0x1DA9E3, 0x91615E, 0xE61B08, 0x659985, 0x5F14A0,
    0x68408D, 0xFFD880, 0x4D7327, 0x310606, 0x1556CA, 0x73A8C9, 0x60E27B, 0xC08C6B];
const PIO2T: [f64; 8] = [bits(0x3ff921fb, 0x40000000), bits(0x3e74442d, 0), bits(0x3cf84698, 0x80000000), bits(0x3b78cc51, 0x60000000),
    bits(0x39f01b83, 0x80000000), bits(0x387a2520, 0x40000000), bits(0x36e38222, 0x80000000), bits(0x3569f31d, 0)];
const TWO24: f64 = bits(0x41700000, 0);
const TWON24: f64 = bits(0x3e700000, 0);
/// fdlibm k_rem_pio2.c at prec 2 (jk = jp = 4): x - n pi/2 for |x| cut into nx 24-bit pieces at scale 2^e0, as
/// (n mod 8, y0, y1). Line for line dmath.js's kRemPio2; every value cast to an integer is positive and below 2^31.
fn k_rem_pio2(xs: &[f64; 3], nx: usize, e0: i32) -> (i32, f64, f64) {
    let jk: i32 = 4;
    let jp: i32 = 4;
    let jx: i32 = nx as i32 - 1;
    let mut jv: i32 = (e0 - 3) / 24;
    if jv < 0 { jv = 0; }
    let mut q0: i32 = e0 - 24 * (jv + 1);
    let mut f = [0.0f64; 20];
    let mut q = [0.0f64; 20];
    let mut fq = [0.0f64; 20];
    let mut iq = [0i32; 20];
    let m = jx + jk;
    let mut j = jv - jx;
    let mut i: i32 = 0;
    while i <= m { f[i as usize] = if j < 0 { 0.0 } else { IPIO2[j as usize] as f64 }; i += 1; j += 1; }
    i = 0;
    while i <= jk {
        let mut fw = 0.0f64;
        let mut jj = 0;
        while jj <= jx { fw += xs[jj as usize] * f[(jx + i - jj) as usize]; jj += 1; }
        q[i as usize] = fw;
        i += 1;
    }
    let mut jz = jk;
    let mut z: f64;
    let mut n: i32;
    let mut ih: i32;
    loop {
        let mut ii: usize = 0;
        let mut jj = jz;
        z = q[jz as usize];
        while jj > 0 {
            let fw = ((TWON24 * z) as i32) as f64;
            iq[ii] = (z - TWO24 * fw) as i32;
            z = q[(jj - 1) as usize] + fw;
            ii += 1;
            jj -= 1;
        }
        z = scalbn(z, q0);
        z -= 8.0 * (z * 0.125).floor();
        n = z as i32;
        z -= n as f64;
        ih = 0;
        if q0 > 0 {
            let top = iq[(jz - 1) as usize] >> (24 - q0);
            n += top;
            iq[(jz - 1) as usize] -= top << (24 - q0);
            ih = iq[(jz - 1) as usize] >> (23 - q0);
        } else if q0 == 0 {
            ih = iq[(jz - 1) as usize] >> 23;
        } else if z >= 0.5 {
            ih = 2;
        }
        if ih > 0 {
            n += 1;
            let mut carry = 0;
            let mut k = 0usize;
            while (k as i32) < jz {
                let v = iq[k];
                if carry == 0 { if v != 0 { carry = 1; iq[k] = 0x1000000 - v; } } else { iq[k] = 0xffffff - v; }
                k += 1;
            }
            if q0 > 0 {
                if q0 == 1 { iq[(jz - 1) as usize] &= 0x7fffff; } else if q0 == 2 { iq[(jz - 1) as usize] &= 0x3fffff; }
            }
            if ih == 2 {
                z = 1.0 - z;
                if carry != 0 { z -= scalbn(1.0, q0); }
            }
        }
        if z == 0.0 {
            let mut any = 0i32;
            let mut k = jz - 1;
            while k >= jk { any |= iq[k as usize]; k -= 1; }
            if any == 0 {
                let mut more = 1i32;
                while jk >= more && iq[(jk - more) as usize] == 0 { more += 1; }
                let mut k = jz + 1;
                while k <= jz + more {
                    f[(jx + k) as usize] = IPIO2[(jv + k) as usize] as f64;
                    let mut fw = 0.0f64;
                    let mut jj = 0;
                    while jj <= jx { fw += xs[jj as usize] * f[(jx + k - jj) as usize]; jj += 1; }
                    q[k as usize] = fw;
                    k += 1;
                }
                jz += more;
                continue;
            }
        }
        break;
    }
    if z == 0.0 {
        jz -= 1;
        q0 -= 24;
        while iq[jz as usize] == 0 { jz -= 1; q0 -= 24; }
    } else {
        z = scalbn(z, -q0);
        if z >= TWO24 {
            let fw = ((TWON24 * z) as i32) as f64;
            iq[jz as usize] = (z - TWO24 * fw) as i32;
            jz += 1;
            q0 += 24;
            iq[jz as usize] = fw as i32;
        } else {
            iq[jz as usize] = z as i32;
        }
    }
    let mut fw = scalbn(1.0, q0);
    let mut k = jz;
    while k >= 0 { q[k as usize] = fw * (iq[k as usize] as f64); fw *= TWON24; k -= 1; }
    k = jz;
    while k >= 0 {
        let mut s = 0.0f64;
        let mut t = 0;
        while t <= jp && t <= jz - k { s += PIO2T[t as usize] * q[(k + t) as usize]; t += 1; }
        fq[(jz - k) as usize] = s;
        k -= 1;
    }
    fw = 0.0;
    k = jz;
    while k >= 0 { fw += fq[k as usize]; k -= 1; }
    let y0 = if ih == 0 { fw } else { -fw };
    fw = fq[0] - fw;
    k = 1;
    while k <= jz { fw += fq[k as usize]; k += 1; }
    let y1 = if ih == 0 { fw } else { -fw };
    (n & 7, y0, y1)
}
/// e_rem_pio2.c's last branch: |x| scaled to [2^23, 2^24) by its exponent (e0 = ilogb(x) - 23), cut into 24-bit pieces,
/// trailing zero pieces dropped, then k_rem_pio2.
fn rem_pio2_large(x: f64, hx: i32, ix: i32) -> (u32, f64, f64) {
    let e0 = (ix >> 20) - 1046;
    let mut z = bits((ix - (e0 << 20)) as u32, lo(x));
    let mut xs = [0.0f64; 3];
    let mut i = 0;
    while i < 2 { xs[i] = (z as i32) as f64; z = (z - xs[i]) * TWO24; i += 1; }
    xs[2] = z;
    let mut nx = 3usize;
    while xs[nx - 1] == 0.0 { nx -= 1; }
    let (n, y0, y1) = k_rem_pio2(&xs, nx, e0);
    if hx < 0 { return (((-n) & 3) as u32, -y0, -y1); }
    ((n & 3) as u32, y0, y1)
}
/// sin x (fdlibm s_sin.c).
pub fn sin(x: f64) -> f64 {
    let ix = hi(x) & 0x7fffffff;
    if ix <= 0x3fe921fb { return k_sin(x, 0.0, 0); }
    if ix >= 0x7ff00000 { return x - x; }
    let (n, a, b) = rem_pio2(x);
    match n { 0 => k_sin(a, b, 1), 1 => k_cos(a, b), 2 => -k_sin(a, b, 1), _ => -k_cos(a, b) }
}
/// cos x (fdlibm s_cos.c).
pub fn cos(x: f64) -> f64 {
    let ix = hi(x) & 0x7fffffff;
    if ix <= 0x3fe921fb { return k_cos(x, 0.0); }
    if ix >= 0x7ff00000 { return x - x; }
    let (n, a, b) = rem_pio2(x);
    match n { 0 => k_cos(a, b), 1 => -k_sin(a, b, 1), 2 => -k_cos(a, b), _ => k_sin(a, b, 1) }
}

/// atan x (fdlibm s_atan.c).
pub fn atan(mut x: f64) -> f64 {
    let hx = hi(x);
    let ix = hx & 0x7fffffff;
    let id: i32;
    if ix >= 0x44100000 {
        if ix > 0x7ff00000 || (ix == 0x7ff00000 && lo(x) != 0) { return x + x; }
        return if hx > 0 { ATANHI[3] + ATANLO[3] } else { -ATANHI[3] - ATANLO[3] };
    }
    if ix < 0x3fdc0000 {
        if ix < 0x3e200000 { return x; }
        id = -1;
    } else {
        x = x.abs();
        if ix < 0x3ff30000 {
            if ix < 0x3fe60000 { id = 0; x = (2.0 * x - 1.0) / (2.0 + x); } else { id = 1; x = (x - 1.0) / (x + 1.0); }
        } else if ix < 0x40038000 { id = 2; x = (x - 1.5) / (1.0 + 1.5 * x); } else { id = 3; x = -1.0 / x; }
    }
    let z = x * x;
    let w = z * z;
    let s1 = z * (AT[0] + w * (AT[2] + w * (AT[4] + w * (AT[6] + w * (AT[8] + w * AT[10])))));
    let s2 = w * (AT[1] + w * (AT[3] + w * (AT[5] + w * (AT[7] + w * AT[9]))));
    if id < 0 { return x - x * (s1 + s2); }
    let zz = ATANHI[id as usize] - ((x * (s1 + s2) - ATANLO[id as usize]) - x);
    if hx < 0 { -zz } else { zz }
}
/// atan2(y, x) (fdlibm e_atan2.c).
pub fn atan2(y: f64, x: f64) -> f64 {
    if x != x || y != y { return x + y; }
    let hx = hi(x); let ix = hx & 0x7fffffff; let lx = lo(x);
    let hy = hi(y); let iy = hy & 0x7fffffff; let ly = lo(y);
    if hx == 0x3ff00000 && lx == 0 { return atan(y); }
    let m = (((hy as u32) >> 31) & 1) | (((hx as u32) >> 30) & 2);
    if (iy as u32 | ly) == 0 {
        if m < 2 { return y; }
        return if m == 2 { PI } else { -PI };
    }
    if (ix as u32 | lx) == 0 { return if hy < 0 { -PI_O_2 } else { PI_O_2 }; }
    if ix == 0x7ff00000 {
        if iy == 0x7ff00000 { return match m { 0 => PI_O_4, 1 => -PI_O_4, 2 => 3.0 * PI_O_4, _ => -3.0 * PI_O_4 }; }
        return match m { 0 => 0.0, 1 => -0.0, 2 => PI, _ => -PI };
    }
    if iy == 0x7ff00000 { return if hy < 0 { -PI_O_2 } else { PI_O_2 }; }
    let k = (iy - ix) >> 20;
    let z = if k > 60 { PI_O_2 + 0.5 * PI_LO } else if hx < 0 && k < -60 { 0.0 } else { atan((y / x).abs()) };
    match m { 0 => z, 1 => -z, 2 => PI - (z - PI_LO), _ => (z - PI_LO) - PI }
}

const BP: [f64; 2] = [1.0, 1.5];
const DP_H: [f64; 2] = [0.0, bits(0x3fe2b803, 0x40000000)];
const DP_L: [f64; 2] = [0.0, bits(0x3e4cfdeb, 0x43cfd006)];
const TWO53: f64 = bits(0x43400000, 0);
const L1: f64 = bits(0x3fe33333, 0x33333303);
const L2: f64 = bits(0x3fdb6db6, 0xdb6fabff);
const L3: f64 = bits(0x3fd55555, 0x518f264d);
const L4: f64 = bits(0x3fd17460, 0xa91d4101);
const L5: f64 = bits(0x3fcd864a, 0x93c9db65);
const L6: f64 = bits(0x3fca7e28, 0x4a454eef);
const PLG2: f64 = bits(0x3fe62e42, 0xfefa39ef);
const PLG2_H: f64 = bits(0x3fe62e43, 0);
const PLG2_L: f64 = bits(0xbe205c61, 0x0ca86c39);
const OVT: f64 = 8.0085662595372944372e-17;
const CP: f64 = bits(0x3feec709, 0xdc3a03fd);
const CP_H: f64 = bits(0x3feec709, 0xe0000000);
const CP_L: f64 = bits(0xbe3e2fe0, 0x145b01f5);
const IVLN2: f64 = bits(0x3ff71547, 0x652b82fe);
const IVLN2_H: f64 = bits(0x3ff71547, 0x60000000);
const IVLN2_L: f64 = bits(0x3e54ae0b, 0xf85ddf44);
const HUGE: f64 = 1.0e300;
const TINY: f64 = 1.0e-300;
fn scalbn(mut x: f64, mut n: i32) -> f64 {
    while n > 1000 { x *= bits(0x7e700000, 0); n -= 1000; }
    while n < -1000 { x *= TWOM1000; n += 1000; }
    x * bits(((n + 1023) << 20) as u32, 0)
}
/// x^y (fdlibm e_pow.c, whole).
pub fn pow(x: f64, y: f64) -> f64 {
    let hx = hi(x); let lx = lo(x); let hy = hi(y); let ly = lo(y);
    let mut ix = hx & 0x7fffffff; let iy = hy & 0x7fffffff;
    if (iy as u32 | ly) == 0 { return 1.0; }
    if ix > 0x7ff00000 || (ix == 0x7ff00000 && lx != 0) || iy > 0x7ff00000 || (iy == 0x7ff00000 && ly != 0) { return x + y; }
    let mut yisint: i32 = 0;
    let mut k: i32;
    let mut j: i32;
    if hx < 0 {
        if iy >= 0x43400000 { yisint = 2; } else if iy >= 0x3ff00000 {
            k = (iy >> 20) - 0x3ff;
            if k > 20 {
                let jj = ly >> (52 - k);
                if (jj << (52 - k)) == ly { yisint = 2 - (jj & 1) as i32; }
            } else if ly == 0 {
                j = iy >> (20 - k);
                if (j << (20 - k)) == iy { yisint = 2 - (j & 1); }
            }
        }
    }
    if ly == 0 {
        if iy == 0x7ff00000 {
            if ((ix - 0x3ff00000) as u32 | lx) == 0 { return y - y; }
            else if ix >= 0x3ff00000 { return if hy >= 0 { y } else { 0.0 }; }
            else { return if hy < 0 { -y } else { 0.0 }; }
        }
        if iy == 0x3ff00000 { if hy < 0 { return 1.0 / x; } return x; }
        if hy == 0x40000000 { return x * x; }
        if hy == 0x3fe00000 && hx >= 0 { return x.sqrt(); }
    }
    let mut ax = x.abs();
    if lx == 0 && (ix == 0x7ff00000 || ix == 0 || ix == 0x3ff00000) {
        let mut z = ax;
        if hy < 0 { z = 1.0 / z; }
        if hx < 0 {
            if ((ix - 0x3ff00000) | yisint) == 0 { z = (z - z) / (z - z); } else if yisint == 1 { z = -z; }
        }
        return z;
    }
    let mut n: i32 = (hx >> 31) + 1;
    if (n | yisint) == 0 { return (x - x) / (x - x); }
    let mut s = 1.0;
    if (n | (yisint - 1)) == 0 { s = -1.0; }
    let t1: f64; let t2: f64; let mut t: f64; let mut u: f64; let mut v: f64; let w: f64;
    if iy > 0x41e00000 {
        if iy > 0x43f00000 {
            if ix <= 0x3fefffff { return if hy < 0 { HUGE * HUGE } else { TINY * TINY }; }
            if ix >= 0x3ff00000 { return if hy > 0 { HUGE * HUGE } else { TINY * TINY }; }
        }
        if ix < 0x3fefffff { return if hy < 0 { s * HUGE * HUGE } else { s * TINY * TINY }; }
        if ix > 0x3ff00000 { return if hy > 0 { s * HUGE * HUGE } else { s * TINY * TINY }; }
        t = ax - 1.0;
        let ww = (t * t) * (0.5 - t * (0.3333333333333333333333 - t * 0.25));
        u = IVLN2_H * t;
        v = t * IVLN2_L - ww * IVLN2;
        t1 = set_lo0(u + v);
        t2 = v - (t1 - u);
    } else {
        n = 0;
        if ix < 0x00100000 { ax *= TWO53; n -= 53; ix = hi(ax); }
        n += (ix >> 20) - 0x3ff;
        j = ix & 0x000fffff;
        ix = j | 0x3ff00000;
        if j <= 0x3988e { k = 0; } else if j < 0xbb67a { k = 1; } else { k = 0; n += 1; ix -= 0x00100000; }
        ax = set_hi(ax, ix);
        let ku = k as usize;
        u = ax - BP[ku];
        v = 1.0 / (ax + BP[ku]);
        let ss = u * v;
        let s_h = set_lo0(ss);
        let mut t_h = bits((((ix >> 1) | 0x20000000) + 0x00080000 + (k << 18)) as u32, 0);
        let mut t_l = ax - (t_h - BP[ku]);
        let s_l = v * ((u - s_h * t_h) - s_h * t_l);
        let mut s2 = ss * ss;
        let mut r = s2 * s2 * (L1 + s2 * (L2 + s2 * (L3 + s2 * (L4 + s2 * (L5 + s2 * L6)))));
        r += s_l * (s_h + ss);
        s2 = s_h * s_h;
        t_h = set_lo0(3.0 + s2 + r);
        t_l = r - ((t_h - 3.0) - s2);
        u = s_h * t_h;
        v = s_l * t_h + t_l * ss;
        let p_h = set_lo0(u + v);
        let p_l = v - (p_h - u);
        let z_h = CP_H * p_h;
        let z_l = CP_L * p_h + p_l * CP + DP_L[ku];
        t = n as f64;
        t1 = set_lo0(((z_h + z_l) + DP_H[ku]) + t);
        t2 = z_l - (((t1 - t) - DP_H[ku]) - z_h);
    }
    let y1 = set_lo0(y);
    let p_l = (y - y1) * t1 + y * t2;
    let mut p_h = y1 * t1;
    let mut z = p_l + p_h;
    j = hi(z);
    let mut i = lo(z) as i32;
    if j >= 0x40900000 {
        if ((j - 0x40900000) | i) != 0 { return s * HUGE * HUGE; }
        if p_l + OVT > z - p_h { return s * HUGE * HUGE; }
    } else if (j & 0x7fffffff) >= 0x4090cc00 {
        if ((j.wrapping_sub(0xc090cc00u32 as i32)) | i) != 0 { return s * TINY * TINY; }
        if p_l <= z - p_h { return s * TINY * TINY; }
    }
    i = j & 0x7fffffff;
    k = (i >> 20) - 0x3ff;
    n = 0;
    if i > 0x3fe00000 {
        n = j + (0x00100000 >> (k + 1));
        k = ((n & 0x7fffffff) >> 20) - 0x3ff;
        t = bits((n & !(0x000fffff >> k)) as u32, 0);
        n = ((n & 0x000fffff) | 0x00100000) >> (20 - k);
        if j < 0 { n = -n; }
        p_h -= t;
    }
    t = set_lo0(p_l + p_h);
    u = t * PLG2_H;
    v = (p_l - (t - p_h)) * PLG2 + t * PLG2_L;
    z = u + v;
    w = v - (z - u);
    t = z * z;
    let tt1 = z - t * (P1 + t * (P2 + t * (P3 + t * (P4 + t * P5))));
    let r = (z * tt1) / (tt1 - 2.0) - (w + z * w);
    z = 1.0 - (r - z);
    j = hi(z).wrapping_add(n << 20);
    if (j >> 20) <= 0 { z = scalbn(z, n); } else { z = set_hi(z, j); }
    s * z
}

/// V8's Math.hypot for two arguments, exactly (Kahan-normalised): what ported code that said Math.hypot means.
pub fn hypot(x: f64, y: f64) -> f64 {
    let ax = x.abs();
    let ay = y.abs();
    let max = jmax(ax, ay);
    if max == f64::INFINITY { return f64::INFINITY; }
    if x != x || y != y { return f64::NAN; }
    if max == 0.0 { return 0.0; }
    let mut sum = 0.0f64;
    let mut comp = 0.0f64;
    let mut n = ax / max;
    let mut summand = n * n - comp;
    let mut pre = sum + summand;
    comp = (pre - sum) - summand;
    sum = pre;
    n = ay / max;
    summand = n * n - comp;
    pre = sum + summand;
    let _ = (pre - sum) - summand;
    sum = pre;
    sum.sqrt() * max
}
/// sqrt(x*x + y*y): for new code, where nothing has to match Math.hypot.
#[inline(always)]
pub fn norm(x: f64, y: f64) -> f64 { (x * x + y * y).sqrt() }

// ---- tan, acos, cbrt, expm1, tanh (Stage 2's M0): line for line dmath.js's, which says why they are here and how
// they were checked (each Node 24's own bits; the halves compared by test-hybrid-dmath.cjs).
const TT: [f64; 13] = [bits(0x3fd55555, 0x55555563), bits(0x3fc11111, 0x1110fe7a), bits(0x3faba1ba, 0x1bb341fe),
    bits(0x3f9664f4, 0x8406d637), bits(0x3f8226e3, 0xe96e8493), bits(0x3f6d6d22, 0xc9560328), bits(0x3f57dbc8, 0xfee08315),
    bits(0x3f4344d8, 0xf2f26501), bits(0x3f3026f7, 0x1a8d1068), bits(0x3f147e88, 0xa03792a6), bits(0x3f12b80f, 0x32f0a7e9),
    bits(0xbef375cb, 0xdb605373), bits(0x3efb2a70, 0x74bf7ad4)];
const PIO4: f64 = bits(0x3fe921fb, 0x54442d18);
const PIO4LO: f64 = bits(0x3c81a626, 0x33145c07);
/// tan on [-pi/4, pi/4] (fdlibm k_tan.c); below 2^-28 fdlibm's `(int)x == 0` is always true and is left out.
fn k_tan(mut x: f64, mut y: f64, iy: i32) -> f64 {
    let hx = hi(x);
    let ix = hx & 0x7fffffff;
    if ix < 0x3e300000 {
        let low = lo(x);
        if ((ix as u32 | low) | ((iy + 1) as u32)) == 0 { return 1.0 / x.abs(); }
        if iy == 1 { return x; }
        let w = x + y;
        let z = set_lo0(w);
        let v = y - (z - x);
        let a = -1.0 / w;
        let t = set_lo0(a);
        let s = 1.0 + t * z;
        return t + a * (s + t * v);
    }
    let big = ix >= 0x3fe59428;
    if big {
        if hx < 0 { x = -x; y = -y; }
        let z = PIO4 - x;
        let w = PIO4LO - y;
        x = z + w;
        y = 0.0;
    }
    let z = x * x;
    let w = z * z;
    let mut r = TT[1] + w * (TT[3] + w * (TT[5] + w * (TT[7] + w * (TT[9] + w * TT[11]))));
    let v = z * (TT[2] + w * (TT[4] + w * (TT[6] + w * (TT[8] + w * (TT[10] + w * TT[12])))));
    let s = z * x;
    r = y + z * (s * (r + v) + y);
    r += TT[0] * s;
    let w = x + r;
    if big {
        let v = iy as f64;
        return ((1 - ((hx >> 30) & 2)) as f64) * (v - 2.0 * (x - (w * w / (w + v) - r)));
    }
    if iy == 1 { return w; }
    let z = set_lo0(w);
    let v = r - (z - x);
    let a = -1.0 / w;
    let t = set_lo0(a);
    let s = 1.0 + t * z;
    t + a * (s + t * v)
}
/// tan x (fdlibm s_tan.c).
pub fn tan(x: f64) -> f64 {
    let ix = hi(x) & 0x7fffffff;
    if ix <= 0x3fe921fb { return k_tan(x, 0.0, 1); }
    if ix >= 0x7ff00000 { return x - x; }
    let (n, a, b) = rem_pio2(x);
    k_tan(a, b, 1 - (((n & 1) << 1) as i32))
}

const PIO2_HI: f64 = bits(0x3ff921fb, 0x54442d18);
const PIO2_LO: f64 = bits(0x3c91a626, 0x33145c07);
const PS0: f64 = bits(0x3fc55555, 0x55555555);
const PS1: f64 = bits(0xbfd4d612, 0x03eb6f7d);
const PS2: f64 = bits(0x3fc9c155, 0x0e884455);
const PS3: f64 = bits(0xbfa48228, 0xb5688f3b);
const PS4: f64 = bits(0x3f49efe0, 0x7501b288);
const PS5: f64 = bits(0x3f023de1, 0x0dfdf709);
const QS1: f64 = bits(0xc0033a27, 0x1c8a2d4b);
const QS2: f64 = bits(0x40002ae5, 0x9c598ac8);
const QS3: f64 = bits(0xbfe6066c, 0x1b8d0159);
const QS4: f64 = bits(0x3fb3b8c5, 0xb12e9282);
/// acos x (fdlibm e_acos.c).
pub fn acos(x: f64) -> f64 {
    let hx = hi(x);
    let ix = hx & 0x7fffffff;
    if ix >= 0x3ff00000 {
        if ((ix - 0x3ff00000) as u32 | lo(x)) == 0 { if hx > 0 { return 0.0; } return PI + 2.0 * PIO2_LO; }
        return (x - x) / (x - x);
    }
    if ix < 0x3fe00000 {
        if ix <= 0x3c600000 { return PIO2_HI + PIO2_LO; }
        let z = x * x;
        let p = z * (PS0 + z * (PS1 + z * (PS2 + z * (PS3 + z * (PS4 + z * PS5)))));
        let q = 1.0 + z * (QS1 + z * (QS2 + z * (QS3 + z * QS4)));
        let r = p / q;
        PIO2_HI - (x - (PIO2_LO - x * r))
    } else if hx < 0 {
        let z = (1.0 + x) * 0.5;
        let p = z * (PS0 + z * (PS1 + z * (PS2 + z * (PS3 + z * (PS4 + z * PS5)))));
        let q = 1.0 + z * (QS1 + z * (QS2 + z * (QS3 + z * QS4)));
        let s = z.sqrt();
        let r = p / q;
        let w = r * s - PIO2_LO;
        PI - 2.0 * (s + w)
    } else {
        let z = (1.0 - x) * 0.5;
        let s = z.sqrt();
        let df = set_lo0(s);
        let c = (z - df * df) / (s + df);
        let p = z * (PS0 + z * (PS1 + z * (PS2 + z * (PS3 + z * (PS4 + z * PS5)))));
        let q = 1.0 + z * (QS1 + z * (QS2 + z * (QS3 + z * QS4)));
        let r = p / q;
        let w = r * s + c;
        2.0 * (df + w)
    }
}

const CB1: u32 = 715094163;
const CB2: u32 = 696219795;
const CP0: f64 = bits(0x3ffe03e6, 0x0f61e692);
const CP1: f64 = bits(0xbffe28e0, 0x92f02420);
const CP2: f64 = bits(0x3ff9f160, 0x4a49d6c2);
const CP3: f64 = bits(0xbfe844cb, 0xbee751d9);
const CP4: f64 = bits(0x3fc2b000, 0xd4e4edd7);
/// cbrt x (FreeBSD msun s_cbrt.c, as V8 ports it).
pub fn cbrt(x: f64) -> f64 {
    let mut hx = hi(x) as u32;
    let low = lo(x);
    let sign = hx & 0x80000000;
    hx ^= sign;
    if hx >= 0x7ff00000 { return x + x; }
    let mut t: f64;
    if hx < 0x00100000 {
        if (hx | low) == 0 { return x; }
        t = bits(0x43500000, 0);
        t *= x;
        let high = hi(t) as u32;
        t = bits(sign | ((high & 0x7fffffff) / 3 + CB2), 0);
    } else {
        t = bits(sign | (hx / 3 + CB1), 0);
    }
    let mut r = (t * t) * (t / x);
    t = t * ((CP0 + r * (CP1 + r * CP2)) + ((r * r) * r) * (CP3 + r * CP4));
    t = f64::from_bits(t.to_bits().wrapping_add(0x8000_0000) & 0xffff_ffff_c000_0000);
    let s = t * t;
    r = x / s;
    let w = t + t;
    r = (r - t) / (w + r);
    t + t * r
}

const Q1: f64 = bits(0xbfa11111, 0x111110f4);
const Q2: f64 = bits(0x3f5a01a0, 0x19fe5585);
const Q3: f64 = bits(0xbf14ce19, 0x9eaadbb7);
const Q4: f64 = bits(0x3ed0cfca, 0x86e65239);
const Q5: f64 = bits(0xbe8afdb7, 0x6e09c32d);
/// e^x - 1 (fdlibm s_expm1.c).
pub fn expm1(mut x: f64) -> f64 {
    let mut hx = hi(x);
    let xsb = (hx as u32) & 0x80000000;
    hx &= 0x7fffffff;
    let (hi_, lo_, k): (f64, f64, i32);
    let mut c = 0.0f64;
    if hx >= 0x4043687a {
        if hx >= 0x40862e42 {
            if hx >= 0x7ff00000 {
                if ((hx & 0xfffff) as u32 | lo(x)) != 0 { return x + x; }
                return if xsb == 0 { x } else { -1.0 };
            }
            if x > O_THRESHOLD { return f64::INFINITY; }
        }
        if xsb != 0 && x + TINY < 0.0 { return TINY - 1.0; }
    }
    if hx > 0x3fd62e42 {
        if hx < 0x3ff0a2b2 {
            if xsb == 0 { hi_ = x - LN2_HI; lo_ = LN2_LO; k = 1; } else { hi_ = x + LN2_HI; lo_ = -LN2_LO; k = -1; }
        } else {
            k = (INVLN2 * x + (if xsb == 0 { 0.5 } else { -0.5 })).trunc() as i32;
            let t = k as f64;
            hi_ = x - t * LN2_HI;
            lo_ = t * LN2_LO;
        }
        x = hi_ - lo_;
        c = (hi_ - x) - lo_;
    } else if hx < 0x3c900000 {
        let t = HUGE + x;
        return x - (t - (HUGE + x));
    } else {
        k = 0;
    }
    let hfx = 0.5 * x;
    let hxs = x * hfx;
    let r1 = 1.0 + hxs * (Q1 + hxs * (Q2 + hxs * (Q3 + hxs * (Q4 + hxs * Q5))));
    let mut t = 3.0 - r1 * hfx;
    let mut e = hxs * ((r1 - t) / (6.0 - x * t));
    if k == 0 { return x - (x * e - hxs); }
    e = x * (e - c) - c;
    e -= hxs;
    if k == -1 { return 0.5 * (x - e) - 0.5; }
    if k == 1 {
        if x < -0.25 { return -2.0 * (e - (x + 0.5)); }
        return 1.0 + 2.0 * (x - e);
    }
    let mut y: f64;
    if k <= -2 || k > 56 {
        y = 1.0 - (e - x);
        if k == 1024 { y = y * 2.0 * bits(0x7fe00000, 0); } else { y = y * bits(((0x3ff + k) << 20) as u32, 0); }
        return y - 1.0;
    }
    let twopk = bits(((0x3ff + k) << 20) as u32, 0);
    if k < 20 {
        t = bits((0x3ff00000 - (0x200000 >> k)) as u32, 0);
        y = t - (e - x);
        y = y * twopk;
    } else {
        t = bits(((0x3ff - k) << 20) as u32, 0);
        y = x - (e + t);
        y += 1.0;
        y = y * twopk;
    }
    y
}
/// tanh x (fdlibm s_tanh.c).
pub fn tanh(x: f64) -> f64 {
    let jx = hi(x);
    let ix = jx & 0x7fffffff;
    if ix >= 0x7ff00000 { if jx >= 0 { return 1.0 / x + 1.0; } return 1.0 / x - 1.0; }
    let z: f64;
    if ix < 0x40360000 {
        if ix < 0x3e300000 && HUGE + x > 1.0 { return x; }
        if ix >= 0x3ff00000 {
            let t = expm1(2.0 * x.abs());
            z = 1.0 - 2.0 / (t + 2.0);
        } else {
            let t = expm1(-2.0 * x.abs());
            z = -t / (t + 2.0);
        }
    } else {
        z = 1.0 - TINY;
    }
    if jx >= 0 { z } else { -z }
}

/// The living town's dice (living.js S.livingDice): a hash of the battle's seed, an id and a count, in [0, 1).
#[inline(always)]
fn mix32(mut h: u32) -> u32 {
    h ^= h >> 16; h = h.wrapping_mul(0x21f0aaad); h ^= h >> 15; h = h.wrapping_mul(0x735a2d97); h ^= h >> 15; h
}
#[inline(always)]
pub fn living_dice(seed: i32, id: i32, n: i32) -> f64 {
    let mut h = mix32((seed as u32) ^ 0x9e3779b9);
    h = mix32(h ^ (id.wrapping_add(0x7feb352d) as u32).wrapping_mul(0x846ca68b));
    h = mix32(h ^ (n.wrapping_add(0x165667b1) as u32).wrapping_mul(0xc2b2ae35));
    h as f64 / 4294967296.0
}

/// The kit over arrays: out[k] = f(a[k], b[k]). Every core exports it as `dm_batch` (test-hybrid-dmath.cjs, and the
/// page's kernel fuzz at load, hybrid.js), and dmath.js's `batch` is the same table, so the two halves are compared
/// function by function in the engine the player has. The dice take integers; a and b are truncated first (the
/// callers pass whole numbers in range).
pub fn batch(f: u32, a: &[f64], b: &[f64], out: &mut [f64]) {
    let n = out.len();
    for k in 0..n {
        let (x, y) = (a[k], b[k]);
        out[k] = match f {
            0 => exp(x), 1 => ln(x), 2 => log10(x), 3 => sin(x), 4 => cos(x), 5 => atan(x), 6 => atan2(x, y),
            7 => pow(x, y), 8 => hypot(x, y), 9 => norm(x, y),
            10 => living_dice(dice_int(x), dice_int(y), 3),
            11 => jsign(x), 12 => jmin(x, y), 13 => jmax(x, y), 14 => clamp(x, -1.0, y),
            15 => tan(x), 16 => acos(x), 17 => cbrt(x), 18 => expm1(x), 19 => tanh(x),
            _ => f64::NAN,
        };
    }
}
/// A whole number for the dice: truncated and clamped into i32 first (NaN is 0), so the cast is the same in both halves.
fn dice_int(x: f64) -> i32 { clamp(x.trunc(), -2147483648.0, 2147483647.0) as i32 }
/// How many functions `batch` knows (0 .. BATCH_FNS).
pub const BATCH_FNS: u32 = 20;
