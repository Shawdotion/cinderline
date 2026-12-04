/* Suite trust 7.133: shapes and directions of this edition's own changes to the game (UPDATE-SUITETRUST-7133.md). The
   rest of the edition is the suite itself: the tests it mended say in their own comments which edition moved them, and
   pass. These check what is new: a town's streets are kerbed, not ditched; the Union has a book of its own; the battle
   setup opens with no traffic; and the simulation's count of Math's transcendentals goes down, never up.
   A few seconds. node tests/test-suitetrust-7133.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation,RB=S.roadBeds;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const battle=(env,seed)=>{S.settings={mode:'battle',mapSize:240,environment:env};return new S(seed);};
const drained=s=>(s.roads||[]).filter(r=>RB.drainsOn(s)&&RB.drainOf(s,r)).length;

test('A made road in an urban battle or a living town is a street, kerbed, with no open ditch; a country road is ditched',()=>{
 const D=S.roadDrainModel;assert.equal(D.streets,true,'the part is on');
 const u=battle('urban',3),w=battle('winter',3);
 assert(u.roads.length>0&&w.roads.length>0,'roads to look at');
 assert.equal(drained(u),0,'an urban battle\'s streets drained by gullies, not ditches');
 assert(drained(w)>0,'the country\'s made roads keep their verge and ditch');
 S.settings=S.firstNightSettings('small');const fn=new S(1);
 assert.equal(drained(fn),0,'FIRST NIGHT\'s streets the same');
 /* off: every made road drained, as 7.61 to 7.132 had it */
 D.streets=false;try{const u2=battle('urban',3);assert.equal(drained(u2),u2.roads.length,'off, the streets ditched as before');}finally{D.streets=true;}
});

test('The Union has its own book: its ranks, its callsigns, its flag, not the Compact\'s',()=>{
 const A=S.armies.usa,C=S.armies.coalition;
 assert(A&&A.name===S.factions.usa.name,'S.armies.usa, named as its faction');
 assert.equal(S.rankTitleFor('usa','SGT'),'Staff Sergeant');assert.notEqual(S.rankTitleFor('usa','SGT'),S.rankTitleFor('coalition','SGT'));
 assert.notDeepEqual(A.callsigns.family,C.callsigns.family,'callsigns of its own');
 assert(!S.armyOrder.includes('usa')&&!(S.factionOrder||[]).includes('usa'),'still not offered for a skirmish');
});

test('The battle setup opens with no traffic; the rest is a click away',()=>{
 const ui=fs.readFileSync(path.join(GAME,'battlefield-ui.js'),'utf8');
 const sel=(ui.match(/<select id="traffic">([\s\S]*?)<\/select>/)||[])[1]||'';
 assert(/<option value="none" selected>/.test(sel),'None is the one selected');
 assert.equal((sel.match(/ selected/g)||[]).length,1,'and only it');
 for(const k of ['light','moderate','heavy','jammed'])assert(sel.includes('value="'+k+'"'),k+' still offered');
});

test('The simulation\'s Math transcendentals are listed, and none is added (the follow-up moves them onto CinderDMath)',()=>{
 const L=JSON.parse(fs.readFileSync(path.join(GAME,'../tests/test-living-2-exact-math.json'),'utf8')).per;
 const total=Object.values(L).reduce((a,b)=>a+b,0);
 /* 577 at Typed 7.128; Rush 7.132 added two in ragdoll.js (handDown) */
 assert(total>0&&total<=579,'579 at Gunners 7.131, fewer as they move: '+total);
});

let ok=0;for(const [n,f] of tests){try{f();ok++;console.log('PASS '+n);}catch(e){console.log('FAIL '+n+'\n  '+e.message);}}
console.log(ok+' of '+tests.length+' passed');process.exitCode=ok===tests.length?0:1;
