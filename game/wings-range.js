/* GENERATED from src/wings-range.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* wings-range.js (Wings W4a): an aircraft of Wings in the player's own hands, at the air viewer's airfield.

   The stand-in Spitfire on the runway with its engine idling and its brakes on, or the stand-in steam airship on the
   grass weighed off a little heavy, in the air viewer's own country, sky and weather (air-view.js, air-scenes.js), full
   screen. What flies is the Wings body (wings.ts) under the player's hands (wings-fly.ts): nothing here moves it, this
   file draws it and reads the keys. The models are built in each airframe's own reference axes, so the wheels the
   drawing shows are where the physics puts them, the propellers turn at the propellers' own rpm, and the surfaces move
   as far as the controls part has moved them.

     THE AEROPLANE  W S (or the arrows) the stick forward and back, A D left and right; Q E the rudder; SHIFT Z the
                    throttle; B the brakes (the rudder bar shares them out: right rudder, right brake); G the flaps; T Y the
                    elevator's trim, nose up and down.
     THE AIRSHIP    W S the elevators (the height coxswain's wheel), A D or Q E the rudders; SHIFT Z the regulators; V the gas
                    valves (held: hydrogen out at the top, the ship grows heavy); X the water ballast (held: let go, the ship
                    grows light).
     BOTH           C the camera (the air viewer's: behind, the seat, the tower, about it); SPACE pause; BACKSPACE fly again;
                    ESC the small window, and again to close. A gamepad: the left stick the stick, the right stick's x the
                    rudder, the triggers the throttle, A the brakes, X the valves, Y the ballast.

   Presentation and the player's hands only. */
(function(root){
'use strict';
if(typeof document==='undefined'||!root.CinderAirView||!root.CinderAirModels||!root.CinderWingsFly||!root.CinderWings)return;
const AV=root.CinderAirView,AM=root.CinderAirModels,FL=root.CinderWingsFly,W=root.CinderWings,SC=AV.SCENES;
if(!SC||!AV.v3)return;
const Mesh=AM.Mesh,hex=AM.hex,v3=AV.v3,m3=AV.m3,m4=AV.m4,DEG=Math.PI/180,TAU=Math.PI*2;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));

/* ---- the models, in each airframe's reference axes: model x forward, y up, z right; the origin its centre of gravity -- */
function toM(af     ,x     ,y     ,z     ){return[x-af.cg[0],-(z-af.cg[2]),y-af.cg[1]];}
function spitfire(){
 const af=W.resolve('spitfire-lf9-fly'),o=(x     ,y     ,z     )=>toM(af,x,y,z);
 const top=hex('#56604b'),under=hex('#a9b1ad'),dark=hex('#262626'),metal=hex('#7d8285');
 const body=new Mesh();
 /* the fuselage, from behind the spinner to the tail: its axis on the thrust line, its belly lower than its back */
 const S=[[3.3,.02,.36,.38,0],[2.9,.04,.42,.5,.2],[2.0,.08,.47,.62,.25],[1.0,.1,.5,.7,.3],[0,.08,.5,.72,.3],[-1,.06,.46,.66,.25],
  [-2.4,.04,.38,.56,.2],[-3.8,.04,.28,.44,0],[-5,.08,.18,.34,0],[-5.8,.1,.09,.22,0],[-6.15,.12,.02,.06,0]].map(r=>({x:o(r[0],0,0)[0],y:o(0,0,0)[1]+r[1],w:r[2],h:r[3],sq:r[4]}));
 body.loft(S,top,20,(s     ,t     ,p     )=>p[1]<(s.y||0)-s.h*.25?under:top);
 /* the spinner */
 body.loft([[3.86,.02,.02],[3.76,.16,.16],[3.56,.27,.27],[3.31,.34,.34]].map(r=>({x:o(r[0],0,0)[0],y:o(0,0,0)[1]+.02,w:r[1],h:r[2]})),dark,16);
 /* the elliptic wing, each half its own slab along the dihedral; chord c(s) = 2.54 root (1 - (s / 5.615)^2) */
 const half=5.615,cAt=(s     )=>2.54*Math.sqrt(Math.max(0,1-(s/half)**2)),xq=o(.3,0,0)[0],wy=o(0,0,.35)[1],dh=6*DEG;
 for(const sd of [1,-1]){const pts=[];const N=14;for(let i=0;i<=N;i++){const s=.45+(5.6-.45)*i/N;pts.push([xq+.28*cAt(s),s]);}
  for(let i=N;i>=0;i--){const s=.45+(5.6-.45)*i/N;pts.push([xq-.72*cAt(s),s]);}
  body.slab(pts,.16,top,[0,wy,0],[1,0,0],[0,Math.sin(dh),sd*Math.cos(dh)]);
  /* the radiators under the wings, and the exhaust stubs */
  body.box([xq-.3,wy-.16,sd*1.55],[.55,.12,.22],under);
  for(let k=0;k<6;k++)body.box([o(2.75-k*.18,0,0)[0],o(0,0,0)[1]+.22,sd*.47],[.05,.04,.05],hex('#3a3029'));
 }
 /* the tailplane and the fin (their moving parts are drawn on their hinges) */
 const ty=o(0,0,-.25)[1],tx=o(-5.2,0,0)[0];
 for(const sd of [1,-1])body.slab([[tx+.62,.12],[tx+.5,1.0],[tx+.18,1.55],[tx-.12,1.62],[tx-.12,.12]],.08,top,[0,ty,0],[1,0,0],[0,0,sd]);
 const fx=o(-5.45,0,0)[0],fy=o(0,0,-.25)[1];
 body.slab([[fx+.95,0],[fx+.55,.7],[fx+.15,1.25],[fx-.2,1.45],[fx-.25,0]],.08,top,[0,fy,0],[1,0,0],[0,1,0]);
 /* the legs and wheels where the wheel effect puts them (each tyre's bottom at its leg's length) */
 const wheel=(c     ,r     ,w     )=>{body.cyl([c[0],c[1],c[2]-w/2],[c[0],c[1],c[2]+w/2],r,r,dark,14,true);body.cyl([c[0],c[1],c[2]-w/2-.005],[c[0],c[1],c[2]+w/2+.005],r*.55,r*.55,metal,10,true);};
 /* (the main legs retract outward into the wings: each its own part, turned up about its top as the gear channel goes) */
 const legs=[];
 for(const sd of [1,-1]){const top=o(.45,sd*.6,.4),hub=o(.45,sd*.87,1.95-.3),g=new Mesh();const rel=(p     )=>[p[0]-top[0],p[1]-top[1],p[2]-top[2]];
  g.cyl([0,0,0],rel(hub),.05,.05,metal,8,true);g.cyl(v3.add(rel(hub),[0,0,-.08]),v3.add(rel(hub),[0,0,.08]),.3,.3,dark,14,true);legs.push({mesh:g,pivot:top,sd});}
 const tw=o(-5.65,0,.65-.1);wheel(tw,.1,.06);body.cyl(o(-5.6,0,.3),tw,.03,.03,metal,6,true);
 /* the canopy */
 const can=new Mesh(),cy=o(0,0,0)[1];
 can.loft([[.9,.6,.05,.05],[.6,.76,.26,.2],[0,.82,.3,.24],[-.6,.78,.26,.2],[-1.1,.66,.08,.05]].map(r=>({x:o(r[0],0,0)[0],y:cy+r[1],w:r[2],h:r[3]})),[.55,.65,.72,.18],18);
 /* the moving surfaces: each turned about its hinge axis by sign x where its channel stands (a right-handed turn about
    +z puts a trailing edge down, about -z up, about +y to the right): ailerons -1 (the stick right lifts the right one),
    flaps down, elevators up for the nose up, the rudder right for a yaw right */
 const mov       =[];
 const surf=(pts     ,thick     ,col     ,pivot     ,au     ,av     ,ch     ,sign     ,k      )=>{const m=new Mesh();m.slab(pts,thick,col,[0,0,0],au,av);mov.push({mesh:m,pivot,axis:av,ch,sign,k:k||1});};
 for(const sd of [1,-1]){
  const av=[0,Math.sin(dh),sd*Math.cos(dh)],s0=2.9,s1=5.0,h0=xq-.72*cAt(s0)+.165*cAt(s0),hinge=[h0,wy+Math.sin(dh)*s0,sd*Math.cos(dh)*s0];
  /* ailerons: the right one trailing edge up when the stick goes right (the surface effect's gain -1 on that side) */
  surf([[0,0],[0,s1-s0],[-.165*cAt(s1)-(h0-(xq-.72*cAt(s1)+.165*cAt(s1))),s1-s0],[-.165*cAt(s0),0]],.06,top,hinge,[1,0,0],av,'aileron',-1);
  const f0=.55,f1=2.77,fh=xq-.72*cAt(f0)+.2*cAt(f0),fhinge=[fh,wy-.07+Math.sin(dh)*f0,sd*Math.cos(dh)*f0];
  surf([[0,0],[0,f1-f0],[-.2*cAt(f1),f1-f0],[-.2*cAt(f0),0]],.03,under,fhinge,[1,0,0],av,'flap',sd);
  surf([[0,.12],[0,1.5],[-.38,1.5],[-.5,.12]],.06,top,[tx-.12,ty,0],[1,0,0],[0,0,sd],'elevator',-sd);
 }
 surf([[0,0],[0,1.42],[-.3,1.25],[-.5,.6],[-.62,0]],.06,top,[fx-.25,fy,0],[1,0,0],[0,1,0],'rudder',1);
 const props=[{at:o(3.3,0,0),R:129*.0254/2,B:4,col:dark,tip:hex('#d4b22a')}];
 const canopyPart={name:'canopy',mesh:can,pivot:[0,0,0],axis:[0,0,1],glass:true};
 return{body,parts:[canopyPart],canopyPart,len:9.5,gearH:1.75,cockpit:[o(0,0,0)[0]+.05,cy+.86,0],
  wingtips:[[xq,wy,half],[xq,wy,-half]],kind:'prop',engines:[],nozzle:o(-6,0,0),mov,props,af,legs};
}
/* the stand-in airship: the fuselage effect's own hull of revolution (an ellipse to its widest at 40 %, tapering straight
   to 5 %), its four fins, the control car, and two engine cars with their funnels, condensers and pusher propellers */
