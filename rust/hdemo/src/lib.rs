//! hdemo — Hybrid H0's demonstration core (HYBRID.md §3, §4.2, §7). Its twin is hdemo-twin.js, its layout
//! hdemo-schema.js; the tests use it, the game does not.
//!
//! It exists so that the foundation is proved on a real core before Stage 2's first (zcrowd, H1) is written: every part
//! of the ABI (§3.4) — the schema hash and the version the loader checks, the host's store bound by offsets, scratch
//! reserved at bind and never grown by a phase, a bounded list that sets the control block's `room` word when it is
//! full, fixed-width events, the in-core digest the sampled shadow compares — and every function of the maths kit, in
//! a step with enough branches (desire, a crawl, the map's edge, rows against rows by cell lists, rows against men,
//! a reach when excited, groans by 16 m squares once a second) for the kernel fuzz, the trap and the growth tests to
//! mean something. It is shaped as zcrowd will be (STAGE2 §4.4), smaller.
//!
//! This file is the exports and the binding; the phases are in phases.rs, which allocates nothing (the lint checks).
#![allow(non_snake_case, dead_code, clippy::missing_safety_doc)]

mod phases;

zrow::store! {
    "hdemo/1";
    fixed { ctrl: f64 * 16, count: u32 * 16, param: f64 * 16 }
    rows @ 4 { x: f64, y: f64, px: f64, py: f64, tx: f64, ty: f64, E: f64, ph: f64, vx: f32, vy: f32, hx: f32, hy: f32,
               vmax: f32, rad: f32, rid: i32, flag: u16, cnt: u8 }
    men @ 5 { mx: f64, my: f64, mdx: f64, mdy: f64, mr: f32, mid: i32, mcnt: u16 }
    events @ 6 { ev: f64 * 8 }
    contacts @ 7 { crow: u32, cman: u32, cnx: f32, cny: f32, cov: f32 }
}

/// The core's revision: hdemo-schema.js's REV must be the same, or the loader refuses the core (HYBRID §3.4).
pub const REV: u32 = 1;

// The control block (hdemo-schema.js CTRL).
pub const T_TIME: usize = 0; pub const T_DT: usize = 1; pub const T_W: usize = 2; pub const T_H: usize = 3;
pub const T_N: usize = 4; pub const T_M: usize = 5; pub const T_NEV: usize = 6; pub const T_NCT: usize = 7;
pub const T_TICK: usize = 8; pub const T_SEED: usize = 9; pub const T_GROANSEC: usize = 10;
// The counters (COUNT): the room word first.
pub const K_ROOM: usize = 0; pub const K_DROPPED: usize = 1; pub const K_ROWC: usize = 2; pub const K_MANC: usize = 3;
pub const K_WALL: usize = 4; pub const K_REACH: usize = 5; pub const K_GROAN: usize = 6; pub const K_LOW: usize = 7;
pub const K_STEPS: usize = 8;
// The parameters (PARAM).
pub const P_CELL: usize = 0; pub const P_TAU: usize = 1; pub const P_NEAR: usize = 2; pub const P_WOBBLE: usize = 3;
pub const P_WFREQ: usize = 4; pub const P_REACHE: usize = 5; pub const P_EDECAY: usize = 6; pub const P_GROAN0: usize = 7;
pub const P_GROANEVERY: usize = 8; pub const P_SQUARE: usize = 9; pub const P_MANSHARE: usize = 10; pub const P_LOW: usize = 11;
pub const P_GAIT: usize = 12; pub const P_MOVING: usize = 13; pub const P_EKICK: usize = 14;
// Flags, room bits, event kinds.
pub const ON: u16 = 1; pub const LOW: u16 = 2; pub const DESIRE: u16 = 4; pub const HELD: u16 = 8;
pub const ROOM_CONTACTS: u32 = 1; pub const ROOM_EVENTS: u32 = 2;
pub const EV_GROAN: f64 = 1.0; pub const EV_REACH: f64 = 3.0;
pub const EVW: usize = 8;

/// The bound store and the step's scratch. Scratch is the core's own (the twin has its own copy of the same), sized
/// from the capacities at bind; no phase allocates.
pub struct Core {
    pub z: Store,
    pub mask: usize,
    // the rows' cells, by a counting sort over hashed buckets (index order within a bucket)
    pub head: Vec<u32>, pub fill: Vec<u32>, pub order: Vec<u32>, pub rcx: Vec<i32>, pub rcy: Vec<i32>, pub rb: Vec<u32>,
    // the groan squares (open addressing over the same number of buckets; filled in the order each first fills)
    pub gkey: Vec<i32>, pub gn: Vec<u32>, pub gx: Vec<f64>, pub gy: Vec<f64>, pub gorder: Vec<u32>, pub gused: Vec<u8>,
}

