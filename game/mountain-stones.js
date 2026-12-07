/* GENERATED from src/mountain-stones.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Bare slopes 7.301 — what lies on a mountain, and why it is there.

   A rough hundred-metre square of the war's country (country.ts) was strewn with six boulders, wherever it lay: on a
   moor, and on the February pass, where 285 rough squares put down 1,673 grey concrete boxes, a tenth of them on ground
   steeper than 57 degrees, where nothing loose could stay. The pass's fields had their hedges too: 3,474 pieces of
   lowland hedge on earth banks, the median on 39 degrees of snow, run straight down the fall line.

   A mountain is mostly bare. Here what lies on one has a reason to be there:

   ROCK WHERE IT FELL   Rock on a mountain is the ground itself (the crags, drawn as rock since Bare rock 7.276) and
                        what the crags have shed. A block let go from a crag keeps the height it has fallen less what it
                        spends on the way, and stops when it has none left: the energy line (Heim's Fahrboeschung). Its
                        height kept is (z0 - z) - mu s, mu = tan 32 degrees (rock, EST: the cone method's 30-35), s the
                        ground it has covered. Steeper than 32 degrees it gains, gentler it loses; so it never stops on
                        the crag or the talus, and comes to rest at the foot of the slope, where the line from where it
                        broke away at 32 degrees below level meets the ground. Its way bends to the fall line as it goes
                        (it keeps `keep` of its heading a metre). It rolls about its long side, so it lies with that
                        side across its way. Only blocks big enough to hide a man are laid; the many smaller ones are
                        the ground's (the talus, the snow over it).
                        How often: each square of the world tries `tries` places from its own seed, and a place lets a
                        block go only where it is crag, so a square sheds by how much of it is crag. That rate is a
                        choice, not a measurement: a real talus apron holds far more blocks than this; most are smaller
                        than a man and, in winter, under the snow.
   MOOR STAYS STREWN    Rough ground gentler than `moor` degrees (a moor, a heath) has its six boulders as before: its
                        stones are the ice's and the field-clearers', which nothing here models. Steeper rough ground is
                        hill or mountain: what lies on it fell there.
   NO HEDGE UP A HILL   A hedge, its bank and a belt of trees are what a farmer plants round ground he works; nobody
                        plants or lays one on ground steeper than `farm` degrees (EST: where tractors and hedge-layers
                        stop and fields give way to open hill). The pasture and the hay on that ground stay.
   OLD SANGARS          The one cover on a mountain that men made. In the War of the Passes, twenty-three years ago
                        (colours.ts, the Vir's years), Zarechye crossed the passes for the Low Valley and a third of the
                        valleys' people came over them in one winter, while their men held the brows behind them. What
                        they built is what anyone builds on a mountain with no time and no tools: a sangar, a breastwork
                        of the stone at hand stacked dry, open at the back, room in it for two men lying. Twenty-three
                        winters have brought down part of every wall.
                        Where: where a man holding the pass would have built one, read off the ground. A place on the
                        world's 25 m lattice is tried if it is open ground (not a wood, marsh, town or water), gentle
                        enough to build on and lie behind (`steep`), and a brow or a knoll: it stands `brow` m over the
                        mean of the ground `ring` m round it, so the ground falls away in front and a man there sees
                        down the slope, not over it. Its worth is how much of the way up he sees from behind the wall
                        (S.wayUpSeen: a fan down its own fall, rifle range, ground well below him, woods ending the
                        view). The best places, `apart` m from each other, at most `most` in a window and none that sees
                        less than `seen` of a whole fan, have a position of two or three sangars along the brow. Only on
                        a mountain (a window with crag): on the Vir that is the Four Valleys and the Low Valley, the
                        passes' own ground. Each wall is a battle object in stone, fixture 'drystone' (box-geom.ts draws
                        it as courses of stones); sim.oldSangars keeps each position: where, which way it faces, what it
                        sees.

   The blocks are battle objects as the boulders were (fixture 'boulder', so cover, the eye, rounds and the drawing all
   take them as such), in stone (materials.ts: granite or limestone) rather than concrete, and drawn as a block of rock
   inside their box (box-geom.ts SHAPES.boulder) wherever a boulder stands. sim.fallenRock keeps each one's way down (the
   gallery's overlays and the test read it).

   S.mountainStonesModel.on false: 7.300 exactly (the scatter everywhere, the hedges everywhere, no blocks fallen, no
   sangars). */
