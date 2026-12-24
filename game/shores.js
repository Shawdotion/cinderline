/* GENERATED from src/shores.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Shores 5.9 — coasts, generated.

   There was one beach. It was authored wall by wall (landing.js), it was a good beach, and every landing in the game
   was on it: the same three gaps in the same sea wall, the same three pillboxes, the same draw, the same village.
   A company that had landed there twice had learned it, and so had the men writing the plan. Real landings were
   made on coasts that were nothing like each other, and the ground decided as much as the guns did:

     A SEA WALL AND DUNES   (the Normandy beaches east of the Vire: Utah's wall, Juno's and Gold's fronts) — sand at a
                            gentle slope, a concrete wall at the top with a few ways through it, dunes behind, and
                            villages a few hundred metres inland.
     SHINGLE AND BLUFFS     (Omaha) — a long flat of sand at low water, a bank of shingle at the top of it that stops
                            a tank and shelters a man lying behind it, a strip of marsh, and bluffs thirty metres high
                            cut by a few draws; every draw a strongpoint, every strongpoint built to fire along the
                            beach.
     A CORAL ATOLL          (Tarawa) — a reef flat a long way out, too shallow for a boat and too deep to run in, a
                            narrow beach, a wall of coconut logs, and bunkers of logs and sand and concrete among the
                            palms of an island too flat to have a hill on it.
     A HARBOUR TOWN         (Dieppe, Salerno's towns, Sword's Ouistreham) — a steep beach of pebbles, a promenade wall
                            with stairs and slipways, an esplanade with nothing on it, a front of tall houses with the
                            streets behind it walled across.
     DUNES AND FLOODED MEADOWS  (Utah, Walcheren) — a low wall and dunes, and behind them land the defence has flooded,
                            crossed only by the causeways: the exits are the causeways, and the causeways are covered.
     A ROCKY COVE           (Anzac Cove, Pointe du Hoc, a Norwegian fjord) — a short beach between headlands, boulders
                            on it, and the heights straight up behind it with a few gullies to climb.

   Each is a recipe, not a map: the seed of the operation decides the coastline (a bay, a headland, a straight run),
   how wide the beach is and how steep, the tide at the hour of the landing, whether a bar lies offshore with a runnel
   behind it, where the ways off the beach are, the ground behind, and where the defence has put its guns. The ground
   is made the way the first beach was — walls, props, relief, roads, zones, rivers — so everything already in the
   game reads it without being told: rounds, sight lines, routes, the men's own look for cover. What the landing needs
   to know of it is said once, in the shore's rows (landing.js) and the beach's features: the water's edge, the foot of
   the first cover, the ways off the beach, where the craft come in, where the positions are, where the reserve comes
   from. Nothing in the landing knows which coast it is on, and nothing should: the men have to read it.

   The tide. A coast is landed on at a state of the tide, and the tide does not wait. The beach falls from its top to
   the low-water mark; the water stands at the H-hour level and rises (or falls) at the rate of the coast's tide while
   the battle goes on. At low water the obstacles stand on the sand and the run up the beach is long; at high water the
   run is short and the obstacles are under the water where the craft come in. A man lying wounded at the water's edge
   on a rising tide is under it some minutes later.

   Figures are drawn from the real grounds and scaled to the size of a game's beach — a company's stretch is a hundred
   and fifty to two hundred metres, as it was, but a flat of sand three hundred metres wide at low water is sixty to a
   hundred here, with the slope steepened to keep the depth of water where it was. Plausible, not surveyed. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const L=S.compactLayouts,BEACH=S.beachModel,rowAt=S.shoreRowAt;
if(!L||!L.beach||!BEACH||!rowAt)return;

/* ---- the recipes ------------------------------------------------------------------------------------------- */

/* Per coast: its own stream's ranges for the stretch a company lands on (sectorH), the water off the beach before the
   low-water mark (sea), the beach from low water to its top (fore), the strip from the top of the beach to the first
   cover (back), the ground behind (hinter); the rise of the beach over its width (rise, m) and the tide's range over it;
   what the first cover is; how many ways off each stretch; how the bar, reef and obstacles go. */
const KINDS     ={
 wall:{key:'wall',label:'A sea wall and dunes',like:'the Normandy beaches east of the Vire',biome:'woodland',
  sectorH:[150,190],sea:[24,34],fore:[44,66],back:[6,12],hinter:[150,180],rise:[1.8,2.6],fall:[.05,.08],
  cover:'wall',coverH:[1.25,1.9],exits:[2,3],exitWord:'gap',coverName:'the sea wall',bar:.55,reef:0,
  obstacles:1,tide:'macro',shape:['straight','bay','bay','headland'],
  names:{wall:'THE SEA WALL',exit:'THE GAP',inland:'THE VILLAGE'},
  note:'Sand at a gentle slope, a concrete sea wall with a few ways through it, dunes, and villages behind.'},
 bluffs:{key:'bluffs',label:'Shingle and bluffs',like:'Omaha',biome:'woodland',
  sectorH:[160,200],sea:[22,30],fore:[62,92],back:[3,6],hinter:[150,180],rise:[2.2,3.2],fall:[.04,.07],
  cover:'shingle',coverH:[1.3,2],exits:[2,3],exitWord:'draw',coverName:'the shingle',bar:.7,reef:0,
  obstacles:1,tide:'macro',shape:['straight','bay','bay'],bluff:[9,15],
  names:{wall:'THE SHINGLE',exit:'THE DRAW',inland:'THE PLATEAU'},
  paint:{wet:'#8d8971',dry0:'#b7ab88',dry1:'#a9a28c',dry2:'#9d998d'},
  note:'A long flat of sand at low water, a bank of shingle, a strip of marsh and bluffs cut by draws, each a strongpoint.'},
 atoll:{key:'atoll',label:'A coral atoll',like:'Tarawa',biome:'tropical',
  sectorH:[150,180],sea:[64,90],fore:[12,20],back:[3,6],hinter:[140,170],rise:[.9,1.3],fall:[.12,.18],
  cover:'logs',coverH:[1.05,1.4],exits:[2,3],exitWord:'gap',coverName:'the log wall',bar:0,reef:1,
  obstacles:.45,tide:'micro',shape:['straight','straight','bay'],
  names:{wall:'THE LOG WALL',exit:'THE GAP',inland:'THE AIRSTRIP'},
  paint:{bottom:'#1c4c63',bottom2:'#2f6d78',wetLow:'#bdb59a',wet:'#d6cfb4',edge:'#ddd6bd',dry0:'#e4ddc4',dry1:'#ece6d0',dry2:'#efe9d6',reef:'#bfb79c'},
  water:{deep:[.03,.2,.33],shallow:[.2,.56,.55]},
  note:'A reef flat a long way out, too shallow for a boat; a narrow beach, a wall of coconut logs, and bunkers among the palms.'},
 town:{key:'town',label:'A harbour town',like:'Dieppe and the towns behind Sword and Salerno',biome:'summer',
  sectorH:[150,180],sea:[26,34],fore:[24,36],back:[2,4],hinter:[150,170],rise:[2.2,3],fall:[.07,.1],
  cover:'promenade',coverH:[2.2,2.9],exits:[2,3],exitWord:'street',coverName:'the promenade wall',bar:.15,reef:0,
  obstacles:.7,tide:'macro',shape:['bay','bay','straight'],
  names:{wall:'THE PROMENADE',exit:'THE HIGH STREET',inland:'THE SQUARE'},
  paint:{wet:'#8a8477',edge:'#9a9384',dry0:'#a9a191',dry1:'#b3ab9b',dry2:'#bab3a3'},
  note:'A steep beach of pebbles, a promenade wall with stairs and slipways, an open esplanade and a front of tall houses.'},
 marsh:{key:'marsh',label:'Dunes and flooded meadows',like:'Utah and Walcheren',biome:'woodland',
  sectorH:[160,190],sea:[24,32],fore:[50,72],back:[6,10],hinter:[160,190],rise:[1.6,2.4],fall:[.05,.08],
  cover:'dune',coverH:[2.4,3.6],exits:[2,3],exitWord:'causeway',coverName:'the dunes',bar:.6,reef:0,
  obstacles:.85,tide:'macro',shape:['straight','straight','bay'],
  names:{wall:'THE DUNES',exit:'THE CAUSEWAY',inland:'THE HAMLET'},
  water:{deep:[.08,.16,.15],shallow:[.32,.35,.28]},
  note:'A low wall and dunes, and behind them meadows the defence has flooded, crossed only by causeways.'},
 cove:{key:'cove',label:'A rocky cove',like:'Anzac Cove and Pointe du Hoc',biome:'thaw',
  sectorH:[140,170],sea:[24,32],fore:[16,26],back:[2,4],hinter:[150,170],rise:[1.4,2],fall:[.09,.14],
  cover:'heights',coverH:[1.2,2],exits:[2,3],exitWord:'gully',coverName:'the foot of the heights',bar:0,reef:0,
  obstacles:.35,tide:'meso',shape:['cove'],heights:[13,20],
  names:{wall:'THE FORESHORE',exit:'THE GULLY',inland:'THE HEIGHTS'},
  paint:{wet:'#7f7b6d',edge:'#8d887a',dry0:'#9c9584',dry1:'#a59e8c',dry2:'#aaa392'},
  water:{deep:[.04,.17,.26],shallow:[.22,.42,.41]},
  note:'A short beach between rocky headlands, boulders on it, and the heights straight up behind with gullies to climb.'}
};
/* The tide: its range over the beach as a share of the beach's rise, its state at H-hour as a share of the range above
   low water, and how fast it moves in metres of height a second (a spring flood in the Channel is about a metre and a
   half an hour at its fastest; the Pacific's tides are small and slow). */
