/* Stage 2, W2 — the sound field (STAGE2-PLAN §5.2, §10; sound-field.js). A model (S.soundFieldModel), so what is
   checked is its shape: on a clear line it is the level function to the bit; behind a house it is quieter and comes
   round the corner; a court walled on every side hears little until a wall is blown down (the tile is laid again);
   a sound made indoors leaves through the shell; off, nothing changes; on a real town at night every field is at most
   the free field; a court closed on three sides is heard by fewer than a crossroads, and the way back runs along the
   street; a field made again after an edit is one made fresh; a firefight makes a field a square; a running generator is heard a street away at night. A few seconds. node tests/test-living-2-sound.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,SF=S.soundFieldModel;
const tac={aiProfile:'tactical',timeOfDay:'night',weather:'CLEAR',lighting:'natural',fires:'off',drones:0,factions:['coalition','federation']};
/* An open 240 m field (240 x 176), emptied, with what each check puts on it. */
function open(seed){
 S.settings={...tac,environment:'barren',mode:'skirmish',scenario:'none',mapSize:240,squads:1,armour:'none',transport:'none',fireSupport:'none'};
 const s=new S(seed);s.objects=[];s.buildings=[];s.rebuildSpatial();return s;
}
const house=(s,x,y,w,d)=>{const b={id:s.buildings.length,x,y,w,d};s.buildings.push(b);return b;};
const wall=(s,x,y,w,d,h=3)=>s.object(x,y,w,d,h,'brick',400);
const ev=(x,y,L1,indoor=false)=>({kind:'rifle',x,y,L1,single:L1,indoor,t:0,n:1});
let n=0;const tests=[];const test=(name,f)=>tests.push([name,f]);

test('The switch is a Stage 2 model, on',()=>{
 assert(S.living2Switches.includes('soundFieldModel'));assert.equal(SF.on,true);
});

test('On a clear line the field is the level function to the bit, and the sound comes straight from the source',()=>{
 for(const seed of [1,2,3]){
  const s=open(seed);house(s,40,40,20,14);wall(s,200,60,1,30);s.rebuildSpatial();
  const e=ev(120,120,144),F=s.soundFieldFor(e);assert(F,'a field');
  for(const [x,y] of [[121,120],[150,150],[120,20],[230,170],[10,170],[180,121.3]]){
   const r=Math.hypot(x-120,y-120);
   assert.equal(s.fieldLevelAt(F,x,y,false),S.receivedLevel(144,r,0),'clear line at '+x+','+y);
   const a=s.fieldArrival(F.key,x,y),d=Math.hypot(a.x-x,a.y-y);
   assert(Math.abs(d-Math.min(2,r))<1e-6,'a 2 m step');
   assert(Math.abs(((a.x-x)*(120-x)+(a.y-y)*(120-y))/(d*r)-1)<1e-9,'straight back to the source from '+x+','+y+': '+a.x+','+a.y);
  }
  /* Indoors it is the same less the shell. */
  assert(Math.abs(s.fieldLevelAt(F,150,150,true)-(S.receivedLevel(144,Math.hypot(30,30),0)-10))<1e-9);
 }
});

test('Behind a house: quieter than the clear line, no quieter than over the roof, and it comes round the corner',()=>{
 const s=open(4);house(s,120,100,40,16);s.rebuildSpatial();     // a long house across x 100..140, y 92..108
 const F=s.soundFieldFor(ev(120,60,144));
 const x=120,y=140,r=80,clear=S.receivedLevel(144,r,0),L=s.fieldLevelAt(F,x,y,false);
 assert(L<clear-8,'behind the house it is at least 8 dB down ('+(clear-L).toFixed(1)+')');
 assert(L>=clear-25-1e-9,'never below the roof path');
 /* Off to one side, beyond the corner, it comes round the corner: the step back leads to the end of the house, not
    through it. */
 const a=s.fieldArrival(F.key,128,124);
 assert(a,'an arrival');
 const toward=(a.x-128)/Math.hypot(a.x-128,a.y-124);
 assert(toward>.3,'it turns toward the east end of the house ('+toward.toFixed(2)+')');
 /* In the open beside it the line is clear again. */
 assert.equal(s.fieldLevelAt(F,170,130,false),S.receivedLevel(144,Math.hypot(50,70),0));
});

test('A court walled on every side hears little, until a wall is blown down and its tile laid again',()=>{
 for(const seed of [5,6,7]){
  const s=open(seed),ws=[wall(s,160,140,40,.4),wall(s,160,180,40,.4),wall(s,140,160,.4,40),wall(s,180,160,.4,40)];s.rebuildSpatial();
  const e=ev(60,160,144),F=s.soundFieldFor(e);
  const inside=s.fieldLevelAt(F,160,160,false),openSame=S.receivedLevel(144,100,0);
  assert(inside<=openSame-20+1e-9,'the court is at least 20 dB down ('+(openSame-inside).toFixed(1)+')');
  /* The west wall goes; the grid is rebuilt (the record of edits sees it); the next field asked is made again. */
  ws[2].hp=0;s.rebuildSpatial();
  const F2=s.soundFieldFor({...e});
  assert.notEqual(F2.G,F.G,'made again after its tile changed');
  assert.equal(s.fieldLevelAt(F2,160,160,false),openSame,'with the wall down the court is in sight');
 }
});

