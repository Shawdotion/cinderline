/* GENERATED from src/build-kit.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Pristan 7.10 — the building kit (S.buildKit): a town raised building by building from what each building is.

   A map used to be raised wall by wall in its own file (airfield.js's shells, the mall's plan, the Stronghold's house) or
   grown whole by a generator that knew a dozen kinds and drew them all alike. A river town of two hundred buildings needs
   each building to be what it is (a log house with its entry and its stove, a merchant's house with the shop on the
   square, a block of flats in its sections, a barracks with its arms room), and it needs the next map to raise the same
   kinds without writing them again. So the kit takes a footprint and a kind and gives back a building the battle can
   fight through:

     THE GROUND STOREY is real. Its plan comes from the kind (the rooms a building of that kind has, laid out in whole
       metres in the building's own frame, so that one plan serves a house facing any street) or from the generator
       (district-gen.js planBuilding: a town house, a church), and it is raised by the generator's own mason
       (P.raiseBuilding: sills 0.95, heads 2.05, lintels 2.15, walls 3-3.3 m). The kit reads the wall height back from the
       pieces rather than assuming it, because the drawing lays the painted storeys on it.
     THE UPPER STOREYS are recorded (b.storeyPlan: rooms, windows, the stair) and by default raised as a SHELL: a ceiling
       slab over the ground storey and one solid piece of outer wall a side up to the eaves. Nobody stands upstairs in this
       game yet (`blocked` ignores anything based 1.8 m up), so a painted window up there contradicts nothing, and a
       five-storey block costs a fifth of what it would raised for real (DESIGN 0.6). upper:'raise' raises them for real
       from the same record (the generator's spec.upper: real openings and partitions, a slab under every room but the
       stair's), for a demonstrator now and for the edition that lets men climb.
     THE ROOF is a slab the battle has: a flat roof's under its parapet (o.roofSlab), a pitched roof's attic floor at the
       eaves (the pitched roof itself is drawn). Rounds, eyes and bombs from above meet it; the men under it are indoors.
     LEAVES in the outer doors (breach.js hangLeaf, under its own switch), shut or locked by what the building is for: a
       home locked at night, a warehouse padlocked, the arms room behind its own door.
     FURNITURE by what each room is for, never in front of a door and never cutting a room in two (the generator's rule),
       with the BEDS recorded (b.beds) so that the sleepers can be put in them, and the arms room's racks.
     A YARD with its fence, its gate, its kennel, its shed, its bath house, its well and its woodpile.
     THE LOOK (b.look, drawing only, DESIGN 3.1): the finish and colours of the kind, its windows, its roof, its storeys,
       and the anchor piece the drawing hangs the roof on.

   And the helpers a river town needs (DESIGN 4.8): fences and walls, silos, portal cranes, a quay wall with its ladders,
   stairs and bollards, barges, decks and landing stages (flat raised tops: duel-arenas.js's raised ground, kept to the
   rules of DESIGN 4.1), wooden stairs, kiosks, stalls, a gun in its pit, wire.

   Deterministic: every choice is a hash of the building's seed or the kit's own stream from it; nothing draws on the
   battle's dice. Nothing here runs unless a map calls it, and no other battle meets anything it makes. */
