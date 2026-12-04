/* Living 1 — households as groups (LIVING-PLAN §8.6, D, with A's barricades on the map): shape and direction, several
   households a check, majorities, never golden numbers; under two minutes on one core.

   - every household of two or more is one group at set-up, and nobody is in two;
   - leaders' presence is above their group's mean more often than chance gives;
   - households of two or more able adults bar a doorway before the first infected reaches it more often than people
     alone;
   - the time until the first infected is inside a household's rooms is longer when its doors are barred than with
     groups off;
   - a member with kin known to be elsewhere starts a GO TO KIN more often than one without;
   - households join an armed neighbour's spot more often than an unarmed one's.

   The scenes are set by giving people what they would know (a scream next door, a man at the door) and letting them
   decide; nothing is chosen for them. node tests/test-living-1-groups.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
const S=CinderSim.Simulation;
const PK=S.townPlaceKinds,ST=S.townStates,FR=S.townFrameCode;
let n=0;const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const report={};
const home=(town,pid)=>S.townPlace(PK.dwelling,town.reg.persons.home[pid]);
const atHome=(town,i)=>{const P=town.reg.persons;return P.home[i]>=0&&S.townPlaceOf(town,i)===home(town,i);};
/* A quiet town at 21:30, nobody infected yet. */
function quiet(seed,N){const town=S.townBuild({seed,population:N||5000});S.townRun(town,town.clock.t+90*60,60);return town;}
/* What a household hears: a scream and a struggle next door, and it is the dead (they saw it through the window). */
function warn(town,hh,t,alarm){
 const P=town.reg.persons,key=S.townPlace(PK.dwelling,hh.dwelling),cell=S.townPlaceCell(town,key),story=S.townNewStory(town);
 for(const m of hh.members){if(P.state[m]>ST.exposed||!atHome(town,m))continue;P.asleep[m]=0;
  S.townLearn(town,m,{story,kind:'attack',cell,n:2,frame:FR.dead,conf:1,channel:'eye',from:-1,alarm:alarm||.95},t);}
 S.townRefreshLights(town,hh.id);
}
/* One of the infected at a household's door at time t: a person from far off, turned, in the street there. */
function atDoor(town,hh,t,used){
 const P=town.reg.persons,key=S.townPlace(PK.dwelling,hh.dwelling),cell=S.townPlaceCell(town,key);
 for(let i=town.reg.count-1;i>=0;i--){
  if(used.has(i)||P.state[i]!==ST.well||P.age[i]<20||P.age[i]>60||P.hh[i]===hh.id||!atHome(town,i))continue;
  used.add(i);
  S.townMove(town,i,S.townPlace(PK.cell,cell));S.townTurnRow(town,i,t,[],-1);P.tgt[i]=-1;
  const C=S.townContactState(town);if(C.stepAt)delete C.stepAt[i];
  S.townStartBreach(town,i,key,t,[]);
  return i;
 }
 return-1;
}
const households=(town,f)=>town.reg.households.filter(hh=>hh.members.every(m=>atHome(town,m))&&f(hh));
const ableAdults=(town,hh)=>hh.members.filter(m=>town.reg.persons.age[m]>=18&&S.townAble(town,m)).length;

test('Every household of two or more is one group at set-up, and nobody is in two',()=>{
 const town=S.townBuild({seed:2,population:6000});
 const seen=new Map();
 for(const G of town.reg.groups)for(const m of G.members){assert(!seen.has(m),'person '+m+' in two groups');seen.set(m,G.id);}
 for(const hh of town.reg.households){
  const G=town.reg.groups[hh.group];assert(G,'household '+hh.id+' has its group');
  assert.deepEqual(G.members.slice().sort((a,b)=>a-b),hh.members.slice().sort((a,b)=>a-b),'the group is the household');
  for(const m of hh.members)assert.equal(town.reg.persons.group[m],G.id);
 }
});

