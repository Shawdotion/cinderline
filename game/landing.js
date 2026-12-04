/* GENERATED from src/landing.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Landfall 3.2 — the beach, the sea, and getting ashore across one.

   THE BEACH. A strip of coast two hundred and forty metres long: the sea on the west, too deep to stand in
   a few metres out, shelving to the water's edge, which wanders; forty-odd metres of open sand with two
   rows of steel hedgehogs and a row of stakes across it, a belt of wire, and mines in front of a concrete
   sea wall — the only cover on the beach; dunes behind it with grass on them, three concrete pillboxes
   with their slits facing the sea and sandbagged positions between them; a draw where the one road goes
   inland between two rises; a casemate on the north headland with a coastal gun in it; a village at the
   top of the road, its church tower over everything, and a causeway out of the north-east corner that is
   the way their reserve comes. Authored wall by wall, as the small maps are (compact-maps.js).

   THE SEA is ground, lowered: the bottom shelves out from the water's edge, so a man in it stands on the
   bottom with the water round him — waist-deep a dozen metres out — and wades, slowly, upright; past the
   deep line nobody can stand at all. Everything that asks how high the ground is gets the sea bottom
   (sight lines, trajectories, who is down in the water and who is above it); soft sand is slow going and
   a man who lies in it gets grit in his rifle (malfunctions.js).

   A LANDING. The company comes in from the sea in landing craft, a section to a craft, in waves: the
   craft run in, ground in the shallows a few metres short of the sand, the ramp comes down and the men
   come off it one after another into the water and wade ashore — which is the moment the whole beach has
   been waiting for. A craft is steel and stops rifle fire; a shell that lands on it sinks it, and the men
   still aboard come out of it hurt, into the sea. Empty, it backs off and goes for the next load. The
   defenders hold the pillboxes, the positions and the village; the coastal gun in the casemate fires on the
   water's edge as long as it and its crew are there; and their reserve comes down the causeway after a few
   minutes unless it has been cut. It is won when the draw and one other of the three objectives are ours
   with nobody contesting them; it is lost when the company can no longer go on.

   What the preparation did (the night operations, beach-ops.js) changes the landing: a reconnaissance puts
   their positions on our map before the start; a lane cleared by night is a gap in the obstacles, the wire
   and the mines opposite the draw; the gun raided is a gun that does not fire; the causeway blown is a
   reserve that does not come. Nothing here is scripted beyond what the orders say: once ashore, both
   sides are the ordinary AI. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const L=S.compactLayouts;
if(!L)return;
const baseSetup=P.setup,baseHeight=P.heightAt,baseGround=P.groundHit,baseBlocked=P.blocked,baseStep=P.step,
 baseThink=P.thinkUnit,baseResolve=P.resolveObjectives,baseSections=P.companySections,baseConvoys=P.updateConvoys,
 baseBreak=P.checkBreakOff,baseCulm=P.checkCulmination;

const BEACH     ={
 w:240,h:160,
 deep:8,                      // x below which a man cannot stand
 wall:84,                     // the sea wall
 fall:.058,maxDepth:1.08,     // how the bottom shelves (m per m out) and how deep a man can wade
 craft:{speed:4.6,length:10.8,beam:3.3,stop:3.4,ramp:2.2,out:[.95,1.55],hp:560,back:3.2,from:-34},
 /* When each wave runs in (s), and how many craft in it. */
 /* The first wave is the heaviest: a beach is not taken by twelve men waiting a minute for the next twelve. */
 waves:[{at:3,craft:3},{at:50,craft:3},{at:100,craft:4}],
 gun:{every:[15,24],scale:2.3,tof:[3.2,4.8],spread:13},
 reserve:{at:[340,430],sections:2,men:5,
  /* On a longer beach there is more of it, and the rest is further back: a section to each sector past the first,
     and whatever of the garrison is not in the line, coming down each sector's road from inland a minute or two
     after the sections over the causeway are due. */
  inland:[60,150]},
 limit:1500,hold:60,
 /* The commander's decisions on the day: the next wave is held back while more than half the men who have
    gone onto the beach are down — but only once a good part of the company has gone in (a first wave was
    expected to be cut up, and one bad first wave is not the landing failing).

    There is no calling it off (Hunters 4.2). An opposed landing, once men are ashore, is not something a
    commander can stop: the men on the sand cannot be taken back off it under the fire that is stopping
    them, and the ones still at sea are the only help they will get. What he can decide is where and when
    the next wave goes in, not whether. A wave held back goes in after `holdFor` seconds anyway, to the
    stretch of the beach where the men are getting off the sand rather than the one where they are lying
    on it (Omaha's later waves were steered to the sectors that had opened, not turned round). It is over
    when it is won, when there is nobody left on his feet ashore and nobody left to send, or when the day
    ends. */
 holdBack:.5,holdFor:80,
 committed:.4,
 /* The garrison: a section to each stretch of the dunes and one in the village for a company of six or
    more; fewer against less. A campaign says how many it is (the weeks it had to dig in, what it was
    warned of). */
 garrison:(blue     )=>blue>=10?5:blue>=8?4:blue>=5?3:2,
 /* A company's sections, as the force size gives them. */
 company:()=>Math.max(3,Math.min(12,(S.settings||{}).squads||6)),
 /* On a longer beach, how many of a stretch's garrison are in the line; the rest are in reserve. */
 lineOf:(c     )=>Math.min(3,BEACH.garrison(c)),
 /* The bombardment while the first wave runs in: onto the dunes, and onto their positions if a
    reconnaissance found them; it lifts when the first ramps go down. */
 bombard:{every:[1.5,2.5],scale:1.8,tof:[1.6,2.6],spread:{blind:18,known:8},lift:4},
 /* The ships after the lift (Factions 4.3): a destroyer to each company's stretch, close inshore, firing over
    open sights at what it sees firing — the flash and dust at a slit, a gun's blast — or at what the
    reconnaissance found. A position firing at the sea is found in tens of seconds of its firing; one built to
    fire along the beach, its seaward side closed, much more slowly. Each target is a few minutes' work: picking
    the slit out of the dust and smoke along the dunes, coming round to bring the guns to bear and getting on
    — a minute or two for something seen firing, less for a position the reconnaissance plotted — a round or
    two to get onto it, then the rest on it, and nothing within the danger distance of our own men. Plausible
    figures, not measured ones. */
 ships:{see:{box:.035,pit:.045,flank:.008,gun:.12},lay:[45,120],layKnown:[30,70],relay:[10,18],rounds:[8,12],every:[4,6.5],
  error:{first:9,after:3.2},adjust:2,scale:2.2,tof:[1.4,2.4],danger:35,fresh:90},
 /* Beachhead 4.6. A lane cleared by night is marked — tape and pickets at the wall, a light on a stake at the water's
    edge — and it is our own: a section whose craft grounds on it, or within a few metres of it, goes up it. Not the
    whole company: the lane is opposite the draw, which is where the defence is thickest, and three sections steered
    into twenty metres of it were three sections in front of the draw's pillbox. The rest cross where they land, on
    the stretches the reconnaissance has plotted clear. */
 lanePrefer:8,
 /* What the reconnaissance plots of the mines: swimmers lying at the foot of the wall by night and probing the sand
    in front of the gaps find most of what is there and not all of it (a partial reconnaissance, less); the party
    that cleared a lane knows the ground either side of it, having worked along it. */
 plot:{recon:.8,partial:.45,laneSide:12},
 /* How far into the dunes, and how far along the wall, a section at the wall goes for a position in front of it. */
 dunesDeep:45,dunesReach:55
};
S.beachModel=BEACH;
/* Factions 4.3: the size of a landing. A company goes in on one stretch of beach, a hundred and sixty metres of it
   with a draw in the middle; a larger landing is that stretch repeated along the coast — each company its own
   sector, its own draw and its own village above it, its own waves — against a defence sized to match, with a
   flanking emplacement at every end and at every boundary between sectors, where the fire along the beach is
   laid. */
BEACH.scales={
 company:{sectors:1,label:'A company',note:'One company, six sections, onto one stretch of beach with one draw.'},
 two:{sectors:2,label:'Two companies',note:'Two companies side by side on two stretches, three hundred and twenty metres of beach, two draws.'},
 battalion:{sectors:3,label:'A battalion',note:'Three companies on nearly half a kilometre of beach: three draws, three villages, a defending company and a half, and a reserve.'}
};
BEACH.sectorNames={1:[''],2:['NORTH','SOUTH'],3:['NORTH','CENTRE','SOUTH']};
function sectorsOf(set      ){const k=(set||S.settings||{}).landingScale;return (BEACH.scales[k]||BEACH.scales.company).sectors;}
S.landingSectors=sectorsOf;
/* The length of this beach, and which sector a point is in. Shores 5.9: a generated coast's sectors are its own
   length (shores.js), so everything that divided the beach by a hundred and sixty asks the beach. */
const beachH=(sim     )=>sim&&sim.beachH||BEACH.h;
const sectorLen=(sim     )=>sim&&sim.beachSectorH||BEACH.h;
const sectorAt=(sim     ,y     )=>Math.max(0,Math.min((sim.beachSectors||1)-1,Math.floor(y/sectorLen(sim))));
const sname=(n     ,k     ,base     )=>n>1?base+' · '+BEACH.sectorNames[n][k]:base;
/* The water's edge, and where the soft sand ends. */
BEACH.line=(y     )=>30+3.2*CinderDMath.sin(y/19)+1.6*CinderDMath.sin(y/6.3);
BEACH.sandTo=(y     )=>BEACH.wall+CinderDMath.sin(y/13)*1.5;

/* ---- the sea ------------------------------------------------------------------------------------------- */

/* Shores 5.9. The shore is data: the beach the game was built with is described by its own few figures (`kind`
   'classic', the curves above), and a generated coast (shores.js) by rows along it every `step` metres — the top
   of the beach, its slope, the low-water mark, the sea floor, a bar and its runnel, a reef, the foot of the first
   cover and the end of the soft sand. Everything that asks where the sea is asks these, never a function kept on
   the shore: a function cannot be copied to the sight-line workers (sight-workers.js), and the beach's shore used
   to be two of them — so the first beach of a session stood the workers down, for every battle after it as well
   as that one. The curves are still on the shore for anything that calls them, where a copy does not look. */
function rowAt(sh     ,arr     ,y     ){
 const f=y/sh.step;let i=Math.floor(f);
 if(i<0)return arr[0];if(i>=sh.n-1)return arr[sh.n-1];
 return arr[i]+(arr[i+1]-arr[i])*(f-i);
}
S.shoreRowAt=rowAt;
P.shoreLine=function(y     ){const sh=this.shore;return sh.rows?rowAt(sh,sh.edge,y):BEACH.line(y);};
P.shoreSand=function(y     ){const sh=this.shore;return sh.rows?rowAt(sh,sh.sand,y):BEACH.sandTo(y);};
P.shoreDeep=function(y     ){const sh=this.shore;return sh.rows?rowAt(sh,sh.deep,y):sh.deep;};
/* The foot of the first cover above the water: the sea wall, the shingle, the log wall, the toe of the bluff. */
P.beachCover=function(y     ){const sh=this.shore;return sh&&sh.rows?rowAt(sh,sh.cover,y):BEACH.wall;};
function shoreFns(sh     ){
 if(!sh)return sh;
 const sim={shore:sh};
 Object.defineProperty(sh,'line',{value:(y     )=>P.shoreLine.call(sim,y),enumerable:false,configurable:true,writable:true});
 Object.defineProperty(sh,'sandTo',{value:(y     )=>P.shoreSand.call(sim,y),enumerable:false,configurable:true,writable:true});
 return sh;
}
S.shoreFns=shoreFns;
P.shoreAt=function(x     ,y     ){
 const sh=this.shore;if(!sh)return null;
 if(x<this.shoreDeep(y))return'deep';
 if(x<this.shoreLine(y))return'surf';
 if(x<this.shoreSand(y))return'sand';
 return null;
};
/* A generated coast's ground where the sea has shaped it, in metres against the land behind it: the beach falling
   to the low-water mark, the sea floor out from it, the bar and the runnel inside it, the reef. Never above the
   land: the sea only lowers the ground (groundHit, below, relies on it). */
P.shoreProfile=function(x     ,y     ){
 const sh=this.shore;
 const top=rowAt(sh,sh.top,y);if(x>=top)return 0;
 const slope=rowAt(sh,sh.slope,y),lw=rowAt(sh,sh.lw,y);
 let z;
 if(x>=lw)z=-(top-x)*slope;
 else{
  z=-(top-lw)*slope-(lw-x)*rowAt(sh,sh.fall,y);
  const reef=rowAt(sh,sh.reefX,y);
  /* A reef: a flat of coral at its own depth out to its edge, then the drop. */
  if(reef<lw&&x>=reef)z=Math.max(z,rowAt(sh,sh.reefZ,y));
 }
 /* The bar, with its runnel behind it: a ridge of sand a little offshore and the trough it leaves. */
 const bh=rowAt(sh,sh.barH,y);
 if(bh>0){
  const bx=rowAt(sh,sh.barX,y),bw=rowAt(sh,sh.barW,y),d=(x-bx)/bw,r=(x-bx-bw*1.6)/(bw*.8);
  z+=bh*CinderDMath.exp(-d*d)-rowAt(sh,sh.runH,y)*CinderDMath.exp(-r*r);
 }
 /* (Ship to shore) past the map's edge the floor runs on down seaward (OFFSHORE, below) */
 return Math.min(0,Math.max(z,rowAt(sh,sh.floor,y)))-(x<0?-x*OFFSHORE:0);
};
/* Metres of water over the bottom at a place: none ashore. (Ship to shore) Past the map's edge the shoreface runs on down
   seaward at OFFSHORE (EST 1 in 100: 17 m some 1.5 km out, 60 m at 6 km), one floor for everything that asks: a ship off
   the beach (whose hull met a floor capped at 2.3 m wherever she lay, and ran aground 1.5 km out), the drawing's ground
   past the map's edge and the waves' depth there. On the map, where the men wade, the beach is as it was. */
const OFFSHORE=.01;
P.seaDepth=function(x     ,y     ){
 const sh=this.shore;if(!sh)return 0;
 if(sh.rows){if(x>=sh.lineMax)return 0;return Math.max(0,sh.level-this.shoreProfile(x,y));}
 const line=BEACH.line(y);if(x>=line)return 0;
 const d=Math.min(sh.maxDepth+(x<sh.deep?1.2:0),(line-x)*sh.fall);
 return x<0?d-x*OFFSHORE:d;
};
P.heightAt=function(x     ,y     ){
 const h=baseHeight.call(this,x,y);
 const sh=this.shore;
 if(!sh||x>=sh.lineMax)return h;
 return sh.rows?h+this.shoreProfile(x,y):h-this.seaDepth(x,y);
};
/* The sea only ever lowers the ground, so the first place a line meets the ground without it is the
   earliest it can meet the ground with it: from there it is sampled against the sea bottom. */
P.groundHit=function(a     ,b     ,cap     ){
 const sh=this.shore;
 if(!sh||Math.min(a.x,b.x)>=sh.lineMax)return baseGround.call(this,a,b,cap);
 const base=baseGround.call(this,a,b,cap);
 if(!base)return null;
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,len=Math.hypot(dx,dy,dz)||1,step=Math.min(1,.3/len);
 for(let t=base.t;t<=1+1e-9;t+=step){
  if(cap!=null&&t>=cap)return null;
  const x=a.x+dx*t,y=a.y+dy*t;
  if(a.z+dz*t<=this.heightAt(x,y))return{t};
 }
 return null;
};
/* Nobody walks out past the deep line, and nothing drives there. */
P.blocked=function(x     ,y     ,r     ,vehicle     ){
 const sh=this.shore;
 if(sh&&(sh.rows?x<sh.lineMax&&x<this.shoreDeep(y):x<sh.deep))return true;
 return baseBlocked.apply(this,arguments);
};
/* The same test for the route search (Engine 6.0, operations.js): the sea it closes in this search — none on a
   field with no shore — so the search need not come through here for every cell. The deep line moves with the
   tide (shores.js), but not while a search runs. */
P.blocked.layer={inner:baseBlocked,prepare(){
 const sh=this.shore;if(!sh)return null;
 if(!sh.rows){const deep=sh.deep;return function(x     ){return x<deep;};}
 const lineMax=sh.lineMax;
 return function(           x     ,y     ){return x<lineMax&&x<this.shoreDeep(y);};
}};

/* ---- the ground --------------------------------------------------------------------------------------- */

function rng(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}

