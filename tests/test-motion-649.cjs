/* Motion 6.4.9 (UPDATE-MOTION-649.md). Shapes and directions; a few seconds.
   - the body goes behind the blow: the trunk turns and the weight shifts, and the hips turn before the chest
   - in a duel every fighter is posed as his own body every step, holding what he holds (never handed back to the battle's
     figure, which drew the rifle the yard had taken from him)
   - the drawing changes nothing in the fight
   - blades are met where they meet: a parry found ahead of the blow's arrival stops it at that instant
   node tests/test-motion-649.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/',html=fs.readFileSync(base+'index.html','utf8');
for(const f of [...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1])){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const man=k=>({side:'army',body:'average',skill:'trained',weapon:'katana',nerve:'steady',person:k,dress:'hakama'});
function film(arena,seed,a,b){
 const A=S.duelArenas[arena];
 S.settings={mode:'skirmish',scenario:'duel',duelArms:'yard',duelYard:{a:man(a||'kesler'),b:man(b||'ishida'),arena,footing:'dry',slow:1},timeOfDay:'day',weather:'CLEAR',...(A.env?{environment:A.env}:{})};
 const s=new S(seed);s.setAutoplay(true);return s;
}
const contacts=s=>(s.meleeLog?s.meleeLog.events:[]).filter(e=>e.kind==='contact').map(e=>e.t.toFixed(4)+':'+e.out).join(' ');

test('The body goes behind the blow: the trunk turns, the weight shifts, and the hips turn before the chest',()=>{
 const s=film('snowfield',39),J=new Float32Array(48),rows=[];
 const yaw=(a,b)=>Math.atan2(-(J[a*3]-J[b*3]),J[a*3+1]-J[b*3+1]);   // facing, from the line across his hips or shoulders
 for(let i=0;i<5*60&&!s.result;i++){s.step(1/60);
  for(let k=1;k<=4;k++){const t=s.time-1/60+k/240,u=s.units[0];if(!u.alive||!S.bodyPoseAt(s,u,t,J))continue;rows.push([t,yaw(10,13),yaw(4,7),J[0]]);}}
 const span=k=>Math.max(...rows.map(r=>r[k]))-Math.min(...rows.map(r=>r[k]));
 assert(span(2)>.4,'the chest turned through '+span(2).toFixed(2)+' rad');
 assert(span(1)>.2,'the hips turned through '+span(1).toFixed(2)+' rad');
 assert(span(3)>.05,'the weight moved '+span(3).toFixed(3)+' m');
 /* the hips lead: the fastest turn of the hips comes before the chest's, in the swing to the bind at 4.73 s. Only while he
    stands: since Raise 7.124 a trunk turns as a body (senses.js turnBodyModel), and on this seed the blade at
    4.691 s meets his left temple where it had passed him, so the fight can end there and a dead man's fall is not a swing. */
 const peak=k=>{let best=0,bt=0;for(let i=1;i<rows.length;i++){if(rows[i][0]<4.3||rows[i][0]>4.75)continue;const d=Math.abs(rows[i][k]-rows[i-1][k])/(rows[i][0]-rows[i-1][0]||1);if(d>best){best=d;bt=rows[i][0];}}return bt;};
 assert(peak(1)<peak(2),'hips fastest at '+peak(1).toFixed(3)+' s, chest at '+peak(2).toFixed(3)+' s');
});

test('In a duel every fighter is his own body every step, holding his sword',()=>{
 const s=film('shallows',25,'ishida','kesler');let steps=0,posed=0,held=0;
 for(let i=0;i<4*60&&!s.result;i++){s.step(1/60);
  for(const u of s.units){if(!u.alive)continue;steps++;if(u.cqc&&u.cqc.J&&u.cqc.J.every(Number.isFinite))posed++;if(u.cqc&&u.cqc.obj&&u.cqc.obj.key==='katana')held++;}}
 assert.equal(posed,steps,'posed '+posed+' of '+steps);
 assert(held>=steps*.95,'the sword in his hands in '+held+' of '+steps);
 for(const u of s.units)assert(u.noFirearm,'a swordsman with a firearm');
});

test('The drawing changes nothing in the fight',()=>{
 const run=on=>{S.bodyMotion.on=on;const s=film('rooftop',36);for(let i=0;i<8*60&&!s.result;i++)s.step(1/60);return contacts(s);};
 const a=run(true),b=run(false);S.bodyMotion.on=true;
 assert.equal(a,b);assert(a.length>0,'no blows');
});

test('Blades are met where they meet: a parry found ahead stops the blow at that instant',()=>{
 const N=S.meleeMenModel.n.stats,e0=N.early||0,h0=N.held;
 for(const [k,seed] of [['snowfield',39],['ledge',14],['rooftop',36]]){const s=film(k,seed);for(let i=0;i<9*60&&!s.result;i++)s.step(1/60);}
 assert((N.early||0)-e0>=1,'none met early');assert(N.held-h0>=1,'none turned aside');
});

let ok=0;const t0=Date.now();
for(const [n,f] of tests){try{f();ok++;console.log('ok  ',n);}catch(e){console.log('FAIL',n,'\n     ',e.message);}}
console.log(ok+' of '+tests.length+' passed in '+((Date.now()-t0)/1000).toFixed(1)+' s');
process.exitCode=ok===tests.length?0:1;
