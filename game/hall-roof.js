/* GENERATED from src/hall-roof.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Under a roof — the arena's cell and hall roofed: the battle's own light, sound and radio under it.

   WHAT IT WAS. The cell and the hall were walled courts open to the sky: the battle's sun lit the floor, the lamps on the
   gantry were drawn and lit nothing, "lights off" changed a colour, a stroke's crack was outdoors, and a burst inside was
   on every radio for thirty kilometres.

   THE ROOF (S.hallRoofModel; the arena's, not a building of the battle's: a court-sized building would be taken by the
   room-clearing for a house to clear, cqc.ts planOf/objectiveBuilding). Over the court from wall to wall at the hall's
   height (hallH), a steel deck with a strip of roof lights along it:
   - LIGHT (interior-light.ts, a grid of its own: luxAt, the men's eyes adapting, the page's gDF): under it the sky comes in only through the roof lights,
     a daylight factor of 2% on the floor (EST: a factory roof with a tenth of it glazed); its high-bay lamps, when the
     round's lights are on, a grid every 12.5 m at the roof's underside, each some 9,000 cd down (EST: a 150 W LED high bay,
     20,000 lm in a 100 degree beam), about 400 lux on the floor between them; everything local (a stroke's light, a
     flare, a fire) as before. With the lights off, by day the floor has the roof lights' 40 lux, by night nothing but what
     the fight makes: night vision and the strokes' own flashes.
   - SOUND: inside the roofed court is indoors (operations.ts indoors), so a crack rings off the walls (the battle's indoor
     levels) and no rain falls on the floor.
   - RADIO: a steel-clad hall bonded to its earth grid screens HF: a stroke's sferics and its intercept are 30 dB weaker on
     the other side of its skin (EST: a metal building's shielding with its doors and roof lights, 20-40 dB). A listener
     outside hears the hall's bursts faintly; the intern on the gallery, inside, as before. */
