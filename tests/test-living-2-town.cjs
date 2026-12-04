/* Neighbourhood 6.3 (Stage 2), G — the grown town (STAGE2-PLAN.md §10 "test-living-2-town.cjs"; living-generator.md
   §17.3). Shape and direction, several seeds, majorities, never golden numbers; towns of 8,000 and 25,000; under two
   minutes on one core. G1a's checks (the pure plan, reading it, the kinds, the living layer):

   - the plan: the same digest in two processes; with no grown town asked for, a battle and a FIRST NIGHT slice are the
     same with the switch on as off (G1a changes nothing a battle reads until a town asks to be grown);
   - ground: the core off the floodplain and near the river; no footprint in the floodplain, the channel or on the
     railway's bench;
   - growth: pre-war forties contiguous with the core, post-war ones leapfrogging; frontage rising from the 1870s to the
     1970s and falling after 2000; houses growing from 1950 to 2000;
   - streets: 150-300 m a hectare in a 1 km window on the core; every building faces a street; arterials into the window
     from at least two edges; classes, widths, grades, names and numbered addresses;
   - pockets: lollipop forties fewer entrances a junction than grid forties, in three seeds; cut points, bridges and
     level crossings; a blocked entrance counted;
   - services: a fire station within 2.4 km by road of 95 % of the built-up people (ISO's 1.5 miles), elementary seats
     within 25 % of the pupils, a hospital over 12,000, a police station, a supermarket, a pharmacy and fuel in every
     town, the first school older than the last;
   - dwellings and contents: every dwelling a building and a door on a street; households fit their bedrooms (K's seating
     by bedrooms, request k-1; until it lands, nine in ten); the gun shop holds guns and rounds and the supermarket food;
     30-50 % of households hold guns; no household holds rounds for a calibre it has no gun for; the guns in a bedroom;
   - rooms: a house is a kitchen, a stair and bedrooms; a shop's rooms carry its programme; every opening its data; the
     same rooms asked twice and in any order;
   - the living layer: workplaces open at their hours with keyholders from their staff; cars at home at night, garages
     first, about two a household;
   - FIRST NIGHT asking for a grown town: the pre-roll finds its first attended call on it, the census holds, and the
     battle runs;
   - cost: the plan of 25,000 well under a second and a half (a band), each stage reported.
   G1b's (the window raised from the plan):
   - FIRST NIGHT on a grown 1 km window: raised in under a second headless (a band); every building the plan's, every
     door open on the route grid, upper storeys standing above the ground floor, frame walls, cars with their records;
     the caller's household seated in its own house and nearly every household of the window in its own building;
   - walls: a rifle round carries through a frame wall far more often than through brick, a pistol round through two
     partitions, and brick veneer stops it; the stud is the round's and the wall's, the same asked twice;
   - the army missions' windows: the relay on a cell site, the demolition at the works by the railway;
   - the ledger in the battle: a search of a room finds its containers in a time by their kind; what is taken comes out
     of the ledger; calibres as the ledger names them.
   node tests/test-living-2-town.cjs (ONLY=<regexp> runs some) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const base=GAME;
for(const [,f] of fs.readFileSync(path.join(base,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(base,f));}
const S=CinderSim.Simulation;
let n=0;const tests=[],report={};
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const median=a=>{const b=a.slice().sort((x,y)=>x-y);return b.length?b[Math.floor((b.length-1)/2)]:NaN;};

/* ---- shared runs ---- */
const PLANS=new Map();
const plan=(seed,N)=>{const k=seed+'|'+N;if(!PLANS.has(k))PLANS.set(k,S.growTown({seed,population:N}));return PLANS.get(k);};
const TOWNS=new Map();
const town=(seed,N)=>{const k=seed+'|'+N;if(!TOWNS.has(k))TOWNS.set(k,S.townBuild({seed,population:N,grown:true}));return TOWNS.get(k);};
const SEEDS=[1,2,3];
/* proof.cjs's digest of a battle: every man, vehicle and object, the rounds in flight, as bits, every 150 steps */
function fight(set,seed,secs){
 S.settings=JSON.parse(JSON.stringify(set));
 const s=new S(seed);s.setAutoplay(true);
 const f64=new Float64Array(1),u32=new Uint32Array(f64.buffer);let h=0x811c9dc5;
 const U=v=>{h^=v;h=Math.imul(h,16777619)>>>0;},T=v=>{const t=String(v);for(let i=0;i<t.length;i++)U(t.charCodeAt(i));U(0x7f);};
 const N=v=>{if(typeof v!=='number'){T(String(v));return;}f64[0]=v;U(u32[0]);U(u32[1]);};
 const out=[];
 for(let i=0;i<secs*30&&!s.result;i++){s.step(1/30);
  if(i%150===149){for(const u of s.units){N(u.x);N(u.y);N(u.hp);N(u.facing);T(u.alive);T(u.posture);T(u.intent);}
   for(const o of s.objects)N(o.hp);N((s.projectiles||[]).length);N(s.units.length);out.push(Math.round(s.time)+':'+h.toString(16));}}
 return{s,digest:out.join(' ')};
}
const RELAY={mode:'skirmish',scenario:'outbreak',outbreak:{mission:'hold',men:20},squads:4,mapSize:300,timeOfDay:'day',weather:'CLEAR',
 armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',districtStyle:'WALLED DISTRICT',
 compactLayout:'',landingPrep:{},factions:['coalition','federation']};
