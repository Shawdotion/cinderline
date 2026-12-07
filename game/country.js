/* GENERATED from src/country.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hunters 4.2 — the country: ground that is not a town.

   Every skirmish was fought in a town of one kind or another — a factory belt, a rail quarter, a village of
   walled blocks — and the war's own fights on open fields with a copse or two. Most fighting is not in towns
   and none of it is on a billiard table. This is the rest of the ground, each laid out the way that country
   is actually laid out, and each where it is actually found:

     TREE BELTS     the steppe's farmland: fields of hundreds of metres cut by windbreaks of poplar, acacia
                    and oak twelve metres deep with thorn under them, a dirt track along each, the gaps where
                    the tracks cross. The belts are the only cover there is, so the belts are where the
                    positions are — foxholes and a length of trench dug in along the inside edge — and the
                    fight is from one belt across the open field to the next. Maize or sunflowers in summer
                    stand higher than a man and hide him and stop nothing. Shell holes in the fields.
     HEDGEROWS      the bocage: small fields boxed in by hedges on earth banks a metre high, the bank stopping
                    rounds and the hedge on top of it hiding men; gates at the corners; a sunken lane between
                    two banks; a farm with its yard wall and orchard. Every field is a fortress and the next
                    one is forty metres away.
     FOREST         close woodland with a few clearings, logging tracks and a firebreak; deadfall to lie
                    behind; a forester's hut. Nobody sees further than the next trees.
     BALKA          rolling open ground cut by a ravine — a balka — ten metres deep and forty wide, scrub and
                    trees in the bottom of it, gullies running into it: dead ground a company can walk
                    along unseen, and that everybody on the plateau is watching the edges of.
     GREEN ZONE     irrigated country in a dry land: mud-walled compounds with one gate, fields cut by
                    irrigation ditches a prone man fits in, vineyards of mud ridges a man's height that stop
                    anything, orchards, poplars along the canal, and a canal with a footbridge.
     RIDGE          a ridge across the middle of the field with a crest, a forward and a reverse slope, a
                    saddle where the track goes over, and rock on the crest.

   Which: what the ground and the season make likely (summer steppe is mostly tree belts and balkas, the woods
   are forest and hedgerow, dry country is green zone and ridge), on the operation's own stream; or a town, as
   before. A campaign that names its ground, and the modes that need a town (the siege, the command post),
   keep a town. Built of what everything else is built of — walls, banks, hedges, trees and bushes
   (trees.js), the ground's own rises and hollows — so everything else (sight, cover, routes, rounds) treats
   it the way it treats the town. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const baseGen=P.generateDistrict,baseGrow=P.growTrees;
if(!baseGen)return;

const COUNTRY     ={
 /* How likely each is, by the ground (biomes.js); what is left over is a town. */
 odds:{
  summer:{'TREE BELTS':.32,'BALKA':.16,'HEDGEROWS':.06,'RIDGE':.06},
  thaw:{'TREE BELTS':.28,'HEDGEROWS':.14,'FOREST':.1,'BALKA':.08},
  woodland:{'FOREST':.3,'HEDGEROWS':.26,'RIDGE':.06},
  winter:{'FOREST':.22,'TREE BELTS':.14,'RIDGE':.06},
  arid:{'GREEN ZONE':.4,'RIDGE':.2,'BALKA':.1},
  ashen:{'BALKA':.06}
 },
 styles:['TREE BELTS','HEDGEROWS','FOREST','BALKA','GREEN ZONE','RIDGE'],
 belt:{depth:[10,14],rows:3,gapEvery:[55,80],gap:7},
 bank:{h:1.05,t:1.6},hedge:{h:2.7,t:1.1},
 crater:{n:[6,22],r:[1.4,2.8],h:[-.55,-1.1]}
};
S.countryModel=COUNTRY;

function stream(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}

P.countryStyle=function(){
 const set=S.settings||{},want=set.districtStyle;
 if(want)return COUNTRY.styles.includes(want)?want:null;
 if(set.campaign||set.campaignState)return null;
 const mode=this.mode||set.mode||'skirmish';
 if(mode!=='skirmish')return null;
 /* Asked for by name, or left to the ground ('auto': the setup form and the quick starts). Settings that do not
    mention it — every test and script written before the country existed — keep the town they were written for. */
 if(COUNTRY.styles.includes(set.country))return set.country;
 if(set.country!=='auto')return null;
 const key=(this.biome&&this.biome.key)||'summer',odds=COUNTRY.odds[key]||COUNTRY.odds.summer;
 const r=stream(((this.operationSeed||this.seed||1)^0x5eed6c0)>>>0)();
 let acc=0;for(const k in odds){acc+=odds[k];if(r<acc)return k;}
 return null;
};

P.generateDistrict=function(){
 const style=this.countryStyle();
 if(!style)return baseGen.call(this);
 this.mapStyle=style;
 this.generateCountry(style);
};

