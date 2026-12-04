/* Over the river 7.4.1, the plan: shapes and directions. The commander's plan goes in by a door that is not a main entrance
   and puts every landing, forming-up place and cut-off man where no doorway of the mall looks; a novice reckons less of the
   ground watched than an old hand; a set that cannot reach through the walls reaches through an aircraft overhead; and on
   the day every aircraft puts down, every section is on its part of the plan, and no door gunner hits one of his own.
   node tests/test-raid-741.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
function raid(seed,def){S.settings=JSON.parse(JSON.stringify(S.riverSettings({seed,defenders:def||'militia'})));const s=new S(seed);s.setAutoplay(true);return s;}

test('the plan goes in by a staff door, and lands, forms up and lies up where no doorway looks',()=>{
 const s=raid(13),R=s.river.read,T=S.riverPlanTools,b=s.buildings[s.river.b];
 const doors=T.eyesOf(s,b,[],R.depth);
 for(const w of R.ways){
  const d=b.doors.find(d=>d.exterior&&Math.hypot(d.x-w.door.x,d.y-w.door.y)<.5);
  assert.ok(d&&d.w<6,'not a main entrance: '+w.label);
  assert.equal(T.seenBy(s,doors,w.stage,null).length,0,'the forming-up place by '+w.label+' is in dead ground');
 }
 R.lz.forEach((p,i)=>assert.equal(T.seenBy(s,doors,p,null).length,0,'landing '+(i+1)+' is in dead ground'));
 assert.ok(R.cut&&R.cut.positions.length>=6,'the cut-off has its places: '+(R.cut?R.cut.positions.length:0));
 for(const q of R.cut.positions)assert.equal(T.seenBy(s,doors,q,null).length,0,'the cut-off lies unseen');
});

test('a novice reckons less of the ground round the mall watched than an old hand',()=>{
 const s=raid(13),T=S.riverPlanTools,b=s.buildings[s.river.b],P=S.riverModel.plan;
 const share=depth=>{const E=T.eyesOf(s,b,[],depth);let n=0,seen=0;
  for(let a=0;a<Math.PI*2;a+=Math.PI/36)for(const r of [20,45,80]){
   const p={x:b.x+Math.cos(a)*(b.w/2+r),y:b.y+Math.sin(a)*(b.d/2+r)};
   if(s.buildings.some(B=>Math.abs(p.x-B.x)<B.w/2&&Math.abs(p.y-B.y)<B.d/2))continue;
   n++;if(T.seenBy(s,E,p,null).length)seen++;}
  return seen/n;};
 const novice=share(P.inside[0]),old=share(P.inside[1]);
 assert.ok(old>novice*1.5,'the old hand reckons '+Math.round(old*100)+'% watched, the novice '+Math.round(novice*100)+'%');
});

test('a set that cannot reach through the walls reaches through an aircraft overhead',()=>{
 const s=raid(11),b=s.buildings[s.river.b];
 /* (The sky wave 7.41: a set that cannot reach through the mall is the old rule's 600 m and 0.45 a wall, with
    radio-net.ts off; with it on, a 4 W VHF set goes through and over a mall at a hundred metres, and the aircraft as a
    relay by the radio model is test-wave-741.cjs's to check) */
 const M=S.radioLinkModel,was=M&&M.on;if(M)M.on=false;
 const [a,c]=s.units.filter(u=>u.team===0).slice(0,2);
 for(const u of [a,c]){u.alive=true;u.aboardHost=null;u.mounted=false;u.editorRemoved=false;u.radio=true;u.radioBattery=1;}
 Object.assign(a,{x:b.x,y:b.y-b.d/2-6});Object.assign(c,{x:b.x,y:b.y+b.d/2+6});    // either side of the mall
 for(const h of s.rotors)h.state='GONE';
 assert.equal(s.radioLink(a,c),null,'no link through the mall');
 const g=s.rotors.find(h=>h.type.role==='gunship');Object.assign(g,{state:'ORBIT',x:b.x+900,y:b.y,h:50});
 const link=s.radioLink(a,c);
 assert.ok(link&&link.kind==='relay'&&link.via===g.id,'a link through '+g.callsign+': '+JSON.stringify(link));
 if(M)M.on=was;
});

test('on the day: every transport puts down, every section is on its part, no door gunner hits his own',()=>{
 const s=raid(11);let own=0;
 const strike=s.rotorStrike;s.rotorStrike=function(h,part,p,seat){if(p.rotor&&p.rotor!==h.id&&(this.rotorById(p.rotor)||{}).team===h.team)own++;return strike.call(this,h,part,p,seat);};
 while(s.time<200&&!s.result)s.step(1/30);
 const M=s.river;
 for(const id of M.helis){const h=s.rotorById(id);assert.ok(!['WAITING','ENROUTE','APPROACH'].includes(h.state)||h.task!=='insert','down or put down: '+h.callsign+' '+h.state);}
 for(const G of S.riverModel.raid){
  const sec=s.sectionAI&&s.sectionAI[G.key],B=M.brief[G.key];
  if(!s.sectionMembers(G.key).some(u=>u.alive&&!u.aboardHost))continue;
  assert.ok(sec&&sec.task&&(sec.task.id===B.task.id||sec.task.fetch),G.key+' is on its part of the plan: '+(sec&&sec.task?sec.task.type:'none'));
 }
 assert.equal(own,0,'rounds from our own aircraft struck ours');
});

let failed=0;
for(const [n,f] of tests){try{f();console.log('ok  ',n);}catch(e){failed++;console.log('FAIL',n,'\n     ',e.message);}}
console.log(failed?failed+' of '+tests.length+' failed':'all '+tests.length+' passed');
process.exit(failed?1:0);
