//! zcrowd — the infected's bodies in a crowd: Stage 2's first core (HYBRID.md H1; STAGE2-PLAN §3, §4.4). Its twin is
//! z-core.js, which is its definition (HYBRID §2 rule 2), and its layout z-schema.js (zrow/1, HYBRID Appendix A.2, with
//! Z's own sections beside the rows). The host (z-store.js) lays the store out, writes the rows, the men's discs, the
//! parameters and the tables between calls, and calls the phases one by one through S.cores (hybrid.js), which never
//! says whether this core or the twin answered.
//!
//! This file is the column list, the exports and the binding; the phases are in phases.rs, which allocates nothing (the
//! lint checks). The column list below is z-schema.js's SCHEMA letter for letter: zc_schema_hash() is the FNV-1a of
//! the text the store! macro makes from it, and the host binds only when its own is the same. It lives here rather than
//! in rust/zrow until H2 links zmind beside zcrowd (HYBRID Appendix A.1); moving it there then changes no byte.
#![allow(non_snake_case, dead_code, clippy::missing_safety_doc)]

mod phases;

zrow::store! {
    "zrow/1";
    fixed { ctrl: f64 * 32, count: u32 * 32, param: f64 * 32 }
    tab { wtab: f64 * 1024, stab: f64 * 1024 }
    rows @ 4 { x: f64, y: f64, px: f64, py: f64, tx: f64, ty: f64, E0: f64, Et: f64, tau: f64, think: f64, turnedAt: f64,
               vx: f32, vy: f32, hx: f32, hy: f32, lx: f32, ly: f32, vmax: f32, rad: f32, mass: f32, mhx: f32, mhy: f32,
               mE: f32, mEsrc: f32, partner: i32, pid: i32, zid: u32, flag: u16, mn: u16, kind: u8, mode: u8, cnt: u8 }
    men @ 5 { mx: f64, my: f64, mdx: f64, mdy: f64, mr: f32, mm: f32, mid: i32, mcnt: u16 }
    contacts @ 6 { crow: u32, cman: u32, cnx: f32, cny: f32, cov: f32 }
    rowsx @ 4 { drift: f32, mvr: f32, sqo: u32 }
    menx @ 5 { mrho: f32 }
    ras @ 31 { blk: u8 }
    sq @ 31 { sqs: i32 }
    grn @ 31 { gslot: i32, gq: i32, gn: i32, gsx: f64, gsy: f64 }
}

/// The core's revision: z-schema.js's REV must be the same, or the loader refuses the core (HYBRID §3.4).
pub const REV: u32 = 1;

// The control block (z-schema.js CTRL).
pub const T_T: usize = 0; pub const T_DT: usize = 1; pub const T_W: usize = 2; pub const T_H: usize = 3;
pub const T_N: usize = 4; pub const T_M: usize = 5; pub const T_NCT: usize = 6; pub const T_TICK: usize = 7;
pub const T_RGW: usize = 8; pub const T_RGH: usize = 9; pub const T_RCELL: usize = 10; pub const T_GW16: usize = 11;
pub const T_GH16: usize = 12; pub const T_NSQ: usize = 13; pub const T_NGQ: usize = 14; pub const T_SEED: usize = 15;
pub const T_N16: usize = 16;
// The counters (COUNT): the room word first, then the coverage the sampled shadow waits for.
pub const K_ROOM: usize = 0; pub const K_DROPPED: usize = 1; pub const K_DESIRE: usize = 2; pub const K_LOW: usize = 3;
pub const K_SLIDE: usize = 4; pub const K_STOP: usize = 5; pub const K_ROWC: usize = 6; pub const K_MANC: usize = 7;
pub const K_LOOKH: usize = 9; pub const K_PINNED: usize = 10; pub const K_DOWN: usize = 11; pub const K_STEPS: usize = 12;
pub const K_MOVERS: usize = 13; pub const K_GROANROWS: usize = 14; pub const K_ARRIVE: usize = 15; pub const K_WALL: usize = 16;
// The parameters (PARAM).
pub const P_TAU: usize = 0; pub const P_AMAX: usize = 1; pub const P_CELL: usize = 2; pub const P_DRIFT: usize = 3;
pub const P_HAMP: usize = 4; pub const P_WSTEP: usize = 5; pub const P_PHS: usize = 6; pub const P_SQUARE: usize = 7;
pub const P_MOVING: usize = 8; pub const P_ARRIVE: usize = 9; pub const P_HEADMIN: usize = 10; pub const P_DOWNSHARE: usize = 11;
pub const P_WN: usize = 12; pub const P_SN: usize = 13; pub const P_ITERS: usize = 14; pub const P_JACOBI: usize = 15;
pub const P_OMEGA: usize = 16; pub const P_JSPLIT: usize = 17;
// Flags (u16) and the room bit.
pub const ON: u16 = 1; pub const AWAKE: u16 = 2; pub const DESIRE: u16 = 4; pub const LOW: u16 = 8; pub const INDOORS: u16 = 16;
pub const HELD: u16 = 32; pub const DOWN: u16 = 64; pub const DUE: u16 = 128; pub const HOLDING: u16 = 256;
pub const LOOK: u16 = 512; pub const DEAD: u16 = 1024;
pub const PIN: u16 = HELD | HOLDING;
pub const ROOM_CONTACTS: u32 = 1;

