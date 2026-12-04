/* GENERATED from src/war-world.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The War 4.0 — the world.

   Every battle before this one was fought on a few hundred metres of ground that existed for the
   afternoon and was thrown away. The campaign joined them up into a chain of sectors, and behind the
   sectors were numbers: a store, a fleet of lorries, a railhead that was a word in a sentence.

   The War is the ground itself, at the size a war is fought over: some twenty-four kilometres by
   sixteen, with hills, forests, marsh and three rivers running across the line of the fighting; two
   cities at the ends with the railheads in them; towns and villages with names, joined by roads,
   tracks and a railway; bridges, which are what the whole war turns on; the places where things come
   out of the ground — scrap, stone, coal, oil, sulphur, timber, food — and the works that turn them into
   steel, concrete, fuel and explosive, and those into rounds, shells, wire and the supplies that keep a
   bunker standing. And on it two armies of small units — rifle sections, engineers, works parties,
   lorries, patrols, partisan cells — every one of which is doing something that matters.

   This file makes the ground and holds the state. What the ground produces and what it costs is
   war-economy.js; who is on it and how they move is war-forces.js; what each side decides is
   war-command.js; what happens when they meet is war-combat.js; fighting a meeting out man by man on the
   very ground it happened on is war-battle.js; and the screen is war-ui.js.

   The ground is made from the war's seed and is never saved: it is made again, identically, from the
   seed. What is saved is what has happened on it — who holds what, what has been built and broken, who
   is alive. Everything is in metres and minutes. Nothing here touches the battle simulation. */
