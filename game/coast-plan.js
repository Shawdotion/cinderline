/* GENERATED from src/coast-plan.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* coast-plan.js — The Old Coast 7.0 "The Parish" (builder G): the land as data (HOUSEHOLD-ROGUE.md §10.1-§10.3, §16.3).

   WHAT. A tile of the Old Coast, about 3 x 2 km, holding two parishes of the bourg form either side of the Aure: the
   post's on the north bank (the English obedience, its Norman lord fled in 1417-19 and his manor held for the king) and
   the French one on the south, each with its church, its manor, its cours and cottages, its closes and strips; the
   great road crossing the river by a stone bridge, the lane between the churches by a ford. Laid the way such land was
   made, stage by stage, never fitted to a picture:
   A BONES      the plateau (60-90 m) cut by the Aure's valley (its floor 34-48 m down, wandering), rolling ground on it
                (value noise, damped on the alluvium), the fall of the valley down its course (EST throughout)
   B WATER      depressions filled (priority flood, Barnes et al. 2014), D8 directions, flow accumulated with the Aure's
                catchment above the tile coming in at its upstream edge; a river where the catchment is past a threshold,
                bankfull width a√Q and depth cQ^f (Leopold & Maddock 1953; a, c EST); brooks from the springs; the
                meadow on the floodplain; soil by position (alluvium, clay low and wet, loam above, thin on the steep)
   C PARISHES   the churches on the spring line (two thirds up the valley side where water comes out, dry, water to
                hand, facing south where it can), 1.5-2.7 km apart (EST); the river is the boundary
   D LORDSHIPS  one manor a parish: moated on the clay where there is clay with water to feed it (platform 40-70 m, moat
                6-12 m wide and 1.5-2 m deep, one causeway to a gatehouse: EST), else on a rise near the church
   E ROADS      by least cost on the ground: the Bayeux road on dry ground and ridges, crossing where a stone bridge is
                cheapest; the lane between the churches at a ford, where the river runs over a riffle (the steepest
                reach: wide and shallow over gravel); lanes from each church to the road and from each manor's gate;
                holloways where a lane climbs, worn 1-3 m deep by slope and rank (EST)
   F FIELDS     the bocage: closes of about 0.5-2 ha on hedge banks, smaller near the farmsteads and larger out (the
                closes were split from the farmsteads outward), a gate each, the lanes between banks; open fields
                toward Caen on the loam: furlongs of 100-250 m, selions 6-10 m running down the slope (Hall 2014: an
                English source, the Norman plain's open field is the citation pass's); meadow by the river, orchards
                round the cours, common on the thin ground
   G SETTLEMENT the bourg: the church in its walled yard, the place before its gate, the presbytery, the tithe barn, the
                smithy at the junction, the cours (house, barn, byre and bakehouse round a yard with one gate) and
                cottages along the street from the church; hamlets along the roads; the manors' halls, kitchens,
                chapels, gatehouses, dovecotes (a lord's right in Normandy) and base courts
   H WORKS      cut for 7.0 (C2): no mill and no leat; mills:[]
   I HISTORY    plots empty since the plague (20-35 % a parish, by plot: a street with gaps like missing teeth, EST),
                parishes burnt in 1346 (Edward III's march to Caen, as recalled) with ruins never rebuilt, every
                building's age and fabric by status and date (Caen stone for the church, the manor and the richer
                laboureurs' houses; timber and cob under thatch for most); the hearths and their holdings
   Stage J (the register) and K (the manifests) are coast-folk.js's, with the weather and the river.

   THE RULES. One stream per stage (a hash of the seed and the stage's name), so a change to one stage never moves
   another's draws. Arithmetic + - * / sqrt floor imul and the exact Math functions only (abs, min, max, round); the
   one logarithm (the wetness index) is CinderDMath's: the same plan in every engine and in a worker. Pure data: the
   plan never touches a simulation. S.coastParishPlan(seed, opts) keeps the last few plans by (seed, tile, year) and hands
   out the kept one itself: nobody writes into a plan (the world's changes are W's log, R's).

   THE ENGINE'S SHAPES. Buildings stand square to the compass, as the engine's walls are axis-aligned boxes (a church is
   oriented anyway: its chancel to the east). Hedges and roads are polylines at any angle; K lays them as country.js
   lays hedgerows, in short boxes. A river's points carry the water's surface at mean flow (z); the bank's top is N.bank
   above it. plan.ground.z is the land without the channel and without the holloways' cuts (K's relief wrapper adds
   them; S.coastReliefAt is the same sum, for the plan's own readers).

   CUT (§16.12). C1 ridge and furrow: the strips are drawn flat by colour (ridge:null); the holloways and the moat are
   kept. C2 the mill and its leat.

   THE NAME. The seam's S.coastPlan was taken in 5.9 by shores.js (the landing coasts' planner), so the parish's plan is
   S.coastParishPlan, marked .parish (7.0 integration).
   THE SWITCH. S.coastPlanModel (in S.coastSwitches and S.livingSwitches). Off, S.coastParishPlan answers null and nothing is
   registered anywhere. Nothing a battle runs calls this file. */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S}=root.CinderSim;
const CP=S.coastPlanModel||(S.coastPlanModel={on:true});
for(const L of [S.coastSwitches||(S.coastSwitches=[]),S.livingSwitches||(S.livingSwitches=[])])if(!L.includes('coastPlanModel'))L.push('coastPlanModel');
const D=()=>root.CinderDMath;
const now=typeof performance!=='undefined'&&performance.now?()=>performance.now():()=>Date.now();

/* ---- the figures (EST unless cited) ---------------------------------------------------------------------------- */
const N=CP.n=Object.assign(CP.n||{},{
 tiles:{two:{w:3000,h:2000}},
 cell:20,                                    // m, the plan's ground grid
 plateau:[60,90],deep:[28,42],half:[560,800],fall:[1.2,2],wander:[150,260],   // m; the valley's half-width; m a km down it
 foot:{at:.55,h:.3,k:1.3},                   // the clay footslope: out to this share of the side, up to this share of the depth
 noise:[[700,7],[240,3],[90,1.2]],            // wavelength and amplitude (m) of the rolling ground
 floorDamp:.35,                              // the alluvium keeps this share of the noise
 upstream:[150,220],                         // km² of the Aure's catchment above the tile
 runoff:.010,                                // m³/s a km² at mean flow (about 320 mm a year)
 brook:.3,                                   // km²: a brook where the catchment passes this
 width:{a:5,min:1.2},depth:{c:.38,f:.4,pool:2.8,riffle:.9,min:.25},   // bankfull a√Q; mean depth cQ^f; pools and riffles
 bank:.8,meadow:1,                           // m: the bank's top and the meadow over the water at mean flow
 flood:{reach:25,above:2.5,keep:.3},        // cells from the river; m over it; the share of relief the meadow keeps
 soil:{clay:.35,claySlope:.07,thin:.12},
 church:{spring:.3,band:.2,water:250,slope:.10,river:150,edge:350,edgeX:600,apart:[1500,2700]},   // the spring line at the foot's top
 manor:{near:[200,800],platform:[40,70],moat:[6,12],moatD:[1.5,2],feed:260,flat:.04,causeway:4},
 road:{width:{1:5,2:3.2,3:2.6},slope:.05,band:30,flood:{1:3,2:1.6,3:1.6},brook:3,reuse:.55,ford:4,
  hollow:{slope:.045,run:40,base:.8,k:18,min:1,max:3,rank:{1:.8,2:1,3:.7}},deck:4.2,bridgeOff:500},
 ford:{apart:10,n:4},
 hearths:[32,52],bourg:.62,hamlets:[2,4],hamletMax:10,buildSlope:.16,
 plot:{cour:{front:[30,38],depth:[38,50]},cottage:{front:[14,18],depth:[20,28]},presbytery:{front:[22,22],depth:[26,26]},
  tithebarn:{front:[30,30],depth:[16,16]},smithy:{front:[18,18],depth:[20,20]},gap:[2,7],set:2,reach:700},
 churchyard:[48,34],place:[30,24],
 close:{pitch:95,jitter:.25,split:380,merge:750,gate:3.5,bank:[1,1.5],hedge:2.5},
 furlong:{pitch:200,edge:[6,24],selion:[6,10],open:.72},
 history:{empty:[.2,.35],burnt1346:.5,ruin:.6,rich:.15},
 want:{laboureur:[6,18],cottager:[.3,1.5],smith:[.5,2],priest:[2,4],lord:[15,40],post:[15,40]},
 cacheSize:3
});
CP.stats=CP.stats||{built:0,cached:0,ms:0,last:null};