/* Road distances from a set of street points over the street graph (Dijkstra on its pieces). */
function roadDistances(P,G,fromStreets){
 const byStreet=new Map();for(const e of G.edges){for(const v of [e.a,e.b]){let a=byStreet.get(e.s);if(!a)byStreet.set(e.s,a=new Set());a.add(v);}}
 const dist=new Float64Array(G.n).fill(Infinity),heap=[];
 const push=(d,v)=>{heap.push([d,v]);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p][0]<=d)break;[heap[i],heap[p]]=[heap[p],heap[i]];i=p;}};
 const pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=heap[i][0])break;[heap[i],heap[c]]=[heap[c],heap[i]];i=c;}}return t;};
 for(const [sid,x,y] of fromStreets)for(const v of byStreet.get(sid)||[]){const d=Math.abs(G.x[v]-x)+Math.abs(G.y[v]-y);if(d<dist[v]){dist[v]=d;push(d,v);}}
 while(heap.length){const [d,v]=pop();if(d>dist[v])continue;for(let k=G.start[v];k<G.start[v+1];k++){const e=G.edges[G.list[k]],w=e.a===v?e.b:e.a,nd=d+e.len;if(nd<dist[w]){dist[w]=nd;push(nd,w);}}}
 return(sid,x,y)=>{let best=Infinity;for(const v of byStreet.get(sid)||[]){const d=dist[v]+Math.abs(G.x[v]-x)+Math.abs(G.y[v]-y);if(d<best)best=d;}return best;};
}
const front=b=>({x:b.front==='w'?b.x0:b.front==='e'?b.x1:b.x,y:b.front==='n'?b.y0:b.front==='s'?b.y1:b.y});

test('The plan: the same digest in two processes; no grown town asked for, a battle and a FIRST NIGHT slice are the same with the switch on as off',async()=>{
 const p=plan(3,8000);
 const code="const fs=require('fs'),path=require('path');const b="+JSON.stringify(base)+";for(const [,f] of fs.readFileSync(path.join(b,'index.html'),'utf8').matchAll(/<script src=\"([^\"]+)\"/g)){if(f==='portraits.js')break;require(path.join(b,f));}"+
  "process.stdout.write(CinderSim.Simulation.growTown({seed:3,population:8000}).grown.digest);";
 const other=execFileSync(process.execPath,['-e',code],{encoding:'utf8'}).trim();
 assert.equal(other,p.grown.digest,'the same plan in another process');
 /* worker-safe: the same plan grown in a worker thread (no simulation made, nothing of a page) */
 {const {Worker}=require('node:worker_threads');
  const w=new Worker(code.replace('process.stdout.write(','require("node:worker_threads").parentPort.postMessage('),{eval:true});
  const got=await new Promise((res,rej)=>{w.once('message',res);w.once('error',rej);});await w.terminate();
  assert.equal(got,p.grown.digest,'the same plan in a worker');}
 assert.equal(S.townPlanDigest(S.growTown({seed:3,population:8000})),p.grown.digest,'a kept plan handed out again is the same plan');
 assert.notEqual(plan(4,8000).grown.digest,p.grown.digest,'another seed, another town');
 const G=S.townGrowModel,was=G.on;
 try{
  for(const [name,set,seed,secs] of [['relay',RELAY,2,20],['firstnight-small',S.firstNightSettings('small'),1,20]]){
   G.on=true;const on=fight(set,seed,secs).digest;G.on=false;const off=fight(set,seed,secs).digest;
   assert.equal(on,off,name+': not asked for a grown town, the switch changes nothing');
   assert(on.length>10,name+' fought');report['exact '+name]=on.split(' ').length+' checkpoints';}
 }finally{G.on=was;S.settings=undefined;}
 report.digest=p.grown.digest;
});

test('Ground: the core off the floodplain and near the river; no footprint in the floodplain, the channel or on the railway\'s bench',()=>{
 const rows=[];
 for(const seed of SEEDS){
  const p=plan(seed,8000),Gd=S.townGround(p);
  assert(Gd,'the plan\'s ground reads back');
  const c=p.core;assert(!Gd.inFlood(c.x,c.y),'seed '+seed+': the core is off the floodplain');
  const dr=Math.abs(c.y-Gd.riverY(c.x));assert(dr>100&&dr<700,'seed '+seed+': the core is a bridge town, '+dr.toFixed(0)+' m from the river');
  let bad=0,checked=0;
  for(const b of p.buildings){if(b.type==='waterworks'||b.type==='cellsite')continue;checked++;
   const pts=[[b.x0,b.y0],[b.x1,b.y0],[b.x0,b.y1],[b.x1,b.y1],[b.x,b.y]];
   if(pts.some(([x,y])=>Gd.inFlood(x,y)||Gd.inChan(x,y,0)))bad++;
   const sg=pts.map(([x,y])=>Gd.railSigned(x,y));
   if(Math.min(...sg)<0&&Math.max(...sg)>0||Math.min(...sg.map(Math.abs))<Gd.bench-1)bad++;}
  assert.equal(bad,0,'seed '+seed+': '+bad+' of '+checked+' footprints on the floodplain, in the channel or on the bench');
  rows.push({seed,riverM:Math.round(dr),buildings:checked});
 }
 report.ground=rows;
});

