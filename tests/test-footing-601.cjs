/* Footing 6.0.1 — structures stand on their footings, and what is drawn is what the battle has.

   Shape and direction, not golden numbers, on a bluffs landing, a cove landing, a town and hedged country:
   - drawn = simulated: every standing structure's drawing (box-geom.js, the parts gl-world.js draws) is the battle's
     box, or lies inside it, to a tenth of a millimetre; the cut-down walls too;
   - no daylight: no footing stands above the ground under it anywhere (read every 10 cm), where 6.0's boxes had
     daylight under a large share of the coasts' structures; and no sampled line passes under a structure;
   - the steps: every panel of a stepped run is level within the tolerance where a panel can be, and the panels of a
     run are the run: its length, its strength and what it was;
   - the seal: every structure is seated when setup ends, and what is made later is seated as it is made; the only
     reader of boxes before the seal is the one that is meant to be;
   - the sight workers answer every line as the battle does with the seat model on (two workers, every line checked);
   - with S.seatModel.on false nothing is seated, nothing is stepped and every box is 6.0's to the bit. That the battles
     are 6.0's to the bit is proved by the house digests: SWITCHES_OFF=seatModel proofall.cjs against 6.0.

   About fifteen seconds. node tests/test-footing-601.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
const S=CinderSim.Simulation,M=S.seatModel,BG=require(base+'box-geom.js');
const tac={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:0,factions:['coalition','federation'],
 armour:'none',transport:'none',fireSupport:'mortars',environment:'barren',squads:6,mapSize:240,mode:'skirmish'};
const MAPS={
 bluffs:{...tac,scenario:'landing',compactLayout:'beach',coast:'bluffs',landingScale:'company',landingPrep:{recon:true}},
 cove:{...tac,scenario:'landing',compactLayout:'beach',coast:'cove',landingScale:'company',landingPrep:{recon:true}},
 town:{...tac,scenario:'none',districtStyle:'SHATTERED VILLAGE'},
 country:{...tac,scenario:'none',districtStyle:'HEDGEROWS',mapSize:360}
};
function make(name,seed,on){
 const was=M.on;M.on=on;
 try{S.settings=JSON.parse(JSON.stringify(MAPS[name]));return new S(seed);}finally{M.on=was;}
}
const treeish=o=>BG.notBox(o);
const standing=s=>s.objects.filter(o=>o.hp>0&&!treeish(o)&&!o.vehicle);
function lattice(x0,y0,x1,y1,step,fn){
 const nx=Math.max(1,Math.ceil((x1-x0)/step)),ny=Math.max(1,Math.ceil((y1-y0)/step));
 for(let j=0;j<=ny;j++){const y=y0+(y1-y0)*j/ny;for(let i=0;i<=nx;i++)fn(x0+(x1-x0)*i/nx,y);}
}
const pc=(a,b)=>(100*a/Math.max(1,b)).toFixed(1)+'%';
let n=0;const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const built={};
function sims(name){return built[name]||(built[name]={on:make(name,1,true),off:make(name,1,false)});}

test('Drawn = simulated: every standing structure is drawn as the battle\'s box, or inside it, cut-down walls included',()=>{
 const EPS=1e-4,covered=new Map(),empty=[];let boxes=0,shapes=0,parts=0,none=0;
 for(const name of Object.keys(MAPS)){
  const s=sims(name).on;
  for(const o of standing(s)){
   /* A piece made with no height (6.0's coast generators make a few: a casemate's lintel 0.4 m below its own base) is
      an empty box to the battle, and is drawn as nothing. */
   if(!(o.h>0)){none++;assert.equal(BG.parts(o,s.seatBox(o)).parts.length,0,'a box with no height is drawn');continue;}
   const b=s.worldBox(o),d=s.seatBox(o);
   for(const k of ['x','y','z','w','d','h'])assert(Math.abs(b[k]-d[k])<=EPS,name+': the drawing\'s box for '+(o.fixture||o.material)+' '+o.id+' differs in '+k);
   for(const cutH of [undefined,1.2]){
    /* gl-world.js cuts what is tall or reaches above the cut, and leaves out what is wholly above it */
    if(cutH&&(!(o.h>2||o.building!=null&&(o.z||0)+o.h>cutH)||(o.z||0)>=cutH))continue;
    const g=BG.parts(o,d,cutH),top=g.top;
    assert(g.parts.length>0,name+': '+(o.fixture||o.material)+' '+o.id+' draws nothing');
    let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
    for(const p of g.parts){parts++;
     const [a,c]=BG.extent(p);
     assert(a[0]>=b.x-b.w/2-EPS&&c[0]<=b.x+b.w/2+EPS&&a[1]>=b.y-b.d/2-EPS&&c[1]<=b.y+b.d/2+EPS&&a[2]>=b.z-EPS&&c[2]<=top+EPS,
      name+': a '+p.t+' ('+p.paint+') of '+(o.fixture||o.material)+' '+o.id+' is drawn outside its box');
     if(p.body)for(let k=0;k<3;k++){if(a[k]<lo[k])lo[k]=a[k];if(c[k]>hi[k])hi[k]=c[k];}
    }
    if(g.kind==='box'){
     const want=[[b.x-b.w/2,b.y-b.d/2,b.z],[b.x+b.w/2,b.y+b.d/2,top]];
     for(let k=0;k<3;k++)assert(Math.abs(lo[k]-want[0][k])<=EPS&&Math.abs(hi[k]-want[1][k])<=EPS,name+': '+(o.fixture||o.material)+' '+o.id+' is not drawn as its box (axis '+k+')');
     if(!cutH)boxes++;
    }else if(!cutH){shapes++;
     /* the share of the box's side the shape leaves empty: a tent's air above the eaves, a hedgehog's between its bars */
     const kind=o.fixture||o.material;
     const share=o.material==='canvas'?(()=>{const e=Math.min(.55,(top-(top-o.h))*.5);return (o.h-e)/2/(b.h);})():1-(3*.2*Math.max(b.w,b.d))/(b.h*Math.max(b.w,b.d));
     empty.push([kind,share]);}
    if(!cutH){const k=(o.fixture||'-')+'/'+o.material;covered.set(k,(covered.get(k)||0)+1);}
   }
   /* courses level: every masonry face's v depends on its height alone */
   for(const p of BG.parts(o,d).parts)if(p.t==='box'&&p.course)for(const f of BG.faces(p.x0,p.y0,p.z0,p.x1,p.y1,p.z1,p.u0x,p.u0y,p.zBase,p.noTop))
    for(const q of f.p)if(!f.top)assert(Math.abs(q[4]-(q[2]-p.zBase))<1e-9,'a course is not level');
  }
 }
 const byKind={};for(const [k,v] of empty)(byKind[k]??=[]).push(v);
 console.log('  '+boxes+' structures drawn as their boxes and '+shapes+' as shapes inside them ('+parts+' parts), kinds: '+[...covered].map(([k,v])=>k+' '+v).join(', ')+(none?'; '+none+' pieces with no height, drawn as nothing':''));
 console.log('  shapes, share of the box\'s side left empty (about): '+Object.entries(byKind).map(([k,v])=>k+' '+(100*v.reduce((a,b)=>a+b,0)/v.length).toFixed(0)+'%').join(', '));
 assert(boxes>2000,'too few structures were checked: '+boxes);
});

