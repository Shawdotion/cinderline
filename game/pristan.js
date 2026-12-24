/* GENERATED from src/pristan.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Pristan 7.10 — Nizhnyaya Pristan: the landing below a Line town; the port, the bluff, the upper town, the bastion (the
   'pristan' layout). One and a half kilometres by one, x east and y south.

   "The lower landing-stage" is one of Zarechye's eighteen districts (peoples.js), a Line town on the Vir two or three
   kilometres behind the front. Its port lies on a backwater of the river behind a willow island; the main channel and
   the front are west, off the map (the horizon draws them). From west to east:

     THE ISLAND      water meadow and reeds, willow belts, a sandbar at its south end, the fishermen's hut and their
                     skiffs, and at its north end a dugout from which two men of the garrison watch the main channel.
     THE BACKWATER   a hundred and thirty metres of water flowing south, too deep to wade; the barges at the quay.
     THE LOWER TOWN  on the flood terrace: the quay with its cranes and the wagon track, the grain elevator, three
                     warehouses, the port office, the fuel farm and its jetty, the boatyard and its slipway, the landing
                     stage, the port wall and its gate; and behind them the wooden town of the river people in their
                     yards, its church and its bath house.
     THE BLUFF       twenty-two metres of grass, scrub and birch; a long wooden stair, and a cobbled ramp up a ravine.
     THE UPPER TOWN  the boulevard along the bluff's edge, the earth bastion of the old fort with the battery registered
                     on the crossings, the barracks, the market square with its hall and its merchants' houses, the
                     cathedral, the administration, the telegraph, the panel blocks, and the battery commander's house.

   Everything here is a thing in the battle, raised with the building kit (build-kit.js): walls, rooms and doors a team
   can clear, yards and fences, a quay wall with its ladders, decks a man stands on dry over the water, hulls with
   holds, cargo that burns. The ground is the battle's own relief (battlefield.js): the lower town and the bluff a
   lattice of hollows that adds back to the designed field, and the upper town the datum. Flat ground costs a sight
   line nothing, and the upper town is where the heaviest fighting is (DESIGN 7.1). Positions are fixed by the design;
   which yards keep a dog, which doors are locked, how wide each plot is and the houses' plans come from the map's seed
   (S.settings.pristan.seed, else the battle's), never from the battle's dice.

   The battle's record of the place (sim.pristanPlace) carries what the missions, the planner and the garrison's life
   read: the posts, rounds and duties (Life's static record), the landings, the landing zones, the blocks, the buildings
   by name, the barge and its cargo, the tug, the river, where an aircraft on a low pass would come down, the overhead
   wires. Nothing here runs unless a battle asks for the layout 'pristan'. Figures are EST unless a source is named. */
(function(){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype,DM=CinderDMath;

function mix(h     ,v     ){h=Math.imul(h^(v|0),0x9e3779b1)>>>0;h^=h>>>15;h=Math.imul(h,0x85ebca6b)>>>0;return(h^(h>>>13))>>>0;}
/* a number in [0, 1) from the map's seed and a place: the same thing at the same place on every build of a seed */
function h01(seed     ,a     ,b     ,c     ){let h=mix(0x811c9dc5,seed>>>0);h=mix(h,Math.round((a||0)*8));h=mix(h,Math.round((b||0)*8));h=mix(h,c|0);return h/4294967296;}
const smooth=(t     )=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const r2=(x     )=>Math.round(x*100)/100;

/* ---- the place, as designed (DESIGN 7; heights on the map's datum: the upper town's plateau is 0, the quay's top -24,
   the water -27.5; a docker would say the quay stands three and a half metres over the water) ----------------------- */
const PLACE={
 W:1500,H:1000,
 datum:{quay:-24,bluffFoot:-22,island:-25.6,water:-27.5},
 /* the backwater (протока): flowing south at 0.8 m/s in the thaw (EST), five metres at its deepest where the port was
    dredged, its east edge five metres in under the quay's stones so that there is water at the wall's foot */
 river:{name:'the backwater',points:[[185,-60],[186,30],[190,90],[190,805],[187,880],[185,1060]],width:130,depth:5,level:-27.5,flow:.8},
 /* LEAD NOTE TO THE WATER FIXER (wave 3; the lead removes this before shipping). The player's word, after THE BARGE
    was lost six times of six: "if the simulation is realistic enough, and the men do not get away, that is fine. realism
    above all." So DO NOT MOVE THE ISLAND OP. DESIGN 7.2 put it here on purpose, in a dugout at the island's north end
    looking up the main channel, towards the front: where the battery wants its early warning. Nothing is placed or
    tuned to make a way in exist. Fix only what is not real (swimmers pinned under the jetty's deck, the jetty with no
    way up, cold.js's plates and vests), and append to build/wave3/landed.md: 'OP stays (realism; the player's word)'. */
 island:{x1:120,meadow:{x0:24,y0:384,x1:104,y1:476},op:{x:66,y:40},hut:{x0:86,y0:600,x1:94,y1:606},sandbar:{x0:92,y0:905,x1:128,y1:995}},
 quay:{x:250,y0:80,y1:800,stairs:[300,692],ladders:60,bollards:25,top:-24},
 /* the barges and the stage: decks a man stands on (DESIGN 4.1). The ammunition barge rides about a metre out of the
    water (laden: the freeboard a charge has to beat), sixty metres by twelve, a river barge's size */
 barge:{x0:234,y0:600,x1:246,y1:660,deck:-26.5,gangway:626},
 tug:{x0:238,y0:666,x1:246,y1:690,deck:-26.1},
 grainBarge:{x0:234,y0:352,x1:246,y1:412,deck:-26.0},
 stage:{x0:212,y0:772,x1:248,y1:792,deck:-26.4,gangway:782},
 jetty:{x0:214,y0:246,x1:250,y1:252,deck:-25.0},
 cranes:[{x:267,y:470,slew:.35},{x:267,y:604,slew:1.75}],craneRails:[258,276],track:{x:286,y0:0,y1:700},
 wagons:{y0:560,n:6,pitch:15},
 elevator:{silos:{xs:[306,314],ys:[342,350,358,366,374],r:4,h:32},head:{x0:300,y0:382,x1:314,y1:394,h:45}},
 warehouses:[{x0:320,y0:440,x1:390,y1:500},{x0:320,y0:510,x1:390,y1:570},{x0:320,y0:580,x1:390,y1:640,raise:true}],
 portOffice:{x0:328,y0:672,x1:372,y1:690},
 portWall:{y:700,x0:300,x1:646,gate:510},
 fuel:{x0:300,y0:204,x1:392,y1:300,tanks:[[322,228],[356,228],[322,264],[356,264]],r:8,h:10,pump:{x0:378,y0:280,x1:388,y1:290}},
 boatyard:{x0:262,y0:30,x1:420,y1:190,slip:{y0:50,y1:80}},
 canteen:{x0:478,y0:728,x1:518,y1:746},customs:{x0:386,y0:728,x1:430,y1:746},
 church:{x0:546,y0:880,x1:576,y1:900,belfry:{x0:556,y0:900,x1:564,y1:908,h:22}},
 bath:{x0:476,y0:950,x1:504,y1:968},shop:{x0:520,y0:770,x1:540,y1:782},
 /* the bluff from x 650 (the foot, -22) to 740 (the edge, 0); the stair and the ramp up its ravine */
 bluff:{x0:650,x1:740},
 stair:{a:{x:612,y:830},b:{x:752,y:830},w:3},
 ramp:{y:720,x0:650,x1:790,w:8},
 boulevard:{x0:750,x1:790,y0:336,y1:955,memorial:{x:770,y:560},rotunda:{x:770,y:762}},
 bastion:{x0:758,y0:92,x1:940,y1:318,gate:200,guns:[[790,152],[790,196],[790,240],[790,284]],cp:{x0:854,y0:270,x1:884,y1:284},
  billet:{x0:858,y0:112,x1:898,y1:126},bunker:{x0:884,y0:192,x1:900,y1:208}},
 garrison:{x0:962,y0:92,x1:1108,y1:288,gate:1035,barracks:{x0:975,y0:118,x1:1045,y1:134},hq:{x0:1060,y0:118,x1:1092,y1:134},
  park:{x0:972,y0:206,x1:1056,y1:276}},
 school:{x0:1190,y0:308,x1:1250,y1:326,yard:{x0:1186,y0:326,x1:1258,y1:372}},
 square:{x0:850,y0:562,x1:985,y1:700,hall:{x0:860,y0:604,x1:940,y1:660},rows:{x0:850,y0:546,x1:984,y1:560}},
 cathedral:{x0:1052,y0:452,x1:1098,y1:512,belfry:{x0:1070,y0:514,x1:1080,y1:524,h:32},yard:{x0:1044,y0:446,x1:1106,y1:532}},
 admin:{x0:874,y0:782,x1:938,y1:800},telegraph:{x0:1016,y0:762,x1:1056,y1:778},hotel:{x0:1030,y0:824,x1:1070,y1:840},
 commander:{x0:1140,y0:698,x1:1160,y1:712,yard:{x0:1137,y0:666,x1:1172,y1:713}},
 panels:[[1262,590],[1352,590],[1262,662],[1352,662],[1262,770],[1352,770]],panelW:60,panelD:12,
 kindergarten:{x0:1300,y0:872,x1:1338,y1:888},garages:{x0:1352,y0:872,x1:1412,y1:878},
 roads:[
  /* the lower town: the quay, the lower street to the ramp, the stage street, the port's street, the north street, the
     lanes */
  {key:'quay',points:[[296,196],[296,700]],width:6,surface:'quay',kerb:false},
  {key:'lower street',points:[[296,720],[650,720]],width:8,surface:'setts',pave:2},
  {key:'ramp',points:[[650,720],[790,720]],width:8,surface:'setts',kerb:false},
  {key:'stage street',points:[[262,830],[612,830]],width:7,surface:'setts',pave:1.5},
  {key:'port street',points:[[510,330],[510,716]],width:7,surface:'slabs',kerb:false},
  {key:'north street',points:[[428,0],[428,328]],width:7,surface:'gravel',kerb:false},
  {key:'north lane',points:[[428,110],[648,110]],width:6,surface:'dirt',track:true},
  {key:'north lane 2',points:[[428,230],[648,230]],width:6,surface:'dirt',track:true},
  {key:'south lane',points:[[300,920],[648,920]],width:6,surface:'dirt',track:true},
  {key:'church lane',points:[[470,724],[470,1000]],width:5,surface:'dirt',track:true},
  /* the upper town: the main road from the ramp to the east edge, the grid, the boulevard's walk, the fort lane, the
     blocks' drives */
  {key:'main road',points:[[790,720],[1500,720]],width:10,surface:'asphalt',pave:3},
  {key:'barracks street',points:[[960,300],[1500,300]],width:8,surface:'asphalt',pave:2},
  {key:'cathedral street',points:[[815,440],[1500,440]],width:8,surface:'setts',pave:2},
  {key:'market street',points:[[815,540],[1500,540]],width:8,surface:'setts',pave:2},
  {key:'south street',points:[[815,860],[1500,860]],width:8,surface:'asphalt',pave:2},
  {key:'bluff street',points:[[810,335],[810,1000]],width:8,surface:'setts',pave:2},
  {key:'square street',points:[[990,300],[990,1000]],width:8,surface:'setts',pave:2},
  {key:'commander street',points:[[1130,80],[1130,1000]],width:8,surface:'asphalt',pave:2},
  {key:'east lane',points:[[1270,80],[1270,555]],width:7,surface:'dirt',track:true},
  {key:'far lane',points:[[1410,80],[1410,555]],width:7,surface:'dirt',track:true},
  {key:'garden lane',points:[[1130,150],[1500,150]],width:6,surface:'dirt',track:true},
  {key:'boulevard',points:[[770,336],[770,955]],width:5,surface:'flags',kerb:false},
  {key:'fort lane',points:[[952,86],[952,300]],width:6,surface:'gravel',kerb:false},
  {key:'blocks drive',points:[[1240,630],[1440,630]],width:5,surface:'asphalt',kerb:false},
  {key:'blocks drive 2',points:[[1240,815],[1440,815]],width:5,surface:'asphalt',kerb:false}
 ]
};
S.pristanPlace=PLACE;

/* ---- the ground --------------------------------------------------------------------------------------------------

   The relief is a sum of round bumps (battlefield.js), and any designed height field can be laid as a lattice of them
   whose sum gives the field back (town-raise.js's method). Here the lattice is hexagonal, sixteen metres apart, each
   bump 28.64 m in radius: on a square lattice at 1.75 times the spacing the sum ripples by 0.84 m over a field 24 m
   deep; on this one by 0.06 m (measured with the kernel: a hexagonal lattice packs the kernel's circles evenly). Every
   bump of the lattice is a hollow and the upper town has none, so a sight line over the upper town meets nothing to sum
   and costs what it costs on flat ground (battlefield.js groundHit passes a whole block of cells at once where the line
   is over the most the ground can rise there). The ravine for the ramp and the bastion's ramparts are lines of smaller
   bumps of their own. The ground is laid before the river is cut into it. */
const LAT={L:16,R:28.64,x0:-48,x1:784,y0:-48,y1:1048,iter:4,east:778};
/* the designed field at a point: the island, the bed under the backwater (the channel cuts it: what matters is that it
   stands over every deck, so that a line meets the uncut ground before any deck), the quay's terrace rising two metres
   to the bluff's foot, the bluff, the plateau; the boatyard's slipway and two beaches south of the quay going down into
   the water */
function field(x     ,y     ){
 const A=PLACE;
 if(x<=120){
  /* the island: a water meadow a little over half a metre above the thaw's water, lower toward its shores */
  let z=-25.5-.7*smooth((x-96)/24)-.3*smooth(-x/30);
  const sb=A.island.sandbar;if(y>sb.y0-30&&x>sb.x0-30){const k=smooth((y-(sb.y0-30))/30)*smooth((x-(sb.x0-30))/30);z=z*(1-k)+(-27.25)*k;}
  return z;
 }
 if(x<255)return -26.2+2.2*(x-120)/135;
 let z=x<650?(x<300?-24:-24+2*smooth((x-300)/350)):-22+22*smooth((x-650)/90);
 /* the slipway (DESIGN 7.2: north of the quay, y 50-80): a ramp of concrete down into the water */
 if(y>46&&y<84&&x<300){const k=smooth((y-46)/4)*smooth((84-y)/4);z=z*(1-k)+Math.min(z,-28.4+4.4*clamp((x-250)/40,0,1))*k;}
 /* two small beaches of shingle (y 808-838 and 902-944), the bank shelving into the water */
 for(const [b0,b1] of [[808,838],[902,944]])if(y>b0-6&&y<b1+6&&x<300){const k=smooth((y-b0+6)/6)*smooth((b1+6-y)/6);z=z*(1-k)+Math.min(z,-27.3+3.3*smooth((x-256)/40))*k;}
 return z;
}
/* the kernel's sum over a hexagonal lattice: averaged over a cell (the scale a bump's first height is divided by), and
   at a lattice point (the diagonal the corrections divide by) */
let hexNorm     =null;
function hexK(L     ,R     ){
 if(hexNorm&&hexNorm.L===L&&hexNorm.R===R)return hexNorm;
 const H=L*Math.sqrt(3)/2,n=Math.ceil(R/L)+2;let s=0,c=0;
 const sum=(u     ,v     )=>{let t=0;for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const px=i*L+(j&1?L/2:0),py=j*H,q=((u-px)**2+(v-py)**2)/(R*R);if(q<1)t+=(1-q)**2;}return t;};
 for(let v=0;v<2*H;v+=H/4)for(let u=0;u<L;u+=L/4){s+=sum(u,v);c++;}
 hexNorm={L,R,k:s/c,k0:sum(0,0)};return hexNorm;
}
/* The lattice: each bump's height from the field there, then corrected a few times so that the sum meets the field at
   every lattice point (the kernel's blur taken back out where the bluff bends). */
function groundLattice(){
 const {L,R}=LAT,H=L*Math.sqrt(3)/2,N=hexK(L,R),pts       =[];
 for(let j=0,y=LAT.y0;y<=LAT.y1;j++,y+=H)for(let x=LAT.x0+(j&1?L/2:0);x<=LAT.x1;x+=L)pts.push({x:r2(x),y:r2(y),f:field(x,y),h:0});
 for(const p of pts)p.h=p.f/N.k;
 /* each point's neighbours within R, and the kernel between them, once */
 const near     =pts.map(()=>[]),cell=new Map(),key=(i     ,j     )=>i*4096+j;
 pts.forEach((p,i)=>{const k=key(Math.floor(p.x/R),Math.floor(p.y/R));let l=cell.get(k);if(!l)cell.set(k,l=[]);l.push(i);});
 pts.forEach((p,i)=>{const cx=Math.floor(p.x/R),cy=Math.floor(p.y/R);
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const l=cell.get(key(cx+a,cy+b));if(!l)continue;
   for(const k of l){const o     =pts[k],q=((p.x-o.x)**2+(p.y-o.y)**2)/(R*R);if(q<1)near[i].push(k,(1-q)**2);}}});
 for(let it=0;it<LAT.iter;it++){
  const fix       =pts.map((p,i)=>{let s=0;const l=near[i];for(let k=0;k<l.length;k+=2)s+=pts[l[k]].h*l[k+1];return(p.f-s)/N.k0;});
  pts.forEach((p,i)=>{p.h+=fix[i];});
 }
 return pts.filter(p=>Math.abs(p.h)>.004&&p.x<=LAT.east).map(p=>({x:p.x,y:p.y,r:R,h:Math.round(p.h*10000)/10000,pristan:'lattice'}));
}
/* The ravine (овраг) the ramp climbs: two lines of hollows either side of its axis, deepened until the ground on the axis
   is the ramp's grade (one in six and a half, EST for a cobbled vzvoz), never above the bluff's own ground: the ramp
   climbs in a cutting from the foot of the bluff to the plateau. */
