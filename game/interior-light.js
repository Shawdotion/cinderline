/* GENERATED from src/interior-light.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Stronghold 7.0.3 — the light inside a house.

   By day the whole battle stood in the sky's light, the inside of a house as bright as the street outside it; only at
   night did light come from somewhere (power.js: the lamps, the lit rooms). A room is not lit by the sky. It is lit by
   what of the sky comes in through its windows and doors, and that falls off fast: a few per cent of the light outside
   a metre or two in from a window, a fraction of a per cent at the back of the room, and a corridor with no window of
   its own lives on what the rooms off it let in. That is the DAYLIGHT FACTOR, and it is why a man in the back of a room
   sees the doorway and the man in it against the light, and the man in the doorway, come from the sun, sees a dark room.

   THE FACTOR, worked out for every half metre of every room of a building with a plan (cqc.js planOf's rooms, doors,
   windows), from three parts (the split-flux method of daylighting, as plainly as it goes):
     THE SKY through each opening on the outside: its area, how squarely the place faces it, over the square of the
              distance; the sky and the ground outside together seen at about 0.6 of the light outside over pi;
     WHAT THE ROOM HANDS ROUND: what came in, over the room's own surface, by how much its walls give back (0.45);
     THE NEXT ROOM through each door between: that room's light, given back by its walls, as a dimmer opening.
   Shut doors let nothing through (breach.js's leaves); a door that goes in lets the day in.

   LAMPS: at dusk and by night a room whose light is on has a bulb in its ceiling, about 130 candela (power.js's room
   source), on the place under it and round the room. The Stronghold says whose lights are on, and puts them out when
   the power is cut (sim.interiorLamps). (Lit inside) A building may hang its own: b.lampCd for every lamp in it, a
   room's r.lamps [{x, y, cd}] where a hall has more than one; a lamp hangs 0.4 m under a ceiling higher than a house's.

   HOW HIGH. Inside is under the building's own ceiling (b.ceiling: a house's 2.6 to 2.8 m, a hall's, a hangar's 10 m)
   and a tenth over it, from the ground it stands on; it was 2.7 m for every building.

   WHAT READS IT. luxAt (power.js) inside a room is the sky's light times the factor and the lamps; everything else
   (flares, fires, torches) as before. Perception by day: a man in a room is seen by what light he stands in against
   what the eye looking at him is used to (senses.js `adapted` for the night, here for the day as well): from the street
   a man at the back of a room is in the dark, and a man come in from the sun is half blind for the first seconds and
   sees well again in half a minute, faster the other way. The page draws the same factor (gl-core.js gDF), so a muzzle
   flash in a room lights the room.

   S.interiorLightModel.on is the switch (S.livingSwitches); its parts `perception` and `render`. Off, the day is the day
   everywhere, as before. */
(function(){
'use strict';
/* (Glass) the share of the sky's light a window's pane lets through: 6 mm of clear float glass, 0.85 to 0.89 (EST 0.85) */
const GLASS_TAU=.85;
const {Simulation:S,clamp}=CinderSim,P=S.prototype;
const IL=S.interiorLightModel||(S.interiorLightModel={on:true,perception:true,render:true});
IL.glassTau=GLASS_TAU;   // (Town lights 7.332) for the light a room sends out through its panes (sky-glow.ts)
Object.assign(IL,{
 res:.5,rho:.45,sky:.32,floor:.002,
 lamp:{I:130,z:2.4},
 /* (Lit inside) the page's picture: at most 2048 texels a side; the lamps' lux kept as its square root over 2000 lux
    (fine steps for a bulb's tens of lux, room for a range's or a hall's hundreds); the ceilings over at least 16 m */
 tex:{max:2048,lux:2000,span:16,
  /* (Glass and windows) storeys drawn, a layer each over the same window (about 11 MB a layer at its largest) */
  layers:4},
 /* the eye: levels (the simulation's own scale, power.js) a man's eye follows, and how fast: into the dark slowly, out
    of it fast (EST: most of the cone adaptation to a room in tens of seconds, light adaptation in about one) */
 eye:{down:9,up:1.1,margin:.05,span:.25,rate:.7,range:.45},
 stats:{bakes:0,cells:0}
});
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('interiorLightModel'))L.push('interiorLightModel');}
const on=()=>IL.on===true;

