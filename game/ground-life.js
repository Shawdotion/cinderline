/* GENERATED from src/ground-life.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living ground — grass, leaves and the wind in them.

   The ground was a picture and nothing on it moved: every map but the airfield and Pristan was the district texture's
   one colour and speckle, the trees stood still in any wind, and nothing grew. Now, by the battle's date (season.js), its
   wind and its gusts (environment.js, sward.js):

   THE GROUND'S KINDS ON EVERY MAP. A map nobody else paints (river-fx.js paints the airfield, pristan-fx.js Pristan) is
   painted into ground-kind.js's picture by sward.js's S.groundPaint, the same painter that lays the battle's own grid,
   so the drawing's meadow is the battle's meadow. The district's colours are tinted by the date over the grass: fresh
   green in May, straw in August, olive and brown in October.
   THE LEAVES LYING. The terrain's shader (gl-core.js leafLitter) lays this year's fallen leaves and last year's matted
   ones by the date, thickest under the deciduous crowns (a picture of them painted here) and a little downwind.
   GRASS. Blades, drawn on the GPU round the eye in rings of tufts, one tuft a cell of a grid fixed to the ground, so
   nothing swims as the eye moves: dense on meadow, short on cut grass, tall in reeds, thin in a wood, a weed or two on
   bare earth and gravel, none on a road, snow, ash or rubble. The height the grass stands to is the battle's (sward.js
   sim.swardGrid, cell for cell); where the battle has none, no blade stands over 25 cm, which hides nothing. Each blade
   bends downwind by the gust passing over it (the battle's gust field, sward.js S.gustAt), flutters, and is pushed aside
   and flattened round a man standing or lying in it.
   FALLING LEAVES. From the deciduous crowns in view, by the date: one in a while in summer, more as the leaves turn, more
   again in a gust; each falls at about a metre a second, swinging and tumbling as a leaf does, carried by the wind, and
   lies where it lands.
   THE CROWNS IN THE WIND (gl-core.js DISC_VS): each leans downwind by the drag of the gust on it and swings in a wave that
   runs through the wood at the wind's speed.
   AUTUMN TREE BY TREE (gl-world.js leafCol): from late August a birch goes yellow, a broadleaf yellow, orange or russet,
   each in its own time.

   Dead places stay dead: deep winter's snow, burnt ground, rubble and the road grow nothing.

   DRAWING ONLY: nothing here is read by the battle and nothing in it is written. S.livingGround {on, kinds, tints, leaves,
   grass, fall, sway, far (7.37.3: the sward on the ground, gl-core.js swardLook)}: off, the ground and the trees are drawn
   as 7.10 drew them. EST unless cited. */
(function(){
'use strict';
const root=typeof window!=='undefined'?window:globalThis;
const S=root.CinderSim&&CinderSim.Simulation;if(!S||!S.groundLook)return;
const LM=S.livingGround||(S.livingGround={on:true,kinds:true,tints:true,leaves:true,grass:true,fall:true,sway:true,far:true});
const on=(k      )=>LM.on!==false&&(k==null||LM[k]!==false);
const swardOn=()=>!!(S.swardModel&&S.swardModel.on===true);

/* ==== the date's look (sward.js S.groundLook), kept a frame ============================================================= */
const LOOK     ={sim:null,season:null,biome:null,weather:null,v:null};
function lookOf(s      ){
 s=s||(typeof sim!=='undefined'?sim:null);if(!s)return null;
 const when=s.atlas&&s.atlas.when;
 if(LOOK.sim===s&&LOOK.season===s.season&&LOOK.biome===s.biome&&LOOK.weather===s.weather&&LOOK.cw===(s.coldWater&&s.coldWater.season)&&LOOK.when===when)return LOOK.v;
 LOOK.sim=s;LOOK.season=s.season;LOOK.biome=s.biome;LOOK.weather=s.weather;LOOK.cw=s.coldWater&&s.coldWater.season;LOOK.when=when;
 return LOOK.v=S.groundLook(s);
}

/* ==== autumn, tree by tree ==============================================================================================

   A crown's colour on the day: the biome's green (gl-world.js LEAF) turned toward its own autumn colour by how far the
   season has gone and how early this tree is (a birch turns about a week before an oak; trees of a kind differ by as much
   again among themselves, EST). A birch goes yellow; a broadleaf by its kind among the Line's (lime and elm yellow, maple
   orange, oak russet), picked from its seed. Conifers and palms stay as they are, and so does the dry country's scrub. */
const hexRGB=(h     )=>{const v=parseInt(h.slice(1,7),16);return[(v>>16)&255,(v>>8)&255,v&255];};
const rgbHex=(c     )=>'#'+c.map((v     )=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const AUTUMN     ={birch:['#c7a33a','#d0ad42','#b8962f'],broadleaf:['#b9952f','#c08a2c','#b8642a','#a4532a','#8c5f2f','#7d5a2e'],
 /* 7.33: an orchard's apples and pears, yellow to brown */
 fruit:['#b9a03a','#a8822e','#8c5f2f']};
function trSeed(t     ,i     ){const h=Math.imul((t.seed|0)+i*2654435761,1597334677)>>>0;return(h%10000)/10000;}
const TURN_CACHE=new Map();let turnSim     =null,turnKey='';
function leafColour(t     ,hex     ){
 if(!on('tints')||!t||(t.kind!=='birch'&&t.kind!=='broadleaf'&&t.kind!=='fruit'))return hex;
 const L=lookOf();if(!L||!(L.turn>0))return hex;
 if(turnSim!==sim||turnKey!==L.doy+':'+L.biome){TURN_CACHE.clear();turnSim=sim;turnKey=L.doy+':'+L.biome;}
 const ck=t.id+':'+hex;let out=TURN_CACHE.get(ck);if(out)return out;
 const set=AUTUMN[t.kind],pick=set[Math.floor(trSeed(t,41)*set.length)];
 const early=(t.kind==='birch'?.16:0)+(trSeed(t,43)-.5)*.42;
 const v=Math.max(0,Math.min(1,L.turn*1.15+early));
 const a=hexRGB(hex),b=hexRGB(pick),k=v*v*(3-2*v)*.92;
 out=rgbHex([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]);
 TURN_CACHE.set(ck,out);return out;
}

/* A bush by the date: hawthorn, blackthorn and dogwood turn russet and yellow in October, and by November the thaw's look
   has them bare, a brown-grey tangle of twigs (the battle's density, what it hides, is its own and unchanged). */
const BUSH_AUTUMN=['#93623a','#a0833c','#8a4f32'],BUSH_BARE='#776b58';
const BUSH_CACHE=new Map();let bushKey='';
function bushColour(f     ,hex     ){
 if(!on('tints')||!f)return hex;
 const L=lookOf();if(!L||!(L.turn>0))return hex;
 const key=sim&&L.doy+':'+L.biome;if(key!==bushKey){BUSH_CACHE.clear();bushKey=key;}
 const ck=f.id+':'+hex;let out=BUSH_CACHE.get(ck);if(out)return out;
 const h=((Math.imul((f.id|0)+7,2654435761)>>>0)%1000)/1000;
 const late=L.biome==='thaw',pick=late?BUSH_BARE:BUSH_AUTUMN[Math.floor(h*BUSH_AUTUMN.length)];
 const v=late?.85:Math.max(0,Math.min(1,L.turn*1.1+(h-.5)*.4))*.85;
 const a=hexRGB(hex),b=hexRGB(pick);
 out=rgbHex([a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v,a[2]+(b[2]-a[2])*v]);
 BUSH_CACHE.set(ck,out);return out;
}

/* ==== the painter: the kinds on every map, the date's tints, the crowns' picture =========================================

   After every other painter (this file loads after pristan-fx.js, so its wrapper is the outermost): if none of them has
   painted the ground's kinds, sward.js's painter does, into ground-kind.js's picture. */
function h2(i     ,j     ,s     ){let h=(Math.imul(i|0,0x27d4eb2d)^Math.imul(j|0,0x165667b1)^s)>>>0;h=Math.imul(h^(h>>>15),0x85ebca6b)>>>0;h^=h>>>13;h=Math.imul(h,0xc2b2ae35)>>>0;h^=h>>>16;return(h>>>0)/4294967296;}
function vn(x     ,y     ,s     ){const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,ux=fx*fx*(3-2*fx),uy=fy*fy*(3-2*fy);
 const a=h2(i,j,s),b=h2(i+1,j,s),c=h2(i,j+1,s),d=h2(i+1,j+1,s);return a+(b-a)*ux+(c-a)*uy+(a-b-c+d)*ux*uy;}
const STATS     ={painted:0,paintMs:0,tintMs:0,grass:{tufts:0,draws:0},leaves:{trees:0,slots:0}};

function paintKinds(s     ){
 const GK=root.CinderGroundKind;
 if(!on('kinds')||!GK||!GK.on||GK.active||s.duelScenery||s.scenery)return false;
 const t0=performance.now();
 if(!S.groundPaint(s,{w:GK.width,h:GK.height,data:GK.data}))return false;
 if(GK.touch)GK.touch();
 GK.active=true;
 STATS.painted++;STATS.paintMs=Math.round((performance.now()-t0)*10)/10;
 tint(s,lookOf(s));
 return true;
}
/* The district's colours tinted by the date where the ground grows something: a June meadow green, August's straw, an
   October olive going brown, a thaw's dead grass the colour of wet straw; in patches of their own (7 m), so the ground is
   not a cloth of one colour. Laid over the district as a picture of its own (colour, and how much of it): a texel comes
   out as the ground's colour times (1 - a) plus the tint's times a, without reading the district back. */
const TINT     ={canvas:null};
/* the date's grass colour the tint lays (0-255) */
function liveOf(L     ){
 const g=L.green,fresh=[96,122,52],straw=[184,166,104],dead=[140,124,92],olive=[122,118,70];
 const mixc=(a     ,b     ,t     )=>[a[0]*t+b[0]*(1-t),a[1]*t+b[1]*(1-t),a[2]*t+b[2]*(1-t)];
 return L.biome==='summer'||L.biome==='arid'?mixc(fresh,straw,g):L.biome==='thaw'?mixc(fresh,dead,g):mixc(fresh,olive,g);
}
/* whether the tint is laid (as tint() decides) */
const tinted=(L     )=>!!(L&&on('tints')&&!L.snow&&L.biome!=='ashen'&&typeof districtTexture!=='undefined');
/* (Green) the open ground's field for the shaders (gl-core.js OPEN_GLSL): sward.js's bands and salts, the map and the
   kinds' picture's size, and the date's grass colour with each grass kind's share of it, as tint() lays them */
function openUniforms(g     ,u     ){
 if(!u.uOpenB)return;
 const GK=root.CinderGroundKind,O=GK&&GK.active&&S.groundOpen&&typeof sim!=='undefined'&&sim&&sim.map?S.groundOpen(sim):null;
 if(!O){g.uniform4f(u.uOpenB,0,1,0,1);return;}
 const L=lookOf(),[lo,hi,kl,km,kh]=O.bands,W=GK.width,H=GK.height,T=tinted(L),c=liveOf(L);
 g.uniform4f(u.uOpenB,lo,hi,1,Math.max(sim.map.w/W,sim.map.h/H));
 g.uniform4f(u.uOpenK,kl,km,kh,0);
 g.uniform4ui(u.uOpenSalt,O.salts[0],O.salts[1],O.salts[2],O.salts[3]);
 g.uniform4f(u.uOpenM,sim.map.w,sim.map.h,W,H);
 g.uniform4f(u.uOpenT,c[0]/255,c[1]/255,c[2]/255,1);
 g.uniform4f(u.uOpenW,T?.78:0,T?.92:0,T?.1755:0,0);
 /* the loam (tint()'s ploughland soil, by how wet the country lies) and how much of it bare open ground shows */
 const wetL=L.biome==='thaw'?.7:L.biome==='summer'||L.biome==='arid'?.15:.45,sl=[112*wetL+156*(1-wetL),90*wetL+132*(1-wetL),68*wetL+102*(1-wetL)];
 if(u.uOpenS)g.uniform4f(u.uOpenS,sl[0]/255,sl[1]/255,sl[2]/255,L.biome==='arid'||L.biome==='ashen'?0:.6);
}
function tint(s     ,L     ){
 if(!on('tints')||L.snow||L.biome==='ashen'||typeof districtTexture==='undefined'||typeof document==='undefined')return;
 const t0=performance.now(),GK=root.CinderGroundKind,K=GK.KIND,W=GK.width,H=GK.height,data=GK.data;
 const cv=TINT.canvas||(TINT.canvas=document.createElement('canvas'));cv.width=W;cv.height=H;
 const tc2     =cv.getContext('2d'),img=tc2.createImageData(W,H),px=img.data,g=L.green;
 const fresh=[96,122,52],straw=[184,166,104],dead=[140,124,92],olive=[122,118,70];
 const mixc=(a     ,b     ,t     )=>[a[0]*t+b[0]*(1-t),a[1]*t+b[1]*(1-t),a[2]*t+b[2]*(1-t)];
 const live=liveOf(L);
 /* (Green) The date's colour only: the patches are the shader's now, at their size in the world (gl-core.js
    swardTone). Painted here they were a field of 7 m sampled on a grid of the map's size over 257 (7.8 m on 2 km,
    coarser than the field itself) and each texel one colour or the other by a hard line: on 320 m small patches, on
    2 km a sheet of green and brown blots. Every texel of a kind now takes the weight its patches had on the mean. */
 const KM=K.meadow,KG=K.grass,KF=K.forest,KR=K.reeds,KP=K.plough;
 /* (Lie of the land) ploughland is turned soil, a loam's brown, darker where the country lies wet (EST colours), laid
    over the district's colour as strongly as the grass is: a ploughed field is the colour of its earth */
 const wetL=L.biome==='thaw'?.7:L.biome==='summer'||L.biome==='arid'?.15:.45,soil=mixc([112,90,68],[156,132,102],wetL);
 for(let j=0;j<H;j++){
  const o=j*W;
  for(let i=0;i<W;i++){
   const k=data[o+i];
   if(k===KP&&KP!=null){const q=(o+i)*4;px[q]=soil[0];px[q+1]=soil[1];px[q+2]=soil[2];px[q+3]=190;continue;}
   if(k!==KM&&k!==KG&&k!==KF&&k!==KR)continue;
   /* (Green) how much of a kind's ground the grass covers: a grazed or mown sward all but wholly, a meadow most, reeds
      and the forest floor less (it was half and less everywhere, so a pasture showed the pale ground between its blades) */
   const w=k===KF?.1755:k===KG?.92:k===KR?.7:.78,q=(o+i)*4;
   px[q]=live[0];px[q+1]=live[1];px[q+2]=live[2];px[q+3]=w*255;
  }
 }
 tc2.putImageData(img,0,0);
 districtTexture.getContext('2d').drawImage(cv,0,0);
 STATS.tintMs=Math.round((performance.now()-t0)*10)/10;
}
/* The deciduous crowns over the ground, where their leaves lie: a soft disc a little wider than each crown and carried a
   little downwind, on a picture of 512 x 384 over the map (the terrain reads it as uCanopy). */
const CAN     ={canvas:null,serial:0,sim:null};
function paintCanopy(s     ){
 if(typeof document==='undefined')return;
 const cv=CAN.canvas||(CAN.canvas=document.createElement('canvas'));cv.width=512;cv.height=384;
 const c     =cv.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,512,384);
 const sx=512/s.map.w,sy=384/s.map.h,w=s.wind||{x:0,y:0},ws=Math.hypot(w.x||0,w.y||0),dx=ws>.05?w.x/ws:0,dy=ws>.05?w.y/ws:0,drift=Math.min(2.5,ws*.35);
 c.globalCompositeOperation='lighter';
 for(const t of s.trees||[]){
  if(t.removed||t.kind!=='broadleaf'&&t.kind!=='birch'&&t.kind!=='fruit'||!(t.crownR>0))continue;
  const r=t.crownR*(1.25+ws*.04),fa=t.fellAngle||0,lay=Math.min(t.h*.8,10);
  const x=(t.felled?t.x+Math.cos(fa)*lay:t.x)+dx*drift,y=(t.felled?t.y+Math.sin(fa)*lay:t.y)+dy*drift;
  const g=c.createRadialGradient(x*sx,y*sy,0,x*sx,y*sy,Math.max(1,r*sx));
  g.addColorStop(0,'rgba(255,0,0,.85)');g.addColorStop(.6,'rgba(255,0,0,.55)');g.addColorStop(1,'rgba(255,0,0,0)');
  c.fillStyle=g;c.beginPath();c.ellipse(x*sx,y*sy,Math.max(1,r*sx),Math.max(1,r*sy),0,0,7);c.fill();
 }
 c.globalCompositeOperation='source-over';
 CAN.serial++;CAN.sim=s;
}
if(typeof rebuildDistrict==='function'){
 const previous=rebuildDistrict;
 rebuildDistrict=function(         ){
  const out=previous.apply(this,arguments);
  if(on()&&typeof sim!=='undefined'&&sim&&sim.map){
   try{paintKinds(sim);}catch(e){console.warn('Cinderline: the living ground could not paint the ground.',e);}
   try{if(on('leaves'))paintCanopy(sim);}catch(e){console.warn('Cinderline: the living ground could not paint the crowns.',e);}
  }
  return out;
 };
}

/* ==== the GPU ============================================================================================================ */
const GL=root.CinderGL,I=GL&&GL.internal,gl=I&&I.gl,C=I&&I.core;
const LEAFK=new Float32Array(18);
{const GK=root.CinderGroundKind;if(GK&&GK.DETAIL)GK.DETAIL.forEach((d     ,i     )=>{if(i<18)LEAFK[i]=d.leaves||0;});}
/* the drawing's seconds are the battle's (paused, the grass is still), kept under an hour for the shaders' sines; the
   gusts' own run is handed over whole (sward.js S.gustRun), so they never jump */
const clockNow=()=>typeof sim!=='undefined'&&sim?sim.time%3600:0;
/* the wind and the gusts, for any program that has GUST_GLSL (gl-core.js) */
function gustUniforms(g     ,u     ){
 const w=sim&&sim.wind||{x:0,y:0,gust:1},s=Math.hypot(w.x||0,w.y||0),run=S.gustRun(sim,sim.time),salts=S.gustSalts(sim);
 if(u.uGust)g.uniform4f(u.uGust,s>.05?w.x/s:1,s>.05?w.y/s:0,s,s>.05?Math.max(0,Math.min(.8,(w.gust||1)-1)):0);
 if(u.uGustRun)g.uniform4f(u.uGustRun,run[0],run[1],run[2],run[3]);
 if(u.uGustSalt)g.uniform3ui(u.uGustSalt,salts[0],salts[1],salts[2]);
}
let canTex     =null,canSerial=-1,canSim     =null;
function canopyTex(){
 if(!gl||!CAN.canvas)return null;
 if(canTex&&canSerial===CAN.serial&&canSim===CAN.sim)return canTex;
 canTex=canTex||gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,canTex);
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,CAN.canvas);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 canSerial=CAN.serial;canSim=CAN.sim;
 return canTex;
}
/* the terrain's uniforms (gl-world.js livingBind) */
function terrain(g     ,u     ){
 const L=on()?lookOf():null;
 const leaves=L&&on('leaves')&&(L.fresh>0||L.old>0),tex=leaves?canopyTex():null;
 g.uniform4f(u.uLeaves,leaves?L.fresh:0,leaves?Math.max(.45,L.turn):0,leaves?L.old:0,leaves&&tex?1:0);
 if(leaves&&tex){g.uniform1fv(u.uLeafK,LEAFK);g.activeTexture(g.TEXTURE14);g.bindTexture(g.TEXTURE_2D,tex);g.uniform1i(u.uCanopy,14);g.activeTexture(g.TEXTURE0);}
 if(L&&on('grass')){gustUniforms(g,u);if(u.uGrassTall)g.uniform1f(u.uGrassTall,L.tall);}
 else{if(u.uGust)g.uniform4f(u.uGust,0,0,0,0);if(u.uGrassTall)g.uniform1f(u.uGrassTall,0);}
 openUniforms(g,u);
 /* (7.37.3) the sward as the ground shows it (gl-core.js swardLook): the blades' own numbers, unit 15 for the heights */
 if(u.uSwardMap){
  const look=!!(L&&on('grass')&&on('far')&&typeof sim!=='undefined'&&sim&&sim.map);
  g.uniform4f(u.uSwardMap,look?1/sim.map.w:0,look?1/sim.map.h:0,look?1:0,0);
  if(look){
   const SG=swardOn()?swardTex():null;
   g.activeTexture(g.TEXTURE15);g.bindTexture(g.TEXTURE_2D,SG?swTex:null);g.uniform1i(u.uSward,15);g.activeTexture(g.TEXTURE0);
   g.uniform4f(u.uSwardM,SG?1:0,SG?1/SG.c:1,SG?SG.w:0,SG?SG.h:0);
   g.uniform4fv(u.uGrassK,grassKinds(L));
   g.uniform4f(u.uGrassC,L.green,grassDead(L),L.lodge,OWN_MAX);
  }
 }
 /* (the meadow) from a man's eyes, the ground under long grass drawn where the eye meets the grass (gl-core.js
    TERRAIN_VS): the battle's heights on unit 15, the eye, where the ground rises and the grass's k */
 if(u.uMeadow){
  /* (Breaking trail) not on snow: the stalks standing out of it are a few to a tuft, and the eye meets the snow between */
  const POV=I.POV,SG=L&&!L.snow&&on('grass')&&MEADOW.on&&POV&&POV.on&&swardOn()&&typeof sim!=='undefined'&&sim&&sim.map?swardTex():null;
  if(SG){g.activeTexture(g.TEXTURE15);g.bindTexture(g.TEXTURE_2D,swTex);g.uniform1i(u.uSward,15);g.activeTexture(g.TEXTURE0);
   g.uniform4f(u.uSwardM,1,1/SG.c,SG.w,SG.h);g.uniform4f(u.uMeadow,POV.eye.x,POV.eye.y,POV.eye.z,1);g.uniform4f(u.uMeadowR,MEADOW.start,MEADOW.full,meadowK(),0);g.uniform4f(u.uGrassC,L.green,grassDead(L),L.lodge,OWN_MAX);
   /* (One sheet) where the ground is laid in two grids, the rise the coarse grid's: its step, the height picture's texels
      a step, on unit 22 (gl-core.js TERRAIN_VS). MEADOW.oneSheet false: each vertex its own rise, as before. */
   if(u.uMeadowC){const t=GL.fineTerrain&&GL.fineTerrain.terrain&&GL.fineTerrain.terrain(),G=I.ground,M=t&&t.fine&&t.pool?t.pool.Mt:0;
    const one=MEADOW.oneSheet!==false&&M>0&&G.height&&t.step>0;
    if(one){g.activeTexture(g.TEXTURE0+22);g.bindTexture(g.TEXTURE_2D,G.height);g.uniform1i(u.uMeadowZ,22);g.activeTexture(g.TEXTURE0);}
    g.uniform4f(u.uMeadowC,one?t.step:0,one?M:1,sim.map.w,sim.map.h);}}
  else g.uniform4f(u.uMeadow,0,0,0,0);
 }
}
/* (the meadow) the grass's top as the far ground: on; where the ground starts to rise toward it and where it is wholly
   risen (m from the eye: the blades nearer stand on the ground, and hide the rise); the grass's k, a metre of grass
   putting out 1 - e^-k of a look: null for the battle's own (sward.js: its hide, 1.15, times its meadow grass's leaf,
   0.5 a metre: 0.575), so that the picture hides what the battle hides */