function ravine(sim     ){
 const A=PLACE.ramp,step=3,r=12,off=6,xs=[];
 for(let x=A.x0-4;x<=A.x1+8;x+=step)xs.push(x);
 const grade=(x     )=>-22+22*clamp((x-A.x0)/(A.x1-A.x0),0,1);
 const start=sim.relief.length;
 for(const x of xs)for(const s of [-1,1])sim.relief.push({x,y:A.y+s*off,r,h:0,pristan:'ravine'});
 const sumAt=(x     ,y     ,from     ,to     )=>{let h=0;for(let i=from;i<to;i++){const p=sim.relief[i];const q=((x-p.x)**2+(y-p.y)**2)/(p.r*p.r);if(q<1)h+=p.h*(1-q)**2;}return h;};
 /* the whole line's sum on the axis for hollows of one metre (the diagonal the corrections divide by) */
 let k0=0;const mid=xs[Math.floor(xs.length/2)];for(const x of xs)for(let s=0;s<2;s++){const q=((x-mid)**2+off*off)/(r*r);if(q<1)k0+=(1-q)**2;}
 const want=xs.map(x=>Math.min(0,grade(x)-sumAt(x,A.y,0,start)));
 for(let it=0;it<20;it++){
  const fix=xs.map((x,i)=>(want[i]-sumAt(x,A.y,start,sim.relief.length))/k0);
  xs.forEach((x,i)=>{for(const s of [0,1]){const p=sim.relief[start+i*2+s];p.h=Math.min(0,p.h+fix[i]);}});
 }
 for(let k=sim.relief.length-1;k>=start;k--){const p=sim.relief[k];p.h=Math.round(p.h*10000)/10000;if(p.h>-.002)sim.relief.splice(k,1);}
 sim._reliefIdx=null;
}
/* The bastion's ramparts: an earth bank a little over three metres high round the old fort (EST), as a line of bumps
   every four metres (a line's crest is 2.13 times a bump's height), broken at the gate. */
function ramparts(sim     ){
 const B=PLACE.bastion,r=8,step=4,h=1.55;
 const run=(ax     ,ay     ,bx     ,by     )=>{const L=Math.hypot(bx-ax,by-ay),n=Math.round(L/step);
  for(let k=0;k<=n;k++){const x=ax+(bx-ax)*k/n,y=ay+(by-ay)*k/n;
   if(Math.abs(x-B.x1)<.1&&Math.abs(y-B.gate)<15)continue;
   sim.relief.push({x:r2(x),y:r2(y),r,h,pristan:'rampart'});}};
 run(B.x0,B.y0,B.x1,B.y0);run(B.x1,B.y0+step,B.x1,B.y1);run(B.x1-step,B.y1,B.x0,B.y1);run(B.x0,B.y1-step,B.x0,B.y0+step);
 sim._reliefIdx=null;
}

/* ---- the layout --------------------------------------------------------------------------------------------------- */

/* The map's seed: the Pristan setting's, else the battle's settings', else the battle's own; never a fixed fallback (a
   map that always builds from one seed is one map, whatever the battle says). */
const seedOf=(sim     )=>{const st=S.settings&&S.settings.pristan||{};const s=st.seed!=null?st.seed:S.settings&&S.settings.seed!=null?S.settings.seed:sim&&(sim.operationSeed||sim.seed);return(s>>>0)||1;};
S.pristanSeedOf=seedOf;

if(S.compactLayouts)S.compactLayouts.pristan={key:'pristan',label:'Nizhnyaya Pristan',hidden:true,squads:2,men:8,vehicles:0,w:PLACE.W,h:PLACE.H,
 squadsFor:()=>1,
 note:'A river port at night below a Line town: the quay, the bluff, the upper town and the bastion.',
 build(sim     ){
  sim.buildPristan(seedOf(sim));
  return{sectors:[{name:'THE SQUARE',x:964,y:632},{name:'THE QUAY',x:280,y:560},{name:'THE BASTION',x:850,y:200}],bases:[PLACE.W-50,330]};
 }};