(function(root){
'use strict';
const W=root.CinderWar=root.CinderWar||{};
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
W.clamp=clamp;
/* The world 7.20. A square of the war's ground raised for the battle is a WINDOW onto the world, not a map of its own:
   what is in it is laid from the world's own places (its ground from the world's lattice of heights, a house where the
   town has it, a tree where the wood has it), so two windows that overlap hold the same things in the same places, and
   a window can be moved. Off, a window is laid as it was, from its own corner (war-battle.js localeFor). */
W.worldModel=W.worldModel||{on:true};

/* ---- numbers ---------------------------------------------------------------------------------------- */

function rng(seed     ){let s=(seed>>>0)||0x9e3779b9;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
function hash2(x     ,y     ,s     ){let h=Math.imul(x|0,0x27d4eb2d)^Math.imul(y|0,0x165667b1)^Math.imul(s|0,0x9e3779b9);h^=h>>>15;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16;return(h>>>0)/4294967296;}
W.rng=rng;W.hash2=hash2;
/* Smooth value noise, summed over octaves: the shape of country. */
function noise(x     ,y     ,s     ){
 const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
 const a=hash2(xi,yi,s),b=hash2(xi+1,yi,s),c=hash2(xi,yi+1,s),d=hash2(xi+1,yi+1,s);
 return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;
}
function fbm(x     ,y     ,s     ,oct     ){let t=0,amp=1,norm=0,f=1;for(let i=0;i<oct;i++){t+=noise(x*f,y*f,s+i*101)*amp;norm+=amp;amp*=.5;f*=2.03;}return t/norm;}
W.fbm=fbm;

/* ---- what the ground is ------------------------------------------------------------------------------ */

const COVER={FIELD:0,FOREST:1,MARSH:2,TOWN:3,WATER:4,ROUGH:5,FARM:6};
W.COVER=COVER;
W.COVER_NAMES=['open fields','forest','marsh','built-up','water','rough ground','farmland'];

const SIZES     ={
 small:{w:16000,h:11000,towns:16,label:'A small front (16 × 11 km)'},
 standard:{w:24000,h:16000,towns:24,label:'A front (24 × 16 km)'},
 large:{w:32000,h:20000,towns:32,label:'A wide front (32 × 20 km)'}
};
W.SIZES=SIZES;

const SYL={
 a:['Ash','Bel','Brenn','Cal','Dun','Eld','Fen','Gar','Hal','Kess','Lor','Mar','Nor','Oak','Pell','Rav','Stav','Thorn',
    'Vel','Wyn','Yar','Zel','Ost','Kir','Mol','Tar','Bran','Grim','Holl','Lind','Sorn','Wex','Ard','Bry','Cor','Drav',
    'Ems','Fal','Glen','Hart','Iss','Jor','Kal','Lev','Mern','Nev','Orl','Pré','Quen','Ros','Sil','Tev','Ulm','Vor'],
 b:['by','ford','holm','wick','stead','burg','mere','ton','dal','ov','ingen','cross','gate','brück','heim','well',
    'moor','ley','haven','field','stok','ow','ice','ach','ern','ay','ham','ville','dorf','ec']
};
function placeName(r     ,taken     ){
 for(let i=0;i<40;i++){const n=SYL.a[Math.floor(r()*SYL.a.length)]+SYL.b[Math.floor(r()*SYL.b.length)];if(!taken.has(n)){taken.add(n);return n;}}
 const n=SYL.a[Math.floor(r()*SYL.a.length)]+SYL.b[Math.floor(r()*SYL.b.length)]+' '+(taken.size+1);taken.add(n);return n;
}

/* ---- making the ground ------------------------------------------------------------------------------ */

const CELL=100;            // metres a side: the grid the world is described on
const RCELL=200;           // ...and the coarser grid routes are found on
W.CELL=CELL;W.RCELL=RCELL;
/* (Switchbacks) the steepest grade each class of road is laid at (EST, mountain road practice: a main road some 6 %, a
   minor road 8 %, a farm or forest track 12 %), what each length of road wound into a step past the first adds for its
   bends, the face too steep to cut a road into (rise over run) and what crossing one costs, and a metre of climb's own */
W.roadGradeModel=W.roadGradeModel||{on:true,gm:{highway:.06,road:.08,track:.12},turn:.3,cliff:1,cliffX:4,climb:.18};

function makeMap(seed     ,sizeKey     ,at     ){
 const S=SIZES[sizeKey]||SIZES.standard;
 const r=rng(seed^0x5eed);
 const w=S.w,h=S.h,gw=Math.round(w/CELL),gh=Math.round(h/CELL);
 const height=new Float32Array(gw*gh),cover=new Uint8Array(gw*gh),road=new Uint8Array(gw*gh),river=new Uint8Array(gw*gh);
 const idx=(x     ,y     )=>y*gw+x;
 /* Height: broad country, a couple of ridges, finer folds. Metres above the lowest ground. */
 const hs=seed&0xffff;
 const ridgeA=r()*Math.PI,ridgeB=r()*Math.PI;
 /* (High ground) A world made round a placed battle (at: the sheet's point its middle is at) stands on the atlas's
    ground there, shaped by its water (landform.js), with the atlas's river and streams for its rivers; its heights are
    still metres above its lowest ground, which is `base` metres above the sea. Without a place, or with the landform
    off, the world is made as it always was. */
 const LF=at&&W.landform?W.landform(at,w,h):null,base=LF?LF.stats.lo:0;
 if(LF)for(let y=0;y<gh;y++)for(let x=0;x<gw;x++)height[idx(x,y)]=Math.max(0,LF.hAt(x*CELL+CELL/2,y*CELL+CELL/2)-base);
 else for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){
  const X=x*CELL/6500,Y=y*CELL/6500;
  let v=fbm(X,Y,hs,5);
  const rx=(x*CELL)/w-.5,ry=(y*CELL)/h-.5;
  const ra=Math.abs(CinderDMath.sin((rx*CinderDMath.cos(ridgeA)+ry*CinderDMath.sin(ridgeA))*7+fbm(X*2,Y*2,hs+9,2)*3));
  const rb=Math.abs(CinderDMath.sin((rx*CinderDMath.cos(ridgeB)+ry*CinderDMath.sin(ridgeB))*5+fbm(X*1.5,Y*1.5,hs+19,2)*3));
  v=v*.75+(1-ra)*.16+(1-rb)*.09;
  height[idx(x,y)]=Math.max(0,(v-.25)*170);
 }
 /* Rivers: from the northern edge to the southern, across the line the two armies face each other on,
    finding their way downhill, meandering. Three on a standard front. */
 const rivers     =[];
 if(LF){
  /* the atlas's waterways through the world: each run of one inside it (100 m and less beyond its edge) a river, every
     hundred-metre cell within half its width of its course water */
  for(const lr of LF.rivers){
   let run       =[];
   const flush     =()=>{
    if(run.length>1){
     const id=rivers.length;
     for(let k=0;k+1<run.length;k++){const a     =run[k],b     =run[k+1],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/25)),rr=Math.max(lr.width/2,CELL/2);
      for(let s=0;s<=n;s++){const px=a.x+(b.x-a.x)*s/n,py=a.y+(b.y-a.y)*s/n,R=Math.ceil(rr/CELL);
       for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){const cx=Math.floor(px/CELL)+dx,cy=Math.floor(py/CELL)+dy;if(cx<0||cy<0||cx>=gw||cy>=gh)continue;
        if(Math.hypot(cx*CELL+CELL/2-px,cy*CELL+CELL/2-py)<=rr)river[idx(cx,cy)]=1;}}}
     rivers.push({id,points:run,width:lr.width,name:lr.name||null,atlas:lr.atlas});
    }
    run=[];
   };
   for(const p of lr.pts){if(p.x>-100&&p.y>-100&&p.x<w+100&&p.y<h+100)run.push({x:+p.x.toFixed(1),y:+p.y.toFixed(1)});else flush();}
   flush();
  }
 }else{
 const nRivers=sizeKey==='small'?2:3;
 for(let k=0;k<nRivers;k++){
  let x=Math.round(gw*(.24+.52*(k+.5)/nRivers+(r()-.5)*.08)),y=0;
  const pts=[];let drift=0;
  const width=30+Math.round(r()*30);
  while(y<gh){
   pts.push({x:x*CELL+CELL/2,y:y*CELL+CELL/2});
   river[idx(x,y)]=1;
   /* Downhill if it can, a meander if it cannot, and never far from its line. */
   const home=Math.round(gw*(.24+.52*(k+.5)/nRivers));
   const options=[-1,0,1].map(dx=>{const nx=clamp(x+dx,1,gw-2);return{dx,h:height[idx(nx,Math.min(gh-1,y+1))]+Math.abs(nx-home)*.9+(dx===Math.sign(drift)?-1.2:0)+r()*3};});
   options.sort((a,b)=>a.h-b.h);
   const dx=options[0].dx;drift=drift*.7+dx;
   if(dx!==0){x=clamp(x+dx,1,gw-2);river[idx(x,y)]=1;pts.push({x:x*CELL+CELL/2,y:y*CELL+CELL/2});}
   y++;
  }
  /* The valley the river made. */
  for(const p of pts){
   const cx=Math.floor(p.x/CELL),cy=Math.floor(p.y/CELL);
   for(let dy=-6;dy<=6;dy++)for(let dx=-6;dx<=6;dx++){
    const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=gw||ny>=gh)continue;
    const d=Math.hypot(dx,dy);if(d>6)continue;
    const i=idx(nx,ny);height[i]=Math.min(height[i],height[i]*(.55+.45*d/6));
   }
  }
  rivers.push({id:k,points:pts,width,name:null});
 }
 }
 /* Cover: forest on the high and broken ground, marsh in the low wet places, fields elsewhere. (High ground) On the
    atlas's ground the country's own cover leans each square's way (a wood where the atlas has woods, fields where it
    has fields, bare rock and alpine turf where it has those), marsh lies within a few metres of its river's water, and
    ground steeper than 27 degrees, or the atlas's rock, is rough. */
 const LEAN     ={conifer:.22,mixed:.2,broadleaf:.18,meadow:-.05,fields:-.12,vineyard:-.1,steppe:-.15,polder:-.2,flats:-.2,dunes:-.1,
  town:-.1,pits:-.1,marsh:0,alpine:-.3,rock:-.5,glacier:-.6};
 for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){
  const i=idx(x,y);
  if(river[i]){cover[i]=COVER.WATER;continue;}
  const X=x*CELL/2600,Y=y*CELL/2600;
  if(LF){
   const px=x*CELL+CELL/2,py=y*CELL+CELL/2,cv=LF.coverAt(px,py),lean=LEAN[cv]||0;
   const f=fbm(X,Y,hs+333,4)+lean,wet=fbm(X*1.7,Y*1.7,hs+777,3);
   let low=Infinity;
   for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const nx=x+dx,ny=y+dy;if(nx>=0&&ny>=0&&nx<gw&&ny<gh&&river[idx(nx,ny)])low=Math.min(low,height[idx(nx,ny)]);}
   const sl=Math.hypot(LF.hAt(px+50,py)-LF.hAt(px-50,py),LF.hAt(px,py+50)-LF.hAt(px,py-50))/100;
   if(low<Infinity&&wet>.6&&height[i]-low<4)cover[i]=COVER.MARSH;
   else if(sl>.5||cv==='rock'||cv==='glacier'||(cv==='alpine'&&fbm(X*3,Y*3,hs+55,2)>.45))cover[i]=COVER.ROUGH;
   else if(f>.66)cover[i]=COVER.FOREST;
   else cover[i]=COVER.FIELD;
   continue;
  }
  const f=fbm(X,Y,hs+333,4)+height[i]/420;
  const wet=fbm(X*1.7,Y*1.7,hs+777,3);
  let nearRiver=false;
  for(let dy=-2;dy<=2&&!nearRiver;dy++)for(let dx=-2;dx<=2;dx++){const nx=x+dx,ny=y+dy;if(nx>=0&&ny>=0&&nx<gw&&ny<gh&&river[idx(nx,ny)]){nearRiver=true;break;}}
  if(nearRiver&&wet>.6&&height[i]<30)cover[i]=COVER.MARSH;
  else if(f>.66)cover[i]=COVER.FOREST;
  else if(height[i]>95&&fbm(X*3,Y*3,hs+55,2)>.55)cover[i]=COVER.ROUGH;
  else cover[i]=COVER.FIELD;
 }
 const hAt=LF?((px     ,py     )=>LF.hAt(px,py)-base):(px     ,py     )=>{
  const fx=clamp(px/CELL-.5,0,gw-1.001),fy=clamp(py/CELL-.5,0,gh-1.001),x0=Math.floor(fx),y0=Math.floor(fy),tx=fx-x0,ty=fy-y0;
  const a=height[idx(x0,y0)],b=height[idx(x0+1,y0)],c=height[idx(x0,y0+1)],d=height[idx(x0+1,y0+1)];
  return a+(b-a)*tx+(c-a)*ty+(a-b-c+d)*tx*ty;
 };
 const coverAt=(px     ,py     )=>{const x=clamp(Math.floor(px/CELL),0,gw-1),y=clamp(Math.floor(py/CELL),0,gh-1);return cover[idx(x,y)];};

 /* ---- settlements ---------------------------------------------------------------------------------- */
 const taken=new Set();
 const towns       =[];
 const land=(px     ,py     )=>{const c=coverAt(px,py);return c!==COVER.WATER&&c!==COVER.MARSH;};
 /* (High ground) a placed world's own places are the atlas's, where it puts them (landform.ts); the world's own fill
    the country between, the two cities kept clear of them */
 const atlasPlaces=LF?LF.places:[];
 /* The two cities, each at the back of its own side, with the railhead in it. */
 for(const team of [0,1]){
  let best     =null;
  for(let i=0;i<40;i++){
   const p={x:team?w-1600-r()*900:1600+r()*900,y:h*(.3+r()*.4)};
   if(!land(p.x,p.y))continue;
   const flat=Math.abs(hAt(p.x+200,p.y)-hAt(p.x-200,p.y))+Math.abs(hAt(p.x,p.y+200)-hAt(p.x,p.y-200));
   const clash=atlasPlaces.some((t     )=>Math.hypot(t.x-p.x,t.y-p.y)<2300);
   if(!best||(best.clash&&!clash)||(best.clash===clash&&flat<best.flat))best={...p,flat,clash};
  }
  towns.push({id:towns.length,name:placeName(r,taken),x:best.x,y:best.y,kind:'city',size:3,capital:team,radius:650});
 }
 /* the atlas's places as it has them: a city, a town (or a works, a port, a town of the Line or a pit's) as a town, a
    village it names as a village; a centre on the water moved to the nearest dry ground within 400 m */
 for(const p of atlasPlaces){
  let x=p.x,y=p.y;
  for(let d=50;!land(x,y)&&d<=400;d+=50){
   let found=false;
   for(let k=0;k<16&&!found;k++){const a=k*Math.PI/8,qx=p.x+d*Math.cos(a),qy=p.y+d*Math.sin(a);if(land(qx,qy)){x=qx;y=qy;found=true;}}
  }
  if(!land(x,y))continue;
  taken.add(p.name);
  const kind=p.kind==='city'?'city':p.kind==='village'?'village':'town',size=kind==='city'?3:kind==='town'?2:1;
  const t     ={id:towns.length,name:p.name,x,y,kind,size,radius:kind==='city'?650:kind==='town'?420:220,atlas:p.kind,pop:p.pop};
  if(p.kind==='works'){t.kind='works';t.radius=480;t.industrial=true;}
  towns.push(t);
 }
 /* Towns and villages, spaced out, liking flat ground near water. */
 const want=S.towns;
 for(let tries=0;towns.length<want&&tries<6000;tries++){
  const p={x:800+r()*(w-1600),y:600+r()*(h-1200)};
  if(!land(p.x,p.y))continue;
  const minD=towns.length<8?3200:2300;
  if(towns.some(t=>Math.hypot(t.x-p.x,t.y-p.y)<minD))continue;
  const flat=Math.abs(hAt(p.x+150,p.y)-hAt(p.x-150,p.y))+Math.abs(hAt(p.x,p.y+150)-hAt(p.x,p.y-150));
  if(flat>18&&r()<.8)continue;
  const big     =towns.length<8&&r()<.75;
  towns.push({id:towns.length,name:placeName(r,taken),x:p.x,y:p.y,kind:big?'town':'village',size:big?2:1,radius:big?420:220});
 }
 /* The middle of the map has the works town everybody wants: a steelworks and an arms factory that
    belong to whoever holds them. (A placed world has the atlas's works where the atlas has one, and no other.) */
 if(!LF){
  let best=null;
  for(const t of towns){if(t.kind==='city')continue;const off=Math.abs(t.x-w/2)/w;if(!best||off<best.off)best={t,off};}
  if(best){best.t.kind='works';best.t.size=2;best.t.radius=480;best.t.industrial=true;}
 }
 for(const t of towns){
  const cx=Math.floor(t.x/CELL),cy=Math.floor(t.y/CELL),R=Math.ceil(t.radius/CELL);
  for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){
   const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=gw||ny>=gh)continue;
   if(Math.hypot(dx,dy)*CELL>t.radius)continue;
   const i=idx(nx,ny);if(cover[i]!==COVER.WATER)cover[i]=COVER.TOWN;
  }
  /* Farmland round every village and town: where the food comes from. */
  const F=Math.ceil((t.radius+900)/CELL);
  for(let dy=-F;dy<=F;dy++)for(let dx=-F;dx<=F;dx++){
   const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=gw||ny>=gh)continue;
   const d=Math.hypot(dx,dy)*CELL;if(d<=t.radius||d>t.radius+900)continue;
   const i=idx(nx,ny);if(cover[i]===COVER.FIELD&&hash2(nx,ny,hs+4)<.7)cover[i]=COVER.FARM;
  }
 }

 /* ---- roads and the railway ------------------------------------------------------------------------- */
 /* Which towns are joined: each to the towns it can see without another town nearer to both (a
    relative neighbourhood graph), which is how roads grow between places. */
 const links=[];
 for(let i=0;i<towns.length;i++)for(let j=i+1;j<towns.length;j++){
  const a=towns[i],b=towns[j],d=Math.hypot(a.x-b.x,a.y-b.y);
  if(d>9000)continue;
  let ok=true;
  for(let k=0;k<towns.length&&ok;k++){if(k===i||k===j)continue;const c=towns[k];if(Math.max(Math.hypot(a.x-c.x,a.y-c.y),Math.hypot(b.x-c.x,b.y-c.y))<d)ok=false;}
  if(ok)links.push([i,j,d]);
 }
 const roads=[];
 /* (Switchbacks) a road is built no steeper than its class allows (gm, the steepest grade it is laid at): up a hillside
    steeper than that it winds, so a step of the world climbing dh over L metres costs the road it takes, dh / gm metres
    where that is the more, and for every length of road wound into that step past the first a share more (`turn`) for
    its bends. A face steeper than `cliff` (rise over run) it cannot be cut into but at `cliffX` the cost. The climb itself
    costs `climb` a metre (the fuel and the time up and down). The cost had been the cover's plus 0.18 a metre of climb,
    the same for a road straight up a hill as for one winding up it at its grade, so roads ran straight up the hills
    (`on` false: as then). The railway's is as it was. */
 const RGM=W.roadGradeModel;
 let gradeMax=.08;
 const routeCost=(i     ,j     ,rail     )=>{
  const c=cover[i];
  if(c===COVER.WATER)return rail?45:28;              // a crossing: a bridge, later
  let k=c===COVER.FOREST?2.6:c===COVER.MARSH?5:c===COVER.ROUGH?3.2:c===COVER.TOWN?.7:1;
  const dh=Math.abs(height[i]-height[j]);
  if(rail||!RGM.on)k+=dh*(rail?.9:.18);
  else{
   const L=CELL*((i%gw!==j%gw)&&(Math.floor(i/gw)!==Math.floor(j/gw))?Math.SQRT2:1),g=dh/L,f=Math.max(1,g/gradeMax);
   k*=f*(1+RGM.turn*(f-1))*(g>RGM.cliff?RGM.cliffX:1);
   k+=dh*RGM.climb;
  }
  if(road[i])k*=rail?1:.45;                           // join an existing road rather than parallel it
  return k;
 };
 const gridPath=(ax     ,ay     ,bx     ,by     ,rail     )=>{
  const sx=clamp(Math.floor(ax/CELL),0,gw-1),sy=clamp(Math.floor(ay/CELL),0,gh-1),tx=clamp(Math.floor(bx/CELL),0,gw-1),ty=clamp(Math.floor(by/CELL),0,gh-1);
  return astar(gw,gh,idx(sx,sy),idx(tx,ty),(i     ,j     )=>routeCost(j,i,rail),true);
 };
 for(const [i,j,d] of links){
  const a=towns[i],b=towns[j];
  const cls=(a.size+b.size>=4)?'highway':(a.size+b.size>=3)?'road':'track';
  gradeMax=RGM.gm[cls];
  const cells=gridPath(a.x,a.y,b.x,b.y,false);
  if(!cells)continue;
  for(const c of cells)road[c]=Math.max(road[c],cls==='highway'?3:cls==='road'?2:1);
  roads.push({id:roads.length,a:i,b:j,cls,cells,length:cells.length*CELL});
 }
 /* The railway: from each city towards the middle, as far as the nearest big town on its own half. */
 const rail=new Uint8Array(gw*gh);
 const rails=[];
 for(const team of [0,1]){
  const city=towns.find(t=>t.capital===team);
  const cand=towns.filter(t=>t!==city&&t.size>=2&&(team?t.x>w*.45:t.x<w*.55)).sort((p,q)=>Math.hypot(p.x-w/2,p.y-h/2)-Math.hypot(q.x-w/2,q.y-h/2));
  const end=cand[0];if(!end)continue;
  const cells=gridPath(city.x,city.y,end.x,end.y,true);
  if(!cells)continue;
  for(const c of cells)rail[c]=1;
  rails.push({id:rails.length,team,from:city.id,to:end.id,cells});
 }
 /* Bridges: wherever a road or the railway crosses a river. One bridge per crossing, however many
    cells of water it spans. */
 const bridges       =[];
 const markBridges=(cells     ,kind     ,ref     )=>{
  let run     =null;
  for(const c of cells){
   if(river[c]){if(!run){run={cells:[],kind,ref};}run.cells.push(c);}
   else if(run){addBridge(run);run=null;}
  }
  if(run)addBridge(run);
 };
 const addBridge=(run     )=>{
  const mid=run.cells[Math.floor(run.cells.length/2)];
  const x=(mid%gw)*CELL+CELL/2,y=Math.floor(mid/gw)*CELL+CELL/2;
  const near     =bridges.find(b=>Math.hypot(b.x-x,b.y-y)<CELL*1.5);
  if(near){near.refs.push(run.ref);if(run.kind==='rail')near.rail=true;return;}
  const rv     =rivers.find((rv     )=>rv.points.some((p     )=>Math.abs(p.x-x)<CELL*1.5&&Math.abs(p.y-y)<CELL*1.5));
  bridges.push({id:bridges.length,x,y,cells:run.cells.slice(),rail:run.kind==='rail',refs:[run.ref],river:rv?rv.id:null});
 };
 for(const rd of roads)markBridges(rd.cells,'road',rd.id);
 for(const rl of rails)markBridges(rl.cells,'rail','rail'+rl.team);
 /* A ford or two where the water is wide and shallow: men can wade, nothing on wheels. */
 const fords=[];
 for(const rv of rivers){
  if(rv.width>60)continue;   // (High ground) no ford over a great river (the war's own rivers are 30 to 60 m)
  for(let k=0;k<2;k++){
   const p=rv.points[Math.floor((k+.3+r()*.4)/2*rv.points.length)];if(!p)continue;
   if(bridges.some(b=>Math.hypot(b.x-p.x,b.y-p.y)<2500))continue;
   fords.push({id:fords.length,x:p.x,y:p.y,river:rv.id,cell:idx(Math.floor(p.x/CELL),Math.floor(p.y/CELL))});
  }
 }
 /* Names for the rivers: from the town nearest each. */
 for(const rv of rivers){
  if(rv.name)continue;   // (High ground) the atlas's river keeps its own name
  const mid=rv.points[Math.floor(rv.points.length/2)];
  const t=towns.slice().sort((p,q)=>Math.hypot(p.x-mid.x,p.y-mid.y)-Math.hypot(q.x-mid.x,q.y-mid.y))[0];
  rv.name='the '+(t?t.name.replace(/(by|ford|holm|wick|stead|burg|ton|dorf|ville|heim|well|gate|cross)$/,''):'Gran')+(r()<.5?'a':'el');
  rv.name=rv.name .charAt(0)==='t'?rv.name:rv.name;
 }

 /* ---- what comes out of the ground --------------------------------------------------------------- */
 const SITE_KINDS=W.SITE_KINDS;
 const sites       =[];
 const placeSite     =(kind     ,where     ,third     )=>{
  for(let tries=0;tries<400;tries++){
   const x0=third==null?.06:third===0?.05:third===1?.62:.36,x1=third==null?.94:third===0?.38:third===1?.95:.64;
   const p={x:w*(x0+r()*(x1-x0)),y:h*(.06+r()*.88)};
   if(!land(p.x,p.y)||coverAt(p.x,p.y)===COVER.TOWN)continue;
   if(where&&!where(p))continue;
   if(sites.some(s=>Math.hypot(s.x-p.x,s.y-p.y)<1300))continue;
   if(towns.some(t=>Math.hypot(t.x-p.x,t.y-p.y)<t.radius+250))continue;
   sites.push({id:sites.length,kind,x:p.x,y:p.y,rich:+(.7+r()*.7).toFixed(2),name:null});
   return true;
  }
  return false;
 };
 const nearTown     =(p     )=>towns.some(t=>Math.hypot(t.x-p.x,t.y-p.y)<2600);
 const high=(p     )=>hAt(p.x,p.y)>55;
 const forest=(p     )=>coverAt(p.x,p.y)===COVER.FOREST;
 const plan     =[['salvage',nearTown,4],['quarry',high,2],['coal',null,2],['oil',(p     )=>hAt(p.x,p.y)<60,1],['sulfur',high,1],['timber',forest,2],['farm',nearTown,2]];
 for(const [kind,where,each] of plan){
  for(const third of [0,1])for(let k     =0;k<each;k++)placeSite(kind,where,third);
  /* ...and richer ones in the middle, worth fighting over. */
  const mid=kind==='salvage'?3:kind==='farm'?1:1;
  for(let k=0;k<mid;k++)placeSite(kind,where,2);
 }
 for(const s of sites){const t=towns.slice().sort((p,q)=>Math.hypot(p.x-s.x,p.y-s.y)-Math.hypot(q.x-s.x,q.y-s.y))[0];s.name=(t?t.name+' ':'')+SITE_KINDS[s.kind].place;}

 /* ---- the regions: the pieces of ground that are held -------------------------------------------- */
 const seeds=towns.map(t=>({x:t.x,y:t.y,town:t.id}));
 const step=2600;
 for(let y=step/2;y<h;y+=step)for(let x=step/2;x<w;x+=step){
  const p={x:x+(r()-.5)*step*.6,y:y+(r()-.5)*step*.6};
  if(seeds.some(s=>Math.hypot(s.x-p.x,s.y-p.y)<step*.7))continue;
  seeds.push({x:p.x,y:p.y,town:null});
 }
 const regionOf=new Uint16Array(gw*gh);
 for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){
  const px=x*CELL+CELL/2,py=y*CELL+CELL/2;let best=0,bd=Infinity;
  for(let k=0;k<seeds.length;k++){const s=seeds[k];const d=(s.x-px)*(s.x-px)+(s.y-py)*(s.y-py)*(s.town!=null?.92:1);if(d<bd){bd=d;best=k;}}
  regionOf[idx(x,y)]=best;
 }
 const regions     =seeds.map((s,k)=>({id:k,x:0,y:0,cells:0,town:s.town,links:new Set(),name:null,value:1,river:false,roads:0}));
 for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){
  const i=idx(x,y),R=regions[regionOf[i]];R.x+=x*CELL+CELL/2;R.y+=y*CELL+CELL/2;R.cells++;
  if(river[i])R.river=true;if(road[i])R.roads++;
  if(x+1<gw&&regionOf[i+1]!==regionOf[i]){R.links.add(regionOf[i+1]);regions[regionOf[i+1]].links.add(regionOf[i]);}
  if(y+1<gh&&regionOf[i+gw]!==regionOf[i]){R.links.add(regionOf[i+gw]);regions[regionOf[i+gw]].links.add(regionOf[i]);}
 }
 for(const R of regions){
  R.x/=Math.max(1,R.cells);R.y/=Math.max(1,R.cells);R.links=[...R.links].sort((a     ,b     )=>a-b);
  const t=R.town!=null?towns[R.town]:null;
  R.name=t?t.name:(()=>{const n=towns.slice().sort((p,q)=>Math.hypot(p.x-R.x,p.y-R.y)-Math.hypot(q.x-R.x,q.y-R.y))[0];
   const dx=R.x-n.x,dy=R.y-n.y,dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'east of ':'west of '):(dy>0?'south of ':'north of ');return dir+n.name;})();
  R.value=1+(t?t.size*1.5:0)+R.roads/40+(R.river?.5:0);
 }
 for(const t of towns)t.region=regionOf[idx(clamp(Math.floor(t.x/CELL),0,gw-1),clamp(Math.floor(t.y/CELL),0,gh-1))];
 for(const s of sites)s.region=regionOf[idx(clamp(Math.floor(s.x/CELL),0,gw-1),clamp(Math.floor(s.y/CELL),0,gh-1))];
 for(const b of bridges)b.region=regionOf[idx(clamp(Math.floor(b.x/CELL),0,gw-1),clamp(Math.floor(b.y/CELL),0,gh-1))];

 const map     ={seed,size:sizeKey,w,h,gw,gh,cell:CELL,height,cover,road,rail,river,regionOf,towns,roads,rails,rivers,bridges,fords,sites,regions,
  hAt,coverAt,idx,
  regionAt:(px     ,py     )=>regionOf[idx(clamp(Math.floor(px/CELL),0,gw-1),clamp(Math.floor(py/CELL),0,gh-1))]};
 map.maxH=0;for(let i=0;i<height.length;i++)if(height[i]>map.maxH)map.maxH=height[i];
 /* (High ground) the place it was made round, its ground's own maker, and how high its lowest ground is */
 if(LF){map.at=LF.at;map.landform=LF;map.base=base;}
 /* The routing grid: a coarser copy of the ground, with which cells are road, water or bridge. */
 buildRouteGrid(map);
 return map;
}

