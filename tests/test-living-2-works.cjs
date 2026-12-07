/* Stage 2, W1 — the works under the ground (STAGE2-PLAN §5.2, §10): the ground tiles, the route grids kept by tile,
   the walk raster, light that scales and the indexed `indoors`. Every one is a speed-up (S.living2ExactSwitches:
   groundTilesModel, powerScaleModel, indoorsIndexModel), so what is checked is that each gives what it replaces, to
   the bit, and then that it is cheaper:
   - light: on a 480 m town at night a battle whose light is baked by tiles where it is read reads, at 500 points,
     what a battle baked whole reads, after each of twenty rounds of structures knocked down, moved, lowered and
     added, lamps broken, rooms put out, lights moved and a transformer lost; at the end every cell of the lux and the
     level and every lit light's patch are the whole bake's; a third battle keeps the whole arrays beside the tiles
     and stops on the first cell read that differs (S.powerScaleModel.check), and the regional re-bake's own check
     (S.lightFastModel.check) runs throughout;
   - the network is joined into the same tree, pole for pole, and a transformer lost darkens the lights it fed and
     nothing else;
   - night setup on a 1 km window: a band under 0.6 s, and well under the whole bake in the same process; memory said;
   - route grids: after random edits on a 360 m town, 2,000 random questions of the cover (four clearances, steps
     too) and twenty route searches answer as on a battle that keeps nothing, and as the cover test does; a kept
     answer is asked of the cover as well every time (S.groundTilesModel.check); while a rebuild is waiting nothing
     kept is used;
   - the walk raster is the cover test at every cell centre on three maps, after edits, and kept in a view it is
     handed;
   - indoors: the index is the scan at 10,000 points, on the edges of buildings and off the map;
   - the tiles' versions go up where something changed and nowhere else;
   - battles: a night town and a siege are the same battle with the three switches on (with every check) and off.
   About a minute and a half. node tests/test-living-2-works.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),crypto=require('node:crypto');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
const S=CinderSim.Simulation,P=S.prototype;
const W1=['groundTilesModel','indoorsIndexModel','powerScaleModel'];
const tac={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:0,factions:['coalition','federation']};
const town=(size,squads)=>({...tac,timeOfDay:'night',environment:'urban',mode:'skirmish',scenario:'none',districtStyle:'WALLED DISTRICT',mapSize:size,
 squads,armour:'none',transport:'none',fireSupport:'none',power:2,grid:'intact'});
const MAPS={
 town360:town(360,4),town480:town(480,4),km1:town(1000,4),
 night240:{...tac,timeOfDay:'night',environment:'urban',mode:'skirmish',mapSize:240,squads:6,armour:'auto',transport:'seeded',fireSupport:'mortars'},
 survival:{mode:'survival',mapSize:180,environment:'winter'},
 landing:{...tac,environment:'barren',mode:'skirmish',scenario:'landing',compactLayout:'beach',mapSize:240,armour:'none',transport:'none',
  fireSupport:'mortars',squads:6,landingScale:'company',landingPrep:{}}
};
/* The three switches as given, for the length of f. */
function under(on,f){const was=W1.map(n=>S[n].on);for(const n of W1)S[n].on=on;try{return f();}finally{W1.forEach((n,i)=>S[n].on=was[i]);}}
function make(name,seed,on){return under(on,()=>{S.settings=JSON.parse(JSON.stringify(MAPS[name]));const s=new S(seed);s.setAutoplay(true);return s;});}
function lcg(seed){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
const bits=a=>Array.from(new Uint32Array(a.buffer.slice(a.byteOffset,a.byteOffset+a.byteLength)));
const digest=s=>{const h=crypto.createHash('sha1');for(const u of s.units)h.update([u.id,u.x,u.y,u.hp,u.alive,u.posture,u.intent].join(';'));for(const o of s.objects)h.update(String(o.hp));h.update(String(s.projectiles.length));return h.digest('hex');};
const ms=f=>{const t=process.hrtime.bigint();f();return Number(process.hrtime.bigint()-t)/1e6;};
let n=0;const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}

