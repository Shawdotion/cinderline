/* Standing maize 7.147.9: the tall crops drawn as plants, the field's sheet stepping aside for them. Shape-and-direction
   checks.

   THE PLANTS     ground-life.js draws maize and sunflowers as plants on the GPU (drawPlants, after the grass): each a
                  stalk, eight leaves on a cantilever's parabola, a tassel and a cob (or a head), four to each 75 cm of a
                  row, from the cells the CPU lists (in a tall stand, in the ring, not behind the eye), nearest first.
   THE PICTURE    the stands' picture carries the tall crops too (their rows in G's fourth bit) and fits the whole map; the
                  grass's ears pass the tall kinds by.
   THE SHEET      gl-core.js MESH_FS: a tall crop's sheet and walls are discarded inside the plants' ring (dithered over
                  the band where the plants thin out) and the sheet is never drawn seen from below; past the ring its
                  wall is the plants' ragged outline. gl-world.js binds the ring (setCommon) and leaves the old sticks
                  out while the plants are on.
   THE LIGHT      through the crop by the battle's own law for leaf: exp(-hide * leaf * path), the stands' leaf a metre
                  and trees.js's hide, so deeper in the crop is darker, and none of it is the battle's to read.

   Seconds. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const order=[...fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of order){if(f==='portraits.js')break;require('../game/'+f);}
const S=CinderSim.Simulation;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
const GLF=fs.readFileSync(GAME+'/../src/ground-life.ts','utf8'),CORE=fs.readFileSync(GAME+'/../src/gl-core.ts','utf8'),
 WORLD=fs.readFileSync(GAME+'/../src/gl-world.ts','utf8');

test('The plants: drawn after the grass, a stalk, leaves on a parabola, tassel and cob, from listed cells',()=>{
 assert.match(GLF,/drawGrass\(\);drawPlants\(\);drawLeaves\(\);/);
 assert.match(GLF,/Ll\*\(u\*sin\(a0\)-kd\*u\*u\)/,'the leaf rises and droops as z = L (u sin a - k u^2)');
 assert.match(GLF,/near:\{R:14,parts:12,levels:4\}/,'near: stalk, eight leaves, tassel spike and branch, cob');
 assert.match(GLF,/layout\(location=1\)in ivec2 aCell;/,'the cells come from the CPU list');
 assert.match(GLF,/if\(back&&\(x-ex\)\*fx\+\(y-ey\)\*fy<-2\)return;/,'cells behind the eye are not listed');
 assert.match(GLF,/plants:PLANT,plantsOn,cropRing/,'its switch and ring are open to the page');
});

test('The picture: the tall crops in it with their rows, fitted to the whole map; the grass passes them by',()=>{
 assert.doesNotMatch(GLF,/if\(TALL_KINDS\.has\(d\.kind\)\)continue;/,'the tall crops are no longer left out');
 assert.match(GLF,/\+\(TALL_KINDS\.has\(d\.kind\)&&d\.rows>\.7\?8:0\)/);
 assert.match(GLF,/const tpm=Math\.min\(STAND_TPM,4096\/Math\.max\(sim\.map\.w,sim\.map\.h,1\)\);/);
 assert.match(GLF,/if\(sh>\.25&&ki<5\)\{corn\(/,'ears for the short corn only');
});

test('The sheet: steps aside in the ring, never a ceiling from below, a ragged edge past it; the sticks gone',()=>{
 assert.match(CORE,/uniform vec4 uCropRing;/);
 assert.match(CORE,/if\(d<uCropRing\.z\|\|d<uCropRing\.w&&fHash\(/,'gone inside, dithered across the band');
 assert.match(CORE,/if\(n\.z>\.5&&Vc\.z<0\.\)discard;/,'no sheet seen from under it');
 assert.match(CORE,/if\(z>hc&&!spike&&keep>\.5\)discard;/,'the far wall has each plant\'s own top');
 assert.match(WORLD,/if\(u\.uCropRing\)\{const L=window\.CinderLiving,r=L&&L\.cropRing\?L\.cropRing\(\):null;/);
 assert.match(WORLD,/if\(LV&&LV\.plantsOn&&LV\.plantsOn\(\)\)return;/,'no sticks under the sheet while the plants are drawn');
});

test('The light: the battle\'s leaf a metre and its hide; deeper in the crop is darker',()=>{
 assert.match(GLF,/return vec2\(exp\(-uTallK\.z\*lf\),/,'the sun through the leaf it passes');
 assert.match(GLF,/gl\.uniform4f\(u\.uTallK,lf\[0\],lf\[1\],\(S\.treeModel&&S\.treeModel\.hide\)\|\|1\.15,0\)/);
 /* the battle's own numbers: a stand of August maize, the leaf a metre the look reckons with */
 const st=S.standCropAt('maize',{month:8,day:5});
 assert.ok(st.leaf>.4&&st.leaf<.7,'August maize carries its leaf: '+st.leaf);
 const hide=(S.treeModel&&S.treeModel.hide)||1.15,T=p=>Math.exp(-hide*st.leaf*p);
 /* the sun 50 degrees up: at the sunny edge no path, half way down 1.2 / sin 50, at the foot twice that */
 const path=d=>d/Math.sin(50*Math.PI/180);
 assert.ok(T(0)===1&&T(path(1.2))<T(0)&&T(path(2.4))<T(path(1.2)),'down into the crop the sun thins');
 assert.ok(T(path(2.4))>.05&&T(path(2.4))<.3,'at its foot a tenth or two of the sun: '+T(path(2.4)).toFixed(2));
});

console.log(n+' Standing maize checks passed');