/* ---- finding a way -------------------------------------------------------------------------------- */

/* A* over a grid, with a binary heap. `cost(from,to)` is the cost of stepping between neighbouring
   cells (Infinity is impassable). Eight neighbours when `diag`. Returns the list of cell indices,
   start first, or null. */
function astar(gw     ,gh     ,start     ,goal     ,cost     ,diag     ,limit      ){
 const n=gw*gh,g=new Float64Array(n).fill(Infinity),came=new Int32Array(n).fill(-1),closed=new Uint8Array(n);
 const heap       =[],hv       =[];
 const gx=goal%gw,gy=Math.floor(goal/gw);
 const hfn=(i     )=>{const x=i%gw,y=Math.floor(i/gw),dx=Math.abs(x-gx),dy=Math.abs(y-gy);return(dx+dy+(Math.SQRT2-2)*Math.min(dx,dy))*.45;};
 const push     =(i     ,f     )=>{heap.push(i);hv.push(f);let k=heap.length-1;while(k>0){const p=(k-1)>>1;if(hv[p]<=hv[k])break;[heap[p],heap[k]]=[heap[k],heap[p]];[hv[p],hv[k]]=[hv[k],hv[p]];k=p;}};
 const pop     =()=>{const top       =heap[0],last       =heap.pop(),lv       =hv.pop();if(heap.length){heap[0]=last;hv[0]=lv;let k=0;for(;;){const l=2*k+1,r=l+1;let m=k;if(l<heap.length&&hv[l]<hv[m])m=l;if(r<heap.length&&hv[r]<hv[m])m=r;if(m===k)break;[heap[m],heap[k]]=[heap[k],heap[m]];[hv[m],hv[k]]=[hv[k],hv[m]];k=m;}}return top;};
 g[start]=0;push(start,hfn(start));
 const D=diag?[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,Math.SQRT2],[1,-1,Math.SQRT2],[-1,1,Math.SQRT2],[-1,-1,Math.SQRT2]]:[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1]];
 let expanded=0;
 while(heap.length){
  const cur=pop();
  if(cur===goal)break;
  if(closed[cur])continue;closed[cur]=1;
  if(limit&&++expanded>limit)return null;
  const cx=cur%gw,cy=Math.floor(cur/gw);
  for(const [dx,dy,m] of D){
   const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=gw||ny>=gh)continue;
   const j=ny*gw+nx;if(closed[j])continue;
   const c=cost(cur,j);if(!(c<Infinity))continue;
   const ng=g[cur]+c*m;
   if(ng<g[j]){g[j]=ng;came[j]=cur;push(j,ng+hfn(j));}
  }
 }
 if(!(g[goal]<Infinity))return null;
 const out=[];for(let i=goal;i!==-1;i=came[i])out.push(i);
 return out.reverse();
}
W.astar=astar;