const MEADOW     ={on:true,start:5,full:25,k:null,oneSheet:true};
const meadowK=()=>{if(MEADOW.k >0)return MEADOW.k;const N=S.swardModel&&S.swardModel.n,h=S.treeModel&&S.treeModel.hide||1.15;return h*(N&&N.leaf&&N.leaf[8]||.5);};
/* the crowns' pass (gl-world.js livingBind with SWAY_NOW): the wind, the clock; and the gusts */
function sway(u     ){
 if(!on('sway'))return null;const w=sim&&sim.wind;if(!w)return null;
 if(u)gustUniforms(gl,u);
 return[w.x||0,w.y||0,clockNow()];
}

/* ---- the battle's grass heights, as a picture (R8, centimetres, a texel a cell of sim.swardGrid) ---------------------- */
let swTex     =null,swOf     =null,swStamp=-1;
function swardTex(){
 if(!gl||!sim||!sim.swardGrid)return null;
 const G=sim.swardGrid();
 /* (Bursts) and again when a crater has bared some of it (craters.js turn: G.stamp) */
 if(swTex&&swOf===G&&swStamp===(G.stamp||0))return G;
 swTex=swTex||gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,swTex);
 gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,G.w,G.h,0,gl.RED,gl.UNSIGNED_BYTE,G.hgt);
 gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);
 /* (7.37.3) filtered: the ground's look reads between the cells (gl-core.js standAt); the blades take their cell whole
    (texelFetch, which no filter touches) */
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 swOf=G;swStamp=G.stamp||0;
 return G;
}

/* ---- the grass ----------------------------------------------------------------------------------------------------------

   A tuft is a few blades from one root; a ring is a grid of cells, one tuft a cell, fixed to the ground (the cell's corner
   is a whole number of cells), round the eye. Three rings, each coarser and wider than the last and each fading out at its
   edge (its tufts sink into the ground), so the near ground is thick with grass and the far ground has fewer, bigger
   tufts over the pattern the terrain draws: a tuft every 14 cm square near the eye (fifty a square metre, and the next
   ring's under them), every 32 cm out to 18 m, every 70 cm to 46 m. Each ring is drawn in a spiral out from the eye, nearest
   first, so that most of what the near blades hide is never shaded (from a man lying in a July meadow the grass took 8 ms
   of the GPU drawn in rows, 1.4 in the spiral). On the map, pulled close, one ring over the view. */