L.beach={
 key:'beach',label:'The Beach',w:BEACH.w,get h(){return BEACH.h*sectorsOf();},squads:12,men:6,vehicles:0,beach:true,biome:'woodland',
 squadsFor(team     ,sim     ){
  const n=sectorsOf();
  /* A larger landing: a company to each sector, the size the force size says. The defence of a longer coast
     cannot put a garrison behind every hundred and sixty metres of it: it holds a thin line of strongpoints in the
     dunes — never more than three sections to a stretch — and keeps the rest of its strength back as a reserve to
     counter-attack wherever the landing comes (BEACH.line, and stepReserve). The base raises twelve sections a side
     at most; the rest are raised in setup (landingForces). */
  if(n>1){const c=BEACH.company();return team===0?c*n:BEACH.lineOf(c)*n;}
  if(team===0)return 12;
  const camp=(S.settings||{}).campaign||{};
  if(camp.garrison)return camp.garrison;
  return BEACH.garrison(Math.min(12,sim.squads.filter((s     )=>s.team===0).length));
 },
 note:'A defended beach: the sea, open sand with obstacles, wire and mines, a sea wall, pillboxes in the dunes, a draw inland and a village at the top of it.',
 build(sim     ,a     ){
  const r=rng(0xbeac4);
  const n=sectorsOf(),W=BEACH.w,H=BEACH.h*n,wall=BEACH.wall,SH=BEACH.h;
  sim.beachSectors=n;sim.beachH=H;sim.beachSectorH=SH;
  sim.shore=shoreFns({kind:'classic',deep:BEACH.deep,fall:BEACH.fall,maxDepth:BEACH.maxDepth,lineMax:40,wall});
  /* The sea, as water (Hunters 4.2, waters.js and water.js): a surface at sea level over the bottom, with the
     surf running up the shelf, and — past the edge of the map — the sea going on to the horizon, the coast
     running on north and south the way it runs here. */
  const lineAt=(y     )=>BEACH.line(clamp(y,0,H));
  /* (Open water) its waves (waves.ts): the battle's wind over an open sea's fetch (EST 250 km, a narrow sea's width)
     for the half day it has blown (EST), on a shelf as deep as the bottom is past the edge */
  (sim.waterBodies=sim.waterBodies||[]).push({id:'sea',kind:'sea',level:0,surf:1,flow:null,name:'the sea',
   bbox:{x0:0,y0:0,x1:42,y1:H},
   depthAt:(x     ,y     )=>x<lineAt(y)+1?-sim.heightAt(x,y):-1,
   beyond:(x     ,y     )=>x<lineAt(y),fetchKm:250,hours:12,openDepth:BEACH.maxDepth+5,
   /* (Ship to shore) past its box the sea is as deep as the one floor says (it was openDepth everywhere) */
   depthBeyond:(x     ,y     )=>sim.seaDepth(x,y),
   /* (Surf) where its still water meets the sand: its waves come ashore across it (waves.ts surfTables) */
   shoreline:lineAt});
  /* (Ship to shore) the ground past the map's edge is that one floor's too (the drawing's skirt had its own, 6 m) */
  sim.groundBeyond=(x     ,y     )=>x<lineAt(y)?-sim.seaDepth(x,y):0;
  /* The sea wall: the only cover on the beach, with three ways up through it. */
  const gaps=[];for(let k=0;k<n;k++)gaps.push([40+k*SH,4.5],[79+k*SH,7],[122+k*SH,4.5]);
  a.wall(wall,5,wall,H-5,{material:'concrete',h:1.25,t:.9,hp:2600,gaps});
  /* Hedgehogs in two staggered rows, and stakes. */
  for(let y=8;y<H-6;y+=9){
   /* Drawn as what they are — three steel beams crossed — rather than as steel cubes (Hunters 4.2). */
   const h1=a.prop(44+r()*2,y+r()*2,1.1,1.1,1.25,'steel',3200);if(h1)h1.fixture='hedgehog';
   const h2=a.prop(55+r()*2,y+4.5+r()*2,1.1,1.1,1.25,'steel',3200);if(h2)h2.fixture='hedgehog';
  }
  for(let y=5;y<H-4;y+=6.5)a.prop(64+r()*1.5,y,.3,.3,1.7,'wood',140);
  /* The dunes: hummocks behind the wall, grass on them. */
  for(let y=6;y<H-4;y+=10){
   sim.relief.push({x:92+r()*6,y:y+r()*5,r:6+r()*3.5,h:.9+r()*.9});
   sim.relief.push({x:108+r()*8,y:y+5+r()*5,r:7+r()*4,h:.6+r()*1.1});
  }
  /* The draws: the road cuts between two rises, one to each sector. */
  for(let k=0;k<n;k++){
   const yo=k*SH;
   sim.relief.push({x:120,y:60+yo,r:14,h:2.4},{x:122,y:99+yo,r:15,h:2.6});
   sim.roads.push({points:[[wall,79+yo],[112,79+yo],[140,77+yo],[170,76+yo],[205,74+yo],[W,73+yo]],width:6});
  }
  sim.roads.push({points:[[205,74],[208,40],[212,4]],width:5});
  /* The lateral road behind the villages, joining the sectors. */
  if(n>1)sim.roads.push({points:[[205,74],[205,74+(n-1)*SH]],width:5});
  /* Three pillboxes: concrete, their slits on the sea, a door at the back. */
  const pillbox=(x     ,y     )=>{
   const b=a.building(x,y,4.6,4.6),o={building:b.id,material:'concrete',t:.7,hp:3600};
   b.roof=2.3;     // Shores 5.9: a shell bursts on its roof, not among the men inside (explosions.js)
   a.window(x-2.3,y-2.3,x-2.3,y+2.3,{...o,sill:1.05,head:1.4});
   a.wall(x-2.3,y-2.3,x+2.3,y-2.3,{...o,h:2.2});a.wall(x-2.3,y+2.3,x+2.3,y+2.3,{...o,h:2.2});
   a.wall(x+2.3,y-2.3,x+2.3,y+2.3,{...o,h:2.2,gaps:[[y,1.1]]});
   return{x,y,building:b.id};
  };
  const boxes=[];
  for(let k=0;k<n;k++){const yo=k*SH;boxes.push(pillbox(102,36+yo),pillbox(105,79+yo),pillbox(102,122+yo));}
  /* The ends of the beach (Factions 4.3). A beach defence is built round machine guns that fire ALONG the beach,
     not out to sea: at each end an emplacement with its seaward side closed and its slit looking down the length
     of the sand, so that the foot of the sea wall — the cover every man who gets off the sand runs for, and
     which hides him from everything in the dunes — is swept from the flank. Every pillbox used to face the sea,
     and the wall was a refuge nothing could reach. */
  const flank=(x     ,y     ,dir     )=>{
   const b=a.building(x,y,4.2,4.2),o={building:b.id,material:'concrete',t:.8,hp:4200};
   b.roof=2.3;
   a.wall(x-2.1,y-2.1,x-2.1,y+2.1,{...o,h:2.2});
   a.wall(x+2.1,y-2.1,x+2.1,y+2.1,{...o,h:2.2,gaps:[[y,1.1]]});
   if(dir>0){a.window(x-2.1,y+2.1,x+2.1,y+2.1,{...o,sill:1.05,head:1.4});a.wall(x-2.1,y-2.1,x+2.1,y-2.1,{...o,h:2.2});}
   else{a.window(x-2.1,y-2.1,x+2.1,y-2.1,{...o,sill:1.05,head:1.4});a.wall(x-2.1,y+2.1,x+2.1,y+2.1,{...o,h:2.2});}
   return{x,y,building:b.id,dir};
  };
  /* One at each end of the beach and, on a longer beach, a pair back to back at every boundary between sectors:
     each stretch is swept from both of its ends. */
  const flanks=[flank(80,2.6,1)];
  for(let k=1;k<n;k++){flanks.push(flank(80,k*SH-3,-1),flank(80,k*SH+3,1));}
  flanks.push(flank(80,H-2.6,-1));
  /* Sandbagged positions between them. */
  const pits=[];
  for(let k=0;k<n;k++)for(const [x,y0] of [[98,18],[99,57],[97,98],[99,140],[113,48],[114,110],[116,28],[115,131]]){
   const y=y0+k*SH;
   a.prop(x-1.3,y,.6,2.6,.95,'sand',700);a.prop(x,y-1.4,2.2,.6,.95,'sand',700);a.prop(x,y+1.4,2.2,.6,.95,'sand',700);
   pits.push({x,y});
  }
  /* The casemate on the north headland, its gun on the sea. */
  const cm=a.building(152,20,9,7),co={building:cm.id,material:'concrete',t:1,hp:6000};cm.roof=3;
  a.wall(147.5,16.5,156.5,16.5,{...co,h:2.9});a.wall(147.5,23.5,156.5,23.5,{...co,h:2.9});
  a.wall(147.5,16.5,147.5,23.5,{...co,h:2.9,gaps:[[20,2.6]]});a.wall(156.5,16.5,156.5,23.5,{...co,h:2.9,gaps:[[21.5,1.2]]});
  const gun=a.prop(151,20,3.2,1.2,1.35,'steel',2600);gun.fixture='coastgun';gun.team=1;
  /* The village: houses on the road, the church and its tower. */
  const house=(x     ,y     ,w     ,d     ,door     ,side     )=>{
   const b=a.building(x,y,w,d),o={building:b.id,material:'brick',hp:900};
   const x0=x-w/2,x1=x+w/2,y0=y-d/2,y1=y+d/2;
   a.wall(x0,y0,x1,y0,{...o,gaps:side==='n'?[[x+door,1.2]]:[]});a.wall(x0,y1,x1,y1,{...o,gaps:side==='s'?[[x+door,1.2]]:[]});
   a.window(x0,y0,x0,y1,{...o});a.window(x1,y0,x1,y1,{...o,gaps:side==='e'?[[y,1.2]]:[]});
   if(w>7)a.wall(x,y0,x,y1,{...o,material:'wood',hp:120,h:2.6,gaps:[[y+(d>5?1:0),1.1]]});
   return b;
  };
  let tower=null;
  for(let k=0;k<n;k++){
   const yo=k*SH;
   house(170,58+yo,9,6,-2,'s');house(172,98+yo,8,6,2,'n');house(186,52+yo,7,6,1,'s');house(214,58+yo,9,7,-2,'s');
   house(218,98+yo,8,6,-1,'n');house(186,120+yo,7,6,1,'n');house(230,40+yo,7,6,0,'s');
   const ch=a.building(198,90+yo,15,9),cho={building:ch.id,material:'stone',hp:3000,t:.8};
   a.wall(190.5,85.5+yo,205.5,85.5+yo,{...cho,h:5});a.wall(190.5,94.5+yo,205.5,94.5+yo,{...cho,h:5});
   a.window(205.5,85.5+yo,205.5,94.5+yo,{...cho,sill:1.2,head:3.2});a.wall(190.5,85.5+yo,190.5,94.5+yo,{...cho,h:5,gaps:[[90+yo,1.6]]});
   const tw=a.prop(188,90+yo,4.2,4.2,13,'stone',9000);tw.fixture='tower';if(!tower)tower=tw;
   /* Garden walls and a stone wall along the top of the draw. */
   a.wall(150,64+yo,150,70+yo,{material:'stone',h:1.1,hp:900});a.wall(150,86+yo,150,93+yo,{material:'stone',h:1.1,hp:900});
   a.wall(178,68+yo,196,68+yo,{material:'stone',h:1.1,hp:900,gaps:[[186,2]]});
  }
  /* The causeway out of the north-east corner: a stone bridge over the creek. */
  const cw=a.prop(211,12,5,9,.9,'stone',5200);cw.fixture='causeway';cw.team=1;
  sim.zones.push({type:'mud',x:204,y:12,r:6},{type:'mud',x:218,y:12,r:6});
  sim.beachFeatures={boxes,pits,flanks,casemate:{x:152,y:20,gun:gun},tower:{x:188,y:90},causeway:{x:211,y:12},
   lane:{y0:66,y1:92},draw:{x:122,y:79},sectors:n,
   lanes:Array.from({length:n},(_,k)=>({y0:66+k*SH,y1:92+k*SH})),draws:Array.from({length:n},(_,k)=>({x:122,y:79+k*SH})),
   /* Shores 5.9: what the plan, the men and the defence read off the ground, said once here rather than as numbers in
      each of them — the ways through the wall, where the craft come in, the band of the dunes the positions are in
      and the guns fire on, the middle of each stretch, the village the reserve holds, and the roads it comes by. */
   exits:Array.from({length:n},(_,k)=>[{y:40+k*SH,w:4.5},{y:79+k*SH,w:7},{y:122+k*SH,w:4.5}]),
   craftLanes:Array.from({length:n},(_,k)=>[34,58,79,100,124,146,46,112].map(y=>y+k*SH)),
   openings:Array.from({length:n},(_,k)=>[34,46,58,79,100,112,124,146].map(y=>y+k*SH)),
   /* The band the dunes' positions are in, measured from the foot of the wall; where a blind bombardment falls; how
      far inland the company's mortars look for positions to fire on. */
   dunes:{near:3,deep:BEACH.dunesDeep,blind:[94,118],fire:140},
   mids:Array.from({length:n},(_,k)=>79+k*SH),
   villages:Array.from({length:n},(_,k)=>({x:194,y:76+k*SH})),
   villageFace:Array.from({length:n},(_,k)=>({x:120,y:79+k*SH})),
   reserveFrom:[{x:212,y:6},{x:212,y:10}],
   inlandFrom:Array.from({length:n},(_,k)=>({x:W-6,y:72+k*SH})),
   backFrom:Array.from({length:n},(_,k)=>({x:W-6,y:76+k*SH})),
   aidY:79,firstX:30,registerX:160};
  const sectors=[];
  for(let k=0;k<n;k++){
   const yo=k*SH;
   /* Each objective says what it is to a landing (Shores 5.9): the top of the beach, the way off it, the ground above
      it. They were told apart by their names, which a generated coast calls what its own places are called. */
   sectors.push({name:sname(n,k,'THE SEAWALL'),x:wall+3,y:79+yo,beachSector:k,beachRole:'wall'},{name:sname(n,k,'THE DRAW'),x:124,y:79+yo,beachSector:k,beachRole:'exit'},
    {name:sname(n,k,'THE VILLAGE'),x:194,y:78+yo,beachSector:k,beachRole:'inland'});
  }
  return{sectors,bases:[16,W-6]};
 }
};

/* Wire and mines go down after the rest of the setup (mines.js has its lists by then). The wire is
   along the top of the sea wall, where a man at its foot has to cut or blow it to get off the beach;
   the mines are thickest where anybody would go — in front of the three ways through the wall and on
   the way up to the pillboxes behind it — with a few on the open sand. The lane, if one was cleared by
   night, is left open: no wire, no mines, no obstacles, from the water to the draw. */
P.layBeachObstacles=function(opt     ){
 const F=this.beachFeatures;if(!F||!this.layWireBelt)return;
 opt=opt||{};
 const H=beachH(this),SH=BEACH.h,n=F.sectors||1;
 const lanes=opt.lane?(F.lanes||[F.lane]):[];
 /* The lane is ours (Beachhead 4.6): the party that cleared it marked it, and every section was briefed on where it
    is. Until now it was only a gap in the ground — nobody ashore knew it was there, and the men went up the beach
    straight from their craft into the mines in front of the other gaps, twenty or thirty metres from it. From the
    deep water to just over the wall; the fields in the dunes either side of the draw are not in it. */
 for(const lane of lanes){
  const y=(lane.y0+lane.y1)/2;
  (this.lanes??=[]).push({x1:BEACH.deep,y1:y,x2:BEACH.wall+3,y2:y,w:lane.y1-lane.y0-2,team:0,by:'the night party',time:0,night:true,marked:true});
 }
 const frac=(y     )=>(y-5)/(H-10);
 const gy=[];for(let k=0;k<n;k++)gy.push(40+k*SH,79+k*SH,122+k*SH);
 const belt=this.layWireBelt(1,BEACH.wall+2.6,5,BEACH.wall+2.6,H-5,gy.map(frac));
 /* The gaps in it are the gaps in the wall, a little wider; a lane is one long gap. */
 belt.gaps=[];for(let k=0;k<n;k++){const yo=k*SH;belt.gaps.push([40+yo-5-2.4,40+yo-5+2.4],[79+yo-5-3.6,79+yo-5+3.6],[122+yo-5-2.4,122+yo-5+2.4]);}
 for(const lane of lanes)belt.gaps.push([lane.y0-5,lane.y1-5]);
 this.mines??=[];
 const fields=[];
 for(let k=0;k<n;k++){const yo=k*SH;fields.push(
  {x:78,y:40+yo,length:12,depth:5,count:7},{x:78,y:79+yo,length:16,depth:5,count:9},{x:78,y:122+yo,length:12,depth:5,count:7},
  {x:93,y:58+yo,length:18,depth:5,count:7},{x:93,y:101+yo,length:18,depth:5,count:7},
  {x:50,y:28+yo,length:10,depth:6,count:3},{x:52,y:136+yo,length:10,depth:6,count:3});}
 const inLane=(f     )=>lanes.some((lane     )=>f.y>lane.y0-8&&f.y<lane.y1+8&&f.x<90);
 for(const f of fields){
  if(inLane(f))continue;
  if(this.layMinefield)this.layMinefield(1,{x:f.x,y:f.y,angle:Math.PI/2,length:f.length,depth:f.depth,count:f.count,marked:false,mix:{AP:.85,APB:.15},surface:.08,label:'the beach'});
 }
 /* The obstacles in the lane are gone: blown by night. */
 for(const lane of lanes)for(const o of this.objects)if(o.hp>0&&o.x>40&&o.x<68&&o.y>lane.y0&&o.y<lane.y1&&(o.material==='steel'||o.material==='wood'))o.hp=0;
 this.rebuildSpatial?.();
};

