/* Answering hills 7.275: shapes and directions. The hills answer a shot from past the map's edge (soundscape.ts reliefGround:
   the world's ground there), a far ridge's answer is kept by its own place in time after the near slopes', a crag answers
   louder than a slope of soil (rock gives back nine tenths), and the country has its crags (landform.ts FINE.crag): bands of
   rock standing past 55 degrees, no tree on them. The echoes on ground made for the test (a stand-in no player sees: the
   rule is the battle's, the hills are this file's), the crags on the atlas's pass.  node tests/test-answering-7275.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
for(const f of ['atlas-time.js','atlas-place.js'])require(path.join(GAME,f));
const S=CinderSim.Simulation,AP=S.atlasPlace,T=globalThis.CinderAtlasTime,Wr=CinderWar;
/* the pass, before the page's globals are faked for the sound */
const rec=AP.record({x:-45,y:-427,land:'vir',name:'the pass'},T.t(2026,7,18,13,30,2),{0:{army:'coalition'},1:{army:'federation'}},'shaped',{});
S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'woodland',squads:3,mapSize:2000,
 armour:'none',transport:'none',fireSupport:'none',mode:'skirmish',scenario:'none',fires:'off',drones:0,atlas:rec};
const pass=new S(1);
globalThis.window=globalThis;
globalThis.document={readyState:'complete',querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},createElement:()=>({})};
Object.assign(globalThis,{playSound(){},enableAudio(){},updateVehicleAudio(){},audio:null,audioOn:true,W:1280,H:800,rotation:0,shotKey:()=>'m4a1_556'});
require(path.join(GAME,'soundscape.js'));
const R=CinderSoundscape.relief,M=R.model,dB=(g)=>20*Math.log10(g);
let n=0;const ok=(name,fn)=>{fn();n++;console.log('ok  ',name);};
let view=0;
const taps=(heightAt,world,map)=>{globalThis.sim={heightAt,worldGround:world||null,map:map||{w:1500,h:1500}};
 const L={x:1000+(++view)*.001,y:1000,z:1.62},p={x:L.x-2,y:1000,z:1.45};let c;const mv=M.moved;M.moved=.0001;for(let i=0;i<300;i++)c=R.reliefFrom(L.x,L.y,L.z);M.moved=mv;
 return R.reliefTaps(p,{listener:L,distance:2,inside:false},2,1.45,()=>1)||[];};

ok('a hillside past the map\'s edge answers, from the world\'s ground there; with the edge closed, it does not',()=>{
 /* the map flat to its edge at 1500 m; past it the world's ground rises 1 in 2 from 1700 m */
 const world=(x,y)=>x>1700?(x-1700)*.5:0;
 const open=taps(()=>0,world);M.beyond=false;const shut=taps(()=>0,world);M.beyond=true;
 console.log('     past the edge: '+open.map(t=>t[0].toFixed(2)+' s '+dB(t[1]).toFixed(1)+' dB').join(', '));
 assert.ok(open.length&&open.every(t=>t[0]>3.5&&t[0]<6),'no answer from 700 m off, past the edge');assert.equal(shut.length,0,'an answer with the edge closed');
});

ok('a far ridge\'s answer is kept after the near slopes\', by its own place in time',()=>{
 /* a valley's near side 150 m behind the ear and a ridge 1.4 km before him, both in his sight */
 const h=(x)=>x<850?(850-x)*.6:x>2400?(x-2400)*.6:0;
 const t=taps(h,null,{w:4000,h:4000});
 console.log('     '+t.map(q=>q[0].toFixed(2)+' s '+dB(q[1]).toFixed(1)+' dB').join(', '));
 assert.ok(t.some(q=>q[0]<1.2),'no near answer');assert.ok(t.some(q=>q[0]>7),'the far ridge\'s answer was lost to the near ones');
});

ok('a crag answers louder than a slope of soil: rock gives back nine tenths of what reaches it, and faces the ear',()=>{
 const cliff=taps((x)=>x>1500?Math.min(120,(x-1500)*3):0,null,{w:4000,h:4000}),soil=taps((x)=>x>1500?Math.min(120,(x-1500)*.6):0,null,{w:4000,h:4000});
 console.log('     a crag at 72 degrees: '+dB(cliff[0][1]).toFixed(1)+' dB, the same height of soil at 31: '+dB(soil[0][1]).toFixed(1)+' dB');
 assert.ok(dB(cliff[0][1])-dB(soil[0][1])>8,'the crag no louder');
});

ok('the pass has its crags: bands of rock past 55 degrees on some of its hillsides, and no tree on them',()=>{
 const H=(x,y)=>pass.heightAt(x,y),sl=(x,y)=>Math.hypot((H(x+5,y)-H(x-5,y))/10,(H(x,y+5)-H(x,y-5))/10);let all=0,rock=0;
 for(let y=20;y<1980;y+=10)for(let x=20;x<1980;x+=10){all++;if(sl(x,y)>1.43)rock++;}
 /* a tree's own footing, over 2 m (at a crag's foot or on its lip a tree grows, and the crag is in its 10 m) */
 const sl1=(x,y)=>Math.hypot((H(x+1,y)-H(x-1,y))/2,(H(x,y+1)-H(x,y-1))/2),onRock=pass.trees.filter(t=>sl1(t.x,t.y)>1.43).length;
 console.log('     '+(100*rock/all).toFixed(1)+' % of the pass steeper than 55 degrees; trees on it: '+onRock);
 assert.ok(rock/all>.005&&rock/all<.2,'crags: '+rock/all);assert.ok(onRock<=pass.trees.length*.002,'trees on the rock');
});
console.log('all '+n+' passed');