test('Switches: the three speed-ups are listed with the exact ones, and on',()=>{
 for(const k of W1){assert(S.living2ExactSwitches.includes(k),k+' is an exact switch');assert(S.livingSwitches.includes(k));assert.equal(S[k].on,true,k+' is on');}
 assert.equal(S.groundTilesModel.size,64,'64 m tiles');
});

test('Light: baked by tiles where it is read, it is the whole bake to the bit, through twenty rounds of edits and changes',()=>{
 const L=S.lightFastModel,SC=S.powerScaleModel;
 L.check=true;
 const a=make('town480',3,true),b=make('town480',3,false),c=make('town480',3,true);
 /* The third keeps the whole arrays beside its tiles from its first step (the check is read when the light is first made). */
 const all=[[a,true,false],[b,false,false],[c,true,true]];
 const each=f=>{for(const [s,on,chk] of all){SC.check=chk;try{under(on,()=>f(s,on));}finally{SC.check=false;}}};
 try{
  for(let i=0;i<45;i++)each(s=>s.step(1/30));
  assert(a.power&&a.power.lazy&&c.power.shadow&&!b.power.lazy,'tiles in the first and third, whole in the second');
  const lit=a.power.lights.filter(l=>l.lit).length;
  assert(lit>=40,'a lit town ('+lit+' lights)');
  const R=lcg(77),W=a.map.w,H=a.map.h;
  const pts=[];for(let i=0;i<500;i++)pts.push({x:-2+R()*(W+4),y:-2+R()*(H+4)});
  const compare=round=>{
   for(const p of pts){
    const la=under(true,()=>[a.staticLux(p),a.litAbove(p)]),lb=under(false,()=>[b.staticLux(p),b.litAbove(p)]),lc=under(true,()=>[c.staticLux(p),c.litAbove(p)]);
    assert.equal(la[0],lb[0],'round '+round+': lux at ('+p.x.toFixed(1)+','+p.y.toFixed(1)+')');assert.equal(la[1],lb[1],'round '+round+': level');
    assert.equal(lc[0],lb[0]);assert.equal(lc[1],lb[1]);
   }
  };
  const filled0=a.power.mat.reduce((x,y)=>x+y,0);
  assert(filled0<a.power.mat.length,'the battle itself has read the light in some tiles only ('+filled0+' of '+a.power.mat.length+')');
  compare(-1);
  for(let round=0;round<20;round++){
   const litNow=a.power.lights.filter(l=>l.lit);
   const near=a.objects.map((o,i)=>i).filter(i=>{const o=a.objects[i];return o.hp>0&&o.h>=.25&&litNow.some(l=>Math.hypot(l.x-o.x,l.y-o.y)<15);});
   const pick=[];if(near.length)for(let k=0;k<2;k++)pick.push(near[Math.floor(R()*near.length)]);
   const mv=near.length?near[Math.floor(R()*near.length)]:-1,add={x:20+R()*(W-40),y:20+R()*(H-40)};
   const street=litNow.filter(l=>l.kind==='street'),rooms=litNow.filter(l=>l.kind==='room');
   const sl=street.length?street[Math.floor(R()*street.length)].id:-1,rl=rooms.length?rooms[Math.floor(R()*rooms.length)].id:-1;
   const poles=a.power.nodes.filter(nd=>nd.kind==='pole'&&nd.xfmr&&!nd.xfmrDead),pole=poles.length?poles[Math.floor(R()*poles.length)].id:-1;
   each(s=>{
    for(const i of pick)s.objects[i].hp=0;
    const o=mv>=0?s.objects[mv]:null;if(!o);else if(round%3===1)o.h=Math.max(.3,o.h-.8);else if(round%3===2)o.x+=.7;
    if(round===7)s.object(add.x,add.y,2,.9,1.2,'wood',60);
    s.rebuildSpatial();s.power.raster.at=-10;s.stepPower(1/30);
    const Pw=s.power;
    if(round%4===1&&sl>=0)s.breakLight(Pw.lights[sl],'test');
    if(round%4===2&&rl>=0){const l=Pw.lights[rl];l.on=false;if(l.lit){l.lit=false;s.lightChanged(l);}}
    if(round%4===3&&sl>=0){const l=Pw.lights[sl];if(l.lit)s.moveLight(l,l.x+2,l.y+1);}
    if(round===10&&pole>=0){s.killTransformer(Pw.nodes[pole],'test');s.energise();}
   });
   /* The battle goes on between some rounds: the feeder recloses, men move and read the light where they are. */
   if(round%5===0||round===10)for(let i=0;i<100;i++)each(s=>s.step(1/30));
   compare(round);
  }
  /* Every cell, every patch. */
  under(true,()=>a.fillLightTiles(0,0,W,H));
  assert(a.power.mat.every(x=>x===1),'every tile filled');
  assert.deepEqual(bits(a.power.lux),bits(b.power.lux),'the whole lux field');
  assert.deepEqual(bits(a.power.pen),bits(b.power.pen),'the whole level field');
  for(const l of a.power.lights)if(l.lit){const q=b.power.lights[l.id].patch;
   assert.deepEqual(Array.from(l.patch.idx),Array.from(q.idx),'light '+l.id+' cells');assert.deepEqual(bits(l.patch.val),bits(q.val),'light '+l.id+' values');}
  /* What the drawing reads, a tile at a time (lightPiecesIn), sums as the whole patches do. */
  const tex=(cells,each)=>{const t=new Float32Array(cells);each((l,idx,val)=>{for(let i=0;i<idx.length;i++)t[idx[i]]+=val[i]*l.colour[0];});return bits(t);};
  const cells=a.power.lw*a.power.lh;
  assert.deepEqual(tex(cells,f=>under(true,()=>a.lightPiecesIn(0,0,W,H,f))),tex(cells,f=>{for(const l of b.power.lights)if(l.lit&&l.patch)f(l,l.patch.idx,l.patch.val);}),'the drawing\'s light, tile by tile');
  console.log('  '+lit+' lit; tiles the battle had read in 45 steps: '+filled0+' of '+a.power.mat.length+'; regional re-bakes '+L.regional+'; logged applications '+SC.stats.ops+'; pieces baked '+SC.stats.pieces);
 }finally{L.check=false;SC.check=false;}
});

