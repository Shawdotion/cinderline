/* Set down 7.77.1: once the snow is laid, everyone set down where he can stand is asked again of the ground as it then is
   (country-scale.ts P.standAgain from snow.ts): a vehicle the snow left on ground it cannot hold is moved, a short way,
   to ground that holds it; the rest stay where they were set down. Shape and direction, not numbers. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('assert'),fs=require('fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
for(const f of ['atlas-time.js','atlas-place.js'])require('../game/'+f);
const S=CinderSim.Simulation,AP=S.atlasPlace,T=globalThis.CinderAtlasTime,P=S.prototype;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}

/* the alpine pass in December under a metre of worked snow; where each vehicle stood when the snow came to be laid */
const rec=AP.record({x:-45,y:-427,land:'vir'},T.t(2026,12,18,13,30,2),null,'probe');
S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'woodland',squads:3,mapSize:2000,
 armour:'full',transport:'full',fireSupport:'none',mode:'skirmish',scenario:'none',fires:'off',drones:0,atlas:rec};
const lay=P.snowLay;let pre=null;
/* (Real mountains 7.271) and whether a tree stood in its way there: trees are grown after the vehicles are set down, and
   the snow's asking again moves a vehicle off a tree as well as off a slope; on the pass made again at 10 m one stands in one */
P.snowLay=function(){pre=this.vehicles.map(v=>({x:v.x,y:v.y,inTree:this.blocked(v.x,v.y,Math.max(v.w||5,v.d||3)/2+1,true)}));return lay.apply(this,arguments);};
let s;try{s=new S(3);}finally{P.snowLay=lay;}
/* the measure country-scale.ts sets a vehicle down by: the ground's rise across its length, either way */
const grade=(v,x,y)=>{const r=Math.max(v.w||5,v.d||3)/2+1;
 return Math.hypot((s.heightAt(x+r,y)-s.heightAt(x-r,y))/(2*r),(s.heightAt(x,y+r)-s.heightAt(x,y-r))/(2*r));};
const vs=s.vehicles.map((v,i)=>({v,was:pre[i],moved:v.x!==pre[i].x||v.y!==pre[i].y}));

test('Once the snow lies, a vehicle it left across a drift or a bank is moved a short way to ground that holds it',()=>{
 assert(s.snow&&s.snow.mean>.5,'the pass is not under deep snow');
 const moved=vs.filter(e=>e.moved&&!e.was.inTree);
 assert(moved.length>0,'no vehicle was left on ground the snow made too steep for it');
 for(const {v,was} of moved){
  assert(grade(v,was.x,was.y)>.3,'a vehicle was moved off ground it could hold');
  assert(grade(v,v.x,v.y)<=.3,'a vehicle was moved to ground it cannot hold');
  assert(Math.hypot(v.x-was.x,v.y-was.y)<=40,'a vehicle was moved further than the nearest ground that holds it');
 }
});

test('A vehicle the snow left on ground it can hold stays where it was set down',()=>{
 for(const {v,was,moved} of vs)if(grade(v,was.x,was.y)<=.3&&!was.inTree)assert(!moved,'a vehicle on ground it could hold was moved');
});

console.log(n+' passed');