const GRASS_VS=()=>`#version 300 es
layout(location=0)in float aV;
/* (the meadow) from a man's eyes, the tuft's cell from the eye's (whole cells), one of those in view (viewCells below) */
layout(location=1)in ivec2 aCell;
uniform float uCull;      // 1: the cells come as aCell; 0: the square spiral of the whole ring (on the map)
uniform mat4 uMVP;
uniform vec4 uRing;       // the eye's cell (x, y: whole cells), cell size (m), unused
uniform vec4 uRingB;      // the eye (x, y), the ring's radius, where its fade starts (m)
/* (the meadow) a ring that starts out from the eye: its inner edge and the metres its tufts take to rise there (0: none);
   and where the ground is drawn risen to the grass's top (gl-core.js TERRAIN_VS): the eye's height (z), where it starts
   to rise and is wholly risen (m), the grass's k (0: not risen) */
uniform vec2 uRingIn;uniform vec4 uMeadowG;
uniform vec4 uShape;      // blades a tuft, vertices a blade (9 bent, 3 straight), a blade's width (m), the ring's share of the height
uniform sampler2D uKindT;uniform vec4 uKindM;    // on, texels across, down
uniform sampler2D uHgt;uniform vec4 uHgtM;       // 1/w, 1/h (m), on
/* (Lie of the land) the ground drawn under a root: the heights' picture is the surface drawn at its nodes (gl-world.js
   groundTexture, fineTerrain), read between the four round the root as the mesh is, not the nearest one, so a blade on
   a ditch's side stands on the side and not a step above or below it */
float hgtAt(vec2 p){ivec2 n=textureSize(uHgt,0);vec2 f=clamp(p*uHgtM.xy*vec2(n-1),vec2(0.),vec2(n-1));ivec2 i=min(ivec2(f),n-2);vec2 t=f-vec2(i);
 float a=texelFetch(uHgt,i,0).r,b=texelFetch(uHgt,i+ivec2(1,0),0).r,c=texelFetch(uHgt,i+ivec2(0,1),0).r,d=texelFetch(uHgt,i+ivec2(1,1),0).r;
 return mix(mix(a,b,t.x),mix(c,d,t.x),t.y);}
uniform sampler2D uCol;                          // the district's colours
uniform sampler2D uOccT;uniform vec4 uOccM;      // structures' tops: 1/map w, 1/map h, on
uniform highp sampler2D uSward;uniform vec4 uSwardM;  // the battle's grass heights (cm): on, cells a metre, cells across, down
uniform vec4 uMap;                               // 1/map w, 1/map h
uniform vec4 uGrassK[18];                        // a kind's grass: blade length (m), share of cells with a tuft, stiffness, patchiness
uniform vec4 uGrassC;                            // green (0..1), share of dead stems, lodged (0..1), the most the drawing grows on its own (m)
uniform float uClock;
uniform vec4 uMen[16];uniform int uMenN;         // a man or a vehicle in the grass: x, y, reach (m), lying (1) or standing (0)
/* (Bursts) the battle's bursts of the last seconds (sim.bursts): x, y, when (the clock's seconds), W^(1/3) of its blast */
uniform vec4 uBlast[4];uniform int uBlastN;
/* A burst's blast going out over the grass. Behind its shock the air moves at u = Ps / (rho c) (24 m/s at 10 kPa), Ps
   by Kinney and Graham at the root's scaled distance Z = r / W^(1/3) (blast-throw.js overpressure, the same sum), the
   shock there r / 343 s after the burst. Too short to bend a blade as a wind does, it strikes it: the blade swings over
   away from the burst and back, a damped swing of its own (some 2 Hz, gone in a second), as far as a gust of u would
   lay it (EST: the bend a steady wind gives, 0.42 of the blade at 11 m/s, as the gusts here) */
vec2 blastPush(vec2 root,float stiff){
 vec2 D=vec2(0.);
 for(int q=0;q<4;q++){if(q>=uBlastN)break;vec4 B=uBlast[q];vec2 dv=root-B.xy;float r=max(length(dv),.3),t=uClock-B.z-r/343.;
  if(t>0.&&t<2.){float Z=r/max(B.w,.05),a=Z/4.5,b1=Z/.048,c1=Z/.32,d1=Z/1.35;
   float ps=101.325*808.*(1.+a*a)/sqrt((1.+b1*b1)*(1.+c1*c1)*(1.+d1*d1)),u=ps*1000./412.;
   D+=dv/r*min(.95,.42*u/11.)*(1.-.4*stiff)*exp(-t*3.)*sin(t*14.)/.73;}}
 return D;
}
uniform float uGz;                               // the ground's height about the eye (m): a root out of the picture is let go
/* (7.37.3) on the map: the level of the grid (x), the share of its tufts that are not the next level's gone (y, 0..1),
   how much of the grass is drawn at all (z, 0..1), on (w) */
uniform vec4 uNest;
/* (7.33) the standing corn (stands.js, the battle's): where it stands and how high (R, cm), its kind (G), at uStandM.y texels a
   metre; on (x) and among the men (w: on the map the corn's top is the canopy's alone). uCornC: a kind's ears' colour, ripe */
uniform highp sampler2D uStandT;uniform vec4 uStandM;uniform vec4 uCornC[8];
${C.GUST_GLSL}
${C.OPEN_GLSL||""}
${C.SWARD_TONE_GLSL||"vec3 swardTone(vec2 p,float px,float g){return vec3(1.);}"}
${C.TRAIL_GLSL||"float trailAt(vec2 p){return 0.;}"}
out vec3 vPos;out vec3 vCol;out vec3 vN;
/* (Green) how far up its blade (0 the root, 1 the tip), its own number, a seed head (1) or not, how wet */
out vec4 vB;
uniform vec2 uVP;                                // the picture's size (pixels)
uniform float uFar;                              // a far ring: the kind by its texel, the tone's coarse octaves only
float gh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float th(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float tn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(th(i),th(i+vec2(1,0)),f.x),mix(th(i+vec2(0,1)),th(i+vec2(1,1)),f.x),f.y);}
void kill(){gl_Position=vec4(2.,2.,2.,1.);vPos=vec3(0.);vCol=vec3(0.);vN=vec3(0.,0.,1.);vB=vec4(0.);}
/* (Green) a blade's corner by its vertex: four levels up it (a quad, a quad and the tip's triangle: 15 vertices) or
   three (9) or a straight blade's one triangle (3); the level (0..3) and the side (-1, 0, 1) */
ivec2 corner(int vb,int c){
 if(vb==15){int q=c/6,r=c-q*6;
  if(q<2)return r==0?ivec2(q,-1):r==1?ivec2(q,1):r==2?ivec2(q+1,-1):r==3?ivec2(q,1):r==4?ivec2(q+1,1):ivec2(q+1,-1);
  int m=c-12;return m==0?ivec2(2,-1):m==1?ivec2(2,1):ivec2(3,0);}
 if(vb==9){int q=c/3,r=c-q*3;
  ivec2 L=q==0?(r==0?ivec2(0,-1):r==1?ivec2(0,1):ivec2(1,-1)):q==1?(r==0?ivec2(0,1):r==1?ivec2(1,1):ivec2(1,-1)):(r==0?ivec2(1,-1):r==1?ivec2(1,1):ivec2(3,0));
  return L;}
 return c==2?ivec2(3,0):ivec2(0,c==0?-1:1);
}
/* the k-th cell of a square spiral out from the middle: ring r holds the cells (2r - 1)^2 to (2r + 1)^2 - 1, four sides
   of 2r each. Nearest first, so the near blades are drawn before what they hide and most of what is behind them is never
   shaded at all. */
ivec2 spiral(int k){
 if(k==0)return ivec2(0);
 int r=int(floor((sqrt(float(k))+1.)*.5));
 if(k<(2*r-1)*(2*r-1))r--;else if(k>=(2*r+1)*(2*r+1))r++;
 int m=k-(2*r-1)*(2*r-1),side=m/(2*r),off=m-side*2*r;
 return side==0?ivec2(r,-r+1+off):side==1?ivec2(r-1-off,r):side==2?ivec2(-r,r-1-off):ivec2(-r+1+off,-r);
}
/* (7.37.3) The map's grids nest: a cell of level j is four of level j - 1, and its tuft is the tuft of one of the four,
   the one this picks (0 or 1 across, 0 or 1 down, by the cell's own hash). Followed down to level 0, every cell of every
   level is one tuft of the finest grid, always the same one: zooming out only takes tufts away, never moves one. */
vec2 kid(vec2 P,int j){float f=float(j);return vec2(step(.5,gh(P+vec2(f*31.7,f*7.3))),step(.5,gh(P+vec2(f*13.1+5.,f*29.3+11.))));}
/* a stem of corn: the k-th of the tuft, from the root to its ear; the ear the top tenth of it (EST 8 to 10 cm of a 1.35 m
   stem), a little wider than the stem and the date's colour, the stem under it greener and dark toward the ground */
void corn(vec2 cell,vec2 root,float sh,vec4 cc){
 int vb=int(uShape.y),vid=int(aV),b=vid/vb,c=vid-b*vb;
 if(b>=int(uShape.x)){kill();return;}
 float d=distance(root,uRingB.xy),fade=1.-smoothstep(uRingB.w,uRingB.z,d);
 if(fade<.02){kill();return;}
 vec2 bs=cell*1.37+float(b)*7.13;
 float a0=gh(bs)*6.2832;vec2 out2=vec2(cos(a0),sin(a0));
 vec2 base=root+out2*(.01+.03*gh(bs+1.7));
 float g=uHgtM.z>.5?hgtAt(root):0.;
 /* each its own height: most of them to the canopy's top, some short and some standing over it */
 float Hb=sh*(1.+.12*gh(bs+2.9));
 vec3 G=gustDir(root);float ws=G.z;
 float sway=sin(uClock*(1.6+.8*gh(bs+4.4))+dot(root,G.xy)*.6+gh(bs+5.5)*1.5)*(.015+.006*ws);
 vec2 D=out2*(.05+.06*gh(bs+6.6))+G.xy*(.02+.1*clamp(ws/11.,0.,1.2))+vec2(-G.y,G.x)*sway;
 for(int m=0;m<16;m++){if(m>=uMenN)break;vec4 M=uMen[m];vec2 dv=root-M.xy;float dm=length(dv);
  if(dm<M.z+.15){float p=1.-dm/(M.z+.15);D+=(dm>1e-3?dv/dm:out2)*p*.9;Hb*=1.-.6*p*(M.w>.5?1.:.4);}}
 D+=blastPush(root,0.);   /* (Bursts) */
 float dl=length(D);if(dl>.9){D*=.9/dl;dl=.9;}
 float s,side;
 {ivec2 L=corner(vb,c);s=L.x==0?0.:L.x==1?(vb==15?.6:.88):L.x==2?.88:1.;side=float(L.y);}
 vec2 xy=base+D*Hb*s*s;
 float z=g+Hb*s*sqrt(max(.04,1.-dl*dl*s));
 /* the stem a few millimetres, the ear (its top eighth) about 13 mm across and narrowing to its awns; far off a little
    wider, so a stem is never much under a pixel and does not flicker */
 float ew=(.013+.0005*d)*(.8+.4*gh(bs+8.2)),w=s<.01?ew*.3:s<.99?ew:0.;
 vec2 face=vec2(cos(gh(bs+3.1)*6.2832),sin(gh(bs+3.1)*6.2832)),sideV=vec2(-face.y,face.x);
 xy+=sideV*side*w*.5;
 vPos=vec3(xy,z);
 vN=normalize(vec3(sideV*.25,1.));
 vec3 ear=cc.rgb*(.86+.28*gh(bs+13.7)),stem=mix(vec3(.30,.40,.16),cc.rgb*.85,cc.a*.8);
 vCol=s>.95?ear*1.06:s>.5?mix(stem,ear,.6):stem*mix(.45,1.,s);
 vB=vec4(s,gh(bs+31.1),0.,0.);
 gl_Position=uMVP*vec4(vPos,1.);
}
void main(){
 int id=gl_InstanceID;
 vec2 cell=uRing.xy+(uCull>.5?vec2(aCell):vec2(spiral(id)));
 float cs=uRing.z,vis=1.;
 vec2 root;
 if(uNest.w>.5){
  /* (7.37.3) on the map: this cell of level L is one tuft of level 0 (kid), placed in its own fine cell. Thinning toward
     level L + 1, a tuft that is not also that level's (not its parent's pick) sinks into the ground, each at its own
     moment by its rank; by the next level only the parent's picks are left, which are that level's tufts exactly. Below
     the zoom the grass is drawn at, every tuft sinks the same way. */
  int L=int(uNest.x);
  vec2 P=floor(cell*.5);
  bool kept=all(equal(cell,P*2.+kid(P,L+1)));
  vec2 c0=cell;for(int j=8;j>0;j--){if(j>L)continue;c0=c0*2.+kid(c0,j);}
  root=(c0+vec2(gh(c0),gh(c0+17.31)))*(cs/exp2(float(L)));
  if(!kept)vis=1.-clamp((uNest.y-.8*gh(c0+7.7))/.2,0.,1.);
  vis*=clamp((uNest.z-.8*gh(c0+3.3))/.2,0.,1.);
  if(vis<.02){kill();return;}
  cell=c0;   // its looks by the tuft, not by the level's cell: the same tuft at every level
 }else root=(cell+vec2(gh(cell),gh(cell+17.31)))*cs;
 float d=distance(root,uRingB.xy);
 if(d>uRingB.z||uKindM.x<.5){kill();return;}
 /* out to either side of the picture or behind the eye, before anything else is read for it. (Edge to edge 7.299) The
    root on its own ground and 1.5 m over it: it was tried at one height for the whole ring (the eye's less 1.6 m), so
    on a slope or over a valley a root lower than his feet was tried too high, and looking down that put it further
    out in the picture than it is, and let it go inside the edge. And outside a side by more than a tuft's lean
    (1.2 m), measured square to that side (the picture's x - w over the length of its row's gradient: in metres), where
    it was 15% of the depth, under a blade's lean near the eye. */
 {float g0=uHgtM.z>.5?hgtAt(root):uGz;
  vec4 c0=uMVP*vec4(root,g0,1.),c1=uMVP*vec4(root,g0+1.5,1.);
  vec3 r0=vec3(uMVP[0][0],uMVP[1][0],uMVP[2][0]),r3=vec3(uMVP[0][3],uMVP[1][3],uMVP[2][3]);
  float sR=1.2*length(r0-r3),sL=1.2*length(r0+r3);
  if(c0.w<.05&&c1.w<.05||c0.x-c0.w>sR&&c1.x-c1.w>sR||-c0.x-c0.w>sL&&-c1.x-c1.w>sL){kill();return;}}
 vec2 uv=root*uMap.xy;
 if(uv.x<0.||uv.y<0.||uv.x>=1.||uv.y>=1.){kill();return;}
 /* (7.33) in the standing corn a tuft is stems of it, as high as the battle's corn stands there, each an ear at its top:
    stiff, leaning down the wind with the gust and swaying a little, pushed aside round a man. Below the ears the canopy
    (gl-world.js cropCanopy) covers them; it is the ears standing out of its top, each its own height, that make the near
    corn a field of ears and not a sheet. Among the men only. */
 if(uStandM.x>.5&&uStandM.w>.5){
  ivec2 sc=ivec2(root*uStandM.y);
  if(sc.x>=0&&sc.y>=0&&sc.x<int(uStandM.z)&&sc.y<textureSize(uStandT,0).y){
   vec2 st=texelFetch(uStandT,sc,0).rg;
   float sh=st.r*2.55;int ki=int(st.g*255.+.5)%8;
   /* (7.147.9 Standing maize) the tall crops (5, 6) are their plants' (drawPlants), not ears */
   if(sh>.25&&ki<5){corn(cell,root,sh,uCornC[ki]);return;}
  }
 }
 int k=int(texelFetch(uKindT,ivec2(uv*uKindM.yz),0).r*255.+.5)&127;   // less the cliff's bit (gl-world.js cliffFlags)
 /* (Green) on open ground, the kind its own field gives at the root (gl-core.js OPEN_GLSL), as the ground under it shows */
 if(uFar<.5&&uOpenB.z>.5&&openTexel(root,k))k=openKind(openField(root,.05));
 /* (The arena 7.189) no grass past the table's eighteen kinds (a hall's floors; clamped they were reeds) */
 vec4 K=k>17?vec4(0.):uGrassK[min(k,17)];
 if(K.x<=0.){kill();return;}
 /* how high it stands: the battle's grass where the battle has it, cell for cell; elsewhere the kind's by the date, no
    higher than the drawing may grow on its own */
 float stand=1.-.55*uGrassC.z*(1.-K.z);
 float hb=0.;
 if(uSwardM.x>.5){ivec2 sc=ivec2(root*uSwardM.y);if(sc.x>=0&&sc.y>=0&&sc.x<int(uSwardM.z)&&sc.y<int(uSwardM.w))hb=texelFetch(uSward,sc,0).r*2.55;}
 /* (Breaking trail) on snow, last year's stalks where the battle's grass stands out of it, read between its cells (they are
    two metres on a big map: whole cells were squares of stalks), none where it does not, nor where a foot or a wheel has
    pressed the snow (trodden down into it) */
 if(k==16){
  if(uSwardM.x>.5)hb=texture(uSward,root*uSwardM.y/uSwardM.zw).r*2.55;
  if(hb<.015||trailAt(root)>.012){kill();return;}
 }
 float tus=mix(1.,smoothstep(.28,.72,tn(root*.55+3.7)),K.w);
 float keep=K.y*(hb>0.?1.:mix(.25,1.,tus));
 /* (Breaking trail) the stalks out of the snow in clumps a metre or two across (last year's tussocks), and fewer where
    only their tips stand out of it */
 if(k==16)keep*=clamp(hb/.06,.25,1.)*mix(.3,1.35,smoothstep(.3,.72,tn(root*.8+21.)));
 if(gh(cell+5.13)>keep){kill();return;}
 float len=hb>0.?hb/stand:min(K.x,uGrassC.w/stand)*(.55+.45*tus);
 float g=uHgtM.z>.5?hgtAt(root):0.;
 /* (the meadow) past where the ground is drawn risen to the grass's top, by the same sum, only the part of a blade that
    stands out of it is drawn (4 cm more, for the cells read between): the rest is under what the eye meets there */
 float lift=0.;
 if(uMeadowG.w>0.&&hb>.05){float e=uMeadowG.x-g-hb,sl=e>0.?e*inversesqrt(d*d+e*e):0.;lift=max(0.,clamp(hb-sl/uMeadowG.w,0.,hb)*smoothstep(uMeadowG.y,uMeadowG.z,d)-.04);}
 if(uOccM.z>.5&&texture(uOccT,root*uOccM.xy).r>g+.22){kill();return;}
 float fade=(1.-smoothstep(uRingB.w,uRingB.z,d))*(uRingIn.x>0.?smoothstep(uRingIn.x,uRingIn.x+uRingIn.y,d):1.);
 float H=len*uShape.w*(.8+.35*gh(cell+9.71))*fade*vis;
 if(H<.012){kill();return;}
 /* which blade of the tuft, and which corner of it */
 int vb=int(uShape.y),vid=int(aV),b=vid/vb,c=vid-b*vb;
 if(b>=int(uShape.x)||k==16&&b>=3){kill();return;}   // (Breaking trail) a stalk's tuft a few stems
 vec2 bs=cell*1.37+float(b)*7.13;
 float a0=gh(bs)*6.2832,a1=gh(bs+3.1)*6.2832;
 vec2 out2=vec2(cos(a0),sin(a0)),face=vec2(cos(a1),sin(a1));
 vec2 base=root+out2*(.012+.035*gh(bs+1.7))*min(1.,H*3.);
 float Hb=H*(.72+.38*gh(bs+2.9));
 /* where its tip goes: splayed out from the root, bent down the wind by the gust passing over it (a stiff stem less),
    fluttering, lying over where it is lodged, pushed away from a man and pressed down under one */
 vec3 G=gustDir(root);
 float stiff=K.z,ws=G.z;
 float flutter=sin(uClock*(4.5+3.*gh(bs+4.4))+gh(bs+5.5)*6.2832)*(.05+.012*ws);
 float bend=(.05+.42*clamp(ws/11.,0.,1.2))*(1.-.6*stiff);
 vec2 D=out2*(.16+.2*gh(bs+6.6))*(1.-.5*stiff)+G.xy*bend+face*flutter*(1.-stiff);
 D+=out2*uGrassC.z*.9*(1.-stiff);
 float press=0.;
 for(int m=0;m<16;m++){if(m>=uMenN)break;vec4 M=uMen[m];vec2 dv=root-M.xy;float dm=length(dv);
  if(dm<M.z){float p=1.-dm/M.z;D+=(dm>1e-3?dv/dm:out2)*p*1.1;press=max(press,p*(M.w>.5?1.:.55));}}
 D+=blastPush(root,stiff);   /* (Bursts) */
 float dl=length(D);if(dl>.95){D*=.95/dl;dl=.95;}
 Hb*=1.-.75*press;
 if(Hb<=lift+.02){kill();return;}
 float Ho=Hb-lift;   // what of it stands out
 /* (Green) A seed head: in a meadow from late May to the hay (the date's green between a fifth and nine tenths: heads
    out, then ripening), one stem in some tufts stands a third over the leaves, bare to its head and the head a spike
    a twelfth of it (timothy, foxtail, the bents' and fescues' narrow panicles: EST 6 to 12 cm on a stem of 0.6 to 1 m),
    purple-grey and green when fresh, buff when ripe. A stiff stem: the wind bends it less, and a man still presses it. */
 float drift=.35+1.3*smoothstep(.35,.75,tn(root*.045+vec2(3.3,8.1)));   // (Green) heads and flowers come in drifts
 bool head=vb==15&&b==0&&(k==8||k==17)&&uGrassC.x>.2&&uGrassC.x<.92&&gh(cell+41.3)<(.38*K.w+.12)*drift&&Hb>.25
  /* (Breaking trail) out of the snow, last summer's seed heads dried on their stems (EST: a third of a rough meadow's
     stalks) */
  ||vb==15&&b==0&&k==16&&gh(cell+41.3)<.34*drift&&Hb>.06;
 if(head){Hb*=1.32+.2*gh(bs+43.1);Ho=Hb-lift;if(Ho<=.05){kill();return;}D*=.55;dl=length(D);}
 /* (Green) Wildflowers: in a meadow from May to the hay (the date's green over a third), one leaf of some tufts is a
    flower's stalk instead, its head just over the leaves: white (ox-eye daisy, yarrow, cow parsley), yellow (buttercup,
    hawkbit), a few purple (knapweed, clover). EST some 4 to 10 heads a square metre of an old hay meadow, fewer as it
    goes to straw; a grazed or mown sward has none (its kind is not the meadow's). The head a few centimetres across. */
 float fl=k==8?smoothstep(.3,.55,uGrassC.x)*(.06+.06*K.w)*(.25+1.75*smoothstep(.5,.78,tn(root*.22+vec2(7.1,2.9))))*drift*.8:0.;
 bool flower=!head&&b==1&&gh(cell+51.7)<fl;
 if(flower){Hb*=1.04+.12*gh(bs+52.3);Ho=Hb-lift;if(Ho<=.04){kill();return;}D*=.6;dl=length(D);}
 /* the corner: four levels up a near blade (root, two fifths, three quarters, tip: it bends as a blade bends), three for
    a far one, the tip's two for the farthest; a seed head's stem bare to four fifths, then its spike */
 float s,side;int lv;
 {ivec2 L=corner(vb,c);lv=L.x;side=float(L.y);
  s=head?(lv==0?0.:lv==1?.8:lv==2?.82:1.):flower?(vb==15?(lv==0?0.:lv==1?.94:lv==2?.97:1.):(lv==0?0.:lv==1?.94:1.)):vb==15?(lv==0?0.:lv==1?.4:lv==2?.75:1.):(lv==0?0.:lv==1?.62:1.);}
 float sh=pow(s,1.7);
 vec2 xy=base+D*Ho*sh;
 float z=g+lift+Ho*s*sqrt(max(.04,1.-dl*dl*pow(s,1.4)));
 /* its width: a leaf's own (EST meadow grasses 2 to 10 mm, the ring's mean), tapering to its point; never much under a
    pixel where it stands, so a far blade is a line and not a crawl of dots (the pixel's size from the picture's own
    lens at the root) */
 float lw=lv==0?1.:lv==1?(vb==15?.92:.72):lv==2?.62:0.;
 float w=uShape.z*(.65+.7*gh(bs+8.2))*lw;
 if(head)w=lv<=1?.0024:lv==2?.009*(.8+.4*gh(bs+8.9)):0.;
 float fd=(gh(cell+54.1)<.58?.04+.035:.022+.02)*(.7+.6*gh(bs+53.9));
 if(flower)w=vb==15?(lv<=1?.002:lv==2?fd:0.):vb==9?(lv==0?.002:lv==1?fd:0.):(lv==0?.004:0.);
 {vec4 c0=uMVP*vec4(root,g,1.);if(c0.w>.05&&uVP.y>0.){float f=max(length(vec3(uMVP[0][1],uMVP[1][1],uMVP[2][1])),1e-4),pxm=2.*c0.w/(uVP.y*f);w=max(w,lw>0.?.75*pxm*(head&&lv>=2?1.6:1.):0.);}}
 vec2 sideV=vec2(-face.y,face.x);
 /* a flower's head turned to the eye: a head is round, so whichever way it is seen it shows its face */
 if(flower&&lv>=1){vec2 ev=normalize(root-uRingB.xy+vec2(1e-4,0.));sideV=vec2(-ev.y,ev.x);}
 xy+=sideV*side*w*.5;
 vPos=vec3(xy,z);
 vec3 tang=normalize(vec3(D*Hb*1.7*max(s,.2),Hb));
 /* the leaf's face: across the blade and up it, a little cupped (its two edges turned up); lit from either face */
 vN=normalize(cross(vec3(sideV,0.),tang)+vec3(sideV*side*.25,0.)+vec3(0.,0.,.35));
 /* its colour, leaf by leaf (EST throughout): the date's green or straw; a dead leaf here and there (grey-brown, brittle),
    more as the year goes; a leaf's own tip browned and dry in a dry summer; the ground's own colour a little in it; the
    patches the ground under it has (gl-core.js swardTone); a seed head purple-grey and green fresh, buff ripe */
 vec3 green=vec3(.30,.40,.14),straw=vec3(.66,.58,.36),dead=vec3(.45,.39,.28);
 vec3 bc=mix(straw,green,uGrassC.x);
 /* (Breaking trail) a winter's stalk out of the snow: bleached straw to grey-brown, weathered (EST) */
 if(k==16)bc=mix(vec3(.66,.6,.47),vec3(.45,.39,.3),gh(bs+12.7));
 float own=gh(bs+11.3),dry=0.;
 if(own<uGrassC.y){bc=mix(dead,straw,gh(bs+12.1)*.6);dry=1.;}
 if(k==17)bc=mix(bc,vec3(.52,.47,.3),.35);
 vec3 gc=texture(uCol,uv).rgb;
 float hue=gh(cell+21.7)-.5,shade=gh(bs+13.7);
 bc=mix(bc,gc,.22)*(.78+.4*shade)*vec3(1.+.14*hue,1.+.04*hue,1.-.2*hue);
 bc*=swardTone(root,uFar>.5?3.:.02,uGrassC.x);
 /* the tip of a leaf that has begun to dry: from about two thirds up, by the date and its own number */
 float tipDry=dry>0.?0.:smoothstep(.55,1.,s)*step(gh(bs+14.9),.25+.6*(1.-uGrassC.x));
 bc=mix(bc,mix(straw,dead,.35)*(.9+.2*shade),tipDry*.75);
 if(head&&s>.81){float ripe=smoothstep(.45,.85,1.-uGrassC.x);bc=mix(mix(vec3(.62,.52,.45),vec3(.52,.55,.34),.25+.45*gh(bs+44.4)),vec3(.76,.67,.48),ripe)*(.85+.3*shade);}
 /* darker at the root, as it stands in its own grass's shade (the fragment takes the canopy's own light) */
 vCol=bc;
 /* the flower's head: its colour at the top of the stalk (on the farthest ring the stalk's tip, a fleck) */
 bool top=flower&&lv>=1;
 if(top){float pick=gh(cell+54.1);bc=pick<.58?vec3(.93,.92,.86):pick<.9?vec3(.95,.8,.2):vec3(.62,.44,.66);bc*=.9+.2*shade;}
 vB=vec4(s,gh(bs+31.1),top?2.:head&&s>.81?1.:0.,dry);
 gl_Position=uMVP*vec4(vPos,1.);
}`;
let grassProg     =null,grassVAO     =null;
/* (Clear air 7.174) its fragment shader, by itself, so the page can begin the program before a picture wants it (below) */
const GRASS_FS=()=>`#version 300 es
precision highp float;
in vec3 vPos;in vec3 vCol;in vec3 vN;in vec4 vB;
${C.LIGHT_GLSL}
out vec4 outColor;
void main(){
 /* (Green) A leaf is thin: the face toward the eye is the one lit, whichever it is; down among the leaves the light is
    less, the canopy's own shade (EST: a meadow's floor has a fifth or less of the light at its top, the leaves' lower
    thirds between); the sun shines through a leaf from behind it toward the eye (its transmittance some 0.1 to 0.2 of
    the light, yellower: the leaf takes the blue and red); a leaf's wax gives the light back near the mirror's angle, a
    wet leaf much more and darker in itself (the water fills its texture). One light: the sun where its depth map and the
    cloud let it, the sky by how the leaf is turned, as before. */
 vec3 n=normalize(vN);
 vec3 V=dot(uHaze.xyz,uHaze.xyz)>0.?normalize(uHaze.xyz-vPos):uView;
 if(dot(n,V)<0.)n=-n;
 float s=vB.x,wet=clamp(uWet*.5,0.,1.);
 float ao=mix(.3,1.,smoothstep(0.,.9,s));
 vec3 col=vCol*mix(1.,.78,wet)*(vB.z>.5?1.:ao);
 bool petal=vB.z>1.5;
 if(uLook.w>0.&&uLookFx.x>.5){
  vec3 L=uLookSun.xyz;float vis=lookShadow(vPos,vec3(0.,0.,1.))*cloudSunT(vPos)*smoothstep(-.02,.06,L.z);
  float front=max(dot(n,L),0.),through=max(dot(-n,L),0.);
  gLookE=lookIrrOne(normalize(vec3(n.xy*.5,max(n.z,.45))),(.25+.75*front)*vis*mix(.55,1.,ao));
  /* the sun through it, toward the eye: the more nearly the eye looks into the sun past it */
  float toward=pow(max(dot(-V,L),0.),3.);
  vec3 cl=lookLin(col);
  vec3 add=petal?vec3(0.):uLookSunCol*vis*(through*.16+toward*.22*(1.-vB.w*.6))*cl*vec3(.95,1.15,.55)*ao;
  if(petal)gLookE=lookIrrOne(vec3(0.,0.,1.),(.4+.6*max(L.z,0.))*vis);
  /* its wax: near the mirror's angle (a broad sheen dry, a sharp one wet), the sun's and the sky's */
  vec3 Hh=normalize(L+V);float rough=mix(.45,.12,wet);
  float spec=pow(max(dot(n,Hh),0.),2./(rough*rough)-2.)*mix(.05,.5,wet)*(1.-vB.w*.7);
  add+=uLookSunCol*vis*spec*ao;
  add+=uLookUp*mix(.02,.12,wet)*pow(1.-max(dot(n,V),0.),4.)*ao;
  gLookAdd=add;
  outColor=vec4(haze(finish(col,bodyLux(vPos)),vPos),1.);
  return;
 }
 outColor=vec4(haze(finish(col*(.8+.25*n.z),bodyLux(vPos)),vPos),1.);
}`;
function grassProgram(){
 if(grassProg===false)return null;if(grassProg)return grassProg;
 const FS=GRASS_FS();
 try{grassProg=C.program(gl,GRASS_VS(),FS,'grass');}catch(e){console.warn('Cinderline: no grass (its shader would not build).',e);grassProg=false;return null;}
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
 const idx=new Float32Array(128);for(let i=0;i<128;i++)idx[i]=i;
 gl.bufferData(gl.ARRAY_BUFFER,idx,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,1,gl.FLOAT,false,4,0);
 /* (the meadow) the cells in view, two whole numbers a tuft, one per instance; laid every frame from a man's eyes */
 VIEWC.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,VIEWC.buf);gl.bufferData(gl.ARRAY_BUFFER,4,gl.DYNAMIC_DRAW);
 gl.vertexAttribIPointer(1,2,gl.SHORT,4,0);gl.vertexAttribDivisor(1,1);
 gl.bindVertexArray(null);grassVAO=vao;
 return grassProg;
}
/* ---- (the meadow) the cells in view ------------------------------------------------------------------------------
   A ring drawn whole round the eye spent most of its work on tufts out of the picture: every vertex of a tuft behind the
   eye still worked out its root before letting it go, and from a man's eyes three quarters of the ring is behind or
   beside him. So from a man's eyes the cells are listed here, nearest first as the spiral had them (a square ring of
   cells at a time, outward), and only those the eye can see: the cells of one square ring lie along its four sides,
   and along a straight side each side of the picture and the ring's circle keep one stretch of cells, so a side costs
   a few sums, not a test a cell. CinderLiving.view.on false: every cell, as before.

   (Edge to edge 7.299) The picture's sides were taken as upright planes through the eye at its half-width and 8 degrees
   over, so that the ground's rise and fall should not matter. But a side of the picture stands upright only while the
   eye looks level and does not lean. Looking down, each side leans out at its foot; looking up, in; and leaning round a
   corner the eye rolls with him, so one side leans out and the other in. Then whether a tuft beside him is in the
   picture depends on how high its ground stands, and grass on ground below his feet (or above them) was left out in a
   band down that edge of the picture, wider over a field far below him. So the cut is now the picture's own four sides,
   taken from the matrix the grass is drawn with (I.MVP), each a plane n . X + d >= 0 through the eye. A cell is kept
   unless its tuft would lie wholly outside one of them at every height its ground can have in that ring: the lowest
   and highest the ground is drawn under the ring (groundSpan: the ground's nodes, or its 64 m squares' boxes), less
   `dig` for a crater dug since, and `top` over it for the tallest grass, `margin` aside for a tuft's lean. The bottom
   and top of the picture cut too: the ground at his feet when he looks up, the far rings when he looks down. */