function airship(){
 const af=W.resolve('airship-steam-test'),o=(x     ,y     ,z     )=>toM(af,x,y,z);
 const hull=af.parts.find((p     )=>p.id==='hull').fx.find((e     )=>e.def.name==='fuselage').fig,L=hull.L,R=hull.W/2,xn=af.parts.find((p     )=>p.id==='hull').at[0];
 const rAt=(x     )=>{const s=(xn-x)/L;if(s<=hull.sm){const q=(hull.sm-s)/hull.sm;return R*Math.sqrt(Math.max(0,1-q*q));}return R*(1-(1-hull.end)*(s-hull.sm)/(1-hull.sm));};
 const body=new Mesh(),ay=o(0,0,0)[1],fab=hex('#cfcabb'),fab2=hex('#bdb7a6'),wood=hex('#6e4e2c'),brass=hex('#a8823f'),iron=hex('#2e2c29'),glass=hex('#1a2227');
 const secs=[];for(let i=0;i<=40;i++){const s=i<8?(i/8)**1.6*.12:.12+(i-8)/32*.88,x=xn-s*L;secs.push({x:o(x,0,0)[0],y:ay,w:Math.max(.05,rAt(x)),h:Math.max(.05,rAt(x)),i});}
 body.loft(secs,fab,28,(s     ,t     ,p     )=>(s.i%2?fab2:fab).map((c     ,k     )=>k<3&&p[1]<ay-s.h*.55?c*.86:c));
 /* the fins: planforms in (x, out from the axis) */
 const fins=[[-45.5,2.6],[-49.5,8.4],[-56.8,8.4],[-58.6,1.6]],rud=[[0,1.9],[0,8.2],[-3.2,8.2],[-3.6,1.6]];
 const mov=[];
 for(const [dir,ch,sign] of [[[0,1,0],'rudder',1],[[0,-1,0],'rudder',1],[[0,0,1],'elevator',1],[[0,0,-1],'elevator',-1]]){
  body.slab(fins.map(p=>[o(p[0],0,0)[0],p[1]]),.45,fab2,[0,ay,0],[1,0,0],dir);
  const m=new Mesh();m.slab(rud,.3,fab,[0,0,0],[1,0,0],dir);
  /* (an elevator's trailing edge goes up for the nose up: the surface's gain -1; a rudder's to the right for a yaw right) */
  mov.push({mesh:m,pivot:[o(-56.8,0,0)[0],ay,0],axis:ch==='rudder'?[0,1,0]:[0,0,1],ch,sign:ch==='rudder'?1:-1});
 }
 /* the control car under the hull, its windows forward */
 const car=[[26.5,.05,.05],[25.6,1.0,1.1],[23.5,1.45,1.35],[17,1.45,1.35],[14.6,1.0,1.0],[13.8,.1,.1]];
 body.loft(car.map(r=>({x:o(r[0],0,0)[0],y:o(0,0,12)[1]+.6,w:r[1],h:r[2],sq:.45})),wood,16,(s     ,t     ,p     )=>p[1]>o(0,0,12)[1]+.95&&s.x>o(18,0,0)[0]?glass:wood);
 for(const [x,z] of [[24,1],[24,-1],[16,1],[16,-1]])body.cyl([o(x,0,0)[0],o(0,0,12)[1]+1.7,z*.9],[o(x,0,0)[0],ay-rAt(x)+.4,z*1.6],.05,.05,iron,6,true);
 /* the engine cars on their struts, each with its boiler's funnel (pointed down and aft, away from the gas) and its
    condenser on the outboard side */
 const props=[];
 /* (left car first, as the airframe lists its engines: the page pairs each drawn propeller with the physics' by order) */
 for(const sd of [-1,1]){
  const cy=o(0,0,11)[1],cz=sd*9;
  body.loft([[-3.6,.05,.05],[-4.4,.8,.85],[-6,1.05,1.15],[-10.4,1.05,1.15],[-11.6,.6,.7],[-12.1,.15,.15]].map(r=>({x:o(r[0],0,0)[0],y:cy,w:r[1],h:r[2],sq:.35})),brass,14);
  for(let k=0;k<5;k++)body.box([o(-5.3-k*1.1,0,0)[0],cy,cz+sd*1.18],[.42,.95,.05],hex('#6f5a3c'));
  body.cyl([o(-7,0,0)[0],cy-.6,cz],[o(-8.6,0,0)[0],cy-2.6,cz],.22,.3,iron,10,true);
  for(const x of [-5,-10]){body.cyl([o(x,0,0)[0],cy+1,cz],[o(x,0,0)[0],ay-rAt(x)*.72,sd*rAt(x)*.69],.06,.06,iron,6,true);body.cyl([o(x,0,0)[0],cy+1,cz],[o(x+2,0,0)[0],ay-rAt(x+2),0],.05,.05,iron,6,true);}
  body.cyl([o(-8,0,0)[0],cy-1.05,cz],[o(-8,0,0)[0],cy-2.8,cz],.06,.06,iron,6,true);
  props.push({at:[o(-12.6,0,0)[0],cy,cz],R:5.43/2,B:2,col:hex('#6b4a2a'),tip:brass,funnel:[o(-8.6,0,0)[0],cy-2.7,cz]});
 }
 const wheel=(c     ,r     ,w     )=>{body.cyl([c[0],c[1],c[2]-w/2],[c[0],c[1],c[2]+w/2],r,r,iron,12,true);};
 wheel(o(20,0,14.2-.35),.35,.25);body.cyl(o(20,0,13.2),o(20,0,13.85),.06,.06,iron,6,true);
 for(const sd of [1,-1]){wheel(o(-12,sd*9,14.2-.35),.35,.25);}
 return{body,parts:[],len:120,gearH:11,cockpit:[o(26.9,0,0)[0],o(0,0,12)[1]+.75,0],wingtips:[[0,ay,R],[0,ay,-R]],kind:'airship',engines:[],nozzle:o(-60,0,0),mov,props,af};
}
AM.MODELS.spitfire=spitfire;AM.MODELS.airship=airship;