test('Growth: pre-war forties contiguous with the core, post-war ones leapfrogging; frontage up to the 1970s and down after 2000; houses growing from 1950 to 2000',()=>{
 let leap=0;const fr={},area={};
 for(const seed of SEEDS){
  const p=plan(seed,25000),F=p.forties,at=new Map(F.map(f=>[f.x0+','+f.y0,f]));
  const nb=f=>[[402,0],[-402,0],[0,402],[0,-402]].map(([dx,dy])=>at.get((f.x0+dx)+','+(f.y0+dy))).filter(Boolean);
  const core=F.filter(f=>f.use==='core');assert(core.length>=1,'an original plat');
  /* every pre-war forty reaches the core through pre-war forties */
  const seen=new Set(core.map(f=>f.id)),q=core.slice();
  while(q.length){const f=q.shift();for(const g of nb(f))if(g.era<1946&&!seen.has(g.id)){seen.add(g.id);q.push(g);}}
  for(const f of F)if(f.era<1946)assert(seen.has(f.id),'seed '+seed+': the '+f.era+' forty at '+f.x0+','+f.y0+' touches the town');
  for(const f of F)if(f.era>=1946&&!nb(f).some(g=>g.era<f.era||g.era===f.era&&g.id<f.id))leap++;
  for(const L of p.lots){if(L.use!=='res')continue;const w=L.front==='n'||L.front==='s'?L.x1-L.x0:L.y1-L.y0;(fr[L.era]||(fr[L.era]=[])).push(w);}
  for(const b of p.buildings){if(b.use!=='home'||b.dwellings.length!==1||b.type==='mobile')continue;const e=b.era<1946?0:b.era<1970?1946:b.era<2000?1970:2000;(area[e]||(area[e]=[])).push(p.dwellings[b.dwellings[0]].area);}
 }
 const mf=Object.fromEntries(Object.entries(fr).map(([k,v])=>[k,median(v)]));
 report.frontage=mf;report.houseArea=Object.fromEntries(Object.entries(area).map(([k,v])=>[k,Math.round(median(v))]));report.leapfrogging=leap;
 assert(mf[1870]<mf[1970],'frontage rises from the 1870s ('+mf[1870]+' m) to the 1970s ('+mf[1970]+' m)');
 assert(mf[2000]<mf[1970],'and falls after 2000 ('+mf[2000]+' m)');
 assert(median(area[1946])<median(area[2000]),'houses grow from 1950 ('+median(area[1946])+' m²) to 2000 ('+median(area[2000])+' m²)');
 assert(leap>0,'post-war forties leapfrog along the roads ('+leap+')');
});

test('Streets: 150-300 m a hectare on the core; every building faces a street; arterials in from two edges; classes, widths, grades, names, addresses',()=>{
 const p=plan(7,25000),c=p.core,w=1000,h=733,x0=c.x-w/2,y0=c.y-h/2,x1=x0+w,y1=y0+h;
 let len=0;const edges=new Set();
 for(const s of p.streets){const a0=Math.max(x0,Math.min(s.a[0],s.b[0])),a1=Math.min(x1,Math.max(s.a[0],s.b[0])),b0=Math.max(y0,Math.min(s.a[1],s.b[1])),b1=Math.min(y1,Math.max(s.a[1],s.b[1]));
  if(a0>a1||b0>b1)continue;len+=(a1-a0)+(b1-b0);
  if(s.cls===1){if(Math.min(s.a[0],s.b[0])<x0&&Math.max(s.a[0],s.b[0])>x0)edges.add('w');if(Math.max(s.a[0],s.b[0])>x1&&Math.min(s.a[0],s.b[0])<x1)edges.add('e');
   if(Math.min(s.a[1],s.b[1])<y0&&Math.max(s.a[1],s.b[1])>y0)edges.add('n');if(Math.max(s.a[1],s.b[1])>y1&&Math.min(s.a[1],s.b[1])<y1)edges.add('s');}}
 const perHa=len/(w*h/1e4);report.streetMperHa=Math.round(perHa);
 assert(perHa>=150&&perHa<=300,'street metres a hectare on the core: '+perHa.toFixed(0));
 assert(edges.size>=2,'arterials come into the window from '+edges.size+' edges');
 let faced=0,all=0;for(const b of p.buildings){if(b.use==='out'||b.use==='util')continue;all++;if(b.street>=0)faced++;}
 assert(faced/all>=.995,'every building faces a street: '+faced+' of '+all);
 const kinds=new Set(p.streets.map(s=>s.kind));for(const k of ['arterial','main','collector','quarter','local','alley','pwlocal','court'])assert(kinds.has(k),'streets of kind '+k);
 for(const s of p.streets){assert(s.cls>=1&&s.cls<=4&&s.width>0&&s.row>=s.width&&typeof s.name==='string'&&s.name.length&&s.grade>=0,'street '+s.id+' is a whole record');}
 assert(p.streets.some(s=>s.name==='Main Street'&&s.cls===1),'Main Street');
 assert(p.streets.some(s=>s.bridge),'the county road bridges the river');
 const homes=p.buildings.filter(b=>b.use==='home'&&b.street>=0);
 assert(homes.every(b=>b.num>0&&/^[NSEW]$/.test(b.dir)),'every house is numbered');
 const same=new Map();for(const b of homes){const k=b.street+':'+b.num+':'+b.dir;same.set(k,(same.get(k)||0)+1);}
 const dup=[...same.values()].filter(v=>v>1).length;report.addresses={houses:homes.length,shared:dup,sample:S.townAddress(p,homes[0].id)};
 assert(dup/homes.length<.05,'addresses are nearly all a house\'s own ('+dup+' shared)');
});

