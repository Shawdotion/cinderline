/* GENERATED from src/waters.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hunters 4.2 — water on the ground: rivers, fords, the bridges over them, and what water does to a man.

   The War's rivers came onto the battlefield as squares of mud a hundred metres a side that nobody could
   stand in: drawn as mud, blocked like a wall, and no water anywhere. And the sea off the beach was a
   sea bed with a few translucent blobs over it that vanished the moment the camera came down among the
   men (water.js is the drawing). This file is the ground side of it.

   A RIVER is a channel cut into the ground along its course: steep banks, a bed well below them and the
   water at a level of its own, a little under the top of the banks — flat, because water is flat, whatever
   the ground on either side is doing. Most of it is too deep to wade: a man cannot stand in it and nothing
   can drive through it, which is what makes a river a line and a bridge the thing the whole war turns on.
   A FORD is a stretch where the bed comes up to under a metre: men can wade it, slowly, upright, and so
   can a tracked vehicle. A BRIDGE is a deck at the level of the banks, which men and vehicles cross as
   ground; a blown bridge is a gap in the middle of one.

   What water does: a man in it is slowed by its depth (thigh-deep is about half his pace, chest-deep a
   crawl), cannot lie down in it, and past about chest depth cannot be in it at all. Everything that asks
   how high the ground is — sight lines, trajectories, who is down in the channel and who is above it —
   gets the bed, under the water: a man wading the ford is lower than the bank and can be seen over.

   `sim.waterBodies` is what the drawing and the ear read: each a kind (sea, river), a level, and how deep
   the water is anywhere. landing.js adds the sea; war-battle.js and the country (country.js: the green zone's canal) add
   rivers through `addRiver`. With no rivers on a map nothing here does anything, and nothing draws from the
   battle's random stream. */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S,dist,clamp}=root.CinderSim,P=S.prototype;
const baseSetup=P.setup,baseHeight=P.heightAt,baseGround=P.groundHit,baseBlocked=P.blocked,baseMove=P.movementFactor;

const WATER={
 /* A river's profile: the water a little under the banks, the banks steep, the bed deepest mid-stream. */
 freeboard:.7,                // metres from the top of the bank down to the water
 bank:.85,                    // rise of the bank per metre away from the water's edge
 depth:[2.2,3.4],             // mid-stream depth of a river that is not a ford
 ford:{depth:.62,length:16},  // a ford: the bed up to this, over this much of the course
 /* What a man can do in it: wade at a pace that falls with the depth, and not at all past the chest. */
 wadeFrom:.25,stand:1.25,vehicle:.8,tracked:1.05,
 deckBelowBank:.15            // a bridge's deck, against the top of the bank
};
S.waterModel=WATER;

/* ---- geometry ------------------------------------------------------------------------------------- */

/* The course as segments, with how far along each starts, and a coarse grid of which segments are near
   which cell — heightAt is asked tens of thousands of times a second and must not walk the whole river. */
const GRID=8;
function prepare(sim     ,ch     ){
 const pts=ch.points;
 ch.segs=[];let along=0;
 for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<1e-6)continue;ch.segs.push({ax:a[0],ay:a[1],bx:b[0],by:b[1],len,along});along+=len;}
 ch.length=along;
 ch.reach=ch.width/2+Math.max(4,(ch.bankHeight||3)/WATER.bank)+2;
 let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
 for(const p of pts){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1]);}
 ch.bbox={x0:x0-ch.reach,y0:y0-ch.reach,x1:x1+ch.reach,y1:y1+ch.reach};
}
function index(sim     ){
 const w=Math.ceil(sim.map.w/GRID)+1,h=Math.ceil(sim.map.h/GRID)+1,g=new Array(w*h);
 for(const ch of sim.channels){
  ch.segs.forEach((s     ,i     )=>{
   const r=ch.reach+GRID;
   const i0=clamp(Math.floor((Math.min(s.ax,s.bx)-r)/GRID),0,w-1),i1=clamp(Math.floor((Math.max(s.ax,s.bx)+r)/GRID),0,w-1);
   const j0=clamp(Math.floor((Math.min(s.ay,s.by)-r)/GRID),0,h-1),j1=clamp(Math.floor((Math.max(s.ay,s.by)+r)/GRID),0,h-1);
   for(let j=j0;j<=j1;j++)for(let k=i0;k<=i1;k++)(g[j*w+k]||(g[j*w+k]=[])).push(ch,i);
  });
 }
 sim._chanIndex={w,h,g};
}
/* Nearest point of a channel's course, over the run of a cell's list that is that channel's segments:
   distance, and how far along the course that is. */