P.buildPristan=function(seed     ){
 const sim=this,K=S.buildKit,A=PLACE;
 seed=(seed>>>0)||1;
 const out     ={seed,life:null,landings:[],lzs:[],blocks:[],buildings:{warehouses:[]},barge:null,tug:null,grainBarge:null,river:null,ditch:[],wires:[],
  posts:{},ladders:[],stairs:[],cranes:[],op:null,stats:{}};
 this.roads=this.roads||[];this.zones=this.zones||[];this.relief=this.relief||[];
 /* the street dressing (dress-fx.js) is drawn for a map that keeps a list, even an empty one */
 this.dressing=[];
 const t0=typeof performance!=='undefined'?performance.now():0;

 /* ---- 1. the ground ---- */
 for(const f of groundLattice())this.relief.push(f);
 out.stats.lattice=this.relief.length;
 ravine(this);
 ramparts(this);
 this._reliefIdx=null;this._reliefVer=(this._reliefVer|0)+1;
 out.stats.relief=this.relief.length;
 /* the skirt beyond the map's edges (the horizon stands on it, dress-fx.js): the island's meadow, the terrace, the
    bluff, the plateau, five metres down so the drawn country lies over it */
 this.groundBeyond=(x     ,y     )=>(x<250?-25.8:x<650?-24+2*(x-250)/400:x<740?-22+22*(x-650)/90:0)-5;

 /* ---- 2. the water and the roads ---- */
 const R=A.river;
 out.river={channel:this.addRiver({points:R.points,width:R.width,depth:R.depth,level:R.level,name:R.name,flow:{x:0,y:R.flow}}),
  level:R.level,flow:{x:0,y:R.flow},banks:{west:A.island.x1,east:A.quay.x},patrol:[{x:182,y:40},{x:178,y:260},{x:172,y:520},{x:178,y:760},{x:184,y:960}]};
 /* where an aircraft on a low pass over the backwater would come down if hit (COLD WATER, DESIGN 8.3): mid-stream */
 out.ditch=[{x:186,y:180},{x:182,y:330},{x:178,y:500},{x:180,y:700},{x:184,y:880}];
 for(const rd of A.roads){const o     ={key:rd.key,points:rd.points.map(p=>[p[0],p[1]]),width:rd.width,surface:rd.surface,pave:rd.pave||0,pristan:true};
  if(rd.kerb!=null)o.kerb=rd.kerb;if(rd.track)o.track=true;this.roads.push(o);}

 /* ---- 3. the quay, the decks and the hulls (DESIGN 4.1: few tops, holds before their deck) ---- */
 const Q=A.quay;
 const quay=K.quay(this,[[Q.x,Q.y0],[Q.x,Q.y1]],Q.top,{water:'w',stairs:Q.stairs,ladders:Q.ladders,bollards:Q.bollards,material:'concrete',
  gaps:[{at:A.barge.gangway,w:2.4},{at:A.stage.gangway,w:2.4},{at:(A.jetty.y0+A.jetty.y1)/2,w:4}]});
 out.quay={tops:quay.tops.length,wall:quay.wall.map((o     )=>o.id),bollards:quay.bollards.map((o     )=>o.id),stairs:quay.stairs,ladders:quay.ladders};
 /* the swimmers' ways out (cold.js reads sim.ladders: the foot in the water, the top on the quay) */
 this.ladders=quay.ladders.map((l     )=>({x:r2(l.x-.8),y:l.y,top:{x:r2(l.x+1.6),y:l.y}}));
 out.ladders=this.ladders;
 for(const l of quay.ladders)out.landings.push({key:'ladder '+Math.round(l.y),x:r2(l.x+1.6),y:l.y,kind:'ladder'});
 for(const s of quay.stairs)out.landings.push({key:'quay stair '+Math.round(s.y),x:r2(s.top.x),y:s.y,kind:'stair'});
 /* the ammunition barge, its three holds, the gangway to the quay */
 const B=A.barge;
 const barge=K.hull(this,B.x0,B.y0,B.x1,B.y1,B.deck,{holds:3,bow:'n',gangway:{side:'e',at:B.gangway-B.y0,w:2},key:'the ammunition barge'});
 barge.label='the ammunition barge';
 K.deck(this,B.x1,B.gangway-1,Q.x,B.gangway+1,B.deck,{kind:'gangway',sides:['n','s'],curbH:.9,shape:'rail',key:'barge gangway'});
 /* the cargo: 122 mm rounds boxed in pairs (EST some 60 kg a box), two boxes to a stack, in rows in the holds; more on
    the quay by the wagon, waiting for the crane */
 const cargo=[];
 for(const H of barge.holds){
  for(let y=H.y0+1.2;y<=H.y1-1.2;y+=2.1)for(let x=H.x0+1.1;x<=H.x1-1.1;x+=1.6){
   if(h01(seed,x,y,1)<.12)continue;
   const o=this.object(r2(x),r2(y),1.2,.6,.6,'wood',60);o.fixture='crate';o.ammoKg=120;o.cargo=barge.key;cargo.push(o.id);}
 }
 for(let k=0;k<10;k++){const o=this.object(r2(262+(k%5)*1.5),r2(632+Math.floor(k/5)*1.1),1.2,.6,.6,'wood',60);o.fixture='crate';o.ammoKg=120;o.cargo='quay';cargo.push(o.id);}
 /* keel to deck: a laden river barge's two metres of draught under its metre of freeboard (craft.js reads it) */
 barge.cargo=cargo;barge.depth=3;
 out.barge={key:barge.key,deck:barge.deck,holds:barge.holds,objects:barge.objects,cargo,hull:barge,gangway:{x:Q.x-1,y:B.gangway}};
 /* the tug alongside it; the grain barge under the elevator's gallery with its hatches on (one deck: every heightAt on
    the map walks the tops, and nobody boards it) */
 const tug=K.hull(this,A.tug.x0,A.tug.y0,A.tug.x1,A.tug.y1,A.tug.deck,{holds:0,bow:'n',key:'the tug'});
 tug.label='the tug';out.tug={key:tug.key,deck:tug.deck,objects:tug.objects,hull:tug};
 const gb=K.hull(this,A.grainBarge.x0,A.grainBarge.y0,A.grainBarge.x1,A.grainBarge.y1,A.grainBarge.deck,{holds:0,bow:'n',key:'the grain barge'});
 gb.label='the grain barge';out.grainBarge={key:gb.key,deck:gb.deck,holds:gb.holds,objects:gb.objects,hull:gb};
 /* the landing stage (the pristan itself): a steel pontoon a metre over the water, its gangway, the passengers' pavilion */
 const St=A.stage;
 K.deck(this,St.x0,St.y0,St.x1,St.y1,St.deck,{kind:'stage',material:'steel',shape:'bulwark',curbH:.9,key:'the landing stage',gaps:[{side:'e',at:St.gangway-St.y0,w:2.4}]});
 K.deck(this,St.x1,St.gangway-1.2,Q.x,St.gangway+1.2,St.deck,{kind:'gangway',sides:['n','s'],curbH:.9,curbT:.15,shape:'rail',key:'stage gangway'});
 const pav=K.raise(this,{x0:216,y0:775,x1:236,y1:785,kind:'office',storeys:1,front:'e',label:'the landing stage\'s pavilion',use:'office',
  plan:{rooms:[{x0:216,y0:775,x1:230,y1:785,use:'hall',label:'waiting room'},{x0:230,y0:775,x1:236,y1:785,use:'booth',label:'ticket office'}],
   doors:[{room:0,side:'n',at:7},{rooms:[0,1]},{room:1,side:'e',at:5}]},
  roof:{kind:'gable',material:'sheet'},look:{finish:'boards',colour:'#e8e2cf',trim:'#3f6f8f',roof:{colour:'#3f6f8f'},signs:[{side:'w',at:5,z:2.9,w:6,h:.7,text:'ПРИСТАНЬ',colour:'#f2eee2',bg:'#2f5a7a'}]},
  leaves:{share:1,locked:.5}});
 out.buildings.pavilion=pav.id;
 out.landings.push({key:'the landing stage',x:St.x0+2,y:St.gangway,kind:'stage'});
 /* the fuel jetty on piles, the river running under its planks (cold.js lets a swimmer through beneath them; the page
    draws the piles), the pipe along it to the farm, and a ladder at its head: the deck stands two and a half metres over
    the water, more than a man climbs out of a boat or out of the water with nothing to climb by (craft.js, cold.js), and
    a jetty a tanker lies at has a ladder where her crew and a boat's come and go (EST: one, at the head, its rail open
    for it) */
 const J=A.jetty,jm=(J.y0+J.y1)/2;
 const jt=K.deck(this,J.x0,J.y0,J.x1,J.y1,J.deck,{kind:'jetty',sides:['n','s','w'],material:'timber',shape:'piles',key:'the fuel jetty',gaps:[{side:'w',at:jm-J.y0,w:1}]});
 jt.top.piles=true;
 this.ladders.push({x:r2(J.x0-.8),y:jm,top:{x:r2(J.x0+1.6),y:jm},deck:'the fuel jetty'});
 this.dressing.push({k:'ladder',x:J.x0,y:jm,a:Math.PI,h:r2(J.deck-A.river.level)});
 out.landings.push({key:'the fuel jetty',x:r2(J.x0+1.6),y:jm,kind:'ladder'});
 this.dressing.push({k:'pipe',pts:[[J.x0+2,J.y0+1.2,.35],[Q.x+4,J.y0+1.2,.35],[A.fuel.x0+4,J.y0+1.2,.35]],r:.1,c:'#2f3133'});
 /* the crane rails let into the quay's stones, the wagon track on its ballast, the portal cranes (the drawing's frame runs
    along the rails, south; slewed a quarter turn its boom is over the water: the one at the barge is working it) */
 for(const x of A.craneRails)this.dressing.push({k:'rail',x,y:Q.y0+6,x2:x,y2:Q.y1-40,gauge:1.52,flush:true});
 this.dressing.push({k:'rail',x:A.track.x,y:A.track.y0,x2:A.track.x,y2:A.track.y1,gauge:1.52});
 for(const c of A.cranes){const cr=K.crane(this,c.x,c.y,A.craneRails[1]-A.craneRails[0],10.5,{axis:'y',a:Math.PI/2,clear:7,h:11,reach:32,key:'crane '+c.y});
  Object.assign(cr.dressing,{slew:c.slew,legH:7,boom:32});out.cranes.push({x:c.x,y:c.y,key:cr.dressing.key,legs:cr.legs.map((o     )=>o.id)});}
 /* the rake of wagons on the track by the warehouses: box vans and two tank wagons */
 for(let k=0;k<A.wagons.n;k++){const y=A.wagons.y0+k*A.wagons.pitch;const o=this.object(A.track.x,y,3.1,13.8,4.3,'steel',600);o.fixture='wagon';o.clad=true;if(k===2||k===3)o.shape='tank';}

 /* ---- 4. the lower town, the bluff, the upper town, the island ---- */
 const lower=buildLower(this,K,out,seed);
 buildBluff(this,K,out,seed);
 buildUpper(this,K,out,seed);
 buildIsland(this,K,out,seed);
 /* how the decks are drawn (gl-world.js deckLayer reads a top's `deck` and colour `c`; the battle reads neither): the
    hulls and the stage steel, the jetty and the gangways' boards, the quay's edge in the grey of its stone */
 for(const t of this.duelGround.tops){if(t.material==='steel')t.deck='steel';if(t.kind==='quay')t.c='#8d8a82';else if(t.kind==='hold')t.c='#4a4f4f';}
 /* ---- 5. the record ---- */
 record(this,out,lower,seed);
 out.stats.ms=typeof performance!=='undefined'?Math.round(performance.now()-t0):0;
 out.stats.objects=this.objects.length;out.stats.buildings=this.buildings.length;out.stats.roads=this.roads.length;out.stats.zones=this.zones.length;
 out.stats.dressing=this.dressing.length;out.stats.tops=this.duelGround?this.duelGround.tops.length:0;
 this.pristanPlace=out;
 return out;
};

