/* The next night 7.9.5: shapes and directions. HARD LANDING opened from NIGHTWATCH's book: where the book puts men in the
   woods, the guard sends two more men of the guard to a grove's edge with a view of the named ground or the way to it,
   facing it, and the company's plan does not know of them; with no book, or the switch off, the guard is as it was. On seed 11, after a
   forced night whose book names the old track to the intake, the post sees the jump sooner than the guard does without
   it (on most nights measured it does not).
   node tests/test-nextnight-795.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation,NEXT=S.nextNightModel;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const BOOK=[{how:'found',clock:'01:36',n:6,nHigh:7,at:{x:1850,y:532},words:'six or seven men, a boat, the old track to the intake'}];
const rhino=(seed,book,on)=>{NEXT.on=on!==false;const spec={mission:'rhino',trade:'ranger',seed};if(book)spec.night={from:'watch',trade:'seal',seed,book};
 S.settings=JSON.parse(JSON.stringify(S.tradesSettings(spec)));const s=new S(seed);s.setAutoplay(true);return s;};

test('a book that puts men in the woods: two men on a grove\'s edge with a view of the named ground or the way to it, facing it',()=>{
 const s=rhino(11,BOOK),N=s.trades.rhino.night,post=s.units.filter(u=>u.squad==='POST WOODS');
 assert.ok(N&&N.post,'the guard acted on the book');
 assert.equal(post.length,2,'two men');
 const d=Math.hypot(N.post.x-1850,N.post.y-532);
 assert.ok(d>=NEXT.ring[0]-2&&d<=NEXT.ring[1]+2,'within the ring round the named ground: '+Math.round(d)+' m');
 assert.ok(N.post.view>0,'it sees some of it: '+N.post.view);
 const edge=s.zones.filter(z=>z.type==='grove').some(z=>Math.abs(Math.hypot(N.post.x-z.x,N.post.y-z.y)-z.r*.95)<3);
 assert.ok(edge,'on a grove\'s edge');
 const face=Math.atan2(532-N.post.y,1850-N.post.x);
 for(const u of post)assert.ok(Math.abs(Math.atan2(Math.sin(u.angle-face),Math.cos(u.angle-face)))<.05,'facing the named ground');
 assert.ok(post.some(u=>u.nightSight),'one with the guard\'s goggles');
 const plan=x=>JSON.stringify(x.trades.rhino.objectives.map(o=>[o.key,o.box,(o.parts||[]).length]));
 assert.equal(plan(s),plan(rhino(11,[])),'the company\'s plan is the one it drew without the post');
});

test('no book, an empty one, or the switch off: the guard as it was',()=>{
 const base=rhino(11,null),none=rhino(11,[]),off=rhino(11,BOOK,false);
 const sig=s=>s.units.map(u=>u.squad+'@'+u.x.toFixed(3)+','+u.y.toFixed(3)).join('|');
 assert.equal(sig(none),sig(base),'an empty book changes no man');
 assert.equal(sig(off),sig(base),'the switch off changes no man');
 assert.ok(none.trades.rhino.night&&!none.trades.rhino.night.post,'an empty book is kept, with no post');
 assert.equal(base.trades.rhino.night,undefined,'no book, no next night');
 NEXT.on=true;
});

test('seed 11, a forced book: the post in the woods sees the jump sooner than the guard does without it',()=>{
 /* to 2:40: the post first has one of them at 2:05, the guard without it at 2:38 */
 const run=book=>{const s=rhino(11,book);for(let i=0;i<30*160&&!s.result;i++)s.step(1/30);return s.trades.rhino.night;};
 const w=run(BOOK),n=run([]);
 assert.ok(w.firstSeen!=null,'the post saw one of the company: '+w.firstSeen+' s');
 assert.ok(n.guardFirst==null||w.firstSeen<n.guardFirst,'sooner than the guard without it: '+w.firstSeen+' s against '+n.guardFirst);
 assert.ok(w.link,'and its link to the garrison\'s commander when it saw is kept: '+w.link);
});

let pass=0,fail=0;
for(const [name,f] of tests){try{f();pass++;console.log('PASS '+name);}catch(e){fail++;console.log('FAIL '+name+'\n  '+(e&&e.message));}}
NEXT.on=true;
console.log(pass+' passed, '+fail+' failed');
if(fail)process.exit(1);
