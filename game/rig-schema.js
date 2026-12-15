/* GENERATED from src/rig-schema.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The rig 7.349 — the skeleton's layout and revision (rust/rig; its twin is rig-core.js).

   A man's pose is 17 points (ragdoll.ts J: where each joint is). A skin needs more than where: it needs which way each
   bone faces, so that the front of his thigh stays the front as his leg swings. The rig makes, for each man, 19 bone
   frames from those points and from them the 19 matrices that carry a skin's vertices from the pose the skin was
   modelled in (the rest pose) to the pose he is in now.

   The schema text is the core's column list, letter for letter: rust/rig/src/lib.rs gives the same list to zrow's
   store! macro, and the core refuses a store whose hash is not its own. Change a column here and there together, then
   node scripts/build-wasm.cjs rig (test-hybrid-stale.cjs says so if you forget: this file is in the core's twinHash).

   THE FIXED BLOCK (one of each, for the skin in use):
     ctrl   the control block. [0] rest: 1 when the rest pose below was written and its tables are not yet made (the
            phase makes them, then sets 0). [1..3] origin: a point near the camera, in the world; every matrix is made
            about it, so the 32-bit numbers the graphics card works in stay fine at any distance from the map's corner.
            [4] n: the men this frame.
     rj     the rest pose: the 17 joints of the pose the skin was modelled in, in the skin's own space (forward +x, his
            right +y, up +z: a man at the world's origin facing east)
     rf     his feet in the rest pose, as `ft` below
     rest   OUT (of the rest tables): the 19 bone frames in the rest pose, 12 numbers each (X, Y, Z axes, then origin)
     rel    OUT: for each limb (left arm, right arm, left leg, right leg) its rest frame as its parent bone sees it,
            9 numbers: what "no twist" means for that limb
     rlen   OUT: each bone's length in the rest pose (0 for a bone that is not stretched along itself)
   THE ROWS (a man each, count ctrl[4]):
     jt     IN: his 17 joints, world metres
     ft     IN: his boots, 7 numbers each (left, right): the way the boot points (its pitch in it); how far the ground
            has lifted the boot above where his foot's point alone would put it; and the way its top faces (the
            world's up for a boot flat on the ground; a kneeling man's rear boot lies sole up behind him), which the
            core makes square to the way it points
     sz     IN: for each bone two scales across it (along its X, its front, and its Y), as ratios of this man's width
            there to the skin's; the hands and the boots take the first for every axis
     pal    OUT: his 19 matrices, 3 rows of 4 each, 32-bit: row r is (A[r][0], A[r][1], A[r][2], t[r]) with
            posed = A * rest + t, t measured from the origin

   THE BONES. A limb has four: a TOP bone that swings with the limb and takes none of its twist (the shoulder, the hip),
   the limb's own upper bone, which rolls with the elbow or knee, the lower bone, and the hand or boot. A skin blends
   the top bone into the upper along the upper arm or thigh, so a twist is spread along the limb as flesh and cloth
   spread it, instead of wringing the shoulder like a sweet wrapper. */
(function(root){
'use strict';
const BONES=['pelvis','chest','neck',
 'lArmT','lArm','lFore','lHand','rArmT','rArm','rFore','rHand',
 'lThighT','lThigh','lShin','lFoot','rThighT','rThigh','rShin','rFoot'];
const NB=BONES.length;
const bi     =Object.fromEntries(BONES.map((n,i)=>[n,i]));
/* The limbs: the top bone, the bone it hangs from, its three joints (ragdoll.ts J), which way it folds (+1 an elbow,
   forward; -1 a knee, back), and whether its end is a hand (which goes with the forearm) or a boot (laid on the ground). */
const LIMBS=[
 {name:'lArm',top:bi.lArmT,parent:bi.chest,a:3,b:4,c:5,fold:1,boot:false},
 {name:'rArm',top:bi.rArmT,parent:bi.chest,a:6,b:7,c:8,fold:1,boot:false},
 {name:'lLeg',top:bi.lThighT,parent:bi.pelvis,a:9,b:10,c:11,fold:-1,boot:true},
 {name:'rLeg',top:bi.rThighT,parent:bi.pelvis,a:12,b:13,c:14,fold:-1,boot:true}];
const SCHEMA='rig/1'+
 '|fixed;ctrl:f64*16;rj:f64*51;rf:f64*14;rest:f64*228;rel:f64*36;rlen:f64*19;'+
 '|rows@4;jt:f64*51;ft:f64*14;sz:f64*38;pal:f32*228;';
/* The core's revision: rust/rig's REV (rg_version) must be the same. */
const REV=1;
const PREFIX='rg_';
const CTRL=['rest','ox','oy','oz','n','spare5','spare6','spare7','spare8','spare9','spare10','spare11','spare12','spare13','spare14','spare15'];
const ci     =Object.fromEntries(CTRL.map((n,i)=>[n,i]));
/* One phase: the men's matrices (and the rest tables first, when the rest pose was written). It writes nothing a man
   was given, so a core that traps costs nothing: the twin makes the same frame from the same rows. */
const PHASES=[{name:'pose',writes:['ctrl','rest','rel','rlen','pal']}];
/* How bent a limb must be before its own bend says which way it rolls: 1 - cos of the angle at the elbow or knee, from
   6 degrees (the bend says nothing yet: a straight limb has no hinge to read) to 23 (the bend says all of it). */
const BEND0=0.0055,BEND1=0.0795;
const CAPS={rows:64};
const C=typeof CinderWasm!=='undefined'?CinderWasm:require('./wasm-core.js');
const S0=C.schema(SCHEMA);
const layout=(caps     )=>C.layout(S0,Object.assign({},CAPS,caps||{}));
const api={SCHEMA,REV,PREFIX,HASH:S0.hash,schema:S0,BONES,NB,bi,LIMBS,CTRL,ci,PHASES,BEND0,BEND1,CAPS,layout};
root.CinderRigSchema=api;
if(typeof module==='object'&&module&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
