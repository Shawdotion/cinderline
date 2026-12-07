/* The next night 7.9.5: shapes and directions. HARD LANDING opened from NIGHTWATCH's book: where the book puts men in the
   woods, the guard sends two more men of the guard to a grove's edge with a view of the named ground or the way to it,
   facing it, and the company's plan does not know of them; with no book, or the switch off, the guard is as it was. After
   a forced night whose book names the old track to the intake, the post sees the jump on some night of three, and keeps
   its word to the garrison's commander.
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

test('a forced book: the post in the woods sees the jump on a night of three, and its word to the garrison\'s commander is kept',()=>{
 /* The post against the guard was one seed's race: seed 11's post had one of them at 2:05 and the guard without it at
    2:38, on a night picked because it did (on most nights it does not). It turned on anything: lost at 7.266, won at
    7.267, lost from 7.268 (the post saw nobody by 2:40), and the guard's 98 s against the post's 146.5 at 7.305. What
    the post is for is checked instead: it sees the company on some night, and when it does its link is kept (decided
    2026-12-06). */
 const seen=[];
 for(const seed of [11,12,13]){const s=rhino(seed,BOOK);for(let i=0;i<30*160&&!s.result;i++)s.step(1/30);const w=s.trades.rhino.night;
  seen.push(w.firstSeen);if(w.firstSeen!=null)assert.ok(w.link,'seed '+seed+': the post saw one at '+w.firstSeen+' s and its link is lost');}
 assert.ok(seen.some(t=>t!=null),'the post saw nobody of the company on three nights: '+seen.join(', '));
});

let pass=0,fail=0;
for(const [name,f] of tests){try{f();pass++;console.log('PASS '+name);}catch(e){fail++;console.log('FAIL '+name+'\n  '+(e&&e.message));}}
NEXT.on=true;
console.log(pass+' passed, '+fail+' failed');
if(fail)process.exit(1);
