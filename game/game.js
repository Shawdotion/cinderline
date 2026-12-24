/* GENERATED from src/game.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ 'use strict';
const {Simulation,MAT,dist,clamp}=CinderSim;
const canvas     =document.querySelector('#battlefield');let ctx=canvas.getContext('2d');const mini     =document.querySelector('#minimap'),mc=mini.getContext('2d');
let sim=new Simulation(crypto.getRandomValues(new Uint32Array(1))[0]%99999999+1),paused=true,speed=1,selected=[0,1,2,3,4],order='move',debug=false,zoom=1,rotation=0,pan={x:0,y:0},W=innerWidth,H=innerHeight,dpr=devicePixelRatio,last=performance.now(),acc=0,frameMs=16,simMs=0,pointer     =null,drag     =null,mouse={x:0,y:0},keys=new Set(),audio     =null,audioOn=true;
/* `sim` is a top-level `let`, which a classic script puts in the global scope but NOT on `window` —
   so every interface file that asked `window.sim` (the soldier card's double-click, the star, the
   recovery panel) was told there was no battle, and did nothing, silently. It is read through here
   live, so a new operation's `sim` is the one they see. */
Object.defineProperty(window,'sim',{get(){return sim;},configurable:true});
const $=(s     )=>document.querySelector(s),$$=(s     )=>[...document.querySelectorAll(s)];
function resize(){W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio,2);canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);}addEventListener('resize',resize);resize();
function scale(){return Math.min((W-(W<800?40:380))/72,(H-210)/50)*zoom;}
/* Camera shake is added here rather than to `pan`, so that a burst cannot drift the camera:
   the offset is transient and the player's own pan is untouched. `unproject` deliberately does
   NOT undo it — an order clicked during a shake goes where the player aimed, not where the
   shaking moved the pixel to. */
function project(x     ,y     ,z=0){const dx=x-25,dy=y-20,c=Math.cos(rotation),s=Math.sin(rotation),rx=dx*c-dy*s,ry=dx*s+dy*c,k=scale(),q=typeof blastShake==='function'?blastShake():ZERO;return{x:W/2+(rx-ry)*k+pan.x+q.x,y:(H-95)/2+(rx+ry)*k*.51-z*k*1.48+pan.y+q.y};}
const ZERO={x:0,y:0};
function unproject(x     ,y     ){const k=scale(),a=(x-W/2-pan.x)/k,b=(y-(H-95)/2-pan.y)/(k*.51),rx=(a+b)/2,ry=(b-a)/2,c=Math.cos(rotation),s=Math.sin(rotation);return{x:25+rx*c+ry*s,y:20-rx*s+ry*c};}
function polygon(points     ,fill     ,stroke     ){ctx.beginPath();points.forEach((p     ,i     )=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.6;ctx.stroke();}}
function plane(x     ,y     ,w     ,d     ,color     ,z=0,stroke      ){polygon([project(x-w/2,y-d/2,z),project(x+w/2,y-d/2,z),project(x+w/2,y+d/2,z),project(x-w/2,y+d/2,z)],color,stroke);}
function shade(hex     ,f     ){const n=parseInt(hex.slice(1),16);return`rgb(${(n>>16)*f|0},${((n>>8)&255)*f|0},${(n&255)*f|0})`;}
/* (Walls at any angle 7.67) a turned box's corners turned about its middle */
function boxCorners(o     ,zz     ){const {x,y,w,d}=o,c=Math.cos(o.yaw),s=Math.sin(o.yaw);return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{const lx=u*w/2,ly=v*d/2;return project(x+lx*c-ly*s,y+lx*s+ly*c,zz);});}
function box(o     ,color     ,alpha=1){const {x,y,w,d,h}=o,z=o.z||0;const p=o.yaw?boxCorners(o,z):[project(x-w/2,y-d/2,z),project(x+w/2,y-d/2,z),project(x+w/2,y+d/2,z),project(x-w/2,y+d/2,z)],q=o.yaw?boxCorners(o,z+h):[project(x-w/2,y-d/2,z+h),project(x+w/2,y-d/2,z+h),project(x+w/2,y+d/2,z+h),project(x-w/2,y+d/2,z+h)];ctx.globalAlpha=alpha;const faces=[0,1,2,3].sort((a,b)=>(p[a].y+p[(a+1)%4].y)-(p[b].y+p[(b+1)%4].y));for(const i of faces){const j=(i+1)%4;polygon([p[i],p[j],q[j],q[i]],shade(color,[.58,.74,.85,.65][i]),'#00000012');}polygon(q,color,'#ffffff14');ctx.globalAlpha=1;}
function line(a     ,b     ,color     ,width=1,dash          =[]){ctx.beginPath();ctx.setLineDash(dash);ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();ctx.setLineDash([]);}
function ring(x     ,y     ,r     ,color     ,fill      ){const p=project(x,y);ctx.beginPath();ctx.ellipse(p.x,p.y,r*scale(),r*scale()*.51,0,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill();}ctx.strokeStyle=color;ctx.lineWidth=1;ctx.stroke();}
function label(x     ,y     ,text     ,color='#aeb9a8',size=8){const p=project(x,y);ctx.font=`${size}px monospace`;ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(text,p.x,p.y);}
const decor       =[];for(let i=0;i<200;i++){const x=2+(Math.sin(i*132.12)*43758.5%1+1)%1*46,y=2+(Math.sin(i*13.79+3)*12758.5%1+1)%1*36;decor.push({x,y,w:.08+(i%4)*.12,d:.12+(i%3)*.08,h:.05+(i%3)*.04});}
function terrain(){plane(25,20,50,40,'#52605b',-.35);plane(25,20,48,38,'#677067',-.08);for(let x=2;x<50;x+=2)for(let y=2;y<40;y+=2)plane(x-1,y-1,2,2,(x+y)%6===0?'#6a7268':'#667066');plane(25,20,12,38,'#484f4c');plane(25,20,48,8,'#4e5550');
 for(let y=3;y<39;y+=4)plane(25,y,.12,1.8,'#a6a18a');for(let x=4;x<48;x+=5)plane(x,20,2,.1,'#a6a18a');
 plane(18.5,9,.8,13,'#8b8e7e',.1);plane(31.5,20,.8,38,'#8b8e7e',.1);plane(18.5,32,.8,12,'#8b8e7e',.1);
 plane(22,19,12,12,'#848677',.04);for(let x=17;x<28;x+=2)for(let y=14;y<25;y+=2)plane(x,y,1.95,1.95,'#8b8c7b',.045);
 for(const d of decor)if(!(d.x>16&&d.x<28&&d.y>13&&d.y<25))plane(d.x,d.y,d.w,d.d,(d.x+d.y)%2>1?'#788072':'#59635b',.03);
 for(const y of [31,32,33,34])plane(29,y,2,.45,'#beb9a0');
 // Raised block edges and modest map furniture keep silhouettes readable.
 label(24,36,'KESTREL AVENUE','#a2a692',9);label(21,23.7,'WAREHOUSE 04','#b9b6a0',9);label(8,35.5,'WESTERN APPROACH','#a7b79c',8);
 ring(40,18,4.1,'#d5bc7880','#d5bc7809');ring(40,18,3.7,'#d5bc7825');label(40,12.3,'◇  RELAY / '+Math.round(sim.capture*100)+'%','#e1c78c',10);
}
function drawObject(o     ){if(o.hp<=0){plane(o.x,o.y,o.w+.2,o.d+.2,'#716c59');for(let i=0;i<4;i++)box({x:o.x+(i%2-.5)*o.w*.7,y:o.y+(Math.floor(i/2)-.5)*o.d*.7,w:o.w*.4,d:o.d*.4,h:.2},'#898371');return;}
 const inside=selected.some(id=>sim.unitById(id)&&sim.indoors(sim.unitById(id)));box(o,CinderMaterials.of(o).color,inside&&o.h>2?.48:1);
 if(o.material==='sand'){for(let i=0;i<Math.ceil(o.w/1);i++)line(project(o.x-o.w/2+i,o.y+o.d/2,.65),project(o.x-o.w/2+i+.4,o.y+o.d/2,1.1),'#696d5b',1);}
 if(o.material==='wood'){line(project(o.x-o.w/2,o.y+o.d/2,.1),project(o.x+o.w/2,o.y+o.d/2,o.h-.1),'#655c44',1.5);}
 if(o.hp<o.maxHp*.65){const p=project(o.x,o.y,o.h+(o.z||0));ctx.fillStyle='#302f27';ctx.fillRect(p.x-2,p.y,4,2);}
}
/* One vehicle, drawn from its class rather than from a hardcoded 4.6 m box.

   Two bugs lived in the old version. It took no argument and read `sim.tank`, so in district
   mode — where every vehicle is drawn through this — all four vehicles rendered as the blue
   carrier, on top of each other, at the carrier's position. And the gun barrel was a fixed
   line along +x: it never pointed where the gun was pointing, which on a vehicle whose turret
   now traverses at a finite rate is the single most informative thing on the model. */