/* ---- the landing ---------------------------------------------------------------------------------------- */

P.setup=function(){
 baseSetup.call(this);
 if(this.compactLayout!=='beach')return;
 const set=S.settings||{};
 /* A temperate coast, unless somebody chose otherwise (biomes.js decides before the layout is known) — or the coast is
    a generated one, which has its own (shores.js). */
 const B=globalThis.CinderBiomes;
 if(B&&B.woodland&&(!set.biome||set.biome==='auto')&&!this.coastPlanned)this.biome=B.woodland;
 const camp=set.campaign||{};
 const kind=camp.kind||(set.scenario==='landing'?'landing':null);
 /* The beach's own operations by night are beach-ops.js's. */
 if(kind&&kind!=='landing')return;
 const prep=camp.prep||set.landingPrep||{};
 this.scenario=this.scenario||'landing';
 this.layBeachObstacles({lane:!!prep.lane});
 /* A reconnaissance can be partial (Factions 4.3): the swimmers plot what faces the sea — the pillboxes, the pits, the
    casemate — and not the emplacements built to fire along the beach with their seaward side closed, which are
    what a man lying at the foot of the wall at night does not see. */
 this.landing={prep:{recon:!!prep.recon||!!prep.partial,partial:!!prep.partial,lane:!!prep.lane,battery:!!prep.battery,causeway:!!prep.causeway},
  craft:[],waves:this.landingWaves(),landed:0,embarked:0,
  gun:{alive:!prep.battery,nextAt:40+this.random()*20},reserve:{due:prep.causeway?null:BEACH.reserve.at[0]+this.random()*(BEACH.reserve.at[1]-BEACH.reserve.at[0]),came:false},
  heldSince:null,started:this.time};
 this.operationLimit=BEACH.limit;
 this.landing.bombard={nextAt:1,liftAt:null,done:false,known:this.landing.prep.recon,shells:0};
 if((this.beachSectors||1)>1){this.landingForces();this.landingSupport();}
 this.deployBeachDefence();
 this.embarkCompany();
 this.plotBeachMines();
 this.rebuildSpatial?.();
 this.resetCommandNet?.();
 /* What the reconnaissance found goes into the company's picture once the net exists: reported before it was made, it
    was wiped with everything else when the net was (Shores 5.9), and the company went in knowing nothing it had been told. */
 if(this.landing.prep.recon)this.revealDefence();
 this.briefLanding();
 const nS=this.beachSectors||1;
 this.log('LANDING',(nS>1?(nS===3?'The battalion':'Two companies')+' go in from the sea on '+beachH(this)+' m of beach: ':'The company goes in from the sea: ')+this.landing.embarked+' men in '+this.landing.craft.length+' landing craft, in '+
  this.landing.waves.length+' waves. '+(this.landing.prep.lane?'A lane has been cleared opposite the draw. ':'')+
  (this.landing.prep.battery?'The coastal gun has been dealt with. ':'The coastal gun on the headland is still there. ')+
  (this.landing.prep.causeway?'The causeway is down.':'Their reserve is across the causeway.'));
};

/* The waves: when each runs in and how many craft are in it. A landing's doctrine (seaborne.js) has its own table. */
P.landingWaves=function(){return BEACH.waves.map((w     ,i     )=>({...w,craft:w.craft*(this.beachSectors||1),i,launched:false}));};
/* ...and more fire behind them: a mortar section to every company, on each side — as many missions, and the
   sections firing in turn, so one is ready sooner after another has fired. */
P.landingSupport=function(){
 const n=this.beachSectors||1,A=S.supportAssets||{};
 for(const s of this.support||[]){
  for(const k of Object.keys(s.available||{})){
   s.available[k]*=n;
   s.between={...(s.between||{}),[k]:(A[k]?A[k].between:70)/n};
  }
 }
};
/* A larger landing needs more men than the base made (it makes twelve sections a side at most): the rest are
   raised here, each side to what the layout asks for, in the ordinary section establishments. */
P.landingForces=function(){
 const L=S.compactLayouts&&S.compactLayouts.beach;if(!L||!L.squadsFor)return;
 const T     ={ASSAULT:['RIFLE','RIFLE','MG','AT','MEDIC','RIFLE'],SUPPORT:['MG','MG','RIFLE','MARKSMAN','MEDIC','AT'],PIONEER:['ENGINEER','ENGINEER','RIFLE','MG','MEDIC','AT']};
 const kinds=['ASSAULT','ASSAULT','SUPPORT','PIONEER'];
 let made=0;
 for(const team of [0,1]){
  const want=L.squadsFor(team,this),have=this.squads.filter((q     )=>q.team===team);
  for(let i=have.length;i<want;i++){
   const type=kinds[i%kinds.length],key=(team?'RED ':'')+['ALPHA','BRAVO','CHARLIE','DELTA','ECHO','FOXTROT','GOLF','HOTEL','INDIA','JULIET','KILO','LIMA','MIKE','NOVEMBER','OSCAR','PAPA','QUEBEC','ROMEO'][i%18]+(i>=18?' '+(i+1):'');
   this.squads.push({key,team,type,initial:6,index:i,aggression:.5,flankSign:i%2?1:-1});
   T[type].forEach((role     ,j     )=>{
    const at=this.standable({x:team?this.map.w-40:16,y:clamp(10+((i*6+j)*7)%(beachH(this)-20),6,beachH(this)-6)});
    const u=this.newInfantry(team,role,key,at);
    /* As the base raises a section (operations.js): its type, its first-aid kit, its charges. */
    u.squadType=type;u.medical=45;u.charges=2;u.smokeCharges=1;
   });
   made++;
  }
 }
 if(made)this.resetCommandNet?.();
};

/* The defenders, a section to each stretch of the dunes — the north stretch with the casemate, the
   middle one astride the draw, the south one — and whatever is left in the village. The man on each
   pillbox's slit and the coastal gun's crew stay where they are (nobody moves a gun out of a pillbox to
   hold a line); the rest of each section defends its stretch, facing the sea. */
P.deployBeachDefence=function(into     ){
 const F=this.beachFeatures,Lg=into||this.landing,n=F.sectors||1,SH=BEACH.h;
 /* Each sector: its north dunes (with the end emplacement looking south), its draw, its south dunes (with the one
    looking north), and its village. On one stretch, as it always was: the casemate in the north. */
 const dunes       =[],villages       =[];
 const fl=F.flanks||[];
 for(let k=0;k<n;k++){
  const P0=8*k,yo=k*SH,tag=n>1?' ('+BEACH.sectorNames[n][k].toLowerCase()+')':'';
  dunes.push({name:'the north dunes'+tag,box:F.boxes[3*k],pits:[F.pits[P0],F.pits[P0+6],F.pits[P0+4]],gun:k===0,flank:fl[2*k],sector:k},
   {name:'the draw'+tag,box:F.boxes[3*k+1],pits:[F.pits[P0+1],F.pits[P0+2]],sector:k},
   {name:'the south dunes'+tag,box:F.boxes[3*k+2],pits:[F.pits[P0+5],F.pits[P0+3],F.pits[P0+7]],flank:fl[2*k+1],sector:k});
  villages.push({name:'the village'+tag,village:[[168,62],[184,56],[196,82],[210,62],[172,95],[190,104],[204,94],[180,74],[214,80]].map(([x,y])=>[x,y+yo]),sector:k});
 }
 /* Section i goes to the i-th place in its sector — north dunes, the draw, south dunes, then the village — the
    sectors taking a section each in turn, so that a thin defence is thin everywhere rather than missing a sector. */
 const slot     =(i     )=>{const r=Math.floor(i/n),k=i%n;return r<3?dunes[3*k+r]:villages[k];};
 const squads=this.squads.filter((q     )=>q.team===1).map((q     )=>({q,men:this.units.filter((u     )=>u.squad===q.key&&u.alive&&!u.editorRemoved)})).filter((x     )=>x.men.length);
 Lg.posts=[];Lg.gunCrew=[];
 /* The guns go where the plan needs them (Factions 4.3): the sections at the two ends of the beach each man a
    flanking emplacement, and one that has no machine gun is given one from a section with two — a rifleman of
    the one takes the gun, a gunner of the other a rifle. */
 const rearm=(u     ,role     )=>{u.weapon=role;u.role=role;u.weaponId=null;this.ensureWeapon?.(u);if(this.initAmmunition)this.initAmmunition(u);};
 for(let i=0;i<squads.length;i++){
  if(!slot(i).flank)continue;
  const need=squads[i];if(!need||need.men.some((u     )=>u.weapon==='MG'))continue;
  const give=squads.find((x     ,j     )=>j!==i&&x.men.filter((u     )=>u.weapon==='MG').length>=2);
  const rifle=need.men.find((u     )=>u.weapon==='RIFLE')||need.men.find((u     )=>u.weapon!=='MEDIC'&&u.weapon!=='AT');
  if(!give||!rifle)continue;
  const gunner=give.men.filter((u     )=>u.weapon==='MG').pop();
  rearm(rifle,'MG');rearm(gunner,'RIFLE');
 }
 squads.forEach((x     ,i     )=>{
  const c=slot(i),isDune=!c.village;
  const men=x.men.slice().sort((a     ,b     )=>((b.weapon==='MG')       )-((a.weapon==='MG')       )||((b.weapon==='MARKSMAN')       )-((a.weapon==='MARKSMAN')       )||a.id-b.id);
  const spots       =[];
  if(c.box&&isDune){
   spots.push({x:c.box.x-1.4,y:c.box.y,static:true,face:{x:40,y:c.box.y}});
   for(const p of c.pits)spots.push({x:p.x,y:p.y,face:{x:40,y:p.y}},{x:p.x+1.2,y:p.y+.9,face:{x:40,y:p.y}});
   spots.push({x:c.box.x+.6,y:c.box.y+1.2,face:{x:40,y:c.box.y}});
  }else for(const [vx,vy] of c.village)spots.push({x:vx,y:vy,face:{x:80,y:79+(c.sector||0)*SH}});
  /* The section's machine gun goes to the flanking emplacement at its end of the beach, looking down the sand. */
  if(c.flank&&isDune)spots.unshift({x:c.flank.x,y:c.flank.y,static:true,flank:true,face:{x:82,y:79}});
  if(c.gun&&isDune)spots.splice(1,0,{x:151.5,y:21.9,static:true,gun:true,face:{x:40,y:20}}       ,{x:153.4,y:18.4,static:true,gun:true,face:{x:40,y:20}});
  let cx=0,cy=0;
  men.forEach((u     ,j     )=>{
   const spot     =spots[j%spots.length];
   const off=j>=spots.length?1.3:0;
   const p=this.standable({x:spot.x+off,y:spot.y+off});
   u.x=p.x;u.y=p.y;u.path=[];u.goal=null;u.posture='crouch';
   u.angle=CinderDMath.atan2(spot.face.y-p.y,spot.face.x-p.x);
   if(spot.static&&j<spots.length){u.manual=true;u.stanceOrder='auto';u.intent=spot.gun?'On the coastal gun':spot.flank?'In the flanking emplacement, on the length of the beach':'On the slit of the pillbox';if(spot.gun)Lg.gunCrew.push(u.id);}
   cx+=p.x;cy+=p.y;
  });
  cx/=men.length;cy/=men.length;
  /* The holes and slits it was given are where its men fight from (Shores 5.9: ai-section.js lineSlots). */
  Lg.posts.push({id:'beach-'+i,key:x.q.key,x:cx,y:cy,face:{x:40,y:cy},radius:isDune?11:16,weight:c.box&&c.box===F.boxes[3*(c.sector||0)+1]?1.4:1,name:c.name,sector:c.sector||0,
   positions:isDune?spots.filter((s     )=>!s.gun).map(s=>({x:s.x,y:s.y})):null});
 });
};
/* The company into its craft: a section to a craft, the waves as BEACH.waves has them, spread along the
   beach, and the rest into the last wave. */
P.embarkCompany=function(){
 const Lg=this.landing,C=BEACH.craft;
 const blue=this.squads.filter((q     )=>q.team===0).map((q     )=>({q,men:this.units.filter((u     )=>u.squad===q.key&&u.alive&&!u.editorRemoved)})).filter((x     )=>x.men.length);
 const F=this.beachFeatures;
 const nS=this.beachSectors||1;
 /* On a longer beach each company goes into its own sector: sections in blocks, and each wave puts its craft into
    every sector. */
 const per=Math.ceil(blue.length/nS),bySector=Array.from({length:nS},(_,k)=>blue.slice(k*per,(k+1)*per));
 const order=[];
 for(const w of Lg.waves){const each=w.craft/nS;for(let sc=0;sc<nS;sc++)for(let c=0;c<each;c++){const s=bySector[sc].shift();if(s)order.push({s,w,sc});}}
 const left=bySector.flatMap((list,sc)=>list.map((s     )=>({s,sc})));
 let k=0,serial=0;const lanesUsed=Array(nS).fill(0);
 for(const w of Lg.waves){
  for(const o of order.filter(o=>o.w===w)){
   const s=o.s;k++;
   /* The first craft go to the ends of the beach and the draw; later waves to wherever there is room. */
   const lanes=F.craftLanes[o.sc],li=lanesUsed[o.sc]++,y=lanes[li%lanes.length]+(li>=lanes.length?5:0);
   const craft={id:'lc-'+(++serial),team:0,x:C.from-(w.i*6),y,z:0,w:C.length,d:C.beam,h:2.4,material:'steel',hp:C.hp,maxHp:C.hp,
    transport:true,landingCraft:true,angle:0,navRadius:1.6,roles:[],cargoVehicle:null,cargoKey:null,key:'landing',
    state:'WAITING',wave:w.i,men:[],path:[],departed:false,unloadAt:Infinity,entry:{x:C.from,y},drop:{x:0,y},squad:s.q.key,
    rampAt:null,nextOut:null,beachSector:o.sc};
   for(const u of s.men)this.boardCraft(u,craft);
   Lg.embarked+=s.men.length;
   Lg.craft.push(craft);
   (this.transports??=[]).push(craft);
  }
 }
 /* Anybody who did not fit a wave goes with the last into his own sector. */
 for(const {s,sc} of left){const craft=Lg.craft.filter((c     )=>c.beachSector===sc).pop()||Lg.craft[Lg.craft.length-1];
  for(const u of s.men)this.boardCraft(u,craft);
  Lg.embarked+=s.men.length;}
};
/* Aboard, a man is out of the fight but not out of his chain of command: his section leader still
   leads it and the company commander still commands from his craft (the command net counts men in a
   vehicle the same way, embark.js). */
P.boardCraft=function(u     ,craft     ){
 if(this.putAboard)this.putAboard(u,craft);else Object.assign(u,{alive:false,mounted:true,editorRemoved:true,aboardHost:craft});
 /* Every assault section carries two Bangalores for the wire at the wall and the mines at the gaps (mines.js
    breach): the engineer, if it has one, and the first rifleman or scout. */
 const mates=this.units.filter((v     )=>v.squad===u.squad&&v.team===u.team);
 const carriers=[...mates.filter((v     )=>v.weapon==='ENGINEER'),...mates.filter((v     )=>(v.weapon==='RIFLE'||v.weapon==='SCOUT')&&!v.isCommander)];
 if(!mates.some((v     )=>v.bangalores>0))for(const v of carriers.slice(0,carriers[0]&&carriers[0].weapon==='ENGINEER'?1:2))v.bangalores=carriers[0].weapon==='ENGINEER'&&v===carriers[0]?2:1;
 u.embarkedUnit=true;u.x=craft.x;u.y=craft.y;u.landingCraft=craft.id;u.intent='In the landing craft';
 craft.men.push(u.id);
};
P.leaveCraft=function(u     ,craft     ){
 if(this.letOff)this.letOff(u,craft);else Object.assign(u,{alive:!u.incapacitated,mounted:false,editorRemoved:false});
 u.embarkedUnit=false;u.aboardHost=null;u.landingCraft=null;
};
/* What the reconnaissance found of the mines goes on the map (Beachhead 4.6): before, it plotted the positions and
   not one mine, and the whole company walked into the fields in front of the gaps knowing nothing about them. */
