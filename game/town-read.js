/* GENERATED from src/town-read.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* town-read.js — Stage 2 "Neighbourhood" (G1a): reading the grown network the way people who know a town carry it in
   their heads (living-generator.md §5; STAGE2-PLAN.md §5.4). Owner: G.

   WHAT. From a plan's streets (axis-aligned centrelines, town-grow.js), computed once:
   - THE GRAPH. Every street split where another meets or crosses it; nodes are the junctions and ends, edges the pieces.
   - POCKETS. Take away the through roads (arterials, Main Street, collectors and the quarter lines); each connected set of
     the local streets left is a pocket, and its ENTRANCES are the junctions where it meets a through road. Alleys are
     ways round the back, counted apart; a mobile-home park's lanes are its pocket's streets. Measured on the design's
     prototype (pockets.cjs): a pre-war grid forty a median of 12 entrances, a lollipop forty 2, sometimes 1.
   - CUT POINTS AND BRIDGES of the whole graph (Tarjan's algorithm, iterative, linear in the streets): the junction a
     cul-de-sac cluster hangs on, the one street into a subdivision, with the size of what it cuts off; with them the
     river's bridges and the railway's level crossings as the plan marks them.
   - NEIGHBOURHOODS: the plan's additions (contiguous forties of one era and use, one plat) with their pockets, dwellings
     and entrances, the units the Precinct's city will be made of (generator §14).
   - STREET SIGHT FIELDS: for each street piece, how far one sees along it (the straight run it is part of, to the next
     bend, jog or end) and how many front doors face it.
   These are inputs, not behaviours: a group choosing a spot reads "one way in" (organized M8), a sergeant reads how many
   cars a perimeter takes, the county's cohorts enter by real entrances. Nothing is scripted on them.

   LIVE ENTRANCES. S.townStreetBlocked(plan, x, y, on) marks the street at a point blocked or open (a crash, a barricade,
   a burnt bus: infrastructure §8's blockages) and keeps each pocket's count of the gates still open (pocket.live).

   COST. Linear in the streets; MEASURED in UPDATE-LIVING-2-G.md (EST under 10 ms at 25,000). Pure: no simulation,
   worker-safe. Called by S.growTown for every grown plan (plan.pockets, plan.cuts, plan.read; each street's pocket,
   sight and doors). */
