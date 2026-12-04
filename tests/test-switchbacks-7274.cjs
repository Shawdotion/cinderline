/* Switchbacks 7.274: shapes and directions. On a high battle (the atlas's climb, sheet -46.75, -430.75) the world's roads
   are laid again over the country made at 10 m (war-battle.ts W.roadFineNet): they wind up the hillsides near their
   class's grade where the world's line ran straight up them, carry their own levels held to that grade (the designed beds),
   and cut and fill no more than a few metres for it; off, they are as they were.  node tests/test-switchbacks-7274.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
for(const f of ['atlas-time.js','atlas-place.js'])require(base+f);
const S=CinderSim.Simulation,W=CinderWar,AP=S.atlasPlace,T=globalThis.CinderAtlasTime,RF=W.roadFineModel,RGM=W.roadGradeModel;
let pass=0;const ok=(name,fn)=>{fn();pass++;console.log('ok  ',name);};
const raise=()=>{const rec=AP.record({x:-46.75,y:-430.75,land:'vir',name:'the climb'},T.t(2026,7,18,13,30,2),{0:{army:'coalition'},1:{army:'federation'}},'shaped',{});
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'woodland',squads:3,mapSize:2000,
  armour:'none',transport:'none',fireSupport:'none',mode:'skirmish',scenario:'none',fires:'off',drones:0,atlas:rec};return new S(1);};
/* the grade a wheel climbs on the country's roads (not streets, not within 30 m of a town): the surface every 2 m, over 10 m */
const grades=(s)=>{const K=s.countryWorld,M=W.mapOf({seed:K.seed,size:K.size,at:K.at}),TW=(M.towns||[]).map(q=>({x:q.x-K.x0,y:q.y-K.y0,r:q.radius+30}));
 const out=[];for(const r of s.roads){if(r.street||![7,5.5,3.5].includes(r.width))continue;const P=r.points,xs=[],ys=[];
  for(let k=0;k+1<P.length;k++){const a=P[k],b=P[k+1],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2));for(let m=0;m<n;m++){xs.push(a[0]+(b[0]-a[0])*m/n);ys.push(a[1]+(b[1]-a[1])*m/n);}}
  for(let i=0;i+5<xs.length;i+=5){const inn=(x,y)=>x>5&&y>5&&x<1995&&y<1995&&!TW.some(q=>Math.hypot(x-q.x,y-q.y)<q.r);if(!inn(xs[i],ys[i])||!inn(xs[i+5],ys[i+5]))continue;
   let l=0;for(let k=i;k<i+5;k++)l+=Math.hypot(xs[k+1]-xs[k],ys[k+1]-ys[k]);if(l>1)out.push(Math.abs(s.heightAt(xs[i+5],ys[i+5])-s.heightAt(xs[i],ys[i]))/l);}}
 return out.sort((a,b)=>a-b);};
const q=(a,p)=>a[Math.floor(p*(a.length-1))];
RF.stats=null;const s=raise(),G=grades(s);
ok('the climb\'s roads wind up its hillsides near their grade: half under 10 %, nine tenths under 16 % (the world\'s lines ran half over 30 %)',()=>{
 console.log('  roads over the country, half under '+(100*q(G,.5)).toFixed(1)+' %, nine tenths under '+(100*q(G,.9)).toFixed(1)+' %; stretches laid again '+RF.stats.laid+', kept '+RF.stats.kept+', not laid '+RF.stats.failed);
 assert.ok(G.length>200&&q(G,.5)<.10&&q(G,.9)<.16,'too steep');assert.ok(RF.stats.laid>0,'nothing laid again');
});
ok('a road laid again carries its own levels, held to its grade along its own length (four fifths of it at the climb; where holding it would cut or fill more than 6 m, it follows the country)',()=>{
 let n=0,len=0,over=0;for(const r of s.roads){if(!r.zs||r.cls)continue;n++;const gm=r.width>=7?RGM.gm.highway:r.width>=5.5?RGM.gm.road:RGM.gm.track,P=r.points;
  for(let i=0;i+1<P.length;i++){const l=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);if(l<1)continue;len+=l;if(Math.abs(r.zs[i+1]-r.zs[i])/l>RF.hold*gm*1.05)over+=l;}}
 console.log('  '+n+' roads carry their levels; '+(100*over/len).toFixed(1)+' % of their length steeper than their hold');
 assert.ok(n>0,'no road carries its levels');assert.ok(over/len<.2,'too much steeper than the hold');
});
ok('and cuts and fills for it no more than a few metres: the road where its levels are, never far off the country beside it',()=>{
 /* the surface on the road's line against the ground 12 m out either side, the one nearer its level: a cutting's or an
    embankment's height there */
 const offs=[];for(const r of s.roads){if(!r.zs)continue;const P=r.points;for(let i=1;i+1<P.length;i+=3){const dx=P[i+1][0]-P[i-1][0],dy=P[i+1][1]-P[i-1][1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,z=s.heightAt(P[i][0],P[i][1]);
  const a=s.heightAt(P[i][0]+nx*12,P[i][1]+ny*12),b=s.heightAt(P[i][0]-nx*12,P[i][1]-ny*12);offs.push(Math.min(Math.abs(a-z),Math.abs(b-z)));}}
 offs.sort((a,b)=>a-b);console.log('  the country 12 m out against the road: nine tenths within '+q(offs,.9).toFixed(1)+' m');
 assert.ok(q(offs,.9)<RF.earth+4,'earthworks too tall');
});
ok('off, the roads are the world\'s lines as they were, straight up the hills',()=>{
 RF.on=false;let s2;try{s2=raise();}finally{RF.on=true;}
 const G2=grades(s2);assert.ok(!s2.roads.some(r=>r.zs&&!r.cls),'a road carries levels with the model off');assert.ok(q(G2,.5)>q(G,.5)*2,'no steeper off: '+q(G2,.5));
});
console.log('all '+pass+' passed');