(function(){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype;
const GEN=S.districtModel,DM=CinderDMath;

function stream(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
function mix(h     ,v     ){h=Math.imul(h^(v|0),0x9e3779b1)>>>0;h^=h>>>15;h=Math.imul(h,0x85ebca6b)>>>0;return(h^(h>>>13))>>>0;}
/* A 32-bit hash of numbers (to a sixty-fourth) and strings: the kit's dice. */
                                   function hashOf(){let h=0x811c9dc5;for(let i=0;i<arguments.length;i++){const x=arguments[i];
 if(typeof x==='string'){for(let k=0;k<x.length;k++)h=mix(h,x.charCodeAt(k));}else h=mix(h,Math.round((+x||0)*64));}return h>>>0;}
const h01     =function(){return hashOf.apply(null,arguments       )/4294967296;};
const pick=(list     ,u     )=>list[Math.min(list.length-1,Math.floor(u*list.length))];
const OPP     ={n:'s',s:'n',e:'w',w:'e'};
const r3=(x     )=>Math.round(x*1000)/1000;

/* ---- figures ---------------------------------------------------------------------------------------------------- */

const KIT     ={
 /* Slabs: a precast hollow-core plank of 0.22 m (the generator's), joists and boards of 0.25 in a timber house (EST). A
    big piece is given strength by its size: a rifle round takes at most two of a structure's points (ballistics.js), and
    a whole side of a block of flats left at one wall panel's 300 would come down under one section's fire. EST: a wall
    piece is worth a 3 x 3 m panel of its wall for every nine square metres of face, a slab a 5 x 5 m bay for every
    twenty-five. */
 slab:{concrete:.22,wood:.25},slabHp:{concrete:400,wood:70},panelArea:9,slabArea:25,
 /* the generator's outer-wall strengths (district-gen.js floorWalls), for the pieces the kit adds itself */
 wallHp:{wood:60,frame:90,veneer:220,concrete:420,brick:300,stone:400,steel:300},
 storeyH:3,            // m, an upper storey floor to floor (EST; a khrushchyovka's 2.7-2.8, by kind)
 hall:900,             // m^2: the most a hall is left as one room; bigger ones are cut into bays (room grids grow with area)
 bedArea:6,            // m^2 of a billet to a bed or a two-tier bunk (DESIGN 4.5)
 homeBeds:2,           // the most beds in a home's bedroom (three in a living room slept in)
 door:{w:1.2,wide:3.2,garage:2.6},
 /* What a roof rises at, degrees, by its covering (EST: clay tile 30-45, sheet 20-30, shingle 35-45). */
 pitch:{tile:35,sheet:27,shingle:40,slate:33,copper:30,membrane:2,gravel:2,glass:20},widePitch:12,
 parapet:{flats:.6,office:.6,warehouse:.5,market:.5,canteen:.4,elevator:1,school:.5,barracks:.5,garage:.25,kiosk:.15,fort:.4},
 /* Fences and walls (EST): a picket fence a man standing sees over, a board fence he does not, profiled sheet on posts,
    wattle, brick and stone. Low strength for what a man kicks through; crush 3 for what a tank drives over (trees.js). */
 fence:{
  picket:{material:'wood',h:1.2,t:.06,hp:20,crush:3},
  boards:{material:'wood',h:1.9,t:.05,hp:40,crush:3},
  wattle:{material:'wood',h:1.3,t:.15,hp:25,crush:3},
  corrugated:{material:'steel',clad:true,h:2,t:.04,hp:50,crush:3},
  brick:{material:'brick',h:2,t:.25,hp:220,wall:true},
  stone:{material:'stone',h:1.6,t:.4,hp:300,wall:true}
 },
 fenceRun:10,wallRun:12,   // m: the longest piece of a fence or a wall (a breach takes a panel, not the street's length)
 /* Leaves in the outer doors, by what the building is for (shares, EST): who locks up at night. */
 leaves:{
  home:{share:1,locked:.85,solid:.75,deadbolt:.35},
  shop:{share:1,locked:1,solid:.85,deadbolt:.6},
  store:{share:1,locked:1,solid:1,deadbolt:1},      // padlocked
  work:{share:1,locked:.7,solid:.9,deadbolt:.5},
  office:{share:1,locked:.7,solid:.7,deadbolt:.3},
  billet:{share:1,locked:.1,solid:.9,deadbolt:0},   // a duty orderly inside: shut, not locked
  guard:{share:1,locked:.2,solid:.9,deadbolt:0},
  church:{share:1,locked:.9,solid:1,deadbolt:.5},
  school:{share:1,locked:.8,solid:.8,deadbolt:.3},
  bath:{share:1,locked:.3,solid:.6,deadbolt:0},
  garage:{share:1,locked:1,solid:1,deadbolt:.5}
 },
 /* Over the water (EST: a river barge's bulwark 0.6-1.0 m, its hatch coamings 0.5-0.9, a hold 2-3 m deep; a stage's
    kerb a hand high, its rail drawn). */
 bulwark:.8,coaming:.6,curb:.25,hullT:.3,holdDepth:2.4,
 /* A towed 122 mm howitzer (D-30: 5.4 m long travelling, 1.95 wide, 1.67 high) in a pit with a breastwork a metre high
    round the front and sides, open at the rear for the ammunition (EST from the field manuals' gun pits). */
 gun:{L:5.6,W:2.2,H:1.8,pit:1.6,berm:1,bermT:.9},
 crane:{clear:7,leg:1},    // m: a portal crane's legs to the portal girder (EST: a Sokol-type's 10.5 m gauge, wagons under)
 wire:{r:1.5,step:1.8}     // m: a concertina belt as overlapping circles (route cost and the slow going: battlefield.js)
};

/* The kinds. gen: what the generator raises it as (its ceiling, so its hall heights: district-gen.js raiseBuilding);
   storeys and material the usual ones; t the outer walls (m, default the generator's 0.5); win the window [width, sill,
   head] (width 0: none) and bay the rhythm of windows along a facade; roof as the drawing knows it; use the building's;
   plan the maker below. Figures EST, from the kinds as they stand in the river towns of the Volga and the Oka. */
const KINDS     ={
 izba:{gen:'house',storeys:1,material:'wood',t:.25,use:'home',win:[.9,.8,1.85],bay:2,phase:1,roof:'gable',plan:'izba'},
 house:{gen:'house',storeys:1,material:'brick',use:'home',win:[1.2],bay:3,roof:'gable',plan:'gen'},
 merchant:{gen:'house',storeys:2,material:'brick',use:'shop',win:[1.2],bay:3,roof:'hip',plan:'merchant'},
 warehouse:{gen:'warehouse',storeys:1,material:'brick',use:'store',win:[1.2,1.8,3],bay:4,roof:'gable',plan:'bays',SH:4},
 office:{gen:'office',storeys:3,material:'brick',use:'office',win:[1.3],bay:3.2,roof:'hip',plan:'office'},
 church:{gen:'church',storeys:1,material:'brick',use:'church',win:[1.2,1.6,3],bay:4,roof:'gable',plan:'gen'},
 market:{gen:'warehouse',storeys:1,material:'brick',use:'shop',win:[1.6,1.8,3.2],bay:4,roof:'gable',plan:'bays'},
 barracks:{gen:'office',storeys:2,material:'brick',use:'billet',win:[1.3],bay:3.2,roof:'hip',plan:'barracks'},
 flats:{gen:'apartment',storeys:5,material:'concrete',use:'home',win:[1.4],bay:3,roof:'flat',plan:'flats',SH:2.8,storeyH:2.8},
 shed:{gen:'house',storeys:1,material:'wood',t:.15,use:'store',win:[0],bay:3,roof:'shed',plan:'one'},
 garage:{gen:'house',storeys:1,material:'brick',t:.3,use:'garage',win:[0],bay:3,roof:'flat',plan:'garages'},
 bath:{gen:'house',storeys:1,material:'wood',t:.25,use:'bath',win:[.6,1.2,1.8],bay:2.5,roof:'gable',plan:'bath'},
 canteen:{gen:'office',storeys:1,material:'brick',use:'work',win:[1.8],bay:3,roof:'flat',plan:'canteen'},
 school:{gen:'school',storeys:2,material:'brick',use:'school',win:[1.6],bay:3.6,roof:'hip',plan:'school'},
 elevator:{gen:'factory',storeys:1,material:'concrete',use:'work',win:[.8,1.6,2.6],bay:3,roof:'flat',plan:'elevator'},
 fort:{gen:'house',storeys:1,material:'brick',t:.9,use:'office',win:[.8,1.2,1.9],bay:4,roof:'flat',plan:'fort'},
 kiosk:{gen:'house',storeys:1,material:'clad',t:.15,use:'shop',win:[1.2],bay:3,roof:'flat',plan:'one'},
 guardhouse:{gen:'house',storeys:1,material:'brick',t:.38,use:'guard',win:[1],bay:3,roof:'gable',plan:'guardhouse'},
 belfry:{gen:'house',storeys:1,material:'brick',use:'church',win:[.9],bay:3,roof:'onion',plan:'one'}
};

const LABEL     ={living:'living room',bedroom:'bedroom',kitchen:'kitchen',entry:'hall',porch:'entry',stair:'stair',corridor:'corridor',
 shop:'shop',store:'store',office:'office',study:'study',billet:'dormitory',arms:'arms room',guard:'guard room',rest:'rest room',
 duty:'duty room',chief:'guard commander',classroom:'classroom',dining:'dining hall',hall:'hall',market:'market hall',nave:'nave',
 vestry:'vestry',chapel:'chapel',changing:'changing room',steam:'steam room',wash:'wash room',work:'work floor',
 command:'command post',radio:'radio room',garage:'garage',booth:'booth',tower:'tower'};
const HALLS     ={hall:1,market:1,nave:1,dining:1,work:1};
const roomKind=(use     )=>use==='corridor'?'corridor':use==='garage'?'garage':HALLS[use]?'hall':'room';
/* Rooms people live or work in have a window at least; these have none. */
const LIGHT     ={living:1,bedroom:1,kitchen:1,study:1,office:1,shop:1,billet:1,classroom:1,dining:1,guard:1,rest:1,duty:1,chief:1,
 command:1,radio:1,nave:1,work:1,market:1,hall:1,entry:1,stair:1,wash:1,changing:1,steam:1,booth:1,store:1};
const DARK     ={arms:1,garage:1,porch:1};   // an arms room is barred and blind; a log house's entry has none

/* What each room holds, by what it is for: [name, along the wall, out from it, high, material, strength, how, count].
   how: 'wall' against a wall, 'middle' in the floor, 'any' either, 'corner' at a wall's end. count: a number, or a
   function of the room's floor area. The heights are the real ones, which is what decides whether a man is hidden behind
   it lying, kneeling or standing. EST. */
const FURN     ={
 living:[['sofa',2,.9,.85,'wood',50,'wall'],['table',1.4,.9,.75,'wood',60,'middle'],['cabinet',1.2,.45,1.8,'wood',70,'wall']],
 izbaLiving:[['stove',2,1.6,1.9,'brick',500,'corner'],['table',1.4,.8,.75,'wood',60,'wall'],['bench',2,.4,.45,'wood',40,'wall']],
 bedroom:[['wardrobe',1.1,.6,2,'wood',70,'wall'],['chest',.8,.45,.8,'wood',50,'wall']],
 kitchen:[['counter',2,.6,.9,'wood',60,'wall'],['stove',.8,.7,.9,'steel',160,'wall'],['table',1.2,.8,.75,'wood',60,'middle']],
 entry:[['bench',1.4,.4,.45,'wood',40,'wall']],
 porch:[['bench',1.6,.4,.45,'wood',40,'wall'],['barrel',.6,.6,.9,'wood',60,'corner']],
 study:[['desk',1.4,.7,.75,'wood',60,'wall'],['bookcase',1.2,.35,1.9,'wood',90,'wall'],['safe',.6,.6,1.1,'steel',600,'corner']],
 office:[['desk',1.4,.7,.75,'wood',60,'wall',(a     )=>Math.max(1,Math.floor(a/9))],['cabinet',1.2,.5,1.8,'steel',140,'wall']],
 shop:[['counter',2.6,.7,1,'wood',80,'wall'],['shelving',2,.45,2,'wood',70,'wall',2]],
 store:[['shelving',2.4,.6,2,'wood',70,'wall',(a     )=>Math.max(1,Math.min(4,Math.floor(a/10)))],['crates',1.2,1.2,1.2,'wood',90,'any',(a     )=>Math.min(6,Math.floor(a/15))]],
 billet:[['locker',.6,.5,1.8,'steel',80,'wall',(a     )=>Math.max(1,Math.floor(a/14))]],
 arms:[['rack',1.6,.5,1.8,'wood',90,'wall',(a     )=>Math.max(2,Math.min(8,Math.floor(a/3)))],['table',1.2,.7,.8,'wood',60,'middle']],
 guard:[['table',1.6,.8,.75,'wood',60,'middle'],['bench',1.6,.4,.45,'wood',40,'wall',2],['rack',1.2,.5,1.8,'wood',90,'wall']],
 rest:[['bench',1.4,.4,.45,'wood',40,'wall']],
 duty:[['desk',1.4,.7,.75,'wood',60,'wall'],['cabinet',1,.5,1.8,'steel',140,'wall']],
 chief:[['desk',1.2,.7,.75,'wood',60,'wall'],['cabinet',.8,.5,1.8,'steel',140,'wall']],
 classroom:[['desk',1.2,.6,.76,'wood',50,'any',(a     )=>Math.min(12,Math.floor(a/5))]],
 dining:[['table',2,.9,.75,'wood',60,'any',(a     )=>Math.min(16,Math.floor(a/9))]],
 hall:[['crates',1.4,1.4,1.3,'wood',90,'any',(a     )=>Math.min(6,Math.floor(a/80))],['pallet',1.2,1.2,.9,'wood',60,'any',(a     )=>Math.min(4,Math.floor(a/120))]],
 nave:[['bench',2,.45,.45,'wood',40,'wall',2],['stand',.5,.5,1.1,'steel',60,'any',2]],
 vestry:[['cabinet',1.2,.5,1.9,'wood',70,'wall'],['table',1.2,.7,.75,'wood',60,'wall']],
 chapel:[['stand',.5,.5,1.1,'steel',60,'any']],
 changing:[['bench',2,.45,.45,'wood',40,'wall',2]],
 steam:[['stove',1,1,1.2,'brick',400,'corner'],['bench',2,.8,1,'wood',40,'wall']],
 wash:[['bench',2,.5,.5,'wood',40,'wall',2]],
 work:[['machine',2.2,1.4,1.6,'steel',320,'any',(a     )=>Math.max(1,Math.min(6,Math.floor(a/35)))],['crates',1.4,1.4,1.3,'wood',90,'any',(a     )=>Math.min(6,Math.floor(a/50))]],
 command:[['table',2,1.2,.8,'wood',60,'middle'],['desk',1.4,.7,.75,'wood',60,'wall',2],['safe',.6,.6,1.1,'steel',600,'corner'],['radio',1,.6,1.2,'steel',150,'wall']],
 radio:[['desk',1.6,.7,.75,'wood',60,'wall'],['radio',1,.6,1.2,'steel',150,'wall']],
 booth:[['counter',1.6,.6,1,'wood',60,'wall']]
};
/* Beds: one bed (or two-tier bunk) to KIT.bedArea of floor, head to a wall, in a billet or a guard's rest room; a home's
   bedroom has two at most (three in a log house's living room, where the family sleeps): a household is the town's
   count, not its floor's. [name, along the wall, out, high, material, strength, tiers]. A soldier's bunk is a steel frame
   and a mattress: it hides a man and stops little (wood, EST). */
const BED     ={bed:['bed',.9,2,.55,'wood',50,1],bunk:['bunk',.9,2,1.6,'wood',60,2]};
const BEDS     ={bedroom:'bed',billet:'bunk',rest:'bed'};

/* What an upper storey's room is, over a ground room used for `use`. */
function upperUse(kind     ,use     ,bUse     ){
 if(use==='stair'||use==='corridor')return use;
 if(kind==='flats'||kind==='office'&&use!=='entry')return use;
 if(kind==='merchant'||kind==='house'||kind==='izba')return use==='shop'?'living':use==='store'?'bedroom':use==='office'?'study':use==='kitchen'||use==='entry'||use==='living'?use:'bedroom';
 if(kind==='barracks')return use==='arms'||use==='guard'||use==='duty'?'office':use==='entry'||use==='wash'||use==='store'?use:'billet';
 if(kind==='warehouse'||kind==='market')return use==='office'?'office':'store';
 if(kind==='school')return use==='entry'?'entry':bUse==='billet'?'billet':'classroom';
 return use==='entry'?'office':use;
}

/* ---- the building's own frame --------------------------------------------------------------------------------------
   The makers lay rooms out in u (along the front) and v (in from the front), whole metres, and doors by sides named
   front, back, end0 (u = 0) and end1 (u = L). frame() puts that on the map. */
function frame(o     ,front     ){
 const W=o.x1-o.x0,D=o.y1-o.y0;
 if(front==='s')return{L:W,D,box:(u0     ,v0     ,u1     ,v1     )=>({x0:o.x0+u0,x1:o.x0+u1,y0:o.y1-v1,y1:o.y1-v0}),side:{front:'s',back:'n',end0:'w',end1:'e'}};
 if(front==='n')return{L:W,D,box:(u0     ,v0     ,u1     ,v1     )=>({x0:o.x0+u0,x1:o.x0+u1,y0:o.y0+v0,y1:o.y0+v1}),side:{front:'n',back:'s',end0:'w',end1:'e'}};
 if(front==='e')return{L:D,D:W,box:(u0     ,v0     ,u1     ,v1     )=>({x0:o.x1-v1,x1:o.x1-v0,y0:o.y0+u0,y1:o.y0+u1}),side:{front:'e',back:'w',end0:'n',end1:'s'}};
 return{L:D,D:W,box:(u0     ,v0     ,u1     ,v1     )=>({x0:o.x0+v0,x1:o.x0+v1,y0:o.y0+u0,y1:o.y0+u1}),side:{front:'w',back:'e',end0:'n',end1:'s'}};
}
/* Whole-metre widths along a range that fill it exactly, none under its least: house-plan.js's way. Null if they cannot. */
function fill(list     ,L     ){
 if(!list.length)return L===0?[]:null;
 let mins=0,sum=0;for(const q of list){mins+=q.min;sum+=q.want;}
 if(mins>L)return null;
 const share=list.map((q     )=>q.want*L/sum),out=list.map((q     ,i     )=>Math.max(q.min,Math.floor(share[i])));
 let left=L-out.reduce((a     ,b     )=>a+b,0);
 for(let guard=0;left!==0&&guard<4096;guard++){
  if(left>0){let k=0;for(let i=1;i<out.length;i++)if(share[i]-out[i]>share[k]-out[k])k=i;out[k]++;left--;}
  else{let k=-1;for(let i=0;i<out.length;i++)if(out[i]>list[i].min&&(k<0||out[i]-share[i]>out[k]-share[k]))k=i;if(k<0)return null;out[k]--;left++;}
 }
 return out;
}
/* A list laid along a range of length L, the optional items (keep false) dropped from the end of the list until the
   rest fit: [{use, min, want, keep, door}] -> [[u0, u1, item]], or null. */
function lay(list     ,L     ){
 const l=list.slice();
 for(;;){const w=fill(l,L);if(w){let u=0;return w.map((x     ,i     )=>{const r=[u,u+x,l[i]];u+=x;return r;});}
  let k=-1;for(let i=l.length-1;i>=0;i--)if(!l[i].keep){k=i;break;}
  if(k<0)return null;l.splice(k,1);}
}
const item=(use     ,min     ,want     ,o      )=>Object.assign({use,min,want,keep:false,door:null},o||null);
/* Two ranges either side of a corridor parallel to the front (house-plan.js's plan, on any footprint): every room with a
   door onto the corridor, outer doors where the items and o.ends say. */
function ranges(f     ,o     ){
 const L=f.L,D=f.D,cw=o.cw,fd=o.fd!=null?o.fd:Math.floor((D-cw)/2),bd=D-cw-fd;
 if(fd<3||bd<3||L<6)return null;
 const front=lay(o.front,L),back=lay(o.back,L);
 if(!front||!back)return null;
 const rooms=[],doors=[];
 for(const [u0,u1,q] of front){rooms.push([u0,0,u1,fd,q.use]);if(q.door)doors.push([rooms.length-1,q.door]);}
 const ci=rooms.length;rooms.push([0,fd,L,fd+cw,'corridor']);
 for(const [u0,u1,q] of back){rooms.push([u0,fd+cw,u1,D,q.use]);if(q.door)doors.push([rooms.length-1,q.door]);}
 for(let i=0;i<rooms.length;i++)if(i!==ci)doors.push([i,ci]);
 for(const e of o.ends||[])doors.push([ci,e]);
 return{rooms,doors};
}

/* ---- the makers: each kind's ground storey ---------------------------------------------------------------------- */

const MAKE     ={
 /* A log house gable-on to the street (three windows on it): the front room, the room with the stove, and the entry
    (seni) across the back with the door from the yard. */
 izba(f     ,c     ){
  const L=f.L,D=f.D;if(L<3||D<6)return null;
  const ent=3,rest=D-ent,rooms=[],doors=[];
  if(rest>=7&&L>=4){const a=Math.max(3,Math.min(rest-4,Math.round(rest*.45)));rooms.push([0,0,L,a,'bedroom'],[0,a,L,rest,'living']);}
  else rooms.push([0,0,L,rest,'living']);
  rooms.push([0,rest,L,D,'porch']);
  const e=rooms.length-1;
  doors.push([e,c.yardEnd&&c.yardEnd!=='front'?c.yardEnd:'end1']);
  for(let i=e;i>0;i--)doors.push([i,i-1]);
  return{rooms,doors};
 },
 /* A merchant's house: shops on the street with their own doors (or the family's front rooms), a corridor behind them,
    the stair, the kitchen and the stores at the back, the house door at the corridor's end and the back door in the
    kitchen. */
 merchant(f     ,c     ){
  const shop=c.use==='shop',L=f.L,D=f.D;if(L<6||D<8)return null;
  const front=shop?(L>=12?[item('shop',5,L/2,{keep:true,door:'front'}),item('shop',5,L/2,{door:'front'})]:[item('shop',3,L,{keep:true,door:'front'})])
   :[item('living',4,5,{keep:true}),item('study',3,3.5),item('bedroom',3,4)];
  const back=[item('stair',3,3,{keep:c.N>1}),item('kitchen',3,4,{keep:true,door:'back'}),item(shop?'store':'bedroom',3,4),item(shop?'office':'bedroom',3,4)];
  return ranges(f,{cw:2,fd:clamp(Math.round((D-2)*.5),3,6),front,back,ends:['end0']});
 },
 /* Offices (the port office, the administration, the telegraph, the hotel): a lobby on the front with the main door,
    the stair opposite it, offices along a corridor with doors at both ends. */
 office(f     ,c     ){
  const L=f.L,D=f.D;if(L<8||D<9)return null;
  const n=Math.max(1,Math.round((L-3)/10)),side=()=>Array.from({length:n},()=>item('office',3,4.5));
  return ranges(f,{cw:2,front:[...side(),item('entry',3,4,{keep:true,door:'front'}),...side()],back:[...side(),item('stair',3,3,{keep:c.N>1}),...side()],ends:['end0','end1']});
 },
 /* A barracks (DESIGN 7.5): from the gate end the guard room with its own door, the duty room and the company office;
    the arms room with one door and no window across from the duty room; dormitories down both sides of a three-metre
    corridor; the lobby with the main door and the stair at the middle. */
 barracks(f     ,c     ){
  const L=f.L,D=f.D;if(L<20||D<11)return null;
  const g=c.gateEnd==='end1',rev=(l     )=>g?l.reverse():l,dorm=()=>item('billet',5,8);
  const front=rev([item('guard',4,5,{keep:true,door:g?'end1':'end0'}),item('duty',3,3.5,{keep:true}),item('office',3,3.5),dorm(),item('entry',3,3,{keep:true,door:'front'}),dorm(),dorm()]);
  const back=rev([item('arms',3,4,{keep:true}),item('store',3,3),item('wash',3,4),dorm(),item('stair',3,3,{keep:c.N>1}),dorm(),dorm()]);
  return ranges(f,{cw:3,front,back,ends:[g?'end0':'end1']});
 },
 /* A school (or the billet a platoon has made of one): classrooms either side of a three-metre corridor, the lobby and
    the stair at the middle, doors at both ends. */
 school(f     ,c     ){
  const L=f.L,D=f.D;if(L<14||D<12)return null;
  const n=Math.max(1,Math.round((L-3)/14)),side=()=>Array.from({length:n},()=>item('classroom',5,7));
  return ranges(f,{cw:3,front:[...side(),item('entry',3,4,{keep:true,door:'front'}),...side()],back:[...side(),item('stair',3,3,{keep:c.N>1}),...side()],ends:['end0','end1']});
 },
 /* An old brick fort building (the battery's command post, or its billet): rooms off a corridor behind walls nearly a
    metre thick, its door at one end. */
 fort(f     ,c     ){
  const L=f.L,D=f.D;if(L<8||D<9)return null;
  const billet=c.use==='billet';
  const front=billet?[item('duty',3,3.5,{keep:true}),item('billet',4,7),item('billet',4,7)]:[item('command',4,6,{keep:true}),item('radio',3,3.5),item('duty',3,3.5)];
  const back=billet?[item('store',3,3.5),item('billet',4,7),item('wash',3,3)]:[item('office',3,4,{keep:true}),item('store',3,4),item('rest',3,4)];
  return ranges(f,{cw:2,front,back,ends:['end0']});
 },
 /* A guard house: the guard room the awake shift sits in, the rest room the off shift sleeps in, the commander's room. */
 guardhouse(f     ,c     ){
  const L=f.L,D=f.D;
  if(L>=8&&D>=8)return ranges(f,{cw:2,front:[item('guard',4,5,{keep:true,door:'front'}),item('chief',3,3.5)],back:[item('rest',4,5,{keep:true}),item('store',3,3)],ends:[]});
  if(L<6||D<3)return null;
  const a=Math.max(3,Math.min(L-3,Math.round(L*.55)));
  return{rooms:[[0,0,a,D,'guard'],[a,0,L,D,'rest']],doors:[[0,'front'],[0,1]]};
 },
 /* A five-storey block of flats in its sections (khrushchyovka): each section a stair from the yard door and a flat
    either side of it, two rooms each, and a room behind the stair. */
 flats(f     ,c     ){
  const L=f.L,D=f.D;if(L<9||D<9)return null;
  const n=Math.max(1,Math.round(L/15)),w=fill(Array.from({length:n},()=>({min:9,want:L/n})),L);if(!w)return null;
  const rooms=[],doors=[],sd=Math.min(5,D-4),mid=Math.max(3,Math.min(D-3,Math.round(D/2)));
  let u=0;
  for(const ws of w){
   const s0=u+Math.floor((ws-3)/2),s1=s0+3,i=rooms.length;
   rooms.push([s0,0,s1,sd,'stair']);                              // i: the stair, the section's door on the yard
   rooms.push([u,0,s0,mid,'kitchen'],[u,mid,s0,D,'living']);        // i+1, i+2: the left flat
   rooms.push([s1,0,u+ws,mid,'kitchen'],[s1,mid,u+ws,D,'living']);  // i+3, i+4: the right flat
   rooms.push([s0,sd,s1,D,'bedroom']);                              // i+5: behind the stair, the left flat's
   doors.push([i,'front'],[i,i+1],[i,i+3],[i+1,i+2],[i+3,i+4],[i+5,i+2]);
   u+=ws;
  }
  return{rooms,doors};
 },
 /* A warehouse or a covered market: halls in bays no bigger than KIT.hall, a wide door on the front of every bay (and
    on the back of a market's), arcades between the bays; a warehouse's foreman's office and stair at one end. */
 bays(f     ,c     ){
  const L=f.L,D=f.D;if(L<8||D<8)return null;
  const market=c.kind==='market',office=!market&&L>=16&&D>=6,es=office?5:0,hl=L-es;
  const n=Math.max(1,Math.ceil(hl*D/KIT.hall)),w=fill(Array.from({length:n},()=>({min:8,want:hl/n})),hl);if(!w)return null;
  const rooms=[],doors=[],arcades       =[],use=market?'market':'hall';
  let u=0;
  w.forEach((x     ,i     )=>{rooms.push([u,0,u+x,D,use]);doors.push([i,'front',{w:KIT.door.wide}]);if(market)doors.push([i,'back',{w:KIT.door.wide}]);
   if(i>0)arcades.push([i-1,i]);u+=x;});
  if(market)doors.push([0,'end0',{w:KIT.door.wide}],[n-1,'end1',{w:KIT.door.wide}]);
  if(office){
   const od=Math.max(3,Math.min(D-3,Math.ceil(D/2))),oi=rooms.length;
   rooms.push([hl,0,L,od,'office'],[hl,od,L,D,c.N>1?'stair':'store']);
   doors.push([oi,n-1],[oi,'front'],[oi+1,oi]);
  }
  return{rooms,doors,arcades};
 },
 /* A canteen: the dining hall with the main door, the kitchen at one end with its own door, the store behind it. */
 canteen(f     ,c     ){
  const L=f.L,D=f.D;if(L<10||D<7)return null;
  const ks=clamp(Math.round(L*.3),4,8);
  return{rooms:[[0,0,L-ks,D,'dining'],[L-ks,0,L,D-3,'kitchen'],[L-ks,D-3,L,D,'store']],doors:[[0,'front'],[0,1],[1,'end1'],[2,1]]};
 },
 /* A bath house: the changing room and the steam room behind it; a town's public baths as two ranges. */
 bath(f     ,c     ){
  const L=f.L,D=f.D;
  if(L*D>60&&L>=10&&D>=9)return ranges(f,{cw:2,front:[item('changing',3,4,{keep:true}),item('entry',3,3,{keep:true,door:'front'}),item('changing',3,4)],back:[item('wash',3,5,{keep:true}),item('steam',3,3),item('store',3,3)],ends:[]});
  if(D>=6&&L>=3)return{rooms:[[0,0,L,3,'changing'],[0,3,L,D,'steam']],doors:[[0,'front'],[1,0]]};
  if(L>=6&&D>=3)return{rooms:[[0,0,3,D,'changing'],[3,0,L,D,'steam']],doors:[[0,'front'],[1,0]]};
  if(L>=3&&D>=3)return{rooms:[[0,0,L,D,'steam']],doors:[[0,'front']]};
  return null;
 },
 /* An elevator's head house: the work floor with the wide door, the stair and the office at the back. */
 elevator(f     ,c     ){
  const L=f.L,D=f.D;if(L<7||D<7)return null;
  return{rooms:[[0,0,L,D-4,'work'],[0,D-4,3,D,'stair'],[3,D-4,L,D,'office']],doors:[[0,'front',{w:KIT.door.wide}],[1,0],[2,0],[2,'back']]};
 },
 /* Lock-up garages in a row, each with its own wide door. */
 garages(f     ,c     ){
  const L=f.L,D=f.D;if(L<4||D<4)return null;
  const n=Math.max(1,Math.floor(L/4)),w=fill(Array.from({length:n},()=>({min:4,want:L/n})),L);if(!w)return null;
  const rooms       =[],doors       =[];let u=0;
  w.forEach((x     ,i     )=>{rooms.push([u,0,u+x,D,'garage']);doors.push([i,'front',{w:Math.min(KIT.door.garage,x-1.4)}]);u+=x;});
  return{rooms,doors};
 },
 /* One room and its door: a shed, a kiosk, a bell tower's foot. */
 one(f     ,c     ){
  if(f.L<3||f.D<3)return null;
  return{rooms:[[0,0,f.L,f.D,c.kind==='kiosk'?'booth':c.kind==='belfry'?'tower':'store']],doors:[[0,'front']]};
 }
};

/* ---- plans on the map ------------------------------------------------------------------------------------------- */

function newPlan(o     ){return{outer:{x0:o.x0,y0:o.y0,x1:o.x1,y1:o.y1,kind:'room',roof:true},rooms:[],doors:[],windows:[],solid:[],courtyard:null};}
function addRoom(pl     ,x0     ,y0     ,x1     ,y1     ,use     ,kind      ){
 const r     ={id:pl.rooms.length,x0,y0,x1,y1,kind:kind||roomKind(use),roof:true,use,label:LABEL[use]||use};
 if(use==='stair')r.stair=true;
 pl.rooms.push(r);return r;
}
/* The run of wall two rooms share, or null. */
function sharedRun(a     ,b     ){
 if(a.x1===b.x0||a.x0===b.x1){const c=a.x1===b.x0?a.x1:a.x0,lo=Math.max(a.y0,b.y0),hi=Math.min(a.y1,b.y1);if(hi-lo>0)return{axis:'v',c,lo,hi};}
 if(a.y1===b.y0||a.y0===b.y1){const c=a.y1===b.y0?a.y1:a.y0,lo=Math.max(a.x0,b.x0),hi=Math.min(a.x1,b.x1);if(hi-lo>0)return{axis:'h',c,lo,hi};}
 return null;
}
/* The run of room r on the outer face `side`, or null if it does not reach that face. */
function faceRun(o     ,r     ,side     ){
 if(side==='n')return r.y0===o.y0?{axis:'h',c:o.y0,lo:r.x0,hi:r.x1}:null;
 if(side==='s')return r.y1===o.y1?{axis:'h',c:o.y1,lo:r.x0,hi:r.x1}:null;
 if(side==='w')return r.x0===o.x0?{axis:'v',c:o.x0,lo:r.y0,hi:r.y1}:null;
 if(side==='e')return r.x1===o.x1?{axis:'v',c:o.x1,lo:r.y0,hi:r.y1}:null;
 return null;
}
/* A door in `run`, on a whole metre (the route-finder's grid crosses it there), clear of the corners by its frame and a
   hand, and of the doors already in that wall. Returns the door, or null where none fits. */
function putDoor(pl     ,run     ,w     ,at     ,rooms     ,side      ,label      ){
 const m=w/2+.35,lo=Math.ceil(run.lo+m),hi=Math.floor(run.hi-m);
 if(hi<lo)return null;
 const want=clamp(at!=null?Math.round(at):Math.round((run.lo+run.hi)/2),lo,hi);
 const free=(p     )=>!pl.doors.some((d     )=>d.axis===run.axis&&d.c===run.c&&Math.abs(d.at-p)<(d.w+w)/2+.4);
 let p=null;for(let k=0;k<=hi-lo&&p==null;k++){if(want+k<=hi&&free(want+k))p=want+k;else if(want-k>=lo&&free(want-k))p=want-k;}
 if(p==null)return null;
 const d     ={axis:run.axis,c:run.c,at:p,w,rooms,exterior:rooms[1]===-1};
 if(d.exterior)d.side=side;if(label)d.label=label;
 pl.doors.push(d);return d;
}
/* Arcade openings between two halls: a wide opening every eight metres or so along the wall they share. */
function arcade(pl     ,a     ,b     ){
 const run=sharedRun(pl.rooms[a],pl.rooms[b]);if(!run)return;
 const len=run.hi-run.lo,n=Math.max(1,Math.floor(len/8));
 for(let k=0;k<n;k++)putDoor(pl,run,KIT.door.wide,run.lo+len*(k+.5)/n,[a,b],null,'arcade');
}
/* Which rooms can be walked into from outside through the plan's doors. */
function reach(pl     ){
 const seen=new Uint8Array(pl.rooms.length),q=[];
 for(const d of pl.doors)if(d.exterior&&!seen[d.rooms[0]]){seen[d.rooms[0]]=1;q.push(d.rooms[0]);}
 while(q.length){const r     =q.pop();for(const d of pl.doors){if(d.exterior)continue;const o     =d.rooms[0]===r?d.rooms[1]:d.rooms[1]===r?d.rooms[0]:-1;if(o>=0&&!seen[o]){seen[o]=1;q.push(o);}}}
 return seen;
}
/* Every room reachable: a door from a reachable neighbour where the plan left one cut off, or else a door out. */
function connect(pl     ){
 for(let pass=0;pass<=pl.rooms.length;pass++){
  const seen=reach(pl);let cut=-1;for(let i=0;i<seen.length;i++)if(!seen[i]){cut=i;break;}
  if(cut<0)return true;
  const r=pl.rooms[cut];let done=false;
  for(const o of pl.rooms){if(!seen[o.id])continue;const run=sharedRun(r,o);if(run&&run.hi-run.lo>=2.4&&putDoor(pl,run,KIT.door.w,null,[o.id,r.id])){done=true;break;}}
  if(!done)for(const side of ['n','s','w','e']){const run=faceRun(pl.outer,r,side);if(run&&putDoor(pl,run,KIT.door.w,null,[r.id,-1],side)){done=true;break;}}
  if(!done)return false;
 }
 return !reach(pl).includes(0);
}
function winWidth(c     ,use     ,upper     ){
 const w=c.win[0];if(!(w>0))return 0;
 if(use==='steam')return .6;
 if(!upper&&use==='shop')return Math.max(w,2);
 return w;
}
/* Windows on every outer face of every room that wants light, at the facade's rhythm (the bay from the building's
   corner, as the painted storeys above are laid), clear of the doors and of the wall lines; one at least in a room
   people live or work in. */
function windowsAuto(pl     ,c     ,upper     ){
 for(const r of pl.rooms){
  if(r.kind==='court'||DARK[r.use])continue;
  const ww=winWidth(c,r.use,upper);if(!(ww>0))continue;
  for(const side of ['n','s','w','e']){
   const f=faceRun(pl.outer,r,side);if(!f)continue;
   const corner=f.axis==='h'?pl.outer.x0:pl.outer.y0,m=ww/2+.45;
   const put=(at     )=>{at=Math.round(at*100)/100;
    if(pl.doors.some((d     )=>d.axis===f.axis&&d.c===f.c&&Math.abs(d.at-at)<d.w/2+ww/2+.4))return false;
    if(pl.windows.some((w     )=>w.axis===f.axis&&w.c===f.c&&Math.abs(w.at-at)<(w.w+ww)/2+.5))return false;
    pl.windows.push({axis:f.axis,c:f.c,at,w:ww,room:r.id,side});return true;};
   let n=0;
   const k0=Math.ceil((f.lo+m-corner-c.phase)/c.bay),k1=Math.floor((f.hi-m-corner-c.phase)/c.bay);
   for(let k=k0;k<=k1;k++)if(put(corner+c.phase+k*c.bay))n++;
   if(!n&&LIGHT[r.use]&&f.hi-f.lo>=ww+.9)put((f.lo+f.hi)/2);
  }
 }
}
/* The plan of one building's ground storey, in the generator's form (raiseBuilding takes it), with each room's use. */
function groundPlan(o     ,c     ){
 const spec=c.spec;let pl     =null;
 if(spec.plan&&typeof spec.plan==='object')pl=authored(o,spec.plan,c);
 else{
  const mk=MAKE[c.def.plan],m=mk?mk(frame(o,c.front),c):null;
  pl=m?realise(o,c,m):generated(o,c);
 }
 /* The doors a map asks for in the outer walls take the place of a made plan's own (a plan the map drew keeps its own and
    has these as well). */
 if(spec.doors&&spec.doors.length){
  if(!(spec.plan&&typeof spec.plan==='object'))pl.doors=pl.doors.filter((d     )=>!d.exterior);
  for(const q of spec.doors){
   const side=q.side||c.front,ns=side==='n'||side==='s',at=(ns?o.x0:o.y0)+(q.at!=null?q.at:(ns?o.x1-o.x0:o.y1-o.y0)/2);
   const r     =pl.rooms.find((x     )=>{const f=faceRun(pl.outer,x,side);return f&&at>f.lo+.5&&at<f.hi-.5;});
   const f=r&&faceRun(pl.outer,r,side);
   if(!f||!putDoor(pl,f,q.w||KIT.door.w,at,[r.id,-1],side,q.label))c.warn.push('door '+side+' '+q.at+' does not fit');
  }
 }
 if(!connect(pl))c.warn.push('a room is cut off');
 if(!(spec.plan&&spec.plan.windows))windowsAuto(pl,c,false);
 for(const r of pl.rooms)if((r.x1-r.x0)*(r.y1-r.y0)>1000)c.bigHall=true;
 return pl;
}
function realise(o     ,c     ,m     ){
 const f     =frame(o,c.front),pl=newPlan(o);
 for(const [u0,v0,u1,v1,use] of m.rooms){const b=f.box(u0,v0,u1,v1);addRoom(pl,b.x0,b.y0,b.x1,b.y1,use);}
 for(const [a,b,opt] of m.doors){
  const w=opt&&opt.w||KIT.door.w,ra=pl.rooms[a];
  if(typeof b==='string'){const side=f.side[b]||b,run=faceRun(pl.outer,ra,side);if(run)putDoor(pl,run,w,null,[a,-1],side);}
  else{const run=sharedRun(ra,pl.rooms[b]);if(run)putDoor(pl,run,w,null,[a,b]);}
 }
 for(const [a,b] of m.arcades||[])arcade(pl,a,b);
 return pl;
}
/* The generator's plan of a house or a church, its rooms named by where their doors go: the room the front door opens
   into is the hall (or the living room, if it is big), the one the back door opens into the kitchen, the biggest left
   the living room, the rest bedrooms; a church's porch, nave, vestry and chapel. */
function generated(o     ,c     ){
 const gen=c.def.plan==='gen'?c.def.gen:'house';
 const g=S.districtPlanBuilding({x0:o.x0,y0:o.y0,x1:o.x1,y1:o.y1,kind:gen,rnd:c.rnd,front:c.front});
 const pl     =newPlan(o);
 for(const r of g.rooms)addRoom(pl,r.x0,r.y0,r.x1,r.y1,'bedroom',r.kind);
 for(const d of g.doors){const q     ={axis:d.axis,c:d.c,at:d.at,w:d.w,rooms:d.rooms.slice(),exterior:!!d.exterior};if(d.exterior)q.side=d.side;pl.doors.push(q);}
 const area=(r     )=>(r.x1-r.x0)*(r.y1-r.y0),set=(r     ,use     )=>{r.use=use;r.label=LABEL[use];r.kind=r.kind==='court'?'court':roomKind(use);};
 if(gen==='church'){
  for(const r of pl.rooms)set(r,r.kind==='hall'?'nave':'vestry');
  const ext     =pl.doors.find((d     )=>d.exterior&&pl.rooms[d.rooms[0]].use!=='nave');if(ext)set(pl.rooms[ext.rooms[0]],'porch');
  const v=pl.rooms.filter((r     )=>r.use==='vestry');if(v.length>1)set(v[v.length-1],'chapel');
  return pl;
 }
 const ext=pl.doors.filter((d     )=>d.exterior),fr     =ext.find((d     )=>d.side===c.front)||ext[0],bk     =ext.find((d     )=>d!==fr);
 const used=new Set();
 if(fr){const r     =pl.rooms[fr.rooms[0]];set(r,area(r)>=16?'living':'entry');used.add(r.id);}
 if(bk&&!used.has(bk.rooms[0])){set(pl.rooms[bk.rooms[0]],'kitchen');used.add(bk.rooms[0]);}
 const rest     =pl.rooms.filter((r     )=>!used.has(r.id)).sort((a     ,b     )=>area(b)-area(a)||a.id-b.id);
 if(rest.length&&!pl.rooms.some((r     )=>r.use==='living')){set(rest[0],'living');used.add(rest[0].id);}
 if(!pl.rooms.some((r     )=>r.use==='kitchen')){const k     =pl.rooms.filter((r     )=>!used.has(r.id)).sort((a     ,b     )=>area(a)-area(b)||a.id-b.id)[0];if(k){set(k,'kitchen');used.add(k.id);}}
 return pl;
}
/* A plan a map draws itself: rooms {x0,y0,x1,y1,use,label?,kind?,stair?}; doors as the generator writes them
   {axis,c,at,w,rooms} or as {rooms:[a,b]} / {room, side} (found on the wall they share, at `at` if given); windows as the
   generator writes them, or left to the facade's rhythm. */
function authored(o     ,a     ,c     ){
 const pl     =newPlan(o);
 for(const r of a.rooms){const q     =addRoom(pl,r.x0,r.y0,r.x1,r.y1,r.use||'room',r.kind);if(r.label)q.label=r.label;if(r.stair)q.stair=true;}
 for(const d of a.doors||[]){
  if(d.axis){const q     ={axis:d.axis,c:d.c,at:d.at,w:d.w||KIT.door.w,rooms:d.rooms.slice(),exterior:d.rooms[1]===-1||!!d.exterior};if(d.side)q.side=d.side;if(d.label)q.label=d.label;pl.doors.push(q);continue;}
  const a0=d.room!=null?d.room:d.rooms[0],b0=d.room!=null?-1:d.rooms[1];
  if(b0===-1){const run=faceRun(pl.outer,pl.rooms[a0],d.side||c.front);if(!run||!putDoor(pl,run,d.w||KIT.door.w,d.at,[a0,-1],d.side||c.front,d.label))c.warn.push('authored door '+a0+' out does not fit');}
  else{const run=sharedRun(pl.rooms[a0],pl.rooms[b0]);if(!run||!putDoor(pl,run,d.w||KIT.door.w,d.at,[a0,b0],null,d.label))c.warn.push('authored door '+a0+'-'+b0+' does not fit');}
 }
 if(a.windows)for(const w of a.windows)pl.windows.push({axis:w.axis,c:w.c,at:w.at,w:w.w||c.win[0]||1.2,room:w.room,side:w.side});
 if(a.solid)pl.solid=a.solid.map((r     )=>({x0:r.x0,y0:r.y0,x1:r.x1,y1:r.y1,kind:'stairs'}));
 if(a.courtyard)pl.courtyard=a.courtyard;
 return pl;
}
/* The stair of a building of more than one storey: the plan's own, or the smallest room off the hall or the corridor,
   made a stair hall. */
function stairOf(pl     ,N     ){
 let s=pl.rooms.find((r     )=>r.stair);
 if(s||N<2)return s||null;
 const touches=(r     )=>pl.doors.some((d     )=>!d.exterior&&d.rooms.includes(r.id)&&d.rooms.some((i     )=>i!==r.id&&['corridor','entry','porch'].includes(pl.rooms[i].use)))?1:0;
 const area=(r     )=>(r.x1-r.x0)*(r.y1-r.y0);
 s=pl.rooms.filter((r     )=>r.kind==='room'&&r.x1-r.x0>=3&&r.y1-r.y0>=3&&!['entry','porch','kitchen','living'].includes(r.use)).sort((a     ,b     )=>(touches(b)-touches(a))||area(a)-area(b)||a.id-b.id)[0]||null;
 if(s){s.use='stair';s.label=LABEL.stair;s.stair=true;}
 return s;
}
/* spec.armsRoom: true gives any building an arms room (the smallest room with one door that is not the stair, the
   corridor or the way in: blind, its one door to have a steel leaf); false takes the barracks' own for a store. */
function armsRoomOf(pl     ,want     ){
 const has=pl.rooms.find((r     )=>r.use==='arms');
 if(want===false&&has){has.use='store';has.label=LABEL.store;return;}
 if(!want||has)return;
 const doorsOf=(r     )=>pl.doors.filter((d     )=>d.rooms.includes(r.id));
 const area=(r     )=>(r.x1-r.x0)*(r.y1-r.y0);
 const c=pl.rooms.filter((r     )=>r.kind==='room'&&!r.stair&&!['corridor','entry','porch','stair'].includes(r.use)&&doorsOf(r).length===1&&!doorsOf(r)[0].exterior)
  .sort((a     ,b     )=>area(a)-area(b)||a.id-b.id)[0];
 if(!c)return;
 c.use='arms';c.label=LABEL.arms;
 pl.windows=pl.windows.filter((w     )=>w.room!==c.id);
}
/* An upper storey's plan from the ground one: the same walls (the ground storey's carry them), the doors between rooms,
   no doors out, windows at the facade's rhythm, the stair open; every room reachable from the stair. */
function upperPlan(pl     ,c     ){
 const up     =newPlan(pl.outer);
 for(const r of pl.rooms){const use=upperUse(c.kind,r.use,c.use),q     =addRoom(up,r.x0,r.y0,r.x1,r.y1,use,r.kind==='court'?'court':roomKind(use==='garage'?'store':use));if(r.stair)q.stair=true;else delete q.stair;}
 for(const d of pl.doors)if(!d.exterior)up.doors.push({axis:d.axis,c:d.c,at:d.at,w:d.w,rooms:d.rooms.slice(),exterior:false});
 const st     =up.rooms.find((r     )=>r.stair);
 if(st)for(let pass=0;pass<up.rooms.length;pass++){
  const seen=new Uint8Array(up.rooms.length),q=[st.id];seen[st.id]=1;
  while(q.length){const r=q.pop();for(const d of up.doors){const o=d.rooms[0]===r?d.rooms[1]:d.rooms[1]===r?d.rooms[0]:-1;if(o>=0&&!seen[o]){seen[o]=1;q.push(o);}}}
  const cut     =up.rooms.find((r     )=>!seen[r.id]);if(!cut)break;
  let done=false;for(const o of up.rooms){if(!seen[o.id])continue;const run=sharedRun(cut,o);if(run&&run.hi-run.lo>=2.4&&putDoor(up,run,KIT.door.w,null,[o.id,cut.id])){done=true;break;}}
  if(!done)break;
 }
 windowsAuto(up,c,true);
 return up;
}
const sideOfWin=(o     ,w     )=>w.side||(w.axis==='h'?(w.c===o.y0?'n':'s'):(w.c===o.x0?'w':'e'));
/* A storey as data (DESIGN 4.2): its rooms, its windows by side and distance from the side's corner, its stair. */
function storeyRecord(pl     ,s     ,z0     ,h     ,sill     ,head     ,real     ){
 const o=pl.outer;
 return{storey:s,z0:Math.round(z0*100)/100,h:Math.round(h*100)/100,real,
  rooms:pl.rooms.map((r     )=>({id:r.id,x0:r.x0,y0:r.y0,x1:r.x1,y1:r.y1,kind:r.kind,use:r.use,label:r.label})),
  windows:pl.windows.map((w     )=>{const side=sideOfWin(o,w);return{side,at:Math.round((w.at-(side==='n'||side==='s'?o.x0:o.y0))*100)/100,w:w.w,sill:Math.round(sill*100)/100,head:Math.round(head*100)/100,room:w.room};}),
  stair:(pl.rooms.find((r     )=>r.stair)||{id:null}).id};
}

/* Beds on an upper storey nobody can stand on yet: places only, no objects (KIT.bedArea of floor each, head to the long
   walls), so that the sleepers a town puts upstairs have somewhere to be. */
function bedSpots(r     ,c     ){
 const kind=c.use==='billet'&&(r.use==='classroom'||r.use==='billet')?'bunk':BEDS[r.use]||(r.use==='living'&&c.use==='home'&&c.kind==='flats'?'bed':null);
 if(!kind)return[];
 const home=c.use!=='billet'&&r.use!=='rest'&&r.use!=='billet';
 const W=r.x1-r.x0,D=r.y1-r.y0,n=Math.min(home?(r.use==='living'?KIT.homeBeds+1:KIT.homeBeds):99,Math.max(1,Math.floor((W-.5)*(D-.5)/KIT.bedArea))),along=W>=D,L=along?W:D,per=Math.max(1,Math.floor((L-1.2)/1.3));
 const out=[],tiers=BED[kind][6];
 for(let k=0;k<n&&Math.floor(k/2)<per;k++){
  const side=k%2,t=(along?r.x0:r.y0)+1.25+Math.floor(k/2)*1.3,off=1.35;
  const x=along?t:(side?r.x1-off:r.x0+off),y=along?(side?r.y1-off:r.y0+off):t;
  for(let tier=0;tier<tiers;tier++)out.push({x:r3(x),y:r3(y),a:along?Math.round(Math.PI/2*1000)/1000:0,room:r.id,tier});
 }
 return out;
}

/* ---- furniture -------------------------------------------------------------------------------------------------- */

/* A room's floor as a small grid of its own (district-gen.js furnish): the cells in front of every door kept, and every
   free cell left reachable from every other after each piece goes in, so nothing cuts a room in two or shuts a door. */
function roomFloor(pl     ,r     ,c     ){
 const gx0=r.x0+1,gy0=r.y0+1,gw=r.x1-r.x0-1,gh=r.y1-r.y0-1;
 if(gw<1||gh<1)return null;
 const taken=new Uint8Array(gw*gh),cellOf=(x     ,y     )=>(x>=gx0&&y>=gy0&&x<gx0+gw&&y<gy0+gh)?(y-gy0)*gw+(x-gx0):-1;
 for(const d of pl.doors){const x=d.axis==='v'?d.c:d.at,y=d.axis==='v'?d.at:d.c;
  for(let k=-2;k<=2;k++){const i=d.axis==='v'?cellOf(x+k,y):cellOf(x,y+k);if(i>=0)taken[i]=2;}
  if(d.w>2)for(let k=-2;k<=2;k++)for(const q of [-1,1]){const i=d.axis==='v'?cellOf(x+k,y+q):cellOf(x+q,y+k);if(i>=0)taken[i]=2;}}
 const o=pl.outer,inT=GEN.interiorT/2+.05,exT=c.t/2+.05;
 const inset={n:r.y0===o.y0?exT:inT,s:r.y1===o.y1?exT:inT,w:r.x0===o.x0?exT:inT,e:r.x1===o.x1?exT:inT};
 const connected=()=>{let start=-1,free=0;for(let i=0;i<taken.length;i++)if(taken[i]!==1){free++;if(start<0)start=i;}
  if(start<0)return false;const seen=new Uint8Array(taken.length),st=[start];seen[start]=1;let got=1;
  while(st.length){const i     =st.pop(),x=i%gw,y=(i/gw)|0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=gw||ny>=gh)continue;const j=ny*gw+nx;if(seen[j]||taken[j]===1)continue;seen[j]=1;got++;st.push(j);}}
  return got===free;};
 /* A box down if it is inside the room, off every door and leaves the floor whole: true if it went in. */
 const tryBox=(cx     ,cy     ,w     ,d     )=>{
  const bx0=cx-w/2,bx1=cx+w/2,by0=cy-d/2,by1=cy+d/2;
  if(bx0<r.x0+inset.w-1e-9||bx1>r.x1-inset.e+1e-9||by0<r.y0+inset.n-1e-9||by1>r.y1-inset.s+1e-9)return false;
  if(pl.doors.some((dr     )=>{const px=dr.axis==='v'?dr.c:dr.at,py=dr.axis==='v'?dr.at:dr.c,along=dr.w/2+.45,across=1.4,ax=dr.axis==='v'?across:along,ay=dr.axis==='v'?along:across;
   return bx1>px-ax&&bx0<px+ax&&by1>py-ay&&by0<py+ay;}))return false;
  const cells=[];
  for(let y=Math.ceil(by0-.29);y<=Math.floor(by1+.29);y++)for(let x=Math.ceil(bx0-.29);x<=Math.floor(bx1+.29);x++){const i=cellOf(x,y);if(i<0)continue;if(taken[i]===2)return false;cells.push(i);}
  const before=cells.map(i=>taken[i]);for(const i of cells)taken[i]=1;
  if(!connected()){cells.forEach((i,j)=>taken[i]=before[j]);return false;}
  return true;};
 return{tryBox,inset};
}
/* One piece into room r by how it stands: [cx, cy, w, d, a] or null. a: the heading of its length (a bed's). */
function placeOne(F     ,r     ,fw     ,fd     ,how     ,rnd     ){
 for(let tries=0;tries<16;tries++){
  let cx,cy,w,d,a=0;
  if(how==='middle'||how==='any'&&rnd()<.5){
   const rot=rnd()<.5;w=rot?fd:fw;d=rot?fw:fd;a=rot?Math.PI/2:0;
   cx=r.x0+F.inset.w+w/2+rnd()*Math.max(0,r.x1-r.x0-F.inset.w-F.inset.e-w);
   cy=r.y0+F.inset.n+d/2+rnd()*Math.max(0,r.y1-r.y0-F.inset.n-F.inset.s-d);
  }else{
   const side=Math.floor(rnd()*4),along=side<2,end=how==='corner'?(rnd()<.5?0:1):-1;
   w=along?fw:fd;d=along?fd:fw;a=how==='bed'?(along?Math.PI/2:0):(along?0:Math.PI/2);
   const lo=along?r.x0+F.inset.w+w/2:r.y0+F.inset.n+d/2,hi=along?r.x1-F.inset.e-w/2:r.y1-F.inset.s-d/2;
   if(hi<lo)continue;
   const t=end<0?lo+rnd()*(hi-lo):end?hi:lo;
   if(side===0){cx=t;cy=r.y0+F.inset.n+d/2;}else if(side===1){cx=t;cy=r.y1-F.inset.s-d/2;}
   else if(side===2){cy=t;cx=r.x0+F.inset.w+w/2;}else{cy=t;cx=r.x1-F.inset.e-w/2;}
  }
  cx=Math.round(cx*100)/100;cy=Math.round(cy*100)/100;
  if(F.tryBox(cx,cy,w,d))return[cx,cy,w,d,a];
 }
 return null;
}
/* Furnish the plan's rooms (in the generator's furnish's place, called from raiseBuilding with its own obj, so that the
   furniture is the building's): each room by its use, the beds recorded, a market's stalls in rows. */
function furnishKit(sim     ,b     ,pl     ,rnd     ,obj     ,c     ){
 b.beds=[];
 const hasBedroom=pl.rooms.some((r     )=>r.use==='bedroom');
 for(const r of pl.rooms){
  const F=roomFloor(pl,r,c);if(!F)continue;
  const area=(r.x1-r.x0-.5)*(r.y1-r.y0-.5);
  if(r.use==='market'){stallRows(r,F,obj);continue;}
  /* beds first: they are what the room is for (a log house without a bedroom sleeps in its living room, a flat's living
     room has its sofa bed, a school made a billet sleeps in its classrooms) */
  const asBillet=c.use==='billet'&&r.use==='classroom';
  const bk=asBillet?'bunk':BEDS[r.use]||(r.use==='living'&&c.use==='home'&&(!hasBedroom||c.kind==='flats')?'bed':null);
  const bed=bk&&BED[bk];
  if(bed){
   const home=c.use!=='billet'&&r.use!=='rest'&&r.use!=='billet';
   const n=Math.min(home?(r.use==='living'?KIT.homeBeds+1:KIT.homeBeds):99,Math.max(1,Math.floor(area/KIT.bedArea)));
   for(let k=0;k<n;k++){const p=placeOne(F,r,bed[1],bed[2],'bed',rnd);if(!p)break;
    const o=obj(p[0],p[1],p[2],p[3],bed[3],bed[4],bed[5]);o.furniture=bed[0];o.room=r.id;
    for(let t=0;t<bed[6];t++)b.beds.push({x:p[0],y:p[1],a:Math.round(p[4]*1000)/1000,room:r.id,tier:t,obj:o.id});}
  }
  if(asBillet)continue;
  const list=(c.kind==='izba'&&r.use==='living'?FURN.izbaLiving:FURN[r.use])||[];
  for(const it of list){
   const n=typeof it[7]==='function'?it[7](area):it[7]||1;
   for(let k=0;k<n;k++){const p=placeOne(F,r,it[1],it[2],it[6],rnd);if(!p)break;
    const o=obj(p[0],p[1],p[2],p[3],it[3],it[4],it[5]);o.furniture=it[0];o.room=r.id;if(it[0]==='rack'&&r.use==='arms')c.racks.push(o.id);}
  }
 }
}
/* A covered market's stalls: counters eight metres long in rows down the hall, aisles of four metres between the rows
   and a way across every eleven (one object a counter: a market's hundreds of stalls would be thousands of pieces). */
function stallRows(r     ,F     ,obj     ){
 const alongX=r.x1-r.x0>=r.y1-r.y0,len=alongX?r.x1-r.x0:r.y1-r.y0,wid=alongX?r.y1-r.y0:r.x1-r.x0;
 for(let off=3.5;off<=wid-3;off+=5)for(let s=2.5;s+8<=len-2;s+=11){
  const cx=alongX?r.x0+s+4:r.x0+off,cy=alongX?r.y0+off:r.y0+s+4,w=alongX?8:1,d=alongX?1:8;
  if(F.tryBox(cx,cy,w,d)){const o=obj(cx,cy,w,d,1,'wood',70);o.furniture='stall';o.room=r.id;}
 }
}

/* ---- the look --------------------------------------------------------------------------------------------------- */

/* The kinds' palettes (DESIGN 4.7; EST from the river towns as they stand): the finishes a kind is built in, its colours
   for a painted or rendered finish (a brick finish takes a brick's colour), trim, accent, the windows, the ground storey,
   the roof's covering and colour, how worn. One of each is chosen by the building's seed. */
const BRICK=['#8c4a36','#93503b','#8f4636','#9a5640','#7e3e30'];
const LOOK     ={
 izba:{finish:['log','log','boards'],colour:['#7d9b74','#6f8fa8','#c39a4c','#8a8274','#9c6b4e'],trim:['#efece4'],accent:['#5d7f9a','#6a8f5a','#efece4'],
  windows:'punched',shutters:.7,ground:'rustic',roof:[['sheet','#8d9493'],['sheet','#4e6b4f'],['sheet','#7b4332'],['shingle','#6a5f52']],wear:.55,clutter:'house'},
 house:{finish:['render','render','brick'],colour:['#d9cfb4','#c9b79a','#e0d6c0'],trim:['#f0ece2'],accent:['#6b4a3a'],
  windows:'punched',ground:'plinth',roof:[['tile','#9a4b33'],['sheet','#8d9493'],['sheet','#4e6b4f']],wear:.4,clutter:'house'},
 merchant:{finish:['brick','render','render','render'],colour:['#c9a259','#e3d38c','#a9cbb4','#d8a9a0'],trim:['#efeae0'],accent:['#6b4a3a','#3f5f4a'],
  windows:'arched',ground:'plinth',roof:[['sheet','#4f6f52'],['sheet','#7a3f30'],['sheet','#8e9396']],wear:.35,clutter:'house'},
 warehouse:{finish:['brick'],colour:BRICK,trim:['#b9705a'],accent:['#5a5a52'],
  windows:'arched',ground:'loading',roof:[['sheet','#7d8486'],['sheet','#6e5a4c']],wear:.6,clutter:'industrial'},
 office:{finish:['render','render','brick'],colour:['#e3d6a8','#cfc8b8','#d9c3a0'],trim:['#f2eee6'],accent:['#5a6a5a'],
  windows:'punched',ground:'plinth',roof:[['sheet','#4e6b4f'],['sheet','#8d9493']],wear:.35,clutter:'office'},
 church:{finish:['render'],colour:['#f1efe8','#ece6d6'],trim:['#d9d2c1'],accent:['#c9a64b','#4f8a6a'],
  windows:'arched',ground:'plinth',roof:[['sheet','#49735a'],['sheet','#5f8a76']],wear:.25,clutter:'church'},
 market:{finish:['render','brick'],colour:['#e0c98f','#d9cdb2'],trim:['#f2eee6'],accent:['#7a3f30'],
  windows:'arched',ground:'shops',roof:[['sheet','#8d9493'],['sheet','#6e7a70']],wear:.4,clutter:'market'},
 barracks:{finish:['brick','render'],colour:['#cdbf9a','#c8c0a8'],trim:['#e8e2d4'],accent:['#4e5a46'],
  windows:'punched',ground:'plinth',roof:[['sheet','#7d8486'],['sheet','#4e6b4f']],wear:.45,clutter:'office'},
 flats:{finish:['panel'],colour:['#ddd2b4','#cfcabd','#d7d0c4','#d9cdb0'],trim:['#b8b2a4'],accent:['#8a8478'],
  windows:'pair',balconies:'cantilever',ground:'plinth',roof:[['membrane','#4a4a48']],wear:.4,clutter:'flats'},
 shed:{finish:['boards'],colour:['#7e766a','#8a7d68','#6e665c'],trim:['#6e665c'],accent:['#5a5248'],
  windows:'none',ground:'plain',roof:[['sheet','#8d9493'],['sheet','#6f6a5e']],wear:.7,clutter:'none'},
 garage:{finish:['brick','render'],colour:['#bdb6a6','#b0a898'],trim:['#8a8478'],accent:['#6a7470'],
  windows:'none',ground:'plain',roof:[['membrane','#4a4a48']],wear:.6,clutter:'none'},
 bath:{finish:['log'],colour:['#8a7358','#7a6a54'],trim:['#d8d0bc'],accent:['#5a4a3a'],
  windows:'slit',ground:'rustic',roof:[['sheet','#8d9493'],['shingle','#6a5f52']],wear:.6,clutter:'house'},
 canteen:{finish:['render'],colour:['#d9d0b8','#cfc6ae'],trim:['#f0ece2'],accent:['#6a5a4a'],
  windows:'ribbon',ground:'plinth',roof:[['membrane','#4a4a48']],wear:.4,clutter:'office'},
 school:{finish:['render','brick'],colour:['#e8dcb0','#d7cbb0'],trim:['#f2eee6'],accent:['#5a6a7a'],
  windows:'punched',ground:'plinth',roof:[['sheet','#4e6b4f'],['sheet','#7d8486']],wear:.35,clutter:'office'},
 elevator:{finish:['precast'],colour:['#c2bfb6','#b8b4aa'],trim:['#a8a49a'],accent:['#7a3f30'],
  windows:'slit',ground:'plain',roof:[['membrane','#55534e']],wear:.55,clutter:'industrial'},
 fort:{finish:['brick'],colour:BRICK,trim:['#a86a52'],accent:['#4e5a46'],
  windows:'slit',ground:'rustic',roof:[['gravel','#6f6a5a']],wear:.65,clutter:'none'},
 kiosk:{finish:['sheet'],colour:['#3f6f8f','#4f7f4f','#c9b04a'],trim:['#e8e4da'],accent:['#c94a3a'],
  windows:'ribbon',ground:'plain',roof:[['sheet','#8d9493']],wear:.4,clutter:'none'},
 guardhouse:{finish:['brick','boards'],colour:['#7a8a6a','#8a7d68'],trim:['#e8e2d4'],accent:['#4e5a46'],
  windows:'punched',ground:'plinth',roof:[['sheet','#7d8486']],wear:.45,clutter:'house'},
 belfry:{finish:['render'],colour:['#f1efe8'],trim:['#d9d2c1'],accent:['#c9a64b'],
  windows:'arched',ground:'plinth',roof:[['copper','#c9a64b'],['copper','#5f9b86']],wear:.25,clutter:'church'}
};
function lookOf(c     ){
 const L=LOOK[c.kind]||LOOK.house,u=(k     )=>h01(c.seed,'look',k);
 let finish=pick(L.finish,u('finish'));
 if(c.material==='wood'&&finish!=='log'&&finish!=='boards')finish='boards';
 else if(c.material==='concrete'&&(finish==='render'||finish==='brick')&&c.kind!=='office')finish=c.kind==='flats'?'panel':'precast';
 else if(c.material==='stone')finish='stone';
 if(c.material==='clad')finish='sheet';
 const [rm,rc]=pick(L.roof,u('roof'));
 const look     ={finish,colour:pick(finish==='brick'?BRICK:L.colour,u('colour')),trim:pick(L.trim,u('trim')),accent:pick(L.accent,u('accent')),
  windows:L.windows,ground:c.use==='shop'&&c.kind!=='kiosk'?'shops':L.ground,glass:'whole',
  wear:Math.round(clamp(L.wear+(u('wear')-.5)*.3,0,1)*100)/100,seed:c.seed>>>0};
 if(L.shutters)look.shutters=L.shutters;
 if(L.balconies)look.balconies=L.balconies;
 look.roof={kind:c.roofKind,material:rm,colour:rc,clutter:L.clutter};
 return look;
}

/* ---- the building ----------------------------------------------------------------------------------------------- */

const own=(sim     ,k     )=>Object.prototype.hasOwnProperty.call(sim,k);
/* hp for a big piece the kit adds, by its size (KIT above). */
const wallHp=(mat     ,area     ,base     )=>Math.round((base||KIT.wallHp[mat]||300)*Math.max(1,area/KIT.panelArea));
const slabHp=(mat     ,area     )=>Math.round((KIT.slabHp[mat]||400)*Math.max(1,area/KIT.slabArea));

/* K.raise(sim, spec) -> the building record (DESIGN 4). */
function raise(sim     ,spec     ){
 if(!spec||!(spec.x1>spec.x0)||!(spec.y1>spec.y0))throw new Error('buildKit.raise: a footprint {x0,y0,x1,y1} is wanted');
 const kind=KINDS[spec.kind]?spec.kind:'house',def=KINDS[kind];
 const o={x0:Math.round(spec.x0),y0:Math.round(spec.y0),x1:Math.round(spec.x1),y1:Math.round(spec.y1)};
 const W=o.x1-o.x0,D=o.y1-o.y0;
 const seed=spec.seed!=null?(spec.seed>>>0):hashOf(o.x0,o.y0,o.x1,o.y1,kind);
 const material=spec.material||def.material,mat=material==='clad'?'steel':material;
 const mode=spec.upper==='raise'?'raise':'shell';
 const t=spec.t||def.t||GEN.exteriorT;
 const winDef=[def.win[0],def.win[1]!=null?def.win[1]:GEN.sill,def.win[2]!=null?def.win[2]:GEN.head];
 const c     ={spec,kind,def,seed,rnd:stream(seed^0x6b17),material,mat,mode,t,warn:[],front:spec.front||'s',use:spec.use||def.use,
  win:spec.win?[spec.win.w!=null?spec.win.w:winDef[0],spec.win.sill!=null?spec.win.sill:winDef[1],spec.win.head!=null?spec.win.head:winDef[2]]:winDef,
  bay:spec.look&&spec.look.bay||def.bay,phase:0,roofKind:(spec.roof&&spec.roof.kind)||def.roof,N:1,yardEnd:null,gateEnd:spec.gateEnd||null,racks:[],SH:undefined};
 c.phase=spec.look&&spec.look.phase!=null?spec.look.phase:def.phase!=null?def.phase:c.bay/2;
 /* Storeys: as asked, or for a tower its height over the storeys. */
 const storeyH=spec.storeyH||def.storeyH||KIT.storeyH;
 c.N=Math.max(1,Math.round(spec.storeys||(spec.height?1+Math.max(0,Math.round((spec.height-3.15)/storeyH)):def.storeys)));
 /* The side an izba's entry opens to: its yard's. */
 if(spec.yard){const Y=spec.yard,f     =frame(o,c.front),dx=(Y.x0+Y.x1)/2-(o.x0+o.x1)/2,dy=(Y.y0+Y.y1)/2-(o.y0+o.y1)/2;
  const ws=Math.abs(dx)*D>Math.abs(dy)*W?(dx>0?'e':'w'):(dy>0?'s':'n');
  for(const k of ['end0','end1','back','front'])if(f.side[k]===ws)c.yardEnd=k;}
 if(mode==='raise'){c.SH=spec.storeyH||def.SH||KIT.storeyH;c.win[2]=Math.min(c.win[2],c.SH -.35);}
 /* 1. the ground storey's plan; the upper storeys' from it */
 const pl=groundPlan(o,c);
 armsRoomOf(pl,spec.armsRoom);
 const stair=stairOf(pl,c.N);
 const ups=[];for(let s=1;s<c.N;s++)ups.push(upperPlan(pl,c));
 /* 2. raised by the generator's mason: its walls, sills, heads and lintels, and its slabs under every upper room but
    the stair when the upper storeys are raised for real. The outer walls' thickness and the window's sill and head are
    the kind's, and the furniture the kit's (furnishKit, in the generator's furnish's place), for the length of the call. */
 const rs={x0:o.x0,y0:o.y0,x1:o.x1,y1:o.y1,kind:def.gen,rnd:c.rnd,material:mat,ruin:false,front:c.front,
  interior:material==='wood'?'wood':undefined,upper:mode==='raise'&&ups.length?ups:null,storeyH:c.SH,clad:material==='clad'};
 const was={t:GEN.exteriorT,sill:GEN.sill,head:GEN.head},hadF=own(sim,'furnish'),oldF=sim.furnish;
 let b;
 GEN.exteriorT=t;GEN.sill=c.win[1];GEN.head=c.win[2];
 sim.furnish=function(b2     ,pl2     ,rnd2     ,obj     ){b2.beds=[];if(spec.furnish!==false)furnishKit(sim,b2,pl2,rnd2,obj,c);};
 try{b=sim.raiseBuilding(rs,pl);}
 finally{GEN.exteriorT=was.t;GEN.sill=was.sill;GEN.head=was.head;if(hadF)sim.furnish=oldF;else delete sim.furnish;}
 /* 3. the record: the kind is the kit's; the generator's own stays as planKind */
 b.kind=kind;b.planKind=def.gen;b.label=spec.label||LABEL[kind]||kind;b.use=c.use;b.front=c.front;b.storeys=c.N;
 pl.rooms.forEach((r     ,i     )=>{const q=b.rooms[i];if(!q)return;q.use=r.use;q.label=r.label;if(r.stair)q.stair=true;});
 pl.doors.forEach((d     ,i     )=>{const q=b.doors[i];if(!q)return;if(d.side)q.side=d.side;if(d.label)q.label=d.label;});
 for(const w of b.windows){w.sill=c.win[1];w.head=c.win[2];}
 const made=b.objects.map((id     )=>sim.objects[id]);
 /* a piece of the outer wall: its centre on the outer line (a partition meets that line end on, its centre inside) */
 const onLine=(p     )=>Math.abs(p.y-o.y0)<.01||Math.abs(p.y-o.y1)<.01||Math.abs(p.x-o.x0)<.01||Math.abs(p.x-o.x1)<.01;
 if(spec.hp>0)for(const p of made)if(!p.furniture&&!p.slab&&onLine(p)){p.hp=p.maxHp=spec.hp;}
 /* 4. what the mason built, read back: the ground storey's wall top, and the sill and head of a window */
 const onOuter=(p     )=>!p.furniture&&onLine(p);
 let groundH=0;for(const p of made)if(onOuter(p)&&(p.z||0)<2.5)groundH=Math.max(groundH,(p.z||0)+p.h);
 if(!(groundH>0))groundH=mode==='raise'?c.SH:GEN.wallH[0];
 groundH=r3(groundH);
 let sill=c.win[1],head=c.win[2];
 const w0=b.windows[0];
 if(w0)for(const p of made){
  if(p.furniture||(w0.axis==='h'?Math.abs(p.y-w0.y)>.01||Math.abs(p.x-w0.x)>p.w/2:Math.abs(p.x-w0.x)>.01||Math.abs(p.y-w0.y)>p.d/2))continue;
  if(!(p.z>0)&&p.h<1.9)sill=p.h;else if(p.z>0&&p.z<groundH)head=p.z;
 }
 /* 5. the storeys over it, the slabs and the roof */
 const roof=Object.assign({kind:c.roofKind},spec.roof||null);
 const flat=roof.kind==='flat';
 const par=flat?(roof.parapet!=null?roof.parapet:(KIT.parapet[kind]!=null?KIT.parapet[kind]:.3)):0;
 const sH=mode==='raise'?c.SH:storeyH;
 const wallTop=r3(mode==='raise'?c.SH *c.N:c.N>1&&spec.height?Math.max(groundH+1,spec.height):groundH+(c.N-1)*sH);
 const sHeff=c.N>1?(wallTop-groundH)/(c.N-1):sH;
 const extra       =[];
 const piece=(x     ,y     ,w     ,d     ,h     ,material     ,hp     ,z     ,tag     )=>{const p=sim.object(x,y,w,d,h,material,hp,z);p.building=b.id;if(tag)Object.assign(p,tag);extra.push(p);return p;};
 const cx=(o.x0+o.x1)/2,cy=(o.y0+o.y1)/2,slabT=mat==='wood'?KIT.slab.wood:KIT.slab.concrete,slabM=mat==='wood'?'wood':'concrete';
 const slabAt=(z     ,tag     )=>piece(cx,cy,W-t,D-t,slabT,slabM,slabHp(slabM,(W-t)*(D-t)),r3(z-slabT),Object.assign({slab:true},tag));
 const ring     =(z     ,h     ,tag     )=>{
  const hpN=wallHp(mat,(W+t)*h,spec.hp),hpE=wallHp(mat,(D-t)*h,spec.hp);
  piece(cx,o.y0,W+t,t,h,mat,hpN,z,Object.assign({side:'n'},tag));piece(cx,o.y1,W+t,t,h,mat,hpN,z,Object.assign({side:'s'},tag));
  piece(o.x0,cy,t,D-t,h,mat,hpE,z,Object.assign({side:'w'},tag));piece(o.x1,cy,t,D-t,h,mat,hpE,z,Object.assign({side:'e'},tag));
  if(material==='clad')for(const p of extra.slice(-4))p.clad=true;
 };
 if(mode==='shell'&&c.N>1){
  slabAt(groundH,{storey:1});                              // the ground storey's ceiling
  ring(groundH,r3(wallTop+par-groundH),{shell:true});      // one piece a side up to the eaves (and the parapet)
 }
 const ridge=roof.ridge||(W>=D?'x':'y'),span=ridge==='x'?D:W;
 /* a wide shed is pitched low: over twenty metres of span no more than KIT.widePitch (EST: trussed sheds 10-15 deg) */
 const pitch=roof.pitch!=null?roof.pitch:Math.min(KIT.pitch[roof.material]!=null?KIT.pitch[roof.material]:KIT.pitch.sheet,span>20?KIT.widePitch:90);
 let rise=0;
 /* a parapet under 0.3 m is the roof slab's edge and its coping, drawn: four more pieces are not worth a kerb */
 if(flat){slabAt(wallTop,{roofSlab:true});if(par>=.3&&!(mode==='shell'&&c.N>1))ring(wallTop,par,{parapet:true});rise=par;}
 else if(roof.kind!=='none'){
  slabAt(wallTop,{attic:true});
  const tan=DM.sin(pitch*Math.PI/180)/DM.cos(pitch*Math.PI/180);
  rise=roof.kind==='shed'?span*tan:roof.kind==='barrel'?span*.3:roof.kind==='dome'?span*.5:roof.kind==='onion'?span*.9:span/2*tan;
 }
 b.top=Math.round((wallTop+rise)*100)/100;
 /* a warehouse's loading platform along its front, stepped down where the men's doors are */
 if(spec.platform){const pf=spec.platform===true?{}:spec.platform,s=pf.side||c.front,dep=pf.depth||2,h=pf.h||1.1;
  const along=s==='n'||s==='s',px=s==='w'?o.x0-t/2-dep/2:s==='e'?o.x1+t/2+dep/2:cx,py=s==='n'?o.y0-t/2-dep/2:s==='s'?o.y1+t/2+dep/2:cy;
  const gaps=b.doors.filter((d     )=>d.exterior&&d.side===s&&d.w<2).map((d     )=>along?{x:d.x,y:py,w:d.w+1.2}:{x:px,y:d.y,w:d.w+1.2});
  const pts=along?[[o.x0-t/2,py],[o.x1+t/2,py]]:[[px,o.y0-t/2],[px,o.y1+t/2]];
  for(const p of runLine(pts,gaps,dep,KIT.wallRun,(x     ,y     ,w     ,d     )=>{const q=sim.object(x,y,w,d,h,'concrete',600);q.fixture='platform';q.building=b.id;return q;}))extra.push(p);
  b.platform={side:s,h,depth:dep};
 }
 /* 6. the storeys as data: the ground one real, the upper ones real only when raised */
 b.storeyPlan=[storeyRecord(pl,0,0,groundH,sill,head,true)];
 ups.forEach((up,i)=>{const rec     =storeyRecord(up,i+1,groundH+i*sHeff,sHeff,sill,Math.min(head,sHeff-.3),mode==='raise');
  rec.beds=[];for(const r of up.rooms)rec.beds.push(...bedSpots(r,c));b.storeyPlan.push(rec);});
 if(stair)b.stair=stair.id;
 /* 7. leaves in the outer doors, and the arms room's own: locked, a steel door with a deadbolt */
 b.leaves=hangLeaves(sim,b,c);
 const ar     =pl.rooms.find((r     )=>r.use==='arms');
 if(ar){
  const di=b.doors.findIndex((d     )=>d.rooms.includes(ar.id));
  b.armsRoom={room:ar.id,door:di,x:(ar.x0+ar.x1)/2,y:(ar.y0+ar.y1)/2,racks:c.racks.slice(),leaf:null};
  const d=b.doors[di];
  if(d&&sim.hangLeaf){const rec=sim.hangLeaf(b,d,{locked:true,solid:true,deadbolt:true});if(rec){b.leaves.push(rec.id);b.armsRoom.leaf=rec.id;rec.obj.material='steel';rec.obj.clad=true;rec.obj.shape='steel door';}}
 }
 for(const id of b.leaves){const rec=sim.leaves[id];if(rec&&!extra.includes(rec.obj))extra.push(rec.obj);}
 b.objects=b.objects.concat(extra.map(p=>p.id));
 /* 8. the look (drawing only): the kind's palette, the storeys as built, the roof, the anchor */
 const look     =lookOf(c);
 Object.assign(look,{storeys:c.N,groundH,storeyH:r3(sHeff),paintFrom:mode==='raise'?c.N:1,bay:c.bay,phase:c.phase,
  win:{w:c.win[0]>0?c.win[0]:1.2,h:Math.round((head-sill)*100)/100,sill:Math.round(sill*100)/100}});
 if(!(c.win[0]>0))look.windows='none';
 Object.assign(look.roof,{pitch:flat?0:pitch,parapet:par,ridge});
 for(const k in roof)if(roof[k]!=null)look.roof[k]=roof[k];
 if(spec.look)for(const k in spec.look){if(k==='roof')Object.assign(look.roof,spec.look.roof);else look[k]=spec.look[k];}
 look.anchor=anchorOf(sim,b);
 b.look=look;
 b.kit={kind,mode,storeys:c.N,seed,material,groundH,wallTop};
 if(c.bigHall)b.bigHall=true;
 if(c.warn.length)b.kit.warnings=c.warn;
 /* 9. the yard */
 if(spec.yard)yard(sim,b,spec.yard,c);
 return b;
}
/* The roof hangs on the building's lowest-id piece taller than two metres standing on the ground (a full-height pier:
   never a sill, never a lintel), DESIGN 3.1. */
function anchorOf(sim     ,b     ){
 let best=null;
 for(const id of b.objects){const p=sim.objects[id];if(!p||p.building!==b.id||p.furniture||p.leaf||(p.z||0)!==0||!(p.h>2))continue;if(best==null||p.id<best)best=p.id;}
 return best;
}
function hangLeaves(sim     ,b     ,c     ){
 const out       =[];if(!sim.hangLeaf||c.spec.leaves===false)return out;
 const L=Object.assign({},KIT.leaves[c.use]||KIT.leaves.home,c.spec.leaves||null);
 b.doors.forEach((d     ,i     )=>{
  if(!d.exterior||h01(c.seed,i,'share')>=L.share)return;
  const garage=b.rooms[d.rooms[0]]&&b.rooms[d.rooms[0]].use==='garage';
  const rec=sim.hangLeaf(b,d,{locked:h01(c.seed,i,'lock')<L.locked,solid:h01(c.seed,i,'solid')<L.solid,deadbolt:h01(c.seed,i,'bolt')<L.deadbolt,
   barricade:L.barricade>0&&h01(c.seed,i,'bar')<L.barricade?1:0});
  if(!rec)return;
  out.push(rec.id);
  /* an up-and-over garage door is sheet steel on a frame, not boards */
  if(garage){rec.obj.material='steel';rec.obj.clad=true;rec.obj.shape='garage';}
 });
 return out;
}

/* ---- yards ------------------------------------------------------------------------------------------------------ */

/* A yard round (or beside) building b: its fence on the yard's four sides less where the building stands on them, where a
   door opens and where the gate is; in it the kennel, the shed, the bath house, the well and the woodpile where there is
   room: the gate on the street beside the house, the dog by the gate, the well near the house, the shed in a back
   corner, the bath house as far from the house as the yard allows (it is the one with a fire in it). */
function yard(sim     ,b     ,Y     ,c     ){
 const y     ={x0:Math.round(Y.x0),y0:Math.round(Y.y0),x1:Math.round(Y.x1),y1:Math.round(Y.y1),fence:Y.fence||'boards',gates:[],kennel:null,shed:null,banya:null,well:null,woodpile:null,objects:[]};
 const seed=hashOf(c?c.seed:b.id,'yard');
 const hx0=b.x-b.w/2,hx1=b.x+b.w/2,hy0=b.y-b.d/2,hy1=b.y+b.d/2;
 const gs=Y.gate&&Y.gate.side||(c&&c.front)||'s',gw=Y.gate&&Y.gate.w||3;
 const lines     ={n:[[y.x0,y.y0],[y.x1,y.y0]],s:[[y.x0,y.y1],[y.x1,y.y1]],w:[[y.x0,y.y0],[y.x0,y.y1]],e:[[y.x1,y.y0],[y.x1,y.y1]]};
 const gaps=[];
 /* where the house stands on (or across) a side, no fence */
 for(const s of ['n','s','w','e']){const [a,z]=lines[s],horiz=a[1]===z[1],c0=horiz?a[1]:a[0];
  if(horiz?c0>hy0-1.01&&c0<hy1+1.01:c0>hx0-1.01&&c0<hx1+1.01){const lo=horiz?hx0-.4:hy0-.4,hi=horiz?hx1+.4:hy1+.4;gaps.push(horiz?{x:(lo+hi)/2,y:c0,w:hi-lo}:{x:c0,y:(lo+hi)/2,w:hi-lo});}}
 /* the gate: on its side at `at` from the side's corner, or beside the house where there is the more room */
 {const ns=gs==='n'||gs==='s',L=ns?y.x1-y.x0:y.y1-y.y0,corner=ns?y.x0:y.y0;
  let at=Y.gate&&Y.gate.at!=null?corner+Y.gate.at:null;
  if(at==null){const hlo=ns?hx0:hy0,hhi=ns?hx1:hy1;
   at=corner+L-hhi>=hlo-corner?Math.min(corner+L-gw/2-.6,hhi+gw/2+.8):Math.max(corner+gw/2+.6,hlo-gw/2-.8);}
  at=clamp(at,corner+gw/2+.3,corner+L-gw/2-.3);
  const g=gs==='n'?{x:at,y:y.y0}:gs==='s'?{x:at,y:y.y1}:gs==='w'?{x:y.x0,y:at}:{x:y.x1,y:at};
  y.gates.push({x:g.x,y:g.y,w:gw,side:gs});gaps.push({x:g.x,y:g.y,w:gw});}
 /* nothing across the ground just in front of a door */
 for(const d of b.doors){if(!d.exterior)continue;
  const nx=d.axis==='v'?(d.x<b.x?-1:1):0,ny=d.axis==='h'?(d.y<b.y?-1:1):0;
  for(const s of ['n','s','w','e']){const [a,z]=lines[s],horiz=a[1]===z[1],c0=horiz?a[1]:a[0];
   if(horiz!==(d.axis==='h'))continue;
   const dd=horiz?(c0-d.y)*ny:(c0-d.x)*nx;
   if(dd>0&&dd<2.7)gaps.push(horiz?{x:d.x,y:c0,w:d.w+1.4}:{x:c0,y:d.y,w:d.w+1.4});}}
 if(y.fence!=='none')for(const s of ['n','s','w','e']){const [a,z]=lines[s];
  for(const p of fence(sim,[a,z],y.fence,Y.h,{gaps})){p.yard=true;p.yardOf=b.id;y.objects.push(p.id);}}
 /* a gate with its leaf hung (Y.gate.leaf): shut, it is a board leaf the height of the fence in the gap; whoever opens it
    puts it out of the way (hp 0 and the grid told, as breach.js openLeaf does); a vehicle drives through it. Without
    it the gate stands open, a gap. */
 if(Y.gate&&Y.gate.leaf&&y.fence!=='none'){const g     =y.gates[0],F=KIT.fence[y.fence]||KIT.fence.boards,ns=g.side==='n'||g.side==='s';
  const p=sim.object(g.x,g.y,ns?g.w-.1:Math.max(.08,F.t),ns?Math.max(.08,F.t):g.w-.1,Y.h||Math.min(2,F.h),'wood',60);
  p.fixture='gate';p.shape=y.fence;p.crush=3;p.yard=true;p.yardOf=b.id;g.leaf=p.id;y.objects.push(p.id);}
 /* the yard's floor, metre by metre: free of the house and its doors, the gate, and the fence */
 const fx0=y.x0,fy0=y.y0,fw=Math.max(0,y.x1-y.x0),fh=Math.max(0,y.y1-y.y0),used=new Uint8Array(fw*fh);
 const block=(x0     ,y0     ,x1     ,y1     )=>{for(let j=Math.max(0,Math.floor(y0-fy0));j<Math.min(fh,Math.ceil(y1-fy0));j++)for(let i=Math.max(0,Math.floor(x0-fx0));i<Math.min(fw,Math.ceil(x1-fx0));i++)used[j*fw+i]=1;};
 block(hx0-1.5,hy0-1.5,hx1+1.5,hy1+1.5);
 for(const d of b.doors)if(d.exterior)block(d.x-3,d.y-3,d.x+3,d.y+3);
 for(const g of y.gates)block(g.x-g.w/2-3.5,g.y-3.5,g.x+g.w/2+3.5,g.y+3.5);
 const free=(x0     ,y0     ,x1     ,y1     )=>{if(x0<y.x0+1||y0<y.y0+1||x1>y.x1-1||y1>y.y1-1)return false;
  for(let j=Math.floor(y0-fy0);j<Math.ceil(y1-fy0);j++)for(let i=Math.floor(x0-fx0);i<Math.ceil(x1-fx0);i++)if(used[j*fw+i])return false;return true;};
 /* the best free box of w by d on whole metres by `score` (lower better), or null */
 const find=(w     ,d     ,score     )=>{let best=null,bs=Infinity;
  for(let yy=y.y0+1;yy+d<=y.y1-1;yy++)for(let xx=y.x0+1;xx+w<=y.x1-1;xx++){if(!free(xx,yy,xx+w,yy+d))continue;const s=score(xx+w/2,yy+d/2);if(s<bs){bs=s;best={x0:xx,y0:yy,x1:xx+w,y1:yy+d};}}
  return best;};
 const g0     =y.gates[0],dst=(ax     ,ay     ,bx     ,by     )=>Math.hypot(ax-bx,ay-by);
 const corner=(x     ,yy     )=>Math.min(x-y.x0,y.x1-x)+Math.min(yy-y.y0,y.y1-yy);
 const facing=(bx     )=>{const dx=b.x-(bx.x0+bx.x1)/2,dy=b.y-(bx.y0+bx.y1)/2;return Math.abs(dx)>Math.abs(dy)?(dx>0?'e':'w'):(dy>0?'s':'n');};
 const small=(kind     ,bx     ,salt     )=>raise(sim,{x0:bx.x0,y0:bx.y0,x1:bx.x1,y1:bx.y1,kind,front:facing(bx),seed:hashOf(seed,salt)});
 if(Y.banya){const bx=typeof Y.banya==='object'?Y.banya:find(4,6,(x     ,yy     )=>-dst(x,yy,b.x,b.y)-dst(x,yy,g0.x,g0.y)*.5+corner(x,yy)*.3)||find(6,4,(x     ,yy     )=>-dst(x,yy,b.x,b.y))||find(3,4,(x     ,yy     )=>-dst(x,yy,b.x,b.y));
  if(bx){y.banya=small('bath',bx,'banya').id;block(bx.x0-1,bx.y0-1,bx.x1+1,bx.y1+1);}}
 if(Y.shed){const bx=typeof Y.shed==='object'?Y.shed:find(3,4,(x     ,yy     )=>-dst(x,yy,g0.x,g0.y)+corner(x,yy))||find(4,3,(x     ,yy     )=>-dst(x,yy,g0.x,g0.y)+corner(x,yy))||find(3,3,(x     ,yy     )=>-dst(x,yy,g0.x,g0.y));
  if(bx){y.shed=small('shed',bx,'shed').id;block(bx.x0-1,bx.y0-1,bx.x1+1,bx.y1+1);}}
 if(Y.well){const bx=find(2,2,(x     ,yy     )=>Math.abs(dst(x,yy,b.x,b.y)-Math.max(b.w,b.d)/2-3));
  if(bx){const p=sim.object((bx.x0+bx.x1)/2,(bx.y0+bx.y1)/2,1.2,1.2,1,'wood',300);p.fixture='well';p.yard=true;p.yardOf=b.id;y.well={x:p.x,y:p.y};y.objects.push(p.id);block(bx.x0,bx.y0,bx.x1,bx.y1);}}
 if(Y.woodpile||Y.woodpile==null&&c&&(c.kind==='izba'||c.kind==='bath')){
  const bx=find(3,1,(x     ,yy     )=>Math.min(yy-y.y0,y.y1-yy)+dst(x,yy,b.x,b.y)*.2)||find(1,3,(x     ,yy     )=>Math.min(x-y.x0,y.x1-x)+dst(x,yy,b.x,b.y)*.2);
  if(bx){const wide=bx.x1-bx.x0>bx.y1-bx.y0,p=sim.object((bx.x0+bx.x1)/2,(bx.y0+bx.y1)/2,wide?2.6:.9,wide?.9:2.6,1.4,'wood',160);p.fixture='woodpile';p.yard=true;p.yardOf=b.id;y.woodpile={x:p.x,y:p.y};y.objects.push(p.id);block(bx.x0,bx.y0,bx.x1,bx.y1);}}
 if(Y.kennel){const bx=find(1,1,(x     ,yy     )=>Math.abs(dst(x,yy,g0.x,g0.y)-4));
  if(bx){const kx=(bx.x0+bx.x1)/2,ky=(bx.y0+bx.y1)/2,a=Math.round(DM.atan2(g0.y-ky,g0.x-kx)*1000)/1000;y.kennel={x:kx,y:ky,a};dress(sim,{k:'kennel',x:kx,y:ky,a});block(bx.x0,bx.y0,bx.x1,bx.y1);}}
 b.yard=y;
 return y;
}

/* ---- lines on the ground: fences and walls ----------------------------------------------------------------------- */

/* Pieces along a polyline of legs that run along x or y (a slanting leg is stepped in metre pieces, as coast-raise.js
   steps a slanting wall), each leg cut at its gaps ({x, y, w}, centred on the line) and into pieces no longer than
   `most`. put(x, y, w, d) makes one piece and returns it. */
function runLine(pts     ,gaps     ,t     ,most     ,put     ){
 const out=[];gaps=gaps||[];
 for(let i=0;i<pts.length-1;i++){
  const [ax,ay]=pts[i],[bx,by]=pts[i+1],dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy);if(len<.2)continue;
  if(Math.abs(dx)>.01&&Math.abs(dy)>.01){
   const n=Math.ceil(len),sx=Math.abs(dx)/n,sy=Math.abs(dy)/n;
   for(let k=0;k<n;k++){const x=ax+dx*(k+.5)/n,y=ay+dy*(k+.5)/n;if(gaps.some((g     )=>Math.hypot(g.x-x,g.y-y)<g.w/2))continue;out.push(put(x,y,Math.max(t,sx+t/2),Math.max(t,sy+t/2)));}
   continue;
  }
  const horiz=Math.abs(dy)<=.01,lo=horiz?Math.min(ax,bx):Math.min(ay,by),hi=horiz?Math.max(ax,bx):Math.max(ay,by),c=horiz?ay:ax;
  const cut=gaps.filter((g     )=>horiz?Math.abs(g.y-c)<.6&&g.x+g.w/2>lo&&g.x-g.w/2<hi:Math.abs(g.x-c)<.6&&g.y+g.w/2>lo&&g.y-g.w/2<hi)
   .map((g     )=>{const m=horiz?g.x:g.y;return[m-g.w/2,m+g.w/2];}).sort((p     ,q     )=>p[0]-q[0]);
  let cur=lo;const spans=[];
  for(const [g0,g1] of cut){if(g0>cur)spans.push([cur,Math.min(g0,hi)]);cur=Math.max(cur,g1);}
  if(hi>cur)spans.push([cur,hi]);
  for(const [s0,s1] of spans){const L=s1-s0;if(L<.3)continue;const n=Math.ceil(L/most-1e-9);
   for(let k=0;k<n;k++){const a=s0+L*k/n,b=s0+L*(k+1)/n,m=(a+b)/2;out.push(horiz?put(m,c,b-a,t):put(c,m,t,b-a));}}
 }
 return out;
}
/* K.fence(sim, pts, style, h, opts) -> the pieces: a fence along pts, of a style in KIT.fence. A chain-link fence is not a
   solid (the battle has no solid a man sees through): it is wire's slow going (K.wire) under its drawing, and no pieces.
   opts: {gaps:[{x,y,w}], hp, t}. */