function drawTank(t     ){
 t=t||sim.tank;if(!t)return;
 const cls=(sim.vehicleClass&&sim.vehicleClass(t))||{};
 const live=t.hp>0&&!t.destroyed;
 const w=t.w||4.6,d=t.d||2.6,h=t.h||2.05;
 const turretZ=cls.turretZ??1.55,turretW=cls.turretW??2.5,turretD=cls.turretD??1.8,turretH=cls.turretH??.45;
 const barrel=cls.barrel??2.3,barrelWidth=cls.barrelWidth??3;
 const sel=selected.includes(t.id);
 if(sel)ring(t.x,t.y,Math.max(w,d)*.72,'#ddc385','#ddc38512');
 plane(t.x+.7,t.y+.8,w*1.1,d*1.2,'#18252360',.03);
 // Running gear, hull, turret.
 box({x:t.x,y:t.y,z:0,w:w*1.06,d:d*1.14,h:.6},live?(cls.trackColor||'#3d4844'):'#333a35');
 box({x:t.x,y:t.y,z:.45,w,d,h:h-.9},live?(cls.hullColor||'#89927a'):'#55564a');
 box({x:t.x,y:t.y,z:turretZ,w:turretW,d:turretD,h:turretH},live?(cls.turretColor||'#a0a38a'):'#686654');
 for(const side of [-1,1])for(let i=-1;i<=1;i++)
  box({x:t.x+i*(w*.26),y:t.y+side*(d*.5),z:.1,w:w*.15,d:.2,h:.65},cls.trackColor||'#303c38');
 // The gun, along the turret's actual bearing.
 const a=t.turretAngle??t.angle??0,gz=turretZ+turretH*.45;
 const muzzle={x:t.x+Math.cos(a)*barrel,y:t.y+Math.sin(a)*barrel};
 line(project(t.x+Math.cos(a)*turretW*.3,t.y+Math.sin(a)*turretW*.3,gz),project(muzzle.x,muzzle.y,gz),
  live?'#43534b':'#3a3f3a',barrelWidth);
 if(live&&sim.time-(t.shotAt??-9)<.09){
  const flash=project(muzzle.x,muzzle.y,gz);
  ctx.fillStyle='#ffe7ae';ctx.beginPath();ctx.arc(flash.x,flash.y,barrelWidth*1.8,0,7);ctx.fill();
 }
 const p=project(t.x,t.y,h+1);
 ctx.textAlign='center';ctx.font='8px monospace';ctx.fillStyle=t.team?'#dba98e':'#e1cb8e';
 ctx.fillText(live?(cls.label||'▰ ARMOR'):((cls.name||'ARMOR')+' / DISABLED').toUpperCase(),p.x,p.y);
 if(sel){ctx.fillStyle='#263731';ctx.fillRect(p.x-22,p.y+6,44,3);
  ctx.fillStyle='#dbc389';ctx.fillRect(p.x-22,p.y+6,44*Math.max(0,t.hp)/(t.maxHp||500),3);}
 if(live&&t.hp<(t.maxHp||500)*.5){const p2=project(t.x,t.y,h+.4);
  ctx.fillStyle='#363d3770';ctx.beginPath();ctx.arc(p2.x+Math.sin(sim.time)*4,p2.y-10,12,0,7);ctx.fill();}
}
/* (Word of command 7.380) whose a side is: one the player holds (sim.playerHolds, ai-orders.js), blue's before the battle
   has the question; seesAll, watching or holding both, he sees both sides; otherwise what his own side's men have seen. */
