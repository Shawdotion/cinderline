/* GENERATED from src/campaign-map.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Theatre 5.0 — the map of the theatre.

   The front was drawn as fourteen circles in six columns joined by straight lines: a diagram of a graph,
   which is what the theatre is in the code, and nothing like what a staff officer has on his wall. This is
   that wall. The same fourteen sectors, the same links, the same holdings and estimates — laid on ground:

     THE GROUND     made from the campaign's seed and never saved: hills shaded from a height field, a river
                    from the north edge to the south with the weir at the pump house and the bridge and the
                    ford at the water crossing, the main road from the railhead to the citadel and the tracks
                    between the sectors, the railway into the railhead, and in each sector what its notes say
                    is there — the sidings, the flooded fields, the birch wood, the burnt-out kilns, the
                    steppe, the quarry's terraces, the silos, the orchards in their rows, the hill, the
                    walled town. The season colours it: snow, mud, summer, the burning, the first frost.
     THE SECTORS    each a region of the ground round its place, with a border that follows the country
                    rather than a ruler; ours washed blue, theirs ochre; a sector out of supply hatched.
     THE LINE       where ours meets theirs, drawn as a front line is drawn — a heavy line with its teeth
                    towards the enemy.
     WHO IS THERE   ours as a unit symbol with its size and strength; theirs as the staff's estimate of each
                    garrison, its size by the usual dots and bars, a question mark where nobody knows, and a
                    dashed outline where the knowledge is old.
     WHAT IS COMING the objective, with the axis of the week's operation; their attack forming, and their
                    offensive, with the staff's figure on it; the works on the ground, ours and theirs; our
                    facilities behind the line.

   It is drawn from the campaign's own readouts and nothing else, as the rest of the console is: it shows
   their strength as the estimate it is. Presentation only. */
(function(){
'use strict';
const C=window.CinderCampaign;
if(!C||typeof document==='undefined')return;
const W=1000,H=640;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));

/* ---- numbers ------------------------------------------------------------------------------------------ */

