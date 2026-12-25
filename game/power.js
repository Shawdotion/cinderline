/* GENERATED from src/power.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Senses 2.7 — power, and the light it makes.

   At night the dark was a constant and the only light on the field was a flare. A town is not like
   that. It has a distribution network strung along its streets on poles — a feeder coming in from
   the substation, spans of line from pole to pole, a transformer can on every few poles stepping it
   down for the houses round it, a lamp on most poles — and what that network is doing decides where
   a man standing in the street can be seen from.

   Light is a quantity here, in lux, and it adds the way light adds: a street under a lamp gets forty
   lux under the pole and a few lux thirty metres off; a room with a bulb burning in it is lit inside
   and throws a patch of light out through each window and door; a parachute flare two hundred metres
   up puts one or two lux over a circle a few hundred metres across; a burning house lights the whole
   street. What the eye makes of it is not linear, so every consumer — perception, the flare drill, the
   route-finder, the renderer — goes through one mapping from lux to the visibility level the rest of
   the simulation already used (night .28, dusk .65, day 1).

   THE NETWORK IS A TREE, and it fails like one. Break a lamp and that lamp is out. Cut the service to
   a house and the house is dark. Put a burst under a transformer and every lamp and house it feeds
   goes out — the fuse on that branch blows. Drop a span of the main line on the ground and the whole
   feeder trips at the substation: everything goes dark, the recloser tries it a second later, the
   lights come back, the fault is still there, it trips again, and after three tries it locks out and
   the district stays dark. A lightning strike near a line does the same without anything being broken,
   and the lights come back. Where the grid is already down, a few places run their own generators.

   How much of this there is — a village with a lamp on every other pole, a factory belt with
   floodlights over the yards — is a setting (`S.settings.power`, 0 none to 3 dense, or seeded from the
   map style), and so is the state it is in (`S.settings.grid`: intact, patchy, failing, down, or
   seeded). A shattered village gets a failing grid with half its lamps smashed; a burnt town gets
   none at all.

   Everything that places or breaks the network draws on its own random stream, or on a hash of the
   thing and the moment: building it never moves the battle's dice. What men DO about the light —
   staying out of it, shooting out a lamp that has their street lit, switching off the room they have
   moved into — is behaviour, and changes the battle the way behaviour does.

   The photometric figures (a street luminaire of about two thousand candela, a 100 W bulb of about a
   hundred and fifty, a floodlight of eight thousand, flares of thirty thousand to half a million) are
   a plausible band, not a lighting engineer's survey of any real street. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const setup=P.setup,step=P.step,blast=P.blast,updateProjectiles=P.updateProjectiles,
      routeCost=P.routeCost,drill=P.drillSection,firePlan=P.firePlan,strike=P.stormGroundStrike,
      lightning=P.lightningStrike;

const POWER     ={
 /* The eye. Lux at which the old constants sit: a moonlit night is about a twentieth of a lux and
    daylight a couple of thousand; the level is logarithmic between them. */
 nightLux:.05,dayLux:2000,
 /* Pole spacing along a street, metres, and how many poles in each carry a lamp, by density. */
 density:[null,{pole:44,lamp:2,xfmr:4,flood:0},{pole:34,lamp:1,xfmr:4,flood:1},{pole:27,lamp:1,xfmr:3,flood:2}],
 styleDensity:{'FACTORY BELT':2,'RAIL QUARTER':2,'WALLED DISTRICT':2,'SHATTERED VILLAGE':1,'OPEN FIELDS':1,'WOODLAND':0,'BURNT TOWN':1},
 /* (The country's name 7.302) Country laid from a world (country-scale.js) has no district style: its grid is its
    places'. A place is lit as its kind is (its size: a village 1, a town 2, a city 3, the densities above), and the
    window as its buildings are, each counting once: the mean size over them, rounded; no building in the window, no
    street lit. Its state follows how knocked about its buildings are, the share ruined: up to each bound, the table
    the districts as ruined as that drew from. */
 placeCondition:[[.1,['intact','patchy','failing']],[.35,['patchy','failing','intact']],[.7,['failing','patchy','down']],[Infinity,['down','down','failing']]],
 /* The state the network is in: share of lamps already broken, share of spans already down, share
    of rooms with a light left burning, and whether the mains is there at all. */
 conditions:{
  intact: {broken:.05,cut:0,  rooms:.2, mains:true, flicker:.04,lvOut:0,  mvOut:0},
  patchy: {broken:.25,cut:.06,rooms:.12,mains:true, flicker:.1, lvOut:.12,mvOut:.05},
  failing:{broken:.45,cut:.14,rooms:.06,mains:true, flicker:.2,brownout:true,lvOut:.3,mvOut:.15},
  down:   {broken:.6, cut:.3, rooms:0,  mains:false,flicker:0,  lvOut:.5, mvOut:.3}
 },
 /* (The grid 7.303) cut is the share of spans the old network starts with cut; the grid as built (power-grid.ts) starts
    with a share of its low-voltage circuits out (lvOut) and of its fused branches (mvOut), each by a cut span with its
    fuse gone: a street or two dark in a patchy town, not the town dark past its first cut. */
 styleCondition:{'FACTORY BELT':['patchy','intact','failing'],'RAIL QUARTER':['patchy','failing','intact'],
  'WALLED DISTRICT':['intact','patchy','patchy'],'SHATTERED VILLAGE':['failing','patchy','down'],
  'OPEN FIELDS':['patchy','intact','failing'],'WOODLAND':['patchy','failing','down'],'BURNT TOWN':['down','down','failing']},
 /* Sources: candela straight down (or along the beam), height, colour of the light. */
 source:{
  street:{I:2000,z:7,cut:.45,colour:[1,.72,.42]},            // high-pressure sodium: orange
  flood: {I:8000,z:5.5,cut:.45,half:.62,colour:[.93,.96,1]}, // metal halide: blue-white
  room:  {I:150,z:2.6,cut:.4,colour:[1,.86,.62]},            // a bulb: warm
  work:  {I:3000,z:2.4,cut:.45,colour:[.95,.97,1]},          // a military work light on a stand
  genset:{I:3500,z:4.5,cut:.45,half:.8,colour:[.95,.97,1]},
  /* (Town lights 7.332) a shop's lit sign over its front: a box of opal sheet with tubes behind it, candela square to its
     face (EST: two square metres at 250 cd/m2, the usual brightness of a lit sign by night) */
  sign:  {I:500,z:2.7,cut:.45,colour:[1,.95,.86]},
  /* a motorway's lighting column (decks.ts stands them): a 250 W sodium lantern on each arm, 12 m up (EST: 28,000 lm
     from the lamp, the cut-off beam's peak 9,300 cd by the street lamp's own law) */
  column:{I:9300,z:12,cut:.45,colour:[1,.72,.42]}
 },
 /* (Town lights 7.332) A STREET LANTERN BY ITS BUILD. The lamp is an arc tube that shines all round. The housing over
    it has a reflector, which turns what goes up back down as the beam the network always had (I cos^1.6 about the
    lantern's own axis), a rim that hides the arc from above, perhaps a glass bowl under the rim, and a bracket that
    tilts the whole head out over the road. What a build is (EST throughout, from the usual drawings of road lanterns):
      arc     how far the arc hangs below the rim (m), rim the rim's half width (m): the arc is seen directly from every
              direction within 90 degrees + atan(arc / rim) of the lantern's axis
      mirror  the share of the light meeting the reflector that it sends down
      bowl    the share of the light passing the bowl that it scatters, as a lit surface would; pass what it lets through
      tilt    the head's tilt on its bracket (rad)
    'flat' is the lantern the network had: all of its light by the reflector through flat glass, level, 0.8 of the
    lamp's own (lor), nothing above its level. The others have the same lamp: a lantern's lamp gives its flat build's
    lumens over lor. */
 lantern:{
  lor:.8,p:1.6,
  flat:null,
  bowl:{arc:0,rim:.15,mirror:.8,bowl:.08,pass:.9,tilt:.175},     // a shallow bowl, the arc at the rim, ten degrees up
  deep:{arc:.04,rim:.14,mirror:.8,bowl:.1,pass:.88,tilt:.26}     // a deep bowl with the lamp hanging in it, fifteen degrees
 },
 /* Which lantern a street has, all of one street's alike: the shares of deep, bowl and flat by how built up the place
    is (density 1 to 3: a village keeps its old lanterns longest. EST) */
 lanternShare:[null,[.5,.35,.15],[.25,.45,.3],[.1,.4,.5]],
 /* (Town lights 7.332) SHOPS. A building that keeps hours and has a public front room (town-kinds.ts: a kind's `hours`,
    and the room its programme marks '>'; build-kit.ts: use 'shop') lights that room while it is open to the lux its
    trade is kept at (`room`, by what the room is. EST, after the usual practice: a shop 300, a supermarket's or a
    chemist's floor 500, a dining room 150, a bar 80; a living room has 50 to 100), by lamps that put `use` of their
    light on the floor, one fitting to every `per` square metres. After closing, one shop in `night` leaves a bulb
    burning (EST). A share `sign` of them has a lit sign over the front: opal sheet with tubes behind it, `cdm2`
    candela a square metre of face (EST), `signH` tall and `signW` of the front wide, lit while the shop is open and
    from dusk until `signOff` (a time switch: seconds of the day. EST). `hours` is what a shop keeps where its kind
    gives none. */
 /* (Town lights 7.332) the switch: false leaves every lantern cut off flat, no shop lit by its hours, no sign and no
    motorway column lit, as the edition before (for a before-and-after frame; brands.ts and town-kinds.ts have their own) */
 town:true,
 paneClear:true,   // clear glass passes the lamps' light on the ground map (false: as the editions before)
 /* a drawn lamp post as a lamp of the battle (P.yardLights): near, the network's own lamp within this of its head
    is the post's lamp (m); reach, how far its cable runs to a pole of the network, else to the feed (m, EST) */
 yard:{near:3,reach:120,street:10},
 shop:{use:.5,per:9,night:.3,
  room:{shop:300,'sales floor':500,'front store':500,'bar room':80,'dining room':150,lobby:200,reception:200,'waiting room':150},
  trade:{coffee:200,diner:150,grill:150,pizza:150,bank:200,supermarket:500,hardware:500,pharmacy:500},
  sign:.5,signHouse:1,cdm2:300,signH:.6,signW:.6,signOff:23*3600,hours:[9*3600,18*3600]},
 /* A lamp head is about the size of a football; a transformer can a little bigger. */
 bakeFloor:.06,             // lux below which a source is not baked (subtracted, so its pool fades out)
 headR:.32,xfmr:{r:.36,h:.9,z:5.4,hp:60},
 /* A wooden pole takes a lot of fragments before it comes down: it is felled by a near-direct hit.
    The line on it is another matter — a burst under a span cuts the conductors more often than not. */
 poleHp:420,lampHp:4,serviceHp:40,
 /* Faults. */
 reclose:[1.2,2.5],        // seconds the feeder is off before each reclose
 lockout:3,                // trips before it stays off
 /* (The grid 7.303) a recloser counts its trips afresh once it has stayed closed this long, seconds (EST: 30 to 90) */
 recloseReset:60,
 shortChance:.7,           // (the old network) a dropped span that shorts to earth rather than just opening; the network
                           // as built asks what its pieces draw where they lie (power-grid.ts gridLineDown)
 surge:{near:30,far:1600,chance:.35,  // lightning (the old strike, Lightning strikes' switch off): metres from a line within which a strike trips it
  /* (Lightning strikes) what a wood-pole distribution line's insulation holds before it flashes over to earth (its critical
     flashover voltage, kV; EST: 150-300 with the wood in the path). A stroke on the line itself always flashes it over. */
  cfo:200,lineH:7.5},
 /* Behaviour. */
 switchOff:[3,8],          // seconds after soldiers come into a lit room before one of them puts it out
 shootOut:{range:55,great:450,lux:3,every:6,shots:6},
 lightPath:2.2,            // route cost per metre of lit ground, per unit of level above the night
 lightCover:6              // cover score per unit of level above the night
};
S.powerModel=POWER;
/* Living 1 (LIVING-PLAN §2.8): light worked out again only where the structures changed (relightRegion, below). The
   switch, the self-check (on in the tests: every regional re-bake is compared with a whole one, raster, patches, lux
   and level, to the bit) and what it did. Off: every re-bake is whole, as in 6.1. */
const LIGHTS={on:true,check:false,regional:0,full:0,rebaked:0,kept:0,cells:0};
S.lightFastModel=LIGHTS;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('lightFastModel'))L.push('lightFastModel');}

/* ---- photometry --------------------------------------------------------------------------------- */

const LN10=CinderDMath.ln(10),SPAN=CinderDMath.ln(POWER.dayLux/POWER.nightLux)/LN10;
/* Lux to the level the simulation's perception has always used: 0.28 at the old night's 0.05 lux, 1 by day, even in the
   logarithm between. (As dark as it is 7.421) A night is its own sky's now (night-light.ts) and most are darker than that: under
   0.05 lux the level goes on down, even in the logarithm again, to nought at 2.5e-5 lux, a wood under a whole sky of
   cloud. The marks the battle's rules read (a lit street .45, a room to see by .74) are above it and stay as they were. */
const DEEP=3.3;                  // powers of ten from the old night down to no light at all
const deep=()=>!!(S.nightLit&&S.nightLit());
function level(E     ){
 const l=CinderDMath.ln(Math.max(E,1e-6)/POWER.nightLux)/LN10;
 return l<0&&deep()?.28*clamp(1+l/DEEP,0,1):.28+.72*clamp(l/SPAN,0,1);
}
function luxOf(L     ){
 if(L<.28&&deep())return POWER.nightLux*Math.pow(10,(clamp(L/.28,0,1)-1)*DEEP);
 return POWER.nightLux*Math.pow(10,(clamp(L,.28,1)-.28)/.72*SPAN);
}
S.lightLevel=level;S.luxOfLevel=luxOf;
/* The sky's own light: this battle's own sky, where it has one (night-light.ts skyLight), else the time of day's figure. */
P.ambientLux=function(){
 const sky=S.skyLight?S.skyLight(this):null;
 if(sky)return sky.lux;
 const tod=S.environmentOptions?.timeOfDay||{day:1,dusk:.65,night:.28};
 return luxOf(tod[this.timeOfDay]??1);
};