function ours(team     ){return sim&&sim.playerHolds?sim.playerHolds(team):team===0;}
function seesAll(){return !!(sim&&(sim.autoplay||sim.playerHolds&&sim.playerHolds(0)&&sim.playerHolds(1)));}
function visible(u     ){return ours(u.team)||seesAll()||debug||sim.units.some((v     )=>v.alive&&ours(v.team)&&v.seen.includes(u.id));}
function soldier(u     ){if(!visible(u))return;const sel=selected.includes(u.id),col=u.team===0?'#96b8a7':'#bb8f78';if(!u.alive){if(typeof drawSoldierBody!=='function'||!drawSoldierBody(u))plane(u.x,u.y,.85,.4,'#373d36',.03);return;}if(sel)ring(u.x,u.y,.7,'#b4d8c1','#a6cfad15');const prone=u.posture==='prone',crouch=u.posture==='crouch',h=prone?.35:crouch?.65:.95;plane(u.x+.25,u.y+.25,.8,.6,'#18292055',.03);const bob=u.path.length?Math.sin(sim.time*13+u.id)*.05:0;
 box({x:u.x,y:u.y,w:prone?.8:.38,d:.35,h:h*.55,z:.05},'#43594f');box({x:u.x,y:u.y,w:.48,d:.4,h:h*.6,z:h*.5+bob},col);box({x:u.x+Math.cos(u.angle)*.07,y:u.y+Math.sin(u.angle)*.07,w:.32,d:.32,h:.28,z:h*1.1+bob},u.team===0?'#bdc6a5':'#c1a28b');const muzzle=project(u.x+Math.cos(u.angle)*.9,u.y+Math.sin(u.angle)*.9,h*.85);line(project(u.x,u.y,h*.85),muzzle,u.weapon==='AT'?'#c1b58b':'#2a3734',u.weapon==='MG'?3:2);const p=project(u.x,u.y,1.9);if(sel||u.suppression>.3){ctx.fillStyle='#263c34';ctx.fillRect(p.x-7,p.y,14,2);ctx.fillStyle=u.suppression>.5?'#dda971':'#a7cbb4';ctx.fillRect(p.x-7,p.y,14*(u.suppression>.5?u.suppression:u.hp/100),2);if(u.suppression>.65){ctx.font='7px monospace';ctx.textAlign='center';ctx.fillStyle='#e3b780';ctx.fillText('PINNED',p.x,p.y-5);}}if(sel&&u.weapon!=='RIFLE'){ctx.font='7px monospace';ctx.fillStyle='#d8dac2';ctx.textAlign='center';ctx.fillText(u.weapon,p.x,p.y-5);}if(debug&&sel){ctx.font='9px monospace';ctx.fillStyle='#d2e4c5';ctx.fillText(u.intent,p.x,p.y-20);if(u.memory)line(project(u.x,u.y,1),project(u.memory.x,u.memory.y,1),u.memory.source==='sound'?'#eed08270':'#e4967670',1,[3,4]);}}
/* Where a man or a vehicle is drawn this frame, between the battle's last two steps (Engine 6.0, draw-tween.js), for
   the marks that go with him — the start of his path here, his label, his ring — so that they move with him. */
/* THE RULE for drawing (Engine 6.0, draw-tween.js): a man or a vehicle, and anything drawn on or beside him — a
   ring, a label, a mark, a bar — goes where he is drawn between the steps: drawnAt, drawnAngle, drawnTurret,
   drawnZ, the battle's clock as drawn (drawnTime), and drawnView for a drawing that reads him whole. Sorting by
   depth may stay on the live place. A mark put at the
   live place sits up to a step's travel off the body it belongs to and saws back and forth at the step rate. */
function drawnAt(o     ){return window.CinderTween?CinderTween.at(o):{x:o.x,y:o.y};}
function drawnAngle(o     ){return window.CinderTween?CinderTween.angle(o):o.angle;}
function drawnTurret(o     ){return window.CinderTween?CinderTween.turret(o):o.turretAngle;}
function drawnZ(o     ){return window.CinderTween?CinderTween.z(o):o.z;}
function drawnTime(){const TW=window.CinderTween;return TW&&TW.valid?TW.time:sim.time;}
/* A man or a vehicle as drawn: his drawn place and heading, everything else read through to him. For drawing only. */
function drawnView(o     ){const D=drawnAt(o);return Object.assign(Object.create(o),{x:D.x,y:D.y,angle:drawnAngle(o)});}
function paths(){if(!(!window.CinderDisplay||window.CinderDisplay.on('plans')))return;for(const u of [...sim.units,sim.tank].filter(Boolean)){if(!selected.includes(u.id)||!u.path.length)continue;const at=drawnAt(u);let prev=project(at.x,at.y,.1);for(const p of u.path){const next=project(p.x,p.y,.1);line(prev,next,'#c9d5a363',1,[3,4]);prev=next;}const p=u.path.at(-1);ring(p.x,p.y,.55,'#d2d7a7');}for(const m of sim.orderMarks){ring(m.x,m.y,.9+(3-m.life)*.3,'#efcc86');label(m.x,m.y-1,m.kind.toUpperCase(),'#efcc86',8);}}
/* Rounds at the moment drawn, as the men are (draw-tween.js round): the head that far along the latest step, the tracer a step's flight behind it. */
/* (Sparks) its colour here: a plasma bolt's its gas's, blue or red; a tracer's a little hotter than the pale line of a round that gives no light */
function roundColour(p     ){return p.plasma?(p.gas==='neon'?'#ff6238':'#7ba4ff'):p.kind==='rocket'?'#f9bc73':p.tracer?'#ffb35c':'#ffeb9b99';}
const ROUND_AT={};function effects(){const TW=window.CinderTween,between=!!TW&&TW.valid&&TW.alpha<1,q     =ROUND_AT;for(const p of sim.projectiles){if(between)TW.round(p,q);else{q.tx=p.px;q.ty=p.py;q.tz=p.pz;q.hx=p.x;q.hy=p.y;q.hz=p.z;}line(project(q.tx,q.ty,q.tz),project(q.hx,q.hy,q.hz),roundColour(p),p.kind==='rocket'?3:p.plasma?2.4:p.tracer?1.7:1.3);if(p.kind==='rocket'){const s=project(q.hx,q.hy,q.hz);ctx.fillStyle='#fff4c5';ctx.beginPath();ctx.arc(s.x,s.y,3,0,7);ctx.fill();}}for(const e of sim.effects){const p=project(e.x,e.y,e.z),f=e.life/e.max;ctx.globalAlpha=f;if(e.type==='blast'){/* blast-fx.js owns the burst; this is the residual glow under it. */if(typeof drawBlastFX!=='function'){const r=(1-f)*scale()*4+5;const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);g.addColorStop(0,'#ffe6a4');g.addColorStop(.25,'#e7a366');g.addColorStop(.65,'#6e685acc');g.addColorStop(1,'#4e574500');ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,r,0,7);ctx.fill();}}else if(e.type==='blood'){/* bodies-fx.js owns droplets. */}else{ctx.fillStyle=e.type==='muzzle'?'#ffe6a3':'#d1c49c';ctx.beginPath();ctx.arc(p.x,p.y,e.type==='muzzle'?3.5:2,0,7);ctx.fill();}ctx.globalAlpha=1;}
 if(typeof drawFireFX==='function')drawFireFX();
 if(typeof drawBlastFX==='function')drawBlastFX();}