/// The bound store and the step's scratch: the twin keeps the same in typed arrays of its own, sized from the same
/// capacities; here it is reserved at bind, and no phase allocates (HYBRID §4.2).
pub struct Core {
    pub z: Store,
    pub mask: usize, pub mmask: usize,
    // the rows' 1 m cells, by where each stood when the step began: hashed buckets filled by a counting sort in row order
    pub head: Vec<u32>, pub fill: Vec<u32>, pub order: Vec<u32>, pub rcx: Vec<i32>, pub rcy: Vec<i32>, pub rb: Vec<u32>,
    // the men's cells, the same way
    pub mhead: Vec<u32>, pub mfill: Vec<u32>, pub morder: Vec<u32>, pub mcx: Vec<i32>, pub mcy: Vec<i32>, pub mb: Vec<u32>,
    // the 16 m squares' fill cursors
    pub sqfill: Vec<i32>,
    // the Jacobi variant's sums: each body's corrections and how many asked
    pub jdx: Vec<f64>, pub jdy: Vec<f64>, pub jn: Vec<u32>, pub mjdx: Vec<f64>, pub mjdy: Vec<f64>, pub mjn: Vec<u32>,
}

/// Buckets for a capacity: a power of two, at least twice it and at least 16 (z-core.js bucketsFor).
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
#[no_mangle] pub extern "C" fn zc_schema_hash() -> u32 { HASH }
/// The core's revision, which must be its twin's REV.
#[no_mangle] pub extern "C" fn zc_version() -> u32 { REV }
/// `bytes` of zeroed, 8-aligned memory in this module (the store, the binding's tables). Only between steps.
#[no_mangle] pub extern "C" fn zc_alloc(bytes: u32) -> *mut u8 {
    let words = (bytes as usize).div_ceil(8);
    let mut v: Vec<u64> = vec![0u64; if words > 1 { words } else { 1 }];
    let p = v.as_mut_ptr() as *mut u8;
    core::mem::forget(v);
    p
}
/// Give back what zc_alloc gave, with the same size.
#[no_mangle] pub unsafe extern "C" fn zc_free(p: *mut u8, bytes: u32) {
    let words = (bytes as usize).div_ceil(8);
    let w = if words > 1 { words } else { 1 };
    drop(Vec::from_raw_parts(p as *mut u64, w, w));
}
/// Bind the store at `base`: one u32 offset per column (`noffs` of them), one u32 capacity per section. 0 when bound;
/// 1 the schema hash is not ours; 2 the wrong number of offsets; 3 the wrong capacities; 4 a column out of place.
/// Every scratch buffer is sized here, from the capacities (z-core.js twin(): the same sizes); the store it replaces,
/// if any, is the host's to free, and its scratch is dropped here, between steps.
#[no_mangle] pub unsafe extern "C" fn zc_bind(base: *mut u8, offs: *const u32, noffs: u32, caps: *const u32, hash: u32) -> u32 {
    if hash != HASH { return 1; }
    if noffs as usize != NCOLS { return 2; }
    let offs = core::slice::from_raw_parts(offs, NCOLS);
    let caps = core::slice::from_raw_parts(caps, NSECS);
    let z = match Store::bind(base, offs, caps) { Ok(z) => z, Err(e) => return e };
    let cap = z.x.len();
    let mcap = z.mx.len();
    let nsq = if z.sqs.len() > 2 { z.sqs.len() - 1 } else { 1 };
    let nb = buckets_for(cap);
    let nbm = buckets_for(mcap);
    *core::ptr::addr_of_mut!(CORE) = Some(Core {
        z, mask: nb - 1, mmask: nbm - 1,
        head: vec![0; nb + 1], fill: vec![0; nb], order: vec![0; cap], rcx: vec![0; cap], rcy: vec![0; cap], rb: vec![0; cap],
        mhead: vec![0; nbm + 1], mfill: vec![0; nbm], morder: vec![0; mcap], mcx: vec![0; mcap], mcy: vec![0; mcap], mb: vec![0; mcap],
        sqfill: vec![0; nsq],
        jdx: vec![0.0; cap], jdy: vec![0.0; cap], jn: vec![0; cap], mjdx: vec![0.0; mcap], mjdy: vec![0.0; mcap], mjn: vec![0; mcap],
    });
    0
}
/// FNV-1a 32 of the state (zrow's digest): the fixed blocks, rows a..b, the live men, contacts and the rows' extras;
/// the pass-by sections (counted by the zero) not at all. wasm-core.js's digest of the twin's views is the same.
#[no_mangle] pub extern "C" fn zc_digest(a: u32, b: u32) -> u32 { core().z.digest(a as usize, b as usize) }
/// The phases (phases.rs), in the order a step calls them: begin(dt), step(), index16(), movers(), groans().
#[no_mangle] pub extern "C" fn zc_begin(dt: f64) { core().begin(dt); }
#[no_mangle] pub extern "C" fn zc_step() { core().step(); }
#[no_mangle] pub extern "C" fn zc_index16() { core().index16(); }
#[no_mangle] pub extern "C" fn zc_movers() { core().movers(); }
#[no_mangle] pub extern "C" fn zc_groans() { core().groans(); }
/// The step's cells made again from the step's own record (px, py and the men's mx, my), as the twin's scratch():
/// not needed by the host, kept so the two halves have the same entry points.
#[no_mangle] pub extern "C" fn zc_scratch() { core().scratch(); }
/// The maths kit over arrays (the kernel fuzz's edge inputs): out[k] = f(a[k], b[k]).
#[no_mangle] pub unsafe extern "C" fn dm_batch(f: u32, a: *const f64, b: *const f64, out: *mut f64, n: u32) {
    let a = core::slice::from_raw_parts(a, n as usize);
    let b = core::slice::from_raw_parts(b, n as usize);
    let out = core::slice::from_raw_parts_mut(out, n as usize);
    dmath::batch(f, a, b, out);
}