test('Pockets: lollipop forties fewer entrances a junction than grid forties in three seeds; cut points, bridges, level crossings; a blocked entrance counted',()=>{
 const rows=[];
 for(const seed of SEEDS){const p=plan(seed,25000),t=p.read.byTemplate;
  assert(t.grid&&t.lolli,'seed '+seed+': grid and lollipop pockets');
  rows.push({seed,grid:t.grid.entrancesPer10Junctions,lolli:t.lolli.entrancesPer10Junctions,gridMedian:t.grid.entrancesMedian,lolliMedian:t.lolli.entrancesMedian});
  assert(t.lolli.entrancesPer10Junctions<t.grid.entrancesPer10Junctions,'seed '+seed+': lollipops '+t.lolli.entrancesPer10Junctions+' a ten junctions against grids '+t.grid.entrancesPer10Junctions);
  assert(t.lolli.entrancesMedian<=2,'seed '+seed+': a lollipop forty has one or two ways in');
 }
 report.pockets=rows;
 const p=plan(7,25000),kinds=new Set(p.cuts.map(c=>c.kind));
 for(const k of ['cut point','link','bridge','crossing'])assert(kinds.has(k),'cuts of kind '+k);
 /* a court hangs on its junction: the junction is a cut point */
 const court=p.streets.find(s=>s.kind==='court');const end=court.a[0]===(court.bulb&&court.bulb.x)?court.b:court.a;
 assert(p.cuts.some(c=>c.kind==='cut point'&&c.x===end[0]&&c.y===end[1]),'a court\'s junction is a cut point');
 const pk=p.pockets.find(q=>q.entrances.length===2&&q.tpl==='lolli');
 assert(pk,'a lollipop pocket with two ways in');
 {const g=pk.gates[0],[tx,ty]=g.to[0],mx=Math.round((g.x+tx)/2),my=Math.round((g.y+ty)/2);
  S.townStreetBlocked(p,mx,my,true);assert.equal(pk.live,1,'one way in left when the other is blocked');S.townStreetBlocked(p,mx,my,false);assert.equal(pk.live,2,'and two again');}
});

test('Services: fire within 2.4 km by road of 95 % of the people; school seats within 25 % of the pupils; a hospital over 12,000; police, supermarket, pharmacy, fuel; the first school older than the last',()=>{
 const rows=[];
 for(const [seed,N] of [[1,8000],[2,8000],[7,25000],[2,25000]]){
  const p=plan(seed,N),G=S.townStreetGraph(p);
  const fires=p.sites.filter(s=>s.kind==='fire').map(s=>p.buildings[s.building]).filter(b=>b.street>=0).map(b=>{const f=front(b);return[b.street,f.x,f.y];});
  const D=roadDistances(p,G,fires);let cov=0,all=0;
  for(const b of p.buildings){if(!b.dwellings.length||b.street<0)continue;const f=front(b),d=D(b.street,f.x,f.y),people=b.dwellings.length;all+=people;if(d<=2414)cov+=people;}
  const k=t=>p.sites.filter(s=>(s.type||s.kind)===t&&!s.vacant).length;
  const pupils=N*.11*.88,seats=470*k('school');
  rows.push({seed,N,fireCover:+(cov/all).toFixed(3),fires:fires.length,schools:k('school'),seats,pupils:Math.round(pupils),hospital:k('hospital')});
  assert(cov/all>=.95,'seed '+seed+' '+N+': '+(100*cov/all).toFixed(1)+' % of homes within 2.4 km of a fire station by road');
  assert(Math.abs(seats-pupils)/pupils<=.25,'seed '+seed+' '+N+': '+seats+' seats for '+Math.round(pupils)+' pupils');
  if(N>12000)assert(k('hospital')>=1,'a town over 12,000 has a hospital');
  for(const t of ['police','supermarket','pharmacy','fuel'])assert(k(t)>=1,'seed '+seed+' '+N+': a '+t);
  const sch=p.sites.filter(s=>s.type==='school').map(s=>s.era).sort((a,b)=>a-b);
  if(sch.length>1)assert(sch[0]<sch[sch.length-1],'schools sited as the town grew ('+sch.join(', ')+')');
 }
 report.services=rows;
});

