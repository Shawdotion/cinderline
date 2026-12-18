//! The search and the sample: line for line moves-core.js, which is their definition.
//!
//! Nothing here allocates (test-hybrid-lint.cjs greps this file): the store is slices the host bound, and what the
//! search carries from row to row is a few numbers. Every expression is written in the twin's order, with + - * / and
//! abs alone; no f64 min or max (the comparisons are written out); no float is cast to an integer but through floor.
use crate::*;
use zrow::{count_of, umin};

/// THE COST of the row in slot s against the query q: the sum over the features d, in their own order, of
/// (q[d] - f[d]) squared, f[d] read where the slot keeps it (fs is laid in the order the features are added: pos[d]),
/// in 64 bits (a feature is stored in 32, and widened exactly). Taken whole for the row playing now, whose cost is the
/// bar, and for every row the search does not stop: this sum alone decides.
#[inline(always)]
fn cost(q: &[f64], fs: &[f32], s: usize, pos: &[usize; NF]) -> f64 {
    let f = &fs[s * NF..s * NF + NF];
    let mut t = 0.0;
    for d in 0..NF { let e = q[d] - f[pos[d]] as f64; t = t + e * e; }
    t
}

/// The features of the first bound of a box of 64: the first K0 of the order.
const K0: usize = 5;
/// LIM = best x MARG: 1 + 2^-40, exactly. A sum is stopped only once it is over LIM (moves-core.js says why that
/// changes no answer: 2^-40 is more than a hundred times what the roundings of two sums of 31 squares, in any order,
/// and of LIM can make together).
const MARG: f64 = 1.0000000000009094947017729282379150390625;

/// THE GAP from x to [lo, hi], squared. (a + |a|) / 2 is a where a is over nought and nought otherwise, exactly (a + |a|
/// is a doubled, which is exact, or nought; halving is exact), and of a = lo - x and c = x - hi at most one is over
/// nought where lo is no more than hi: so the gap is the definition's, and the processor is spared a branch it cannot
/// foresee (which side of a box the query lies, feature by feature). Measured on 20,000 rows (tests/test-instep-core.cjs's),
/// the search alone, before the boxes were opened least first: at the row playing now 54 us with the branch, 8 without.
#[inline(always)]
fn gap2(x: f64, lo: f32, hi: f32) -> f64 {
    let a = lo as f64 - x;
    let c = x - hi as f64;
    let g = (a + a.abs()) * 0.5 + (c + c.abs()) * 0.5;
    g * g
}

/// THE ORDER the features are added in: fo when it is a permutation of 0 to 30, else their own; pos, where each
/// feature is in it. A broken order is never used, as it could add a feature twice and another not at all.
#[inline(always)]
fn order(fo: &[f64], out: &mut [usize; NF], pos: &mut [usize; NF]) {
    let mut seen: u32 = 0;
    let mut good = true;
    for k in 0..NF {
        let v = fo[k];
        if !(v >= 0.0 && v < NF as f64) || v.floor() != v { good = false; break; }
        let i = v.floor() as usize;
        if (seen >> i) & 1 != 0 { good = false; break; }
        seen = seen | (1u32 << i);
        out[k] = i;
    }
    if !good { for k in 0..NF { out[k] = k; } }
    for k in 0..NF { pos[out[k]] = k; }
}

/// THE HEAP of boxes of 64 waiting, by their first bound pb, least first, the lower box first where two are the same.
#[inline(always)]
fn down(pb: &[f64], hp: &mut [u32], mut i: usize, m: usize) {
    loop {
        let l = 2 * i + 1;
        if l >= m { return; }
        let mut c = l;
        let r = l + 1;
        if r < m {
            let (pr, pl) = (pb[hp[r] as usize], pb[hp[l] as usize]);
            if pr < pl || pr == pl && hp[r] < hp[l] { c = r; }
        }
        let (pc, pi) = (pb[hp[c] as usize], pb[hp[i] as usize]);
        if pc < pi || pc == pi && hp[c] < hp[i] { hp.swap(i, c); i = c; } else { return; }
    }
}