function nearestOn(ch     ,list     ,from     ,to     ,x     ,y     ){
 let best=Infinity,at=0;
 for(let n=from;n<to;n+=2){
  const s=ch.segs[list[n+1]];
  const dx=s.bx-s.ax,dy=s.by-s.ay,t=clamp(((x-s.ax)*dx+(y-s.ay)*dy)/(s.len*s.len),0,1);
  const d=Math.hypot(x-(s.ax+dx*t),y-(s.ay+dy*t));
  if(d<best){best=d;at=s.along+t*s.len;}
 }
 return{d:best,along:at};
}
/* How deep the bed is, at `d` metres from the middle of the course and `along` metres down it. */
function bedDepth(ch     ,d     ,along     ){
 const half=ch.width/2;
 if(d>=half)return 0;
 let D=ch.depth;
 for(const f of ch.fords||[]){const k=Math.abs(along-f.along);if(k<f.length/2)D=Math.min(D,f.depth+(D-f.depth)*Math.pow(k/(f.length/2),3));}
 /* A bed that shelves from the edges and is flat across the middle. */
 const q=d/half;
 return D*(1-Math.pow(q,4))+.08*(1-q);
}
/* What a channel does to the ground at a point: the height it cuts to there (Infinity: none), and the
   depth of water standing over that. Bridges carry their deck over it. */
function cut(sim     ,x     ,y     ){
 const I=sim._chanIndex;if(!I)return null;
 const gx=Math.floor(x/GRID),gy=Math.floor(y/GRID);
 if(gx<0||gy<0||gx>=I.w||gy>=I.h)return null;
 const list=I.g[gy*I.w+gx];if(!list)return null;
 let floor=Infinity,water=0,level=null,channel=null,deck=null;
 /* A cell's list holds each channel's segments together (index() goes channel by channel), so it is read
    a run at a time. */
 for(let n=0;n<list.length;){
  const ch=list[n];let end=n;while(end<list.length&&list[end]===ch)end+=2;
  const near=nearestOn(ch,list,n,end,x,y);
  n=end;
  if(near.d>ch.reach)continue;
  const half=ch.width/2;
  const bed=near.d<half?ch.level-bedDepth(ch,near.d,near.along):ch.level+(near.d-half)*WATER.bank;
  if(bed<floor){floor=bed;water=Math.max(0,ch.level-bed);level=ch.level;channel=ch;}
  for(const b of ch.bridges||[]){
   if(!b.up&&b.gap&&inRect(b,x,y,b.gap))continue;
   /* (The motorway) a bridge that carries its own deck's level (a motorway's, at its design level) has it */
   if(inRect(b,x,y))deck=Math.max(deck??-Infinity,b.deck!=null?b.deck+(b.deckG?b.deckG*((x-b.x)*CinderDMath.cos(b.angle)+(y-b.y)*CinderDMath.sin(b.angle)):0):ch.level+WATER.freeboard-WATER.deckBelowBank);
  }
 }
 if(channel==null)return null;
 return{floor,water,level,channel,deck};
}
/* A bridge's deck as a rectangle along the road: centre, along-axis, length and width. `gap` is the share of
   its length in the middle that is gone when it has been blown. */