P.plotBeachMines=function(){
 const Lg=this.landing,F=this.beachFeatures;if(!Lg||!F)return;
 const prep=Lg.prep||{},B=BEACH.plot;
 const chance=prep.partial?B.partial:prep.recon?B.recon:0;
 const lanes=prep.lane?(F.lanes||[F.lane]):[];
 /* Its own stream, so that what is plotted does not move every other roll in the battle. */
 let s=((this.operationSeed||this.seed||1)^0x9107)>>>0;const r=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
 let n=0;
 for(const f of this.minefields||[]){
  if(f.team!==1||f.known[0])continue;
  const half=Math.abs(CinderDMath.sin(f.angle))>.5?f.length/2:f.depth/2;
  const beside=lanes.some((l     )=>f.y+half>l.y0-B.laneSide&&f.y-half<l.y1+B.laneSide&&f.x<this.beachCover(f.y)+12);
  if(beside||r()<chance){f.known[0]=true;f.plotted=true;n++;}
 }
 Lg.plotted=n;
};
/* Where a section on the sand makes for at the foot of the wall: up the lane, if ours is near enough; otherwise the
   stretch opposite it — or the nearest that is not behind ground we know is mined. The briefing and the company
   commander's plan both ask this, so that they agree. */
P.beachWallPoint=function(y0     ){
 const G=S.mineGeometry,H=beachH(this),SH=sectorLen(this);
 for(const l of this.lanes||[]){
  if(l.team!==0||!(l.night||l.breached))continue;
  const half=Math.max(1,l.w/2-2.5);
  if(Math.abs(y0-l.y1)<=half+BEACH.lanePrefer)return{y:clamp(y0,l.y1-half,l.y1+half),lane:true};
 }
 const mined=(p     )=>!!G&&(this.minefields||[]).some((f     )=>f.known&&f.known[0]&&(G.inField(f,{x:p.x,y:p.y})||G.inField(f,{x:p.x-4,y:p.y})));
 const foot=(y     )=>({x:this.beachCover(y)-1.5,y});
 if(!mined(foot(clamp(y0,8,H-8))))return{y:clamp(y0,8,H-8),lane:false};
 /* Round it on the side towards the middle of the beach first: the ends are where the guns firing along the sand are,
    and men bunched under them are men the ships cannot fire on those guns for. */
 const mid=(Math.floor(y0/SH)+.5)*SH,inward=Math.sign(mid-y0)||1;
 for(let k=1;k<9;k++)for(const dir of [inward,-inward]){const y=clamp(y0+dir*k*3,8,H-8);if(!mined(foot(y)))return{y,lane:false};}
 return{y:clamp(y0,8,H-8),lane:false};
};
/* What the first cover above the water is called, for the orders: the sea wall, the shingle, the log wall. */
P.beachCoverName=function(){return this.beachFeatures&&this.beachFeatures.coverName||'the sea wall';};
/* The orders were given before anybody got into a craft: every section knows before its ramp goes down
   that it is going straight up the beach to the sea wall, in its own lane. The company commander's
   plan (below) takes over from there. */
/* By bounds while they are being fired on, and at a run when they are not (Beachhead 4.6). The briefing said "bound,
   always", and the plan below said "never" — but a commander's new order that is the same move to the same place is
   not sent again (ai-company.js issueTasks), so the briefing's stood: sections went on crossing the sand a team at a
   time, half of them lying in the open "covering" the other half, long after anybody was shooting at them. Never
   bounding was tried, and measured: a section running for the wall together arrived at one place on it together,
   and the defence's mortars, laid on the wall, killed twice as many men there. Under fire a team rushes while the
   other covers it, and every man pinned rushes on his own (the sand, below); with nobody firing, they run. Both orders
   now say so (the drill's own rule: bound with a contact near, travel without). */
P.briefLanding=function(){
 const co=this.companyNode?this.companyNode(0):null;
 for(const c of this.landing.craft){
  const node=this.commandNet?.squads?.[c.squad];if(!node||!co)continue;
  const wp=this.beachWallPoint(clamp(c.y,8,beachH(this)-8)),y=wp.y,cv=this.beachCover(y),cn=this.beachCoverName();
  const t=S._newTask('MOVE',this.standable({x:cv-1.5,y}),{reason:wp.lane?'Off the sand: up the lane to '+cn:'Off the sand: up to '+cn,pace:'sprint',pressOn:true,bound:'auto',
   label:cn,face:{x:cv+40,y},issued:this.time,by:'company'});
  (co.issued??={})[c.squad]=t;
  node.order={squad:c.squad,intent:'MOVE',task:t,objective:null,goal:{x:t.at.x,y:t.at.y},issued:this.time,commander:null,received:this.time};
 }
};
/* A reconnaissance put their positions on our map before we went in. */
P.revealDefence=function(){
 const co=this.companyNode?this.companyNode(0):null;
 if(!co||!co.reports||!this.mergeCommandReport)return;
 const F=this.beachFeatures,hidden=(u     )=>this.landing.prep.partial&&(F.flanks||[]).some((f     )=>Math.abs(u.x-f.x)<3.5&&Math.abs(u.y-f.y)<3.5);
 for(const u of this.units)if(u.team===1&&u.alive&&!hidden(u))this.mergeCommandReport(co.reports,{x:u.x,y:u.y,time:this.time,id:u.id,kind:u.weapon,source:'patrol',by:'reconnaissance'});
};

/* Where a craft running in stops: grounded a few metres short of the water's edge. A generated coast's craft ground
   where the water is no deeper than they draw (seaborne.js). */
P.craftStop=function(c     ){
 /* (Boats away) a boat of the battle: her coxswain plans to stop where the water under her bow is as deep as her bow
    draws now (she takes the ground there), in from where she is (planned on her lane while she was still crabbing
    across to it, she came in 27 m along the beach from it and ran 4 m up the dry sand) */
 if(c.hull&&BM.on)return hullStop(this,c,c.y);
 return this.shoreLine(c.y)-BEACH.craft.stop-BEACH.craft.length/2;
};
/* The craft: running in, grounding, the ramp, the men off it one by one, and away. */
P.stepLanding=function(dt     ){
 const Lg=this.landing,C=BEACH.craft;
 const fought=this.units.filter((u     )=>u.team===0&&!u.mounted&&(u.landedAt!=null||u.dead||u.incapacitated));
 const downShare=fought.length>=Math.max(6,Lg.embarked*BEACH.committed)?fought.filter((u     )=>u.dead||u.incapacitated).length/fought.length:0;
 for(const w of Lg.waves)if(!w.launched&&!w.held&&this.time>=w.at){
  if(w.i>0&&downShare>=BEACH.holdBack&&!w.heldOnce){
   w.held=true;w.heldOnce=true;w.heldAt=this.time;
   this.log('LANDING','Wave '+(w.i+1)+' is held back: the beach is not taking men ('+Math.round(downShare*100)+'% of those ashore are down). It will go in where the beach has opened.');
   continue;
  }
  w.launched=true;
  for(const c of Lg.craft)if(c.wave===w.i&&c.state==='WAITING')c.state='RUN_IN';
  this.log('LANDING','Wave '+(w.i+1)+' is running in.');
 }
 /* A wave held back goes in after all: at once if the beach turns, and otherwise once the commander has
    seen where his men are getting off the sand — and it is steered there. */
 for(const w of Lg.waves)if(w.held&&!w.launched&&(downShare<BEACH.holdBack*.8||this.time-w.heldAt>=BEACH.holdFor)){
  w.held=false;w.at=this.time;
  const y=this.landingOpening();
  if(y!=null){
   const mine=Lg.craft.filter((c     )=>c.wave===w.i&&c.state==='WAITING');
   mine.forEach((c     ,i     )=>{c.y=clamp(y+(i-(mine.length-1)/2)*13,10,beachH(this)-10);c.entry.y=c.y;});
   this.log('LANDING','Wave '+(w.i+1)+' goes in, steered to the stretch of the beach where the men are off the sand.');
  }
 }
 for(const c of Lg.craft){
  if(c.state==='GONE')continue;
  /* (Boats away) a boat of the battle: her hull put on the water when the landing first steps, and where she is from
     it every step after */
  if(BM.on&&!c.hull&&!c.hullTried){c.hullTried=true;this.craftHull(c);}
  if(c.hull)craftFromHull(this,c);
  if(c.hp<=0&&c.state!=='SUNK'){this.sinkCraft(c);continue;}
  /* Shores 5.9: a craft of a kind of its own (seaborne.js) — a tank lighter, a hovercraft, a fast boat — runs at its
     own speed, drops its own ramp and empties at its own rate; the first beach's craft are all one kind. */
  const K=c.spec||C;
  if(c.state==='RUN_IN'){
   const stop=this.craftStop(c);
   if(c.hull){
    /* (Boats away) her coxswain brings her in: she touches down where she grounds, or where he stops her */
    if(this.conRunIn(c,K,stop,dt)){c.state='RAMP';c.rampAt=this.time+K.ramp;c.touchdownAt=this.time;c.touchX=c.x;this.sound?.('ramp',c);}
   }else{
    const sp=this.craftSpeed?this.craftSpeed(c,stop,K):K.speed;
    c.x=Math.min(stop,c.x+sp*dt);c.angle=0;
    /* (the tracks 7.28) held short of men by her coxswain (seaborne.js), she waits for them with her ramp up */
    if(c.x>=stop-.01&&c._held!=='man'){c.state='RAMP';c.rampAt=this.time+K.ramp;c.touchdownAt=this.time;this.sound?.('ramp',c);}
   }
  }else if(c.state==='RAMP'){
   if(c.hull)this.conHold(c);
   if(this.time>=c.rampAt){c.state='UNLOADING';c.ramp=true;c.nextOut=this.time;}
  }else if(c.state==='UNLOADING'){
   if(c.hull)this.conHold(c);
   /* Vehicles first, down the ramp one at a time (amphibians.js puts them on the sand). */
   if(c.cargo&&c.cargo.length){
    if(this.time>=c.nextOut){this.unloadCargo?.(c,c.cargo.shift());c.nextOut=this.time+(K.vehicleOut||8);if(c.hull)S.hullModel?.reload?.(c.hull,craftLoad(this,c));}
    for(const id of c.men){const u=this.unitById(id);if(u){u.x=c.x;u.y=c.y;}}
    continue;
   }
   if(this.time>=c.nextOut){
    const id=c.men.shift();
    const u=id!=null?this.unitById(id):null;
    if(u){
     this.leaveCraft(u,c);
     if(c.hull)S.hullModel?.reload?.(c.hull,craftLoad(this,c));
     const i=Lg.landed++,side=((i%3)-1)*.9;
     /* (Boats away) off her ramp where her bow is now, at her heading */
     const p=c.hull?craftBow(this,c,.9,side):{x:c.x+c.w/2+.9,y:c.y+side};
     /* (Suite trust 7.133) put off at the bow from the craft's middle, 6 to 7 m at once: the men index is told (men-index.js
        menMoved, as putAboard tells it), or a question near him misses him for the rest of the step */
     u.x=p.x;u.y=p.y;this.menMoved?.(u);u.path=[];u.goal=null;u.posture='stand';u.angle=0;
     u.intent='Off the ramp and into the water';u.landedAt=this.time;
     /* ...and straight in (Beachhead 4.6): a man stood in the surf at the foot of the ramp until his section's drill
        next got round to giving him somewhere to go, a few seconds of standing still in front of the dunes each. */
     /* Each to his own stretch of the wall, spread along it: a craft's section all making for one point on the wall
        arrived there in a knot. */
     const wp=this.beachWallPoint(u.y),to=wallFoot(this,wp.y+((i%5)-2)*4);
     u.path=this.pathTo(u,to);u.goal=to;u.slotMoved=true;u.slotPace='sprint';
    }
    c.nextOut=this.time+K.out[0]+this.random()*(K.out[1]-K.out[0]);
   }
   if(!c.men.length){c.state='BACKING';c.ramp=false;c.backAt=this.time;}
  }else if(c.state==='BACKING'){
   if(c.hull){if(this.conBack(c,K,dt)){c.state='GONE';c.departed=true;dropHull(this,c);}}
   else{
    c.x-=K.back*dt;
    if(c.x<(c.from!=null?c.from:C.from)-4){c.state='GONE';c.departed=true;}
   }
  }
  /* The men still aboard go where it goes. */
  for(const id of c.men){const u=this.unitById(id);if(u){u.x=c.x;u.y=c.y;}}
 }
 this.transports=(this.transports||[]).filter((t     )=>!(t.landingCraft&&t.state==='GONE'));
};
/* A craft that is hit hard enough goes down where it is, and the men still in it come out of it into
   the sea, most of them hurt. */
P.sinkCraft=function(c     ){
 c.state='SUNK';c.hp=0;c.ramp=true;
 this.log('LANDING','A landing craft has been hit and is going down'+(c.men.length?' with '+c.men.length+' men still aboard':'')+'.');
 const regions=['legs','arms','chest','abdomen'];
 c.men.forEach((id     ,i     )=>{
  const u=this.unitById(id);if(!u)return;
  this.leaveCraft(u,c);
  const p={x:c.x+(i%3-1)*1.4,y:c.y+(Math.floor(i/3)-1)*1.2};
  const q=this.standable?this.standable(p):p;
  u.x=q.x;u.y=q.y;this.menMoved?.(u);u.path=[];   // (Suite trust 7.133) told, as above
  if(this.addWound&&this.random()<.65)this.addWound(u,regions[i%regions.length],.5+this.random()*.9,'blast',0,null);
 });
 c.men=[];
 /* (Boats away) her hull holed amidships half her draught down (holed.ts, in her own frame): the sea comes into her well
    by holed.ts's rule, and she settles, swamps when her gunwale goes under, or goes down by her own buoyancy; her
    engine is stopped */
 if(c.hull){
  const v=c.hull,S0=v.hull,b=v._ch;v.helm.telegraph=0;v.helm.hand=null;
  if(this.holeShip&&S0&&b)this.holeShip(v,0,0,S0.T*.5,BM.hole,'a shell');
  S.hullModel?.reload?.(v,craftLoad(this,c));
 }
};

/* ---- (Boats away) the craft as boats of the battle ------------------------------------------------------------------ */
/* A craft whose kind is a boat of the battle (hull.ts: the assault boat, the armoured assault boat, the tank landing
   craft) is one: her hull a ship of the battle, afloat on its sea by her own lines, pushed by her own screw and steered
   by her coxswain, a man of her crew at her wheel. This record is the landing's book of her (her wave, her lane, her men,
   her ramp, what the landing has her doing) and takes where she is from her hull every step. Her coxswain's orders are
   the landing's: in at full throttle on her lane; down to her beaching speed at the rate she stops by where she will
   ground (the craft's stop), or down to anything in his lane (seaborne.js COX); held on the sand at slow ahead while her
   ramp is down; full astern to come off, and about and away once she has sea room. She grounds where her keel meets the
   sand, comes off when her engine and the sea can float her, and goes down when the water in her is more than her hull
   will float. Before, a craft was a box slid along its lane at its kind's speed to a stop worked out for it, and slid
   back out the same way: nothing under it, nothing to ground on, no weight. S.boatsModel.on is the switch (off: as before).
     touch   the speed (m/s) her coxswain brings her onto the beach at (EST: fast enough to drive her bow onto the sand
             through the surf, slow enough that she can come off it again)
     brake   how hard he slows her for the beach or for something in his lane (m/s2: COX's)
     clear   how far out (m) she backs before she turns about
     man     a man and his kit aboard (t, EST)
     hole    a shell's hole in her (m2, EST)
     stuck   seconds stopped with power on before her coxswain drops the ramp where she is
     strand  seconds astern with no way on before the beach is told she is stranded
     swing   how far the surf may swing her off her heading on the sand before her coxswain gives her power to hold it
     wait    seconds her coxswain waits for a boat under way across his lane to clear before he drops his ramp short of her */
const BM=S.boatsModel=S.boatsModel||{on:true,touch:1.8,brake:.6,clear:20,man:.1,hole:.5,stuck:8,strand:60,swing:8*Math.PI/180,wait:20};
if(BM.on===undefined)BM.on=true;
const HULL_OF     ={lcvp:'lcvp',lca:'lca',lct:'lct'};
/* what she carries (t): her men at a tenth of a tonne each with their kit, her vehicles at their own weight (EST 30 t) */
function craftLoad(sim     ,c     ){
 let t=(c.men?c.men.length:0)*BM.man;
 for(const k of c.cargo||[]){const cl=S.vehicleClasses&&S.vehicleClasses[k];t+=cl&&cl.mass>0?cl.mass:30;}
 return t;
}
/* Her hull, put on the water where the craft lies, her men's weight in her: stopped, waiting for her wave's time; or,
   in a wave going in as the battle opens, crossing the line already running in at her service speed. */