/* ---- dice: arithmetic only --------------------------------------------------------------------------------------- */
function mix32(h     ){h^=h>>>16;h=Math.imul(h,0x21f0aaad);h^=h>>>15;h=Math.imul(h,0x735a2d97);h^=h>>>15;return h>>>0;}
function hs(s     ){let h=2166136261;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
/* a stage's stream: mulberry32 from the seed and the stage's name */
function stream(seed     ,name     ){let a=mix32((seed|0)^hs(name))|0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
/* an object's own draw, the same in any order of asking */
const h01=(k     ,a     ,b     ,c     )=>mix32(mix32(mix32((k|0)^Math.imul(a|0,0x9e3779b1))^Math.imul(b|0,0x85ebca6b))^Math.imul(c|0,0xc2b2ae35))/4294967296;
const U=(r     ,a     )=>a[0]+(a[1]-a[0])*r();
const clamp=(x     ,a     ,b     )=>x<a?a:x>b?b:x;
const sm=(t     )=>t*t*(3-2*t);
const r1=(x     )=>Math.round(x*10)/10,r2=(x     )=>Math.round(x*100)/100;
const len=(ax     ,ay     ,bx     ,by     )=>Math.sqrt((bx-ax)*(bx-ax)+(by-ay)*(by-ay));
function noise(K     ){
 const h2=(x     ,y     ,k     )=>mix32(Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(k|0,2246822519)^K)/4294967296;
 return(x     ,y     ,k     )=>{const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);
  const a=h2(ix,iy,k),b=h2(ix+1,iy,k),c=h2(ix,iy+1,k),d=h2(ix+1,iy+1,k);return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy;};
}
/* a binary heap of cells keyed by a number, ties by the cell's index (so every engine pops the same order) */
function heap(cap     ){const I=new Int32Array(cap),K=new Float64Array(cap);let m=0;
 const lt=(a     ,b     )=>K[a]<K[b]||K[a]===K[b]&&I[a]<I[b],sw=(a     ,b     )=>{const i=I[a],k=K[a];I[a]=I[b];K[a]=K[b];I[b]=i;K[b]=k;};
 return{n:()=>m,key:()=>K[0],push(i     ,k     ){if(m>=cap)return;let p=m++;I[p]=i;K[p]=k;while(p>0){const q=(p-1)>>1;if(!lt(p,q))break;sw(p,q);p=q;}},
  pop(){const top=I[0];m--;if(m>0){I[0]=I[m];K[0]=K[m];let p=0;for(;;){const a=2*p+1,b=a+1;let s=p;if(a<m&&lt(a,s))s=a;if(b<m&&lt(b,s))s=b;if(s===p)break;sw(p,s);p=s;}}return top;}};}
const DI=[1,-1,0,0,1,1,-1,-1],DJ=[0,0,1,-1,1,-1,1,-1],DL=[1,1,1,1,Math.SQRT2,Math.SQRT2,Math.SQRT2,Math.SQRT2];
function chaikin(p     ){if(p.length<3)return p;const o=[p[0]];for(let k=0;k<p.length-1;k++){const a=p[k],b=p[k+1];
 o.push(a.map((v     ,i     )=>.75*v+.25*b[i]),a.map((v     ,i     )=>.25*v+.75*b[i]));}o.push(p[p.length-1]);return o;}
/* Douglas-Peucker on [x, y, ...] points */
function simplify(p     ,tol     ){if(p.length<3)return p;const keep=new Uint8Array(p.length);keep[0]=keep[p.length-1]=1;const st=[[0,p.length-1]];
 while(st.length){const [a,b]     =st.pop();const ax=p[a][0],ay=p[a][1],bx=p[b][0],by=p[b][1],L=len(ax,ay,bx,by)||1e-9;let worst=-1,wd=tol;
  for(let k=a+1;k<b;k++){const d=Math.abs((bx-ax)*(ay-p[k][1])-(ax-p[k][0])*(by-ay))/L;if(d>wd){wd=d;worst=k;}}
  if(worst>0){keep[worst]=1;st.push([a,worst],[worst,b]);}}
 return p.filter((q     ,k     )=>keep[k]);}
/* multi-source breadth-first steps (8-neighbour) to a limit: steps and the nearest source */
function bfs(T     ,src     ,limit     ){const {gw,gh}=T,n=gw*gh,d=new Uint16Array(n).fill(65535),nr=new Int32Array(n).fill(-1),Q=new Int32Array(n);let a=0,b=0;
 for(const c of src)if(d[c]===65535){d[c]=0;nr[c]=c;Q[b++]=c;}
 while(a<b){const c=Q[a++];if(d[c]>=limit)continue;const ci=c%gw,cj=(c-ci)/gw;
  for(let k=0;k<8;k++){const i=ci+DI[k],j=cj+DJ[k];if(i<0||j<0||i>=gw||j>=gh)continue;const q=j*gw+i;if(d[q]!==65535)continue;d[q]=d[c]+1;nr[q]=nr[c];Q[b++]=q;}}
 return{d,nr};}

/* ---- the plan, kept by (seed, tile, year) ------------------------------------------------------------------------ */
const CACHE       =[];
S.coastParishPlan=function(seed     ,opts     ){
 if(!CP.on)return null;
 opts=opts||{};const tile=N.tiles[opts.tile||'two']?opts.tile||'two':'two',year=Math.round(opts.year||1431);
 const key=(seed|0)+'|'+tile+'|'+year,hit     =CACHE.find(c=>c.key===key);
 if(hit){CP.stats.cached++;return hit.plan;}
 const t0=now(),plan     =build(seed|0,tile,year);
 plan.ms=+(now()-t0).toFixed(1);CP.stats.built++;CP.stats.ms+=plan.ms;CP.stats.last=plan.ms;
 CACHE.unshift({key,plan});if(CACHE.length>N.cacheSize)CACHE.length=N.cacheSize;
 return plan;
};
S.coastParishPlan.parish=true;
S.coastPlanForget=function(){CACHE.length=0;};

function build(seed     ,tile     ,year     ){
 const {w,h}=N.tiles[tile],C=N.cell,gw=Math.round(w/C)+1,gh=Math.round(h/C)+1;
 const T={seed,tile,year,w,h,C,gw,gh,buildings:[],plots:[],hearths:[],roads:[],names:{}};
 /* the stages in the order the land was made (G before F: the closes were split from the farmsteads outward) */
 const ms     ={};for(const [k,f] of [['A',bones],['B',water],['C',parishes],['D',lordships],['E',roads],['G',settlement],['F',fields],['I',history]]       ){const t=now();f(T);ms[k]=+(now()-t).toFixed(1);}
 const plan     =assemble(T);plan.stats.stageMs=ms;return plan;
}

/* ---- grid readers -------------------------------------------------------------------------------------------------- */
const cellOf=(T     ,x     ,y     )=>clamp(Math.round(y/T.C),0,T.gh-1)*T.gw+clamp(Math.round(x/T.C),0,T.gw-1);
function zAt(T     ,z     ,x     ,y     ){const fx=clamp(x/T.C,0,T.gw-1.000001),fy=clamp(y/T.C,0,T.gh-1.000001),i=Math.floor(fx),j=Math.floor(fy),u=fx-i,v=fy-j,k=j*T.gw+i;
 return z[k]*(1-u)*(1-v)+z[k+1]*u*(1-v)+z[k+T.gw]*(1-u)*v+z[k+T.gw+1]*u*v;}

/* ---- A BONES -------------------------------------------------------------------------------------------------------- */
function bones(T     ){
 const r=stream(T.seed,'A bones'),{w,h,C,gw,gh}=T;
 const P0=U(r,N.plateau),deep=U(r,N.deep),half=U(r,N.half),fall=U(r,N.fall)/1000,wander=U(r,N.wander),east=r()<.5,y0=h*(.45+.1*r());
 const vn=noise((r()*4294967296)>>>0),axis=(x     )=>y0+wander*(2*vn(x/1300,3.5,9)-1);
 /* the valley's side: a gentle footslope on the clay up to the spring line (N.foot of the depth), then the limestone's
    steeper scarp to the plateau's edge; the springs come out where the two meet (the Bessin's Lias under its Jurassic
    limestone, as recalled) */
 const F=N.foot,prof=(t     )=>t<=F.at?F.h*D().exp(F.k*D().ln(Math.max(t/F.at,1e-9))):F.h+(1-F.h)*sm((t-F.at)/(1-F.at));
 const z=new Float32Array(gw*gh);
 for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){
  const x=i*C,y=j*C,s=Math.abs(y-axis(x))/half,v=s<=.22?1:s>=1?0:1-prof((s-.22)/.78);
  let nz=0,k=0;for(const [L,A] of N.noise)nz+=A*(2*vn(x/L,y/L,++k)-1);
  z[j*gw+i]=P0-deep*v-fall*(east?x:w-x)+nz*(N.floorDamp+(1-N.floorDamp)*(1-v));
 }
 T.A={P0,deep,half,fall,east,y0,wander,axis};T.z=z;T.z0=Float32Array.from(z);
 T.floor=(x     )=>P0-deep-fall*(east?x:w-x);
}

/* ---- B WATER -------------------------------------------------------------------------------------------------------- */
function water(T     ){
 const {gw,gh,C,z}=T,n=gw*gh,r=stream(T.seed,'B water');
 const upCol=T.A.east?0:gw-1,edge=(i     ,j     )=>i===0||j===0||i===gw-1||j===gh-1;
 /* the filled surface: every edge cell but the upstream edge's is an outlet (the Aure comes in at the upstream edge) */
 const zf=new Float64Array(n),seen=new Uint8Array(n),order=new Int32Array(n),H=heap(n+8);let no=0;
 for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){if(!edge(i,j)||i===upCol)continue;const c=j*gw+i;zf[c]=z[c];seen[c]=1;H.push(c,zf[c]);}
 while(H.n()){const c=H.pop();order[no++]=c;const ci=c%gw,cj=(c-ci)/gw;
  for(let k=0;k<8;k++){const i=ci+DI[k],j=cj+DJ[k];if(i<0||j<0||i>=gw||j>=gh)continue;const q=j*gw+i;if(seen[q])continue;seen[q]=1;zf[q]=Math.max(z[q],zf[c]+1e-3*DL[k]);H.push(q,zf[q]);}}
 /* D8: the steepest way down on the filled surface */
 const rcv=new Int32Array(n).fill(-1);
 /* (in a filled hollow the water goes by the hollow's old bottom, not the straight line the filling would give) */
 for(let c=0;c<n;c++){const ci=c%gw,cj=(c-ci)/gw;if(edge(ci,cj)&&ci!==upCol)continue;let best=-1,bs=0;const filled=zf[c]>z[c]+.01;
  for(let k=0;k<8;k++){const i=ci+DI[k],j=cj+DJ[k];if(i<0||j<0||i>=gw||j>=gh)continue;const q=j*gw+i;if(!(zf[q]<zf[c]))continue;
   const d=filled?1e6-z[q]-1e-3*DL[k]:(zf[c]-zf[q])/DL[k];if(d>bs){bs=d;best=q;}}rcv[c]=best;}
 /* the catchment: every cell's own ground, and the Aure's upstream catchment at the lowest cell of the upstream edge
    near the valley's axis */
 const acc=new Float64Array(n).fill(C*C),Aup=U(r,N.upstream),xUp=upCol*C;let jin=1,zb=Infinity;
 for(let j=1;j<gh-1;j++){if(Math.abs(j*C-T.A.axis(xUp))>T.A.half*.4)continue;const c=j*gw+upCol;if(z[c]<zb){zb=z[c];jin=j;}}
 const cin=jin*gw+upCol;acc[cin]+=Aup*1e6;
 for(let k=no-1;k>=0;k--){const c=order[k];if(rcv[c]>=0)acc[rcv[c]]+=acc[c];}
 const str=new Int16Array(n).fill(-1),main=[];
 for(let c=cin;c>=0&&main.length<n;c=rcv[c]){main.push(c);str[c]=0;}
 /* brooks from their springs (a head is a stream cell no stream comes into) down to where they join */
 const thr=N.brook*1e6,up=new Uint8Array(n);
 for(let c=0;c<n;c++)if(acc[c]>=thr&&rcv[c]>=0)up[rcv[c]]=1;
 const brooks=[];
 for(let c=0;c<n;c++){if(acc[c]<thr||str[c]>=0||up[c])continue;const cells=[];let q=c;
  while(q>=0&&str[q]<0){cells.push(q);q=rcv[q];}
  if(q>=0)cells.push(q);
  if(cells.length<5)continue;const id=brooks.length+1;for(const k of cells)if(str[k]<0)str[k]=id;brooks.push({cells,join:q>=0?str[q]:-1,head:c});}
 const surf=(c     )=>zf[c]-N.bank;
 const line=(cells     )=>{let p=cells.map((c     )=>{const i=c%gw,j=(c-i)/gw;return[i*C,j*C,surf(c)];});p=chaikin(chaikin(p));
  let m=Infinity;for(const q of p){m=Math.min(m,q[2]);q[0]=r1(q[0]);q[1]=r1(q[1]);q[2]=r2(m);}return p;};
 const shape=(A     )=>{const Q=A*N.runoff,mean=N.depth.c*D().exp(N.depth.f*D().ln(Math.max(Q,1e-6)));
  return{Q:r2(Q*1000)/1000,width:r1(Math.max(N.width.min,N.width.a*Math.sqrt(Q))),depth0:r2(Math.max(N.depth.min,N.depth.pool*mean)),mean};};
 const Am=acc[main[main.length-1]]/1e6,sh=shape(Am);
 const rivers=[{id:'aure',name:'l\'Aure',kind:'river',pts:line(main),width:sh.width,depth0:sh.depth0,Q:sh.Q,area:r1(Am),
  bed:r2(N.depth.riffle*sh.mean),fords:[],bridges:[],mills:[]}];
 for(const b of brooks){const A=acc[b.cells[b.cells.length-1]]/1e6,s=shape(A);
  rivers.push({id:'brook'+rivers.length,name:null,kind:'brook',pts:line(b.cells),width:s.width,depth0:s.depth0,Q:s.Q,area:r2(A),
   joins:b.join===0?'aure':b.join>0?'brook'+b.join:null,spring:[b.cells[0]%gw*C,Math.floor(b.cells[0]/gw)*C],fords:[],bridges:[],mills:[]}       );}
 /* the meadow: low ground near the river levelled toward it (the floodplain the river built) */
 const fr=bfs(T,main,N.flood.reach),flood=new Uint8Array(n);
 for(let c=0;c<n;c++){const s=fr.nr[c];if(s<0)continue;const zr=zf[s];if(str[c]===0){z[c]=zr;flood[c]=1;continue;}
  if(z[c]<zr+N.flood.above){flood[c]=1;const m=zr-N.bank+N.meadow;z[c]=m+N.flood.keep*(z[c]-m);}}
 /* the band the river takes on the grid: its cells and their four neighbours (an 8-connected path cannot slip through) */
 const band=new Uint8Array(n);
 for(const c of main){band[c]=1;const ci=c%gw,cj=(c-ci)/gw;for(let k=0;k<4;k++){const i=ci+DI[k],j=cj+DJ[k];if(i>=0&&j>=0&&i<gw&&j<gh)band[j*gw+i]=1;}}
 /* slopes, wetness (a topographic index, ln(a / tan b), CinderDMath's log), soil, and which bank */
 const gx=new Float32Array(n),gy=new Float32Array(n),slope=new Float32Array(n),wet=new Float32Array(n),soil=new Uint8Array(n);
 const deep=T.A.deep,ry=new Float32Array(gw),rc=new Float32Array(gw);
 for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const c=j*gw+i,a=z[j*gw+Math.max(0,i-1)],b=z[j*gw+Math.min(gw-1,i+1)],d=z[Math.max(0,j-1)*gw+i],e=z[Math.min(gh-1,j+1)*gw+i];
  gx[c]=(b-a)/((Math.min(gw-1,i+1)-Math.max(0,i-1))*C);gy[c]=(e-d)/((Math.min(gh-1,j+1)-Math.max(0,j-1))*C);slope[c]=Math.sqrt(gx[c]*gx[c]+gy[c]*gy[c]);}
 for(let c=0;c<n;c++){const ci=c%gw,hA=z[c]-T.floor(ci*C);
  wet[c]=r2(clamp((D().ln(acc[c]/C/Math.max(slope[c],.002))-6)/10,0,1));
  soil[c]=flood[c]?0:slope[c]>N.soil.thin?3:(hA<N.soil.clay*deep&&slope[c]<N.soil.claySlope)||(wet[c]>.6&&hA<.5*deep)?1:2;}
 for(const c of main){const i=c%gw;ry[i]+=Math.floor(c/gw)*C;rc[i]++;}
 for(let i=0;i<gw;i++)if(rc[i])ry[i]/=rc[i];
 for(let i=0;i<gw;i++)if(!rc[i]){let a=i,b=i;while(a>0&&!rc[a])a--;while(b<gw-1&&!rc[b])b++;ry[i]=rc[a]&&rc[b]?(ry[a]+ry[b])/2:rc[a]?ry[a]:ry[b];}
 const side=new Uint8Array(n);for(let c=0;c<n;c++){const i=c%gw;side[c]=band[c]?255:Math.floor(c/gw)*C<ry[i]?0:1;}
 const dRiv=bfs(T,main,60),dWat=bfs(T,main.concat(...brooks.map(b=>b.cells)),30);
 Object.assign(T,{zf,rcv,acc,str,main,brooks,rivers,flood,band,gx,gy,slope,wet,soil,side,ry,dRiv:dRiv.d,nrRiv:dRiv.nr,dWat:dWat.d});
}