const VIEWC     ={on:true,margin:1.2,top:2.6,dig:2,rise:.5,buf:null,cells:new Int16Array(0),start:[],count:[],all:0,shown:0,planes:null};
function viewCells(rings     ,cam     ){
 /* the cells a ring could list at most: its square, to size the list */
 let cap=0;for(const r of rings){const n=2*Math.ceil(r.R/r.cs)+1;cap+=n*n;}
 if(VIEWC.cells.length<cap*2)VIEWC.cells=new Int16Array(Math.ceil(cap*2.2));
 const C2=VIEWC.cells,PL=cam&&cam.cut?cam.P:null,Ln=new Float64Array(12);let o=0;VIEWC.all=0;
 for(let ri=0;ri<rings.length;ri++){
  const r=rings[ri],cs=r.cs,Rc=Math.ceil(r.R/cs),ix0=Math.floor(r.cx/cs),iy0=Math.floor(r.cy/cs),start=o;
  const m=.71*cs+VIEWC.margin,RR=(r.R+m)*(r.R+m),ex=r.cx,ey=r.cy;
  VIEWC.all+=(2*Rc+1)*(2*Rc+1);
  /* (Edge to edge 7.299) each side of the picture as a line on the ground for this ring, (a, b) . P + c >= 0 for a cell's
     middle P from the ring's middle: the plane at the height its ground can have here that lies furthest inside it */
  let np=0;
  if(PL){const z=cam.span?cam.span(ex,ey,r.R+m):null;
   if(z)for(let j=0;j<4;j++){const nx=PL[j*4],ny=PL[j*4+1],nz=PL[j*4+2],zw=nz>0?z[1]+VIEWC.top:z[0]-VIEWC.dig;
    Ln[np*3]=nx;Ln[np*3+1]=ny;Ln[np*3+2]=nx*ex+ny*ey+nz*zw+PL[j*4+3]+m;np++;}}
  for(let rr=0;rr<=Rc;rr++){
   if(rr===0){if(!(r.rin>0)){C2[o++]=0;C2[o++]=0;}continue;}
   /* (the meadow) a square ring wholly within a ring's inner edge is not listed */
   if(r.rin>0&&(rr+1)*cs*1.415+m<r.rin)continue;
   for(let side=0;side<4;side++){
    /* the side's first cell (k = 0) and its step, as the spiral walks them */
    let dx0,dy0,sx,sy;
    if(side===0){dx0=rr;dy0=-rr+1;sx=0;sy=1;}else if(side===1){dx0=rr-1;dy0=rr;sx=-1;sy=0;}
    else if(side===2){dx0=-rr;dy0=rr-1;sx=0;sy=-1;}else{dx0=-rr+1;dy0=-rr;sx=1;sy=0;}
    const n=2*rr,px=(ix0+dx0+.5)*cs-ex,py=(iy0+dy0+.5)*cs-ey,Dx=sx*cs,Dy=sy*cs;
    /* the circle: |P + k D|^2 <= (R + m)^2 */
    const A=cs*cs,B=2*(px*Dx+py*Dy),Cq=px*px+py*py-RR,disc=B*B-4*A*Cq;
    if(disc<0)continue;
    const sq=Math.sqrt(disc);let k0=(-B-sq)/(2*A),k1=(-B+sq)/(2*A);
    /* each side of the picture: (P + k D) . (a, b) + c >= 0 */
    for(let e=0;e<np;e++){const nx=Ln[e*3],ny=Ln[e*3+1],a=Dx*nx+Dy*ny,b=px*nx+py*ny+Ln[e*3+2];
     if(a>1e-9){const t=-b/a;if(t>k0)k0=t;}else if(a<-1e-9){const t=-b/a;if(t<k1)k1=t;}else if(b<0){k0=1;k1=0;}}
    const a0=Math.max(0,Math.ceil(k0)),a1=Math.min(n-1,Math.floor(k1));
    for(let k=a0;k<=a1;k++){C2[o++]=dx0+sx*k;C2[o++]=dy0+sy*k;}
   }
  }
  VIEWC.start[ri]=start/2;VIEWC.count[ri]=(o-start)/2;
 }
 VIEWC.shown=o/2;
 return o;
}
/* (Edge to edge 7.299) the picture's four sides (left, right, bottom, top) as planes n . X + d >= 0 with n of unit length,
   from the matrix it is drawn with: in the picture, -w <= x <= w and -w <= y <= w, so each side is the matrix's last row
   plus or minus its first or second (a row r of column c is M[c*4 + r], as WebGL keeps it); and the ground's span under
   a ring. No matrix, or one that will not do: no cut. */
