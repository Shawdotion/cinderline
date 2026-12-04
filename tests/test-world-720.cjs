/* The world 7.20 — a square of the war's ground is a window onto the world.

   Shape and direction, not golden numbers. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
const S=CinderSim.Simulation,W=CinderWar;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
const war=W.newWar({seed:4046,size:'small',scale:'light'});for(let m=0;m<60*12;m++)W.step(war,1);
const map=W.mapOf(war);
/* a window on the world at a place, with nobody in it */
function windowAt(cx,cy,size){
 const e={id:'window',x:cx,y:cy,attacker:1,kind:'visit',place:'',minutes:0,sides:[{units:[]},{units:[]}]};
 const L=W.localeFor(war,e,{size:size||320});
 L.visit={unit:null,team:0,name:'',text:''};
 S.settings={mode:'skirmish',scenario:'none',compactLayout:'war',warLocale:L,mapSize:L.size,squads:1,timeOfDay:'day',weather:'CLEAR',lighting:'natural',biome:L.biome,environment:'barren',
  armour:'none',transport:'none',fireSupport:'none',obstacles:'none',fires:'off',trees:'seeded',power:'none',grid:'none',aftermath:false,warVisit:{unit:null,team:0,seed:war.seed}};
 return{s:new S(7),L};
}
/* open country away from the rivers, whose channels are cut below the world's own height */
const open=(()=>{for(let i=0;i<map.gw*map.gh;i++){const j=(i*7919)%(map.gw*map.gh),x=j%map.gw,y=Math.floor(j/map.gw);if(x<6||y<6||x>map.gw-8||y>map.gh-8)continue;
 let ok=true;for(let dy=-3;dy<=4&&ok;dy++)for(let dx=-3;dx<=4;dx++)if(map.cover[j+dy*map.gw+dx]!==W.COVER.FIELD){ok=false;break;}
 if(ok)return{x:x*map.cell+50,y:y*map.cell+50};}return null;})();
assert(open,'no open country on this map');

test('Two windows that overlap have the same ground at the same place of the world, and it is the world\'s own height',()=>{
 const A=windowAt(open.x,open.y),B=windowAt(open.x+100,open.y+40);
 assert(A.L.datum!=null&&B.L.datum!=null,'a window does not carry its datum');
 assert.equal(A.L.x0,Math.round(A.L.x0));
 let worst=0,off=0,k=0;
 for(let wy=B.L.y0+10;wy<=A.L.y0+310;wy+=7)for(let wx=B.L.x0+10;wx<=A.L.x0+310;wx+=7){
  const ha=A.s.heightAt(wx-A.L.x0,wy-A.L.y0)+A.L.datum,hb=B.s.heightAt(wx-B.L.x0,wy-B.L.y0)+B.L.datum;
  worst=Math.max(worst,Math.abs(ha-hb));off=Math.max(off,Math.abs(ha-map.hAt(wx,wy)));k++;
 }
 assert(k>500,'the windows hardly overlap');
 assert(worst<.02,'the same place is '+worst.toFixed(3)+' m higher through one window than the other');
 assert(off<.5,'the ground is '+off.toFixed(2)+' m off the world\'s height');
});

test('The ground does not fall away at a window\'s edge: its corner is at the world\'s height too',()=>{
 const A=windowAt(open.x,open.y);
 for(const [x,y] of [[2,2],[318,2],[2,318],[318,318],[160,1]]){
  const d=Math.abs(A.s.heightAt(x,y)+A.L.datum-map.hAt(A.L.x0+x,A.L.y0+y));
  assert(d<.5,'at ('+x+', '+y+') the ground is '+d.toFixed(2)+' m off the world\'s height');
 }
});

/* what stands in both of two overlapping windows, away from their edges: how many of the first's are in the second's,
   at the same place of the world */