/* ---- plots: a wooden house gable-on to its street, in its yard ------------------------------------------------------

   Plots along one side of a street (side 'n' or 's' of a street along x, 'w' or 'e' of one along y), from `from` to `to`
   along it, `depth` deep: the house set back three metres behind its fence, seven or eight metres across its gable and
   ten to twelve deep (EST: a five-wall log house of the river towns), the yard round and behind it with its board or
   picket fence and its gate beside the house; in it a shed, in some a bath house, a well, a woodpile, a kennel; at the
   back the kitchen garden and a few apple trees. Every choice is a hash of the seed and the plot's place. */
function plots(sim     ,K     ,out     ,seed     ,rd     ,side     ,from     ,to     ,depth     ,o      ){
 o=o||{};
 const made=[],hw=rd.width/2,alongX=Math.abs(rd.points[0][1]-rd.points[1][1])<.01,c=alongX?rd.points[0][1]:rd.points[0][0];
 const sgn=side==='n'||side==='w'?-1:1,front=alongX?(side==='n'?'s':'n'):(side==='w'?'e':'w');
 let a=from;
 while(a<to-16){
  const pw=Math.round((o.w||26)+h01(seed,a,c,3)*(o.dw||10)),b=Math.min(to,a+pw);if(b-a<16)break;
  if(o.skip&&o.skip(a,b)){a=b;continue;}
  const hwid=7+Math.round(h01(seed,a,c,4)),hdep=10+Math.round(h01(seed,a,c,5)*2),set=3,inset=2+Math.round(h01(seed,a,c,6)*3);
  const near=c+sgn*(hw+1),houseNear=c+sgn*(hw+1+set),far=c+sgn*(hw+1+depth);
  const u0=a+inset,u1=u0+hwid,p0=Math.min(houseNear,houseNear+sgn*hdep),p1=Math.max(houseNear,houseNear+sgn*hdep);
  const hb     =alongX?{x0:u0,x1:u1,y0:p0,y1:p1}:{y0:u0,y1:u1,x0:p0,x1:p1};
  const yb     =alongX?{x0:a+.5,x1:b-.5,y0:Math.min(near,far),y1:Math.max(near,far)}:{y0:a+.5,y1:b-.5,x0:Math.min(near,far),x1:Math.max(near,far)};
  for(const k of ['x0','x1','y0','y1']){hb[k]=Math.round(hb[k]);yb[k]=Math.round(yb[k]);}
  const kind=o.kind?o.kind(a,b):'izba';
  const spec     ={...hb,kind,front,label:kind==='izba'?'a wooden house':'a house',use:'home',
   yard:{...yb,fence:o.fence||(h01(seed,a,c,7)<.7?'boards':'picket'),gate:{side:front,w:3},shed:h01(seed,a,c,8)<.65,banya:h01(seed,a,c,9)<(o.banya!=null?o.banya:.35),
    well:h01(seed,a,c,10)<.3,kennel:h01(seed,a,c,11)<(o.dogs!=null?o.dogs:.4)}};
  if(kind!=='izba'){spec.material=o.material||'brick';spec.storeys=1;}
  let bld=null;
  try{bld=K.raise(sim,spec);}catch(e){bld=null;}
  if(bld){
   made.push({b:bld,yard:yb,street:rd.key,front});
   /* the kitchen garden and the apple trees at the back of the yard (an orchard is a grove: trees.js grows it) */
   const back=alongX?{x:(yb.x0+yb.x1)/2,y:side==='n'?yb.y0+5:yb.y1-5}:{x:side==='w'?yb.x0+5:yb.x1-5,y:(yb.y0+yb.y1)/2};
   if(h01(seed,a,c,12)<.75)sim.zones.push({type:'grove',x:r2(back.x+(h01(seed,a,c,13)-.5)*6),y:r2(back.y),r:r2(2.6+h01(seed,a,c,14)*1.4),orchard:true});
   /* washing on a line in a yard here and there */
   if(h01(seed,a,c,15)<.3){const lx=(yb.x0+yb.x1)/2,ly=(yb.y0+yb.y1)/2+(alongX?sgn*-4:0),lx2=alongX?lx:lx+sgn*-4;
    sim.dressing.push(alongX?{k:'laundry',x:lx-3,y:ly,x2:lx+3,y2:ly,posts:true,z:1.9}:{k:'laundry',x:lx2,y:ly-3,x2:lx2,y2:ly+3,posts:true,z:1.9});}
  }
  a=b;
 }
 return made;
}