const TIDES     ={
 macro:{states:[['low',.08,.42],['half',.42,.28],['high',.72,.3]],rate:3.6e-4},
 meso:{states:[['low',.15,.3],['half',.45,.4],['high',.7,.3]],rate:2.2e-4},
 micro:{states:[['low',.2,.35],['half',.5,.4],['high',.75,.25]],rate:1e-4}
};
const SHORES     ={
 kinds:KINDS,tides:TIDES,
 order:['wall','bluffs','atoll','town','marsh','cove'],
 step:.5,                 // metres between the shore's rows
 standMax:1.3,            // depth past which a man is swimming, not wading
 hardDeep:2.1,            // depth past which nobody goes (the craft's water)
 /* Obstacles on the foreshore, in belts by the height of the tide they were built for (the Normandy pattern):
    hedgehogs nearest the top of the beach, stakes and ramps with a mine on the head in the middle, the gates furthest
    out at about the low-water mark. At low water they stand on the sand; at high water the outer belts are under it. */
 belts:[{at:.82,kind:'hedgehog',every:[8,11]},{at:.6,kind:'stake',every:[6,8]},{at:.35,kind:'ramp',every:[9,13]},{at:.12,kind:'gate',every:[10,14]}],
 mineOnObstacle:.35       // share of stakes and ramps with a mine on the head
};
S.shoreModel=SHORES;

/* ---- the stream ---------------------------------------------------------------------------------------------- */

/* Its own stream: building a coast must not move one draw of the battle's. */
function rngOf(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
const between=(r     ,a     )=>a[0]+(a[1]-a[0])*r();
const pick=(r     ,list     )=>list[Math.floor(r()*list.length)%list.length];
function wpick(r     ,pairs     ){let t=0;for(const p of pairs)t+=p[p.length-1];let x=r()*t;for(const p of pairs){x-=p[p.length-1];if(x<=0)return p;}return pairs[pairs.length-1];}
/* A wandering line: a few sines of their own lengths and phases. */
function wave(r     ,amp     ,lens     ){const parts=lens.map((l     )=>({a:amp*(.4+r()*.6)/lens.length*1.6,l:l*(.8+r()*.4),p:r()*Math.PI*2}));return (y     )=>parts.reduce((s     ,q     )=>s+q.a*CinderDMath.sin(y/q.l+q.p),0);}

/* Which coast: the one asked for, or one drawn from the operation's seed — weighted by the doctrine if it has a home
   ground (a storm landing is a Pacific thing; seaborne.js says). Only for a landing fought for itself: the campaign's
   beach is the campaign's, and the beach chosen as the ground for anything else is the first beach. */
function coastKey(set     ,seed     ){
 const want=set&&set.coast;
 if(!want||want==='classic'||set.scenario!=='landing'||set.campaign&&set.campaign.kind||set.campaignState)return null;
 if(KINDS[want])return want;
 const r=rngOf((seed^0x51f00e)>>>0);
 const D=S.landingDoctrines&&S.landingDoctrines[S.doctrineKey?S.doctrineKey(set,seed):set.landingDoctrine];
 const w=SHORES.order.map((k     )=>[k,(D&&D.coasts&&D.coasts[k])||1]);
 return wpick(r,w)[0];
}
S.coastKey=coastKey;

/* ---- the plan ---------------------------------------------------------------------------------------------- */

/* Everything about the coast that decides its size, drawn before the ground is laid out (the map is made at its size
   before the layout is built). */
function planCoast(kind     ,seed     ,sectors     ){
 const K=KINDS[kind],r=rngOf((seed^0xc0a57)>>>0);
 const SH=Math.round(between(r,K.sectorH)),H=SH*sectors;
 const sea=between(r,K.sea),fore=between(r,K.fore),back=between(r,K.back),hinter=between(r,K.hinter);
 const shape=pick(r,K.shape);
 /* How far the top of the beach wanders: a bay is deeper in the middle, a headland juts out at one end, a cove is a
    bay between two headlands. */
 const bayDepth=shape==='bay'?between(r,[8,18]):shape==='cove'?between(r,[16,26]):0;
 const head=shape==='headland'?(r()<.5?-1:1):0;
 const W=Math.round(sea+fore+back+hinter+bayDepth*.4);
 const tide=wpick(r,TIDES[K.tide].states);
 const rise=between(r,K.rise);
 const plan={kind,K,seed,sectors,SH,H,W,sea,fore,back,hinter,shape,bayDepth,head,
  tideName:tide[0],tideFrac:tide[1]+r()*.1,rise,fall:between(r,K.fall),
  rising:r()<.75,
  noise:wave(r,between(r,[1.5,3.5]),[19,7,41]),
  widthNoise:wave(r,between(r,[2,5]),[29,61]),
  coverNoise:wave(r,between(r,[.4,1.4]),[13,5]),
  bar:r()<K.bar,barAt:between(r,[.25,.55]),barH:between(r,[.35,.7]),barW:between(r,[4,7]),
  coverH:between(r,K.coverH),
  r};
 return plan;
}
/* The top of the beach along the coast: where it stands at a y. */
function topAt(p     ,y     ){
 const base=p.sea+p.fore+p.bayDepth*.4;
 let t=base+p.noise(y);
 const u=y/p.H;
 if(p.shape==='bay'||p.shape==='cove')t+=p.bayDepth*(CinderDMath.sin(Math.PI*u)-.4);
 if(p.head){const e=p.head<0?u:1-u;t-=Math.max(0,1-e/.18)**2*14;}
 if(p.shape==='cove'){const e=Math.min(u,1-u);t-=Math.max(0,1-e/.14)**2*22;}
 return t;
}
S.coastPlan=planCoast;

/* ---- the shore's rows ---------------------------------------------------------------------------------------- */

function makeShore(p     ){
 const step=SHORES.step,n=Math.ceil(p.H/step)+1;
 const A=()=>new Float32Array(n);
 const sh     ={kind:p.kind,rows:true,step,n,top:A(),slope:A(),lw:A(),fall:A(),floor:A(),barX:A(),barH:A(),barW:A(),runH:A(),
  reefX:A(),reefZ:A(),cover:A(),sand:A(),edge:A(),deep:A(),lineMax:0,level:0,standMax:SHORES.standMax,hardDeep:SHORES.hardDeep};
 const K=p.K;
 for(let i=0;i<n;i++){
  const y=i*step,top=topAt(p,y),fore=Math.max(10,p.fore+p.widthNoise(y));
  sh.top[i]=top;sh.lw[i]=top-fore;sh.slope[i]=p.rise/fore;
  sh.fall[i]=p.fall;sh.floor[i]=-(K.reef?7:5.5);
  /* The bar: a ridge of sand a third of the way out from low water, with its runnel behind it — the trough a man
     coming off a grounded craft steps into chest-deep (Omaha's runnels drowned men). */
  if(p.bar){sh.barX[i]=sh.lw[i]-p.sea*p.barAt;sh.barH[i]=p.barH;sh.barW[i]=p.barW;sh.runH[i]=p.barH*.55;}
  else{sh.barX[i]=0;sh.barH[i]=0;sh.barW[i]=1;sh.runH[i]=0;}
  /* A reef: a flat of coral from the toe of the beach out to its edge, a little under low water. */
  if(K.reef){sh.reefX[i]=Math.max(4,sh.lw[i]-p.sea*.85);sh.reefZ[i]=-p.rise-.55;}
  else{sh.reefX[i]=1e6;sh.reefZ[i]=-99;}
  sh.cover[i]=top+p.back+p.coverNoise(y);
  sh.sand[i]=sh.cover[i]+(K.cover==='shingle'?-.5:.6);
  sh.lineMax=Math.max(sh.lineMax,top+.5);
 }
 /* The water at H-hour: a share of the way up from low water, which is the beach's rise below its top. */
 sh.level=-p.rise+p.tideFrac*p.rise*(K.reef?1.15:.95);
 sh.tide={name:p.tideName,rate:TIDES[K.tide].rate*(p.rising?1:-.6),start:sh.level,low:-p.rise,high:-p.rise*.05};
 return sh;
}
/* Where the water stands now: the edge and the deep line of every row, from the level. A bar can stand out of the
   water as a strip of sand with the runnel full behind it; the edge is the landward-most wet ground. */
function waterline(sim     ){
 const sh=sim.shore;if(!sh||!sh.rows)return;
 for(let i=0;i<sh.n;i++){
  const y=i*sh.step,top=sh.top[i];
  let x=top,edge=null,deep=null;
  for(;x>-60;x-=.25){
   const d=sh.level-P.shoreProfile.call(sim,x,y);
   if(edge===null&&d>0)edge=x;
   if(d>sh.hardDeep){deep=x;break;}
  }
  sh.edge[i]=edge===null?top:edge;
  sh.deep[i]=deep===null?-60:deep;
 }
}
S.shoreWaterline=waterline;

/* ---- building -------------------------------------------------------------------------------------------- */

/* A wall that follows a line along the coast, in short straight pieces (a wall here is a row of boxes), with gaps. */
function wallAlong(a     ,xAt     ,y0     ,y1     ,gaps     ,opt     ,seg      ){
 seg=seg||5;
 const open=(y     )=>gaps.some((g     )=>Math.abs(y-g.y)<g.w/2);
 let y=y0;
 while(y<y1){
  if(open(y)){y+=.5;continue;}
  let e=Math.min(y1,y+seg);
  for(let t=y;t<e;t+=.5)if(open(t)){e=t;break;}
  if(e-y>.3){const x=xAt((y+e)/2),made=a.wall(x,y,x,e,opt);if(opt.climb)for(const o of made)o.climb=true;}
  y=e;
 }
}
/* Relief along a line: a ridge (h>0) or a cut (h<0), bumps every `step` metres. */
function ridgeAlong(sim     ,xAt     ,y0     ,y1     ,h     ,r     ,step     ,skip      ){
 for(let y=y0;y<=y1;y+=step){if(skip&&skip(y))continue;sim.relief.push({x:xAt(y),y,r,h});}
}
/* A house, as the first beach builds them: brick, windows on two faces, a door. */
function house(a     ,x     ,y     ,w     ,d     ,door     ,side     ,mat      ){
 const b=a.building(x,y,w,d),o={building:b.id,material:mat||'brick',hp:900};
 const x0=x-w/2,x1=x+w/2,y0=y-d/2,y1=y+d/2;
 a.wall(x0,y0,x1,y0,{...o,gaps:side==='n'?[[x+door,1.2]]:[]});a.wall(x0,y1,x1,y1,{...o,gaps:side==='s'?[[x+door,1.2]]:[]});
 a.window(x0,y0,x0,y1,{...o,gaps:side==='w'?[[y,1.2]]:[]});a.window(x1,y0,x1,y1,{...o,gaps:side==='e'?[[y,1.2]]:[]});
 if(w>7)a.wall(x,y0,x,y1,{...o,material:'wood',hp:120,h:2.6,gaps:[[y+(d>5?1:0),1.1]]});
 return b;
}
/* A pillbox with its slit on the sea and its door at the back (as the first beach's). */
function pillbox(a     ,x     ,y     ,size      ,mat      ){
 const s=(size||4.6)/2,b=a.building(x,y,s*2,s*2),o={building:b.id,material:mat||'concrete',t:.7,hp:mat==='wood'?1800:3600};
 b.roof=2.3;
 a.window(x-s,y-s,x-s,y+s,{...o,sill:1.05,head:1.4});
 a.wall(x-s,y-s,x+s,y-s,{...o,h:2.2});a.wall(x-s,y+s,x+s,y+s,{...o,h:2.2});
 a.wall(x+s,y-s,x+s,y+s,{...o,h:2.2,gaps:[[y,1.1]]});
 return{x,y,building:b.id};
}
/* An emplacement built to fire along the beach: seaward side closed, the slit facing up or down the coast. */
function flankBox(a     ,x     ,y     ,dir     ,mat     ){
 const b=a.building(x,y,4.2,4.2),o={building:b.id,material:mat||'concrete',t:.8,hp:mat==='wood'?2200:4200};
 b.roof=2.3;
 a.wall(x-2.1,y-2.1,x-2.1,y+2.1,{...o,h:2.2});
 a.wall(x+2.1,y-2.1,x+2.1,y+2.1,{...o,h:2.2,gaps:[[y,1.1]]});
 if(dir>0){a.window(x-2.1,y+2.1,x+2.1,y+2.1,{...o,sill:1.05,head:1.4});a.wall(x-2.1,y-2.1,x+2.1,y-2.1,{...o,h:2.2});}
 else{a.window(x-2.1,y-2.1,x+2.1,y-2.1,{...o,sill:1.05,head:1.4});a.wall(x-2.1,y+2.1,x+2.1,y+2.1,{...o,h:2.2});}
 return{x,y,building:b.id,dir};
}
/* A fighting position: a hole a man stands in to the chest, its spoil sandbagged round three sides as a parapet, open at
   the back. The hole is what keeps him alive under a bombardment (explosions.js): lying in the bottom of it he is below
   the ground round him, and the earth takes what the sandbags do not. */
let digSim     =null;
function pit(a     ,x     ,y     ){
 a.prop(x-1.3,y,.6,2.6,.95,'sand',700);a.prop(x,y-1.4,2.2,.6,.95,'sand',700);a.prop(x,y+1.4,2.2,.6,.95,'sand',700);
 /* Two men to a position, a hole each. */
 const pos=[{x:x+.2,y:y-.55},{x:x+.2,y:y+.55}];
 if(digSim)for(const q of pos)digSim.relief.push({x:q.x,y:q.y,r:1.15,h:-.95,micro:'pit'});
 return{x,y,pos};
}
/* A casemate for a gun: thick concrete, the embrasure on the sea, a door at the back. */
function casemate(a     ,x     ,y     ,face     ){
 const cm=a.building(x,y,9,7),co={building:cm.id,material:'concrete',t:1,hp:6000};
 cm.roof=3;
 a.wall(x-4.5,y-3.5,x+4.5,y-3.5,{...co,h:2.9});a.wall(x-4.5,y+3.5,x+4.5,y+3.5,{...co,h:2.9});
 a.wall(x-4.5,y-3.5,x-4.5,y+3.5,{...co,h:2.9,gaps:[[y,2.6]]});a.wall(x+4.5,y-3.5,x+4.5,y+3.5,{...co,h:2.9,gaps:[[y+1.5,1.2]]});
 const gun=a.prop(x-1,y,3.2,1.2,1.35,'steel',2600);gun.fixture='coastgun';gun.team=1;
 return{x,y,gun,crew:[{x:x-.5,y:y+1.9},{x:x+1.4,y:y-1.6}]};
}
/* A bunker of coconut logs and sand: a low mound, a slit, a crawl-way at the back. */
function logBunker(sim     ,a     ,x     ,y     ){
 const b=a.building(x,y,4.4,4.4),o={building:b.id,material:'wood',t:.9,hp:2400};
 b.roof=1.9;
 a.window(x-2.2,y-2.2,x-2.2,y+2.2,{...o,sill:.9,head:1.25});
 a.wall(x-2.2,y-2.2,x+2.2,y-2.2,{...o,h:1.7});a.wall(x-2.2,y+2.2,x+2.2,y+2.2,{...o,h:1.7});
 a.wall(x+2.2,y-2.2,x+2.2,y+2.2,{...o,h:1.7,gaps:[[y,1]]});
 sim.relief.push({x:x+1,y,r:5.5,h:.9});
 return{x,y,building:b.id};
}
/* A trench along a line: a cut a man stands in to the chest (country.js digs them the same way). */
function trenchAlong(sim     ,pts     ){
 for(let i=0;i<pts.length-1;i++){
  const a=pts[i],b=pts[i+1],len=Math.hypot(b.x-a.x,b.y-a.y);
  for(let s=0;s<=len;s+=2.1){const t=len?s/len:0;sim.relief.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,r:1.4,h:-.9,micro:'trench'});}
 }
}

