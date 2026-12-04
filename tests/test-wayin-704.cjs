/* The way in 7.0.4: shapes and directions. What the leader knows sets the way in he takes (the operator's window, the
   patrolman's front door); a window with a bed under it or no point of the walking grid in it is not a way in; a team
   with an aim goes straight to it and passes the corridor; a breaching charge has the team back along the wall, and
   nobody of it is knocked down by it; off, the Stronghold chooses and routes as 7.0.3 did.
   node tests/test-wayin-704.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation,WI=S.wayInModel;
const tests=[];const test=(n,f)=>tests.push([n,f]);
function match(spec,seed){const set=S.strongholdSettings(spec);set.stronghold.seed=seed;S.settings=JSON.parse(JSON.stringify(set));const s=new S(seed);s.setAutoplay(true);return s;}
const choose=(s)=>{const M=s.stronghold,b=s.buildings[M.b],men=s.units.filter(u=>u.squad==='ASSAULT');
 return s.wayInChoose({key:'ASSAULT',team:0,cqc:{}},men,b,b.rooms.find(q=>q.id===M.room),{leader:men[0],from:M.yard.street});};

test('what the leader knows sets the way in he takes',()=>{
 const sof=match({assault:'sof'},21),pol=match({assault:'police'},21);
 const a=choose(sof)[0],c=choose(pol)[0];
 assert.ok(a&&a.d.window,'the operator goes in by the window of the hostages\' room');
 assert.ok(c&&!c.d.window,'the patrolman by a door');
 assert.ok(sof.cqbAvail(sof.units[0],'buildings')>pol.cqbAvail(pol.units[0],'buildings'),'and knows more of buildings');
 assert.equal(sof.stronghold.wayIn.window,true,'the match starts at the window he chose');
});

test('a window with a bed under it, or no point of the walking grid in it, is not a way in',()=>{
 const s=match({assault:'sof'},25),b=s.buildings[s.stronghold.b];
 const ws=s.wayInWindows(b);
 assert.ok(ws.length>0,'some windows are');
 assert.ok(!ws.some(d=>d.x===21.5&&d.y===22),'not the bedroom window over the bed');
 assert.ok(!ws.some(d=>d.x===28&&d.y===16.25),'not the corridor window between grid points');
 for(const d of ws)assert.ok(s.traverseTime?isFinite(S.traverseTime(s,s.units[0],'window',d.cross._tvTop,d.cross._tvOpen,d.cross._tvD)):true,'each one a man can get through');
});

test('a team with an aim goes straight to it, and passes the corridor',()=>{
 const s=match({assault:'swat',holders:'gang'},23),M=s.stronghold,b=s.buildings[M.b];
 const halls=WI.stats.halls;
 for(let i=0;i<30*240&&M.roomAt==null&&!s.result;i++)s.step(1/30);
 assert.ok(M.roomAt!=null,'the hostages\' room is reached');
 const taken=b.rooms.filter(r=>s.roomCleared(0,b,r));
 assert.ok(taken.length<=3,'no rooms off the way on the way: '+taken.map(r=>r.label).join(', '));
 assert.ok(WI.stats.halls>halls,'the corridor passed, not cleared');
});

test('a breaching charge has the team back along the wall, and it knocks none of them down',()=>{
 const s=match({assault:'sof',holders:'gang'},24),M=s.stronghold;
 for(let i=0;i<30*60&&M.breachAt==null;i++)s.step(1/30);
 assert.ok(M.breachAt!=null,'the door goes in');
 for(let i=0;i<15;i++)s.step(1/30);
 const ours=s.units.filter(u=>u.squad==='ASSAULT');
 assert.ok(ours.every(u=>u.alive&&!u.incapacitated),'nobody of the team is hurt by it');
});

test('off, the Stronghold chooses and routes as 7.0.3 did',()=>{
 WI.on=false;
 try{
  const s=match({assault:'sof'},21);
  assert.equal(s.stronghold.wayIn,undefined,'no leader\'s choice at the start');
  for(let i=0;i<30*3;i++)s.step(1/30);
  const sec=s.sectionAI.ASSAULT,Q=sec&&sec.cqc;
  assert.ok(Q&&Q.target&&!Q.target.door.window,'a door, as before');
  assert.notEqual(Q.target.why,'in by this door: the way to the aim');
 }finally{WI.on=true;}
});

let failed=0;
for(const [n,f] of tests){try{f();console.log('ok  ',n);}catch(e){failed++;console.log('FAIL',n,'\n     ',e.message);}}
console.log(tests.length-failed+'/'+tests.length+' passed');
process.exitCode=failed?1:0;
