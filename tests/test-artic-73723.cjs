/* Articulated 7.37.23: tractor units drawing semi-trailers on the battle's fifth wheel. Shape and direction, not golden
   numbers:
   - coupled and standing, the kingpin holds within a centimetre, and the trailer's weight is shared between its own axles
     and the fifth wheel (its nose on the tractor), both bodies level
   - in a steady circle the trailer's wheels run inside the tractor's: their radius is the tractrix's sqrt(R^2 - L^2),
     nothing put in but the pin and wheels that do not slide sideways
   - the articulated fleet goes round the proving ground, none stuck or over on its side
   node tests/test-artic-73723.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
function road(){S.settings={squads:2,mapSize:900,mode:'economy',season:'summer',atlas:false};const s=new S(9);
 s.objects=[];s.buildings=[];s.zones=[];s.relief=[];s._reliefIdx=null;s.rebuildSpatial();for(const u of s.units){u.alive=false;u.dead=true;}
 s.vehicles=[];s.transports=[];s.biome=S.biomes.summer;s.roads=[{points:[[-100,450],[1000,450]],width:900,surface:'asphalt'}];s._roadIx=null;
 if(S.chassisGround)S.chassisGround.forget(s);return s;}
function rig(s,x,y,a){const T=s.makeVehicle(0,'tractor',{x,y,angle:a},'T');T.path=[];const L=s.makeVehicle(0,'semiflat',{x:x-10,y,angle:a},'L');L.path=[];
 L.load={kg:20000,what:'steel',h:1};assert.ok(s.hitchTrailer(T,L),'coupled');const c=s.vehicleDriver(T);if(c)c.driving=0.6;return{T,L};}

test('Coupled and standing, the kingpin holds and the trailer rests on the fifth wheel and its own axles',()=>{
 const s=road(),{T,L}=rig(s,200,450,0);
 for(let k=0;k<180;k++){s.time+=1/60;s.chassisStep(1/60);}
 const [pin,...plates]=L._hitch,onFifth=pin.T+plates.reduce((a,J)=>a+J.T,0),onAxles=L._ch.wheels.reduce((a,w)=>a+w.N,0),share=onFifth/(onFifth+onAxles);
 assert.ok(pin.d<0.01,'the kingpin\'s gap '+(1000*pin.d).toFixed(1)+' mm');
 assert.ok(share>0.2&&share<0.45,'the fifth wheel carries '+(100*share).toFixed(0)+' per cent of the trailer');
 assert.ok(T._ch.wheels.every(w=>w.N>5000),'every tractor wheel on the ground');
 assert.ok(Math.abs(L.pitch||0)<0.02&&Math.abs(T.pitch||0)<0.02,'both level');
});

test('In a steady circle the trailer\'s wheels run inside the tractor\'s, on the tractrix\'s radius',()=>{
 const s=road(),R=25,cx=450,cy=450,{T,L}=rig(s,cx+R,cy,Math.PI/2);let rk=0,rb=0,k=0;
 for(let t=0;t<80;t+=1/60){const a0=Math.atan2(T.y-cy,T.x-cx),pts=[];for(let m=3;m<=60;m+=3){const a=a0+m/R;pts.push({x:cx+R*Math.cos(a),y:cy+R*Math.sin(a)});}
  s.time+=1/60;s.chassisDrive(T,pts,{top:15/3.6},1/60);s.chassisStep(1/60);
  if(t>55){const pin=L._hitch[0],W=L._ch.wheels,xa=W.reduce((q,w)=>q+w.x,0)/W.length;rk+=Math.hypot(pin.ax-cx,pin.ay-cy);rb+=Math.hypot(L.x+Math.cos(L.angle)*xa-cx,L.y+Math.sin(L.angle)*xa-cy);k++;}}
 const Rk=rk/k,Rb=rb/k,Lk=5.2+2.5,want=Math.sqrt(Rk*Rk-Lk*Lk);
 assert.ok(Rk-Rb>0.8,'the trailer cuts '+(Rk-Rb).toFixed(2)+' m inside');
 assert.ok(Math.abs(Rb-want)<0.15,'its wheels at '+Rb.toFixed(2)+' m, the tractrix '+want.toFixed(2)+' m');
});

test('The articulated fleet goes round the proving ground, none stuck or over',()=>{
 S.settings={mode:'sandbox',environment:'barren',weather:'CLEAR',season:'summer',atlas:false,timeOfDay:'day',squads:2,mapSize:240,drones:0,fires:'off',armour:'none',transport:'none',fireSupport:'none',proving:{fleet:'artics'}};
 const s=new S(1);s.setAutoplay&&s.setAutoplay(true);
 while(s.time<240)s.step(1/30);
 const R=s.proving;
 assert.equal(R.lorries.filter(L=>L.tid!=null).length,5,'five tractors, each with its trailer');
 for(const L of R.lorries)assert.ok(L.prog>1500,'#'+L.no+' drove '+Math.round(L.prog)+' m');
 assert.ok(R.lorries.every(L=>!L.tipped&&!L.stuck),'none stuck or over');
});

console.log(n+' passed');