P.generateCountry=function(style     ){
 const rnd=stream(((this.operationSeed||this.seed||1)^0x6c0a7e)>>>0);
 const W=this.map.w,H=this.map.h,g=(x     ,y     )=>this.heightAt(x,y);
 this.addObjectives(S.settings?.objectives,rnd);
 const keepFixture=(o     )=>o.fixture&&!['boulder','log','sandbags','hedgehog'].includes(o.fixture)||o.team!=null;
 this.objects=this.objects.filter(keepFixture);
 this.objects.forEach((o     ,i     )=>o.id=i);
 this.buildings=[];this.roads=[];
 this.rebuildSpatial();
 /* What must stay clear: the start lines, the men and vehicles, the fixtures, the objectives. */
 const clear       =[];
 for(const x of this.bases||[])clear.push({x0:x-9,y0:-1e3,x1:x+9,y1:1e3});
 for(const u of this.units)clear.push({x0:u.x-2.5,y0:u.y-2.5,x1:u.x+2.5,y1:u.y+2.5});
 for(const v of this.vehicles||[])clear.push({x0:v.x-(v.w||5)/2-2.5,y0:v.y-(v.d||3)/2-2.5,x1:v.x+(v.w||5)/2+2.5,y1:v.y+(v.d||3)/2+2.5});
 for(const o of this.objects)clear.push({x0:o.x-o.w/2-2,y0:o.y-o.d/2-2,x1:o.x+o.w/2+2,y1:o.y+o.d/2+2});
 const plazas=(this.sectors||[]).map((s     )=>({x:s.x,y:s.y,r:9}));
 /* Every bank, hedge and prop asked everything already put down whether it was in the way: twenty thousand banks
    in the hedgerows at 2 km, each against all the others. The questions go to the town's bucket index now
    (district-gen.js, Engine 6.0): the same test on the entries near the box, padded half a metre, the same answer. */
 const ix=S.boxIndex?()=>S.boxIndex((r     ,e     )=>{e[0]=r.x0;e[1]=r.y0;e[2]=r.x1;e[3]=r.y1;}):null,clearIx=ix&&ix(),takenIx=ix&&ix();
 const anyIn=(I     ,list     ,x0     ,y0     ,x1     ,y1     ,pad     ,test     )=>I?I.any(list,x0-pad-.5,y0-pad-.5,x1+pad+.5,y1+pad+.5,test):list.some(test);
 const free     =(x0     ,y0     ,x1     ,y1     ,pad=0)=>x0>2&&y0>2&&x1<W-2&&y1<H-2&&!anyIn(clearIx,clear,x0,y0,x1,y1,pad,(c     )=>x1+pad>c.x0&&x0-pad<c.x1&&y1+pad>c.y0&&y0-pad<c.y1)&&
  !plazas.some((p     )=>Math.max(x0-p.x,0,p.x-x1)**2+Math.max(y0-p.y,0,p.y-y1)**2<(p.r+pad)**2);
 const taken       =[];
 const room     =(x0     ,y0     ,x1     ,y1     ,pad     )=>free(x0,y0,x1,y1,pad)&&!anyIn(takenIx,taken,x0,y0,x1,y1,pad||0,(f     )=>x1+(pad||0)>f.x0&&x0-(pad||0)<f.x1&&y1+(pad||0)>f.y0&&y0-(pad||0)<f.y1);
 const prop=(x     ,y     ,w     ,d     ,h     ,mat     ,hp     ,fixture      )=>{
  if(!room(x-w/2,y-d/2,x+w/2,y+d/2,.2))return null;
  const o=this.object(x,y,w,d,h,mat,hp);if(fixture)o.fixture=fixture;taken.push({x0:x-w/2,y0:y-d/2,x1:x+w/2,y1:y+d/2});return o;
 };
 /* A straight run of something, cut into pieces, with gaps. */
 const run=(ax     ,ay     ,bx     ,by     ,piece     ,make     ,gaps      )=>{
  const len=Math.hypot(bx-ax,by-ay),n=Math.max(1,Math.round(len/piece)),ux=(bx-ax)/len,uy=(by-ay)/len;
  for(let i=0;i<n;i++){
   const t0=i*len/n,t1=(i+1)*len/n,m=(t0+t1)/2;
   if((gaps||[]).some((gp     )=>Math.abs(gp-m)<(t1-t0)/2+1.5))continue;
   make(ax+ux*m,ay+uy*m,t1-t0,Math.abs(ux)>=Math.abs(uy));
  }
 };
 const bank=(x     ,y     ,len     ,along     )=>{const B=COUNTRY.bank,o=along?prop(x,y,len,B.t,B.h,'sand',600):prop(x,y,B.t,len,B.h,'sand',600);if(o)o.fixture='bank';return o;};
 const hedge=(x     ,y     ,len     ,along     ,h      ,t      )=>{const H2=COUNTRY.hedge,o=along?this.object(x,y,len,t||H2.t,h||H2.h,'hedge',45):this.object(x,y,t||H2.t,len,h||H2.h,'hedge',45);o.fixture='hedge';return o;};
 const track=(pts     ,w     )=>this.roads.push({points:pts.map((p     )=>[clamp(p[0],0,W),clamp(p[1],0,H)]),width:w||3.4,track:true});
 const crater=(x     ,y     )=>{const C=COUNTRY.crater;this.relief.push({x,y,r:C.r[0]+rnd()*(C.r[1]-C.r[0]),h:C.h[0]+rnd()*(C.h[1]-C.h[0]),micro:'crater'});};
 const bushAt       =[];   // undergrowth to plant once the trees are grown (trees.js runs after this)
 const lines=[];    // rows of trees: [{a:[x,y],b:[x,y],rows,spacing,kinds,width}]
 const groves=(z     )=>this.zones.push({type:'grove',...z});
 const crops=[];    // tall crops: [{x0,y0,x1,y1}]
 const house=(x0     ,y0     ,x1     ,y1     ,kind     ,material     ,ruin      )=>{
  if(!(x1-x0>=7&&y1-y0>=6))return null;
  if(!S.districtPlanBuilding||!room(x0,y0,x1,y1,1.5))return null;
  const cx=W/2,cy=H/2;
  const front=Math.abs(cx-(x0+x1)/2)>Math.abs(cy-(y0+y1)/2)?((x0+x1)/2<cx?'e':'w'):((y0+y1)/2<cy?'s':'n');
  const spec={x0:Math.round(x0),y0:Math.round(y0),x1:Math.round(x1),y1:Math.round(y1),kind,rnd,material:material||'brick',ruin:!!ruin,front};
  const plan=S.districtPlanBuilding(spec);
  const b=this.raiseBuilding(spec,plan);
  taken.push({x0:spec.x0,y0:spec.y0,x1:spec.x1,y1:spec.y1});
  return b;
 };

 if(style==='TREE BELTS'){
  /* Belts across the line of the fight, a field apart, and one along it; a track on the near side of each. */
  const xs=[W*(.3+rnd()*.06),W*(.62+rnd()*.06)];
  if(W>200)xs.push(W*.82);
  const ys=[H*(.18+rnd()*.1)];
  for(const x of xs){
   const depth=COUNTRY.belt.depth[0]+rnd()*(COUNTRY.belt.depth[1]-COUNTRY.belt.depth[0]);
   const gaps=[];for(let y=20+rnd()*30;y<H-12;y+=COUNTRY.belt.gapEvery[0]+rnd()*(COUNTRY.belt.gapEvery[1]-COUNTRY.belt.gapEvery[0]))gaps.push(y);
   lines.push({a:[x,4],b:[x,H-4],width:depth,rows:3,spacing:4.2,kinds:['broadleaf','broadleaf','birch'],gaps,gapW:COUNTRY.belt.gap});
   track([[x-depth/2-3,0],[x-depth/2-3,H]],3.2);
   /* The position in the belt: foxholes along its inside edge, and a length of trench with a sandbagged
      parapet, facing out across the field. */
   const face=x<W/2?1:-1;
   for(let y=14+rnd()*10;y<H-14;y+=12+rnd()*12){if(gaps.some(gp=>Math.abs(gp-y)<6))continue;prop(x+face*(depth/2-1.2),y,1.2,1.2,.7,'sand',260,'sandbags');}
   const ty=H*(.35+rnd()*.3);run(x+face*(depth/2-.6),ty-14,x+face*(depth/2-.6),ty+14,3.4,(mx     ,my     ,len     )=>prop(mx,my,.7,len,1,'sand',300,'sandbags'));
   for(let y=ty-12;y<=ty+12;y+=2.1)this.relief.push({x:x+face*(depth/2-1.6),y,r:1.4,h:-.9,micro:'trench'});
  }
  for(const y of ys){
   lines.push({a:[xs[0]+8,y],b:[xs[xs.length-1]-8,y],width:9,rows:2,spacing:4.5,kinds:['broadleaf','birch'],gaps:[W*.2]});
  }
  /* The fields: tall crops in some of them, in summer; shell holes. */
  const summer=this.biome&&this.biome.key==='summer';
  const edges=[0,...xs,W];
  for(let i=0;i<edges.length-1;i++){
   const x0=edges[i]+9,x1=edges[i+1]-9;if(x1-x0<20)continue;
   if(summer&&rnd()<.45)crops.push({x0,y0:H*.3,x1,y1:H*.95});
  }
  const nc=Math.round(COUNTRY.crater.n[0]+rnd()*(COUNTRY.crater.n[1]-COUNTRY.crater.n[0]));
  for(let i=0;i<nc;i++){const x=10+rnd()*(W-20),y=6+rnd()*(H-12);if(free(x-2,y-2,x+2,y+2))crater(x,y);}
  /* A hamlet: a few single-storey houses along a track, with garden fences. */
  const hx=xs[Math.floor(rnd()*xs.length)]+(rnd()<.5?-1:1)*18,hy=H*(.6+rnd()*.25);
  track([[0,hy],[W,hy]],3.4);
  for(let k=0;k<5;k++){const x=hx-26+k*13+rnd()*2,y=hy+(k%2?7:-15);house(x,y,x+9,y+7,'house','brick',rnd()<.3);}
  /* A wreck or two in the open. */
  for(let k=0;k<2;k++){const x=W*(.4+rnd()*.2),y=H*(.2+rnd()*.6);prop(x,y,6.4,3.2,2.2,'steel',2400,'wreck');}
 }else if(style==='HEDGEROWS'){
  /* The farm first — the house, the barn, the yard wall, the orchard behind — and the fields round it. */
  /* Wherever there is room for it between the start lines and clear of the objectives. */
  for(let tries=0;tries<24;tries++){
   const fx=W*(.28+rnd()*.38),fy=H*(.1+rnd()*.72);
   if(!room(fx-6,fy-24,fx+31,fy+14,1))continue;
   if(!house(fx,fy,fx+11,fy+8,'house','brick'))continue;
   house(fx+14,fy-2,fx+28,fy+9,'warehouse','brick');
   run(fx-2,fy+12,fx+30,fy+12,4,(mx     ,my     ,len     )=>prop(mx,my,len,.45,1.2,'brick',260,'lowwall'),[fx+12]);
   lines.push({orchard:true,x0:fx-4,y0:fy-22,x1:fx+28,y1:fy-6,spacing:5,kinds:['broadleaf']});
   taken.push({x0:fx-6,y0:fy-24,x1:fx+31,y1:fy+14});
   break;
  }
  /* Small fields: a grid jittered so no two fields are the same shape, banked hedges on every side, a gate
     in each side. */
  const cols=[],rows=[];
  for(let x=22+rnd()*8;x<W-18;x+=34+rnd()*18)cols.push(x);
  for(let y=16+rnd()*8;y<H-12;y+=32+rnd()*16)rows.push(y);
  const lane=rows.length>1?rows[Math.floor(rows.length/2)]:null;
  for(const x of cols){
   const gaps=[];for(let i=0;i<=rows.length;i++){const y0=i?rows[i-1]:0,y1=i<rows.length?rows[i]:H;gaps.push(y0+(y1-y0)*(.2+rnd()*.6));}
   run(x,2,x,H-2,6,(mx     ,my     ,len     )=>{if(bank(mx,my,len,false))hedge(mx,my,len,false);},gaps);
   /* (A bank that would have gone through the farm is not there: the farm has its own walls.) */
  }
  for(const y of rows){
   const gaps=[];for(let i=0;i<=cols.length;i++){const x0=i?cols[i-1]:0,x1=i<cols.length?cols[i]:W;gaps.push(x0+(x1-x0)*(.2+rnd()*.6));}
   /* The sunken lane: two banks with the lane between them, below the fields. */
   if(y===lane){
    run(12,y-2.6,W-12,y-2.6,6,(mx     ,my     ,len     )=>{if(bank(mx,my,len,true))hedge(mx,my,len,true);},[]);
    run(12,y+2.6,W-12,y+2.6,6,(mx     ,my     ,len     )=>{if(bank(mx,my,len,true))hedge(mx,my,len,true);},[]);
    for(let x=12;x<W-12;x+=2.5)this.relief.push({x,y,r:2.2,h:-.8,micro:'lane'});
    track([[0,y],[W,y]],3);
    continue;
   }
   run(2,y,W-2,y,6,(mx     ,my     ,len     )=>{if(bank(mx,my,len,true))hedge(mx,my,len,true);},gaps);
  }
 }else if(style==='FOREST'){
  /* Woods over most of it, a few clearings, a logging track and a firebreak; deadfall; a hut. */
  for(let x=10;x<W;x+=24)for(let y=8;y<H;y+=24){
   const px=x+(rnd()-.5)*10,py=y+(rnd()-.5)*10;
   if((this.bases||[]).some((b     )=>Math.abs(b-px)<16))continue;
   if(plazas.some((p     )=>Math.hypot(p.x-px,p.y-py)<20))continue;
   if(rnd()<.18)continue;
   groves({x:px,y:py,r:12+rnd()*6,forest:true});
  }
  const ty=H*(.3+rnd()*.4);track([[0,ty],[W*.35,ty+(rnd()-.5)*20],[W*.65,ty+(rnd()-.5)*20],[W,ty]],3.6);
  const fbx=W*(.45+rnd()*.1);track([[fbx,0],[fbx,H]],9);
  for(let k=0;k<26;k++){const x=12+rnd()*(W-24),y=6+rnd()*(H-12),a=rnd()<.5;prop(x,y,a?5:.6,a?.6:5,.55,'wood',150,'log');}
  {const hx=W*(.3+rnd()*.4),hy=H*(.7+rnd()*.15);house(hx,hy,hx+8,hy+7,'house','wood');}
 }else if(style==='BALKA'){
  /* The ravine: a meandering line of hollows across the field, ten metres deep, scrub along its bottom, a
     gully or two into it. The plateau rolls. */
  const vertical=rnd()<.6;
  const pts=[];
  if(vertical){const x0=W*(.42+rnd()*.16);for(let y=-10;y<=H+10;y+=7)pts.push([x0+CinderDMath.sin(y/23+rnd()*.2)*W*.08,y]);}
  else{const y0=H*(.35+rnd()*.3);for(let x=-10;x<=W+10;x+=7)pts.push([x,y0+CinderDMath.sin(x/27)*H*.12]);}
  for(const [x,y] of pts){this.relief.push({x,y,r:18,h:-3.4,micro:'balka'});}
  for(let i=0;i<pts.length;i+=3){const [x,y]=pts[i];if(rnd()<.6)groves({x,y,r:6+rnd()*5});}
  for(let k=0;k<2;k++){
   const [sx,sy]=pts[Math.floor(pts.length*(.25+k*.4))],a=vertical?(k?0:Math.PI):Math.PI/2*(k?1:-1);
   for(let d=6;d<46;d+=6)this.relief.push({x:sx+CinderDMath.cos(a)*d,y:sy+CinderDMath.sin(a)*d,r:9-d*.1,h:-2.2+d*.035,micro:'gully'});
  }
  for(let k=0;k<5;k++)this.relief.push({x:W*rnd(),y:H*rnd(),r:28+rnd()*18,h:1.5+rnd()*2.5});
  /* A track across it where the sides are gentlest, a tree belt along the edge of the plateau. */
  const mid=pts[Math.floor(pts.length/2)];
  track(vertical?[[0,mid[1]],[W,mid[1]+(rnd()-.5)*10]]:[[mid[0],0],[mid[0]+(rnd()-.5)*10,H]],3.4);
  if(vertical)lines.push({a:[mid[0]-30,8],b:[mid[0]-30,H-8],width:8,rows:2,spacing:4.5,kinds:['broadleaf','birch'],gaps:[mid[1]]});
  else lines.push({a:[8,mid[1]-28],b:[W-8,mid[1]-28],width:8,rows:2,spacing:4.5,kinds:['broadleaf','birch'],gaps:[mid[0]]});
 }else if(style==='GREEN ZONE'){
  /* The canal and the poplars along it, with a footbridge. */
  const cy=H*(.25+rnd()*.15);
  if(this.addRiver){
   const pts=[];for(let x=-6;x<=W+6;x+=12)pts.push([x,cy+CinderDMath.sin(x/31)*3]);
   this.addRiver({points:pts,width:4.5,name:'the canal',depth:1.6,fords:[],bridges:[{x:W*(.45+rnd()*.1),y:cy,angle:Math.PI/2,width:2.6,length:9,up:true}]});
  }
  lines.push({a:[6,cy+5],b:[W-6,cy+5],width:3,rows:1,spacing:5.5,kinds:['birch']});
  /* Compounds: thick mud walls round a yard, one gate, rooms along a wall. */
  const n=4+Math.floor(rnd()*3);
  for(let k=0,tries=0;k<n&&tries<60;tries++){
   const w=20+rnd()*12,d=18+rnd()*10,x=14+rnd()*(W-28-w),y=cy+8+rnd()*(H-cy-16-d);
   if(house(x,y,x+w,y+d,'courtyard','sand'))k++;
  }
  /* Vineyards: rows of mud ridges a man's height, two and a half metres apart, in a field or two. */
  for(let f=0;f<2;f++){
   const x0=W*(.25+rnd()*.45),y0=cy+10+rnd()*(H-cy-50),ww=26+rnd()*14,hh=24+rnd()*10;
   for(let x=x0;x<x0+ww;x+=2.6)run(x,y0,x,y0+hh,7,(mx     ,my     ,len     )=>prop(mx,my,.9,len,1.35,'sand',420,'ridge'),[]);
  }
  /* Irrigation ditches along the field edges, and orchards. */
  for(let k=0;k<4;k++){const y=cy+14+rnd()*(H-cy-20);for(let x=8;x<W-8;x+=2.4)this.relief.push({x,y:y+CinderDMath.sin(x/17)*1.5,r:1.3,h:-.7,micro:'ditch'});}
  for(let k=0;k<2;k++){const x0=W*(.15+rnd()*.6),y0=cy+12+rnd()*(H-cy-40);lines.push({orchard:true,x0,y0,x1:x0+24,y1:y0+18,spacing:4.5,kinds:['scrub']});}
  track([[0,H*.85],[W,H*.85+(rnd()-.5)*12]],3.6);
 }else if(style==='RIDGE'){
  /* The ridge across the middle, a saddle in it, rock on the crest; a lower rise beyond. */
  const rx=W*(.48+rnd()*.06),sy=H*(.35+rnd()*.3);
  /* About twelve metres at the crest, six in the saddle: slopes of one in five to one in four, which is a
     ridge infantry walk up and a tank climbs. */
  for(let y=-14;y<=H+14;y+=10){const saddle=CinderDMath.exp(-((y-sy)**2)/(2*14*14));this.relief.push({x:rx+CinderDMath.sin(y/30)*6,y,r:40,h:3.2-saddle*1.6});}
  for(let y=6;y<H-6;y+=9){if(Math.abs(y-sy)<12||rnd()<.5)continue;const x=rx+(rnd()-.5)*8;prop(x,y,1.6+rnd()*1.4,1.4+rnd()*1.2,1.1+rnd()*.9,'concrete',900,'boulder');}
  for(let k=0;k<3;k++)this.relief.push({x:W*(k?.78:.2)+(rnd()-.5)*10,y:H*rnd(),r:26,h:2.5+rnd()*2});
  track([[0,sy+(rnd()-.5)*20],[rx,sy],[W,sy+(rnd()-.5)*20]],3.4);
  for(let k=0;k<6;k++)groves({x:W*rnd(),y:H*rnd(),r:5+rnd()*5});
 }
 this.countryPlan={style,lines,crops,bushAt};
 this.rebuildSpatial();
 this.gridVersion=(this.gridVersion||0)+1;
};