/* ---- the bake ----------------------------------------------------------------------------------------------------- */
const openOf=(sim     ,d     )=>!(sim.leafOn&&sim.leafOn(d));
/* the buildings with a light of their own inside: a plan (rooms and doors), standing and roofed */
const holds=(b     )=>!!(b&&b.rooms&&b.rooms.length&&b.doors&&!b.ruined&&!b.roofless);
IL.holds=holds;
const sum=(a     ,f     )=>{let s=0;for(const x of a)s+=f(x);return s;};
const from=(o     ,r     ,x     ,y     )=>{
 const nx=o.axis==='v'?(r.cx>o.x?1:-1):0,ny=o.axis==='v'?0:(r.cy>o.y?1:-1);
 const dx=x-o.x,dy=y-o.y,dz=1-o.z,d2=dx*dx+dy*dy+dz*dz+.0001,d=Math.sqrt(d2);
 const c=Math.max(.05,(dx*nx+dy*ny)/d);
 return o.A*c/(Math.PI*(d2+o.A*.5));
};
/* (Glass and windows) the lamps that are on, room by room (building, storey over the ground floor, room): the
   Stronghold's and the range's (sim.interiorLamps, at their building's lampCd or a bulb's) and the network's (power.ts:
   a room's bulb, lit while it is switched on and fed, at its own candela and its own height over its floor). The
   network's had lit their rooms on the street's map of the light, which holds one height for the whole map, a man's
   chest over the ground: the rooms over a lit room were lit through the floors, and no storey over the ground floor
   had a lamp of its own. */