/* ---- the hands: keys and a gamepad --------------------------------------------------------------------------------- */
const keys=new Set(),FLY=new Set(['KeyW','KeyS','KeyA','KeyD','KeyQ','KeyE','KeyZ','KeyB','KeyG','KeyL','KeyT','KeyY','KeyV','KeyX','ShiftLeft','ShiftRight','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Backspace']);
let flying     =null;
addEventListener('keydown',(e     )=>{
 if(!flying||!AV.isOpen()||AV.film()!==flying.film)return;
 if(e.target&&e.target.matches&&e.target.matches('input,select,textarea'))return;
 if(!FLY.has(e.code))return;
 e.preventDefault();
 if(!e.repeat){const h=flying.F.hands;if(e.code==='KeyG')h.flap=h.flap>0?0:1;if(e.code==='KeyB')h.brake=h.brake>0?0:1;if(e.code==='KeyL'&&flying.F.craft.kind==='plane')h.gear=h.gear>0?0:1;if(e.code==='Backspace')flying.restart=true;}
 keys.add(e.code);
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>keys.clear());
const has=(c     )=>keys.has(c);
function readHands(F     ,dt     ){
 const h=F.hands,ship=F.craft.kind==='airship';
 const want=(neg     ,pos     )=>(pos?1:0)-(neg?1:0);
 /* the stick and the bar: ramped toward the key held (a tap a touch, a held key the full travel), back toward the middle
    when let go; the airship's wheels stay where they are left, as a coxswain's do */
 const ramp=(v     ,t     ,up     ,back     )=>t!==0?clamp(v+Math.sign(t-v)*Math.min(Math.abs(t-v),up*dt),-1,1):back>0?v-Math.sign(v)*Math.min(Math.abs(v),back*dt):v;
 const tp=want(has('KeyW')||has('ArrowUp'),has('KeyS')||has('ArrowDown')),tr=want(has('KeyA')||has('ArrowLeft'),has('KeyD')||has('ArrowRight'));
 const ty=ship?want(has('KeyQ')||has('KeyA')||has('ArrowLeft'),has('KeyE')||has('KeyD')||has('ArrowRight')):want(has('KeyQ'),has('KeyE'));
 h.pitch=ramp(h.pitch,tp,ship?.5:1.6,ship?0:3);
 if(!ship)h.roll=ramp(h.roll,tr,2.2,4);
 h.yaw=ramp(h.yaw,ty,ship?.5:1.6,ship?0:2.5);
 if(has('ShiftLeft')||has('ShiftRight'))h.throttle=clamp(h.throttle+.35*dt,0,1);
 if(has('KeyZ'))h.throttle=clamp(h.throttle-.35*dt,0,1);
/* (the brake lever stays where B leaves it: on or off) */
 if(!ship){if(has('KeyT'))h.trim=clamp(h.trim+.6*DEG*dt,-.17,.17);if(has('KeyY'))h.trim=clamp(h.trim-.6*DEG*dt,-.17,.17);}
 else{h.valve=has('KeyV')?1:0;h.ballast=has('KeyX')?1:0;}
 /* a gamepad on the browser's standard mapping, when one is there */
 const pads=navigator.getGamepads?navigator.getGamepads():[];const p=pads&&[...pads].find(x=>x&&x.connected);
 if(p&&p.axes.length>=2){const dz=(v     )=>Math.abs(v)<.08?0:v;
  if(dz(p.axes[1])||dz(p.axes[0])){h.pitch=dz(p.axes[1]);if(!ship)h.roll=dz(p.axes[0]);else h.yaw=dz(p.axes[0]);}
  if(p.axes.length>=3&&dz(p.axes[2])&&!ship)h.yaw=dz(p.axes[2]);
  const bt=(i     )=>p.buttons[i]?p.buttons[i].value||(p.buttons[i].pressed?1:0):0;
  h.throttle=clamp(h.throttle+(bt(7)-bt(6))*.5*dt,0,1);
  if(!ship&&bt(0)&&!F.padA)h.brake=h.brake>0?0:1;F.padA=!!bt(0);if(ship){if(bt(2))h.valve=1;if(bt(3))h.ballast=1;}}
}

/* ---- the gauges: round dials drawn on one strip --------------------------------------------------------------------- */
const css=document.createElement('style');
css.textContent=`#wingsPanel{position:fixed;left:50%;bottom:10px;transform:translateX(-50%);z-index:2147480000;display:none;pointer-events:none}
#wingsPanel canvas{display:block;max-width:calc(100vw - 20px);height:auto}
#wingsKeys{position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:2147480000;display:none;pointer-events:none;max-width:calc(100vw - 32px);
 font:600 11px/1.5 ui-monospace,monospace;color:#f3ead6;background:#1d1a16cc;border:1px solid #6b5a3a;border-radius:4px;padding:5px 10px;text-align:center}
#wingsSay{position:fixed;left:50%;top:22%;transform:translateX(-50%);z-index:2147480001;display:none;pointer-events:none;max-width:calc(100vw - 32px);
 font:600 14px/1.5 ui-monospace,monospace;color:#f3ead6;background:#1d1a16e6;border:1px solid #a8823f;border-radius:4px;padding:10px 16px;text-align:center}`;
document.head.append(css);
const panel=document.createElement('div');panel.id='wingsPanel';const cv=document.createElement('canvas');panel.append(cv);
const keyLine=document.createElement('div');keyLine.id='wingsKeys';const sayBox=document.createElement('div');sayBox.id='wingsSay';
const mount=()=>{if(!panel.isConnected)document.body.append(panel,keyLine,sayBox);};
/* (Same keys 7.295) a line of keys as caps (keys.ts), or its plain words where keys.ts is not loaded */
const keysHtml=(t        )=>(root       ).CinderKeys?(root       ).CinderKeys.html(t):t.replace(/[{}~]/g,'').replace(/[&<>]/g,(c        )=>({'&':'&amp;','<':'&lt;','>':'&gt;'}       )[c]);
let sayUntil=0;function say(t     ,ms     ){mount();sayBox.textContent=t;sayBox.style.display='block';sayUntil=performance.now()+(ms||5000);}
function dial(g     ,x     ,y     ,r     ,o     ){
 const brass=o.brass;
 g.save();g.translate(x,y);
 g.fillStyle=brass?'#b08d57':'#2b2b2b';g.beginPath();g.arc(0,0,r+4,0,TAU);g.fill();
 g.fillStyle=brass?'#efe5cc':'#121212';g.beginPath();g.arc(0,0,r,0,TAU);g.fill();
 const ink=brass?'#3b2a16':'#f2f2ea';g.strokeStyle=ink;g.fillStyle=ink;
 const a0=o.a0??(-225*DEG),a1=o.a1??(45*DEG),ang=(v     )=>a0+(a1-a0)*clamp((v-o.lo)/(o.hi-o.lo),0,1);
 const n=o.ticks||10;for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;g.lineWidth=i%(o.major||2)===0?2:1;const r0=i%(o.major||2)===0?r*.78:r*.86;g.beginPath();g.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);g.lineTo(Math.cos(a)*r*.95,Math.sin(a)*r*.95);g.stroke();}
 if(o.zones)for(const z of o.zones){g.strokeStyle=z.c;g.lineWidth=4;g.beginPath();g.arc(0,0,r*.9,ang(z.from),ang(z.to));g.stroke();}
 g.textAlign='center';g.font='600 '+Math.round(r*.2)+'px ui-monospace,monospace';g.fillStyle=ink;g.fillText(o.label,0,-r*.32);
 g.font='700 '+Math.round(r*.24)+'px ui-monospace,monospace';g.fillText(o.text,0,r*.55);
 const needles=Array.isArray(o.v)?o.v:[o.v];
 needles.forEach((v     ,i     )=>{const a=ang(v);g.strokeStyle=i?(brass?'#8a2a1a':'#f0a030'):(brass?'#1b120a':'#ffffff');g.lineWidth=i?2:3;g.beginPath();g.moveTo(-Math.cos(a)*r*.12,-Math.sin(a)*r*.12);g.lineTo(Math.cos(a)*r*.82,Math.sin(a)*r*.82);g.stroke();});
 g.fillStyle=brass?'#6d5326':'#555';g.beginPath();g.arc(0,0,r*.08,0,TAU);g.fill();
 g.restore();
}
function horizon(g     ,x     ,y     ,r     ,pitch     ,bank     ){
 g.save();g.translate(x,y);g.fillStyle='#2b2b2b';g.beginPath();g.arc(0,0,r+4,0,TAU);g.fill();
 g.beginPath();g.arc(0,0,r,0,TAU);g.clip();g.rotate(-bank*DEG);const off=clamp(pitch,-40,40)*r/40;
 g.fillStyle='#3d6f9c';g.fillRect(-2*r,-2*r+off,4*r,2*r);g.fillStyle='#6b4d2b';g.fillRect(-2*r,off,4*r,2*r);
 g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(-2*r,off);g.lineTo(2*r,off);g.stroke();
 g.lineWidth=1;for(const p of [-20,-10,10,20]){const yy=off-p*r/40;g.beginPath();g.moveTo(-r*.25,yy);g.lineTo(r*.25,yy);g.stroke();}
 g.restore();g.save();g.translate(x,y);g.strokeStyle='#f0c020';g.lineWidth=3;g.beginPath();g.moveTo(-r*.55,0);g.lineTo(-r*.15,0);g.lineTo(-r*.08,r*.1);g.moveTo(r*.55,0);g.lineTo(r*.15,0);g.lineTo(r*.08,r*.1);g.stroke();
 g.fillStyle='#f2f2ea';g.font='600 '+Math.round(r*.2)+'px ui-monospace,monospace';g.textAlign='center';g.fillText('ATTITUDE',0,-r*.62);g.restore();
}
function drawPanel(F     ,G     ){
 mount();const ship=F.craft.kind==='airship',r=46,n=ship?9:8,w=n*(2*r+18)+20,hgt=2*r+44,dpr=Math.min(2,devicePixelRatio||1);
 if(cv.width!==w*dpr){cv.width=w*dpr;cv.height=hgt*dpr;cv.style.width=w+'px';}
 const g     =cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,hgt);
 g.fillStyle=ship?'#3a2a18e8':'#1b1d1ee8';g.strokeStyle=ship?'#a8823f':'#555';g.lineWidth=2;g.beginPath();g.roundRect?g.roundRect(1,1,w-2,hgt-2,8):g.rect(1,1,w-2,hgt-2);g.fill();g.stroke();
 const X=(i     )=>20+r+i*(2*r+18),Y=r+12,b=!!ship,kmh=G.ias*3.6;
 if(!ship){
  dial(g,X(0),Y,r,{label:'AIRSPEED',text:kmh.toFixed(0)+' km/h',v:kmh,lo:0,hi:700,ticks:14,zones:[{from:150,to:190,c:'#c9a227'}]});
  horizon(g,X(1),Y,r,G.pitch,G.bank);
  dial(g,X(2),Y,r,{label:'HEIGHT',text:G.alt.toFixed(0)+' m',v:[(G.alt%1000)/1000*10,G.alt/1000],lo:0,hi:10,ticks:10,a0:-90*DEG,a1:270*DEG,major:1});
  dial(g,X(3),Y,r,{label:'CLIMB',text:(G.vs>=0?'+':'')+G.vs.toFixed(1)+' m/s',v:G.vs,lo:-30,hi:30,ticks:12,a0:-180*DEG,a1:0});
  dial(g,X(4),Y,r,{label:'HEADING',text:G.hdg.toFixed(0).padStart(3,'0'),v:G.hdg,lo:0,hi:360,ticks:12,a0:-90*DEG,a1:270*DEG,major:3});
  const e=G.engines[0]||{rpm:0,beta:0};
  dial(g,X(5),Y,r,{label:'RPM',text:e.rpm.toFixed(0),v:e.rpm,lo:0,hi:3600,ticks:12,major:2,zones:[{from:3000,to:3600,c:'#b03a2e'}]});
  dial(g,X(6),Y,r,{label:'THROTTLE',text:(G.throttle*100).toFixed(0)+'%  β'+e.beta.toFixed(0)+'°',v:G.throttle*100,lo:0,hi:100,ticks:10});
  dial(g,X(7),Y,r,{label:'G  AoA',text:G.g.toFixed(1)+'g '+(G.tas<5?'-':G.aoa.toFixed(0)+'°'),v:G.g,lo:-2,hi:8,ticks:10,zones:[{from:6,to:8,c:'#b03a2e'}]});
  g.fillStyle='#e6e6dc';g.font='600 11px ui-monospace,monospace';g.textAlign='left';
  g.fillText('GEAR '+(G.gear>.95?'DOWN':G.gear<.05?'UP':'MOVING')+'   FLAPS '+(G.flap>0?'DOWN':'UP')+'   BRAKES '+(G.brake>0?'ON':'off')+'   TRIM '+(G.trim>=0?'+':'')+G.trim.toFixed(1)+'°   '+(G.onGround?'ON THE GROUND':'FLYING')+'   GROUND '+G.agl.toFixed(0)+' m',20,hgt-10);
 }else{
  const bo=G.boilers,en=G.engines,light=G.net;
  dial(g,X(0),Y,r,{brass:b,label:'HEIGHT',text:G.alt.toFixed(0)+' m',v:G.alt,lo:0,hi:2000,ticks:10});
  dial(g,X(1),Y,r,{brass:b,label:'CLIMB',text:(G.vs>=0?'+':'')+G.vs.toFixed(2)+' m/s',v:G.vs,lo:-5,hi:5,ticks:10,a0:-180*DEG,a1:0});
  dial(g,X(2),Y,r,{brass:b,label:'AIR SPEED',text:(G.ias*3.6).toFixed(0)+' km/h',v:G.ias*3.6,lo:0,hi:120,ticks:12});
  dial(g,X(3),Y,r,{brass:b,label:'HEADING',text:G.hdg.toFixed(0).padStart(3,'0'),v:G.hdg,lo:0,hi:360,ticks:12,a0:-90*DEG,a1:270*DEG,major:3});
  dial(g,X(4),Y,r,{brass:b,label:'GAS FULL',text:(G.full*100).toFixed(1)+'%',v:G.full*100,lo:80,hi:100,ticks:10,zones:[{from:99,to:100,c:'#8a2a1a'}]});
  dial(g,X(5),Y,r,{brass:b,label:light>=0?'LIGHT':'HEAVY',text:(light>=0?'+':'')+light.toFixed(0)+' kg',v:light,lo:-1500,hi:1500,ticks:12,a0:-180*DEG,a1:0});
  dial(g,X(6),Y,r,{brass:b,label:'BALLAST',text:(G.ballast||0).toFixed(0)+' kg',v:G.ballast||0,lo:0,hi:3000,ticks:10});
  dial(g,X(7),Y,r,{brass:b,label:'BOILERS',text:bo.map((x     )=>x.psi.toFixed(0)).join(' / ')+' psi',v:bo.map((x     )=>x.psi),lo:0,hi:400,ticks:8,zones:[{from:320,to:400,c:'#8a2a1a'}]});
  dial(g,X(8),Y,r,{brass:b,label:'ENGINES',text:en.map((x     )=>x.rpm.toFixed(0)).join(' / ')+' rpm',v:en.map((x     )=>x.rpm),lo:0,hi:600,ticks:12});
  g.fillStyle='#f0e4c6';g.font='600 11px ui-monospace,monospace';g.textAlign='left';
  g.fillText('PRESSURE HEIGHT '+(isFinite(G.pressureHeight)?G.pressureHeight.toFixed(0)+' m':'-')+'   REGULATORS '+(G.throttle*100).toFixed(0)+'%   WATER '+bo.map((x     )=>x.water.toFixed(0)).join('/')+' kg   NAPHTHA '+bo.map((x     )=>x.fuel.toFixed(0)).join('/')+' kg   GROUND '+G.agl.toFixed(0)+' m'+(G.onGround?'   ON ITS WHEELS':''),20,hgt-10);
 }
}