function render(){ctx.clearRect(0,0,W,H);ctx.fillStyle='#253438';ctx.fillRect(0,0,W,H);const g=ctx.createRadialGradient(W/2,H/2,100,W/2,H/2,W*.7);g.addColorStop(0,'#405047');g.addColorStop(1,'#1b2c31');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);terrain();paths();const entries=sim.objects.filter((o     )=>!o.wreck).map((o     )=>({depth:project(o.x,o.y).y,draw:()=>drawObject(o)}));if(sim.tank)entries.push({depth:project(sim.tank.x,sim.tank.y).y,draw:()=>drawTank(sim.tank)});for(const u of sim.units)entries.push({depth:project(u.x,u.y).y,draw:()=>soldier(u)});entries.sort((a     ,b     )=>a.depth-b.depth);entries.forEach((e     )=>e.draw());effects();
 if(pointer&&pointer.button===0&&drag&&Math.hypot(drag.x-pointer.x,drag.y-pointer.y)>6){ctx.fillStyle='#bad1ad12';ctx.strokeStyle='#b7c9a6';ctx.fillRect(pointer.x,pointer.y,drag.x-pointer.x,drag.y-pointer.y);ctx.strokeRect(pointer.x,pointer.y,drag.x-pointer.x,drag.y-pointer.y);}
 if(debug){ctx.fillStyle='#132623e8';ctx.fillRect(290,95,300,118);ctx.font='10px monospace';ctx.textAlign='left';ctx.fillStyle='#c1d0b6';['SIMULATION / TRUTH VIEW',`Step ${simMs.toFixed(2)} ms · frame ${frameMs.toFixed(1)} ms`,`Shots ${sim.stats.shots} · hits ${sim.stats.hits} · live rounds ${sim.projectiles.length}`,`Penetrations ${sim.stats.penetrations} · ricochets ${sim.stats.ricochets}`,`Blasts ${sim.stats.blasts} · seed ${sim.seed}`,'Lines: sight = red / sound memory = amber'].forEach((s,i)=>ctx.fillText(s,303,115+i*16));}
 drawMini();}
function drawMini(){mc.fillStyle='#243632';mc.fillRect(0,0,230,164);const sx=4.4,sy=3.9;mc.fillStyle='#43534a';mc.fillRect(19*sx,0,12*sx,160);mc.fillRect(0,16*sy,220,8*sy);for(const o of sim.objects){mc.fillStyle=o.hp>0?'#87917b':'#526152';mc.fillRect((o.x-o.w/2)*sx,(o.y-o.d/2)*sy,Math.max(2,o.w*sx),Math.max(2,o.d*sy));}mc.strokeStyle='#cbb77b';mc.beginPath();mc.arc(40*sx,18*sy,14,0,7);mc.stroke();for(const u of sim.units)if(u.alive&&visible(u)){mc.fillStyle=u.team?'#d2947d':'#a8d5be';mc.beginPath();mc.arc(u.x*sx,u.y*sy,selected.includes(u.id)?3:2,0,7);mc.fill();}if(sim.tank){mc.fillStyle='#dfc37f';mc.fillRect(sim.tank.x*sx-4,sim.tank.y*sy-3,8,6);}const view=unproject(W/2,(H-95)/2);mc.strokeStyle='#d6d9b333';mc.strokeRect(view.x*sx-36,view.y*sy-24,72,48);}
/* How far in and out the camera goes, in what the screen shows rather than as a multiple of
   whatever fits the map. The limits used to be 0.6-2.5 times the whole-map view, so the closest you
   could get depended on the size of the map: on a 640 m valley that was about 3 pixels a metre and
   a man was a speck. In is now 64 pixels a metre on every map, close enough to read a body; out is
   a third of the whole-map view, so the map can be seen with room round it. */
const ZOOM_IN_PX_PER_METRE=64,ZOOM_OUT=.35;
function zoomLimits(){const base=scale()/zoom;return{min:ZOOM_OUT,max:Math.max(2.5,ZOOM_IN_PX_PER_METRE/Math.max(.01,base))};}
/* Zoom about a point on the screen — the cursor for the wheel, the middle for the buttons — so
   the ground under it stays under it. On a large map, zooming about the middle threw whatever you
   were looking at off the screen. */
