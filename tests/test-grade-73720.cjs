/* On the grade 7.37.20: the battle's driver and his lorry on a narrow mountain road and a slippery grade. Shape and
   direction, not golden numbers:
   - a lorry's brakes are laid out for a lorry's stop (half a g), not a car's: the low-loader's front axle no longer
     carries half its brakes on a quarter of its load, and the whole lorry stops as hard as before at full pedal
   - on the proving ground's pass every lorry keeps its outer wheels inside the road's edge by its own width, and none
     of the mixed fleet runs off the road at the hairpins
   - on packed snow a full bowser that cannot climb the pass holds where the grade beats it: it is never put into
     reverse wanting to go on and gives back no ground; on a wet summer day the same bowser climbs it
   node tests/test-grade-73720.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
const scene=(fleet,seed,extra)=>{S.settings=Object.assign({mode:'sandbox',environment:'barren',weather:'CLEAR',timeOfDay:'day',squads:2,mapSize:240,drones:0,fires:'off',armour:'none',transport:'none',fireSupport:'none',proving:{fleet}},extra||{});
 const s=new S(seed);s.setAutoplay&&s.setAutoplay(true);s.step(1/30);return s;};
const veh=(s,no)=>{const L=s.proving.lorries.find(q=>q.no===no);return{L,v:s.vehicles.find(u=>u.id===L.vid)};};

test('A lorry\'s brakes are laid out for half a g: the low-loader\'s front no longer carries half its brakes',()=>{
 S.settings={squads:2,mapSize:300,mode:'economy'};const s=new S(9);s.vehicles=[];s.transports=[];
 const v=s.makeVehicle(0,'lowloader',{x:100,y:150,angle:0},'b');v.path=[];
 s.chassisDrive(v,[{x:300,y:150}],{top:5},1/60);s.chassisStep(1/60);
 const W=v._ch.wheels.filter(w=>w.side<0),front=W[0].brake/W.reduce((a,w)=>a+w.brake,0),last=W[W.length-1].brake/W[0].brake;
 const full=v._ch.wheels.reduce((a,w)=>a+w.brake/w.r,0)/v._ch.m;
 assert.ok(front<0.46,'front share '+(100*front).toFixed(0)+' per cent');
 assert.ok(last>0.25,'rearmost against front '+last.toFixed(2));
 assert.ok(full>9,'full pedal '+full.toFixed(1)+' m/s^2');
});

test('On the pass every lorry keeps its outer wheels inside the road, and none runs off at the hairpins',()=>{
 const s=scene('mixed',1),T=S.circuit.tracks.proving,pass=T.sections.find(q=>q.key==='pass');
 let off=0;const worst={};
 while(s.time<300){s.step(1/30);
  for(const L of s.proving.lorries){if(T.sections[T.sec[L.i]].key!=='pass')continue;const v=s.vehicles.find(u=>u.id===L.vid);
   if(s.onRoad&&!s.onRoad(v.x,v.y)){off+=1/30;worst[L.no]=(worst[L.no]||0)+1/30;}}}
 assert.ok(off<1,'seconds off the road on the pass: '+JSON.stringify(Object.fromEntries(Object.entries(worst).map(([k,x])=>['#'+k,+x.toFixed(1)]))));
 assert.ok(s.proving.lorries.some(L=>L.prog>3000),'the fleet got round to the pass and beyond');
});

test('On packed snow a full bowser that cannot climb holds where the grade beats it; on a wet summer day it climbs',()=>{
 const s=scene('laden',3,{weather:'RAIN'}),{L,v}=veh(s,5);
 let best=0,lost=0,rev=0;
 while(s.time<200){s.step(1/30);best=Math.max(best,L.prog);lost=Math.max(lost,best-L.prog);
  if(v.chd&&v.chd.gear==='R')rev+=1/30;}
 assert.equal(v._ch.wheels[0].g.name,'packed snow','the day is a December one');
 assert.ok(rev<0.5,rev.toFixed(1)+' s in reverse wanting to go on');
 assert.ok(lost<2,'gave back '+lost.toFixed(1)+' m');
 const w=scene('laden',3,{weather:'RAIN',season:'summer',atlas:false}),B=veh(w,5);
 while(w.time<200)w.step(1/30);
 assert.ok(B.L.prog>500,'on wet gravel it climbs: '+Math.round(B.L.prog)+' m');
});

console.log(n+' passed');