(function(){
'use strict';
const {Simulation:S}=CinderSim;
const THROUGH     ={arterial:1,main:1,collector:1,quarter:1};
const throughOf=(s     )=>s.kind?!!THROUGH[s.kind]:s.cls<=2;
const alleyOf=(s     )=>s.kind?s.kind==='alley':s.cls===4;

/* The street graph: {nodes: {x, y} as Float64Arrays, n, edges: [{a, b, s, len}], adj (CSR: start, list of edge ids)}. */
S.townStreetGraph=function(plan     ){
 const PS=plan.streets,B=128;
 const V=new Map(),Hz=new Map();
 const add=(m     ,k     ,id     )=>{let a=m.get(k);if(!a)m.set(k,a=[]);a.push(id);};
 for(const s of PS){const v=s.a[0]===s.b[0];
  const x0=Math.floor(Math.min(s.a[0],s.b[0])/B),x1=Math.floor(Math.max(s.a[0],s.b[0])/B),y0=Math.floor(Math.min(s.a[1],s.b[1])/B),y1=Math.floor(Math.max(s.a[1],s.b[1])/B);
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++)add(v?V:Hz,j*65536+i,s.id);}
 const cuts=PS.map((s     )=>{const v=s.a[0]===s.b[0];return v?[s.a[1],s.b[1]]:[s.a[0],s.b[0]];});
 /* every horizontal piece against the vertical ones in its buckets: where they meet, both are cut */
 for(const [k,hs] of Hz){const vs=V.get(k);if(!vs)continue;
  for(const h of hs){const sh=PS[h],y=sh.a[1],hx0=Math.min(sh.a[0],sh.b[0]),hx1=Math.max(sh.a[0],sh.b[0]);
   for(const v of vs){const sv=PS[v],x=sv.a[0],vy0=Math.min(sv.a[1],sv.b[1]),vy1=Math.max(sv.a[1],sv.b[1]);
    if(x>=hx0&&x<=hx1&&y>=vy0&&y<=vy1){cuts[h].push(x);cuts[v].push(y);}}}}
 /* collinear pieces touching end to end share their end node; one ending inside another cuts it there */
 const lineMap=new Map();
 for(const s of PS){const v=s.a[0]===s.b[0];add(lineMap,(v?'v':'h')+(v?s.a[0]:s.a[1]),s.id);}
 for(const ids of lineMap.values()){if(ids.length<2)continue;
  for(const i of ids){const si=PS[i],v=si.a[0]===si.b[0],lo=v?Math.min(si.a[1],si.b[1]):Math.min(si.a[0],si.b[0]),hi=v?Math.max(si.a[1],si.b[1]):Math.max(si.a[0],si.b[0]);
   for(const j of ids){if(i===j)continue;const sj=PS[j];for(const p of [sj.a,sj.b]){const t=v?p[1]:p[0];if(t>lo&&t<hi)cuts[i].push(t);}}}}
 const node=new Map(),nx       =[],ny       =[];
 const nodeAt=(x     ,y     )=>{const k=Math.round(x)*65536+Math.round(y);let n=node.get(k);if(n==null){n=nx.length;node.set(k,n);nx.push(x);ny.push(y);}return n;};
 const edges=[];
 for(const s of PS){const v=s.a[0]===s.b[0],c     =[...new Set(cuts[s.id])].sort((a     ,b     )=>a-b);
  for(let k=0;k+1<c.length;k++){if(c[k+1]-c[k]<=0)continue;
   const a=v?nodeAt(s.a[0],c[k]):nodeAt(c[k],s.a[1]),b=v?nodeAt(s.a[0],c[k+1]):nodeAt(c[k+1],s.a[1]);
   if(a!==b)edges.push({id:edges.length,a,b,s:s.id,len:c[k+1]-c[k]});}}
 const n=nx.length,deg=new Int32Array(n+1);
 for(const e of edges){deg[e.a]++;deg[e.b]++;}
 const start=new Int32Array(n+1);for(let i=0;i<n;i++)start[i+1]=start[i]+deg[i];
 const fill=start.slice(0,n),list=new Int32Array(2*edges.length);
 for(const e of edges){list[fill[e.a]++]=e.id;list[fill[e.b]++]=e.id;}
 return{n,x:Float64Array.from(nx),y:Float64Array.from(ny),edges,start,list,nodeOf:(x     ,y     )=>node.get(Math.round(x)*65536+Math.round(y))};
};

/* Articulation points and bridges, iteratively (Tarjan 1972): for each cut point, the most nodes one removal cuts off. */
function tarjan(G     ){
 const n=G.n,disc=new Int32Array(n).fill(-1),low=new Int32Array(n),size=new Int32Array(n),cutOff=new Int32Array(n),art=new Uint8Array(n);
 const bridge=new Uint8Array(G.edges.length);
 const stackN=new Int32Array(n),stackE=new Int32Array(n),stackI=new Int32Array(n);
 let t=0;
 for(let r=0;r<n;r++){
  if(disc[r]>=0)continue;
  let sp=0;stackN[0]=r;stackE[0]=-1;stackI[0]=G.start[r];disc[r]=low[r]=t++;size[r]=1;let rootKids=0;
  while(sp>=0){
   const u=stackN[sp];
   if(stackI[sp]<G.start[u+1]){
    const eid=G.list[stackI[sp]++];if(eid===stackE[sp])continue;
    const e=G.edges[eid],w=e.a===u?e.b:e.a;
    if(disc[w]<0){disc[w]=low[w]=t++;size[w]=1;sp++;stackN[sp]=w;stackE[sp]=eid;stackI[sp]=G.start[w];if(u===r)rootKids++;}
    else if(disc[w]<low[u])low[u]=disc[w];
   }else{
    sp--;
    if(sp>=0){const p=stackN[sp];size[p]+=size[u];if(low[u]<low[p])low[p]=low[u];
     if(low[u]>disc[p])bridge[stackE[sp+1]]=1;
     if(p!==r&&low[u]>=disc[p]){art[p]=1;if(size[u]>cutOff[p])cutOff[p]=size[u];}
     if(p===r&&size[u]>cutOff[p])cutOff[p]=size[u];}
   }
  }
  if(rootKids<2)art[r]=0;else art[r]=1;
 }
 return{art,bridge,cutOff};
}

S.townRead=function(plan     ){
 const PS=plan.streets,G=S.townStreetGraph(plan),E=G.edges;
 /* ---- pockets ---- */
 const thru=new Uint8Array(G.n);
 for(const e of E){const s=PS[e.s];if(throughOf(s)){thru[e.a]=1;thru[e.b]=1;}}
 const par=new Int32Array(G.n);for(let i=0;i<G.n;i++)par[i]=i;
 const find=(i     )=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i];}return i;};
 for(const e of E){const s=PS[e.s];if(throughOf(s)||alleyOf(s))continue;if(!thru[e.a]&&!thru[e.b]){const a=find(e.a),b=find(e.b);if(a!==b)par[a]=b;}}
 const deg=new Int32Array(G.n);for(const e of E){if(alleyOf(PS[e.s]))continue;deg[e.a]++;deg[e.b]++;}
 const P=new Map();const pocketOfNode=new Int32Array(G.n).fill(-1);
 const pk=(r     )=>{let p=P.get(r);if(!p){p={id:P.size,nodes:new Set(),entr:new Map(),streets:new Set(),forty:new Map(),back:0,dead:0,len:0};P.set(r,p);}return p;};
 for(const e of E){const s=PS[e.s];if(throughOf(s)||alleyOf(s))continue;
  for(const v of [e.a,e.b])if(!thru[v])pk(find(v)).nodes.add(v);
  const inner=!thru[e.a]?e.a:!thru[e.b]?e.b:-1;if(inner<0)continue;
  const p=pk(find(inner));p.streets.add(e.s);p.len+=e.len;if(s.forty>=0)p.forty.set(s.forty,(p.forty.get(s.forty)||0)+e.len);
  for(const v of [e.a,e.b])if(thru[v]){const o=v===e.a?e.b:e.a;let a=p.entr.get(v);if(!a)p.entr.set(v,a=[]);a.push([G.x[o],G.y[o]]);}}
 const pockets     =[];
 for(const p of P.values()){
  for(const v of p.nodes){pocketOfNode[v]=pockets.length;if(deg[v]===1)p.dead++;}
  let bf=-1,bl=0;for(const [f,l] of p.forty)if(l>bl||l===bl&&f<bf){bl=l;bf=f;}
  const F=bf>=0&&plan.forties?plan.forties[bf]:null;
  const entr=[...p.entr.keys()].sort((a,b)=>a-b);
  pockets.push({id:pockets.length,nodes:p.nodes.size,junctions:p.nodes.size,entrances:entr.map(v=>[G.x[v],G.y[v]]),entranceNodes:entr,live:entr.length,
   gates:entr.map(v=>({x:G.x[v],y:G.y[v],to:p.entr.get(v)})),
   deadEnds:p.dead,backWays:0,streets:[...p.streets].sort((a,b)=>a-b),forty:bf,tpl:F?F.tpl:null,era:F?F.era:0,len:Math.round(p.len),dwellings:0,cells:[]});}
 /* alleys from a pocket's ground: ways round the back, counted apart */
 for(const e of E){if(!alleyOf(PS[e.s]))continue;for(const v of [e.a,e.b])if(pocketOfNode[v]>=0)pockets[pocketOfNode[v]].backWays++;}
 for(const pkt of pockets)for(const sid of pkt.streets)PS[sid].pocket=pkt.id;
 /* dwellings and cells by the street their building faces */
 const cellsOf=new Map();
 for(const b of plan.buildings){if(b.street==null||b.street<0)continue;const p=PS[b.street].pocket;if(p==null)continue;
  pockets[p].dwellings+=b.dwellings.length;let c=cellsOf.get(p);if(!c)cellsOf.set(p,c=new Set());c.add(b.cell);}
 for(const [p,c] of cellsOf)pockets[p].cells=[...c].sort((a,b)=>a-b);
 /* ---- cut points, bridges ---- */
 const T=tarjan(G),cuts=[];
 for(let v=0;v<G.n;v++)if(T.art[v])cuts.push({id:cuts.length,x:G.x[v],y:G.y[v],kind:'cut point',cuts:T.cutOff[v]});
 for(const e of E)if(T.bridge[e.id]){const s=PS[e.s];cuts.push({id:cuts.length,x:(G.x[e.a]+G.x[e.b])/2,y:(G.y[e.a]+G.y[e.b])/2,kind:'link',street:e.s,dead:s.deadEnd?1:0});}
 for(const s of PS)if(s.bridge)cuts.push({id:cuts.length,x:(s.a[0]+s.b[0])/2,y:(s.a[1]+s.b[1])/2,kind:'bridge',street:s.id});
 for(const c of plan.crossings||[])cuts.push({id:cuts.length,x:c.x,y:c.y,kind:'crossing'});
 /* ---- sight along each street: its straight run through nodes where it goes on in line; doors facing it ---- */
 const sight=new Float32Array(PS.length),doors=new Uint16Array(PS.length);
 {const runs=new Map();
  for(const s of PS){const v=s.a[0]===s.b[0];const key=(v?'v':'h')+(v?s.a[0]:s.a[1]);let a=runs.get(key);if(!a)runs.set(key,a=[]);a.push(s);}
  for(const list of runs.values()){
   const v=list[0].a[0]===list[0].b[0],lo=(s     )=>v?Math.min(s.a[1],s.b[1]):Math.min(s.a[0],s.b[0]),hi=(s     )=>v?Math.max(s.a[1],s.b[1]):Math.max(s.a[0],s.b[0]);
   list.sort((a     ,b     )=>lo(a)-lo(b)||hi(a)-hi(b));
   let i=0;while(i<list.length){let j=i,end=hi(list[i]);while(j+1<list.length&&lo(list[j+1])<=end+.5){j++;if(hi(list[j])>end)end=hi(list[j]);}
    const len=end-lo(list[i]);for(let k=i;k<=j;k++){sight[list[k].id]=len;}i=j+1;}}
  for(const b of plan.buildings)if(b.street!=null&&b.street>=0&&b.use!=='out')doors[b.street]++;
  for(const s of PS){s.sight=Math.round(sight[s.id]);s.doors=doors[s.id];}}
 /* ---- neighbourhoods: the additions with their pockets ---- */
 const neighbourhoods=(plan.additions||[]).map((A     )=>{const fs=new Set(A.forties);const ps       =pockets.filter((p     )=>fs.has(p.forty));
  let dw=0;for(const b of plan.buildings)if(fs.has(b.forty))dw+=b.dwellings.length;
  return{id:A.id,name:A.name,era:A.era,use:A.use,tpl:A.tpl,forties:A.forties,pockets:ps.map(p=>p.id),dwellings:dw,entrances:ps.reduce((n,p)=>n+p.entrances.length,0)};});
 /* ---- by template, what a map reader would say ---- */
 const byTpl     ={};
 for(const p of pockets){if(p.nodes<4||!p.tpl)continue;const t=byTpl[p.tpl]||(byTpl[p.tpl]={pockets:0,junctions:0,entrances:0,med:[]});t.pockets++;t.junctions+=p.nodes;t.entrances+=p.entrances.length;t.med.push(p.entrances.length);}
 for(const t of Object.values     (byTpl)){t.med.sort((a     ,b     )=>a-b);t.entrancesMedian=t.med[Math.floor(t.med.length/2)];t.entrancesPer10Junctions=+(10*t.entrances/t.junctions).toFixed(1);delete t.med;}
 const summary={nodes:G.n,edges:E.length,pockets:pockets.length,cutPoints:cuts.filter(c=>c.kind==='cut point').length,links:cuts.filter(c=>c.kind==='link').length,
  bridges:cuts.filter(c=>c.kind==='bridge').length,crossings:cuts.filter(c=>c.kind==='crossing').length,byTemplate:byTpl};
 return{graph:G,pockets,cuts,neighbourhoods,sight:{len:sight,doors},summary,
  pocketsSchema:pockets.map((p     )=>({id:p.id,cells:p.cells,entrances:p.entrances,gates:p.gates,live:p.live,nodes:p.nodes,deadEnds:p.deadEnds,backWays:p.backWays,
   tpl:p.tpl,era:p.era,dwellings:p.dwellings,streets:p.streets})),
  cutsSchema:cuts};
};

