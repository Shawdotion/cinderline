/* Rock bands 7.304: shapes and directions. On the atlas pass the strong beds stand as cliffs: each band's lowest part a
   face near 80 degrees some 20 m high, the rest a ledge near 10, the ground between the bands much as it was; the
   battle's drawing is told a band's height and its brow's. Off (the landform's crag.cliff), each band is one even ramp,
   as 7.302 had it, and the drawing is told of no cliff.
   The atlas pass (-45, -427) in August, 2 km, seed 61941968, read on bare ground (the snow is laid after setup).
   node tests/test-rockbands-7304.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(GAME+'/'+f);}
for(const f of ['atlas-time.js','atlas-place.js'])require(GAME+'/'+f);
const S=CinderSim.Simulation,DEG=Math.PI/180;
let pass=0;const ok=(name,fn)=>{fn();pass++;console.log('ok  ',name);};
const model=()=>{for(const k of Object.keys(globalThis)){let v;try{v=globalThis[k];}catch(e){continue;}if(v&&typeof v==='object'&&v.landformFineModel)return v.landformFineModel;}return null;};
const M=model();
const raise=on=>{
 const rec=S.atlasPlace.record({x:-45,y:-427,land:'vir',name:'the pass'},globalThis.CinderAtlasTime.t(2026,8,18,13,30,2),{0:{army:'coalition'},1:{army:'federation'}},'shaped',{});
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'woodland',squads:3,mapSize:2000,armour:'none',
  transport:'none',fireSupport:'none',mode:'skirmish',scenario:'none',fires:'off',drones:0,atlas:rec};
 /* (The country's rock 7.328) on the one rock every place had then (W.rockModel off): the pass's own rock is now gneiss, which
    has no beds; the beds' own proofs are test-rock-7328.cjs */
 const RM=globalThis.CinderWar.rockModel,rock=RM?RM.on:null;if(RM)RM.on=false;
 const was=M.crag.cliff.on,snow=S.snowModel.on;M.crag.cliff.on=on;S.snowModel.on=false;
 try{return new S(61941968);}finally{M.crag.cliff.on=was;S.snowModel.on=snow;if(RM)RM.on=rock;}
};
const after=raise(true),before=raise(false);
/* the baked ground read between its nodes, and its slope (rise over run) a half metre either way */
const H=(s,x,y)=>{const B=s._groundBake,fx=Math.max(0,Math.min(B.nx-1.001,x/B.s)),fy=Math.max(0,Math.min(B.ny-1.001,y/B.s)),i=Math.floor(fx),j=Math.floor(fy),u=fx-i,v=fy-j,k=j*B.nx+i,h=B.h;
 return h[k]*(1-u)*(1-v)+h[k+1]*u*(1-v)+h[k+B.nx]*(1-u)*v+h[k+B.nx+1]*u*v;};
const grad=(s,x,y)=>[H(s,x+.5,y)-H(s,x-.5,y),H(s,x,y+.5)-H(s,x,y-.5)];
const shares=s=>{const B=s._groundBake,h=B.h,nx=B.nx;let n=0,o70=0,o50=0,u15=0;
 for(let j=2;j<B.ny-2;j+=2)for(let i=2;i<nx-2;i+=2){const k=j*nx+i,a=Math.atan(Math.hypot(h[k+1]-h[k-1],h[k+nx]-h[k-nx])/(2*B.s))/DEG;n++;if(a>70)o70++;if(a>50)o50++;if(a<15)u15++;}
 return {o70:o70/n,o50:o50/n,u15:u15/n};};
const pc=v=>(100*v).toFixed(2)+'%';