function stream(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
function hash(a     ,b     ,c     ){
 let h=Math.imul((a|0)^0x7feb352d,0x846ca68b)^Math.imul((b|0)+0x9e3779b9,0x85ebca6b)^Math.imul((c|0)+0x165667b1,0xc2b2ae35);
 h^=h>>>16;h=Math.imul(h,0x21f0aaad);h^=h>>>15;h=Math.imul(h,0x735a2d97);h^=h>>>15;return(h>>>0)/4294967296;
}

/* ---- the occlusion raster ------------------------------------------------------------------------

   Light is blocked by walls and gets out through windows and doors. The segment test the rounds use
   would say so exactly, but a street lamp lights three thousand cells and a district has fifty lamps.
   So the solid geometry is laid on a half-metre raster once, each cell holding at most two solid
   bands of height (a window cell: the sill below, the lintel above, and the gap between them), and a
   ray of light is a march through it. Rebuilt when things are knocked down. */
const RC=.5;
/* One more solid band of height a..b in cell k of raster R: the cell's bands depend on the order structures are laid
   in, which is the order of this.objects, whether the raster is built whole or patched (relightRegion). */
function bandAdd(R     ,k     ,a     ,b     ){
 if(R.hi1[k]<0){R.lo1[k]=a;R.hi1[k]=b;return;}
 if(a<=R.hi1[k]+.05&&b>=R.lo1[k]-.05){R.lo1[k]=Math.min(R.lo1[k],a);R.hi1[k]=Math.max(R.hi1[k],b);return;}
 if(R.hi2[k]<0){R.lo2[k]=a;R.hi2[k]=b;return;}
 if(a<=R.hi2[k]+.05&&b>=R.lo2[k]-.05){R.lo2[k]=Math.min(R.lo2[k],a);R.hi2[k]=Math.max(R.hi2[k],b);return;}
 /* A third band: close the smaller gap. Conservative — light is stopped rather than let through. */
 R.lo1[k]=Math.min(R.lo1[k],a);R.hi1[k]=Math.max(R.hi1[k],b);
}
/* What a structure lays on the raster: its solid band and the cells it covers, or null for none. */
function rasterBox(sim     ,o     ,w     ,h     ){
 if(o.hp<=0||o.wreck||o.editorRemoved)return null;
 if(o.h<.25)return null;
 /* (Town lights 7.332) a clear pane is no wall to light. Since the panes became things of the battle (Glass and
    windows) each lay on this raster as a solid band from its sill to its head, which shut every glazed window: no lit
    room put any light on the ground outside it. The tenth or so the glass keeps is not taken here. */
 if(o.pane&&o.clear&&POWER.paneClear!==false)return null;
 const b=sim.worldBox?sim.worldBox(o):o,z0=b.z||0,z1=z0+b.h;
 const x0=Math.max(0,Math.floor((b.x-b.w/2)/RC)),x1=Math.min(w-1,Math.floor((b.x+b.w/2-1e-6)/RC));
 const y0=Math.max(0,Math.floor((b.y-b.d/2)/RC)),y1=Math.min(h-1,Math.floor((b.y+b.d/2-1e-6)/RC));
 return{z0,z1,x0,x1,y0,y1};
}
P.buildLightRaster=function(){
 const w=Math.ceil(this.map.w/RC),h=Math.ceil(this.map.h/RC),n=w*h;
 const R=this.power.raster&&this.power.raster.n===n?this.power.raster:{w,h,n,lo1:new Float32Array(n),hi1:new Float32Array(n),lo2:new Float32Array(n),hi2:new Float32Array(n)};
 /* Living 1: where the record of edits was when the structures were read (operations.js gridMark; null with the
    record switched off), taken whether or not the regional re-bake is on, so that it can be switched on in a battle. */
 R.mark=this.gridMark?this.gridMark():null;
 R.lo1.fill(0);R.hi1.fill(-1);R.lo2.fill(0);R.hi2.fill(-1);
 for(const o of this.objects){
  const q=rasterBox(this,o,w,h);if(!q)continue;
  for(let y=q.y0;y<=q.y1;y++)for(let x=q.x0;x<=q.x1;x++)bandAdd(R,y*w+x,q.z0,q.z1);
 }
 R.version=this.gridVersion;R.at=this.time;
 /* W1: the blocks with any band in them are worked out again when next wanted (clearRay). */
 R.occ=null;
 this.power.raster=R;
 return R;
};
/* Does light get from a to b? Marched in quarter metres, skipping the ends. */
P.lightClear=function(a     ,b     ){
 const R=this.power&&this.power.raster;if(!R)return true;
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,len=Math.hypot(dx,dy),n=Math.max(1,Math.ceil(len/.25));
 const inv=1/RC;
 for(let i=1;i<n;i++){
  const t=i/n;
  if(t*len<.3||(1-t)*len<.25)continue;
  const x=a.x+dx*t,y=a.y+dy*t,z=a.z+dz*t;
  const cx=(x*inv)|0,cy=(y*inv)|0;
  if(cx<0||cy<0||cx>=R.w||cy>=R.h)continue;
  const k=cy*R.w+cx;
  if(R.hi1[k]>=0&&z>=R.lo1[k]&&z<=R.hi1[k])return false;
  if(R.hi2[k]>=0&&z>=R.lo2[k]&&z<=R.hi2[k])return false;
 }
 return true;
};

/* ---- building the network ------------------------------------------------------------------------- */

function roadLine(r     ){
 const a=r.points[0],b=r.points[r.points.length-1];
 const vertical=Math.abs(a[0]-b[0])<.5;
 return{vertical,c:vertical?a[0]:a[1],lo:vertical?Math.min(a[1],b[1]):Math.min(a[0],b[0]),hi:vertical?Math.max(a[1],b[1]):Math.max(a[0],b[0]),w:r.width||4.5};
}
P.powerSettings=function(rnd     ){
 const set=S.settings||{};
 /* (The country's name 7.302) on country laid from a world, its places (POWER.placeCondition); the condition is drawn
    the same way from the same stream either way, so what is drawn after it is as before.
    (Live wires 7.305) and a fight of the war's on its own ground: the war's towns and villages in its window, as many of
    their houses ruined as the war has ruined (war-battle.ts localeFor's lots, read as country-scale.ts reads them). The
    war's ground had kept the district style operations.ts drew for a plan it never laid. */
 const war=this.compactLayout==='war'&&S.placesOfLocale?S.placesOfLocale(set.warLocale||this.warLocale):null;
 const places=this.compactLayout==='country'&&this.countryWorld&&this.countryWorld.places||war;
 let n=0,sized=0,ruined=0;
 if(places)for(const p of places){n+=p.buildings;sized+=p.size*p.buildings;ruined+=p.ruined;}
 let density=set.power;
 if(density==null||density==='seeded'||!(+density>=0))density=places?(n?sized/n:0):POWER.styleDensity[this.mapStyle]??1;
 density=clamp(Math.round(+density),0,3);
 /* (Live wires 7.305) the draw is made whether or not the battle names its condition: the network is the place's, laid
    from the draws after this one, and its condition only what state it is in. Skipping the draw when a condition was
    named moved every draw after it by one, and seed 6's 1000 m country laid with its grid named 'intact' was another
    network (11 transformers against 10, span 24 a hundred metres from where the page, which names none, has it). */
 const r=rnd();
 let condition=set.grid;
 if(!POWER.conditions[condition]){
  const share=n?ruined/n:0;
  const table=places?POWER.placeCondition.find((b     )=>share<b[0])[1]:POWER.styleCondition[this.mapStyle]||['patchy','intact','failing'];
  condition=r<.55?table[0]:r<.85?table[1]:table[2];
 }
 return{density,condition};
};
/* No street network — open country, a map with no roads, power set to none — is still a network with
   nothing on it: a side's own lights and generators hang off it (teamLights). */
P.emptyPower=function(density     ,condition     ){
 return this.power={density:density||0,condition:condition||'none',nodes:[],lights:[],spans:[],feeds:[],raster:null,
  lux:null,pen:null,walls:{v:0,was:0,in:null},lw:Math.ceil(this.map.w),lh:Math.ceil(this.map.h),dirty:true,feedDead:true,
  outageUntil:0,trips:0,lockout:false,faults:0,events:[],serial:0,changed:0,brownout:false,poles:0};
};
P.buildPower=function(){
 this.power=null;
 if(!this.map)return null;
 /* A race circuit's road (racing.ts lays it, each run `circuit: true`) is not a street: nobody lives along it and no
    line is strung beside it (a circuit's own power runs underground to its buildings), so it is given no poles. Before,
    each chord of its bends was read as a street along x or y (roadLine) and 35 poles and 18 lamps stood at its edges. */
 /* (The motorway) nor is a motorway, its slip roads or a bridge's span: nobody lives along them and their lighting is
    their own (decks.ts); a street's poles stand clear of the motorway's land */
 const streets=this.roads?this.roads.filter((r     )=>!r.circuit&&r.cls!=='motorway'&&!r.slip&&r.deck==null):[];
 if(!streets.length)return this.emptyPower();
 const rnd=stream(((this.operationSeed||this.seed||1)^0x6a09e667)>>>0);
 const {density,condition}=this.powerSettings(rnd);
 if(!density)return this.emptyPower(0,condition);
 const D     =POWER.density[density],C=POWER.conditions[condition];
 const Pw     =this.power={density,condition,nodes:[],lights:[],spans:[],feeds:[],raster:null,
  lux:null,pen:null,walls:{v:0,was:0,in:null},lw:Math.ceil(this.map.w),lh:Math.ceil(this.map.h),dirty:true,
  outageUntil:0,trips:0,lockout:false,faults:0,events:[],serial:0,changed:0,brownout:!!C.brownout};
 const node=(kind     ,x     ,y     ,z     ,up     ,extra      )=>{const n={id:Pw.nodes.length,kind,x,y,z,up,hp:kind==='pole'?POWER.poleHp:kind==='xfmr'?POWER.xfmr.hp:POWER.serviceHp,
  dead:false,cut:false,live:false,fuse:false,...extra};Pw.nodes.push(n);return n;};
 const light=(kind     ,x     ,y     ,z     ,nodeId     ,extra     )=>{const s=POWER.source[kind];const l={id:Pw.lights.length,kind,x,y,z,node:nodeId,
  I:s.I,colour:s.colour,cut:s.cut,on:true,broken:false,hp:POWER.lampHp,lit:false,patch:null,flicker:0,team:null,lan:null,ox:0,oy:0,shop:false,hours:null,Iopen:0,Ishut:0,open:false,spots:null,...extra};
  Pw.lights.push(l);return l;};
 const inMap=(x     ,y     )=>x>1&&y>1&&x<this.map.w-1&&y<this.map.h-1;
 /* A building on its service: a bulb in each room, some burning, and floodlights over an industrial yard. */
 const dress=(b     ,svc     )=>{
  const occupiedKind=['house','apartment','office','school','courtyard'].includes(b.kind);
  const chance=occupiedKind?C.rooms:C.rooms*.4;
  /* (Glass and windows) its storeys, each the house's height over the ground floor's (interior-light.ts bakes them so):
     hz is a bulb's height over its own floor, storey and sh which floor it is on and how tall they are */
  const ups=Array.isArray(b.upper)?b.upper:[],SH=ups.length?(b.top-.4)/(1+ups.length):0;
  /* (Town lights 7.332) a shop: its front room lit by its hours, and its sign (POWER.shop) */
  const BRD=S.brandOf?S.brandOf(this,b):null,SHP=shopOf(b,BRD),tDay=SHP?dayClock(this):0;
  for(const r of b.rooms){
   if(r.kind==='stairs')continue;
   const g=this.heightAt?.(r.cx,r.cy)||0,hz=Math.min(POWER.source.room.z,(b.ceiling||2.8)-.2);
   const l=light('room',r.cx,r.cy,g+hz,svc.id,{building:b.id,room:r.id,storey:0,hz,sh:SH,
    on:rnd()<chance,rx0:r.x0,ry0:r.y0,rx1:r.x1,ry1:r.y1});
   if(b.ceiling>3)l.I*=4;                      // a hall has more than one bulb
   if(SHP&&r===SHP.room){
    /* its fittings as the one lamp the network knows: the lumens that keep the floor at the room's lux, as the
       candela of a bulb (2.5 pi lumens a candela); and the fittings themselves for the light inside, evenly over
       the ceiling (interior-light.ts takes a room's own lamps) */
    const A=(r.x1-r.x0)*(r.y1-r.y0),n=clamp(Math.round(A/POWER.shop.per),1,12),nx=Math.max(1,Math.round(Math.sqrt(n*(r.x1-r.x0)/Math.max(1,r.y1-r.y0)))),ny=Math.max(1,Math.ceil(n/nx));
    let spots     =null;
    if(!r.lamps){spots=[];for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)spots.push({x:r.x0+(i+.5)/nx*(r.x1-r.x0),y:r.y0+(j+.5)/ny*(r.y1-r.y0),cd:0});r.lamps=spots;}
    Object.assign(l,{shop:true,hours:SHP.hours,Iopen:SHP.lux*A/(POWER.shop.use*2.5*Math.PI),Ishut:hash(b.id,7,0x5109)<POWER.shop.night?l.I:0,spots});
    /* cast on the ground by its fittings and its panes (partsOf): baked as far as the panes' glow is worth, open */
    const fits=spots||r.lamps;
    if(fits&&fits.length){
     l.fit='panel';l.fits=fits.map((s     )=>({x:s.x,y:s.y}));
     let Ig=0;for(const q of paneGlow(this,l,l.Iopen)||[])Ig+=q.I;
     l.far=clamp(Math.sqrt(Math.max(1,Ig/POWER.bakeFloor))*.55,6,52);
    }
    l.on=false;shopSet(l,tDay);(Pw.shops||(Pw.shops=[])).push(l);
   }
  }
  /* its sign. Where the shop has its board (brands.ts) the sign is that board lit from within: every house's (a chain
     lights its name) and POWER.shop.sign of the families'. The lamp is the board's face: as wide and as tall, a hand
     out from the wall, facing the street, its light the board's own colour and as bright as its paint lets through
     (POWER.shop.cdm2 is a white face's: a dark ground with pale letters shows about a third of it). */
  const rec=BRD&&BRD.rec;
  if(SHP&&rec&&hash(b.id,3,0x516e)<(BRD.house?POWER.shop.signHouse:POWER.shop.sign)){
   const fx=Math.round(Math.cos(rec.a)),fy=Math.round(Math.sin(rec.a)),x=rec.x+fx*(rec.d+.02),y=rec.y+fy*(rec.d+.02);
   if(inMap(x,y)){
    const s     =light('sign',x,y,(this.heightAt?.(rec.x,rec.y)||0)+rec.z+rec.h/2,svc.id,{yaw:CinderDMath.atan2(fy,fx),building:b.id,shop:true,hours:SHP.hours,wide:rec.w,
     colour:S.brandLight&&S.brandLight(BRD)||POWER.source.sign.colour});
    s.I=POWER.shop.cdm2*rec.h*rec.w*(S.brandLum?S.brandLum(BRD):1);s.on=false;shopSet(s,tDay);(Pw.shops||(Pw.shops=[])).push(s);rec.lamp=s.id;
   }
  }else if(SHP&&!S.brandOf&&hash(b.id,3,0x516e)<POWER.shop.sign){
   /* (no names here: a build without brands.ts) a plain lit sign over the middle of its front */
   const f=b.front,fx=f==='e'?1:f==='w'?-1:0,fy=f==='s'?1:f==='n'?-1:0;
   if(fx||fy){
    const x=b.x+fx*(b.w/2+.35),y=b.y+fy*(b.d/2+.35),wide=clamp((fx?b.d:b.w)*POWER.shop.signW,1.2,8);
    if(inMap(x,y)){
     const s     =light('sign',x,y,(this.heightAt?.(x,y)||0)+POWER.source.sign.z,svc.id,{yaw:CinderDMath.atan2(fy,fx),building:b.id,shop:true,hours:SHP.hours,wide});
     s.I=POWER.shop.cdm2*POWER.shop.signH*wide;s.on=false;shopSet(s,tDay);(Pw.shops||(Pw.shops=[])).push(s);
    }
   }
  }
  /* (Glass and windows) and a bulb in each room of the storeys over it, under its own ceiling (the next floor's slab,
     0.22 m, under the storey's top): the flats over the shops and the bedrooms upstairs had none, and every window
     over a ground floor was dark at night but those over a lit room, which its light reached through the floors */
  ups.forEach((U     ,i        )=>{for(const r of (U&&U.rooms)||[]){
   if(r.stair||r.kind==='stairs')continue;
   const cx=r.cx??(r.x0+r.x1)/2,cy=r.cy??(r.y0+r.y1)/2,g=this.heightAt?.(cx,cy)||0,hz=Math.min(POWER.source.room.z,SH-.22-.2);
   light('room',cx,cy,g+(i+1)*SH+hz,svc.id,{building:b.id,room:r.id,storey:i+1,hz,sh:SH,
    on:rnd()<chance,rx0:r.x0,ry0:r.y0,rx1:r.x1,ry1:r.y1});
  }});
  /* Floodlights over the yard of an industrial building, on one of its walls.
     (Town lights 7.332) A wall with open ground before it: the face drawn, then the others round from it, and not
     a face that has one. A flood on the party wall of a row hung inside the next house and lit its floor (six of a
     grown town's twenty), and the roof over that floor was drawn lit by it. And a yard is not the street: the
     building's own front (its door and its windows), where a road runs within yard.street metres of it, is left to
     its sign and its windows. A burger bar on a main street had its yard's flood over its front door, 400 lux on
     the pavement; it lights the back door and the alley now. A works set back behind its forecourt lights that. */
  if(D.flood&&['factory','warehouse','station','yard'].includes(b.kind)){
   const count=Math.min(D.flood,1+Math.floor(rnd()*D.flood));let hung=0;
   const front=b.front==='e'?0:b.front==='w'?1:b.front==='s'?2:b.front==='n'?3:-1,reach=POWER.yard?POWER.yard.street:0;
   const street=(x        ,y        ,fx        ,fy        )=>{if(this.onRoad)for(let d=2;d<=reach;d+=2)if(this.onRoad(x+fx*d,y+fy*d))return true;return false;};
   for(let k=0;k<count;k++){
    const f0=(Math.floor(rnd()*4)+k)%4,free=POWER.town!==false&&!!this.buildingAt;let x=0,y=0,fx=0,fy=0,ok=false;
    for(let t=0;t<(free?4:1)&&!ok;t++){
     const face=(f0+t)%4;if(free&&hung&1<<face)continue;
     fx=face===0?1:face===1?-1:0;fy=face===2?1:face===3?-1:0;
     x=b.x+fx*(b.w/2+.4);y=b.y+fy*(b.d/2+.4);
     ok=inMap(x,y)&&(!free||!this.buildingAt(x,y)&&!this.buildingAt(x+fx*4,y+fy*4)&&!(face===front&&street(x,y,fx,fy)));
     if(ok)hung|=1<<face;
    }
    if(!ok)continue;
    light('flood',x,y,(this.heightAt?.(x,y)||0)+POWER.source.flood.z,svc.id,{yaw:CinderDMath.atan2(fy,fx),half:POWER.source.flood.half,building:b.id});
   }
  }
 };
 /* (The grid 7.303) The network laid as one is built (power-grid.ts): lines only where someone is supplied along them,
    a primary and a secondary, transformers placed and rated by their load, fuses that keep a fault to its own
    section, street lamps on the secondary of built-up streets and every building on its own service. With
    S.gridModel.on = false the old network is laid, below. */
 const G=S.gridModel;let lay     =null;
 if(G&&G.on&&this.layGrid){
  for(const b of this.buildings||[])if(b.service!=null)b.service=null;
  lay=this.layGrid(Pw,D,rnd,{node,light,lampZ:(p     )=>POWER.source.street.z+(this.heightAt?.(p.x,p.y)||0),lantern:(road     )=>lanternKey(this,density,road)});
  if(!lay)return this.emptyPower(density,condition);
  for(const b of this.buildings||[])if(b.service!=null)dress(b,Pw.nodes[b.service]);
 }
 if(!lay){
 /* Poles down one side of each street, clear of the carriageway. (Lie of the land) On a drained road they stand on its
    verge, six tenths of the way out, short of the ditch (battlefield.js S.roadBeds.drain): 1.3 m out was in the ditch's
    side, where a pole stood 0.56 m down with its lamp, or was not put up at all. */
 const RB=S.roadBeds,dOn=!!(RB&&RB.drainsOn&&RB.drainOf&&RB.drainsOn(this));
 const lines=streets.map((r     )=>{const L     =roadLine(r);L.verge=dOn&&RB.drainOf(this,r)?RB.drainOf(this,r)[1]:0;return L;}).filter((L     )=>L.hi-L.lo>20);
 const chains       =[];
 lines.forEach((L     ,li     )=>{
  const side=hash(li,7,this.operationSeed|0)<.5?-1:1,off=L.w/2+(L.verge>0?Math.min(1.3,L.verge*.6):1.3);
  const chain=[];
  const n=Math.max(2,Math.round((L.hi-L.lo)/D.pole));
  const step=(L.hi-L.lo)/n,start=L.lo+step*(.25+rnd()*.5);
  for(let t=start;t<L.hi-2;t+=step*(.88+rnd()*.24)){
   const x=L.vertical?L.c+side*off:t,y=L.vertical?t:L.c+side*off;
   if(!inMap(x,y))continue;
   if(this.blocked&&this.blocked(Math.round(x),Math.round(y),.2))continue;
   if(this.motorway&&this.onMotorwayLand&&this.onMotorwayLand(x,y,2))continue;
   chain.push({x,y,line:li,t});
  }
  if(chain.length)chains.push({L,li,poles:chain});
 });
 if(!chains.length)return this.emptyPower(density,condition);
 /* The feeder comes in along the longest street that reaches the edge of the map. */
 const edgeChains       =chains.filter(c=>c.L.lo<3||c.L.hi>(c.L.vertical?this.map.h:this.map.w)-3).sort((a,b)=>(b.L.hi-b.L.lo)-(a.L.hi-a.L.lo));
 const first     =edgeChains[0]||chains[0];
 const feed=node('feed',first.L.vertical?first.poles[0].x:first.L.lo,first.L.vertical?first.L.lo:first.poles[0].y,8,-1);
 Pw.feeds.push(feed.id);
 /* Link the chains into one tree by breadth from the feed: a chain joins at the pole of an already
    connected chain nearest to one of its own poles, which is where two streets cross. */
 const placed=new Set(),polesOf=new Map();
 const addChain     =(c     ,fromNode     ,atIndex     )=>{
  placed.add(c.li);const ids=new Array(c.poles.length);
  /* From the joining pole outwards both ways, so every span hangs off the one before it. */
  const make=(i     ,up     )=>{const p=c.poles[i];const n=node('pole',p.x,p.y,7.5,up,{line:c.li});ids[i]=n.id;return n.id;};
  let up=make(atIndex,fromNode);
  Pw.spans.push({a:fromNode,b:up,underground:!!c.underground});
  let prev=up;for(let i=atIndex+1;i<c.poles.length;i++){const id=make(i,prev);Pw.spans.push({a:prev,b:id});prev=id;}
  prev=up;for(let i=atIndex-1;i>=0;i--){const id=make(i,prev);Pw.spans.push({a:prev,b:id});prev=id;}
  polesOf.set(c.li,ids);
  if(near)joined(ids);
 };
 /* W1 (S.powerScaleModel): each unjoined pole keeps the nearest joined pole as chains are joined, so each pair is
    measured once, not again at every join (75 ms of a 1 km window's network, every pair of poles measured at every
    one of its sixty-odd joins). The search below asked, for each unjoined chain in order, every joined pole in the
    order joined (chain by chain, each chain's poles in their own order) and each of its own poles, and took the
    first pair nearer than any before. So a pole keeps the nearest joined pole, the earlier joined of two as near (one
    measured later replaces it only if strictly nearer); a chain's pair is its nearest pole's, the earlier joined of
    two as near and then the earlier pole; and the pair is the nearest chain's, the earlier of two as near. The same
    distances, the same pair. */
 let near     =null,joinRank=0;
 if(SCALE.on){near=new Map();for(const c of chains){const n=c.poles.length;near.set(c,{d:new Float64Array(n).fill(Infinity),rank:new Float64Array(n),up:new Int32Array(n)});}}
 function joined(ids     ){
  const base=joinRank*65536;joinRank++;
  for(const c of chains){if(placed.has(c.li))continue;const N     =near.get(c),ps=c.poles;
   for(let j=0;j<ids.length;j++){const a     =Pw.nodes[ids[j]];
    for(let i=0;i<ps.length;i++){const p=ps[i],d=Math.hypot(p.x-a.x,p.y-a.y);if(d<N.d[i]){N.d[i]=d;N.rank[i]=base+j;N.up[i]=ids[j];}}}
   SCALE.stats.joins++;}
 }
 addChain(first,feed.id,0);
 for(let guard=0;guard<chains.length*2&&placed.size<chains.length;guard++){
  let best=null,bd=Infinity;
  if(near){
   for(const c of chains){
    if(placed.has(c.li))continue;
    const N=near.get(c);let bi=-1;
    for(let i=0;i<c.poles.length;i++){if(!(N.d[i]<Infinity))continue;if(bi<0||N.d[i]<N.d[bi]||N.d[i]===N.d[bi]&&N.rank[i]<N.rank[bi])bi=i;}
    if(bi>=0&&N.d[bi]<bd){bd=N.d[bi];best={c,i:bi,up:N.up[bi]};}
   }
  }else for(const c of chains){
   if(placed.has(c.li))continue;
   for(const [li,ids] of polesOf)for(const id of ids){const a     =Pw.nodes[id];
    c.poles.forEach((p     ,i     )=>{const d=Math.hypot(p.x-a.x,p.y-a.y);if(d<bd){bd=d;best={c,i,up:id};}});}
  }
  if(!best)break;
  /* Overhead only where two streets' poles actually meet. A street whose poles meet nobody's is fed
     from its own end of the map if it reaches one, and otherwise by a cable under the pavement: not
     strung across the middle of a block. */
  if(bd>24){
   const L=best.c.L,size=L.vertical?this.map.h:this.map.w;
   if(L.lo<3||L.hi>size-3){
    const atLo=L.lo<3,idx=atLo?0:best.c.poles.length-1,p=best.c.poles[idx];
    const f=node('feed',L.vertical?p.x:(atLo?L.lo:L.hi),L.vertical?(atLo?L.lo:L.hi):p.y,8,-1);
    Pw.feeds.push(f.id);addChain(best.c,f.id,idx);continue;
   }
   best.c.underground=true;
  }
  addChain(best.c,best.up,best.i);
 }
 /* Transformers, lamps, floodlights, services. */
 const poles=Pw.nodes.filter((n     )=>n.kind==='pole');
 poles.forEach((p     ,i     )=>{
  if(i%D.xfmr===1||poles.length<4&&i===0)p.xfmr=true;
  if(i%D.lamp===0||hash(p.id,3,11)<.12){
   const L=lines[p.line],ax=L.vertical?(L.c-p.x):0,ay=L.vertical?0:(L.c-p.y),al=Math.hypot(ax,ay)||1;
   /* The lamp on its bracket, a metre and a half out over the road. */
   light('street',p.x+ax/al*1.5,p.y+ay/al*1.5,POWER.source.street.z+(this.heightAt?.(p.x,p.y)||0),p.id,{pole:p.id,lan:lanternKey(this,density,p.line),ox:ax/al,oy:ay/al});
  }
 });
 /* Every building within reach of a transformer is on it; a house stands on its own service. */
 const xfmrs     =poles.filter((p     )=>p.xfmr);
 for(const b of this.buildings||[]){
  if(!b.rooms||!b.rooms.length)continue;
  let best     =null,bd=Infinity;for(const x of xfmrs){const d=Math.hypot(b.x-x.x,b.y-x.y);if(d<bd){bd=d;best=x;}}
  if(!best||bd>70)continue;
  const svc=node('service',b.x,b.y,3,best.id,{building:b.id});
  b.service=svc.id;
  if(b.ruined||b.roofless)svc.dead=true;
  dress(b,svc);
 }
 Pw.poles=poles.length;
 }
 /* The state it is already in. */
 for(const l of Pw.lights){
  if(l.kind==='room')continue;
  if(rnd()<C.broken){l.broken=true;l.hp=0;}
  else if(rnd()<C.flicker)l.flicker=.35+rnd()*.5;
 }
 /* (The grid 7.303) a grid that has been knocked about has had its faults cleared by its own fuses: a share of its
    low-voltage circuits and of its fused branches are out, each with the cut span that took it out (gridState) */
 if(lay)this.gridState(C,rnd);
 else for(const s of Pw.spans){const n     =Pw.nodes[s.b];if(n.kind==='pole'&&rnd()<C.cut)n.cut=true;}
 if(!C.mains){Pw.feedDead=true;
  /* No mains: a few places run their own set, one floodlight and a room or two off it. */
  const yards=(this.buildings||[]).filter((b     )=>b.rooms&&!b.ruined&&['factory','warehouse','office','school','courtyard','station'].includes(b.kind));
  const sets=Math.min(yards.length,density>=2?2:1);
  for(let k=0;k<sets;k++){
   const b=yards[Math.floor(rnd()*yards.length)];if(!b||b.genset)continue;
   const gx=b.x+(b.w/2+1.6)*(rnd()<.5?-1:1),gy=b.y;
   if(!inMap(gx,gy))continue;
   const g=node('genset',gx,gy,1,-1,{building:b.id,fuel:2400+rnd()*3600,hp:90});
   b.genset=g.id;
   light('genset',gx,gy,(this.heightAt?.(gx,gy)||0)+POWER.source.genset.z,g.id,{yaw:CinderDMath.atan2(b.y-gy,b.x-gx)+Math.PI,half:POWER.source.genset.half,building:b.id});
   for(const l of Pw.lights)if(l.kind==='room'&&l.building===b.id&&rnd()<.5){l.node=g.id;l.on=true;}
  }
 }
 this.energise();
 return Pw;
};

