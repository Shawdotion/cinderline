/* GENERATED from src/town-grow.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* town-grow.js — Stage 2 "Neighbourhood" (G1a): the grown town, the plan's stages A-F (living-generator.md §2-§7, §11;
   STAGE2-PLAN.md §5.4, D-S2-15). Owner: G.

   WHAT. A town grown from one seed the way an American Public Land Survey town grew, as pure data in the plan's schema v1
   (living.js S.townPlanSchema) and its additions:
   A  BONES     rolling ground (value noise, EST amplitudes), a river with its channel and floodplain, a railway on a long
                straight, the survey (section lines a mile apart are the county's roads, half-section lines collectors,
                quarter lines streets where a forty beside them is built), and the core: the section-line crossing near
                the middle of the world on flat ground off the floodplain, about 300 m from the river (a bridge town).
   B  GROWTH    decade by decade to the town's population curve, forty acres at a time (the quarter-quarter section, the
                unit American subdivisions were bought and platted in), each forty chosen by a bid (travel to the core
                along the section grid, slope, floodplain, built neighbours, frontage on a through road, the railway) and
                laid out the way its era laid streets: the 1870-1919 gridiron with alleys, the 1920-45 grid of larger lots,
                the post-war warped parallel with its dead ends, the 1970-99 lollipops, the 2000s neo-grid with alleys
                again (Southworth & Owens 1993; Boeing 2021). Before 1946 an addition touches the town; after, the town
                leapfrogs along its roads. Main Street's brick rows on the section line through the core; the strip's
                commercial corners on the arterials from 1946; industry by the railway; garden apartments from 1960;
                mobile-home parks at the edge; jogs where a pre-war addition's lattice is offset from its neighbour's.
                Lots platted in one era are not all built in it: some wait a decade or two, so the old grid holds a
                bungalow among its foursquares, as old towns do.
   C  SERVICES  counted from the population over a market area and sited where they serve the most people not yet
                served (central-place reasoning, Christaller 1933; maximum coverage, sited by lazy greedy, Minoux 1978:
                each slot's gain in a heap, recomputed only when it reaches the top), each era against that era's town,
                so the 1910 school stands in the old core and the 1975 school among the cul-de-sacs; old services stay.
                Rules and sources: town-kinds.js and the SERV table below (generator §6.1).
   D  STREETS   classes, rights of way and pavements (generator §4.3), grades from the ground, names (numbered avenues
                east of Main Street, presidents west, trees across, subdivision names in the subdivisions, county roads
                by number), bridges over the river, level crossings; local streets stop at the river and the railway.
   E  LOTS      along each street face at the era's frontage; a building on each by era and type with its footprint,
                storeys, roof, walls, floor form, garage (attached, carport or on the alley); nothing on the floodplain,
                the channel, the railway's bench or ground steeper than 25 %.
   F  LIVING    dwelling units with bedrooms, entrances and parking; workplaces with staff by shift, hours, keyholders,
                alarms; the contents ledger's seeds for every building that is not a home (homes' are the register's,
                by its households: town-live.js); the plan's 100 m cells (dwellings, coverage B, zone, road, phone
                sector); pockets and cuts (town-read.js); the landmarks and the square.
   The world is larger than the town; the plan keeps the town and a margin of county round it, shifted so that its first
   cell is at (0, 0) as the filler's is.

   THE RULES. One stream per stage (a hash of the seed and the stage's name), so a change to one stage never moves
   another's draws. Arithmetic + - * / sqrt floor imul and the exact Math functions (abs, min, max, round) only, no
   transcendental (generator §2.1; the kit's rule from M0): the same plan in every engine and in a worker. Pure data: the
   plan never touches a simulation, so it runs in town-worker.js's worker, and S.growTown(spec) keeps the last few plans
   by (seed, population) and hands out copies (the register writes into the plan it is given).

   THE SWITCH. S.townGrowModel (made in living.js, one of S.living2Switches). On, S.townFillPlan (town-plan.js) grows the
   town when the town asks for it (spec.grown, or S.settings.town.grown: generator §17.2's "asks for a grown town");
   off, or not asked, the ring filler plans it exactly as before. In G1a nothing a battle reads asks yet: FIRST NIGHT
   asks from G1b, when its window is raised from the plan instead of bound to today's district.

   COST. MEASURED in UPDATE-LIVING-2-G.md and by harness/town-bench.cjs (the design's prototype: 0.24 s at 25,000). */