/* ---- the act the air viewer runs: the aircraft in his hands ---------------------------------------------------------- */
function groundFn(S     ){
 const T=S.terrain,R=T.R-100;
 return(e     ,n     )=>{const x=e,z=-n;if(Math.abs(x)<R&&Math.abs(z)<R)return S.groundAt(x,z);const p=T.toMap(x,z),s=AV.sampleLand(S.land,p.x,p.y);return s.h-T.h0+(s.c===1?11:0)-(s.c===4?3:0);};
}
function begin(F     ,S     ){
 const key=F.src.demo.fly,ship=FL.CRAFT[key].kind==='airship';
 const at=ship?{e:-350,n:-110,psi:Math.PI/2}:{e:-786,n:0,psi:Math.PI/2};
 F.fly=FL.start(key,Object.assign({ground:groundFn(S),datum:0},at));
 F.propAng=[0,0,0,0];F.crashShown=false;
 S.world='base';S.star.gear=1;S.star.canopy=0;S.star.pilotIn=!ship;
 if(!S.far)S.far=AV.terrainRing(S.land,S.frame,7000,64000,2000);
 S.drawExtra=drawExtra;
 for(const f of S.people)if(Math.hypot(f.p[0]-at.e,f.p[2]+at.n)<60)f.visible=false;
 pose(F,S);
 keyLine.innerHTML=keysHtml(ship?'{W S} elevators · {A D} (or {Q E}) rudders · {SHIFT Z} regulators · {V} valve gas · {X} drop ballast · {C} camera · {SPACE} pause · {BACKSPACE} again · {ESC} out'
  :'{W S} stick fore and aft · {A D} stick left, right · {Q E} rudder · {SHIFT Z} throttle · {B} brake lever on/off (with rudder: that side) · {G} flaps · {L} gear · {T Y} trim · {C} camera · {SPACE} pause · {BACKSPACE} again · {ESC} out');
 say(ship?'The ship is weighed off 50 kg heavy on its wheels. Let go some ballast (X) and she rises; the regulators (SHIFT) drive her.'
  :'Engine idling, brakes on. Let the brakes off (B), open the throttle slowly (SHIFT), hold her straight with rudder and a touch of brake, stick forward to raise the tail.',8000);
}
function pose(F     ,S     ){
 const b=F.fly.b,E=W.eulerOf(b),a=S.star;
 a.p=[b.e,-b.d,-b.n];a.yaw=Math.PI/2-E.psi;a.pitch=E.theta;a.roll=E.phi;a.vel=[b.ve,-b.vd,-b.vn];
}
function run(F     ,S     ,t     ,dt     ){
 const fl=F.fly;
 if(flying&&flying.restart){flying.restart=false;S.star.smoke=0;S.star.fire=0;sayBox.style.display='none';begin(F,S);return;}
 readHands(fl,dt);
 FL.advance(fl,dt);
 pose(F,S);
 const b=fl.b;let i=0;
 for(const P of b.af.parts)for(const e of P.fx)if(e.def.name==='propeller'){F.propAng[i]=(F.propAng[i]+Math.max(0,b.s[e.off])*e.fig.gear*dt*e.fig.hand)%TAU;i++;}
 /* smoke from the airship's funnels while its fires burn, the exhaust off the Merlin's stubs */
 const md=S.star.model,M=AV.aircraftMatrix(S.star);
 /* (from the seat the canopy is round the eye, not in front of it: left out of the picture there) */
 if(md.canopyPart){md.parts.length=0;if(F.rig.mode!=='cockpit')md.parts.push(md.canopyPart);}
 if(md.kind==='airship'){for(const p of md.props){if(Math.random()<.25+.6*fl.hands.throttle){const w=m4.point(M,p.funnel);F.fx.emit({p:w,v:v3.add(v3.mul(S.star.vel,.9),[(Math.random()-.5)*.6,-.4,(Math.random()-.5)*.6]),life:5,size:1.2,grow:2.5,col:[.18,.17,.16,.35],drag:.4,kind:0});}}}
 else if(fl.hands.throttle>.05&&Math.random()<.5){const w=m4.point(M,[md.af?toM(md.af,2.4,0,-.25)[0]:2,.22,.5*(Math.random()<.5?1:-1)]);F.fx.emit({p:w,v:v3.add(v3.mul(S.star.vel,.95),[0,.3,0]),life:.6,size:.25,grow:2,col:[.35,.36,.4,.08*fl.hands.throttle],drag:2,kind:0});}
 const G=FL.gauges(fl);drawPanel(fl,G);
 if(fl.crashed&&!F.crashShown){F.crashShown=true;S.star.smoke=1;S.star.fire=fl.craft.kind==='airship'?1:.6;
  /* (not the film's end: the viewer stops an ended film's act, and BACKSPACE must still reach it) */
  say('DOWN: '+fl.crashed+'. BACKSPACE to fly again, ESC to leave.',600000);}
}
function drawExtra(F     ,S     ,D     ){
 const a=S.star,md=a.model,b=F.fly&&F.fly.b;
 if(S.far)D.opaque.push({mesh:S.far,m:m4.ident(),mat:4,spec:.02});
 if(!b||!md.mov)return;
 drawParts(D,a,b,F.propAng);
}
function propOff(b     ,k     ){let i=0;for(const P of b.af.parts)for(const e of P.fx)if(e.def.name==='propeller'){if(i===k)return e.off;i++;}return 0;}
SC.acts.flown={state:'flown',label:'IN YOUR HANDS',sub:'',dur:1e9,hold:true,interruptible:false,
 enter(F     ,S     ){begin(F,S);},run,until(){return false;},shots:null};
const plan0=SC.plan;
SC.plan=function(F     ,state     ,first     ){if(F.src&&F.src.demo&&F.src.demo.fly)return['flown'];return plan0.apply(this,arguments);};
const desc0=SC.describe;
SC.describe=function(F     ){
 if(F.src&&F.src.demo&&F.src.demo.fly&&F.fly){const C=F.fly.craft;return{title:C.name.toUpperCase(),sub:C.about,act:'IN YOUR HANDS',actSub:F.fly.crashed?'down':''};}
 return desc0?desc0.apply(this,arguments):{title:'',sub:'',act:''};
};
/* the panel shows only while a flight is on screen */
setInterval(()=>{const on     =!!((flying&&AV.isOpen()&&AV.film()===flying.film)||(fighting&&AV.isOpen()&&AV.film()&&AV.film().fight));
 /* (no aircraft's gauges while a man out of one is followed) */
 const man     =!!(fighting&&AV.isOpen()&&AV.film()&&AV.film().fm!=null);panel.style.display=on&&!man?'block':'none';keyLine.style.display=on?'block':'none';
 if(!on&&flying&&!AV.isOpen())flying=null;if(sayBox.style.display==='block'&&performance.now()>sayUntil)sayBox.style.display='none';},250);

/* ---- the public face ------------------------------------------------------------------------------------------------- */
function open(key     ){
 /* (any craft CinderWingsFly knows and CinderAirModels can draw under the same key: the airships' own session adds its
    ships so) */
 if(!FL.CRAFT[key]||!AM.MODELS[key])key='spitfire';
 const C=FL.CRAFT[key];
 const film=AV.demo({fly:key,model:key,type:'fighter',team:0,name:C.name,base:'airfield',baseName:'the airfield',minutes:9.5*60,weather:'CLEAR'},{mode:'full',camera:'chase',sound:false});
 if(!film)return null;
 flying={film,F:film.fly,restart:false};
 Object.defineProperty(flying,'F',{get:()=>film.fly});
 return film;
}

/* ---- (C5) fights: CinderAirFight's aircraft and men in the air viewer's country ---------------------------------------

   A fight is CinderAirFight's world stepped in whole steps of 1/60 s on the film's clock, drawn as it stands: the
   aircraft followed is the camera's star, the rest are the scene's other aircraft (each with its surfaces where its
   controls have them and its propellers turning), the men are its people. Only tracers are seen in the air (a ball round
   is not), as streaks from where each was to where it is, at least a pixel wide at any range; a strike flashes where it
   went in, a shell's burst flames and smokes; an engine losing its coolant trails white, a seized one black; a fuel fire
   flames from its tank; a burning gas cell flames from the hull over it, dying down as its gas goes; a wreck lies where
   it fell and smokes; a man struck lies down. Effects are given out by the second, not by the frame. N follows the next
   aircraft; in a fight with fighters, F (or P) takes the one followed into your hands (one at a time, a live one) or gives it
   back, and ENTER fires its guns. Presentation and the player's hands only: the fight is the fight's. */
const AF=root.CinderAirFight;
AM.MODELS.spitfire9c=spitfire;AM.MODELS.airshipArmed=airship;
const SP=(id     ,side     ,skill     ,e     ,n     ,psi     ,h     ,V      )=>({id,key:'spitfire9c',side,skill,e,n,psi,h,V:V||95,throttle:0.9});
const SH=(id     ,side     ,skill     ,e     ,n     ,psi     ,h     ,V      )=>({id,key:'airshipArmed',side,skill,e,n,psi,h,V:V||20,throttle:1});
const FIGHTS     ={
 dogfight:{name:'Fighter against fighter',about:'Two armed Spitfire stand-ins meet head on at 1,500 m: Red, one of the best; Blue, untrained. Their guns, their rounds, their wounds are all the physics\'.',
  units:[SP('Red',0,3,-1300,-300,Math.PI/2,1500),SP('Blue',1,0,1300,300,-Math.PI/2,1600)]},
 fighters:{name:'Fighters against an airship',about:'Two seasoned Spitfire stand-ins close on an armed steam airship at 900 m; her gunners lay their Maxims on them.',
  units:[SP('Red 1',0,2,-3000,-700,Math.PI/2,1100),SP('Red 2',0,2,-3000,700,Math.PI/2,1150),SH('The ship',1,1,0,0,0,900)],follow:2},
 ships:{name:'Airship against airship',about:'Two armed steam airships close at 600 m. Each coxswain brings her broadside on; each gunner leads the other ship.',
  units:[SH('North',0,1,-300,900,Math.PI,600),SH('South',1,1,300,-900,0,620)]},
 down:{name:'Down over their line',about:'Seven in the evening, 6 July, the war\'s second year: a seasoned Blue pilot\'s Spitfire stand-in on fire at 600 m over Red\'s posts, a kilometre and more short of his own section, over hedged farmland in high summer. He gets out; where he comes down, how he uses the ground and the coming dark, and who reaches him first are theirs.',
  country:{seed:7,e0:-2400,n0:-1600,e1:1800,n1:1600,cell:180,month:7},sky:{lat:50,lon:24,at:[2027,7,6,19,0],zone:2},
  units:[Object.assign(SP('Blue',1,2,700,60,-Math.PI/2,600,95),{afire:1})],
  men:[0,1,2,3,4,5].map(i=>({id:'Red rifleman '+(i+1),kit:'rifle',side:0,skill:1,e:-640+14*i,n:150+6*(i%2)})).concat([0,1].map(i=>({id:'Red gunner '+(i+1),kit:'mg',side:0,skill:1,e:10+12*i,n:-330})),
   [0,1,2,3,4,5].map(i=>({id:'Blue rifleman '+(i+1),kit:'rifle',side:1,skill:1,e:-1350+12*i,n:-20+8*(i%2)}))),follow:0},
 men:{name:'Men against an airship',about:'An armed steam airship comes over a post at 450 m and climbs away on her ballast as six riflemen and two machine gunners fire up at her; her gunners answer.',
  units:[SH('The ship',1,1,0,-1600,0,450,22)],
  men:[0,1,2,3,4,5].map(i=>({kit:'rifle',side:0,skill:1,e:-40+15*i,n:0})).concat([{kit:'mg',side:0,skill:1,e:-12,n:18},{kit:'mg',side:0,skill:1,e:25,n:-16}]),follow:0},
};
/* ---- the country under a fight (airground.ts), drawn ------------------------------------------------------------ */
/* Its ground every 12 m, each field's crop standing at its height in its colour (a man lying in standing wheat is under
   it, as the eye's sums say he is); its woods as a ceiling of leaves from about 7 m to 16 or 20 m, over trunks, with
   undergrowth walling their edges and trees along them (from outside a man in a wood is lost; under the leaves the eye
   goes along between the trunks); its hedges as strips 2.7 m high with their gates open, and a tree in one now and then; and round it to
   7 km the country's own folds blending into the range's land from 2.5 to 4.5 km beyond its box, where the far ring
   takes over. Built once for a country and kept. */