function zoomAt(z     ,sx=W/2,sy=H*.49){
 const lim=zoomLimits(),next=clamp(z,lim.min,lim.max);
 if(next===zoom)return;
 const anchor=unproject(sx,sy);
 zoom=next;
 const p=project(anchor.x,anchor.y);
 pan.x+=sx-p.x;pan.y+=sy-p.y;
}
function sync(){const time=Math.floor(sim.time);$('#clock').textContent=`${String(Math.floor(time/60)).padStart(2,'0')}:${String(time%60).padStart(2,'0')}`;$('#state').textContent=paused?'OPERATIONS PAUSED':'ENGAGEMENT LIVE';$('#pause').innerHTML=paused?'▶ <span>'+(sim.time?'RESUME':'BEGIN')+'</span>':'Ⅱ <span>PAUSE</span>';$('#capture').style.width=sim.capture*100+'%';for(const li of $$('#objectives li'))li.classList.toggle('done',sim.objectives[li.dataset.key]);for(const [name,prefix]of [['ALPHA','alpha'],['BRAVO','bravo']]){const us=sim.units.filter((u     )=>u.squad===name&&u.alive);$('#'+prefix+'Count').textContent=String(us.length).padStart(2,'0');$('#'+prefix+'Bar').style.width=us.reduce((s     ,u     )=>s+u.hp,0)/5+'%';$('#'+prefix+'Status').textContent=us.some((u     )=>u.suppression>.65)?'PINNED · SEEKING COVER':us.length+' OPERATORS · '+(us.some((u     )=>u.path.length)?'MOVING':'WEAPONS READY');}$('#tankBar').style.width=(sim.tank?Math.max(0,sim.tank.hp)/sim.tank.maxHp*100:0)+'%';$('#tankStatus').textContent=!sim.tank?'NO ARMOUR ATTACHED':sim.tank.hp>0?'MOBILE COVER · '+Math.ceil(sim.tank.hp/sim.tank.maxHp*100)+'% HULL':'DISABLED';$('#reports').innerHTML=sim.events.slice(0,3).map((e     )=>`<div class="report"><b>${e.title}</b><time>${Math.floor(e.time/60)}:${String(Math.floor(e.time%60)).padStart(2,'0')}</time><p>${e.body}</p></div>`).join('');$('#perf').textContent=Math.round(1000/frameMs)+' FPS';if(sim.result){$('#result').classList.remove('hidden');$('#resultTitle').textContent=sim.result==='VICTORY'?'District secured.':'The advance ends here.';$('#resultText').textContent=`${sim.units.filter((u     )=>u.team===0&&u.alive).length} operators survived. ${sim.stats.shots} rounds fired. ${sim.stats.penetrations} penetrations. Elapsed time ${$('#clock').textContent}. Redeploy to try a different approach.`;}}
function select(ids     ){selected=ids;for(const card of $$('.unit-card'))card.classList.toggle('selected',card.dataset.squad==='KESTREL'?ids.includes('tank'):sim.units.some((u     )=>ids.includes(u.id)&&u.squad===card.dataset.squad));const groups=[...new Set(sim.units.filter((u     )=>ids.includes(u.id)).map((u     )=>u.squad))];const vehicleNames=(sim.vehicles||[]).filter((v     )=>ids.includes(v.id)).map((v     )=>((sim.vehicleClass&&sim.vehicleClass(v).name)||'Vehicle').toUpperCase());$('#selectionLabel').textContent=([...vehicleNames,...groups].join(' + ')||'NO UNITS')+' / '+ids.length+' SELECTED';const units=sim.units.filter((u     )=>ids.includes(u.id));$('#roe').textContent=units.length&&units.every((u     )=>u.roe==='hold')?'HOLD FIRE':'ENGAGE AT WILL';}
function setOrder(kind     ){order=kind;$$('[data-order]').forEach(b=>b.classList.toggle('active',b.dataset.order===kind));$('#orderHint').textContent=kind==='cover'?'CLICK TOWARD THE THREAT · SOLDIERS CHOOSE COVER':kind==='suppress'?'CLICK A POSITION TO LAY SUPPRESSIVE FIRE':kind==='flank'?'CLICK A DESTINATION · APPROACH VIA AN OFFSET ROUTE':'CLICK GROUND TO '+kind.toUpperCase()+' · RIGHT-CLICK TO MOVE';if(kind==='escort'||kind==='hold'){sim.command(selected,kind);$('#orderHint').textContent=kind==='escort'?'ESCORT ORDERED · MOVE KESTREL ALONG THE STREET':'HOLDING POSITION';sync();}}
$$('.unit-card').forEach(b=>b.onclick=()=>select(b.dataset.squad==='KESTREL'?['tank']:sim.units.filter((u     )=>u.squad===b.dataset.squad&&u.alive).map((u     )=>u.id)));$$('[data-order]').forEach(b=>b.onclick=()=>setOrder(b.dataset.order));$('#roe').onclick=()=>{const us=sim.units.filter((u     )=>selected.includes(u.id)),hold=us.some((u     )=>u.roe!=='hold');us.forEach((u     )=>u.roe=hold?'hold':'free');select(selected);};
function pause(){paused=!paused;if(audioOn)enableAudio();sync();}$('#pause').onclick=pause;$('#speed').onclick=()=>{speed=speed===1?2:speed===2?.5:1;$('#speed').textContent=speed+'×';};
function reset(){sim=new Simulation();sim.onSound=playSound;paused=true;acc=0;select([0,1,2,3,4]);setOrder('move');$('#result').classList.add('hidden');sync();}$('#restart').onclick=reset;$('#again').onclick=reset;
$('#help').onclick=()=>{paused=true;$('#briefing').classList.remove('hidden');sync();};$('#closeBrief').onclick=()=>$('#briefing').classList.add('hidden');$('#rotateL').onclick=()=>rotation-=Math.PI/2;$('#rotateR').onclick=()=>rotation+=Math.PI/2;$('#zoomIn').onclick=()=>zoomAt(zoom*1.25);$('#zoomOut').onclick=()=>zoomAt(zoom/1.25);$('#home').onclick=()=>{pan={x:0,y:0};zoom=1;rotation=0;};$('#debug').onclick=()=>{debug=!debug;$('#debug').style.color=debug?'#dfbe7b':'';};
canvas.oncontextmenu=(e     )=>e.preventDefault();canvas.addEventListener('pointerdown',(e     )=>{canvas.setPointerCapture(e.pointerId);pointer={x:e.clientX,y:e.clientY,button:e.button};drag={x:e.clientX,y:e.clientY};});canvas.addEventListener('pointermove',(e     )=>{mouse={x:e.clientX,y:e.clientY};if(pointer&&pointer.button===1){pan.x+=e.clientX-drag.x;pan.y+=e.clientY-drag.y;}drag={x:e.clientX,y:e.clientY};});canvas.addEventListener('pointerup',(e     )=>{if(!pointer)return;const delta=Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y);if(pointer.button===0&&delta>7){const minX=Math.min(pointer.x,e.clientX),maxX=Math.max(pointer.x,e.clientX),minY=Math.min(pointer.y,e.clientY),maxY=Math.max(pointer.y,e.clientY);select(sim.units.filter((u     )=>{const p=project(u.x,u.y,.5);return u.alive&&ours(u.team)&&p.x>=minX&&p.x<=maxX&&p.y>=minY&&p.y<=maxY;}).map((u     )=>u.id));}else if(pointer.button!==1){const world=unproject(e.clientX,e.clientY),found=[...sim.units.filter((u     )=>u.alive&&ours(u.team)),...(sim.vehicles||[sim.tank]).filter((v     )=>v&&ours(v.team)&&v.hp>0)].filter(u=>{const p=project(u.x,u.y,u.vehicle?1:.6);return Math.hypot(p.x-e.clientX,p.y-e.clientY)<(u.vehicle?22:13);}).sort((a,b)=>dist(a,world)-dist(b,world))[0];if(e.button===0&&found)select(e.shiftKey?[...new Set([...selected,found.id])]:[found.id]);else if(world.x>1&&world.x<(sim.map?.w||50)-1&&world.y>1&&world.y<(sim.map?.h||40)-1){sim.command(selected,e.button===2?'move':order,world);sync();}}pointer=null;});canvas.addEventListener('wheel',(e     )=>{e.preventDefault();const r=canvas.getBoundingClientRect();zoomAt(zoom*Math.exp(-e.deltaY*.001),e.clientX-r.left,e.clientY-r.top);},{passive:false});mini.onclick=(e     )=>{const r=mini.getBoundingClientRect(),p={x:(e.clientX-r.left)/r.width*52.3,y:(e.clientY-r.top)/r.height*42.05};const screen=project(p.x,p.y);pan.x+=W/2-screen.x;pan.y+=(H-95)/2-screen.y;};
addEventListener('keydown',(e     )=>{if(e.target .matches('input,select'))return;if(e.target .tagName==='BUTTON')e.target .blur();keys.add(e.code);if(e.repeat)return;if(e.code==='Space'){e.preventDefault();pause();}
/* The map's own keys (the orders M C F G T H; Q and E to turn it, V, Home) are the map's alone. With Shift, Ctrl, Alt or
   the system key held they are another piece's (Shift-C the console, Shift-H the hand, Ctrl-F the page's find), and in a
   man's eyes, under a film that fills the screen or with the free camera flying, the map is out of sight and the keys
   are the view's, as command-ui.ts's order keys stand aside. They had taken every one of these: Shift-C set COVER as it
   opened the console, and T or Shift-T, or H watching a man, ordered the selected men to escort or to hold, since
   those two orders go out as the key is pressed (decided 2026-12-07). */
const Wn     =window,inView=(Wn.CinderPOV&&Wn.CinderPOV.active&&Wn.CinderPOV.active())||(Wn.CinderKeys&&Wn.CinderKeys.covered&&Wn.CinderKeys.covered()),
 plain=!e.shiftKey&&!e.ctrlKey&&!e.altKey&&!e.metaKey,
 mapKeys=plain&&!inView&&!(Wn.CinderAirView&&Wn.CinderAirView.full&&Wn.CinderAirView.full())&&!(Wn.CinderFreeCam&&Wn.CinderFreeCam.active&&Wn.CinderFreeCam.active());
const map     ={KeyM:'move',KeyC:'cover',KeyF:'suppress',KeyG:'flank',KeyT:'escort',KeyH:'hold'};if(map[e.code]&&mapKeys)setOrder(map[e.code]);/* 1 to 9: the section card in that place along the bottom (The brief 7.298). The keys had named the first map's cards,
   so in a generated battle 3 looked for KESTREL, found nothing and threw. Shift is the deck's (Shift+7 to 0, shapes); in
   a man's eyes, or under a film that fills the screen, the keys are the view's, as the deck's are (command-ui.ts). */
const digit=/^Digit([1-9])$/.exec(e.code);
if(digit&&!inView&&plain){const card=$$('.unit-card[data-squad]')[+digit[1]-1];if(card)card.click();}if(mapKeys){if(e.code==='KeyQ')rotation-=Math.PI/2;if(e.code==='KeyE')rotation+=Math.PI/2;if(e.code==='KeyV')$('#debug').click();if(e.code==='Home')$('#home').click();}if(e.code==='Escape'){$('#briefing').classList.add('hidden');setOrder('move');}});addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();if(!sim.autoplay)paused=true;sync();});
// Procedural spatial audio. Every buffer is synthesised by gunaudio.js from an explicit
// parameter set: no external samples, streaming, recording, or licence obligations.
function enableAudio(){if(!audio){const ac=new AudioContext(),player=new CinderGunAudio.Player(ac,{volume:savedVolume,variations:5,environment:'district'});audio={ac,player};player.prime(Object.values     (CinderSim.Simulation.weaponProfiles||{}).map(w=>w.sound));}audio.ac.resume();}
$('#audio').onclick=()=>{audioOn=!audioOn;if(audioOn)enableAudio();$('#audio').textContent=audioOn?'♫ AUDIO ON':'♫ AUDIO OFF';if(!audioOn)window.CinderRadio?.stop();};
$('#audio').textContent='♫ AUDIO ON';
addEventListener('pointerdown',()=>{if(audioOn)enableAudio();},{once:true});
addEventListener('keydown',()=>{if(audioOn)enableAudio();},{once:true});
/* Master level, remembered between sessions. */
const savedVolume=(()=>{try{const v=localStorage.getItem('cinderline.volume');return v===null?.55:clamp(+v,0,1);}catch(e){return .55;}})();
const volumeSlider=$('#volume');
if(volumeSlider){volumeSlider.value=Math.round(savedVolume*100);
 volumeSlider.title='Audio level '+Math.round(savedVolume*100)+'%';
 volumeSlider.oninput=()=>{const v=clamp(volumeSlider.value/100,0,1);
  volumeSlider.title='Audio level '+Math.round(v*100)+'%';
  try{localStorage.setItem('cinderline.volume',String(v));}catch(e){}
  if(audio&&audio.player)audio.player.setVolume(v);};}