function viewEdges(POV     ,M      ,span      ){
 if(!VIEWC.on||!M||!POV)return{cut:false};
 const P=VIEWC.planes||(VIEWC.planes=new Float64Array(16));
 for(let j=0;j<4;j++){
  const r=j>>1,s=j&1?-1:1;
  const a=M[3]+s*M[r],b=M[7]+s*M[4+r],c=M[11]+s*M[8+r],d=M[15]+s*M[12+r],l=Math.hypot(a,b,c);
  if(!(l>1e-9))return{cut:false};
  P[j*4]=a/l;P[j*4+1]=b/l;P[j*4+2]=c/l;P[j*4+3]=d/l;
 }
 return{cut:true,P,span:span||groundSpan};
}
/* (Edge to edge 7.299) the lowest and highest the ground is drawn within r of (x, y). Under a ring no wider than a square,
   the ground's own nodes (3 m apart on a big map): between them it is drawn as flat triangles, so its lowest and
   highest are at nodes, and the small ground of a fine square (a furrow's crown, a drain) lies within `rise` over them
   and `dig` under. A 64 m square's box on a 25 degree slope spans 30 m of height, and a ring cut by that kept half as
   many cells again as it needed. Under a wider ring, the boxes round the ground of the 64 m squares there: a square's
   box runs from its first node, which can lie a step inside it, to the node on or past its far edge, so one more square
   is taken on the low side. Without them, no cut by the sides. */
function groundSpan(x     ,y     ,r     ){
 const B=I&&I.groundBoxes;if(!B)return null;
 if(B.v&&r<=B.T&&B.step>0){
  const s=B.step,V=B.v,i0=Math.max(0,Math.floor((x-r)/s)),i1=Math.min(B.vnx-1,Math.ceil((x+r)/s)),j0=Math.max(0,Math.floor((y-r)/s)),j1=Math.min(B.vny-1,Math.ceil((y+r)/s));
  let lo=Infinity,hi=-Infinity;
  for(let j=j0;j<=j1;j++){const w=j*B.vnx;for(let i=i0;i<=i1;i++){const z=V[(w+i)*8+2];if(z<lo)lo=z;if(z>hi)hi=z;}}
  if(lo<=hi)return[lo,hi+VIEWC.rise];
 }
 const T=B.T,i0=Math.max(0,Math.floor((x-r)/T)-1),i1=Math.min(B.nx-1,Math.floor((x+r)/T)),j0=Math.max(0,Math.floor((y-r)/T)-1),j1=Math.min(B.ny-1,Math.floor((y+r)/T));
 let lo=Infinity,hi=-Infinity;const X=B.box;
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const o=(j*B.nx+i)*6;if(X[o+2]<lo)lo=X[o+2];if(X[o+5]>hi)hi=X[o+5];}
 return lo<=hi?[lo,hi]:null;
}
/* a kind's grass by the date (sward.js S.groundGrass): blade length, share, stiffness, patchiness */
const GRASSK=new Float32Array(72);let grassKey='';
function grassKinds(L     ){
 const key=L?L.biome+':'+L.doy+':'+L.snow+':'+(S.stalkModel&&S.stalkModel.on===true):'';
 if(key===grassKey)return GRASSK;grassKey=key;
 GRASSK.fill(0);
 for(let k=0;k<18;k++){const g=L&&S.groundGrass(L,k);if(g){GRASSK[k*4]=g.len;GRASSK[k*4+1]=g.share;GRASSK[k*4+2]=g.stiff;GRASSK[k*4+3]=g.patch;}}
 return GRASSK;
}
/* the most the drawing grows where the battle has no grass of its own (sward.js N.least): it hides nothing */
const OWN_MAX=.25;
/* the share of dead stems by the date: the blades' and the ground's alike */
const grassDead=(L     )=>L.biome==='summer'?.12+.3*(1-L.green):L.biome==='thaw'?.7:.08+.3*L.turn;
/* (the meadow) and a fourth, of tips standing out of the grass's top from 34 m to 120 m, wide enough to be a pixel there */
/* (the meadow) the second and third rings denser (17 tufts a square metre to 18 m, 4 to 46 m: they were 10 and 2), paid for
   by the blades no longer drawn under the grass's top: the grass costs the card what it did */
/* (Green) the leaves as leaves: a meadow grass's leaf is 2 to 10 mm across (EST), and they were 3 to 12 cm (strips of
   plastic, three or four a tuft); now 5 to 9 mm and never under three quarters of a pixel, seven to four a tuft, four
   levels up a near one so it bends as a leaf bends, the tufts closer out to 46 m. The work is the GPU's: measured in
   UPDATE-GREEN-769.md. */
const RINGS=[{cs:.11,R:6,fade:4.5,blades:8,vb:15,w:.006,hk:1},{cs:.17,R:20,fade:15,blades:7,vb:15,w:.0075,hk:1},{cs:.28,R:50,fade:38,blades:5,vb:9,w:.009,hk:1,far:1},
 {cs:.55,R:130,fade:105,blades:5,vb:3,w:.012,hk:1,rin:38,rinFade:8,far:1},{cs:1.1,R:300,fade:240,blades:4,vb:3,w:.015,hk:1,rin:110,rinFade:15,far:1}];
const MAPRING={cs:.6,blades:3,vb:3,w:.05,hk:1};
/* (7.37.3) The map's grass under the zoom. A tuft every NEST_PX pixels or so, on the nested grids (GRASS_VS kid): the
   finest cell NEST_CS0, each level twice the last; between two levels the finer is thinned to the coarser, tuft by tuft.
   Under NEST_KHI pixels a metre the tufts sink away, each at its own moment, until there are none at NEST_KLO; the ground
   (gl-core.js swardLook) shows the grass from there out. Before, the cell was 9/k metres, so every step of the wheel
   moved every tuft, and the blades all came at once at 14 pixels a metre. */
const NEST_CS0=.45,NEST_PX=11,NEST_KLO=6,NEST_KHI=11;
function mapNest(k     ){
 const lev=Math.max(0,Math.log2(Math.max(NEST_CS0,NEST_PX/k)/NEST_CS0)),L=Math.min(7,Math.floor(lev)),t=L>=7?0:lev-L;
 /* the share of the tufts that are not the next level's to have gone by t, so that the tufts left a square metre fall as
    4^-t, evenly with the zoom: a quarter are the next level's and stay, (4^-t - 1/4) / (3/4) of the rest are left */
 const gone=1-(Math.pow(4,-t)-.25)/.75;
 return {L,t:gone,cs:NEST_CS0*2**L,all:Math.max(0,Math.min(1,(k-NEST_KLO)/(NEST_KHI-NEST_KLO)))};
}
const MEN=new Float32Array(64);
/* (Bursts) the battle's last bursts, newest first, while their blast may still be going out over the grass (2.6 s:
   its shock 900 m out); a burst indoors or one under the ground that let no blast out stirs none */
const BLAST=new Float32Array(16);
function blastsNear(){
 const B=sim&&sim.bursts;if(!B||!B.length)return 0;
 let n=0;
 for(let i=B.length-1;i>=0&&n<4;i--){const b=B[i],age=sim.time-b.at;if(age>2.6)break;if(age<0||b.indoor||!(b.W>0))continue;
  BLAST[n*4]=b.x;BLAST[n*4+1]=b.y;BLAST[n*4+2]=b.at%3600;BLAST[n*4+3]=Math.cbrt(b.W);n++;}
 return n;
}
function menNear(cx     ,cy     ,R     ){
 const out=[];
 for(const u of sim.units||[]){if(u.editorRemoved||u.mounted||u.aboard!=null||u.inVehicle||!(u.alive||u.incapacitated))continue;
  const D=typeof drawnAt==='function'?drawnAt(u):u,d=Math.hypot(D.x-cx,D.y-cy);if(d>R+2)continue;
  const lying=!u.alive||u.posture==='prone'||u.incapacitated;out.push([d,D.x,D.y,lying?.95:.42,lying?1:0]);}
 for(const v of sim.vehicles||[]){if(v.editorRemoved)continue;const D=typeof drawnAt==='function'?drawnAt(v):v,d=Math.hypot(D.x-cx,D.y-cy);if(d>R+6)continue;out.push([d,D.x,D.y,Math.max(v.w||4,v.d||2)*.6,1]);}
 /* (Small things in the hand) and under a table, a crate or a chair, and about it where men have walked: the grass stood up through the table top */
 for(const t of sim.things||[]){if(!(t.rad>.4)||t.taken)continue;const d=Math.hypot(t.px-cx,t.py-cy);if(d>Math.min(R,30)+2)continue;if(sim.heightAt&&t.pz-sim.heightAt(t.px,t.py)>t.rad+.3)continue;out.push([d,t.px,t.py,t.rad*1.9,1]);}
 out.sort((a,b)=>a[0]-b[0]);
 let n=0;for(const m of out){if(n>=16)break;MEN.set([m[1],m[2],m[3],m[4]],n*4);n++;}
 return n;
}
/* (7.33) the standing corn as a picture for the grass (RG8, 2 texels a metre): where the battle's stands are drawn
   (sim.standDiscs, stands.js, each a square 3.5 m a side, so a lane left out of a field is left out here) their height
   (cm) and their kind; and each kind's colour on the day (gl-world.js cropColour). Built again when the battle or its
   stands change. Drawing only. */
