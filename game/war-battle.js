/* GENERATED from src/war-battle.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The War 4.0 — any fight in the war, fought out man by man on the ground where it happened.

   The war's own fighting model (war-combat.js) settles an engagement in minutes of arithmetic. This is the
   other way: the engagement, at the place on the map where it is, becomes a battle for the simulation —
   the same ground and the same men.

     THE GROUND    A square of the world a few hundred metres across, centred on the fight: its rises and
                   hollows from the world's own heights, its woods as copses, its town as houses with
                   rooms and windows, its roads, the river if one runs through it (a channel of water
                   nobody wades but at the bridge), and every work either side has built there — trench
                   parapets, foxholes, bunkers and pillboxes with slits, wire belts, minefields, tank traps,
                   the stacked crates of a dump.
     THE MEN       Each side's engaged units, every fit man by name, with his training (and his skills,
                   if he has fought like this before), each unit a section, placed where the unit was —
                   the attackers coming in from their side, the holders on their position.
     THE HOUR      Day, dusk or night, and the weather, as they are in the war at that moment.

   And back again when it is over: who was killed, who was wounded (to be carried back along the war's
   casualty chain), what each man learned and how many he hit, how many rounds the units fired, which side
   broke — and the war carries on from there.

   This file is part of the simulation's stack (it registers a ground and wraps setup); the screen that
   offers the choice and launches it is war-ui.js. */
(function(root){
'use strict';
const W=root.CinderWar;
if(!W)return;
const clamp=W.clamp;

/* ---- the world side: what is at the place --------------------------------------------------------- */

const ROLE_MAP     ={RIFLE:'RIFLE',MG:'MG',GRENADIER:'GRENADIER',MEDIC:'MEDIC',AT:'AT',ENGINEER:'ENGINEER',SCOUT:'SCOUT',MARKSMAN:'MARKSMAN',SUPPLY:'RIFLE',MORTAR:'RIFLE'};
W.BATTLE={size:320,maxSquads:10,menPerSquad:8,minGap:110};

/* (The country at scale) The world's woods by their own outline. The world says what each hundred-metre square of it
   is; a wood laid as a disc of trees at the middle of each square of forest (44 m across a 100 m square) was a wood of
   polka dots, which a window of a kilometre shows plainly. A place is in a wood when the wood-or-not of the four square
   centres round it, blended by how near it is to each (bilinear: 1 at a forest square's centre, 0 at another's, a half
   on the line between the two), and the ground's own noise in the world's metres (amp at `edge` metres, ampFine at
   `fine`), comes to more than a half: so a wood's edge is the line halfway between its squares and the rest, ragged
   by tens of metres, and the same through every window. Off, the woods are the discs. */
W.woodModel=W.woodModel||{on:true,edge:45,amp:.5,fine:14,ampFine:.15};
/* (The country at scale) The world's fields as fields (laid by country.js warFieldsWorld): a hundred-metre square of
   farm boxed in by its own hedge or belt was a field system of graph paper, which a window of a kilometre shows plainly.
   The world's farmland is cut into blocks by columns of uneven width (fx, each line moved up to `jitter` of it either
   way) and, within each column, rows of uneven depth (fy, moved the same way, each column's its own: the boundaries of
   one column do not meet the next's, as fields do not); a block of hedged country is cut again into `split` fields
   (strips across its longer side), and open country keeps its blocks whole or halved. Hedges on banks bound the fields
   of hedged country; in open country a line of trees stands along every `beltX`-th column line and every `beltY`-th
   row line (a shelterbelt), and nothing else does. Every line has its gate. All of it from the world's own hash of each
   line, so the same through every window; square to the map, as everything built in the battle is (a box). EST: blocks
   7.5 hectares, hedged fields 1.5 to 3.5, open 3.7 to 7.5. */
W.fieldModel=W.fieldModel||{on:true,fx:300,fy:250,jitter:.3,splitHedged:[2,5],splitOpen:.45,beltX:2,beltY:3,gate:5,inset:6,grown:.4};
/* (Green) a field of grass by its use (country.js): a share grazed short, and of the rest a share mown once the date's
   green is under mownBy (the hay made from late June, EST); the others stand for hay */
W.fieldUseModel=W.fieldUseModel||{on:true,pasture:.4,mown:.5,mownBy:.72,graze:.12};
/* (Green) a hedge's standards, one every `every` metres (EST, an old hedgerow's oak and ash), a bush at its foot at a
   share `bush` of its six-metre lengths, and up to `field` bushes in a field left for hay or rough grazing */
W.hedgeTreeModel=W.hedgeTreeModel||{on:true,every:[18,42],bush:.12,field:3};
/* (The country at scale) The world's towns as places. A town was its radius squared over 9,000 houses (five in a
   village, twenty in a town) dropped anywhere in its circle as four walls and a partition, the road through it or not.
   Now each is laid out as a place is (W.townPlan): its streets first, a cross through its middle (the main street,
   `main` metres wide) and `lines` more each way at a block's spacing (`block`, uneven), each running the chord of its
   own share of the circle so that the town's edge is ragged; then a lot after a lot along both sides of every street,
   narrower and closer built near the middle (`zones`: up to its share of the radius, the frontage, how far back from
   the street, and how likely a lot is built), what stands on it by how near the middle it is (`uses`); a square kept
   open at the middle (`square`) with the church on it. Every building is planned with its rooms, doors, windows and
   furniture by the district's own planner (district-gen.js planBuilding, raiseBuilding), from its own seed. The whole
   town is worked out each time from the world's hash of it, so it is the same through every window, and only what
   stands wholly in a window is raised. The world's own roads through it are kept as they run, and nothing is built
   on them or in a river. Square to the map, as every building in the battle is. EST throughout. */
W.townModel=W.townModel||{on:true,
 kinds:{village:{lines:1,block:[72,104],main:6,lane:4.5,square:16,church:1,school:0,works:0},
  town:{lines:3,block:[64,90],main:7,lane:5,square:22,church:1,school:1,works:.06},
  works:{lines:3,block:[78,112],main:7,lane:5.5,square:20,church:1,school:1,works:.35},
  city:{lines:5,block:[60,84],main:7.5,lane:5.5,square:28,church:2,school:2,works:.12}},
 zones:[{q:.3,front:[9,15],back:[1,3],built:.95},{q:.65,front:[13,20],back:[3,6],built:.8},{q:1.01,front:[17,28],back:[5,10],built:.45}],
 uses:[{q:.3,mix:[['house',.45],['apartment',.3],['office',.2],['courtyard',.05]]},
  {q:.65,mix:[['house',.8],['apartment',.1],['courtyard',.05],['warehouse',.05]]},
  {q:1.01,mix:[['house',.82],['courtyard',.1],['warehouse',.08]]}],
 sizes:{house:[[8,12],[7,10]],apartment:[[18,26],[10,13]],office:[[14,22],[11,15]],school:[[20,28],[14,18]],church:[[18,24],[10,13]],
  courtyard:[[18,24],[16,22]],warehouse:[[16,24],[11,16]],factory:[[22,32],[15,22]]}};
/* (The country at scale) A road or a railway of the world as it runs. The world finds its roads on its hundred-metre
   squares, so a road was the lines between the centres of its squares, turning in eighths of a circle at a square's
   centre: a staircase of 45-degree bends, plain on a map a kilometre wide. Its corners are now cut `cuts` times over
   (Chaikin: each run replaced by the points a quarter and three quarters along it, as the rivers' courses are), which
   bends it through a curve as a road is made to bend, and the line then kept to the points that matter (no point left
   out lies more than `keep` metres from the line drawn without it: Douglas and Peucker). Worked out once for the whole
   road, so the same line through every window; the bridges are laid where this line crosses the river. */
W.roadModel=W.roadModel||{on:true,cuts:4,keep:.25};
const ROAD_LINES=new WeakMap();
W.roadLine=function(map     ,way     ,key     ){
 let m=ROAD_LINES.get(map);if(!m)ROAD_LINES.set(map,m=new Map());
 let p=m.get(key);if(p)return p;
 const R=map.cell;p=way.cells.map((c     )=>[(c%map.gw)*R+R/2,Math.floor(c/map.gw)*R+R/2]);
 for(let k=0;k<W.roadModel.cuts;k++){if(p.length<3)break;const o=[p[0]];for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]);}o.push(p[p.length-1]);p=o;}
 const tol=W.roadModel.keep,keep=new Uint8Array(p.length);keep[0]=keep[p.length-1]=1;
 const stack=[[0,p.length-1]];
 while(stack.length){const [i,j]     =stack.pop();if(j-i<2)continue;const a=p[i],b=p[j],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;
  let far=-1,fd=tol;for(let k=i+1;k<j;k++){const d=Math.abs((p[k][0]-a[0])*dy-(p[k][1]-a[1])*dx)/l;if(d>fd){fd=d;far=k;}}
  if(far>=0){keep[far]=1;stack.push([i,far],[far,j]);}}
 p=p.filter((q     ,k     )=>keep[k]);
 m.set(key,p);return p;
};
/* (The roads' network) The world's roads as one network, laid once. The war finds each road between two towns on its
   hundred-metre squares, and a road found later runs on an earlier one where it can (war-world.js routeCost), so the
   roads share squares; but each was laid in the window as a line of its own, smoothed on its own. Where two shared a
   stretch the stretch was laid twice, and at each end of it the two lines, each cut by its own neighbours, came apart
   as a Y of two roads side by side and met nothing at a point. Now the squares and their links are one graph: a square
   where a road ends, or where one, three or more links meet, is a junction, and between junctions a road is a run of
   squares. At a junction the two runs that go on most nearly straight (and are of the bigger roads) are one road
   through it, smoothed as one, so it bends through the junction as it bends anywhere; a run left over is a road that
   comes to it and ends there, on the line of the road it meets, its last `tee` metres turned to meet it square (a lane
   joins a road at a T, not along it). Each road is of the biggest class of the war's roads that run on it. Worked out
   once a map; the window lays what crosses it; the bridges are found on these lines. */
W.roadNetModel=W.roadNetModel||{on:true,tee:45,straight:-.5};
/* (The roads' network) a town's streets' ends (W.townPlan) and its streets as streets: a pavement each side by the kind
   of place (EST: none in a village, whose lanes have their verges), kerbed; the world's road through it a street there */
W.townStreetModel=W.townStreetModel||{on:true,meet:45,track:60,pave:{village:0,town:2,works:2,city:2.5},inside:.9};
/* (Lived in) a town's plots and what is on them (W.townPlan, the layout's ground): a lot's garden behind its house, by
   how near the middle it is (`garden`: metres, the core's yards to the outskirts' long gardens, EST); a front garden where
   the house stands back from its pavement by `frontMin` and more */
W.townLifeModel=W.townLifeModel||{on:true,garden:[[3,6],[8,16],[12,26]],frontMin:1.6};
const ROAD_NETS=new WeakMap();
const RANK     ={track:1,road:2,highway:3},RANKCLS=[null,'track','road','highway'];
W.roadWidth=(cls     )=>cls==='highway'?7:cls==='road'?5.5:3.5;
function chaikinDP(p     ,cuts     ,tol     ){
 for(let k=0;k<cuts;k++){if(p.length<3)break;const o=[p[0]];for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]);}o.push(p[p.length-1]);p=o;}
 const keep=new Uint8Array(p.length);keep[0]=keep[p.length-1]=1;const stack=[[0,p.length-1]];
 while(stack.length){const [i,j]     =stack.pop();if(j-i<2)continue;const a=p[i],b=p[j],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;
  let far=-1,fd=tol;for(let k=i+1;k<j;k++){const d=Math.abs((p[k][0]-a[0])*dy-(p[k][1]-a[1])*dx)/l;if(d>fd){fd=d;far=k;}}
  if(far>=0){keep[far]=1;stack.push([i,far],[far,j]);}}
 return p.filter((q     ,k     )=>keep[k]);
}
/* the nearest point of a line to (x, y): its place, the run it is on, and the run's way (unit) */
function nearOn(line     ,x     ,y     ){
 let best=null,bd=Infinity;
 for(let i=0;i+1<line.length;i++){const a=line[i],b=line[i+1],dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy||1,t=clamp(((x-a[0])*dx+(y-a[1])*dy)/l2,0,1),px=a[0]+dx*t,py=a[1]+dy*t,d=Math.hypot(px-x,py-y);
  if(d<bd){bd=d;const l=Math.sqrt(l2);best={x:px,y:py,d,i,ux:dx/l,uy:dy/l};}}
 return best;
}
W.roadNet=function(map     ){
 let N=ROAD_NETS.get(map);if(N)return N;
 const RN=W.roadNetModel,R=map.cell,gw=map.gw,adj=new Map(),lk=new Map(),ends=new Set();
 const key=(a     ,b     )=>a<b?a+':'+b:b+':'+a,at=(c     )=>[(c%gw)*R+R/2,Math.floor(c/gw)*R+R/2];
 for(const rd of map.roads){const cs=rd.cells;if(!cs||cs.length<2)continue;ends.add(cs[0]);ends.add(cs[cs.length-1]);
  for(let i=1;i<cs.length;i++){const a=cs[i-1],b=cs[i];if(a===b)continue;
   (adj.get(a)||adj.set(a,new Set()).get(a)).add(b);(adj.get(b)||adj.set(b,new Set()).get(b)).add(a);
   const k=key(a,b),L=lk.get(k)||{rank:0,ids:[]};L.rank=Math.max(L.rank,RANK[rd.cls]||1);L.ids.push(rd.id);lk.set(k,L);}}
 const node=(c     )=>adj.get(c).size!==2||ends.has(c);
 /* the runs between junctions */
 const runs       =[],seen=new Set(),runsAt=new Map();
 const addRun=(r     )=>{runs.push(r);for(const [c,end] of [[r.cells[0],0],[r.cells[r.cells.length-1],1]])(runsAt.get(c)||runsAt.set(c,[]).get(c)).push({r,end});};
 for(const [c,s] of adj){if(!node(c))continue;
  for(const n of s){if(seen.has(key(c,n)))continue;
   const cells=[c];let prev=c,cur=n,rank=0;
   for(;;){const k=key(prev,cur);seen.add(k);rank=Math.max(rank,lk.get(k).rank);cells.push(cur);if(node(cur))break;
    let nx=null;for(const m of adj.get(cur))if(m!==prev){nx=m;break;}if(nx==null)break;prev=cur;cur=nx;}
   addRun({id:runs.length,cells,rank});}}
 /* a ring of squares with no junction on it (a road round on itself) is a run from any of its squares */
 for(const [c,s] of adj){for(const n of s){if(seen.has(key(c,n)))continue;
  const cells=[c];let prev=c,cur=n,rank=0;
  for(;;){const k=key(prev,cur);seen.add(k);rank=Math.max(rank,lk.get(k).rank);cells.push(cur);if(cur===c)break;
   let nx=null;for(const m of adj.get(cur))if(m!==prev&&!seen.has(key(cur,m))){nx=m;break;}if(nx==null)break;prev=cur;cur=nx;}
  addRun({id:runs.length,cells,rank});}}
 /* at each junction, which two runs go on through it: most nearly straight first, the bigger roads before the smaller */
 const outDir=(r     ,end     )=>{const cs=end?r.cells.slice().reverse():r.cells,p0=at(cs[0]),p1=at(cs[Math.min(cs.length-1,3)]),dx=p1[0]-p0[0],dy=p1[1]-p0[1],l=Math.hypot(dx,dy)||1;return[dx/l,dy/l];};
 const pair=new Map();
 for(const [c,list] of runsAt){
  if(list.length<2)continue;
  const cand=[];
  for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const A=list[i],B=list[j];if(A.r===B.r)continue;
   const a=outDir(A.r,A.end),b=outDir(B.r,B.end),cs=a[0]*b[0]+a[1]*b[1];
   /* through it: within 60 degrees of straight on; a square where only two runs meet (a road's end on the way to the next
      town) always goes on */
   if(cs<=RN.straight||list.length===2)cand.push({A,B,score:cs-.4*Math.min(A.r.rank,B.r.rank)});}
  cand.sort((p,q)=>p.score-q.score);
  const used=new Set();
  for(const {A,B} of cand){if(used.has(A)||used.has(B))continue;used.add(A);used.add(B);pair.set(A.r.id+':'+A.end,B);pair.set(B.r.id+':'+B.end,A);}
 }
 /* the roads: runs chained through their pairs, broken where the class changes */
 const ways       =[],done=new Set();
 const chain=(start     )=>{
  /* back to the start of its chain first, then forward */
  let r=start,end=0,guard=0;
  for(;;){const p=pair.get(r.id+':'+end);if(!p||p.r===start||guard++>runs.length)break;r=p.r;end=p.end?0:1;}
  const parts=[];let cur=r,inEnd=end;guard=0;
  for(;;){if(done.has(cur.id))break;done.add(cur.id);parts.push({r:cur,rev:inEnd===1});
   const outEnd=inEnd?0:1,p=pair.get(cur.id+':'+outEnd);if(!p||done.has(p.r.id)||guard++>runs.length)break;cur=p.r;inEnd=p.end;}
  let seg=null;
  for(const {r,rev} of parts){const cs=rev?r.cells.slice().reverse():r.cells;
   if(!seg||seg.rank!==r.rank){if(seg)ways.push(seg);seg={rank:r.rank,cells:cs.slice(),runs:[r.id]};}
   else{for(let i=1;i<cs.length;i++)seg.cells.push(cs[i]);seg.runs.push(r.id);}}   /* (a cell at a time: a run grows with the map) */
  if(seg)ways.push(seg);
 };
 for(const r of runs)if(!done.has(r.id))chain(r);
 for(const w of ways){w.cls=RANKCLS[w.rank]||'track';w.width=W.roadWidth(w.cls);w.cellSet=new Set(w.cells);
  w.line=chaikinDP(w.cells.map(at),W.roadModel.cuts,W.roadModel.keep);}
 /* a road that ends where another goes on: its end on the other's line, its last stretch turned to meet it square */
 const T=RN.tee;
 for(const w of ways)for(const end of [0,1]){
  const c=end?w.cells[w.cells.length-1]:w.cells[0];if(adj.get(c).size<3)continue;
  const other     =ways.find(o=>o!==w&&o.cellSet.has(c)&&o.cells[0]!==c&&o.cells[o.cells.length-1]!==c);if(!other)continue;
  const L=end?w.line.slice().reverse():w.line,p=L[0],q=nearOn(other.line,p[0],p[1]);if(!q)continue;
  let nx=-q.uy,ny=q.ux;const far=L[Math.min(L.length-1,2)];if((far[0]-q.x)*nx+(far[1]-q.y)*ny<0){nx=-nx;ny=-ny;}
  const keep=[];let run=0;for(let i=1;i<L.length;i++){run+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);if(run>T)keep.push(L[i]);}
  const out=[[q.x,q.y],[q.x+nx*T*.35,q.y+ny*T*.35],[q.x+nx*T*.7,q.y+ny*T*.7]].concat(keep.length?keep:[L[L.length-1]]);
  const sm=chaikinDP(out,2,W.roadModel.keep);sm[0]=[q.x,q.y];
  w.line=end?sm.reverse():sm;w.tee=(w.tee||0)+1;
 }
 N={ways,runs:runs.length,shared:[...lk.values()].filter(L=>L.ids.length>1).length};
 ROAD_NETS.set(map,N);return N;
};
/* (Switchbacks) The world's roads laid again over a battle's window on its country made at 10 m (landform.ts
   W.landformFine). The world finds its roads on 100 m squares, and a road up a hillside steeper than its class is built
   at winds up it in bends a square cannot hold: laid on the squares' line it ran straight up the hill, 50 to 70 % on the
   high pass's faces. Over the window, each road's line is cut into stretches that stay where they are (through a town,
   where it is a street; over a bridge and `bridge` metres either side, where its line is the bridge's; and `junction`
   metres either side of where another road ends on it) and stretches between them that are free. A free stretch whose
   grade, as a wheel feels it on its bed (the ground along it smoothed `sigma` metres, as S.roadBeds lays it), stays within
   `keepAt` of its class's (war-world.ts W.roadGradeModel) keeps its line; any other is laid again, the way of least cost
   over the 10 m country within `corridor` metres of its line: each step of 16 ways (the 8 and the knight's moves, for
   gentle slants across a slope) costing its length times 1 + (grade / the class's grade)^`pow`, none steeper than `hard`
   times the class's grade, none over a river. Where the grade can be held only by winding, the least cost winds, in
   hairpins. Smoothed (Chaikin, `cuts` times) and kept to the points that matter (`keep` m: Douglas and Peucker). Each
   road's runs over the country are returned (world metres), the same for the same window. `on` false: as before.
   turn, bend: the most a step of the way turns (degrees), and what a turn that sharp costs (metres of road; a lesser
   turn by the square of its share): a 45 degree turn in a 10 m step bends round 13 m, a hairpin's radius (EST: mountain
   road hairpins 10 to 15 m at the inside).
   hard2: where no way is found at `hard` times the grade, the steepest step tried again (a road the country leaves no
   room to wind holds to its grade where it can and climbs steeper where it must).
   hold, earth: the most a road laid again climbs, times its class's grade, its levels held to it by its bed's cuttings
   and embankments, but never more than `earth` metres off the country smoothed under it (where the country climbs
   faster for longer than that allows, so does the road).
   cut, fill: the slopes (rise over run) such a road's cuttings and embankments stand at, on its bed: a hillside road is
   cut into rock and broken ground that stands at 1 in 0.8 (EST: road cuttings 1 in 0.5 in sound rock to 1 in 1.5 in
   soil), and its fill tipped over the edge at 1 in 1.5, the rest angle of tipped spoil (EST). */