test('Light: the network is joined pole for pole as before, and a transformer lost darkens only the lights it fed',()=>{
 for(const [name,seed] of [['town360',2],['town480',5],['km1',3]]){
  const a=make(name,seed,true),b=make(name,seed,false);
  under(true,()=>a.step(1/30));under(false,()=>b.step(1/30));
  const net=s=>JSON.stringify([s.power.nodes.map(x=>[x.id,x.kind,x.x,x.y,x.up,!!x.xfmr,x.building]),s.power.spans,s.power.feeds,s.power.lights.map(l=>[l.id,l.kind,l.x,l.y,l.node,l.on,l.lit])]);
  assert.equal(net(a),net(b),name+': the same network');
 }
 const s=make('town480',5,true);s.step(1/30);
 /* What a transformer feeds: on the grid as built (power-grid.ts) everything down its low-voltage circuits; on the old
    layout the houses hung on its own pole. */
 const Pw=s.power,on=(nd,m)=>Pw.mvOrder?!!s.gridTxOf(m)&&s.gridTxOf(m).pole===nd.id:m.kind==='service'&&m.up===nd.id;
 const poles=Pw.nodes.filter(nd=>nd.kind==='pole'&&nd.xfmr&&Pw.nodes.some(m=>m.kind==='service'&&on(nd,m)&&Pw.lights.some(l=>l.node===m.id&&l.lit)));
 assert(poles.length,'a transformer feeding lit rooms');
 const p=poles[0],before=Pw.lights.map(l=>l.lit),feed=s.feederOf(p.id);
 const fed=l=>{const nd=Pw.nodes[l.node];return l.pole===p.id||!!nd&&on(p,nd);};
 s.killTransformer(p,'test');s.energise();
 /* At once the feeder trips at the substation (the fault on its branch): its lights go out, no other feeder's. */
 const dark0=Pw.lights.filter((l,i)=>before[i]&&!l.lit);
 assert(dark0.length>=1,'something went dark');
 for(const l of dark0)assert.equal(s.feederOf(l.node),feed,'light '+l.id+' is on another feeder');
 assert(Pw.lights.every((l,i)=>!before[i]||l.lit||s.feederOf(l.node)===feed),'every other feeder stays lit');
 /* The recloser: once it holds, only what the transformer fed stays dark (a lamp shot out or a room put out by the men
    in it aside). */
 for(let i=0;i<150;i++)s.step(1/30);
 const dark=Pw.lights.filter((l,i)=>before[i]&&!l.lit&&!l.broken&&l.on);
 assert(dark.length>=1&&dark.every(fed),'after the reclose, only the lights the transformer fed are dark ('+dark.filter(l=>!fed(l)).length+' others)');
 assert(Pw.lights.some((l,i)=>before[i]&&l.lit&&!fed(l)),'and the rest of its feeder is lit again');
});

