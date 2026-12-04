/* GENERATED from src/air-scenes.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Air & Home Front 4.1 — what a sortie looks like: the places, the people and the acts the air viewer films.

   THE AIRFIELD   the runway and its lights, the taxiways, the hardened shelters the jets live in, the
                  tower; the country round it from the war's own map. A jet is walked round by its pilot
                  and the crew chief, strapped into, started with a man standing by with the fire bottle,
                  checked surface by surface, unchocked, taxied out to the end where the armourers pull
                  the pins, cleared, lined up, run up — the burner lit at night — and flown off; and comes
                  back down the approach lights, puts its tyres down in a puff of rubber, rolls out, turns
                  off, taxis in and is shut down and turned round: fuel, and bombs off a trolley.
   THE CARRIER    the deck crews in their colours. Brown, the plane captain; blue, the chocks and chains;
                  yellow, the directors who walk the aircraft to the catapult and the shooter who launches
                  it; green, the catapult and wire crews who hook it up; red, the ordnance men who arm it;
                  white, the safety checkers and the landing signal officer; purple, the fuel. The blast
                  deflector comes up, the controls are wiped out, the shooter touches the deck, and the
                  stroke takes it from rest to flying in under three seconds. Coming back it flies the
                  ball down to the wires and is stopped in a hundred metres.
   HELICOPTERS    started with the rotor turning slowly up to speed, a hover check, then nose down and away.
   IN THE AIR     the flight out over the real ground of the war, in cuts; over the fight, its passes —
                  roll in, dive, bombs off, pull out — with the battle going on beneath it and the flak
                  coming up when there is any; shot down, the seat and the parachute, if he got out.

   Every act is timed in real seconds; what the war says decides which acts there are and when the next
   one may begin (air-view.js). Presentation only. */