test('Made indoors: it leaves through the shell; the rooms of its own building share it',()=>{
 const s=open(8);house(s,100,100,20,20);s.rebuildSpatial();
 const F=s.soundFieldFor(ev(100,100,144,true));
 const r=Math.hypot(60,60);
 assert(Math.abs(s.fieldLevelAt(F,160,160,false)-(S.receivedLevel(144,r,0)-10))<1e-9,'out of the windows, in sight');
 assert.equal(s.fieldLevelAt(F,105,104,true),S.receivedLevel(144,Math.hypot(5,4),0),'the next room');
});

test('Off: eventLevelAt is the level function and no field is made',()=>{
 const s=open(9);house(s,120,100,40,16);s.rebuildSpatial();
 const e=ev(120,60,144);
 SF.on=false;
 try{
  assert.equal(s.soundFieldFor(e),null);
  for(const [x,y,i] of [[120,140,false],[200,30,true],[-20,50,false],[100,200,false]])assert.equal(s.eventLevelAt(e,x,y,i),s.eventLevelPlain(e,x,y,i));
 }finally{SF.on=true;}
 assert.notEqual(s.eventLevelAt(e,120,140,false),s.eventLevelPlain(e,120,140,false),'on, it is the field');
});

test('A grown town at night: every field at most the free field, kept by the square, at least 64 kept',()=>{
 S.settings={...tac,environment:'urban',mode:'skirmish',scenario:'none',districtStyle:'WALLED DISTRICT',mapSize:480,squads:4,armour:'none',transport:'none',fireSupport:'none'};
 const s=new S(11),W=s.map.w,H=s.map.h;
 let rnd=11;const r=()=>((rnd=Math.imul(rnd,1664525)+1013904223>>>0)/4294967296);
 const before=SF.stats.ms,built=SF.stats.built;let less=0,asked=0;
 for(let k=0;k<70;k++){
  const e=ev(r()*W,r()*H,k%3?144:100,false),F=s.soundFieldFor(e);
  for(let q=0;q<40;q++){const x=r()*W,y=r()*H,d=Math.hypot(x-F.x,y-F.y),L=s.fieldLevelAt(F,x,y,false);asked++;
   assert(L<=S.receivedLevel(e.L1,d,0)+1e-9,'never above the free field');if(L<S.receivedLevel(e.L1,d,0)-1)less++;}
 }
 assert(less>asked*.2,'the town is in the way of much of it ('+less+' of '+asked+')');
 assert(s.soundFieldStats().kept>=64);
 const e=ev(W/2,H/2,144),F=s.soundFieldFor(e),F2=s.soundFieldFor(ev(W/2+3,H/2+2,147));
 assert.equal(F.G,F2.G,'one square, one field');
 console.log('    fields: '+(SF.stats.built-built)+' made, '+((SF.stats.ms-before)/(SF.stats.built-built)).toFixed(2)+' ms each on average (480 m town)');
});

/* A quarter of blocks: houses 24 m square at a 36 m pitch, 12 m streets, the first street centred at y 18 and x 18. */
function quarter(seed,court){
 const s=open(seed);
 for(let by=0;by<4;by++)for(let bx=0;bx<6;bx++){
  const x=36*bx+36,y=36*by+36;
  if(court&&bx===2&&by===1){wall(s,x,y-10,20,.4);wall(s,x,y+10,20,.4);wall(s,x+10,y,.4,20);continue;}   // open to the west
  house(s,x,y,24,24);
 }
 s.rebuildSpatial();return s;
}
const lattice=s=>{const out=[];for(let y=2;y<s.map.h;y+=4)for(let x=2;x<s.map.w;x+=4)if(!s.buildings.some(b=>Math.abs(x-b.x)<b.w/2&&Math.abs(y-b.y)<b.d/2))out.push([x,y]);return out;};
test('Shape: a court closed on three sides is heard by fewer than a crossroads; the way back runs along the street',()=>{
 for(const seed of [12,13,14]){
  const cross=quarter(seed,false),court=quarter(seed,true),T=60;
  const heard=(s,x,y)=>{const F=s.soundFieldFor(ev(x,y,110));return lattice(s).filter(([hx,hy])=>s.fieldLevelAt(F,hx,hy,false)>=T).length;};
  const a=heard(cross,90,54),b=heard(court,104,72);console.log('    heard on a 4 m lattice: crossroads '+a+', court '+b);
  assert(b<a*.8,'the court '+b+' against the crossroads '+a);
 }
 /* From down a side street out of sight, the steps back keep to the street, start along it, and reach the source. */
 const s=quarter(15,false),F=s.soundFieldFor(ev(90,54,144));
 let p={x:162,y:90},first=null;
 for(let k=0;k<200&&Math.hypot(p.x-90,p.y-54)>.01;k++){
  const q=s.fieldArrival(F.key,p.x,p.y);assert(q,'an arrival');
  if(!first)first=q;
  assert(!s.buildings.some(b=>Math.abs(q.x-b.x)<b.w/2&&Math.abs(q.y-b.y)<b.d/2),'a step into a house at '+q.x.toFixed(1)+','+q.y.toFixed(1));
  p=q;
 }
 assert(Math.hypot(p.x-90,p.y-54)<.01,'it gets to the source');
 const bearing=Math.abs(Math.atan2(first.y-90,first.x-162));
 assert(bearing>Math.PI*.6&&bearing<=Math.PI,'the first step is up the street (west), not at the source through the houses ('+(bearing*180/Math.PI).toFixed(0)+' deg)');
});