const STAND_TPM=2,CORN_KINDS=['wheat','barley','oats','hay','fallow','maize','sunflower'],TALL_KINDS=new Set(['maize','sunflower']);
let stTex     =null,stOf     =null,stN=-1,stDay=-1,stVal     =null;
function standTex(){
 if(!gl||typeof sim==='undefined'||!sim||!sim.standDiscs||!sim.standDiscs.length||!sim.stands)return null;
 const L=sim.standDiscs,day=I.cropDoy?I.cropDoy():0;
 if(stTex&&stOf===L&&stN===L.length&&stDay===day)return stVal;
 /* (7.147.9 Standing maize) fewer texels a metre on a map over 2 km, so the picture holds the whole map (it held its first
    2 km, and a field past that had no ears; its plants would leave a hole where the sheet steps aside for them) */
 const tpm=Math.min(STAND_TPM,4096/Math.max(sim.map.w,sim.map.h,1));
 const w=Math.min(4096,Math.ceil(sim.map.w*tpm)),h=Math.min(4096,Math.ceil(sim.map.h*tpm)),px=new Uint8Array(w*h*2);
 const byId=new Map(sim.stands.map((s     )=>[s.id,s]));
 for(const d of L){
  /* (7.33) maize and sunflowers are stalks and leaves, not ears on stems: (7.147.9 Standing maize) they are in the picture
     too now, for their plants (drawPlants below), the grass passing them by; G's fourth bit when their rows run along y */
  const st     =byId.get(d.stand),hc=Math.max(0,Math.min(255,Math.round((d.z1||0)*100))),ki=(st?Math.max(0,CORN_KINDS.indexOf(st.kind)):0)+(TALL_KINDS.has(d.kind)&&d.rows>.7?8:0);
  const x0=Math.max(0,Math.floor((d.x-1.75)*tpm)),x1=Math.min(w,Math.ceil((d.x+1.75)*tpm)),y0=Math.max(0,Math.floor((d.y-1.75)*tpm)),y1=Math.min(h,Math.ceil((d.y+1.75)*tpm));
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const o=(y*w+x)*2;px[o]=hc;px[o+1]=ki;}
 }
 const cols=new Float32Array(32);
 CORN_KINDS.forEach((k,i)=>{const c=I.cropColour?I.cropColour(k,day):null,v=c?C.unpack(c.c):[.7,.6,.3,1];cols.set([v[0],v[1],v[2],c?c.ripe:1],i*4);});
 stTex=stTex||gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,stTex);
 gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,w,h,0,gl.RG,gl.UNSIGNED_BYTE,px);
 gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 stOf=L;stN=L.length;stDay=day;
 return stVal={tex:stTex,w,h,cols,px,tpm};
}
function drawGrass(){
 if(!on('grass')||!gl||typeof sim==='undefined'||!sim||!sim.map)return;
 const L=lookOf();if(!L)return;
 const G=I.ground;if(!G.kind||!G.height)return;
 const POV=I.POV,view=I.view;
 let rings;
 if(POV.on){if(POV.look&&POV.look.inside)return;rings=RINGS.map(r=>Object.assign({cx:POV.eye.x,cy:POV.eye.y},r));}
 else{
  /* on the map: one ring over the view, the tufts a few pixels apart on the nested grids, each blade a pixel wide or
     more so it does not flicker */
  const k=view.k;if(!(k>NEST_KLO))return;
  const cx=(view.x0+view.x1)/2,cy=(view.y0+view.y1)/2,R=Math.min(110,Math.hypot(view.x1-view.x0,view.y1-view.y0)/2);
  const N=mapNest(k);
  rings=[Object.assign({cx,cy,R,fade:R*.85},MAPRING,{cs:N.cs,w:Math.max(MAPRING.w,.8/(k*(I.dpr||1))),nest:[N.L,N.t,N.all,1]})];
 }
 const K=grassKinds(L);
 let any=false;for(let k=0;k<18;k++)if(K[k*4]>0)any=true;if(!any)return;
 const p=grassProgram();if(!p)return;
 const u=p.u,SG=swardOn()?swardTex():null;
 gl.useProgram(p.p);I.setCommon(p,true);
 gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,G.kind);gl.uniform1i(u.uKindT,9);gl.uniform4f(u.uKindM,1,G.kw||2048,G.kh||1536,0);
 gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,G.height);gl.uniform1i(u.uHgt,3);gl.uniform4f(u.uHgtM,1/(G.hw||sim.map.w),1/(G.hh||sim.map.h),1,0);
 gl.activeTexture(gl.TEXTURE14);gl.bindTexture(gl.TEXTURE_2D,G.colour);gl.uniform1i(u.uCol,14);
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,G.occ);gl.uniform1i(u.uOccT,1);gl.uniform4f(u.uOccM,1/sim.map.w,1/sim.map.h,G.occ?1:0,0);
 gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,SG?swTex:null);gl.uniform1i(u.uSward,15);
 gl.uniform4f(u.uSwardM,SG?1:0,SG?1/SG.c:1,SG?SG.w:0,SG?SG.h:0);
 gl.activeTexture(gl.TEXTURE0);
 gl.uniform4f(u.uMap,1/sim.map.w,1/sim.map.h,sim.map.w,sim.map.h);
 gl.uniform4fv(u.uGrassK,K);
 const ST_=standTex();
 gl.activeTexture(gl.TEXTURE13);gl.bindTexture(gl.TEXTURE_2D,ST_?ST_.tex:null);gl.uniform1i(u.uStandT,13);gl.activeTexture(gl.TEXTURE0);
 gl.uniform4f(u.uStandM,ST_?1:0,ST_?ST_.tpm:STAND_TPM,ST_?ST_.w:0,POV.on?1:0);
 if(ST_)gl.uniform4fv(u.uCornC,ST_.cols);
 gl.uniform4f(u.uGrassC,L.green,grassDead(L),L.lodge,OWN_MAX);
 openUniforms(gl,u);
 gustUniforms(gl,u);
 gl.uniform1f(u.uClock,clockNow());
 if(u.uVP)gl.uniform2f(u.uVP,gl.drawingBufferWidth,gl.drawingBufferHeight);
 const reach=rings[rings.length-1].R;
 /* (the meadow) S.livingGround.press false: the grass not pushed aside round men (for measuring what of a man the grass
    hides, whose own pressing would change the pixels round him whether he is seen or not) */
 gl.uniform1i(u.uMenN,LM.press===false?0:menNear(rings[0].cx,rings[0].cy,reach));gl.uniform4fv(u.uMen,MEN);
 /* (Bursts) the bursts whose blast is still going out over the grass */
 if(u.uBlastN){gl.uniform1i(u.uBlastN,blastsNear());gl.uniform4fv(u.uBlast,BLAST);}
 gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.depthMask(true);
 gl.bindVertexArray(grassVAO);
 /* (the meadow) from a man's eyes, the cells in view, laid now; on the map every cell of the one ring, by the spiral */
 const listed=POV.on&&VIEWC.on;
 if(listed){const n=viewCells(rings,viewEdges(POV,I.MVP));gl.bindBuffer(gl.ARRAY_BUFFER,VIEWC.buf);gl.bufferData(gl.ARRAY_BUFFER,VIEWC.cells.subarray(0,n),gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(1);}
 /* a switched-off attribute reads the context's generic value, and WebGL 2 drops the whole draw (INVALID_OPERATION) when
    that value's type is not the shader's: aCell is whole numbers, so its generic value is set as whole numbers */
 else{gl.disableVertexAttribArray(1);gl.vertexAttribI4i(1,0,0,0,0);}
 gl.uniform1f(u.uCull,listed?1:0);
 /* (the meadow) the blades standing out of the grass's top where the ground is drawn risen to it */
 {const mo=MEADOW.on&&POV.on&&SG;gl.uniform4f(u.uMeadowG,mo?POV.eye.z:0,MEADOW.start,MEADOW.full,mo?meadowK():0);}
 let tufts=0;
 for(let ri=0;ri<rings.length;ri++){
  const r     =rings[ri],n=2*Math.ceil(r.R/r.cs)+1,count=listed?VIEWC.count[ri]:n*n;
  if(!count)continue;
  gl.uniform1f(u.uGz,POV.on?POV.eye.z-1.6:I.hAt(r.cx,r.cy));
  gl.uniform4f(u.uRing,Math.floor(r.cx/r.cs),Math.floor(r.cy/r.cs),r.cs,0);gl.uniform4f(u.uRingB,r.cx,r.cy,r.R,r.fade);gl.uniform4f(u.uShape,r.blades,r.vb,r.w,r.hk);gl.uniform2f(u.uRingIn,r.rin||0,r.rinFade||8);
  const ns=r.nest||[0,0,1,0];gl.uniform4f(u.uNest,ns[0],ns[1],ns[2],ns[3]);
  if(u.uFar)gl.uniform1f(u.uFar,r.far?1:0);
  if(listed)gl.vertexAttribIPointer(1,2,gl.SHORT,4,VIEWC.start[ri]*4);
  gl.drawArraysInstanced(gl.TRIANGLES,0,r.blades*r.vb,count);tufts+=count;
 }
 STATS.grass.tufts=tufts;STATS.grass.draws++;STATS.grass.ring=listed?VIEWC.all:tufts;
}

/* ---- falling leaves -----------------------------------------------------------------------------------------------------

   The deciduous crowns in view (the nearest 48 in leaf), and for each a few places for a leaf: a place comes round every
   so long (the fall and a few seconds lying), and holds a leaf this time round when its hash falls under the crown's rate
   then, so the rate (the date's, the wind's, the gust's over the crown) is the shader's to set and nothing is stored. A
   leaf leaves the crown somewhere inside it, falls at its own speed (measured leaves fall at .8 to 1.6 m/s, EST), carried
   by the wind, swinging from side to side as it goes (a leaf glides and turns back, a second or two each way) and turning
   over; it lies a few seconds where it lands, and the ground's own leaves carry on. */
const LEAF_VS=()=>`#version 300 es
layout(location=0)in vec2 aCorner;
uniform mat4 uMVP;uniform vec2 uViewport;uniform float uPxPerMetre;uniform float uDpr;uniform float uPersp;
uniform vec4 uTreeA[48];   // x, y, the crown's bottom and top (m above the ground there)
uniform vec4 uTreeB[48];   // the crown's radius, the ground's height, the rate (leaves a second in still air), unused
uniform vec4 uTreeC[48];   // its leaves' colour
uniform int uTreeN;
uniform float uSlots;      // places a crown
uniform float uClock;
${C.GUST_GLSL}
out vec2 vLocal;out vec3 vWorld;out vec3 vCol;out float vA;
float lh(float n){return fract(sin(n)*43758.5453123);}
void kill(){gl_Position=vec4(2.,2.,2.,1.);vLocal=vec2(0.);vWorld=vec3(0.);vCol=vec3(0.);vA=0.;}
void main(){
 int N=max(uTreeN,1),id=gl_InstanceID,ti=id%N;
 if(ti>=uTreeN){kill();return;}
 float slot=float(id/N);
 vec4 A=uTreeA[ti],B=uTreeB[ti],Cc=uTreeC[ti];
 float seed=float(ti)*13.17+slot*7.31+fract(A.x*.0173)*91.+fract(A.y*.0311)*57.;
 float vfall=.8+.8*lh(seed+1.),drop=A.z+(A.w-A.z)*lh(seed+2.);
 float Tf=drop/vfall,Tl=5.,Tc=Tf+Tl;
 float cyc=uClock/Tc+lh(seed+3.),gen=floor(cyc),tau=fract(cyc)*Tc;
 /* this time round: a leaf here, by the crown's rate in the wind over it (a gust shakes more loose) */
 vec3 G0=gustDir(A.xy);float ws=G0.z;
 float rate=B.z*(.55+.45*clamp(ws/5.,0.,2.));
 if(lh(seed+gen*.618+4.)>rate*Tc/uSlots){kill();return;}
 float ang=lh(seed+gen*.37+5.)*6.2832,rr=B.x*sqrt(lh(seed+gen*.53+6.));
 vec2 start=A.xy+vec2(cos(ang),sin(ang))*rr;
 float t=min(tau,Tf);
 vec2 side=vec2(-G0.y,G0.x);
 float w=2.+1.6*lh(seed+7.),ph=lh(seed+8.)*6.2832;
 vec2 xy=start+G0.xy*ws*.85*t+side*sin(t*w+ph)*.35+G0.xy*sin(t*w*2.+ph)*.12;
 float z=B.y+max(.012,drop-vfall*t+.06*sin(t*w*2.+ph));
 bool down=tau>=Tf;
 /* on the ground: a gust strong enough at the grass's height (a few metres a second at 10 m and more, EST) skitters it on,
    tumbling, a little at a time */
 if(down){vec3 Gd=gustDir(xy);float push=max(0.,Gd.z-5.5)*.25;xy+=Gd.xy*push*(tau-Tf)*(.6+.4*sin((tau-Tf)*3.+ph));}
 float spin=t*(2.+2.*lh(seed+9.))+ph,tilt=down?1.:abs(cos(t*w*1.3+ph));
 vA=down?1.-smoothstep(Tl-1.5,Tl,tau-Tf):1.;
 vWorld=vec3(xy,z);
 vec4 c=uMVP*vec4(vWorld,1.);
 if(uPersp>.5&&c.w<.06){kill();return;}
 float pxm=uPersp>.5?uPxPerMetre/c.w:uPxPerMetre;
 float r=max(1.15*uDpr,.035*(.8+.4*lh(seed+10.))*pxm);
 vec2 e1=vec2(cos(spin),sin(spin)),e2=vec2(-e1.y,e1.x)*max(.18,tilt)*.62;
 vec2 s=(c.xy/c.w*.5+.5)*uViewport+(e1*aCorner.x+e2*aCorner.y)*r;
 gl_Position=vec4(s/uViewport*2.-1.,c.z/c.w,1.);
 vLocal=aCorner;
 vCol=Cc.rgb*(.8+.4*lh(seed+gen*.71+11.))*(down?.85:1.);
}`;
let leafProg     =null,leafVAO     =null;
/* (Clear air 7.174) its fragment shader, by itself, so the page can begin the program before a picture wants it (below) */
const LEAF_FS=()=>`#version 300 es
precision highp float;
in vec2 vLocal;in vec3 vWorld;in vec3 vCol;in float vA;
${C.LIGHT_GLSL}
out vec4 outColor;
void main(){
 float d=dot(vLocal,vLocal);if(d>1.||vA<.02)discard;
 outColor=vec4(haze(finish(vCol*(.85+.25*(1.-d)),bodyLux(vWorld)),vWorld),1.);
}`;
function leafProgram(){
 if(leafProg===false)return null;if(leafProg)return leafProg;
 const FS=LEAF_FS();
 try{leafProg=C.program(gl,LEAF_VS(),FS,'leaves');}catch(e){console.warn('Cinderline: no falling leaves (the shader would not build).',e);leafProg=false;return null;}
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,8,0);
 gl.bindVertexArray(null);leafVAO=vao;
 return leafProg;
}
const TA=new Float32Array(192),TB=new Float32Array(192),TC=new Float32Array(192);
const PICK={frame:-99,sim:null,n:0,cx:0,cy:0};
const SLOTS=8;
function pickTrees(L     ,cx     ,cy     ,R     ){
 const f=I.frame;
 if(PICK.sim===sim&&f-PICK.frame<12&&Math.hypot(cx-PICK.cx,cy-PICK.cy)<4)return PICK.n;
 PICK.sim=sim;PICK.frame=f;PICK.cx=cx;PICK.cy=cy;
 const list=[];
 for(const t of sim.trees||[]){
  if(t.removed||t.felled||!t.inLeaf||!(t.crownR>0)||t.kind!=='broadleaf'&&t.kind!=='birch'&&t.kind!=='fruit')continue;
  const d=Math.hypot(t.x-cx,t.y-cy);if(d>R)continue;
  list.push([d,t]);
 }
 list.sort((a,b)=>a[0]-b[0]);
 let n=0;
 for(const [,t] of list){
  if(n>=48)break;
  const g=I.hAt(t.x,t.y),rgb=hexRGB(leafColour(t,t.kind==='birch'?'#7a8a44':'#667838'));
  /* a falling leaf is one that has turned: its colour the crown's turned further on */
  const tt=Math.min(1,L.turn+.35),y=t.kind==='birch'?[200,166,60]:[184,128,46],c=[rgb[0]+(y[0]-rgb[0])*tt,rgb[1]+(y[1]-rgb[1])*tt,rgb[2]+(y[2]-rgb[2])*tt];
  const early=Math.max(.15,Math.min(2,1+((t.kind==='birch'?.25:0)+(trSeed(t,43)-.5)*.6)));
  TA.set([t.x,t.y,Math.max(1.5,t.crownZ),t.h],n*4);TB.set([t.crownR*.85,g,L.fall*early,0],n*4);TC.set([c[0]/255,c[1]/255,c[2]/255,0],n*4);
  n++;
 }
 PICK.n=n;STATS.leaves.trees=n;STATS.leaves.slots=n*SLOTS;
 return n;
}
function drawLeaves(){
 if(!on('fall')||!gl||typeof sim==='undefined'||!sim||!sim.trees)return;
 const L=lookOf();if(!L||!(L.fall>0))return;
 const POV=I.POV,view=I.view;
 let cx,cy,R;
 if(POV.on){if(POV.look&&POV.look.inside)return;cx=POV.eye.x;cy=POV.eye.y;R=70;}
 else{if(!(view.k>=6))return;cx=(view.x0+view.x1)/2;cy=(view.y0+view.y1)/2;R=Math.hypot(view.x1-view.x0,view.y1-view.y0)/2;}
 const n=pickTrees(L,cx,cy,R);if(!n)return;
 const p=leafProgram();if(!p)return;
 const u=p.u;
 gl.useProgram(p.p);I.setCommon(p,true);
 gl.uniform4fv(u.uTreeA,TA);gl.uniform4fv(u.uTreeB,TB);gl.uniform4fv(u.uTreeC,TC);gl.uniform1i(u.uTreeN,n);gl.uniform1f(u.uSlots,SLOTS);
 gustUniforms(gl,u);
 gl.uniform1f(u.uClock,clockNow());
 gl.disable(gl.BLEND);gl.depthMask(true);
 gl.bindVertexArray(leafVAO);
 gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n*SLOTS);
}
/* ==== (7.147.9 Standing maize) the tall crops as plants ===================================================================

   A field of maize was a sheet at its height with a wall down each edge (gl-world.js cropCanopy), and a few sticks under
   it: from the map a green box with a vehicle sunk in a hole of it, from a driver's seat a green ceiling over bare
   poles. It is plants now, wherever they can be seen as plants: round the eye (from a man's eyes, 40 m) or over the map's
   view (pulled close), every plant the battle's stand has (stands.js: seven a square metre, in rows 75 cm apart, so four
   to each 75 cm of a row), each its own stalk, its leaves, its tassel and its cob, or a sunflower's leaves and its head.
   Past the ring the sheet and its walls are still the field, and across the band where the plants thin out they step
   aside pixel by pixel (gl-core.js MESH_FS uCropRing), so the two hand over without a line.

   A PLANT. The stalk from the root to the tassel, 2.5 cm thick at the foot and 1.5 at the top, leaning down the wind
   with the gust and swaying (the battle's gust field, as the grass). Eight leaves up it, in two ranks across the rows
   (a maize plant's leaves stand out into the gap between the rows), each a strap 8 to 12 cm wide, longest at the middle
   of the plant (some 95 cm) and shorter above and below; each leaves the stalk rising and bends over under its own
   weight, a cantilever's curve, which is a parabola: z(u) = L (u sin a - k u^2) up it and L u cos a out, u from the
   stalk to the tip, a about 29 degrees for the low leaves and 63 for the top ones, k how much it droops. Once it has
   tasselled (July), the tassel's spike and a branch over the top, pale; and the cob in its husk at a little under half
   its height. The lowest leaves dry first as the crop ripens. Sunflowers: the stalk, broad leaves on their stalks round
   it (a turn of 137.5 degrees from one to the next) and the head, yellow round its seeds in flower, brown and hanging
   once it ripens. A plant is pushed aside and pressed down round a man or a vehicle in the crop (uMen, as the grass).

   ITS LIGHT. Inside a stand the sun is let through by the leaf it passes, by the battle's own law for the leaf between
   two points (stands.js standLeafAlong: the stand's leaf a metre, trees.js's hide; a fraction exp(-hide * leaf * length)
   of a look gets through, and of the sun as much): the line from each corner toward the sun is followed through the
   stand's picture in six steps, so a leaf at the field's sunny edge is lit and one two metres in is not. The sky's light
   by the depth of crop over it the same way. The depth map's shadows (a house, a tree) are read where that line leaves
   the crop's top, so the field's own sheet in the map does not shade its plants. Drawing only: nothing here is read by
   the battle. CinderLiving.plants {on, near, far}: off, the field is its sheet and walls as before. */
