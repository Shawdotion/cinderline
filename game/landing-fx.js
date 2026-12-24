/* GENERATED from src/landing-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Landfall 3.2 — drawing the beach. Read-only: nothing in this file changes any state.

   THE GROUND. The sea bottom, the wet sand the tide has just left and the dry sand up to the wall are
   painted into the district texture, under everything else: the bottom darkens with depth, the wet sand
   is darker than the dry, and there is a wrack line where the last tide stopped.

   THE WATER. The simulation lowers the ground under the sea (landing.js), so the terrain dips; the
   surface is drawn over it at sea level, as translucent tiles that are more opaque the deeper the
   water under them — a man wading shows only from the waist up, and a craft sits in it. The surf is a
   few bands of foam running up the shelf and fading, on the wall clock (it is the sea, not the battle).

   THE CRAFT. A flat steel box with high sides, the coxswain's shelter at the stern and the ramp at the
   bow — up on the run in, down on the sand while the men come off it — and the helmets of the men still
   in it. A craft that has been hit sits low in the water with its ramp down, dark.

   Shores 5.9: a generated coast is painted in its own colours (coral sand and a reef flat, pebbles, shingle), row by
   row; hovercraft, fast boats and uncrewed boats are drawn as what they are; and the landing's helicopters fly. */