/* ---- the lower town ------------------------------------------------------------------------------------------------ */
function buildLower(sim     ,K     ,out     ,seed     ){
 const A=PLACE,L     ={plots:[]},road=(key     )=>sim.roads.find((r     )=>r.key===key),D=(rec     )=>sim.dressing.push(rec);
 /* the grain elevator: ten silos of concrete, the head house with its stair, the galleries over the silos and to the
    quay over the grain barge */
 const E=A.elevator;
 for(const x of E.silos.xs)for(const y of E.silos.ys)K.silo(sim,x,y,E.silos.r,E.silos.h);
 const head=K.raise(sim,{...E.head,kind:'elevator',height:E.head.h,front:'w',label:'the grain elevator'});
 out.buildings.elevator=head.id;
 D({k:'conveyor',x:E.head.x0+2,y:(E.head.y0+E.head.y1)/2,z:20,x2:242,y2:(E.head.y0+E.head.y1)/2-6,z2:14});
 D({k:'conveyor',x:E.head.x0+10,y:E.head.y0,z:30,x2:E.head.x0+10,y2:E.silos.ys[0]-4,z2:32.5,w:2,h:2.2});
 /* the warehouses: brick, two storeys, halls in bays, the loading platform and the doors on the quay side; the one by the
    barge raised for real (DESIGN 7.3), half its doors open for the work */
 A.warehouses.forEach((w,i)=>{
  const b=K.raise(sim,{x0:w.x0,y0:w.y0,x1:w.x1,y1:w.y1,kind:'warehouse',front:'w',storeys:2,upper:w.raise?'raise':'shell',platform:{side:'w',depth:2,h:1.1},
   label:'warehouse '+(i+1),leaves:w.raise?{share:.6,locked:.3}:{share:1,locked:1,solid:1,deadbolt:1},
   look:{signs:[{side:'w',at:(w.y1-w.y0)/2,z:5.2,w:7,h:1,text:'СКЛАД '+(i+1),colour:'#efe9dc',bg:'#5a3a2e'}]}});
  out.buildings.warehouses.push(b.id);
 });
 /* the port office: three storeys, brick and render, the clock over its door */
 const po=K.raise(sim,{...A.portOffice,kind:'office',front:'n',storeys:3,upper:'raise',label:'the port office',
  look:{finish:'render',colour:'#d9c79a',signs:[{side:'n',at:22,z:7.6,w:1.2,h:1.2,text:'XII',colour:'#1f1f1f',bg:'#efeae0'},{side:'n',at:15,z:3.3,w:7,h:.8,text:'ПОРТ',colour:'#efeae0',bg:'#2f4a6a'}]}});
 out.buildings.portOffice=po.id;
 /* the port's wall with its gate (the road to the ramp), the wall down its side under the bluff, the fence at its back */
 const W=A.portWall;
 K.wall(sim,[[W.x0,W.y],[W.x1,W.y]],'brick',2.4,.38,[{x:W.gate,y:W.y,w:7}]);
 K.wall(sim,[[W.x1,330],[W.x1,W.y]],'brick',2.4,.38,[]);
 K.fence(sim,[[356,328],[W.x1,328]],'corrugated',2,{gaps:[{x:510,y:328,w:7}]});
 /* the canteen at the gate and the customs house beside it */
 out.buildings.canteen=K.raise(sim,{...A.canteen,kind:'canteen',front:'n',label:'the canteen',look:{signs:[{side:'n',at:20,z:3.1,w:6,h:.7,text:'СТОЛОВАЯ',colour:'#efe9dc',bg:'#7a3f30'}]}}).id;
 out.buildings.customs=K.raise(sim,{...A.customs,kind:'office',storeys:2,front:'n',label:'the customs house'}).id;
 /* the fuel farm: four tanks of diesel in their bund (fuelKg is what burns: EST a third full), the pump house, its fence */
 const F=A.fuel;
 for(const [x,y] of F.tanks){const t=K.silo(sim,x,y,F.r,F.h,{material:'steel',hp:900});t.fixture='fuel tank';t.fuelKg=550000;}
 const berm=(x     ,y     ,w     ,d     )=>{const o=sim.object(x,y,w,d,1.6,'sand',2000);o.fixture='bund';return o;};
 const bx0=F.x0+4,bx1=F.x1-12,by0=F.y0+4,by1=F.y1-12,bm=(bx0+bx1)/2;
 berm(bm,by0,bx1-bx0,2.2);berm(bx0,(by0+by1)/2,2.2,by1-by0);berm(bx1,(by0+by1)/2,2.2,by1-by0);
 berm((bx0+bm-4)/2,by1,bm-4-bx0,2.2);berm((bm+4+bx1)/2,by1,bx1-bm-4,2.2);
 out.buildings.pumpHouse=K.raise(sim,{...F.pump,kind:'shed',material:'brick',front:'s',label:'the pump house',use:'work'}).id;
 K.fence(sim,[[F.x0,F.y0],[F.x1,F.y0],[F.x1,F.y1],[F.x0,F.y1],[F.x0,F.y0]],'chain',2,{gaps:[{x:F.x1,y:240,w:5},{x:F.x0,y:(A.jetty.y0+A.jetty.y1)/2,w:2}]});
 /* the boatyard: its fence, the slipway into the water, boats on their cradles, the workshop, the watchman's hut */
 const Y=A.boatyard;
 K.fence(sim,[[Y.x0,Y.y0],[Y.x1,Y.y0],[Y.x1,Y.y1],[Y.x0,Y.y1]],'boards',2,{gaps:[{x:Y.x1,y:110,w:4}]});
 for(const y of [Y.slip.y0+9,Y.slip.y1-9])D({k:'rail',x:248,y,x2:300,y2:y,gauge:1.52});
 for(const [x,y,w,l,h,m] of [[322,64,4,15,2.6,'wood'],[350,62,3.4,11,2.2,'wood'],[380,66,5,19,3.2,'steel'],[340,118,3,9,2,'wood'],[372,122,2.6,7,1.8,'wood']]       ){
  const o=sim.object(x,y,l,w,h,m,m==='steel'?900:220,.7);o.fixture='hull';o.tint=m==='steel'?'#5a4a42':'#6a7a6e';
  for(const s of [-1,1]){const c=sim.object(r2(x+s*l*.3),y,.4,w*.8,.7,'wood',80);c.furniture='stand';}}
 out.buildings.boatyard=K.raise(sim,{x0:330,y0:150,x1:360,y1:170,kind:'shed',material:'clad',front:'s',label:'the boatyard\'s workshop',use:'work',doors:[{side:'s',at:8,w:3.2},{side:'s',at:22,w:1.2}]}).id;
 out.buildings.watchHut=K.raise(sim,{x0:404,y0:100,x1:412,y1:106,kind:'guardhouse',front:'e',label:'the watchman\'s hut'}).id;
 for(let k=0;k<4;k++){const o=sim.object(290+k*9,150,6,1.4,1.4,'wood',160);o.fixture='woodpile';}
 L.boatyardFence={x0:Y.x0+1,y0:Y.y0+1,x1:Y.x1-1,y1:Y.y1-1};
 out.landings.push({key:'the slipway',x:262,y:(Y.slip.y0+Y.slip.y1)/2,kind:'slipway'});
 /* the port's yard: timber stacked, containers, pallets: what a river port keeps */
 for(let k=0;k<10;k++){const x=420+(k%5)*26,y=360+Math.floor(k/5)*60+(h01(seed,k,1,20)-.5)*10;const o=sim.object(r2(x),r2(y),8,2.2,r2(2+h01(seed,k,2,21)),'wood',200);o.fixture='woodpile';}
 for(let k=0;k<9;k++){const x=430+(k%3)*30,y=520+Math.floor(k/3)*34;const o=sim.object(x,y,6.1,2.45,2.6,'steel',300);o.fixture='container';o.clad=true;o.tint=['#7a3f30','#3f5f7a','#5a6a4a','#8a7a3a'][Math.floor(h01(seed,x,y,22)*4)];}
 for(let k=0;k<14;k++)D({k:'pallet',x:r2(560+h01(seed,k,3,23)*70),y:r2(400+h01(seed,k,4,24)*250),a:r2(h01(seed,k,5,25)*3)});
 /* hooded lamps on poles along the quay, coils of rope, tyres for fenders */
 for(let y=110;y<790;y+=60)D({k:'lamp',v:1,x:270,y,a:Math.PI});
 for(let y=130;y<780;y+=47)D({k:'rope',x:253.5,y:r2(y+h01(seed,y,1,26)*6),r:.4});
 for(let y=150;y<790;y+=120)D({k:'tyres',x:254,y:y+5});
 /* the riverside settlement: wooden houses in their yards, north of the port and south of it (DESIGN 7.3, EST 45-60) */
 const nl=road('north lane'),nl2=road('north lane 2'),sl=road('south lane'),ss=road('stage street');
 const lane=(a     ,b     )=>a<478&&b>462;
 L.plots.push(...plots(sim,K,out,seed,nl,'n',432,646,38));
 L.plots.push(...plots(sim,K,out,seed,nl,'s',432,646,40));
 L.plots.push(...plots(sim,K,out,seed,nl2,'n',432,646,36));
 L.plots.push(...plots(sim,K,out,seed,ss,'n',300,610,36,{skip:lane}));
 L.plots.push(...plots(sim,K,out,seed,ss,'s',300,610,40,{skip:lane}));
 L.plots.push(...plots(sim,K,out,seed,sl,'n',300,646,36,{skip:(a     ,b     )=>lane(a,b)||a<582&&b>540}));
 /* the church with its bell tower and its graves, the bath house, the shop */
 const C=A.church;
 out.buildings.church=K.raise(sim,{x0:C.x0,y0:C.y0,x1:C.x1,y1:C.y1,kind:'church',front:'w',label:'the church of the river people',look:{finish:'brick'}}).id;
 out.buildings.churchBelfry=K.raise(sim,{...C.belfry,kind:'belfry',height:C.belfry.h,storeyH:6,front:'s',label:'the church\'s bell tower'}).id;
 for(let k=0;k<6;k++)D({k:'cross',x:r2(C.x1+3+(k%2)*2.4),y:r2(C.y0+2+Math.floor(k/2)*6),a:Math.PI,v:h01(seed,k,6,27)<.5?1:0});
 out.buildings.bath=K.raise(sim,{...A.bath,kind:'bath',front:'n',label:'the bath house'}).id;
 out.buildings.lowerShop=K.raise(sim,{...A.shop,kind:'merchant',storeys:1,use:'shop',front:'s',label:'the shop',
  look:{signs:[{side:'s',at:10,z:2.9,w:5,h:.6,text:'ПРОДУКТЫ',colour:'#f0ead8',bg:'#3f5f4a'}]}}).id;
 /* willows along the bank south of the quay and north of the boatyard; reeds at the water's edge between the beaches */
 for(let y=812;y<1000;y+=20+h01(seed,y,1,28)*14){if(y>836&&y<846)continue;sim.zones.push({type:'grove',x:r2(274+h01(seed,y,2,29)*14),y:r2(y),r:r2(3+h01(seed,y,3,30)*3),willow:true});}
 for(let y=846;y<900;y+=9)D({k:'reeds',x:r2(256.5+h01(seed,y,4,31)*1.5),y,r:2.2});
 for(let y=4;y<44;y+=14)sim.zones.push({type:'grove',x:r2(270+h01(seed,y,5,32)*10),y:r2(y+4),r:r2(3+h01(seed,y,6,33)*2.5),willow:true});
 return L;
}

/* ---- the bluff ------------------------------------------------------------------------------------------------------ */
function buildBluff(sim     ,K     ,out     ,seed     ){
 const A=PLACE,St=A.stair;
 /* the long wooden stair from the landing stage's street to the boulevard: drawn on the slope, the slope its walk */
 K.stair(sim,St.a,St.b,St.w,{style:'timber'});
 out.stairs.push({key:'the bluff stair',a:St.a,b:St.b});
 /* groves of birch and willow on the slope, small and of varied size and never a ring: clumps of overlapping zones,
    kept off the stair, the ramp's cutting and the two paths */
 const clear=(x     ,y     ,r     )=>Math.abs(y-St.a.y)<r+5||Math.abs(y-A.ramp.y)<r+20||Math.abs(y-560)<r+3||Math.abs(y-390)<r+3;
 for(let y=12;y<990;y+=22+h01(seed,y,1,40)*18){
  const x=662+h01(seed,y,2,41)*64,r=3+h01(seed,y,3,42)*5;
  if(clear(x,y,r))continue;
  sim.zones.push({type:'grove',x:r2(x),y:r2(y),r:r2(r),bluff:true});
  if(h01(seed,y,4,43)<.6){const a=h01(seed,y,5,44)*6.28,x2=x+DM.cos(a)*r*.9,y2=y+DM.sin(a)*r*.9,r3=r*(.55+h01(seed,y,6,45)*.4);
   if(!clear(x2,y2,r3))sim.zones.push({type:'grove',x:r2(x2),y:r2(y2),r:r2(r3),bluff:true});}
 }
 /* stumps where the slope was cut for firewood */
 for(let k=0;k<12;k++)sim.dressing.push({k:'stumps',x:r2(668+h01(seed,k,7,46)*60),y:r2(40+k*80+h01(seed,k,8,47)*30),r:2,n:4});
}

/* ---- the island ------------------------------------------------------------------------------------------------------ */
function buildIsland(sim     ,K     ,out     ,seed     ){
 const A=PLACE,I=A.island,O=I.op;
 /* willow belts along its shore and clumps across it, never over the meadow nor in front of the post's eyes; reeds along
    the water */
 for(let y=10;y<995;y+=16+h01(seed,y,1,50)*12){
  if(y>I.meadow.y0-12&&y<I.meadow.y1+12||y>I.sandbar.y0-6)continue;
  if(y>70)sim.zones.push({type:'grove',x:r2(102+h01(seed,y,2,51)*10),y:r2(y),r:r2(3+h01(seed,y,3,52)*3.5),willow:true});
  if(h01(seed,y,4,53)<.35&&y>80)sim.zones.push({type:'grove',x:r2(20+h01(seed,y,5,54)*60),y:r2(y+6),r:r2(3+h01(seed,y,6,55)*4),willow:true});
 }
 for(let y=20;y<990;y+=11){if(y>I.meadow.y0&&y<I.meadow.y1)continue;sim.dressing.push({k:'reeds',x:r2(116.5+h01(seed,y,7,56)*2),y,r:2});}
 /* the observation post: a dugout of logs and earth at the island's north end, looking up the main channel; two men of
    the garrison in it with a field telephone (the men are the mission's; this is their hole) */
 for(const [dx,dy,w,d] of [[0,-2.6,6.4,1],[-2.7,0,1,4.4],[2.7,0,1,4.4],[1.8,2.6,2.8,1]]){const o=sim.object(O.x+dx,O.y+dy,w,d,1.1,'sand',1500);o.fixture='sandbags';}
 const roof=sim.object(O.x,O.y-.4,6.4,4.6,.5,'wood',400,1.1);roof.fixture='sandbags';roof.label='the dugout\'s roof';
 out.op={key:'island',name:'the island OP',x:O.x,y:O.y+.6,face:{x:O.x-120,y:O.y-260},men:2,radio:true,phone:true,dugout:{x0:O.x-3,y0:O.y-3,x1:O.x+3,y1:O.y+3}};
 /* the fishermen's hut, their skiffs drawn up, nets drying */
 out.buildings.fishHut=K.raise(sim,{...I.hut,kind:'shed',material:'wood',front:'e',label:'the fishermen\'s hut',use:'store',leaves:{share:1,locked:.2}}).id;
 for(const [x,y] of [[112,590],[113,612]]){const o=sim.object(x,y,1.3,4.2,.7,'wood',90);o.fixture='hull';o.tint='#5f6e63';}
 sim.dressing.push({k:'net',x:80,y:603,w:2.4,d:1.4,a:0},{k:'net',x:99,y:596,w:2,d:1.2,a:.4});
 out.landings.push({key:'the fishermen\'s landing',x:116,y:600,kind:'beach'},{key:'the island\'s meadow',x:116,y:430,kind:'beach'},{key:'the sandbar',x:118,y:950,kind:'beach'});
}