/* ---- The War's ground (war-battle.js) ------------------------------------------------------------------

   A fight in the war is fought on the war's own map, and the map says what each hundred-metre square is. Open
   fields and farmland were both laid out as nothing; they are laid out now as what they are. Farmland is
   fields with boundaries: on the steppe and in summer, tree belts along every second or third boundary with
   the tracks beside them and maize standing in some of the fields; in the woods and the wet country, hedges
   on banks round every field. Open grazing gets a windbreak now and then. Rough ground is rock, scrub and
   broken ground. Every boundary has a gate in it and none crosses a road, a river, a house or the place a
   unit is standing. */
const C2=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
/* The world 7.20 — the same country through any window.

   The fields above were laid from the window's own corner on one run of draws: move the window a hundred metres and
   every hedge, belt and boulder was somewhere else. Here each hundred-metre square of the world lays its own, from its
   own seed (war-battle.js localeFor gives each square one): its two boundaries, its crop, its rock and scrub. Every
   draw a thing needs is made whether or not the thing is then put down, so what the window cuts off never shifts what
   it keeps; a boundary runs its square's whole side and only the part inside the window is built; nothing asks where
   men are standing (they find their own room). Whether a farm is hedged or belted is the country's (c.hedged), and a
   belt's trees are its own, not the weather's. */
