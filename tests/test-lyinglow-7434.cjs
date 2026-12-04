/* Lying low 7.43.4: shape-and-direction checks.
   - the eye: standing and kneeling it is where it was; lying, it is at his head, 0.58 m ahead along his facing, 0.4 m
     over the ground under his head, not under his middle; leaning moves it with him;
   - one number: the head the drawing poses (ragdoll.js) is the eye the battle looks from;
   - one eye: the lines worked out ahead (sight-lines.js) start where `sight` starts (test-cores-54 checks the answers);
   - the drawing: a lying man's joints keep their height over the ground under each (gl-world.js drapeOnGround).
   node tests/test-lyinglow-7434.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(path.join(GAME,f));
}
const S=CinderSim.Simulation,RD=CinderRagdoll;
let n=0;
function test(name,f){f();console.log('PASS '+name);n++;}
S.settings={mode:'skirmish',aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:0,armour:'none',transport:'none',fireSupport:'none',squads:1};
const s=new S(5);
const u=s.units.find(v=>!v.vehicle&&!v.mech);
/* a bank rising a metre in four toward +x */
s.heightAt=(x,y)=>Math.max(0,Math.min(1,(x-50)/4));
const put=(x,angle,posture)=>{u.x=x;u.y=20;u.angle=angle;u.posture=posture;u.lean=0;u.leanX=0;u.leanY=0;};
const eye=()=>s.eyeAt(u,{x:0,y:0,z:0});
const k=()=>s.bodyK?s.bodyK(u):1;

test('standing and kneeling, the eye is over his feet, as it was',()=>{
 put(52,0,'stand');let e=eye();
 assert.equal(e.x,52);assert.ok(Math.abs(e.z-(s.heightAt(52,20)+1.65*k()))<1e-9);
 put(52,0,'crouch');e=eye();
 assert.ok(Math.abs(e.z-(s.heightAt(52,20)+1.1*k()))<1e-9);
});

test('lying, the eye is at his head: 0.58 m ahead along his facing, 0.4 m over the ground there',()=>{
 assert.equal(S.proneHead.ahead,.58);
 put(51,0,'prone');const e=eye(),r=.58*k();
 assert.ok(Math.abs(e.x-(51+r))<1e-9&&Math.abs(e.y-20)<1e-9,'ahead along his facing');
 assert.ok(Math.abs(e.z-(s.heightAt(51+r,20)+.4*k()))<1e-9,'over the ground under his head');
 const old=s.heightAt(51,20)+.4*k();
 assert.ok(e.z>old+.1,'facing up the bank his eye is higher than the old eye at his middle: '+e.z.toFixed(3)+' vs '+old.toFixed(3));
 put(53,Math.PI,'prone');const d=eye();
 assert.ok(d.z<s.heightAt(53,20)+.4*k()-.1,'facing down it, lower');
});

test('leaning, the eye slides with him',()=>{
 put(40,0,'prone');const a=eye();u.lean=.3;u.leanX=0;u.leanY=.3;const b=eye();
 assert.ok(Math.abs(b.y-a.y-.3)<1e-9&&Math.abs(b.x-a.x)<1e-9);
});

test('the head the drawing poses is the eye the battle looks from (one number)',()=>{
 const out=new Float32Array(RD.JOINTS*3);
 RD.livingPose(out,{x:10,y:10,g:0,facing:0,posture:'prone',moving:false,pace:'walk',phase:0,aiming:false,weapon:'RIFLE'});
 const hx=out[RD.J.head*3]-10;
 assert.ok(Math.abs(hx-S.proneHead.ahead)<.02,'drawn head '+hx.toFixed(3)+' m ahead');
});

test('the lines worked out ahead start at the same eye (sight-lines.js asks eyeAt)',()=>{
 const src=fs.readFileSync(path.join(GAME,'sight-lines.js'),'utf8');
 /* (Vision points 7.99) a vehicle's row is one of its vision points, its eye that point's (the one eyeAt answers too) */
 /* (Seventh floor 7.144) sight-lines.js is built from TypeScript: its parameters' types are spaces there, `(sim     ,a ...` */
 assert.match(src,/function eye\(sim\s*,a\s*,o\s*\)\{(if\(a\.vpOf\)\{o\.x=a\.wx;o\.y=a\.wy;o\.z=a\.wz;return o;\})?return sim\.eyeAt\(a,o\);\}/);
 for(const f of ['sward.js','trees.js','stands.js','smoke.js'])assert.match(fs.readFileSync(path.join(GAME,f),'utf8'),/eyeAt/,f+' asks the one eye');
});

test('the drawing lays a lying man on the ground under each joint (gl-world.js)',()=>{
 const src=fs.readFileSync(path.join(GAME,'gl-world.js'),'utf8');
 assert.match(src,/if\(m\.stance>1\)drapeOnGround\(out,g,Math\.min\(1,m\.stance-1\)\);/,'in poseLiving, by how far down he is');
 assert.match(src,/drapeOnGround\(LAID,g,1\);/,'the dead laid out in the row too');
});

console.log(n+' Lying low checks passed');