/* ---- the coasts ---------------------------------------------------------------------------------------------- */

/* Exits: the ways off each stretch, spaced apart and kept off its ends (the ends are where the flanking fire is). The
   middle one is the main one, with the road. */
function exitsFor(p     ,k     ){
 const r=p.r,K=p.K,n=Math.round(between(r,K.exits)),y0=k*p.SH,out=[];
 const slots=n===2?[.3,.68]:[.2,.5,.8];
 for(let i=0;i<n;i++){
  const y=y0+p.SH*(slots[i]+(r()-.5)*.08);
  out.push({y,w:i===Math.floor(n/2)?between(r,[6,8]):between(r,[3.5,5]),main:i===Math.floor(n/2),sector:k});
 }
 return out;
}
/* Where the craft come in: spread over the stretch, the first few to the middle and either side of it, the later ones
   wherever there is room — not the ends. */
function craftLanesFor(p     ,k     ){
 const y0=k*p.SH,f=[.36,.5,.64,.22,.78,.43,.57,.29,.71,.15,.85];
 return f.map(v=>Math.round(y0+p.SH*v));
}

/* Every coast is built in four passes: the shore (the rows and the sea), the top of the beach (the cover and its
   ways through), the ground behind, and the defences. The kinds differ in the middle two. */
const BUILD     ={};

/* A SEA WALL AND DUNES. */
BUILD.wall=function(sim     ,a     ,p     ,G     ){
 const r=p.r;
 for(let k=0;k<p.sectors;k++){
  const ex=G.exits[k],y0=k*p.SH,y1=y0+p.SH;
  /* Dunes: hummocks behind the wall, grass on them. */
  for(let y=y0+6;y<y1-4;y+=9){
   sim.relief.push({x:G.cover(y)+8+r()*6,y:y+r()*5,r:6+r()*3.5,h:.9+r()*1});
   sim.relief.push({x:G.cover(y)+24+r()*8,y:y+5+r()*5,r:7+r()*4,h:.6+r()*1.2});
  }
  /* Behind the dunes: a lane along the coast, and a village at the main gap. */
  const main=ex.find((e     )=>e.main)||ex[0],vx=G.cover(main.y)+between(r,[78,96]);
  G.village(k,vx,main.y,between(r,[5,8]));
  for(const e of ex){const c=G.cover(e.y);sim.roads.push({points:[[c-1,e.y],[c+30,e.y+(r()-.5)*6],[e.main?vx:c+60,e.main?main.y:e.y+(r()-.5)*12]],width:e.main?6:3.5});}
  sim.roads.push({points:[[G.cover(y0)+44,y0+2],[G.cover((y0+y1)/2)+46,(y0+y1)/2],[G.cover(y1)+44,y1-2]],width:4});
  /* Copses and hedges inland. */
  for(let i=0;i<3;i++)sim.zones.push({type:'grove',x:G.cover(y0+p.SH*(.15+i*.33))+between(r,[60,140]),y:y0+p.SH*(.15+i*.33)+(r()-.5)*20,r:between(r,[7,12])});
 }
};

/* SHINGLE AND BLUFFS. The shingle is a bank of stones at the top of the beach; behind it a strip of marsh and then the
   bluffs, cut by the draws. Every draw has its road, its houses, and its strongpoint. */