/* The routing grid is RCELL metres a side. Each cell: its cover (the most common in it), whether a road
   runs through it and of what class, whether water does, and the bridge if there is one. */
function buildRouteGrid(map     ){
 const k=RCELL/CELL,rw=Math.ceil(map.gw/k),rh=Math.ceil(map.gh/k);
 const cover=new Uint8Array(rw*rh),road=new Uint8Array(rw*rh),water=new Uint8Array(rw*rh),bridge=new Int16Array(rw*rh).fill(-1),
       ford=new Int16Array(rw*rh).fill(-1),slope=new Float32Array(rw*rh),rail=new Uint8Array(rw*rh);
 for(let ry=0;ry<rh;ry++)for(let rx=0;rx<rw;rx++){
  const counts=new Uint16Array(7);let hmin=Infinity,hmax=-Infinity;
  for(let dy=0;dy<k;dy++)for(let dx=0;dx<k;dx++){
   const x=rx*k+dx,y=ry*k+dy;if(x>=map.gw||y>=map.gh)continue;
   const i=map.idx(x,y);counts[map.cover[i]]++;
   if(map.road[i]>road[ry*rw+rx])road[ry*rw+rx]=map.road[i];
   if(map.river[i])water[ry*rw+rx]=1;
   if(map.rail[i])rail[ry*rw+rx]=1;
   hmin=Math.min(hmin,map.height[i]);hmax=Math.max(hmax,map.height[i]);
  }
  let best=0;for(let c=1;c<7;c++)if(c!==4&&counts[c]>counts[best])best=c;
  cover[ry*rw+rx]=best;slope[ry*rw+rx]=hmax-hmin;
 }
 for(const b of map.bridges){const i=Math.floor(b.y/RCELL)*rw+Math.floor(b.x/RCELL);bridge[i]=b.id;
  /* A bridge spans the water cells either side of its middle along the road. */
  for(const c of b.cells){const x=Math.floor((c%map.gw)/k),y=Math.floor(Math.floor(c/map.gw)/k);if(bridge[y*rw+x]<0)bridge[y*rw+x]=b.id;}}
 for(const f of map.fords){const i=Math.floor(f.y/RCELL)*rw+Math.floor(f.x/RCELL);ford[i]=f.id;}
 map.route={rw,rh,cover,road,water,bridge,ford,slope,rail};
}