function lampsOf(sim     ){
 const M=new Map();
 if(sim.interiorLamps)for(const k of sim.interiorLamps)M.set(k,null);
 const Pw=sim.power;
 if(Pw&&Pw.lights)for(const l of Pw.lights)if(l.kind==='room'&&l.lit&&l.building!=null)
  M.set(l.building+':'+(l.storey?l.storey+':':'')+l.room,{cd:l.I,hz:l.hz});
 return M.size?M:null;
}
/* One building's light, storey by storey, on a grid over its own footprint. */
function bakeOne(sim     ,G     ,b     ,lamps     ){
  const R=G.res;
  const x0=b.x-b.w/2,y0=b.y-b.d/2,W=Math.max(1,Math.ceil(b.w/R)),H=Math.max(1,Math.ceil(b.d/R));
  /* how high its inside goes: a tenth over its own ceiling, from the ground it stands on (g, for the page) */
  const ceil=b.ceiling||2.6,g=(sim.heightAt&&sim.heightAt(b.x,b.y))||0;
  /* (Glass and windows) and every storey over it. A building raised in storeys (district-gen.ts raiseBuilding: b.upper,
     each storey's rooms, windows and doors; b.top its storeys' height and 0.4 of roof) is lit storey by storey, each by
     its own windows and doors, the floor between them shutting out the one under it: its grid holds a layer a storey,
     and tops says how high each storey's inside goes over the ground (to the next floor up; the top one to its walls'
     top). Upstairs had been lit as the open street, in the battle (luxAt, a man's eye) and on the page alike: hidden
     behind dark glass, it showed through clear. */
  const ups=Array.isArray(b.upper)?b.upper:[],ns=1+ups.length,SH=ns>1?(b.top-.4)/ns:0,NC=W*H;
  const tops=[ceil+.1];for(let k=1;k<ns;k++)tops.push((k+1)*SH+.1);
  const B={b:b.id,x0,y0,W,H,top:tops[ns-1],tops,g,df:new Float32Array(NC*ns).fill(1),lamp:new Float32Array(NC*ns)};
  /* one storey: its rooms, windows and doors, its ceiling's height (Hc), where its layer begins (off), whose lamps (key) */
  const floor=(off        ,rooms       ,windows       ,doors       ,Hc        ,key                  )=>{
  const info=new Map();
  for(const r0 of rooms){
   const r=r0.cx!=null?r0:Object.assign({},r0,{cx:(r0.x0+r0.x1)/2,cy:(r0.y0+r0.y1)/2});
   const ext=[],intd=[];
   /* (Glass) a glazed window lets in what its pane passes (GLASS_TAU) */
   for(const w of windows)if(w.room===r.id){const h=(w.head||2.1)-(w.sill||.9);ext.push({x:w.x,y:w.y,axis:w.axis,A:(w.w||1.2)*Math.max(.2,h)*(w.glass?GLASS_TAU:1),z:((w.head||2.1)+(w.sill||.9))/2});}
   for(const d of doors){if(!d.rooms.includes(r.id)||!openOf(sim,d))continue;
    if(d.exterior)ext.push({x:d.x,y:d.y,axis:d.axis,A:(d.w||.9)*2,z:1});else intd.push(d);}
   const L=Math.max(.5,r.x1-r.x0),D=Math.max(.5,r.y1-r.y0),surf=2*(L*D+L*Hc+D*Hc);
   info.set(r.id,{r,ext,intd,surf,mean:0});
  }
  const each=(r     ,fn     )=>{for(let gx=Math.max(0,Math.floor((r.x0-x0)/R));gx<Math.min(W,Math.ceil((r.x1-x0)/R));gx++)for(let gy=Math.max(0,Math.floor((r.y0-y0)/R));gy<Math.min(H,Math.ceil((r.y1-y0)/R));gy++){
   const x=x0+(gx+.5)*R,y=y0+(gy+.5)*R;if(x<r.x0||x>r.x1||y<r.y0||y>r.y1)continue;fn(off+gy*W+gx,x,y);}};
  /* three passes: the rooms' own light, then each through the doors of the next */
  for(let pass=0;pass<3;pass++)for(const I of info.values()){
   const r=I.r,irc=IL.sky*sum(I.ext,(o     )=>o.A)*IL.rho/(I.surf*(1-IL.rho));
   let tot=0,n=0;
   each(r,(k     ,x     ,y     )=>{
    let v=irc;
    for(const o of I.ext)v+=IL.sky*from(o,r,x,y);
    if(pass>0)for(const d of I.intd){const o2=d.rooms[0]===r.id?d.rooms[1]:d.rooms[0],N=info.get(o2);if(!N||!N.mean)continue;
     v+=N.mean*IL.rho*from({x:d.x,y:d.y,axis:d.axis,A:(d.w||.9)*2,z:1},r,x,y)*Math.PI;}
    v=clamp(v,IL.floor,1);
    if(pass===2){B.df[k]=Math.min(B.df[k],v);IL.stats.cells++;}
    tot+=v;n++;
   });
   I.mean=n?tot/n:0;
  }
  /* the lamps that are on: a bulb in the middle of the ceiling (or the room's own, r.lamps), each on the work plane a
     metre up by I cos(theta) / d^2, and the room handing round what they all give (4 pi I rho / (S (1 - rho))) */
  const lz=Math.max(IL.lamp.z,Hc-.4);
  if(lamps)for(const I of info.values()){
   const c0=lamps.get(key(I.r));if(c0===undefined)continue;
   const r=I.r,spots=r.lamps&&r.lamps.length?r.lamps:[{x:r.cx,y:r.cy}],cd=(s     )=>s.cd||(c0&&c0.cd)||b.lampCd||IL.lamp.I;
   /* the bulb at its own height over the floor where it has one (the network's), over the work plane a metre up */
   const dz=Math.max(.3,(c0&&c0.hz!=null?c0.hz:lz)-1);
   const irc=4*Math.PI*sum(spots,cd)*IL.rho/(I.surf*(1-IL.rho));
   let tot=0,n=0;
   each(r,(k     ,x     ,y     )=>{let v=irc;for(const s of spots){const d2=(x-s.x)*(x-s.x)+(y-s.y)*(y-s.y)+dz*dz;v+=cd(s)*(dz/Math.sqrt(d2))/d2;}B.lamp[k]+=v;tot+=v;n++;});
   I.lampMean=n?tot/n:0;
  }
  /* and through each open door the next room's lamplight, given back by its walls, as its daylight comes (Lit inside:
     a lamp lit its own room only, and the lane past a range's firing line was dark under the line's lamps) */
  if(lamps)for(const I of info.values())for(const d of I.intd){
   const o2=d.rooms[0]===I.r.id?d.rooms[1]:d.rooms[0],N=info.get(o2);if(!N||!N.lampMean)continue;
   const o={x:d.x,y:d.y,axis:d.axis,A:(d.w||.9)*2,z:1};
   each(I.r,(k     ,x     ,y     )=>{B.lamp[k]+=N.lampMean*IL.rho*from(o,I.r,x,y)*Math.PI;});
  }
  };
  floor(0,b.rooms,b.windows||[],b.doors,ceil,(r     )=>b.id+':'+r.id);
  /* a storey's ceiling is the next floor's slab (0.22 m) under its top; its lamps are keyed by storey and room */
  ups.forEach((U     ,i        )=>{if(U&&U.rooms&&U.rooms.length)floor((i+1)*NC,U.rooms,U.windows||[],U.doors||[],SH-.22,(r     )=>b.id+':'+(i+1)+':'+r.id);});
  return B;
}
P.interiorBake=function(){
 if(!on()||!this.map)return null;
 const plans=(this.buildings||[]).filter(holds);
 if(!plans.length){this.interiorLight=null;return null;}
 /* a small grid for each building, over its own footprint (a grid over a two-kilometre map would be a hundred and
    twenty megabytes), and a coarse index from the map to the buildings */
 const R=IL.res,CELL=16;
 const G=this.interiorLight={res:R,blds:new Map(),index:new Map(),serial:((this.interiorLight&&this.interiorLight.serial)||0)+1,cell:CELL,top:0,
  stale:new Set(),dirty:new Set()};
 const lamps=lampsOf(this);
 for(const b of plans){
  const B=bakeOne(this,G,b,lamps),x0=B.x0,y0=B.y0;
  G.blds.set(b.id,B);G.top=Math.max(G.top,B.top);
  for(let cx=Math.floor(x0/CELL);cx<=Math.floor((x0+b.w)/CELL);cx++)for(let cy=Math.floor(y0/CELL);cy<=Math.floor((y0+b.d)/CELL);cy++){
   const k=cx+','+cy;(G.index.get(k)||G.index.set(k,[]).get(k)).push(B);}
 }
 IL.stats.bakes++;
 return G;
};
/* (Glass and windows) one building lit again, the rest as they stand: a bulb in it switched, a door of it opened. A door
   opened in a grown town had baked all its buildings again, some 130 ms of 877; one is a few tenths of a millisecond.
   The page takes that building's piece of the picture again (interiorTexture). */