/* ---- C PARISHES ----------------------------------------------------------------------------------------------------- */
const SAINTS=['Saint-Vigor','Saint-Martin','Saint-Loup','Saint-Germain','Saint-Laurent','Sainte-Honorine','Saint-Exupère','Saint-Pierre','Notre-Dame','Saint-Malo','Saint-Clair','Saint-Aubin'];
function parishes(T     ){
 const r=stream(T.seed,'C parishes'),{gw,gh,C,z}=T,K=N.church,deep=T.A.deep,mg=Math.round(K.edge/C),mx=Math.round(K.edgeX/C);
 const score=new Float32Array(gw*gh),salt=hs('church')^T.seed;
 for(let j=mg;j<gh-mg;j++)for(let i=mx;i<gw-mx;i++){const c=j*gw+i;
  if(T.flood[c]||T.side[c]>1||T.slope[c]>K.slope||T.dRiv[c]*C<K.river)continue;
  const hA=z[c]-T.floor(i*C),s1=clamp(1-Math.abs(hA-K.spring*deep)/(K.band*deep),0,1);if(!s1)continue;
  const s2=clamp(1-T.dWat[c]*C/K.water,0,1),s3=1-T.slope[c]/K.slope,g=T.slope[c],s4=g>1e-4?.5-.5*T.gy[c]/g:.5;
  score[c]=s1*(.4+.6*s2)*(.5+.5*s3)*(.7+.3*s4)*(1+.04*h01(salt,i,j,0));}
 const pick=(sd     ,ok      )=>{let b=-1,bs=0;for(let c=0;c<gw*gh;c++)if(score[c]>bs&&T.side[c]===sd&&(!ok||ok(c))){bs=score[c];b=c;}return b;};
 const xy=(c     )=>[(c%gw)*C,Math.floor(c/gw)*C];
 let a=pick(0);if(a<0)a=cellOf(T,T.w*.3,T.ry[Math.round(gw*.3)]-300);
 const [ax,ay]=xy(a),dd=(c     )=>{const [x,y]=xy(c);return len(ax,ay,x,y);};
 let b=pick(1,(c     )=>dd(c)>=K.apart[0]&&dd(c)<=K.apart[1]);
 if(b<0){let bs=0;for(let c=0;c<gw*gh;c++)if(T.side[c]===1&&score[c]>0&&dd(c)>bs){bs=dd(c);b=c;}}
 if(b<0)b=cellOf(T,T.w*.7,T.ry[Math.round(gw*.7)]+300);
 const saints=SAINTS.slice(),sp=()=>saints.splice(Math.floor(r()*saints.length),1)[0];
 T.parishes=[a,b].map((c,k)=>{const [x,y]=xy(c);return{id:k,cell:c,centre:[x,y],bank:k?'south':'north',allegiance:k?'french':'english',post:!k,saint:sp(),score:r2(score[c])};});
 T.parishes[0].name=null;T.parishes[1].name=null;   // named in G, from what is there
}

/* ---- the occupancy raster (4 m): roads, plots, yards, manors, water ---------------------------------------------------- */
const RC=4;
function raster(T     ){const rw=Math.ceil(T.w/RC),rh=Math.ceil(T.h/RC);T.R={rw,rh,occ:new Uint8Array(rw*rh),road:new Int16Array(rw*rh)};}
/* free to build on: nothing built within pad of the rectangle, and no road cell whose centre lies inside it */
                                  function rFree(T     ,x0     ,y0     ,x1     ,y1     ,pad     ){const R=T.R;pad=pad||0;const i0=Math.floor((x0-pad)/RC),i1=Math.floor((x1+pad)/RC),j0=Math.floor((y0-pad)/RC),j1=Math.floor((y1+pad)/RC);
 if(i0<2||j0<2||i1>=R.rw-2||j1>=R.rh-2)return false;
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const o=R.occ[j*R.rw+i];if(!o)continue;if(o>=2)return false;const cx=(i+.5)*RC,cy=(j+.5)*RC;if(cx>=x0&&cx<=x1&&cy>=y0&&cy<=y1)return false;}return true;}
                                  function rMark(T     ,x0     ,y0     ,x1     ,y1     ,v     ){const R=T.R,i0=clamp(Math.floor(x0/RC),0,R.rw-1),i1=clamp(Math.floor(x1/RC),0,R.rw-1),j0=clamp(Math.floor(y0/RC),0,R.rh-1),j1=clamp(Math.floor(y1/RC),0,R.rh-1);
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(!R.occ[j*R.rw+i]||v!==1)R.occ[j*R.rw+i]=v;}
const rAt=(T     ,x     ,y     )=>{const R=T.R,i=Math.floor(x/RC),j=Math.floor(y/RC);return i<0||j<0||i>=R.rw||j>=R.rh?255:R.occ[j*R.rw+i];};
const roadAt=(T     ,x     ,y     )=>{const R=T.R,i=Math.floor(x/RC),j=Math.floor(y/RC);return i<0||j<0||i>=R.rw||j>=R.rh?0:R.road[j*R.rw+i];};
/* is the ground good to build on: not meadow, not the river, not steep */
function dry(T     ,x     ,y     ){const c=cellOf(T,x,y);return!T.flood[c]&&!T.band[c]&&T.slope[c]<N.buildSlope&&T.str[c]<0;}
function rectDry(T     ,q     ){return dry(T,q[0],q[1])&&dry(T,q[2],q[1])&&dry(T,q[0],q[3])&&dry(T,q[2],q[3])&&dry(T,(q[0]+q[2])/2,(q[1]+q[3])/2);}

/* ---- D LORDSHIPS ---------------------------------------------------------------------------------------------------- */
function addB(T     ,kind     ,q     ,o     ){const b=Object.assign({id:T.buildings.length,kind,fp:q.map(r1),front:'s',plot:null,household:null,fabric:'stone',roof:'slate',age:1400,state:'standing'},o||{});T.buildings.push(b);return b;}
function lordships(T     ){
 const r=stream(T.seed,'D lordships'),{gw,gh,C,z}=T,M=N.manor;raster(T);
 /* the churchyards first: the church is older than anything round it */
 for(const p of T.parishes){const [cx,cy]=p.centre,[W,H]=N.churchyard;p.churchyard={rect:[cx-W/2,cy-H/2+2,cx+W/2,cy+H/2+2].map(r1),gate:null};rMark(T,...p.churchyard.rect,3);}
 T.manors=[];
 for(const p of T.parishes){
  const [px,py]=p.centre;let bm=-1,bms=.15,br=-1,brs=0;
  for(let j=2;j<gh-2;j++)for(let i=2;i<gw-2;i++){const c=j*gw+i;if(T.side[c]!==p.id||T.flood[c]||T.band[c]||T.str[c]>=0)continue;
   const d=len(px,py,i*C,j*C);if(d<M.near[0]||d>M.near[1])continue;const fb=h01(T.seed^0x4d4e,i,j,0)*.03;
   /* a moat holds where the clay is level and water comes to it: a brook or the river near, or the ground water itself
      (a wet clay holds its moat without a stream) */
   const feed=Math.max(T.dWat[c]>=2?1-T.dWat[c]*C/M.feed:0,(T.wet[c]-.3)/.4);
   if(T.soil[c]===1&&T.slope[c]<M.flat&&feed>0){const s=(1-T.slope[c]/M.flat)*(1-Math.abs(d-450)/450)*Math.min(1,feed)+fb;if(s>bms){bms=s;bm=c;}}
   let top=true;for(let dj=-2;dj<=2&&top;dj++)for(let di=-2;di<=2;di++)if(z[(j+dj)*gw+i+di]>z[c]){top=false;break;}
   if(top&&T.slope[c]<.08&&d<=600){const s=(z[c]-T.floor(i*C))/T.A.deep*(1-Math.abs(d-350)/350)+fb;if(s>brs){brs=s;br=c;}}}
  const moated=bm>=0,c=moated?bm:br>=0?br:cellOf(T,px+(p.id?-300:300),py);
  const x=Math.round((c%gw)*C),y=Math.round(Math.floor(c/gw)*C),P=Math.round(U(r,M.platform)),Q=Math.round(P*(.8+.25*r()));
  const pl=[x-P/2,y-Q/2,x+P/2,y+Q/2],mw=moated?Math.round(U(r,M.moat)):0,md=moated?r2(U(r,M.moatD)):0;
  const vx=px-x,vy=py-y,sd=Math.abs(vx)>Math.abs(vy)?(vx>0?'e':'w'):(vy>0?'s':'n');
  const ends={n:[[x,pl[1]-mw],[x,pl[1]]],s:[[x,pl[3]+mw],[x,pl[3]]],e:[[pl[2]+mw,y],[pl[2],y]],w:[[pl[0]-mw,y],[pl[0],y]]}[sd];
  const zs=zAt(T,T.z,x,y);
  const m     ={id:T.manors.length,parish:p.id,post:p.post,form:moated?'moat':'rise',platform:pl.map(r1),side:sd,
   moat:moated?{width:mw,depth:md,level:r2(zs-.6),outer:[pl[0]-mw,pl[1]-mw,pl[2]+mw,pl[3]+mw],pts:[[pl[0]-mw/2,pl[1]-mw/2],[pl[2]+mw/2,pl[1]-mw/2],[pl[2]+mw/2,pl[3]+mw/2],[pl[0]-mw/2,pl[3]+mw/2],[pl[0]-mw/2,pl[1]-mw/2]].map(q=>q.map(r1))}:null,
   causeway:moated?{a:ends[0],b:ends[1],width:M.causeway}:null,approach:ends[0].map(r1),z:r2(zs),buildings:[]};
  rMark(T,pl[0]-mw-2,pl[1]-mw-2,pl[2]+mw+2,pl[3]+mw+2,4);
  /* on the platform: the gatehouse at the causeway, the hall across the court from it, the kitchen apart at the hall's
     service end, the chapel (oriented) and the dovecote */
  const g={n:[x-4,pl[1],x+4,pl[1]+7],s:[x-4,pl[3]-7,x+4,pl[3]],e:[pl[2]-7,y-4,pl[2],y+4],w:[pl[0],y-4,pl[0]+7,y+4]}[sd];
  const hl=Math.min(24,(sd==='n'||sd==='s'?P:Q)-10),hall={n:[x-hl/2,pl[3]-14,x+hl/2,pl[3]-4],s:[x-hl/2,pl[1]+4,x+hl/2,pl[1]+14],e:[pl[0]+4,y-hl/2,pl[0]+14,y+hl/2],w:[pl[2]-14,y-hl/2,pl[2]-4,y+hl/2]}[sd];
  const front={n:'n',s:'s',e:'e',w:'w'}[sd];
  const gh_=addB(T,'coast-gatehouse',g,{front,manor:m.id});
  const hh=addB(T,'coast-hall',hall,{front,manor:m.id});
  const hx=(hall[0]+hall[2])/2,hy=(hall[1]+hall[3])/2,horiz=sd==='n'||sd==='s';
  const kit=horiz?[hall[0]-1,hy+(sd==='n'?-16:7),hall[0]+7,hy+(sd==='n'?-9:14)]:[hx+(sd==='w'?-16:9),hall[1]-1,hx+(sd==='w'?-9:16),hall[1]+7];
  const chap=horiz?[hall[2]-9,hy+(sd==='n'?-15:9),hall[2],hy+(sd==='n'?-9:15)]:[hx+(sd==='w'?-17:8),hall[3]-6,hx+(sd==='w'?-8:17),hall[3]];
  const dc={n:[pl[0]+3,pl[1]+3],s:[pl[0]+3,pl[3]-9],e:[pl[2]-9,pl[1]+3],w:[pl[0]+3,pl[1]+3]}[sd],dov=[dc[0],dc[1],dc[0]+6,dc[1]+6];
  m.buildings.push(gh_.id,hh.id,addB(T,'coast-kitchen',kit,{front,manor:m.id}).id,addB(T,'coast-chapel',chap,{front:'w',manor:m.id}).id,addB(T,'coast-dovecote',dov,{front,manor:m.id}).id);
  m.gatehouse=gh_.id;m.hall=hh.id;
  /* the base court outside the moat beside the approach: barn, byre, stable */
  const ax=ends[0][0],ay=ends[0][1],bw=44,bd=30;
  const tries=sd==='n'||sd==='s'?[[ax-bw-5,ay+(sd==='n'?-bd-6:6)],[ax+5,ay+(sd==='n'?-bd-6:6)]]:[[ax+(sd==='w'?-bd-6:6),ay-bw-5],[ax+(sd==='w'?-bd-6:6),ay+5]];
  for(const [qx,qy] of tries){const q=sd==='n'||sd==='s'?[qx,qy,qx+bw,qy+bd]:[qx,qy,qx+bd,qy+bw];if(!rFree(T,...q,1)||!rectDry(T,q))continue;
   rMark(T,...q,4);const hz=sd==='n'||sd==='s';
   const barn=hz?[q[0]+2,q[1]+2,q[0]+24,q[1]+11]:[q[0]+2,q[1]+2,q[0]+11,q[1]+24],byre=hz?[q[0]+28,q[1]+2,q[0]+42,q[1]+9]:[q[0]+2,q[1]+28,q[0]+9,q[1]+42],
    stab=hz?[q[0]+28,q[1]+18,q[0]+40,q[1]+24]:[q[0]+18,q[1]+28,q[0]+24,q[1]+40];
   m.bassecour={rect:q};m.buildings.push(addB(T,'coast-barn',barn,{manor:m.id,fabric:'timber',roof:'thatch'}).id,addB(T,'coast-byre',byre,{manor:m.id,fabric:'timber',roof:'thatch'}).id,addB(T,'coast-stable',stab,{manor:m.id,fabric:'timber',roof:'thatch'}).id);break;}
  p.manor=m.id;T.manors.push(m);
 }
}