test('No daylight: no footing stands above the ground under it, where 6.0\'s boxes left daylight under much of the coasts',()=>{
 for(const name of Object.keys(MAPS)){
  const {on,off}=sims(name);
  let n1=0,worst=-Infinity,nOff=0,gapsOff=0;
  for(const o of standing(on)){
   if(o._sc!==1)continue;n1++;
   const b=on.worldBox(o),zc=on.heightAt(o.x,o.y),inHole=on.groundBeforeCuts(o.x,o.y)-zc>M.rules.inHole;
   lattice(b.x-b.w/2,b.y-b.d/2,b.x+b.w/2,b.y+b.d/2,.1,(x,y)=>{const g=inHole?on.heightAt(x,y):on.groundBeforeCuts(x,y),gap=b.z-g;if(gap>worst)worst=gap;});
  }
  for(const o of standing(off)){if((o.z||0)!==0)continue;nOff++;const b=off.worldBox(o);let gap=0;
   lattice(b.x-b.w/2,b.y-b.d/2,b.x+b.w/2,b.y+b.d/2,.1,(x,y)=>{const g=b.z-off.heightAt(x,y);if(g>gap)gap=g;});if(gap>.05)gapsOff++;}
  console.log('  '+name.padEnd(8)+' 6.0: '+pc(gapsOff,nOff)+' of '+nOff+' standing structures with more than 5 cm of daylight under them; footed: '+n1+', the most any stands above its ground '+(worst*100).toFixed(1)+' cm');
  assert(worst<=.01,name+': a footing stands '+worst.toFixed(3)+' m above its ground');
  if(name==='bluffs'||name==='cove')assert(gapsOff/nOff>.2,name+': 6.0 had daylight under only '+pc(gapsOff,nOff)+' (the direction is not shown)');
 }
});