function inRect(b     ,x     ,y     ,gap      ){
 const dx=x-b.x,dy=y-b.y,c=CinderDMath.cos(b.angle),s=CinderDMath.sin(b.angle);
 const u=dx*c+dy*s,v=-dx*s+dy*c;
 if(gap)return Math.abs(u)<b.length*gap/2&&Math.abs(v)<b.width/2+.2;
 return Math.abs(u)<b.length/2&&Math.abs(v)<b.width/2;
}

/* ---- adding a river -------------------------------------------------------------------------------

   `spec`: {points:[[x,y],...] in metres on this map, width, depth?, level?, fords:[{at:0..1}], bridges:
   [{x,y,angle,width,up}], name}. The level is taken from the lowest ground along the course if it is not
   given — water finds the bottom — less the freeboard. */
P.addRiver=function(spec     ){
 this.channels=this.channels||[];
 const ch     ={id:'river'+this.channels.length,kind:'river',name:spec.name||null,points:spec.points.map((p     )=>[p[0],p[1]]),width:spec.width||24,
  depth:spec.depth||WATER.depth[0],flow:spec.flow||null,bridges:[],fords:[]};
 prepare(this,ch);
 if(spec.level!=null)ch.level=spec.level;
 else{
  /* The lowest ground the course passes over, sampled along it before anything is cut. */
  let low=Infinity;
  for(const s of ch.segs)for(let t=0;t<=1;t+=.1){const x=s.ax+(s.bx-s.ax)*t,y=s.ay+(s.by-s.ay)*t;low=Math.min(low,baseHeight.call(this,x,y));}
  ch.level=(Number.isFinite(low)?low:0)-WATER.freeboard;
 }
 /* How high the banks stand over the water at their highest: the cut has to reach that far out to meet the
    ground, or the bank would end in a step. */
 let rise=WATER.freeboard;
 for(const s of ch.segs)for(let t=0;t<=1;t+=.2){
  const x=s.ax+(s.bx-s.ax)*t,y=s.ay+(s.by-s.ay)*t,nx=-(s.by-s.ay)/s.len,ny=(s.bx-s.ax)/s.len;
  for(const k of [-1,1]){const off=ch.width/2+2;rise=Math.max(rise,baseHeight.call(this,x+nx*off*k,y+ny*off*k)-ch.level);}
 }
 ch.bankHeight=clamp(rise+1,1.5,14);
 prepare(this,ch);
 for(const f of spec.fords||[])ch.fords.push({along:clamp(f.at,0,1)*ch.length,depth:f.depth||WATER.ford.depth,length:f.length||WATER.ford.length,x:null,y:null});
 for(const f of ch.fords){const p=pointAlong(ch,f.along);f.x=p.x;f.y=p.y;}
 for(const b of spec.bridges||[]){const nb     ={x:b.x,y:b.y,angle:b.angle||0,width:b.width||6,length:b.length||ch.width+10,up:b.up!==false,gap:b.up===false?.34:0,rail:!!b.rail};if(b.deck!=null){nb.deck=b.deck;nb.deckG=b.deckG||0;nb.motorway=!!b.motorway;}ch.bridges.push(nb);}
 /* Which way it runs, for the drawing: from the first point to the last. */
 if(!ch.flow&&ch.segs.length){const a=ch.segs[0],z=ch.segs[ch.segs.length-1],dx=z.bx-a.ax,dy=z.by-a.ay,l=Math.hypot(dx,dy)||1;ch.flow={x:dx/l*.6,y:dy/l*.6};}
 this.channels.push(ch);
 index(this);
 this.waterBodies=this.waterBodies||[];
 const sim=this;
 this.waterBodies.push({id:ch.id,kind:'river',level:ch.level,flow:ch.flow,surf:0,name:ch.name,channel:ch,
  bbox:{x0:Math.max(0,ch.bbox.x0),y0:Math.max(0,ch.bbox.y0),x1:Math.min(this.map.w,ch.bbox.x1),y1:Math.min(this.map.h,ch.bbox.y1)},
  depthAt(x     ,y     ){const c=cut(sim,x,y);return c&&c.channel===ch?ch.level-sim.heightAt(x,y):-1;}});
 this.gridVersion=(this.gridVersion||0)+1;
 return ch;
};
function pointAlong(ch     ,along     ){
 for(const s of ch.segs){if(along<=s.along+s.len){const t=clamp((along-s.along)/s.len,0,1);return{x:s.ax+(s.bx-s.ax)*t,y:s.ay+(s.by-s.ay)*t,angle:CinderDMath.atan2(s.by-s.ay,s.bx-s.ax)};}}
 const s=ch.segs[ch.segs.length-1];return{x:s.bx,y:s.by,angle:CinderDMath.atan2(s.by-s.ay,s.bx-s.ax)};
}
S.riverPointAlong=pointAlong;