function shared(A,B,list,tol,same){
 const x0=Math.max(A.L.x0,B.L.x0)+24,y0=Math.max(A.L.y0,B.L.y0)+24,x1=Math.min(A.L.x0,B.L.x0)+296,y1=Math.min(A.L.y0,B.L.y0)+296;
 const a=list(A.s).filter(o=>{const wx=o.x+A.L.x0,wy=o.y+A.L.y0;return wx>=x0&&wx<=x1&&wy>=y0&&wy<=y1;}),b=list(B.s);
 let hit=0;for(const o of a){const wx=o.x+A.L.x0,wy=o.y+A.L.y0;if(b.some(p=>Math.abs(p.x+B.L.x0-wx)<tol&&Math.abs(p.y+B.L.y0-wy)<tol&&same(o,p)))hit++;}
 return{n:a.length,hit};
}
const cellWhere=k=>{for(let i=0;i<map.gw*map.gh;i++){const j=(i*7919)%(map.gw*map.gh),x=j%map.gw,y=Math.floor(j/map.gw);if(x<6||y<6||x>map.gw-8||y>map.gh-8)continue;if(k(j))return{x:x*map.cell+50,y:y*map.cell+50};}return null;};

test('A wood is the same wood through two windows: every tree and every bush in the same place',()=>{
 const at=cellWhere(j=>map.cover[j]===W.COVER.FOREST&&map.cover[j+1]===W.COVER.FOREST);
 assert(at,'no wood on this map');
 const A=windowAt(at.x,at.y),B=windowAt(at.x+100,at.y+40);
 const trees=shared(A,B,s=>s.trees.filter(t=>!t.felled),.05,(o,p)=>o.kind===p.kind&&o.h===p.h&&o.d===p.d);
 assert(trees.n>300,'hardly a wood: '+trees.n+' trees');
 assert(trees.hit>=trees.n*.995,'only '+trees.hit+' of '+trees.n+' trees are the same through both windows');
 const bushes=shared(A,B,s=>s.foliage.filter(f=>f.bush&&!f.gone),.05,(o,p)=>Math.abs(o.r-p.r)<1e-9);
 assert(bushes.hit>=bushes.n*.995,'only '+bushes.hit+' of '+bushes.n+' bushes are the same');
});

test('Farmland is the same farmland: its hedges or belts, its banks and its crops',()=>{
 const at=cellWhere(j=>map.cover[j]===W.COVER.FARM&&map.cover[j+1]===W.COVER.FARM&&map.cover[j+map.gw]===W.COVER.FARM);
 assert(at,'no farmland on this map');
 const A=windowAt(at.x,at.y),B=windowAt(at.x+100,at.y+40);
 const things=shared(A,B,s=>s.objects.filter(o=>o&&!o.removed),.05,(o,p)=>o.material===p.material&&Math.abs(o.w-p.w)<.01&&Math.abs(o.h-p.h)<.01);
 assert(things.n>20,'nothing stands on this farmland: '+things.n);
 assert(things.hit>=things.n*.995,'only '+things.hit+' of '+things.n+' things are the same through both windows');
 const leaves=shared(A,B,s=>s.foliage.filter(f=>f.bush&&!f.gone),.05,(o,p)=>Math.abs(o.r-p.r)<1e-9);
 assert(leaves.hit>=leaves.n*.995,'only '+leaves.hit+' of '+leaves.n+' bushes and stalks are the same');
});

test('A town\'s houses are the town\'s: the same houses through two windows',()=>{
 const t=map.towns.slice().sort((a,b)=>b.radius-a.radius)[0];
 const hs=[];for(const c of [[0,0],[120,0],[0,120],[-120,60]]){const A=windowAt(t.x+c[0],t.y+c[1]);for(const h of A.L.houses)hs.push({x:h.x+A.L.x0,y:h.y+A.L.y0,w:h.w,d:h.d,door:h.door});
  /* (The country at scale) a town laid out as a place: its buildings are its lots, each planned from its own seed */
  for(const h of A.L.lots||[])hs.push({x:(h.x0+h.x1)/2+A.L.x0,y:(h.y0+h.y1)/2+A.L.y0,w:h.x1-h.x0,d:h.y1-h.y0,door:h.front+':'+h.kind+':'+h.seed});}
 assert(hs.length>=2,'the town has no houses in four windows on it');
 /* the same house seen twice is the same house; two different houses never overlap */
 for(const a of hs)for(const b of hs){if(a===b)continue;const same=a.x===b.x&&a.y===b.y;
  if(same)assert(a.w===b.w&&a.d===b.d&&a.door===b.door,'one house is two different houses');
  else assert(!(Math.abs(a.x-b.x)<(a.w+b.w)/2&&Math.abs(a.y-b.y)<(a.d+b.d)/2),'two houses of the town stand in each other');}
});