function fence(sim     ,pts     ,style     ,h     ,opts     ){
 opts=opts||{};
 if(style==='chain'){wire(sim,pts,{style:'chain',h:h||2,gaps:opts.gaps,r:1});return[];}
 const F=KIT.fence[style]||KIT.fence.boards,H=h||F.h,t=opts.t||F.t;
 return runLine(pts,opts.gaps,t,F.wall?KIT.wallRun:KIT.fenceRun,(x     ,y     ,w     ,d     )=>{
  const p=sim.object(x,y,w,d,H,F.material,opts.hp||F.hp);
  p.fixture=F.wall?'wall':'fence';p.shape=style;if(F.clad)p.clad=true;if(F.crush)p.crush=F.crush;return p;});
}
/* K.wall(sim, pts, material, h, t, gates) -> the pieces: a masonry wall (the port's), in pieces a breach takes one of;
   gates [{x, y, w}] are gaps in it. */
function wallLine(sim     ,pts     ,material     ,h     ,t     ,gates     ){
 const m=material||'brick',hp=({brick:300,concrete:420,stone:400,wood:60}       )[m]||300;
 return runLine(pts,(gates||[]).map((g     )=>({x:g.x,y:g.y,w:g.w||4})),t||.38,KIT.wallRun,(x     ,y     ,w     ,d     )=>{const p=sim.object(x,y,w,d,h||2.4,m,hp);p.fixture='wall';return p;});
}