ok('the strong beds stand as cliffs: faces past 70 degrees where there were next to none, ledges where there were ramps',()=>{
 const A=shares(after),B=shares(before);
 console.log('     past 70 degrees '+pc(B.o70)+' -> '+pc(A.o70)+'; past 50 '+pc(B.o50)+' -> '+pc(A.o50)+'; under 15 '+pc(B.u15)+' -> '+pc(A.u15));
 assert.ok(B.o70<.01&&A.o70>.02,'faces');
 assert.ok(A.u15>2*B.u15,'ledges');
 assert.ok(A.o50<B.o50,'the bands\' even ramps gone to face and ledge');
});

ok('the bands change and the ground between them stays: the drawing is told each band\'s height and its brow\'s',()=>{
 const R=after.rockBeds;
 assert.ok(R&&R.band===28&&Math.abs(R.brow-23.3)<.05,'beds '+JSON.stringify(R));
 assert.ok(before.rockBeds&&before.rockBeds.brow===0,'no cliff told with the cliff off');
 /* a point's place up through its beds on the ground before (m, the band's foot at nought): in a band it moves, between
    bands it keeps its height, but for the creep the strong rock now shares with the ground round it (its tops a little
    rounder, a few metres at most, where the rock was strongest) */
 const inB=[],outB=[];
 for(let k=0;k<6000;k++){const x=100+((k*137)%1800),y=100+((k*251)%1800),z=H(before,x,y);
  const m=(((z+R.dipX*x+R.dipY*y+R.c)%R.period)+R.period)%R.period,d=Math.abs(H(after,x,y)-z);
  if(m>2&&m<R.band-2)inB.push(d);else if(m>R.band+4&&m<R.period-4)outB.push(d);}
 const med=a=>a.sort((p,q)=>p-q)[a.length>>1],p90=a=>a.sort((p,q)=>p-q)[Math.floor(.9*(a.length-1))];
 console.log('     height moved, in the bands: median '+med(inB).toFixed(2)+' m, nine in ten under '+p90(inB).toFixed(1)+' m; between them: median '+med(outB).toFixed(2)+' m, nine in ten under '+p90(outB).toFixed(1)+' m');
 assert.ok(med(inB)>2&&med(inB)>10*Math.max(.1,med(outB)),'the bands move, the ground between does not');
});

ok('a face down its fall: steep for a few metres and some 20 m high, a gentle ledge over it',()=>{
 /* from each point past 75 degrees, out along its fall both ways to where the ground is under 60 degrees (the ground between the bands
    stands up to some 55): its height, its run,
    and the ground 4 m past its top */
 const faces=[],seen=new Set(),T60=Math.tan(60*DEG);
 for(let y=150;y<1850&&faces.length<60;y+=7)for(let x=150;x<1850&&faces.length<60;x+=7){
  const g=grad(after,x,y),sl=Math.hypot(...g);if(sl<Math.tan(75*DEG))continue;
  const key=Math.round(x/60)+':'+Math.round(y/60);if(seen.has(key))continue;seen.add(key);
  const ux=g[0]/sl,uy=g[1]/sl;let up=0,dn=0;
  for(;up<40;up+=.25)if(Math.hypot(...grad(after,x+ux*up,y+uy*up))<T60)break;
  for(;dn<40;dn+=.25)if(Math.hypot(...grad(after,x-ux*dn,y-uy*dn))<T60)break;
  const ledge=Math.hypot(...grad(after,x+ux*(up+4),y+uy*(up+4)));
  faces.push({rise:H(after,x+ux*up,y+uy*up)-H(after,x-ux*dn,y-uy*dn),run:up+dn,ledge:Math.atan(ledge)/DEG});}
 const med=k=>faces.map(f=>f[k]).sort((p,q)=>p-q)[faces.length>>1];
 console.log('     '+faces.length+' faces: median '+med('rise').toFixed(1)+' m high over '+med('run').toFixed(1)+' m, the ground 4 m past the top '+med('ledge').toFixed(0)+' degrees');
 assert.ok(faces.length>=20,'faces found');
 assert.ok(med('rise')>15&&med('run')<10,'a cliff: high over a short run');
 assert.ok(med('ledge')<25,'a ledge over it');
});

console.log(pass+' passed');