const PLANT     ={on:true,cs:.75,near:{R:14,parts:12,levels:4},far:{R:40,parts:10,levels:3},thin:.8,mapK:[9,15],mapR:40,
 stats:{plants:0,draws:0}};
const PLANTS_VS=()=>`#version 300 es
layout(location=0)in float aV;
layout(location=1)in ivec2 aCell;   // the cell from the ring's middle cell, one of those listed (plantCells below)
uniform mat4 uMVP;
uniform vec4 uRing;       // the ring's middle cell (x, y: whole cells), the cell (m), unused
uniform vec4 uRingB;      // the ring's middle (x, y), its radius, where its plants start to thin (m)
uniform vec2 uRingIn;     // plants from here out (m): nearer are the near ring's
uniform vec4 uShape;      // parts a plant, levels a part
uniform sampler2D uHgt;uniform vec4 uHgtM;
uniform highp sampler2D uStandT;uniform vec4 uStandM;uniform vec4 uCornC[8];
uniform vec4 uTallK;      // leaf a metre: maize, sunflowers (the battle's stands, by the date); the hide a unit of leaf
uniform vec4 uMen[16];uniform int uMenN;
uniform float uClock;
uniform vec2 uVP;
uniform vec4 uHaze;uniform vec3 uView;uniform vec4 uLookSun;
${C.GUST_GLSL}
out vec3 vPos;out vec3 vCol;out vec3 vN;out vec4 vB;out vec3 vT;out vec2 vH;
float gh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float hgtAt(vec2 p){ivec2 n=textureSize(uHgt,0);vec2 f=clamp(p*uHgtM.xy*vec2(n-1),vec2(0.),vec2(n-1));ivec2 i=min(ivec2(f),n-2);vec2 t=f-vec2(i);
 float a=texelFetch(uHgt,i,0).r,b=texelFetch(uHgt,i+ivec2(1,0),0).r,c=texelFetch(uHgt,i+ivec2(0,1),0).r,d=texelFetch(uHgt,i+ivec2(1,1),0).r;
 return mix(mix(a,b,t.x),mix(c,d,t.x),t.y);}
void kill(){gl_Position=vec4(2.,2.,2.,1.);vPos=vec3(0.);vCol=vec3(0.);vN=vec3(0.,0.,1.);vB=vec4(0.);vT=vec3(1.);vH=vec2(0.);}
/* the stand at a point: its height (m), its kind (0..7: 5 maize, 6 sunflowers), its rows along y (1) or x (0) */
vec3 standAt(vec2 p){ivec2 sc=ivec2(p*uStandM.y);if(sc.x<0||sc.y<0||sc.x>=int(uStandM.z)||sc.y>=textureSize(uStandT,0).y)return vec3(0.);
 vec2 st=texelFetch(uStandT,sc,0).rg;int g=int(st.g*255.+.5);return vec3(st.r*2.55,float(g%8),float(g/8));}
float leafOf(float k){return k>5.5?uTallK.y:k>4.5?uTallK.x:0.;}
/* the stalk's line: up from the root, leaning over toward lean by the square of the height (a stiff stem bends most at
   its top), its length kept */
vec3 stalkAt(vec2 root,float g,float H,vec2 lean,float t){return vec3(root+lean*H*t*t,g+H*t*sqrt(max(.1,1.-dot(lean,lean)*t)));}
/* the light through the stand along the line from p toward the sun: the leaf met in six steps up to where the line is
   over every stand (2.6 m), at most 12 m of it; and how far along that line it leaves the crop's top here */
vec2 sunThrough(vec3 p,vec3 L,float g,float top){
 if(L.z<.03)return vec2(0.,0.);
 float tm=min(12.,max(0.,(g+2.6-p.z)/L.z)),dt=tm/6.,lf=0.;
 for(int k=0;k<6;k++){vec3 q=p+L*(dt*(float(k)+.5));vec3 S=standAt(q.xy);if(S.y>4.5&&q.z<g+S.x)lf+=dt*leafOf(S.y);}
 return vec2(exp(-uTallK.z*lf),max(0.,(g+top-p.z)/L.z));
}
void main(){
 vec2 cell=uRing.xy+vec2(aCell);
 float cs=uRing.z;vec2 c0=cell*cs;
 vec3 Sc=standAt(c0+cs*.5);
 if(Sc.x<.3||Sc.y<4.5){kill();return;}
 int L=int(uShape.y),vpp=int(uShape.x)*L*6,vid=int(aV),pl=vid/vpp,r=vid-pl*vpp;
 if(pl>=4){kill();return;}
 int part=r/(L*6),c=r-part*L*6;
 /* the plant's place: on its row (the cell's middle across the rows), a quarter of the cell along it, a little off */
 vec2 cid=cell*4.+float(pl)*vec2(.37,1.91);
 bool ry=Sc.z>.5;
 float al=(float(pl)+.5)*cs*.25+(gh(cid+1.3)-.5)*.07,ac=cs*.5+(gh(cid+2.9)-.5)*.06;
 vec2 root=c0+(ry?vec2(ac,al):vec2(al,ac)),rowD=ry?vec2(0.,1.):vec2(1.,0.),acrossD=vec2(-rowD.y,rowD.x);
 float d=distance(root,uRingB.xy);
 if(d>uRingB.z||d<uRingIn.x){kill();return;}
 /* a seed that did not come up here and there; and thinning out to the ring's edge, where the sheet takes over */
 if(gh(cid+4.1)<.04){kill();return;}
 if(d>uRingB.w&&gh(cid+5.7)<(d-uRingB.w)/(uRingB.z-uRingB.w)){kill();return;}
 vec3 Sp=standAt(root);
 if(Sp.x<.3||Sp.y<4.5){kill();return;}
 float g=uHgtM.z>.5?hgtAt(root):0.;
 /* out of the picture, before anything more is worked out for it (a leaf reaches a metre out) */
 {vec4 a=uMVP*vec4(root,g,1.),b=uMVP*vec4(root,g+Sp.x+.3,1.);
  if(a.w<.05&&b.w<.05||a.x>a.w+1.6&&b.x>b.w+1.6||a.x<-a.w-1.6&&b.x<-b.w-1.6||a.y>a.w+1.6&&b.y>b.w+1.6){kill();return;}}
 bool sun=Sp.y>5.5;
 vec4 cc=uCornC[int(Sp.y)];float ripe=cc.a;
 float H=Sp.x*(.93+.13*gh(cid+6.1));
 /* the wind: the stalk leans down the gust and sways; pushed aside and pressed down round a man or a vehicle */
 vec3 G=gustDir(root);float ws=G.z;
 float sw=sin(uClock*(1.1+.5*gh(cid+7.3))+dot(root,G.xy)*.45+gh(cid+7.9)*6.2832)*(.03+.012*ws);
 vec2 lean=G.xy*(.03+.09*clamp(ws/12.,0.,1.2))+vec2(-G.y,G.x)*sw+(vec2(gh(cid+8.3),gh(cid+8.9))-.5)*.08;
 float press=0.;
 for(int m=0;m<16;m++){if(m>=uMenN)break;vec4 M=uMen[m];vec2 dv=root-M.xy;float dm=length(dv);
  if(dm<M.z+.3){float p=1.-dm/(M.z+.3);lean+=(dm>1e-3?dv/dm:acrossD)*p*.8;press=max(press,p*(M.w>.5?1.:.3));}}
 float ll=length(lean);if(ll>.85)lean*=.85/ll;
 H*=1.-.7*press;
 /* the corner: its level up the part (0..L) and its side (-1, 1) */
 int q=c/6,k6=c-q*6,lv=(k6==2||k6==4||k6==5)?q+1:q;
 float side=(k6==0||k6==2||k6==5)?-1.:1.,u=float(lv)/float(L);
 vec3 eye=dot(uHaze.xyz,uHaze.xyz)>0.?uHaze.xyz:vec3(root,g)+uView*50.;
 vec2 vv=normalize(eye.xy-root+vec2(1e-4,0.)),face=vec2(-vv.y,vv.x);
 vec3 P,tang,n;vec2 wd=face;float w=0.;vec3 col;float type=0.;vH=vec2(0.);
 float Hs=sun?H:H*.88;   // the stalk to its tassel, or to its head
 vec3 green=cc.rgb,straw=vec3(.66,.6,.42);
 if(part==0){
  /* the stalk, turned to the eye as a round thing is */
  P=stalkAt(root,g,Hs,lean,u);tang=vec3(lean*2.*u*Hs,Hs);
  w=(sun?.034:.026)*(1.-.4*u);type=1.;
  col=mix(vec3(.34,.44,.18),straw,clamp(ripe*1.3-.2,0.,1.));
  n=normalize(vec3(face*side+vv*.7,.15));
 }else if(part<=8){
  int j=part-1;float fj=float(j)/7.;
  float za=sun?.12+.1*float(j):.2+.085*float(j);
  vec3 A=stalkAt(root,g,Hs,lean,za);
  float az;
  if(sun)az=float(j)*2.3999+gh(cid+9.1)*6.2832;
  else{vec2 o=acrossD*(j%2==0?1.:-1.);az=atan(o.y,o.x)+(gh(cid+float(j)*3.7+10.)-.5)*.9;}
  vec2 hd=vec2(cos(az),sin(az));
  float Ll=sun?(.36+.14*sin(3.1416*(float(j)+1.)/9.))*H/1.8:(.5+.45*sin(3.1416*(float(j)+1.)/9.))*H/2.4;
  Ll*=.85+.3*gh(cid+float(j)*5.1+11.);
  float a0=sun?mix(.35,.8,fj):mix(.5,1.1,fj),kd=(sun?.6:mix(1.,.7,fj)*.75)*(1.+.3*(gh(cid+float(j)*2.3+12.)-.5));
  /* its tip flutters in the gust, and the leaf goes with the plant's lean */
  float fl=sin(uClock*(2.4+2.*gh(cid+float(j)+13.))+gh(cid+float(j)*1.7+14.)*6.2832)*(.03+.012*ws);
  vec2 out2=hd*Ll*u*cos(a0)+(lean*.6+G.xy*.06*clamp(ws/10.,0.,1.2))*Ll*u*u;
  P=A+vec3(out2,Ll*(u*sin(a0)-kd*u*u)+fl*Ll*u*u);
  tang=vec3(hd*Ll*cos(a0),Ll*(sin(a0)-2.*kd*u));
  wd=vec2(-hd.y,hd.x);
  if(sun)w=u<.26?.012:.24*pow(sin(3.1416*clamp((u-.25)/.75,0.,1.)),.75)*(.85+.3*gh(cid+float(j)+15.));
  else w=(.085+.035*gh(cid+float(j)+15.))*min(1.,.35+5.*u)*(1.-pow(u,2.4));
  n=normalize(cross(vec3(wd,0.),normalize(tang)));if(n.z<0.)n=-n;
  n=normalize(n+vec3(wd*side*.3,0.));
  /* the lowest leaves dry first as it ripens, and a leaf's tip before its foot */
  float dry=clamp(ripe*1.5-fj*.7+(u-.5)*.25,0.,1.);
  col=mix(green*(.85+.3*gh(cid+float(j)+16.)),straw*(.9+.2*gh(cid+float(j)+17.)),dry);
 }else if(sun){
  if(part>9){kill();return;}
  /* the head: a disc nodding off the stalk's top, to the morning in flower and hanging once it ripens; its rows across
     it as wide as the circle is there, so its outline is round */
  vec3 T=stalkAt(root,g,Hs,lean,1.);
  float az=gh(cid+18.)*1.2-.6;
  vec3 f=normalize(vec3(cos(az),sin(az),ripe<.35?.35:-1.3));
  vec3 e1=normalize(cross(f,vec3(0.,0.,1.))),e2=cross(e1,f);
  float R=ripe<.35?.16:.13,v=2.*u-1.,hw=sqrt(max(0.,1.-v*v));
  P=T+f*.06+e2*R*v+e1*side*R*hw;
  n=f;type=4.;vH=vec2(v,side*hw);tang=e2;
  col=vec3(.25,ripe<.35?.4:.1,.15);   // the face's colour is the fragment's, by its place on the disc; g says in flower
 }else{
  if(part<=10&&H<2.){kill();return;}   // no tassel before it has tasselled
  if(part==9){
   /* the tassel's spike */
   vec3 T=stalkAt(root,g,Hs,lean,1.);
   P=T+vec3(lean*.25*u,(.16+.12*H/2.4)*u);tang=vec3(lean*.25,.28);
   w=.014*(1.-.7*u);type=2.;
  }else if(part==10){
   /* a branch of it, out and over */
   vec3 T=stalkAt(root,g,Hs,lean,.97);float az=gh(cid+19.)*6.2832;vec2 bd=vec2(cos(az),sin(az));
   P=T+vec3(bd*.2*u+lean*.1*u,.12*u-.13*u*u);tang=vec3(bd*.2,.12-.26*u);
   w=.008*(1.-.6*u);type=2.;
  }else{
   if(H<1.6){kill();return;}
   /* the cob in its husk, off the stalk a little under half way, its silk dark at the tip once it has dried */
   vec3 A=stalkAt(root,g,Hs,lean,.47);vec2 o=-acrossD*(gh(cid+20.)<.5?1.:-1.);
   vec2 cd=normalize(o+(vec2(gh(cid+21.),gh(cid+22.))-.5)*.6);
   P=A+vec3(cd*.22*u*.45,.22*u*.9);tang=vec3(cd*.1,.2);
   w=.055*pow(sin(3.1416*clamp(u*.9+.06,0.,1.)),.6);type=3.;
  }
  col=type==2.?mix(vec3(.55,.6,.3),vec3(.8,.72,.48),clamp(ripe*2.+.4,0.,1.)):mix(green*1.05,straw*1.05,clamp(ripe*1.4,0.,1.));
  if(type==3.&&u>.85)col=mix(col,vec3(.42,.3,.18),.6);
  n=normalize(vec3(face*side+vv*.7,.25));
 }
 /* never much under a pixel where it stands, so a far leaf is a line and not a crawl of dots */
 if(w>0.){vec4 c1=uMVP*vec4(P,1.);if(c1.w>.05&&uVP.y>0.){float f1=max(length(vec3(uMVP[0][1],uMVP[1][1],uMVP[2][1])),1e-4),pxm=2.*c1.w/(uVP.y*f1);w=max(w,u<.999||part==0?.75*pxm:0.);}}
 if(type!=4.)P+=vec3(wd*side*w*.5,0.);
 vPos=P;vN=n;vCol=col;
 /* its light, at this corner */
 float lf=leafOf(Sp.y),top=Sp.x;
 vec2 st=sunThrough(P,uLookSun.xyz,g,top);
 vT=vec3(st.x,exp(-uTallK.z*lf*1.2*max(0.,g+top-P.z)),st.y);
 vB=vec4(clamp((P.z-g)/max(H,.1),0.,1.),gh(cid+23.),type,0.);
 gl_Position=uMVP*vec4(P,1.);
}`;
let plantProg     =null,plantVAO     =null;
/* (Clear air 7.174) its fragment shader, by itself, so the page can begin the program before a picture wants it (below) */
const PLANTS_FS=()=>`#version 300 es
precision highp float;
in vec3 vPos;in vec3 vCol;in vec3 vN;in vec4 vB;in vec3 vT;in vec2 vH;
${C.LIGHT_GLSL}
out vec4 outColor;
void main(){
 /* a leaf is thin: the face toward the eye is the one lit; the sun by what the leaves on its line let through (vT.x)
    and the depth map read where that line leaves the crop's top (vT.z on), the sky by the crop over it (vT.y); the sun
    through a leaf toward the eye and its wax as the grass's */
 vec3 n=normalize(vN);
 vec3 V=dot(uHaze.xyz,uHaze.xyz)>0.?normalize(uHaze.xyz-vPos):uView;
 bool front=dot(n,V)>=0.;if(!front)n=-n;
 vec3 col=vCol;
 if(vB.z>3.5){
  /* a sunflower's head: its face seeds, ringed by petals in flower; its back the green of its bracts */
  float rr=length(vH);bool fl=vCol.g>.25;
  col=front?(rr<.62||!fl?vec3(.24,.16,.08):vec3(.93,.72,.1)):vec3(.3,.4,.16);
 }
 float wet=clamp(uWet*.5,0.,1.);col*=mix(1.,.8,wet);
 float sky=vT.y;
 if(uLook.w>0.&&uLookFx.x>.5){
  vec3 L=uLookSun.xyz;
  float vis=lookShadow(vPos+L*(vT.z+.5),vec3(0.,0.,1.))*cloudSunT(vPos)*smoothstep(-.02,.06,L.z)*vT.x;
  float fr=max(dot(n,L),0.),th=max(dot(-n,L),0.);
  gLookE=lookIrrOne(normalize(vec3(n.xy*.5,max(n.z,.45))),0.)*mix(.12,1.,sky)+uLookSunCol*(.2+.8*fr)*vis;
  float toward=pow(max(dot(-V,L),0.),3.);
  vec3 cl=lookLin(col);
  vec3 add=uLookSunCol*vis*(th*.16+toward*.22)*cl*vec3(.95,1.15,.55);
  vec3 Hh=normalize(L+V);float rough=mix(.45,.12,wet);
  add+=uLookSunCol*vis*pow(max(dot(n,Hh),0.),2./(rough*rough)-2.)*mix(.05,.45,wet);
  gLookAdd=add;
  outColor=vec4(haze(finish(col,bodyLux(vPos)),vPos),1.);
  return;
 }
 outColor=vec4(haze(finish(col*(.8+.25*n.z)*mix(.35,1.,sky),bodyLux(vPos)),vPos),1.);
}`;
function plantProgram(){
 if(plantProg===false)return null;if(plantProg)return plantProg;
 const FS=PLANTS_FS();
 try{plantProg=C.program(gl,PLANTS_VS(),FS,'plants');}catch(e){console.warn('Cinderline: no maize plants (their shader would not build).',e);plantProg=false;return null;}
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
 const N=4*PLANT.near.parts*PLANT.near.levels*6,idx=new Float32Array(N);for(let i=0;i<N;i++)idx[i]=i;
 gl.bufferData(gl.ARRAY_BUFFER,idx,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,1,gl.FLOAT,false,4,0);
 PCELLS.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,PCELLS.buf);gl.bufferData(gl.ARRAY_BUFFER,4,gl.DYNAMIC_DRAW);
 gl.enableVertexAttribArray(1);gl.vertexAttribIPointer(1,2,gl.SHORT,4,0);gl.vertexAttribDivisor(1,1);
 gl.bindVertexArray(null);plantVAO=vao;
 return plantProg;
}
/* the battle has tall crops standing (kept by its stands) */
let tallOf     =null,tallN=-1,tallHas=false;
function tallAny(){
 if(typeof sim==='undefined'||!sim||!sim.stands)return false;
 if(tallOf!==sim.stands||tallN!==sim.stands.length){tallOf=sim.stands;tallN=sim.stands.length;tallHas=sim.stands.some((s     )=>TALL_KINDS.has(s.kind)&&s.height>=.3);}
 return tallHas;
}
function plantsOn(){return on('grass')&&PLANT.on!==false&&!!gl&&tallAny();}
/* where the plants are this frame: round the eye, or over the map's view once it is close enough for a leaf to be a
   few pixels (the ring grows from the view's middle as the zoom comes in) */