test('Switched off, a window is laid from its own corner as it was',()=>{
 W.worldModel.on=false;
 try{const A=windowAt(open.x,open.y);assert.equal(A.L.datum,undefined);assert(A.L.relief.every(r=>r.r===42&&!r.world),'the old lattice is not the old lattice');}
 finally{W.worldModel.on=true;}
});

test('A unit visited is still on its ground, every man by name',()=>{
 const u=war.units.find(x=>x.team===0&&!x.engaged&&W.fit(war,x)>3);
 S.settings=W.visitSettings(war,u);
 const s=new S(7);
 const men=s.units.filter(m=>m.alive&&!m.editorRemoved);
 assert(men.length>=3,'nobody is there');
 assert(s.warLink.length===men.length,'a man there is not one of the war\'s');
 for(let i=0;i<60;i++)s.step(1/30);
 assert(men.every(m=>Number.isFinite(m.x)&&Number.isFinite(s.heightAt(m.x,m.y))),'a man is nowhere');
});

test('You walk out of one window into the next: you are where you were, on the same ground among the same trees, and the clock of the war has run',()=>{
 const Y=W.walkStart(war);W.walking=war;
 const from={x:Y.x,y:Y.y},t0=war.time,ux=map.w/2>Y.x?1:-1;
 S.settings=W.walkSettings(war);
 let s=new S(11),K=s.worldWalk,u=s.unitById(K.you),swaps=0;
 assert(u&&u.you&&u.alive,'you are not there');
 const near=()=>new Set(s.trees.filter(t=>Math.hypot(t.x-u.x,t.y-u.y)<50).map(t=>(t.x+K.x0).toFixed(1)+','+(t.y+K.y0).toFixed(1)+','+t.kind));
 for(let i=0;i<30*600&&swaps<2;i++){
  if(i%30===0){u.path=[{x:Math.max(4,Math.min(K.size-4,u.x+ux*40)),y:u.y}];u.pace='walk';}
  s.step(1/30);
  if(!K.shift)continue;
  const b={x:K.wx,y:K.wy,h:s.heightAt(u.x,u.y)+K.datum,trees:near()};
  S.settings=W.walkShift(war,s);s=new S(11);K=s.worldWalk;u=s.unitById(K.you);swaps++;
  assert(Math.hypot(K.wx-b.x,K.wy-b.y)<.9,'the new window put you '+Math.hypot(K.wx-b.x,K.wy-b.y).toFixed(2)+' m from where you stood');
  assert(Math.abs(s.heightAt(u.x,u.y)+K.datum-b.h)<.3,'the ground under you moved '+(s.heightAt(u.x,u.y)+K.datum-b.h).toFixed(2)+' m');
  const a2=near();let same=0;for(const k of b.trees)if(a2.has(k))same++;
  assert(same>=b.trees.size*.95,'only '+same+' of the '+b.trees.size+' trees round you are still there');
  assert(Math.abs(u.x-K.size/2)<3&&Math.abs(u.y-K.size/2)<3||K.x0===0||K.y0===0||K.x0===map.w-K.size||K.y0===map.h-K.size,'the new window is not centred on you');
 }
 assert(swaps>=2,'the window never moved ('+Math.hypot(K.wx-from.x,K.wy-from.y).toFixed(0)+' m walked)');
 assert(Math.hypot(war.you.x-from.x,war.you.y-from.y)>200,'the war does not know you have walked');
 assert(war.time-t0>=2,'the war stood still while you walked');
 W.walking=null;
});

console.log(n+' checks passed');
