/* Live wires 7.305: shapes and directions. A primary conductor hanging from its pole is a touch, and what a man takes
   from it is his body's and his boots' (dry, his legs lock and he falls clear; wet, his soles flash); a 400 V bundle cut
   by a burst blows its fuse near its transformer and lies live far from it; a line arcing on the ground lights the men
   round it; a seed lays one network whatever the grid's condition; a fight of the war's is wired for its own places.
   node tests/test-livewires-7305.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const battle=(size,seed,extra)=>{S.settings={aiProfile:'tactical',timeOfDay:'night',weather:'CLEAR',lighting:'natural',environment:'summer',squads:2,mapSize:size,
 armour:'none',transport:'none',fireSupport:'none',mode:'skirmish',scenario:'none',fires:'off',drones:0,...(extra||{})};const s=new S(seed);s.onSound=()=>{};s.step(1/20);return s;};
const median=a=>{const b=a.slice().sort((x,y)=>x-y);return b[b.length>>1];};
/* a primary span between two poles, fed, long enough to hang a wire from */
const mvSpan=s=>{const N=s.power.nodes;return s.power.spans.filter(q=>{const a=N[q.a],b=N[q.b];return q.c==='mv'&&!q.underground&&!q.down&&a&&b&&a.kind==='pole'&&b.kind==='pole'&&a.mvLive&&Math.hypot(b.x-a.x,b.y-a.y)>30;});};

test('a 400 V bundle cut by a burst: its fuse clears the arc near its transformer, and far out the cut lies live',()=>{
 const s=battle(1000,6),P=s.power,N=P.nodes,rows=[];
 for(const sp of P.spans){if(sp.c!=='lv'||sp.underground||!N[sp.a]||!N[sp.a].lvLive)continue;const c=s.gridLvCut(sp,.5,'test');if(c.live)rows.push(c);}
 const blow=rows.filter(c=>c.blows),lie=rows.filter(c=>!c.blows);
 assert.ok(blow.length>=10&&lie.length>=10,'blown '+blow.length+', live '+lie.length);
 assert.ok(median(blow.map(c=>c.d))<median(lie.map(c=>c.d)),'the blown are no nearer their transformer: '+median(blow.map(c=>c.d))+' m against '+median(lie.map(c=>c.d))+' m');
 for(const c of rows)assert.equal(c.blows,c.tm<=S.gridDown.lv.tArc,'a fuse blown past the arc\'s time, or held inside it');
 /* the arc's current falls as the bundle's loop lengthens */
 const near=rows.filter(c=>c.d<60),far=rows.filter(c=>c.d>200);
 if(near.length&&far.length)assert.ok(median(near.map(c=>c.Ia))>2*median(far.map(c=>c.Ia)),'the arc draws as much far out as near');
 assert.ok(rows.every(c=>c.Ia<c.Ib),'the arc takes no voltage of its own');
});

test('a wire hanging from its pole: dry boots hold and his legs lock; wet, his soles flash',()=>{
 const s=battle(1000,6),P=s.power,N=P.nodes,D=S.gridDown;
 const sp=mvSpan(s)[0],W=s.gridWires(sp),gA=s.heightAt(W.ends[0],W.ends[1]);
 const r=s.gridLineDown(sp,(W.ends[2]-gA-1.1)/W.L,'test');      // cut so the fed end hangs 1.1 m off the ground
 N[sp.b].cut=true;P.dirty=true;
 for(let i=0;i<6;i++)s.step(1/20);
 const hang=r.pieces.filter(p=>p.from==='a'&&p.dangle);
 assert.ok(hang.length>=1,'nothing hangs from the fed pole');
 const p=hang.find(q=>q.k===0)||hang[0],g=s.heightAt(p.sx,p.sy);
 assert.ok(p.live,'the hanging wire is dead');
 assert.ok(p.ez-g>.3&&p.ez-g<3,'its tip is not at a man\'s height: '+(p.ez-g).toFixed(2)+' m');
 const u=s.units.find(q=>q.alive);u.x=p.bx+.12;u.y=p.by;u.posture='stand';u.path=[];s.faceNow(u,Math.PI);u.sweat=0;
 const T=s.gridTouchOf(u,p);assert.ok(T&&T.regions.length>=1,'a man standing at the wire does not touch it');
 const dry=s.mainsTouch(u,T.regions,D.vPh);
 assert.ok(!dry.flashed&&dry.I>.005&&dry.I<.1,'dry: '+dry.I.toFixed(4)+' A, flashed '+dry.flashed);
 u.sweat=1;const wet=s.mainsTouch(u,T.regions,D.vPh);
 assert.ok(wet.flashed&&wet.I>1,'wet: '+wet.I.toFixed(3)+' A, flashed '+wet.flashed);
 /* the same law at a 230 V bundle: a hand, dry and wet */
 u.sweat=0;const h0=s.mainsTouch(u,'arms',230);u.sweat=1;const h1=s.mainsTouch(u,'arms',230);
 assert.ok(h0.I<.005&&h1.I>h0.I*20,'230 V by hand: dry '+h0.I.toFixed(4)+' A, wet '+h1.I.toFixed(4)+' A');
});