W.roadFineModel=W.roadFineModel||{on:true,corridor:300,pow:4,hard:3,keepAt:1.25,bridge:40,junction:15,sigma:11,cuts:3,keep:.5,cut:1.2,fill:.67,turn:46,bend:6,hold:1.25,hard2:5,earth:6};
const ROAD_FINE=new WeakMap();
const FINE_MOVES=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1],[2,1],[2,-1],[-2,1],[-2,-1],[1,2],[1,-2],[-1,2],[-1,-2]];
const FINE_ANG=FINE_MOVES.map(([i,j])=>Math.atan2(j,i));
W.roadFineNet=function(map     ,NET     ,FW     ,x0        ,y0        ,S        ){
 const RF=W.roadFineModel,RGM=W.roadGradeModel;
 if(!RF||!RF.on||!FW||!NET||!RGM)return null;
 let mm=ROAD_FINE.get(map);if(!mm)ROAD_FINE.set(map,mm=new Map());
 const ck=x0+':'+y0+':'+S;let out=mm.get(ck);if(out)return out;
 out=new Map();mm.set(ck,out);
 const gw=FW.gw,gh=FW.gh,ox=FW.ox,oy=FW.oy,CF=FW.cell,z=FW.z,N=gw*gh;
 const X0=ox+2*CF,X1=ox+(gw-2)*CF,Y0=oy+2*CF,Y1=oy+(gh-2)*CF;
 const cellOf=(x        ,y        )=>Math.floor((y-oy)/CF)*gw+Math.floor((x-ox)/CF);
 const cx=(c        )=>ox+(c%gw+.5)*CF,cy=(c        )=>oy+(Math.floor(c/gw)+.5)*CF;
 const segD=(px        ,py        ,a     ,b     )=>{const dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy||1,t=clamp(((px-a[0])*dx+(py-a[1])*dy)/l2,0,1);return Math.hypot(px-a[0]-dx*t,py-a[1]-dy*t);};
 /* the rivers' water, which a road crosses only on its bridges */
 const wet=new Uint8Array(N);
 for(const rv of map.rivers||[]){const P=(rv.points||[]).map((p     )=>Array.isArray(p)?p:[p.x,p.y]),r=(rv.width||20)/2+5;
  for(let k=0;k+1<P.length;k++){const a=P[k],b=P[k+1];
   const i0=Math.max(0,Math.floor((Math.min(a[0],b[0])-r-ox)/CF)),i1=Math.min(gw-1,Math.ceil((Math.max(a[0],b[0])+r-ox)/CF)),j0=Math.max(0,Math.floor((Math.min(a[1],b[1])-r-oy)/CF)),j1=Math.min(gh-1,Math.ceil((Math.max(a[1],b[1])+r-oy)/CF));
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(segD(ox+(i+.5)*CF,oy+(j+.5)*CF,a,b)<=r)wet[j*gw+i]=1;}}
 /* where a stretch must stay: the points where a road ends on another, the bridges, the towns */
 const tees       =[];for(const w of NET.ways)if(w.tee)tees.push(w.line[0],w.line[w.line.length-1]);
 const bridges=(map.bridges||[]).filter((b     )=>!b.rail);
 const TSM=W.townStreetModel,towns=(map.towns||[]).filter((t     )=>t.x>X0-t.radius&&t.x<X1+t.radius&&t.y>Y0-t.radius&&t.y<Y1+t.radius);
 const inTown=(x        ,y        )=>towns.some((t     )=>Math.hypot(x-t.x,y-t.y)<t.radius*(TSM?TSM.inside:.9)+RF.junction);
 /* the grade a wheel feels along a stretch: the ground every 2 m, smoothed along it as the road's bed is, over 10 m */
 const bedMax=(P       )=>{const xs          =[],ys          =[];
  for(let k=0;k+1<P.length;k++){const a=P[k],b=P[k+1],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2));for(let m=0;m<n;m++){xs.push(a[0]+(b[0]-a[0])*m/n);ys.push(a[1]+(b[1]-a[1])*m/n);}}
  xs.push(P[P.length-1][0]);ys.push(P[P.length-1][1]);
  const h=xs.map((x,i)=>FW.hAt(x,ys[i])),K=Math.ceil(RF.sigma*1.5),sm=h.map((_,i)=>{let s=0,w=0;for(let k=-K;k<=K;k++){const j=i+k;if(j<0||j>=h.length)continue;const q=Math.exp(-(2*k)*(2*k)/(2*RF.sigma*RF.sigma));s+=h[j]*q;w+=q;}return s/w;});
  let g=0;for(let i=0;i+5<sm.length;i+=5){let l=0;for(let k=i;k<i+5;k++)l+=Math.hypot(xs[k+1]-xs[k],ys[k+1]-ys[k]);if(l>1)g=Math.max(g,Math.abs(sm[i+5]-sm[i])/l);}
  return g;};
 /* the least-cost way over the 10 m country from a to b within the corridor round the stretch P */
 const lay=(P       ,gm        ,hardG        )=>{
  let bx0=Infinity,bx1=-Infinity,by0=Infinity,by1=-Infinity;for(const p of P){bx0=Math.min(bx0,p[0]);bx1=Math.max(bx1,p[0]);by0=Math.min(by0,p[1]);by1=Math.max(by1,p[1]);}
  const C=RF.corridor,I0=Math.max(1,Math.floor((bx0-C-ox)/CF)),I1=Math.min(gw-2,Math.ceil((bx1+C-ox)/CF)),J0=Math.max(1,Math.floor((by0-C-oy)/CF)),J1=Math.min(gh-2,Math.ceil((by1+C-oy)/CF));
  const bw=I1-I0+1,bh=J1-J0+1,n=bw*bh,ok=new Uint8Array(n);
  const loc=(c        )=>{const i=c%gw-I0,j=Math.floor(c/gw)-J0;return i<0||j<0||i>=bw||j>=bh?-1:j*bw+i;};
  for(let j=J0;j<=J1;j++)for(let i=I0;i<=I1;i++){const px=ox+(i+.5)*CF,py=oy+(j+.5)*CF;let d=Infinity;for(let k=0;k+1<P.length&&d>C;k++)d=Math.min(d,segD(px,py,P[k],P[k+1]));if(d<=C&&!wet[j*gw+i])ok[(j-J0)*bw+(i-I0)]=1;}
  const a=cellOf(P[0][0],P[0][1]),b=cellOf(P[P.length-1][0],P[P.length-1][1]),la=loc(a),lb=loc(b);if(la<0||lb<0)return null;ok[la]=ok[lb]=1;
  /* each state a cell and the way the road is going there (one of the 16), so that a step turns it no more than `turn`
     and each turn costs (`bend` metres a `turn`, by the square): a road bends round a radius, it does not zigzag. It had
     been a cell alone, and the least cost up a hillside was a ladder of legs 15 m long, each at its grade, turned 140
     degrees at every rung, the whole going straight up the hill (a turn of 45 degrees in a 10 m step is a bend of 13 m
     radius: four of them, a hairpin) */
  const NM=FINE_MOVES.length,TURN=RF.turn*Math.PI/180,wrap=(x        )=>{while(x>Math.PI)x-=2*Math.PI;while(x<-Math.PI)x+=2*Math.PI;return x;};
  const g=new Float64Array(n*NM).fill(Infinity),from=new Int32Array(n*NM).fill(-1),done=new Uint8Array(n*NM);
  let HC=new Int32Array(1024),HK=new Float64Array(1024),hn=0;
  const push=(c        ,v        )=>{if(hn===HC.length){const a=new Int32Array(hn*2),b=new Float64Array(hn*2);a.set(HC);b.set(HK);HC=a;HK=b;}
   let k=hn++;while(k>0){const p=(k-1)>>1;if(HK[p]<=v)break;HC[k]=HC[p];HK[k]=HK[p];k=p;}HC[k]=c;HK[k]=v;};
  const pop=()=>{const top=HC[0],lc=HC[--hn],lv=HK[hn];let k=0;
   for(;;){const l=2*k+1;if(l>=hn)break;const r=l+1,m=r<hn&&HK[r]<HK[l]?r:l;if(HK[m]>=lv)break;HC[k]=HC[m];HK[k]=HK[m];k=m;}HC[k]=lc;HK[k]=lv;return top;};
  const tx=cx(b),ty=cy(b),h0=Math.hypot(cx(a)-tx,cy(a)-ty);
  /* (it may set off, and come in, any way: where it leaves a stretch that stays, the world's line straight up a hill,
     it turns as a road turns at a junction, and is rounded with the rest) */
  for(let d=0;d<NM;d++){g[la*NM+d]=0;push(la*NM+d,h0);}
  let goal=-1;
  while(hn>0){const sx=pop();if(done[sx])continue;done[sx]=1;const l=(sx/NM)|0,d0=sx-l*NM;
   if(l===lb){goal=sx;break;}
   const i=l%bw+I0,j=Math.floor(l/bw)+J0,c=j*gw+i;
   for(let d=0;d<NM;d++){const dt=Math.abs(wrap(FINE_ANG[d]-FINE_ANG[d0]));if(dt>TURN+1e-6)continue;
    const di=FINE_MOVES[d][0],dj=FINE_MOVES[d][1],ii=i+di,jj=j+dj;if(ii<I0||jj<J0||ii>I1||jj>J1)continue;const ln=(jj-J0)*bw+(ii-I0);if(!ok[ln])continue;
    /* a knight's move passes between two cells: neither may be water */
    if((di===2||di===-2||dj===2||dj===-2)&&(wet[(j+(dj>0?1:dj<0?-1:0))*gw+i+(di>0?1:di<0?-1:0)]))continue;
    const nc=jj*gw+ii,L=CF*Math.hypot(di,dj),gr=Math.abs(z[nc]-z[c])/L;if(gr>hardG)continue;
    const s2=ln*NM+d;if(done[s2])continue;
    const q=gr/gm,q2=q*q,v=g[sx]+L*(1+q2*q2)+RF.bend*(dt/TURN)*(dt/TURN);
    if(v<g[s2]){g[s2]=v;from[s2]=sx;push(s2,v+Math.hypot(ox+(ii+.5)*CF-tx,oy+(jj+.5)*CF-ty));}}}
  if(goal<0)return null;
  const p       =[];for(let sx=goal;sx>=0;sx=from[sx]){const l=(sx/NM)|0;p.push([ox+(l%bw+I0+.5)*CF,oy+(Math.floor(l/bw)+J0+.5)*CF]);}p.reverse();
  p[0]=P[0].slice();p[p.length-1]=P[P.length-1].slice();
  return chaikinDP(p,RF.cuts,RF.keep);};
 for(const w of NET.ways){
  const gm=RGM.gm[w.cls]||.08,runs=W.clipLine(w.line,X0,Y0,X1,Y1);if(!runs.length)continue;
  const laid       =[];
  for(const run of runs){
   /* the run every 5 m, each point kept (in a town, near a bridge or a road that ends on it) or free */
   const pts       =[];for(let k=0;k+1<run.length;k++){const a=run[k],b=run[k+1],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/5));for(let m=0;m<n;m++)pts.push([a[0]+(b[0]-a[0])*m/n,a[1]+(b[1]-a[1])*m/n]);}
   pts.push(run[run.length-1].slice());
   const fixed=pts.map(([x,y]     )=>inTown(x,y)||tees.some(t=>Math.hypot(t[0]-x,t[1]-y)<RF.junction)||bridges.some((b     )=>Math.hypot(b.x-x,b.y-y)<RF.bridge));
   fixed[0]=fixed[pts.length-1]=true;
   const line       =[pts[0]];
   for(let i=0;i<pts.length-1;){
    if(fixed[i]&&fixed[i+1]){line.push(pts[i+1]);i++;continue;}
    let j=i+1;while(j<pts.length-1&&!fixed[j])j++;
    const stretch=pts.slice(i,j+1),keep=bedMax(stretch)<=gm*RF.keepAt,again=keep?null:(lay(stretch,gm,RF.hard*gm)||lay(stretch,gm,RF.hard2*gm));
    /* counted on the model (RF.stats, for the tools and the test): stretches kept, laid again, and that found no way */
    const ST=RF.stats||(RF.stats={kept:0,laid:0,failed:0});if(keep)ST.kept++;else if(again)ST.laid++;else ST.failed++;
    for(const p of (again||stretch).slice(1))line.push(p);
    i=j;}
   laid.push(chaikinDP(line,0,RF.keep));}
  out.set(w,laid);}
 return out;
};
/* The parts of a line (world metres, [[x, y]...]) that cross the box x0..x1, y0..y1, each cut at the box's edge
   (Liang and Barsky), as runs of points. */
W.clipLine=function(line     ,x0     ,y0     ,x1     ,y1     ){
 const out       =[];let run       =[];
 const flush     =()=>{if(run.length>1)out.push(run);run=[];};
 for(let k=0;k+1<line.length;k++){
  const ax=line[k][0],ay=line[k][1],dx=line[k+1][0]-ax,dy=line[k+1][1]-ay;let t0=0,t1=1,ok=true;
  for(const [pp,qq] of [[-dx,ax-x0],[dx,x1-ax],[-dy,ay-y0],[dy,y1-ay]]){
   if(pp===0){if(qq<0){ok=false;break;}continue;}const t=qq/pp;
   if(pp<0){if(t>t1){ok=false;break;}if(t>t0)t0=t;}else{if(t<t0){ok=false;break;}if(t<t1)t1=t;}}
  if(!ok){flush();continue;}
  const a=[ax+dx*t0,ay+dy*t0],b=[ax+dx*t1,ay+dy*t1];
  if(!run.length||t0>0){flush();run.push(a);}
  run.push(b);
  if(t1<1)flush();
 }
 flush();
 return out;
};
const TOWN_PLANS=new Map();
/* A town of the world laid out (world metres): its streets {v, at, from, to, w} and its lots {x0, y0, x1, y1, kind,
   front, seed}. `clear(x0, y0, x1, y1)` says whether nothing of the world's own (a river, a road through it) is there. */
