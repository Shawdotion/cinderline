/* Speed 7.3, move (S.speedMove): the same battle, for less. Shape and direction: that what was made faster is in its
   fast form (one layout for the men of a battle, no field the battle gains after it is made, the battle's methods
   still its prototype's own), that a trunk gone to NaN is the same NaN whichever of the engine's compilers steps it,
   and that a battle fought with the switch off, on, and turned off and on at every step is the same battle to the bit. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),v8=require('node:v8');
v8.setFlagsFromString('--allow-natives-syntax');
const sameMap=new Function('a','b','return %HaveSameMap(a,b)'),isFast=new Function('o','return %HasFastProperties(o)');
const tier={
 prepare:new Function('f','%PrepareFunctionForOptimization(f)'),deopt:new Function('f','%DeoptimizeFunction(f)'),
 maglev:new Function('f','%OptimizeMaglevOnNextCall(f)'),turbofan:new Function('f','%OptimizeFunctionOnNextCall(f)')
};
const base=GAME+'/';
/* senses.js's own stepBody, taken before the files after it wrap it: the function the compilers are asked to build. */
let body=null;
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;require(base+f);if(f==='senses.js')body=CinderSim.Simulation.prototype.stepBody;
}
const S=CinderSim.Simulation,P=S.prototype,SM=S.speedMove;
const SET={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:1,factions:['coalition','federation'],
 environment:'woodland',mode:'skirmish',mapSize:240,squads:6,armour:'auto',transport:'seeded',fireSupport:'combined'};
const f64=new Float64Array(1),u32=new Uint32Array(f64.buffer);
function fight(seed,secs,each){
 S.settings=JSON.parse(JSON.stringify(SET));
 const s=new S(seed);s.setAutoplay(true);
 let h=0x811c9dc5;
 const mixU=v=>{h^=v;h=Math.imul(h,16777619)>>>0;},mixS=v=>{const t=String(v);for(let i=0;i<t.length;i++)mixU(t.charCodeAt(i));mixU(0x7f);};
 const mixN=v=>{if(typeof v!=='number'){mixS(v);return;}f64[0]=v;mixU(u32[0]);mixU(u32[1]);};
 const made=new Set(Object.keys(s));
 for(let i=0;i<secs*30&&!s.result;i++){if(each)each(i);s.step(1/30);
  for(const u of s.units){mixN(u.x);mixN(u.y);mixN(u.hp);mixN(u.facing);mixN(u.head);mixN(u.fatigue);mixS(u.alive);mixS(u.posture);mixS(u.intent);mixS(u.aimTarget);}}
 return{s,digest:h.toString(16),made};
}
let n=0;
function test(name,f){f();n++;console.log('ok '+n+' - '+name);}

test('A trunk gone to NaN is the same NaN whichever compiler steps it',()=>{
 /* As the stronghold's holders are (their holdFace is a point, read here as a bearing): a wish that is an object, a
    look that is a string, a trunk and a head already NaN. Two NaNs then meet in a sum, and switched off the middle
    compiler keeps the left-hand one where the others keep the right. */
 SM.on=true;
 S.settings=JSON.parse(JSON.stringify(SET));
 const s=new S(5);s.setAutoplay(true);s.step(1/30);
 const u=s.units.find(v=>!v.vehicle&&v.alive&&v._body);
 assert(u,'nobody to step');
 u32[1]=0xfff80000;u32[0]=0;const NN=f64[0];
 const bits=v=>{f64[0]=v;return u32[1].toString(16);};
 const once=()=>{
  Object.assign(u,{facing:NN,head:NN,_wish:{x:u.x+5,y:u.y},_look:'[object Object]0.25',_lookAt:null,_lookRel:false,_turnTo:null,
   aimTarget:null,_aimPoint:null,fireAt:null,seen:[],path:[],holdFace:null,_bodyLook:null,_px:u.x,_py:u.y});
  body.call(s,u,1/30);
  return bits(u.facing)+' '+bits(u.head);
 };
 tier.deopt(body);tier.prepare(body);
 const got={interpreter:once()};once();
 tier.maglev(body);got.maglev=once();
 tier.turbofan(body);got.turbofan=once();
 assert.equal(got.interpreter,'7ff80000 fff80000','the trunk and the head are not the NaNs 7.2 gives them');
 assert.equal(got.maglev,got.interpreter,'the middle compiler gives another NaN');
 assert.equal(got.turbofan,got.interpreter,'the top compiler gives another NaN');
});

test('Switched on, the men keep one layout, the battle gains no field after it is made, and its methods stay its own',()=>{
 SM.on=true;
 const {s,made}=fight(3,20);
 const men=s.units.filter(u=>!u.vehicle);
 assert(men.length>40);
 assert(men.every(u=>sameMap(u,men[0])),'the men of the battle came to have more than one layout');
 const added=Object.keys(s).filter(k=>!made.has(k));
 assert.deepEqual(added,[],'the battle gained fields after it was made (add them to battleShape, soldier-shape.js)');
 assert(isFast(s),'the battle is a slow object');
 assert.equal(Object.getPrototypeOf(P),Object.prototype,'the battle\'s methods were moved off its prototype');
 assert(Object.prototype.hasOwnProperty.call(P,'stepBody'),'the battle\'s methods were moved off its prototype');
});

test('The same battle to the bit: off, on, and turned off and on at every step',()=>{
 SM.on=false;const off=fight(2,12).digest;
 SM.on=true;const on=fight(2,12).digest;
 const flip=fight(2,12,i=>{SM.on=i%2===0;}).digest;SM.on=true;
 assert.equal(on,off,'switched on, another battle');
 assert.equal(flip,off,'switched at every step, another battle');
});
console.log(n+' passed');
