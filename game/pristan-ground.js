/* GENERATED from src/pristan-ground.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Pristan 7.10 — the lower town's ground and water at near what flat ground costs a sight line (Pristan only).

   The lower town, the island and the bluff are a lattice of 4,119 hollows (pristan.js), so every height there was a sum
   of a dozen of them, and a battle asks for a great many heights: B1 measured a 150 m line at 36 us in the lower town
   against 1.4 in the upper. Worse, every line that met the uncut ground by the backwater was then walked on to its end
   a third of a metre at a time, with the whole ground (the decks, the river's cut, the lattice) worked out at every
   step (waters.js): with the garrison turned out, half of THE BARGE's step went on lines to men on the water.

   So the lattice is baked once the map is built: its sum worked out at the nodes of a raster half a metre apart and
   read back by bilinear interpolation (battlefield.js, P.reliefBake), 1595 x 2033 nodes in 13 MB. Over 400,000 points
   of the lattice's ground the heights are the features' own to 4.2 mm at the worst (the beaches' and the island shore's
   bends) and 0.5 mm root mean square; in 13,500 lines of 60 to 300 m over the lower town and 5,300 to the water, not
   one answer changed. The ravine and the ramparts stay features, summed on top as before. With the raster's bounds the
   river's walk passes over every stretch where the line is above the most the ground can be there (waters.js), the same
   samples asked wherever they could be ground: on 12,000 lines to the water, every answer the same to the bit. And the
   cover search no longer takes the lattice's hollows for hollows a man can lie in (battlefield.js reliefNear): they add
   up to a flat quay.

   S.pristanGroundModel.on false: no bake, and Pristan's ground is the features' own, as it was built. Nothing here runs
   unless a battle builds Pristan. */
(function(){
'use strict';
const {Simulation:S}=CinderSim,P=S.prototype;
const M=S.pristanGroundModel={on:true,
 spacing:.5,    // metres between the raster's nodes: a metre left the beaches' and the island shore's bends 16 mm out
 water:true,    // the river's line walk bounded by the raster (waters.js)
 fast:true      // the battle kept on fast properties through the build (below)
};
{const L=S.pristanSwitches||(S.pristanSwitches=[]);if(!L.includes('pristanGroundModel'))L.push('pristanGroundModel');}

/* The terraces' own features (pristan.js groundLattice). The ravine's bumps are twelve metres across and the ramparts'
   eight: a metre's raster would round their crests by centimetres, and they are few, so they are summed as they are. */
const lattice=(p     )=>p.pristan==='lattice';

/* Bake the lattice on battle `sim`, or take the bake away (on false): the relief index is made again either way, so
   that heights and lines read what is there now. Returns the bake, or null. */
S.pristanGround=function(sim     ,on     ){
 sim._groundBake=null;
 if(on!==false&&M.on===true){
  const B=sim.reliefBake(lattice,M.spacing);
  if(B){B.water=M.water!==false;sim._groundBake=B;}
 }
 sim._reliefIdx=null;
 return sim._groundBake;
};

/* Once the map is built: pristan.js lays the ground first and seats everything on it as the features have it, and from
   here on the battle reads the raster (the two agree to within 4.2 mm, so nothing seated is out of place).
   And the battle is kept on fast properties. build-kit.js's raise lends the battle a furnish of its own for each
   building and, when the battle had none of its own before, takes it away again with `delete`; by then the generator
   has put other fields on the battle, and a field deleted from the middle of an object turns it, in V8, into a hash
   table for good: every this.anything in every system of the battle was a lookup by name (heightAt's own reads of the
   battle 38 ns where they are 3, THE BARGE's whole step dearer). A furnish of its own from the start, the very one it
   inherits, is put back each time rather than deleted, as places.js does: the same function is called either way. */
const build=P.buildPristan;
if(build)P.buildPristan=function(seed     ){
 if(M.on===true&&M.fast!==false&&!Object.prototype.hasOwnProperty.call(this,'furnish'))this.furnish=this.furnish;
 const out=build.apply(this,arguments);
 if(M.on===true)S.pristanGround(this,true);
 return out;
};
})();