BUILD.bluffs=function(sim     ,a     ,p     ,G     ){
 const r=p.r,BH=between(r,p.K.bluff);
 /* The shingle bank: a ridge a man can lie behind and a tank cannot climb. */
 ridgeAlong(sim,(y     )=>G.cover(y)+2.2,2,p.H-2,p.coverH*.55,3.6,2.2);
 sim.zones.push(...Array.from({length:Math.ceil(p.H/14)},(_,i)=>({type:'shingle',x:G.cover(i*14+7)+1.5,y:i*14+7,r:7})));
 const toe=(y     )=>G.cover(y)+between(r,[22,30]);
 const toeX       =[];for(let y=0;y<=p.H;y+=8)toeX.push(toe(y));
 const toeAt     =(y     )=>toeX[Math.min(toeX.length-1,Math.round(y/8))];
 G.bluffToe=toeAt;G.bluffH=BH;
 const draws=G.exits.flat();
 const inDraw=(y     )=>draws.some((e     )=>Math.abs(y-e.y)<(e.main?14:10));
 /* The bluffs: rows of big rises from the toe up to the plateau, broken where the draws come down. */
 for(let y=-6;y<=p.H+6;y+=5){
  /* A draw is a valley through the whole bluff, narrowing as it climbs to the plateau. */
  const d=draws.reduce((m     ,e     )=>Math.min(m,Math.abs(y-e.y)-(e.main?3:0)),99);
  const cut=(w     )=>d<w?Math.max(.12,(d-3)/(w-3)):1;
  sim.relief.push({x:toeAt(y)+13,y,r:15,h:BH*.42*cut(17)});
  sim.relief.push({x:toeAt(y)+30,y,r:20,h:BH*.38*cut(15)});
  sim.relief.push({x:toeAt(y)+58,y,r:30,h:BH*.42*cut(12)});
 }
 /* A strip of marsh between the shingle and the bluffs. */
 for(let y=10;y<p.H-6;y+=26)if(!inDraw(y))sim.zones.push({type:'mud',x:G.cover(y)+12,y,r:8});
 for(let k=0;k<p.sectors;k++){
  const y0=k*p.SH,y1=y0+p.SH;
  for(const e of G.exits[k]){
   const c=G.cover(e.y);
   /* The road up the draw, and a few houses in it. */
   sim.roads.push({points:[[c-1,e.y],[toeAt(e.y),e.y],[toeAt(e.y)+40,e.y+(r()-.5)*8],[toeAt(e.y)+90,e.y+(r()-.5)*14]],width:e.main?5:3.5});
   if(e.main||r()<.6)house(a,toeAt(e.y)+6,e.y+(r()<.5?-9:9),7,6,0,'e','stone');
   /* A low sea wall along the shingle at the draw mouth. */
   a.wall(c+4.5,e.y-14,c+4.5,e.y-e.w/2-1,{material:'stone',h:1.1,hp:900});a.wall(c+4.5,e.y+e.w/2+1,c+4.5,e.y+14,{material:'stone',h:1.1,hp:900});
  }
  const main=G.exits[k].find((e     )=>e.main)||G.exits[k][0];
  G.village(k,toeAt(main.y)+between(r,[95,115]),main.y+(r()-.5)*16,between(r,[5,8]));
  /* Hedged fields on the plateau. */
  for(let i=0;i<4;i++){const y=y0+p.SH*(.12+i*.25),x=toeAt(y)+between(r,[70,130]);a.wall(x,y-12,x,y+12,{material:'hedge',h:1.6,hp:160,gaps:[[y+(r()-.5)*10,3]]});}
  for(let i=0;i<3;i++)sim.zones.push({type:'grove',x:toeAt(y0+p.SH*(.2+i*.3))+between(r,[40,120]),y:y0+p.SH*(.2+i*.3)+(r()-.5)*20,r:between(r,[6,11])});
 }
};

/* A CORAL ATOLL. Flat: nothing on the island is more than a metre or two above the sea. The reef is in the shore's
   rows; here, the log wall, the pier out over the reef, the palms, the bunkers' ground and the airstrip. */
BUILD.atoll=function(sim     ,a     ,p     ,G     ){
 const r=p.r;
 for(let k=0;k<p.sectors;k++){
  const y0=k*p.SH,y1=y0+p.SH;
  /* Low ground: a metre of sand behind the wall, hummocked. */
  for(let y=y0+5;y<y1-4;y+=12)sim.relief.push({x:G.cover(y)+10+r()*20,y:y+r()*8,r:8+r()*5,h:.4+r()*.6});
  /* The airstrip: a long open strip inland, parallel to the beach — the island's reason for being fought over. */
  const sx=G.cover((y0+y1)/2)+between(r,[95,115]);
  sim.zones.push({type:'airstrip',x:sx,y:(y0+y1)/2,r:p.SH*.5,w:22,h:p.SH-10,rect:true});
  sim.roads.push({points:[[sx,y0+4],[sx,y1-4]],width:18});
  /* Palm groves between the wall and the strip, and a few huts. */
  for(let i=0;i<6;i++)sim.zones.push({type:'grove',x:G.cover(y0+p.SH*(.1+i*.16))+between(r,[22,70]),y:y0+p.SH*(.1+i*.16)+(r()-.5)*12,r:between(r,[9,15])});
  for(let i=0;i<3;i++){const y=y0+p.SH*(.2+i*.3)+(r()-.5)*10;house(a,G.cover(y)+between(r,[60,80]),y,6,5,0,'e','wood');}
  const main=G.exits[k].find((e     )=>e.main)||G.exits[k][0];
  for(const e of G.exits[k])sim.roads.push({points:[[G.cover(e.y)-1,e.y],[sx-10,e.y+(r()-.5)*8]],width:e.main?5:3});
  G.village(k,sx+between(r,[20,32]),main.y,between(r,[3,5]),'wood');
 }
 /* The long pier: out over the reef from the middle of the beach, timber on piles — a way out to the reef edge with
    something to get behind, which is what it was at Betio. */
 const py=p.H*(.42+r()*.16),pc=G.cover(py),reef=rowAt(sim.shore,sim.shore.reefX,py);
 for(let x=pc-2;x>reef+2;x-=4.5){a.prop(x,py-1.6,.4,.4,1.9,'wood',300);a.prop(x,py+1.6,.4,.4,1.9,'wood',300);a.prop(x-2.2,py,4.4,3.6,.25,'wood',600).z=1.7;}
 G.pier={x0:reef+2,x1:pc,y:py};
};

/* A HARBOUR TOWN. The promenade wall at the top of a steep pebble beach, the esplanade, the front, the streets walled
   across behind it, and a mole at one end with a gun on it. */
BUILD.town=function(sim     ,a     ,p     ,G     ){
 const r=p.r;
 sim.zones.push(...Array.from({length:Math.ceil(p.H/14)},(_,i)=>({type:'shingle',x:G.cover(i*14+7)-6,y:i*14+7,r:8})));
 for(let k=0;k<p.sectors;k++){
  const y0=k*p.SH,y1=y0+p.SH,ex=G.exits[k];
  /* The esplanade: twenty-odd metres of open lawn and road between the wall and the front. */
  const fx=G.cover((y0+y1)/2)+between(r,[24,30]);
  if(!G.frontX)G.frontX=[];G.frontX[k]=fx;
  G.frontAt=(y     )=>G.frontX[Math.min(G.frontX.length-1,Math.max(0,Math.floor(y/p.SH)))];
  {const pts=[];for(let y=y0+1;y<=y1-1;y+=10)pts.push([G.cover(y)+6.5,y]);pts.push([G.cover(y1-1)+6.5,y1-1]);sim.roads.push({points:pts,width:6});}
  /* The front: tall houses shoulder to shoulder, the streets between them the only ways in. */
  let y=y0+4;
  while(y<y1-6){
   const street=ex.find((e     )=>Math.abs(y+5-e.y)<e.w/2+5);
   if(street){y=street.y+street.w/2+4;continue;}
   const w=between(r,[8,12]),d=between(r,[9,13]);
   if(y+w>y1-3)break;
   house(a,fx+d/2,y+w/2,d,w,0,r()<.5?'w':'e',r()<.3?'stone':'brick');
   y+=w+between(r,[.6,1.6]);
  }
  /* Behind the front: the streets, each walled across at its far end with a gap for one man at a time (the defence's
     anti-tank walls); blocks of houses between them; a square. */
  for(const e of ex){
   sim.roads.push({points:[[G.cover(e.y)-1,e.y],[fx+60,e.y],[fx+110,e.y+(r()-.5)*10]],width:e.main?7:5});
   a.wall(fx+18,e.y-e.w/2-1,fx+18,e.y+e.w/2+1,{material:'concrete',h:2.4,t:1,hp:5000,gaps:[[e.y,1]]});
  }
  for(let i=0;i<5;i++){const yy=y0+p.SH*(.12+i*.19),xx=fx+between(r,[30,75]);if(ex.some((e     )=>Math.abs(yy-e.y)<9))continue;house(a,xx,yy,between(r,[8,11]),between(r,[7,10]),0,r()<.5?'n':'s');}
  const main=ex.find((e     )=>e.main)||ex[0];
  G.village(k,fx+between(r,[85,100]),main.y,between(r,[4,6]));
 }
 /* The mole at one end: a breakwater out into the sea with a gun position at its root. */
 const north=r()<.5,my=north?6:p.H-6,mc=G.cover(my);
 for(let x=mc-2;x>8;x-=6)a.prop(x-3,my,6.2,3.4,1.9,'concrete',8000);
 G.mole={x0:8,x1:mc,y:my,north};
};

/* DUNES AND FLOODED MEADOWS. The dunes, and behind them the water the defence let in: a channel the width of the
   meadows, crossed by causeways — the exits. */
BUILD.marsh=function(sim     ,a     ,p     ,G     ){
 const r=p.r;
 /* The dune ridge: the first cover, high enough to hide a man standing at its foot. */
 const crest=(y     )=>G.cover(y)+5;
 const ex=G.exits.flat();
 ridgeAlong(sim,crest,0,p.H,p.coverH*.5,6,3,(y     )=>ex.some((e     )=>Math.abs(y-e.y)<e.w/2+2));
 for(let y=4;y<p.H-4;y+=11)sim.relief.push({x:crest(y)+10+r()*8,y:y+r()*6,r:6+r()*3,h:.8+r()*1});
 /* A low concrete wall along the foot of the dunes, with the ways through it. */
 wallAlong(a,(y     )=>G.cover(y)+.4,4,p.H-4,ex.map((e     )=>({y:e.y,w:e.w+1})),{material:'concrete',h:1.05,t:.7,hp:2200,climb:true});
 /* The flood: a channel behind the dunes, the meadows under water, crossed by a causeway at each exit. */
 const fx=(y     )=>G.cover(y)+between(r,[46,52]);
 const fw=between(r,[26,34]);
 const pts=[];for(let y=-8;y<=p.H+8;y+=10)pts.push([fx(clamp(y,0,p.H)),y]);
 const bridges=ex.map((e     )=>({x:fx(e.y),y:e.y,angle:0,width:e.main?6:4.5,length:fw+10}));
 /* ...and here and there the water over the meadow is only waist-deep: men waded the floods, slowly, in the open. */
 const fords=[];for(let k=0;k<p.sectors;k++)if(r()<.7)fords.push({at:clamp((k+.15+r()*.7)/p.sectors,.05,.95),depth:.85,length:12});
 if(sim.addRiver)G.flood=sim.addRiver({points:pts,width:fw,depth:1.45,name:'the flooded meadows',bridges,fords,flow:{x:0,y:.05}});
 for(const e of ex){
  const c=G.cover(e.y);
  sim.roads.push({points:[[c-1,e.y],[fx(e.y)-fw/2-4,e.y],[fx(e.y)+fw/2+4,e.y],[fx(e.y)+fw/2+60,e.y+(r()-.5)*12]],width:e.main?6:4.5});
 }
 for(let k=0;k<p.sectors;k++){
  const main=G.exits[k].find((e     )=>e.main)||G.exits[k][0];
  G.village(k,fx(main.y)+fw/2+between(r,[55,75]),main.y+(r()-.5)*14,between(r,[4,7]),'stone');
  for(let i=0;i<3;i++)sim.zones.push({type:'grove',x:fx(main.y)+fw/2+between(r,[30,110]),y:k*p.SH+p.SH*(.2+i*.3),r:between(r,[6,10])});
 }
 G.floodX=fx;G.floodW=fw;
};

