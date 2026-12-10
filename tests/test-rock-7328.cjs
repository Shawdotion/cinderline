/* The country's rock 7.328: shapes and directions. The rock is a property of the place (rock.ts: which rock, how its
   layering lies) and the climate says how much of it shows and in what colour; the landform (landform.ts) stands each
   rock as that rock stands, and the ice of the last cold time cuts the high ground. So: places differ; a wet country
   hides the weak beds a desert shows; bedded rock steps and massive rock does not; a schist's grain is steep; the ice
   leaves level floors; and off, the country is 7.327's.  node tests/test-rock-7328.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(GAME+'/'+f);}
for(const f of ['atlas-time.js','atlas-place.js'])require(GAME+'/'+f);
const S=CinderSim.Simulation,W=globalThis.CinderWar,R=W.rock,RM=W.rockModel,FM=W.landformFineModel,DEG=Math.PI/180;
let n=0;const ok=(name,fn)=>{fn();n++;console.log('ok  ',name);};
/* the pass (-45, -427) raised as a rock (null: its own), the rock model and the ice on or off; snow off, to read the ground */
const raise=(as,on,ice)=>{
 const was=[RM.on,RM.as,FM.ice.on,S.snowModel.on];RM.on=on!==false;RM.as=as||null;FM.ice.on=ice!==false;S.snowModel.on=false;
 try{const rec=S.atlasPlace.record({x:-45,y:-427,land:'vir',name:'the pass'},globalThis.CinderAtlasTime.t(2026,8,18,13,30,2),{0:{army:'coalition'},1:{army:'federation'}},'shaped',{});
  S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'woodland',squads:3,mapSize:2000,
   armour:'none',transport:'none',fireSupport:'none',mode:'skirmish',scenario:'none',fires:'off',drones:0,atlas:rec};return new S(61941968);}
 finally{[RM.on,RM.as,FM.ice.on,S.snowModel.on]=was;}};
/* the share of the baked ground under `lo` degrees and past `hi` */
const shares=(s,lo,hi)=>{const B=s._groundBake,h=B.h,nx=B.nx;let c=0,a=0,b=0;
 for(let j=2;j<B.ny-2;j+=2)for(let i=2;i<nx-2;i+=2){const k=j*nx+i,g=Math.atan(Math.hypot(h[k+1]-h[k-1],h[k+nx]-h[k-nx])/(2*B.s))/DEG;c++;if(g<lo)a++;if(g>hi)b++;}
 return[a/c,b/c];};

ok('the rock is the place\'s: the foothills are bedded, the range\'s core is not, and a place keeps its rock',()=>{
 const P=[[241,-439],[199,-439],[10,-397],[-5,-454],[25,-469],[-45,-427]],U=P.map(([x,y])=>R.at('vir',x,y));
 console.log('  '+P.map((p,i)=>p.join(',')+' '+U[i].key).join('; '));
 assert.equal(U[0].fabric,'bedded');assert.equal(U[5].fabric,'massive');assert.ok(new Set(U.map(u=>u.key)).size>=4,'kinds');
 assert.ok(U[5].level>U[3].level&&U[3].level>U[0].level,'the deeper the rock, the higher the range it shows in');
 assert.deepEqual(R.at('vir',241,-439),U[0]);
 /* a schist's grain stands steep (60 to 75 degrees); the foothills' beds lie near level, in gentle folds */
 assert.ok(Math.hypot(U[3].tx,U[3].ty)>1.5,'schist tilt');assert.ok(Math.hypot(U[0].tx,U[0].ty)<.2,'limestone tilt');});

ok('the climate says how much shows: a wet temperate country hides the weak beds a desert shows, and is grey where that is varnished',()=>{
 const wet=R.climateLook({tAnn:7,amp:9,rain:1300}),dry=R.climateLook({tAnn:21.4,amp:7.2,rain:60}),high=R.climateLook({tAnn:-2,amp:8,rain:1300});
 const U=R.at('vir',241,-439),cw=R.column(U,wet.cover),cd=R.column(U,dry.cover),up=c=>c.filter(b=>b.show>.5).length;
 console.log('  cover wet '+wet.cover.toFixed(2)+', desert '+dry.cover.toFixed(2)+', cold heights '+high.cover.toFixed(2)+'; beds standing '+up(cw)+' and '+up(cd)+' of '+cw.length);
 assert.ok(wet.cover>.9&&dry.cover<.1&&high.cover<wet.cover,'cover');assert.ok(dry.varnish>.5&&wet.varnish===0,'varnish');
 assert.ok(up(cw)<up(cd)&&up(cw)>0,'beds standing');
 const D=R.describe(U,wet,null),E=R.describe(U,dry,null);assert.ok(D.look.weathered[2]>=D.look.weathered[0]&&E.look.weathered[0]>E.look.weathered[2]+.1,'grey wet, buff dry');});

const lime=raise('limestone'),gran=raise('granite'),own=raise(null),off=raise(null,false);
ok('bedded rock steps and massive rock does not: the pass as limestone has its beds\' cliffs, as granite none and more steep ground',()=>{
 const L=shares(lime,8,70),G=shares(gran,8,70),g40=shares(gran,8,40)[1],l40=shares(lime,8,40)[1];
 console.log('  limestone: past 70 degrees '+(100*L[1]).toFixed(2)+' %, past 40 '+(100*l40).toFixed(1)+' %, '+lime.rockBeds.col.filter(b=>b.show>.5).length+' of 16 beds standing; granite: '+(100*G[1]).toFixed(2)+' % and '+(100*g40).toFixed(1)+' %');
 assert.ok(lime.rockBeds.col&&lime.rockBeds.band>10&&L[1]>.002,'limestone cliffs');
 assert.ok(!gran.rockBeds.col&&gran.rockBeds.band===0&&G[1]<L[1]/4,'granite: no beds');assert.ok(g40>1.5*l40,'granite stands steep');
 /* the beds are of uneven thickness: no two of those standing alike */
 const T=lime.rockBeds.col.filter(b=>b.show>.5).map(b=>b.T);assert.ok(Math.max(...T)>1.5*Math.min(...T),'uneven beds');});

ok('the pass\'s own rock is gneiss, and the battle carries it (sim.rock) with its climate; off, it is 7.327\'s one rock',()=>{
 assert.equal(own.rock.key,'gneiss');assert.equal(own.rock.fabric,'massive');assert.ok(own.rock.climate.cover>.2&&own.rock.climate.cover<.8,'cover at 2300 m');
 assert.ok(!off.rock&&off.rockBeds.band===28&&!off.rockBeds.col,'off');
 const a=shares(off,8,70)[1],b=shares(own,8,70)[1];console.log('  past 70 degrees: 7.327 '+(100*a).toFixed(2)+' %, gneiss '+(100*b).toFixed(2)+' %');assert.ok(a>.02&&b<a/10,'the band cliffs are gone from the gneiss');});

ok('the ice: corries above the old snowline, each a level floor under a wall; without it, less level ground',()=>{
 const I=gran.rock.ice,dry=raise('granite',true,false),a=shares(gran,8,90)[0],b=shares(dry,8,90)[0];
 console.log('  old snowline '+I.ela+' m, '+I.corries+' corries; ground under 8 degrees '+(100*a).toFixed(1)+' % with the ice, '+(100*b).toFixed(1)+' % without');
 assert.ok(I.ela>1500&&I.ela<2600&&I.corries>=3,'corries');assert.ok(dry.rock.ice.corries===0,'no ice');assert.ok(a>1.5*b,'floors');});

console.log('all '+n+' passed');