/* ---- the drawing-only list (DESIGN 3.7: never read by the battle) ------------------------------------------------- */
function dress(sim     ,rec     ){(sim.dressing||(sim.dressing=[])).push(rec);return rec;}

/* ---- things on the ground ------------------------------------------------------------------------------------- */

/* K.silo(sim, x, y, r, h, opts) -> the silo: a grain silo, a cylinder drawn in its box; full of grain, nothing goes
   through it. */
function silo(sim     ,x     ,y     ,r     ,h     ,opts     ){
 opts=opts||{};
 const p=sim.object(x,y,2*r,2*r,h,opts.material||'concrete',opts.hp||6000);p.fixture='silo';p.r=r;return p;
}
/* K.crane(sim, x, y, gauge, span, opts) -> {legs, dressing}: a portal crane on its rails. The four legs are the battle's
   (steel to the portal girder, a wagon's height and more under it); the girder, the turntable, the cab and the boom are
   drawn (dressing 'crane'). opts: axis 'y' (rails along y, the default) or 'x'; a, the boom's heading (rad); reach; h,
   the top; clear, the girder's height; key. */
function crane(sim     ,x     ,y     ,gauge     ,span     ,opts     ){
 opts=opts||{};
 const alongX=opts.axis==='x',H=opts.clear||KIT.crane.clear,l=KIT.crane.leg,legs=[],key=opts.key||('crane'+Math.round(x)+'_'+Math.round(y));
 for(const sx of [-1,1])for(const sy of [-1,1]){
  const lx=x+(alongX?sy*span/2:sx*gauge/2),ly=y+(alongX?sx*gauge/2:sy*span/2);
  const p=sim.object(lx,ly,l,l,H,'steel',opts.hp||900);p.fixture='crane';p.shape='leg';p.crane=key;legs.push(p);}
 const rec=dress(sim,{k:'crane',x,y,gauge,span,axis:alongX?'x':'y',h:opts.h||24,clear:H,a:opts.a!=null?opts.a:0,reach:opts.reach||30,key,s:hashOf(x,y,'crane')});
 return{legs,dressing:rec};
}
/* K.kiosk(sim, x, y, opts) -> the kiosk: a street kiosk, a sheet-steel booth drawn as what it is. */
function kiosk(sim     ,x     ,y     ,opts     ){
 opts=opts||{};
 const p=sim.object(x,y,opts.w||2.4,opts.d||1.8,opts.h||2.5,'steel',opts.hp||120);p.clad=true;p.fixture='kiosk';if(opts.label)p.label=opts.label;return p;
}
/* K.stall(sim, x0, y0, x1, y1, opts) -> the pieces: a market stall or a row of them. The counter is the battle's (a man
   kneels behind it), the awning over it a canvas sheet two metres up that stops nothing but an eye from above. */