P.warFieldsWorld=function(L     ,a     ){
 const COV=(globalThis.CinderWar&&CinderWar.COVER)||{FIELD:0,FOREST:1,MARSH:2,TOWN:3,WATER:4,ROUGH:5,FARM:6};
 const S0=L.size,summer=L.biome==='summer';
 const lines       =[],crops=[];
 const standards       =[],meadowBushes=[];   // (Green) the hedges' standards and the meadows' bushes
 /* (The country at scale) the world's own field system where the window carries its seed (below) */
 const lattice=!!(globalThis.CinderWar&&CinderWar.fieldModel&&CinderWar.fieldModel.on&&L.fieldSeed!=null);
 const segDist=(px     ,py     ,ax     ,ay     ,bx     ,by     )=>{const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy||1,t=C2(((px-ax)*dx+(py-ay)*dy)/l,0,1);return Math.hypot(px-ax-dx*t,py-ay-dy*t);};
 /* (The motorway) a road that carries its land each side (a motorway's formation and slopes, a slip road's) keeps the
    field off all of it */
 const nearRoadAll=(x     ,y     ,pad     )=>(L.roads||[]).some((r     )=>{const ld=r.extra&&r.extra.lands;for(let i=0;i<r.points.length-1;i++){const p0=r.points[i],p1=r.points[i+1];if(segDist(x,y,p0.x,p0.y,p1.x,p1.y)<(ld?Math.max(ld[i],ld[i+1]):(r.width||4)/2)+pad)return true;}return false;});
 const inRiverAll=(x     ,y     ,pad     )=>(L.rivers||[]).some((rv     )=>{for(let i=0;i<rv.points.length-1;i++){const p0=rv.points[i],p1=rv.points[i+1];if(segDist(x,y,p0[0],p0[1],p1[0],p1[1])<rv.width/2+pad)return true;}return false;});
 const nearHouseAll=(x     ,y     ,pad     )=>(L.houses||[]).some((h     )=>Math.abs(x-h.x)<h.w/2+pad&&Math.abs(y-h.y)<h.d/2+pad)||(L.structures||[]).some((s     )=>Math.hypot(x-s.x,y-s.y)<8+pad)||
  (L.lots||[]).some((h     )=>x>h.x0-pad&&x<h.x1+pad&&y>h.y0-pad&&y<h.y1+pad);
 /* (Clear air 7.174) The same three questions asked of the things near the point, not of every road, river, house,
    structure and lot in the window: each is kept in the 16 m cells its own reach and the largest pad asked (4 m) cover,
    and the point's cell's are asked by the same tests. Laying the 172's field asked them at every point of every hedge,
    belt and crop: 1.1 s of its setting up. Kept again whenever a list is another, longer, or its roads or rivers have more
    points; a pad over 4 m asks everything, as before. */
 const NI_CELL=16,NI_PAD=4;let NI     =null;
 const niSig=()=>{const R=L.roads||null,V=L.rivers||null;let rp=0,vp=0;if(R)for(const r of R)rp+=r.points.length;if(V)for(const v of V)vp+=v.points.length;
  return [R,R?R.length:0,rp,V,V?V.length:0,vp,L.houses||null,(L.houses||[]).length,L.structures||null,(L.structures||[]).length,L.lots||null,(L.lots||[]).length];};
 const niSame=(a     ,b     )=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return false;return true;};
 const niOf=()=>{const sig=niSig();if(NI&&niSame(NI.sig,sig))return NI;
  const cells=new Map();const add=(x0     ,y0     ,x1     ,y1     ,t     )=>{
   const i0=Math.floor(x0/NI_CELL),i1=Math.floor(x1/NI_CELL),j0=Math.floor(y0/NI_CELL),j1=Math.floor(y1/NI_CELL);
   if(!((i1-i0+1)*(j1-j0+1)<=65536)||!(i0>-30000&&j0>-30000&&i1<30000&&j1<30000)){(cells.get('all')||cells.set('all',[]).get('all')).push(t);return;}
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*65536+i,l=cells.get(k);if(l)l.push(t);else cells.set(k,[t]);}};
  for(const r of L.roads||[]){const ld=r.extra&&r.extra.lands;for(let i=0;i<r.points.length-1;i++){const p0=r.points[i],p1=r.points[i+1],e=(ld?Math.max(ld[i],ld[i+1]):(r.width||4)/2)+NI_PAD+.01;
   add(Math.min(p0.x,p1.x)-e,Math.min(p0.y,p1.y)-e,Math.max(p0.x,p1.x)+e,Math.max(p0.y,p1.y)+e,{k:0,r,i,ld});}}
  for(const rv of L.rivers||[])for(let i=0;i<rv.points.length-1;i++){const p0=rv.points[i],p1=rv.points[i+1],e=rv.width/2+NI_PAD+.01;
   add(Math.min(p0[0],p1[0])-e,Math.min(p0[1],p1[1])-e,Math.max(p0[0],p1[0])+e,Math.max(p0[1],p1[1])+e,{k:1,rv,i});}
  for(const h of L.houses||[]){const ex=h.w/2+NI_PAD+.01,ey=h.d/2+NI_PAD+.01;add(h.x-ex,h.y-ey,h.x+ex,h.y+ey,{k:2,h});}
  for(const t of L.structures||[]){const e=8+NI_PAD+.01;add(t.x-e,t.y-e,t.x+e,t.y+e,{k:3,s:t});}
  for(const h of L.lots||[])add(h.x0-NI_PAD-.01,h.y0-NI_PAD-.01,h.x1+NI_PAD+.01,h.y1+NI_PAD+.01,{k:4,h});
  return NI={sig,cells};};
 const niHit=(t     ,x     ,y     ,pad     )=>{
  if(t.k===0){const p0=t.r.points[t.i],p1=t.r.points[t.i+1];return segDist(x,y,p0.x,p0.y,p1.x,p1.y)<(t.ld?Math.max(t.ld[t.i],t.ld[t.i+1]):(t.r.width||4)/2)+pad;}
  if(t.k===1){const p0=t.rv.points[t.i],p1=t.rv.points[t.i+1];return segDist(x,y,p0[0],p0[1],p1[0],p1[1])<t.rv.width/2+pad;}
  if(t.k===2)return Math.abs(x-t.h.x)<t.h.w/2+pad&&Math.abs(y-t.h.y)<t.h.d/2+pad;
  if(t.k===3)return Math.hypot(x-t.s.x,y-t.s.y)<8+pad;
  return x>t.h.x0-pad&&x<t.h.x1+pad&&y>t.h.y0-pad&&y<t.h.y1+pad;};
 const niAny=(x     ,y     ,pad     ,k0     ,k1     )=>{const N=niOf(),here=N.cells.get(Math.floor(y/NI_CELL)*65536+Math.floor(x/NI_CELL)),all=N.cells.get('all');
  for(const L2 of [here,all])if(L2)for(const t of L2)if(t.k>=k0&&t.k<=k1&&niHit(t,x,y,pad))return true;return false;};
 const niOk=(x     ,y     ,pad     )=>pad>=0&&pad<=NI_PAD&&Math.abs(Math.floor(x/NI_CELL))<30000&&Math.abs(Math.floor(y/NI_CELL))<30000;
 const nearRoad=(x     ,y     ,pad     )=>niOk(x,y,pad)?niAny(x,y,pad,0,0):nearRoadAll(x,y,pad);
 const inRiver=(x     ,y     ,pad     )=>niOk(x,y,pad)?niAny(x,y,pad,1,1):inRiverAll(x,y,pad);
 const nearHouse=(x     ,y     ,pad     )=>niOk(x,y,pad)?niAny(x,y,pad,2,4):nearHouseAll(x,y,pad);
 const inWin=(x     ,y     ,m     )=>x>m&&y>m&&x<S0-m&&y<S0-m;
 const clearAt=(x     ,y     ,pad     )=>inWin(x,y,3)&&!nearRoad(x,y,pad)&&!inRiver(x,y,pad)&&!nearHouse(x,y,pad);
 /* (Bare slopes 7.301) ground too steep for anyone to farm: no hedge, bank or belt on it */
 const steep=(x     ,y     )=>!!(S.tooSteepToFarm&&S.tooSteepToFarm(this,x,y));
 /* (Rock bands) and a hedge's 6 m piece asked at both its ends as well as its middle: where a crag's ledge (10 degrees)
    meets its face (79) a piece's middle can stand on the ledge and an end hang over the brow */
 const steepRun=(x     ,y     ,horiz     )=>steep(x,y)||steep(x+(horiz?3:0),y+(horiz?0:3))||steep(x-(horiz?3:0),y-(horiz?0:3));
 const cell=new Map();for(const c of L.cells)cell.set(c.cx+':'+c.cy,c);
 const farm=(c     )=>c&&c.cover===COV.FARM,open=(c     )=>c&&c.cover===COV.FIELD;
 const seedOf=(rnd     )=>Math.floor(rnd()*4294967296)>>>0;
 const boundary=(rnd     ,ax     ,ay     ,bx     ,by     ,kind     )=>{
  const len=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/len,uy=(by-ay)/len,horiz=Math.abs(ux)>Math.abs(uy);
  const gate=len*(.25+rnd()*.5);
  if(kind==='belt'){
   const width=10+rnd()*4,seed=seedOf(rnd);
   /* (a belt nowhere near the window is not the window's) */
   if(Math.max(ax,bx)<-12||Math.max(ay,by)<-12||Math.min(ax,bx)>S0+12||Math.min(ay,by)>S0+12)return;
   const gaps=[];for(let t=0;t<len;t+=4){const x=ax+ux*t,y=ay+uy*t;if(!inWin(x,y,-8))continue;if(Math.abs(t-gate)<5||inWin(x,y,3)&&(!clearAt(x,y,4)||steep(x,y)))gaps.push(horiz?x:y);}
   lines.push({a:[ax,ay],b:[bx,by],width,rows:3,spacing:4.3,kinds:['broadleaf','broadleaf','birch'],gaps,gapW:4.4,seed});
   return;
  }
  for(let t=3;t<len-3;t+=6){
   if(Math.abs(t+3-gate)<5)continue;
   const x=ax+ux*(t+3),y=ay+uy*(t+3);
   if(!clearAt(x,y,2.5)||steepRun(x,y,horiz))continue;
   const w=horiz?6:1.6,d=horiz?1.6:6;
   const bank=a.prop(x,y,w,d,1.05,'sand',600);if(bank)bank.fixture='bank';
   const hg=a.prop(x,y,horiz?6:1.1,horiz?1.1:6,2.7,'hedge',45);if(hg)hg.fixture='hedge';
  }
 };
 for(const c of L.cells){
  if(c.far)continue;
  const rnd=stream(c.seed);
  const right=cell.get((c.cx+1)+':'+c.cy),down=cell.get(c.cx+':'+(c.cy+1));
  const x1=c.x+c.s,y1=c.y+c.s;
  const edge=(other     ,ax     ,ay     ,bx     ,by     ,step     )=>{
   if(!other||!(farm(c)||farm(other)||open(c)&&open(other)))return;
   if(farm(c)||farm(other)){
    if(c.hedged)boundary(rnd,ax,ay,bx,by,'hedge');
    else if(((step+c.cx*3+c.cy*5)%2)===0)boundary(rnd,ax,ay,bx,by,'belt');
   }else if(rnd()<.18)boundary(rnd,ax,ay,bx,by,'belt');
  };
  if(!lattice){edge(right,x1,c.y,x1,y1,c.cx);edge(down,c.x,y1,x1,y1,c.cy);}
  /* Maize in some of the farmland (standing in summer); rock and scrub on the rough ground. */
  if(farm(c)&&!lattice){const grown=rnd()<.4,seed=seedOf(rnd);
   if(grown&&summer&&c.x+8<S0&&c.y+8<S0&&x1-8>0&&y1-8>0)crops.push({x0:c.x+8,y0:c.y+8,x1:x1-8,y1:y1-8,seed});}
  if(c.cover===COV.ROUGH){
   /* (Bare slopes 7.301) rough ground that is hill or mountain is not strewn: what lies on it fell from its crags
      (mountain-stones.ts, below); its draws are made all the same */
   const hill=!!(S.roughIsHill&&S.roughIsHill(this,c,inWin));
   for(let k=0;k<6;k++){const x=c.x+rnd()*c.s,y=c.y+rnd()*c.s,w=1.4+rnd()*1.6,d=1.2+rnd()*1.4,h=.9+rnd()*1.1;if(!clearAt(x,y,2)||hill)continue;const o=a.prop(x,y,w,d,h,'concrete',900);if(o)o.fixture='boulder';}
   for(let k=0;k<3;k++){const x=c.x+rnd()*c.s,y=c.y+rnd()*c.s,r=4+rnd()*4,seed=seedOf(rnd);if(inWin(x,y,-10)&&!nearRoad(x,y,2)&&!inRiver(x,y,2)&&!nearHouse(x,y,2))this.zones.push({type:'grove',x,y,r,seed});}
   for(let k=0;k<4;k++)this.relief.push({x:c.x+rnd()*c.s,y:c.y+rnd()*c.s,r:6+rnd()*8,h:(rnd()<.5?-1:1)*(.6+rnd()*1.2)});
  }
 }
 /* (The country at scale) The world's fields as fields (war-battle.js W.fieldModel): blocks between column lines of
    uneven width and, in each column, row lines of its own; hedged blocks cut again into strips. Each line is laid where
    it runs over farm or open field, clear of a road, a river, a house and a wood (a hedge stops at the trees), each
    piece of hedge only where the country is hedged; every line's own draws from the world's hash of it. */
 if(lattice){
  const Wr=CinderWar,F=Wr.fieldModel,seed=L.fieldSeed,X0=L.x0,Y0=L.y0,CELL=(L.cells[0]&&L.cells[0].s)||100;
  const gl0=S.groundLook?S.groundLook(this):null,lookGreen=gl0&&gl0.green!=null?gl0.green:.8;
  const hh=(i     ,j     ,k     )=>Wr.hash2(i,j,(seed^k)|0);
  const colX=(i     )=>Math.round((i+(hh(i,0,0x11)-.5)*2*F.jitter)*F.fx);
  const rowY=(i     ,j     )=>Math.round((j+(hh(i,j,0x12)-.5)*2*F.jitter)*F.fy);
  const cellAt=(x     ,y     )=>cell.get(Math.floor((x+X0)/CELL)+':'+Math.floor((y+Y0)/CELL));
  const woods=new Map();for(const g of L.groves)if(g.wood)woods.set(g.wood.cx+':'+g.wood.cy,g.wood);
  const inWood=(x     ,y     )=>{const w=woods.get(Math.floor((x+X0)/CELL)+':'+Math.floor((y+Y0)/CELL));return !!w&&Wr.woodAt(w,x,y)>-.04;};
  const land=(x     ,y     )=>{const c=cellAt(x,y);return !!c&&(c.cover===COV.FARM||c.cover===COV.FIELD)&&!inWood(x,y);};
  const hedgedAt=(x     ,y     )=>{const c=cellAt(x,y);return !!(c&&c.hedged);};
  /* a line from a to b (window metres, square to the map): hedge pieces where hedged, or a belt where not */
  const lay=(ax     ,ay     ,bx     ,by     ,belt     ,eseed     )=>{
   const len=Math.hypot(bx-ax,by-ay);if(!(len>8))return;
   if(Math.max(ax,bx)<-12||Math.max(ay,by)<-12||Math.min(ax,bx)>S0+12||Math.min(ay,by)>S0+12)return;
   const rnd=stream(eseed),ux=(bx-ax)/len,uy=(by-ay)/len,horiz=Math.abs(ux)>Math.abs(uy),gate=len*(.25+rnd()*.5);
   const width=10+rnd()*4,bseed=seedOf(rnd);
   /* (Green) the hedge's own trees: a hedge left to grow has standards in it, oak and ash and field maple, one every
      `treeEvery` metres or so (EST, an old hedgerow's), their places from the line's own draws (taken whether or not a
      tree grows, so the same through every window); and at its foot here and there a bush grown out of it */
   const HT=Wr.hedgeTreeModel,hr=stream(eseed^0x7e3d);let nextTree=HT&&HT.on?HT.every[0]*hr():Infinity;
   for(let t=3;t<len-3;t+=6){
    if(Math.abs(t+3-gate)<F.gate)continue;
    const x=ax+ux*(t+3),y=ay+uy*(t+3);
    const tr=t+3>=nextTree;if(tr)nextTree+=HT.every[0]+hr()*(HT.every[1]-HT.every[0]);
    const kind=hr(),jt=(hr()-.5)*4,tseed=Math.floor(hr()*4294967296)>>>0,bk=hr();
    if(!hedgedAt(x,y)||!land(x,y)||!clearAt(x,y,2.5)||steepRun(x,y,horiz))continue;
    const bank=a.prop(x,y,horiz?6:1.6,horiz?1.6:6,1.05,'sand',600);if(bank)bank.fixture='bank';
    const hg=a.prop(x,y,horiz?6:1.1,horiz?1.1:6,2.7,'hedge',45);if(hg)hg.fixture='hedge';
    /* beside the hedge, its crown over it (the hedge and its bank are the battle's own boxes, where nothing else stands) */
    const sd2=tseed&1?2.3:-2.3;
    if(tr&&inWin(x,y,-2))standards.push({x:x+(horiz?jt:sd2),y:y+(horiz?sd2:jt),kind:kind<.7?'broadleaf':'birch',seed:tseed});
    if(bk<HT.bush&&inWin(x,y,-2)){const sd=bk<HT.bush/2?1:-1;meadowBushes.push({x:x+(horiz?jt:sd*2.1),y:y+(horiz?sd*2.1:jt),big:bk<HT.bush*.6,seed:tseed^0x55});}
   }
   if(!belt)return;
   const gaps=[];let any=false;
   for(let t=0;t<len;t+=4){const x=ax+ux*t,y=ay+uy*t;if(!inWin(x,y,-8))continue;
    if(Math.abs(t-gate)<F.gate||hedgedAt(x,y)||!land(x,y)||inWin(x,y,3)&&(!clearAt(x,y,4)||steep(x,y)))gaps.push(horiz?x:y);else any=true;}
   if(any)lines.push({a:[ax,ay],b:[bx,by],width,rows:3,spacing:4.3,kinds:['broadleaf','broadleaf','birch'],gaps,gapW:4.4,seed:bseed});
  };
  const i0=Math.floor(X0/F.fx)-2,i1=Math.floor((X0+S0)/F.fx)+2,j0=Math.floor(Y0/F.fy)-2,j1=Math.floor((Y0+S0)/F.fy)+2;
  for(let i=i0;i<=i1;i++){
   const xL=colX(i)-X0,xR=colX(i+1)-X0;
   if(xR<-12||xL>S0+12)continue;
   for(let j=j0;j<=j1;j++){
    const yT=rowY(i,j)-Y0,yB=rowY(i,j+1)-Y0;
    if(yB<-12||yT>S0+12)continue;
    const eid=(k     )=>Math.floor(hh(i,j,k)*4294967296)>>>0;
    lay(xL,yT,xL,yB,i%F.beltX===0,eid(0x21));
    lay(xL,yT,xR,yT,j%F.beltY===0,eid(0x22));
    /* the block's fields: hedged country cut into strips across the block's longer side */
    const mx=(xL+xR)/2,my=(yT+yB)/2,hedged=hedgedAt(mx,my),wide=xR-xL>yB-yT;
    const n=hedged?F.splitHedged[0]+Math.floor(hh(i,j,0x13)*(F.splitHedged[1]-F.splitHedged[0]+1)):hh(i,j,0x13)<F.splitOpen?2:1;
    const cuts=[0];for(let k=1;k<n;k++)cuts.push(k/n+(hh(i,j,0x30+k)-.5)*.3/n);cuts.push(1);
    for(let k=1;k<n;k++){
     if(wide){const x=xL+(xR-xL)*cuts[k];if(hedged)lay(x,yT,x,yB,false,eid(0x40+k));}
     else{const y=yT+(yB-yT)*cuts[k];if(hedged)lay(xL,y,xR,y,false,eid(0x40+k));}
    }
    /* maize or sunflowers in some of the farm's fields in summer */
    for(let k=0;k<n;k++){
     const fx0=wide?xL+(xR-xL)*cuts[k]:xL,fx1=wide?xL+(xR-xL)*cuts[k+1]:xR,fy0=wide?yT:yT+(yB-yT)*cuts[k],fy1=wide?yB:yT+(yB-yT)*cuts[k+1];
     const grown=hh(i,j,0x50+k)<F.grown,cseed=eid(0x60+k);
     const c0=Math.max(fx0+F.inset,4),c1=Math.min(fx1-F.inset,S0-4),d0=Math.max(fy0+F.inset,4),d1=Math.min(fy1-F.inset,S0-4);
     /* (Green) A field of grass is used as fields are: grazed short (a pasture: `pasture` of them, EST), mown for hay
        once the hay is made (from the date its green falls under `mownBy`, a share `mown` of the rest), or standing
        for hay, long and in flower. Laid in the battle's own ground (sim.grounds), so the eye's patchwork of fields is the
        battle's: a man lying in a pasture or a mown field has nothing of it over him. Each field from the world's hash
        of it, so the same through every window. */
     const FU=Wr.fieldUseModel;
     /* (Green) a field left for hay or rough grazing has its bushes: hawthorn and bramble come up where nothing grazes
        them down, a few in a field (EST), more in rough ground; a grazed or mown one is kept clear */
     {const HT=Wr.hedgeTreeModel,br=stream(eid(0x7a+k)),u0=hh(i,j,0x70+k),nb=HT&&HT.on&&u0>=(FU?FU.pasture:0)?Math.floor(br()*(HT.field+1)):0;
      for(let q=0;q<nb;q++){const bx=fx0+6+br()*(fx1-fx0-12),by=fy0+6+br()*(fy1-fy0-12),big=br()<.5,bs=Math.floor(br()*4294967296)>>>0;
       if(fx1-fx0>14&&fy1-fy0>14&&inWin(bx,by,-2)&&land(bx,by))meadowBushes.push({x:bx,y:by,big,seed:bs});}}
     if(FU&&FU.on&&!(grown&&summer)&&fx1-fx0>12&&fy1-fy0>12&&land((fx0+fx1)/2,(fy0+fy1)/2)){
      const u=hh(i,j,0x70+k),cut=u>=FU.pasture&&hh(i,j,0x78+k)<FU.mown&&lookGreen<FU.mownBy;
      if(u<FU.pasture||cut)(this.grounds||(this.grounds=[])).push(u<FU.pasture?{kind:'meadow',graze:FU.graze,use:'pasture',
       poly:[[Math.max(fx0,-12),Math.max(fy0,-12)],[Math.min(fx1,S0+12),Math.max(fy0,-12)],[Math.min(fx1,S0+12),Math.min(fy1,S0+12)],[Math.max(fx0,-12),Math.min(fy1,S0+12)]]}:{kind:'grass',use:'mown',
       poly:[[Math.max(fx0,-12),Math.max(fy0,-12)],[Math.min(fx1,S0+12),Math.max(fy0,-12)],[Math.min(fx1,S0+12),Math.min(fy1,S0+12)],[Math.max(fx0,-12),Math.min(fy1,S0+12)]]});
     }
     if(!grown||!summer||c1-c0<20||d1-d0<20)continue;
     const pts=[[(c0+c1)/2,(d0+d1)/2],[c0,d0],[c1,d0],[c0,d1],[c1,d1]];
     if(pts.every(([x,y])=>{const c=cellAt(x,y);return c&&c.cover===COV.FARM&&!inWood(x,y);}))crops.push({x0:c0,y0:d0,x1:c1,y1:d1,seed:cseed});
    }
   }
  }
 }
 /* (Bare slopes 7.301) the blocks the window's crags have shed, each where it came to rest */
 if(S.layFallenRock)S.layFallenRock(this,L.cells,a,clearAt,inWin);
 /* (Bare slopes 7.301) the sangars of the War of the Passes, where men holding the pass built them */
 if(S.layOldSangars)S.layOldSangars(this,L.cells,a,clearAt,inWin);
 this.countryPlan={style:'THE WAR',lines,crops,bushAt:[],world:true,standards:lattice?standards:[],meadowBushes:lattice?meadowBushes:[]};
};
P.warFields=function(L     ,a     ){
 if(L.datum!=null)return this.warFieldsWorld(L,a);
 const COV=(globalThis.CinderWar&&CinderWar.COVER)||{FIELD:0,FOREST:1,MARSH:2,TOWN:3,WATER:4,ROUGH:5,FARM:6};
 const S0=L.size,rnd=stream(((L.x0*73856093)^(L.y0*19349663)^0x3a17)>>>0);
 const summer=L.biome==='summer',wet=L.biome==='thaw'||L.biome==='woodland';
 const lines       =[],crops=[];
 const segDist=(px     ,py     ,ax     ,ay     ,bx     ,by     )=>{const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy||1,t=C2(((px-ax)*dx+(py-ay)*dy)/l,0,1);return Math.hypot(px-ax-dx*t,py-ay-dy*t);};
 const nearRoad=(x     ,y     ,pad     )=>(L.roads||[]).some((r     )=>{for(let i=0;i<r.points.length-1;i++){const p0=r.points[i],p1=r.points[i+1];if(segDist(x,y,p0.x,p0.y,p1.x,p1.y)<(r.width||4)/2+pad)return true;}return false;});
 const inRiver=(x     ,y     ,pad     )=>(L.rivers||[]).some((rv     )=>{for(let i=0;i<rv.points.length-1;i++){const p0=rv.points[i],p1=rv.points[i+1];if(segDist(x,y,p0[0],p0[1],p1[0],p1[1])<rv.width/2+pad)return true;}return false;});
 const nearHouse=(x     ,y     ,pad     )=>(L.houses||[]).some((h     )=>Math.abs(x-h.x)<h.w/2+pad&&Math.abs(y-h.y)<h.d/2+pad)||(L.structures||[]).some((s     )=>Math.hypot(x-s.x,y-s.y)<8+pad);
 const nearMen=(x     ,y     )=>[0,1].some(t=>(L.sides[t]||[]).some((u     )=>Math.hypot(x-u.x,y-u.y)<16));
 const clearAt=(x     ,y     ,pad     )=>x>3&&y>3&&x<S0-3&&y<S0-3&&!nearRoad(x,y,pad)&&!inRiver(x,y,pad)&&!nearHouse(x,y,pad)&&!nearMen(x,y);
 /* (Bare slopes 7.301) as the world's layer: no hedge, bank or belt where nobody farms; the hill's rough ground not strewn */
 const steep=(x     ,y     )=>!!(S.tooSteepToFarm&&S.tooSteepToFarm(this,x,y));
 const steepRun=(x     ,y     ,horiz     )=>steep(x,y)||steep(x+(horiz?3:0),y+(horiz?0:3))||steep(x-(horiz?3:0),y-(horiz?0:3));
 const inWin=(x     ,y     ,m     )=>x>m&&y>m&&x<S0-m&&y<S0-m;
 const cell=new Map();for(const c of L.cells)cell.set(c.cx+':'+c.cy,c);
 const farm=(c     )=>c&&c.cover===COV.FARM,open=(c     )=>c&&c.cover===COV.FIELD;
 /* A boundary between two squares, from a to b: a belt of trees, or a hedge on a bank, with a gate. */
 const boundary=(ax     ,ay     ,bx     ,by     ,kind     )=>{
  const len=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/len,uy=(by-ay)/len,horiz=Math.abs(ux)>Math.abs(uy);
  const gate=len*(.25+rnd()*.5);
  if(kind==='belt'){
   const gaps=[];for(let t=0;t<len;t+=4){const x=ax+ux*t,y=ay+uy*t;if(!clearAt(x,y,4)||Math.abs(t-gate)<5||steep(x,y))gaps.push(horiz?x:y);}
   lines.push({a:[ax,ay],b:[bx,by],width:10+rnd()*4,rows:3,spacing:4.3,kinds:summer?['broadleaf','broadleaf','birch']:['birch','broadleaf','conifer'],gaps,gapW:4.4});
   return;
  }
  for(let t=3;t<len-3;t+=6){
   if(Math.abs(t+3-gate)<5)continue;
   const x=ax+ux*(t+3),y=ay+uy*(t+3);
   if(!clearAt(x,y,2.5)||steepRun(x,y,horiz))continue;
   const w=horiz?6:1.6,d=horiz?1.6:6;
   const bank=a.prop(x,y,w,d,1.05,'sand',600);if(bank)bank.fixture='bank';
   const hg=a.prop(x,y,horiz?6:1.1,horiz?1.1:6,2.7,'hedge',45);if(hg)hg.fixture='hedge';
  }
 };
 for(const c of L.cells){
  const right=cell.get((c.cx+1)+':'+c.cy),down=cell.get(c.cx+':'+(c.cy+1));
  const x1=c.x+c.s,y1=c.y+c.s;
  const edge=(other     ,ax     ,ay     ,bx     ,by     ,step     )=>{
   if(!(farm(c)||farm(other)||open(c)&&open(other)))return;
   const ax2=C2(ax,0,S0),ay2=C2(ay,0,S0),bx2=C2(bx,0,S0),by2=C2(by,0,S0);
   if(Math.hypot(bx2-ax2,by2-ay2)<20)return;
   if(farm(c)||farm(other)){
    if(wet)boundary(ax2,ay2,bx2,by2,'hedge');
    else if(((step+c.cx*3+c.cy*5)%(summer?2:3))===0)boundary(ax2,ay2,bx2,by2,'belt');
   }else if(rnd()<.18)boundary(ax2,ay2,bx2,by2,'belt');
  };
  edge(right,x1,c.y,x1,y1,c.cx);
  edge(down,c.x,y1,x1,y1,c.cy);
  /* Maize in some of the farmland in summer; rock and scrub on the rough ground. */
  if(farm(c)&&summer&&rnd()<.4){
   const x0=C2(c.x+8,4,S0-4),y0=C2(c.y+8,4,S0-4),xx=C2(x1-8,4,S0-4),yy=C2(y1-8,4,S0-4);
   if(xx-x0>20&&yy-y0>20&&!nearMen((x0+xx)/2,(y0+yy)/2))crops.push({x0,y0,x1:xx,y1:yy});
  }
  if(c.cover===COV.ROUGH){
   const hill=!!(S.roughIsHill&&S.roughIsHill(this,c,inWin));
   for(let k=0;k<6;k++){const x=c.x+rnd()*c.s,y=c.y+rnd()*c.s;if(!clearAt(x,y,2))continue;const w=1.4+rnd()*1.6,d=1.2+rnd()*1.4,h=.9+rnd()*1.1;if(hill)continue;const o=a.prop(x,y,w,d,h,'concrete',900);if(o)o.fixture='boulder';}
   for(let k=0;k<3;k++){const x=c.x+rnd()*c.s,y=c.y+rnd()*c.s;if(clearAt(x,y,2))this.zones.push({type:'grove',x,y,r:4+rnd()*4});}
   for(let k=0;k<4;k++)this.relief.push({x:c.x+rnd()*c.s,y:c.y+rnd()*c.s,r:6+rnd()*8,h:(rnd()<.5?-1:1)*(.6+rnd()*1.2)});
  }
 }
 if(S.layFallenRock)S.layFallenRock(this,L.cells,a,clearAt,inWin);
 /* (Bare slopes 7.301) the sangars of the War of the Passes, where men holding the pass built them */
 if(S.layOldSangars)S.layOldSangars(this,L.cells,a,clearAt,inWin);
 this.countryPlan={style:'THE WAR',lines,crops,bushAt:[]};
};
/* Maize or sunflowers (7.33): the battle's crop, a stand of stems (stands.js) as the wheat is, where it was a field of
   foliage discs of its own (a second crop model: discs 3.8 m across, 3.4 m apart, two metres and more whatever the
   date, the gaps between them a man's width of clear sight). Each field is one stand: its kind (two in three maize,
   EST), its height and leaf by the battle's date, its rows down the field's long side. The ground in a field that grows
   nothing (a track across it, a house and its yard, a wreck: `room`, the ground's own test, trees.js treeRoomWorld; not
   the men's, since corn stops nobody and grows where they stand) is asked once on a two-metre grid and is its holes: no drag, no rustle, no leaf and no ears drawn there. The date is the battle's
   (season.js); the trees go in before setup has kept it, so it is asked here the same way. */
