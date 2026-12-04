/* GENERATED from src/z-schema.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* z-schema.js — Z's (STAGE2-PLAN.md §3.1, §4.2): the infected row's layout and revision, zrow/1 (HYBRID.md Appendix A).

   One text, read by both halves: the host lays the store out from it (CinderWasm.schema and layout, wasm-core.js), the
   twin (z-core.js) works over the views it makes, and the Rust core (rust/zcrowd, Z2) gives the same column list to
   rust/zrow's store! macro, letter for letter. Their FNV-1a hashes are compared before anything is bound
   (zc_schema_hash), so a column added on one side only is refused. Change a column here and in the core together; this
   file and z-core.js are the core's twinHash (HYBRID §3.2: "twin changed since the core was built: port and rebuild").

   THE ROWS are HYBRID Appendix A.2's zrow/1, exactly (159 bytes a row; test-living-2-exact.cjs checks them column by
   column): positions, desire, excitation and its clock and the timer in f64; velocity, heading (the body phase's
   alone), look, legs, mass and the movers' outputs in f32; partner, pid, zid, flag, mn, kind, mode, cnt.
   THE MEN are the men's discs the host writes before zc_begin (every man alive on the map, in the order of the roll),
   with what the step asks of each (mdx, mdy: the correction, applied by the host through blocked; mcnt: rows touching
   him). THE CONTACTS are zc_contacts, the step's man-row contacts (20 bytes, 16 a man).

   BESIDE APPENDIX A.2, Z's own sections (each says why; none changes a row's contract):
   - fixed `tab`: the host's tables, made once at the store's opening (Weidmann's curve with the infected's own jam
     density, D-S2-21, and one cycle of sine), so neither half computes a transcendental in a step (D-S2-3).
   - `rowsx` (counted with the rows, ctrl[4], and always as many as they): what the body and the movers need of a row
     beyond A.2. `drift` is how much it wanders off its line, which the mind sets with the point it walks to — the
     outbreak's hordeSteer drift, 0 straight at a man at the last, 0.7 drawn by a noise (zombies.js); without it a
     hunter two metres from its man would swing across him as wide as one crossing a street. `mvr` is the radius the
     movers count it in (12 m by the light where it stands, infected-mind.js mindMovers). `sqo` is zc_index16's order
     of the rows by 16 m square (a per-step output). Proposed for zrow/1's rows at M2 (request i-z-1).
   - `menx` (counted with the men, ctrl[5]): `mrho`, the density of bodies round each man (the rows in the 3 x 3 metre
     cells round his, the fallen counting half, and himself, a square metre), which slows his own walk as Weidmann's
     relation slows anyone's (z-store.js, the crowd factor; zombies.js's movementFactor), zc_begin's output.
   - PASS-BY sections, counted by ctrl[31], which is always 0: the walk raster (`ras`, the host's input, 0.5 m), the 16 m
     squares' starts (`sq`, zc_index16's output) and the groan squares (`grn`, zc_groans's output). The digest passes
     them by, and capacity checks and growth leave them alone (a count of 0 is never past 75 % of anything): Appendix
     A.2 puts the per-step outputs outside the state the shadow compares, and the raster is input, the same on both
     sides. The kernel fuzz compares every byte of the layout, these included. Their capacities come from the map
     (Z.capsFor), fixed for the battle.
   Scratch (the 1 m cell lists by hashed buckets, where each row stood when the step began) is each side's own, sized
   from the capacities: z-core.js keeps typed arrays, the core allocates it at bind. Nothing in a phase allocates.

   Flags (u16): ON 1 (on the map: the body moves it), AWAKE 2 (on the awake think timer; the scheduler's), DESIRE 4 (it
   walks to tx, ty), LOW 8 (crawling, prone), INDOORS 16, HELD 32 (a man holds it: not driven, pinned in contacts), DOWN
   64 (falling or fallen: not driven, meets only the fallen, half a body in the density), DUE 128 (thinks this step:
   the movers pass), HOLDING 256 (it holds a man or his kit: as HELD), LOOK 512 (faces lx, ly while it stands), DEAD
   1024 (removed at the next compaction). Kinds (u8): walker, runner, brute, crawler, screamer, bloater. Modes (u8):
   idle, alert, hunt, dormant (the movers and the groans count only alert and hunt). */