function relightOne(sim     ,G     ,id     ,lamps     ){
 const B0=G.blds.get(id),b=sim.buildings&&sim.buildings[id];
 if(!B0||!holds(b))return false;
 const B=bakeOne(sim,G,b,lamps);
 if(B.df.length!==B0.df.length||B.W!==B0.W||B.H!==B0.H)return false;
 B0.df.set(B.df);B0.lamp.set(B.lamp);
 G.serial++;G.dirty.add(id);
 IL.stats.rebakes=(IL.stats.rebakes||0)+1;
 return true;
}
P.interiorRelightBuilding=function(id     ){
 const G=this.interiorLight;
 return!!G&&on()&&relightOne(this,G,id,lampsOf(this));
};
/* A room's bulb on or off (power.ts lightChanged): its building is lit again when it is next read, once however many of
   its bulbs went (a fuse takes a street's). */
P.interiorLampChanged=function(l     ){
 const G=this.interiorLight;if(!G||!on()||!l||l.building==null||!G.blds.has(l.building))return;
 G.stale.add(l.building);
};
function fresh(sim     ,G     ){
 const ids=[...G.stale];G.stale.clear();
 const lamps=lampsOf(sim);
 for(const id of ids)relightOne(sim,G,id,lamps);
}
/* The factor and the lamps at a place, and whether it is inside at all (below the ceiling; z over the ground). */
P.interiorAt=function(x     ,y     ,z     ){
 const G=this.interiorLight;if(!G||!on())return null;
 if(G.stale&&G.stale.size)fresh(this,G);
 if(z!=null&&z>(G.top||2.7))return null;
 const list=G.index.get(Math.floor(x/G.cell)+','+Math.floor(y/G.cell));if(!list)return null;
 for(const B of list){
  if(z!=null&&z>B.top)continue;
  const gx=Math.floor((x-B.x0)/G.res),gy=Math.floor((y-B.y0)/G.res);
  if(gx<0||gy<0||gx>=B.W||gy>=B.H)continue;
  /* (Glass and windows) the storey z is in: the first whose inside goes over it (the ground floor where z is not said) */
  let s=0;if(z!=null&&B.tops)while(s<B.tops.length-1&&z>B.tops[s])s++;
  const k=s*B.W*B.H+gy*B.W+gx,df=B.df[k];
  if(df>=1)continue;
  return{df,lamp:B.lamp[k],s};
 }
 return null;
};
/* For the page: the factor and the lamps as one picture over the buildings that have them, a window round them (Lit
   inside: it covered the whole map, half a metre a texel, so a map over about 510 m square had none, and a range's house
   or the huts of a kilometre's base were drawn in daylight while the battle saw them dim, and the eye adapted to the dim
   burnt them white). Half a metre a texel where the window fits in 2048 a side, coarser where the buildings spread
   wider, each texel the baked cell under its centre, the window laid on the map's own half-metre lines (a building
   whose walls stand on them, as the range house's do, has its walls on texel edges). R the square root of the factor (so
   the dark end keeps its steps), G the square root of the lamps' lux over 2000, B the building's top (its ground and its
   ceiling) over zb .. zb + zs, A what the texel is: a room (255), a wall (128: a cell of the building in no room), out
   (0). A wall's texels and the ring round the building carry the nearest room's light (within two cells), so a room's
   light filtered at its walls is the room's, not the street's; whether a place is inside is read from A, unfiltered
   (gl-core.js staticLux). x0, y0 where the window begins, res its texel. */