/* ---- E ROADS -------------------------------------------------------------------------------------------------------- */
function route(T     ,src     ,goal     ,cost     ){
 const n=T.gw*T.gh,dist=new Float64Array(n).fill(Infinity),prev=new Int32Array(n).fill(-1),done=new Uint8Array(n),H=heap(n*8+8),{gw,gh,C}=T;
 for(const c of src){dist[c]=0;H.push(c,0);}
 while(H.n()){const kk=H.key(),c=H.pop();if(done[c]||kk>dist[c])continue;done[c]=1;
  if(goal(c)){const p=[];for(let q=c;q>=0;q=prev[q])p.push(q);return p.reverse();}
  const ci=c%gw,cj=(c-ci)/gw;
  for(let k=0;k<8;k++){const i=ci+DI[k],j=cj+DJ[k];if(i<0||j<0||i>=gw||j>=gh)continue;const q=j*gw+i;if(done[q])continue;
   const f=cost(q);if(!(f<Infinity))continue;const d=kk+DL[k]*C*f;if(d<dist[q]){dist[q]=d;prev[q]=c;H.push(q,d);}}}
 return null;
}
function roads(T     ){
 const r=stream(T.seed,'E roads'),{gw,gh,C,w}=T,R=N.road,n=gw*gh,rc=new Int16Array(n),bridgeCell=new Uint8Array(n),fordCell=new Int16Array(n).fill(-1);
 const deep=T.A.deep,river=T.rivers[0];
 /* nobody's road crosses a manor: its moat and platform are closed but at the causeway's end */
 const shut=new Uint8Array(n);
 for(const m of T.manors){const o=m.moat?m.moat.outer:m.platform;for(let j=Math.floor((o[1]-2)/C);j<=Math.ceil((o[3]+2)/C);j++)for(let i=Math.floor((o[0]-2)/C);i<=Math.ceil((o[2]+2)/C);i++)if(i>=0&&j>=0&&i<gw&&j<gh)shut[j*gw+i]=1;
  const dv=({n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]}       )[m.side];for(let k=0;k<=3;k++)shut[cellOf(T,m.approach[0]+dv[0]*k*C,m.approach[1]+dv[1]*k*C)]=0;}
 const base=(q     ,rank     )=>{if(shut[q])return Infinity;const s=T.slope[q]/R.slope;let f=1+s*s;if(T.flood[q])f*=R.flood[rank];if(T.str[q]>0)f+=R.brook;
  if(rank===1)f*=1.2-.4*clamp((T.z[q]-T.floor((q%gw)*C))/deep,0,1);if(rc[q])f*=R.reuse;return f;};
 /* where the Aure runs over a riffle: the steepest reaches of the old ground along its course, apart */
 const M=T.main,g=M.map((c     ,k     )=>{const a=M[Math.max(0,k-4)],b=M[Math.min(M.length-1,k+4)];return(T.z0[a]-T.z0[b])/Math.max(1,Math.min(M.length-1,k+4)-Math.max(0,k-4));});
 const cand=[];for(let k=6;k<M.length-6;k++){let top=true;for(let d=-N.ford.apart;d<=N.ford.apart;d++){const q=k+d;if(q!==k&&q>=0&&q<M.length&&g[q]>g[k]){top=false;break;}}if(top)cand.push(k);}
 /* the great road first: from the north edge to the south edge on the side of the tile away from the churches (where the
    tile was laid across it), by least cost, crossing the river where a bridge is cheapest */
 const mx=(T.parishes[0].centre[0]+T.parishes[1].centre[0])/2,band=mx<w/2?[.74,.92]:[.08,.26];
 const xn=w*U(r,band),xs=w*U(r,band),s0=cellOf(T,xn,0),g0=cellOf(T,xs,T.h);
 const pathG=route(T,[s0],(c     )=>c===g0,(q     )=>T.band[q]?R.band+base(q,1):base(q,1))||[];
 for(const q of pathG)if(T.band[q])bridgeCell[q]=1;
 /* the ford candidates: not within N.road.bridgeOff of the bridge */
 const bc=pathG.find(q=>T.str[q]===0)??pathG.find(q=>T.band[q]),bx=bc!=null?(bc%gw)*C:-1e9,by=bc!=null?Math.floor(bc/gw)*C:-1e9;
 const fords=cand.filter(k=>{const c=M[k];return len((c%gw)*C,Math.floor(c/gw)*C,bx,by)>R.bridgeOff;}).sort((a,b)=>g[b]-g[a]||a-b).slice(0,N.ford.n).sort((a,b)=>a-b);
 fords.forEach((k,fi)=>{const c=M[k],ci=c%gw,cj=(c-ci)/gw;for(let dj=-2;dj<=2;dj++)for(let di=-2;di<=2;di++){const i=ci+di,j=cj+dj;if(i>=0&&j>=0&&i<gw&&j<gh&&T.band[j*gw+i])fordCell[j*gw+i]=fi;}});
 const lane=(rank     )=>(q     )=>T.band[q]?(fordCell[q]>=0?R.ford+base(q,rank):Infinity):base(q,rank);
 const laneOrBridge=(rank     )=>(q     )=>T.band[q]?(fordCell[q]>=0?R.ford+base(q,rank):bridgeCell[q]?base(q,rank):Infinity):base(q,rank);
 const paths       =[];
 const lay=(path     ,rank     ,name     ,o     )=>{if(!path||path.length<2)return;paths.push({path,rank,name,o:o||{}});for(const q of path)if(!rc[q])rc[q]=paths.length;};
 lay(pathG,1,'le chemin de Bayeux',{great:true});
 const [A,B]=T.parishes,ca=A.cell,cb=B.cell;
 lay(route(T,[ca],(c     )=>c===cb,lane(2))||route(T,[ca],(c     )=>c===cb,laneOrBridge(2)),2,'le chemin du gué',{ford:true});
 /* each parish's lane to the Bayeux road keeps to its own bank (the road crosses the river, the lane need not) */
 const bankOnly=(rank     )=>(q     )=>T.band[q]?Infinity:base(q,rank);
 for(const p of T.parishes)lay(route(T,[p.cell],(c     )=>rc[c]===1&&T.side[c]===p.id,bankOnly(2))||route(T,[p.cell],(c     )=>rc[c]===1,laneOrBridge(2)),2,'la rue',{parish:p.id,toRoad:true});
 for(const m of T.manors){const c=cellOf(T,m.approach[0],m.approach[1]);if(rc[c])continue;lay(route(T,[c],(q     )=>rc[q]>0,laneOrBridge(3)),3,'l\'allée du manoir',{manor:m.id});}
 /* the cells to lines: each new path split where it runs on a road already laid (the junctions kept) */
 const own=new Int16Array(n);T.roads=[];
 for(let pi=0;pi<paths.length;pi++){const P     =paths[pi],runs=[];let cur=[];
  for(let k=0;k<P.path.length;k++){const q=P.path[k];if(own[q]&&own[q]!==pi+1){if(cur.length){cur.push(q);runs.push(cur);cur=[];}continue;}
   if(!cur.length&&k>0)cur.push(P.path[k-1]);cur.push(q);}
  if(cur.length)runs.push(cur);
  for(const run of runs){if(run.length<2)continue;for(const q of run)if(!own[q])own[q]=pi+1;
   let pts=run.map(q=>[(q%gw)*C,Math.floor(q/gw)*C]);pts=simplify(chaikin(chaikin(pts)),1).map((q     )=>[r1(q[0]),r1(q[1])]);
   T.roads.push(Object.assign({id:T.roads.length,rank:P.rank,name:P.name,pts,width:R.width[P.rank],hollow:[]},P.o));}}
 /* the bridge and the fords on the river record, each where a road crosses */
 const rp=river.pts,arc=[0];for(let k=1;k<rp.length;k++)arc.push(arc[k-1]+len(rp[k-1][0],rp[k-1][1],rp[k][0],rp[k][1]));
 const near=(x     ,y     )=>{let b=0,bd=Infinity;for(let k=0;k<rp.length;k++){const d=len(x,y,rp[k][0],rp[k][1]);if(d<bd){bd=d;b=k;}}return{k:b,at:r2(arc[b]/arc[arc.length-1]),x:rp[b][0],y:rp[b][1],z:rp[b][2]};};
 const crossOf=(road     )=>{for(let k=1;k<road.pts.length;k++){const a=road.pts[k-1],b=road.pts[k];const ca=T.side[cellOf(T,a[0],a[1])],cb=T.side[cellOf(T,b[0],b[1])];if(ca!==cb&&ca<2&&cb<2||ca===255){return near((a[0]+b[0])/2,(a[1]+b[1])/2);}}return null;};
 for(const road of T.roads){const x=crossOf(road);if(!x)continue;road.crosses=x.at;
  if(road.great)river.bridges.push({id:'bridge'+river.bridges.length,at:x.at,x:x.x,y:x.y,z:r2(x.z+N.bank),width:R.deck,span:r1(river.width+6),road:road.id,fabric:'stone'});
  else{const k=fords.map(f=>M[f]).reduce((b,c)=>{const d=len((c%gw)*C,Math.floor(c/gw)*C,x.x,x.y);return d<b[0]?[d,c]:b;},[Infinity,-1]);
   river.fords.push({id:'ford'+river.fords.length,at:x.at,x:x.x,y:x.y,z:x.z,bed:river.bed,road:road.id,riffle:k[1]>=0?r2(g[M.indexOf(k[1])]):null});}}
 /* the fords no road takes: riffles a man can wade, known to the parish */
 for(const k of fords){const c=M[k],x=(c%gw)*C,y=Math.floor(c/gw)*C;if(river.fords.some((f     )=>len(f.x,f.y,x,y)<120))continue;const q=near(x,y);
  river.fords.push({id:'ford'+river.fords.length,at:q.at,x:q.x,y:q.y,z:q.z,bed:river.bed,road:null,riffle:r2(g[k])});}
 river.fords.sort((a     ,b     )=>a.at-b.at).forEach((f     ,i     )=>{f.id='ford'+i;});
 /* the roads stop at the churchyard's wall: a gate where each leaves the yard, the place before the first */
 for(const p of T.parishes){const q=p.churchyard.rect,inY=(s     )=>s[0]>=q[0]&&s[0]<=q[2]&&s[1]>=q[1]&&s[1]<=q[3],gates       =[];
  for(const rd of T.roads){const P=rd.pts;for(const fromA of [true,false]){const pp=fromA?P:P.slice().reverse();if(!inY(pp[0]))continue;let k=0;while(k<pp.length&&inY(pp[k]))k++;
    if(k>=pp.length)continue;const a=pp[k-1],b=pp[k];let lo=0,hi=1;for(let it=0;it<20;it++){const m=(lo+hi)/2;if(inY([a[0]+(b[0]-a[0])*m,a[1]+(b[1]-a[1])*m]))lo=m;else hi=m;}
    const g=[r1(a[0]+(b[0]-a[0])*hi),r1(a[1]+(b[1]-a[1])*hi)],rest=[g,...pp.slice(k)];rd.pts=fromA?rest:rest.reverse();
    if(!gates.some(o=>len(o[0],o[1],g[0],g[1])<8))gates.push(g);}}
  const [gx,gy]=gates[0]||[p.centre[0],q[3]],sd=gy<=q[1]+.5?'n':gy>=q[3]-.5?'s':gx<=q[0]+.5?'w':'e';
  p.churchyard.gate=[clamp(gx,q[0],q[2]),clamp(gy,q[1],q[3])];p.churchyard.gates=gates;p.churchyard.side=sd;
  const [W,H]=N.place,pl={n:[gx-W/2,q[1]-H,gx+W/2,q[1]],s:[gx-W/2,q[3],gx+W/2,q[3]+H],w:[q[0]-H,gy-W/2,q[0],gy+W/2],e:[q[2],gy-W/2,q[2]+H,gy+W/2]}[sd];
  p.place={rect:pl.map(r1)};rMark(T,...pl,3);}
 /* holloways: where a lane climbs, worn by its slope and rank */
 const Hh=R.hollow;
 for(const road of T.roads){const p=road.pts,zs=p.map((q     )=>zAt(T,T.z,q[0],q[1]));let a=-1,sum=0,L=0;
  const close=(b     )=>{if(a>=0&&L>=Hh.run){const sl=sum/L;road.hollow.push({a,b,depth:r2(clamp(Hh.base+Hh.k*(sl-Hh.slope)*Hh.rank[road.rank],Hh.min,Hh.max)),slope:r2(sl)});}a=-1;sum=0;L=0;};
  for(let k=1;k<p.length;k++){const l=len(p[k-1][0],p[k-1][1],p[k][0],p[k][1]),s=l>0?Math.abs(zs[k]-zs[k-1])/l:0,c=cellOf(T,p[k][0],p[k][1]);
   if(s>Hh.slope&&!T.flood[c]&&!T.band[c]){if(a<0)a=k-1;sum+=s*l;L+=l;}else close(k-1);}
  close(p.length-1);}
 /* the roads into the raster (with the lane's half width and a metre) */
 for(const road of T.roads){const hw=road.width/2+1,p=road.pts;
  for(let k=1;k<p.length;k++){const l=len(p[k-1][0],p[k-1][1],p[k][0],p[k][1]),m=Math.max(1,Math.ceil(l/2));
   for(let s=0;s<=m;s++){const x=p[k-1][0]+(p[k][0]-p[k-1][0])*s/m,y=p[k-1][1]+(p[k][1]-p[k-1][1])*s/m,Rr=T.R;
    for(let j=Math.floor((y-hw)/RC);j<=Math.floor((y+hw)/RC);j++)for(let i=Math.floor((x-hw)/RC);i<=Math.floor((x+hw)/RC);i++){
     if(i<0||j<0||i>=Rr.rw||j>=Rr.rh)continue;const cx=(i+.5)*RC,cy=(j+.5)*RC,d=len(cx,cy,x,y);if(d>hw+RC*.5)continue;const o=j*Rr.rw+i;
     if(!Rr.road[o])Rr.road[o]=road.id+1;if(!Rr.occ[o]&&d<=hw-.5)Rr.occ[o]=1;}}}}
}

