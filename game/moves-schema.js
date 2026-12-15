/* GENERATED from src/moves-schema.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* In step — the recorded movement's search: its layout and revision (rust/moves; its twin is moves-core.js).

   The recording is rows, a frame each: the takes' own and then their mirrors, made ready by moves-db.js. The search
   finds the row whose features are nearest a query, exactly; the sample reads a pose between a row and the next in its
   take. Both are the same small sum done for many men, so they are a core: Rust compiled to WebAssembly, with a
   JavaScript twin that is its definition and its fallback (the hybrid method; rust/rig and rig-core.js are the
   pattern).

   The schema text is the core's column list, letter for letter: rust/moves/src/lib.rs gives the same list to zrow's
   store! macro, and the core refuses a store whose hash is not its own. Change a column here and there together, then
   node scripts/build-wasm.cjs moves (test-hybrid-stale.cjs says so if you forget: this file is in the core's twinHash).

   THE FIXED BLOCK (one of each):
     ctrl   the control block. [0] cur: the row playing now, whose cost is the bar a jump must beat (-1: none).
            [1] t: where to sample, a row and the fraction of the way on to the next. [2] mask: the gaits wanted (a
            row is taken, and the row playing now is the bar, only where its ok has one of these bits; 1 to 255, any
            other number every gait: 0, as a store begins, is every gait). [4] rows, [5] boxes of 16,
            [6] boxes of 64: the live counts of the three sections below.
     q      IN: the query, 31 numbers made as a row's features are made (moves-db.js: each less its mean, over its
            group's scale, times its group's weight), so that a plain sum of squares weighs them as the recording does
     res    OUT of search: [0] the best row (-1: none beats the bar), [1] its cost (-1: none), [2] the row playing
            now's cost (-1: none), [3] rows costed, [4] boxes of 16 passed over, [5] boxes of 64 passed over
     out    OUT of sample: the pose at t, 45 numbers (POSE: 15 joints, x y z, in the row's root frame, metres)
   THE ROWS (a frame of the recording each, count ctrl[4]):
     ft     its 31 features (FT below), normalised
     ok     0: it may not be jumped to; else what it may be jumped to for, as bits (moves-db.js: 1 walking, 2
            running, 4 coming to rest, 8 and 16 setting off to walk and to run)
     nx     the next row in its take, -1 at the take's last frame
     pose   its 15 joints, x forward, y right, z up, metres
   THE BOXES (count ctrl[5], ctrl[6]):
     blo, bhi   for each run of 16 rows, each feature's least and most over those rows
     slo, shi   for each run of 64 rows, the same; a box of 64 is the four boxes of 16 that make it up */
(function(root     ){
'use strict';
const SCHEMA='moves/1'+
 '|fixed;ctrl:f64*16;q:f64*31;res:f64*8;out:f64*45;'+
 '|db@4;ft:f32*31;ok:u8;nx:i32;pose:f32*45;'+
 '|bx@5;blo:f32*31;bhi:f32*31;'+
 '|bb@6;slo:f32*31;shi:f32*31;';
/* The core's revision: rust/moves's REV (mv_version) must be the same. */
const REV=2;
const PREFIX='mv_';
const CTRL=['cur','t','mask','spare3','rows','boxes16','boxes64','spare7','spare8','spare9','spare10','spare11','spare12','spare13','spare14','spare15'];
const ci     =Object.fromEntries(CTRL.map((n,i)=>[n,i]));
const RES=['best','cost','curCost','costed','skip16','skip64','spare6','spare7'];
const ri     =Object.fromEntries(RES.map((n,i)=>[n,i]));
/* A row's features and a pose's numbers. */
const NF=31,NP=45;
/* Where each group of features begins in a row (the design note's order, IN-STEP.md 1): his left foot's place and his
   right's (3 each), their velocities (3 each), his pelvis's velocity (3), where his root will be 10, 20 and 30 frames
   on (2 each), which way he will face then (cos, sin of the turn from now, 2 each), the step's phase (cos, sin). All in
   the frame's own root frame, x forward, y right; the first 15 are his pose now, the rest the way ahead. */
const FT={lFoot:0,rFoot:3,lFootV:6,rFootV:9,pelvisV:12,ahead:15,facing:21,phase:27,trunk:29};
/* The rows in a small box and in a large one, and the small ones in a large: a large box is four small ones in a row,
   so a large box passed over passes over its four together. */
const B16=16,B64=64,PER=4;
/* Two phases. search reads the query, the bar's row, the features and the boxes, and writes only its answer; sample
   reads the rows' poses and writes only the pose. Neither writes what the host gave it, so a core that traps costs
   nothing: the twin gives the same answer from the same store. */
const PHASES=[
 {name:'search',reads:['ctrl','q','ft','ok','blo','bhi','slo','shi'],writes:['res']},
 {name:'sample',reads:['ctrl','pose','nx'],writes:['out']}];
/* Room for the recording made ready (IN-STEP.md 1: two actors, 11,740 frames, 23,480 rows with their mirrors, 1,468
   boxes of 16 and 367 of 64, each under three quarters of its room, so the first put needs no re-layout); more is made
   by re-layout when a recording needs it. */
const CAPS={db:32768,bx:2048,bb:512};
const C=root.CinderWasm||require('./wasm-core.js');
const S0=C.schema(SCHEMA);
const layout=(caps     )=>C.layout(S0,Object.assign({},CAPS,caps||{}));
const api={SCHEMA,REV,PREFIX,HASH:S0.hash,schema:S0,CTRL,ci,RES,ri,NF,NP,FT,B16,B64,PER,PHASES,CAPS,layout};
root.CinderMovesSchema=api;
if(typeof module==='object'&&module&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