function rng(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
function hash2(x     ,y     ,s     ){let h=Math.imul(x|0,0x27d4eb2d)^Math.imul(y|0,0x165667b1)^Math.imul(s|0,0x9e3779b9);h^=h>>>15;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16;return(h>>>0)/4294967296;}
function noise(x     ,y     ,s     ){
 const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
 const a=hash2(xi,yi,s),b=hash2(xi+1,yi,s),c=hash2(xi,yi+1,s),d=hash2(xi+1,yi+1,s);
 return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;
}
function fbm(x     ,y     ,s     ,o     ){let t=0,amp=1,n=0,f=1;for(let i=0;i<o;i++){t+=noise(x*f,y*f,s+i*101)*amp;n+=amp;amp*=.5;f*=2.03;}return t/n;}

/* ---- the seasons ----------------------------------------------------------------------------------------- */

const SEASON     ={
 deepwinter:{ground:[226,230,230],field:[[214,219,219],[232,235,235],[206,212,212]],forest:[70,92,84],town:[128,128,126],road:[146,140,130],water:[150,178,194],shade:.22,hatch:'#9aa7ad',label:'snow'},
 thaw:{ground:[205,196,172],field:[[188,170,134],[206,192,158],[172,160,128]],forest:[92,112,82],town:[148,138,126],road:[150,128,98],water:[128,156,166],shade:.26,label:'mud'},
 summer:{ground:[208,214,170],field:[[214,206,138],[188,204,140],[226,214,152]],forest:[82,118,74],town:[166,154,140],road:[176,160,128],water:[112,160,182],shade:.24,label:'summer'},
 burning:{ground:[200,190,160],field:[[186,166,120],[150,132,104],[204,184,132]],forest:[86,96,64],town:[124,112,104],road:[170,150,118],water:[112,148,160],shade:.26,label:'the burning'},
 earlywinter:{ground:[214,216,206],field:[[204,206,190],[214,214,198],[196,198,182]],forest:[84,104,88],town:[146,144,140],road:[166,156,138],water:[150,178,190],shade:.24,label:'first frost'}
};
const rgb=(a     ,k      )=>'rgb('+Math.round(a[0]*(k??1))+','+Math.round(a[1]*(k??1))+','+Math.round(a[2]*(k??1))+')';

/* ---- the ground --------------------------------------------------------------------------------------------- */

/* What each sector is on the ground, from its notes (campaign.js, campaign-theatre.js). */
const FEATURE     ={
 railhead:'rail',watercross:'crossing',millroad:'flooded',pumphouse:'weir',birchline:'wood',sawmill:'sawmill',
 orchards:'orchard',kilnworks:'burnt',cementworks:'works',quarry:'quarry',southsteppe:'steppe',signalhill:'hill',
 boneyard:'boneyard',citadel:'citadel'
};
/* The road the campaign was a chain along, before it was a map: the main road. */
const MAIN=['railhead','millroad','birchline','kilnworks','southsteppe','citadel'];

const GEO=new Map();
function geography(c     ){
 const t=C.theatreOf(c);
 const keys=Object.keys(t.nodes);
 const id=(c.seed>>>0)+':'+keys.join(',');
 if(GEO.has(id))return GEO.get(id);
 const r=rng((c.seed^0x6e0a11)>>>0),S=(c.seed>>>0)&0xffff;
 /* Where each place is: across by its depth, down the column in an order that keeps the links short. */
 const L=C.theatreModel.LAYOUT;
 const byDepth=new Map();
 for(const k of keys){const d=L[k]?L[k].depth:t.nodes[k].depth;if(!byDepth.has(d))byDepth.set(d,[]);byDepth.get(d).push(k);}
 const depths=[...byDepth.keys()].sort((a,b)=>a-b);
 const at     ={};
 for(const d of depths){
  const list=byDepth.get(d).sort();
  list.forEach((k     ,i     )=>{at[k]={x:90+d*(W-180)/Math.max(1,depths.length-1)+(r()-.5)*56,y:70+(H-140)*(list.length===1?.5:i/(list.length-1))+(r()-.5)*50};});
 }
 /* Pull each place towards the places it is joined to, a few times, keeping each column in its order. */
 for(let it=0;it<6;it++){
  for(const k of keys){
   const nb=C.sectorNeighbours(k).filter((n     )=>at[n]);
   if(!nb.length)continue;
   const my=nb.reduce((s     ,n     )=>s+at[n].y,0)/nb.length;
   at[k].y=clamp(at[k].y*.85+my*.15,60,H-60);
  }
  for(const d of depths){
   const list=byDepth.get(d).sort((a     ,b     )=>at[a].y-at[b].y);
   const gap=list.length>1?Math.min(190,(H-120)/(list.length-1)*.8):0;
   for(let i=1;i<list.length;i++)if(at[list[i]].y-at[list[i-1]].y<gap)at[list[i]].y=at[list[i-1]].y+gap;
   const over=at[list[list.length-1]].y-(H-55);if(over>0)for(const k of list)at[k].y-=over;
   const under=60-at[list[0]].y;if(under>0)for(const k of list)at[k].y+=under;
  }
 }
 const sites=keys.map(k=>({key:k,x:at[k].x,y:at[k].y}));
 /* The regions: Voronoi cells of the places, clipped to the map, their shared edges known. */
 const cells=sites.map((s,i)=>{
  let poly=[[0,0],[W,0],[W,H],[0,H]];
  sites.forEach((o,j)=>{if(j!==i)poly=clipHalf(poly,s,o);});
  return poly;
 });
 const edges       =[];
 cells.forEach((poly,i)=>{
  for(let a=0;a<poly.length;a++){
   const p=poly[a],q=poly[(a+1)%poly.length];
   const mid=[(p[0]+q[0])/2,(p[1]+q[1])/2];
   const di=Math.hypot(mid[0]-sites[i].x,mid[1]-sites[i].y);
   let j=-1;
   for(let k=0;k<sites.length;k++)if(k!==i&&Math.abs(Math.hypot(mid[0]-sites[k].x,mid[1]-sites[k].y)-di)<.01){j=k;break;}
   if(j>i)edges.push({a:i,b:j,p,q,line:wiggle(p,q,S)});
  }
 });
 const regions=cells.map((poly,i)=>({key:sites[i].key,poly,path:wigglePoly(poly,S)}));
 /* The height of the ground, a hill at signal hill and the quarry's hole, valleys along the river. */
 const GX=250,GY=160,height=new Float32Array(GX*GY);
 const hill=at.signalhill,quarry=at.quarry;
 const river=riverCourse(at,r);
 for(let gy=0;gy<GY;gy++)for(let gx=0;gx<GX;gx++){
  const x=gx*W/GX,y=gy*H/GY;
  let h=fbm(x/240,y/240,S,5)*.75+fbm(x/90,y/90,S+7,3)*.25;
  if(hill)h+=.55*Math.exp(-((x-hill.x)**2+(y-hill.y)**2)/(2*55*55));
  if(quarry)h-=.25*Math.exp(-((x-quarry.x)**2+(y-quarry.y)**2)/(2*30*30));
  const dr=distToLine(river.points,x,y);
  h-=.3*Math.exp(-(dr*dr)/(2*60*60));
  height[gy*GX+gx]=h;
 }
 /* The roads: the main road, and a track along every link. */
 const roads=[];
 for(const k of keys)for(const n of C.sectorNeighbours(k)){
  if(k>n||!at[n])continue;
  const main=MAIN.includes(k)&&MAIN.includes(n)&&Math.abs(MAIN.indexOf(k)-MAIN.indexOf(n))===1;
  const a=at[k],b=at[n],mx=(a.x+b.x)/2,my=(a.y+b.y)/2,len=Math.hypot(b.x-a.x,b.y-a.y)||1;
  const off=(hash2(Math.round(mx),Math.round(my),S)-.5)*len*.32;
  roads.push({a:k,b:n,main,pts:curve(a,{x:mx-(b.y-a.y)/len*off,y:my+(b.x-a.x)/len*off},b,14)});
 }
 /* The railway, in from the west edge to the railhead. */
 const rh=at.railhead||sites[0];
 const rail=curve({x:-10,y:rh.y+40},{x:rh.x*.45,y:rh.y+28},rh,14);
 const geo       ={id,at,sites,regions,edges,height,GX,GY,river,roads,rail,S,features:features(at,regions,r,S)}       ;
 GEO.set(id,geo);
 if(GEO.size>6)GEO.delete(GEO.keys().next().value);
 return geo;
}
/* Keep the part of a polygon nearer `s` than `o`. */
function clipHalf(poly     ,s     ,o     ){
 const mx=(s.x+o.x)/2,my=(s.y+o.y)/2,nx=o.x-s.x,ny=o.y-s.y;
 const side=(p     )=>(p[0]-mx)*nx+(p[1]-my)*ny;
 const out=[];
 for(let i=0;i<poly.length;i++){
  const p=poly[i],q=poly[(i+1)%poly.length],sp=side(p),sq=side(q);
  if(sp<=0)out.push(p);
  if(sp<=0!==sq<=0){const k=sp/(sp-sq);out.push([p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k]);}
 }
 return out;
}
/* A border that follows the country: subdivided, and each point moved by the same field of noise, so the two
   regions that share it agree on where it is. Points on the edge of the map stay on it. */
function warp(x     ,y     ,S     ){
 const onEdge=x<.5||y<.5||x>W-.5||y>H-.5;
 if(onEdge)return[x,y];
 const a=(fbm(x/70,y/70,S+31,3)-.5)*30,b=(fbm(x/70,y/70,S+57,3)-.5)*30;
 return[clamp(x+a,1,W-1),clamp(y+b,1,H-1)];
}
function wiggle(p     ,q     ,S     ){
 const n=Math.max(2,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/10)),pts=[];
 for(let i=0;i<=n;i++){const k=i/n;pts.push(warp(p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k,S));}
 return pts;
}
function wigglePoly(poly     ,S     ){
 const out=[];
 for(let i=0;i<poly.length;i++){const seg=wiggle(poly[i],poly[(i+1)%poly.length],S);seg.pop();out.push(...seg);}
 return out;
}
function curve(a     ,m     ,b     ,n     ){const pts=[];for(let i=0;i<=n;i++){const k=i/n,u=1-k;pts.push({x:u*u*a.x+2*u*k*m.x+k*k*b.x,y:u*u*a.y+2*u*k*m.y+k*k*b.y});}return pts;}
function distToLine(pts     ,x     ,y     ){
 let best=Infinity;
 for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy||1,k=clamp(((x-a.x)*dx+(y-a.y)*dy)/l,0,1);
  best=Math.min(best,Math.hypot(a.x+dx*k-x,a.y+dy*k-y));}
 return best;
}
/* The river: from the north edge to the south, past the weir at the pump house and the bridge at the water
   crossing, meandering. */