/* What it costs, in minutes, to cross one routing cell — by how a thing moves. Water is crossed only
   on a standing bridge (or, on foot, at a ford). `danger` adds what a side has learned the ground costs. */
const MOVE     ={
 foot:   {road:[0,4.2,4.6,5],cover:[4,3,1.8,3.8,0,2.6,3.6]},       // km/h
 wheeled:{road:[0,16,30,40],cover:[9,2.5,1.5,12,0,4,8]},
 tracked:{road:[0,14,22,28],cover:[16,6,3,10,0,8,14]}
};
W.MOVE=MOVE;
W.cellMinutes=function(map     ,war     ,i     ,mode     ){
 const R=map.route,m=MOVE[mode]||MOVE.foot;
 if(R.water[i]){
  const b=R.bridge[i];
  if(b>=0){const st=war&&war.bridges[b];if(!st||st.hp>0)return RCELL/1000/(m.road[2]||4)*60*(mode==='foot'?1.1:1.3);}
  if(mode==='foot'&&R.ford[i]>=0)return RCELL/1000/1.2*60;
  return Infinity;
 }
 let kmh=R.road[i]?m.road[R.road[i]]:m.cover[R.cover[i]];
 if(R.road[i]&&war&&war.roadWear){const wear=war.roadWear[i]||0;kmh*=1-clamp(wear,0,.7);}
 if(!(kmh>0))return Infinity;
 const slow=1+R.slope[i]/(mode==='foot'?60:30);
 return RCELL/1000/kmh*60*slow;
};
/* A route between two points: a list of {x,y} waypoints in metres, and its length in minutes. */
W.route=function(war     ,from     ,to     ,mode     ,opts     ){
 const map=W.mapOf(war),R=map.route;
 const cell=(p     )=>clamp(Math.floor(p.y/RCELL),0,R.rh-1)*R.rw+clamp(Math.floor(p.x/RCELL),0,R.rw-1);
 const a=cell(from);let b=cell(to);
 /* A goal that cannot be stood on — the middle of a river, a marsh for a lorry — is the nearest place
    near it that can. */
 if(!(W.cellMinutes(map,war,b,mode)<Infinity)){
  const bx=b%R.rw,by=Math.floor(b/R.rw);let found=-1;
  for(let rad=1;rad<8&&found<0;rad++)for(let dy=-rad;dy<=rad&&found<0;dy++)for(let dx=-rad;dx<=rad;dx++){
   if(Math.max(Math.abs(dx),Math.abs(dy))!==rad)continue;
   const x=bx+dx,y=by+dy;if(x<0||y<0||x>=R.rw||y>=R.rh)continue;
   const i=y*R.rw+x;if(W.cellMinutes(map,war,i,mode)<Infinity){found=i;break;}
  }
  if(found<0)return null;
  b=found;to={x:(b%R.rw)*RCELL+RCELL/2,y:Math.floor(b/R.rw)*RCELL+RCELL/2};
 }
 const danger=opts&&opts.danger,team=opts&&opts.team;
 const key=mode+':'+a+':'+b+':'+(danger?team:'-')+':'+war.routeStamp;
 war._routes=war._routes||new Map();
 if(war._routes.has(key)){const c=war._routes.get(key);return c?{points:c.points.slice(),minutes:c.minutes}:null;}
 const cost=(i     ,j     )=>{
  const m=W.cellMinutes(map,war,j,mode);
  if(!(m<Infinity))return Infinity;
  if(danger&&war.memory&&war.memory[team]){const d=war.memory[team].danger[j]||0;return m*(1+d*danger);}
  return m;
 };
 let cells=astar(R.rw,R.rh,a,b,cost,true,R.rw*R.rh);
 let res=null;
 if(cells){
  const pts=[];let minutes=0;
  for(let k=1;k<cells.length;k++){const c=cells[k];minutes+=W.cellMinutes(map,war,c,mode)*(k>0&&((cells[k]-cells[k-1])%R.rw!==0&&Math.abs(cells[k]-cells[k-1])>R.rw)?Math.SQRT2:1);
   /* Keep corners and every few cells: a route is a line through the cells, not a staircase. */
   const prev=cells[k-1],next=cells[k+1];
   const turn=next!=null&&(c-prev)!==(next-c);
   if(turn||k%6===0||k===cells.length-1)pts.push({x:(c%R.rw)*RCELL+RCELL/2,y:Math.floor(c/R.rw)*RCELL+RCELL/2});}
  pts.push({x:to.x,y:to.y});
  res={points:pts,minutes,cells};
 }
 if(war._routes.size>4000)war._routes.clear();
 war._routes.set(key,res);
 return res?{points:res.points.slice(),minutes:res.minutes,cells:res.cells}:null;
};