const CROPCOL     ={wheat:[.66,.58,.3],pasture:[.3,.42,.19],maize:[.2,.36,.12],roots:[.3,.38,.18],plough:[.4,.31,.22],wood:[.17,.14,.09]};
let COUNTRY     =null;
const quadTo=(m     ,a     ,b     ,c     ,d     ,col     ,want     )=>{if(v3.dot(v3.cross(v3.sub(b,a),v3.sub(c,a)),want)<0)m.quad(a,d,c,b,col);else m.quad(a,b,c,d,col);};
function countryMeshes(C     ,S     ){
 const key=C.seed+'/'+C.month+'/'+C.e0+'/'+C.n0+'/'+C.ni+'/'+C.nj;if(COUNTRY&&COUNTRY.key===key)return COUNTRY;
 const AGm=root.CinderAirGround,e0=C.e0,n0=C.n0,e1=C.e0+C.ni*C.cell,n1=C.n0+C.nj*C.cell,STEP=12;
 const lump=(e     ,n     ,s     )=>AGm.vnoise(e/9,n/9,s);
 const raise=(e     ,n     )=>{const c=C.coverAt(e,n);return c.wood?0:c.h;};
 const T=S.terrain,dbox=(e     ,n     )=>Math.hypot(Math.max(0,e0-e,e-e1),Math.max(0,n0-n,n-n1));
 const far=(e     ,n     )=>{const k=clamp((dbox(e,n)-2500)/2000,0,1),s=k*k*(3-2*k);return C.heightAt(e,n)*(1-s)+(T&&T.heightAt?T.heightAt(e,-n):0)*s;};
 const inBox=(e     ,n     )=>e>=e0&&e<=e1&&n>=n0&&n<=n1;
 const surf=(e     ,n     )=>inBox(e,n)?C.heightAt(e,n)+raise(e,n):far(e,n);
 const colAt=(e     ,n     )=>{const c=C.coverAt(e,n),k=CROPCOL[c.kind]||CROPCOL.pasture,v=.85+.3*AGm.vnoise(e/40,n/40,C.seed+43);return[k[0]*v,k[1]*v,k[2]*v,1];};
 /* a grid of heights from E0, N0 at `st` metres, ni by nj, its vertices into mesh m; its quads where keep(i, j) says */
 const grid=(m     ,E0     ,N0     ,st     ,ni     ,nj     ,hAt     ,cAt     ,keep      )=>{const H=new Float32Array((ni+1)*(nj+1)),base=m.p.length/3;
  for(let j=0;j<=nj;j++)for(let i=0;i<=ni;i++)H[j*(ni+1)+i]=hAt(E0+i*st,N0+j*st);
  for(let j=0;j<=nj;j++)for(let i=0;i<=ni;i++){const k=j*(ni+1)+i,hx=H[j*(ni+1)+Math.min(ni,i+1)]-H[j*(ni+1)+Math.max(0,i-1)],hz=H[Math.min(nj,j+1)*(ni+1)+i]-H[Math.max(0,j-1)*(ni+1)+i],e=E0+i*st,n=N0+j*st;
   m.vert([e,H[k],-n],v3.norm([-hx,2*st,hz]),cAt(e,n),[e,-n]);}
  for(let j=0;j<nj;j++)for(let i=0;i<ni;i++){if(keep&&!keep(i,j))continue;const a=base+j*(ni+1)+i,b=a+1,c=a+ni+1,d=c+1;m.i.push(a,b,c,b,d,c);}};
 const ground=new Mesh();
 grid(ground,e0,n0,STEP,Math.round((e1-e0)/STEP),Math.round((n1-n0)/STEP),surf,colAt);
 /* (the ring to 7 km: quads wholly inside the box left out, those across its edge tucked 2 m under the fine ground) */
 const ring=new Mesh(),R=7000,RS=70,nr=Math.round(2*R/RS);
 grid(ring,-R,-R,RS,nr,nr,(e     ,n     )=>far(e,n)-(inBox(e,n)?2:0),(e     ,n     )=>{const v=.8+.35*AGm.vnoise(e/700,n/700,C.seed+45),f=AGm.vnoise(e/350,n/350,C.seed+46);const k=f>.62?CROPCOL.wheat:f<.3?[.1,.17,.08]:CROPCOL.pasture;return[k[0]*v,k[1]*v,k[2]*v,1];},
  (i     ,j     )=>{const ea=-R+i*RS,na=-R+j*RS;return!(ea>=e0&&ea+RS<=e1&&na>=n0&&na+RS<=n1);});
 /* the hedges, and a tree in them now and then; the woods' edges */
 const hedges=new Mesh(),trees=new Mesh(),HC=[[.12,.22,.08],[.15,.25,.1],[.1,.19,.07]],r=(k     ,s     )=>AGm.hash(k,s,C.seed+49);
 const tree=(e     ,n     ,hh     ,rad     ,g     )=>{const y=C.heightAt(e,n);trees.cyl([e,y-.3,-n],[e,y+hh*.35,-n],.3,.22,[.25,.2,.15,1],5);trees.cyl([e,y+hh*.22,-n],[e,y+hh,-n],rad,.2,[.11*g,.2*g,.09*g,1],7,true);};
 C.edges.forEach((E     ,id     )=>{
  const ax=C.V[E.a*2],ay=C.V[E.a*2+1],bx=C.V[E.b*2],by=C.V[E.b*2+1],L=E.len,ux=(bx-ax)/L,uy=(by-ay)/L,pe=-uy*.55,pn=ux*.55;
  const w1=!!(E.f1&&E.f1.wood),w2=!!(E.f2&&E.f2.wood);
  /* (a wood's edge: a row of trees just outside its canopy) */
  if(w1!==w2){const wf=w1?E.f1:E.f2,oe=(ax+bx)/2-wf.ce,on=(ay+by)/2-wf.cn,ol=Math.hypot(oe,on)||1;for(let s=4;s<L-2;s+=11)tree(ax+ux*s+oe/ol*4,ay+uy*s+on/ol*4,13+6*r(id,s),2.6+1.4*r(id+7,s),.8+.4*r(id+9,s));}
  if(!E.hedge)return;
  const g0=E.gate-2/L,g1=E.gate+2/L;
  for(const [s0,s1] of [[0,g0],[g1,1]]){if(s1<=s0)continue;const N=Math.max(1,Math.ceil((s1-s0)*L/6));let prev=null;
   for(let k=0;k<=N;k++){const s=s0+(s1-s0)*k/N,e=ax+(bx-ax)*s,n=ay+(by-ay)*s,g=C.heightAt(e,n),top=g+C.HEDGE.h+.4*(lump(e,n,C.seed+47)-.5),col=HC[(k+id)%3];
    const cur={l:[e+pe,g-.3,-(n+pn)],r:[e-pe,g-.3,-(n-pn)],tl:[e+pe*.7,top,-(n+pn*.7)],tr:[e-pe*.7,top,-(n-pn*.7)]};
    if(prev){const side=[pe,0,-pn];quadTo(hedges,prev.l,cur.l,cur.tl,prev.tl,col,side);quadTo(hedges,prev.r,cur.r,cur.tr,prev.tr,col,v3.mul(side,-1));quadTo(hedges,prev.tl,cur.tl,cur.tr,prev.tr,col,[0,1,0]);}
    prev=cur;
    if(k&&r(id*31+k,1)<.05)tree(e,n,10+8*r(id,k),2.4+1.6*r(id+3,k),.8+.4*r(id+5,k));}}
 });
 /* the woods: a ceiling of leaves over every 12 m square any corner of which is in a wood (so the crowns overhang the
    edge a little), its top 15 to 20 m up and its underside 6.5 to 8; trunks every 16 m or so; and the undergrowth along a
    wood's edge, a wall from the ground to the leaves */
 const canopy=new Mesh(),trunks=new Mesh(),inWood=(e     ,n     )=>{const f=C.fieldAt(e,n);return!!(f&&f.wood);},nwi=Math.round((e1-e0)/STEP),nwj=Math.round((n1-n0)/STEP);
 const W=new Uint8Array((nwi+1)*(nwj+1));for(let j=0;j<=nwj;j++)for(let i=0;i<=nwi;i++)W[j*(nwi+1)+i]=inWood(e0+i*STEP,n0+j*STEP)?1:0;
 const topAt=(e     ,n     )=>C.heightAt(e,n)+15+3*AGm.vnoise(e/26,n/26,C.seed+41)+2*lump(e,n,C.seed+42),botAt=(e     ,n     )=>C.heightAt(e,n)+6.5+1.5*lump(e*1.7,n*1.7,C.seed+44);
 for(let j=0;j<nwj;j++)for(let i=0;i<nwi;i++){
  const k=j*(nwi+1)+i;if(!(W[k]|W[k+1]|W[k+nwi+1]|W[k+nwi+2]))continue;
  const P=(di     ,dj     ,f     )=>{const e=e0+(i+di)*STEP,n=n0+(j+dj)*STEP;return[e,f(e,n),-n];},g=.7+.5*lump(e0+i*STEP,n0+j*STEP,C.seed+48),gt=[.1*g,.2*g,.08*g],gb=[.05*g,.09*g,.04*g];
  quadTo(canopy,P(0,0,topAt),P(1,0,topAt),P(1,1,topAt),P(0,1,topAt),gt,[0,1,0]);
  quadTo(canopy,P(0,0,botAt),P(1,0,botAt),P(1,1,botAt),P(0,1,botAt),gb,[0,-1,0]);
  if(W[k]&&r(k,7)<.55){const e=e0+(i+.2+.6*r(k,8))*STEP,n=n0+(j+.2+.6*r(k,9))*STEP,y=C.heightAt(e,n);trunks.cyl([e,y-.3,-n],[e,botAt(e,n)+1,-n],.28,.2,[.24,.2,.15,1],4);}
 }
 C.edges.forEach((E     ,id     )=>{
  const w1=!!(E.f1&&E.f1.wood),w2=!!(E.f2&&E.f2.wood);if(w1===w2)return;
  const ax=C.V[E.a*2],ay=C.V[E.a*2+1],bx=C.V[E.b*2],by=C.V[E.b*2+1],L=E.len,wf=w1?E.f1:E.f2,face=v3.norm([(ax+bx)/2-wf.ce,0,-((ay+by)/2-wf.cn)]);
  const N=Math.max(1,Math.ceil(L/6));let prev=null;
  for(let k=0;k<=N;k++){const s2=k/N,e=ax+(bx-ax)*s2,n=ay+(by-ay)*s2,g=C.heightAt(e,n),cur=[[e,g-.3,-n],[e,botAt(e,n)+1.5,-n],[e,g+1.6+.8*lump(e,n,C.seed+50),-n]];
   if(prev){const gg=.75+.4*r(id,k);quadTo(canopy,prev[0],cur[0],cur[2],prev[2],[.08*gg,.15*gg,.06*gg],face);quadTo(canopy,prev[2],cur[2],cur[1],prev[1],[.06*gg,.12*gg,.05*gg],face);}
   prev=cur;}
 });
 COUNTRY={key,ground,ring,hedges,trees,canopy,trunks,surf,draw(D     ){D.opaque.push({mesh:canopy,m:m4.ident(),spec:.04});D.opaque.push({mesh:trunks,m:m4.ident(),spec:.04});D.opaque.push({mesh:ground,m:m4.ident(),mat:4,spec:.04});D.opaque.push({mesh:ring,m:m4.ident(),mat:4,spec:.02});D.opaque.push({mesh:hedges,m:m4.ident(),spec:.05});D.opaque.push({mesh:trees,m:m4.ident(),spec:.05});}};
 return COUNTRY;
}
let fighting     =null;
const DTF=FL.DT;
const vpose=(v     ,b     ,still     )=>{const E=W.eulerOf(b);v.p=[b.e,-b.d,-b.n];v.yaw=Math.PI/2-E.psi;v.pitch=E.theta;v.roll=E.phi;v.vel=still?[0,0,0]:[b.ve,-b.vd,-b.vn];};
/* a point in an airframe's reference axes, in the world, by an aircraft's matrix */
const worldAt=(M     ,af     ,x     ,y     ,z     )=>m4.point(M,toM(af,x,y,z));
/* each tenth of a second's worth of an effect, at any frame rate: the chance in this frame of one given out at `perS` a second */
const per=(perS     ,dt     )=>Math.random()<perS*dt;
/* the hull's radius at x over its profile (the shape the rounds strike) */
function hullR(af     ,x     ){const H=W.shapesOf(af).find((s     )=>s.sh===2&&s.kind===0);if(!H)return 8;const P=H.prof;
 if(x>=P.xw){const u=(x-P.xw)/(P.xn-P.xw);return P.a*Math.sqrt(Math.max(0,1-u*u));}return P.a*(1-(1-P.k)*(P.xw-x)/(P.xw-P.xt));}