(function(root){
'use strict';
const SCHEMA='zrow/1'+
 '|fixed;ctrl:f64*32;count:u32*32;param:f64*32;'+
 '|tab;wtab:f64*1024;stab:f64*1024;'+
 '|rows@4;x:f64;y:f64;px:f64;py:f64;tx:f64;ty:f64;E0:f64;Et:f64;tau:f64;think:f64;turnedAt:f64;'+
 'vx:f32;vy:f32;hx:f32;hy:f32;lx:f32;ly:f32;vmax:f32;rad:f32;mass:f32;mhx:f32;mhy:f32;mE:f32;mEsrc:f32;'+
 'partner:i32;pid:i32;zid:u32;flag:u16;mn:u16;kind:u8;mode:u8;cnt:u8;'+
 '|men@5;mx:f64;my:f64;mdx:f64;mdy:f64;mr:f32;mm:f32;mid:i32;mcnt:u16;'+
 '|contacts@6;crow:u32;cman:u32;cnx:f32;cny:f32;cov:f32;'+
 '|rowsx@4;drift:f32;mvr:f32;sqo:u32;'+
 '|menx@5;mrho:f32;'+
 '|ras@31;blk:u8;'+
 '|sq@31;sqs:i32;'+
 '|grn@31;gslot:i32;gq:i32;gn:i32;gsx:f64;gsy:f64;';
/* zcrowd's zc_version() must equal it (the loader refuses a core of another revision). */
const REV=1;
const PREFIX='zc_';
const FLAG={ON:1,AWAKE:2,DESIRE:4,LOW:8,INDOORS:16,HELD:32,DOWN:64,DUE:128,HOLDING:256,LOOK:512,DEAD:1024};
const KIND=['walker','runner','brute','crawler','screamer','bloater'];
const MODE=['idle','alert','hunt','dormant'];
/* The control block (f64): what the host sets before a step (t, the map, the counts it adds to) and what the phases keep. */
const CTRL=['t','dt','w','h','n','m','nct','tick','rgw','rgh','rcell','gw16','gh16','nsq','ngq','seed','n16',
 'spare17','spare18','spare19','spare20','spare21','spare22','spare23','spare24','spare25','spare26','spare27','spare28','spare29','spare30',
 'zero'];
/* The counters (u32): the room word first, then the coverage the sampled shadow waits for (HYBRID §7.2). */
const COUNT=['room','dropped','desire','low','slide','stop','rowContact','manContact','spare8','lookHeading','pinned','down','steps',
 'movers','groanRows','arrive','wall','spare17','spare18','spare19','spare20','spare21','spare22','spare23','spare24','spare25',
 'spare26','spare27','spare28','spare29','spare30','spare31'];
/* The parameters (f64): every figure the step reads. */
const PARAM=['tau','amax','cell','drift','hamp','wstep','phs','square','moving','arrive','headMin','downShare','wn','sn','iters',
 'jacobi','omega','jsplit','spare18','spare19','spare20','spare21','spare22','spare23','spare24','spare25','spare26','spare27',
 'spare28','spare29','spare30','spare31'];
const SN=1024;   // entries of the sine table: one cycle
/* What a step uses unless the host says otherwise.
   tau .5 s: the time the legs take to close on the wanted velocity (Helbing & Molnar 1995's relaxation time, 0.5 s;
     STAGE2-PLAN §4.4). amax 4.9 m/s²: mu·g, mu 0.5 (S.livingParams.zAccel, EST). cell 1 m: the contact cells (two
     bodies that touch are in neighbouring cells). drift .3 and hamp .9: the outbreak's hordeSteer drift, a sine of
     time and a hash of the row (zombies.js). wstep .01 /m²: the density table's step. phs: the sine table's index a
     radian. square 16 m: the men index's squares. moving .4 m/s: what the movers and the groans count as on the move
     (infected-mind.js MIND.follow.speed). arrive .8 m: within it a row eases off to stand at its point rather than
     walk through it (EST: a stride or so; the old mover stopped within 0.18 m of a waypoint 2.4 m ahead). headMin
     .1 m/s: slower than this its heading is its look's, or stays. downShare .5: a fallen body counts half in the
     density walkers wade through (EST, HYBRID A.7). iters 2: the contact passes. One Gauss-Seidel pass (the
     prototype's) left overlaps of 7.7 cm at the 99th percentile and 11 cm at most in a pack of 2,000 pressing on a
     point, and 12-14 cm at a door with 300 pressing; two leave 4.4-5.1 cm and 5.9-6.8 cm, three 3.4 and 4.4 in the
     pack at a third more cost (MEASURED: design-work/stage2/z/pack.cjs; UPDATE-LIVING-2-Z.md). jacobi 0: the contacts'
   Jacobi variant (S.zJacobiModel, D-S2-20) is not used; k > 0 runs k gather-and-apply passes in place of the iters
   Gauss-Seidel ones, each body's corrections averaged over its contacts and scaled by omega 1.5 (EST, over-relaxation;
   Macklin et al. 2014); jsplit, the ranges the rows' gather is taken in (last first), which must not change a bit. */
const PARAMS={tau:.5,amax:4.9,cell:1,drift:.3,hamp:.9,wstep:.01,phs:SN/(2*Math.PI),square:16,moving:.4,arrive:.8,headMin:.1,downShare:.5,
 wn:1024,sn:SN,iters:2,jacobi:0,omega:1.5,jsplit:1};
const ROOM={contacts:1};
const ci=Object.fromEntries(CTRL.map((n,i)=>[n,i])),ki=Object.fromEntries(COUNT.map((n,i)=>[n,i])),pi=Object.fromEntries(PARAM.map((n,i)=>[n,i]));
/* The phases of a step, in order, and the columns each writes (one writer a column: the engine copies a phase's write
   set before each call, to put it back if the call traps, HYBRID §7.4). The host calls them one by one (z-store.js
   zStep): movers only when rows are due, groans once a second. */
const PHASES=[
 {name:'begin',args:1,writes:['ctrl','count','px','py','mdx','mdy','mcnt','mrho']},
 {name:'step',writes:['ctrl','count','x','y','vx','vy','hx','hy','cnt','mdx','mdy','mcnt','crow','cman','cnx','cny','cov']},
 {name:'index16',writes:['ctrl','count','sqs','sqo']},
 {name:'movers',writes:['count','mn','mhx','mhy','mE']},
 {name:'groans',writes:['ctrl','count','gslot','gq','gn','gsx','gsy']}
];
/* The counters the sampled shadow waits for (every branch worth checking has run in a sampled step). */
const COVERAGE=['desire','low','slide','stop','rowContact','manContact','lookHeading','pinned','down','movers','groanRows','arrive','wall'];
const CAPS={rows:256,men:16,contacts:256,rowsx:256,menx:16,ras:8,sq:2,grn:1};
/* The capacities a layout gets: the rows' extras as many as the rows; 16 contacts a man (a disc of 0.3 m is touched by
   at most about 8 bodies of 0.2 m without overlap; 16 leaves room for a packed press, Appendix A.2); the map's own
   (raster cells, squares) as the host gave them. */
function derive(c     ){
 const out=Object.assign({},c);
 out.rowsx=out.rows;out.menx=out.men;
 out.contacts=Math.max(out.contacts||0,16*(out.men||0),16);
 out.grn=Math.max(1,out.grn||0,(out.sq||1)-1);
 return out;
}
/* The map's capacities: the 0.5 m raster's cells and the 16 m squares (as men-index.js makes them: floor(w/16)+1). */
function mapCaps(w     ,h     ,rcell     ,square     ){
 rcell=rcell||.5;square=square||16;
 const rgw=Math.max(1,Math.ceil(w/rcell)),rgh=Math.max(1,Math.ceil(h/rcell));
 const gw=Math.max(1,Math.floor(w/square)+1),gh=Math.max(1,Math.floor(h/square)+1);
 return{ras:rgw*rgh,sq:gw*gh+1,grn:gw*gh,rgw,rgh,gw,gh};
}
/* Bytes a row of the rows section, from the text (159 at zrow/1). */
const SIZE     ={f64:8,f32:4,i32:4,u32:4,u16:2,u8:1};
function rowBytes(){const sec     =SCHEMA.split('|').find(s=>s.startsWith('rows@'));let b=0;
 for(const c of sec.split(';').slice(1))if(c){const [,t]=c.split(':');const [ty,w]=t.split('*');b+=SIZE[ty]*(+w||1);}return b;}
const C=typeof CinderWasm!=='undefined'?CinderWasm:(typeof require==='function'?require('./wasm-core.js'):null);
const S0=C?C.schema(SCHEMA):null;
/* The layout of capacities as given (the kernel fuzz's own, whose lists are sometimes meant to be too small), with the
   rows' extras always as many as the rows; an engine's capacities go through derive first (hybrid.js layoutOf). */
const layout=(caps     )=>{const c=Object.assign({},CAPS,caps||{});c.rowsx=c.rows;c.menx=c.men;return C.layout(S0,c);};
const api={SCHEMA,REV,PREFIX,HASH:S0?S0.hash:0,schema:S0,FLAG,KIND,MODE,CTRL,COUNT,PARAM,PARAMS,ROOM,ci,ki,pi,PHASES,COVERAGE,CAPS,SN,
 derive,mapCaps,rowBytes,layout};
root.CinderZSchema=api;
if(typeof module==='object'&&module&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