/* A ROCKY COVE. A short beach between headlands, boulders on it, and the heights rising almost at once behind it, with
   the gullies the only ways up that are not a climb. */
BUILD.cove=function(sim     ,a     ,p     ,G     ){
 const r=p.r,HH=between(r,p.K.heights);
 const ex=G.exits.flat();
 for(let y=-8;y<=p.H+8;y+=5){
  const d=ex.reduce((m     ,e     )=>Math.min(m,Math.abs(y-e.y)),99),cut=(w     )=>d<w?Math.max(.12,(d-3)/(w-3)):1;
  const c=G.cover(clamp(y,0,p.H));
  sim.relief.push({x:c+9,y,r:11,h:HH*.45*cut(14)},{x:c+22,y,r:16,h:HH*.4*cut(13)},{x:c+48,y,r:28,h:HH*.45*cut(10)});
 }
 /* The headlands at both ends: rock to the water. */
 for(const end of [0,p.H]){for(let i=0;i<5;i++)sim.relief.push({x:G.cover(end)-6+i*9,y:end+(end?-1:1)*(4+r()*6),r:12+r()*6,h:HH*.4+r()*3});}
 /* Boulders on the beach and at the foot of the cliffs: the cover there is. */
 for(let i=0;i<Math.round(p.H/7);i++){
  const y=4+r()*(p.H-8),t=rowAt(sim.shore,sim.shore.top,y),c=G.cover(y),x=t-r()*10+r()*(c-t+6);
  const o=a.prop(x,y,1.4+r()*1.2,1.2+r()*1.2,.9+r()*.8,'concrete',5000);o.fixture='boulder';
 }
 for(const e of ex){
  const c=G.cover(e.y);
  sim.roads.push({points:[[c-1,e.y],[c+30,e.y+(r()-.5)*6],[c+70,e.y+(r()-.5)*14]],width:e.main?4:2.5});
 }
 for(let k=0;k<p.sectors;k++){
  const main=G.exits[k].find((e     )=>e.main)||G.exits[k][0];
  G.village(k,G.cover(main.y)+between(r,[85,105]),main.y+(r()-.5)*14,between(r,[3,5]),'stone');
  for(let i=0;i<4;i++)sim.zones.push({type:'grove',x:G.cover(main.y)+between(r,[40,130]),y:k*p.SH+p.SH*(.12+i*.25),r:between(r,[6,10])});
 }
 G.heightsH=HH;
};

/* A village: houses on the road, a church and its tower if it is big enough, garden walls. */
function village(sim     ,a     ,p     ,x     ,y     ,houses     ,mat     ){
 const r=p.r,out     ={x,y,houses:[]};
 for(let i=0;i<houses;i++){
  const ang=i/houses*Math.PI*2+r()*.6,d=between(r,[14,26]);
  const hx=x+CinderDMath.cos(ang)*d,hy=y+CinderDMath.sin(ang)*d*1.3;
  if(hx>sim.map.w-8||hy<6||hy>sim.map.h-6)continue;
  house(a,hx,hy,between(r,[6.5,9]),between(r,[5.5,7]),0,pick(r,['n','s','e','w']),mat);
  out.houses.push({x:hx,y:hy});
 }
 if(houses>=5&&x+16<sim.map.w-6){
  const cx=x+4,cy=y+(r()<.5?-1:1)*4;
  const ch=a.building(cx,cy,14,8),cho={building:ch.id,material:'stone',hp:3000,t:.8};
  a.wall(cx-7,cy-4,cx+7,cy-4,{...cho,h:5});a.wall(cx-7,cy+4,cx+7,cy+4,{...cho,h:5});
  a.window(cx+7,cy-4,cx+7,cy+4,{...cho,sill:1.2,head:3.2});a.wall(cx-7,cy-4,cx-7,cy+4,{...cho,h:5,gaps:[[cy,1.6]]});
  const tw=a.prop(cx-9.2,cy,4.2,4.2,13,'stone',9000);tw.fixture='tower';
  out.tower={x:cx-9.2,y:cy};
 }
 return out;
}

/* ---- the foreshore ------------------------------------------------------------------------------------------ */

/* The obstacles, by the tide they were set for: a belt is a line along the coast at a share of the way down the beach,
   each obstacle at its spacing with a little scatter. At the main exit of each stretch a lane is left for the
   defence's own boats, which every landing's planners found and nobody's craft could use. */
function layForeshore(sim     ,a     ,p     ,G     ){
 const r=p.r,sh=sim.shore,out       =[];
 if(!(p.K.obstacles>0))return out;
 const belts=SHORES.belts.filter(()=>r()<p.K.obstacles+.25);
 for(const b of belts){
  let y=3+r()*4;
  while(y<p.H-3){
   const top=rowAt(sh,sh.top,y),lw=rowAt(sh,sh.lw,y),x=lw+(top-lw)*b.at+(r()-.5)*3;
   const kind=p.kind==='atoll'&&b.kind==='gate'?'tetra':b.kind;
   let o=null;
   if(kind==='hedgehog'){o=a.prop(x,y,1.1,1.1,1.25,'steel',3200);if(o)o.fixture='hedgehog';}
   else if(kind==='stake'){o=a.prop(x,y,.3,.3,1.8,'wood',160);if(o){o.fixture='stake';o.mined=r()<SHORES.mineOnObstacle;}}
   else if(kind==='ramp'){o=a.prop(x,y,3.6,.35,1.6,'wood',260);if(o){o.fixture='ramp';o.mined=r()<SHORES.mineOnObstacle;}}
   else if(kind==='gate'){o=a.prop(x,y,.6,3,2.4,'steel',4200);if(o)o.fixture='gate';}
   else if(kind==='tetra'){o=a.prop(x,y,1.4,1.4,1.2,'concrete',3000);if(o)o.fixture='tetra';}
   if(o){o.foreshore=b.at;out.push(o);}
   y+=between(r,b.every);
  }
 }
 return out;
}

/* ---- the defence ----------------------------------------------------------------------------------------------- */

/* The positions, read off the ground that was built: at every way off the beach a strongpoint — a box on the beach
   side of it, pits either side — because the ways off are what a landing has to take; at each end of the beach and at
   each boundary an emplacement firing along the sand; pits on the first rise behind the cover between the exits; a
   gun in a casemate where there is ground for it; and positions further back where the ground is high. */
/* Dry ground a position can go on: not in the sea, not in the flood, not inside a building. Searched for landward
   first, then along the coast, from where the plan wanted it. */
function dryAt(sim     ,x     ,y     ){
 if(sim.seaDepth(x,y)>0)return false;
 if(sim.waterDepth&&sim.waterDepth(x,y)>0)return false;
 for(const ch of sim.channels||[])for(const s of ch.segs){const dx=s.bx-s.ax,dy=s.by-s.ay,t=clamp(((x-s.ax)*dx+(y-s.ay)*dy)/(s.len*s.len),0,1);if(Math.hypot(x-(s.ax+dx*t),y-(s.ay+dy*t))<ch.width/2+4)return false;}
 for(const b of sim.buildings||[])if(Math.abs(x-b.x)<b.w/2+1.5&&Math.abs(y-b.y)<b.d/2+1.5)return false;
 return x>4&&y>3&&x<sim.map.w-6&&y<sim.map.h-3;
}
function dry(sim     ,x     ,y     ,away      ){
 if(dryAt(sim,x,y))return{x,y};
 for(let d=3;d<60;d+=3)for(const [dx,dy] of [[d*(away||1),0],[0,d],[0,-d],[-d*(away||1),0]])if(dryAt(sim,x+dx,y+dy))return{x:x+dx,y:y+dy};
 return{x,y};
}
function layDefences(sim     ,a     ,p     ,G     ){
 digSim=sim;
 const r=p.r,F     ={boxes:[],pits:[],flanks:[],depth:[],sites:[]};
 const pitD=(x     ,y     )=>{const q=dry(sim,x,y);return pit(a,q.x,q.y);};
 const coverMat=p.kind==='atoll'?'wood':'concrete';
 /* Measured from where the defended ground starts: the foot of the bluffs, the front of the town, the cover. */
 const start=(y     )=>G.bluffToe?G.bluffToe(y)-4:G.frontAt?G.frontAt(y)-2:G.cover(y);
 const behind=(y     ,d     )=>start(y)+d;
 for(let k=0;k<p.sectors;k++){
  const y0=k*p.SH,y1=y0+p.SH,ex=G.exits[k],tag=p.sectors>1?' ('+BEACH.sectorNames[p.sectors][k].toLowerCase()+')':'';
  /* The emplacements firing along the beach: at the north end of the stretch looking south, at the south end looking
     north (back to back with the next stretch's). On a cove's headlands they are up on the rock. */
  const fN=flankBox(a,G.cover(y0+3)+2.6,y0+3,1,coverMat),fS=flankBox(a,G.cover(y1-3)+2.6,y1-3,-1,coverMat);
  F.flanks.push(fN,fS);
  /* A strongpoint at each exit. */
  ex.forEach((e     ,i     )=>{
   const side=i%2?1:-1,bx=behind(e.y,7)+r()*3,by=e.y+side*(e.w/2+5+r()*3);
   const q=dry(sim,bx,by,-1);
   const box=p.kind==='atoll'?logBunker(sim,a,q.x,q.y):pillbox(a,q.x,q.y);
   F.boxes.push(box);
   const pits=[pitD(behind(e.y,14)+r()*4,e.y-side*(e.w/2+6+r()*4)),pitD(behind(e.y,22)+r()*5,e.y+side*(e.w/2+12+r()*6))];
   F.pits.push(...pits);
   F.sites.push({name:'the '+G.exitWord+tag+' at '+Math.round(e.y),k,exit:e,box,pits,weight:e.main?1.4:1.1,kind:'exit'});
  });
  /* Between the exits, pits on the first rise. */
  const gapsY=[y0+10,...ex.map((e     )=>e.y),y1-10].sort((a,b)=>a-b);
  for(let i=0;i<gapsY.length-1;i++){
   const ya=gapsY[i],yb=gapsY[i+1];if(yb-ya<30)continue;
   const my=(ya+yb)/2+(r()-.5)*8;
   const pits=[pitD(behind(my,16)+r()*6,my-6),pitD(behind(my,18)+r()*6,my+7)];
   F.pits.push(...pits);
   F.sites.push({name:'the '+(p.kind==='bluffs'?'bluff':p.kind==='cove'?'heights':p.kind==='town'?'front':'dunes')+tag+' at '+Math.round(my),k,pits,weight:1,kind:'line',flank:i===0?fN:i===gapsY.length-2?fS:null});
  }
  /* Further back on the high ground: positions in depth, a trench joining them. */
  const dy0=y0+p.SH*(.3+r()*.4);
  /* Behind a flood, the depth is the far bank, covering the causeways. */
  const dx0=G.floodX?G.floodX(dy0)+G.floodW/2+12:behind(dy0,G.bluffToe?40:p.kind==='cove'?34:42)+r()*10;
  const dq=dry(sim,dx0,dy0),dx=dq.x,dy=dq.y;
  const dp=[pitD(dx,dy-9),pitD(dx+4,dy+9)];
  trenchAlong(sim,[{x:dx-2,y:dy-16},{x:dx+1,y:dy},{x:dx+2,y:dy+16}]);
  F.depth.push({k,x:dx,y:dy,pits:dp});
 }
 /* The coastal gun: on a headland if the coast has one, or on the high ground at one end. */
 const end=p.head?(p.head<0?8:p.H-8):p.shape==='cove'?(r()<.5?10:p.H-10):(r()<.5?18:p.H-18);
 const gq=dry(sim,G.cover(end)+(p.kind==='bluffs'||p.kind==='cove'?34:p.kind==='atoll'?20:G.floodX?18:40),end,1);
 if(gq.x<sim.map.w-12&&dryAt(sim,gq.x,gq.y))F.casemate=casemate(a,gq.x,gq.y,null);
 return F;
}