W.townPlan=function(t     ,seed     ,clear     ,through     ){
 const key=seed+':'+t.id;let plan=TOWN_PLANS.get(key);if(plan)return plan;
 const TM=W.townModel,K=TM.kinds[t.kind]||TM.kinds.village,R=t.radius,r=W.rng((seed^Math.imul(t.id+1,0x9e3779b1)^0x70f2)>>>0);
 /* the main streets on the world's roads through it: where one runs square to the map (within a sixth) within half the
    radius of the middle, the cross is moved onto it, so the road through a town is its main street */
 let cx=Math.round(t.x),cy=Math.round(t.y),snapX=null,snapY=null;
 for(const g of through||[]){
  const dx=g.bx-g.ax,dy=g.by-g.ay,l2=dx*dx+dy*dy;if(l2<400)continue;
  const u=clamp(((t.x-g.ax)*dx+(t.y-g.ay)*dy)/l2,0,1),px=g.ax+dx*u,py=g.ay+dy*u;
  if(Math.hypot(px-t.x,py-t.y)>R*.5)continue;
  if(snapY===null&&Math.abs(dy)<Math.abs(dx)/6)snapY=Math.round(py);
  if(snapX===null&&Math.abs(dx)<Math.abs(dy)/6)snapX=Math.round(px);
 }
 if(snapX!==null)cx=snapX;if(snapY!==null)cy=snapY;
 const streets=[],lots     =[];
 /* the streets: the cross, then the lines either side of it, each the chord of its own share of the circle */
 for(const v of [true,false]){
  const offs=[0];for(const dir of [1,-1]){let p=0;for(let k=0;k<K.lines;k++){p+=K.block[0]+r()*(K.block[1]-K.block[0]);offs.push(dir*Math.round(p));}}
  for(const o of offs){
   const reach=o===0?R:R*(.62+r()*.33),cut0=o===0?0:r()*35,cut1=o===0?0:r()*35;
   if(Math.abs(o)>=reach*.9)continue;
   const half=Math.sqrt(reach*reach-o*o),a=Math.round(-half+cut0),b=Math.round(half-cut1);
   if(b-a<40)continue;
   streets.push({v,at:(v?cx:cy)+o,from:(v?cy:cx)+a,to:(v?cy:cx)+b,w:o===0?K.main:K.lane,main:o===0,lo:Infinity,hi:-Infinity});
  }
 }
 const sq={x:cx,y:cy,r:K.square};
 const rects=streets.map(s=>s.v?{x0:s.at-s.w/2,x1:s.at+s.w/2,y0:s.from,y1:s.to}:{x0:s.from,x1:s.to,y0:s.at-s.w/2,y1:s.at+s.w/2});
 const cellOf=new Map(),G=24,gk=(i     ,j     )=>i*100003+j;
 const taken=(x0     ,y0     ,x1     ,y1     )=>{for(let i=Math.floor((x0-2)/G);i<=Math.floor((x1+2)/G);i++)for(let j=Math.floor((y0-2)/G);j<=Math.floor((y1+2)/G);j++){
  const l=cellOf.get(gk(i,j));if(l)for(const o of l)if(x1+2>o.x0&&x0-2<o.x1&&y1+2>o.y0&&y0-2<o.y1)return true;}return false;};
 const keep=(o     )=>{for(let i=Math.floor(o.x0/G);i<=Math.floor(o.x1/G);i++)for(let j=Math.floor(o.y0/G);j<=Math.floor(o.y1/G);j++){let l=cellOf.get(gk(i,j));if(!l)cellOf.set(gk(i,j),l=[]);l.push(o);}};
 const onStreet=(x0     ,y0     ,x1     ,y1     )=>rects.some(s=>x1+1.5>s.x0&&x0-1.5<s.x1&&y1+1.5>s.y0&&y0-1.5<s.y1);
 const onSquare=(x0     ,y0     ,x1     ,y1     )=>Math.max(x0-sq.x,0,sq.x-x1)**2+Math.max(y0-sq.y,0,sq.y-y1)**2<(sq.r+3)**2;
 const zoneOf=(q     )=>TM.zones.find((z     )=>q<=z.q)||TM.zones[TM.zones.length-1];
 const pick=(mix     )=>{let x=r()*mix.reduce((s     ,m     )=>s+m[1],0);for(const [k,w] of mix){x-=w;if(x<=0)return k;}return mix[mix.length-1][0];};
 let churches=K.church,schools=K.school;
 /* the lots: along both sides of every street, from its middle outwards, so the best of it goes first */
 for(const s of streets)for(const side of [1,-1]){
  const mid=Math.max(s.from+2,Math.min(s.to-2,s.v?cy:cx));
  /* outwards from the middle one way, then the other */
  for(const dir of [1,-1]){
   let p=mid;
   for(let n=0;n<200;n++){
    const q1=Math.hypot((s.v?s.at:p)-cx,(s.v?p:s.at)-cy)/R,Z1=zoneOf(q1);
    const f=Math.round(Z1.front[0]+r()*(Z1.front[1]-Z1.front[0])),backRoll=r();
    const builtRoll=r(),useRoll=r(),lseed=Math.floor(r()*4294967296)>>>0,sizeRoll=r(),sizeRoll2=r();
    const a0=dir>0?p:p-f,a1=dir>0?p+f:p;
    if(dir>0?a1>s.to-1:a0<s.from+1)break;
    p=dir>0?a1:a0;
    const am=(a0+a1)/2,q=Math.hypot((s.v?s.at:am)-cx,(s.v?am:s.at)-cy)/R,Z=zoneOf(q),back=Z.back[0]+backRoll*(Z.back[1]-Z.back[0]);
    if(q>1||builtRoll>=Z.built)continue;
    let kind     =churches>0&&q<.35?'church':schools>0&&q<.6&&useRoll<.12?'school':K.works&&useRoll>1-K.works&&q>.4?'factory':null;
    if(!kind){const U=TM.uses.find((u     )=>q<=u.q)||TM.uses[TM.uses.length-1];kind=pick(U.mix);}
    const [[wl,wh],[dl,dh]]=TM.sizes[kind]||TM.sizes.house;
    const along0=Math.min(f-2,Math.round(wl+sizeRoll*(wh-wl))),deep=Math.round(dl+sizeRoll2*(dh-dl));
    if(along0<(kind==='house'?7:12))continue;
    const c0=Math.round((a0+a1)/2-along0/2),c1=c0+along0,e0=Math.round(s.at+side*(s.w/2+back)),e1=e0+side*deep;
    const x0=s.v?Math.min(e0,e1):c0,x1=s.v?Math.max(e0,e1):c1,y0=s.v?c0:Math.min(e0,e1),y1=s.v?c1:Math.max(e0,e1);
    if(Math.hypot((x0+x1)/2-cx,(y0+y1)/2-cy)>R)continue;
    if(onStreet(x0,y0,x1,y1)||onSquare(x0,y0,x1,y1)||taken(x0,y0,x1,y1)||!clear(x0,y0,x1,y1))continue;
    const front=s.v?(side>0?'w':'e'):(side>0?'n':'s');
    const lot={x0,y0,x1,y1,kind,front,seed:lseed,g:{v:s.v,at:s.at,w:s.w,side,a0,a1,back,deep,q,si:streets.indexOf(s)}};lots.push(lot);keep(lot);
    if(c0<s.lo)s.lo=c0;if(c1>s.hi)s.hi=c1;
    if(kind==='church')churches--;else if(kind==='school')schools--;
   }
  }
 }
 /* a street ends a little past its last house (the cross runs on, as the roads it carries do); one with none is not made */
 const made     =streets.filter(s=>s.main||s.hi>s.lo).map(s=>s.main?s:{...s,from:Math.max(s.from,s.lo-12),to:Math.min(s.to,s.hi+12)});
 /* (The roads' network) ...and a street's end goes somewhere. Ending a dozen metres past its last house, every side
    street stopped in the grass (on the 2 km skirmish of seed 2, 38 of the window's 73 road ends inside it met nothing).
    Where a street crossing it runs a little beyond its end (`meet` metres or less, and nothing built between), it goes
    on to meet it at a T; otherwise it goes on as a track into the fields (`track` metres, unmade), as a town's lanes
    do, and stops short of anything built or of the world's water. */
 const TS=W.townStreetModel;
 if(TS&&TS.on){
  const free     =(x0     ,y0     ,x1     ,y1     )=>!taken(Math.min(x0,x1),Math.min(y0,y1),Math.max(x0,x1),Math.max(y0,y1))&&clear(Math.min(x0,x1),Math.min(y0,y1),Math.max(x0,x1),Math.max(y0,y1));
  const box=(s     ,a     ,b     )=>s.v?[s.at-s.w/2,Math.min(a,b),s.at+s.w/2,Math.max(a,b)]:[Math.min(a,b),s.at-s.w/2,Math.max(a,b),s.at+s.w/2];
  for(const s of made){
   const cross=made.filter((c     )=>c.v!==s.v&&c.from<=s.at-s.w/2&&c.to>=s.at+s.w/2);
   for(const dir of [-1,1]){
    const e=dir<0?s.from:s.to;
    /* already on a crossing street (its end within the other's width) */
    if(cross.some((c     )=>Math.abs(c.at-e)<=c.w/2+.5))continue;
    let to=null;
    for(const c of cross){const d=(c.at-e)*dir;if(d>0&&d<=TS.meet&&(to===null||d<(to-e)*dir))to=c.at;}
    if(to!==null&&free(...box(s,e+dir*1.5,to-dir*(s.w/2+1))))s[dir<0?'from':'to']=to;
    else{
     let L=TS.track;while(L>=10&&!free(...box(s,e+dir*1.5,e+dir*L)))L-=10;
     if(L>=10)(s.tracks||(s.tracks=[])).push(dir<0?[e-L,e]:[e,e+L]);
    }
   }
  }
 }
 /* (Lived in) Each lot's plot: its frontage along the street, from the back of the pavement (or the house's own front where
    it stands at the pavement) to a garden behind as deep as its zone gives (the core's yards some 3 to 6 m, the outskirts'
    gardens 12 to 26), cut short where it would reach another lot's house, another's plot, a street or the square, so that
    no two gardens share ground. Worked out once with the plan, the same through every window. */
 const TL=W.townLifeModel;
 if(TL&&TL.on){
  const pv=(W.townStreetModel&&W.townStreetModel.on&&W.townStreetModel.pave[t.kind])||0,claims=[],GC=24,cg=new Map(),ck=(i     ,j     )=>i*100003+j;
  const claimHit=(x0     ,y0     ,x1     ,y1     )=>{for(let i=Math.floor(x0/GC);i<=Math.floor(x1/GC);i++)for(let j=Math.floor(y0/GC);j<=Math.floor(y1/GC);j++){const l=cg.get(ck(i,j));if(l)for(const c of l)if(x1>c.x0+.05&&x0<c.x1-.05&&y1>c.y0+.05&&y0<c.y1-.05)return true;}return false;};
  const claim=(c     )=>{claims.push(c);for(let i=Math.floor(c.x0/GC);i<=Math.floor(c.x1/GC);i++)for(let j=Math.floor(c.y0/GC);j<=Math.floor(c.y1/GC);j++){let l=cg.get(ck(i,j));if(!l)cg.set(ck(i,j),l=[]);l.push(c);}};
  const otherHouse=(lot     ,x0     ,y0     ,x1     ,y1     )=>{for(let i=Math.floor((x0-2)/G);i<=Math.floor((x1+2)/G);i++)for(let j=Math.floor((y0-2)/G);j<=Math.floor((y1+2)/G);j++){const l=cellOf.get(gk(i,j));if(l)for(const o of l)if(o!==lot&&x1>o.x0&&x0<o.x1&&y1>o.y0&&y0<o.y1)return true;}return false;};
  const streetHit=(si     ,x0     ,y0     ,x1     ,y1     )=>rects.some((r,k)=>k!==si&&x1>r.x0-1&&x0<r.x1+1&&y1>r.y0-1&&y0<r.y1+1);
  const sqHit=(x0     ,y0     ,x1     ,y1     )=>Math.max(x0-sq.x,0,sq.x-x1)**2+Math.max(y0-sq.y,0,sq.y-y1)**2<(sq.r+2)**2;
  for(const lot of lots){
   const g=lot.g;if(!g)continue;
   const z=g.q<.3?0:g.q<.65?1:2,gr=W.hash2(Math.round(lot.x0),Math.round(lot.y0),(lot.seed^0x6a7d)|0),[g0,g1]=TL.garden[z];
   const pavB=g.w/2+pv+.4,fr=g.back-pv>=TL.frontMin?pavB:g.w/2+g.back,houseB=g.w/2+g.back+g.deep;
   let depth=g0+gr*(g1-g0);
   const rectOf=(d     )=>{const e0=g.at+g.side*fr,e1=g.at+g.side*(houseB+d);return g.v?{x0:Math.min(e0,e1),x1:Math.max(e0,e1),y0:g.a0,y1:g.a1}:{x0:g.a0,x1:g.a1,y0:Math.min(e0,e1),y1:Math.max(e0,e1)};};
   for(;depth>0;depth-=1){const c=rectOf(depth);if(!otherHouse(lot,c.x0,c.y0,c.x1,c.y1)&&!claimHit(c.x0,c.y0,c.x1,c.y1)&&!streetHit(g.si,c.x0,c.y0,c.x1,c.y1)&&!sqHit(c.x0,c.y0,c.x1,c.y1)&&clear(c.x0,c.y0,c.x1,c.y1))break;}
   const c=rectOf(Math.max(0,depth));
   if(otherHouse(lot,c.x0,c.y0,c.x1,c.y1)||claimHit(c.x0,c.y0,c.x1,c.y1))continue;
   lot.plot={x0:c.x0,y0:c.y0,x1:c.x1,y1:c.y1,garden:Math.max(0,depth),front:g.back-pv>=TL.frontMin,zone:z,pave:pv};claim(lot.plot);
  }
 }
 plan={cx,cy,streets:made,lots,square:sq};
 TOWN_PLANS.set(key,plan);if(TOWN_PLANS.size>64)TOWN_PLANS.delete(TOWN_PLANS.keys().next().value);
 return plan;
};
/* How far a place of the window is into the wood a wood square `wd` carries: its blend and noise less a half (above
   nought, in the wood; a tenth is some ten metres in). -1 where none of the four squares round it is wood. */
W.woodAt=function(wd     ,x     ,y     ){
 const WM=W.woodModel,R=wd.R,wx=x+wd.x0,wy=y+wd.y0;
 const u=wx/R-.5-(wd.cx-1),v=wy/R-.5-(wd.cy-1);
 const i=u<1?0:1,j=v<1?0:1,fu=clamp(u-i,0,1),fv=clamp(v-j,0,1),I=wd.ind;
 const a=I[j*3+i],b=I[j*3+i+1],c=I[j*3+i+3],d=I[j*3+i+4];
 if(!(a||b||c||d))return -1;
 const f=a+(b-a)*fu+(c-a)*fv+(a-b-c+d)*fu*fv;
 return f+(W.fbm(wx/WM.edge,wy/WM.edge,wd.seed,3)-.5)*2*WM.amp+(W.fbm(wx/WM.fine,wy/WM.fine,wd.seed+7,2)-.5)*2*WM.ampFine-.5;
};