/// Buckets for a capacity of rows: a power of two, at least twice the rows (so the squares' table always has room).
pub fn buckets_for(cap: usize) -> usize {
    let want = if cap * 2 > 16 { cap * 2 } else { 16 };
    let mut b = 16usize;
    while b < want { b *= 2; }
    b
}

static mut CORE: Option<Core> = None;
#[inline(always)]
fn core() -> &'static mut Core {
    // A phase called before a store is bound is the host's bug: unwrap traps, and the engine stands the core down.
    unsafe { (*core::ptr::addr_of_mut!(CORE)).as_mut().unwrap() }
}

/// The schema's hash: the host binds only when its own is the same.
#[no_mangle] pub extern "C" fn hd_schema_hash() -> u32 { HASH }
/// The core's revision, which must be its twin's REV.
#[no_mangle] pub extern "C" fn hd_version() -> u32 { REV }
/// `bytes` of zeroed, 8-aligned memory in this module (the store, the host's tables). Only between steps.
#[no_mangle] pub extern "C" fn hd_alloc(bytes: u32) -> *mut u8 {
    let words = (bytes as usize).div_ceil(8);
    let mut v: Vec<u64> = vec![0u64; if words > 1 { words } else { 1 }];
    let p = v.as_mut_ptr() as *mut u8;
    core::mem::forget(v);
    p
}
/// Give back what hd_alloc gave, with the same size.
#[no_mangle] pub unsafe extern "C" fn hd_free(p: *mut u8, bytes: u32) {
    let words = (bytes as usize).div_ceil(8);
    let w = if words > 1 { words } else { 1 };
    drop(Vec::from_raw_parts(p as *mut u64, w, w));
}
/// Bind the store at `base`: one u32 offset per column (`noffs` of them), one u32 capacity per section. 0 when bound;
/// 1 the schema hash is not ours; 2 the wrong number of offsets; 3 the wrong capacities; 4 a column out of place.
/// Every scratch buffer is sized here, from the capacities; no phase allocates afterwards (HYBRID §3.4, §4.2).
#[no_mangle] pub unsafe extern "C" fn hd_bind(base: *mut u8, offs: *const u32, noffs: u32, caps: *const u32, hash: u32) -> u32 {
    if hash != HASH { return 1; }
    if noffs as usize != NCOLS { return 2; }
    let offs = core::slice::from_raw_parts(offs, NCOLS);
    let caps = core::slice::from_raw_parts(caps, NSECS);
    let z = match Store::bind(base, offs, caps) { Ok(z) => z, Err(e) => return e };
    let cap = z.x.len();
    let nb = buckets_for(cap);
    *core::ptr::addr_of_mut!(CORE) = Some(Core {
        z, mask: nb - 1,
        head: vec![0; nb + 1], fill: vec![0; nb], order: vec![0; cap], rcx: vec![0; cap], rcy: vec![0; cap], rb: vec![0; cap],
        gkey: vec![0; nb], gn: vec![0; nb], gx: vec![0.0; nb], gy: vec![0.0; nb], gorder: vec![0; cap], gused: vec![0; nb],
    });
    0
}
/// FNV-1a 32 of the state (zrow's digest): the fixed block, rows a..b, the live men, events and contacts.
#[no_mangle] pub extern "C" fn hd_digest(a: u32, b: u32) -> u32 { core().z.digest(a as usize, b as usize) }
/// The phases (phases.rs): a step is begin(dt), step(), groans().
#[no_mangle] pub extern "C" fn hd_begin(dt: f64) { core().begin(dt); }
#[no_mangle] pub extern "C" fn hd_step() { core().step(); }
#[no_mangle] pub extern "C" fn hd_groans() { core().groans(); }
/// Rebuild the step's scratch from the step's own record (px, py), as the twin's `scratch()` does: not needed by the
/// host, kept so the two halves have the same entry points.
#[no_mangle] pub extern "C" fn hd_scratch() { core().scratch(); }
/// The maths kit over arrays (test-hybrid-dmath.cjs; the page's kernel fuzz): out[k] = f(a[k], b[k]).
#[no_mangle] pub unsafe extern "C" fn dm_batch(f: u32, a: *const f64, b: *const f64, out: *mut f64, n: u32) {
    let a = core::slice::from_raw_parts(a, n as usize);
    let b = core::slice::from_raw_parts(b, n as usize);
    let out = core::slice::from_raw_parts_mut(out, n as usize);
    dmath::batch(f, a, b, out);
}