function cropRing(){
 if(!plantsOn())return null;
 const POV=I.POV,view=I.view;
 let x,y,R;
 /* from high over the field (a free camera, an aircraft) round where the eye looks, not under it */
 if(POV.on){x=POV.eye.x;y=POV.eye.y;R=PLANT.far.R;
  const F=POV.F||[1,0,0];if(POV.eye.z-I.hAt(x,y)>4&&F[2]<-.02)for(let d=4;d<=160;d+=4){const px=x+F[0]*d,py=y+F[1]*d;if(POV.eye.z+F[2]*d<=I.hAt(px,py)+1){x=px;y=py;break;}}}
 else{const k=view.k,[k0,k1]=PLANT.mapK;if(!(k>k0))return null;
  x=(view.x0+view.x1)/2;y=(view.y0+view.y1)/2;
  R=Math.min(PLANT.mapR,Math.hypot(view.x1-view.x0,view.y1-view.y0)/2)*Math.min(1,(k-k0)/(k1-k0));
  if(R<3)return null;}
 return{x,y,R,r0:R*PLANT.thin,r1:R};
}
/* each tall kind's leaf a metre, the battle's (stands.js standCropAt, by the date) */
function tallLeaf(){
 const out=[0,0];if(!sim||!sim.stands)return out;
 for(const s of sim.stands){const i=s.kind==='maize'?0:s.kind==='sunflower'?1:-1;if(i>=0&&s.leaf>out[i])out[i]=s.leaf;}
 return out;
}
/* The cells worth a plant this frame, listed on the CPU: of the ring's square of 75 cm cells, nearest first (a square
   ring of cells at a time, outward, as the grass's spiral), only those within the ring, with a tall crop in the stand's
   picture, and (from a man's eyes, looking along the ground) not behind him. Most of a ring is not maize or not in view,
   and a cell left to the GPU to throw away cost every one of its plants' corners the test (measured on an RTX 4070
   laptop at 1280 x 800, the plants' share of the GPU's frame: from a driver's seat 1.30 ms so, 0.91 listed; standing in
   the crop 1.24 and 0.79; at its edge 1.08 and 0.52. Looking down over a whole field, where every cell is maize and in
   view, 1.4 to 2.1 ms either way: UPDATE-MAIZE-71479.md). */
const PCELLS     ={buf:null,cells:new Int16Array(0),n:0};
function plantCells(ring     ,R     ,rin     ,ST_     ){
 const cs=PLANT.cs,cx=Math.floor(ring.x/cs),cy=Math.floor(ring.y/cs),m=Math.ceil(R/cs)+1,n=2*m+1;
 if(PCELLS.cells.length<n*n*2)PCELLS.cells=new Int16Array(n*n*2);
 const C2=PCELLS.cells,px=ST_.px,W=ST_.w,H=ST_.h,tpm=ST_.tpm,POV=I.POV;
 let fx=0,fy=0,back=false;
 if(POV.on){const F=POV.F||[1,0,0],fl=Math.hypot(F[0],F[1]);if(fl>.6){fx=F[0]/fl;fy=F[1]/fl;back=true;}}
 const ex=POV.on?POV.eye.x:ring.x,ey=POV.on?POV.eye.y:ring.y,Rq=(R+cs)*(R+cs),Iq=Math.max(0,rin-cs)*Math.max(0,rin-cs);
 let k=0;
 const take=(i     ,j     )=>{
  const x=(cx+i+.5)*cs,y=(cy+j+.5)*cs,dx=x-ring.x,dy=y-ring.y,d2=dx*dx+dy*dy;
  if(d2>Rq||d2<Iq)return;
  if(back&&(x-ex)*fx+(y-ey)*fy<-2)return;
  const tx=Math.floor(x*tpm),ty=Math.floor(y*tpm);if(tx<0||ty<0||tx>=W||ty>=H)return;
  const o=(ty*W+tx)*2;if(px[o]<30||px[o+1]%8<5)return;
  C2[k++]=i;C2[k++]=j;
 };
 take(0,0);
 for(let r=1;r<=m;r++){for(let t=-r;t<r;t++){take(r,t);take(-t,r);take(-r,-t);take(t,-r);}}
 PCELLS.n=k>>1;
 gl.bindBuffer(gl.ARRAY_BUFFER,PCELLS.buf);gl.bufferData(gl.ARRAY_BUFFER,C2.subarray(0,k),gl.DYNAMIC_DRAW);
 return PCELLS.n;
}
function drawPlants(){
 const ring=cropRing();if(!ring)return;
 const G=I.ground;if(!G.height)return;
 const ST_=standTex();if(!ST_)return;
 const p=plantProgram();if(!p)return;
 const u=p.u,POV=I.POV;
 gl.useProgram(p.p);I.setCommon(p,true);
 gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,G.height);gl.uniform1i(u.uHgt,3);gl.uniform4f(u.uHgtM,1/(G.hw||sim.map.w),1/(G.hh||sim.map.h),1,0);
 gl.activeTexture(gl.TEXTURE13);gl.bindTexture(gl.TEXTURE_2D,ST_.tex);gl.uniform1i(u.uStandT,13);gl.activeTexture(gl.TEXTURE0);
 gl.uniform4f(u.uStandM,1,ST_.tpm,ST_.w,0);gl.uniform4fv(u.uCornC,ST_.cols);
 const lf=tallLeaf();gl.uniform4f(u.uTallK,lf[0],lf[1],(S.treeModel&&S.treeModel.hide)||1.15,0);
 gustUniforms(gl,u);
 gl.uniform1f(u.uClock,clockNow());
 if(u.uVP)gl.uniform2f(u.uVP,gl.drawingBufferWidth,gl.drawingBufferHeight);
 gl.uniform1i(u.uMenN,LM.press===false?0:menNear(ring.x,ring.y,ring.R));gl.uniform4fv(u.uMen,MEN);
 gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.depthMask(true);
 gl.bindVertexArray(plantVAO);
 /* from a man's eyes two rings, the near one whole and the far one lighter, each plant in one of them; on the map one */
 const cs=PLANT.cs,rings=POV.on?[{R:PLANT.near.R,fade:PLANT.near.R+1,rin:0,sh:PLANT.near},{R:ring.R,fade:ring.r0,rin:PLANT.near.R,sh:PLANT.far}]
  :[{R:ring.R,fade:ring.r0,rin:0,sh:I.view.k>=24&&ring.R<=30?PLANT.near:PLANT.far}];
 let plants=0;
 for(const r of rings){
  const n=plantCells(ring,r.R,r.rin,ST_);if(!n)continue;
  gl.uniform4f(u.uRing,Math.floor(ring.x/cs),Math.floor(ring.y/cs),cs,0);
  gl.uniform4f(u.uRingB,ring.x,ring.y,r.R,r.fade);gl.uniform2f(u.uRingIn,r.rin,0);
  gl.uniform4f(u.uShape,r.sh.parts,r.sh.levels,0,0);
  gl.drawArraysInstanced(gl.TRIANGLES,0,4*r.sh.parts*r.sh.levels*6,n);plants+=n*4;
 }
 PLANT.stats.plants=plants;PLANT.stats.draws++;
}
if(GL&&GL.scene&&gl&&C&&C.GUST_GLSL){
 GL.scene.add('opaque',()=>{drawGrass();drawPlants();drawLeaves();},'living ground');
 /* (Clear air 7.174) The grass's, the plants' and the leaves' programs begun once the page is idle (gl-core.js
    programBegin), not when a picture first wants them: a battle with none (a winter one, the page's first) left all three
    to the next that had them, and the 172's field waited 3.2, 0.9 and 0.4 s for them with the browser's copies made, more
    with none. The first picture that wants one finishes it, as it made it before. */
 const begin=()=>{try{if(C.programBegin){
  if(!grassProg)C.programBegin(gl,GRASS_VS(),GRASS_FS(),'grass');
  if(!plantProg)C.programBegin(gl,PLANTS_VS(),PLANTS_FS(),'plants');
  if(!leafProg)C.programBegin(gl,LEAF_VS(),LEAF_FS(),'leaves');}}catch(e){}};
 if(root.requestIdleCallback)root.requestIdleCallback(begin,{timeout:3000});else setTimeout(begin,1500);
}

root.CinderLiving={
 get on(){return on();},model:LM,look:(s     )=>lookOf(s),leafColour,bushColour,terrain,sway,stats:STATS,
 /* for the tests and the gallery */
 grassKinds:(L     )=>Array.from(grassKinds(L||lookOf())),rings:RINGS,paintKinds,ownMax:OWN_MAX,
 /* (the meadow) the cells in view: its switch and margins (VIEWC.on false: every cell of every ring, as before), and
    the lister itself, for a test in Node (viewCells(rings, viewEdges({F, cam}))) */
 view:VIEWC,viewCells,viewEdges,
 /* (the meadow) the grass's top as the far ground: its switch and numbers */
 meadow:MEADOW,meadowK,
 /* (7.37.3) the map's nested grids: the level, thinning and share drawn at k pixels a metre */
 mapNest,nest:{cs0:NEST_CS0,px:NEST_PX,kLo:NEST_KLO,kHi:NEST_KHI},
 /* (7.147.9 Standing maize) the tall crops as plants: the switch and numbers, whether they are drawn, and where this frame */
 plants:PLANT,plantsOn,cropRing
};
})();
