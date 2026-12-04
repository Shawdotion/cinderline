/* Hands 6.4.1: the gallery's fixes and the Melee Duel (UPDATE-HANDS-641.md). Shapes, not figures; seconds.
   - body punches from a slight man who never fought do not stop a big soldier's breathing (the rib and the fist)
   - teeth break no bones
   - a man with a felling axe raises it before one of them is in reach, and its head lands
   - every arena builds; the room is indoors and its ceiling shortens an overhead wind-up
   - the same seed and settings fight the same fight (the replay's ground)
   - the narrator: 'upper arm', a touch is a touch
   node tests/test-duel-641.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/',html=fs.readFileSync(base+'index.html','utf8');
for(const f of [...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1])){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
function duel(spec,seed,secs){
 S.settings={mode:'skirmish',scenario:'duel',duelArms:'yard',duelYard:Object.assign({slow:1},spec),mapSize:120,environment:'summer'};
 const s=new S(seed);s.setAutoplay(true);
 for(let i=0;i<(secs||20)*30;i++){s.step(1/30);if(s.units.some(u=>!u.alive))break;}
 return s;
}
const contacts=s=>(s.meleeLog?s.meleeLog.events:[]).filter(e=>e.kind==='contact');

test('A slight man who never fought does not stop a big soldier\'s breathing with body punches',()=>{
 for(const seed of [1,2,3]){
  const s=duel({a:{side:'army',body:'heavy',skill:'trained',weapon:'sledge',nerve:'steady'},b:{side:'civilian',body:'slight',skill:'untrained',weapon:'fist',nerve:'shaky'}},seed,15);
  const u=s.units[0];
  assert(u.alive||s.unfitWhy(u)!=='cannot breathe','seed '+seed+': the soldier could not breathe ('+u.injury.ribs+' ribs, chest '+u.vitals.chest.toFixed(2)+')');
  const body=contacts(s).filter(e=>e.a===1&&e.part==='trunk');
  for(const e of body)assert(e.F<4000,'a slight untrained man\'s body punch at '+e.F+' N');
 }
});

test('Teeth break no bones',()=>{
 S.settings={mode:'survival',mapSize:120,environment:'summer'};
 const s=new S(4);s.step(1/30);
 const u=s.units.find(x=>!x.zombie&&x.alive);
 for(let i=0;i<40;i++)s.woundWith(u,{bone:false,mech:'bite',part:'forearm'},'arms',.25,'bite',3,null);
 assert.equal((u.injury.bones||[]).length,0,'forty bites broke '+(u.injury.bones||[]).map(b=>b.bone).join(', '));
});

test('A felling axe is raised before one of them is in reach, and its head lands',()=>{
 let raised=0,heads=0;
 for(const seed of [1,2,3]){
  S.settings={mode:'skirmish',scenario:'duel',duelArms:'yard',duelYard:{slow:1,a:{side:'army',body:'average',skill:'trained',weapon:'fellingaxe',nerve:'steady'},b:{side:'walker'}},mapSize:120,environment:'summer'};
  const s=new S(seed);s.setAutoplay(true);const u=s.units[0];let seen=false;
  for(let i=0;i<20*30;i++){s.step(1/30);if(u._bp&&u._bp.plan&&u._bp.plan.kind==='ready')seen=true;if(!s.units[1].alive)break;}
  if(seen)raised++;
  if(contacts(s).some(e=>e.a===0&&e.out!=='miss'&&e.why!=='haft'))heads++;
 }
 assert.equal(raised,3,'raised in '+raised+' of 3');
 assert(heads>=2,'the head landed in '+heads+' of 3 (before 6.4.1: the haft, every time)');
});

test('Every arena builds; the room is indoors and its ceiling cuts an overhead wind-up short',()=>{
 for(const k of Object.keys(S.duelArenas)){
  const s=duel({arena:k,a:{side:'army',weapon:'fellingaxe'},b:{side:'walker'}},1,.1);
  const A=S.duelArenas[k];
  assert.equal(s.map.w,A.w,k+' map');assert.equal(s.units.length,2,k+' two fighters');
  if(A.indoor)assert(s.indoors(s.units[0]),k+': he is indoors');
 }
 const room=duel({arena:'room',a:{side:'army',weapon:'sledge'},b:{side:'walker'}},1,.1),field=duel({arena:'field',a:{side:'army',weapon:'sledge'},b:{side:'walker'}},1,.1);
 const arc=s=>s.meleeArc(s.units[0],'sledge','swing','down',s.time,s.units[1].id);
 assert(arc(room)<arc(field),'an overhead line in the room ('+arc(room).toFixed(2)+' rad) as in the field ('+arc(field).toFixed(2)+')');
});

test('The same seed and settings fight the same fight',()=>{
 const spec={arena:'mat',a:{side:'army',body:'wiry',skill:'expert',weapon:'combatknife',nerve:'cold'},b:{side:'army',skill:'expert',weapon:'combatknife',nerve:'cold'}};
 const k=s=>contacts(s).map(e=>e.t.toFixed(3)+':'+e.F+':'+e.out).join(' ');
 const a=k(duel(spec,9,8)),b=k(duel(spec,9,8));
 assert(a.length>0,'a fight happened');assert.equal(a,b);
});

test('The narrator: the upper arm, and a touch is a touch',()=>{
 S.settings={mode:'skirmish',mapSize:120};const s=new S(1);
 assert.match(S.meleeNarrate({kind:'bite',a:null,b:null,tech:'bite',part:'upper',out:'bit'},s),/upper arm/);
 assert.match(S.meleeNarrate({kind:'contact',a:null,b:null,tech:'punch',part:'trunk',mech:'blunt',F:40,out:'landed'},s),/barely touches/);
});

let ok=0;const t0=Date.now();
for(const [n,f] of tests){try{f();ok++;console.log('ok  ',n);}catch(e){console.log('FAIL',n,'\n     ',e.message);}}
console.log(ok+' of '+tests.length+' passed in '+((Date.now()-t0)/1000).toFixed(1)+' s');
process.exitCode=ok===tests.length?0:1;