/* ---- the ground, with the rivers in it ----------------------------------------------------------- */

P.setup=function(){
 this.channels=null;this._chanIndex=null;this.waterBodies=null;this.groundBeyond=null;
 baseSetup.apply(this,arguments);
};
P.heightAt=function(x     ,y     ){
 const h=baseHeight.call(this,x,y);
 if(!this._chanIndex)return h;
 const c=cut(this,x,y);
 if(!c)return h;
 /* Never above the ground that was there: a channel only ever takes ground away, and a deck stands at the
    level of the bank it joins — over the channel; where the bridge's end is on dry ground, that ground. */
 const cutTo=Math.min(h,c.floor);
 return c.deck!=null?Math.min(h,Math.max(cutTo,c.deck)):cutTo;
};
/* The ground as it is drawn: under a bridge's deck it is the river bed, with the water over it — the deck is
   drawn as a deck (water.js), and men on it stand at its level (heightAt). */
P.terrainHeightAt=function(x     ,y     ){
 const h=baseHeight.call(this,x,y);
 if(!this._chanIndex)return h;
 const c=cut(this,x,y);
 return c?Math.min(h,c.floor):h;
};
/* Every bridge on the field, for whatever draws them or asks where they are. */
P.bridgesOnField=function(){
 const out=[];
 for(const ch of this.channels||[])for(const b of ch.bridges)out.push({...b,level:ch.level,deck:b.deck!=null?b.deck:ch.level+WATER.freeboard-WATER.deckBelowBank,river:ch});
 return out;
};
/* Water standing at a place, in metres, from whatever made it: the sea (landing.js), a river. */
P.waterDepth=function(x     ,y     ){
 let d=0;
 if(this.seaDepth)d=Math.max(d,this.seaDepth(x,y));
 if(this._chanIndex){const c=cut(this,x,y);if(c&&c.deck==null)d=Math.max(d,c.level-this.heightAt(x,y));}
 return Math.max(0,d);
};
/* A channel only lowers the ground, so the first place a line meets the uncut ground is the earliest it can
   meet the cut one: from there it is sampled against the channel. The same argument as the sea's. */
P.groundHit=function(a     ,b     ,cap     ){
 const base=baseGround.call(this,a,b,cap);
 if(!this.channels||!this.channels.length||!base)return base;
 const minx=Math.min(a.x,b.x),maxx=Math.max(a.x,b.x),miny=Math.min(a.y,b.y),maxy=Math.max(a.y,b.y);
 if(!this.channels.some((ch     )=>maxx>=ch.bbox.x0&&minx<=ch.bbox.x1&&maxy>=ch.bbox.y0&&miny<=ch.bbox.y1))return base;
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,len=Math.hypot(dx,dy,dz)||1,step=Math.min(1,.3/len);
 const W=walkBounds(this);
 if(W!==null)return boundedWalk(this,W,a,b,cap,base.t,dx,dy,dz,step);
 for(let t=base.t;t<=1+1e-9;t+=step){
  if(cap!=null&&t>=cap)return null;
  const x=a.x+dx*t,y=a.y+dy*t;
  if(a.z+dz*t<=this.heightAt(x,y))return{t};
 }
 return null;
};
/* Pristan 7.10 — the walk above, asking fewer questions. A line to a man on the water meets the uncut ground at the
   bank and is then walked on to its end a third of a metre at a time, with the whole ground worked out at every step:
   the decks, the river's cut, the relief. With the garrison of a river town turned out that was half of every step.
   Where the relief is baked (battlefield.js, P.reliefBake) and its map asked for it (bake.water), each 4 m cell the
   walk enters is given the most the ground can be anywhere in it, and a sample whose line is above that is not asked:
   the uncut ground is no higher than the raster's bound for the cell; where the whole cell is within a channel's reach
   its floor is no higher than at the cell's corner furthest from the course, the bed rising from mid-stream to the bank
   and the bank on from there (distance to a stretch of the course is greatest at a corner of a square); a deck is no
   higher than its own top. The samples are the walk's own, and every one that could be ground is asked as before: the
   same answers. A channel with a bridge (its deck holds the ground up) or a ford (the bed then rises along the course,
   not only across it) bounds nothing; a shore, dug cuts or another raised ground send the walk the old way. */