// The listener is the camera: screen centre in world metres.
function listenerAt(){return unproject(W/2,(H-95)/2);}
function placement(p     ){const listener=listenerAt();return{distance:dist(listener,p),occluded:!!sim.ray({x:p.x,y:p.y,z:1.5},{x:listener.x,y:listener.y,z:1.5}),pan:clamp((project(p.x,p.y).x-W/2)/(W*.45),-1,1),indoor:!!p.indoor,
 // Bearing from the source to the listener, which is what a Doppler shift needs.
 dx:listener.x-p.x,dy:listener.y-p.y};}
function shotKey(type     ,p     ){return CinderGunAudio.PRESETS[p.soundKey]?p.soundKey:type==='rocket'?'launcher_placeholder':type==='mg'?'m249_556':'m4a1_556';}
/* Supersonic crack. A round passing near the listener arrives as a shock wave BEFORE the
   muzzle blast, because the bullet outruns its own report. Heard only downrange of the
   muzzle and only near the trajectory, so a shooter beside you gives blast without crack. */
function ballisticCrack(p     ,place     ){
 if(p.angle==null||!audio)return;
 const profile=CinderSim.Simulation.weaponProfiles?.[p.weaponId],speed=profile?.speed||880;
 if(speed<=CinderGunAudio.SPEED_OF_SOUND)return;
 const listener=listenerAt(),dx=Math.cos(p.angle),dy=Math.sin(p.angle),ex=listener.x-p.x,ey=listener.y-p.y;
 const along=ex*dx+ey*dy;                                       // metres downrange of the muzzle
 if(along<=2||along>1000)return;                                // behind the muzzle, or beyond reach
 const miss=Math.hypot(ex-along*dx,ey-along*dy);
 if(miss>26)return;                                             // outside the audible shock cone
 const when=audio.ac.currentTime+along/speed+miss/CinderGunAudio.SPEED_OF_SOUND;
 audio.player.crack({miss,distance:miss,pan:place.pan,when,skipDelay:true,volume:clamp(1-miss/32,0,1)});
}
function playSound(type     ,p     ){
 if(!audioOn||!audio)return;
 const player=audio.player,place=placement(p);
 if(place.distance>1400)return;                                 // past audibility, not past the map
 // Supporting fire has its own synthesis (distant battery, incoming, aircraft, gun run).
 if(window.CinderSupportAudio&&CinderSupportAudio.handles(type))
  return void CinderSupportAudio.play(type,p,place,audio);
 /* A detonation is not a rifle shot. Its size comes from the blast scale the simulation used
    (a grenade is well under one, a 152 mm shell is nearly four), and it carries an order of
    magnitude further before it halves — `reference` is what stops a shell landing sixty metres
    away from arriving quieter than the man firing next to you. */
 if(type==='blast'){
  const size=clamp(1.25*(p.size||p.blastScale||1),.3,4);
  shakeScreen(size,place.distance);
  return void player.explosion(Object.assign({size,volume:clamp(.85+size*.16,.8,1.5),
   reference:90+size*70},place));
 }
 /* Thunder. It is an explosion as far as the synthesiser is concerned, but a very large and
    very distant one: the reference distance is what stops a strike four kilometres away being
    attenuated into silence, and the size is what makes a strike on the field a crack rather
    than a roll. */
 if(type==='thunder')return void player.explosion(Object.assign({size:clamp(p.size||2,.6,4),
  volume:clamp(.5+(p.size||2)*.2,.4,1.3),reference:900},place,{distance:Math.min(place.distance,900)}));
 if(type==='impact')return void player.impact(p.material,Object.assign({volume:.5},place));
 if(type==='ricochet')return void player.ricochet(p.material,Object.assign({volume:.55},place));
 if(type==='reload')return void player.reload(shotKey(type,p),Object.assign({volume:.85},place));
 if(type==='scream')return void player.scream(p.voice||'male',Object.assign({volume:p.volume==null?1:p.volume,rate:p.rate},place));
 if(type==='hush')return;       // (Cut off 7.347) not a sound: a man's voices stopped (sound-tap.js)
 // A tank gun is loud enough that distance attenuation alone undersells it.
 player.shot(shotKey(type,p),Object.assign({volume:type==='cannon'?1.25:1},place));
 if(type!=='rocket')ballisticCrack(p,place);
}
/* Continuous vehicle voices. Unlike a gunshot these are not events: each live vehicle
   holds an engine loop for as long as it is on the field, with track clatter layered on
   while it is actually moving and a turret whine while the turret is actually slewing.
   Playback rate carries engine speed, so a vehicle under load reads lower and busier. */