/* (Glass and windows) the texels of the picture t a building's light lands in: its own and a ring of one round it */
function rectOf(G     ,t     ,B     ){
 const R=t.res;
 return{tx0:Math.max(0,Math.floor((B.x0-t.x0)/R)-1),tx1:Math.min(t.W-1,Math.ceil((B.x0+B.W*G.res-t.x0)/R)),
  ty0:Math.max(0,Math.floor((B.y0-t.y0)/R)-1),ty1:Math.min(t.H-1,Math.ceil((B.y0+B.H*G.res-t.y0)/R))};
}
/* One building into the picture (within clip where one is given): each texel takes the highest top, the most of a room,
   the least factor and the most lamplight of the buildings whose texels it is, so the order they go in is no matter. */
function packB(G     ,t     ,B     ,clip     ){
 const T=IL.tex,{W,H,L,data,res:R,x0,y0,zb,zs}=t,tops=B.tops||[B.top],NB=B.W*B.H;
 let {tx0,tx1,ty0,ty1}=rectOf(G,t,B);
 if(clip){tx0=Math.max(tx0,clip.tx0);tx1=Math.min(tx1,clip.tx1);ty0=Math.max(ty0,clip.ty0);ty1=Math.min(ty1,clip.ty1);if(tx0>tx1||ty0>ty1)return;}
 /* storey s in layer s: its own top, rooms and light (its cells from s NB on in the bake's grid) */
 for(let s=0;s<Math.min(L,tops.length);s++){
  const top=Math.min(255,Math.ceil((B.g+tops[s]-zb)/zs*255)),base=s*NB,lo=s*W*H;
  for(let ty=ty0;ty<=ty1;ty++)for(let tx=tx0;tx<=tx1;tx++){
   const o=(lo+ty*W+tx)*4;if(top>data[o+2])data[o+2]=top;
   const gx=Math.floor((x0+(tx+.5)*R-B.x0)/G.res),gy=Math.floor((y0+(ty+.5)*R-B.y0)/G.res);
   const ins=gx>=0&&gy>=0&&gx<B.W&&gy<B.H,k=base+gy*B.W+gx,room=ins&&B.df[k]<1;
   if(ins&&(room?255:128)>data[o+3])data[o+3]=room?255:128;
   /* its light: its own cell's, or a wall's or the ring's from the nearest room cell */
   let df=room?B.df[k]:2,lamp=room?B.lamp[k]:0;
   if(!room){let best=9;
    for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const ax=gx+dx,ay=gy+dy;if(ax<0||ay<0||ax>=B.W||ay>=B.H)continue;
     const j=base+ay*B.W+ax,d=dx*dx+dy*dy;if(B.df[j]>=1||d>best)continue;
     if(d<best||B.df[j]<df){best=d;df=B.df[j];lamp=B.lamp[j];}}}
   if(df>=1)continue;
   const r=Math.round(Math.sqrt(df)*255),g=Math.min(255,Math.round(Math.sqrt(lamp/T.lux)*255));
   if(r<data[o])data[o]=r;if(g>data[o+1])data[o+1]=g;
  }
 }
}
P.interiorTexture=function(){
 const G=this.interiorLight;if(!G||!G.blds||!G.blds.size)return null;
 if(G.stale&&G.stale.size)fresh(this,G);
 const t0=G.tex;
 if(t0&&t0.serial===G.serial)return t0;
 /* (Glass and windows) the same picture with some buildings lit again: their pieces cleared and packed again, every
    building whose texels reach into them as the whole picture packs it (so the piece is the whole picture's to the
    byte), and listed for the page to send on their own (gl-world.ts interiorTex). The whole picture was packed again
    and sent, 36 ms and 34 MB for a grown town, every time a bulb in it was switched. */
 if(t0&&G.dirty&&G.dirty.size){
  for(const id of G.dirty){
   const B=G.blds.get(id);if(!B)continue;
   const c=rectOf(G,t0,B),n=c.tx1-c.tx0+1;
   for(let s=0;s<t0.L;s++)for(let ty=c.ty0;ty<=c.ty1;ty++){
    const o=(s*t0.W*t0.H+ty*t0.W+c.tx0)*4;t0.data.fill(0,o,o+n*4);for(let i=0;i<n;i++)t0.data[o+i*4]=255;}
   for(const B2 of G.blds.values())packB(G,t0,B2,c);
   t0.patches.push({serial:G.serial,x:c.tx0,y:c.ty0,w:n,h:c.ty1-c.ty0+1});
  }
  G.dirty.clear();
  /* a page further behind than the pieces kept takes the whole picture */
  if(t0.patches.length>256){const cut=t0.patches.length-256;t0.patchFrom=t0.patches[cut-1].serial;t0.patches.splice(0,cut);}
  t0.serial=G.serial;
  return t0;
 }
 const T=IL.tex;
 let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity,zb=Infinity,zt=-Infinity,L=1;
 for(const B of G.blds.values()){
  x0=Math.min(x0,B.x0);y0=Math.min(y0,B.y0);x1=Math.max(x1,B.x0+B.W*G.res);y1=Math.max(y1,B.y0+B.H*G.res);
  zb=Math.min(zb,B.g);zt=Math.max(zt,B.g+B.top);
  /* (Glass and windows) a layer a storey, as many as the tallest building has (to T.layers), one over the other */
  L=Math.max(L,B.tops?B.tops.length:1);
 }
 L=Math.min(L,T.layers||1);
 zb=Math.floor(zb);
 const zs=Math.max(T.span,Math.ceil(zt-zb));
 const R=Math.max(G.res,(x1-x0+4)/(T.max-1),(y1-y0+4)/(T.max-1));   // a texel spare for the snap below
 x0=Math.floor((x0-2)/R)*R;y0=Math.floor((y0-2)/R)*R;
 const W=Math.max(1,Math.ceil((x1+2-x0)/R)),H=Math.max(1,Math.ceil((y1+2-y0)/R)),data=new Uint8Array(W*H*L*4);
 for(let i=0;i<W*H*L;i++)data[i*4]=255;
 const t={serial:G.serial,W,H,L,data,res:R,x0,y0,zb,zs,patches:[]         ,patchFrom:G.serial};
 for(const B of G.blds.values())packB(G,t,B,null);
 G.dirty.clear();
 G.tex=t;
 return t;
};
/* Light again when what lets it in changes: a door goes in, the lights go out. */
P.interiorRelight=function(){if(this.interiorLight||this.interiorLamps)this.interiorBake();};
/* (Glass and windows) a door: its own building lit again, not the town */
{const b0=P.openLeaf;if(b0)P.openLeaf=function(rec     ,how     ,by     ){const r=b0.call(this,rec,how,by);
 if(r&&on()&&!(rec&&rec.b!=null&&this.interiorRelightBuilding(rec.b)))this.interiorRelight();return r;};}