/* The locale of a fight: everything the battle needs, in metres from its own corner. Pure data. */
W.localeFor=function(war     ,e     ,opts     ){
 opts=opts||{};
 const map=W.mapOf(war);
 const S=opts.size||W.BATTLE.size;
 const WORLD=!!(W.worldModel&&W.worldModel.on);
 /* (The country at scale) the world's roads as they run (W.roadLine) */
 const curved=WORLD&&!!(W.roadModel&&W.roadModel.on);
 /* (The roads' network) the world's roads as one network, each stretch laid once (W.roadNet) */
 const NET=curved&&W.roadNetModel&&W.roadNetModel.on?W.roadNet(map):null;
 /* (the seed of a hundred-metre square of the world, for one kind of thing in it) */
 const cellSeed=(cx     ,cy     ,salt     )=>Math.floor(W.hash2(cx,cy,(war.seed^salt)|0)*4294967296)>>>0;
 /* (The world 7.20: a window's corner is on a whole metre of the world, so that a thing's place in the window and its
    place in the world differ by whole metres, and the window says exactly where it is) */
 const x0=WORLD?Math.round(clamp(e.x-S/2,0,map.w-S)):clamp(e.x-S/2,0,map.w-S),y0=WORLD?Math.round(clamp(e.y-S/2,0,map.h-S)):clamp(e.y-S/2,0,map.h-S);
 const L     ={size:S,x0:Math.round(x0),y0:Math.round(y0),engagement:e.id,attacker:e.attacker,kind:e.kind,place:e.place,
  relief:[],groves:[],roads:[],houses:[],water:[],structures:[],sides:[[],[]],sectors:[],bases:[S*.08,S*.92]};
 /* (The country at scale) the seed of the world's field system (W.fieldModel, laid by country.js) */
 if(WORLD&&W.fieldModel&&W.fieldModel.on)L.fieldSeed=(war.seed^0xf1e1d)>>>0;
 const loc=(p     )=>({x:p.x-x0,y:p.y-y0});
 const inside=(p     ,m     )=>p.x>=x0-(m||0)&&p.y>=y0-(m||0)&&p.x<=x0+S+(m||0)&&p.y<=y0+S+(m||0);
 if(WORLD){
  /* The ground (The world 7.20): the world's heights as bumps on the WORLD's lattice, every 30 m of the world and not of
     this square, out to three bumps beyond each edge, so that the ground at a place is the same sum whichever window it
     is seen through. A bump is h (1 - q)^2 out to its radius; with the radius three steps (90 m) the bumps over any
     point add up to the same total to a third of one per cent (9.38 to 9.44; at 42 m it was 1.96 to 2.22, a ripple of
     six per cent of the height above the square's lowest point, every 30 m). Heights are counted from a datum, the
     ten-metre level at or under the lowest ground near, which the window carries (L.datum): the world's height at a
     place is the battle's height there and the datum. */
  /* (Real mountains) A placed world's window stands on its country made again at the battle's scale (landform.ts
     W.landformFine: the landform's own law at 10 m, matched to the 50 m country), read every 10 m of the world as bumps
     30 m across. It had stood on the 50 m country sampled into the world's 100 m grid and spread over 90 m bumps: every
     gully and crest under 100 m gone, a mountain melted into rounded hills. A world made from a seed alone keeps its own
     ground, as before. */
  const FW=map.landform&&W.landformFine?W.landformFine(map.landform,x0,y0,S):null,base=map.base||0;
  const hW=FW?(wx        ,wy        )=>FW.hAt(wx,wy)-base:(wx        ,wy        )=>map.hAt(wx,wy);
  const step=FW?10:30,reach=3,rad=step*reach;
  let norm=0;for(let dy=-reach;dy<=reach;dy++)for(let dx=-reach;dx<=reach;dx++){const q=(dx*dx+dy*dy)/(reach*reach);if(q<1)norm+=(1-q)**2;}
  const i0=Math.floor(x0/step)-reach,i1=Math.ceil((x0+S)/step)+reach,j0=Math.floor(y0/step)-reach,j1=Math.ceil((y0+S)/step)+reach;
  let hmin=Infinity;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)hmin=Math.min(hmin,hW(i*step,j*step));
  L.datum=Math.floor(hmin/10)*10;
  /* (High ground) which world this window is of, as plain data (the locale is kept in the settings) */
  L.world={seed:war.seed,size:war.size,at:war.at||null};
  if(FW)L.fine={ms:FW.stats.ms,fit:FW.stats.fit,steepest:FW.stats.steepest};
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
   const h=(hW(i*step,j*step)-L.datum)/norm;
   if(h>0)L.relief.push({x:i*step-x0,y:j*step-y0,r:rad,h,world:true});
  }
 }else{
 /* The ground: the world's heights, as bumps every 30 m, from the lowest point of the square. */
 let hmin=Infinity;
 for(let y=0;y<=S;y+=30)for(let x=0;x<=S;x+=30)hmin=Math.min(hmin,map.hAt(x0+x,y0+y));
 const step=30,rad=42;
 /* Each bump's share, so that bumps 30 m apart add up to the height they sample. */
 let norm=0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const q=(dx*dx+dy*dy)*step*step/(rad*rad);if(q<1)norm+=(1-q)**2;}
 for(let y=0;y<=S;y+=step)for(let x=0;x<=S;x+=step){
  const h=(map.hAt(x0+x,y0+y)-hmin)/norm;
  if(h>.02)L.relief.push({x,y,r:rad,h:+h.toFixed(3)});
 }
 }
 /* Cover cells: woods and marsh. (The water is the rivers' own courses, below: Hunters 4.2.) */
 const R=map.cell;
 /* (The country at scale) the world's woods by their own outline (W.woodAt, below), one wood square a hundred-metre
    square of the world that is wood or touches wood, carrying the wood-or-not of its square and its eight neighbours */
 const WM=W.woodModel,woods=WORLD&&WM&&WM.on;
 const forestAt=(cx     ,cy     )=>cx>=0&&cy>=0&&cx<map.gw&&cy<map.gh&&map.cover[map.idx(cx,cy)]===W.COVER.FOREST?1:0;
 for(let cy=Math.floor(y0/R);cy<=Math.floor((y0+S)/R);cy++)for(let cx=Math.floor(x0/R);cx<=Math.floor((x0+S)/R);cx++){
  if(cx<0||cy<0||cx>=map.gw||cy>=map.gh)continue;
  const c=map.cover[map.idx(cx,cy)];
  const p={x:cx*R+R/2-x0,y:cy*R+R/2-y0};
  if(woods){
   const ind=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)ind.push(forestAt(cx+dx,cy+dy));
   if(ind.some(v=>v))L.groves.push({x:p.x,y:p.y,r:Math.ceil(R*Math.SQRT1_2)+1,seed:cellSeed(cx,cy,0x77d),biome:'woodland',
    wood:{x0,y0,cx,cy,R,ind,seed:(war.seed^0x3d00d)>>>0}});
   if(c===W.COVER.MARSH)L.groves.push({x:p.x,y:p.y,r:20,marsh:true});
   continue;
  }
  /* (The world 7.20: a wood carries the seed of its own square of the world, and is a wood's trees whatever the
     country round the window is: trees.js plants it from that alone) */
  if(c===W.COVER.FOREST)L.groves.push(WORLD?{x:p.x,y:p.y,r:44,seed:cellSeed(cx,cy,0x77d),biome:'woodland'}:{x:p.x,y:p.y,r:44});
  else if(c===W.COVER.MARSH)L.groves.push({x:p.x,y:p.y,r:20,marsh:true});
 }
 /* What every hundred-metre square of the ground is (Hunters 4.2): the battle lays out the field boundaries,
    the tree belts, the crops and the rough ground from it (country.js warFields). */
 L.cells=[];
 /* (The world 7.20: each square with its own seed, and whether its farms are hedged, a fact of the country in blocks
    of 800 m (EST) and not of the day's weather; and two squares beyond the window all round: the first ring's
    boundaries can reach into the window, the second only tells the first what lies beyond it) */
 const ring=WORLD?2:0;
 for(let cy=Math.floor(y0/R)-ring;cy<=Math.floor((y0+S)/R)+ring;cy++)for(let cx=Math.floor(x0/R)-ring;cx<=Math.floor((x0+S)/R)+ring;cx++){
  if(cx<0||cy<0||cx>=map.gw||cy>=map.gh)continue;
  const c     ={x:cx*R-x0,y:cy*R-y0,s:R,cover:map.cover[map.idx(cx,cy)],cx,cy};
  if(WORLD){c.seed=cellSeed(cx,cy,0x3a17);c.hedged=W.hash2(Math.floor(cx/8),Math.floor(cy/8),(war.seed^0xb0ca)|0)<.35;
   c.far=cx<Math.floor(x0/R)-1||cy<Math.floor(y0/R)-1||cx>Math.floor((x0+S)/R)+1||cy>Math.floor((y0+S)/R)+1;}
  L.cells.push(c);
 }
 /* The rivers through the square: each one's own course, its corners cut so that it meanders rather than
    going down a staircase of hundred-metre cells, at its own width; the bridges on it where the roads and
    the railway cross (standing, or blown), and its fords. */
 L.rivers=[];
 const smooth=(pts     )=>{let p=pts.map((q     )=>[q.x,q.y]);for(let k=0;k<4;k++){if(p.length<3)break;const o=[p[0]];for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]);}o.push(p[p.length-1]);p=o;}return p;};
 for(const rv of map.rivers){
  const course=smooth(rv.points);
  let run       =[];
  const flush=()=>{
   if(run.length>1){
    const pts       =run.map(p=>[+(p[0]-x0).toFixed(1),+(p[1]-y0).toFixed(1)]);
    let len=0;const cum=[0];for(let i=1;i<pts.length;i++){len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);cum.push(len);}
    const at=(x     ,y     )=>{let best=0,bd=Infinity;pts.forEach((p,i)=>{const d=Math.hypot(p[0]-x,p[1]-y);if(d<bd){bd=d;best=i;}});return{t:len?cum[best]/len:0,d:bd,i:best};};
    const tangent=(i     )=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];return CinderDMath.atan2(b[1]-a[1],b[0]-a[0]);};
    const bridges=[],fords=[];
    for(const b of map.bridges){
     if(b.river!==rv.id||!inside(b,40))continue;
     const p=loc(b),q=at(p.x,p.y);if(q.d>rv.width)continue;
     const st=war.bridges[b.id];
     /* (The chassis, soak fix: with the made roads' beds, S.roadBeds, which grade a road to its bridge's deck) The bridge
        where its road crosses the river as this window lays it. The war's bridge stands at the middle of the river cells
        its road crosses, but the river here is its course smoothed, its corners cut, which can pass tens of metres off
        that point; laid there square to the smoothed course, a bridge at an angle carried its deck over one bank and
        ended short of the other (decks over -4..28 m of a 56 m bridge), and a Mule drove off its end into the river. So
        it is laid along its road where the road (the lines between its cells' centres, as the window lays it) crosses
        the smoothed course, centred on that crossing, and long enough to span the water along it: the river's width
        over the sine of the crossing's angle, and 7 m of each bank as before. */
     const RBd=CinderSim.Simulation.roadBeds;
     if(RBd&&RBd.on){
      const way=b.rail?(map.rails||[]).find((r     )=>b.refs&&b.refs.indexOf('rail'+r.team)>=0):(map.roads||[]).find((r     )=>b.refs&&b.refs.indexOf(r.id)>=0);
      let best=Infinity,cx=0,cy=0,sn=1,ux=0,uy=0;
      /* (The country at scale) the runs of the road as the window lays it: its curved line (W.roadLine) near the
         bridge, or the lines between its cells' centres */
      const runs=[];
      const netWay=NET&&!b.rail&&b.cells?NET.ways.find((w     )=>b.cells.some((c     )=>w.cellSet.has(c))):null;
      if(curved&&way&&way.cells){const line=netWay?netWay.line:W.roadLine(map,way,(b.rail?'rail':'r')+way.id);
       for(let k=0;k+1<line.length;k++){const a0=line[k],a1=line[k+1],qx=clamp(b.x,Math.min(a0[0],a1[0]),Math.max(a0[0],a1[0])),qy=clamp(b.y,Math.min(a0[1],a1[1]),Math.max(a0[1],a1[1]));
        if(Math.hypot(qx-b.x,qy-b.y)<400)runs.push([loc({x:a0[0],y:a0[1]}),loc({x:a1[0],y:a1[1]})]);}}
      else if(way&&way.cells&&b.cells){const cl=way.cells;let i0=Infinity,i1=-1;
       for(const c of b.cells){const k=cl.indexOf(c);if(k>=0){if(k<i0)i0=k;if(k>i1)i1=k;}}
       /* each run of the road from a cell's centre to the next, from the cell before the river's to the one after */
       for(let k=Math.max(0,i0-1);i1>=0&&k<Math.min(cl.length-1,i1+1);k++)
        runs.push([loc({x:(cl[k]%map.gw)*R+R/2,y:Math.floor(cl[k]/map.gw)*R+R/2}),loc({x:(cl[k+1]%map.gw)*R+R/2,y:Math.floor(cl[k+1]/map.gw)*R+R/2})]);}
      {
       for(const [r0,r1] of runs){
        const fx=r1.x-r0.x,fy=r1.y-r0.y,fl=Math.hypot(fx,fy);if(!(fl>0))continue;
        /* where it crosses the smoothed course: r0 + s f = a + t e, s and t in [0, 1]; the crossing nearest the war's point */
        for(let i=0;i+1<pts.length;i++){const ax=pts[i][0],ay=pts[i][1],ex=pts[i+1][0]-ax,ey=pts[i+1][1]-ay,den=fx*ey-fy*ex;if(Math.abs(den)<1e-9)continue;
         const s=((ax-r0.x)*ey-(ay-r0.y)*ex)/den,t=((ax-r0.x)*fy-(ay-r0.y)*fx)/den;if(s<0||s>1||t<0||t>1)continue;
         const x=r0.x+fx*s,y=r0.y+fy*s,dd=Math.hypot(x-p.x,y-p.y);
         if(dd<best){best=dd;cx=x;cy=y;ux=fx/fl;uy=fy/fl;sn=Math.abs(den)/(fl*Math.hypot(ex,ey));}}}
      }
      if(best<=rv.width*2){
       bridges.push({x:+cx.toFixed(1),y:+cy.toFixed(1),angle:+CinderDMath.atan2(uy,ux).toFixed(3),width:b.rail?6.5:7,length:Math.round(rv.width/Math.max(.5,sn))+14,up:st.hp>0,rail:!!b.rail});
       continue;
      }
     }
     bridges.push({x:+p.x.toFixed(1),y:+p.y.toFixed(1),angle:+(tangent(q.i)+Math.PI/2).toFixed(3),width:b.rail?6.5:7,length:rv.width+14,up:st.hp>0,rail:!!b.rail});
    }
    for(const f of map.fords){if(f.river!==rv.id||!inside(f,30))continue;const p=loc(f),q=at(p.x,p.y);if(q.d<rv.width)fords.push({at:+q.t.toFixed(3)});}
    L.rivers.push({name:rv.name,width:rv.width,points:pts,bridges,fords});
   }
   run=[];
  };
  for(const p of course){if(inside({x:p[0],y:p[1]},WORLD?160:60))run.push(p);else flush();}
  flush();
 }
 /* (The world 7.20: is a place of the world in a river? Asked of the rivers' whole courses, so the answer for a place
    beyond the window is as good as for one in it.) */
 const courses=WORLD?map.rivers.map((rv     )=>({w:rv.width,p:smooth(rv.points)})):null;
 const worldInRiver=(wx     ,wy     ,pad     )=>courses.some((c     )=>{const lim=c.w/2+pad;for(let i=0;i<c.p.length-1;i++){const a=c.p[i],b=c.p[i+1];
  if(Math.min(a[0],b[0])-lim>wx||Math.max(a[0],b[0])+lim<wx||Math.min(a[1],b[1])-lim>wy||Math.max(a[1],b[1])+lim<wy)continue;
  const dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy||1,t=clamp(((wx-a[0])*dx+(wy-a[1])*dy)/l2,0,1);if(Math.hypot(wx-(a[0]+dx*t),wy-(a[1]+dy*t))<lim)return true;}return false;});
 const inRiver=(p     ,pad     )=>L.rivers.some((rv     )=>{for(let i=0;i<rv.points.length-1;i++){const a=rv.points[i],b=rv.points[i+1],dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy||1,t=clamp(((p.x-a[0])*dx+(p.y-a[1])*dy)/l2,0,1);if(Math.hypot(p.x-(a[0]+dx*t),p.y-(a[1]+dy*t))<rv.width/2+(pad||0))return true;}return false;});
 L.groves=L.groves.filter((g     )=>!inRiver(g,-g.r*.5));
 /* Roads through the square, as lines between the centres of road cells. */
 const RG=map.route;
 /* (The roads' network) each road of the world where it crosses the window; through a town (within `inside` of its
    radius) one of its streets there, kerbed with its pavements and no ditch (W.townStreetModel), and in the country a
    country road, a track unmade (it was laid as a strip of asphalt three and a half metres wide) */
 const TSM=W.townStreetModel,townsAt=NET&&TSM&&TSM.on?map.towns.filter((t     )=>Math.hypot(t.x-(x0+S/2),t.y-(y0+S/2))<t.radius+S):[];
 const townOf=(x     ,y     )=>{for(const t of townsAt)if(Math.hypot(x-t.x,y-t.y)<t.radius*TSM.inside)return t;return null;};
 const lay=(run     ,w     ,t     ,fine          )=>{if(run.length<2)return;run=chaikinDP(run,0,W.roadModel.keep);const r     ={points:run.map((q     )=>({x:+(q[0]-x0).toFixed(2),y:+(q[1]-y0).toFixed(2)})),width:w.width};
  /* (and a road of the country that is no highway is unmade: earth rolled by the wheels, its ruts and its water after rain,
     no lines (EST: the minor roads of the Vir's country; it was laid as asphalt with a centre line); a village's street
     the same, a town's kerbed and paved) */
  if(t){const pv=TSM.pave[t.kind]||0;if(pv>0){r.pave=pv;r.kerb=true;}else if(w.cls!=='highway')r.surface='dirt';r.street=true;}
  else if(w.cls==='track')r.track=true;else if(w.cls==='road')r.surface='dirt';
  /* (Switchbacks) a road laid again over the country carries its own levels (the designed beds, battlefield.ts designOf):
     the country under its line every 2 m smoothed along its own length (W.roadFineModel.sigma), so where it winds back on
     itself in a hairpin the two legs keep their own levels (the beds' profile is the mean over every carriageway within
     a few tens of metres, which mixed them), banked into the country by its own cuttings and embankments (`cut`, `fill`) */
  if(fine&&!t&&FWr)r.extra=fineLevels(run,W.roadGradeModel.gm[w.cls]);
  L.roads.push(r);};
 /* (Switchbacks) each road where the window has it, as laid again on its country at 10 m (W.roadFineNet) */
 const FWr=map.landform&&W.landformFine?W.landformFine(map.landform,x0,y0,S):null,FRN=NET?W.roadFineNet(map,NET,FWr,x0,y0,S):null;
 const fineLevels=(run     ,gmOf         )=>{const RF=W.roadFineModel,sg=RF.sigma,cum=[0];
  for(let i=1;i<run.length;i++)cum.push(cum[i-1]+Math.hypot(run[i][0]-run[i-1][0],run[i][1]-run[i-1][1]));
  const Ln=cum[cum.length-1],n=Math.max(2,Math.ceil(Ln/2)+1),hs=new Float64Array(n);
  for(let k=0,i=0;k<n;k++){const s=Ln*k/(n-1);while(i+1<cum.length-1&&cum[i+1]<s)i++;const u=cum[i+1]>cum[i]?(s-cum[i])/(cum[i+1]-cum[i]):0;
   hs[k]=FWr.hAt(run[i][0]+(run[i+1][0]-run[i][0])*u,run[i][1]+(run[i+1][1]-run[i][1])*u);}
  const ds=Ln/(n-1),K=Math.ceil(1.5*sg/Math.max(ds,.01)),sm=new Float64Array(n);
  for(let k=0;k<n;k++){let s=0,wt=0;for(let m=-K;m<=K;m++){const j=k+m;if(j<0||j>=n)continue;const q=Math.exp(-(m*ds)*(m*ds)/(2*sg*sg));s+=hs[j]*q;wt+=q;}sm[k]=s/wt;}
  /* held to its grade: the highest profile under the smoothed ground that climbs no faster than `hold` times its class's
     grade (U: a cutting wherever it must), the lowest over it (O: an embankment), and the mean of the two, which climbs
     no faster either and cuts as much as it fills (each a pass each way: the least of z_j + g |s_i - s_j|) */
  const gH=RF.hold*(gmOf||.08)*ds,U=Float64Array.from(sm),O=Float64Array.from(sm);
  for(let k=1;k<n;k++){U[k]=Math.min(U[k],U[k-1]+gH);O[k]=Math.max(O[k],O[k-1]-gH);}
  for(let k=n-2;k>=0;k--){U[k]=Math.min(U[k],U[k+1]+gH);O[k]=Math.max(O[k],O[k+1]-gH);}
  for(let k=0;k<n;k++){const m=(U[k]+O[k])/2;sm[k]=Math.max(sm[k]-RF.earth,Math.min(sm[k]+RF.earth,m));}
  const zs=cum.map((s        )=>{const f=s/(ds||1),k=Math.min(n-2,Math.floor(f)),u=f-k;return +((sm[k]+(sm[k+1]-sm[k])*u)-(map.base||0)-L.datum).toFixed(3);});
  return {zs,cut:RF.cut,fill:RF.fill};};
 if(NET)for(const w of NET.ways)for(const ln of (FRN&&FRN.get(w))||[w.line])for(const run of W.clipLine(ln,x0-R,y0-R,x0+S+R,y0+S+R)){
  const fine=!!(FRN&&FRN.get(w));
  /* cut where it goes into and out of a town: each piece by the town at its points, a point every 5 m at most (and those
     not needed for its line gone again, Douglas and Peucker as the line's own) */
  let piece=[],cur;
  for(let i=0;i<run.length;i++){
   const pts=[run[i]];
   if(i+1<run.length){const a=run[i],b=run[i+1],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/5);for(let k=1;k<n;k++)pts.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);}
   for(const p of pts){const tw=townOf(p[0],p[1]);
    if(piece.length&&tw!==cur){piece.push(p);lay(piece,w,cur,fine);piece=[p];cur=tw;}
    else{if(!piece.length)cur=tw;piece.push(p);}}
  }
  lay(piece,w,cur,fine);
 }
 for(const rd of NET?[]:map.roads){
  /* (The country at scale) the road's own curved line, cut where it leaves the window and a cell beyond */
  if(curved){
   for(const run of W.clipLine(W.roadLine(map,rd,'r'+rd.id),x0-R,y0-R,x0+S+R,y0+S+R))
    L.roads.push({points:run.map((q     )=>({x:+(q[0]-x0).toFixed(2),y:+(q[1]-y0).toFixed(2)})),width:rd.cls==='highway'?7:rd.cls==='road'?5.5:3.5});
   continue;
  }
  const pts=[];
  for(const c of rd.cells){const p={x:(c%map.gw)*R+R/2,y:Math.floor(c/map.gw)*R+R/2};if(inside(p,R))pts.push(loc(p));else if(pts.length>1){L.roads.push({points:pts.splice(0),width:rd.cls==='highway'?7:rd.cls==='road'?5.5:3.5});}else pts.length=0;}
  if(pts.length>1)L.roads.push({points:pts,width:rd.cls==='highway'?7:rd.cls==='road'?5.5:3.5});
 }
 /* Bridges, for anything else that asks. */
 L.bridges=L.rivers.flatMap((rv     )=>rv.bridges);
 /* The town: houses laid out round its centre, the same every time for the same town. */
 L.lots=[];L.squares=[];
 for(const t of map.towns){
  if(Math.hypot(t.x-(x0+S/2),t.y-(y0+S/2))>t.radius+S*.75)continue;
  const r=W.rng(war.seed^(t.id*7919+13));
  const n=Math.round(t.radius*t.radius/9000);
  if(WORLD&&W.townModel&&W.townModel.on){
   /* (The country at scale) the town laid out as a place (W.townPlan): its streets are roads of the window, and each
      of its buildings standing wholly in the window is raised, planned, in the layout's ground (below). Nothing is
      built in a river or on a road of the world's that runs through the town. */
   const through       =[];
   for(const rd of NET?NET.ways:map.roads){const w=rd.cls==='highway'?7:rd.cls==='road'?5.5:3.5;
    for(const run of W.clipLine(NET?rd.line:curved?W.roadLine(map,rd,'r'+rd.id):rd.cells.map((c     )=>[(c%map.gw)*R+R/2,Math.floor(c/map.gw)*R+R/2]),t.x-t.radius-50,t.y-t.radius-50,t.x+t.radius+50,t.y+t.radius+50))
     for(let k=0;k+1<run.length;k++)through.push({ax:run[k][0],ay:run[k][1],bx:run[k+1][0],by:run[k+1][1],w});}
   const clear     =(ax0     ,ay0     ,ax1     ,ay1     )=>{
    const mx=(ax0+ax1)/2,my=(ay0+ay1)/2;
    if(worldInRiver(mx,my,Math.hypot(ax1-ax0,ay1-ay0)/2+3))return false;
    for(const g of through){const pad=g.w/2+2,len=Math.hypot(g.bx-g.ax,g.by-g.ay),n=Math.max(1,Math.ceil(len/2));
     if(Math.min(g.ax,g.bx)-pad>ax1||Math.max(g.ax,g.bx)+pad<ax0||Math.min(g.ay,g.by)-pad>ay1||Math.max(g.ay,g.by)+pad<ay0)continue;
     for(let k=0;k<=n;k++){const px=g.ax+(g.bx-g.ax)*k/n,py=g.ay+(g.by-g.ay)*k/n;if(px>ax0-pad&&px<ax1+pad&&py>ay0-pad&&py<ay1+pad)return false;}}
    return true;
   };
   const plan=W.townPlan(t,war.seed,clear,through),damage=war.towns[t.id].damage||0;
   L.squares.push({id:t.id,name:t.name,kind:t.kind,x:plan.square.x-x0,y:plan.square.y-y0});
   /* its streets, but not where a road of the world already runs along one (within 4 m of its line), and not across a
      river: a street comes to the bank and stops (the world's bridges, on its roads, are the way over) */
   /* (The roads' network) ...along it, that is: a street that crosses a road of the world goes on across it (it was cut
      there too, and stopped short of the road it crossed by four metres of grass on each side) */
   const onRoad     =(wx     ,wy     ,v     )=>through.some(g=>{const dx=g.bx-g.ax,dy=g.by-g.ay,l2=dx*dx+dy*dy||1,u=clamp(((wx-g.ax)*dx+(wy-g.ay)*dy)/l2,0,1);
    if(Math.hypot(g.ax+dx*u-wx,g.ay+dy*u-wy)>=4)return false;const L=Math.sqrt(l2);return Math.abs(v?dy:dx)/L>.8;});
   for(const s of plan.streets){
    const at=s.at-(s.v?x0:y0),lo=Math.max(s.from-(s.v?y0:x0),-20),hi=Math.min(s.to-(s.v?y0:x0),S+20);
    if(at<-10||at>S+10||hi-lo<10)continue;
    let run     =null;
    const pv=TSM&&TSM.on?TSM.pave[t.kind]||0:0;
    const flush     =()=>{if(run&&run[1]-run[0]>=10)L.roads.push(Object.assign({points:s.v?[{x:at,y:run[0]},{x:at,y:run[1]}]:[{x:run[0],y:at},{x:run[1],y:at}],width:s.w,street:true},pv>0?{pave:pv,kerb:true}:{surface:'dirt'}));run=null;};
    /* (The roads' network) its tracks into the fields, unmade, three metres wide, where nothing of the world's is */
    for(const [a,b] of s.tracks||[]){const ta=Math.max(a-(s.v?y0:x0),-20),tb=Math.min(b-(s.v?y0:x0),S+20);if(tb-ta<10)continue;
     const mid=(ta+tb)/2,wx=s.v?s.at:mid+x0,wy=s.v?mid+y0:s.at;if(worldInRiver(wx,wy,3))continue;
     L.roads.push({points:s.v?[{x:at,y:ta},{x:at,y:tb}]:[{x:ta,y:at},{x:tb,y:at}],width:3,track:true});}
    for(let p=lo;p<=hi;p+=Math.min(5,hi-p)||5){
     const wx=s.v?s.at:p+x0,wy=s.v?p+y0:s.at;
     if(onRoad(wx,wy,s.v)||worldInRiver(wx,wy,s.w/2+2))flush();else if(run)run[1]=p;else run=[p,p];
     if(p>=hi)break;
    }
    flush();
   }
   for(const lot of plan.lots){
    const lx0=lot.x0-x0,ly0=lot.y0-y0,lx1=lot.x1-x0,ly1=lot.y1-y0;
    if(lx0<2||ly0<2||lx1>S-2||ly1>S-2)continue;
    const pl=lot.plot,g=lot.g;
    L.lots.push({x0:lx0,y0:ly0,x1:lx1,y1:ly1,kind:lot.kind,front:lot.front,seed:lot.seed,ruined:W.hash2(lot.x0,lot.y0,lot.seed|0)<damage,
     /* (Lived in) its plot and its street, in the window's metres, and the place's kind */
     plot:pl?{x0:pl.x0-x0,y0:pl.y0-y0,x1:pl.x1-x0,y1:pl.y1-y0,garden:pl.garden,front:pl.front,zone:pl.zone,pave:pl.pave}:null,
     street:g?{v:g.v,at:g.at-(g.v?x0:y0),w:g.w,side:g.side}:null,town:t.kind});
   }
   continue;
  }
  if(WORLD){
   /* (The world 7.20) The town's own houses, the same through any window: each one's every draw is made before it is
      tested, and it is tested against every house of the town (those beyond the window as well, which are worked out
      and not built) and against the river's whole course. On whole metres of the world. */
   const all       =[],damage=war.towns[t.id].damage||0;
   for(let i=0;i<n;i++){
    const a=r()*Math.PI*2,d=Math.sqrt(r())*t.radius,w=7+Math.round(r()*5),dd=6+Math.round(r()*3),door='nsew'[Math.floor(r()*4)],ru=r();
    const wx=Math.round(t.x+CinderDMath.cos(a)*d),wy=Math.round(t.y+CinderDMath.sin(a)*d);
    if(all.some(h=>Math.abs(h.x-wx)<(h.w+w)/2+4&&Math.abs(h.y-wy)<(h.d+dd)/2+4))continue;
    if(worldInRiver(wx,wy,9))continue;
    all.push({x:wx,y:wy,w,d:dd});
    if(!inside({x:wx,y:wy},-14))continue;
    L.houses.push({x:wx-x0,y:wy-y0,w,d:dd,door,ruined:ru<damage});
   }
   continue;
  }
  for(let i=0;i<n;i++){
   const a=r()*Math.PI*2,d=Math.sqrt(r())*t.radius;
   const p={x:t.x+CinderDMath.cos(a)*d,y:t.y+CinderDMath.sin(a)*d};
   if(!inside(p,-14))continue;
   const lp=loc(p);
   const w=7+Math.round(r()*5),dd=6+Math.round(r()*3);
   if(L.houses.some((h     )=>Math.abs(h.x-lp.x)<(h.w+w)/2+4&&Math.abs(h.y-lp.y)<(h.d+dd)/2+4))continue;
   if(inRiver(lp,9))continue;
   const damage=war.towns[t.id].damage||0;
   L.houses.push({x:Math.round(lp.x),y:Math.round(lp.y),w,d:dd,door:'nsew'[Math.floor(r()*4)],ruined:r()<damage});
  }
 }
 /* The works on this ground, both sides'. */
 for(const s of war.structures){
  if(s.built<1||!inside(s,30))continue;
  if(inRiver(loc(s),2))continue;
  L.structures.push({...loc(s),type:s.type,team:s.team,angle:s.angle||0,worth:+W.worth(s).toFixed(2),id:s.id});
 }
 /* The men. Each side's units, where they are, pulled into the square if they are outside it. */
 /* Where each side's units are, relative to the fight: the line from the holders to the attackers is the
    battle's axis. The holders stand on their own ground at the middle of the square, as far as their
    units really are spread; the attackers come in from their edge, spread across it as they were. Units
    that joined from further off than the square are brought onto its edges along that line. */
 const att=e.attacker,def=1-att;
 const units=[0,1].map(t=>e.sides[t].units.map((id     )=>W.unit(war,id)).filter((u     )=>u&&!u.gone));
 const mean=(a     )=>a.length?{x:a.reduce((s     ,u     )=>s+u.x,0)/a.length,y:a.reduce((s     ,u     )=>s+u.y,0)/a.length}:{x:e.x,y:e.y};
 const cDef=mean(units[def]),cAtt=mean(units[att]);
 let ax=cAtt.x-cDef.x,ay=cAtt.y-cDef.y;const al=Math.hypot(ax,ay)||1;ax/=al;ay/=al;
 /* The battle is drawn with the axis left to right: attackers from whichever side they came from. */
 const attackFromLeft=ax<0||ax===0&&e.attacker===0;
 L.attackFromLeft=attackFromLeft;
 const sgn=attackFromLeft?-1:1;
 for(const t of [0,1]){
  for(const u of units[t]){
   const men=u.men.map((pid     )=>war.people[pid]).filter((p     )=>p&&p.state==='FIT')
    .map((p     )=>({pid:p.id,name:p.name,role:p.role,training:p.training,skills:p.skills,quirks:p.quirks,months:p.serviceMonths}));
   if(!men.length)continue;
   /* Along the axis (from the holders towards the attackers) and across it. */
   const dx=u.x-cDef.x,dy=u.y-cDef.y,along=dx*ax+dy*ay,across=-dx*ay+dy*ax;
   let x,y=clamp(S/2+across*.6,18,S-18);
   if(t===def)x=S/2+sgn*clamp(along*.5,-S*.12,S*.12)-sgn*S*.06;
   else x=S/2+sgn*clamp(Math.max(along,W.BATTLE.minGap+40),W.BATTLE.minGap+20,S*.42);
   /* Armour fights as armour; a lorry's crew get down and fight on foot. */
   /* What the unit has of each nature, as a share of its load: each man steps off with that share of his
      magazines, belts, rockets and grenades (war-arms.js). */
   const shares     ={};{const LD=W.unitLoad(war,u);for(const n in LD)shares[n]=+clamp(W.held(u,n)/Math.max(1,LD[n]),0,1).toFixed(3);}
   L.sides[t].push({wid:u.id,kind:u.kind,name:u.name,vehicle:u.kind==='tank'||u.kind==='carrier'?u.kind:null,men,x:Math.round(clamp(x,14,S-14)),y:Math.round(y),dug:u.dug>=1,ammo:shares});
  }
 }
 const defX=S/2-sgn*S*.06;
 L.bases=[0,1].map(t=>{const left=t===att?attackFromLeft:!attackFromLeft;return left?14:S-14;});
 /* The objective: the holders' position, or the middle if it is a meeting. */
 const objective=e.kind==='assault'||e.kind==='ambush'?{x:defX,y:L.sides[def].length?L.sides[def].reduce((s     ,u     )=>s+u.y,0)/L.sides[def].length:S/2}:{x:S/2,y:S/2};
 L.sectors=[{name:(e.place||'THE POSITION').toUpperCase().slice(0,22),x:Math.round(objective.x),y:Math.round(objective.y)},
  {name:'NORTH',x:Math.round(objective.x),y:Math.round(clamp(objective.y-60,20,S-20))},{name:'SOUTH',x:Math.round(objective.x),y:Math.round(clamp(objective.y+60,20,S-20))}];
 /* The hour and the weather. */
 const light=W.daylight(war);
 L.timeOfDay=light<.35?'night':light<.9?'dusk':'day';
 L.weather=({CLEAR:'CLEAR',OVERCAST:'CLEAR',RAIN:'RAIN',STORM:'RAIN',FOG:'FOG'}       )[war.weather.kind]||'CLEAR';
 const forest=L.groves.length/Math.max(1,(S/R)*(S/R));
 L.biome=/RAIN|STORM/.test(war.weather.kind)?'thaw':forest>.3?'woodland':'summer';
 /* (The world 7.20: the country's look is the season's and the weather's, which are the same for every window; how
    much of this one window is wood does not change the ground a pace beyond it. Each wood is a wood by its own square.) */
 if(WORLD&&L.biome==='woodland')L.biome='summer';
 L.armour=[0,1].map(t=>L.sides[t].some((u     )=>u.vehicle==='tank')?'full':L.sides[t].some((u     )=>u.vehicle==='carrier')?'carriers':'none');
 return L;
};

