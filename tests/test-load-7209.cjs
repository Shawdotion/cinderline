/* The load 7.209 (src/outfit.ts S.outfitOf / S.outfitKg; src/locomotion.ts loadOf): his load is what he carries, thing by
   thing. Shapes and directions, headless. node tests/test-load-7209.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/';
const order=[...fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of order){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,OM=S.outfitModel,KG=OM.kg;
let n=0;const test=(name,f)=>{f();console.log('PASS '+name);n++;};
S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',squads:4,scenario:'none',
 compactLayout:'',mapSize:180,armour:'none',transport:'none',fireSupport:'none',fires:'off',trees:'none',factions:['coalition','baseline']};
const sim=new S(11);sim.setAutoplay&&sim.setAutoplay(false);sim.step(1/30);
const men=sim.units.filter(u=>u.team===0&&u.alive&&!u.vehicle),u=men.find(v=>v.weapon==='RIFLE');

test('His load is his outfit\'s: the record lists each thing with its mass and place, and its sum is what his legs carry',()=>{
 const o=S.outfitOf(u,sim);
 assert(o.items.length>=15,'things: '+o.items.length);
 for(const k of ['clothes','boots','carrier','helmet','belt','gun','mag','grenade','canteen','pack'])assert(o.items.some(i=>i.kind===k),'has '+k);
 assert(Math.abs(o.kg-o.items.reduce((a,i)=>a+i.kg,0))<.02);
 assert(Math.abs(sim.locoLoad(u)-S.outfitKg(u,sim))<1e-9&&Math.abs(S.outfitKg(u,sim)-o.kg)<.02);
 assert(o.kg>25&&o.kg<45,'a rifleman with his assault pack: '+o.kg+' kg');
});

test('A townsman, a frame of the Foundry and a test bench\'s weighed man keep their own load',()=>{
 assert(!S.outfitCarries({...u,civilian:true})&&!S.outfitCarries({...u,mech:true})&&!S.outfitCarries({...u,trialMan:0}));
});

test('Firing off a magazine lightens him by its rounds; the empty magazine is still on him',()=>{
 const m=u.magazines[0],keep=m.rounds,L0=sim.locoLoad(u);
 try{m.rounds=0;const L1=sim.locoLoad(u);
  assert(Math.abs((L0-L1)-keep*KG.round['5.56×45 mm'])<1e-9,'lighter by '+(L0-L1).toFixed(3)+' kg');}
 finally{m.rounds=keep;}
 assert.equal(sim.locoLoad(u),L0,'seen at once, both ways');
});

test('His pack off lightens him by the pack and what is always in it; his radio and charges go onto his back panel',()=>{
 /* (Marching order 7.386) what is always in it is what his order's bag holds (loads.ts S.packLoad), else the old fixed pack */
 const PL=S.packLoad?S.packLoad(u,S.packOf(u)):null;
 const L0=sim.locoLoad(u);u.teamKit={pack:false};
 try{const o=S.outfitOf(u,sim),L1=sim.locoLoad(u),PK=KG.pack,away=PL?PL.reduce((a,i)=>a+i[2],0):PK.bag[.25]+PK.water+PK.food+PK.poncho+PK.misc;
  assert(!o.items.some(i=>i.place==='pack'&&i.kind!=='mag'),'nothing left in a pack');
  if(u.charges>0)assert(o.items.some(i=>i.kind==='charge'&&i.place==='back'));
  assert(L0-L1>away-.5&&L0-L1<=away+.01,'lighter by '+(L0-L1).toFixed(2)+' kg');}
 finally{u.teamKit=undefined;}
});

test('His plates out lighten him by the plates',()=>{
 const keep=u.armour,L0=sim.locoLoad(u),kg0=S.armourKg(u,sim);
 try{u.armour=Object.assign({},keep,{plate:null});const L1=sim.locoLoad(u),kg1=S.armourKg(u,sim);
  assert(Math.abs((L0-L1)-(kg0-kg1))<1e-9&&L0-L1>2.5,'lighter by '+(L0-L1).toFixed(2));}
 finally{u.armour=keep;}
});

test('Switched off, the role table as before',()=>{
 OM.load=false;try{const L=sim.locoLoad(u);assert(Math.abs(L-S.outfitKg(u,sim))>2,'the table: '+L.toFixed(1));}finally{OM.load=true;}
});
console.log(n+' passed');