test('Light: night setup on a 1 km window is a band under 0.6 s and a fraction of the whole bake; the first minute reads the same',()=>{
 const a=make('km1',3,true);let tA=0,tB=0;
 tA=under(true,()=>ms(()=>a.step(1/30)));
 const ma=S.powerScaleModel.bytes(a);
 const b=make('km1',3,false);
 tB=under(false,()=>ms(()=>b.step(1/30)));
 const mb0=S.powerScaleModel.bytes(b);
 for(let i=0;i<60;i++){under(true,()=>a.step(1/30));under(false,()=>b.step(1/30));}
 const ma60=S.powerScaleModel.bytes(a);
 const R=lcg(5);
 for(let i=0;i<1000;i++){const p={x:R()*a.map.w,y:R()*a.map.h};assert.equal(under(true,()=>a.litAbove(p)),under(false,()=>b.litAbove(p)),'the level at a point');}
 assert.equal(digest(a),digest(b),'the same battle');
 const mb=x=>(x/1048576).toFixed(1);
 console.log('  1 km night (WALLED DISTRICT, '+a.power.lights.filter(l=>l.lit).length+' lit of '+a.power.lights.length+'): first step '+tA.toFixed(0)+' ms by tiles, '+tB.toFixed(0)+' ms baked whole; '+
  (tA<600?'within':'OUTSIDE')+' the 0.6 s band;\n  the light holds '+mb(ma.total)+' MB by tiles at the first step (patches '+mb(ma.patches)+', heights '+mb(ma.heights)+', raster '+mb(ma.raster)+', lux '+mb(ma.lux)+'), '+mb(ma60.total)+' MB after two seconds with '+ma60.tiles+' tiles of '+a.power.mat.length+' read; '+mb(mb0.total)+' MB baked whole (patches '+mb(mb0.patches)+')');
 assert(tA<tB*.6,'setup by tiles ('+tA.toFixed(0)+' ms) well under the whole bake ('+tB.toFixed(0)+' ms)');
});