test('Dwellings and contents: a building and a door on a street each; households fit their bedrooms; the shops\' stock; 30-50 % gun households; rounds only for guns held; guns in a bedroom',()=>{
 const rows=[];
 for(const seed of SEEDS){
  const t=town(seed,8000),p=t.plan;
  for(const d of p.dwellings){const b=p.buildings[d.building];assert(b,'dwelling '+d.id+' has a building');
   assert(d.entrance[0]>=b.x0-.6&&d.entrance[0]<=b.x1+.6&&d.entrance[1]>=b.y0-.6&&d.entrance[1]<=b.y1+.6,'dwelling '+d.id+'\'s door is on its building');
   assert(d.bedrooms>=1&&d.bedrooms<=5,'bedrooms');}
  const fit=S.townBedroomFit(t);
  const byBeds=!!(S.townRegister&&S.townRegister.byBedrooms);
  assert(fit.share>=(byBeds?.99:.9),'seed '+seed+': households fitting their bedrooms '+(100*fit.share).toFixed(1)+' %'+(byBeds?'':' (K\'s seating by bedrooms, request k-1, not landed: nine in ten)'));
  const gun=p.sites.find(s=>s.type==='gunshop'),sup=p.sites.find(s=>s.type==='supermarket');
  const gs=S.ledgerOf(t,gun.building),sm=S.ledgerOf(t,sup.building);
  assert((gs.handguns+gs.rifles+gs.shotguns)>=150&&(gs['9mm']||0)+(gs['.223']||0)+(gs['12ga']||0)>10000,'the gun shop holds guns and rounds');
  assert(sm.food>50000,'the supermarket holds food ('+Math.round(sm.food)+' person-days)');
  const HH=t.reg.households,share=HH.filter(h=>h.guns>0).length/HH.length;
  assert(share>=.3&&share<=.5,'seed '+seed+': '+(100*share).toFixed(1)+' % of households hold guns');
  let wrong=0,inBed=0,gunHomes=0;
  for(const hh of HH){const H=S.ledgerHousehold(t,hh.id);if(!H||!H.guns.length)continue;gunHomes++;
   const cals=new Set(H.guns.map(g=>g.cal));
   for(const [c,v] of Object.entries(H.rounds))if(v>0&&!cals.has(c))wrong++;
   const sum=Object.values(H.rounds).reduce((s,v)=>s+v,0);if(Math.abs(sum-hh.rounds)>.5)wrong++;
   if(gunHomes<=60){const C=S.ledgerContainers(t,H.building);if(C.some(c=>/bedroom/.test(c.label)&&(c.amounts.handguns||c.amounts.rifles||c.amounts.shotguns)))inBed++;}
   }
  assert.equal(wrong,0,'seed '+seed+': no household holds rounds for a calibre it has no gun for');
  assert(inBed>=Math.min(60,gunHomes)*.8,'the guns are in a bedroom\'s closet or safe ('+inBed+')');
  rows.push({seed,bedroomFit:+fit.share.toFixed(3),gunHouseholds:+share.toFixed(3),gunShop:{guns:gs.handguns+gs.rifles+gs.shotguns},supermarketFood:Math.round(sm.food)});
 }
 report.dwellings=rows;
});

