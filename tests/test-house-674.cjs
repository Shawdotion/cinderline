/* The House 6.7.4 (UPDATE-HOUSE-674.md). Shapes and directions; a few seconds.
   - the House's soldier makes for the stair: his book (modern infantry, alone:false) does not have a man clear alone;
     off, he clears as a section of one; a book that lets a man go alone still clears
   - an engineer strikes with the gun in his hands (the carbine's butt, the bayonet on it, the pistol drawn), the spade
     from his belt only once the gun is gone; off, the spade
   - going quiet, he walks up on one that is not coming and lets one come that is; off, he waits on both; the switches
     are listed
   node tests/test-house-674.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/',html=fs.readFileSync(base+'index.html','utf8');
for(const f of [...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1])){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,P=S.prototype;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const house=seed=>{S.settings={squads:3,mapSize:120,mode:'survival',scenario:'house'};const s=new S(seed);s.setAutoplay(true);return s;};
const run=(s,secs)=>{for(let i=0;i<secs*30&&!s.result;i++)s.step(1/30);return s;};

test('The House\'s soldier makes for the stair; off, he clears alone; a book that lets a man go alone clears',()=>{
 const look=(on,book)=>{
  S.cqbAloneModel.on=on;const was=P.cqbPlaybook;
  if(book)P.cqbPlaybook=function(x){const r=was.call(this,x);return r&&{...r,key:book,book:S.cqbForces[book]};};
  try{const s=run(house(9),12),Q=s.sectionAI.LONE&&s.sectionAI.LONE.cqc;
   return{alone:s.cqbHouseRun&&s.cqbHouseRun.alone,clearing:!!(Q&&Q.task==='house:0')};}
  finally{S.cqbAloneModel.on=true;P.cqbPlaybook=was;}};
 const on=look(true),off=look(false),civ=look(true,'civ');
 assert(on.alone==='infModern'&&!on.clearing,'modern infantry alone does not clear: '+JSON.stringify(on));
 assert(off.clearing,'off, he clears as a section of one (6.6): '+JSON.stringify(off));
 assert(S.cqbForces.civ.alone===true&&civ.clearing,'a book that lets a man go alone clears: '+JSON.stringify(civ));
});

test('An engineer strikes with the gun in his hands; the spade only once it is gone; off, the spade',()=>{
 const s=house(9);s.step(1/30);const m=s.units[0],H=S.meleeHandsModel;
 assert.equal(m.weapon,'ENGINEER');
 const obj=f=>{const keep={b:m.bayonetFixed,a:m.activeSlot,d:m._grDisarmed};f&&f();try{return s.meleeObjOf(m);}
  finally{m.bayonetFixed=keep.b;m.activeSlot=keep.a;m._grDisarmed=keep.d;}};
 assert.equal(obj(),'riflebutt','his carbine up: its butt');
 assert.equal(obj(()=>{m.bayonetFixed=true;}),'bayonet','the bayonet fixed on it');
 assert.equal(obj(()=>{m.activeSlot='secondary';}),'pistol','his pistol drawn');
 assert.equal(obj(()=>{m._grDisarmed={key:'riflebutt',t:0,slot:'primary'};}),'etool','the carbine taken: the spade');
 H.on=false;try{assert.equal(obj(),'etool','off: the class\'s spade (6.6)');}finally{H.on=true;}
 S.settings={squads:3,mapSize:120,mode:'survival'};const b=new S(9);
 for(const u of b.units)if(u.team===0&&!u.zombie&&u.weapon==='ENGINEER')assert.equal(b.meleeObjOf(u),'riflebutt','an engineer in a siege');
});

test('Going quiet, he walks up on one that is not coming and lets one come that is; off, he waits; the switches are listed',()=>{
 const rung=S.meleeRungs.get('quiet'),L=S.meleeLetComeModel;
 const at=(on,coming)=>{
  const s=run(house(9),1),m=s.units[0],v=s.infectedAll().find(z=>z.alive);
  Object.assign(v,{x:m.x+4,y:m.y,_speed:coming?1:0,_travel:Math.PI,angle:Math.PI,path:[]});
  m.meleeIntent={kind:'quiet',on:v.id,since:s.time,until:s.time+30,rev:s.time+10,key:'riflebutt',reach:1};
  L.on=on;try{rung.call(s,m,{sim:s,role:'soldier',now:s.time});}finally{L.on=true;}
  return m.intent||'';};
 assert.match(at(true,false),/walking up on it/,'one standing 4 m off: he walks up on it');
 assert.match(at(true,true),/letting it come/,'one coming at him: he lets it come');
 assert.match(at(false,false),/letting it come/,'off: he waits on the one standing (6.6)');
 for(const n of ['meleeHandsModel','meleeLetComeModel'])assert(S.meleeSwitches.includes(n)&&S.livingSwitches.includes(n),n);
 assert(S.livingSwitches.includes('cqbAloneModel')&&S.cqb2Switches.includes('cqbAloneModel'),'cqbAloneModel');
});

let ok=0;const t0=Date.now();
for(const [n,f] of tests){try{f();ok++;console.log('ok  ',n);}catch(e){console.log('FAIL',n,'\n     ',e.message);}}
console.log(ok+' of '+tests.length+' passed in '+((Date.now()-t0)/1000).toFixed(1)+' s');
process.exitCode=ok===tests.length?0:1;