P.craftHull=function(c     ){
 if(!BM.on||!this.launchShip)return null;
 const K=c.spec,key=HULL_OF[K?K.key:'lcvp'];if(!key)return null;
 const w=(this.landing.waves||[]).find((w     )=>w.i===c.wave),going=c.state==='RUN_IN'||!!(w&&!w.held&&w.at<=this.time+3);
 const C0=CinderShips&&CinderShips.CLASSES[key];
 const v=this.launchShip(key,{x:c.x,y:c.y,heading:c.angle||0,speed:going&&C0?C0.service:0,team:c.team||0,cargoT:craftLoad(this,c),id:'hull-'+c.id});
 if(!v)return null;
 v.craftOf=c;c.hull=v;c.laneY=c.y;
 v.helm.telegraph=going?4:0;v.helm.course=c.angle||0;
 return v;
};
/* Where she is, from her hull. What strikes her is the craft's to take, by the landing's rules for it (reinforcements.js
   solids: her hull is not struck as well) */
function craftFromHull(sim     ,c     ){
 const v=c.hull,b=v._ch;
 c.x=v.x;c.y=v.y;c.angle=v.angle||0;
 if(b)c.speedNow=b.R[0]*b.vx+b.R[3]*b.vy;
}
/* Her bow where it is now: her stem, `ahead` metres on and `side` across (her lines: half her length and the ramp's
   rake ahead of her middle) */
function craftBow(sim     ,c     ,ahead     ,side     ){
 const v=c.hull,F=S.hullModel&&S.hullModel.FORM[v.shipClass],L=v.hull&&v.hull.H?v.hull.H.L:(c.w||10);
 const a=v.angle||0,ca=Math.cos(a),sa=Math.sin(a),f=L/2+(F?F.rake||0:0)+(ahead||0),s=side||0;
 return{x:v.x+ca*f-sa*s,y:v.y+sa*f+ca*s};
}
/* What her bow draws now (m): her mean draught laden as she is, less her forefoot's rise at her stem (hull.ts FORM fore) */
P.craftBowDraught=function(c     ){
 const v=c.hull,S0=v&&v.hull,F=S.hullModel&&v&&S.hullModel.FORM[v.shipClass];if(!S0)return(c.spec&&c.spec.draft)||.95;
 return Math.max(.05,(S0.h?S0.h.T:S0.T)-(F&&F.fore?F.fore[1]:.85)*S0.C.T);
};
/* Where her middle is when her bow comes to water as shallow as it draws, on her lane at y (the first such place in
   from where she is: a bar if there is one) */
function hullStop(sim     ,c     ,y     ){
 const v=c.hull,F=S.hullModel&&S.hullModel.FORM[v.shipClass],L=v.hull&&v.hull.H?v.hull.H.L:(c.w||10),off=L/2+(F?F.rake||0:0);
 const dr=sim.craftBowDraught(c),line=sim.shoreLine(y);
 for(let x=Math.min(c.x,line-off-1);x<line;x+=.5)if(sim.seaDepth(x+off,y)<=dr)return x;
 return line-off;
}
P.craftBowAt=function(c     ,ahead     ,side     ){return c&&c.hull?craftBow(this,c,ahead,side):{x:c.x+(c.w||10)/2+(ahead||0),y:c.y+(side||0)};};
/* The run in, her coxswain's: true when she has touched down. */
/* Nobody of her crew able to work her: no orders reach her wheel or her engine, which go on as they were last left (a
   boat whose crew are all down runs on, circling with her rudder where it was) */
const manned=(sim     ,v     )=>!v.crew||!v.crew.length||!sim.crewAble||v.crew.some((q     )=>sim.crewAble(q));
P.conRunIn=function(c     ,K     ,stop     ,dt     ){
 const v=c.hull,H0=v.helm,b=v._ch,S0=v.hull;if(!b||!S0||!manned(this,v))return false;
 const u=b.R[0]*b.vx+b.R[3]*b.vy,bow=craftBow(this,c,0,0);
 /* her lane: steered for a point on it a few of her lengths ahead */
 const ly=c.steerY!=null?c.steerY:(c.entry&&c.entry.y!=null?c.entry.y:c.laneY);
 H0.hand=null;H0.course=Math.atan2(ly-v.y,Math.max(15,3*S0.H.L));
 /* the water under her bow, and her draught laden as she is */
 const d=this.seaDepth?this.seaDepth(bow.x,bow.y):9,T=S0.h?S0.h.T:S0.T;
 /* the speed he wants: down to her beaching speed at the rate she stops by where she will ground (the craft's stop: her
    bow where the water is as deep as she draws), or to nothing short of something in his lane (seaborne.js), v^2 =
    v_touch^2 + 2 a s; full throttle while that is more than she has, the engine stopped or astern to come down to it */
 const room=stop+(K.length||S0.H.L)/2-bow.x,vw=Math.sqrt((c._held?0:BM.touch*BM.touch)+2*BM.brake*Math.max(0,room));
 /* past his stop, with nothing in his lane, kept going at a walk until she takes the ground, slow ahead and stopped by
    turns: driven on at her beaching speed she walked a metre and more up the sand and full astern would not bring her
    off again, and on her own way alone she crept in over a bar for a minute */
 const tg=room<=0&&!c._held?(u<1?1:0):u>vw+.4?-3:u>vw+.15?0:u<vw-.4?4:u<vw-.15?2:1;
 H0.telegraph=tg;
 if(c.runAt==null)c.runAt=this.time;
 if(this.time-c.runAt<2)return false;
 /* touched down: her way gone with her keel on the sand; or stopped where her coxswain had to stop her (short of a
    hull or a craft in his lane, or holed on an obstacle); a craft held short of men waits for them, her ramp up */
 const stopped=Math.abs(u)<.2;
 c._still=stopped&&tg>0?(c._still||0)+dt:0;
 /* (and short of a boat still under way, backing off or coming in across his lane: he waits for her to clear, as for
    men, a while (BM.wait); one grounded or stopped there, or one that has not cleared in that time, has him drop his
    ramp short of her, in deep water) */
 const moving=c._held==='craft'&&c._heldBy&&(c._heldBy.state==='BACKING'||c._heldBy.state==='RUN_IN');
 c._waitT=moving?(c._waitT||0)+dt:0;
 if(c._held==='man'||moving&&c._waitT<BM.wait)return false;
 return stopped&&(d<T+.2||room<1.5)||c._still>BM.stuck;
};
/* Her ramp going down and her men off: her heading held as she touched down, her engine stopped while she lies straight
   (held on the sand at slow ahead she walked up it as she lightened, and stranded); swung more than 8 degrees off it by
   the surf (a breaker's run under her quarter, waves.ts), half ahead with her helm over until she is straight again, her
   rudder biting in her screw's race (her coxswain holding her square to the beach, or she broaches). */
P.conHold=function(c     ){
 const v=c.hull,H0=v.helm,S0=v.hull;if(!S0||!manned(this,v))return;
 if(c.touchCourse==null)c.touchCourse=v.angle||0;
 let off=(v.angle||0)-c.touchCourse;off=Math.atan2(Math.sin(off),Math.cos(off));
 if(Math.abs(off)>BM.swing)c._swung=true;else if(Math.abs(off)<BM.swing/3)c._swung=false;
 H0.telegraph=c._swung?2:0;
 H0.hand=null;H0.course=c.touchCourse;
};
/* Off again: full astern, her rudder amidships, until she is afloat with sea room; then about and away for the sea.
   True when she has gone. */
P.conBack=function(c     ,K     ,dt     ){
 const v=c.hull,H0=v.helm,b=v._ch,S0=v.hull;if(!b||!S0||!manned(this,v))return false;
 const u=b.R[0]*b.vx+b.R[3]*b.vy,from=c.from!=null?c.from:BEACH.craft.from;
 if(!c.about){
  H0.telegraph=-3;H0.hand=0;
  const bow=craftBow(this,c,0,0),d=this.seaDepth?this.seaDepth(bow.x,bow.y):9;
  if(d>(S0.h?S0.h.T:S0.T)+.8&&(c.touchX==null||c.x<c.touchX-BM.clear)){c.about=true;H0.hand=null;}
  if(!c.stranded&&this.time-(c.backAt??this.time)>BM.strand&&Math.abs(u)<.1){
   c.stranded=true;
   this.log('LANDING','A '+((K&&K.name)||'landing craft')+' is stranded: she will not come off the beach.');
  }
  return false;
 }
 H0.hand=null;H0.course=Math.PI;H0.telegraph=4;
 return c.x<from-4-S0.H.L;
};
/* Gone: her hull off the battle's water, out past where she came from */
function dropHull(sim     ,c     ){const v=c.hull;if(v){v.departed=true;v.editorRemoved=true;}}
/* Nothing crosses the sea but the craft: the lorry code does not drive them. */
if(baseConvoys)P.updateConvoys=function(dt     ){
 const craft=(this.transports||[]).filter((t     )=>t.landingCraft);
 if(!craft.length)return baseConvoys.call(this,dt);
 this.transports=this.transports.filter((t     )=>!t.landingCraft);
 try{baseConvoys.call(this,dt);}finally{this.transports=this.transports.concat(craft.filter((t     )=>t.state!=='GONE'));}
};

/* The coastal gun, while it and a man to lay it are there: a shell onto the water's edge every so often,
   onto where men and craft are. */
P.stepCoastGun=function(){
 const Lg=this.landing,G=BEACH.gun,gun=Lg.gun;
 if(!gun.alive||this.time<gun.nextAt)return;
 const cm=this.beachFeatures&&this.beachFeatures.casemate,piece=cm&&cm.gun;
 const crew=cm?(Lg.gunCrew||[]).map((id     )=>this.unitById(id)).filter((u     )=>u&&u.alive&&!u.incapacitated&&dist(u,cm)<9):[];
 if(!piece||piece.hp<=0||!crew.length){gun.alive=false;this.log('LANDING','The coastal gun has stopped firing.');return;}
 gun.nextAt=this.time+G.every[0]+this.random()*(G.every[1]-G.every[0]);
 const targets=[...this.units.filter((u     )=>u.team===0&&u.alive&&!u.editorRemoved&&u.x<this.beachCover(u.y)+4),...Lg.craft.filter((c     )=>c.state!=='GONE'&&c.state!=='WAITING'&&c.state!=='SUNK')];
 if(!targets.length)return;
 const t=targets[Math.floor(this.random()*targets.length)];
 const a=this.random()*Math.PI*2,r=Math.sqrt(this.random())*G.spread;
 const at={x:clamp(t.x+CinderDMath.cos(a)*r,1,this.map.w-1),y:clamp(t.y+CinderDMath.sin(a)*r,1,this.map.h-1)};
 const tof=G.tof[0]+this.random()*(G.tof[1]-G.tof[0]);
 (this.incoming??=[]).push({x:at.x,y:at.y,at:this.time+tof,team:1,kind:'gun',scale:G.scale,mission:null,whistleAt:this.time+tof-2.2,whistled:false,from:{x:piece.x,y:piece.y}});   /* (7.264: from its gun, ordnance.js giveDescent) */
 this.sound?.('support-launch',{x:piece.x,y:piece.y,size:G.scale,volume:.85});
 /* A shell on a craft sinks it. */
 for(const c of Lg.craft)if(c.state!=='GONE'&&c.state!=='SUNK'&&Math.hypot(c.x-at.x,c.y-at.y)<4.2)c.pendingHit=(c.pendingHit||[]).concat({at:this.time+tof});
};
/* Their reserve down the causeway, unless it was cut. */
P.stepReserve=function(){
 const R=this.landing.reserve,nS=this.beachSectors||1;
 const raise=(key     ,at0     ,men=BEACH.reserve.men)=>{
  const made=[];
  this.squads.push({key,team:1,type:'ASSAULT',initial:men,index:this.squads.filter((q     )=>q.team===1).length,aggression:.6,flankSign:made.length%2?1:-1,campaignName:'Their reserve'});
  for(let i=0;i<men;i++){
   const role=i===0?'MG':i===men-1?'AT':i===2&&men>5?'MEDIC':'RIFLE';
   made.push(this.newInfantry(1,role,key,this.standable({x:at0.x+(i%3)*1.4,y:at0.y+Math.floor(i/3)*1.4})));
  }
  return made;
 };
 const F=this.beachFeatures,from=F.reserveFrom;
 /* How many: the first beach's two sections, or the defence's own (shore-defence.js). */
 const nR=this.landingReserveSize?this.landingReserveSize():BEACH.reserve.sections;
 if(!R.came&&R.due!=null&&this.time>=R.due){
  R.came=true;
  const made=[];
  for(let s=0;s<nR;s++)made.push(...raise('RESERVE '+(s+1),from[s]||{x:from[0].x,y:from[0].y+s*4}));
  this.resetCommandNet?.();
  this.log('LANDING','Their reserve is coming down '+(F.reserveRoute||'the causeway')+': '+made.length+' men.');
 }
 /* From inland, down each further sector's road: not over the causeway, so not stopped by blowing it. */
 if(nS>1){
  R.inlandDue??=(R.due??BEACH.reserve.at[0]+this.random()*(BEACH.reserve.at[1]-BEACH.reserve.at[0]))+BEACH.reserve.inland[0]+this.random()*(BEACH.reserve.inland[1]-BEACH.reserve.inland[0]);
  if(!R.inlandCame&&this.time>=R.inlandDue){
   R.inlandCame=true;
   const made=[];let serial=nR;
   for(let k=1;k<nS;k++)made.push(...raise('RESERVE '+(++serial),F.inlandFrom[k]));
   /* ...and the garrison's sections that are not in the line, a stretch at a time. */
   const c=BEACH.company(),back=BEACH.garrison(c)-BEACH.lineOf(c);
   for(let k=0;k<nS;k++)for(let j=0;j<back;j++)made.push(...raise('RESERVE '+(++serial),{x:F.backFrom[k].x-j*4,y:F.backFrom[k].y},6));
   this.resetCommandNet?.();
   this.log('LANDING','More of their reserve is coming down the roads from inland: '+made.length+' men.');
  }
 }
};

/* The screen on the ends of the beach (Factions 4.3). Concrete with its seaward side closed is not something a
   bombardment reliably knocks out; what a landing does about a gun firing down the length of the beach is blind
   it: smoke across its slit as the first wave runs in, kept up while the gun is manned. A landing whose
   reconnaissance found the emplacements screens them from the start. One without finds them when they open up
   on the men at the wall, and the smoke it calls takes the better part of a minute to come. */
/* Where a flanking emplacement is, in words: at an end of the beach, or between two companies' stretches. */
function flankWhere(sim     ,f     ){
 const n=sim.beachSectors||1,H=beachH(sim),SH=sectorLen(sim);
 if(f.y<SH*.5&&f.dir>0&&f.y<8)return'at the north end of the beach';
 if(f.y>H-8)return'at the south end of the beach';
 if(f.where)return f.where;
 const k=Math.round(f.y/SH),N=BEACH.sectorNames[n]||[];
 return'between the '+(N[k-1]||'').toLowerCase()+' and '+(N[k]||'').toLowerCase()+' stretches';
}
P.stepLandingScreen=function(){
 const Lg=this.landing,F=this.beachFeatures;
 if(!Lg||!F||!F.flanks||this.time<(Lg.screenLook||0))return;
 Lg.screenLook=this.time+1;
 const sc=Lg.screen??(Lg.screen=F.flanks.map((f     )=>({f,known:!!Lg.prep.recon&&!Lg.prep.partial,next:null,laid:0})));
 const pic=this.picture?this.picture(0):[];
 for(const s of sc){
  const f=s.f;
  if(!this.units.some((u     )=>u.team===1&&u.alive&&Math.abs(u.x-f.x)<3&&Math.abs(u.y-f.y)<3))continue;
  if(!s.known&&pic.some((r     )=>Math.abs(r.x-f.x)<7&&Math.abs(r.y-f.y)<7&&this.time-r.time<20)){
   s.known=true;
   this.log('LANDING','The emplacement '+flankWhere(this,f)+' is firing down the beach: smoke called onto it.');
  }
  if(!s.known)continue;
  if(s.next==null)s.next=Lg.prep.recon&&!Lg.prep.partial?Math.max(this.time,BEACH.waves[0].at+4):this.time+25+this.random()*15;
  if(this.time<s.next)continue;
  s.next=this.time+46+this.random()*10;
  for(let k=0;k<2;k++){
   const d=8+k*9;
   const disc={x:f.x,y:f.y+f.dir*d,cx:f.x+(this.random()-.5)*3,cy:f.y+f.dir*d,r:3,r0:3,r1:10,grow:6,born:this.time,life:62,thrown:true,team:0,screen:true};
   this.smokeAdd('landing',disc.cx,disc.cy,{disc,team:0});
  }
  if(!s.laid)this.log('LANDING','Smoke across the slit of the emplacement '+flankWhere(this,f)+'.');
  s.laid++;
 }
};