/* The settings to launch the battle with. */
W.battleSettings=function(war     ,e     ,opts     ){
 const L=W.localeFor(war,e,opts);
 const sq=(t     )=>Math.min(W.BATTLE.maxSquads,Math.max(1,L.sides[t].filter((u     )=>!u.vehicle).reduce((s     ,u     )=>s+Math.ceil(u.men.length/6),0)));
 const armour=L.armour[0]==='full'||L.armour[1]==='full'?'full':L.armour[0]!=='none'||L.armour[1]!=='none'?'auto':'none';
 /* The air over the fight (Hunters 4.2): every aircraft of either side on station over this engagement with
    passes left becomes that side's ground-attack passes in the battle, flown by its own type, under its own
    callsign; what the battle uses comes off its stores (readBattle). */
 const air     =[[],[]];
 for(const a of (war.air&&war.air.aircraft)||[]){
  if(!a.mission||a.mission.kind!=='cas'||a.mission.e!==e.id||a.state!=='station'||!(a.mun>0))continue;
  const T=W.AIR_TYPES&&W.AIR_TYPES[a.type]||{};
  air[a.team].push({id:a.id,name:a.name,type:a.type,model:(T.model||[])[a.team]||null,passes:a.mun});
 }
 const anyAir=air[0].length||air[1].length;
 return{mode:'skirmish',scenario:'none',compactLayout:'war',warLocale:L,mapSize:L.size,squads:Math.min(12,Math.max(sq(0),sq(1))),
  timeOfDay:L.timeOfDay,weather:L.weather,lighting:'natural',biome:L.biome,environment:'barren',
  armour,transport:'none',fireSupport:anyAir?'air':'none',obstacles:'none',fires:'off',trees:'seeded',power:'none',grid:'none',
  aftermath:false,warBattle:{engagement:e.id,seed:war.seed},warAir:anyAir?air:null};
};