(function(root){
'use strict';
if(typeof document==='undefined')return;
const AV=root.CinderAirView,AM=root.CinderAirModels;
if(!AV||!AM)return;
const {clamp,lerp,smooth,TAU,DEG}=AV.util,v3=AV.v3,m3=AV.m3,m4=AV.m4;
const wrap=(a     )=>{while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a;};
const seg=(t     ,a     ,b     )=>clamp((t-a)/(b-a),0,1);
const toward=(v     ,to     ,rate     ,dt     )=>v<to?Math.min(to,v+rate*dt):Math.max(to,v-rate*dt);
const hex=AM.hex;
const SC     =AV.SCENES={acts:{}};
const A     =SC.acts;

/* ==== props ================================================================================================ */

const PROPS     ={};
function prop(name     ){
 if(PROPS[name])return PROPS[name];
 const m=new AM.Mesh();
 if(name==='ladder'){for(const x of [-.22,.22])m.cyl([x,0,0],[x,3.1,0],.025,.025,hex('#d9c045'),6,true);for(let y=.3;y<3;y+=.32)m.cyl([-.22,y,0],[.22,y,0],.018,.018,hex('#d9c045'),5,true);}
 else if(name==='chock'){m.box([0,.1,0],[.18,.1,.12],hex('#e0c33a'));m.box([.55,.1,0],[.18,.1,.12],hex('#e0c33a'));m.cyl([0,.12,0],[.55,.12,0],.012,.012,hex('#c9c9c0'),4);}
 else if(name==='bottle'){m.cyl([0,.2,0],[0,1.25,0],.17,.17,hex('#b52e22'),10,true);m.cyl([0,1.25,0],[0,1.4,0],.05,.05,hex('#222'),6,true);for(const z of [-.25,.25])m.cyl([0,.18,z-.04],[0,.18,z+.04],.18,.18,hex('#222'),10,true);m.cyl([0,.18,-.22],[0,.18,.22],.03,.03,hex('#666'),5,true);}
 else if(name==='cart'){m.box([0,.45,0],[1.6,.12,.6],hex('#5b5f4a'));for(const z of [-.45,.45])for(const x of [-1.1,1.1])m.cyl([x,.25,z-.06],[x,.25,z+.06],.25,.25,hex('#222'),10,true);for(const z of [-.3,.3])m.cyl([1.1,.75,z],[-1.1,.75,z],.17,.17,hex('#56604a'),10,true);m.box([2,.3,0],[.4,.04,.04],hex('#444'));}
 else if(name==='bowser'){m.box([0,1.35,0],[3.6,1.1,1.2],hex('#c8a53d'));m.box([4.2,1.1,0],[.9,1.1,1.2],hex('#3a4a55'));m.box([4.6,1.7,0],[.4,.5,1.1],hex('#1d2a30'));for(const x of [-2.6,-1.2,3.9])for(const z of [-1.05,1.05])m.cyl([x,.5,z-.15],[x,.5,z+.15],.5,.5,hex('#1c1c1c'),12,true);}
 else if(name==='tug'){m.box([0,.6,0],[1.5,.45,.9],hex('#e3c04a'));m.box([-.6,1.35,0],[.5,.35,.7],hex('#2a3540'));for(const x of [-1,1])for(const z of [-.85,.85])m.cyl([x,.4,z-.12],[x,.4,z+.12],.4,.4,hex('#1c1c1c'),10,true);}
 else if(name==='board'){m.box([0,0,0],[.02,.25,.35],hex('#e9e9e2'));m.box([.025,0,0],[.002,.12,.25],hex('#222'));}
 else if(name==='pins'){m.box([0,0,0],[.01,.25,.04],hex('#d4382b'));m.box([0,-.05,.08],[.01,.2,.04],hex('#d4382b'));}
 else if(name==='bomb'){m.cyl([.9,0,0],[-.9,0,0],.17,.17,hex('#56604a'),10,true);m.cyl([.9,0,0],[1.15,0,0],.17,.04,hex('#56604a'),10,true);for(let k=0;k<4;k++){const a=k/4*TAU;m.box([-.85,Math.cos(a)*.22,Math.sin(a)*.22],[.15,.01,.12],hex('#4a5040'),[1,0,0],[0,Math.cos(a),Math.sin(a)],[0,-Math.sin(a),Math.cos(a)]);}}
 else if(name==='rocket'){m.cyl([.6,0,0],[-.6,0,0],.035,.035,hex('#ccc'),6,true);}
 else if(name==='seat'){m.box([0,.4,0],[.35,.5,.3],hex('#2e3134'));m.box([-.25,1,0],[.12,.25,.25],hex('#2e3134'));m.sphere([0,1.2,0],.16,hex('#c9c9c0'),6);}
 else if(name==='chute'){m.sphere([0,0,0],4,hex('#c6a24a'),12,[1,.42,1]);for(let k=0;k<8;k++){const a=k/8*TAU;m.cyl([Math.cos(a)*3.8,-.4,Math.sin(a)*3.8],[0,-7,0],.02,.02,hex('#ddd'),3);}m.box([0,-7.5,0],[.2,.5,.2],hex('#5d6a4c'));m.sphere([0,-6.8,0],.16,hex('#c9c9c0'),6);}
 else if(name==='shuttle'){m.box([0,.08,0],[.5,.08,.25],hex('#9a9d9f'));}
 else if(name==='unit'){m.cyl([0,0,0],[1,0,0],1,1,hex('#202020'),5,false);}
 else if(name==='hose'){m.cyl([0,0,0],[1,0,0],1,1,hex('#1e1e1e'),5,false);}
 else if(name==='crate'){m.box([0,.4,0],[.6,.4,.5],hex('#5b5a3d'));}
 else if(name==='lzSmoke'){m.cyl([0,0,0],[0,.3,0],.08,.08,hex('#3a5a2a'),6,true);}
 else if(name==='wreck'){m.box([0,1,0],[5,1,2],hex('#232323'));m.box([-2,1.6,1.5],[2,.3,2.5],hex('#1a1a1a'));}
 PROPS[name]=m;return m;
}
/* A rod from a to b of radius r: wires, hoses, cables, tow bars. */
function rod(D     ,a     ,b     ,r     ,mesh      ){
 const d=v3.sub(b,a),len=v3.len(d);if(len<.01)return;
 const x=v3.mul(d,1/len),up=Math.abs(x[1])>.95?[1,0,0]:[0,1,0],z=v3.norm(v3.cross(x,up)),y=v3.cross(z,x);
 D.opaque.push({mesh:mesh||prop('unit'),m:m4.rt([x[0],y[0],z[0],x[1],y[1],z[1],x[2],y[2],z[2]],a,[len,r,r]),spec:.2});
}
const at=(R     ,p     )=>m4.rt(R||[1,0,0,0,1,0,0,0,1],p);

/* ==== what is flying, and from where ======================================================================= */

function wTypes(){return(root.CinderWar&&root.CinderWar.AIR_TYPES)||{};}
/* The subject: the war's aircraft, or the demo's. */
function subject(F     ){
 const T=wTypes();
 if(F.a){const a=F.a,TT=T[a.type]||{},b=F.base;
  return{type:a.type,model:(TT.model||['viper','flanker'])[a.team]||'viper',team:a.team,name:a.name,label:TT.label||a.type,rotor:!!TT.rotor,ab:a.type==='fighter'||a.type==='navy',
   base:b&&b.kind==='carrier'?'carrier':'airfield',baseName:b?b.name:'the airfield',speed:(TT.speed||9000)/60,mission:a.mission};}
 const d=F.src.demo||{};
 const type=d.type||'fighter',TT=T[type]||{};
 const model=d.model||(TT.model||['viper','flanker'])[d.team||0]||'viper';
 return{type,model,team:d.team||0,name:d.name||'Viper 1-1',label:TT.label||'Fighter-bomber',rotor:!!TT.rotor||/apache|hind|hawk|hip/.test(model),ab:!/hog|rook|shadow|owl|apache|hind|hawk|hip/.test(model),
  base:d.base||'airfield',baseName:d.baseName||(d.base==='carrier'?'the carrier group':'Hollford airfield'),speed:(TT.speed||13000)/60,mission:d.mission||{kind:'cas'}};
}
function pilotName(F     ){
 if(F.a&&F.war){const p=F.war.people[F.a.pilot];if(p)return p.name;}
 return(F.src.demo&&F.src.demo.pilot)||'the pilot';
}
function short(name     ){const p=String(name).split(' ');return p.length>1?p[p.length-1]:name;}
/* A runway's number from its heading. */
function runwayNo(angle     ){const b=((90+angle/DEG)%360+360)%360;const n=Math.round(b/10)||36;return String(n).padStart(2,'0');}

/* ==== the places =========================================================================================== */

const AF={L:1800,tz:-160,shelters:[-230,-150,-70,10,90],shelterZ:-300,hold:[-820,-48],arm:[-820,-118],lineup:[-786,0],helo:[[140,-196],[176,-196],[110,-196]],tower:[200,-220]};
const CV={deck:20.2,cat:{x0:49.5,x1:161.7,z:5},park:[[-62,18,1.57],[-84,20,1.57],[-106,20,1.57],[72,24,1.57],[94,24,1.57],[116,24,1.57]],helo:[[-128,14],[-112,14]],island:[-26,24],
 lso:[-138.6,-33],lens:[-99.3,22.4,-33],ld:{x:-158.4,z:-6,ax:Math.cos(-9*DEG),az:Math.sin(-9*DEG)}};
const along=(t     ,off     )=>[CV.ld.x+CV.ld.ax*t-CV.ld.az*off,CV.ld.az*t+CV.ld.ax*off+CV.ld.z];

SC.build=function(F     ){
 const s=subject(F),S     ={s,kind:s.base,heli:s.rotor,world:'base',wind:[-4,0,1],gy:0,props:[],people:[],extras:[],bombs:[],seed:F.war?F.war.seed:4242};
 S.star=AV.aircraft(s.model,s.team);
 S.star.ab=0;S.star.canopy=1;S.star.pilotIn=true;
 const W=root.CinderWar;
 const land=AV.landOf(F.war||null);S.land=land;
 if(s.base==='carrier'){
  S.gy=CV.deck;S.wind=[-15,0,.5];S.sunTurn=Math.PI/2;
  S.ship=AM.carrier();S.escort=AM.escort();S.sea=AV.seaPlane(30000);
  S.groundAt=(x     ,z     )=>Math.abs(z)<38&&x>-166&&x<166?CV.deck:0;
  /* The others on deck: parked, chained, wings and all. */
  const others=F.war?F.war.air.aircraft.filter((x     )=>x.base===(F.a&&F.a.base)&&x!==F.a&&x.state!=='down'&&['ready','turnaround','repair','preflight'].includes(x.state)):[{type:'navy'},{type:'navy'},{type:'navy'}];
  others.slice(0,5).forEach((o     ,i     )=>{const T=wTypes()[o.type]||{};const ac=AV.aircraft((T.model||['hornet','hornet'])[s.team]||'hornet',s.team);const p=CV.park[(i+1)%CV.park.length];
   ac.p=[p[0],CV.deck+ac.model.gearH,p[1]];ac.yaw=p[2];ac.canopy=.0;S.extras.push(ac);});
 }else{
  const b=F.base||{x:land.w/2||5000,y:land.h/2||5000,angle:Math.PI/2};
  const frame={x:b.x,y:b.y,angle:b.angle||0};
  S.frame=frame;S.sunTurn=-(b.angle||0);
  S.field=AM.airfield({len:AF.L});
  S.terrain=AV.terrain(land,frame,7000,70,{flat:{x:0,z:-110,hx:1050,hz:300,blend:650,y:-.45}});
  const dr=AV.dressing(land,frame,S.terrain,{treeRadius:2600,treeCount:3200,avoid:(x     ,z     )=>Math.abs(x)<1250&&z>-480&&z<200});
  S.houses=dr.houses;S.trees=dr.trees;
  S.lines=taxiLines();
  S.groundAt=(x     ,z     )=>Math.abs(x)<1050&&z>-410&&z<190?0:S.terrain.heightAt(x,z);
  S.rwy=runwayNo(b.angle||0);
  /* The others: in their shelters, or on the apron. */
  const mine=F.war?F.war.air.aircraft.filter((x     )=>x.base===(F.a&&F.a.base)&&x!==F.a&&x.state!=='down'&&['ready','turnaround','repair','preflight'].includes(x.state)):[{type:'fighter'},{type:'attack'},{type:'helo'}];
  let k=0,hk=0;
  S.shelter=AF.shelters[hashIdx(F.a?F.a.id:'demo',5)];
  for(const o of mine){const T=wTypes()[o.type]||{};const ac=AV.aircraft((T.model||['viper','flanker'])[s.team]||'viper',s.team);
   if(T.rotor){const p=AF.helo[(hk++ +1)%AF.helo.length];ac.p=[p[0],ac.model.gearH,p[1]];ac.yaw=Math.PI/2;}
   else{let x=AF.shelters[k++%5];if(x===S.shelter)x=AF.shelters[k++%5];if(k>5)continue;ac.p=[x,ac.model.gearH,AF.shelterZ];ac.yaw=-Math.PI/2;ac.canopy=0;}
   S.extras.push(ac);}
 }
 /* The crews. */
 const P=(j     ,o      )=>{const f=AV.person(j,o);S.people.push(f);return f;};
 S.pilot=P('pilot');S.pilot.visible=false;
 if(s.base==='carrier'){
  S.captain=P('brown');S.blue1=P('blue');S.blue2=P('blue');S.yellow1=P('yellow');S.shooter=P('yellow');S.green1=P('green');S.green2=P('green');
  S.red1=P('red');S.red2=P('red');S.white1=P('white');S.purple=P('purple');S.lsoMan=P('white');S.chief=S.captain;
  S.lsoMan.p=[CV.lso[0],CV.deck,CV.lso[1]];S.lsoMan.yaw=Math.PI;
  /* A few more about the deck, at their jobs. */
  for(const [j,x,z] of [['yellow',-40,30],['blue',20,28],['purple',-70,26],['green',-80,-20],['white',30,-26],['red',100,30],['brown',-90,28]]){const f=P(j);f.p=[x,CV.deck,z];f.idle=true;f.yaw=Math.random()*TAU;}
 }else{
  S.chief=P('ground');S.crew1=P('ground');S.crew2=P('ground');S.arm1=P('ground');S.arm2=P('ground');
  S.arm1.p=[AF.arm[0]-14,0,AF.arm[1]+4];S.arm2.p=[AF.arm[0]+14,0,AF.arm[1]+4];
  for(const [x,z] of [[-120,-214],[-40,-232],[60,-240]]){const f=P('ground');f.p=[x,0,z];f.idle=true;}
 }
 placeHome(F,S);
 S.baseGroundAt=S.groundAt;S.baseGy=S.gy;
 SC.extend(S);
 return S;
};
function hashIdx(id     ,n     ){let h=2166136261;for(const c of String(id)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return(h>>>0)%n;}
function taxiLines(){
 const m=new AM.Mesh(),Y=.07,y=[.85,.68,.12,1];
 const line=(x0     ,z0     ,x1     ,z1     ,w     )=>{const dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz)||1,nx=-dz/l*w,nz=dx/l*w,n=[0,1,0];
  const a=m.vert([x0+nx,Y,z0+nz],n,y),b=m.vert([x1+nx,Y,z1+nz],n,y),c=m.vert([x1-nx,Y,z1-nz],n,y),d=m.vert([x0-nx,Y,z0-nz],n,y);m.i.push(a,c,b,a,d,c);};
 line(-840,AF.tz,840,AF.tz,.18);
 for(const x of [-820,-450,0,450,820])line(x,AF.tz,x,-26,.18);
 for(const x of AF.shelters)line(x,-288,x,AF.tz,.15);
 /* The hold lines across the connectors: two solid and two dashed, yellow. */
 for(const x of [-820,-450,0,450,820]){for(const d of [0,.6])line(x-11,-46-d,x+11,-46-d,.1);}
 return m;
}
/* Where the subject starts: in its shelter, on its spot on deck, or on the apron. */
function toBase(S     ){if(S.world!=='base'){S.world='base';S.groundAt=S.baseGroundAt;S.gy=S.baseGy;}}
function placeHome(F     ,S     ){
 toBase(S);
 const a=S.star,s=S.s;
 if(S.kind==='carrier'){
  if(S.heli){const p=CV.helo[0];a.p=[p[0],CV.deck+a.model.gearH,p[1]];a.yaw=Math.PI/2;}
  else{const p=CV.park[0];a.p=[p[0],CV.deck+a.model.gearH,p[1]];a.yaw=p[2];}
 }else{
  if(S.heli){const p=AF.helo[0];a.p=[p[0],a.model.gearH,p[1]];a.yaw=Math.PI/2;}
  else{a.p=[S.shelter,a.model.gearH,AF.shelterZ];a.yaw=-Math.PI/2;}
 }
 a.pitch=0;a.roll=0;a.gear=1;a.vel=[0,0,0];S.where='home';
 void s;
}
/* A point in the subject's own frame (x forward, z right) on the ground. */
function L(S     ,lx     ,lz     ,y      ){const R=m3.ry(S.star.yaw),w=m3.apply(R,[lx,0,lz]);return[S.star.p[0]+w[0],y==null?S.gy:y,S.star.p[2]+w[2]];}
/* A point beside the subject in the camera's terms: `back` behind, `side` to its right, `up` above. */
function rel(S     ,fwd     ,side     ,up     ,a      ){a=a||S.star;const M=AV.aircraftMatrix(a);return m4.point(M,[fwd,up,side]);}
function onGround(S     ,a     ){a=a||S.star;a.p[1]=S.gy+a.model.gearH*(.5+.5*a.gear);}

/* ==== the scene, every frame =============================================================================== */

SC.extend=function(S     ){
 S.focus=(F     )=>{
  const a=S.star;
  if(S.focusOn==='pilot'&&S.pilot.visible)return[S.pilot.p[0],S.pilot.p[1]+1.4,S.pilot.p[2]];
  return a.p.slice();
 };
 S.groundCam=(F     )=>{
  if(S.world==='air')return v3.add(S.star.p,[-600,-S.star.p[1]+S.groundAt(S.star.p[0]-600,S.star.p[2]+300)+2,300]);
  if(S.kind==='carrier')return S.star.p[0]<-120?[CV.lso[0],CV.deck+1.7,CV.lso[1]]:[CV.island[0],CV.deck+28,CV.island[1]+4];
  return[AF.tower[0],22,AF.tower[1]];
 };
 S.update=(F     ,dt     )=>{
  const t=F.t;
  for(const f of S.people){
   if(!f.idle||!f.visible)continue;
   f.idleT=(f.idleT||0)-dt;
   if(f.idleT<=0){f.idleT=4+Math.random()*7;f.idleTo=Math.random()<.5?null:[f.p[0]+(Math.random()-.5)*12,f.p[1],f.p[2]+(Math.random()-.5)*12];f.idlePose=Math.random()<.4?'work':null;}
   if(f.idleTo&&!AV.walkTo(f,f.idleTo,dt,1.1)){}else{f.move=0;AV.stride(f,0);if(f.idlePose)AV.pose(f,f.idlePose,t);else{f.pose=null;f.armL=[.08,0,.2];f.armR=[.08,0,.2];}}
  }
  /* Rotors turn; engines settle to their targets. */
  const a=S.star;
  if(a.rotorRpm>0)a.rotor=(a.rotor+a.rotorRpm*dt*TAU*4.3)%TAU;
  if(S.field)for(const p of S.field.parts){if(p.spin)p.ang=((p.ang||0)+dt*p.spin)%TAU;}
  /* Heat off a running jet; rotor wash off a running helicopter. */
  if(a.model.kind==='jet'&&a.rpm>.3&&S.world==='base'){const M=AV.aircraftMatrix(a);for(const e of a.model.engines)if(Math.random()<.5*a.rpm){const w=m4.point(M,e),b=m4.dir(M,[-1,0,0]);
   F.fx.emit({p:w,v:v3.add(v3.mul(b,10+30*a.rpm*a.rpm),[(Math.random()-.5)*2,1,(Math.random()-.5)*2]),life:.7,size:.35,grow:3,col:[.7,.7,.7,.012+.018*a.ab],drag:1.5,kind:0});}}
  if(a.model.kind==='helo'&&a.rotorRpm>.5){const g=S.groundAt(a.p[0],a.p[2]),h=a.p[1]-g;if(h<25){const k=a.rotorRpm*(1-h/25);
   for(let i=0;i<4;i++)if(Math.random()<k){const ang=Math.random()*TAU,r=a.model.rotorR*(.6+Math.random()*.6);const wet=F.env.wet>.3||S.kind==='carrier';
    F.fx.emit({p:[a.p[0]+Math.cos(ang)*r,g+.4,a.p[2]+Math.sin(ang)*r],v:[Math.cos(ang)*(8+Math.random()*6),1.2,Math.sin(ang)*(8+Math.random()*6)],life:1.6,size:1.2,grow:3,col:wet?[.8,.82,.84,.12]:[.55,.5,.4,.18],drag:1.2,kind:0});}}}
  /* Bombs falling. */
  for(const b of S.bombs){if(b.done)continue;b.v[1]-=9.81*dt;b.p=v3.add(b.p,v3.mul(b.v,dt));const g=S.groundAt(b.p[0],b.p[2]);if(b.p[1]<=g){b.done=true;boom(F,S,[b.p[0],g,b.p[2]],b.size||1);}}
  S.bombs=S.bombs.filter((b     )=>!b.done);
  if(S.air&&S.world==='air')airLife(F,S,dt);
  void t;
 };
 S.envTweak=(F     ,E     )=>{if(S.kind==='carrier'&&S.world!=='air')E.flow=15;};
 S.draw=(F     ,D     )=>{
  const night=F.env.night>.4,sun=F.env.sunDir,shadowK=clamp(F.env.sunCol[0]/2,0,.6);
  const G=S.world==='air'?null:S.gy;
  if(S.world==='air'&&S.air){
   D.opaque.push({mesh:S.air.terrain,m:m4.ident(),mat:4,spec:.04});D.opaque.push({mesh:S.air.far,m:m4.ident(),mat:4,spec:.02});
   if(S.air.houses.i.length)D.opaque.push({mesh:S.air.houses,m:m4.ident(),spec:.1});
   for(const w of S.air.wrecks||[])D.opaque.push({mesh:prop('wreck'),m:at(m3.ry(w.yaw),w.p),spec:.05});
  }else if(S.kind==='carrier'){
   D.opaque.push({mesh:S.sea,m:m4.ident(),mat:5,spec:1});
   D.opaque.push({mesh:S.ship.body,m:m4.ident(),mat:8,spec:.2});
   for(const p of S.ship.parts){const up=S.jbd||0;D.opaque.push({mesh:p.mesh,m:m4.mul(at(null,p.pivot),at(m3.rz(lerp(Math.PI/2,.55,up)),[0,0,0])),spec:.2});}
   D.opaque.push({mesh:S.escort.body,m:at(null,[-1300,0,1500]),spec:.2});D.opaque.push({mesh:S.escort.body,m:at(null,[-2100,0,-1900]),spec:.2});
   deckLights(F,S,D,night);
   if(S.wire){rod(D,S.wire[0],S.wire[2],.035);rod(D,S.wire[2],S.wire[1],.035);}
   if(S.shuttle)D.opaque.push({mesh:prop('shuttle'),m:at(null,S.shuttle),spec:.3});
  }else if(S.country){
   /* (a fight over its own country, not the airfield: wings-range.js draws it) */
   S.country.draw(D);
  }else{
   D.opaque.push({mesh:S.terrain,m:m4.ident(),mat:4,spec:.04});
   D.opaque.push({mesh:S.field.body,m:m4.ident(),spec:.15});
   D.decal.push({mesh:S.field.runway,m:m4.ident(),mat:1,spec:.2});
   D.decal.push({mesh:S.field.taxi,m:m4.ident(),mat:2,spec:.15});
   D.decal.push({mesh:S.lines,m:m4.ident(),mat:0,spec:.1,tint:[1.1,1.1,1.1]});
   for(const p of S.field.parts){const R=p.sock?m3.ry(Math.atan2(-S.wind[2],S.wind[0])||0):m3.axis(p.axis,p.ang||0);D.opaque.push({mesh:p.mesh,m:at(R,p.pivot),spec:.2});}
   if(S.houses.i.length)D.opaque.push({mesh:S.houses,m:m4.ident(),spec:.1});
   if(S.trees.i.length)D.opaque.push({mesh:S.trees,m:m4.ident(),spec:.05});
   fieldLights(F,S,D,night);
  }
  if(S.world!=='air'){
   for(const x of S.extras)AV.drawAircraft(D,x,{ground:G,shadowK,sun,fx:F.fx,dark:F.env.night+(1-F.env.daylight)*.5});
   for(const f of S.people)AV.drawPerson(D,f,{night,ground:G,shadowK});
   for(const p of S.props){if(!p.visible)continue;D.opaque.push({mesh:prop(p.name),m:p.m||at(m3.ry(p.yaw||0),p.p),spec:.2});}
  }
  for(const b of S.bombs)D.opaque.push({mesh:prop(b.size<.5?'rocket':'bomb'),m:at(m3.euler(AV.yawOf(b.v[0],b.v[2]),Math.atan2(b.v[1],Math.hypot(b.v[0],b.v[2])),0),b.p),spec:.2});
  if(S.chute&&S.chute.visible)D.opaque.push({mesh:prop('chute'),m:at(m3.ry(S.chute.spin||0),S.chute.p),spec:.15});
  if(S.seat&&S.seat.visible)D.opaque.push({mesh:prop('seat'),m:at(m3.euler(0,S.seat.tumble||0,0),S.seat.p),spec:.2});
  const hide=F.rig.hidePilot&&F.rig.mode==='cockpit';
  AV.drawAircraft(D,S.star,{ground:S.world==='air'?S.groundAt(S.star.p[0],S.star.p[2]):G,shadowK,sun,fx:F.fx,hidePilot:hide,dark:F.env.night+(1-F.env.daylight)*.5+(F.env.cloud>.8?.2:0)});
  if(S.drawExtra)S.drawExtra(F,S,D);
 };
};

/* Lights on a field: the runway edges, the thresholds, the approach and its running strobes, the taxiways,
   the PAPI. On a wet night each throws a streak back across the tarmac towards whoever is looking. */
function fieldLights(F     ,S     ,D     ,night     ){
 const k=night?1:.02+.1*(1-F.env.daylight)+(F.env.weather!=='CLEAR'&&!night?.08:0);if(k<=.015)return;
 const cam=F.rig.pos,wet=F.env.wet,t=F.t;
 const glow=(p     ,c     ,s     ,i     )=>{D.add.push(p[0],p[1],p[2],s,c[0]*i,c[1]*i,c[2]*i,1,0,0,0,1);
  if(wet>.2&&p[1]<1.2){const dx=cam[0]-p[0],dz=cam[2]-p[2],l=Math.hypot(dx,dz)||1,len=Math.min(14,l*.08);D.add.push(p[0],.09,p[2],s*.5,c[0]*i*.35*wet,c[1]*i*.35*wet,c[2]*i*.35*wet,1,dx/l*len,0,dz/l*len,2);}};
 const lens=S.field.lights;
 for(const l of lens){
  const d=v3.dist(l.p,cam);const s=clamp(d*.004,.18,4)*(night?1:.55);
  if(l.k==='app'){const seq=((t*2)%1)*10,idx=Math.round((-l.p[0]-AF.L/2)/60);const on=Math.abs(seq-(10-idx))<.6;glow(l.p,l.c,s*(on?1.6:1),k*(on?9:3));}
  else glow(l.p,l.c,s,k*(l.k==='taxi'?2.2:3.2));
 }
 /* The PAPI on the left of the touchdown zone: four lights, white over red as the approach is high or low. */
 const ac=S.star,dx=-560-ac.p[0],h=ac.p[1]-S.gy,ang=dx>0?Math.atan2(h,dx)/DEG:3;
 for(let i=0;i<4;i++){const red=ang<2.5+i*.33;glow([-560,1,-34-i*9],red?[1,.12,.08]:[1,.95,.85],clamp(v3.dist([-560,1,-34],cam)*.004,.25,4),k*4);}
}
/* A carrier's lights: the deck edges, the angled deck's centreline, the drop lights down the stern, the
   island's reds, and the ball. */
function deckLights(F     ,S     ,D     ,night     ){
 const k=night?1:.12,cam=F.rig.pos;
 const glow=(p     ,c     ,i     )=>{const s=clamp(v3.dist(p,cam)*.004,.12,3);D.add.push(p[0],p[1],p[2],s,c[0]*i*k,c[1]*i*k,c[2]*i*k,1,0,0,0,1);};
 for(let t=0;t<=230;t+=12){const a=along(t,-11.5),b=along(t,11.5),c=along(t,0);glow([a[0],CV.deck+.1,a[1]],[1,.95,.85],2.2);glow([b[0],CV.deck+.1,b[1]],[1,.95,.85],2.2);if(t%24===0)glow([c[0],CV.deck+.1,c[1]],[1,1,.95],1.6);}
 for(let y=4;y<19;y+=1.6)glow([-166,y,-6],[1,.75,.3],2);
 glow([-26,62,27],[1,1,1],3);glow([-30,46,27],[1,.1,.05],3);glow([160,26,-12],[1,.1,.05],2);glow([160,26,12],[.15,1,.3],2);
 /* The Fresnel lens: green datum bars either side of the ball; the ball moves with the approach. */
 const L0=CV.lens,ac=S.star,dt=ac.p[0]-L0[0];
 const dist=Math.hypot(ac.p[0]-L0[0],ac.p[2]-L0[2]),h=ac.p[1]-CV.deck,glideH=Math.tan(3.5*DEG)*Math.max(0,dist-30)+4;
 const off=clamp((h-glideH)/Math.max(8,dist*.02),-1,1);
 for(let i=1;i<=5;i++){glow([L0[0],L0[1],L0[2]+i*.7],[.15,1,.3],3.5);glow([L0[0],L0[1],L0[2]-i*.7],[.15,1,.3],3.5);}
 glow([L0[0],L0[1]+off*1.1,L0[2]],off<-.75?[1,.08,.05]:[1,.75,.2],5);
 void dt;
}

/* ==== effects ============================================================================================== */

/* A bomb going off: the flash, the fireball, the earth thrown up and out in a ring, the column of smoke and
   dust that stands over the place for minutes, and the clods coming back down. */
function boom(F     ,S     ,p     ,size     ){
 size=size||1;
 F.sound.event('boom',v3.dist(p,F.rig.pos)/2);
 F.fx.emit({p:v3.add(p,[0,4*size,0]),v:[0,0,0],life:.22,size:28*size,col:[6,4,2,1],kind:1,add:true});
 const n=Math.round(30*size);
 for(let i=0;i<n;i++){const a=Math.random()*TAU,u=Math.random();
  F.fx.emit({p:v3.add(p,[0,2,0]),v:[Math.cos(a)*(6+u*22)*size,(12+Math.random()*30)*size,Math.sin(a)*(6+u*22)*size],life:.8+Math.random()*.7,size:5*size,grow:2.2,col:[3.2,1.5,.45,1],col2:[.6,.14,.03,1],kind:3,add:true,drag:2.4});}
 for(let i=0;i<n*1.4;i++){const a=Math.random()*TAU,up=Math.random();
  F.fx.emit({p:v3.add(p,[(Math.random()-.5)*8*size,Math.random()*4,(Math.random()-.5)*8*size]),v:[Math.cos(a)*(4+Math.random()*6)*size,(10+up*32)*size,Math.sin(a)*(4+Math.random()*6)*size],
   life:14+Math.random()*12,size:7*size,grow:6,col:up<.5?[.07,.065,.06,.82]:[.2,.17,.13,.75],drag:.55,buoy:1.2,kind:0,fade:'late'});}
 for(let i=0;i<24*size;i++){const a=Math.random()*TAU;
  F.fx.emit({p:v3.add(p,[0,1,0]),v:[Math.cos(a)*(26+Math.random()*16)*size,1+Math.random()*3,Math.sin(a)*(26+Math.random()*16)*size],life:6+Math.random()*4,size:6*size,grow:4,col:[.32,.28,.22,.6],drag:1.1,kind:0,fade:'late'});}
 for(let i=0;i<26*size;i++){const a=Math.random()*TAU;F.fx.emit({p:p.slice(),v:[Math.cos(a)*(15+Math.random()*35),15+Math.random()*40,Math.sin(a)*(15+Math.random()*35)],life:3.5,size:.7,col:[.06,.05,.04,1],grav:9.81,kind:0,floor:p[1]});}
 S.lightsFx=S.lightsFx||[];S.lightsFx.push({p:v3.add(p,[0,8,0]),r:220*size,c:[1,.6,.3],i:14,t:F.t,dur:.7});
 /* It burns afterwards: a fire and its smoke where it fell, for a while. */
 if(S.world==='air'&&S.air){S.air.fires=S.air.fires||[];S.air.fires.push({p:p.slice(),until:F.t+40+Math.random()*30,size});}
}
function puff(F     ,p     ,col     ,n     ,spd     ,size     ,life     ){for(let i=0;i<n;i++)F.fx.emit({p:v3.add(p,[(Math.random()-.5),(Math.random()-.5)*.4,(Math.random()-.5)]),v:[(Math.random()-.5)*spd,Math.random()*spd*.5,(Math.random()-.5)*spd],life:life||2,size:size||1,grow:3,col,drag:1,kind:0});}

/* ==== acts on the ground: the jet ========================================================================== */

/* The pilot's walk round: a path in the aircraft's frame, with the things he stops at. */
function walkPath(S     ){
 const md=S.star.model,Lx=md.len,span=md.wingtips?Math.abs(md.wingtips[0][2]):(md.rotorR||5)*.6,ck=md.cockpit[0];
 if(md.kind==='helo')return[
  {p:[ck+1.5,-1.8],stop:2.5,look:[ck+2.5,0],pose:'point',say:'the windscreen and the sensors in the nose'},
  {p:[ck+2.5,1.6],stop:1},{p:[0,2.6],stop:3,look:[0,1],pose:'work',kneel:.6,say:'the gear, the doors, the weapons on their stub wings'},
  {p:[-Lx*.4,1.8],stop:2.5,look:[-Lx*.55,0],pose:'torch',say:'the tail boom, the tail rotor drive, the gearbox oil'},
  {p:[-Lx*.6,0],stop:2,look:[-Lx*.58,0]},{p:[-Lx*.4,-1.8]},{p:[0,-2.6],stop:2,look:[0,0],pose:'work'},{p:[ck-.5,-1.8],stop:1,look:[ck,0]}];
 return[
  {p:[Lx*.56,-.7],stop:2.5,look:[Lx*.5,0],pose:'point',say:'the radome and the pitot head, its cover off'},
  {p:[Lx*.36,-1.1],stop:2.6,look:[Lx*.33,0],pose:'work',kneel:.8,say:'the nose wheel: the tyre, the strut, the gear pin out'},
  {p:[Lx*.15,1.7],stop:2,look:[Lx*.12,.5],pose:'torch',say:'into the intake with the torch: nothing in it that should not be'},
  {p:[-Lx*.02,span*.72],stop:2.8,look:[-Lx*.04,span*.5],pose:'work',say:'the bomb on its pylon: the fuze, the arming wire, the safety pins still in'},
  {p:[-Lx*.25,span+1.3],stop:1.2,look:[-Lx*.25,span]},
  {p:[-Lx*.08,2],stop:2.4,look:[-Lx*.08,1],pose:'work',kneel:.8,say:'the main wheel and the brake wear pins'},
  {p:[-Lx*.55,1.6],stop:2.2,look:[-Lx*.52,0],pose:'torch',say:'the nozzle, the tail, the hook'},
  {p:[-Lx*.66,0],stop:1},{p:[-Lx*.55,-1.6]},
  {p:[-Lx*.08,-2],stop:1.6,look:[-Lx*.08,-1],pose:'work',kneel:.6},
  {p:[-Lx*.25,-span-1.3],stop:1},{p:[-Lx*.02,-span*.72],stop:1.6,look:[-Lx*.04,-span*.5],pose:'point'},
  {p:[Lx*.15,-1.7],stop:1.2,look:[Lx*.12,-.5],pose:'torch'},{p:[ck-.4,-2.05],stop:.8,look:[ck,0]}];
}
function ensureParked(F     ,S     ){if(S.where!=='home'&&S.where!=='parked'){placeHome(F,S);}S.where='home';}
function ensureRunning(F     ,S     ){
 const a=S.star;
 if(S.heli){if(a.rotorRpm<.9){a.rotorRpm=1;}a.rpm=.7;}else if(a.rpm<.55)a.rpm=.62;
 a.pilotIn=true;S.pilot.visible=false;a.canopy=0;a.lights.nav=true;a.lights.beacon=true;
 for(const p of S.props)if(p.name==='ladder')p.visible=false;
}
A.parked={state:'ready',label:'ON THE GROUND',sub:'Standing by',hold:true,
 enter(F     ,S     ){ensureParked(F,S);const a=S.star;a.rpm=0;a.rotorRpm=0;a.ab=0;a.canopy=S.heli?0:.8;a.pilotIn=false;a.lights={nav:false,beacon:false,strobe:false,landing:false,taxi:false};
  S.focusOn=null;if(S.chief){S.chief.p=L(S,a.model.len*.4,-4.5);S.chief.visible=true;}
  F.caption(S.s.name+' stands '+(S.kind==='carrier'?'chained on the deck':'in its shelter')+', fuelled and armed, waiting for a task.',7);},
 run(F     ,S     ,t     ,dt     ){if(S.chief){AV.face(S.chief,S.star.p,dt);AV.pose(S.chief,Math.sin(t*.4)>.6?'work':'rest',t);}
  F.pace(dt,F.sortieDone?8:1);},
 until:(F     )=>false,
 shots:(F     )=>[{dur:9,cam:(F     ,t     )=>({pos:rel(F.scene,F.scene.star.model.len*1.2,-9,2.5),at:F.scene.star.p,fov:42*DEG})},
  {dur:9,cam:(F     ,t     )=>({pos:rel(F.scene,-F.scene.star.model.len*1.4,6+t*.3,3),at:F.scene.star.p,fov:38*DEG})}]};
A.walkround={state:'preflight',label:'PREFLIGHT',sub:'Walk-round',dur:120,
 enter(F     ,S     ){
  ensureParked(F,S);const a=S.star;a.rpm=0;a.ab=0;a.canopy=1;a.pilotIn=false;a.rotorRpm=0;
  const P=S.pilot;P.visible=true;P.torch=F.env.night>.3;P.p=L(S,a.model.cockpit[0]-1.6,-4);P.yaw=a.yaw;P.drop=0;
  S.walk={i:0,stop:0,path:walkPath(S)};
  S.chief.visible=true;S.chief.p=L(S,a.model.len*.6,-3.2);S.chief.torch=false;
  S.focusOn='pilot';
  const time=F.war?root.CinderWar.clock(F.war):'';
  F.caption((time?time+'. ':'')+pilotName(F)+' walks round '+S.s.name+(S.kind==='carrier'?' with the plane captain':' with the crew chief')+(F.env.night>.3?', by torchlight':'')+'.',7);
 },
 run(F     ,S     ,t     ,dt     ){
  const P=S.pilot,W=S.walk,a=S.star;
  if(W.i>=W.path.length){P.pose=null;AV.face(P,L(S,a.model.cockpit[0],0),dt);if(!W.done){W.done=true;W.doneAt=t;}return;}
  const st=W.path[W.i],to=L(S,st.p[0],st.p[1]);
  if(W.stop>0){W.stop-=dt;AV.face(P,st.look?L(S,st.look[0],st.look[1]):a.p,dt);if(st.pose)AV.pose(P,P.torch&&st.pose==='point'?'torch':st.pose,t);if(st.kneel)AV.kneel(P,st.kneel);if(W.stop<=0){W.i++;P.pose=null;AV.kneel(P,0);}}
  else if(AV.walkTo(P,to,dt,1.35)){W.stop=st.stop||.3;if(st.say)F.caption(short(pilotName(F))+' checks '+st.say+'.',st.stop+3);}
  if(P.torch&&!P.pose)AV.pose(P,'torch',t);
  /* The chief keeps a pace or two behind him, and looks where he looks. */
  const c=S.chief,beh=v3.sub(P.p,v3.mul(AV.fwdOf(P.yaw),2.2));
  if(v3.dist(c.p,P.p)>3.2)AV.walkTo(c,[beh[0],c.p[1],beh[2]],dt,1.4);else{c.move=0;AV.stride(c,0);AV.face(c,P.p,dt);}
 },
 shots:(F     )=>{const S=F.scene;return[
  {dur:7,cam:(F     ,t     )=>({pos:rel(S,S.star.model.len*.9,-7+t*.4,1.4),at:v3.add(S.pilot.p,[0,1.3,0]),fov:40*DEG})},
  {dur:7,cam:(F     ,t     )=>({pos:v3.add(S.pilot.p,v3.add(v3.mul(AV.fwdOf(S.pilot.yaw),3.2),[0,1.5,1.4])),at:v3.add(S.pilot.p,[0,1.2,0]),fov:46*DEG,stiff:3})},
  {dur:7,cam:(F     ,t     )=>({pos:rel(S,-S.star.model.len*.9,8,1.1),at:v3.add(S.pilot.p,[0,1,0]),fov:34*DEG})},
  {dur:6,cam:(F     ,t     )=>({pos:v3.add(S.pilot.p,[1.8,.5,-1.8]),at:v3.add(S.pilot.p,v3.add(v3.mul(AV.fwdOf(S.pilot.yaw),2),[0,.9,0])),fov:55*DEG,stiff:2.5})}];}};
/* The act ends when he is back at the ladder. */
A.walkround.run0=A.walkround.run;
A.walkround.run=function(F     ,S     ,t     ,dt     ){A.walkround.run0(F,S,t,dt);if(S.walk&&S.walk.done&&t-S.walk.doneAt>1.2)F.actT=1e9;};
A.walkround.dur=999;
A.strapin={state:'preflight',label:'PREFLIGHT',sub:'Strapping in',dur:13,
 enter(F     ,S     ){
  const a=S.star,ck=a.model.cockpit;S.focusOn='pilot';
  if(!S.heli){const lad     ={name:'ladder',visible:true};const base=L(S,ck[0]-.55,-1.85),top=L(S,ck[0]-.3,-.75,S.gy+ck[1]+a.model.gearH-.35);
   const d=v3.sub(top,base),ang=Math.atan2(Math.hypot(d[0],d[2]),d[1]);const R=m3.mul(m3.ry(a.yaw),m3.rx(ang));lad.m=at(R,base);lad.base=base;lad.top=top;S.props.push(lad);S.ladder=lad;}
  const P=S.pilot;P.visible=true;
  F.caption(S.heli?'The crew climb in: harnesses, helmets, the intercom.':'Up the ladder and in: the harness, the leg restraints, the seat\'s safety pins handed down to the crew chief.',8);
 },
 run(F     ,S     ,t     ,dt     ){
  const P=S.pilot,a=S.star;
  if(S.heli){AV.walkTo(P,L(S,a.model.cockpit[0]-.5,-1.3),dt,1.2);if(t>3&&P.visible){P.visible=false;a.pilotIn=true;}return;}
  const lad=S.ladder;
  if(t<1.2){AV.walkTo(P,lad.base,dt,1);}
  else if(t<5.5){const k=seg(t,1.2,5.5);P.p=v3.lerp(lad.base,lad.top,k);P.p[1]-=.6;P.yaw=a.yaw-Math.PI/2*Math.sign(1);AV.pose(P,'carry',t);P.legR=[Math.sin(t*6)*.6+.6,.9];P.legL=[-Math.sin(t*6)*.6+.6,.9];}
  else if(t<7){P.p=v3.lerp(lad.top,L(S,a.model.cockpit[0],0,S.gy+a.model.gearH+a.model.cockpit[1]-1.2),seg(t,5.5,7));}
  else if(P.visible){P.visible=false;a.pilotIn=true;}
  const c=S.chief;
  if(t>6&&t<9){const k=seg(t,6.5,8.5);c.p=v3.lerp(lad.base,v3.lerp(lad.base,lad.top,.55),k);c.p[1]-=0;c.yaw=a.yaw-Math.PI/2;}
  else if(t>=9){if(!S.chiefDown){S.chiefDown=true;}c.p=v3.lerp(v3.lerp(lad.base,lad.top,.55),lad.base,seg(t,9.5,11));}
  if(t>11.5&&lad.visible){lad.visible=false;S.crew1&&(S.crew1.carry='ladder');}
 },
 shots:(F     )=>{const S=F.scene;return[{dur:13,cam:(F     ,t     )=>({pos:rel(S,S.star.model.cockpit[0]+3,-6.5,1.6+t*.12),at:v3.add(S.pilot.visible?S.pilot.p:rel(S,S.star.model.cockpit[0],0,.8),[0,1,0]),fov:42*DEG,stiff:2})}];}};
A.start={state:'preflight',label:'PREFLIGHT',sub:'Engine start',dur:23,
 enter(F     ,S     ){
  const a=S.star;a.pilotIn=true;S.pilot.visible=false;S.focusOn=null;if(S.ladder)S.ladder.visible=false;a.canopy=Math.max(a.canopy,.75);
  const c=S.chief;c.p=L(S,a.model.len*.55,-4.2);c.visible=true;
  const g=S.crew1||S.captain;if(g&&S.kind!=='carrier'){g.p=L(S,-a.model.len*.15,-6.5);g.visible=true;S.props.push(S.bottle={name:'bottle',visible:true,p:L(S,-a.model.len*.15+.8,-5.8),yaw:a.yaw});}
  const tower=S.kind==='carrier'?'Boss':(S.s.baseName.split(' ')[0]+' Ground');
  F.radio(S.s.name,(S.kind==='carrier'?'':tower+', ')+S.s.name+', request start.',{voice:'pilot'+S.s.team});
  F.after(2.4,()=>{if(F.scene===S)F.radio(S.kind==='carrier'?'Plane captain':tower,S.kind==='carrier'?'Thumbs up. Start them.':S.s.name+', start approved.',{voice:'ground',quality:.9});});
  F.caption('Engine start: the starter spins it, light-off at twenty per cent, settling at idle — and a man stands by with the fire bottle.',8);
 },
 run(F     ,S     ,t     ,dt     ){
  const a=S.star,c=S.chief;
  AV.face(c,L(S,a.model.cockpit[0],0),dt);AV.pose(c,t>1&&t<5?'spin':'rest',t);
  if(t>1)a.lights.beacon=true;
  a.rpm=t<2?0:t<8?lerp(0,.24,seg(t,2,8)):lerp(.24,.62,smooth(seg(t,8,18)));
  if(t>9&&F.once('lightoff')){const M=AV.aircraftMatrix(a);for(const e of a.model.engines){puff(F,m4.point(M,e),[.35,.33,.3,.35],14,4,1.2,3);}}
  if(t>12)a.lights.nav=true;
  if(S.crew1&&S.kind!=='carrier'){AV.face(S.crew1,a.p,dt);AV.pose(S.crew1,'rest',t);}
 },
 shots:(F     )=>{const S=F.scene,a=S.star,Lx=a.model.len;return[
  {dur:8,cam:(F     ,t     )=>({pos:rel(S,-Lx*1.3,-4,.8),at:rel(S,-Lx*.5,0,.2),fov:38*DEG})},
  {dur:7,cam:(F     ,t     )=>({pos:rel(S,Lx*.62,-6.5,-.2),at:rel(S,a.model.cockpit[0],0,.7),fov:38*DEG})},
  {dur:8,cam:(F     ,t     )=>({pos:rel(S,Lx*1.5,5,2),at:a.p,fov:45*DEG})}];}};
A.checks={state:'preflight',label:'PREFLIGHT',sub:'Flight controls',dur:16,
 enter(F     ,S     ){F.caption('Flight control checks: stick full left and right, back and forward; the rudders; the flaps. The '+(S.kind==='carrier'?'plane captain':'crew chief')+' watches every surface move.',9);},
 run(F     ,S     ,t     ,dt     ){
  const a=S.star,c=S.chief;
  a.canopy=lerp(.8,0,smooth(seg(t,0,5)));
  a.ail=t<1?0:t<2.5?-1:t<4?1:0;a.elev=t<5?0:t<6.2?1:t<7.4?-1:0;a.rud=t<8?0:t<9.2?-1:t<10.4?1:0;a.flap=t<11?0:t<13.5?1:0;
  a.ail=lerp(a.lastAil||0,a.ail,.25);a.lastAil=a.ail;a.elev=lerp(a.lastElev||0,a.elev,.25);a.lastElev=a.elev;a.rud=lerp(a.lastRud||0,a.rud,.25);a.lastRud=a.rud;
  const look=t<5?L(S,-a.model.len*.2,-3):t<11?L(S,-a.model.len*.5,0):L(S,-a.model.len*.2,3);
  AV.face(c,look,dt);c.head=0;
  if(t>14)AV.pose(c,'thumbs',t);else AV.pose(c,'rest',t);
 },
 shots:(F     )=>{const S=F.scene,a=S.star,Lx=a.model.len;return[
  {dur:5.5,cam:(F     ,t     )=>({pos:rel(S,-Lx*.2,-6,3.2),at:rel(S,-Lx*.25,-2.2,0),fov:44*DEG})},
  {dur:5.5,cam:(F     ,t     )=>({pos:rel(S,-Lx*1.1,-3,1.8),at:rel(S,-Lx*.45,0,.6),fov:40*DEG})},
  {dur:6,cam:(F     ,t     )=>({pos:rel(S,Lx*.2,6,2.8),at:rel(S,-Lx*.2,2.5,0),fov:44*DEG})}];}};
/* Engines running, waiting for the word to taxi. */
A.engineRun={state:'preflight',label:'PREFLIGHT',sub:'Ready, waiting',hold:true,
 enter(F     ,S     ){ensureRunning(F,S);},
 run(F     ,S     ,t     ,dt     ){AV.face(S.chief,S.star.p,dt);AV.pose(S.chief,'rest',t);F.pace(dt,6);},
 until:()=>false,
 shots:(F     )=>{const S=F.scene;return[{dur:8,cam:(F     ,t     )=>({pos:rel(S,S.star.model.len*1.5,-8+t*.6,2.4),at:S.star.p,fov:44*DEG})}];}};

/* Taxi paths on the field: out of the shelter, along Alpha, to the arming area and the hold. */
function taxiOutPath(S     ){const x=S.shelter;return[[x,-270],[x,-212],[x-14,-176],[x-40,AF.tz],[-760,AF.tz],[-806,AF.tz+6],[-820,AF.tz+40],[AF.arm[0],AF.arm[1]],[AF.hold[0],AF.hold[1]]];}
function taxiInPath(S     ){const x=S.shelter;return[[450,-40],[450,AF.tz+30],[420,AF.tz],[x+50,AF.tz],[x+14,AF.tz-14],[x,-200],[x,-226]];}
/* Follow a path: steer towards a point a little way along it, at a turn rate that suits the speed. */
function drive(a     ,path     ,st     ,speed     ,dt     ,opt      ){
 opt=opt||{};
 while(st.i<path.length-1&&Math.hypot(path[st.i][0]-a.p[0],path[st.i][1]-a.p[2])<(opt.look||7))st.i++;
 const tg=path[st.i],dx=tg[0]-a.p[0],dz=tg[1]-a.p[2],d=Math.hypot(dx,dz),last=st.i===path.length-1;
 if(last&&d<.8){a.vel=[0,0,0];return true;}
 const want=AV.yawOf(dx,dz),dy=wrap(want-a.yaw),rate=opt.rate||clamp(speed/5,.25,.8);
 a.yaw+=clamp(dy,-rate*dt,rate*dt);
 const v=last?Math.min(speed,d*.6+.6):speed*(Math.abs(dy)>.6?.55:1);
 st.v=toward(st.v||0,v,opt.acc||3,dt);
 const f=AV.fwdOf(a.yaw);a.p[0]+=f[0]*st.v*dt;a.p[2]+=f[2]*st.v*dt;a.vel=[f[0]*st.v,0,f[2]*st.v];
 a.rud=clamp(dy*2,-1,1);
 return false;
}
A.taxi={state:'taxi',label:'TAXI',sub:'Out to the runway',dur:999,
 enter(F     ,S     ){
  ensureRunning(F,S);if(S.where!=='home'&&S.where!=='taxi')placeHome(F,S);
  const a=S.star;S.tx={i:0,v:0,phase:'chocks',arm:0};S.where='taxi';a.lights.taxi=true;
  S.crew1.visible=true;S.crew2.visible=true;S.crew1.p=L(S,-a.model.len*.08,-3.2);S.crew2.p=L(S,-a.model.len*.08,3.2);
  S.chocks=[{name:'chock',visible:true,p:L(S,-a.model.len*.08,-1.6),yaw:a.yaw+Math.PI/2},{name:'chock',visible:true,p:L(S,-a.model.len*.08,1.6),yaw:a.yaw+Math.PI/2}];S.props.push(...S.chocks);
  const g=S.s.baseName.split(' ')[0];
  F.radio(S.s.name,g+' Ground, '+S.s.name+', ready to taxi.',{voice:'pilot'+S.s.team});
  F.after(2.6,()=>{if(F.scene===S)F.radio(g+' Ground',S.s.name+', taxi to runway '+S.rwy+' via Alpha, hold short.',{voice:'ground',quality:.9});});
  F.caption('Chocks out. The crew chief salutes, the pilot returns it, and '+S.s.name+' rolls out of the shelter.',8);
 },
 run(F     ,S     ,t     ,dt     ){
  const a=S.star,T=S.tx;
  if(T.phase==='chocks'){
   for(const [c,ch] of [[S.crew1,S.chocks[0]],[S.crew2,S.chocks[1]]]){if(t<3){AV.walkTo(c,v3.add(ch.p,[0,0,0]),dt,1.2);AV.crouch(c,seg(t,1.5,2.5));}else{AV.crouch(c,0);ch.visible=false;c.carry='chock';AV.pose(c,'carry',t);AV.walkTo(c,L(S,-a.model.len*.08,c===S.crew1?-9:9),dt,1.3);}}
   AV.face(S.chief,a.p,dt);AV.pose(S.chief,t>3.5&&t<5.5?'salute':t>5.5?'beckon':'rest',t);
   if(t>6.5){T.phase='roll';a.rpm=.74;}
   return;
  }
  if(T.phase==='roll'){
   a.rpm=toward(a.rpm,T.v<1?.74:.64,.2,dt);
   for(const c of [S.crew1,S.crew2]){c.pose=null;c.carry=null;}
   AV.pose(S.chief,t<10?'beckon':'point',t);AV.face(S.chief,a.p,dt);
   const path=taxiOutPath(S),arm=path.length-2;
   if(T.i<arm||T.armed){if(drive(a,path,T,T.i>=3&&T.i<5?15:7.5,dt)){T.phase='hold';}}
   else{if(drive(a,path.slice(0,arm+1),T,7,dt)){T.phase='arming';T.armT=0;}}
   onGround(S,a);
   return;
  }
  if(T.phase==='arming'){
   T.armT+=dt;a.vel=[0,0,0];a.rpm=toward(a.rpm,.62,.2,dt);
   const r1=L(S,-a.model.len*.02,-2.4),r2=L(S,-a.model.len*.02,2.4);
   for(const [m,to] of [[S.arm1,r1],[S.arm2,r2]]){if(T.armT<7){if(AV.walkTo(m,to,dt,1.5)){AV.crouch(m,1);AV.face(m,L(S,-a.model.len*.04,0),dt);AV.pose(m,'work',t);}}
    else{AV.crouch(m,0);AV.pose(m,T.armT<10?'point':'rest',t);m.carry=T.armT<10?'pins':null;if(T.armT>8)AV.walkTo(m,L(S,-a.model.len*.02,m===S.arm1?-14:14),dt,1.4);}}
   if(T.armT>2&&F.once('armcap'))F.caption('The arming crew pull the safety pins out of the bombs and hold them up for the pilot to count: live now.',7);
   if(T.armT>10.5){T.phase='roll2';T.armed=true;T.i++;}
   return;
  }
  if(T.phase==='roll2'){
   if(drive(a,taxiOutPath(S),T,6,dt)){T.phase='hold';}
   onGround(S,a);return;
  }
  if(T.phase==='hold'){a.vel=[0,0,0];a.rpm=toward(a.rpm,.62,.2,dt);S.where='hold';if(!T.heldAt)T.heldAt=t;if(t-T.heldAt>3)F.actT=1e9;}
 },
 shots:(F     )=>{const S=F.scene,a=S.star,Lx=a.model.len,ph=()=>S.tx&&S.tx.phase;return[
  {dur:9,when:()=>ph()==='chocks'||ph()==='roll'&&S.tx.i<2,cam:(F     ,t     )=>({pos:[S.shelter+14,3,-236],at:a.p,fov:40*DEG})},
  {dur:9,when:()=>ph()==='roll',cam:(F     ,t     )=>({pos:rel(S,Lx*2.2,-Lx*.8,1.6),at:rel(S,0,0,0),fov:42*DEG,stiff:3})},
  {dur:9,when:()=>ph()==='roll',cam:(F     ,t     )=>({pos:[AF.tower[0],22,AF.tower[1]],at:a.p,fov:12*DEG})},
  {dur:8,when:()=>ph()==='roll',cam:(F     ,t     )=>({pos:rel(S,-Lx*1.6,Lx*.5,Lx*.35),at:rel(S,Lx,0,0),fov:50*DEG,stiff:4})},
  {dur:12,when:()=>ph()==='arming'||ph()==='roll2'||ph()==='hold'||ph()==='roll'&&S.tx.i>=5,cam:(F     ,t     )=>({pos:[AF.arm[0]-26,1.6,AF.arm[1]+20],at:a.p,fov:36*DEG})}];}};
A.holdShort={state:'taxi',label:'TAXI',sub:'Holding short',hold:true,
 enter(F     ,S     ){ensureRunning(F,S);if(S.where!=='hold'){const a=S.star;a.p=[AF.hold[0],0,AF.hold[1]];a.yaw=-Math.PI/2;onGround(S,a);S.where='hold';}},
 run(F     ,S     ,t     ,dt     ){F.pace(dt,4);},until:()=>false,
 shots:(F     )=>{const S=F.scene;return[{dur:9,cam:(F     ,t     )=>({pos:[AF.hold[0]+40,2.2,AF.hold[1]+30],at:S.star.p,fov:30*DEG})}];}};
/* Line up, run up, roll and fly. */
function liftData(S     ){const s=S.s,hog=/hog|rook/.test(s.model),slow=/shadow|owl/.test(s.model);return{acc:s.ab?3.9:hog?2.1:slow?2.6:3,vr:hog?58:slow?55:72,vlof:hog?63:slow?60:79,climb:hog?7:12};}
A.takeoff={state:'takeoff',label:'TAKE-OFF',sub:'Runway '+'',dur:40,interruptible:false,
 enter(F     ,S     ){
  ensureRunning(F,S);const a=S.star;
  if(S.where!=='hold'){a.p=[AF.hold[0],0,AF.hold[1]];a.yaw=-Math.PI/2;onGround(S,a);}
  S.to={i:0,v:0,phase:'lineup',spd:0};S.where='runway';
  const tower=S.s.baseName.split(' ')[0]+' Tower',wind=(String(((+S.rwy*10-10+360)%360)).padStart(3,'0'));
  F.radio(tower,S.s.name+', wind '+wind+' at 8, runway '+S.rwy+', cleared for take-off.',{voice:'tower',quality:.9});
  F.after(3.2,()=>{if(F.scene===S)F.radio(S.s.name,'Cleared for take-off runway '+S.rwy+', '+S.s.name+'.',{voice:'pilot'+S.s.team});});
  a.lights.landing=F.env.night>.3||F.env.wet>.5;a.lights.strobe=true;
 },
 run(F     ,S     ,t     ,dt     ){
  const a=S.star,T=S.to,D=liftData(S);
  if(T.phase==='lineup'){const path=[[AF.hold[0],-26],[AF.hold[0]+10,-6],[AF.lineup[0],0],[AF.lineup[0]+30,0]];
   if(drive(a,path,T,7,dt,{look:9,acc:4})||a.p[0]>AF.lineup[0]+6){T.phase='runup';T.at=t;a.vel=[0,0,0];}onGround(S,a);return;}
  if(T.phase==='runup'){a.yaw=toward(a.yaw,0,.3,dt);a.rpm=toward(a.rpm,1,.35,dt);
   if(S.s.ab&&t-T.at>2.2)a.ab=toward(a.ab,1,1.5,dt);
   if(t-T.at>2&&F.once('runcap'))F.caption(S.s.ab?(F.env.night>.3?'Full power on the brakes, then the burner: a blue-white flame twenty feet long in the dark.':'Full power on the brakes, then the burner.'):'Full power on the brakes, everything in the green, brakes off.',6);
   if(t-T.at>4){T.phase='roll';}return;}
  if(T.phase==='roll'||T.phase==='air'){
   T.spd+=D.acc*dt*(T.phase==='air'?.8:1);
   const f=AV.fwdOf(a.yaw);a.p[0]+=f[0]*T.spd*dt;a.p[2]+=f[2]*T.spd*dt;
   if(T.phase==='roll'){
    if(T.spd>D.vr)a.pitch=toward(a.pitch,10*DEG,6*DEG,dt);
    onGround(S,a);a.p[1]+=Math.sin(Math.max(0,a.pitch))*a.model.len*.32;
    if(T.spd>=D.vlof){T.phase='air';T.lof=t;a.wheelsOn=false;}
   }else{
    a.pitch=toward(a.pitch,D.climb*DEG,4*DEG,dt);a.p[1]+=Math.sin(a.pitch)*T.spd*dt;
    if(t-T.lof>1.8)a.gear=toward(a.gear,0,.3,dt);
    if(t-T.lof>7)a.ab=toward(a.ab,0,.6,dt);
    if(t-T.lof>3)a.lights.landing=false;
    if(a.p[1]>180||t-T.lof>11){F.actT=1e9;}
   }
   a.vel=v3.mul(f,T.spd);
   if(T.phase==='roll'&&Math.random()<.4)a.p[1]+=(Math.random()-.5)*.02;
  }
 },
 shots:(F     )=>{const S=F.scene,a=S.star,Lx=a.model.len,ph=()=>S.to&&S.to.phase;return[
  {dur:12,when:()=>ph()==='lineup',cam:(F     ,t     )=>({pos:[AF.lineup[0]+25,1.4,-38],at:a.p,fov:30*DEG})},
  {dur:7,when:()=>ph()==='runup',cam:(F     ,t     )=>({pos:rel(S,-Lx*2,-Lx*.4,1),at:rel(S,Lx,0,0),fov:48*DEG,lock:true,shake:.03})},
  {dur:9,when:()=>ph()==='roll'&&a.p[0]<-260,cam:(F     ,t     )=>({pos:[-200,1.5,-36],at:a.p,fov:26*DEG})},
  {dur:9,when:()=>(ph()==='roll'||ph()==='air')&&a.p[0]<260,cam:(F     ,t     )=>({pos:[260,1.2,30],at:a.p,fov:22*DEG,stiff:7})},
  {dur:9,when:()=>ph()==='air',cam:(F     ,t     )=>({pos:rel(S,-Lx*2.4,Lx*.3,Lx*.3),at:rel(S,Lx*1.5,0,0),fov:50*DEG,stiff:6})}];}};
/* Away from the field, climbing, turning onto its course. */
A.climb={state:'takeoff',label:'CLIMB-OUT',sub:'',dur:10,interruptible:false,
 enter(F     ,S     ){const a=S.star;S.cl={spd:Math.max(80,v3.len(a.vel)),turn:S.missionYaw!=null?S.missionYaw:missionHeading(F,S)};if(a.p[1]<S.gy+30){a.p[1]=S.gy+60;a.gear=0;}
  if(S.heli){a.collective=1;}},
 run(F     ,S     ,t     ,dt     ){
  const a=S.star,C=S.cl;
  if(S.heli){C.spd=toward(C.spd,55,4,dt);a.pitch=toward(a.pitch,-6*DEG,3*DEG,dt);}
  else{C.spd=toward(C.spd,160,9,dt);a.pitch=toward(a.pitch,12*DEG,3*DEG,dt);}
  const dy=wrap(C.turn-a.yaw);a.roll=toward(a.roll,clamp(dy,-.9,.9)*.8,.5,dt);a.yaw+=clamp(dy,-.18,.18)*dt;
  const f=m3.apply(m3.euler(a.yaw,Math.max(a.pitch,S.heli?.08:a.pitch),0),[1,0,0]);
  a.p=v3.add(a.p,v3.mul(f,C.spd*dt));a.vel=v3.mul(f,C.spd);a.gear=toward(a.gear,0,.3,dt);a.ab=toward(a.ab,0,.5,dt);a.flap=toward(a.flap,0,.3,dt);
 },
 shots:(F     )=>{const S=F.scene,a=S.star,Lx=a.model.len;return[{dur:10,cam:(F     ,t     )=>({pos:v3.add(S.climbCam||(S.climbCam=v3.add(a.p,[60,-20,90])),[0,0,0]),at:a.p,fov:clamp(40-t*3,12,40)*DEG,stiff:9})}];}};
function missionHeading(F     ,S     ){
 /* Which way the job is, from the field, in the scene's frame. */
 const m=S.s.mission;
 if(F.war&&F.a&&m&&m.target&&S.frame){const dx=m.target.x-S.frame.x,dy=m.target.y-S.frame.y,c=Math.cos(S.frame.angle),s=Math.sin(S.frame.angle);const X=dx*c+dy*s,Z=-dx*s+dy*c;return AV.yawOf(X,Z);}
 if(S.kind==='carrier')return -Math.PI/2*.2;
 return .6;
}

/* ==== the carrier ========================================================================================== */

A.taxiCV={state:'taxi',label:'TAXI',sub:'To the catapult',dur:999,
 enter(F     ,S     ){
  ensureRunning(F,S);if(S.where!=='home'&&S.where!=='taxi')placeHome(F,S);
  const a=S.star;S.tx={i:0,v:0,phase:'chains'};S.where='taxi';a.lights.taxi=F.env.night>.3;
  S.blue1.p=L(S,-a.model.len*.08,-3);S.blue2.p=L(S,-a.model.len*.08,3);S.blue1.visible=S.blue2.visible=true;
  S.yellow1.p=L(S,a.model.len*.9,0);S.yellow1.visible=true;S.yellow1.wands=F.env.night>.3?[1,.85,.2]:null;
  for(const f of [S.green1,S.green2,S.red1,S.red2,S.white1,S.shooter]){f.visible=true;}
  S.shooter.p=[72,CV.deck,-16];S.green1.p=[40,CV.deck,-8];S.green2.p=[40,CV.deck,16];S.red1.p=[30,CV.deck,-14];S.red2.p=[30,CV.deck,20];S.white1.p=[60,CV.deck,18];
  F.caption('The blue shirts break the chains down; a yellow shirt takes the aircraft and walks it to the catapult, signal by signal.',8);
 },
 run(F     ,S     ,t     ,dt     ){
  const a=S.star,T=S.tx,y=S.yellow1;
  if(T.phase==='chains'){for(const c of [S.blue1,S.blue2]){if(t<3.5){AV.crouch(c,1);AV.face(c,L(S,-a.model.len*.08,0),dt);AV.pose(c,'work',t);}else{AV.crouch(c,0);AV.pose(c,'carry',t);AV.walkTo(c,L(S,-a.model.len*.3,c===S.blue1?-9:9),dt,1.4);}}
   AV.face(y,a.p,dt);AV.pose(y,t>3.5?'beckon':'stop',t);if(t>5){T.phase='roll';a.rpm=.76;}return;}
  if(T.phase==='roll'){
   const path=[[a.p[0]+1,a.p[2]-6],[-40,8],[-5,5.5],[30,CV.cat.z],[CV.cat.x0,CV.cat.z]];if(!T.path)T.path=path;
   const done=drive(a,T.path,T,4.5,dt,{look:6,rate:.55});onGround(S,a);a.rpm=toward(a.rpm,T.v<1?.76:.66,.2,dt);
   /* The director walks backwards ahead of it, signalling. */
   const ahead=L(S,a.model.len*.85+4,0);AV.walkTo(y,ahead,dt,Math.max(1.2,T.v));AV.face(y,a.p,1);
   const dy=wrap(AV.yawOf((T.path[T.i]||T.path[0])[0]-a.p[0],(T.path[T.i]||T.path[0])[1]-a.p[2])-a.yaw);
   AV.pose(y,Math.abs(dy)<.15?'beckon':dy>0?'left':'right',t);
   if(done){T.phase='done';a.vel=[0,0,0];S.where='cat';}
   return;
  }
  a.yaw=toward(a.yaw,0,.3,dt);AV.pose(y,'stop',t);if(!T.doneAt)T.doneAt=t;if(t-T.doneAt>2)F.actT=1e9;
 },
 shots:(F     )=>{const S=F.scene,a=S.star,Lx=a.model.len;return[
  {dur:8,cam:(F     ,t     )=>({pos:[a.p[0]-30,CV.deck+6,a.p[2]+26],at:v3.lerp(a.p,S.yellow1.p,.4),fov:44*DEG})},
  {dur:9,cam:(F     ,t     )=>({pos:v3.add(S.yellow1.p,[6,1.6,-7]),at:a.p,fov:42*DEG})},
  {dur:9,cam:(F     ,t     )=>({pos:[CV.island[0]+4,CV.deck+30,CV.island[1]+3],at:a.p,fov:30*DEG})}];}};
A.catprep={state:'taxi',label:'CATAPULT',sub:'Hook-up',dur:30,interruptible:false,
 enter(F     ,S     ){
  ensureRunning(F,S);const a=S.star;
  if(S.where!=='cat'){a.p=[CV.cat.x0,0,CV.cat.z];a.yaw=0;onGround(S,a);S.where='cat';}
  for(const f of [S.green1,S.green2,S.red1,S.red2,S.white1,S.shooter,S.yellow1])f.visible=true;
  S.jbd=0;S.shuttle=[CV.cat.x0+a.model.len*.33,CV.deck,CV.cat.z];
  F.caption('On the catapult. The blast deflector comes up behind; green shirts fit the launch bar into the shuttle and the hold-back; red shirts arm the weapons; a white shirt checks it all.',10);
 },
 run(F     ,S     ,t     ,dt     ){
  const a=S.star,nose=L(S,a.model.len*.33,0);
  S.jbd=smooth(seg(t,0,4));
  const g1=S.green1,g2=S.green2;
  if(t<11){AV.walkTo(g1,v3.add(nose,[0,0,-1.2]),dt,1.6)&&(AV.crouch(g1,1),AV.face(g1,nose,dt),AV.pose(g1,'work',t));AV.walkTo(g2,v3.add(nose,[0,0,1.2]),dt,1.6)&&(AV.crouch(g2,1),AV.face(g2,nose,dt),AV.pose(g2,'work',t));}
  else{AV.crouch(g1,0);AV.crouch(g2,0);AV.walkTo(g1,L(S,a.model.len*.4,-9),dt,1.6);
   if(t<16){AV.walkTo(g2,L(S,a.model.len*.6,7),dt,1.6);g2.carry='board';AV.face(g2,L(S,a.model.cockpit[0],0),dt);AV.pose(g2,'point',t);}else{g2.carry=null;AV.walkTo(g2,L(S,a.model.len*.3,10),dt,1.6);}}
  if(t>4&&t<13){for(const [r,sd] of [[S.red1,-1],[S.red2,1]]){if(AV.walkTo(r,L(S,-a.model.len*.02,2.6*sd),dt,1.6)){AV.crouch(r,1);AV.pose(r,'work',t);AV.face(r,a.p,dt);}}}
  else if(t>=13){for(const [r,sd] of [[S.red1,-1],[S.red2,1]]){AV.crouch(r,0);r.carry=t<16?'pins':null;AV.pose(r,t<16?'point':'rest',t);AV.walkTo(r,L(S,-a.model.len*.1,11*sd),dt,1.5);}}
  if(t>14&&t<19){AV.walkTo(S.white1,L(S,a.model.len*.2,5),dt,1.6);AV.pose(S.white1,t>17?'thumbs':'rest',t);AV.face(S.white1,a.p,dt);}else if(t>=19)AV.walkTo(S.white1,L(S,a.model.len*.1,12),dt,1.6);
  const sh=S.shooter;AV.walkTo(sh,L(S,a.model.len*.1,-10.5),dt,1.4);AV.face(sh,L(S,a.model.cockpit[0],0),dt);
  if(t>19&&t<25){AV.pose(sh,'tension',t);a.rpm=toward(a.rpm,1,.5,dt);if(S.s.ab&&F.env.night>.3)a.ab=toward(a.ab,1,1,dt);
   /* The control wipe-out: every surface round its stops, so the shooter can see it all moves. */
   const w=seg(t,20.5,23.5)*TAU;a.ail=Math.sin(w);a.elev=Math.cos(w);a.rud=Math.sin(w*1.5)*.8;
   if(F.once('tension'))F.caption('Tension. Full power — the pilot wipes the controls out round their stops, checks the engines, and '+(F.env.night>.3?'turns his lights on: at night that is his salute.':'salutes the shooter.'),8);}
  if(t>=25){a.ail=a.elev=a.rud=0;AV.kneel(sh,seg(t,25,26));AV.pose(sh,t<26.5?'kneelTouch':'point',t);if(F.env.night>.3)a.lights.nav=a.lights.strobe=true;}
  if(t>28)F.actT=1e9;
  const yel=S.yellow1;AV.walkTo(yel,L(S,a.model.len*.4,9),dt,1.4);AV.pose(yel,'rest',t);
  /* Exhaust against the deflector, thrown up. */
  if(a.rpm>.8){const jb=[CV.cat.x0-4,CV.deck+2,CV.cat.z];if(Math.random()<.6)F.fx.emit({p:v3.add(jb,[0,Math.random()*2,(Math.random()-.5)*6]),v:[-8,14+Math.random()*10,(Math.random()-.5)*4],life:1.4,size:1.2,grow:3,col:[.8,.8,.8,.07],drag:1,kind:0});}
 },
 shots:(F     )=>{const S=F.scene,a=S.star,Lx=a.model.len;return[
  {dur:6,cam:(F     ,t     )=>({pos:[CV.cat.x0+18,CV.deck+1.6,CV.cat.z-9],at:L(S,Lx*.3,0,CV.deck+.6),fov:38*DEG})},
  {dur:6,cam:(F     ,t     )=>({pos:[CV.cat.x0-26,CV.deck+7,CV.cat.z+14],at:a.p,fov:40*DEG})},
  {dur:7,cam:(F     ,t     )=>({pos:v3.add(S.shooter.p,[-2.5,1.5,-3]),at:v3.lerp(S.shooter.p,a.p,.6),fov:44*DEG})},
  {dur:11,cam:(F     ,t     )=>({pos:[CV.cat.x0+60,CV.deck+2.2,CV.cat.z-22],at:v3.add(a.p,[0,.5,0]),fov:34*DEG})}];}};
A.onCat={state:'taxi',label:'CATAPULT',sub:'Waiting on the cat',hold:true,enter(F     ,S     ){ensureRunning(F,S);if(S.where!=='cat'){const a=S.star;a.p=[CV.cat.x0,0,CV.cat.z];a.yaw=0;onGround(S,a);S.where='cat';}},
 run(F     ,S     ,t     ,dt     ){F.pace(dt,3);},until:()=>false,shots:A.catprep.shots};
A.launch={state:'takeoff',label:'LAUNCH',sub:'The stroke',dur:12,interruptible:false,
 enter(F     ,S     ){ensureRunning(F,S);const a=S.star;if(S.where!=='cat'){a.p=[CV.cat.x0,0,CV.cat.z];a.yaw=0;onGround(S,a);}a.rpm=1;if(S.s.ab)a.ab=F.env.night>.3?1:.8;S.ln={spd:0,phase:'stroke'};S.jbd=1;S.where='launch';
  F.sound.event('cat',v3.dist(a.p,F.rig.pos));F.caption('Off the catapult: from standing to a hundred and fifty knots in under three seconds.',6);},
 run(F     ,S     ,t     ,dt     ){
  const a=S.star,N=S.ln,len=CV.cat.x1-CV.cat.x0,tStroke=2.8,acc=2*len/(tStroke*tStroke);
  if(N.phase==='stroke'){
   N.spd+=acc*dt;a.p[0]+=N.spd*dt;onGround(S,a);a.vel=[N.spd,0,0];
   S.shuttle=[a.p[0]+a.model.len*.33,CV.deck,CV.cat.z];
   for(let i=0;i<3;i++)F.fx.emit({p:[a.p[0]-Math.random()*20,CV.deck+.3,CV.cat.z+(Math.random()-.5)],v:[-6,3+Math.random()*3,(Math.random()-.5)*3],life:1.8,size:1.4,grow:3,col:[.9,.9,.92,.32],drag:1.2,kind:0});
   if(a.p[0]>=CV.cat.x1){N.phase='fly';N.off=t;S.shuttle=null;a.wheelsOn=false;}
   return;
  }
  /* Off the bow: it settles, then flies. */
  const k=t-N.off;N.spd=toward(N.spd,95,6,dt);
  a.pitch=toward(a.pitch,(k<1?4:11)*DEG,6*DEG,dt);
  const sink=k<1.2?-2.2*k:0;
  a.p[0]+=Math.cos(a.pitch)*N.spd*dt;a.p[1]+=(Math.sin(a.pitch)*N.spd+sink)*dt;a.vel=[N.spd,0,0];
  if(k>1.5)a.gear=toward(a.gear,0,.3,dt);
  if(k>2)a.roll=toward(a.roll,.35,.3,dt),a.yaw-=.05*dt;
  if(k>5)a.ab=toward(a.ab,0,.6,dt);
  S.jbd=1-smooth(seg(k,3,6));
 },
 shots:(F     )=>{const S=F.scene,a=S.star;return[
  {dur:4,cam:(F     ,t     )=>({pos:[CV.cat.x0+70,CV.deck+1.8,CV.cat.z-20],at:a.p,fov:38*DEG,stiff:12})},
  {dur:8,cam:(F     ,t     )=>({pos:[260,8,-60],at:a.p,fov:26*DEG,stiff:8})}];}};

/* Back to the ship: the groove, the ball, the wire. */
function approachStart(S     ,t0      ){const D=CV.ld,dist=1900;return{x:along(64,0)[0]-D.ax*dist,z:along(64,0)[1]-D.az*dist};}
A.approachCV={state:'landing',label:'RECOVERY',sub:'In the groove',dur:30,interruptible:false,
 enter(F     ,S     ){
  toBase(S);const a=S.star,p=approachStart(S);
  const dist=1900,h=Math.tan(3.5*DEG)*dist;
  a.p=[p.x,CV.deck+h+4,p.z];a.yaw=AV.yawOf(CV.ld.ax,CV.ld.az);a.pitch=8*DEG;a.roll=0;a.gear=1;a.hook=1;a.flap=1;a.rpm=.82;a.ab=0;a.canopy=0;a.pilotIn=true;
  a.lights.nav=true;a.lights.landing=false;S.ap={spd:68,dist};S.where='groove';S.wire=null;
  a.smoke=F.a?clamp((100-F.a.hp)/100,0,1):0;
  F.after(1.5,()=>{if(F.scene===S)F.radio('Paddles',S.s.name+', three-quarter mile, call the ball.',{voice:'lso',quality:.9});});
  F.after(5.2,()=>{if(F.scene===S)F.radio(S.s.name,S.s.name.split(' ')[0]+' ball, '+(3+Math.random()*3).toFixed(1)+'.',{voice:'pilot'+S.s.team});});
  F.after(8.2,()=>{if(F.scene===S)F.radio('Paddles','Roger ball.',{voice:'lso',quality:.9});});
  F.caption('In the groove behind the ship, flying the ball: the amber light on the lens against its row of greens — high, low, on the glide path.',9);
 },
 run(F     ,S     ,t     ,dt     ){
  const a=S.star,P=S.ap;
  P.dist-=P.spd*dt;
  const tgt=along(64,0),D=CV.ld;
  const h=Math.tan(3.5*DEG)*Math.max(0,P.dist)+a.model.gearH+.6;
  a.p=[tgt[0]-D.ax*P.dist,CV.deck+h+Math.sin(t*1.7)*.4*seg(P.dist,400,1200),tgt[1]-D.az*P.dist];
  a.roll=Math.sin(t*1.3)*.03;a.pitch=8*DEG;a.vel=[D.ax*P.spd,-Math.tan(3.5*DEG)*P.spd,D.az*P.spd];
  if(P.dist<=4){F.actT=1e9;}
 },
 shots:(F     )=>{const S=F.scene,a=S.star;return[
  {dur:10,cam:(F     ,t     )=>({pos:[CV.lso[0]-2,CV.deck+1.7,CV.lso[1]+1],at:a.p,fov:clamp(v3.dist(a.p,[CV.lso[0],CV.deck,CV.lso[1]])>600?6:20,4,30)*DEG,stiff:9})},
  {dur:10,cam:(F     ,t     )=>({pos:rel(S,-a.model.len*2.4,-a.model.len*.4,a.model.len*.25),at:rel(S,a.model.len*6,0,-a.model.len*.6),fov:52*DEG,lock:true})},
  {dur:12,cam:(F     ,t     )=>({pos:[-60,CV.deck+34,30],at:a.p,fov:28*DEG,stiff:9})}];}};
A.trap={state:'landing',label:'RECOVERY',sub:'The wire',dur:9,interruptible:false,
 enter(F     ,S     ){const a=S.star;S.tr={spd:68,phase:'touch',x:0};S.where='trap';a.wheelsOn=true;
  F.sound.event('trap',v3.dist(a.p,F.rig.pos));a.rpm=1;
  const M=AV.aircraftMatrix(a);for(const sd of [-1,1])puff(F,m4.point(M,[-a.model.len*.08,-a.model.gearH+.2,1.1*sd]),[.85,.85,.85,.5],8,4,1,2.2);
  F.caption('Down, power to full in case the hook misses — and the three-wire takes it: seventy metres a second to nothing in a hundred metres.',8);},
 run(F     ,S     ,t     ,dt     ){
  const a=S.star,T=S.tr,D=CV.ld;
  if(T.phase==='touch'){const dec=24;T.spd=Math.max(0,T.spd-dec*dt);T.x+=T.spd*dt;
   const p=along(64+T.x,0);a.p=[p[0],0,p[1]];onGround(S,a);a.pitch=toward(a.pitch,0,8*DEG,dt);a.vel=[D.ax*T.spd,0,D.az*T.spd];
   const hk=rel(S,-a.model.len*.55,0,-a.model.gearH+.4),w0=along(64,-12),w1=along(64,12);
   S.wire=[[w0[0],CV.deck+.15,w0[1]],[w1[0],CV.deck+.15,w1[1]],hk];
   if(T.spd<=0){T.phase='stop';T.at=t;}return;}
  a.rpm=toward(a.rpm,.62,.6,dt);
  if(t-T.at<1.2){const back=seg(t-T.at,0,1.2)*1.4;const p=along(64+T.x-back,0);a.p=[p[0],0,p[1]];onGround(S,a);}
  if(t-T.at>1.4){a.hook=toward(a.hook,0,.8,dt);S.wire=null;}
  if(t-T.at>2.5)F.actT=1e9;
 },
 shots:(F     )=>{const S=F.scene,a=S.star;return[{dur:9,cam:(F     ,t     )=>({pos:[along(110,-22)[0],CV.deck+2.4,along(110,-22)[1]],at:a.p,fov:34*DEG,stiff:8})}];}};
A.clear={state:'landing',label:'RECOVERY',sub:'Clearing the landing area',dur:22,
 enter(F     ,S     ){const a=S.star;S.cl2={i:0,v:0};const y=S.yellow1;y.visible=true;y.p=L(S,a.model.len*.9,4);y.wands=F.env.night>.3?[1,.85,.2]:null;a.flap=0;a.lights.strobe=false;
  F.caption('Hook up, and a yellow shirt hurries it out of the landing area before the next one is in the groove.',7);},
 run(F     ,S     ,t     ,dt     ){
  const a=S.star,y=S.yellow1,p=CV.park[0];
  const path=[[a.p[0]+12,a.p[2]+4],[-50,6],[p[0]+6,p[1]-6],[p[0],p[1]]];if(!S.cl2.path)S.cl2.path=path;
  const done=drive(a,S.cl2.path,S.cl2,4,dt,{rate:.5});onGround(S,a);a.rpm=toward(a.rpm,.66,.2,dt);
  AV.walkTo(y,L(S,a.model.len*.85+4,0),dt,Math.max(1.2,S.cl2.v||0));AV.face(y,a.p,1);AV.pose(y,'beckon',t);
  if(done){a.yaw=toward(a.yaw,p[2],.5,dt);if(Math.abs(wrap(a.yaw-p[2]))<.05)F.actT=1e9;}
 },
 shots:(F     )=>{const S=F.scene,a=S.star;return[{dur:11,cam:(F     ,t     )=>({pos:[CV.island[0]+6,CV.deck+18,CV.island[1]+2],at:a.p,fov:40*DEG})},{dur:11,cam:(F     ,t     )=>({pos:rel(S,a.model.len*1.6,6,2),at:a.p,fov:45*DEG})}];}};

/* ==== landing on the field ================================================================================= */

A.approach={state:'landing',label:'RECOVERY',sub:'Final approach',dur:40,interruptible:false,
 enter(F     ,S     ){
  toBase(S);const a=S.star,dist=2600,h=Math.tan(3*DEG)*dist;
  a.p=[-560-dist,h+a.model.gearH,0];a.yaw=0;a.pitch=7*DEG;a.roll=0;a.gear=0;a.flap=1;a.rpm=.78;a.ab=0;a.pilotIn=true;a.canopy=0;
  a.lights.nav=true;a.lights.landing=true;a.lights.strobe=true;S.ap={spd:72,dist};S.where='final';
  a.smoke=F.a?clamp((100-F.a.hp)/100,0,1):0;
  const tw=S.s.baseName.split(' ')[0]+' Tower';
  F.radio(S.s.name,tw+', '+S.s.name+', five miles final, gear down.',{voice:'pilot'+S.s.team});
  F.after(3.2,()=>{if(F.scene===S)F.radio(tw,S.s.name+', wind '+String(((+S.rwy*10-20+360)%360)).padStart(3,'0')+' at 10, runway '+S.rwy+', cleared to land.',{voice:'tower',quality:.9});});
  F.caption(F.env.night>.3?'Final approach: the approach lights running in towards the threshold, the PAPI two white and two red on the left.':'Final approach, gear down, three degrees on the glide path.',8);
 },
 run(F     ,S     ,t     ,dt     ){
  const a=S.star,P=S.ap;P.dist-=P.spd*dt;
  const h=Math.tan(3*DEG)*Math.max(0,P.dist)+a.model.gearH;
  a.gear=toward(a.gear,1,.4,dt);
  a.p=[-560-P.dist,h+Math.sin(t*1.1)*.3*seg(P.dist,300,2000),Math.sin(t*.7)*1.2*seg(P.dist,400,2400)];
  a.vel=[P.spd,-Math.tan(3*DEG)*P.spd,0];a.roll=Math.sin(t*.9)*.025;
  if(P.dist<=60)F.actT=1e9;
 },
 shots:(F     )=>{const S=F.scene,a=S.star;return[
  {dur:9,cam:(F     ,t     )=>({pos:[-480,1.6,-40],at:a.p,fov:clamp(2*Math.atan(22/Math.max(30,v3.dist(a.p,[-480,1.6,-40]))),3*DEG,40*DEG),stiff:9})},
  {dur:9,cam:(F     ,t     )=>({pos:rel(S,-a.model.len*2.5,a.model.len*.6,a.model.len*.35),at:rel(S,a.model.len*8,0,-a.model.len*.6),fov:50*DEG,lock:true})},
  {dur:9,cam:(F     ,t     )=>({pos:[AF.tower[0],22,AF.tower[1]],at:a.p,fov:8*DEG,stiff:9})},
  {dur:13,cam:(F     ,t     )=>({pos:[-700,40,-180],at:a.p,fov:24*DEG,stiff:9})}];}};
A.touchdown={state:'landing',label:'RECOVERY',sub:'Touchdown',dur:7,interruptible:false,
 enter(F     ,S     ){S.td={spd:S.ap?S.ap.spd:70,phase:'flare'};},
 run(F     ,S     ,t     ,dt     ){
  const a=S.star,T=S.td;
  a.p[0]+=T.spd*dt;
  if(T.phase==='flare'){a.pitch=toward(a.pitch,9*DEG,3*DEG,dt);a.p[1]=toward(a.p[1],a.model.gearH+.15,2.6,dt);a.p[2]=toward(a.p[2],0,1.5,dt);
   if(a.p[1]<=a.model.gearH+.2){T.phase='roll';F.sound.event('touch',v3.dist(a.p,F.rig.pos));const M=AV.aircraftMatrix(a);for(const sd of [-1,1])puff(F,m4.point(M,[-a.model.len*.08,-a.model.gearH+.2,1.1*sd]),[.85,.85,.85,.55],10,4,1.1,2.4);a.wheelsOn=true;}}
  else{T.spd=Math.max(0,T.spd-2.2*dt);a.pitch=toward(a.pitch,0,2.5*DEG,dt);onGround(S,a);a.p[1]+=Math.sin(Math.max(0,a.pitch))*a.model.len*.3;a.rpm=toward(a.rpm,.6,.3,dt);if(t>5)F.actT=1e9;}
  a.vel=[T.spd,0,0];
 },
 shots:(F     )=>{const S=F.scene,a=S.star;return[{dur:7,cam:(F     ,t     )=>({pos:[-420,1.3,-38],at:a.p,fov:22*DEG,stiff:12})}];}};
A.rollout={state:'landing',label:'RECOVERY',sub:'Rolling out',dur:30,interruptible:false,
 enter(F     ,S     ){S.ro={spd:S.td?S.td.spd:60,i:0,v:0,phase:'roll'};F.caption('Speed brakes out, brakes on, and off at the high-speed turn-off.',6);},
 run(F     ,S     ,t     ,dt     ){
  const a=S.star,R=S.ro;
  if(R.phase==='roll'){R.spd=Math.max(9,R.spd-3.2*dt);a.p[0]+=R.spd*dt;onGround(S,a);a.vel=[R.spd,0,0];a.flap=toward(a.flap,0,.3,dt);
   if(a.p[0]>360&&R.spd<=10){R.phase='turn';R.v=R.spd;}return;}
  a.lights.landing=false;a.lights.taxi=true;
  if(drive(a,[[440,-20],[450,-60],[450,-100]],R,8,dt,{look:8,rate:.45})||a.p[2]<-90)F.actT=1e9;onGround(S,a);
 },
 shots:(F     )=>{const S=F.scene,a=S.star;return[{dur:10,cam:(F     ,t     )=>({pos:rel(S,-a.model.len*2,-a.model.len*.6,a.model.len*.4),at:rel(S,a.model.len*2,0,0),fov:46*DEG,stiff:5})},{dur:12,cam:(F     ,t     )=>({pos:[AF.tower[0],22,AF.tower[1]],at:a.p,fov:14*DEG})}];}};
A.taxiIn={state:'landing',label:'TAXI IN',sub:'Back to the shelter',dur:999,interruptible:false,
 enter(F     ,S     ){const a=S.star;if(S.where!=='rollout'&&a.p[2]>-60){a.p=[450,0,-100];a.yaw=Math.PI/2;onGround(S,a);}S.ti={i:0,v:0};S.chief.visible=true;S.chief.p=[S.shelter+6,0,-232];
  F.caption('Back down Alpha to the shelter, where the crew chief is waiting to marshal it in.',6);},
 run(F     ,S     ,t     ,dt     ){const a=S.star;
  const done=drive(a,taxiInPath(S),S.ti,10,dt,{look:8,rate:.5});onGround(S,a);a.rpm=toward(a.rpm,.64,.2,dt);
  AV.face(S.chief,a.p,dt);AV.pose(S.chief,v3.dist(a.p,S.chief.p)<60?'beckon':'rest',t);
  if(done){a.vel=[0,0,0];AV.pose(S.chief,'stop',t);if(!S.ti.at)S.ti.at=t;if(t-S.ti.at>2){S.where='apron';F.actT=1e9;}}},
 shots:(F     )=>{const S=F.scene,a=S.star;return[{dur:10,cam:(F     ,t     )=>({pos:[S.shelter+25,4,-226],at:a.p,fov:34*DEG})},{dur:10,cam:(F     ,t     )=>({pos:rel(S,a.model.len*1.8,-6,2.4),at:a.p,fov:44*DEG})}];}};
A.shutdown={state:'turnaround',label:'TURN-ROUND',sub:'Shutting down',dur:16,
 enter(F     ,S     ){const a=S.star;if(!['apron','parked','home'].includes(S.where)&&S.kind!=='carrier'&&!S.heli){a.p=[S.shelter,0,-226];a.yaw=Math.PI/2;onGround(S,a);}S.where='parked';
  a.lights.taxi=false;a.lights.landing=false;a.lights.strobe=false;
  F.caption('Shut down. The engine winds down, the canopy comes up, and '+short(pilotName(F))+' climbs down to tell the crew chief what is wrong with it.',8);},
 run(F     ,S     ,t     ,dt     ){const a=S.star;a.rpm=toward(a.rpm,0,.07,dt);a.rotorRpm=toward(a.rotorRpm,0,.06,dt);if(t>4)a.canopy=toward(a.canopy,1,.25,dt);if(t>3)a.lights.beacon=false;if(t>6)a.lights.nav=false;
  if(t>8&&a.pilotIn){a.pilotIn=false;const P=S.pilot;P.visible=true;P.torch=false;P.p=L(S,a.model.cockpit[0]-.6,-2.2);P.yaw=a.yaw+Math.PI;}
  if(t>8){AV.walkTo(S.pilot,v3.add(S.chief.p,[1.2,0,1.2]),dt,1.2);AV.face(S.chief,S.pilot.p,dt);AV.pose(S.chief,'rest',t);}},
 shots:(F     )=>{const S=F.scene,a=S.star;return[{dur:8,cam:(F     ,t     )=>({pos:rel(S,a.model.len*.6,-7,2.2),at:rel(S,a.model.cockpit[0],0,.5),fov:40*DEG})},{dur:8,cam:(F     ,t     )=>({pos:rel(S,-a.model.len*1.2,-5,1.2),at:a.p,fov:40*DEG})}];}};
A.turnaround={state:'turnaround',label:'TURN-ROUND',sub:'Fuel and bombs',dur:22,
 enter(F     ,S     ){const a=S.star;
  if(S.kind==='carrier'){S.purple.visible=true;S.purple.p=L(S,-a.model.len*.1,-5);S.red1.visible=S.red2.visible=true;S.red1.p=L(S,0,-8);S.red2.p=L(S,0,8);}
  else{S.bowser={name:'bowser',visible:true,p:L(S,-a.model.len*.3,-26),yaw:a.yaw};S.props.push(S.bowser);S.cart={name:'cart',visible:true,p:L(S,a.model.len*.3,22),yaw:a.yaw+Math.PI/2};S.props.push(S.cart);
   S.crew1.visible=S.crew2.visible=S.arm1.visible=S.arm2.visible=true;S.arm1.p=L(S,a.model.len*.3,20);S.arm2.p=L(S,a.model.len*.3,24);}
  F.caption(S.kind==='carrier'?'Purple shirts with the fuel hose, red shirts with the bombs on their trolley: three quarters of an hour and it can go again.':'The bowser drives up, the armourers bring the next load on the trolley: forty-five minutes and it can go again.',9);},
 run(F     ,S     ,t     ,dt     ){const a=S.star;
  if(S.kind==='carrier'){AV.walkTo(S.purple,L(S,-a.model.len*.15,-2.2),dt,1.3)&&(AV.crouch(S.purple,.6),AV.pose(S.purple,'work',t));
   for(const [r,sd] of [[S.red1,-1],[S.red2,1]]){if(AV.walkTo(r,L(S,-a.model.len*.02,2.6*sd),dt,1.3)){AV.crouch(r,1);AV.pose(r,'work',t);}}
  }
  else{
   if(S.bowser&&t<8){const to=L(S,-a.model.len*.3,-9);S.bowser.p=v3.lerp(S.bowser.p,to,Math.min(1,dt*.5));}
   if(t>6){AV.walkTo(S.crew1,L(S,-a.model.len*.1,-2.4),dt,1.3)&&(AV.crouch(S.crew1,.5),AV.pose(S.crew1,'work',t));}
   if(S.cart&&t<10){const to=L(S,a.model.len*.05,7);S.cart.p=v3.lerp(S.cart.p,to,Math.min(1,dt*.4));}
   for(const [m,sd] of [[S.arm1,1],[S.arm2,1]]){if(t>9){if(AV.walkTo(m,L(S,-a.model.len*.02,(m===S.arm1?2.4:3.2)*sd),dt,1.3)){AV.crouch(m,1);AV.pose(m,'work',t);}}else{AV.walkTo(m,v3.add(S.cart.p,[m===S.arm1?1:-1,0,1]),dt,1.3);}}
  }
  if(S.pilot.visible){AV.walkTo(S.pilot,S.kind==='carrier'?[CV.island[0]+3,CV.deck,CV.island[1]-1]:[S.shelter+30,0,-240],dt,1.4);if(t>14)S.pilot.visible=false;}
 },
 shots:(F     )=>{const S=F.scene,a=S.star;return[{dur:11,cam:(F     ,t     )=>({pos:rel(S,a.model.len*1.4,9,4+t*.2),at:a.p,fov:46*DEG})},{dur:11,cam:(F     ,t     )=>({pos:rel(S,-a.model.len*.6,-8,1.5),at:rel(S,0,1,0),fov:40*DEG})}];}};
A.finish={state:'ready',label:'READY',sub:'Turned round',dur:6,
 run(F     ,S     ,t     ,dt     ){if(t>4&&!F.ended)F.end(S.s.name+' is ready again',S.s.name+' is turned round, fuelled and armed, and waiting for its next task.');},
 shots:(F     )=>A.parked.shots(F)};
A.hangar={state:'repair',label:'REPAIR',sub:'In the workshop',hold:true,
 enter(F     ,S     ){ensureParked(F,S);const a=S.star;a.rpm=0;a.rotorRpm=0;a.canopy=1;a.pilotIn=false;
  for(const f of [S.chief,S.crew1,S.crew2].filter(Boolean)){f.visible=true;}
  F.caption(S.s.name+' came back hit. The fitters are on it: '+(F.a?Math.round((100-F.a.hp))+' per cent of it to mend.':'a long job.'),9);},
 run(F     ,S     ,t     ,dt     ){const a=S.star;[S.chief,S.crew1,S.crew2].filter(Boolean).forEach((f,i)=>{const to=L(S,(i-1)*a.model.len*.3,(i%2?3:-3));if(AV.walkTo(f,to,dt,1.2)){AV.face(f,a.p,dt);AV.pose(f,'work',t+i);AV.crouch(f,i===1?.6:0);}});F.pace(dt,10);},
 until:()=>false,shots:(F     )=>A.parked.shots(F)};

/* ==== helicopters ========================================================================================== */

A.startHelo={state:'preflight',label:'PREFLIGHT',sub:'Rotor start',dur:30,
 enter(F     ,S     ){const a=S.star;a.pilotIn=true;S.pilot.visible=false;a.canopy=0;S.focusOn=null;S.chief.visible=true;S.chief.p=L(S,a.model.len*.55,-6);
  F.caption('Engines started one after the other; the rotor turns slowly at first — you can count the blades — and comes up to speed.',9);
  F.radio(S.s.name,'Rotors turning, '+S.s.name+'.',{voice:'pilot'+S.s.team});},
 run(F     ,S     ,t     ,dt     ){const a=S.star;a.rpm=lerp(0,.75,seg(t,1,12));a.rotorRpm=smooth(seg(t,6,26));a.lights.beacon=t>1;a.lights.nav=t>8;
  AV.face(S.chief,a.p,dt);AV.pose(S.chief,t>2&&t<6?'spin':t>24?'thumbs':'rest',t);},
 shots:(F     )=>{const S=F.scene,a=S.star;return[{dur:10,cam:(F     ,t     )=>({pos:rel(S,a.model.len*.9,-9,3),at:rel(S,0,0,1.5),fov:45*DEG})},{dur:10,cam:(F     ,t     )=>({pos:rel(S,-a.model.len*.2,7,.8),at:rel(S,0,0,2.2),fov:60*DEG})},{dur:10,cam:(F     ,t     )=>({pos:rel(S,a.model.len*2,3,7),at:a.p,fov:40*DEG})}];}};
A.rotorRun={state:'taxi',label:'PREFLIGHT',sub:'Rotors turning',hold:true,enter(F     ,S     ){ensureRunning(F,S);},run(F     ,S     ,t     ,dt     ){F.pace(dt,5);},until:()=>false,shots:(F     )=>A.startHelo.shots(F)};
A.liftoff={state:'takeoff',label:'LIFT-OFF',sub:'Hover check',dur:18,interruptible:false,
 enter(F     ,S     ){ensureRunning(F,S);const a=S.star;S.lo={y0:a.p[1],spd:0};a.lights.strobe=true;a.lights.landing=F.env.night>.3;
  F.caption('Pull in collective: light on the wheels, a hover check a few feet up, then the nose goes down and it is away.',8);
  F.radio(S.kind==='carrier'?'Boss':S.s.baseName.split(' ')[0]+' Tower',S.s.name+', cleared for departure.',{voice:'tower',quality:.9});},
 run(F     ,S     ,t     ,dt     ){const a=S.star,O=S.lo;
  if(t<3)a.p[1]=O.y0+smooth(seg(t,.5,3))*3;
  else if(t<7){a.p[1]=O.y0+3+Math.sin(t*2)*.15;a.yaw+=Math.sin(t)*.003;}
  else{a.pitch=toward(a.pitch,-12*DEG,6*DEG,dt);O.spd=toward(O.spd,45,5,dt);const f=AV.fwdOf(a.yaw);a.p[0]+=f[0]*O.spd*dt;a.p[2]+=f[2]*O.spd*dt;a.p[1]+=(2+O.spd*.12)*dt;a.vel=v3.mul(f,O.spd);
   if(t>12)a.yaw+=wrap(missionHeading(F,S)-a.yaw)*.3*dt;}
  if(t>16)F.actT=1e9;},
 shots:(F     )=>{const S=F.scene,a=S.star;return[{dur:8,cam:(F     ,t     )=>({pos:rel(S,a.model.len*1.4,-10,1.4),at:a.p,fov:42*DEG})},{dur:10,cam:(F     ,t     )=>({pos:[a.p[0]+40,S.gy+2,a.p[2]+50],at:a.p,fov:34*DEG,stiff:6})}];}};
A.approachHelo={state:'landing',label:'RECOVERY',sub:'Approach',dur:22,interruptible:false,
 enter(F     ,S     ){placeHome(F,S);const a=S.star,home=a.p.slice();S.ah={home,spd:40};a.p=[home[0]-700,S.gy+80,home[2]+300];a.yaw=AV.yawOf(home[0]-a.p[0],home[2]-a.p[2]);a.rotorRpm=1;a.rpm=.75;a.pilotIn=true;
  a.lights.nav=true;a.lights.landing=F.env.night>.3;a.smoke=F.a?clamp((100-F.a.hp)/100,0,1):0;
  F.caption('Back low over the trees, a flare to kill the speed, and into the hover over the spot.',7);},
 run(F     ,S     ,t     ,dt     ){const a=S.star,H=S.ah,to=[H.home[0],H.home[1]+3,H.home[2]];const d=v3.sub(to,a.p),dist=v3.len(d);
  const want=Math.min(40,dist*.25+1);H.spd=toward(H.spd,want,6,dt);a.pitch=toward(a.pitch,dist<200?10*DEG:-6*DEG,5*DEG,dt);
  a.p=v3.add(a.p,v3.mul(v3.norm(d),Math.min(dist,H.spd*dt)));a.yaw+=wrap(AV.yawOf(d[0],d[2])-a.yaw)*Math.min(1,dt*.8)*(dist>8?1:0);a.vel=v3.mul(v3.norm(d),H.spd);
  if(dist<1.5)F.actT=1e9;},
 shots:(F     )=>{const S=F.scene,a=S.star;return[{dur:11,cam:(F     ,t     )=>({pos:v3.add(S.ah.home,[30,2,-25]),at:a.p,fov:30*DEG,stiff:7})},{dur:11,cam:(F     ,t     )=>({pos:rel(S,-a.model.len*2.2,4,4),at:rel(S,a.model.len,0,0),fov:50*DEG,lock:true})}];}};
A.landHelo={state:'landing',label:'RECOVERY',sub:'Down',dur:8,interruptible:false,
 enter(F     ,S     ){S.lh={y:S.star.p[1]};},
 run(F     ,S     ,t     ,dt     ){const a=S.star;a.pitch=toward(a.pitch,0,6*DEG,dt);a.p[1]=lerp(S.lh.y,S.gy+a.model.gearH,smooth(seg(t,0,4)));a.vel=[0,0,0];if(t>6)F.actT=1e9;},
 shots:(F     )=>{const S=F.scene,a=S.star;return[{dur:8,cam:(F     ,t     )=>({pos:rel(S,a.model.len*1.2,-9,1.6),at:a.p,fov:40*DEG})}];}};
A.shutdownHelo={state:'turnaround',label:'TURN-ROUND',sub:'Shutting down',dur:22,
 enter(F     ,S     ){S.where='parked';F.caption('Engines off; the rotor runs down until the blades can be counted again, and stop.',7);},
 run(F     ,S     ,t     ,dt     ){const a=S.star;a.rotorRpm=Math.max(0,1-seg(t,1,18));a.rpm=Math.max(0,.75-seg(t,0,8)*.75);if(t>18){a.lights.beacon=false;a.lights.nav=false;}
  if(t>14&&a.pilotIn){a.pilotIn=false;S.pilot.visible=true;S.pilot.p=L(S,a.model.cockpit[0],-2);}
  if(S.pilot.visible)AV.walkTo(S.pilot,L(S,a.model.len*.6,-12),dt,1.3);},
 shots:(F     )=>A.startHelo.shots(F)};

/* ==== in the air =========================================================================================== */

/* The country under the aircraft, from the war's map: built round a point and rebuilt when the aircraft
   has flown off it (between shots, so the change is a cut). */
function airWorld(F     ,S     ,center     ){
 const land=S.land,frame={x:center.x,y:center.y,angle:0,h0:0};
 const terrain=AV.terrain(land,frame,14000,200,{canopy:9});
 const far=AV.terrainRing(land,frame,14000,64000,2000);
 const dr=AV.dressing(land,frame,terrain,{trees:false,sparse:true});
 S.air={terrain,far,houses:dr.houses,center:{x:center.x,y:center.y},frame,wrecks:[]};
 S.groundAt=(x     ,z     )=>terrain.heightAt(x,z);
 S.world='air';S.gy=0;
}
function warPoint(F     ){
 const a=F.a;if(a)return{x:a.x,y:a.y};
 const L2=F.scene&&F.scene.land;return{x:(L2&&L2.w<1e8?L2.w/2:20000),y:(L2&&L2.h<1e8?L2.h/2:20000)};
}
function stationPoint(F     ){
 const a=F.a,W=root.CinderWar;
 if(a&&a.mission&&F.war){const p=W.missionPoint?W.missionPoint(F.war,a.mission,a):a.mission.target;if(p)return{x:p.x,y:p.y};}
 return warPoint(F);
}
function altitudeOf(S     ){return S.heli?220:/hog|rook/.test(S.s.model)?2600:/shadow|owl/.test(S.s.model)?6000:4200;}
A.cruise={state:'transit',label:'IN THE AIR',sub:'',hold:true,
 enter(F     ,S     ){
  const a=S.star;airWorld(F,S,warPoint(F));
  const alt=altitudeOf(S)+S.groundAt(0,0);
  a.p=[0,alt,0];a.pitch=0;a.roll=0;a.gear=0;a.hook=0;a.flap=0;a.ab=0;a.rpm=.8;a.canopy=0;a.pilotIn=true;a.lights.landing=false;a.lights.taxi=false;a.lights.nav=true;a.lights.strobe=F.env.night<.3;
  if(S.heli){a.rotorRpm=1;}
  const h=F.a?F.a.heading:.3;a.yaw=AV.yawOf(Math.cos(h),Math.sin(h));
  S.cr={spd:S.heli?55:S.s.speed*.8,cutAt:0};
  a.smoke=F.a?clamp((100-F.a.hp)/100,0,1)*.8:0;
  const m=S.s.mission||{};
  if(F.simState==='rtb')F.caption(S.s.name+' is on its way home'+(F.a&&F.a.hp<100?', hit and trailing smoke.':'.'),7);
  else F.caption(S.s.name+' is on its way: '+describeMission(F,m)+'.',7);
 },
 run(F     ,S     ,t     ,dt     ){
  const a=S.star,C=S.cr;
  const f=m3.apply(m3.euler(a.yaw,a.pitch,0),[1,0,0]);
  a.p=v3.add(a.p,v3.mul(f,C.spd*dt));a.vel=v3.mul(f,C.spd);
  a.roll=Math.sin(t*.25)*.12;a.yaw+=Math.sin(t*.25)*.02*dt;
  if(S.heli){const g=S.groundAt(a.p[0],a.p[2]);a.p[1]=toward(a.p[1],g+60+Math.sin(t*.3)*15,8,dt);a.pitch=-.08;}
  F.pace(dt,S.heli?.8:.5);
  /* A new piece of country under it, every so often, between shots. */
  if(F.a&&F.rig.cut===false&&t-C.cutAt>14){const p=warPoint(F),c=S.air.center;if(Math.hypot(p.x-c.x,p.y-c.y)>3000){C.cutAt=t;const alt=a.p[1]-S.groundAt(a.p[0],a.p[2]);airWorld(F,S,p);a.p=[0,alt+S.groundAt(0,0),0];F.rig.cut=true;F.rig.shot=null;}}
  if(Math.hypot(a.p[0],a.p[2])>9000){const alt=a.p[1]-S.groundAt(a.p[0],a.p[2]);const c=S.air.center;airWorld(F,S,{x:c.x+a.p[0],y:c.y+a.p[2]});a.p=[0,alt+S.groundAt(0,0),0];F.rig.cut=true;}
 },
 until:()=>false,
 shots:(F     )=>{const S=F.scene,a=S.star,Lx=a.model.len;return[
  {dur:8,cam:(F     ,t     )=>({pos:rel(S,-Lx*3,Lx*1.1,Lx*.4),at:rel(S,Lx*2,0,0),fov:45*DEG,lock:true})},
  {dur:8,cam:(F     ,t     )=>({pos:rel(S,Lx*.4,Lx*2.4-t*.2,Lx*.1),at:a.p,fov:40*DEG,lock:true})},
  {dur:7,cam:(F     ,t     )=>({pos:rel(S,Lx*6-t*S.cr.spd*.1,-Lx*.8,-Lx*.5),at:a.p,fov:30*DEG,lock:true})},
  {dur:8,cam:(F     ,t     )=>{const M=AV.aircraftMatrix(a),ck=a.model.cockpit;return{pos:m4.point(M,[ck[0]+.05,ck[1]+.12,ck[2]]),at:m4.point(M,[60,-6,0]),up:m4.dir(M,[0,1,0]),fov:70*DEG,near:.05,hidePilot:true,lock:true};}},
  {dur:7,cam:(F     ,t     )=>({pos:rel(S,-Lx*1.6,-Lx*5,-Lx*1.4),at:rel(S,Lx*3,0,0),fov:32*DEG,lock:true})}];}};
function describeMission(F     ,m     ){
 const W=root.CinderWar;if(F.war&&W&&W.describeMission&&m&&m.kind)return W.describeMission(F.war,m);
 return m&&m.kind==='cas'?'close support over the fight':'its task';
}
/* Over the target. Passes when the war says it made one. */
A.station={state:'station',label:'ON STATION',sub:'',hold:true,
 enter(F     ,S     ){
  const a=S.star,c=stationPoint(F);airWorld(F,S,c);
  const alt=altitudeOf(S)*(S.heli?1:.85);
  S.st={ang:0,r:S.heli?1400:2600,alt,dive:null,passes:F.a?F.a.passes||0:0,demoPass:0,battleAt:0};
  a.p=[S.st.r,alt+S.groundAt(0,0),0];a.yaw=AV.yawOf(0,1);a.pitch=0;a.roll=S.heli?.1:.45;a.gear=0;
  const m=S.s.mission||{};
  S.st.kind=m.kind||'cas';
  /* What is down there: the two sides' units in the fight, as places for the battle to happen. */
  S.st.ground=[[],[]];
  if(F.war&&m.e){const e=F.war.engagements.find((x     )=>x.id===m.e);if(e){for(const t of [0,1])for(const id of e.sides[t].units){const u=root.CinderWar.unit(F.war,id);if(u)S.st.ground[t].push([u.x-c.x,u.y-c.y]);}}}
  if(!F.war&&!S.st.ground[0].length){S.st.ground=[[[-300,-100],[-260,80],[-350,20]],[[260,0],[300,140],[220,-120]]];}
  for(const t of [0,1])S.st.ground[t]=S.st.ground[t].map(([x,z]     )=>[x,S.groundAt(x,z),z]);
  S.st.threat=threatAt(F,c);
  F.caption(S.s.name+' is over '+(m.place||(F.war?root.CinderWar.placeName(F.war,c):'the target'))+(S.st.kind==='cas'?': close support, '+(F.a?(wTypes()[F.a.type].passes||4)-(F.a.passes||0):4)+' passes to make.':'.'),8);
  if(!F.war&&(S.st.kind==='cas'||S.st.kind==='strike'))F.after(2.5,()=>{if(F.scene===S)F.radio('JTAC',S.s.name+', this is Hammer, target is troops in the tree line, from the west, cleared hot.',{voice:'jtac',quality:.6});});
 },
 run(F     ,S     ,t     ,dt     ){
  const a=S.star,T=S.st;
  F.pace(dt,S.heli?.45:.32);
  /* A new pass in the war: roll in on it. */
  /* A battle's pass (battle-air.js) rolls in as soon as it is called; a demo every sixteen seconds. */
  const dm=F.src&&F.src.demo,first=dm&&dm.firstPass!=null?dm.firstPass:null;
  const passes=F.a?F.a.passes||0:first!=null?(t>=first?1+Math.floor((t-first)/(dm.passEvery||16)):0):Math.floor(t/16);
  if(passes>T.passes&&!T.dive&&(T.kind==='cas'||T.kind==='strike')){T.passes=passes;T.dive={t:0,from:a.p.slice(),released:false,tgt:pickTarget(T,S.s.team)};F.caption(S.s.name+' rolls in.',4);
   if(!F.war)F.radio(S.s.name,S.heli?'Rifles, rifles.':'In from the west, '+S.s.name+'.',{voice:'pilot'+S.s.team});}
  if(T.dive)dive(F,S,T,dt);
  else{
   /* The orbit, banked over the fight. */
   T.ang+=dt*(S.heli?.05:.07);const cx=Math.cos(T.ang)*T.r,cz=Math.sin(T.ang)*T.r;
   const g=S.groundAt(cx,cz),want=[cx,g+T.alt,cz];
   const d=v3.sub(want,a.p),dl=v3.len(d);
   a.p=v3.add(a.p,v3.mul(d,Math.min(1,dt*.5)));
   const tang=[-Math.sin(T.ang),0,Math.cos(T.ang)];a.yaw=AV.yawOf(tang[0],tang[2]);a.roll=toward(a.roll,S.heli?.12:.5,.4,dt);a.pitch=toward(a.pitch,0,.2,dt);
   a.vel=v3.mul(tang,S.heli?40:150);void dl;
  }
  /* The battle underneath, as long as it is going on. */
  groundBattle(F,S,T,dt);
  /* Flak, if they have any. */
  if(T.threat>0&&Math.random()<T.threat*dt*2.2)flak(F,S,a);
  a.smoke=F.a?clamp((100-F.a.hp)/100,0,1)*.8:a.smoke;
 },
 until:()=>false,
 shots:(F     )=>{const S=F.scene,a=S.star,Lx=a.model.len;return[
  {dur:8,cam:(F     ,t     )=>({pos:rel(S,-Lx*3.2,Lx*1.4,Lx*.6),at:rel(S,Lx*2,0,-Lx*.4),fov:46*DEG,lock:true})},
  {dur:9,cam:(F     ,t     )=>{const g=F.scene.st.ground[0][0]||[0,0,0];return{pos:[g[0]-150,g[1]+12,g[2]+90],at:a.p,fov:24*DEG};}},
  {dur:8,cam:(F     ,t     )=>{const M=AV.aircraftMatrix(a),ck=a.model.cockpit;return{pos:m4.point(M,[ck[0]+.05,ck[1]+.12,ck[2]]),at:m4.point(M,[60,-14,6]),up:m4.dir(M,[0,1,0]),fov:70*DEG,near:.05,hidePilot:true,lock:true};}},
  {dur:9,cam:(F     ,t     )=>({pos:[0,S.groundAt(0,0)+700,-1800],at:a.p,fov:40*DEG,stiff:6})}];}};
function pickTarget(T     ,team     ){const g=T.ground[1-(team||0)];return g.length?g[Math.floor(Math.random()*g.length)].slice():[0,0,0];}
/* A store's velocity to arrive at a point after flying `time` seconds: straight at it, lifted by what gravity will take off. */
function lob(from     ,to     ,speed     ){const d=v3.sub(to,from),t=Math.max(.5,v3.len(d)/speed);return[d[0]/t,d[1]/t+.5*9.81*t,d[2]/t];}
/* A dive: roll in, nose down on the target, release, pull out, back up to the orbit. */
function dive(F     ,S     ,T     ,dt     ){
 const a=S.star,D=T.dive;D.t+=dt;
 const tg=D.tgt,heli=S.heli;
 if(heli){
  /* A gunship's run: nose down at the target from a mile, rockets and the gun, break away. */
  const to=v3.sub([tg[0],tg[1]+40,tg[2]],a.p);const d=v3.len(to);
  a.yaw+=wrap(AV.yawOf(to[0],to[2])-a.yaw)*Math.min(1,dt*1.5);a.pitch=toward(a.pitch,-10*DEG,8*DEG,dt);a.roll=toward(a.roll,0,.6,dt);
  if(D.t<6){a.p=v3.add(a.p,v3.mul(v3.norm(to),Math.min(d,60*dt)));}
  if(D.t>3&&D.t<5&&Math.random()<dt*10){const M=AV.aircraftMatrix(a);const src=m4.point(M,[0,0,(Math.random()<.5?1.6:-1.6)]);const v=lob(src,v3.add(tg,[(Math.random()-.5)*30,0,(Math.random()-.5)*30]),280);
   S.bombs.push({p:src,v,size:.45});F.fx.emit({p:src.slice(),v:v3.mul(v,.05),life:1.2,size:.6,grow:3,col:[.75,.75,.75,.4],drag:1,kind:0});}
  if(D.t>4&&D.t<6&&Math.random()<dt*14){tracer(F,m4.point(AV.aircraftMatrix(a),[a.model.len*.4,-1,0]),v3.add(tg,[(Math.random()-.5)*20,0,(Math.random()-.5)*20]),[1,.55,.2]);}
  if(D.t>7){T.dive=null;}
  return;
 }
 if(D.t<2){a.roll=toward(a.roll,2.4,2.2,dt);a.pitch=toward(a.pitch,-.1,.5,dt);const f=m3.apply(m3.euler(a.yaw,a.pitch,0),[1,0,0]);a.p=v3.add(a.p,v3.mul(f,180*dt));return;}
 const to=v3.sub(tg,a.p),d=v3.len(to);
 if(!D.released){
  a.roll=toward(a.roll,0,2.4,dt);
  const want=v3.norm(to);a.yaw+=wrap(AV.yawOf(want[0],want[2])-a.yaw)*Math.min(1,dt*2);a.pitch=toward(a.pitch,Math.asin(clamp(want[1],-1,1)),.8,dt);
  const f=m3.apply(m3.euler(a.yaw,a.pitch,0),[1,0,0]);a.p=v3.add(a.p,v3.mul(f,250*dt));a.vel=v3.mul(f,250);
  if(d<1500||D.t>8){D.released=true;D.rel=D.t;
   const M=AV.aircraftMatrix(a);for(const z of [-2.4,2.4,-3.2,3.2].slice(0,/hog|rook/.test(S.s.model)?4:2)){const src=m4.point(M,[0,-.5,z]);S.bombs.push({p:src,v:lob(src,v3.add(tg,[(Math.random()-.5)*40,0,(Math.random()-.5)*40]),Math.max(180,v3.len(a.vel))),size:1.1});}
   F.caption('Bombs away — and the pull-out, six g, before the ground fire can find it.',5);}
 }else{
  a.pitch=toward(a.pitch,.5,.9,dt);a.roll=toward(a.roll,(Math.random()<.5?.6:-.6),.4,dt);
  const f=m3.apply(m3.euler(a.yaw,a.pitch,0),[1,0,0]);a.p=v3.add(a.p,v3.mul(f,200*dt));a.vel=v3.mul(f,200);
  if(D.t-D.rel>5){T.dive=null;T.ang=Math.atan2(a.p[2],a.p[0]);}
 }
}
function tracer(F     ,from     ,to     ,col     ){const d=v3.sub(to,from),l=v3.len(d),v=v3.mul(d,1/l*600);F.fx.emit({p:from.slice(),v,life:l/600,size:.12,col:[col[0]*6,col[1]*6,col[2]*6,1],kind:2,stretch:.05,add:true});}
/* The fight below: tracers between the two sides, the crump of mortars, smoke. */
function groundBattle(F     ,S     ,T     ,dt     ){
 const G=T.ground;if(!G[0].length||!G[1].length)return;
 if(Math.random()<dt*7){const a=G[0][Math.floor(Math.random()*G[0].length)],b=G[1][Math.floor(Math.random()*G[1].length)];const s=Math.random()<.5;
  const from=v3.add(s?a:b,[(Math.random()-.5)*60,1.5,(Math.random()-.5)*60]),to=v3.add(s?b:a,[(Math.random()-.5)*60,1,(Math.random()-.5)*60]);tracer(F,from,to,s?[1,.6,.25]:[.4,1,.4]);}
 if(Math.random()<dt*.5){const g=G[Math.random()<.5?0:1],p=g[Math.floor(Math.random()*g.length)];const at=v3.add(p,[(Math.random()-.5)*120,0,(Math.random()-.5)*120]);at[1]=F.scene.groundAt(at[0],at[2]);
  puff(F,at,[.12,.11,.1,.6],6,8,6,9);F.fx.emit({p:v3.add(at,[0,2,0]),v:[0,0,0],life:.25,size:10,col:[3,1.6,.6,1],kind:1,add:true});}
}
function threatAt(F     ,c     ){
 const W=root.CinderWar,war=F.war,a=F.a;if(!war||!a)return .15;
 let n=0;for(const s of war.structures)if(s.team!==a.team&&s.type==='aa'&&s.built>=1&&Math.hypot(s.x-c.x,s.y-c.y)<3200)n+=2;
 for(const u of war.units)if(u.team!==a.team&&!u.gone&&W.combatant(u)&&Math.hypot(u.x-c.x,u.y-c.y)<2000)n+=.3;
 return clamp(n*.12,0,1);
}
function flak(F     ,S     ,a     ){
 const p=v3.add(a.p,[(Math.random()-.5)*260,(Math.random()-.5)*160,(Math.random()-.5)*260]);
 F.fx.emit({p,v:[0,0,0],life:.18,size:9,col:[3,2,1,1],kind:1,add:true});
 for(let i=0;i<5;i++)F.fx.emit({p:v3.add(p,[(Math.random()-.5)*4,(Math.random()-.5)*4,(Math.random()-.5)*4]),v:[(Math.random()-.5)*3,(Math.random()-.5)*3,(Math.random()-.5)*3],life:6,size:5,grow:2.5,col:[.05,.05,.05,.75],drag:.5,kind:0});
 if(Math.random()<.5)F.sound.event('gun',v3.dist(p,F.rig.pos)/3);
 const g=[a.p[0]+(Math.random()-.5)*1500,0,a.p[2]+(Math.random()-.5)*1500];g[1]=S.groundAt(g[0],g[2]);for(let i=0;i<3;i++)tracer(F,g,v3.add(a.p,[(Math.random()-.5)*300,(Math.random()-.5)*200,(Math.random()-.5)*300]),[1,.4,.2]);
}
/* Some life in the air world besides: explosions fade, lights fade. */
function airLife(F     ,S     ,dt     ){
 for(const f of S.air.fires||[]){if(F.t>f.until)continue;
  if(Math.random()<dt*6)F.fx.emit({p:v3.add(f.p,[(Math.random()-.5)*6,1,(Math.random()-.5)*6]),v:[(Math.random()-.5)*2,4+Math.random()*6,(Math.random()-.5)*2],life:9,size:5*f.size,grow:5,col:[.06,.06,.055,.55],drag:.4,buoy:.8,kind:0,fade:'late'});
  if(Math.random()<dt*10)F.fx.emit({p:v3.add(f.p,[(Math.random()-.5)*5,.5,(Math.random()-.5)*5]),v:[0,3+Math.random()*3,0],life:.8,size:2.2*f.size,grow:.5,col:[2.6,1.1,.3,1],col2:[.5,.1,.02,1],kind:3,add:true,drag:1});}
 S.air.fires=(S.air.fires||[]).filter((f     )=>F.t<=f.until);
}

/* Shot down. */
A.shotdown={state:'down',label:'SHOT DOWN',sub:'',dur:22,interruptible:false,
 enter(F     ,S     ){
  const a=S.star;if(S.world!=='air'){airWorld(F,S,warPoint(F));a.p=[0,altitudeOf(S),0];}
  a.fire=1;a.smoke=1;S.sd={spin:(Math.random()<.5?1:-1),t:0};
  const d=F.war&&F.a?F.war.air.downed.find((x     )=>x.aircraft===F.a.name&&F.war.time-x.since<60):null;
  S.sd.out=F.war?!!d:true;
  F.caption(S.s.name+' is hit'+(S.sd.out?' — and the canopy goes, and the seat.':'. Nobody gets out.'),8);
  if(!F.war)F.radio(S.s.name,S.s.name+', I\'m hit, I\'m hit — '+(S.sd.out?'ejecting!':'…'),{voice:'pilot'+S.s.team,red:true,stress:1});
  boom(F,S,a.p.slice(),.8);
 },
 run(F     ,S     ,t     ,dt     ){
  const a=S.star,D=S.sd;
  a.roll+=D.spin*dt*(1.2+t*.3);a.pitch=toward(a.pitch,-.9,.15,dt);
  const f=m3.apply(m3.euler(a.yaw,a.pitch,0),[1,0,0]);a.p=v3.add(a.p,v3.mul(f,150*dt));a.vel=v3.mul(f,150);
  if(D.out&&t>1.2&&!S.seat){a.pilotIn=false;a.canopy=0;S.seat={visible:true,p:a.p.slice(),v:v3.add(v3.mul(a.vel,.3),[0,45,0]),tumble:0};
   for(let i=0;i<14;i++)F.fx.emit({p:a.p.slice(),v:[(Math.random()-.5)*6,-20-Math.random()*10,(Math.random()-.5)*6],life:.6,size:.8,col:[2.5,1.6,.6,1],kind:3,add:true});}
  if(S.seat&&S.seat.visible){const s=S.seat;s.v[1]-=9.81*dt;s.v=v3.mul(s.v,Math.exp(-dt*.4));s.p=v3.add(s.p,v3.mul(s.v,dt));s.tumble+=dt*2;
   if(t>4.5){s.visible=false;S.chute={visible:true,p:v3.add(s.p,[0,7,0]),spin:0};}}
  if(S.chute){S.chute.p[1]-=5.5*dt;S.chute.p[0]+=S.wind[0]*.2*dt;S.chute.spin+=dt*.1;}
  const g=S.groundAt(a.p[0],a.p[2]);
  if(a.p[1]<=g+2&&!D.crashed){D.crashed=true;a.visible=false;boom(F,S,[a.p[0],g,a.p[2]],2.2);S.air.wrecks.push({p:[a.p[0],g,a.p[2]],yaw:a.yaw});}
  if(t>20&&!F.ended){F.end(S.s.name+' is lost',D.out?pilotName(F)+' got out. '+(F.war&&F.a&&root.CinderWar.ownerAt(F.war,F.a)!==F.a.team?'He is on their ground, evading, until somebody fetches him or they find him.':'He came down on his own side\'s ground and will be picked up.'):'Nobody got out. '+pilotName(F)+' was killed.');}
 },
 shots:(F     )=>{const S=F.scene,a=S.star,Lx=a.model.len;return[
  {dur:4,cam:(F     ,t     )=>({pos:rel(S,-Lx*3,Lx*1.5,Lx*.5),at:a.p,fov:46*DEG,stiff:4})},
  {dur:18,cam:(F     ,t     )=>{const p=S.chute&&S.chute.visible?S.chute.p:S.seat&&S.seat.visible?S.seat.p:a.p;return{pos:v3.add(p,[40,6,40]),at:p,fov:36*DEG,stiff:3};}}];}};
A.gone={state:'gone',label:'',sub:'',dur:2,run(F     ,S     ,t     ){if(t>1&&!F.ended)F.end('Nothing to watch','The aircraft is no longer on the books.');}};

/* ==== the order of things ================================================================================== */

SC.plan=function(F     ,state     ,first     ){
 const S=F.scene,cv=S.kind==='carrier',heli=S.heli;
 if(!F.src.war)return demoPlan(F,first);
 switch(state){
  case'ready':if(F.sortieDone)return['finish'];return['parked'];
  case'preflight':return heli?['walkround','strapin','startHelo']:['walkround','strapin','start','checks'];
  case'taxi':return heli?['startHelo']:cv?['taxiCV','catprep']:['taxi'];
  case'takeoff':return heli?['liftoff','climb']:cv?(S.where==='cat'?['launch','climb']:['catprep','launch','climb']):['takeoff','climb'];
  case'transit':return['cruise'];
  case'station':return['station'];
  case'rtb':return['cruise'];
  case'landing':F.sortieDone=true;return heli?['approachHelo','landHelo']:cv?['approachCV','trap','clear']:['approach','touchdown','rollout','taxiIn'];
  case'turnaround':F.sortieDone=true;return heli?['shutdownHelo','turnaround']:['shutdown','turnaround'];
  case'repair':return['hangar'];
  case'down':return['shotdown'];
  default:return['gone'];
 }
};
/* While the war has not yet moved on: what to show. */
SC.wait=function(F     ,state     ){
 const S=F.scene,cv=S.kind==='carrier',heli=S.heli;
 switch(state){
  case'ready':return F.sortieDone?'finish':'parked';
  case'preflight':return heli?'rotorRun':'engineRun';
  case'taxi':return heli?'rotorRun':cv?'onCat':'holdShort';
  case'takeoff':return heli?'rotorRun':cv?'onCat':'holdShort';
  case'transit':case'rtb':return'cruise';
  case'station':return'station';
  case'landing':case'turnaround':return'parked';
  case'repair':return'hangar';
  default:return null;
 }
};
/* A state that cannot wait for the film: shot down, gone, or the film is far behind. */
const ORDER     ={ready:0,preflight:1,taxi:2,takeoff:3,transit:4,station:5,rtb:6,landing:7,turnaround:8,repair:9};
SC.urgent=function(F     ,prev     ,now     ){
 if(now==='down'||now==='gone')return true;
 const actState=F.act&&F.act.state;
 if(actState==null||ORDER[now]==null||ORDER[actState]==null)return false;
 if(now==='ready'&&ORDER[actState]<=2)return true;               // scrubbed on the ground
 return ORDER[now]-ORDER[actState]>=2;
};
/* A film without a war: one whole sortie, in order. */
function demoPlan(F     ,first     ){
 const S=F.scene,cv=S.kind==='carrier',heli=S.heli,d=F.src.demo||{};
 const from=d.from||'preflight';
 const all=heli?['walkround','strapin','startHelo','liftoff','climb','cruise','station','approachHelo','landHelo','shutdownHelo','turnaround']
  :cv?['walkround','strapin','start','checks','taxiCV','catprep','launch','climb','cruise','station','approachCV','trap','clear','shutdown','turnaround']
  :['walkround','strapin','start','checks','taxi','takeoff','climb','cruise','station','approach','touchdown','rollout','taxiIn','shutdown','turnaround'];
 const startAt=({preflight:0,taxi:all.indexOf(heli?'startHelo':cv?'taxiCV':'taxi'),takeoff:all.indexOf(heli?'liftoff':cv?'catprep':'takeoff'),air:all.indexOf('cruise'),station:all.indexOf('station'),landing:all.indexOf(heli?'approachHelo':cv?'approachCV':'approach')}       )[from]||0;
 F.demoList=all.slice(startAt);
 F.demoIdx=0;
 return[F.demoList[0]];
}
SC.after=function(F     ,name     ){
 if(F.src.war)return null;
 if(!F.demoList)return null;
 F.demoIdx++;
 const next=F.demoList[F.demoIdx];
 if(!next){F.end('The end of the sortie',F.scene.s.name+' is down and turned round.');return null;}
 return[next];
};
/* In a demo the hold acts (cruise, station) end on their own. */
for(const k of ['cruise','station']){const act=A[k],u=act.until;act.until=(F     ,S     )=>!F.src.war?F.actT>(k==='cruise'?16:34):u(F,S);}
A.parked.until=(F     ,S     )=>!F.src.war&&F.actT>8;

/* What the window says about the film. */
SC.describe=function(F     ){
 const S=F.scene,s=S.s,act=F.act;
 const W=root.CinderWar;
 const clock=F.war&&W?W.when(F.war):'';
 const wx=F.env?F.env.weather:'';
 return{title:(s.name+' · '+s.label).toUpperCase(),sub:[pilotName(F),s.baseName,clock,wx].filter(Boolean).join(' · '),
  act:act?(act.label||''):'',actSub:act?(act.sub||(act===A.station?describeMission(F,s.mission||{}):'')):''};
};
/* Another aircraft of the same side worth watching next. */
SC.nextSubject=function(F     ){
 if(!F.war||!F.a)return null;
 const score     ={preflight:5,taxi:6,takeoff:7,landing:8,station:4,transit:3,rtb:3};
 const c=F.war.air.aircraft.filter((x     )=>x.team===F.a.team&&x!==F.a&&score[x.state]).sort((p     ,q     )=>score[q.state]-score[p.state])[0];
 return c||null;
};
SC.idleAct=function(F     ,dt     ){};

/* ==== flashes of light from explosions ==================================================================== */

const baseDraw=SC.extend;
SC.extend=function(S     ){
 baseDraw(S);
 const d=S.draw;
 S.draw=(F     ,D     )=>{d(F,D);
  if(S.lightsFx){S.lightsFx=S.lightsFx.filter((l     )=>F.t-l.t<l.dur);for(const l of S.lightsFx){const k=1-(F.t-l.t)/l.dur;D.lights.push({p:l.p,r:l.r,c:l.c,i:l.i*k});}}
  if(S.flashT>0)S.flashT-=1/60;
  /* The pins and the weight board, in the hands that hold them. */
  for(const f of S.people){if(!f.visible||!f.carry||!['pins','board'].includes(f.carry))continue;
   const hand=v3.add(f.p,v3.add(m3.apply(m3.ry(f.yaw),[.45,0,.25]),[0,1.75-f.drop,0]));D.opaque.push({mesh:prop(f.carry),m:at(m3.ry(f.yaw),hand),spec:.2});}
 };
};
})(typeof globalThis!=='undefined'?globalThis:this);