/* The ships, once the bombardment has lifted: positions found by their firing, or by the reconnaissance, are
   engaged over open sights one after another (BEACH.ships). */
P.landingPositions=function(){
 const F=this.beachFeatures;if(!F)return[];
 const out=[];
 for(const b of F.boxes)out.push({kind:'box',x:b.x,y:b.y,r:3.5,name:'the pillbox'});
 for(const f of F.flanks||[])out.push({kind:'flank',x:f.x,y:f.y,r:3,name:'the flanking emplacement'});
 for(const p of F.pits)out.push({kind:'pit',x:p.x,y:p.y,r:3,name:'the position in the dunes'});
 if(F.casemate)out.push({kind:'gun',x:F.casemate.x,y:F.casemate.y,r:4.5,name:'the casemate'});
 return out;
};
P.stepShips=function(){
 const Lg=this.landing,B     =BEACH.ships;
 if(!Lg||!Lg.bombard||!Lg.bombard.done||this.time<(Lg.shipLook||0))return;
 const navy=this.landingNavy();
 Lg.shipLook=this.time+1;
 const plotted=(p     )=>!!Lg.prep.recon&&!(Lg.prep.partial&&p.kind==='flank');
 const known=!!Lg.prep.recon;
 const T=Lg.targets??(Lg.targets=this.landingPositions().map((p     ,i     )=>({...p,id:i,known:plotted(p),foundAt:plotted(p)?Lg.started:null,lastFire:-1e9,engaged:0,zone:null})));
 const ships=Lg.ships??(Lg.ships=Array.from({length:this.beachSectors||1},(_,k)=>({k,y:this.beachFeatures.mids[k],mission:null,rounds:0})));
 const r=()=>this.random();
 const red=this.units.filter((u     )=>u.team===1&&u.alive&&!u.incapacitated&&!u.pw);
 const blue=this.units.filter((u     )=>u.team===0&&u.alive&&!u.mounted);
 for(const t of T){
  const crew=red.filter((u     )=>Math.abs(u.x-t.x)<t.r&&Math.abs(u.y-t.y)<t.r);
  t.manned=crew.length;
  if(crew.some((u     )=>this.time-(u.shotAt??-99)<1.2))t.lastFire=this.time;
  if(!t.known&&t.manned&&this.time-t.lastFire<1.5&&r()<B.see[t.kind]){
   t.known=true;t.foundAt=this.time;
   this.log('LANDING','From the ships: '+t.name+' at '+Math.round(t.x)+', '+Math.round(t.y)+' seen firing.');
  }
 }
 /* (Ship to shore) a real destroyer's danger to our own men is where her shells would come down: her beaten zone on the
    ground itself. Her spread is her spotter's reading of her bursts about the point while she fires for effect, along
    her line and across it (2.5 of each: at least 60 m short, 20 m long, 8 m across; 120 m short until he has read any;
    her ranging salvos, 40 to 100 m off by design, made it 150). A shell short by d follows her path drawn back
    by d, coming down at her angle of fall w (her range table's: 1.2 degrees at 1.9 km, its height s tan w (1 - s / R)
    at s before its fall), and bursts where it first meets the ground: on flat sand d short of the point, against a crest
    on the crest's face, below a bluff up on the bluff; one long goes on past. Our men within a burst's reach of any of
    those points (EST twice the burst's own, 2 x 5 k) check her fire. (landing.js's figures had her rounds 3 m from the
    point after adjusting and our men safe 35 m from it; a band of her spread along the line, first tried here, held her
    fire on a bluff over our men on the beach below it, where her shorts would burst on the bluff.) */
 const spread=(v     )=>{const L=(v.battery&&v.battery.log||[]).filter((r     )=>r.effect&&r.qa!=null).slice(-8);if(!L.length)return{a:120,o:20,c:8};
  const sa=Math.sqrt(L.reduce((s     ,r     )=>s+r.qa,0)/L.length),sc=Math.sqrt(L.reduce((s     ,r     )=>s+r.qc,0)/L.length);return{a:Math.max(60,2.5*sa),o:Math.max(20,2.5*sa),c:Math.max(8,2.5*sc)};};
 const GM=S.gunneryModel,NB=GM&&GM.NAT&&GM.NAT.dp,reach=2*5*clamp(2.4*Math.cbrt((NB?NB.burst:3.3)/3.8),.15,6);
 const zoneOf=(v     ,t     )=>{
  const S0=spread(v),key=Math.round(v.x/50)+':'+Math.round(v.y/50)+':'+Math.round(S0.a/5)+':'+Math.round(S0.o/5)+':'+Math.round(S0.c);
  const Z=t.zone??(t.zone={});if(Z[v.id]&&Z[v.id].key===key)return Z[v.id];
  const lx=t.x-v.x,ly=t.y-v.y,L0=Math.hypot(lx,ly)||1,ux=lx/L0,uy=ly/L0;
  const w=(GM&&GM.fallOf&&GM.fallOf(this,'dp',L0))||.02,tw=Math.tan(w),zt=this.heightAt(t.x,t.y),pts=[];
  for(let d=-S0.o;d<=S0.a;d+=5){
   for(let s=Math.min(L0-60,d+300);s>=d-60;s-=2){
    const x=t.x-s*ux,y=t.y-s*uy,ds=s-d;
    if(zt+ds*tw*(ds>0?1-ds/L0:1)<=this.heightAt(x,y)){pts.push({x,y});break;}
   }
  }
  return Z[v.id]={key,pts,r:reach+S0.c};
 };
 /* Inside her zone our men may accept her fire, by the battle's own rule for supporting fire (fire-support.js): a commander
    whose men are pinned accepts risk he would otherwise refuse, but not inside about half the danger distance. So she
    holds if any of ours is within 0.55 of a burst's reach of where her shorts would come down; between that and the
    reach she fires ('dc', danger close) if some of ours within 140 m of the point have their heads down. */
 const near=(v     ,t     ,k     )=>{const z=zoneOf(v,t),r=z.r*k;return blue.some((u     )=>z.pts.some((p     )=>Math.abs(u.x-p.x)<r&&Math.abs(u.y-p.y)<r&&Math.hypot(u.x-p.x,u.y-p.y)<r));};
 const close=(t     )=>{const nv=navy&&navy.length?navy.reduce((a     ,n     )=>Math.abs(n.v.y-t.y)<Math.abs(a.v.y-t.y)?n:a).v:null;
  if(!nv)return blue.some((u     )=>dist(u,t)<B.danger);
  if(near(nv,t,.55))return true;
  if(!near(nv,t,1))return false;
  return this.units.some((u     )=>u.alive&&u.team===0&&!u.mounted&&dist(u,t)<140&&u.suppression>.45)?'dc':true;};
 for(const sh of ships){
  let m=sh.mission;
  if(m&&(!m.t.manned||close(m.t)===true||m.left<=0)){
   if(m.left>0&&close(m.t)===true)this.log('LANDING','The ships check fire on '+m.t.name+': our men are too close to it.');
   /* (Ship to shore) her guns stopped */
   const nv0=navy&&navy.find((n     )=>n.k===sh.k);if(nv0){this.shoreMission(nv0.v,null);if(nv0.v.battery)nv0.v.battery.hold=true;}
   sh.mission=m=null;
  }
  if(!m){
   /* The next: what is firing now, in this ship's stretch first, then anything found. */
   const cand=T.filter((t     )=>t.known&&t.manned&&close(t)!==true&&!ships.some((o     )=>o!==sh&&o.mission&&o.mission.t===t))
    .map((t     )=>({t,s:(this.time-t.lastFire<B.fresh?100:0)+(t.kind==='gun'?30:0)-Math.abs(t.y-sh.y)*.25-t.engaged*15}))
    .sort((a     ,b     )=>b.s-a.s)[0];
   if(!cand)continue;
   const t=cand.t,again=t.engaged>0,L=again?B.relay:t.foundAt!=null&&known&&t.foundAt<=Lg.started+1?B.layKnown:B.lay;
   t.engaged++;
   sh.mission=m={t,left:B.rounds[0]+Math.floor(r()*(B.rounds[1]-B.rounds[0]+1)),fired:0,nextAt:this.time+L[0]+r()*(L[1]-L[0])};
   continue;
  }
  /* (Ship to shore) a real destroyer off this stretch: once her laying time is up she is given the target, and fires
     on it with her own guns, ranged by her own spotter, until its rounds are spent; checked if our men come close */
  const nv=navy&&navy.find((n     )=>n.k===sh.k);
  if(nv){
   const Bt=nv.v.battery;
   if(!m.given){if(this.time<m.nextAt)continue;m.given=true;m.salvo0=Bt?Bt.salvo:0;this.shoreMission(nv.v,{x:m.t.x,y:m.t.y,every:S.shipToShoreModel.every,spread:30,name:m.t.name});
    if(close(m.t)==='dc')this.log('DANGER CLOSE','A destroyer fires on '+m.t.name+' inside her safety distance: our men in front of it are pinned.');else this.log('LANDING','A destroyer is firing on '+m.t.name+'.');continue;}
   const fired=Bt?Bt.fired.filter((f     )=>f.order&&f.order.mission===(Bt.shore&&Bt.shore.id)).reduce((a     ,f     )=>a+f.guns,0):0;
   Lg.shipRounds=(Lg.shipRounds||0)+Math.max(0,fired-(m.fired||0));m.fired=fired;m.left=Math.max(0,m.left0??(m.left0=m.left))-fired;
   if(m.left<=0||!Bt||!Bt.shore){this.shoreMission(nv.v,null);if(Bt)Bt.hold=true;sh.mission=null;}
   continue;
  }
  if(this.time<m.nextAt)continue;
  m.nextAt=this.time+B.every[0]+r()*(B.every[1]-B.every[0]);
  const err=m.fired<B.adjust&&m.t.engaged<=1?B.error.first:B.error.after;
  const a=r()*Math.PI*2,e=Math.sqrt(-2*CinderDMath.ln(Math.max(1e-9,r())))*err*.7;   // a circular normal, err its spread
  const at={x:clamp(m.t.x+CinderDMath.cos(a)*e,this.beachCover(m.t.y)+2,this.map.w-2),y:clamp(m.t.y+CinderDMath.sin(a)*e,2,this.map.h-2)};
  const tof=B.tof[0]+r()*(B.tof[1]-B.tof[0]);
  (this.incoming??=[]).push({x:at.x,y:at.y,at:this.time+tof,team:0,kind:'gun',scale:B.scale,mission:null,whistleAt:this.time+tof-.8,whistled:false,ship:true});
  if(!m.fired)this.log('LANDING','A destroyer is firing on '+m.t.name+'.');
  m.fired++;m.left--;Lg.shipRounds=(Lg.shipRounds||0)+1;
 }
};

/* (Ship to shore) The ships off the beach: a destroyer off each stretch of it, 1.8 km out, close inshore as destroyers came
   to fire on a beach's strongpoints, and inside the camera's 2.6 km (the sea runs on past the map's edge and deepens
   there: some 18 m), steaming slowly north along it, her battery given the landing's targets
   (gunnery.ts shoreMission): her guns, her shells, her spotter's. S.shipToShoreModel.on false: none (landing.js's own figures,
   as before). */
S.shipToShoreModel=S.shipToShoreModel||{on:true,off:1800,knots:2,every:4};
P.landingNavy=function(){
 const Lg=this.landing,M=S.shipToShoreModel;
 if(!Lg||!M||M.on===false||!this.launchShip||!this.shoreMission||!S.gunneryModel)return null;
 if(Lg.navy)return Lg.navy;
 const mids=this.beachFeatures&&this.beachFeatures.mids||[this.map.h/2];
 Lg.navy=mids.map((y     ,k     )=>{const v=this.launchShip('destroyer',{x:-M.off,y,heading:-Math.PI/2,speed:M.knots,team:0,name:'Destroyer '+(k+1)});return v?{k,v,m:null,prelay:true}:null;}).filter(Boolean);
 return Lg.navy;
};
/* A mission's worth of the bombardment for one destroyer: the next of her stretch's targets, blind onto the dune band
   from the chart for effect, or a position the reconnaissance plotted, ranged and adjusted (EST: six salvos for effect
   on each, then the next) */
P.navyBombard=function(navy     ){
 const Lg=this.landing,bb=Lg.bombard,F=this.beachFeatures,SH0=this.beachSectorH||this.map.h,M=S.shipToShoreModel;
 let shells=0;
 for(const n of navy){
  const B=n.v.battery;if(!B)continue;
  /* (she comes into the battle in action: her guns laid on her first target before it opened, not swung there now) */
  if(n.prelay&&B.order&&n.v._ch){const W=[0,0];for(const mt of B.mounts){S.gunneryModel.wantOf(n.v._ch,B.order.az,B.order.el,W);mt.train=W[0];mt.elev=W[1];}n.prelay=false;}
  shells+=B.fired.reduce((a     ,f     )=>a+(f.t>=Lg.started?f.guns:0),0);
  if(n.m&&B.shore&&B.salvo-n.m.salvo0<n.m.n)continue;
  const y0=F.mids[n.k]-SH0/2,y1=F.mids[n.k]+SH0/2;
  let aim=null;
  if(bb.known){const list=[...F.boxes,...F.pits,...(Lg.prep.partial?[]:F.flanks||[]),F.casemate].filter(p=>p&&p.y>=y0-10&&p.y<=y1+10);if(list.length)aim=list[Math.floor(this.random()*list.length)];}
  if(!aim){const D=F.dunes,y=Math.max(8,Math.min(this.map.h-8,y0+this.random()*(y1-y0)));aim={x:(D.relative?this.beachCover(y):0)+D.blind[0]+this.random()*(D.blind[1]-D.blind[0]),y};}
  this.shoreMission(n.v,{x:aim.x,y:aim.y,every:M.every,spread:40,effect:!bb.known,name:aim.name||'the dunes'});
  n.m={salvo0:B.salvo,n:bb.known?9:6};
 }
 bb.shells=shells;
};
/* The bombardment: onto the dune line — onto where they are, if the reconnaissance found them — until
   the first ramps go down, and a few seconds after. */
P.stepBombardment=function(){
 const Lg=this.landing,B=BEACH.bombard,bb=Lg.bombard;
 if(!bb||bb.done)return;
 if(bb.liftAt==null&&Lg.craft.some((c     )=>c.wave===0&&(c.state==='UNLOADING'||c.state==='BACKING'||c.state==='SUNK')))bb.liftAt=this.time+B.lift;
 const navy=this.landingNavy();
 if(bb.liftAt!=null&&this.time>=bb.liftAt){
  bb.done=true;
  if(navy)for(const n of navy){this.shoreMission(n.v,null);if(n.v.battery)n.v.battery.hold=true;n.m=null;}
  this.log('LANDING','The bombardment lifts: '+bb.shells+' shells onto the '+(bb.known?'positions the reconnaissance found':'dunes')+'.');return;}
 if(navy){this.navyBombard(navy);return;}
 if(this.time<bb.nextAt)return;
 /* A larger landing brings more ships: the same weight of fire on each stretch of the beach. */
 bb.nextAt=this.time+(B.every[0]+this.random()*(B.every[1]-B.every[0]))/(this.beachSectors||1);
 const F=this.beachFeatures;
 let aim;
 if(bb.known){const list=[...F.boxes,...F.pits,...(this.landing.prep.partial?[]:F.flanks||[]),F.casemate].filter(Boolean);aim=list[Math.floor(this.random()*list.length)];}
 else{
  /* Blind, it falls on the band where positions would be: on a generated coast, that band measured from the cover. */
  const D=F.dunes,rx=this.random(),y=8+this.random()*(beachH(this)-16);
  aim={x:(D.relative?this.beachCover(y):0)+D.blind[0]+rx*(D.blind[1]-D.blind[0]),y};
 }
 const a=this.random()*Math.PI*2,r=Math.sqrt(this.random())*(bb.known?B.spread.known:B.spread.blind);
 const at={x:clamp(aim.x+CinderDMath.cos(a)*r,this.beachCover(aim.y)+3,this.map.w-2),y:clamp(aim.y+CinderDMath.sin(a)*r,2,this.map.h-2)};
 const tof=B.tof[0]+this.random()*(B.tof[1]-B.tof[0]);
 (this.incoming??=[]).push({x:at.x,y:at.y,at:this.time+tof,team:0,kind:'gun',scale:B.scale,mission:null,whistleAt:this.time+tof-1.4,whistled:false});
 bb.shells++;
};