test('Route grids: kept by tile, they answer as a battle that keeps nothing and as the cover test, after random edits',()=>{
 const T=S.groundTilesModel;T.check=true;
 try{
  const a=make('town360',4,true),b=make('town360',4,false);
  for(let i=0;i<30;i++){under(true,()=>a.step(1/30));under(false,()=>b.step(1/30));}
  const R=lcg(31),W=a.map.w,H=a.map.h,k0=T.stats.kept;
  const ask=round=>{
   for(let q=0;q<2000;q++){
    const x=2+Math.floor(R()*(W-4)),y=2+Math.floor(R()*(H-4)),r=[.29,.45,.2,.3][q%4],veh=q%7===0;
    const ra=under(true,()=>a.blocked(x,y,r,veh)),rb=under(false,()=>b.blocked(x,y,r,veh));
    assert.equal(ra,rb,'round '+round+': blocked('+x+','+y+','+r+(veh?', vehicle':'')+')');
    const dx=[1,0,1,1,-1][q%5],dy=[0,1,1,-1,1][q%5];
    assert.equal(under(true,()=>a.stepBlocked(x,y,x+dx,y+dy,.29,false)),under(false,()=>b.stepBlocked(x,y,x+dx,y+dy,.29,false)),'round '+round+': a step');
   }
   const men=a.units.filter(u=>u.alive&&!u.vehicle);
   for(let q=0;q<20;q++){
    const u=men[Math.floor(R()*men.length)],g={x:5+R()*(W-10),y:5+R()*(H-10)};
    const pa=under(true,()=>a.pathTo(u,g)),pb=under(false,()=>b.pathTo(b.units[u.id],g));
    assert.deepEqual(pa,pb,'round '+round+': a route');
   }
  };
  ask(-1);
  for(let round=0;round<10;round++){
   const alive=a.objects.map((o,i)=>i).filter(i=>a.objects[i].hp>0);
   const pick=[];for(let k=0;k<3;k++)pick.push(alive[Math.floor(R()*alive.length)]);
   const mv=alive[Math.floor(R()*alive.length)],add={x:20+R()*(W-40),y:20+R()*(H-40)};
   for(const [s,on] of [[a,true],[b,false]])under(on,()=>{
    for(const i of pick)s.objects[i].hp=0;
    const o=s.objects[mv];if(round%2)o.w+=.6;else o.x+=.8;
    if(round===4)s.object(add.x,add.y,3,1,1.2,'wood',60);
    if(round===6){
     /* A change waiting for the step's rebuild: nothing kept is used meanwhile. */
     const p=s.objects[pick[0]];p.hp=40;p.x+=1.1;s._gridDue=true;
    }else s.rebuildSpatial();
   });
   ask(round);
   if(round===6)for(const [s,on] of [[a,true],[b,false]])under(on,()=>{s._gridDue=false;s.rebuildSpatial();});
  }
  const kept=T.stats.kept-k0;
  assert(kept>2000,'the kept grids answered ('+kept+')');
  console.log('  kept answers '+kept+', asked of the cover '+T.stats.asked+', each kept answer asked again by the check');
 }finally{T.check=false;}
});

test('Walk raster: the cover test at every cell centre on three maps, after edits, and kept in a view it is handed',()=>{
 const WR=S.walkRasterModel;WR.check=true;
 try{
  for(const [name,seed] of [['town360',2],['survival',3],['landing',1]]){
   const s=make(name,seed,true);for(let i=0;i<20;i++)s.step(1/30);
   const r0=s.walkRaster();
   assert.equal(r0.gw,Math.ceil(s.map.w/.5));assert.equal(r0.gh,Math.ceil(s.map.h/.5));
   let blocked=0;for(let i=0;i<r0.view.length;i++)blocked+=r0.view[i];
   assert(blocked>0&&blocked<r0.view.length/2,name+': walls, and room to walk ('+blocked+' of '+r0.view.length+')');
   /* Handed a view (the core's memory): the same cells, and kept there. */
   const view=new Uint8Array(r0.gw*r0.gh+64);
   const r1=s.walkRasterBind(view);
   assert.equal(r1.view,view);assert.deepEqual(Array.from(view.subarray(0,r0.gw*r0.gh)),Array.from(r0.view));
   const R=lcg(seed*7),p0=WR.stats.patched;
   for(let round=0;round<4;round++){
    const alive=s.objects.map((o,i)=>i).filter(i=>s.objects[i].hp>0&&(s.objects[i].z||0)<1.8);
    for(let k=0;k<3;k++)s.objects[alive[Math.floor(R()*alive.length)]].hp=0;
    const o=s.objects[alive[Math.floor(R()*alive.length)]];o.x+=.6;
    s.rebuildSpatial();
    const r=s.walkRaster();assert.equal(r.view,view,'still in the view it was handed');
    for(let i=0;i<20;i++)s.step(1/30);s.walkRaster();
   }
   assert(WR.stats.patched>p0,name+': patched where it changed');
   assert.equal(s.walkBlocked(-1,5),true,'beyond the raster is a wall');
  }
 }finally{WR.check=false;}
});