function riverCourse(at     ,r     ){
 const via=[at.pumphouse,at.watercross].filter(Boolean).sort((a,b)=>a.y-b.y);
 const x0=via.length?via[0].x+30:240;
 const ctrl=[{x:x0+(r()-.5)*60,y:-10},...via.map(p=>({x:p.x+18,y:p.y})),{x:(via.length?via[via.length-1].x:240)+20+(r()-.5)*70,y:H+10}];
 const pts=[];
 for(let i=0;i<ctrl.length-1;i++){
  const a=ctrl[i],b=ctrl[i+1];
  for(let k=0;k<12;k++){const f=k/12;const y=a.y+(b.y-a.y)*f;pts.push({x:a.x+(b.x-a.x)*f+Math.sin(y/23+i)*9+Math.sin(y/61)*14,y});}
 }
 pts.push(ctrl[ctrl.length-1]);
 return{points:pts,width:7};
}
/* What is on the ground in each region. */
function features(at     ,regions     ,r     ,S     ){
 const F     ={houses:[],woods:[],fields:[],ruins:[],marks:[],orchards:[],terraces:[],silos:[],sidings:[],flooded:[],belts:[]};
 const inside=(poly     ,x     ,y     )=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if(a[1]>y!==b[1]>y&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;};
 for(const reg of regions){
  const p=at[reg.key],kind=FEATURE[reg.key]||'fields',poly=reg.path;
  const near=(rad     ,n     ,fn     )=>{for(let i=0;i<n;i++){const a=r()*Math.PI*2,d=Math.sqrt(r())*rad,x=p.x+Math.cos(a)*d,y=p.y+Math.sin(a)*d;if(inside(poly,x,y))fn(x,y);}};
  /* Fields everywhere first, the background of the country, then what the place is. */
  const bx=Math.min(...poly.map((q     )=>q[0])),by=Math.min(...poly.map((q     )=>q[1])),ex=Math.max(...poly.map((q     )=>q[0])),ey=Math.max(...poly.map((q     )=>q[1]));
  const rot=(hash2(Math.round(p.x),Math.round(p.y),S)-.5)*.7;
  for(let y=by;y<ey;y+=26)for(let x=bx;x<ex;x+=34){
   const fx=x+(r()-.5)*8,fy=y+(r()-.5)*8;
   if(!inside(poly,fx,fy)||Math.hypot(fx-p.x,fy-p.y)<26)continue;
   const wood=fbm(fx/80,fy/80,S+90,3);
   if(kind==='wood'&&wood>.36||kind==='sawmill'&&wood>.45||wood>.66){for(let q=0;q<4;q++)F.woods.push({x:fx+(r()-.5)*22,y:fy+(r()-.5)*16,r:5+r()*5});}
   else F.fields.push({x:fx,y:fy,w:30+r()*10,h:22+r()*8,a:rot+(r()-.5)*.12,tone:Math.floor(r()*3)});
  }
  switch(kind){
   case'rail':near(42,28,(x     ,y     )=>F.houses.push({x,y,w:5+r()*6,h:4+r()*5,a:rot}));F.sidings.push({x:p.x,y:p.y,a:rot});break;
   case'crossing':near(30,12,(x     ,y     )=>F.houses.push({x,y,w:4+r()*4,h:4+r()*3,a:r()*1}));F.marks.push({x:p.x+18,y:p.y,kind:'bridge'});F.marks.push({x:p.x+18,y:p.y+26,kind:'ford'});break;
   case'flooded':for(let i=0;i<9;i++){const a=r()*Math.PI*2,d=24+r()*40;F.flooded.push({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,w:22+r()*18,h:12+r()*8,a:rot});}break;
   case'weir':near(22,6,(x     ,y     )=>F.houses.push({x,y,w:4+r()*3,h:4+r()*3,a:0}));F.marks.push({x:p.x+18,y:p.y,kind:'weir'});break;
   case'wood':near(62,150,(x     ,y     )=>F.woods.push({x,y,r:4+r()*5}));break;
   case'sawmill':near(55,90,(x     ,y     )=>F.woods.push({x,y,r:4+r()*5}));for(let i=0;i<6;i++)F.marks.push({x:p.x-12+i*5,y:p.y+(i%2)*6,kind:'timber'});break;
   case'orchard':for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++)F.orchards.push({x:p.x+i*9+j*2,y:p.y+j*9});break;
   case'burnt':near(40,22,(x     ,y     )=>F.ruins.push({x,y,w:5+r()*6,h:4+r()*5,a:rot}));F.marks.push({x:p.x,y:p.y-14,kind:'kiln'});break;
   case'works':near(36,14,(x     ,y     )=>F.houses.push({x,y,w:9+r()*10,h:6+r()*8,a:rot}));for(let i=0;i<3;i++)F.silos.push({x:p.x+20+i*7,y:p.y-16});break;
   case'quarry':for(let i=0;i<5;i++)F.terraces.push({x:p.x,y:p.y,r:12+i*7});break;
   case'steppe':for(let i=0;i<4;i++){const y=p.y-40+i*28;F.belts.push({x0:p.x-60,y0:y,x1:p.x+60,y1:y+(r()-.5)*10});}break;
   case'hill':F.marks.push({x:p.x,y:p.y,kind:'trig'});break;
   case'boneyard':near(30,16,(x     ,y     )=>F.marks.push({x,y,kind:'wreck'}));break;
   case'citadel':near(46,46,(x     ,y     )=>F.houses.push({x,y,w:5+r()*7,h:5+r()*6,a:rot}));F.marks.push({x:p.x,y:p.y,kind:'wall'});break;
   default:near(26,8,(x     ,y     )=>F.houses.push({x,y,w:4+r()*5,h:4+r()*4,a:rot}));
  }
 }
 return F;
}

/* ---- the base: the ground, drawn once for a seed and a season ------------------------------------------- */

