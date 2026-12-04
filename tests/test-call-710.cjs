/* The call 7.0.10: shapes and directions. What a man gets out is what he was taught of indicating a target; what a mate
   believes follows the words said, not the truth; in a battle men call contacts and their mates hear them and look; off,
   nobody calls. node tests/test-call-710.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation,WM=S.mateWordModel;
const tests=[];const test=(n,f)=>tests.push([n,f]);
function battle(secs,until){S.settings={mode:'battle',mapSize:240,environment:'winter'};const s=new S(1);s.setAutoplay(true);for(let i=0;i<30*secs&&!(until&&until());i++)s.step(1/30);return s;}

test('the words are what he was taught to get out',()=>{
 const s=battle(1),u=s.units.find(v=>v.alive&&!v.vehicle),pt={x:u.x+150,y:u.y};
 const w=q=>s.mateWords(u,pt,null,q,false);
 assert.ok(w(.85).W.clock&&w(.85).W.range,'well taught: the clock and the range ('+w(.85).text+')');
 assert.ok(w(.65).W.clock&&w(.65).W.range&&!w(.65).W.feature,'the clock, the range and what');
 assert.ok(w(.45).W.clock&&!w(.45).W.range,'the clock and what');
 assert.ok(w(.3).W.quad&&!w(.3).W.clock,'a quarter: '+w(.3).text);
 assert.ok(w(.1).W.there,'barely: '+w(.1).text);
});

test('a mate believes the words, and fewer words put him further off',()=>{
 const s=battle(1),men=s.units.filter(v=>v.alive&&!v.vehicle&&v.team===0);
 const a=men[0],b=men.find(v=>v!==a&&v.squad===a.squad)||men[1];
 const pt={x:a.x+150,y:a.y+40};
 const heard=W=>{b.mk=null;const call={id:7,by:a.id,team:a.team,x:a.x,y:a.y,word:'MATES:contact',text:'',mates:{kind:'contact',by:a.id,team:a.team,x:pt.x,y:pt.y,words:W,what:'ENEMY',depth:9}};
  s.cqbHearCall(b,call,90);return b.mk&&b.mk.told;};
 const fine=heard({clock:true,range:true,d:150}),coarse=heard({quad:true,d:150}),none=heard({there:true});
 assert.ok(fine&&coarse,'both heard');
 assert.ok(fine.err<coarse.err,'a clock and a range ('+fine.err.toFixed(0)+' m) against a quarter alone ('+coarse.err.toFixed(0)+' m)');
 assert.ok(none&&none.there,'"THERE!" gives him the caller to look at, no place');
});

test('in a battle men call contacts, their mates hear them, and look',()=>{
 /* A word is lost under a report as loud as it at his ears (cqb-calls.ts), so a call is heard in a lull: the battle runs
    until one has been heard and looked at, two minutes at most. A fixed minute held only the lull this battle happened
    to have at 55 s; Right-handed 7.234's has its first at 88 s, seven calls before it each under 4 to 24 reports. */
 const st={...WM.stats};battle(120,()=>WM.stats.heard>st.heard&&WM.stats.eyes>st.eyes);
 assert.ok(WM.stats.calls>st.calls,'calls ('+(WM.stats.calls-st.calls)+')');
 assert.ok(WM.stats.heard>st.heard,'heard by mates ('+(WM.stats.heard-st.heard)+')');
 assert.ok(WM.stats.eyes>st.eyes,'and their eyes went there');
});

test('off, nobody calls',()=>{
 WM.on=false;const c=WM.stats.calls;
 try{battle(40);assert.equal(WM.stats.calls,c);}finally{WM.on=true;}
});

let fail=0;for(const [n,f] of tests){try{f();console.log('ok -',n);}catch(e){fail++;console.log('FAIL -',n,'\n ',e.message);}}
console.log(fail?fail+' failed':'all '+tests.length+' pass');process.exitCode=fail?1:0;
