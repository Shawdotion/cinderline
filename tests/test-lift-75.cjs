/* Lift after lift 7.5: shapes and directions. The works holds the airfield in cells of treaty frames, mostly S3s, each on
   its own ground; the first lift is eight transports of two sections each, and the planners put every one of them down in
   dead ground; the commander holds the next lift while he has men enough and calls it when he has not, and a battalion
   waits for its aircraft; the lift puts down and its men get out; and the airfield is the brigade's when the last frame
   is down.
   node tests/test-lift-75.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
function battle(seed,spec){S.settings=JSON.parse(JSON.stringify(S.liftSettings({seed,...(spec||{})})));const s=new S(seed);s.setAutoplay(true);return s;}
const inBox=(B,p)=>p.x>B.x0&&p.x<B.x1&&p.y>B.y0&&p.y<B.y1;

test('the works holds the airfield: four cells of seven, mostly S3s, each frame on its own ground',()=>{
 const s=battle(11),M=s.lift;
 assert.equal(s.map.w,2200,'the airfield\'s ground');
 assert.deepEqual(M.objectives.map(o=>o.key),['tower','terminal','mall','hangars']);
 assert.equal(M.frames.length,28);
 const frames=M.frames.map(id=>s.units[id]);
 assert.ok(frames.every(u=>u.mech&&u.team===1),'every one a frame of the works');
 const s3=frames.filter(u=>u.series===3).length;
 assert.ok(s3>=20&&s3<28,'year one: S3s mostly, a few S5s ('+s3+' S3s)');
 for(const u of frames){const o=M.objectives.find(o=>o.key===u.liftCell);assert.ok(inBox(o.box,u),u.squad+' at '+o.name);}
});

test('the first lift: eight transports of two sections, every landing in dead ground',()=>{
 const s=battle(12),M=s.lift,L=M.lifts[0];
 assert.equal(L.aircraft.length,8);assert.equal(L.men,160);assert.equal(L.sections.length,16);
 for(const id of L.aircraft)assert.equal(s.rotorById(id).men.length,20,'twenty aboard each');
 const plan=L.plan;
 assert.ok(plan.aircraft.every(A=>!(A.seen>0)),'no landing any eye looks onto: '+plan.aircraft.map(A=>A.seen).join(','));
 const mouths=[];
 for(const o of M.objectives)for(const id of o.buildings)for(const d of s.buildings[id].doors)if(d.exterior)mouths.push(d);
 for(const A of plan.aircraft)assert.ok(mouths.every(d=>Math.hypot(d.x-A.lz.x,d.y-A.lz.y)>40),'off every doorstep');
});

test('the commander holds the next lift while he has enough, and calls it when he has not, or when an objective has nobody on it; a battalion waits for its aircraft',()=>{
 const s=battle(13),M=s.lift,fleet=M.helis.map(id=>s.rotorById(id)),T=S.liftPlanTools,menOn=T.menOn;
 /* every transport back at the pickup zone and loaded */
 for(const h of fleet){h.lift.state='READY';h.lift.readyAt=0;}
 s.time=600;
 try{
  /* men enough in all, and on every objective */
  T.menOn=()=>100;
  s.liftReckon=function(){return M.reckon={believed:20,standing:200,inbound:0,need:180,short:-20};};
  s.liftCommander();
  assert.equal(M.lifts.length,1,'held: 200 men standing against what 20 frames need, and men on every objective');
  assert.ok(M.events.some(e=>e.kind==='hold'),'and says so');
  /* the same sum, but nobody on the hangars: a front for the next lift */
  T.menOn=(sim,o)=>o.key==='hangars'?0:100;
  s.liftCommander();
  assert.equal(M.lifts.length,2,'called for the hangars, with men enough in the sum');
  assert.ok(/the hangars/.test(M.lifts[1].why),'and says why: '+M.lifts[1].why);
  /* one aircraft still on its way back: the battalion waits for it, unless things are desperate */
  for(const h of fleet){h.lift.state='READY';h.lift.readyAt=0;}
  s.liftReckon=function(){return M.reckon={believed:20,standing:100,inbound:0,need:180,short:80};};
  fleet[0].lift.state='HOME';
  s.liftCommander();
  assert.equal(M.lifts.length,2,'waits for the last aircraft');
  fleet[0].lift.state='READY';
  s.liftCommander();
  assert.equal(M.lifts.length,3,'called: 100 men standing against what 20 frames need');
  assert.equal(M.lifts[2].men,160,'the whole battalion');
 }finally{T.menOn=menOn;}
});

test('the first lift puts down and its men get out',()=>{
 const s=battle(11),M=s.lift;
 while(s.time<150&&!s.result)s.step(1/30);
 assert.ok(M.landedAt!=null&&M.landedAt<140,'down by 2:20');
 const out=s.units.filter(u=>u.team===0&&u.alive&&!u.aboardHost).length;
 assert.ok(out>=60,'men of the brigade on the ground: '+out);
 assert.ok(M.helis.every(id=>s.rotorById(id).state!=='WAITING'),'every transport flew');
});

test('the airfield is the brigade\'s when the last frame is down',()=>{
 const s=battle(14),M=s.lift;
 s.step(1/30);
 assert.equal(s.result,null,'not with the works on the field');
 for(const id of M.frames){const u=s.units[id];s.incapacitate(u,true,'test');}
 s.time+=1;s.step(1/30);
 assert.equal(s.result,'VICTORY');
 assert.equal(M.tally.frames.down,28);
});

let failed=0;
for(const [n,f] of tests){try{f();console.log('ok  ',n);}catch(e){failed++;console.log('FAIL',n,'\n     ',e.message);}}
console.log(failed?failed+' of '+tests.length+' failed':'all '+tests.length+' passed');
process.exit(failed?1:0);
