/* The morning 7.9.4: shapes and directions. NIGHTWATCH's pump man is due back when his round should have ended, carries
   no set and walks one round; what the guard learns of the team goes in its book at the guard's own error (a soldier's
   count as he saw it, a frightened civilian's sharpened and passed on as a range, the place the post would name); left
   tied, he is not forgotten: the night runs on, the result waits for the morning, the post's search walks his round and
   finds him, and the team's verdict is the one it had at the boat. With the switch off, none of it.
   node tests/test-morning-794.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation,MORN=S.morningModel,K=S.tradesMissions.watch.keeper;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const watch=(seed,trade,on)=>{MORN.on=on!==false;S.settings=JSON.parse(JSON.stringify(S.tradesSettings({mission:'watch',trade:trade||'seal',seed})));const s=new S(seed);s.setAutoplay(true);return s;};
/* the experiment: the hide put on his track before the team goes in (the trades' leaders keep theirs off it) */
const onTrack=s=>{const W=s.trades.watch,h={x:1925,y:525},face=Math.atan2(620-h.y,1600-h.x),o=[[0,0],[-2.2,-1.6],[-2.2,1.6],[-4,0]];
 W.hide={...h};W.spots=o.map(([f,q])=>s.standable({x:h.x+Math.cos(face)*f-Math.sin(face)*q,y:h.y+Math.sin(face)*f+Math.cos(face)*q}));};

test('on, the pump man is due back after his round, has no set and the book opens; off, as before',()=>{
 const s=watch(11),W=s.trades.watch,k=s.units.find(u=>u.tradeCivilian);
 let len=0;const pts=[K.from,...K.path];for(let i=1;i<pts.length;i++)len+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);
 assert.ok(W.keeper.due>K.at+2*len/1.25+K.stay,'expected back after his round would bring him home: '+Math.round(W.keeper.due)+' s');
 assert.ok(K.at+K.due<K.at+len/1.25,'(the old figure missed him before he reached the intake)');
 assert.equal(k.radioBattery,0,'no set of his own');
 assert.deepEqual(W.book,[],'the guard knows nothing yet');
 const o=watch(11,'seal',false),Wo=o.trades.watch;
 assert.equal(Wo.book,undefined,'off: no book');assert.equal(Wo.keeper.due,undefined,'off: the old due');
 MORN.on=true;
});

test('the clock: H-hour 01:00, first light at 05:12',()=>{
 assert.equal(S.morningClock(0),'01:00');assert.equal(S.morningClock(41*60),'01:41');
 assert.equal(S.morningClock((MORN.firstLight-MORN.hour)*3600),'05:12');
});

test('seen, the guard counts what its man saw and places it with the sight\'s error; shots give a place by ear',()=>{
 const s=watch(11),W=s.trades.watch,team=s.units.filter(u=>u.squad===W.key);
 const by=s.units.find(u=>u.tradeFoe==='patrol');by.x=team[0].x+60;by.y=team[0].y;by.seen=[team[0].id,team[1].id];
 const e=s.tradesBookSeen(by);
 assert.equal(e.n,2,'two men in his sight, counted');assert.equal(e.nTrue,4);
 assert.ok(/^the patrol: two men, /.test(e.words),e.words);
 assert.ok(e.err<20,'within a few spreads of the man he saw at 60 m: '+e.err+' m');
 team[0].shotAt=s.time;const f=s.tradesBookSeen(null);
 assert.ok(f.n==null&&/^shots from /.test(f.words),f.words);
});

test('told and held, the count is sharpened by his fear and passed on as a range; the place is the one the post would name',()=>{
 const s=watch(11),W=s.trades.watch,k0=W.keeper;
 k0.sawN=1;k0.saw={x:1840,y:540};
 const t=s.tradesBookTold('told');
 assert.ok((t.n===1&&/^a man, /.test(t.words))||(t.n===2&&/^two men, /.test(t.words)),'one seen, told as one or two: '+t.words);
 k0.heldN=4;W.boat.called=s.time;
 const h=s.tradesBookTold('found');
 assert.ok(h.n>=4&&h.nHigh===h.n+1,'four held him, told as '+h.n+' or '+h.nHigh+' (fear sharpens, never softens, at fear 1)');
 assert.ok(/ or /.test(h.words)&&/a boat/.test(h.words),h.words);
 assert.ok(h.err<150,'the named ground within 150 m of the hide: '+h.err+' m');
});

test('left tied, the night runs on and the result waits; the search finds him; the verdict is the boat\'s',()=>{
 const s=watch(11);onTrack(s);const W=s.trades.watch,k0=W.keeper;
 let at=null;
 for(let i=0;i<30*1500&&!s.result;i++){
  s.step(1/30);
  /* the experiment's one shortcut: once he is tied, the post misses him at once, so the search goes now */
  if(k0.state==='TIED'&&k0.missed==null&&k0.due>s.time+5)k0.due=s.time+5;
  if(W.boat.state==='AWAY'&&at==null)at=s.time;
 }
 assert.ok(k0.tiedAt!=null&&k0.gagAt>k0.tiedAt&&k0.freeAt>k0.tiedAt,'tied, with his own times to work loose');
 assert.ok(at!=null&&W.night!=null,'the boat left and the night ran on');
 assert.ok(s.result,'it ended: '+s.endReason);
 assert.ok(s.time>at+30,'the result waited past the boat: '+Math.round(at)+' s, then '+Math.round(s.time)+' s');
 assert.ok(/the pump man is found by the post's search/.test(s.endReason),s.endReason);
 assert.ok(s.endReason.startsWith(W.verdict.why),'the team\'s verdict is the one it had at the boat');
 assert.ok(W.book.some(e=>e.how==='found'),'what he told is in the book');
});

let pass=0,fail=0;
for(const [name,f] of tests){try{f();pass++;console.log('PASS '+name);}catch(e){fail++;console.log('FAIL '+name+'\n  '+(e&&e.message));}}
MORN.on=true;
console.log(pass+' passed, '+fail+' failed');
if(fail)process.exit(1);