/* Whether there is any way at all from one place to another, by how a thing moves: the routing grid split into
   the pieces that can be crossed without a bridge that is down, worked out once each time the roads change. */
W.reachable=function(war     ,from     ,to     ,mode     ){
 const map=W.mapOf(war),R=map.route;
 war._reach=war._reach||{};
 let C=war._reach[mode];
 if(!C||C.stamp!==war.routeStamp){
  const lab=new Int32Array(R.rw*R.rh).fill(-1);let n=0;
  const ok=(i     )=>W.cellMinutes(map,war,i,mode)<Infinity;
  const q=new Int32Array(R.rw*R.rh);
  for(let s=0;s<lab.length;s++){
   if(lab[s]>=0||!ok(s))continue;
   let h=0,t=0;q[t++]=s;lab[s]=n;
   while(h<t){const c=q[h++],cx=c%R.rw,cy=(c-cx)/R.rw;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const x=cx+dx,y=cy+dy;if(x<0||y<0||x>=R.rw||y>=R.rh)continue;const j=y*R.rw+x;if(lab[j]<0&&ok(j)){lab[j]=n;q[t++]=j;}}}
   n++;
  }
  C=war._reach[mode]={stamp:war.routeStamp,lab};
 }
 const labelNear=(p     )=>{const cx=clamp(Math.floor(p.x/RCELL),0,R.rw-1),cy=clamp(Math.floor(p.y/RCELL),0,R.rh-1);
  for(let r=0;r<4;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const x=cx+dx,y=cy+dy;if(x<0||y<0||x>=R.rw||y>=R.rh)continue;const l=C.lab[y*R.rw+x];if(l>=0)return l;}
  return -2;};
 const a=labelNear(from),b=labelNear(to);
 return a>=0&&a===b;
};

