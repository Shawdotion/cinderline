/* Round the glass 7.37.12: a telescope's picture in its glass, with the world round it. Shape-and-direction checks.

   THE WAYS        every telescope starts with the picture in its glass ('pip'); L goes between it and the eye pressed
                   to the glass. (On the glass 7.147.7 retired both eyes open: the ACOG, RCO and SpecterDR start in the
                   glass too, and a choice of both eyes kept from before reads as the glass; test-onglass-71477.cjs.)
   THE VIEW        in the glass the view stays wide (the sights' own, BASE_FOV/1.3) and the picture fills a share of
                   the screen's height between a third and three fifths; the eye pressed to the glass closes it in until
                   the picture fills nearly all of it, as before.
   THE DRAWING     the composite paints only inside the field stop in the glass, the bare world is drawn round it, and
                   the scope's body is drawn solid.
   NOTHING WRITTEN watching through the glass in every way changes nothing in the battle.

   Seconds. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const order=[...fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of order){if(f==='portraits.js')break;require('../game/'+f);}
const S=CinderSim.Simulation;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}

/* The page, as much of it as the first person needs (as test-scope.cjs has it). */
const POV={target:null,mode:'eyes',on:false,eye:{x:0,y:0,z:0},control:false,ctrl:null,auto:false,hud:null,zoom:1,yawOff:0,pitchOff:0};
const store=new Map();
Object.assign(globalThis,{window:globalThis,addEventListener(){},requestAnimationFrame(){},
 localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},
 document:{readyState:'complete',head:{append(){}},body:{classList:{add(){},remove(){}}},createElement:()=>({}),querySelector:()=>null,addEventListener(){},pointerLockElement:null},
 CinderGL:{pov:POV},CinderPOV:{active:()=>!!POV.target}});
for(const f of ['pov-optics.js','pov-weapons.js','pov-control.js'])require('../game/'+f);
const O=CinderOptics,V=CinderViewmodels,PC=CinderPOVControl;
const ISSUED={m110:'mk4lrt',dmr762:'mk4lrt',sniper338:'pmii525',amr127:'mk4m3',svd:'pso1'};

test('The ways: every telescope starts in the glass, L goes between it and the eye to the glass',()=>{
 for(const w of Object.keys(ISSUED)){const o=V.optic(w);for(const M of [o.min,o.max])assert.equal(PC.wayOf(o,M),'pip',w+' at '+M+'x starts in the glass');}
 for(const f of O.FITS){const o=V.optic(V.fit('m4a1',f));assert.equal(PC.wayOf(o,o.max),'pip',f+' starts in the glass');}
 const pm=V.optic('sniper338'),acog=V.optic(V.fit('m4a1','ta31'));
 assert.equal(PC.nextWay(pm,25),'full');PC.setWay(pm.id,'full');assert.equal(PC.wayOf(pm,25),'full');assert.equal(PC.nextWay(pm,25),'pip');
 /* A choice kept from before: true or 'both' was both eyes, false the other eye shut; all read as the glass now. */
 for(const p of [true,'both',false]){PC.setWay(acog.id,p);assert.equal(PC.wayOf(acog,4),'pip');}
 store.clear();for(const k of [pm.id,acog.id])PC.setWay(k,undefined);
});

/* A battle, and a man to look through (as test-scope.cjs). */
S.settings={mode:'battle',squads:4,mapSize:240,environment:'winter'};
const sim=new S(7);sim.setAutoplay&&sim.setAutoplay(true);
for(let i=0;i<60;i++)sim.step(1/30);
globalThis.sim=sim;
const man=sim.units.find(u=>u.alive&&!u.vehicle&&u.team===0),foe=sim.units.find(u=>u.alive&&!u.vehicle&&u.team===1);
man.path=[];man.aimTarget=foe.id;man.reloadUntil=0;
const digest=()=>{
 const pick=u=>[u.x,u.y,u.hp,u.facing,u.head,u.angle,u.fatigue,u.suppression,u.rounds,u.aimTarget,u.posture,u.alive,u.possessed,u.weaponId,u.intent,u.lean];
 return JSON.stringify([sim.time,sim.tick,sim.seed,sim._dice&&sim._dice.s,sim.projectiles.length,sim.stats,sim.units.map(pick)]);
};
let now=1000;
function frames(k){for(let i=0;i<k;i++){now+=1000/60;PC.tick(now);}}
const share=C=>Math.tan(C.scope.afov/2)/Math.tan(C.cam.fov/2);

test('The view: in the glass it stays wide and the picture fills a third to three fifths of the height; pressed to the glass it closes in',()=>{
 const before=digest();
 POV.target=man;POV.mode='eyes';
 const got={};
 for(const [w,M] of [['m110',10],['sniper338',25],['sniper338',5],['amr127',10],['svd',4],['m4a1@ta31',4]]){
  const o=V.optic(w);
  for(const way of ['pip','full']){
   PC.setWay(o.id,way);PC.preview(w);man.aimTarget=null;frames(40);man.aimTarget=foe.id;frames(10);
   const C=POV.ctrl;C.mag=M;frames(200);
   assert(C.scope&&C.scope.on&&C.scope.way===way,w+' '+way+': in the sights, that way');
   got[w+M+way]={fov:C.cam.fov,share:share(C),cover:C.scope.cover};
  }
  const p=got[w+M+'pip'],f=got[w+M+'full'];
  assert(Math.abs(p.fov-1.02/1.3)<2e-3,w+' at '+M+'x: in the glass the view is the sights\' own ('+p.fov.toFixed(3)+')');
  assert(p.share>.3&&p.share<.62,w+' at '+M+'x: the picture fills '+(p.share*100).toFixed(0)+'% of the height');
  assert(f.fov<p.fov*.75,w+' at '+M+'x: pressed to the glass the view closes in ('+f.fov.toFixed(3)+' rad)');
  if(f.cover>.999)assert(Math.abs(f.share-.95)<.01,w+': and the picture fills 95% of the height, as before');
  assert(f.share>p.share*1.5,w+': far more of it than in the glass');
 }
 console.log('  share of the height in the glass: '+Object.entries(got).filter(([k])=>k.endsWith('pip')).map(([k,v])=>k.slice(0,-3)+' '+(v.share*100).toFixed(0)+'%').join(', '));
 PC.preview(null);store.clear();
 man.aimTarget=null;frames(60);man.aimTarget=foe.id;
 assert.equal(digest(),before,'watching through the glass in every way wrote nothing to the battle');
});

test('The drawing: the world is drawn round the glass, left out only with the eye pressed to it',()=>{
 const G=fs.readFileSync(GAME+'/gl-world.js','utf8');
 assert(/shut=scopeWay\(sc\)==='full'&&sc\.cover>=\.999/.test(G),'the bare world is left out only with the eye pressed to the glass');
 assert(/dark:scopeWay\(sc\)==='full'/.test(G),'what is written over the view keeps out of the glass only, not the world round it');
});

console.log(n+' checks passed');