(function(){
'use strict';
const SIM=(globalThis       ).CinderSim;if(!SIM)return;
const S=SIM.Simulation;
const M     ={on:true,
 moor:12,          // degrees: rough ground gentler than this, at its middle, is moor and strewn as before
 farm:25,          // degrees: no hedge, hedge bank or belt is laid on ground steeper than this
 rock:{
  crag:1.19,       // rise over run past which the ground is crag (50 degrees): Bare rock 7.276's own (S.rockModel.rock)
  reach:32,        // degrees: the energy line's angle below level (Heim's Fahrboeschung; EST, rockfall 30-35)
  rest:35,         // degrees: the steepest ground a block can lie on (talus's angle of repose, EST 33-38); stopped on
                   // steeper (up a slope it ran at), it rolls back down from there, from rest
  again:8,         // times at most it sets off again before it is let be (not laid)
  keep:.8,         // of its heading a block keeps over a metre: its way bends to the fall line
  step:1,          // metres a step of its way
  far:1500,        // metres at most it runs
  tries:1,         // places a square of the world tries to let a block go from
  size:[1,3.2],    // its long side, metres: from a man's cover to the biggest the rock's joints give (EST)
  b:2.5,           // blocks of a long side over d number as d^-b (a talus's power law; EST)
  hp:900           // what the battle's strikes take off it before it is broken (the old boulder's)
 },
 sangar:{
  most:2,          // positions at most in a window (EST: the passes were held at few places, by few men)
  apart:700,       // metres at least between two positions
  lattice:4,       // places tried a side of each world square (25 m apart in a 100 m square)
  steep:22,        // degrees: the steepest ground a sangar is built on and lain behind (EST: its floor is built up on
                   // the downhill side; on the pass, 5% of open ground is this gentle over a footing, 1% at 15)
  foot:4,          // metres round its middle that must be as gentle: its footing and room to move
  brow:1.5,        // metres a place stands over the mean of the ground `ring` m round it: a brow or a knoll
  ring:30,         // metres
  eye:1.2,         // metres: a man's eye behind the wall, kneeling
  range:[60,600],  // metres: the ground a position is sited to see (EST: a rifle's battle range)
  rays:9,          // its fan: rays across `arc` degrees, centred down its own fall
  arc:120,
  stepR:15,        // metres between the points a ray looks at
  below:5,         // metres: ground is the way up only this far below the eye
  seen:.35,        // of a whole fan's points, the share a place must see to be built on at all
  room:2.2,        // metres: its room inside, square (two men lying)
  t:.7,            // metres: its walls' thickness
  built:1.2,       // metres: its walls' height as built
  kept:[.5,.95],   // of that height, what each wall still has after twenty-three winters (EST)
  gap:20,          // metres between the sangars of a position, along the brow
  hp:700           // what the battle's strikes take off a wall before it is down (EST: under the solid boulder's 900)
 }
};
S.mountainStonesModel=M;
if(Array.isArray(S.battleShape))S.battleShape.push('fallenRock','oldSangars');
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('mountainStonesModel'))L.push('mountainStonesModel');}

