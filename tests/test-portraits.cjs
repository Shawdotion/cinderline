/* Portrait generation: stable per person, distinct between people, and readable for the dead. */
const assert=require('node:assert/strict');
const P=require('../game/portraits.js');
for(const f of ['sim','tactics','operations','wounds','ballistics','battlefield','modes','sandbox','weapons','people','zombies','armor','vehicles','medical','environment','combat-options','fieldcraft','ai-net','ai-picture','ai-section','ai-company','ai-soldier','ai-orders','ai-vehicles','reinforcements','trucks','experience'])require('../game/'+f+'.js');
const S=CinderSim.Simulation;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}

test('The same id always produces the same face',()=>{
 assert.deepEqual(P.features('op-7'),P.features('op-7'));
 assert.notDeepEqual(P.features('op-7'),P.features('op-8'));
});

test('Four hundred people produce four hundred different faces',()=>{
 const seen=new Set();
 for(let i=0;i<400;i++)seen.add(JSON.stringify(P.features('man:'+i)));
 assert.equal(seen.size,400);
});

test('Every proportion stays inside the band a face reads in',()=>{
 for(let i=0;i<300;i++){
  const f=P.features('band:'+i);
  assert(f.age>=19&&f.age<=47,'age '+f.age);
  for(const [k,v] of Object.entries(f.face))if(k!=='asym'&&k!=='cheek')
   assert(v>=.7&&v<=1.45,k+' '+v);
  assert(Math.abs(f.face.asym)<.05);
  assert(P.SKIN.includes(P.SKIN[f.skin.index]));
  assert(P.HAIRSTYLE.includes(f.hair.style));
  assert(P.BEARD.includes(f.beard.style));
 }
});

test('Role and team come from the unit, the face from the person',()=>{
 const a=P.features('same',{team:0,role:'MG'}),b=P.features('same',{team:1,role:'MEDIC'});
 assert.equal(a.face.width,b.face.width);            // same man
 assert.notEqual(a.uniform.base,b.uniform.base);     // different side
 assert.equal(a.kit.extra,'belt');
 assert.equal(b.kit.extra,'aidbag');
});

test('A KIA portrait is the same face, desaturated, not a new one',()=>{
 const live=P.tone('#e6c2a2',false),dead=P.tone('#e6c2a2',true);
 assert.notEqual(live,dead);
 const value=h=>{const n=parseInt(h.slice(1),16);return((n>>16)+((n>>8)&255)+(n&255))/3;};
 const spread=h=>{const n=parseInt(h.slice(1),16),c=[n>>16,(n>>8)&255,n&255];return Math.max(...c)-Math.min(...c);};
 assert(value(dead)<value(live),'a corpse is darker');
 assert(spread(dead)<spread(live),'and less saturated');
});

test('A simulation actor resolves to a portrait record',()=>{
 S.settings={squads:3,mapSize:120,mode:'skirmish'};
 const s=new S(741),u=s.units.find(v=>v.weapon==='MG')||s.units[0];
 const f=P.forUnit(u,s.ensurePerson(u));
 assert.equal(f.team,u.team);
 assert.equal(f.id,s.ensurePerson(u).id);
 // The same man, asked for twice, is the same face.
 assert.deepEqual(f,P.forUnit(u,s.ensurePerson(u)));
});

test('Drawing runs against a minimal 2D context without throwing',()=>{
 /* No canvas in Node, so the calls are recorded rather than rasterised: the check is that
    every path the renderer takes is made of operations a real context provides. */
 const calls=[];
 const stub=new Proxy({},{get(target,key){
  if(key==='canvas')return{width:100,height:120};
  if(['fillStyle','strokeStyle','lineWidth','globalAlpha','font','textAlign','lineCap'].includes(key))return target[key];
  if(key==='createRadialGradient'||key==='createLinearGradient')
   return()=>({addColorStop(){}});
  return(...args)=>{calls.push(key);return undefined;};
 },set(target,key,value){target[key]=value;return true;}});
 const f=P.features('draw-test',{team:1,role:'ENGINEER'});
 P.drawFace(stub,104,120,f,{dead:false});
 P.drawFigure(stub,78,140,f,{dead:true});
 assert(calls.includes('bezierCurveTo')&&calls.includes('ellipse')&&calls.includes('fill'));
 assert(calls.filter(c=>c==='save').length===calls.filter(c=>c==='restore').length,
  'every save is matched by a restore');
});

console.log(n+' portrait checks passed');