test('Rooms: a house is a kitchen, a stair and bedrooms; a shop\'s rooms carry its programme; every opening its data; the same asked twice and in any order',()=>{
 const p=plan(7,25000);
 const two=p.buildings.filter(b=>b.use==='home'&&b.storeys>=2&&b.dwellings.length===1).slice(0,40);
 let ok=0;
 for(const b of two){const R=S.townRooms(p,b.id);const L=R.rooms.map(r=>r.label);
  if(L.includes('kitchen')&&L.some(l=>/stair|hall|foyer|entry/.test(l))&&L.filter(l=>l==='bedroom').length>=Math.min(2,p.dwellings[b.dwellings[0]].bedrooms))ok++;}
 assert(ok>=two.length*.9,'two-storey houses with a kitchen, a stair and their bedrooms: '+ok+' of '+two.length);
 for(const [t,need] of [['supermarket',['sales floor','stockroom']],['gunshop',['vault','sales floor']],['police',['armoury','cells','sally port']],['school',['gym','classroom']]]){
  const b=p.buildings.find(x=>x.type===t&&!x.main);if(!b)continue;const L=S.townRooms(p,b.id).rooms.map(r=>r.label);
  for(const l of need)assert(L.includes(l),t+' has its '+l);}
 for(const b of p.buildings.slice(0,300)){const R=S.townRooms(p,b.id);if(!R)continue;
  for(const d of R.doors)assert(d.open&&'leaf' in d.open&&'lock' in d.open,'a door carries its data');
  for(const w of R.windows)assert(w.open&&'glass' in w.open,'a window carries its data');}
 /* the same rooms whatever was asked before: a fresh copy of the plan asked in reverse */
 const q=S.growTown({seed:7,population:25000});const ids=[...p.buildings.keys()].filter(i=>i%97===0);
 for(const i of ids.slice().reverse())S.townRooms(q,i);
 for(const i of ids){const a=S.townRooms(p,i),b=S.townRooms(q,i);assert.equal(JSON.stringify(a),JSON.stringify(b),'building '+i+'\'s rooms are its own');}
 const g=p.buildings.find(b=>b.garage&&b.garage.attached&&b.garage.kind==='attached2');
 if(g){const R=S.townRooms(p,g.id);assert(R.rooms.some(r=>r.label==='garage')&&R.doors.some(d=>d.open&&d.open.leaf==='overhead sectional'),'an attached garage with its overhead door');}
 /* the filler's plan has rooms too (K's Tier 1 works on it until a grown town is asked for) */
 {const f=S.newTown({seed:5,population:3000});S.townFillPlan(f);const h=f.plan.buildings.find(b=>b.kind==='house'),a=f.plan.buildings.find(b=>b.kind==='apartment');
  const Rh=S.townRooms(f.plan,h.id);assert(Rh&&Rh.rooms.some(r=>r.label==='kitchen')&&Rh.rooms.some(r=>r.label==='bedroom'),'a filler house has a kitchen and bedrooms');
  if(a)assert(S.townRooms(f.plan,a.id).rooms.length>4,'a filler block of flats has its flats');}
 report.rooms={houses:two.length,ok};
});

test('The living layer: workplaces open at their hours with keyholders from their staff; cars at home at night, garages first, about two a household',()=>{
 const t=town(1,8000),p=t.plan;
 const bar=p.workplaces.find(w=>w.kind==='bar'),sup=p.workplaces.find(w=>w.kind==='supermarket'),sch=p.workplaces.find(w=>w.kind==='school');
 assert(S.townWorkplaceOpen(p,bar.id,23*3600)&&S.townWorkplaceOpen(p,bar.id,1*3600)&&!S.townWorkplaceOpen(p,bar.id,10*3600),'the bar is open at 23:00 and 01:00 and shut at 10:00');
 assert(S.townWorkplaceOpen(p,sup.id,22*3600)&&!S.townWorkplaceOpen(p,sup.id,23.5*3600),'the supermarket shuts at 23:00');
 assert(!S.townWorkplaceOpen(p,sch.id,22*3600),'the school is shut at night');
 const k=S.townKeyholders(t);assert(k>0,'keyholders');
 const P=t.reg.persons;for(const w of p.workplaces)for(const pid of w.keyholders)assert.equal(P.work[pid],w.id,'a keyholder works there');
 const cars=S.townParkCars(t,22*3600),HH=t.reg.households;
 const want=HH.reduce((s,h)=>s+h.cars,0);assert.equal(cars.length,want,'every household\'s cars');
 const perHH=cars.length/HH.length;assert(perHH>1.8&&perHH<2.4,'about two cars a household ('+perHH.toFixed(2)+')');
 const at=cars.reduce((m,c)=>(m[c.at]=(m[c.at]||0)+1,m),{});
 assert(at.garage>0&&at.driveway>0&&at.kerb>0,'garages, driveways and kerbs');
 assert(cars.every(c=>c.at!=='lot'||p.buildings[c.building].type==='apartment'||p.buildings[c.building].type==='fourplex'),'at night nobody\'s car is at work');
 const day=S.townParkCars(t,11*3600);assert(day.filter(c=>c.at==='lot').length>cars.filter(c=>c.at==='lot').length,'by day the day shift\'s cars are at work');
 report.cars={perHousehold:+perHH.toFixed(2),at};
});

test('FIRST NIGHT asking for a grown town: the pre-roll finds its first attended call on it, the census holds, the battle runs',()=>{
 S.growTownForget();
 const set=S.firstNightSettings('small');set.town={grown:true};
 S.settings=set;
 try{
  const s=new S(1);s.setAutoplay(true);
  const T=s.town;assert(T&&T.plan&&T.plan.grown,'the night\'s town is grown');
  assert(T.firstAttended,'a first attended call on the grown town');
  const caller=T.firstAttended.from,hh=S.townHousehold(T,caller);
  for(let i=0;i<20*30&&!s.result;i++)s.step(1/30);
  assert(S.townCensus(T).ok,'the census holds');
  report.firstNight={buildings:T.plan.buildings.length,callerHome:hh?S.townAddress(T.plan,T.plan.dwellings[hh.dwelling].building):null,
   words:T.firstAttended.words,men:s.units.filter(u=>u.alive&&!u.zombie).length};
 }finally{S.settings=undefined;}
});

test('Cost: the plan of 25,000 well under a second and a half (a band), each stage reported',()=>{
 S.growTownForget();
 const t0=Date.now();const p=S.growTown({seed:11,population:25000});const ms=Date.now()-t0;
 report.cost={ms,stages:p.grown.stages,buildings:p.buildings.length,dwellings:p.dwellings.length};
 assert(ms<1500,'the plan of 25,000 in '+ms+' ms');
});