function stall(sim     ,x0     ,y0     ,x1     ,y1     ,opts     ){
 opts=opts||{};
 const cx=(x0+x1)/2,cy=(y0+y1)/2,w=x1-x0,d=y1-y0,alongX=w>=d,out=[];
 const c=sim.object(cx,cy,alongX?w:Math.min(1,w),alongX?Math.min(1,d):d,opts.h||1,'wood',opts.hp||70);c.fixture='stall';c.shape='counter';out.push(c);
 if(opts.awning!==false){const a=sim.object(cx,cy,w,d,.12,'canvas',30,opts.awningZ||2.1);a.fixture='stall';a.shape='awning';if(opts.colour)a.tint=opts.colour;out.push(a);}
 return out;
}
/* K.gun(sim, x, y, facing, opts) -> {gun, berm}: a towed howitzer in its pit, the gun a steel box along its facing, the
   breastwork earth (or sandbags: opts.bags) round the front and the sides, open behind for the rounds and the crew.
   facing 'n'|'s'|'e'|'w'; opts {length, width, h, hp, shape, calibre, berm (its height), bags}. */
function gun(sim     ,x     ,y     ,facing     ,opts     ){
 opts=opts||{};
 const G=KIT.gun,f=facing||'w',ns=f==='n'||f==='s',L=opts.length||G.L,Wd=opts.width||G.W;
 const g=sim.object(x,y,ns?Wd:L,ns?L:Wd,opts.h||G.H,'steel',opts.hp||900);
 g.fixture='gun';g.shape=opts.shape||'howitzer';g.facing=f;g.calibre=opts.calibre||122;
 const hw=(ns?Wd:L)/2+G.pit,hd=(ns?L:Wd)/2+G.pit,T=G.bermT,H=opts.berm||G.berm,berm       =[];
 /* earth thrown up (a bank), or filled bags (opts.bags) */
 const put=(bx     ,by     ,w     ,d     )=>{const p=sim.object(bx,by,w,d,H,'sand',3000);p.fixture=opts.bags?'sandbags':'berm';if(!opts.bags)p.fabric='bank';p.gunPit=g.id;berm.push(p);};
 if(f==='w'){put(x-hw-T/2,y,T,2*hd+2*T);put(x,y-hd-T/2,2*hw,T);put(x,y+hd+T/2,2*hw,T);}
 else if(f==='e'){put(x+hw+T/2,y,T,2*hd+2*T);put(x,y-hd-T/2,2*hw,T);put(x,y+hd+T/2,2*hw,T);}
 else if(f==='n'){put(x,y-hd-T/2,2*hw+2*T,T);put(x-hw-T/2,y,T,2*hd);put(x+hw+T/2,y,T,2*hd);}
 else{put(x,y+hd+T/2,2*hw+2*T,T);put(x-hw-T/2,y,T,2*hd);put(x+hw+T/2,y,T,2*hd);}
 return{gun:g,berm};
}
/* K.wire(sim, pts, opts) -> {zones}: a wire obstacle, overlapping 'wire' zones along the line (each one a man is in costs
   a route four cells more and slows him to three-tenths: battlefield.js), and its drawing. opts {r, step, style, h, gaps}.
   Keep belts short: a man's going asks every zone (battlefield.js movementFactor). */