function fightBegin(F     ,S     ){
 const sc=FIGHTS[F.src.demo.fight],g=groundFn(S);
 /* (a fight with a country of its own is fought over it, not the airfield, under its own place's sky) */
 const AGr=root.CinderAirGround,ATm=root.CinderAtlasTime,C=sc.country&&AGr?AGr.make(sc.country):null,Y=sc.sky;
 const sky=Y&&ATm?{lat:Y.lat,lon:Y.lon,t0:ATm.t(Y.at[0],Y.at[1],Y.at[2],Y.at[3],Y.at[4],Y.zone),cloud:Y.cloud}:null;
 F.sky0=Y?Y.at[3]*60+Y.at[4]:null;F.sunDir=null;F.moonK=undefined;
 if(C){S.country=countryMeshes(C,S);S.groundAt=(x     ,z     )=>S.country.surf(x,-z);for(const p of S.people)p.visible=false;S.extras.length=0;}
 F.fight=AF.make({ground:C?undefined:g,country:C,sky,datum:0,units:sc.units.map((u     )=>Object.assign({},u)),men:(sc.men||[]).map((m     )=>Object.assign({},m))});
 F.fu=sc.follow||0;F.facc=0;F.hit0=0;F.log0=0;F.fired={};F.crashShown=false;F.held=null;F.am=[];F.fm=null;F.warp=1;
 S.world='base';S.star.gear=0;S.star.canopy=0;S.star.pilotIn=true;
 if(!S.far)S.far=AV.terrainRing(S.land,S.frame,7000,64000,2000);
 F.views=F.fight.units.map((u     )=>{const v=AV.aircraft(u.F.craft.key,u.side);v.gear=0;v.lights.nav=false;v.propAng=[0,0,0,0];S.extras.push(v);return v;});
 S.star.propAng=[0,0,0,0];
 F.men=F.fight.men.map((m     )=>{const pp=AV.person(m.side?'#6a3a2a':'#55603a');pp.p=[m.e,-m.d-1.6,-m.n];pp.yaw=0;pp.was=[m.n,m.e];S.people.push(pp);return pp;});
 S.drawExtra=fightDraw;
 fighting={film:F.film||null,F:null,restart:false};
 Object.defineProperty(fighting,'F',{get:()=>F.fight.units[F.fu].F});
 const planes=F.fight.units.some((u     )=>u.kind==='plane');
 keyLine.innerHTML=keysHtml('{N} follow the next aircraft · {M} the men out of them'+(planes?' · {F} take the fighter followed into your hands, or give it back · {ENTER} fire its guns · {B} get out · {W S A D Q E SHIFT Z} fly it':'')+' · {T} time ×1 ×4 ×16 · {C} camera · {SPACE} pause · {BACKSPACE} again · {ESC} out');
 say(sc.about,9000);
 followSet(F,S);
}
/* (a fight moved on unseen to a moment, for the films: what happened meanwhile is not flashed or said again) */
function fightSkip(F     ,secs     ){const f=F.fight;for(let k=0;k<Math.round(secs/DTF);k++)AF.step(f);F.hit0=f.hits.length;F.log0=f.log.length;for(const u of f.units)for(const P of u.F.b.af.parts)for(const e of P.fx)if(e.def.name==='gun')F.fired[u.id+P.id]=u.F.b.s[e.off+2];for(const m of f.men)F.fired['man'+m.id]=m.fired;
 const S=F.scene;f.units.forEach((u     ,i     )=>vpose(F.views[i],u.F.b,!!u.F.crashed));if(F.fm==null)vpose(S.star,f.units[F.fu].F.b,!!f.units[F.fu].F.crashed);F.rig.cut=true;}
function followSet(F     ,S     ){
 const u=F.fight.units[F.fu];F.fm=null;S.star.visible=true;
 S.star.model=AV.model(u.F.craft.key);S.star.pilotIn=u.kind==='plane';S.star.gear=0;
 F.views.forEach((v     ,i     )=>v.visible=i!==F.fu);
 vpose(S.star,u.F.b,!!u.F.crashed);F.rig.cut=true;
}
/* the AI's own hand and what it has seen, let go, as a man takes the stick or gives it back */
function freshHands(u     ){const p=u.man;p._stick=null;p._iy=0;p._iz=0;p.vh=null;p.acc=null;p.seen=new Map();p.target=null;p.breakUntil=-1;p.extendUntil=-1;p.burstUntil=-1;u.F.hands.fire=0;}
function fightRun(F     ,S     ,t     ,dt     ){
 const f=F.fight;
 if(fighting&&fighting.restart){fighting.restart=false;for(const v of F.views){const k=S.extras.indexOf(v);if(k>=0)S.extras.splice(k,1);}for(const p of F.men.concat(F.am||[])){const k=S.people.indexOf(p);if(k>=0)S.people.splice(k,1);}sayBox.style.display='none';fightBegin(F,S);return;}
 F.facc+=Math.min(dt,0.1)*(F.warp||1);
 while(F.facc>=DTF){AF.step(f);F.facc-=DTF;}
 if(F.held&&F.held.dead){F.held.script=null;F.held=null;}
 const fu=f.units[F.fu];
 airmen(F,S,f,dt);
 /* (the fight's own sky: the atlas's sun where it stands, the moon as bright as it is, the clock the fight's) */
 if(f.sky&&root.CinderAirMen){const L=root.CinderAirMen.light(f);if(L.sunAz!=null){const el=L.sun*DEG,az=L.sunAz*DEG,ce=Math.cos(el);F.sunDir=[Math.sin(az)*ce,Math.sin(el),-Math.cos(az)*ce];F.moonK=clamp(L.moonLux/.1,0,1);}if(F.sky0!=null)F.minutes=(F.sky0+f.t/60)%1440;
  /* (7.38: the picture's weather the sky's over the place, as the men's light is (airmen.ts light): its light, haze and
     wet by the sky's cover and rain, not the clear evening the fight was written with) */
  if(L.cloud!=null)F.weather=L.rain>.1&&L.cloud>.6?'RAIN':L.cloud>.6?'OVERCAST':'CLEAR';}
 const viewOf=(i     )=>i===F.fu&&F.fm==null?S.star:F.views[i];
 if(F.fm==null)vpose(S.star,fu.F.b,!!fu.F.crashed);
 /* (from the seat the canopy is round the eye, not in front of it) */
 const md0=S.star.model;if(md0.canopyPart){md0.parts.length=0;if(F.rig.mode!=='cockpit')md0.parts.push(md0.canopyPart);}
 f.units.forEach((u     ,i     )=>{const v=viewOf(i);if(v!==S.star)vpose(v,u.F.b,!!u.F.crashed);
  const b=u.F.b;
  /* (the fires and smoke are drawn here, where they are: drawAircraft's own would put a fuel fire at the tail) */
  v.smoke=0;v.fire=0;F.views[i].smoke=0;F.views[i].fire=0;
  let j=0;for(const P of b.af.parts)for(const e of P.fx)if(e.def.name==='propeller'){v.propAng[j]=(v.propAng[j]+Math.max(0,b.s[e.off])*e.fig.gear*dt*e.fig.hand)%TAU;j++;}
  wounds(F,S,u,v,dt);
 });
 /* the guns' flashes, as each fires */
 f.units.forEach((u     ,i     )=>{const b=u.F.b,v=viewOf(i);let M=null;for(const P of b.af.parts)for(const e of P.fx){if(e.def.name!=='gun')continue;const n=b.s[e.off+2],k=u.id+P.id;if(n>(F.fired[k]||0)){F.fired[k]=n;M=M||AV.aircraftMatrix(v);const ce=Math.cos(b.s[e.off+5]),d=[ce*Math.cos(b.s[e.off+4]),ce*Math.sin(b.s[e.off+4]),-Math.sin(b.s[e.off+5])];
   const w=worldAt(M,b.af,P.at[0]+d[0]*1.2,P.at[1]+d[1]*1.2,P.at[2]+d[2]*1.2);F.fx.emit({p:w,v:v.vel.slice(),life:.06,size:.9,grow:.5,col:[3,2.2,.9,1],kind:3,add:true,drag:0});}}});
 f.men.forEach((m     ,i     )=>{const k='man'+m.id;if(m.fired>(F.fired[k]||0)){F.fired[k]=m.fired;F.fx.emit({p:[m.e,-m.d+.2,-m.n],v:[0,1,0],life:.06,size:.5,grow:.4,col:[3,2.2,.9,1],kind:3,add:true,drag:0});}
  const pp=F.men[i];if(m.dead&&pp&&!pp.down){pp.down=true;pp.drop=1.2;pp.legL=[1.5,0];pp.legR=[1.5,0];}});
 /* strikes since the last frame: a spark, or a shell's burst */
 for(;F.hit0<f.hits.length;F.hit0++){const h=f.hits[F.hit0];if(h.dir==='out')continue;const u=f.units.find((x     )=>x.id===h.on);if(!u)continue;const i=f.units.indexOf(u),v=viewOf(i);
  const w=worldAt(AV.aircraftMatrix(v),u.F.b.af,h.p[0],h.p[1],h.p[2]),burst=h.stopped==='burst';
  F.fx.emit({p:w,v:v.vel.map((x     )=>x*.9),life:burst?.25:.1,size:burst?3:.8,grow:burst?3:1,col:burst?[3,1.6,.5,1]:[2.5,2.2,1.6,1],kind:3,add:true,drag:1});
  if(burst)F.fx.emit({p:w,v:v.vel.map((x     )=>x*.5),life:3,size:2,grow:3,col:[.12,.11,.1,.6],drag:.6,kind:0});}
 /* what has befallen them, said: all of a frame's together */
 const said=[];for(;F.log0<f.log.length;F.log0++){const L=f.log[F.log0];said.push(L.who+': '+L.what);}
 if(said.length)say(said.join(' · '),4000+1500*(said.length-1));
 drawPanel(fu.F,FL.gauges(fu.F));
}
/* the signs of a wound: coolant streaming white from the radiators, a seized or overheating engine's black smoke, a fuel
   fire from its tank, a burning cell's flames from the hull over it, a wreck's smoke */
