//! moves — the recorded movement's search: of the rows of the recording (a frame each, the takes' own and then their
//! mirrors), the one whose features are nearest a query; and a man's pose read between two rows. Its twin is
//! moves-core.js, its layout moves-schema.js.
//!
//! The search is exact, the same row as costing every row would give, ties to the first, and it is cheap: the rows lie
//! in slots laid by where they lie, the slots in boxes of 16 and boxes of 64, each with every feature's least and most,
//! and a box that cannot hold a row nearer than the best found so far is passed over whole; the boxes of 64 are opened
//! least bound first, and the features added most telling first (phases.rs); the store keeps what the search reads by
//! slot, in the order it reads it (moves-schema.js). Every number is made with + - * / alone, which IEEE 754 fixes to
//! the last bit, so this crate and its twin give the same row and the same cost on any machine.
//!
//! This file is the exports and the binding; the phases are in phases.rs, which allocates nothing (the lint checks).
#![allow(non_snake_case, dead_code, clippy::missing_safety_doc)]

mod phases;

zrow::store! {
    "moves/3";
    fixed { ctrl: f64 * 16, q: f64 * 31, res: f64 * 8, out: f64 * 45, fo: f64 * 31 }
    db @ 4 { fs: f32 * 31, os: u8, ord: i32, so: i32, nx: i32, pose: f32 * 45 }
    bx @ 5 { bl: f32 * 62 }
    bb @ 6 { sl: f32 * 62, pb: f64, hp: u32 }
}

/// The core's revision: moves-schema.js's REV must be the same, or the loader refuses the core.
pub const REV: u32 = 4;

// The control block (moves-schema.js CTRL): the row playing now, the place to sample, the gaits a row may be jumped to
// for (a row's ok has those bits; 1 to 255, else every gait), the counts of the sections.
pub const T_CUR: usize = 0; pub const T_T: usize = 1; pub const T_MASK: usize = 2;
pub const T_ROWS: usize = 4; pub const T_B16: usize = 5; pub const T_B64: usize = 6;
// The search's answer (moves-schema.js RES).
pub const R_BEST: usize = 0; pub const R_COST: usize = 1; pub const R_CUR: usize = 2;
pub const R_COSTED: usize = 3; pub const R_SKIP16: usize = 4; pub const R_SKIP64: usize = 5;

/// A row's features, and the numbers of its pose (15 joints, x y z): moves-schema.js NF and NP.
pub const NF: usize = 31;
pub const NP: usize = 45;
/// The rows in a small box and in a large one; a large box is four small ones in a row (moves-schema.js B16, B64).
pub const B16: usize = 16; pub const B64: usize = 64; pub const PER: usize = 4;

/// The bound store. The search's only scratch is its heap of boxes, pb and hp, columns of the store.
pub struct Core {
    pub z: Store,
}

static mut CORE: Option<Core> = None;
#[inline(always)]
fn core() -> &'static mut Core {
    // A phase called before a store is bound is the host's bug: unwrap traps, and the engine stands the core down.
    unsafe { (*core::ptr::addr_of_mut!(CORE)).as_mut().unwrap() }
}

/// The schema's hash: the host binds only when its own is the same.
#[no_mangle] pub extern "C" fn mv_schema_hash() -> u32 { HASH }
/// The core's revision, which must be its twin's REV.
#[no_mangle] pub extern "C" fn mv_version() -> u32 { REV }
/// `bytes` of zeroed, 8-aligned memory in this module (the store, the binding's tables). Only between calls.
#[no_mangle] pub extern "C" fn mv_alloc(bytes: u32) -> *mut u8 {
    let words = (bytes as usize).div_ceil(8);
    let mut v: Vec<u64> = vec![0u64; if words > 1 { words } else { 1 }];
    let p = v.as_mut_ptr() as *mut u8;
    core::mem::forget(v);
    p
}
/// Give back what mv_alloc gave, with the same size.
#[no_mangle] pub unsafe extern "C" fn mv_free(p: *mut u8, bytes: u32) {
    let words = (bytes as usize).div_ceil(8);
    let w = if words > 1 { words } else { 1 };
    drop(Vec::from_raw_parts(p as *mut u64, w, w));
}
/// Bind the store at `base`: one u32 offset per column (`noffs` of them), one u32 capacity per section. 0 when bound;
/// 1 the schema hash is not ours; 2 the wrong number of offsets; 3 the wrong capacities; 4 a column out of place.
#[no_mangle] pub unsafe extern "C" fn mv_bind(base: *mut u8, offs: *const u32, noffs: u32, caps: *const u32, hash: u32) -> u32 {
    if hash != HASH { return 1; }
    if noffs as usize != NCOLS { return 2; }
    let offs = core::slice::from_raw_parts(offs, NCOLS);
    let caps = core::slice::from_raw_parts(caps, NSECS);
    let z = match Store::bind(base, offs, caps) { Ok(z) => z, Err(e) => return e };
    *core::ptr::addr_of_mut!(CORE) = Some(Core { z });
    0
}
/// FNV-1a 32 of the state (zrow's digest): the fixed block, then each counted section's live part.
#[no_mangle] pub extern "C" fn mv_digest(a: u32, b: u32) -> u32 { core().z.digest(a as usize, b as usize) }
/// The search (phases.rs): the row nearest the query, against the bar of the row playing now.
#[no_mangle] pub extern "C" fn mv_search() { core().search(); }
/// The sample (phases.rs): the pose at ctrl[1], between a row and the next in its take.
#[no_mangle] pub extern "C" fn mv_sample() { core().sample(); }