test('The formula: the loss grows with the path difference, to 20 dB for one corner and 25 for more, less the canyon\'s 3',()=>{
 const D=S.soundDiffraction;let last=-1;
 for(const d of [0,.05,.2,.5,1,2,5,20,200]){const v=D(10+d,10,1);assert(v>=last,'grows with the difference');last=v;}
 assert.equal(D(10,10,0),0);assert.equal(D(1000,10,1),17);assert.equal(D(1000,10,3),22);
});

test('Repair: a field made again after an edit is a field made fresh on the ground as it now is',()=>{
 const mk=down=>{const s=open(16),ws=[wall(s,160,140,40,.4),wall(s,160,180,40,.4),wall(s,140,160,.4,40),wall(s,180,160,.4,40)];house(s,90,120,20,16);if(down)ws[2].hp=0;s.rebuildSpatial();return{s,ws};};
 const A=mk(false);const F0=A.s.soundFieldFor(ev(60,160,144));A.ws[2].hp=0;A.s.rebuildSpatial();
 const F1=A.s.soundFieldFor(ev(60,160,144)),B=mk(true),F2=B.s.soundFieldFor(ev(60,160,144));
 assert.notEqual(F1.G,F0.G,'made again');
 for(let y=1;y<176;y+=7)for(let x=1;x<240;x+=7)assert.equal(A.s.fieldLevelAt(F1,x,y,false),B.s.fieldLevelAt(F2,x,y,false),'at '+x+','+y);
});

test('Firefights: twenty shooters build no more fields than squares they fire from',()=>{
 const s=quarter(17,false),guns=[];
 for(let i=0;i<20;i++)guns.push({x:84+(i%5)*16+3,y:50+(i%2)*2});     // five 16 m squares along the street
 const squares=new Set(guns.map(g=>Math.floor(g.x/16)+':'+Math.floor(g.y/16))).size,b0=SF.stats.built;
 for(let t=0;t<60;t++){s.time=t/30;for(let i=0;i<20;i++)if((t+i)%10===0){const e=s.soundEvent('rifle',guns[i].x,guns[i].y,{L1:144});s.soundFieldFor(e);}}
 assert(SF.stats.built-b0<=squares,(SF.stats.built-b0)+' fields for '+squares+' squares');
});

test('A running generator is a sound: heard a street away on a quiet night, not three; silent with the switch off',()=>{
 const run=on=>{
  SF.on=on;const heard=[];
  S.soundHearers.add('test-generator',function(e){if(e.kind!=='generator')return;
   /* Out in the open away from its building (the set stands against one side of it). */
   const n=this.power.nodes.find(n=>n.x===e.x&&n.y===e.y),b=this.buildings[n.building],sx=Math.sign(e.x-b.x)||1;
   heard.push({e,near:this.eventLevelAt(e,e.x+15*sx,e.y,false),far:this.eventLevelAt(e,e.x+90*sx,e.y,false)});});
  try{
   S.settings={...tac,environment:'urban',mode:'skirmish',scenario:'none',districtStyle:'WALLED DISTRICT',mapSize:480,squads:2,armour:'none',transport:'none',fireSupport:'none',power:2,grid:'down'};
   const s=new S(21);s.step(1/30);
   const sets=s.power.nodes.filter(n=>n.kind==='genset'&&n.live).length;
   for(let i=0;i<150;i++){s.time+=1/30;s.tick++;s.stepPower(1/30);}
   return{sets,heard,T:s.soundThreshold()};
  }finally{S.soundHearers.add('test-generator',null);SF.on=true;}
 };
 const on=run(true),off=run(false);
 assert(on.sets>0,'the dark town runs a generator or two');
 assert(on.heard.length>=on.sets*2,'every two seconds');
 for(const h of on.heard){assert(h.near>=on.T,'heard at 15 m ('+h.near.toFixed(1)+')');assert(h.far<on.T,'not at 90 m');}
 assert.equal(off.heard.length,0,'off: silent');
});

for(const [name,f] of tests){const t=Date.now();f();n++;console.log('ok '+n+' - '+name+' ('+(Date.now()-t)+' ms)');}
console.log('1..'+n);
