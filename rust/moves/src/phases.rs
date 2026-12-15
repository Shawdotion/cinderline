//! The search and the sample: line for line moves-core.js, which is their definition.
//!
//! Nothing here allocates (test-hybrid-lint.cjs greps this file): the store is slices the host bound, and what the
//! search carries from row to row is a few numbers. Every expression is written in the twin's order, with + - * / and
//! abs alone; no f64 min or max (the comparisons are written out); no float is cast to an integer but through floor.
use crate::*;
use zrow::{count_of, umin};

/// THE COST of row r against the query q: the sum over the features d, in order, of (q[d] - ft[r][d]) squared, in 64
/// bits (a feature is stored in 32, and widened exactly). Taken whole for the row playing now, whose cost is the bar;
/// the search's own rows are stopped early (Core::search).
#[inline(always)]
fn cost(q: &[f64], ft: &[f32], r: usize) -> f64 {
    let f = &ft[r * NF..r * NF + NF];
    let mut s = 0.0;
    for d in 0..NF { let e = q[d] - f[d] as f64; s = s + e * e; }
    s
}

/// THE BOUND of box b, from each feature's least lo and most hi over its rows: the sum over d, in order, of the gap
/// from q[d] to [lo, hi] squared, nought where q[d] lies inside; stopped once its partial sum is not under the best,
/// since the sum only grows and the box is passed over all the same.
///
/// Why no row in the box costs less, to the last bit and not only in exact arithmetic: a row's feature v lies in
/// [lo, hi]. Where q is under lo, v - q is no less than lo - q, and rounding never turns that order round (rounding is
/// monotone), so its square is no less than the gap's; the same over hi; inside, the gap adds nothing. Then both sums
/// add their terms in the same order from nought, and a sum of no less terms, rounded at each step, is never less
/// (monotone again). So bound <= cost for every row the box holds, as the machine computes both.
///
/// The gap without a branch: (a + |a|) / 2 is a where a is over nought and nought otherwise, exactly (a + |a| is a
/// doubled, which is exact, or nought; halving is exact), and of a = lo - q and c = q - hi at most one is over nought
/// where lo is no more than hi, as in every box put lets in (it refuses a box that does not hold its rows). So the gap
/// is the definition's to the bit, and the processor is spared a branch it cannot foresee (which side of a box the
/// query lies, feature by feature). Measured on 20,000 rows (tests/test-instep-core.cjs's), the search alone: at the
/// row playing now 54 us with the branch, 8 without it and with the stop; a query anywhere, 97 and 60.
#[inline(always)]
fn bound(q: &[f64], lo: &[f32], hi: &[f32], b: usize, best: f64) -> f64 {
    let l = &lo[b * NF..b * NF + NF];
    let h = &hi[b * NF..b * NF + NF];
    let mut s = 0.0;
    for d in 0..NF {
        let x = q[d];
        let a = l[d] as f64 - x;
        let c = x - h[d] as f64;
        let g = (a + a.abs()) * 0.5 + (c + c.abs()) * 0.5;
        s = s + g * g;
        if !(s < best) { break; }
    }
    s
}

impl Core {
    /// THE SEARCH (moves-core.js search): of the rows that may be jumped to, the one nearest the query, if it is
    /// strictly nearer than the row playing now.
    ///
    /// The bar: the row playing now (ctrl[0]), when there is one and it may be jumped to, is the continuation; a jump
    /// is worth making only to a row that beats it, so its cost is the best to beat from the start (and the boxes are
    /// passed over from the first one). Else the bar is infinite and any row is better than none.
    ///
    /// The order: the boxes of 64 in turn, each one's four boxes of 16, each one's rows, all by index. A box whose
    /// bound is not under the best is passed over whole: none of its rows could be strictly under it. A row's cost is
    /// stopped once its partial sum is not under the best: the sum only grows. A row is the best only when it is
    /// strictly under, so of rows that cost the same the first in the recording keeps it, and nothing that ties the
    /// continuation replaces it: the answer is the plain loop's over every row, the same row and the same bits.
    pub fn search(&mut self) {
        let z = &mut self.z;
        let n = count_of(z.ctrl[T_ROWS]);
        let nb = count_of(z.ctrl[T_B16]);
        let ns = count_of(z.ctrl[T_B64]);
        let q = &z.q[..NF];
        let m = z.ctrl[T_MASK];
        let mask: u8 = if m >= 1.0 && m <= 255.0 { m.floor() as u8 } else { 255 };
        let mut best = f64::INFINITY;
        let mut cur_cost = -1.0;
        let c = z.ctrl[T_CUR];
        if c >= 0.0 && c < n as f64 {
            let r = c.floor() as usize;
            let k = cost(q, &z.ft[..], r);
            cur_cost = k;
            if z.ok[r] & mask != 0 { best = k; }
        }
        let mut at: i64 = -1;
        let mut costed: usize = 0; let mut skip16: usize = 0; let mut skip64: usize = 0;
        let mut s = 0;
        while s < ns {
            if !(bound(q, &z.slo[..], &z.shi[..], s, best) < best) { skip64 += 1; s += 1; continue; }
            let b1 = umin(s * PER + PER, nb);
            let mut b = s * PER;
            while b < b1 {
                if !(bound(q, &z.blo[..], &z.bhi[..], b, best) < best) { skip16 += 1; b += 1; continue; }
                let r1 = umin(b * B16 + B16, n);
                let mut r = b * B16;
                while r < r1 {
                    if z.ok[r] & mask != 0 {
                        costed += 1;
                        let f = &z.ft[r * NF..r * NF + NF];
                        let mut sum = 0.0;
                        for d in 0..NF {
                            let e = q[d] - f[d] as f64;
                            sum = sum + e * e;
                            if !(sum < best) { break; }
                        }
                        if sum < best { best = sum; at = r as i64; }
                    }
                    r += 1;
                }
                b += 1;
            }
            s += 1;
        }
        z.res[R_BEST] = at as f64;
        z.res[R_COST] = if at >= 0 { best } else { -1.0 };
        z.res[R_CUR] = cur_cost;
        z.res[R_COSTED] = costed as f64;
        z.res[R_SKIP16] = skip16 as f64;
        z.res[R_SKIP64] = skip64 as f64;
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
