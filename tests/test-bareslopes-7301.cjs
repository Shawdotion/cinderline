/* Bare slopes 7.301: shapes and directions. A mountain is no longer strewn with boxes: what lies on one fell from its
   crags and lies where its fall ran out, hedges stop where the ground is too steep to farm, and the one cover men made
   is an old position of dry-stone sangars on a brow that sees the way up. Off, the battle is 7.300's.
   The atlas pass (-45, -427) in August, 2 km, seed 61941968, read on bare ground (the snow is laid after setup).
   node tests/test-bareslopes-7301.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(GAME+'/'+f);}
for(const f of ['atlas-time.js','atlas-place.js'])require(GAME+'/'+f);
const S=CinderSim.Simulation,M=S.mountainStonesModel,DEG=Math.PI/180;
let pass=0;const ok=(name,fn)=>{fn();pass++;console.log('ok  ',name);};
const raise=on=>{
 const rec=S.atlasPlace.record({x:-45,y:-427,land:'vir',name:'the pass'},globalThis.CinderAtlasTime.t(2026,8,18,13,30,2),{0:{army:'coalition'},1:{army:'federation'}},'shaped',{});
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'woodland',squads:3,mapSize:2000,armour:'none',
  transport:'none',fireSupport:'none',mode:'skirmish',scenario:'none',fires:'off',drones:0,atlas:rec};
 const was=M.on,snow=S.snowModel.on;M.on=on;S.snowModel.on=false;
 try{return new S(61941968);}finally{M.on=was;S.snowModel.on=snow;}
};
const after=raise(true),before=raise(false);
const fall=(s,x,y,d)=>S.groundFallAt(s,x,y,d).g;
const kind=(s,f)=>s.objects.filter(o=>o.fixture===f);

ok('the mountain\'s stones are a living switch, and off is 7.300\'s scatter',()=>{
 assert.ok(S.livingSwitches.includes('mountainStonesModel'));
 const B=kind(before,'boulder');
 assert.ok(B.length>1000&&B.every(o=>o.material==='concrete'),'the boxes everywhere: '+B.length);
 assert.equal(before.fallenRock.length,0);assert.equal(before.oldSangars.length,0);
 assert.equal(kind(before,'drystone').length,0);
});

ok('rock lies where it fell: let go from crag, at rest where the energy line meets gentle ground',()=>{
 const R=after.fallenRock,mu=Math.tan(M.rock.reach*DEG);
 assert.ok(R.length>10&&R.length<kind(before,'boulder').length/10,'blocks '+R.length);
 for(const r of R){
  assert.ok(fall(after,r.from[0],r.from[1],1)>M.rock.crag,'let go from crag');
  assert.ok(fall(after,r.x,r.y,1)<=Math.tan(M.rock.rest*DEG)+1e-9,'at rest on talus or gentler');
  assert.ok(r.drop>0&&r.drop<=mu*r.run+1,'no further than its fall pays for: drop '+r.drop.toFixed(1)+' run '+r.run);
  const o=after.objects.find(q=>q.id===r.id);
  assert.ok(o&&o.material==='stone'&&o.fixture==='boulder');
 }
 console.log('     '+R.length+' blocks, drops '+Math.min(...R.map(r=>r.drop)).toFixed(0)+'-'+Math.max(...R.map(r=>r.drop)).toFixed(0)+' m, runs up to '+Math.max(...R.map(r=>r.run))+' m');
});

ok('no hedge up a hill: hedges stop where the ground is too steep to farm',()=>{
 const steep=s=>{const H=kind(s,'hedge');return {n:H.length,share:H.filter(o=>fall(s,o.x,o.y,3)>Math.tan(30*DEG)).length/H.length};};
 const a=steep(after),b=steep(before);
 assert.ok(a.n<b.n/3,'hedges '+b.n+' -> '+a.n);
 assert.ok(a.share<.01&&b.share>.2,'on ground over 30 degrees: '+(100*b.share).toFixed(0)+'% -> '+(100*a.share).toFixed(1)+'%');
 console.log('     hedges '+b.n+' -> '+a.n+'; over 30 degrees '+(100*b.share).toFixed(0)+'% -> '+(100*a.share).toFixed(1)+'%');
});

ok('the old sangars: dry stone on a gentle brow that sees the way up, open at the back',()=>{
 const P=after.oldSangars,G=M.sangar;
 assert.ok(P.length>=1&&P.length<=G.most,'positions '+P.length);
 for(const p of P){
  assert.ok(p.seen>=G.seen*p.of,'it sees the way up');
  const [fx,fy]=p.face,R=G.room/2+G.t/2;
  for(const q of p.sangars){
   assert.ok(fall(after,q.x,q.y,2)<=Math.tan(G.steep*DEG),'built on gentle ground');
   const W=kind(after,'drystone').filter(o=>Math.abs(o.x-q.x)<3&&Math.abs(o.y-q.y)<3);
   assert.ok(W.length>=3&&W.every(o=>o.material==='stone'),'its walls in stone');
   const at=(x,y)=>W.some(o=>Math.abs(o.x-x)<=o.w/2+.05&&Math.abs(o.y-y)<=o.d/2+.05);
   assert.ok(at(q.x+fx*R,q.y+fy*R),'a wall across its face');
   assert.ok(!at(q.x-fx*R,q.y-fy*R),'open at the back');
   assert.ok(W.every(o=>o.h<=G.built*G.kept[1]+1e-9),'lower than built');
  }
 }
});

console.log(pass+' passed');