P.step=function(dt     ){
 baseStep.call(this,dt);
 const Lg=this.landing;
 if(!Lg||this.result)return;
 this.stepBombardment();
 this.stepShips();
 this.stepLandingScreen();
 this.stepLanding(dt);
 this.stepCoastGun();
 this.stepReserve();
 if(Math.floor(this.time*2)!==Math.floor((this.time-dt)*2))this.stepSand();
 for(const c of Lg.craft)if(c.pendingHit&&c.pendingHit.length&&c.pendingHit[0].at<=this.time){c.pendingHit.shift();c.hp-=BEACH.craft.hp*.9;}
};
/* A man in the water stands up in it: nobody lies down in the surf with a rifle. */
P.thinkUnit=function(u     ){
 baseThink.call(this,u);
 if(!this.shore||!u||!u.alive||u.vehicle)return;
 if(this.seaDepth(u.x,u.y)>.35){if((this.postureWant?this.postureWant(u):u.posture)==='prone')u.posture='crouch';if(this.seaDepth(u.x,u.y)>.6)u.posture='stand';}
};
/* ---- the sand (Factions 4.3) ---------------------------------------------------------------------------

   Everything a man does under fire was written for a field: pinned, he goes flat and waits for it to ease; a
   wounded man puts his own dressing on; a casualty is dragged away from the enemy, to the casualty point at
   the start line; a man whose section has gone joins whichever is nearest; smoke is used to get back out of
   the open. On a beach every one of those leads back into the sea. Traced, an unprepared company lost every
   man it put ashore without one of them reaching the wall: they were lying on the sand waiting for fire that
   never eased, dressing their own wounds in it, and dragging their wounded back into the surf to a casualty
   point that was in the water.

   What men were trained to do on a beach — and what the ones who lived did — is the opposite. The wall is the
   only cover there is and it is forward. Pinned on the sand, a man goes down, and gets up again in a few
   seconds and runs for the next few metres, and goes down again: the rush, timed so that a gunner who has seen
   him get up has not got onto him before he is down. Some men freeze, and lie there; a leader near them gets
   them up. Care under fire is a tourniquet and nothing else: a dressing is put on at the wall. The wounded go
   forward with whoever drags them — to the wall — and so do the men whose sections have gone.

   Figures are drill and what men remember, not measurement. */
const SAND={
 up:[2.5,4.5],      // seconds of a rush
 down:[2,5],        // seconds flat between rushes, and a few more the heavier the fire
 heavy:4,           // ...at full suppression
 freeze:.14,        // chance at each rush that a man with no leader near him stays down
 freezeFor:[6,16],
 leader:14,         // metres within which his section leader gets him up
 step:[6,11]        // metres a rush covers, where the wall is further than that
};
S.sandModel=SAND;
const onSand=(sim     ,u     )=>!!(sim.landing&&u.team===0&&u.alive&&!u.incapacitated&&!u.mounted&&u.landedAt!=null&&
 u.x<sim.beachCover(u.y)-2.2&&sim.seaDepth(u.x,u.y)<.6);
const wallFoot=(sim     ,y     )=>{const yy=clamp(y,8,beachH(sim)-8);return sim.standable({x:sim.beachCover(yy)-1.6,y:yy});};
S.beachWallFoot=wallFoot;
const baseReflex=P.reflex;
if(baseReflex)P.reflex=function(u     ){
 if(!onSand(this,u)||u.dragging!=null||u.carryingFor!=null||u.manual||this.forcedMan?.(u))return baseReflex.call(this,u);
 const M=S.soldierModel||{pinned:.7,unpinned:.45};
 const pinned=u.pinned?u.suppression>M.unpinned:u.suppression>M.pinned;
 let R=u.sand;
 if(!pinned&&!R)return baseReflex.call(this,u);
 const r=()=>this.random();
 /* Pinned for the first time on this stretch: he goes flat first. */
 if(!R)R=u.sand={up:false,until:this.time+SAND.down[0]+r()*(SAND.down[1]-SAND.down[0])+u.suppression*SAND.heavy};
 if(R&&R.up){
  if(this.time<R.until&&u.path.length){u.posture='stand';u.slotPace='sprint';u.pinned=false;u.intent='Up and running for the wall';return true;}
  /* Down again: for longer the heavier it is. */
  R.up=false;R.until=this.time+SAND.down[0]+r()*(SAND.down[1]-SAND.down[0])+u.suppression*SAND.heavy;
  const lead=this.sectionLeader?this.sectionLeader(u.squad):null;
  if(!(lead&&lead!==u&&dist(lead,u)<SAND.leader)&&r()<SAND.freeze)R.until+=SAND.freezeFor[0]+r()*(SAND.freezeFor[1]-SAND.freezeFor[0]);
  /* Mates 6.9 (mates-section.js, mateSandModel): pinned only if the fire would pin him; true when off, as before. */
  u.path=[];u.posture='prone';u.pinned=this.mateSandDown?this.mateSandDown(u,pinned):true;u.intent='Down on the sand';
  return true;
 }
 if(R&&this.time<R.until){
  u.path=[];u.posture='prone';
  /* ...and lying there, the flag follows the fire as the reflex reads it (nothing when off) */
  if(this.mateSandLie)this.mateSandLie(u,pinned);
  u.intent=R.until-this.time>SAND.down[1]+SAND.heavy?'Lying on the sand, not moving':'Down on the sand: up again in a moment';
  return true;
 }
 /* Up. To the wall if it is close; otherwise a rush's worth of the way, to the next thing that is any cover. */
 const to=wallFoot(this,u.y),far=dist(u,to),step=SAND.step[0]+r()*(SAND.step[1]-SAND.step[0]);
 let dest=to;
 if(far>step+4){
  const k=step/far;dest=this.standable({x:u.x+(to.x-u.x)*k,y:u.y+(to.y-u.y)*k});
 }
 u.path=this.pathTo(u,dest);
 if(!u.path.length){u.sand=null;return baseReflex.call(this,u);}
 u.goal=dest;u.posture='stand';u.slotPace='sprint';u.pinned=false;
 u.sand={up:true,until:this.time+SAND.up[0]+r()*(SAND.up[1]-SAND.up[0])};
 u.intent='Up and running for the wall';
 return true;
};
/* Off the sand, he is himself again. */
const baseThinkSand=P.thinkUnit;
P.thinkUnit=function(u     ){
 if(u&&u.sand&&!onSand(this,u))u.sand=null;
 return baseThinkSand.call(this,u);
};
/* Care under fire: on the sand, a tourniquet and nothing else, and the man who cannot go on is dragged
   forward to the wall. */
const baseCare=P.casualtyCare;
if(baseCare)P.casualtyCare=function(u     ){
 if(!onSand(this,u))return baseCare.call(this,u);
 const r=baseCare.call(this,u);
 if(r&&u.treating!=null&&u.treatTier&&!/ourniquet/i.test(u.treatTier)){
  const patient=this.unitById(u.treating);
  u.treating=null;u.treatTier=null;u.treatWound=null;u.treatUntil=0;
  if(patient&&patient!==u&&!patient.dead&&(patient.incapacitated||patient.vitals&&patient.vitals.legs>.55)&&this.beginDrag&&this.beginDrag(u,patient))return true;
  return false;
 }
 return r;
};
const baseDragTo=P.dragDestination;
if(baseDragTo)P.dragDestination=function(u     ,patient     ){
 if(this.landing&&u&&u.team===0&&patient&&patient.x<this.beachCover(patient.y)-2.2&&!u.aidPostOverride){
  const p=wallFoot(this,patient.y);
  return{x:p.x,y:p.y,cover:true};
 }
 return baseDragTo.call(this,u,patient);
};
/* No building on the beach: the engineers' work there is the wire and the mines (mines.js). */
const baseWork=P.engineerWork;
if(baseWork)P.engineerWork=function(u     ){
 if(this.landing&&u.team===0&&u.x<this.beachCover(u.y)+1)return false;
 return baseWork.call(this,u);
};
/* A man whose section has gone joins one ashore, never one behind him in the water. */
P.stepSand=function(){
 for(const u of this.units){
  if(u.team!==0||!u.rejoining||!u.alive||u.mounted)continue;
  const mates=this.units.filter((v     )=>v.alive&&v!==u&&v.squad===u.rejoining&&!v.mounted);
  if(!mates.length)continue;
  const cx=mates.reduce((a     ,v     )=>a+v.x,0)/mates.length;
  if(cx<u.x-3&&u.x<this.beachCover(u.y)+30){u.rejoining=null;u.path=[];u.slotMoved=true;}
 }
};

/* On a beach the casualty point is at the foot of the sea wall, level with where the man went down —
   the only place on the sand the dunes cannot see — not at the water's edge the company started from. */
const baseCcp=P.collectionPoint,baseAidSite=P.aidSiteFor;
P.collectionPoint=function(team     ,near     ){
 if(this.landing&&team===0){const y=clamp(near?near.y:this.beachFeatures.aidY,8,beachH(this)-8);return this.standable({x:this.beachCover(y)-2.2,y});}
 return baseCcp?baseCcp.call(this,team,near):null;
};
if(baseAidSite)P.aidSiteFor=function(team     ){
 if(!this.landing||team!==0)return baseAidSite.call(this,team);
 const hurt=this.units.filter((u     )=>u.team===0&&!u.dead&&u.incapacitated&&!u.editorRemoved&&!u.mounted);
 const own=this.units.filter((u     )=>u.team===0&&u.alive&&!u.mounted);
 const who=hurt.length?hurt:own;if(!who.length)return null;
 const y=clamp(who.reduce((s     ,u     )=>s+u.y,0)/who.length,12,beachH(this)-12);
 /* Along the wall, not out from it: the rows lie in its lee. */
 const p=this.standable({x:this.beachCover(y)-2.4,y});
 return{x:p.x,y:p.y,angle:Math.PI/2,why:'in the lee of the sea wall, the only cover on the beach'};
};
/* Sections still at sea are not the company's to task. */
P.companySections=function(team     ){
 const out=baseSections.call(this,team);
 if(!this.landing||team!==0)return out;
 /* A section that has just come ashore is where its craft put it down — the plan says where that is —
    until its first report from the beach says otherwise: the last one it sent was from the assembly
    area, before it got into the craft. */
 const co=this.companyNode?this.companyNode(0):null;
 for(const q of out){
  const c=this.landing.craft.find((c     )=>c.squad===q.key);
  if(!c||c.touchdownAt==null)continue;
  const r=co&&co.readiness&&co.readiness[q.key];
  if(!r||!(r.time>c.touchdownAt+2)){
   /* ...and as strong as the men who went into its craft, not the empty report it sent from inside it. */
   const men=this.units.filter((u     )=>u.squad===q.key&&!u.dead&&!u.incapacitated&&(u.alive||u.mounted)).length;
   Object.assign(q,{at:{x:this.shoreLine(c.y)+3,y:c.y},men,pressure:0,ammo:1,status:null});
  }
 }
 return out.filter((q     )=>this.units.some((u     )=>u.squad===q.squad.key&&u.alive&&!u.mounted));
};

/* How it ends. */
P.resolveObjectives=function(dt     ){
 const Lg=this.landing;
 if(!Lg||this.aftermath)return baseResolve.call(this,dt);
 if(this.result)return;
 /* Who holds which objective, as the ordinary rules count it (operations.js) — but not who wins: a
    landing is not decided on points. */
 const R=S.sectorRadius||12;
 for(const p of this.sectors){
  const counts=[0,0];
  for(const u of this.units)if(u.alive&&!u.pw&&dist(u,p)<R)counts[u.team]++;
  if(counts[0]&&!counts[1])p.control=clamp(p.control+dt/12,-1,1);else if(counts[1]&&!counts[0])p.control=clamp(p.control-dt/12,-1,1);
  p.contested=counts[0]>0&&counts[1]>0;
  if(p.control>=1)p.owner=0;if(p.control<=-1)p.owner=1;
  if(p.owner>=0&&!p.contested)this.sectorScore[p.owner]+=dt*(p.weight||1);
 }
 const redUp=this.units.filter((u     )=>u.team===1&&u.alive&&!u.incapacitated&&!u.pw).length;
 const ours=(s     )=>s.owner===0&&!s.contested;
 /* The draws: the ways off the beach. One stretch is won with its draw and one other objective. A longer beach is
    won with half its draws or more and the whole of the sea wall: a way off the beach, and nobody of ours left
    lying on the sand in front of a wall that is still theirs. */
 const draws=this.sectors.filter((s     )=>s.beachRole==='exit');
 const walls=this.sectors.filter((s     )=>s.beachRole==='wall');
 const draw=draws[0];
 const held=this.sectors.filter(ours).length,drawsHeld=draws.filter(ours).length,nS=draws.length||1;
 const need=Math.ceil(nS/2);
 const won=nS===1?drawsHeld>=1&&held>=2:drawsHeld>=need&&walls.every(ours);
 if(won){Lg.heldSince??=this.time;}else Lg.heldSince=null;
 const word=this.beachExitWord();
 if(Lg.heldSince!=null&&this.time-Lg.heldSince>=BEACH.hold||redUp===0&&Lg.landed>0){
  this.result='VICTORY';this.endReason=nS===1?'The company is ashore: the '+word+' and the ground above the beach are ours':
   'The landing is ashore: '+drawsHeld+' of the '+nS+' '+word+'s and the ground above them are ours';return;
 }
 /* Not called off (BEACH, above): it fails only when there is nobody left on his feet ashore — killed,
    wounded or taken — and nobody left at sea to send in. */
 const fought=this.units.filter((u     )=>u.team===0&&!u.mounted&&(u.landedAt!=null||u.dead||u.incapacitated));
 const downAshore=fought.filter((u     )=>u.dead||u.incapacitated).length;
 const standing=this.units.filter((u     )=>u.team===0&&u.alive&&!u.incapacitated&&!u.pw&&!u.mounted&&u.landedAt!=null).length;
 const toCome=Lg.craft.some((c     )=>c.men.length&&c.state!=='SUNK'&&c.state!=='GONE');
 if(Lg.landed>0&&!standing&&!toCome){
  const taken=this.units.filter((u     )=>u.team===0&&u.pw).length;
  this.result='DEFEAT';this.endReason='The landing has failed: nobody is left on his feet ashore — '+downAshore+' of the '+fought.length+' men who went onto the beach are down'+(taken?', '+taken+' taken prisoner':'');return;
 }
 if(this.time>=this.operationLimit){
  /* Men still ashore at the end of the day are a beachhead, if not a landing won: they are still there. */
  if(standing){this.result='DRAW';this.endReason='The day ends with '+standing+' men still ashore and fighting'+(nS>1?', '+drawsHeld+' of '+nS+' '+word+'s ours':draw&&ours(draw)?'':', the '+word+' still theirs')+': a beachhead, not the landing won';}
  else{this.result='DEFEAT';this.endReason='The landing has failed: the day ends with nobody of ours on his feet ashore';}
 }
};
/* What the ways off this beach are called: draws, gullies, causeways, slipways. */
P.beachExitWord=function(){return this.beachFeatures&&this.beachFeatures.exitWord||'draw';};
/* It is not given up on points or when a side has lost some men: it is fought out. */
if(baseBreak)P.checkBreakOff=function(){if(this.landing)return;return baseBreak.apply(this,arguments);};
if(baseCulm)P.checkCulmination=function(){if(this.landing)return;return baseCulm.apply(this,arguments);};
/* ...and it ends when it is decided. There is no withdrawal to a start line that is the sea: a landing that
   has failed is over, and whoever is still ashore is taken off by the craft that can get in; one that has
   succeeded is the company ashore, which is the whole of what it was for. */
const baseAfter=P.aftermathApplies;
if(baseAfter)P.aftermathApplies=function(){return this.landing?false:baseAfter.call(this);};

/* The foot of the cover a metre and a half out, at a stretch of it, kept off the ends of the beach. */
const wallFoot1=(sim     ,y     )=>{const yy=clamp(y,8,beachH(sim)-8);return sim.standable({x:sim.beachCover(yy)-1.5,y:yy});};
/* The company planner. Ours: off the sand as fast as the water lets them — straight up the beach from
   where the craft put them down to the foot of the sea wall, which is the only cover there is; nobody is
   tasked to fight from the open sand. From the wall, the ordinary attack (ai-company.js planSeize) on
   the objectives in order: the sea wall itself, the draw, the village. */