test('No line passes under a structure: on the bluffs, 6.0 let men see and shoot under walls; footed, none',()=>{
 const {on,off}=sims('bluffs');
 const under=(s)=>{
  let r=12345;const rnd=()=>{r=(Math.imul(r,1103515245)+12345)>>>0;return r/4294967296;};
  let lines=0,passes=0;
  for(let k=0;k<3000;k++){
   const ax=4+rnd()*(s.map.w-8),ay=4+rnd()*(s.map.h-8),ang=rnd()*Math.PI*2,dd=5+rnd()*75,bx=ax+Math.cos(ang)*dd,by=ay+Math.sin(ang)*dd;
   if(bx<2||by<2||bx>s.map.w-2||by>s.map.h-2)continue;
   const a={x:ax,y:ay,z:s.heightAt(ax,ay)+1.5},b={x:bx,y:by,z:s.heightAt(bx,by)+1.5};
   lines++;let hit=false;
   /* what stands on the ground (a lintel over a door is meant to be passed under); the ground a footed box is read
      against is the ground it was footed on (before digging: a sandbag wall bridges the edge of its pit) */
   for(const o of s.collisionCandidates(a,b)){if(o.hp<=0||o.vehicle||treeish(o)||(o.z||0)!==0)continue;const w=s.worldBox(o);
    const undug=o._sc===1&&!(s.groundBeforeCuts(o.x,o.y)-s.heightAt(o.x,o.y)>M.rules.inHole),ground=(x,y)=>undug?s.groundBeforeCuts(x,y):s.heightAt(x,y);
    const len=Math.hypot(b.x-a.x,b.y-a.y),m=Math.ceil(len/.25);
    for(let i=0;i<=m&&!hit;i++){const t=i/m,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;
     if(Math.abs(x-w.x)>w.w/2||Math.abs(y-w.y)>w.d/2)continue;
     const z=a.z+(b.z-a.z)*t;if(z<w.z&&z>ground(x,y)+.02)hit=true;}
    if(hit)break;}
   if(hit)passes++;
  }
  return [passes,lines];
 };
 const [p0,l0]=under(off),[p1,l1]=under(on);
 console.log('  lines that pass under a structure on the bluffs: 6.0 '+pc(p0,l0)+' of '+l0+', footed '+pc(p1,l1));
 assert.equal(p1,0,'a line passes under a footed structure');
 assert(p0>0,'6.0 let no line under a wall here: the direction is not shown');
});