/* ---- G SETTLEMENT ---------------------------------------------------------------------------------------------------- */
const NORSE=['Hot','Ec','Yve','Rou','Crique','Gonne','Raffe','Bol','Clar','Hou','Caude','Brique'];
const DALLE=['Ou','Croix','Dieppe','Clar','Rou','Brique','Hou','Bel'];
const FRANK=['Colle','Vier','Tour','Bernes','Ama','Gou','Cour','Sommer','Bré','Gran','Englesque','Longue'];
const PERS=['Renoult','Osmont','Anquetil','Guéroult','Hamon','Toustain','Turgis','Herbert','Patry','Vauquelin','Gosselin','Tesson','Hébert','Thouroude'];
const STEMS=['Vauquelin','Gosselin','Hamon','Osmont','Anquetil','Lecoq','Hébert','Mauger','Quesnel','Godefroy','Lesueur','Basire'];
/* a parish's name from what is there: a brook at the church gives the Norse -bec, a dell -dalle, a later manor
   Le Mesnil-, wood or common ground Bosc-, otherwise -tot, -ville or the saint; by the Aure, -sur-Aure */
function nameParish(T     ,p     ,r     ){
 const c=p.cell,brook=T.dWat[c]*T.C<=120&&T.dRiv[c]*T.C>400,dell=T.slope[c]>.05,m=T.manors[p.manor],common=T.soil[c]===3;
 const pk=(L     )=>L[Math.floor(r()*L.length)];let base;
 if(m&&m.post)base='Le Mesnil-'+pk(PERS);
 else if(brook)base=pk(NORSE)+'bec';
 else if(dell)base=pk(DALLE)+'dalle';
 else if(common)base='Bosc-'+pk(PERS);
 else{const u=r();base=u<.4?pk(NORSE)+'tot':u<.8?pk(FRANK)+'ville':p.saint;}
 if(base===T.parishes.find((q     )=>q!==p&&q.name)?.name)base=p.saint;
 return base+(T.dRiv[c]*T.C<700?'-sur-Aure':'');
}
const PLOT=N.plot;
function settlement(T     ){
 const r=stream(T.seed,'G settlement'),rn=stream(T.seed,'G names');T.why={};
 for(const p of T.parishes)p.name=nameParish(T,p,rn);
 T.names.river='l\'Aure';T.names.road={};T.hamlets=[];
 /* the plots along a road from one end: alternate sides, each plot square to the compass and clear of the road */
 const along=(road     ,fromEnd     ,arc0     ,arc1     ,want     ,kindOf     ,o     )=>{
  const pts=fromEnd?road.pts.slice().reverse():road.pts,hw=road.width/2;let made=0,acc=0;const next=[arc0,arc0+(PLOT.gap[1])];
  for(let k=1;k<pts.length&&made<want;k++){const ax=pts[k-1][0],ay=pts[k-1][1],bx=pts[k][0],by=pts[k][1],l=len(ax,ay,bx,by);if(l<=0)continue;
   const tx=(bx-ax)/l,ty=(by-ay)/l,ew=Math.abs(tx)>=Math.abs(ty),m=ew?Math.abs(ty/tx):Math.abs(tx/ty);
   for(let s=0;s<l&&made<want;s+=6){const at=acc+s;if(at>arc1)return made;if(at<arc0)continue;const px=ax+tx*s,py=ay+ty*s;
    for(let side=0;side<2&&made<want;side++){if(at<next[side])continue;const kind=kindOf(),P=PLOT[kind],F=Math.round(U(r,P.front)),Dp=Math.round(U(r,P.depth)),off=hw+PLOT.set+m*F/2+1,sg=side?1:-1;
     const q=ew?[px-F/2,sg>0?py+off:py-off-Dp,px+F/2,sg>0?py+off+Dp:py-off]:[sg>0?px+off:px-off-Dp,py-F/2,sg>0?px+off+Dp:px-off,py+F/2];
     const why=!rFree(T,...q,1.5)?'taken':!rectDry(T,q)?'ground':T.side[cellOf(T,(q[0]+q[2])/2,(q[1]+q[3])/2)]!==o.parish?'across':null;
     if(why){T.why[why]=(T.why[why]||0)+1;next[side]=at+6;continue;}
     const front=ew?(sg>0?'n':'s'):(sg>0?'w':'e');
     const plot     ={id:T.plots.length,kind,parish:o.parish,rect:q.map(r1),front,hamlet:o.hamlet??null,road:road.id,empty:false,state:'standing',buildings:[],hearth:null};
     plot.gate=[r1(front==='n'||front==='s'?(q[0]+q[2])/2:front==='w'?q[0]:q[2]),r1(front==='n'?q[1]:front==='s'?q[3]:(q[1]+q[3])/2)];
     rMark(T,...q,2);T.plots.push(plot);made++;next[side]=at+F+U(r,PLOT.gap);}}
   acc+=l;}
  return made;};
 const ends=(p     ,road     )=>{const s=road.pts[0],e=road.pts[road.pts.length-1];return len(s[0],s[1],p.centre[0],p.centre[1])<60?0:len(e[0],e[1],p.centre[0],p.centre[1])<60?1:-1;};
 for(const p of T.parishes){
  const H=Math.round(U(r,N.hearths)),emptyGuess=(N.history.empty[0]+N.history.empty[1])/2,plots=Math.round(H/(1-emptyGuess));p.plotsPlanned=plots;
  const streets=T.roads.filter((rd     )=>ends(p,rd)>=0).sort((a     ,b     )=>(b.ford?1:0)-(a.ford?1:0)||a.id-b.id);
  const inB=Math.round(plots*N.bourg);let made=0;
  const mixB=()=>{const u=r();return u<.5?'cottage':'cour';},mixH=()=>r()<.3?'cottage':'cour';
  const specials=['presbytery','tithebarn'];
  if(streets.length){const st=streets[0],fe=ends(p,st)===1;
   for(const k of specials)made+=along(st,fe,30,PLOT.reach,1,()=>k,{parish:p.id});
   /* the smithy at the junction: where the street meets the next road, or near the church */
   const tail=fe?st.pts[0]:st.pts[st.pts.length-1],arcLen=st.pts.reduce((s     ,q     ,k     )=>k?s+len(st.pts[k-1][0],st.pts[k-1][1],q[0],q[1]):0,0);
   const jn=T.roads.some((rd     )=>rd!==st&&rd.pts.some((q     )=>len(q[0],q[1],tail[0],tail[1])<25))&&arcLen<PLOT.reach?arcLen-40:60;
   made+=along(st,fe,Math.max(30,jn-30),Math.max(30,jn-30)+200,1,()=>'smithy',{parish:p.id});
   let si=0;for(let pass=0;pass<3&&made<inB+3;pass++)for(const rd of streets){const share=si++===0?.6:.4;made+=along(rd,ends(p,rd)===1,30,PLOT.reach,Math.max(0,Math.round((inB+3-made)*share)),mixB,{parish:p.id});}
  }
  /* hamlets: along the parish's roads, well out from the bourg, by water, apart */
  const cand=[];for(const rd of T.roads)for(let k=0;k<rd.pts.length;k+=2){const [x,y]=rd.pts[k],c=cellOf(T,x,y);if(T.side[c]!==p.id||!dry(T,x,y))continue;
   const d=len(x,y,p.centre[0],p.centre[1]);if(d<550)continue;cand.push({x,y,rd,k,s:(1-clamp(T.dWat[c]*T.C/300,0,1))+.3*h01(T.seed^0x48,rd.id,k,0)});}
  cand.sort((a,b)=>b.s-a.s);const nh=Math.round(U(r,N.hamlets)),chosen       =[];
  for(const c of cand){if(chosen.length>=nh)break;if(chosen.some(o=>len(o.x,o.y,c.x,c.y)<400)||T.hamlets.some((o     )=>len(o.at[0],o.at[1],c.x,c.y)<400))continue;chosen.push(c);}
  for(const c of chosen){const hid=T.hamlets.length,want=Math.min(N.hamletMax,Math.max(3,Math.ceil((plots-made)/Math.max(1,chosen.length-chosen.indexOf(c))))),arc=c.rd.pts.slice(0,c.k+1).reduce((s     ,q     ,k     ,a     )=>k?s+len(a[k-1][0],a[k-1][1],q[0],q[1]):0,0);
   const got=along(c.rd,false,Math.max(0,arc-80),arc+260,want,mixH,{parish:p.id,hamlet:hid});
   if(got){made+=got;const left=STEMS.filter(s=>!T.hamlets.some((h     )=>h.stem===s)),stem=left[Math.floor(rn()*left.length)]||STEMS[0];
    T.hamlets.push({id:hid,parish:p.id,at:[r1(c.x),r1(c.y)],road:c.rd.id,stem,name:(/^[AEIOU]/.test(stem)?'L\'':'La ')+stem+'ière'});}}
  /* what the bourg and the hamlets could not hold: cours standing alone along the parish's lanes */
  for(const rd of T.roads){if(made>=plots)break;made+=along(rd,false,0,1e9,Math.min(plots-made,rd.rank===1?10:6),mixH,{parish:p.id});}
  p.plots=T.plots.filter((q     )=>q.parish===p.id).length;
 }
 /* the buildings of each plot, in its own frame (u along the front, v back from it) */
 for(const pl of T.plots){const q=pl.rect,F=pl.front==='n'||pl.front==='s'?q[2]-q[0]:q[3]-q[1],Dp=pl.front==='n'||pl.front==='s'?q[3]-q[1]:q[2]-q[0],rp=(k     )=>h01(T.seed^0x504c,pl.id,k,0);
  const W     =(u0     ,v0     ,u1     ,v1     )=>{const f=pl.front;return f==='n'?[q[0]+u0,q[1]+v0,q[0]+u1,q[1]+v1]:f==='s'?[q[0]+u0,q[3]-v1,q[0]+u1,q[3]-v0]:f==='w'?[q[0]+v0,q[1]+u0,q[0]+v1,q[1]+u1]:[q[2]-v1,q[1]+u0,q[2]-v0,q[1]+u1];};
  const put=(kind     ,box     ,o      )=>{const b=addB(T,kind,W(...box),Object.assign({plot:pl.id,front:pl.front},o||{}));pl.buildings.push(b.id);return b;};
  const m=1.5;
  if(pl.kind==='cour'){const hw=11+3*rp(1),hd=6+rp(2),bw=7+rp(3),bl=Math.min(14+4*rp(4),Dp-hd-m-6),yl=9+3*rp(5);
   put('coast-house',[(F-hw)/2,Dp-m-hd,(F+hw)/2,Dp-m]);put('coast-barn',[m,m+3,m+bw,m+3+bl]);put('coast-byre',[F-m-6,m+3,F-m,m+3+Math.min(yl,bl)]);
   put('coast-bakehouse',[F-m-4,Dp-m-hd-6,F-m,Dp-m-hd-2]);pl.yard={gate:pl.gate,wall:'bank'};}
  else if(pl.kind==='cottage'){const hl=8+2*rp(1),hd=5+rp(2);put('coast-cottage',[(F-hl)/2,m+1,(F+hl)/2,m+1+hd]);}
  else if(pl.kind==='presbytery'){put('coast-presbytery',[(F-12)/2,m+1,(F+12)/2,m+7.5]);put('coast-barn',[(F-8)/2,Dp-m-6,(F+8)/2,Dp-m]);}
  else if(pl.kind==='tithebarn'){put('coast-tithebarn',[(F-26)/2,(Dp-10)/2,(F+26)/2,(Dp+10)/2]);}
  else if(pl.kind==='smithy'){put('coast-smithy',[(F-8)/2,m+.5,(F+8)/2,m+6.5]);put('coast-house',[(F-9)/2,Dp-m-5.5,(F+9)/2,Dp-m]);}
 }
 /* the churches: nave, chancel to the east, the west tower, the south porch */
 for(const p of T.parishes){const [cx,cy]=p.centre,parts     ={tower:[cx-16.75,cy-3.25,cx-10.25,cy+3.25],nave:[cx-10.25,cy-4.25,cx+7.75,cy+4.25],chancel:[cx+7.75,cy-3.25,cx+16.75,cy+3.25],porch:[cx-5,cy+4.25,cx-1.5,cy+7.75]};
  for(const k in parts)parts[k]=parts[k].map(r1);
  const b=addB(T,'coast-church',[cx-16.75,cy-4.25,cx+16.75,cy+7.75],{front:'w',parish:p.id,parts,tower:{h:18,top:r2(zAt(T,T.z,cx-13.5,cy)+18),bell:[r1(cx-13.5),r1(cy)]}});p.church=b.id;}
}