/* ---- the state ------------------------------------------------------------------------------------- */

const MAPS=new Map();
W.mapOf=function(war     ){
 /* (High ground) a war made round a place (war.at, the sheet's point) is a world of that place */
 const at=war.at&&war.at.x!=null&&war.at.y!=null?war.at:null;
 const key=war.seed+':'+war.size+(at?':'+(at.sheet||'vir')+':'+at.x+':'+at.y:'');
 let m=MAPS.get(key);
 if(!m){m=makeMap(war.seed,war.size,at);MAPS.set(key,m);if(MAPS.size>3)MAPS.delete(MAPS.keys().next().value);}
 return m;
};
W.makeMap=makeMap;

W.TEAMS=[{key:'blue',name:'Blue',color:'#3c7fa0'},{key:'red',name:'Red',color:'#b0483e'}];
/* The edition of a saved war this code writes; older ones are brought up to it when they are read. */
W.VERSION=2;
W.MIGRATIONS=[];

/* A new war. `opts`: seed, size ('small'|'standard'|'large'), scale ('light'|'standard'|'heavy'),
   player ('blue'|'none'), and delegation. */
W.newWar=function(opts     ){
 opts=opts||{};
 const seed=(opts.seed!=null?opts.seed:Math.floor(Math.random()*1e9))>>>0;
 const size=SIZES[opts.size]?opts.size:'standard';
 const war     ={
  version:2,seed,size,name:opts.name||null,
  time:6*60,                       // minutes since midnight of day 0: it starts at dawn
  speed:1,
  scale:opts.scale||'standard',
  player:opts.player==null?0:opts.player,     // the team the player commands, or null to watch
  delegate:{front:true,logistics:true,works:true,production:true,raids:true,...(opts.delegate||{})},
  nextId:1,
  people:{},                       // id -> a man
  units:[],structures:[],engagements:[],events:[],
  regions:[],towns:[],sites:[],bridges:[],facilities:[],
  roadWear:{},routeStamp:1,
  picture:[{contacts:{},structures:{}},{contacts:{},structures:{}}],
  memory:[null,null],
  doctrine:[null,null],
  stats:{produced:{},delivered:[0,0],convoysLost:[0,0],killed:[0,0],wounded:[0,0],sabotage:[0,0],built:[0,0],captured:[0,0],battles:0,tactical:0},
  result:null,
  weather:{kind:'CLEAR',until:0}
 };
 const map=W.mapOf(war);
 const r=rng(seed^0xa11);
 war.regions=map.regions.map((R     )=>({id:R.id,control:R.x<map.w*.4?1:R.x>map.w*.6?-1:0,owner:R.x<map.w*.4?0:R.x>map.w*.6?1:-1,contested:false,since:0}));
 war.towns=map.towns.map((t     )=>({id:t.id,owner:war.regions[t.region].owner,damage:0,population:t.size*(t.kind==='city'?3:1)}));
 war.sites=map.sites.map((s     )=>({id:s.id,site:true,resource:s.kind,x:Math.round(s.x),y:Math.round(s.y),owner:war.regions[s.region].owner,worked:0,stock:{},yielded:0}));
 war.bridges=map.bridges.map((b     )=>({id:b.id,hp:100,maxHp:100,owner:war.regions[b.region].owner,repair:0,blownBy:null}));
 war.memory=[W.newMemory(map),W.newMemory(map)];
 war.doctrine=[W.defaultDoctrine(0,opts),W.defaultDoctrine(1,opts)];
 if(W.setupEconomy)W.setupEconomy(war,r);
 if(W.setupForces)W.setupForces(war,r);
 if(W.updateTerritory)W.updateTerritory(war,true);
 W.news(war,null,'war','The war begins at dawn on day one. '+W.TEAMS[0].name+' holds the west, '+W.TEAMS[1].name+' the east; between them, '+map.rivers.length+' rivers and '+map.bridges.length+' bridges.');
 return war;
};

