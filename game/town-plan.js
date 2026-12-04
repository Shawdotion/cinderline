/* GENERATED from src/town-plan.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 1 — the town as data, Stage 1: the ring filler (LIVING-PLAN §2.1, §8.3 D; living-population.md §3.1). Owner: D.

   WHAT. The plan of the whole town in schema v1 (living.js S.townPlanSchema): 100 m cells out to the town's radius with
   their dwellings, people, building coverage B, sector, zone and road; the street graph; every building as a footprint
   with its dwellings (rooms are raised only for the battle's window); the dwellings; the sites (the hospital, care homes,
   the police and fire stations, schools, bars, shops, churches, the bus station, cell sites with three sectors each,
   substations, fuel, pharmacies); the workplaces with their staff by shift; and the contents' seed for each building.
   The generator's town-grow.js (Stage 2) writes the same records, so nothing that reads the plan changes when it lands.

   HOW. The ring filler of population's prototype (design-work/living/population/town.cjs), made into the schema: people
   thickest in the middle (a weight exp(-r/(G/3)) + .15 a cell, the prototype's), land use in rings by distance from the
   centre (high street and flats in the middle, houses outward, works on one side, farms at the edge), a house one
   household and a block of flats several (the base rule, precinct.md §2.4), and sites in the numbers the sourced figures
   give (S.livingParams; the rest EST and published here). B per cell is the plan's own building coverage, which is what
   ISO 9613-2 Annex A's density of buildings is (R6): it is not set, it is summed from the footprints.

   BINDING THE WINDOW (Stage 1 only; LIVING-PLAN §8.3 D, §14 D30). The battle's map is today's district generator, not
   raised from the plan, so the households whose dwellings lie inside the window are seated in the raised buildings'
   dwelling slots: a house one slot, a block of flats one per two or three rooms. Spare slots stay vacant (about 8 % of
   dwellings are, living-generator.md §11.1); if the window holds fewer slots than households, flats take a second
   household, logged. Nobody is invented and nobody is dropped. Stage 2 raises the window from the plan and this goes.

   COST. Once per town: EST 50-150 ms at 25,000 (measured in UPDATE-LIVING-D.md). Its own dice, from the town seed.

   S.townPlanModel.on is the switch (in S.livingSwitches). Off, S.townFillPlan leaves the plan empty and the binding seats
   nobody: no town can live.

   STAGE 2 (G1a, "Neighbourhood"). When a town asks to be grown (its spec's grown, or S.settings.town.grown) and
   S.townGrowModel is on, S.townFillPlan takes the grown town's plan (town-grow.js) instead of filling rings: the same
   schema, the same extras (cellStreet, landmarks, square, sectorCount), so the register, the evening, the phones and the
   contact read it unchanged. Not asked, or the switch off, this file plans exactly as before. */
(function(){
'use strict';
const {Simulation:S}=CinderSim;

const PLAN     ={
 on:true,
 density:1500,                 // people a km² of the built town (precinct.md §2.4, measured on the town maps) EST
 spread:1.15,                  // the plan's side over the built town's: a margin of farm and open cells (prototype)
 /* Rings, as a share of the plan's half-side: high street inside .15, flats to .3, houses to .8, then farms. Works sit
    on one side (east, about a fifth of the cells between .35 and .65), as a rail side does. EST */
 rings:{high:.15,flats:.3,houses:.8},
 works:{from:.35,to:.65,arc:.6,share:.35},
 /* Of a cell's dwellings, the share in blocks of flats, by zone (EST, the American small town: mostly detached houses). */
 flatShare:{3:.7,2:.55,1:.07,6:0,4:0,0:0},
 flatUnits:[6,24],flatStoreys:[2,4],duplex:.08,
 houseFoot:[[8,12],[7,10]],flatFoot:[[18,26],[10,13]],
 houseArea:[80,170],flatArea:[45,95],
 /* Sites by people (the sourced ones from S.livingParams). EST: a school per 2,500 (US: about 98,000 public schools,
    330 million people, with private ones), a bar per 900 (the prototype), a church per 1,500, a shop per 1,200, a fire
    station per 15,000. A hospital only from 12,000 (smaller towns use the next town's: Tier 3). */
 per:{school:2500,bar:900,church:1500,shop:1200,fire:15000},
 hospitalFrom:12000,
 careBeds:[40,110],
 cellSiteKm2:1.5,               // a cell site every 1.5 km² of town (EST; the prototype's)
 /* Workplaces' staff by shift (day, evening, night), EST. The hospital's is from its beds (about three staff a bed,
    about 15 % on at night, living-population.md §4.4); a care home's from its residents. */
 staff:{office:[25,2,0],factory:[60,30,14],shop:[8,6,0],school:[40,2,0],bar:[2,6,1],church:[2,1,0],fuel:[3,2,1],pharmacy:[5,3,0],
  police:[0,0,0],fire:[4,4,4],bus:[6,4,2],cellsite:[0,0,0],substation:[0,0,0]},
 jobsShare:.45,                 // people with a job (the prototype's .45 of everybody), a quarter of them out of town EST
 outOfTown:.25,
 vacant:null,                   // S.livingParams.vacantDwellings
 stats:{built:0,ms:0,bound:0,doubled:0,vacantSlots:0}
};
S.townPlanModel=PLAN;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('townPlanModel'))L.push('townPlanModel');}