/* ---- F FIELDS -------------------------------------------------------------------------------------------------------- */
const USE=['none','meadow','close','open','orchard','common','built','water'];
function fields(T     ){
 const r=stream(T.seed,'F fields'),{gw,gh,C,w}=T,n=gw*gh,use=new Uint8Array(n),vn=noise((r()*4294967296)>>>0),K=N.close;
 for(let c=0;c<n;c++){const x=(c%gw)*C,y=Math.floor(c/gw)*C,o=rAt(T,x,y);
  if(T.band[c]||T.str[c]===0){use[c]=7;continue;}if(T.flood[c]){use[c]=1;continue;}
  if(o===2||o===3||o===4){use[c]=6;continue;}
  if(T.soil[c]===3){use[c]=5;continue;}
  const open=.9*(T.A.east?x/w:x/w)+.25*(T.soil[c]===2?1:0)+.3*(vn(x/500,y/500,1)-.5)-4*T.slope[c];
  use[c]=open>N.furlong.open?3:2;}
 /* the cours' orchards: round each farmstead */
 for(const pl of T.plots){if(pl.kind!=='cour'&&pl.kind!=='cottage'&&pl.kind!=='presbytery')continue;const q=pl.rect,e=30;
  for(let j=Math.max(0,Math.floor((q[1]-e)/C));j<=Math.min(gh-1,Math.ceil((q[3]+e)/C));j++)for(let i=Math.max(0,Math.floor((q[0]-e)/C));i<=Math.min(gw-1,Math.ceil((q[2]+e)/C));i++){const c=j*gw+i;if(use[c]===2||use[c]===3)use[c]=4;}}
 T.use=use;
 const useAt=(x     ,y     )=>use[cellOf(T,x,y)];
 /* the bocage: a lattice jittered so no two closes are alike, split near the farmsteads and joined far out */
 T.closes=[];const edges=new Map(),inner=[];
 for(const p of T.parishes){const L=K.pitch,ox=(p.centre[0]%L)-L,oy=(p.centre[1]%L)-L,ni=Math.ceil(T.w/L)+2,nj=Math.ceil(T.h/L)+2;
  const cor=(i     ,j     )=>[ox+i*L+(2*h01(T.seed^0x434c,p.id*1000+i,j,0)-1)*K.jitter*L,oy+j*L+(2*h01(T.seed^0x434c,p.id*1000+i,j,1)-1)*K.jitter*L];
  const ok=new Uint8Array(ni*nj),orchard=new Uint8Array(ni*nj);
  for(let j=0;j<nj;j++)for(let i=0;i<ni;i++){const a=cor(i,j),b=cor(i+1,j),c=cor(i+1,j+1),d=cor(i,j+1),cx=(a[0]+b[0]+c[0]+d[0])/4,cy=(a[1]+b[1]+c[1]+d[1])/4;
   if(cx<5||cy<5||cx>T.w-5||cy>T.h-5)continue;if(T.side[cellOf(T,cx,cy)]!==p.id)continue;
   /* a farmstead stands inside its enclosures and its orchard is itself a close: yards and orchards count, water,
      the churchyard and the manor do not */
   let good=0,orch=0,bad=false;for(const [u,v] of [[0,0],[1,0],[1,1],[0,1],[.5,0],[1,.5],[.5,1],[0,.5],[.5,.5]]){
    const x=a[0]*(1-u)*(1-v)+b[0]*u*(1-v)+c[0]*u*v+d[0]*(1-u)*v,y=a[1]*(1-u)*(1-v)+b[1]*u*(1-v)+c[1]*u*v+d[1]*(1-u)*v;
    if(x<0||y<0||x>T.w||y>T.h){bad=true;break;}const o=rAt(T,x,y),uu=useAt(x,y);if(o>=3||uu===7){bad=true;break;}if(uu===2||uu===4||uu===6)good++;if(uu===4)orch++;}
   const uc=useAt(cx,cy);if(!bad&&good>=7&&(uc===2||uc===4)){ok[j*ni+i]=1;orchard[j*ni+i]=orch>=4?1:0;}}
  const key=(i     ,j     )=>p.id+':'+i+','+j,addE=(ka     ,kb     ,pa     ,pb     ,cid     )=>{const k=ka<kb?ka+'|'+kb:kb+'|'+ka;const e=edges.get(k);if(e)e.closes.push(cid);else edges.set(k,{a:pa,b:pb,closes:[cid],parish:p.id});};
  const used=new Uint8Array(ni*nj);
  for(let j=0;j<nj;j++)for(let i=0;i<ni;i++){const id=j*ni+i;if(!ok[id]||used[id])continue;used[id]=1;
   const a=cor(i,j),b=cor(i+1,j),c=cor(i+1,j+1),d=cor(i,j+1),cx=(a[0]+c[0])/2,cy=(a[1]+c[1])/2,dist=len(cx,cy,p.centre[0],p.centre[1]),u=h01(T.seed^0x4d47,p.id*1000+i,j,2);
   const close=(poly     ,cell     )=>{const c2     ={id:T.closes.length,parish:p.id,use:orchard[id]?'orchard':'field',poly:poly.map((q     )=>q.map(r1)),cell,bank:{h:r2(U(r,K.bank)),hedge:K.hedge},holder:null,gate:null};
    let A=0;for(let k=0;k<poly.length;k++){const P=poly[k],Q=poly[(k+1)%poly.length];A+=P[0]*Q[1]-Q[0]*P[1];}c2.ha=r2(Math.abs(A)/2/1e4);T.closes.push(c2);return c2;};
   if(dist>K.merge&&u<.5&&i+1<ni&&ok[id+1]&&!used[id+1]){used[id+1]=1;const e=cor(i+2,j),f=cor(i+2,j+1),cl=close([a,b,e,f,c,d],[i,j,2]);
    addE(key(i,j),key(i+1,j),a,b,cl.id);addE(key(i+1,j),key(i+2,j),b,e,cl.id);addE(key(i+2,j),key(i+2,j+1),e,f,cl.id);addE(key(i+1,j+1),key(i+2,j+1),c,f,cl.id);addE(key(i,j+1),key(i+1,j+1),d,c,cl.id);addE(key(i,j),key(i,j+1),a,d,cl.id);continue;}
   if(dist<K.split){const vert=u<.5,mid=(P     ,Q     )=>[(P[0]+Q[0])/2,(P[1]+Q[1])/2];let c1,c2_;
    if(vert){const mt=mid(a,b),mb=mid(d,c);c1=close([a,mt,mb,d],[i,j,1]);c2_=close([mt,b,c,mb],[i,j,1]);inner.push({a:mt,b:mb,closes:[c1.id,c2_.id],parish:p.id});}
    else{const ml=mid(a,d),mr=mid(b,c);c1=close([a,b,mr,ml],[i,j,1]);c2_=close([ml,mr,c,d],[i,j,1]);inner.push({a:ml,b:mr,closes:[c1.id,c2_.id],parish:p.id});}
    /* the outer hedges stay whole: each bounds the half or halves that lie along it */
    const both=[c1.id,c2_.id],E=[[key(i,j),key(i+1,j),a,b,vert?both:[c1.id]],[key(i+1,j),key(i+1,j+1),b,c,vert?[c2_.id]:both],[key(i,j+1),key(i+1,j+1),d,c,vert?both:[c2_.id]],[key(i,j),key(i,j+1),a,d,vert?[c1.id]:both]];
    for(const [ka,kb,pa,pb,ids] of E)for(const id of ids)addE(ka,kb,pa,pb,id);
    continue;}
   const cl=close([a,b,c,d],[i,j,1]);for(const [ka,kb,pa,pb] of [[key(i,j),key(i+1,j),a,b],[key(i+1,j),key(i+1,j+1),b,c],[key(i,j+1),key(i+1,j+1),d,c],[key(i,j),key(i,j+1),a,d]])addE(ka,kb,pa,pb,cl.id);}
 }
 /* a gate each, on the side nearest a road (or toward the bourg); then every hedge broken where a road goes through */
 const segs     =[...edges.values(),...inner].map(e=>({a:e.a,b:e.b,closes:[...new Set(e.closes)],parish:e.parish,gaps:[]}));
 const byClose=new Map();segs.forEach((s     ,k     )=>{for(const c of s.closes){if(!byClose.has(c))byClose.set(c,[]);byClose.get(c).push(k);}});
 const roadNear=(x     ,y     )=>{let b=Infinity;for(let dj=-15;dj<=15;dj++)for(let di=-15;di<=15;di++){if(roadAt(T,x+di*RC,y+dj*RC)){const d=Math.sqrt(di*di+dj*dj)*RC;if(d<b)b=d;}}return b;};
 for(const cl of T.closes){const ks=byClose.get(cl.id)||[];let best=-1,bd=Infinity;const ch=T.parishes[cl.parish].centre;
  for(const k of ks){const s=segs[k],mx=(s.a[0]+s.b[0])/2,my=(s.a[1]+s.b[1])/2,d=roadNear(mx,my),dd=d<Infinity?d:1e4+len(mx,my,ch[0],ch[1]);if(dd<bd){bd=dd;best=k;}}
  if(best<0)continue;const s     =segs[best],L=len(s.a[0],s.a[1],s.b[0],s.b[1]);s.gaps.push([.5-K.gate/2/L,.5+K.gate/2/L]);cl.gate=[r1((s.a[0]+s.b[0])/2),r1((s.a[1]+s.b[1])/2)];}
 T.hedges=[];
 const emit=(a     ,b     ,o     )=>{if(len(a[0],a[1],b[0],b[1])<1)return;T.hedges.push(Object.assign({id:T.hedges.length,a:a.map(r1),b:b.map(r1)},o));};
 for(const s of segs){const L=len(s.a[0],s.a[1],s.b[0],s.b[1]),m=Math.max(1,Math.ceil(L/2)),cut=new Uint8Array(m+1);
  for(let k=0;k<=m;k++){const t=k/m,x=s.a[0]+(s.b[0]-s.a[0])*t,y=s.a[1]+(s.b[1]-s.a[1])*t;if(roadAt(T,x,y)||rAt(T,x,y)>=2||s.gaps.some((g     )=>t>=g[0]&&t<=g[1]))cut[k]=1;}
  let a0=-1;const pt=(t     )=>[s.a[0]+(s.b[0]-s.a[0])*t,s.a[1]+(s.b[1]-s.a[1])*t],h=T.closes[s.closes[0]].bank.h;
  for(let k=0;k<=m;k++){if(!cut[k]&&a0<0)a0=k;if((cut[k]||k===m)&&a0>=0){const e=cut[k]?k-1:k;if(e>a0)emit(pt(a0/m),pt(e/m),{kind:'field',h,closes:s.closes,parish:s.parish});a0=-1;}}}
 /* the lanes between banks: where a lane of the parish runs through closes or orchards, or in its holloway */
 for(const road of T.roads){if(road.rank<2)continue;const p=road.pts,off=road.width/2+.8;
  for(const sg of [-1,1]){let run       =[];const flush     =()=>{run=simplify(run,.5);for(let k=1;k<run.length;k++)emit(run[k-1],run[k],{kind:'lane',h:1.2,road:road.id,closes:[],parish:T.side[cellOf(T,run[k][0],run[k][1])]});run=[];};
   for(let k=1;k<p.length;k++){const l=len(p[k-1][0],p[k-1][1],p[k][0],p[k][1]);if(l<=0)continue;const tx=(p[k][0]-p[k-1][0])/l,ty=(p[k][1]-p[k-1][1])/l,hol=road.hollow.some((hh     )=>k>hh.a&&k<=hh.b);
    for(let s=0;s<l;s+=6){const x=p[k-1][0]+tx*s-ty*off*sg,y=p[k-1][1]+ty*s+tx*off*sg,u=useAt(x,y),o=roadAt(T,x,y);
     if((u===2||u===4||hol)&&(!o||o===road.id+1)&&rAt(T,x,y)<=1)run.push([x,y]);else flush();}}
   flush();}}
 /* the open fields: furlongs whose selions run down the slope */
 T.furlongs=[];T.strips=[];const F=N.furlong;
 for(const p of T.parishes){const P=F.pitch,ni=Math.ceil(T.w/P),nj=Math.ceil(T.h/P);
  for(let j=0;j<nj;j++)for(let i=0;i<ni;i++){const e=(k     )=>F.edge[0]+(F.edge[1]-F.edge[0])*h01(T.seed^0x4655,p.id*1000+i,j,k);
   const q=[i*P+e(0),j*P+e(1),(i+1)*P-e(2),(j+1)*P-e(3)],cx=(q[0]+q[2])/2,cy=(q[1]+q[3])/2;if(T.side[cellOf(T,cx,cy)]!==p.id)continue;
   let ok=true;for(const [u,v] of [[0,0],[1,0],[1,1],[0,1],[.5,.5],[.5,0],[1,.5],[.5,1],[0,.5]]){const x=q[0]+(q[2]-q[0])*u,y=q[1]+(q[3]-q[1])*v;if(useAt(x,y)!==3||rAt(T,x,y)){ok=false;break;}}
   if(!ok)continue;const c=cellOf(T,cx,cy),ns=Math.abs(T.gy[c])>=Math.abs(T.gx[c]),sel=r1(F.selion[0]+(F.selion[1]-F.selion[0])*h01(T.seed^0x5345,p.id*1000+i,j,0));
   const fid=T.furlongs.length;T.furlongs.push({id:fid,parish:p.id,rect:q.map(r1),dir:ns?'ns':'ew',selion:sel,strips:[]});
   if(ns)for(let x=q[0];x+sel<=q[2]+.01;x+=sel){const sid=T.strips.length;T.strips.push({id:sid,furlong:fid,parish:p.id,poly:[[x,q[1]],[x+sel,q[1]],[x+sel,q[3]],[x,q[3]]].map(z=>z.map(r1)),ridge:null,ha:r2(sel*(q[3]-q[1])/1e4),holder:null});T.furlongs[fid].strips.push(sid);}
   else for(let y=q[1];y+sel<=q[3]+.01;y+=sel){const sid=T.strips.length;T.strips.push({id:sid,furlong:fid,parish:p.id,poly:[[q[0],y],[q[2],y],[q[2],y+sel],[q[0],y+sel]].map(z=>z.map(r1)),ridge:null,ha:r2(sel*(q[2]-q[0])/1e4),holder:null});T.furlongs[fid].strips.push(sid);}}}
}