/* ---- wire and mines (after the base setup: mines.js has its lists) ------------------------------------------------ */

P.layCoastObstacles=function(opt     ){
 const F=this.beachFeatures,G=this.coastGeo,p=this.coastPlanned;
 if(!F||!G||!p||!this.layWireBelt)return;
 opt=opt||{};
 const H=this.beachH,ex=F.exits.flat();
 /* The night's lane, if one was cleared: opposite the main exit of each stretch, from the deep water to the cover. */
 const lanes=opt.lane?F.lanes:[];
 for(const lane of lanes){
  const y=(lane.y0+lane.y1)/2;
  (this.lanes??=[]).push({x1:this.shoreDeep(y),y1:y,x2:this.beachCover(y)+3,y2:y,w:lane.y1-lane.y0-2,team:0,by:'the night party',time:0,night:true,marked:true});
 }
 /* Wire along the top of the beach, in pieces that follow it, with the ways off left open (their own gaps). */
 const segs=Math.max(4,Math.round(H/24));
 for(let i=0;i<segs;i++){
  const ya=5+i*(H-10)/segs,yb=5+(i+1)*(H-10)/segs,xa=this.beachCover(ya)+(G.wireAt||2.6),xb=this.beachCover(yb)+(G.wireAt||2.6);
  const b=this.layWireBelt(1,xa,ya,xb,yb,[]);
  b.gaps=[];
  const L=Math.hypot(xb-xa,yb-ya);
  for(const e of ex)if(e.y>ya-4&&e.y<yb+4)b.gaps.push([(e.y-ya)/(yb-ya)*L-e.w/2-1.5,(e.y-ya)/(yb-ya)*L+e.w/2+1.5]);
  for(const lane of lanes)if(lane.y1>ya&&lane.y0<yb)b.gaps.push([(lane.y0-ya)/(yb-ya)*L,(lane.y1-ya)/(yb-ya)*L]);
 }
 /* Mines: thickest where anybody would go — in front of each way off, and on the way up from it — with a few on the
    open sand above the high-water mark. */
 this.mines??=[];
 const r=rngOf(((this.operationSeed||1)^0x3e1ce)>>>0);
 const inLane=(f     )=>lanes.some((l     )=>f.y>l.y0-8&&f.y<l.y1+8&&f.x<this.beachCover(f.y)+6);
 const fields=[];
 for(const e of ex){
  const c=this.beachCover(e.y);
  fields.push({x:c-6,y:e.y,length:e.w+8,depth:5,count:e.main?9:7});
  fields.push({x:c+(G.bluffToe?G.bluffToe(e.y)-c+6:9),y:e.y+(r()-.5)*e.w,length:e.w+6,depth:5,count:6});
 }
 for(let i=0;i<Math.round(H/45);i++){const y=10+r()*(H-20),c=this.beachCover(y);fields.push({x:c-10-r()*8,y,length:10,depth:6,count:3});}
 for(const f of fields){
  if(inLane(f))continue;
  if(this.layMinefield)this.layMinefield(1,{x:f.x,y:f.y,angle:Math.PI/2,length:f.length,depth:f.depth,count:f.count,marked:false,mix:{AP:.85,APB:.15},surface:.08,label:'the beach'});
 }
 /* The obstacles in the lane are gone: blown by night. */
 for(const lane of lanes)for(const o of this.objects)if(o.hp>0&&o.foreshore!=null&&o.y>lane.y0&&o.y<lane.y1)o.hp=0;
 this.rebuildSpatial?.();
};
const baseLayBeach=P.layBeachObstacles;
P.layBeachObstacles=function(opt     ){
 if(this.coastGeo)return this.layCoastObstacles(opt);
 return baseLayBeach.apply(this,arguments);
};

/* ---- the defenders onto their positions ------------------------------------------------------------------------- */

/* As the first beach does it (landing.js deployBeachDefence), from the sites the coast was given: in each stretch the
   exits first, then the line between them, then the depth, then the village; every stretch a section in turn, so that
   a thin defence is thin everywhere. A section at an end of the beach mans the flanking emplacement with its gun. The
   man on each box's slit and the gun's crew stay where they are. Seaborne.js's defence doctrines can shape the order. */