test('Stepped runs: level panels where a panel can be level, and the panels are the run (length, strength, what it was)',()=>{
 let runs=0,panels=0,steep=0,over=0;
 for(const name of Object.keys(MAPS)){
  const {on,off}=sims(name);
  const byRun=new Map();for(const o of on.objects)if(o.panelOf!==undefined)(byRun.get(o.panelOf)||byRun.set(o.panelOf,[]).get(o.panelOf)).push(o);
  for(const [id,ps] of byRun){runs++;
   const was=off.objects[id],along=was.w>=was.d,L=along?was.w:was.d;
   assert(ps.includes(on.objects[id]),name+': run '+id+' lost its own object');
   const len=ps.reduce((a,p)=>a+(along?p.w:p.d),0),hp=ps.reduce((a,p)=>a+p.hp,0);
   assert(Math.abs(len-L)<1e-6,name+': run '+id+' was '+L+' m and its panels are '+len);
   assert(Math.abs(hp-was.hp)<1e-6*Math.max(1,was.hp),name+': run '+id+' had '+was.hp+' hit points and its panels '+hp);
   for(const p of ps){panels++;
    for(const k of ['material','fixture','team','climb','crush','h','z','building'])assert.equal(p[k],was[k],name+': a panel of run '+id+' changed its '+k);
    assert.equal(along?p.d:p.w,along?was.d:was.w,'a panel changed thickness');
    /* the fall of its footing line (the lowest ground across it, read every 25 cm along it), as the seal reads it */
    const pl=along?p.w:p.d,a0=(along?p.x:p.y)-pl/2,step=L/Math.max(1,Math.ceil(L/M.rules.sample)),m=Math.max(1,Math.round(pl/step));let lo=Infinity,hi=-Infinity;
    for(let i=0;i<=m;i++){const c=a0+pl*i/m;let l=Infinity;for(let k=-1;k<=1;k++){const g=on.groundBeforeCuts(along?c:p.x+k*p.w/2,along?p.y+k*p.d/2:c);if(g<l)l=g;}if(l<lo)lo=l;if(l>hi)hi=l;}
    /* out of level only where it could not be split into two panels of the shortest length (on the seal's 25 cm
       readings): the ground along it falls faster than any panel can follow */
    if(hi-lo>M.rules.stepTol+1e-9){if(pl<2*M.rules.panelMin+2*step-1e-9)steep++;else over++;}
    assert(pl>=M.rules.panelMin-1e-9&&pl<=M.rules.panelMax+M.rules.panelMin+1e-9,name+': a panel '+pl.toFixed(2)+' m long');
   }
  }
 }
 console.log('  '+runs+' runs stepped into '+panels+' panels; '+steep+' ('+pc(steep,panels)+') too short to split, on ground falling too fast for any panel to be level, '+over+' longer ones out of level');
 assert(runs>100,'too few runs were stepped: '+runs);
 assert.equal(over,0,'a panel longer than it need be is out of level');
});

test('The seal: every structure seated when setup ends, works made later seated as they are made; the boxes read before it are the ones meant to be',()=>{
 const s=sims('bluffs').on;
 for(const o of s.objects){if(o.vehicle)continue;assert(o._sc===1||o._sc===2,'object '+o.id+' was not seated');assert(S.worldBoxKept(o),'object '+o.id+' has no kept box');}
 assert(s._sealed===true&&s._seal&&s._seal.ms>=0,'the battle was not sealed');
 /* a sandbag wall an engineer builds now, on the slope */
 const n0=s.objects.length,o=s.object(s.map.w*.7,s.map.h*.5,3,.7,1,'sand',220);
 assert.equal(o._sc,1,'an object made after the seal was not seated');
 assert(o._wb&&S.worldBoxKept(o)&&o._wb.z<=s.groundBeforeCuts(o.x,o.y)-M.rules.footing+1e-9,'its box is not footed');
 /* moved: seated afresh on its next box */
 o.x+=3;s.rebuildSpatial();const b=s.worldBox(o);assert.equal(b.x,o.x);assert(b.z<=s.groundBeforeCuts(o.x,o.y),'moved and not seated afresh');
 s.objects.length=n0;s.rebuildSpatial();
 /* who reads boxes before the seal, over the standard battles */
 const CASES={battle240:{mode:'battle',mapSize:240,environment:'winter'},
  night240:{...tac,timeOfDay:'night',environment:'urban',mapSize:240,armour:'auto',transport:'seeded'},
  trench:{...tac,mode:'trench'},survival:{mode:'survival',mapSize:180,environment:'winter'},house:{squads:3,mapSize:120,mode:'survival',scenario:'house'},
  sk360:{...tac,environment:'woodland',mapSize:360,squads:12,armour:'auto',transport:'seeded',fireSupport:'combined'},
  landing:{...MAPS.bluffs,landingPrep:{}},'landing-bn':{...MAPS.bluffs,squads:8,landingScale:'battalion',coast:'wall',landingDoctrine:'neptune',landingDefence:'period',landingWeight:'followon'}};
 const was=M.guard;M.guard='log';M.early=null;
 try{for(const [name,set] of Object.entries(CASES)){S.settings=JSON.parse(JSON.stringify(set));new S(3);}}finally{M.guard=was;}
 const early=M.early?[...M.early.keys()]:[];M.early=null;
 console.log('  read before the seal: '+(early.join(', ')||'nothing'));
 for(const who of early)assert(/^ai-section\.js viewAlong$/.test(who),'a box was read before the seal by '+who+' (seat.js: what is read then is unstepped and not kept)');
});