/* (Lived in) What a town's plots and squares hold, as the battle's own things: each stops a round, hides a man, is climbed
   or walked round, burns and is drawn as what it is (box-geom.js's shapes: fence, gate, woodpile, car, bench, monument,
   well, kiosk, bins). A town had its houses on bare grass, nothing between one and the next. Now, by the plot (W.townPlan)
   and how near the middle it is (EST throughout, as such towns are):
   - a front garden's edge on the pavement: a low brick wall, a picket fence or a privet hedge, open at the gate before
     the door; a house at its pavement has none;
   - its sides and back: the core's yards walled in brick head-high, the rest close-boarded fences, hedges or wire;
     a boundary shared by two plots is one boundary;
   - in a garden of some depth a shed at its back, often a woodpile, and in a long one a fruit tree (the battle's tree);
   - a car or two at the kerb of a town's street before its houses, one in a village's front garden now and then;
   - on the square benches, bins, a kiosk in a town, and its monument, or a village's well;
   - every house's roof and its stacks as the battle has them, and smoke from those with a fire lit, by the day's warmth
     and the hour, out of the pot over the roofs (aloft.ts chimney: the battle's smoke aloft, drawn as smoke).
   Every draw is a lot's own (its seed), so the same through every window; only what stands in the map is laid. */
W.townLifeModel.dress=W.townLifeModel.dress||{on:true,shed:6,tree:9,car:{town:.42,city:.5,works:.4,village:.18},chimney:{max:2000}};
function dressTowns(sim     ,raised     ,L     ){
 const D=W.townLifeModel.dress;if(!D||!D.on)return;const SS=root.CinderSim&&root.CinderSim.Simulation;
 const MW=sim.map.w,MH=sim.map.h,inMap=(x     ,y     )=>x>1.5&&y>1.5&&x<MW-1.5&&y<MH-1.5;
 const put=(x     ,y     ,w     ,d     ,h     ,mat     ,hp     ,fix     ,shape      )=>{if(!inMap(x,y)||!(w>.05)||!(d>.05))return null;const o=sim.object(x,y,w,d,h,mat,hp,0);o.fixture=fix;if(shape)o.shape=shape;return o;};
 /* a straight run along x or y from a to b, a boundary of kind K, open over the gaps [[at, width]]: only what of it no
    boundary on the same line has yet, so a boundary two plots share is one (the first laid), however far each runs */
 const laid=new Map();
 const run=(ax     ,ay     ,bx     ,by     ,K     ,gaps     ,tint     )=>{
  const horiz=Math.abs(by-ay)<1e-6,lo=horiz?Math.min(ax,bx):Math.min(ay,by),hi=horiz?Math.max(ax,bx):Math.max(ay,by),c=horiz?ay:ax;
  if(hi-lo<.8)return;
  const key=(horiz?'h':'v')+Math.round(c*4);let had=laid.get(key);if(!had)laid.set(key,had=[]);
  let parts=[[lo,hi]];
  for(const [p,q] of had)parts=parts.flatMap(([s,e])=>q<=s||p>=e?[[s,e]]:[...(p>s?[[s,p]]:[]),...(q<e?[[q,e]]:[])]);
  had.push([lo,hi]);
  const piece=(s0     ,s1     )=>{const len=s1-s0;if(len<.5)return;const m=(s0+s1)/2,x=horiz?m:c,y=horiz?c:m,w=horiz?len:K.t,d=horiz?K.t:len;
   const o=put(x,y,w,d,K.h,K.mat,K.hp,K.fix,K.shape),tn=K.fix==='wall'?tint:K.tint;if(o&&tn)o.tint=tn;};
  for(const [s,e] of parts){
   const cuts=(gaps||[]).filter((g     )=>g[0]-g[1]/2>s&&g[0]+g[1]/2<e).sort((p     ,q     )=>p[0]-q[0]);
   let cur=s;
   for(const g of cuts){piece(cur,g[0]-g[1]/2);cur=g[0]+g[1]/2;}
   piece(cur,e);
  }
 };
 const KINDS     ={
  lowWall:{h:.9,t:.3,mat:'brick',hp:180,fix:'wall'},yardWall:{h:1.9,t:.3,mat:'brick',hp:220,fix:'wall'},
  picket:{h:1.05,t:.08,mat:'wood',hp:30,fix:'fence',shape:'picket',tint:'#d8d4c6'},boards:{h:1.75,t:.1,mat:'wood',hp:40,fix:'fence',shape:'boards'},
  wire:{h:1.3,t:.06,mat:'wood',hp:20,fix:'fence',shape:'chain'},hedgeLow:{h:1.2,t:.8,mat:'hedge',hp:45,fix:'hedge'},hedge:{h:1.9,t:1,mat:'hedge',hp:45,fix:'hedge'}};
 const pick=(r     ,list     )=>{let x=r*list.reduce((s     ,e     )=>s+e[1],0);for(const [k,w] of list){x-=w;if(x<=0)return KINDS[k];}return KINDS[list[list.length-1][0]];};
 const standards=sim.countryPlan&&sim.countryPlan.standards;
 let cars=0,sheds=0,fences=0,smokes=0;const homes=[];
 for(const [lot,B] of raised){
  const P=lot.plot;if(!P||!B||lot.ruined)continue;
  const r=W.rng((lot.seed^0x11fe)>>>0),z=P.zone,village=lot.town==='village',home=lot.kind==='house'||lot.kind==='apartment';
  /* the front: where the house stands back from its pavement, its garden's edge on it, open before the door */
  /* its door: the outside door nearest the front wall */
  const st=lot.street,fside=lot.front,fw=fside==='n'?['y',B.y-B.d/2]:fside==='s'?['y',B.y+B.d/2]:fside==='w'?['x',B.x-B.w/2]:['x',B.x+B.w/2];
  let door=null,dd=Infinity;for(const d of B.doors||[]){if(!d.exterior)continue;const e=Math.abs(d[fw[0]]-fw[1]);if(e<dd){dd=e;door=d;}}
  const frontK=pick(r(),z===0?[['lowWall',.7],['picket',.3]]:village?[['picket',.35],['hedgeLow',.45],['lowWall',.2]]:[['picket',.45],['lowWall',.35],['hedgeLow',.2]]);
  const sideK=pick(r(),z===0?[['yardWall',.6],['boards',.4]]:village||z===2?[['hedge',.45],['wire',.3],['boards',.25]]:[['boards',.6],['hedge',.25],['wire',.15]]);
  const drive=home&&!village&&z>0&&r()<.3;
  /* its walls' colour: brick, or rendered and limewashed */
  const wallTint=r()<.6?['#8e4b36','#97553e','#7f4532','#a46448'][Math.floor(r()*4)]:['#d9d2c3','#cfc6b0','#e2d9c6','#c9bfa9'][Math.floor(r()*4)];
  const fx=P.x0,fy=P.y0,gx=P.x1,gy=P.y1;
  /* the plot's four edges: n (y0), s (y1), w (x0), e (x1); the front one is the lot's front */
  const along=fside==='n'||fside==='s',doorAt=door?(along?door.x:door.y):null,mid=along?(fx+gx)/2:(fy+gy)/2;
  const gate=[[doorAt!=null?doorAt:mid,1.2]];if(drive)gate.push([(doorAt!=null?doorAt:mid)+((doorAt||mid)<mid?3.5:-3.5),3]);
  if(P.front){
   if(fside==='n')run(fx,fy,gx,fy,frontK,gate,wallTint);else if(fside==='s')run(fx,gy,gx,gy,frontK,gate,wallTint);
   else if(fside==='w')run(fx,fy,fx,gy,frontK,gate,wallTint);else run(gx,fy,gx,gy,frontK,gate,wallTint);fences++;
  }
  /* the sides and the back: what runs from the house's front back is the garden's own; a gate at the back now and then */
  const back=fside==='n'?'s':fside==='s'?'n':fside==='w'?'e':'w',bg=r()<.35?[[along?(fx+gx)/2:(fy+gy)/2,1.2]]:[];
  if(P.garden>=1.5){
   for(const e of ['n','s','w','e']){
    if(e===fside)continue;
    const g=e===back?bg:[];
    if(e==='n')run(fx,fy,gx,fy,sideK,g,wallTint);else if(e==='s')run(fx,gy,gx,gy,sideK,g,wallTint);else if(e==='w')run(fx,fy,fx,gy,sideK,g,wallTint);else run(gx,fy,gx,gy,sideK,g,wallTint);
   }
   fences++;
  }
  /* the back garden: a shed at its far corner, a woodpile by it, a fruit tree in a long one */
  const bx0=Math.max(fx,Math.min(gx,(B.x-B.w/2))),bx1=Math.min(gx,Math.max(fx,(B.x+B.w/2))),by0=Math.max(fy,Math.min(gy,(B.y-B.d/2))),by1=Math.min(gy,Math.max(fy,(B.y+B.d/2)));
  const gb=back==='s'?{x0:fx,x1:gx,y0:by1,y1:gy}:back==='n'?{x0:fx,x1:gx,y0:fy,y1:by0}:back==='e'?{x0:bx1,x1:gx,y0:fy,y1:gy}:{x0:fx,x1:bx0,y0:fy,y1:gy};
  const gw=gb.x1-gb.x0,gd=gb.y1-gb.y0,depth=back==='s'||back==='n'?gd:gw;
  if(home&&depth>=D.shed&&r()<.75){
   const sw=2.2+r()*.8,sd=1.8+r()*.6,corner=r()<.5;
   const sx=back==='e'?gb.x1-1.1-sd/2:back==='w'?gb.x0+1.1+sd/2:corner?gb.x0+1+sw/2:gb.x1-1-sw/2;
   const sy=back==='s'?gb.y1-1.1-sd/2:back==='n'?gb.y0+1.1+sd/2:corner?gb.y0+1+sw/2:gb.y1-1-sw/2;
   const vert=back==='e'||back==='w',s=put(sx,sy,vert?sd:sw,vert?sw:sd,2.2+r()*.3,'wood',90,'shed');
   /* its door to the house; creosote, or a garden paint */
   if(s){s.face=back==='s'?'n':back==='n'?'s':back==='e'?'w':'e';s.tint=['#5d4b3a','#6b5a46','#6f8a6a','#7f8c7a','#8a7656'][Math.floor(r()*5)];}
   if(s){sheds++;if(r()<.55||village)put(sx+(vert?0:(corner?1:-1)*(sw/2+.5)),sy+(vert?(corner?1:-1)*(sw/2+.5):0),vert?1.4:.7,vert?.7:1.4,1.1,'wood',60,'woodpile');}
  }
  if(standards&&home&&depth>=D.tree&&r()<.45){const tx=(gb.x0+gb.x1)/2+(r()-.5)*gw*.4,ty=(gb.y0+gb.y1)/2+(r()-.5)*gd*.4;
   if(inMap(tx,ty))standards.push({x:tx,y:ty,kind:'broadleaf',seed:Math.floor(r()*4294967296)>>>0});}
  /* a car: at the kerb before a town's house, or in a village's front garden */
  const pc=D.car[lot.town]||0,cr=r(),cr2=r();
  if(home&&st&&cr<pc){
   if(P.pave>0){const along2=!st.v,ax=along2?(fx+gx)/2+(cr2-.5)*Math.max(0,gx-fx-5):st.at+st.side*(st.w/2-1.05),ay=along2?st.at+st.side*(st.w/2-1.05):(fy+gy)/2+(cr2-.5)*Math.max(0,gy-fy-5);
    if(parkCar(sim,ax,ay,along2,lot.seed))cars++;}
   else if(P.front&&!drive){/* in the front garden beside the path */}
  }
  if(home&&B)homes.push(B);
 }
 /* every standing house's roof and stacks, plot or none (stacksOf) */
 const houses=[];
 for(const [lot,B] of raised)if(B&&B.kind==='house'&&!lot.ruined&&!B.roofless&&!B.ruined&&!(B.courtyards&&B.courtyards.length)&&stacksOf(sim,B,lot.seed))houses.push([lot,B]);
 /* the squares: benches by the streets, bins, a kiosk in a town, the monument or a village's well in a corner */
 for(const q of L.squares||[]){
  if(!inMap(q.x,q.y))continue;const r=W.rng((q.id*7919+0x5a7a)>>>0),R=(W.townModel.kinds[q.kind]||W.townModel.kinds.village).square;
  /* (By the kerb) The square is the crossing of the two main streets (W.townPlan), so its benches stand by them: one in
     each corner, along the street it faces (the four turn about, along x, along y), just off the back of the pavement
     with its back to the square and its seat to the street, clear of the crossing, a bin at its far end. The kerb is
     the street as laid here (L.roads: the town's own street, or the world's road it gave way to, its width and its
     pavement), not the town's numbers. They had been set round a ring at 0.62 of the square's radius, by angle alone:
     each lay end-on to its street, half on the pavement, 0.9 to 2.4 m from the kerb (a village's, with its narrower
     square, in its lane), and on a seat 0.26 m high. A bench is 1.8 m by 0.6, its seat at 0.46 m and its back to
     0.85 m (EST, as the boulevard's at Pristan). */
  const edge=(horiz         )=>{let e=0;
   for(const rd of L.roads||[]){if(rd.track)continue;const P=rd.points;
    for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],dx=b.x-a.x,dy=b.y-a.y,l2=dx*dx+dy*dy;if(l2<1||(Math.abs(dx)>Math.abs(dy))!==horiz)continue;
     const u=clamp(((q.x-a.x)*dx+(q.y-a.y)*dy)/l2,0,1);if(Math.hypot(a.x+dx*u-q.x,a.y+dy*u-q.y)>6)continue;
     e=Math.max(e,rd.width/2+(rd.pave||0));}}
   return e||(W.townModel.kinds[q.kind]||W.townModel.kinds.village).main/2;};
  const eX=edge(true),eY=edge(false),BL=1.8,BD=.6;
  /* (By the kerb) what stands at the square's heart, a village's well, a town's figure on its plinth (The statues 7.90,
     statues.ts), or with the statues off the monument, stands in one of its corners, on the open ground the plots leave
     there, 3 m back from both pavements, turned to look across the crossing. It had stood on the square's middle, which
     is the middle of the crossing: both main streets ran under its plinth, and a man or a lorry going through the town
     went through stone. The corner is the square's own (from its number, not the stream its benches are drawn from), and
     never the kiosk's. Clear of the corner's bench: that stands 0.3 m off a pavement, the plinth 3 m off both. */
  {const SM=W.statueModel,Q=SM&&SM.square,statue=q.kind!=='village'&&W.raiseStatue&&SM&&SM.on;
   const half=q.kind==='village'?.8:statue?(Q.side+Q.base)/2:1.2,D=Math.max(eX,eY)+half+3;
   const corners=q.kind==='village'?[[1,1],[-1,1],[-1,-1],[1,-1]]:[[1,1],[-1,1],[-1,-1]];   // the kiosk's is [1,-1]
   const [cx,cy]=corners[((q.id*2654435761)>>>0)%corners.length],mx=q.x+cx*D,my=q.y+cy*D;
   if(q.kind==='village')put(mx,my,1.6,1.6,2.2,'concrete',400,'well');
   else if(statue)W.raiseStatue(sim,{x:mx,y:my,face:Math.atan2(-cy,-cx),subject:SM.subjects[((q.id*40503+17)>>>0)%SM.subjects.length],h:Q.h,plinth:Q.plinth,side:Q.side,base:Q.base,baseH:Q.baseH,city:null});
   else put(mx,my,2.4,2.4,4.2,'concrete',2200,'monument');}
  for(let k=0;k<4;k++){const sx=k===0||k===3?1:-1,sy=k<2?1:-1,ex=k%2===0;   // ex: along the street that runs east-west
   const across=(ex?eX:eY)+.3+BD/2,along=Math.max((ex?eY:eX)+2+BL/2,R*.45);
   const bx=q.x+sx*(ex?along:across),by=q.y+sy*(ex?across:along);
   /* its seat towards the street: the street lies on the side of the bench towards the square's middle */
   const b=put(bx,by,ex?BL:BD,ex?BD:BL,.85,'wood',30,'bench');if(b)b.face=ex?(sy>0?'n':'s'):(sx>0?'w':'e');
   if(r()<.6){const o=BL/2+.6;put(bx+(ex?sx*o:0),by+(ex?0:sy*o),.6,.6,.9,'steel',40,'bin');}}
  if(q.kind!=='village'){const kx=q.x+R*.8,ky=q.y-R*.5;put(kx,ky,1.6,1.4,2.4,'wood',80,'kiosk');}
 }
 /* the fires: a share of the houses have one lit, by the day's warmth (a frost 1, a summer's day near none: then only
    the kitchen's) and the hour (more at dusk, when the evening meal is cooked; banked down at night), its smoke out of
    its first stack's pot; how hard it burns by the cold, how smoky by the stove (aloft.ts chimney). Flats are heated
    from a boiler house and have none of their own. */
 /* (Breath) how cold it is: the air at the town's roofs (aloft.ts airOf: the sky's where the battle stands in it, else
    its date's), a house heated below 15 C and its stove burning hardest 25 K below that; with no air to read, the date's
    ground as before */
 const AF=root.CinderAloft,BR=AF&&AF.breathModel,air=AF&&AF.airOf&&BR&&BR.on===true?AF.airOf(sim):null;
 const CH=D.chimney,LK=SS&&SS.groundLook?SS.groundLook(sim):null;
 const cold=air?Math.max(0,Math.min(1,(BR.base-(air.T-273.15))/BR.span)):LK?(LK.snow?1:LK.biome==='thaw'?.85:LK.biome==='summer'?.08:.45):.4;
 const tod=SS&&SS.settings&&SS.settings.timeOfDay,meal=tod==='dusk'?.3:tod==='night'?.12:.1;
 const share=Math.min(.95,cold*(tod==='night'?.8:1)+meal);
 if(AF&&AF.chimney&&CH&&CH.max>0){
  /* each house's own draws (its lot's seed), so the same house is lit in every window, and lit on a colder day too */
  for(const [lot,b] of houses){if(smokes>=CH.max)break;const rq=W.rng(((lot.seed|0)^0xc41d)>>>0),lit=rq(),draw=rq();if(lit>=share)continue;
   const c=b.chimneys[0];if(AF.chimney(sim,c.x,c.y,c.z,cold,draw))smokes++;}
 }
 sim.townLife={fences,sheds,cars,smokes};
}
/* (Lived in) A house's roof as the battle has it and its stacks on it: a gable or a hip at 30 to 42 degrees (EST, the
   look's own range), its ridge along its length; one stack or two, a quarter of the way in from either end and a little
   off the ridge, their pots 0.85 to 1.15 m over the roof where they stand (as box-geom.js plant() had drawn them). The
   drawing draws this roof and these stacks (b.look.roof, b.chimneys); a fire's smoke leaves from the pot. Its heights as
   the drawing takes them (BG.buildingInfo): from the lowest wall's foot to the highest wall's top, over the walls' own
   thickness. From the lot's seed, so the same through every window. */
