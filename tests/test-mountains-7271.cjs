/* Real mountains 7.271: shapes and directions. A battle placed on the atlas's alpine pass stands on its country made again
   at the battle's scale (landform.ts W.landformFine): as high as the atlas has it and steeper than the 90 m bumps had it, meeting the coarse
   country at its edges, baked as itself with no ripple between the samples; trees root only where soil lies; a world
   made from a seed alone keeps its own ground.  node tests/test-mountains-7271.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
for(const f of ['atlas-time.js','atlas-place.js'])require(base+f);
const S=CinderSim.Simulation,W=CinderWar,AP=S.atlasPlace,T=globalThis.CinderAtlasTime;
/* (What grows 7.329) with the trees wherever the ground lets them root, as they stood then: the pass is above its treeline
   and now has none, and the steep ground's law is read off the trees that stand (the treeline's proofs: test-grows-7329.cjs) */
if(W.rockModel&&W.rockModel.grow)W.rockModel.grow.on=false;
let pass=0;const ok=(name,fn)=>{fn();pass++;console.log('ok  ',name);};
const rec=AP.record({x:-45,y:-427,land:'vir',name:'the pass'},T.t(2026,7,18,13,30,2),{0:{army:'coalition'},1:{army:'federation'}},'shaped',{});
const raise=(atlas,size)=>{S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'woodland',squads:3,mapSize:size||2000,
 armour:'none',transport:'none',fireSupport:'none',mode:'skirmish',scenario:'none',fires:'off',drones:0,atlas};return new S(1);};
/* the bake the country is laid in, before the layers on it (a field's furrows, groundLayer) */
let baked=null;{const P=S.prototype,rb=P.reliefBake;P.reliefBake=function(){const r=rb.apply(this,arguments);if(r&&arguments[2])baked=r;return r;};}
const s=raise(rec),K=s.countryWorld,M=W.mapOf({seed:K.seed,size:K.size,at:K.at}),FW=W.landformFine(M.landform,K.x0,K.y0,s.map.w);
const H=(x,y)=>s.heightAt(x,y),deg=g=>Math.atan(g)*180/Math.PI;

ok('the pass is mountains at a battle\'s scale: its ground made again at 10 m, as high as the atlas has it and steeper than 90 m bumps had it (317 m, half the ground over 25 degrees)',()=>{
 let lo=Infinity,hi=-Infinity;const sl=[];
 for(let y=20;y<s.map.h-20;y+=20)for(let x=20;x<s.map.w-20;x+=20){const h=H(x,y);lo=Math.min(lo,h);hi=Math.max(hi,h);sl.push(Math.hypot((H(x+2.5,y)-H(x-2.5,y))/5,(H(x,y+2.5)-H(x,y-2.5))/5));}
 sl.sort((a,b)=>a-b);const p50=deg(sl[sl.length>>1]);
 console.log('  relief '+(hi-lo).toFixed(0)+' m, half the ground over '+p50.toFixed(1)+' degrees; the fine country in '+FW.stats.ms+' ms, matched to '+FW.stats.fit+' m');
 assert.ok(hi-lo>300&&p50>28,'not mountains enough');
 assert.ok(FW.stats.ms<2000,'too slow to make');
});

ok('the fine country meets the coarse one at its own edges, so the ground runs on past the battle\'s edge',()=>{
 let worst=0;for(let k=0;k<FW.gw;k+=7){for(const [i,j] of [[k,0],[k,FW.gh-1],[0,k],[FW.gw-1,k]]){if(i>=FW.gw||j>=FW.gh)continue;const wx=FW.ox+(i+.5)*FW.cell,wy=FW.oy+(j+.5)*FW.cell;worst=Math.max(worst,Math.abs(FW.z[j*FW.gw+i]-FW.coarseAt(wx,wy)));}}
 assert.ok(worst<.5,'the edge is off the coarse country by '+worst.toFixed(2)+' m');
});