/* Pristan 7.10, the look (box-geom.js): what is drawn of a thing as what it is (a car, a fuel tank, an aircraft's parts, a
   gondola, a bunk) is still inside the battle's box; and what a building has besides its walls (BG.building: roof, roof
   plant, balconies, canopies, cornice, pipes, signs; BG.dress: frames, sill lips, fascias) stands no more than 15 cm
   proud of its walls below 2.4 m over the ground (anything above), inside its budgets (3.12): 3,000 vertices a building
   (12,000 a panel block), three items of roof plant on a house or a shed and thirty on flats and offices, about 120
   vertices an opening's frames. On the airfield (Three trades, jolly 11) and a street of the kit's (build-kit.js), or of
   the generator's where the kit is not loaded. */
const vtx=p=>p.t==='box'?(p.noTop?24:30)+(p.bottom?6:0):p.t==='quad'?6:p.t==='tri'?3:0;
let airfield=null,street=null;
function airfieldSim(){return airfield||(S.settings=S.tradesSettings({mission:'jolly',seed:11}),airfield=new S(11));}
function kitStreet(){
 if(street)return street;
 S.settings=JSON.parse(JSON.stringify(MAPS.town));const s=new S(5),K=S.buildKit,made=[];let how='kit';
 const specs=[{x0:20,y0:20,x1:80,y1:32,kind:'flats',storeys:5,front:'s'},{x0:20,y0:44,x1:34,y1:56,kind:'merchant',storeys:2,front:'s'},
  {x0:40,y0:44,x1:50,y1:52,kind:'izba',storeys:1,front:'s'},{x0:56,y0:44,x1:76,y1:58,kind:'warehouse',storeys:1,front:'n'},
  {x0:20,y0:66,x1:32,y1:74,kind:'shed',storeys:1,front:'w'},{x0:40,y0:66,x1:60,y1:80,kind:'church',storeys:1,front:'w'}];
 for(const sp of specs){
  let b=null;
  try{if(K&&K.raise)b=K.raise(s,Object.assign({seed:7,plan:'auto'},sp));}catch(e){b=null;}
  if(!b){how='generator';const rnd=(()=>{let r=9;return()=>(r=(Math.imul(r,1103515245)+12345)>>>0)/4294967296;})();
   const spec={x0:sp.x0,y0:sp.y0,x1:sp.x1,y1:sp.y1,kind:sp.kind==='flats'?'apartment':sp.kind==='merchant'?'house':sp.kind==='izba'?'house':sp.kind,rnd,material:'brick'};
   b=s.raiseBuilding(spec,S.districtPlanBuilding(spec));b.look={finish:sp.kind==='izba'?'log':'render',storeys:sp.storeys,roof:{kind:sp.kind==='flats'?'flat':'gable'}};}
  made.push(b);
 }
 return street={sim:s,made,how};
}
function lookCheck(s,bs,name){
 const byB=new Map();for(const o of s.objects)if(o.building!=null)(byB.get(o.building)||byB.set(o.building,[]).get(o.building)).push(o);
 let worst=0,buildings=0,maxV=0,maxV12=0,openings=0,openV=0,maxOpen=0;const plant={};
 for(const b of bs){
  const pieces=byB.get(b.id)||[],L=BG.lookOf(b,BG.buildingInfo(b,pieces,o=>s.seatBox(o)),s.operationSeed);if(!L)continue;buildings++;
  const a=s.objects[L.anchor],g=BG.building(b,a?s.seatBox(a):null,L);
  const X0=L.x0-L.t/2-.01,Y0=L.y0-L.t/2-.01,X1=L.x0+L.w+L.t/2+.01,Y1=L.y0+L.d+L.t/2+.01;
  const proud=p=>{let w=0;const pts=p.t==='box'?[[p.x0,p.y0,p.z0],[p.x1,p.y1,p.z0],[p.x0,p.y1,p.z0],[p.x1,p.y0,p.z0]]:p.p;
   for(const q of pts){if(q[2]-L.zBase>=2.4-1e-9)continue;w=Math.max(w,X0-q[0],q[0]-X1,Y0-q[1],q[1]-Y1);}return w;};
  let v=0;const items=new Set();
  for(const p of g.parts){v+=vtx(p);worst=Math.max(worst,proud(p));if(p.item)items.add(p.item);}
  for(const o of pieces){const d=BG.dress(o,s.seatBox(o),b,L);if(!d.parts.length)continue;let dv=0;for(const p of d.parts){dv+=vtx(p);worst=Math.max(worst,proud(p));}
   v+=dv;openings++;openV+=dv;maxOpen=Math.max(maxOpen,dv);}
  const panel=L.finish==='panel'||b.kind==='flats'||b.kind==='apartment';
  if(panel)maxV12=Math.max(maxV12,v);else maxV=Math.max(maxV,v);
  const cl=L.roof.clutter;(plant[cl]||(plant[cl]=[])).push(items.size);
  assert(v<=(panel?12000:3000),name+': building '+b.id+' ('+b.kind+') draws '+v+' vertices of its own');
  if(cl==='house'||cl==='church'||cl==='market'||b.kind==='shed'||b.kind==='house')assert(items.size<=3,name+': building '+b.id+' has '+items.size+' items on its roof');
  else assert(items.size<=30,name+': building '+b.id+' has '+items.size+' items on its roof');
 }
 assert(worst<=.15+1e-9,name+': something stands '+worst.toFixed(3)+' m proud of the walls below 2.4 m');
 assert(openings===0||openV/openings<=130&&maxOpen<=170,name+': the frames take '+(openV/Math.max(1,openings)).toFixed(0)+' vertices a piece on average, '+maxOpen+' at most');
 console.log('  '+name+': '+buildings+' buildings; the most of their own '+maxV+' vertices ('+maxV12+' a panel block); frames '+(openV/Math.max(1,openings)).toFixed(0)+' vertices a piece ('+openings+' pieces, '+maxOpen+' at most); roof plant '+Object.entries(plant).map(([k,v])=>k+' '+Math.max(...v)).join(', ')+'; proud below 2.4 m '+(worst*100).toFixed(1)+' cm at most');
 return buildings;
}
test('The look\'s shapes are drawn inside the battle\'s boxes, cut-down walls included (Pristan 7.10)',()=>{
 const EPS=1e-4,kinds=new Map();let n=0;
 const all=[...Object.keys(MAPS).map(k=>[k,sims(k).on]),['airfield',airfieldSim()],['street',kitStreet().sim]];
 for(const [name,s] of all)for(const o of standing(s)){
  if(!(o.h>0))continue;const b=s.worldBox(o),d=s.seatBox(o);
  for(const cutH of [undefined,1.2]){
   if(cutH&&(!(o.h>2||o.building!=null&&(o.z||0)+o.h>cutH)||(o.z||0)>=cutH))continue;
   const g=BG.parts(o,d,cutH,{look:true}),top=g.top;
   assert(g.parts.length>0,name+': '+(o.fixture||o.furniture||o.material)+' '+o.id+' draws nothing with the look');
   if(g.kind==='shape'&&!cutH){n++;const k=BG.shapeOf(o)+(o.furniture?':'+o.furniture:o.part?':'+o.part:'');kinds.set(k,(kinds.get(k)||0)+1);}
   for(const p of g.parts){const [a,c]=BG.extent(p);
    assert(a[0]>=b.x-b.w/2-EPS&&c[0]<=b.x+b.w/2+EPS&&a[1]>=b.y-b.d/2-EPS&&c[1]<=b.y+b.d/2+EPS&&a[2]>=b.z-EPS&&c[2]<=top+EPS,
     name+': a '+p.t+' of '+(BG.shapeOf(o)||o.material)+' '+o.id+' is drawn outside its box with the look');}
  }
 }
 console.log('  '+n+' things drawn as what they are: '+[...kinds].sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+v).join(', '));
 assert(n>200&&kinds.has('fuel tank')&&[...kinds.keys()].some(k=>k.startsWith('aircraft'))&&kinds.has('car')&&[...kinds.keys()].some(k=>k.startsWith('furniture')),'too few shapes were drawn: '+n);
});
test('A building\'s own parts keep 15 cm of its walls below 2.4 m, and their budgets, on the airfield and a kit-built street (Pristan 7.10)',()=>{
 const a=airfieldSim(),st=kitStreet();
 assert(lookCheck(a,a.buildings,'the airfield')>=25,'the airfield\'s buildings have no look');
 assert(lookCheck(st.sim,st.made,'a street of the '+st.how+'\'s')===st.made.length,'a building of the street has no look');
 /* a raised slab (an upper floor, a flat roof) is kept out of the light's occluders; a slab on the ground is not */
 assert(BG.raisedSlab({slab:true,z:2.8})&&BG.raisedSlab({roofSlab:true,z:0})&&!BG.raisedSlab({slab:true,z:0})&&!BG.raisedSlab({material:'brick'}),'the raised slab predicate');
});

