/* Steel 6.6 (UPDATE-STEEL-66.md). Shapes and directions; about a minute.
   - against plate a cut is stopped, a blunt blow is not; a man taught to fight in harness changes his grip against plate
     (half-swording, the murder stroke) and an untrained one goes on cutting
   - teeth do not go through plate and hardly through mail over padding; a bite on plate crushes nothing
   - a shield meets blows and reaches
   - the Hold: the dead come and the band holds; the same eight men in the same mail put down more as masters than never
     having fought; the dead found them by their senses, not by being told
   node tests/test-steel-66.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/',html=fs.readFileSync(base+'index.html','utf8');
for(const f of [...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1])){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const yard=(a,b,seed,secs)=>{S.settings={mode:'skirmish',scenario:'duel',duelArms:'yard',squads:3,mapSize:'small',timeOfDay:'day',weather:'CLEAR',armour:'none',transport:'none',fireSupport:'none',drones:0,
 obstacles:'none',biome:'summer',country:'off',compactLayout:'',landingPrep:{},factions:['coalition','federation'],duelYard:{a,b,slow:1}};
 const s=new S(seed);s.setAutoplay(true);const ev=[];const be=s.meleeEvent;s.meleeEvent=function(e){ev.push(e);return be?be.apply(this,arguments):undefined;};
 for(let i=0;i<secs*30&&!s.result;i++)s.step(1/30);return{s,ev};};

test('Against plate a cut is stopped and a blow is not; the armour-trained change grip, the untrained keep cutting',()=>{
 const s=yard({side:'army'},{side:'army'},1,0).s;
 const cut=s.meleeWound('longsword','swing',{E:120,v:14,mu:1.2,cosT:1,edgeErr:0},'trunk','harness',{});
 assert(cut.coverStopped,'a longsword cut of 120 J on a breastplate is stopped');
 const bare=s.meleeWound('longsword','swing',{E:120,v:14,mu:1.2,cosT:1,edgeErr:0},'trunk','sleeve',{});
 assert(bare.depth>.02,'the same cut on a sleeve goes in ('+bare.depth+')');
 const mace=s.meleeWound('mace','swing',{E:110,v:16,mu:.9,cosT:1,edgeErr:0},'humerus','harness',{});
 assert(!mace.coverStopped&&mace.F>500,'a mace on a plated arm is a force through it ('+mace.F+' N)');
 const K={side:'army',body:'average',skill:'knight',weapon:'longsword',nerve:'cold',harness:'plate'};
 const U={side:'army',body:'average',skill:'brawler',weapon:'longsword',nerve:'steady',harness:'plate'};
 let kn=0,un=0,ucuts=0;
 for(const seed of [1,2,3]){const {s:sm,ev}=yard(K,U,seed,25);
  for(const e of ev){if(e.kind==='tech'&&e.tech==='grip'&&e.how!=='grip'){if(e.a===0)kn++;else un++;}
   if(e.kind==='contact'&&e.a===1&&e.tech==='swing'&&String(e.obj||'')==='longsword')ucuts++;}void sm;}
 assert(kn>=2,'the knight changed grip against plate ('+kn+')');
 assert.equal(un,0,'the brawler never did');
 assert(ucuts>=1,'the brawler cut at plate ('+ucuts+')');
});

test('Teeth do not go through plate, hardly through mail; a bite on plate crushes nothing',()=>{
 assert.equal(S.biteSkinOdds('trunk','harness'),0);
 assert(S.biteSkinOdds('forearm','mailgambeson')<.05);
 assert(S.biteSkinOdds('forearm','sleeve')>.5,'a sleeve as before');
 const s=yard({side:'army',harness:'plate'},{side:'walker'},2,0).s,u=s.units[0];
 assert.equal(s.coverAt(u,'forearm'),'harness','a bite on the forearm meets his vambrace');
 assert.equal(s.coverAt(u,'leg'),'harness','and on the leg his greave');
});

test('A shield meets blows and reaches',()=>{
 const ST=S.meleeSteelModel.shield.stats,r0=ST.reaches,b0=ST.blows;
 for(const seed of [1,2,3])yard({side:'army',body:'average',skill:'manatarms',weapon:'armingsword',shield:'roundshield'},[{side:'walker'},{side:'walker'},{side:'walker'}],seed,25);
 const A={side:'army',body:'average',skill:'manatarms',weapon:'armingsword',nerve:'steady',shield:'heater'},B={side:'army',body:'average',skill:'manatarms',weapon:'messer',nerve:'steady'};
 for(const seed of [1,2,3,4])yard(B,A,seed,30);
 assert(ST.reaches>r0,'their hands met the shield ('+(ST.reaches-r0)+')');
 assert(ST.blows>b0,'blows met the shield ('+(ST.blows-b0)+')');
});

test('The Hold: the dead come, the band holds, and masters put down more than men who never fought',()=>{
 const run=(skill,seed)=>{S.settings=S.holdSettings({band:{people:'menatarms',kit:'armed',skill,n:8},place:'churchyard'});
  const s=new S(seed);s.setAutoplay(true);for(let i=0;i<150*30&&!s.result;i++)s.step(1/30);return s.holdTally();};
 const H0=JSON.parse(JSON.stringify(S.holdModel.n.stats));
 let un=0,ma=0;for(const seed of [1,2]){un+=run('untrained',seed).killed;ma+=run('master',seed).killed;}
 assert(ma>un*1.5,'masters '+ma+' against never fought '+un);
 const H=S.holdModel.n.stats;
 assert(H.waves>H0.waves&&H.born>H0.born,'waves came');
 assert(H.scent+H.heard+H.followed>H0.scent+H0.heard+H0.followed,'the dead found them by their senses');
 assert(H.stations>H0.stations&&H.moves>H0.moves,'the men took stations');
});

let fail=0;
for(const [n,f] of tests){try{const t0=Date.now();f();console.log('ok   '+n+' ('+((Date.now()-t0)/1000).toFixed(1)+' s)');}catch(e){fail++;console.log('FAIL '+n+'\n     '+(e&&e.message));}}
console.log(tests.length-fail+'/'+tests.length+' passed');
process.exit(fail?1:0);