/* ---- I HISTORY, and the hearths with their holdings ------------------------------------------------------------------ */
function history(T     ){
 const r=stream(T.seed,'I history'),Hh=N.history,salt=T.seed^0x48495354;
 for(const p of T.parishes){p.emptyShare=r2(U(r,Hh.empty));p.burnt1346=r()<Hh.burnt1346;}
 for(const pl of T.plots){const p=T.parishes[pl.parish];if(pl.kind==='cour'||pl.kind==='cottage'){pl.empty=h01(salt,pl.id,1,0)<p.emptyShare;
   if(pl.empty)pl.state=p.burnt1346&&h01(salt,pl.id,2,0)<Hh.ruin?'ruin':'empty';}}
 /* the hearths: every lived-in plot, the priest, the lord at his manor, the post's people */
 const want=(k     ,id     )=>{const a=N.want[k];return r2(a[0]+(a[1]-a[0])*h01(salt,id,3,k.length));};
 for(const pl of T.plots){if(pl.empty||pl.kind==='tithebarn')continue;const kind=pl.kind==='cour'?'laboureur':pl.kind==='cottage'?'cottager':pl.kind==='presbytery'?'priest':'smith';
  const q=pl.rect,hh={id:T.hearths.length,parish:pl.parish,kind,plot:pl.id,manor:null,at:[r1((q[0]+q[2])/2),r1((q[1]+q[3])/2)],hamlet:pl.hamlet,want:0,ha:0,closes:[],strips:[]};
  hh.want=want(kind,hh.id);pl.hearth=hh.id;T.hearths.push(hh);}
 for(const m of T.manors){const pl=m.platform,hh={id:T.hearths.length,parish:m.parish,kind:m.post?'post':'lord',plot:null,manor:m.id,at:[r1((pl[0]+pl[2])/2),r1((pl[1]+pl[3])/2)],hamlet:null,want:0,ha:0,closes:[],strips:[]};
  hh.want=want(hh.kind,hh.id);m.hearth=hh.id;T.hearths.push(hh);}
 /* the strips scattered among the laboureurs by what each holds (the open field's way), then the closes to the nearest
    hearth that still wants land, the bourg's first; what nobody wants lies vacant since the plague */
 const left=T.hearths.map((h     )=>h.want);
 for(const s of T.strips){const L=T.hearths.filter((h     )=>h.parish===s.parish&&h.kind==='laboureur'&&left[h.id]>0);if(!L.length)continue;
  let tot=0;for(const h of L)tot+=left[h.id];let u=h01(salt,s.id,5,0)*tot,pick=L[L.length-1];for(const h of L){u-=left[h.id];if(u<=0){pick=h;break;}}
  s.holder=pick.id;pick.strips.push(s.id);left[pick.id]-=s.ha;pick.ha+=s.ha;}
 const order=T.closes.map((c     )=>{const ch=T.parishes[c.parish].centre,q=c.poly[0];return[len(q[0],q[1],ch[0],ch[1]),c.id];}).sort((a     ,b     )=>a[0]-b[0]||a[1]-b[1]);
 for(const [,cid] of order){const c=T.closes[cid],q=c.poly[0];let best=null,bd=Infinity;
  for(const h of T.hearths){if(h.parish!==c.parish||left[h.id]<=0)continue;const d=len(q[0],q[1],h.at[0],h.at[1]);if(d<bd){bd=d;best=h;}}
  if(!best)continue;c.holder=best.id;best.closes.push(c.id);left[best.id]-=c.ha;best.ha+=c.ha;}
 for(const h of T.hearths)h.ha=r2(h.ha);
 /* fabric and age by status and date */
 const ri=T.hearths.filter((h     )=>h.kind==='laboureur').map((h     )=>h.want).sort((a     ,b     )=>b-a),richCut=ri[Math.floor(ri.length*Hh.rich)]??Infinity;
 const ageIn=(b     ,a     ,z     )=>Math.round(a+(z-a)*h01(salt,b.id,7,0));
 for(const b of T.buildings){const pl=b.plot!=null?T.plots[b.plot]:null,p=T.parishes[pl?pl.parish:b.parish!=null?b.parish:T.manors[b.manor].parish],burnt=p.burnt1346;
  if(b.kind==='coast-church'){b.age=ageIn(b,1080,1180);b.fabric='stone';b.roof='slate';b.parts.towerAge=ageIn({id:b.id+7e5},1150,1260);continue;}
  if(b.manor!=null){b.age=burnt&&h01(salt,b.id,8,0)<.5?ageIn(b,1350,1410):ageIn(b,1280,1400);if(b.fabric!=='timber'){b.fabric='stone';b.roof='slate';}continue;}
  const h=pl&&pl.hearth!=null?T.hearths[pl.hearth]:null;b.household=h?h.id:null;
  b.age=b.kind==='coast-barn'||b.kind==='coast-byre'?ageIn(b,burnt?1347:1300,1420):ageIn(b,burnt?1347:1340,1428);
  const stone=b.kind==='coast-presbytery'||b.kind==='coast-tithebarn'||b.kind==='coast-bakehouse'||(b.kind==='coast-house'&&h&&h.kind==='laboureur'&&h.want>=richCut);
  b.fabric=stone?'stone':b.kind==='coast-barn'||b.kind==='coast-byre'?'timber':'cob';b.roof=stone?'slate':'thatch';
  if(pl&&pl.state!=='standing'){b.state=pl.state;b.roof=pl.state==='ruin'?'none':'failing';if(pl.state==='ruin')b.age=Math.min(b.age,1346);}}
 for(const m of T.manors)for(const id of m.buildings)T.buildings[id].household=m.hearth;
 for(const p of T.parishes){const pl=T.buildings.find((b     )=>b.kind==='coast-presbytery'&&T.plots[b.plot].parish===p.id);if(pl)T.buildings[p.church].household=pl.household;}
 /* the lords: the post's fled in 1417-19 and his fief was granted to the king's captain; the French one holds his */
 for(const m of T.manors)m.lord=m.post?{fled:1418,heldFor:'the king of England'}:{fled:null,obedience:'France'};
}