const BASE=new Map();
function baseLayer(geo     ,seasonKey     ,k     ){
 const id=geo.id+':'+seasonKey+':'+k;
 if(BASE.has(id))return BASE.get(id);
 const P=SEASON[seasonKey]||SEASON.summer;
 const cv=document.createElement('canvas');cv.width=Math.round(W*k);cv.height=Math.round(H*k);
 const g     =cv.getContext('2d');
 g.scale(k,k);
 /* Hill shading from the height field. */
 const img=g.createImageData(geo.GX,geo.GY),D=img.data;
 for(let y=0;y<geo.GY;y++)for(let x=0;x<geo.GX;x++){
  const h=geo.height[y*geo.GX+x];
  const hx=geo.height[y*geo.GX+Math.min(geo.GX-1,x+1)]-geo.height[y*geo.GX+Math.max(0,x-1)];
  const hy=geo.height[Math.min(geo.GY-1,y+1)*geo.GX+x]-geo.height[Math.max(0,y-1)*geo.GX+x];
  const light=clamp(.92-(hx*1.8+hy*2.6)*4,.55,1.1)*(1+(h-.5)*.12);
  const i=(y*geo.GX+x)*4;
  D[i]=clamp(P.ground[0]*light,0,255);D[i+1]=clamp(P.ground[1]*light,0,255);D[i+2]=clamp(P.ground[2]*light,0,255);D[i+3]=255;
 }
 const tmp=document.createElement('canvas');tmp.width=geo.GX;tmp.height=geo.GY;tmp.getContext('2d') .putImageData(img,0,0);
 g.imageSmoothingEnabled=true;g.drawImage(tmp,0,0,W,H);
 const F=geo.features;
 /* Fields, in the patchwork of the season. */
 for(const f of F.fields){
  g.save();g.translate(f.x,f.y);g.rotate(f.a);
  g.fillStyle=rgb(P.field[f.tone]);g.globalAlpha=.55;g.fillRect(-f.w/2,-f.h/2,f.w-1.5,f.h-1.5);
  g.restore();
 }
 g.globalAlpha=1;
 for(const f of F.flooded){g.save();g.translate(f.x,f.y);g.rotate(f.a);g.fillStyle=rgb(P.water,1.04);g.globalAlpha=.6;g.fillRect(-f.w/2,-f.h/2,f.w,f.h);g.restore();}
 g.globalAlpha=1;
 /* Contours, faintly, where the ground rises. */
 g.strokeStyle='rgba(120,110,90,.14)';g.lineWidth=.7;
 for(const lvl of [.55,.65,.75,.85]){
  for(let y=0;y<geo.GY-1;y++)for(let x=0;x<geo.GX-1;x++){
   const a=geo.height[y*geo.GX+x],b=geo.height[y*geo.GX+x+1],c=geo.height[(y+1)*geo.GX+x];
   if((a-lvl)*(b-lvl)<0||(a-lvl)*(c-lvl)<0){g.fillStyle='rgba(120,110,90,.18)';g.fillRect(x*W/geo.GX,y*H/geo.GY,1.2,1.2);}
  }
 }
 /* The river. */
 const R=geo.river.points;
 g.lineCap='round';g.lineJoin='round';
 g.strokeStyle=rgb(P.water,.82);g.lineWidth=geo.river.width+3;line(g,R);
 g.strokeStyle=rgb(P.water);g.lineWidth=geo.river.width;line(g,R);
 /* Woods. */
 for(const w of F.woods){g.fillStyle='rgba(40,48,40,.18)';g.beginPath();g.arc(w.x+1.6,w.y+1.8,w.r,0,7);g.fill();}
 for(const w of F.woods){g.fillStyle=rgb(P.forest,.95);g.beginPath();g.arc(w.x,w.y,w.r,0,7);g.fill();}
 for(const w of F.woods){g.fillStyle=rgb(P.forest,1.22);g.globalAlpha=.55;g.beginPath();g.arc(w.x-w.r*.3,w.y-w.r*.3,w.r*.5,0,7);g.fill();}
 g.globalAlpha=1;
 for(const o of F.orchards){g.fillStyle=rgb(P.forest,1.05);g.beginPath();g.arc(o.x,o.y,2.6,0,7);g.fill();}
 for(const b of F.belts){g.strokeStyle=rgb(P.forest);g.lineWidth=4;g.globalAlpha=.8;g.beginPath();g.moveTo(b.x0,b.y0);g.lineTo(b.x1,b.y1);g.stroke();}
 g.globalAlpha=1;
 for(const t of F.terraces){g.strokeStyle='rgba(110,98,84,.55)';g.lineWidth=1.2;g.beginPath();g.ellipse(t.x,t.y,t.r,t.r*.7,.4,0,7);g.stroke();}
 /* Roads: tracks, then the main road over them with its casing. */
 for(const rd of geo.roads)if(!rd.main){g.strokeStyle=rgb(P.road,.9);g.lineWidth=1.6;g.setLineDash([5,3]);linePts(g,rd.pts);}
 g.setLineDash([]);
 for(const rd of geo.roads)if(rd.main){g.strokeStyle='rgba(70,62,52,.6)';g.lineWidth=4.6;linePts(g,rd.pts);g.strokeStyle=rgb(P.road,1.12);g.lineWidth=2.8;linePts(g,rd.pts);}
 /* The railway. */
 g.strokeStyle='#4b4b4b';g.lineWidth=2;linePts(g,geo.rail);
 g.strokeStyle='#f2f2ee';g.lineWidth=1;g.setLineDash([4,4]);linePts(g,geo.rail);g.setLineDash([]);
 for(const s of F.sidings){g.save();g.translate(s.x,s.y);g.rotate(s.a);g.strokeStyle='#5a5a58';g.lineWidth=1;for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(-34,i*4);g.lineTo(28,i*4);g.stroke();}g.restore();}
 /* Buildings, ruins, the rest. */
 for(const b of F.houses){g.save();g.translate(b.x,b.y);g.rotate(b.a);g.fillStyle=rgb(P.town);g.fillRect(-b.w/2,-b.h/2,b.w,b.h);g.strokeStyle='rgba(60,56,50,.5)';g.lineWidth=.6;g.strokeRect(-b.w/2,-b.h/2,b.w,b.h);g.restore();}
 for(const b of F.ruins){g.save();g.translate(b.x,b.y);g.rotate(b.a);g.strokeStyle='rgba(70,60,52,.8)';g.lineWidth=1;g.strokeRect(-b.w/2,-b.h/2,b.w,b.h);g.fillStyle='rgba(60,52,44,.25)';g.fillRect(-b.w/2,-b.h/2,b.w,b.h);g.restore();}
 for(const s of F.silos){g.fillStyle=rgb(P.town,.9);g.beginPath();g.arc(s.x,s.y,3.2,0,7);g.fill();g.strokeStyle='rgba(60,56,50,.6)';g.stroke();}
 for(const m of F.marks)mark(g,m,P);
 /* A wash of the season over all of it. */
 if(seasonKey==='deepwinter'||seasonKey==='earlywinter'){g.fillStyle='rgba(255,255,255,'+(seasonKey==='deepwinter'?.06:.03)+')';g.fillRect(0,0,W,H);}
 if(seasonKey==='burning'){
  const r2=rng(geo.S^0xb0b);
  for(let i=0;i<14;i++){const x=r2()*W,y=r2()*H;const gr=g.createRadialGradient(x,y,2,x,y,40+r2()*40);gr.addColorStop(0,'rgba(60,40,30,.22)');gr.addColorStop(1,'rgba(60,40,30,0)');g.fillStyle=gr;g.fillRect(x-80,y-80,160,160);}
 }
 BASE.set(id,cv);
 if(BASE.size>4)BASE.delete(BASE.keys().next().value);
 return cv;
}
function line(g     ,pts     ){g.beginPath();pts.forEach((p     ,i     )=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.stroke();}
function linePts(g     ,pts     ){g.beginPath();pts.forEach((p     ,i     )=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.stroke();}
function mark(g     ,m     ,P     ){
 g.save();g.translate(m.x,m.y);
 g.strokeStyle='#3c3a36';g.fillStyle='#3c3a36';g.lineWidth=1.2;
 switch(m.kind){
  case'bridge':g.fillStyle=rgb(P.road,1.1);g.fillRect(-9,-2.4,18,4.8);g.strokeRect(-9,-2.4,18,4.8);break;
  case'ford':g.setLineDash([2,2]);g.beginPath();g.moveTo(-9,0);g.lineTo(9,0);g.stroke();g.setLineDash([]);break;
  case'weir':g.beginPath();g.moveTo(-8,-3);g.lineTo(8,3);g.stroke();g.beginPath();g.moveTo(-8,0);g.lineTo(8,6);g.stroke();break;
  case'timber':g.fillStyle='#8a6d4c';g.fillRect(-2,-1,4,2);break;
  case'kiln':for(let i=0;i<3;i++){g.beginPath();g.arc(i*7-7,0,2.6,Math.PI,0);g.stroke();}break;
  case'trig':g.beginPath();g.moveTo(0,-6);g.lineTo(5,3);g.lineTo(-5,3);g.closePath();g.stroke();g.beginPath();g.arc(0,0,1,0,7);g.fill();break;
  case'wreck':g.beginPath();g.moveTo(-3,-3);g.lineTo(3,3);g.moveTo(3,-3);g.lineTo(-3,3);g.stroke();break;
  case'wall':g.strokeStyle='rgba(60,56,50,.75)';g.lineWidth=2;g.beginPath();g.ellipse(0,0,52,40,.2,0,7);g.stroke();break;
 }
 g.restore();
}

/* ---- the overlay: who holds what, and what is happening -------------------------------------------------- */

const COL={ours:'#2f6f9a',oursWash:'rgba(60,127,160,.2)',theirs:'#a5502f',theirsWash:'rgba(196,120,70,.2)',front:'#22445a',
 select:'#f2c14e',objective:'#356f3b',threat:'#b23a28',ink:'#253238'};

/* What the staff can see of each sector of theirs (campaign-opfor.js picture), and how old it is. */
function picture(c     ){
 const p=C.opforPicture?C.opforPicture(c):{sectors:[]};
 return new Map((p.sectors||[]).map((s     )=>[s.key,s]));
}
/* The size of a unit by its men: dots for a platoon, a bar for a company, two for a battalion. */
function echelon(men     ){return men>=100?'II':men>=35?'I':men>=14?'•••':'••';}

function render(ctx     ,c     ,geo     ,view     ,state     ){
 const t=C.theatreOf(c);
 const season=C.theatreSeason?C.theatreSeason(c):{key:'summer'};
 const k=view.k;
 ctx.save();
 ctx.setTransform(view.dpr,0,0,view.dpr,0,0);
 ctx.fillStyle='#e9ece6';ctx.fillRect(0,0,view.w,view.h);
 ctx.translate(view.ox,view.oy);ctx.scale(k,k);
 /* The ground at one of a few resolutions, so that zooming does not redraw it at every step of the wheel. */
 const kd=k*view.dpr,kq=kd<1.25?1:kd<1.75?1.5:kd<2.25?2:2.5;
 ctx.drawImage(baseLayer(geo,season.key,kq),0,0,W,H);
 const pic=picture(c);
 const objectives=new Set((C.theatreObjectives?C.theatreObjectives(c):[]).map((o     )=>o.key));
 /* The washes: ours and theirs, and hatched where cut off. */
 for(const reg of geo.regions){
  const n=t.nodes[reg.key];if(!n)continue;
  ctx.beginPath();reg.path.forEach((p     ,i     )=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();
  ctx.fillStyle=n.held===0?COL.oursWash:COL.theirsWash;ctx.fill();
  if(!n.supplied){
   ctx.save();ctx.clip();
   ctx.strokeStyle=n.held===0?'rgba(47,111,154,.35)':'rgba(165,80,47,.32)';ctx.lineWidth=1.2/k*1.5;
   for(let x=-H;x<W;x+=9){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+H,H);ctx.stroke();}
   ctx.restore();
  }
  if(state.hover===reg.key||state.selected===reg.key){
   ctx.lineWidth=(state.selected===reg.key?3:1.6)/k;ctx.strokeStyle=state.selected===reg.key?COL.select:'rgba(40,50,56,.45)';ctx.stroke();
  }
 }
 /* The sector boundaries, faint, and the front line, heavy, its teeth towards the enemy. */
 for(const e of geo.edges){
  const A=t.nodes[geo.sites[e.a].key],B=t.nodes[geo.sites[e.b].key];
  if(!A||!B)continue;
  if(A.held===B.held){ctx.strokeStyle='rgba(60,60,56,.28)';ctx.lineWidth=1/k;ctx.setLineDash([4/k,3/k]);ctx.beginPath();e.line.forEach((p     ,i     )=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();ctx.setLineDash([]);continue;}
  const enemy=A.held===1?geo.sites[e.a]:geo.sites[e.b];
  frontLine(ctx,e.line,enemy,k);
 }
 /* Works, ours and theirs, by the place. */
 for(const s of geo.sites){
  const n=t.nodes[s.key];if(!n)continue;
  const known=n.held===0||((pic.get(s.key)||{})       ).fortification!=null;
  if(known)works(ctx,s,n,k,n.held===0?COL.ours:COL.theirs);
 }
 /* Our facilities behind the line. */
 const fac=C.facilitiesWorking?C.facilitiesWorking(c):{};
 const icons     ={hospital:'✚',workshop:'⚙',airstrip:'✈',depot:'▣',dump:'▤'};
 for(const [what,where] of Object.entries(fac))for(const key of (where||[]       )){
  const s=geo.at[key];if(!s)continue;
  ctx.font=(11/k)+'px system-ui,sans-serif';ctx.fillStyle=COL.ours;ctx.textAlign='center';
  ctx.fillText(icons[what]||'◆',s.x-26,s.y+30);
 }
 /* Arrows: the week's axis onto the objective; their attack forming; their offensive. */
 const from=(k2     )=>{
  const nb=C.sectorNeighbours(k2).filter((n     )=>t.nodes[n]&&t.nodes[n].held===0);
  return nb.sort((a     ,b     )=>t.nodes[b].fortification-t.nodes[a].fortification)[0];
 };
 if(t.objective&&t.nodes[t.objective]&&t.nodes[t.objective].held===1){
  const f=from(t.objective);
  if(f)arrow(ctx,geo.at[f],geo.at[t.objective],COL.objective,k,state.kindLabel||null,2.4);
 }
 const o=c.opfor;
 if(o&&o.pending&&t.nodes[o.pending.sector]&&t.nodes[o.pending.sector].held===0){
  const th=C.threatOf?C.threatOf(c):null;
  const src=C.sectorNeighbours(o.pending.sector).find((n     )=>t.nodes[n]&&t.nodes[n].held===1);
  if(src)arrow(ctx,geo.at[src],geo.at[o.pending.sector],COL.threat,k,'ATTACK'+(th?' ≈'+th.men:''),2);
 }
 const off=C.offensiveSeen?C.offensiveSeen(c):null;
 if(off&&t.nodes[off.sector]){
  const src=C.sectorNeighbours(off.sector).filter((n     )=>t.nodes[n]&&t.nodes[n].held===1).sort((a     ,b     )=>t.nodes[b].garrison-t.nodes[a].garrison)[0];
  if(src)arrow(ctx,geo.at[src],geo.at[off.sector],COL.threat,k,'OFFENSIVE ≈'+off.men+(off.ready?' · READY':' · '+off.weeks+' WK'),4.2);
 }
 /* The units. Theirs: the staff's estimate of each garrison. Ours: the formation, where it is. */
 for(const s of geo.sites){
  const n=t.nodes[s.key];if(!n||n.held!==1)continue;
  const e     =pic.get(s.key);
  const est=C.sectorEstimate?C.sectorEstimate(c,s.key):null;
  const men=e&&e.garrison!=null?e.garrison:null;
  enemySymbol(ctx,s,men,k,!(e&&e.garrison!=null),objectives.has(s.key));
 }
 const at=ourPlace(c,t);
 if(at&&geo.at[at]){
  const st=C.strength(c);
  ourSymbol(ctx,geo.at[at],st.fit,k,c);
 }
 /* Names. */
 for(const s of geo.sites){
  const n=t.nodes[s.key];if(!n)continue;
  const sec=C.SECTORS.find((x     )=>x.key===s.key);
  const nm=(sec?sec.name:s.key).replace(/^The /,'').toUpperCase();
  const lift=(n.held===1?26:30)/k*.8+6;
  ctx.font='600 '+(9.5/k)+'px system-ui,sans-serif';ctx.textAlign='center';
  ctx.lineWidth=3/k;ctx.strokeStyle='rgba(240,242,238,.92)';ctx.strokeText(nm,s.x,s.y-lift);
  ctx.fillStyle=n.held===0?'#1f4e6c':'#7a3a20';ctx.fillText(nm,s.x,s.y-lift);
  if(t.objective===s.key){ctx.font='700 '+(8/k)+'px ui-monospace,monospace';ctx.fillStyle=COL.objective;ctx.strokeText('◆ OBJECTIVE',s.x,s.y-lift-11/k);ctx.fillText('◆ OBJECTIVE',s.x,s.y-lift-11/k);}
 }
 ctx.restore();
 /* The furniture, in screen space: compass, scale, the season. */
 ctx.save();ctx.setTransform(view.dpr,0,0,view.dpr,0,0);
 const wk=t.week||0;
 ctx.fillStyle='rgba(238,241,236,.88)';ctx.fillRect(8,view.h-26,236,18);
 ctx.fillStyle=COL.ink;ctx.font='600 9.5px ui-monospace,monospace';ctx.textAlign='left';
 ctx.fillText('WEEK '+wk+' · '+String((C.theatreSeason?C.theatreSeason(c).label:'')).toUpperCase()+' · 1 KM',14,view.h-13);
 const km=125*k;ctx.strokeStyle=COL.ink;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(176,view.h-14);ctx.lineTo(176+Math.min(60,km*.5),view.h-14);ctx.stroke();
 ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillText('N',view.w-20,22);
 ctx.beginPath();ctx.moveTo(view.w-20,27);ctx.lineTo(view.w-24,40);ctx.lineTo(view.w-20,37);ctx.lineTo(view.w-16,40);ctx.closePath();ctx.fill();
 ctx.restore();
}
/* Where the formation is: on the ground of ours that faces the objective, or the railhead. */
function ourPlace(c     ,t     ){
 const nb=t.objective?C.sectorNeighbours(t.objective).filter((n     )=>t.nodes[n]&&t.nodes[n].held===0):[];
 if(nb.length)return nb.sort((a     ,b     )=>t.nodes[b].fortification-t.nodes[a].fortification)[0];
 return (Object.values     (t.nodes).find(n=>n.held===0)       )?.key||null;
}
function frontLine(ctx     ,pts     ,enemy     ,k     ){
 ctx.save();
 ctx.lineJoin='round';ctx.lineCap='round';
 ctx.strokeStyle='rgba(240,242,238,.85)';ctx.lineWidth=6/k;ctx.beginPath();pts.forEach((p     ,i     )=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();
 ctx.strokeStyle=COL.front;ctx.lineWidth=3/k;ctx.stroke();
 /* Teeth, every so often, on the side towards them. */
 ctx.fillStyle=COL.front;
 let acc=0;
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]);acc+=len;
  if(acc<14)continue;acc=0;
  const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,ux=(b[0]-a[0])/(len||1),uy=(b[1]-a[1])/(len||1);
  let nx=-uy,ny=ux;if((enemy.x-mx)*nx+(enemy.y-my)*ny<0){nx=-nx;ny=-ny;}
  const s=4.5/k;
  ctx.beginPath();ctx.moveTo(mx-ux*s,my-uy*s);ctx.lineTo(mx+ux*s,my+uy*s);ctx.lineTo(mx+nx*s*1.3,my+ny*s*1.3);ctx.closePath();ctx.fill();
 }
 ctx.restore();
}
function works(ctx     ,s     ,n     ,k     ,colour     ){
 const d=n.defences||{},f=n.fortification||0;
 const x=s.x+22,y=s.y+12;
 ctx.save();ctx.strokeStyle=colour;ctx.fillStyle=colour;ctx.lineWidth=1.3/k;
 let row=0;
 if(f>.25||d.trench){ctx.beginPath();for(let i=0;i<6;i++){ctx.lineTo(x+i*3,y+row*7+(i%2?-2:2));}ctx.stroke();row++;}
 if(d.wire||f>.55){ctx.font=(8/k)+'px system-ui';ctx.textAlign='left';ctx.fillText('xxx',x,y+row*7+3);row++;}
 if(d.mines){for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(x+2+i*5,y+row*7,1.3/k*1.4,0,7);ctx.fill();}row++;}
 if(d.bunker||f>.75){ctx.beginPath();ctx.moveTo(x+6,y+row*7-4);ctx.lineTo(x+10,y+row*7+3);ctx.lineTo(x+2,y+row*7+3);ctx.closePath();ctx.fill();}
 ctx.restore();
}
function arrow(ctx     ,a     ,b     ,colour     ,k     ,label     ,width     ){
 if(!a||!b)return;
 const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l;
 const s={x:a.x+ux*20,y:a.y+uy*20},e={x:b.x-ux*24,y:b.y-uy*24};
 const mx=(s.x+e.x)/2-uy*l*.12,my=(s.y+e.y)/2+ux*l*.12;
 ctx.save();
 ctx.strokeStyle=colour;ctx.fillStyle=colour;ctx.lineWidth=width*2/k;ctx.globalAlpha=.85;ctx.lineCap='round';
 ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.quadraticCurveTo(mx,my,e.x,e.y);ctx.stroke();
 const tx=e.x-mx,ty=e.y-my,tl=Math.hypot(tx,ty)||1,hx=tx/tl,hy=ty/tl,hs=(6+width*2)/k;
 ctx.beginPath();ctx.moveTo(e.x+hx*hs*.6,e.y+hy*hs*.6);ctx.lineTo(e.x-hx*hs-hy*hs*.7,e.y-hy*hs+hx*hs*.7);ctx.lineTo(e.x-hx*hs+hy*hs*.7,e.y-hy*hs-hx*hs*.7);ctx.closePath();ctx.fill();
 ctx.globalAlpha=1;
 if(label){
  ctx.font='700 '+(8.5/k)+'px ui-monospace,monospace';ctx.textAlign='center';
  ctx.lineWidth=3/k;ctx.strokeStyle='rgba(244,245,241,.92)';ctx.strokeText(label,mx,my-6/k);ctx.fillText(label,mx,my-6/k);
 }
 ctx.restore();
}
function enemySymbol(ctx     ,s     ,men     ,k     ,unknown     ,reachable     ){
 const x=s.x,y=s.y,r=10/k*Math.max(1,k*.85);
 ctx.save();
 ctx.translate(x,y);
 ctx.fillStyle='rgba(240,214,200,.95)';ctx.strokeStyle=COL.theirs;ctx.lineWidth=1.8/k;
 if(unknown)ctx.setLineDash([3/k,2/k]);
 ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(r,0);ctx.lineTo(0,r);ctx.lineTo(-r,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.setLineDash([]);
 ctx.beginPath();ctx.moveTo(-r*.5,-r*.5);ctx.lineTo(r*.5,r*.5);ctx.moveTo(r*.5,-r*.5);ctx.lineTo(-r*.5,r*.5);ctx.stroke();
 ctx.fillStyle=COL.theirs;ctx.font='700 '+(8/k)+'px ui-monospace,monospace';ctx.textAlign='center';
 if(men!=null)ctx.fillText(echelon(men),0,-r-2/k);
 ctx.font='600 '+(9/k)+'px ui-monospace,monospace';
 ctx.lineWidth=3/k;ctx.strokeStyle='rgba(244,245,241,.9)';
 const lab=men!=null?'≈'+men:'?';ctx.strokeText(lab,0,r+10/k);ctx.fillText(lab,0,r+10/k);
 if(reachable){ctx.strokeStyle='rgba(53,111,59,.8)';ctx.lineWidth=1.2/k;ctx.beginPath();ctx.arc(0,0,r+5/k,0,7);ctx.stroke();}
 ctx.restore();
}
function ourSymbol(ctx     ,s     ,fit     ,k     ,c     ){
 const w=26/k*Math.max(1,k*.85),h=17/k*Math.max(1,k*.85);
 const x=s.x,y=s.y;
 ctx.save();ctx.translate(x,y);
 ctx.fillStyle='rgba(205,225,238,.96)';ctx.strokeStyle=COL.ours;ctx.lineWidth=2/k;
 ctx.fillRect(-w/2,-h/2,w,h);ctx.strokeRect(-w/2,-h/2,w,h);
 ctx.beginPath();ctx.moveTo(-w/2,-h/2);ctx.lineTo(w/2,h/2);ctx.moveTo(w/2,-h/2);ctx.lineTo(-w/2,h/2);ctx.stroke();
 ctx.fillStyle=COL.ours;ctx.font='700 '+(8.5/k)+'px ui-monospace,monospace';ctx.textAlign='center';
 const est=c.establishment||fit;
 ctx.fillText(est>=110?'II':'I',0,-h/2-3/k);
 ctx.font='600 '+(9/k)+'px ui-monospace,monospace';ctx.lineWidth=3/k;ctx.strokeStyle='rgba(244,245,241,.9)';
 const lab=fit+' FIT';
 ctx.strokeText(lab,0,h/2+11/k);ctx.fillText(lab,0,h/2+11/k);
 ctx.restore();
}

/* ---- the widget ---------------------------------------------------------------------------------------------- */

/* A map in a box. `opts`: {height, interactive, onSelect(key), selected, kindLabel}. */
function mount(box     ,c     ,opts     ){
 opts=opts||{};
 const wrap=document.createElement('div');wrap.className='tm-wrap';
 const cv=document.createElement('canvas');cv.className='tm-canvas';
 const tip=document.createElement('div');tip.className='tm-tip';tip.hidden=true;
 wrap.append(cv,tip);box.append(wrap);
 const state={hover:null,selected:opts.selected||null,kindLabel:opts.kindLabel||null};
 const geo=geography(c);
 const view     ={w:0,h:0,dpr:1,k:1,ox:0,oy:0,fit:1};
 function size(){
  const w=Math.max(260,wrap.clientWidth||760),h=opts.height||Math.round(w*H/W);
  view.dpr=Math.min(2,window.devicePixelRatio||1);
  cv.width=Math.round(w*view.dpr);cv.height=Math.round(h*view.dpr);cv.style.width=w+'px';cv.style.height=h+'px';
  const fit=Math.min(w/W,h/H);
  if(view.w!==w||view.h!==h){view.fit=fit;if(!view.zoomed){view.k=fit;view.ox=(w-W*fit)/2;view.oy=(h-H*fit)/2;}}
  view.w=w;view.h=h;
 }
 function draw(){size();try{render(cv.getContext('2d'),c,geo,view,state);}catch(e){console.warn('Theatre map',e);}}
 const toMap=(ex     ,ey     )=>{const r=cv.getBoundingClientRect();return{x:(ex-r.left-view.ox)/view.k,y:(ey-r.top-view.oy)/view.k};};
 const regionAt=(p     )=>{
  for(const reg of geo.regions){const poly=reg.path;let inside=false;
   for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if(a[1]>p.y!==b[1]>p.y&&p.x<(b[0]-a[0])*(p.y-a[1])/(b[1]-a[1])+a[0])inside=!inside;}
   if(inside)return reg.key;}
  return null;
 };
 if(opts.interactive!==false){
  let drag     =null;
  cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,ox:view.ox,oy:view.oy,moved:false};cv.setPointerCapture(e.pointerId);});
  cv.addEventListener('pointermove',e=>{
   if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>4)drag.moved=true;
    if(drag.moved){view.ox=drag.ox+dx;view.oy=drag.oy+dy;view.zoomed=true;draw();tip.hidden=true;return;}}
   const p=toMap(e.clientX,e.clientY),key=regionAt(p);
   if(key!==state.hover){state.hover=key;draw();}
   if(key){tip.hidden=false;tip.replaceChildren(...tipLines(c,key));const r=wrap.getBoundingClientRect();
    tip.style.left=Math.min(r.width-220,e.clientX-r.left+14)+'px';tip.style.top=Math.min(r.height-90,e.clientY-r.top+12)+'px';}
   else tip.hidden=true;
  });
  cv.addEventListener('pointerleave',()=>{state.hover=null;tip.hidden=true;draw();});
  cv.addEventListener('pointerup',e=>{
   const was     =drag;drag=null;
   if(was&&was.moved)return;
   const key=regionAt(toMap(e.clientX,e.clientY));
   state.selected=key;draw();
   if(opts.onSelect)opts.onSelect(key);
  });
  cv.addEventListener('wheel',e=>{
   e.preventDefault();
   const r=cv.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top;
   const k2=clamp(view.k*Math.exp(-e.deltaY*.0015),view.fit*.9,view.fit*4);
   view.ox=mx-(mx-view.ox)*k2/view.k;view.oy=my-(my-view.oy)*k2/view.k;view.k=k2;view.zoomed=true;draw();
  },{passive:false});
  cv.addEventListener('dblclick',()=>{view.zoomed=false;view.w=0;draw();});
 }
 const ro=typeof ResizeObserver==='function'?new ResizeObserver(()=>draw()):null;
 if(ro)ro.observe(wrap);
 requestAnimationFrame(draw);
 return{redraw:draw,select(key     ){state.selected=key;draw();},destroy(){if(ro)ro.disconnect();wrap.remove();},state};
}
function tipLines(c     ,key     ){
 const t=C.theatreOf(c),n=t.nodes[key],sec=C.SECTORS.find((x     )=>x.key===key)||{};
 const el=(tag     ,text     ,cls      )=>{const d=document.createElement(tag);d.textContent=text;if(cls)d.className=cls;return d;};
 const out=[el('b',sec.name||key)];
 if(n.held===0)out.push(el('span','Ours'+(n.supplied?'':' · OUT OF SUPPLY')+' · dug in '+Math.round((n.fortification||0)*100)+'%'));
 else{
  const e=C.sectorEstimate?C.sectorEstimate(c,key):null;
  out.push(el('span','Theirs · '+(e?(e.known?'about '+e.garrison:'≈'+e.garrison+', a guess'):'unknown')+' men · '+(e&&e.fortification!=null?'dug in '+Math.round(e.fortification*100)+'%':'works unknown')));
 }
 if(sec.note)out.push(el('i',sec.note));
 return out;
}

window.CinderTheatreMap={mount,geography,render,FEATURE};
})();