function landingPlan(           team     ,free     ,picture     ,tasks     ,why     ,stance     ){
 const task=S._newTask,F=this.beachFeatures,cover=(y     )=>this.beachCover(y);
 /* The fire plan: while the waves run in and the sections cross the sand, the company's own mortars
    work over the positions it knows of in the dunes — the ones nearest where its men are landing — which
    is most of what a reconnaissance is for. Without one, they fire on what the first waves find. */
 if(this.requestFire&&this.estimateNear){
  const reach=F.dunes.fire,rel=!!F.dunes.relative;
  const known=picture.filter((r     )=>this.time-r.time<600&&r.x>cover(r.y)&&r.x<(rel?cover(r.y):0)+reach);
  const near=free.length?free:[{at:{x:F.firstX,y:F.aidY}}];
  let best=null,score=-1;
  for(const r of known){
   const est=this.estimateNear(picture,r,14);
   const d=Math.min(...near.map((q     )=>Math.abs(q.at.y-r.y)));
   const sc=est.men*3-d*.05;
   if(sc>score){score=sc;best={r,est};}
  }
  if(best)this.requestFire(team,{x:best.r.x,y:best.r.y,name:'the dunes'},{...best.est,men:Math.max(best.est.men,3)});
 }
 /* Off the sand to the wall — while the beach is still being fought over. Once it has gone quiet (nothing of theirs seen
    or reported for a minute, and the wall ours along its whole length), a section still on the sand goes on to the
    objectives with the rest; it does not walk up to the wall first and wait there to be told. A company's last
    sections were sent up to the wall for ten minutes after the last shot, tending their wounded on the way, and the
    draw was never taken (Shores 5.9). */
 const walls=this.sectors.filter((s     )=>s.beachRole==='wall');
 const quiet=walls.length&&walls.every((s     )=>s.owner===team&&!s.contested)&&!picture.some((r     )=>this.time-r.time<60);
 const onSand=quiet?[]:free.filter((q     )=>q.at.x<cover(q.at.y)-5);
 const cn=this.beachCoverName();
 /* The foot of the wall opposite the section, up our lane if it is near — or the nearest stretch of it that is
    not behind ground we know is mined (a section sent to a point behind a minefield waits on its engineer to prod
    a lane to it, on the open sand). The briefing asked the same (beachWallPoint). */
 for(const q of onSand){
  const wp=this.beachWallPoint(q.at.y),y=wp.y,cv=cover(y);
  /* By bounds while they are being fired on, at a run when they are not — as the briefing (above) says. */
  tasks[q.key]=task('MOVE',this.standable({x:cv-1.5,y}),{reason:wp.lane?'Off the sand: up the lane to '+cn:'Off the sand: up to '+cn,pace:'sprint',pressOn:true,bound:'auto',
   label:cn,face:{x:cv+40,y}});
 }
 if(onSand.length)why.push(onSand.length+' section'+(onSand.length>1?'s':'')+' crossing the sand to the wall');
 const up=free.filter((q     )=>!onSand.includes(q));
 if(!up.length)return;
 const posture=this.forcePosture?.[team]||'NORMAL';
 const canAttack=stance.attackRatio<Infinity&&posture==='NORMAL';
 /* Each company in its own sector: the sea wall, then its draw, then its village. */
 const nS=this.beachSectors||1;
 for(let k=0;k<nS;k++){
  const group=nS===1?up:up.filter((q     )=>sectorAt(this,q.at.y)===k);
  if(!group.length)continue;
  const mine=this.sectors.filter((s     )=>(s.beachSector||0)===k);
  const byRole=(b     )=>mine.find((s     )=>s.beachRole===b);
  const order=[byRole('wall'),byRole('exit'),byRole('inland')].filter(Boolean);
  if(!order.length)continue;
  const next=order.find(s=>!(s.owner===0&&!s.contested))||order[order.length-1];
  const mission={type:'SEIZE',objectives:[{id:next.id,x:next.x,y:next.y,r:S.sectorRadius||12,weight:1,owner:next.owner,name:next.name}]};
  const men=group.reduce((s     ,q     )=>s+q.men,0)||1;
  const centre={x:group.reduce((s     ,q     )=>s+q.at.x*q.men,0)/men,y:group.reduce((s     ,q     )=>s+q.at.y*q.men,0)/men};
  /* From the wall (Beachhead 4.6), at once: each section in the lee of the wall goes for the position in the dunes
     in front of it — the nearest one nobody else has — through the nearest way through the wall, while the rest of
     the company goes for the draw. The ordinary plan took them one at a time, the whole company's weight on one pit
     and then on the next, and a company with the defence down to four men took three and a half minutes to get off
     the beach, which is how long the enemy's reserve took to come down the road. */
  let rest=group;
  if(canAttack){
   const co=this.companyNode(team),D=co?(co.dunes??={}):{};
   const posts=this.dunePositions(picture,k);
   const lee=group.filter((q     )=>q.at.x>=cover(q.at.y)-6&&q.at.x<=cover(q.at.y)+8||D[q.key]);
   const used=new Set(),claimed=new Set(),atGap=new Map();
   /* A section already going for a position keeps it while there is still anybody reported there. */
   for(const q of lee){
    const was=D[q.key];if(!was)continue;
    const p=posts.find((p     )=>!claimed.has(p)&&dist(p,was.at)<12);
    if(!p){delete D[q.key];continue;}
    claimed.add(p);used.add(q.key);tasks[q.key]=was;
   }
   for(const p of posts.filter((p     )=>!claimed.has(p)&&!this.shipsWork(p)).sort((a     ,b     )=>Math.min(...lee.map((q     )=>dist(q.at,a)))-Math.min(...lee.map((q     )=>dist(q.at,b))))){
    const q=lee.filter((q     )=>!used.has(q.key)&&dist(q.at,p)<BEACH.dunesReach).sort((a     ,b     )=>dist(a.at,p)-dist(b.at,p))[0];
    if(!q)continue;
    used.add(q.key);claimed.add(p);
    const g=this.beachExit(p.y,k),m=atGap.get(g)||0;atGap.set(g,m+1);
    /* Two sections going through one gap form up either side of it, not in one knot at its mouth. */
    const fy=g+(m%2?1:-1)*(m?6+Math.floor(m/2)*5:0)+(m===0&&p.y!==g?Math.sign(p.y-g)*3:0);
    const t=task('ATTACK',this.standable({x:p.x,y:p.y}),{objectiveId:'dune:'+q.key+':'+Math.round(this.time),label:'the position at '+(this.gridOf?this.gridOf(p):Math.round(p.x)+','+Math.round(p.y)),
     assembleAt:wallFoot1(this,fy),reason:'From the wall: assault the position in front of us, through the gap',face:{x:p.x,y:p.y}});
    D[q.key]=t;tasks[q.key]=t;
   }
   for(const key in D)if(!group.some((q     )=>q.key===key))delete D[key];
   if(used.size){why.push(used.size+' section'+(used.size>1?'s':'')+' assaulting the positions in front of them from the wall');rest=group.filter((q     )=>!used.has(q.key));}
  }
  if(rest.length)this.planSeize(team,mission,rest,picture,tasks,why,stance,canAttack,centre,posture);
  /* A base of fire is the wall, not the open sand in front of it: the ground with the best view of the dunes is the
     beach, and the plan put sections out on it — one at the water's edge — to fire over the heads of the men at the
     wall. They fire from the wall, over it. */
  for(const q of rest){
   const t=tasks[q.key];
   if(!t||t.type!=='SUPPORT'||t.at.x>=cover(t.at.y)-2.5)continue;
   const aim=t.target||t.at;
   t.at=wallFoot1(this,aim.y);
  }
  /* From the wall (Beachhead 4.6): the form-up point for an assault on the dunes is the foot of the wall at the way
     through it nearest what is being attacked — in its lee, which the dunes cannot see, twenty or thirty metres
     from the positions — not a flank found off the ground somewhere along the beach. A section at the wall was sent
     ninety metres along the sand to come at a pit from the side, and back again. */
  for(const q of rest){
   const t=tasks[q.key];
   if(!t||t.type!=='ATTACK'||t.goNow||q.at.x>cover(q.at.y)+4||t.at.x<cover(t.at.y)||t.at.x>cover(t.at.y)+60)continue;
   const g=this.beachExit(t.at.y,k);
   t.via=undefined;t.assembleAt=this.standable({x:cover(g)-1.5,y:g});
   if(!/foot of the wall/.test(t.reason||''))t.reason=(t.reason||'Assault').replace(/ from the flank.*$/,'')+' from the foot of the wall, through the gap';
  }
 }
}
/* Whether a place in the dunes is the ships' to deal with yet (Factions 4.3's destroyers, BEACH.ships): a position
   they know of, still manned, that they have not yet had two goes at. A section that goes for it walks inside their
   danger distance and stops their fire — and then has to take a pillbox the ships would have, with rifles. The
   company waits at the wall for the destroyers, as the companies at the shingle did, and goes for what they have not
   silenced, or cannot see. */
P.shipsWork=function(p     ){
 const Lg=this.landing,T=Lg&&Lg.targets;
 if(!T||!Lg.bombard||!Lg.bombard.done)return false;
 const close=(t     )=>this.units.some((u     )=>u.team===0&&u.alive&&!u.mounted&&Math.hypot(u.x-t.x,u.y-t.y)<BEACH.ships.danger);
 /* ...and that they can fire on: one with our own men inside their danger distance of it is ours to take. */
 return T.some((t     )=>t.known&&t.manned&&t.engaged<2&&Math.hypot(t.x-p.x,t.y-p.y)<9&&!close(t));
};
/* The positions in the dunes in front of the wall that the company knows of: its fresh reports there, gathered into
   places a few metres across. Not the emplacements at the ends of the beach, which are on the sand and are the ships'. */
P.dunePositions=function(picture     ,k     ){
 const SH=sectorLen(this),y0=(k||0)*SH,y1=y0+SH,out       =[],D=this.beachFeatures.dunes;
 for(const r of picture||[]){
  if(r.vehicle||this.time-r.time>60||r.y<y0||r.y>y1)continue;
  const cv=this.beachCover(r.y);
  if(r.x<cv+D.near||r.x>cv+D.deep)continue;
  const near     =out.find(p=>Math.hypot(p.x-r.x,p.y-r.y)<10);
  if(near){near.n++;near.x+=(r.x-near.x)/near.n;near.y+=(r.y-near.y)/near.n;}else out.push({x:r.x,y:r.y,n:1});
 }
 /* The emplacements at the ends of the beach, still firing along it, that the ships have not had or cannot fire on:
    taken the way a pillbox is taken — from its blind side. Through the gap, along behind the wall, and grenades in at
    the door on its landward side. */
 const Lg=this.landing,F=this.beachFeatures;
 for(const f of F&&F.flanks||[]){
  if(f.y<y0-3||f.y>y1+3)continue;
  const t=(Lg.targets||[]).find((t     )=>t.kind==='flank'&&Math.hypot(t.x-f.x,t.y-f.y)<2);
  if(!t||!t.known||!t.manned||this.shipsWork(t))continue;
  out.push({x:f.x+3.4,y:f.y,n:1,flank:true});
 }
 return out;
};
/* The ways through the wall: its gaps, our lane, and any lane our engineers have blown or swept through the wire. The
   one nearest a point, in this sector. */
P.beachExit=function(y     ,k     ){
 const ys=this.beachFeatures.exits[k||0].map((e     )=>e.y);
 for(const l of this.lanes||[]){if(l.team!==0)continue;const cv=this.beachCover((l.y1+l.y2)/2);if(Math.max(l.x1,l.x2)>=cv-1&&Math.min(l.x1,l.x2)<=cv+4)ys.push((l.y1+l.y2)/2);}
 return ys.sort((a     ,b     )=>Math.abs(a-y)-Math.abs(b-y))[0];
};
/* Where a held wave is steered: the stretch of the beach (a lane) where most of ours are up at the foot of the
   wall or beyond it and fewest are lying on the sand — read from the men themselves, which is what the
   beachmaster and the craft coming in can see. */
P.landingOpening=function(){
 const lanes=this.beachFeatures.openings.flat();
 let best=null;
 for(const y of lanes){
  let s=0;
  for(const u of this.units){
   if(u.team!==0||u.mounted||u.landedAt==null&&!u.dead)continue;
   if(Math.abs(u.y-y)>14)continue;
   const cv=this.beachCover(u.y);
   if(u.alive&&!u.incapacitated)s+=u.x>cv-4?2:.5;
   else if(u.x<cv)s-=1.5;
  }
  if(!best||s>best.s)best={y,s};
 }
 return best?best.y:null;
};
/* There is no going back off a beach: a section that has to get out of the fire gets out of it at the
   foot of the sea wall, which is the only cover there is — not in the sea behind it. */
const baseRally=P.rallyFor;
P.rallyFor=function(team     ,from     ){
 if(this.landing&&team===0&&(!from||from.x<this.beachCover(from.y)+30)){const y=clamp(from?from.y:this.beachFeatures.aidY,8,beachH(this)-8);return this.standable({x:this.beachCover(y)-1.5,y});}
 return baseRally?baseRally.call(this,team,from):null;
};
/* Theirs: each section on its stretch of the dunes, facing the sea, for as long as it lasts; the reserve,
   when it comes, to the village — and into the draw the moment we are in it. */
function beachDefence(           team     ,free     ,picture     ,tasks     ,why     ){
 const task=S._newTask,posts=this.landing.posts||[];
 /* A draw is threatened when we are in it, or over the wall in front of it. The reserve goes to the nearest. */
 const F=this.beachFeatures;
 const draws=this.sectors.filter((s     )=>s.beachRole==='exit');
 const walls=this.sectors.filter((s     )=>s.beachRole==='wall');
 const threatened=draws.filter((d     )=>d.owner===0||d.contested||walls.some((w     )=>(w.beachSector||0)===(d.beachSector||0)&&w.owner===0&&!w.contested));
 let counter=false;
 for(const q of free){
  const p=posts.find((p     )=>p.key===q.key);
  if(p){tasks[q.key]=task('DEFEND',p,{face:p.face,objectiveId:p.id,radius:p.radius,positions:p.positions||undefined,reason:'Holding '+p.name});continue;}
  const at=q.at||F.villages[0];
  const draw=threatened.slice().sort((a     ,b     )=>Math.abs(a.y-at.y)-Math.abs(b.y-at.y))[0];
  if(draw){tasks[q.key]=task('ATTACK',draw,{objectiveId:draw.id,reason:'Counter-attack: into '+draw.name.toLowerCase(),pressOn:true});counter=true;}
  else{const k=sectorAt(this,at.y),v=F.villages[k];tasks[q.key]=task('DEFEND',this.standable({x:v.x,y:v.y}),{face:F.villageFace[k],radius:16,reason:'Reserve: holding '+(F.villageName||'the village')});}
 }
 why.push('Holding the beach'+(counter?'; the reserve counter-attacking into the '+this.beachExitWord():''));
}
(S.missionHooks??=[]).push(function(           team     ){
 if(!this.landing||this.result||this.aftermath)return null;
 /* Getting off the beach is the order, and not something the force-posture count talks a commander out of
    (Beachhead 4.6): it counted a man dragging a casualty as a sixth of a man and the men still in the craft as
    nobody, and told a company whose first wave was ashore to consolidate — at the foot of the wall, under the
    mortars. Whether to go now or hold at the wall for the next wave is his stance (beachhead.js). */
 return team===1?{type:'CUSTOM',plan:beachDefence,reason:'Holding the beach'}:{type:'CUSTOM',plan:landingPlan,reason:'Getting ashore',press:{noPosture:true}};
});

/* For the interface. */
P.landingReport=function(){
 const Lg=this.landing;if(!Lg)return null;
 const ashore=this.units.filter((u     )=>u.team===0&&u.alive&&!u.mounted&&u.landedAt!=null).length;
 const afloat=Lg.craft.reduce((n     ,c     )=>n+c.men.length,0);
 const down=this.units.filter((u     )=>u.team===0&&(u.dead||u.incapacitated)).length;
 return{ashore,afloat,down,embarked:Lg.embarked,craft:Lg.craft.filter((c     )=>c.state!=='GONE'&&c.state!=='SUNK').length,
  sunk:Lg.craft.filter((c     )=>c.state==='SUNK').length,gun:Lg.gun.alive,reserve:Lg.reserve.came?'come':Lg.reserve.due==null?'cut':'coming',
  held:Lg.heldSince!=null?Math.round(this.time-Lg.heldSince):null,prep:Lg.prep,
  heldBack:Lg.waves.filter((w     )=>w.held&&!w.launched).length,
  /* A longer beach (Factions 4.3): how many companies, and whose each draw is. */
  sectors:this.beachSectors||1,draws:this.sectors.filter((s     )=>s.beachRole==='exit').map((s     )=>({name:s.name,owner:s.owner,contested:!!s.contested})),
  exitWord:this.beachExitWord(),coverName:this.beachCoverName(),
  next:Lg.waves.find((w     )=>!w.launched&&!w.held)?Math.max(0,Math.round(Lg.waves.find((w     )=>!w.launched&&!w.held).at-this.time)):null};
};
})();
