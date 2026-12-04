/* At grips 7.0.11: shapes and directions. In the Hold a man of the band goes to a mate the dead have hold of, by what his
   people teach of it: knights are sent to the holder's open side, townsfolk close up as the station has them; off, nobody is sent.
   node tests/test-grips-711.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation,G=S.mateGripsModel;
const tests=[];const test=(n,f)=>tests.push([n,f]);
function hold(people,seed,secs){S.settings=S.holdSettings({band:{people,kit:'armed',n:8},foe:'dead',place:seed%2?'churchyard':'green',seed});
 const s=new S(seed);s.setAutoplay(true);for(let i=0;i<30*secs&&!s.result;i++)s.step(1/30);return s;}
const snap=()=>({go:G.stats.go,station:G.stats.station,flank:G.stats.flank});

test('a held mate draws men of the band to him',()=>{
 const a=snap();for(const sd of [1,2])hold('knights',sd,150);
 assert.ok(G.stats.go>a.go,'men went ('+(G.stats.go-a.go)+')');
});

test('knights are sent to the open side; townsfolk keep the station\'s own crowding',()=>{
 const k0=snap();for(const sd of [1,2])hold('knights',sd,150);const k={go:G.stats.go-k0.go,flank:G.stats.flank-k0.flank};
 const t0=snap();for(const sd of [1,2])hold('townsfolk',sd,150);const t={go:G.stats.go-t0.go,flank:G.stats.flank-t0.flank};
 assert.ok(k.go>0&&k.flank/k.go>.5,'knights mostly flank ('+k.flank+' of '+k.go+')');
 assert.ok(t.go<k.go,'townsfolk are not sent out of it ('+t.go+' against '+k.go+')');
});

test('off, nobody is sent',()=>{
 G.help=false;const a=snap();
 try{hold('knights',1,90);assert.equal(G.stats.go+G.stats.station,a.go+a.station);}finally{G.help=true;}
});

let fail=0;for(const [n,f] of tests){try{f();console.log('ok -',n);}catch(e){fail++;console.log('FAIL -',n,'\n ',e.message);}}
console.log(fail?fail+' failed':'all '+tests.length+' pass');process.exitCode=fail?1:0;
