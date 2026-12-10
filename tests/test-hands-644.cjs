/* Hands 6.4.4: men against men (melee M1b; UPDATE-HANDS-644.md). Shapes and directions, robust to dice; seconds.
   - off, nothing of it happens (no read, no parry, no bind, no step), and the duel is its own old self
   - expert swordsmen turn blows aside and bind, and act in the bind
   - the spread: the share of blows that land falls from the man who never fought to the expert
   - a guard is a place: trained boxers' guards take punches the untrained man's low hands do not
   - a bare arm in a blade's way is cut (the defence wound, from the geometry)
   - a blow that lands stops where it met him
   - the same seed fights the same fight
   node tests/test-hands-644.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/',html=fs.readFileSync(base+'index.html','utf8');
for(const f of [...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1])){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,P=S.prototype;
/* (Breaking trail 7.82) the duel yard takes its own biome, and on some seeds it is winter: since Snow 7.77 its mat lies under
   the district's 25 cm of snow, and the fighters now wade it (trail.ts), which takes seed 3's bind away. These are the
   fighters' hands on the ground they were written for; the walk in snow is test-trail's. */
if(S.trailModel)S.trailModel.on=false;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const F=(side,body,skill,weapon,nerve)=>({side,body,skill,weapon,nerve});
const nerve={untrained:'shaky',brawler:'steady',trained:'steady',expert:'cold'};
function duel(a,b,seed,secs,arena){
 S.settings={mode:'skirmish',scenario:'duel',duelArms:'yard',duelYard:{slow:1,arena:arena||'mat',a,b},mapSize:120,environment:'summer',timeOfDay:'day'};
 const s=new S(seed);s.setAutoplay(true);for(let i=0;i<(secs||40)*30&&!s.result;i++)s.step(1/30);return s;
}
const mirror=(sk,w,seed,secs)=>duel(F('army','average',sk,w,nerve[sk]),F('army','average',sk,w,nerve[sk]),seed,secs);
const ev=s=>s.meleeLog?s.meleeLog.events:[];
const contacts=s=>ev(s).filter(e=>e.kind==='contact');

test('Off, nothing of it happens, and the duel is its own old self',()=>{
 S.meleeMenModel.on=false;
 try{
  const s=mirror('expert','katana',2,20),E=ev(s);
  assert.equal(E.filter(e=>e.kind==='bind'||e.out==='parried'||e.tech==='parry'||e.tech==='back'||e.tech==='aside').length,0,'off, yet it read, parried, bound or stepped');
  assert(contacts(s).length>0,'a fight happened');
 }finally{S.meleeMenModel.on=true;}
});

test('Expert swordsmen turn blows aside, bind, and act in the bind',()=>{
 let parried=0,binds=0,acts=0;
 /* (Right-handed 7.234) twenty seeds, not five. The fights here drift to the south of the pit in most seeds (fifteen of twenty:
    where the men step and circle is chosen in the world, not by their hands), and five seeds' 3 parries, 1 bind and 1 act
    had been left-handers' with that drift; right-handers on the same steps meet it with their blades on the other side, and
    five seeds gave 1, 0, 0. Over twenty: 18, 4, 4 for the mirrored men, 9, 3, 3 for these. The mechanism is what is tested */
 for(let seed=1;seed<=20;seed++){const E=ev(mirror('expert','katana',seed,20));parried+=E.filter(e=>e.kind==='contact'&&e.out==='parried').length;
  binds+=E.filter(e=>e.kind==='bind'&&e.out==='bound').length;acts+=E.filter(e=>e.kind==='bind'&&e.tech&&e.out!=='bound').length;}
 assert(parried>=3,'blows turned aside: '+parried);assert(binds>=1,'binds: '+binds);assert(acts>=1,'acts in a bind: '+acts);
});

test('The spread: the share of blows that land falls from the man who never fought to the expert',()=>{
 const share=sk=>{let n=0,l=0;for(const seed of [1,2,3]){const C=contacts(mirror(sk,'etool',seed,30));n+=C.length;l+=C.filter(e=>e.out!=='miss'&&e.out!=='parried').length;}return l/Math.max(1,n);};
 const u=share('untrained'),x=share('expert');
 assert(u>x+.12,'landed: never fought '+u.toFixed(2)+', expert '+x.toFixed(2));
});

test('A guard is a place: trained boxers take punches on it, the untrained man\'s low hands do not',()=>{
 /* (From life 7.336) eight seeds, not two: standing at their true reach, the boxers' punches land with their full run and
    a fight ends sooner (two seeds gave 24 contacts, not 82), and two seeds' share was luck; over eight the trained men
    take 0.27 of the blows on the guard, as they took 0.25 before (and the untrained 0.05) */
 const blocked=sk=>{let n=0,b=0;for(const seed of [1,2,3,4,5,6,7,8]){const C=contacts(mirror(sk,'fist',seed,15));n+=C.length;b+=C.filter(e=>e.out==='parried').length;}return b/Math.max(1,n);};
 const u=blocked('untrained'),t=blocked('trained');
 assert(t>u+.2,'blocked: never fought '+u.toFixed(2)+', trained '+t.toFixed(2));
});

test('A bare arm in a blade\'s way is cut: the defence wound, from the geometry',()=>{
 let fore=0;
 /* (Raise 7.124) twelve seeds, not four: with a trunk that gathers speed and brakes (senses.js) fewer knife blows are thrown
    in a seed, and four seeds' two forearms was luck; over forty seeds the share of landed blows on a forearm or the hand is
    0.26 on 7.72 and 0.19 now (30 of 117, 19 of 99), within a standard error */
 for(const seed of [1,2,3,4,5,6,7,8,9,10,11,12]){const s=duel(F('civilian','average','brawler','kitchenknife','steady'),F('army','average','trained','fist','steady'),seed,30);
  fore+=contacts(s).filter(e=>e.a===0&&(e.part==='forearm'||e.part==='hand')&&e.out!=='miss').length;}
 assert(fore>=2,'knife blows on the forearm or the hand: '+fore);
});

test('A blow that lands stops where it met him',()=>{
 let seen=0;const base0=P.bodyStop;
 P.bodyStop=function(u,t,until){const r=base0.apply(this,arguments);const g=u._bp&&u._bp.segs&&u._bp.segs[u._bp.segs.length-1];if(g&&g.ph==='hold'&&Math.abs(g.t0-t)<1e-6&&until>t)seen++;return r;};
 try{mirror('trained','etool',1,15);}finally{P.bodyStop=base0;}
 assert(seen>=2,'blows held where they met: '+seen);
});

test('The same seed fights the same fight',()=>{
 const k=s=>contacts(s).map(e=>e.t.toFixed(4)+':'+e.F+':'+e.out).join(' ')+'|'+ev(s).filter(e=>e.kind==='bind').length;
 const a=k(mirror('expert','katana',3,12)),b=k(mirror('expert','katana',3,12));
 assert(a.length>3);assert.equal(a,b);
});

let ok=0;const t0=Date.now();
for(const [n,f] of tests){try{f();ok++;console.log('ok  ',n);}catch(e){console.log('FAIL',n,'\n     ',e.message);}}
console.log(ok+' of '+tests.length+' passed in '+((Date.now()-t0)/1000).toFixed(1)+' s');
process.exitCode=ok===tests.length?0:1;
