/* Fair yard 6.7.1 (UPDATE-FAIR-671.md). Shapes and directions; a few seconds.
   - in the walled yard each man heads for his own side of the pillar (their goals mirror each other through the middle);
     with S.duelFairModel off, both went to the same spot on its east face
   - two men of a yard of men with no body asked for are both of the yard side's people; off, each kept his army's
   - against one of the infected nothing changes: the same fight with the switch on and off
   - two expert swordsmen alike win about half each (6.6 and 6.7: blue 7 of 30)
   node tests/test-fair-671.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/',html=fs.readFileSync(base+'index.html','utf8');
for(const f of [...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1])){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const yard=(a,b,seed,secs)=>{S.settings={mode:'skirmish',scenario:'duel',duelArms:'yard',squads:3,mapSize:'small',timeOfDay:'day',weather:'CLEAR',armour:'none',transport:'none',fireSupport:'none',drones:0,
 obstacles:'none',biome:'summer',country:'off',compactLayout:'',landingPrep:{},factions:['coalition','federation'],duelYard:{a,b,slow:1}};
 const s=new S(seed);s.setAutoplay(true);for(let i=0;i<secs*30&&!s.result;i++)s.step(1/30);return s;};
const off=f=>{S.duelFairModel.on=false;try{return f();}finally{S.duelFairModel.on=true;}};
const MAA={side:'army',skill:'manatarms',weapon:'armingsword'};

test('Each man heads for his own side of the pillar; off, both went to its east face',()=>{
 const goals=s=>s.units.map(u=>u.goal&&{x:u.goal.x,y:u.goal.y});
 const [b,r]=goals(yard(MAA,MAA,3,3)),W=28,H=22;
 assert(b&&r,'both have a goal by 3 s');
 assert.deepEqual({x:W-b.x,y:H-b.y},r,'blue\'s goal through the middle is red\'s ('+JSON.stringify([b,r])+')');
 assert.notDeepEqual(b,r,'not the same spot');
 const [b0,r0]=off(()=>goals(yard(MAA,MAA,3,3)));
 assert.deepEqual(b0,r0,'off: the same spot');
 assert(b0.x>14,'off: on the east side ('+b0.x+')');
});

test('Two men asked for alike are of the same people; against the infected a man keeps his army\'s',()=>{
 for(const seed of [1,2]){
  const s=yard(MAA,MAA,seed,0);
  assert.deepEqual(s.units.map(u=>s.bodyOf(u).pop),['us2012','us2012'],'both soldiers of today\'s US Army');
  const o=off(()=>yard(MAA,MAA,seed,0));
  assert.deepEqual(o.units.map(u=>o.bodyOf(u).pop),['northsea','zarechye'],'off: each his army\'s');
 }
 const z=yard(MAA,{side:'walker'},1,0);
 assert.equal(z.bodyOf(z.units[0]).pop,'northsea','against one of them, his army\'s as before');
});

test('Against one of the infected the fight is the same with the switch on and off',()=>{
 const A={side:'army',skill:'trained',weapon:'fellingaxe'},B={side:'walker'};
 const sum=s=>[s.result,s.time.toFixed(3),...s.units.map(u=>u.x.toFixed(4)+','+u.y.toFixed(4))].join(' ');
 assert.equal(sum(yard(A,B,4,20)),off(()=>sum(yard(A,B,4,20))));
});

test('Two expert swordsmen alike win about half each',()=>{
 const K={side:'army',skill:'expert',weapon:'katana'};
 let blue=0,red=0;
 /* (Raise 7.124) 150 s: a trunk that gathers speed and brakes (senses.js) follows a man circling it less at once, and a
    duel takes longer to decide; over 80 seeds as many are decided in 150 s as on 7.72 (65), and as evenly (35 to 30) */
 for(let seed=1;seed<=30;seed++){const r=yard(K,K,seed,150).result;if(r==='VICTORY')blue++;else if(r==='DEFEAT')red++;}
 const p=blue/Math.max(1,blue+red);
 assert(blue+red>=24,'most are decided ('+(blue+red)+')');
 assert(p>=.3&&p<=.7,'blue won '+blue+' of '+(blue+red));
 console.log('     blue '+blue+', red '+red+' of 30');
});

let fail=0;
for(const [n,f] of tests){try{const t0=Date.now();f();console.log('ok   '+n+' ('+((Date.now()-t0)/1000).toFixed(1)+' s)');}catch(e){fail++;console.log('FAIL '+n+'\n     '+(e&&e.message));}}
console.log(tests.length-fail+'/'+tests.length+' passed');
process.exit(fail?1:0);