/* ---- G1b: the window raised from the plan ---- */
let fnSim=null;
test('G1b FIRST NIGHT on a grown 1 km window: raised under a second, the plan\'s buildings, doors open, storeys, frame walls, cars; households in their own houses',()=>{
 S.growTownForget();
 S.settings=S.firstNightSettings('standard',0,{grown:true});
 try{
  const t0=Date.now();const s=new S(1);s.setAutoplay(true);const setup=Date.now()-t0;
  const D=s.districtSummary,T=s.town,W=T.plan.window,bind=W.bind;
  assert(D&&D.grown&&s.mapStyle==='GROWN','the map is the grown town\'s window');
  assert.equal(s.map.w,1000);assert.equal(W.w,1000);
  assert(D.ms<1000,'raised in '+D.ms+' ms');
  assert(s.buildings.length>300&&s.buildings.every(b=>b.planId!=null||b.kind==null),'the plan\'s buildings ('+s.buildings.length+')');
  let shut=0,doors=0;
  for(const b of s.buildings)for(const d of b.doors||[]){doors++;if(s.blocked(Math.round(d.x),Math.round(d.y),.29))shut++;}
  assert(shut<=doors*.01,shut+' of '+doors+' doors closed to a man on the route grid');
  const two=s.buildings.filter(b=>b.storeys>1);
  assert(two.length>20,'two-storey buildings ('+two.length+')');
  const ids=new Set(two.slice(0,40).map(b=>b.id));
  const high=s.objects.filter(o=>ids.has(o.building)&&(o.z||0)>=2.8).length,slabs=s.objects.filter(o=>ids.has(o.building)&&o.slab).length;
  assert(high>40*8&&slabs>=40,'their upper storeys stand ('+high+' solids above 2.8 m, '+slabs+' floors)');
  const frame=s.objects.filter(o=>o.material==='frame').length,part=s.objects.filter(o=>o.partition).length;
  assert(frame>1000&&part>300,'frame walls ('+frame+') and partitions ('+part+')');
  assert(s.townCars.length>100&&s.townCars.every(c=>c.objects.length&&c.keys&&c.fuel>0&&c.household>=0),'cars with their records ('+s.townCars.length+')');
  assert(s.townCars.filter(c=>c.at==='garage'||c.at==='driveway').length>s.townCars.length*.2,'garages and driveways full at night');
  assert(bind.grown&&bind.seated>200&&bind.unseated<=bind.seated*.05,'households in their own buildings: '+bind.seated+' seated, '+bind.unseated+' not');
  for(const [dw,seat] of Object.entries(bind.dwellings))assert.equal(s.buildings[seat.b].planId,T.plan.dwellings[dw].building,'dwelling '+dw+' in its own building');
  /* the call's place: when it is a house, its household is seated in it (the window is on it) */
  const fa=T.firstAttended,PK=S.townPlaceKinds,callDw=fa&&S.townPlaceKind(fa.place)===PK.dwelling?S.townPlaceId(fa.place):-1;
  const callerSeat=callDw>=0?bind.dwellings[callDw]:null;
  if(callDw>=0&&T.plan.dwellings[callDw].household>=0)assert(callerSeat&&s.buildings[callerSeat.b].planId===T.plan.dwellings[callDw].building,'the calling household in its own house');
  const caller=fa&&fa.from,hh=caller!=null?S.townHousehold(T,caller):null;
  /* a walk across the window by its streets (town-raise.js P.townStreetRoute): every point of it on a road */
  const R=s.townStreetRoute({x:60,y:60},{x:s.map.w-60,y:s.map.h-60});
  assert(R&&R.length>200&&R.every(p=>s.onRoad(p.x,p.y)),'a walk corner to corner by the streets ('+(R?R.length:0)+' points)');
  for(let i=0;i<20*30&&!s.result;i++)s.step(1/30);
  assert(S.townCensus(T).ok,'the census holds');
  fnSim=s;
  report.g1bFirstNight={setupMs:setup,raiseMs:D.ms,stages:D.stages,buildings:D.buildings,solids:D.solids,cars:D.cars,storeys:D.storeys,seated:bind.seated,unseated:bind.unseated,
   caller:hh?S.townAddress(T.plan,T.plan.dwellings[hh.dwelling].building):null,callPlace:callDw>=0?S.townAddress(T.plan,T.plan.dwellings[callDw].building):'not a house',callSeated:!!callerSeat};
 }finally{S.settings=undefined;}
});