/* ---- the current ------------------------------------------------------------------------------ */

/* Which nodes have power. Parents are always created before their children, so one pass in order
   is enough. */
/* Each feeder has its own breaker at the substation, so a second feeder is a second circuit: when
   the other one has locked out, this one carries on. */
P.breakerOf=function(feedId     ){
 const Pw=this.power;
 return(Pw.breakers??={})[feedId]??={trips:0,outageUntil:0,lockout:false,persistent:false};
};
/* The feeder a node is on: up the tree to its root. */
P.feederOf=function(node     ){
 const Pw=this.power;let n=Pw.nodes[node],guard=0;
 /* (The grid 7.303) a house is on its pole; a pole of the secondary only is on its transformer's, up its circuit */
 if(n&&n.kind==='service'&&n.up>=0)n=Pw.nodes[n.up];
 while(n&&n.kind==='pole'&&!n.mv&&n.lvUp>=0&&guard++<4000)n=Pw.nodes[n.lvUp];
 while(n&&n.up>=0&&guard++<8000)n=Pw.nodes[n.up];
 return n&&n.kind==='feed'?n.id:null;
};
/* (The grid 7.303) The current on the grid as built: the primary out from the feeds in its own order, each transformer
   live when its pole's primary is and it is whole and its fuse in, the secondary out from each transformer in its order,
   and each building on its pole's secondary. A pole is live for what it hands on: its secondary where it carries one. */
function energiseGrid(sim     ,Pw     ){
 const N=Pw.nodes;
 for(const id of Pw.mvOrder){const n=N[id],up=n.up>=0?N[n.up]:null;n.mvLive=!!up&&!!up.mvLive&&!n.dead&&!n.cut&&!n.fuse;}
 for(const t of Pw.tx){const p=N[t.pole];t.live=!!p.mvLive&&!p.xfmrDead&&!t.fuse;}
 for(const id of Pw.lvOrder){const n=N[id];
  if(n.tx!=null)n.lvLive=Pw.tx[n.tx].live&&!n.dead;
  else{const up=n.lvUp>=0?N[n.lvUp]:null;n.lvLive=!!up&&!!up.lvLive&&(!n.dead||!!n.lvThrough)&&!n.lvCut&&!n.lvFuse;}}
 for(const n of N){
  if(n.kind==='pole')n.live=n.lv?!!n.lvLive:!!n.mvLive;
  else if(n.kind==='service'){const up=n.up>=0?N[n.up]:null;n.live=!!up&&!!up.lvLive&&!n.dead&&!n.cut&&!n.fuse;}
 }
}
P.energise=function(){
 const Pw=this.power;if(!Pw)return;
 for(const n of Pw.nodes){
  if(n.kind==='feed'){const br=this.breakerOf(n.id);n.live=n.mvLive=!Pw.feedDead&&!br.lockout&&this.time>=br.outageUntil;continue;}
  if(Pw.mvOrder&&(n.kind==='pole'||n.kind==='service'))continue;
  if(n.kind==='genset'){n.live=!n.dead&&n.fuel>0;continue;}
  if(n.kind==='teamgen'){n.live=!n.dead&&n.fuel>0&&(n.cp==null||!!(this.fittingWorks&&this.fittingWorks(n.team,'generator')));continue;}
  /* A light's own battery (addLight, Living 1): a patrol car's lightbar, a torch on a stand. */
  if(n.kind==='battery'){n.live=!n.dead;continue;}
  const up=n.up>=0?Pw.nodes[n.up]:null;
  n.live=!!up&&up.live&&!n.dead&&!n.cut&&!n.fuse&&!(up.kind==='pole'&&up.xfmr&&up.xfmrDead&&n.kind==='service');
  /* Street lamps hang off the pole itself; a transformer that has gone takes its services with it. */
 }
 if(Pw.mvOrder)energiseGrid(this,Pw);
 const dark=this.ambientLux()<luxOf(.9);
 for(const l of Pw.lights){
  const n=Pw.nodes[l.node];
  let live=!!n&&n.live;
  /* A lamp on a pole whose transformer has gone is still on the primary; lamps are fed from the
     low-voltage side of the nearest can, so it goes too. (The grid as built: a lamp is on its pole's secondary.) */
  if(live&&l.pole!=null&&!Pw.mvOrder){const p=Pw.nodes[l.pole];if(p&&p.lampFeedDead)live=false;}
  /* (Town lights 7.332) a motorway column's lantern goes with its column */
  if(live&&l.column){const M=COLUMNS.get(this),o=M&&M.get(l.id);if(o&&(o.hp<=0||o.cleared))live=false;}
  /* Street lamps and floods are on photocells; rooms and military lights are on switches. */
  const wanted=l.on&&(l.kind==='room'||l.kind==='work'||l.kind==='sign'||dark);
  const lit=live&&wanted&&!l.broken&&dark;
  if(lit!==l.lit){l.lit=lit;this.lightChanged(l);}
 }
 Pw.dirty=false;
};
/* A fault somewhere on the network. `node` is where. A fault on the main line trips the feeder at
   the substation; one on a branch blows that branch's fuse. */
/* (The grid 7.303) On the grid as built a fault is cleared by the nearest protection above it. One on a low-voltage
   circuit (`circuit` 'lv', or a pole of the secondary only) blows that circuit's fuse at its transformer: the street
   beyond it goes dark, and nothing else sees it. One on the primary inside a fused branch: the recloser at the
   substation opens first, fast, before the fuse has had time to melt, and everything on the feeder blinks; it closes
   again a second or two later, and a fault that is gone (a branch blown against the line, a surge) is gone, while one
   that is still there blows the branch's fuse (br.fuseAt, at the reclose in stepPower), the branch stays dark and the
   rest stays on. This is fuse saving, as recloser and fuse are set to work together (EST, the usual practice on
   overhead feeders). One on the trunk is the recloser's alone: it trips, recloses, trips again while the fault is
   there, and locks out. */
P.powerFault=function(node     ,why     ,persistent     ,circuit      ,feeder      ){
 const Pw=this.power;if(!Pw)return;
 Pw.faults++;
 const n=Pw.nodes[node];
 if(n&&(n.kind==='service'||n.kind==='genset')){if(n.kind==='service')n.fuse=true;Pw.dirty=true;return;}
 if(Pw.feedDead)return;
 if(Pw.mvOrder&&n&&n.kind==='pole'){
  const on=circuit||(n.mv?'mv':'lv');
  if(on==='lv'){
   const head=this.gridCircuitOf(n);
   if(head){if(!head.lvFuse){head.lvFuse=true;Pw.events.push({t:this.time,kind:'fuse',circuit:head.circuit,why});
    this.log?.('POWER','A street has gone dark: the fuse on its line blew at the transformer ('+why+').');}Pw.dirty=true;return;}
   /* on the transformer's own pole: its own fuse sees it */
   if(n.tx!=null){const t=Pw.tx[n.tx];if(!t.fuse){t.fuse=true;Pw.events.push({t:this.time,kind:'fuse',tx:t.id,why});}Pw.dirty=true;return;}
   return;
  }
  /* (piece C) a fault too small for the branch's fuse that the feeder's earth-fault element sees goes to the feeder */
  const head=feeder?null:this.gridSpurOf(n);
  if(head){
   const feed=this.feederOf(node)??Pw.feeds[0];if(feed==null)return;
   const br=this.breakerOf(feed);if(br.lockout)return;
   if(br.lastTrip!=null&&this.time-br.lastTrip>POWER.recloseReset){br.trips=0;br.persistent=false;}
   if(br.outageUntil<=this.time){
    br.trips++;Pw.trips++;br.lastTrip=this.time;
    const R=POWER.reclose;br.outageUntil=this.time+R[0]+hash(br.trips,Pw.faults,this.operationSeed|0)*(R[1]-R[0]);
    Pw.outageUntil=Math.max(Pw.outageUntil,br.outageUntil);
    Pw.events.push({t:this.time,kind:'trip',why,feed,fast:true});
   }
   if(persistent&&!head.fuse)(br.fuseAt??=[]).push(head.id);
   else if(!persistent)this.log?.('POWER','The lights blinked across '+(Pw.feeds.length>1?'half the district':'the district')+': '+why+'.');
   Pw.dirty=true;return;
  }
 }
 const feed=this.feederOf(node)??Pw.feeds[0];if(feed==null)return;
 const br=this.breakerOf(feed);
 if(br.lockout)return;
 if(Pw.mvOrder&&br.lastTrip!=null&&this.time-br.lastTrip>POWER.recloseReset&&!br.outageUntil){br.trips=0;br.persistent=false;}
 /* The feeder trips. If the fault is still there when it recloses, it trips again, and after the
    third time it stays off. */
 br.trips++;Pw.trips++;br.lastTrip=this.time;
 br.persistent=br.persistent||!!persistent;
 const R=POWER.reclose;
 br.outageUntil=this.time+R[0]+hash(br.trips,Pw.faults,this.operationSeed|0)*(R[1]-R[0]);
 Pw.outageUntil=Math.max(Pw.outageUntil,br.outageUntil);
 Pw.events.push({t:this.time,kind:'trip',why,feed});
 const all=Pw.feeds.length>1?'half the district':'the district';
 if(br.trips>=POWER.lockout&&br.persistent){
  br.lockout=true;
  Pw.lockout=Pw.feeds.every((f     )=>this.breakerOf(f).lockout);
  this.log?.('POWER','The lights have gone out across '+all+' and stayed out: the feeder has locked out after '+br.trips+' tries ('+why+').');
 }else if(br.trips===1)this.log?.('POWER','The lights across '+all+' went out and came back: '+why+'.');
 Pw.dirty=true;
};

/* ---- light on the ground ----------------------------------------------------------------------- */

/* (Town lights 7.332) ONE LAW FOR A LAMP: the candela it sends along the unit vector (ux, uy, uz) from it, before walls.
   The light on the ground (sourceLux, which keeps the old arithmetic of the lamps the network had), the sky over the
   lamp (sky-glow.ts) and the eye that looks at the lamp (gl-world.ts) read the one law.

   A LANTERN OF A BUILD (POWER.lantern), for a lamp of one candela down its flat build's beam, about the lantern's own
   axis (straight down, leant out over the road by its tilt): the arc seen directly, the same all round, down to the
   rim's line (dir, while the cosine from the axis is over cc); the reflector's beam (beam cos^p); and what the bowl
   scatters, as a lit half ball under the rim shows from each side (sc (1 + cos) / 2: a quarter of it goes above the
   rim's own level). lm is its lumens. */
const LANB     ={};
function lanternOf(key     ){
 let B=LANB[key];if(B)return B;
 const L=POWER.lantern,b=L[key];if(!b)return null;
 const p=L.p,lamp=2*Math.PI/(p+1)/L.lor,cc=-CinderDMath.sin(CinderDMath.atan2(b.arc,b.rim));
 const direct=lamp*(1-cc)/2,turned=lamp*b.mirror*(1+cc)/2,clear=b.pass*(1-b.bowl);
 B=LANB[key]={cc,dir:clear*lamp/(4*Math.PI),beam:clear*turned*(p+1)/(2*Math.PI),sc:b.pass*b.bowl*(direct+turned)/(2*Math.PI),
  st:CinderDMath.sin(b.tilt),ct:CinderDMath.cos(b.tilt),p,lm:b.pass*(direct+turned)};
 return B;
}
/* A floodlight's ground law (0.35 of its candela at its level, all of it straight down) is a round beam's, cos^2 about
   an axis this far below the level (59 degrees: its cosine and sine); the same beam goes on above the level to its edge. */
const FLOOD={cd:Math.sqrt(.35/1.35),sd:Math.sqrt(1/1.35)};
function candela(l     ,ux     ,uy     ,uz     ){
 const k=l.kind;
 if(k==='street'||k==='column'){
  const B=l.lan?lanternOf(l.lan):null;
  if(!B)return uz<0?l.I*Math.pow(-uz,1.6):0;                  // the level cut-off lantern: nothing above its level
  const cg=(ux*l.ox+uy*l.oy)*B.st-uz*B.ct;
  let c=B.sc*(1+cg)*.5;
  if(cg>B.cc)c+=B.dir;
  if(cg>0)c+=B.beam*Math.pow(cg,B.p);
  return l.I*c;
 }
 if(k==='flood'||k==='genset'){
  const a=CinderDMath.atan2(uy,ux),off=Math.abs(CinderDMath.atan2(CinderDMath.sin(a-l.yaw),CinderDMath.cos(a-l.yaw)));
  const beam=off<l.half?1:Math.max(0,1-(off-l.half)/.35);
  if(!(beam>0))return 0;
  if(uz<=0)return l.I*beam*(.35-.65*uz);
  const c=FLOOD.cd*Math.sqrt(Math.max(0,1-uz*uz))-FLOOD.sd*uz;
  return c>0?l.I*beam*.35*c*c/(FLOOD.cd*FLOOD.cd):0;
 }
 if(k==='sign'){const c=ux*CinderDMath.cos(l.yaw)+uy*CinderDMath.sin(l.yaw);return c>0?l.I*c:0;}   // a lit face: by the cosine from square to it
 /* a shop's fittings: lit faces in the ceiling, the bulb's lumens (2.5 pi a candela) all below it by the cosine */
 if(l.fit==='panel')return uz<0?-2.5*l.I*uz:0;
 return l.I*(.5-.5*Math.min(0,uz));                             // a bulb: all round, a little more below
}
S.lampCandela=candela;S.lanternOf=lanternOf;
/* Lux a source puts on a man's chest at (x,y), before walls. */
function sourceLux(l     ,x     ,y     ,z     ){
 const dx=x-l.x,dy=y-l.y,dz=l.z-z,d2=dx*dx+dy*dy+dz*dz;
 if(d2<.25)return l.I*4;
 const d=Math.sqrt(d2),down=Math.max(0,dz)/d;
 let E;
 if(l.kind==='street'||l.kind==='column')E=l.lan?candela(l,dx/d,dy/d,-dz/d)/d2:l.I*Math.pow(down,1.6)/d2;   // a cut-off luminaire: little sideways
 else if(l.kind==='flood'||l.kind==='genset'){
  const a=CinderDMath.atan2(dy,dx),off=Math.abs(CinderDMath.atan2(CinderDMath.sin(a-l.yaw),CinderDMath.cos(a-l.yaw)));
  const beam=off<l.half?1:Math.max(0,1-(off-l.half)/.35);
  E=l.I*beam*(.35+.65*down)/d2;
 }else if(l.kind==='sign')E=candela(l,dx/d,dy/d,-dz/d)/d2;
 else E=l.I*(.5+.5*down)/d2;                                  // a bulb: all round, a little more below
 return E;
}
/* (Town lights 7.332) WHAT A LIT ROOM SHOWS THE STREET. Its walls hand its light round: of the lamp's lumens (2.5 pi a
   candela) the share rho comes back off them each time (interior-light.ts rho), which leaves them shining
   M = lm rho / (S (1 - rho)) lumens a square metre (S the room's surfaces). A pane shows that: a lit face of its own
   area A, I = M tau A / pi candela square to it (tau what the glass passes), by the cosine to the side. One entry a
   pane of the lamp's room: where it shines from (0.6 m out from the wall's line, so the wall's own cells do not stop
   it), its outward normal, its area and candela, and the pane's own place (wx, wy). Null for a room with no roof
   over it. The ground map (shop fronts, below) and the sky over the town (sky-glow.ts) read this one function. */