(function(){
'use strict';
if(typeof rebuildDistrict!=='function')return;

/* ---- the ground --------------------------------------------------------------------------------- */

const previousDistrict=rebuildDistrict;
rebuildDistrict=function(){
 previousDistrict();
 const sh=sim.shore;
 if(!sh||typeof districtTexture==='undefined')return;
 const c=districtTexture.getContext('2d'),sx=2048/sim.map.w,sy=1536/sim.map.h,h=sim.map.h;
 let seed=((sim.operationSeed|0)^0x5eab)>>>0;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const step=.5;
 /* A generated coast (Shores 5.9) has its own colours — coral sand, pebbles, shingle — its own deep line row by row, and
    perhaps a reef flat; the first beach is as it was. */
 const K=sim.coastPlanned&&sim.coastPlanned.K,PA=K&&K.paint||{};
 const col={bottom:PA.bottom||'#35524f',bottom2:PA.bottom2||'#4b6962',wetLow:PA.wetLow||'#7f8468',wet:PA.wet||'#958d6e',edge:PA.edge||'#a59676',
  dry0:PA.dry0||'#bfae86',dry1:PA.dry1||'#cfbd92',dry2:PA.dry2||'#d6c69c'};
 const row=(y     )=>Math.max(0,Math.min(sh.n-1,Math.round(y/sh.step)));
 for(let y=0;y<=h;y+=step){
  const line=sh.line(y),sand=sh.sandTo(y);
  const deep=sh.rows?sh.deep[row(y)]:sh.deep;
  const g=c.createLinearGradient(0,0,line*sx,0);
  g.addColorStop(0,col.bottom);g.addColorStop(Math.max(.01,Math.min(.95,deep/line)),col.bottom2);g.addColorStop(.8,col.wetLow);g.addColorStop(1,col.wet);
  c.fillStyle=g;c.fillRect(0,y*sy,line*sx+1,step*sy+1);
  /* A reef: the flat of coral from its edge in to the foot of the beach, pale under the shallow water. */
  if(sh.rows&&PA.reef&&sh.reefX[row(y)]<line){
   const rx=sh.reefX[row(y)];
   c.fillStyle=PA.reef;c.fillRect(rx*sx,y*sy,(line-rx-2)*sx,step*sy+1);
   c.fillStyle='#8f8a7488';c.fillRect(rx*sx,y*sy,1.2*sx,step*sy+1);
  }
  c.fillStyle=col.edge;c.fillRect(line*sx,y*sy,5*sx,step*sy+1);
  const dry=c.createLinearGradient((line+5)*sx,0,sand*sx,0);
  dry.addColorStop(0,col.dry0);dry.addColorStop(.12,col.dry1);dry.addColorStop(1,col.dry2);
  c.fillStyle=dry;c.fillRect((line+5)*sx,y*sy,(sand-line-5)*sx,step*sy+1);
  /* A soft edge into the ground behind the wall. */
  c.fillStyle=col.dry1+'55';c.fillRect(sand*sx,y*sy,3*sx,step*sy+1);
 }
 /* Grain on the sand and ripples on the bottom — and on a reef, the heads of coral. */
 for(let i=0;i<26000;i++){
  const y=rand()*h,line=sh.line(y),x=rand()*sh.sandTo(y);
  const reef=sh.rows&&PA.reef&&x>sh.reefX[row(y)]&&x<line;
  c.fillStyle=reef?(i%2?'#9c937466':'#d8d0b466'):x<line?(i%2?'#2f4a4722':'#6e7a6522'):(i%3?col.dry0+'55':col.dry2+'55');
  c.fillRect(x*sx,y*sy,1+rand()*(reef?3:4),1+rand()*2);
 }
 /* The wrack line: weed and wood where the last tide stopped. */
 c.strokeStyle='#6d6450aa';c.lineWidth=2.2;c.beginPath();
 for(let y=0;y<=h;y+=1){const x=sh.line(y)+4.6+Math.sin(y*.9)*.4;y?c.lineTo(x*sx,y*sy):c.moveTo(x*sx,y*sy);}
 c.stroke();
};

/* ---- the water ---------------------------------------------------------------------------------- */

const G=()=>window.CinderGL&&window.CinderGL.active&&window.CinderGL.api?window.CinderGL.api:null;
function drawWater(){
 const sh=sim.shore,A=G();
 if(!sh||!A)return;
 const t=performance.now()/1000,h=sim.map.h;
 /* The sea is a surface now (Hunters 4.2, water.js), drawn with everything else and seen from a man's eye as
    well as from the map — the wash round the men standing in it included. */
 if(window.CinderWater&&CinderWater.active())return;
 const deep=A.col('#2a5360b0'),mid=A.col('#3b7078'+'80'),shallow=A.col('#6a979250');
 /* Soft, mottled blobs (decal kind 1), overlapping several deep so no edge shows, a shade per depth;
    the last row stops short of the water's edge and the shallows go clear over the sand. */
 for(let y=0;y<h+3;y+=3.1){
  const line=sh.line(y);
  for(let x=0;x<line-1.2;x+=3.3){
   const d=sim.seaDepth?sim.seaDepth(Math.min(x,line-.1),y):1;
   const c=x<sh.deep?deep:d>.45?mid:shallow;
   const r=Math.min(4.4,(line-x)*1.1+.8);
   A.groundDecal(x+((y*7)%3-1)*.6,y,r,r,0,c,1,x*7+y,1,0,0,.02);
  }
 }
 /* The surf: three bands of foam running up the shelf and fading as they reach the sand. */
 const foam=[A.col('#f4f6f2c0'),A.col('#eef2eea0'),A.col('#e8eeea80')];
 for(let k=0;k<3;k++){
  const phase=((t*.11+k/3)%1);
  for(let y=2;y<h;y+=3.2){
   const line=sh.line(y),x=line-7.5+phase*7.2+Math.sin(y*.37+k)*.5;
   const fade=Math.max(0,1-Math.abs(phase-.62)*1.9);
   if(fade<.05)continue;
   /* Along the shore (u along y), thin across it, broken up: not every stretch breaks at once. */
   const len=1.2+((Math.sin(y*1.7+k*2.1)+1)*.9);
   if(Math.sin(y*.83+k*1.9+t*.07)<-.35)continue;
   A.groundDecal(x,y,len,.16+phase*.12,Math.PI/2,foam[k],4,y+k,fade,0,0,.035);
  }
 }
 /* Wash round the men in the water and the craft. */
 for(const u of sim.units){
  if(!u.alive&&!u.incapacitated||u.mounted||u.x>sh.lineMax)continue;
  const d=sim.seaDepth?sim.seaDepth(u.x,u.y):0;
  if(d<.12)continue;
  const D=drawnAt(u);A.ring(D.x,D.y,.45+.08*Math.sin(t*3+u.id),A.col('#f2f5f0b0'),.12,0);
 }
}

/* ---- the craft ---------------------------------------------------------------------------------- */

/* (Boats away) where a craft's look puts her keel (below the sea's level, m), and the frame her hull's attitude carries
   it through: the look laid out level about that keel, turned and lifted as her hull lies on the sea (gl-world.js tilt,
   the vehicles' on their bodies); her keel where her hull's is: its centre of gravity less its height along her own up */
const CRAFT_BASE=-.62;
function craftTilt(t     ,A     ){
 const v=t.hull,b=v&&v._ch,q=v&&v.chq;if(!b||!q||!A.tiltFor||!A.withTilt)return null;
 const P=drawnAt(t),yaw=drawnAngle(t)||0,R=b.R,keel=b.pz-(R[6]*b.cgx+R[7]*b.cgy+R[8]*b.cgz);
 return A.tiltFor(t,P.x,P.y,yaw,CRAFT_BASE,q,keel);
}

function craftGL(t     ,A     ){
 const P=drawnAt(t),yaw=drawnAngle(t)||0,q=A.quatYaw(yaw),sunk=t.state==='SUNK';
 const hull=A.col(sunk?'#3b3f3d':'#5c6b69'),inner=A.col(sunk?'#2e3231':'#4a5654'),dark=A.col('#2a3032');
 /* (Boats away: one with a hull of her own goes down as her hull does: drawn at her keel, not sunk by a figure) */
 const L=t.w,B=t.d,base=sunk&&!t.hull?-1.15:CRAFT_BASE;
 const at=(fx     ,fy     )=>({x:P.x+Math.cos(yaw)*fx-Math.sin(yaw)*fy,y:P.y+Math.sin(yaw)*fx+Math.cos(yaw)*fy});
 A.boxI(P.x,P.y,base,L,B,.55,q,hull);
 for(const s of [-1,1]){const p=at(0,s*(B/2-.1));A.boxI(p.x,p.y,base+.4,L-.6,.22,1.5,q,hull);}
 {const p=at(-L/2+.9,0);A.boxI(p.x,p.y,base+.4,1.6,B,1.9,q,inner);}
 {const p=at(-L/2+.7,0);A.boxI(p.x,p.y,base+2.3,.9,B*.55,.5,q,dark);}
 if(t.ramp){
  const p=at(L/2+1.05,0);A.boxI(p.x,p.y,-.45,2.1,B*.86,.14,q,inner);
 }else{
  const p=at(L/2-.12,0);A.boxI(p.x,p.y,base+.4,.24,B*.9,1.6,q,hull);
 }
 /* The men still aboard, in rows, three abreast and facing the ramp.
    (Already fought) Near enough to be made out (20 pixels a metre) they are the men themselves, as every man aboard something is drawn; further off, where
    all that shows of one over her side is his helmet, that. (The helmets went through the boat's attitude twice, here and again in disc() since it takes the
    tilt itself, and so lay under her deck: every boat ran in empty.) */
 const M=t.men||[],n=M.length,helm=A.col('#39463a'),near=n&&A.manAboard&&A.pxAt(P.x,P.y,1)>=20;
 for(let i=0;i<n;i++){
  /* (each a little off his row and his neighbour's line, as men stand who are not on parade) */
  const row=Math.floor(i/3),colm=i%3,j=M[i]*.618%1-.5,k=M[i]*.382%1-.5,p=at(L/2-1.8-row*1.15+j*.4,(colm-1)*.85+k*.22);
  if(near)A.manAboard(t,M[i],p.x,p.y,base+.55,yaw+k*.5);else A.disc(p.x,p.y,base+2.2,.15,1,helm);
 }
}
/* Shores 5.9: the craft of the other doctrines. A hovercraft is a deck on a black skirt, its two great fans at the stern
   and whatever it carries on the deck; a fast boat is a low hull on grey tubes with men crouched in it; an uncrewed boat
   the same with a mast and nobody in it. A tank lighter is the assault boat writ large (craftGL, by its own length). */
function craftKindGL(t     ,A     ){
 const P=drawnAt(t),K=t.spec||{},yaw=drawnAngle(t)||0,q=A.quatYaw(yaw),sunk=t.state==='SUNK';
 const at=(fx     ,fy     )=>({x:P.x+Math.cos(yaw)*fx-Math.sin(yaw)*fy,y:P.y+Math.sin(yaw)*fx+Math.cos(yaw)*fy});
 const L=t.w,B=t.d,helm=A.col('#39463a');
 if(K.beaches==='over'){
  const z=sunk?-.7:0;
  A.boxI(P.x,P.y,z,L,B,1,q,A.col('#26292b'));
  A.boxI(P.x,P.y,z+1,L-1,B-1.2,.35,q,A.col(sunk?'#3b3f3d':'#6d756f'));
  for(const s of [-1,1]){const p=at(-1,s*(B/2-.9));A.boxI(p.x,p.y,z+1.3,L-6,1.4,2.2,q,A.col('#5f6862'));}
  for(const s of [-1,1]){const p=at(-L/2+1.2,s*B*.22);A.boxI(p.x,p.y,z+1.3,.6,3.6,3.6,q,A.col('#2c3133'));}
  if(t.cargo&&t.cargo.length){const p=at(1.5,0);A.boxI(p.x,p.y,z+1.35,8,3.6,2.3,q,A.col('#4d5649'));}
  const n=(t.men||[]).length;
  for(let i=0;i<n;i++){const p=at(L/2-3-Math.floor(i/4)*1.1,((i%4)-1.5)*1.1);A.disc(p.x,p.y,z+2.9,.19,1.5,helm);}
  return;
 }
 if(K.beaches==='bow'){
  const z=sunk?-.8:-.25;
  A.boxI(P.x,P.y,z,L*.95,B*.7,.55,q,A.col(sunk?'#2f3332':'#3e4644'));
  const tube=A.col(sunk?'#3a3c3c':'#55595a');
  for(const s of [-1,1]){const p=at(0,s*(B/2-.25));A.boxI(p.x,p.y,z+.3,L*.92,.5,.5,q,tube);}
  {const p=at(L/2-.2,0);A.boxI(p.x,p.y,z+.3,.6,B*.6,.5,q,tube);}
  {const p=at(-L*.12,0);A.boxI(p.x,p.y,z+.5,1.1,1,1.1,q,A.col('#2c3133'));
   if(K.uncrewed)A.seg(p.x,p.y,z+1.6,p.x,p.y,z+3.3,.06,1,A.col('#1f2324'),0);}
  const n=(t.men||[]).length;
  for(let i=0;i<n;i++){const p=at(L/2-1.8-Math.floor(i/2)*1.05,((i%2)-.5)*1.1);A.disc(p.x,p.y,z+1.05,.19,1.5,helm);}
  return;
 }
 craftGL(t,A);
}
/* (One fleet 7.194) The helicopters and tilt-rotors of a landing (landing-fires.js) were drawn here as boxes with their
   rotors on them when the landing flew points of its own; every lift is now one of sim.rotors (the present day's a
   tilt-rotor, rotors.ts v22), drawn by river-fx.js as every aircraft of parts is. */
function craft2D(t     ){
 const P=drawnAt(t),yaw=drawnAngle(t)||0,L=t.w,B=t.d;
 const pts=[[L/2,B/2],[L/2,-B/2],[-L/2,-B/2],[-L/2,B/2]].map(([fx,fy])=>project(P.x+Math.cos(yaw)*fx-Math.sin(yaw)*fy,P.y+Math.sin(yaw)*fx+Math.cos(yaw)*fy,.8));
 ctx.fillStyle=t.state==='SUNK'?'#3b3f3d':'#5c6b69';ctx.strokeStyle='#2a3032';ctx.lineWidth=1;
 ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fill();ctx.stroke();
}
const craftLabel=(t     )=>{
 const n=(t.men||[]).length;
 return t.state==='SUNK'?'LANDING CRAFT HIT':t.state==='RUN_IN'?'RUNNING IN · '+n+' ABOARD':t.state==='RAMP'?'GROUNDED · RAMP GOING DOWN':
  t.state==='UNLOADING'?'RAMP DOWN · '+n+' TO COME OFF':t.state==='BACKING'?'EMPTY · BACKING OFF':'WAVE '+((t.wave||0)+1)+' · '+n+' ABOARD';
};

/* (Boats away) A craft as the page draws her in 3D: her look carried through her hull's attitude, her keel at its height;
   a craft with no hull of her own (the model off, a hovercraft, a fast boat) level on the sea at the water's own level.
   gl-world.js's transports drawer asks this first (CinderGL.craftLook): until now it drew every craft as a lorry, its
   wheels on the sea floor (gl-world.js installLate puts its drawer in front of this file's), so in deep water the craft
   ran in unseen under the sea and in the shallows only a lorry's cargo box stood out of it. */
function drawCraftGL(t     ){
 const A=G();if(!A)return false;
 let T=t.hull?craftTilt(t,A):null;
 if(!T&&A.tiltFor&&A.withTilt){
  const P=drawnAt(t),yaw=drawnAngle(t)||0,sb=sim.seaBodyAt?sim.seaBodyAt(P.x,P.y):null,lv=sb&&sb.body?sb.body.level:(sim.shore&&sim.shore.level)||0;
  T=A.tiltFor(t,P.x,P.y,yaw,CRAFT_BASE,[0,0,Math.sin(yaw/2),Math.cos(yaw/2)],lv+CRAFT_BASE);
 }
 if(T)A.withTilt(T,()=>craftKindGL(t,A));else craftKindGL(t,A);
 return true;
}
if(window.CinderGL)window.CinderGL.craftLook=(t     )=>!!(t&&t.landingCraft)&&drawCraftGL(t);
if(typeof drawTransport==='function'){
 const previousTransport=drawTransport;
 drawTransport=function(t     ){
  if(!t||!t.landingCraft)return previousTransport(t);
  if(!drawCraftGL(t))craft2D(t);
  if(typeof label==='function'){const P=drawnAt(t);label(P.x,P.y,craftLabel(t),t.state==='SUNK'?'#b97e60':'#4f889e',8);}
 };
}

/* Per frame, with everything else the overlay submits. The craft are drawn even where the tactical
   overlay would not show a transport (it asks whether one of ours can see it): they are ours. */
if(typeof appendTacticalEntries==='function'){
 const previousEntries=appendTacticalEntries;
 appendTacticalEntries=function(entries     ){
  previousEntries(entries);
  if(!sim.shore)return;
  entries.push({depth:-1e9,draw:drawWater});
 };
}
})();
