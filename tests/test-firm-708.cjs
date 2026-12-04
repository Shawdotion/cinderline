/* Go firm 7.0.8: shapes and directions. The contact drill is in a man as his force taught it and as much as he has
   drilled it, and what fear leaves him of it; men walking while a mate fights go firm in a battle, and a townsman, who
   was never taught it, does not; off, nobody does. node tests/test-firm-708.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation,FM=S.mateFirmModel;
const tests=[];const test=(n,f)=>tests.push([n,f]);
function battle(secs){S.settings={mode:'battle',mapSize:240,environment:'winter'};const s=new S(1);s.setAutoplay(true);for(let i=0;i<30*secs;i++)s.step(1/30);return s;}

test('the drill is in him by what he was taught and drilled; the better trained can use more of it',()=>{
 const s=battle(1);
 const men=s.units.filter(u=>u.alive&&!u.vehicle&&s.mateContactRec(u));
 const tr=u=>s.ensurePerson(u).training||0;
 const lo=men.filter(u=>tr(u)<.5),hi=men.filter(u=>tr(u)>=.65);
 const mean=(l,f)=>l.reduce((a,u)=>a+f(u),0)/l.length;
 assert.ok(lo.length&&hi.length,'both ends in the battle');
 assert.ok(mean(hi,u=>s.mateContactRec(u).a)>mean(lo,u=>s.mateContactRec(u).a),'the better trained have drilled it more');
 assert.ok(mean(hi,u=>s.mateContactA(u))>mean(lo,u=>s.mateContactA(u)),'and can use more of it');
 for(const u of men)assert.ok(s.mateContactA(u)<=s.mateContactRec(u).k+1e-9,'fear only takes away');
});

test('in a battle men walking while a mate fights go firm',()=>{
 const before=FM.stats.firm;const s=battle(90);
 assert.ok(FM.stats.firm>before,'some went firm ('+(FM.stats.firm-before)+')');
 assert.ok(s.units.some(u=>u.firm&&(u.firm.kind==='firm'||u.firm.kind==='flat'))||FM.stats.ended['fight over']>0,'and held it, or the fight ended');
});

test('a townsman was never taught it',()=>{
 const s=battle(1);const u=s.units.find(v=>v.alive&&!v.vehicle);
 u._mkRec=undefined;const f0=s.cqbForceOf;s.cqbForceOf=()=>({force:'civ',era:'modern',years:0});
 try{assert.equal(s.mateContactRec(u).k,0);assert.equal(s.mateContactA(u),0);}finally{s.cqbForceOf=f0;u._mkRec=undefined;}
});

test('off, nobody goes firm',()=>{
 FM.on=false;const before=FM.stats.firm+FM.stats.flat+FM.stats.walk;
 try{battle(60);assert.equal(FM.stats.firm+FM.stats.flat+FM.stats.walk,before);}finally{FM.on=true;}
});

let fail=0;for(const [n,f] of tests){try{f();console.log('ok -',n);}catch(e){fail++;console.log('FAIL -',n,'\n ',e.message);}}
console.log(fail?fail+' failed':'all '+tests.length+' pass');process.exitCode=fail?1:0;
