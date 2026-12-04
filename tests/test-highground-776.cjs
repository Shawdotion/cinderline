/* High ground 7.76: a battle placed in the atlas stands on the ground the atlas has there (landform.ts), at its own place
   with the atlas's own village; a building on a slope stands on a levelled pad (battlefield.js layPads); a man walks a
   slope as walkers do (S.slopeWalk); a vehicle is set down where it can stand (country-scale.ts). Shape and direction,
   not numbers. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('assert'),fs=require('fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
for(const f of ['atlas-time.js','atlas-place.js'])require('../game/'+f);
const S=CinderSim.Simulation,W=CinderWar,AP=S.atlasPlace,T=globalThis.CinderAtlasTime;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
const when=T.t(2026,12,18,13,30,2);
const raise=(rec,seed)=>{S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'woodland',squads:3,mapSize:2000,
 armour:'full',transport:'full',fireSupport:'none',mode:'skirmish',scenario:'none',fires:'off',drones:0,atlas:rec};return new S(seed);};
const span=(s,f)=>{let lo=Infinity,hi=-Infinity;for(let y=20;y<s.map.h;y+=40)for(let x=20;x<s.map.w;x+=40){const h=f(x,y);if(h<lo)lo=h;if(h>hi)hi=h;}return hi-lo;};

test('The country is the atlas\'s: an alpine pass is mountains, a river\'s flood plain is flat, a made-up world is as it was',()=>{
 const pass=W.landform({sheet:'vir',x:-45,y:-427},16000,11000),plain=W.landform({sheet:'vir',x:14.21,y:59.38},16000,11000);
 assert(pass&&plain,'no landform for a place on the sheet');
 assert(pass.stats.hi-pass.stats.lo>500,'the pass has no mountains: '+(pass.stats.hi-pass.stats.lo).toFixed(0)+' m');
 assert(plain.stats.hi-plain.stats.lo<pass.stats.hi-pass.stats.lo,'the flood plain stands higher than the mountains');
 assert(pass.stats.lo>1500,'the pass is not up in the mountains: its lowest '+pass.stats.lo.toFixed(0)+' m');
 const made=W.mapOf({seed:7,size:'small'});
 assert(!made.landform&&!made.at,'a world made from a seed alone took a place\'s ground');
});

/* the war's own fight on seed 1: its place is 0.7 km from the village of Gluboino, on fields at 192 m */
const f1=AP.placeFight('coalition','federation',1,{}),rec1=AP.record(f1.where,when,{0:{army:'coalition'},1:{army:'federation'}},'shaped',{});
const s1=raise(rec1,1);

test('A placed battle is fought where the atlas puts it, with the atlas\'s own village, on ground that rises and falls',()=>{
 const K=s1.countryWorld;
 assert(K&&K.at,'the battle\'s world was not made round its place');
 const M=W.mapOf({seed:K.seed,size:K.size,at:K.at});
 assert.strictEqual(K.x0+s1.map.w/2,M.w/2,'the window is not centred on the place (x)');
 assert.strictEqual(K.y0+s1.map.h/2,M.h/2,'the window is not centred on the place (y)');
 assert(M.towns.some(t=>t.name==='Gluboino'&&t.atlas==='village'),'the atlas\'s village is not in the world');
 assert((s1.sectors||[]).some(q=>q.name==='GLUBOINO'),'the village is not an objective: '+s1.sectors.map(q=>q.name).join(', '));
 assert(span(s1,(x,y)=>s1.heightAt(x,y))>25,'the ground is flat: '+span(s1,(x,y)=>s1.heightAt(x,y)).toFixed(1)+' m');
});