/* ---- what reads it ----------------------------------------------------------------------------------------------- */
const baseLux=P.luxAt;
if(baseLux)P.luxAt=function(p     ,skipFlares     ){
 if(!on()||!this.interiorLight||!p)return baseLux.call(this,p,skipFlares);
 const I=this.interiorAt(p.x,p.y,p.z);
 if(!I)return baseLux.call(this,p,skipFlares);
 /* the sky (and a flare's light, which comes in the same windows) times the factor, the lamps, and the rest as they were */
 this._skyOpen=true;const sky=this._cloudLit?this.skyOver(p):this.ambientLux(),all=baseLux.call(this,p,skipFlares);this._skyOpen=false;const flare=!skipFlares&&this.flareLux?this.flareLux(p):0;
 /* (Glass and windows) upstairs, the street's map of the light (power.ts staticLux: lamps and floods at a man's chest
    over the ground) is the ground floor's, not this storey's; its own rooms' bulbs are in I.lamp */
 const st=I.s>0&&this.staticLux?this.staticLux(p):0;
 return Math.max(0,all-sky-flare-st)+(sky+flare)*I.df+I.lamp;
};
const baseAdapted=P.adapted;
if(baseAdapted)P.adapted=function(u     ,v     ,rate     ,range     ,night     ){
 const E=baseAdapted.call(this,u,v,rate,range,night);
 if(night||!on()||IL.perception===false||!this.interiorLight||!v||v.vehicle)return E;
 /* by day: the light he stands in against what the eye looking at him is used to */
 const Lt=this.levelAtCached(v),Ao=u._adaptLv==null?1:u._adaptLv;
 const k=clamp((Ao-Lt-IL.eye.margin)/IL.eye.span,0,1);
 if(k>0){E.rate*=1-IL.eye.rate*k;E.range*=1-IL.eye.range*k;}
 return E;
};
const baseStepAdapt=P.stepAdaptation;
if(baseStepAdapt)P.stepAdaptation=function(u     ){
 baseStepAdapt.call(this,u);
 if(!on()||IL.perception===false||!this.interiorLight||(this.isDark&&this.isDark()))return;
 /* the eye follows the light he is in: down into a room slowly, up into the street fast */
 const L=this.levelAtCached(u),a=u._adaptLv==null?L:u._adaptLv;
 const dt=Math.max(0,this.time-(u._adaptLvAt??this.time));u._adaptLvAt=this.time;
 const tau=L<a?IL.eye.down:IL.eye.up;
 u._adaptLv=a+(L-a)*(1-CinderDMath.exp(-dt/tau));
};
if(S.soldierShape)S.soldierShape.fields.push('_adaptLv','_adaptLvAt');