/* ---- the upper town ---------------------------------------------------------------------------------------------- */
function buildUpper(sim     ,K     ,out     ,seed     ){
 const A=PLACE,road=(key     )=>sim.roads.find((r     )=>r.key===key),D=(rec     )=>sim.dressing.push(rec);
 /* -- the boulevard along the bluff's edge: poplars, benches and bins, hooded lamps dark in the blackout, the war
       memorial, the rotunda -- */
 const Bv=A.boulevard;
 for(let y=Bv.y0+6;y<Bv.y1;y+=11){
  /* the lawn kept open for a landing zone (y 604-676), and the memorial's, the stair's and the ramp's clearings */
  if(y>604&&y<676||Math.abs(y-A.stair.b.y)<8||Math.abs(y-Bv.memorial.y)<10||Math.abs(y-A.ramp.y)<14||Math.abs(y-Bv.rotunda.y)<9)continue;
  for(const x of [Bv.x0+3,Bv.x1-3])sim.zones.push({type:'grove',x:r2(x+(h01(seed,x,y,60)-.5)),y:r2(y),r:1.6,poplar:true});
 }
 for(let y=Bv.y0+14;y<Bv.y1;y+=36){if(y>596&&y<684)continue;
  for(const x of [Bv.x0+11,Bv.x1-11]){const b=sim.object(x,y,.6,1.8,.85,'wood',40);b.fixture='bench';const bn=sim.object(x,y+1.6,.5,.5,.9,'steel',40);bn.fixture='bin';}
  D({k:'lamp',v:0,x:Bv.x1-7,y:y+18,a:Math.PI});}
 const mem=sim.object(Bv.memorial.x,Bv.memorial.y,4,4,5.5,'concrete',3000);mem.fixture='monument';mem.label='the war memorial';
 /* the rotunda: eight columns round its floor (the dome over them is not drawn yet) */
 for(let k=0;k<8;k++){const a=k/8*Math.PI*2,o=sim.object(r2(Bv.rotunda.x+DM.cos(a)*4.2),r2(Bv.rotunda.y+DM.sin(a)*4.2),.45,.45,4.2,'concrete',600);o.fixture='pole';o.shape='column';}
 /* -- the bastion: the battery's guns in their pits, the command post in the old fort building, the billet, the
       magazine under its earth, the gate -- */
 const Bs=A.bastion,guns=[];
 for(const [x,y] of Bs.guns){const g=K.gun(sim,x,y,'w',{calibre:122});guns.push({x,y,id:g.gun.id});}
 const cp=K.raise(sim,{...Bs.cp,kind:'fort',front:'n',label:'the battery\'s command post',use:'office'});
 const billet=K.raise(sim,{...Bs.billet,kind:'fort',use:'billet',front:'s',label:'the battery\'s billet'});
 const bunker=K.raise(sim,{...Bs.bunker,kind:'fort',front:'e',label:'the magazine',use:'store',plan:{rooms:[{...Bs.bunker,use:'store',label:'the magazine'}],doors:[{room:0,side:'e'}]},
  leaves:{share:1,locked:1,solid:1,deadbolt:1},roof:{kind:'flat',material:'gravel',parapet:.2}});
 const bk0=Bs.bunker;
 for(const [x,y,w,d] of [[bk0.x0-1.6,(bk0.y0+bk0.y1)/2,2.4,bk0.y1-bk0.y0+5],[(bk0.x0+bk0.x1)/2,bk0.y0-1.6,bk0.x1-bk0.x0,2.4],[(bk0.x0+bk0.x1)/2,bk0.y1+1.6,bk0.x1-bk0.x0,2.4]]){
  const o=sim.object(x,y,w,d,2.6,'sand',4000);o.fixture='berm';o.fabric='bank';}
 out.buildings.batteryPost=cp.id;out.buildings.batteryBillet=billet.id;out.buildings.magazine=bunker.id;
 out.battery={guns,post:{b:cp.id,x:r2(cp.x),y:r2(cp.y)},billet:billet.id};
 /* -- the garrison: its wall and gate, the barracks (two storeys, raised for real), the headquarters, the vehicle park -- */
 const G=A.garrison;
 K.wall(sim,[[G.x0,G.y0],[G.x1,G.y0],[G.x1,G.y1],[G.x0,G.y1],[G.x0,G.y0]],'brick',2.4,.38,[{x:G.gate,y:G.y1,w:7},{x:G.x0,y:200,w:3}]);
 const bk=K.raise(sim,{...G.barracks,kind:'barracks',front:'s',storeys:2,upper:'raise',gateEnd:'end1',label:'the barracks'});
 const hq=K.raise(sim,{...G.hq,kind:'office',front:'s',storeys:2,label:'the headquarters',look:{finish:'render',colour:'#c8c0a8'}});
 out.buildings.barracks=bk.id;out.buildings.hq=hq.id;
 /* four lorries with box bodies (drawn as their boxes for now), the bowser, the jeep; the lorry the duty section takes is
    the one Life brings out of the park's open end */
 const lorries=[];
 for(let k=0;k<4;k++){const o=sim.object(982+k*10,222,2.5,7.2,2.9,'steel',260);o.shape='container';o.carBody=true;o.tint='#4f5a45';o.lorry=true;lorries.push({x:o.x,y:o.y,id:o.id});}
 {const o=sim.object(1024,221,2.5,8,3.1,'steel',260);o.fixture='bowser';o.fuelKg=6000;o.tint='#4f5a45';}
 {const o=sim.object(1036,224,1.8,4,2,'steel',200);o.fixture='car';o.carBody=true;o.tint='#4f5a45';}
 out.vehicles={park:{x:1000,y:250,a:-Math.PI/2},lorries};
 /* -- the school: a platoon billeted in it, its yard (a landing zone) -- */
 const Sc=A.school;
 out.buildings.school=K.raise(sim,{x0:Sc.x0,y0:Sc.y0,x1:Sc.x1,y1:Sc.y1,kind:'school',use:'billet',storeys:2,front:'n',label:'the school'}).id;
 K.fence(sim,[[Sc.yard.x0,Sc.yard.y0],[Sc.yard.x0,Sc.yard.y1],[Sc.yard.x1,Sc.yard.y1],[Sc.yard.x1,Sc.yard.y0]],'picket',1.2,{gaps:[{x:Sc.yard.x0,y:(Sc.yard.y0+Sc.yard.y1)/2,w:4}]});
 /* -- the market square: the covered hall, the trading rows, the merchants' houses round it (raised for real on the
       square's west and south: shops below, the family over them) -- */
 const Sq=A.square;
 out.buildings.market=K.raise(sim,{...Sq.hall,kind:'market',front:'s',label:'the market hall',look:{signs:[{side:'s',at:40,z:5,w:10,h:1.1,text:'РЫНОК',colour:'#efe9dc',bg:'#7a3f30'}]}}).id;
 /* the trading rows (торговые ряды): one long range of one storey, a shop a bay with its own door on the arcade (one
    room each: a row of lock-up shops, not houses; nine houses' plans were three times the pieces) */
 const TRADE=['ХЛЕБ','ОБУВЬ','ТКАНИ','ЧАСЫ','АПТЕКА','СКОБЯНЫЕ','КНИГИ','ОВОЩИ','РЫБА','МОЛОКО'];
 const Rw=Sq.rows,bays=[15,15,15,15,14,15,15,15,15],rooms=[],signs=[];
 for(let i=0,x=Rw.x0;i<bays.length;x+=bays[i],i++){rooms.push({x0:x,y0:Rw.y0,x1:x+bays[i],y1:Rw.y1,use:'shop',label:'a shop'});
  signs.push({side:'s',at:x-Rw.x0+bays[i]/2,z:2.8,w:5,h:.55,text:TRADE[i%TRADE.length],colour:'#f2eee2',bg:'#3f5f4a'});}
 out.buildings.rows=[K.raise(sim,{...Rw,kind:'merchant',storeys:1,use:'shop',front:'s',label:'the trading rows',
  plan:{rooms,doors:rooms.map((r,i)=>({room:i,side:'s'}))},look:{finish:'render',colour:'#e8dcae',signs}}).id];
 const merchants       =[],SHOP=['МАГАЗИН','ПАРИКМАХЕРСКАЯ','СБЕРКАССА','ЧАЙНАЯ','ТОРГ'];
 const merchant=(x0     ,y0     ,x1     ,y1     ,front     ,raise     )=>{const b=K.raise(sim,{x0,y0,x1,y1,kind:'merchant',storeys:2+(h01(seed,x0,y0,61)<.3?1:0),use:'shop',front,upper:raise?'raise':'shell',label:'a merchant\'s house',
  look:{signs:[{side:front,at:(front==='n'||front==='s'?x1-x0:y1-y0)/2,z:3,w:6,h:.6,text:SHOP[Math.floor(h01(seed,x0,y0,62)*SHOP.length)],colour:'#f2eee2',bg:'#5a3a2e'}]}});merchants.push(b.id);return b;};
 merchant(818,568,846,592,'e',true);merchant(818,598,846,622,'e',true);merchant(818,628,846,652,'e',false);merchant(818,668,846,692,'e',false);
 for(const x of [858,892,926,958])merchant(x,698,x+26,711,'n',x<900);
 for(const y of [552,586,620,654,688])merchant(997,y,1021,y+(y===688?20:28),'w',false);
 out.buildings.merchants=merchants;
 /* lindens round the square, benches under them, two kiosks */
 for(let x=Sq.x0+6;x<=Sq.x0+80;x+=17){sim.zones.push({type:'grove',x,y:Sq.y0+5,r:1.5,linden:true});sim.zones.push({type:'grove',x,y:Sq.y1-6,r:1.5,linden:true});}
 for(let k=0;k<6;k++){const b=sim.object(865+k*13,Sq.y1-11,1.8,.6,.85,'wood',40);b.fixture='bench';}
 K.kiosk(sim,948,580,{label:'a newspaper kiosk'});K.kiosk(sim,948,594,{label:'a tobacco kiosk'});
 /* the market's open stalls between the trading rows and the hall, their awnings over the counters */
 for(let k=0;k<5;k++)for(const y of [574,588])K.stall(sim,864+k*15,y,874+k*15,y+2.4,{colour:['#7a3f30','#3f5f4a','#c9b04a','#2f5a7a','#8a6a49'][(k+(y>580?2:0))%5]});
 D({k:'busstop',x:900,y:714,a:-Math.PI/2});D({k:'billboard',x:983,y:706,a:-Math.PI/2,w:5,h:2.6});D({k:'poster',x:Sq.hall.x0,y:620,a:Math.PI,z:1.3});
 /* -- the cathedral, white, its bell tower and its gilt onion, the churchyard behind its wall -- */
 const Ct=A.cathedral;
 out.buildings.cathedral=K.raise(sim,{x0:Ct.x0,y0:Ct.y0,x1:Ct.x1,y1:Ct.y1,kind:'church',front:'s',label:'the cathedral',roof:{kind:'barrel',material:'sheet'},look:{finish:'render',colour:'#f1efe8',roof:{colour:'#4f7a58'}}}).id;
 out.buildings.cathedralBelfry=K.raise(sim,{...Ct.belfry,kind:'belfry',height:Ct.belfry.h,storeyH:7,front:'s',label:'the cathedral\'s bell tower',look:{roof:{kind:'onion',material:'copper',colour:'#c9a64b'}}}).id;
 K.wall(sim,[[Ct.yard.x0,Ct.yard.y0],[Ct.yard.x1,Ct.yard.y0],[Ct.yard.x1,Ct.yard.y1],[Ct.yard.x0,Ct.yard.y1],[Ct.yard.x0,Ct.yard.y0]],'brick',1.4,.45,[{x:1075,y:Ct.yard.y1,w:4},{x:Ct.yard.x0,y:480,w:3}]);
 for(let k=0;k<10;k++)D({k:'cross',x:r2(1102.5-(k%2)*2.5),y:r2(456+k*6.5),a:Math.PI,v:1});
 for(const [x,y] of [[1048,450],[1102,450],[1048,528],[1102,528]])sim.zones.push({type:'grove',x,y,r:2.2,linden:true});
 /* -- the administration (three storeys, raised for real), the post office and telegraph (the exchange), the hotel -- */
 out.buildings.admin=K.raise(sim,{...A.admin,kind:'office',storeys:3,upper:'raise',front:'n',label:'the district administration',look:{finish:'render',colour:'#e3d6a8',signs:[{side:'n',at:40,z:3.4,w:14,h:1,text:'РАЙИСПОЛКОМ',colour:'#efe9dc',bg:'#7a2f28'}]}}).id;
 out.buildings.telegraph=K.raise(sim,{...A.telegraph,kind:'office',storeys:2,front:'n',label:'the post office and telegraph',look:{signs:[{side:'n',at:20,z:3.2,w:9,h:.8,text:'ПОЧТА ТЕЛЕГРАФ',colour:'#efe9dc',bg:'#2f4a6a'}]}}).id;
 out.buildings.hotel=K.raise(sim,{...A.hotel,kind:'office',storeys:3,front:'n',label:'the hotel',look:{finish:'render',colour:'#d8a9a0',signs:[{side:'n',at:20,z:3.2,w:9,h:.8,text:'ГОСТИНИЦА',colour:'#efe9dc',bg:'#5a3a2e'}]}}).id;
 for(let x=878;x<948;x+=14)sim.zones.push({type:'grove',x,y:772,r:1.6,linden:true});
 /* -- the battery commander's house: one storey of brick and an attic, a merchant's house of the common type; his study
       with the safe (THE BOOK), the yard with the dog and the shed; his street's other houses raised for real -- */
 const Cm=A.commander;
 out.buildings.commanderHouse=K.raise(sim,{x0:Cm.x0,y0:Cm.y0,x1:Cm.x1,y1:Cm.y1,kind:'merchant',storeys:1,use:'home',front:'s',material:'brick',label:'the battery commander\'s house',
  roof:{kind:'gable',material:'sheet'},look:{finish:'brick'},leaves:{share:1,locked:1,solid:1,deadbolt:1},
  yard:{...Cm.yard,fence:'boards',gate:{side:'s',w:3},kennel:true,shed:true,well:false,woodpile:true}}).id;
 const street=[];
 street.push(K.raise(sim,{x0:1176,y0:696,x1:1198,y1:712,kind:'merchant',storeys:2,use:'home',upper:'raise',front:'s',label:'a merchant\'s house'}).id);
 street.push(K.raise(sim,{x0:1140,y0:728,x1:1162,y1:744,kind:'merchant',storeys:2,use:'home',upper:'raise',front:'n',label:'a merchant\'s house'}).id);
 street.push(K.raise(sim,{x0:1176,y0:728,x1:1196,y1:742,kind:'house',storeys:1,use:'home',front:'n',label:'a house',
  yard:{x0:1174,y0:727,x1:1206,y1:770,fence:'boards',gate:{side:'n',w:3},kennel:true,shed:true}}).id);
 street.push(K.raise(sim,{x0:1210,y0:696,x1:1230,y1:710,kind:'house',storeys:1,use:'home',front:'s',label:'a house',
  yard:{x0:1206,y0:668,x1:1240,y1:711,fence:'boards',gate:{side:'s',w:3},shed:true}}).id);
 out.buildings.commanderStreet=street;
 /* -- streets of houses: merchants' houses (two storeys, the upper one a shell) on the cathedral and market streets, a
       brick house of one storey between them with its garden beside it; brick houses further out -- */
 const homes       =[];
 const rowOf=(rd     ,side     ,from     ,to     ,kinds     ,o      )=>{
  o=o||{};const hw=rd.width/2,alongX=Math.abs(rd.points[0][1]-rd.points[1][1])<.01,c=alongX?rd.points[0][1]:rd.points[0][0];
  const sg=side==='n'||side==='w'?-1:1,front=alongX?(side==='n'?'s':'n'):(side==='w'?'e':'w');
  let a=from;
  while(a<to-11){
   const kind=kinds[Math.floor(h01(seed,a,c,71)*kinds.length)],m=kind==='merchant';
   /* a merchant's house sixteen to twenty-two metres along its street and thirteen deep; a house eleven to fourteen by
      ten or eleven (EST, the river towns' brick houses of the last century) */
   const w=Math.round(m?16+h01(seed,a,c,70)*6:11+h01(seed,a,c,70)*3),b=Math.min(to,a+w);if(b-a<11)break;
   if(o.skip&&o.skip(a,b)){a=b+2;continue;}
   const dep=m?13:10+Math.round(h01(seed,a,c,72)),set=(rd.pave||0)+1,near=c+sg*(hw+set),far=near+sg*dep;
   const fp=alongX?{x0:a,x1:b,y0:Math.round(Math.min(near,far)),y1:Math.round(Math.max(near,far))}:{y0:a,y1:b,x0:Math.round(Math.min(near,far)),x1:Math.round(Math.max(near,far))};
   const spec     ={...fp,kind,front,use:'home',label:m?'a merchant\'s house':'a house'};
   if(m)spec.storeys=2;
   try{homes.push(K.raise(sim,spec).id);}catch(e){}
   /* the gap to the next: a passage, or a garden of a house's width */
   a=b+(m?2+Math.round(h01(seed,a,c,73)*3):6+Math.round(h01(seed,a,c,74)*8))+(o.gap||0);
  }
 };
 const cs=road('cathedral street'),ms=road('market street'),ss=road('south street'),qs=road('square street'),cms=road('commander street'),bks=road('barracks street');
 rowOf(cs,'n',818,986,['merchant','merchant','house']);
 rowOf(cs,'n',996,1126,['merchant','house']);
 rowOf(cs,'s',818,986,['merchant','house','merchant']);
 rowOf(cs,'s',1136,1266,['house','merchant']);
 rowOf(ms,'n',818,986,['merchant','house']);
 rowOf(ms,'n',996,1040,['merchant']);
 rowOf(ms,'s',1136,1266,['house','merchant','house'],{w:20});
 rowOf(ss,'n',818,866,['house']);
 rowOf(ss,'s',818,1266,['house','house','merchant'],{w:20,dw:10,gap:8});
 rowOf(qs,'e',730,820,['merchant','house'],{w:20});
 rowOf(bks,'s',1136,1266,['house','merchant'],{skip:(a     ,b     )=>a<1260&&b>1180});
 rowOf(cms,'e',330,430,['house'],{w:22});
 out.townHomes=homes;
 /* wooden houses in their yards in the north-east and along the far lanes */
 const gl=road('garden lane'),el=road('east lane'),fl=road('far lane'),up=[];
 const lanes=(a     ,b     )=>a<1278&&b>1262||a<1418&&b>1402;
 up.push(...plots(sim,K,out,seed,gl,'n',1136,1496,40,{dogs:.5,skip:lanes}));
 up.push(...plots(sim,K,out,seed,gl,'s',1136,1262,40,{dogs:.5,banya:.3}));
 up.push(...plots(sim,K,out,seed,gl,'s',1278,1402,40,{dogs:.5,banya:.3}));
 up.push(...plots(sim,K,out,seed,el,'e',196,296,36,{kind:()=>'house',material:'brick',banya:.1}));
 up.push(...plots(sim,K,out,seed,fl,'e',196,296,36,{dogs:.5,banya:.3}));
 out.upperPlots=up;
 /* -- the panel blocks: six five-storey khrushchyovkas in their yards, the kindergarten, the lock-up garages -- */
 const blocks=[];
 for(const [x0,y0] of A.panels){
  const b=K.raise(sim,{x0,y0,x1:x0+A.panelW,y1:y0+A.panelD,kind:'flats',front:'s',label:'a block of flats'});
  blocks.push(b.id);
  const roofZ=b.kit&&b.kit.wallTop||14;
  for(let k=0;k<3;k++)D({k:'aerial',x:x0+10+k*20,y:y0+A.panelD/2,z:r2(roofZ),roof:true,h:2.4});
  D({k:'dish',x:x0+33,y:y0+A.panelD,a:Math.PI/2,z:5.8});
  D({k:'laundry',x:x0+12,y:y0+A.panelD+14,x2:x0+20,y2:y0+A.panelD+14,posts:true,z:1.9});
  for(let k=0;k<2;k++){const b2=sim.object(x0+15+k*30,y0+A.panelD+5,1.8,.6,.85,'wood',40);b2.fixture='bench';}
  for(let k=0;k<4;k++)sim.zones.push({type:'grove',x:x0+6+k*16,y:y0+A.panelD+22,r:2.2,birch:true});
 }
 out.buildings.flats=blocks;
 out.buildings.kindergarten=K.raise(sim,{...A.kindergarten,kind:'school',storeys:2,use:'school',front:'n',label:'the kindergarten'}).id;
 out.buildings.garages=K.raise(sim,{...A.garages,kind:'garage',front:'n',label:'lock-up garages'}).id;
 /* street lamps along the main road (dark: the town is blacked out; their light is power.js's) and the town's telephone
    line on its own poles along the far side: wires a pilot keeps his rotor clear of (jtac.js reads them) */
 for(let x=800;x<1500;x+=40)D({k:'lamp',v:0,x,y:712.5,a:Math.PI/2});
 for(let x=810;x<1490;x+=45){const x2=Math.min(1498,x+45);D({k:'pole',x,y:729.5,v:1,h:8});D({k:'wire',x,y:729.5,z:7.6,x2,y2:729.5,z2:7.6,n:2,sp:.4});out.wires.push({x0:x,y0:729.5,x1:x2,y1:729.5,h:7.6});}
}