function stream(seed        ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
const DEG=Math.PI/180;
/* the ground's fall at (x, y): its gradient by central differences d metres either side */
function fallAt(sim     ,x        ,y        ,d        ){
 const gx=(sim.heightAt(x+d,y)-sim.heightAt(x-d,y))/(2*d),gy=(sim.heightAt(x,y+d)-sim.heightAt(x,y-d))/(2*d);
 return {gx,gy,g:Math.hypot(gx,gy)};
}
S.groundFallAt=fallAt;

/* Rough ground that is hill or mountain: its middle slope (over a 5 x 5 lattice of the square, inside the window) past
   `moor`, or any of it crag. */
S.roughIsHill=function(sim     ,c     ,inWin                                          ){
 if(!M.on)return false;
 const sl          =[];let crag=false;
 for(let i=0;i<5;i++)for(let j=0;j<5;j++){
  const x=c.x+(i+.5)*c.s/5,y=c.y+(j+.5)*c.s/5;if(!inWin(x,y,2))continue;
  const f=fallAt(sim,x,y,2);sl.push(f.g);if(f.g>M.rock.crag)crag=true;
 }
 if(!sl.length)return false;
 sl.sort((a,b)=>a-b);
 return crag||sl[sl.length>>1]>Math.tan(M.moor*DEG);
};

/* Ground nobody farms: a hedge piece, its bank or a belt's trees are not laid where the ground falls more than `farm`
   degrees (read 3 m either side: a hedge piece is 6 m long). */
S.tooSteepToFarm=function(sim     ,x        ,y        ){
 return !!M.on&&fallAt(sim,x,y,3).g>Math.tan(M.farm*DEG);
};

/* The way a block let go at (x, y) comes down: its path (a point every 4 m), where it stops, how far it fell and ran,
   and its heading at the end; null if the ground there has no fall, {gone} if it leaves the window (out(x, y) true). */
S.fallOf=function(sim     ,x        ,y        ,out                                 ){
 const R=M.rock,mu=Math.tan(R.reach*DEG),rest=Math.tan(R.rest*DEG),zTop=sim.heightAt(x,y);
 let f=fallAt(sim,x,y,1);if(!(f.g>1e-6))return null;
 let hx=-f.gx/f.g,hy=-f.gy/f.g,s=0,run=0,z0=zTop,again=0;
 const path            =[[x,y]];
 for(let k=0,n=Math.ceil(R.far/R.step);k<n;k++){
  x+=hx*R.step;y+=hy*R.step;s+=R.step;run+=R.step;
  if(out&&out(x,y))return {gone:true,x,y,s:run,path};
  const z=sim.heightAt(x,y);
  if((k&3)===3)path.push([x,y]);
  f=fallAt(sim,x,y,1);
  /* the height it has kept: fallen, less mu for every metre it has come */
  if(z0-z-mu*s<=0){
   if(f.g<=rest){path.push([x,y]);return {gone:false,x,y,s:run,drop:zTop-z,hx,hy,path,again};}
   /* stopped on ground too steep to hold it (up a slope it ran at): it rolls back down, from rest */
   if(++again>R.again)return null;
   z0=z;s=0;hx=-f.gx/f.g;hy=-f.gy/f.g;continue;
  }
  if(f.g>1e-6){hx=hx*R.keep-(1-R.keep)*f.gx/f.g;hy=hy*R.keep-(1-R.keep)*f.gy/f.g;const l=Math.hypot(hx,hy)||1;hx/=l;hy/=l;}
 }
 return null;
};

/* The blocks the window's crags have shed, laid where each came to rest. cells: the world's squares (each its own
   seed, so the same block through every window); a: the layout's maker (a.prop); clearAt(x, y, pad): no road, river,
   house or window edge there. Returns the list it lays (sim.fallenRock). */
S.layFallenRock=function(sim     ,cells       ,a     ,clearAt                                            ,inWin                                          ){
 const R=M.rock,laid       =sim.fallenRock=[];
 if(!M.on)return laid;
 const out=(x        ,y        )=>!inWin(x,y,3);
 /* what already stands near a place (hedges, banks, walls): a block stops against it, and is not laid in it */
 const busy=(x        ,y        ,w        ,d        )=>{
  for(const o of sim.objects)if(Math.abs(o.x-x)<(o.w+w)/2+.3&&Math.abs(o.y-y)<(o.d+d)/2+.3)return true;
  return false;
 };
 for(const c of cells){
  /* the square's own stream for its stones, salted so nothing else of the square's moves (a square of the old war's
     map has no seed of its own: one from its place in the world) */
  const seed=c.seed!=null?c.seed>>>0:(Math.imul(c.cx|0,73856093)^Math.imul(c.cy|0,19349663)^0x2f1d)>>>0;
  const rnd=stream((seed^0x5ca1e5)>>>0);
  for(let k=0;k<R.tries;k++){
   /* every draw made whether or not a block falls, so what the window cuts off never shifts what it keeps */
   const x=c.x+rnd()*c.s,y=c.y+rnd()*c.s,u=rnd(),v1=rnd(),v2=rnd();
   if(!inWin(x,y,4))continue;
   if(!(fallAt(sim,x,y,1).g>R.crag))continue;            // only a crag lets a block go
   const f=S.fallOf(sim,x,y,out);
   if(!f||f.gone)continue;
   /* its long side by the talus's power law, the others from how the rock is jointed (blocky to slabby, EST) */
   const l1=Math.min(R.size[1],R.size[0]*Math.pow(1-u,-1/R.b)),l2=l1*(.6+.3*v1),l3=l1*(.42+.28*v2);
   /* it rolled about its long side: that side lies across its way (the battle's box is square to the map) */
   const acrossX=Math.abs(f.hy)>Math.abs(f.hx),w=acrossX?l1:l2,d=acrossX?l2:l1;
   if(!clearAt(f.x,f.y,Math.min(4,Math.max(w,d)/2+.5))||busy(f.x,f.y,w,d))continue;
   const o=a.prop(f.x,f.y,w,d,l3,'stone',R.hp);if(!o)continue;
   o.fixture='boulder';
   laid.push({x:f.x,y:f.y,from:[x,y],drop:f.drop,run:f.s,again:f.again,w,d,h:l3,path:f.path,id:o.id});
  }
 }
 return laid;
};

/* How much of the way up a man's eye behind a wall at (x, y) sees: the fan of `rays` rays down (hx, hy), each looking
   at the ground every `stepR` m out to range[1], a point seen when nothing nearer on its ray stands higher in his view
   (its angle over level at least the greatest so far). A wood ends a ray: he sees its edge and nothing in or past it.
   Counted only where the ground is `below` m under his eye from range[0] on: the slope anyone coming up must climb.
   Returns {seen, of}: points seen, and points a whole fan would hold. */
S.wayUpSeen=function(sim     ,x        ,y        ,hx        ,hy        ,inWin                                          ,wood                                 ){
 const G=M.sangar,zEye=sim.heightAt(x,y)+G.eye,a0=Math.atan2(hy,hx);
 let seen=0,of=0;
 for(let r=G.stepR;r<=G.range[1];r+=G.stepR)if(r>=G.range[0])of+=G.rays;
 for(let i=0;i<G.rays;i++){
  const a=a0+(i/(G.rays-1)-.5)*G.arc*DEG,cx=Math.cos(a),cy=Math.sin(a);
  let top=-Infinity;
  for(let r=G.stepR;r<=G.range[1];r+=G.stepR){
   const px=x+cx*r,py=y+cy*r;
   if(!inWin(px,py,2)||wood&&wood(px,py))break;
   const z=sim.heightAt(px,py),ang=(z-zEye)/r;
   if(ang>=top){top=ang;if(r>=G.range[0]&&z<zEye-G.below)seen++;}
  }
 }
 return {seen,of};
};

/* The sangars of the War of the Passes, built where a man holding the pass would have built them (the header's OLD
   SANGARS). cells, a, clearAt, inWin as layFallenRock's. Returns the positions it lays (sim.oldSangars). */
S.layOldSangars=function(sim     ,cells       ,a     ,clearAt                                            ,inWin                                          ){
 const G=M.sangar,laid       =sim.oldSangars=[];
 if(!M.on||!cells.length)return laid;
 const s=cells[0].s,phx=((cells[0].x%s)+s)%s,phy=((cells[0].y%s)+s)%s,byAt=new Map();
 for(const c of cells)byAt.set(Math.floor((c.x+s/2-phx)/s)+'|'+Math.floor((c.y+s/2-phy)/s),c);
 const cellAt=(x        ,y        )=>byAt.get(Math.floor((x-phx)/s)+'|'+Math.floor((y-phy)/s));
 /* covers: FIELD 0, FOREST 1, MARSH 2, TOWN 3, WATER 4, ROUGH 5, FARM 6 (war-world.ts): a sangar is built on open
    ground, and a man sees no ground in a wood */
 const open=(c     )=>c&&(c.cover===0||c.cover===5||c.cover===6);
 const wood=(x        ,y        )=>{const c=cellAt(x,y);return !!c&&c.cover===1;};
 const flat=Math.tan(G.steep*DEG),cand       =[];
 /* ground a sangar can be built on: gentle over its whole footing and the room round it (its middle and eight points
    `foot` m out), not one level spot in a crag (the ground's raster is 4 m: a single reading can sit on a ledge) */
 const buildable=(x        ,y        )=>{
  if(fallAt(sim,x,y,2).g>flat)return false;
  for(let k=0;k<8;k++)if(fallAt(sim,x+Math.cos(k*Math.PI/4)*G.foot,y+Math.sin(k*Math.PI/4)*G.foot,2).g>flat)return false;
  return true;
 };
 let crag=0;
 for(const c of cells){
  if(c.far||!open(c))continue;
  for(let i=0;i<G.lattice;i++)for(let j=0;j<G.lattice;j++){
   const x=c.x+(i+.5)*c.s/G.lattice,y=c.y+(j+.5)*c.s/G.lattice;
   if(!inWin(x,y,G.ring+2))continue;
   const f2=fallAt(sim,x,y,2);
   if(f2.g>M.rock.crag){crag++;continue;}
   if(f2.g>flat||!buildable(x,y))continue;
   /* a brow or a knoll: higher than the mean of the ground round it */
   const z=sim.heightAt(x,y);let m=0;
   for(let k=0;k<8;k++)m+=sim.heightAt(x+Math.cos(k*Math.PI/4)*G.ring,y+Math.sin(k*Math.PI/4)*G.ring);
   const rise=z-m/8;
   if(rise<G.brow)continue;
   /* it faces down its own fall, read over the ring (a knoll's top, level all round, faces nowhere: not a brow) */
   const fr=fallAt(sim,x,y,G.ring);
   if(!(fr.g>Math.tan(2*DEG)))continue;
   cand.push({x,y,c,rise,hx:-fr.gx/fr.g,hy:-fr.gy/fr.g});
  }
 }
 /* only on a mountain: a window with crag in it */
 if(crag<3)return laid;
 for(const p of cand){const v=S.wayUpSeen(sim,p.x,p.y,p.hx,p.hy,inWin,wood);p.seen=v.seen;p.of=v.of;}
 cand.sort((p     ,q     )=>q.seen-p.seen||q.rise-p.rise);
 const busy=(x        ,y        ,w        ,d        )=>{
  for(const o of sim.objects)if(Math.abs(o.x-x)<(o.w+w)/2+.5&&Math.abs(o.y-y)<(o.d+d)/2+.5)return true;
  return false;
 };
 for(const p of cand){
  if(laid.length>=G.most||!(p.seen>=G.seen*p.of))break;
  if(laid.some((q     )=>Math.hypot(q.x-p.x,q.y-p.y)<G.apart))continue;
  /* the square's own stream for the position (salted apart from its rock's), every draw made */
  const c=p.c,seed=c.seed!=null?c.seed>>>0:(Math.imul(c.cx|0,73856093)^Math.imul(c.cy|0,19349663)^0x2f1d)>>>0;
  const rnd=stream((seed^0x5a6a12)>>>0),n=rnd()<.5?2:3,kept=[0,1,2,3,4,5,6,7,8].map(()=>G.kept[0]+rnd()*(G.kept[1]-G.kept[0]));
  /* the battle's boxes are square to the map: the sangar faces the nearer of the four ways to its fall */
  const fx=Math.abs(p.hx)>=Math.abs(p.hy)?Math.sign(p.hx):0,fy=fx?0:Math.sign(p.hy),qx=-fy,qy=fx;
  const R=G.room/2,t=G.t,pos     ={x:p.x,y:p.y,face:[fx,fy],seen:p.seen,of:p.of,rise:p.rise,sangars:[]};
  const offs=n===2?[-G.gap/2,G.gap/2]:[-G.gap,0,G.gap];
  /* the front across its face, a side each way, open behind: [centre along the face, across it, size along, across] */
  const walls=[[R+t/2,0,t,2*R+2*t],[0,-(R+t/2),2*R,t],[0,R+t/2,2*R,t]];
  offs.forEach((u        ,k        )=>{
   /* each where the brow lets it be built: the planned place, else the nearest a few metres up or down the slope */
   let x=NaN,y=NaN;
   for(const v of [0,3,-3,6,-6,9,-9]){
    const tx=p.x+qx*u+fx*v,ty=p.y+qy*u+fy*v;
    if(!inWin(tx,ty,6)||!clearAt(tx,ty,R+t+1)||!buildable(tx,ty))continue;
    if(walls.some(([f,q,lf,lq]          )=>busy(tx+fx*f+qx*q,ty+fy*f+qy*q,fx?lf:lq,fx?lq:lf)))continue;
    x=tx;y=ty;break;
   }
   if(!(x===x))return;
   /* (a wall whose footing falls along it is stepped into level panels when setup ends, seat.ts: its first panel
      keeps the id kept here) */
   const ids          =[];
   walls.forEach(([f,q,lf,lq]          ,w        )=>{
    const o=a.prop(x+fx*f+qx*q,y+fy*f+qy*q,fx?lf:lq,fx?lq:lf,G.built*kept[k*3+w],'stone',G.hp);
    if(o){o.fixture='drystone';ids.push(o.id);}
   });
   if(ids.length)pos.sangars.push({x,y,walls:ids});
  });
  if(pos.sangars.length)laid.push(pos);
 }
 return laid;
};
})();