function paneGlow(sim     ,l     ,I     ){
 const b=sim.buildings&&sim.buildings[l.building];
 if(!b||b.roofless||b.ruined)return null;
 const IL=S.interiorLightModel||{},rho=IL.rho!=null?+IL.rho:.45,tauG=IL.glassTau!=null?+IL.glassTau:.85;
 const st=l.storey|0,F=st>0?b.upper&&b.upper[st-1]:b,wins=F&&F.windows,out       =[];
 const Lr=Math.max(.5,l.rx1-l.rx0),Dr=Math.max(.5,l.ry1-l.ry0),Hc=st>0?Math.max(2,(l.sh||3)-.22):+b.ceiling||2.8;
 const surf=2*(Lr*Dr+Lr*Hc+Dr*Hc),M=I*2.5*Math.PI*rho/(surf*(1-rho));
 const cx=(l.rx0+l.rx1)/2,cy=(l.ry0+l.ry1)/2,fz=l.z-(+l.hz||2.4);
 if(wins)for(const w of wins){
  if(w.room!==l.room)continue;
  const sill=+w.sill||.9,head=+w.head||2.1,A=(+w.w||1.2)*Math.max(.2,head-sill),tau=w.glass===false?1:tauG;
  const v=w.axis==='v',nx=v?(w.x>=cx?1:-1):0,ny=v?0:(w.y>=cy?1:-1);
  out.push({x:w.x+nx*.6,y:w.y+ny*.6,z:fz+(sill+head)/2,wx:w.x,wy:w.y,nx,ny,A,tau,I:M*tau*A/Math.PI});
 }
 return out;
}
S.paneGlow=paneGlow;
/* A SHOP'S FRONT ROOM ON THE GROUND MAP. A bulb's room is one source, the bulb, seen through its windows. A shop's is
   lit from the ceiling, and a ceiling fitting sends nothing level: across the street its light is what the room shows
   through the glass. So its lamp is cast as its parts, each by its own way out: every fitting (the lamp's candela
   shared among them, lit faces looking down; outside its own room its light has come through the glass and lost
   what the glass keeps, interior-light.ts glassTau), and every pane (paneGlow). A pane is not a point to a man a step from
   it: a lit disc of the pane's area gives I cos / (d^2 + A / pi) square to it, which is the pane's whole face at the
   glass and the point's law a few of its widths off. Null for every other lamp. */
function partsOf(sim     ,l     ){
 if(l.kind!=='room'||l.fit!=='panel'||!l.fits||!l.fits.length)return null;
 const out       =[],n=l.fits.length,IL=S.interiorLightModel||{},tau=IL.glassTau!=null?+IL.glassTau:.85;
 for(const s of l.fits)out.push({t:0,x:s.x,y:s.y,z:l.z,I:2.5*l.I/n,nx:0,ny:0,R2:0,tau,x0:l.rx0,y0:l.ry0,x1:l.rx1,y1:l.ry1});
 const G=paneGlow(sim,l,l.I);
 /* a pane shines from its own glass (the march to a cell passes over its sill and under its head; a man hard
    against the wall beside it stands in the wall's own shadow) */
 if(G)for(const g of G)out.push({t:1,x:g.wx,y:g.wy,z:g.z,I:g.I,nx:g.nx,ny:g.ny,R2:g.A/Math.PI});
 return out;
}
/* Lux one part puts on a man's chest at (x,y,z), before walls. */
function partLux(q     ,x     ,y     ,z     ){
 const dx=x-q.x,dy=y-q.y,dz=q.z-z,d2=Math.max(.25,dx*dx+dy*dy+dz*dz),d=Math.sqrt(d2);
 if(q.t===0)return dz>0?q.I*dz/(d*d2)*(x<q.x0||x>q.x1||y<q.y0||y>q.y1?q.tau:1):0;
 const c=(dx*q.nx+dy*q.ny)/d;
 return c>0?q.I*c/(d2+q.R2):0;
}
/* A cell's lux from a lamp cast as parts, less the floor: each part that gives a hundredth of a lux and has a clear
   way to the cell (clear: the march from a point to a point). */
function partsCell(parts     ,cx     ,cy     ,z     ,floor     ,clear     ){
 let E=-floor;
 for(let i=0;i<parts.length;i++){const q=parts[i],e=partLux(q,cx,cy,z);if(e>.01&&clear(q.x,q.y,q.z,cx,cy,z))E+=e;}
 return E;
}
/* How far out a source is worth baking, metres: where it has fallen to its cut-off. A lantern of a build that shows its
   arc is baked to where the arc's own light, toward its level, falls to the floor. */
function reachOf(l     ){
 if(l.far)return l.far;                      // a shop's front room: as far as its panes' glow goes (dress)
 const h=Math.max(1,l.z);
 if(l.lan){const B=lanternOf(l.lan);if(B)return clamp(Math.sqrt(l.I*(B.dir+B.sc*.5+B.beam*Math.pow(B.st,B.p))/POWER.bakeFloor),4,90);}
 return clamp(Math.sqrt(Math.max(1,l.I/POWER.bakeFloor))*.55,4,l.kind==='room'?18:l.kind==='column'?80:52);
}
/* The lantern a street has (a key of POWER.lantern, null for the flat one): by a hash of the street and the battle's
   ground, never the network's own stream, so laying it moves nothing else. */
function lanternKey(sim     ,density     ,road     ){
 const sh=POWER.town!==false&&POWER.lanternShare[density];if(!sh)return null;
 const u=hash((sim.operationSeed||sim.seed||1)|0,(road|0)+1,0x1a27);
 return u<sh[0]?'deep':u<sh[0]+sh[1]?'bowl':null;
}
/* (Town lights 7.332) The second of the day where the battle is fought: its town's own clock where it has one
   (living.ts), else the battle's (beeps.ts beepClock: the atlas's time, or a time of its light by its seed). */
function dayClock(sim     ){
 const T=sim.town;
 if(T&&T.clock&&typeof T.clock.t==='number')return((T.clock.t%86400)+86400)%86400;
 return sim.beepClock?sim.beepClock():12*3600;
}
S.dayClock=dayClock;
/* open at a second of the day (hours past 24 run into the next day: town-live.ts townWorkplaceOpen's rule) */
const openAt=(h     ,t     )=>{const o=h[0],c=h[1];return c-o>=86400?true:c<=86400?t>=o&&t<c:t>=o||t<c-86400;};
/* A building that keeps a lit front (POWER.shop): its front room, the lux that room is kept at and its hours. */
function shopOf(b     ,B      ){
 if(POWER.town===false)return null;
 const SH=POWER.shop,K=S.buildingKinds&&b.type?S.buildingKinds[b.type]:null;
 if(B===undefined)B=b.brand;
 if(K&&K.hours&&K.programme&&K.programme.ground){
  let lab=null;
  for(const e of K.programme.ground){const m     =/^(.*?)([>!<*?]*)$/.exec(e);if(m[2].includes('>')){lab=m[1];break;}}
  const lux=lab!=null?SH.room[lab]:0,r=lux?b.rooms.find((q     )=>q.label===lab&&q.kind!=='stairs'):null;
  /* a main street's shop by what it sells (brands.ts): a diner is dimmer than a draper's */
  return r?{room:r,lux:lab==='shop'&&B&&SH.trade[B.trade]||lux,hours:K.hours}:null;
 }
 /* (Town lights 7.332) a house that keeps shop (brands.ts: a town laid as houses alone): the room its street door opens
    into, lit as its trade is and by its trade's hours */
 if(b.shop&&B&&!B.civic){
  const f=b.shop.side,fx=f==='e'?1:f==='w'?-1:0,fy=f==='s'?1:f==='n'?-1:0;
  for(const d of b.doors||[]){
   if(!d||!d.exterior||(d.axis==='v'?(d.x<b.x?'w':'e'):(d.y<b.y?'n':'s'))!==f)continue;
   const px=d.x-fx,py=d.y-fy,r=b.rooms.find((q     )=>q.kind!=='stairs'&&px>=q.x0&&px<=q.x1&&py>=q.y0&&py<=q.y1);
   if(r)return{room:r,lux:SH.trade[B.trade]||SH.room.shop,hours:S.brandHours?S.brandHours(B.trade):SH.hours};
  }
  return null;
 }
 if(b.use==='shop'){
  const r=b.rooms.find((q     )=>q.use==='shop'&&q.kind!=='stairs')||b.rooms.find((q     )=>q.kind!=='stairs');
  return r?{room:r,lux:SH.room.shop,hours:b.hours||SH.hours}:null;
 }
 return null;
}
S.shopOf=shopOf;
/* A shop's lamp or sign at a second of the day: on or off, and how strong. True if it changed. */
function shopSet(l     ,t     ){
 const open=openAt(l.hours,t);
 let on,I=l.I;
 if(l.kind==='sign')on=open||t>=12*3600&&t<POWER.shop.signOff;
 else{I=open?l.Iopen:l.Ishut;on=I>0;if(!on)I=l.I;}
 const same=on===l.on&&I===l.I;
 l.on=on;l.I=I;l.open=open;
 if(l.spots)for(const s of l.spots)s.cd=I/l.spots.length;
 return!same;
}
/* a lamp whose strength has changed: baked again where it is lit (moveLight's way) */
function relight(sim     ,l     ){
 const Pw=sim.power;
 if(l.applied){sim.applyPatch(l,-1);l.applied=false;}
 l.patch=null;
 if(l.lit&&l.on){sim.bakeLight(l);sim.applyPatch(l,1);l.applied=true;}
 Pw.changed=sim.time;Pw.serial++;
 if(l.kind==='room'&&sim.interiorLampChanged)sim.interiorLampChanged(l);
}
/* (Glass and windows) a room's bulb in a building lit inside storey by storey (interior-light.ts: its lamps, on its own
   floor, with what the room's walls hand round): this map, one height over the whole ground, keeps what it throws
   outside its walls. Its footprint, or null where this map lights the room as well. */
function ownOf(sim     ,l     ){
 if(l.kind!=='room'||l.building==null)return null;
 const IL=S.interiorLightModel,b=sim.buildings&&sim.buildings[l.building];
 if(!IL||IL.on!==true||!IL.holds||!IL.holds(b))return null;
 return[b.x-b.w/2,b.x+b.w/2,b.y-b.d/2,b.y+b.d/2];
}
P.bakeLight=function(l     ){
 if(this.power.lazy&&SCALE.on)return lazyBake(this,l);
 const Pw=this.power,R=Pw.raster||this.buildLightRaster();
 const reach=reachOf(l),W=Pw.lw,H=Pw.lh;
 const idx=[],val=[];
 const x0=Math.max(0,Math.floor(l.x-reach)),x1=Math.min(W-1,Math.ceil(l.x+reach)),y0=Math.max(0,Math.floor(l.y-reach)),y1=Math.min(H-1,Math.ceil(l.y+reach));
 const from={x:l.x,y:l.y,z:l.z};
 /* Down to a twentieth of a lux, less that twentieth, so that a pool of light fades out to nothing
    at its edge instead of stopping at a ring. */
 const floor=POWER.bakeFloor,own=ownOf(this,l);
 const parts=partsOf(this,l),clearP=(ax     ,ay     ,az     ,bx     ,by     ,bz     )=>this.lightClear({x:ax,y:ay,z:az},{x:bx,y:by,z:bz});
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
  const cx=x+.5,cy=y+.5;
  const dd=(cx-l.x)**2+(cy-l.y)**2;if(dd>reach*reach)continue;
  if(own&&cx>own[0]&&cx<own[1]&&cy>own[2]&&cy<own[3])continue;
  const g=this.heightAt?this.heightAt(cx,cy):0,z=g+1;
  let E;
  if(parts){E=partsCell(parts,cx,cy,z,floor,clearP);if(E<=.01)continue;}
  else{
   E=sourceLux(l,cx,cy,z)-floor;
   if(E<=.01)continue;
   if(!this.lightClear(from,{x:cx,y:cy,z}))continue;
  }
  idx.push(y*W+x);val.push(E*(l.flicker?1-l.flicker*.4:1));
 }
 void R;
 /* src: the source as it was baked (Living 1): a light moved, turned or made brighter since is baked again. */
 l.patch={idx:Int32Array.from(idx),val:Float32Array.from(val),version:Pw.raster.version,src:[l.x,l.y,l.z,l.I,l.yaw,l.half,l.flicker,l.kind,l.lan,l.ox,l.oy]};
 return l.patch;
};
const srcSame=(p     ,l     )=>{const s=p.src;return!!s&&s[0]===l.x&&s[1]===l.y&&s[2]===l.z&&s[3]===l.I&&s[4]===l.yaw&&s[5]===l.half&&s[6]===l.flicker&&s[7]===l.kind&&s[8]==l.lan&&s[9]==l.ox&&s[10]==l.oy;};
/* ---- Stage 2 (W1): light that scales — baked in tiles, where it is read (STAGE2-PLAN §5.2; S.powerScaleModel) -------

   A night battle's first step baked every lit light whole: a march through the occlusion raster from the lamp to
   every metre of ground within its reach, 1,111 lights and 2.0 s on a grown 1 km window
   (design-work/stage2/w/night-setup.cjs), for ground most of which nobody would stand on for many minutes, and
   again after anything near a light was knocked down. Now a light's patch is baked in 64 m tiles of the light grid
   (the ground tiles, ground-tiles.js), each the first time anything reads the light in that tile: a man's perception,
   the route search for a man who keeps out of the light, the cover search. The lux and the level are kept in the same
   arrays as before; a tile's cells are filled the first time one of them is read, and kept up to date from then on.

   EXACT, to the bit: every cell read holds what the whole bake gives it, and every patch is the whole bake's patch.
   - A light is baked when it always was (when it is lit with no patch, or found stale by relightRegion, or moved),
     but only in name: its patch (a LazyPatch) records the source as it is at that moment (position, height, power,
     beam, flicker, kind) and the height of the ground under every cell, and each tile of it is baked when it is
     first wanted, from that record, by the very arithmetic of bakeLight. The march reads the occlusion raster as it
     is then, which is the raster of that moment: the raster changes only in relightRegion and the whole re-bake,
     and a patch either is baked again there (its record replaced) or has no ray crossing a cell that changed, in
     which case relightRegion keeps it because a bake against the new raster is the bake against the old.
   - The ground's height under every cell of a light's reach is taken when the light is baked, as bakeLight took it,
     once a cell for as long as the ground does not change (heightsFor, keyed as the sight workers key the ground: the
     relief, its length and version, channels, the shore and its tide, trench cuts), and a patch keeps the heights of
     the moment it was baked. So a tile baked later is baked over the ground the light was baked over, even if the
     ground has changed since.
   - The lux in a cell is a running sum of patches added and taken away, as lights go on and off, in the order they
     did, rounded to a 32-bit float after every one (applyPatch), and the level is worked out from the sky as it was
     then. A sum in another order is not the same sum, so the order is kept: every application since the arrays were
     last emptied (relightRegion, the whole re-bake) is logged with its sign and its sky, and a tile is filled the
     first time it is read by applying, in that order, every logged patch that reaches it. A tile filled is then kept
     up to date by every application as it is made. Every cell of a tile not yet filled is 0, as it is in the arrays
     of a battle where nothing has lit it.
   S.powerScaleModel.check (the tests) keeps the whole arrays as well, as 6.2 did, and stops on any cell read that
   differs; S.lightFastModel.check fills every tile before it compares a regional re-bake with a whole one.

   Also here, exact: the network's streets joined into one tree by keeping each unjoined pole's nearest joined pole
   as poles are joined (buildPower), instead of measuring every pair again each time; and the rooms whose lights
   soldiers put out asked of the men index rather than of every man (roomDiscipline).
   Off: every patch baked whole when it is made, as before. */
const SCALE=S.powerScaleModel||(S.powerScaleModel={on:true});
Object.assign(SCALE,{tile:64,check:false,stats:{lazyPatches:0,pieces:0,pieceCells:0,tilesFilled:0,ops:0,heightTables:0,heightMs:0,joins:0,roomsAsked:0,flushed:0}});
const coreLightClear=P.lightClear;
/* The march of lightClear, from (ax, ay, az) to (bx, by, bz) through the raster R: the same samples, the same tests. */
/* Most of a march crosses ground that cannot stop it: a sample stops the light only in a cell with a band of height
   that holds the sample's height. So the raster is also kept in 4 m blocks (8 x 8 cells), each with the lowest bottom
   and the highest top of the bands in it (none: an empty block), and the samples that fall in one block are passed
   over together when the ray's height at the first and the last of them is above the highest top or below the lowest
   bottom: the height along a ray is a straight line, so every sample between is too. The block is shrunk by a
   ten-millionth of a metre on every side, and heights are given a millionth, before the last sample in it is worked
   out from where the ray leaves it: a sample's position and height are a product and a sum of numbers under a few
   kilometres, rounded once or twice, far closer than that to where they are on paper. So every sample passed over is
   in a cell of that block at a height no band in it holds, and every other sample is tested exactly as before. */
const OB=3,OBS=1<<OB;
/* The blocks of the raster with the bottom and top of their bands, made when first wanted and laid again where the
   raster is patched (relightRegion); a raster built again (buildLightRaster) drops them. */