function wire(sim     ,pts     ,opts     ){
 opts=opts||{};
 const r=opts.r||KIT.wire.r,step=opts.step||KIT.wire.step*(r/KIT.wire.r),zones=[],gaps=opts.gaps||[];
 sim.zones=sim.zones||[];
 for(let i=0;i<pts.length-1;i++){
  const [ax,ay]=pts[i],[bx,by]=pts[i+1],len=Math.hypot(bx-ax,by-ay);if(len<.1)continue;
  const n=Math.max(1,Math.ceil(len/step));
  for(let k=0;k<=n;k++){if(i>0&&k===0)continue;const x=ax+(bx-ax)*k/n,y=ay+(by-ay)*k/n;
   if(gaps.some((g     )=>Math.hypot(g.x-x,g.y-y)<g.w/2+r*.5))continue;
   const z={id:sim.zones.length,x:Math.round(x*100)/100,y:Math.round(y*100)/100,r,type:'wire',drawn:true};sim.zones.push(z);zones.push(z);}
  dress(sim,{k:'wire',ax,ay,bx,by,h:opts.h||1,style:opts.style||'concertina'});
 }
 return{zones};
}
/* K.stair(sim, from, to, width, opts) -> the dressing record: a long wooden stair down a slope (the bluff's), drawn on
   the ground (dressing 'stair': treads and handrails); the slope is the walk. */