/* ---- the containers: where a house's goods are, by building (the manifests are coast-folk.js's) ---------------------- */
const SLOTS     ={'coast-house':['chest','loft'],'coast-cottage':['chest'],'coast-barn':['grain'],'coast-byre':['beasts'],'coast-presbytery':['chest'],
 'coast-tithebarn':['tithe'],'coast-smithy':['tools'],'coast-church':['vestry','parish','deposits'],'coast-hall':['armoury','chest','cloth'],'coast-kitchen':['kitchen'],
 'coast-chapel':['plate'],'coast-stable':['horses'],'coast-gatehouse':['guard']};
S.coastSlots=SLOTS;
S.coastContainerOf=(id     )=>({b:Math.floor(id/8),slot:id%8});
function containers(T     ){const out       =[];for(const b of T.buildings){if(b.state!=='standing')continue;const L=SLOTS[b.kind]||[];
 L.forEach((k     ,s     )=>{const q=b.fp,f=[[.3,.5],[.7,.5],[.5,.3]][s];out.push({id:b.id*8+s,b:b.id,kind:k,x:r1(q[0]+(q[2]-q[0])*f[0]),y:r1(q[1]+(q[3]-q[1])*f[1]),household:b.household});});}return out;}

/* ---- the windows: where a fight on this land is fought (7.0 integration) ----------------------------------------------
   A window is a rectangle of the plan that K's raise (coast-raise.js) puts on the ground, about 300 x 200 m (the page's
   frame holds that many objects, P1). Each says where the side that holds it stands (anchor, plan metres) and which way
   it faces: the place before the churchyard gate in the French bourg (a raid comes up its street), the post's manor
   at its approach (the post defended), the French manor likewise, the ford and the bridge on the English bank (the
   pursuit is met there, coming home), and the French parish's furlong nearest its church. */
function windowsOf(plan     ){
 const box=(c     ,w     ,h     ,kind     ,o     )=>{const x0=clamp(Math.round(c[0]-w/2),0,plan.w-w),y0=clamp(Math.round(c[1]-h/2),0,plan.h-h);return Object.assign({x0,y0,x1:x0+w,y1:y0+h,kind},o||{});};
 const mid=(q     )=>[r1((q[0]+q[2])/2),r1((q[1]+q[3])/2)],unit=(a     ,b     )=>{const d=len(a[0],a[1],b[0],b[1])||1;return[(b[0]-a[0])/d,(b[1]-a[1])/d];};
 const fr=plan.parishes.find((p     )=>p.allegiance==='french')||plan.parishes[1],en=plan.parishes.find((p     )=>p.post)||plan.parishes[0];
 const out     ={};
 /* the bourg: the place before the churchyard's gate, facing down the street the way the lane comes in from the ford */
 const place=fr.place&&fr.place.rect?mid(fr.place.rect):fr.centre;out.street=box(place,300,200,'street',{anchor:place,parish:fr.id});
 const R=plan.rivers[0],ford=R&&(R.fords.find((f     )=>f.road!=null)||R.fords[0]),br=R&&R.bridges[0];
 /* the crossings, held from the English bank: the anchor 12 m from the water toward the post's church (EST) */
 for(const [k,c] of [['ford',ford],['bridge',br]])if(c){const u=unit([c.x,c.y],en.centre),a=[r1(c.x+u[0]*12),r1(c.y+u[1]*12)];
  out[k]=box([c.x,c.y],240,180,k,{anchor:a,front:[r2(-u[0]),r2(-u[1])],crossing:c.id});}
 /* the manors at their approach (the gatehouse's outer side, or the causeway's end), facing out along it */
 for(const [k,p] of [['manor',fr],['post',en]]){const m=plan.manors[p.manor];if(!m)continue;const c=mid(m.platform),a=m.approach||c,u=unit(c,a);
  out[k]=box(c,220,170,k,{anchor:[r1(a[0]+u[0]*3),r1(a[1]+u[1]*3)],front:[r2(u[0]),r2(u[1])],manor:m.id,parish:p.id});}
 /* the field: the French parish's furlong nearest its church */
 let best=null,bd=Infinity;for(const f of plan.furlongs||[]){if(f.parish!==fr.id)continue;const c=mid(f.rect),d=len(c[0],c[1],fr.centre[0],fr.centre[1]);if(d<bd){bd=d;best=c;}}
 if(best)out.field=box(best,300,200,'field',{anchor:best,parish:fr.id});
 return out;
}

/* ---- assembled: the seam's shape (§16.4), with what the readers need besides --------------------------------------- */
function assemble(T     ){
 const {gw,gh,C}=T;
 const plan     ={v:1,seed:T.seed,tile:T.tile,year:T.year,w:T.w,h:T.h,
  ground:{cell:C,gw,gh,z:T.z,soil:T.soil,wet:T.wet,use:T.use,parish:T.side,flood:T.flood,soils:['alluvium','clay','loam','thin'],uses:USE},
  bones:{plateau:r1(T.A.P0),deep:r1(T.A.deep),east:T.A.east},
  rivers:T.rivers,parishes:T.parishes.map((p     )=>({id:p.id,name:p.name,saint:p.saint,centre:p.centre,bank:p.bank,allegiance:p.allegiance,post:p.post,
   church:p.church,manor:p.manor,churchyard:p.churchyard,place:p.place,emptyShare:p.emptyShare,burnt1346:p.burnt1346,plots:p.plots,
   bounds:p.bank==='north'?[0,0,T.w,Math.max(...T.ry)]:[0,Math.min(...T.ry),T.w,T.h]})),
  roads:T.roads,closes:T.closes,hedges:T.hedges,furlongs:T.furlongs,strips:T.strips,buildings:T.buildings,plots:T.plots,manors:T.manors,
  hamlets:T.hamlets,hearths:T.hearths,containers:containers(T),
  names:{tile:T.parishes[0].name+' and '+T.parishes[1].name,river:T.names.river,parishes:T.parishes.map((p     )=>p.name),hamlets:T.hamlets.map((h     )=>h.name),
   roads:T.roads.map((r     )=>r.name),brooks:T.rivers.filter((r     )=>r.kind==='brook').length?'le douet':null},
  cut:{C1:'strips flat (ridge:null)',C2:'no mill (mills:[])'},
  stats:{plotsRefused:T.why,planned:T.parishes.map((p     )=>p.plotsPlanned)}};
 plan.digest=S.coastPlanDigest(plan);
 plan.windows=windowsOf(plan);
 return plan;
}

/* ---- readers -------------------------------------------------------------------------------------------------------- */
/* A digest of the plan (two processes, two engines: the same plan, the same digest). */
S.coastPlanDigest=function(plan     ){
 let h=2166136261;const U8=(v     )=>{h^=(v|0)&0xffffffff;h=Math.imul(h,16777619);};
 for(let k=0;k<plan.ground.z.length;k+=7)U8(Math.round(plan.ground.z[k]*100));
 for(const r of plan.rivers){U8(r.pts.length);for(const p of r.pts){U8(Math.round(p[0]*10));U8(Math.round(p[1]*10));}}
 for(const r of plan.roads){U8(r.rank);for(const p of r.pts){U8(Math.round(p[0]*10));U8(Math.round(p[1]*10));}for(const o of r.hollow)U8(Math.round(o.depth*100));}
 for(const b of plan.buildings){for(const v of b.fp)U8(Math.round(v*10));U8(b.age);U8(b.kind.length);}
 for(const c of plan.closes){U8(Math.round(c.ha*100));U8(c.holder==null?-1:c.holder);}
 for(const s of plan.strips)U8(s.holder==null?-1:s.holder);
 for(const e of plan.hedges){U8(Math.round(e.a[0]*10));U8(Math.round(e.b[1]*10));}
 for(const x of plan.hearths){U8(Math.round(x.ha*100));U8(x.closes.length);}
 return(h>>>0).toString(16).padStart(8,'0');
};
/* The ground at a point: its height (without the channel and the holloways), soil, wetness, use and parish. */
S.coastGroundAt=function(plan     ,x     ,y     ){const G=plan.ground,T={C:G.cell,gw:G.gw,gh:G.gh},c=cellOf(T,x,y);
 return{z:r2(zAt(T,G.z,x,y)),soil:G.soils[G.soil[c]],wet:G.wet[c],use:G.uses[G.use[c]],parish:G.parish[c]===255?null:G.parish[c],flood:!!G.flood[c]};};
/* How deep the holloways cut at a point: the full depth across the lane's floor, the banks falling back to the ground
   at a slope of one in 0.6 (EST: steep, worn, held by the hedge roots). A bucket index of 100 m per plan. */
const HOLLOW=new WeakMap();
function hollowIndex(plan     ){let I=HOLLOW.get(plan);if(I)return I;I=new Map();const B=100;
 for(const r of plan.roads)for(const o of r.hollow)for(let k=o.a+1;k<=o.b;k++){const a=r.pts[k-1],b=r.pts[k],pad=r.width/2+o.depth/.6+2;
  for(let j=Math.floor((Math.min(a[1],b[1])-pad)/B);j<=Math.floor((Math.max(a[1],b[1])+pad)/B);j++)for(let i=Math.floor((Math.min(a[0],b[0])-pad)/B);i<=Math.floor((Math.max(a[0],b[0])+pad)/B);i++){
   const key=i*10007+j;if(!I.has(key))I.set(key,[]);I.get(key).push({a,b,hw:r.width/2,d:o.depth,road:r.id});}}
 HOLLOW.set(plan,I);return I;}
S.coastHollowAt=function(plan     ,x     ,y     ){const L=hollowIndex(plan).get(Math.floor(x/100)*10007+Math.floor(y/100));if(!L)return 0;let cut=0;
 for(const s of L){const dx=s.b[0]-s.a[0],dy=s.b[1]-s.a[1],l2=dx*dx+dy*dy||1e-9,t=clamp(((x-s.a[0])*dx+(y-s.a[1])*dy)/l2,0,1),d=len(x,y,s.a[0]+dx*t,s.a[1]+dy*t);
  const c=d<=s.hw?s.d:d>=s.hw+s.d/.6?0:s.d*(1-(d-s.hw)*.6/s.d);if(c>cut)cut=c;}
 return r2(cut);};
S.coastReliefAt=function(plan     ,x     ,y     ){return r2(S.coastGroundAt(plan,x,y).z-S.coastHollowAt(plan,x,y));};
/* What lies in a rectangle of the plan (a window's contents, for the raise and for P4's count). */
S.coastInRect=function(plan     ,q     ){const inR=(x     ,y     )=>x>=q[0]&&x<=q[2]&&y>=q[1]&&y<=q[3],ov=(f     )=>f[2]>=q[0]&&f[0]<=q[2]&&f[3]>=q[1]&&f[1]<=q[3];
 return{buildings:plan.buildings.filter((b     )=>ov(b.fp)),plots:plan.plots.filter((p     )=>ov(p.rect)),hedges:plan.hedges.filter((e     )=>inR(e.a[0],e.a[1])||inR(e.b[0],e.b[1])),
  closes:plan.closes.filter((c     )=>c.poly.some((p     )=>inR(p[0],p[1]))),strips:plan.strips.filter((s     )=>s.poly.some((p     )=>inR(p[0],p[1]))),
  roads:plan.roads.filter((r     )=>r.pts.some((p     )=>inR(p[0],p[1]))),manors:plan.manors.filter((m     )=>ov(m.platform)),containers:plan.containers.filter((c     )=>inR(c.x,c.y)),
  fords:plan.rivers[0].fords.filter((f     )=>inR(f.x,f.y)),bridges:plan.rivers[0].bridges.filter((b     )=>inR(b.x,b.y))};};
S.coastPlanKinds=['coast-house','coast-barn','coast-byre','coast-bakehouse','coast-cottage','coast-presbytery','coast-tithebarn','coast-smithy','coast-church',
 'coast-gatehouse','coast-hall','coast-kitchen','coast-chapel','coast-dovecote','coast-stable'];
})(typeof globalThis!=='undefined'?globalThis:this);