const BC4=4;
function walkBounds(sim     ){
 const V=S.reliefBakeView?S.reliefBakeView(sim):null;
 if(V==null||V.B.water!==true||sim.shore||(sim.cuts&&sim.cuts.length))return null;
 const g=sim.duelGround||null;
 if(g===null&&Object.prototype.hasOwnProperty.call(sim,'heightAt'))return null;
 let W=sim._waterWalk;
 if(W==null||W.V!==V||W.ch!==sim.channels||W.n!==sim.channels.length||W.I!==sim._chanIndex||W.g!==g)
  W=sim._waterWalk={V,ch:sim.channels,n:sim.channels.length,I:sim._chanIndex,g,U:new Float64Array(V.TW*V.TH).fill(NaN)};
 return W;
}
/* Distance from (x, y) to a stretch of the course, as nearestOn works it out. */
function segDist(s     ,x     ,y     ){const dx=s.bx-s.ax,dy=s.by-s.ay,t=clamp(((x-s.ax)*dx+(y-s.ay)*dy)/(s.len*s.len),0,1);return Math.hypot(x-(s.ax+dx*t),y-(s.ay+dy*t));}
/* The most the relief and the channels leave of the ground in 4 m cell (cx, cy): kept, as neither changes in a battle
   without the bake or the channels being made again (walkBounds then starts afresh). */
function groundBound(sim     ,W     ,cx     ,cy     ){
 const V=W.V;let u=V.top[cy*V.TW+cx];
 const I=W.I;if(!I)return u;
 const x0=cx*BC4,y0=cy*BC4,x1=x0+BC4,y1=y0+BC4,gx=Math.floor(x0/GRID),gy=Math.floor(y0/GRID);
 if(gx<0||gy<0||gx>=I.w||gy>=I.h)return u;
 const list=I.g[gy*I.w+gx];if(!list)return u;
 let fb=Infinity;
 for(let n=0;n<list.length;){
  const ch=list[n];let end=n;while(end<list.length&&list[end]===ch)end+=2;
  if(ch.bridges&&ch.bridges.length)return u;
  if(!(ch.fords&&ch.fords.length)){
   let dmax=Infinity;
   for(let k=n;k<end;k+=2){const s=ch.segs[list[k+1]];const m=Math.max(segDist(s,x0,y0),segDist(s,x1,y0),segDist(s,x0,y1),segDist(s,x1,y1));if(m<dmax)dmax=m;}
   if(dmax<=ch.reach){const half=ch.width/2,f=dmax<half?ch.level-bedDepth(ch,dmax,0):ch.level+(dmax-half)*WATER.bank;if(f<fb)fb=f;}
  }
  n=end;
 }
 return fb<u?fb:u;
}
/* With the decks (duel-arenas.js: a top is its own height, and the ground under none of them is `base` if it says one),
   read as they are now, and a margin for rounding: a millionth, where the arithmetic differs by parts in 10^15. */