/* A street blocked or opened again at a point (a crash, a barricade, a burnt bus: infrastructure §8's blockages): each
   pocket keeps how many of its entrances can still be driven through (pocket.live). A gate is shut when every piece of
   street leading from it into the pocket is blocked. Returns the pockets whose count changed. */
S.townStreetBlocked=function(plan     ,x     ,y     ,on     ){
 const B=plan.blocks||(plan.blocks=[]);
 const k=B.findIndex((b     )=>b.x===x&&b.y===y);if(on&&k<0)B.push({x,y});else if(!on&&k>=0)B.splice(k,1);
 const onPiece=(ax     ,ay     ,bx     ,by     )=>B.some((b     )=>ax===bx?Math.abs(b.x-ax)<=1&&b.y>=Math.min(ay,by)-1&&b.y<=Math.max(ay,by)+1:Math.abs(b.y-ay)<=1&&b.x>=Math.min(ax,bx)-1&&b.x<=Math.max(ax,bx)+1);
 const changed=[];
 for(const p of plan.pockets||[]){if(!p.gates)continue;
  const near=p.gates.some((g     )=>g.to.some(([tx,ty]     )=>g.x===tx?Math.abs(x-g.x)<=1&&y>=Math.min(g.y,ty)-1&&y<=Math.max(g.y,ty)+1:Math.abs(y-g.y)<=1&&x>=Math.min(g.x,tx)-1&&x<=Math.max(g.x,tx)+1));
  if(!near)continue;
  const live=p.gates.filter((g     )=>g.to.some(([tx,ty]     )=>!onPiece(g.x,g.y,tx,ty))).length;
  if(live!==p.live){p.live=live;changed.push(p);}}
 return changed;
};
})();
