//! zrow — the packed store's column list and its binding (HYBRID.md §4, Appendix A.1). Hybrid H0.
//!
//! The host owns the layout: the JavaScript half (wasm-core.js's `schema`, `layout` and `views`) reads a schema string,
//! lays the columns out 8-aligned in the core's linear memory, and hands the core one byte offset per column and one
//! capacity per section. The core is written against the same column list, given once to the `store!` macro below,
//! which makes from it the struct of slices the phases use, the binding that checks every offset, and the schema
//! string itself (with `stringify!`, so that the Rust text and the JavaScript text must agree letter for letter:
//! their FNV-1a hashes are compared before anything is bound, and a column added on one side only is refused).
//!
//! THE SCHEMA STRING. `tag` then, for each section, `|name;` (a fixed block, capacity 1) or `|name@k;` (counted: its
//! live count is the control block's f64 number k, its capacity the host's), and then each column as `col:type;` or
//! `col:type*w;` (w elements a row). Types: f64, f32, i32, u32, u16, u8. By convention the first section is the fixed
//! block and its first column is `ctrl` (the f64 control block), and the counted section of the agents is `rows`.
//!
//! THE DIGEST (`<p>_digest(a, b)`, HYBRID §3.4, §7.2): FNV-1a 32 over 32-bit words, column by column in layout order:
//! a fixed block whole; `rows` for rows a..b; any other counted section for its live elements 0..count. An f64 is two
//! words (low, then high), every other type one (u16 and u8 widened). So the digest never sees capacity or the stale
//! slots past a count, and a store grown to a larger capacity digests as before (test-hybrid-growth.cjs).
//! wasm-core.js's `digest` is the same over the twin's views, word for word.
//!
//! The Infected's row (`zrow/1`, Appendix A.2) is Z's to write here, at Stage 2's M3, with this macro; H0 lands the
//! macro and the hash, and the demonstration core (rust/hdemo) uses them.

/// FNV-1a 32 of a string's bytes: the schema's hash, as wasm-core.js's `fnv` computes it.
pub const fn fnv1a(s: &str) -> u32 {
    let b = s.as_bytes();
    let mut h: u32 = 0x811c_9dc5;
    let mut i = 0;
    while i < b.len() {
        h ^= b[i] as u32;
        h = h.wrapping_mul(0x0100_0193);
        i += 1;
    }
    h
}

/// One word into the digest.
#[inline(always)]
pub fn mix(h: u32, w: u32) -> u32 { (h ^ w).wrapping_mul(0x0100_0193) }