function stacksOf(sim     ,b     ,seed     ){
 if(!b.objects||!b.objects.length||!sim.seatBox)return null;
 let zb=Infinity,zt=-Infinity,t=0,tn=0;
 for(const id of b.objects){const o=sim.objects[id];if(!o||!(o.h>0)||o.furniture||o.leaf||o.slab||o.roofSlab||o.fixture)continue;
  const q=sim.seatBox(o);if(!((o.z||0)>0)&&q.z<zb)zb=q.z;if(q.z+q.h>zt)zt=q.z+q.h;if(o.h>2&&tn<12){t+=Math.min(o.w,o.d);tn++;}}
 if(!(zb<Infinity&&zt>zb))return null;
 const r=W.rng(((seed|0)^0x51ac)>>>0),hip=r()<.33,pitch=30+r()*12,tn2=Math.tan(pitch*Math.PI/180),along=b.w>=b.d,T=tn?t/tn:.3;
 const Ls=(along?b.w:b.d)+T,Hq=((along?b.d:b.w)+T)/2,zr=zt+Hq*tn2,ridge=hip?Math.max(0,Ls/2-Hq):Ls/2;
 const roofAt=(s     ,q     )=>{let z=zr-Math.abs(q)*tn2;if(hip)z=Math.min(z,zr-(Math.abs(s)-ridge)*tn2);return z;};
 b.look=Object.assign({},b.look,{roof:Object.assign({},b.look&&b.look.roof,{kind:hip?'hip':'gable',pitch,ridge:along?'x':'y'})});
 const n=r()<.4?2:1,end=r()<.5?-1:1,out=[];
 for(let i=0;i<n;i++){const s=(n===1?end:i?1:-1)*Ls*(.25+(r()-.5)*.08),q=(r()-.5)*.6,z=roofAt(s,q)+.85+r()*.3;
  out.push({x:along?b.x+s:b.x+q,y:along?b.y+q:b.y+s,z});}
 b.chimneys=out;return out;
}
/* a car parked along (true: along x) at x, y: its body (what hides) and its engine block at one end (what stops a round), as
   the grown town's are (town-raise.js) */
function parkCar(sim     ,x     ,y     ,alongX     ,seed     ){
 const L=4.2+((seed>>>3)%5)*.12,Wd=1.75;
 if(!(x>3&&y>3&&x<sim.map.w-3&&y<sim.map.h-3))return false;
 const body=sim.object(x,y,alongX?L:Wd,alongX?Wd:L,1.45,'steel',260,0);body.fixture='car';body.carBody=true;
 const f=seed&1?1:-1,ex=alongX?x+f*(L/2-.6):x,ey=alongX?y:y+f*(L/2-.6);
 /* (Over the top 7.393) its front is its engine's end, for the drawing and for where a man goes over it (car-shape.ts) */
 body.face=alongX?(f>0?'e':'w'):(f>0?'s':'n');
 const eng=sim.object(ex,ey,alongX?1:Wd-.4,alongX?Wd-.4:1,.8,'steel',900,.25);eng.fixture='engine';eng.engine=true;
 return true;
}

/* ---- the simulation side: building the ground and fielding the men ---------------------------------- */