function occOf(R     ){
 if(R.occ&&R.occ.of===R.lo1&&R.occ.w===R.w)return R.occ;
 const bw=(R.w+OBS-1)>>OB,bh=(R.h+OBS-1)>>OB;
 R.occ={of:R.lo1,w:R.w,bw,bh,lo:new Float32Array(bw*bh),hi:new Float32Array(bw*bh)};occLay(R,0,0,R.w-1,R.h-1);
 return R.occ;
}
function occLay(R     ,x0     ,y0     ,x1     ,y1     ){
 const O=R.occ;if(!O)return;
 const lo1=R.lo1,hi1=R.hi1,lo2=R.lo2,hi2=R.hi2,w=R.w;
 for(let by=y0>>OB;by<=y1>>OB;by++)for(let bx=x0>>OB;bx<=x1>>OB;bx++){
  let bot=Infinity,top=-Infinity;const cy1=Math.min(R.h,(by+1)<<OB),cx1=Math.min(w,(bx+1)<<OB);
  for(let cy=by<<OB;cy<cy1;cy++)for(let k=cy*w+(bx<<OB),e=cy*w+cx1;k<e;k++){
   if(hi1[k]>=0){if(!(lo1[k]>=bot))bot=lo1[k];if(!(hi1[k]<=top))top=hi1[k];}
   if(hi2[k]>=0){if(!(lo2[k]>=bot))bot=lo2[k];if(!(hi2[k]<=top))top=hi2[k];}
  }
  O.lo[by*O.bw+bx]=bot;O.hi[by*O.bw+bx]=top;
 }
}
function clearRay(R     ,ax     ,ay     ,az     ,bx     ,by     ,bz     ){
 const dx=bx-ax,dy=by-ay,dz=bz-az,len=Math.hypot(dx,dy),n=Math.max(1,Math.ceil(len/.25));
 const inv=1/RC,w=R.w,h=R.h,lo1=R.lo1,hi1=R.hi1,lo2=R.lo2,hi2=R.hi2,O=occOf(R),blo=O.lo,bhi=O.hi,bw=O.bw,M=1e-7,BM=OBS*RC;
 let tested=0;
 for(let i=1;i<n;i++){
  const t=i/n;
  if(t*len<.3||(1-t)*len<.25)continue;
  const x=ax+dx*t,y=ay+dy*t;
  const cx=(x*inv)|0,cy=(y*inv)|0;
  if(cx<0||cy<0||cx>=w||cy>=h)continue;
  if(i>tested&&x>=0&&y>=0){
   /* The run of samples in this block, and whether the ray's height over it clears every band in it. */
   const X0=(cx>>OB)*BM,Y0=(cy>>OB)*BM;
   const tx=dx>0?(X0+BM-M-ax)/dx:dx<0?(X0+M-ax)/dx:Infinity,ty=dy>0?(Y0+BM-M-ay)/dy:dy<0?(Y0+M-ay)/dy:Infinity;
   let last=Math.floor(Math.min(tx,ty)*n);if(last>n-1)last=n-1;
   if(last>i){
    const b=(cy>>OB)*bw+(cx>>OB),za=az+dz*t,zb=az+dz*(last/n);
    if((za<zb?za:zb)>bhi[b]+1e-6||(za<zb?zb:za)<blo[b]-1e-6){i=last;continue;}
    tested=last;
   }
  }
  const k=cy*w+cx;
  if(!(hi1[k]>=0||hi2[k]>=0))continue;
  const z=az+dz*t;
  if(hi1[k]>=0&&z>=lo1[k]&&z<=hi1[k])return false;
  if(hi2[k]>=0&&z>=lo2[k]&&z<=hi2[k])return false;
 }
 return true;
}
/* (Town lights 7.332) How high the solid things stand round a point, on n bearings (the battle's own angle, from east
   through south): the tangent of the elevation a ray from (x, y, z) needs on each to clear every band of the raster
   within `far` metres, cell by cell for the first twelve and by the 4 m blocks beyond (0: open to the level). What a
   lamp's light must clear to reach the sky (sky-glow.ts); null with no raster. */
P.lightSkyline=function(x     ,y     ,z     ,n     ,far     ,out     ){
 const Pw=this.power,R=Pw&&Pw.raster;if(!R)return null;
 const O=occOf(R),BM=OBS*RC,bw=O.bw,bh=O.bh,top=O.hi,w=R.w,h=R.h,hi1=R.hi1,hi2=R.hi2,inv=1/RC;
 for(let i=0;i<n;i++){
  const a=(i+.5)/n*2*Math.PI,ca=CinderDMath.cos(a),sa=CinderDMath.sin(a);let t=0;
  for(let d=RC;d<12&&d<=far;d+=RC){
   const cx=((x+ca*d)*inv)|0,cy=((y+sa*d)*inv)|0;
   if(cx<0||cy<0||cx>=w||cy>=h)break;
   const k=cy*w+cx,tp=hi1[k]>hi2[k]?hi1[k]:hi2[k];
   if(tp>z&&tp>=0){const s=(tp-z)/d;if(s>t)t=s;}
  }
  for(let d=12;d<=far;d+=BM*.5){
   const bx=Math.floor((x+ca*d)/BM),by=Math.floor((y+sa*d)/BM);
   if(bx<0||by<0||bx>=bw||by>=bh)break;
   const tp=top[by*bw+bx];
   if(tp>z){const s=(tp-z)/d;if(s>t)t=s;}
  }
  out[i]=t;
 }
 return out;
};
/* What the height of the ground depends on (sight-workers.js keys the ground the same way; THE RULE for the relief,
   battlefield.js, is that a feature is never changed where it lies without one of these changing). */
function terrainKey(sim     ){
 const r=sim.relief,c=sim.cuts;
 return[sim.heightAt,r,r?r.length:0,sim._reliefVer,sim._reliefGrid,sim.channels,sim._chanIndex,sim.shore,sim.tideVersion,c,c?c.length:0,sim.map.w,sim.map.h];
}
const sameKey=(a     ,b     )=>{if(a.length!==b.length)return false;for(let i=0;i<a.length;i++)if(a[i]!==b[i]&&!(a[i]!==a[i]&&b[i]!==b[i]))return false;return true;};
/* The ground's height at the middle of every metre cell of the light grid, as bakeLight asks it; null with no ground. */
function heightsFor(sim     ,x0     ,y0     ,x1     ,y1     ){
 const Pw=sim.power;
 if(!sim.heightAt)return null;
 let H=Pw.heights;const key=terrainKey(sim);
 if(!H||!sameKey(H.key,key)){H=Pw.heights={key,a:new Float64Array(Pw.lw*Pw.lh),has:new Uint8Array(Pw.lw*Pw.lh)};SCALE.stats.heightTables++;}
 /* The cells of this light's reach not yet taken over this ground: taken now, when the bake would have taken them. */
 const t0=Date.now(),W=Pw.lw,a=H.a,has=H.has;
 for(let y=y0;y<=y1;y++)for(let k=y*W+x0,e=y*W+x1;k<=e;k++)if(!has[k]){a[k]=sim.heightAt(k-y*W+.5,y+.5);has[k]=1;}
 SCALE.stats.heightMs+=Date.now()-t0;
 if(!sameKey(H.key,terrainKey(sim)))H.key=terrainKey(sim);
 return H;
}
/* A light's patch, baked by tiles as they are wanted. idx and val read as a whole patch (every tile baked). */
class LazyPatch{
 get idx(){return wholeOf(this).idx;}
 get val(){return wholeOf(this).val;}
}
function lazyBake(sim     ,l     ){
 const Pw=sim.power;
 if(!Pw.raster)sim.buildLightRaster();
 const reach=reachOf(l),W=Pw.lw,H=Pw.lh,T=SCALE.tile;
 const x0=Math.max(0,Math.floor(l.x-reach)),x1=Math.min(W-1,Math.ceil(l.x+reach)),y0=Math.max(0,Math.floor(l.y-reach)),y1=Math.min(H-1,Math.ceil(l.y+reach));
 const p     =new LazyPatch();
 p.sim=sim;p.L={x:l.x,y:l.y,z:l.z,I:l.I,yaw:l.yaw,half:l.half,flicker:l.flicker,kind:l.kind,own:ownOf(sim,l),lan:l.lan,ox:l.ox,oy:l.oy,parts:partsOf(sim,l)};
 p.src=[l.x,l.y,l.z,l.I,l.yaw,l.half,l.flicker,l.kind,l.lan,l.ox,l.oy];p.version=Pw.raster.version;
 p.reach=reach;p.x0=x0;p.x1=x1;p.y0=y0;p.y1=y1;
 p.tx0=Math.floor(x0/T);p.tx1=Math.max(p.tx0-1,Math.floor(x1/T));p.ty0=Math.floor(y0/T);p.ty1=Math.max(p.ty0-1,Math.floor(y1/T));
 p.ntx=p.tx1-p.tx0+1;p.pieces=new Array(Math.max(0,p.ntx*(p.ty1-p.ty0+1))).fill(null);
 p.hts=heightsFor(sim,x0,y0,x1,y1);p.whole=null;
 SCALE.stats.lazyPatches++;
 l.patch=p;return p;
}
/* One tile of a patch: bakeLight's loop over the cells of the tile within its reach, in its order. */
function pieceOf(sim     ,p     ,tx     ,ty     ){
 const j=(ty-p.ty0)*p.ntx+(tx-p.tx0);let pc=p.pieces[j];if(pc)return pc;
 const Pw=sim.power,T=SCALE.tile,W=Pw.lw,L=p.L,reach=p.reach,floor=POWER.bakeFloor,hts=p.hts?p.hts.a:null;
 const ax=Math.max(p.x0,tx*T),bx=Math.min(p.x1,tx*T+T-1),ay=Math.max(p.y0,ty*T),by=Math.min(p.y1,ty*T+T-1);
 const R=Pw.raster,fast=sim.lightClear===coreLightClear,from={x:L.x,y:L.y,z:L.z},own=L.own;
 const parts=L.parts,clearP=fast?(ax     ,ay     ,az     ,bx     ,by     ,bz     )=>clearRay(R,ax,ay,az,bx,by,bz):(ax     ,ay     ,az     ,bx     ,by     ,bz     )=>sim.lightClear({x:ax,y:ay,z:az},{x:bx,y:by,z:bz});
 const idx=[],val=[];
 for(let y=ay;y<=by;y++)for(let x=ax;x<=bx;x++){
  const cx=x+.5,cy=y+.5;
  const dd=(cx-L.x)**2+(cy-L.y)**2;if(dd>reach*reach)continue;
  if(own&&cx>own[0]&&cx<own[1]&&cy>own[2]&&cy<own[3])continue;
  const g=hts?hts[y*W+x]:0,z=g+1;
  let E;
  if(parts){E=partsCell(parts,cx,cy,z,floor,clearP);if(E<=.01)continue;}
  else{
   E=sourceLux(L,cx,cy,z)-floor;
   if(E<=.01)continue;
   if(!(fast?clearRay(R,L.x,L.y,L.z,cx,cy,z):sim.lightClear(from,{x:cx,y:cy,z})))continue;
  }
  idx.push(y*W+x);val.push(E*(L.flicker?1-L.flicker*.4:1));
 }
 pc=p.pieces[j]={idx:Int32Array.from(idx),val:Float32Array.from(val)};
 SCALE.stats.pieces++;SCALE.stats.pieceCells+=(bx-ax+1)*(by-ay+1);
 return pc;
}
/* The whole patch, every tile baked, in bakeLight's order (row by row over its reach). */
function wholeOf(p     ){
 if(p.whole)return p.whole;
 const sim=p.sim,W=sim.power.lw,T=SCALE.tile,idx=[],val=[],at=new Int32Array(p.ntx);
 for(let ty=p.ty0;ty<=p.ty1;ty++){
  at.fill(0);
  const ya=Math.max(p.y0,ty*T),yb=Math.min(p.y1,ty*T+T-1);
  for(let y=ya;y<=yb;y++)for(let tx=p.tx0;tx<=p.tx1;tx++){
   const pc=pieceOf(sim,p,tx,ty),q=tx-p.tx0;
   while(at[q]<pc.idx.length&&((pc.idx[at[q]]/W)|0)===y){idx.push(pc.idx[at[q]]);val.push(pc.val[at[q]]);at[q]++;}
  }
 }
 return p.whole={idx:Int32Array.from(idx),val:Float32Array.from(val)};
}
/* One logged application of a patch, to the cells of one tile. applyPatch's own arithmetic. */
function applyPiece(Pw     ,op     ,pc     ){
 const lux=Pw.lux,pen=Pw.pen,sign=op.sign,amb=op.amb,L0=op.L0,ix=pc.idx,vv=pc.val;
 for(let i=0;i<ix.length;i++){
  const k=ix[i];let v=lux[k]+sign*vv[i];if(v<1e-4)v=0;lux[k]=v;
  pen[k]=level(amb+v)-L0;
 }
}
/* The arrays of a battle whose light is kept by tiles: made with the lux (lightChanged). */
function lazyStart(sim     ,Pw     ){
 const T=SCALE.tile;
 Pw.lazy=!!SCALE.on;
 Pw.tw=Math.max(1,Math.ceil(Pw.lw/T));Pw.th=Math.max(1,Math.ceil(Pw.lh/T));
 Pw.mat=Pw.lazy?new Uint8Array(Pw.tw*Pw.th):null;Pw.ops=Pw.lazy?[]:null;
 Pw.shadow=Pw.lazy&&SCALE.check?{lux:new Float32Array(Pw.lw*Pw.lh),pen:new Float32Array(Pw.lw*Pw.lh)}:null;
}
/* Fill tile t, if it has not been: every logged application that reaches it, in order. */
function fillTile(sim     ,Pw     ,t     ){
 if(Pw.mat[t])return;
 const tx=t%Pw.tw,ty=(t-tx)/Pw.tw,ops=Pw.ops;
 for(let i=0;i<ops.length;i++){const op=ops[i],p=op.vp;
  if(tx<p.tx0||tx>p.tx1||ty<p.ty0||ty>p.ty1)continue;
  applyPiece(Pw,op,pieceOf(sim,p,tx,ty));}
 Pw.mat[t]=1;SCALE.stats.tilesFilled++;
}
/* The tile of a metre cell of the light grid, filled (x, y in it). */
function fillAt(sim     ,Pw     ,x     ,y     ){
 const T=SCALE.tile;fillTile(sim,Pw,((y/T)|0)*Pw.tw+((x/T)|0));
 if(Pw.shadow){const k=y*Pw.lw+x;
  if(Math.fround(Pw.shadow.lux[k])!==Pw.lux[k]||Math.fround(Pw.shadow.pen[k])!==Pw.pen[k])
   throw new Error('light tiles: cell '+x+','+y+' has lux '+Pw.lux[k]+' and level '+Pw.pen[k]+' where the whole bake has '+Pw.shadow.lux[k]+' and '+Pw.shadow.pen[k]);}
}
/* Every tile filled (the checks, and a battle that turns the switch off). */
function fillAll(sim     ,Pw     ){for(let t=0;t<Pw.tw*Pw.th;t++)fillTile(sim,Pw,t);}
/* The switch turned off in a battle: every tile filled, and from then on the arrays kept whole as before. */
function lazyStop(sim     ,Pw     ){fillAll(sim,Pw);Pw.lazy=false;Pw.mat=null;Pw.ops=null;Pw.shadow=null;SCALE.stats.flushed++;}
/* The arrays emptied (relightRegion, the whole re-bake): 6.2's fill, and the log begun again. */
function luxEmptied(Pw     ){
 if(!Pw.lux)return;
 Pw.lux.fill(0);Pw.pen.fill(0);
 if(Pw.lazy){Pw.ops.length=0;if(Pw.shadow){Pw.shadow.lux.fill(0);Pw.shadow.pen.fill(0);}}
}
/* What the light holds, in bytes (the ledger, R34): the lux and level arrays, the occlusion raster and its blocks, the
   heights, and the patches (whole, or the tiles of them baked so far). */
SCALE.bytes=function(sim     ){
 const Pw=sim&&sim.power,o     ={lux:0,raster:0,heights:0,patches:0,tiles:0,lit:0};if(!Pw)return o;
 if(Pw.lux)o.lux=Pw.lux.byteLength+Pw.pen.byteLength;
 const R=Pw.raster;if(R){o.raster=R.lo1.byteLength*4;if(R.occ)o.raster+=R.occ.lo.byteLength*2;}
 if(Pw.heights)o.heights=Pw.heights.a.byteLength+Pw.heights.has.byteLength;
 for(const l of Pw.lights){const p     =l.patch;if(!p)continue;if(l.lit)o.lit++;
  if(p instanceof LazyPatch){for(const pc of (p       ).pieces)if(pc)o.patches+=pc.idx.byteLength+pc.val.byteLength;if((p       ).whole)o.patches+=(p       ).whole.idx.byteLength+(p       ).whole.val.byteLength;}
  else o.patches+=p.idx.byteLength+p.val.byteLength;}
 if(Pw.mat)o.tiles=Pw.mat.reduce((a     ,b     )=>a+b,0);
 o.total=o.lux+o.raster+o.heights+o.patches;
 return o;
};
/* ---- Living 1: light worked out again only where the structures changed (LIVING-PLAN §2.8) -----------------------

   stepPower used to rebuild the raster from every structure, bake every lit light again and lay them all down again,
   at most once in three seconds after anything was knocked down: 0.25 s on a 360 m village at night, 3.5 s on a grown
   1 km window. Now, when operations.js can say what changed since the raster was read (gridEditsSince):
   - the raster's cells in those boxes (and a cell round them) are emptied and every structure is laid on them again,
     in the order of this.objects, which is what a whole build gives those cells; the other cells are what a whole
     build gives them already, since nothing over them changed;
   - a light is baked again if any ray of its bake could cross one of those cells (its reach box, and the light itself,
     against the boxes, a cell wide on each side), or if it has been moved, turned or changed since it was baked; every
     other light's patch is what a bake against the new raster gives, since no ray of it meets a changed cell;
   - every lit light is laid down again in the order of Pw.lights, as the whole rebuild does it. The sum of the patches
     depends on the order they are added in (and on the sky's light at the time), so it is redone whole: it is a sum,
     cheap beside the bakes (the marches through the raster), which are what cost.
   Exact by construction; S.lightFastModel.check compares every regional re-bake with a whole one, to the bit. */
P.relightRegion=function(){
 const Pw=this.power,R=Pw.raster;
 if(!R||R.mark==null||!this.gridMark)return false;
 const w=Math.ceil(this.map.w/RC),h=Math.ceil(this.map.h/RC);
 if(R.w!==w||R.h!==h||R.n!==w*h)return false;
 const mark=this.gridMark(),edits=this.gridEditsSince(R.mark);
 if(!edits)return false;
 const rects=rectsOf(edits,w,h);
 relightIn(this,rects);
 Pw.walls={v:this.gridVersion,was:Pw.walls.v,in:rects};
 R.version=this.gridVersion;R.at=this.time;R.mark=mark;
 Pw.serial++;LIGHTS.regional++;
 if(LIGHTS.check)lightCheck(this);
 return true;
};
/* The raster's cells to lay again, as rectangles that do not overlap (so no cell gets a structure twice). */
function rectsOf(edits     ,w     ,h     ){
 const rects       =[];
 for(const e of edits){
  const x0=Math.max(0,Math.floor(e.x0/RC)-1),x1=Math.min(w-1,Math.floor(e.x1/RC)+1),y0=Math.max(0,Math.floor(e.y0/RC)-1),y1=Math.min(h-1,Math.floor(e.y1/RC)+1);
  if(x0<=x1&&y0<=y1)rects.push([x0,y0,x1,y1]);
 }
 for(let again=true;again;){again=false;
  for(let i=0;i<rects.length;i++)for(let j=i+1;j<rects.length;j++){
   const a=rects[i],b=rects[j];
   if(a[0]>b[2]||b[0]>a[2]||a[1]>b[3]||b[1]>a[3])continue;
   a[0]=Math.min(a[0],b[0]);a[1]=Math.min(a[1],b[1]);a[2]=Math.max(a[2],b[2]);a[3]=Math.max(a[3],b[3]);
   rects.splice(j,1);j--;again=true;}}
 return rects;
}
/* Those cells of the raster laid again, and the lights they could touch baked again. Then all of them are laid down
   again; or (few: lampsLaid, where the last bit of a sum is nothing anybody acts on) those alone are taken up. */