/* What a side remembers between its decisions: where the roads have cost it (danger, on the routing
   grid), what its attacks have cost against what they were up against, and how its convoys have fared. */
W.newMemory=function(map     ){
 return{danger:{},attacks:[],convoys:{sent:0,lost:0},sabotage:{tried:0,done:0},learned:[]};
};
/* How a side fights: the figures its command decides by. Each is a lever a different commander would
   set differently — and that the command adjusts as it learns (war-command.js), and that a future
   evolved commander will set for itself (BRAINS.md). */
W.defaultDoctrine=function(team     ,opts     ){
 return{
  attackRatio:2.6,          // own strength over the defence it believes is there, before it attacks
  holdRatio:1.1,            // garrison strength wanted over the threat it believes is opposite
  fortify:1,                // appetite for digging and building
  reserve:.25,              // share of the rifle strength kept back
  raidAppetite:1,           // how much it spends on raids behind the other side's line
  convoyEscortDanger:.6,    // learned danger on a route above which a convoy waits for an escort
  dangerAvoid:2.5,          // how far out of its way a convoy goes to avoid ground that has cost it
  stockDays:3,              // days of consumption the forward dumps are filled to
  recon:1                   // appetite for knowing before acting
 };
};

/* ---- the clock and the news ------------------------------------------------------------------------ */

W.day=(war     )=>Math.floor(war.time/1440)+1;
W.clock=(war     )=>{const m=Math.floor(war.time%1440);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');};
W.when=(war     )=>'Day '+W.day(war)+', '+W.clock(war);
/* Daylight, as a share: night is roughly 21:00 to 05:00 with a dusk and dawn either side. */
W.daylight=function(war     ){
 const m=war.time%1440;
 if(m<4*60||m>=22*60)return .15;
 if(m<6*60)return .15+.85*(m-4*60)/120;
 if(m>=20*60)return .15+.85*(22*60-m)/120;
 return 1;
};
W.isNight=(war     )=>W.daylight(war)<.5;
W.id=function(war     ,prefix     ){return(prefix||'')+(war.nextId++);};
/* Something worth knowing, for the feed. `team` is whose news it is (null: everybody's). */
W.news=function(war     ,team     ,kind     ,text     ,at     ){
 const e     ={t:war.time,team,kind,text};
 if(at)e.at={x:Math.round(at.x),y:Math.round(at.y)};
 war.events.unshift(e);
 if(war.events.length>400)war.events.length=400;
 return e;
};

/* ---- helpers on places ----------------------------------------------------------------------------- */

W.distance=(a     ,b     )=>Math.hypot(a.x-b.x,a.y-b.y);
W.regionAt=function(war     ,p     ){return W.mapOf(war).regionAt(p.x,p.y);};
W.ownerAt=function(war     ,p     ){const r=war.regions[W.regionAt(war,p)];return r?r.owner:-1;};
W.townName=(war     ,id     )=>W.mapOf(war).towns[id]?.name||'?';
/* The name a place is called by: the nearest town, and which way from it. */
W.placeName=function(war     ,p     ){
 const map=W.mapOf(war);
 let best=null,bd=Infinity;for(const t of map.towns){const d=Math.hypot(t.x-p.x,t.y-p.y);if(d<bd){bd=d;best=t;}}
 if(!best)return'the open country';
 if(bd<best.radius+150)return best.name;
 const dx=p.x-best.x,dy=p.y-best.y,a=CinderDMath.atan2(dy,dx);
 const dirs=['east','south-east','south','south-west','west','north-west','north','north-east'];
 const dir=dirs[(Math.round(a/(Math.PI/4))+8)%8];
 return (bd/1000).toFixed(1)+' km '+dir+' of '+best.name;
};

/* ---- saving --------------------------------------------------------------------------------------- */

/* The ground is made again from the seed; only what has happened is kept. */
W.serialize=function(war     ){
 const out     ={};
 for(const k in war){if(k.startsWith('_'))continue;out[k]=war[k];}
 return JSON.stringify(out);
};
W.deserialize=function(text     ){
 const war=JSON.parse(text);
 if(!war||!(war.version>=1&&war.version<=W.VERSION))throw new Error('Not a saved war this edition can read.');
 W.mapOf(war);
 /* An older war is brought up to this edition: its rounds counted by nature (war-arms.js), and whatever
    the later files add to it (war-home.js, war-air.js). */
 if(war.version<2&&W.migrateAmmo)W.migrateAmmo(war);
 for(const m of W.MIGRATIONS||[])m(war);
 return war;
};
/* A digest of the state, for checking that the same seed gives the same war. */
W.digest=function(war     ){
 let h=2166136261;const s=W.serialize(war);
 for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}
 return(h>>>0).toString(16);
};
})(typeof globalThis!=='undefined'?globalThis:this);
