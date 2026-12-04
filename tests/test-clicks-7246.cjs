/* Clicks 7.246: shapes and directions. Every move the battle's hands make in a change of magazine has its sounds for
   every action; each act is struck through its gun's own receiver, the bolt home the loudest and a pouch's flap the
   quietest; a change's acts come at its own moves' times, the release as the empty is freed, the empty landing a fall's
   time later (sooner from a prone man's hands), the seat as the magazine seats, the bolt home in the last move; a change
   with rounds left sends nothing home and drops nothing, and a man who keeps his empty drops nothing.
   node tests/test-clicks-7246.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const G=CinderGunAudio,S=CinderSim.Simulation;
globalThis.window=globalThis;
globalThis.document={readyState:'complete',querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},createElement:()=>({})};
Object.assign(globalThis,{playSound(){},enableAudio(){},updateVehicleAudio(){},audio:null,audioOn:true,W:1280,H:800,rotation:0,
 shotKey:(type,p)=>G.PRESETS[p.soundKey]?p.soundKey:'m4a1_556'});
for(const f of ['soundscape.js','sound-worker.js','sound-tap.js','rounds.js','gun-report.js'])require(path.join(GAME,f));
const SS=CinderSoundscape,HM=S.handlingModel,GR=CinderReport;
let pass=0;const ok=(name,fn)=>{fn();pass++;console.log('ok  ',name);};

ok('every move of a change has its sounds, for every action',()=>{
 const kept=['strip','dump'];
 for(const sys of Object.keys(HM.reloadPhases)){
  const kinds=sys==='heel'?['heel']:['ar','pistol','ak','svd','m14','hk','bolt'];
  for(const kind of kinds){const T=G.PHASE_ACTS[kind];
   for(const [ph] of HM.reloadPhases[sys])assert.ok(Array.isArray(T[ph]),kind+' has no word for the move '+ph);
   if(sys!=='heel')for(const ph of kept)assert.ok(Array.isArray(T[ph]),kind+' has no word for the kept empty\'s '+ph);}
 }
});

ok('each act struck through its own gun\'s receiver; the bolt home the loudest, a pouch\'s flap the quietest',()=>{
 const ak=GR.keyFor('ak74',null,false),m4=GR.keyFor('m4a1',null,false);
 const a=G.renderAct(ak,'home',{sampleRate:48000}),b=G.renderAct(m4,'home',{sampleRate:48000});
 let pa=0,pb=0,diff=0;for(let i=0;i<a.length;i++){pa=Math.max(pa,Math.abs(a[i]));pb=Math.max(pb,Math.abs(b[i]));diff+=Math.abs(a[i]-b[i]);}
 assert.ok(Math.abs(pa-1)<1e-3&&Math.abs(pb-1)<1e-3,'each at its loudest 1');
 assert.ok(diff>1,'an AK\'s carrier home is not an M4\'s');
 const lv=['home','seat','button','paddle','out','in','tap','pouch'].map(x=>[x,G.actOf(ak,x).db]);
 console.log('     an AK\'s acts, dB under the loudest: '+lv.map(([x,d])=>x+' '+d).join(', '));
 assert.equal(Math.max(...lv.map(x=>x[1])),G.actOf(ak,'home').db);
 assert.equal(Math.min(...lv.map(x=>x[1])),G.actOf(ak,'pouch').db);
});

/* a change of a rifle's magazine as the hands time it: drop 0.4 s, pouch 0.8, index 0.5, seat 0.55, base 0.27, ready 1 */
const steps=[['drop',0,.41],['pouch',.41,1.2],['index',1.2,1.7],['seat',1.7,2.25],['base',2.25,2.52],['ready',2.52,3.55]].map(([ph,t0,t1])=>({ph,t0,t1}));
ok('a change\'s acts at its own moves\' times: the release, the empty landing, the seat, the bolt home',()=>{
 const A=SS.hands.movesActs(G.PHASE_ACTS.ar,{steps},'stand'),at=(act)=>A.find(x=>x[2]===act);
 console.log('     an M4\'s change, standing: '+A.map(x=>x[2]+' '+x[1].toFixed(2)).join(', '));
 assert.equal(at('button')[1],0);
 assert.ok(Math.abs(at('drop')[1]-.45)<1e-9&&at('drop')[3],'the empty lands a fall\'s time after the release, at his feet');
 assert.equal(at('seat')[1],2.25);assert.equal(at('tap')[1],2.52);
 assert.ok(at('home')[1]>2.52&&at('home')[1]<3.55,'the bolt home in the last move');
 for(let i=1;i<A.length;i++)if(!A[i][3]&&!A[i-1][3])assert.ok(A[i][1]>=A[i-1][1],'in order');
 const P=SS.hands.movesActs(G.PHASE_ACTS.ar,{steps},'prone');
 assert.ok(P.find(x=>x[2]==='drop')[1]<at('drop')[1],'from a prone man\'s hands it lands sooner');
});

ok('rounds left: nothing sent home, nothing dropped; the empty kept: nothing dropped',()=>{
 const R=SS.hands.movesActs(G.PHASE_ACTS.ar,{steps,retention:true},'stand'),K=SS.hands.movesActs(G.PHASE_ACTS.ak,{steps,keep:true},'stand');
 assert.ok(!R.some(x=>x[2]==='home'||x[2]==='drop'),'a retention change');
 assert.ok(!K.some(x=>x[2]==='drop')&&K.some(x=>x[2]==='back')&&K.some(x=>x[2]==='home'),'kept: no landing; an AK still racks its handle');
});

console.log(`PASS ${pass} checks`);