function relightIn(sim     ,rects     ,few      ){
 const Pw=sim.power,R=Pw.raster,w=R.w,h=R.h;
 for(const [x0,y0,x1,y1] of rects)for(let y=y0;y<=y1;y++){const k=y*w;R.lo1.fill(0,k+x0,k+x1+1);R.hi1.fill(-1,k+x0,k+x1+1);R.lo2.fill(0,k+x0,k+x1+1);R.hi2.fill(-1,k+x0,k+x1+1);LIGHTS.cells+=x1-x0+1;}
 if(rects.length)for(const o of sim.objects){
  const q=rasterBox(sim,o,w,h);if(!q)continue;
  for(const [x0,y0,x1,y1] of rects){
   const ax=Math.max(x0,q.x0),bx=Math.min(x1,q.x1),ay=Math.max(y0,q.y0),by=Math.min(y1,q.y1);
   for(let y=ay;y<=by;y++)for(let x=ax;x<=bx;x++)bandAdd(R,y*w+x,q.z0,q.z1);
  }
 }
 /* W1: and the blocks of the raster with any band in them, where it was laid again (clearRay). */
 if(R.occ)for(const [x0,y0,x1,y1] of rects)occLay(R,x0,y0,x1,y1);
 /* The lights whose bake could have changed. A ray of a bake runs from the light to a metre cell's middle inside its
    reach box (bakeLight), so every raster cell it is marched through lies in that box with the light added. */
 for(const l of Pw.lights){
  const p=l.patch;if(!p)continue;
  let stale=!srcSame(p,l);
  if(!stale&&rects.length){
   const reach=reachOf(l),bx0=Math.max(0,Math.floor(l.x-reach)),bx1=Math.min(Pw.lw-1,Math.ceil(l.x+reach)),by0=Math.max(0,Math.floor(l.y-reach)),by1=Math.min(Pw.lh-1,Math.ceil(l.y+reach));
   const lx0=Math.floor(Math.min(l.x,bx0)/RC)-1,lx1=Math.floor(Math.max(l.x,bx1+1)/RC)+1,ly0=Math.floor(Math.min(l.y,by0)/RC)-1,ly1=Math.floor(Math.max(l.y,by1+1)/RC)+1;
   for(const r of rects)if(!(r[0]>lx1||lx0>r[2]||r[1]>ly1||ly0>r[3])){stale=true;break;}
  }
  if(stale){if(few&&l.applied){sim.applyPatch(l,-1);l.applied=false;}l.patch=null;LIGHTS.rebaked++;}else LIGHTS.kept++;
 }
 if(few)return;
 /* Laid down again as the whole rebuild lays them. */
 luxEmptied(Pw);
 for(const l of Pw.lights){l.applied=false;if(l.lit){if(!l.patch)sim.bakeLight(l);sim.applyPatch(l,1);l.applied=true;}}
}
/* The check: the raster, every lit light's patch, the lux and the level as a whole rebuild gives them, bit for bit.
   It leaves the whole rebuild's answer in place (the same, or it has thrown). With the light kept by tiles (W1) every
   tile is filled before the two are compared, and the tiles that had not been filled are emptied again after: the
   check changes nothing a battle can read. */
function lightCheck(sim     ){
 const Pw=sim.power,R=Pw.raster,bits=(a     )=>a?new Uint32Array(a.buffer.slice(a.byteOffset,a.byteOffset+a.byteLength)):null;
 const wasFilled=Pw.lazy?Pw.mat.slice():null;
 if(Pw.lazy)fillAll(sim,Pw);
 const got     ={lo1:bits(R.lo1),hi1:bits(R.hi1),lo2:bits(R.lo2),hi2:bits(R.hi2),lux:bits(Pw.lux),pen:bits(Pw.pen),
  patch:Pw.lights.map((l     )=>l.lit&&l.patch?{idx:l.patch.idx,val:bits(l.patch.val)}:null)};
 const mark=R.mark;
 sim.buildLightRaster();
 luxEmptied(Pw);
 for(const l of Pw.lights){l.patch=null;l.applied=false;if(l.lit){sim.bakeLight(l);sim.applyPatch(l,1);l.applied=true;}}
 if(Pw.lazy)fillAll(sim,Pw);
 const same=(a     ,b     )=>{if(!a||!b)return a===b;if(a.length!==b.length)return false;for(let i=0;i<a.length;i++)if(a[i]!==b[i])return false;return true;};
 for(const k of ['lo1','hi1','lo2','hi2','lux','pen'])if(!same(got[k],bits(k in R?R[k]:Pw[k])))throw new Error('lights: the regional re-bake gives another '+k+' than a whole one');
 Pw.lights.forEach((l     ,i     )=>{const a=got.patch[i];if(!l.lit)return;
  if(!a||!same(a.idx,l.patch.idx)||!same(a.val,bits(l.patch.val)))throw new Error('lights: light '+l.id+' ('+l.kind+') is baked otherwise than a whole re-bake bakes it');});
 if(R.mark!==mark)throw new Error('lights: the record moved during the check');
 if(wasFilled&&Pw.lazy){const T=SCALE.tile,W=Pw.lw;
  for(let t=0;t<wasFilled.length;t++)if(!wasFilled[t]){
   const tx=t%Pw.tw,ty=(t-tx)/Pw.tw,x0=tx*T,x1=Math.min(W,x0+T),y1=Math.min(Pw.lh,ty*T+T);
   for(let y=ty*T;y<y1;y++){Pw.lux.fill(0,y*W+x0,y*W+x1);Pw.pen.fill(0,y*W+x0,y*W+x1);}
   Pw.mat[t]=0;}}
}
P.lightChanged=function(l     ){
 const Pw=this.power;if(!Pw)return;
 if(!Pw.lux){Pw.lux=new Float32Array(Pw.lw*Pw.lh);Pw.pen=new Float32Array(Pw.lw*Pw.lh);lazyStart(this,Pw);}
 else if(Pw.lazy&&!SCALE.on)lazyStop(this,Pw);
 if(l.lit){if(!l.patch)this.bakeLight(l);this.applyPatch(l,1);l.applied=true;}
 else if(l.applied){this.applyPatch(l,-1);l.applied=false;}
 Pw.changed=this.time;Pw.serial++;
 /* (Glass and windows) a room's bulb: the light inside its building as well */
 if(l.kind==='room'&&this.interiorLampChanged)this.interiorLampChanged(l);
};
/* ---- (Already fought 7.407) the light of a battle that is laid, not stepped (ghost.ts: one fought on a core of its
   own, or read from a file)

   Its lamps come to it as the battle changes them. Their light on the ground does not: it is worked out from the lamps,
   the walls and the ground, all of which this battle has, so it is worked out again here, by the same bakes and in the
   tiles something reads. It used to be copied with the lamps, and every lit lamp's patch holds the one table of the
   ground's heights they are all baked over (9 MB a square kilometre): a village of 496 lamps copied it 496 times,
   4.5 GB, so a battle at night with its streets lit could be neither fought on a core of its own nor written down.

   Called after each step is laid; changed: whether anything of the network was in it; now: nothing is still to come (a
   jump through a file has laid all there is of that moment, ghost.ts ghostSettled). A lamp lit, put out, moved,
   turned or made brighter since it was laid down is taken up and laid down again, as lightChanged does it. When the
   battle has taken its walls again (Pw.walls: which walls they are, which it had before, and the cells it laid again) this
   one takes its own in the same cells, a fifth of a second after: by then everything that fell has been laid here too (a
   wall may come a tenth late, GH.members.objects). All of them, where it is not what the battle had before (a jump). A searchlight's patch is kept by where
   it points, as life.ts keeps it: it reaches over the whole map, and sweeps back and forth over the same few bearings. */
const LAID=new WeakMap         ();
P.lampsLaid=function(changed     ,now     ){
 const Pw=this.power;if(!Pw||!Pw.lights)return;
 let L=LAID.get(Pw);if(!L)LAID.set(Pw,L={walls:0,due:null,whole:false,n:Pw.lights.length,turned:new Map(),again:0});
 const W=Pw.walls;
 if(W&&W.v!==L.walls){if(W.was!==L.walls||!W.in||L.due!==null)L.whole=true;L.walls=W.v;L.due=this.time+.2;}
 const again=L.due!==null&&(now||this.time>=L.due||this.time<L.due-1);
 if(!again&&!changed)return;
 if(!Pw.lux&&Pw.lights.some((l     )=>l.lit)){Pw.lux=new Float32Array(Pw.lw*Pw.lh);Pw.pen=new Float32Array(Pw.lw*Pw.lh);lazyStart(this,Pw);}
 if(again){
  L.due=null;L.turned.clear();
  if(Pw.raster&&!L.whole)relightIn(this,W.in,true);
  else{if(Pw.raster)this.buildLightRaster();for(const l of Pw.lights)l.patch=null;}
  L.again++;
 }
 /* all laid down afresh: the walls moved, a lamp is no longer there (a jump back to before it was hung), or the log of
    what was laid and taken up has grown long (a searchlight adds two to it at every turn) */
 if(Pw.lux&&(again&&L.whole||Pw.lights.length<L.n||Pw.ops&&Pw.ops.length>4*Pw.lights.length+400)){luxEmptied(Pw);for(const l of Pw.lights)l.applied=false;}
 L.n=Pw.lights.length;if(again)L.whole=false;
 for(const l of Pw.lights){
  const p=l.patch;
  if(l.applied&&p&&l.lit&&srcSame(p,l))continue;
  if(l.applied){if(p)this.applyPatch(l,-1);l.applied=false;}
  if(!l.lit)continue;
  if(!p||!srcSame(p,l)){
   const at=l.lifeSearch?l.id+':'+l.yaw:null,was=at===null?null:L.turned.get(at);
   if(was&&srcSame(was,l))l.patch=was;else{l.patch=null;this.bakeLight(l);if(at!==null)L.turned.set(at,l.patch);}
  }
  this.applyPatch(l,1);l.applied=true;
 }
};
/* Which light it is now, for a picture kept of it: the network's own count, and this battle's of the times it took its walls
   again since (apart: the count is the battle's, and stays what it says). */
P.lightSerial=function(){const Pw=this.power,L=Pw&&LAID.get(Pw);return Pw?Pw.serial+(L?L.again/1024:0):0;};
P.applyPatch=function(l     ,sign     ){
 const Pw=this.power,p     =l.patch;if(!p)return;
 if(Pw.lazy&&p instanceof LazyPatch){
  /* Logged, and applied at once to the tiles already filled; the others take it when they are filled. */
  const amb=this.ambientLux(),op={vp:p,sign,amb,L0:level(amb)};
  Pw.ops.push(op);SCALE.stats.ops++;
  for(let ty=(p       ).ty0;ty<=(p       ).ty1;ty++)for(let tx=(p       ).tx0;tx<=(p       ).tx1;tx++){const t=ty*Pw.tw+tx;if(Pw.mat[t])applyPiece(Pw,op,pieceOf(this,p,tx,ty));}
  if(Pw.shadow){const w=wholeOf(p),lux=Pw.shadow.lux,pen=Pw.shadow.pen;
   for(let i=0;i<w.idx.length;i++){const k=w.idx[i];let v=lux[k]+sign*w.val[i];if(v<1e-4)v=0;lux[k]=v;pen[k]=level(amb+v)-op.L0;}}
  return;
 }
 if(Pw.lazy)lazyStop(this,Pw);
 const lux=Pw.lux,pen=Pw.pen,amb=this.ambientLux(),L0=level(amb),pi=p.idx,pv=p.val;
 for(let i=0;i<pi.length;i++){
  const k=pi[i];let v=lux[k]+sign*pv[i];if(v<1e-4)v=0;lux[k]=v;
  pen[k]=level(amb+v)-L0;
 }
};
/* (As dark as it is 7.421) The lamps' share over the night, laid again for the sky's light as it is now: the moon has risen, or a
   cloud has gone over it (night-light.ts, when it has moved by a quarter). The lux of the lamps is what it was; what they
   stand out by is not. Tiles not worked out yet take the new night when they are. */
P.relayPen=function(){
 const Pw=this.power;if(!Pw||!Pw.lux||!Pw.pen)return;
 const amb=this.ambientLux(),L0=level(amb);
 if(Pw.ops)for(const op of Pw.ops){op.amb=amb;op.L0=L0;}
 const lay=(lux     ,pen     )=>{for(let i=0;i<lux.length;i++)if(lux[i]>0)pen[i]=level(amb+lux[i])-L0;};
 lay(Pw.lux,Pw.pen);if(Pw.shadow)lay(Pw.shadow.lux,Pw.shadow.pen);
};
/* Lux from the lamps and rooms at a point. */
P.staticLux=function(p     ){
 const Pw=this.power;if(!Pw||!Pw.lux)return 0;
 const x=p.x|0,y=p.y|0;if(x<0||y<0||x>=Pw.lw||y>=Pw.lh)return 0;
 if(Pw.lazy){if(SCALE.on)fillAt(this,Pw,x,y);else lazyStop(this,Pw);}
 return Pw.lux[y*Pw.lw+x];
};
/* Level above the night the static light gives a point: what the route-finder and cover search read. */
P.litAbove=function(p     ){
 const Pw=this.power;if(!Pw||!Pw.pen)return 0;
 const x=p.x|0,y=p.y|0;if(x<0||y<0||x>=Pw.lw||y>=Pw.lh)return 0;
 if(Pw.lazy){if(SCALE.on)fillAt(this,Pw,x,y);else lazyStop(this,Pw);}
 return Pw.pen[y*Pw.lw+x];
};
/* Whether the light of a tile of the light grid has been worked out, and the tiles in a box filled (for what draws the
   light: a picture of the ground in view need not wait for the light of the whole map). */
P.lightTileFilled=function(x     ,y     ){
 const Pw=this.power;if(!Pw||!Pw.lux)return true;if(!Pw.lazy)return true;
 const T=SCALE.tile,tx=(x/T)|0,ty=(y/T)|0;return!(tx>=0&&ty>=0&&tx<Pw.tw&&ty<Pw.th)||!!Pw.mat[ty*Pw.tw+tx];
};
/* The light's patches over a box of the ground, a tile at a time, for what draws it (gl-world.js's light texture need
   not bake every light of the map to draw the ground in view): fn(light, idx, val) for every lit light with a patch,
   in the order of the lights, once for each tile of the box its patch reaches (a patch baked whole: once, whole); idx
   and val are as a patch's. It bakes the tiles it is asked for, as a read would, and changes nothing a battle reads. */
P.lightPiecesIn=function(x0     ,y0     ,x1     ,y1     ,fn     ){
 const Pw=this.power;if(!Pw)return 0;
 const T=SCALE.tile,a=Math.floor(x0/T),b=Math.floor(x1/T),c=Math.floor(y0/T),d=Math.floor(y1/T);let n=0;
 for(const l of Pw.lights){const p     =l.patch;if(!l.lit||!p)continue;
  if(p instanceof LazyPatch){
   for(let ty=Math.max(c,(p       ).ty0);ty<=Math.min(d,(p       ).ty1);ty++)for(let tx=Math.max(a,(p       ).tx0);tx<=Math.min(b,(p       ).tx1);tx++){const pc=pieceOf(this,p,tx,ty);fn(l,pc.idx,pc.val);n++;}
  }else{fn(l,p.idx,p.val);n++;}
 }
 return n;
};
P.fillLightTiles=function(x0     ,y0     ,x1     ,y1     ){
 const Pw=this.power;if(!Pw||!Pw.lux||!Pw.lazy)return 0;
 if(!SCALE.on){lazyStop(this,Pw);return 0;}
 const T=SCALE.tile;let n=0;
 const a=Math.max(0,Math.floor(x0/T)),b=Math.min(Pw.tw-1,Math.floor(x1/T)),c=Math.max(0,Math.floor(y0/T)),d=Math.min(Pw.th-1,Math.floor(y1/T));
 for(let ty=c;ty<=d;ty++)for(let tx=a;tx<=b;tx++){const t=ty*Pw.tw+tx;if(!Pw.mat[t]){fillTile(this,Pw,t);n++;}}
 return n;
};

/* ---- everything that lights a point ----------------------------------------------------------- */

/* Burning things light the ground round them. A house well alight is a few thousand candela of
   flame, and it lights the street. Not blocked by walls: it is big, it is moving, and it is lighting
   the smoke over itself. */
function fireLux(sim     ,p     ){
 let E=0;
 for(const f of sim.fires||[]){
  const I=800*(f.intensity||0)*Math.max(1,(f.r||1)*(f.r||1));
  if(I<1)continue;
  const d2=(p.x-f.x)**2+(p.y-f.y)**2+4;
  if(d2>3600)continue;
  E+=I/d2;
 }
 return E;
}
/* A light on a weapon, in the cone in front of it. */
function torchLux(sim     ,p     ){
 let E=0;
 for(const u of sim._torches||[]){
  if(!u.alive||!u.torch)continue;
  const dx=p.x-u.x,dy=p.y-u.y,d2=dx*dx+dy*dy;
  if(d2>400||d2<.04)continue;
  const d=Math.sqrt(d2),c=(dx*CinderDMath.cos(u.head??u.angle)+dy*CinderDMath.sin(u.head??u.angle))/d;
  if(c<.94)continue;
  E+=12000*(c-.94)/.06/(d2+1);
 }
 return E;
}
/* Everything: the sky, the network, flares, fires, torches. */
P.luxAt=function(p     ,skipFlares     ){
 /* (As dark as it is 7.421) by night the sky's light where he stands, not on open ground: the moon behind a house or through
    a tree (night-light.ts skyLuxAt); indoors the rooms' own factor asks for the open sky's (interior-light.ts) */
 let E=this.skyLuxAt&&this._skyOpen!==true?this.skyLuxAt(p):this._cloudLit?this.skyOver(p):this.ambientLux();   // (Borrowed light 7.425: with the cloud a lamp has lit, cloud-light.ts)
 if(this.power&&this.power.lux)E+=this.staticLux(p);
 if(!skipFlares&&this.flareLux)E+=this.flareLux(p);
 if(this.fires&&this.fires.length)E+=fireLux(this,p);
 /* (By their own light 7.422) every lamp that throws a beam, by its own optics and stopped by walls (beams.ts); without it, the old cone */
 if(S.beamModel&&S.beamModel.on){if(this._beams)E+=this.beamLuxAt(p);}
 else if(this._torches&&this._torches.length)E+=torchLux(this,p);
 return E;
};
P.lightLevelAt=function(p     ){return level(this.luxAt(p));};
/* Is there anything on the field but the sky? Perception skips the light arithmetic when not. (As dark as it is 7.421) By night there
   always is: the shadow of every wall and tree under the moon, and the inside of every house. */
P.hasLocalLight=function(){
 return !!(deep()&&this.isDark&&this.isDark())||!!(this.power&&this.power.lux&&this.power.serial)||!!(this.flares&&this.flares.length)||!!(this.fires&&this.fires.length)||!!(this._torches&&this._torches.length)||!!this._beams;
};

/* ---- damage ----------------------------------------------------------------------------------- */