function updateVehicleAudio(){
 if(!audio||!sim.vehicles||!audio.player.loop)return;
 const player=audio.player;
 for(const v of sim.vehicles){
  const id='veh:'+v.id;
  const gone=!audioOn||v.editorRemoved||v.hp<=0||v.destroyed||!v.alive;
  if(gone){player.stopLoop(id);continue;}
  const place=placement(v);
  if(place.distance>460){player.stopLoop(id);continue;}
  const heavy=(sim.vehicleClass?sim.vehicleClass(v).key:'carrier')==='tank'?'heavy':'light';
  const mobility=sim.vehicleMobility?sim.vehicleMobility(v):1;
  const load=(v.path&&v.path.length?1:0)*mobility;
  player.loop(id,'engine',Object.assign({variant:heavy,volume:.55,rate:.82+load*.4},place));
  if(load>.05)player.loop(id,'tracks',Object.assign({variant:heavy,volume:.5*load,rate:.78+load*.5},place));
  else player.stopLoop(id,'tracks');
  if((v.turretSlew||0)>.05)player.loop(id,'traverse',Object.assign({variant:heavy,volume:.34},place));
  else player.stopLoop(id,'traverse');
 }
}
sim.onSound=playSound;
/* Engine 6.0 — the frame (draw-tween.js). Each step is bracketed so that the drawing can put everything between
   the last two, by how far the clock has got towards the next (`acc/h`), and stepping has a budget of wall time a
   frame: one step whenever one is due, another only while it fits in STEP_BUDGET_MS, and what the clock still owes
   after that is let go. A battle the machine cannot step in real time used to take up to ten steps a frame — at
   50 ms a step that was a picture every 150 ms, jumping three steps at a time — and now plays in even slow motion,
   a step or so a picture. The battle is the same one: every step is the same fixed `h`, in the same order; only how
   much of it is shown per second of the wall changes. `simRate` is battle seconds per wall second, shown beside
   LIVE in the top bar when the battle is behind (district.js sync). Fast forward asks for more battle a second, so it gets a
   bigger budget (up to three times), and pays for it in frames. The blast and fire effects run on the battle's clock
   as it is drawn, so that in slow motion they are slowed with everything else.
   `simKept` is the share of the battle time the clock asked for that was not let go: under 1 only when the budget
   let some go, which is the machine. A browser that gives the page few frames (a hidden or covered pane, the watchdog
   below driving four a second) slows the battle too, since a frame moves it on at most 80 ms, but every step asked
   for is taken: the top bar said 'this machine cannot step it faster' at 0.23 of real time with the step taking 3 ms
   of its 12 (Engine 6.0 review).
   The budget is 45 ms, not the 12 it was first given. At 12 a big battle got one step a picture whatever the step
   cost: a 335-man skirmish on a loaded machine went from 0.40 of real time to 0.26 for 7.7 pictures a second instead
   of 4.9. A nasty battle is wanted at speed as well as smooth, so stepping now takes as much of the frame as still
   leaves about fifteen pictures a second once the drawing's 20-25 ms is added, and only then lets the clock's debt go. */