(function(){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype;
const HR     ={
 on:true,
 df:.02,                   // the roof lights' daylight factor on the floor (EST)
 lamp:{every:12.5,I:9000,drop:.4,eye:1.6},   // m between lamps; cd down; m under the roof; m over the floor the grid is read at
 screen:30,                // dB across the hall's skin at HF (EST)
 cell:2                    // m: the lamps' light read off a grid this fine
};
S.hallRoofModel=HR;
if(Array.isArray(S.battleShape))S.battleShape.push('_hallRoof');
/* the roofed court: the arena's floor if it has a roof, wall to wall */
function hallOf(sim     ){
 if(HR.on!==true||!sim.arena||!S.arenaFloors)return null;
 const F=S.arenaFloors[sim.arena.floor];if(!F||!F.indoor||F.roof===false)return null;
 let H=sim._hallRoof;
 if(!H||H.floor!==F.key||H.lights!==(sim.arena.lights!=='off')){
  const L=F.L,M=F.apron||0,hH=F.hallH||8;
  H=sim._hallRoof={floor:F.key,x0:-M,y0:-M,x1:L+M,y1:(sim.arena.h||L)+M,h:hH,lights:sim.arena.lights!=='off',grid:null};
  if(H.lights)H.grid=lampGrid(H);
 }
 return H;
}
const inside=(sim     ,H     ,p     )=>p.x>=H.x0&&p.x<=H.x1&&p.y>=H.y0&&p.y<=H.y1&&(p.z==null||p.z-((sim.heightAt?sim.heightAt(p.x,p.y):0)||0)<H.h);
P.underHallRoof=function(p     ){const H=hallOf(this);return!!H&&inside(this,H,p);};
/* the lamps' light at a man's eye height over the floor, on a coarse grid: each lamp's I cos(theta) / d^2 */
function lampGrid(H     ){
 const C=HR.cell,W=Math.ceil((H.x1-H.x0)/C)+1,D=Math.ceil((H.y1-H.y0)/C)+1,g=new Float32Array(W*D),zl=H.h-HR.lamp.drop-HR.lamp.eye;
 const lamps            =[];
 for(let x=H.x0+HR.lamp.every/2;x<H.x1;x+=HR.lamp.every)for(let y=H.y0+HR.lamp.every/2;y<H.y1;y+=HR.lamp.every)lamps.push([x,y]);
 for(let j=0;j<D;j++)for(let i=0;i<W;i++){
  const x=H.x0+i*C,y=H.y0+j*C;let E=0;
  for(const l of lamps){const dx=x-l[0],dy=y-l[1],d2=dx*dx+dy*dy+zl*zl;E+=HR.lamp.I*zl/Math.sqrt(d2)/d2;}
  g[j*W+i]=E;
 }
 return{W,D,C,g,n:lamps.length};
}
function lampLux(H     ,p     ){
 const G=H.grid;if(!G)return 0;
 const i=clamp(Math.round((p.x-H.x0)/G.C),0,G.W-1),j=clamp(Math.round((p.y-H.y0)/G.C),0,G.D-1);
 return G.g[j*G.W+i];
}
/* The hall's light is the battle's own interior light (interior-light.ts): a grid of its own beside the buildings' (it is
   not a building, see above), its daylight factor the roof lights' and its lamps the grid's, so luxAt inside it is the sky
   times the factor plus the lamps plus everything local, the men's eyes adapt to it coming in from outside, and the page
   darkens the floor by the same grid (its gDF). Baked when the battle's interiors are, after the arena is set up. */
const IL     =S.interiorLightModel;
const baseBake=P.interiorBake;
if(baseBake)P.interiorBake=function(){
 const r=baseBake.call(this),H=hallOf(this);
 if(!H||!IL||IL.on===false)return r;
 /* a hall with no building's light beside it makes the grid itself, with the sets the texture's packing keeps (the
    buildings to pack again, the pieces to send): without them the first 3D picture of an arena round threw, every frame */
 const G=this.interiorLight||(this.interiorLight={res:IL.res||.5,blds:new Map(),index:new Map(),serial:1,cell:16,top:0,
  stale:new Set(),dirty:new Set()});
 const R=G.res,W=Math.ceil((H.x1-H.x0)/R),D=Math.ceil((H.y1-H.y0)/R),g=(this.heightAt?this.heightAt((H.x0+H.x1)/2,(H.y0+H.y1)/2):0)||0;
 const B     ={b:-1,x0:H.x0,y0:H.y0,W,H:D,top:H.h+.1,g,df:new Float32Array(W*D).fill(HR.df),lamp:new Float32Array(W*D),hall:true};
 if(H.grid)for(let j=0;j<D;j++)for(let i=0;i<W;i++)B.lamp[j*W+i]=lampLux(H,{x:H.x0+(i+.5)*R,y:H.y0+(j+.5)*R});
 G.blds.set(-1,B);
 for(let cx=Math.floor(H.x0/G.cell);cx<=Math.floor(H.x1/G.cell);cx++)for(let cy=Math.floor(H.y0/G.cell);cy<=Math.floor(H.y1/G.cell);cy++){
  const k=cx+','+cy,L=G.index.get(k)||[];L.push(B);G.index.set(k,L);}
 G.top=Math.max(G.top||0,B.top);G.serial=(G.serial||0)+1;G.tex=null;
 return G;
};
const baseLocal=P.hasLocalLight;
if(baseLocal)P.hasLocalLight=function(){const H=hallOf(this);return!!(H&&H.lights)||baseLocal.call(this);};
const baseIndoors=P.indoors;
if(baseIndoors)P.indoors=function(p     ){const H=hallOf(this);if(H&&p&&inside(this,H,p))return true;return baseIndoors.call(this,p);};
/* the radio across the hall's skin (stroke.ts asks for it): HR.screen dB when one side is under the roof and the other not */
const SK=S.strokeModel;
if(SK)SK.screen=function(sim     ,rx     ,r     ){
 const H=hallOf(sim);if(!H)return 0;
 const a=inside(sim,H,{x:rx.x,y:rx.y}),b=inside(sim,H,{x:(r.ax+r.bx)/2,y:(r.ay+r.by)/2});
 return a!==b?HR.screen:0;
};
})();
