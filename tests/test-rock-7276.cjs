/* Bare rock 7.276: shapes and directions. On the atlas's pass, whose crags stand at 60 to 70 degrees (Answering hills
   7.275), the battle's ground kinds (sward.js groundPaint, S.rockModel) have bare rock where the ground stands past 50
   degrees and none where it is gentle; a boot on it meets stone (footing.ts), no grass stands on it, and the drawing paints
   it as rock (ground-kind.js kind 20, gl-core.js); off, there is none.  node tests/test-rock-7276.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(GAME+'/'+f);}
for(const f of ['atlas-time.js','atlas-place.js'])require(GAME+'/'+f);
const S=CinderSim.Simulation,AP=S.atlasPlace,T=globalThis.CinderAtlasTime,RK=S.rockModel;
let n=0;const ok=(name,fn)=>{fn();n++;console.log('ok  ',name);};
const raise=()=>{const rec=AP.record({x:-45,y:-427,land:'vir',name:'the pass'},T.t(2026,7,18,13,30,2),{0:{army:'coalition'},1:{army:'federation'}},'shaped',{});
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'woodland',squads:3,mapSize:2000,
  armour:'none',transport:'none',fireSupport:'none',mode:'skirmish',scenario:'none',fires:'off',drones:0,atlas:rec};return new S(1);};
const s=raise(),G=s.swardGrid(),H=(x,y)=>s.heightAt(x,y),slope=(x,y)=>Math.hypot((H(x+2,y)-H(x-2,y))/4,(H(x,y+2)-H(x,y-2))/4);
const cells=[];for(let q=0;q<G.kind.length;q+=97)cells.push(q);
const at=(q)=>[((q%G.w)+.5)*G.c,(Math.floor(q/G.w)+.5)*G.c];

ok('the pass\'s crags are bare rock: where its ground stands past 50 degrees, and not where it is gentle',()=>{
 let rock=0,steepRock=0,gentle=0,gentleRock=0;
 for(const q of cells){const [x,y]=at(q),g=slope(x,y);if(G.kind[q]===20){rock++;if(g>.9)steepRock++;}if(g<.6){gentle++;if(G.kind[q]===20)gentleRock++;}}
 console.log('  '+(100*rock/cells.length).toFixed(1)+' % of the pass bare rock, '+(100*steepRock/Math.max(1,rock)).toFixed(0)+' % of it steeper than 42 degrees; rock on gentle ground '+gentleRock+' of '+gentle);
 assert.ok(rock/cells.length>.03&&rock/cells.length<.3,'rock: '+rock/cells.length);assert.ok(steepRock/rock>.9,'rock on gentle ground');/* the rock is read off the country as baked, before the roads' beds and the houses' pads are laid on it: where a bed has
    made a crag's ground level, the rock under its cutting shows (a hundredth of the gentle ground at the pass) */
 assert.ok(gentleRock<=gentle*.02,'gentle ground painted rock');
});
ok('a boot on it meets stone, and no grass stands on it',()=>{
 const q=cells.find(c=>G.kind[c]===20),[x,y]=at(q),f=s.footingAt(x,y);
 assert.equal(f.ground,'hard');assert.equal(f.surface,'quay');
 let grass=0,seen=0;for(const c of cells)if(G.kind[c]===20){seen++;if(G.hgt&&G.hgt[c]>0)grass++;}
 assert.ok(seen>0&&grass===0,'grass on the rock: '+grass);
});
ok('off, there is no bare rock',()=>{
 RK.on=false;let s2;try{s2=raise();s2.swardGrid();}finally{RK.on=true;}
 const G2=s2.swardGrid();assert.ok(!G2.kind.some(k=>k===20),'rock with the model off');
});
console.log('all '+n+' passed');
