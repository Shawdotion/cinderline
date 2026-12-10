/* Motion 6.4.9 (UPDATE-MOTION-649.md). Shapes and directions; a few seconds.
   - the body goes behind the blow: the trunk turns and the weight shifts, and the hips turn before the chest
   - in a duel every fighter is posed as his own body every step, holding what he holds (never handed back to the battle's
     figure, which drew the rifle the yard had taken from him)
   - the drawing changes nothing in the fight (his pose asked for between the steps leaves it as it was)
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
 const s=film('snowfield',39),J=new Float32Array(48),rows=[];let blow=null;
 const yaw=(a,b)=>Math.atan2(-(J[a*3]-J[b*3]),J[a*3+1]-J[b*3+1]);   // facing, from the line across his hips or shoulders
 for(let i=0;i<8*60&&!s.result;i++){s.step(1/60);
  const u=s.units[0],pl=s.meleeFight(u).plan;
  if(!blow&&pl&&pl.kind==='strike'&&pl.tech==='swing')blow=pl;                 // his first swing
  for(let k=1;k<=4;k++){const t=s.time-1/60+k/240;if(!u.alive||!S.bodyPoseAt(s,u,t,J))continue;rows.push([t,yaw(10,13),yaw(4,7),J[0]]);}
  if(blow&&s.time>blow.tContact+.05)break;}
 const span=k=>Math.max(...rows.map(r=>r[k]))-Math.min(...rows.map(r=>r[k]));
 assert(span(2)>.4,'the chest turned through '+span(2).toFixed(2)+' rad');
 assert(span(1)>.2,'the hips turned through '+span(1).toFixed(2)+' rad');
 assert(span(3)>.05,'the weight moved '+span(3).toFixed(3)+' m');
 /* the hips lead: in his first swing, from its start to its contact, the hips have made half of their turn before the chest
    has made half of its own. (From life 7.336: it was the fastest moment of each between 4.3 and 4.75 s on this seed, the
    swing to a bind at 4.73 s. The men now stop where they mean to and the fight's times have moved, so the swing is
    found, not timed; and half of the turn made is a steadier mark than its fastest instant, which two parts can share.) */
 assert(blow,'he swung');
 const R=rows.filter(r=>r[0]>=blow.t0&&r[0]<=blow.tContact);
 const turn=(v,a)=>{let d=v-a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d;};
 const half=k=>{const a=R[0][k],z=turn(R[R.length-1][k],a);assert(Math.abs(z)>.1,'a turn of '+z.toFixed(2)+' rad in the swing');
  for(const r of R)if(turn(r[k],a)/z>=.5)return r[0];return NaN;};
 assert(half(1)<half(2),'hips half way at '+half(1).toFixed(3)+' s, chest at '+half(2).toFixed(3)+' s');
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
 /* (From life 7.336) A man is struck where his body is (melee-contact.js reads body.js: his head forward in his stance, his
    trunk behind his own blow), so a fight with the body's motion off is another fight, and that is no longer the check.
    What must hold is that drawing him writes nothing: his pose asked for between the steps, as the page asks for
    every picture, leaves the fight as it was. */
 const J=new Float32Array(48);
 const run=draw=>{const s=film('rooftop',36);
  for(let i=0;i<8*60&&!s.result;i++){s.step(1/60);
   if(draw)for(const u of s.units)for(let k=1;k<=4;k++)if(u.alive)S.bodyPoseAt(s,u,s.time-1/60+k/240,J);}
  return contacts(s);};
 const a=run(true),b=run(false);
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