test('A building on a slope stands on a pad cut and filled level: its floor is level, and the cut makes the fill',()=>{
 const st=S.padModel.stats;
 assert(st&&st.pads>0,'no pads laid');
 assert(Math.abs(st.cutM3-st.fillM3)<1e-6*Math.max(1,st.cutM3),'the cut does not make the fill: '+st.cutM3.toFixed(1)+' and '+st.fillM3.toFixed(1)+' m3');
 const falls=[];
 for(const b of s1.buildings){if(!(b.w>2&&b.d>2))continue;
  const h=[[b.x-b.w/2+.5,b.y-b.d/2+.5],[b.x+b.w/2-.5,b.y-b.d/2+.5],[b.x-b.w/2+.5,b.y+b.d/2-.5],[b.x+b.w/2-.5,b.y+b.d/2-.5],[b.x,b.y]].map(([x,y])=>s1.heightAt(x,y));
  falls.push(Math.max(...h)-Math.min(...h));}
 falls.sort((a,b)=>a-b);
 assert(falls[Math.floor(falls.length*.9)]<S.padModel.minFall+.01,'one house in ten has a floor falling '+falls[Math.floor(falls.length*.9)].toFixed(2)+' m');
});

test('A slope slows a man as it slows walkers: more up than down, most on a mountain, never faster than his pace',()=>{
 const f=S.slopeWalk;
 assert.strictEqual(f(0),1,'the flat is not his pace');
 assert.strictEqual(f(-.05),1,'a gentle descent takes him past his pace');
 assert(f(.47)<f(-.47)&&f(-.47)<f(.1),'a climb is not harder than the same descent, or a mountain no harder than a rise');
 assert(Math.abs(f(.47)-.19)<.01&&Math.abs(f(-.47)-.27)<.01,'a 25 degree slope is not what walkers do on it: '+f(.47).toFixed(3)+' up, '+f(-.47).toFixed(3)+' down');
});

const recPass=AP.record({x:-45,y:-427,land:'vir'},when,null,'probe'),sPass=raise(recPass,7);

test('A man\'s route is priced by the time its slope costs him: on a mountain it goes round, and is quicker to walk',()=>{
 const s=sPass,u=s.units.find(m=>m.alive&&!m.vehicle);let q=11;const rnd=()=>{q=(1664525*q+1013904223)>>>0;return q/4294967296;};
 const time=p=>{let t=0;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],d=Math.hypot(b.x-a.x,b.y-a.y);if(d)t+=d/S.slopeWalk((s.heightAt(b.x,b.y)-s.heightAt(a.x,a.y))/d);}return t;};
 const pairs=[];while(pairs.length<6){const x=300+rnd()*1400,y=300+rnd()*1400,a=rnd()*6.283,gx=x+Math.cos(a)*150,gy=y+Math.sin(a)*150;
  if(Math.abs(s.heightAt(gx,gy)-s.heightAt(x,y))>30&&!s.blocked(Math.round(x),Math.round(y),.29,false)&&!s.blocked(Math.round(gx),Math.round(gy),.29,false))pairs.push([x,y,gx,gy]);}
 const walk=on=>{S.slopeWalkModel.on=on;let t=0,n=0;try{for(const [x,y,gx,gy] of pairs){u.x=x;u.y=y;u.path=[];const p=s.pathTo(u,{x:gx,y:gy},false,{budget:2000000})||[];if(p.length){n++;t+=time([{x,y},...p]);}}}finally{S.slopeWalkModel.on=true;}return [t,n];};
 const [old,n0]=walk(false),[now,n1]=walk(true);
 assert(n0===pairs.length&&n1===pairs.length,'a route was not found: '+n0+', '+n1+' of '+pairs.length);
 assert(now<old*.95,'the routes priced by their time are no quicker to walk: '+now.toFixed(0)+' against '+old.toFixed(0)+' m of flat walking');
});

test('On a mountain the vehicles are set down where they can stand, the men where they stand',()=>{
 const s=sPass;
 const grade=(x,y,r)=>Math.hypot((s.heightAt(x+r,y)-s.heightAt(x-r,y))/(2*r),(s.heightAt(x,y+r)-s.heightAt(x,y-r))/(2*r));
 assert(span(s,(x,y)=>s.heightAt(x,y))>200,'the pass is not mountains here');
 const vs=(s.vehicles||[]).filter(v=>v.alive!==false&&!v.editorRemoved);
 assert(vs.length>0,'no vehicles');
 const steep=vs.filter(v=>grade(v.x,v.y,Math.max(v.w||5,v.d||3)/2+1)>.31);
 assert(steep.length===0,steep.length+' of '+vs.length+' vehicles set down on ground steeper than they can hold');
 assert(s.units.filter(u=>u.alive&&!u.vehicle).length>0,'no men');
});

console.log(n+' passed');