const SIM=root.CinderSim;
if(SIM){
 const {Simulation:S,dist}=SIM,P=S.prototype;
 const loc=()=>S.settings&&S.settings.warLocale;
 const LAYOUTS=S.compactLayouts;
 if(LAYOUTS){
  LAYOUTS.war={key:'war',label:'The War: a fight on the ground where it happened',hidden:true,
   get w(){return loc()?loc().size:320;},get h(){return loc()?loc().size:320;},
   get biome(){return loc()?loc().biome:'summer';},
   squads:W.BATTLE.maxSquads,men:W.BATTLE.menPerSquad,vehicles:2,
   squadsFor(team     ){const L=loc();return L?Math.min(W.BATTLE.maxSquads,L.sides[team].filter((u     )=>!u.vehicle).reduce((s     ,u     )=>s+Math.ceil(u.men.length/6),0)):1;},
   note:'A fight from The War, on its own ground.',
   build(sim     ,a     ){const L=loc();return L?this.ground(sim,a,L):{};},
   /* The ground of a window of the world laid into the battle from its locale. (The country at scale: a skirmish of a
      kilometre and more is laid as a window of a world of its own with this as well, country-scale.ts.) */
   ground(sim     ,a     ,L     ){
    /* one bump at a time, not spread into a single push: every argument of a call goes on the stack, and the bumps
       grow with the window's area (some 166,000 on twelve kilometres, where Node's stack holds about 125,000) */
    for(const r of L.relief)sim.relief.push({...r});
    /* (The world 7.20: the world's lattice is some twenty-eight bumps over every point, so its sum is worked out once
       at every metre and read back, as Pristan's lattice is: a height is then four numbers. The metres are the world's
       whole metres, the window's corner being on one, so two windows read the same nodes.) */
    /* (Real mountains) a placed world's fine country baked as itself, node by node (battlefield.ts reliefBake's fn) */
    let fineFn     =null;
    if(L.datum!=null&&L.world&&L.fine){const m=W.mapOf(L.world),FW=m.landform&&W.landformFine?W.landformFine(m.landform,L.x0,L.y0,L.size):null,b=m.base||0,d=L.datum,x0=L.x0,y0=L.y0;
     if(FW)fineFn=(x        ,y        )=>Math.max(0,FW.hAt(x0+x,y0+y)-b-d);
     /* (Rock bands) the beds its crags stand in, in the battle's own metres, for the rock's look (gl-world.js rockBind): a
        battle point's place up through its beds is z + dipX x + dipY y + c, a strong bed where that over `period` is
        within `thick` of a whole number (landform.ts W.landformFine's beds) */
     const BD=FW&&FW.beds;
     /* (The country's rock) with the rock (rock.ts): its lie in the battle's metres (the tilt, the folds' waves and the
        column's sixteen beds, each {a, T, s, show}), and the rock itself as sim.rock: what it is, how it looks, and its
        climate, the warmest month's mean at the battle's nought (warm0) for the cover's change with height */
     if(BD&&BD.rock&&W.rock){const fr=W.rock.frame(BD.rock,BD.X0+x0,BD.Y0-y0),span=BD.col?16*BD.period:1e4;
      sim.rockBeds={dipX:fr.bx,dipY:fr.by,c:(((fr.c+b+d)%span)+span)%span,period:BD.period||80,thick:BD.thick,band:BD.band||0,brow:BD.brow||0,browFrac:BD.browFrac||0,waves:fr.waves,col:BD.col||null};
      const CL={...BD.climate};CL.warm0=+(CL.warm-CL.lapse*(b+d-BD.elev)).toFixed(2);CL.byHeight=true;
      sim.rock=W.rock.describe(BD.rock,CL,sim.rockBeds);sim.rock.ice=BD.ice||null;}
     else if(BD)sim.rockBeds={dipX:BD.dipX,dipY:BD.dipY,c:b+d+BD.dipX*(x0-BD.x0)+BD.dipY*(y0-BD.y0),period:BD.period,thick:BD.thick,band:BD.band||0,brow:BD.brow||0};}
    if(L.datum!=null&&sim.reliefBake){sim._groundBake=sim.reliefBake((r     )=>r.world===true,1,fineFn);sim._reliefIdx=null;}
    /* (High ground) the ground past the window's edges is its world's, at the world's height over the window's datum
       (read by the drawing's skirt, gl-world.js buildSkirt; nothing in the battle reads it) */
    if(L.datum!=null&&L.world){const m=W.mapOf(L.world),x0=L.x0,y0=L.y0,d=L.datum;
     /* (Real mountains) out to the fine country's own margin, the fine country, so the battle's edge meets its skirt */
     const FW=m.landform&&W.landformFine?W.landformFine(m.landform,x0,y0,L.size):null,b=m.base||0;
     sim.worldGround=FW?(x     ,y     )=>{const wx=x0+x,wy=y0+y;return wx>FW.ox+2*FW.cell&&wy>FW.oy+2*FW.cell&&wx<FW.ox+(FW.gw-2)*FW.cell&&wy<FW.oy+(FW.gh-2)*FW.cell?FW.hAt(wx,wy)-b-d:m.hAt(wx,wy)-d;}
      :(x     ,y     )=>m.hAt(x0+x,y0+y)-d;}
    for(const g of L.groves)sim.zones.push(g.wood?{type:'grove',x:g.x,y:g.y,r:g.r,seed:g.seed,biome:g.biome,wood:g.wood}:g.seed!=null?{type:'grove',x:g.x,y:g.y,r:g.r,seed:g.seed,biome:g.biome}:{type:g.marsh?'mud':'grove',x:g.x,y:g.y,r:g.r});
    /* (The roads' network) and what kind of road it is: a track unmade, a street kerbed with its pavements */
    for(const rd of L.roads){const r     ={points:rd.points.map((p     )=>[p.x,p.y]),width:rd.width};if(rd.track)r.track=true;if(rd.pave>0)r.pave=rd.pave;if(rd.kerb)r.kerb=true;if(rd.surface)r.surface=rd.surface;if(rd.extra)Object.assign(r,rd.extra);sim.roads.push(r);}
    /* The rivers: channels in the ground with water in them (waters.js), too deep to wade but at a ford,
       crossed by their bridges — a blown one is two stubs and a gap. */
    for(const rv of L.rivers||[])if(sim.addRiver)sim.addRiver({points:rv.points,width:rv.width,name:rv.name,fords:rv.fords,bridges:rv.bridges,
     depth:2.4+((rv.width*7)%10)/10});
    /* (The chassis, soak fix) the made roads' beds laid again now the bridges are down, so the roads meet their decks
       (battlefield.js rampToDecks) from the first; the battle's step would otherwise notice it only at its first step */
    {const RBd=CinderSim.Simulation.roadBeds;if(RBd&&RBd.on&&(L.rivers||[]).some((rv     )=>rv.bridges&&rv.bridges.length))sim._reliefIdx=null;}
    /* A bridge's parapets are concrete a metre high along both edges of the deck: cover for whoever is fighting
       across it, and they stand on the deck (heightAt there is the deck). A blown span has none. */
    for(const rv of L.rivers||[])for(const b of rv.bridges){
     const c=CinderDMath.cos(b.angle),sn=CinderDMath.sin(b.angle),half=b.length/2-.8,gap=b.up?0:b.length*.34/2;
     const ax=Math.abs(c)>.85,ay=Math.abs(sn)>.85,stepU=ax||ay?1.8:.75;
     for(const v of [-1,1])for(let u=-half;u<=half;u+=stepU){
      if(Math.abs(u)<gap+.4)continue;
      const off=b.width/2-.2,px=b.x+c*u-sn*v*off,py=b.y+sn*u+c*v*off;
      const o=a.prop(px,py,ax?1.9:ay?.32:.7,ax?.32:ay?1.9:.7,1.0,'concrete',1500);
      if(o)o.bridgeParapet=true;
     }
    }
    /* Houses: walls with a door and windows, a partition. */
    for(const h of L.houses){
     const b=a.building(h.x,h.y,h.w,h.d),o={building:b.id,material:'brick',hp:h.ruined?300:900};
     const x0=h.x-h.w/2,x1=h.x+h.w/2,y0=h.y-h.d/2,y1=h.y+h.d/2;
     const lo=h.ruined?{h:1.4}:{};
     a.wall(x0,y0,x1,y0,{...o,...lo,gaps:h.door==='n'?[[h.x,1.2]]:[]});a.wall(x0,y1,x1,y1,{...o,...lo,gaps:h.door==='s'?[[h.x,1.2]]:[]});
     if(h.ruined){a.wall(x0,y0,x0,y1,{...o,...lo,gaps:[[h.y,2]]});a.wall(x1,y0,x1,y1,{...o,...lo});}
     else{a.window(x0,y0,x0,y1,{...o,gaps:h.door==='w'?[[h.y,1.2]]:[]});a.window(x1,y0,x1,y1,{...o,gaps:h.door==='e'?[[h.y,1.2]]:[]});
      if(h.w>8)a.wall(h.x,y0,h.x,y1,{...o,material:'wood',hp:120,h:2.6,gaps:[[h.y+1,1.1]]});}
    }
    /* (The country at scale) The towns' buildings (W.townPlan): each planned with its rooms, doors, windows and
       furniture by the district's own planner, from its own seed, facing its street; a town the war has knocked about
       has its share of them ruined. */
    const PB=S.districtPlanBuilding;
    const raised=[];
    if(PB&&sim.raiseBuilding)for(const lot of L.lots||[]){
     const rnd=W.rng(lot.seed),k=lot.kind,m=rnd();
     const material=k==='church'||k==='courtyard'?'brick':k==='warehouse'||k==='factory'?(m<.7?'concrete':'brick'):k==='house'?(m<.75?'brick':'concrete'):(m<.5?'concrete':'brick');
     const spec={x0:lot.x0,y0:lot.y0,x1:lot.x1,y1:lot.y1,kind:k,rnd,material,ruin:!!lot.ruined,front:lot.front};
     raised.push([lot,sim.raiseBuilding(spec,PB(spec))]);
    }
    /* The fields: their boundaries, their belts and hedges, their crops; rough ground (country.js). */
    if(L.cells&&sim.warFields)sim.warFields(L,a);
    /* (Lived in) what the towns' plots and squares hold (dressTowns, below) */
    if(W.townLifeModel&&W.townLifeModel.on)dressTowns(sim,raised,L);
    /* The works. */
    const later=[];
    for(const s of L.structures){
     const c=CinderDMath.cos(s.angle),sn=CinderDMath.sin(s.angle);
     const across=(d     )=>({x:-sn*d,y:c*d}),ahead=(d     )=>({x:c*d,y:sn*d});
     const at=(f     ,l     )=>({x:s.x+ahead(f).x+across(l).x,y:s.y+ahead(f).y+across(l).y});
     const sand=(p     ,w     ,d     ,h     )=>a.prop(p.x,p.y,w,d,h||.95,'sand',700*Math.max(.3,s.worth));
     if(s.type==='trench'){
      /* A parapet of sandbags along the front of it, a fire bay every few metres. */
      for(let k=-30;k<=30;k+=4){const p=at(1.2,k);if(Math.abs(c)>Math.abs(sn))sand(p,.7,3.4,1);else sand(p,3.4,.7,1);}
     }else if(s.type==='foxholes'){
      for(let k=-18;k<=18;k+=6){const p=at(.8,k);sand(p,1.2,1.2,.7);}
     }else if(s.type==='bunker'||s.type==='pillbox'){
      const sz=s.type==='bunker'?6:4.4,b=a.building(s.x,s.y,sz,sz),o={building:b.id,material:'concrete',t:.8,hp:Math.round((s.type==='bunker'?4200:3200)*Math.max(.3,s.worth))};
      const x0=s.x-sz/2,x1=s.x+sz/2,y0=s.y-sz/2,y1=s.y+sz/2;
      /* The slit faces the enemy; the door is at the back. */
      const faceX=Math.abs(c)>=Math.abs(sn),front=faceX?(c>0?'e':'w'):(sn>0?'s':'n');
      const wallOrSlit=(side     ,x1_     ,y1_     ,x2_     ,y2_     )=>side===front?a.window(x1_,y1_,x2_,y2_,{...o,sill:1.05,head:1.4}):a.wall(x1_,y1_,x2_,y2_,{...o,h:2.3,gaps:side===({e:'w',w:'e',n:'s',s:'n'})[front]?[[side==='e'||side==='w'?s.y:s.x,1.1]]:[]});
      wallOrSlit('n',x0,y0,x1,y0);wallOrSlit('s',x0,y1,x1,y1);wallOrSlit('w',x0,y0,x0,y1);wallOrSlit('e',x1,y0,x1,y1);
     }else if(s.type==='atpit'){
      for(let k=0;k<6;k++){const a2=k/6*Math.PI*2;a.prop(s.x+CinderDMath.cos(a2)*2.4,s.y+CinderDMath.sin(a2)*2.4,1.2,1.2,.9,'sand',600);}
     }else if(s.type==='tanktrap'){
      for(let k=-30;k<=30;k+=5){const p=at(0,k);a.prop(p.x,p.y,1.1,1.1,1.25,'steel',3200);}
     }else if(s.type==='dump'||s.type==='hq'||s.type==='hospital'){
      for(let k=0;k<5;k++)a.prop(s.x+(k%3-1)*2.2,s.y+Math.floor(k/3)*2,1.6,1.1,1.05,'wood',160);
      if(s.type==='hq'){sand(at(2.5,0),3,.7,1.1);}
     }else if(s.type==='watch'){
      const t=a.prop(s.x,s.y,2.2,2.2,6,'wood',500);t.fixture='tower';
     }else if(s.type==='wire'||s.type==='mines')later.push(s);
    }
    sim.warLater=later;
    return{sectors:L.sectors,bases:L.bases};
   }
  };
 }
 const baseSetup=P.setup;
 P.setup=function(...args       ){
  const r=baseSetup.apply(this,args);
  const L=this.compactLayout==='war'?loc():null;
  if(!L)return r;
  this.warLocale=L;
  /* Wire belts and minefields, now the lists exist. */
  for(const s of this.warLater||[]){
   const c=CinderDMath.cos(s.angle),sn=CinderDMath.sin(s.angle);
   if(s.type==='wire'&&this.layWireBelt)this.layWireBelt(s.team,s.x-sn*32,s.y+c*32,s.x+sn*32,s.y-c*32,[.5]);
   if(s.type==='mines'&&this.layMinefield)this.layMinefield(s.team,{x:s.x,y:s.y,angle:s.angle+Math.PI/2,length:70,depth:16,marked:true,label:'minefield'});
  }
  /* The men: each world unit into one of its side's squads, each man by name into a slot, roles matched
     where they can be. Squads the war has no unit for, and slots it has no man for, are taken off. */
  this.warLink=[];
  for(const team of [0,1]){
   const squads=[...new Set(this.units.filter((u     )=>u.team===team&&!u.editorRemoved&&!u.zombie).map((u     )=>u.squad))];
   const wunits=L.sides[team].filter((w     )=>!w.vehicle);
   /* Each world unit takes as many squads as its men need, in order. */
   const queue       =[];for(const w of wunits){const m=w.men.slice();while(m.length)queue.push({wu:w,men:m.splice(0,6)});}
   squads.forEach((key,i)=>{
    const slots=this.units.filter((u     )=>u.squad===key);
    const q     =queue[i],wu=q?q.wu:null;
    const men=q?q.men.slice():[];
    for(const u of slots){
     if(!men.length){u.alive=false;u.dead=false;u.editorRemoved=true;u.unmanned=true;continue;}
     let k=men.findIndex((m     )=>ROLE_MAP[m.role]===(u.role||u.weapon));if(k<0)k=0;
     const m=men.splice(k,1)[0];
     const p=this.ensurePerson?this.ensurePerson(u):null;
     if(p){
      p.name=m.name;p.warId=m.pid;p.serviceMonths=m.months;
      if(m.skills)p.skills={...m.skills};
      else if(root.CinderTalent){p.skills=root.CinderTalent.startSkills(root.CinderTalent.make('war:'+m.pid),m.training);}
      p.skillsAtStart=p.skills?{...p.skills}:null;
      if(m.quirks)p.quirks=m.quirks.map((q     )=>({...q}));
      if(this.skillAverage&&p.skills)p.training=this.skillAverage(p);
     }
     /* Where his unit was, in a loose line across its front. */
     const j=this.warLink.filter((l     )=>l.wid===wu.wid).length;
     const across=(j%2?1:-1)*Math.ceil(j/2)*2.4;
     let px=clamp(wu.x+(j%3-1)*1.2,4,L.size-4),py=clamp(wu.y+across,4,L.size-4);
     for(let tries=0;this.blocked(px,py,.35)&&tries<40;tries++){px=clamp(px+(this.random()-.5)*6,4,L.size-4);py=clamp(py+(this.random()-.5)*6,4,L.size-4);}
     u.x=px;u.y=py;u.path=[];u.goal=null;
     if(wu.dug&&team!==L.attacker){u.posture='crouch';}
     this.warLink.push({unit:u.id,pid:m.pid,wid:wu.wid,team});
    }
    /* What the unit had in its pouches: each man his share of his own weapon's rounds, his pistol's, his
       grenades — and what was issued is written down, so that what he fires comes off the war's count. */
    if(wu)for(const u of slots){if(u.editorRemoved)continue;const l=this.warLink.find((x     )=>x.unit===u.id&&x.wid===wu.wid&&!x.issue);if(l)l.issue=issueMan(this,u,wu.ammo||{});}
   });
   /* Each vehicle on the field is one of the side's own — a battle vehicle with no war vehicle behind it is
      not on the field — and carries what that one has left in its racks and belts. */
   const wv=L.sides[team].filter((w     )=>w.vehicle);const used=new Set();
   for(const v of this.vehicles.filter((v     )=>v.team===team)){
    const kind=v.vehicleClass==='tank'?'tank':'carrier';
    const w=wv.find((x     )=>x.vehicle===kind&&!used.has(x.wid));
    if(!w){v.hp=0;v.editorRemoved=true;v.destroyed=false;v.departed=true;continue;}
    used.add(w.wid);
    (this.warVehicleLink=this.warVehicleLink||[]).push({vehicle:v.id,wid:w.wid,team,issue:issueVehicle(this,v,w)});
   }
  }
  this.vehicles=this.vehicles.filter((v     )=>!v.editorRemoved);
  for(const l of this.warVehicleLink||[]){const i=this.vehicles.findIndex((v     )=>v.id===l.vehicle);l.index=i;}
  this.tank=this.vehicles.find((v     )=>v.team===0)||null;
  this.units.forEach((u     ,i     )=>{const old=u.id;u.id=i;for(const l of this.warLink)if(l.unit===old&&!l.fixed){l.unit=i;l.fixed=true;}});
  for(const l of this.warLink)delete l.fixed;
  this.resetCommandNet?.();
  this.rebuildSpatial?.();
  /* The holders hold; the attackers attack. The command model reads its missions from here. */
  this.warDefender=1-L.attacker;
  /* The war's aircraft over this fight are the battle's air support: as many passes as they have stores for. */
  const WA=S.settings&&S.settings.warAir;
  this.warAir=WA||null;
  if(this.support)for(const t of [0,1]){
   const s=this.support[t];if(!s||!s.available)continue;
   const n=WA?WA[t].reduce((a     ,x     )=>a+x.passes,0):0;
   if('air' in s.available||n){s.available.air=n;s.readyAt.air=s.readyAt.air||0;}
   s.airIssued=n;
   /* On station, holding off the fight: the check-in and the talk-on onto the target, then the run in — under
      about a minute — and the next pass round the racetrack a couple of minutes after the last. */
   if(n){s.ready={...(s.ready||{}),air:[35,70]};s.between={...(s.between||{}),air:120};}
  }
  this.operationLimit=L.kind==='ambush'?600:1500;
  this.log&&this.log('THE WAR','The fight at '+L.place+', on its own ground: '+this.warLink.filter((l     )=>l.team===0).length+' Blue and '+this.warLink.filter((l     )=>l.team===1).length+' Red.');
  return r;
 };
 /* ---- rounds into the fight and out of it ---- */
 /* A man's rounds now: the magazine in his weapon and those in his pouches; his pistol's; his grenades. */
 function carried(u     ){
  const mags=(u.magazines||[]).reduce((n     ,m     )=>n+(m.rounds||0),0)+(u.spareMagazines||[]).reduce((n     ,m     )=>n+(m.rounds||0),0);
  const sec=u.activeSlot==='secondary';
  const main=sec?(u.primaryWeapon?u.primaryWeapon.rounds||0:0)+mags:(u.rounds||0)+mags;
  const r9=sec?(u.rounds||0)+(u.reserveRounds||0):u.sidearm?(u.sidearm.rounds||0)+(u.sidearm.reserveRounds||0):0;
  return{main,r9,hgren:(u.grenadeLoad?(u.grenadeLoad.FRAG||0)+(u.grenadeLoad.HE||0):u.grenades||0)};
 }
 function issueMan(sim     ,u     ,shares     ){
  const share=(n     )=>clamp(shares[n]!=null?shares[n]:1,0,1);
  const n=W.natureOfWeapon(u.weaponId);
  const f=share(n);
  if(u.magazines&&f<1){
   u.magazines=u.magazines.slice(0,Math.round(u.magazines.length*f));
   if(u.spareMagazines)u.spareMagazines=u.spareMagazines.slice(0,Math.round(u.spareMagazines.length*f));
   if(f<=0)u.rounds=0;
   if(sim.syncReserve)sim.syncReserve(u);
  }else if(!u.magazines&&f<1){u.reserveRounds=Math.round((u.reserveRounds||0)*f);if(f<=0)u.rounds=0;}
  const p9=share('r9');
  if(u.sidearm&&p9<1){u.sidearm.reserveRounds=Math.round((u.sidearm.reserveRounds||0)*p9);if(p9<=0)u.sidearm.rounds=0;}
  const hg=share('hgren');
  if(u.grenadeLoad&&hg<1){for(const k of ['FRAG','HE'])if(u.grenadeLoad[k])u.grenadeLoad[k]=Math.floor(u.grenadeLoad[k]*hg+.5);u.grenades=(u.grenadeLoad.FRAG||0)+(u.grenadeLoad.HE||0);}
  const c=carried(u);
  return{n,rounds:c.main,r9:c.r9,hgren:c.hgren};
 }
 /* A vehicle's racks and belts: its main gun's natures, its mounted machine guns. */
 function vehicleCarried(sim     ,v     ){
  let main=0;for(const k in v.ammo||{})main+=v.ammo[k]||0;main+=v.rounds||0;
  let coax=0;for(const m of (sim.ensureMounts?sim.ensureMounts(v):v.mounts)||[])coax+=(m.rounds||0)+(m.reserveRounds||0);
  return{main,coax};
 }
 function issueVehicle(sim     ,v     ,w     ){
  const kind=v.vehicleClass==='tank'?'tank':'carrier',A=W.VEHICLE_ARMS[kind];
  const sh=(n     )=>clamp(w.ammo&&w.ammo[n]!=null?w.ammo[n]:1,0,1);
  const mn=A.main.n,cn=W.coaxNature(w.team!=null?w.team:v.team);
  const fm=sh(mn),fc=sh(cn);
  if(v.ammo)for(const k in v.ammo)v.ammo[k]=Math.round(v.ammo[k]*fm);
  for(const m of (sim.ensureMounts?sim.ensureMounts(v):v.mounts)||[]){m.reserveRounds=Math.round((m.reserveRounds||0)*fc);if(fc<=0)m.rounds=0;}
  const c=vehicleCarried(sim,v);
  return{main:{n:mn,rounds:c.main},coax:{n:cn,rounds:c.coax}};
 }
 /* The aircraft that flies a pass in a war battle is one of the war's own: its type is the model drawn, its name
    the callsign heard (battle-air.js). */
 const baseLaunchAir=P.launchAircraft;
 if(baseLaunchAir)P.launchAircraft=function(mission     ){
  const r=baseLaunchAir.apply(this,arguments);
  const plane=this.aircraft&&this.aircraft[this.aircraft.length-1];
  const list=this.warAir&&this.warAir[mission.team];
  if(plane&&list&&list.length){
   const used=(this.warAirUsed=this.warAirUsed||[0,0])[mission.team]++;
   let k=used,a=null;for(const x of list){if(k<x.passes){a=x;break;}k-=x.passes;}
   a=a||list[list.length-1];
   plane.model=a.model;plane.callsign=a.name;plane.airType=a.type;plane.warAircraft=a.id;
   if(a.type==='helo'){plane.speed=Math.min(plane.speed||70,70);plane.z=Math.min(plane.z||60,(this.heightAt?.(plane.target.x,plane.target.y)||0)+45);}
  }
  return r;
 };
 /* What the battle did to the war's men, units and stores. */
 W.readBattle=function(war     ,e     ,sim     ){
  const L=sim.warLocale;if(!L||!sim.warLink)return null;
  const out     ={dead:[0,0],wounded:[0,0],fired:[0,0],byNature:[{},{}],winner:null};
  for(const l of sim.warLink){
   const u=sim.unitById(l.unit);const p=war.people[l.pid];const wu=W.unit(war,l.wid);
   if(!u||!p)continue;
   const person=sim.ensurePerson?sim.ensurePerson(u):null;
   if(person){if(person.skills)p.skills={...person.skills};if(person.quirks)p.quirks=person.quirks.map((q     )=>({...q}));p.battles=(p.battles||0)+1;p.kills=(p.kills||0)+(u.kills||0);}
   /* Taken alive (Hunters 4.2: a snatch, or a man who put his hands up): a prisoner, not a casualty. A man of
      theirs the hunters brought off is in our cage now (captives.js), and gone from his unit. */
   if(u.pw&&u.custody!==l.team&&!u.dead){
    p.state='CAPTURED';p.captured=war.time;p.cause=u.hunted?'taken alive by a raiding detachment':'taken prisoner';
    if(wu)wu.men=wu.men.filter((id     )=>id!==l.pid);
    out.captured=out.captured||[0,0];out.captured[l.team]++;
    continue;
   }
   if(u.dead||!u.alive&&!u.incapacitated){
    p.state='DEAD';p.died=war.time;p.cause='killed in action';out.dead[l.team]++;war.stats.killed[l.team]++;
    if(wu)wu.men=wu.men.filter((id     )=>id!==l.pid);
   }else if(u.incapacitated||(u.wounds&&u.wounds.length&&u.hp<70)){
    p.state='WOUNDED';p.wounds.push({t:war.time,how:'in the fight at '+(e.place||'the front')});
    const sev=clamp(1-(u.hp||50)/100+(u.vitals?u.vitals.blood<.8?.3:0:0),.15,1);
    if(wu)wu.wounded.push({id:l.pid,severity:+sev.toFixed(2),hours:0});
    out.wounded[l.team]++;war.stats.wounded[l.team]++;
   }
  }
  /* Rounds, man by man: what he stepped off with against what he has left. A man killed leaves half of
     his on the ground; the rest is taken off him by the men who carry him back. */
  out.fired=[0,0];out.byNature=[{},{}];
  const spend=(team     ,wu     ,n     ,issued     ,left     ,lost     )=>{
   if(!n||!wu)return;
   const spent=Math.max(0,(issued||0)-(left||0)),gone=spent+(lost?(left||0)*.5:0);
   if(gone>0)W.useRounds(wu,n,gone);
   if(spent>0){out.fired[team]+=spent;out.byNature[team][n]=(out.byNature[team][n]||0)+spent;}
  };
  for(const l of sim.warLink){
   const u=sim.unitById(l.unit),wu=W.unit(war,l.wid);if(!u||!wu||!l.issue)continue;
   const lost=u.dead||!u.alive&&!u.incapacitated,left=carried(u);
   spend(l.team,wu,l.issue.n,l.issue.rounds,left.main,lost);
   spend(l.team,wu,'r9',l.issue.r9,left.r9,lost);
   spend(l.team,wu,'hgren',l.issue.hgren,left.hgren,lost);
  }
  for(const l of sim.warVehicleLink||[]){
   const v=sim.vehicles[l.index]&&sim.vehicles[l.index].id===l.vehicle?sim.vehicles[l.index]:sim.vehicles.find((x     )=>x.id===l.vehicle),wu=W.unit(war,l.wid);
   if(!v||!wu||!l.issue)continue;
   const lost=v.hp<=0||v.destroyed,left=vehicleCarried(sim,v);
   spend(l.team,wu,l.issue.main.n,l.issue.main.rounds,left.main,lost);
   spend(l.team,wu,l.issue.coax.n,l.issue.coax.rounds,left.coax,lost);
   if(lost&&wu.vehicle)wu.vehicle.hp=Math.min(wu.vehicle.hp,0);
  }
  for(const t of [0,1]){
   e.sides[t].rounds=(e.sides[t].rounds||0)+out.fired[t];
   for(const n in out.byNature[t])e.sides[t].fired[n]=(e.sides[t].fired[n]||0)+out.byNature[t][n];
   e.sides[t].lost+=out.dead[t]+out.wounded[t];e.sides[t].killed+=out.dead[t];
  }
  /* The passes flown come off the aircraft's stores, in the order they were flown. */
 if(sim.warAir&&war.air)for(const t of [0,1]){
  let used=(sim.warAirUsed||[0,0])[t];
  for(const x of sim.warAir[t]){
   if(used<=0)break;const a=war.air.aircraft.find((y     )=>y.id===x.id);if(!a)continue;
   const n=Math.min(used,x.passes,a.mun||0);a.mun=Math.max(0,(a.mun||0)-n);a.passes=(a.passes||0)+n;used-=n;
   if(n)W.airLog?.(war,a,n+' pass'+(n===1?'':'es')+' flown for the men on the ground at '+(e.place||'the fight')+'.');
  }
 }
 /* Who won: the battle's own result, read as the war reads it. */
  const res=sim.result;
  if(res==='VICTORY')out.winner=0;else if(res==='DEFEAT')out.winner=1;
  else{const alive=(t     )=>sim.units.some((u     )=>u.team===t&&u.alive&&!u.incapacitated&&!u.editorRemoved&&!u.surrendered);if(alive(0)&&!alive(1))out.winner=0;else if(alive(1)&&!alive(0))out.winner=1;}
  if(out.winner!=null)e.sides[1-out.winner].broke=e.minutes||1;
  e.tactical={status:'done',result:out,at:war.time};
  e.log.push({t:war.time,text:'Fought out on the ground: '+(out.winner==null?'nothing decided':W.TEAMS[out.winner].name+' won')+'. Blue lost '+(out.dead[0]+out.wounded[0])+' ('+out.dead[0]+' killed), Red '+(out.dead[1]+out.wounded[1])+' ('+out.dead[1]+' killed)'+
   (out.captured&&(out.captured[0]||out.captured[1])?'; taken prisoner: '+out.captured[0]+' Blue, '+out.captured[1]+' Red':'')+'.'});
  W.endEngagement(war,e);
  war.stats.tactical=(war.stats.tactical||0)+1;
  return out;
 };
}
})(typeof globalThis!=='undefined'?globalThis:this);