function wounds(F     ,S     ,u     ,v     ,dt     ){
 const b=u.F.b,M=AV.aircraftMatrix(v);
 for(const P of b.af.parts)for(const e of P.fx){
  if(e.def.name==='cooling'){const c=b.s[e.off],holes=b.s[e.off+5],seized=b.s[e.off+4];
   if(holes>0&&c>0.5&&!u.F.crashed&&per(40,dt)){for(const x of [-1,1]){const w=worldAt(M,b.af,-0.2,x*1.9,0.9);F.fx.emit({p:w,v:v3.add(v3.mul(v.vel,.95),[0,.2,0]),life:2.5,size:.6,grow:2.5,col:[.95,.96,1,.35],drag:1.2,kind:0});}}
   if((seized||b.s[e.off+2]>e.fig.Tlim)&&per(45,dt)){const w=worldAt(M,b.af,2.6,0,-0.3);F.fx.emit({p:w,v:v3.add(v3.mul(v.vel,.9),[0,.3,0]),life:3,size:.8,grow:3,col:[.05,.05,.05,.6],drag:1,kind:0});}}
  if(e.def.name==='vital'&&e.fig.kind===W.VITAL.fuel&&b.s[e.off+1]){const f2=e.fig,w=worldAt(M,b.af,f2.x,f2.y,f2.z-f2.lz/2);
   if(per(50,dt))F.fx.emit({p:w,v:v3.add(v3.mul(v.vel,.7),[0,1.5,0]),life:.7,size:1.6,grow:1.6,col:[3,1.2,.3,1],col2:[.7,.15,.05,1],kind:3,add:true,drag:1.5});
   if(per(30,dt))F.fx.emit({p:w,v:v3.add(v3.mul(v.vel,.6),[0,1,0]),life:5,size:1.4,grow:3.5,col:[.06,.05,.05,.65],drag:.8,kind:0});}
  if(e.def.name==='cellhit'&&b.s[e.off+e.def.states-1]>=0){
   const gas=P.fx.find((x     )=>x.def.name==='gas'),left=gas?b.s[gas.off]:0;
   if(left<1)continue;
   /* (flames from the hull's skin over the cell's bay, as many as its gas left feeds: full, about twenty a second) */
   const rate=24*Math.min(1,left/300);
   for(let k=0;k<3;k++){if(!per(rate/3,dt))continue;const x=P.at[0]+(Math.random()-.5)*24,th=(Math.random()-.5)*Math.PI*1.4,r=hullR(b.af,x);
    const w=worldAt(M,b.af,x,r*Math.sin(th),-r*Math.cos(th));
    F.fx.emit({p:w,v:v3.add(v3.mul(v.vel,.6),[0,4+6*Math.random(),0]),life:1.4,size:4+5*Math.min(1,left/300),grow:2.5,col:[3,1.3,.35,1],col2:[.8,.2,.05,1],kind:3,add:true,drag:.8});
    if(Math.random()<.5)F.fx.emit({p:w,v:v3.add(v3.mul(v.vel,.4),[0,6,0]),life:6,size:5,grow:5,col:[.07,.06,.05,.55],drag:.5,kind:0});}}
 }
 if(u.F.crashed&&per(12,dt))F.fx.emit({p:v.p.slice(),v:[0,2,0],life:8,size:2.5,grow:4,col:[.08,.08,.08,.65],drag:.4,kind:0});
}
/* an aircraft's moving surfaces, its legs and its propellers, by its body's controls and its views' turning angles (the
   7.16 page's drawing, for any aircraft) */
function drawParts(D     ,a     ,b     ,ang     ){
 const md=a.model,M=AV.aircraftMatrix(a),C=W.CH;
 if(md.mov)for(const s of md.mov){
  const v=s.ch==='flap'?b.ctl[C.flap]:s.ch==='aileron'?b.ctl[C.aileron]:s.ch==='elevator'?b.ctl[C.elevator]:b.ctl[C.rudder];
  D.opaque.push({mesh:s.mesh,m:m4.mul(M,m4.rt(m3.axis(s.axis,s.sign*v),s.pivot)),spec:.3});
 }
 for(const l of md.legs||[]){const g=b.ctl[C.gear];D.opaque.push({mesh:l.mesh,m:m4.mul(M,m4.rt(m3.axis([1,0,0],-l.sd*(1-g)*Math.PI/2),l.pivot)),spec:.3});}
 let i=0;
 for(const p of md.props||[]){
  const an=ang[i]||0,rpm=(b.s[propOff(b,i)]||0)*30/Math.PI;i++;
  /* (Through the blades 7.193) the blades' smear over this picture as the shaft turns them (rotor-look.ts, as for every rotor
     in the game), from the blades' own planform (their chord along the span, from slab's outline below); seen whole, the
     blades. Until now a disc of 13 % from 200 rpm and the blades till 1,200. */
  const RL=(root       ).CinderRotorLook,d=rpm/60*TAU*(AV.tau||1/60);
  if(!p.look)p.look={blades:p.B,R:p.R,root:.11,e:[0,1,0],bands:[[1,p.col.slice(0,3)]],chord:(x        )=>x<.55?(.16+(.24-.16)*(x-.11)/.44)*p.R:(.24-(.24-.12)*(x-.55)/.45)*p.R};
  if(RL&&rpm>0&&!RL.solid(p.look,d)){D.glass.push({mesh:RL.mesh(p.look,d),m:m4.mul(m4.mul(M,m4.rt(m3.axis([1,0,0],an),p.at)),RL.basis([0,1,0],[1,0,0])),alpha:1,spec:.1});continue;}
  if(!p.blades){p.blades=new Mesh();for(let k=0;k<p.B;k++){const t=k/p.B*TAU,u=[0,Math.cos(t),Math.sin(t)],w2=[0,-Math.sin(t),Math.cos(t)];
    p.blades.slab([[.08*p.R,.11*p.R],[.12*p.R,.55*p.R],[.06*p.R,.97*p.R],[-.06*p.R,p.R],[-.12*p.R,.5*p.R],[-.08*p.R,.11*p.R]],.04,p.col,[0,0,0],w2,u);}
   p.blades.sphere([0,0,0],.12*p.R,p.col,8);}
  D.opaque.push({mesh:p.blades,m:m4.mul(M,m4.rt(m3.axis([1,0,0],an),p.at)),spec:.3});
 }
}
/* ---- the men out of their aircraft (airmen.ts) ---------------------------------------------------------------- */
/* A canopy: a dome of sixteen gores, white and cream, seen from inside and out, its skirt at y 0 and its crown at y 1 on
   a radius of 1; and its rigging lines, from the skirt to a point 1 below it. Each drawn scaled. */
let DOME     =null,LINES     =null;
function dome(){if(DOME)return DOME;const m=new Mesh(),G=16,Rg=5,c=[hex('#ebe6d6'),hex('#cfc6ae')];
 const P=(g     ,r     )=>{const th=g/G*TAU,ph=r/Rg*Math.PI/2;return[Math.cos(th)*Math.cos(ph),Math.sin(ph),Math.sin(th)*Math.cos(ph)];};
 for(let g=0;g<G;g++)for(let r=0;r<Rg;r++){const a=P(g,r),b=P(g+1,r),cc=P(g+1,r+1),d=P(g,r+1),col=c[g%2];m.quad(a,d,cc,b,col);m.quad(a,b,cc,d,col);}
 return DOME=m;}
function lines(){if(LINES)return LINES;const m=new Mesh();for(let k=0;k<16;k++){const t=k/16*TAU;m.cyl([Math.cos(t),0,Math.sin(t)],[0,-1,0],.006,.006,hex('#d8d3c4'),3);}return LINES=m;}
/* a turn whose y is `up` (a unit vector) */
function upTurn(up     ){let x=v3.cross(up,[0,0,1]);if(v3.len(x)<.1)x=v3.cross(up,[1,0,0]);x=v3.norm(x);const z=v3.cross(x,up);return[x[0],up[0],z[0],x[1],up[1],z[1],x[2],up[2],z[2]];}
function canopyDraw(D     ,a     ,K     ,f     ){
 if(!K)return;const R=K.D/2*.72,L=K.D*.85;
 if(a.state==='opening'||a.state==='canopy'){
  /* (the canopy streams behind him along the air he moves through: straight up once he comes down slowly) */
  const vel=[a.ve,-a.vd,-a.vn],sp=v3.len(vel),up=sp>.5?v3.mul(vel,-1/sp):[0,1,0],x=a.fill;
  const hip=[a.e,-a.d,-a.n],skirt=v3.add(hip,v3.mul(up,L+1.1)),Rt=upTurn(up);
  const r=R*(.1+.9*x),h=R*(1.5-.95*x);
  D.opaque.push({mesh:dome(),m:m4.rt(Rt,skirt,[r,h,r]),spec:.08});
  D.opaque.push({mesh:lines(),m:m4.rt(Rt,skirt,[r*.95,L,r*.95]),spec:.05});
  return;}
 if(a.land&&a.state!=='falling'&&a.fill>0){
  /* (on the ground, collapsed downwind of where he came down, as he left it) */
  /* (or spread over the crowns, where it caught in the trees) */
  const yaw=AV.yawOf(a.land.de||1,-(a.land.dn||0)),g=f.ground(a.land.e,a.land.n)+(a.treeUntil!=null?16:0),p=[a.land.e+(a.land.de||0)*3,g+.06,-a.land.n-(a.land.dn||0)*3];
  D.opaque.push({mesh:dome(),m:m4.rt(m3.ry(yaw),p,[R*1.15,.18,R*.55]),spec:.05});}
}
/* each man's figure, posed by what he is doing: tumbling or spread out falling, hanging under his canopy, kneeling at his
   harness, walking, crawling or lying still, his hands up when taken; and the men on the ground who go out for him */