/* Weapon lights in a dim room. power.js puts a man's light on for the entry and the clearing of a room at night, where
   there is a network to run that rule; in a house dim by day a man clearing a room puts his on as well, if he carries
   one (the Stronghold's kit says: u.shKit.light; anyone else as power.js assumes), and not under goggles in the dark,
   where the light is his infrared. Off again outside, or when the room is lit enough to see by. */
IL.torch={level:.74};
function weaponLights(sim     ){
 if(S.lampKitModel&&S.lampKitModel.on===true&&S.beamModel&&S.beamModel.on===true)return;   /* (By their own light 7.422) lamp-kit.ts has this rule */
 let changed=false;
 for(const u of sim.units){
  if(!u.alive||u.vehicle||u.zombie||u.pw)continue;
  const has=u.shKit?!!u.shKit.light:true;
  const s=u.slot,clearing=!!(s&&s.task==='cqc'&&(s.cqb||s.cqcPosture==='stand'));
  let want=false;
  if(has&&clearing&&!(sim.gogglesOn?sim.gogglesOn(u):u.nightSight&&sim.isDark&&sim.isDark())){
   const I=sim.interiorAt(u.x,u.y,1);
   if(I){const lv=S.lightLevel?S.lightLevel(sim.ambientLux()*I.df+I.lamp):1;want=lv<IL.torch.level;}
  }
  if(want&&!u.torch){u.torch=true;u._ilTorch=true;changed=true;}
  else if(!want&&u._ilTorch&&u.torch){u.torch=false;u._ilTorch=false;changed=true;}
 }
 if(changed||sim._ilTorchAt==null){sim._ilTorchAt=sim.time;sim._torches=sim.units.filter((u     )=>u.alive&&u.torch);}
}
/* Baked once the battle is built (the house's doors hung, its lamps set): after the setups, before the first step. */
const baseStep=P.step;
P.step=function(dt     ){
 /* (Glass and windows) where the network is still to be built (power.ts builds it and switches its bulbs in the battle's
    first step), baked once it has been, with its lamps on; before the first step where there is none */
 if(on()&&!this._ilBaked&&this._powerBuilt!==false){this._ilBaked=true;this.interiorBake();}
 const r=baseStep.call(this,dt);
 if(on()&&!this._ilBaked){this._ilBaked=true;this.interiorBake();}
 if(on()&&this.interiorLight&&!this.result&&this.tick%6===0)weaponLights(this);
 return r;
};
})();
