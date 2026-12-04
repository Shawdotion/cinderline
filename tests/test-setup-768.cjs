/* Room to set up 7.68: a big battle sets up in a third of the time and to the same bit. The relief index grows by what is
   added to the relief (battlefield.js growIndex, growView), the meeting ditches are found through a grid (lie.ts), and a
   tree asks only the roads near it (trees.js roadRuns). Shape and direction, not numbers. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('assert'),fs=require('fs'),crypto=require('crypto');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
const S=CinderSim.Simulation,G=S.reliefGrowModel;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
const raise=(size,seed)=>{S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'woodland',squads:6,mapSize:size,
 armour:'auto',transport:'seeded',fireSupport:'none',mode:'skirmish',scenario:'none',fires:'off',drones:0};return new S(seed);};
const digest=s=>{const h=crypto.createHash('sha1');
 for(const p of s.relief)h.update(p.x+','+p.y+','+p.r+','+p.h+','+(p.micro||'')+';');
 for(const t of s.trees)h.update(t.x+','+t.y+','+t.kind+';');
 for(const o of s.objects)h.update(o.x+','+o.y+','+o.w+','+o.d+','+o.h+';');
 for(const u of s.units)h.update(u.x+','+u.y+';');
 for(let y=5;y<s.map.h;y+=23)for(let x=5;x<s.map.w;x+=23)h.update(String(s.heightAt(x,y)));
 return h.digest('hex');};

test('A battle on a world\'s ground sets up the same, to the bit, with the index grown as with it made again each time',()=>{
 /* (7.71: seed 2's window, which still digs as it goes; seed 11's middle is a town now kerbed, with no ditch to dig) */
 G.on=false;const made0=G.made,a=raise(1000,2),madeOff=G.made-made0;
 G.on=true;const grown0=G.grown,made1=G.made,b=raise(1000,2),grownOn=G.grown-grown0,madeOn=G.made-made1;
 assert(madeOff>3,'the index was hardly made again: '+madeOff);
 assert(grownOn>0&&madeOn<madeOff,'the index was not grown: grown '+grownOn+', made '+madeOn+' of '+madeOff);
 assert.equal(digest(b),digest(a),'the ground set up differently');
});

test('A grown index answers as one made from nothing: heights, lines of sight and the features near a place',()=>{
 const s=raise(1000,2),W=s.map.w,H=s.map.h;let r=7;const rnd=()=>(r=(Math.imul(r,1664525)+1013904223)>>>0)/4294967296;
 for(let k=0;k<30;k++)s.relief.push({x:40+rnd()*(W-80),y:40+rnd()*(H-80),r:1+rnd()*3,h:-.3-rnd(),micro:'crater'});
 const g0=G.grown;s.heightAt(1,1);assert(G.grown>g0,'the craters did not grow the index');
 const pts=[];for(let k=0;k<30000;k++)pts.push([rnd()*W,rnd()*H]);
 const lines=[];for(let k=0;k<1500;k++){const a={x:rnd()*W,y:rnd()*H},b={x:a.x+(rnd()-.5)*300,y:a.y+(rnd()-.5)*300};a.z=s.heightAt(a.x,a.y)+1.6;b.z=s.heightAt(b.x,b.y)+1;lines.push([a,b]);}
 const ask=()=>[...pts.map(([x,y])=>s.heightAt(x,y)),...lines.map(([a,b])=>{const q=s.groundHit(a,b);return q?q.t:-1;}),...pts.slice(0,2000).map(([x,y])=>s.reliefNear({x,y},6).length)];
 const A=ask();s._reliefIdx=null;const B=ask();
 assert.equal(A.length,B.length);for(let i=0;i<A.length;i++)assert(Object.is(A[i],B[i]),'answer '+i+' differs: '+A[i]+' / '+B[i]);
});

test('Five kilometres are back among the map sizes',()=>{
 const ui=fs.readFileSync(GAME+'/battlefield-ui.js','utf8');
 assert(/<option value="5000">/.test(ui),'5 km is not offered');
});
console.log(n+' checks passed');
