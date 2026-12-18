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
     fo     the order the search adds the features in, most telling first (a permutation of 0 to 30; any other, and the
            features' own order is used). It changes how soon a sum is stopped, never the answer (moves-core.js)
   THE ROWS AND SLOTS (a frame of the recording each, count ctrl[4]). The boxes hold slots, not rows: moves-db.js lays
   the rows into the slots by where they lie (near rows in one box), so a box is tight; the rows keep their own order,
   which is the order of ties. What the search reads is kept by slot, in the order it reads it (Laid as read,
   2026-12-17: a box's rows side by side, so the memory brings them in together, 64 bytes at a time; laid by row, a
   box's sixteen rows were sixteen places in 2.9 MB, and a search waited on the memory for each):
     fs     the slot's row's 31 features (FT below), normalised, in the order they are added (fo): fs[k] is
            feature fo[k]
     os     the slot's row's ok. 0: it may not be jumped to; else what it may be jumped to for, as bits (moves-db.js:
            1 walking, 2 running, 4 coming to rest, 8 and 16 setting off to walk and to run)
     ord    the row in this slot
     so     this row's slot (the bar's row is a row: its features are read at its slot)
     nx     the next row in its take, -1 at the take's last frame (by row: sample reads it)
     pose   the row's 15 joints, x forward, y right, z up, metres (by row)
   THE BOXES (count ctrl[5], ctrl[6]), each feature in the order they are added, its least and most side by side:
     bl     for each run of 16 slots: bl[2k] the least of feature fo[k] over the rows in them, bl[2k+1] the most
     sl     for each run of 64 slots, the same; a box of 64 is the four boxes of 16 that make it up
     pb, hp     the search's own: each box of 64's first bound, and the boxes waiting, least first (a heap). Written by
                every search before it is read, so what is left in them from the last means nothing */
(function(root     ){
'use strict';
const SCHEMA='moves/3'+
 '|fixed;ctrl:f64*16;q:f64*31;res:f64*8;out:f64*45;fo:f64*31;'+
 '|db@4;fs:f32*31;os:u8;ord:i32;so:i32;nx:i32;pose:f32*45;'+
 '|bx@5;bl:f32*62;'+
 '|bb@6;sl:f32*62;pb:f64;hp:u32;';
/* The core's revision: rust/moves's REV (mv_version) must be the same. 3 (2026-12-17): the boxes hold slots (ord), the
   features are added in an order (fo), and the boxes of 64 are opened least bound first. 4 (2026-12-17): what the
   search reads is kept by slot, in the order it is read (fs, os, so, bl, sl). */
const REV=4;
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
/* Two phases. search reads the query, the bar's row, the features, the slots and the boxes, and writes its answer and
   its own heap (pb, hp, written before they are read); sample reads the rows' poses and writes only the pose. Neither
   writes what the host gave it, so a core that traps costs nothing: the twin gives the same answer from the same
   store. */
const PHASES=[
 {name:'search',reads:['ctrl','q','fo','fs','os','ord','so','bl','sl'],writes:['res','pb','hp']},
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