(function(){
'use strict';
const {Simulation:S}=CinderSim;
const K=S.buildingKinds;
const HR=3600;
const now=typeof performance!=='undefined'&&performance.now?()=>performance.now():()=>Date.now();

const GROW=Object.assign(S.townGrowModel||(S.townGrowModel={on:true}),{
 qq:402,                 // m, a quarter-quarter section, 40 acres (PLSS: 1,320 ft)
 density:1000,           // people a km² gross, to size the world (US urban areas ~986, Census 2020); the town finds its own
 margin:500,             // m of county kept round the built town in the plan (a 1 km window on the edge stays on the plan) EST
 riverW:30,flood:85,floodRise:3,   // the channel, the floodplain's reach beyond the bank and its height above the river EST
 bench:14,               // m either side of the railway's line where nothing is built (the bench and its batters) EST
 hh:2.3,                 // people a dwelling for the growth (2.5 a household, 92 % occupied: precinct.md §2.4, generator §11.1)
 popShare:[.08,.15,.30,.62,.91,1],   // the town's share of today's population at the end of each era EST (slow to 1940,
                                     // the post-war boom, slowing after 1990: generator §4.1's logistic, as a table)
 cacheSize:3,cacheUpTo:30000,         // people: above it a plan is grown again rather than copied (MEASURED: copying 150,000 takes 0.5 s)
 stats:{built:0,cached:0,ms:0,last:null}
});
/* The parts G1b's raise can turn off for measurement (STAGE2-PLAN §5.4): frame walls, upper storeys, owned cars, contents. */
S.townModel=S.townModel||{frame:true,storeys:true,cars:true,contents:true};

/* Eras (generator §4.2, §7.2): the street template, lot frontage (m), front setback (m), side yards (m), house types and
   their shares, garages, and the share of a plat's lots built in its own era (the rest wait one or two eras) EST. */
const ERAS=[
 {y0:1870,y1:1899,tpl:'grid',front:15,set:6,alley:true,side:3,fill:.65,types:[['foursquare',.40],['queenanne',.25],['cottage',.25],['twoflat',.10]],garage:[['detached',.6]]},
 {y0:1900,y1:1919,tpl:'grid',front:15,set:6,alley:true,side:3,fill:.7,types:[['foursquare',.40],['queenanne',.25],['cottage',.25],['twoflat',.10]],garage:[['detached',.6]]},
 {y0:1920,y1:1945,tpl:'grid',front:17,set:7,alley:false,side:3,fill:.7,types:[['bungalow',.45],['tudor',.35],['twoflat',.10],['fourplex',.10]],garage:[['detached',.7]]},
 {y0:1946,y1:1969,tpl:'loops',front:21,set:9,side:4,fill:.8,types:[['ranch',.6],['cape',.3],['duplex',.1]],garage:[['carport',.3],['attached1',.4]]},
 {y0:1970,y1:1999,tpl:'lolli',front:24,set:8,side:4,fill:.85,types:[['splitlevel',.25],['bilevel',.15],['colonial',.35],['ranch',.25]],garage:[['attached2',.85]]},
 {y0:2000,y1:2020,tpl:'neo',front:17,set:5,alley:true,side:3,fill:.9,types:[['twostorey',.6],['townhouse',.2],['ranch00',.2]],garage:[['alley2',.9]]}];
GROW.eras=ERAS;

/* Streets: right of way and pavement (m), and the schema's class (1 arterial .. 4 lane). Section lines 100 ft, collectors
   80 ft, pre-war locals 66 ft, post-war locals and courts 50 ft with 24-36 ft of pavement by parking (municipal codes),
   alleys 16 ft (generator §4.3); Main Street's pavement with angle parking EST. */
const ROW     ={arterial:30,main:30,collector:24,quarter:20,local:20,pwlocal:15,court:15,spine:20,neo:17,alley:5,lane:6};
const PAVE     ={arterial:16,main:20,collector:12,quarter:10,local:11,pwlocal:9,court:9,spine:11,neo:9,alley:4,lane:4};
const CLS     ={arterial:1,main:1,collector:2,quarter:3,local:3,pwlocal:3,court:3,spine:3,neo:3,alley:4,lane:4};
const THROUGH     ={arterial:1,main:1,collector:1,quarter:1};
GROW.row=ROW;GROW.pave=PAVE;GROW.cls=CLS;GROW.through=THROUGH;

/* Services (generator §6.1): count = people / per (at least min), or until coverTo of the built-up people are within r;
   the slot categories they may take; r the market or response radius in road metres (Manhattan on the section grid);
   from the year they appear in an American town (EST). Sources: ISO's 1.5 road miles for an engine company; NCES's 473
   pupils an elementary school, about 11 % of people aged 5-13, 88 % of them in public school; about 370,000 congregations
   for 340 million (Hartford); 62,000 supermarkets and grocers (Census 2020); about 55,500 retail pharmacies (NCPA 2023);
   122,620 c-stores selling fuel (NACS 2025); 50,309 type 01 dealers (ATF FY2023), a third storefronts EST; a hospital at
   2.4 staffed beds a thousand (KFF/AHA); the rest EST. */
const SERV=[
 {k:'bus',per:1e9,min:1,cat:['main'],r:1e9,from:1870,depot:true,label:'the bus station'},
 {k:'police',lots:3,per:90000,min:1,cat:['main','civic'],r:1e9,from:1870,label:'the police station'},
 {k:'townhall',lots:3,per:1e9,min:1,cat:['main','civic'],r:1e9,from:1870,label:'the town hall'},
 {k:'bank',spill:['civic'],lots:2,per:8000,min:1,cat:['main','strip'],r:2500,from:1870,label:'the bank'},
 {k:'church',lots:3,per:1100,min:1,cat:['civic','main'],r:900,from:1870,label:'a church'},
 {k:'school',per:470/(.11*.88),min:1,cat:['civic'],r:1000,from:1870,label:'the elementary school',pupils:470},
 {k:'bar',spill:['civic'],per:1500,min:1,cat:['main','strip'],r:1500,from:1870,label:'a bar'},
 {k:'pharmacy',spill:['civic'],lots:2,per:6000,min:1,cat:['main','strip'],r:2500,from:1870,label:'the pharmacy'},
 {k:'hardware',spill:['civic'],lots:2,per:9000,min:1,cat:['main','strip'],r:3000,from:1870,label:'the hardware store'},
 {k:'fire',coverTo:.98,min:1,cat:['civic','strip','main'],r:2414,from:1880,cover:true,label:'the fire station'},
 {k:'waterworks',per:1e9,min:1,cat:['bank'],r:1e9,from:1890,river:true,label:'the water works'},
 {k:'postoffice',lots:2,per:1e9,min:1,cat:['main','civic'],r:1e9,from:1900,label:'the post office'},
 {k:'library',lots:2,per:1e9,min:1,cat:['main','civic'],r:1e9,from:1900,label:'the library'},
 {k:'highschool',per:1300/(.052*.9),min:1,minPop:5000,cat:['civic'],r:3000,from:1900,label:'the high school',pupils:1300},
 {k:'watertower',per:15000,min:1,cat:['civic'],r:1e9,from:1900,high:true,label:'the water tower'},
 {k:'fuel',spill:['civic'],per:2800,min:1,cat:['strip','main'],r:1800,from:1920,label:'the gas station'},
 {k:'substation',per:10000,min:1,cat:['strip','civic'],r:2500,from:1920,label:'the substation'},
 {k:'hospital',per:60000,min:1,minPop:8000,minTown:12000,cat:['civic','strip'],r:1e9,from:1920,label:'the hospital'},
 {k:'supermarket',spill:['civic'],lots:3,per:6000,min:1,cat:['strip','main'],r:2500,from:1946,label:'the supermarket'},
 {k:'gunshop',spill:['civic'],lots:2,per:20000,min:1,cat:['strip','main'],r:6000,from:1946,label:'the gun shop'},
 {k:'busgarage',per:1e9,min:1,minPop:4000,cat:['strip','civic'],r:1e9,from:1946,label:'the school-bus garage'},
 {k:'motel',spill:['civic'],per:12000,min:1,cat:['strip'],r:4000,from:1946,label:'the motel'},
 {k:'restaurant',spill:['civic'],per:2500,min:1,cat:['strip','main'],r:1500,from:1946,label:'a diner'},
 {k:'carehome',per:12000,min:1,minPop:4000,cat:['civic','strip'],r:4000,from:1960,label:'the care home'},
 {k:'cellsite',coverTo:.98,min:1,cat:['strip','civic'],r:1600,from:1985,cover:true,label:'a cell mast'}];
GROW.services=SERV;
/* The schema's site kinds for the readers Stage 1 already has (living.js S.townPlanSchema). */
const SITE_KIND     ={carehome:'care',highschool:'school'};

/* Names (common US practice, EST; generator §4.3). */
const TREES=['Oak','Elm','Maple','Cedar','Walnut','Chestnut','Willow','Birch','Pine','Hickory','Ash','Locust','Poplar','Sycamore','Linden',
 'Spruce','Magnolia','Laurel','Holly','Juniper','Hawthorn','Alder','Cherry','Dogwood','Beech','Aspen','Cypress','Hemlock','Mulberry','Catalpa'];
const PRES=['Washington','Adams','Jefferson','Madison','Monroe','Jackson','Van Buren','Harrison','Tyler','Polk','Taylor','Fillmore','Pierce',
 'Lincoln','Johnson','Grant','Hayes','Garfield','Arthur','Cleveland','McKinley','Roosevelt'];
const COLLECTORS=['Grand Avenue','Park Avenue','College Avenue','Market Street','Mill Road','Water Street','Lake Street','Ridge Road',
 'Prospect Avenue','Union Street','Church Street','Railroad Avenue','Commerce Street','Bluff Road','Summit Avenue','Highland Avenue'];
const THEMES=['Meadow','Fox','Deer','Willow','Brook','Ridge','Hill','Lake','Aspen','Quail','Pheasant','Prairie','Sunset','Briar','Heather',
 'Timber','Stone','Spring','Autumn','Orchard','Harvest','Country','Valley','Hidden','Golden','Silver','Cottonwood','Wildflower','Saddle',
 'Eagle','Hawk','Cardinal','Bluebird','Red Oak','Pine Hollow','Crystal','Shadow','Windsor','Sherwood','Kingston','Fairway','Clover'];
const SUF     ={pwlocal:['Drive','Lane','Road','Avenue'],court:['Court','Circle','Place'],spine:['Drive','Parkway','Lane'],neo:['Street','Way','Lane'],lane:['Lane']};
const PLAT=['Estates','Heights','Park','Hills','Village','Acres','Meadows','Terrace'];
const SURNAMES=['Hall','Baker','Morris','Reed','Cooper','Bennett','Hayes','Porter','Fisher','Ward','Price','Hughes','Wells','Holt','Barlow',
 'Whitman','Garrison','Shaw','Lyman','Pratt','Cole','Ford','Dunn','Mason','Lowell','Sutton'];
const ORD=(n     )=>n+(n%100>=11&&n%100<=13?'th':n%10===1?'st':n%10===2?'nd':n%10===3?'rd':'th');

/* ---- dice ----------------------------------------------------------------------------------------------------------- */
function hs(s     ){let h=2166136261;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function xorshift(seed     ){let s=(seed>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
const pickW=(r     ,t     )=>{let x=r();for(const [v,p] of t){x-=p;if(x<=0)return v;}return t[t.length-1][0];};
const pickOr=(r     ,t     ,none     )=>{let x=r();for(const [v,p] of t){x-=p;if(x<=0)return v;}return none;};

/* ---- the switch: is a grown town asked for? --------------------------------------------------------------------------- */
S.townGrowAsked=function(town     ){
 if(!GROW.on)return false;
 const sp=town&&town.spec||{};
 if(sp.grown!=null)return!!sp.grown;
 const set=S.settings&&S.settings.town;
 return!!(set&&set.grown);
};

/* ---- the plan, kept by (seed, population) --------------------------------------------------------------------------- */
const CACHE       =[];
const clone=typeof structuredClone==='function'?structuredClone:null;
/* spec: {seed, population (or size: small, standard, large), river, rail}. A fresh plan every call (a copy of the kept
   one when there is one): the register writes households into the plan it is given. */
S.growTown=function(spec     ){
 spec=spec||{};
 const sizes=S.livingParams&&S.livingParams.townSize?S.livingParam('townSize'):{small:8000,standard:25000,large:60000};
 const N=Math.max(500,Math.round(spec.population||sizes[spec.size||'standard']||25000));
 const key=(spec.seed|0)+'|'+N+'|'+(spec.river===false?0:1)+(spec.rail===false?0:1);
 if(clone){const hit     =CACHE.find(c=>c.key===key);if(hit){GROW.stats.cached++;return clone(hit.plan);}}
 const t0=now();
 const plan=grow({seed:spec.seed|0,population:N,river:spec.river!==false,rail:spec.rail!==false});
 plan.grown.ms=+(now()-t0).toFixed(1);
 GROW.stats.built++;GROW.stats.ms+=plan.grown.ms;GROW.stats.last=plan.grown.ms;
 if(clone&&N<=GROW.cacheUpTo){CACHE.unshift({key,plan:clone(plan)});if(CACHE.length>GROW.cacheSize)CACHE.length=GROW.cacheSize;}
 return plan;
};
S.growTownForget=function(){CACHE.length=0;};
/* A building's address as people say it: "412 N Oak Street". */
S.townAddress=function(plan     ,bId     ){const b=plan&&plan.buildings[bId];const s=b&&b.street>=0?plan.streets[b.street]:null;if(!s)return'';return(b.num?b.num+' '+(b.dir?b.dir+' ':''):'')+s.name;};

/* A digest of the plan's geometry and units (two processes, two engines: the same plan, the same digest). */
S.townPlanDigest=function(plan     ){
 let h=2166136261;const U=(v     )=>{h^=(v|0)&0xffffffff;h=Math.imul(h,16777619);};
 for(const b of plan.buildings){U(Math.round((b.x0??b.x)*8));U(Math.round((b.y0??b.y)*8));U(Math.round((b.x1??b.w)*8));U(Math.round((b.y1??b.d)*8));U(b.storeys);U(b.dwellings.length);}
 for(const s of plan.streets){U(s.a[0]);U(s.a[1]);U(s.b[0]);U(s.b[1]);U(s.cls);}
 for(const d of plan.dwellings){U(d.bedrooms);U(Math.round(d.area));}
 for(const s of plan.sites){U(s.building);U(s.kind.length);}
 return(h>>>0).toString(16).padStart(8,'0');
};

/* ---- the bones: the ground, the river and its floodplain, from the seed and the world's size ---------------------- */
function bones(SEED     ,W     ,H     ,river     ){
 const h2=(x     ,y     ,k     )=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(k|0,2246822519)^SEED;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;};
 /* value noise, smoothed by a cubic in the fraction (only * and +) */
 const vn=(x     ,y     ,k     )=>{const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);
  const a=h2(ix,iy,k),b=h2(ix+1,iy,k),c=h2(ix,iy+1,k),d=h2(ix+1,iy+1,k);return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy;};
 /* Rolling country (EST: 14, 6 and 2.2 m at 900, 320 and 110 m), on a 16 m grid. */
 const gc=16,gw=Math.ceil(W/gc)+1,gh=Math.ceil(H/gc)+1,Z=new Float32Array(gw*gh);
 for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const x=i*gc,y=j*gc;Z[j*gw+i]=14*vn(x/900,y/900,1)+6*vn(x/320,y/320,2)+2.2*vn(x/110,y/110,3);}
 const zAt=(x     ,y     )=>{const fx=Math.max(0,Math.min(gw-1.001,x/gc)),fy=Math.max(0,Math.min(gh-1.001,y/gc)),i=Math.floor(fx),j=Math.floor(fy),u=fx-i,v=fy-j;
  const a=Z[j*gw+i],b=Z[j*gw+i+1],c=Z[(j+1)*gw+i],d=Z[(j+1)*gw+i+1];return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;};
 const slopeAt=(x     ,y     )=>{const d=12,sx=(zAt(x+d,y)-zAt(x-d,y))/(2*d),sy=(zAt(x,y+d)-zAt(x,y-d))/(2*d);return Math.sqrt(sx*sx+sy*sy);};
 const RW=GROW.riverW,FL=GROW.flood;
 const riverY=river?((x     )=>H*(.3+.12*vn(x/1400,0,7))+40*(vn(x/260,0,8)-.5)):(()=>-1e9);
 const inChan=(x     ,y     ,pad     )=>Math.abs(y-riverY(x))<RW/2+(pad||0);
 const inFlood=(x     ,y     )=>!!river&&Math.abs(y-riverY(x))<RW/2+FL&&zAt(x,y)<zAt(x,riverY(x))+GROW.floodRise;
 return{zAt,slopeAt,riverY,inChan,inFlood,Z,gw,gh,gc};
}
/* A grown plan's ground read back exactly, in the plan's coordinates: the height, the slope, the river's line, the channel
   and the floodplain, and the railway's signed distance (for the tests, the raise and anyone siting a thing). */
const GROUND=typeof WeakMap!=='undefined'?new WeakMap():null;
S.townGround=function(plan     ){
 if(!plan||!plan.grown||!plan.world)return null;
 if(GROUND&&GROUND.has(plan))return GROUND.get(plan);
 const sp=plan.grown.spec,o=plan.world.offset,B=bones(sp.seed|0,plan.world.w,plan.world.h,sp.river);
 const R=plan.rail,rs=R?(R.b[1]-R.a[1])/(R.b[0]-R.a[0]):0,rl=Math.sqrt(1+rs*rs);
 const out={zAt:(x     ,y     )=>B.zAt(x+o.x,y+o.y),slopeAt:(x     ,y     )=>B.slopeAt(x+o.x,y+o.y),riverY:(x     )=>B.riverY(x+o.x)-o.y,
  inChan:(x     ,y     ,pad     )=>B.inChan(x+o.x,y+o.y,pad),inFlood:(x     ,y     )=>B.inFlood(x+o.x,y+o.y),
  railSigned:R?(x     ,y     )=>(y-(R.a[1]+rs*(x-R.a[0])))/rl:()=>1e9,bench:R?R.bench:0};
 if(GROUND)GROUND.set(plan,out);
 return out;
};

/* ---- the grower ---------------------------------------------------------------------------------------------------- */
function grow(spec     ){
 const T     ={};let tl=now();const lap=(k     )=>{const t=now();T[k]=+((T[k]||0)+t-tl).toFixed(2);tl=t;};
 const SEED=spec.seed|0,N=spec.population,QQ=GROW.qq,SEC=QQ*4;
 const rng=(name     )=>xorshift(hs(SEED+':'+name));
 const side=Math.max(8*QQ,Math.ceil(Math.sqrt(N/GROW.density)*1600/QQ)*QQ);
 const W=side,H=side;

 /* ===== A. BONES ===== */
 const G0=bones(SEED,W,H,spec.river),{zAt,slopeAt,riverY,inChan,inFlood,Z,gw,gh,gc}=G0;
 const RW=GROW.riverW,FL=GROW.flood;
 /* The core: a section-line crossing near the middle, on flat ground off the floodplain, about 300 m from the river. */
 const rB=rng('core');let C     =null,best=-1e9;
 for(let gy=Math.round(H*.25/QQ);gy<=Math.round(H*.75/QQ);gy++)for(let gx=Math.round(W*.3/QQ);gx<=Math.round(W*.7/QQ);gx++){
  const x=gx*QQ,y=gy*QQ;
  if(spec.river&&(inFlood(x,y)||Math.abs(y-riverY(x))<RW/2+FL+60))continue;
  let sl=0;for(const [dx,dy] of [[0,0],[150,0],[-150,0],[0,150],[0,-150]])sl+=slopeAt(x+dx,y+dy);
  const dr=spec.river?Math.abs(y-riverY(x)):300,mx=x-W/2,my=y-H/2;
  const sc=-sl*60-Math.abs(dr-300)/150-Math.sqrt(mx*mx+my*my)/900+rB()*.2;
  if(sc>best){best=sc;C={x,y};}}
 if(!C)C={x:Math.round(W/2/QQ)*QQ,y:Math.round(H/2/QQ)*QQ};
 /* The railway: a long straight through the core's southern quarter (the depot by Main Street), at about 20°. */
 const rail=spec.rail?{x0:0,y0:C.y+QQ*.5-W*.18,x1:W,y1:C.y+QQ*.5+W*.18}:null;
 const rs=rail?(rail.y1-rail.y0)/(rail.x1-rail.x0):0,rl=Math.sqrt(1+rs*rs);
 const railSigned=(x     ,y     )=>rail?(y-(rail.y0+rs*x))/rl:1e9;
 const railDist=(x     ,y     )=>Math.abs(railSigned(x,y));
 /* A rectangle clear of the railway's bench: no corner on the other side of the line, and none within the bench. */
 const railClear=(x0     ,y0     ,x1     ,y1     ,pad      )=>{if(!rail)return true;const b=pad==null?GROW.bench:pad;
  const a=railSigned(x0,y0),c=railSigned(x1,y0),d=railSigned(x0,y1),e=railSigned(x1,y1);
  if(Math.min(a,c,d,e)<0&&Math.max(a,c,d,e)>0)return false;return Math.min(Math.abs(a),Math.abs(c),Math.abs(d),Math.abs(e))>=b;};
 /* The survey: a line's class by its offset from the core in quarter sections. */
 const mod4=(k     )=>((k%4)+4)%4;
 const lineClass=(axis     ,v     )=>{const k=Math.round((v-(axis==='x'?C.x:C.y))/QQ),m=mod4(k);return m===0?'arterial':m===2?'collector':'quarter';};
 const rowOfLine=(axis     ,v     )=>ROW[lineClass(axis,v)];
 lap('A bones');

 /* ===== the record lists ===== */
 const streets       =[];
 const st     =(x0     ,y0     ,x1     ,y1     ,kind     ,era     ,extra      )=>{
  x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);
  if(x0>x1){const t=x0;x0=x1;x1=t;}if(y0>y1){const t=y0;y0=y1;y1=t;}
  if(x0===x1&&y0===y1)return null;
  const s={x0,y0,x1,y1,kind,era,q:-1,...(extra||{})};streets.push(s);return s;};
 const qOff={x:((C.x%QQ)+QQ)%QQ,y:((C.y%QQ)+QQ)%QQ};
 /* The county's section-line roads, laid in pieces a quarter section long, so every crossing is a node. */
 {const xs=[0],ys=[0];for(let v=qOff.x;v<W;v+=QQ)xs.push(v);xs.push(W);for(let v=qOff.y;v<H;v+=QQ)ys.push(v);ys.push(H);
  for(let v=((C.x%SEC)+SEC)%SEC;v<=W;v+=SEC)for(let k=0;k+1<ys.length;k++)if(ys[k+1]>ys[k])st(v,ys[k],v,ys[k+1],'arterial',1850,{county:1});
  for(let v=((C.y%SEC)+SEC)%SEC;v<=H;v+=SEC)for(let k=0;k+1<xs.length;k++)if(xs[k+1]>xs[k])st(xs[k],v,xs[k+1],v,'arterial',1850,{county:1});}

 /* The forties. */
 const nqx=Math.floor((W-qOff.x)/QQ),nqy=Math.floor((H-qOff.y)/QQ),Q     =[];
 for(let j=0;j<nqy;j++)for(let i=0;i<nqx;i++){
  const x0=qOff.x+i*QQ,y0=qOff.y+j*QQ;
  let flood=0,steep=0,chan=0,n=0;
  for(let y=y0+20;y<y0+QQ;y+=40)for(let x=x0+20;x<x0+QQ;x+=40){n++;if(inChan(x,y,4))chan++;else if(inFlood(x,y))flood++;else if(slopeAt(x,y)>.15)steep++;}
  Q.push({id:Q.length,i,j,x0,y0,x1:x0+QQ,y1:y0+QQ,flood:(flood+chan)/n,chan:chan/n,steep:steep/n,
   rail:!!rail&&railDist(x0+QQ/2,y0+QQ/2)<QQ*.6,south:spec.river&&y0+QQ/2>riverY(x0+QQ/2)?1:0,taken:0,eraIdx:-1,use:null,tpl:null,du:[0,0,0,0,0,0],ex:[],sr:[],theme:-1,civic:-1});}
 const qAt     =(i     ,j     )=>i>=0&&j>=0&&i<nqx&&j<nqy?Q[j*nqx+i]:null;
 const qOf=(x     ,y     )=>qAt(Math.floor((x-qOff.x)/QQ),Math.floor((y-qOff.y)/QQ));

 const lots       =[],bld       =[],slots       =[],sites       =[],shopSlot=new Map(),duE=[0,0,0,0,0,0];
 const lot=(x0     ,y0     ,x1     ,y1     ,use     ,eraIdx     ,front     ,q     )=>{const L={id:lots.length,x0:Math.round(x0),y0:Math.round(y0),x1:Math.round(x1),y1:Math.round(y1),use,era:eraIdx,front,q:q?q.id:-1,b:-1};lots.push(L);return L;};
 const mainX=C.x;
 const mainLen=QQ*(.25+.3*Math.min(1,N/25000)+.15*Math.min(1,Math.max(0,(N-25000)/125000))); // Main Street's commercial reach each way EST
 const fallOf=(x0     ,y0     ,x1     ,y1     )=>{let lo=1e9,hi=-1e9;for(const [x,y] of [[x0,y0],[x1,y0],[x0,y1],[x1,y1],[(x0+x1)/2,(y0+y1)/2]]){const z=zAt(x,y);if(z<lo)lo=z;if(z>hi)hi=z;}return hi-lo;};
 const mk=(x0     ,y0     ,x1     ,y1     ,kind     ,type     ,storeys     ,eraIdx     ,L     ,extra      )=>{
  const b={x0:Math.round(x0),y0:Math.round(y0),x1:Math.round(x1),y1:Math.round(y1),kind,type,storeys,eraIdx,year:0,lot:L?L.id:-1,q:-1,du:0,front:L?L.front:'s',...(extra||{})};
  const qq=qOf((b.x0+b.x1)/2,(b.y0+b.y1)/2);b.q=qq?qq.id:-1;
  if(L)L.b=bld.length;b.id=bld.length;bld.push(b);
  if(qq&&b.du&&eraIdx>=0&&eraIdx<6){qq.du[eraIdx]+=b.du;duE[eraIdx]+=b.du;}
  return b;};
 const setDu=(b     ,n     )=>{const qq     =Q[b.q];if(qq&&b.eraIdx>=0&&b.eraIdx<6){qq.du[b.eraIdx]+=n-b.du;duE[b.eraIdx]+=n-b.du;}b.du=n;};
 /* Ground a building may stand on: off the floodplain and the channel, clear of the railway, not too steep. */
 const buildable=(x0     ,y0     ,x1     ,y1     )=>{
  for(const [x,y] of [[x0,y0],[x1,y0],[x0,y1],[x1,y1],[(x0+x1)/2,(y0+y1)/2]])if(inFlood(x,y)||inChan(x,y,6))return false;
  if(slopeAt((x0+x1)/2,(y0+y1)/2)>=.25)return false;
  return railClear(x0,y0,x1,y1);};
 const hit=(a     ,list     ,pad      )=>{pad=pad||0;for(const r of list)if(a.x0<r.x1+pad&&a.x1>r.x0-pad&&a.y0<r.y1+pad&&a.y1>r.y0-pad)return true;return false;};
 /* A street's own ground, for what must keep off it. */
 const srect=(s     )=>{const h=ROW[s.kind]/2;return s.x0===s.x1?{x0:s.x0-h,y0:s.y0,x1:s.x0+h,y1:s.y1}:{x0:s.x0,y0:s.y0-h,x1:s.x1,y1:s.y0+h};};
 const stq=(q     ,...a       )=>{const s=st(...a);if(s){s.q=q.id;q.sr.push(srect(s));if(s.bulb){const b=s.bulb;q.sr.push({x0:b.x-b.r,y0:b.y-b.r,x1:b.x+b.r,y1:b.y+b.r});}}return s;};

 /* ===== B. GROWTH ===== */
 const laidEdge=new Set();
 /* A forty's own boundary streets: each side a street of its line's class, laid once (the arterials are the county's). */
 const edges=(q     ,eraIdx     )=>{
  for(const [ax,v,a,b] of [['x',q.x0,q.y0,q.y1],['x',q.x1,q.y0,q.y1],['y',q.y0,q.x0,q.x1],['y',q.y1,q.x0,q.x1]]){
   const key=ax+':'+v+':'+a;if(laidEdge.has(key))continue;laidEdge.add(key);
   const cls=lineClass(ax,v);if(cls==='arterial')continue;
   if(ax==='x')st(v,a,v,b,cls,ERAS[eraIdx].y0);else st(a,v,b,v,cls,ERAS[eraIdx].y0);}};
 const inset=(q     )=>({x0:q.x0+rowOfLine('x',q.x0)/2,x1:q.x1-rowOfLine('x',q.x1)/2,y0:q.y0+rowOfLine('y',q.y0)/2,y1:q.y1-rowOfLine('y',q.y1)/2});
 /* Lots along one side of a block. */
 const frontLots=(bx0     ,by0     ,bx1     ,by1     ,front     ,frontage     ,depth     ,use     ,eraIdx     ,q     )=>{
  const out=[];
  if(front==='n'||front==='s'){const n=Math.max(1,Math.floor((bx1-bx0)/frontage)),f=(bx1-bx0)/n;
   for(let k=0;k<n;k++){const a=bx0+k*f,b=bx0+(k+1)*f;out.push(front==='n'?lot(a,by0,b,by0+depth,use,eraIdx,'n',q):lot(a,by1-depth,b,by1,use,eraIdx,'s',q));}}
  else{const n=Math.max(1,Math.floor((by1-by0)/frontage)),f=(by1-by0)/n;
   for(let k=0;k<n;k++){const a=by0+k*f,b=by0+(k+1)*f;out.push(front==='w'?lot(bx0,a,bx0+depth,b,use,eraIdx,'w',q):lot(bx1-depth,a,bx1,b,use,eraIdx,'e',q));}}
  return out;};
 /* A rectangle in a lot: w along the street, d deep, set back `set` from the front, offset `off` along the street. */
 const inLot=(L     ,w     ,d     ,set     ,off     )=>{
  if(L.front==='n'||L.front==='s'){const x0=Math.round((L.x0+L.x1)/2+(off||0)-w/2),y0=L.front==='n'?L.y0+set:L.y1-set-d;return{x0,y0:Math.round(y0),x1:x0+w,y1:Math.round(y0)+d};}
  const y0=Math.round((L.y0+L.y1)/2+(off||0)-w/2),x0=L.front==='w'?L.x0+set:L.x1-set-d;return{x0:Math.round(x0),y0,x1:Math.round(x0)+d,y1:y0+w};};
 const lotW=(L     )=>L.front==='n'||L.front==='s'?L.x1-L.x0:L.y1-L.y0,lotD=(L     )=>L.front==='n'||L.front==='s'?L.y1-L.y0:L.x1-L.x0;
 /* The back of a lot: where a detached garage or a shed stands, at the alley when there is one. */
 const atBack=(L     ,w     ,d     ,gap     )=>{const g=gap||1;
  if(L.front==='n'){const x0=Math.round(L.x1-w-1.5);return{x0,y0:L.y1-g-d,x1:x0+w,y1:L.y1-g};}
  if(L.front==='s'){const x0=Math.round(L.x1-w-1.5);return{x0,y0:L.y0+g,x1:x0+w,y1:L.y0+g+d};}
  if(L.front==='w'){const y0=Math.round(L.y1-w-1.5);return{x0:L.x1-g-d,y0,x1:L.x1-g,y1:y0+w};}
  const y0=Math.round(L.y1-w-1.5);return{x0:L.x0+g,y0,x1:L.x0+g+d,y1:y0+w};};

 const rH=rng('houses'),rT=rng('templates'),rG=rng('growth'),rW=rng('when');
 /* The era a platted lot is built in: its own mostly, the next or the one after sometimes; past 2020 it stays empty. */
 const whenOf=(eraIdx     )=>{const x=rW();const f=ERAS[eraIdx].fill;return x<f?eraIdx:x<f+(1-f)*.8?eraIdx+1:eraIdx+2;};
 const yearIn=(e     )=>ERAS[e].y0+Math.floor(rH()*(ERAS[e].y1-ERAS[e].y0+1));
 /* A house on a lot, by the era it is built in (generator §7.2): footprint from the type's floor area and storeys, as
    wide as the lot allows less its side yards, set back the era's distance; a garage by the era. */
 const house=(L     ,eraIdx     ,typeName     )=>{
  const E=ERAS[eraIdx],k=K[typeName];if(!k)return null;
  const half=k.half?rH()<k.half:false,storeys=half?k.storeys+1:k.storeys;
  const area=k.area*(.8+rH()*.45),floors=storeys-(half?.5:0),fa=area/floors;
  const fw=lotW(L),fd=lotD(L);
  const gar=pickOr(rH,E.garage,null);
  let gW=0,att=false;
  if(gar==='attached1'){gW=4;att=true;}else if(gar==='carport'){gW=3.5;att=true;}else if(gar==='attached2'){gW=rH()<.2&&eraIdx>=4?9.5:6.5;att=true;}
  if(k.fpFixed){const w=Math.min(fw-2,k.fpFixed[0]),d=Math.min(fd-4,k.fpFixed[1]);if(w<4||d<10)return null;const r=inLot(L,w,d,3,0);if(!buildable(r.x0,r.y0,r.x1,r.y1))return null;
   return mk(r.x0,r.y0,r.x1,r.y1,'house',typeName,1,eraIdx,L,{du:1,material:'frame',roof:k.roof,area,beds:k.beds});}
  const avail=fw-E.side*(eraIdx>=3?2:1.5)-(att?gW:0);
  if(att&&avail<7){att=false;gW=0;}
  let w=Math.min(fw-E.side*(eraIdx>=3?2:1.5)-(att?gW:0),Math.max(6,Math.round(Math.sqrt(fa*(eraIdx>=3?1.6:.85)))));
  let d=Math.max(6,Math.round(fa/Math.max(6,w)));
  if(d>fd-E.set-6)d=Math.max(6,Math.round(fd-E.set-6));
  w=Math.round(w);if(w<6||d<6)return null;
  const side=rH()<.5?-1:1,total=w+(att?Math.round(gW):0),off=att?-side*Math.round(gW)/2:0;
  const r=inLot(L,total,d,E.set,0);
  if(!buildable(r.x0,r.y0,r.x1,r.y1))return null;
  const units=k.units||1;
  const b=mk(r.x0,r.y0,r.x1,r.y1,units>2?'apartment':'house',typeName,storeys,eraIdx,L,{du:units,half,area,beds:k.beds});
  if(att){const ns=L.front==='n'||L.front==='s';b.garage={attached:true,kind:gar,w:Math.round(gW),side:ns?(side>0?'e':'w'):(side>0?'s':'n')};}
  else if(gar==='detached'||gar==='alley2'){
   const two=gar==='alley2'||rH()<.35,gw=two?6.5:3.5+2.5,gd=6.5,R=atBack(L,Math.round(gw),gd,1);
   if(fd-E.set-d>=gd+4&&buildable(R.x0,R.y0,R.x1,R.y1)&&!(R.x0<b.x1+1&&R.x1>b.x0-1&&R.y0<b.y1+1&&R.y1>b.y0-1)){
    const g=mk(R.x0,R.y0,R.x1,R.y1,'garage','garage',1,eraIdx,null,{du:0,of:b.id,front:L.front});b.garage={attached:false,kind:gar,building:g.id,w:R.x1-R.x0};}
   else b.garage={attached:false,kind:'none'};
  }else b.garage={attached:false,kind:'none'};
  return b;};
 /* Townhouse rows (2000s): four to six units on the merged frontage of as many lots (generator §7.2). */
 const townRow=(run     ,k0     ,eraIdx     )=>{
  const k=K.townhouse,n=Math.min(run.length-k0,k.unitsRow[0]+Math.floor(rH()*(k.unitsRow[1]-k.unitsRow[0]+1)));
  if(n<3)return 0;
  const a=run[k0],z=run[k0+n-1],ns=a.front==='n'||a.front==='s';
  const L=ns?{x0:a.x0,y0:a.y0,x1:z.x1,y1:a.y1,front:a.front}:{x0:a.x0,y0:a.y0,x1:a.x1,y1:z.y1,front:a.front};
  const fw=lotW(L),w=Math.round(fw-4),d=Math.min(12,Math.round(lotD(L)-ERAS[eraIdx].set-8));if(d<8)return 0;
  const r=inLot(L,w,d,ERAS[eraIdx].set,0);if(!buildable(r.x0,r.y0,r.x1,r.y1))return 0;
  const b=mk(r.x0,r.y0,r.x1,r.y1,'house','townhouse',2,eraIdx,a,{du:n,area:k.area*n,beds:k.beds,units:n});
  for(let j=1;j<n;j++)run[k0+j].b=b.id;
  b.garage={attached:false,kind:'alley2'};
  return n;};
 /* Build a run of residential lots: each when its era comes (whenOf), by that era's types, or a multi-unit near the core. */
 const buildRun=(run     ,eraIdx     ,q     ,multiNear     )=>{
  for(let k=0;k<run.length;k++){
   const L=run[k];if(L.b>=0)continue;
   if(hit(L,q.ex))continue;
   const e=whenOf(eraIdx);if(e>5){L.empty=1;continue;}
   if(!buildable(L.x0+2,L.y0+2,L.x1-2,L.y1-2)&&!buildable((L.x0+L.x1)/2-3,(L.y0+L.y1)/2-3,(L.x0+L.x1)/2+3,(L.y0+L.y1)/2+3))continue;
   let type=pickW(rH,ERAS[e].types);
   if(multiNear&&e<=2){const cx=(L.x0+L.x1)/2-C.x,cy=(L.y0+L.y1)/2-C.y,dc=Math.sqrt(cx*cx+cy*cy);
    if(rT()<(dc<500?.22:dc<900?.1:.03))type=rT()<.6?'twoflat':'fourplex';}
   if(type==='townhouse'){const n=townRow(run,k,e);if(n){k+=n-1;continue;}type='twostorey';}
   const b=house(L,e,type);if(b)b.year=yearIn(e);
  }};

 /* ---- the templates: how each era laid out forty acres. Each lays its streets at once and returns the lots' layer,
    run after the forty's slots (the strip's corners, an apartment or mobile-home quarter) have been kept out. ---- */
 const tplGrid=(q     ,eraIdx     ,core     )=>{
  const E=ERAS[eraIdx],sp=QQ/4;
  /* A jog: a pre-war addition whose lattice is offset half a block from its neighbours' (EST 15 %). */
  const jog=!core&&eraIdx<=2&&rT()<.15?(rT()<.5?'x':'y'):null;
  const lx=[q.x0],ly=[q.y0];
  for(let k=1;k<=(jog==='x'?4:3);k++)lx.push(Math.round(q.x0+(jog==='x'?k-.5:k)*sp));
  for(let k=1;k<=(jog==='y'?4:3);k++)ly.push(Math.round(q.y0+(jog==='y'?k-.5:k)*sp));
  lx.push(q.x1);ly.push(q.y1);
  for(let k=1;k<lx.length-1;k++)stq(q,lx[k],q.y0,lx[k],q.y1,'local',E.y0);
  for(let k=1;k<ly.length-1;k++)stq(q,q.x0,ly[k],q.x1,ly[k],'local',E.y0);
  const rowX=(k     )=>k===0||k===lx.length-1?rowOfLine('x',lx[k]):ROW.local,rowY=(k     )=>k===0||k===ly.length-1?rowOfLine('y',ly[k]):ROW.local;
  const civic=core?null:[Math.floor(rT()*(lx.length-1)),Math.floor(rT()*(ly.length-1))];
  return()=>{
   for(let bi=0;bi+1<lx.length;bi++)for(let bj=0;bj+1<ly.length;bj++){
    const bx0=lx[bi]+rowX(bi)/2,bx1=lx[bi+1]-rowX(bi+1)/2,by0=ly[bj]+rowY(bj)/2,by1=ly[bj+1]-rowY(bj+1)/2;
    if(bx1-bx0<30||by1-by0<30)continue;
    if(civic&&bi===civic[0]&&bj===civic[1]){slots.push({id:slots.length,x0:Math.round(bx0),y0:Math.round(by0),x1:Math.round(bx1),y1:Math.round(by1),cat:'civic',era:eraIdx,q:q.id});q.civic=slots.length-1;continue;}
    if(hit({x0:bx0,y0:by0,x1:bx1,y1:by1},q.ex,-1))continue;
    /* Main Street: the section line through the core. Its blocks are 25 ft shop lots 38 m deep, the alley behind. */
    const mW=core&&Math.abs(lx[bi+1]-mainX)<1,mE=core&&Math.abs(lx[bi]-mainX)<1,mid=(by0+by1)/2;
    if((mW||mE)&&Math.abs(mid-C.y)<mainLen+QQ/8){
     const depth=38;
     for(const L of frontLots(bx0,by0,bx1,by1,mW?'e':'w',7.6,depth,'main',eraIdx,q)){
      if(!buildable(L.x0,L.y0,L.x1,L.y1))continue;
      const x0=mW?L.x1-24:L.x0,stn=rT()<.7?2:3;
      const b=mk(x0,L.y0,x0+24,L.y1,'shop','mainstreet',stn,eraIdx,L,{du:stn-1,party:true,material:'brick',roof:'flat',main:true});b.year=yearIn(Math.min(5,eraIdx+(rT()<.7?0:1)));}
     const ax=mW?Math.round(bx1-depth-2.5):Math.round(bx0+depth+2.5);
     stq(q,ax,ly[bj],ax,ly[bj+1],'alley',E.y0);
     const rest=mW?[bx0,ax-2.5]:[ax+2.5,bx1];
     if(rest[1]-rest[0]>=25)buildRun(frontLots(rest[0],by0,rest[1],by1,mW?'w':'e',E.front,Math.floor(rest[1]-rest[0]),'res',eraIdx,q),eraIdx,q,true);
     continue;}
    let depth=Math.floor((by1-by0)/2);
    if(E.alley){const ay=Math.round(mid);stq(q,lx[bi],ay,lx[bi+1],ay,'alley',E.y0);depth=Math.floor((by1-by0-ROW.alley)/2);}
    buildRun(frontLots(bx0,by0,bx1,by1,'n',E.front,depth,'res',eraIdx,q),eraIdx,q,true);
    buildRun(frontLots(bx0,by0,bx1,by1,'s',E.front,depth,'res',eraIdx,q),eraIdx,q,true);
   }};};
 const tplLoops=(q     ,eraIdx     )=>{
  const E=ERAS[eraIdx],I=inset(q),rows=5,sp=QQ/5,lines       =[];
  for(let k=1;k<rows;k++){const vy=Math.round(q.y0+k*sp);
   /* every other street stops short of one side: the dead end of a warped-parallel plat */
   const stub=k%2===0,east=rT()<.5;
   const s=stq(q,stub&&!east?q.x0+60:q.x0,vy,stub&&east?q.x1-60:q.x1,vy,'pwlocal',E.y0,stub?{deadEnd:1}:null);lines.push(s);}
  return()=>{
   let prev=I.y0;
   for(let k=1;k<=rows;k++){
    const s     =k<rows?lines[k-1]:null,top=prev,bot=s?s.y0-ROW.pwlocal/2:I.y1,d=Math.floor((bot-top)/2),up       =k>1?lines[k-2]:null;
    const reach=(st0     ,L     )=>!st0||(L.x0>=st0.x0-2&&L.x1<=st0.x1+2);
    const run=(a     ,b     )=>{
     const north=frontLots(a,top,b,bot,'n',E.front,d,'res',eraIdx,q).filter(L=>reach(up,L));
     const south=frontLots(a,top,b,bot,'s',E.front,d,'res',eraIdx,q).filter(L=>reach(s,L));
     buildRun(north,eraIdx,q,false);buildRun(south,eraIdx,q,false);};
    if(k===3&&!q.noCivic){const a=I.x0+(I.x1-I.x0)*.35,b=I.x0+(I.x1-I.x0)*.65;
     slots.push({id:slots.length,x0:Math.round(a),y0:Math.round(top),x1:Math.round(b),y1:Math.round(bot),cat:'civic',era:eraIdx,q:q.id});q.civic=slots.length-1;
     run(I.x0,a);run(b,I.x1);}
    else run(I.x0,I.x1);
    prev=s?s.y0+ROW.pwlocal/2:prev;}};};
 const tplLolli     =(q     ,eraIdx     )=>{
  const E=ERAS[eraIdx],I=inset(q),mx=Math.round((q.x0+q.x1)/2);
  /* A spine through the forty, joined at both ends or (EST half the time) at one: one way in, or two. */
  const both=rT()<.5,north=rT()<.5;
  const sp=92,n=Math.floor((I.y1-I.y0)/sp);
  if(both)stq(q,mx,q.y0,mx,q.y1,'spine',E.y0);
  else{const endY=north?Math.round(I.y0+sp*(n-.5)+20):Math.round(I.y0+sp*.5-20);
   stq(q,mx,north?q.y0:endY,mx,north?endY:q.y1,'spine',E.y0,{deadEnd:1,bulb:{x:mx,y:endY,r:13}});}
  /* the ways in, and how far a door is from them by the spine and its court (for siting by road distance) */
  q.gates=(both?[[mx,q.y0],[mx,q.y1]]:[[mx,north?q.y0:q.y1]]).map(gt=>[gt[0],gt[1],spec.river&&gt[1]>riverY(gt[0])?1:0]);
  {let s=0;for(let k=0;k<n;k++){const cy=I.y0+sp*(k+.5);s+=Math.min(...q.gates.map((gt     )=>Math.abs(cy-gt[1])));}q.inner=s/Math.max(1,n)+(I.x1-I.x0)/4;}
  const courts       =[];
  for(let k=0;k<n;k++){const cy=Math.round(I.y0+sp*(k+.5));
   for(const dir of [-1,1]){const xEnd=dir<0?Math.round(I.x0+46):Math.round(I.x1-46);
    courts.push({s:stq(q,Math.min(mx,xEnd),cy,Math.max(mx,xEnd),cy,'court',E.y0,{deadEnd:1,bulb:{x:xEnd,y:cy,r:13}}),k,dir,cy,xEnd});}}
  return()=>{
   for(const c of courts){const {k,dir,cy,xEnd}=c;
    const a=dir<0?xEnd-6:mx+ROW.spine/2,b=dir<0?mx-ROW.spine/2:xEnd+6;
    if(k===Math.floor(n/2)&&dir>0&&!q.noCivic){slots.push({id:slots.length,x0:Math.round(a),y0:Math.round(cy-sp/2),x1:Math.round(b),y1:Math.round(cy+sp/2),cat:'civic',era:eraIdx,q:q.id});q.civic=slots.length-1;continue;}
    const d=Math.floor((sp-ROW.court)/2);
    buildRun(frontLots(a,cy+ROW.court/2,b,cy+ROW.court/2+d,'n',E.front,d,'res',eraIdx,q),eraIdx,q,false);
    buildRun(frontLots(a,cy-ROW.court/2-d,b,cy-ROW.court/2,'s',E.front,d,'res',eraIdx,q),eraIdx,q,false);}};};
 const tplNeo=(q     ,eraIdx     )=>{
  const E=ERAS[eraIdx],n=3,sp=QQ/n,lx=[q.x0],ly=[q.y0];
  for(let k=1;k<n;k++){const vx=Math.round(q.x0+k*sp),vy=Math.round(q.y0+k*sp);lx.push(vx);ly.push(vy);stq(q,vx,q.y0,vx,q.y1,'neo',E.y0);stq(q,q.x0,vy,q.x1,vy,'neo',E.y0);}
  lx.push(q.x1);ly.push(q.y1);
  const rowX=(k     )=>k===0||k===n?rowOfLine('x',lx[k]):ROW.neo,rowY=(k     )=>k===0||k===n?rowOfLine('y',ly[k]):ROW.neo;
  return()=>{
   for(let bi=0;bi<n;bi++)for(let bj=0;bj<n;bj++){
    const bx0=lx[bi]+rowX(bi)/2,bx1=lx[bi+1]-rowX(bi+1)/2,by0=ly[bj]+rowY(bj)/2,by1=ly[bj+1]-rowY(bj+1)/2;
    if(bi===1&&bj===1&&!q.noCivic){slots.push({id:slots.length,x0:Math.round(bx0),y0:Math.round(by0),x1:Math.round(bx1),y1:Math.round(by1),cat:'civic',era:eraIdx,q:q.id});q.civic=slots.length-1;continue;}
    const ay=Math.round((by0+by1)/2);stq(q,lx[bi],ay,lx[bi+1],ay,'alley',E.y0);
    const depth=Math.floor((by1-by0-ROW.alley)/2);
    buildRun(frontLots(bx0,by0,bx1,by1,'n',E.front,depth,'res',eraIdx,q),eraIdx,q,false);
    buildRun(frontLots(bx0,by0,bx1,by1,'s',E.front,depth,'res',eraIdx,q),eraIdx,q,false);}};};
 /* Garden apartments: three-storey walk-ups of twelve flats round their parking, in a quarter of the forty (EST 12-15
    flats an acre), kept off the forty's streets. */
 const quarterOf=(q     ,k     )=>{const I=inset(q),hx=Math.round((I.x0+I.x1)/2),hy=Math.round((I.y0+I.y1)/2);return[[I.x0,I.y0,hx,hy],[hx,I.y0,I.x1,hy],[I.x0,hy,hx,I.y1],[hx,hy,I.x1,I.y1]][k];};
 const tplApart=(q     ,eraIdx     ,k     )=>{
  const R=quarterOf(q,k),L=lot(R[0],R[1],R[2],R[3],'apart',eraIdx,'n',q),e=Math.min(5,eraIdx+(rT()<.8?0:1));
  for(let y=R[1]+14;y+13<R[3]-8;y+=38)for(let x=R[0]+10;x+40<R[2]-6;x+=52){
   const r={x0:Math.round(x),y0:Math.round(y),x1:Math.round(x)+40,y1:Math.round(y)+13};
   if(!buildable(r.x0,r.y0,r.x1,r.y1)||hit(r,q.sr,3))continue;
   const b=mk(r.x0,r.y0,r.x1,r.y1,'apartment','apartment',3,e,null,{du:12,lotOf:L.id,front:'s'});b.year=yearIn(e);}};
 /* A mobile-home park (from 1960, at the edge; mobile homes are about 6 % of US housing units, ACS as recalled; EST 8-12
    homes an acre): private lanes off the forty's boundary street, single-wides on both sides. */
 const tplMobile=(q     ,eraIdx     ,k     )=>{
  const R=quarterOf(q,k),north=k<2,yEdge=north?q.y0:q.y1;
  const L=lot(R[0],R[1],R[2],R[3],'mobile',eraIdx,north?'n':'s',q);
  for(let x=R[0]+22;x+20<R[2];x+=46){
   const s=stq(q,x,yEdge,x,north?R[3]-6:R[1]+6,'lane',ERAS[eraIdx].y0,{deadEnd:1,park:L.id});
   for(let y=(north?R[1]+6:R[1]+10);y+5<R[3]-6;y+=11)for(const dir of [-1,1]){
    const x0=dir<0?x-ROW.lane/2-19:x+ROW.lane/2+1,r={x0:Math.round(x0),y0:Math.round(y),x1:Math.round(x0)+18,y1:Math.round(y)+5};
    if(!buildable(r.x0,r.y0,r.x1,r.y1)||hit(r,q.sr.filter((z     )=>z!==q.sr[q.sr.length-1]),1))continue;
    const b=mk(r.x0,r.y0,r.x1,r.y1,'house','mobile',1,eraIdx,null,{du:1,lotOf:L.id,front:dir<0?'e':'w',lane:s?streets.length-1:-1,beds:K.mobile.beds});b.year=yearIn(eraIdx);}}};
 /* Industry by the railway: big lots, warehouses and works (EST sizes). */
 const tplIndustry=(q     ,eraIdx     )=>{const I=inset(q);
  /* the works' own roads: one in the gap above each row of lots after the first, from boundary to boundary */
  for(let y=I.y0+8+95;y+70<I.y1;y+=95)stq(q,q.x0,Math.round(y-12.5),q.x1,Math.round(y-12.5),'local',ERAS[eraIdx].y0);
  return()=>{for(let y=I.y0+8;y+70<I.y1;y+=95)for(let x=I.x0+8;x+110<I.x1;x+=130){
   if(!buildable(x,y,x+110,y+70)||hit({x0:x,y0:y,x1:x+110,y1:y+70},q.ex))continue;
   const L=lot(x,y,x+110,y+70,'ind',eraIdx,'n',q),wh=rT()<.6,e=Math.min(5,eraIdx+(rT()<.7?0:1));
   const b=mk(x+10,y+10,x+10+(wh?60:75),y+10+(wh?40:45),wh?'warehouse':'factory',wh?'warehouse':'factory',1,e,L);b.year=yearIn(e);}};};
 /* Commercial frontage on the through roads (from 1946): at each arterial- or collector-facing corner of a new forty, a
    slot about 90 m deep and 150 long, cut short where the forty's own streets come (filled by the services). */
 const stripSlots=(q     ,eraIdx     )=>{
  for(const [ax,v] of [['x',q.x0],['x',q.x1],['y',q.y0],['y',q.y1]]){
   if(lineClass(ax,v)==='quarter')continue;
   const hw=rowOfLine(ax,v)/2;
   for(const end of [0,1]){
    let r;
    if(ax==='x'){const x0=v===q.x0?v+hw:v-hw-90,y0=end?q.y1-14-150:q.y0+14;r={x0:Math.round(x0),y0:Math.round(y0),x1:Math.round(x0+90),y1:Math.round(y0+150)};}
    else{const y0=v===q.y0?v+hw:v-hw-90,x0=end?q.x1-14-150:q.x0+14;r={x0:Math.round(x0),y0:Math.round(y0),x1:Math.round(x0+150),y1:Math.round(y0+90)};}
    /* shrink away from the forty's own streets: the depth first, then the length */
    for(let tries=0;tries<12&&hit(r,q.sr,2);tries++){
     if(ax==='x'){if(v===q.x0)r.x1-=10;else r.x0+=10;if(r.x1-r.x0<45){if(end)r.y0+=20;else r.y1-=20;r.x1=v===q.x0?r.x0+90:r.x1;r.x0=v===q.x0?r.x0:r.x1-90;}}
     else{if(v===q.y0)r.y1-=10;else r.y0+=10;if(r.y1-r.y0<45){if(end)r.x0+=20;else r.x1-=20;r.y1=v===q.y0?r.y0+90:r.y1;r.y0=v===q.y0?r.y0:r.y1-90;}}}
    if(hit(r,q.sr,2)||r.x1-r.x0<40||r.y1-r.y0<40||hit(r,q.ex,2))continue;
    if(!buildable(r.x0+5,r.y0+5,r.x1-5,r.y1-5))continue;
    slots.push({id:slots.length,...r,cat:'strip',era:eraIdx,q:q.id,face:ax==='x'?(v===q.x0?'w':'e'):(v===q.y0?'n':'s')});q.ex.push(r);}}};

 const take=(q     ,eraIdx     ,why      )=>{
  q.taken=1;q.eraIdx=eraIdx;edges(q,eraIdx);
  if(why==='core'){q.use='core';q.tpl='grid';tplGrid(q,eraIdx,true)();return;}
  const E=ERAS[eraIdx];
  if(q.rail&&E.y0>=1900&&rG()<.65){q.use='industry';q.tpl='industry';tplIndustry(q,eraIdx)();return;}
  q.use='res';q.tpl=E.tpl;
  const lay=({grid:tplGrid,loops:tplLoops,lolli:tplLolli,neo:tplNeo}       )[E.tpl](q,eraIdx,false);
  if(E.y0>=1946)stripSlots(q,eraIdx);
  const cx=(q.x0+q.x1)/2-C.x,cy=(q.y0+q.y1)/2-C.y,far=Math.sqrt(cx*cx+cy*cy)>1200;
  if(E.y0>=1960&&rG()<.18){const k=Math.floor(rG()*4),R=quarterOf(q,k);q.ex.push({x0:R[0],y0:R[1],x1:R[2],y1:R[3]});tplApart(q,eraIdx,k);}
  else if(E.y0>=1946&&far&&rG()<.07){const k=Math.floor(rG()*4),R=quarterOf(q,k);q.ex.push({x0:R[0],y0:R[1],x1:R[2],y1:R[3]});q.mobile=1;tplMobile(q,eraIdx,k);}
  lay();};

 /* The growth: decade by decade, the forties bid for by access, slope, floodplain and adjacency (Alonso's bid-rent model
    in its simplest form, as recalled; weights EST from the prototype). */
 const duTo=(i     )=>{let n=0;for(let k=0;k<=i;k++)n+=duE[k];return n;};
 const steepFor     ={grid:.35,loops:.45,lolli:.55,neo:.35};
 const care=Math.round(N*S.livingParam('careHomeShare')),beds=N>=12000?Math.round(N/1000*S.livingParam('hospitalBeds')):0;
 /* The dwellings the register needs: its households (2.47 people on the ACS shape it draws) and about 8 % vacant. */
 const needFinal=Math.ceil((N-care-Math.round(beds*.63))/2.47/(1-S.livingParam('vacantDwellings')));
 const needAt=(i     )=>i===5?needFinal:Math.ceil(needFinal*GROW.popShare[i]);
 const qc=qOf(C.x+1,C.y+1);
 const coreQ=[qOf(C.x-1,C.y-1),qOf(C.x+1,C.y-1),qOf(C.x-1,C.y+1),qOf(C.x+1,C.y+1)].filter(Boolean);
 const bid=(q     ,eraIdx     )=>{
  const cx=(q.x0+q.x1)/2,cy=(q.y0+q.y1)/2;
  let adj=0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=qAt(q.i+a,q.j+b);if(n&&n.taken)adj++;}
  if(!adj&&eraIdx<3)return null;                                   // pre-war additions are contiguous
  const travel=Math.abs(cx-C.x)+Math.abs(cy-C.y);                  // along the section-line grid
  const onArt=lineClass('x',q.x0)!=='quarter'||lineClass('x',q.x1)!=='quarter'||lineClass('y',q.y0)!=='quarter'||lineClass('y',q.y1)!=='quarter';
  return -travel/400-q.steep*4-q.flood*3+adj*.9+(onArt?.4:0)+(q.rail?-.3:0)+rG()*.6;};
 const takeBest     =(eraIdx     )=>{
  let bq=null,bs=-1e9;const lim=steepFor[ERAS[eraIdx].tpl];
  for(const q of Q){if(q.taken||q.flood>=.6||q.steep>=lim||q.chan>.08)continue;const s=bid(q,eraIdx);if(s!=null&&s>bs){bs=s;bq=q;}}
  if(bq)take(bq,eraIdx);return bq;};
 let svcMs=0,closed=false;
 for(let i=0;i<ERAS.length;i++){
  if(i===0){
   /* The original plat: the forties round the crossing, two for a small town, four from 6,000 (EST). */
   const want=N<6000?2:4,order=coreQ.slice().sort((a,b)=>(a.j-b.j)||(a.i-b.i)).filter(q=>q.flood<.6&&q.chan<.08);
   for(const q of order.slice(0,want))take(q,0,'core');
  }
  let guard=0;
  while(duTo(i)<needAt(i)&&guard++<600){if(!takeBest(i))break;}
  siteServices(i);
 }
 /* The register must find a dwelling for every household: top up with the last era's forties if the curve fell short. */
 {let guard=0;let have     =bld.reduce((s,b)=>s+b.du,0);
  while(have<needFinal&&guard++<200){const q=takeBest(5);if(!q)break;have=bld.reduce((s,b)=>s+b.du,0);}
  if(guard)siteServices(5);}
 lap('B growth');T['B growth']=+(T['B growth']-svcMs).toFixed(2);T['C services']=+svcMs.toFixed(2);

 /* ===== C. SERVICES ===== */
 function siteServices(eraIdx     ){const ts0=now();try{siteServices0(eraIdx);}finally{svcMs+=now()-ts0;}}
 function siteServices0(eraIdx     ){
  const year=ERAS[eraIdx].y1,popQ=new Float64Array(Q.length);let POP=0;
  for(const q of Q)if(q.taken){let d=0;for(let k=0;k<=eraIdx;k++)d+=q.du[k];popQ[q.id]=d*GROW.hh;POP+=popQ[q.id];}
  /* Main Street's shops built by now are slots too. */
  for(const b of bld)if(b.main&&!b.slotted&&!b.gone&&b.eraIdx<=eraIdx&&b.kind==='shop'){b.slotted=1;const sl={id:slots.length,x0:b.x0,y0:b.y0,x1:b.x1,y1:b.y1,cat:'main',era:b.eraIdx,shop:b.id,q:b.q};slots.push(sl);shopSlot.set(b.id,sl);}
  if(spec.river&&!slots.some(s=>s.cat==='bank')){
   /* The water works' slot: on the bank nearest the core, beside Main Street's bridge. */
   const ry     =riverY(C.x),up     =ry<C.y,y0=up?Math.round(ry+RW/2+2):Math.round(ry-RW/2-2-60);
   slots.push({id:slots.length,x0:C.x+20,y0,x1:C.x+20+90,y1:y0+60,cat:'bank',era:eraIdx,q:-1});}
  /* EST about one civic building in ten from before 1950 stands empty today, its congregation or its pupils gone to newer
     ones (generator §6.1): closed before the last era's siting, so the town builds what replaces it where people now are. */
  if(eraIdx===5&&!closed){closed=true;const rC=rng('closures');for(const s of sites)if((s.k==='school'||s.k==='church')&&ERAS[s.era].y0<1950&&rC()<.1)s.vacant=1;}
  const radiusQ=(r     )=>Math.ceil(r/QQ)+1;
  /* Distance by road: along the section grid, and round by a bridge when the river is between (the county roads on the
     section lines bridge it; local streets stop at its bank). */
  const roadD=(sx     ,sy     ,ss     ,qx     ,qy     ,qs     )=>{let d=Math.abs(qx-sx)+Math.abs(qy-sy);
   if(spec.river&&ss!==qs){const lo=Math.min(sx,qx),hi=Math.max(sx,qx),k0     =Math.ceil((lo-C.x)/SEC),b     =C.x+k0*SEC;
    if(b>hi){const bl     =C.x+(k0-1)*SEC;d+=2*Math.min(b-hi,lo-bl);}}
   return d;};
  /* The forties a service at (sx, sy) reaches within r by road, with the share of each forty's ground in reach (its
     corners are up to a quarter section further or nearer than its middle). */
  const near=(sx     ,sy     ,r     ,fn     ,part     )=>{const ci=Math.floor((sx-qOff.x)/QQ),cj=Math.floor((sy-qOff.y)/QQ),R=radiusQ(r)+(part?1:0),ss=spec.river&&sy>riverY(sx)?1:0;
   for(let j=cj-R;j<=cj+R;j++)for(let i=ci-R;i<=ci+R;i++){const q=qAt(i,j);if(!q||!popQ[q.id])continue;
    if(part&&q.gates){/* a subdivision is reached by its gates, then along its spine and courts: its doors lie 0 to twice its
       mean inner run past the nearest gate */
     let dg=1e9;for(const gt of q.gates)dg=Math.min(dg,roadD(sx,sy,ss,gt[0],gt[1],gt[2]));
     const sh=Math.max(0,Math.min(1,(r-dg)/(2*q.inner)));if(sh>0)fn(q,sh);continue;}
    const d=roadD(sx,sy,ss,(q.x0+q.x1)/2,(q.y0+q.y1)/2,q.south);
    if(part){const sh=Math.max(0,Math.min(1,(r-d+QQ)/(2*QQ)));if(sh>0)fn(q,sh);}else if(d<r)fn(q,1);}};
  for(const SV of SERV){
   if(SV.from>year)continue;
   if(SV.minPop&&POP<SV.minPop)continue;
   if(SV.minTown&&N<SV.minTown)continue;
   const have       =sites.filter(s=>s.k===SV.k&&!s.vacant);
   const served=new Float64Array(Q.length);let cov=0;
   const serve=(q     ,add     )=>{const was=served[q.id],now=Math.min(1,was+add);served[q.id]=now;cov+=popQ[q.id]*(now-was);};
   const credit=SV.cover?1:.6;
   for(const s of have)if(SV.r<1e9)near(s.x,s.y,SV.r,(q     ,sh     )=>serve(q,credit*sh),SV.cover);
   const coverage=()=>POP?cov/POP:1;
   const target=SV.coverTo?1e4:Math.max(SV.min,Math.round(POP/SV.per ));
   let n=target-have.length;if(n<=0)continue;
   const kindOK=(sl     )=>!sl.used&&SV.cat.includes(sl.cat)&&(sl.cat==='main'||sl.cat==='bank'||(sl.x1-sl.x0>=fpOf(SV.k)[0]+6||sl.y1-sl.y0>=fpOf(SV.k)[0]+6)&&Math.min(sl.x1-sl.x0,sl.y1-sl.y0)>=Math.min(fpOf(SV.k)[0],fpOf(SV.k)[1])+4);
   const kh=hs(SV.k),jitter=(sl     )=>{let h=Math.imul(sl.id+1,0x9e3779b1)^Math.imul(kh,0x85ebca6b)^SEED;h=Math.imul(h^(h>>>15),0x2c1b3c6d);return((h^(h>>>12))>>>0&1023)/1023*.01;};
   const fixedScore     =(sl     )=>{const sx=(sl.x0+sl.x1)/2,sy=(sl.y0+sl.y1)/2;
    if(SV.high)return zAt(sx,sy);
    if(SV.river)return-Math.abs(sy-riverY(sx))/100-(Math.abs(sx-C.x)+Math.abs(sy-C.y))/2000;
    if(SV.depot){const ry     =rail?rail.y0+rs*mainX:C.y;return-(Math.abs(sx-mainX)+Math.abs(sy-ry))/100;}
    return-(Math.abs(sx-C.x)+Math.abs(sy-C.y))/300+(sl.cat==='main'?2:0);};
   const gainOf=(sl     )=>{let g=0;near((sl.x0+sl.x1)/2,(sl.y0+sl.y1)/2,SV.r,(q     ,sh     )=>{g+=popQ[q.id]*Math.min(sh,1-served[q.id]);},SV.cover);return g;};
   let cand       =slots.filter(kindOK);
   if(!cand.length&&SV.spill){const cat0=SV.cat;SV.cat=SV.spill;cand=slots.filter(kindOK);SV.cat=cat0;}
   if(!cand.length)continue;
   if(SV.r>=1e9){
    for(;n>0;n--){let bs=-1e9,bsl=null;for(const sl of cand){if(sl.used)continue;const sc=fixedScore(sl)+jitter(sl);if(sc>bs){bs=sc;bsl=sl;}}if(!bsl)break;place(SV,bsl,eraIdx);}
    continue;}
   /* Lazy greedy (Minoux 1978): gains only fall as people are served, so a slot whose recomputed gain still tops the
      heap is the best; the rest wait with their old gain as a bound. The same answers as the full rescan. */
   const heap       =[];const push     =(e     )=>{heap.push(e);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p].g>e.g||heap[p].g===e.g&&heap[p].id<e.id)break;heap[i]=heap[p];i=p;}heap[i]=e;};
   const pop     =()=>{const top       =heap[0],last     =heap.pop();if(heap.length){let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;const d=c+1;
     if(d<heap.length&&(heap[d].g>heap[c].g||heap[d].g===heap[c].g&&heap[d].id<heap[c].id))c=d;if(heap[c].g<last.g||heap[c].g===last.g&&heap[c].id>last.id)break;heap[i]=heap[c];i=c;}heap[i]=last;}return top;};
   for(const sl of cand)push({sl,id:sl.id,g:gainOf(sl)+jitter(sl),v:0});
   let ver=0,placed=0;
   while(n>0&&heap.length){
    if(SV.coverTo&&have.length+placed>=SV.min&&coverage()>=SV.coverTo)break;
    const e=pop();if(e.sl.used)continue;
    if(e.v!==ver){e.g=gainOf(e.sl)+jitter(e.sl);e.v=ver;push(e);continue;}
    /* a count is placed whatever its gain (the gain says where); coverage stops when nobody is left to cover */
    if(SV.coverTo&&e.g<=.011&&have.length+placed>=SV.min)break;
    const s=place(SV,e.sl,eraIdx);ver++;n--;placed++;
    near(s.x,s.y,SV.r,(q     ,sh     )=>serve(q,credit*sh),SV.cover);
   }
  }
  /* What the town's services sit on: a building of the kind, or the shop on Main Street it took over. */
  function place(SV     ,sl     ,eraIdx     ){
   sl.used=SV.k;let b     ;
   if(sl.cat==='main'){b=bld[sl.shop];b.kind=SV.k;b.type=SV.k;b.serviceOn=1;
    /* a place that needs more front than a 25 ft lot takes its free neighbours along the same face (EST) */
    for(let want=(SV.lots||1)-1,guard=0;want>0&&guard<6;guard++){
     const nb     =bld.find(o=>o.main&&!o.gone&&o!==b&&o.kind==='shop'&&o.x0===b.x0&&o.x1===b.x1&&(o.y0===b.y1||o.y1===b.y0)&&!(shopSlot.get(o.id)||{}).used);
     if(!nb)break;
     b.y0=Math.min(b.y0,nb.y0);b.y1=Math.max(b.y1,nb.y1);b.storeys=Math.max(b.storeys,nb.storeys);nb.gone=1;setDu(nb,0);
     const s2=shopSlot.get(nb.id);if(s2)s2.used='merged';if(nb.lot>=0)lots[nb.lot].b=b.id;want--;}}
   else{const fp=fpOf(SV.k),w=Math.min(fp[0],sl.x1-sl.x0-6),d=Math.min(fp[1],sl.y1-sl.y0-6);
    const x0=Math.round((sl.x0+sl.x1-w)/2),y0=Math.round((sl.y0+sl.y1-d)/2),k=K[SV.k]||{};
    b=mk(x0,y0,x0+w,y0+d,SV.k,SV.k,Math.max(1,k.storeys||1),eraIdx,null,{du:0,front:sl.face||'s',slot:sl.id});b.year=yearIn(eraIdx);}
   const s={k:SV.k,b:b.id,x:(b.x0+b.x1)/2,y:(b.y0+b.y1)/2,era:eraIdx,label:SV.label,pupils:SV.pupils||0};
   sites.push(s);return s;}
 }
 function fpOf(k     ){const d=K[k];return d&&d.fp?d.fp:[20,16];}

 /* ===== D. STREETS: the river, the railway, Main Street ===== */
 /* Local streets stop at the river's bank and at the railway's bench; the through roads cross them, the river on a
    bridge and the railway at grade. */
 const crossings=[];
 const finalStreets=[],removed       =[];
 const cutOut=(s     ,vert     ,lo     ,hi     ,kind     ,cx      ,cy      )=>{lo=Math.round(lo);hi=Math.round(hi);if(hi-lo<1)return;
  removed.push({s,vert,lo,hi,kind,ax:vert?s.x0:lo,ay:vert?lo:s.y0,bx:vert?s.x0:hi,by:vert?hi:s.y0,cx:cx!=null?Math.round(cx):0,cy:cy!=null?Math.round(cy):0});};
 for(const s of streets){
  const through=!!THROUGH[s.kind],vert=s.x0===s.x1;
  /* the cuts along the street: [from, to) pieces to drop (river banks for locals) and points to note */
  let pieces=[[vert?s.y0:s.x0,vert?s.y1:s.x1,0]];
  if(spec.river){
   const hits=[];
   if(vert){const ry=riverY(s.x0);if(s.y0<ry&&s.y1>ry)hits.push([ry-RW/2,ry+RW/2]);}
   else{let inside=false,a=0;for(let x=s.x0;x<=s.x1;x+=6){const c=inChan(x,s.y0,0);if(c&&!inside){inside=true;a=x;}else if(!c&&inside){inside=false;hits.push([a,x]);}}if(inside)hits.push([a,s.x1]);}
   for(const [a,b] of hits){const out=[];
    for(const p of pieces){if(b<=p[0]||a>=p[1]){out.push(p);continue;}
     if(through){if(a-12>p[0])out.push([p[0],Math.round(a-12),p[2]]);out.push([Math.round(Math.max(p[0],a-12)),Math.round(Math.min(p[1],b+12)),1]);if(b+12<p[1])out.push([Math.round(b+12),p[1],p[2]]);}
     else{if(a-6>p[0]+2)out.push([p[0],Math.round(a-6),p[2]]);if(b+6<p[1]-2)out.push([Math.round(b+6),p[1],p[2]]);
      cutOut(s,vert,a-6>p[0]+2?a-6:p[0],b+6<p[1]-2?b+6:p[1],'river');}}
    pieces=out;}
  }
  if(rail&&s.kind!=='alley'){
   const out=[];
   for(const p of pieces){
    let t=null;
    if(vert){const y=rail.y0+rs*s.x0;if(y>p[0]&&y<p[1])t=y;}else{const x=(s.y0-rail.y0)/rs;if(x>p[0]&&x<p[1])t=x;}
    if(t==null){out.push(p);continue;}
    if(through){out.push(p);crossings.push({x:vert?s.x0:Math.round(t),y:vert?Math.round(t):s.y0,kind:'crossing'});}
    else{const cut=vert?GROW.bench*rl:GROW.bench*rl/rs;if(t-cut>p[0]+2)out.push([p[0],Math.round(t-cut),p[2]]);if(t+cut<p[1]-2)out.push([Math.round(t+cut),p[1],p[2]]);
     cutOut(s,vert,t-cut>p[0]+2?t-cut:p[0],t+cut<p[1]-2?t+cut:p[1],'rail',vert?s.x0:t,vert?t:s.y0);}}
   pieces=out;}
  else if(rail&&s.kind==='alley'){
   const out=[];for(const p of pieces){let t=null;if(vert){const y=rail.y0+rs*s.x0;if(y>p[0]&&y<p[1])t=y;}else{const x=(s.y0-rail.y0)/rs;if(x>p[0]&&x<p[1])t=x;}
    if(t==null){out.push(p);continue;}const cut=GROW.bench;if(t-cut>p[0]+2)out.push([p[0],Math.round(t-cut),p[2]]);if(t+cut<p[1]-2)out.push([Math.round(t+cut),p[1],p[2]]);}pieces=out;}
  for(const p of pieces){if(p[1]-p[0]<1)continue;
   const n={...s};if(vert){n.y0=p[0];n.y1=p[1];}else{n.x0=p[0];n.x1=p[1];}
   if(p[2])n.bridge=1;
   if((p[0]!==(vert?s.y0:s.x0)||p[1]!==(vert?s.y1:s.x1))&&!p[2]&&!through)n.deadEnd=1;
   finalStreets.push(n);}
 }
 if(S.townStreetGraph&&removed.length){
  /* Kruskal's way: every piece kept joins its ends; then each piece cut out, in order, is put back only if it joins two
     parts the rest leaves apart. So nothing is cut off, and no crossing is kept that the streets do not need. */
  const all=finalStreets.map((s,i)=>({id:i,a:[s.x0,s.y0],b:[s.x1,s.y1],kind:s.kind}));
  const k0=all.length;for(const rm of removed)all.push({id:all.length,a:[rm.ax,rm.ay],b:[rm.bx,rm.by],kind:rm.s.kind});
  const Gt=S.townStreetGraph({streets:all}),par=new Int32Array(Gt.n);for(let i=0;i<Gt.n;i++)par[i]=i;
  const fd=(i     )=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i];}return i;};
  for(const e of Gt.edges)if(e.s<k0){const a=fd(e.a),b=fd(e.b);if(a!==b)par[a]=b;}
  const back=new Uint8Array(removed.length);
  for(const e of Gt.edges)if(e.s>=k0){const a=fd(e.a),b=fd(e.b);if(a!==b){par[a]=b;back[e.s-k0]=1;}}
  removed.forEach((rm,i)=>{if(!back[i])return;
   const n={...rm.s};if(rm.vert){n.y0=rm.lo;n.y1=rm.hi;}else{n.x0=rm.lo;n.x1=rm.hi;}
   delete n.deadEnd;if(rm.kind==='river')n.bridge=1;else{n.crossing=1;crossings.push({x:rm.cx,y:rm.cy,kind:'crossing'});}
   finalStreets.push(n);});
 }
 if(S.townStreetGraph){
  for(let pass=0;pass<12;pass++){
   const all     =finalStreets.map((s,i)=>({id:i,a:[s.x0,s.y0],b:[s.x1,s.y1],kind:s.kind}));
   const Gt     =S.townStreetGraph({streets:all}),par=new Int32Array(Gt.n);for(let i=0;i<Gt.n;i++)par[i]=i;
   const fd=(i     )=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i];}return i;};
   for(const e of Gt.edges){const a=fd(e.a),b=fd(e.b);if(a!==b)par[a]=b;}
   let main=-1,bd=1e18;for(let v=0;v<Gt.n;v++){const d=Math.abs(Gt.x[v]-C.x)+Math.abs(Gt.y[v]-C.y);if(d<bd){bd=d;main=v;}}
   if(main<0)break;const M=fd(main);
   const mainS=[];for(const e of Gt.edges)if(fd(e.a)===M)mainS.push(all[e.s]);
   /* the nodes apart from the town, nearest it first */
   const apart=[];for(let v=0;v<Gt.n;v++)if(fd(v)!==M&&Gt.start[v+1]>Gt.start[v])apart.push(v);
   if(!apart.length)break;
   let best=null;
   for(const v of apart){const x     =Gt.x[v],y=Gt.y[v];
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let hitD=1e9;
     for(const s of mainS){const vert=s.a[0]===s.b[0];
      if(dx){if(vert){if(y>=Math.min(s.a[1],s.b[1])&&y<=Math.max(s.a[1],s.b[1])){const d=(s.a[0]-x)*dx;if(d>0&&d<hitD)hitD=d;}}
       else if(s.a[1]===y){for(const px of [s.a[0],s.b[0]]){const d=(px-x)*dx;if(d>0&&d<hitD)hitD=d;}}}
      else{if(!vert){if(x>=Math.min(s.a[0],s.b[0])&&x<=Math.max(s.a[0],s.b[0])){const d=(s.a[1]-y)*dy;if(d>0&&d<hitD)hitD=d;}}
       else if(s.a[0]===x){for(const py of [s.a[1],s.b[1]]){const d=(py-y)*dy;if(d>0&&d<hitD)hitD=d;}}}}
     if(hitD>SEC)continue;
     const x1=x+dx*hitD,y1=y+dy*hitD;
     /* not across the river or through the railway's bench (a crossing of its own would be a project, not an access road) */
     let ok=true;for(let t=0;t<=hitD&&ok;t+=8){const px=x+dx*t,py=y+dy*t;if(inChan(px,py,6))ok=false;}
     if(ok&&rail&&Math.sign(railSigned(x,y))!==Math.sign(railSigned(x1,y1)))ok=false;
     if(ok&&(!best||hitD<best.d))best={d:hitD,x,y,x1,y1};}}
   if(!best)break;
   const onLine=best.x===best.x1?Math.abs(((best.x-C.x)/QQ)-Math.round((best.x-C.x)/QQ))<1e-9:Math.abs(((best.y-C.y)/QQ)-Math.round((best.y-C.y)/QQ))<1e-9;
   const kind=onLine?lineClass(best.x===best.x1?'x':'y',best.x===best.x1?best.x:best.y):'local';
   const s     ={x0:Math.min(best.x,best.x1),y0:Math.min(best.y,best.y1),x1:Math.max(best.x,best.x1),y1:Math.max(best.y,best.y1),kind:kind==='arterial'?'collector':kind,era:1946,q:-1,access:1};
   finalStreets.push(s);
  }
 }
 /* Main Street: the section line through the core; its commercial stretch is wide, the rest is the county road's. */
 for(const s of finalStreets)if(s.x0===s.x1&&s.x0===mainX&&s.kind==='arterial'&&s.y1>C.y-mainLen-QQ/4&&s.y0<C.y+mainLen+QQ/4&&!s.bridge)s.kind='main';
 lap('D streets');

 /* ===== the plan's extent: the town and a margin of county, shifted to start at (0, 0) ===== */
 let bx0=1e9,by0=1e9,bx1=-1e9,by1=-1e9;
 for(const b of bld){if(b.x0<bx0)bx0=b.x0;if(b.y0<by0)by0=b.y0;if(b.x1>bx1)bx1=b.x1;if(b.y1>by1)by1=b.y1;}
 const M=GROW.margin;
 const OX=Math.max(0,Math.floor((bx0-M)/100)*100),OY=Math.max(0,Math.floor((by0-M)/100)*100);
 const EX=Math.min(W,Math.ceil((bx1+M)/100)*100),EY=Math.min(H,Math.ceil((by1+M)/100)*100);
 const PW=EX-OX,PH=EY-OY,cw=Math.ceil(PW/100),ch=Math.ceil(PH/100);
 const clipS=[];
 for(const s of finalStreets){
  const x0=Math.max(OX,s.x0),x1=Math.min(EX,s.x1),y0=Math.max(OY,s.y0),y1=Math.min(EY,s.y1);
  if(x0>x1||y0>y1)continue;if(s.x0===s.x1&&(s.x0<OX||s.x0>EX))continue;if(s.y0===s.y1&&(s.y0<OY||s.y0>EY))continue;
  if(x0===x1&&y0===y1)continue;
  clipS.push({...s,x0:x0-OX,y0:y0-OY,x1:x1-OX,y1:y1-OY,edge:(x0!==s.x0||x1!==s.x1||y0!==s.y0||y1!==s.y1)?1:0});}
 const cx0=C.x-OX,cy0=C.y-OY;

 /* ===== names (generator §4.3) ===== */
 const rN=rng('names');
 /* Additions: contiguous forties of one era and use, one plat (EST), each named. */
 const par=Q.map((q     )=>q.id),find=(i     )=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i];}return i;};
 for(const q of Q){if(!q.taken)continue;for(const [a,b] of [[1,0],[0,1]]){const n=qAt(q.i+a,q.j+b);if(n&&n.taken&&n.eraIdx===q.eraIdx&&n.use===q.use&&!(q.use==='core'||n.use==='core'))par[find(n.id)]=find(q.id);}}
 const additions=new Map();
 for(const q of Q){if(!q.taken)continue;const r=find(q.id);let A=additions.get(r);
  if(!A){const E=ERAS[q.eraIdx],cxq=(q.x0+q.x1)/2,cyq=(q.y0+q.y1)/2,nearRiver=spec.river&&Math.abs(cyq-riverY(cxq))<QQ*.9,nearRail=q.rail;
   const theme=THEMES[Math.floor(rN()*THEMES.length)];
   const name=q.use==='core'?'the Original Town, '+E.y0:q.use==='industry'?(nearRail?'the Railroad Addition':'the Industrial Park')+', '+(E.y0+Math.floor(rN()*10)):
    E.y0<1946?(nearRiver?'Riverside':SURNAMES[Math.floor(rN()*SURNAMES.length)]+"'s")+' Addition, '+(E.y0+Math.floor(rN()*(E.y1-E.y0))):
    theme+' '+PLAT[Math.floor(rN()*PLAT.length)]+', '+(E.y0+Math.floor(rN()*(E.y1-E.y0)));
   A={id:additions.size,name,theme,era:E.y0,use:q.use,tpl:q.tpl,forties:[]};additions.set(r,A);}
  A.forties.push(q.id);q.add=A.id;}
 const addList=[...additions.values()];
 /* Lines through the town: N-S numbered east of Main Street, presidents west of it; E-W trees, nearest the baseline first. */
 const nsX=[...new Set(clipS.filter(s=>s.x0===s.x1&&(s.kind==='local'||s.kind==='quarter')).map(s=>s.x0))].sort((a,b)=>a-b);
 const ewY=[...new Set(clipS.filter(s=>s.y0===s.y1&&(s.kind==='local'||s.kind==='quarter')).map(s=>s.y0))].sort((a,b)=>Math.abs(a-cy0)-Math.abs(b-cy0)||a-b);
 const nameNS=new Map(),nameEW=new Map();
 {let e=0,w=0;for(const x of nsX.filter(x=>x>cx0))nameNS.set(x,ORD(++e)+' Avenue');for(const x of nsX.filter(x=>x<cx0).reverse())nameNS.set(x,PRES[w++%PRES.length]+' Street');
  let t=0;for(const y of ewY)nameEW.set(y,TREES[t++%TREES.length]+' Street');}
 const colName=new Map();let ci=0,cr=10;const countyName=new Map();
 const subName=new Map();
 for(const s of clipS){
  if(s.kind==='alley'){s.name='an alley';continue;}
  if(s.kind==='main'||s.x0===s.x1&&s.x0===cx0&&(s.kind==='arterial')){s.name='Main Street';continue;}
  if(s.kind==='arterial'){const key=(s.x0===s.x1?'x':'y')+(s.x0===s.x1?s.x0:s.y0);
   if(s.y0===s.y1&&s.y0===cy0){s.name='Central Avenue';continue;}
   if(!countyName.has(key))countyName.set(key,'County Road '+(cr+=2));s.name=countyName.get(key);continue;}
  if(s.kind==='collector'){const key=(s.x0===s.x1?'x':'y')+(s.x0===s.x1?s.x0:s.y0);if(!colName.has(key))colName.set(key,COLLECTORS[ci++%COLLECTORS.length]);s.name=colName.get(key);continue;}
  if((s.kind==='local'||s.kind==='quarter')){s.name=s.x0===s.x1?(nameNS.get(s.x0)||'a road'):(nameEW.get(s.y0)||'a road');continue;}
  /* subdivision streets: the addition's theme, one name a street */
  const q     =s.q>=0?Q[s.q]:null,A=q&&q.add!=null?addList[q.add]:null,key=(A?A.id:-1)+':'+s.kind+':'+(s.x0===s.x1?'x'+s.x0:'y'+s.y0);
  if(!subName.has(key)){const th=A?A.theme:THEMES[Math.floor(rN()*THEMES.length)],word=subName.size%3===0?th:THEMES[Math.floor(rN()*THEMES.length)];
   const suf=SUF[s.kind]||['Street'];subName.set(key,word+' '+suf[Math.floor(rN()*suf.length)]);}
  s.name=subName.get(key);}
 lap('E names');

 /* ===== E/F. the plan's records ===== */
 const plan=S.newTownPlan({seed:SEED});
 plan.origin={x:0,y:0};plan.cell=100;
 const cells=S.townPlanCells(plan,cw,ch);
 const cellOf=(x     ,y     )=>Math.min(ch-1,Math.max(0,Math.floor(y/100)))*cw+Math.min(cw-1,Math.max(0,Math.floor(x/100)));
 const PS=plan.streets;
 for(const s of clipS){
  const len=(s.x1-s.x0)+(s.y1-s.y0),za=zAt(s.x0+OX,s.y0+OY),zb=zAt(s.x1+OX,s.y1+OY);
  let grade=len>0?Math.abs(zb-za)/len:0;
  if(len>120){for(let t=60;t<len;t+=60){const x=s.x0===s.x1?s.x0:s.x0+t,y=s.x0===s.x1?s.y0+t:s.y0,z1=zAt(x+OX,y+OY),x2=s.x0===s.x1?s.x0:s.x0+t-60,y2=s.x0===s.x1?s.y0+t-60:s.y0;grade=Math.max(grade,Math.abs(z1-zAt(x2+OX,y2+OY))/60);}}
  const r     ={id:PS.length,a:[s.x0,s.y0],b:[s.x1,s.y1],cls:CLS[s.kind],width:PAVE[s.kind],name:s.name,
   kind:s.kind,row:ROW[s.kind],era:s.era,grade:+(grade*100).toFixed(1),forty:s.q};
  if(s.deadEnd)r.deadEnd=1;if(s.bulb)r.bulb={x:s.bulb.x-OX,y:s.bulb.y-OY,r:s.bulb.r};if(s.bridge)r.bridge=1;if(s.county)r.county=1;if(s.edge)r.edge=1;if(s.park!=null)r.park=1;
  PS.push(r);}
 /* The streets' index, for fronts and addresses: buckets of 64 m. */
 const SB=64,sbw=Math.ceil(PW/SB)+1,sbh=Math.ceil(PH/SB)+1,sbk=new Map();
 for(const s of PS){if(s.cls===4&&s.kind==='alley')continue;const x0=Math.floor(Math.min(s.a[0],s.b[0])/SB),x1=Math.floor(Math.max(s.a[0],s.b[0])/SB),y0=Math.floor(Math.min(s.a[1],s.b[1])/SB),y1=Math.floor(Math.max(s.a[1],s.b[1])/SB);
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const k=j*sbw+i;let a=sbk.get(k);if(!a)sbk.set(k,a=[]);a.push(s.id);}}
 /* The street a face looks onto: the nearest parallel street within 45 m of the face's middle. */
 const streetFacing=(fx     ,fy     ,horiz     )=>{let best=-1,bd=45;
  const i0=Math.floor((fx-45)/SB),i1=Math.floor((fx+45)/SB),j0=Math.floor((fy-45)/SB),j1=Math.floor((fy+45)/SB);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const a=sbk.get(j*sbw+i);if(!a)continue;
   for(const id of a){const s=PS[id],h=s.a[1]===s.b[1];if(h!==horiz)continue;
    const d=h?(fx>=s.a[0]-2&&fx<=s.b[0]+2?Math.abs(fy-s.a[1]):1e9):(fy>=s.a[1]-2&&fy<=s.b[1]+2?Math.abs(fx-s.a[0]):1e9);
    if(d<bd||d===bd&&id<best){bd=d;best=id;}}}
  return best;};
 const rE=rng('living');
 const B=plan.buildings,DW=plan.dwellings,WP=plan.workplaces,CT=plan.contents,SI=plan.sites;
 const idMap=new Int32Array(bld.length).fill(-1);
 /* Outbuildings after their houses, so a garage's id is never before its house's. */
 const order       =bld.map((b,i)=>i),srcOf=[];
 for(const i of order){
  const b     =bld[i];if(b.gone)continue;
  const k=K[b.type]||K[b.kind]||{};
  const x0=b.x0-OX,y0=b.y0-OY,x1=b.x1-OX,y1=b.y1-OY,w=x1-x0,d=y1-y0;
  const mat=b.material||(k.materials?pickW(rE,k.materials):'brick');
  const fall=fallOf(b.x0,b.y0,b.x1,b.y1),sl=slopeAt((b.x0+b.x1)/2,(b.y0+b.y1)/2);
  const hasBase=k.basement?rE()<k.basement:false;
  const floor=k.split?'split':hasBase?(sl>=.1&&sl<.25?'walkout':'basement'):b.main&&fall>.5?'stepped':fall>.6?'raised':'slab';
  const use=k.use||'work';
  const r     ={id:B.length,x:x0+w/2,y:y0+d/2,w,d,angle:0,kind:b.kind,era:b.year||ERAS[Math.max(0,Math.min(5,b.eraIdx))].y0,storeys:Math.max(1,b.storeys|0),material:mat,
   dwellings:[],workplace:-1,site:-1,cell:cellOf(x0+w/2,y0+d/2),
   x0,y0,x1,y1,type:b.type,use,lot:b.lot,forty:b.q,roof:b.roof||k.roof||'gable',floor,basement:hasBase?1:0,front:b.front||'s',fall:+fall.toFixed(2),street:-1,num:0};
  if(b.half)r.half=1;if(b.party)r.party=1;if(b.main)r.main=1;if(b.garage)r.garage={...b.garage,building:b.garage.building!=null?b.garage.building:undefined};
  if(b.of!=null)r.of=b.of;
  if(k.bars)r.bars=1;if(k.shutter||(b.main&&rE()<.25))r.shutter=1;if(b.main&&rE()<.3)r.bars=1;
  idMap[i]=r.id;srcOf.push(i);B.push(r);
  cells.B[r.cell]+=w*d/1e4;
 }
 for(const r of B){if(r.of!=null)r.of=idMap[r.of];if(r.garage&&r.garage.building!=null)r.garage.building=idMap[r.garage.building];}
 /* Fronts and addresses: 100 numbers a block from Main Street (east-west streets) and from Central Avenue (north-south
    streets), odd on one side, even on the other (common US practice, EST). */
 for(const r of B){
  if(r.use==='out'||r.use==='util'&&!K[r.type]?.programme?.ground?.length)continue;
  const f=r.front,horiz=f==='n'||f==='s',fx=f==='w'?r.x0:f==='e'?r.x1:r.x,fy=f==='n'?r.y0:f==='s'?r.y1:r.y;
  let sid=streetFacing(fx,fy,horiz);
  if(sid<0){sid=streetFacing(horiz?r.x:fx,horiz?fy:r.y,!horiz);}
  if(sid<0)continue;
  const s=PS[sid],h=s.a[1]===s.b[1];r.street=sid;
  const dAlong=h?r.x-cx0:r.y-cy0,dir=h?(dAlong>=0?'E':'W'):(dAlong>=0?'S':'N'),dd=Math.abs(dAlong);
  const side=h?(r.y>s.a[1]?1:0):(r.x>s.a[0]?1:0);
  r.num=100*Math.floor(dd/100.5)+2*Math.floor((dd%100.5)/4.2)+(side?1:2);r.dir=s.name==='Main Street'&&!h?(dAlong>=0?'S':'N'):dir;
 }
 /* Sites. */
 const siteOf=new Map();
 for(const s of sites){
  const bi=idMap[s.b],r=B[bi],kind=SITE_KIND[s.k]||s.k,k=K[s.k]||{};
  const si     ={id:SI.length,kind,type:s.k,building:bi,x:+r.x.toFixed(1),y:+r.y.toFixed(1),cell:r.cell,sectors:null,beds:0,staff:0,
   label:s.label,area:Math.round(r.w*r.d*.8*Math.max(1,r.storeys)),era:r.era};
  if(s.vacant)si.vacant=1;
  r.site=si.id;SI.push(si);siteOf.set(bi,si);}
 const hosp=SI.find((s     )=>s.kind==='hospital');if(hosp)hosp.beds=beds;
 const cares=SI.filter((s     )=>s.kind==='care');for(const c of cares)c.beds=Math.max(10,Math.ceil(care/cares.length));
 /* Names for the places people talk about. */
 {let ch=0,ba=0,sc=0;const CH=["St Brendan's",'First Methodist','Grace Lutheran',"St Mary's",'First Baptist','Trinity Episcopal','Calvary Bible','Our Saviour','First Presbyterian',"St Joseph's",'Faith Community','Zion Lutheran'];
  const BARS=["Duffy's",'the Anchor','the Brass Rail',"Sully's",'the Corner Tap','the Depot Lounge',"Kelly's",'the Silver Dollar','the Elbow Room','the Huddle','the Rusty Nail','the Long Branch'];
  for(const s of SI){const r=B[s.building],sn=r.street>=0?PS[r.street].name:null;
   if(s.type==='church'){s.label=CH[ch++%CH.length];if(ch>CH.length)s.label+=' on '+(sn||'the edge of town');}
   else if(s.type==='bar'){s.label=BARS[ba++%BARS.length];}
   else if(s.type==='school'){s.label=PRES[(sc++*5+3)%PRES.length]+' Elementary';}
   else if(s.type==='highschool')s.label=sc>0?'the high school':'the high school';}}
 /* Dwellings (generator §11.1): a unit a dwelling, with its bedrooms, entrance and parking. */
 for(const r of B){
  const b     =bld[srcOf[r.id]],k=K[r.type]||K[r.kind]||{};const n=b.du|0;if(!n)continue;
  const f=r.front,ex=f==='w'?r.x0:f==='e'?r.x1:r.x,ey=f==='n'?r.y0:f==='s'?r.y1:r.y;
  const area=b.area||r.w*r.d*Math.max(1,r.storeys);
  const beds=k.beds||[1,2];
  const parking=r.main?'alley':r.type==='apartment'||r.type==='fourplex'?'lot':r.garage&&r.garage.attached?'garage':r.garage&&r.garage.building!=null?'garage':r.type==='mobile'?'pad':ERAS[Math.min(5,Math.max(0,b.eraIdx))].y0<1946?'kerb':'driveway';
  const per=r.type==='mainstreet'||r.main?Math.max(1,r.storeys-1):Math.max(1,r.storeys);
  for(let u=0;u<n;u++){
   const storey=r.main?1+u%Math.max(1,r.storeys-1):r.type==='townhouse'||r.type==='duplex'||r.type==='mobile'?0:Math.floor(u/Math.max(1,Math.ceil(n/per)));
   let ua=r.main?Math.min(160,r.w*r.d*.85):n>1?area/n:area;
   let br=beds[0]+Math.floor(rE()*(beds[1]-beds[0]+1));if(ua<55)br=Math.min(br,1);else if(ua<80)br=Math.min(br,2);
   /* a townhouse's or a duplex's own door; the rest share the building's */
   let e=[+ex.toFixed(1),+ey.toFixed(1)];
   if((r.type==='townhouse'||r.type==='duplex')&&n>1){const t=(u+.5)/n;e=f==='n'||f==='s'?[+(r.x0+r.w*t).toFixed(1),+ey.toFixed(1)]:[+ex.toFixed(1),+(r.y0+r.d*t).toFixed(1)];}
   const dw={id:DW.length,building:r.id,unit:u,storey,area:Math.round(ua),bedrooms:Math.max(1,br),entrance:e,household:-1,parking};
   DW.push(dw);r.dwellings.push(dw.id);}
  r.units=n;cells.dwellings[r.cell]+=n;
 }
 /* Workplaces (generator §11.2): every staffed building that is not a home; staff by shift, hours, keyholders, alarm. */
 for(const r of B){
  const k=K[r.type]||K[r.kind];if(!k||!k.staff)continue;
  const si=r.site>=0?SI[r.site]:null;if(si&&si.vacant)continue;
  let st=k.staff.slice();
  if(r.type==='school'||r.type==='highschool'){const p=r.type==='school'?470:1300;st=[Math.round(p/15+p/40),2,0];}
  if(si&&si.kind==='hospital')st=[Math.round(si.beds*1.7),Math.round(si.beds*.8),Math.round(si.beds*.45)];
  if(si&&si.kind==='care')st=[Math.max(4,Math.round(si.beds*.4)),Math.max(2,Math.round(si.beds*.2)),Math.max(2,Math.round(si.beds*.08))];
  if(st[0]+st[1]+st[2]<=0&&!(k.hours&&k.hours[1]-k.hours[0]>=24*HR))continue;
  if(st[0]+st[1]+st[2]<=0)continue;
  const hours=(k.hours||[8*HR,18*HR]).slice(),alarm=k.alarm==null?.7:k.alarm,allDay=hours[1]-hours[0]>=24*HR;
  const w={id:WP.length,building:r.id,kind:si?si.kind:r.type,staff:{day:st[0],evening:st[1],night:st[2]},hours,keyholders:[],
   keys:k.keys||2,alarm,armed:!allDay&&rE()<alarm?1:0,locked:allDay?0:1};
  WP.push(w);r.workplace=w.id;if(si)si.staff=st[0]+st[1]+st[2];}
 /* The ledger's seeds for every building that is not a home (generator §11.3; homes' are the register's). */
 for(const r of B){
  const k=K[r.type]||K[r.kind];if(!k||!k.contents)continue;
  const si=r.site>=0?SI[r.site]:null;
  const c={r:rE,beds:si?si.beds:0,pupils:r.type==='school'?470:r.type==='highschool'?1300:r.type==='busgarage'?Math.round(N*.18):0,
   market:Math.round(r.type==='supermarket'||r.type==='pharmacy'?6000:2800)};
  const stock=k.contents(c);if(!stock)continue;
  let any=false;for(const v of (Object.values(stock)       ))if(typeof v==='object'||v>0)any=true;
  if(any)CT.push({building:r.id,stock});}
 lap('F living');

 /* ===== the cells ===== */
 const zoneW=new Float64Array(cw*ch*7);
 for(const r of B){const z=r.use==='home'?(r.units>2||r.type==='twoflat'?2:1):r.main||r.use==='mixed'?3:r.kind==='warehouse'||r.kind==='factory'?4:
  r.use==='civic'||r.use==='util'?5:r.use==='out'?1:3;zoneW[r.cell*7+z]+=r.w*r.d;}
 const built=new Uint8Array(cw*ch);
 for(let c=0;c<cw*ch;c++){let bz=0,bw=0;for(let z=1;z<7;z++)if(zoneW[c*7+z]>bw){bw=zoneW[c*7+z];bz=z;}cells.zone[c]=bz;if(bw>0)built[c]=1;cells.B[c]=Math.min(.6,cells.B[c]);}
 /* Unbuilt cells within two cells of the town are open ground (parks, the floodplain, yards); beyond, farmland. */
 for(let c=0;c<cw*ch;c++){if(built[c])continue;const x=c%cw,y=Math.floor(c/cw);let near=false;
  for(let dy=-2;dy<=2&&!near;dy++)for(let dx=-2;dx<=2;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&yy>=0&&xx<cw&&yy<ch&&built[yy*cw+xx]){near=true;break;}}
  cells.zone[c]=near?0:6;}
 for(const s of PS){const n=Math.max(1,Math.ceil(((s.b[0]-s.a[0])+(s.b[1]-s.a[1]))/50));
  for(let t=0;t<=n;t++){const x=s.a[0]+(s.b[0]-s.a[0])*t/n,y=s.a[1]+(s.b[1]-s.a[1])*t/n,c=cellOf(x,y);cells.road[c]=cells.road[c]?Math.min(cells.road[c],s.cls):s.cls;}}
 /* The name for a cell: the nearest named street to its middle, the better class on a tie. */
 plan.cellStreet=new Int32Array(cw*ch).fill(-1);
 for(let c=0;c<cw*ch;c++){const x=(c%cw+.5)*100,y=(Math.floor(c/cw)+.5)*100;let best=-1,bd=1e9;
  const i0=Math.floor((x-80)/SB),i1=Math.floor((x+80)/SB),j0=Math.floor((y-80)/SB),j1=Math.floor((y+80)/SB);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const a=sbk.get(j*sbw+i);if(!a)continue;for(const id of a){const s=PS[id];
   const d=s.a[1]===s.b[1]?Math.abs(y-s.a[1])+Math.max(0,s.a[0]-x,x-s.b[0]):Math.abs(x-s.a[0])+Math.max(0,s.a[1]-y,y-s.b[1]);
   const sc=d+s.cls*3;if(sc<bd||sc===bd&&id<best){bd=sc;best=id;}}}
  plan.cellStreet[c]=best;}
 /* Phone sectors: each cell mast three sectors of 120°, a cell on its nearest mast's sector (the filler's rule). */
 {const masts=SI.filter((s     )=>s.kind==='cellsite');let sectors=0;
  if(!masts.length){/* a town with no slot left for its own mast is served from a mast in the county, at the plan's edge */
   const x=Math.round(PW*.9),y=Math.round(PH*.9),c=cellOf(x,y);
   const r={id:B.length,x,y,w:12,d:12,angle:0,kind:'cellsite',era:1990,storeys:1,material:'steel',dwellings:[],workplace:-1,site:SI.length,cell:c,
    x0:x-6,y0:y-6,x1:x+6,y1:y+6,type:'cellsite',use:'util',lot:-1,forty:-1,roof:'none',floor:'slab',basement:0,front:'s',fall:0,street:-1,num:0};B.push(r);
   const s={id:SI.length,kind:'cellsite',type:'cellsite',building:r.id,x,y,cell:c,sectors:null,beds:0,staff:0,label:'a cell mast',area:0,era:1990};SI.push(s);masts.push(s);}
  for(const s of masts){s.sectors=[sectors,sectors+1,sectors+2];sectors+=3;}
  for(let c=0;c<cw*ch;c++){const x=(c%cw+.5)*100,y=(Math.floor(c/cw)+.5)*100;let bm=null,bd=Infinity;
   for(const s of masts){const dx=s.x-x,dy=s.y-y,d=dx*dx+dy*dy;if(d<bd){bd=d;bm=s;}}
   const a=(CinderDMath.atan2(y-bm.y,x-bm.x)+Math.PI*2)%(Math.PI*2);cells.sector[c]=bm.sectors[Math.min(2,Math.floor(a/(Math.PI*2/3)))];}
  plan.sectorCount=sectors;}
 plan.landmarks=SI.filter((s     )=>['bus','hospital','police','school','church'].includes(s.kind)&&!s.vacant).map((s     )=>s.id);
 const bus=SI.find((s     )=>s.kind==='bus');plan.square=bus?bus.id:(SI.length?SI[0].id:-1);
 lap('F cells');

 /* ===== the plan's additions ===== */
 plan.forties=Q.filter((q     )=>q.taken&&q.x1>OX&&q.x0<EX&&q.y1>OY&&q.y0<EY).map((q     )=>({id:q.id,x0:q.x0-OX,y0:q.y0-OY,x1:q.x1-OX,y1:q.y1-OY,era:ERAS[q.eraIdx].y0,
  tpl:q.tpl,use:q.use,addition:q.add,flood:+q.flood.toFixed(2),steep:+q.steep.toFixed(2),rail:q.rail?1:0,mobile:q.mobile?1:0}));
 const fortyIdx=new Map(plan.forties.map((f     ,i     )=>[f.id,i]));
 for(const r of B)r.forty=fortyIdx.has(r.forty)?fortyIdx.get(r.forty):-1;
 for(const s of PS)s.forty=fortyIdx.has(s.forty)?fortyIdx.get(s.forty):-1;
 plan.additions=addList.map(A=>({id:A.id,name:A.name,era:A.era,use:A.use,tpl:A.tpl,forties:A.forties.filter((i     )=>fortyIdx.has(i)).map((i     )=>fortyIdx.get(i))}));
 plan.lots=lots.filter(L=>L.x1>OX&&L.x0<EX).map(L=>({id:L.id,x0:L.x0-OX,y0:L.y0-OY,x1:L.x1-OX,y1:L.y1-OY,use:L.use,era:L.era>=0?ERAS[Math.min(5,L.era)].y0:0,front:L.front,
  building:L.b>=0?idMap[L.b]:-1,empty:L.empty?1:0}));
 plan.slots=slots.map(s=>({x0:s.x0-OX,y0:s.y0-OY,x1:s.x1-OX,y1:s.y1-OY,cat:s.cat,used:s.used||null,park:!s.used&&s.cat==='civic'?1:0}));
 plan.core={x:cx0,y:cy0};
 plan.river=spec.river?{width:RW,flood:FL,pts:(()=>{const p=[];for(let x=OX;x<=EX;x+=40)p.push([x-OX,+(riverY(x)-OY).toFixed(1)]);return p;})()}:null;
 plan.rail=rail?{a:[0,rail.y0+rs*OX-OY],b:[PW,rail.y0+rs*EX-OY],bench:GROW.bench}:null;
 plan.crossings=crossings.filter(c=>c.x>=OX&&c.x<=EX&&c.y>=OY&&c.y<=EY).map(c=>({x:c.x-OX,y:c.y-OY,kind:c.kind}));
 {const g0=Math.floor(OX/gc),h0=Math.floor(OY/gc),gw2=Math.ceil(PW/gc)+1,gh2=Math.ceil(PH/gc)+1,z=new Float32Array(gw2*gh2);
  for(let j=0;j<gh2;j++)for(let i=0;i<gw2;i++)z[j*gw2+i]=Z[Math.min(gh-1,j+h0)*gw+Math.min(gw-1,i+g0)];
  plan.ground={cell:gc,gw:gw2,gh:gh2,ox:g0*gc-OX,oy:h0*gc-OY,z};}
 plan.world={w:W,h:H,offset:{x:OX,y:OY},w0:PW,h0:PH};
 if(S.townRead){const R=S.townRead(plan);plan.pockets=R.pocketsSchema;plan.cuts=R.cutsSchema;plan.read=R.summary;}
 lap('F read');
 const counts     ={};for(const s of SI)counts[s.type||s.kind]=(counts[s.type||s.kind]||0)+1;
 const kinds     ={};for(const r of B)kinds[r.type]=(kinds[r.type]||0)+1;
 plan.grown={version:1,spec:{seed:SEED,population:N,river:spec.river,rail:spec.rail},stages:T,ms:0,
  stats:{buildings:B.length,dwellings:DW.length,forties:plan.forties.length,streetKm:+(PS.reduce((s     ,x     )=>s+(x.b[0]-x.a[0])+(x.b[1]-x.a[1]),0)/1000).toFixed(1),
   services:counts,types:kinds,need:needFinal,world:W}};
 plan.grown.digest=S.townPlanDigest(plan);
 return plan;
}
})();