const STEP_BUDGET_MS=45,STEP_TALLY={battle:0,wall:0,asked:0,dropped:0},STEP_RING       =[];let simRate=1,simKept=1,fxClock     =null,STEP_SIM     =null,STEP_MS=0,STEP_MS_LAST=0;/* the time the page was hidden since the last frame: no frame comes then, and it is not the battle being slow */let hiddenAt=0,hiddenFor=0;document.addEventListener('visibilitychange',()=>{const t=performance.now();if(document.hidden)hiddenAt=t;else if(hiddenAt){hiddenFor+=(t-hiddenAt)/1000;hiddenAt=0;}});function takeHidden(){const x=hiddenFor;hiddenFor=0;return x;}
let uiTime=0;function frame(now     ){const wallDt=(now-last)/1000,elapsed=Math.max(0,Math.min(window.CinderTape&&CinderTape.sim===sim?.25:.08,wallDt));/* (one fought beforehand has nothing to work out, so it keeps its pace down to four pictures a second) */last=now;frameMs=frameMs*.95+elapsed*1000*.05;const ps=elapsed*400;if(keys.has('KeyW')||keys.has('ArrowUp'))pan.y+=ps;if(keys.has('KeyS')||keys.has('ArrowDown'))pan.y-=ps;if(keys.has('KeyA')||keys.has('ArrowLeft'))pan.x+=ps;if(keys.has('KeyD')||keys.has('ArrowRight'))pan.x-=ps;const TW=window.CinderTween;/* A battle fought on its own thread (ghost-thread.ts): each step is the worker's, laid on the battle drawn here when it has come; one that has not yet waits for the next frame. *//* (Already fought 7.407) A battle fought beforehand (fought-play.ts) is laid step by step in the same way, from its file; it has a word of each frame, paused or not, and says how much battle it lays at once. */const TP=window.CinderTape&&CinderTape.sim===sim?CinderTape:null,TH=TP||(window.CinderThread&&CinderThread.sim===sim?CinderThread:null);if(TP)TP.frame();/* A battalion's fight steps at thirty (battle-scale.js). */const h=TP&&TP.h||sim.stepSeconds||1/60;if(!paused){/* the duel yard's slow motion (duel-yard.js sets sim.timeScale; request I-m1): wall time per battle second only */const ts=sim.timeScale>0&&sim.timeScale<1?sim.timeScale:1;acc+=elapsed*speed*ts;STEP_TALLY.asked+=elapsed*speed*ts;if(TW){const r=TW.runSteps(acc,h,STEP_BUDGET_MS*Math.min(3,Math.max(1,speed)),10,()=>performance.now(),TH?()=>{if(!TH.due())return false;TW.before(sim);TH.lay();TW.after(sim);}:()=>{TW.before(sim);sim.step(h);TW.after(sim);});acc=r.acc;if(r.n)simMs=r.ms/r.n;STEP_MS=r.ms;STEP_TALLY.battle+=r.n*h;STEP_TALLY.dropped+=r.dropped;}else{const start=performance.now();let n=0;while(acc>=h&&n<10){sim.step(h);acc-=h;n++;}STEP_MS=performance.now()-start;simMs=STEP_MS/Math.max(1,n);STEP_TALLY.battle+=n*h;}/* The top bar's speed: the battle's seconds over the wall's, over the last ten seconds (STEP_RING, in buckets of half a second or a frame). A frame's wall counts up to a quarter of a second more than the steps of the frame before it took, so a frame that waited on the battle counts whole and one the page spent drawing or loading does not; the time the page was hidden is left out. It counted a quarter of a second at most, and closed its window at half a second: a big battle's steps are uneven, a quick run and then one of seconds, which a frame fought on the page waits for and the page lays in a bunch when the battle is fought on its own core, so it read 0.21 to 0.40× going at 0.074× (906 men, fought on the page) and 0.00 to 0.24× at 0.058× (on its own core). *//* (a new battle starts a fresh window: the frame after a launch waited for its setup, which is not the battle being slow) */if(STEP_SIM!==sim){STEP_SIM=sim;STEP_RING.length=0;STEP_TALLY.battle=STEP_TALLY.wall=STEP_TALLY.asked=STEP_TALLY.dropped=0;takeHidden();simRate=1;simKept=1;}else STEP_TALLY.wall+=Math.max(0,Math.min(wallDt-takeHidden(),.25+STEP_MS_LAST/1000));STEP_MS_LAST=STEP_MS;STEP_MS=0;if(STEP_TALLY.wall>=.5){STEP_RING.push({battle:STEP_TALLY.battle,wall:STEP_TALLY.wall,asked:STEP_TALLY.asked,dropped:STEP_TALLY.dropped});STEP_TALLY.battle=STEP_TALLY.wall=STEP_TALLY.asked=STEP_TALLY.dropped=0;let b=0,w=0,a=0,d=0;for(const x of STEP_RING){b+=x.battle;w+=x.wall;a+=x.asked;d+=x.dropped;}while(STEP_RING.length>1&&w-STEP_RING[0].wall>=10){const x=STEP_RING.shift();b-=x.battle;w-=x.wall;a-=x.asked;d-=x.dropped;}simRate=b/w;simKept=a>0?1-d/a:1;}}let fxDt=elapsed*speed*(sim.timeScale>0&&sim.timeScale<1?sim.timeScale:1);if(TW){TW.frame(sim,acc/h,h);const t=TW.valid?TW.time:null;if(t!=null&&fxClock!=null&&t>=fxClock&&t-fxClock<.25)fxDt=t-fxClock;fxClock=t;}if(!paused){if(typeof updateBlastFX==='function')updateBlastFX(fxDt);if(typeof updateFireFX==='function')updateFireFX(fxDt);}/* (on the way to another moment of it the last picture stays) */if(!TP||!TP.still)render();/* The infected as rows of the store (Stage 2, z-draw.js): on the 2D map when the GPU is not drawing it, and on the minimap; with no store, nothing. */if(sim.Z&&window.CinderZDraw)CinderZDraw.overlay(ctx,mc,sim,{project,W,H,k:scale(),sees:window.CinderGL&&CinderGL.sees||null},{sx:230/sim.map.w,sy:164/sim.map.h},!!(window.CinderGL&&CinderGL.active));/* Stage 2's draw layers (draw-layers.js): nothing registered, nothing drawn. */if(window.CinderDrawLayers&&CinderDrawLayers.count)CinderDrawLayers.overlay(ctx,mc,sim,{project,unproject,W,H},{sx:230/sim.map.w,sy:164/sim.map.h});if(now-uiTime>200){sync();updateVehicleAudio();uiTime=now;}scheduleFrame();}
/* One animation frame in flight at a time, and a watchdog behind it. A loop that runs only on animation
   frames stops dead wherever the browser withholds them — an embedded preview pane, a window the
   compositor believes is covered — and the game then shows whatever it drew last, which can be the
   default battle from before the random start replaced it. When no frame has run for a quarter of a
   second while the page is on screen, a timer drives them until animation frames come back. */
/* A frame that throws must not end the loop: the first frames can run while later scripts are still loading
   (drawRelief in battlefield-ui.js, 2026-12-06), and with the next frame asked for only at the end of frame()
   one throw froze the page. The error is reported once per message, not every frame. */
let frameQueued=false;const frameErrs=new Set        ();function scheduleFrame(){if(frameQueued)return;frameQueued=true;requestAnimationFrame(t=>{frameQueued=false;try{frame(t);}catch(e     ){const m=String(e&&e.stack||e);if(!frameErrs.has(m)){frameErrs.add(m);console.error(e);}scheduleFrame();}});}
setInterval(()=>{if(document.visibilityState!=='hidden'&&performance.now()-last>250)frame(performance.now());},40);
sync();scheduleFrame();
window.cinderline={get sim(){return sim;},project,unproject,select,setOrder,get paused(){return paused;},pause,reset};
               