/* Seed 7.1, smoke as a field (src/smoke-field.ts, src/smoke.ts). Shapes and directions; a few seconds.
   - a closed room keeps its smoke: the field makes and loses none, and a wall face passes none
   - a puff goes downwind, and lifts by day more than at night
   - an HC plume hides a man lying down 10 m downwind in a 4 m/s wind, and not a man standing in a 9 m/s wind (over
     its billows: at one moment a gap may show either)
   - with the switch off, smoke is the old disc and no field is made
   - a man who knows smoke lets the wind lay it along the line, and allows upwind for his own throw
   That a battle with the switch off is v7.0.21's to the bit is the harness's (SWITCHES_OFF=smokeFieldModel proofall).
   node tests/test-seed-71-smoke.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/',html=fs.readFileSync(base+'index.html','utf8');
for(const f of [...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1])){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,F=CinderSmokeField,SM=CinderSmoke;
let n=0;const test=(name,f)=>{f();console.log('PASS '+name);n++;};

const open={groundAt:()=>0,roofedAt:()=>false,solidsIn:()=>[],solidity:()=>1};
const day=(u)=>({wx:u,wy:0,z0:.1,night:false});
/* An HC canister's full rate (m2/s), split into the layers as the kind says, for `secs` seconds at (x, y). */
function burn(f,x,y,air,secs,each){
 const K=SM.KINDS.HC,R=K.filler*K.merit/(127.5*.9);
 for(let k=0;k<secs*10;k++){for(let L=0;L<3;L++)F.inject(f,x,y,L,R*K.split[L]*.1);F.step(f,.1,air);if(each)each(k);}
}

test('A closed room keeps its smoke: none is made or lost, and none gets through its walls',()=>{
 /* A 12 x 12 m room under a roof, walls 3 m high and 0.3 m thick all round, in a wind. */
 const walls=[{x:30,y:24,w:12.6,d:.3,h:3},{x:30,y:36,w:12.6,d:.3,h:3},{x:24,y:30,w:.3,d:12.6,h:3},{x:36,y:30,w:.3,d:12.6,h:3}];
 const inside=(x,y)=>x>24&&x<36&&y>24&&y<36;
 const geo={groundAt:()=>0,roofedAt:inside,solidity:()=>1,
  solidsIn:(x0,y0,x1,y1)=>walls.filter(o=>o.x+o.w/2>=x0&&o.x-o.w/2<=x1&&o.y+o.d/2>=y0&&o.y-o.d/2<=y1)};
 const f=F.create(64,64,geo);
 F.inject(f,30,30,1,400);
 const before=F.total(f);
 for(let k=0;k<300;k++)F.step(f,.1,day(5));
 let outside=0;for(let y=0;y<64;y++)for(let x=0;x<64;x++)if(!inside(x+.5,y+.5))for(let L=0;L<3;L++)outside+=F.sigmaAt(f,x+.5,y+.5,L);
 assert.equal(outside,0,'smoke got out through a wall');
 assert(Math.abs(F.total(f)-before)/before<1e-3,'the room made or lost smoke: '+before.toFixed(2)+' -> '+F.total(f).toFixed(2));
 assert(F.sigmaAt(f,25.5,30.5,0)>0,'it did not spread across the room and down into the low layer');
});

test('A puff goes downwind, and lifts by day more than at night',()=>{
 const centre=(air)=>{
  const f=F.create(160,64,open);F.inject(f,40,32,0,200);F.inject(f,40,32,1,200);
  for(let k=0;k<150;k++)F.step(f,.1,air);
  let m=0,mx=0,mz=0;
  for(let y=0;y<64;y++)for(let x=0;x<160;x++)for(let L=0;L<3;L++){const v=F.sigmaAt(f,x+.5,y+.5,L)*F.LAYER_H[L];m+=v;mx+=v*(x+.5);mz+=v*F.LAYER_MID[L];}
  return{x:mx/m,z:mz/m};
 };
 /* In a light wind (1 m/s), where the sun's stirring by day or the settled air at night decides how it mixes. */
 const d=centre({wx:1,wy:0,z0:.1,night:false}),nt=centre({wx:1,wy:0,z0:.1,night:true}),calm=centre({wx:0,wy:0,z0:.1,night:false});
 assert(d.x>40+4,'15 s of a 1 m/s wind moved it only to x='+d.x.toFixed(1));
 assert(Math.abs(calm.x-40)<1,'it drifted with no wind');
 assert(d.z>nt.z,'it did not lift by day ('+d.z.toFixed(2)+' m) more than at night ('+nt.z.toFixed(2)+' m)');
});