test('G1b walls: a rifle round carries through frame far more often than brick; a pistol round through two partitions, not through veneer; the stud the round\'s and the wall\'s',()=>{
 const s=fnSim;assert(s,'the FIRST NIGHT battle above');
 const wall=(m,part)=>s.objects.find(o=>o.material===m&&!!o.partition===part&&o.building!=null&&!o.slab);
 const F=wall('frame',false),B=wall('brick',false),I=wall('frame',true),V=wall('veneer',false);
 assert(F&&B&&I,'frame, brick and partition walls on the map');
 const share=(o,J,walls)=>{let n=0;for(let k=0;k<400;k++){const a=k*.0157,p={vx:CinderDMath.cos(a)*900,vy:CinderDMath.sin(a)*900,owner:k%7};
  let e=J;for(let w=0;w<walls;w++)e-=s.materialResistance(o,p,{axis:'x'});if(e>0)n++;}return n/400;};
 const rifle=1700,pistol=500;   // J: 5.56 and 9 mm near the muzzle (EST)
 const fr=share(F,rifle,1),br=share(B,rifle,1);
 assert(fr>.8&&br<.05,'a rifle round through frame '+fr+', through brick '+br);
 const pp=share(I,pistol,2);assert(pp>.6,'a pistol round through two partitions '+pp);
 if(V){const pv=share(V,pistol,1);assert(pv<.05,'a pistol round through brick veneer '+pv);}
 const p={vx:500,vy:300,owner:3};assert.equal(s.materialResistance(F,p,{axis:'x'}),s.materialResistance(F,{vx:500,vy:300,owner:3},{axis:'x'}),'the same round and wall, the same stud');
 report.g1bWalls={rifleFrame:fr,rifleBrick:br,pistolTwoPartitions:pp};
});

test('G1b ledger in the battle: a room\'s search finds its containers in a time by their kind; a take comes out of the ledger; calibres',()=>{
 const s=fnSim;assert(s,'the FIRST NIGHT battle above');
 const T=s.town;
 assert.equal(S.ledgerCalibre({caliber:'9×19 mm'}),'9mm');assert.equal(S.ledgerCalibre({caliber:'5.56×45 mm'}),'.223');
 assert.equal(S.ledgerCalibre({caliber:'7.62×51 mm'}),'.308');assert.equal(S.ledgerCalibre({caliber:'12 gauge 00 buckshot'}),'12ga');
 assert.equal(S.ledgerCalibre({caliber:'7.62×39 mm'}),null);
 let tried=0,found=0,took=0;
 const man=s.units.find(u=>u.alive&&u.civilian)||{id:-1};
 for(const b of s.buildings){
  if(b.use!=='home'||!b.rooms)continue;
  const C=S.ledgerContainers(T,b.planId);if(!C||!C.length)continue;
  for(const r of b.rooms){
   const R=s.ledgerSearch(man,{b,room:r});if(!R)continue;tried++;
   if(!R.containers.length)continue;found++;
   assert(R.seconds>=5&&R.seconds<R.containers.length*400,'a search of '+R.containers.length+' containers in '+R.seconds.toFixed(0)+' s');
   const c=R.containers.find(x=>!x.locked&&Object.values(x.amounts).some(v=>v>=1));
   if(c&&took<5){const cat=Object.keys(c.amounts).find(k=>c.amounts[k]>=1),had=c.amounts[cat];const got=s.ledgerTake(man,c,cat,1);
    if(got){took++;assert.equal(c.amounts[cat],had-got,'taken out of the container');}}
  }
  if(found>=20&&took>=3)break;
 }
 assert(tried>20&&found>10&&took>=1,'searched '+tried+' rooms, found containers in '+found+', took from '+took);
 report.g1bLedger={tried,found,took,searches:S.townLive.stats.searches};
});

test('G1b army windows: the relay on a cell site, the demolition at the works by the railway',()=>{
 for(const [key,kind] of [['hold','cellsite'],['demolish',null]]){
  const M=S.outbreakModel.missions[key];
  S.settings={mode:'skirmish',scenario:'outbreak',outbreak:{mission:key,men:M.men[2]},squads:3,mapSize:M.map,timeOfDay:M.tod,weather:'CLEAR',armour:'none',transport:'none',
   fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',districtStyle:'GROWN',compactLayout:'',landingPrep:{},factions:['coalition','baseline'],town:{grown:true,size:'small'}};
  try{
   const s=new S(2);const TW=s._townWindow;
   assert(TW&&TW.key===key&&s.mapStyle==='GROWN','a grown window for '+key);
   assert(TW.obj.x>0&&TW.obj.x<s.map.w&&TW.obj.y>0&&TW.obj.y<s.map.h,'its object on the map');
   if(kind)assert.equal(TW.obj.kind,kind);
   else assert(['factory','warehouse','depot'].includes(TW.obj.kind)&&TW.obj.b!=null,'the works raised ('+TW.obj.kind+')');
   (report.g1bArmy||(report.g1bArmy={}))[key]={obj:TW.obj.kind,buildings:s.buildings.length,raiseMs:s.districtSummary.ms};
  }finally{S.settings=undefined;}
 }
});

(async()=>{
 const t0=Date.now();
 for(const [name,f] of tests){await f();console.log('PASS '+name);n++;}
 console.log(JSON.stringify(report));
 console.log(n+' grown-town checks passed in '+((Date.now()-t0)/1000).toFixed(0)+' s');
})().catch(e=>{console.error(e);process.exit(1);});