P.breakLight=function(l     ,why     ){
 if(l.broken)return;
 l.broken=true;l.hp=0;
 this.effects?.push({x:l.x,y:l.y,z:l.z,type:'sparks',life:.6,max:.6,scale:.6});
 this.sound?.('glass',{x:l.x,y:l.y,material:'glass',volume:.8});
 if(l.lit){l.lit=false;this.lightChanged(l);}
 this.power.events.push({t:this.time,kind:'lamp',id:l.id,why});
};
P.killNode=function(n     ,why     ){
 const Pw=this.power;if(!Pw||n.dead)return;
 n.dead=true;n.hp=0;
 if(n.kind==='pole'){
  /* A pole down takes its span, and the conductors are on the ground: very likely a short. */
  n.fallen=true;
  this.effects?.push({x:n.x,y:n.y,z:n.z,type:'sparks',life:1.2,max:1.2,scale:1.4});
  this.sound?.('arc',{x:n.x,y:n.y,volume:.9});
  for(const l of Pw.lights)if(l.pole===n.id&&!l.broken){l.broken=true;l.hp=0;}
  /* (The grid 7.303) both its circuits are on the ground, and a transformer on it goes with it */
  if(Pw.mvOrder){
   if(n.xfmr&&!n.xfmrDead)this.killTransformer(n,why);
   /* (The grid 7.303, piece C) its conductors on the ground: what they draw where they lie says who above sees it */
   if(n.mv){let I=0;for(const s of Pw.spans)if(s.c==='mv'&&!s.underground&&(s.a===n.id||s.b===n.id)){const r=this.gridLineDown(s,s.b===n.id?1:0,why);if(s.b===n.id)I+=r.I;}
    const seen=this.gridFaultSeen(n,I);this.powerFault(n.id,why,!!seen,'mv',seen==='feeder');}
   /* (Live wires 7.305) its bundle is pulled down with it, whole: four cores in their own insulation, lying in the street
      and still carrying the circuit to the houses past it (an aerial bundle's virtue). Only a cut faults it. */
   if(n.lv)n.lvThrough=true;
  }else this.powerFault(n.id,why,hash(n.id,Pw.faults,5)<POWER.shortChance);
 }else if(n.kind==='service'){this.powerFault(n.id,why,false);}
 else if(n.kind==='genset'){this.sound?.('arc',{x:n.x,y:n.y,volume:.6});}
 Pw.dirty=true;
 Pw.events.push({t:this.time,kind:'node',id:n.id,why});
};
/* A transformer can: shot or burst, it goes with a flash and a bang and takes its branch with it. (Arc flash) The flash is
   the battle's: its arc's light, heat and bang (lightning.ts arcFlash) for the men about it, a record the eyes and radios
   read; the page draws it from the record. */
P.killTransformer=function(p     ,why     ){
 const Pw=this.power;if(!Pw||p.xfmrDead)return;
 p.xfmrDead=true;p.lampFeedDead=true;
 /* (The grid 7.303) the flash at the tank, where it hangs or stands */
 const tx=p.tank?p.tank.x:p.x,ty=p.tank?p.tank.y:p.y;
 const xz=p.xz??POWER.xfmr.z,zA=(this.heightAt?this.heightAt(tx,ty)||0:0)+xz,rec=this.arcFlash?this.arcFlash({x:tx,y:ty,z:zA},why):null;
 this.effects?.push({x:tx,y:ty,z:rec?zA:xz,type:'arc',life:.5,max:.5,scale:1.6,E:rec?rec.E:null,dur:rec?rec.dur:null});
 this.sound?.('arc',{x:tx,y:ty,volume:1.2});
 /* (The grid 7.303) its own fuses on the primary blow, and the feeder blinks as its recloser sees the fault go by */
 if(Pw.mvOrder&&p.tx!=null){const t=Pw.tx[p.tx];t.fuse=true;t.dead=true;this.powerFault(p.id,why,false,'mv');}
 else{this.powerFault(p.id,why,false);
  for(const n of Pw.nodes)if(n.kind==='service'&&n.up===p.id)n.fuse=true;}
 Pw.dirty=true;
 Pw.events.push({t:this.time,kind:'xfmr',id:p.id,why});
 this.log?.('POWER','A transformer on the street went with a flash ('+why+'): the houses on it are dark.');
};
/* A burst: lamps, cans, poles and the spans between them. */
P.blast=function(p     ){
 const r=blast.call(this,p);
 const Pw=this.power;if(!Pw)return r;
 const k=clamp(p.blastScale||1,.1,6),R=4.5*Math.sqrt(k);
 for(const l of Pw.lights){
  if(l.broken)continue;
  const d=Math.hypot(l.x-p.x,l.y-p.y,(l.z-(p.z||0))*.6);
  if(d<R*1.6&&hash(l.id,Pw.faults,(this.time*10)|0)<(1-d/(R*1.6)))this.breakLight(l,'blast');
 }
 for(const n of Pw.nodes){
  if(n.dead||(n.kind!=='pole'&&n.kind!=='service'&&n.kind!=='genset'))continue;
  const d=Math.hypot(n.x-p.x,n.y-p.y);
  if(d>R*1.2)continue;
  n.hp-=(1-d/(R*1.2))*260*k;
  if(n.kind==='pole'&&n.xfmr&&!n.xfmrDead&&d<R)this.killTransformer(n,'a burst beside it');
  if(n.hp<=0)this.killNode(n,'a burst');
 }
 /* Spans: a burst under the line cuts the conductors, and the ends fall. */
 for(const s of Pw.spans){
  /* (The grid 7.303) a span is of one circuit: the primary's is cut at its far pole (cut), the secondary's (lvCut) */
  const key=s.c==='lv'?'lvCut':'cut';
  const a=Pw.nodes[s.a],b=Pw.nodes[s.b];if(!a||!b||b[key]||b.dead||s.underground)continue;
  const dx=b.x-a.x,dy=b.y-a.y,l2=dx*dx+dy*dy||1,t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/l2,0,1);
  const d=Math.hypot(a.x+dx*t-p.x,a.y+dy*t-p.y);
  const reach=R*.7*Math.sqrt(k);
  if(d<reach&&hash(b.id+(s.c==='lv'?100000:0),Pw.faults,(this.time*10)|0)<.25+.6*(1-d/reach)){b[key]=true;Pw.dirty=true;this.effects?.push({x:a.x+dx*t,y:a.y+dy*t,z:6,type:'sparks',life:.9,max:.9,scale:1});
   /* (The grid 7.303, piece C) the primary's pieces on the ground: a fault its protection sees only if they draw enough */
   if(Pw.mvOrder&&s.c==='mv'){const seen=this.gridFaultSeen(b,this.gridLineDown(s,t,'a line brought down by a burst').I);this.powerFault(b.id,'a line brought down by a burst',!!seen,'mv',seen==='feeder');}
   /* (Live wires 7.305) the secondary's bundle cut: the arc between its cut cores is a fault its circuit's fuse clears
      only if it melts before the arc has burnt them apart (power-grid.ts gridLvCut); else its pieces lie live */
   else if(Pw.mvOrder&&s.c==='lv'){const why='a line brought down by a burst',cut=this.gridLvCut(s,t,why);this.gridLineDown(s,t,why);
    if(cut.blows)this.powerFault(b.id,why,true,'lv');else Pw.faults++;}
   else this.powerFault(b.id,'a line brought down by a burst',s.c==='lv'||hash(b.id,Pw.faults,3)<POWER.shortChance,s.c);}
 }
 return r;
};
/* Rounds: a lamp head is a thing a round can go through, and a transformer can a thing it can hole. */
P.updateProjectiles=function(dt     ){
 const Pw=this.power;
 if(!Pw||!updateProjectiles)return updateProjectiles?updateProjectiles.call(this,dt):undefined;
 const list=this.projectiles,n=list.length;
 if(!n)return updateProjectiles.call(this,dt);
 const pre=new Float64Array(n*3);
 for(let i=0;i<n;i++){const p=list[i];pre[i*3]=p.x;pre[i*3+1]=p.y;pre[i*3+2]=p.z;}
 const r=updateProjectiles.call(this,dt);
 const low=!!(this.searchlights&&this.searchlights.length);   // (By their own light 7.422) a searchlight's glass is a yard over the ground (searchlight.ts)
 for(let i=0;i<n;i++){
  const p=list[i];if(p.kind==='rocket'||p.z<3&&!low)continue;
  const ax=pre[i*3],ay=pre[i*3+1],az=pre[i*3+2],bx=p.x,by=p.y,bz=p.z;
  if(Math.max(az,bz)<3.5&&!low)continue;
  const dx=bx-ax,dy=by-ay,dz=bz-az,l2=dx*dx+dy*dy+dz*dz||1;
  for(const l of Pw.lights){
   if(l.broken||l.kind==='room')continue;
   const t=clamp(((l.x-ax)*dx+(l.y-ay)*dy+(l.z-az)*dz)/l2,0,1);
   const ex=ax+dx*t-l.x,ey=ay+dy*t-l.y,ez=az+dz*t-l.z;
   const R=l.r||POWER.headR;
   if(ex*ex+ey*ey+ez*ez<R*R){this.breakLight(l,'shot out');this.stats.lampsShot=(this.stats.lampsShot||0)+1;}
  }
  for(const nd of Pw.nodes){
   if(!nd.xfmr||nd.xfmrDead)continue;
   /* (The grid 7.303) the tank where it hangs or stands, over the ground it stands on, at its own size */
   const T=nd.tank,cx=T?T.x:nd.x,cy=T?T.y:nd.y,R=T?Math.max(T.w,T.d)/2:POWER.xfmr.r,hh=T?T.h/2:POWER.xfmr.h/2;
   const tz=(Pw.mvOrder&&this.heightAt?this.heightAt(cx,cy)||0:0)+(nd.xz??POWER.xfmr.z);
   const t=clamp(((cx-ax)*dx+(cy-ay)*dy+(tz-az)*dz)/l2,0,1);
   const ex=ax+dx*t-cx,ey=ay+dy*t-cy,ez=az+dz*t-tz;
   if(ex*ex+ey*ey<R*R&&Math.abs(ez)<hh){
    nd.xfmrHp=(nd.xfmrHp??POWER.xfmr.hp)-(p.energy||60)*.02;
    this.effects?.push({x:cx,y:cy,z:tz,type:'sparks',life:.25,max:.25,scale:.4});
    if(nd.xfmrHp<=0)this.killTransformer(nd,'holed by fire');
   }
  }
 }
 return r;
};
/* Lightning finds the tallest thing, and a line is a long tall thing: near a strike the feeder
   trips, and further off the surge alone can. (Lightning strikes) A flash that struck the line itself (lightning.ts finds it as it
   finds any tall thing) flashes its insulation over, and takes a transformer on the struck pole with it; a stroke near it
   induces a voltage on it, Rusck's V = 30 I h / y kV (I its peak in kA, h the line's height, y how far off it struck),
   and where that passes what the insulation holds the line flashes over: the feeder trips, and the recloser brings it
   back. So a big stroke trips a line a hundred metres off, a small one only beside it. */
const segDist=(x        ,y        ,ax        ,ay        ,bx        ,by        )=>{const vx=bx-ax,vy=by-ay,l2=vx*vx+vy*vy||1,t=clamp(((x-ax)*vx+(y-ay)*vy)/l2,0,1);return Math.hypot(x-ax-vx*t,y-ay-vy*t);};
if(lightning)P.lightningStrike=function(opts      ){
 const s=lightning.call(this,opts);
 const Pw=this.power,LT=S.lightningModel;
 if(Pw&&s&&!Pw.feedDead&&LT&&LT.on===true&&s.I!=null){
  if(s.what==='pole'||s.what==='line'){
   const pole=s.poleId!=null?Pw.nodes[s.poleId]:null;
   if(pole&&pole.xfmr&&!pole.xfmrDead)this.killTransformer(pole,'struck by lightning');
   else this.powerFault(pole?pole.id:0,'lightning on the line',false);
  }else{
   let y=Infinity;
   for(const sp of Pw.spans){const a=Pw.nodes[sp.a],b=Pw.nodes[sp.b];if(!a||!b||sp.underground)continue;y=Math.min(y,segDist(s.x,s.y,a.x,a.y,b.x,b.y));}
   const V=30*s.I*POWER.surge.lineH/Math.max(1,y);
   if(V>=POWER.surge.cfo)this.powerFault(0,'a lightning surge on the feeder ('+Math.round(V)+' kV induced at '+Math.round(y)+' m)',false);
  }
  return s;
 }
 if(Pw&&s&&!Pw.feedDead){
  let near=Infinity;
  for(const n of Pw.nodes)if(n.kind==='pole'){const d=Math.hypot(n.x-s.x,n.y-s.y);if(d<near)near=d;}
  if(near<POWER.surge.near){
   const pole=Pw.nodes.filter((n     )=>n.kind==='pole').sort((a     ,b     )=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y))[0];
   if(pole&&pole.xfmr&&this.stormRandom&&this.stormRandom()<.5)this.killTransformer(pole,'struck by lightning');
   else this.powerFault(pole?pole.id:0,'lightning on the line',false);
  }else if(near<POWER.surge.far&&this.stormRandom&&this.stormRandom()<POWER.surge.chance*(1-near/POWER.surge.far))
   this.powerFault(0,'a lightning surge on the feeder',false);
 }
 return s;
};

/* ---- what men do about it --------------------------------------------------------------------- */

/* Does this man care whether he is in the light? At night, with the enemy known to be about. */
P.careAboutLight=function(u     ){
 if(!u||u.vehicle||u.zombie||!this.power||!this.power.serial)return false;
 if(u._lcT===this.tick)return u._lc;
 let care=false;
 if(this.isDark&&this.isDark()){
  const th=this.soldierThreat?this.soldierThreat(u):u.memory;
  care=!!th&&this.time-th.time<90&&!(this.forcedMan&&this.forcedMan(u));
 }
 u._lcT=this.tick;u._lc=care;
 return care;
};
/* The route-finder: lit ground costs, for a man who would rather not be seen crossing it. */
P.routeCost=function(u     ,a     ,b     ,vehicle     ){
 const c=routeCost?routeCost.call(this,u,a,b,vehicle):0;
 if(vehicle||!this.careAboutLight(u))return c;
 const lit=this.litAbove(b);
 return lit>.08?c+lit*POWER.lightPath:c;
};
/* The same cost as a number for the cell stepped into, for the route search to work out once per cell (Engine 6.0,
   operations.js). Whether he cares is asked once, at the first edge priced, as the chain first asked it. */
P.routeCost.layer={inner:routeCost,prepare(u     ,vehicle     ){
 if(vehicle||!this.careAboutLight(u))return null;
 return function(           x     ,y     ){const lit=this.litAbove({x,y});return lit>.08?lit*POWER.lightPath:0;};
}};
/* The cover search: a spot in a pool of light is a worse spot. */
P.lightCost=function(c     ,u     ){
 if(!this.careAboutLight(u))return 0;
 const lit=this.litAbove(c);
 return lit>.05?lit*POWER.lightCover:0;
};

/* Light discipline in a room: soldiers do not stand about in a lit room at night. The first man in
   puts it out a few seconds later. A headquarters or an aid post that means to work at night keeps
   its own lights, behind blackout. */
P.roomDiscipline=function(){
 const Pw=this.power;if(!Pw||!(this.isDark&&this.isDark()))return;
 /* W1: the men who could be in the room, from the men index (men-index.js: every man within the distance asked, and
    more, in the order of the roll), so the first man found in it is the one the walk over every man found. */
 const near=SCALE.on&&this.menNear?[]:null,units=this.units;
 for(const l of Pw.lights){
  if(l.kind!=='room'||!l.on||l.team!=null)continue;
  /* (Glass and windows) a bulb upstairs: nobody stands on the storeys over a ground floor yet, so a man under it in
     the room below is not in its room */
  if(l.storey>0)continue;
  let inside=null;
  if(near){
   this.menNear((l.rx0+l.rx1)/2,(l.ry0+l.ry1)/2,Math.hypot(l.rx1-l.rx0,l.ry1-l.ry0)/2+.01,near);SCALE.stats.roomsAsked++;
   for(let i=0;i<near.length;i++){const u=units[near[i]];
    if(!u.alive||u.zombie||u.vehicle)continue;
    if(u.x>l.rx0&&u.x<l.rx1&&u.y>l.ry0&&u.y<l.ry1){inside=u;break;}}
  }else for(const u of this.units){
   if(!u.alive||u.zombie||u.vehicle)continue;
   if(u.x>l.rx0&&u.x<l.rx1&&u.y>l.ry0&&u.y<l.ry1){inside=u;break;}
  }
  if(!inside){l.seenAt=null;continue;}
  l.seenAt??=this.time;
  const wait=POWER.switchOff[0]+hash(l.id,inside.id|0,7)*(POWER.switchOff[1]-POWER.switchOff[0]);
  if(this.time-l.seenAt>=wait){
   l.on=false;l.offBy=inside.id;
   if(l.lit){l.lit=false;this.lightChanged(l);}
   Pw.events.push({t:this.time,kind:'switch',id:l.id,by:inside.id});
   if(!Pw.switchLogged?.[inside.team]){(Pw.switchLogged??={})[inside.team]=true;
    this.log?.(inside.team===0?'LIGHT DISCIPLINE':'LIGHT DISCIPLINE / THEM',(inside.team===0?'Our men':'Their men')+' are putting out the lights in the buildings they move into.');}
  }
 }
};

/* Shooting out a lamp. A section at night with a lamp lighting the ground it is on, or has to cross,
   and the enemy about, has a rifleman put it out. It is a small target: a few rounds, sometimes more. */
function litAtSection(sim     ,men     ){
 let best=null,bestE=0;
 for(const l of sim.power.lights){
  if(!l.lit||l.broken||l.kind==='room'||l.team!=null)continue;
  let E=0;
  for(const u of men){
   if(Math.abs(u.x-l.x)>45||Math.abs(u.y-l.y)>45)continue;
   const e=sourceLux(l,u.x,u.y,(sim.heightAt?.(u.x,u.y)||0)+1);
   if(e>POWER.shootOut.lux)E+=e;
   const s=u.slot;if(s&&Math.hypot(s.x-l.x,s.y-l.y)<30){const e2=sourceLux(l,s.x,s.y,1);if(e2>POWER.shootOut.lux)E+=e2*.7;}
  }
  if(E>bestE){bestE=E;best=l;}
 }
 /* (By their own light 7.422) the other side's searchlight, by what it puts on their eyes */
 if(sim.lampToEye)for(const q of sim.searchlights||[]){
  if(!(q.k>.3)||q.broken||q.light==null||q.team===men[0].team)continue;
  let E=0;for(const u of men)E+=Math.min(60,sim.lampToEye(u,sim.objects[q.box]));
  if(E>bestE){bestE=E;best=sim.power.lights[q.light];}
 }
 return best;
}
P.shootOutLights=function(sec     ){
 const Pw=this.power;if(!Pw||!(this.isDark&&this.isDark()))return;
 if(this.time<(sec.lampAt||0))return;
 sec.lampAt=this.time+POWER.shootOut.every;
 const th=sec.threat;
 if(!th||this.time-th.time>90)return;
 const men=this.sectionMembers(sec.key).filter((u     )=>u.alive&&!u.incapacitated&&!u.vehicle);
 if(!men.length)return;
 const lamp=litAtSection(this,men);
 if(!lamp){for(const u of men)if(u.lampTarget!=null)u.lampTarget=null;return;}
 if(men.some((u     )=>u.lampTarget===lamp.id&&this.time<u.lampUntil))return;
 const shooters=men.filter((u     )=>['RIFLE','SCOUT','MARKSMAN','ENGINEER','BREACHER'].includes(u.weapon)&&!u.pinned&&u.suppression<.5&&
  !(u.seen&&u.seen.length)&&dist(u,lamp)<(lamp.search?POWER.shootOut.great:POWER.shootOut.range)&&(u.rounds||0)>0)
  .sort((a     ,b     )=>dist(a,lamp)-dist(b,lamp));
 for(const u of shooters){
  const eye=this.eyeAt(u,{x:0,y:0,z:0});   // his eye (operations.js eyeAt)
  if(!this.lightClear(eye,{x:lamp.x,y:lamp.y,z:lamp.z}))continue;
  u.lampTarget=lamp.id;u.lampUntil=this.time+10;
  this.shout?.(sec,u,'GET THAT LIGHT!','routine');
  return u;
 }
};
/* The lamp is his fire task until it is out or he has something better to shoot. */
if(firePlan)P.firePlan=function(u     ,s     ,far     ){
 const r=firePlan.call(this,u,s,far);
 if(u.lampTarget!=null&&this.power){
  const l=this.power.lights[u.lampTarget];
  if(!l||l.broken||!l.lit||this.time>u.lampUntil||far||(u.seen&&u.seen.length)){u.lampTarget=null;return r;}
  u.fireAt={x:l.x,y:l.y,aimZ:l.z,id:'lamp:'+l.id,lamp:l.id};
  u.intent=l.search?'Shooting out the searchlight':'Shooting out the street light';
 }
 return r;
};
if(drill)P.drillSection=function(sec     ){
 const r=drill.call(this,sec);
 if(this.power&&(this.power.serial||this.searchlights&&this.searchlights.length))this.shootOutLights(sec);
 return r;
};