function stair(sim     ,from     ,to     ,width     ,opts     ){
 opts=opts||{};
 return dress(sim,{k:'stair',ax:from.x,ay:from.y,bx:to.x,by:to.y,w:width||2,z0:Math.round(sim.heightAt(from.x,from.y)*100)/100,
  z1:Math.round(sim.heightAt(to.x,to.y)*100)/100,style:opts.style||'timber',rails:opts.rails!==false});
}

/* ---- decks over the water (DESIGN 4.1) ----------------------------------------------------------------------------
   A barge's deck, a landing stage, a jetty and a quay's edge are flat raised tops: duel-arenas.js's raised ground
   (sim.duelGround, S.duelGroundOn), which the sight workers copy, and which waterDepth reads through heightAt: a man on a
   deck is dry and stands at its height, and one beside it is in the river. The rules:
     (a) decks:true and coarse:true on the ground: the drawing keeps its own terrain step, draws the bed under a deck (as
         under a bridge) and the deck as a deck; the tops are few and merged, because every heightAt on the map walks them
         (a hull is one deck and its holds; boats on cradles are objects, never tops);
     (b) a hold is a lower top listed before its deck's: the first top holding a point is the ground there;
     (c) the curbs (a hull's sides and bulwarks, a hold's coamings, a stage's kerb, a quay's face) stand on the top with
         their centres inside it and their boxes 5 cm over its edge: seat.js foots a standing piece from the lowest ground
         under it (the bed) and tops it at the ground at its centre plus its height, so each is the hull's side from the
         bed up and the bulwark over the deck in one box;
     (d) a deck that changes (a hull settling) is a new sim.duelGround object (the sight workers compare by identity), its
         pieces seated afresh and the grid told; the page is told by sim.deckSerial and the box in sim.deckDirty. */
function setGround(sim     ,tops     ){
 const g=sim.duelGround,n     ={tops,decks:true,coarse:true};
 if(g&&g.base!=null)n.base=g.base;
 sim.duelGround=n;S.duelGroundOn(sim);
 return n;
}
const addTops=(sim     ,front     ,back     )=>setGround(sim,front.concat(sim.duelGround?sim.duelGround.tops:[],back));
/* The water's level at (x, y) before anything is put over it, or null on dry ground. */
function levelAt(sim     ,x     ,y     ){const d=sim.waterDepth?sim.waterDepth(x,y):0;return d>0?sim.heightAt(x,y)+d:null;}
/* A curb along side `s` of top T from `from` to `to` along it: centre inside the top, its box 5 cm over the edge. */
function curbPiece(sim     ,T     ,s     ,from     ,to     ,h     ,thick     ,material     ,hp     ,tag     ){
 const inside=thick/2-.05;
 const p=s==='w'||s==='e'?sim.object(s==='w'?T.x0+inside:T.x1-inside,(from+to)/2,thick,to-from,h,material,hp)
  :sim.object((from+to)/2,s==='n'?T.y0+inside:T.y1-inside,to-from,thick,h,material,hp);
 p.noCross=true;Object.assign(p,tag);p.side=s;return p;
}
/* The curbs round top T on `sides`, broken at gaps [{side, at, w}] (at: metres from the side's start corner). The n and s
   runs reach the corners; the w and e runs go between them. */