test('Leaders\' presence is above their group\'s mean more often than chance gives',()=>{
 const town=S.townBuild({seed:3,population:8000}),P=town.reg.persons;
 let above=0,randAbove=0,groups=0;
 for(const G of town.reg.groups){
  const adults=G.members.filter(m=>P.age[m]>=18);if(adults.length<2||G.leader<0)continue;groups++;
  const mean=adults.reduce((s,m)=>s+P.presence[m],0)/adults.length;
  if(P.presence[G.leader]>mean)above++;
  const r=adults[(G.id*7)%adults.length];if(P.presence[r]>mean)randAbove++;
 }
 report.leaders={groups,above:+(above/groups).toFixed(3),chance:+(randAbove/groups).toFixed(3)};
 assert(groups>300,'groups with two adults or more');
 assert(above/groups>randAbove/groups+.05,'leaders stand out ('+(above/groups).toFixed(2)+' against '+(randAbove/groups).toFixed(2)+')');
});

/* The doors: warned households, and one of them at the door four minutes on. Shared by the next two checks. */
let DOORS=null;
function doors(){
 if(DOORS)return DOORS;
 const out={};
 for(const groupsOn of [true,false]){
  S.townGroupsModel.on=groupsOn;
  try{
   const town=quiet(4,6000),t0=town.clock.t,P=town.reg.persons;
   const pairs=households(town,hh=>ableAdults(town,hh)>=2&&town.plan.buildings[town.plan.dwellings[hh.dwelling].building].kind==='house').slice(0,100);
   const alone=households(town,hh=>hh.members.length===1&&ableAdults(town,hh)===1&&town.plan.buildings[town.plan.dwellings[hh.dwelling].building].kind==='house').slice(0,100);
   for(const hh of [...pairs,...alone])warn(town,hh,t0);
   S.townRun(town,t0+240,5);
   const barredBy=hh=>S.townLogFind(town,['barred'],e=>e.place===S.townPlace(PK.dwelling,hh.dwelling)).length>0;
   const pairsBarred=pairs.filter(barredBy).length,aloneBarred=alone.filter(barredBy).length;
   const used=new Set();
   for(const hh of pairs)atDoor(town,hh,town.clock.t,used);
   const tDoor=town.clock.t;
   S.townRun(town,tDoor+40*60,10);
   const inside={},barred=[];
   for(const hh of pairs){const e=S.townLogFind(town,['breach'],e=>e.place===S.townPlace(PK.dwelling,hh.dwelling))[0];inside[hh.id]=e?e.t-tDoor:Infinity;if(barredBy(hh)||hh.barring||hh.barred)barred.push(hh.id);}
   out[groupsOn?'on':'off']={pairs:pairs.length,alone:alone.length,pairsBarred,aloneBarred,inside,barred};
  }finally{S.townGroupsModel.on=true;}
 }
 return DOORS=out;
}

test('Households of two or more able adults bar a doorway before the infected reaches it more often than people alone',()=>{
 const D=doors().on;
 report.barring={pairs:[D.pairsBarred,D.pairs],alone:[D.aloneBarred,D.alone]};
 assert(D.pairs>=60&&D.alone>=60,'enough of each');
 assert(D.pairsBarred/D.pairs>D.aloneBarred/D.alone,'pairs bar sooner ('+D.pairsBarred+'/'+D.pairs+' against '+D.aloneBarred+'/'+D.alone+')');
 assert(D.pairsBarred>0,'some bar');
});

test('The first infected is inside later where doors are barred than with groups off',()=>{
 const D=doors();
 const med=a=>{const b=a.slice().sort((x,y)=>x-y);return b[Math.floor(b.length/2)];};
 /* The same households (the same town, the same seed): those that barred their doors with groups on, against
    themselves with groups off. */
 const B=D.on.barred.filter(id=>id in D.off.inside);
 assert(B.length>=10,'households that barred ('+B.length+')');
 const on=med(B.map(id=>D.on.inside[id])),off=med(B.map(id=>D.off.inside[id]));
 report.inside={households:B.length,on:on===Infinity?'held':Math.round(on),off:off===Infinity?'held':Math.round(off),offBarred:D.off.pairsBarred};
 assert.equal(D.off.pairsBarred,0,'with groups off nobody bars a door');
 assert(on>off,'inside later with groups ('+on+' s) than without ('+off+' s)');
});

