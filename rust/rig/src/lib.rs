//! rig — the skeleton: a man's 17 joints to 19 bone frames, and from them the 19 matrices that carry a skin from the
//! pose it was modelled in to the pose he is in. Its twin is rig-core.js, its layout rig-schema.js.
//!
//! A pose says where each joint is; a skin needs which way each bone faces as well. Every frame here is made with
//! + - * / and square root alone (differences of points, dot and cross products, lengths), which IEEE 754 fixes to the
//! last bit: so this crate and its twin give the same numbers on any machine, with no sine or arctangent to agree on.
//!
//! This file is the exports and the binding; the phase is in phases.rs, which allocates nothing (the lint checks).
#![allow(non_snake_case, dead_code, clippy::missing_safety_doc, clippy::too_many_arguments)]

mod phases;

zrow::store! {
    "rig/1";
    fixed { ctrl: f64 * 16, rj: f64 * 51, rf: f64 * 14, rest: f64 * 228, rel: f64 * 36, rlen: f64 * 19 }
    rows @ 4 { jt: f64 * 51, ft: f64 * 14, sz: f64 * 38, pal: f32 * 228 }
}

/// The core's revision: rig-schema.js's REV must be the same, or the loader refuses the core.
pub const REV: u32 = 1;

// The control block (rig-schema.js CTRL): the rest pose waiting, the origin the matrices are made about, the men.
pub const T_REST: usize = 0; pub const T_OX: usize = 1; pub const T_OY: usize = 2; pub const T_OZ: usize = 3;
pub const T_N: usize = 4;

/// The bones (rig-schema.js BONES), 12 numbers a frame.
pub const NB: usize = 19;
pub const NF: usize = NB * 12;
pub const PELVIS: usize = 0; pub const CHEST: usize = 1; pub const NECK: usize = 2;
/// A limb (rig-schema.js LIMBS): its top bone, the bone it hangs from, its three joints, which way it folds (an elbow
/// forward, a knee back), and whether it ends in a boot.
pub struct Limb { pub top: usize, pub parent: usize, pub a: usize, pub b: usize, pub c: usize, pub fold: f64, pub boot: bool }
pub const LIMBS: [Limb; 4] = [
    Limb { top: 3, parent: CHEST, a: 3, b: 4, c: 5, fold: 1.0, boot: false },
    Limb { top: 7, parent: CHEST, a: 6, b: 7, c: 8, fold: 1.0, boot: false },
    Limb { top: 11, parent: PELVIS, a: 9, b: 10, c: 11, fold: -1.0, boot: true },
    Limb { top: 15, parent: PELVIS, a: 12, b: 13, c: 14, fold: -1.0, boot: true },
];
/// How bent a limb must be before its bend says how it is rolled (rig-schema.js BEND0, BEND1: 1 - cos of the angle).
pub const BEND0: f64 = 0.0055; pub const BEND1: f64 = 0.0795;

/// The bound store, and the frames and lengths of the man in hand: the core's own scratch, of a fixed size.
pub struct Core {
    pub z: Store,
    pub f: [f64; NF],
    pub ln: [f64; NB],
}

static mut CORE: Option<Core> = None;
#[inline(always)]
fn core() -> &'static mut Core {
    // A phase called before a store is bound is the host's bug: unwrap traps, and the engine stands the core down.
    unsafe { (*core::ptr::addr_of_mut!(CORE)).as_mut().unwrap() }
}

/// The schema's hash: the host binds only when its own is the same.
#[no_mangle] pub extern "C" fn rg_schema_hash() -> u32 { HASH }
/// The core's revision, which must be its twin's REV.
#[no_mangle] pub extern "C" fn rg_version() -> u32 { REV }
/// `bytes` of zeroed, 8-aligned memory in this module (the store, the binding's tables). Only between frames.
#[no_mangle] pub extern "C" fn rg_alloc(bytes: u32) -> *mut u8 {
    let words = (bytes as usize).div_ceil(8);
    let mut v: Vec<u64> = vec![0u64; if words > 1 { words } else { 1 }];
    let p = v.as_mut_ptr() as *mut u8;
    core::mem::forget(v);
    p
}
/// Give back what rg_alloc gave, with the same size.
#[no_mangle] pub unsafe extern "C" fn rg_free(p: *mut u8, bytes: u32) {
    let words = (bytes as usize).div_ceil(8);
    let w = if words > 1 { words } else { 1 };
    drop(Vec::from_raw_parts(p as *mut u64, w, w));
}
/// Bind the store at `base`: one u32 offset per column (`noffs` of them), one u32 capacity per section. 0 when bound;
/// 1 the schema hash is not ours; 2 the wrong number of offsets; 3 the wrong capacities; 4 a column out of place.
#[no_mangle] pub unsafe extern "C" fn rg_bind(base: *mut u8, offs: *const u32, noffs: u32, caps: *const u32, hash: u32) -> u32 {
    if hash != HASH { return 1; }
    if noffs as usize != NCOLS { return 2; }
    let offs = core::slice::from_raw_parts(offs, NCOLS);
    let caps = core::slice::from_raw_parts(caps, NSECS);
    let z = match Store::bind(base, offs, caps) { Ok(z) => z, Err(e) => return e };
    *core::ptr::addr_of_mut!(CORE) = Some(Core { z, f: [0.0; NF], ln: [0.0; NB] });
    0
}
/// FNV-1a 32 of the state (zrow's digest): the fixed block and rows a..b.
#[no_mangle] pub extern "C" fn rg_digest(a: u32, b: u32) -> u32 { core().z.digest(a as usize, b as usize) }
/// The phase (phases.rs): the rest tables when the rest pose was written, then every man's matrices.
#[no_mangle] pub extern "C" fn rg_pose() { core().pose(); }