function curbs(sim     ,T     ,sides     ,h     ,thick     ,material     ,hp     ,gaps     ,tag     ){
 const out=[];
 for(const s of sides){
  const horiz=s==='n'||s==='s',lo=horiz?T.x0:T.y0+(sides.includes('n')?thick-.1:0),hi=horiz?T.x1:T.y1-(sides.includes('s')?thick-.1:0);
  const g=(gaps||[]).filter((q     )=>q.side===s).map((q     )=>{const a=(horiz?T.x0:T.y0)+q.at;return[a-q.w/2,a+q.w/2];}).sort((p     ,q     )=>p[0]-q[0]);
  let cur=lo;const spans=[];for(const [a,b] of g){if(a>cur)spans.push([cur,a]);cur=Math.max(cur,b);}if(hi>cur)spans.push([cur,hi]);
  for(const [a,b] of spans)if(b-a>.3)out.push(curbPiece(sim,T,s,a,b,h,thick,material,hp,tag));
 }
 return out;
}
/* K.deck(sim, x0, y0, x1, y1, z, opts) -> {top, curbs}: a flat deck at z (a landing stage, a jetty, a gangway). opts:
   kind ('stage'|'jetty'|'gangway'|'deck'), material ('timber'|'steel'|'stone'), sides that get a curb (default all
   four), gaps [{side, at, w}], curbH, curbT, curbMaterial, curbHp, shape (the curb's drawing: 'rail'|'kerb'|'bulwark'|
   'piles'), key. */
function deck(sim     ,x0     ,y0     ,x1     ,y1     ,z     ,opts     ){
 opts=opts||{};
 const T     ={x0,y0,x1,y1,z,kind:opts.kind||'deck',material:opts.material||'timber'};
 if(opts.key)T.key=opts.key;
 addTops(sim,[],[T]);
 const cm=opts.curbMaterial||(T.material==='steel'?'steel':'wood');
 const cs=curbs(sim,T,opts.sides||['n','s','w','e'],opts.curbH||KIT.curb,opts.curbT||.2,cm,opts.curbHp||(cm==='steel'?2000:300),opts.gaps,
  {fixture:'curb',shape:opts.shape||(T.kind==='jetty'?'piles':'rail'),deck:T.key||T.kind});
 return{top:T,curbs:cs};
}
/* K.hull(sim, x0, y0, x1, y1, deckZ, opts) -> the hull record (on sim.kitHulls; sim.hulls is vehicle-drive.js's): a barge
   moored in the river. Its deck is a
   top at deckZ, its holds lower tops before it (dry: never below the water outside it, until it floods); its sides and
   bulwarks are the deck's curbs and its hatch coamings the holds' (rule c); a wheelhouse aft. opts: {holds: n |
   [{x0,y0,x1,y1}], holdZ, bow: side, gangway: {side, at, w}, wheelhouse: false, key, bulwark, coaming}. */
function hull(sim     ,x0     ,y0     ,x1     ,y1     ,deckZ     ,opts     ){
 opts=opts||{};
 const key=opts.key||('hull'+((sim.kitHulls||[]).length));
 const alongX=x1-x0>=y1-y0,L=alongX?x1-x0:y1-y0,B=alongX?y1-y0:x1-x0;
 const level=levelAt(sim,(x0+x1)/2,(y0+y1)/2);
 const bow=opts.bow||(alongX?'e':'n'),stern=OPP[bow];
 /* the holds: along the hull between the bow's deck and the stern's (the wheelhouse), the side decks either side */
 const holds=Array.isArray(opts.holds)?opts.holds.map((h     )=>({x0:h.x0,y0:h.y0,x1:h.x1,y1:h.y1})):[];
 const n=Array.isArray(opts.holds)?0:(opts.holds!=null?opts.holds:Math.max(1,Math.min(4,Math.floor(L/18))));
 if(n>0){
  const fore=3,aft=opts.wheelhouse===false?3:6,gap=1.2,side=Math.max(1,Math.min(2,B*.12)),hl=(L-fore-aft-(n-1)*gap)/n;
  const near=stern===(alongX?'w':'n')?aft:fore;
  for(let i=0;i<n&&hl>=3;i++){const a=near+i*(hl+gap);
   holds.push(alongX?{x0:x0+a,x1:x0+a+hl,y0:y0+side,y1:y1-side}:{y0:y0+a,y1:y0+a+hl,x0:x0+side,x1:x1-side});}
 }
 const hz=opts.holdZ!=null?opts.holdZ:deckZ-KIT.holdDepth,holdZ=level!=null?Math.max(hz,level+.05):hz;
 const D={x0,y0,x1,y1,z:deckZ,kind:'deck',material:'steel',hull:key};
 const H=holds.map((h     ,i     )=>Object.assign(h,{z:holdZ,kind:'hold',material:'steel',hull:key,hold:i}));
 addTops(sim,H,[D]);
 const objs=[],tag={fixture:'hull',hull:key,deckZ};
 /* the sides and bulwarks: the deck's curbs, from the bed to the bulwark's top; a gap where the gangway comes aboard */
 const gw=opts.gangway?[{side:opts.gangway.side,at:opts.gangway.at,w:opts.gangway.w||2}]:[];
 for(const p of curbs(sim,D,['n','s','w','e'],opts.bulwark||KIT.bulwark,KIT.hullT,'steel',4000,gw,tag)){p.shape=p.side===bow?'bow':p.side===stern?'stern':'side';objs.push(p);}
 /* the hatch coamings: each hold's curbs, standing on the deck at its edge, their walls down to the hold's floor */
 const inside=KIT.hullT/2-.05;
 for(const h of H)for(const s of ['n','s','w','e']){
  const horiz=s==='n'||s==='s';
  const px=s==='w'?h.x0-inside:s==='e'?h.x1+inside:(h.x0+h.x1)/2,py=s==='n'?h.y0-inside:s==='s'?h.y1+inside:(h.y0+h.y1)/2;
  const p=horiz?sim.object(px,py,h.x1-h.x0+2*KIT.hullT-.2,KIT.hullT,opts.coaming||KIT.coaming,'steel',3000):sim.object(px,py,KIT.hullT,h.y1-h.y0,opts.coaming||KIT.coaming,'steel',3000);
  p.noCross=true;Object.assign(p,tag,{shape:'coaming',hold:h.hold,side:s});objs.push(p);
 }
 /* the wheelhouse aft, on the deck */
 if(opts.wheelhouse!==false){
  const wl=3,wb=Math.min(B-3,5),ax=stern==='w'?x0+1.2+wl/2:stern==='e'?x1-1.2-wl/2:(x0+x1)/2,ay=stern==='n'?y0+1.2+wl/2:stern==='s'?y1-1.2-wl/2:(y0+y1)/2;
  const p=alongX?sim.object(ax,ay,wl,wb,2.6,'steel',2500):sim.object(ax,ay,wb,wl,2.6,'steel',2500);Object.assign(p,tag,{shape:'wheelhouse'});objs.push(p);
 }
 const rec={key,x0,y0,x1,y1,deckZ,level,bow,deck:D,holds:H,objects:objs.map(p=>p.id),gangway:opts.gangway||null,
  freeboard:level!=null?Math.round((deckZ-level)*100)/100:null};
 (sim.kitHulls||(sim.kitHulls=[])).push(rec);
 return rec;
}
/* K.retop(sim, changes) -> the new ground (rule d). changes [{top, z}] (top: a top in sim.duelGround.tops, a hull's deck
   or one of its holds): every top named gets its new height in a new ground object, the hull records follow, what stands
   on the tops is seated afresh, the grid is told, and the page told by sim.deckSerial and sim.deckDirty. */
function retop(sim     ,changes     ){
 const g=sim.duelGround;if(!g)return null;
 const want=new Map();for(const ch of changes||[])if(ch&&ch.top)want.set(ch.top,ch.z);
 let bx0=Infinity,by0=Infinity,bx1=-Infinity,by1=-Infinity;
 const swap=new Map();
 const tops=g.tops.map((t     )=>{if(!want.has(t))return t;const n=Object.assign({},t,{z:want.get(t)});swap.set(t,n);
  bx0=Math.min(bx0,t.x0);by0=Math.min(by0,t.y0);bx1=Math.max(bx1,t.x1);by1=Math.max(by1,t.y1);return n;});
 if(!swap.size)return g;
 const ng=setGround(sim,tops);
 for(const h of sim.kitHulls||[]){if(swap.has(h.deck)){h.deck=swap.get(h.deck);h.deckZ=h.deck.z;}h.holds=h.holds.map((x     )=>swap.get(x)||x);}
 /* what stands on them (or straddles their edges) is seated afresh: its box follows the ground */
 if(sim._sealed===true&&sim.seatObject)for(const o of sim.objects){
  if(!o||o._sc===undefined||o.x+o.w/2<bx0-.5||o.x-o.w/2>bx1+.5||o.y+o.d/2<by0-.5||o.y-o.d/2>by1+.5)continue;
  sim.seatObject(o);
 }
 if(sim._sealed===true&&sim.gridEdit)sim.gridEdit('deck',bx0,by0,bx1,by1);
 sim.deckSerial=(sim.deckSerial|0)+1;
 const d=sim.deckDirty;
 sim.deckDirty=d?{x0:Math.min(d.x0,bx0),y0:Math.min(d.y0,by0),x1:Math.max(d.x1,bx1),y1:Math.max(d.y1,by1)}:{x0:bx0,y0:by0,x1:bx1,y1:by1};
 return ng;
}
/* K.quay(sim, pts, height, opts) -> the quay: a stone wall along the bank at the quay's height. A river's bank is a slope
   (waters.js: 0.85 m a metre), so the quay's edge is a top laid over the slope out to the wall, and the wall's centre is
   inside it with its box 5 cm over the water (rule c): it is the quay's face from the bed and a coping a hand over the
   quay. opts: water ('w'|'e'|'n'|'s', the side the river is on), t, coping, ladders (metres apart, 60), stairs [along],
   stairW (3), bollards (metres apart, 25), gaps [{at, w}] (gangways: no wall there), material. pts: legs along x or y;
   a leg not along the bank is skipped. */
function quay(sim     ,pts     ,height     ,opts     ){
 opts=opts||{};
 const water=opts.water||'w',land=({w:[1,0],e:[-1,0],n:[0,1],s:[0,-1]}       )[water],t=opts.t||.8,cop=opts.coping!=null?opts.coping:.25;
 const out     ={tops:[],wall:[],ladders:[],stairs:[],bollards:[],water,height};
 const sw=opts.stairW||3,mat=opts.material||'stone';
 for(let i=0;i<pts.length-1;i++){
  const [ax,ay]=pts[i],[bx,by]=pts[i+1],horiz=Math.abs(ay-by)<=.01;
  if(horiz?water!=='n'&&water!=='s':water!=='w'&&water!=='e')continue;
  const lo=horiz?Math.min(ax,bx):Math.min(ay,by),hi=horiz?Math.max(ax,bx):Math.max(ay,by),c=horiz?ay:ax,len=hi-lo;
  /* how far back the bank's slope comes up to the quay's height: the top's depth */
  let fillW=.5;
  for(let k=0;k<=8;k++){const a=lo+len*k/8;let found=false;
   for(let s=0;s<=20&&!found;s++){const d=s*.5,x=horiz?a:c+land[0]*d,y=horiz?c+land[1]*d:a;if(sim.heightAt(x,y)>=height-.05){fillW=Math.max(fillW,d+.5);found=true;}}
   if(!found)fillW=Math.max(fillW,10);}
  const lv=levelAt(sim,horiz?(lo+hi)/2:c-land[0]*1.5,horiz?c-land[1]*1.5:(lo+hi)/2);
  const stairs=(opts.stairs||[]).filter((s     )=>s>lo+sw&&s<hi-sw).sort((p     ,q     )=>p-q);
  const gaps=(opts.gaps||[]).filter((g     )=>g.at>lo&&g.at<hi);
  /* the tops, broken where a stair goes down the bank */
  let cur=lo;const spans=[];for(const s of stairs){spans.push([cur,s-sw/2]);cur=s+sw/2;}spans.push([cur,hi]);
  const box=(a     ,b     )=>horiz?{x0:a,x1:b,y0:land[1]>0?c:c-fillW,y1:land[1]>0?c+fillW:c}:{y0:a,y1:b,x0:land[0]>0?c:c-fillW,x1:land[0]>0?c+fillW:c};
  const T=spans.filter(([a,b])=>b-a>.5).map(([a,b])=>Object.assign(box(a,b),{z:height,kind:'quay',material:mat}));
  addTops(sim,[],T);out.tops.push(...T);
  /* the face and its coping */
  const off=t/2-.1,wc=c+(horiz?land[1]:land[0])*off;
  const wg=stairs.map((s     )=>({at:s,w:sw})).concat(gaps.map((g     )=>({at:g.at,w:g.w||2})));
  for(const p of runLine(horiz?[[lo,wc],[hi,wc]]:[[wc,lo],[wc,hi]],wg.map((g     )=>horiz?{x:g.at,y:wc,w:g.w}:{x:wc,y:g.at,w:g.w}),t,30,
   (x     ,y     ,w     ,d     )=>{const q=sim.object(x,y,w,d,cop,mat,20000);q.fixture='quay';q.noCross=true;return q;}))out.wall.push(p);
  /* the stairs down: the bank's own slope is the walk, a cheek wall either side */
  for(const s of stairs){
   for(const e of [-1,1]){const a=s+e*(sw/2+.1),mid=c+(horiz?land[1]:land[0])*fillW/2;
    const ch=horiz?sim.object(a,mid,.3,fillW,cop+.6,mat,8000):sim.object(mid,a,fillW,.3,cop+.6,mat,8000);ch.fixture='quay';ch.shape='cheek';ch.noCross=true;out.wall.push(ch);}
   const foot=horiz?{x:s,y:c}:{x:c,y:s},head=horiz?{x:s,y:c+land[1]*fillW}:{x:c+land[0]*fillW,y:s};
   out.stairs.push({x:foot.x,y:foot.y,top:head,w:sw,level:lv});
   dress(sim,{k:'stair',ax:head.x,ay:head.y,bx:foot.x,by:foot.y,w:sw,z0:height,z1:lv!=null?Math.round(lv*100)/100:height-2,style:'stone',rails:false});
  }
  /* ladders down the face, bollards along the edge */
  const clear=(a     )=>!stairs.some((s     )=>Math.abs(s-a)<sw)&&!gaps.some((g     )=>Math.abs(g.at-a)<(g.w||2));
  const ev=opts.ladders||60;
  for(let a=lo+ev/2;a<hi-2;a+=ev){if(!clear(a))continue;const p=horiz?{x:a,y:c}:{x:c,y:a};
   out.ladders.push({x:p.x,y:p.y,z:height,level:lv,water});
   dress(sim,{k:'ladder',x:p.x,y:p.y,a:Math.round(DM.atan2(-land[1],-land[0])*1000)/1000,h:lv!=null?Math.round((height-lv)*100)/100:3});}
  const bev=opts.bollards||25;
  for(let a=lo+bev/2;a<hi-1;a+=bev){if(!clear(a))continue;const d=t-.1+.8,p=horiz?{x:a,y:c+land[1]*d}:{x:c+land[0]*d,y:a};
   const q=sim.object(p.x,p.y,.45,.45,.6,'steel',800);q.fixture='bollard';out.bollards.push(q);}
 }
 (sim.kitQuays||(sim.kitQuays=[])).push(out);
 return out;
}

/* ---- after a map is built --------------------------------------------------------------------------------------- */

/* K.reanchor(sim): every kit building's object list and anchor found again from the objects themselves, for a map that
   took objects out after raising (an object's id is its place in the list; applyCompactLayout renumbers them). */
function reanchor(sim     ){
 const lists=new Map();
 for(const o of sim.objects)if(o&&o.building!=null){const l=lists.get(o.building);if(l)l.push(o.id);else lists.set(o.building,[o.id]);}
 for(const b of sim.buildings){if(!b.kit)continue;b.objects=lists.get(b.id)||[];if(b.look)b.look.anchor=anchorOf(sim,b);}
}

S.buildKit={raise,yard:(sim     ,b     ,Y     )=>yard(sim,b,Y,null),fence,wall:wallLine,silo,crane,quay,hull,deck,retop,stair,kiosk,stall,gun,wire,
 dress,reanchor,kinds:KINDS,model:KIT,labels:LABEL,stream,hash:hashOf};
/* A hull's sides and a quay's face are footed whole on the river's bed (seat.js's rigid things are never stepped into
   panels): no other battle has a fixture of either name. */
if(S.seatModel&&S.seatModel.rigid){S.seatModel.rigid.hull=1;S.seatModel.rigid.quay=1;}
})();
