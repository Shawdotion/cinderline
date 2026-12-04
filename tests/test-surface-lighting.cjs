const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
require('../game/sim.js');require('../game/surface-lighting.js');
const L=CinderLighting,up={x:0,y:0,z:1},view=L.normalize({x:1,y:1,z:.82});
const light={x:0,y:0,z:1.5,radius:8,power:2,blockers:[]};
const energy=(p,n=up,mat='snow',lights=[light],wet=false)=>L.sample(p,n,mat,lights,view,wet);
assert(energy({x:0,y:0,z:0})>energy({x:3,y:0,z:0}),'ground light falls off with distance');
assert.equal(energy({x:10,y:0,z:0}),0,'radius bounds the light');
assert(energy({x:2,y:0,z:1},{x:-1,y:0,z:0})>0,'facing wall receives light');
assert.equal(energy({x:2,y:0,z:1},{x:1,y:0,z:0}),0,'back face stays dark');
assert(energy({x:0,y:0,z:0},up,'snow')>energy({x:0,y:0,z:0},up,'wood'),'materials reflect differently');
const wall={x:1,y:0,w:.4,d:4,z:0,h:3};
const blocked={...light,blockers:[wall]};
assert.equal(energy({x:2,y:0,z:0},up,'snow',[blocked]),0,'wall casts a ground shadow');
assert(energy({x:2,y:0,z:0},up,'snow',[{...blocked,blockers:[{...wall,z:2,h:1}]}])>0,'light passes through an opening under a raised wall segment');
assert(energy({x:0,y:0,z:0},up,'snow',[light],true)>=energy({x:0,y:0,z:0}),'wet specular adds reflected light');
const effects=Array.from({length:15},(_,i)=>({type:'muzzle',x:i,y:0,z:1,scale:1,life:.5,max:1}));
assert.equal(L.sources(effects).length,8,'light budget is bounded');
assert(L.sources([{...effects[0],life:1}])[0].power>L.sources(effects)[0].power,'light decays with effect lifetime');
assert.deepEqual(L.sources([{...effects[0],life:0},{...effects[0],z:NaN}]),[]);
const t=performance.now();for(let i=0;i<20000;i++)energy({x:i%10,y:i%7,z:0},up,'snow',[blocked]);
console.log(`PASS surface falloff, face normals, materials, cover shadows, apertures, wet response, light lifetime and budget (${(performance.now()-t).toFixed(1)} ms / 20,000 samples)`);

// Run the complete surface renderer against a recording canvas, including camera changes.
const vm=require('node:vm'),fs=require('node:fs');let uploads=0,litPixels=0,masks=0;
function canvas(){const context={
 createImageData(w,h){return{data:new Uint8ClampedArray(w*h*4)};},
 putImageData(image){uploads++;litPixels+=image.data.filter((v,i)=>i%4===0&&v>0).length;}
};for(const method of ['save','restore','clearRect','transform','drawImage','beginPath','rect','clip'])context[method]=(...args)=>{for(const n of args)if(typeof n==='number')assert(Number.isFinite(n));};return{width:0,height:0,getContext:()=>context};}
const main=canvas().getContext(),receiver={x:6,y:4,w:8,d:.5,h:3,z:0,hp:100,material:'brick'};
const scene={effects:[{type:'muzzle',x:6,y:6,z:1,life:1,max:1}],lighting:'natural',timeOfDay:'night',weather:'CLEAR',map:{w:14,h:14},heightAt:()=>0,solids:()=>[receiver],worldBox:o=>o};
const sandbox={CinderLighting:L,performance,document:{createElement:canvas},sim:scene,W:800,H:600,rotation:0,ctx:main,project:(x,y,z)=>({x:400+(x-y)*20,y:200+(x+y)*10-z*25})};
vm.createContext(sandbox);vm.runInContext(fs.readFileSync(GAME+'/surface-lighting-ui.js','utf8'),sandbox);
const entries=[{surface:receiver,draw(){assert.notEqual(sandbox.ctx,main);assert.equal(sandbox.ctx.globalCompositeOperation,'destination-out');masks++;}}];
for(const rotation of [0,Math.PI/2,Math.PI,Math.PI*1.5]){sandbox.rotation=rotation;sandbox.prepareSurfaceLighting(entries);sandbox.compositeSurfaceLighting();assert.equal(sandbox.ctx,main);}
assert(uploads>0&&litPixels>0);assert.equal(masks,4);
scene.effects=[];sandbox.prepareSurfaceLighting(entries);assert.equal(vm.runInContext('surfaceLightLayer',sandbox),null);
scene.effects=[{type:'muzzle',x:6,y:6,z:1,life:1,max:1}];sandbox.W=0;sandbox.prepareSurfaceLighting(entries);assert.equal(vm.runInContext('surfaceLightLayer',sandbox),null);
console.log('PASS lightmap rasterization, four camera orientations, silhouette masking, context restoration, expired lights and zero-size viewport');