/* ---- the record (DESIGN 7.6): what the missions, the planner and the garrison's life read ----------------------- */
function record(sim     ,out     ,lower     ,seed     ){
 const A=PLACE,b=(id     )=>sim.buildings[id],door=(B     )=>{const d=(B.doors||[]).find((q     )=>q.exterior);return d?{x:d.x,y:d.y}:{x:B.x,y:B.y};};
 const ang=(dx     ,dy     )=>Math.round(DM.atan2(dy,dx)*1000)/1000;
 /* the guard: its room at the barracks' gate end; the posts in the order the corporal walks them round (the barracks,
    the fort, down the stair to the port gate, the quay, the fuel farm); the patrols and what worries each */
 const bk=b(out.buildings.barracks),gr=(bk.rooms||[]).find((r     )=>r.use==='guard');
 const guardroom={b:bk.id,x:r2(gr?(gr.x0+gr.x1)/2:bk.x),y:r2(gr?(gr.y0+gr.y1)/2:bk.y)};
 const posts=[
  {key:'barracks gate',name:'the barracks gate post',x:A.garrison.gate+9,y:A.garrison.y1+4,face:ang(0,1),men:1,phone:true},
  {key:'fort gate',name:'the fort gate post',x:A.bastion.x1+7,y:A.bastion.gate+10,face:ang(1,0),men:1,phone:true},
  {key:'stair',name:'the stair post',x:A.stair.b.x+6,y:A.stair.b.y+5,face:ang(-1,0),men:1,phone:true},
  {key:'port gate',name:'the port gate post',x:A.portWall.gate+6,y:A.portWall.y+6,face:ang(0,1),men:1,phone:true},
  {key:'quay',name:'the quay post',x:290,y:614,face:ang(-1,0),men:2,phone:true,
   /* (By their own light 7.422) on a mast, nine metres up: the wagons on the quay's line are 4.3 m high and stand six metres from
      it, and from the head of a five-metre pole a light laid on the river lit their sides and half the water */
   light:{x:291,y:614,z:9,I:150000,half:.1,arc:1.05}},
  {key:'fuel farm',name:'the fuel farm post',x:A.fuel.x1+6,y:244,face:ang(-1,0),men:1,phone:true}
 ];
 for(const p of posts){out.posts[p.key]={x:p.x,y:p.y};
  /* a ring of sandbags waist high to a man kneeling, open behind (airfield.js's posts); the quay's searchlight on a post */
  const fx=DM.cos(p.face),fy=DM.sin(p.face),across=Math.abs(fx)>.5;
  const o=sim.object(r2(p.x+fx*1.6),r2(p.y+fy*1.6),across?.7:3.6,across?3.6:.7,1.1,'sand',600);o.fixture='sandbags';
  /* (By their own light 7.422: the lamp that turns is drawn, lamp-draw.ts, and no drum that does not) */
  if(p.light&&!(sim.constructor.beamModel&&sim.constructor.beamModel.on))sim.dressing.push({k:'searchlight',x:p.light.x,y:p.light.y,z:4.6,a:p.face});}
 const rounds=[
  {key:'river patrol',name:'the river patrol',worries:[{x:282,y:66},{x:418,y:40},{x:270,y:826},{x:272,y:926},{x:262,y:790},{x:462,y:752},{x:560,y:874},{x:640,y:960}],every:[45,90],men:2},
  {key:'town patrol',name:'the town patrol',worries:[{x:1150,y:690},{x:1300,y:740},{x:1120,y:530},{x:1040,y:520},{x:900,y:580},{x:780,y:700},{x:1220,y:360}],every:[45,90],men:2}
 ];
 /* the barracks: the arms room's door, the billets (the barracks, the platoon in the school), the musters on the
    parade ground */
 const ar=bk.armsRoom,ad=ar&&bk.doors[ar.door];
 const musters={default:{x:1010,y:172},'1 SECTION':{x:994,y:166},'2 SECTION':{x:1010,y:166},'3 SECTION':{x:1026,y:166},'DUTY SECTION':{x:1040,y:180}};
 const barracks={b:bk.id,armsRoom:{door:ad?{x:ad.x,y:ad.y}:door(bk)},billets:[{b:bk.id},{b:out.buildings.school}],sections:3,sectionSize:9,musters};
 const hqB=b(out.buildings.hq);
 /* the battery: its command post, guns, billet, the targets registered on the ways to the water, and where its own HE
    must never fall (the port and the barge, the upper town, the river people's houses) */
 const battery={post:out.battery.post,guns:out.battery.guns.map((g     )=>({x:g.x,y:g.y})),billet:{b:out.battery.billet,men:15},launchers:[{kind:'old',tubes:2}],
  targets:[
   {key:'DF1',name:'the backwater above the quay',x:182,y:150,axis:{x:0,y:1},width:110},
   {key:'DF2',name:'the island\'s meadow',x:62,y:430,axis:{x:0,y:1},width:90},
   {key:'DF3',name:'the beaches',x:272,y:880,axis:{x:0,y:1},width:110},
   {key:'DF4',name:'the slipway',x:262,y:62,axis:{x:0,y:1},width:60},
   {key:'DF5',name:'the backwater below the stage',x:182,y:900,axis:{x:0,y:1},width:110},
   {key:'DF6',name:'the ramp',x:700,y:720,axis:{x:1,y:0},width:60}],
  own:[{x:280,y:600,r:160},{x:1000,y:560,r:420},{x:520,y:860,r:130}],missions:6,choirMissions:3};
 /* the work on the quay: the crane over the barge, the wagon, the gangway, the hooded lamps, the dockers, the barge's
    watchman on its deck */
 const work={at:{x:262,y:A.barge.gangway},crane:{x:out.cranes[1].x,y:out.cranes[1].y},wagon:{x:A.track.x,y:A.wagons.y0+A.wagons.pitch*(A.wagons.n-1)},gangway:out.barge.gangway,
  lamps:[{x:262,y:606,z:5},{x:262,y:646,z:5},{x:281,y:626,z:5}],dockers:8,watchman:{x:240,y:652}};
 /* the town: every home a household (several in a block of flats), the officers who sleep at home, the yard dogs at
    their kennels, the boatyard's two loose inside its fence, the fuel farm's on its chain */
 const homes       =[],dogs=[];
 const homeOf=(B     ,size      ,phone      ,beds      )=>{const h     ={b:B.id};if(size)h.size=size;if(phone!=null)h.phone=phone;if(beds)h.beds=beds;homes.push(h);return h;};
 for(const p of lower.plots.concat(out.upperPlots||[])){homeOf(p.b);const k=p.b.yard&&p.b.yard.kennel;if(k)dogs.push({x:k.x,y:k.y,chain:3.5,home:p.b.id,kennel:{x:k.x,y:k.y}});}
 for(const id of (out.townHomes||[]).concat(out.buildings.commanderStreet||[],out.buildings.merchants||[])){const B=b(id);homeOf(B);
  const k=B.yard&&B.yard.kennel;if(k)dogs.push({x:k.x,y:k.y,chain:3.5,home:B.id,kennel:{x:k.x,y:k.y}});}
 for(const id of out.buildings.flats||[]){const B=b(id),ups=(B.storeyPlan||[]).slice(1);
  /* a household on each landing of one section (EST: ten households a block in the battle; the rest of the block's
     sleepers are out of reach of anything the battle does) */
  for(let s=0;s<ups.length;s++)for(const side of [0,1]){const beds=(ups[s].beds||[]).filter((q     ,i     )=>i%4===side).slice(0,2).map((q     )=>({x:q.x,y:q.y,a:q.a||0,room:q.room}));
   if(beds.length)homeOf(B,beds.length+1,h01(seed,id,s*2+side,81)<.4,beds);}
 }
 const cmd=b(out.buildings.commanderHouse);
 homeOf(cmd,3,true);
 const ck=cmd.yard&&cmd.yard.kennel;if(ck)dogs.push({x:ck.x,y:ck.y,chain:3.5,home:cmd.id,kennel:{x:ck.x,y:ck.y},size:.75});
 const fence=lower.boatyardFence;
 dogs.push({x:300,y:120,chain:null,fence,watch:true,size:.7},{x:380,y:100,chain:null,fence,watch:true,size:.65});
 dogs.push({x:A.fuel.x1-6,y:236,chain:6,garrison:true,kennel:{x:A.fuel.x1-6,y:236},size:.7});
 /* the company commander lives in a merchant's house on the cathedral street; the battery commander at home */
 const cc=(out.townHomes||[]).map(b).find((B     )=>B.kind==='merchant'&&B.y<445)||b(out.townHomes[0]);
 out.buildings.companyCommanderHouse=cc.id;
 const tg=b(out.buildings.telegraph);
 out.life={
  guard:{guardroom,posts,rounds},
  barracks,
  hq:{b:hqB.id,x:r2(hqB.x),y:r2(hqB.y)},
  battery,
  work,
  phones:{exchange:{b:tg.id,x:r2(tg.x),y:r2(tg.y)},lines:[bk.id,hqB.id,out.buildings.batteryPost,out.buildings.portOffice,out.buildings.admin,cmd.id]},
  musters,
  vehicles:out.vehicles,
  edges:{east:{x:A.W-3,y:720}},
  /* the ways to the water the duty officer blocks (DESIGN 5.6): the stair's foot, the ramp's foot, the port gate, the
     beach (Life reads `water`; the top-level `blocks` are our side's cordon) */
  water:[{key:'the stair foot',x:614,y:836},{key:'the ramp foot',x:648,y:726},{key:'the port gate',x:510,y:712},{key:'the beach',x:286,y:826}],
  siren:{x:r2(hqB.x),y:r2(hqB.y)},
  refuge:{x:1075,y:540},
  drones:{base:{x:r2(hqB.x+16),y:r2(hqB.y+24)}},
  homes,officers:[{key:'batteryCommander',home:cmd.id},{key:'companyCommander',home:cc.id}],dogs,
  kennels:dogs.filter(d=>d.kennel).map(d=>d.kennel),
  lights:{search:posts.filter(p=>p.light).map(p=>({post:p.key,...p.light})),work:work.lamps},
  /* the island's observation post keeps its own two men all night: the corporal's relief cannot walk to it */
  ops:[out.op]
 };
 /* the plots, for the ground's painter (pristan-fx.js): each yard, its house and the side its street is on */
 out.plots=lower.plots.concat(out.upperPlots||[]).map((p     )=>({b:p.b.id,yard:p.yard,front:p.front}));delete out.upperPlots;
 /* where our boats can put men ashore, and where an aircraft can land (rotors.ts rotorClear checks the disc) */
 out.landings.push({key:'the north beach',x:262,y:823,kind:'beach'},{key:'the south beach',x:262,y:924,kind:'beach'});
 out.lzs=[{key:'square',name:'the market square',x:964,y:632,r:18},{key:'boulevard',name:'the boulevard\'s lawn',x:770,y:640,r:16},
  {key:'school',name:'the school\'s yard',x:1222,y:350,r:15},{key:'island',name:'the island\'s meadow',x:64,y:430,r:34}];
 /* where a cordon holds the ways into the battery commander's street (THE BOOK's blocks) */
 out.blocks=[{key:'main road east',x:1250,y:720,road:'main road'},{key:'main road west',x:1060,y:720,road:'main road'},
  {key:'commander street north',x:1130,y:600,road:'commander street'},{key:'commander street south',x:1130,y:820,road:'commander street'}];
}
})();