/// A column's element, as the digest's words.
pub trait Words: Copy { fn words(self, h: u32) -> u32; }
impl Words for f64 { #[inline(always)] fn words(self, h: u32) -> u32 { let b = self.to_bits(); mix(mix(h, b as u32), (b >> 32) as u32) } }
impl Words for f32 { #[inline(always)] fn words(self, h: u32) -> u32 { mix(h, self.to_bits()) } }
impl Words for i32 { #[inline(always)] fn words(self, h: u32) -> u32 { mix(h, self as u32) } }
impl Words for u32 { #[inline(always)] fn words(self, h: u32) -> u32 { mix(h, self) } }
impl Words for u16 { #[inline(always)] fn words(self, h: u32) -> u32 { mix(h, self as u32) } }
impl Words for u8 { #[inline(always)] fn words(self, h: u32) -> u32 { mix(h, self as u32) } }

/// The digest of elements lo..hi of a column (clipped to its length).
#[inline]
pub fn hash_part<T: Words>(mut h: u32, s: &[T], lo: usize, hi: usize) -> u32 {
    let e = if hi < s.len() { hi } else { s.len() };
    let mut i = lo;
    while i < e { h = s[i].words(h); i += 1; }
    h
}

/// A count from the control block (an f64 the host and the phases keep whole): 0 for anything not positive.
#[inline(always)]
pub fn count_of(x: f64) -> usize { if x > 0.0 { x.floor() as usize } else { 0 } }
#[inline(always)]
pub fn umin(a: usize, b: usize) -> usize { if a < b { a } else { b } }

/// The bytes of linear memory there are now (a column must lie inside them).
#[inline(always)]
pub fn memory_bytes() -> usize {
    #[cfg(target_arch = "wasm32")]
    { core::arch::wasm32::memory_size(0) * 65536 }
    #[cfg(not(target_arch = "wasm32"))]
    { usize::MAX }
}

/// One column, checked: aligned for its type and inside memory. Err(4) otherwise (the host's layout is wrong).
///
/// # Safety
/// `base` must be the start of a region the host laid out with `wasm-core.js`'s `layout`, which nobody else writes
/// while a phase runs (HYBRID §4.2: the host writes only between calls).
#[inline]
pub unsafe fn column<T>(base: *mut u8, off: u32, len: usize, mem: usize) -> Result<&'static mut [T], u32> {
    let p = match (base as usize).checked_add(off as usize) { Some(p) => p, None => return Err(4) };
    if p % core::mem::align_of::<T>() != 0 { return Err(4); }
    let bytes = match len.checked_mul(core::mem::size_of::<T>()) { Some(b) => b, None => return Err(4) };
    let end = match p.checked_add(bytes) { Some(e) => e, None => return Err(4) };
    if end > mem { return Err(4); }
    Ok(core::slice::from_raw_parts_mut(p as *mut T, len))
}

/// The store: `store!{ "tag/1"; fixed { ctrl: f64 * 16, ... } rows @ 4 { x: f64, ... } ... }` makes
/// `SCHEMA`, `HASH`, `NCOLS`, `NSECS`, `struct Store` (one `&'static mut [T]` per column), `Store::bind(base, offs,
/// caps)` (Err: 2 wrong number of offsets, 3 wrong number of capacities or a fixed block's not 1, 4 a column out of
/// place) and `Store::digest(a, b)`.
#[macro_export]
macro_rules! store {
    ( $tag:literal; $( $sec:ident $( @ $cnt:literal )? { $( $col:ident : $ty:ident $( * $w:literal )? ),* $(,)? } )* ) => {
        pub const SCHEMA: &str = concat!($tag, $( "|", stringify!($sec), $( "@", stringify!($cnt), )? ";",
            $( stringify!($col), ":", stringify!($ty), $( "*", stringify!($w), )? ";", )* )*);
        pub const HASH: u32 = $crate::fnv1a(SCHEMA);
        pub const NCOLS: usize = 0 $( $( + [stringify!($col)].len() )* )*;
        pub const NSECS: usize = 0 $( + [stringify!($sec)].len() )*;
        pub struct Store { $( $( pub $col: &'static mut [$ty], )* )* }
        impl Store {
            /// # Safety
            /// See `zrow::column`: the offsets and capacities are the host's layout of memory it owns.
            pub unsafe fn bind(base: *mut u8, offs: &[u32], caps: &[u32]) -> Result<Store, u32> {
                if offs.len() != NCOLS { return Err(2); }
                if caps.len() != NSECS { return Err(3); }
                let mem = $crate::memory_bytes();
                let mut k = 0usize;
                let mut s = 0usize;
                $(
                    let counted: &[usize] = &[$($cnt)?];
                    let cap = caps[s] as usize;
                    if counted.is_empty() && cap != 1 { return Err(3); }
                    $(
                        let $col: &'static mut [$ty] = $crate::column::<$ty>(base, offs[k], cap * [$($w,)? 1usize][0], mem)?;
                        k += 1;
                    )*
                    s += 1;
                )*
                let _ = (k, s);
                Ok(Store { $( $( $col, )* )* })
            }
            /// FNV-1a 32 of the state: fixed blocks whole, `rows` a..b, other counted sections 0..count.
            pub fn digest(&self, a: usize, b: usize) -> u32 {
                let mut h: u32 = 0x811c_9dc5;
                $(
                    let counted: &[usize] = &[$($cnt)?];
                    let (lo, hi) = if counted.is_empty() { (0usize, usize::MAX) } else {
                        let n = $crate::count_of(self.ctrl[counted[0]]);
                        if stringify!($sec) == "rows" { ($crate::umin(a, n), $crate::umin(b, n)) } else { (0usize, n) }
                    };
                    $(
                        {
                            let w: usize = [$($w,)? 1usize][0];
                            let lo_e = if lo == usize::MAX { lo } else { lo * w };
                            let hi_e = if hi == usize::MAX { hi } else { hi * w };
                            h = $crate::hash_part(h, &self.$col[..], lo_e, hi_e);
                        }
                    )*
                )*
                h
            }
        }
    };
}