function airmen(F     ,S     ,f     ,dt     ){
 const AMN=f.airmen||[];
 for(let i=F.am.length;i<AMN.length;i++){const a=AMN[i],pp=AV.person(a.role==='pilot'?'#3d4654':'#6d6550');pp.was=[a.n,a.e];S.people.push(pp);F.am.push(pp);
  /* (the camera goes with the first man out of the aircraft it follows) */
  if(F.fm==null&&a.from===f.units[F.fu].id){F.fm=i;manCam(F,S);}}
 AMN.forEach((a     ,i     )=>poseMan(F.am[i],a,dt,F.fight.t));
 f.men.forEach((m     ,i     )=>{const pp=F.men[i];if(!pp||m.dead)return;const dn=m.n-pp.was[0],de=m.e-pp.was[1],d=Math.hypot(dn,de);
  pp.p=[m.e,m.g,-m.n];if(d>.001){pp.yaw=AV.yawOf(de,-dn);pp.move=1;AV.stride(pp,d);}else if(pp.move){pp.move=0;AV.stride(pp,0);}pp.was=[m.n,m.e];});
 if(F.fm!=null){const a=AMN[F.fm],st=S.star;
  st.visible=false;st.p=[a.e,-a.d+(a.state==='opening'||a.state==='canopy'?3:1),-a.n];st.vel=[a.ve,-a.vd,-a.vn];
  F.views[F.fu].visible=true;
  if(a.state!=='falling'&&a.state!=='opening'&&a.state!=='canopy'&&!F.amLow){F.amLow=true;F.rig.orbit.dist=Math.min(F.rig.orbit.dist,16);}}
}
function manCam(F     ,S     ){F.amLow=false;const R=F.rig;R.mode='orbit';R.orbit.dist=28;R.orbit.pitch=.12;R.cut=true;}
function poseMan(pp     ,a     ,dt     ,t     ){
 const st=a.state,rest=()=>{pp.armL=[.08,0,.2];pp.armR=[.08,0,.2];pp.legL=[0,0];pp.legR=[0,0];};
 pp.tilt=0;pp.drop=0;pp.pose=null;pp.airborne=st==='falling'||st==='opening'||st==='canopy';
 const moved=Math.hypot(a.n-pp.was[0],a.e-pp.was[1]);
 if(st==='falling'){
  pp.p=[a.e,-a.d-.9,-a.n];pp.yaw=AV.yawOf(a.ve||1e-3,-(a.vn||0));
  const spread=a.skill>=2&&t-a.t0>2;
  if(spread){pp.tilt=-Math.PI/2;pp.armL=[1.3,.2,.5];pp.armR=[1.3,.2,.5];pp.legL=[-.25,.6];pp.legR=[.25,.6];}
  else{pp.tilt=-(t*2.6+a.t0)%TAU;pp.yaw+=Math.sin(t*1.7)*.8;pp.armL=[1.9,.6*Math.sin(t*3),.6];pp.armR=[1.6,-.5*Math.sin(t*3.4),.4];pp.legL=[.4,.9];pp.legR=[-.2,.3];}
 }else if(st==='opening'||st==='canopy'){
  pp.p=[a.e,-a.d-.9,-a.n];pp.yaw+=dt*.08;pp.armL=[2.75,.15,.35];pp.armR=[2.75,.15,.35];pp.legL=[.18,.25];pp.legR=[.1,.15];
 }else{
  pp.p=[a.e,-a.d,-a.n];
  /* (caught in the trees: hanging in his harness under the crowns, then climbing down) */
  if(st==='down'&&a.treeUntil>t){const k=clamp((a.treeUntil-t)/30,0,1);pp.p=[a.e,-a.d+7*k,-a.n];pp.airborne=k>.1;pp.armL=[2.75,.15,.35];pp.armR=[2.75,.15,.35];pp.legL=[.18,.25];pp.legR=[.1,.15];}
  else if(st==='down'){if(a.struck&&a.struck.senseless){pp.tilt=Math.PI/2;pp.drop=.72;rest();}else{AV.kneel(pp,1);AV.pose(pp,'work',t);}}
  else if(st==='evading'||st==='hiding'){
   if(moved>1e-4)pp.yaw=AV.yawOf(a.e-pp.was[1],-(a.n-pp.was[0]));
   if(st==='hiding'||a.move==='crawl'){pp.tilt=-Math.PI/2;pp.drop=.72;const k=a.move==='crawl'?Math.sin(t*4):0;pp.armL=[.3,2.6+.3*k,.6];pp.armR=[.3,2.6-.3*k,.6];pp.legL=[.2*k,.4];pp.legR=[-.2*k,.4];}
   else if(a.move==='through'){AV.kneel(pp,1);AV.pose(pp,'work',t);}
   else{pp.move=moved>1e-4?1:0;AV.stride(pp,moved);if(a.move==='creep'){pp.tilt=-.55;pp.drop=.3;}if(a.hurt)pp.legL=[pp.legL[0]*.4,pp.legL[1]*.3];}
  }
  else if(st==='captured'){pp.move=0;rest();pp.armL=[2.6,.35,.2];pp.armR=[2.6,.35,.2];}
  else if(st==='dead'){pp.tilt=Math.PI/2;pp.drop=.72;rest();}
  else rest();
 }
 pp.was=[a.n,a.e];
}
function fightDraw(F     ,S     ,D     ){
 if(S.far)D.opaque.push({mesh:S.far,m:m4.ident(),mat:4,spec:.02});
 const f=F.fight;if(!f)return;
 /* (The air aloft 7.38) a fight over a place is under the sky's cloud there, drawn at its heights (cloud-look.js) */
 if(f.sky)D.clouds={sky:f.sky,t:f.t,datum:f.datum};
 /* the tracers: one streak each from where it was at the frame's start to where it is, no thinner than a pixel at its
    distance from the eye (a pixel is about 1.3 mrad of a 55 degree picture 720 high) */
 const eye=F.rig.pos||[0,0,0];
 for(const r of f.rounds){if(r.nat!==1||r.pn==null)continue;const a=[r.pe,-r.pd,-r.pn],d=[r.e-r.pe,-(r.d-r.pd),-(r.n-r.pn)];
  const dist=Math.hypot(a[0]-eye[0],a[1]-eye[1],a[2]-eye[2]);D.add.push(a[0],a[1],a[2],Math.max(.12,dist*.0014),2.6,1.1,.45,1,d[0],d[1],d[2],2);}
 /* each aircraft's surfaces, legs and propellers */
 f.units.forEach((u     ,i     )=>{const v=i===F.fu&&F.fm==null?S.star:F.views[i];if(!v.visible)return;drawParts(D,v,u.F.b,v.propAng||[]);});
 /* the canopies: filling, full, and on the ground where each man came down */
 const KITS=root.CinderAirMen?root.CinderAirMen.KIT:null;
 if(KITS)(f.airmen||[]).forEach((a     )=>canopyDraw(D,a,KITS[a.kit],f));
}
let fightG     =null;
const clock=(F     )=>{if(F.sky0==null||!F.fight)return'';const m=Math.floor(F.sky0+F.fight.t/60)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');};
const manWords     =(a     )=>({falling:'falling',opening:'his canopy filling',canopy:'under his canopy, '+Math.round(-a.d-(fightG?fightG(a.e,a.n):0))+' m',down:'down, in his harness',evading:a.move==='creep'?'creeping, low':a.move==='through'?'forcing his way through a hedge':a.move==='run'?'running':'making for his own side',hiding:a.move==='crawl'?'crawling':a.lying?'lying up in cover till dark':'lying still',captured:'taken',safe:'safe with his own side',dead:'dead'}       )[a.state]||a.state;
SC.acts.fight={state:'fight',label:'THE FIGHT',sub:'',dur:1e9,hold:true,interruptible:false,
 enter(F     ,S     ){fightBegin(F,S);},run:fightRun,until(){return false;},shots:null};
{const plan1=SC.plan;SC.plan=function(F     ,state     ,first     ){if(F.src&&F.src.demo&&F.src.demo.fight)return['fight'];return plan1.apply(this,arguments);};
 const desc1=SC.describe;SC.describe=function(F     ){if(F.src&&F.src.demo&&F.src.demo.fight&&F.fight){const sc=FIGHTS[F.src.demo.fight],u=F.fight.units[F.fu];if(F.fm!=null&&F.fight.airmen&&F.fight.airmen[F.fm]){const a=F.fight.airmen[F.fm];fightG=F.fight.ground;return{title:sc.name.toUpperCase(),sub:a.id+' · '+manWords(a),act:'THE FIGHT',actSub:clock(F)+(F.warp>1?' · TIME ×'+F.warp:'')};}
  return{title:sc.name.toUpperCase(),sub:u.id+' · '+u.F.craft.name+(u.script?' · IN YOUR HANDS':''),act:'THE FIGHT',actSub:(u.dead||'')+(F.warp>1?' · TIME ×'+F.warp:'')};}return desc1?desc1.apply(this,arguments):{title:'',sub:'',act:''};};}
/* (Same keys 7.295) the fighter followed into the player's hands, or back to the AI: F, as everywhere (keys.ts; the air
   viewer asks each film through AV.onTake), and P as before */
function takeFighter(F     ){
 const u=F.fight.units[F.fu];
 if(u.kind!=='plane'){say('There is no fighter to take here: N follows the next aircraft',2500);return;}
 if(u.dead){say(u.id+' is out of it: '+u.dead,2500);return;}
 if(u.script){u.script=null;freshHands(u);F.held=null;say(u.id+' is the AI\'s again',2500);}
 else{if(F.held){F.held.script=null;freshHands(F.held);}freshHands(u);u.script=(f     ,uu     )=>{readHands(uu.F,DTF);uu.F.hands.fire=has('Enter')?1:0;};F.held=u;say(u.id+' is in your hands: ENTER fires, F gives it back',3000);}
}
if(AV.onTake)AV.onTake((F     ,go     )=>{if(!fighting||!F||!F.fight)return false;if(go)takeFighter(F);return true;});
/* N, P, ENTER and BACKSPACE while a fight is on screen (not in a text field; a held key acts once) */
addEventListener('keydown',(e     )=>{
 if(!fighting||!AV.isOpen()||!AV.film()||!AV.film().fight)return;
 if(e.target&&e.target.matches&&e.target.matches('input,select,textarea'))return;
 const F=AV.film(),S=F.scene;
 if(e.code==='KeyN'){e.preventDefault();if(!e.repeat){F.fu=(F.fu+1)%F.fight.units.length;followSet(F,S);}}
 else if(e.code==='KeyM'){e.preventDefault();if(e.repeat)return;const A=F.fight.airmen||[];
  if(!A.length){say('No one is out of his aircraft yet',2500);return;}
  const k=F.fm==null?0:F.fm+1;if(k>=A.length){followSet(F,S);say('Back with '+F.fight.units[F.fu].id,2000);}else{F.fm=k;manCam(F,S);say(A[k].id,2000);}}
 else if(e.code==='KeyB'){e.preventDefault();if(e.repeat)return;const u=F.held;
  if(!u){say('B gets your pilot out of a fighter in your hands (F takes one)',2500);return;}
  if(u.leave||u.abandoned){say('He is already going',2000);return;}
  u.bail=true;say(u.id+': the hood back, the harness off, over the side…',3000);}
 else if(e.code==='KeyT'){e.preventDefault();if(e.repeat)return;F.warp=F.warp===1?4:F.warp===4?16:1;say('Time ×'+F.warp,1500);}
 else if(e.code==='KeyP'){e.preventDefault();if(e.repeat)return;takeFighter(F);}
 else if(e.code==='Backspace'){e.preventDefault();if(!e.repeat)fighting.restart=true;}
 if(['KeyW','KeyS','KeyA','KeyD','KeyQ','KeyE','KeyZ','ShiftLeft','ShiftRight','Enter','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){keys.add(e.code);e.preventDefault();}
});
setInterval(()=>{if(fighting&&!AV.isOpen())fighting=null;},250);
function openFight(key     ){
 if(!FIGHTS[key]||!AF)return null;
 const sc=FIGHTS[key],first=sc.units[sc.follow||0];
 const film=AV.demo({fight:key,model:first.key,type:'fighter',team:0,name:sc.name,base:'airfield',baseName:'the airfield',minutes:14*60,weather:'CLEAR'},{mode:'full',camera:'chase',sound:false});
 if(film&&fighting)fighting.film=film;
 return film;
}

root.CinderWingsRange={open,fight:openFight,fightSkip,FIGHTS,models:{spitfire,airship},flying:()=>flying&&flying.film};
})(typeof globalThis!=='undefined'?globalThis:this);