const CROP_G=2;
P.countryCrops=function(crops     ,room     ){
 if(!crops||!crops.length||!this.standsOn||!S.standCropAt)return;
 const at=this.season||(S.seasonOf?S.seasonOf(this):null)||{month:7,day:15},least=(S.coastStandsModel&&S.coastStandsModel.n&&S.coastStandsModel.n.least)||.3;
 const W=this.map.w,H=this.map.h,gw=Math.ceil(W/CROP_G)+1,gh=Math.ceil(H/CROP_G)+1,hole=new Uint8Array(gw*gh),out       =[];
 const base=(this.operationSeed||this.seed||1)>>>0;
 crops.forEach((F     ,i     )=>{
  const seed=F.seed!=null?F.seed>>>0:(Math.imul(Math.round(F.x0)+1,73856093)^Math.imul(Math.round(F.y0)+1,19349663)^Math.imul(base,0x9e3779b1))>>>0;
  let hk=Math.imul(seed^(seed>>>16),0x45d9f3b);hk=Math.imul(hk^(hk>>>16),0x45d9f3b);hk=(hk^(hk>>>16))>>>0;
  const kind=hk/4294967296<1/3?'sunflower':'maize';
  const st=S.standCropAt(kind,at);if(!st||st.h<least)return;
  const x0=Math.max(0,F.x0),y0=Math.max(0,F.y0),x1=Math.min(W,F.x1),y1=Math.min(H,F.y1);if(x1-x0<4||y1-y0<4)return;
  for(let j=Math.floor(y0/CROP_G);j<=Math.min(gh-1,Math.floor(y1/CROP_G));j++)for(let k=Math.floor(x0/CROP_G);k<=Math.min(gw-1,Math.floor(x1/CROP_G));k++)
   if(!hole[j*gw+k]&&!room((k+.5)*CROP_G,(j+.5)*CROP_G))hole[j*gw+k]=1;
  out.push({id:'crop:'+(F.seed!=null?F.seed:i),kind,poly:[[F.x0,F.y0],[F.x1,F.y0],[F.x1,F.y1],[F.x0,F.y1]],height:st.h,density:st.stems,diameter:st.d,
   leaf:st.leaf,bend:true,rows:F.x1-F.x0>=F.y1-F.y0?0:Math.PI/2,holes:true,seed});
 });
 if(!out.length)return;
 this.standsOn(out,(x     ,y     )=>{const k=Math.floor(x/CROP_G),j=Math.floor(y/CROP_G);return k>=0&&j>=0&&k<gw&&j<gh&&hole[j*gw+k]===1;});
};
/* The country's trees are where the country puts them: no scatter of single trees across the fields. */
const baseScatter=P.treeScatterWanted;
if(baseScatter)P.treeScatterWanted=function(){return this.countryPlan?false:baseScatter.call(this);};
/* The rows of trees, the orchards and the tall crops go in after trees.js has grown the copses and the
   scattered trees (it starts from nothing), on a stream of their own. */