test('a line arcing on the ground lights the men round it, and less the further they are',()=>{
 const s=battle(1000,6),P=s.power,amb=s.ambientLux();
 let piece=null;
 for(const q of mvSpan(s)){const a=P.nodes[q.a],b=P.nodes[q.b];
  s.blast({x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:0,blastScale:.3,owner:-1});
  piece=q.down&&!q.downSeen&&q.down.map(i=>P.fallen[i]).find(f=>f.from==='a'&&!f.dangle&&f.Ifault>.5);if(piece)break;}
 assert.ok(piece,'no line came down live and drawing enough to arc');
 let lux=null;
 for(let i=0;i<30*20&&!lux;i++){s.step(1/30);
  if(piece.arcAt!=null&&s.time-piece.arcAt<1/60)lux=[5,20].map(d=>s.strokeLux({x:piece.arcX,y:piece.arcY+d,z:(s.heightAt(piece.arcX,piece.arcY+d)||0)+1.65}));}
 assert.ok(lux,'it never arced in twenty seconds');
 assert.ok(lux[0]>10*amb,'5 m from the arc: '+lux[0].toFixed(2)+' lux against the night\'s '+amb.toFixed(3));
 assert.ok(lux[1]<lux[0]/4,'20 m from it as bright as 5 m: '+lux[1].toFixed(2)+' against '+lux[0].toFixed(2));
});

test('a seed lays one network, whatever its grid\'s condition',()=>{
 const key=s=>s.power.spans.length+' '+s.power.nodes.filter(n=>n.kind==='pole').map(n=>n.x.toFixed(1)+','+n.y.toFixed(1)).join(' ');
 const a=battle(300,4242),b=battle(300,4242,{grid:'intact'}),c=battle(300,4242,{grid:'down'});
 assert.equal(key(b),key(a),'named intact, another network');
 assert.equal(key(c),key(a),'named down, another network');
 assert.equal(b.power.condition,'intact');
});

test('a fight of the war\'s is wired for the places in its window',()=>{
 const s=battle(300,4242),was=S.settings,lots=(kind,n,ruined)=>Array.from({length:n},(_,i)=>({town:kind,ruined:i<ruined}));
 assert.deepEqual(S.placesOfLocale({lots:[...lots('town',6,2),...lots('village',4,0)]}).map(p=>[p.kind,p.buildings,p.ruined]),[['town',6,2],['village',4,0]]);
 const old=s.compactLayout;s.compactLayout='war';
 try{
  S.settings={...was,power:'none',grid:'none',warLocale:{lots:lots('city',10,0)}};
  assert.equal(s.powerSettings(()=>.1).density,3,'a city\'s window not lit as a city\'s');
  S.settings={...was,power:'none',grid:'none',warLocale:{lots:[]}};
  assert.equal(s.powerSettings(()=>.1).density,0,'a window with no houses wired');
 }finally{s.compactLayout=old;S.settings=was;}
});

let pass=0,fail=0;
for(const [n,f] of tests){try{f();console.log('PASS '+n);pass++;}catch(e){console.log('FAIL '+n+'\n  '+(e&&e.message||e));fail++;}}
console.log(pass+' passed, '+fail+' failed');
if(fail)process.exit(1);
