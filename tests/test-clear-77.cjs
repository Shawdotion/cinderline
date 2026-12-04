/* Clear view 7.7: shapes and directions. Every tally a mission puts up over the battle is one the frame catches, so it can
   be folded and closed, and the page loads the frame after every file that makes one; the night pass sends a ground dark
   and ink light and keeps a colour's hue and its alpha; what is right for the night already (white letters, a dark
   backdrop, a coloured mark, a token) stays so; its twins sit under html.cv-night; AUTO goes dark by the battle's own
   light at dusk and at night, and not by day.
   node tests/test-clear-77.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=GAME+path.sep;
require(base+'clear-view.js');require(base+'night.js');
const C=globalThis.CinderClear,N=globalThis.CinderNight;
const tests=[];const test=(n,f)=>tests.push([n,f]);
/* A colour's OKLab, from what the pass writes. */
const lab=c=>{const m=c.match(/[\d.]+/g).map(Number);return N.lab(m[0],m[1],m[2]);};

test('every tally a mission puts up is caught by the frame, and the page loads the frame after them all',()=>{
 const html=fs.readFileSync(base+'index.html','utf8'),at=f=>html.indexOf('src="'+f+'"');
 const made=[];
 for(const f of fs.readdirSync(base).filter(f=>/-ui\.js$/.test(f))){
  const src=fs.readFileSync(base+f,'utf8');
  for(const m of src.matchAll(/(?:tally|after)\.id='(\w+)'/g))made.push([f,m[1]]);
 }
 assert.ok(made.length>=7,'the six tallies and the coast\'s aftermath: '+made.map(x=>x[1]).join(' '));
 for(const [f,id] of made){
  assert.ok(C.docks(id),id+' ('+f+') is framed, so it folds');
  assert.ok(at(f)>=0&&at(f)<at('clear-view.js'),f+' loads before clear-view.js');
 }
 for(const id of ['rvScreen','lfScreen','playHub','notesPanel'])assert.ok(!C.docks(id),id+' is a screen of its own, not framed');
});

test('the night pass: a ground goes dark, ink goes light, a line goes to a dark grey, hue and alpha kept',()=>{
 const g=N.recolour('rgba(247, 249, 248, 0.94)','ground');
 assert.ok(lab(g)[0]<.22,'the tallies\' pale ground goes dark: '+g);
 assert.ok(/, 0\.94\)$/.test(g),'its alpha kept: '+g);
 const ink=N.recolour('rgb(47, 63, 69)','ink');
 assert.ok(lab(ink)[0]>.7,'the heading ink goes light: '+ink);
 const line=N.recolour('1px solid #c3cfc8','line');
 assert.ok(line.startsWith('1px solid rgb(')&&lab(line.slice(10))[0]<.34,'a pale rule goes to a dark grey, the rest of the value kept: '+line);
 /* the hot case's warm ground stays warm, the friendly blue stays blue */
 const warm=lab(N.recolour('#f6e7df','ground')),blue=lab(N.recolour('#3c7fa0','ground'));
 assert.ok(warm[1]>0&&warm[2]>0,'a warm ground stays warm');
 assert.ok(blue[2]<-.03&&lab('rgb(60,127,160)')[0]>blue[0],'a blue button stays blue, darker');
 const grad=N.recolour('linear-gradient(rgba(249, 251, 248, 0.95), rgba(238, 242, 238, 0.91))','ground');
 assert.equal((grad.match(/rgba\(/g)||[]).length,2,'both stops of a gradient: '+grad);
 assert.ok(lab(grad.match(/rgba\([^)]*\)/)[0])[0]<.22);
});

test('what is right for the night already stays so, and a pale glow is put out',()=>{
 const white=N.recolour('rgb(255, 255, 255)','ink');
 assert.ok(lab(white)[0]>=.9,'white letters on a coloured button stay light, only taken off pure white: '+white);
 const back=N.recolour('#131d20','ground');
 assert.ok(lab(back)[0]<=lab('rgb(19,29,32)')[0]+1e-9,'a dark backdrop stays dark: '+back);
 assert.equal(N.recolour('inset 3px 0 0 #b0503f','shade'),null,'the red bar of a section in trouble is a mark, not a shadow');
 assert.ok(lab(N.recolour('inset 0 1px 0 rgb(255, 255, 255)','shade').slice(13))[0]<.2,'a white highlight is put out');
 assert.equal(N.recolour('var(--ui-line)','line'),null,'the tokens have night values of their own (clear.css)');
 assert.equal(N.recolour('none','ground'),null);
});

test('the twins sit under html.cv-night',()=>{
 assert.equal(N.twinSelector(':root'),'html.cv-night');
 assert.equal(N.twinSelector('html.booting #boot'),'html.cv-night.booting #boot');
 assert.equal(N.twinSelector('header .brand'),'html.cv-night header .brand','header is not html');
 assert.equal(N.twinSelector('body.ui-shell .a, .b:is(.c,.d) > i'),'html.cv-night body.ui-shell .a,html.cv-night .b:is(.c,.d) > i');
});

test('AUTO goes dark by the battle\'s own light: at dusk and at night, and not by day',()=>{
 for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
 const S=CinderSim.Simulation,light=tod=>{const s=Object.create(S.prototype);s.timeOfDay=tod;return s.ambientLight();};
 assert.ok(N.dark(light('night'))&&N.dark(light('dusk')),'night '+light('night')+', dusk '+light('dusk'));
 assert.ok(!N.dark(light('day')),'day '+light('day'));
});

let failed=0;
for(const [n,f] of tests){try{f();console.log('ok  ',n);}catch(e){failed++;console.log('FAIL',n,'\n  ',e.message);}}
console.log(tests.length-failed+' of '+tests.length);
process.exitCode=failed?1:0;
