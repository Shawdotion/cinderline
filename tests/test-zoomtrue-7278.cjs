/* Zoom true 7.278: shapes and directions. On the atlas's alpine pass (half its ground over 33 degrees, Real mountains
   7.271), the ground under a point on the screen (battlefield-ui.js unproject: the point's line of sight, met by the
   battle's groundHit) is the ground drawn there: put back on the screen it lands on the point, where 7.277's eight
   guesses missed by tens of pixels and more; ten turns of the wheel about it keep it under the cursor; and the battle
   says where its ground ends (battlefield.js P.groundExtent). The page's own code is read out of its files and run here:
   district.js's projection and battlefield-ui.js's unproject.  node tests/test-zoomtrue-7278.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(GAME+'/'+f);}
for(const f of ['atlas-time.js','atlas-place.js'])require(GAME+'/'+f);
const S=CinderSim.Simulation,AP=S.atlasPlace,T=globalThis.CinderAtlasTime;
let n=0;const ok=(name,fn)=>{fn();n++;console.log('ok  ',name);};
const rec=AP.record({x:-45,y:-427,land:'vir',name:'the pass'},T.t(2026,7,18,13,30,2),{0:{army:'coalition'},1:{army:'federation'}},'shaped',{});
S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'RAIN',lighting:'natural',environment:'woodland',squads:3,mapSize:2000,
 armour:'none',transport:'none',fireSupport:'none',mode:'skirmish',scenario:'none',fires:'off',drones:0,atlas:rec};
const s=new S(61941968);
/* the page's view (district.js scale, project, unproject) on a 1280 x 800 screen, its zoom, turn and pan set here */
const dsrc=fs.readFileSync(GAME+'/district.js','utf8'),fn=name=>{const m=dsrc.match(new RegExp('^function '+name+'\\(.*$','m'));assert.ok(m,'district.js has no '+name);return m[0];};
const V=new Function('sim',`let W=1280,H=800,zoom=1,rotation=.6,pan={x:0,y:0};${fn('scale')}\n${fn('project')}\n${fn('unproject')}
 return{scale,flatProject:project,flatUnproject:unproject,set(z,p){zoom=z;pan=p;},get:()=>({zoom,pan})};`)(s);
const project=(x,y)=>V.flatProject(x,y,s.heightAt(x,y));
/* battlefield-ui.js's unproject, as the page has it */
const bsrc=fs.readFileSync(GAME+'/battlefield-ui.js','utf8'),a=bsrc.indexOf('const GROUND_SPAN'),b=bsrc.indexOf('effects=function');
assert.ok(a>0&&b>a,'battlefield-ui.js: the line of sight not found');
const unproject=new Function('sim','flatUnproject','scale','let unproject;'+bsrc.slice(a,b)+';return unproject;')(s,V.flatUnproject,V.scale);
/* 7.277's way, to show the ground here is ground it got wrong */
const guessed=(x,y)=>{let p=V.flatUnproject(x,y);for(let i=0;i<8;i++)p=V.flatUnproject(x,y+s.heightAt(p.x,p.y)*V.scale()*1.25);return p;};
const off=(p,x,y)=>{const q=project(p.x,p.y);return Math.hypot(q.x-x,q.y-y);};

ok('the ground under a point on the screen is the ground drawn there: every point of a grid at three zooms lands on its cursor',()=>{
 let worst=0,guessOff=0,pts=0;
 for(const z of [1,4,12]){V.set(z,{x:0,y:0});
  for(let y=80;y<800;y+=160)for(let x=80;x<1280;x+=160){pts++;worst=Math.max(worst,off(unproject(x,y),x,y));if(off(guessed(x,y),x,y)>20)guessOff++;}}
 console.log('  '+pts+' points: the line of sight at most '+worst.toFixed(3)+' px off; eight guesses over 20 px off at '+guessOff);
 assert.ok(guessOff>=pts*.15,'the ground here is too gentle to tell: eight guesses missed at only '+guessOff);
 assert.ok(worst<1,'the ground under the cursor is '+worst.toFixed(1)+' px off it');
});

ok('ten turns of the wheel about a point on a steep hillside keep the ground pointed at under the cursor',()=>{
 /* game.ts zoomAt: the ground under the cursor, then the zoom, then the pan that puts that ground back under it */
 const turn=(x,y)=>{const t=V.get(),g=unproject(x,y);V.set(t.zoom*Math.exp(.1),t.pan);const p=project(g.x,g.y);V.set(t.zoom*Math.exp(.1),{x:t.pan.x+x-p.x,y:t.pan.y+y-p.y});};
 let steep=0,worst=0;
 for(const [x,y] of [[614,288],[700,520],[400,300],[900,250]]){V.set(3,{x:0,y:0});const g=unproject(x,y),h=(u,v)=>s.heightAt(u,v);
  if(Math.atan(Math.hypot((h(g.x+2,g.y)-h(g.x-2,g.y))/4,(h(g.x,g.y+2)-h(g.x,g.y-2))/4))>Math.PI/6)steep++;
  for(let k=0;k<10;k++)turn(x,y);worst=Math.max(worst,off(g,x,y));}
 console.log('  four points ('+steep+' on ground over 30 degrees), ten turns each: the ground pointed at at most '+worst.toFixed(3)+' px from the cursor');
 assert.ok(steep>=1,'no steep ground among the points');assert.ok(worst<1,'the ground pointed at moved '+worst.toFixed(1)+' px');
});

ok('the battle says where its ground ends: the relief\'s cells, a little past the map, the ground level at 0 beyond',()=>{
 const E=s.groundExtent();
 assert.ok(E&&E.x0===0&&E.y0===0&&E.x1>=s.map.w&&E.x1<=s.map.w+24&&E.y1>=s.map.h&&E.y1<=s.map.h+24,'extent '+JSON.stringify(E));
 let inside=0,beyond=0;for(let y=40;y<s.map.h;y+=97){if(Math.abs(s.heightAt(E.x1-.5,y))>1)inside++;if(s.heightAt(E.x1+.5,y)!==0)beyond++;}
 console.log('  the ground ends at '+E.x1+' x '+E.y1+' m on a '+s.map.w+' m map');
 assert.ok(inside>0&&beyond===0,'ground at the edge '+inside+', past it '+beyond);
 assert.equal(S.prototype.groundExtent.call({relief:[]}),null);
});
console.log('all '+n+' passed');