P.deployCoastDefence=function(into     ){
 const F=this.beachFeatures,Lg=into||this.landing,n=F.sectors||1,G=this.coastGeo;
 const order=this.coastDefenceOrder?this.coastDefenceOrder():['exit','line','depth','village'];
 const slots       =[];
 for(let k=0;k<n;k++){
  const mine=[];
  for(const kind of order){
   if(kind==='exit'||kind==='line')for(const s of F.sites.filter((s     )=>s.k===k&&s.kind===kind).sort((a     ,b     )=>(b.weight||1)-(a.weight||1)))mine.push(s);
   else if(kind==='depth')for(const d of F.depth.filter((d     )=>d.k===k))mine.push({name:'the high ground'+(n>1?' ('+BEACH.sectorNames[n][k].toLowerCase()+')':''),k,pits:d.pits,kind:'depth',weight:1});
   else if(kind==='village'){const v=F.villages[k];mine.push({name:(F.villageName||'the village')+(n>1?' ('+BEACH.sectorNames[n][k].toLowerCase()+')':''),k,kind:'village',village:F.villageSpots[k],weight:1});}
  }
  slots.push(mine);
 }
 const pickSlot     =(i     )=>{const r=Math.floor(i/n),k=i%n;return slots[k][r]||slots[k][slots[k].length-1];};
 const squads=this.squads.filter((q     )=>q.team===1).map((q     )=>({q,men:this.units.filter((u     )=>u.squad===q.key&&u.alive&&!u.editorRemoved)})).filter((x     )=>x.men.length);
 /* The flanking emplacements go to the manned site nearest each end of each stretch — the exits or the line —
    so that no gun built to sweep the beach stands empty while the section meant for it is somewhere else. */
 const manned=new Set(squads.map((x     ,i     )=>pickSlot(i)));
 for(let k=0;k<n;k++){
  for(const f of [F.flanks[2*k],F.flanks[2*k+1]]){
   if(!f)continue;
   const s=slots[k].filter((s     )=>manned.has(s)&&(s.kind==='line'||s.kind==='exit')&&!s.flank).sort((a     ,b     )=>Math.abs(siteY(a)-f.y)-Math.abs(siteY(b)-f.y))[0];
   if(s)s.flank=f;
  }
 }
 Lg.posts=[];Lg.gunCrew=[];
 const rearm=(u     ,role     )=>{u.weapon=role;u.role=role;u.weaponId=null;this.ensureWeapon?.(u);if(this.initAmmunition)this.initAmmunition(u);};
 /* A section at an emplacement without a machine gun is given one from a section with two. */
 for(let i=0;i<squads.length;i++){
  if(!pickSlot(i).flank)continue;
  const need=squads[i];if(!need||need.men.some((u     )=>u.weapon==='MG'))continue;
  const give=squads.find((x     ,j     )=>j!==i&&x.men.filter((u     )=>u.weapon==='MG').length>=2);
  const rifle=need.men.find((u     )=>u.weapon==='RIFLE')||need.men.find((u     )=>u.weapon!=='MEDIC'&&u.weapon!=='AT');
  if(!give||!rifle)continue;
  rearm(rifle,'MG');rearm(give.men.filter((u     )=>u.weapon==='MG').pop(),'RIFLE');
 }
 const used=new Map(),gunTaken={v:false};
 squads.forEach((x     ,i     )=>{
  const c=pickSlot(i);
  const again=used.get(c)||0;used.set(c,again+1);
  const men=x.men.slice().sort((a     ,b     )=>((b.weapon==='MG')       )-((a.weapon==='MG')       )||((b.weapon==='MARKSMAN')       )-((a.weapon==='MARKSMAN')       )||a.id-b.id);
  const faceSea=(y     )=>({x:this.shoreLine(y)-10,y});
  const spots       =[];
  if(c.kind==='village'){for(const [vx,vy] of c.village)spots.push({x:vx,y:vy,face:F.villageFace[c.k]});}
  else{
   if(c.box&&!again)spots.push({x:c.box.x-1.4,y:c.box.y,static:true,face:faceSea(c.box.y)});
   for(const pt of c.pits||[])for(const q of pt.pos||[pt,{x:pt.x+1.2,y:pt.y+.9}])spots.push({x:q.x,y:q.y,face:faceSea(pt.y)});
   if(c.box)spots.push({x:c.box.x+.6+again*2,y:c.box.y+1.2,face:faceSea(c.box.y)});
  }
  if(c.flank&&!again)spots.unshift({x:c.flank.x,y:c.flank.y,static:true,flank:true,face:{x:c.flank.x,y:c.flank.y+c.flank.dir*40}});
  /* The gun's crew: from the section nearest it. */
  if(F.casemate&&!gunTaken.v&&c.kind!=='village'&&Math.abs(siteY(c)-F.casemate.y)<p_SH(this)*.6){
   gunTaken.v=true;
   for(const q of F.casemate.crew)spots.splice(1,0,{x:q.x,y:q.y,static:true,gun:true,face:faceSea(F.casemate.y)}       );
  }
  let cx=0,cy=0;
  men.forEach((u     ,j     )=>{
   const spot     =spots[j%spots.length];
   const off=j>=spots.length?1.3:0;
   const pt=this.standable({x:spot.x+off,y:spot.y+off});
   u.x=pt.x;u.y=pt.y;u.path=[];u.goal=null;u.posture='crouch';
   u.angle=CinderDMath.atan2(spot.face.y-pt.y,spot.face.x-pt.x);
   if(spot.static&&j<spots.length){u.manual=true;u.stanceOrder='auto';u.intent=spot.gun?'On the coastal gun':spot.flank?'In the flanking emplacement, on the length of the beach':'On the slit of the '+(G&&G.kind==='atoll'?'bunker':'pillbox');if(spot.gun)Lg.gunCrew.push(u.id);}
   cx+=pt.x;cy+=pt.y;
  });
  cx/=men.length;cy/=men.length;
  Lg.posts.push({id:'beach-'+i,key:x.q.key,x:cx,y:cy,face:faceSea(cy),radius:c.kind==='village'?16:c.kind==='depth'?14:11,weight:c.weight||1,name:c.name,sector:c.k,site:c.kind,
   positions:c.kind==='village'?null:spots.filter((s     )=>!s.gun&&!s.flank).map(s=>({x:s.x,y:s.y}))});
 });
 if(!Lg.gunCrew.length&&Lg.gun)Lg.gun.alive=false;
};
const siteY=(s     )=>s.exit?s.exit.y:s.village?s.village[0][1]:s.pits&&s.pits.length?s.pits.reduce((t     ,q     )=>t+q.y,0)/s.pits.length:0;
const p_SH=(sim     )=>sim.beachSectorH||BEACH.h;
const baseDeploy=P.deployBeachDefence;
P.deployBeachDefence=function(into     ){
 if(this.coastGeo)return this.deployCoastDefence(into);
 return baseDeploy.apply(this,arguments);
};

/* ---- putting it together ---------------------------------------------------------------------------------------- */

function buildCoast(sim     ,a     ,p     ){
 const K=p.K,n=p.sectors;
 const sh     =makeShore(p);
 sim.shore=S.shoreFns(sh);
 sim.beachSectors=n;sim.beachH=p.H;sim.beachSectorH=p.SH;
 sim.coastPlanned=p;
 waterline(sim);
 const coverAt=(y     )=>rowAt(sh,sh.cover,clamp(y,0,p.H));
 const G     ={kind:p.kind,cover:coverAt,exitWord:K.exitWord,exits:[],villages:[],villageSpots:[]};
 for(let k=0;k<n;k++)G.exits.push(exitsFor(p,k));
 sim.coastGeo=G;
 /* The sea, as water: a surface at the tide's level over the bottom, the surf on the shelf, and the sea going on past
    the edge of the map (water.js draws it; ambience.js hears it). Its level and its depth out there are worked out from the
    tide wherever this battle is: one shown from what another core or a file sends of it is sent them with the rest of the
    sea, and lets them go. */
 const lineAt=(y     )=>sim.shoreLine(clamp(y,0,p.H));
 (sim.waterBodies=sim.waterBodies||[]).push({id:'sea',kind:'sea',get level(){return sim.shore.level;},set level(_v        ){},surf:1,flow:null,name:'the sea',colours:K.water||null,
  bbox:{x0:0,y0:0,x1:sh.lineMax+2,y1:p.H},
  depthAt:(x     ,y     )=>x<sh.lineMax?sim.shore.level-sim.heightAt(x,y):-1,
  /* (Open water) its waves (waves.ts), as the first beach's (landing.js) */
  beyond:(x     ,y     )=>x<lineAt(y),fetchKm:250,hours:12,get openDepth(){return sh.hardDeep+4+sim.shore.level;},set openDepth(_v        ){},
  /* (Ship to shore) past its box the sea is as deep as the coast's own floor says, which runs on down seaward
     (landing.js shoreProfile); and the ground past the map's edge is that floor, for the drawing as for a ship */
  depthBeyond:(x     ,y     )=>Math.max(0,sim.shore.level-sim.heightAt(x,y)),
  /* (Surf) where its still water meets the shore: its waves come ashore across it (waves.ts surfTables) */
  shoreline:lineAt});
 sim.groundBeyond=(x     ,y     )=>x<lineAt(y)?Math.min(0,sim.heightAt(x,y)):0;
 G.village=(k     ,x     ,y     ,houses     ,mat     )=>{
  const v     =village(sim,a,p,clamp(x,20,sim.map.w-24),clamp(y,14,p.H-14),houses,mat);
  G.villages[k]=v;
  const spots=v.houses.map((h     )=>[h.x-4,h.y]).concat([[v.x,v.y],[v.x-8,v.y+6],[v.x-8,v.y-6]]);
  G.villageSpots[k]=spots.slice(0,9);
  if(v.tower&&!G.tower)G.tower=v.tower;
 };
 /* The top of the beach: what the cover is. A man climbs a sea wall or a wall of logs up to about his own height — a leg
    up from the man beside him, a rifle handed over — in a few seconds, exposed on top of it (operations.js, below); he
    does not climb a promenade wall twice that, which has its stairs and slipways. The exits are where the vehicles go. */
 const ex=G.exits.flat();
 if(K.cover==='wall'){
  wallAlong(a,(y     )=>coverAt(y)+.45,5,p.H-5,ex,{material:'concrete',h:p.coverH,t:.9,hp:2600,climb:p.coverH<=1.95});
 }else if(K.cover==='logs'){
  /* The coconut logs: chest-high, in sections with breaks where the island's tracks come down, and the exits. */
  const breaks=ex.concat(Array.from({length:Math.round(p.H/38)},(_,i)=>({y:20+i*38+p.r()*10,w:1.6}))       );
  wallAlong(a,(y     )=>coverAt(y)+.35,3,p.H-3,breaks,{material:'wood',h:p.coverH,t:.7,hp:1500,climb:true},4);
 }else if(K.cover==='promenade'){
  wallAlong(a,(y     )=>coverAt(y)+.6,2,p.H-2,ex,{material:'concrete',h:p.coverH,t:1.1,hp:4200},6);
 }
 G.wireAt=K.cover==='shingle'?3.2:K.cover==='dune'?2:K.cover==='heights'?4:2.6;
 BUILD[p.kind](sim,a,p,G);
 sim._climbList=sim.objects.filter((o     )=>o.climb);sim.climbables=sim._climbList.length;
 /* Every stretch has a village or a hamlet; a coast whose recipe did not put one somewhere gets one at its main exit. */
 for(let k=0;k<n;k++)if(!G.villages[k]){const m=G.exits[k].find((e     )=>e.main)||G.exits[k][0];G.village(k,coverAt(m.y)+90,m.y,4);}
 const fore=layForeshore(sim,a,p,G);
 const D     =layDefences(sim,a,p,G);
 /* What the landing reads (landing.js): the same names the first beach's features have. */
 const SH=p.SH;
 const mid=(k     )=>(G.exits[k].find((e     )=>e.main)||G.exits[k][0]).y;
 const exitObj=(k     )=>{const e=G.exits[k].find((e     )=>e.main)||G.exits[k][0];return{x:coverAt(e.y)+(G.bluffToe?G.bluffToe(e.y)-coverAt(e.y)+14:p.kind==='marsh'?G.floodX(e.y)-coverAt(e.y)+G.floodW/2+8:p.kind==='town'?30:36),y:e.y};};
 sim.beachFeatures={boxes:D.boxes,pits:D.pits,flanks:D.flanks,casemate:D.casemate||null,tower:G.tower||null,causeway:null,
  sites:D.sites,depth:D.depth,foreshore:fore,
  lane:null,draw:exitObj(0),sectors:n,
  lanes:Array.from({length:n},(_,k)=>({y0:mid(k)-11,y1:mid(k)+11})),
  draws:Array.from({length:n},(_,k)=>exitObj(k)),
  exits:G.exits,
  craftLanes:Array.from({length:n},(_,k)=>craftLanesFor(p,k)),
  openings:Array.from({length:n},(_,k)=>craftLanesFor(p,k).slice(0,8).sort((a,b)=>a-b)),
  dunes:{near:3,deep:G.bluffToe?60:p.kind==='cove'?55:p.kind==='town'?40:BEACH.dunesDeep,blind:G.bluffToe?[30,60]:[10,36],fire:G.bluffToe?110:120,relative:true},
  mids:Array.from({length:n},(_,k)=>mid(k)),
  villages:G.villages.map((v     )=>({x:v.x,y:v.y})),
  villageSpots:G.villageSpots,
  villageFace:Array.from({length:n},(_,k)=>({x:coverAt(mid(k))+20,y:mid(k)})),
  villageName:p.kind==='atoll'?'the airstrip':p.kind==='town'?'the square':p.kind==='bluffs'?'the plateau':p.kind==='cove'?'the heights':p.kind==='marsh'?'the hamlet':'the village',
  reserveFrom:[{x:sim.map.w-6,y:clamp(mid(0)-6,8,p.H-8)},{x:sim.map.w-6,y:clamp(mid(0)+6,8,p.H-8)}],
  reserveRoute:'the road from inland',
  inlandFrom:Array.from({length:n},(_,k)=>({x:sim.map.w-6,y:mid(k)-4})),
  backFrom:Array.from({length:n},(_,k)=>({x:sim.map.w-6,y:mid(k)+2})),
  aidY:mid(0),firstX:Math.round(rowAt(sh,sh.edge,mid(0))),registerX:Math.round(coverAt(mid(0))+(G.bluffToe?100:76)),
  coverName:K.coverName,exitWord:K.exitWord,coast:p.kind,coastLabel:K.label,tide:sh.tide.name,pier:G.pier||null,mole:G.mole||null};
 sim.beachFeatures.lane=sim.beachFeatures.lanes[0];
 /* The objectives: the top of the beach at the main exit, the exit itself, and the ground above it. */
 const sectors=[];
 const sname=(k     ,b     )=>n>1?b+' · '+BEACH.sectorNames[n][k]:b;
 for(let k=0;k<n;k++){
  const m=mid(k),e=exitObj(k),v     =G.villages[k];
  sectors.push({name:sname(k,K.names.wall),x:coverAt(m)+3,y:m,beachSector:k,beachRole:'wall'},
   {name:sname(k,K.names.exit),x:e.x,y:e.y,beachSector:k,beachRole:'exit'},
   {name:sname(k,K.names.inland),x:v.x,y:v.y,beachSector:k,beachRole:'inland'});
 }
 return{sectors,bases:[16,sim.map.w-6]};
}