test('Switched off, nothing is seated or stepped and every box is 6.0\'s to the bit',()=>{
 for(const name of ['bluffs','country']){
  const s=sims(name).off;
  s.setAutoplay(true);for(let i=0;i<150&&!s.result;i++)s.step(1/30);
  assert.equal(s._sealed,undefined,'the seal ran');assert.equal(s._seatOpen,undefined,'the seal wrapper wrote to the battle');
  for(const o of s.objects){
   assert.equal(o._sc,undefined,'object '+o.id+' was seated');assert.equal(o.panelOf,undefined,'object '+o.id+' is a panel');
   const b=s.worldBox(o);
   assert(Object.is(b.z,(o.z||0)+s.heightAt(o.x,o.y))&&Object.is(b.h,o.h)&&Object.is(b.w,o.w)&&Object.is(b.d,o.d),'object '+o.id+' has a box other than 6.0\'s');
  }
 }
});

test('The sight workers answer every line as the battle does, seat model on (bluffs and cove, two workers, every line checked)',()=>{
 const {execFileSync}=require('node:child_process');
 const out=execFileSync(process.execPath,[__filename,'--workers'],{env:{...process.env,CINDERLINE_SIGHT_WORKERS:'2',CINDERLINE_SIGHT_CHECKS:'all'},encoding:'utf8',timeout:240000});
 const r=JSON.parse(out.trim().split('\n').pop());
 console.log('  '+r.map(x=>x.name+': '+x.checked+' lines checked, '+x.mismatches+' answered otherwise, same battle '+x.same).join('; '));
 for(const x of r){assert.equal(x.mismatches,0,x.name+': a worker answered a line otherwise');assert(x.same,x.name+': the battle with workers is not the battle without');assert(x.checked>1000,x.name+': too few lines were checked');}
});