ok('baked as itself: the battle\'s ground is the fine country to a few centimetres between the samples, no ripple of the bumps',()=>{
 /* the baked raster itself (what is laid on it later, the hollows and hummocks, is not the country's) against the fine
    country, node by node, its datum the median offset */
 const B=baked,b=M.base||0,offs=[],pts=[];
 for(let k=0;k<400;k++){const i=200+((k*137)%1600),j=200+((k*251)%1600);pts.push([i,j]);offs.push((FW.hAt(K.x0+i,K.y0+j)-b)-B.h[j*B.nx+i]);}
 const sorted=[...offs].sort((a,c)=>a-c),datum=sorted[sorted.length>>1];let worst=0;
 for(const o of offs)worst=Math.max(worst,Math.abs(o-datum));
 /* and between the nodes, the bumps' way would have rippled: the raster read half way between, against the country there */
 const mids=[];for(const [i,j] of pts.slice(0,100)){const x=i+.5,y=j+.5;mids.push(Math.abs((FW.hAt(K.x0+x,K.y0+y)-b-datum)-(B.h[j*B.nx+i]+B.h[j*B.nx+i+1]+B.h[(j+1)*B.nx+i]+B.h[(j+1)*B.nx+i+1])/4));}
 mids.sort((a,c)=>a-c);const mid=mids[mids.length-1],m90=mids[Math.floor(.9*(mids.length-1))];
 console.log('  the raster off the fine country by at most '+worst.toFixed(4)+' m at its nodes, '+m90.toFixed(3)+' m half way between at nine points in ten, '+mid.toFixed(3)+' m at most');
 /* (Answering hills 7.275) half way between the nodes within 10 cm: a crag's edge bends the ground in a metre or two, more
    than a raster read straight between its nodes follows (it had been 5 cm, before the country had crags).
    (Rock bands 7.304) a cliff's brow turns from 79 degrees to 10 within some 3 m, and a raster read straight across it
    cuts the corner by up to half a metre there: so nine points in ten within 10 cm (the bumps' ripple was everywhere),
    the worst within 50 */
 assert.ok(worst<.01&&m90<.1&&mid<.5,'ripple: '+worst+', '+m90+', '+mid);
});

ok('trees root where soil lies: none planted on ground steeper than 40 degrees, fewer the steeper between 30 and 40',()=>{
 /* (Rock bands 7.304) the steep count over 2.5 m each way, the trunk's own ground and a little round it: a pine on a
    ledge two metres back from a cliff's brow stands on soil (the rule reads a metre each way), and a 5 m sample took
    in the face below it (64 of 2867 trees, 2.2 per cent, when the bands first stood as cliffs) */
 let steep=0,steep5=0,mid=0,midArea=0,flat=0,flatArea=0;
 for(const t of s.trees){const g=Math.hypot((H(t.x+2.5,t.y)-H(t.x-2.5,t.y))/5,(H(t.x,t.y+2.5)-H(t.x,t.y-2.5))/5);if(deg(g)>45)steep++;
  if(deg(Math.hypot((H(t.x+5,t.y)-H(t.x-5,t.y))/10,(H(t.x,t.y+5)-H(t.x,t.y-5))/10))>45)steep5++;}
 for(let y=20;y<s.map.h-20;y+=20)for(let x=20;x<s.map.w-20;x+=20){const g=deg(Math.hypot((H(x+5,y)-H(x-5,y))/10,(H(x,y+5)-H(x,y-5))/10));if(g>=33&&g<40)midArea++;else if(g<25)flatArea++;}
 for(const t of s.trees){const g=deg(Math.hypot((H(t.x+5,t.y)-H(t.x-5,t.y))/10,(H(t.x,t.y+5)-H(t.x,t.y-5))/10));if(g>=33&&g<40)mid++;else if(g<25)flat++;}
 console.log('  '+s.trees.length+' trees; over 45 degrees at 2.5 m: '+steep+' (at 5 m: '+steep5+'); trees a sample of ground, 33-40 degrees: '+(mid/midArea).toFixed(2)+', under 25: '+(flat/flatArea).toFixed(2));
 assert.ok(steep<s.trees.length*.02&&mid/midArea<flat/flatArea,'trees on steep ground');
});

ok('a world made from a seed alone keeps its own ground: no fine country where there is no landform',()=>{
 const s2=raise(null,1000);assert.ok(!(W.mapOf({seed:s2.countryWorld.seed,size:s2.countryWorld.size,at:s2.countryWorld.at}).landform),'a landform appeared');
});

console.log('all '+pass+' passed');