impl Core {
    /// THE SEARCH (moves-core.js search): of the rows that may be jumped to, the one nearest the query, if it is
    /// strictly nearer than the row playing now.
    ///
    /// The bar: the row playing now (ctrl[0]), when there is one and it may be jumped to, is the continuation; a jump
    /// is worth making only to a row that beats it, so its cost is the best to beat from the start. Else the bar is
    /// infinite and any row is better than none.
    ///
    /// The order: each box of 64 bounded over the first K0 features of the order; those not over LIM wait in the
    /// heap; opened least first, each one's bound finished, then its boxes of 16, then their slots' rows, every sum
    /// stopped once it is over LIM; all of it read by slot, in the order the store lays it (moves-schema.js). Once
    /// the least box waiting is over LIM, every box is: the search ends. A row not stopped is costed whole in the
    /// features' own order, and it is the best when it costs less, or the same and comes first in the recording: the
    /// answer is the plain loop's over every row, the same row and the same bits.
    pub fn search(&mut self) {
        let z = &mut self.z;
        let n = count_of(z.ctrl[T_ROWS]);
        let nb = count_of(z.ctrl[T_B16]);
        let ns = count_of(z.ctrl[T_B64]);
        let m0 = z.ctrl[T_MASK];
        let mask: u8 = if m0 >= 1.0 && m0 <= 255.0 { m0.floor() as u8 } else { 255 };
        let mut fo = [0usize; NF];
        let mut pos = [0usize; NF];
        order(&z.fo[..NF], &mut fo, &mut pos);
        let q = &z.q[..NF];
        // the query in the order the features are added: a row's sum and a box's bound read their numbers in turn
        let mut qo = [0.0f64; NF];
        for k in 0..NF { qo[k] = q[fo[k]]; }
        let fs = &z.fs[..];
        let os = &z.os[..];
        let ord = &z.ord[..];
        let so = &z.so[..];
        let (sl, bl) = (&z.sl[..], &z.bl[..]);
        let pb = &mut z.pb[..];
        let hp = &mut z.hp[..];
        let mut best = f64::INFINITY;
        let mut cur_cost = -1.0;
        let c = z.ctrl[T_CUR];
        if c >= 0.0 && c < n as f64 {
            let sc = so[c.floor() as usize];
            if sc >= 0 && (sc as usize) < n {
                let sc = sc as usize;
                let k = cost(q, fs, sc, &pos);
                cur_cost = k;
                if os[sc] & mask != 0 { best = k; }
            }
        }
        let mut at: i64 = -1;
        let mut costed: usize = 0; let mut skip16: usize = 0; let mut open64: usize = 0;
        let mut lim = best * MARG;
        // the first bounds; a box that may hold a row not over LIM waits
        let mut m: usize = 0;
        let mut s = 0;
        while s < ns {
            let o = s * NF * 2;
            let mut v = 0.0;
            for k in 0..K0 { v = v + gap2(qo[k], sl[o + 2 * k], sl[o + 2 * k + 1]); }
            if !(v > lim) { pb[s] = v; hp[m] = s as u32; m += 1; }
            s += 1;
        }
        let mut i = m / 2;
        while i > 0 { i -= 1; down(pb, hp, i, m); }
        while m > 0 {
            let s = hp[0] as usize;
            m -= 1; hp[0] = hp[m]; down(pb, hp, 0, m);
            if pb[s] > lim { break; }
            let o = s * NF * 2;
            let mut v = pb[s];
            let mut k = K0;
            while k < NF { v = v + gap2(qo[k], sl[o + 2 * k], sl[o + 2 * k + 1]); if v > lim { break; } k += 1; }
            if v > lim { continue; }
            open64 += 1;
            let b1 = umin(s * PER + PER, nb);
            let mut b = s * PER;
            while b < b1 {
                let ob = b * NF * 2;
                let mut w = 0.0;
                for k in 0..NF { w = w + gap2(qo[k], bl[ob + 2 * k], bl[ob + 2 * k + 1]); if w > lim { break; } }
                if w > lim { skip16 += 1; b += 1; continue; }
                let i1 = umin(b * B16 + B16, n);
                let mut j = b * B16;
                while j < i1 {
                    let si = j;
                    let r0 = ord[j];
                    j += 1;
                    if !(r0 >= 0 && (r0 as usize) < n) { continue; }
                    let r = r0 as usize;
                    if os[si] & mask == 0 { continue; }
                    costed += 1;
                    let ro = si * NF;
                    let mut sum = 0.0;
                    let mut k = 0;
                    while k < NF { let e = qo[k] - fs[ro + k] as f64; sum = sum + e * e; if sum > lim { break; } k += 1; }
                    if k < NF { continue; }
                    let full = cost(q, fs, si, &pos);
                    if full < best || full == best && at >= 0 && (r as i64) < at { best = full; at = r as i64; lim = best * MARG; }
                }
                b += 1;
            }
        }
        z.res[R_BEST] = at as f64;
        z.res[R_COST] = if at >= 0 { best } else { -1.0 };
        z.res[R_CUR] = cur_cost;
        z.res[R_COSTED] = costed as f64;
        z.res[R_SKIP16] = skip16 as f64;
        z.res[R_SKIP64] = (ns - open64) as f64;
    }

    /// THE SAMPLE (moves-core.js sample): out = pose[i] + (pose[j] - pose[i]) * a, where i is the row at or before t
    /// (ctrl[1], held within the rows), a the fraction of the way on, and j the next row in its take (i itself at the
    /// take's end, or where the next is no row). Nothing is written when there are no rows.
    pub fn sample(&mut self) {
        let z = &mut self.z;
        let n = count_of(z.ctrl[T_ROWS]);
        if n == 0 { return; }
        // Not over nought (nought itself, -0, NaN) is the first row, made +0 so that both halves take the same zero.
        let mut t = z.ctrl[T_T];
        if !(t > 0.0) { t = 0.0; }
        let top = (n - 1) as f64;
        if t > top { t = top; }
        let i = t.floor() as usize;
        let a = t - i as f64;
        let x = z.nx[i];
        let mut j = i;
        if x >= 0 && (x as usize) < n { j = x as usize; }
        let p = &z.pose[i * NP..i * NP + NP];
        let w = &z.pose[j * NP..j * NP + NP];
        for k in 0..NP { let v = p[k] as f64; z.out[k] = v + (w[k] as f64 - v) * a; }
    }
}