async function workers(){
 if(process.env.FOOTING_OFF)M.on=false;
 const POOL=S.sightWorkerPool,P=S.prototype,out=[];
 const digest=s=>{const h=crypto.createHash('sha1');for(const u of s.units)h.update([u.id,u.x,u.y,u.hp,u.alive,u.posture].join(';'));for(const o of s.objects)h.update(String(o.hp));return h.digest('hex');};
 const run=(s,steps)=>{for(let i=0;i<steps&&!s.result;i++)s.step(1/30);};
 /* every line the battle checks against the workers' answers */
 let lines=0;const wait=P.waitSightBatch;P.waitSightBatch=function(batch){if(batch&&batch.check&&batch.pending)lines+=batch.pending.n;return wait.apply(this,arguments);};
 const t0=Date.now();
 for(const name of ['bluffs','cove']){
  POOL.broken=true;S.settings=JSON.parse(JSON.stringify(MAPS[name]));const a=new S(2);a.setAutoplay(true);run(a,600);
  POOL.broken=false;POOL.mismatches=0;lines=0;S.settings=JSON.parse(JSON.stringify(MAPS[name]));const b=new S(2);b.setAutoplay(true);
  run(b,15);while(POOL.size&&POOL.ready<POOL.size&&Date.now()-t0<60000)await new Promise(r=>setTimeout(r,50));
  run(b,585);
  out.push({name,mismatches:POOL.mismatches,same:digest(a)===digest(b),checked:lines,workers:POOL.size,ready:POOL.ready});
 }
 console.log(JSON.stringify(out));
 process.exit(0);
}

if(process.argv[2]==='--workers')workers();
else (async()=>{
 const t0=Date.now();
 for(const [name,f] of tests){await f();console.log('PASS '+name);n++;}
 console.log(n+' Footing 6.0.1 checks passed in '+((Date.now()-t0)/1000).toFixed(0)+' s');
})().catch(e=>{console.error(e);process.exit(1);});
