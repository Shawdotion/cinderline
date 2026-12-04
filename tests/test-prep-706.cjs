/* Sooner 7.0.6: shapes and directions. The horde's time before it is one to three minutes, by default and in every
   battle offered at a click, and the first of them reach the town about when the form says; the tally can be minimised
   to a line or closed to a chip. node tests/test-prep-706.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);

test('one to three minutes, by default and in every battle at a click',()=>{
 assert.ok(S.hordeDefaults.prep>=1&&S.hordeDefaults.prep<=3,'the default ('+S.hordeDefaults.prep+')');
 const ui=fs.readFileSync(path.join(GAME,'horde-ui.js'),'utf8');
 const preps=[...ui.slice(ui.indexOf('const BATTLES'),ui.indexOf('const PREP')).matchAll(/prep:([\d.]+)/g)].map(m=>+m[1]);
 assert.ok(preps.length>=9,'the battles read ('+preps.length+')');
 for(const p of preps)assert.ok(p>=1&&p<=3,'a battle at '+p+' minutes');
 /* (The roof 7.147) horde-ui.js is built from TypeScript: `const PREP: any={` is `const PREP     ={` there */
 const form=ui.match(/const PREP\s*=\{([^}]*)\}/)[1];
 for(const m of form.matchAll(/(\d+):/g))assert.ok(+m[1]<=3,'the form offers '+m[1]+' minutes');
});

test('the first of them reach the town about when it says',()=>{
 S.settings=JSON.parse(JSON.stringify(S.hordeSettings({who:'survivors',horde:60,side:'east',map:'small',country:'quiet'},44)));
 const s=new S(44);s.setAutoplay(true);
 let first=null;for(let i=0;i<30*240&&first==null;i++){s.step(1/30);if(s.outbreak.hd.report&&s.outbreak.hd.report.on>0)first=s.time;}
 assert.ok(first!=null&&first>=80&&first<=170,'the first in at '+(first&&first.toFixed(0))+' s with two minutes given');
});

test('the tally can be minimised to a line and closed to a chip',()=>{
 const ui=fs.readFileSync(path.join(GAME,'horde-ui.js'),'utf8');
 assert.ok(/setView\('min'\)|view==='min'\?'full':'min'/.test(ui)&&/setView\('closed'\)/.test(ui)&&/hzChip/.test(ui));
});

let fail=0;for(const [n,f] of tests){try{f();console.log('ok -',n);}catch(e){fail++;console.log('FAIL -',n,'\n ',e.message);}}
console.log(fail?fail+' failed':'all '+tests.length+' pass');process.exitCode=fail?1:0;