/* ---- running ------------------------------------------------------------------------------------ */

P.stepPower=function(dt     ){
 const Pw=this.power;if(!Pw)return;
 if(Pw.lazy&&!SCALE.on)lazyStop(this,Pw);
 /* Knocked-down walls let light through: rebuild the raster and re-bake what is lit. Throttled. */
 if(Pw.raster&&Pw.raster.version!==this.gridVersion&&this.time-Pw.raster.at>3&&!(LIGHTS.on&&this.relightRegion())){
  this.buildLightRaster();
  luxEmptied(Pw);
  for(const l of Pw.lights){l.patch=null;l.applied=false;if(l.lit){this.bakeLight(l);this.applyPatch(l,1);l.applied=true;}}
  Pw.walls={v:this.gridVersion,was:Pw.walls.v,in:null};Pw.serial++;LIGHTS.full++;
 }
 /* The recloser. */
 for(const f of Pw.feeds){
  const br=this.breakerOf(f);
  if(br.outageUntil&&this.time>=br.outageUntil&&!br.lockout){
   br.outageUntil=0;Pw.dirty=true;
   /* (The grid 7.303) closed again onto a fault in a fused branch: the branch's fuse melts before the recloser's slow
      trip, and only the branch stays dark */
   if(br.fuseAt&&br.fuseAt.length){
    for(const id of br.fuseAt){const h=Pw.nodes[id];if(h&&!h.fuse){h.fuse=true;Pw.events.push({t:this.time,kind:'fuse',spur:h.spur,feed:f});
     this.log?.('POWER','The lights blinked and came back, all but one branch of the line: its fuse has blown.');}}
    br.fuseAt=null;
   }
   /* Reclosing onto a fault that is still there trips it again. */
   if(br.persistent)this.powerFault(f,'reclosed onto the same fault',true);
  }
 }
 /* Vehicles through poles. A driver steers round a pole — the poles are not in the route-finder, so
    a lorry cutting a corner past one is a near thing, not a crash. A tank driving through a town
    takes them down without noticing, and a vehicle with nobody driving it hits whatever is there. */
 if(this.vehicles&&this.vehicles.length&&this.tick%6===0)for(const v of this.vehicles){
  if(!v||v.hp<=0||!(v.speedNow>1.5||v.path&&v.path.length||v.derelict&&v.derelict.speed>1))continue;
  if(!(v.vehicleClass==='tank'||v.derelict&&v.derelict.mode==='runaway'))continue;
  for(const n of Pw.nodes){
   if(n.kind!=='pole'||n.dead)continue;
   /* (The grid 7.303) a platform stands on two poles: either taken down takes the deck */
   for(const [px,py] of n.twin?[[n.x,n.y],n.twin]:[[n.x,n.y]]){
    if(n.dead||Math.abs(px-v.x)>(v.w||5)/2+.5||Math.abs(py-v.y)>(v.w||5)/2+.5)continue;
    const ca=CinderDMath.cos(v.angle||0),sa=CinderDMath.sin(v.angle||0),dx=px-v.x,dy=py-v.y;
    if(Math.abs(dx*ca+dy*sa)<(v.w||5)/2+.2&&Math.abs(-dx*sa+dy*ca)<(v.d||2.5)/2+.2)this.killNode(n,'a vehicle through the pole');
   }
  }
 }
 /* Fire takes the wiring of the building it is in. */
 if(this.fires&&this.fires.length&&this.tick%30===0)for(const f of this.fires){
  const b=f.object&&f.object.building!=null?this.buildings?.[f.object.building]:null;
  if(b&&b.service!=null){const n=Pw.nodes[b.service];if(n&&!n.dead&&(f.intensity||0)>.4)this.killNode(n,'fire in the building');}
 }
 /* Generators burn fuel. */
 for(const n of Pw.nodes)if(n.kind==='genset'&&n.live){n.fuel-=dt;if(n.fuel<=0){n.fuel=0;Pw.dirty=true;}}
 /* Stage 2 (W2): a running generator is a sound, every two seconds at its level (sound-level.js levels), heard as any
    other is (the infected, the town), so a lit house with its generator running draws them from a street or two
    away on a quiet night, and the sound field takes it round the corners. A model: with S.soundFieldModel off, silent. */
 if(S.soundFieldModel&&S.soundFieldModel.on&&S.soundLevelModel&&S.soundLevelModel.on&&this.soundEvent){
  const sec=Math.floor(this.time/2);
  if(this._genHum!==sec){this._genHum=sec;const lv=S.soundLevelModel.levels;
   for(const n of Pw.nodes)if((n.kind==='genset'||n.kind==='teamgen')&&n.live&&!n.dead)
    this.soundEvent('generator',n.x,n.y,{L1:n.kind==='teamgen'?lv.fieldGenerator:lv.generator,indoor:false});}
 }
 if(this.tick%30===0)this.roomDiscipline();
 /* Weapon lights: on for the entry and the clearing of a room at night, and off the rest of the time.
    A torch lights the room for the men coming into it and makes each of them the brightest thing the
    men inside can see. */
 /* (By their own light 7.422) lamps are things men carry, switch and have reasons for (lamp-kit.ts), whether or not there is a network */
 const night=this.isDark&&this.isDark(),kit=S.lampKitModel&&S.lampKitModel.on===true&&S.beamModel&&S.beamModel.on===true;
 if(!kit)for(const u of this.units){
  if(!u.alive||u.vehicle||u.zombie){if(u.torch)u.torch=false;continue;}
  /* CQB 2 (SEE, §4.10): one hook for whether his light is on. Off, or with nothing in his slot about it, today's rule. */
  const want=!!(night&&u.slot&&u.slot.task==='cqc'&&u.slot.cqcPosture==='stand'&&this.buildingAt&&this.buildingAt(u.x,u.y));
  u.torch=this.torchWanted?this.torchWanted(u,night,want):want;
 }
 if(!kit)this._torches=this.units.filter((u     )=>u.alive&&u.torch);
 if(this.tick%150===0)this.teamLights();
 /* (Town lights 7.332) the shops' hours, looked at every twenty seconds of the battle: a shop that opens or shuts
    switches its floor's lamps, and its sign goes by its time switch */
 if(Pw.shops&&this.time>=(Pw.shopAt||0)){
  Pw.shopAt=this.time+20;
  const t=dayClock(this);
  for(const l of Pw.shops)if(shopSet(l,t)){relight(this,l);Pw.dirty=true;}
 }
 if(Pw.dirty||this.tick%60===0)this.energise();
};

/* ---- a side's own lights -----------------------------------------------------------------------

   The places a force works at night — its headquarters, its aid post, its ammunition point, the cage
   its prisoners are held in, a command post — cannot work in the dark. They run their own generator
   and put up lights: under canvas or behind blackout where they can, a floodlight over a cage or a
   loading area where they must. And when the enemy is known to be close, the lights go out: that is
   the whole of light discipline in the rear, and a lit headquarters is the easiest thing on a field
   to find at night. The set stays running — it is heard either way. */
const TEAM_LIGHT     ={hq:{I:250,z:2.3},aid:{I:420,z:2.2},ammo:{I:900,z:3},cage:{I:1600,z:4.5},cp:{I:300,z:2.4},
 near:180,quiet:60};
P.teamLights=function(){
 const Pw=this.power;if(!Pw)return;
 const dark=this.isDark&&this.isDark();
 const sites=[];
 for(const o of this.objects){
  if(o.hp<=0||o.team==null||!TEAM_LIGHT[o.fixture])continue;
  sites.push({key:'o'+o.id,team:o.team,x:o.x,y:o.y,kind:o.fixture});
 }
 for(const t of [0,1]){
  const cp=this.hq&&this.hq.cp&&this.hq.cp[t];
  if(cp&&cp.site&&['OPEN','ESTABLISHING'].includes(cp.state))sites.push({key:'cp'+t,team:t,x:cp.site.x,y:cp.site.y,kind:'cp',cp:true});
 }
 for(const s of sites){
  let l=Pw.lights.find((x     )=>x.site===s.key);
  if(!l){
   if(!dark)continue;
   const K=TEAM_LIGHT[s.kind],gx=s.x+(s.team?1.8:-1.8),gy=s.y+1.2;
   const gen=Pw.nodes.length;
   Pw.nodes.push({id:gen,kind:'teamgen',x:gx,y:gy,z:1,up:-1,hp:90,dead:false,cut:false,live:false,fuse:false,fuel:7200,team:s.team,cp:s.cp?s.team:null});
   l={id:Pw.lights.length,kind:'work',x:s.x,y:s.y,z:(this.heightAt?.(s.x,s.y)||0)+K.z,node:gen,I:K.I,colour:POWER.source.work.colour,cut:POWER.source.work.cut,
    on:true,broken:false,hp:POWER.lampHp,lit:false,patch:null,flicker:0,team:s.team,site:s.key,siteKind:s.kind};
   Pw.lights.push(l);Pw.dirty=true;
  }
  /* Out when the enemy is known to be near, back on when it has been quiet a while. */
  const near=this.units.some((u     )=>u.alive&&u.team===s.team&&u.memory&&this.time-u.memory.time<TEAM_LIGHT.quiet&&
   Math.hypot(u.memory.x-s.x,u.memory.y-s.y)<TEAM_LIGHT.near);
  const want=dark&&!near;
  if(want!==l.on){
   l.on=want;Pw.dirty=true;
   if(!want&&near){const k=s.team+':'+s.key;if(!(Pw.outLogged??={})[k]){Pw.outLogged[k]=true;
    this.log?.(s.team===0?'LIGHTS OUT':'LIGHTS OUT / THEM',(s.team===0?'Our ':'Their ')+(s.kind==='cp'?'command post':s.kind==='hq'?'headquarters':s.kind==='aid'?'aid post':s.kind==='ammo'?'ammunition point':'prisoner cage')+' has put its lights out: the enemy is close.');}}
  }
 }
};
/* Living 1 (LIVING-PLAN Appendix B): a light anybody can put up — a patrol car's lightbar, a lamp a household puts on.
   spec: {x, y, z (above the ground; the kind's height if left out), kind (a source of POWER.source: 'work' if left out),
   I, colour, yaw and half (a beam), team, on (true if left out), node (a node of the network it hangs off; left out, it
   has its own battery, which is live until it is killed), extra (fields copied onto the light)}. Lit as every light
   is, by energise: only in the dark, and only while l.on. Hands back the light. */
P.addLight=function(spec     ){
 if(!this.power)this.emptyPower();
 const Pw=this.power,kind=spec.kind&&POWER.source[spec.kind]?spec.kind:'work',s=POWER.source[kind];
 let node=spec.node;
 if(node==null){node=Pw.nodes.length;Pw.nodes.push({id:node,kind:'battery',x:spec.x,y:spec.y,z:1,up:-1,hp:spec.hp||20,dead:false,cut:false,live:false,fuse:false,team:spec.team??null});}
 const l={id:Pw.lights.length,kind,x:spec.x,y:spec.y,z:(this.heightAt?.(spec.x,spec.y)||0)+(spec.z??s.z),node,I:spec.I??s.I,colour:spec.colour||s.colour,cut:s.cut,
  on:spec.on!==false,broken:false,hp:POWER.lampHp,lit:false,patch:null,flicker:0,team:spec.team??null,lan:null,ox:0,oy:0,shop:false,hours:null,Iopen:0,Ishut:0,open:false,spots:null,...(spec.extra||{})};
 if(spec.yaw!=null)l.yaw=spec.yaw;
 if(spec.half!=null||s.half!=null)l.half=spec.half??s.half;
 Pw.lights.push(l);Pw.dirty=true;
 return l;
};
/* A light that moves (a lightbar on a car that drives): taken up where it was and laid down where it is. A bake is
   1.6-3.9 ms (light-results.txt), so a caller moves it when it has gone somewhere, not every step. */
P.moveLight=function(l     ,x     ,y     ,z     ){
 const Pw=this.power;if(!Pw||!l)return;
 if(l.applied){this.applyPatch(l,-1);l.applied=false;}
 l.x=x;l.y=y;if(z!=null)l.z=z;l.patch=null;
 if(l.lit){this.bakeLight(l);this.applyPatch(l,1);l.applied=true;}
 Pw.changed=this.time;Pw.serial++;
};
/* Where a source's generator is, for the sound. */
/* (Town lights 7.332) THE MOTORWAY'S COLUMNS. decks.ts stands twin-arm lighting columns in the central reserve near a
   junction and box-geom.ts draws them, and they lit nothing. Each arm's lantern is a lamp of the network now
   (POWER.source.column), of one build the motorway over, on the district's feed: its own supply pillar off the line,
   so a street's blown fuse leaves it burning and the feed's loss puts it out. Where there is no feed it stands dark,
   and a column that is brought down takes its lanterns with it (energise). */
const COLUMNS=new WeakMap                        ();
P.columnLights=function(){
 const Pw=this.power;if(POWER.town===false||!Pw||!Pw.feeds||!Pw.feeds.length||!this.objects)return 0;
 const lan=lanternKey(this,Math.max(1,Pw.density|0),0x30a),arm=2.5,M=new Map            ();let n=0;
 for(const o of this.objects){
  if(o.fixture!=='lamp'||o.column!=='twin'||!o.lit)continue;
  const yaw=o.yaw||0,px=-CinderDMath.sin(yaw),py=CinderDMath.cos(yaw);
  for(const s of [-1,1]){
   const l=this.addLight({kind:'column',x:o.x+px*s*arm,y:o.y+py*s*arm,z:(o.h||POWER.source.column.z)-.34,node:Pw.feeds[0],extra:{lan,ox:px*s,oy:py*s,column:true}});
   M.set(l.id,o);n++;
  }
 }
 if(n)COLUMNS.set(this,M);
 return n;
};
/* (Town lights 7.332) THE DRAWN LAMP POSTS GIVE THEIR LIGHT. Where a place was laid out with lamp posts of its own (a
   shopping centre's car park, the yards and the market square of Pristan, its quay, an airfield terminal's drive) the
   dressing drew them (dress-fx.ts D.lamp) and they gave nothing: a car park was as dark as a field. Each is a lamp
   of the battle, fed from the nearest pole of the network (within POWER.yard.reach, else from the feed), its lamp
   under the head the dressing draws: v 0 a road lantern 1.8 m out on its arm and 0.2 m under the post's height (r.h,
   or 9 m), of the one build the place's posts are (the map's own shares); v 1 a hooded work light 0.55 m out and
   0.45 m under its 6 m, all of its light below it (the flat build). Not where the network already hangs a lamp
   within POWER.yard.near of the head: the post is that lamp's. A bracket lamp on a wall (v 2) is laid by no map yet
   and is left drawn. They are as worn as the network's own lamps (its condition's broken and flickering shares, by
   dice of the post's place). */
P.yardLights=function(){
 const Pw=this.power,Y=POWER.yard;if(POWER.town===false||!Y||!Pw||!Pw.feeds||!Pw.feeds.length||!this.dressing)return 0;
 const poles=Pw.nodes.filter((p     )=>p.kind==='pole'),lan=lanternKey(this,Math.max(1,Pw.density|0),0x9a7d),had=Pw.lights.length;let n=0;
 const C=POWER.conditions[Pw.condition]||{},seed=(this.operationSeed||this.seed||1)|0;
 for(const r of this.dressing){
  if(r.k!=='lamp'||(r.v|0)>1)continue;
  const v=r.v|0,a=r.a||0,fx=CinderDMath.cos(a),fy=CinderDMath.sin(a),out=v===1?.55:1.8,z=(r.h||(v===1?6:9))-(v===1?.45:.2);
  const x=r.x+fx*out,y=r.y+fy*out;
  let own=false;for(let i=0;i<had&&!own;i++){const l=Pw.lights[i];own=l.kind!=='room'&&l.kind!=='sign'&&(l.x-x)**2+(l.y-y)**2<Y.near*Y.near;}
  if(own)continue;
  let node=Pw.feeds[0],best=Y.reach*Y.reach;for(const p of poles){const d=(p.x-x)**2+(p.y-y)**2;if(d<best){best=d;node=p.id;}}
  const l=this.addLight({kind:'street',x,y,z,node,extra:{lan:v===1?null:lan,ox:fx,oy:fy,yard:true}}),u=hash(seed,Math.round(x*4)+Math.round(y*4)*8191,0x9a7e);n++;
  if(u<(C.broken||0)){l.broken=true;l.hp=0;}
  else if(u<(C.broken||0)+(1-(C.broken||0))*(C.flicker||0))l.flicker=.35+hash(seed,l.id,0x9a7f)*.5;
 }
 return n;
};
/* (Town lights 7.332) The shops' lamps as at a second of the day, whatever the battle's clock says: the census of a
   town's light takes one town through its day (scripts/make-townlight.cjs), and a test asks an hour. The battle's own
   clock does this as it runs (stepPower). How many lamps changed. */
P.shopsAt=function(t     ){
 const Pw=this.power;if(!Pw||!Pw.shops)return 0;let n=0;
 for(const l of Pw.shops)if(shopSet(l,t)){relight(this,l);n++;}
 if(n){Pw.dirty=true;this.energise();}
 return n;
};
P.setup=function(){
 setup.call(this);
 this.power=null;this._powerBuilt=false;this._torches=[];
};
P.step=function(dt     ){
 if(this.result)return;
 /* Built when the battle starts: modes and scenarios that lay their own ground do it after setup. */
 if(!this._powerBuilt){this._powerBuilt=true;if(S.brandTown)S.brandTown(this);this.buildPower();if(this.power){this.columnLights();this.yardLights();this.buildLightRaster();this.teamLights();this.energise();}}
 step.call(this,dt);
 this.stepPower(dt);
};

/* What the interface and the debrief can say about it. */
P.powerReport=function(){
 const Pw=this.power;if(!Pw)return null;
 const lamps=Pw.lights.filter((l     )=>l.kind==='street'||l.kind==='flood');
 return{density:Pw.density,condition:Pw.condition,poles:Pw.poles||0,transformers:Pw.tx?Pw.tx.length:Pw.nodes.filter((n     )=>n.xfmr).length,layout:Pw.layout||null,teamLights:Pw.lights.filter((l     )=>l.kind==='work').map((l     )=>({kind:l.siteKind,team:l.team,lit:l.lit})),
  lamps:lamps.length,lit:lamps.filter((l     )=>l.lit).length,broken:lamps.filter((l     )=>l.broken).length,
  rooms:Pw.lights.filter((l     )=>l.kind==='room'&&l.lit).length,
  mains:!Pw.feedDead&&Pw.feeds.length>0&&Pw.feeds.some((f     )=>{const br=this.breakerOf(f);return!br.lockout&&this.time>=br.outageUntil;}),lockout:Pw.lockout,trips:Pw.trips,feeders:Pw.feeds.length,
  shotOut:this.stats.lampsShot||0};
};
})();