if(baseGrow)P.growTrees=function(){
 baseGrow.call(this);
 const C=this.countryPlan;if(!C||!this.makeTree)return;
 const rnd=stream(((this.operationSeed||this.seed||1)^0x7ee5)>>>0);
 const B=S.treeModel&&S.treeModel.biomes?(S.treeModel.biomes[(this.biome&&this.biome.key)||'summer']||S.treeModel.biomes.summer):{inLeaf:true,mix:{broadleaf:1}};
 const inLeaf=B.inLeaf!==false;
 /* (Crowns) a bush in leaf by the day's share (trees.js leafShare), 1.3 in full leaf and 0.75 its bare twigs */
 const frC=this.leafShare?this.leafShare(B):inLeaf?1:0;
 const roomIx=this.treeRoomIndex?this.treeRoomIndex():null;   // nothing moves while the belts go in (trees.js)
 const ok=(x     ,y     )=>this.treeRoom?this.treeRoom(x,y,.3,roomIx):true;
 /* Not on top of a tree already there: asked of the trees near it through the bucket index (Engine 6.0), not of
    every tree on the map, which in a forest at 2 km is two hundred thousand of them. Same test, same answer. */
 const treeIx=S.boxIndex?S.boxIndex((t     ,e     )=>{e[0]=e[2]=t.x;e[1]=e[3]=t.y;}):null;
 const crowded=(x     ,y     )=>{const test=(t     )=>Math.abs(t.x-x)<2.4&&Math.abs(t.y-y)<2.4;return treeIx?treeIx.any(this.trees,x-2.9,y-2.9,x+2.9,y+2.9,test):this.trees.some(test);};
 const plant=(x     ,y     ,kind     )=>{if(!ok(x,y))return;if(crowded(x,y))return;this.makeTree(x,y,kind,rnd,B);};
 const bush=(x     ,y     ,big     )=>{if(this.treeRoom&&!this.treeRoom(x,y,0,roomIx))return;const r=big?1.1+rnd()*.8:.7+rnd()*.5;
  this.foliage.push({id:this.foliage.length,x,y,r,z0:0,z1:(big?1.4:.9)+rnd()*.6,density:(.75+.55*frC)*(.8+rnd()*.4),bush:true,gone:false,shape:3});};
 if(C.world){
  /* (The world 7.20) The world's belts and crops: each on the run of draws of its own seed, every draw made before the
     thing is tested, room asked of the ground alone (treeRoomWorld): the same trees through any window. */
  const room=(x     ,y     ,r     )=>this.treeRoomWorld?this.treeRoomWorld(x,y,r,roomIx):ok(x,y);
  const crowded10=(x     ,y     )=>{const test=(t     )=>Math.abs(Math.round((t.x-x)*10))<24&&Math.abs(Math.round((t.y-y)*10))<24;return treeIx?treeIx.any(this.trees,x-2.9,y-2.9,x+2.9,y+2.9,test):this.trees.some(test);};
  for(const L of C.lines){
   const rl=stream(L.seed);
   const [ax,ay]=L.a,[bx,by]=L.b,len=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/len,uy=(by-ay)/len,px=-uy,py=ux,rows=L.rows||1;
   for(let t=0;t<len;t+=L.spacing){
    const along=ax+ux*t,alongY=ay+uy*t,abs=Math.abs(ux)>=Math.abs(uy)?along:alongY;
    const gap=(L.gaps||[]).some((gp     )=>Math.abs(gp-abs)<(L.gapW||6)/2+1);
    for(let r=0;r<rows;r++){
     const off=(rows>1?(r/(rows-1)-.5):0)*(L.width-3),jx=(rl()-.5)*1.4,jy=(rl()-.5)*1.4,ts=Math.floor(rl()*4294967296)>>>0;
     const x=Math.round((along+px*off+jx)*10)/10,y=Math.round((alongY+py*off+jy)*10)/10;
     /* (crowding counted in whole tenths of a metre, as trunks stand: trees.js worldCopse says why) */
     if(gap||!room(x,y,.3)||crowded10(x,y))continue;
     this.makeTree(x,y,L.kinds[(r+Math.floor(t/9))%L.kinds.length],stream(ts),B);
    }
    if(L.width>6)for(let k=0;k<3;k++){
     const off=(rl()-.5)*(L.width-1),big=rl()<.6,r=big?1.1+rl()*.8:.7+rl()*.5,top=(big?1.4:.9)+rl()*.6,dens=.8+rl()*.4,x=along+px*off,y=alongY+py*off;
     if(gap||!room(x,y,0))continue;
     this.foliage.push({id:this.foliage.length,x,y,r,z0:0,z1:top,density:(.75+.55*frC)*dens,bush:true,gone:false,shape:3});
    }
   }
  }
  /* (Green) the hedges' standards and the meadows' bushes */
  for(const s of C.standards||[]){if(!room(s.x,s.y,.3)||crowded10(s.x,s.y))continue;this.makeTree(Math.round(s.x*10)/10,Math.round(s.y*10)/10,s.kind,stream(s.seed),B);}
  for(const b of C.meadowBushes||[]){if(!room(b.x,b.y,0))continue;const rb=stream(b.seed),r=b.big?1.1+rb()*.9:.7+rb()*.5,top=(b.big?1.5:.9)+rb()*.7;
   this.foliage.push({id:this.foliage.length,x:b.x,y:b.y,r,z0:0,z1:top,density:(.75+.55*frC)*(.8+rb()*.4),bush:true,gone:false,shape:3});}
  this.countryCrops(C.crops,(x     ,y     )=>room(x,y,0));
  this.markCrushable&&this.markCrushable();
  this.rebuildSpatial();
  this.rebuildFoliage&&this.rebuildFoliage();
  return;
 }
 for(const L of C.lines){
  if(L.orchard){
   for(let x=L.x0;x<=L.x1;x+=L.spacing)for(let y=L.y0;y<=L.y1;y+=L.spacing)plant(x+(rnd()-.5)*.8,y+(rnd()-.5)*.8,L.kinds[0]);
   continue;
  }
  const [ax,ay]=L.a,[bx,by]=L.b,len=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/len,uy=(by-ay)/len,px=-uy,py=ux;
  for(let t=0;t<len;t+=L.spacing){
   const along=ax+ux*t,alongY=ay+uy*t,abs=Math.abs(ux)>=Math.abs(uy)?along:alongY;
   if((L.gaps||[]).some((gp     )=>Math.abs(gp-abs)<(L.gapW||6)/2+1))continue;
   for(let r=0;r<(L.rows||1);r++){
    const off=((L.rows||1)>1?(r/((L.rows||1)-1)-.5):0)*(L.width-3);
    plant(along+px*off+(rnd()-.5)*1.4,alongY+py*off+(rnd()-.5)*1.4,L.kinds[(r+Math.floor(t/9))%L.kinds.length]);
   }
   /* The thorn under the trees: a belt is a wall of undergrowth as well as a line of trunks. */
   if(L.width>6){for(let k=0;k<3;k++){const off=(rnd()-.5)*(L.width-1);bush(along+px*off,alongY+py*off,rnd()<.6);}}
  }
 }
 this.countryCrops(C.crops,(x     ,y     )=>this.treeRoomWorld?this.treeRoomWorld(x,y,0,roomIx):this.treeRoom?this.treeRoom(x,y,0,roomIx):true);
 this.markCrushable&&this.markCrushable();
 this.rebuildSpatial();
 this.rebuildFoliage&&this.rebuildFoliage();
};
})();
