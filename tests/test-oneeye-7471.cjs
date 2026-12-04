/* One eye 7.47.1: shape-and-direction checks.
   - one table: the eye's heights are S.eyeHeight, the head's place S.proneHead; eyeAt is unchanged from 7.43.4;
   - a spot a man might take (eyeAtSpot): standing and kneeling over the spot, lying at his head facing what he watches;
   - every place a man looks from asks the one eye, and none works out its own.
   node tests/test-oneeye-7471.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(path.join(GAME,f));
}
const S=CinderSim.Simulation;
let n=0;
function test(name,f){f();console.log('PASS '+name);n++;}
S.settings={mode:'skirmish',aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:0,armour:'none',transport:'none',fireSupport:'none',squads:1};
const s=new S(5);
s.heightAt=(x,y)=>Math.max(0,Math.min(1,(x-50)/4));   // a bank rising a metre in four toward +x

test('one table: the eye heights and the head\'s place',()=>{
 assert.deepEqual(S.eyeHeight,{prone:.4,crouch:1.1,stand:1.65,vehicle:2});
 assert.equal(S.proneHead.ahead,.58);
});

test('a spot a man might take: over the spot standing and kneeling, at his head lying, facing what he watches',()=>{
 const p={x:51,y:20},up={x:80,y:20},down={x:20,y:20};
 assert.ok(Math.abs(s.eyeAtSpot(p,'stand',up).z-(s.heightAt(51,20)+1.65))<1e-9);
 assert.ok(Math.abs(s.eyeAtSpot(p,'crouch',up).z-(s.heightAt(51,20)+1.1))<1e-9);
 const a=s.eyeAtSpot(p,'prone',up),b=s.eyeAtSpot(p,'prone',down);
 assert.ok(Math.abs(a.x-51.58)<1e-9&&Math.abs(b.x-50.42)<1e-9,'his head toward what he watches');
 assert.ok(a.z>s.heightAt(51,20)+.4+.1,'facing up the bank his eye is over the higher ground at his head');
 assert.ok(b.z<s.heightAt(51,20)+.4-.1,'facing down it, lower');
});

test('every place a man looks from asks the one eye',()=>{
 const asks={'ai-section.js':/this\.eyeAtSpot\(p,posture,threat\)/,'coverage.js':/sim\.eyeAt\(u/,'devices.js':/sim\.eyeAt\(u/,
  'grenades.js':/this\.eyeAt\(u/,'jtac.js':/eyeAt\(u/,'kit.js':/sim\.eyeAt\(u/,'machines-men.js':/sim\.eyeAt\(u/,
  'mode-hq.js':/this\.eyeAt\(u/,'power.js':/this\.eyeAt\(u/,'craft.js':/sim\.eyeAt\(v/,'manpads.js':/sim\.eyeAt\(u/,
  'rotors.js':/this\.eyeAt\(u/,'wheat.js':/this\.eyeAt\(h/,'sight-view.js':/sim\.eyeAt\(u/,'sward.js':/this\.eyeAt\(u/,
  'trees.js':/this\.eyeAt\(u/,'stands.js':/sim\.eyeAt\(u/,'sight-lines.js':/sim\.eyeAt\(a,o\)/,'smoke.js':/sim\.eyeAt\(a/};
 for(const [f,re] of Object.entries(asks))assert.match(fs.readFileSync(path.join(GAME,f),'utf8'),re,f);
});

test('none works out its own: no eye height by posture is left outside operations.js',()=>{
 const eyeLike=/(?:eye|from)\w*\s*=\s*[^;]{0,60}posture\s*===?\s*'prone'\s*\?\s*\.?[0-9.]+\s*:\s*\w+\.posture\s*===?\s*'crouch'\s*\?\s*1\.[01]\d?\s*:\s*1\.(?:5|6)/;
 const left=[];
 for(const f of fs.readdirSync(GAME).filter(f=>/\.js$/.test(f)&&f!=='operations.js')){
  const t=fs.readFileSync(path.join(GAME,f),'utf8');
  if(eyeLike.test(t))left.push(f);
 }
 assert.deepEqual(left,[],'inline eyes left: '+left.join(', '));
});

console.log(n+' One eye checks passed');
