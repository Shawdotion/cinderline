/* Holding in depth 7.0.7: shapes and directions. Men taught to hold a house hold it in depth and men who were not stand
   at its windows; a depth post is on the far side of the room behind a door, off its line, seeing the doorway; a man
   taught what stops fragments does not throw through an opening with his own beside him; off, nothing changes.
   node tests/test-depth-707.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation,HD=S.holdDepthModel;
const tests=[];const test=(n,f)=>tests.push([n,f]);
function match(holders,seed,secs){
 const set=S.strongholdSettings({assault:'swat',holders});set.stronghold.seed=seed;S.settings=JSON.parse(JSON.stringify(set));
 const s=new S(seed);s.setAutoplay(true);for(let i=0;i<30*secs&&!s.result;i++)s.step(1/30);return s;
}
const depthMen=s=>{const sec=s.sectionAI&&s.sectionAI.HOLDERS;return sec&&sec.hdep?Object.keys(sec.hdep.slots).length:0;};

test('soldiers hold the house in depth; robbers stand at its windows',()=>{
 let soldiers=0,gang=0;
 for(const seed of [21,22]){soldiers+=depthMen(match('soldiers',seed,6));gang+=depthMen(match('gang',seed,6));}
 assert.ok(soldiers>=2,'soldiers put men in depth ('+soldiers+')');
 assert.equal(gang,0,'robbers, who were never taught it, put nobody there');
});

test('a depth post is on the far side of the room behind its door, off the line through it, seeing the doorway',()=>{
 const s=match('soldiers',21,1),b=s.buildings[s.stronghold.b],plan=s.planOf(b);
 const o=plan.doors.find(d=>!d.exterior&&d.rooms.every(r=>r>=0)),r=plan.rooms.find(q=>q.id===o.rooms[1]);
 const p=s.holdDepthSpot(plan,o,r,[]);
 assert.ok(p,'there is a spot');
 assert.ok(p.x>r.x0&&p.x<r.x1&&p.y>r.y0&&p.y<r.y1,'in the room behind the door');
 const dd=Math.hypot(p.x-o.x,p.y-o.y);assert.ok(dd>=HD.spot.near&&dd<=HD.spot.far,'back from it ('+dd.toFixed(1)+' m)');
 const F=S.cqcHelpers.frame(o,r);assert.ok(!s.ray({x:p.x,y:p.y,z:1.4},{x:o.x+F.nx*.4,y:o.y+F.ny*.4,z:1.4}),'he sees the doorway');
 assert.ok(!plan.doors.some(d=>Math.hypot(d.x-p.x,d.y-p.y)<1.3),'and stands in no doorway');
});

test('a man taught what stops fragments does not throw through an opening with his own beside him',()=>{
 const s=match('soldiers',22,6),b=s.buildings[s.stronghold.b],plan=s.planOf(b);
 const hs=s.units.filter(u=>u.team===1&&u.alive&&!(u.sh&&u.sh.role==='guard'));
 const u=hs[0],v=hs[1],room=s.roomOf(b,u)||plan.rooms[0];
 const o=plan.doors.find(d=>d.rooms.includes(room.id)&&!d.exterior);
 const other=plan.rooms.find(q=>q.id===(o.rooms[0]===room.id?o.rooms[1]:o.rooms[0]));
 u.slot={...(u.slot||{}),task:'cqc-defend'};v.x=u.x+.6;v.y=u.y;u.hands=null;
 s.initGrenades(u);
 const before=HD.stats.rebound;
 assert.equal(s.throwGrenade(u,{x:other.cx,y:other.cy},'FRAG'),false,'he keeps it');
 assert.ok(HD.stats.rebound>before);
});

test('off, the defence is as it was',()=>{
 HD.on=false;
 try{assert.equal(depthMen(match('soldiers',21,6)),0,'nobody in depth');}
 finally{HD.on=true;}
});

let fail=0;for(const [n,f] of tests){try{f();console.log('ok -',n);}catch(e){fail++;console.log('FAIL -',n,'\n ',e.message);}}
console.log(fail?fail+' failed':'all '+tests.length+' pass');process.exitCode=fail?1:0;