test('Indoors: the index is the scan at 10,000 points, edges and the map\'s outside included',()=>{
 const I=S.indoorsIndexModel;I.check=true;
 try{
  const s=make('town480',2,true);s.step(1/30);
  const R=lcg(9),B=s.buildings;let inside=0;
  for(let i=0;i<10000;i++){
   let p;
   if(i%5===0&&B.length){const b=B[Math.floor(R()*B.length)];const e=[-1,1][i%2];p={x:b.x+e*b.w/2,y:b.y+(R()-.5)*b.d};}
   else p={x:-20+R()*(s.map.w+40),y:-20+R()*(s.map.h+40)};
   const got=s.indoors(p);inside+=got?1:0;
   I.on=false;const want=s.indoors(p);I.on=true;
   assert.equal(got,want,'('+p.x+','+p.y+')');
  }
  assert.equal(s.indoors({x:NaN,y:3}),false);
  assert(inside>100,'points inside buildings ('+inside+')');
  s.buildings=s.buildings.filter((b,i)=>i%3);
  for(let i=0;i<2000;i++){const p={x:R()*s.map.w,y:R()*s.map.h};const got=s.indoors(p);I.on=false;const want=s.indoors(p);I.on=true;assert.equal(got,want);}
  assert(I.stats.built>=2,'made again for another list');
 }finally{I.check=false;}
});

test('Ground tiles: a version goes up where something changed and nowhere else; every tile when the record cannot follow',()=>{
 const s=make('town360',2,true);for(let i=0;i<3;i++)s.step(1/30);
 const G=s.groundTiles();assert(G.n===G.tw*G.th&&G.size===64);
 const v0=[];for(let t=0;t<G.n;t++)v0.push(s.tileVersion(t));
 const o=s.objects.find(o=>o.hp>0&&o.w<6&&o.d<6&&o.x>70&&o.y>70&&o.x<s.map.w-70&&o.y<s.map.h-70);
 o.hp=0;s.rebuildSpatial();
 const mine=new Set(s.tilesMeeting({x0:o.x-o.w/2,y0:o.y-o.d/2,x1:o.x+o.w/2,y1:o.y+o.d/2}));
 assert(mine.has(s.tileOf(o.x,o.y)));
 for(let t=0;t<G.n;t++)assert.equal(s.tileVersion(t),v0[t]+(mine.has(t)?1:0),'tile '+t);
 assert.equal(s.tileOf(-1,3),-1);assert.deepEqual(s.tileBox(0),{x0:0,y0:0,x1:64,y1:64});
 const v1=[];for(let t=0;t<G.n;t++)v1.push(s.tileVersion(t));
 s.gridVersion++;
 for(let t=0;t<G.n;t++)assert.equal(s.tileVersion(t),v1[t]+1,'a version raised elsewhere: every tile');
});

test('Battles: a night town and a siege are the same with the three switches on (and every check) and off',()=>{
 for(const [name,seed,secs] of [['night240',1,25],['survival',4,25]]){
  const out={};
  for(const way of ['on','off']){
   const on=way==='on';
   for(const k of ['groundTilesModel','indoorsIndexModel','powerScaleModel','walkRasterModel'])S[k].check=on;
   try{const s=make(name,seed,on);under(on,()=>{for(let i=0;i<secs*30&&!s.result;i++){s.step(1/30);if(on&&i%60===59)s.walkRaster();}});out[way]=digest(s);}
   finally{for(const k of ['groundTilesModel','indoorsIndexModel','powerScaleModel','walkRasterModel'])S[k].check=false;}
  }
  assert.equal(out.on,out.off,name+': the same battle');
 }
});

/* ---- W3: shared distance fields (distance-fields.js; a model, S.distanceFieldModel) ---------------------------------
   Shape, not exactness: on open ground the cost is the straight line; round a wall it is the way round, and the steps
   go down it to the seed; a wall built is in the next field asked (its tiles laid again), and one key keeps one field;
   off, there is none. A few seconds. */