test('An HC plume 10 m downwind hides a man lying down at 4 m/s, and not a man standing at 9 m/s',()=>{
 const tauStar=Math.log(SM.SEE.contrastMan/SM.SEE.epsDay);   // 2.7: a man of average eye by day
 /* (Through the gaps 7.290) A line meets the plume's mean torn into billows, so at one moment it may run through a gap
    or a lump: the plume is taken at sixty-four places of its billows, as the wind brings them over two periods of the
    largest (40 m along the wind, 24 m as they turn over), and said to hide a man when it does on average and at most
    of them. */
 const B=CinderSmokeBillows;
 const across=(u,z)=>{const f=F.create(120,80,open);burn(f,30,40,day(u),20);const ph=f.billow,a0=ph.along,r0=ph.rise,taus=[];
  for(let p=0;p<64;p++){ph.along=a0+p*1.37;ph.rise=r0+p*0.71;B.offsets(ph.along,ph.rise,ph.oc,ph.of);taus.push(F.depth(f,40,15,z,40,65,z));}
  return{mean:taus.reduce((a,b)=>a+b,0)/taus.length,hid:taus.filter(t=>t>tauStar).length};};
 const prone4=across(4,.4),stand4=across(4,1.5),stand9=across(9,1.5);
 assert(prone4.mean>tauStar&&prone4.hid>32,'the plume did not hide a prone man at 4 m/s (tau '+prone4.mean.toFixed(2)+' on average, hidden at '+prone4.hid+' of 64 places)');
 assert(stand9.mean<tauStar,'the plume hid a standing man at 9 m/s (tau '+stand9.mean.toFixed(2)+' on average)');
 assert(stand4.mean>1.5*stand9.mean,'a stronger wind did not thin it (tau '+stand4.mean.toFixed(2)+' at 4, '+stand9.mean.toFixed(2)+' at 9 on average)');
});

/* A small open field with two men, for the battle-side checks. */
function field(seed){
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',squads:2,scenario:'none',
  compactLayout:'',mapSize:180,armour:'none',transport:'none',fireSupport:'none',fires:'off',trees:'none'};
 const s=new S(seed);s.objects=[];s.buildings=[];s.zones=[];s.relief=[];s.rebuildSpatial();
 const [a,b]=[s.units.find(u=>u.team===0),s.units.find(u=>u.team===1)];
 Object.assign(a,{x:60,y:90,posture:'stand',path:[]});Object.assign(b,{x:140,y:90,posture:'stand',path:[]});
 return{s,a,b};
}

test('Switched off, smoke is the old disc and no field is made; switched on, it is a source in the field',()=>{
 const was=S.smokeFieldModel.on;
 try{
  S.smokeFieldModel.on=false;
  const {s,a,b}=field(3);
  s.smokeAdd('HC',100,90,{disc:{x:100,y:90,r:4,life:18},team:0});
  assert.equal(s.smokes.length,1,'no disc');assert(!s.smokeField,'a field was made with the switch off');
  assert(!s.sight(a,b),'the disc did not cut the line');
  S.smokeFieldModel.on=true;
  const t=field(3);
  t.s.smokeAdd('HC',100,90,{disc:{x:100,y:90,r:4,life:18},team:0});
  assert.equal(t.s.smokes.length,0,'a disc with the field on');assert(t.s.smokeField,'no field');
  assert.equal(SM.emitters(t.s).length,1,'no source');
 }finally{S.smokeFieldModel.on=was;}
});

test('A man who knows smoke puts it on the line where the wind lays it along, and upwind by the spread of his own throw',()=>{
 const {s,a,b}=field(3);
 const point=(training)=>s.smokeThrowPoint(a,b,training);
 s.wind={x:0,y:3,speed:3,dir:Math.PI/2,gust:1};                  // a crosswind, blowing to +y across the line a-b
 const raw=point(0),known=point(.9);
 assert(Math.abs(raw.y-a.y)<.01,'an untrained man allowed for the wind');
 assert(known.y<a.y-.3&&known.y>a.y-3,'a trained man did not allow for his throw upwind of the line ('+(known.y-a.y).toFixed(2)+' m)');
 s.wind={x:-3,y:0,speed:3,dir:Math.PI,gust:1};                   // back along the line at him: put it long
 const back=point(.9).x-a.x;
 s.wind={x:3,y:0,speed:3,dir:0,gust:1};                          // on along the line to the threat: put it short
 const on=point(.9).x-a.x;
 assert(back>on+10,'the wind along the line did not move his point ('+on.toFixed(1)+' m with it, '+back.toFixed(1)+' m against)');
 assert(back<=30.01,'beyond his throw');
});

console.log(n+' passed');