/* The layout: the beach the game was built with, or a generated coast in its place. The map is made at the coast's
   size before anything is built on it, so the plan is drawn first, from the operation's seed. */
const baseApply=P.applyCompactLayout;
P.applyCompactLayout=function(layout     ){
 if(!layout||layout.key!=='beach')return baseApply.call(this,layout);
 const set=S.settings||{};
 const kind=coastKey(set,(this.operationSeed||this.seed||1)>>>0);
 if(!kind){this.coastGeo=null;this.coastPlanned=null;return baseApply.call(this,layout);}
 const sectors=S.landingSectors?S.landingSectors(set):1;
 const p=planCoast(kind,(this.operationSeed||this.seed||1)>>>0,sectors);
 this.coastPlanned=p;
 const coast=Object.create(layout,{w:{value:p.W},h:{value:p.H},label:{value:p.K.label},note:{value:p.K.note},
  build:{value:(sim     ,a     )=>buildCoast(sim,a,p)}});
 const res=baseApply.call(this,coast);
 /* Its own country — palms on a coral island, the Channel's woods, a hot summer behind a harbour town, the thaw on a
    rocky coast — unless a biome was chosen. Here, before the trees are grown (trees.js), so they grow its trees. */
 const B=globalThis.CinderBiomes,want=set.biome;
 if(B&&B[p.K.biome]&&(!want||want==='auto')){
  this.biome=B[p.K.biome];
  /* ...and its weather, drawn as biomes.js draws it, if it was drawn at all: it does not snow on a coral island. */
  if((!set.weather||set.weather==='seeded')&&this.biome.weather&&!this.biome.weather.includes(this.weather)){
   const o=this.biome.weather,seed=(this.operationSeed||this.seed||1)>>>0;
   this.weather=o[(Math.imul(seed^0x1b56c4e9,2654435761)>>>0)%o.length];
   const E=S.environmentOptions;
   if(E&&E.weather[this.weather]!==undefined&&E.timeOfDay[this.timeOfDay]!==undefined)this.visibility=S.nightLit&&S.nightLit()&&this.skyVisibility?this.skyVisibility():E.weather[this.weather]*E.timeOfDay[this.timeOfDay];
  }
 }
 return res;
};

/* The tide, while the battle goes on: the level moves at the coast's rate, and every half metre or so of the beach the
   edge and the deep line are worked out again (and the water redrawn). */
const baseStep=P.step;
P.step=function(dt     ){
 baseStep.call(this,dt);
 const sh=this.shore;
 if(!sh||!sh.rows||!sh.tide||this.result)return;
 const T=sh.tide;
 const want=clamp(T.start+T.rate*this.time,T.low,T.high);
 if(Math.abs(want-sh.level)>=.012){sh.level=want;waterline(this);this.tideVersion=(this.tideVersion||0)+1;}
 if(this.tick%15===0)this.stepDrowning();
};

/* Water a man is wading in slows him by its depth, on a generated coast (the first beach's surf is a flat half pace):
   knee-deep three quarters of his pace, waist-deep under half, chest-deep a fifth. In water past his chest he swims,
   and a man swimming in his kit is a man who may not come up (below). */
const baseMove=P.movementFactor;
if(baseMove)P.movementFactor=function(u     ){
 const f=baseMove.call(this,u);
 const sh=this.shore;
 if(!sh||!sh.rows||!u||u.vehicle||u.x>=sh.lineMax)return f;
 const d=this.seaDepth(u.x,u.y);
 if(d<=.05)return f;
 /* malfunctions.js has already slowed him to a flat .45 for being in the surf: that comes off, the depth goes on. */
 const g=this.shoreAt?this.shoreAt(u.x,u.y):null;
 const base=g==='surf'?f/.45:f;
 return base*(d<.3?.85:d<.6?.68:d<.95?.46:d<sh.standMax?.3:.2);
};
/* Going over a wall takes him a few seconds, standing up on top of it (operations.js lets him; this is how long). */
const CLIMB={pace:.28,near:.35};
if(baseMove)P.movementFactor=(f=>function(           u     ){
 const m=f.call(this,u);
 if(!(this.climbables>0)||!u||u.vehicle||!this.shore||Math.abs(u.x-this.beachCover(u.y))>4)return m;
 for(const o of this._climbList||[])if(o.hp>0&&Math.abs(u.x-o.x)<o.w/2+CLIMB.near&&Math.abs(u.y-o.y)<o.d/2+CLIMB.near){
  if((this.postureWant?this.postureWant(u):u.posture)==='prone')u.posture='crouch';
  return m*CLIMB.pace;
 }
 return m;
})(P.movementFactor);
/* Nobody lies down in water deeper than a hand: the first beach says so at a third of a metre (landing.js). */

/* The wounded and the water. A man down at the water's edge on a rising tide, or in the surf, with his face in it, is
   drowning, and drowns in a couple of minutes unless somebody gets him out — which is what happened to men at the
   water's edge at Omaha and Tarawa, and why the beach parties dragged the wounded up the sand ahead of the tide. A man
   swimming in his kit, past chest-deep, may go under: more likely the heavier his load, the more tired and the more
   hurt. Figures are judgment, not measurement. */
const DROWN={face:.32,swimRisk:.004,breath:[70,140]};
SHORES.drown=DROWN;
const EXTRA     ={MG:10,AT:10,SUPPLY:8,ANTIMAT:10};
const baseThink=P.thinkUnit;
P.thinkUnit=function(u     ){
 baseThink.call(this,u);
 const sh=this.shore;
 if(!sh||!sh.rows||!u||u.vehicle||u.dead||!u.alive||u.x>=sh.lineMax)return;
 const d=this.seaDepth(u.x,u.y);
 if(!u.incapacitated&&d>sh.standMax){
  u.posture='stand';u.roe='hold';u.swimming=true;u.intent='Swimming for it in his kit';
  /* Every third of a second or so he is thought for: the risk is per look. */
  const load=1+(EXTRA[u.weapon]||0)/25,hurt=u.vitals?1-(u.vitals.blood??1):0;
  if(this.random()<DROWN.swimRisk*load*(1+u.fatigue*2+hurt*6))this.drownMan(u,'went under in deep water in his kit');
 }else if(u.swimming)u.swimming=false;
};
/* A man down with his face in the water: he is not thought for any more (he is down), so the battle looks. */
P.stepDrowning=function(){
 const sh=this.shore;
 for(const u of this.units){
  if(u.dead||!u.incapacitated||u.vehicle||u.mounted||u.editorRemoved||u.x>=sh.lineMax)continue;
  const d=this.seaDepth(u.x,u.y);
  if(d>DROWN.face&&u.draggedBy==null){
   u.drowning??=this.time+DROWN.breath[0]+this.random()*(DROWN.breath[1]-DROWN.breath[0]);
   if(this.time>=u.drowning)this.drownMan(u,'drowned where he lay at the water\'s edge');
  }else if(u.drowning&&d<DROWN.face*.6)u.drowning=null;
 }
};
P.drownMan=function(u     ,how     ){
 if(u.dead)return;
 if(this.incapacitate)this.incapacitate(u,true,how||'drowned');
 else{u.hp=0;u.alive=false;u.dead=true;u.path=[];}
 u.cause='drowned';u.drowned=true;
 (this.landing??{}).drowned=((this.landing||{}).drowned||0)+1;
};

/* For the interface. */
P.coastReport=function(){
 const p=this.coastPlanned,sh=this.shore;if(!p||!sh||!sh.rows)return null;
 const ex=(this.beachFeatures&&this.beachFeatures.exits||[]).flat();
 return{kind:p.kind,label:p.K.label,like:p.K.like,tide:sh.tide.name,rising:sh.tide.rate>0,level:Math.round((sh.level-sh.tide.low)*100)/100,
  beach:Math.round(this.beachCover(this.beachH/2)-this.shoreLine(this.beachH/2)),exits:ex.length,exitWord:p.K.exitWord,
  coverName:p.K.coverName,bar:!!p.bar,reef:!!p.K.reef,length:this.beachH,width:this.map.w};
};
})();
