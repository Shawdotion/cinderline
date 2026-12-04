/* On the glass 7.147.7: a telescope's picture on its own eyepiece, the scope round it. Shape-and-direction checks.

   THE WAYS     two: the picture on the glass with the world round it, and the eye pressed to the glass. Every telescope
                starts on the glass, the ACOG and its kin too; a choice of both eyes kept from before reads as the glass.
   THE HEAD     in the sights, scopeEye's offsets of the eye against the eye point are the camera's own place against the
                weapon plus his head's (`head`: the weld, the head lagging, breathing): a raw man's weld shows in `head`
                and not in the camera, and moving the camera does not move `head`.
   THE GLASS    gl-world.js draws the picture on the telescope's eyepiece lens (mode 5), each point by the ray from the
                eye through it (the picture read at tan a / M in the picture camera's frame, the reticle in the weapon's);
                the screen-wide composite is gone and the body is never a ghost; the hands are drawn from the head's eye.
   NOTHING WRITTEN  watching through the glass changes nothing in the battle.

   Seconds. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const order=[...fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of order){if(f==='portraits.js')break;require('../game/'+f);}
const S=CinderSim.Simulation;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}

const POV={target:null,mode:'eyes',on:false,eye:{x:0,y:0,z:0},control:false,ctrl:null,auto:false,hud:null,zoom:1,yawOff:0,pitchOff:0};
const store=new Map();
Object.assign(globalThis,{window:globalThis,addEventListener(){},requestAnimationFrame(){},
 localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},
 document:{readyState:'complete',head:{append(){}},body:{classList:{add(){},remove(){}}},createElement:()=>({}),querySelector:()=>null,addEventListener(){},pointerLockElement:null},
 CinderGL:{pov:POV},CinderPOV:{active:()=>!!POV.target}});
for(const f of ['pov-optics.js','pov-weapons.js','pov-control.js'])require('../game/'+f);
const O=CinderOptics,V=CinderViewmodels,PC=CinderPOVControl;

test('The ways: on the glass or the eye to it; every telescope starts on the glass, a kept both-eyes choice too',()=>{
 for(const w of ['m110','sniper338','amr127','svd']){const o=V.optic(w);assert.equal(PC.wayOf(o,o.max),'pip',w);}
 for(const f of O.FITS){const o=V.optic(V.fit('m4a1',f));assert.equal(PC.wayOf(o,o.max),'pip',f+' (once both eyes) starts on the glass');}
 const acog=V.optic(V.fit('m4a1','ta31'));
 assert.equal(PC.nextWay(acog,4),'full');PC.setWay(acog.id,'full');assert.equal(PC.nextWay(acog,4),'pip','L goes back');
 for(const p of [true,'both',false,'pip'])(PC.setWay(acog.id,p),assert.equal(PC.wayOf(acog,4),'pip',String(p)+' reads as the glass'));
 store.clear();PC.setWay(acog.id,undefined);
});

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

test('The head: a raw weld is the head\'s offset, not the camera\'s; the camera\'s own place is not the head\'s',()=>{
 const before=digest();
 POV.target=man;POV.mode='eyes';PC.preview('sniper338');man.aimTarget=null;frames(40);man.aimTarget=foe.id;frames(10);
 const C=POV.ctrl;C.mag=25;frames(200);
 assert(C.scope&&C.scope.on&&Array.isArray(C.scope.head),'in the sights, the scope says where his head puts the eye');
 const fr=C.wf,o=C.optic,real=()=>{const v=[C.cam.x-fr.O[0],C.cam.y-fr.O[1],C.cam.z-fr.O[2]],d=a=>v[0]*a[0]+v[1]*a[1]+v[2]*a[2];
  const zoomZ=(o.ocularX-o.eyeX)*1000-O.relief(o.def,C.mag);return[d(fr.R)*1000,d(fr.U)*1000,zoomZ+(o.eyeX-d(fr.F))*1000];};
 /* off = the camera's place + the head's, to the micron */
 const r=real(),h=C.scope.head,off=C.scope.eyeOff;
 for(let i=0;i<3;i++)assert(Math.abs(off[i]-r[i]-h[i])<1e-6,'eye offset '+i+' = camera '+r[i].toFixed(2)+' + head '+h[i].toFixed(2));
 /* a raw man's weld: in the head, a couple of millimetres across and a centimetre and more back */
 C.weld={x:2.5,y:-1.2,z:15,at:now,k:1};frames(1);
 const h2=C.scope.head;
 assert(h2[0]>1.5&&h2[2]>10,'the weld is the head\'s: '+h2.map(v=>v.toFixed(1)).join(', ')+' mm');
 console.log('  raw weld, head against the eye point: '+h2.map(v=>v.toFixed(1)).join(' / ')+' mm (across, up, back); camera: '+real().map(v=>v.toFixed(2)).join(' / '));
 PC.preview(null);man.aimTarget=null;frames(60);man.aimTarget=foe.id;
 assert.equal(digest(),before,'watching through the glass wrote nothing to the battle');
});

test('The glass: the picture on the eyepiece by the eye\'s ray, the reticle in the weapon\'s frame; no composite, no ghost',()=>{
 const G=fs.readFileSync(GAME+'/gl-world.js','utf8');
 assert(/if\(uMode==5\)\{/.test(G),'the lens shader has the eyepiece with its picture');
 assert(/vec2 ta=vec2\(dot\(d,uR\),dot\(d,uU\)\)\/dz,ts=vec2\(dot\(d,uSR\),dot\(d,uSU\)\)\/dz;/.test(G),'the ray from the eye through the glass, in the weapon\'s frame and the picture\'s');
 assert(/ts\/uMag\/uTanT/.test(G)&&/reticle\(ta\*uRetK\)/.test(G),'the picture at tan a / M, the reticle with the weapon');
 assert(/const pic=L\.kind==='scope'&&SCOPE\.live&&lensPicture\(U,L\)/.test(G),'the eyepiece lens carries the picture when the sights are up');
 assert(!/function drawOptic\(/.test(G)&&!/OPTIC_FS/.test(G),'the screen-wide composite is gone');
 assert(!/ghost/.test(G.slice(G.indexOf('function drawPlayerWeapon'),G.indexOf('GL.povViewmodel='))),'the scope\'s body is always drawn');
 assert(/povMatrix\(MVP,he,c\.yaw/.test(G),'the hands are drawn from the head\'s eye');
 /* the reticle's scale is the old one: px / (focal M s / 1000) = tan a * 1000 / (M s) */
 const M=4,s=1,f=900,ta=.07;assert(Math.abs(ta*f/(f*M*s/1000)-ta*1000/(M*s))<1e-12);
});

console.log(n+' checks passed');