test('A member with kin known to be elsewhere goes to them more often than one without',()=>{
 const town=quiet(6,8000),t0=town.clock.t,P=town.reg.persons;
 const away=[],together=[];
 for(const hh of town.reg.households){
  const adults=hh.members.filter(m=>P.age[m]>=25&&P.age[m]<60&&atHome(town,m)&&S.townAble(town,m));if(!adults.length)continue;
  const elsewhere=hh.members.some(m=>!atHome(town,m)&&P.state[m]===ST.well);
  (elsewhere?away:together).push(adults[0]);
 }
 const A=away.slice(0,120),B=together.slice(0,120);
 /* Both hear the same thing: an attack in the street where the absent one is, or near home for the rest. */
 for(const pid of [...A,...B]){
  const hh=S.townHousehold(town,pid),far=hh.members.find(m=>!atHome(town,m)&&P.state[m]===ST.well);
  const cell=far!=null?S.townPlaceCell(town,S.townPlaceOf(town,far)):S.townPlaceCell(town,home(town,pid));
  S.townLearn(town,pid,{kind:'attack',cell,n:3,frame:FR.dead,conf:1,channel:'phone',from:-1,alarm:.9},t0);
 }
 S.townRun(town,t0+300,5);
 const went=list=>list.filter(pid=>S.townLogFind(town,['decided'],e=>e.pid===pid&&e.item===S.townOptionCode('GOTO_KIN')).length>0).length;
 const a=went(A),b=went(B);
 report.kin={away:[a,A.length],together:[b,B.length]};
 assert(A.length>=60&&B.length>=60,'enough of each');
 assert(a/A.length>b/B.length+.05,'with kin elsewhere, more go for them ('+a+'/'+A.length+' against '+b+'/'+B.length+')');
});

test('Households join an armed neighbour\'s spot more often than an unarmed one\'s',()=>{
 const town=quiet(8,8000),t0=town.clock.t,P=town.reg.persons;
 /* Spots: households that hold their house (they decided to, warned), half with a gun in the house and half without. */
 const cand=households(town,hh=>ableAdults(town,hh)>=2&&hh.nb.length>=3);
 const armed=[],unarmed=[];const taken=new Set();
 for(const hh of cand){
  if(taken.has(hh.id)||hh.nb.some(x=>taken.has(x)))continue;
  const want=armed.length<=unarmed.length;
  for(const m of hh.members){P.gun[m]=0;}hh.guns=0;
  if(want){const a=hh.members.find(m=>P.age[m]>=18);P.gun[a]=2;hh.guns=1;hh.rounds=60;}
  (want?armed:unarmed).push(hh);taken.add(hh.id);for(const x of hh.nb)taken.add(x);
  if(armed.length>=40&&unarmed.length>=40)break;
 }
 for(const hh of [...armed,...unarmed]){warn(town,hh,t0);const G=town.reg.groups[hh.group];if(G)G.armed=hh.guns>0?1:0;
  const lead=hh.members.find(m=>P.age[m]>=18);S.townHoldStart(town,lead,S.townPlace(PK.dwelling,hh.dwelling),t0,[],-1);}
 /* The neighbours are frightened too: they heard it. */
 for(const hh of [...armed,...unarmed])for(const n of hh.nb){const o=town.reg.households[n];warn(town,o,t0+30,.8);}
 S.townRun(town,t0+20*60,10);
 const joined=list=>{let j=0,told=0;for(const hh of list){const G=town.reg.groups[hh.group];told+=hh.nb.length;j+=G.members.filter(m=>P.hh[m]!==hh.id).length;}return{j,told};};
 const a=joined(armed),u=joined(unarmed);
 report.spots={armed:[a.j,a.told,armed.length],unarmed:[u.j,u.told,unarmed.length]};
 assert(armed.length>=30&&unarmed.length>=30,'spots of each kind');
 assert(a.j>0,'some neighbours came');
 assert(a.j/a.told>u.j/u.told,'more come to an armed spot ('+a.j+'/'+a.told+' neighbours) than to an unarmed one ('+u.j+'/'+u.told+')');
});

(async()=>{
 const t0=Date.now();
 for(const [name,f] of tests){await f();console.log('PASS '+name);n++;}
 console.log(JSON.stringify(report));
 console.log(n+' Living 1 group checks passed in '+((Date.now()-t0)/1000).toFixed(0)+' s');
})().catch(e=>{console.error(e);process.exit(1);});