function openField(seed){
 S.settings={...tac,environment:'barren',mode:'skirmish',scenario:'none',mapSize:240,squads:1,armour:'none',transport:'none',fireSupport:'none'};
 const s=new S(seed);s.objects=[];s.buildings=[];s.rebuildSpatial();return s;
}
test('Distance fields: the straight line on open ground, the way round a wall, steps that lead to the seed, kept by key, laid again by tile',()=>{
 assert(S.living2Switches.includes('distanceFieldModel'));assert.equal(S.distanceFieldModel.on,true);
 for(const [seed,cell] of [[1,2],[2,4],[3,8]]){
  const s=openField(seed),seedPt={x:40.3,y:88.1};
  const F=s.distanceField('church',[seedPt],{cell});
  for(const [x,y] of [[200,88],[120,30],[60,160],[41,90]]){
   const c=F.cost(x,y),d=Math.hypot(x-seedPt.x,y-seedPt.y);
   assert(c>=d-1e-6&&c<=d*1.09+cell,'open ground at '+cell+' m: '+c.toFixed(1)+' for '+d.toFixed(1));
  }
  assert.equal(s.distanceField('church',[{x:40.6,y:88.4}],{cell}),F,'the same key and seed cell: the same field');
  /* A wall 100 m long across the way, from y 20 to 120 at x 120: round its south end. */
  s.object(120,70,.4,100,3,'brick',400);s.rebuildSpatial();
  const G=s.distanceField('church',[seedPt],{cell});
  assert.notEqual(G,F,'made again: a tile under it changed');
  const c=G.cost(200,88),round=Math.hypot(120-40.3,120-88.1)+Math.hypot(200-120,120-88);
  assert(c>=round-cell&&c<=round*1.12+2*cell,'round the wall at '+cell+' m: '+c.toFixed(1)+' against '+round.toFixed(1));
  /* Walk the steps from the far side: the cost falls all the way, it never crosses the wall, and it gets there. */
  let p={x:200,y:88},k=0,last=G.cost(p.x,p.y);
  for(;k<400;k++){
   const q=G.step(p.x,p.y);assert(q,'a step');
   if(Math.hypot(q.x-seedPt.x,q.y-seedPt.y)<1e-9){p=q;break;}
   assert(!((p.x-120)*(q.x-120)<0&&Math.min(p.y,q.y)<120.5),'a step through the wall');
   const cq=G.cost(q.x,q.y);assert(cq<last+1e-3,'downhill');last=cq;p=q;
  }
  assert(Math.hypot(p.x-seedPt.x,p.y-seedPt.y)<1e-9,'the steps reach the seed at '+cell+' m');
  /* Bounded: beyond r it cannot be walked. */
  const B=s.distanceField('near',[seedPt],{cell,r:50});
  assert.equal(B.cost(200,88),Infinity);assert.equal(B.step(200,88),null);assert(B.cost(60,88)<25);
 }
 S.distanceFieldModel.on=false;
 try{assert.equal(openField(4).distanceField('x',[{x:10,y:10}],{cell:4}),null);}finally{S.distanceFieldModel.on=true;}
});
test('Distance fields: a 1 km town, every street within reach of the market square, and what it costs',()=>{
 const s=make('km1',3,true),W=s.map.w,H=s.map.h;
 const ms0=S.distanceFieldModel.stats.ms,b0=S.distanceFieldModel.stats.built;
 const F=s.distanceField('market',[{x:W/2,y:H/2}],{cell:4});
 let reached=0,asked=0;const r=lcg(9);
 for(let k=0;k<2000;k++){const x=r()*W,y=r()*H;if(s.walkBlocked(x,y))continue;asked++;
  const c=F.cost(x,y);if(c<Infinity){reached++;assert(c>=Math.hypot(x-W/2,y-H/2)-6,'never shorter than the straight line');}}
 assert(reached>asked*.85,'most open ground is reached ('+reached+' of '+asked+')');
 const t=ms(()=>s.distanceField('station',[{x:W/4,y:H/4}],{cell:4}));
 console.log('    1 km town at 4 m: the first field '+(S.distanceFieldModel.stats.ms-ms0).toFixed(1)+' ms (with its cells laid), the next '+t.toFixed(1)+' ms; '+reached+' of '+asked+' open points reached');
});

(async()=>{
 const t0=Date.now();
 for(const [name,f] of tests){const t=Date.now();await f();console.log('PASS '+name+' ('+((Date.now()-t)/1000).toFixed(1)+' s)');n++;}
 console.log(n+' W1 and W3 checks passed in '+((Date.now()-t0)/1000).toFixed(0)+' s');
})().catch(e=>{console.error(e);process.exit(1);});
