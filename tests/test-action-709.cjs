/* Smoke and steel 7.0.9: shapes and directions. The drawing runs in the page (WebGL), so this runs the pieces that decide
   what is drawn on a stand-in battle: the action's stroke on a shot (out and home on the battle's clock, held open on an
   empty gun where it holds open), and what the smoke off a hot barrel goes by (Gunsmoke 7.405: the barrel's own heat,
   barrels.ts, whose figures test-gunsmoke-7405.cjs runs). Working parts 7.7.1:
   the stroke is actions.js's now, on each gun's own figures (a slide back in a fifth of its 42 ms, as the slides measure;
   it was 15 ms out and 30 home), so the first two tests read it there; they had failed since 7.6, when the slice of
   gl-world.js they ran came to need the page's window. node tests/test-action-709.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(GAME,'gl-world.js'),'utf8');
const A=require(path.join(GAME,'actions.js'));
const tests=[];const test=(n,f)=>tests.push([n,f]);
/* a fresh man for each moment, fired at 10 s (a round gone from his gun), and read twice a microsecond apart so that the
   reading is the stroke at that instant and not the most of a frame's interval */
const at=(t,o={})=>{const u={weaponId:o.id||'beretta92',weapon:o.role||'PISTOL',shotAt:-1e9,rounds:(o.rounds??5)+1},k=o.id||undefined;
 A.partsOf(u,9,{time:9},k);u.shotAt=10;u.rounds--;A.partsOf(u,10+t-1e-6,{time:10+t},k);return A.partsOf(u,10+t,{time:10+t},k).stroke;};

test('the slide goes back and comes home on the battle\'s clock, inside 45 ms',()=>{
 assert.equal(at(0),0,'still at the instant');
 assert.ok(Math.abs(at(.0084)-1)<1e-9,'fully back at a fifth of its 42 ms');
 assert.ok(at(.0042)>.4&&at(.0042)<.6,'half way out at 4 ms');
 assert.ok(at(.02)>0&&at(.02)<1,'on its way home');
 assert.equal(at(.045),0,'home by 45 ms');
});

test('held open on an empty gun where it holds open, and not where it does not',()=>{
 assert.equal(at(10,{rounds:0}),1,'a pistol run dry: the slide stays back');
 assert.equal(at(10,{rounds:0,id:'ak74',role:'RIFLE'}),0,'a Kalashnikov run dry: the bolt is home');
 assert.equal(at(10,{rounds:3}),0,'rounds left, long after the shot: closed');
});

test('a hot barrel smokes and steams by its own heat, drawn each frame with the other effects',()=>{
 const fx=fs.readFileSync(path.join(GAME,'gunsmoke-fx.js'),'utf8');
 assert.ok(/if\(GL\.gunAir\)GL\.gunAir\.frame\(\);/.test(src)&&!/glGunSmoke/.test(src),'the gas is drawn with the other effects, and the old puffs are not');
 assert.ok(/SIM\.barrelTemp\(u, T\)/.test(fx),'its smoke and its shimmer go by the barrel\'s temperature on the battle\'s clock (barrels.ts)');
 assert.ok(/SIM\.weather === 'RAIN'/.test(fx)&&/al\.mist\(/.test(fx),'rain makes steam of it, and the cold a mist of a round\'s gas');
});

let fail=0;for(const [n,f] of tests){try{f();console.log('ok -',n);}catch(e){fail++;console.log('FAIL -',n,'\n ',e.message);}}
console.log(fail?fail+' failed':'all '+tests.length+' pass');process.exitCode=fail?1:0;
