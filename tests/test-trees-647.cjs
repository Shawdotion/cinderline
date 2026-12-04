/* Trees 6.4.7: leaves from among the men (UPDATE-TREES-647.md). Drawing only (gl-world.js, gl-core.js run in the page, not
   headless), so these read the drawing code itself for the three rules the frames show; seconds.
   - among the men (the eye's views, the film's camera) leaf is solid, and the canopy pass writes depth
   - the static scene is built again when the eye goes down among the men and comes back up
   - a conifer among the men is whorls of branches round a core, not stacked discs
   - the drawing still writes nothing into the battle (no assignment to sim. in the tree code)
   node tests/test-trees-647.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
/* (Typed 7.128) gl-world.js and gl-core.js are built from TypeScript: read them as their source reads, without the
   spaces their types leave (source-text.cjs; `SQS.stores!.disc` is built as `SQS.stores .disc`). */
const text=require('./source-text.cjs');
const W=text(GAME+'/gl-world.js'),C=text(GAME+'/gl-core.js');
const tests=[];const test=(n,f)=>tests.push([n,f]);
const between=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);assert(i>=0&&j>i,'cannot find '+a);return s.slice(i,j);};
test('Among the men leaf is solid and the canopy pass writes depth',()=>{
 /* (7.33) leaf is solid and writes depth on the map too (the cut-away keeps the men in sight), unless the canopy is
    turned down: the rule among the men is the same as it was */
 assert.match(between(W,'function leafCol','function tr('),/POV\.on\|\|shown\('canopy'\)\?1:/);
 /* (Living ground 7.13) a line may stand before the pair and after it: the crowns' sway is set for this pass only (SWAY_NOW) */
 /* (Thick and thin 7.37.3) the rule is kept in leafDepth, which the smoke's order reads too (on the map the smoke is
    drawn after the leaf wherever the leaf writes depth); and the crowns' line also sets the cut-away (CUT_NOW) */
 assert.match(W,/const leafDepth=!!POV\.on\|\|shown\('canopy'\);[\s\S]{0,400}?\n gl\.depthMask\(leafDepth\);[^\n]*\n(?: SWAY_NOW=true;[^\n]*\n)? if\(sq\)sqInst\(PR\.disc,SQS\.stores\.disc,POV\.on\);\n else drawInst\(PR\.disc,VAO\.discStatic,B\.discStatic,4,POV\.on\);\n(?: SWAY_NOW=false;[^\n]*\n)? gl\.depthMask\(false\);/);
 assert.match(C,/if\(uSolid>\.5\)\{if\(d>\.9\)discard;al=1\.;/);
});
test('The static scene is rebuilt when the eye goes among the men and back',()=>{
 assert.match(between(W,'function staticSignature','function buildStatic'),/POV\.on\?1:0/);
});
test('A conifer among the men is whorls of branches round a core',()=>{
 const c=between(W,"if(t.kind==='conifer'){","/* Everything else");
 assert.match(c,/if\(POV\.on\)\{/);assert.match(c,/for\(let k=0;k<n;k\+\+\)\{/);assert.match(c,/B\.segStatic/);
});
test('The tree drawing writes nothing into the battle',()=>{
 const t=between(W,'function staticTree','/* What moves about the trees');
 assert(!/\bsim\.[a-zA-Z_]+\s*=[^=]/.test(t),'the tree code assigns into the battle');
});
let ok=0;const t0=Date.now();
for(const [n,f] of tests){try{f();ok++;console.log('ok  ',n);}catch(e){console.log('FAIL',n,'\n     ',e.message);}}
console.log(ok+' of '+tests.length+' passed in '+((Date.now()-t0)/1000).toFixed(1)+' s');
process.exitCode=ok===tests.length?0:1;
