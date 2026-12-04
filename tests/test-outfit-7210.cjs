/* His outfit 7.210 (src/outfit-ui.ts, the panel; src/outfit.ts the record it reads): shapes, headless.
   node tests/test-outfit-7210.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/';
const html=fs.readFileSync(base+'index.html','utf8'),order=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of order){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;
let n=0;const test=(name,f)=>{f();console.log('PASS '+name);n++;};
S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',squads:4,scenario:'none',
 compactLayout:'',mapSize:180,armour:'none',transport:'none',fireSupport:'none',fires:'off',trees:'none',factions:['coalition','baseline']};
const sim=new S(11);sim.setAutoplay&&sim.setAutoplay(false);sim.step(1/30);
const u=sim.units.find(v=>v.team===0&&v.alive&&!v.vehicle&&v.weapon==='RIFLE');

test('The panel is a page file, after the record it reads and the panels\' registry, and is one of the PANELS menu\'s',()=>{
 const at=f=>order.indexOf(f);
 assert(at('outfit-ui.js')>at('portraits.js')&&at('outfit-ui.js')>at('outfit.js')&&at('outfit-ui.js')>at('panels.js'));
 const src=fs.readFileSync(base+'outfit-ui.js','utf8');
 assert(/CinderPanels\.register\(\{id:'outfitPanel'/.test(src)&&/onKey/.test(src),'registered, and Tab in his eyes');
});

test('A magazine more than his pouches hold is in his pack with it on, in his pocket with it off',()=>{
 assert(u.magazines.length>6,'seven magazines');
 const inPack=S.outfitOf(u,sim).items.find(i=>i.kind==='mag'&&i.n===u.magazines.length-6&&i.what!=='magazines');
 assert.equal(inPack.place,'pack');
 u.teamKit={pack:false};
 try{const it=S.outfitOf(u,sim).items.find(i=>i.kind==='mag'&&/pocket/.test(i.what));assert(it&&it.place==='worn','in his pocket');}
 finally{u.teamKit=undefined;}
});

test('The figure has a place for every thing it draws on him (the drawing\'s own places, on the standard man)',()=>{
 for(const pack of [true,false]){
  const G=S.outfitStd(pack);let k=0;
  for(const it of S.kitOf(u)){
   if(it.state==='hand'||/^hand|^grip|^hang|^back$|^holster|^tubeBack/.test(it.site||''))continue;
   const kk=it.site==='handset'?'handset':it.kind==='mag'&&it.site==='pouchBelt'?'pmag':it.kind;
   assert(S.outfitAt(G,it.site,kk,it.slot|0),it.kind+' at '+it.site+' has a place');k++;
  }
  assert(k>=10,'things on him: '+k);
 }
});
console.log(n+' passed');