function cellBound(sim     ,W     ,cx     ,cy     ){
 const c=cy*W.V.TW+cx;let u=W.U[c];
 if(u!==u)u=W.U[c]=groundBound(sim,W,cx,cy);
 const g=W.g;
 if(g!==null){
  if(g.base!=null)u=g.base;
  const T=g.tops;
  if(T)for(let i=0;i<T.length;i++){const t=T[i];if(t.x0<(cx+1)*BC4&&t.x1>cx*BC4&&t.y0<(cy+1)*BC4&&t.y1>cy*BC4&&t.z>u)u=t.z;}
 }
 return u+1e-6*(1+Math.abs(u));
}
function boundedWalk(sim     ,W     ,a     ,b     ,cap     ,t0     ,dx     ,dy     ,dz     ,step     ){
 const TW=W.V.TW,TH=W.V.TH;let last=-1,U=Infinity;
 for(let t=t0;t<=1+1e-9;t+=step){
  if(cap!=null&&t>=cap)return null;
  const x=a.x+dx*t,y=a.y+dy*t;
  const cx=Math.floor(x/BC4),cy=Math.floor(y/BC4);
  if(cx>=0&&cy>=0&&cx<TW&&cy<TH){const c=cy*TW+cx;if(c!==last){last=c;U=cellBound(sim,W,cx,cy);}
   if(a.z+dz*t>U)continue;}
  if(a.z+dz*t<=sim.heightAt(x,y))return{t};
 }
 return null;
}
/* Too deep to stand in, or to drive through. */
P.blocked=function(x     ,y     ,r     ,vehicle     ){
 if(this._chanIndex){
  const c=cut(this,x,y);
  if(c&&c.deck==null){
   const w=c.level-this.heightAt(x,y);
   if(w>(vehicle?WATER.tracked:WATER.stand))return true;
  }
 }
 return baseBlocked.apply(this,arguments);
};
/* The same test for the route search (Engine 6.0, operations.js): the water it closes in this search, or null on a
   field with no river, where the search then never comes through here. */
P.blocked.layer={inner:baseBlocked,prepare(r     ,vehicle     ){
 if(!this._chanIndex)return null;
 const deep=vehicle?WATER.tracked:WATER.stand;
 return function(           x     ,y     ){const c=cut(this,x,y);return !!(c&&c.deck==null&&c.level-this.heightAt(x,y)>deep);};
}};
/* Wading. */
if(baseMove)P.movementFactor=function(u     ){
 const f=baseMove.call(this,u);
 if(!this._chanIndex||u.vehicle)return f;
 const w=this.waterDepth(u.x,u.y);
 if(w<WATER.wadeFrom)return f;
 return f*clamp(1-(w-WATER.wadeFrom)*.62,.22,1);
};
/* Nobody lies down in a river with a rifle. */
const baseStep=P.step;
P.step=function(dt     ){
 baseStep.call(this,dt);
 if(!this._chanIndex||this.result)return;
 if(this.tick%6)return;
 for(const u of this.units){
  if(!u.alive||u.vehicle||u.mounted)continue;
  const w=this.waterDepth(u.x,u.y);
  if(w>.3&&(this.postureWant?this.postureWant(u):u.posture)==='prone')u.posture='crouch';
  if(w>.6&&(this.postureWant?this.postureWant(u):u.posture)!=='stand')u.posture='stand';
 }
};

/* ---- making a river's course from a rough line ------------------------------------------------------ */

/* The War's rivers are drawn cell by cell a hundred metres at a time, which is a staircase; a river is not.
   Chaikin's corner cutting, a few times, turns the staircase into a course that meanders. */
S.smoothCourse=function(points     ,times     ){
 let p=points.map((q     )=>[q[0],q[1]]);
 for(let k=0;k<(times||3);k++){
  if(p.length<3)break;
  const out=[p[0]];
  for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];out.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]);}
  out.push(p[p.length-1]);p=out;
 }
 return p;
};

if(typeof module!=='undefined'&&module.exports)module.exports={WATER};
})(typeof globalThis!=='undefined'?globalThis:this);
