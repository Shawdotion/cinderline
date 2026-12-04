/* The proving ground 7.37.17: the battle's lorries at work on every kind of road. Shape and direction, not golden
   numbers:
   - the course closes into one loop of its six roads, the pass climbs a ridge at a mountain road's grades, and its
     hairpins are widened for the lorries
   - the battle's driver takes a bend slower in a full bowser than in the same bowser empty: the fuel raises its centre
     of mass, and he keeps his share of what keeps it on its wheels (a 3-tonner's crates, low in its body, leave it
     sliding before it would tip: there his grip is what he keeps a share of, laden or not)
   - on the proving ground every lorry goes round, keeping to each road's limit (a fifth over it at most: pulling away from
     a corner his speed runs a little past what he means, as anybody's does)
   node tests/test-proving-73717.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation,DM=CinderDMath;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
function scene(fleet,seconds){
 S.settings={mode:'sandbox',environment:'barren',weather:'CLEAR',season:'summer',timeOfDay:'day',squads:2,mapSize:240,drones:0,fires:'off',armour:'none',transport:'none',fireSupport:'none',proving:{fleet}};
 const s=new S(4);s.setAutoplay&&s.setAutoplay(true);
 const top={};
 while(s.time<seconds){s.step(1/30);for(const L of s.proving.lorries){const T=S.circuit.tracks.proving,k=T.sections[L.sec].key;top[k]=Math.max(top[k]||0,L.speed);}}
 return{s,top};
}

test('The course closes into one loop of six roads; the pass climbs a ridge at a mountain road\'s grades, its hairpins widened',()=>{
 const T=S.circuit.layout('proving');
 assert.ok(T.L>6000&&T.L<10000,'a loop of '+Math.round(T.L)+' m');
 assert.deepEqual(T.sections.map(q=>q.key),['highway','slip','town','country','pass','track']);
 for(const q of T.sections)assert.ok(q.s1-q.s0>200,q.key+' '+Math.round(q.s1-q.s0)+' m');
 for(const v of Object.values(T.free))assert.ok(v>50,'the free straights are straights: '+JSON.stringify(T.free));
 /* the ridge on the battle's own ground: the relief and the road beds */
 const {s}=scene('drivers',0.1),pass=T.sections.find(q=>q.key==='pass');
 let zMin=Infinity,zMax=-Infinity,steep=0,wide=0,pins=0;
 for(let i=Math.ceil(pass.s0/T.ds);i<Math.floor(pass.s1/T.ds)-10;i++){
  const z=s.heightAt(T.x[i],T.y[i]),z2=s.heightAt(T.x[i+10],T.y[i+10]),g=Math.abs(z2-z)/(10*T.ds);
  zMin=Math.min(zMin,z);zMax=Math.max(zMax,z);steep=Math.max(steep,g);
  if(Math.abs(T.k[i])>1/16){pins++;if(T.W[i]>=9)wide++;}
 }
 assert.ok(zMax-zMin>40,'the pass climbs '+(zMax-zMin).toFixed(0)+' m');
 assert.ok(steep>0.05&&steep<0.12,'its steepest 20 m at '+(100*steep).toFixed(1)+' per cent');
 assert.ok(pins>0&&wide===pins,'its hairpins widened to 9 m ('+wide+' of '+pins+' samples)');
});

test('The battle\'s driver takes a 30 m bend slower in a full bowser than in an empty one',()=>{
 const run=(fill)=>{
  S.settings={squads:2,mapSize:300,mode:'economy'};
  const s=new S(9);s.objects=[];s.buildings=[];s.zones=[];s.relief=[];s._reliefIdx=null;s.rebuildSpatial();
  for(const u of s.units){u.alive=false;u.dead=true;}
  s.vehicles=[];s.transports=[];s.biome=S.biomes.summer;s.roads=[{points:[[-50,150],[350,150]],width:400,surface:'asphalt'}];s._roadIx=null;
  if(S.chassisGround)S.chassisGround.forget(s);
  const R=30,cx=150,cy=150,v=s.makeVehicle(0,'bowser',{x:cx+R,y:cy,angle:Math.PI/2},'bend');v.path=[];
  v.fill=fill;
  const crew=s.vehicleDriver(v);if(crew)crew.driving=1;
  let sum=0,k=0;
  for(let t=0;t<30;t+=1/60){
   /* the circle ahead of him, 60 m of it, round the way he faces */
   const a0=DM.atan2(v.y-cy,v.x-cx),pts=[];for(let m=2;m<=60;m+=2){const a=a0+m/R;pts.push({x:cx+R*Math.cos(a),y:cy+R*Math.sin(a)});}
   s.time+=1/60;s.chassisDrive(v,pts,{top:20},1/60);s.chassisStep(1/60);
   if(t>15){const b=v._ch;sum+=Math.hypot(b.vx,b.vy);k++;}
  }
  return sum/k;
 };
 const empty=run(0),full=run(1);
 assert.ok(empty>6&&full>6,'it goes round: '+empty.toFixed(2)+' and '+full.toFixed(2)+' m/s');
 assert.ok(full<empty*0.97,'full '+(3.6*full).toFixed(1)+' km/h against empty '+(3.6*empty).toFixed(1)+' km/h');
});

test('On the proving ground every lorry goes round, keeping to each road\'s limit',()=>{
 const {s,top}=scene('mixed',150);
 for(const L of s.proving.lorries)assert.ok(L.prog>500,'#'+L.no+' '+L.cls+' drove '+Math.round(L.prog)+' m');
 const T=S.circuit.tracks.proving;
 for(const q of T.sections)if(top[q.key]!=null&&isFinite(q.lim))assert.ok(top[q.key]<=q.lim*1.2,q.key+': '+(3.6*top[q.key]).toFixed(0)+' km/h against '+Math.round(q.lim*3.6));
 assert.ok(s.proving.lorries.every(L=>!L.tipped),'none over on its side');
});

console.log(n+' passed');