const ZONE={open:0,houses:1,flats:2,high:3,works:4,civic:5,farm:6};
S.townZones=ZONE;
function stream(seed     ){let s=(seed>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
function mixSeed(s     ){s=Math.imul(s^(s>>>16),2246822519)>>>0;s=Math.imul(s^(s>>>13),3266489917)>>>0;return(s^(s>>>16))>>>0;}

const STREET_NAMES=['Elm','Oak','Maple','Cedar','Pine','Walnut','Chestnut','Willow','Birch','Spruce','Hickory','Ash','Locust','Poplar',
 'Sycamore','Magnolia','Laurel','Holly','Juniper','Linden','Hawthorn','Alder','Cherry','Dogwood','Beech','Aspen','Cypress','Hemlock'];
const AVE_NAMES=['Washington','Lincoln','Jefferson','Madison','Franklin','Jackson','Adams','Monroe','Grant','Harrison','Clay','Hamilton'];
const MAIN_NAMES=['Main Street','Station Road','Mill Road','Church Street','Market Street','River Road'];

/* The plan of a town of town.population people, from town.seed. */
S.townFillPlan=function(town     ){
 const t0=Date.now();
 const plan=town.plan;
 if(!PLAN.on)return plan;
 /* Stage 2 (G1a): a grown town when one is asked for (town-grow.js, S.townGrowModel; generator §17.2). The grower writes
    the same schema and the same extras the readers here use (cellStreet, landmarks, square, sectorCount), so nothing
    that reads the plan changes shape; the window is kept as it was set. */
 if(S.townGrowAsked&&S.townGrowAsked(town)){
  const g=S.growTown({seed:town.seed,population:town.population,river:town.spec&&town.spec.river,rail:town.spec&&town.spec.rail});
  const w=plan.window;Object.assign(plan,g);plan.window=w;
  plan.ms=Date.now()-t0;PLAN.stats.built++;PLAN.stats.ms+=plan.ms;PLAN.stats.grown=(PLAN.stats.grown||0)+1;
  return plan;
 }
 const N=town.population,R=stream(mixSeed((town.seed|0)^0x51a7e)),ri=(a     ,b     )=>a+Math.floor(R()*(b-a+1)),rr=(a     ,b     )=>a+R()*(b-a);
 const G=Math.max(8,Math.ceil(Math.sqrt(N/PLAN.density*100)*PLAN.spread));
 const C=S.townPlanCells(plan,G,G),NC=G*G,half=G/2,cx=(G-1)/2,cy=(G-1)/2;
 plan.cell=100;plan.origin={x:0,y:0};
 const cellOf=(x     ,y     )=>Math.min(G-1,Math.max(0,Math.floor(y/100)))*G+Math.min(G-1,Math.max(0,Math.floor(x/100)));
 /* ---- zones and weights ---- */
 const weight=new Float64Array(NC);
 for(let c=0;c<NC;c++){
  const x=c%G,y=Math.floor(c/G),r=Math.hypot(x-cx,y-cy),q=r/half;
  let z=q<PLAN.rings.high?ZONE.high:q<PLAN.rings.flats?ZONE.flats:q<PLAN.rings.houses?ZONE.houses:ZONE.farm;
  const ang=CinderDMath.atan2(y-cy,x-cx);
  if(z===ZONE.houses&&q>=PLAN.works.from&&q<=PLAN.works.to&&Math.abs(ang)<PLAN.works.arc&&R()<PLAN.works.share)z=ZONE.works;
  C.zone[c]=z;
  weight[c]=z===ZONE.farm?.02:z===ZONE.works?.04:(CinderDMath.exp(-r/(G/3))+.15)*(z===ZONE.high?.8:1);
 }
 /* ---- dwellings: enough for the households the register will make, and the vacant ones ---- */
 const vac=PLAN.vacant??S.livingParam('vacantDwellings');
 const care=Math.round(N*S.livingParam('careHomeShare'));
 const beds=N>=PLAN.hospitalFrom?Math.round(N/1000*S.livingParam('hospitalBeds')):0;
 const patients=Math.round(beds*.63);
 const households=(N-care-patients)/S.livingParam('householdSize');
 const D=Math.round(households/(1-vac));
 let wsum=0;for(let c=0;c<NC;c++)wsum+=weight[c];
 const per=new Int32Array(NC);const rem=[];let given=0;
 for(let c=0;c<NC;c++){const e=D*weight[c]/wsum;per[c]=Math.floor(e);given+=per[c];rem.push([e-per[c],c]);}
 rem.sort((a,b)=>b[0]-a[0]||a[1]-b[1]);for(let k=0;given<D;k++,given++)per[rem[k%rem.length][1]]++;
 /* ---- buildings and their dwellings ---- */
 const B=plan.buildings,DW=plan.dwellings;
 const foot=new Float64Array(NC);
 const building=(c     ,kind     ,w     ,d     ,storeys     ,material     ,extra      )=>{
  const x0=(c%G)*100,y0=Math.floor(c/G)*100;
  const b={id:B.length,x:0,y:0,w,d,angle:0,kind,era:ri(1900,2005),storeys,material,dwellings:[],workplace:-1,site:-1,cell:c,...(extra||{})};
  b.x=x0+8+w/2+R()*Math.max(1,84-w);b.y=y0+8+d/2+R()*Math.max(1,84-d);
  B.push(b);foot[c]+=w*d;return b;
 };
 const dwelling=(b     ,unit     ,storey     ,area     ,bedrooms     )=>{
  const dw={id:DW.length,building:b.id,unit,storey,area,bedrooms,entrance:[+(b.x).toFixed(1),+(b.y+b.d/2).toFixed(1)],household:-1};
  DW.push(dw);b.dwellings.push(dw.id);return dw;
 };
 for(let c=0;c<NC;c++){
  let n=per[c];if(!n)continue;
  C.dwellings[c]=n;
  let flats=Math.round(n*(PLAN.flatShare[C.zone[c]]||0));
  while(flats>=PLAN.flatUnits[0]){
   const u=Math.min(flats,ri(PLAN.flatUnits[0],PLAN.flatUnits[1])),st=ri(PLAN.flatStoreys[0],PLAN.flatStoreys[1]);
   const b=building(c,'apartment',ri(PLAN.flatFoot[0][0],PLAN.flatFoot[0][1]),ri(PLAN.flatFoot[1][0],PLAN.flatFoot[1][1]),st,R()<.55?'concrete':'brick');
   const perFloor=Math.ceil(u/st);
   for(let k=0;k<u;k++)dwelling(b,k,Math.floor(k/perFloor),Math.round(rr(PLAN.flatArea[0],PLAN.flatArea[1])),R()<.5?1:2);
   flats-=u;n-=u;
  }
  while(n>0){
   const two=n>1&&R()<PLAN.duplex;
   const b=building(c,'house',ri(PLAN.houseFoot[0][0],PLAN.houseFoot[0][1]),ri(PLAN.houseFoot[1][0],PLAN.houseFoot[1][1]),R()<.6?2:1,R()<.55?'timber':'brick');
   for(let k=0;k<(two?2:1);k++)dwelling(b,k,0,Math.round(rr(PLAN.houseArea[0],PLAN.houseArea[1])),ri(2,4));
   n-=two?2:1;
  }
 }
 /* ---- sites ---- */
 const SI=plan.sites,WP=plan.workplaces;
 const pickCell=(zones     ,w     ,used     ,spacing     )=>{
  let tot=0;const cand=[];
  for(let c=0;c<NC;c++){if(!zones.includes(C.zone[c]))continue;
   if(used&&spacing&&used.some((u     )=>Math.abs(u%G-c%G)+Math.abs(Math.floor(u/G)-Math.floor(c/G))<spacing))continue;
   const v=w?w[c]:1;if(v>0){cand.push([c,v]);tot+=v;}}
  if(!cand.length)return pickCell(zones.concat([ZONE.houses,ZONE.flats,ZONE.high,ZONE.farm]),w,null,0);
  let x=R()*tot;for(const [c,v] of cand){x-=v;if(x<=0)return c;}return cand[cand.length-1][0];
 };
 const sizes     ={hospital:[60,40],care:[30,18],police:[24,16],fire:[20,16],school:[26,16],bar:[12,10],shop:[14,12],church:[22,12],
  bus:[30,12],cellsite:[4,4],substation:[20,20],fuel:[18,14],pharmacy:[12,10],office:[20,14],factory:[26,18]};
 const used     ={};
 const site=(kind     ,c     ,extra     )=>{
  const [w,d]=sizes[kind]||[12,10];
  const b=building(c,kind,w,d,kind==='hospital'?4:kind==='care'?2:1,kind==='hospital'||kind==='school'?'concrete':'brick');
  const s={id:SI.length,kind,building:b.id,x:+b.x.toFixed(1),y:+b.y.toFixed(1),cell:c,sectors:null,beds:0,staff:0,area:Math.round(w*d*.8),...(extra||{})};
  b.site=s.id;SI.push(s);(used[kind]||(used[kind]=[])).push(c);
  if(C.zone[c]!==ZONE.high&&C.zone[c]!==ZONE.flats)C.zone[c]=ZONE.civic;
  return s;
 };
 const centre=Math.round(cy)*G+Math.round(cx);
 const square=site('bus',centre,{label:'the bus station'});
 site('police',pickCell([ZONE.high,ZONE.flats],null,[centre],1),{label:'the police station'});
 if(beds){const h=site('hospital',pickCell([ZONE.flats,ZONE.houses],weight,null,0),{label:'the hospital',beds});h.area=1800;}
 const nCare=care?Math.max(1,Math.round(care/((PLAN.careBeds[0]+PLAN.careBeds[1])/2))):0;
 for(let k=0;k<nCare;k++)site('care',pickCell([ZONE.houses],weight,used.care,4),{label:'the care home',beds:Math.ceil(care/nCare)});
 for(let k=0;k<Math.max(1,Math.round(N/PLAN.per.fire));k++)site('fire',pickCell([ZONE.flats,ZONE.houses],weight,used.fire,6),{label:'the fire station'});
 for(let k=0;k<Math.max(1,Math.round(N/PLAN.per.school));k++)site('school',pickCell([ZONE.houses,ZONE.flats],weight,used.school,3),{label:'the school'});
 for(let k=0;k<Math.max(2,Math.round(N/PLAN.per.bar));k++)site('bar',pickCell([ZONE.high,ZONE.flats,ZONE.houses],weight.map((w,c)=>C.zone[c]===ZONE.high?w*6:w),null,0),{label:'a bar'});
 for(let k=0;k<Math.max(1,Math.round(N/PLAN.per.church));k++)site('church',pickCell([ZONE.houses,ZONE.flats],weight,used.church,3),{label:'the church'});
 for(let k=0;k<Math.max(1,Math.round(N/PLAN.per.shop));k++)site('shop',pickCell([ZONE.high,ZONE.flats],weight,null,0),{label:'a shop'});
 for(let k=0;k<Math.max(1,Math.round(N/S.livingParam('peoplePerFuelStation')));k++)site('fuel',pickCell([ZONE.houses,ZONE.works,ZONE.flats],weight,used.fuel,3),{label:'the filling station'});
 for(let k=0;k<Math.max(1,Math.round(N/S.livingParam('peoplePerPharmacy')));k++)site('pharmacy',pickCell([ZONE.high,ZONE.flats],weight,null,0),{label:'the pharmacy'});
 for(let k=0;k<Math.max(1,Math.round(N/S.livingParam('peoplePerSubstation')));k++)site('substation',pickCell([ZONE.works,ZONE.houses],null,used.substation,5),{label:'the substation'});
 /* Cell sites on a grid, about one a cellSiteKm2, each with three sectors of 120 degrees. */
 const area=NC/100,nSites=Math.max(2,Math.round(area/PLAN.cellSiteKm2)),k1=Math.ceil(Math.sqrt(nSites));
 let sectors=0;const cellSites=[];
 for(let i=0;i<k1&&cellSites.length<nSites;i++)for(let j=0;j<k1&&cellSites.length<nSites;j++){
  const c=Math.min(G-1,Math.floor((i+.5)*G/k1))+Math.min(G-1,Math.floor((j+.5)*G/k1))*G;
  const s=site('cellsite',c,{label:'a cell mast'});s.sectors=[sectors,sectors+1,sectors+2];sectors+=3;cellSites.push(s);
 }
 for(let c=0;c<NC;c++){
  const x=(c%G+.5)*100,y=(Math.floor(c/G)+.5)*100;let best=null,bd=Infinity;
  for(const s of cellSites){const d=Math.hypot(s.x-x,s.y-y);if(d<bd){bd=d;best=s;}}
  const a=(CinderDMath.atan2(y-best.y,x-best.x)+Math.PI*2)%(Math.PI*2);
  C.sector[c]=best.sectors[Math.min(2,Math.floor(a/(Math.PI*2/3)))];
 }
 plan.sectorCount=sectors;
 /* ---- workplaces: every staffed site, and the offices and works that hold the rest of the jobs ---- */
 const workplace=(b     ,kind     ,staff     )=>{const w={id:WP.length,building:b.id,kind,staff:{day:staff[0],evening:staff[1],night:staff[2]},hours:[8*3600,18*3600],keyholders:[]};
  if(kind==='bar')w.hours=[16*3600,26*3600];if(kind==='hospital'||kind==='care'||kind==='fuel'||kind==='police'||kind==='fire')w.hours=[0,86400];
  WP.push(w);b.workplace=w.id;return w;};
 for(const s of SI){
  const b=B[s.building];let st=PLAN.staff[s.kind]||[4,1,0];
  if(s.kind==='hospital')st=[Math.round(s.beds*1.7),Math.round(s.beds*.8),Math.round(s.beds*.45)];
  if(s.kind==='care')st=[Math.max(4,Math.round(s.beds*.4)),Math.max(2,Math.round(s.beds*.2)),Math.max(2,Math.round(s.beds*.08))];
  if(st[0]+st[1]+st[2]>0){workplace(b,s.kind,st);s.staff=st[0]+st[1]+st[2];}
 }
 let jobs=0;for(const w of WP)jobs+=w.staff.day+w.staff.evening+w.staff.night;
 const want=N*PLAN.jobsShare*(1-PLAN.outOfTown);
 while(jobs<want){
  const works=R()<.35;
  const c=pickCell(works?[ZONE.works]:[ZONE.high,ZONE.flats,ZONE.houses],works?null:weight,null,0);
  const kind=works?'factory':'office',st=PLAN.staff[kind];
  /* Every workplace is a site, so the people at work are somewhere, not in the street. */
  const s=site(kind,c,{label:works?'the works':'an office'});
  workplace(B[s.building],kind,st);s.staff=st[0]+st[1]+st[2];jobs+=s.staff;
 }
 /* ---- streets: a grid through the cells' middles; the cross through the centre the arterials, every fourth line a
    collector, the rest local streets (and only lanes among the farms). ---- */
 const ST=plan.streets;
 const cls=(line     ,mid     )=>line===mid?1:(line-mid)%4===0?2:3;
 const nameFor=(line     ,mid     ,horiz     )=>line===mid?MAIN_NAMES[horiz?0:1]:(line-mid)%4===0?AVE_NAMES[((line*7)%AVE_NAMES.length+AVE_NAMES.length)%AVE_NAMES.length]+' Avenue':STREET_NAMES[((line*5+(horiz?3:0))%STREET_NAMES.length+STREET_NAMES.length)%STREET_NAMES.length]+(horiz?' Street':' Lane');
 const width=[0,14,11,8,5];
 for(let y=0;y<G;y++)for(let x=0;x<G-1;x++){
  const c=y*G+x;let k=cls(y,Math.round(cy));if(k===3&&(C.zone[c]===ZONE.farm&&C.zone[c+1]===ZONE.farm))k=4;
  if(k===4&&(y%2))continue;
  ST.push({id:ST.length,a:[x*100+50,y*100+50],b:[x*100+150,y*100+50],cls:k,width:width[k],name:nameFor(y,Math.round(cy),true)});
  C.road[c]=C.road[c]?Math.min(C.road[c],k):k;C.road[c+1]=C.road[c+1]?Math.min(C.road[c+1],k):k;
 }
 for(let x=0;x<G;x++)for(let y=0;y<G-1;y++){
  const c=y*G+x;let k=cls(x,Math.round(cx));if(k===3&&(C.zone[c]===ZONE.farm&&C.zone[c+G]===ZONE.farm))k=4;
  if(k===4&&(x%2))continue;
  ST.push({id:ST.length,a:[x*100+50,y*100+50],b:[x*100+50,y*100+150],cls:k,width:width[k],name:nameFor(x,Math.round(cx),false)});
  C.road[c]=C.road[c]?Math.min(C.road[c],k):k;C.road[c+G]=C.road[c+G]?Math.min(C.road[c+G],k):k;
 }
 /* The cell's name for what people say: the nearest street of the best class through it. */
 plan.cellStreet=new Int32Array(NC).fill(-1);
 for(const s of ST){for(const p of [s.a,s.b]){const c=cellOf(p[0],p[1]);const o=plan.cellStreet[c];if(o<0||ST[o].cls>s.cls)plan.cellStreet[c]=s.id;}}
 /* ---- B: the building coverage of each cell, summed from what stands in it ---- */
 for(let c=0;c<NC;c++)C.B[c]=Math.min(.6,foot[c]/10000);
 /* ---- landmarks: what a rumour drifts onto (living-population.md §5.3) ---- */
 plan.landmarks=SI.filter((s     )=>['bus','hospital','police','school','church'].includes(s.kind)).map((s     )=>s.id);
 plan.square=square.id;
 plan.ms=Date.now()-t0;
 PLAN.stats.built++;PLAN.stats.ms+=plan.ms;
 return plan;
};
/* The cell a town point is in. */
S.townCellAt=function(plan     ,x     ,y     ){const G=plan.cw;return Math.min(plan.ch-1,Math.max(0,Math.floor((y-plan.origin.y)/plan.cell)))*G+Math.min(G-1,Math.max(0,Math.floor((x-plan.origin.x)/plan.cell)));};
S.townCellXY=function(plan     ,c     ){return{x:plan.origin.x+(c%plan.cw+.5)*plan.cell,y:plan.origin.y+(Math.floor(c/plan.cw)+.5)*plan.cell};};
/* Cells between two cells, Manhattan, the way a man walks the street grid. */
S.townCellDist=function(plan     ,a     ,b     ){const G=plan.cw;return Math.abs(a%G-b%G)+Math.abs(Math.floor(a/G)-Math.floor(b/G));};
/* A street address for a cell: "Elm Street", or the site there. */
S.townCellName=function(plan     ,c     ){const s=plan.cellStreet&&plan.cellStreet[c];return s>=0?plan.streets[s].name:'the edge of town';};

/* ---- the window ---------------------------------------------------------------------------------------------------- */
/* The battle's window on the plan, `size` metres square, centred on a town point and kept inside the plan. */
S.townSetWindow=function(town     ,x     ,y     ,size     ,h     ){
 const P=town.plan,W=P.cw*P.cell,H=P.ch*P.cell,w=size,hh=h||size;
 const x0=Math.max(0,Math.min(W-w,x-w/2)),y0=Math.max(0,Math.min(H-hh,y-hh/2));
 P.window={x:Math.round(x0),y:Math.round(y0),w,h:hh,bind:null};
 return P.window;
};
/* Is a town point inside the window. */
S.townInWindow=function(plan     ,x     ,y     ,pad     ){const w=plan.window;if(!w)return false;pad=pad||0;return x>=w.x-pad&&y>=w.y-pad&&x<w.x+w.w+pad&&y<w.y+w.h+pad;};
/* The dwellings of the plan whose entrance is inside the window. */
S.townWindowDwellings=function(plan     ){
 const out       =[];if(!plan.window)return out;
 for(const d of plan.dwellings)if(S.townInWindow(plan,d.entrance[0],d.entrance[1]))out.push(d.id);
 return out;
};
/* Seat the window's households in the battle's raised buildings: `buildings` the battle's, as plain records {id, x, y, w, d,
   kind, rooms, ruined}. Writes plan.window.bind = {dwellings: {dwellingId: {b, room}}, buildings: {bId: [dwellingIds]},
   vacant, doubled}. Only occupied dwellings need a seat; a vacant one in the window takes a slot only if one is spare. */
S.townBindWindow=function(town     ,buildings     ){
 const P=town.plan,W=P.window;if(!W)throw new Error('town: no window to bind');
 const bind     =W.bind={dwellings:{},buildings:{},slots:0,vacant:0,doubled:0,seated:0};
 if(!PLAN.on)return bind;
 /* Stage 2 (G1b): a window raised from the plan (town-raise.js) stands the plan's own buildings, so the binding goes:
    each household is seated in its own building, in a room of its own unit (the living room or the front room first at
    this hour, then the kitchen, then a bedroom). A flat upstairs is seated at the foot of its stair until men can go
    upstairs (G3). */
 if((buildings||[]).some((b     )=>b&&b.planId!=null)){
  const byPlan=new Map();
  for(const b of buildings)if(b&&b.planId!=null&&!b.ruined&&b.rooms&&b.rooms.length)byPlan.set(b.planId,b);
  bind.grown=true;bind.unseated=0;
  const lab=(L     ,re     )=>L.find((q     )=>re.test(q.label||''));
  for(const id of S.townWindowDwellings(P)){
   const d=P.dwellings[id];if(d.household<0)continue;
   const b=byPlan.get(d.building);if(!b){bind.unseated++;continue;}
   const rooms=b.rooms.filter((r     )=>r.kind!=='corridor'&&r.kind!=='garage'),mine=rooms.filter((r     )=>r.unit===d.unit);
   const r=mine.length?lab(mine,/living|parlou?r|front|family|lounge/)||lab(mine,/kitchen|dining/)||lab(mine,/bed/)||mine[0]
    :lab(rooms,/stair|hall|foyer|entry/)||rooms[0]||b.rooms[0];
   bind.dwellings[id]={b:b.id,room:r.id};(bind.buildings[b.id]||(bind.buildings[b.id]=[])).push(id);bind.seated++;
  }
  bind.slots=bind.seated;PLAN.stats.bound++;
  return bind;
 }
 const slots=[];
 for(const b of buildings||[]){
  if(!b||b.ruined||!b.rooms||!b.rooms.length)continue;
  const rooms=b.rooms.filter((r     )=>r.kind!=='corridor'&&r.kind!=='court'&&r.kind!=='hall');
  const n=b.kind==='house'?1:b.kind==='apartment'?Math.max(2,Math.floor(rooms.length/2.5)):b.kind==='courtyard'?Math.max(1,Math.floor(rooms.length/4)):0;
  for(let k=0;k<n;k++){const r=rooms.length?rooms[(k*2)%rooms.length]:b.rooms[0];slots.push({b:b.id,room:r.id!=null?r.id:b.rooms.indexOf(r),x:b.x,y:b.y,kind:b.kind,used:0});}
 }
 bind.slots=slots.length;
 const reg=town.reg,want=S.townWindowDwellings(P).filter((id     )=>P.dwellings[id].household>=0);
 /* Nearest first, in the order of the dwellings' ids, so the binding is the same every time for the same map. */
 for(const id of want){
  const d=P.dwellings[id],x=d.entrance[0]-W.x,y=d.entrance[1]-W.y;
  let best=null,bd=Infinity;
  for(const s of slots){if(s.used)continue;const q=Math.hypot(s.x-x,s.y-y);if(q<bd){bd=q;best=s;}}
  if(!best){
   /* Fewer slots than households: a flat takes a second household (rare, logged). */
   for(const s of slots){if(s.kind==='house'&&slots.some(o=>o.kind!=='house'))continue;const q=Math.hypot(s.x-x,s.y-y)+s.used*50;if(q<bd){bd=q;best=s;}}
   if(!best)continue;
   bind.doubled++;PLAN.stats.doubled++;
   if(S.townLog)S.townLog(town,town.clock.t,-1,'doubled',-1,-1,id,-1);
  }
  best.used++;bind.dwellings[id]={b:best.b,room:best.room};(bind.buildings[best.b]||(bind.buildings[best.b]=[])).push(id);bind.seated++;
 }
 bind.vacant=slots.filter(s=>!s.used).length;PLAN.stats.vacantSlots+=bind.vacant;PLAN.stats.bound++;
 return bind;
};
/* FIRST NIGHT's opening (town-lod.js S.fnStartModel): the window's places with people in them (the bar, a shop, the bus
   station, a workplace, a ward) seated in the raised buildings as the households are, so their staff and customers are
   inside one on the map. Stage 1's map is not raised from the plan, so a place takes the nearest standing building, a
   building no household was seated in counting as nearer by PLAN.siteSeat.housed metres and one another place already
   took by .shared (EST: a bar is not put in a family's house while a building nobody lives in stands a long block away,
   about 120 m, nor two places in one building while there is another; on the standard town's first night a bar's thirty
   customers were put in a family's house beside the school). In the order of the sites' ids, so the same map seats them the same way.
   Writes plan.window.bind.sites = {siteId: battle building id}. Needs S.townBindWindow first. */
PLAN.siteSeat={housed:120,shared:30};
S.townBindSites=function(town     ,buildings     ){
 const P=town.plan,W=P.window;if(!W||!W.bind)return null;
 const out     =W.bind.sites={};
 if(!PLAN.on)return out;
 const usable=(buildings||[]).filter((b     )=>b&&!b.ruined&&b.rooms&&b.rooms.some((r     )=>r.kind!=='corridor'&&r.kind!=='stairs'));
 const taken     ={};
 /* Stage 2 (a window raised from a grown plan, town-raise.js): a place stands in its own building, raised with the plan's
    id (B.planId); one whose building was not raised (on the window's edge) is seated as on Stage 1's map. */
 const byPlan=new Map();for(const b of usable)if(b.planId!=null)byPlan.set(b.planId,b);
 for(const s of P.sites){
  if(s.kind==='cellsite'||s.kind==='substation'||!S.townInWindow(P,s.x,s.y))continue;
  const own=s.building!=null?byPlan.get(s.building):null;
  if(own){out[s.id]=own.id;taken[own.id]=(taken[own.id]||0)+1;continue;}
  const x=s.x-W.x,y=s.y-W.y;
  let best=null,bd=Infinity;
  for(const b of usable){const q=Math.hypot(b.x-x,b.y-y)+(W.bind.buildings[b.id]?PLAN.siteSeat.housed:0)+(taken[b.id]||0)*PLAN.siteSeat.shared;if(q<bd){bd=q;best=b;}}
  if(!best)continue;
  out[s.id]=best.id;taken[best.id]=(taken[best.id]||0)+1;
 }
 return out;
};
})();
