/* The door 7.4.4: shapes and directions. No bench seat in the door; and on the river raid (seed 11, to 170 s, the transports
   in and their men out) the door guns fire bursts of many rounds, never with one of the raid within a metre of the line
   and low enough to be hit (the gunner's own lane is one to two metres by his training).
   node tests/test-doorgun-744.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation,RS=CinderRotors,C=RS.cabins.mi8;
const tests=[];const test=(n,f)=>tests.push([n,f]);

test('no bench seat in the door, and every seat in the cabin',()=>{
 const door=C.holes.find(q=>q.key==='door');
 for(let i=0;i<20;i++){
  const [x,y]=RS.seatAt(i);
  if(y>0)assert.ok(x+.24<=door.x[0]||x-.24>=door.x[1],'seat '+i+' at x '+x.toFixed(2)+' is in the door ('+door.x+')');
  assert.ok(x-.24>=C.aft&&x+.24<=C.fore,'seat '+i+' in the cabin');
 }
});

test('the door guns fire bursts of many rounds, and never over one of their own',()=>{
 S.settings=JSON.parse(JSON.stringify(S.riverSettings({seed:11})));
 const s=new S(11);s.setAutoplay(true);
 const dt=s.stepSeconds||1/60,last=new Map();let bursts=0,rounds=0,over=0;
 while(s.time<170&&!s.result){
  s.step(dt);
  for(const h of s.rotors){
   const G=h.guns&&h.guns[0],g=h.type.guns&&h.type.guns[0];if(!G||!g||h.type.role!=='transport')continue;
   const L=last.get(h)||{f:G.fired,b:G.burstFrom};
   if(G.burstFrom!=null&&G.burstFrom!==L.b)bursts++;
   const df=G.fired-L.f,u=G.target!=null?s.unitById(G.target):null;
   if(df>0&&u){
    rounds+=df;
    const from=RS.toWorld(h,s.rotorBase(h),g.at),az=s.heightAt(u.x,u.y)+.9,dx=u.x-from.x,dy=u.y-from.y,l2=dx*dx+dy*dy;
    for(const m of s.units){
     if(!m.alive||m.team!==h.team||m.aboardHost)continue;
     const t=((m.x-from.x)*dx+(m.y-from.y)*dy)/l2;if(t<=0||t>=1)continue;
     if(from.z+(az-from.z)*t-s.heightAt(m.x,m.y)>2.5)continue;
     if(Math.hypot(from.x+dx*t-m.x,from.y+dy*t-m.y)<.8){over+=df;break;}
    }
   }
   last.set(h,{f:G.fired,b:G.burstFrom});
  }
 }
 assert.ok(bursts>=3,'bursts by 170 s: '+bursts);
 assert.ok(rounds/bursts>=5,'rounds a burst: '+(rounds/bursts).toFixed(1));
 assert.equal(over,0,'rounds fired with one of ours within 0.8 m of the line: '+over);
});

let failed=0;
for(const [n,f] of tests){try{f();console.log('ok  ',n);}catch(e){failed++;console.log('FAIL',n,'\n     ',e.message);}}
console.log(failed?failed+' of '+tests.length+' failed':'all '+tests.length+' passed');
process.exit(failed?1:0);
